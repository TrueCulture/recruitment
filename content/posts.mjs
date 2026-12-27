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

const { whatsapp } = settings['site.company'];
// The way people here write it, the same in every text and on every image.
const phone = '06 42787443';

// What whoever places a LinkedIn post needs to know. Part of the post, so the critic reads it too.
const postNotes =
  `Open vlak voor het plaatsen de link uit de eerste reactie op een telefoon, zonder wifi: openen de vacature en het formulier? Zo niet, plaats de post dan nog niet en meld het. Zet de eerste reactie direct na het plaatsen onder de post en tik daarna zelf op allebei de links. Vul als alt-tekst van het beeld de tekst in die erop staat. Beantwoord appjes en gemiste oproepen dezelfde dag. Onder de post leest iedereen mee: antwoord kort en eerlijk, noem nooit een uurloon en vraag niemand naar zijn leeftijd. Schrijf bij een vraag over het uurloon: "Dat hangt af van je leeftijd. App of bel ons op ${phone}, dan vertellen we wat het voor jou is." Vraagt iemand of het deur-aan-deur of verkoop is, zeg dan ja, met het vaste antwoord uit wa-antwoord-2. Schrijft iemand dat hij interesse heeft, antwoord dan meteen: "Leuk! App of bel ons op ${phone}, of solliciteer via de link in de eerste reactie." Laat kritische reacties staan.`;

// The fixed lines on the image of a LinkedIn post. They are part of the post, so the critic reads them too.
const visualFooter = { footer: 'Link in de eerste reactie', tag: `App of bel ${phone}` };

/** Every post and message leads straight to a vacancy page: a reader who clicks wants to see the job, not choose one. */
const linkTo = (source, medium, code, page = campaignPage) => `/werk/${page}?utm_source=${source}&utm_medium=${medium}&utm_content=${code}`;

/** A ready-made link for every vacancy page, so nobody has to type an address in a chat. */
const waLinks = (code) => Object.fromEntries(regions.map((r) => [r.slug === 'noord-nederland' ? 'Heel Noord-Nederland' : r.city, linkTo('whatsapp', 'bericht', code, `${promotor.landing_prefix}-${r.slug}`)]));
const bullets = (items) => items.map((item) => `- ${item}`).join('\n');

// The same words as on the page, without the invitation to call: a job board takes applications itself.
const pay = `${payText[0]}\n\n${payText[1]}`;

/**
 * How to get in touch without the form: as good as an application (content/feiten.md, "Contact"), and with a reason
 * to do it. It comes before the form, because the form cannot always deliver an application by itself yet.
 */
const askWage = `Wil je eerst weten wat je uurloon is? Dat hangt af van je leeftijd. Bel of app ons: ${phone}.`;

/** What you earn, in a message to one person. The last sentence differs: who asks gets an answer from who can give it. */
const wagesAnswer = 'Je krijgt een vast uurloon in loondienst, ook op een dag waarop niemand ja zegt. Daarbovenop krijg je provisie: extra geld dat afhangt van hoeveel mensen er via jou klant worden. Op een dag kun je €300+ verdienen. Wat je verdient, hangt af van je resultaat: bij 4 nieuwe klanten op een dag is dat €320. Haal je je doel, dan krijg je ook een bonus.';

/**
 * The first comment under a post: the vacancy, and a message that says where the reader came from. The two lines stand
 * right under each other, so both are visible when the comment is cut off. No "!" or full stop at the end of the
 * address: some apps cut a link off there.
 */
const firstComment = `Bekijk de vacature en solliciteer in 2 minuten: [link]
Liever appen? https://wa.me/${whatsapp}?text=${encodeURIComponent('Hoi! Ik zag jullie post op LinkedIn en wil graag meer weten').replace('!', '%21')}`;

const company =
  'True Culture Marketing is een marketingbureau uit Groningen. Met ons team van promotors gaan we in heel Noord-Nederland op pad voor verschillende opdrachtgevers.';

/** The vacancy as plain text, for job boards. It must stand on its own: applicants there may never see our page. */
function listing(region, howToApply, { about = 'een product, dienst of organisatie', where = 'Op wat voor plekken je werkt, waar je team verzamelt' } = {}) {
  return `Als promotor (m/v/x) ga je met je team op pad naar verschillende locaties in de provincie ${region}. Daar spreek je mensen aan en help je ze om klant te worden bij een van onze opdrachtgevers. Je krijgt een vast uurloon, met provisie erbovenop. Bijbaan of fulltime, ook naast je studie of een andere baan. Geen ervaring of cv nodig: je krijgt gratis training.

Over de functie
Je maakt een praatje, vertelt over ${about} van een van onze opdrachtgevers en beantwoordt vragen. Heeft iemand interesse, dan help je diegene om klant te worden. Niet iedereen zegt ja, en dat is normaal. Je werkt nooit alleen: je gaat met je team op pad en krijgt coaching. ${where} en welke projecten er nu lopen, vertellen we je in het eerste gesprek. Je zit dan nog nergens aan vast.

Wat je verdient
${pay} Dan hoor je ook wat je uurloon is: dat hangt af van je leeftijd.

Wat je krijgt
${bullets(offer)}

Wat je doet
${bullets(promotor.tasks)}

Wat we vragen
${bullets(promotor.requirements)}

Zo ziet je werkdag eruit
Je begint de dag met je team en hoort waar jullie naartoe gaan. Op locatie spreek je mensen aan. Een nee hoort erbij. Aan het eind van de dag kijk je met je team terug: wat ging goed, wat kan beter en wat heb je verdiend?

Solliciteren
${howToApply}

Over True Culture Marketing
${company}`;
}

// The first conversation is the call: what the work and the wage are is told before anyone has to travel.
const firstCall = 'In dat eerste gesprek vertellen we hoe het werk eruitziet en wat je uurloon is. Je kunt al je vragen stellen, bijvoorbeeld over werktijden, vervoer en je contract. Daarna maken we kennis en kijken we samen of het werk bij je past.';

