// Checks vacancy texts and posts against the rules that can be checked by a machine: the shape the pages
// need, length limits, and claims the company has not published (see content/feiten.md).
// The critic checks everything else; this only catches what should never reach the critic.
//
//   node scripts/check-content.mjs                      -> checks content/vacatures.mjs and content/posts.mjs
//   node scripts/check-content.mjs variant <file.json>  -> checks one variant's content (e.g. copied from the database)
//   node scripts/check-content.mjs post <file.json>     -> checks one post ({channel, kind, content})
import { readFileSync } from 'node:fs';

const LONGEST = { stad: 'Noord-Nederland', provincie: 'Noord-Nederland', functie: 'Promotor' };
const fillLongest = (text) => String(text).replace(/\{(stad|provincie|functie)\}/g, (_, key) => LONGEST[key]);

/** Amounts the company has published itself. Anything else is an invented number. */
const PUBLISHED_AMOUNTS = ['€300+', '€320'];
/** Words for things the company has not published or confirmed (amounts, contract, expenses). */
const UNPUBLISHED = [
  'basisloon', 'minimumloon', 'gegarandeerd', 'garantie', 'vast contract', 'zzp', 'freelance',
  'reiskosten', 'marktconform', 'auto van de zaak', 'jong team', 'jonge collega', 'betaalde training',
];
/**
 * How you are paid (the company, 27 December 2026): a fixed hourly wage, commission on top. The two belong together
 * in one text: commission on its own, or "per resultaat", reads as if there were no fixed wage.
 */
const PAY = [
  [(text) => /provisie/i.test(text) && !/vaste? uurloon/i.test(text), '"provisie" staat altijd bij het vaste uurloon'],
  [(text) => /verdien\w*[^.!?]*per resultaat|per resultaat[^.!?]*verdien/i.test(text), '"verdienen per resultaat" klinkt alsof er geen vast loon is: schrijf "een vast uurloon, met provisie erbovenop"'],
  [(text) => /\d[\d.,]*\s*(euro )?(bruto |netto )?per uur/i.test(text), 'noem geen bedrag per uur: dat hangt af van de leeftijd'],
  [(text) => /leeftijd/i.test(text) && !/uurloon/i.test(text), '"leeftijd" gaat alleen over het uurloon, nooit over wie er mag solliciteren'],
  [(text) => /je bent (bij ons )?in loondienst/i.test(text), 'schrijf "je krijgt een vast uurloon"; loondienst staat hooguit één keer, in het lijstje "Wat je krijgt"'],
];
/** The one amount never stands alone: what explains it must be in the same paragraph, or right under the headline. */
const EXPLAINS_AMOUNT = /hangt af van je resultaat|afhankelijk van je resultaat/i;
const BUILT_FROM = [[/vaste? uurloon/i, 'het vaste uurloon'], [/provisie/i, 'de provisie']];
/**
 * Words the company does not want candidates to see: many people stop reading at them before they know what
 * the work is ("Woordkeuze" in content/feiten.md). The work itself is still described, in neutral words.
 */
const AVOID = [
  [/\bsales|sales\b|salesb/i, '"sales": schrijf "promotor" of "marketingbureau"'],
  // The verb is the company's own ("ook op een dag waarop je niks verkoopt"); the noun and the title are not.
  [/\bverkoop(?!t\b)|verkoper/i, '"verkoop" of "verkoper": schrijf wat je doet, bijvoorbeeld "helpt mensen om klant te worden"'],
  [/deur[\s-]aan[\s-]deur|(aan|langs|bij) de deur|huis[\s-]aan[\s-]huis|aanbel|\bbelt? (je |jij )?aan\b|\bbellen (we |ze |jullie )?aan\b/i, '"deur-aan-deur" of "aanbellen": schrijf "op verschillende locaties"'],
  [/in-?store|\bevents?\b/i, '"in-store" of "events": schrijf "op locatie"'],
  [/woonwijk|winkelstra|evenement|\bbeurs\b|beurzen|\bstations?\b/i, 'geen opsomming van plekken: schrijf "op verschillende locaties in Noord-Nederland"'],
  [/winkelcentr/i, 'geen voorbeeld van een plek: schrijf alleen "op verschillende locaties"; wie ernaar vraagt, hoort het van een collega'],
  [/straatwerv|klantenwerv|\bwerv(en|er|ers|ing)\b|\bwerft?\b/i, '"werven": schrijf "in gesprek met mensen" of "mensen helpen om klant te worden"'],
  [/field ?market|face-to-face|colport/i, '"field marketing" of "face-to-face": schrijf "persoonlijk contact" of "gesprekken op locatie"'],
  [/\btargets?\b/i, '"targets": schrijf "doel" of "doelen"'],
  [/zonder plafond/i, '"zonder plafond": laat dit weg'],
];
/**
 * Wording that says more than the facts carry. Some of it is on trueculture.nl, but a candidate reads it as a
 * promise the agent cannot back up (see "Bewust niet gebruikt" in content/feiten.md).
 */
