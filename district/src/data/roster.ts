import data from './roster.json';

export type Status = 'active' | 'launching' | 'soon' | 'regulated' | 'development';
export type PillarKey = 'mobility' | 'trade' | 'infrastructure' | 'finance' | 'technology';
export interface Company {
  name: string; slug: string; pillar: PillarKey; status: Status; desc: string; area: string;
  detail?: { tagline: string; lead: string; body: string; services: string[] };
}
export const companies = data.companies as Company[];
export const pillars = data.pillars as Record<PillarKey, { name: string; short: string; desc: string }>;
export const pillarKeys = Object.keys(pillars) as PillarKey[];
export const statusLabel = Object.fromEntries(Object.entries(data.statuses).map(([k, v]) => [k, v.label])) as Record<Status, string>;
/** What each status means for visitors (and how the building looks). */
export const statusNote: Record<Status, string> = {
  active: 'Open for business. The building is lit and busy.',
  launching: 'Launching now. The lights are coming on.',
  soon: 'Coming soon. This building is under construction.',
  regulated: 'Not yet operating. This service needs regulatory approval before it can open.',
  development: 'Still on the drawing board, shown here as a plan.',
};
export const bySlug = (slug: string) => companies.find((c) => c.slug === slug);

export const pillarColor: Record<PillarKey, string> = {
  mobility: '#a57bff', trade: '#F97171', infrastructure: '#6aaef5', finance: '#45d0a6', technology: '#FFD319',
};
export const statusColor: Record<Status, string> = {
  active: '#45d0a6', launching: '#a57bff', soon: '#FFD319', regulated: '#ff9f5a', development: '#8fa3ff',
};
export const contact = { email: 'admin@urrigroup.com', phone: '+8801895610102' };
export const inquireHref = (c: Company) =>
  `mailto:${contact.email}?subject=${encodeURIComponent(`Enquiry about ${c.name}`)}`;
