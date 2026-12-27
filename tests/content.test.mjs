// Checks the texts themselves and the helpers the agent relies on when it compares local texts with the database.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { campaignPage, pathOf, regions, roles, settings, variantContent, variantKeys, variants } from '../content/vacatures.mjs';
import { DEFAULTS, SHARE, selfCheck } from '../site/lib/render.js';
import { checkPost, checkSettings, checkVariant } from '../scripts/check-content.mjs';
import { contentHash, pgJsonbText } from '../scripts/pgjson.mjs';
import { REPLY_CODE, WEEK_FORM, buildSite, handout, linksSql, nowCalled, publicLink, shortLinks } from '../scripts/content.mjs';
import { posts } from '../content/posts.mjs';
import { esc, teamPage } from '../scripts/teampagina.mjs';
import { weekMail } from '../scripts/weekmail.mjs';

test('every vacancy text passes the content rules', () => {
  for (const role of roles) for (const key of variantKeys) assert.deepEqual(checkVariant(variantContent(role, key)), [], `${role.slug} ${key}`);
});

const controlKey = variantKeys.find((key) => variants[key].control);
const blank = (content, place) => {
  const path = pathOf(place);
  const parent = path.slice(0, -1).reduce((node, part) => node[part], content);
  const value = parent[path.at(-1)];
  parent[path.at(-1)] = null;
  return value;
};

test('there is exactly one control, and every challenger differs from it only where its hypothesis says', () => {
  assert.equal(variantKeys.filter((key) => variants[key].control).length, 1);
  for (const role of roles) {
    for (const key of variantKeys.filter((k) => k !== controlKey)) {
      const places = Object.keys(variants[key].changes(role));
      assert.ok(places.length > 0, `${key} changes something`);
      assert.ok(variants[key].hypothesis, `${key} says what it expects and why`);
      const control = structuredClone(variantContent(role, controlKey));
      const challenger = structuredClone(variantContent(role, key));
      for (const place of places) assert.notDeepEqual(blank(challenger, place), blank(control, place), `${role.slug} ${key}: ${place} is the same as the control`);
      assert.deepEqual(challenger, control, `${role.slug} ${key} differs from the control outside ${places.join(', ')}`);
    }
  }
});

test('every post passes the content rules', async () => {
  const { posts } = await import('../content/posts.mjs');
  assert.ok(posts.length >= 10);
  assert.equal(new Set(posts.map((p) => p.code)).size, posts.length, 'every post has its own code');
  for (const post of posts) assert.deepEqual(checkPost(post), [], post.code);
});

test('the content rules catch what must never go out', () => {
  const base = variantContent(roles[0], controlKey);
  const withChange = (change) => {
    const copy = structuredClone(base);
    change(copy);
    return checkVariant(copy).join('\n');
  };
  assert.match(withChange((c) => (c.hero.intro = 'Verdien €450 per dag.')), /bedrag €450 staat niet op trueculture\.nl/);
  assert.match(withChange((c) => (c.closing.text = 'Je verdient €300+ per dag.')), /closing\.text: bij €300\+ hoort in dezelfde alinea dat wat je verdient van je resultaat afhangt/);
  assert.match(withChange((c) => (c.lead_contact = 'mail')), /onbekende grote knop "mail"/);
  assert.match(withChange((c) => (c.facts[2].value = 'Reiskosten vergoed')), /"reiskosten"/);
  assert.match(withChange((c) => (c.hero.h1 = 'Kom werken in {plaats}')), /onbekende invulplek \{plaats\}/);
  assert.match(withChange((c) => (c.hero.h1 = 'Een veel te lange kop die nooit op één telefoonscherm past')), /hero\.h1: \d+ tekens/);
  assert.match(withChange((c) => (c.sections = c.sections.slice(0, 1))), /lengte: \d+ woorden/);
  assert.match(withChange((c) => c.sections.push({ type: 'video', heading: 'x' })), /onbekend type "video"/);
  assert.match(withChange((c) => (c.facts = c.facts.slice(0, 2))), /kernpunt over verdienen ontbreekt/);

  const post = { code: 'li-x', channel: 'linkedin_page', kind: 'organic_post', content: { text: `${'Te lange opening '.repeat(10)}\n${'tekst '.repeat(80)}`, first_comment: 'Bekijk de vacatures', link_path: '/werk?utm_content=anders' } };
  const problems = checkPost(post).join('\n');
  assert.match(problems, /eerste regel is \d+ tekens/);
  assert.match(problems, /code van de post ontbreekt in utm_content/);
  const job = (content) => checkPost({ code: 'x', channel: 'indeed', kind: 'job_listing', content: { title: 'Promotor', location: 'Groningen', description: 'x'.repeat(1000), ...content } }).join('\n');
  assert.match(job({ title: 'Verdien €300+ per dag!' }), /alleen de functienaam/);
  // Indeed wants to know what is promoted and where. The company fills that in, so the places for it may not get lost,
  // and whoever places the listing reads first that the company decides.
  assert.match(job({}), /de invulplek \[soort product of dienst\] ontbreekt/);
  assert.match(job({}), /de invulplek \[op wat voor plekken\] ontbreekt/);
  assert.match(job({}), /when_to_use: hier hoort te staan wat het bedrijf eerst invult of beslist/);
  assert.match(job({ description: `${'x'.repeat(1000)} [soort product of dienst] [plaats]` }), /onbekende invulplek \[plaats\]/);
});

