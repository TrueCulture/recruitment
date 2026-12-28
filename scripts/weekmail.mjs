// Makes the one mail a week to the company. It is read in a minute: how it goes, at most three points that need a yes, a no or
// "done", two numbers only the company knows, and what the agent does by itself. Below that the approved texts the team places
// itself this week, in full: they come from content/, so the mail can never say something else than the approved text. The
// mail only goes to the company's own address and holds nothing about candidates.
//
//   node scripts/weekmail.mjs <week.json> <adres van de teampagina>    -> the subject, the mail as HTML, and the SQL that remembers the points
import { readFileSync } from 'node:fs';
import { WEEK_NUMBERS, dutchDate, fileLink } from './content.mjs';
import { entry, esc } from './teampagina.mjs';

/** A text as mail: every paragraph and every line stays where it is, a list becomes a list, an address a link. A long address
 *  may break anywhere: otherwise the whole mail is as wide as that address, and a telephone makes every letter smaller. */
const asHtml = (text) => text.split(/\n{2,}/).map((part) => {
  const out = [];
  for (const line of part.split('\n')) {
    const html = esc(line.replace(/^- /, '')).replace(/https?:\/\/\S+/g, (url) => `<a href="${url}" style="word-break:break-all">${url}</a>`);
    const list = line.startsWith('- ');
    if (list && out.at(-1)?.list) out.at(-1).html.push(html);
    else if (!list && out.length && !out.at(-1).list) out.at(-1).html.push(html);
    else out.push({ list, html: [html] });
  }
  return out.map((o) => (o.list ? `<ul>${o.html.map((h) => `<li>${h}</li>`).join('')}</ul>` : `<p>${o.html.join('<br>')}</p>`)).join('');
}).join('\n');

/** Shows where a text to copy begins and ends, and takes less room on a telephone than the usual margin of a quote. */
const quote = (html) => `<blockquote style="margin:6px 0 16px;padding:0 0 0 12px;border-left:3px solid #fece00">${html}</blockquote>`;

/** What goes to one candidate has no day of its own: "Dinsdag 29 december: Ja: de eerste training" reads as an appointment. */
const TO_CANDIDATE = /^wa-(?!status|bijbaan|werkdag|doorsturen|automatisch)/;

/** What does not fit here belongs in the log: nobody reads a long mail. */
const MOST = { points: 3, text: 420, point: 420, words: 280 };

function checkWeek({ week, stand, zelf, nodig = [] }) {
  if (!/^\d+$/.test(String(week ?? ''))) throw new Error('Geef het weeknummer mee ("week").');
  for (const [name, text] of [['stand', stand], ['zelf', zelf]]) {
    if (!text?.trim()) throw new Error(`"${name}" ontbreekt.`);
    if (text.length > MOST.text) throw new Error(`"${name}" is te lang (${text.length} tekens, hooguit ${MOST.text}): zet de rest in het logboek.`);
  }
  if (nodig.length > MOST.points) throw new Error(`Hooguit ${MOST.points} punten: kies wat deze week het meeste oplevert, en zet de rest in "wachtrij".`);
  for (const { vraag, bij_ja: then } of nodig) {
    if (!vraag?.trim() || !then?.trim()) throw new Error('Elk punt heeft een "vraag" en een "bij_ja": wie het antwoord leest, weet anders niet wat er dan gebeurt.');
    if (vraag.length > MOST.point) throw new Error(`Dit punt is te lang (${vraag.length} tekens, hooguit ${MOST.point}): ${vraag.slice(0, 60)}...`);
  }
}

/** Remembers what was asked, for the run that reads the answer. What waits for a later week ("wachtrij") stays as it is. */
export const pointsSql = ({ week, nodig = [] }) => {
  const value = { week: Number(week), punten: nodig.map(({ vraag, bij_ja }, i) => ({ nr: i + 1, vraag, bij_ja, antwoord: null })) };
  return `insert into recruitment.settings (key, value) values ('agent.nodig', $nodig$${JSON.stringify(value)}$nodig$::jsonb) on conflict (key) do update set value = recruitment.settings.value || excluded.value, updated_at = now();`;
};

