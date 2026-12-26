// Everything the agent publishes outside its own vacancy pages: job listings, LinkedIn texts and message
// templates. Like the vacancy pages, every claim comes from content/feiten.md.
//
// After the first load the database (recruitment.posts) is the source of truth.
// A post's code travels in its link as utm_content, so visits and applications can be traced back to it.
// Links are stored as a path; the address of the vacancy site is added when the post is published.
import { roles } from './vacatures.mjs';

const role = Object.fromEntries(roles.map((r) => [r.slug, r]));
const bullets = (items) => items.map((item) => `- ${item}`).join('\n');
const lower = (text) => text[0].toLowerCase() + text.slice(1);

const offer = ['Verdienen per resultaat, zonder plafond', 'Een training vanaf je eerste dag', 'Een hecht team om je heen', 'Kans om door te groeien naar teamleider'];

const pay =
  'Je verdient per resultaat. Hoe meer mensen je enthousiast maakt, hoe meer je verdient, en er zit geen plafond op: €300+ per dag is mogelijk. In het eerste gesprek rekenen we samen uit wat realistisch is voor jou.';

const company =
  'True Culture Marketing is een face-to-face field marketingbureau uit Noord-Nederland. We werven klanten voor verschillende opdrachtgevers, met een team dat elkaar scherp houdt en elkaars successen viert.';

/** The vacancy as plain text, for job boards. It must stand on its own: applicants there may never see our page. */
function listing(r, city, howToApply) {
  return `Bijbaan of fulltime in en rond ${city}. Geen ervaring of cv nodig: je krijgt een training en gaat altijd met je team op pad.

Over de functie
${r.about[0]}

Wat je doet
${bullets(r.tasks)}

Wat we vragen
${bullets(r.requirements)}

Wat je krijgt
${bullets(offer)}

Wat je verdient
${pay}

Zo ziet je werkdag eruit
Je begint de dag met je team en hoort waar jullie naartoe gaan. Daarna ${lower(r.dayTalk)} Aan het eind van de dag kijk je met je team terug: wat ging goed, wat kan beter en wat heb je verdiend?

Solliciteren
${howToApply}

Over True Culture Marketing
${company}`;
}

const viaIndeed =
  'Solliciteer direct via Indeed met je naam en telefoonnummer. Een cv of motivatiebrief is niet nodig. We bellen je binnen 24 uur, vertellen hoe het werk eruitziet en beantwoorden al je vragen. Daarna maken we kennis en kijken we samen of het werk bij je past.';

const viaSite =
  'Solliciteren duurt 2 minuten: je laat je naam, telefoonnummer, e-mailadres en woonplaats achter. Een cv of motivatiebrief is niet nodig. We bellen je binnen 24 uur, vertellen hoe het werk eruitziet en beantwoorden al je vragen. Daarna maken we kennis en kijken we samen of het werk bij je past.';

function indeed(code, r, city, landing) {
  return {
    code,
    channel: 'indeed',
    kind: 'job_listing',
    role_slug: r.slug,
    landing_slug: landing,
    content: {
      title: r.job_title,
      location: city,
      job_type: 'Parttime, Fulltime',
      pay_field: 'Niet invullen: er is geen vast bedrag. De beloning staat in de tekst.',
      description: listing(r, city, viaIndeed),
      apply_method: 'Solliciteren via Indeed, met meldingen naar het postvak van True Culture. Zet "cv verplicht" uit.',
      posting_notes: 'Eén vacature per plaats en functie. Na 30 dagen laten verlopen en een andere combinatie plaatsen: dubbele of telkens ververste vacatures verbergt Indeed.',
    },
  };
}

