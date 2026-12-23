/**
 * Photographs the 3D district for the still picture shown while it loads
 * (and to visitors who don't get the 3D version). Run after `npm run build`,
 * with `npm run preview` running, then build again. Needs Playwright.
 */
import sharp from 'sharp';
const { chromium } = (await import(process.env.PLAYWRIGHT ?? 'playwright')).default;
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
await Promise.all([['poster', 1600, 900], ['poster-tall', 720, 1440]].map(async ([name, width, height]) => {
  const page = await browser.newPage({ viewport: { width, height } });
  await page.goto((process.env.URL ?? 'http://127.0.0.1:4321') + '/?quality=high');
  await page.waitForSelector('html.is-3d', { timeout: 60000 });
  await page.evaluate(() => { for (const s of ['.hero-copy', '.site-header', '.poster', '.markers']) document.querySelector(s).style.display = 'none'; document.querySelector('.hero').classList.add('photo'); });
  await page.waitForTimeout(14000);                    // let the camera arrive
  await sharp(await page.screenshot({ timeout: 60000 })).webp({ quality: 78 }).toFile(`public/${name}.webp`);
}));
await browser.close();
