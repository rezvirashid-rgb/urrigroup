import assert from 'node:assert/strict';
import { after, before, beforeEach, describe, it } from 'node:test';
import type { FastifyInstance } from 'fastify';
import type pg from 'pg';
import { buildApp } from '../src/app.ts';
import { loadConfig, type Config } from '../src/config.ts';
import { connect, migrate } from '../src/db.ts';
import { createWorker } from '../src/worker.ts';
import { fakeApis, fakeMail, TEST_DB, testConfig } from './helpers.ts';

if (!TEST_DB || !/test/.test(new URL(TEST_DB).pathname)) throw new Error('Set TEST_DATABASE_URL to an empty database whose name contains "test". Its contents are erased.');

const ORIGIN = 'https://urrigroup.test';
const good = { name: 'রেজভী রশিদ', email: 'lead@example.com', phone: '+880 1895-610102', organisation: 'Acme & Sons', company: 'urri-logistics', message: 'Need freight <b>quotes</b>.\nThanks', elapsed: 9000 };
let pool: pg.Pool, apis: Awaited<ReturnType<typeof fakeApis>>, mail: Awaited<ReturnType<typeof fakeMail>>, full: Record<string, string>;

before(async () => {
  pool = connect(TEST_DB!); await pool.query('DROP SCHEMA public CASCADE; CREATE SCHEMA public');
  await Promise.all([migrate(pool), migrate(pool)]); await migrate(pool);
  apis = await fakeApis(); mail = await fakeMail();
  full = { HUBSPOT_TOKEN: 'hub-token', HUBSPOT_API_BASE: apis.base, HUBSPOT_OWNER_ID: '42', BREVO_API_KEY: 'brevo-key', BREVO_LIST_ID: '7', BREVO_API_BASE: `${apis.base}/brevo`, SMTP_HOST: '127.0.0.1', SMTP_PORT: String(mail.port) };
});
after(async () => { await apis.close(); await mail.close(); await pool.end(); });
beforeEach(async () => { await pool.query('TRUNCATE enquiries, signups, jobs RESTART IDENTITY'); apis.calls.length = 0; apis.contacts.clear(); apis.fail = null; apis.hideContacts = false; mail.messages.length = 0; });

async function setup(cfg: Config) {
  const errors: string[] = [], worker = createWorker(pool, cfg, (l, m) => { if (l === 'error') errors.push(m); });
  return { app: await buildApp(pool, cfg, () => {}, false), worker, errors };
}
const send = (app: FastifyInstance, url: string, payload: object, headers: Record<string, string> = {}, remoteAddress = '127.0.0.1') =>
  app.inject({ method: 'POST', url, payload, remoteAddress, headers: { origin: ORIGIN, accept: 'application/json', ...headers } });
const count = async (table: string, where = 'true') => (await pool.query(`SELECT count(*)::int n FROM ${table} WHERE ${where}`)).rows[0].n as number;
const posts = (path: string) => apis.calls.filter((c) => c.method === 'POST' && c.path === path);
/** Pretend the retry pause has passed. */
const skipWait = () => pool.query('UPDATE jobs SET run_after = now()');