/** The page with one text of its own, in a place that has no further rules. */
const withText = (page, text) => ({ ...structuredClone(page), closing: { ...page.closing, text } });

test('words the company does not want candidates to see are refused, wherever a candidate can read them', () => {
  const base = variantContent(roles[0], controlKey);
  const refused = [
    'Kom werken bij ons salesbureau', 'Een baan in de sales', 'Je doet verkoopgesprekken', 'Verkopen kun je leren', 'Als promotor deur-aan-deur',
    'Je gaat deur aan deur', 'Je voert gesprekken aan de deur', 'Je belt aan bij mensen', 'Aanbellen in een wijk', 'Je gaat huis-aan-huis',
    'Events en in-store', 'Instore promotie', 'Bij straatwerving sta je buiten', 'We werven klanten', 'Je werft donateurs',
    'Een face-to-face bureau', 'Een field marketingbureau', 'Verdien zonder plafond', 'Een bonus als je je targets haalt',
  ];
  const listed = ['Je werkt in woonwijken', 'In winkelstraten en op evenementen', 'Je staat op een beurs', 'Op stations en in winkelcentra', 'Je werkt op events'];
  for (const text of [...refused, ...listed]) {
    assert.match(checkVariant(withText(base, text)).join('\n'), /closing\.text: woordkeuze/, text);
    assert.match(checkSettings({ ...settings, 'site.index': { ...settings['site.index'], apply_text: text } }).join('\n'), /woordkeuze/, `overview: ${text}`);
  }
  // Neutral words for the same work are fine: the page must still say what the work is.
  for (const text of ['We bellen je binnen 24 uur.', 'Je gaat met mensen in gesprek op verschillende locaties in Noord-Nederland.', 'Je helpt mensen om klant te worden.', 'Je bent in loondienst.', 'We werken samen aan je groei.', 'Deze prestatie telt.']) {
    assert.deepEqual(checkVariant(withText(base, text)), [], text);
  }
  // The code of a post is in its link, so a candidate sees that too. Notes for the team may use any word.
  const post = posts.find((p) => p.kind === 'organic_post');
  assert.match(checkPost({ ...post, code: 'li-post-deur-aan-deur' }).join('\n'), /code: woordkeuze/);
  assert.deepEqual(checkPost({ ...post, content: { ...post.content, posting_notes: 'Vraagt iemand of het deur-aan-deur is, zeg dan eerlijk ja.' } }), []);
});

