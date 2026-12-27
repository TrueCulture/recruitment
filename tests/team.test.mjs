// Checks the page for the team in a real browser, on a phone: what ends up on the clipboard is what gets sent to a
// candidate, so every situation that once went wrong is played here. Skipped when no browser is installed.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { posts } from '../content/posts.mjs';
import { ANSWER_SPOT, REPLY_CODE, WEEK_FORM, publicLink } from '../scripts/content.mjs';
import { teamPage } from '../scripts/teampagina.mjs';

let chromium;
try {
  ({ chromium } = createRequire(import.meta.url)('playwright'));
} catch {
  // No browser here: the tests below are skipped.
}
const options = { skip: chromium ? false : 'geen browser' };
const file = join(mkdtempSync(join(tmpdir(), 'tcw-team-')), 'index.html');
const reply = posts.find((p) => p.code === REPLY_CODE).content;
const answerTo = (question) => reply.answers[question].replace(/\s*\[[^\]]+\]/g, '').trim();
const [begin, end] = reply.text.split(ANSWER_SPOT).map((part) => part.trim());

let browser;
before(async () => {
  if (!chromium) return;
  // With a date behind most texts, so the plan is as long as it can get.
  const rest = posts.filter((p) => p.code !== REPLY_CODE).map((p, i) => (i < 9 ? `${p.code}@2027-01-0${i + 1}` : p.code));
  writeFileSync(file, teamPage([REPLY_CODE, ...rest], '2026-12-27'));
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
  await page.getByRole('button', { name: 'Een leeftijd onder de 18' }).tap();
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

test('every remark in a list is a whole sentence', options, async () => {
  const { page, close } = await open();
  await page.getByRole('button', { name: 'Een sollicitatie' }).tap();
  // The call guide and the plan have lists of their own.
  const items = await page.locator('section:not(#bellen):not(#planning) li').allTextContents();
  assert.ok(items.length > 50);
  for (const item of items) assert.match(item.trim(), /^["'(]?[A-ZÀ-Ý0-9€#]/, item);
  await close();
});

test('leaving clears only the card that was used, and one tap brings the details back', options, async () => {
  const { page, copied, close } = await open();
  const lisa = page.locator('#wa-geen-gehoor-2-t0');
  const bram = page.locator('#wa-afspraak-1-t0 [data-f$="|tijd"]');
  for (const field of await lisa.locator('input').all()) await field.fill('Lisa');
  await copy(lisa);
  const sent = await copied();
  await bram.fill('10.00 uur');
  // To WhatsApp and back again.
  await page.evaluate(() => { for (const hidden of [true, false]) { Object.defineProperty(document, 'hidden', { value: hidden, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); } });
  assert.equal(await bram.inputValue(), '10.00 uur', 'the next candidate, on another card, stays');
  await lisa.getByRole('button', { name: 'Zet Lisa terug' }).tap();
  await copy(lisa);
  assert.equal(await copied(), sent);
  await close();
});

test('a link to another site never takes the place of the page, which stands in a frame', options, async () => {
  const { page, close } = await open();
  const links = await page.locator('a[href^="http"], a[data-wa]').all();
  assert.ok(links.length > 3);
  for (const link of links) assert.equal(await link.getAttribute('target'), '_blank', await link.getAttribute('href'));
  await close();
});

test('the page says which answer belongs where, in whole sentences', options, async () => {
  const { page, close } = await open();
  // After the automatic message comes a whole first answer, with the offer to call. Someone's own friends get the answer only.
  assert.match(await page.locator('#wa-automatisch-1').textContent(), /kies daar "Het eerste appje"/);
  assert.match(await page.locator('#wa-status-1').textContent(), /kies daar "Een vervolgvraag"/);
  assert.match(await page.locator('#antwoord').textContent(), /Je eerste antwoord/);
  await page.getByRole('button', { name: 'Een vervolgvraag' }).tap();
  assert.match(await page.locator('#antwoord').textContent(), /Vervolg: alleen het antwoord/);
  for (const line of await page.locator('main li').allTextContents()) assert.doesNotMatch(line, /^[a-z]+\.$/, 'a remark fell apart halfway');
  // The remarks stand above the messages here, and the page leaves the closing out by itself.
  assert.doesNotMatch(await page.locator('main').textContent(), /antwoord dat hierboven staat|slot van het bericht weg/);
  await close();
});

test('the page has its own order, and refuses what it cannot show', () => {
  const given = ['li-bericht-2', 'wa-afspraak-1', REPLY_CODE, 'li-profiel-2', 'wa-geen-gehoor-2'];
  const html = teamPage(given, '2026-12-27');
  const { items } = JSON.parse(html.match(/<script type="application\/json" id="data">(.*?)<\/script>/s)[1]);
  assert.deepEqual(items.map((x) => x.code), ['wa-geen-gehoor-2', 'wa-afspraak-1', 'li-profiel-2', 'li-bericht-2']);
  assert.doesNotMatch(html, /href=\\"#wa-herinnering-1/, 'the call guide names a message that is not on the page, but does not link to it');
  assert.throws(() => teamPage(['wa-geen-gehoor-2'], '2026-12-27'), /vaste antwoorden/);
});

test('someone names a time or applies: the page has the whole message ready, with and without an introduction', options, async () => {
  const { page, copied, close } = await open();
  const messages = page.locator('#antwoord .txt');
  const write = async (n) => {
    for (const [field, value] of [['naam', 'Sam'], ['voornaam', 'Lisa'], ['dag', 'morgen'], ['tijd', '16.00 uur']]) {
      const input = messages.nth(n).locator(`[data-f="${field}"], [data-f$="|${field}"]`);
      if (await input.count()) await input.fill(value);
    }
    await copy(messages.nth(n));
    return copied();
  };
  const plain = 'Top, dan bel ik je morgen om 16.00 uur.', greeted = `Hoi! Sam van True Culture hier. Leuk dat je appt!\n\n${plain}`;
  // Whoever starts with the standard answer sees it too: that one ends by asking for a time. Nobody has greeted yet then.
  await page.getByRole('button', { name: 'Een tijd om te bellen' }).tap();
  assert.equal(await page.getByRole('button', { name: 'Iemand noemt een tijd' }).getAttribute('aria-pressed'), 'true');
  // What decides which day it is, is in view together with the first field, and the example does not show the mistake.
  const seen = async (locator) => { const box = await locator.boundingBox(); return box.y >= 48 && box.y + box.height <= 844; };
  assert.ok(await seen(page.locator('#antwoord .tip').first()) && await seen(messages.nth(0).locator('[data-copy]')), 'the remark, the fields and the button are in one view');
  assert.match(await page.locator('#antwoord .tip').first().textContent(), /Dan is "morgen" vandaag/);
  assert.doesNotMatch(await messages.nth(0).locator('[data-f$="|dag"]').getAttribute('placeholder'), /morgen/);
  assert.equal(await write(0), greeted);
  assert.equal(await messages.count(), 1, 'nobody asked a question');
  // Lisa: "wat is het uurloon? je kunt me morgen na 4 uur bellen". First the time, and her question is not forgotten.
  await page.getByRole('button', { name: 'Het eerste appje' }).tap();
  await page.locator('#vragen').getByRole('button', { name: 'Wat is het uurloon?' }).tap();
  await page.getByRole('button', { name: 'Een tijd om te bellen' }).tap();
  assert.equal(await write(0), greeted);
  assert.equal(await write(1), answerTo('Wat is het uurloon?'));
  // The same in a later message: "morgen om 4 uur, en wat is het uurloon?" Nobody introduces himself twice.
  await page.getByRole('button', { name: 'Een vervolgvraag' }).tap();
  await page.getByRole('button', { name: 'Een tijd om te bellen' }).tap();
  assert.equal(await write(0), plain);
  assert.equal(await write(1), answerTo('Wat is het uurloon?'));
  // The other way in: the colleague only knows that there is a time.
  await page.getByRole('button', { name: 'Iemand noemt een tijd' }).tap();
  assert.equal(await write(0), plain);
  assert.equal(await write(1), greeted);
  // Next to WhatsApp on a computer nothing is cleared: this message has no name in it, so the day and the time have to warn.
  assert.match(await messages.nth(1).locator('.say').textContent(), /deze dag en tijd stuurde je net ook al/);
  await page.getByRole('button', { name: 'Een sollicitatie' }).tap();
  const applied = posts.find((p) => p.code === REPLY_CODE).content.bericht_na_doorgestuurde_sollicitatie;
  assert.equal(await write(0), applied.replace('[voornaam]', 'Lisa').replace('[naam]', 'Sam'));
  assert.equal(await write(1), applied.replace('[voornaam]', 'Lisa').replace('[naam] van True Culture hier. ', ''));
  // Both are there already, so nobody has to be told to cut a sentence out.
  assert.doesNotMatch(await page.locator('#antwoord').textContent(), /laat dan/);
  assert.match(await page.locator('#antwoord .tip').textContent(), /^Bel ook echt binnen 24 uur/);
  // An application in between has no time in it. The next candidate can still get the time of the one before.
  await page.getByRole('button', { name: 'Iemand noemt een tijd' }).tap();
  await copy(messages.nth(0));
  assert.match(await messages.nth(0).locator('.say').textContent(), /deze dag en tijd stuurde je net ook al/);
  await close();
});

test('the page says from which account a post goes, also when the card about the LinkedIn page is gone', options, async () => {
  const { page, close } = await open();
  const intro = page.locator('#linkedin h2 + p');
  assert.match(await intro.textContent(), /hoe je die maakt, staat hieronder/);
  const later = join(mkdtempSync(join(tmpdir(), 'tcw-team-')), 'index.html');
  writeFileSync(later, teamPage([REPLY_CODE, 'li-post-05-start@2027-01-07'], '2027-01-05'));
  await page.goto(`file://${later}`);
  assert.doesNotMatch(await intro.textContent(), /staat hieronder/);
  assert.match(await intro.textContent(), /Posts plaats je vanaf de bedrijfspagina, niet vanaf je eigen profiel/);
  assert.match(await page.locator('#plan').textContent(), /\(post op de LinkedIn-pagina\)/);
  await close();
});

test('once a week the page asks the same as the weekly mail, and says from which address it counts', options, async () => {
  const { page, copied, close } = await open();
  await copy(page.locator('#weekmail'));
  assert.equal(await copied(), `${WEEK_FORM.map((line) => `${line}: `).join('\n')}\n\nZet er geen namen of nummers in.`);
  assert.match(await page.locator('#weekmail').textContent(), /over de week ervoor.+van een ander adres neemt de agent niets over/);
  // Many remarks on the page say "geef het door aan de agent". The top of the page says how, in a way the run-book follows up.
  assert.match(await page.locator('header').textContent(), /doorgeven aan de recruitment agent\? Zet dat in een antwoord op de laatste mail "Vragen van kandidaten", in het postvak info@trueculture\.nl/);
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