const OVERSTATED = [
  [/bepaal\w*[^.!?]*verdien|verdien\w*[^.!?]*bepaal/i, 'wat je verdient hangt af van je resultaat; "jij bepaalt" belooft meer'],
  [/hoe meer [^.!?]*hoe meer/i, '"hoe meer ..., hoe meer je verdient" belooft een vast verband dat niet is gepubliceerd'],
  [/in en rond/i, '"in en rond <plaats>" is niet gepubliceerd: de vacature is voor de plaats zelf'],
  [/onbeperkt|ongelimiteerd/i, 'geen belofte van onbeperkt verdienen'],
  [/(meeste|gewone|andere) bijban/i, 'geen vergelijking met andere bijbanen'],
  [/kies\w* (je |jij )?zelf|zelf (je )?(dagen|uren|tijden|rooster)/i, 'je geeft aan hoeveel dagen je kunt; dat je zelf kiest is niet gepubliceerd'],
  [/ook bij de besten|je hele carrière|hele leven/i, 'overdrijving zonder onderbouwing'],
  [/maximum is er niet|geen maximum|maximumleeftijd/i, 'of er een hoogste leeftijd is, heeft het bedrijf niet gezegd'],
  [/uurloon (krijg|heb|houd) (je|jij) altijd|altijd (je|een) (vaste? )?uurloon|uurloon[^.!?]*tijdens (de|je) training|tijdens (de|je) training[^.!?]*(uurloon|betaald)/i, 'of je tijdens de training je uurloon krijgt, is niet bekend: schrijf "ook op een dag waarop je niks verkoopt"'],
];
/**
 * The tone the company wants ("Toon" in content/feiten.md): written from liking the work, not from being turned down.
 * No text assumes that people say no, or says unasked that you are not committed to anything.
 */
const TONE = [
  [/iedereen zegt ja|niemand ja zegt|\been nee\b|\bnee (zeg|zei|hoor|krijg)|\b(zeggen|zegt|hoort|horen|krijgt) (ook |vaak |wel eens )*nee\b/i, 'ga er niet van uit dat mensen nee zeggen: schrijf "ook op een dag waarop je niks verkoopt" of "ook als ze eerst twijfelen"'],
  [/(nergens|ergens) aan vast|(zonder|geen) (enkele )?verplichting/i, 'laat weg dat iemand nergens aan vastzit'],
  [/\(m\/v(\/x)?\)/i, 'geen "(m/v/x)": schrijf één keer "Iedereen is welkom: vrouw, man of x."'],
  [/geen vast bedrag/i, 'schrijf "wat je verdient, hangt af van je resultaat"'],
  [/eerlijk inform/i, 'schrijf "overtuigen en helpen om klant te worden"'],
  // The company leaves it open what someone will earn: no figure, promise or expectation next to the one example.
  [/realistisch/i, 'geen verwachting over wat iemand gaat verdienen'],
  [/lekker drankje/i, 'schrijf "We sluiten de dag af met een lekkere borrel!"'],
];
const SECTION_TYPES = new Set(['text', 'list', 'steps', 'faq']);

function strings(value, path = '') {
  if (typeof value === 'string') return [[path, value]];
  if (Array.isArray(value)) return value.flatMap((item, i) => strings(item, `${path}[${i}]`));
  if (value && typeof value === 'object') return Object.entries(value).flatMap(([key, item]) => strings(item, path ? `${path}.${key}` : key));
  return [];
}

/** A headline may be the amount alone; the caller checks that the explanation stands directly under it. */
const HEADLINES = /^(hero\.h1|visual\.(headline|accent)|site\.index\.h1)$/;
/** Someone who asks straight out gets the straight answer, in plain words (content/feiten.md, "Woordkeuze"). */
const STRAIGHT_ANSWERS = /^answers\.(Is dit |Waar werk ik)/;
/** The kind of product is named nowhere, not on Indeed either ("Woordkeuze" in content/feiten.md). */
const PRODUCT = /abonnement/i;
/** The wage is part of the €320. A colleague tells that in the conversation; on a page or in a post it is not needed (content/feiten.md). */
const ADDED_UP = /\b(uurloon|provisie)\b[^.!?]*\bsamen\b|\bsamen (kan|kun|is|zijn|levert|goed)\b/i;
const ANSWERS = /^answers\./;

