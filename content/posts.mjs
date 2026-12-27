// Everything the agent publishes outside its own vacancy pages: job listings, LinkedIn texts and message
// templates. Like the vacancy pages, every claim and the choice of words come from content/feiten.md.
//
// After the first load the database (recruitment.posts) is the source of truth.
// A post's code travels in its link as utm_content, so visits and applications can be traced back to it.
// Links are stored as a path; the address of the vacancy site is added when the post is published.
//
// The first versions (li-post-01 to 04, li-pagina-profiel, li-bericht-*, wa-antwoord-eerste-vraag,
// wa-geen-gehoor and three listings per kind of work) were never placed. They are retired in the database.
import { campaignPage, offer, payText, regions, roles, settings } from './vacatures.mjs';

const [promotor] = roles;

// What whoever places a LinkedIn post needs to know. Part of the post, so the critic reads it too.
const postNotes =
  'Zet de link direct na het plaatsen in de eerste reactie. Vul als alt-tekst van het beeld de tekst in die erop staat. Vragen onder de post beantwoord je met de vaste antwoorden uit wa-antwoord-2. Laat kritische reacties staan en antwoord kort en eerlijk.';

// The fixed lines on the image of a LinkedIn post. They are part of the post, so the critic reads them too.
const visualFooter = { footer: 'Link in de eerste reactie', tag: 'Bijbaan of fulltime' };

/** Every post and message leads straight to a vacancy page: a reader who clicks wants to see the job, not choose one. */
const linkTo = (source, medium, code, page = campaignPage) => `/werk/${page}?utm_source=${source}&utm_medium=${medium}&utm_content=${code}`;

/** A ready-made link for every vacancy page, so nobody has to type an address in a chat. */
const waLinks = (code) => Object.fromEntries(regions.map((r) => [r.slug === 'noord-nederland' ? 'Heel Noord-Nederland' : r.city, linkTo('whatsapp', 'bericht', code, `${promotor.landing_prefix}-${r.slug}`)]));
const bullets = (items) => items.map((item) => `- ${item}`).join('\n');

// The same words as on the page, without the invitation to call: a job board takes applications itself.
const pay = `${payText[0]} ${payText[1]}`;

/** How to get in touch without the form: as good as an application (content/feiten.md, "Contact"). */
const talk = `Bellen of appen kan ook: ${settings['site.company'].phone_display}.`;

const company =
  'True Culture Marketing is een marketingbureau uit Groningen. Met ons team van promotors gaan we in heel Noord-Nederland op pad voor verschillende opdrachtgevers.';

// What a job board may ask that the company would rather not put in the text.
const ifAsked =
  'Vraagt de vacaturebank naar de soort beloning: vast uurloon plus provisie, in loondienst. Vraagt hij om welk product of welke dienst het gaat, leg dat dan eerst aan het bedrijf voor: het bedrijf noemt dat liever niet in de vacature.';

/** The vacancy as plain text, for job boards. It must stand on its own: applicants there may never see our page. */
function listing(region, howToApply) {
  return `Als promotor werk je met je team op verschillende locaties in ${region}. Je gaat met mensen in gesprek, maakt ze nieuwsgierig en vertelt over het aanbod van onze opdrachtgevers. Bijbaan of fulltime, met een vast uurloon en provisie erbovenop. Geen ervaring of cv nodig: je krijgt gratis training en gaat altijd met je team op pad.

Over de functie
${promotor.about.slice(0, 2).join(' ')}

Wat je verdient
${pay} Je uurloon hangt af van je leeftijd: in het eerste gesprek vertellen we wat het voor jou is.

Wat je doet
${bullets(promotor.tasks)}

Wat we vragen
${bullets(promotor.requirements)}

Wat je krijgt
${bullets(offer)}

Zo ziet je werkdag eruit
Je begint de dag met je team en hoort naar welke locatie jullie gaan. Op locatie ga je met mensen in gesprek. Een nee hoort erbij. Aan het eind van de dag kijk je met je team terug: wat ging goed, wat kan beter en wat heb je verdiend?

Solliciteren
${howToApply}

Over True Culture Marketing
${company}`;
}

const viaBoard = (board) =>
  `Solliciteer direct via ${board}. Een cv of motivatiebrief is niet nodig. Geef aan hoeveel dagen per week je beschikbaar bent: 1 à 2 dagen, 3 à 4 dagen of fulltime. Dan kijken we samen wat past. Zet je telefoonnummer erbij: we bellen je binnen 24 uur, vertellen hoe het werk eruitziet en beantwoorden al je vragen. Daarna maken we kennis en kijken we samen of het werk bij je past.`;

