// Everything the agent publishes outside its own vacancy pages: job listings, LinkedIn texts and message
// templates. Like the vacancy pages, every claim comes from content/feiten.md.
//
// After the first load the database (recruitment.posts) is the source of truth.
// A post's code travels in its link as utm_content, so visits and applications can be traced back to it.
// Links are stored as a path; the address of the vacancy site is added when the post is published.
import { cities, roles, offer } from './vacatures.mjs';

const role = Object.fromEntries(roles.map((r) => [r.slug, r]));

// What whoever places a LinkedIn post needs to know. Part of the post, so the critic reads it too.
const postNotes =
  'Zet de link direct na het plaatsen in de eerste reactie. Vul als alt-tekst van het beeld de tekst in die erop staat. Vragen onder de post beantwoord je met de vaste antwoorden uit wa-antwoord-eerste-vraag. Laat kritische reacties staan en antwoord kort en eerlijk.';

// The fixed lines on the image of a LinkedIn post. They are part of the post, so the critic reads them too.
const visualFooter = { footer: 'Link in de eerste reactie', tag: 'Bijbaan of fulltime' };

/** A ready-made link for every vacancy page, so nobody has to type an address in a chat. */
const waLinks = (code) => ({
  'Alle vacatures': `/werk?utm_source=whatsapp&utm_medium=bericht&utm_content=${code}`,
  ...Object.fromEntries(
    roles.flatMap((r) => cities.map((c) => [`${r.name} in ${c.city}`, `/werk/${r.landing_prefix}-${c.slug}?utm_source=whatsapp&utm_medium=bericht&utm_content=${code}`])),
  ),
});
const bullets = (items) => items.map((item) => `- ${item}`).join('\n');

// On job boards "zonder plafond" is left out: Indeed advises against promises of unlimited earnings.
const pay =
  'Je verdient per resultaat: wat je op een dag verdient, hangt af van je resultaat. €300+ per dag is mogelijk. In het eerste gesprek rekenen we samen uit wat realistisch is voor jou. In dat gesprek hoor je ook welke projecten er lopen.';

const company =
  'True Culture Marketing is een face-to-face field marketingbureau uit Noord-Nederland. We werven klanten voor verschillende opdrachtgevers: aan de deur, op straat en op events in Groningen, Friesland en Drenthe.';

// What a job board needs before this listing may be placed, and the company has not published. Until the
// company confirms these, a listing stays a concept (see recruitment.backlog, kind "question").
const beforePosting =
  'Nog niet plaatsen. Eerst bevestigt het bedrijf: (1) of er naast de beloning per resultaat een vast deel is, (2) of je in loondienst of als zelfstandige werkt, (3) om welk product of welke dienst het gaat, (4) in welke plaats het team werkt en verzamelt: een vacaturebank vraagt een plaats, en het bedrijf heeft alleen de provincies genoemd. Indeed en LinkedIn vragen de eerste drie bij werk op provisie. Daarna komen ze in de tekst en volgt een nieuwe beoordeling.';

/** The vacancy as plain text, for job boards. It must stand on its own: applicants there may never see our page. */
function listing(r, city, howToApply) {
  return `${r.pitchA}. Je verdient per resultaat. Bijbaan of fulltime in ${city}. Geen ervaring of cv nodig: je krijgt een training en gaat altijd met je team op pad.

Over de functie
${r.about.join(' ')}

Wat je doet
${bullets(r.tasks)}

Wat we vragen
${bullets(r.requirements)}

Wat je krijgt
${bullets(offer)}

Wat je verdient
${pay}

Zo ziet je werkdag eruit
Je begint de dag met je team en hoort waar jullie naartoe gaan. ${r.dayTalk.split('. ')[0]}. Een nee hoort erbij. Aan het eind van de dag kijk je met je team terug: wat ging goed, wat kan beter en wat heb je verdiend?

Solliciteren
${howToApply}

Over True Culture Marketing
${company}`;
}