test('pay is told in full: the fixed wage always, commission never on its own, and no amount per hour', () => {
  const base = variantContent(roles[0], controlKey);
  const refused = [
    ['Je krijgt provisie.', /provisie/], ['Je verdient per resultaat.', /per resultaat/], ['Je verdient 14,71 per uur.', /per uur/], ['Een uurloon van 15 euro per uur', /per uur/],
    ['€300+ per dag is mogelijk.', /afhangt/], ['Wat je verdient, hangt af van je resultaat: soms €320.', /4 nieuwe klanten/], ['Bij 4 nieuwe klanten op een dag is het €320.', /afhangt/],
    // The amount and what it is built from belong together, not a list or a paragraph apart.
    ['Je kunt €300+ per dag verdienen. Hoeveel het wordt, hangt af van je resultaat.', /in dezelfde alinea het vaste uurloon/],
    // Whether the wage is part of the €320 is not known, so no text adds the two up.
    ['Met je vaste uurloon en provisie samen kun je op een dag €300+ verdienen. Hoeveel het wordt, hangt af van je resultaat: bij 4 nieuwe klanten op een dag is het €320.', /zegt dat het uurloon erin zit/],
    ['Je krijgt een vast uurloon, en provisie. Samen is dat €320: het hangt af van je resultaat, bij 4 nieuwe klanten op een dag.', /zegt dat het uurloon erin zit/],
    ['Je krijgt een vast uurloon, met provisie erbovenop.\n\nEen gezellig team.\n\nZo verdien je €300+ op een dag. Het hangt af van je resultaat.', /in dezelfde alinea de provisie/],
    ['Wat je verdient, hangt af van je resultaat: €1.600 per week.', /bedrag €1\.600/], ['Je leeftijd bepaalt of je kunt solliciteren.', /leeftijd/], ['Een gegarandeerd inkomen', /gegarandeerd/],
    // Whether the wage is paid during the training is not known, so no text may promise it.
    ['Je vaste uurloon krijg je altijd.', /tijdens de training/], ['Je vaste uurloon krijg je ook tijdens de training.', /tijdens de training/], ['Tijdens je training word je betaald.', /tijdens de training/],
  ];
  for (const [text, why] of refused) assert.match(checkVariant(withText(base, text)).join('\n'), why, text);
  for (const text of ['Een vast uurloon, met provisie erbovenop.', 'Met een vast uurloon plus provisie kun je op een dag €300+ verdienen. Hoeveel het wordt, hangt af van je resultaat.', 'Vast uurloon plus provisie. Wat je verdient, hangt af van je resultaat: bij 4 nieuwe klanten op een dag is het €320.', 'Je uurloon hangt af van je leeftijd.', 'Een bonus als je je doel haalt.']) {
    assert.deepEqual(checkVariant(withText(base, text)), [], text);
  }
  const page = structuredClone(base);
  page.sections.find((s) => s.style === 'box').body = ['Wat je verdient, hangt af van je resultaat. Samen rekenen we uit wat realistisch is.'];
  assert.match(checkVariant(page).join('\n'), /sections: bij wat je verdient hoort het vaste uurloon/, 'the block about pay always names the fixed wage');
});

test('a headline with the amount is explained in the first two sentences under it: fixed wage, commission, your result', () => {
  const base = variantContent(roles[0], controlKey);
  assert.match(base.hero.h1, /^€300\+ per dag/, 'the headline the company chose');
  assert.match(settings['site.index'].h1, /^€300\+ per dag/);
  for (const key of variantKeys) assert.equal(variantContent(roles[0], key).hero.h1, base.hero.h1, `variant ${key} has the same headline`);
  for (const [intro, missing] of [
    ['Met je team ga je op pad.', /het vaste uurloon/],
    ['Je krijgt een vast uurloon. Wat je verdient, hangt af van je resultaat.', /noemen provisie/],
    ['Je krijgt een vast uurloon, met provisie erbovenop. Met je team ga je op pad. Wat je verdient, hangt af van je resultaat.', /van je resultaat afhangt/],
  ]) {
    assert.match(checkVariant({ ...base, hero: { ...base.hero, intro } }).join('\n'), missing, intro);
    assert.match(checkSettings({ ...settings, 'site.index': { ...settings['site.index'], intro } }).join('\n'), missing, `overview: ${intro}`);
  }
  // The same on the image of a post and in its opening lines.
  const post = posts.find((p) => p.content.visual?.headline.includes('€300+'));
  assert.ok(post, 'there is a post with the amount on the image');
  assert.deepEqual(checkPost(post), []);
  assert.match(checkPost({ ...post, content: { ...post.content, visual: { ...post.content.visual, sub: 'Met je team op pad' } } }).join('\n'), /visual\.sub/);
  assert.match(checkPost({ ...post, content: { ...post.content, text: post.content.text.replace(/\nJe krijgt een vast uurloon[^\n]+/, '') } }).join('\n'), /text: de kop noemt een bedrag/);
});

