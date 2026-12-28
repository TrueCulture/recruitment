// Checks the vacancy site through its real request handler.
// The texts come from tests/fixtures/site.json: a frozen example, so these tests keep judging the code and do
// not break when the agent rewrites a vacancy. The current texts are checked in content.test.mjs and browser.test.mjs.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const fixturePath = join(mkdtempSync(join(tmpdir(), 'tcw-')), 'fixture.json');
const original = readFileSync(join(root, 'tests/fixtures/site.json'), 'utf8');
writeFileSync(fixturePath, original);
process.env.TCW_FIXTURE = fixturePath;
delete process.env.SITE_ORIGIN;

const { default: handler } = await import('../site/api/app.js');
const { fixtureEvents, imageReachable } = await import('../site/lib/data.js');
const { pickVariant } = await import('../site/lib/util.js');
const { SHARE_IMAGE } = await import('../site/lib/render.js');

const BROWSER = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';
const fixture = JSON.parse(original);
const PAGE = '/werk/promotor-deur-aan-deur-groningen';
// What the example says, so that no test repeats a sentence from it.
const variantOf = (key) => fixture.variants.find((v) => v.role_slug === 'deur-aan-deur' && v.key === key);
const headline = (key) => variantOf(key).content.hero.h1.replace(/\*(.+?)\*/g, '<em>$1</em>');
const introOf = (key) => variantOf(key).content.hero.intro.replaceAll('{stad}', 'Groningen');
const IN_APP = [
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Indeed App 76.1',
  'Mozilla/5.0 (Linux; Android 14; SM-A546B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36 [LinkedInApp]/9.29',
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/21F90 Instagram 335.0.0',
];

let server;
let base;
before(async () => {
  server = createServer((req, res) => handler(req, res));
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => server.close());

const get = (path, headers = {}) => fetch(base + path, { redirect: 'manual', headers: { 'user-agent': BROWSER, ...headers } });
const visitorOf = (response) => /tcw=([0-9a-f]{18})/.exec(response.headers.getSetCookie().join(';'))?.[1];
const applyLink = (html) => new URL(/<a class="btn btn-primary" href="([^"]+)" data-t="cta_click" data-pos="hero"/.exec(html)[1].replaceAll('&amp;', '&'));

test('a vacancy page shows the vacancy for that city', async () => {
  const response = await get(PAGE);
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /<title>Vacature promotor deur-aan-deur in Groningen \| True Culture<\/title>/);
  assert.match(html, /<h1><span class="eyebrow">Promotor <span class="nb">deur-aan-deur<\/span>&nbsp;· <span class="nb">Groningen<\/span><\/span> [^<]+<em>[^<]+<\/em><\/h1>/, 'the main heading names the job and the city');
  assert.ok(['A', 'B'].some((key) => html.includes(introOf(key))), 'the intro, with the city filled in');
  assert.doesNotMatch(html, /\{(stad|provincie|functie)\}/, 'every placeholder is filled in');
  assert.match(html, /<link rel="canonical" href="http:\/\/127\.0\.0\.1:\d+\/werk\/promotor-deur-aan-deur-groningen">/);
  assert.equal((html.match(/<a [^>]*data-t="cta_click"/g) ?? []).length, 5, 'apply button in the top bar, hero, middle, bottom and sticky bar');
});

test('the large button is the form or a message; the other two ways to get in touch stand under it', async () => {
  const order = (html) => [...html.matchAll(/<a class="btn ([a-z -]+)" href="([^"]+)"[^>]*data-t="(cta_click|wa_click)" data-pos="([a-z-]+)"/g)].map((m) => `${m[4]}: ${m[2].startsWith('tel:') ? 'bellen' : m[2].startsWith('https://wa.me/') ? 'appen' : 'formulier'} (${m[1]})`);
  const ask = async (large) => {
    const site = JSON.parse(original);
    for (const v of site.variants) if (large) v.content.lead_contact = large;
    writeFileSync(fixturePath, JSON.stringify(site));
    const page = order(await (await get(PAGE)).text());
    const health = await (await get('/werk/gezondheid?diep=1')).json();
    assert.deepEqual([health.ok, health.problems], [true, []], `${large}: the site finds the form, messaging and calling on every page`);
    return page;
  };
  try {
    const form = ['top: formulier (btn-primary btn-sm)', 'hero: formulier (btn-primary)', 'hero: appen (btn-ghost)', 'bel-hero: bellen (btn-ghost)', 'mid: formulier (btn-dark)', 'mid: appen (btn-ghost)', 'bel-mid: bellen (btn-ghost)', 'bottom: formulier (btn-dark)', 'bottom: appen (btn-ghost)', 'bel-bottom: bellen (btn-ghost)', 'sticky: formulier (btn-primary)', 'sticky: appen (btn-wa)', 'bel-sticky: bellen (btn-call)'];
    assert.deepEqual(await ask(''), form, 'the form is the large button when nothing else is said');
    assert.deepEqual(await ask('form'), form);
    assert.deepEqual(await ask('app'), ['top: appen (btn-primary btn-sm)', 'hero: appen (btn-primary)', 'hero: formulier (btn-ghost)', 'bel-hero: bellen (btn-ghost)', 'mid: appen (btn-dark)', 'mid: formulier (btn-ghost)', 'bel-mid: bellen (btn-ghost)', 'bottom: appen (btn-dark)', 'bottom: formulier (btn-ghost)', 'bel-bottom: bellen (btn-ghost)', 'sticky: appen (btn-primary)', 'sticky: formulier (btn-ghost)', 'bel-sticky: bellen (btn-call)']);
  } finally {
    writeFileSync(fixturePath, original);
  }
});