const viaBoard = (board) =>
  `Solliciteer direct via ${board}. Een cv of motivatiebrief is niet nodig. Geef aan hoeveel dagen per week je beschikbaar bent: 1 à 2 dagen, 3 à 4 dagen of fulltime. Dan kijken we samen wat past. Zet je telefoonnummer erbij: we bellen je binnen 24 uur, vertellen hoe het werk eruitziet en beantwoorden al je vragen. Daarna maken we kennis en kijken we samen of het werk bij je past.`;
const viaIndeed = viaBoard('Indeed');

const viaSite =
  'Solliciteren duurt 2 minuten: je vult je naam, telefoonnummer, e-mailadres en woonplaats in en geeft aan hoeveel dagen per week je beschikbaar bent: 1 à 2 dagen, 3 à 4 dagen of fulltime. Een cv of motivatiebrief is niet nodig. We bellen je binnen 24 uur, vertellen hoe het werk eruitziet en beantwoorden al je vragen. Daarna maken we kennis en kijken we samen of het werk bij je past.';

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
      pay_field: 'Leeg laten: er is geen vast bedrag gepubliceerd. Vul geen schatting in; hoe je verdient staat in de tekst.',
      description: listing(r, city, viaIndeed),
      apply_method: 'Solliciteren via Indeed, met meldingen naar het postvak van True Culture. Zet "cv verplicht" uit, zet "telefoonnummer" als vraag aan en voeg de vraag toe: "Hoeveel dagen per week ben je beschikbaar?"',
      posting_notes: `${beforePosting} Maak de kopjes vet en de opsommingen tot lijstjes. Tel sollicitaties uit de meldingen van Indeed en leg ze vast met bron indeed en de code van deze vacature. Eén vacature per plaats en functie, en dezelfde vacature niet ook via de feed aanbieden: dubbele of telkens ververste vacatures verbergt Indeed. Na 30 dagen laten verlopen en een andere combinatie plaatsen.`,
    },
  };
}

