// Takes screenshots of the vacancy pages as a visitor sees them, so the critic can judge the pages and not
// only the text. Uses the local copy of the site with the texts from content/.
//
//   node scripts/shots.mjs review/ronde-1     -> review/ronde-1/schermen/*.png
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { startDevServer } from './dev.mjs';
import { buildSite } from './content.mjs';

const root = new URL('..', import.meta.url).pathname;
const { chromium } = createRequire(import.meta.url)('playwright');
const out = join(root, process.argv[2] ?? 'review/ronde', 'schermen');
mkdirSync(out, { recursive: true });

const PHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';
const site = buildSite();
const server = await startDevServer(0);
const base = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch();

async function shot(name, path, viewport, fullPage) {
  const context = await browser.newContext({ viewport, userAgent: PHONE, deviceScaleFactor: 1 });
  const page = await context.newPage();
  await page.goto(base + path, { waitUntil: 'networkidle' });
  await page.screenshot({ path: join(out, `${name}.png`), fullPage });
  await context.close();
  console.log(`${name}.png`);
}

// Every variant is opened as a preview (?v=...), so the screenshot shows exactly that variant.
const landing = (role) => site.landings.find((l) => l.role_slug === role);
for (const variant of site.variants) {
  const path = `/werk/${landing(variant.role_slug).slug}?v=${variant.id}`;
  await shot(`${variant.role_slug}-${variant.key}-telefoon-eerste-scherm`, path, { width: 375, height: 667 }, false);
}
const first = site.variants[0];
await shot(`${first.role_slug}-${first.key}-telefoon-hele-pagina`, `/werk/${landing(first.role_slug).slug}?v=${first.id}`, { width: 375, height: 667 }, true);
await shot(`${first.role_slug}-${first.key}-desktop-hele-pagina`, `/werk/${landing(first.role_slug).slug}?v=${first.id}`, { width: 1280, height: 800 }, true);
await shot('overzicht-telefoon', '/werk', { width: 375, height: 667 }, true);
await shot('overzicht-desktop', '/werk', { width: 1280, height: 800 }, false);

await browser.close();
server.close();
