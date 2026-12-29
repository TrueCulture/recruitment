// The form on the vacancy page itself: what the team receives, what is measured, and what happens when it goes wrong.
// No mail ever leaves a test (site/lib/lead.js collects them); the browser part is skipped when no browser is installed.
import { test, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
process.env.TCW_FIXTURE = join(mkdtempSync(join(tmpdir(), 'tcw-form-')), 'fixture.json');
/** The current texts, with this value of the setting 'site.form' (none: the agent has not opened the form yet). */
const setForm = (value, more = {}) => {
  const data = JSON.parse(readFileSync(join(root, 'tests/fixture.json'), 'utf8'));
  if (value) data.settings['site.form'] = value;
  Object.assign(data.settings, more);
  writeFileSync(process.env.TCW_FIXTURE, JSON.stringify(data));
};
setForm({ on: true });
process.env.RESEND_API_KEY = 're_test';
delete process.env.CONTACT_TO_EMAIL;
const { startDevServer } = await import('../scripts/dev.mjs');
const { getSite, fixtureEvents } = await import('../site/lib/data.js');
const { checkLead, fixtureMails, leadMail, network, phoneOf, proofAllowed, recent, seen, sendOnce } = await import('../site/lib/lead.js');
const { settingsOf } = await import('../site/lib/render.js');

let chromium;
try {
  ({ chromium } = createRequire(import.meta.url)('playwright'));
} catch {
  // No browser here: the tests that need one are skipped.
}

const PHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';
const PAGE = '/werk/promotor-friesland';
const site = await getSite();
const { company } = settingsOf(site);
const landing = site.landings.find((l) => l.slug === 'promotor-friesland');
const variant = site.variants.find((v) => v.role_slug === landing.role_slug && v.status === 'live' && v.is_control);

let server;
let browser;
let base;
before(async () => {
  server = await startDevServer(0);
  base = `http://127.0.0.1:${server.address().port}`;
  browser = await chromium?.launch();
});
after(async () => {
  await browser?.close();
  server?.close();
});
let last = 0;
/** Another number for every application: the same person twice within ten minutes is one application. */
const number = () => `06${String(20000000 + ++last)}`;
beforeEach(() => {
  fixtureMails.length = 0;
  fixtureEvents.length = 0;
  recent.clear();
  delete process.env.TCW_MAIL_FAILS;
  process.env.RESEND_API_KEY = 're_test';
  setForm({ on: true });
});

let visitor = 0;
const post = (data, headers = {}) =>
  fetch(`${base}/werk/aanmelden`, {
    method: 'POST',
    headers: { 'user-agent': PHONE, 'content-type': 'application/json', origin: base, 'x-real-ip': `10.0.0.${++visitor}`, ...headers },
    body: typeof data === 'string' ? data : JSON.stringify({ l: landing.slug, v: variant.id, o: ['indeed', 'job', 'x', 'indeed-promotor-friesland-3'], ...data }),
  });
const page = async (path = PAGE, headers = {}) => (await fetch(base + path, { headers: { 'user-agent': PHONE, ...headers } })).text();
/** The words of a page, without scripts and markup. */
const words = (html) => html.replace(/<(script|style)[\s\S]*?<\/\1>/g, '').replace(/<[^>]+>/g, '');
const applications = () => fixtureEvents.filter((e) => e.e === 'apply');

test('a telephone number is accepted the way people type it, and stored in one spelling', () => {
  for (const typed of ['0612345678', '06 12345678', '06-12 34 56 78', '+31 6 12345678', '+31 (0)6 1234 5678', '0031612345678', '31612345678', '612345678']) {
    assert.equal(phoneOf(typed), '0612345678', typed);
  }
  assert.equal(phoneOf('050 123 45 67'), '0501234567', 'a home number');
  assert.equal(phoneOf('+49 1512 3456789'), '+4915123456789', 'a number from abroad');
  for (const typed of ['', '06', '06123456', '061234567890', 'bel me maar', '1234567890', '0012', '+31 6 123']) assert.equal(phoneOf(typed), '', typed);
  for (const typed of ['0906 123456', '0900-123456', '+31 900 123456', '0800 123456']) assert.equal(phoneOf(typed), '', `${typed}: a service, not a person`);
});

test('an application reaches the team as one mail to act on from a telephone', async () => {
  const phone = number();
  const response = await post({ naam: '  Sanne   de Vries ', nummer: phone, plaats: 'Drachten', dagen: '3 à 4 dagen' });
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { ok: true, nummer: `06 ${phone.slice(2)}` });
  assert.equal(fixtureMails.length, 1);
  const [mail] = fixtureMails;
  assert.equal(mail.to, company.email, 'to the company itself, and to nobody else');
  assert.equal(mail.subject, 'Nieuwe sollicitatie: Sanne de Vries (Drachten), Promotor, Friesland');
  assert.match(mail.html, new RegExp(`href="tel:\\+31${phone.slice(1)}"`));
  assert.match(mail.html, new RegExp(`href="https://wa\\.me/31${phone.slice(1)}"`));
  for (const part of ['Naam: Sanne de Vries', `Telefoon: 06 ${phone.slice(2)}`, 'Woonplaats: Drachten', 'Dagen per week: 3 à 4 dagen']) assert.ok(mail.text.includes(part), part);
  // What happens to the mail afterwards: a reminder (draaiboek/dagelijks.md, stap 5) and the term of the privacy statement.
  for (const part of [mail.text, mail.html]) assert.match(part, /Staat hij de volgende ochtend nog in het postvak, dan krijg je een herinnering\. Wordt het niets, gooi hem dan weg, uiterlijk vier weken later\./);
  // The agent counts applications in the mailbox by these two lines.
  assert.match(mail.text, new RegExp(`^Herkomst: source=indeed; medium=job; campaign=promotor-friesland; content=${variant.key}-indeed-promotor-friesland-3$`, 'm'));
  assert.match(mail.text, /^Kenmerk: form-[0-9a-f]{12}$/m);
});

