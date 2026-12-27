// Everything the agent publishes outside its own vacancy pages: job listings, LinkedIn texts and message
// templates. Like the vacancy pages, every claim and the choice of words come from content/feiten.md.
//
// After the first load the database (recruitment.posts) is the source of truth.
// A post's code travels in its link as utm_content, so visits and applications can be traced back to it.
// Links are stored as a path; the address of the vacancy site is added when the post is published.
//
// Older versions are retired in the database. The company changed the tone on 27 December 2026 ("Toon" in
// content/feiten.md): no text assumes that people say no, and every text says what you do with appetite for it.
import { campaignPage, offer, payText, regions, roles, settings } from './vacatures.mjs';

const [promotor] = roles;

const { whatsapp } = settings['site.company'];
// The way people here write it, the same in every text and on every image.
const phone = '06 42787443';

// What whoever places a LinkedIn post needs to know. Part of the post, so the critic reads it too.
const postNotes =
  `Open vlak voor het plaatsen de link uit de eerste reactie op een telefoon, zonder wifi: openen de vacature en het formulier? Zo niet, plaats de post dan nog niet en meld het. Zet de eerste reactie direct na het plaatsen onder de post en tik daarna zelf op allebei de links. Vul als alt-tekst van het beeld de tekst in die erop staat. Beantwoord appjes en gemiste oproepen dezelfde dag. Onder de post leest iedereen mee: antwoord kort en eerlijk, noem nooit een uurloon en vraag niemand naar zijn leeftijd. Schrijf bij een vraag over het uurloon: "Dat hangt af van je leeftijd. App of bel ons op ${phone}, dan vertellen we wat het voor jou is." Vraagt iemand of het deur-aan-deur of verkoop is, antwoord dan meteen en eerlijk, met het vaste antwoord uit wa-antwoord-3. Schrijft iemand dat hij interesse heeft, antwoord dan meteen: "Leuk! App of bel ons op ${phone}, of solliciteer via de link in de eerste reactie." Laat kritische reacties staan.`;

// The fixed lines on the image of a LinkedIn post. They are part of the post, so the critic reads them too.
const visualFooter = { footer: 'Link in de eerste reactie', tag: `App of bel ${phone}` };

/** Every post and message leads straight to a vacancy page: a reader who clicks wants to see the job, not choose one. */
const linkTo = (source, medium, code, page = campaignPage) => `/werk/${page}?utm_source=${source}&utm_medium=${medium}&utm_content=${code}`;

/** A ready-made link for every vacancy page, so nobody has to type an address in a chat. */
const waLinks = (code) => Object.fromEntries(regions.map((r) => [r.slug === 'noord-nederland' ? 'Heel Noord-Nederland' : r.city, linkTo('whatsapp', 'bericht', code, `${promotor.landing_prefix}-${r.slug}`)]));
const bullets = (items) => items.map((item) => `- ${item}`).join('\n');

// The same words as on the page, without the invitation to call: a job board takes applications itself.
const pay = `${payText[0]}\n\n${payText[1]}`;

/** Every vacancy says once, in an ordinary sentence, that everyone can apply ("Toon" in content/feiten.md). */
const welcome = 'Iedereen is welkom: vrouw, man of x.';

/**
 * How to get in touch without the form: as good as an application (content/feiten.md, "Contact"), and with a reason
 * to do it. It comes before the form, because the form cannot always deliver an application by itself yet.
 */
const askWage = `Je uurloon hangt af van je leeftijd. Bel of app ons op ${phone}. Dan hoor je wat het voor jou is en op wat voor plekken je nog meer komt.`;

/** What you earn, in a message to one person. */
const wagesAnswer = 'Je krijgt een vast uurloon in loondienst, ook op een dag waarop je niks verkoopt. Worden er via jou mensen klant, dan krijg je daar provisie bovenop. Wat je verdient, hangt af van je resultaat: bij 4 nieuwe klanten op een dag is dat bijvoorbeeld €320. Haal je je doel, dan krijg je ook een bonus.';

/** What every LinkedIn post ends with. The promise of 24 hours starts when the application is in. */
const applyNow = 'Liever meteen solliciteren? Dat duurt 2 minuten, zonder cv. Is je sollicitatie bij ons binnen, dan bellen we je binnen 24 uur. De links om te solliciteren en te appen staan in de eerste reactie.';

/**
 * The first comment under a post: the vacancy, and a message that says where the reader came from. The two lines stand
 * right under each other, so both are visible when the comment is cut off. No "!" or full stop at the end of the
 * address: some apps cut a link off there.
 */
const firstComment = `Bekijk de vacature en solliciteer in 2 minuten: [link]
Liever appen? https://wa.me/${whatsapp}?text=${encodeURIComponent('Hoi! Ik zag jullie post op LinkedIn en wil graag meer weten').replace('!', '%21')}`;

const company =
  'True Culture Marketing is een marketingbureau uit Groningen. Met ons team van promotors gaan we in heel Noord-Nederland op pad voor verschillende opdrachtgevers.';

/**
 * The vacancy as plain text, for job boards. It must stand on its own: applicants there may never see our page. Only the
 * listings on Indeed name what is promoted, because Indeed prescribes it (content/feiten.md, "Regels van Indeed").
 */
function listing(region, howToApply, offered = 'een product of dienst') {
  return `Als promotor ga je met je team op pad naar verschillende locaties in de provincie ${region}, bijvoorbeeld een winkelcentrum. Je spreekt mensen aan, maakt ze enthousiast voor ${offered} van een van onze opdrachtgevers en helpt ze om klant te worden. Je krijgt een vast uurloon, met provisie erbovenop. Fulltime of als bijbaan, ook naast je studie of een andere baan.

Over de functie
Vind je het leuk om mensen te overtuigen en ga je voor resultaat? Dan zit je hier goed. Ervaring heb je niet nodig: je krijgt gratis training en coaching, en je werkt nooit alleen. Op wat voor plekken je nog meer komt en welke projecten er nu lopen, vertellen we je in het eerste gesprek.

Wat je verdient
${pay}

Je uurloon hangt af van je leeftijd. Wat het voor jou is, vertellen we je in het eerste gesprek.

Wat je krijgt
${bullets(offer)}

Wat je doet
${bullets(promotor.tasks)}

Wat we vragen
${bullets(promotor.requirements)}

Werktijden
In principe kun je elke dag werken, dus ook in het weekend, van 9.00 tot 15.00 uur. Avonddiensten zijn eventueel ook mogelijk. We kijken samen wat past.

Zo ziet je werkdag eruit
Je begint de dag met je team en hoort waar jullie naartoe gaan. Daarna ga je op locatie met mensen in gesprek. Aan het eind kijk je met je team terug: wat ging goed, wat kan beter en wat heb je verdiend? En natuurlijk een lekker drankje!

Solliciteren
${howToApply}

Over True Culture Marketing
${company} ${welcome}`;
}

// The first conversation is the call: what the work and the wage are is told before anyone has to travel.
const firstCall = 'In dat eerste gesprek vertellen we hoe het werk eruitziet en wat je uurloon is, en kun je al je vragen stellen. Daarna maken we kennis en kijken we samen of het werk en het team bij je passen.';

const viaBoard = (board) =>
  `Solliciteer direct via ${board}. Een cv of motivatiebrief is niet nodig. Geef aan hoeveel dagen per week je beschikbaar bent: 1 à 2 dagen, 3 à 4 dagen of fulltime. Zet je telefoonnummer erbij: we bellen je binnen 24 uur, ook in het weekend. ${firstCall}`;

const viaSite =
  `De knop om te solliciteren opent onze vacaturepagina. Daar solliciteer je in 2 minuten. Wil je eerst iets vragen, dan kun je ons daar ook appen of bellen.

Je vult je naam, telefoonnummer, e-mailadres en woonplaats in en geeft aan hoeveel dagen per week je beschikbaar bent: 1 à 2 dagen, 3 à 4 dagen of fulltime. Een cv of motivatiebrief is niet nodig. Doe ook wat er op het laatste scherm staat: dan zijn je gegevens bij ons binnen en bellen we je binnen 24 uur, ook in het weekend. ${firstCall}`;

/**
 * A listing on Indeed. The company placed the one for Groningen itself on 27 December 2026, with its own text; these two
 * follow its words. What is promoted and where changes with the projects, so whoever places the listing checks that first:
 * it stands above the text in the handout, and whoever starts at the top reads it in time.
 */
