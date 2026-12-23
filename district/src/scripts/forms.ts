/** Sends the forms without leaving the page. Without this script, they still work as ordinary forms. */
const opened = Date.now();
let visited = '';
document.addEventListener('urri:visited', (e) => { visited = (e as CustomEvent<string>).detail; });

/** A short note on how someone found us, for the enquiry in HubSpot. No tracking, no cookies. */
function source(): string {
  const q = new URLSearchParams(location.search), out: string[] = [];
  for (const k of ['utm_source', 'utm_medium', 'utm_campaign']) if (q.get(k)) out.push(`${k.slice(4)}=${q.get(k)}`);
  try { const host = document.referrer && new URL(document.referrer).host; if (host && host !== location.host) out.push(`from ${host}`); } catch { /* unreadable referrer */ }
  if (visited) out.push(`visited building ${visited}`);
  return out.join(', ').slice(0, 200);
}

for (const form of document.querySelectorAll<HTMLFormElement>('form[data-form]')) {
  const status = form.querySelector<HTMLElement>('.form-status')!, button = form.querySelector<HTMLButtonElement>('button[type=submit]')!, label = button.textContent!;
  const control = (name: string) => form.elements.namedItem(name) as HTMLInputElement | null;
  const setError = (el: HTMLInputElement, text: string) => {
    const slot = document.getElementById(`${el.id}-error`); if (!slot) return;
    slot.textContent = text; text ? el.setAttribute('aria-invalid', 'true') : el.removeAttribute('aria-invalid');
  };
  const say = (text: string, good: boolean) => { status.textContent = text; status.className = `${status.className.replace(/ (good|bad)/g, '')} ${good ? 'good' : 'bad'}`; };
  const problem = (el: HTMLInputElement) => el.validity.valueMissing ? (el.type === 'email' ? 'Please enter your email address.' : el.name === 'name' ? 'Please enter your name.' : 'Please write a message.')
    : el.validity.typeMismatch ? 'Please check this email address. It should look like name@example.com.' : el.validity.valid ? '' : 'Please check this field.';

  form.noValidate = true;
  form.addEventListener('input', (e) => { const el = e.target as HTMLInputElement; if (el.getAttribute('aria-invalid')) setError(el, ''); });
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (button.disabled) return;
    const fields = [...form.elements].filter((el): el is HTMLInputElement => 'name' in el && !!(el as HTMLInputElement).id);
    for (const el of fields) setError(el, problem(el));
    const bad = fields.find((el) => el.getAttribute('aria-invalid'));
    if (bad) { bad.focus(); return; }

    button.disabled = true; button.textContent = 'Sending…'; status.textContent = '';
    try {
      const res = await fetch(form.action, { method: 'POST', headers: { 'content-type': 'application/json', accept: 'application/json' }, signal: AbortSignal.timeout(20000),
        body: JSON.stringify({ ...Object.fromEntries(new FormData(form)), elapsed: Date.now() - opened, source: source() }) });
      const out = await res.json() as { ok: boolean; message: string; errors?: Record<string, string> };
      say(out.message, out.ok);
      if (out.ok) { form.reset(); form.dispatchEvent(new Event('change')); }
      const first = Object.entries(out.errors ?? {}).map(([k, text]) => { const el = control(k); if (el) setError(el, text); return el; }).find(Boolean);
      first?.focus();
    } catch {
      say('That could not be sent. Your text is still here, so please try again, or email admin@urrigroup.com.', false);
    } finally { button.disabled = false; button.textContent = label; }
  });
}

const company = document.querySelector<HTMLSelectElement>('#f-company');
if (company) {
  const note = document.querySelector<HTMLElement>('#f-company-note')!;
  const update = () => { note.textContent = company.selectedOptions[0]?.dataset.note ?? ''; };
  const choose = (slug: string) => {
    company.value = slug; update();
    document.querySelector('#contact')!.scrollIntoView();
    document.querySelector<HTMLElement>('#f-name')!.focus({ preventScroll: true });
  };
  company.form!.addEventListener('change', update);
  document.addEventListener('urri:inquire', (e) => choose((e as CustomEvent<string>).detail));
  document.addEventListener('click', (e) => { const a = (e.target as Element).closest<HTMLElement>('[data-inquire]'); if (a) { e.preventDefault(); choose(a.dataset.inquire!); } });
}