test('a home number gets no chat button', () => {
  const mailTo = (phone) => leadMail({ lead: { name: 'Sam', phone: phoneOf(phone), place: '', days: '' }, job: 'Promotor', region: '', origin: null, ref: 'form-0' });
  for (const phone of ['050 1234567', '088 1234567']) assert.doesNotMatch(JSON.stringify(mailTo(phone)), /wa\.me|Appen|App Sam/, phone);
  for (const phone of ['06 12345678', '+49 1512 3456789']) assert.match(mailTo(phone).html, /https:\/\/wa\.me\/(31612345678|4915123456789)/, phone);
});

test('the measurement knows that a form was sent, and nothing about who sent it', async () => {
  const phone = number();
  await post({ naam: 'Sanne de Vries', nummer: phone, plaats: 'Drachten' }, { cookie: 'tcw=0123456789abcdef01' });
  assert.equal(applications().length, 1);
  const { m, ...event } = applications()[0];
  assert.deepEqual(event, { e: 'apply', visitor: null, l: landing.slug, r: landing.role_slug, v: variant.id, source: 'indeed', medium: 'job', campaign: landing.slug, content: `${variant.key}-indeed-promotor-friesland-3`, device: 'mobile' });
  assert.ok(fixtureMails[0].text.includes(`Kenmerk: ${m.ref}`), 'the reference in the mail, so it is not counted twice');
  assert.doesNotMatch(JSON.stringify(applications()), new RegExp(`Sanne|Vries|Drachten|${phone.slice(2)}|0123456789abcdef01`));
});

test('who is not measured can apply all the same', async () => {
  for (const headers of [{ dnt: '1' }, { 'sec-gpc': '1' }, { cookie: 'tcw_uit=1' }]) {
    fixtureMails.length = 0;
    assert.equal((await post({ naam: 'Sam', nummer: number() }, headers)).status, 200);
    assert.equal(fixtureMails.length, 1);
    // Not measured means: the mail does not say which version and link it was either.
    assert.match(fixtureMails[0].text, /\n\nHerkomst: niet gemeten$/);
    assert.doesNotMatch(JSON.stringify(fixtureMails[0]), /Kenmerk|form-|source=|indeed/);
  }
  // The team tries the form with the name "Proef": the mail arrives and says that it is one, the numbers stay clean.
  assert.equal((await post({ naam: 'Proef', nummer: number() })).status, 200);
  assert.equal(fixtureMails.length, 2);
  assert.match(fixtureMails[1].text, /^Proef: zo komt een sollicitatie .* Je hoeft niets te doen\.\n/);
  assert.doesNotMatch(JSON.stringify(fixtureMails[1]), /Bel het liefst|binnen 24 uur|Archiveer/);
  assert.deepEqual(applications(), []);
});

