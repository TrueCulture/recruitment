// Checks vacancy texts and posts against the rules that can be checked by a machine: the shape the pages
// need, length limits, and claims the company has not published (see content/feiten.md).
// The critic checks everything else; this only catches what should never reach the critic.
//
//   node scripts/check-content.mjs                      -> checks content/vacatures.mjs and content/posts.mjs
//   node scripts/check-content.mjs variant <file.json>  -> checks one variant's content (e.g. copied from the database)
//   node scripts/check-content.mjs post <file.json>     -> checks one post ({channel, kind, content})
import { readFileSync } from 'node:fs';

const LONGEST = { stad: 'Leeuwarden', provincie: 'Groningen', functie: 'Promotor events en in-store' };
const fillLongest = (text) => String(text).replace(/\{(stad|provincie|functie)\}/g, (_, key) => LONGEST[key]);

/** Amounts the company has published itself. Anything else is an invented number. */
const PUBLISHED_AMOUNTS = ['€300+'];
/** Words for things the company has not published (contract, guaranteed pay, age). */
const UNPUBLISHED = [
  'uurloon', 'basisloon', 'minimumloon', 'gegarandeerd', 'garantie', 'vast contract', 'loondienst', 'zzp', 'freelance',
  'reiskosten', 'marktconform', 'auto van de zaak', 'jong team', 'jonge collega', 'leeftijd', 'bonus',
];
const SECTION_TYPES = new Set(['text', 'list', 'steps', 'faq']);

function strings(value, path = '') {
  if (typeof value === 'string') return [[path, value]];
  if (Array.isArray(value)) return value.flatMap((item, i) => strings(item, `${path}[${i}]`));
  if (value && typeof value === 'object') return Object.entries(value).flatMap(([key, item]) => strings(item, path ? `${path}.${key}` : key));
  return [];
}

/** Rules that hold for every text the agent writes. */
function claims(value, problems) {
  for (const [path, text] of strings(value)) {
    for (const stray of text.match(/\{[^}]*\}/g) ?? []) {
      if (!/^\{(stad|provincie|functie)\}$/.test(stray)) problems.push(`${path}: onbekende invulplek ${stray}`);
    }
    for (const amount of text.match(/€\s?\d[\d.,]*\+?/g) ?? []) {
      if (!PUBLISHED_AMOUNTS.includes(amount.replace(/\s/g, ''))) problems.push(`${path}: bedrag ${amount} staat niet op trueculture.nl`);
      else if (!/mogelijk/i.test(text)) problems.push(`${path}: ${amount} mag alleen als "mogelijk" worden gebracht, niet als belofte`);
    }
    for (const word of UNPUBLISHED) {
      if (text.toLowerCase().includes(word)) problems.push(`${path}: "${word}" gaat over iets dat het bedrijf niet heeft gepubliceerd`);
    }
    if (/\s{2,}|\s$|^\s/.test(text) && !text.includes('\n')) problems.push(`${path}: dubbele of losse spaties`);
  }
}

const tooLong = (problems, path, text, max) => {
  const length = fillLongest(String(text ?? '')).replace(/\*/g, '').length;
  if (!length) problems.push(`${path}: ontbreekt`);
  else if (length > max) problems.push(`${path}: ${length} tekens, maximaal ${max}`);
};

export function checkVariant(content) {
  const problems = [];
  if (!content || typeof content !== 'object') return ['inhoud ontbreekt'];
  tooLong(problems, 'seo.title', content.seo?.title, 65);
  tooLong(problems, 'seo.description', content.seo?.description, 160);
  tooLong(problems, 'card.text', content.card?.text, 140);
  tooLong(problems, 'hero.eyebrow', content.hero?.eyebrow, 50);
  tooLong(problems, 'hero.h1', content.hero?.h1, 40);
  tooLong(problems, 'hero.intro', content.hero?.intro, 280);
  tooLong(problems, 'hero.cta', content.hero?.cta, 28);
  tooLong(problems, 'closing.heading', content.closing?.heading, 40);
  tooLong(problems, 'closing.text', content.closing?.text, 160);
  if (!Array.isArray(content.facts) || content.facts.length < 2 || content.facts.length > 4) problems.push('facts: 2 tot 4 kernpunten nodig');
  for (const [i, fact] of (content.facts ?? []).entries()) if (!fact?.label || !fact?.value) problems.push(`facts[${i}]: label en value nodig`);
  if (!Array.isArray(content.trust) || !content.trust.length) problems.push('trust: ontbreekt');
  if (!Array.isArray(content.sections) || !content.sections.length) problems.push('sections: ontbreekt');
  for (const [i, section] of (content.sections ?? []).entries()) {
    if (!SECTION_TYPES.has(section?.type)) problems.push(`sections[${i}]: onbekend type "${section?.type}"`);
    if (!section?.heading) problems.push(`sections[${i}]: kop ontbreekt`);
    if (section?.type === 'text' && !(section.body?.length > 0)) problems.push(`sections[${i}]: tekst ontbreekt`);
    if ((section?.type === 'list' || section?.type === 'steps' || section?.type === 'faq') && !(section.items?.length > 0)) problems.push(`sections[${i}]: items ontbreken`);
    if (section?.type === 'steps' && section.items?.some((s) => !s.title || !s.text)) problems.push(`sections[${i}]: elke stap heeft een titel en tekst`);
    if (section?.type === 'faq' && section.items?.some((f) => !f.q || !f.a)) problems.push(`sections[${i}]: elke vraag heeft een antwoord`);
  }
  // The pay line must be findable: applicants look for it first.
  if (!(content.facts ?? []).some((f) => /verdien|beloning|salaris/i.test(f?.label ?? ''))) problems.push('facts: een kernpunt over verdienen ontbreekt');
  const visible = strings({ ...content, seo: null, card: null, sections: (content.sections ?? []).filter((s) => s?.type !== 'faq') })
    .reduce((n, [, text]) => n + text.split(/\s+/).filter(Boolean).length, 0);
  if (visible < 250 || visible > 700) problems.push(`lengte: ${visible} woorden zonder de vragen, houd het tussen 250 en 700`);
  claims(content, problems);
  return problems;
}

