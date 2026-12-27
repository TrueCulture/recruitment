// Checks the texts themselves and the helpers the agent relies on when it compares local texts with the database.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { campaignPage, pathOf, regions, roles, settings, variantContent, variantKeys, variants } from '../content/vacatures.mjs';
import { DEFAULTS } from '../site/lib/render.js';
import { checkPost, checkSettings, checkVariant } from '../scripts/check-content.mjs';
import { contentHash, pgJsonbText } from '../scripts/pgjson.mjs';
import { handout } from '../scripts/content.mjs';
import { posts } from '../content/posts.mjs';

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
  assert.match(withChange((c) => (c.closing.text = 'Je verdient €300+ per dag.')), /closing\.text: bij €300\+ hoort dat wat je verdient van je resultaat afhangt/);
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
  assert.match(checkPost({ code: 'x', channel: 'indeed', kind: 'job_listing', content: { title: 'Verdien €300+ per dag!', location: 'Assen', description: 'x'.repeat(1000) } }).join('\n'), /alleen de functienaam/);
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
    ['€300+ per dag is mogelijk.', /afhangt/], ['Je leeftijd bepaalt of je kunt solliciteren.', /leeftijd/], ['Een gegarandeerd inkomen', /gegarandeerd/],
  ];
  for (const [text, why] of refused) assert.match(checkVariant(withText(base, text)).join('\n'), why, text);
  for (const text of ['Een vast uurloon, met provisie erbovenop.', 'Zo kun je op een dag €300+ verdienen. Hoeveel het wordt, hangt af van je resultaat.', 'Je uurloon hangt af van je leeftijd.', 'Een bonus als je je doel haalt.']) {
    assert.deepEqual(checkVariant(withText(base, text)), [], text);
  }
  const page = structuredClone(base);
  page.sections.find((s) => s.style === 'box').body = ['€300+ per dag is mogelijk, afhankelijk van je resultaat. Samen rekenen we uit wat realistisch is.'];
  assert.match(checkVariant(page).join('\n'), /vaste uurloon/, 'the block about pay always names the fixed wage');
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
  assert.match(checkPost({ ...post, content: { ...post.content, text: post.content.text.replace(/\n\nJe krijgt een vast uurloon[^\n]+/, '') } }).join('\n'), /text: de kop noemt een bedrag/);
});

test('someone who asks straight out gets a straight answer', () => {
  const { answers } = posts.find((p) => p.code === 'wa-antwoord-2').content;
  const [question, answer] = Object.entries(answers).find(([q]) => /deur-aan-deur/.test(q));
  assert.match(answer, /^Ja, dat hoort erbij\./, question);
  for (const place of [/woonwijken/, /winkelstraten/, /evenementen/]) assert.match(answer, place);
  assert.match(answer, /klant te worden/);
  // Only that answer may use the plain words; in any other text for a candidate they are refused.
  const post = posts.find((p) => p.code === 'wa-antwoord-2');
  const other = { ...post, content: { ...post.content, answers: { ...answers, 'Waar werk ik?': answer } } };
  assert.match(checkPost(other).join('\n'), /answers\.Waar werk ik\?: woordkeuze/);
  // The page says where that answer can be had before anything is signed.
  const questions = variantContent(roles[0], controlKey).sections.find((s) => s.type === 'faq').items;
  assert.match(questions.find((f) => f.q === 'Waar ga ik werken?').a, /wat voor plekken[^.]*vertellen we je in het eerste gesprek/);
});

test('softer words do not hide what the work is', () => {
  // A reader of the page, a post or a listing knows afterwards where the work is, what it is, how it pays and that people say no.
  const facts = [[/verschillende locaties|naar welke locatie/, 'on location'], [/klant te worden/, 'helping people become a customer'], [/niet iedereen zegt ja|een nee hoort erbij/i, 'people say no'], [/vaste? uurloon/i, 'the fixed wage'], [/provisie/i, 'the commission']];
  const texts = [
    ...roles.flatMap((role) => variantKeys.map((key) => [`${role.slug} ${key}`, JSON.stringify({ ...variantContent(role, key), seo: null, card: null })])),
    ...posts.filter((p) => ['organic_post', 'job_listing', 'profile'].includes(p.kind) || p.code.startsWith('li-bericht')).map((p) => [p.code, p.content.text ?? p.content.description ?? p.content.about]),
  ];
  assert.ok(texts.length >= 10);
  for (const [name, text] of texts) for (const [pattern, what] of facts) assert.match(text, pattern, `${name}: ${what}`);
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
  assert.deepEqual(DEFAULTS, { company: settings['site.company'], apply: settings['site.apply'], index: settings['site.index'] });
});

test('what the team copies from the handout can be sent as it is', () => {
  const text = handout(posts.filter((p) => p.kind !== 'job_listing').map((p) => p.code));
  const blocks = [...text.matchAll(/```text\n([\s\S]*?)\n```/g)].map((m) => m[1]);
  assert.ok(blocks.length > 25, 'every text and link sits in a block of its own');
  // An address is never typed by hand: every link in a block is complete.
  for (const b of blocks.filter((b) => b.includes('/werk'))) assert.match(b, /https:\/\/[a-z.-]+\/werk/, `a link without the address of the site: ${b.slice(0, 80)}`);
  // An instruction for the colleague ("[Zeg erbij ...]") stays outside the answer that is copied.
  const answers = text.slice(text.indexOf('### Vaste antwoorden'), text.indexOf('### Links, klaar om te kopiëren'));
  for (const [, b] of answers.matchAll(/```text\n([\s\S]*?)\n```/g)) assert.doesNotMatch(b, /[\[\]]/, `an answer with square brackets in it: ${b.slice(0, 80)}`);
  assert.match(answers, /Zelf aanvullen: Wil iemand het bedrag weten\? Noem het uurloon dat erbij hoort\./);
  assert.throws(() => handout(['bestaat-niet']), /Onbekende post/);
});
