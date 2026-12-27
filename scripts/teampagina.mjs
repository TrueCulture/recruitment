// Makes the page for the team: every approved text with a copy button, the fixed answers as a small tool that puts the
// whole first reply together, and the call guide. All texts come from content/, so the page can never say something else
// than the approved text. The page is private: it is published as an artifact on claude.ai, not on the vacancy site.
//
//   node scripts/teampagina.mjs <map> <code[@datum]>...     -> <map>/index.html and <map>/beelden; give only codes that are
//                                                              approved (ready), in any order
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { isAbsolute, join } from 'node:path';
import { posts } from '../content/posts.mjs';
import { settings } from '../content/vacatures.mjs';
import { ANSWER_SPOT, JOB_MAIL, PAGE_IMAGES, PAGE_MAKER, UNDER_POST, WEEK_FORM, altText, fileLink, publicLink } from './content.mjs';

const root = new URL('..', import.meta.url).pathname;
const UNDER_18 = 'Ik ben jonger dan 18';
export const esc = (text) => String(text ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const wordmark = `data:image/png;base64,${readFileSync(join(root, 'site/public/werk/_/wordmark.png')).toString('base64')}`;
const template = readFileSync(join(root, 'scripts/teampagina.html'), 'utf8');

/** What a colleague calls a text: the code means nothing to someone with a phone in his hand. */
const TITLES = [
  [/^wa-antwoord/, 'Vaste antwoorden voor WhatsApp'],
  [/^wa-geen-gehoor/, 'Iemand neemt niet op'], [/^wa-afspraak/, 'Kennismaking bevestigen'], [/^wa-herinnering/, 'Herinnering, een dag ervoor'], [/^wa-automatisch/, 'Automatisch antwoord en voicemail'],
  [/^wa-status/, 'Je WhatsApp-status of Instagram-story'], [/^wa-doorsturen/, 'Doorsturen aan iemand die je kent'], [/^fb-groep/, 'Post in een Facebook-groep'], [/^poster/, 'Poster ophangen'],
  [/^li-profiel/, 'De bedrijfspagina'], [/^li-job/, 'Vacature op LinkedIn'], [/^li-uitnodiging/, 'Uitnodiging aan iemand die werk zoekt'], [/^li-bericht/, 'Bericht nadat iemand je uitnodiging accepteert'],
  [/^indeed-promotor-(.)(.*)$/, (_, a, b) => `Vacature ${a.toUpperCase()}${b}`],
];
/** What it is called in the plan and in the weekly mail: with the place, so nobody has to guess where it goes. */
const planName = (code, title) => `${title.replace(/^Post: /, '')}${/^indeed/.test(code) ? ' (Indeed)' : /^li-post/.test(code) ? ' (post op de LinkedIn-pagina)' : /^li-prof/.test(code) ? ' op LinkedIn aanmaken' : ''}`;
const titleOf = (code, c) => {
  if (/^li-post/.test(code)) return `Post: ${c.visual.headline} ${c.visual.accent}`;
  for (const [pattern, title] of TITLES) if (pattern.test(code)) return code.replace(new RegExp(pattern.source.includes('$') ? pattern : `${pattern.source}.*$`), title);
  return code;
};

/** Another version is the same card: a text that mentions wa-antwoord-2 also means wa-antwoord-3. */
const stem = (code) => code.replace(/-\d+$/, '');

/** Where a card stands on the page, whatever order the codes come in. Within a place the planned date decides. */
const PLACES = [/^wa-geen-gehoor/, /^wa-afspraak/, /^wa-herinnering/, /^wa-status/, /^wa-doorsturen/, /^fb-/, /^poster/, /^wa-automatisch/, /^li-profiel/, /^li-post/, /^li-job/, /^li-uitnodiging/, /^li-bericht/, /^indeed-/];
const placeOf = (code) => {
  const place = PLACES.findIndex((pattern) => pattern.test(code));
  // Without this a new kind of text would be missing on the page, and nobody would notice.
  if (place < 0) throw new Error(`${code} heeft nog geen plek op de teampagina: zet hem in PLACES (teampagina.mjs) en in GROUPS (teampagina.html).`);
  return place;
};

/** The few marks the call guide uses, as HTML: headings, lists, quotes (what you say) and bold. */
export function guideHtml(markdown, codes) {
  // A message that is not on the page (yet) keeps its name, but is not a link to nowhere.
  const message = (code) => {
    const card = codes.find((c) => stem(c) === stem(code));
    const name = `&quot;${esc(titleOf(code))}&quot;`;
    return `het bericht ${card ? `<a href="#${card}">${name}</a>` : name}`;
  };
  const inline = (text) => esc(text).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/`([a-z]+-[a-z-]+-\d)`/g, (_, code) => message(code));
  const parts = [];
  // On the page every message is one tap away, so the sentence about the file is not needed.
  const text = markdown.replace(/^# .*\n/, '').replace(/ De\s+berichten die hier worden genoemd[^.]*`klaar-om-te-plaatsen\.md`\./, '');
  for (const block of text.trim().split(/\n{2,}/)) {
    const lines = block.split('\n');
    if (lines[0].startsWith('## ')) parts.push({ title: lines[0].slice(3), html: '' });
    else {
      if (!parts.length) parts.push({ title: 'Voor je belt', html: '' });
      const at = parts.at(-1);
      if (lines[0].startsWith('> ')) at.html += `<blockquote>${inline(lines.map((l) => l.replace(/^> ?/, '')).join(' '))}</blockquote>`;
      else if (lines[0].startsWith('- ')) at.html += `<ul>${block.split(/\n(?=- )/).map((item) => `<li>${inline(item.replace(/^- /, '').replace(/\n\s*/g, ' '))}</li>`).join('')}</ul>`;
      else at.html += `<p>${inline(lines.join(' ')).replace('Reken daarna samen uit wat realistisch is.', 'Reken daarna samen uit wat realistisch is, <a href="#reken">met de rekenhulp</a>.')}</p>`;
    }
  }
  return parts;
}

/** The page gives whole messages and fields, where the texts speak of another opening, another paragraph or brackets. */
const onPage = (text) => text?.replace('gebruik dan de andere openingszin', 'kopieer dan het tweede bericht hieronder')
  .replace('vervang dan alles tussen de kopjes "Solliciteren" en "Over True Culture Marketing" door de andere alinea hieronder', 'kopieer dan de laatste tekst hieronder')
  .replace('Vul bij de tweede haken in je eigen woorden in', 'Vul in het tweede vakje in je eigen woorden in')
  .replace('stuur dan het antwoord dat hierboven staat', 'stuur dan het antwoord dat hieronder staat, bij "Antwoorden op vragen"');

/** One post as the page needs it: texts to copy (with their links filled in), the image, when to use it and the remarks. */
export function entry(code, date) {
  const post = posts.find((p) => p.code === code);
  if (!post) throw new Error(`Onbekende post: ${code}`);
  const c = post.content;
  const link = c.link_path ? publicLink(c.link_path) : null;
  const text = (value) => (link ? value.replace('[link]', link) : value);
  const copies = [];
  const add = (label, value, extra = {}) => value && copies.push({ label, text: text(value), ...extra });
  if (post.kind === 'profile') {
    add('Naam', c.name); add('Slogan', c.tagline); add('Over ons', c.about);
    add(`Knop "${c.button}": dit adres`, link);
  } else if (c.type === 'status') {
    add('Tekst erbij', c.text);
    for (const [name, path] of Object.entries(c.links ?? {}).filter(([, path]) => path !== c.link_path)) add(name, publicLink(path));
  } else if (c.type === 'group') add('Tekst van de post', c.text);
  else if (c.type !== 'poster' && post.kind === 'organic_post') {
    add('Tekst van de post', c.text); add('Beschrijving van het beeld (LinkedIn noemt dit alt-tekst)', altText(c.visual)); add('Eerste reactie, direct na het plaatsen', c.first_comment);
  } else if (post.kind === 'message_template' && !c.text.includes(ANSWER_SPOT)) {
    add('Bericht', c.text, { whatsapp: post.channel === 'whatsapp' && c.type !== 'automatic' });
    add('Voicemail: spreek dit in', c.voicemail, { when: c.when_to_use_voicemail });
    add('Na een reactie op een post', c.text_na_reactie, { when: c.when_to_use_na_reactie });
    // The other opening takes the place of the first paragraph: here the colleague gets the whole message at once.
    const reopened = (opening) => opening && [opening, ...c.text.split('\n\n').slice(1)].join('\n\n');
    add('Hetzelfde bericht, als iemand zelf om informatie vroeg', reopened(c.opening_als_iemand_zelf_vroeg));
    add('Hetzelfde bericht, na een belafspraak met iemand die nog niet had gesolliciteerd', reopened(c.opening_na_een_belafspraak), { whatsapp: true });
  } else if (post.kind === 'job_listing') {
    add('Titel', c.title); add('Tekst van de vacature', c.description);
    if (link) add('Link naar de vacature', link);
    add('Dezelfde tekst, als mensen via LinkedIn zelf solliciteren', c.solliciteren_via_linkedin && c.description.replace(/(?<=\nSolliciteren\n)[\s\S]+?(?=\n\nOver True Culture Marketing\n)/, () => c.solliciteren_via_linkedin), { when: c.when_to_use_solliciteren_via_linkedin });
  }
  const facts = post.kind === 'job_listing'
    ? [['Plaats', c.location], ['Dienstverband', c.job_type], ['Werkplek', c.workplace], ['Loon', c.pay_field], ['Solliciteren', onPage(c.apply_method)], ['Meldingen', JOB_MAIL[post.channel]]].filter(([, v]) => v)
    : post.kind === 'profile' ? [['Branche', c.industry], ['Specialismen', c.specialties.join(', ')]] : [];
  return {
    code, title: titleOf(code, c), plan: planName(code, titleOf(code, c)), date: date ?? null, when: onPage(c.when_to_use) ?? (post.kind === 'profile' ? PAGE_MAKER : null), notes: [onPage(c.posting_notes), /^li-post/.test(code) && UNDER_POST].filter(Boolean).join('\n\n') || null, copies, facts,
    images: post.kind === 'profile' ? PAGE_IMAGES.map(([name, file]) => ({ name, src: `beelden/${file}` })) : c.visual || c.type === 'poster' ? [{ src: `beelden/${code}.png` }] : [],
    print: c.type === 'poster' ? fileLink(`${code}.pdf`) : null,
    answers: c.answers ? Object.entries(c.answers).map(([question, answer]) => {
      const notes = [...answer.matchAll(/\[([^\]]+)\]/g)].map((m) => m[1]);
      return { question, text: answer.replace(/\s*\[[^\]]+\]/g, '').trim(), notes };
    }) : null,
  };
}