test('the apply button opens the form on trueculture.nl for this vacancy, with where the visitor came from', async () => {
  const direct = applyLink(await (await get(PAGE)).text());
  assert.equal(direct.origin + direct.pathname, 'https://trueculture.nl/solliciteren');
  assert.equal(direct.searchParams.get('vacature'), 'deur-aan-deur');
  assert.equal(direct.searchParams.get('utm_source'), 'direct');
  assert.equal(direct.searchParams.get('utm_medium'), 'werk');
  assert.equal(direct.searchParams.get('utm_campaign'), 'promotor-deur-aan-deur-groningen');
  assert.match(direct.searchParams.get('utm_content'), /^[AB]$/);

  const tagged = await get(`${PAGE}?utm_source=LinkedIn&utm_medium=social&utm_content=li-post-01`);
  const link = applyLink(await tagged.text());
  assert.equal(link.searchParams.get('utm_source'), 'linkedin');
  assert.equal(link.searchParams.get('utm_medium'), 'social');
  assert.match(link.searchParams.get('utm_content'), /^[AB]-li-post-01$/);
  assert.match(tagged.headers.getSetCookie().join(';'), /tcw_src=linkedin%7Csocial%7C%7Cli-post-01/);
  for (const [name, value] of link.searchParams) assert.ok(value.length <= 60, `${name} fits the 60 characters the form keeps`);
});

test('the source is remembered for the rest of the visit', async () => {
  const response = await get('/werk/promotor-straatwerving-assen', { cookie: 'tcw=0123456789abcdef01; tcw_src=indeed%7Cjobboard%7C%7Cfeed' });
  const link = applyLink(await response.text());
  assert.equal(link.searchParams.get('utm_source'), 'indeed');
  assert.equal(link.searchParams.get('utm_medium'), 'jobboard');
  assert.match(link.searchParams.get('utm_content'), /^[AB]-feed$/);
});

test('a visitor who arrives from a search engine or another site is labelled by that site', async () => {
  const google = applyLink(await (await get(PAGE, { referer: 'https://www.google.com/search?q=bijbaan+groningen' })).text());
  assert.equal(google.searchParams.get('utm_source'), 'google');
  assert.equal(google.searchParams.get('utm_medium'), 'organic');
  const indeed = applyLink(await (await get(PAGE, { referer: 'https://nl.indeed.com/viewjob?jk=1' })).text());
  assert.equal(indeed.searchParams.get('utm_source'), 'indeed');
  assert.equal(indeed.searchParams.get('utm_medium'), 'referral');
});

test('a click in an ordinary Facebook post is not counted as an ad', async () => {
  // Facebook and Instagram put `fbclid` behind every link; Google puts `gclid` only behind an ad.
  const from = async (path, headers) => {
    const { searchParams } = applyLink(await (await get(path, headers)).text());
    return [searchParams.get('utm_source'), searchParams.get('utm_medium')];
  };
  assert.deepEqual(await from(`${PAGE}?fbclid=abc`), ['facebook', 'referral']);
  assert.deepEqual(await from(`${PAGE}?fbclid=abc`, { referer: 'https://l.instagram.com/' }), ['instagram', 'referral']);
  assert.deepEqual(await from(`${PAGE}?fbclid=abc`, { 'user-agent': IN_APP[2] }), ['instagram', 'referral'], 'the app of Instagram, without a referrer');
  assert.deepEqual(await from(`${PAGE}?utm_source=facebook&utm_medium=paid&fbclid=abc`), ['facebook', 'paid']);
  assert.deepEqual(await from(`${PAGE}?gclid=abc`), ['google', 'paid']);
});

test('a visitor keeps the same variant, on every vacancy', async () => {
  const seen = new Set();
  for (let i = 0; i < 12; i++) {
    const first = await get(PAGE);
    const visitor = visitorOf(first);
    assert.ok(visitor, 'a new visitor gets an id');
    const key = applyLink(await first.text()).searchParams.get('utm_content');
    seen.add(key);
    for (const path of [PAGE, '/werk/promotor-straatwerving-leeuwarden', '/werk/promotor-events-en-in-store-assen']) {
      const again = await get(path, { cookie: `tcw=${visitor}` });
      assert.equal(again.headers.getSetCookie().filter((c) => c.startsWith('tcw=')).length, 0, 'the id is not replaced');
      assert.equal(applyLink(await again.text()).searchParams.get('utm_content'), key);
    }
  }
  assert.deepEqual([...seen].sort(), ['A', 'B'], 'both variants are shown');
});

test('visitors are split evenly over the variants', () => {
  const variants = fixture.variants.filter((v) => v.role_slug === 'deur-aan-deur');
  let a = 0;
  for (let i = 0; i < 4000; i++) if (pickVariant(variants, `visitor-${i}`, 'werk').key === 'A') a++;
  assert.ok(a > 1850 && a < 2150, `A was chosen ${a} of 4000 times`);
  const weighted = variants.map((v) => ({ ...v, weight: v.key === 'A' ? 3 : 1 }));
  let heavy = 0;
  for (let i = 0; i < 4000; i++) if (pickVariant(weighted, `visitor-${i}`, 'werk').key === 'A') heavy++;
  assert.ok(heavy > 2850 && heavy < 3150, `with weight 3:1, A was chosen ${heavy} of 4000 times`);
  assert.equal(pickVariant(variants.map((v) => ({ ...v, weight: v.key === 'A' ? 0 : 1 })), 'x', 'werk').key, 'B', 'weight 0 gets no visitors');
});

test('crawlers get a variant by chance like a new visitor, no cookies, and are not counted', async () => {
  const crawlers = [
    'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)',
    'Mozilla/5.0 (compatible; IndeedBot 1.1)',
    'LinkedInBot/1.0 (compatible; Mozilla/5.0; Apache-HttpClient +http://www.linkedin.com)',
    'WhatsApp/2.23.20.0 A',
    'facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)',
    'curl/8.5.0',
  ];
  for (const agent of crawlers) {
    const response = await get(PAGE, { 'user-agent': agent });
    const html = await response.text();
    assert.equal(response.headers.getSetCookie().length, 0, agent);
    assert.ok(['A', 'B'].some((key) => html.includes(headline(key))), `${agent} sees one of the live variants`);
    assert.match(html, /"track":false/);
  }
});

test('visitors who open the page inside the Indeed, LinkedIn or Instagram app are counted', async () => {
  for (const agent of IN_APP) {
    const response = await get(PAGE, { 'user-agent': agent });
    assert.ok(visitorOf(response), agent);
    assert.match(await response.text(), /"track":true/, agent);
  }
});