test('only a name and a number are needed, and what is wrong is said in the field itself', async () => {
  assert.equal((await post({ naam: 'Sam', nummer: number() })).status, 200);
  assert.match(fixtureMails[0].subject, /^Nieuwe sollicitatie: Sam, Promotor, Friesland$/);
  assert.match(fixtureMails[0].text, /Woonplaats: niet ingevuld\nDagen per week: niet ingevuld/);
  const empty = await post({ naam: '', nummer: '' });
  assert.equal(empty.status, 422);
  assert.deepEqual((await empty.json()).fouten, { naam: 'Vul je naam in.', nummer: 'Vul je telefoonnummer in.' });
  assert.deepEqual(checkLead({ naam: 'Sam', nummer: '06 1234' }).errors, { nummer: 'Dit nummer klopt niet. Een 06-nummer heeft 10 cijfers.' });
  assert.equal(fixtureMails.length, 1);
});

test('what someone types cannot change the mail or put a link in it', () => {
  const { lead, errors } = checkLead({ naam: 'Sam\r\nzie https://example.com', nummer: '0612345678', plaats: 'Assen\u2028<b>x</b>', dagen: 'altijd' });
  assert.deepEqual(errors, { naam: 'Vul je naam in.' }, 'an address is not a name');
  assert.deepEqual([lead.place, lead.days], ['', '']);
  const mail = leadMail({ lead: { name: `Jo "O'Neil" & co`, phone: '0612345678', place: '', days: '' }, job: 'Promotor', region: 'Drenthe', origin: { source: '<i>' }, ref: 'form-0' });
  assert.ok(mail.html.includes('Jo &quot;O&#39;Neil&quot; &amp; co') && !mail.html.includes('<i>'));
  assert.ok(!/[\r\n]/.test(mail.subject));
});

test('scripts and other websites cannot fill the mailbox', async () => {
  // Never "ok" without a mail: a browser that fills in forms by itself may fill in the hidden field too.
  const hidden = await post({ naam: 'Sam', nummer: number(), tc_extra: 'https://example.com' });
  assert.deepEqual([hidden.status, (await hidden.json()).ok], [400, false]);
  for (const origin of ['https://example.com', 'null', '']) assert.equal((await post({ naam: 'Sam', nummer: number() }, { origin })).status, 403, origin);
  assert.equal((await post('geen json')).status, 400);
  assert.equal((await post(`{"naam":"${'x'.repeat(3000)}"}`)).status, 400);
  assert.equal((await fetch(`${base}/werk/aanmelden`, { headers: { 'user-agent': PHONE } })).status, 405);
  assert.equal(fixtureMails.length, 0);
  const many = async (count, address) => {
    const answers = [];
    for (let i = 0; i < count; i++) answers.push((await post({ naam: 'Sam', nummer: number() }, { 'x-real-ip': address(i) })).status);
    return answers;
  };
  assert.deepEqual(await many(9, () => '10.9.9.9'), [...Array(8).fill(200), 429], 'one address, nine times in a row');
  // An IPv6 connection has more addresses than anyone can use: they count as one.
  assert.deepEqual(await many(9, (i) => `2a02:a44:1:2::${i + 1}`), [...Array(8).fill(200), 429]);
  // From everywhere at once: sixteen went out above, the thirty-first of the ten minutes does not.
  assert.deepEqual(await many(16, (i) => `10.8.0.${i + 1}`), [...Array(14).fill(200), 429, 429]);
  assert.equal(fixtureMails.length, 30);
});

test('one connection is one address, however it is written', () => {
  for (const [address, expected] of [['203.0.113.9', '203.0.113.9'], ['::ffff:203.0.113.9', '203.0.113.9'], ['2a02:a44:1:2:3:4:5:6', '2a02:a44:1:2'], ['2a02:a44::1', '2a02:a44:0:0'], ['', '']]) {
    assert.equal(network(address), expected);
  }
});

