/** Lists undelivered work and tries it all again. Use after fixing a key: npm run retry */
import { loadConfig } from './config.ts';
import { connect } from './db.ts';

const pool = connect(loadConfig().databaseUrl);
const { rows } = await pool.query('SELECT id, kind, attempts, error FROM jobs WHERE done_at IS NULL ORDER BY id');
if (rows.length) console.table(rows); else console.log('Everything has been delivered.');
const { rowCount } = await pool.query('UPDATE jobs SET attempts = 0, run_after = now() WHERE done_at IS NULL AND attempts > 0 AND (locked_until IS NULL OR locked_until < now())');
if (rowCount) console.log(`${rowCount} will be tried again within 30 seconds.`);
await pool.end();
