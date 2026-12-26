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
const DESKTOP = { width: 1280, height: 800 };

const fixture = join(mkdtempSync(join(tmpdir(), 'tcw-shots-')), 'fixture.json');
process.env.TCW_FIXTURE = fixture;
const site = buildSite();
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

const landing = (role) => site.landings.find((l) => l.role_slug === role).slug;
const keys = [...new Set(site.variants.map((v) => v.key))];
const rolesOf = [...new Set(site.variants.map((v) => v.role_slug))];
for (const key of keys) {
  only(key);
  for (const role of rolesOf) await shot(`${role}-${key}-telefoon-eerste-scherm`, `/werk/${landing(role)}`, COMMON, false);
  await shot(`${rolesOf[1]}-${key}-kleine-telefoon-eerste-scherm`, `/werk/${landing(rolesOf[1])}`, SMALL, false);
  await shot(`${rolesOf[2]}-${key}-kleinste-telefoon-eerste-scherm`, `/werk/${landing(rolesOf[2])}`, SMALLEST, false);
  await shot(`${rolesOf[0]}-${key}-telefoon-hele-pagina`, `/werk/${landing(rolesOf[0])}`, COMMON, true);
}
only(keys[0]);
await shot(`${rolesOf[2]}-${keys[0]}-telefoon-hele-pagina`, `/werk/${landing(rolesOf[2])}`, COMMON, true);
await shot(`${rolesOf[0]}-${keys[0]}-desktop-hele-pagina`, `/werk/${landing(rolesOf[0])}`, DESKTOP, true);
await shot(`${rolesOf[0]}-${keys[0]}-telefoon-onderweg-met-plakbalk`, `/werk/${landing(rolesOf[0])}`, COMMON, false, 0.22);
await shot(`${rolesOf[1]}-${keys[0]}-kleine-telefoon-onderweg-met-plakbalk`, `/werk/${landing(rolesOf[1])}`, SMALL, false, 0.22);
await shot(`${rolesOf[2]}-${keys[0]}-kleinste-telefoon-onderweg-met-plakbalk`, `/werk/${landing(rolesOf[2])}`, SMALLEST, false, 0.22);
await shot('overzicht-telefoon-eerste-scherm', '/werk', COMMON, false);
await shot('overzicht-kleine-telefoon-eerste-scherm', '/werk', SMALL, false);
await shot('overzicht-telefoon', '/werk', COMMON, true);
await shot('overzicht-desktop', '/werk', DESKTOP, false);

await browser.close();
server.close();