/** The first reply on WhatsApp: opening and closing, with the chosen answer in between. */
export function reply(code) {
  const c = posts.find((p) => p.code === code).content;
  const [begin, end] = c.text.split(ANSWER_SPOT).map((part) => part.trim());
  const own = entry(code);
  // For someone under 18 the closing (a call, an application) has to wait, and every other answer points here. The page
  // leaves the closing out by itself: a colleague who reads that he has to do it would cut the answer.
  const young = own.answers.find((a) => a.question === UNDER_18);
  young.alone = true;
  young.notes = young.notes.map((note) => note.replace('Laat het slot van het bericht weg. ', ''));
  // The page shows both messages for an application, each under its own heading: what is left is how to recognise one and what to do.
  const when = c.when_to_use_bericht_na_doorgestuurde_sollicitatie ?? '';
  const sign = when.match(/zo'n (appje begint met '[^']+' en noemt [^.]+\.)/)?.[1];
  // The page takes these sentences out of the approved remarks. In another wording a choice would be gone, and nobody would notice.
  if (!sign || !/app dan terug: '[^']+'/.test(own.notes)) throw new Error(`${code}: de aanwijzingen over een beltijd of een sollicitatie zijn anders verwoord. Pas reply() (teampagina.mjs) en TIME (teampagina.html) aan.`);
  return { ...own, begin, end, applied: c.bericht_na_doorgestuurde_sollicitatie, applied_sign: `Zo'n ${sign}`, applied_when: when.replace(/^.*? weg\. /, ''), links: Object.entries(c.links).map(([name, path]) => [name, publicLink(path)]) };
}