/** An age limit in a vacancy comes with its reason, in the same paragraph ("Algemene regels" in content/feiten.md). */
const AGE_LIMIT = /\b16 jaar\b/;
const AGE_REASON = /volgens de wet/i;

/** Notes for the team: they may name what a text for a candidate may not. */
const NOTES = /(^|\.)(posting_notes|when_to_use\w*|pay_field|apply_method)$/;

/** Rules that hold for every text the agent writes. */
function claims(value, problems) {
  let employed = 0;
  for (const [path, text] of strings(value)) {
    if (!NOTES.test(path) && !ANSWERS.test(path)) employed += (text.match(/loondienst/gi) ?? []).length;
    for (const stray of text.match(/\{[^}]*\}/g) ?? []) {
      if (!/^\{(stad|provincie|functie)\}$/.test(stray)) problems.push(`${path}: onbekende invulplek ${stray}`);
    }
    for (const paragraph of text.split(/\n\s*\n/)) {
      for (const amount of paragraph.match(/€\s?\d+(?:[.,]\d+)*\+?/g) ?? []) {
        if (!PUBLISHED_AMOUNTS.includes(amount.replace(/\s/g, ''))) problems.push(`${path}: bedrag ${amount} staat niet op trueculture.nl`);
        else if (HEADLINES.test(path)) continue;
        else if (!ANSWERS.test(path) && ADDED_UP.test(paragraph)) problems.push(`${path}: "samen" bij ${amount} zegt dat het uurloon erin zit: dat vertelt een collega in het gesprek`);
        else if (!EXPLAINS_AMOUNT.test(paragraph)) problems.push(`${path}: bij ${amount} hoort in dezelfde alinea dat wat je verdient van je resultaat afhangt`);
        // The only worked example: the amount belongs to four customers on one day, in the words of the company.
        else if (/320/.test(amount) && !/4 klanten op een dag/i.test(paragraph)) problems.push(`${path}: €320 staat alleen bij "4 klanten op een dag"`);
        // The wage is part of that amount and depends on age: for a sixteen-year-old the same day is worth less.
        else if (/320/.test(amount) && !/leeftijd/i.test(paragraph)) problems.push(`${path}: bij €320 hoort in dezelfde alinea dat het per leeftijd kan verschillen`);
        else for (const [pattern, what] of BUILT_FROM) if (!pattern.test(paragraph)) problems.push(`${path}: bij ${amount} hoort in dezelfde alinea ${what}`);
      }
    }
    // Notes for the team may name what is unknown or must not be promised; texts for candidates may not. What stands
    // between square brackets is an instruction for whoever sends the text, so it does not reach a candidate either.
    if (!NOTES.test(path)) {
      const read = text.replace(/\[[^\]]*\]/g, ' ');
      for (const word of UNPUBLISHED) {
        if (read.toLowerCase().includes(word)) problems.push(`${path}: "${word}" gaat over iets dat het bedrijf niet heeft gepubliceerd`);
      }
      for (const [wrong, why] of PAY) if (wrong(read)) problems.push(`${path}: ${why}`);
      for (const [pattern, why] of OVERSTATED) if (pattern.test(read)) problems.push(`${path}: ${why}`);
      for (const [pattern, why] of TONE) if (pattern.test(read)) problems.push(`${path}: toon, ${why}`);
      if (PRODUCT.test(read)) problems.push(`${path}: het soort product noemen we nergens: schrijf "het product" of "een product of dienst van een van onze opdrachtgevers"`);
      if (AGE_LIMIT.test(read) && !AGE_REASON.test(read)) problems.push(`${path}: bij de grens van 16 jaar hoort de reden: "jonger mag je volgens de wet maar beperkt werken"`);
      if (!STRAIGHT_ANSWERS.test(path)) for (const [pattern, why] of AVOID) if (pattern.test(read)) problems.push(`${path}: woordkeuze, ${why}`);
    }
    if (/\s{2,}|\s$|^\s/.test(text) && !text.includes('\n')) problems.push(`${path}: dubbele of losse spaties`);
  }
  if (employed > 1) problems.push(`loondienst: staat ${employed} keer in de tekst, hooguit één keer`);
}