/** Limits per kind of post. They follow the platform (LinkedIn cuts posts off, Indeed hides odd titles). */
export function checkPost(post) {
  const problems = [];
  const c = post?.content ?? {};
  const key = `${post?.channel}:${post?.kind}`;
  const need = (field, max, min = 1) => {
    const length = String(c[field] ?? '').length;
    if (length < min) problems.push(`${field}: ontbreekt of te kort (${length} tekens, minimaal ${min})`);
    else if (max && length > max) problems.push(`${field}: ${length} tekens, maximaal ${max}`);
  };
  if (post?.kind === 'job_listing') {
    need('title', 60);
    need('location', 60);
    need('description', 4000, 900);
    if (/[!€]|\d|\p{Extended_Pictographic}/u.test(c.title ?? '')) problems.push('title: alleen de functienaam, zonder bedrag, cijfers, uitroeptekens of emoji');
    if (/https?:\/\/|www\.|@|\+31|06[\s-]?\d/.test(c.description ?? '')) problems.push('description: geen links, e-mailadressen of telefoonnummers in de vacaturetekst');
  } else if (post?.kind === 'organic_post') {
    need('text', 1500, 300);
    need('first_comment', 400);
    if (/https?:\/\/|www\./.test(c.text ?? '')) problems.push('text: de link hoort in de eerste reactie, niet in de post');
    if (!/\/werk(\/|\?|$)/.test(c.link_path ?? '')) problems.push('link_path: verwijst niet naar een vacaturepagina');
    if (!String(c.link_path ?? '').includes(`utm_content=${post.code}`)) problems.push('link_path: de code van de post ontbreekt in utm_content, dan is het resultaat niet te meten');
    const hook = String(c.text ?? '').split('\n')[0];
    if (hook.length > 140) problems.push(`text: de eerste regel is ${hook.length} tekens; boven de 140 valt hij weg achter "meer weergeven"`);
    if ((String(c.text ?? '').match(/#/g) ?? []).length > 4) problems.push('text: maximaal 4 hashtags');
  } else if (post?.kind === 'profile') {
    need('tagline', 120);
    need('about', 2000, 300);
  } else if (post?.kind === 'message_template') {
    need('text', post.channel === 'linkedin_personal' && c.type === 'connection_note' ? 300 : 900, 80);
    need('when_to_use', 300);
  } else {
    problems.push(`onbekende soort: ${key}`);
  }
  claims(c, problems);
  return problems;
}

async function main() {
  const [mode, file] = process.argv.slice(2);
  const failures = [];
  const report = (name, problems) => {
    if (problems.length) failures.push(name);
    console.log(`${problems.length ? 'FOUT' : 'ok  '} ${name}${problems.map((p) => `\n       - ${p}`).join('')}`);
  };
  if (mode === 'variant') report(file, checkVariant(JSON.parse(readFileSync(file, 'utf8'))));
  else if (mode === 'post') report(file, checkPost(JSON.parse(readFileSync(file, 'utf8'))));
  else {
    const { roles, variantContent, variantKeys } = await import('../content/vacatures.mjs');
    for (const role of roles) for (const key of variantKeys) report(`variant ${role.slug} ${key}`, checkVariant(variantContent(role, key)));
    const { posts } = await import('../content/posts.mjs').catch(() => ({ posts: [] }));
    for (const post of posts) report(`post ${post.code}`, checkPost(post));
  }
  if (failures.length) {
    console.error(`\n${failures.length} onderdeel(en) voldoen niet.`);
    process.exit(1);
  }
}

if (import.meta.url === `file://${process.argv[1]}`) await main();