export function teamPage(selection, today) {
  const wanted = selection.map((e) => e.split('@'));
  const answers = wanted.find(([code]) => /^wa-antwoord/.test(code))?.[0];
  if (!answers) throw new Error('Geef ook de code van de vaste antwoorden mee (wa-antwoord-<nummer>): daar draait de pagina om.');
  const cards = wanted.filter(([code]) => code !== answers).map(([code, date]) => [placeOf(code), posts.findIndex((p) => p.code === code), entry(code, date)])
    .sort(([p, i, a], [q, j, b]) => p - q || (a.date ?? '9999').localeCompare(b.date ?? '9999') || i - j).map(([, , item]) => item);
  const data = {
    made: today,
    quiet: `${settings['site.address'].url}/werk/niet-meten`,
    reply: reply(answers),
    guide: guideHtml(readFileSync(join(root, 'content/belscript.md'), 'utf8'), cards.map((card) => card.code)),
    week: WEEK_FORM,
    items: cards,
  };
  return template.replace('%WORDMARK%', wordmark).replace('%DATA%', () => JSON.stringify(data).replace(/</g, '\\u003c'));
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  const [dir, ...codes] = process.argv.slice(2);
  if (!dir || !codes.length) throw new Error('Gebruik: node scripts/teampagina.mjs <map> <code[@datum]>...');
  const out = isAbsolute(dir) ? dir : join(root, dir);
  const html = teamPage(codes, new Date().toISOString().slice(0, 10));
  mkdirSync(join(out, 'beelden'), { recursive: true });
  writeFileSync(join(out, 'index.html'), html);
  // Stops when an image has not been made yet (scripts/visuals.mjs), so the page never shows an empty frame.
  for (const [, image] of html.matchAll(/"src":"(beelden\/[^"]+)"/g)) copyFileSync(join(root, 'content', image), join(out, image));
  const given = codes.map((code) => stem(code.split('@')[0]));
  const named = `${html} ${readFileSync(join(root, 'content/belscript.md'), 'utf8')}`.match(/\b(?:wa|li|fb)(?:-[a-z]+)+-\d\b/g);
  const missing = [...new Set(named)].filter((code) => !given.includes(stem(code)));
  console.log(`Teampagina gemaakt: ${join(out, 'index.html')}`);
  if (missing.length) console.log(`Let op: een tekst op de pagina verwijst naar ${missing.join(', ')}, maar die staat er niet op.`);
}