export const posts = [
  // Indeed: three free listings a month. The first month one per role, spread over the three cities.
  indeed('indeed-deur-aan-deur-groningen', role['deur-aan-deur'], 'Groningen', 'promotor-deur-aan-deur-groningen'),
  indeed('indeed-straatwerving-leeuwarden', role['straatwerving'], 'Leeuwarden', 'promotor-straatwerving-leeuwarden'),
  indeed('indeed-events-assen', role['events-en-in-store'], 'Assen', 'promotor-events-en-in-store-assen'),

  // LinkedIn allows one free job at a time; it links to our own page, so the visit is measured.
  {
    code: 'li-job-deur-aan-deur-groningen',
    channel: 'linkedin_job',
    kind: 'job_listing',
    role_slug: 'deur-aan-deur',
    landing_slug: 'promotor-deur-aan-deur-groningen',
    content: {
      title: role['deur-aan-deur'].job_title,
      location: 'Groningen',
      job_type: 'Parttime, Fulltime',
      workplace: 'Op locatie',
      description: listing(role['deur-aan-deur'], 'Groningen', viaSite),
      apply_method: 'Solliciteren op de website van het bedrijf (externe link).',
      link_path: '/werk/promotor-deur-aan-deur-groningen?utm_source=linkedin&utm_medium=job&utm_content=li-job-deur-aan-deur-groningen',
      posting_notes: 'Gratis vacature: er kan er één tegelijk open staan. Na twee weken wisselen van functie of plaats.',
    },
  },

  {
    code: 'li-pagina-profiel',
    channel: 'linkedin_page',
    kind: 'profile',
    content: {
      name: 'True Culture Marketing',
      tagline: 'Face-to-face field marketing in Groningen, Friesland en Drenthe. Bijbaan of fulltime als promotor.',
      about: `True Culture Marketing is een face-to-face field marketingbureau uit Noord-Nederland. We werven klanten voor verschillende opdrachtgevers: aan de deur, op straat en op events in Groningen, Friesland en Drenthe.

De naam zegt het al: cultuur voorop. Field marketing draait om gesprekken, en een goed gesprek voer je alleen als je energie hebt, weet waar je over praat en je gesteund voelt door je team. Daarom investeren we in onze mensen: in training, in coaching en in een sfeer waarin je jezelf kunt zijn.

Werken bij True Culture
- Als promotor deur-aan-deur, straatwerving of events en in-store
- Bijbaan of fulltime, ook naast je studie of een andere baan
- Geen ervaring of cv nodig: je krijgt een training vanaf je eerste dag
- Je gaat altijd met je team op pad
- Je verdient per resultaat, zonder plafond
- Doorgroeien naar teamleider is mogelijk

Waar we voor staan
Eerlijk: geen mooie praatjes, wel duidelijke afspraken.
Samen: je staat er nooit alleen voor.
Groei: met training en coaching word je elke week beter.
Plezier: hard werken mag leuk zijn.

Solliciteren duurt 2 minuten en binnen 24 uur bellen we je.`,
      industry: 'Reclame en marketing',
      specialties: ['Field marketing', 'Face-to-face marketing', 'Deur-aan-deur', 'Straatwerving', 'Events en in-store promotie'],
      button: 'Website bezoeken',
      link_path: '/werk?utm_source=linkedin&utm_medium=social&utm_content=li-pagina-profiel',
      posting_notes: 'Logo: het beeldmerk op zwart. Omslag: een teamfoto zodra die er is, anders de gele woordmerkbanner.',
    },
  },

  // LinkedIn posts. The first line must make sense on its own (the rest sits behind "meer weergeven"),
  // the link goes in the first comment, at most three hashtags. Best posted Tuesday to Thursday morning.
  {
    code: 'li-post-01-start',
    channel: 'linkedin_page',
    kind: 'organic_post',
    content: {
      text: `Geen cv. Geen ervaring. Wel binnen 24 uur een belletje.

Wij zoeken promotors in Groningen, Leeuwarden en Assen. Bijbaan of fulltime.

Wat je doet: gesprekken voeren. Aan de deur, op straat of bij een stand op een event. Je vertelt over het aanbod van een van onze opdrachtgevers en helpt mensen om klant te worden.

Wat je krijgt:
→ Een training vanaf je eerste dag
→ Een team waarmee je altijd samen op pad gaat
→ Verdienen per resultaat, zonder plafond
→ De kans om door te groeien naar teamleider

Eerlijk is eerlijk: niet iedereen zegt ja. Dat hoort erbij, ook bij de besten. Je leert om een nee niet persoonlijk op te vatten, en daar heb je je hele carrière plezier van.

Solliciteren duurt 2 minuten. De link staat in de eerste reactie.

#vacature #bijbaan #Groningen`,
      first_comment: 'Bekijk de vacatures en solliciteer in 2 minuten: [link]',
      link_path: '/werk?utm_source=linkedin&utm_medium=social&utm_content=li-post-01-start',
      visual: { headline: 'Geen cv. Geen ervaring.', accent: 'Wel een team.', sub: 'Promotors gezocht in Groningen, Leeuwarden en Assen' },
    },
  },
  {
    code: 'li-post-02-werkdag',
    channel: 'linkedin_page',
    kind: 'organic_post',
    content: {
      text: `Hoe ziet een werkdag als promotor er echt uit?

1. Samen van start
Je begint de dag met je team. Je hoort waar jullie naartoe gaan en wat het plan voor vandaag is.

2. In gesprek
Aan de deur, op straat of op een event. Niet iedereen zegt ja, en dat is normaal.

3. Samen afsluiten
Aan het eind van de dag kijk je met je team terug: wat ging goed, wat kan beter en wat heb je verdiend?

Je staat er nooit alleen voor. En ervaring heb je niet nodig: je krijgt een training en onderweg tips van ervaren collega's.

We zoeken collega's in Groningen, Friesland en Drenthe. Bijbaan of fulltime. De vacatures staan in de eerste reactie.

#vacature #fieldmarketing #NoordNederland`,
      first_comment: 'Hier vind je de vacatures per plaats: [link]',
      link_path: '/werk?utm_source=linkedin&utm_medium=social&utm_content=li-post-02-werkdag',
      visual: { headline: 'Een werkdag', accent: 'in het veld', sub: 'Samen van start. In gesprek. Samen afsluiten.' },
    },
  },
  {
    code: 'li-post-03-nee',
    channel: 'linkedin_page',
    kind: 'organic_post',
    content: {
      text: `"Wat als mensen nee zeggen?" Een terechte vraag als je over dit werk nadenkt.

Ons eerlijke antwoord: dat gebeurt. Niet iedereen zegt ja, ook niet tegen de besten.

Het verschil zit in wat je ermee doet. Bij ons leer je om een nee niet persoonlijk op te vatten. Je team houdt je scherp en gemotiveerd, en elk gesprek maakt je beter.

Wat je eraan overhoudt: overtuigen, presenteren en tegen een stootje kunnen. Daar heb je je hele carrière plezier van, wat je daarna ook gaat doen.

Durf je het aan? We zoeken promotors voor deur-aan-deur, straatwerving en events in Groningen, Leeuwarden en Assen. Geen ervaring of cv nodig.

De vacatures staan in de eerste reactie.

#vacature #sales #Groningen`,
      first_comment: 'Bekijk de vacatures en solliciteer in 2 minuten: [link]',
      link_path: '/werk?utm_source=linkedin&utm_medium=social&utm_content=li-post-03-nee',
      visual: { headline: 'Wat als mensen', accent: 'nee zeggen?', sub: 'Dat hoort erbij. Ook bij de besten.' },
    },
  },
  {
    code: 'li-post-04-bijbaan',
    channel: 'linkedin_page',
    kind: 'organic_post',
    content: {
      text: `Een bijbaan waarbij je inzet bepaalt wat je verdient.

Bij de meeste bijbanen staat vast wat je verdient, hoe hard je ook werkt. Bij ons verdien je per resultaat, zonder plafond.

Hoe het werkt:
→ Je geeft zelf aan hoeveel dagen je wilt werken: 1 à 2 dagen per week, 3 à 4 dagen of fulltime
→ Het kan naast je studie of een andere baan
→ Je krijgt een training vanaf je eerste dag
→ Je gaat altijd met je team op pad

Wat je verdient hangt af van je resultaat: €300+ per dag is mogelijk. In het eerste gesprek rekenen we samen uit wat realistisch is voor jou.

We zoeken promotors in Groningen, Leeuwarden en Assen. Solliciteren duurt 2 minuten, zonder cv. De link staat in de eerste reactie.

#bijbaan #vacature #Groningen`,
      first_comment: 'Kies je plaats en solliciteer in 2 minuten: [link]',
      link_path: '/werk?utm_source=linkedin&utm_medium=social&utm_content=li-post-04-bijbaan',
      visual: { headline: 'Jouw inzet,', accent: 'jouw verdienste', sub: 'Bijbaan of fulltime als promotor in Noord-Nederland' },
    },
  },

  // Message templates. [voornaam] and the other square brackets are filled in by hand: every message is
  // sent by a person from their own account, one at a time.
  {
    code: 'li-bericht-uitnodiging',
    channel: 'linkedin_personal',
    kind: 'message_template',
    content: {
      type: 'connection_note',
      text: 'Hoi [voornaam], ik zag dat je in [plaats] woont en openstaat voor werk. Wij zoeken promotors bij True Culture Marketing, als bijbaan of fulltime. Ervaring is niet nodig: je krijgt een training en gaat altijd met een team op pad. Mag ik je de vacature sturen?',
      when_to_use: 'Alleen bij mensen in Groningen, Friesland of Drenthe die op LinkedIn aangeven dat ze werk zoeken, of die op een van onze posts reageerden. Eén keer; geen reactie is ook een antwoord.',
    },
  },
  {
    code: 'li-bericht-vacature',
    channel: 'linkedin_personal',
    kind: 'message_template',
    content: {
      type: 'message',
      text: `Hoi [voornaam], dank voor het accepteren!

Kort wat het werk inhoudt: je voert gesprekken aan de deur, op straat of op events en vertelt over het aanbod van een van onze opdrachtgevers. Je werkt altijd met je team, krijgt een training vanaf je eerste dag en verdient per resultaat.

Hier staan de vacatures per plaats: [link]

Solliciteren duurt 2 minuten en een cv is niet nodig. Heb je eerst een vraag? Stel hem gerust hier.`,
      link_path: '/werk?utm_source=linkedin&utm_medium=bericht&utm_content=li-bericht-vacature',
      when_to_use: 'Nadat iemand de uitnodiging heeft geaccepteerd of zelf om meer informatie vraagt. Daarna alleen nog antwoorden op vragen, niet blijven aandringen.',
    },
  },
  {
    code: 'wa-antwoord-eerste-vraag',
    channel: 'whatsapp',
    kind: 'message_template',
    content: {
      type: 'message',
      text: `Hoi [voornaam], leuk dat je appt!

[antwoord op de vraag, in één of twee zinnen]

Wil je meer weten over het werk en wat je kunt verdienen? Dan bel ik je even, dat praat het makkelijkst. Wanneer komt het jou uit?

Solliciteren kan ook direct, dat duurt 2 minuten: [link]`,
      link_path: '/werk?utm_source=whatsapp&utm_medium=bericht&utm_content=wa-antwoord-eerste-vraag',
      when_to_use: 'Als iemand via de WhatsApp-knop op een vacaturepagina een vraag stelt. Antwoord binnen een paar uur; wie een vraag stelt, is bijna zover.',
    },
  },
  {
    code: 'wa-geen-gehoor',
    channel: 'whatsapp',
    kind: 'message_template',
    content: {
      type: 'message',
      text: `Hoi [voornaam], [naam] van True Culture hier. Je hebt gesolliciteerd als [functie], leuk!

Ik heb je net gebeld maar kreeg je niet te pakken. Wanneer kan ik je het beste bellen? Dan vertel ik je hoe het werk eruitziet en wat je kunt verdienen, en kun je al je vragen stellen.`,
      when_to_use: 'Direct na een gemiste belpoging bij een nieuwe sollicitant, binnen de 24 uur die we beloven. Bel daarna nog één keer op het moment dat de sollicitant noemt.',
    },
  },
];
