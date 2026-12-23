/** One enquiry becomes a contact (matched by email), a deal, and a note holding the full message. */
import type { Config } from './config.ts';
import type { Enquiry } from './db.ts';
import { api, ApiError } from './http.ts';
import { companyName } from './validate.ts';

type Hub = NonNullable<Config['hubspot']>;
type Save = (progress: Record<string, string>) => Promise<void>;
interface Rec { id: string; properties?: Record<string, string | null> }
const link = (id: string, type: number) => ({ to: { id }, types: [{ associationCategory: 'HUBSPOT_DEFINED', associationTypeId: type }] });
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** `progress` remembers finished steps, so a retry continues and never makes a second deal. */
export async function sendToHubspot(hub: Hub, q: Enquiry, progress: Record<string, string>, save: Save): Promise<void> {
  const call = <T = Rec>(method: string, path: string, body?: unknown) => api<T>(method, hub.base + path, { authorization: `Bearer ${hub.token}` }, body);
  const owner = hub.ownerId ? { hubspot_owner_id: hub.ownerId } : {};
  const about = companyName(q.company_slug) ?? 'General enquiry';

  if (!progress.contact) await save({ contact: await contact() });
  if (!progress.deal) {
    const deal = await call('POST', '/crm/v3/objects/deals', {
      properties: { dealname: `${about} — ${q.name}`, pipeline: hub.pipeline, dealstage: hub.stage, dealtype: 'newbusiness', description: `Website enquiry about ${about}${q.organisation ? `\nTheir company: ${q.organisation}` : ''}`, ...owner },
      associations: [link(progress.contact!, 3)],
    });
    await save({ deal: deal.id });
  }
  if (!progress.note) {
    const rows = [['About', about], ['Name', q.name], ['Company', q.organisation], ['Phone', q.phone], ['Marketing emails', q.opt_in ? 'Opted in' : 'Not opted in'], ['Came from', q.source]].filter((r) => r[1]);
    const note = await call('POST', '/crm/v3/objects/notes', {
      properties: { hs_timestamp: q.created_at.toISOString(), hs_note_body: `<p><strong>Website enquiry</strong></p><p>${rows.map(([k, v]) => `<strong>${k}:</strong> ${esc(v!)}`).join('<br>')}</p><p>${esc(q.message).replace(/\r?\n/g, '<br>')}</p>` },
      associations: [link(progress.contact!, 202), link(progress.deal!, 214)],
    });
    await save({ note: note.id });
  }

  async function contact(): Promise<string> {
    let found: Rec | null = null;
    try { found = await call('GET', `/crm/v3/objects/contacts/${encodeURIComponent(q.email)}?idProperty=email&properties=lifecyclestage,phone,company`); }
    catch (e) { if (!(e instanceof ApiError && e.status === 404)) throw e; }
    if (found) {
      // Anyone can type any email address into a form, so never overwrite details you already hold.
      const have = found.properties ?? {}, props: Record<string, string> = {};
      if (q.phone && !have.phone) props.phone = q.phone;
      if (q.organisation && !have.company) props.company = q.organisation;
      if (!have.lifecyclestage || have.lifecyclestage === 'subscriber') props.lifecyclestage = 'lead';
      if (Object.keys(props).length) await call('PATCH', `/crm/v3/objects/contacts/${found.id}`, { properties: props });
      return found.id;
    }
    const [first, ...rest] = q.name.split(/\s+/);
    try {
      const made = await call('POST', '/crm/v3/objects/contacts', { properties: { email: q.email, firstname: first, lastname: rest.join(' '), lifecyclestage: 'lead', hs_lead_status: 'NEW', ...(q.phone && { phone: q.phone }), ...(q.organisation && { company: q.organisation }), ...owner } });
      return made.id;
    } catch (e) {
      const id = e instanceof ApiError && e.status === 409 ? /Existing ID:\s*(\d+)/.exec(e.message)?.[1] : undefined;
      if (id) return id;                       // created by someone else a moment ago
      throw e;
    }
  }
}
