// The vacancy pages as the agent writes them: the role, the regions and the page variants that are being
// tested. Every fact comes from content/feiten.md, and so does the choice of words ("Woordkeuze"). Nothing
// about pay, hours, contract or locations may be added that the company has not published or confirmed.
//
// This file is the working copy. What visitors see is what is in the database (recruitment.variants);
// scripts/content.mjs turns this file into the statements that put it there and into the content hashes
// that prove both are the same. {stad}, {provincie} and {functie} are filled in per page.

/** Where the vacancy site lives. Links in posts are stored as a path; this goes in front when a text goes out. */
export const siteUrl = 'https://werk.trueculture.nl';

export const settings = {
  // The public address: search engines are pointed here, whichever address a visitor used.
  'site.address': { url: siteUrl },
  'site.company': {
    name: 'True Culture Marketing',
    short: 'True Culture',
    url: 'https://trueculture.nl',
    email: 'info@trueculture.nl',
    phone: '+31642787443',
    phone_display: '+31 6 42787443',
    whatsapp: '31642787443',
    tagline: 'Marketingbureau uit Groningen. Met ons team van promotors gaan we op pad in heel Noord-Nederland.',
  },
  'site.apply': {
    // Does trueculture.nl ever stop working (as on 27 December 2026, when it had no DNS record): the same website
    // is on https://trueculture-wheat.vercel.app. Change this address here and in the database (CLAUDE.md).
    url: 'https://trueculture.nl/solliciteren',
    whatsapp_text: 'Hoi! Ik zag de vacature {functie} in {stad} en wil graag meer weten.',
  },
  'site.index': {
    seo: {
      title: 'Vacatures promotor in Groningen, Friesland en Drenthe',
      description: 'Bijbaan of fulltime als promotor in Noord-Nederland, met een vast uurloon plus provisie. Kies je regio en solliciteer in 2 minuten, zonder cv.',
    },
    eyebrow: 'Vacatures in Noord-Nederland',
    h1: '€300+ per dag *als promotor*',
    intro: '*Je krijgt een vast uurloon, met provisie erbovenop. Wat je op een dag verdient, hangt af van je resultaat.* Met je team ga je op pad naar verschillende locaties in Noord-Nederland. Je voert gesprekken en helpt mensen om klant te worden.',
    jump: 'Maakt de regio je niet uit? Solliciteer direct',
    apply_heading: 'Solliciteer direct',
    apply_text: 'Dat duurt 2 minuten. Geef aan waar je woont en hoeveel dagen per week je beschikbaar bent, dan kijken we samen wat past. Liever eerst een vraag stellen? App of bel ons.',
    cta: 'Solliciteer in 2 minuten',
    cta_note: 'Geen cv nodig. We bellen je binnen 24 uur.',
    whatsapp: 'App ons',
    call: 'Bel ons',
    whatsapp_text: 'Hoi! Ik zag jullie vacatures en wil graag meer weten.',
  },
  // The first pages were per kind of work. Their addresses keep working and lead to the page of the region.
  'site.redirects': Object.fromEntries(
    ['deur-aan-deur', 'straatwerving', 'events-en-in-store'].flatMap((kind) => ['groningen', 'friesland', 'drenthe'].map((region) => [`promotor-${kind}-${region}`, `promotor-${region}`])),
  ),
};

// A page per province: "Groningen, Friesland en Drenthe" is the work area the company publishes. A page for a
// town comes only after the company has confirmed where the teams go. `city` is the name shown on the page.
//
// The page for the whole of Noord-Nederland is where every post and message links to: a reader of a post does
// not have to choose a region first, and every visitor takes part in the test. It says the same as the pages
// per province, so search engines and job boards are not sent there (indexable: false).
export const regions = [
  { city: 'Groningen', region: 'Groningen', slug: 'groningen', indexable: true },
  { city: 'Friesland', region: 'Friesland', slug: 'friesland', indexable: true },
  { city: 'Drenthe', region: 'Drenthe', slug: 'drenthe', indexable: true },
  { city: 'Noord-Nederland', region: 'Noord-Nederland', slug: 'noord-nederland', indexable: false },
];

/** The page posts and messages link to, with the code of the post in the link so its result can be measured. */
export const campaignPage = 'promotor-noord-nederland';