test('tapping twice is one application; after a mail that did not go out the next try counts', async () => {
  const phone = number();
  process.env.TCW_MAIL_FAILS = '1';
  assert.equal((await post({ naam: 'Sam', nummer: phone })).status, 502);
  assert.deepEqual(fixtureEvents, [{ e: 'apply_failed' }], 'nothing arrived: that is all that is kept');
  delete process.env.TCW_MAIL_FAILS;
  assert.equal((await post({ naam: 'Sam', nummer: phone })).status, 200);
  assert.equal((await post({ naam: ' sam', nummer: `+31 ${phone.slice(1)}` })).status, 200);
  assert.equal(fixtureMails.length, 1);
  assert.equal(applications().length, 1);
  // Two people who share a number are two applications.
  assert.equal((await post({ naam: 'Bas', nummer: phone })).status, 200);
  assert.deepEqual(fixtureMails.map((mail) => mail.subject.match(/: (\w+)/)[1]), ['Sam', 'Bas']);
  // Ten minutes later it is a new one.
  assert.equal(seen('zz', 0), 1);
  assert.equal(seen('zz', 9 * 60_000), 2);
  assert.equal(seen('zz', 30 * 60_000), 1);
});

test('who sends again while the first mail is still under way hears how that one went', async () => {
  for (const [arrives, first, second] of [[true, 'sent', 'again'], [false, false, false]]) {
    let finish;
    const send = () => new Promise((resolve) => (finish = resolve));
    const answers = Promise.all([sendOnce('a', send, 0), sendOnce('a', () => assert.fail('a second mail'), 0)]);
    finish(arrives);
    assert.deepEqual(await answers, [first, second]);
    // Sent: for ten minutes nobody sends it again. Not sent: the next try counts.
    assert.equal(await sendOnce('a', async () => true, 9 * 60_000), arrives ? 'again' : 'sent');
    assert.equal(await sendOnce('a', async () => true, 21 * 60_000), 'sent');
    assert.equal(await sendOnce('a', async () => false, 42 * 60_000), false);
  }
  assert.equal(await sendOnce('b', async () => { throw new Error('stuk'); }), false);
});

test('once the form is open it is on every page, and the notice below says what it does', async () => {
  for (const path of ['/werk', ...site.landings.map((l) => `/werk/${l.slug}`)]) {
    const html = await page(path);
    assert.match(html, /<dialog class="apply" id="aanmelden"/, path);
    assert.match(words(html), /Solliciteer je op deze pagina, dan mailen we wat je invult naar ons team\./);
    assert.match(words(html), /Wat je invult, staat daar niet in, wel een kenmerk dat ook in die e-mail staat\. Meten we je niet, dan staat in die e-mail alleen wat je invult/);
    assert.doesNotMatch(words(html), /vul je geen gegevens in/);
    // Whoever hesitates in the form can send a message or call from there: those count as much as the form.
    const dialog = /<dialog class="apply"[\s\S]*?<\/form>/.exec(html)[0];
    assert.match(dialog, /data-t="wa_click" data-pos="form-open"/, path);
    assert.match(dialog, /href="tel:[^"]+" data-t="wa_click" data-pos="bel-form-open"/, path);
  }
  // A number stays with its word: "bij 4" at the end of a line reads as something else.
  for (const { slug } of site.landings) {
    const running = (await page(`/werk/${slug}`)).match(/<(?:p class="lead"|dd|li|p)>[\s\S]*?<\/(?:p|dd|li)>/g).filter((part) => !/class="(?:or|sub|fine)"/.test(part));
    assert.ok(running.some((part) => part.includes('4&nbsp;klanten')) && running.some((part) => part.includes('24&nbsp;uur')), slug);
    for (const part of running) assert.doesNotMatch(part, /\d (?:à \d|uur\b|minuten\b|klanten\b)/, slug);
  }
  // A search engine may know that applying happens on this page itself.
  assert.match(await page('/werk/promotor-groningen'), /"directApply":true/);
  const health = await (await fetch(`${base}/werk/gezondheid?diep=1`)).json();
  assert.deepEqual([health.ok, health.form, health.problems], [true, 'aan', []]);
});

test('without the mail key, or before the agent opens the form, everything works as before', async () => {
  for (const [key, setting, form] of [['', { on: true }, 'uit'], ['re_test', null, 'klaar'], ['re_test', { on: false }, 'klaar']]) {
    process.env.RESEND_API_KEY = key;
    setForm(setting);
    const html = await page('/werk/promotor-groningen');
    assert.doesNotMatch(html, /<dialog class/);
    assert.doesNotMatch(html, /"directApply":true/);
    assert.match(words(html), /vul je geen gegevens in: dat doe je pas op het sollicitatieformulier van True Culture\./);
    assert.match(html, /href="https:\/\/trueculture\.nl\/solliciteren\?[^"]*" data-t="cta_click" data-pos="hero"/);
    assert.equal((await post({ naam: 'Sam', nummer: number() })).status, 404);
    const health = await (await fetch(`${base}/werk/gezondheid?diep=1`)).json();
    assert.deepEqual([health.ok, health.form, health.mail], [true, form, form === 'klaar' ? true : undefined]);
  }
  assert.equal(fixtureMails.length, 0);
});