const tooLong = (problems, path, text, max) => {
  const length = fillLongest(String(text ?? '')).replace(/\*/g, '').length;
  if (!length) problems.push(`${path}: ontbreekt`);
  else if (length > max) problems.push(`${path}: ${length} tekens, maximaal ${max}`);
};

/** Under a headline with the amount, the first sentences say how it is built up: fixed wage, commission, your results. */
function explainedUnder(headline, under, path, problems) {
  if (!String(headline ?? '').includes('€')) return;
  const first = String(under ?? '').replace(/\*/g, '').split(/(?<=[.!?])\s+/).slice(0, 2).join(' ');
  for (const [pattern, what] of [[/vast uurloon/i, 'het vaste uurloon'], [/provisie/i, 'provisie'], [EXPLAINS_AMOUNT, 'dat wat je verdient van je resultaat afhangt']]) {
    if (!pattern.test(first)) problems.push(`${path}: de kop noemt een bedrag, dus de eerste twee zinnen eronder noemen ${what}`);
  }
}

export function checkVariant(content) {
  const problems = [];
  if (!content || typeof content !== 'object') return ['inhoud ontbreekt'];
  explainedUnder(content.hero?.h1, content.hero?.intro, 'hero.intro', problems);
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
  if (!['form', 'app'].includes(content.lead_contact ?? 'form')) problems.push(`lead_contact: onbekende grote knop "${content.lead_contact}" (form of app)`);
  if (!Array.isArray(content.sections) || !content.sections.length) problems.push('sections: ontbreekt');
  for (const [i, section] of (content.sections ?? []).entries()) {
    if (!SECTION_TYPES.has(section?.type)) problems.push(`sections[${i}]: onbekend type "${section?.type}"`);
    if (!section?.heading) problems.push(`sections[${i}]: kop ontbreekt`);
    if (section?.type === 'text' && !(section.body?.length > 0)) problems.push(`sections[${i}]: tekst ontbreekt`);
    if (section?.style && !(section.type === 'text' && section.style === 'box')) problems.push(`sections[${i}]: onbekende stijl "${section.style}"`);
    if ((section?.type === 'list' || section?.type === 'steps' || section?.type === 'faq') && !(section.items?.length > 0)) problems.push(`sections[${i}]: items ontbreken`);
    if (section?.type === 'steps' && section.items?.some((s) => !s.title || !s.text)) problems.push(`sections[${i}]: elke stap heeft een titel en tekst`);
    if (section?.type === 'faq' && section.items?.some((f) => !f.q || !f.a)) problems.push(`sections[${i}]: elke vraag heeft een antwoord`);
  }
  // The pay line must be findable: applicants look for it first. And the full explanation must be in view,
  // not behind a question that most visitors never open.
  if (!(content.facts ?? []).some((f) => /verdien|beloning|salaris/i.test(f?.label ?? ''))) problems.push('facts: een kernpunt over verdienen ontbreekt');
  const sectionList = content.sections ?? [];
  const payAt = sectionList.findIndex((s) => s?.type === 'text' && /verdien/i.test(s.heading ?? ''));
  const firstList = sectionList.findIndex((s) => s?.type === 'list');
  if (payAt < 0) problems.push('sections: een zichtbaar blok over wat je verdient ontbreekt');
  else {
    if (firstList >= 0 && payAt > firstList) problems.push('sections: het blok over wat je verdient hoort boven de lijsten');
    const pay = sectionList[payAt].body.join(' ');
    if (!/vast uurloon/i.test(pay)) problems.push('sections: bij wat je verdient hoort het vaste uurloon');
    if (!EXPLAINS_AMOUNT.test(pay)) problems.push('sections: bij wat je verdient hoort dat het van je resultaat afhangt');
  }
  const visible = strings({ ...content, seo: null, card: null, sections: (content.sections ?? []).filter((s) => s?.type !== 'faq') })
    .reduce((n, [, text]) => n + text.split(/\s+/).filter(Boolean).length, 0);
  if (visible < 250 || visible > 700) problems.push(`lengte: ${visible} woorden zonder de vragen, houd het tussen 250 en 700`);
  claims(content, problems);
  return problems;
}

