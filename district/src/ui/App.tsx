import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { bySlug, companies, inquireHref, pillarKeys, pillars, statusColor, statusLabel, statusNote, type Company } from '../data/roster';
import District, { QUALITY, type Mode } from '../scene/District';
import { placements } from '../scene/layout';
import { live } from '../scene/live';

/** The four Urri Travels services that have their own live scene. */
const TRAVEL_SCENES = [
  { name: 'Flights', text: 'Flight booking, domestic and international.' },
  { name: 'Hotels', text: 'Hotel reservations for your stay.' },
  { name: 'Visas', text: 'Visa assistance and documentation.' },
  { name: 'Tours', text: 'Tour and holiday packages.' },
];
const HASH = '#district/';
const slugFromHash = () => { const s = location.hash.startsWith(HASH) ? location.hash.slice(HASH.length) : ''; return bySlug(s) ? s : null; };

function startLevel(): { level: number; auto: boolean } {
  const forced = new URLSearchParams(location.search).get('quality');
  if (forced === 'high') return { level: 3, auto: false };
  if (forced === 'low') return { level: 0, auto: false };
  const memory = (navigator as { deviceMemory?: number }).deviceMemory ?? 8, cores = navigator.hardwareConcurrency ?? 4;
  if (matchMedia('(pointer: coarse)').matches) return { level: memory >= 6 && cores >= 8 ? 2 : 1, auto: true };
  return { level: cores >= 8 && memory >= 8 ? 3 : 2, auto: true };
}

