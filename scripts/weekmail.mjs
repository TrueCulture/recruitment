// Makes the weekly mail to the team from the approved texts: what to post or send this week, in full, and a few lines a
// colleague fills in by answering the mail. The texts come from content/, so the mail can never say something else than the
// approved text. The mail only goes to the company's own address and holds nothing about candidates.
//
//   node scripts/weekmail.mjs <weeknummer> <adres van de teampagina> [<code@datum>...]    -> the subject, then the mail as HTML
import { dutchDate, fileLink } from './content.mjs';
import { entry, esc } from './teampagina.mjs';

const FORM = [
  'Appjes', 'Telefoontjes', 'Kennismakingen',
  'Waar ze de vacature zagen (poster, status, Facebook-groep, via een collega, ergens anders online)',
  'Geplaatst of opgehangen, en waar', 'Vragen die nog niet op de pagina staan, met jullie antwoord',
];

/** A text as mail: every paragraph and every line stays where it is, a list becomes a list, an address a link. */
const asHtml = (text) => text.split(/\n{2,}/).map((part) => {
  const out = [];
  for (const line of part.split('\n')) {
    const html = esc(line.replace(/^- /, '')).replace(/https?:\/\/\S+/g, (url) => `<a href="${url}">${url}</a>`);
    const list = line.startsWith('- ');
    if (list && out.at(-1)?.list) out.at(-1).html.push(html);
    else if (!list && out.length && !out.at(-1).list) out.at(-1).html.push(html);
    else out.push({ list, html: [html] });
  }
  return out.map((o) => (o.list ? `<ul>${o.html.map((h) => `<li>${h}</li>`).join('')}</ul>` : `<p>${o.html.join('<br>')}</p>`)).join('');
}).join('\n');

export function weekMail({ week, team, selection }) {
  const items = selection.map((e) => entry(...e.split('@')));
  const undated = items.filter((i) => !/^\d{4}-\d{2}-\d{2}$/.test(i.date ?? ''));
  if (undated.length) throw new Error(`Zet een datum achter: ${undated.map((i) => i.code).join(', ')} (bijvoorbeeld ${undated[0].code}@2027-01-05)`);
  items.sort((a, b) => a.date.localeCompare(b.date));
  const day = (i) => dutchDate(i.date).replace(/ \d{4}$/, '').replace(/^./, (c) => c.toUpperCase());
  // A vacancy comes with what the form asks for; the other remarks stay on the team page, where there is room for them.
  const block = (i) => [
    `<h2>${day(i)}: ${esc(i.title)}</h2>`,
    i.facts.length && i.when && `<p><b>Eerst regelen:</b> ${esc(i.when)}</p>`,
    i.facts.length && `<ul>${i.facts.map(([name, value]) => `<li><b>${esc(name)}:</b> ${esc(value)}</li>`).join('')}</ul>`,
    ...i.images.map(({ name, src }) => `<p><b>${esc(name ?? 'Beeld')}:</b> <a href="${fileLink(src.split('/').pop())}">open en bewaar</a></p>`),
    i.print && `<p><b>Printen:</b> <a href="${i.print}">open de pdf</a></p>`,
    ...i.copies.map((c) => `<p><b>${esc(c.label)}</b>${c.when ? `<br><i>${esc(c.when)}</i>` : ''}</p>\n<blockquote>${asHtml(c.text)}</blockquote>`),
  ].filter(Boolean).join('\n');
  return {
    subject: `Vragen van kandidaten (week ${week})`,
    html: `<p>Hoi,</p>
${items.length ? `<p>Dit staat er deze week klaar:</p>
<ul>${items.map((i) => `<li>${day(i)}: ${esc(i.title)}</li>`).join('')}</ul>
<p>Kopieer de teksten het liefst van <a href="${esc(team)}">de teampagina</a>. Daar staan ook de aanwijzingen die erbij horen: lees die eerst.</p>
${items.map(block).join('\n')}` : `<p>Er hoeft deze week niets nieuws geplaatst te worden. Alle teksten staan op <a href="${esc(team)}">de teampagina</a>.</p>`}
<h2>Vul dit in en stuur het terug</h2>
<p>Antwoord op deze mail. Een ruwe telling is genoeg.</p>
<p>${FORM.map((line) => `${esc(line)}:`).join('<br><br>')}</p>
<p>Zet er geen namen of nummers in.</p>`,
  };
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  const [week, team, ...selection] = process.argv.slice(2);
  if (!/^\d+$/.test(week ?? '') || !/^https:\/\//.test(team ?? '')) throw new Error('Gebruik: node scripts/weekmail.mjs <weeknummer> <adres van de teampagina> [<code@datum>...]');
  const { subject, html } = weekMail({ week, team, selection });
  console.log(`${subject}\n\n${html}`);
}