test('a browser that asks not to be followed gets no cookies and is not measured', async () => {
  for (const header of [{ 'sec-gpc': '1' }, { dnt: '1' }]) {
    const response = await get(`${PAGE}?utm_source=indeed`, header);
    const html = await response.text();
    assert.equal(response.headers.getSetCookie().length, 0, JSON.stringify(header));
    assert.match(html, /"track":false/);
    assert.ok(html.includes(headline('A')), 'the control variant');
    assert.equal(applyLink(html).searchParams.get('utm_source'), 'indeed', 'the application still says where the visitor came from');
  }
  // Also when the browser still holds a visitor number from before.
  const stored = fixtureEvents.length;
  const visitor = visitorOf(await get(PAGE));
  const body = JSON.stringify({ e: 'view', l: 'promotor-deur-aan-deur-groningen' });
  const refused = await fetch(`${base}/werk/t`, { method: 'POST', headers: { 'user-agent': BROWSER, cookie: `tcw=${visitor}`, 'sec-gpc': '1' }, body });
  assert.equal(refused.status, 204);
  assert.equal(fixtureEvents.length, stored, 'nothing is stored');
  await fetch(`${base}/werk/t`, { method: 'POST', headers: { 'user-agent': BROWSER, cookie: `tcw=${visitor}` }, body });
  assert.equal(fixtureEvents.length, stored + 1, 'the same request without the signal is counted');
});

test('a visitor can switch measuring off in the footer, and on again', async () => {
  const page = await (await get(PAGE)).text();
  assert.match(page, /<a href="\/werk\/niet-meten" rel="nofollow">Zet de meting uit<\/a>/, 'every page has the link');
  const visitor = visitorOf(await get(PAGE));
  const off = await get('/werk/niet-meten', { cookie: `tcw=${visitor}; tcw_src=indeed|job|x|y` });
  assert.equal(off.status, 200);
  const cookies = off.headers.getSetCookie();
  assert.deepEqual(cookies.sort(), ['tcw=; Path=/; SameSite=Lax; Max-Age=0', 'tcw_src=; Path=/; SameSite=Lax; Max-Age=0', 'tcw_uit=1; Path=/; SameSite=Lax; Max-Age=31536000'], 'the choice is kept, the rest is gone');
  const message = await off.text();
  assert.match(message, /<h1>De meting staat uit<\/h1>/);
  assert.match(message, /<meta name="robots" content="noindex/);
  assert.match(message, /href="\/werk\/niet-meten\?weer=aan"/);
  // From now on nothing is set or stored, also when the old number would still be there.
  const after = await get(`${PAGE}?utm_source=indeed`, { cookie: `tcw_uit=1; tcw=${visitor}` });
  assert.equal(after.headers.getSetCookie().length, 0);
  const html = await after.text();
  assert.match(html, /"track":false/);
  assert.ok(html.includes(headline('A')), 'the control variant');
  const stored = fixtureEvents.length;
  await fetch(`${base}/werk/t`, { method: 'POST', headers: { 'user-agent': BROWSER, cookie: `tcw=${visitor}; tcw_uit=1` }, body: JSON.stringify({ e: 'view', l: 'promotor-deur-aan-deur-groningen' }) });
  assert.equal(fixtureEvents.length, stored, 'nothing is stored');
  // And back.
  const on = await get('/werk/niet-meten?weer=aan', { cookie: 'tcw_uit=1' });
  assert.deepEqual(on.headers.getSetCookie(), ['tcw_uit=; Path=/; SameSite=Lax; Max-Age=0']);
  assert.match(await on.text(), /<h1>De meting staat weer aan<\/h1>/);
  assert.ok(visitorOf(await get(PAGE)), 'measured again');
});

test('the footer says what is measured, and matches the cookies the site sets', async () => {
  const response = await get(`${PAGE}?utm_source=indeed`);
  const cookies = response.headers.getSetCookie();
  assert.equal(cookies.length, 2, 'a visitor number and where the visitor came from');
  assert.match(cookies.find((c) => c.startsWith('tcw=')), /Max-Age=7776000/, '90 days');
  assert.doesNotMatch(cookies.find((c) => c.startsWith('tcw_src=')), /Max-Age|Expires/, 'until the browser closes');
  const html = await response.text();
  assert.match(html, /twee cookies: één met een willekeurig nummer \(90 dagen\) en één die onthoudt via welke link je kwam \(tot je de browser sluit\)/);
  assert.match(html, /Vraagt je browser om niet gevolgd te worden, dan meten we niets/);
  assert.match(html, /dan onthouden we alleen die keuze, in één cookie \(1 jaar\)/);
  // Whoever applies by message sends more than a number: the footer says where to read what happens with it.
  assert.match(html, /dan zien we je telefoonnummer\. Wat we met de gegevens van je sollicitatie doen, staat in onze <a href="https:\/\/trueculture\.nl\/privacy">privacyverklaring<\/a>\. Vragen over deze meting\?/);
});

test('the page describes one vacancy in one city to search engines', async () => {
  const html = await (await get(PAGE, { dnt: '1' })).text();
  const blocks = [...html.matchAll(/<script type="application\/ld\+json">(.+?)<\/script>/gs)].map((m) => JSON.parse(m[1]));
  assert.equal(blocks.length, 1);
  const job = blocks[0];
  assert.equal(job['@type'], 'JobPosting');
  assert.equal(job.title, 'Promotor deur-aan-deur', 'the plain job title, without city, pay or slogans');
  assert.equal(job.hiringOrganization.name, 'True Culture Marketing');
  assert.deepEqual(job.jobLocation.address, { '@type': 'PostalAddress', addressRegion: 'Groningen', addressCountry: 'NL' }, 'a page for a province names no town');
  const town = await (await get('/werk/promotor-deur-aan-deur-leeuwarden', { dnt: '1' })).text();
  assert.deepEqual(JSON.parse(/<script type="application\/ld\+json">(.+?)<\/script>/s.exec(town)[1]).jobLocation.address, { '@type': 'PostalAddress', addressLocality: 'Leeuwarden', addressRegion: 'Friesland', addressCountry: 'NL' }, 'a page for a town names it');
  assert.deepEqual(job.employmentType, ['PART_TIME', 'FULL_TIME']);
  assert.equal(job.datePosted, '2026-12-26');
  assert.equal(job.identifier.value, 'promotor-deur-aan-deur-groningen');
  assert.equal(job.directApply, undefined, 'the form is on another site, so this is not claimed');
  assert.equal(job.baseSalary, undefined, 'no pay amount is published, so none is stated');
  // What search engines read must be on the page too.
  const control = variantOf('A').content;
  const sentences = [...control.sections.filter((s) => s.type === 'list').map((s) => s.items[0]), ...control.facts.map((f) => f.value)];
  assert.ok(sentences.length >= 5);
  for (const sentence of sentences) {
    assert.ok(job.description.includes(sentence) && html.replace(/<script.+?<\/script>/gs, '').includes(sentence), sentence);
  }
});

test('the overview lists every role with its cities', async () => {
  const response = await get('/werk');
  assert.equal(response.status, 200);
  const html = await response.text();
  for (const landing of fixture.landings) assert.ok(html.includes(`href="/werk/${landing.slug}"`), landing.slug);
  assert.doesNotMatch(html, /application\/ld\+json/, 'an overview is not a single vacancy');
  assert.equal((await get('/')).headers.get('location'), '/werk');
});

test('a visitor of the overview who has not chosen a role can apply or ask a question', async () => {
  const html = await (await get('/werk?utm_source=linkedin&utm_medium=social&utm_content=li-post-01-start')).text();
  const apply = new URL(/<a class="btn btn-primary" href="([^"]+)" data-t="cta_click" data-pos="index"/.exec(html)[1].replaceAll('&amp;', '&'));
  assert.equal(apply.origin + apply.pathname, 'https://trueculture.nl/solliciteren');
  assert.equal(apply.searchParams.get('vacature'), null, 'no vacancy chosen yet');
  assert.equal(apply.searchParams.get('utm_source'), 'linkedin');
  assert.equal(apply.searchParams.get('utm_campaign'), 'overzicht');
  assert.equal(apply.searchParams.get('utm_content'), 'li-post-01-start', 'the post that brought the visitor');
  const chats = [...html.matchAll(/href="(https:\/\/wa\.me\/31642787443\?text=[^"]+)"[^>]*data-t="wa_click" data-pos="(index-top|index)"/g)];
  assert.deepEqual(chats.map((m) => m[2]), ['index-top', 'index'], 'WhatsApp at the top and under the cards');
  const direct = await (await get('/werk')).text();
  assert.match(direct, /utm_source=direct&amp;utm_medium=werk&amp;utm_campaign=overzicht"/);
});

test('what you earn is shown as a block of its own, above the lists', async () => {
  const boxed = JSON.parse(original);
  for (const variant of boxed.variants) {
    const sections = variant.content.sections.filter((s) => s.heading !== 'Wat je verdient');
    sections.splice(1, 0, { type: 'text', style: 'box', heading: 'Wat je verdient', body: ['Je verdient per resultaat.', 'In het eerste gesprek rekenen we samen uit wat realistisch is voor jou.'] });
    variant.content.sections = sections;
  }
  writeFileSync(fixturePath, JSON.stringify(boxed));
  try {
    const html = await (await get(PAGE)).text();
    const box = html.indexOf('<div class="box">');
    assert.ok(box > 0, 'the block is there');
    assert.ok(box < html.indexOf('<div class="cards">'), 'above the lists');
    assert.match(html.slice(box, box + 400), /<h2>Wat je verdient<\/h2>\s*<div class="prose sub"><p>Je verdient per resultaat\.<\/p>/);
    const job = JSON.parse(/<script type="application\/ld\+json">(.+?)<\/script>/s.exec(await (await get(PAGE, { dnt: '1' })).text())[1]);
    assert.ok(job.description.includes('rekenen we samen uit wat realistisch is'), 'search engines get the same explanation');
  } finally {
    writeFileSync(fixturePath, original);
  }
});

test('pages that do not exist say so', async () => {
  const response = await get('/werk/promotor-onbekend-utrecht');
  assert.equal(response.status, 404);
  assert.match(await response.text(), /noindex/);
  assert.equal((await get('/werk/../../etc/passwd')).status, 404);
  assert.equal((await fetch(base + PAGE, { method: 'POST' })).status, 405);
});

test('pages are locked down: scripts only run with the page nonce', async () => {
  const response = await get(PAGE);
  const csp = response.headers.get('content-security-policy');
  const nonce = /script-src 'nonce-([^']+)'/.exec(csp)[1];
  const html = await response.text();
  const inline = [...html.matchAll(/<script(?![^>]*ld\+json)([^>]*)>/g)];
  assert.ok(inline.length >= 2);
  for (const [, attributes] of inline) assert.ok(attributes.includes(`nonce="${nonce}"`));
  assert.match(csp, /frame-ancestors 'none'/);
  assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
  assert.notEqual(nonce, /script-src 'nonce-([^']+)'/.exec((await get(PAGE)).headers.get('content-security-policy'))[1], 'a new nonce for every page view');
});

