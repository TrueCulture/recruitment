// Checks the page for the team in a real browser, on a phone: what ends up on the clipboard is what gets sent to a
// candidate, so every situation that once went wrong is played here. Skipped when no browser is installed.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { posts } from '../content/posts.mjs';
import { ANSWER_SPOT, REPLY_CODE, publicLink } from '../scripts/content.mjs';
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

test('someone under 16 gets the short answer, without an amount and without a call', options, async () => {
  const { page, copied, close } = await open();
  await page.locator('#antwoord input').fill('Sanne');
  await page.getByRole('button', { name: 'Wat verdien ik?' }).tap();
  await page.getByRole('button', { name: 'Een leeftijd onder de 16' }).tap();
  await copy(page.locator('#antwoord'));
  assert.equal(await copied(), [begin.replace('[naam]', 'Sanne'), answerTo('Ik ben jonger dan 16')].join('\n\n'));
  await close();
});

test('what was filled in for one candidate never ends up with the next', options, async () => {
  const { page, close } = await open();
  await page.locator('#wa-afspraak-2 input[data-f$="|voornaam"]').first().fill('Lisa');
  assert.equal(await page.locator('#wa-geen-gehoor-2 input[data-f$="|voornaam"]').first().inputValue(), '');
  // The vacancies are complete: nothing in them is left for the team to fill in.
  assert.equal(await page.locator('#indeed input').count(), 0);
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
  // The two guides and the plan have lists of their own.
  const items = await page.locator('section:not(#bellen):not(#planning) .card:not(#gids2) li').allTextContents();
  assert.ok(items.length > 50);
  for (const item of items) assert.match(item.trim(), /^["'(]?[A-ZÀ-Ý0-9€#]/, item);
  await close();
});

test('leaving clears only the card that was used, and one tap brings the details back', options, async () => {
  const { page, copied, close } = await open();
  const lisa = page.locator('#wa-geen-gehoor-2-t0');
  const bram = page.locator('#wa-afspraak-2-t0 [data-f$="|tijd"]');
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
  assert.match(await page.locator('#wa-status-2').textContent(), /kies daar "Een vervolgvraag"/);
  assert.match(await page.locator('#antwoord').textContent(), /Je eerste antwoord/);
  await page.getByRole('button', { name: 'Een vervolgvraag' }).tap();
  assert.match(await page.locator('#antwoord').textContent(), /Vervolg: alleen het antwoord/);
  for (const line of await page.locator('main li').allTextContents()) assert.doesNotMatch(line, /^[a-z]+\.$/, 'a remark fell apart halfway');
  // The remarks stand above the messages here, and the page leaves the closing out by itself.
  assert.doesNotMatch(await page.locator('main').textContent(), /antwoord dat hierboven staat|slot van het bericht weg|haal dan '\[naam\]/);
  await close();
});

test('the page has its own order, and refuses what it cannot show', () => {
  const given = ['li-bericht-3', 'wa-afspraak-2', REPLY_CODE, 'li-profiel-3', 'wa-geen-gehoor-2'];
  const html = teamPage(given, '2026-12-27');
  const { items } = JSON.parse(html.match(/<script type="application\/json" id="data">(.*?)<\/script>/s)[1]);
  assert.deepEqual(items.map((x) => x.code), ['wa-geen-gehoor-2', 'wa-afspraak-2', 'li-profiel-3', 'li-bericht-3']);
  assert.doesNotMatch(html, /href=\\"#wa-herinnering-1/, 'the call guide names a message that is not on the page, but does not link to it');
  assert.throws(() => teamPage(['wa-geen-gehoor-2'], '2026-12-27'), /vaste antwoorden/);
});

test('someone names a time: the page has the whole message ready, with and without an introduction', options, async () => {
  const { page, copied, close } = await open();
  const messages = page.locator('#antwoord .txt');
  const write = async (n, day = 'morgen') => {
    for (const [field, value] of [['naam', 'Sam'], ['dag', day], ['tijd', '16.00 uur']]) {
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
  // The colleague cannot call then: one tap turns the promise into another proposal, and the next choice starts clean.
  await page.getByRole('button', { name: 'Die tijd kan niet (meer)' }).tap();
  assert.equal(await write(0, 'vanavond'), 'Sorry, die tijd lukt me niet. Kan ik je vanavond om 16.00 uur bellen?');
  assert.doesNotMatch(await page.locator('#antwoord').textContent(), /Top, dan bel ik/);
  await page.getByRole('button', { name: 'Iemand noemt een tijd' }).tap();
  assert.match(await messages.nth(0).textContent(), /Top, dan bel ik je/);
  await close();
});

test('someone applies in an app: three ways, and the colleague chooses when he really calls', options, async () => {
  const { page, copied, close } = await open();
  const messages = page.locator('#antwoord .txt');
  const without = (text) => text.replace('[naam] van True Culture hier. ', '');
  await page.getByRole('button', { name: 'Een sollicitatie' }).tap();
  // An application of yesterday gets "vandaag": the promise of 24 hours has almost run out by then.
  assert.match(await page.locator('#antwoord .tip').textContent(), /begint met 'Hoi! Ik wil graag solliciteren\.'.+Kwam het gisteren al\? Kies dan "vandaag"\./s);
  await messages.nth(0).locator('[data-copy]').tap();
  assert.match(await messages.nth(0).locator('.say').textContent(), /Vul eerst in: voornaam, jouw naam, wanneer bel je\?/);
  await messages.nth(0).locator('[data-f$="|voornaam"]').fill('Lisa');
  await messages.nth(0).locator('[data-f="naam"]').fill('Sam');
  await messages.nth(0).locator('select').selectOption('vandaag');
  await copy(messages.nth(0));
  assert.equal(await copied(), 'Hoi Lisa! Sam van True Culture hier. Je sollicitatie is binnen, leuk! Ik bel je vandaag. Wanneer komt het uit?');
  await copy(messages.nth(1));
  assert.equal(await copied(), 'Hoi Lisa! Je sollicitatie is binnen, leuk! Ik bel je vandaag. Wanneer komt het uit?');
  for (const [choice, field] of [['Alleen dat iemand wil solliciteren', 'bericht_als_iemand_wil_solliciteren'], ['Al gesolliciteerd op de website, maar we vinden niets', 'bericht_sollicitatie_niet_gevonden']]) {
    await page.getByRole('button', { name: choice }).tap();
    await copy(messages.nth(0));
    assert.equal(await copied(), reply[field].replace('[naam]', 'Sam'), choice);
    await copy(messages.nth(1));
    assert.equal(await copied(), without(reply[field]), choice);
  }
  await close();
});

test('an application with a time in it stays an application: he hears that it came in, and when we call', options, async () => {
  const { page, copied, close } = await open();
  const tool = replyTool(page);
  await tool.kind('Een sollicitatie');
  assert.doesNotMatch(await page.locator('#antwoord .tip').first().textContent(), /Schrijf dan "Ik bel je/, 'one instruction for one situation: the button does it');
  await tool.tip('Een tijd om te bellen');
  await tool.write({ voornaam: 'Lisa', naam: 'Sam', dag: 'morgen', tijd: '16.15 uur' });
  assert.equal(await copied(), 'Hoi Lisa! Sam van True Culture hier. Je sollicitatie is binnen, leuk! Ik bel je morgen om 16.15 uur.');
  await copy(tool.messages.nth(1));
  assert.equal(await copied(), 'Hoi Lisa! Je sollicitatie is binnen, leuk! Ik bel je morgen om 16.15 uur.');
  await tool.tip('Die tijd kan niet (meer)');
  await tool.write({ dag: 'vrijdag', tijd: '10.00 uur' });
  assert.equal(await copied(), 'Hoi Lisa! Sam van True Culture hier. Je sollicitatie is binnen, leuk! Sorry, die tijd lukt me niet. Kan ik je vrijdag om 10.00 uur bellen?');
  for (const choice of ['Alleen dat iemand wil solliciteren', 'Al gesolliciteerd op de website, maar we vinden niets']) {
    await tool.kind('Een sollicitatie');
    await page.getByRole('button', { name: choice }).tap();
    await tool.tip('Een tijd om te bellen');
    await tool.write({ dag: 'morgen', tijd: '16.15 uur' });
    assert.match(await copied(), /hoeveel dagen per week je wilt werken\. Dan bel ik je morgen om 16\.15 uur\.$/, choice);
  }
  // Whoever names only a time did not apply.
  await tool.kind('Iemand noemt een tijd');
  await tool.write({ dag: 'morgen', tijd: '16.15 uur' });
  assert.equal(await copied(), 'Top, dan bel ik je morgen om 16.15 uur.');
  await close();
});

test('a full stop typed in a field does not end up next to the one in the text', options, async () => {
  const { page, copied, close } = await open();
  const no = page.locator('#wa-afwijzing-1'), reason = no.locator('[data-f$="|reden die met het werk te maken heeft"]');
  await no.locator('[data-f$="|voornaam"]').fill('Yusuf');
  await no.locator('[data-f="naam"]').fill('Sam');
  await reason.fill('.');
  await no.locator('[data-copy]').tap();
  assert.match(await no.locator('.say').textContent(), /Vul eerst in/, 'a full stop is not a reason');
  await reason.fill('we geen plek hebben op de dagen dat jij kunt. ');
  await copy(no);
  assert.match(await copied(), /omdat we geen plek hebben op de dagen dat jij kunt\.\n/);
  assert.match(await page.locator('#wa-niet-gekomen-1 summary').textContent(), /^Wat je daarna doet$/);
  await close();
});

test('someone names an age: the wage of the list, the extra rules at 16 or 17, and never an amount for someone under 16', options, async () => {
  const { page, copied, close } = await open();
  const messages = page.locator('#antwoord .txt'), message = (wage) => reply.bericht_na_een_leeftijd.replace('[uurloon]', wage);
  // The standard answer asks for an age, so what comes back is an answer to someone who has been greeted already.
  await page.getByRole('button', { name: 'Iemand noemt een leeftijd' }).tap();
  await messages.nth(0).locator('[data-copy]').tap();
  assert.match(await messages.nth(0).locator('.say').textContent(), /Vul eerst in: uurloon, met bruto erbij/);
  await messages.nth(0).locator('[data-f$="|uurloon"]').fill('het bedrag uit de lijst bruto');
  await copy(messages.nth(0));
  assert.equal(await copied(), message('het bedrag uit de lijst bruto'));
  // To WhatsApp and back: the wage of this candidate is not the wage of the next one.
  await page.evaluate(() => { for (const hidden of [true, false]) { Object.defineProperty(document, 'hidden', { value: hidden, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); } });
  assert.equal(await messages.nth(0).locator('[data-f$="|uurloon"]').inputValue(), '');
  // Someone of 16 or 17 hears right under the wage that there are extra rules. The next one does not.
  const teen = page.locator('#antwoord').getByRole('button', { name: '16 of 17 jaar' });
  await teen.tap();
  assert.equal(await teen.getAttribute('aria-pressed'), 'true');
  await messages.nth(0).locator('[data-f$="|uurloon"]').fill('het bedrag uit de lijst bruto');
  await copy(messages.nth(0));
  const [wage, ...then] = message('het bedrag uit de lijst bruto').split('\n\n');
  assert.equal(await copied(), [wage, reply.zin_bij_16_of_17, ...then].join('\n\n'));
  // To WhatsApp and back: the next one may be 22, so the extra rules go with the wage. One tap brings both back.
  await page.evaluate(() => { for (const hidden of [true, false]) { Object.defineProperty(document, 'hidden', { value: hidden, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); } });
  assert.equal(await teen.getAttribute('aria-pressed'), 'false');
  assert.doesNotMatch(await messages.nth(0).textContent(), /extra regels/);
  await messages.nth(0).locator('[data-back]').tap();
  assert.equal(await teen.getAttribute('aria-pressed'), 'true');
  assert.equal(await messages.nth(0).locator('[data-f$="|uurloon"]').inputValue(), 'het bedrag uit de lijst bruto');
  assert.match(await messages.nth(0).textContent(), /extra regels/);
  await page.getByRole('button', { name: 'Iemand noemt een leeftijd' }).tap();
  assert.doesNotMatch(await messages.nth(0).textContent(), /extra regels/);
  await page.locator('#antwoord').getByRole('button', { name: 'Jonger dan 16' }).tap();
  await copy(messages.nth(0));
  assert.equal(await copied(), answerTo('Ik ben jonger dan 16'));
  // "Ik ben 17, kan ik bij jullie werken?" is answered by the question about age itself: no button leads away to the wage.
  await page.getByRole('button', { name: 'Het eerste appje' }).tap();
  await page.locator('#vragen').getByRole('button', { name: 'Vanaf welke leeftijd kan het?' }).tap();
  assert.equal(await page.getByRole('button', { name: 'Een leeftijd van 16 of ouder' }).count(), 0);
  // "Hoi, ik ben 22. Wat verdien ik?" is one message with one answer. Another question still gets its own answer after it.
  await page.getByRole('button', { name: 'Het eerste appje' }).tap();
  await page.locator('#vragen').getByRole('button', { name: 'Wat verdien ik?' }).tap();
  await page.getByRole('button', { name: 'Een leeftijd van 16 of ouder' }).tap();
  assert.equal(await messages.count(), 1);
  assert.match(await messages.nth(0).textContent(), /van True Culture hier\. Leuk dat je appt!\s+Voor jou is het vaste uurloon/);
  await page.getByRole('button', { name: 'Het eerste appje' }).tap();
  await page.locator('#vragen').getByRole('button', { name: 'Waar werk ik?' }).tap();
  await page.getByRole('button', { name: 'Een leeftijd van 16 of ouder' }).tap();
  await copy(messages.nth(1));
  assert.equal(await copied(), answerTo('Waar werk ik?'));
  await close();
});

/** The first message of the reply, the choices around it, and a way to fill in only some of its fields. */
const replyTool = (page) => {
  const messages = page.locator('#antwoord .txt');
  return {
    messages, say: (n = 0) => messages.nth(n).locator('.say').textContent(),
    field: (name, n = 0) => messages.nth(n).locator(`[data-f="${name}"], [data-f$="|${name}"]`),
    kind: (name) => page.locator('#soort').getByRole('button', { name }).tap(),
    question: (name) => page.locator('#vragen').getByRole('button', { name }).tap(),
    tip: (name) => page.locator('#antwoord .tip').first().getByRole('button', { name }).tap(),
    async write(values = {}, n = 0) { for (const [name, value] of Object.entries(values)) await this.field(name, n).fill(value); await copy(messages.nth(n)); },
  };
};
const WAGE = 'het bedrag uit de lijst bruto', wageOnly = reply.bericht_na_een_leeftijd.split('\n\n')[0].replace('[uurloon]', WAGE);

test('next to WhatsApp nothing is cleared: the page names what still stands there from the candidate before', options, async () => {
  const { page, close } = await open();
  const tool = replyTool(page);
  // Lisa names a time, Bram applies, and then Kim names a time. An application has a field of its own, and may not hide Lisa's time.
  await tool.kind('Iemand noemt een tijd');
  await tool.write({ dag: 'vandaag', tijd: '16.00 uur' });
  assert.equal(await tool.say(), 'Gekopieerd');
  await tool.kind('Een sollicitatie');
  await tool.messages.nth(0).locator('select').selectOption('vandaag');
  await tool.write({ voornaam: 'Bram', naam: 'Sam' });
  assert.equal(await tool.say(), 'Gekopieerd voor Bram');
  await tool.kind('Iemand noemt een tijd');
  await tool.write();
  assert.equal(await tool.say(), 'Gekopieerd. Let op: deze dag en tijd stuurde je net ook al.');
  // There is no day in a message about the wage: whoever reads "deze dag en tijd" there, looks past the warning.
  await tool.kind('Iemand noemt een leeftijd');
  await tool.write({ uurloon: WAGE });
  assert.equal(await tool.say(), 'Gekopieerd');
  await tool.kind('Iemand noemt een leeftijd');
  await tool.write();
  assert.equal(await tool.say(), 'Gekopieerd. Let op: dit uurloon stuurde je net ook al.');
  await tool.write({ uurloon: 'een ander bedrag bruto' });
  assert.equal(await tool.say(), 'Gekopieerd');
  await close();
});

test('"22, en morgen na 4 uur": an age and a time in one reply get one message', options, async () => {
  const { page, copied, close } = await open();
  const tool = replyTool(page), time = 'Top, dan bel ik je morgen om 16.00 uur.';
  // Our own answer about the wage asks for both, so whoever sends this has been greeted. What to do comes into view by itself.
  await tool.kind('Iemand noemt een leeftijd');
  const tip = await page.locator('#antwoord .tip').first().boundingBox();
  assert.ok(tip.y >= 48 && tip.y + tip.height <= 844, 'the remark is in view after the choice');
  await tool.tip('Er staat ook een tijd in');
  await tool.write({ uurloon: WAGE, dag: 'morgen', tijd: '16.00 uur' });
  assert.equal(await copied(), `${wageOnly}\n\n${time}`);
  assert.doesNotMatch(await copied(), /Wanneer komt het uit/);
  // The time that is not possible may not come back as the proposal.
  await tool.tip('Die tijd kan niet (meer)');
  for (const name of ['dag', 'tijd']) assert.equal(await tool.field(name).inputValue(), '', name);
  await tool.write({ dag: 'vanavond', tijd: '19.00 uur' });
  assert.equal(await copied(), `${wageOnly}\n\nSorry, die tijd lukt me niet. Kan ik je vanavond om 19.00 uur bellen?`);
  // To WhatsApp and back: the next one may name a time that is fine, so the no goes with the rest. One tap brings it all back.
  await page.evaluate(() => { for (const hidden of [true, false]) { Object.defineProperty(document, 'hidden', { value: hidden, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); } });
  const late = page.locator('#antwoord').getByRole('button', { name: 'Die tijd kan niet (meer)' });
  assert.equal(await late.getAttribute('aria-pressed'), 'false');
  assert.doesNotMatch(await tool.messages.nth(0).textContent(), /Sorry/);
  await tool.messages.nth(0).locator('[data-back]').tap();
  assert.equal(await late.getAttribute('aria-pressed'), 'true');
  await copy(tool.messages.nth(0));
  assert.equal(await copied(), `${wageOnly}\n\nSorry, die tijd lukt me niet. Kan ik je vanavond om 19.00 uur bellen?`);
  // The same for someone of 17: the wage, the extra rules, and then the time.
  await tool.kind('Iemand noemt een leeftijd');
  await tool.tip('16 of 17 jaar');
  await tool.tip('Er staat ook een tijd in');
  await tool.write({ uurloon: WAGE, dag: 'morgen', tijd: '16.00 uur' });
  assert.equal(await copied(), `${wageOnly}\n\n${reply.zin_bij_16_of_17}\n\n${time}`);
  // The question, the age and the time at once, found through the time. Nobody gets the question "hoe oud ben je?" back.
  await tool.kind('Het eerste appje');
  await tool.question('Wat is het uurloon?');
  await tool.tip('Een tijd om te bellen');
  await tool.tip('Er staat ook een leeftijd in');
  assert.equal(await tool.messages.count(), 1);
  await tool.write({ naam: 'Sam', uurloon: WAGE, dag: 'morgen', tijd: '16.00 uur' });
  assert.equal(await copied(), `${begin.replace('[naam]', 'Sam')}\n\n${wageOnly}\n\n${time}`);
  // "Ik wil graag meer weten, ik ben 22": the wage is not the whole answer then.
  await tool.kind('Het eerste appje');
  await tool.question('Ik wil graag meer weten');
  await tool.tip('Een leeftijd van 16 of ouder');
  assert.match(await page.locator('#antwoord').textContent(), /Vroeg diegene ook nog iets anders dan wat het verdient\? Stuur dan daarna het antwoord bij "Een vervolgvraag"\./);
  await close();
});

test('someone under 16 names a time or applies: no appointment and no amount, with and without an introduction', options, async () => {
  const { page, copied, close } = await open();
  const tool = replyTool(page), young = answerTo('Ik ben jonger dan 16');
  await tool.field('naam').fill('Sam');
  for (const [kind, ...taps] of [['Iemand noemt een leeftijd', 'Jonger dan 16'], ['Iemand noemt een tijd', 'Er staat ook een leeftijd in', 'Jonger dan 16'], ['Een sollicitatie', 'Een leeftijd onder de 16']]) {
    await tool.kind(kind);
    for (const name of taps) await tool.tip(name);
    assert.equal(await tool.messages.count(), 2, kind);
    await tool.write();
    assert.equal(await copied(), young, kind);
    await tool.write({}, 1);
    assert.equal(await copied(), `${begin.replace('[naam]', 'Sam')}\n\n${young}`, kind);
  }
  // Whoever came from an answer already said whether this is the first message.
  await tool.kind('Het eerste appje');
  await tool.question('Ik wil graag meer weten');
  await tool.tip('Een leeftijd van 16 of ouder');
  await tool.tip('Jonger dan 16');
  assert.equal(await tool.messages.count(), 1);
  await close();
});

test('the next application starts at the first choice, not at the one of the candidate before', options, async () => {
  const { page, close } = await open();
  const tool = replyTool(page);
  await tool.kind('Een sollicitatie');
  await tool.question('Al gesolliciteerd op de website, maar we vinden niets');
  const message = await tool.messages.nth(0).locator('[data-copy]').boundingBox();
  assert.ok(message.y >= 48 && message.y + message.height <= 844, 'the message is in view after the choice');
  await tool.kind('Een sollicitatie');
  assert.match(await tool.messages.nth(0).textContent(), /Je sollicitatie is binnen/);
  assert.doesNotMatch(await tool.messages.nth(0).textContent(), /niet bij ons aangekomen/);
  await close();
});

test('the meeting has its own guide, and the training its own place and length', options, async () => {
  const { page, close } = await open();
  const meeting = page.locator('#kennismaken');
  assert.deepEqual(await meeting.locator('article').evaluateAll((all) => all.map((a) => a.id)), ['wa-niet-gekomen-1', 'wa-welkom-1', 'wa-eerste-dag-1', 'wa-afwijzing-1']);
  // From the heading every message is one tap away: a "no" stands five screens further down.
  for (const id of ['#afspreken', '#kennismaken']) assert.deepEqual(await page.locator(`${id} .w > .pick a`).evaluateAll((all) => all.map((a) => a.getAttribute('href'))), await page.locator(`${id} article`).evaluateAll((all) => all.map((a) => `#${a.id}`)));
  // Every message the guide mentions is one tap away, by the name it has on this page.
  assert.deepEqual(await page.locator('#gids2 a').evaluateAll((all) => all.map((a) => a.getAttribute('href'))), ['#wa-niet-gekomen-1', '#wa-welkom-1', '#wa-afwijzing-1', '#wa-eerste-dag-1']);
  assert.doesNotMatch(await page.locator('#gids2').textContent(), /klaar-om-te-plaatsen|`/);
  await page.locator('#wa-afspraak-2 [data-f="duur"]').fill('een half uur');
  await page.locator('#wa-afspraak-2 [data-f="adres"]').fill('Straat 1');
  assert.match(await page.locator('#wa-welkom-1 .msg').textContent(), /\[adres van de training\]\s+Het duurt ongeveer \[duur van de training\]/);
  // The day before, the address of the training is already there.
  await page.locator('#wa-welkom-1 [data-f="adres van de training"]').fill('Straat 2');
  assert.match(await page.locator('#wa-eerste-dag-1 .msg').textContent(), /op dit adres: Straat 2\./);
  // The reason was written for one person.
  const no = page.locator('#wa-afwijzing-1');
  assert.ok(await no.getByText(/nooit een reden: leeftijd .+ zwangerschap, afkomst of nationaliteit, een accent/).isVisible(), 'which reason is never allowed stands open, next to the field');
  for (const field of await no.locator('input').all()) await field.fill('Lisa');
  await copy(no.locator('.txt'));
  await page.evaluate(() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); });
  assert.equal(await no.locator('[data-f*="|reden"]').inputValue(), '');
  // The next one starts on another day, with another colleague at the door. The address of the training stays the same.
  const first = page.locator('#wa-eerste-dag-1');
  for (const field of ['voornaam', 'tijd', 'wie er klaarstaat']) await first.locator(`[data-f$="|${field}"]`).fill('Lisa');
  await copy(first.locator('.txt'));
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
  assert.equal(await first.locator('[data-f$="|wie er klaarstaat"]').inputValue(), '');
  assert.equal(await first.locator('[data-f="adres van de training"]').inputValue(), 'Straat 2');
  await close();
});

test('the page says from which account a post goes, also when the card about the LinkedIn page is gone', options, async () => {
  const { page, close } = await open();
  const intro = page.locator('#linkedin h2 + p');
  assert.match(await intro.textContent(), /hoe je die maakt, staat hieronder/);
  const later = join(mkdtempSync(join(tmpdir(), 'tcw-team-')), 'index.html');
  writeFileSync(later, teamPage([REPLY_CODE, 'li-post-09-start@2027-01-07'], '2027-01-05'));
  await page.goto(`file://${later}`);
  assert.doesNotMatch(await intro.textContent(), /staat hieronder/);
  assert.match(await intro.textContent(), /Posts plaats je vanaf de bedrijfspagina, niet vanaf je eigen profiel/);
  assert.match(await page.locator('#plan').textContent(), /\(post op de LinkedIn-pagina\)/);
  await close();
});

test('the page says what the weekly mail asks, and from which address an answer counts', options, async () => {
  const { page, close } = await open();
  const week = await page.locator('#weekmail').textContent();
  assert.match(week, /"Recruitment week \.\.\."\. Daarin staan hooguit drie dingen die hij van jullie nodig heeft.+dat nummer en ja, nee of gedaan, bijvoorbeeld "1 gedaan, 2 ja"/);
  assert.match(week, /hoeveel mensen er appten of belden, en hoeveel mensen jullie in totaal aannamen\. Een schatting is genoeg/);
  assert.match(week, /wat van een ander adres komt, voert de agent niet uit\. Zet er geen namen of telefoonnummers van kandidaten in/);
  // The reminder about an application only stops when the mail is out of the way.
  assert.match(week, /"Vandaag bellen: 2 sollicitaties"\. Heb je iemand gesproken\? Archiveer dan de mail met de sollicitatie/);
  // Many remarks on the page say "geef het door aan de agent". The top of the page says how, in a way the run-book follows up.
  assert.match(await page.locator('header').textContent(), /doorgeven aan de recruitment agent\? Zet dat in een antwoord op de laatste weekmail \("Recruitment week \.\.\."\), in het postvak info@trueculture\.nl/);
  assert.doesNotMatch(await page.locator('body').innerText(), /Vragen van kandidaten/);
  await close();
});

test('copying works in a frame that refuses the clipboard', options, async () => {
  const { page, copied, close } = await open({ clipboard: false });
  await copy(page.locator('#li-post-10-werkdag-t0'));
  assert.equal(await copied(), posts.find((p) => p.code === 'li-post-10-werkdag').content.text);
  const [name, path] = Object.entries(reply.links)[0];
  await page.locator('#links').getByRole('button', { name }).tap();
  await page.locator('#linksay').getByText(/^Gekopieerd/).waitFor();
  assert.equal(await copied(), publicLink(path));
  await close();
});

test('the calculator shows a day without a sale first, and only the numbers the colleague filled in', options, async () => {
  const { page, close } = await open();
  const rows = async () => (await page.locator('#som div').allTextContents()).map((row) => row.replace(/\s+/g, ' '));
  // Made-up numbers: the real ones are the company's, and stand nowhere on this page.
  for (const [id, value] of [['r-uren', '6'], ['r-loon', '10'], ['r-prov', '65']]) await page.locator(`#${id}`).fill(value);
  assert.deepEqual((await rows()).map((row) => row.replace(/€.*/, '')), ['Een dag waarop je niks verkoopt', 'Een dag met 4 nieuwe klanten']);
  assert.match((await rows())[0], /60/);
  assert.match((await rows())[1], /320/);
  await page.locator('#r-klant').fill('2');
  assert.match((await rows())[2], /^Een dag met 2 nieuwe klanten.+190/);
  await page.locator('#r-klant').fill('1');
  assert.match((await rows())[2], /^Een dag met 1 nieuwe klant€|^Een dag met 1 nieuwe klant\D/);
  // No line may say how often such a day comes: that differs per person, and the company leaves it open.
  assert.doesNotMatch(await page.locator('#reken').textContent(), /gewone dag|realistisch|gemiddeld/);
  assert.match(await page.locator('#reken').textContent(), /Beloof niet hoe vaak een dag met 4 nieuwe klanten lukt/);
  await close();
});
