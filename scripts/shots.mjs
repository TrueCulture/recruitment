// Takes screenshots of the vacancy pages as a visitor sees them, so the critic can judge the pages and not
// only the text. Uses the local copy of the site with the texts from content/.
//
//   node scripts/shots.mjs review/ronde-1     -> review/ronde-1/schermen/*.png
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { startDevServer } from './dev.mjs';
import { buildSite } from './content.mjs';

const root = new URL('..', import.meta.url).pathname;
const { chromium } = createRequire(import.meta.url)('playwright');
const out = join(root, process.argv[2] ?? 'review/ronde', 'schermen');
mkdirSync(out, { recursive: true });

const PHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';
// What is visible in the browser of a common phone, and of a small one, with the browser's own bars in place.
const COMMON = { width: 390, height: 664 };
const SMALL = { width: 360, height: 560 };
const SMALLEST = { width: 320, height: 480 };
const TABLET = { width: 800, height: 1100 };
const DESKTOP = { width: 1280, height: 800 };

const fixture = join(mkdtempSync(join(tmpdir(), 'tcw-shots-')), 'fixture.json');
process.env.TCW_FIXTURE = fixture;
// With the form on the page, as visitors have seen it since 29 December 2026. Nothing is sent: the key is not a real one.
process.env.RESEND_API_KEY ??= 're_test';
const site = buildSite();
site.settings['site.form'] = { on: true };
/** Makes one variant letter the only live one, so pages show it without the preview banner. */
const only = (key) => writeFileSync(fixture, JSON.stringify({ ...site, variants: site.variants.filter((v) => v.key === key).map((v) => ({ ...v, is_control: true })) }));
only(site.variants[0].key);

const server = await startDevServer(0);
const base = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch();

async function shot(name, path, viewport, fullPage, scrollTo = 0) {
  const context = await browser.newContext({ viewport, userAgent: PHONE, deviceScaleFactor: 1 });
  const page = await context.newPage();
  await page.goto(base + path, { waitUntil: 'networkidle' });
  // In a picture of the whole page the apply bar would be frozen halfway down; on a phone it sticks to the bottom.
  if (fullPage) await page.addStyleTag({ content: '.sticky{display:none!important}' });
  // Part of the way down, the apply bar is on screen: this is what a reader sees most of the time.
  if (scrollTo) {
    await page.evaluate((part) => window.scrollTo(0, document.documentElement.scrollHeight * part), scrollTo);
    await page.waitForTimeout(500);
  }
  await page.screenshot({ path: join(out, `${name}.png`), fullPage });
  await context.close();
  console.log(`${name}.png`);
}

/** The questions with every answer open: on the other pictures the answers are closed, so nobody would see them. */
async function answers(name, path, viewport) {
  const context = await browser.newContext({ viewport, userAgent: PHONE, deviceScaleFactor: 1 });
  const page = await context.newPage();
  await page.goto(base + path, { waitUntil: 'networkidle' });
  await page.addStyleTag({ content: '.sticky{display:none!important}' });
  await page.evaluate(() => document.querySelectorAll('.faq details').forEach((question) => { question.open = true; }));
  await page.locator('section', { has: page.locator('.faq') }).screenshot({ path: join(out, `${name}.png`) });
  await context.close();
  console.log(`${name}.png`);
}

const pageOf = (role) => site.landings.filter((l) => l.role_slug === role).sort((a, b) => a.sort_order - b.sort_order);
const keys = [...new Set(site.variants.map((v) => v.key))];
for (const role of [...new Set(site.variants.map((v) => v.role_slug))]) {
  // The first page on a common phone, the page with the longest name on the small screens: that is where it gets tight.
  const pages = pageOf(role);
  const first = pages[0];
  const longest = [...pages].sort((a, b) => b.city.length - a.city.length)[0];
  for (const key of keys) {
    only(key);
    await shot(`${first.slug}-${key}-telefoon-eerste-scherm`, `/werk/${first.slug}`, COMMON, false);
    await shot(`${longest.slug}-${key}-telefoon-eerste-scherm`, `/werk/${longest.slug}`, COMMON, false);
    await shot(`${longest.slug}-${key}-kleine-telefoon-eerste-scherm`, `/werk/${longest.slug}`, SMALL, false);
    await shot(`${longest.slug}-${key}-kleinste-telefoon-eerste-scherm`, `/werk/${longest.slug}`, SMALLEST, false);
    await shot(`${first.slug}-${key}-telefoon-hele-pagina`, `/werk/${first.slug}`, COMMON, true);
    await shot(`${first.slug}-${key}-telefoon-onderweg-met-plakbalk`, `/werk/${first.slug}`, COMMON, false, 0.22);
    await shot(`${longest.slug}-${key}-kleinste-telefoon-onderweg-met-plakbalk`, `/werk/${longest.slug}`, SMALLEST, false, 0.22);
    await answers(`${first.slug}-${key}-telefoon-vragen-open`, `/werk/${first.slug}`, COMMON);
    await shot(`${first.slug}-${key}-desktop-eerste-scherm`, `/werk/${first.slug}`, DESKTOP, false);
  }
  only(keys[0]);
  await shot(`${first.slug}-${keys[0]}-desktop-hele-pagina`, `/werk/${first.slug}`, DESKTOP, true);
}
await shot('overzicht-telefoon-eerste-scherm', '/werk', COMMON, false);
await shot('overzicht-kleine-telefoon-eerste-scherm', '/werk', SMALL, false);
await shot('overzicht-kleinste-telefoon', '/werk', SMALLEST, true);
await shot('overzicht-telefoon', '/werk', COMMON, true);
await shot('overzicht-tablet', '/werk', TABLET, false);
await shot('overzicht-desktop', '/werk', DESKTOP, true);

await browser.close();
server.close();
