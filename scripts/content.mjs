// Turns the working copy of the texts (content/vacatures.mjs, content/posts.mjs) into what the other parts need.
//
//   node scripts/content.mjs fixture               tests/fixture.json: the site's content for local runs and tests
//   node scripts/content.mjs hashes [som]          the content hash of every variant, post and site setting, to compare with the database (som: one line)
//   node scripts/content.mjs links [code...]       the short address of every link of a post, and the page it opens
//   node scripts/content.mjs handout [code[@date]...]
//                                                  content/klaar-om-te-plaatsen.md: the approved texts for the team, ready to copy
//   node scripts/content.mjs sql                   db/003_seed.sql: first load of the database, everything as concept
//   node scripts/content.mjs structure-sql         statements for the roles, the pages (as concept) and the experiment
//   node scripts/content.mjs settings-sql          statements that put the texts of the overview, footer and links in the database
//   node scripts/content.mjs links-sql [deel]      statement that adds the short addresses (post-sql and settings-sql include it);
//                                                  with "deel" also the ones that put the line "Ken je iemand ..." on every page
//   node scripts/content.mjs variant-sql B         statements that put variant B (of every role) in the database
//   node scripts/content.mjs post-sql [code...]    statements that put posts in the database
//   node scripts/content.mjs packet review/ronde-1 [B] [post-code...]
//                                                  what the critic has to judge, in one readable file (default: everything)
//   node scripts/content.mjs review-sql review/ronde-1/oordeel.json
//                                                  statements that record a critic round in the database
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { experiment, goals, hypothesisOf, needs, pathOf, regions, regionsOf, roles, settings, siteUrl, variantContent, variantKeys, variants } from '../content/vacatures.mjs';
import { posts } from '../content/posts.mjs';
import { contentHash } from './pgjson.mjs';
import { SHARE, measureNotice } from '../site/lib/render.js';

const root = new URL('..', import.meta.url).pathname;

/** A stable id from a name, so the local copy and the database use the same ids. */
function stableId(name) {
  const h = createHash('md5').update(name).digest('hex');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-8${h.slice(17, 20)}-${h.slice(20, 32)}`;
}
export const variantId = (roleSlug, key) => stableId(`tc-variant:${roleSlug}:${key}`);
export const postId = (code) => stableId(`tc-post:${code}`);
const isControl = (key) => Boolean(variants[key].control);

const slugOf = (name) => name.split(',')[0].toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/**
 * Short addresses, so that a message does not carry a long link with campaign codes: /<code> opens the page behind
 * a post, /<code>-<name> its other links, /<region> the page of a region and /deel-<region> the same page, forwarded by
 * a visitor. The site reads them from 'site.links'.
 */
export function shortLinks() {
  const links = Object.fromEntries(regions.map((c) => [c.slug, `/werk/${roles[0].landing_prefix}-${c.slug}`]));
  const add = (code, path) => {
    if (links[code] && links[code] !== path) throw new Error(`Korte link ${code} wijst naar twee adressen`);
    links[code] = path;
  };
  for (const { code, content } of posts) {
    if (content.link_path) add(code, content.link_path);
    for (const [name, path] of Object.entries(content.links ?? {})) if (path !== content.link_path) add(`${code}-${slugOf(name)}`, path);
  }
  // Under every vacancy page a visitor can forward it. The code in the link shows how many people come in that way.
  for (const c of regions) add(`deel-${c.slug}`, `/werk/${roles[0].landing_prefix}-${c.slug}?utm_source=whatsapp&utm_medium=doorgestuurd&utm_content=deelknop`);
  // A page for a search phrase is forwarded as itself, with the same codes.
  for (const r of roles.slice(1)) for (const c of regionsOf(r)) add(`deel-${r.landing_prefix}-${c.slug}`, `/werk/${r.landing_prefix}-${c.slug}?utm_source=whatsapp&utm_medium=doorgestuurd&utm_content=deelknop`);
  return links;
}

/** The address to copy for a path that a post links to. */
export function publicLink(path) {
  const code = Object.entries(shortLinks()).find(([, target]) => target === path)?.[0];
  return `${siteUrl}${code ? `/${code}` : path}`;
}

export function buildSite({ status = 'live' } = {}) {
  const now = '2026-12-26T12:00:00.000Z';
  return {
    settings: { ...settings, 'site.links': shortLinks() },
    roles: roles.map((r) => ({ slug: r.slug, name: r.name, job_title: r.job_title, apply_slug: r.apply_slug, employment_types: ['PART_TIME', 'FULL_TIME'], sort_order: r.sort_order })),
    landings: roles.flatMap((r) =>
      regionsOf(r).map((c, i) => ({
        slug: `${r.landing_prefix}-${c.slug}`,
        role_slug: r.slug,
        city: c.city,
        region: c.region,
        status,
        indexable: c.indexable,
        in_feed: c.indexable && r.feed !== false,
        sort_order: i + 1,
        published_at: now,
        updated_at: now,
      })),
    ),
    variants: roles.flatMap((r) =>
      variantKeys.map((key) => ({ id: variantId(r.slug, key), role_slug: r.slug, key, is_control: isControl(key), weight: 1, status, content: variantContent(r, key) })),
    ),
  };
}

const q = (text) => (text == null ? 'null' : `'${String(text).replace(/'/g, "''")}'`);
const j = (value) => `$j$${JSON.stringify(value)}$j$::jsonb`;