test('the check of the site sees a mail key that does not work', async () => {
  process.env.TCW_MAIL_FAILS = '1';
  const check = async () => (await fetch(`${base}/werk/gezondheid?diep=1`)).json();
  const health = await check();
  assert.equal(health.ok, false);
  assert.match(health.problems.join(), /het formulier op de pagina kan niet mailen/);
  // Before the form is open nobody is hurt by it: the site is fine, and the agent sees that the key is not.
  setForm(null);
  assert.deepEqual(await check().then(({ ok, form, mail }) => [ok, form, mail]), [true, 'klaar', false]);
});

test('a test mail is only sent with the right code, and the settings of the site do not give that code away', async () => {
  const code = 'a'.repeat(32);
  const site = (word) => ({ settings: { 'site.proef': { sha256: createHash('sha256').update(word).digest('hex') } } });
  assert.equal(proofAllowed(site(code), code), true);
  for (const given of ['', 'b'.repeat(32), code.slice(1), undefined, site(code).settings['site.proef'].sha256]) assert.equal(proofAllowed(site(code), given), false);
  assert.equal(proofAllowed({ settings: {} }, ''), false, 'no code in the database: nobody can');
  assert.equal(proofAllowed(site(''), ''), false);
  assert.equal(proofAllowed(site('kort'), 'kort'), false);
  await fetch(`${base}/werk/gezondheid?proef=${code}`);
  assert.equal(fixtureMails.length, 0);
});

test('the test of the agent goes through the form itself, also before the form is open', async (t) => {
  const code = 'c'.repeat(32);
  const known = { 'site.proef': { sha256: createHash('sha256').update(code).digest('hex') } };
  const prove = async (given = code) => (await (await fetch(`${base}/werk/gezondheid?proef=${given}`)).json()).proof_sent;
  setForm(null, known);
  assert.equal(await prove('d'.repeat(32)), undefined, 'a wrong code does nothing');
  assert.equal((await post({ naam: 'Sam', nummer: number(), proef: 'd'.repeat(32) })).status, 404, 'closed is closed for everyone else');
  assert.equal(fixtureMails.length, 0);
  assert.equal(await prove(), true);
  assert.equal(await prove(), undefined, 'once in ten minutes');
  assert.equal(fixtureMails.length, 1);
  assert.match(fixtureMails[0].subject, /^Nieuwe sollicitatie: Proef van de recruitment agent, \d\d:\d\d uur, Promotor$/);
  assert.deepEqual(fixtureEvents, [], 'not an application');
  // A later test hears how its own mail went, not how the first one went.
  recent.clear();
  t.mock.method(Date.prototype, 'toLocaleTimeString', () => '99:99');
  process.env.TCW_MAIL_FAILS = '1';
  assert.equal(await prove(), false);
  delete process.env.TCW_MAIL_FAILS;
  // The public address of the site counts as our own, whatever name the request came in on.
  setForm({ on: true });
  const own = new URL(site.settings['site.address'].url).origin;
  assert.equal((await post({ naam: 'Sam', nummer: number() }, { origin: own })).status, 200);
});

