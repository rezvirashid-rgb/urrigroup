/**
 * Delivers saved enquiries and signups. Everything is stored first, so an outage
 * or a missing key only delays delivery. Failed work is retried with growing pauses.
 */
import type pg from 'pg';
import { sendToBrevo } from './brevo.ts';
import type { Config } from './config.ts';
import type { Enquiry, Kind, Signup } from './db.ts';
import { sendToHubspot } from './hubspot.ts';
import { sendNotification } from './mail.ts';

export const MAX_ATTEMPTS = 14;       // spread over roughly two days
interface Job { id: string; kind: Kind; enquiry_id: string | null; signup_id: string | null; progress: Record<string, string>; attempts: number }
type Log = (level: 'info' | 'error', msg: string) => void;

export function createWorker(pool: pg.Pool, cfg: Config, log: Log) {
  const kinds: Kind[] = [...(cfg.smtp ? ['email' as const] : []), ...(cfg.hubspot ? ['hubspot' as const] : []), ...(cfg.brevo ? ['brevo' as const] : [])];
  let running: Promise<void> | null = null, again = false, timer: NodeJS.Timeout | undefined, purge: NodeJS.Timeout | undefined;

  async function deliver(job: Job): Promise<void> {
    if (job.enquiry_id) {
      const q = (await pool.query<Enquiry>('SELECT * FROM enquiries WHERE id = $1', [job.enquiry_id])).rows[0]!;
      if (job.kind === 'email') return sendNotification(cfg, q);
      return sendToHubspot(cfg.hubspot!, q, job.progress, async (step) => {
        Object.assign(job.progress, step);
        await pool.query('UPDATE jobs SET progress = $2 WHERE id = $1', [job.id, job.progress]);
      });
    }
    return sendToBrevo(cfg.brevo!, cfg.siteUrl, (await pool.query<Signup>('SELECT * FROM signups WHERE id = $1', [job.signup_id])).rows[0]!);
  }

  async function drain(): Promise<void> {
    for (;;) {
      // Claim one job for two minutes. If this process dies, the claim expires and it is picked up again.
      const { rows: [job] } = await pool.query<Job>(
        `UPDATE jobs SET locked_until = now() + interval '2 minutes', attempts = attempts + 1
          WHERE id = (SELECT id FROM jobs WHERE done_at IS NULL AND kind = ANY($1) AND attempts < $2 AND run_after <= now()
                        AND (locked_until IS NULL OR locked_until < now()) ORDER BY run_after LIMIT 1 FOR UPDATE SKIP LOCKED)
        RETURNING id, kind, enquiry_id, signup_id, progress, attempts`, [kinds, MAX_ATTEMPTS]);
      if (!job) return;
      try {
        await deliver(job);
        await pool.query('UPDATE jobs SET done_at = now(), locked_until = NULL, error = NULL WHERE id = $1', [job.id]);
      } catch (e) {
        const error = String((e as Error).message).slice(0, 500);
        const wait = Math.min(30 * 2 ** (job.attempts - 1), 6 * 3600);
        await pool.query('UPDATE jobs SET locked_until = NULL, error = $2, run_after = now() + make_interval(secs => $3) WHERE id = $1', [job.id, error, wait]);
        log('error', `${job.kind} job ${job.id}, attempt ${job.attempts}: ${error}`);
      }
    }
  }

  function kick(): Promise<void> {
    if (running) { again = true; return running; }
    running = drain().catch((e) => log('error', `worker: ${(e as Error).message}`)).finally(() => { running = null; if (again) { again = false; void kick(); } });
    return running;
  }
  /** Visitor addresses are only needed to stop spam, so forget them after 30 days. */
  const forget = async () => { for (const t of ['enquiries', 'signups']) await pool.query(`UPDATE ${t} SET ip = NULL WHERE ip IS NOT NULL AND created_at < now() - interval '30 days'`).catch((e) => log('error', `purge: ${e.message}`)); };

  return {
    kick, forget,
    start() { void kick(); void forget(); timer = setInterval(() => void kick(), 30_000); purge = setInterval(() => void forget(), 86_400_000); },
    async stop() { clearInterval(timer); clearInterval(purge); again = false; await running; },
  };
}
