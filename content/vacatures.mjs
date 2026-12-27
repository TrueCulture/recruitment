// The vacancy pages as the agent writes them: three roles, three regions, and the page variants that are
// being tested. Every fact comes from content/feiten.md. Nothing about pay, hours, contract or locations
// may be added that the company has not published itself.
//
// This file is the working copy. What visitors see is what is in the database (recruitment.variants);
// scripts/content.mjs turns this file into the statements that put it there and into the content hashes
// that prove both are the same. {stad}, {provincie} and {functie} are filled in per page.

/** Where the vacancy site lives. Links in posts are stored as a path; this goes in front when a text goes out. */
export const siteUrl = 'https://trueculture-werk.vercel.app';

export const settings = {
  'site.company': {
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
  'site.apply': {
    url: 'https://trueculture.nl/solliciteren',
    whatsapp_text: 'Hoi! Ik zag de vacature {functie} in {stad} en heb een vraag.',
  },
  'site.index': {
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

// A page per province: "Groningen, Friesland en Drenthe" is the work area the company publishes. The towns in
// the vacancy data of trueculture.nl (Leeuwarden, Assen) are placeholders there, so a page for a town comes
// only after the company has confirmed where the teams go. `city` is the name shown on the page.
export const cities = [
  { city: 'Groningen', region: 'Groningen', slug: 'groningen' },
  { city: 'Friesland', region: 'Friesland', slug: 'friesland' },
  { city: 'Drenthe', region: 'Drenthe', slug: 'drenthe' },
];

const steps = {
  type: 'steps',
  kicker: 'Solliciteren',
  heading: 'Zo ga je aan de slag',
  items: [
    { title: 'Solliciteer in 2 minuten', text: 'Laat je naam, telefoonnummer, e-mailadres en woonplaats achter en geef aan hoeveel dagen per week je beschikbaar bent. Een cv of motivatiebrief is niet nodig.' },
    { title: 'We bellen je binnen 24 uur', text: 'We vertellen hoe het werk eruitziet, hoe je verdient en welke projecten er lopen. Je kunt al je vragen stellen.' },
    { title: 'Kennismaken', text: 'We spreken af en kijken samen of het werk bij je past. Eerlijk en zonder verplichtingen.' },
    { title: 'Training en je eerste dag', text: 'Je krijgt een training over gesprekken voeren en over het project waar je aan werkt. Daarna ga je met je team op pad.' },
  ],
};

const workday = (role) => ({
  type: 'steps',
  kicker: 'Van begin tot eind',
  heading: 'Zo ziet je werkdag eruit',
  items: [
    { title: 'Samen van start', text: 'Je begint de dag met je team. Je hoort waar jullie naartoe gaan en wat het plan voor vandaag is.' },
    { title: 'In gesprek', text: role.dayTalk },
    { title: 'Samen afsluiten', text: 'Aan het eind van de dag kijk je met je team terug: wat ging goed, wat kan beter en wat heb je verdiend?' },
  ],
});

// How you are paid is not a perk: it has its own block ("Wat je verdient"), right above these lists.
export const offer = ['Een training vanaf je eerste dag', "Coaching en tips van ervaren collega's", 'Een team dat je op weg helpt', 'Kans om door te groeien naar teamleider'];

// What you earn is shown in full view, not behind a question: it is the first thing a candidate wants to
// know, and "per resultaat" needs the sentences that make it honest right next to it.
export const payText = [
  'Je verdient per resultaat, zonder plafond. €300+ per dag is mogelijk. Wat je op een dag verdient, hangt af van je resultaat.',
  'In het eerste gesprek rekenen we samen uit wat realistisch is voor jou.',
];
const pay = { type: 'text', style: 'box', heading: 'Wat je verdient', body: payText };

const faq = (role) => ({
  experience: { q: 'Heb ik ervaring nodig?', a: "Nee. Je krijgt een training over gesprekken voeren en over het project waar je aan werkt. Onderweg krijg je tips van ervaren collega's. Wat je wel meeneemt: energie, een open houding en zin om te leren." },
  work: { q: 'Wat voor werk is het precies?', a: role.faqWork },
  clients: { q: 'Voor welke opdrachtgevers werk ik?', a: 'We werken voor verschillende opdrachtgevers. Welke projecten er nu lopen, hoor je in het eerste gesprek.' },
  where: { q: 'Waar ga ik werken?', a: role.faqWhere },
  sideJob: {
    q: 'Kan ik dit als bijbaan doen?',
    a: 'Ja, ook naast je studie of een andere baan. Geef in je sollicitatie aan hoeveel dagen per week je beschikbaar bent, dan kijken we samen wat past.',
  },
  no: {
    q: 'Wat als mensen nee zeggen?',
    a: role.faqNo || 'Dat hoort erbij. Je leert om een nee niet persoonlijk op te vatten en je team houdt je scherp en gemotiveerd.',
  },
  cv: { q: 'Heb ik een cv nodig?', a: 'Nee. Je vult je naam, telefoonnummer, e-mailadres en woonplaats in en geeft aan hoeveel dagen per week je beschikbaar bent. De rest bespreken we in het eerste gesprek.' },
  speed: { q: 'Hoe snel hoor ik iets?', a: 'Binnen 24 uur bellen we je op het nummer dat je hebt opgegeven.' },
});

export const roles = [
  {
    slug: 'deur-aan-deur',
    name: 'Deur-aan-deur',
    job_title: 'Promotor deur-aan-deur',
    apply_slug: 'deur-aan-deur',
    landing_prefix: 'promotor-deur-aan-deur',
    sort_order: 1,
    card: 'Je belt aan in woonwijken, vertelt over het aanbod van een van onze opdrachtgevers en helpt mensen om klant te worden.',
    pitchA: 'Je gaat met je team naar een woonwijk, belt aan en helpt mensen om klant te worden bij een opdrachtgever',
    pitchB: 'Je belt aan in woonwijken, helpt mensen om klant te worden',
    about: [
      'Als promotor deur-aan-deur ga je met je team naar een woonwijk. Je belt aan, maakt een praatje en vertelt over een product, dienst of organisatie van een van onze opdrachtgevers. Je informeert mensen eerlijk, zodat ze zelf een goede keuze maken, en helpt ze om klant te worden.',
      'Je werkt nooit alleen: je gaat met je team op pad en krijgt coaching. Niet iedereen zegt ja, en dat is normaal.',
    ],
    tasks: ['Aanbellen en gesprekken voeren aan de deur', 'Mensen eerlijk informeren en helpen om klant te worden bij een van onze opdrachtgevers', 'Met je team op pad naar wisselende woonwijken'],
    requirements: ['Energie, een open houding en zin om te leren', 'Je vindt het leuk om met mensen in gesprek te gaan', 'Je spreekt goed Nederlands', 'Geen ervaring of cv nodig'],
    faqWork: 'Je voert gesprekken met mensen aan de deur. Je vertelt over een product, dienst of organisatie van een van onze opdrachtgevers en helpt mensen om klant te worden.',
    faqWhere: 'Deze vacature is voor {stad}. Je gaat met je team naar wisselende woonwijken. Vraag in het eerste gesprek waar jouw team verzamelt en werkt.',
    dayTalk: 'Je voert gesprekken aan de deur. Niet iedereen zegt ja, en dat is normaal.',
  },
  {
    slug: 'straatwerving',
    name: 'Straatwerving',
    job_title: 'Promotor straatwerving',
    apply_slug: 'straatwerving',
    landing_prefix: 'promotor-straatwerving',
    sort_order: 2,
    card: 'In winkelstraten, winkelcentra en op stations spreek je voorbijgangers aan en help je ze om klant te worden.',
    pitchA: 'Je staat met je team op drukke plekken, spreekt voorbijgangers aan en helpt ze om klant te worden bij een opdrachtgever',
    pitchB: 'Je spreekt voorbijgangers aan op drukke plekken, helpt ze om klant te worden',
    about: [
      'Bij straatwerving sta je op drukke plekken: in winkelstraten, in winkelcentra of op stations. Je spreekt voorbijgangers aan, maakt ze nieuwsgierig en vertelt over het aanbod van een van onze opdrachtgevers. Zo help je mensen om klant te worden.',
      'Je werkt met een team om je heen en elke dag ziet er weer anders uit. Je krijgt coaching. Niet iedereen zegt ja, en dat is normaal.',
    ],
    tasks: ['Voorbijgangers aanspreken en nieuwsgierig maken', 'Vertellen over het aanbod van een van onze opdrachtgevers en mensen helpen om klant te worden', 'Werken op wisselende plekken: winkelstraten, winkelcentra en stations'],
    requirements: ['Je durft voorbijgangers aan te spreken', 'Een nee neem je niet persoonlijk', 'Energie, een open houding en zin om te leren', 'Geen ervaring of cv nodig'],
    faqWork: 'Je spreekt voorbijgangers aan op drukke plekken. Je vertelt over een product, dienst of organisatie van een van onze opdrachtgevers en helpt mensen om klant te worden.',
    faqWhere: 'Deze vacature is voor {stad}. Je staat met je team op wisselende plekken: in winkelstraten, in winkelcentra en op stations. Vraag in het eerste gesprek waar jouw team verzamelt en werkt.',
    faqNo: 'Dat hoort erbij. Je team houdt je scherp en gemotiveerd.',
    dayTalk: 'Je voert gesprekken op straat. Niet iedereen zegt ja, en dat is normaal.',
  },
  {
    slug: 'events-en-in-store',
    name: 'Events en in-store',
    job_title: 'Promotor events en in-store',
    apply_slug: 'events-en-in-store',
    landing_prefix: 'promotor-events-en-in-store',
    sort_order: 3,
    card: 'Op evenementen, beurzen en in winkels sta je met een stand, geef je uitleg en help je bezoekers om klant te worden.',
    pitchA: 'Je staat met je team bij een stand op evenementen en in winkels en helpt bezoekers om klant te worden bij een opdrachtgever',
    pitchB: 'Je staat bij een stand op evenementen en in winkels, helpt bezoekers om klant te worden',
    about: [
      'Op evenementen, beurzen en in winkels sta je met een stand van een van onze opdrachtgevers. Bezoekers komen naar je toe of jij stapt op ze af. Je geeft uitleg, beantwoordt vragen en helpt mensen om klant te worden.',
      'Ideaal als je houdt van drukte en afwisseling. Je staat er niet alleen voor: je werkt met je team en krijgt coaching. Niet iedereen zegt ja, en dat is normaal.',
    ],
    tasks: ['Bezoekers aanspreken bij een stand', 'Uitleg geven en vragen beantwoorden', 'Mensen helpen om klant te worden', 'Werken op evenementen, beurzen en in winkels'],
    requirements: ['Je houdt van drukte en afwisseling', 'Je geeft graag uitleg en beantwoordt vragen', 'Energie, een open houding en zin om te leren', 'Geen ervaring of cv nodig'],
    faqWork: 'Je staat met een stand op evenementen, op beurzen en in winkels. Je vertelt bezoekers over een product, dienst of organisatie van een van onze opdrachtgevers en helpt mensen om klant te worden.',
    faqWhere: 'Deze vacature is voor {stad}. Je werkt met je team op wisselende plekken: op evenementen, op beurzen en in winkels. Vraag in het eerste gesprek waar jouw team verzamelt en werkt.',
    dayTalk: 'Je voert gesprekken bij je stand. Niet iedereen zegt ja, en dat is normaal.',
  },
];

/** The page for a role as the control variant shows it. Other variants are this page with a few changes. */
function basePage(role) {
  const questions = faq(role);
  return {
    seo: {
      title: `Vacature ${role.job_title.toLowerCase()} in {stad} | True Culture`,
      description: `Bijbaan of fulltime als ${role.job_title.toLowerCase()} in {stad}. Je verdient per resultaat en krijgt een training. Geen cv nodig, solliciteer in 2 minuten.`,
    },
    card: { text: role.card },
    hero: {
      eyebrow: `${role.job_title} · {stad}`,
      h1: 'Verdien *per resultaat*',
      intro: `${role.pitchA}. Je verdient per resultaat, zonder plafond. Bijbaan of fulltime in {stad}.`,
      cta: 'Solliciteer in 2 minuten',
      cta_note: 'Geen cv nodig. We bellen je binnen 24 uur.',
      whatsapp: 'Eerst een vraag? App ons',
    },
    facts: [
      { label: 'Functie', value: `${role.job_title} (m/v/x)` },
      { label: 'Regio', value: '{stad}' },
      { label: 'Dagen per week', value: '1 à 2, 3 à 4 of fulltime' },
      { label: 'Verdienen', value: 'Per resultaat' },
    ],
    trust: ['Geen ervaring nodig', 'Training vanaf je eerste dag', 'Altijd met je team op pad'],
    lists_kicker: 'De vacature',
    lists_heading: 'Dit kun je verwachten',
    sections: [
      { type: 'text', heading: 'Over de functie', body: role.about },
      pay,
      { type: 'list', heading: 'Wat je doet', items: role.tasks },
      { type: 'list', heading: 'Wat we vragen', items: role.requirements },
      { type: 'list', heading: 'Wat je krijgt', items: offer },
      workday(role),
      steps,
      {
        type: 'faq',
        heading: 'Goed om te weten',
        items: ['experience', 'work', 'where', 'sideJob', 'clients', 'no', 'cv', 'speed'].map((name) => questions[name]),
        note: 'Staat je vraag er niet tussen? Stel hem via WhatsApp of in het eerste belletje. Je zit nergens aan vast.',
      },
    ],
    closing: { heading: 'Zin om te beginnen?', text: 'Solliciteer in 2 minuten. Geen cv of motivatiebrief nodig. We bellen je binnen 24 uur.' },
  };
}

/**
 * The variants. Each one is the control page (A) with the changes listed here, written as
 * "place on the page": new value, for example 'hero.h1' or 'sections[4].items'. Keeping a variant to the
 * few places that belong to its hypothesis is what makes a test readable: a difference in results can
 * then only come from those places.
 *
 * Experiment 1 (opening-verdienen-vs-training): which opening works better for people who have never done
 * this work? A opens with how you earn, B with "no experience needed, we train you". Both openings are
 * equally long, so the apply button sits at the same height and only the message differs.
 */
export const variants = {
  A: {
    control: true,
    experiment: 'opening-verdienen-vs-training',
    hypothesis: 'Controle: openen met verdienen per resultaat.',
    changes: () => ({}),
  },
  B: {
    experiment: 'opening-verdienen-vs-training',
    hypothesis: 'Openen met "geen ervaring nodig, je krijgt een training" verlaagt de drempel en geeft meer doorkliks naar het sollicitatieformulier dan openen met verdienen.',
    changes: (role) => ({
      'hero.h1': 'Geen ervaring? *Wij leren het je*',
      'hero.intro': `Je krijgt een training en tips van ervaren collega's. ${role.pitchB} en verdient per resultaat. Bijbaan of fulltime in {stad}.`,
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
  slug: 'opening-verdienen-vs-training',
  name: 'Opening: verdienen per resultaat (A) tegenover training en geen ervaring nodig (B)',
  hypothesis: variants.B.hypothesis,
  metric: 'cta_rate',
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
    description: 'Aandeel bezoekers van een vacaturepagina dat doorklikt naar het sollicitatieformulier',
    metric: 'apply_click_rate_28d',
    target: 12,
    period: '28 dagen',
    note: 'In procenten. Startaanname; dit is de maat waarop paginavarianten worden getest.',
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
