// Makes the weekly mail to the team from the approved texts: what to post or send this week, in full, and a few lines a
// colleague fills in by answering the mail. The texts come from content/, so the mail can never say something else than the
// approved text. The mail only goes to the company's own address and holds nothing about candidates.
//
//   node scripts/weekmail.mjs <weeknummer> <adres van de teampagina> [<code@datum>...]    -> the subject, then the mail as HTML
import { WEEK_FORM, dutchDate, fileLink } from './content.mjs';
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

export function weekMail({ week, team, selection }) {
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
    `<h2>${personal.includes(i) ? '' : `${day(i)}: `}${esc(i.plan)}</h2>`,
    i.answers && !i.copies.length && '<p>Deze zijn vernieuwd. Ze staan al op de teampagina: kies daar een vraag en kopieer het antwoord.</p>',
    personal.includes(i) && i.copies.length && i.when && `<p><i>${esc(i.when)}</i>${i.notes ? ` Lees eerst <a href="${esc(team)}">de aanwijzingen op de teampagina</a>.` : ''}</p>`,
    i.facts.length && i.when && `<p><b>Eerst regelen:</b> ${esc(i.when)}</p>`,
    i.facts.length && `<ul>${i.facts.map(([name, value]) => `<li><b>${esc(name)}:</b> ${esc(inMail(value))}</li>`).join('')}</ul>`,
    ...i.images.map(({ name, src }) => `<p><b>${esc(name ?? 'Beeld')}:</b> <a href="${fileLink(src.split('/').pop())}">open en bewaar</a></p>`),
    i.print && `<p><b>Printen:</b> <a href="${i.print}">open de pdf</a></p>`,
    ...i.copies.filter((c) => !second(c)).map((c) => `<p><b>${esc(c.label)}</b>${c.when ? `<br><i>${esc(c.when)}</i>` : ''}</p>\n${quote(asHtml(c.text))}`),
  ].filter(Boolean).join('\n');
  const list = (intro, lines) => (lines.length ? `<p>${intro}</p>\n<ul>${lines.map((line) => `<li>${esc(line)}</li>`).join('')}</ul>\n` : '');
  return {
    subject: `Vragen van kandidaten (week ${week})`,
    html: `<p>Hoi,</p>
${all.length ? `${list('Dit kunnen jullie deze week plaatsen:', items.map((i) => `${day(i)}: ${i.plan}`))}${list('Deze berichten voor kandidaten zijn nieuw of aangepast. Stuur ze als het zover is:', personal.map((i) => i.plan))}<p>De teksten staan onderaan deze mail. Kopieer ze het liefst van <a href="${esc(team)}">de teampagina</a>. Daar staan ook de aanwijzingen die erbij horen: lees die eerst.` : `<p>Er zijn deze week geen nieuwe teksten.`} ${all.length ? 'Wat er nog meer gepland staat, zie je daar' : `Wat er gepland staat, zie je op <a href="${esc(team)}">de teampagina</a>`} onder "Planning".</p>
<h2>Vul dit in en stuur het terug</h2>
<p>Het gaat om vorige week, van maandag tot en met zondag. Antwoord op deze mail, het liefst vandaag. In je eigen woorden mag ook, en een ruwe telling is genoeg. Zet er geen namen of nummers in.</p>
<p>Zo zie ik wat de vacature oplevert, en met jullie antwoorden vul ik de vacaturepagina aan. Antwoord wel vanuit info@trueculture.nl: van een ander adres neem ik niets over.</p>
<p>${WEEK_FORM.map((line) => `${esc(line)}:`).join('<br><br>')}</p>
${[...items, ...personal].map(block).join('\n')}
<p>Groet,<br>de recruitment agent</p>`,
  };
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  const [week, team, ...selection] = process.argv.slice(2);
  if (!/^\d+$/.test(week ?? '') || !/^https:\/\//.test(team ?? '')) throw new Error('Gebruik: node scripts/weekmail.mjs <weeknummer> <adres van de teampagina> [<code@datum>...]');
  const { subject, html } = weekMail({ week, team, selection });
  console.log(`${subject}\n\n${html}`);
}
