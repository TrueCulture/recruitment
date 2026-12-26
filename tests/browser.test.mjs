// Checks the vacancy page in a real browser: what a visitor on a phone sees, and which events are measured.
// Skipped when no browser is installed.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

// The current texts (tests/fixture.json) in a copy these tests may change, to show one variant at a time.
const root = new URL('..', import.meta.url).pathname;
const fixturePath = join(mkdtempSync(join(tmpdir(), 'tcw-browser-')), 'fixture.json');
const original = readFileSync(join(root, 'tests/fixture.json'), 'utf8');
writeFileSync(fixturePath, original);
process.env.TCW_FIXTURE = fixturePath;
const { startDevServer } = await import('../scripts/dev.mjs');
const variantKeys = [...new Set(JSON.parse(original).variants.map((v) => v.key))].sort();
const showOnly = (key) => {
  const site = JSON.parse(original);
  site.variants = site.variants.filter((v) => v.key === key);
  writeFileSync(fixturePath, JSON.stringify(site));
};

let chromium;
try {
  ({ chromium } = createRequire(import.meta.url)('playwright'));
} catch {
  // No browser here: the tests below are skipped.
}

// A normal phone browser: the site treats "headless" browsers as crawlers and would not count them.
const PHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';
const DESKTOP = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const PATH = '/werk/promotor-straatwerving-leeuwarden';

let server;
let browser;
let base;
before(async () => {
  if (!chromium) return;
  server = await startDevServer(0);
  base = `http://127.0.0.1:${server.address().port}`;
  browser = await chromium.launch();
});
after(async () => {
  await browser?.close();
  server?.close();
});

const events = async () => (await fetch(`${base}/__events`)).json();
const waitForEvent = async (name) => {
  for (let i = 0; i < 40; i++) {
    const found = (await events()).filter((e) => e.e === name);
    if (found.length) return found;
    await new Promise((resolve) => setTimeout(resolve, 50));
  }
  return [];
};

async function open(viewport, userAgent, path = PATH) {
  const context = await browser.newContext({ viewport, userAgent, hasTouch: viewport.width < 600 });
  const page = await context.newPage();
  const errors = [];
  page.on('console', (message) => message.type() === 'error' && errors.push(message.text()));
  page.on('pageerror', (error) => errors.push(String(error)));
  // The application form and WhatsApp are other sites; they are not loaded in tests.
  await context.route(/^https:\/\/(trueculture\.nl|wa\.me)\//, (route) => route.fulfill({ status: 200, contentType: 'text/html', body: '<title>extern</title>' }));
  await page.goto(base + path, { waitUntil: 'networkidle' });
  return { context, page, errors };
}

test('on a phone the apply button is visible without scrolling, in every variant of every vacancy', { skip: !chromium }, async () => {
  try {
    for (const key of variantKeys) {
      showOnly(key);
      // 390x664 is what the browser of a common phone shows; 360x560 is a small phone with the browser bars in place.
      for (const viewport of [{ width: 390, height: 664 }, { width: 360, height: 560 }]) {
        for (const path of ['/werk/promotor-deur-aan-deur-groningen', '/werk/promotor-straatwerving-leeuwarden', '/werk/promotor-events-en-in-store-leeuwarden']) {
          const where = `variant ${key}, ${path} at ${viewport.width}x${viewport.height}`;
          const { context, page, errors } = await open(viewport, PHONE, path);
          const button = await page.locator('[data-first-cta]').boundingBox();
          assert.ok(button.y + button.height <= viewport.height, `${where}: the apply button ends at ${Math.round(button.y + button.height)}px`);
          assert.ok(button.height >= 44, `${where}: large enough to tap`);
          const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
          assert.ok(overflow <= 0, `${where}: the page is ${overflow}px wider than the screen`);
          assert.equal(await page.locator('h1').count(), 1, where);
          assert.equal(await page.evaluate(() => document.fonts.check('900 40px Archivo')), true, 'the heading font is loaded');
          assert.deepEqual(errors, [], where);
          await context.close();
        }
      }
    }
  } finally {
    writeFileSync(fixturePath, original);
  }
});

test('the visit is measured: view, reading half, opening a question and clicking apply', { skip: !chromium }, async () => {
  await fetch(`${base}/__events`, { method: 'DELETE' });
  const { context, page } = await open({ width: 390, height: 844 }, PHONE, `${PATH}?utm_source=indeed&utm_medium=jobboard&utm_content=indeed-straatwerving-leeuwarden`);

  const [view] = await waitForEvent('view');
  assert.equal(view.l, 'promotor-straatwerving-leeuwarden');
  assert.equal(view.r, 'straatwerving');
  assert.equal(view.source, 'indeed');
  assert.equal(view.content, 'indeed-straatwerving-leeuwarden');
  assert.equal(view.device, 'mobile');
  assert.match(view.v, /^[0-9a-f-]{36}$/);

  // The apply bar appears once the first button has scrolled away.
  assert.equal(await page.locator('.sticky.show').count(), 0);
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight * 0.6));
  await page.waitForSelector('.sticky.show');
  assert.equal((await waitForEvent('scroll50')).length, 1);

  await page.locator('details[data-q="1"] summary').click();
  const [question] = await waitForEvent('faq_open');
  assert.equal(question.m.q, 1);
  assert.ok((await page.locator('details[data-q="1"] p').innerText()).trim().length > 20, 'the answer is shown');

  const stickyApply = page.locator('.sticky a[data-t="cta_click"]');
  const target = new URL(await stickyApply.getAttribute('href'));
  assert.equal(target.searchParams.get('utm_source'), 'indeed');
  assert.match(target.searchParams.get('utm_content'), new RegExp(`^(${variantKeys.join('|')})-indeed-straatwerving-leeuwarden$`));
  await stickyApply.click();
  await page.waitForURL(/trueculture\.nl\/solliciteren/);
  const [click] = await waitForEvent('cta_click');
  assert.equal(click.m.pos, 'sticky');
  assert.equal(click.visitor, view.visitor);
  await context.close();
});