const steps = {
  type: 'steps',
  kicker: 'Solliciteren',
  heading: 'Zo ga je aan de slag',
  items: [
    { title: 'Solliciteer, app of bel', text: 'Solliciteren duurt 2 minuten en kan zonder cv. Je vult je naam, telefoonnummer, e-mailadres, woonplaats en dagen per week in. Appen of bellen mag ook: noem dan je naam, je woonplaats en hoeveel dagen per week je kunt werken.' },
    // The 24 hours are promised to who applied, counted from the moment the details have reached the company.
    { title: 'Het eerste gesprek', text: 'Zodra we je gegevens hebben, bellen we je binnen 24 uur. We vertellen hoe het werk eruitziet, op wat voor plekken je komt en wat je verdient. Je kunt al je vragen stellen.' },
    { title: 'Kennismaken', text: 'We spreken af en kijken samen of het werk bij je past. Eerlijk en zonder verplichtingen.' },
    { title: 'Je eerste dag', text: 'Je begint met een training over gesprekken voeren en over het project waar je aan werkt. Daarna ga je met je team op pad.' },
  ],
};

const workday = {
  type: 'steps',
  kicker: 'Van begin tot eind',
  heading: 'Zo ziet je werkdag eruit',
  items: [
    { title: 'Samen van start', text: 'Je begint de dag met je team. Je hoort waar jullie naartoe gaan en wat het plan is.' },
    { title: 'In gesprek', text: 'Op locatie spreek je mensen aan en maak je een praatje. Een nee hoort erbij.' },
    { title: 'Samen afsluiten', text: 'Aan het eind kijk je met je team terug: wat ging goed, wat kan beter en wat heb je verdiend?' },
  ],
};

// What you get, in the order the company wants it seen (27 December 2026). The wage and the commission have their
// own block ("Wat je verdient"), right above this list.
export const offer = [
  'Een baan in loondienst met een vast uurloon, als bijbaan of fulltime',
  'Een bonus als je je doel haalt',
  'Veel gratis training: goede gesprekken voeren en mensen overtuigen',
  'Een gezellig team, met bedrijfsuitjes en borrels',
  "Coaching en tips van ervaren collega's",
  'Kans om door te groeien naar teamleider',
];

// What you earn is shown in full view, not behind a question: it is the first thing a candidate wants to
// know. The fixed wage comes first, and the amount never stands without the sentence that it depends on results.
// The sentence with €320 is the company's own. Whether the wage is part of it is not known, so no text adds the two up.
export const payText = [
  'Je bent in loondienst en krijgt een vast uurloon, ook op een dag waarop niemand ja zegt. Daarbovenop krijg je provisie: extra geld dat afhangt van hoeveel mensen er via jou klant worden. Haal je je doel, dan komt er een bonus bij.',
  'Op een dag kun je €300+ verdienen, maar dat is geen vast bedrag. Wat je verdient, hangt af van je resultaat: bij 4 nieuwe klanten op een dag is dat €320. In het eerste gesprek rekenen we samen uit wat voor jou realistisch is, met je vaste uurloon en provisie.',
  'Je uurloon hangt af van je leeftijd. Bel of app ons, dan vertellen we wat het voor jou is.',
];
// At the start of a sentence "Op een dag" also reads as "one day". The listings in posts.mjs share payText and are approved as
// they are: they get this order of words in their next version.
const pagePay = [payText[0], payText[1].replace('Op een dag kun je €300+ verdienen', 'Je kunt €300+ op een dag verdienen'), payText[2]];
const pay = { type: 'text', style: 'box', heading: 'Wat je verdient', body: pagePay };

