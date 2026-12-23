import { buildApp } from './app.ts';
import { loadConfig } from './config.ts';
import { connect, migrate } from './db.ts';
import { createWorker } from './worker.ts';

const cfg = loadConfig(), pool = connect(cfg.databaseUrl);
pool.on('error', (e) => console.error('database:', e.message));
await migrate(pool);
const worker = createWorker(pool, cfg, (level, msg) => console[level](msg));
const app = await buildApp(pool, cfg, () => void worker.kick());
await app.listen({ host: cfg.host, port: cfg.port });
worker.start();
console.info(`Forms ready on ${cfg.host}:${cfg.port}. Email ${cfg.smtp ? 'on' : 'off'}, HubSpot ${cfg.hubspot ? 'on' : 'off'}, Brevo ${cfg.brevo ? 'on' : 'off'}.`);
for (const signal of ['SIGTERM', 'SIGINT'] as const) process.once(signal, async () => { await app.close(); await worker.stop(); await pool.end(); process.exit(0); });