describe('contact form', () => {
  it('saves the message, then sends the email, the HubSpot records and the opted-in signup', async () => {
    const { app, worker, errors } = await setup(testConfig(full));
    const res = await send(app, '/api/contact', { ...good, optIn: '1', source: 'utm_source=facebook' });
    assert.equal(res.statusCode, 200); assert.equal(res.json().ok, true); assert.equal(res.headers['set-cookie'], undefined);
    assert.equal(await count('jobs', 'done_at IS NULL'), 3, 'visitor is answered before anything is sent');
    await worker.kick();
    assert.deepEqual(errors, []); assert.equal(await count('jobs', 'done_at IS NULL'), 0);
    const contact = posts('/crm/v3/objects/contacts')[0]!.body.properties;
    assert.equal(contact.firstname, 'রেজভী'); assert.equal(contact.lastname, 'রশিদ'); assert.equal(contact.lifecyclestage, 'lead'); assert.equal(contact.hubspot_owner_id, '42');
    const deal = posts('/crm/v3/objects/deals')[0]!.body; assert.equal(deal.properties.dealname, 'Urri Logistics — রেজভী রশিদ'); assert.equal(deal.associations[0].types[0].associationTypeId, 3);
    const note = posts('/crm/v3/objects/notes')[0]!.body; assert.match(note.properties.hs_note_body, /quotes&#60;\/b&#62;\.<br>Thanks/); assert.ok(!note.properties.hs_note_body.includes('<b>')); assert.match(note.properties.hs_note_body, /facebook/);
    assert.deepEqual(note.associations.map((a: any) => a.types[0].associationTypeId), [202, 214]);
    const brevo = posts('/brevo/contacts')[0]!.body; assert.deepEqual(brevo.listIds, [7]); assert.equal(brevo.attributes.FIRSTNAME, 'রেজভী');
    assert.equal(mail.messages.length, 1); assert.match(mail.messages[0]!.to[0]!, /admin@urrigroup\.com/); assert.match(mail.messages[0]!.data, /Reply-To: .*<lead@example\.com>/s);
  });

  it('does not sign anyone up without the tick', async () => {
    const { app, worker } = await setup(testConfig(full)); await send(app, '/api/contact', good); await worker.kick();
    assert.equal(posts('/brevo/contacts').length, 0); assert.equal(await count('signups'), 0);
  });

  it('explains each invalid field and saves nothing', async () => {
    const { app } = await setup(testConfig({}));
    const res = await send(app, '/api/contact', { name: '', email: 'nope', phone: 'call me', company: 'urri-fake', message: ' ', organisation: 'x'.repeat(151) });
    assert.equal(res.statusCode, 422); assert.deepEqual(Object.keys(res.json().errors).sort(), ['company', 'email', 'message', 'name', 'organisation', 'phone']); assert.equal(await count('enquiries'), 0);
  });

  it('survives odd and hostile input', async () => {
    const { app } = await setup(testConfig({}));
    for (const body of [{}, { name: ['a'], email: { a: 1 }, message: 5 }, { ...good, name: 'A\r\nBcc: victim@example.com' }, { ...good, name: 'evil \u202Etxt' }]) assert.equal((await send(app, '/api/contact', body)).statusCode, 422);
    const raw = await app.inject({ method: 'POST', url: '/api/contact', payload: '{bad', headers: { origin: ORIGIN, accept: 'application/json', 'content-type': 'application/json' } }); assert.equal(raw.statusCode, 400);
    assert.equal((await send(app, '/api/contact', { ...good, message: 'x'.repeat(40000) })).statusCode, 413);
    assert.equal((await send(app, '/api/contact', { ...good, message: "'); DROP TABLE enquiries;--\u0000" })).statusCode, 200); assert.equal(await count('enquiries', "message LIKE '%DROP TABLE%'"), 1);
  });

  it('cannot be tricked into emailing other people', async () => {
    const { app, worker } = await setup(testConfig(full)); await send(app, '/api/contact', { ...good, name: 'Evil" <boss@x.com>, all@x.com' }); await worker.kick();
    assert.equal(mail.messages[0]!.to.length, 1); assert.ok(!/^(Cc|Bcc):/mi.test(mail.messages[0]!.data.split('\r\n\r\n')[0]!));
    assert.match(mail.messages[0]!.data.replace(/\r\n\s/g, ' '), /Reply-To: ("(?:[^"\\]|\\.)*"|=\?UTF-8\?[^ ]+\?=( =\?UTF-8\?[^ ]+\?=)*) <lead@example\.com>/);
  });

  it('works without JavaScript, by sending people to a normal page', async () => {
    const { app } = await setup(testConfig({}));
    const form = (d: Record<string, string>) => app.inject({ method: 'POST', url: '/api/contact', payload: new URLSearchParams(d).toString(), headers: { origin: ORIGIN, 'content-type': 'application/x-www-form-urlencoded', accept: 'text/html' } });
    const ok = await form({ name: 'A', email: 'a@example.com', message: 'Hi', company: '', phone: '' }); assert.equal(ok.statusCode, 303); assert.equal(ok.headers.location, '/sent');
    assert.equal((await form({ name: '' })).headers.location, '/not-sent');
  });
});

describe('spam protection', () => {
  it('refuses posts from other websites, or with no origin', async () => {
    const { app } = await setup(testConfig({}));
    assert.equal((await send(app, '/api/contact', good, { origin: 'https://evil.example' })).statusCode, 403); assert.equal((await send(app, '/api/contact', good, { origin: 'null' })).statusCode, 403);
    assert.equal((await app.inject({ method: 'POST', url: '/api/contact', payload: good })).headers.location, '/not-sent'); assert.equal(await count('enquiries'), 0);
  });
  it('quietly drops bots that fill the hidden field or answer too fast', async () => {
    const { app } = await setup(testConfig({}));
    for (const extra of [{ website: 'http://spam' }, { elapsed: 300 }]) assert.equal((await send(app, '/api/contact', { ...good, ...extra })).json().ok, true);
    await send(app, '/api/subscribe', { email: 'a@example.com', website: 'x' }); assert.equal(await count('enquiries'), 0); assert.equal(await count('signups'), 0);
  });
  it('limits each address per hour, even when requests arrive together', async () => {
    const { app } = await setup(testConfig({ LIMIT_PER_HOUR: '3' }));
    const codes = (await Promise.all(Array.from({ length: 12 }, () => send(app, '/api/contact', good, {}, '203.0.113.5')))).map((r) => r.statusCode);
    assert.equal(codes.filter((c) => c === 200).length, 3); assert.equal(await count('enquiries'), 3);
    assert.equal((await send(app, '/api/contact', good, {}, '203.0.113.6')).statusCode, 200, 'other visitors are unaffected');
  });
  it('enforces a pause between messages', async () => {
    const { app } = await setup(testConfig({ LIMIT_GAP_SECONDS: '20' })); assert.equal((await send(app, '/api/contact', good)).statusCode, 200); assert.equal((await send(app, '/api/contact', good)).statusCode, 429);
  });
  it('counts one IPv6 household as one visitor', async () => {
    const { app } = await setup(testConfig({ LIMIT_PER_HOUR: '1' }));
    assert.equal((await send(app, '/api/contact', good, {}, '2001:db8:1:2::a')).statusCode, 200); assert.equal((await send(app, '/api/contact', good, {}, '2001:db8:1:2:9::b')).statusCode, 429); assert.equal((await send(app, '/api/contact', good, {}, '2001:db8:1:3::a')).statusCode, 200);
  });
  it('believes a forwarded address only from our own web server', async () => {
    const { app } = await setup(testConfig({}));
    await send(app, '/api/contact', good, { 'x-forwarded-for': '1.2.3.4' }, '203.0.113.9'); await send(app, '/api/contact', good, { 'x-forwarded-for': '198.51.100.7' }, '127.0.0.1');
    assert.deepEqual((await pool.query('SELECT host(ip) ip FROM enquiries ORDER BY id')).rows.map((r) => r.ip), ['203.0.113.9', '198.51.100.7']);
  });
});

describe('delivery', () => {
  it('keeps everything until keys are added, then sends the backlog', async () => {
    const off = await setup(testConfig({})); await send(off.app, '/api/contact', { ...good, optIn: '1' }); await off.worker.kick(); assert.equal(await count('jobs', 'done_at IS NULL AND attempts = 0'), 3);
    const on = await setup(testConfig(full)); await on.worker.kick(); assert.equal(await count('jobs', 'done_at IS NULL'), 0); assert.equal(posts('/crm/v3/objects/deals').length, 1);
  });
  it('continues after a half-finished HubSpot delivery without a second deal', async () => {
    const { app, worker, errors } = await setup(testConfig(full)); apis.fail = (c) => (c.path.endsWith('/notes') ? 500 : 0);
    await send(app, '/api/contact', good); await worker.kick(); assert.equal(errors.length, 1); assert.ok(!errors[0]!.includes('hub-token'));
    await worker.kick(); assert.equal(posts('/crm/v3/objects/notes').length, 1, 'waits before retrying');
    apis.fail = null; await skipWait(); await worker.kick();
    assert.equal(posts('/crm/v3/objects/contacts').length, 1); assert.equal(posts('/crm/v3/objects/deals').length, 1); assert.equal(await count('jobs', 'done_at IS NULL'), 0);
  });
  it('sends each item once with two workers running', async () => {
    const cfg = testConfig(full), a = await setup(cfg), b = await setup(cfg);
    await Promise.all(Array.from({ length: 8 }, (_, i) => send(a.app, '/api/contact', { ...good, email: `p${i}@example.com` }))); await Promise.all([a.worker.kick(), b.worker.kick()]);
    assert.equal(posts('/crm/v3/objects/deals').length, 8); assert.equal(mail.messages.length, 8);
  });
  it('picks up work left behind by a crash', async () => {
    const { app, worker } = await setup(testConfig(full)); await send(app, '/api/contact', good);
    await pool.query(`UPDATE jobs SET locked_until = now() + interval '1 minute'`); await worker.kick(); assert.equal(await count('jobs', 'done_at IS NOT NULL'), 0);
    await pool.query(`UPDATE jobs SET locked_until = now() - interval '1 second'`); await worker.kick(); assert.equal(await count('jobs', 'done_at IS NULL'), 0);
  });
  it('never overwrites a known customer in HubSpot', async () => {
    const { app, worker } = await setup(testConfig(full)); apis.contacts.set('lead@example.com', { id: '77', properties: { email: 'lead@example.com', lifecyclestage: 'customer', phone: '111', company: 'Real Co' } });
    await send(app, '/api/contact', good); await worker.kick(); assert.equal(apis.calls.filter((c) => c.method === 'PATCH').length, 0); assert.equal(posts('/crm/v3/objects/deals')[0]!.body.associations[0].to.id, '77');
  });
  it('fills gaps and promotes a subscriber to lead', async () => {
    const { app, worker } = await setup(testConfig(full)); apis.contacts.set('lead@example.com', { id: '78', properties: { email: 'lead@example.com', lifecyclestage: 'subscriber' } });
    await send(app, '/api/contact', good); await worker.kick(); assert.deepEqual(apis.calls.find((c) => c.method === 'PATCH')!.body.properties, { phone: good.phone, company: good.organisation, lifecyclestage: 'lead' });
  });
  it('uses the existing contact when HubSpot reports a duplicate', async () => {
    const { app, worker } = await setup(testConfig(full)); apis.contacts.set('lead@example.com', { id: '79', properties: { email: 'lead@example.com' } }); apis.hideContacts = true;
    await send(app, '/api/contact', good); await worker.kick(); assert.equal(posts('/crm/v3/objects/deals')[0]!.body.associations[0].to.id, '79');
  });
});

describe('newsletter', () => {
  it('adds the address to the list', async () => {
    const { app, worker } = await setup(testConfig(full)); assert.equal((await send(app, '/api/subscribe', { email: 'fan@example.com' })).statusCode, 200); await worker.kick();
    assert.deepEqual(posts('/brevo/contacts')[0]!.body, { email: 'fan@example.com', listIds: [7], updateEnabled: true });
  });
  it('asks for confirmation first when double opt-in is set', async () => {
    const { app, worker } = await setup(testConfig({ ...full, BREVO_DOI_TEMPLATE_ID: '3' })); assert.match((await send(app, '/api/subscribe', { email: 'fan@example.com' })).json().message, /confirm/); await worker.kick();
    assert.deepEqual(posts('/brevo/contacts/doubleOptinConfirmation')[0]!.body, { email: 'fan@example.com', includeListIds: [7], templateId: 3, redirectionUrl: `${ORIGIN}/subscribed` }); assert.equal(posts('/brevo/contacts').length, 0);
  });
  it('rejects a bad address', async () => { const { app } = await setup(testConfig({})); assert.equal((await send(app, '/api/subscribe', { email: 'a@b' })).statusCode, 422); });
});

describe('housekeeping', () => {
  it('forgets visitor addresses after 30 days', async () => {
    const { app, worker } = await setup(testConfig({})); await send(app, '/api/contact', good); await send(app, '/api/contact', good); await pool.query(`UPDATE enquiries SET created_at = now() - interval '31 days' WHERE id = 1`);
    await worker.forget(); assert.equal(await count('enquiries', 'ip IS NULL'), 1);
  });
  it('hides internal errors', async () => {
    const dead = connect('postgres://nobody@127.0.0.1:1/none'), app = await buildApp(dead, testConfig({}), () => {}, false), res = await send(app, '/api/contact', good);
    assert.equal(res.statusCode, 500); assert.ok(!/ECONN|postgres|127\.0/.test(res.body)); assert.equal((await app.inject('/api/health')).statusCode, 503); await dead.end();
  });
  it('refuses to start with missing or wrong settings', () => { assert.throws(() => loadConfig({}), /SITE_URL/); assert.throws(() => testConfig({ BREVO_API_KEY: 'x' }), /BREVO_LIST_ID/); assert.throws(() => testConfig({ SMTP_HOST: 'x', SMTP_PORT: 'abc' }), /SMTP_PORT/); });
});
