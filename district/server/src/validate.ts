import roster from '../../src/data/roster.json' with { type: 'json' };

export const companyName = (slug: string | null): string | null => roster.companies.find((c) => c.slug === slug)?.name ?? null;

export interface EnquiryInput { name: string; organisation: string | null; email: string; phone: string | null; companySlug: string | null; message: string; optIn: boolean; source: string | null }
type Result<T> = { ok: true; value: T } | { ok: false; errors: Record<string, string> };

const field = (body: unknown, key: string): string => {
  const v = body && typeof body === 'object' ? (body as Record<string, unknown>)[key] : undefined;
  return typeof v === 'string' ? v.normalize('NFC').trim() : '';
};
// Control characters, plus invisible characters that can reverse or hide text.
const LINE_UNSAFE = /[\p{Cc}\u2028\u2029\u202a-\u202e\u2066-\u2069]/u;
const TEXT_UNSAFE = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f\u202a-\u202e\u2066-\u2069]/gu;
const EMAIL = /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]{1,64}@(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i;

export const isBot = (body: unknown): boolean => field(body, 'website') !== '';
export const validEmail = (s: string): boolean => s.length <= 150 && EMAIL.test(s);

export function parseEnquiry(body: unknown): Result<EnquiryInput> {
  const errors: Record<string, string> = {};
  const line = (key: string, max: number, required?: string): string => {
    const v = field(body, key);
    if (!v && required) errors[key] = required;
    else if ([...v].length > max) errors[key] = `Please use ${max} characters or fewer.`;
    else if (LINE_UNSAFE.test(v)) errors[key] = 'Please remove special characters or line breaks.';
    return v;
  };
  const name = line('name', 120, 'Please enter your name.');
  const organisation = line('organisation', 150);
  const email = line('email', 150, 'Please enter your email address.');
  if (!errors.email && !validEmail(email)) errors.email = 'Please check this email address. It should look like name@example.com.';
  const phone = line('phone', 40);
  if (phone && !errors.phone && !/^[0-9০-৯+()\-.\s]{5,40}$/.test(phone)) errors.phone = 'Please use only numbers, spaces and + ( ) -.';
  const slug = field(body, 'company');
  if (slug && !companyName(slug)) errors.company = 'Please choose a company from the list.';
  const message = field(body, 'message').replace(TEXT_UNSAFE, '');
  if (!message) errors.message = 'Please write a message.';
  else if ([...message].length > 4000) errors.message = 'Please use 4,000 characters or fewer.';
  if (Object.keys(errors).length) return { ok: false, errors };
  // Where they came from is a bonus, never a reason to refuse a message.
  const source = field(body, 'source').replace(/[^\w\s.:/&=,+-]/g, '').slice(0, 200) || null;
  return { ok: true, value: { name, organisation: organisation || null, email, phone: phone || null, companySlug: slug || null, message, optIn: ['1', 'on', 'true'].includes(field(body, 'optIn')) || (body as { optIn?: unknown }).optIn === true, source } };
}

export function parseSignup(body: unknown): Result<string> {
  const email = field(body, 'email');
  return validEmail(email) ? { ok: true, value: email } : { ok: false, errors: { email: 'Please check this email address. It should look like name@example.com.' } };
}
