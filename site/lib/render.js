// Turns the vacancy content from the database into HTML pages.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DAYS, formOn } from './lead.js';
import { esc, fill, jsonForScript, shortLink } from './util.js';

function asset(name) {
  for (const base of [join(process.cwd(), 'assets'), new URL('../assets/', import.meta.url).pathname]) {
    try {
      return readFileSync(join(base, name), 'utf8');
    } catch {
      // Try the next location: the folder layout differs between local runs and the hosted function.
    }
  }
  throw new Error(`Asset not found: ${name}`);
}

const CSS = asset('styles.css');
const CLIENT_JS = asset('client.js');

const ICON = {
  check: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  close: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  arrow: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  whatsapp: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.5 8.5 0 0 1-12.6 7.4L3 20.5l1.7-5.1A8.5 8.5 0 1 1 21 11.5Z"/><path d="M9.5 9c.2 2.8 2.7 5.3 5.5 5.5"/></svg>',
  pencil: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20.5h9"/><path d="M16.4 3.6a2.1 2.1 0 0 1 3 3L7.4 18.6l-4 1 1-4Z"/></svg>',
  phone: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 16.4v2.8a1.9 1.9 0 0 1-2.1 1.9A18.8 18.8 0 0 1 2.9 5.1 1.9 1.9 0 0 1 4.8 3h2.8a1.9 1.9 0 0 1 1.9 1.6c.1.9.4 1.8.7 2.6a1.9 1.9 0 0 1-.4 2L8.6 10.4a15 15 0 0 0 5 5l1.2-1.2a1.9 1.9 0 0 1 2-.4c.8.3 1.7.6 2.6.7a1.9 1.9 0 0 1 1.6 1.9Z"/></svg>',
};

/** "1 à 2 dagen" stays on one line: "vanaf 1 à" at the end of a line reads as "vanaf 1". */
const tied = (html) => html.replace(/(\d) à (\d)/g, '$1&nbsp;à&nbsp;$2').replace(/(\d) (uur|minuten|klanten)\b/g, '$1&nbsp;$2');

/** Escaped text in which *stars* mark the words to highlight. */
const rich = (text) => tied(esc(text)).replace(/\*([^*]+)\*/g, '<em>$1</em>');

/** Running text: a word with a short part before the hyphen ("e-mailadres", "in-store") is never broken in two. The longest
 *  word is wider than a phone that is zoomed in, so that one may break at its seam. "Vrouw, man of x." keeps its last two
 *  words together: a lone "x." on a line looks like a mistake. */
