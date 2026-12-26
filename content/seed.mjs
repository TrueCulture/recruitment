// Starting content for the vacancy pages: three roles, three cities, two page variants per role.
// Every fact here comes from trueculture.nl (vacancy pages, FAQ and application form). Nothing about pay,
// hours, contract or locations may be added that the company has not published itself.
//
// After the first load the database is the source of truth: the agent adds new variants there.
// {stad}, {provincie} and {functie} are filled in per page.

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
    tagline: 'Face-to-face field marketing in Groningen, Friesland en Drenthe. We werven klanten voor verschillende opdrachtgevers.',
  },
  'site.apply': {
    url: 'https://trueculture.nl/solliciteren',
    whatsapp_text: 'Hoi! Ik zag de vacature {functie} in {stad} en heb een vraag.',
  },
  'site.index': {
    seo: {
      title: 'Vacatures promotor in Groningen, Leeuwarden en Assen | True Culture',
      description: 'Bijbaan of fulltime als promotor in Noord-Nederland. Kies je stad, bekijk de vacature en solliciteer in 2 minuten. Geen cv nodig.',
    },
    eyebrow: 'Vacatures in Noord-Nederland',
    h1: 'Kies je werk en *je stad*',
    intro: 'Je gaat met je team op pad en voert gesprekken aan de deur, op straat of op events. Geen ervaring nodig: je krijgt een training en verdient per resultaat.',
  },
};

export const cities = [
  { city: 'Groningen', region: 'Groningen', slug: 'groningen' },
  { city: 'Leeuwarden', region: 'Friesland', slug: 'leeuwarden' },
  { city: 'Assen', region: 'Drenthe', slug: 'assen' },
];

const steps = {
  type: 'steps',
  heading: 'Zo ga je aan de slag',
  items: [
    { title: 'Solliciteer in 2 minuten', text: 'Laat je naam, telefoonnummer, e-mailadres en woonplaats achter. Een cv of motivatiebrief is niet nodig.' },
    { title: 'We bellen je binnen 24 uur', text: 'We vertellen hoe het werk eruitziet en wat je kunt verdienen, en beantwoorden al je vragen.' },
    { title: 'Kennismaken', text: 'We spreken af en kijken samen of het werk bij je past. Eerlijk en zonder verplichtingen.' },
    { title: 'Training en je eerste dag', text: 'Je krijgt een training en gaat daarna samen met je team het veld in.' },
  ],
};

const offer = ['Verdienen per resultaat, zonder plafond', 'Een training vanaf je eerste dag', 'Een hecht team om je heen', 'Kans om door te groeien naar teamleider'];

