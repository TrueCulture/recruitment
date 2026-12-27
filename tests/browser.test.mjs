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
const PATH = '/werk/promotor-straatwerving-friesland';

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
  // What the browser of a common phone shows (390x664), an older iPhone (375x548), a small Android phone
  // (360x560) and the smallest screen still in use (320x480), each with the browser's own bars in place.
  const screens = [{ width: 390, height: 664 }, { width: 375, height: 548 }, { width: 360, height: 560 }, { width: 320, height: 480 }];
  const paths = ['/werk/promotor-deur-aan-deur-friesland', '/werk/promotor-straatwerving-groningen', '/werk/promotor-events-en-in-store-drenthe'];
  const ends = {};
  try {
    for (const key of variantKeys) {
      showOnly(key);
      for (const viewport of screens) {
        for (const path of paths) {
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
          (ends[`${path} at ${viewport.width}x${viewport.height}`] ??= []).push(button.y + button.height);
          await context.close();
        }
      }
    }
  } finally {
    writeFileSync(fixturePath, original);
  }
  // A test compares messages. If one variant pushed the button much further down, it would lose on layout.
  for (const [where, list] of Object.entries(ends)) {
    const spread = Math.round(Math.max(...list) - Math.min(...list));
    assert.ok(spread <= 40, `${where}: the apply button sits ${spread}px lower in one variant than in another (more than a line of text)`);
  }
});

test('on a phone the top bar scrolls away and the apply bar takes over', { skip: !chromium }, async () => {
  const { context, page } = await open({ width: 390, height: 664 }, PHONE);
  await page.evaluate(() => scrollTo(0, 1500));
  await page.waitForSelector('.sticky.show');
  const covered = await page.evaluate(() => {
    const top = document.querySelector('.top').getBoundingClientRect();
    const bar = document.querySelector('.sticky').getBoundingClientRect();
    return { top: Math.max(0, top.bottom), bar: innerHeight - bar.top };
  });
  assert.equal(covered.top, 0, 'the top bar is out of view');
  assert.ok(covered.bar > 40 && covered.bar < 110, `one bar of ${Math.round(covered.bar)}px stays on screen`);
  await context.close();
});

test('the apply bar keeps its text on one line on narrow phones and makes way for an apply button in view', { skip: !chromium }, async () => {
  for (const width of [320, 360, 375, 390]) {
    const { context, page } = await open({ width, height: 640 }, PHONE);
    await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight * 0.22));
    await page.waitForSelector('.sticky.show');
    const bar = await page.evaluate(() => {
      const box = (el) => el.getBoundingClientRect();
      const apply = box(document.querySelector('.sticky .btn-primary'));
      const chat = box(document.querySelector('.sticky .btn-wa'));
      return { apply: Math.round(apply.height), chat: [Math.round(chat.width), Math.round(chat.height)], right: Math.round(chat.right), wide: document.documentElement.scrollWidth };
    });
    assert.equal(bar.apply, 56, `${width}px wide: the apply button in the bar is one line high`);
    assert.deepEqual(bar.chat, [56, 56], `${width}px wide: the WhatsApp button stays round`);
    assert.ok(bar.right <= width && bar.wide <= width, `${width}px wide: nothing runs off the screen`);
    // With another apply button in view the bar steps aside: one apply button at a time.
    await page.locator('a[data-pos="mid"]').scrollIntoViewIfNeeded();
    await page.waitForFunction(() => !document.querySelector('.sticky').classList.contains('show'));
    await context.close();
  }
});

test('a word that is kept together stays inside its sentence', { skip: !chromium }, async () => {
  // A word such as "e-mailadres" is wrapped so it cannot break after the hyphen. That wrapper must never
  // be laid out as a block of its own: it would put the word alone on a line, in the middle of a sentence.
  for (const [path, viewport, agent] of [[PATH, { width: 390, height: 664 }, PHONE], [PATH, { width: 1280, height: 800 }, DESKTOP], ['/werk', { width: 390, height: 664 }, PHONE]]) {
    const { context, page } = await open(viewport, agent, path);
    const kept = await page.evaluate(() => [...document.querySelectorAll('.nb')].map((el) => ({ text: el.textContent, display: getComputedStyle(el).display })));
    if (path === PATH) assert.ok(kept.some((k) => k.text === 'e-mailadres'), 'the page has a kept-together word to check');
    assert.deepEqual(kept.filter((k) => k.display !== 'inline').map((k) => k.text), [], `${path} at ${viewport.width}px: no kept-together word is laid out as a block of its own`);
    await context.close();
  }
});

test('the overview lets a visitor pick a vacancy, apply right away or ask a question', { skip: !chromium }, async () => {
  await fetch(`${base}/__events`, { method: 'DELETE' });
  const { context, page, errors } = await open({ width: 390, height: 664 }, PHONE, '/werk?utm_source=linkedin&utm_medium=social&utm_content=li-post-01-start');
  assert.equal(await page.locator('.role').count(), 3, 'a card per role');
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0, 'no sideways scrolling');
  const chat = await page.locator('.top a[data-t="wa_click"]').boundingBox();
  assert.ok(chat && chat.y + chat.height <= 664, 'the WhatsApp button is in view when the page opens');
  const apply = page.locator('.undecided a[data-t="cta_click"]');
  const target = new URL(await apply.getAttribute('href'));
  assert.equal(target.searchParams.get('utm_campaign'), 'overzicht');
  assert.equal(target.searchParams.get('utm_content'), 'li-post-01-start');
  await apply.click();
  await page.waitForURL(/trueculture\.nl\/solliciteren/);
  const [click] = await waitForEvent('cta_click');
  assert.equal(click.m.pos, 'index');
  assert.equal(click.l, null, 'counted as a click on the overview, not on a vacancy page');
  assert.equal(click.source, 'linkedin');
  assert.deepEqual(errors, []);
  await context.close();
});

test('the visit is measured: view, reading half, opening a question and clicking apply', { skip: !chromium }, async () => {
  await fetch(`${base}/__events`, { method: 'DELETE' });
  const { context, page } = await open({ width: 390, height: 844 }, PHONE, `${PATH}?utm_source=indeed&utm_medium=jobboard&utm_content=indeed-straatwerving-friesland`);

  const [view] = await waitForEvent('view');
  assert.equal(view.l, 'promotor-straatwerving-friesland');
  assert.equal(view.r, 'straatwerving');
  assert.equal(view.source, 'indeed');
  assert.equal(view.content, 'indeed-straatwerving-friesland');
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
  assert.match(target.searchParams.get('utm_content'), new RegExp(`^(${variantKeys.join('|')})-indeed-straatwerving-friesland$`));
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
  assert.equal(href.searchParams.get('text'), 'Hoi! Ik zag de vacature Promotor straatwerving in Friesland en heb een vraag.');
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