export function weekMail({ week, team, stand, zelf, nodig = [], getallen = true, teksten: selection = [] }) {
  checkWeek({ week, stand, zelf, nodig });
  const all = selection.map((e) => entry(...e.split('@')));
  const personal = all.filter((i) => TO_CANDIDATE.test(i.code)), items = all.filter((i) => !personal.includes(i));
  const undated = items.filter((i) => !/^\d{4}-\d{2}-\d{2}$/.test(i.date ?? ''));
  if (undated.length) throw new Error(`Zet een datum achter: ${undated.map((i) => i.code).join(', ')} (bijvoorbeeld ${undated[0].code}@2027-01-05)`);
  items.sort((a, b) => a.date.localeCompare(b.date));
  const day = (i) => dutchDate(i.date).replace(/ \d{4}$/, '').replace(/^./, (c) => c.toUpperCase());
  // A vacancy comes with what the form asks for; the other remarks stay on the team page, where there is room for them. So does
  // the second version of a vacancy, which only differs in one paragraph.
  const second = (c) => c.label?.startsWith('Dezelfde tekst');
  const inMail = (value) => value.replace('kopieer dan de laatste tekst hieronder', 'neem dan de laatste tekst bij deze vacature op de teampagina');
  const block = (i) => [
    `<h3 style="font-size:16px;margin:18px 0 6px">${personal.includes(i) ? '' : `${day(i)}: `}${esc(i.plan)}</h3>`,
    i.answers && !i.copies.length && '<p>Deze zijn vernieuwd. Ze staan al op de teampagina: kies daar een vraag en kopieer het antwoord.</p>',
    personal.includes(i) && i.copies.length && i.when && `<p><i>${esc(i.when)}</i>${i.notes ? ` Lees eerst <a href="${esc(team)}">de aanwijzingen op de teampagina</a>.` : ''}</p>`,
    i.facts.length && i.when && `<p><b>Eerst regelen:</b> ${esc(i.when)}</p>`,
    i.facts.length && `<ul>${i.facts.map(([name, value]) => `<li><b>${esc(name)}:</b> ${esc(inMail(value))}</li>`).join('')}</ul>`,
    ...i.images.map(({ name, src }) => `<p><b>${esc(name ?? 'Beeld')}:</b> <a href="${fileLink(src.split('/').pop())}">open en bewaar</a></p>`),
    i.print && `<p><b>Printen:</b> <a href="${i.print}">open de pdf</a></p>`,
    ...i.copies.filter((c) => !second(c)).map((c) => `<p><b>${esc(c.label)}</b>${c.when ? `<br><i>${esc(c.when)}</i>` : ''}</p>\n${quote(asHtml(c.text))}`),
  ].filter(Boolean).join('\n');
  const texts = [...items, ...personal];
  // A mail program makes a heading as large as it likes; this keeps the part that needs an answer on one or two screens.
  const h2 = (text) => `<h2 style="font-size:18px;margin:22px 0 6px">${text}</h2>`;
  const from = 'Antwoord vanuit info@trueculture.nl: wat van een ander adres komt, voer ik niet uit.';
  const points = nodig.length === 1 ? '1 punt' : `${nodig.length} punten`;
  const top = `<p>Hoi,</p>
<p>${esc(stand)}</p>
${nodig.length ? `${h2('Wat ik van jullie nodig heb')}
<ol style="margin:6px 0;padding-left:22px">${nodig.map(({ vraag }) => `<li style="margin-bottom:8px">${esc(vraag).replaceAll('\n', '<br>')}</li>`).join('')}</ol>
<p>Antwoord op deze mail met het nummer en ja, nee of gedaan. Bijvoorbeeld: ${nodig.length > 1 ? '"1 gedaan, 2 ja"' : '"1 ja"'}. Lukt iets niet? Schrijf dan waar je vastloopt. Krijg ik geen antwoord, dan doe ik er niets mee. ${from}</p>` : '<p><b>Ik heb deze week niets van jullie nodig.</b></p>'}
${getallen ? `${h2('Twee getallen over vorige week')}
<p>${esc(WEEK_NUMBERS)}${nodig.length ? '' : ` ${from}`}</p>
` : ''}${h2('Wat ik zelf doe')}
<p>${esc(zelf)}</p>
<p>Alle teksten en de planning staan op <a href="${esc(team)}">de teampagina</a>.</p>
`;
  const words = top.replace(/<[^>]+>/g, ' ').trim().split(/\s+/).length;
  if (words > MOST.words) throw new Error(`De mail is te lang (${words} woorden, hooguit ${MOST.words}): schrap in "stand", "zelf" of een punt.`);
  return {
    subject: `Recruitment week ${week}: ${nodig.length ? `${points} voor jullie` : 'niets nodig'}`,
    html: `${top}${texts.length ? `${h2('De teksten van deze week')}
<p>Kopieer ze het liefst van de teampagina: daar staan ook de aanwijzingen die erbij horen.</p>
${texts.map(block).join('\n')}
` : ''}<p>Groet,<br>de recruitment agent</p>`,
  };
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  const [path, team] = process.argv.slice(2);
  if (!path || !/^https:\/\//.test(team ?? '')) throw new Error('Gebruik: node scripts/weekmail.mjs <week.json> <adres van de teampagina>');
  const week = JSON.parse(readFileSync(path, 'utf8'));
  const { subject, html } = weekMail({ ...week, team });
  console.log(`ONDERWERP\n${subject}\n\nMAIL\n${html}\n\nSQL\n${pointsSql(week)}`);
}