const viaSite =
  'Solliciteren duurt 2 minuten: je vult je naam, telefoonnummer, e-mailadres en woonplaats in en geeft aan hoeveel dagen per week je beschikbaar bent: 1 à 2 dagen, 3 à 4 dagen of fulltime. Een cv of motivatiebrief is niet nodig. We bellen je binnen 24 uur, vertellen hoe het werk eruitziet en beantwoorden al je vragen. Daarna maken we kennis en kijken we samen of het werk bij je past.';

function indeed(slug, city, extraNote) {
  return {
    code: `indeed-promotor-${slug}`,
    channel: 'indeed',
    kind: 'job_listing',
    role_slug: promotor.slug,
    landing_slug: `promotor-${slug}`,
    content: {
      title: promotor.job_title,
      location: city,
      job_type: 'Parttime, Fulltime',
      pay_field: 'Vul geen bedrag in: het uurloon hangt af van de leeftijd. Kies bij aanvullende beloning "provisie" en "bonus" als Indeed daarnaar vraagt.',
      description: listing(city, viaBoard('Indeed')),
      apply_method: 'Solliciteren via Indeed, met meldingen naar het postvak van True Culture. Zet "cv verplicht" uit, zet "telefoonnummer" als vraag aan en voeg de vraag toe: "Hoeveel dagen per week ben je beschikbaar?"',
      posting_notes: `${extraNote} ${ifAsked} Maak de kopjes vet en de opsommingen tot lijstjes. Tel sollicitaties uit de meldingen van Indeed en leg ze vast met bron indeed en de code van deze vacature. Plaats deze functie één keer per plaats en niet ook via de feed: dubbele of telkens ververste vacatures verbergt Indeed. Na 30 dagen laten verlopen en een andere regio plaatsen.`,
    },
  };
}
const placeUnknown = 'Een vacaturebank vraagt een plaats, en het bedrijf heeft voor deze provincie alleen de provincie genoemd: vul de plaats in waar het team hier het vaakst werkt.';