/**
 * Statements that put one variant key in the database, for every role. The control is written in full;
 * every other variant is written as the control plus its changes, which keeps the statement short and
 * makes it impossible to change more than the hypothesis says. Only concepts are overwritten.
 */
export function variantSql(key) {
  const control = variantKeys.find(isControl);
  return roles.map((r) => {
    const head = `insert into recruitment.variants (id, role_slug, key, experiment_id, hypothesis, content, is_control)`;
    const meta = `${q(variantId(r.slug, key))}, ${q(r.slug)}, ${q(key)}, (select id from recruitment.experiments where slug = ${q(variants[key].experiment)}), ${q(hypothesisOf(key))}`;
    const tail = `on conflict (role_slug, key) do update set content = excluded.content, hypothesis = excluded.hypothesis where recruitment.variants.status = 'concept';`;
    const changes = Object.entries(variants[key].changes(r));
    if (!changes.length) return `${head}\nvalues (${meta}, ${j(variantContent(r, key))}, ${isControl(key)})\n${tail}`;
    const content = changes.reduce((sql, [place, value]) => `jsonb_set(${sql}, ${q(`{${pathOf(place).join(',')}}`)}, ${j(value)})`, 'c.content');
    return `${head}\nselect ${meta}, ${content}, ${isControl(key)}\nfrom recruitment.variants c where c.role_slug = ${q(r.slug)} and c.key = ${q(control)}\n${tail}`;
  });
}

export function postSql(codes = []) {
  return posts
    .filter((p) => !codes.length || codes.includes(p.code))
    .map(
      (p) => `insert into recruitment.posts (id, code, channel, kind, role_slug, landing_slug, content)
values (${q(postId(p.code))}, ${q(p.code)}, ${q(p.channel)}, ${q(p.kind)}, ${q(p.role_slug)}, ${q(p.landing_slug)}, ${j(p.content)})
on conflict (code) do update set content = excluded.content where recruitment.posts.status = 'concept';`,
    );
}

/** Every link of a post as the address to copy, with the page it opens: nobody types an address by hand. */
export function postLinks(codes = []) {
  const out = [];
  for (const p of posts.filter((x) => !codes.length || codes.includes(x.code))) {
    const links = p.content.links ?? (p.content.link_path ? { Link: p.content.link_path } : {});
    if (!Object.keys(links).length) continue;
    out.push(`${p.code}`);
    for (const [name, path] of Object.entries(links)) out.push(`  ${name}: ${publicLink(path)}   (opent ${path})`);
  }
  return out;
}

/** Approved texts mention the fixed answers and the message to pass on by name, and cannot change any more: a new version takes over
 *  the name, but never inside an address. The same goes for the weekly mail, which used to be called "Vragen van kandidaten". */