export default function App({ still, onReady }: { still: boolean; onReady: () => void }) {
  const [slug, setSlug] = useState<string | null>(slugFromHash);
  const [mode, setMode] = useState<Mode>(() => (slugFromHash() ? 'focus' : 'hero'));
  const [service, setService] = useState(-1);
  const [hovered, setHovered] = useState<string | null>(null);
  const [menu, setMenu] = useState(false);
  const [query, setQuery] = useState('');
  const [visible, setVisible] = useState(true);
  const [tab, setTab] = useState(!document.hidden);
  const start = useMemo(startLevel, []);
  const [level, setLevel] = useState(start.level);
  const markers = useRef<HTMLDivElement>(null), title = useRef<HTMLHeadingElement>(null), search = useRef<HTMLInputElement>(null), stage = useRef<HTMLDivElement>(null);
  const pushed = useRef(false);
  live.motion = still ? 0 : 1;

  const open = useCallback((s: string) => {
    setSlug(s); setMode('focus'); setService(-1); setMenu(false); setHovered(null);
    const url = HASH + s;
    if (location.hash !== url) { if (pushed.current) history.replaceState(null, '', url); else { history.pushState(null, '', url); pushed.current = true; } }
  }, []);
  const explore = useCallback(() => {
    setMode('explore'); setService(-1);
    if (location.hash.startsWith(HASH)) { if (pushed.current) { pushed.current = false; history.back(); } else history.replaceState(null, '', location.pathname + location.search); }
  }, []);
  const leave = useCallback(() => { setMode('hero'); setMenu(false); }, []);

  useEffect(() => {
    const pop = () => {
      const s = slugFromHash();
      if (s) { setSlug(s); setMode('focus'); setService(-1); } else { pushed.current = false; setMode((m) => (m === 'focus' ? 'explore' : m)); }
    };
    const key = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (menu) setMenu(false); else if (mode === 'focus') explore(); else if (mode === 'explore') leave();
    };
    // Buttons elsewhere on the page can open the district: data-district="urri-travels" or "explore".
    const click = (e: MouseEvent) => {
      const b = (e.target as Element).closest<HTMLElement>('[data-district]'); if (!b) return;
      e.preventDefault(); window.scrollTo({ top: 0, behavior: still ? 'auto' : 'smooth' });
      b.dataset.district === 'explore' ? setMode('explore') : open(b.dataset.district!);
    };
    addEventListener('popstate', pop); addEventListener('keydown', key); document.addEventListener('click', click);
    return () => { removeEventListener('popstate', pop); removeEventListener('keydown', key); document.removeEventListener('click', click); };
  }, [mode, menu, explore, leave, open, still]);

  useEffect(() => {
    document.documentElement.classList.toggle('in-district', mode !== 'hero');
    for (const s of ['.hero-copy', '#content', '.site-footer', '.site-nav']) document.querySelector(s)?.toggleAttribute('inert', mode !== 'hero');
  }, [mode]);
  useEffect(() => { if (mode === 'focus') title.current?.focus({ preventScroll: true }); }, [mode, slug]);
  useEffect(() => { if (menu) search.current?.focus(); }, [menu]);
  useEffect(() => { document.body.style.cursor = hovered ? 'pointer' : ''; }, [hovered]);

  // Stop drawing when nobody can see it: saves battery.
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting)); if (stage.current) io.observe(stage.current);
    const vis = () => setTab(!document.hidden); document.addEventListener('visibilitychange', vis);
    return () => { io.disconnect(); document.removeEventListener('visibilitychange', vis); };
  }, []);

  const company = slug ? bySlug(slug)! : null;
  const step = (d: number) => open(companies[(companies.findIndex((c) => c.slug === slug) + d + companies.length) % companies.length].slug);
  const matches = (c: Company) => (c.name + ' ' + c.desc).toLowerCase().includes(query.trim().toLowerCase());
  const found = companies.filter(matches);

  return (
    <div className={`stage mode-${mode}`} ref={stage}>
      <District mode={mode} slug={slug} service={service} hovered={hovered} level={level} autoTune={start.auto} running={visible && tab}
        onHover={setHovered} onPick={open} onReady={onReady} markers={markers}
        onSlow={() => setLevel((l) => Math.max(0, l - 1))} />
      <div className="markers" ref={markers} data-quality={QUALITY[level].dpr}>
        {placements.map((p) => {
          const c = bySlug(p.slug)!;
          return (
            <button key={p.slug} type="button" className="marker" tabIndex={mode === 'explore' ? 0 : -1} style={{ '--c': statusColor[c.status] } as React.CSSProperties}
              onClick={() => open(p.slug)} onPointerEnter={() => setHovered(p.slug)} onPointerLeave={() => setHovered(null)} onFocus={() => setHovered(p.slug)} onBlur={() => setHovered(null)}
              aria-label={`${c.name}, ${statusLabel[c.status]}`}><i /><span>{c.name.replace('Urri ', '')}</span></button>
          );
        })}
      </div>

      {mode !== 'hero' && (
        <div className="hud">
          <button type="button" className="chip" onClick={mode === 'focus' ? explore : leave}>{mode === 'focus' ? '← Whole district' : '← Back to site'}</button>
          <button type="button" className="chip" aria-expanded={menu} aria-controls="directory-menu" onClick={() => setMenu((m) => !m)}>Find a company</button>
        </div>
      )}
      {mode === 'explore' && !menu && <p className="hint">Drag to look around. Scroll or pinch to zoom. Choose a building to visit.</p>}

      {menu && (
        <div className="finder" id="directory-menu" role="dialog" aria-label="Find a company">
          <input ref={search} type="search" placeholder="Search companies or services" aria-label="Search companies or services" value={query} onChange={(e) => setQuery(e.target.value)} />
          <div className="finder-list">
            {pillarKeys.map((k) => {
              const list = found.filter((c) => c.pillar === k);
              return list.length > 0 && (
                <section key={k}><h3>{pillars[k].name}</h3>{list.map((c) => (
                  <button type="button" key={c.slug} onClick={() => open(c.slug)}><i style={{ background: statusColor[c.status] }} />{c.name}<small>{statusLabel[c.status]}</small></button>
                ))}</section>
              );
            })}
            {found.length === 0 && <p>No company matches “{query}”. Try a service, such as “visa” or “freight”.</p>}
          </div>
        </div>
      )}

      {mode === 'focus' && company && (
        <aside className="panel" aria-labelledby="panel-title" key={company.slug}>
          <p className="badge" style={{ '--c': statusColor[company.status] } as React.CSSProperties}>{statusLabel[company.status]}</p>
          <h2 id="panel-title" ref={title} tabIndex={-1}>{company.name}</h2>
          <p className="panel-pillar">{pillars[company.pillar].name}</p>
          <p className="panel-lead">{company.detail?.tagline ?? company.desc}</p>
          {company.slug === 'urri-travels' ? (
            <>
              <div className="services" role="group" aria-label="See each service in action">
                {TRAVEL_SCENES.map((s, i) => <button type="button" key={s.name} aria-pressed={service === i} onClick={() => setService(service === i ? -1 : i)}>{s.name}</button>)}
              </div>
              <p className="service-text" aria-live="polite">{service >= 0 ? TRAVEL_SCENES[service].text : 'Choose a service to see it come to life.'}</p>
            </>
          ) : (
            <>
              {company.detail && <ul className="service-list">{company.detail.services.map((s) => <li key={s}>{s}</li>)}</ul>}
              <p className="service-text">{statusNote[company.status]}</p>
            </>
          )}
          <a className="btn btn-coral" href={inquireHref(company)}>Email about {company.name}</a>
          <div className="panel-nav">
            <button type="button" className="chip" onClick={() => step(-1)}>Previous</button>
            <button type="button" className="chip" onClick={() => step(1)}>Next building</button>
          </div>
        </aside>
      )}
    </div>
  );
}