test('someone who asks straight out gets a straight answer', () => {
  const post = posts.find((p) => p.code === REPLY_CODE);
  const { answers } = post.content;
  for (const question of ['Is dit deur-aan-deur?', 'Is dit verkoop?']) assert.match(answers[question], /^Ja, dat hoort erbij\./, question);
  assert.match(answers['Is dit deur-aan-deur?'], /langs de deuren/);
  assert.match(answers['Is dit verkoop?'], /klant te worden/);
  // Who asks where the work is, hears what kind of places: the page says so little about them because it can be asked.
  for (const place of [/woonwijken/, /winkelstraten/, /evenementen/]) for (const question of ['Is dit deur-aan-deur?', 'Waar werk ik?']) assert.match(answers[question], place, question);
  // Who asks what it pays, is told how to find out the wage right away.
  assert.match(answers['Wat verdien ik?'], /uurloon hangt af van je leeftijd: hoe oud ben je\?/);
  // Only those answers may use the plain words; in any other text for a candidate they are refused.
  const other = { ...post, content: { ...post.content, answers: { ...answers, 'Wat doe ik precies?': answers['Is dit deur-aan-deur?'] } } };
  assert.match(checkPost(other).join('\n'), /answers\.Wat doe ik precies\?: woordkeuze/);
  // The page says where that answer can be had before anything is signed.
  const questions = variantContent(roles[0], controlKey).sections.find((s) => s.type === 'faq').items;
  assert.match(questions.find((f) => f.q === 'Waar ga ik werken?').a, /wat voor plekken[^.]*vertellen we je in het eerste gesprek/);
});

test('every fixed answer fits in the message it is sent with', () => {
  const { text, answers } = posts.find((p) => p.code === REPLY_CODE).content;
  // The site prepares a message without a question in it: there is an answer to that one too.
  assert.match(settings['site.apply'].whatsapp_text, /wil graag meer weten/);
  assert.ok(answers['Ik wil graag meer weten']);
  for (const [question, answer] of Object.entries(answers)) {
    const sent = text.replace(/\[antwoord op de vraag[^\]]*\]/, answer.replace(/\s*\[[^\]]*\]/g, ''));
    const sentences = sent.split(/(?<=[.!?])\s+/).map((line) => line.trim()).filter(Boolean);
    assert.deepEqual(sentences.filter((line, i) => sentences.indexOf(line) !== i), [], `${question}: a sentence is sent twice`);
  }
});

test('softer words do not hide what the work is', () => {
  // A reader of the page, a post or a listing knows afterwards where the work is, what it is, how it pays, that people
  // say no, and that what kind of places it is about is told in the first conversation (content/feiten.md, "Woordkeuze").
  const facts = [
    [/verschillende locaties|op locatie/i, 'on location'],
    [/spreek(t)? (je |op verschillende locaties )?mensen aan|mensen aan(spreken| te spreken)/i, 'you walk up to people yourself'],
    [/klant te worden|klant worden/, 'helping people become a customer'],
    [/niet iedereen zegt ja|een nee hoort erbij/i, 'people say no'],
    [/vaste? uurloon/i, 'the fixed wage'],
    [/provisie[^.!?]*erbovenop|(er|daar)bovenop[^.!?]*provisie/i, 'the commission on top'],
    [/(hangt|afhangt)( af)? van je resultaat/i, 'commission depends on your result'],
  ];
  const toldLater = [/wat voor plekken/i, 'what kind of places: in the first conversation'];
  const page = (role, key) => JSON.stringify({ ...variantContent(role, key), seo: null, card: null });
  const texts = [
    ...roles.flatMap((role) => variantKeys.map((key) => [`${role.slug} ${key}`, page(role, key)])),
    ...posts.filter((p) => (p.kind === 'organic_post' && !p.content.type) || ['job_listing', 'profile'].includes(p.kind) || p.code.startsWith('li-bericht')).map((p) => [p.code, p.content.text ?? p.content.description ?? p.content.about]),
  ];
  assert.ok(texts.length >= 10);
  for (const [name, text] of texts) for (const [pattern, what] of [...facts, toldLater]) assert.match(text, pattern, `${name}: ${what}`);
  // A colleague's status and a poster are short: what is told later is on the page they lead to.
  for (const { code, content } of posts.filter((p) => p.content.type === 'status')) for (const [pattern, what] of facts) assert.match(JSON.stringify([content.text, content.visual]), pattern, `${code}: ${what}`);
  // A poster is what is printed on it. That people say no is on the page its code opens.
  const posters = posts.filter((p) => p.content.type === 'poster');
  assert.ok(posters.length);
  for (const { code, content } of posters) for (const [pattern, what] of facts.filter(([, w]) => w !== 'people say no')) assert.match(JSON.stringify(content.visual), pattern, `${code}: ${what}`);
});