/** Links and buttons in a screen that has just come into view work after half a second. */
const settle = (tab) => tab.waitForTimeout(600);
const open = async (viewport, { path = PAGE, large = false, clock = false } = {}) => {
  const context = await browser.newContext({ viewport, userAgent: PHONE, hasTouch: viewport.width < 600 });
  const tab = await context.newPage();
  tab.setDefaultTimeout(5000);
  if (clock) await tab.clock.install();
  const errors = [];
  tab.on('pageerror', (error) => errors.push(String(error)));
  await context.route(/^https:\/\/(trueculture\.nl|wa\.me)\//, (route) => route.fulfill({ status: 200, contentType: 'text/html', body: '<title>extern</title>' }));
  await tab.goto(base + path, { waitUntil: 'networkidle' });
  if (large) await tab.addStyleTag({ content: 'html{font-size:200%}' });
  return { context, tab, errors };
};
const FORM_LINK = 'main a[data-t="cta_click"]';
const dialogOpen = (tab) => tab.evaluate(() => document.getElementById('aanmelden').open);

test('on a phone: tap, fill in a name and a number, sent, without leaving the page', { skip: !chromium }, async () => {
  const { context, tab, errors } = await open({ width: 390, height: 664 });
  await tab.locator(FORM_LINK).first().tap();
  assert.equal(await dialogOpen(tab), true);
  // Everything up to and including the button is in view at once.
  const button = await tab.locator('#aanmelden [type=submit]').boundingBox();
  assert.ok(button.y + button.height <= 664, `the button ends at ${button.y + button.height}`);
  await settle(tab);
  await tab.locator('#aanmelden [type=submit]').tap();
  await tab.locator('#e-naam', { hasText: 'Vul je naam in.' }).waitFor();
  assert.equal(await tab.evaluate(() => document.activeElement.id), 'f-naam', 'the first field that is wrong gets the focus');
  assert.equal(await tab.getAttribute('#f-nummer', 'aria-invalid'), 'true');
  const phone = number();
  await tab.fill('#f-naam', 'Sanne de Vries');
  assert.equal(await tab.textContent('#e-naam'), '', 'the message goes while you type');
  await tab.fill('#f-nummer', phone);
  await tab.locator('.chips span', { hasText: 'Fulltime' }).tap();
  await tab.locator('#aanmelden [type=submit]').tap();
  await tab.locator('.sent:not([hidden])').waitFor();
  assert.match(await tab.locator('.sent').innerText(), new RegExp(`GELUKT, SANNE!\\s+Je sollicitatie is verstuurd\\. We bellen je binnen 24 uur, ook in het weekend, op 06\\s${phone.slice(2)}\\.`, 'i'));
  // Who mistyped the number or hears nothing, has a way back to the team, which can then find the application by the name.
  const after = new URL(await tab.getAttribute('.sent a[href^="https://wa.me/"]', 'href'));
  assert.deepEqual([after.pathname, after.searchParams.get('text')], [`/${company.whatsapp}`, 'Hoi! Ik ben Sanne de Vries en heb op jullie vacaturepagina gesolliciteerd als promotor in Friesland. Kunnen jullie me op dit nummer bellen?']);
  assert.equal(await tab.locator(`.sent a[href="tel:${company.phone}"]`).count(), 1);
  assert.equal(fixtureMails.length, 1);
  assert.match(fixtureMails[0].text, /Dagen per week: Fulltime/);
  // Whoever keeps tapping the button hits "Sluiten" when the message comes: see the next test but two.
  const close = await tab.locator('[data-close]').boundingBox();
  assert.ok(button.y < close.y + close.height && close.y < button.y + button.height, 'the two buttons are in the same place');
  await settle(tab);
  await tab.locator('[data-close]').tap();
  assert.equal(await dialogOpen(tab), false);
  assert.equal(new URL(tab.url()).pathname, PAGE);
  // Opened again it is empty: the next one may be a friend on the same phone.
  await tab.locator(FORM_LINK).first().tap();
  assert.equal(await tab.inputValue('#f-naam'), '');
  assert.deepEqual(errors, []);
  await context.close();
});

test('when sending fails, a message with everything that was filled in stands ready', { skip: !chromium }, async () => {
  const { context, tab } = await open({ width: 390, height: 664 }, { path: '/werk' });
  process.env.TCW_MAIL_FAILS = '1';
  await tab.locator(FORM_LINK).first().tap();
  await tab.fill('#f-naam', 'Sanne & Co');
  await tab.fill('#f-nummer', '06 11111111');
  await tab.fill('#f-plaats', 'Emmen');
  await settle(tab);
  await tab.locator('#aanmelden [type=submit]').tap();
  await tab.locator('.failed:not([hidden])').waitFor();
  const link = new URL(await tab.getAttribute('.failed [data-hello]', 'href'));
  assert.equal(link.origin + link.pathname, `https://wa.me/${company.whatsapp}`);
  assert.equal(link.searchParams.get('text'), 'Hoi! Ik wil graag aan de slag als promotor. Mijn naam is Sanne & Co en mijn nummer is 06 11111111. Ik woon in Emmen.');
  // Once more: what was filled in is still there.
  delete process.env.TCW_MAIL_FAILS;
  await settle(tab);
  await tab.locator('.failed [data-again]').tap();
  assert.equal(await tab.inputValue('#f-naam'), 'Sanne & Co');
  await settle(tab);
  await tab.locator('#aanmelden [type=submit]').tap();
  await tab.locator('.sent:not([hidden])').waitFor();
  assert.equal(fixtureMails.length, 1);
  await context.close();
});

test('on a slow line nobody is left thinking that it was sent', { skip: !chromium }, async () => {
  const { context, tab } = await open({ width: 390, height: 664 }, { clock: true });
  let release;
  await context.route(/\/werk\/aanmelden$/, async (route) => {
    await new Promise((resolve) => (release = resolve));
    await route.fallback().catch(() => {}); // given up by the page
  });
  const send = async (naam) => {
    await tab.locator(FORM_LINK).first().tap();
    await tab.fill('#f-naam', naam);
    await tab.fill('#f-nummer', number());
    release = null;
    await settle(tab);
    await tab.locator('#aanmelden [type=submit]').tap();
    await tab.locator('[type=submit]', { hasText: 'Even geduld' }).waitFor();
    while (!release) await new Promise((resolve) => setTimeout(resolve, 5));
  };
  // Closed while it is under way: the outcome comes back into view, good or bad.
  process.env.TCW_MAIL_FAILS = '1';
  for (const outcome of ['.failed', '.sent']) {
    await send('Sanne');
    await tab.keyboard.press('Escape');
    assert.equal(await dialogOpen(tab), false);
    release();
    await tab.locator(`${outcome}:not([hidden])`).waitFor();
    assert.equal(await dialogOpen(tab), true, outcome);
    await tab.keyboard.press('Escape');
    delete process.env.TCW_MAIL_FAILS;
  }
  assert.equal(fixtureMails.length, 1);
  // No answer at all: after fifteen seconds the message for WhatsApp, and a button that works again.
  await send('Sam');
  await tab.clock.fastForward(15_000);
  await tab.locator('.failed:not([hidden])').waitFor();
  await settle(tab);
  await tab.locator('.failed [data-again]').tap();
  await tab.locator('#aanmelden [type=submit]:not([disabled])', { hasText: 'Verstuur' }).waitFor();
  release();
  await context.unrouteAll({ behavior: 'ignoreErrors' });
  await context.close();
});

test('on a phone: a tap that lands on what has just come into view does nothing', { skip: !chromium }, async () => {
  const { context, tab } = await open({ width: 390, height: 664 });
  await tab.evaluate(() => scrollTo(0, 1500));
  const bar = await tab.locator('.sticky.show a[data-t="cta_click"]').boundingBox();
  // The button in the bar covers a link in the form that opens: the second tap of a double one lands on it.
  await tab.locator('.sticky a[data-t="cta_click"]').evaluate((e) => e.click());
  const links = await Promise.all((await tab.locator('#aanmelden form a').all()).map((link) => link.boundingBox()));
  await tab.keyboard.press('Escape');
  const spot = links
    .map((link) => ({ x: Math.max(bar.x, link.x) + 8, y: Math.max(bar.y, link.y) + 4, link }))
    .find(({ x, y, link }) => x < Math.min(bar.x + bar.width, link.x + link.width) && y < Math.min(bar.y + bar.height, link.y + link.height));
  assert.ok(spot, 'the button covers a link');
  await tab.touchscreen.tap(spot.x, spot.y);
  await tab.touchscreen.tap(spot.x, spot.y);
  assert.equal(await dialogOpen(tab), true);
  await settle(tab);
  assert.equal(context.pages().length, 1, 'no other page opened');
  // The same with a button that a choice comes to lie over, and with one that ends up beside the form: a big telephone.
  const main = tab.locator('main a[data-t="cta_click"]').last();
  const chip = await tab.locator('.chips span').first().boundingBox();
  for (const [size, top] of [[{ width: 390, height: 664 }, chip.y], [{ width: 412, height: 915 }, 120]]) {
    await tab.keyboard.press('Escape');
    await tab.setViewportSize(size);
    await main.evaluate((e, y) => scrollBy({ top: e.getBoundingClientRect().top - y, behavior: 'instant' }), top);
    const box = await main.boundingBox();
    assert.ok(Math.abs(box.y - top) < 2, `the button is at ${box.y}`);
    const point = [chip.x + chip.width / 2, box.y + 20];
    await tab.touchscreen.tap(...point);
    await tab.touchscreen.tap(...point);
    await settle(tab);
    assert.equal(await dialogOpen(tab), true, 'the form stays open');
    assert.equal(await tab.locator('[name=dagen]:checked').count(), 0, 'nothing is chosen by accident');
  }
  // An answer takes longer than a double tap. Whoever taps once more when the message comes must still get to read it.
  await context.route(/\/werk\/aanmelden$/, async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 1200));
    await route.fallback();
  });
  await tab.fill('#f-naam', 'Sanne');
  await tab.fill('#f-nummer', number());
  const send = await tab.locator('#aanmelden [type=submit]').boundingBox();
  const middle = [send.x + send.width / 2, send.y + send.height / 2];
  await tab.touchscreen.tap(...middle);
  await tab.locator('.sent:not([hidden])').waitFor();
  await tab.touchscreen.tap(...middle);
  assert.equal(await dialogOpen(tab), true, 'the message that it was sent stays');
  await settle(tab);
  await tab.locator('[data-close]').tap();
  assert.equal(await dialogOpen(tab), false);
  assert.equal(fixtureMails.length, 1);
  await context.close();
});