const faq = (role) => ({
  experience: { q: 'Heb ik ervaring nodig?', a: 'Nee. Je krijgt een training en je team helpt je op weg. Wat je wel meeneemt: energie, een open houding en zin om te leren.' },
  pay: {
    q: 'Hoeveel kan ik verdienen?',
    a: 'Je verdient per resultaat. Hoe meer mensen je enthousiast maakt, hoe meer je verdient, en er zit geen plafond op: €300+ per dag is mogelijk. In het eerste gesprek rekenen we samen uit wat realistisch is voor jou.',
  },
  work: { q: 'Wat voor werk is het precies?', a: role.faqWork },
  clients: { q: 'Voor welke opdrachtgevers werk ik?', a: 'We werken voor verschillende opdrachtgevers. Welke projecten er nu lopen, hoor je in het eerste gesprek.' },
  where: { q: 'Waar ga ik werken?', a: role.faqWhere },
  sideJob: {
    q: 'Kan ik dit als bijbaan doen?',
    a: 'Ja, ook naast je studie of een andere baan. Geef in je sollicitatie aan hoeveel dagen per week je beschikbaar bent, dan kijken we samen wat past.',
  },
  no: {
    q: 'Wat als mensen nee zeggen?',
    a: 'Dat hoort erbij, ook bij de besten. Je leert om een nee niet persoonlijk op te vatten en je team houdt je scherp en gemotiveerd. Elk gesprek maakt je beter.',
  },
  cv: { q: 'Heb ik een cv nodig?', a: 'Nee. Je naam, telefoonnummer, e-mailadres en woonplaats zijn genoeg. De rest bespreken we in het eerste gesprek.' },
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
    card: 'Je belt aan bij mensen thuis en vertelt over het aanbod van onze opdrachtgever. Persoonlijk en één op één.',
    doing: 'voer je gesprekken bij mensen thuis',
    about: [
      'Als promotor deur-aan-deur ga je met je team naar een woonwijk. Je belt aan, maakt een praatje en vertelt over een product, dienst of organisatie van een van onze opdrachtgevers. Je informeert mensen eerlijk, zodat ze zelf een goede keuze maken.',
      'Je werkt nooit alleen. Je gaat met je team op pad, je krijgt coaching en samen vieren jullie de successen. Wat je verdient, bepaal je met je eigen inzet.',
    ],
    tasks: ['Aanbellen en gesprekken voeren bij mensen thuis', 'Eerlijk vertellen over het aanbod van onze opdrachtgever', 'Met je team op pad in Groningen, Friesland en Drenthe'],
    requirements: ['Energie, een open houding en zin om te leren', 'Je vindt het leuk om met mensen in gesprek te gaan', 'Je spreekt goed Nederlands', 'Geen ervaring of cv nodig'],
    faqWork: 'Je voert gesprekken met mensen bij hen thuis. Je vertelt over een product, dienst of organisatie van een van onze opdrachtgevers en helpt mensen om klant te worden.',
    faqWhere: 'In Groningen, Friesland en Drenthe. Je gaat met je team naar wisselende woonwijken.',
  },
  {
    slug: 'straatwerving',
    name: 'Straatwerving',
    job_title: 'Promotor straatwerving',
    apply_slug: 'straatwerving',
    landing_prefix: 'promotor-straatwerving',
    sort_order: 2,
    card: 'In winkelstraten, winkelcentra en op stations spreek je voorbijgangers aan. Elke dag een andere plek.',
    doing: 'spreek je voorbijgangers aan in winkelstraten, winkelcentra en op stations',
    about: [
      'Bij straatwerving sta je op drukke plekken: in winkelstraten, in winkelcentra of op stations. Je spreekt voorbijgangers aan, maakt ze nieuwsgierig en vertelt over het aanbod van onze opdrachtgever.',
      'Je werkt met een team om je heen en elke dag ziet er weer anders uit. Je krijgt coaching, samen vieren jullie de successen en wat je verdient, bepaal je met je eigen inzet.',
    ],
    tasks: ['Voorbijgangers aanspreken en enthousiast maken', 'Vertellen over het aanbod van onze opdrachtgever', 'Werken op steeds wisselende locaties in Noord-Nederland'],
    requirements: ['Je durft voorbijgangers aan te spreken', 'Een nee neem je niet persoonlijk', 'Energie, een open houding en zin om te leren', 'Geen ervaring of cv nodig'],
    faqWork: 'Je spreekt voorbijgangers aan op drukke plekken. Je vertelt over een product, dienst of organisatie van een van onze opdrachtgevers en helpt mensen om klant te worden.',
    faqWhere: 'In Groningen, Friesland en Drenthe. Je staat met je team op wisselende plekken: in winkelstraten, in winkelcentra en op stations.',
  },
  {
    slug: 'events-en-in-store',
    name: 'Events en in-store',
    job_title: 'Promotor events en in-store',
    apply_slug: 'events-en-in-store',
    landing_prefix: 'promotor-events-en-in-store',
    sort_order: 3,
    card: 'Op evenementen, beurzen en in winkels sta je met een stand en vertel je bezoekers over het aanbod.',
    doing: 'sta je met een stand op evenementen, beurzen en in winkels',
    about: [
      'Op evenementen, beurzen en in winkels sta je met een stand van een van onze opdrachtgevers. Bezoekers komen naar je toe of jij stapt op ze af. Je geeft uitleg, beantwoordt vragen en helpt mensen om klant te worden.',
      'Ideaal als je houdt van drukte en afwisseling. Je staat er niet alleen voor: je werkt met je team, krijgt coaching en verdient per resultaat.',
    ],
    tasks: ['Bezoekers ontvangen bij een stand', 'Uitleg geven en vragen beantwoorden', 'Werken op evenementen, beurzen en in winkels'],
    requirements: ['Je houdt van drukte en afwisseling', 'Je geeft graag uitleg en beantwoordt vragen', 'Energie, een open houding en zin om te leren', 'Geen ervaring of cv nodig'],
    faqWork: 'Je staat met een stand op evenementen, op beurzen en in winkels. Je vertelt bezoekers over een product, dienst of organisatie van een van onze opdrachtgevers en helpt mensen om klant te worden.',
    faqWhere: 'In Groningen, Friesland en Drenthe. Je werkt met je team op wisselende evenementen, beurzen en in winkels.',
  },
];