const questions = {
  experience: { q: 'Heb ik ervaring nodig?', a: "Nee. Je krijgt een gratis training over gesprekken voeren en over het project waar je aan werkt. Onderweg krijg je tips van ervaren collega's. Wat je wel nodig hebt: energie, een open houding en zin om te leren." },
  work: {
    q: 'Wat voor werk is het?',
    a: 'Je gaat op pad en spreekt mensen aan. Je vertelt over een product, dienst of organisatie van een van onze opdrachtgevers. Heeft iemand interesse, dan help je diegene om klant te worden. Het werk is op locatie, niet online. Hoe dat precies gaat, vertellen we je in het eerste gesprek.',
  },
  where: {
    q: 'Waar ga ik werken?',
    a: 'Op verschillende locaties in {stad}, altijd met je team. We zijn gevestigd in Groningen en werken in de provincies Groningen, Friesland en Drenthe. Op wat voor plekken je aan de slag gaat en waar je team verzamelt, vertellen we je in het eerste gesprek, aan de telefoon. Wil je het nu al weten? App of bel ons.',
  },
  sideJob: {
    q: 'Kan ik dit als bijbaan doen?',
    a: 'Ja, ook naast je studie of een andere baan. Laat ons weten hoeveel dagen per week je beschikbaar bent, dan kijken we samen wat past.',
  },
  // The doubt behind the headline: does it work out like that every day? A plain no, and then what is certain.
  daily: { q: 'Verdien ik elke dag hetzelfde?', a: 'Nee. Je vaste uurloon krijg je ook op een dag waarop niemand ja zegt, maar je provisie hangt af van je resultaat. €300+ per dag is dus geen vast bedrag. Wil je weten wat voor jou realistisch is? App of bel ons, dan rekenen we het samen uit.' },
  employed: { q: 'Krijg ik een vast uurloon?', a: 'Ja. Je bent in loondienst en krijgt een vast uurloon, ook op een dag waarop niemand ja zegt. Daarbovenop kun je provisie en een bonus krijgen: die hangen af van je resultaat. Hoe hoog je uurloon is, hangt af van je leeftijd: bel of app ons, dan vertellen we wat het voor jou is.' },
  clients: { q: 'Voor welke opdrachtgevers werk ik?', a: 'We werken voor verschillende opdrachtgevers. Welke projecten er nu lopen, hoor je in het eerste gesprek.' },
  no: { q: 'Wat als mensen nee zeggen?', a: 'Dat hoort erbij. Je leert om een nee niet persoonlijk op te vatten en je team houdt je scherp en gemotiveerd.' },
  speed: { q: 'Hoe snel hoor ik iets?', a: 'Zodra we je gegevens hebben, bellen we je binnen 24 uur. Dat geldt ook als je ze appt: je naam, je woonplaats en hoeveel dagen per week je kunt werken.' },
};

/** One role: the kinds of work the website lists are the same job in different places. */
export const roles = [
  {
    slug: 'promotor',
    name: 'Promotor',
    job_title: 'Promotor',
    apply_slug: 'promotor',
    landing_prefix: 'promotor',
    sort_order: 1,
    card: 'Met je team op pad naar verschillende locaties. Bijbaan of fulltime, met een vast uurloon.',
    about: [
      'Als promotor ga je met je team op pad naar verschillende locaties. Je spreekt mensen aan, maakt ze nieuwsgierig en vertelt over een product, dienst of organisatie van een van onze opdrachtgevers. Heeft iemand interesse, dan help je diegene om klant te worden.',
      'Je werkt nooit alleen en je krijgt coaching. Niet iedereen zegt ja, en dat is normaal.',
      'We zijn een marketingbureau uit Groningen en werken in Groningen, Friesland en Drenthe. Op wat voor plekken je mensen aanspreekt en welke projecten er nu lopen, vertellen we je in het eerste telefoongesprek. Je zit dan nog nergens aan vast.',
    ],
    tasks: [
      'Met je team op pad naar verschillende locaties',
      'Mensen aanspreken en nieuwsgierig maken',
      'Vertellen over het aanbod van een van onze opdrachtgevers en vragen beantwoorden',
      'Mensen eerlijk informeren en helpen om klant te worden',
    ],
    requirements: ['Energie, een open houding en zin om te leren', 'Je durft mensen aan te spreken en een nee neem je niet persoonlijk', 'Je vindt het leuk om met mensen in gesprek te gaan', 'Je spreekt goed Nederlands', 'Geen ervaring of cv nodig'],
  },
];