const newest = (family) => posts.find((p) => p.code.startsWith(family) && /^\d+$/.test(p.code.slice(family.length))).code;
export const REPLY_CODE = newest('wa-antwoord-');
export const SHARE_CODE = newest('wa-doorsturen-');
export const nowCalled = (text) => text.replace(/\bwa-antwoord-\d+(?!-?\w)/g, REPLY_CODE)
  .replace(/(?<![/=])\bwa-doorsturen-\d+(?!-?\w)/g, SHARE_CODE)
  .replace(/(?:de |wekelijkse )*mail ["']Vragen van kandidaten["']/g, (found) => (found.startsWith('de ') ? 'de weekmail' : 'weekmail'));

/** What a colleague answers under a post: as public as the post itself, so nothing here is left to improvise. */
export const UNDER_POST =
  'Antwoord je onder de post op een vraag, zet er dan geen link bij: de link staat al in de eerste reactie. Vraagt iemand op wat voor plekken je werkt, antwoord dan meteen en eerlijk met het vaste antwoord op "Waar werk ik?" uit ' + REPLY_CODE + '. Vraagt iemand waar je nog meer komt, gebruik dan het antwoord op "Waar werk ik nog meer?". Vraagt iemand of het uurloon in die €320 zit, gebruik dan het antwoord op "Zit mijn uurloon in die €320?". Reken onder de post niets uit: dat doe je in een appje of aan de telefoon. Vraagt iemand hoe vaak je €300+ haalt, schrijf dan: "Dat verschilt per persoon. In het begin moet je het nog leren, later lukt het vaker. Beloven kunnen we het je niet: het hangt af van je resultaat." Vraagt iemand vanaf welke leeftijd het kan, schrijf dan: "In principe vanaf 16 jaar. Jonger mag je volgens de wet maar beperkt werken. Tot je 18 bent, gelden er extra regels, vooral voor werktijden."';

/** Where the notifications of a job board go. The agent counts the applications from those mails, so without them it is blind. */
export const JOB_MAIL = {
  indeed: 'Vul bij de meldingen info@trueculture.nl in en vink aan dat je bij elke sollicitatie een losse e-mail krijgt. Anders stuurt Indeed na de eerste paar alleen nog één overzicht per dag. Uit die mails telt de agent hoeveel mensen solliciteren.',
  linkedin_job: 'Solliciteren mensen via LinkedIn zelf, vul dan info@trueculture.nl in als adres voor de meldingen. Kan dat niet, schrijf dan in een antwoord op de weekmail hoeveel mensen er via LinkedIn solliciteerden.',
};

/** What only the company knows. Two numbers, once a week: applications by the form, Indeed and LinkedIn are counted in the mailbox. */
export const WEEK_NUMBERS =
  'Hoeveel mensen appten of belden er, en hoeveel mensen namen jullie in totaal aan? Een schatting is genoeg, bijvoorbeeld "5 appten of belden, 1 aangenomen". Weet je waar ze de vacature zagen? Zet dat erbij. Kregen jullie een vraag die nog niet op de vacaturepagina staat? Schrijf die erbij, met wat jullie zeiden. Zet er geen namen of telefoonnummers in.';

/** What has to be there before the LinkedIn page can be made. On its card, so it disappears from the team page once the page exists. */
export const PAGE_MAKER = 'Maak de pagina vanaf een LinkedIn-profiel op je eigen naam. Een profiel op de naam van het bedrijf mag niet van LinkedIn, en twee profielen ook niet. Zet True Culture Marketing in je profiel bij je werk. Heb je nog geen profiel? Maak het dan nu aan en voeg een paar bekenden toe. LinkedIn laat een nieuw profiel soms een week wachten: dan schuift de rest van de planning mee.';

const block = (text) => ['```text', text, '```'];
const asSentence = (line) => (/[.?!]$/.test(line) ? line : `${line}.`);
/** What a screen reader says about the image: the headline runs over two lines but is one sentence. */
export const altText = (visual) => [`${visual.headline} ${visual.accent}`, visual.sub, visual.footer, visual.tag].map(asSentence).join(' ');
/** Texts that belong to a message besides the message itself. Each has its own "Wanneer" if when_to_use_<field> exists. */
const EXTRA_MESSAGES = {
  text_na_reactie: 'Bericht na een reactie op een post',
  opening_als_iemand_zelf_vroeg: 'Andere openingszin, als iemand zelf om informatie vroeg',
  opening_na_een_belafspraak: 'Andere eerste alinea, na een belafspraak met iemand die nog niet had gesolliciteerd',
  bericht_na_een_leeftijd: 'Bericht na een leeftijd',
  zin_bij_16_of_17: 'Extra zin onder het uurloon, als iemand 16 of 17 is',
  bericht_bij_een_tijd: 'Bericht als iemand zegt wanneer je kunt bellen',
  bericht_als_die_tijd_niet_lukt: 'Bericht als die tijd niet lukt',
  bericht_na_doorgestuurde_sollicitatie: 'Bericht voor wie via WhatsApp solliciteert',
  bericht_als_iemand_wil_solliciteren: 'Bericht als iemand wil solliciteren, maar zijn gegevens er niet bij zet',
  bericht_sollicitatie_niet_gevonden: 'Bericht als iemand op de website solliciteerde, maar je niets vindt',
  voicemail: 'Voicemail: spreek dit in',
};
/** Where one of the fixed answers goes. The message is cut there: a colleague pastes three blocks, and never edits one. */
export const ANSWER_SPOT = '[antwoord op de vraag: zie de vaste antwoorden]';
/** Where a colleague opens an image or the poster on a telephone. The repository is public, and this is its main branch. */
export const fileLink = (name) => `https://raw.githubusercontent.com/TrueCulture/recruitment/claude/laughing-noether-060xnj/content/beelden/${name}`;
/** What the LinkedIn page needs besides its text: made by scripts/visuals.mjs. */
export const PAGE_IMAGES = [['Logo', 'li-logo.png'], ['Omslag', 'li-omslag.png']];
export const dutchDate = (date) => new Date(`${date}T12:00:00Z`).toLocaleDateString('nl-NL', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const CHANNELS = { linkedin_page: 'LinkedIn-bedrijfspagina', linkedin_personal: 'LinkedIn, vanaf je eigen profiel', linkedin_job: 'LinkedIn-vacature', indeed: 'Indeed', whatsapp: 'WhatsApp', facebook: 'Facebook, vanaf je eigen profiel', other: 'Op papier' };

/**
 * The texts a colleague places or sends by hand, in one file: every text in a block that copies exactly,
 * every link in full. Give the codes that are approved (status ready), optionally with the planned date.
 * An instruction between square brackets never sits inside a block: what is copied can be sent as it is.
 */
export function handout(selection = []) {
  const wanted = selection.map((entry) => entry.split('@'));
  const unknown = wanted.filter(([code]) => !posts.some((p) => p.code === code));
  if (unknown.length) throw new Error(`Onbekende post: ${unknown.map(([code]) => code).join(', ')}`);
  const chosen = wanted.length ? wanted.map(([code, date]) => [posts.find((p) => p.code === code), date]) : posts.map((p) => [p, undefined]);
  const out = [
    '# Klaar om te plaatsen',
    '',
    'De teksten hieronder zijn goedgekeurd door de criticus. Plaats of verstuur ze precies zoals ze er staan:',
    'kopieer een blok in zijn geheel en typ een adres nooit over. Wil je iets veranderen, geef het door aan de',
    'recruitment agent: een gewijzigde tekst gaat eerst opnieuw langs de criticus.',
    '',
    'Staat er iets tussen [vierkante haken], dan vul je dat zelf in. Staan er nog haken in je bericht, dan is het niet af.',
    '',
    'Plak dit adres één keer in de browser die je altijd gebruikt, op je telefoon en op je computer. Dan tellen je eigen bezoeken',
    'aan de vacaturepagina\'s, bijvoorbeeld om een link te testen, niet mee in de cijfers. Open je een link in de app van Facebook,',
    'Instagram of LinkedIn, dan kan je bezoek wel meetellen:',
    ...block(`${settings['site.address'].url}/werk/niet-meten`),
    '',
  ];
  for (const [post, date] of chosen) {
    const c = post.content;
    out.push('---', '', `## ${post.code}`, '', `Waar: ${CHANNELS[post.channel] ?? post.channel}${date ? `   Wanneer: ${dutchDate(date)}` : ''}`, '');
    if (post.kind === 'profile') {
      out.push(PAGE_MAKER, '', 'Naam', ...block(c.name), '', 'Slogan', ...block(c.tagline), '', 'Over ons', ...block(c.about), '');
      for (const [name, file] of PAGE_IMAGES) out.push(`${name}: open dit adres en bewaar het beeld`, ...block(fileLink(file)), '');
      out.push(`Branche: ${c.industry}`, '', `Specialismen: ${c.specialties.join(', ')}`, '', `Knop "${c.button}", met dit adres`, ...block(publicLink(c.link_path)), '');
    } else if (c.type === 'poster') {
      out.push('Printen: open dit bestand', ...block(fileLink(`${post.code}.pdf`)), '', `Wanneer: ${c.when_to_use}`, '');
    } else if (c.type === 'status') {
      out.push('Beeld: open dit adres en bewaar het beeld', ...block(fileLink(`${post.code}.png`)), '', 'Tekst erbij', ...block(c.text.replace('[link]', publicLink(c.link_path))), '', `Wanneer: ${c.when_to_use}`, '');
      // Another channel gets its own link, otherwise nobody can tell which of the two works.
      for (const [name, path] of Object.entries(c.links ?? {}).filter(([, path]) => path !== c.link_path)) out.push(name, ...block(publicLink(path)), '');
    } else if (c.type === 'group') {
      out.push('Tekst van de post', ...block(c.text.replace('[link]', publicLink(c.link_path))), '', 'Beeld: open dit adres en bewaar het beeld', ...block(fileLink(`${post.code}.png`)), '', `Wanneer: ${c.when_to_use}`, '');
    } else if (post.kind === 'organic_post') {
      out.push('Tekst van de post', ...block(c.text), '');
      out.push('Beeld: open dit adres en bewaar het beeld', ...block(fileLink(`${post.code}.png`)), '', 'Beschrijving van het beeld (LinkedIn noemt dit alt-tekst)', ...block(altText(c.visual)), '');
      out.push('Eerste reactie, direct na het plaatsen', ...block(c.first_comment.replace('[link]', publicLink(c.link_path))), '');
      out.push(UNDER_POST, '');
    } else if (post.kind === 'message_template') {
      const text = (value) => block(c.link_path && !c.links ? value.replace('[link]', publicLink(c.link_path)) : value);
      const [begin, end] = c.text.split(ANSWER_SPOT).map((part) => part.trim());
      if (end) out.push('Begin van je bericht', ...text(begin), '', 'Plak hieronder het vaste antwoord op de vraag, met een witregel ervoor en erna. Je mag de drie stukken ook als drie appjes na elkaar sturen. De antwoorden staan verderop.', '', 'Slot van je bericht', ...text(end), '');
      else out.push('Bericht', ...text(c.text), '');
      if (c.when_to_use) out.push(`Wanneer: ${c.when_to_use}`, '');
      for (const [field, label] of Object.entries(EXTRA_MESSAGES)) {
        if (c[field]) out.push(label, ...text(c[field]), '');
        if (c[`when_to_use_${field.replace('text_', '')}`]) out.push(`Wanneer: ${c[`when_to_use_${field.replace('text_', '')}`]}`, '');
        if (c[`let_op_${field}`]) out.push(`Let op: ${c[`let_op_${field}`]}`, '');
      }
      if (c.answers) {
        out.push('### Vaste antwoorden', '');
        for (const [question, answer] of Object.entries(c.answers)) {
          // "[Zeg erbij ...]" is for the colleague: it goes under the block, not in it.
          const notes = [...answer.matchAll(/\[([^\]]+)\]/g)].map((m) => m[1]);
          const spoken = answer.replace(/\s*\[[^\]]+\]/g, '').trim();
          if (!spoken) out.push(`**${question}**: ${notes.join(' ')}`, '');
          else out.push(`**${question}**`, ...block(spoken), ...notes.map((note) => `Let op: ${note}`), '');
        }
      }
      if (c.links) {
        out.push('### Links, klaar om te kopiëren', '');
        for (const [name, path] of Object.entries(c.links)) out.push(name, ...block(publicLink(path)), '');
      }
    } else if (post.kind === 'job_listing') {
      if (c.when_to_use) out.push(`**Eerst regelen, voordat je iets plaatst:** ${c.when_to_use}`, '');
      out.push('Titel', ...block(c.title), '', `Plaats: ${c.location}`, '', `Dienstverband: ${c.job_type}`, '');
      if (c.workplace) out.push(`Werkplek: ${c.workplace}`, '');
      out.push(`Loon: ${c.pay_field}`, '', 'Tekst van de vacature', ...block(c.description), '', `Zo solliciteren mensen: ${c.apply_method}`, '', JOB_MAIL[post.channel], '');
      if (c.link_path) out.push('Link naar de vacature', ...block(publicLink(c.link_path)), '');
      if (c.solliciteren_via_linkedin) out.push('Andere alinea onder "Solliciteren", als mensen via LinkedIn zelf solliciteren', ...block(c.solliciteren_via_linkedin), '', `Wanneer: ${c.when_to_use_solliciteren_via_linkedin}`, '');
    } else throw new Error(`Onbekende soort: ${post.kind}`);
    if (c.posting_notes) out.push(`Aanwijzingen: ${c.posting_notes}`, '');
  }
  return nowCalled(out.join('\n'));
}

/**
 * Adds the short addresses and never takes one away: an old message or poster must keep opening its page. An address that
 * starts with "deel-" also puts a line on every live page, so it only goes along when asked for ("links-sql deel"), after
 * the critic: a new post must not switch that line on.
 */
export const linksSql = ({ share = false } = {}) => {
  const links = Object.fromEntries(Object.entries(shortLinks()).filter(([code]) => share || !code.startsWith('deel-')));
  return `insert into recruitment.settings (key, value) values ('site.links', ${j(links)}) on conflict (key) do update set value = recruitment.settings.value || excluded.value, updated_at = now();`;
};

/** The texts of the overview page, the footer, the links and the address of the site. */
export const settingsSql = () => [
  ...Object.entries(settings).map(([key, value]) => `insert into recruitment.settings (key, value) values (${q(key)}, ${j(value)}) on conflict (key) do update set value = excluded.value, updated_at = now();`),
  linksSql(),
];

/** The roles, their pages (as concept: a page goes live by hand, after its text) and the experiment. */
export const structureSql = () => [
  ...roles.map(
    (r) =>
      `insert into recruitment.roles (slug, name, job_title, apply_slug, sort_order) values (${q(r.slug)}, ${q(r.name)}, ${q(r.job_title)}, ${q(r.apply_slug)}, ${r.sort_order}) on conflict (slug) do update set name = excluded.name, job_title = excluded.job_title, apply_slug = excluded.apply_slug, sort_order = excluded.sort_order;`,
  ),
  `insert into recruitment.experiments (slug, name, hypothesis, metric) values (${q(experiment.slug)}, ${q(experiment.name)}, ${q(experiment.hypothesis)}, ${q(experiment.metric)}) on conflict (slug) do nothing;`,
  ...roles.flatMap((r) =>
    regionsOf(r).map(
      (c, i) =>
        `insert into recruitment.landings (slug, role_slug, city, region, indexable, in_feed, sort_order) values (${q(`${r.landing_prefix}-${c.slug}`)}, ${q(r.slug)}, ${q(c.city)}, ${q(c.region)}, ${c.indexable}, ${c.indexable && r.feed !== false}, ${i + 1}) on conflict (slug) do nothing;`,
    ),
  ),
];

export function seedSql() {
  const lines = ['-- First load of the recruitment data layer. Generated by scripts/content.mjs from content/.', '-- Safe to run again: existing rows are kept, concept texts are refreshed.', ''];
  lines.push(...settingsSql(), ...structureSql());
  // The control first: the other variants are derived from it.
  for (const key of [...variantKeys].sort((a, b) => Number(isControl(b)) - Number(isControl(a)))) lines.push(...variantSql(key));
  lines.push(...postSql());
  for (const g of goals) {
    lines.push(
      `insert into recruitment.goals (key, description, metric, target, period, note) values (${q(g.key)}, ${q(g.description)}, ${q(g.metric)}, ${g.target}, ${q(g.period)}, ${q(g.note)}) on conflict (key) do nothing;`,
    );
  }
  for (const n of needs) {
    lines.push(`insert into recruitment.needs (key, description, why) values (${q(n.key)}, ${q(n.description)}, ${q(n.why)}) on conflict (key) do nothing;`);
  }
  return lines.join('\n') + '\n';
}

/** Every item the critic judges, with the name the review file uses for it and the hash of its exact text. */
export function items() {
  return [
    ...roles.flatMap((r) => variantKeys.map((key) => ({ item: `variant:${r.slug}:${key}`, type: 'variant', id: variantId(r.slug, key), hash: contentHash(variantContent(r, key)), role: r, key }))),
    ...posts.map((p) => ({ item: `post:${p.code}`, type: 'post', id: postId(p.code), hash: contentHash(p.content), post: p })),
  ];
}

const fillFor = (text, r, city) => JSON.parse(JSON.stringify(text).replaceAll('{stad}', city.city).replaceAll('{provincie}', city.region).replaceAll('{functie}', r.job_title));

function pageAsText(content) {
  const out = [
    `Titel in Google: ${content.seo.title}`,
    `Omschrijving in Google: ${content.seo.description}`,
    `Tekst op de tegel van de regio, op de overzichtspagina: ${content.card.text}`,
    '',
    `[boven de kop] ${content.hero.eyebrow}`,
    `[kop] ${content.hero.h1}`,
    `[intro] ${content.hero.intro}`,
    `[knop] ${content.hero.cta}`,
    `[onder de knop] ${content.hero.cta_note}`,
    `[daaronder twee even grote knoppen naast elkaar] ${content.hero.whatsapp} (WhatsApp) | ${content.hero.call} (op een groot scherm met het nummer erbij)`,
    `[vinkjes] ${content.trust.join(' | ')}`,
    `[kernpunten] ${content.facts.map((f) => `${f.label}: ${f.value}`).join(' | ')}`,
  ];
  for (const s of content.sections) {
    // The first of a row of lists carries the heading of the whole block.
    if (s.type === 'list' && content.sections[content.sections.indexOf(s) - 1]?.type !== 'list') {
      out.push('', `[boven de lijsten, klein] ${content.lists_kicker}   [kop boven de lijsten] ${content.lists_heading}`);
    }
    out.push('', `## ${s.heading}${s.kicker ? `   (kopje erboven: ${s.kicker})` : ''}`);
    if (s.type === 'text') out.push(...(s.style === 'box' ? ['(opvallend blok met een gele rand)'] : []), ...s.body);
    if (s.type === 'list') out.push(...s.items.map((i) => `- ${i}`));
    if (s.type === 'steps') out.push(...s.items.map((i, n) => `${n + 1}. ${i.title}: ${i.text}`));
    if (s.type === 'faq') out.push(...s.items.map((i) => `V: ${i.q}\nA: ${i.a}`), ...(s.note ? [`[onder de vragen] ${s.note}`] : []));
  }
  out.push('', `[slotblok] ${content.closing.heading} ${content.closing.text}`);
  return out.join('\n');
}

/**
 * One file with everything the critic has to judge this round. Without a selection that is every text;
 * with one (a variant letter, a post code or a full item name) only those, so a weekly run can hand over
 * just what is new. A challenger is always shown next to the control it is compared with.
 */
export function packet(selection = []) {
  const all = items();
  const control = variantKeys.find(isControl);
  const wanted = (entry) =>
    !selection.length || selection.includes(entry.item) || (entry.type === 'variant' ? selection.includes(entry.key) : selection.includes(entry.post.code));
  const unknown = selection.filter((name) => !all.some((entry) => entry.item === name || entry.key === name || entry.post?.code === name));
  if (unknown.length) throw new Error(`Onbekend onderdeel: ${unknown.join(', ')}`);
  const out = [
    '# Beoordelingspakket',
    '',
    'Elk onderdeel heeft een naam (`item`) en een `content_hash`. Neem beide letterlijk over in je oordeel.',
    'De vacaturepagina\'s staan hier met Groningen ingevuld; op de site wordt de regio per pagina ingevuld:',
    'Groningen, Friesland, Drenthe, of Noord-Nederland (de pagina waar alle posts en berichten naar verwijzen).',
    '',
    `Experiment: ${experiment.name}`,
    `Hypothese: ${experiment.hypothesis}`,
    `Maat: aandeel bezoekers dat contact zoekt: klikt op een sollicitatieknop, op appen of op bellen (alle drie tellen even zwaar).`,
    '',
    '## Overzichtspagina /werk (geen eigen item; meld problemen bij de vacaturepagina\'s)',
    `Titel in Google: ${settings['site.index'].seo.title}`,
    `Omschrijving in Google: ${settings['site.index'].seo.description}`,
    `[boven de kop] ${settings['site.index'].eyebrow}`,
    `[kop] ${settings['site.index'].h1}`,
    `[intro] ${settings['site.index'].intro}`,
    `[link onder de intro, naar het blok onderaan] ${settings['site.index'].jump}`,
    '[daaronder] een tegel per regio: de naam (Groningen, Friesland, Drenthe) met daaronder de tekst van de tegel; de hele tegel is de link',
    `[blok onder de tegels] ${settings['site.index'].apply_heading} ${settings['site.index'].apply_text}`,
    `[knop] ${settings['site.index'].cta}   [direct onder de knop] ${settings['site.index'].cta_note}   [daaronder twee even grote knoppen] ${settings['site.index'].whatsapp} | ${settings['site.index'].call}   [rechtsboven] dezelfde twee, op een telefoon als rond pictogram`,
    '',
    '## Voettekst op elke pagina (geen eigen item; meld problemen bij de vacaturepagina\'s)',
    `[kolom 1] ${settings['site.company'].name}: ${settings['site.company'].tagline}`,
    '[kolom 3] Alle vacatures / Website van True Culture / Privacyverklaring',
    // The form on the page has been open since 29 December 2026 (setting 'site.form'), so this is the text visitors read.
    measureNotice(settings['site.company'], true),
    '',
    '## Vaste teksten van de site (staan in site/lib/render.js, niet in de hash; meld problemen bij de vacaturepagina\'s)',
    '[bovenbalk] gele knop: bij "form" "Solliciteer", bij "app" "App ons"   [kruimelpad] Vacatures / functie / regio',
    '[regel boven "Goed om te weten"] Veelgestelde vragen',
    '[eerste scherm, volgorde op een telefoon] de grote gele knop, direct daaronder de regel die erbij hoort, daaronder twee even grote knoppen voor de andere twee manieren om contact op te nemen',
    '[lead_contact] welke knop de grote gele is: "form" = het sollicitatieformulier (daaronder appen en bellen), "app" = WhatsApp (daaronder "Solliciteer" en bellen). Zo ook halverwege de pagina, in het slotblok en in de plakbalk',
    '[formulier, opent op de pagina zelf achter elke knop "Solliciteer"] Solliciteer als promotor. Laat je naam en nummer achter, dan bellen we je binnen 24 uur. Een cv is niet nodig.   [velden] Je naam | Je telefoonnummer | Je woonplaats (mag je overslaan) | Dagen per week (mag je overslaan)   [knop] Verstuur mijn sollicitatie   [daaronder] Liever eerst appen? App ons. We gebruiken je gegevens alleen voor je sollicitatie. Lees onze privacyverklaring.   [na het versturen] Gelukt! Je sollicitatie is verstuurd. We bellen je binnen 24 uur, ook in het weekend. Houd je telefoon dus bij de hand.',
    '[plakbalk onderaan op een telefoon] bij "form": knop "Solliciteer" en twee ronde pictogrammen, WhatsApp (voorgelezen als "App ons via WhatsApp") en telefoon ("Bel ons: +31 6 42787443"). Bij "app": knop "App ons", knop "Solliciteer" en het pictogram van de telefoon',
    `[vooringevuld WhatsApp-bericht] ${settings['site.apply'].whatsapp_text} / ${settings['site.index'].whatsapp_text}`,
    '[slotblok, onder de drie knoppen, alleen als site.links een adres deel-<regio> heeft] Ken je iemand die dit leuk vindt? [link met het pictogram van WhatsApp] Stuur het door via WhatsApp   [bericht dat dan klaarstaat] Is dit iets voor jou? Promotor bij True Culture in Groningen, als bijbaan of fulltime: https://werk.trueculture.nl/deel-groningen',
    `[voorbeeld bij een gedeelde link, op elke pagina gelijk] op het beeld: ${SHARE.headline} ${SHARE.accent}. ${SHARE.sub}   [zin onder het beeld] ${SHARE.about}`,
    '[pagina bestaat niet] Deze pagina bestaat niet. De vacature die je zoekt is er niet (meer). Bekijk de vacatures die nu openstaan.',
    '[geen vacatures] Er staan op dit moment geen vacatures open. Kijk binnenkort nog eens.',
    '',
  ];
  for (const r of roles) {
    const entryOf = (key) => all.find((i) => i.type === 'variant' && i.role === r && i.key === key);
    const chosen = variantKeys.filter((key) => wanted(entryOf(key)));
    if (chosen.length && !chosen.includes(control)) {
      out.push('---', '', `# Ter vergelijking, geen item en niet beoordelen: variant ${control} van ${r.name} (de controle)`, '', pageAsText(fillFor(variantContent(r, control), r, regions[0])), '');
    }
    for (const key of chosen) {
      const entry = entryOf(key);
      out.push('---', '', `# item: ${entry.item}`, `content_hash: ${entry.hash}`, `Hypothese van deze variant: ${hypothesisOf(key)}`, '');
      if (key === control) out.push(pageAsText(fillFor(variantContent(r, key), r, regions[0])), '');
      else {
        out.push(`Gelijk aan variant ${control} van deze functie, behalve:`);
        for (const [place, value] of Object.entries(variants[key].changes(r))) out.push(`- ${place}: ${JSON.stringify(fillFor(value, r, regions[0]))}`);
        out.push('');
      }
    }
  }
  for (const entry of all.filter((i) => i.type === 'post' && wanted(i))) {
    const p = entry.post;
    out.push('---', '', `# item: ${entry.item}`, `content_hash: ${entry.hash}`, `Kanaal: ${p.channel}   Soort: ${p.kind}${p.landing_slug ? `   Hoort bij pagina: /werk/${p.landing_slug}` : ''}`, '');
    for (const [field, value] of Object.entries(p.content)) {
      out.push(typeof value === 'string' && value.includes('\n') ? `**${field}**\n\n${value}\n` : `**${field}**: ${typeof value === 'string' ? value : JSON.stringify(value)}`);
    }
    out.push('');
  }
  return out.join('\n');
}

const short = (text, max) => {
  const clean = String(text ?? '').replace(/\s+/g, ' ').trim();
  return clean.length > max ? `${clean.slice(0, max - 1)}…` : clean;
};

/**
 * Statements that record one critic round. The file is the critic's own output; the hash it names must be
 * a hash this working copy has produced, otherwise the round judged something else than what we have.
 * The database keeps the verdict and the main findings; the full text stays in the review file.
 */
export function reviewSql(file) {
  const review = JSON.parse(readFileSync(file, 'utf8'));
  const known = Object.fromEntries(items().map((i) => [i.item, i]));
  const rows = review.items.map((r) => {
    const entry = known[r.item];
    if (!entry) throw new Error(`Onbekend onderdeel in ${file}: ${r.item}`);
    if (!/^[0-9a-f]{32}$/.test(r.content_hash)) throw new Error(`${r.item}: content_hash ontbreekt`);
    const findings = (r.findings ?? [])
      .sort((a, b) => ['blocker', 'major', 'minor'].indexOf(a.severity) - ['blocker', 'major', 'minor'].indexOf(b.severity))
      .slice(0, 3)
      .map((f) => ({ s: f.severity, w: short(f.where, 40), p: short(f.problem, 140) }));
    return { t: entry.type, id: entry.id, h: r.content_hash, s: r.score, v: r.verdict, m: short(r.summary, 180), n: (r.findings ?? []).length, f: findings };
  });
  return `insert into recruitment.critic_reviews (item_type, item_id, round, content_hash, score, verdict, summary, findings, reviewer)
select x.t, x.id::uuid, ${Number(review.round)}, x.h, x.s, x.v, x.m, jsonb_build_object('count', x.n, 'top', x.f, 'file', ${q(file.replace(root, ''))}), ${q(review.reviewer ?? 'criticus')}
from jsonb_to_recordset(${j(rows)}) as x(t text, id text, h text, s int, v text, m text, n int, f jsonb);`;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const [command = 'fixture', ...args] = process.argv.slice(2);
  if (command === 'fixture') {
    writeFileSync(join(root, 'tests/fixture.json'), JSON.stringify(buildSite(), null, 2));
    console.log('Wrote tests/fixture.json');
  } else if (command === 'sql') {
    writeFileSync(join(root, 'db/003_seed.sql'), seedSql());
    console.log('Wrote db/003_seed.sql');
  } else if (command === 'structure-sql') {
    console.log(structureSql().join('\n'));
  } else if (command === 'settings-sql') {
    console.log(settingsSql().join('\n'));
  } else if (command === 'links-sql') {
    console.log(linksSql({ share: args.includes('deel') }));
  } else if (command === 'variant-sql') {
    console.log(args.flatMap((key) => variantSql(key)).join('\n'));
  } else if (command === 'post-sql') {
    // With the short addresses: a post without its link in the setting would send people to an error page.
    console.log([...postSql(args), linksSql()].join('\n'));
  } else if (command === 'hashes') {
    // The texts of the overview page and the footer live in settings: no critic gate, so compare them too.
    const all = [...items(), ...Object.entries(settings).map(([key, value]) => ({ item: `setting:${key}`, id: '-', hash: contentHash(value) }))];
    // With "som": one line, to compare with the same sum in the database (draaiboek/wekelijks.md).
    if (args[0] === 'som') console.log(`${all.length} ${createHash('md5').update(all.map((i) => `${i.item} ${i.hash}`).sort().join('\n')).digest('hex')}`);
    else for (const i of all) console.log(`${i.item.padEnd(40)} ${i.id.padEnd(36)}  ${i.hash}`);
  } else if (command === 'links') {
    console.log(postLinks(args).join('\n'));
  } else if (command === 'handout') {
    writeFileSync(join(root, 'content/klaar-om-te-plaatsen.md'), handout(args));
    console.log('Wrote content/klaar-om-te-plaatsen.md');
  } else if (command === 'packet') {
    const dir = join(root, args[0] ?? 'review/ronde');
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, 'pakket.md'), packet(args.slice(1)));
    console.log(`Wrote ${join(args[0] ?? 'review/ronde', 'pakket.md')}`);
  } else if (command === 'review-sql') {
    console.log(reviewSql(join(root, args[0])));
  } else {
    console.error(`Onbekend commando: ${command}`);
    process.exit(1);
  }
}