const body = (text) => tied(esc(text)).replace(/(^|[\s(])([\p{L}\d]{1,2}-[\p{L}\d]+)/gu, '$1<span class="nb">$2</span>').replace(/doorgroei(?=mogelijkheden)/gi, '$&&shy;').replace(/ of x\b/g, ' of&nbsp;x');

export const DEFAULTS = {
  company: {
    name: 'True Culture Marketing',
    short: 'True Culture',
    url: 'https://trueculture.nl',
    email: 'info@trueculture.nl',
    phone: '+31642787443',
    phone_display: '+31 6 42787443',
    whatsapp: '31642787443',
    tagline: 'Marketingbureau uit Groningen. Met ons team van promotors gaan we op pad in heel Noord-Nederland.',
  },
  apply: {
    url: 'https://trueculture.nl/solliciteren',
    whatsapp_text: 'Hoi! Ik zag de vacature {functie} in {stad} en wil graag meer weten.',
  },
  index: {
    seo: {
      title: 'Vacatures promotor in Groningen, Friesland en Drenthe',
      description: 'Bijbaan of fulltime als promotor in Noord-Nederland, met een vast uurloon plus provisie. Kies je regio en solliciteer in 2 minuten, zonder cv.',
    },
    eyebrow: 'Vacatures in Noord-Nederland',
    h1: '€300+ per dag *als promotor*',
    intro: '*Je krijgt een vast uurloon, met provisie erbovenop. Wat je op een dag verdient, hangt af van je resultaat.* Met je team ga je op pad naar verschillende locaties in Noord-Nederland. Je voert gesprekken, maakt mensen enthousiast en helpt ze om klant te worden.',
    jump: 'Maakt de regio je niet uit? Solliciteer direct',
    apply_heading: 'Solliciteer direct',
    apply_text: 'Als promotor spreek je zelf mensen aan. Op wat voor plekken dat is, hoor je in het eerste gesprek. Iedereen is welkom: vrouw, man of x. Solliciteren duurt 2 minuten. Zodra we je naam en nummer hebben, bellen we je binnen 24 uur. Liever eerst een vraag stellen? App of bel ons.',
    cta: 'Solliciteer in 2 minuten',
    cta_note: 'Geen cv nodig.',
    whatsapp: 'App ons',
    call: 'Bel ons',
    whatsapp_text: 'Hoi! Ik zag jullie vacatures en wil graag meer weten.',
  },
};

export function settingsOf(site) {
  const s = site.settings ?? {};
  return {
    company: { ...DEFAULTS.company, ...(s['site.company'] ?? {}) },
    apply: { ...DEFAULTS.apply, ...(s['site.apply'] ?? {}) },
    index: { ...DEFAULTS.index, ...(s['site.index'] ?? {}) },
  };
}

/** The company website is where the application form is: one setting to change when that address changes. */
const websiteOf = (settings) => new URL(settings.apply.url).origin;

/** The link to the application form on the main site, carrying where the visitor came from. */
export function applyUrl(settings, role, landing, variant, attribution) {
  const url = new URL(settings.apply.url);
  url.searchParams.set('vacature', role.apply_slug);
  url.searchParams.set('utm_source', attribution.source || 'direct');
  url.searchParams.set('utm_medium', attribution.medium || 'werk');
  url.searchParams.set('utm_campaign', landing.slug);
  url.searchParams.set('utm_content', [variant.key, attribution.content].filter(Boolean).join('-'));
  return url.toString();
}

/** The application form without a vacancy chosen, for visitors of the overview who do not know yet which role they want. */
export function generalApplyUrl(settings, attribution) {
  const url = new URL(settings.apply.url);
  url.searchParams.set('utm_source', attribution?.source || 'direct');
  url.searchParams.set('utm_medium', attribution?.medium || 'werk');
  url.searchParams.set('utm_campaign', 'overzicht');
  if (attribution?.content) url.searchParams.set('utm_content', attribution.content);
  return url.toString();
}

export function whatsappUrl(settings, vars) {
  return `https://wa.me/${settings.company.whatsapp}?text=${encodeURIComponent(fill(settings.apply.whatsapp_text, vars))}`;
}

/**
 * The ways to talk to a person instead of filling in the form. They are as good as an application, so they always
 * stand next to it. Both count as 'wa_click' (contact without the form); a position that starts with "bel-" is the
 * phone. `round` shows only the picture: in the bar at the bottom of a phone and in the overview's top bar.
 */
function appButton({ whatsapp, pos, label, cls = 'btn-ghost', round = false, size = '', extra = '' }) {
  const text = label || 'App ons';
  return `<a class="btn ${round ? 'btn-wa' : cls}${size}" href="${esc(whatsapp)}" target="_blank" rel="noopener" data-t="wa_click" data-pos="${pos}"${extra} aria-label="${esc(text)} via WhatsApp">${ICON.whatsapp}${round ? `<span class="lbl">${esc(text)}</span>` : esc(text)}</a>`;
}

/** On a wide screen the number is written out: there you dial it on your phone. */
function callButton({ settings, pos, label, round = false, size = '' }) {
  const { phone, phone_display: number } = settings.company;
  const text = label || 'Bel ons';
  return `<a class="btn ${round ? 'btn-call' : 'btn-ghost'}${size}" href="tel:${esc(phone)}" data-t="wa_click" data-pos="bel-${pos}" aria-label="${esc(text)}: ${esc(number)}">${ICON.phone}${round ? `<span class="lbl">${esc(text)}</span>` : `${esc(text)}<span class="num">${esc(number)}</span>`}</a>`;
}

/**
 * For whom this is not a job often knows someone who would like it. The message carries a short address of its own (a
 * code that starts with "deel-" in the setting 'site.links'), so the numbers show how many people come in this way.
 * Without such an address, or with one that does not open this page, the line is not there.
 */
function passOn({ site, landing, role, origin }) {
  const code = Object.keys(site.settings?.['site.links'] ?? {}).find((name) => name.startsWith('deel-') && shortLink(site, `/${name}`)?.startsWith(`/werk/${landing.slug}?`));
  if (!code) return '';
  // Whose vacancy it is stands in the message itself: a bare link with an amount in the preview looks like a scam.
  const message = `Is dit iets voor jou? ${role.job_title} bij ${settingsOf(site).company.short} in ${landing.city}, als bijbaan of fulltime: ${origin}/${code}`;
  return `<p class="pass">Ken je iemand die dit leuk vindt? <a href="${esc(`https://wa.me/?text=${encodeURIComponent(message)}`)}" target="_blank" rel="noopener">${ICON.whatsapp}Stuur het door via WhatsApp</a></p>`;
}

/**
 * "App of bel ons" in a text or an answer can be tapped: the word starts a message or a call. On a wide screen there
 * is no bar at the bottom, so the question that makes someone hesitate would otherwise end without a button in view.
 * "ons" belongs to the second link: more to tap, and a screen reader does not say it twice. The number is written out on
 * a wide screen only, as on the buttons: there you dial it on your phone.
 */
function talkLinks(html, { settings, whatsapp, pos }) {
  const { phone, phone_display: number } = settings.company;
  const link = (words) =>
    /app/i.test(words)
      ? `<a class="nb" href="${esc(whatsapp)}" target="_blank" rel="noopener" data-t="wa_click" data-pos="${pos}" aria-label="App ons via WhatsApp">${words}</a>`
      : `<a class="nb" href="tel:${esc(phone)}" data-t="wa_click" data-pos="bel-${pos}" aria-label="Bel ons: ${esc(number)}">${words}<span class="num"> (${esc(number)})</span></a>`;
  return html.replace(/\b(app|bel) of ((?:app|bel) ons)\b/gi, (_, first, second) => `${link(first)} of ${link(second)}`);
}

/**
 * The form on the page itself: a name and a number are enough, the team calls back. It opens from every button that says
 * "Solliciteer". Those buttons stay links to the form on the company website, so a browser that cannot open this one (or
 * a visitor who opens the link in a new tab) still gets somewhere. `job` and `place` are what the messages by WhatsApp say:
 * the one with everything that was filled in when sending fails, and the one for who hears nothing afterwards.
 */
function applyForm({ site, settings, job, place = '', whatsapp }) {
  if (!formOn(site)) return '';
  const field = (name, label, attributes, optional = false) =>
    `<div class="field"><label for="f-${name}">${label}${optional ? ' <span>(mag je overslaan)</span>' : ''}</label><input id="f-${name}" name="${name}" ${attributes}${optional ? '' : ' required'} aria-describedby="e-${name}"><p class="error" id="e-${name}"></p></div>`;
  const call = `<a class="btn btn-ghost" href="tel:${esc(settings.company.phone)}" data-t="wa_click" data-pos="bel-form">${ICON.phone}Bel ons<span class="num">${esc(settings.company.phone_display)}</span></a>`;
  const work = `${job.toLowerCase()}${place ? ` in ${place}` : ''}`;
  const after = `Hoi! Ik ben {naam} en heb op jullie vacaturepagina gesolliciteerd als ${work}. Kunnen jullie me op dit nummer bellen?`;
  return `<dialog class="apply" id="aanmelden" aria-labelledby="aanmelden-titel">
<button class="close" type="button" aria-label="Sluiten">${ICON.close}</button>
<form novalidate>
<h2 id="aanmelden-titel" tabindex="-1" autofocus>Solliciteer als ${esc(job.toLowerCase())}</h2>
<p class="sub">Laat je naam en nummer achter, dan bellen we je binnen 24 uur. Een cv is niet nodig.</p>
${field('naam', 'Je naam', 'type="text" autocomplete="name" autocapitalize="words" maxlength="80"')}
${field('nummer', 'Je telefoonnummer', 'type="tel" inputmode="tel" autocomplete="tel" maxlength="30"')}
${field('plaats', 'Je woonplaats', 'type="text" autocomplete="address-level2" autocapitalize="words" maxlength="60"', true)}
<fieldset><legend>Dagen per week <span>(mag je overslaan)</span></legend><div class="chips">${DAYS.map((days) => `<label><input type="radio" name="dagen" value="${esc(days)}"><span>${esc(days)}</span></label>`).join('')}</div></fieldset>
<div class="extra" aria-hidden="true"><label>Laat dit leeg <input name="tc_extra" tabindex="-1" autocomplete="off"></label></div>
<button class="btn btn-primary" type="submit" data-busy="Even geduld...">Verstuur mijn sollicitatie</button>
<p class="or">${talkLinks('Eerst een vraag? App of bel ons.', { settings, whatsapp, pos: 'form-open' })}</p>
<p class="fine">We gebruiken je gegevens alleen voor je sollicitatie. Lees onze <a href="${esc(websiteOf(settings))}/privacy" target="_blank" rel="noopener">privacyverklaring</a>.</p>
</form>
<div class="sent" tabindex="-1" hidden>
<h2>Gelukt<span data-name></span>!</h2>
<p class="sub">Je sollicitatie is verstuurd. We bellen je binnen 24 uur, ook in het weekend<span data-number></span>. Houd je telefoon dus bij de hand.</p>
<button class="btn btn-primary" type="button" data-close>Sluiten</button>
<p class="fine">Klopt je nummer niet? Of heb je na 24 uur nog niets gehoord? <a class="nb" href="https://wa.me/${esc(settings.company.whatsapp)}" target="_blank" rel="noopener" data-t="wa_click" data-pos="gelukt" data-after="${esc(after)}">App ons</a> of <a class="nb" href="tel:${esc(settings.company.phone)}" data-t="wa_click" data-pos="bel-gelukt">bel ${esc(settings.company.phone_display)}</a>.</p>
</div>
<div class="failed" tabindex="-1" hidden>
<h2>Versturen lukt nu niet</h2>
<p class="sub">App ons wat je hebt ingevuld, dan bellen we je binnen 24 uur. Het appje staat al klaar.</p>
<a class="btn btn-primary" href="${esc(whatsapp)}" target="_blank" rel="noopener" data-t="wa_click" data-pos="form" data-hello="${esc(`Hoi! Ik wil graag aan de slag als ${work}.`)}">${ICON.whatsapp}App mijn gegevens</a>
${call}
<p class="fine"><button class="link" type="button" data-again>Probeer het nog een keer</button></p>
</div>
</dialog>`;
}

/** The vacancy text as plain HTML, used for search engines and the Indeed feed. */
export function jobDescriptionHtml(content) {
  const parts = [];
  if (content.hero?.intro) parts.push(`<p>${esc(content.hero.intro.replace(/\*/g, ''))}</p>`);
  for (const section of content.sections ?? []) {
    if (section.type === 'text') {
      parts.push(`<p><strong>${esc(section.heading)}</strong></p>`, ...(section.body ?? []).map((p) => `<p>${esc(p)}</p>`));
    } else if (section.type === 'list') {
      parts.push(`<p><strong>${esc(section.heading)}</strong></p>`, `<ul>${(section.items ?? []).map((i) => `<li>${esc(i)}</li>`).join('')}</ul>`);
    } else if (section.type === 'steps') {
      parts.push(
        `<p><strong>${esc(section.heading)}</strong></p>`,
        `<ol>${(section.items ?? []).map((i) => `<li>${esc(i.title)}: ${esc(i.text)}</li>`).join('')}</ol>`,
      );
    }
  }
  // The key facts stand next to the text on the page: without them a reader in Google sees no days and no hours.
  for (const fact of content.facts ?? []) parts.push(`<p><strong>${esc(fact.label)}:</strong> ${esc(fact.value)}</p>`);
  return parts.join('');
}

export function jobPostingJsonLd({ settings, role, landing, content, pageUrl, origin, form = false }) {
  const types = role.employment_types ?? [];
  const applyHost = new URL(settings.apply.url).host;
  return {
    '@context': 'https://schema.org',
    '@type': 'JobPosting',
    title: role.job_title,
    description: jobDescriptionHtml(content),
    identifier: { '@type': 'PropertyValue', name: settings.company.name, value: landing.slug },
    datePosted: String(landing.published_at ?? new Date().toISOString()).slice(0, 10),
    ...(types.length ? { employmentType: types.length === 1 ? types[0] : types } : {}),
    hiringOrganization: {
      '@type': 'Organization',
      name: settings.company.name,
      sameAs: settings.company.url,
      logo: `${origin}/werk/_/favicon.png`,
    },
    jobLocation: {
      '@type': 'Place',
      // A page for a province names no town: where the teams go within it is not published.
      address: { '@type': 'PostalAddress', ...(landing.city !== landing.region ? { addressLocality: landing.city } : {}), addressRegion: landing.region, addressCountry: 'NL' },
    },
    // Only claim "apply on this site" when the form really is on the same site as the page.
    ...(form || applyHost === new URL(pageUrl).host ? { directApply: true } : {}),
    url: pageUrl,
  };
}

/** What people see of a link to a vacancy in WhatsApp or on Facebook. The words are those of the page itself (a test keeps
 *  them equal); after a change: node scripts/visuals.mjs site/public/werk/_ deelbeeld */
export const SHARE = {
  headline: '€300+ per dag',
  accent: 'als promotor',
  sub: 'Vast uurloon, met provisie erbovenop. Wat je op een dag verdient, hangt af van je resultaat.',
  // Under or next to the image, in the letters of the app itself. First what you do, because the image does not say it; then
  // how you are paid, because in a small preview the explanation on the image cannot be read.
  about: 'Je spreekt mensen aan, maakt ze enthousiast en helpt ze om klant te worden. Vast uurloon plus provisie. Altijd met je team, geen ervaring of cv nodig.',
};

/** The words are part of the name: change them and the old image no longer counts, not here and not in an app that remembers it. */
export const SHARE_IMAGE = `deelbeeld-${createHash('md5').update([SHARE.headline, SHARE.accent, SHARE.sub].join('|')).digest('hex').slice(0, 8)}.jpg`;

function head({ title, description, canonical, origin, noindex, jsonLd, vacancy = false }) {
  const image = vacancy
    ? { file: SHARE_IMAGE, alt: `${SHARE.headline} ${SHARE.accent}. ${SHARE.sub}` }
    : { file: 'og-default.jpg', alt: 'True Culture Marketing' };
  return `<!doctype html>
<html lang="nl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
${noindex ? '<meta name="robots" content="noindex, nofollow">' : `<link rel="canonical" href="${esc(canonical)}">`}
<meta name="theme-color" content="#050505">
<meta property="og:type" content="website">
<meta property="og:locale" content="nl_NL">
<meta property="og:site_name" content="True Culture Marketing">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(vacancy ? SHARE.about : description)}">
<meta property="og:url" content="${esc(canonical)}">
<meta property="og:image" content="${esc(origin)}/werk/_/${image.file}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(image.alt)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/werk/_/favicon.png">
<link rel="apple-touch-icon" href="/werk/_/apple-icon.png">
<link rel="preload" href="/werk/_/fonts/archivo.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/werk/_/fonts/inter.woff2" as="font" type="font/woff2" crossorigin>
<style>${CSS}</style>
${(jsonLd ?? []).map((data) => `<script type="application/ld+json">${jsonForScript(data)}</script>`).join('\n')}
</head>`;
}

function topBar(settings, cta) {
  return `<header class="top"><div class="wrap">
<a class="logo" href="/werk" aria-label="${esc(settings.company.name)}: alle vacatures"><img src="/werk/_/wordmark.png" width="103" height="40" alt="${esc(settings.company.name)}"></a>
${cta ?? ''}
</div></header>`;
}

/**
 * What we tell visitors about measuring. It must match what the site really does: two cookies (see
 * VISITOR_COOKIE and SOURCE_COOKIE in api/app.js), nothing stored that names a person, and no measuring at
 * all for browsers that ask not to be followed and for visitors who switch it off (OFF_COOKIE).
 */
/** The line above the headline: a word with a hyphen ("in-store") and the place never break in two, and the dot never starts a line. */
const eyebrowHtml = (text) => {
  const [job, place] = String(text).split(' · ');
  const keep = (part) => esc(part).replace(/\S*-\S*/g, (word) => `<span class="nb">${word}</span>`);
  return place ? `${keep(job)}&nbsp;· <span class="nb">${esc(place)}</span>` : keep(job);
};

export const measureNotice = (company, form = false) =>
  `We meten hoe deze pagina's worden gebruikt, zodat we ze kunnen verbeteren: welke pagina je bekijkt, hoe ver je leest, op welke knoppen, links en vragen je klikt, of je een telefoon of computer gebruikt en via welke link je kwam. Je ziet één van de versies van een pagina die we met elkaar vergelijken. Daarvoor plaatsen we twee cookies: één met een willekeurig nummer (90 dagen) en één die onthoudt via welke link je kwam (tot je de browser sluit). In die meting staat geen naam, e-mailadres of IP-adres, en er zijn geen advertentie- of volgcookies van andere partijen. Vraagt je browser om niet gevolgd te worden, dan meten we niets en plaatsen we geen cookies. Je kunt de meting ook zelf uitzetten met de link hieronder: dan onthouden we alleen die keuze, in één cookie (1 jaar). We bewaren deze metingen 12 maanden. ${form ? 'Solliciteer je op deze pagina, dan mailen we wat je invult naar ons team. We zetten erbij welke pagina en versie je zag en via welke link je kwam. De meting telt je sollicitatie mee: wanneer, vanaf welke pagina, versie en link, en op wat voor apparaat. Wat je invult, staat daar niet in, wel een kenmerk dat ook in die e-mail staat. Meten we je niet, dan staat in die e-mail alleen wat je invult en welke vacature je zag. We tellen dan alleen dat er die dag een sollicitatie was.' : `Solliciteer je, dan geven we aan het sollicitatieformulier door via welke pagina, versie en link je kwam. Op deze pagina's vul je geen gegevens in: dat doe je pas op het sollicitatieformulier van ${company.short || company.name}.`} App of bel je ons, dan zien we je telefoonnummer. Wat we met de gegevens van je sollicitatie doen, staat in onze privacyverklaring. Vragen over deze meting? Mail of app ons.`;

function footer(settings, form) {
  const c = settings.company;
  const privacy = `${esc(websiteOf(settings))}/privacy`;
  return `<footer><div class="wrap">
<div class="cols">
<div><strong>${esc(c.name)}</strong><p>${esc(c.tagline)}</p></div>
<div><strong>Contact</strong><p><a href="mailto:${esc(c.email)}">${esc(c.email)}</a><br><a href="tel:${esc(c.phone)}" data-t="wa_click" data-pos="bel-footer">${esc(c.phone_display)}</a></p></div>
<div><strong>Meer weten</strong><p><a href="/werk">Alle vacatures</a><br><a href="${esc(websiteOf(settings))}">Website van ${esc(c.short || c.name)}</a><br><a href="${privacy}">Privacyverklaring</a></p></div>
</div>
<p class="fine">${body(measureNotice(c, form)).replace('privacyverklaring', `<a href="${privacy}">$&</a>`)}</p>
<p class="fine"><a href="/werk/niet-meten" rel="nofollow">Zet de meting uit</a></p>
<p class="fine">© ${new Date().getFullYear()} ${esc(c.name)}</p>
</div></footer>`;
}

/** Where the visitor came from, for the form on the page: source, medium, campaign and content, in this order. */
const cameBy = (attribution) => ['source', 'medium', 'campaign', 'content'].map((key) => attribution?.[key] ?? '');

function scripts(page, nonce) {
  return `<script nonce="${esc(nonce)}">window.__tcw=${jsonForScript(page)}</script>
<script nonce="${esc(nonce)}">${CLIENT_JS}</script>`;
}

function listCards(sections) {
  return `<div class="cards">${sections
    .map(
      (s) => `<div class="card"><h3>${esc(s.heading)}</h3><ul>${(s.items ?? [])
        .map((item) => `<li>${ICON.check}${body(item)}</li>`)
        .join('')}</ul></div>`,
    )
    .join('')}</div>`;
}

/** A page for a search phrase (in_feed: false) tells about a vacancy that has a page of its own: found in Google, but no vacancy data and no tile. */
export const isVacancyOfItsOwn = (landing) => landing.indexable !== false && landing.in_feed !== false;

/** One vacancy page: a role in a city, in the variant chosen for this visitor. */
export function renderLanding({ site, landing, role, variant, attribution, origin, preview, track, nonce }) {
  const settings = settingsOf(site);
  const vars = { stad: landing.city, provincie: landing.region, functie: role.job_title };
  const content = fill(variant.content, vars);
  const pageUrl = `${origin}/werk/${landing.slug}`;
  const apply = applyUrl(settings, role, landing, variant, attribution);
  const whatsapp = whatsappUrl(settings, vars);
  const hero = content.hero ?? {};
  const cta = hero.cta || 'Solliciteer in 2 minuten';

  const applyButton = (pos, cls = 'btn btn-primary', extra = '', label = cta) =>
    `<a class="${cls}" href="${esc(apply)}" data-t="cta_click" data-pos="${pos}"${extra}>${esc(label)} ${ICON.arrow}</a>`;
  // The form, a message and a call count the same. `lead_contact` says which one is the large button (form or app)
  // and the yellow button in the top bar; the other two stand directly under the large one, equally large.
  const appFirst = content.lead_contact === 'app';
  const applySmall = (pos) => `<a class="btn btn-ghost" href="${esc(apply)}" data-t="cta_click" data-pos="${pos}">${ICON.pencil}Solliciteer</a>`;
  const lead = (pos, cls = 'btn-primary', extra = '') => (appFirst ? appButton({ whatsapp, pos, label: hero.whatsapp, cls, extra }) : applyButton(pos, `btn ${cls}`, extra));
  const linked = (html, pos) => talkLinks(html, { settings, whatsapp, pos });
  const others = (pos) => `<div class="talk">${appFirst ? applySmall(pos) : appButton({ whatsapp, pos, label: hero.whatsapp })}${callButton({ settings, pos, label: hero.call })}</div>`;
  /** The three ways to get in touch, the same at the top, halfway and (without the note) at the bottom of the page. */
  const contact = (pos, cls, place = '', extra = '') =>
    `<div class="actions${place ? ` ${place}` : ''}">${lead(pos, cls, extra)}${hero.cta_note ? `<p class="note">${esc(hero.cta_note)}</p>` : ''}${others(pos)}</div>`;
  const bar = appFirst
    ? `${appButton({ whatsapp, pos: 'sticky', label: 'App ons', cls: 'btn-primary' })}<a class="btn btn-ghost" href="${esc(apply)}" data-t="cta_click" data-pos="sticky">Solliciteer</a>`
    : `${applyButton('sticky', 'btn btn-primary', '', 'Solliciteer')}${appButton({ whatsapp, pos: 'sticky', label: hero.whatsapp, round: true })}`;

  // Lists that follow each other (what you do / what we ask / what you get) are shown side by side.
  const blocks = [];
  let afterLists = false;
  let steps = 0;
  const sections = content.sections ?? [];
  for (let i = 0; i < sections.length; i++) {
    const section = sections[i];
    if (section.type === 'list') {
      const group = [section];
      while (sections[i + 1]?.type === 'list') group.push(sections[++i]);
      blocks.push(`<section class="light"><div class="wrap">
<p class="kicker">${esc(content.lists_kicker || 'De vacature')}</p>
<h2>${esc(content.lists_heading || 'Dit kun je verwachten')}</h2>
${listCards(group)}
${contact('mid', 'btn-dark', 'mid')}
</div></section>`);
      afterLists = true;
    } else if (section.type === 'text') {
      // style "box": a short block that must not be missed, such as what you earn.
      const box = section.style === 'box';
      blocks.push(`<section class="${[afterLists ? 'dark2' : '', box ? 'boxed' : ''].filter(Boolean).join(' ')}"><div class="wrap">${box ? '<div class="box">' : ''}
<h2>${esc(section.heading)}</h2>
<div class="prose sub">${(section.body ?? []).map((p) => `<p>${linked(body(p), 'text')}</p>`).join('')}</div>
${box ? '</div>' : ''}</div></section>`);
    } else if (section.type === 'steps') {
      blocks.push(`<section${steps++ % 2 ? ' class="dark2"' : ''}><div class="wrap">
<p class="kicker">${esc(section.kicker || 'Solliciteren')}</p>
<h2>${esc(section.heading)}</h2>
${section.intro ? `<p class="sub">${esc(section.intro)}</p>` : ''}
<ol class="steps">${(section.items ?? []).map((s) => `<li><strong>${esc(s.title)}</strong><span>${body(s.text)}</span></li>`).join('')}</ol>
</div></section>`);
    } else if (section.type === 'faq') {
      blocks.push(`<section class="light"><div class="wrap">
<p class="kicker">Veelgestelde vragen</p>
<h2>${esc(section.heading)}</h2>
<div class="faq">${(section.items ?? [])
        .map((f, n) => `<details data-q="${n + 1}"><summary>${esc(f.q)}</summary><p>${linked(body(f.a), 'faq')}</p></details>`)
        .join('')}</div>
${section.note ? `<p class="faq-note">${linked(esc(section.note), 'faq')}</p>` : ''}
</div></section>`);
    }
  }

  const closing = content.closing ?? {};
  const html = `${head({
    title: content.seo?.title || `${role.job_title} in ${landing.city} | True Culture`,
    description: content.seo?.description || hero.intro || '',
    canonical: pageUrl,
    origin,
    vacancy: true,
    noindex: preview || landing.indexable === false,
    // A page that is not for search engines, or not for job boards (in_feed), repeats a vacancy that has its own page: no
    // second set of vacancy data.
    jsonLd: preview || !isVacancyOfItsOwn(landing) ? [] : [jobPostingJsonLd({ settings, role, landing, content, pageUrl, origin, form: formOn(site) })],
  })}
<body class="has-sticky">
<a class="skip" href="#inhoud">Naar inhoud</a>
${preview ? '<div class="preview">Voorbeeld: deze versie staat nog niet live en wordt niet meegeteld.</div>' : ''}
${topBar(settings, appFirst ? appButton({ whatsapp, pos: 'top', label: 'App ons', cls: 'btn-primary', size: ' btn-sm' }) : `<a class="btn btn-primary btn-sm" href="${esc(apply)}" data-t="cta_click" data-pos="top">Solliciteer</a>`)}
<main id="inhoud">
<section class="hero"><div class="wrap hero-grid">
<div>
<nav class="crumbs" aria-label="Kruimelpad"><a href="/werk">Vacatures</a> / ${esc(role.name)} / ${esc(landing.city)}</nav>
<h1><span class="eyebrow">${eyebrowHtml(hero.eyebrow || `${role.job_title} · ${landing.city}`)}</span> ${rich(hero.h1 || role.job_title)}</h1>
<p class="lead">${rich(hero.intro || '')}</p>
${contact('hero', 'btn-primary', '', ' data-first-cta')}
<ul class="trust">${(content.trust ?? []).map((t) => `<li>${ICON.check}${esc(t)}</li>`).join('')}</ul>
</div>
<dl class="facts" aria-label="De vacature in het kort">${(content.facts ?? []).map((f) => `<div><dt>${esc(f.label)}</dt><dd>${body(f.value)}</dd></div>`).join('')}</dl>
</div></section>
${blocks.join('\n')}
<section class="cta-band"><div class="wrap">
<h2>${esc(closing.heading || 'Zin om te beginnen?')}</h2>
<p>${body(closing.text || '')}</p>
<div class="actions">${lead('bottom', 'btn-dark')}${others('bottom')}</div>
${passOn({ site, landing, role, origin })}
</div></section>
</main>
${footer(settings, formOn(site))}
<div class="sticky${appFirst ? ' app-first' : ''}">${bar}${callButton({ settings, pos: 'sticky', label: hero.call, round: true })}</div>
${applyForm({ site, settings, job: role.job_title, place: landing.city, whatsapp })}
${scripts({ l: landing.slug, r: role.slug, v: variant.id, o: cameBy(attribution), preview: Boolean(preview), track: Boolean(track) }, nonce)}
</body></html>`;
  return html;
}

/**
 * The overview. With one role every region gets a tile of its own, so the choice is one tap; with more roles
 * there is a card per role with its regions. Pages that are only meant for links in posts are not listed.
 */
export function renderIndex({ site, origin, controlByRole, attribution, track, nonce }) {
  const settings = settingsOf(site);
  const index = settings.index;
  const apply = generalApplyUrl(settings, attribution);
  const whatsapp = `https://wa.me/${settings.company.whatsapp}?text=${encodeURIComponent(index.whatsapp_text || 'Hoi! Ik zag jullie vacatures en heb een vraag.')}`;
  const talk = (options) => appButton({ whatsapp, label: index.whatsapp, ...options }) + callButton({ settings, label: index.call, ...options });
  const roles = site.roles
    .map((role) => ({ role, landings: site.landings.filter((l) => l.role_slug === role.slug && isVacancyOfItsOwn(l)).sort((a, b) => a.sort_order - b.sort_order) }))
    .filter((entry) => entry.landings.length && controlByRole[entry.role.slug]);

  const tiles = ({ role, landings }) =>
    landings
      .map((l) => {
        const text = fill(controlByRole[role.slug].content.card?.text ?? '', { stad: l.city, provincie: l.region, functie: role.job_title });
        return `<a class="region" href="/werk/${esc(l.slug)}" data-t="nav_click" data-pos="index" aria-label="${esc(role.name)} in ${esc(l.city)}: bekijk de vacature"><span><strong>${esc(l.city)}</strong><span class="region-text">${esc(text)}</span></span><span class="go">${ICON.arrow}</span></a>`;
      })
      .join('');
  const cards = roles
    .map(({ role, landings }) => {
      const card = controlByRole[role.slug].content.card ?? {};
      return `<article class="role"><h2 style="font-size:2rem">${esc(role.name)}</h2>
<p>${esc(card.text || '')}</p>
<ul class="cities">${landings
        .map((l) => `<li><a class="btn btn-ghost btn-sm" href="/werk/${esc(l.slug)}" data-t="nav_click" data-pos="index" aria-label="${esc(role.name)} in ${esc(l.city)}">${esc(l.city)} ${ICON.arrow}</a></li>`)
        .join('')}</ul></article>`;
    })
    .join('');

  const none = 'Er staan op dit moment geen vacatures open. Kijk binnenkort nog eens.';
  return `${head({ title: index.seo.title, description: roles.length ? index.seo.description : none, canonical: `${origin}/werk`, origin, vacancy: roles.length > 0 })}
<body>
<a class="skip" href="#inhoud">Naar inhoud</a>
${topBar(settings, `<div class="top-talk">${talk({ pos: 'index-top', round: true, size: ' btn-sm' })}</div>`)}
<main id="inhoud">
<section class="hero"><div class="wrap">
<p class="eyebrow">${esc(index.eyebrow)}</p>
<h1>${rich(index.h1)}</h1>
<p class="lead">${rich(index.intro)}</p>
${cards && index.jump ? `<p class="jump"><a href="#solliciteer">${esc(index.jump)}</a></p>` : ''}
${cards ? (roles.length === 1 ? `<div class="regions">${tiles(roles[0])}</div>` : `<div class="roles">${cards}</div>`) : `<p class="lead">${none}</p>`}
${cards ? `<div class="undecided" id="solliciteer"><h2>${esc(index.apply_heading || 'Liever meteen solliciteren?')}</h2>
<p class="sub">${body(index.apply_text || 'Solliciteer in 2 minuten. In het eerste gesprek kijken we samen wat bij je past.')}</p>
<div class="actions"><a class="btn btn-primary" href="${esc(apply)}" data-t="cta_click" data-pos="index">${esc(index.cta || 'Solliciteer in 2 minuten')} ${ICON.arrow}</a><p class="note">${esc(index.cta_note || 'Geen cv nodig. We bellen je binnen 24 uur.')}</p><div class="talk">${talk({ pos: 'index' })}</div></div></div>` : ''}
</div></section>
</main>
${footer(settings, formOn(site))}
${cards ? applyForm({ site, settings, job: roles[0].role.job_title, whatsapp }) : ''}
${scripts({ l: null, r: null, v: null, o: cameBy(attribution), preview: false, track: Boolean(track) }, nonce)}
</body></html>`;
}

/** A page with one message. `eyebrow` is the short line above the title, `second` the button next to "all vacancies". */
export function renderMessage({ site, origin, title, text, status, eyebrow = String(status), second }) {
  const settings = settingsOf(site ?? {});
  return `${head({ title: `${title} | True Culture`, description: text, canonical: `${origin}/werk`, origin, noindex: true })}
<body>
${topBar(settings, '')}
<main id="inhoud"><section class="hero"><div class="wrap">
<p class="eyebrow">${esc(eyebrow)}</p>
<h1>${esc(title)}</h1>
<p class="lead">${esc(text)}</p>
<div class="actions"><a class="btn btn-primary" href="/werk">Bekijk alle vacatures ${ICON.arrow}</a><a class="btn btn-ghost" href="${esc(second?.href ?? websiteOf(settings))}">${esc(second?.label ?? 'Naar de website')}</a></div>
</div></section></main>
${footer(settings, formOn(site))}
</body></html>`;
}

/** What a visitor sees after switching measuring off (or on again) with the link in the footer. */
export const renderMeasureSwitch = ({ site, origin, on }) =>
  renderMessage({
    site,
    origin,
    eyebrow: 'Meting',
    ...(on
      ? {
          title: 'De meting staat weer aan',
          text: "Dank je wel. Zo zien we hoe onze vacaturepagina's worden gebruikt en wat er beter kan. Uitzetten kan altijd weer, onderaan elke pagina.",
          second: { href: '/werk/niet-meten', label: 'Zet de meting uit' },
        }
      : {
          title: 'De meting staat uit',
          text: 'In deze browser meten we je bezoek niet meer. De cookies van de meting zijn verwijderd; één cookie onthoudt een jaar lang alleen deze keuze.',
          second: { href: '/werk/niet-meten?weer=aan', label: 'Zet de meting weer aan' },
        }),
  });

/**
 * Renders every live vacancy page in every live variant and reports what is wrong with it. This is the
 * site checking itself: the daily run reads the short result instead of downloading every page.
 */
export function selfCheck({ site, origin }) {
  const settings = settingsOf(site);
  const problems = [];
  const pages = [];
  // One address to forward a vacancy puts the line on its page: then every page should have it.
  const forwards = Object.keys(site.settings?.['site.links'] ?? {}).some((code) => code.startsWith('deel-'));
  for (const landing of site.landings.filter((l) => l.status === 'live')) {
    const role = site.roles.find((r) => r.slug === landing.role_slug);
    const variants = site.variants.filter((v) => v.role_slug === landing.role_slug && v.status === 'live');
    // A page without a version, or one that cannot be built, was not looked at: that is not a yes.
    let forward = forwards && Boolean(role) && variants.length > 0;
    const fail = (key, text) => problems.push(`${landing.slug} ${key}: ${text}`);
    if (!role) problems.push(`${landing.slug}: functie ${landing.role_slug} ontbreekt`);
    if (!variants.length) problems.push(`${landing.slug}: geen live variant`);
    if (variants.filter((v) => v.is_control).length !== 1) problems.push(`${landing.slug}: er hoort precies één controlevariant live te staan`);
    for (const variant of role ? variants : []) {
      let html;
      try {
        html = renderLanding({ site, landing, role, variant, attribution: { source: 'direct', medium: '', campaign: '', content: '' }, origin, preview: false, track: false, nonce: 'check' });
      } catch (error) {
        forward = false;
        fail(variant.key, `pagina kan niet worden opgebouwd (${error.message})`);
        continue;
      }
      const text = html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '');
      if (!/<h1><span class="eyebrow">(?:[^<]+|<span class="nb">[^<]+<\/span>)+<\/span>\s*[^<\s]/.test(text)) fail(variant.key, 'kop ontbreekt');
      if (/\{(stad|provincie|functie)\}/.test(text)) fail(variant.key, 'een invulplek is niet ingevuld');
      if (!text.includes(landing.city)) fail(variant.key, 'de plaats staat niet op de pagina');
      const apply = /href="([^"]+)" data-t="cta_click" data-pos="hero"/.exec(text)?.[1]?.replaceAll('&amp;', '&');
      try {
        const url = new URL(apply);
        if (url.origin + url.pathname !== settings.apply.url) fail(variant.key, 'de sollicitatieknop wijst niet naar het formulier');
        if (!role.apply_slug || url.searchParams.get('vacature') !== role.apply_slug) fail(variant.key, 'de sollicitatieknop opent de verkeerde vacature');
        if (url.searchParams.get('utm_campaign') !== landing.slug || !url.searchParams.get('utm_content')?.startsWith(variant.key)) fail(variant.key, 'pagina of variant ontbreekt in de sollicitatielink');
      } catch {
        fail(variant.key, 'de sollicitatieknop ontbreekt');
      }
      if (!/href="https:\/\/wa\.me\/\d+[^"]*"[^>]* data-pos="hero"/.test(text)) fail(variant.key, 'de knop om te appen ontbreekt');
      if (!/href="tel:\+\d+"[^>]* data-pos="bel-hero"/.test(text)) fail(variant.key, 'de knop om te bellen ontbreekt');
      if (formOn(site) && !/<dialog class="apply"[\s\S]*name="naam"[\s\S]*name="nummer"[\s\S]*type="submit"[\s\S]*<\/dialog>/.test(text)) fail(variant.key, 'het formulier op de pagina ontbreekt');
      if (forwards && !text.includes('<p class="pass">')) {
        forward = false;
        fail(variant.key, 'de regel om de vacature door te sturen ontbreekt');
      }
      if (!isVacancyOfItsOwn(landing)) {
        if (html.includes('application/ld+json')) fail(variant.key, 'deze pagina hoort geen eigen vacaturegegevens voor zoekmachines te hebben');
        continue;
      }
      try {
        const job = JSON.parse(/<script type="application\/ld\+json">([\s\S]+?)<\/script>/.exec(html)[1]);
        for (const field of ['title', 'description', 'datePosted', 'hiringOrganization', 'jobLocation']) if (!job[field]) fail(variant.key, `vacaturegegevens voor zoekmachines missen ${field}`);
        if (job.jobLocation?.address?.addressRegion !== landing.region) fail(variant.key, 'vacaturegegevens voor zoekmachines noemen een andere regio');
      } catch {
        fail(variant.key, 'vacaturegegevens voor zoekmachines ontbreken of zijn ongeldig');
      }
    }
    pages.push({ slug: landing.slug, variants: variants.map((v) => v.key).sort().join(''), forward });
  }
  // A short address in a message or on paper must keep opening a page that is live.
  const live = new Set(pages.map((page) => page.slug));
  for (const code of Object.keys(site.settings?.['site.links'] ?? {})) {
    const target = shortLink(site, `/${code}`);
    const slug = target?.split('?')[0].split('/')[2];
    if (!target || (slug && !live.has(slug) && !live.has(site.settings['site.redirects']?.[slug]))) problems.push(`korte link ${code}: opent geen pagina die live staat`);
  }
  return { pages, problems };
}