/** The page for a role as the control variant shows it. Other variants are this page with a few changes. */
function basePage(role) {
  return {
    seo: {
      title: `Vacature ${role.job_title.toLowerCase()} in {stad}: bijbaan of fulltime`,
      description: `Als ${role.job_title.toLowerCase()} in {stad} krijg je een vast uurloon plus provisie. Geen ervaring of cv nodig: je krijgt gratis training. Solliciteer in 2 minuten.`,
    },
    card: { text: role.card },
    // The large button: 'form' opens the application form, 'app' starts a WhatsApp message; the yellow button in the
    // top bar goes along. The other two ways to get in touch always stand directly under the large one.
    lead_contact: 'form',
    hero: {
      eyebrow: `${role.job_title} · {stad}`,
      // The headline and the line under it were chosen by the company on 27 December 2026: the amount never
      // stands without the fixed wage, the commission and "hangt af van je resultaat" directly under it.
      h1: '€300+ per dag *als promotor*',
      intro: '*Je krijgt een vast uurloon, met provisie erbovenop. Wat je op een dag verdient, hangt af van je resultaat.* Met je team ga je op pad naar verschillende locaties in {stad}. Je voert gesprekken en helpt mensen om klant te worden.',
      cta: 'Solliciteer in 2 minuten',
      cta_note: 'Geen cv nodig. We bellen je binnen 24 uur.',
      whatsapp: 'App ons',
      call: 'Bel ons',
    },
    facts: [
      { label: 'Functie', value: `${role.job_title} (m/v/x)` },
      { label: 'Waar', value: 'Verschillende locaties in {stad}' },
      { label: 'Dagen per week', value: '1 à 2, 3 à 4 of fulltime' },
      { label: 'Verdienen', value: 'Vast uurloon plus provisie' },
    ],
    trust: ['Bijbaan of fulltime', 'Geen ervaring nodig, gratis training', 'Gezellig team, met uitjes en borrels'],
    lists_kicker: 'De vacature',
    lists_heading: 'Dit kun je verwachten',
    sections: [
      { type: 'text', heading: 'Over de functie', body: role.about },
      pay,
      { type: 'list', heading: 'Wat je krijgt', items: offer },
      { type: 'list', heading: 'Wat je doet', items: role.tasks },
      { type: 'list', heading: 'Wat we vragen', items: role.requirements },
      workday,
      steps,
      {
        type: 'faq',
        heading: 'Goed om te weten',
        items: ['experience', 'work', 'where', 'daily', 'employed', 'no', 'sideJob', 'clients', 'speed'].map((name) => questions[name]),
        note: 'Staat je vraag er niet tussen, bijvoorbeeld over werktijden of wanneer je wordt uitbetaald? App of bel ons, of stel hem in het eerste gesprek. Je zit nergens aan vast.',
      },
    ],
    closing: { heading: 'Zin om te beginnen?', text: 'Solliciteer in 2 minuten, zonder cv of motivatiebrief: dan bellen we je binnen 24 uur. Liever eerst een vraag stellen? App of bel ons.' },
  };
}

/**
 * The variants. Each one is the control page with the changes listed here, written as
 * "place on the page": new value, for example 'hero.h1' or 'sections[4].items'. Keeping a variant to the
 * few places that belong to its hypothesis is what makes a test readable: a difference in results can
 * then only come from those places.
 *
 * The company chose the headline "€300+ per dag" (27 December 2026), so every variant opens with it.
 *
 * The test (grote-knop-appen-vs-formulier-2): the goal of a page is contact, and the form, a message and a call
 * count the same. Which of them should be the large yellow button? C: the form, with messaging and calling
 * directly under it. D: messaging, with the form and calling directly under it. The rest of the page is the
 * same. (A and B were the same test on an earlier text. On 27 December 2026, before there was a visitor, C and D
 * took their place: more places on the page where a doubt ends in a message or a call.)
 */
export const variants = {
  C: {
    control: true,
    experiment: 'grote-knop-appen-vs-formulier-2',
    hypothesis: 'Controle: de grote gele knop opent het sollicitatieformulier; appen en bellen staan er direct onder.',
    changes: () => ({}),
  },
  D: {
    experiment: 'grote-knop-appen-vs-formulier-2',
    hypothesis: 'Als de grote gele knop een appje start in plaats van het formulier te openen, nemen meer bezoekers contact op (formulier, appen of bellen), omdat een appje minder moeite kost dan een formulier. De gele knop in de bovenbalk en de tekst bij de knoppen gaan mee. Het formulier en bellen staan er steeds direct onder.',
    changes: () => ({
      lead_contact: 'app',
      'hero.whatsapp': 'Stuur ons een appje',
      'hero.cta_note': 'Je bericht staat al klaar. Geen cv nodig.',
      // "Binnen 24 uur" is promised to who applies, not to who sends a message.
      'closing.text': 'Stuur ons een appje en vraag wat je wilt weten. Of solliciteer in 2 minuten, zonder cv: dan bellen we je binnen 24 uur.',
    }),
  },
};

/** 'sections[4].items' -> ['sections', 4, 'items'] */
export const pathOf = (place) => place.split(/[.[\]]+/).filter(Boolean).map((part) => (/^\d+$/.test(part) ? Number(part) : part));

export function variantContent(role, key) {
  const page = basePage(role);
  for (const [place, value] of Object.entries(variants[key].changes(role))) {
    const path = pathOf(place);
    let target = page;
    for (const part of path.slice(0, -1)) target = target[part];
    if (target === undefined) throw new Error(`Variant ${key}: ${place} bestaat niet op de pagina`);
    target[path.at(-1)] = value;
  }
  return page;
}

export const variantKeys = Object.keys(variants);
export const hypothesisOf = (key) => variants[key].hypothesis;