/** The texts of the overview page, the footer and the WhatsApp message: they live in settings and have no critic gate. */
export function checkSettings(settings) {
  const problems = [];
  const index = settings['site.index'] ?? {};
  explainedUnder(index.h1, index.intro, 'site.index.intro', problems);
  claims({ ...settings, 'site.company': { tagline: settings['site.company']?.tagline } }, problems);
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
    for (const open of String(c.description ?? '').match(/\[[^\]]*\]/g) ?? []) problems.push(`description: onbekende invulplek ${open}`);
    if (/^Over True Culture/m.test(c.description ?? '')) problems.push('description: geen alinea "Over True Culture Marketing" in een vacature');
    // The text says nothing about doors, so whoever places it first checks that this still holds (content/feiten.md, "Regels van Indeed").
    if (post.channel === 'indeed' && !/langs de deuren/i.test(c.when_to_use ?? '')) problems.push('when_to_use: hier hoort te staan dat het team eerst nagaat of het vaker langs de deuren gaat');
  } else if (post?.kind === 'organic_post') {
    if (!/\/werk(\/|\?|$)/.test(c.link_path ?? '')) problems.push('link_path: verwijst niet naar een vacaturepagina');
    if (!String(c.link_path ?? '').includes(`utm_content=${post.code}`)) problems.push('link_path: de code van de post ontbreekt in utm_content, dan is het resultaat niet te meten');
    if (c.visual) explainedUnder(`${c.visual.headline} ${c.visual.accent}`, c.visual.sub, 'visual.sub', problems);
    if (c.type === 'group') {
      // In a group the link stands in the post, and whoever posts it says that they work here.
      need('text', 1200, 300);
      need('when_to_use', 300);
      if (!c.visual) problems.push('visual: ontbreekt');
      if (!String(c.text ?? '').includes('[link]')) problems.push('text: de plek voor de link ([link]) ontbreekt');
      if (!/ik werk bij True Culture/i.test(c.text ?? '')) problems.push('text: wie in een groep plaatst, zegt dat hij bij True Culture werkt');
      claims({ ...c, code: post?.code, landing_slug: post?.landing_slug }, problems);
      return problems;
    }
    if (c.type === 'poster' || c.type === 'status') {
      // On paper, or in a colleague's own status: there is no first comment to put the link in.
      need('text', 700, 40);
      need('when_to_use', 300);
      if (!c.visual) problems.push('visual: ontbreekt');
      if (c.type === 'status' && !String(c.text ?? '').includes('[link]')) problems.push('text: de plek voor de link ([link]) ontbreekt');
      claims({ ...c, code: post?.code, landing_slug: post?.landing_slug }, problems);
      return problems;
    }
    need('text', 1500, 300);
    need('first_comment', 400);
    if (/https?:\/\/|www\./.test(c.text ?? '')) problems.push('text: de link hoort in de eerste reactie, niet in de post');
    const hook = String(c.text ?? '').split('\n')[0];
    explainedUnder(hook, String(c.text ?? '').split('\n').slice(1).join(' ').trim(), 'text', problems);
    if (hook.length > 140) problems.push(`text: de eerste regel is ${hook.length} tekens; boven de 140 valt hij weg achter "meer weergeven"`);
    if ((String(c.text ?? '').match(/#/g) ?? []).length > 3) problems.push('text: maximaal 3 hashtags');
  } else if (post?.kind === 'profile') {
    need('tagline', 120);
    need('about', 2000, 300);
  } else if (post?.kind === 'message_template') {
    // A note with an invitation: 200 characters on a free LinkedIn account, counted with a long first name
    // and the longest region filled in.
    const note = post.channel === 'linkedin_personal' && c.type === 'connection_note';
    const filled = (text) => String(text ?? '').replace('[voornaam]', 'Maximiliaan').replace('[regio]', 'Groningen');
    need('text', note ? 200 : 900, 80);
    if (note) {
      for (const field of ['text', 'text_na_reactie']) {
        if (c[field] && filled(c[field]).length > 200) problems.push(`${field}: ${filled(c[field]).length} tekens met een lange naam en de langste regio ingevuld, maximaal 200`);
      }
    }
    need('when_to_use', 300);
  } else {
    problems.push(`onbekende soort: ${key}`);
  }
  // The code and the page of a post are in its link, so a candidate sees them too.
  claims({ ...c, code: post?.code, landing_slug: post?.landing_slug }, problems);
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
    const { roles, settings, variantContent, variantKeys } = await import('../content/vacatures.mjs');
    report('instellingen van de site', checkSettings(settings));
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