const viaBoard = (board) =>
  `Solliciteer direct via ${board}. Een cv of motivatiebrief is niet nodig. Geef aan hoeveel dagen per week je beschikbaar bent: 1 à 2 dagen, 3 à 4 dagen of fulltime. Dan kijken we samen wat past. Zet je telefoonnummer erbij: we bellen je binnen 24 uur. ${firstCall}`;

const viaSite =
  `Solliciteren duurt 2 minuten. Je vult je naam, telefoonnummer, e-mailadres en woonplaats in en geeft aan hoeveel dagen per week je beschikbaar bent: 1 à 2 dagen, 3 à 4 dagen of fulltime. Een cv of motivatiebrief is niet nodig. Doe ook de laatste stap op het scherm. Dan zijn je gegevens bij ons binnen en bellen we je binnen 24 uur. ${firstCall}

Liever eerst een vraag stellen? De knop om te solliciteren opent onze vacaturepagina. Daar kun je ons ook appen of bellen.`;

// Indeed prescribes that the text says where you work and which product or service you promote (content/feiten.md,
// "Regels van Indeed"). The company would rather not name either, so it decides: it fills both in itself, or does not
// place the listing there. This stands above the text in the handout: whoever starts at the top reads it in time.
const fillInNote =
  "Vul op de plek [soort product of dienst] in wat het team in deze regio nu promoot, in gewone woorden en zonder merknaam, bijvoorbeeld 'krantenabonnementen'. Zijn het er meer, noem ze allemaal, met 'of' ertussen. Vul op de plek [op wat voor plekken] in waar je in deze regio mensen aanspreekt, bijvoorbeeld 'bij hen thuis, op straat en op evenementen'. Noem ze ook hier allemaal, juist als jullie bij mensen thuis komen: wie iets weglaat, geeft een verkeerd beeld van het werk. Indeed schrijft allebei voor. Wil het bedrijf een van de twee niet noemen, plaats de vacature dan niet op Indeed. Is het een goed doel, plaats dan ook niet en meld het aan de agent: mensen worden dan donateur en geen klant, dus de tekst klopt niet.";

function indeed(slug, city, location, placeNote) {
  return {
    code: `indeed-promotor-${slug}`,
    channel: 'indeed',
    kind: 'job_listing',
    role_slug: promotor.slug,
    landing_slug: `promotor-${slug}`,
    content: {
      title: promotor.job_title,
      location,
      job_type: 'Parttime en fulltime, en ook bijbaan als dat in de lijst staat',
      pay_field: 'Vul geen bedrag in: het uurloon hangt af van de leeftijd. Kies bij aanvullende beloning "provisie" en "bonus" als Indeed daarnaar vraagt.',
      description: listing(city, viaBoard('Indeed'), { about: '[soort product of dienst]', where: 'Je spreekt mensen aan [op wat voor plekken]. Waar je team verzamelt' }),
      apply_method: 'Solliciteren via Indeed, met meldingen naar het postvak van True Culture. Zet "cv verplicht" uit, maak "telefoonnummer" een verplichte vraag en voeg de vraag toe: "Hoeveel dagen per week ben je beschikbaar?"',
      when_to_use: `${placeNote} ${fillInNote}`,
      posting_notes: `Vraagt Indeed naar de soort beloning, kies dan: in loondienst, vast uurloon plus provisie en bonus. Vraagt Indeed naar uren per week, werktijden, aantal plekken, een startdatum of het soort plek waar je werkt, vul dan in wat klopt en niets op gevoel. Vraagt Indeed naar arbeidsvoorwaarden, vink dan alleen aan wat in de tekst staat: training, doorgroeien, uitjes en borrels. Geen reiskosten, pensioen of flexibele uren: daarover is niets bekend. Maak de kopjes vet en de opsommingen tot lijstjes. Kijk na het plaatsen, en een dag later nog eens, of Indeed zelf een bedrag bij de titel toont: laat dat weghalen of haal de vacature offline, want daar staat geen uitleg bij. Plaats deze functie één keer per plaats en niet ook via de feed: dubbele of telkens ververste vacatures verbergt Indeed. Verbergt of verwijdert Indeed de vacature, herschrijf hem dan niet om de controle heen, maar meld het aan de agent. Laat hem na 30 dagen verlopen: daarna komt er voor deze regio een nieuwe tekst. Elke sollicitatie komt als melding in het postvak; daaruit telt de agent ze, met deze code.`,
    },
  };
}
const placeUnknown = (region) =>
  `Pas plaatsen als het bedrijf heeft gezegd in welke plaats in ${region} het team werkt, en dat de functie daar nu openstaat. Vul die plaats in en geef hem door aan de agent, dan komt hij in de feiten. Kies hem nooit op gevoel.`;