function indeed(slug, city) {
  const code = `indeed-promotor-${slug}-2`;
  return {
    code,
    channel: 'indeed',
    kind: 'job_listing',
    role_slug: promotor.slug,
    landing_slug: `promotor-${slug}`,
    content: {
      title: 'Promotor op locatie',
      location: `Provincie ${city}`,
      job_type: 'Parttime en fulltime, en ook bijbaan als dat in de lijst staat',
      pay_field: 'Vul geen bedrag in: het uurloon hangt af van de leeftijd. Kies bij aanvullende beloning "provisie" en "bonus" als Indeed daarnaar vraagt.',
      description: listing(city, viaBoard('Indeed'), 'een abonnement'),
      apply_method: 'Solliciteren via Indeed, met meldingen naar het postvak van True Culture. Zet "cv verplicht" uit, maak "telefoonnummer" een verplichte vraag en voeg de vraag toe: "Hoeveel dagen per week ben je beschikbaar?"',
      when_to_use: `Wacht tot Indeed jullie vacature voor Groningen heeft goedgekeurd. Keurt Indeed die af, plaats deze dan niet en meld het aan de agent: deze tekst is in dezelfde stijl geschreven. Plaats deze vacature als jullie nu mensen zoeken in ${city}. Kijk eerst of twee dingen nog kloppen. Gaat het om abonnementen? En werkt het team op locatie, bijvoorbeeld in een winkelcentrum? Indeed schrijft voor dat allebei in de tekst staat. Is het iets anders geworden, een goed doel bijvoorbeeld, of gaat het team in ${city} vaker dan een enkele keer langs de deuren? Plaats de vacature dan nog niet en meld het aan de agent: dan komt er een tekst die klopt.`,
      posting_notes: `Plaats hem net zo als jullie vacature voor Groningen, met de provincie als plaats. Voor Groningen hoeft er niets bij. Vraagt Indeed naar de soort beloning, kies dan: in loondienst, vast uurloon plus provisie en bonus. Werktijden: 9.00 tot 15.00 uur, avond eventueel. Vraagt Indeed naar uren per week, het aantal plekken of een startdatum, vul dan in wat klopt en niets op gevoel. Vraagt Indeed naar arbeidsvoorwaarden, vink dan alleen aan wat in de tekst staat: training, doorgroeien, uitjes en borrels. Geen reiskosten, pensioen of flexibele uren: daarover is niets bekend. Maak de kopjes vet en de opsommingen tot lijstjes. Kijk na het plaatsen, en een dag later nog eens, of Indeed zelf een bedrag bij de titel toont: laat dat weghalen of haal de vacature offline, want daar staat geen uitleg bij. Plaats de functie één keer per provincie en niet ook via de feed: dubbele of telkens ververste vacatures verbergt Indeed. Verbergt of verwijdert Indeed de vacature, herschrijf hem dan niet om de controle heen, maar meld het aan de agent. Laat hem na 30 dagen verlopen: daarna komt er voor deze provincie een nieuwe tekst. Elke sollicitatie komt als melding in het postvak; daaruit telt de agent ze, met de code ${code}.`,
    },
  };
}

/** For every subject of a WhatsApp status or an Instagram story. */
const statusUse = "Voor collega's die de vacature in hun eigen WhatsApp-status of Instagram-story willen delen. Delen is vrijwillig. WhatsApp: het beeld met de tekst als bijschrift. Instagram: alleen het beeld, met de Instagram-link in een linksticker op de plek van het adres onderaan.";
const statusNotes = "Bekijk de status na het plaatsen zelf even: opent de link? Krijg je een reactie, antwoord dan eerlijk. Vraagt iemand wat voor werk het is, wat het verdient of voor wie je werkt, stuur dan het antwoord dat bij wa-doorsturen-2 staat. Voor andere vragen gebruik je de vaste antwoorden uit wa-antwoord-3. Vraag niet naar iemands leeftijd en beloof geen telefoontje. Wil iemand verder, stuur dan de link of laat diegene zelf appen of bellen naar 06 42787443. Geef een naam of nummer alleen door aan het team als diegene dat goedvindt. Deel hooguit eens in de twee weken iets over de vacature.";

