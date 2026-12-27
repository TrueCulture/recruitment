// Checks the page for the team in a real browser, on a phone: what ends up on the clipboard is what gets sent to a
// candidate, so every situation that once went wrong is played here. Skipped when no browser is installed.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { posts } from '../content/posts.mjs';
import { ANSWER_SPOT, publicLink } from '../scripts/content.mjs';
import { teamPage } from '../scripts/teampagina.mjs';

let chromium;
try {
  ({ chromium } = createRequire(import.meta.url)('playwright'));
} catch {
  // No browser here: the tests below are skipped.
}
const options = { skip: chromium ? false : 'geen browser' };
const file = join(mkdtempSync(join(tmpdir(), 'tcw-team-')), 'index.html');
const reply = posts.find((p) => p.code === 'wa-antwoord-2').content;
const answerTo = (question) => reply.answers[question].replace(/\s*\[[^\]]+\]/g, '').trim();
const [begin, end] = reply.text.split(ANSWER_SPOT).map((part) => part.trim());

let browser;
before(async () => {
  if (!chromium) return;
  // With a date behind most texts, so the plan is as long as it can get.
  const rest = posts.filter((p) => p.code !== 'wa-antwoord-2').map((p, i) => (i < 9 ? `${p.code}@2027-01-0${i + 1}` : p.code));
  writeFileSync(file, teamPage(['wa-antwoord-2', ...rest], '2026-12-27'));
  browser = await chromium.launch();
});
after(() => browser?.close());

/** The page as a colleague opens it. `clipboard: false` is a frame in which the browser refuses the clipboard. */
async function open({ clipboard = true } = {}) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' });
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await context.route(/^https?:/, (route) => route.abort());
  const page = await context.newPage();
  if (!clipboard) await page.addInitScript(() => { navigator.clipboard.writeText = () => Promise.reject(new Error('denied')); });
  await page.goto(`file://${file}`);
  return { page, copied: () => page.evaluate(() => navigator.clipboard.readText()), close: () => context.close() };
}

/** Copying takes a moment: the page says when it is done. */
const copy = async (box) => {
  await box.locator('[data-copy]').tap();
  await box.getByText(/^Gekopieerd/).waitFor();
};

test('a colleague who gets a message finds the whole reply in two taps', options, async () => {
  const { page, copied, close } = await open();
  assert.ok((await page.locator('#appen h2').boundingBox()).y < 600, 'the tool is in view when the page opens');
  await page.getByRole('button', { name: 'Is dit deur-aan-deur?' }).tap();
  await page.locator('#antwoord [data-copy]').tap();
  assert.match(await page.locator('#antwoord .say').textContent(), /Vul eerst in/, 'a message with an open field cannot be copied');
  await page.locator('#antwoord input').fill('Sanne');
  await copy(page.locator('#antwoord'));
  assert.equal(await copied(), [begin.replace('[naam]', 'Sanne'), answerTo('Is dit deur-aan-deur?'), end].join('\n\n'));
  await close();
});

test('someone under 18 gets the short answer, without an amount and without a call', options, async () => {
  const { page, copied, close } = await open();
  await page.locator('#antwoord input').fill('Sanne');
  await page.getByRole('button', { name: 'Wat verdien ik?' }).tap();
  await page.getByRole('button', { name: 'Antwoord voor onder de 18' }).tap();
  await copy(page.locator('#antwoord'));
  assert.equal(await copied(), [begin.replace('[naam]', 'Sanne'), answerTo('Ik ben jonger dan 18')].join('\n\n'));
  await close();
});

test('what was filled in for one candidate or region never ends up with the next', options, async () => {
  const { page, close } = await open();
  await page.locator('#wa-afspraak-1 input[data-f$="|voornaam"]').first().fill('Lisa');
  assert.equal(await page.locator('#wa-geen-gehoor-2 input[data-f$="|voornaam"]').first().inputValue(), '');
  await page.locator('#indeed-promotor-groningen input').first().fill('krantenabonnementen');
  assert.equal(await page.locator('#indeed-promotor-friesland input').first().inputValue(), '');
  // The details of a candidate are gone once the message is copied and the colleague goes to WhatsApp.
  const card = page.locator('#wa-geen-gehoor-2-t0');
  for (const field of await card.locator('input').all()) await field.fill('Lisa');
  await copy(card);
  assert.equal(await card.locator('.say').textContent(), 'Gekopieerd voor Lisa');
  await page.evaluate(() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); });
  assert.equal(await card.locator('input[data-f$="|voornaam"]').inputValue(), '');
  await close();
});

test('copying works in a frame that refuses the clipboard', options, async () => {
  const { page, copied, close } = await open({ clipboard: false });
  await copy(page.locator('#li-post-07-nee-t0'));
  assert.equal(await copied(), posts.find((p) => p.code === 'li-post-07-nee').content.text);
  const [name, path] = Object.entries(reply.links)[0];
  await page.locator('#links').getByRole('button', { name }).tap();
  await page.locator('#linksay').getByText(/^Gekopieerd/).waitFor();
  assert.equal(await copied(), publicLink(path));
  await close();
});
