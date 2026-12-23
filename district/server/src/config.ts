import { readFileSync } from 'node:fs';

export interface Config {
  siteUrl: string; origins: string[]; host: string; port: number; trustProxy: string[]; databaseUrl: string;
  adminEmail: string; mailFrom: string; smtp: { host: string; port: number; user: string; pass: string } | null;
  hubspot: { token: string; pipeline: string; stage: string; ownerId: string; base: string } | null;
  brevo: { key: string; listId: number; doiTemplateId: number; base: string } | null;
  /** Anti-spam limits per visitor address. */
  perHour: number; minGapSeconds: number; minFillMs: number;
}

export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
  const get = (name: string, fallback = ''): string => {
    const file = env[`${name}_FILE`];
    return (file ? readFileSync(file, 'utf8') : (env[name] ?? '')).trim() || fallback;
  };
  const need = (name: string): string => { const v = get(name); if (!v) throw new Error(`${name} is not set`); return v; };
  const num = (name: string, fallback: number): number => {
    const raw = get(name); if (!raw) return fallback;
    const n = Number(raw); if (!Number.isInteger(n) || n < 0) throw new Error(`${name} must be a whole number`);
    return n;
  };
  const siteUrl = new URL(need('SITE_URL')).origin;
  const brevoKey = get('BREVO_API_KEY'), listId = num('BREVO_LIST_ID', 0);
  if (brevoKey && !listId) throw new Error('BREVO_LIST_ID is needed when BREVO_API_KEY is set');
  return {
    siteUrl, origins: [siteUrl, ...get('ALLOWED_ORIGINS').split(',').map((s) => s.trim()).filter(Boolean).map((s) => new URL(s).origin)],
    host: get('HOST', '127.0.0.1'), port: num('PORT', 8787), trustProxy: get('TRUST_PROXY', 'loopback').split(',').map((s) => s.trim()),
    databaseUrl: need('DATABASE_URL'), adminEmail: get('ADMIN_EMAIL', 'admin@urrigroup.com'), mailFrom: get('MAIL_FROM', 'no-reply@urrigroup.com'),
    smtp: get('SMTP_HOST') ? { host: get('SMTP_HOST'), port: num('SMTP_PORT', 465), user: get('SMTP_USER'), pass: get('SMTP_PASS') } : null,
    hubspot: get('HUBSPOT_TOKEN') ? { token: get('HUBSPOT_TOKEN'), pipeline: get('HUBSPOT_PIPELINE', 'default'), stage: get('HUBSPOT_DEAL_STAGE', 'appointmentscheduled'), ownerId: get('HUBSPOT_OWNER_ID'), base: get('HUBSPOT_API_BASE', 'https://api.hubapi.com') } : null,
    brevo: brevoKey ? { key: brevoKey, listId, doiTemplateId: num('BREVO_DOI_TEMPLATE_ID', 0), base: get('BREVO_API_BASE', 'https://api.brevo.com/v3') } : null,
    perHour: num('LIMIT_PER_HOUR', 5), minGapSeconds: num('LIMIT_GAP_SECONDS', 20), minFillMs: num('MIN_FILL_MS', 2500),
  };
}