test('text from the database cannot inject markup', async () => {
  const hostile = JSON.parse(original);
  const variant = hostile.variants.find((v) => v.role_slug === 'deur-aan-deur' && v.key === 'A');
  variant.content.hero.h1 = '<img src=x onerror=alert(1)> *veilig*';
  variant.content.hero.intro = '</p><script>alert(1)</script>';
  variant.content.sections[1].items[0] = '"><svg onload=alert(1)>';
  variant.content.seo.title = '</title><script>alert(2)</script>';
  writeFileSync(fixturePath, JSON.stringify(hostile));
  try {
    const html = await (await get(PAGE, { dnt: '1' })).text();
    assert.doesNotMatch(html, /<img src=x|<svg onload|<script>alert/);
    assert.match(html, /&lt;img src=x onerror=alert\(1\)&gt; <em>veilig<\/em>/);
    const jsonLd = /<script type="application\/ld\+json">(.+?)<\/script>/s.exec(html)[1];
    assert.doesNotMatch(jsonLd, /<\/script|<script/i);
    assert.ok(JSON.parse(jsonLd).description.includes('&lt;/p&gt;&lt;script&gt;'));
  } finally {
    writeFileSync(fixturePath, original);
  }
});

test('a variant that is not live can be previewed, without being indexed or counted', async () => {
  const concept = JSON.parse(original);
  for (const landing of concept.landings) landing.status = 'concept';
  for (const variant of concept.variants) variant.status = 'concept';
  writeFileSync(fixturePath, JSON.stringify(concept));
  try {
    assert.equal((await get(PAGE)).status, 404, 'a concept page is not public');
    const empty = await (await get('/werk')).text();
    assert.match(empty, /geen vacatures open/);
    assert.match(empty, /og:image" content="[^"]*og-default\.jpg"/, 'no offer in the preview when there is no vacancy');
    assert.match(empty, /og:description" content="Er staan op dit moment geen vacatures open/);
    const id = concept.variants.find((v) => v.role_slug === 'deur-aan-deur' && v.key === 'B').id;
    const response = await get(`${PAGE}?v=${id}`);
    assert.equal(response.status, 200);
    const html = await response.text();
    assert.ok(html.includes(headline('B')), 'the concept variant is shown');
    assert.match(html, /<meta name="robots" content="noindex, nofollow">/);
    assert.match(html, /"preview":true,"track":false/);
    assert.doesNotMatch(html, /application\/ld\+json/);
    const health = await (await get('/werk/gezondheid')).json();
    assert.deepEqual([health.ok, health.live_pages, health.live_variants], [true, 0, 0]);
    assert.doesNotMatch(await (await get('/werk/feed/indeed.xml')).text(), /<job>/);
  } finally {
    writeFileSync(fixturePath, original);
  }
});

test('the tracker stores page events of real visitors only', async () => {
  const post = (body, headers = {}) =>
    fetch(`${base}/werk/t`, { method: 'POST', body: typeof body === 'string' ? body : JSON.stringify(body), headers: { 'user-agent': BROWSER, 'content-type': 'text/plain', ...headers } });
  const visitor = 'tcw=0123456789abcdef01; tcw_src=linkedin%7Csocial%7C%7Cli-post-01';
  const variant = fixture.variants[0].id;
  fixtureEvents.length = 0;

  assert.equal((await post({ e: 'view', l: 'promotor-deur-aan-deur-groningen', r: 'deur-aan-deur', v: variant })).status, 204);
  assert.equal(fixtureEvents.length, 0, 'no visitor id, no event');
  await post({ e: 'view' }, { cookie: visitor, 'user-agent': 'Googlebot' });
  assert.equal(fixtureEvents.length, 0, 'crawlers are not counted');
  await post({ e: 'apply' }, { cookie: visitor });
  await post({ e: 'drop table' }, { cookie: visitor });
  await post('not json', { cookie: visitor });
  await post({ e: 'view', l: 'x'.repeat(5000) }, { cookie: visitor });
  assert.equal(fixtureEvents.length, 0, 'unknown events, applications and oversized bodies are refused');

  await post({ e: 'cta_click', l: 'promotor-deur-aan-deur-groningen', r: 'deur-aan-deur', v: variant, m: { pos: 'hero', extra: 'x' } }, { cookie: visitor });
  await post({ e: 'faq_open', l: 'promotor-deur-aan-deur-groningen', r: 'deur-aan-deur', v: 'not-a-uuid', m: { q: '3' } }, { cookie: visitor });
  assert.equal(fixtureEvents.length, 2);
  assert.deepEqual(fixtureEvents[0], {
    e: 'cta_click',
    visitor: '0123456789abcdef01',
    l: 'promotor-deur-aan-deur-groningen',
    r: 'deur-aan-deur',
    v: variant,
    source: 'linkedin',
    medium: 'social',
    campaign: '',
    content: 'li-post-01',
    device: 'mobile',
    m: { pos: 'hero', q: undefined },
  });
  assert.equal(fixtureEvents[1].v, null);
  assert.equal(fixtureEvents[1].m.q, 3);
  assert.equal((await fetch(`${base}/werk/t`)).status, 405);
});

test('the job feed is off until it is switched on, and then lists every live vacancy once', async () => {
  assert.equal((await get('/werk/feed/indeed.xml', { 'user-agent': 'Indeed' })).status, 404, 'off: job boards need facts the company has not given yet');
  const withFeed = JSON.parse(original);
  withFeed.settings['site.feeds'] = { indeed: true };
  writeFileSync(fixturePath, JSON.stringify(withFeed));
  let xml;
  try {
    const response = await get('/werk/feed/indeed.xml', { 'user-agent': 'Indeed' });
    assert.match(response.headers.get('content-type'), /application\/xml/);
    xml = await response.text();
  } finally {
    writeFileSync(fixturePath, original);
  }
  const jobs = xml.split('<job>').slice(1);
  assert.equal(jobs.length, 9);
  const references = new Set();
  for (const job of jobs) {
    for (const field of ['title', 'date', 'referencenumber', 'url', 'company', 'city', 'state', 'country', 'description', 'jobtype']) {
      assert.match(job, new RegExp(`<${field}><!\\[CDATA\\[.+?\\]\\]></${field}>`, 's'), field);
    }
    references.add(/<referencenumber><!\[CDATA\[(.+?)\]\]>/.exec(job)[1]);
    assert.match(job, /<url><!\[CDATA\[http:\/\/127\.0\.0\.1:\d+\/werk\/[a-z-]+\?utm_source=indeed&utm_medium=jobboard&utm_content=feed\]\]><\/url>/);
    assert.doesNotMatch(job, /\{stad\}/);
  }
  assert.equal(references.size, 9, 'every vacancy has its own reference');
  assert.equal(xml.split('<![CDATA[').length, xml.split(']]>').length, 'every text block is closed');
});

test('sitemap and robots point search engines to the vacancy pages', async () => {
  const sitemap = await (await get('/sitemap.xml')).text();
  assert.equal((sitemap.match(/<loc>/g) ?? []).length, 10);
  assert.match(sitemap, /<loc>http:\/\/127\.0\.0\.1:\d+\/werk\/promotor-straatwerving-assen<\/loc><lastmod>2026-12-26<\/lastmod>/);
  const robots = await (await get('/robots.txt')).text();
  assert.match(robots, /Sitemap: http:\/\/127\.0\.0\.1:\d+\/sitemap\.xml/);
  assert.match(robots, /Disallow: \/werk\/t/);
});

test('when the public address is set, links and feeds use it', async () => {
  process.env.SITE_ORIGIN = 'https://trueculture.nl/';
  try {
    assert.match(await (await get(PAGE)).text(), /<link rel="canonical" href="https:\/\/trueculture\.nl\/werk\/promotor-deur-aan-deur-groningen">/);
    assert.match(await (await get('/sitemap.xml')).text(), /<loc>https:\/\/trueculture\.nl\/werk<\/loc>/);
  } finally {
    delete process.env.SITE_ORIGIN;
  }
});

/** The example with one role left: that is how the site looks now that every kind of work is one job. */
const withOneRole = (change = () => {}) => {
  const site = JSON.parse(original);
  site.roles = site.roles.filter((r) => r.slug === 'straatwerving');
  site.landings = site.landings.filter((l) => l.role_slug === 'straatwerving');
  site.variants = site.variants.filter((v) => v.role_slug === 'straatwerving');
  change(site);
  writeFileSync(fixturePath, JSON.stringify(site));
  return site;
};

test('with one role the overview shows a tile per region', async () => {
  const site = withOneRole((s) => s.variants.forEach((v) => (v.content.card.text = 'Werk in {stad}.')));
  try {
    const html = await (await get('/werk')).text();
    const tiles = [...html.matchAll(/<a class="region" href="\/werk\/([^"]+)" data-t="nav_click"[^>]*aria-label="([^"]+)">.*?<strong>([^<]+)<\/strong><span class="region-text">([^<]+)</g)];
    assert.deepEqual(tiles.map((m) => m[1]), site.landings.map((l) => l.slug));
    for (const [, , label, city, text] of tiles) {
      assert.match(label, new RegExp(city), 'the name for screen readers contains what is on the screen');
      assert.equal(text, `Werk in ${city}.`, 'the region is filled in');
    }
    assert.doesNotMatch(html, /class="roles"/);
  } finally {
    writeFileSync(fixturePath, original);
  }
});

test('a page for a search phrase is found in search engines, but brings no second set of vacancy data and no tile', async () => {
  withOneRole((s) => {
    s.landings.push({ ...s.landings[0], slug: 'bijbaan-groningen', indexable: true, in_feed: false, sort_order: 9 });
    if (Object.keys(s.settings['site.links'] ?? {}).some((code) => code.startsWith('deel-'))) s.settings['site.links']['deel-bijbaan-groningen'] = '/werk/bijbaan-groningen?utm_source=whatsapp&utm_medium=doorgestuurd&utm_content=deelknop';
    s.settings['site.feeds'] = { indeed: true };
  });
  try {
    const response = await get('/werk/bijbaan-groningen');
    assert.equal(response.status, 200);
    const html = await response.text();
    assert.doesNotMatch(html, /<meta name="robots" content="noindex/, 'search engines may show it');
    assert.doesNotMatch(html, /application\/ld\+json/, 'the vacancy data belongs to the page per region');
    assert.equal(applyLink(html).searchParams.get('utm_campaign'), 'bijbaan-groningen');
    assert.match(await (await get('/sitemap.xml')).text(), /bijbaan-groningen/);
    for (const path of ['/werk', '/werk/feed/indeed.xml']) assert.doesNotMatch(await (await get(path)).text(), /bijbaan-groningen/, path);
    const health = await (await get('/werk/gezondheid?diep=1')).json();
    assert.ok(health.pages.some((p) => p.slug === 'bijbaan-groningen'));
    assert.deepEqual(health.problems, []);
  } finally {
    writeFileSync(fixturePath, original);
  }
});

test('a page that is only meant for links in posts works, but is not offered to search engines or job boards', async () => {
  withOneRole((s) => {
    s.landings.push({ ...s.landings[0], slug: 'promotor-noord-nederland', city: 'Noord-Nederland', region: 'Noord-Nederland', indexable: false, in_feed: false, sort_order: 9 });
    s.settings['site.feeds'] = { indeed: true };
  });
  try {
    const response = await get('/werk/promotor-noord-nederland?utm_source=linkedin&utm_medium=social&utm_content=li-post-05-start');
    assert.equal(response.status, 200);
    const html = await response.text();
    assert.match(html, /<meta name="robots" content="noindex, nofollow">/);
    assert.doesNotMatch(html, /application\/ld\+json/, 'the vacancy data belongs to the page per region');
    assert.match(html, /"track":true/, 'visitors are counted and take part in the test');
    assert.equal(applyLink(html).searchParams.get('utm_campaign'), 'promotor-noord-nederland');
    for (const path of ['/werk', '/sitemap.xml', '/werk/feed/indeed.xml']) assert.doesNotMatch(await (await get(path)).text(), /promotor-noord-nederland/, path);
    const health = await (await get('/werk/gezondheid?diep=1')).json();
    assert.deepEqual([health.ok, health.problems], [true, []]);
    assert.ok(health.pages.some((p) => p.slug === 'promotor-noord-nederland'));
  } finally {
    writeFileSync(fixturePath, original);
  }
});

test('the address of a page that moved leads to the new page, with the source of the visitor', async () => {
  withOneRole((s) => (s.settings['site.redirects'] = { 'promotor-deur-aan-deur-groningen': 'promotor-straatwerving-groningen', 'promotor-oud': 'promotor-weg' }));
  try {
    const response = await get(`${PAGE}?utm_source=whatsapp&utm_content=wa-1`);
    assert.equal(response.status, 301);
    assert.equal(response.headers.get('location'), '/werk/promotor-straatwerving-groningen?utm_source=whatsapp&utm_content=wa-1');
    assert.equal((await get('/werk/promotor-oud')).status, 404, 'no redirect to a page that is not live');
  } finally {
    writeFileSync(fixturePath, original);
  }
  assert.equal((await get(PAGE)).status, 200, 'a page that is still live is not redirected');
});

test('a short address opens the page of a post, with the codes of that post', async () => {
  const site = JSON.parse(original);
  site.settings['site.redirects'] = { 'promotor-oud': 'promotor-deur-aan-deur-groningen' };
  site.settings['site.links'] = {
    'wa-antwoord-2': `${PAGE}?utm_source=whatsapp&utm_medium=bericht&utm_content=wa-antwoord-2`,
    groningen: PAGE,
    alles: '/werk?utm_source=poster',
    verhuisd: '/werk/promotor-oud?utm_source=whatsapp',
  };
  writeFileSync(fixturePath, JSON.stringify(site));
  try {
    const response = await get('/wa-antwoord-2');
    assert.equal(response.status, 302);
    assert.equal(response.headers.get('location'), site.settings['site.links']['wa-antwoord-2']);
    assert.equal(response.headers.get('cache-control'), 'no-store', 'a changed link works at once');
    const page = await get(response.headers.get('location'));
    assert.equal(page.status, 200);
    assert.equal(applyLink(await page.text()).searchParams.get('utm_content').endsWith('-wa-antwoord-2'), true, 'the application carries the code');
    // Somebody types it from a poster or hears it on the phone.
    for (const typed of ['/Groningen', '/GRONINGEN/', '/groningen?fbclid=abc']) assert.equal((await get(typed)).headers.get('location'), PAGE, typed);
    assert.equal((await get('/alles')).headers.get('location'), '/werk?utm_source=poster');
    // A typing error (/poster1) shows the vacancies; only names that are in the setting open something else.
    for (const typed of ['/bestaat-niet', '/constructor', '/poster1']) assert.equal((await get(typed)).headers.get('location'), '/werk', typed);
    for (const path of ['/werk/bestaat-niet', '/wp-login.php', '/a/b']) assert.equal((await get(path)).status, 404, path);
    assert.deepEqual((await (await get('/werk/gezondheid?diep=1')).json()).problems, []);

    // The setting can never send a visitor to another site, and the self-check reports a link that leads nowhere.
    site.settings['site.links'] = { weg: 'https://voorbeeld.nl/', ook: '//voorbeeld.nl', dood: '/werk/bestaat-niet?utm_source=whatsapp' };
    writeFileSync(fixturePath, JSON.stringify(site));
    for (const path of ['/weg', '/ook']) assert.equal((await get(path)).headers.get('location'), '/werk', path);
    const health = await (await get('/werk/gezondheid?diep=1')).json();
    assert.equal(health.ok, false);
    assert.deepEqual(health.problems, ['weg', 'ook', 'dood'].map((code) => `korte link ${code}: opent geen pagina die live staat`));
  } finally {
    writeFileSync(fixturePath, original);
  }
});

test('a visitor can forward the vacancy, with an address that says so in the numbers', async () => {
  const site = JSON.parse(original);
  const link = (html) => /<p class="pass">[^<]*<a href="([^"]+)"/.exec(html)?.[1];
  assert.equal(link(await (await get(PAGE)).text()), undefined, 'no address in the setting: no line on the page');
  site.settings['site.links'] = { groningen: PAGE, 'deel-groningen': `${PAGE}?utm_source=whatsapp&utm_medium=doorgestuurd&utm_content=deelknop`, 'deel-drenthe': '/werk/promotor-deur-aan-deur-drenthe?utm_source=whatsapp' };
  site.settings['site.address'] = { url: 'https://werk.voorbeeld.nl' };
  writeFileSync(fixturePath, JSON.stringify(site));
  try {
    const share = new URL(link(await (await get(PAGE)).text()));
    // Without a number WhatsApp asks whom to send it to.
    assert.equal(`${share.origin}${share.pathname}`, 'https://wa.me/');
    assert.equal(share.searchParams.get('text'), `Is dit iets voor jou? ${site.roles.find((r) => r.slug === 'deur-aan-deur').job_title} bij True Culture in Groningen, als bijbaan of fulltime: https://werk.voorbeeld.nl/deel-groningen`);
    // Whoever opens it is counted as someone who got the vacancy forwarded, up to and including the application.
    const page = await get((await get('/deel-groningen')).headers.get('location'));
    assert.equal(page.status, 200);
    const apply = applyLink(await page.text()).searchParams;
    assert.deepEqual([apply.get('utm_source'), apply.get('utm_medium'), apply.get('utm_content').endsWith('-deelknop')], ['whatsapp', 'doorgestuurd', true]);
    // The site itself tells which pages have the line: the daily run reads that instead of downloading every page.
    const health = await (await get('/werk/gezondheid?diep=1')).json();
    const pages = Object.fromEntries(health.pages.map((p) => [p.slug, p.forward]));
    assert.deepEqual([Object.keys(pages).filter((slug) => pages[slug]), health.ok], [[PAGE.split('/').pop()], false], 'one page has the line, others do not');
    assert.ok(health.problems.some((text) => text.endsWith('de regel om de vacature door te sturen ontbreekt')), health.problems.join('\n'));
    assert.ok(!health.problems.some((text) => text.startsWith(`${PAGE.split('/').pop()} `)), health.problems.join('\n'));
    // Without a version there is nothing to look at: that never counts as "the line is there".
    writeFileSync(fixturePath, JSON.stringify({ ...site, variants: [] }));
    assert.ok((await (await get('/werk/gezondheid?diep=1')).json()).pages.every((p) => p.forward === false));
    // An address that would not open this page (here: a space in the code) is not handed to anyone.
    site.settings['site.links']['deel-groningen'] += ' 2';
    writeFileSync(fixturePath, JSON.stringify(site));
    assert.equal(link(await (await get(PAGE)).text()), undefined, 'a broken address: no line on the page');
  } finally {
    writeFileSync(fixturePath, original);
  }
});

