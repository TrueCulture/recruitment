// Checks the texts themselves and the helpers the agent relies on when it compares local texts with the database.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pathOf, roles, settings, variantContent, variantKeys, variants } from '../content/vacatures.mjs';
import { DEFAULTS } from '../site/lib/render.js';
import { checkPost, checkVariant } from '../scripts/check-content.mjs';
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
  assert.match(withChange((c) => (c.hero.intro = 'Je verdient €300+ per dag.')), /alleen als "mogelijk"/);
  assert.match(withChange((c) => (c.facts[2].value = 'Vast uurloon plus bonus')), /"uurloon"/);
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
  assert.ok(blocks.length > 30, 'every text and link sits in a block of its own');
  // An address is never typed by hand: every link in a block is complete.
  for (const b of blocks.filter((b) => b.includes('/werk'))) assert.match(b, /https:\/\/[a-z.-]+\/werk/, `a link without the address of the site: ${b.slice(0, 80)}`);
  // An instruction for the colleague ("[Zeg erbij ...]") stays outside the answer that is copied.
  const answers = text.slice(text.indexOf('### Vaste antwoorden'), text.indexOf('### Links, klaar om te kopiëren'));
  for (const [, b] of answers.matchAll(/```text\n([\s\S]*?)\n```/g)) assert.doesNotMatch(b, /[\[\]]/, `an answer with square brackets in it: ${b.slice(0, 80)}`);
  assert.match(answers, /Zelf aanvullen: Zeg erbij of er een vast deel is\./);
  assert.throws(() => handout(['bestaat-niet']), /Onbekende post/);
});