test('every vacancy says that everyone can apply', () => {
  for (const post of posts.filter((p) => ['organic_post', 'job_listing', 'profile'].includes(p.kind))) assert.match(JSON.stringify(post.content), /\(m\/v\/x\)/, post.code);
  for (const role of roles) for (const key of variantKeys) assert.match(JSON.stringify(variantContent(role, key)), /\(m\/v\/x\)/, key);
  assert.match(SHARE.about, /\(m\/v\/x\)/, 'the words under a shared link');
});

test('every link in a post or message leads to a page that exists', () => {
  const pages = new Set(regions.flatMap((region) => roles.map((role) => `${role.landing_prefix}-${region.slug}`)));
  assert.ok(pages.has(campaignPage));
  for (const post of posts) {
    for (const link of [post.content.link_path, ...Object.values(post.content.links ?? {})].filter(Boolean)) {
      assert.ok(pages.has(/^\/werk\/([a-z-]+)\?/.exec(link)?.[1]), `${post.code}: ${link}`);
    }
    if (post.landing_slug) assert.ok(pages.has(post.landing_slug), `${post.code}: ${post.landing_slug}`);
  }
  for (const target of Object.values(settings['site.redirects'])) assert.ok(pages.has(target), `redirect to ${target}`);
});

test('the local content hash equals the one the database computes', () => {
  // Value and hash verified against md5(content::text) in the database on 2026-12-26.
  const value = { b: 1, aa: [1, 'é\n"q"', { z: true, y: null }], a: null, 'Zo ga je': 'Promotor · {stad} €300+ – “x”', n: 1.5, t: 'tab\there' };
  assert.equal(pgJsonbText(value), '{"a": null, "b": 1, "n": 1.5, "t": "tab\\there", "aa": [1, "é\\n\\"q\\"", {"y": null, "z": true}], "Zo ga je": "Promotor · {stad} €300+ – “x”"}');
  assert.equal(contentHash(value), '2d89bfad9615cdf333c79c22f1e58264');
});

test('the texts the site falls back on when a setting is missing are the current ones', () => {
  // If the database ever misses a setting, the site must not show an older text (such as towns that are not confirmed).
  assert.deepEqual(DEFAULTS, { company: settings['site.company'], apply: { ...settings['site.apply'], url: DEFAULTS.apply.url }, index: settings['site.index'] });
});

test('every link the team gets is a short address that the site knows', () => {
  const links = shortLinks();
  for (const post of posts) {
    for (const path of new Set([post.content.link_path, ...Object.values(post.content.links ?? {})].filter(Boolean))) {
      const address = new URL(publicLink(path));
      assert.equal(address.search, '', `${post.code}: ${address}`);
      assert.ok(address.href.length <= 60, `${post.code}: ${address} is long`);
      assert.equal(links[address.pathname.slice(1)], path, post.code);
    }
  }
  assert.doesNotMatch(handout(posts.map((p) => p.code)), /utm_/, 'no campaign codes in what the team copies');
  for (const region of regions) assert.match(links[region.slug], new RegExp(`-${region.slug}$`), 'a region has an address of its own');
  assert.deepEqual(selfCheck({ site: buildSite(), origin: 'https://werk.trueculture.nl' }).problems, []);
});

