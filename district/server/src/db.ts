import pg from 'pg';

export type Kind = 'email' | 'hubspot' | 'brevo';
export interface Enquiry { id: string; name: string; organisation: string | null; email: string; phone: string | null; company_slug: string | null; message: string; opt_in: boolean; source: string | null; created_at: Date }
export interface Signup { id: string; email: string; name: string | null; origin: 'footer' | 'contact_form' }

const MIGRATIONS = [`
  CREATE TABLE enquiries (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name text NOT NULL, organisation text, email text NOT NULL, phone text,
    company_slug text, message text NOT NULL, opt_in boolean NOT NULL DEFAULT false,
    source text, ip inet, created_at timestamptz NOT NULL DEFAULT now());
  CREATE INDEX enquiries_ip ON enquiries (created_at, ip);
  CREATE TABLE signups (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    email text NOT NULL, name text, origin text NOT NULL CHECK (origin IN ('footer', 'contact_form')),
    ip inet, created_at timestamptz NOT NULL DEFAULT now());
  CREATE INDEX signups_ip ON signups (created_at, ip);
  -- Work still to deliver: a notification email, a HubSpot record or a Brevo signup.
  CREATE TABLE jobs (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    kind text NOT NULL CHECK (kind IN ('email', 'hubspot', 'brevo')),
    enquiry_id bigint REFERENCES enquiries ON DELETE CASCADE,
    signup_id bigint REFERENCES signups ON DELETE CASCADE,
    progress jsonb NOT NULL DEFAULT '{}', attempts int NOT NULL DEFAULT 0,
    run_after timestamptz NOT NULL DEFAULT now(), locked_until timestamptz, done_at timestamptz, error text,
    CHECK (num_nonnulls(enquiry_id, signup_id) = 1));
  CREATE INDEX jobs_pending ON jobs (run_after) WHERE done_at IS NULL;
`];

export function connect(url: string): pg.Pool {
  return new pg.Pool({ connectionString: url, max: 8, connectionTimeoutMillis: 5000, statement_timeout: 10000 });
}

/** Creates or upgrades the tables. Safe to run on every start, even from two copies at once. */
export async function migrate(pool: pg.Pool): Promise<void> {
  await transaction(pool, async (c) => {
    await c.query('SELECT pg_advisory_xact_lock(7781001)');
    await c.query('CREATE TABLE IF NOT EXISTS schema_version (version int NOT NULL)');
    const { rows } = await c.query('SELECT coalesce(max(version), 0) AS v FROM schema_version');
    for (let i = rows[0].v; i < MIGRATIONS.length; i++) {
      await c.query(MIGRATIONS[i]!);
      await c.query('INSERT INTO schema_version VALUES ($1)', [i + 1]);
    }
  });
}

export async function transaction<T>(pool: pg.Pool, run: (c: pg.PoolClient) => Promise<T>): Promise<T> {
  const c = await pool.connect();
  try { await c.query('BEGIN'); const r = await run(c); await c.query('COMMIT'); return r; }
  catch (e) { await c.query('ROLLBACK').catch(() => {}); throw e; }
  finally { c.release(); }
}

/**
 * True when this visitor address has sent too much recently. The lock makes
 * simultaneous requests from one address queue up, so a burst can't slip past.
 * IPv6 visitors are counted per /64, because one person usually has a whole /64.
 */
export async function tooMany(c: pg.PoolClient, table: 'enquiries' | 'signups', ip: string, perHour: number, gapSeconds: number): Promise<boolean> {
  const net = 'network(set_masklen($1::inet, CASE WHEN family($1::inet) = 6 THEN 64 ELSE 32 END))';
  await c.query(`SELECT pg_advisory_xact_lock(hashtext($2 || (${net})::text))`, [ip, table]);
  const { rows } = await c.query(
    `SELECT count(*)::int AS n, $2::int > 0 AND coalesce(bool_or(created_at > now() - make_interval(secs => $2::int)), false) AS recent
       FROM ${table} WHERE created_at > now() - interval '1 hour' AND ip <<= ${net}`, [ip, gapSeconds]);
  return rows[0].n >= perHour || rows[0].recent;
}
