import formbody from '@fastify/formbody';
import Fastify, { type FastifyInstance, type FastifyReply, type FastifyRequest } from 'fastify';
import type pg from 'pg';
import type { Config } from './config.ts';
import { tooMany, transaction } from './db.ts';
import { isBot, parseEnquiry, parseSignup } from './validate.ts';

const SENT = 'Thank you. Your message has been received and our team will get back to you.';
const JOINED = 'Thank you for signing up.';
const CONFIRM = 'Almost done. Please check your inbox and confirm your email address.';

export async function buildApp(pool: pg.Pool, cfg: Config, onWork: () => void, logger = true): Promise<FastifyInstance> {
  const app = Fastify({ logger: logger && { level: 'warn', redact: ['req.headers', 'req.body'] }, trustProxy: cfg.trustProxy, bodyLimit: 32 * 1024, requestTimeout: 15000 });
  await app.register(formbody, { bodyLimit: 32 * 1024 });

  const wantsJson = (req: FastifyRequest) => (req.headers.accept ?? '').includes('application/json');
  /** The page's script gets JSON. A plain form post (no JavaScript) gets a normal page. */
  const answer = (req: FastifyRequest, reply: FastifyReply, code: number, body: { ok: boolean; message: string; errors?: Record<string, string> }, page = body.ok ? '/sent' : '/not-sent') =>
    wantsJson(req) ? reply.code(code).header('cache-control', 'no-store').send(body) : reply.redirect(page, 303);

  // Only our own pages may post here. There are no cookies or logins, so nothing else to forge.
  app.addHook('onRequest', async (req, reply) => {
    if (req.method === 'POST' && !cfg.origins.includes(req.headers.origin ?? '')) return answer(req, reply, 403, { ok: false, message: 'Please send this form from our website.' });
  });
  app.setErrorHandler((err: { statusCode?: number; message: string }, req, reply) => {
    const code = err.statusCode && err.statusCode >= 400 && err.statusCode < 500 ? err.statusCode : 500;
    if (code === 500) app.log.error(err.message);
    return answer(req, reply, code, { ok: false, message: code === 500 ? 'Sorry, something went wrong on our side. Please try again, or email us instead.' : 'That could not be read. Please check the form and try again.' });
  });
  app.setNotFoundHandler((_req, reply) => reply.code(404).send({ ok: false, message: 'Not found' }));

  app.get('/api/health', async (_req, reply) => {
    try { await pool.query('SELECT 1'); return { ok: true }; } catch { return reply.code(503).send({ ok: false }); }
  });

  const tooFast = (body: unknown) => { const ms = Number((body as { elapsed?: unknown } | null)?.elapsed); return Number.isFinite(ms) && ms > 0 && ms < cfg.minFillMs; };

  app.post('/api/contact', async (req, reply) => {
    // Bots get a normal thank-you, so they learn nothing.
    if (isBot(req.body) || tooFast(req.body)) return answer(req, reply, 200, { ok: true, message: SENT });
    const p = parseEnquiry(req.body);
    if (!p.ok) return answer(req, reply, 422, { ok: false, message: 'Please check the highlighted fields.', errors: p.errors });
    const v = p.value;
    const saved = await transaction(pool, async (c) => {
      if (await tooMany(c, 'enquiries', req.ip, cfg.perHour, cfg.minGapSeconds)) return false;
      const { rows } = await c.query('INSERT INTO enquiries (name, organisation, email, phone, company_slug, message, opt_in, source, ip) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING id',
        [v.name, v.organisation, v.email, v.phone, v.companySlug, v.message, v.optIn, v.source, req.ip]);
      await c.query(`INSERT INTO jobs (kind, enquiry_id) VALUES ('email', $1), ('hubspot', $1)`, [rows[0].id]);
      if (v.optIn) {
        const s = await c.query(`INSERT INTO signups (email, name, origin, ip) VALUES ($1, $2, 'contact_form', $3) RETURNING id`, [v.email, v.name, req.ip]);
        await c.query(`INSERT INTO jobs (kind, signup_id) VALUES ('brevo', $1)`, [s.rows[0].id]);
      }
      return true;
    });
    if (!saved) return answer(req, reply, 429, { ok: false, message: 'You have just sent us a message. Please wait a little before sending another.' });
    onWork();
    return answer(req, reply, 200, { ok: true, message: SENT });
  });

  app.post('/api/subscribe', async (req, reply) => {
    const thanks = cfg.brevo?.doiTemplateId ? CONFIRM : JOINED;
    if (isBot(req.body)) return answer(req, reply, 200, { ok: true, message: thanks });
    const p = parseSignup(req.body);
    if (!p.ok) return answer(req, reply, 422, { ok: false, message: p.errors.email!, errors: p.errors });
    const saved = await transaction(pool, async (c) => {
      if (await tooMany(c, 'signups', req.ip, cfg.perHour, cfg.minGapSeconds)) return false;
      const { rows } = await c.query(`INSERT INTO signups (email, origin, ip) VALUES ($1, 'footer', $2) RETURNING id`, [p.value, req.ip]);
      await c.query(`INSERT INTO jobs (kind, signup_id) VALUES ('brevo', $1)`, [rows[0].id]);
      return true;
    });
    if (!saved) return answer(req, reply, 429, { ok: false, message: 'Please wait a little before trying again.' });
    onWork();
    return answer(req, reply, 200, { ok: true, message: thanks });
  });
  return app;
}