export const experiment = {
  slug: 'grote-knop-appen-vs-formulier-2',
  name: 'De grote knop: het formulier (C) tegenover een appje (D)',
  hypothesis: variants.D.hypothesis,
  // Applying, a message and a call count the same (content/feiten.md, "Contact").
  metric: 'contact_rate',
};

// What the agent works towards. The targets are the agent's own starting assumptions: there are no numbers
// yet for these pages. After four weeks of real figures they are set again.
export const goals = [
  {
    key: 'sollicitaties-per-week',
    description: 'Sollicitaties per week die binnenkomen via de vacaturepagina\'s en posts van de agent',
    metric: 'applications_7d',
    target: 10,
    period: 'week',
    note: 'Hoofddoel. Startaanname; bijstellen na 4 weken echte cijfers. Telt pas mee zodra sollicitaties per bron zichtbaar zijn voor de agent.',
  },
  {
    key: 'bezoekers-per-week',
    description: 'Unieke bezoekers per week op de vacaturepagina\'s',
    metric: 'visitors_7d',
    target: 150,
    period: 'week',
    note: 'Startaanname. Hangt af van Indeed, LinkedIn en vindbaarheid in Google.',
  },
  {
    key: 'doorklik-naar-formulier',
    description: 'Aandeel bezoekers van een vacaturepagina dat contact zoekt: doorklikt naar het sollicitatieformulier, appt of belt',
    metric: 'contact_rate_28d',
    target: 12,
    period: '28 dagen',
    note: 'In procenten. Startaanname; dit is de maat waarop paginavarianten worden getest. Sinds 27 december 2026 tellen appen en bellen even zwaar als het formulier.',
  },
];

// What the agent cannot arrange itself.
export const needs = [
  {
    key: 'indeed-werkgeversaccount',
    description: 'Een Indeed-werkgeversaccount op naam van True Culture Marketing, met toegang voor de agent',
    why: 'Zonder account kunnen de vacatures niet rechtstreeks op Indeed worden geplaatst (3 gratis per maand) en is er geen zicht op weergaven en kliks van Indeed.',
  },
  {
    key: 'linkedin-bedrijfspagina',
    description: 'Een LinkedIn-bedrijfspagina (aan te maken vanaf een persoonlijk profiel) en de koppeling LinkedIn Hiring Pro',
    why: 'LinkedIn laat alleen mensen met een eigen profiel een bedrijfspagina maken. Daarna kan de agent de teksten en posts plaatsen.',
  },
  {
    key: 'gmail-koppeling',
    description: 'De Gmail-koppeling voor het postvak van True Culture',
    why: 'Om weekrapporten te mailen en de meldingen van nieuwe sollicitaties per bron te tellen.',
  },
  {
    key: 'publiceren-op-trueculture-nl',
    description: 'Akkoord om drie kleine wijzigingen op trueculture.nl te publiceren',
    why: 'Verzonden sollicitaties per paginavariant meten, de vacaturepagina\'s onder trueculture.nl/werk tonen en het juiste webadres doorgeven aan Google.',
  },
  {
    key: 'eigen-adres-vacaturesite',
    description: 'Een eigen adres voor de vacaturesite, bijvoorbeeld werk.trueculture.nl: één DNS-regel (CNAME) bij de beheerder van het domein trueculture.nl',
    why: 'Een link op vercel.app in een post of persoonlijk bericht wekt minder vertrouwen dan een adres van het bedrijf zelf. De agent koppelt het adres daarna zelf aan de vacaturesite.',
  },
  {
    key: 'netwerktoegang-trueculture-nl',
    description: 'De werkomgeving van de agent toestaan om trueculture.nl te bereiken (netwerkinstelling van de omgeving in Claude)',
    why: 'De sollicitatieknop opent het formulier op trueculture.nl. Nu kan de dagelijkse controle niet zien of dat formulier werkt en de juiste vacature kiest; het team moet dat met de hand nakijken.',
  },
  {
    key: 'koppelingen-geplande-taken',
    description: 'De koppelingen Supabase en Vercel en de repository TrueCulture/recruitment toevoegen in de instellingen van de twee geplande taken in Claude (dagelijkse controle en wekelijkse verbeterronde)',
    why: 'Een geplande taak start in een nieuwe sessie zonder koppelingen, en een sessie kan ze niet zelf meegeven. Tot ze erin staan doet het vangnet in het bouwgesprek de runs, en komt het rapport daar binnen in plaats van per e-mail.',
  },
];