/**
 * First experiment: which opening works better for people who have never done this work?
 * A (control) opens with what you earn, B opens with "no experience needed, we train you".
 * Everything below the opening is the same, so a difference can only come from the opening.
 */
const heroes = {
  A: {
    hypothesis: 'Controle: openen met verdienen per resultaat (de invalshoek van trueculture.nl).',
    h1: 'Jij bepaalt *wat je verdient*',
    intro: (role) =>
      `Als ${role.job_title.toLowerCase()} ga je met je team op pad en ${role.doing}. Je verdient per resultaat, zonder plafond. Bijbaan of fulltime, voor wie in of rond {stad} woont.`,
    trust: ['Geen cv nodig', 'Geen ervaring nodig', 'Binnen 24 uur een belletje'],
    faqOrder: ['pay', 'experience', 'work', 'where', 'sideJob', 'clients', 'no', 'cv', 'speed'],
  },
  B: {
    hypothesis: 'Openen met "geen ervaring nodig, je krijgt een training" verlaagt de drempel en geeft meer doorkliks naar het sollicitatieformulier dan openen met verdienen.',
    h1: 'Geen ervaring? *Wij leren je het vak*',
    intro: (role) =>
      `Je krijgt vanaf je eerste dag een training en gaat altijd met je team op pad. Als ${role.job_title.toLowerCase()} ${role.doing} en verdien je per resultaat. Bijbaan of fulltime, voor wie in of rond {stad} woont.`,
    trust: ['Geen ervaring nodig', 'Geen cv nodig', 'Binnen 24 uur een belletje'],
    faqOrder: ['experience', 'work', 'pay', 'where', 'sideJob', 'clients', 'no', 'cv', 'speed'],
  },
};

export function variantContent(role, key) {
  const hero = heroes[key];
  const questions = faq(role);
  return {
    seo: {
      title: `Vacature ${role.job_title.toLowerCase()} in {stad} | True Culture`,
      description: `Bijbaan of fulltime als ${role.job_title.toLowerCase()} in {stad}. Je verdient per resultaat en krijgt een training. Geen cv nodig, solliciteer in 2 minuten.`,
    },
    card: { text: role.card },
    hero: {
      eyebrow: `${role.job_title} · {stad}`,
      h1: hero.h1,
      intro: hero.intro(role),
      cta: 'Solliciteer in 2 minuten',
      cta_note: 'Geen cv nodig. We bellen je binnen 24 uur.',
      whatsapp: 'Eerst een vraag? App ons',
    },
    facts: [
      { label: 'Werkgebied', value: 'Groningen, Friesland en Drenthe' },
      { label: 'Uren', value: 'Parttime of fulltime' },
      { label: 'Verdienen', value: 'Per resultaat, zonder plafond' },
    ],
    trust: hero.trust,
    lists_kicker: 'De vacature',
    lists_heading: 'Dit kun je verwachten',
    sections: [
      { type: 'text', heading: 'Over de functie', body: role.about },
      { type: 'list', heading: 'Wat je doet', items: role.tasks },
      { type: 'list', heading: 'Wat we vragen', items: role.requirements },
      { type: 'list', heading: 'Wat je krijgt', items: offer },
      steps,
      { type: 'faq', heading: 'Goed om te weten', items: hero.faqOrder.map((name) => questions[name]) },
    ],
    closing: { heading: 'Zin om te beginnen?', text: 'Solliciteer in 2 minuten. Geen cv, geen sollicitatiebrief: binnen 24 uur bellen we je.' },
  };
}

export const variantKeys = Object.keys(heroes);
export const hypothesisOf = (key) => heroes[key].hypothesis;

export const experiment = {
  slug: 'opening-verdienen-vs-training',
  name: 'Opening: verdienen (A) tegenover training en geen ervaring nodig (B)',
  hypothesis: heroes.B.hypothesis,
  metric: 'cta_rate',
};
