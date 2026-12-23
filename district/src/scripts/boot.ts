/**
 * Decides whether this visitor gets the 3D district, and loads it AFTER the
 * page itself is readable. Everyone else keeps the still picture and directory.
 */
const root = document.querySelector<HTMLElement>('#district-root')!;
const launch = document.querySelector<HTMLButtonElement>('#launch')!;
const note = document.querySelector<HTMLElement>('#district-status')!;

const webgl = () => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; } };
const params = new URLSearchParams(location.search);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const saveData = (navigator as { connection?: { saveData?: boolean } }).connection?.saveData === true;
const capable = params.get('view') !== '2d' && webgl();

let started = false;
async function start() {
  if (started) return; started = true;
  launch.disabled = true; launch.textContent = 'Opening the district…';
  try {
    const [{ createRoot }, { createElement }, { default: App }] = await Promise.all([import('react-dom/client'), import('react'), import('../ui/App')]);
    createRoot(root).render(createElement(App, { still: calm, onReady: () => {
      document.documentElement.classList.add('is-3d');
      launch.disabled = false; launch.textContent = 'Explore the district'; launch.dataset.district = 'explore';
    } }));
  } catch (e) {
    console.error('3D district could not load', e);
    launch.hidden = true; note.textContent = 'The 3D view could not load. Every company is listed below.';
  }
}

// The button starts hidden in the HTML, so it never appears without JavaScript or WebGL.
launch.hidden = !capable;
if (!capable) {
  // Still picture + directory only.
} else if ((calm || saveData) && !location.hash.startsWith('#district/')) {
  launch.textContent = 'Open the 3D district';
  launch.addEventListener('click', start, { once: true });
} else {
  const idle = window.requestIdleCallback ?? ((f: () => void) => setTimeout(f, 200));
  if (document.readyState === 'complete') idle(() => start()); else addEventListener('load', () => idle(() => start()), { once: true });
  launch.textContent = 'Opening the district…'; launch.disabled = true;
}