test('with a mouse: a double click opens the form, and only a click beside it closes it', { skip: !chromium }, async () => {
  const { context, tab } = await open({ width: 1280, height: 800 });
  const button = tab.locator(FORM_LINK).first();
  await button.dblclick();
  assert.equal(await dialogOpen(tab), true, 'after a double click');
  // Selecting what is in a field and letting go beside the form.
  await tab.fill('#f-naam', 'Sanne');
  const field = await tab.locator('#f-naam').boundingBox();
  await tab.mouse.move(field.x + 60, field.y + field.height / 2);
  await tab.mouse.down();
  await tab.mouse.move(20, 400, { steps: 4 });
  await tab.mouse.up();
  assert.equal(await dialogOpen(tab), true, 'after selecting');
  await settle(tab);
  await tab.mouse.click(20, 400);
  assert.equal(await dialogOpen(tab), false, 'after a click beside it');
  await context.close();
});

test('the form fits on every screen, also with large letters, and closes with Escape', { skip: !chromium }, async () => {
  await Promise.all(
    [[390, 664], [360, 560], [320, 480], [260, 480], [240, 480], [390, 664, true], [800, 1100], [1280, 720]].map(async ([width, height, large]) => {
      const { context, tab } = await open({ width, height }, { large });
      const link = tab.locator(FORM_LINK).first();
      await link.click();
      const at = `${width}x${height}${large ? ' with large letters' : ''}`;
      const [sideways, cut, targets] = await tab.evaluate(() => {
        const dialog = document.getElementById('aanmelden');
        const shown = [...dialog.querySelectorAll('form button, form .chips span, form input:not([type=radio]):not([name=tc_extra])')];
        return [
          dialog.scrollWidth - dialog.clientWidth,
          shown.filter((e) => e.scrollWidth > e.clientWidth + 1).map((e) => e.textContent || e.name),
          shown.filter((e) => e.getBoundingClientRect().height < 43).map((e) => e.textContent || e.name),
        ];
      });
      assert.ok(sideways <= 0, `${at}: ${sideways}px too wide`);
      assert.deepEqual(cut, [], `${at}: text that sticks out`);
      assert.deepEqual(targets, [], `${at}: too small to tap`);
      await tab.keyboard.press('Escape');
      assert.equal(await dialogOpen(tab), false, at);
      assert.equal(await link.evaluate((e) => e === document.activeElement), true, `${at}: back to the button that opened it`);
      await context.close();
    }),
  );
});

test('the button stays a link for a browser that cannot open the form', { skip: !chromium }, async () => {
  const context = await browser.newContext({ viewport: { width: 390, height: 664 }, userAgent: PHONE });
  await context.addInitScript(() => delete HTMLDialogElement.prototype.showModal);
  await context.route(/^https:\/\/trueculture\.nl\//, (route) => route.fulfill({ status: 200, contentType: 'text/html', body: '<title>extern</title>' }));
  const tab = await context.newPage();
  await tab.goto(base + PAGE, { waitUntil: 'networkidle' });
  await tab.locator(FORM_LINK).first().click();
  await tab.waitForURL(/^https:\/\/trueculture\.nl\/solliciteren\?/);
  await context.close();
});
