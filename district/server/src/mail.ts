import nodemailer from 'nodemailer';
import type { Config } from './config.ts';
import type { Enquiry } from './db.ts';
import { companyName } from './validate.ts';

export async function sendNotification(cfg: Config, q: Enquiry): Promise<void> {
  const s = cfg.smtp!, local = ['127.0.0.1', 'localhost'].includes(s.host);
  const t = nodemailer.createTransport({ host: s.host, port: s.port, secure: s.port === 465, requireTLS: s.port !== 465 && !local, connectionTimeout: 12000, socketTimeout: 20000, disableFileAccess: true, disableUrlAccess: true, ...(s.user && { auth: { user: s.user, pass: s.pass } }) });
  const about = companyName(q.company_slug) ?? 'General enquiry';
  const rows = [['About', about], ['Name', q.name], ['Company', q.organisation], ['Email', q.email], ['Phone', q.phone], ['Updates', q.opt_in ? 'Yes, send news' : 'No'], ['Came from', q.source]];
  try {
    await t.sendMail({
      from: { name: 'Urri Group Website', address: cfg.mailFrom }, to: cfg.adminEmail, replyTo: { name: q.name, address: q.email },
      subject: `${about}: new enquiry from ${q.name}`, text: `${rows.map(([k, v]) => `${k}: ${v ?? '-'}`).join('\n')}\n\n${q.message}\n`,
    });
  } finally { t.close(); }
}