test('the WhatsApp button opens a chat with a question about this vacancy', { skip: !chromium }, async () => {
  await fetch(`${base}/__events`, { method: 'DELETE' });
  const { context, page } = await open({ width: 390, height: 844 }, PHONE);
  const link = page.locator('.hero a[data-t="wa_click"]');
  const href = new URL(await link.getAttribute('href'));
  assert.equal(href.origin + href.pathname, 'https://wa.me/31642787443');
  assert.equal(href.searchParams.get('text'), 'Hoi! Ik zag de vacature Promotor straatwerving in Leeuwarden en heb een vraag.');
  const [popup] = await Promise.all([context.waitForEvent('page'), link.click()]);
  await popup.close();
  const [click] = await waitForEvent('wa_click');
  assert.equal(click.m.pos, 'hero');
  await context.close();
});

test('on a desktop the key facts stand next to the headline', { skip: !chromium }, async () => {
  const { context, page, errors } = await open({ width: 1280, height: 800 }, DESKTOP);
  const heading = await page.locator('h1').boundingBox();
  const facts = await page.locator('.facts').boundingBox();
  assert.ok(facts.x > heading.x + heading.width - 1, 'facts are to the right of the headline');
  assert.equal(await page.locator('.sticky').isVisible(), false, 'the apply bar is for phones only');
  assert.deepEqual(errors, []);
  await context.close();
});

test('every link and image has a name a screen reader can read', { skip: !chromium }, async () => {
  for (const path of [PATH, '/werk']) {
    const { context, page } = await open({ width: 390, height: 844 }, PHONE, path);
    const unnamed = await page.evaluate(() => [
      ...[...document.querySelectorAll('a')].filter((a) => !(a.textContent.trim() || a.getAttribute('aria-label'))).map((a) => a.outerHTML.slice(0, 80)),
      ...[...document.querySelectorAll('img')].filter((img) => !img.hasAttribute('alt')).map((img) => img.outerHTML.slice(0, 80)),
    ]);
    assert.deepEqual(unnamed, [], path);
    assert.equal(await page.evaluate(() => document.documentElement.lang), 'nl');
    await context.close();
  }
});