test('the public address is a setting: search engines get it on whichever address the site is opened', async () => {
  const site = JSON.parse(original);
  site.settings['site.address'] = { url: 'https://werk.voorbeeld.nl' };
  writeFileSync(fixturePath, JSON.stringify(site));
  try {
    const html = await (await get(PAGE, { dnt: '1' })).text();
    assert.match(html, /<link rel="canonical" href="https:\/\/werk\.voorbeeld\.nl\/werk\/promotor-deur-aan-deur-groningen">/);
    assert.ok(html.includes(`<meta property="og:image" content="https://werk.voorbeeld.nl/werk/_/${SHARE_IMAGE}">`));
    assert.match(await (await get('/robots.txt')).text(), /Sitemap: https:\/\/werk\.voorbeeld\.nl\/sitemap\.xml/);
    assert.match(await (await get('/sitemap.xml')).text(), /<loc>https:\/\/werk\.voorbeeld\.nl\/werk<\/loc>/);
    // Something that is not an address is ignored.
    site.settings['site.address'] = { url: 'javascript:alert(1)' };
    writeFileSync(fixturePath, JSON.stringify(site));
    assert.match(await (await get(PAGE)).text(), /<link rel="canonical" href="http:\/\/127\.0\.0\.1/);
  } finally {
    writeFileSync(fixturePath, original);
  }
});

test('the links to the company website follow the address of the application form', async () => {
  const site = JSON.parse(original);
  site.settings['site.apply'].url = 'https://website.voorbeeld.nl/solliciteren';
  writeFileSync(fixturePath, JSON.stringify(site));
  try {
    const footer = (await (await get(PAGE)).text()).split('<footer>')[1];
    assert.match(footer, /href="https:\/\/website\.voorbeeld\.nl">Website van True Culture</);
    assert.match(footer, /href="https:\/\/website\.voorbeeld\.nl\/privacy">Privacyverklaring</);
    assert.match(footer, /in onze <a href="https:\/\/website\.voorbeeld\.nl\/privacy">privacyverklaring</);
  } finally {
    writeFileSync(fixturePath, original);
  }
});

test('the site can check all of its own pages', async () => {
  const good = await (await get('/werk/gezondheid?diep=1')).json();
  assert.equal(good.ok, true);
  assert.equal(good.tracker, true);
  assert.deepEqual(good.problems, []);
  assert.equal(good.pages.length, 9);
  assert.deepEqual(good.pages[0], { slug: 'promotor-deur-aan-deur-groningen', variants: 'AB', forward: false });

  const broken = JSON.parse(original);
  broken.variants.find((v) => v.role_slug === 'straatwerving' && v.key === 'B').content.hero.h1 = '';
  broken.variants.find((v) => v.role_slug === 'deur-aan-deur' && v.key === 'A').content.hero.intro = 'Werk in {stad} en {onbekend}';
  broken.roles.find((r) => r.slug === 'events-en-in-store').apply_slug = '';
  broken.variants.find((v) => v.role_slug === 'events-en-in-store' && v.key === 'A').is_control = false;
  writeFileSync(fixturePath, JSON.stringify(broken));
  try {
    const bad = await (await get('/werk/gezondheid?diep=1')).json();
    assert.equal(bad.ok, false);
    const problems = bad.problems.join('\n');
    assert.match(problems, /promotor-events-en-in-store-assen: er hoort precies één controlevariant live te staan/);
    assert.match(problems, /promotor-events-en-in-store-groningen A: de sollicitatieknop opent de verkeerde vacature/);
    assert.doesNotMatch(problems, /promotor-deur-aan-deur-groningen/, 'an unknown placeholder is left as text; the content check catches it before publication');
    // With an empty headline the page falls back to the job title, so visitors still see a headline.
    assert.doesNotMatch(problems, /promotor-straatwerving-assen B: kop ontbreekt/);
    // Without a number nobody can message or call: the check says so.
    broken.settings['site.company'] = { ...broken.settings['site.company'], phone: '', whatsapp: '' };
    writeFileSync(fixturePath, JSON.stringify(broken));
    const mute = (await (await get('/werk/gezondheid?diep=1')).json()).problems.join('\n');
    assert.match(mute, /promotor-deur-aan-deur-groningen A: de knop om te appen ontbreekt/);
    assert.match(mute, /promotor-deur-aan-deur-groningen A: de knop om te bellen ontbreekt/);
    assert.equal((await get('/werk/gezondheid')).status, 200);
  } finally {
    writeFileSync(fixturePath, original);
  }
});

test('a shared link to a vacancy shows the offer, any other page only the name of the company', async () => {
  const image = async (path) => {
    const html = await (await get(path, { dnt: '1' })).text();
    const meta = (name) => html.match(new RegExp(`<meta property="og:image${name}" content="([^"]*)">`))?.[1];
    return { file: meta('')?.split('/').pop(), alt: meta(':alt'), size: `${meta(':width')}x${meta(':height')}`, about: html.match(/<meta property="og:description" content="([^"]*)">/)?.[1] };
  };
  for (const path of [PAGE, '/werk']) {
    const { file, alt, size, about } = await image(path);
    assert.match(about, /spreekt mensen aan.*klant te worden/, 'the text under the image says what you do');
    assert.equal(file, SHARE_IMAGE, path);
    assert.equal(size, '1200x630');
    // Whoever cannot see the image hears the same: the amount never stands without what it depends on.
    assert.match(alt, /per dag.*uurloon.*provisie.*hangt af van je resultaat/i);
  }
  assert.equal((await image('/werk/niet-meten')).file, 'og-default.jpg');
  assert.equal((await image('/werk/bestaat-niet')).file, 'og-default.jpg');
  // The self-check of the site fetches the image. This server has no files, so it answers as the site does when the file was not rolled out.
  assert.equal(await imageReachable(`${base}/werk/_/${SHARE_IMAGE}`), false);
  const files = createServer((req, res) => res.writeHead(200, { 'content-type': 'image/jpeg' }).end());
  await new Promise((resolve) => files.listen(0, '127.0.0.1', resolve));
  assert.equal(await imageReachable(`http://127.0.0.1:${files.address().port}/${SHARE_IMAGE}`), true);
  files.close();
  // On the real site (no fixture) the self-check says so, with the address that failed.
  delete process.env.TCW_FIXTURE;
  try {
    const health = await (await get('/werk/gezondheid?diep=1')).json();
    assert.deepEqual([health.ok, health.problems], [false, [`het beeld bij een gedeelde link is niet op te halen: ${base}/werk/_/${SHARE_IMAGE}`]]);
  } finally {
    process.env.TCW_FIXTURE = fixturePath;
  }
  // WhatsApp leaves out an image that is too heavy.
  assert.ok(existsSync(join(root, 'site/public/werk/_', SHARE_IMAGE)), 'the words changed: make the image again with node scripts/visuals.mjs site/public/werk/_ deelbeeld');
  for (const file of [SHARE_IMAGE, 'og-default.jpg']) assert.ok(readFileSync(join(root, 'site/public/werk/_', file)).length < 300_000, file);
});