export const posts = [
  // Indeed: three free listings a month, one per province. The one for Groningen is the company's own.
  indeed('friesland', 'Friesland'),
  indeed('drenthe', 'Drenthe'),

  // LinkedIn allows one free job at a time; it links to our own page, so the visit is measured.
  {
    code: 'li-job-promotor-groningen-2',
    channel: 'linkedin_job',
    kind: 'job_listing',
    role_slug: promotor.slug,
    landing_slug: 'promotor-groningen',
    content: {
      title: promotor.job_title,
      location: 'Groningen',
      job_type: 'Parttime (LinkedIn vraagt één keuze; dat fulltime ook kan, staat in de tekst)',
      pay_field: 'Vul geen loon in: het uurloon hangt af van de leeftijd.',
      workplace: 'Op locatie',
      description: listing('Groningen', viaSite),
      apply_method: 'Solliciteren op de website van het bedrijf (externe link). Kan dat bij een gratis vacature niet, vervang dan alles tussen de kopjes "Solliciteren" en "Over True Culture Marketing" door de andere alinea hieronder.',
      solliciteren_via_linkedin: viaBoard('LinkedIn'),
      when_to_use_solliciteren_via_linkedin: 'Alleen als mensen via LinkedIn zelf solliciteren. Stel dan bij LinkedIn in: een cv is niet verplicht, het telefoonnummer wel. Voeg ook de vraag toe: "Hoeveel dagen per week ben je beschikbaar?"',
      link_path: linkTo('linkedin', 'job', 'li-job-promotor-groningen-2', 'promotor-groningen'),
      posting_notes: 'Open vlak voor het plaatsen de link op een telefoon, zonder wifi: openen de vacature en het formulier? Zo niet, plaats de vacature dan nog niet en meld het. Vraagt LinkedIn naar de soort beloning, kies dan: in loondienst, vast uurloon plus provisie en bonus. Maak de kopjes vet en de opsommingen tot lijstjes. Stelt LinkedIn vaardigheden voor, kies dan alleen wat in de tekst staat, zoals communicatie en samenwerken, en haal "sales" en "verkoop" weg. Kijk na het plaatsen, en een dag later nog eens, of LinkedIn zelf een bedrag toont: laat dat weghalen of haal de vacature offline. Vraagt LinkedIn om welk product of welke dienst het gaat, leg dat dan eerst aan het bedrijf voor: het bedrijf noemt dat liever niet. Solliciteren mensen via LinkedIn zelf, dan telt de agent die sollicitaties uit de meldingen, met deze code. Plaats de tekst met de hand: een tekst die een koppeling zelf maakt, gaat eerst langs de criticus. Er kan één gratis vacature tegelijk openstaan. Een andere regio kan pas als daar een eigen, goedgekeurde tekst voor is.',
    },
  },

  {
    code: 'li-profiel-3',
    channel: 'linkedin_page',
    kind: 'profile',
    content: {
      name: 'True Culture Marketing',
      tagline: 'Marketingbureau uit Groningen. Word promotor in heel Noord-Nederland: met je team op pad, als bijbaan of fulltime.',
      about: `True Culture Marketing is een marketingbureau uit Groningen. We werken voor verschillende opdrachtgevers. Dat doen we met persoonlijk contact: onze promotors gaan in heel Noord-Nederland op verschillende locaties met mensen in gesprek.

Bij ons staat cultuur voorop. Een goed gesprek voer je alleen als je energie hebt, weet waar je over praat en je gesteund voelt door je team. Daarom investeren we in training en coaching.

Werken als promotor
- Je gaat met je team op pad naar verschillende locaties in Groningen, Friesland en Drenthe, bijvoorbeeld een winkelcentrum.
- Je spreekt mensen aan, maakt ze enthousiast voor een product of dienst van een van onze opdrachtgevers en helpt ze om klant te worden.
- Je bent in loondienst, met een vast uurloon. Dat krijg je ook op een dag waarop je niks verkoopt. Daarbovenop krijg je provisie, en die hangt af van je resultaat. Haal je je doel, dan krijg je een bonus.
- Je werkt fulltime of als bijbaan, ook naast je studie of een andere baan.
- Je hebt geen ervaring of cv nodig: je krijgt veel gratis training, vanaf je eerste dag.
- Je komt in een gezellig team, met bedrijfsuitjes, borrels en doorgroeimogelijkheden.
- ${welcome}

Waar we voor staan
Eerlijk: geen mooie praatjes, wel duidelijke afspraken.
Samen: je staat er nooit alleen voor.
Groei: iedereen begint ergens, en je krijgt training en coaching.
Plezier: hard werken mag leuk zijn.

Meer weten of solliciteren
${askWage} Solliciteren kan ook via de knop bovenaan deze pagina. Dat duurt 2 minuten. Is je sollicitatie bij ons binnen, dan bellen we je binnen 24 uur.`,
      industry: 'Marketingdiensten',
      specialties: ['Promotie op locatie', 'Promotieteams', 'Persoonlijk contact'],
      button: 'Website bezoeken',
      link_path: linkTo('linkedin', 'social', 'li-profiel-3'),
      posting_notes:
        "Adres van de pagina: true-culture-marketing (is dat bezet: trueculturemarketing). Websiteveld: https://trueculture.nl. Telefoonnummer van de pagina: +31 6 42787443. Vestigingsplaats: Groningen. Aangepaste knop 'Website bezoeken': het volledige adres dat bij dit profiel staat, met de code erachter. Bedrijfsgrootte: 2-10 medewerkers. Het bedrijfstype kiest het bedrijf zelf. Logo: het beeldmerk op zwart. Omslag: een teamfoto zodra die er is, anders de gele woordmerkbanner. Vraag collega's om de pagina te volgen en de eerste posts te delen: een nieuwe pagina heeft nog geen bereik. Delen doe je met 'Opnieuw posten' zonder eigen tekst: dan blijft het de oorspronkelijke post, met de link in de eerste reactie. Schrijf je er zelf iets bij, zet de link dan ook in je eigen eerste reactie.",
    },
  },

  // LinkedIn posts. The first line must make sense on its own (the rest sits behind "meer weergeven"),
  // the link goes in the first comment, at most three hashtags. Best posted Tuesday to Thursday morning.
  {
    code: 'li-post-09-start',
    channel: 'linkedin_page',
    kind: 'organic_post',
    content: {
      // The first line and the one under it follow the headline the company chose for the pages. There is no empty
      // line between them: on a phone everything after the third line sits behind "meer".
      text: `€300+ per dag als promotor.
Vast uurloon, met provisie erbovenop. Wat je verdient, hangt af van je resultaat: bij 4 nieuwe klanten op een dag is dat bijvoorbeeld €320.

We zijn een marketingbureau uit Groningen en zoeken zo'n 10 nieuwe collega's in Groningen, Friesland en Drenthe. Je gaat met je team op pad naar verschillende locaties, bijvoorbeeld een winkelcentrum. Je spreekt mensen aan, maakt ze enthousiast voor een product of dienst van een van onze opdrachtgevers en helpt ze om klant te worden.

Wat je krijgt:
→ Werk in loondienst, als bijbaan of fulltime
→ Je vaste uurloon, ook op een dag waarop je niks verkoopt
→ Een bonus als je je doel haalt
→ Veel gratis training, vanaf je eerste dag
→ Een gezellig team, met bedrijfsuitjes en borrels
→ Doorgroeimogelijkheden

Vind je het leuk om mensen te overtuigen en ga je voor resultaat? Dan maken we graag kennis. Ervaring heb je niet nodig. ${welcome}

${askWage}

${applyNow}

#vacature #bijbaan #Groningen`,
      first_comment: firstComment,
      link_path: linkTo('linkedin', 'social', 'li-post-09-start'),
      visual: { headline: '€300+ per dag', accent: 'als promotor', sub: 'Vast uurloon, met provisie erbovenop. Wat je op een dag verdient, hangt af van je resultaat. Met je team op pad en mensen enthousiast maken, in Groningen, Friesland en Drenthe.', ...visualFooter },
      posting_notes: `De ongeveer 10 nieuwe collega's komen uit een antwoord van het bedrijf van 27 december 2026, voor de 30 dagen daarna. Plaats de post dus voor 26 januari 2027. Vraagt iemand hoe vaak je dat bedrag haalt, of twijfelt iemand of dit echt is? Antwoord dan met het vaste antwoord uit wa-antwoord-3. ${postNotes}`,
    },
  },
  {
    code: 'li-post-10-werkdag',
    channel: 'linkedin_page',
    kind: 'organic_post',
    content: {
      text: `Zo ziet je werkdag als promotor eruit.
Met je team op pad en mensen enthousiast maken. Bijbaan of fulltime, vast uurloon plus provisie.

1. Samen van start
Je begint de dag met je team. Je hoort waar jullie naartoe gaan en wat het plan is.

2. In gesprek
Op locatie, bijvoorbeeld in een winkelcentrum, spreek je mensen aan. Je maakt ze enthousiast voor een product of dienst van een van onze opdrachtgevers, beantwoordt vragen en helpt ze om klant te worden.

3. Samen afsluiten
Aan het eind van de dag kijk je met je team terug: wat ging goed, wat kan beter en wat heb je verdiend? En natuurlijk een lekker drankje!

Je werkt van 9.00 tot 15.00 uur, vanaf 1 à 2 dagen per week. In principe kan dat elke dag, ook in het weekend. Je vaste uurloon krijg je ook op een dag waarop je niks verkoopt. Je provisie hangt af van je resultaat. Haal je je doel, dan komt er een bonus bij.

Ervaring heb je niet nodig: je krijgt gratis training en onderweg tips van ervaren collega's. ${welcome}

We zijn een marketingbureau uit Groningen en zoeken promotors in Groningen, Friesland en Drenthe.

${askWage}

${applyNow}

#vacature #bijbaan #NoordNederland`,
      first_comment: firstComment,
      link_path: linkTo('linkedin', 'social', 'li-post-10-werkdag'),
      visual: { headline: 'Een werkdag', accent: 'als promotor', sub: 'Met je team op pad, mensen enthousiast maken en samen afsluiten. In Groningen, Friesland en Drenthe. Vast uurloon, met provisie erbovenop.', ...visualFooter },
      posting_notes: postNotes,
    },
  },
  {
    code: 'li-post-11-overtuigen',
    channel: 'linkedin_page',
    kind: 'organic_post',
    content: {
      text: `Hoe maak je iemand enthousiast die nog twijfelt?
Dat leer je bij ons als promotor. Ervaring heb je niet nodig.

Je gaat met je team op pad naar verschillende locaties, bijvoorbeeld een winkelcentrum. Je spreekt mensen aan, vertelt over een product of dienst van een van onze opdrachtgevers en helpt ze om klant te worden.

Zo word je er goed in:
→ Gratis training: hoe je een goed gesprek voert, mensen enthousiast maakt en ze overtuigt
→ Coaching en tips van ervaren collega's
→ Een team dat je scherp en gemotiveerd houdt

Wat je zelf meeneemt: energie, een open houding en zin om te leren.

Je bent in loondienst, met een vast uurloon. Dat krijg je ook op een dag waarop je niks verkoopt. Daarbovenop krijg je provisie, en die hangt af van je resultaat.

We zijn een marketingbureau uit Groningen en zoeken promotors in Groningen, Friesland en Drenthe, als bijbaan of fulltime. ${welcome}

${askWage}

${applyNow}

#vacature #bijbaan #Friesland`,
      first_comment: firstComment,
      link_path: linkTo('linkedin', 'social', 'li-post-11-overtuigen'),
      visual: { headline: 'Overtuigen', accent: 'kun je leren', sub: 'Word promotor in Groningen, Friesland of Drenthe. Met gratis training en coaching, een vast uurloon en provisie erbovenop.', ...visualFooter },
      posting_notes: postNotes,
    },
  },
  {
    code: 'li-post-12-bijbaan',
    channel: 'linkedin_page',
    kind: 'organic_post',
    content: {
      text: `Een bijbaan naast je studie of je andere baan? Word promotor.
Met je team op pad en mensen enthousiast maken, vanaf 1 à 2 dagen per week.

Wat doe je?
Je gaat met je team op pad naar verschillende locaties in Noord-Nederland, bijvoorbeeld een winkelcentrum. Je spreekt mensen aan, maakt ze enthousiast voor een product of dienst van een van onze opdrachtgevers en helpt ze om klant te worden.

Wanneer werk je?
Van 9.00 tot 15.00 uur, in principe op elke dag, dus ook in het weekend. Avonddiensten zijn eventueel mogelijk. Meer dagen of fulltime kan ook: we kijken samen wat past.

Wat verdien je?
Je krijgt een vast uurloon, ook op een dag waarop je niks verkoopt. Daarbovenop krijg je provisie. Wat je verdient, hangt af van je resultaat: bij 4 nieuwe klanten op een dag is dat bijvoorbeeld €320.

Wat krijg je nog meer?
→ Een bonus als je je doel haalt
→ Gratis training vanaf je eerste dag: ervaring heb je niet nodig
→ Een gezellig team, met bedrijfsuitjes en borrels
→ Doorgroeimogelijkheden

We zijn een marketingbureau uit Groningen en zoeken promotors in Groningen, Friesland en Drenthe. ${welcome}

${askWage}

${applyNow}

#bijbaan #vacature #Drenthe`,
      first_comment: firstComment,
      link_path: linkTo('linkedin', 'social', 'li-post-12-bijbaan'),
      visual: { headline: 'Bijbaan naast', accent: 'studie of baan?', sub: 'Als promotor ga je met je team op pad en maak je mensen enthousiast. Vanaf 1 à 2 dagen per week, met een vast uurloon en provisie. In Groningen, Friesland en Drenthe.', ...visualFooter },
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
      text: 'Hoi [voornaam], ik zag dat je openstaat voor werk. True Culture zoekt promotors in [regio]: met je team op pad en mensen helpen om klant te worden. Vast uurloon. Mag ik je de vacature sturen?',
      when_to_use: 'Bij mensen in Groningen, Friesland of Drenthe die op hun profiel aangeven dat ze openstaan voor werk. Vul bij [regio] Groningen, Friesland of Drenthe in; een plaats pas als het bedrijf die heeft bevestigd. Eén keer; geen reactie is ook een antwoord.',
      text_na_reactie: 'Hoi [voornaam], dank voor je reactie op onze post. True Culture zoekt promotors in Groningen, Friesland en Drenthe, als bijbaan of fulltime. Mag ik je de vacature sturen?',
      when_to_use_na_reactie: 'Alleen bij wie onder een van onze posts een reactie schreef waaruit belangstelling blijkt, niet bij alleen een like. Antwoord eerst onder de post zelf. Ook één keer.',
      posting_notes: "Een collega verstuurt elke uitnodiging zelf, met de hand, vanaf het eigen profiel. Geen hulpprogramma's en niet door de agent: LinkedIn staat geautomatiseerd uitnodigen niet toe. Geef eerlijk antwoord als iemand vraagt wat het werk precies is; de vaste antwoorden staan in wa-antwoord-2. Bewaar niets over de ontvanger buiten LinkedIn. Een bericht bij een uitnodiging mag bij een gratis LinkedIn-account hooguit 200 tekens zijn, en LinkedIn beperkt hoeveel uitnodigingen met een bericht je per maand verstuurt. Kies op regio en op het signaal dat iemand openstaat voor werk; nooit op foto, naam of leeftijd. Kijk ook welk werk iemand zelf zoekt: zoekt iemand duidelijk iets anders dan een bijbaan of werk met klantcontact, stuur dan niets. LinkedIn telt mee terwijl je typt. Past het bericht niet door een lange voornaam, laat dan 'Vast uurloon.' weg.",
    },
  },
  {
    code: 'li-bericht-3',
    channel: 'linkedin_personal',
    kind: 'message_template',
    content: {
      type: 'message',
      text: `Hoi [voornaam], dank voor het accepteren!

Ik ben van True Culture, een marketingbureau uit Groningen. We zoeken promotors in Noord-Nederland. Je gaat met je team op pad naar verschillende locaties, bijvoorbeeld een winkelcentrum. Je spreekt mensen aan, maakt ze enthousiast voor een product of dienst van een van onze opdrachtgevers en helpt ze om klant te worden.

Je bent in loondienst, met een vast uurloon. Dat krijg je ook op een dag waarop je niks verkoopt. Daarbovenop krijg je provisie, en die hangt af van je resultaat. Het kan als bijbaan of fulltime, en ervaring heb je niet nodig: je krijgt gratis training.

Solliciteren kan zonder cv. Hier staat de vacature: [link]

Wil je eerst iets weten, bijvoorbeeld wat je uurloon is of op wat voor plekken je nog meer komt? Vraag het gerust hier. Appen of bellen kan ook: ${phone}`,
      opening_als_iemand_zelf_vroeg: 'Hoi [voornaam], leuk dat je meer wilt weten!',
      link_path: linkTo('linkedin', 'bericht', 'li-bericht-3'),
      when_to_use: 'Een collega verstuurt dit zelf, vanaf het eigen profiel. Nadat iemand de uitnodiging heeft geaccepteerd. Vroeg iemand zelf om informatie, gebruik dan de andere openingszin. Daarna alleen nog antwoorden op vragen, niet blijven aandringen.',
      posting_notes: 'Open vlak voor het versturen https://werk.trueculture.nl/werk op je telefoon, zonder wifi, en tik door tot het formulier. Opent er iets niet, verstuur dan niets en meld het. Open niet de link uit het bericht: dan tel je zelf mee in de cijfers van dit bericht. Vraagt iemand op wat voor plekken je werkt of wat het uurloon is, antwoord dan eerlijk en meteen; de vaste antwoorden staan in wa-antwoord-3. Heb je de lijst met het uurloon per leeftijd niet, vraag dan niet naar een leeftijd en stuur het antwoord op "Wat verdien ik?" dat bij wa-doorsturen-2 staat.',
    },
  },
  {
    code: 'wa-antwoord-3',
    channel: 'whatsapp',
    kind: 'message_template',
    content: {
      type: 'message',
      text: `Hoi! [naam] van True Culture hier. Leuk dat je appt!

[antwoord op de vraag: zie de vaste antwoorden]

Zal ik je even bellen? Dan vertel ik je alles over het werk. Wanneer komt het uit?

Liever meteen solliciteren? App me dan je naam, je woonplaats en hoeveel dagen per week je beschikbaar bent. Een cv is niet nodig.`,
      answers: {
        // The button on the page prepares a message without a question ("... en wil graag meer weten").
        'Ik wil graag meer weten': 'Kort wat het werk is: je gaat met je team op pad naar verschillende locaties, bijvoorbeeld een winkelcentrum. Je spreekt mensen aan, maakt ze enthousiast voor een product of dienst van een van onze opdrachtgevers en helpt ze om klant te worden.\n\nJe bent in loondienst, met een vast uurloon. Daarbovenop krijg je provisie, en die hangt af van je resultaat. Ervaring heb je niet nodig: je krijgt gratis training.\n\nWat je uurloon is en op wat voor plekken je nog meer komt, vertel ik je graag: hier of aan de telefoon.',
        'Wat is het uurloon?': "Je uurloon hangt af van je leeftijd: hoe oud ben je? Dan zeg ik je meteen wat het is. Je vaste uurloon krijg je ook op een dag waarop je niks verkoopt. Daarbovenop krijg je provisie, en die hangt af van je resultaat. [Staat de leeftijd al in het appje, of krijg je hem als antwoord? Gebruik dan het bericht na een leeftijd. Zegt iemand zijn leeftijd liever niet? Stuur dan het uurloon per leeftijd uit jullie lijst.]",
        'Wat verdien ik?': `${wagesAnswer}

Je uurloon hangt af van je leeftijd: hoe oud ben je? Dan zeg ik je meteen wat het is. [Staat de leeftijd al in het appje, of krijg je hem als antwoord? Gebruik dan het bericht na een leeftijd. Zegt iemand zijn leeftijd liever niet? Stuur dan het uurloon per leeftijd uit jullie lijst.]`,
        // The headline of every vacancy raises this question. The company leaves it open on the pages; who asks gets its own answer.
        'Hoe vaak haal je €300+?': 'Dat verschilt per persoon. In het begin moet je het nog leren, later lukt het vaker. Het hangt af van je resultaat, dus beloven kan ik het je niet. Je vaste uurloon krijg je ook op een dag waarop je niks verkoopt. [Noem niet wat jij of een collega verdient.]',
        // Without its own answer this ends up at 'Een andere vraag', and "dat vraag ik even na" confirms the doubt.
        'Is dit wel echt?': 'Dit is een echte baan. We zijn een marketingbureau uit Groningen en je komt bij ons in loondienst. Ons nummer staat ook op trueculture.nl, dus je kunt het zelf nakijken. Je spreekt mensen aan, maakt ze enthousiast en helpt ze om klant te worden bij een van onze opdrachtgevers. Je krijgt een vast uurloon, met provisie erbovenop. Wat je verdient, hangt af van je resultaat: bij 4 nieuwe klanten op een dag is dat bijvoorbeeld €320.',
        'Wat doe ik precies?': 'Je gaat met je team op pad naar verschillende locaties, bijvoorbeeld een winkelcentrum. Daar spreek je mensen aan en maak je een praatje. Je vertelt over een product of dienst van een van onze opdrachtgevers, beantwoordt vragen en maakt mensen enthousiast. Wil iemand klant worden, dan help je daarbij. Hoe je dat goed doet, leer je in de training.',
        'Waar werk ik?': 'Op verschillende locaties in Groningen, Friesland en Drenthe, bijvoorbeeld in een winkelcentrum, op straat of op een event. Je gaat altijd met je team. We zitten zelf in Groningen. Op wat voor plekken je nog meer komt, hoor je in het eerste gesprek. [Gaat het team in die regio nu ook langs de deuren? Zeg dat er dan bij. Zeg ook waar het team verzamelt. Vraagt iemand door? Stuur dan meteen het antwoord op "Waar werk ik nog meer?".]',
        // Our own texts invite this question ("op wat voor plekken je nog meer komt"), so there is a straight answer to it as well.
        'Waar werk ik nog meer?': 'Je werkt vooral op locatie, bijvoorbeeld in een winkelcentrum, op straat of op een event. Het kan ook een keer voorkomen dat we langs de deuren gaan. Je gaat altijd met je team op pad. [Gaat het team nu vaker langs de deuren? Zeg dat dan, en meld het aan de agent: dan klopt dit antwoord niet meer.]',
        'Is dit deur-aan-deur?': 'Meestal niet. Je werkt vooral op locatie, bijvoorbeeld in een winkelcentrum. Het kan een keer voorkomen dat we langs de deuren gaan. Je gaat altijd met je team op pad en krijgt eerst een training. [Gaat het team nu vaker langs de deuren? Zeg dat dan, en meld het aan de agent: dan klopt dit antwoord niet meer.]',
        'Is dit verkoop?': 'Ja. Je maakt mensen enthousiast voor een product of dienst van een van onze opdrachtgevers en helpt ze om klant te worden. Hoe je dat doet, leer je in de training. Je vaste uurloon krijg je ook op een dag waarop je niks verkoopt. Daarbovenop krijg je provisie, en die hangt af van je resultaat.',
        'Heb ik ervaring nodig?': 'Ervaring heb je niet nodig. Je krijgt gratis training over gesprekken voeren en over het project waar je aan werkt. Daarna ga je met je team op pad, en onderweg krijg je tips van ervaren collega\'s.',
        'Op welke dagen en tijden?': 'In principe kun je elke dag werken, dus ook in het weekend, van 9.00 tot 15.00 uur. Avonddiensten zijn eventueel ook mogelijk. Je kunt 1 à 2 dagen per week werken, 3 à 4 dagen of fulltime. We kijken samen wat past.',
        'Kan het als bijbaan?': 'Het kan ook als bijbaan, naast je studie of een andere baan. Dat kan vanaf 1 à 2 dagen per week. We werken van 9.00 tot 15.00 uur, en in principe kan dat elke dag, ook in het weekend. Avonddiensten zijn eventueel ook mogelijk. We kijken samen wat past.',
        'Vanaf welke leeftijd kan het?': 'In principe kun je vanaf 16 jaar bij ons beginnen. Jonger mag je volgens de wet maar beperkt werken. Tot je 18 bent, gelden er extra regels, vooral voor werktijden. [Is diegene 16 of 17? Zoek voor je belt uit op welke dagen en tijden het kan. De regels staan in de leidraad bij Bellen.]',
        'Ik ben jonger dan 16': 'Dan kan het nog niet: in principe kun je vanaf 16 jaar bij ons beginnen. Jonger mag je volgens de wet maar beperkt werken. Ben je straks 16? App ons dan gerust nog een keer. [Laat het slot van het bericht weg. Noem geen uurloon, maak geen afspraak en bewaar niets over diegene.]',
        // Age never counts from 18: "dat vraag ik even na" would put in writing that it might.
        'Ben ik te oud?': 'Je leeftijd telt alleen mee voor je uurloon. Het gaat erom dat je mensen durft aan te spreken en ze graag enthousiast maakt. [Noemde diegene zijn leeftijd al? Stuur dan ook het bericht na een leeftijd.]',
        'Moet ik goed Nederlands spreken?': 'Je voert gesprekken in het Nederlands en overtuigt mensen met je verhaal. Daar heb je goed Nederlands voor nodig. Een accent is geen probleem.',
        'Voor wie werk ik?': 'We werken voor verschillende opdrachtgevers, met verschillende producten en diensten. Welke projecten er nu lopen, vertel ik je graag als ik je bel.',
        // Nobody has to make up a text for a question he cannot answer yet: that is where promises are made that turn out wrong.
        'Een andere vraag': 'Goede vraag, dat vraag ik even na. Ik laat het je vandaag weten. [Weet je het antwoord zeker, bijvoorbeeld over reiskosten, het contract of wanneer het loon komt? Geef het dan meteen, kort en eerlijk, in plaats van deze twee zinnen. Weet je het niet zeker, vraag het dan na in het team en kom er dezelfde dag op terug. Is het al avond? Schrijf dan "morgen" in plaats van "vandaag".]',
      },
      // Every page asks people to send a message, so what they send next has a message too: an age, a time or an application.
      bericht_na_een_leeftijd: `Voor jou is het vaste uurloon [uurloon]. Daar komt provisie bovenop, en die hangt af van je resultaat.

Zal ik je even bellen? Dan vertel ik je hoe het werkt en kun je al je vragen stellen. Wanneer komt het uit?`,
      zin_bij_16_of_17: 'Tot je 18 bent, gelden er extra regels, vooral voor werktijden. Wat er voor jou kan, vertel ik je aan de telefoon.',
      when_to_use_bericht_na_een_leeftijd: 'Als iemand van 16 jaar of ouder zijn leeftijd noemt en wil weten wat het verdient.',
      let_op_bericht_na_een_leeftijd: "Zoek het bedrag op in jullie lijst met het uurloon per leeftijd, en zet erbij of het bruto is. Kies het bedrag dat geldt op de dag dat iemand begint. Is iemand 16 of 17? Zet dan de extra zin onder het uurloon, en zoek voor je belt uit op welke dagen en tijden het kan. Is iemand jonger dan 16? Noem dan geen bedrag, maar stuur het antwoord op 'Ik ben jonger dan 16'.",
      bericht_bij_een_tijd: 'Top, dan bel ik je [dag] om [tijd].',
      when_to_use_bericht_bij_een_tijd: 'Als iemand zegt wanneer je kunt bellen. Is diegene jonger dan 16? Stuur dan het antwoord op "Ik ben jonger dan 16".',
      let_op_bericht_bij_een_tijd: 'Is het appje van gisteren? Dan is "morgen" vandaag. Staat er "na 4 uur"? Kies dan zelf één tijd.',
      bericht_als_die_tijd_niet_lukt: 'Sorry, die tijd lukt me niet. Kan ik je [dag] om [tijd] bellen?',
      when_to_use_bericht_als_die_tijd_niet_lukt: 'Als je dan niet kunt bellen, of als die tijd al voorbij is.',
      let_op_bericht_als_die_tijd_niet_lukt: 'Is die tijd al voorbij? Schrijf dan "Sorry, ik zag je appje te laat." in plaats van "Sorry, die tijd lukt me niet."',
      bericht_na_doorgestuurde_sollicitatie: 'Hoi [voornaam]! [naam] van True Culture hier. Je sollicitatie is binnen, leuk! Ik bel je [binnen 24 uur of vandaag]. Wanneer komt het uit?',
      when_to_use_bericht_na_doorgestuurde_sollicitatie: "Als iemand zijn sollicitatie doorstuurt vanaf de website: zo'n appje begint met 'Hoi! Ik wil graag solliciteren.' en daaronder staan de gegevens. Of als iemand je zijn naam, woonplaats en dagen appt.",
      let_op_bericht_na_doorgestuurde_sollicitatie: 'Bel ook echt binnen 24 uur nadat het appje binnenkwam, ook in het weekend. Kwam het gisteren al? Kies dan "vandaag". Noemde diegene al een tijd? Schrijf dan "Ik bel je [dag] om [tijd]." in plaats van de laatste twee zinnen. Is iemand jonger dan 16? Stuur dan het antwoord op "Ik ben jonger dan 16".',
      bericht_als_iemand_wil_solliciteren: 'Hoi! [naam] van True Culture hier. Leuk dat je wilt solliciteren! Dat kan gewoon hier, zonder cv: app me je naam, je woonplaats en hoeveel dagen per week je wilt werken. Dan bel ik je binnen 24 uur.',
      when_to_use_bericht_als_iemand_wil_solliciteren: 'Als iemand appt dat hij wil solliciteren, maar zijn naam, woonplaats en dagen er nog niet bij zet.',
      let_op_bericht_als_iemand_wil_solliciteren: 'Is iemand jonger dan 16? Stuur dan het antwoord op "Ik ben jonger dan 16".',
      bericht_sollicitatie_niet_gevonden: 'Hoi! [naam] van True Culture hier. Sorry, je sollicitatie is niet bij ons aangekomen. App me je naam, je woonplaats en hoeveel dagen per week je wilt werken. Dan bel ik je vandaag nog.',
      when_to_use_bericht_sollicitatie_niet_gevonden: 'Als iemand op de website solliciteerde, maar je vindt niets in WhatsApp en ook niet in de mail.',
      let_op_bericht_sollicitatie_niet_gevonden: 'Kijk ook bij de ongewenste mail. Vind je de sollicitatie toch? Bel dan meteen, en zeg eerst sorry. Is het al avond? Schrijf dan "Dan bel ik je morgen."',
      link_path: linkTo('whatsapp', 'bericht', 'wa-antwoord-3'),
      links: waLinks('wa-antwoord-3'),
      when_to_use: "Als iemand appt. Alleen 'hoi'? Vraag eerst waar het over gaat. Geen vraag? Gebruik 'Ik wil graag meer weten'. Voor een leeftijd, tijd of sollicitatie is er een eigen bericht. Antwoord binnen een paar uur, vanaf het nummer van het bedrijf. Op een volgende vraag stuur je alleen het vaste antwoord.",
      posting_notes: "Het hele bericht is voor je eerste antwoord, ook als iemand het automatische bericht al kreeg. Heb je al geantwoord, haal dan '[naam] van True Culture hier.' uit het volgende bericht. Noemt iemand in zijn eerste appje al een leeftijd of een tijd? Stuur dan het begin, het antwoord op zijn vraag en dat eigen bericht, zonder het slot. Ging de vraag over het loon en staat de leeftijd erbij? Dan is het bericht na een leeftijd het antwoord. Noemt iemand allebei? Stuur dan de eerste alinea van het bericht na een leeftijd, met daaronder de zin bij een tijd. Stelt iemand twee vragen? Stuur dan het antwoord op de tweede er los achteraan. Antwoordt iemand niet meer, laat het dan daarbij. Spreek je een tijd af om te bellen, zet die dan meteen in je agenda. Wil iemand de vacature nalezen, stuur dan de link van de regio; weet je die niet, gebruik dan Heel Noord-Nederland. Typ een adres nooit zelf over: met een tikfout opent een andere pagina. Staan er nog vierkante haken in je bericht, dan is het niet af: vul ze in of haal ze weg. Gebruik het nummer en de gegevens van wie appt alleen voor dit gesprek en de sollicitatie: niet in een lijst zetten, niet later opnieuw benaderen. Wordt het niets, verwijder het gesprek dan uiterlijk vier weken later. Onder een LinkedIn-post leest iedereen mee: noem daar geen uurloon, vraag niet naar een leeftijd en bied aan om te appen of te bellen. Wie via een van deze links solliciteert, telt als bron 'whatsapp'. Appjes en telefoontjes ziet de agent niet. Beantwoord daarom elke week de mail 'Vragen van kandidaten': hoeveel mensen er appten en belden, waar ze de vacature zagen (vraag dat aan de telefoon), en welke vragen niet in de lijst staan, met het antwoord erbij. Nooit een naam of nummer. De agent zet die antwoorden op de vacaturepagina.",
    },
  },
  {
    code: 'wa-geen-gehoor-2',
    channel: 'whatsapp',
    kind: 'message_template',
    content: {
      type: 'message',
      text: `Hoi [voornaam], [naam] van True Culture hier. Je hebt bij ons gesolliciteerd als promotor, leuk!

Ik heb je net gebeld, maar kreeg je niet te pakken. Wanneer kan ik je het beste bellen? Dan vertel ik je hoe het werk eruitziet en wat je uurloon is, en kun je al je vragen stellen.

Terugbellen mag ook, op dit nummer. Liever eerst appen? Stel je vraag gerust hier.`,
      opening_na_een_belafspraak: 'Hoi [voornaam], [naam] van True Culture hier. We zouden even bellen.',
      when_to_use: 'Direct na een gemiste belpoging, binnen de 24 uur die we beloven, vanaf het WhatsApp-nummer van het bedrijf. Had iemand nog niet gesolliciteerd maar wel een belafspraak, gebruik dan de andere openingszin. Bel nog één keer op het moment dat iemand noemt.',
      posting_notes: 'Komt er geen reactie, stuur dan geen tweede bericht. Bel de volgende werkdag nog één keer, op een ander tijdstip. Daarna niet meer. Blijft het stil, verwijder dan uiterlijk vier weken later het gesprek en de gegevens.',
    },
  },
  // Nobody there: a candidate who sends a message or calls in the evening still gets an answer. Set up once.
  {
    code: 'wa-automatisch-1',
    channel: 'whatsapp',
    kind: 'message_template',
    landing_slug: campaignPage,
    content: {
      type: 'automatic',
      // The number is also the one clients use, so each part about the job starts with a question. The application itself
      // can arrive here too: as long as the form cannot send mail, it asks people to forward their details in an app.
      text: `Hoi! Dit is een automatisch bericht van True Culture. We zijn er nu even niet, maar je appje is binnen. We antwoorden zo snel we kunnen.

Heb je net je sollicitatie geappt? Dan bellen we je binnen 24 uur. Je hoeft niets meer te doen.

Gaat het over werken als promotor? Hier lees je alvast wat je doet en hoe je loon is opgebouwd: [link]

Liever gebeld worden? App dan je naam en wanneer het uitkomt. Dan spreken we een tijd af.`,
      voicemail: 'Hoi, je belt met True Culture. We kunnen nu niet opnemen. App ons gerust op dit nummer. Of spreek na de piep je naam, je telefoonnummer en je vraag in, dan bellen we je terug.',
      link_path: linkTo('whatsapp', 'automatisch', 'wa-automatisch-1'),
      when_to_use: 'Eén keer instellen in WhatsApp Business, een gratis app. Gebruiken jullie nog de gewone WhatsApp? Maak dan eerst een back-up. Zet in het bedrijfsprofiel wanneer jullie appjes beantwoorden. Kies dan bij Tools, Afwezigheidsbericht: buiten openingstijden, aan iedereen die niet in je contacten staat.',
      when_to_use_voicemail: 'Spreek dit zelf in als voicemail van 06 42787443, rustig en in je eigen stem. Bel daarna één keer met een andere telefoon om te horen hoe het klinkt.',
      posting_notes: "Bellen jullie sollicitanten in het weekend of op een feestdag niet binnen 24 uur? Zet het bericht dan nog niet aan en geef het door aan de agent. Heten de knoppen in de app anders, kies dan wat er het meest op lijkt. Wie in je contacten staat, zoals een opdrachtgever of collega, krijgt dit bericht niet. De tijden in het bedrijfsprofiel ziet iedereen die het opent. Laat de telefoon ook buiten die tijden aan staan, met internet: anders gaat het bericht niet weg. Zet het begroetingsbericht niet aan: dan krijgt iemand twee berichten achter elkaar en lijkt ook je eigen antwoord automatisch. Test het buiten de ingestelde tijden met een telefoon die niet in je contacten staat. Stuur daarmee twee appjes na elkaar. Kijk of de hele tekst aankomt en of de link opent. Komt het bericht twee keer, zet het dan uit en geef het door aan de agent. Beantwoord elk appje daarna gewoon zelf, met de vaste antwoorden uit wa-antwoord-2. Luister elke dag de voicemail af en bel dezelfde dag terug, ook wie ophing zonder iets in te spreken. Wis het voicemailbericht daarna. Wie via deze link solliciteert, telt als bron 'whatsapp', ook als diegene ons via een post of poster vond. Klopt een tekst niet meer, bijvoorbeeld door een ander nummer, geef het dan door aan de agent.",
    },
  },
  // Through the team's own network, and after someone has applied: channels that need no account.
  {
    code: 'wa-status-2',
    channel: 'whatsapp',
    kind: 'organic_post',
    landing_slug: campaignPage,
    content: {
      type: 'status',
      // The link comes early: WhatsApp shortens a long caption.
      text: `We zoeken promotors in Groningen, Friesland en Drenthe. App me gerust, of kijk hier: [link]

Je gaat met een gezellig team op pad naar verschillende locaties, spreekt mensen aan, maakt ze enthousiast en helpt ze om klant te worden. Je krijgt een vast uurloon, met provisie erbovenop. Het kan als bijbaan of fulltime, en ervaring heb je niet nodig: je krijgt gratis training. Iedereen is welkom: vrouw, man of x. Iets voor jou, of voor iemand die je kent?`,
      visual: {
        format: 'story',
        headline: '€300+ per dag',
        accent: 'als promotor',
        sub: 'Vast uurloon, met provisie erbovenop. Wat je op een dag verdient, hangt af van je resultaat.',
        points: ['Met een gezellig team op pad in Groningen, Friesland en Drenthe', 'Mensen aanspreken, enthousiast maken en helpen om klant te worden', 'Bijbaan of fulltime, gratis training', 'Iedereen is welkom: vrouw, man of x'],
        footer: 'Stuur me een bericht of kijk op',
        tag: 'werk.trueculture.nl',
      },
      link_path: linkTo('whatsapp', 'status', 'wa-status-2'),
      links: { 'WhatsApp-status': linkTo('whatsapp', 'status', 'wa-status-2'), 'Instagram-story, voor de linksticker': linkTo('instagram', 'story', 'wa-status-2') },
      when_to_use: statusUse,
      posting_notes: statusNotes,
    },
  },

  // Another subject for the same place, so a colleague has something new to share every two weeks. Each has a code of its
  // own: the numbers tell which subject brings visitors.
  {
    code: 'wa-bijbaan-1',
    channel: 'whatsapp',
    kind: 'organic_post',
    landing_slug: campaignPage,
    content: {
      type: 'status',
      text: `Een bijbaan naast je studie of je andere baan? Bij True Culture zoeken we promotors, vanaf 1 à 2 dagen per week. App me gerust, of kijk hier: [link]

Je gaat met een gezellig team op pad naar verschillende locaties in Groningen, Friesland en Drenthe. Je spreekt mensen aan, maakt ze enthousiast en helpt ze om klant te worden. Werken kan in principe elke dag van 9.00 tot 15.00 uur, dus ook in het weekend, en eventueel 's avonds. Je krijgt een vast uurloon, met provisie erbovenop: wat je verdient, hangt af van je resultaat. Een cv of ervaring heb je niet nodig. Iedereen is welkom: vrouw, man of x. Iets voor jou, of voor iemand die je kent?`,
      visual: {
        format: 'story',
        headline: 'Bijbaan naast',
        accent: 'studie of baan?',
        sub: 'Word promotor. Je krijgt een vast uurloon, met provisie erbovenop.',
        points: ['Vanaf 1 à 2 dagen per week, van 9.00 tot 15.00 uur, ook in het weekend', 'Met een gezellig team op pad in Groningen, Friesland en Drenthe', 'Mensen aanspreken, enthousiast maken en helpen om klant te worden', 'Geen ervaring nodig, iedereen is welkom: vrouw, man of x'],
        footer: 'Stuur me een bericht of kijk op',
        tag: 'werk.trueculture.nl',
      },
      link_path: linkTo('whatsapp', 'status', 'wa-bijbaan-1'),
      links: { 'WhatsApp-status': linkTo('whatsapp', 'status', 'wa-bijbaan-1'), 'Instagram-story, voor de linksticker': linkTo('instagram', 'story', 'wa-bijbaan-1') },
      when_to_use: statusUse,
      posting_notes: statusNotes,
    },
  },
  {
    code: 'wa-werkdag-1',
    channel: 'whatsapp',
    kind: 'organic_post',
    landing_slug: campaignPage,
    content: {
      type: 'status',
      text: `Benieuwd hoe een werkdag als promotor eruitziet? Bij True Culture zoeken we nieuwe collega's. App me gerust, of kijk hier: [link]

Je begint de dag met je team. Op locatie spreek je mensen aan, maak je ze enthousiast en help je ze om klant te worden. Aan het eind kijken jullie samen terug, met een lekker drankje.

Je krijgt een vast uurloon, met provisie erbovenop: wat je verdient, hangt af van je resultaat. Het kan als bijbaan of fulltime, in Groningen, Friesland en Drenthe. Ervaring heb je niet nodig: je krijgt gratis training. Iedereen is welkom: vrouw, man of x. Iets voor jou, of voor iemand die je kent?`,
      visual: {
        format: 'story',
        headline: 'Een werkdag',
        accent: 'als promotor',
        sub: 'In Groningen, Friesland en Drenthe. Bijbaan of fulltime, met een vast uurloon en provisie erbovenop.',
        points: ['Samen van start met je team', 'In gesprek: je spreekt mensen aan, maakt ze enthousiast en helpt ze om klant te worden', 'Samen afsluiten met een lekker drankje', 'Geen ervaring nodig, iedereen is welkom: vrouw, man of x'],
        footer: 'Stuur me een bericht of kijk op',
        tag: 'werk.trueculture.nl',
      },
      link_path: linkTo('whatsapp', 'status', 'wa-werkdag-1'),
      links: { 'WhatsApp-status': linkTo('whatsapp', 'status', 'wa-werkdag-1'), 'Instagram-story, voor de linksticker': linkTo('instagram', 'story', 'wa-werkdag-1') },
      when_to_use: statusUse,
      posting_notes: statusNotes,
    },
  },
  {
    code: 'wa-doorsturen-2',
    channel: 'whatsapp',
    kind: 'message_template',
    landing_slug: campaignPage,
    content: {
      type: 'message',
      text: `Hoi [voornaam], [één eigen zin: waarom je aan diegene denkt]. Bij True Culture zoeken we promotors.

Je gaat met een team op pad naar verschillende locaties in Noord-Nederland, bijvoorbeeld een winkelcentrum. Je spreekt mensen aan, maakt ze enthousiast en helpt ze om klant te worden. Je bent in loondienst, met een vast uurloon. Daarbovenop krijg je provisie, en die hangt af van je resultaat. Het kan als bijbaan of fulltime. Ervaring heb je niet nodig: je krijgt gratis training.

Is dat iets voor jou, of ken je iemand? Hier staat de vacature: [link]

Vragen? App me gerust, ook als je wilt weten op wat voor plekken we nog meer werken. Het team appen of bellen kan ook: 06 42787443.`,
      link_path: linkTo('whatsapp', 'vrienden', 'wa-doorsturen-2'),
      // A colleague does not know the wages and does not call back, so these answers differ from wa-antwoord-3.
      answers: {
        'Wat voor werk is het?': `Je gaat met een team op pad naar verschillende locaties, bijvoorbeeld een winkelcentrum. Daar spreek je mensen aan, vertel je over een product of dienst van een van onze opdrachtgevers en maak je ze enthousiast. Wil iemand klant worden, dan help je daarbij. Ervaring heb je niet nodig: je krijgt gratis training en je team helpt je op weg.

Wil je weten op wat voor plekken we nog meer werken? Vraag het gerust, dan vertel ik het je.`,
        'Wat verdien ik?': `${wagesAnswer}

Je uurloon hangt af van je leeftijd. App of bel het team op 06 42787443, dan hoor je wat het voor jou is.`,
        'Voor wie werk ik?': 'We werken voor verschillende opdrachtgevers, met verschillende producten en diensten. Welke projecten er nu lopen, hoor je van het team: app of bel 06 42787443.',
      },
      when_to_use: "Voor collega's die een vriend, familielid of kennis op de vacature willen wijzen. Alleen naar mensen die je persoonlijk kent, één voor één en één keer, niet naar groepen of lijsten. Vul bij de tweede haken in je eigen woorden in waarom je aan diegene denkt, zonder iets te beloven.",
      posting_notes: "Vraagt iemand wat voor werk het is, wat het verdient of voor wie je werkt, stuur dan het antwoord dat hierboven staat. Voor andere vragen gebruik je de vaste antwoorden uit wa-antwoord-3. Vraag niet naar iemands leeftijd en beloof geen telefoontje. Beloof ook niet dat iemand wordt aangenomen. Wil iemand verder, laat diegene dan solliciteren via de link of zelf appen of bellen naar 06 42787443. Geef een nummer alleen door als diegene dat goedvindt. Komt er geen antwoord, laat het dan daarbij.",
    },
  },
  {
    code: 'fb-groep-2',
    channel: 'facebook',
    kind: 'organic_post',
    landing_slug: campaignPage,
    content: {
      type: 'group',
      // In a group about jobs people look out for scams: who is asking comes first, and the pay with its explanation.
      text: `Zoek je een bijbaan of fulltime werk in Groningen, Friesland of Drenthe? Ons team zoekt promotors: je maakt mensen enthousiast en helpt ze om klant te worden.

Ik werk bij True Culture, een marketingbureau uit Groningen. We gaan met een team op pad naar verschillende locaties, bijvoorbeeld een winkelcentrum. Daar spreek je mensen aan en vertel je over het aanbod van een van onze opdrachtgevers. Hoe je iemand overtuigt die nog twijfelt, leer je in een gratis training.

Je bent in loondienst en krijgt een vast uurloon, ook op een dag waarop je niks verkoopt. Daarbovenop krijg je provisie. Wat je verdient, hangt af van je resultaat: bij 4 nieuwe klanten op een dag is dat bijvoorbeeld €320.

Je werkt van 9.00 tot 15.00 uur, vanaf 1 à 2 dagen per week, ook naast je studie of een andere baan. In principe kan het elke dag, ook in het weekend, en eventueel 's avonds. Ervaring of een cv heb je niet nodig. We hebben een gezellig team, met bedrijfsuitjes en borrels. Iedereen is welkom: vrouw, man of x.

Je uurloon hangt af van je leeftijd. App of bel 06 42787443. Dan hoor je wat het voor jou is en op wat voor plekken je nog meer komt.

Bekijk de vacature en solliciteer in 2 minuten: [link]`,
      visual: {
        headline: 'Bijbaan of',
        accent: 'fulltime werk?',
        sub: 'Als promotor maak je mensen enthousiast, in Groningen, Friesland en Drenthe. Je krijgt een vast uurloon, met provisie erbovenop.',
        // In a group the number is the thing to do: it gets the yellow place, and is written the way people here write it.
        footer: 'App of bel 06 42787443',
        tag: 'Geen ervaring of cv nodig',
      },
      link_path: linkTo('facebook', 'groep', 'fb-groep-2'),
      when_to_use: "Voor collega's die al in een Facebook-groep over werk of hun eigen plaats zitten. Plaatsen is vrijwillig. Lees eerst de groepsregels: mag een vacature met provisie, en op welke dag? Twijfel je, vraag de beheerder. Eén keer per groep, ook als er meer collega's in zitten, en hooguit een paar per dag.",
      posting_notes: `Mag een vacature voor verkoop niet in de groep, of moet er een uurloon bij staan? Plaats de post daar dan niet. Vraagt de beheerder of het deur-aan-deur is, zeg dan eerlijk dat jullie vooral op locatie werken en dat deur-aan-deur een keer kan voorkomen. Open de link eerst zelf op je telefoon, zonder wifi: openen de vacature en het formulier? Plaats dan het beeld en de tekst samen, onder je eigen naam. Is True Culture jouw bedrijf, schrijf dan "True Culture is mijn bedrijf" in plaats van "Ik werk bij True Culture".

Onder de post leest iedereen mee: antwoord kort en eerlijk, noem nooit een uurloon of wat je zelf verdient, en vraag niemand naar zijn leeftijd. Schrijf bij een vraag over het uurloon: "Dat hangt af van je leeftijd. App of bel ons op ${phone}, dan vertellen we wat het voor jou is." Vraagt iemand wat jij verdient, schrijf dan: "Dat zet ik liever niet online. Je krijgt een vast uurloon, en de provisie die erbij komt, hangt af van je resultaat." Vraagt iemand hoe vaak je €300+ haalt, op wat voor plekken we werken, of het deur-aan-deur is of verkoop, of vanaf welke leeftijd het kan? Antwoord dan meteen, met het vaste antwoord uit wa-antwoord-3. Vraagt iemand voor welk bedrijf of product het is, gebruik dan het antwoord op "Voor wie werk ik?" dat bij wa-doorsturen-2 staat. Laat kritische reacties staan: antwoord één keer en ga niet in discussie.

Stuur mensen die reageren geen bericht uit jezelf: vraag of ze willen appen of bellen. Stuurt iemand jou een privébericht, noem dan ook daar geen uurloon, vraag niet naar een leeftijd en beloof geen telefoontje. Wil diegene meer weten, stuur dan de link uit je post. Vraagt diegene wat voor werk het is, wat het verdient of voor wie je werkt, stuur dan het antwoord dat bij wa-doorsturen-2 staat. Voor andere vragen gebruik je de vaste antwoorden uit wa-antwoord-3. Laat diegene daarna zelf appen, bellen of solliciteren. Geef een naam of nummer alleen door als diegene dat goedvindt.

Haalt een beheerder de post weg, plaats hem dan niet opnieuw. Is de vacature gesloten, haal je post dan weg. Zet in de wekelijkse mail "Vragen van kandidaten" in welke groepen de post staat en sinds welke dag: alle groepen delen één code. Wie de telefoon of WhatsApp beantwoordt, vraagt waar iemand ons zag.`,
    },
  },
  {
    code: 'poster-2',
    channel: 'other',
    kind: 'organic_post',
    landing_slug: campaignPage,
    content: {
      type: 'poster',
      text: 'Poster op A4 met een QR-code. De tekst die erop staat, staat hieronder bij visual.',
      visual: {
        format: 'poster',
        headline: '€300+ per dag',
        accent: 'als promotor',
        sub: 'Je krijgt een vast uurloon, met provisie erbovenop. Wat je op een dag verdient, hangt af van je resultaat.',
        points: ['Met je team op pad naar verschillende locaties', 'Je spreekt mensen aan, maakt ze enthousiast en helpt ze om klant te worden', 'Bijbaan of fulltime, in Groningen, Friesland en Drenthe', 'Geen ervaring of cv nodig, gratis training', 'Iedereen is welkom: vrouw, man of x'],
        footer: 'Scan en bekijk de vacature',
        contact: ['Vragen? App of bel ons:', '*06 42787443*', '*werk.trueculture.nl*'],
      },
      link_path: linkTo('poster', 'print', 'poster-2'),
      when_to_use: 'Printen op A4 (100%, in kleur) en ophangen waar het mag. Vraag altijd eerst toestemming, bijvoorbeeld bij een sportclub, supermarkt, bibliotheek, buurthuis of opleiding.',
      posting_notes: 'De QR-code opent de vacature voor heel Noord-Nederland. Scan hem na het printen één keer met je telefoon om te zien of hij werkt. Mail naar info@trueculture.nl waar en wanneer je de poster ophangt, en haal hem weg als de vacature sluit of als de afgesproken tijd om is. Alleen wie scant, telt mee als bron "poster". Wie de telefoon of WhatsApp beantwoordt, vraagt daarom waar iemand de vacature zag.',
    },
  },
  {
    code: 'wa-afspraak-2',
    channel: 'whatsapp',
    kind: 'message_template',
    content: {
      type: 'message',
      text: `Hoi [voornaam], leuk dat je komt kennismaken! Dit is de afspraak:

[dag en datum] om [tijd]
[adres]
Het duurt ongeveer [duur].

We kijken samen of het werk en het team bij je passen. Een cv is niet nodig. Neem je vragen gerust mee.

Komt er iets tussen? Laat het even weten, dan zoeken we een ander moment. Kun je het niet vinden, bel dan dit nummer.

Tot dan! [naam], True Culture`,
      when_to_use: 'Direct na het telefoongesprek waarin jullie de kennismaking hebben afgesproken, vanaf het WhatsApp-nummer van het bedrijf. Heeft iemand geen WhatsApp, stuur dan dezelfde tekst als sms. Gebruik het nummer alleen voor deze sollicitatie.',
    },
  },
  {
    code: 'wa-herinnering-1',
    channel: 'whatsapp',
    kind: 'message_template',
    content: {
      type: 'message',
      text: `Hoi [voornaam], [naam] van True Culture hier. Morgen om [tijd] maken we kennis, op dit adres: [adres]. Laat je even weten of dat lukt?

Komt er iets tussen, dan zoeken we een ander moment. Tot morgen!`,
      when_to_use: 'De dag voor de kennismaking, in de middag. Eén keer, en niet als de afspraak pas gisteren of vandaag is gemaakt. Geen antwoord? Ga ervan uit dat iemand komt. Komt iemand niet opdagen, bel dan één keer om te vragen of er iets tussen kwam.',
    },
  },
  // After the meeting: whoever came hears quickly where he stands, and whoever starts knows where to be.
  {
    code: 'wa-niet-gekomen-1',
    channel: 'whatsapp',
    kind: 'message_template',
    content: {
      type: 'message',
      text: `Hoi [voornaam], [naam] van True Culture hier. We zouden vandaag om [tijd] kennismaken, maar ik heb je niet gezien. Kwam er iets tussen?

Wil je nog langskomen? Dan zoeken we een nieuw moment: welke dag komt jou uit? Heb je je bedacht, dan is dat ook goed. Laat het me even weten.`,
      when_to_use: 'Als iemand er een kwartier na de afgesproken tijd niet is en ook de telefoon niet opneemt. Stuur het dezelfde dag, één keer.',
      posting_notes: 'Noemt iemand een nieuwe dag? Bevestig die dan met wa-afspraak-2. Komt er geen antwoord, stuur dan geen tweede bericht. Verwijder het gesprek en de gegevens uiterlijk vier weken later. Komt iemand ook de tweede keer niet, laat het dan daarbij.',
    },
  },
  {
    code: 'wa-welkom-1',
    channel: 'whatsapp',
    kind: 'message_template',
    content: {
      type: 'message',
      text: `Hoi [voornaam], leuk dat je promotor wordt bij True Culture! Je begint met een gratis training:

[dag en datum] om [tijd]
[adres van de training]
Het duurt ongeveer [duur van de training].

Neem je paspoort of ID-kaart mee. Heb je een verblijfsdocument? Neem dan dat mee. We bekijken het voordat je begint, dus een foto appen hoeft niet. Een rijbewijs is niet genoeg. Is je document verlopen, of heb je er geen? Laat het me dan nu al weten.

Na de training ga je met je team op pad. Je contract krijg je [dag waarop je het contract geeft]. Lees het rustig door voordat je tekent. Heb je nog vragen? Bel of app me gerust. Komt er iets tussen, laat het dan even weten: dan zoeken we een ander moment.

[naam], True Culture`,
      when_to_use: 'Nadat je hebt gebeld en jullie het eens zijn over de dagen, het uurloon en het contract. Met dit bericht is iemand aangenomen: stuur het pas als dat vaststaat. Bel liefst dezelfde dag of de dag na de kennismaking.',
      posting_notes: 'Bespreek aan de telefoon de dagen, het uurloon, de training en het contract. Zeg erbij of het uurloon tijdens de training doorloopt. Geef diegene de tijd om het contract te lezen, en laat het tekenen voordat de training begint. Zet in het contract het uurloon dat geldt op de dag dat iemand begint. Dat is nooit minder dan jullie eerder noemden, en na 1 januari, 1 juli of een verjaardag soms meer. Bekijk voordat de training begint het originele paspoort, de ID-kaart of het verblijfsdocument, en bewaar een kopie bij de loonadministratie. Dat is wettelijk verplicht, en een rijbewijs telt niet. Vraag nooit om een foto ervan via WhatsApp. Stuurt iemand er toch een? Verwijder die dan meteen. Is iemand 16 of 17? Houd je dan aan de regels voor werktijden: ze staan in de leidraad bij Bellen.',
    },
  },
  {
    code: 'wa-eerste-dag-1',
    channel: 'whatsapp',
    kind: 'message_template',
    content: {
      type: 'message',
      text: `Hoi [voornaam], morgen begin je! We zien je om [tijd] op dit adres: [adres van de training]. Vraag daar naar [wie er klaarstaat].

Je begint met een training over gesprekken voeren en over het project waar je aan werkt. Heb je je paspoort, ID-kaart of verblijfsdocument nog niet laten zien? Neem dat dan mee. Een rijbewijs is niet genoeg.

Komt er iets tussen of kun je het niet vinden? Bel dan dit nummer. Tot morgen!

[naam], True Culture`,
      when_to_use: 'De dag voor iemands eerste dag, in de middag.',
      posting_notes: 'Zeg ook tegen de collega die klaarstaat wie er komt, hoe laat, of het contract al is getekend, en of diegene nog een paspoort, ID-kaart of verblijfsdocument moet laten zien. Bekijk dat voordat de training begint. Is het er niet, spreek dan een nieuwe dag af. Komt iemand niet, bel dan één keer.',
    },
  },
  {
    code: 'wa-afwijzing-1',
    channel: 'whatsapp',
    kind: 'message_template',
    content: {
      type: 'message',
      text: `Hoi [voornaam], bedankt dat je kwam kennismaken. We gaan niet met je verder, omdat [reden die met het werk te maken heeft].

Dat is misschien niet wat je hoopte. Wil je er meer over weten? Bel of app me gerust.

Ik wens je veel succes met het vinden van werk. Je gegevens verwijderen we uiterlijk over vier weken.

[naam], True Culture`,
      when_to_use: 'Als jullie na de kennismaking nee zeggen. Bel liever, en stuur dit als iemand niet opneemt. Doe het binnen twee dagen: niets horen is vervelender dan een nee.',
      posting_notes: "Noem één echte reden, en schrijf wat je zag of hoorde, niet hoe iemand is. Bijvoorbeeld: 'je het nog moeilijk vindt om mensen aan te spreken', 'het oefengesprek nog niet op gang kwam', 'een gesprek in het Nederlands nog niet goed genoeg lukt' of 'we geen plek hebben op de dagen dat jij kunt'. 'Je past niet in het team' is geen reden. Dit is ook nooit een reden: leeftijd (van 16 of ouder), geslacht, zwangerschap, afkomst of nationaliteit, een accent, een naam, geloof, geaardheid, politieke voorkeur, gezondheid, een beperking of de situatie thuis. Schrijf niets wat je niet aan de telefoon zou zeggen. Vraagt iemand waarom? Bel dan, vertel wat je zag of hoorde, en noem geen andere reden dan in je bericht. Wil je iemand later nog eens vragen? Vraag dan aan de telefoon of je de gegevens mag bewaren, hooguit een jaar, en schrijf op wanneer diegene ja zei. Zonder ja gaan ze binnen vier weken weg.",
    },
  },
];