test('a new post does not switch on the line with which a visitor forwards the vacancy', () => {
  // The line stands on the page as soon as its address is in the database, so that address only goes along when asked for.
  assert.doesNotMatch(linksSql(), /"deel-/);
  for (const region of regions) {
    const path = `/werk/${roles[0].landing_prefix}-${region.slug}?utm_source=whatsapp&utm_medium=doorgestuurd&utm_content=deelknop`;
    assert.equal(shortLinks()[`deel-${region.slug}`], path);
    assert.ok(linksSql({ share: true }).includes(`"deel-${region.slug}":"${path}"`));
  }
});

test('what the team copies from the handout can be sent as it is', () => {
  const text = handout(posts.map((p) => p.code));
  const blocks = [...text.matchAll(/```text\n([\s\S]*?)\n```/g)].map((m) => m[1]);
  assert.ok(blocks.length > 25, 'every text and link sits in a block of its own');
  // An address is never typed by hand: every link is complete, inside a block and outside it.
  for (const [link] of text.matchAll(/\S*\/werk\/\S+/g)) assert.match(link, /^https:\/\/[a-z.-]+\/werk\//, `a link without the address of the site: ${link}`);
  // An instruction for the colleague ("[Zeg erbij ...]") stays outside the answer that is copied.
  const answers = text.slice(text.indexOf('### Vaste antwoorden'), text.indexOf('### Links, klaar om te kopiëren'));
  for (const [, b] of answers.matchAll(/```text\n([\s\S]*?)\n```/g)) assert.doesNotMatch(b, /[\[\]]/, `an answer with square brackets in it: ${b.slice(0, 80)}`);
  assert.match(answers, /Let op: Houd de lijst met het uurloon per leeftijd bij de hand[^\n]+Staat de leeftijd al in het bericht, noem dan direct het uurloon\./);
  // The first answer is cut where the fixed answer goes, so nobody has to edit a message on a telephone.
  const reply = handout([REPLY_CODE]);
  assert.match(reply, /Begin van je bericht\n```text\nHoi! \[naam\] van True Culture hier\. Leuk dat je appt!\n```/);
  assert.match(reply, /Plak hieronder het vaste antwoord[^\n]+\n\nSlot van je bericht\n```text\nZal ik je even bellen\?/);
  assert.doesNotMatch(reply, /zie de vaste antwoorden\]/);
  // What the company decides first stands above the text of a listing, not under it.
  const listing = handout(['indeed-promotor-friesland']);
  assert.ok(listing.indexOf('Eerst regelen, voordat je iets plaatst') > 0 && listing.indexOf('Eerst regelen, voordat je iets plaatst') < listing.indexOf('\nTitel\n'));
  assert.match(answers, /\*\*Een andere vraag\*\*: Bijvoorbeeld/);
  // The headline of an image runs over two lines, but is read out as one sentence.
  assert.match(text, /```text\nWat als mensen nee zeggen\? Dat hoort erbij\./);
  // Nothing a colleague needs is left out, and the names of the fields are not in it.
  for (const { code, content } of posts) {
    const part = handout([code]);
    for (const [field, value] of Object.entries(content)) {
      if (typeof value !== 'string' || ['type', 'link_path'].includes(field) || content.type === 'poster') continue;
      const start = value.split(/\[|\n/)[0].trim() || value;
      assert.ok(part.includes(start), `${code}: ${field} is not in the handout`);
    }
    assert.doesNotMatch(part, /\b(pay_field|apply_method|posting_notes|job_type|when_to_use|link_path|solliciteren_via_linkedin)\b/, `${code}: the name of a field`);
  }
  assert.throws(() => handout(['bestaat-niet']), /Onbekende post/);
});

test('an approved text that names an older version of the fixed answers leads to the current one', () => {
  assert.equal(nowCalled('De vaste antwoorden staan in wa-antwoord-1.'), `De vaste antwoorden staan in ${REPLY_CODE}.`);
  // An address that was sent earlier stays what it is.
  assert.equal(nowCalled('https://werk.trueculture.nl/wa-antwoord-1-groningen'), 'https://werk.trueculture.nl/wa-antwoord-1-groningen');
});

test('the page for the team shows the approved texts and nothing else', () => {
  const codes = posts.filter((p) => p.code !== REPLY_CODE).map((p) => p.code);
  const html = teamPage([REPLY_CODE, ...codes], '2026-12-27');
  const data = JSON.parse(html.match(/<script type="application\/json" id="data">(.*?)<\/script>/s)[1]);
  assert.equal(data.items.length, codes.length);
  for (const item of data.items) {
    const c = posts.find((p) => p.code === item.code).content;
    assert.notEqual(item.title, item.code, `${item.code} has a name a colleague understands`);
    for (const { label, text } of item.copies) {
      assert.doesNotMatch(text, /\[link\]/, `${item.code} ${label}: the address is filled in`);
      assert.doesNotMatch(text, /https:\/\/werk\.trueculture\.nl\/werk\//, `${item.code} ${label}: the short address`);
    }
    // Leaving out the address, what is copied is word for word what was approved.
    const main = item.copies.find((x) => ['Bericht', 'Tekst van de post', 'Tekst erbij', 'Tekst van de vacature'].includes(x.label));
    if (main) assert.equal(main.text, (c.text ?? c.description).replace('[link]', c.link_path ? publicLink(c.link_path) : '[link]'));
  }
  // The same message with another opening: only the first paragraph differs.
  const message = data.items.find((x) => x.code === 'li-bericht-2').copies;
  assert.equal(message.length, 2);
  assert.notEqual(message[0].text.split('\n\n')[0], message[1].text.split('\n\n')[0]);
  assert.deepEqual(message[0].text.split('\n\n').slice(1), message[1].text.split('\n\n').slice(1));
  // The first reply: opening, answer and closing together are the approved message.
  const reply = posts.find((p) => p.code === REPLY_CODE).content;
  assert.equal([data.reply.begin, '[antwoord op de vraag: zie de vaste antwoorden]', data.reply.end].join('\n\n'), reply.text);
  assert.equal(data.reply.answers.length, Object.keys(reply.answers).length);
  // Every message the call guide mentions is a link on the page, by its name.
  const guide = data.guide.map((g) => g.html).join('');
  assert.doesNotMatch(guide, /`|klaar-om-te-plaatsen/);
  for (const [, code] of guide.matchAll(/href="#([^"]+)"/g)) assert.ok(code === 'reken' || codes.includes(code), code);
  assert.match(guide, /href="#reken"/, 'the step about the wage opens the calculator');
  // The remarks were written for the printed list; what the page does differently is said in the words of the page.
  const remarks = data.items.map((x) => [x.when, x.notes, ...x.facts.map(([, v]) => v)].join(' ')).join(' ');
  assert.doesNotMatch(remarks, /andere openingszin|andere alinea hieronder|tweede haken/);
  // The agent counts applications on a job board from the mails it sends, so whoever places a vacancy has to turn those on.
  for (const post of posts.filter((p) => p.kind === 'job_listing')) {
    assert.match(data.items.find((x) => x.code === post.code).facts.at(-1)[1], /info@trueculture\.nl/, post.code);
    assert.match(handout([post.code]), /bij de meldingen info@trueculture\.nl in|vul dan info@trueculture\.nl in/, post.code);
  }
  // For someone under 18 there is one answer, and it is the only one that leaves out the closing.
  assert.deepEqual(data.reply.answers.filter((a) => a.alone).map((a) => a.question), ['Ik ben jonger dan 18']);
});

test('the image of a shared link says what the page behind it says', () => {
  // The overview uses the same image, so its headline and intro count too.
  const heroes = [['overview', settings['site.index']], ...roles.flatMap((role) => variantKeys.map((key) => [key, variantContent(role, key).hero]))];
  for (const [name, { h1, intro }] of heroes) {
    assert.equal(h1.replaceAll('*', ''), `${SHARE.headline} ${SHARE.accent}`, `${name}: the headline`);
    for (const part of SHARE.sub.split(/(?<=\.) /)) assert.ok(intro.toLowerCase().includes(part.toLowerCase()), `${name}: ${part}`);
  }
});

test('the words under a shared link say what the work is, and follow the content rules', () => {
  assert.match(SHARE.about, /spreekt mensen aan.*klant te worden\. Vast uurloon plus provisie/);
  // WhatsApp shows two or three lines: what you do comes first.
  assert.ok(SHARE.about.indexOf('klant te worden') < 80, 'what you do stands in the first two lines');
  assert.ok(SHARE.about.length <= 160);
  // The page only lends its rules here; how long the page itself is does not matter for this sentence.
  assert.deepEqual(checkVariant(withText(variantContent(roles[0], controlKey), SHARE.about)).filter((problem) => !problem.startsWith('lengte:')), []);
});

test('the weekly mail holds the approved texts in full, in the order of the week, and lines to fill in', () => {
  const team = 'https://voorbeeld.nl/team';
  const { subject, html } = weekMail({ week: '1', team, selection: ['li-post-05-start@2027-01-07', 'li-profiel-2@2027-01-04', 'li-job-promotor-groningen@2027-01-05'] });
  assert.equal(subject, 'Vragen van kandidaten (week 1)');
  const read = html.replace(/<br>|<\/(p|li|h2)>/g, '\n').replace(/<li>/g, '- ').replace(/<[^>]+>/g, '');
  const lines = new Set(read.split('\n').map((l) => l.replace(/^- /, '').trim()));
  const content = (code) => posts.find((p) => p.code === code).content;
  // What the team has to send back stands above the texts: below them, a telephone shows it after thirteen screens.
  assert.ok(html.indexOf('Vul dit in en stuur het terug') < html.indexOf('<h2>Maandag 4 januari'));
  for (const text of [content('li-post-05-start').text, content('li-profiel-2').about, content('li-job-promotor-groningen').description]) {
    for (const line of text.split('\n').filter(Boolean)) assert.ok(lines.has(esc(line.replace(/^- /, '')).trim()), line);
  }
  assert.doesNotMatch(html, /\[link\]|undefined|null/);
  assert.ok(html.includes(`href="${publicLink(content('li-post-05-start').link_path)}"`));
  // One long address without a place to break makes the whole mail wider than a telephone, and every letter smaller.
  for (const [link] of html.matchAll(/<a href="[^"]+"[^>]*>https?:[^<]{40,}/g)) assert.match(link, /word-break:break-all/);
  // The same vacancy with another paragraph stays on the team page, and the mail says where it is.
  assert.equal(html.split('Over True Culture Marketing<br>').length, 2);
  assert.match(html, /laatste tekst bij deze vacature op de teampagina/);
  const order = ['Maandag 4 januari', 'Dinsdag 5 januari', 'Donderdag 7 januari'].map((day) => html.indexOf(`<h2>${day}`));
  assert.ok(order.every((at, n) => at > (order[n - 1] ?? 0)), String(order));
  for (const line of [...WEEK_FORM.map((l) => `${l}:`), 'Zet er geen namen of nummers in.']) assert.ok(read.includes(line), line);
  // The applications are added to the week they belong to, and as a total: otherwise the most important number is wrong.
  assert.match(read, /Het gaat om vorige week, van maandag tot en met zondag/);
  assert.ok(WEEK_FORM.some((l) => /^Sollicitaties, alles bij elkaar/.test(l)));
  // The run-book leaves an answer from another address alone, so whoever answers has to know that.
  assert.match(read, /vanuit info@trueculture\.nl: van een ander adres neem ik niets over/);
  const quiet = weekMail({ week: '2', team, selection: [] }).html;
  assert.match(quiet, /geen nieuwe teksten/);
  assert.match(quiet, /Planning/, 'a text that was mailed before can still be planned for this week');
  // The fixed answers are too many for a mail: it says that they changed, not a heading with nothing under it.
  assert.match(weekMail({ week: '2', team, selection: [`${REPLY_CODE}@2027-01-11`] }).html, /Vaste antwoorden voor WhatsApp<\/h2>\n<p>Deze zijn vernieuwd/);
  assert.match(quiet, /Appjes:/);
  // Without a date the team does not know when, and a text that does not exist is a typing error.
  assert.throws(() => weekMail({ week: '1', team, selection: ['li-post-05-start'] }), /datum/);
  assert.throws(() => weekMail({ week: '1', team, selection: ['bestaat-niet@2027-01-05'] }), /Onbekende post/);
});