export const posts = [
  // Indeed: three free listings a month, one per province.
  indeed('groningen', 'Groningen', 'Groningen', 'Plaats: Groningen, waar het bedrijf is gevestigd.'),
  indeed('friesland', 'Friesland', '[plaats in Friesland waar het team werkt]', placeUnknown('Friesland')),
  indeed('drenthe', 'Drenthe', '[plaats in Drenthe waar het team werkt]', placeUnknown('Drenthe')),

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
      pay_field: 'Vul geen loon in: het uurloon hangt af van de leeftijd.',
      workplace: 'Op locatie',
      description: listing('Groningen', viaSite),
      apply_method: 'Solliciteren op de website van het bedrijf (externe link). Kan dat bij een gratis vacature niet, vervang dan alles tussen de kopjes "Solliciteren" en "Over True Culture Marketing" door de andere alinea hieronder.',
      solliciteren_via_linkedin: viaBoard('LinkedIn'),
      when_to_use_solliciteren_via_linkedin: 'Alleen als mensen via LinkedIn zelf solliciteren. Stel dan bij LinkedIn in: een cv is niet verplicht, het telefoonnummer wel. Voeg ook de vraag toe: "Hoeveel dagen per week ben je beschikbaar?"',
      link_path: linkTo('linkedin', 'job', 'li-job-promotor-groningen', 'promotor-groningen'),
      posting_notes: 'Open vlak voor het plaatsen de link op een telefoon, zonder wifi: openen de vacature en het formulier? Vraagt LinkedIn naar de soort beloning, kies dan: in loondienst, vast uurloon plus provisie en bonus. Maak de kopjes vet en de opsommingen tot lijstjes. Stelt LinkedIn vaardigheden voor, kies dan alleen wat in de tekst staat, zoals communicatie en samenwerken, en haal "sales" en "verkoop" weg. Kijk na het plaatsen, en een dag later nog eens, of LinkedIn zelf een bedrag toont: laat dat weghalen of haal de vacature offline. Vraagt LinkedIn om welk product of welke dienst het gaat, leg dat dan eerst aan het bedrijf voor: het bedrijf noemt dat liever niet. Solliciteren mensen via LinkedIn zelf, dan telt de agent die sollicitaties uit de meldingen, met deze code. Plaats de tekst met de hand: een tekst die een koppeling zelf maakt, gaat eerst langs de criticus. Er kan één gratis vacature tegelijk openstaan. Een andere regio kan pas als daar een eigen, goedgekeurde tekst voor is.',
    },
  },

  {
    code: 'li-profiel-2',
    channel: 'linkedin_page',
    kind: 'profile',
    content: {
      name: 'True Culture Marketing',
      tagline: 'Marketingbureau uit Groningen. Word promotor in heel Noord-Nederland: met je team op pad, als bijbaan of fulltime.',
      about: `True Culture Marketing is een marketingbureau uit Groningen. We werken voor verschillende opdrachtgevers. Dat doen we met persoonlijk contact: onze promotors gaan in heel Noord-Nederland op verschillende locaties met mensen in gesprek.

Bij ons staat cultuur voorop. Een goed gesprek voer je alleen als je energie hebt, weet waar je over praat en je gesteund voelt door je team. Daarom investeren we in training en coaching.

Werken als promotor (m/v/x)
- Je gaat altijd met je team op pad, naar verschillende locaties in Groningen, Friesland en Drenthe.
- Je spreekt mensen aan en vertelt over een product of dienst van een van onze opdrachtgevers. Heeft iemand interesse, dan help je diegene om klant te worden. Niet iedereen zegt ja, en dat is normaal.
- Op wat voor plekken je werkt en welke projecten er nu lopen, vertellen we je in het eerste gesprek. Dat is een telefoontje, en je zit dan nog nergens aan vast.
- Je bent in loondienst, met een vast uurloon en provisie erbovenop. Hoeveel provisie je krijgt, hangt af van je resultaat. Haal je je doel, dan krijg je een bonus.
- Je werkt fulltime of als bijbaan, ook naast je studie of een andere baan.
- Je hebt geen ervaring of cv nodig: je krijgt veel gratis training, vanaf je eerste dag.
- Je komt in een gezellig team, met bedrijfsuitjes en borrels.
- Werk je hier al een tijd en haal je goede resultaten, dan kun je doorgroeien naar teamleider.

Waar we voor staan
Eerlijk: geen mooie praatjes, wel duidelijke afspraken.
Samen: je staat er nooit alleen voor.
Groei: iedereen begint ergens, en je krijgt training en coaching.
Plezier: hard werken mag leuk zijn.

${askWage} Solliciteren kan ook via de knop bovenaan deze pagina. Dat duurt 2 minuten. Is je sollicitatie bij ons binnen, dan bellen we je binnen 24 uur.`,
      industry: 'Marketingdiensten',
      specialties: ['Promotie op locatie', 'Promotieteams', 'Persoonlijk contact'],
      button: 'Website bezoeken',
      link_path: linkTo('linkedin', 'social', 'li-profiel-2'),
      posting_notes:
        "Adres van de pagina: true-culture-marketing (is dat bezet: trueculturemarketing). Websiteveld: https://trueculture.nl. Telefoonnummer van de pagina: +31 6 42787443. Vestigingsplaats: Groningen. Aangepaste knop 'Website bezoeken': het volledige adres dat bij dit profiel staat, met de code erachter. Bedrijfsgrootte: 2-10 medewerkers. Het bedrijfstype kiest het bedrijf zelf. Logo: het beeldmerk op zwart. Omslag: een teamfoto zodra die er is, anders de gele woordmerkbanner. Vraag collega's om de pagina te volgen en de eerste posts te delen: een nieuwe pagina heeft nog geen bereik. Delen doe je met 'Opnieuw posten' zonder eigen tekst: dan blijft het de oorspronkelijke post, met de link in de eerste reactie. Schrijf je er zelf iets bij, zet de link dan ook in je eigen eerste reactie.",
    },
  },

  // LinkedIn posts. The first line must make sense on its own (the rest sits behind "meer weergeven"),
  // the link goes in the first comment, at most three hashtags. Best posted Tuesday to Thursday morning.
  {
    code: 'li-post-05-start',
    channel: 'linkedin_page',
    kind: 'organic_post',
    content: {
      // The first line and the one under it follow the headline the company chose for the pages. There is no empty
      // line between them: on a phone everything after the third line sits behind "meer".
      text: `€300+ per dag als promotor (m/v/x).
Je krijgt een vast uurloon, met provisie erbovenop. Wat je verdient, hangt af van je resultaat: bij 4 nieuwe klanten op een dag is dat €320. In het eerste gesprek rekenen we samen uit wat realistisch is voor jou.

Wat je doet: je gaat met je team op pad naar verschillende locaties in Groningen, Friesland en Drenthe. Je spreekt mensen aan, vertelt over een product of dienst van een van onze opdrachtgevers en helpt ze om klant te worden. Niet iedereen zegt ja. Dat hoort erbij, en je leert om een nee niet persoonlijk op te vatten.

We zijn een marketingbureau uit Groningen. Op wat voor plekken je werkt en welke projecten er nu lopen, hoor je in het eerste gesprek. Dat is een telefoontje, en je zit dan nog nergens aan vast.

Wat je krijgt:
→ Werk in loondienst, als bijbaan of fulltime
→ Een bonus als je je doel haalt
→ Veel gratis training, vanaf je eerste dag
→ Een gezellig team, met bedrijfsuitjes en borrels
→ De kans om door te groeien naar teamleider

Geen ervaring of cv nodig. ${askWage}

Liever meteen solliciteren? Dat duurt 2 minuten. Is je sollicitatie bij ons binnen, dan bellen we je binnen 24 uur. De link staat in de eerste reactie, ook om te appen.

#vacature #bijbaan #Groningen`,
      first_comment: firstComment,
      link_path: linkTo('linkedin', 'social', 'li-post-05-start'),
      visual: { headline: '€300+ per dag', accent: 'als promotor', sub: 'Vast uurloon, met provisie erbovenop. Wat je op een dag verdient, hangt af van je resultaat. Met je team op pad en met mensen in gesprek in Groningen, Friesland en Drenthe.', ...visualFooter },
      posting_notes: postNotes,
    },
  },
  {
    code: 'li-post-06-werkdag',
    channel: 'linkedin_page',
    kind: 'organic_post',
    content: {
      text: `Zo ziet je werkdag als promotor (m/v/x) eruit.
Bijbaan of fulltime, met een vast uurloon en provisie erbovenop.

1. Samen van start
Je begint de dag met je team. Je hoort waar jullie naartoe gaan en wat het plan is. Op wat voor plekken we werken, vertellen we je al in het eerste gesprek, aan de telefoon.

2. In gesprek
Op locatie spreek je mensen aan en maak je een praatje. Je geeft uitleg over een product of dienst van een van onze opdrachtgevers en beantwoordt vragen. Wil iemand klant worden, dan help je daarbij. Niet iedereen zegt ja, en dat is normaal.

3. Samen afsluiten
Aan het eind van de dag kijk je met je team terug: wat ging goed, wat kan beter en wat heb je verdiend? Je werkt in een gezellig team, met bedrijfsuitjes en borrels.

Je krijgt een vast uurloon, ook op een dag waarop niemand ja zegt. Daarbovenop krijg je provisie. Hoeveel dat is, hangt af van je resultaat. Haal je je doel, dan krijg je een bonus.

Ervaring heb je niet nodig: je krijgt gratis training en onderweg tips van ervaren collega's.

We zijn een marketingbureau uit Groningen en zoeken promotors voor verschillende locaties in Groningen, Friesland en Drenthe. Wil je weten op welke tijden je werkt? Bel of app ons: ${phone}.

Liever meteen solliciteren? Dat duurt 2 minuten en kan zonder cv. Is je sollicitatie bij ons binnen, dan bellen we je binnen 24 uur. De link staat in de eerste reactie, ook om te appen.

#vacature #bijbaan #NoordNederland`,
      first_comment: firstComment,
      link_path: linkTo('linkedin', 'social', 'li-post-06-werkdag'),
      visual: { headline: 'Een werkdag', accent: 'als promotor', sub: 'Met je team op pad en met mensen in gesprek in Groningen, Friesland en Drenthe. Vast uurloon, met provisie erbovenop.', ...visualFooter },
      posting_notes: postNotes,
    },
  },
  {
    code: 'li-post-07-nee',
    channel: 'linkedin_page',
    kind: 'organic_post',
    content: {
      text: `"Wat als mensen nee zeggen?" Een terechte vraag als je nadenkt over werk als promotor (m/v/x).

Ons eerlijke antwoord: dat gebeurt, en het hoort bij het werk. Je spreekt op verschillende locaties mensen aan en vertelt over een product of dienst van een van onze opdrachtgevers. Heeft iemand interesse, dan help je diegene om klant te worden. Niet iedereen zegt ja, en dat is normaal.

Je vaste uurloon krijg je gewoon, ook op een dag waarop niemand ja zegt. Daarbovenop krijg je provisie: extra geld dat afhangt van je resultaat.

En je staat er niet alleen voor:
→ Je krijgt gratis training over gesprekken voeren en over het project waar je aan werkt
→ Je gaat altijd met je team op pad: een gezellig team, met bedrijfsuitjes en borrels
→ Je krijgt onderweg tips van ervaren collega's
→ Je leert om een nee niet persoonlijk op te vatten

Past dat bij je? In het eerste gesprek vertellen we je hoe het gaat en op wat voor plekken je werkt. Dat is een telefoontje, en je zit dan nog nergens aan vast. We zijn een marketingbureau uit Groningen en zoeken promotors in Groningen, Friesland en Drenthe, als bijbaan of fulltime. Geen ervaring of cv nodig.

Stel je vraag gerust: bel of app ons op ${phone}. Liever meteen solliciteren? Dat duurt 2 minuten. Is je sollicitatie bij ons binnen, dan bellen we je binnen 24 uur. De link staat in de eerste reactie, ook om te appen.

#vacature #bijbaan #Friesland`,
      first_comment: firstComment,
      link_path: linkTo('linkedin', 'social', 'li-post-07-nee'),
      visual: { headline: 'Wat als mensen', accent: 'nee zeggen?', sub: 'Dat hoort erbij. Je vaste uurloon krijg je ook als niemand ja zegt. Promotors gezocht in Groningen, Friesland en Drenthe.', ...visualFooter },
      posting_notes: postNotes,
    },
  },
  {
    code: 'li-post-08-bijbaan',
    channel: 'linkedin_page',
    kind: 'organic_post',
    content: {
      text: `Een bijbaan naast je studie of je andere baan? Als promotor (m/v/x) kan dat.
1 à 2 dagen per week, 3 à 4 dagen of fulltime. Weet je nog niet hoeveel? Dan kijken we samen wat past.

Wat doe je?
Je gaat met je team naar verschillende locaties in Noord-Nederland. Daar spreek je mensen aan en vertel je over een product of dienst van een van onze opdrachtgevers. Heeft iemand interesse, dan help je diegene om klant te worden. Niet iedereen zegt ja, en dat is normaal. Op wat voor plekken je werkt, vertellen we je in het eerste gesprek. Dat is een telefoontje, en je zit dan nog nergens aan vast.

Wat verdien je?
Je krijgt een vast uurloon, met provisie erbovenop. Zo kun je op een dag €300+ verdienen. Wat je verdient, hangt af van je resultaat: bij 4 nieuwe klanten op een dag is dat €320. In het eerste gesprek rekenen we samen uit wat realistisch is voor jou.

Wat krijg je nog meer?
→ Een bonus als je je doel haalt
→ Gratis training vanaf je eerste dag: ervaring heb je niet nodig
→ Een gezellig team, met bedrijfsuitjes en borrels
→ De kans om door te groeien naar teamleider

We zijn een marketingbureau uit Groningen en zoeken promotors in Groningen, Friesland en Drenthe. ${askWage}

Liever meteen solliciteren? Dat duurt 2 minuten, zonder cv. Is je sollicitatie bij ons binnen, dan bellen we je binnen 24 uur. De link staat in de eerste reactie, ook om te appen.

#bijbaan #vacature #Drenthe`,
      first_comment: firstComment,
      link_path: linkTo('linkedin', 'social', 'li-post-08-bijbaan'),
      visual: { headline: 'Bijbaan naast', accent: 'studie of baan?', sub: 'Als promotor ga je met je team op pad en met mensen in gesprek. Vanaf 1 à 2 dagen per week, met een vast uurloon en provisie. In Groningen, Friesland en Drenthe.', ...visualFooter },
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
    code: 'li-bericht-2',
    channel: 'linkedin_personal',
    kind: 'message_template',
    content: {
      type: 'message',
      text: `Hoi [voornaam], dank voor het accepteren!

True Culture is een marketingbureau uit Groningen. Als promotor ga je met je team op pad naar verschillende locaties in Noord-Nederland. Daar spreek je mensen aan en vertel je over een product of dienst van een van onze opdrachtgevers. Heeft iemand interesse, dan help je diegene om klant te worden. Niet iedereen zegt ja, en dat hoort erbij.

Je bent in loondienst: een vast uurloon, met provisie erbovenop. Hoeveel provisie je krijgt, hangt af van je resultaat. Het kan als bijbaan of fulltime, en ervaring heb je niet nodig: je krijgt gratis training.

Solliciteren kan zonder cv. Hier staat de vacature: [link]

Wil je eerst iets weten, bijvoorbeeld op wat voor plekken je werkt of wat je uurloon is? Vraag het gerust hier. Appen of bellen kan ook: ${phone}`,
      opening_als_iemand_zelf_vroeg: 'Hoi [voornaam], leuk dat je meer wilt weten!',
      link_path: linkTo('linkedin', 'bericht', 'li-bericht-2'),
      when_to_use: 'Een collega verstuurt dit zelf, vanaf het eigen profiel. Nadat iemand de uitnodiging heeft geaccepteerd. Vroeg iemand zelf om informatie, gebruik dan de andere openingszin. Daarna alleen nog antwoorden op vragen, niet blijven aandringen.',
      posting_notes: 'Open vlak voor het versturen https://werk.trueculture.nl/werk op je telefoon, zonder wifi, en tik door tot het formulier. Opent er iets niet, verstuur dan niets en meld het. Open niet de link uit het bericht: dan tel je zelf mee in de cijfers van dit bericht. Vraagt iemand op wat voor plekken je werkt of wat het uurloon is, antwoord dan eerlijk en meteen; de vaste antwoorden staan in wa-antwoord-2. Heb je de lijst met het uurloon per leeftijd niet, vraag dan niet naar een leeftijd en stuur het antwoord op "Wat verdien ik?" dat bij wa-doorsturen-1 staat.',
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

Liever meteen solliciteren? App me dan je naam, je woonplaats en hoeveel dagen per week je beschikbaar bent. Een cv is niet nodig.`,
      answers: {
        // The button on the page prepares a message without a question ("... en wil graag meer weten").
        'Ik wil graag meer weten': 'Kort wat het werk is: je gaat met je team op pad naar verschillende locaties. Je spreekt mensen aan en vertelt over een product of dienst van een van onze opdrachtgevers. Heeft iemand interesse, dan help je diegene om klant te worden. Niet iedereen zegt ja, en dat is normaal.\n\nJe bent in loondienst, met een vast uurloon. Daarbovenop krijg je provisie, en die hangt af van je resultaat. Ervaring heb je niet nodig: je krijgt gratis training.\n\nOp wat voor plekken je werkt en wat je uurloon is, vertel ik je graag: hier of aan de telefoon.',
        'Wat is het uurloon?': "Je uurloon hangt af van je leeftijd: hoe oud ben je? Dan zeg ik je meteen wat het is. Je vaste uurloon krijg je ook op een dag waarop niemand ja zegt. Daarbovenop krijg je provisie, en die hangt af van je resultaat. [Is iemand jonger dan 18, stuur dit dan niet, maar het antwoord op 'Ik ben jonger dan 18'. Staat de leeftijd al in het bericht, noem dan meteen het bedrag in plaats van de eerste twee zinnen, en zeg erbij of het bruto is.]",
        'Wat verdien ik?': `${wagesAnswer} Wat realistisch is voor jou, rekenen we samen uit als ik je bel.

Je uurloon hangt af van je leeftijd: hoe oud ben je? Dan zeg ik je meteen wat het is. [Houd de lijst met het uurloon per leeftijd bij de hand, en zeg erbij of het bruto is. Is iemand jonger dan 18, stuur dit dan niet, maar het antwoord op 'Ik ben jonger dan 18'. Staat de leeftijd al in het bericht, noem dan direct het uurloon. Haal de vraag naar de leeftijd dan weg. Zegt iemand zijn leeftijd liever niet, noem dan de bedragen per leeftijd. Voor wie 18 of ouder is, telt de leeftijd verder nooit mee.]`,
        'Wat doe ik precies?': 'Je gaat met je team op pad en spreekt mensen aan. Je maakt een praatje, vertelt over een product of dienst van een van onze opdrachtgevers en beantwoordt vragen. Heeft iemand interesse, dan help je diegene om klant te worden. Niet iedereen zegt ja, en dat is normaal. Op wat voor plekken dat is, vertel ik je graag: hier of aan de telefoon.',
        'Waar werk ik?': 'Op verschillende locaties in Groningen, Friesland en Drenthe: in woonwijken, in winkelstraten en op evenementen. Je gaat altijd met je team. We zitten zelf in Groningen. [Zeg ook waar het team in die regio verzamelt.]',
        'Is dit deur-aan-deur?': 'Ja, dat hoort erbij. We gaan in woonwijken langs de deuren, en we staan ook in winkelstraten en op evenementen. Je gaat altijd met je team op pad, krijgt eerst een training en hebt een vast uurloon.',
        'Is dit verkoop?': 'Ja, dat hoort erbij. Je vertelt over een product of dienst van een van onze opdrachtgevers. Heeft iemand interesse, dan help je diegene om klant te worden. Je vaste uurloon krijg je ook op een dag waarop niemand ja zegt. Daarbovenop krijg je provisie: extra geld dat afhangt van je resultaat.',
        'Heb ik ervaring nodig?': 'Nee. Je krijgt gratis training over gesprekken voeren en over het project waar je aan werkt, en je gaat altijd met je team op pad.',
        'Kan het als bijbaan?': "Ja, ook naast je studie of een andere baan. Je kunt 1 à 2 dagen per week werken, 3 à 4 dagen of fulltime. We kijken samen wat past. [Is iemand jonger dan 18, stuur dit dan niet, maar het antwoord op 'Ik ben jonger dan 18'. Dat geldt bij elke vraag.]",
        'Ik ben jonger dan 18': 'Tot je 18 bent, gelden er extra regels voor werk. Ik zoek uit wat er voor jou kan en laat het je vandaag weten. [Laat het slot van het bericht weg. Noem nog geen uurloon en maak nog geen afspraak. Vraag het na in het team en laat het dezelfde dag weten.]',
        'Moet ik goed Nederlands spreken?': 'Ja, dat vragen we wel. Je voert gesprekken met mensen en geeft ze uitleg.',
        'Voor wie werk ik?': 'We werken voor verschillende opdrachtgevers, met verschillende producten en diensten. Welke projecten er nu lopen, vertel ik je graag als ik je bel.',
        'Een andere vraag': '[Bijvoorbeeld over werktijden, reiskosten, het contract, of je tijdens de training betaald krijgt of wanneer het loon komt: beantwoord hem zelf, kort en eerlijk. Weet je het niet zeker, zeg dat dan, vraag het na in het team en kom er dezelfde dag op terug. Vraagt iemand vanaf welke leeftijd het kan, noem dan geen grens: vraag het eerst na.]',
      },
      bericht_na_doorgestuurde_sollicitatie: 'Hoi [voornaam]! [naam] van True Culture hier. Je sollicitatie is binnen, leuk! Ik bel je binnen 24 uur. Wanneer komt het uit?',
      when_to_use_bericht_na_doorgestuurde_sollicitatie: "Als iemand via WhatsApp solliciteert. Dat kan op twee manieren. Iemand stuurt zijn sollicitatie door: zo'n appje begint met 'Hoi! Ik wil graag solliciteren.' en noemt naam, telefoonnummer en woonplaats. Of iemand appt na je eerste antwoord naam, woonplaats en dagen: laat dan '[naam] van True Culture hier.' weg. Bel ook echt binnen 24 uur nadat het appje binnenkwam. Kwam het gisteren al, schrijf dan 'Ik bel je vandaag' in plaats van 'Ik bel je binnen 24 uur'.",
      link_path: linkTo('whatsapp', 'bericht', 'wa-antwoord-2'),
      links: waLinks('wa-antwoord-2'),
      when_to_use: "Als iemand appt, met of zonder vraag. Staat er geen vraag in, gebruik dan 'Ik wil graag meer weten'. Antwoord vanaf het WhatsApp-nummer van het bedrijf, binnen een paar uur. Op een volgende vraag stuur je alleen het vaste antwoord. Reageert iemand niet meer, stuur dan geen herinnering.",
      posting_notes: "Het hele bericht is voor je eerste antwoord. Noemt iemand een tijd, app dan terug: 'Top, dan bel ik je [dag] om [tijd].' Deed iemand dat al na het automatische bericht, zet deze zin dan in je eerste antwoord, in plaats van het slot. Wil iemand de vacature nalezen, stuur dan de link van de regio; weet je die niet, gebruik dan Heel Noord-Nederland. Typ een adres nooit zelf over: één tikfout geeft een foutpagina. Staan er nog vierkante haken in je bericht, dan is het niet af: vul ze in of haal ze weg. Gebruik het nummer en de gegevens van wie appt alleen voor dit gesprek en de sollicitatie: niet in een lijst zetten, niet later opnieuw benaderen. Wordt het niets, verwijder het gesprek dan uiterlijk vier weken later. Onder een LinkedIn-post leest iedereen mee: noem daar geen uurloon, vraag niet naar een leeftijd en bied aan om te appen of te bellen. Wie via een van deze links solliciteert, telt als bron 'whatsapp'. Appjes en telefoontjes ziet de agent niet. Mail daarom eens per week naar het eigen adres van het bedrijf, met als onderwerp 'Vragen van kandidaten': hoeveel mensen er appten en belden, en welke vragen niet in de lijst staan, met het antwoord erbij. Nooit een naam of nummer. De agent zet die antwoorden op de vacaturepagina.",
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
    code: 'wa-status-1',
    channel: 'whatsapp',
    kind: 'organic_post',
    landing_slug: campaignPage,
    content: {
      type: 'status',
      // The link comes early: WhatsApp shortens a long caption.
      text: `We zoeken promotors (m/v/x) in Groningen, Friesland en Drenthe. App me gerust, of kijk hier: [link]

Je gaat met een team op pad naar verschillende locaties, spreekt mensen aan en helpt ze om klant te worden. Niet iedereen zegt ja, en dat is normaal. Je krijgt een vast uurloon, met provisie erbovenop. Bijbaan of fulltime, en ervaring heb je niet nodig. Iets voor jou, of voor iemand die je kent?`,
      visual: {
        format: 'story',
        headline: '€300+ per dag',
        accent: 'als promotor',
        sub: 'Vast uurloon, met provisie erbovenop. Wat je op een dag verdient, hangt af van je resultaat.',
        points: ['Met een gezellig team op pad in Groningen, Friesland en Drenthe', 'Je spreekt mensen aan en helpt ze om klant te worden', 'Bijbaan of fulltime (m/v/x)', 'Geen ervaring nodig, gratis training'],
        footer: 'Stuur me een bericht of kijk op',
        tag: 'werk.trueculture.nl',
      },
      link_path: linkTo('whatsapp', 'status', 'wa-status-1'),
      links: { 'WhatsApp-status': linkTo('whatsapp', 'status', 'wa-status-1'), 'Instagram-story, voor de linksticker': linkTo('instagram', 'story', 'wa-status-1') },
      when_to_use: "Voor collega's die de vacature in hun eigen WhatsApp-status of Instagram-story willen delen. Delen is vrijwillig. WhatsApp: het beeld met de tekst als bijschrift. Instagram: alleen het beeld, met de Instagram-link in een linksticker op de plek van het adres onderaan.",
      posting_notes: "Bekijk de status na het plaatsen zelf even: opent de link? Krijg je een reactie, antwoord dan eerlijk. Vraagt iemand wat voor werk het is, wat hij verdient of voor wie je werkt, stuur dan het antwoord dat bij wa-doorsturen-1 staat. Voor andere vragen gebruik je de vaste antwoorden uit wa-antwoord-2. Vraag niet naar iemands leeftijd en beloof geen telefoontje. Wil iemand verder, stuur dan de link of laat diegene zelf appen of bellen naar 06 42787443. Geef een naam of nummer alleen door aan het team als diegene dat goedvindt. Deel het beeld hooguit eens in de twee weken opnieuw.",
    },
  },
  {
    code: 'wa-doorsturen-1',
    channel: 'whatsapp',
    kind: 'message_template',
    landing_slug: campaignPage,
    content: {
      type: 'message',
      text: `Hoi [voornaam], [één eigen zin: waarom je aan diegene denkt]. Bij True Culture zoeken we promotors.

Je gaat met een team op pad naar verschillende locaties in Noord-Nederland, spreekt mensen aan en helpt ze om klant te worden. Niet iedereen zegt ja, en dat hoort erbij. Op wat voor plekken we werken, hoor je in het eerste gesprek. Je mag het ook mij vragen. Je bent in loondienst: een vast uurloon, met provisie erbovenop. Het kan als bijbaan of fulltime en ervaring heb je niet nodig.

Is dat iets voor jou, of ken je iemand? Hier staat de vacature: [link]

Vragen? App me gerust. Het team appen of bellen kan ook: 06 42787443.`,
      link_path: linkTo('whatsapp', 'vrienden', 'wa-doorsturen-1'),
      // A colleague does not know the wages and does not call back, so these answers differ from wa-antwoord-2.
      answers: {
        'Wat voor werk is het?': `Je gaat met een team op pad en spreekt mensen aan. Je maakt een praatje, vertelt over een product of dienst van een van onze opdrachtgevers en beantwoordt vragen. Heeft iemand interesse, dan help je diegene om klant te worden. Niet iedereen zegt ja, en dat is normaal. Ervaring heb je niet nodig: je krijgt gratis training en je team helpt je op weg.

Wil je weten op wat voor plekken we werken? Vraag het gerust, dan vertel ik het je.`,
        'Wat verdien ik?': `${wagesAnswer}

Je uurloon hangt af van je leeftijd. App of bel het team op 06 42787443, dan hoor je wat het voor jou is.`,
        'Voor wie werk ik?': 'We werken voor verschillende opdrachtgevers, met verschillende producten en diensten. Welke projecten er nu lopen, hoor je van het team: app of bel 06 42787443.',
      },
      when_to_use: "Voor collega's die een vriend, familielid of kennis op de vacature willen wijzen. Alleen naar mensen die je persoonlijk kent, één voor één en één keer, niet naar groepen of lijsten. Vul bij de tweede haken in je eigen woorden in waarom je aan diegene denkt, zonder iets te beloven.",
      posting_notes: "Vraagt iemand wat voor werk het is, wat hij verdient of voor wie je werkt, stuur dan het antwoord dat hierboven staat. Voor andere vragen gebruik je de vaste antwoorden uit wa-antwoord-2. Vraag niet naar iemands leeftijd en beloof geen telefoontje. Beloof ook niet dat iemand wordt aangenomen. Wil iemand verder, laat diegene dan solliciteren via de link of zelf appen of bellen naar 06 42787443. Geef een nummer alleen door als diegene dat goedvindt. Komt er geen antwoord, laat het dan daarbij.",
    },
  },
  {
    code: 'fb-groep-1',
    channel: 'facebook',
    kind: 'organic_post',
    landing_slug: campaignPage,
    content: {
      type: 'group',
      // In a group about jobs people look out for scams: who is asking comes first, and the pay with its explanation.
      text: `Zoek je een bijbaan of fulltime werk in Groningen, Friesland of Drenthe? Ons team zoekt promotors (m/v/x): je spreekt mensen aan en helpt ze om klant te worden.

Ik werk bij True Culture, een marketingbureau uit Groningen. We gaan met een team op pad naar verschillende locaties. Daar maak je een praatje, vertel je over het aanbod van een van onze opdrachtgevers en beantwoord je vragen. Niet iedereen zegt ja, en dat is normaal.

Je bent in loondienst en krijgt een vast uurloon, ook op een dag waarop niemand ja zegt. Daarbovenop krijg je provisie. Zo kun je op een dag €300+ verdienen. Wat je verdient, hangt af van je resultaat. In het eerste gesprek rekenen we samen uit wat realistisch is voor jou.

Het kan vanaf 1 à 2 dagen per week, ook naast je studie of een andere baan. Ervaring of een cv heb je niet nodig: je krijgt gratis training. We hebben een gezellig team, met bedrijfsuitjes en borrels.

Op wat voor plekken we werken en wat je uurloon is (dat hangt af van je leeftijd), vertellen we je ook in het eerste gesprek. Dat is een telefoontje, en je zit nog nergens aan vast. Wil je het nu al weten? App of bel ons: 06 42787443.

Bekijk de vacature en solliciteer in 2 minuten: [link]`,
      visual: {
        headline: 'Bijbaan of',
        accent: 'fulltime werk?',
        sub: 'Als promotor (m/v/x) spreek je mensen aan in Groningen, Friesland en Drenthe. Je krijgt een vast uurloon, met provisie erbovenop.',
        // In a group the number is the thing to do: it gets the yellow place, and is written the way people here write it.
        footer: 'App of bel 06 42787443',
        tag: 'Geen ervaring of cv nodig',
      },
      link_path: linkTo('facebook', 'groep', 'fb-groep-1'),
      when_to_use: "Voor collega's die al in een Facebook-groep over werk of hun eigen plaats zitten. Plaatsen is vrijwillig. Lees eerst de groepsregels: mag een vacature met provisie, en op welke dag? Twijfel je, vraag de beheerder. Eén keer per groep, ook als er meer collega's in zitten, en hooguit een paar per dag.",
      posting_notes: `Mag een vacature voor deur-aan-deur of verkoop niet in de groep, of moet er een uurloon bij staan? Plaats de post daar dan niet. Vraag je het de beheerder, zeg dan eerlijk dat deur-aan-deur erbij hoort. Open de link eerst zelf op je telefoon, zonder wifi: openen de vacature en het formulier? Plaats dan het beeld en de tekst samen, onder je eigen naam. Is True Culture jouw bedrijf, schrijf dan "True Culture is mijn bedrijf" in plaats van "Ik werk bij True Culture".

Onder de post leest iedereen mee: antwoord kort en eerlijk, noem nooit een uurloon of wat je zelf verdient, en vraag niemand naar zijn leeftijd. Schrijf bij een vraag over het uurloon: "Dat hangt af van je leeftijd. App of bel ons op ${phone}, dan vertellen we wat het voor jou is." Vraagt iemand wat jij verdient, schrijf dan: "Dat zet ik liever niet online. Je krijgt een vast uurloon, en de provisie die erbij komt, hangt af van je resultaat." Vraagt iemand hoe vaak je €300+ haalt, schrijf dan: "Dat kan ik je niet beloven: het hangt af van je resultaat. In het eerste gesprek rekenen we samen uit wat realistisch is voor jou." Vraagt iemand op wat voor plekken we werken, of het deur-aan-deur is of verkoop, antwoord dan meteen en eerlijk met het vaste antwoord uit wa-antwoord-2: ja, dat hoort erbij. Vraagt iemand voor welk bedrijf of product het is, gebruik dan het antwoord op "Voor wie werk ik?" dat bij wa-doorsturen-1 staat. Vraagt iemand vanaf welke leeftijd het kan, noem dan geen grens: vraag het na in het team en kom er dezelfde dag op terug. Laat kritische reacties staan: antwoord één keer en ga niet in discussie.

Stuur mensen die reageren geen bericht uit jezelf: vraag of ze willen appen of bellen. Stuurt iemand jou een privébericht, noem dan ook daar geen uurloon, vraag niet naar een leeftijd en beloof geen telefoontje. Wil diegene meer weten, stuur dan de link uit je post. Vraagt diegene wat voor werk het is, wat hij verdient of voor wie je werkt, stuur dan het antwoord dat bij wa-doorsturen-1 staat. Voor andere vragen gebruik je de vaste antwoorden uit wa-antwoord-2. Laat diegene daarna zelf appen, bellen of solliciteren. Geef een naam of nummer alleen door als diegene dat goedvindt.

Haalt een beheerder de post weg, plaats hem dan niet opnieuw. Is de vacature gesloten, haal je post dan weg. Zet in de wekelijkse mail "Vragen van kandidaten" in welke groepen de post staat en sinds welke dag: alle groepen delen één code. Wie de telefoon of WhatsApp beantwoordt, vraagt waar iemand ons zag.`,
    },
  },
  {
    code: 'poster-1',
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
        points: ['Met je team op pad naar verschillende locaties', 'Je spreekt mensen aan en helpt ze om klant te worden', 'Niet iedereen zegt ja, maar je uurloon krijg je gewoon', 'Bijbaan of fulltime, in Groningen, Friesland en Drenthe', 'Geen ervaring of cv nodig, gratis training'],
        footer: 'Scan en bekijk de vacature (m/v/x)',
        contact: ['Vragen? App of bel ons:', '*06 42787443*', '*werk.trueculture.nl*'],
      },
      link_path: linkTo('poster', 'print', 'poster-1'),
      when_to_use: 'Printen op A4 (100%, in kleur) en ophangen waar het mag. Vraag altijd eerst toestemming, bijvoorbeeld bij een sportclub, supermarkt, bibliotheek of buurthuis. Hang hem niet op een middelbare school zolang het bedrijf niet heeft gezegd vanaf welke leeftijd iemand kan beginnen.',
      posting_notes: 'De QR-code opent de vacature voor heel Noord-Nederland. Scan hem na het printen één keer met je telefoon om te zien of hij werkt. Mail naar info@trueculture.nl waar en wanneer je de poster ophangt, en haal hem weg als de vacature sluit of als de afgesproken tijd om is. Alleen wie scant, telt mee als bron "poster". Wie de telefoon of WhatsApp beantwoordt, vraagt daarom waar iemand de vacature zag.',
    },
  },
  {
    code: 'wa-afspraak-1',
    channel: 'whatsapp',
    kind: 'message_template',
    content: {
      type: 'message',
      text: `Hoi [voornaam], leuk dat je komt kennismaken! Dit is de afspraak:

[dag en datum] om [tijd]
[adres]
Het duurt ongeveer [duur].

We kijken samen of het werk en het team bij je passen, eerlijk en zonder verplichtingen. Een cv is niet nodig. Neem je vragen gerust mee.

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
];
