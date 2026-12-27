// Turns the vacancy content from the database into HTML pages.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { esc, fill, jsonForScript } from './util.js';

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
  arrow: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  whatsapp: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.5 8.5 0 0 1-12.6 7.4L3 20.5l1.7-5.1A8.5 8.5 0 1 1 21 11.5Z"/><path d="M9.5 9c.2 2.8 2.7 5.3 5.5 5.5"/></svg>',
};

/** Escaped text in which *stars* mark the words to highlight. */
const rich = (text) => esc(text).replace(/\*([^*]+)\*/g, '<em>$1</em>');

/** Running text: a word with a short part before the hyphen ("e-mailadres", "in-store") is never broken in two. */
const body = (text) => esc(text).replace(/(^|[\s(])([\p{L}\d]{1,2}-[\p{L}\d]+)/gu, '$1<span class="nb">$2</span>');

export const DEFAULTS = {
  company: {
    name: 'True Culture Marketing',
    short: 'True Culture',
    url: 'https://trueculture.nl',
    email: 'info@trueculture.nl',
    phone: '+31642787443',
    phone_display: '+31 6 42787443',
    whatsapp: '31642787443',
    privacy_url: 'https://trueculture.nl/privacy',
    tagline: 'We werven klanten voor verschillende opdrachtgevers in Groningen, Friesland en Drenthe.',
  },
  apply: {
    url: 'https://trueculture.nl/solliciteren',
    whatsapp_text: 'Hoi! Ik zag de vacature {functie} in {stad} en heb een vraag.',
  },
  index: {
    seo: {
      title: 'Vacatures promotor in Groningen, Friesland en Drenthe | True Culture',
      description: 'Bijbaan of fulltime als promotor in Noord-Nederland. Kies je regio, bekijk de vacature en solliciteer in 2 minuten. Geen cv nodig.',
    },
    eyebrow: 'Vacatures in Noord-Nederland',
    h1: 'Kies je werk en *je regio*',
    intro: 'Je gaat met je team op pad, voert gesprekken aan de deur, op straat of op evenementen en helpt mensen om klant te worden. Geen ervaring nodig: je krijgt een training. Je verdient per resultaat.',
    jump: 'Weet je het nog niet? Solliciteer direct',
    apply_heading: 'Twijfel je nog over de functie?',
    apply_text: 'Solliciteer in 2 minuten en geef aan hoeveel dagen per week je beschikbaar bent. In het eerste gesprek kijken we samen wat past.',
    cta: 'Solliciteer in 2 minuten',
    cta_note: 'Geen cv nodig. We bellen je binnen 24 uur.',
    whatsapp: 'Eerst een vraag? App ons',
    whatsapp_short: 'App ons',
    whatsapp_text: 'Hoi! Ik zag jullie vacatures en heb een vraag.',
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
  const pay = (content.facts ?? []).find((f) => /verdien|beloning|salaris/i.test(f.label));
  if (pay) parts.push(`<p><strong>${esc(pay.label)}:</strong> ${esc(pay.value)}</p>`);
  return parts.join('');
}

export function jobPostingJsonLd({ settings, role, landing, content, pageUrl, origin }) {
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
    ...(applyHost === new URL(pageUrl).host ? { directApply: true } : {}),
    url: pageUrl,
  };
}

function head({ title, description, canonical, origin, noindex, jsonLd }) {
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
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${esc(canonical)}">
<meta property="og:image" content="${esc(origin)}/werk/_/og-default.jpg">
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
 * all for browsers that ask not to be followed.
 */
/** The line above the headline: a word with a hyphen ("in-store") and the place never break in two, and the dot never starts a line. */
const eyebrowHtml = (text) => {
  const [job, place] = String(text).split(' · ');
  const keep = (part) => esc(part).replace(/\S*-\S*/g, (word) => `<span class="nb">${word}</span>`);
  return place ? `${keep(job)}&nbsp;· <span class="nb">${esc(place)}</span>` : keep(job);
};

export const measureNotice = (company) =>
  `We meten hoe deze pagina's worden gebruikt, zodat we ze kunnen verbeteren: welke pagina je bekijkt, hoe ver je leest, op welke knoppen en vragen je klikt, of je een telefoon of computer gebruikt en via welke link je kwam. Je ziet één van de versies van een pagina die we met elkaar vergelijken. Daarvoor plaatsen we twee cookies: één met een willekeurig nummer (90 dagen) en één die onthoudt via welke link je kwam (tot je de browser sluit). In die meting staat geen naam, e-mailadres of IP-adres, en er zijn geen advertentie- of volgcookies van andere partijen. Vraagt je browser om niet gevolgd te worden, dan meten we niets en plaatsen we geen cookies. We bewaren deze metingen 12 maanden. Solliciteer je, dan geven we aan het sollicitatieformulier door via welke pagina, versie en link je kwam. Je gegevens vul je pas in op het sollicitatieformulier van ${company.short || company.name}. Vragen over deze meting? Mail of app ons.`;

function footer(settings) {
  const c = settings.company;
  return `<footer><div class="wrap">
<div class="cols">
<div><strong>${esc(c.name)}</strong><p>${esc(c.tagline)}</p></div>
<div><strong>Contact</strong><p><a href="mailto:${esc(c.email)}">${esc(c.email)}</a><br><a href="tel:${esc(c.phone)}">${esc(c.phone_display)}</a></p></div>
<div><strong>Meer weten</strong><p><a href="/werk">Alle vacatures</a><br><a href="${esc(c.url)}">${esc(c.url.replace(/^https?:\/\//, ''))}</a><br><a href="${esc(c.privacy_url)}">Privacyverklaring van trueculture.nl</a></p></div>
</div>
<p class="fine">${body(measureNotice(c))}</p>
<p class="fine">© ${new Date().getFullYear()} ${esc(c.name)}</p>
</div></footer>`;
}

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

  const applyButton = (pos, cls = 'btn btn-primary', extra = '') =>
    `<a class="${cls}" href="${esc(apply)}" data-t="cta_click" data-pos="${pos}"${extra}>${esc(cta)} ${ICON.arrow}</a>`;
  const whatsappButton = (pos, cls = 'btn btn-ghost') =>
    `<a class="${cls}" href="${esc(whatsapp)}" target="_blank" rel="noopener" data-t="wa_click" data-pos="${pos}">${ICON.whatsapp} ${esc(hero.whatsapp || 'Eerst een vraag? App ons')}</a>`;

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
<div class="mid-cta">${applyButton('mid', 'btn btn-dark')}<span class="sub" style="margin:0">${esc(hero.cta_note || '')}</span></div>
</div></section>`);
      afterLists = true;
    } else if (section.type === 'text') {
      // style "box": a short block that must not be missed, such as what you earn.
      const box = section.style === 'box';
      blocks.push(`<section class="${[afterLists ? 'dark2' : '', box ? 'boxed' : ''].filter(Boolean).join(' ')}"><div class="wrap">${box ? '<div class="box">' : ''}
<h2>${esc(section.heading)}</h2>
<div class="prose sub">${(section.body ?? []).map((p) => `<p>${body(p)}</p>`).join('')}</div>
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
        .map((f, n) => `<details data-q="${n + 1}"><summary>${esc(f.q)}</summary><p>${body(f.a)}</p></details>`)
        .join('')}</div>
${section.note ? `<p class="faq-note">${esc(section.note)}</p>` : ''}
</div></section>`);
    }
  }

  const closing = content.closing ?? {};
  const html = `${head({
    title: content.seo?.title || `${role.job_title} in ${landing.city} | True Culture`,
    description: content.seo?.description || hero.intro || '',
    canonical: pageUrl,
    origin,
    noindex: preview || landing.indexable === false,
    jsonLd: preview ? [] : [jobPostingJsonLd({ settings, role, landing, content, pageUrl, origin })],
  })}
<body class="has-sticky">
<a class="skip" href="#inhoud">Naar inhoud</a>
${preview ? '<div class="preview">Voorbeeld: deze versie staat nog niet live en wordt niet meegeteld.</div>' : ''}
${topBar(settings, `<a class="btn btn-primary btn-sm" href="${esc(apply)}" data-t="cta_click" data-pos="top">Solliciteer</a>`)}
<main id="inhoud">
<section class="hero"><div class="wrap hero-grid">
<div>
<nav class="crumbs" aria-label="Kruimelpad"><a href="/werk">Vacatures</a> / ${esc(role.name)} / ${esc(landing.city)}</nav>
<h1><span class="eyebrow">${eyebrowHtml(hero.eyebrow || `${role.job_title} · ${landing.city}`)}</span> ${rich(hero.h1 || role.job_title)}</h1>
<p class="lead">${rich(hero.intro || '')}</p>
<div class="actions">${applyButton('hero', 'btn btn-primary', ' data-first-cta')}${hero.cta_note ? `<p class="note">${esc(hero.cta_note)}</p>` : ''}${whatsappButton('hero')}</div>
<ul class="trust">${(content.trust ?? []).map((t) => `<li>${ICON.check}${esc(t)}</li>`).join('')}</ul>
</div>
<dl class="facts" aria-label="De vacature in het kort">${(content.facts ?? []).map((f) => `<div><dt>${esc(f.label)}</dt><dd>${body(f.value)}</dd></div>`).join('')}</dl>
</div></section>
${blocks.join('\n')}
<section class="cta-band"><div class="wrap">
<h2>${esc(closing.heading || 'Zin om te beginnen?')}</h2>
<p>${esc(closing.text || '')}</p>
<div class="actions">${applyButton('bottom', 'btn btn-dark')}${whatsappButton('bottom')}</div>
</div></section>
</main>
${footer(settings)}
<div class="sticky">${applyButton('sticky')}<a class="btn btn-wa" href="${esc(whatsapp)}" target="_blank" rel="noopener" data-t="wa_click" data-pos="sticky">${ICON.whatsapp}<span class="sr">Stel je vraag via WhatsApp</span></a></div>
${scripts({ l: landing.slug, r: role.slug, v: variant.id, preview: Boolean(preview), track: Boolean(track) }, nonce)}
</body></html>`;
  return html;
}

/** The overview: every role with the cities it is open in. */
export function renderIndex({ site, origin, controlByRole, attribution, track, nonce }) {
  const settings = settingsOf(site);
  const index = settings.index;
  const apply = generalApplyUrl(settings, attribution);
  const whatsapp = `https://wa.me/${settings.company.whatsapp}?text=${encodeURIComponent(index.whatsapp_text || 'Hoi! Ik zag jullie vacatures en heb een vraag.')}`;
  const roles = site.roles
    .map((role) => ({ role, landings: site.landings.filter((l) => l.role_slug === role.slug).sort((a, b) => a.sort_order - b.sort_order) }))
    .filter((entry) => entry.landings.length && controlByRole[entry.role.slug]);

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

  return `${head({ title: index.seo.title, description: index.seo.description, canonical: `${origin}/werk`, origin })}
<body>
<a class="skip" href="#inhoud">Naar inhoud</a>
${topBar(settings, `<a class="btn btn-ghost btn-sm" href="${esc(whatsapp)}" target="_blank" rel="noopener" data-t="wa_click" data-pos="index-top" aria-label="App ons: stel je vraag via WhatsApp">${ICON.whatsapp} ${esc(index.whatsapp_short || 'App ons')}</a>`)}
<main id="inhoud">
<section class="hero"><div class="wrap">
<p class="eyebrow">${esc(index.eyebrow)}</p>
<h1>${rich(index.h1)}</h1>
<p class="lead">${rich(index.intro)}</p>
${cards && index.jump ? `<p class="jump"><a href="#solliciteer">${esc(index.jump)}</a></p>` : ''}
${cards ? `<div class="roles">${cards}</div>` : '<p class="lead">Er staan op dit moment geen vacatures open. Kijk binnenkort nog eens.</p>'}
${cards ? `<div class="undecided" id="solliciteer"><h2>${esc(index.apply_heading || 'Twijfel je nog over de functie?')}</h2>
<p class="sub">${esc(index.apply_text || 'Solliciteer in 2 minuten. In het eerste gesprek kijken we samen wat bij je past.')}</p>
<div class="actions"><a class="btn btn-primary" href="${esc(apply)}" data-t="cta_click" data-pos="index">${esc(index.cta || 'Solliciteer in 2 minuten')} ${ICON.arrow}</a><p class="note">${esc(index.cta_note || 'Geen cv nodig. We bellen je binnen 24 uur.')}</p><a class="btn btn-ghost" href="${esc(whatsapp)}" target="_blank" rel="noopener" data-t="wa_click" data-pos="index">${ICON.whatsapp} ${esc(index.whatsapp || 'Eerst een vraag? App ons')}</a></div></div>` : ''}
</div></section>
</main>
${footer(settings)}
${scripts({ l: null, r: null, v: null, preview: false, track: Boolean(track) }, nonce)}
</body></html>`;
}