export const posts = [
  // Indeed: three free listings a month, one per province.
  indeed('groningen', 'Groningen', 'Plaats: Groningen, waar het bedrijf is gevestigd.'),
  indeed('friesland', 'Friesland', placeUnknown),
  indeed('drenthe', 'Drenthe', placeUnknown),

  // LinkedIn allows one free job at a time; it links to our own page, so the visit is measured.
  {
    code: 'li-job-promotor-groningen',
    channel: 'linkedin_job',
    kind: 'job_listing',
    role_slug: promotor.slug,
    landing_slug: 'promotor-groningen',
    content: {
      title: promotor.job_title,
      location: 'Groningen',
      job_type: 'Parttime (LinkedIn vraagt één keuze; dat fulltime ook kan, staat in de tekst)',
      workplace: 'Op locatie',
      description: listing('Groningen', viaSite),
      apply_method: 'Solliciteren op de website van het bedrijf (externe link). Kan dat bij een gratis vacature niet, vervang dan de alinea onder "Solliciteren" door de tekst in solliciteren_via_linkedin.',
      solliciteren_via_linkedin: viaBoard('LinkedIn'),
      link_path: linkTo('linkedin', 'job', 'li-job-promotor-groningen', 'promotor-groningen'),
      posting_notes: `${ifAsked} Gratis vacature: er kan er één tegelijk open staan. Na twee weken wisselen van regio.`,
    },
  },

  {
    code: 'li-profiel-2',
    channel: 'linkedin_page',
    kind: 'profile',
    content: {
      name: 'True Culture Marketing',
      tagline: 'Marketingbureau uit Groningen. Met ons team van promotors op pad in heel Noord-Nederland. Bijbaan of fulltime.',
      about: `True Culture Marketing is een marketingbureau uit Groningen. We werken voor verschillende opdrachtgevers in heel Noord-Nederland. Dat doen we met persoonlijk contact: onze promotors gaan op verschillende locaties met mensen in gesprek.

Bij ons staat cultuur voorop. Een goed gesprek voer je alleen als je energie hebt, weet waar je over praat en je gesteund voelt door je team. Daarom investeren we in training en coaching.

Werken als promotor
- Je gaat altijd met je team op pad, naar verschillende locaties in Groningen, Friesland en Drenthe
- Je vertelt over het aanbod van een van onze opdrachtgevers en helpt mensen die interesse hebben om klant te worden. Niet iedereen zegt ja, en dat is normaal
- Bijbaan of fulltime, ook naast je studie of een andere baan
- Vast uurloon in loondienst, met provisie erbovenop en een bonus als je je doel haalt
- Geen ervaring of cv nodig: je krijgt veel gratis training, vanaf je eerste dag
- Een gezellig team, met bedrijfsuitjes en borrels
- Doorgroeien naar teamleider is mogelijk

Waar we voor staan
Eerlijk: geen mooie praatjes, wel duidelijke afspraken.
Samen: je staat er nooit alleen voor.
Groei: je krijgt training en coaching, en wie wil, kan doorgroeien.
Plezier: hard werken mag leuk zijn.

Solliciteren kan via de knop 'Website bezoeken' en duurt 2 minuten. Daarna bellen we je binnen 24 uur. ${talk}`,
      industry: 'Marketingdiensten',
      specialties: ['Promotie op locatie', 'Promotieteams', 'Persoonlijk contact', 'Training en coaching'],
      button: 'Website bezoeken',
      link_path: linkTo('linkedin', 'social', 'li-profiel-2'),
      posting_notes:
        "Adres van de pagina: true-culture-marketing (is dat bezet: trueculturemarketing). Websiteveld: https://trueculture.nl. Vestigingsplaats: Groningen. Aangepaste knop 'Website bezoeken': het adres van de vacaturesite met de code van dit profiel erachter (link_path). Heet de knop in LinkedIn anders, pas dan de slotzin van de tekst aan en laat hem opnieuw beoordelen. Bedrijfsgrootte: 2-10 medewerkers. Het bedrijfstype kiest het bedrijf zelf. Logo: het beeldmerk op zwart. Omslag: een teamfoto zodra die er is, anders de gele woordmerkbanner. Vraag collega's om de pagina te volgen en de eerste posts te delen: een nieuwe pagina heeft nog geen bereik. Delen doe je met 'Opnieuw posten' zonder eigen tekst: dan blijft het de oorspronkelijke post, met de link in de eerste reactie. Schrijf je er zelf iets bij, zet de link dan ook in je eigen eerste reactie.",
    },
  },

  // LinkedIn posts. The first line must make sense on its own (the rest sits behind "meer weergeven"),
  // the link goes in the first comment, at most three hashtags. Best posted Tuesday to Thursday morning.
  {
    code: 'li-post-05-start',
    channel: 'linkedin_page',
    kind: 'organic_post',
    content: {
      // The first line and the one under it follow the headline the company chose for the pages.
      text: `€300+ per dag als promotor (m/v/x).

Je krijgt een vast uurloon, met provisie erbovenop. Wat je verdient, hangt af van je resultaat.

Wat je doet: je gaat met je team op pad naar verschillende locaties in Noord-Nederland. Je voert gesprekken over het aanbod van een van onze opdrachtgevers en helpt mensen om klant te worden. Niet iedereen zegt ja. Dat hoort erbij, en je leert om een nee niet persoonlijk op te vatten.

Wat je krijgt:
→ Een baan in loondienst, als bijbaan of fulltime
→ Een bonus als je je doel haalt
→ Veel gratis training, vanaf je eerste dag
→ Een gezellig team, met bedrijfsuitjes en borrels
→ De kans om door te groeien naar teamleider

Geen ervaring of cv nodig. Solliciteren duurt 2 minuten en daarna bellen we je binnen 24 uur. De link staat in de eerste reactie. ${talk}

#vacature #bijbaan #Groningen`,
      first_comment: 'Bekijk de vacature en solliciteer in 2 minuten: [link]',
      link_path: linkTo('linkedin', 'social', 'li-post-05-start'),
      visual: { headline: '€300+ per dag', accent: 'als promotor', sub: 'Vast uurloon, met provisie erbovenop. Wat je verdient, hangt af van je resultaat.', ...visualFooter },
      posting_notes: `Plaats deze post in een week waarin het team elke dag terugbelt: hij belooft een belletje binnen 24 uur. ${postNotes}`,
    },
  },
  {
    code: 'li-post-06-werkdag',
    channel: 'linkedin_page',
    kind: 'organic_post',
    content: {
      text: `Bijbaan of fulltime als promotor (m/v/x): zo ziet je werkdag eruit.

1. Samen van start
Je begint de dag met je team. Je hoort naar welke locatie jullie gaan en wat het plan voor vandaag is.

2. In gesprek
Op locatie ga je met mensen in gesprek. Je vertelt over het aanbod van een van onze opdrachtgevers en helpt wie interesse heeft om klant te worden. Niet iedereen zegt ja, en dat is normaal.

3. Samen afsluiten
Aan het eind van de dag kijk je met je team terug: wat ging goed, wat kan beter en wat heb je verdiend?

Je krijgt een vast uurloon, ook op een dag waarop niemand ja zegt. Daarbovenop krijg je provisie: hoeveel, hangt af van je resultaat.

Ervaring heb je niet nodig: je krijgt gratis training en onderweg tips van ervaren collega's.

We zoeken promotors in Groningen, Friesland en Drenthe. Solliciteren duurt 2 minuten, zonder cv. De link staat in de eerste reactie. ${talk}

#vacature #bijbaan #NoordNederland`,
      first_comment: 'Bekijk de vacature en solliciteer in 2 minuten: [link]',
      link_path: linkTo('linkedin', 'social', 'li-post-06-werkdag'),
      visual: { headline: 'Een werkdag', accent: 'als promotor', sub: 'Met je team op pad naar verschillende locaties in Groningen, Friesland en Drenthe', ...visualFooter },
      posting_notes: postNotes,
    },
  },
  {
    code: 'li-post-07-nee',
    channel: 'linkedin_page',
    kind: 'organic_post',
    content: {
      text: `"Wat als mensen nee zeggen?" Een terechte vraag als je nadenkt over werk als promotor (m/v/x).

Ons eerlijke antwoord: dat gebeurt, en het hoort bij het werk. Je gaat op verschillende locaties met mensen in gesprek. Je vertelt over het aanbod van een van onze opdrachtgevers en helpt wie interesse heeft om klant te worden. Niet iedereen zegt ja, en dat is normaal.

Je vaste uurloon krijg je gewoon, ook op een dag waarop niemand ja zegt. Provisie komt daar bovenop.

En je staat er niet alleen voor:
→ Je krijgt gratis training vanaf je eerste dag
→ Je gaat altijd met je team op pad
→ Je krijgt onderweg tips van ervaren collega's
→ Je leert om een nee niet persoonlijk op te vatten

Past dat bij je? We zoeken promotors in Groningen, Friesland en Drenthe, als bijbaan of fulltime. Geen ervaring of cv nodig.

Solliciteren duurt 2 minuten. De link staat in de eerste reactie. ${talk}

#vacature #bijbaan #Groningen`,
      first_comment: 'Bekijk de vacature en solliciteer in 2 minuten: [link]',
      link_path: linkTo('linkedin', 'social', 'li-post-07-nee'),
      visual: { headline: 'Wat als mensen', accent: 'nee zeggen?', sub: 'Dat hoort erbij. Als promotor ga je altijd met je team op pad', ...visualFooter },
      posting_notes: postNotes,
    },
  },
  {
    code: 'li-post-08-bijbaan',
    channel: 'linkedin_page',
    kind: 'organic_post',
    content: {
      text: `Een bijbaan naast je studie of je andere baan? Als promotor (m/v/x) kan dat.

Bij je sollicitatie geef je aan hoeveel dagen per week je beschikbaar bent: 1 à 2 dagen, 3 à 4 dagen of fulltime. Daarna kijken we samen wat past.

Wat je doet: je gaat met je team op pad naar verschillende locaties in Noord-Nederland. Daar ga je met mensen in gesprek over het aanbod van een van onze opdrachtgevers en help je wie interesse heeft om klant te worden. Niet iedereen zegt ja, en dat is normaal.

Wat je krijgt:
→ Een vast uurloon in loondienst, met provisie erbovenop
→ Gratis training vanaf je eerste dag: ervaring heb je niet nodig
→ Een gezellig team waarmee je altijd samen op pad gaat, met bedrijfsuitjes en borrels

Zo kun je op een dag €300+ verdienen. Hoeveel het wordt, hangt af van je resultaat.

We zoeken promotors in Groningen, Friesland en Drenthe. Solliciteren duurt 2 minuten, zonder cv. De link staat in de eerste reactie. ${talk}

#bijbaan #vacature #Groningen`,
      first_comment: 'Bekijk de vacature en solliciteer in 2 minuten: [link]',
      link_path: linkTo('linkedin', 'social', 'li-post-08-bijbaan'),
      visual: { headline: 'Bijbaan naast', accent: 'studie of baan?', sub: 'Als promotor ga je met je team op pad in Groningen, Friesland en Drenthe', ...visualFooter },
      posting_notes: postNotes,
    },
  },

  // Message templates. [voornaam] and the other square brackets are filled in by hand: every message is
  // sent by a person from their own account, one at a time.
  {
    code: 'li-uitnodiging-2',
    channel: 'linkedin_personal',
    kind: 'message_template',
    content: {
      type: 'connection_note',
      text: 'Hoi [voornaam], ik zag dat je openstaat voor werk. True Culture zoekt promotors in [regio]: met een team op pad en met mensen in gesprek. Bijbaan of fulltime. Mag ik je de vacature sturen?',
      when_to_use: 'Bij mensen in Groningen, Friesland of Drenthe die op hun profiel aangeven dat ze openstaan voor werk. Vul bij [regio] Groningen, Friesland of Drenthe in; een plaats pas als het bedrijf die heeft bevestigd. Eén keer; geen reactie is ook een antwoord.',
      text_na_reactie: 'Hoi [voornaam], dank voor je reactie op onze post. True Culture zoekt promotors in Groningen, Friesland en Drenthe, als bijbaan of fulltime. Mag ik je de vacature sturen?',
      when_to_use_na_reactie: 'Alleen bij wie onder een van onze posts een reactie schreef waaruit belangstelling blijkt, niet bij alleen een like. Antwoord eerst onder de post zelf. Ook één keer.',
      posting_notes: "Een collega verstuurt elke uitnodiging zelf, met de hand, vanaf het eigen profiel. Geen hulpprogramma's en niet door de agent: LinkedIn staat geautomatiseerd uitnodigen niet toe. Geef eerlijk antwoord als iemand vraagt wat het werk precies is; de vaste antwoorden staan in wa-antwoord-2. Bewaar niets over de ontvanger buiten LinkedIn. Een bericht bij een uitnodiging mag bij een gratis LinkedIn-account hooguit 200 tekens zijn, en LinkedIn beperkt hoeveel uitnodigingen met een bericht je per maand verstuurt. Kies op regio en op het signaal dat iemand openstaat voor werk; nooit op foto, naam of leeftijd. Kijk ook welk werk iemand zelf zoekt: zoekt iemand duidelijk iets anders dan een bijbaan of werk met klantcontact, stuur dan niets. LinkedIn telt mee terwijl je typt. Past het bericht niet door een lange voornaam, laat dan 'Bijbaan of fulltime.' weg.",
    },
  },
  {
    code: 'li-bericht-2',
    channel: 'linkedin_personal',
    kind: 'message_template',
    content: {
      type: 'message',
      text: `Hoi [voornaam], dank voor het accepteren!

Kort wat het werk bij True Culture inhoudt: je gaat met je team op pad naar verschillende locaties in Noord-Nederland. Daar ga je met mensen in gesprek over het aanbod van een van onze opdrachtgevers en help je wie interesse heeft om klant te worden. Niet iedereen zegt ja, en dat hoort erbij. Je bent in loondienst: een vast uurloon, met provisie erbovenop.

Het kan als bijbaan of fulltime. Ervaring heb je niet nodig: je krijgt gratis training.

Hier staat de vacature: [link]

Solliciteren duurt 2 minuten en een cv is niet nodig. Daarna bellen we je binnen 24 uur. Heb je eerst een vraag? Stel hem gerust hier.`,
      opening_als_iemand_zelf_vroeg: 'Hoi [voornaam], leuk dat je meer wilt weten!',
      link_path: linkTo('linkedin', 'bericht', 'li-bericht-2'),
      when_to_use: 'Een collega verstuurt dit zelf, vanaf het eigen profiel. Nadat iemand de uitnodiging heeft geaccepteerd. Vroeg iemand zelf om informatie, gebruik dan de andere openingszin. Daarna alleen nog antwoorden op vragen, niet blijven aandringen.',
    },
  },
  {
    code: 'wa-antwoord-2',
    channel: 'whatsapp',
    kind: 'message_template',
    content: {
      type: 'message',
      text: `Hoi! [naam] van True Culture hier. Leuk dat je appt!

[antwoord op de vraag: zie de vaste antwoorden]

Zal ik je even bellen? Dan vertel ik je alles over het werk. Wanneer komt het uit?

Direct solliciteren kan ook, dat duurt 2 minuten: [link]`,
      answers: {
        'Wat verdien ik?': 'Je bent bij ons in loondienst en krijgt een vast uurloon, ook op een dag waarop niemand ja zegt. Daarbovenop krijg je provisie, en een bonus als je je doel haalt. Zo kun je op een dag €300+ verdienen; hoeveel het wordt, hangt af van je resultaat. Je uurloon hangt af van je leeftijd. [Wil iemand het bedrag weten? Noem het uurloon dat erbij hoort.]',
        'Wat doe ik precies?': 'Je gaat met je team op pad naar verschillende locaties en gaat met mensen in gesprek over het aanbod van een van onze opdrachtgevers. Heeft iemand interesse, dan help je diegene om klant te worden. Niet iedereen zegt ja, en dat is normaal.',
        'Is dit deur-aan-deur of verkoop?': 'Ja, dat hoort erbij. We gaan in woonwijken langs bij mensen, en we staan in winkelstraten en op evenementen. Je vertelt over het aanbod van een opdrachtgever en helpt wie interesse heeft om klant te worden. Je gaat altijd met je team op pad, krijgt eerst een training en hebt een vast uurloon. Zal ik je even bellen? Dan vertel ik er meer over.',
        'Heb ik ervaring nodig?': 'Nee. Je krijgt gratis training over gesprekken voeren en over het project waar je aan werkt, en je gaat altijd met je team op pad.',
        'Kan het als bijbaan?': 'Ja, ook naast je studie of een andere baan. Bij je sollicitatie geef je aan hoeveel dagen per week je beschikbaar bent, en dan kijken we samen wat past.',
        'Voor wie werk ik?': 'We werken voor verschillende opdrachtgevers, met verschillende producten en diensten. Welke projecten er nu lopen, vertel ik je graag in het eerste gesprek.',
        'Waar werk ik?': 'Op verschillende locaties in Groningen, Friesland en Drenthe, altijd met je team. We zitten zelf in Groningen. [Zeg op wat voor plekken het team nu werkt en waar het in die regio verzamelt.]',
        'Een andere vraag': 'Beantwoord hem zelf, kort en eerlijk. Weet je het antwoord niet zeker, zeg dat dan en stel voor om te bellen.',
      },
      link_path: linkTo('whatsapp', 'bericht', 'wa-antwoord-2'),
      links: waLinks('wa-antwoord-2'),
      when_to_use: 'Als iemand via de WhatsApp-knop een vraag stelt. Antwoord vanaf het WhatsApp-nummer van het bedrijf, binnen een paar uur. Kopieer de link van de regio waar de vraag over gaat (veld links); weet je die niet, gebruik dan Heel Noord-Nederland. Reageert iemand niet meer, stuur dan geen herinnering.',
      posting_notes: 'Het team krijgt de links volledig, met het adres van de vacaturesite ervoor, klaar om te kopiëren (node scripts/content.mjs links wa-antwoord-2). Typ een adres nooit zelf over: één tikfout geeft een foutpagina. Staan er nog vierkante haken in je bericht, dan is het niet af: vul ze in of haal ze weg. Gebruik het nummer van de vraagsteller alleen voor dit gesprek: niet in een lijst zetten, niet later opnieuw benaderen. Dezelfde antwoorden gelden voor vragen onder een LinkedIn-post. Geef vragen die niet in de lijst staan eens per week door, zonder naam of nummer: daarmee worden de vacaturepagina\'s beter. Wie via deze link solliciteert, telt als bron "whatsapp". Waar iemand de eerste keer vandaan kwam, staat dan niet meer bij de sollicitatie.',
    },
  },
  {
    code: 'wa-geen-gehoor-2',
    channel: 'whatsapp',
    kind: 'message_template',
    content: {
      type: 'message',
      text: `Hoi [voornaam], [naam] van True Culture hier. Je hebt bij ons gesolliciteerd als promotor, leuk!

Ik heb je net gebeld, maar kreeg je niet te pakken. Wanneer kan ik je het beste bellen? Dan vertel ik je hoe het werk eruitziet en hoe je verdient, en kun je al je vragen stellen.`,
      when_to_use: 'Direct na een gemiste belpoging, binnen de 24 uur die we beloven, vanaf het WhatsApp-nummer van het bedrijf. Bel nog één keer op het moment dat de sollicitant noemt. Komt er geen reactie, stuur dan geen tweede bericht.',
      posting_notes: 'Komt er geen reactie op het bericht, bel dan de volgende werkdag nog één keer op een ander tijdstip. Daarna niet meer.',
    },
  },
];
