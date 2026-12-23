import type { Config } from './config.ts';
import type { Signup } from './db.ts';
import { api } from './http.ts';

/** Adds a subscriber. With a double opt-in template, Brevo emails them first and adds them once they confirm. */
export async function sendToBrevo(b: NonNullable<Config['brevo']>, siteUrl: string, s: Signup): Promise<void> {
  const [first, ...rest] = (s.name ?? '').split(/\s+/);
  const person = { email: s.email, ...(first && { attributes: { FIRSTNAME: first, ...(rest.length && { LASTNAME: rest.join(' ') }) } }) };
  const headers = { 'api-key': b.key };
  if (b.doiTemplateId) await api('POST', `${b.base}/contacts/doubleOptinConfirmation`, headers, { ...person, includeListIds: [b.listId], templateId: b.doiTemplateId, redirectionUrl: `${siteUrl}/subscribed` });
  else await api('POST', `${b.base}/contacts`, headers, { ...person, listIds: [b.listId], updateEnabled: true });
}