export function renderMessage({ site, origin, title, text, status }) {
  const settings = settingsOf(site ?? {});
  return `${head({ title: `${title} | True Culture`, description: text, canonical: `${origin}/werk`, origin, noindex: true })}
<body>
${topBar(settings, '')}
<main id="inhoud"><section class="hero"><div class="wrap">
<p class="eyebrow">${esc(String(status))}</p>
<h1>${esc(title)}</h1>
<p class="lead">${esc(text)}</p>
<div class="actions"><a class="btn btn-primary" href="/werk">Bekijk alle vacatures ${ICON.arrow}</a><a class="btn btn-ghost" href="${esc(settings.company.url)}">Naar de website</a></div>
</div></section></main>
${footer(settings)}
</body></html>`;
}

/**
 * Renders every live vacancy page in every live variant and reports what is wrong with it. This is the
 * site checking itself: the daily run reads the short result instead of downloading every page.
 */
export function selfCheck({ site, origin }) {
  const settings = settingsOf(site);
  const problems = [];
  const pages = [];
  for (const landing of site.landings.filter((l) => l.status === 'live')) {
    const role = site.roles.find((r) => r.slug === landing.role_slug);
    const variants = site.variants.filter((v) => v.role_slug === landing.role_slug && v.status === 'live');
    const fail = (key, text) => problems.push(`${landing.slug} ${key}: ${text}`);
    if (!role) problems.push(`${landing.slug}: functie ${landing.role_slug} ontbreekt`);
    if (!variants.length) problems.push(`${landing.slug}: geen live variant`);
    if (variants.filter((v) => v.is_control).length !== 1) problems.push(`${landing.slug}: er hoort precies één controlevariant live te staan`);
    for (const variant of role ? variants : []) {
      let html;
      try {
        html = renderLanding({ site, landing, role, variant, attribution: { source: 'direct', medium: '', campaign: '', content: '' }, origin, preview: false, track: false, nonce: 'check' });
      } catch (error) {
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
      try {
        const job = JSON.parse(/<script type="application\/ld\+json">([\s\S]+?)<\/script>/.exec(html)[1]);
        for (const field of ['title', 'description', 'datePosted', 'hiringOrganization', 'jobLocation']) if (!job[field]) fail(variant.key, `vacaturegegevens voor zoekmachines missen ${field}`);
        if (job.jobLocation?.address?.addressRegion !== landing.region) fail(variant.key, 'vacaturegegevens voor zoekmachines noemen een andere regio');
      } catch {
        fail(variant.key, 'vacaturegegevens voor zoekmachines ontbreken of zijn ongeldig');
      }
    }
    pages.push({ slug: landing.slug, variants: variants.map((v) => v.key).sort().join('') });
  }
  return { pages, problems };
}
