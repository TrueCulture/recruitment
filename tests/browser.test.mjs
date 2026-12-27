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
/** Runs the steps once per variant, with only that variant live. `large` is its large button: 'form' or 'app'. */
const eachVariant = async (steps) => {
  try {
    for (const key of variantKeys) {
      showOnly(key);
      await steps(key, JSON.parse(original).variants.find((v) => v.key === key).content.lead_contact);
    }
  } finally {
    writeFileSync(fixturePath, original);
  }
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
const PATH = '/werk/promotor-friesland';
// The application form: on the company website, whose address is a setting.
const FORM = JSON.parse(original).settings['site.apply'].url;
const formHost = new URL(FORM).host.replaceAll('.', '\\.');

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
  await context.route(new RegExp(`^https://(${formHost}|wa\\.me)/`), (route) => route.fulfill({ status: 200, contentType: 'text/html', body: '<title>extern</title>' }));
  await page.goto(base + path, { waitUntil: 'networkidle' });
  return { context, page, errors };
}

test('a page that is zoomed in on a phone never scrolls sideways', { skip: !chromium }, async () => {
  // 390 pixels at 150% leaves 260, a small phone at 150% leaves 240.
  try {
    for (const key of variantKeys) {
      showOnly(key);
      await Promise.all([260, 240].flatMap((width) => ['/werk', PATH].map(async (path) => {
        const { context, page } = await open({ width, height: 480 }, PHONE, path);
        const [overflow, cut, broken] = await page.evaluate(() => [
          // The bar at the bottom is fixed, so what sticks out there does not make the page wider: measured by itself.
          Math.max(document.documentElement.scrollWidth, ...[...document.querySelectorAll('.sticky a')].map((e) => Math.ceil(e.getBoundingClientRect().right))) - document.documentElement.clientWidth,
          [...document.querySelectorAll('main a, main button, header a, h1')].filter((e) => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline').map((e) => e.textContent.trim().slice(0, 40)),
          // A word that starts on one line and ends on the next, like "Sollicitee-r".
          [...document.querySelectorAll('main, header')].flatMap((part) => {
            const found = [];
            const walker = document.createTreeWalker(part, NodeFilter.SHOW_TEXT);
            for (let node = walker.nextNode(); node; node = walker.nextNode()) {
              for (const match of node.data.matchAll(/[\p{L}\d]{4,}/gu)) {
                const range = document.createRange();
                // After a soft hyphen ("doorgroei-mogelijkheden") a word may start on a new line. The browser still counts the
                // end of the line before it as part of the first letter, so measure from the second.
                range.setStart(node, match.index + (node.data[match.index - 1] === '\u00ad' ? 1 : 0));
                range.setEnd(node, match.index + match[0].length);
                if (new Set([...range.getClientRects()].map((r) => Math.round(r.top))).size > 1) found.push(match[0]);
              }
            }
            return found;
          }),
        ]);
        assert.ok(overflow <= 0, `variant ${key}, ${path} at ${width}: ${overflow}px wider than the screen`);
        assert.deepEqual(cut, [], `variant ${key}, ${path} at ${width}: text that sticks out of its button or heading`);
        assert.deepEqual(broken, [], `variant ${key}, ${path} at ${width}: words broken in two`);
        await context.close();
      })));
    }
  } finally {
    writeFileSync(fixturePath, original);
  }
});

// The limits in the stylesheet are in rem, and those follow the letter size a visitor has set in the browser itself.
// A style rule on the page (html{font-size:200%}) does not move them, so that would measure a page nobody sees.
test('letters at twice their size, set in the browser itself, keep every page within the screen of a phone', { skip: !chromium }, async () => {
  const large = await chromium.launch({ args: ['--blink-settings=defaultFontSize=32'] });
  try {
    await eachVariant(async (key) => {
      for (const width of [320, 390]) {
        const context = await large.newContext({ viewport: { width, height: 720 }, userAgent: PHONE });
        const page = await context.newPage();
        // The page every post opens: "Noord-Nederland" is the longest name in the line above the headline.
        for (const path of ['/werk/promotor-noord-nederland', '/werk']) {
          await page.goto(base + path, { waitUntil: 'networkidle' });
          await page.waitForTimeout(300);
          // Before any scrolling: the overview has the two round buttons at the top, a vacancy page the bar with all three ways.
          const first = await page.evaluate(() => [...document.querySelectorAll('.top .btn, .sticky.show .btn')].filter((e) => {
            const box = e.getBoundingClientRect();
            return box.width >= 44 && box.height >= 44 && box.left >= 0 && box.right <= innerWidth && box.bottom <= innerHeight;
          }).map((e) => e.dataset.pos));
          assert.deepEqual(first.sort(), path === '/werk' ? ['bel-index-top', 'index-top'] : ['bel-sticky', 'sticky', 'sticky'], `${path} in version ${key}, a screen of ${width}: contact in the first screen`);
          await page.evaluate(() => scrollTo(0, 2600));
          await page.waitForTimeout(300);
          const seen = await page.evaluate((w) => ({
            letters: getComputedStyle(document.documentElement).fontSize,
            wide: document.documentElement.scrollWidth,
            cut: [...document.querySelectorAll('.btn, h1, h2, h3, strong')].filter((e) => {
              const box = e.getBoundingClientRect();
              return getComputedStyle(e).visibility !== 'hidden' && box.width > 1 && (box.right > w + 1 || box.left < -1);
            }).map((e) => e.textContent.trim()),
            // A word that starts on one line and ends on the next, like "Sollicitee-r".
            split: [...document.querySelectorAll('.btn, h1, h2, h3')].flatMap((part) => {
              const walker = document.createTreeWalker(part, NodeFilter.SHOW_TEXT);
              const found = [];
              for (let node = walker.nextNode(); node; node = walker.nextNode()) {
                for (const match of node.data.matchAll(/[\p{L}\d]{4,}/gu)) {
                  const range = document.createRange();
                  range.setStart(node, match.index);
                  range.setEnd(node, match.index + match[0].length);
                  if (new Set([...range.getClientRects()].map((r) => Math.round(r.top))).size > 1) found.push(match[0]);
                }
              }
              return found;
            }),
          }), width);
          assert.equal(seen.letters, '32px', 'the browser setting has no effect here');
          assert.ok(seen.wide <= width, `${path} in version ${key} is ${seen.wide} wide on a screen of ${width}`);
          assert.deepEqual(seen.cut, [], `${path} in version ${key}, a screen of ${width}: cut off at the edge`);
          assert.deepEqual(seen.split, [], `${path} in version ${key}, a screen of ${width}: broken in two in a button or heading`);
        }
        await context.close();
      }
    });
  } finally {
    await large.close();
  }
});

test('the last line of the introduction is never one single word', { skip: !chromium }, async () => {
  await Promise.all([412, 430].map(async (width) => {
    const { context, page } = await open({ width, height: 732 }, PHONE);
    const last = await page.locator('.lead').evaluate((lead) => {
      const words = [];
      const walker = document.createTreeWalker(lead, NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        for (const match of node.data.matchAll(/\S+/g)) {
          const range = document.createRange();
          range.setStart(node, match.index);
          range.setEnd(node, match.index + match[0].length);
          words.push({ text: match[0], top: Math.round(range.getBoundingClientRect().top) });
        }
      }
      return words.filter((word) => Math.abs(word.top - words.at(-1).top) < 6).map((word) => word.text);
    });
    assert.ok(last.length > 1, `${width}px wide: "${last.join(' ')}" stands alone`);
    await context.close();
  }));
});

test('on a phone the apply button is visible without scrolling, in every variant of every vacancy', { skip: !chromium }, async () => {
  // What the browser of a common phone shows (390x664), an older iPhone (375x548), a small Android phone
  // (360x560) and the smallest screen still in use (320x480), each with the browser's own bars in place.
  const screens = [{ width: 390, height: 664 }, { width: 375, height: 548 }, { width: 360, height: 560 }, { width: 320, height: 480 }];
  const paths = JSON.parse(original).landings.map((l) => `/werk/${l.slug}`);
  assert.ok(paths.length >= 4, 'every region, and the page posts link to');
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

test('the bar at the bottom keeps its text on one line on narrow phones and makes way for a contact button in view', { skip: !chromium }, async () => {
  await eachVariant(async (key, large) => {
    for (const width of [320, 360, 375, 390]) {
      const { context, page } = await open({ width, height: 640 }, PHONE);
      await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight * 0.22));
      await page.waitForSelector('.sticky.show');
      const bar = await page.evaluate(() =>
        [...document.querySelectorAll('.sticky a')].map((a) => {
          const b = a.getBoundingClientRect();
          // The text itself must fit too: a word that is wider than its button would stick out of it.
          const text = document.createRange();
          text.selectNodeContents(a);
          return { pos: `${a.dataset.t} ${a.dataset.pos}`, width: Math.round(b.width), height: Math.round(b.height), left: Math.round(b.left), right: Math.round(b.right), fits: text.getBoundingClientRect().right <= b.right + 0.5 };
        }),
      );
      const where = `variant ${key}, ${width}px wide`;
      assert.deepEqual(bar.map((b) => b.pos), large === 'app' ? ['wa_click sticky', 'cta_click sticky', 'wa_click bel-sticky'] : ['cta_click sticky', 'wa_click sticky', 'wa_click bel-sticky'], where);
      assert.deepEqual(bar.map((b) => b.height), [56, 56, 56], `${where}: every button is one line high`);
      assert.equal(bar[2].width, 56, `${where}: calling is a round button`);
      if (large === 'app') assert.ok(bar[0].width >= 80 && bar[1].width >= 95, `${where}: both words fit (${bar[0].width}px, ${bar[1].width}px)`);
      else assert.ok(bar[0].width >= 130 && bar[1].width === 56, `${where}: applying is the large button, messaging a round one (${bar[0].width}px, ${bar[1].width}px)`);
      assert.deepEqual(bar.filter((b) => b.pos.startsWith('cta') || large === 'app').filter((b) => b.width !== 56 && !b.fits).map((b) => b.pos), [], `${where}: the text stays inside its button`);
      assert.ok(bar[2].right <= width && (await page.evaluate(() => document.documentElement.scrollWidth)) <= width, `${where}: nothing runs off the screen`);
      // With another contact button in view the bar steps aside.
      await page.locator('a[data-pos="mid"]').first().scrollIntoViewIfNeeded();
      await page.waitForFunction(() => !document.querySelector('.sticky').classList.contains('show'));
      await context.close();
    }
  });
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

test('the overview lets a visitor pick a region, apply right away or ask a question', { skip: !chromium }, async () => {
  await fetch(`${base}/__events`, { method: 'DELETE' });
  const { context, page, errors } = await open({ width: 390, height: 664 }, PHONE, '/werk?utm_source=linkedin&utm_medium=social&utm_content=li-post-05-start');
  assert.deepEqual(await page.locator('.region strong').allInnerTexts(), ['GRONINGEN', 'FRIESLAND', 'DRENTHE'], 'a tile per region, without the page that is only for links in posts');
  const firstTile = await page.locator('.region').first().boundingBox();
  assert.ok(firstTile.y + firstTile.height <= 664, 'the first region is in view when the page opens');
  assert.ok(firstTile.width > 300 && firstTile.height >= 44, 'the whole tile can be tapped');
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0, 'no sideways scrolling');
  const talk = await page.locator('.top a[data-t="wa_click"]').evaluateAll((links) => links.map((a) => [a.dataset.pos, Math.round(a.getBoundingClientRect().width), Math.round(a.getBoundingClientRect().height)]));
  assert.deepEqual(talk, [['index-top', 44, 44], ['bel-index-top', 44, 44]], 'messaging and calling are in view when the page opens');
  const apply = page.locator('.undecided a[data-t="cta_click"]');
  const target = new URL(await apply.getAttribute('href'));
  assert.equal(target.searchParams.get('utm_campaign'), 'overzicht');
  assert.equal(target.searchParams.get('utm_content'), 'li-post-05-start');
  await apply.click();
  await page.waitForURL((url) => String(url).startsWith(FORM));
  const [click] = await waitForEvent('cta_click');
  assert.equal(click.m.pos, 'index');
  assert.equal(click.l, null, 'counted as a click on the overview, not on a vacancy page');
  assert.equal(click.source, 'linkedin');
  assert.deepEqual(errors, []);
  await context.close();
});

test('the visit is measured: view, reading half, opening a question and clicking apply', { skip: !chromium }, async () => {
  await fetch(`${base}/__events`, { method: 'DELETE' });
  const { context, page } = await open({ width: 390, height: 844 }, PHONE, `${PATH}?utm_source=indeed&utm_medium=jobboard&utm_content=indeed-promotor-friesland`);

  const [view] = await waitForEvent('view');
  assert.equal(view.l, 'promotor-friesland');
  assert.equal(view.r, 'promotor');
  assert.equal(view.source, 'indeed');
  assert.equal(view.content, 'indeed-promotor-friesland');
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
  assert.match(target.searchParams.get('utm_content'), new RegExp(`^(${variantKeys.join('|')})-indeed-promotor-friesland$`));
  await stickyApply.click();
  await page.waitForURL((url) => String(url).startsWith(FORM));
  const [click] = await waitForEvent('cta_click');
  assert.equal(click.m.pos, 'sticky');
  assert.equal(click.visitor, view.visitor);
  await context.close();
});

test('the form, a message and a call are all in view: one large button, the other two equally large under it', { skip: !chromium }, async () => {
  await eachVariant(async (key, large) => {
    const { hero } = JSON.parse(original).variants.find((v) => v.key === key).content;
    for (const [viewport, agent] of [[{ width: 320, height: 640 }, PHONE], [{ width: 390, height: 844 }, PHONE], [{ width: 1280, height: 800 }, DESKTOP]]) {
      await fetch(`${base}/__events`, { method: 'DELETE' });
      const { context, page } = await open(viewport, agent);
      for (const place of ['.hero', '.cta-band']) {
        const read = (links) => links.map((a) => { const b = a.getBoundingClientRect(); return { text: a.innerText.replace(/\s+/g, ' ').trim(), href: a.href, top: Math.round(b.top), width: Math.round(b.width), height: Math.round(b.height) }; });
        const [first] = await page.locator(`${place} .actions > a`).evaluateAll(read);
        const [left, call] = await page.locator(`${place} .talk a`).evaluateAll(read);
        const where = `variant ${key}, ${place} at ${viewport.width}px`;
        assert.deepEqual([first.text, left.text], large === 'app' ? [hero.whatsapp, 'Solliciteer'] : [hero.cta, hero.whatsapp], where);
        const [form, app] = large === 'app' ? [left, first] : [first, left];
        assert.ok(form.href.startsWith(FORM) && app.href.startsWith('https://wa.me/31642787443?text='), where);
        assert.equal(call.text, viewport.width < 600 ? 'Bel ons' : 'Bel ons +31 6 42787443', `${where}: the number is written out where you cannot tap to call`);
        assert.equal(call.href, 'tel:+31642787443', where);
        assert.deepEqual([left.top, left.height], [call.top, call.height], `${where}: next to each other, equally high`);
        assert.equal(left.height, 56, `${where}: one line of text`);
        if (viewport.width < 600) assert.ok(Math.abs(left.width - call.width) <= 1 && first.width > left.width * 1.9, `${where}: equally wide, and the large button is as wide as both`);
      }
      // A phone link opens the phone, not a page; the click must still be counted.
      await page.evaluate(() => document.addEventListener('click', (event) => event.preventDefault()));
      await page.locator('.hero a[data-pos="bel-hero"]').click();
      const [click] = await waitForEvent('wa_click');
      assert.equal(click.m.pos, 'bel-hero');
      await context.close();
    }
  });
});

test('the WhatsApp button opens a chat about this vacancy', { skip: !chromium }, async () => {
  await eachVariant(async (key) => {
    await fetch(`${base}/__events`, { method: 'DELETE' });
    const { context, page } = await open({ width: 390, height: 844 }, PHONE);
    const link = page.locator('.hero a[data-pos="hero"][data-t="wa_click"]');
    const href = new URL(await link.getAttribute('href'));
    assert.equal(href.origin + href.pathname, 'https://wa.me/31642787443', key);
    assert.equal(href.searchParams.get('text'), JSON.parse(original).settings['site.apply'].whatsapp_text.replace('{functie}', 'Promotor').replace('{stad}', 'Friesland'), key);
    const [popup] = await Promise.all([context.waitForEvent('page'), link.click()]);
    await popup.close();
    const [click] = await waitForEvent('wa_click');
    assert.equal(click.m.pos, 'hero', key);
    await context.close();
  });
});

test('at the bottom a visitor can forward the vacancy: easy to tap, on one line, and not in the way of the three buttons', { skip: !chromium }, async () => {
  for (const width of [320, 390, 1280]) {
    const { context, page } = await open({ width, height: 640 });
    const share = page.locator('.pass a');
    await share.scrollIntoViewIfNeeded();
    const box = await share.boundingBox();
    assert.ok(box.height >= 44, `${width}px: ${box.height}px high`);
    assert.ok(box.x >= 0 && box.x + box.width <= width, `${width}px: inside the screen`);
    // The words themselves are measured: the link is one box, also when its text takes two lines.
    assert.equal(await share.evaluate((a) => { const r = document.createRange(); r.selectNode(a.lastChild); return r.getClientRects().length; }), 1, `${width}px: on one line`);
    assert.equal(await share.getAttribute('data-t'), null, 'forwarding is not contact, so a tap is not counted');
    const buttons = await page.locator('.cta-band .actions').boundingBox();
    assert.ok(box.y >= buttons.y + buttons.height, `${width}px: under the buttons`);
    // On a wide screen the question and the link stand on one line: then their middles are level.
    if (width > 800) assert.ok(Math.abs((await page.locator('.pass').evaluate((p) => { const r = document.createRange(); r.selectNode(p.firstChild); const b = r.getBoundingClientRect(); return b.y + b.height / 2; })) - (box.y + box.height / 2)) <= 1);
    const text = new URL(await share.getAttribute('href')).searchParams.get('text');
    assert.match(text, /^Is dit iets voor jou\? Promotor bij True Culture in Friesland, als bijbaan of fulltime: https?:\/\/[^ ]+\/deel-friesland$/);
    await context.close();
  }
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

test('the contact buttons on the overview keep their text on one line', { skip: !chromium }, async () => {
  await Promise.all([320, 345, 360, 375, 390].map(async (width) => {
    const { context, page } = await open({ width, height: 640 }, PHONE, '/werk');
    const heights = await page.locator('.undecided .btn').evaluateAll((list) => list.map((b) => Math.round(b.getBoundingClientRect().height)));
    assert.deepEqual(heights, [56, 56, 56], `${width}px wide`);
    await context.close();
  }));
});

test('"App of bel ons" in a text or an answer starts a message or a call, and counts as contact', { skip: !chromium }, async () => {
  for (const [viewport, agent] of [[{ width: 1280, height: 800 }, DESKTOP], [{ width: 390, height: 664 }, PHONE]]) {
    const { context, page } = await open(viewport, agent);
    await fetch(`${base}/__events`, { method: 'DELETE' });
    await page.locator('summary', { hasText: 'Waar ga ik werken?' }).click();
    // The box about pay, an answer, and the line under the questions: the places where someone hesitates.
    for (const [place, pos] of [['.box', 'text'], ['details[open]', 'faq'], ['.faq-note', 'faq']]) {
      const [app, call] = [page.locator(`${place} a[data-pos="${pos}"]`), page.locator(`${place} a[data-pos="bel-${pos}"]`)];
      assert.match(await app.getAttribute('href'), /^https:\/\/wa\.me\/\d+\?text=Hoi/, place);
      assert.match(await call.getAttribute('href'), /^tel:\+31\d+$/, place);
      // Two short words next to each other: large enough to tap, and never on top of each other.
      const [a, b] = [await app.boundingBox(), await call.boundingBox()];
      for (const box of [a, b]) assert.ok(box.height >= 24 && box.width >= 24, `${place}: ${Math.round(box.width)}x${Math.round(box.height)}`);
      assert.ok(a.x + a.width <= b.x || b.x + b.width <= a.x || a.y + a.height <= b.y || b.y + b.height <= a.y, `${place}: apart`);
      // "ons" belongs to the second link, and on a wide screen the number is written out: there you dial it on your phone.
      assert.match(await page.locator(`${place} a[data-pos$="${pos}"]`).last().innerText(), / ons/, place);
      assert.equal(await call.locator('.num').isVisible(), viewport.width > 800, `${place}: the number`);
    }
    await page.locator('details[open] a[data-pos="faq"]').click();
    await page.locator('details[open] a[data-pos="bel-faq"]').click();
    for (let i = 0; i < 40 && (await events()).filter((e) => e.e === 'wa_click').length < 2; i++) await new Promise((resolve) => setTimeout(resolve, 50));
    assert.deepEqual((await events()).filter((e) => e.e === 'wa_click').map((e) => e.m.pos), ['faq', 'bel-faq']);
    await context.close();
  }
});