export const posts = [
  // Indeed: three free listings a month. The first month one per role, spread over the three provinces.
  indeed('indeed-deur-aan-deur-groningen', role['deur-aan-deur'], 'Groningen', 'promotor-deur-aan-deur-groningen'),
  indeed('indeed-straatwerving-friesland', role['straatwerving'], 'Friesland', 'promotor-straatwerving-friesland'),
  indeed('indeed-events-drenthe', role['events-en-in-store'], 'Drenthe', 'promotor-events-en-in-store-drenthe'),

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
      job_type: 'Parttime (LinkedIn vraagt één keuze; dat fulltime ook kan, staat in de tekst)',
      workplace: 'Op locatie',
      description: listing(role['deur-aan-deur'], 'Groningen', viaSite),
      apply_method: 'Solliciteren op de website van het bedrijf (externe link). Kan dat bij een gratis vacature niet, vervang dan de alinea onder "Solliciteren" door de tekst in solliciteren_via_linkedin.',
      solliciteren_via_linkedin: viaBoard('LinkedIn'),
      link_path: '/werk/promotor-deur-aan-deur-groningen?utm_source=linkedin&utm_medium=job&utm_content=li-job-deur-aan-deur-groningen',
      posting_notes: `${beforePosting} Gratis vacature: er kan er één tegelijk open staan. Na twee weken wisselen van functie of plaats.`,
    },
  },

  {
    code: 'li-pagina-profiel',
    channel: 'linkedin_page',
    kind: 'profile',
    content: {
      name: 'True Culture Marketing',
      tagline: 'Wij werven klanten aan de deur, op straat en op events in Noord-Nederland. Bijbaan of fulltime als promotor.',
      about: `True Culture Marketing is een face-to-face field marketingbureau uit Noord-Nederland. We werven klanten voor verschillende opdrachtgevers: aan de deur, op straat en op events in Groningen, Friesland en Drenthe.

Bij ons staat cultuur voorop. Field marketing draait om gesprekken. Een goed gesprek voer je alleen als je energie hebt, weet waar je over praat en je gesteund voelt door je team. Daarom investeren we in training en coaching.

Werken bij True Culture
- Als promotor deur-aan-deur, straatwerving of events en in-store
- Je voert gesprekken en helpt mensen om klant te worden bij een van onze opdrachtgevers. Niet iedereen zegt ja, en dat is normaal
- Bijbaan of fulltime, ook naast je studie of een andere baan
- Geen ervaring of cv nodig: je krijgt een training vanaf je eerste dag
- Je gaat altijd met je team op pad
- Je verdient per resultaat
- Doorgroeien naar teamleider is mogelijk

Waar we voor staan
Eerlijk: geen mooie praatjes, wel duidelijke afspraken.
Samen: je staat er nooit alleen voor.
Groei: je krijgt training en coaching, en wie wil, kan doorgroeien.
Plezier: hard werken mag leuk zijn.

Solliciteren duurt 2 minuten via de knop 'Website bezoeken' bovenaan deze pagina. Binnen 24 uur bellen we je.`,
      industry: 'Marketingdiensten',
      specialties: ['Field marketing', 'Face-to-face marketing', 'Deur-aan-deur', 'Straatwerving', 'Events en in-store promotie'],
      button: 'Website bezoeken',
      link_path: '/werk?utm_source=linkedin&utm_medium=social&utm_content=li-pagina-profiel',
      posting_notes:
        "Adres van de pagina: true-culture-marketing (is dat bezet: trueculturemarketing). Websiteveld: https://trueculture.nl. Aangepaste knop 'Website bezoeken': het adres van de vacaturesite met de code van dit profiel erachter (link_path). Heet de knop in LinkedIn anders, pas dan de slotzin van de tekst aan en laat hem opnieuw beoordelen. Bedrijfsgrootte, bedrijfstype en vestigingsplaats vult het bedrijf zelf in: die staan niet op de website. Logo: het beeldmerk op zwart. Omslag: een teamfoto zodra die er is, anders de gele woordmerkbanner. Vraag collega's om de pagina te volgen en de eerste posts te delen: een nieuwe pagina heeft nog geen bereik. Delen doe je met 'Opnieuw posten' zonder eigen tekst: dan blijft het de oorspronkelijke post, met de link in de eerste reactie. Schrijf je er zelf iets bij, zet de link dan ook in je eigen eerste reactie.",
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

Wij zoeken promotors in Groningen, Friesland en Drenthe. Bijbaan of fulltime.

Wat je doet: gesprekken voeren. Aan de deur, op straat of bij een stand op een event. Je vertelt over het aanbod van een van onze opdrachtgevers en helpt mensen om klant te worden.

Wat je krijgt:
→ Een training vanaf je eerste dag
→ Een team waarmee je altijd samen op pad gaat
→ Coaching en tips van ervaren collega's
→ De kans om door te groeien naar teamleider

Je verdient per resultaat: wat je op een dag verdient, hangt af van je resultaat. In het eerste gesprek rekenen we samen uit wat realistisch is voor jou.

Eerlijk is eerlijk: niet iedereen zegt ja. Dat hoort erbij, en je leert om een nee niet persoonlijk op te vatten.

Solliciteren duurt 2 minuten. De link staat in de eerste reactie.

#vacature #bijbaan #Groningen`,
      first_comment: 'Bekijk de vacatures en solliciteer in 2 minuten: [link]',
      link_path: '/werk?utm_source=linkedin&utm_medium=social&utm_content=li-post-01-start',
      visual: { headline: 'Geen cv. Geen ervaring.', accent: 'Wel een training.', sub: 'Promotors gezocht: aan de deur, op straat en op events in Groningen, Friesland en Drenthe', ...visualFooter },
      posting_notes: `Plaats deze post in een week waarin het team elke dag terugbelt: de eerste regel belooft een belletje binnen 24 uur. ${postNotes}`,
    },
  },
  {
    code: 'li-post-02-werkdag',
    channel: 'linkedin_page',
    kind: 'organic_post',
    content: {
      text: `Bijbaan of fulltime als promotor: zo ziet je werkdag eruit.

Als promotor voer je gesprekken en help je mensen om klant te worden bij een van onze opdrachtgevers.

1. Samen van start
Je begint de dag met je team. Je hoort waar jullie naartoe gaan en wat het plan voor vandaag is.

2. In gesprek
Aan de deur, op straat of op een event. Niet iedereen zegt ja, en dat is normaal.

3. Samen afsluiten
Aan het eind van de dag kijk je met je team terug: wat ging goed, wat kan beter en wat heb je verdiend?

Je verdient per resultaat: wat je op een dag verdient, hangt af van je resultaat. Ervaring heb je niet nodig: je krijgt een training en onderweg tips van ervaren collega's.

We zoeken promotors in Groningen, Friesland en Drenthe. Solliciteren duurt 2 minuten, zonder cv. De link staat in de eerste reactie.

#vacature #bijbaan #NoordNederland`,
      first_comment: 'Bekijk de vacatures en solliciteer in 2 minuten: [link]',
      link_path: '/werk?utm_source=linkedin&utm_medium=social&utm_content=li-post-02-werkdag',
      visual: { headline: 'Een werkdag', accent: 'als promotor', sub: 'Aan de deur, op straat of op events in Groningen, Friesland en Drenthe', ...visualFooter },
      posting_notes: postNotes,
    },
  },
  {
    code: 'li-post-03-nee',
    channel: 'linkedin_page',
    kind: 'organic_post',
    content: {
      text: `"Wat als mensen nee zeggen?" Een terechte vraag als je nadenkt over werk als promotor.

Ons eerlijke antwoord: dat gebeurt, en het hoort bij het werk. Als promotor spreek je mensen aan, vertel je over het aanbod van een van onze opdrachtgevers en help je ze om klant te worden. Niet iedereen zegt ja, en dat is normaal.

Je staat er niet alleen voor:
→ Je krijgt een training vanaf je eerste dag
→ Je gaat altijd met je team op pad
→ Je krijgt onderweg tips van ervaren collega's
→ Je leert om een nee niet persoonlijk op te vatten

Je verdient per resultaat: wat je op een dag verdient, hangt af van je resultaat. Wat realistisch is voor jou, rekenen we samen uit in het eerste gesprek.

Past dat bij je? We zoeken promotors in Groningen, Friesland en Drenthe: voor deur-aan-deur, straatwerving en events. Geen ervaring of cv nodig.

Solliciteren duurt 2 minuten. De link staat in de eerste reactie.

#vacature #bijbaan #Groningen`,
      first_comment: 'Bekijk de vacatures en solliciteer in 2 minuten: [link]',
      link_path: '/werk?utm_source=linkedin&utm_medium=social&utm_content=li-post-03-nee',
      visual: { headline: 'Wat als mensen', accent: 'nee zeggen?', sub: 'Dat hoort erbij. Je staat er niet alleen voor. Promotors gezocht in Groningen, Friesland en Drenthe', ...visualFooter },
      posting_notes: postNotes,
    },
  },
  {
    code: 'li-post-04-bijbaan',
    channel: 'linkedin_page',
    kind: 'organic_post',
    content: {
      text: `Een bijbaan naast je studie of je andere baan? Als promotor kan dat.

Bij je sollicitatie geef je aan hoeveel dagen per week je beschikbaar bent: 1 à 2 dagen, 3 à 4 dagen of fulltime. Daarna kijken we samen wat past.

Wat het werk is: je voert gesprekken aan de deur, op straat of op events en helpt mensen om klant te worden bij een van onze opdrachtgevers. Niet iedereen zegt ja, en dat is normaal.

Hoe het werkt:
→ Ervaring heb je niet nodig: je krijgt een training vanaf je eerste dag
→ Je gaat altijd met je team op pad

Je verdient per resultaat: wat je op een dag verdient, hangt af van je resultaat. €300+ per dag is mogelijk. In het eerste gesprek rekenen we samen uit wat realistisch is voor jou.

We zoeken promotors in Groningen, Friesland en Drenthe. Solliciteren duurt 2 minuten, zonder cv. De link staat in de eerste reactie.

#bijbaan #vacature #Groningen`,
      first_comment: 'Kies je regio en solliciteer in 2 minuten: [link]',
      link_path: '/werk?utm_source=linkedin&utm_medium=social&utm_content=li-post-04-bijbaan',
      visual: { headline: 'Bijbaan naast', accent: 'studie of baan?', sub: 'Promotor in Groningen, Friesland en Drenthe', ...visualFooter },
      posting_notes: postNotes,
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
      text: 'Hoi [voornaam], ik zag dat je openstaat voor werk. True Culture zoekt promotors in [regio]: gesprekken aan de deur, op straat of op events, betaald per resultaat. Mag ik je de vacatures sturen?',
      when_to_use: 'Bij mensen in Groningen, Friesland of Drenthe die op hun profiel aangeven dat ze openstaan voor werk. Vul bij [regio] Groningen, Friesland of Drenthe in; een plaats pas als het bedrijf die heeft bevestigd. Eén keer; geen reactie is ook een antwoord.',
      text_na_reactie: 'Hoi [voornaam], dank voor je reactie op onze post. True Culture zoekt promotors in Groningen, Friesland en Drenthe, als bijbaan of fulltime. Mag ik je de vacatures sturen?',
      when_to_use_na_reactie: 'Alleen bij wie onder een van onze posts een reactie schreef waaruit belangstelling blijkt, niet bij alleen een like. Antwoord eerst onder de post zelf. Ook één keer.',
      posting_notes: "Een collega verstuurt elke uitnodiging zelf, met de hand, vanaf het eigen profiel. Geen hulpprogramma's en niet door de agent: LinkedIn staat geautomatiseerd uitnodigen niet toe. Bewaar niets over de ontvanger buiten LinkedIn. Een bericht bij een uitnodiging mag bij een gratis LinkedIn-account hooguit 200 tekens zijn, en LinkedIn beperkt hoeveel uitnodigingen met een bericht je per maand verstuurt. Kies op regio en op het signaal dat iemand openstaat voor werk; nooit op foto, naam of leeftijd. Kijk ook welk werk iemand zelf zoekt: zoekt iemand duidelijk iets anders dan een bijbaan of werk met klantcontact, stuur dan niets. LinkedIn telt mee terwijl je typt. Past het bericht niet door een lange voornaam, schrijf dan 'aan de deur of op straat' in plaats van 'aan de deur, op straat of op events'.",
    },
  },
  {
    code: 'li-bericht-vacature',
    channel: 'linkedin_personal',
    kind: 'message_template',
    content: {
      type: 'message',
      text: `Hoi [voornaam], dank voor het accepteren!

Kort wat het werk bij True Culture inhoudt: je voert gesprekken aan de deur, op straat of op events, vertelt over het aanbod van een van onze opdrachtgevers en helpt mensen om klant te worden. Niet iedereen zegt ja, en dat hoort erbij. Je werkt altijd met je team, krijgt een training vanaf je eerste dag en verdient per resultaat.

Het kan als bijbaan of fulltime, en ervaring heb je niet nodig.

Hier staan de vacatures per regio: [link]

Solliciteren duurt 2 minuten en een cv is niet nodig. Binnen 24 uur bellen we je. Heb je eerst een vraag? Stel hem gerust hier.`,
      opening_als_iemand_zelf_vroeg: 'Hoi [voornaam], leuk dat je meer wilt weten!',
      link_path: '/werk?utm_source=linkedin&utm_medium=bericht&utm_content=li-bericht-vacature',
      when_to_use: 'Een collega verstuurt dit zelf, vanaf het eigen profiel. Nadat iemand de uitnodiging heeft geaccepteerd. Vroeg iemand zelf om informatie, gebruik dan de andere openingszin. Daarna alleen nog antwoorden op vragen, niet blijven aandringen.',
    },
  },
  {
    code: 'wa-antwoord-eerste-vraag',
    channel: 'whatsapp',
    kind: 'message_template',
    content: {
      type: 'message',
      text: `Hoi! [naam] van True Culture hier. Leuk dat je appt!

[antwoord op de vraag: zie de vaste antwoorden]

Solliciteren duurt 2 minuten en kan hier: [link]

Liever eerst even bellen? Zeg het gerust, dan bel ik je.`,
      answers: {
        'Wat verdien ik?': 'Je verdient per resultaat: wat je op een dag verdient, hangt af van je resultaat. €300+ per dag is mogelijk. Wat realistisch is voor jou, rekenen we samen uit in het eerste gesprek. [Zeg erbij of er een vast deel is.]',
        'Heb ik ervaring nodig?': 'Nee. Je krijgt een training over gesprekken voeren en over het project waar je aan werkt, en je gaat altijd met je team op pad.',
        'Kan het als bijbaan?': 'Ja, ook naast je studie of een andere baan. Bij je sollicitatie geef je aan hoeveel dagen per week je beschikbaar bent, en dan kijken we samen wat past.',
        'Voor wie werk ik?': 'We werken voor verschillende opdrachtgevers. Welke projecten er nu lopen, vertel ik je graag in het eerste gesprek. [Mag je het soort product of dienst noemen? Zet dat erbij.]',
        'Waar werk ik?': 'In Groningen, Friesland en Drenthe. Je werkt met je team op wisselende locaties. [Zeg waar het team in die regio verzamelt.]',
        'Een andere vraag': 'Beantwoord hem zelf, kort en eerlijk. Weet je het antwoord niet zeker, zeg dat dan en stel voor om te bellen.',
      },
      link_path: '/werk?utm_source=whatsapp&utm_medium=bericht&utm_content=wa-antwoord-eerste-vraag',
      links: waLinks('wa-antwoord-eerste-vraag'),
      when_to_use: 'Als iemand via de WhatsApp-knop een vraag stelt. Antwoord vanaf het WhatsApp-nummer van het bedrijf, binnen een paar uur. Kopieer de link van de vacature waar de vraag over gaat (veld links); weet je die niet, gebruik dan het overzicht. Reageert iemand niet meer, stuur dan geen herinnering.',
      posting_notes: 'Het team krijgt de links volledig, met het adres van de vacaturesite ervoor, klaar om te kopiëren (node scripts/content.mjs links wa-antwoord-eerste-vraag). Typ een adres nooit zelf over: één tikfout geeft een foutpagina. Staan er nog vierkante haken in je bericht, dan is het niet af: vul ze in of haal ze weg. Gebruik het nummer van de vraagsteller alleen voor dit gesprek: niet in een lijst zetten, niet later opnieuw benaderen. Dezelfde antwoorden gelden voor vragen onder een LinkedIn-post. Noteer vragen die niet in de lijst staan, zonder naam of nummer: daarmee worden de vacaturepagina\'s beter. Wie via deze link solliciteert, telt als bron "whatsapp". Waar iemand de eerste keer vandaan kwam, staat dan niet meer bij de sollicitatie.',
    },
  },
  {
    code: 'wa-geen-gehoor',
    channel: 'whatsapp',
    kind: 'message_template',
    content: {
      type: 'message',
      text: `Hoi [voornaam], [naam] van True Culture hier. Je hebt gesolliciteerd als [functie], leuk!

Ik heb je net gebeld, maar kreeg je niet te pakken. Wanneer kan ik je het beste bellen? Dan vertel ik je hoe het werk eruitziet en hoe je verdient, en kun je al je vragen stellen.`,
      opening_zonder_functie: 'Hoi [voornaam], [naam] van True Culture hier. Je hebt bij ons gesolliciteerd, leuk!',
      when_to_use: 'Direct na een gemiste belpoging, binnen de 24 uur die we beloven, vanaf het WhatsApp-nummer van het bedrijf. Koos iemand geen functie, gebruik dan de andere openingszin. Bel nog één keer op het moment dat de sollicitant noemt. Komt er geen reactie, stuur dan geen tweede bericht.',
      posting_notes: 'Schrijf de functie met kleine letters (promotor deur-aan-deur). Komt er geen reactie op het bericht, bel dan de volgende werkdag nog één keer op een ander tijdstip. Daarna niet meer.',
    },
  },
];
