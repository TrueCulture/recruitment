# Beoordelingspakket

Elk onderdeel heeft een naam (`item`) en een `content_hash`. Neem beide letterlijk over in je oordeel.
De vacaturepagina's staan hier met Groningen ingevuld; op de site wordt de regio per pagina ingevuld:
Groningen, Friesland, Drenthe, of Noord-Nederland (de pagina waar alle posts en berichten naar verwijzen).

Experiment: De grote knop: het formulier (E) tegenover een appje (F)
Hypothese: Als de grote gele knop een appje start in plaats van het formulier te openen, nemen meer bezoekers contact op (formulier, appen of bellen), omdat een appje minder moeite kost dan een formulier. De gele knop in de bovenbalk en de tekst bij de knoppen gaan mee. Het formulier en bellen staan er steeds direct onder.
Maat: aandeel bezoekers dat contact zoekt: klikt op een sollicitatieknop, op appen of op bellen (alle drie tellen even zwaar).

## Overzichtspagina /werk (geen eigen item; meld problemen bij de vacaturepagina's)
Titel in Google: Vacatures promotor in Groningen, Friesland en Drenthe
Omschrijving in Google: Bijbaan of fulltime als promotor in Noord-Nederland, met een vast uurloon plus provisie. Kies je regio en solliciteer in 2 minuten, zonder cv.
[boven de kop] Vacatures in Noord-Nederland
[kop] €300+ per dag *als promotor*
[intro] *Je krijgt een vast uurloon, met provisie erbovenop. Wat je op een dag verdient, hangt af van je resultaat.* Met je team ga je op pad naar verschillende locaties in Noord-Nederland. Je voert gesprekken, maakt mensen enthousiast en helpt ze om klant te worden.
[link onder de intro, naar het blok onderaan] Maakt de regio je niet uit? Solliciteer direct
[daaronder] een tegel per regio: de naam (Groningen, Friesland, Drenthe) met daaronder de tekst van de tegel; de hele tegel is de link
[blok onder de tegels] Solliciteer direct Als promotor spreek je zelf mensen aan. Op wat voor plekken dat is, hoor je in het eerste gesprek. Iedereen is welkom: vrouw, man of x. Solliciteren duurt 2 minuten: geef aan waar je woont en hoeveel dagen per week je beschikbaar bent. Liever eerst een vraag stellen? App of bel ons.
[knop] Solliciteer in 2 minuten   [direct onder de knop] Geen cv nodig. We bellen je binnen 24 uur.   [daaronder twee even grote knoppen] App ons | Bel ons   [rechtsboven] dezelfde twee, op een telefoon als rond pictogram

## Voettekst op elke pagina (geen eigen item; meld problemen bij de vacaturepagina's)
[kolom 1] True Culture Marketing: Marketingbureau uit Groningen. Met ons team van promotors gaan we op pad in heel Noord-Nederland.
[kolom 3] Alle vacatures / Website van True Culture / Privacyverklaring
We meten hoe deze pagina's worden gebruikt, zodat we ze kunnen verbeteren: welke pagina je bekijkt, hoe ver je leest, op welke knoppen, links en vragen je klikt, of je een telefoon of computer gebruikt en via welke link je kwam. Je ziet één van de versies van een pagina die we met elkaar vergelijken. Daarvoor plaatsen we twee cookies: één met een willekeurig nummer (90 dagen) en één die onthoudt via welke link je kwam (tot je de browser sluit). In die meting staat geen naam, e-mailadres of IP-adres, en er zijn geen advertentie- of volgcookies van andere partijen. Vraagt je browser om niet gevolgd te worden, dan meten we niets en plaatsen we geen cookies. Je kunt de meting ook zelf uitzetten met de link hieronder: dan onthouden we alleen die keuze, in één cookie (1 jaar). We bewaren deze metingen 12 maanden. Solliciteer je, dan geven we aan het sollicitatieformulier door via welke pagina, versie en link je kwam. Op deze pagina's vul je geen gegevens in: dat doe je pas op het sollicitatieformulier van True Culture. App of bel je ons, dan zien we je telefoonnummer. Wat we met de gegevens van je sollicitatie doen, staat in onze privacyverklaring. Vragen over deze meting? Mail of app ons.

## Vaste teksten van de site (staan in site/lib/render.js, niet in de hash; meld problemen bij de vacaturepagina's)
[bovenbalk] gele knop: bij "form" "Solliciteer", bij "app" "App ons"   [kruimelpad] Vacatures / functie / regio
[regel boven "Goed om te weten"] Veelgestelde vragen
[eerste scherm, volgorde op een telefoon] de grote gele knop, direct daaronder de regel die erbij hoort, daaronder twee even grote knoppen voor de andere twee manieren om contact op te nemen
[lead_contact] welke knop de grote gele is: "form" = het sollicitatieformulier (daaronder appen en bellen), "app" = WhatsApp (daaronder "Solliciteer" en bellen). Zo ook halverwege de pagina, in het slotblok en in de plakbalk
[plakbalk onderaan op een telefoon] bij "form": knop "Solliciteer" en twee ronde pictogrammen, WhatsApp (voorgelezen als "App ons via WhatsApp") en telefoon ("Bel ons: +31 6 42787443"). Bij "app": knop "App ons", knop "Solliciteer" en het pictogram van de telefoon
[vooringevuld WhatsApp-bericht] Hoi! Ik zag de vacature {functie} in {stad} en wil graag meer weten. / Hoi! Ik zag jullie vacatures en wil graag meer weten.
[slotblok, onder de drie knoppen, alleen als site.links een adres deel-<regio> heeft] Ken je iemand die dit leuk vindt? [link met het pictogram van WhatsApp] Stuur het door via WhatsApp   [bericht dat dan klaarstaat] Is dit iets voor jou? Promotor bij True Culture in Groningen, als bijbaan of fulltime: https://werk.trueculture.nl/deel-groningen
[voorbeeld bij een gedeelde link, op elke pagina gelijk] op het beeld: €300+ per dag als promotor. Vast uurloon, met provisie erbovenop. Wat je op een dag verdient, hangt af van je resultaat.   [zin onder het beeld] Je spreekt mensen aan, maakt ze enthousiast en helpt ze om klant te worden. Vast uurloon plus provisie. Altijd met je team, geen ervaring of cv nodig.
[pagina bestaat niet] Deze pagina bestaat niet. De vacature die je zoekt is er niet (meer). Bekijk de vacatures die nu openstaan.
[geen vacatures] Er staan op dit moment geen vacatures open. Kijk binnenkort nog eens.

---

# item: post:indeed-promotor-friesland-2
content_hash: 998c5791b92539b9094be42854d46987
Kanaal: indeed   Soort: job_listing   Hoort bij pagina: /werk/promotor-friesland

**title**: Promotor op locatie
**location**: Provincie Friesland
**job_type**: Parttime en fulltime, en ook bijbaan als dat in de lijst staat
**pay_field**: Vul geen bedrag in: het uurloon hangt af van de leeftijd. Kies bij aanvullende beloning "provisie" en "bonus" als Indeed daarnaar vraagt.
**description**

Als promotor ga je met je team op pad naar verschillende locaties in de provincie Friesland, bijvoorbeeld een winkelcentrum. Je spreekt mensen aan, maakt ze enthousiast voor een abonnement van een van onze opdrachtgevers en helpt ze om klant te worden. Je krijgt een vast uurloon, met provisie erbovenop. Fulltime of als bijbaan, ook naast je studie of een andere baan.

Over de functie
Vind je het leuk om mensen te overtuigen en ga je voor resultaat? Dan zit je hier goed. Ervaring heb je niet nodig: je krijgt gratis training en coaching, en je werkt nooit alleen. Op wat voor plekken je nog meer komt en welke projecten er nu lopen, vertellen we je in het eerste gesprek.

Wat je verdient
Je bent in loondienst en krijgt een vast uurloon, met provisie erbovenop. Wat je verdient, hangt af van je resultaat: bij 4 nieuwe klanten op een dag is dat bijvoorbeeld €320.

Je vaste uurloon krijg je ook op een dag waarop je niks verkoopt. Worden er via jou mensen klant, dan krijg je daar provisie voor. Haal je je doel, dan komt er een bonus bij.

Je uurloon hangt af van je leeftijd. Wat het voor jou is, vertellen we je in het eerste gesprek.

Wat je krijgt
- Een baan in loondienst, als bijbaan of fulltime
- Een vast uurloon, met provisie erbovenop
- Een bonus als je je doel haalt
- Gratis training en coaching van ervaren collega's
- Een gezellig team, met bedrijfsuitjes en borrels
- Doorgroeimogelijkheden

Wat je doet
- Met je team op pad naar verschillende locaties
- Mensen aanspreken en enthousiast maken
- Vertellen over het aanbod van een van onze opdrachtgevers en vragen beantwoorden
- Mensen overtuigen en helpen om klant te worden

Wat we vragen
- Energie, een open houding en zin om te leren
- Je durft mensen aan te spreken en vindt het leuk om ze te overtuigen
- Je gaat voor resultaat
- Je spreekt goed Nederlands
- In principe ben je 16 jaar of ouder: jonger mag je volgens de wet maar beperkt werken
- Geen ervaring of cv nodig

Werktijden
In principe kun je elke dag werken, dus ook in het weekend, van 9.00 tot 15.00 uur. Avonddiensten zijn eventueel ook mogelijk. We kijken samen wat past.

Zo ziet je werkdag eruit
Je begint de dag met je team en hoort waar jullie naartoe gaan. Daarna ga je op locatie met mensen in gesprek. Aan het eind kijk je met je team terug: wat ging goed, wat kan beter en wat heb je verdiend? En natuurlijk een lekker drankje!

Solliciteren
Solliciteer direct via Indeed. Een cv of motivatiebrief is niet nodig. Geef aan hoeveel dagen per week je beschikbaar bent: 1 à 2 dagen, 3 à 4 dagen of fulltime. Zet je telefoonnummer erbij: we bellen je binnen 24 uur, ook in het weekend. In dat eerste gesprek vertellen we hoe het werk eruitziet en wat je uurloon is, en kun je al je vragen stellen. Daarna maken we kennis en kijken we samen of het werk en het team bij je passen.

Over True Culture Marketing
True Culture Marketing is een marketingbureau uit Groningen. Met ons team van promotors gaan we in heel Noord-Nederland op pad voor verschillende opdrachtgevers. Iedereen is welkom: vrouw, man of x.

**apply_method**: Solliciteren via Indeed, met meldingen naar het postvak van True Culture. Zet "cv verplicht" uit, maak "telefoonnummer" een verplichte vraag en voeg de vraag toe: "Hoeveel dagen per week ben je beschikbaar?"
**when_to_use**: Wacht tot Indeed jullie vacature voor Groningen heeft goedgekeurd. Keurt Indeed die af, plaats deze dan niet en meld het aan de agent: deze tekst is in dezelfde stijl geschreven. Plaats deze vacature als jullie nu mensen zoeken in Friesland. Kijk eerst of twee dingen nog kloppen. Gaat het om abonnementen? En werkt het team op locatie, bijvoorbeeld in een winkelcentrum? Indeed schrijft voor dat allebei in de tekst staat. Is het iets anders geworden, een goed doel bijvoorbeeld, of gaat het team in Friesland vaker dan een enkele keer langs de deuren? Plaats de vacature dan nog niet en meld het aan de agent: dan komt er een tekst die klopt.
**posting_notes**: Plaats hem net zo als jullie vacature voor Groningen, met de provincie als plaats. Voor Groningen hoeft er niets bij. Vraagt Indeed naar de soort beloning, kies dan: in loondienst, vast uurloon plus provisie en bonus. Werktijden: 9.00 tot 15.00 uur, avond eventueel. Vraagt Indeed naar uren per week, het aantal plekken of een startdatum, vul dan in wat klopt en niets op gevoel. Vraagt Indeed naar arbeidsvoorwaarden, vink dan alleen aan wat in de tekst staat: training, doorgroeien, uitjes en borrels. Geen reiskosten, pensioen of flexibele uren: daarover is niets bekend. Maak de kopjes vet en de opsommingen tot lijstjes. Kijk na het plaatsen, en een dag later nog eens, of Indeed zelf een bedrag bij de titel toont: laat dat weghalen of haal de vacature offline, want daar staat geen uitleg bij. Plaats de functie één keer per provincie en niet ook via de feed: dubbele of telkens ververste vacatures verbergt Indeed. Verbergt of verwijdert Indeed de vacature, herschrijf hem dan niet om de controle heen, maar meld het aan de agent. Laat hem na 30 dagen verlopen: daarna komt er voor deze provincie een nieuwe tekst. Elke sollicitatie komt als melding in het postvak; daaruit telt de agent ze, met de code indeed-promotor-friesland-2.

---

# item: post:indeed-promotor-drenthe-2
content_hash: 91c7cdee8e0a64142db57413a60ef4cd
Kanaal: indeed   Soort: job_listing   Hoort bij pagina: /werk/promotor-drenthe

**title**: Promotor op locatie
**location**: Provincie Drenthe
**job_type**: Parttime en fulltime, en ook bijbaan als dat in de lijst staat
**pay_field**: Vul geen bedrag in: het uurloon hangt af van de leeftijd. Kies bij aanvullende beloning "provisie" en "bonus" als Indeed daarnaar vraagt.
**description**

Als promotor ga je met je team op pad naar verschillende locaties in de provincie Drenthe, bijvoorbeeld een winkelcentrum. Je spreekt mensen aan, maakt ze enthousiast voor een abonnement van een van onze opdrachtgevers en helpt ze om klant te worden. Je krijgt een vast uurloon, met provisie erbovenop. Fulltime of als bijbaan, ook naast je studie of een andere baan.

Over de functie
Vind je het leuk om mensen te overtuigen en ga je voor resultaat? Dan zit je hier goed. Ervaring heb je niet nodig: je krijgt gratis training en coaching, en je werkt nooit alleen. Op wat voor plekken je nog meer komt en welke projecten er nu lopen, vertellen we je in het eerste gesprek.

Wat je verdient
Je bent in loondienst en krijgt een vast uurloon, met provisie erbovenop. Wat je verdient, hangt af van je resultaat: bij 4 nieuwe klanten op een dag is dat bijvoorbeeld €320.

Je vaste uurloon krijg je ook op een dag waarop je niks verkoopt. Worden er via jou mensen klant, dan krijg je daar provisie voor. Haal je je doel, dan komt er een bonus bij.

Je uurloon hangt af van je leeftijd. Wat het voor jou is, vertellen we je in het eerste gesprek.

Wat je krijgt
- Een baan in loondienst, als bijbaan of fulltime
- Een vast uurloon, met provisie erbovenop
- Een bonus als je je doel haalt
- Gratis training en coaching van ervaren collega's
- Een gezellig team, met bedrijfsuitjes en borrels
- Doorgroeimogelijkheden

Wat je doet
- Met je team op pad naar verschillende locaties
- Mensen aanspreken en enthousiast maken
- Vertellen over het aanbod van een van onze opdrachtgevers en vragen beantwoorden
- Mensen overtuigen en helpen om klant te worden

Wat we vragen
- Energie, een open houding en zin om te leren
- Je durft mensen aan te spreken en vindt het leuk om ze te overtuigen
- Je gaat voor resultaat
- Je spreekt goed Nederlands
- In principe ben je 16 jaar of ouder: jonger mag je volgens de wet maar beperkt werken
- Geen ervaring of cv nodig

Werktijden
In principe kun je elke dag werken, dus ook in het weekend, van 9.00 tot 15.00 uur. Avonddiensten zijn eventueel ook mogelijk. We kijken samen wat past.

Zo ziet je werkdag eruit
Je begint de dag met je team en hoort waar jullie naartoe gaan. Daarna ga je op locatie met mensen in gesprek. Aan het eind kijk je met je team terug: wat ging goed, wat kan beter en wat heb je verdiend? En natuurlijk een lekker drankje!

Solliciteren
Solliciteer direct via Indeed. Een cv of motivatiebrief is niet nodig. Geef aan hoeveel dagen per week je beschikbaar bent: 1 à 2 dagen, 3 à 4 dagen of fulltime. Zet je telefoonnummer erbij: we bellen je binnen 24 uur, ook in het weekend. In dat eerste gesprek vertellen we hoe het werk eruitziet en wat je uurloon is, en kun je al je vragen stellen. Daarna maken we kennis en kijken we samen of het werk en het team bij je passen.

Over True Culture Marketing
True Culture Marketing is een marketingbureau uit Groningen. Met ons team van promotors gaan we in heel Noord-Nederland op pad voor verschillende opdrachtgevers. Iedereen is welkom: vrouw, man of x.

**apply_method**: Solliciteren via Indeed, met meldingen naar het postvak van True Culture. Zet "cv verplicht" uit, maak "telefoonnummer" een verplichte vraag en voeg de vraag toe: "Hoeveel dagen per week ben je beschikbaar?"
**when_to_use**: Wacht tot Indeed jullie vacature voor Groningen heeft goedgekeurd. Keurt Indeed die af, plaats deze dan niet en meld het aan de agent: deze tekst is in dezelfde stijl geschreven. Plaats deze vacature als jullie nu mensen zoeken in Drenthe. Kijk eerst of twee dingen nog kloppen. Gaat het om abonnementen? En werkt het team op locatie, bijvoorbeeld in een winkelcentrum? Indeed schrijft voor dat allebei in de tekst staat. Is het iets anders geworden, een goed doel bijvoorbeeld, of gaat het team in Drenthe vaker dan een enkele keer langs de deuren? Plaats de vacature dan nog niet en meld het aan de agent: dan komt er een tekst die klopt.
**posting_notes**: Plaats hem net zo als jullie vacature voor Groningen, met de provincie als plaats. Voor Groningen hoeft er niets bij. Vraagt Indeed naar de soort beloning, kies dan: in loondienst, vast uurloon plus provisie en bonus. Werktijden: 9.00 tot 15.00 uur, avond eventueel. Vraagt Indeed naar uren per week, het aantal plekken of een startdatum, vul dan in wat klopt en niets op gevoel. Vraagt Indeed naar arbeidsvoorwaarden, vink dan alleen aan wat in de tekst staat: training, doorgroeien, uitjes en borrels. Geen reiskosten, pensioen of flexibele uren: daarover is niets bekend. Maak de kopjes vet en de opsommingen tot lijstjes. Kijk na het plaatsen, en een dag later nog eens, of Indeed zelf een bedrag bij de titel toont: laat dat weghalen of haal de vacature offline, want daar staat geen uitleg bij. Plaats de functie één keer per provincie en niet ook via de feed: dubbele of telkens ververste vacatures verbergt Indeed. Verbergt of verwijdert Indeed de vacature, herschrijf hem dan niet om de controle heen, maar meld het aan de agent. Laat hem na 30 dagen verlopen: daarna komt er voor deze provincie een nieuwe tekst. Elke sollicitatie komt als melding in het postvak; daaruit telt de agent ze, met de code indeed-promotor-drenthe-2.

---

# item: post:li-job-promotor-groningen-2
content_hash: a542b74bd9a3eb93553925192b078830
Kanaal: linkedin_job   Soort: job_listing   Hoort bij pagina: /werk/promotor-groningen

**title**: Promotor
**location**: Groningen
**job_type**: Parttime (LinkedIn vraagt één keuze; dat fulltime ook kan, staat in de tekst)
**pay_field**: Vul geen loon in: het uurloon hangt af van de leeftijd.
**workplace**: Op locatie
**description**

Als promotor ga je met je team op pad naar verschillende locaties in de provincie Groningen, bijvoorbeeld een winkelcentrum. Je spreekt mensen aan, maakt ze enthousiast voor een product of dienst van een van onze opdrachtgevers en helpt ze om klant te worden. Je krijgt een vast uurloon, met provisie erbovenop. Fulltime of als bijbaan, ook naast je studie of een andere baan.

Over de functie
Vind je het leuk om mensen te overtuigen en ga je voor resultaat? Dan zit je hier goed. Ervaring heb je niet nodig: je krijgt gratis training en coaching, en je werkt nooit alleen. Op wat voor plekken je nog meer komt en welke projecten er nu lopen, vertellen we je in het eerste gesprek.

Wat je verdient
Je bent in loondienst en krijgt een vast uurloon, met provisie erbovenop. Wat je verdient, hangt af van je resultaat: bij 4 nieuwe klanten op een dag is dat bijvoorbeeld €320.

Je vaste uurloon krijg je ook op een dag waarop je niks verkoopt. Worden er via jou mensen klant, dan krijg je daar provisie voor. Haal je je doel, dan komt er een bonus bij.

Je uurloon hangt af van je leeftijd. Wat het voor jou is, vertellen we je in het eerste gesprek.

Wat je krijgt
- Een baan in loondienst, als bijbaan of fulltime
- Een vast uurloon, met provisie erbovenop
- Een bonus als je je doel haalt
- Gratis training en coaching van ervaren collega's
- Een gezellig team, met bedrijfsuitjes en borrels
- Doorgroeimogelijkheden

Wat je doet
- Met je team op pad naar verschillende locaties
- Mensen aanspreken en enthousiast maken
- Vertellen over het aanbod van een van onze opdrachtgevers en vragen beantwoorden
- Mensen overtuigen en helpen om klant te worden

Wat we vragen
- Energie, een open houding en zin om te leren
- Je durft mensen aan te spreken en vindt het leuk om ze te overtuigen
- Je gaat voor resultaat
- Je spreekt goed Nederlands
- In principe ben je 16 jaar of ouder: jonger mag je volgens de wet maar beperkt werken
- Geen ervaring of cv nodig

Werktijden
In principe kun je elke dag werken, dus ook in het weekend, van 9.00 tot 15.00 uur. Avonddiensten zijn eventueel ook mogelijk. We kijken samen wat past.

Zo ziet je werkdag eruit
Je begint de dag met je team en hoort waar jullie naartoe gaan. Daarna ga je op locatie met mensen in gesprek. Aan het eind kijk je met je team terug: wat ging goed, wat kan beter en wat heb je verdiend? En natuurlijk een lekker drankje!

Solliciteren
De knop om te solliciteren opent onze vacaturepagina. Daar solliciteer je in 2 minuten. Wil je eerst iets vragen, dan kun je ons daar ook appen of bellen.

Je vult je naam, telefoonnummer, e-mailadres en woonplaats in en geeft aan hoeveel dagen per week je beschikbaar bent: 1 à 2 dagen, 3 à 4 dagen of fulltime. Een cv of motivatiebrief is niet nodig. Doe ook wat er op het laatste scherm staat: dan zijn je gegevens bij ons binnen en bellen we je binnen 24 uur, ook in het weekend. In dat eerste gesprek vertellen we hoe het werk eruitziet en wat je uurloon is, en kun je al je vragen stellen. Daarna maken we kennis en kijken we samen of het werk en het team bij je passen.

Over True Culture Marketing
True Culture Marketing is een marketingbureau uit Groningen. Met ons team van promotors gaan we in heel Noord-Nederland op pad voor verschillende opdrachtgevers. Iedereen is welkom: vrouw, man of x.

**apply_method**: Solliciteren op de website van het bedrijf (externe link). Kan dat bij een gratis vacature niet, vervang dan alles tussen de kopjes "Solliciteren" en "Over True Culture Marketing" door de andere alinea hieronder.
**solliciteren_via_linkedin**: Solliciteer direct via LinkedIn. Een cv of motivatiebrief is niet nodig. Geef aan hoeveel dagen per week je beschikbaar bent: 1 à 2 dagen, 3 à 4 dagen of fulltime. Zet je telefoonnummer erbij: we bellen je binnen 24 uur, ook in het weekend. In dat eerste gesprek vertellen we hoe het werk eruitziet en wat je uurloon is, en kun je al je vragen stellen. Daarna maken we kennis en kijken we samen of het werk en het team bij je passen.
**when_to_use_solliciteren_via_linkedin**: Alleen als mensen via LinkedIn zelf solliciteren. Stel dan bij LinkedIn in: een cv is niet verplicht, het telefoonnummer wel. Voeg ook de vraag toe: "Hoeveel dagen per week ben je beschikbaar?"
**link_path**: /werk/promotor-groningen?utm_source=linkedin&utm_medium=job&utm_content=li-job-promotor-groningen-2
**posting_notes**: Open vlak voor het plaatsen de link op een telefoon, zonder wifi: openen de vacature en het formulier? Zo niet, plaats de vacature dan nog niet en meld het. Vraagt LinkedIn naar de soort beloning, kies dan: in loondienst, vast uurloon plus provisie en bonus. Maak de kopjes vet en de opsommingen tot lijstjes. Stelt LinkedIn vaardigheden voor, kies dan alleen wat in de tekst staat, zoals communicatie en samenwerken, en haal "sales" en "verkoop" weg. Kijk na het plaatsen, en een dag later nog eens, of LinkedIn zelf een bedrag toont: laat dat weghalen of haal de vacature offline. Vraagt LinkedIn om welk product of welke dienst het gaat, leg dat dan eerst aan het bedrijf voor: het bedrijf noemt dat liever niet. Solliciteren mensen via LinkedIn zelf, dan telt de agent die sollicitaties uit de meldingen, met deze code. Plaats de tekst met de hand: een tekst die een koppeling zelf maakt, gaat eerst langs de criticus. Er kan één gratis vacature tegelijk openstaan. Een andere regio kan pas als daar een eigen, goedgekeurde tekst voor is.

---

# item: post:li-profiel-3
content_hash: 1dfb7c46b663c00bb7f40765daf8bce7
Kanaal: linkedin_page   Soort: profile

**name**: True Culture Marketing
**tagline**: Marketingbureau uit Groningen. Word promotor in heel Noord-Nederland: met je team op pad, als bijbaan of fulltime.
**about**

True Culture Marketing is een marketingbureau uit Groningen. We werken voor verschillende opdrachtgevers. Dat doen we met persoonlijk contact: onze promotors gaan in heel Noord-Nederland op verschillende locaties met mensen in gesprek.

Bij ons staat cultuur voorop. Een goed gesprek voer je alleen als je energie hebt, weet waar je over praat en je gesteund voelt door je team. Daarom investeren we in training en coaching.

Werken als promotor
- Je gaat met je team op pad naar verschillende locaties in Groningen, Friesland en Drenthe, bijvoorbeeld een winkelcentrum.
- Je spreekt mensen aan, maakt ze enthousiast voor een product of dienst van een van onze opdrachtgevers en helpt ze om klant te worden.
- Je bent in loondienst, met een vast uurloon. Dat krijg je ook op een dag waarop je niks verkoopt. Daarbovenop krijg je provisie, en die hangt af van je resultaat. Haal je je doel, dan krijg je een bonus.
- Je werkt fulltime of als bijbaan, ook naast je studie of een andere baan.
- Je hebt geen ervaring of cv nodig: je krijgt veel gratis training, vanaf je eerste dag.
- Je komt in een gezellig team, met bedrijfsuitjes, borrels en doorgroeimogelijkheden.
- Iedereen is welkom: vrouw, man of x.

Waar we voor staan
Eerlijk: geen mooie praatjes, wel duidelijke afspraken.
Samen: je staat er nooit alleen voor.
Groei: iedereen begint ergens, en je krijgt training en coaching.
Plezier: hard werken mag leuk zijn.

Meer weten of solliciteren
Je uurloon hangt af van je leeftijd. Bel of app ons op 06 42787443. Dan hoor je wat het voor jou is en op wat voor plekken je nog meer komt. Solliciteren kan ook via de knop bovenaan deze pagina. Dat duurt 2 minuten. Is je sollicitatie bij ons binnen, dan bellen we je binnen 24 uur.

**industry**: Marketingdiensten
**specialties**: ["Promotie op locatie","Promotieteams","Persoonlijk contact"]
**button**: Website bezoeken
**link_path**: /werk/promotor-noord-nederland?utm_source=linkedin&utm_medium=social&utm_content=li-profiel-3
**posting_notes**: Adres van de pagina: true-culture-marketing (is dat bezet: trueculturemarketing). Websiteveld: https://trueculture.nl. Telefoonnummer van de pagina: +31 6 42787443. Vestigingsplaats: Groningen. Aangepaste knop 'Website bezoeken': het volledige adres dat bij dit profiel staat, met de code erachter. Bedrijfsgrootte: 2-10 medewerkers. Het bedrijfstype kiest het bedrijf zelf. Logo: het beeldmerk op zwart. Omslag: een teamfoto zodra die er is, anders de gele woordmerkbanner. Vraag collega's om de pagina te volgen en de eerste posts te delen: een nieuwe pagina heeft nog geen bereik. Delen doe je met 'Opnieuw posten' zonder eigen tekst: dan blijft het de oorspronkelijke post, met de link in de eerste reactie. Schrijf je er zelf iets bij, zet de link dan ook in je eigen eerste reactie.

---

# item: post:li-post-09-start
content_hash: 8c4e8ac37b5cc2a5e6e645d7fecf9dc0
Kanaal: linkedin_page   Soort: organic_post

**text**

€300+ per dag als promotor.
Vast uurloon, met provisie erbovenop. Wat je verdient, hangt af van je resultaat: bij 4 nieuwe klanten op een dag is dat bijvoorbeeld €320.

We zijn een marketingbureau uit Groningen en zoeken zo'n 10 nieuwe collega's in Groningen, Friesland en Drenthe. Je gaat met je team op pad naar verschillende locaties, bijvoorbeeld een winkelcentrum. Je spreekt mensen aan, maakt ze enthousiast voor een product of dienst van een van onze opdrachtgevers en helpt ze om klant te worden.

Wat je krijgt:
→ Werk in loondienst, als bijbaan of fulltime
→ Je vaste uurloon, ook op een dag waarop je niks verkoopt
→ Een bonus als je je doel haalt
→ Veel gratis training, vanaf je eerste dag
→ Een gezellig team, met bedrijfsuitjes en borrels
→ Doorgroeimogelijkheden

Vind je het leuk om mensen te overtuigen en ga je voor resultaat? Dan maken we graag kennis. Ervaring heb je niet nodig. Iedereen is welkom: vrouw, man of x.

Je uurloon hangt af van je leeftijd. Bel of app ons op 06 42787443. Dan hoor je wat het voor jou is en op wat voor plekken je nog meer komt.

Liever meteen solliciteren? Dat duurt 2 minuten, zonder cv. Is je sollicitatie bij ons binnen, dan bellen we je binnen 24 uur. De links om te solliciteren en te appen staan in de eerste reactie.

#vacature #bijbaan #Groningen

**first_comment**

Bekijk de vacature en solliciteer in 2 minuten: [link]
Liever appen? https://wa.me/31642787443?text=Hoi%21%20Ik%20zag%20jullie%20post%20op%20LinkedIn%20en%20wil%20graag%20meer%20weten

**link_path**: /werk/promotor-noord-nederland?utm_source=linkedin&utm_medium=social&utm_content=li-post-09-start
**visual**: {"headline":"€300+ per dag","accent":"als promotor","sub":"Vast uurloon, met provisie erbovenop. Wat je op een dag verdient, hangt af van je resultaat. Met je team op pad en mensen enthousiast maken, in Groningen, Friesland en Drenthe.","footer":"Link in de eerste reactie","tag":"App of bel 06 42787443"}
**posting_notes**: De ongeveer 10 nieuwe collega's komen uit een antwoord van het bedrijf van 27 december 2026, voor de 30 dagen daarna. Plaats de post dus voor 26 januari 2027. Vraagt iemand hoe vaak je dat bedrag haalt, of twijfelt iemand of dit echt is? Antwoord dan met het vaste antwoord uit wa-antwoord-3. Open vlak voor het plaatsen de link uit de eerste reactie op een telefoon, zonder wifi: openen de vacature en het formulier? Zo niet, plaats de post dan nog niet en meld het. Zet de eerste reactie direct na het plaatsen onder de post en tik daarna zelf op allebei de links. Vul als alt-tekst van het beeld de tekst in die erop staat. Beantwoord appjes en gemiste oproepen dezelfde dag. Onder de post leest iedereen mee: antwoord kort en eerlijk, noem nooit een uurloon en vraag niemand naar zijn leeftijd. Schrijf bij een vraag over het uurloon: "Dat hangt af van je leeftijd. App of bel ons op 06 42787443, dan vertellen we wat het voor jou is." Vraagt iemand of het deur-aan-deur of verkoop is, antwoord dan meteen en eerlijk, met het vaste antwoord uit wa-antwoord-3. Schrijft iemand dat hij interesse heeft, antwoord dan meteen: "Leuk! App of bel ons op 06 42787443, of solliciteer via de link in de eerste reactie." Laat kritische reacties staan.

---

# item: post:li-post-10-werkdag
content_hash: dc30e89ea2d3b5f10fd5f9fb5564ccc0
Kanaal: linkedin_page   Soort: organic_post

**text**

Zo ziet je werkdag als promotor eruit.
Met je team op pad en mensen enthousiast maken. Bijbaan of fulltime, vast uurloon plus provisie.

1. Samen van start
Je begint de dag met je team. Je hoort waar jullie naartoe gaan en wat het plan is.

2. In gesprek
Op locatie, bijvoorbeeld in een winkelcentrum, spreek je mensen aan. Je maakt ze enthousiast voor een product of dienst van een van onze opdrachtgevers, beantwoordt vragen en helpt ze om klant te worden.

3. Samen afsluiten
Aan het eind van de dag kijk je met je team terug: wat ging goed, wat kan beter en wat heb je verdiend? En natuurlijk een lekker drankje!

Je werkt van 9.00 tot 15.00 uur, vanaf 1 à 2 dagen per week. In principe kan dat elke dag, ook in het weekend. Je vaste uurloon krijg je ook op een dag waarop je niks verkoopt. Je provisie hangt af van je resultaat. Haal je je doel, dan komt er een bonus bij.

Ervaring heb je niet nodig: je krijgt gratis training en onderweg tips van ervaren collega's. Iedereen is welkom: vrouw, man of x.

We zijn een marketingbureau uit Groningen en zoeken promotors in Groningen, Friesland en Drenthe.

Je uurloon hangt af van je leeftijd. Bel of app ons op 06 42787443. Dan hoor je wat het voor jou is en op wat voor plekken je nog meer komt.

Liever meteen solliciteren? Dat duurt 2 minuten, zonder cv. Is je sollicitatie bij ons binnen, dan bellen we je binnen 24 uur. De links om te solliciteren en te appen staan in de eerste reactie.

#vacature #bijbaan #NoordNederland

**first_comment**

Bekijk de vacature en solliciteer in 2 minuten: [link]
Liever appen? https://wa.me/31642787443?text=Hoi%21%20Ik%20zag%20jullie%20post%20op%20LinkedIn%20en%20wil%20graag%20meer%20weten

**link_path**: /werk/promotor-noord-nederland?utm_source=linkedin&utm_medium=social&utm_content=li-post-10-werkdag
**visual**: {"headline":"Een werkdag","accent":"als promotor","sub":"Met je team op pad, mensen enthousiast maken en samen afsluiten. In Groningen, Friesland en Drenthe. Vast uurloon, met provisie erbovenop.","footer":"Link in de eerste reactie","tag":"App of bel 06 42787443"}
**posting_notes**: Open vlak voor het plaatsen de link uit de eerste reactie op een telefoon, zonder wifi: openen de vacature en het formulier? Zo niet, plaats de post dan nog niet en meld het. Zet de eerste reactie direct na het plaatsen onder de post en tik daarna zelf op allebei de links. Vul als alt-tekst van het beeld de tekst in die erop staat. Beantwoord appjes en gemiste oproepen dezelfde dag. Onder de post leest iedereen mee: antwoord kort en eerlijk, noem nooit een uurloon en vraag niemand naar zijn leeftijd. Schrijf bij een vraag over het uurloon: "Dat hangt af van je leeftijd. App of bel ons op 06 42787443, dan vertellen we wat het voor jou is." Vraagt iemand of het deur-aan-deur of verkoop is, antwoord dan meteen en eerlijk, met het vaste antwoord uit wa-antwoord-3. Schrijft iemand dat hij interesse heeft, antwoord dan meteen: "Leuk! App of bel ons op 06 42787443, of solliciteer via de link in de eerste reactie." Laat kritische reacties staan.

---

# item: post:li-post-11-overtuigen
content_hash: bcfc67e5b6d104dfed81d3c04a8011a8
Kanaal: linkedin_page   Soort: organic_post

**text**

Hoe maak je iemand enthousiast die nog twijfelt?
Dat leer je bij ons als promotor. Ervaring heb je niet nodig.

Je gaat met je team op pad naar verschillende locaties, bijvoorbeeld een winkelcentrum. Je spreekt mensen aan, vertelt over een product of dienst van een van onze opdrachtgevers en helpt ze om klant te worden.

Zo word je er goed in:
→ Gratis training: hoe je een goed gesprek voert, mensen enthousiast maakt en ze overtuigt
→ Coaching en tips van ervaren collega's
→ Een team dat je scherp en gemotiveerd houdt

Wat je zelf meeneemt: energie, een open houding en zin om te leren.

Je bent in loondienst, met een vast uurloon. Dat krijg je ook op een dag waarop je niks verkoopt. Daarbovenop krijg je provisie, en die hangt af van je resultaat.

We zijn een marketingbureau uit Groningen en zoeken promotors in Groningen, Friesland en Drenthe, als bijbaan of fulltime. Iedereen is welkom: vrouw, man of x.

Je uurloon hangt af van je leeftijd. Bel of app ons op 06 42787443. Dan hoor je wat het voor jou is en op wat voor plekken je nog meer komt.

Liever meteen solliciteren? Dat duurt 2 minuten, zonder cv. Is je sollicitatie bij ons binnen, dan bellen we je binnen 24 uur. De links om te solliciteren en te appen staan in de eerste reactie.

#vacature #bijbaan #Friesland

**first_comment**

Bekijk de vacature en solliciteer in 2 minuten: [link]
Liever appen? https://wa.me/31642787443?text=Hoi%21%20Ik%20zag%20jullie%20post%20op%20LinkedIn%20en%20wil%20graag%20meer%20weten

**link_path**: /werk/promotor-noord-nederland?utm_source=linkedin&utm_medium=social&utm_content=li-post-11-overtuigen
**visual**: {"headline":"Overtuigen","accent":"kun je leren","sub":"Word promotor in Groningen, Friesland of Drenthe. Met gratis training en coaching, een vast uurloon en provisie erbovenop.","footer":"Link in de eerste reactie","tag":"App of bel 06 42787443"}
**posting_notes**: Open vlak voor het plaatsen de link uit de eerste reactie op een telefoon, zonder wifi: openen de vacature en het formulier? Zo niet, plaats de post dan nog niet en meld het. Zet de eerste reactie direct na het plaatsen onder de post en tik daarna zelf op allebei de links. Vul als alt-tekst van het beeld de tekst in die erop staat. Beantwoord appjes en gemiste oproepen dezelfde dag. Onder de post leest iedereen mee: antwoord kort en eerlijk, noem nooit een uurloon en vraag niemand naar zijn leeftijd. Schrijf bij een vraag over het uurloon: "Dat hangt af van je leeftijd. App of bel ons op 06 42787443, dan vertellen we wat het voor jou is." Vraagt iemand of het deur-aan-deur of verkoop is, antwoord dan meteen en eerlijk, met het vaste antwoord uit wa-antwoord-3. Schrijft iemand dat hij interesse heeft, antwoord dan meteen: "Leuk! App of bel ons op 06 42787443, of solliciteer via de link in de eerste reactie." Laat kritische reacties staan.

---

# item: post:li-post-12-bijbaan
content_hash: f1d85ede12ab9119c1e3deb002026eb0
Kanaal: linkedin_page   Soort: organic_post

**text**

Een bijbaan naast je studie of je andere baan? Word promotor.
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

We zijn een marketingbureau uit Groningen en zoeken promotors in Groningen, Friesland en Drenthe. Iedereen is welkom: vrouw, man of x.

Je uurloon hangt af van je leeftijd. Bel of app ons op 06 42787443. Dan hoor je wat het voor jou is en op wat voor plekken je nog meer komt.

Liever meteen solliciteren? Dat duurt 2 minuten, zonder cv. Is je sollicitatie bij ons binnen, dan bellen we je binnen 24 uur. De links om te solliciteren en te appen staan in de eerste reactie.

#bijbaan #vacature #Drenthe

**first_comment**

Bekijk de vacature en solliciteer in 2 minuten: [link]
Liever appen? https://wa.me/31642787443?text=Hoi%21%20Ik%20zag%20jullie%20post%20op%20LinkedIn%20en%20wil%20graag%20meer%20weten

**link_path**: /werk/promotor-noord-nederland?utm_source=linkedin&utm_medium=social&utm_content=li-post-12-bijbaan
**visual**: {"headline":"Bijbaan naast","accent":"studie of baan?","sub":"Als promotor ga je met je team op pad en maak je mensen enthousiast. Vanaf 1 à 2 dagen per week, met een vast uurloon en provisie. In Groningen, Friesland en Drenthe.","footer":"Link in de eerste reactie","tag":"App of bel 06 42787443"}
**posting_notes**: Open vlak voor het plaatsen de link uit de eerste reactie op een telefoon, zonder wifi: openen de vacature en het formulier? Zo niet, plaats de post dan nog niet en meld het. Zet de eerste reactie direct na het plaatsen onder de post en tik daarna zelf op allebei de links. Vul als alt-tekst van het beeld de tekst in die erop staat. Beantwoord appjes en gemiste oproepen dezelfde dag. Onder de post leest iedereen mee: antwoord kort en eerlijk, noem nooit een uurloon en vraag niemand naar zijn leeftijd. Schrijf bij een vraag over het uurloon: "Dat hangt af van je leeftijd. App of bel ons op 06 42787443, dan vertellen we wat het voor jou is." Vraagt iemand of het deur-aan-deur of verkoop is, antwoord dan meteen en eerlijk, met het vaste antwoord uit wa-antwoord-3. Schrijft iemand dat hij interesse heeft, antwoord dan meteen: "Leuk! App of bel ons op 06 42787443, of solliciteer via de link in de eerste reactie." Laat kritische reacties staan.

---

# item: post:li-bericht-3
content_hash: 7b6801ad0d0d71b6cd4a0cd16b91af19
Kanaal: linkedin_personal   Soort: message_template

**type**: message
**text**

Hoi [voornaam], dank voor het accepteren!

Ik ben van True Culture, een marketingbureau uit Groningen. We zoeken promotors in Noord-Nederland. Je gaat met je team op pad naar verschillende locaties, bijvoorbeeld een winkelcentrum. Je spreekt mensen aan, maakt ze enthousiast voor een product of dienst van een van onze opdrachtgevers en helpt ze om klant te worden.

Je bent in loondienst, met een vast uurloon. Dat krijg je ook op een dag waarop je niks verkoopt. Daarbovenop krijg je provisie, en die hangt af van je resultaat. Het kan als bijbaan of fulltime, en ervaring heb je niet nodig: je krijgt gratis training.

Solliciteren kan zonder cv. Hier staat de vacature: [link]

Wil je eerst iets weten, bijvoorbeeld wat je uurloon is of op wat voor plekken je nog meer komt? Vraag het gerust hier. Appen of bellen kan ook: 06 42787443

**opening_als_iemand_zelf_vroeg**: Hoi [voornaam], leuk dat je meer wilt weten!
**link_path**: /werk/promotor-noord-nederland?utm_source=linkedin&utm_medium=bericht&utm_content=li-bericht-3
**when_to_use**: Een collega verstuurt dit zelf, vanaf het eigen profiel. Nadat iemand de uitnodiging heeft geaccepteerd. Vroeg iemand zelf om informatie, gebruik dan de andere openingszin. Daarna alleen nog antwoorden op vragen, niet blijven aandringen.
**posting_notes**: Open vlak voor het versturen https://werk.trueculture.nl/werk op je telefoon, zonder wifi, en tik door tot het formulier. Opent er iets niet, verstuur dan niets en meld het. Open niet de link uit het bericht: dan tel je zelf mee in de cijfers van dit bericht. Vraagt iemand op wat voor plekken je werkt of wat het uurloon is, antwoord dan eerlijk en meteen; de vaste antwoorden staan in wa-antwoord-3. Heb je de lijst met het uurloon per leeftijd niet, vraag dan niet naar een leeftijd en stuur het antwoord op "Wat verdien ik?" dat bij wa-doorsturen-2 staat.

---

# item: post:wa-status-2
content_hash: 5e5f67f65c11faafea9bd2ca20337cbe
Kanaal: whatsapp   Soort: organic_post   Hoort bij pagina: /werk/promotor-noord-nederland

**type**: status
**text**

We zoeken promotors in Groningen, Friesland en Drenthe. App me gerust, of kijk hier: [link]

Je gaat met een gezellig team op pad naar verschillende locaties, spreekt mensen aan, maakt ze enthousiast en helpt ze om klant te worden. Je krijgt een vast uurloon, met provisie erbovenop. Het kan als bijbaan of fulltime, en ervaring heb je niet nodig: je krijgt gratis training. Iedereen is welkom: vrouw, man of x. Iets voor jou, of voor iemand die je kent?

**visual**: {"format":"story","headline":"€300+ per dag","accent":"als promotor","sub":"Vast uurloon, met provisie erbovenop. Wat je op een dag verdient, hangt af van je resultaat.","points":["Met een gezellig team op pad in Groningen, Friesland en Drenthe","Mensen aanspreken, enthousiast maken en helpen om klant te worden","Bijbaan of fulltime, gratis training","Iedereen is welkom: vrouw, man of x"],"footer":"Stuur me een bericht of kijk op","tag":"werk.trueculture.nl"}
**link_path**: /werk/promotor-noord-nederland?utm_source=whatsapp&utm_medium=status&utm_content=wa-status-2
**links**: {"WhatsApp-status":"/werk/promotor-noord-nederland?utm_source=whatsapp&utm_medium=status&utm_content=wa-status-2","Instagram-story, voor de linksticker":"/werk/promotor-noord-nederland?utm_source=instagram&utm_medium=story&utm_content=wa-status-2"}
**when_to_use**: Voor collega's die de vacature in hun eigen WhatsApp-status of Instagram-story willen delen. Delen is vrijwillig. WhatsApp: het beeld met de tekst als bijschrift. Instagram: alleen het beeld, met de Instagram-link in een linksticker op de plek van het adres onderaan.
**posting_notes**: Bekijk de status na het plaatsen zelf even: opent de link? Krijg je een reactie, antwoord dan eerlijk. Vraagt iemand wat voor werk het is, wat het verdient of voor wie je werkt, stuur dan het antwoord dat bij wa-doorsturen-2 staat. Voor andere vragen gebruik je de vaste antwoorden uit wa-antwoord-3. Vraag niet naar iemands leeftijd en beloof geen telefoontje. Wil iemand verder, stuur dan de link of laat diegene zelf appen of bellen naar 06 42787443. Geef een naam of nummer alleen door aan het team als diegene dat goedvindt. Deel hooguit eens in de twee weken iets over de vacature.

---

# item: post:wa-bijbaan-1
content_hash: b8297bc294ffccb36b5bc98de533b70d
Kanaal: whatsapp   Soort: organic_post   Hoort bij pagina: /werk/promotor-noord-nederland

**type**: status
**text**

Een bijbaan naast je studie of je andere baan? Bij True Culture zoeken we promotors, vanaf 1 à 2 dagen per week. App me gerust, of kijk hier: [link]

Je gaat met een gezellig team op pad naar verschillende locaties in Groningen, Friesland en Drenthe. Je spreekt mensen aan, maakt ze enthousiast en helpt ze om klant te worden. Werken kan in principe elke dag van 9.00 tot 15.00 uur, dus ook in het weekend, en eventueel 's avonds. Je krijgt een vast uurloon, met provisie erbovenop: wat je verdient, hangt af van je resultaat. Een cv of ervaring heb je niet nodig. Iedereen is welkom: vrouw, man of x. Iets voor jou, of voor iemand die je kent?

**visual**: {"format":"story","headline":"Bijbaan naast","accent":"studie of baan?","sub":"Word promotor. Je krijgt een vast uurloon, met provisie erbovenop.","points":["Vanaf 1 à 2 dagen per week, van 9.00 tot 15.00 uur, ook in het weekend","Met een gezellig team op pad in Groningen, Friesland en Drenthe","Mensen aanspreken, enthousiast maken en helpen om klant te worden","Geen ervaring nodig, iedereen is welkom: vrouw, man of x"],"footer":"Stuur me een bericht of kijk op","tag":"werk.trueculture.nl"}
**link_path**: /werk/promotor-noord-nederland?utm_source=whatsapp&utm_medium=status&utm_content=wa-bijbaan-1
**links**: {"WhatsApp-status":"/werk/promotor-noord-nederland?utm_source=whatsapp&utm_medium=status&utm_content=wa-bijbaan-1","Instagram-story, voor de linksticker":"/werk/promotor-noord-nederland?utm_source=instagram&utm_medium=story&utm_content=wa-bijbaan-1"}
**when_to_use**: Voor collega's die de vacature in hun eigen WhatsApp-status of Instagram-story willen delen. Delen is vrijwillig. WhatsApp: het beeld met de tekst als bijschrift. Instagram: alleen het beeld, met de Instagram-link in een linksticker op de plek van het adres onderaan.
**posting_notes**: Bekijk de status na het plaatsen zelf even: opent de link? Krijg je een reactie, antwoord dan eerlijk. Vraagt iemand wat voor werk het is, wat het verdient of voor wie je werkt, stuur dan het antwoord dat bij wa-doorsturen-2 staat. Voor andere vragen gebruik je de vaste antwoorden uit wa-antwoord-3. Vraag niet naar iemands leeftijd en beloof geen telefoontje. Wil iemand verder, stuur dan de link of laat diegene zelf appen of bellen naar 06 42787443. Geef een naam of nummer alleen door aan het team als diegene dat goedvindt. Deel hooguit eens in de twee weken iets over de vacature.

---

# item: post:wa-werkdag-1
content_hash: b2ab0a3c972fe37f2793821a15b3499d
Kanaal: whatsapp   Soort: organic_post   Hoort bij pagina: /werk/promotor-noord-nederland

**type**: status
**text**

Benieuwd hoe een werkdag als promotor eruitziet? Bij True Culture zoeken we nieuwe collega's. App me gerust, of kijk hier: [link]

Je begint de dag met je team. Op locatie spreek je mensen aan, maak je ze enthousiast en help je ze om klant te worden. Aan het eind kijken jullie samen terug, met een lekker drankje.

Je krijgt een vast uurloon, met provisie erbovenop: wat je verdient, hangt af van je resultaat. Het kan als bijbaan of fulltime, in Groningen, Friesland en Drenthe. Ervaring heb je niet nodig: je krijgt gratis training. Iedereen is welkom: vrouw, man of x. Iets voor jou, of voor iemand die je kent?

**visual**: {"format":"story","headline":"Een werkdag","accent":"als promotor","sub":"In Groningen, Friesland en Drenthe. Bijbaan of fulltime, met een vast uurloon en provisie erbovenop.","points":["Samen van start met je team","In gesprek: je spreekt mensen aan, maakt ze enthousiast en helpt ze om klant te worden","Samen afsluiten met een lekker drankje","Geen ervaring nodig, iedereen is welkom: vrouw, man of x"],"footer":"Stuur me een bericht of kijk op","tag":"werk.trueculture.nl"}
**link_path**: /werk/promotor-noord-nederland?utm_source=whatsapp&utm_medium=status&utm_content=wa-werkdag-1
**links**: {"WhatsApp-status":"/werk/promotor-noord-nederland?utm_source=whatsapp&utm_medium=status&utm_content=wa-werkdag-1","Instagram-story, voor de linksticker":"/werk/promotor-noord-nederland?utm_source=instagram&utm_medium=story&utm_content=wa-werkdag-1"}
**when_to_use**: Voor collega's die de vacature in hun eigen WhatsApp-status of Instagram-story willen delen. Delen is vrijwillig. WhatsApp: het beeld met de tekst als bijschrift. Instagram: alleen het beeld, met de Instagram-link in een linksticker op de plek van het adres onderaan.
**posting_notes**: Bekijk de status na het plaatsen zelf even: opent de link? Krijg je een reactie, antwoord dan eerlijk. Vraagt iemand wat voor werk het is, wat het verdient of voor wie je werkt, stuur dan het antwoord dat bij wa-doorsturen-2 staat. Voor andere vragen gebruik je de vaste antwoorden uit wa-antwoord-3. Vraag niet naar iemands leeftijd en beloof geen telefoontje. Wil iemand verder, stuur dan de link of laat diegene zelf appen of bellen naar 06 42787443. Geef een naam of nummer alleen door aan het team als diegene dat goedvindt. Deel hooguit eens in de twee weken iets over de vacature.

---

# item: post:fb-groep-2
content_hash: 2d777e5fc3597c93d97434ca1ab0f480
Kanaal: facebook   Soort: organic_post   Hoort bij pagina: /werk/promotor-noord-nederland

**type**: group
**text**

Zoek je een bijbaan of fulltime werk in Groningen, Friesland of Drenthe? Ons team zoekt promotors: je maakt mensen enthousiast en helpt ze om klant te worden.

Ik werk bij True Culture, een marketingbureau uit Groningen. We gaan met een team op pad naar verschillende locaties, bijvoorbeeld een winkelcentrum. Daar spreek je mensen aan en vertel je over het aanbod van een van onze opdrachtgevers. Hoe je iemand overtuigt die nog twijfelt, leer je in een gratis training.

Je bent in loondienst en krijgt een vast uurloon, ook op een dag waarop je niks verkoopt. Daarbovenop krijg je provisie. Wat je verdient, hangt af van je resultaat: bij 4 nieuwe klanten op een dag is dat bijvoorbeeld €320.

Je werkt van 9.00 tot 15.00 uur, vanaf 1 à 2 dagen per week, ook naast je studie of een andere baan. In principe kan het elke dag, ook in het weekend, en eventueel 's avonds. Ervaring of een cv heb je niet nodig. We hebben een gezellig team, met bedrijfsuitjes en borrels. Iedereen is welkom: vrouw, man of x.

Je uurloon hangt af van je leeftijd. App of bel 06 42787443. Dan hoor je wat het voor jou is en op wat voor plekken je nog meer komt.

Bekijk de vacature en solliciteer in 2 minuten: [link]

**visual**: {"headline":"Bijbaan of","accent":"fulltime werk?","sub":"Als promotor maak je mensen enthousiast, in Groningen, Friesland en Drenthe. Je krijgt een vast uurloon, met provisie erbovenop.","footer":"App of bel 06 42787443","tag":"Geen ervaring of cv nodig"}
**link_path**: /werk/promotor-noord-nederland?utm_source=facebook&utm_medium=groep&utm_content=fb-groep-2
**when_to_use**: Voor collega's die al in een Facebook-groep over werk of hun eigen plaats zitten. Plaatsen is vrijwillig. Lees eerst de groepsregels: mag een vacature met provisie, en op welke dag? Twijfel je, vraag de beheerder. Eén keer per groep, ook als er meer collega's in zitten, en hooguit een paar per dag.
**posting_notes**

Mag een vacature voor verkoop niet in de groep, of moet er een uurloon bij staan? Plaats de post daar dan niet. Vraagt de beheerder of het deur-aan-deur is, zeg dan eerlijk dat jullie vooral op locatie werken en dat deur-aan-deur een keer kan voorkomen. Open de link eerst zelf op je telefoon, zonder wifi: openen de vacature en het formulier? Plaats dan het beeld en de tekst samen, onder je eigen naam. Is True Culture jouw bedrijf, schrijf dan "True Culture is mijn bedrijf" in plaats van "Ik werk bij True Culture".

Onder de post leest iedereen mee: antwoord kort en eerlijk, noem nooit een uurloon of wat je zelf verdient, en vraag niemand naar zijn leeftijd. Schrijf bij een vraag over het uurloon: "Dat hangt af van je leeftijd. App of bel ons op 06 42787443, dan vertellen we wat het voor jou is." Vraagt iemand wat jij verdient, schrijf dan: "Dat zet ik liever niet online. Je krijgt een vast uurloon, en de provisie die erbij komt, hangt af van je resultaat." Vraagt iemand hoe vaak je €300+ haalt, op wat voor plekken we werken, of het deur-aan-deur is of verkoop, of vanaf welke leeftijd het kan? Antwoord dan meteen, met het vaste antwoord uit wa-antwoord-3. Vraagt iemand voor welk bedrijf of product het is, gebruik dan het antwoord op "Voor wie werk ik?" dat bij wa-doorsturen-2 staat. Laat kritische reacties staan: antwoord één keer en ga niet in discussie.

Stuur mensen die reageren geen bericht uit jezelf: vraag of ze willen appen of bellen. Stuurt iemand jou een privébericht, noem dan ook daar geen uurloon, vraag niet naar een leeftijd en beloof geen telefoontje. Wil diegene meer weten, stuur dan de link uit je post. Vraagt diegene wat voor werk het is, wat het verdient of voor wie je werkt, stuur dan het antwoord dat bij wa-doorsturen-2 staat. Voor andere vragen gebruik je de vaste antwoorden uit wa-antwoord-3. Laat diegene daarna zelf appen, bellen of solliciteren. Geef een naam of nummer alleen door als diegene dat goedvindt.

Haalt een beheerder de post weg, plaats hem dan niet opnieuw. Is de vacature gesloten, haal je post dan weg. Zet in de wekelijkse mail "Vragen van kandidaten" in welke groepen de post staat en sinds welke dag: alle groepen delen één code. Wie de telefoon of WhatsApp beantwoordt, vraagt waar iemand ons zag.


---

# item: post:poster-2
content_hash: 06ad798f483e49a310226aa0c1a4144a
Kanaal: other   Soort: organic_post   Hoort bij pagina: /werk/promotor-noord-nederland

**type**: poster
**text**: Poster op A4 met een QR-code. De tekst die erop staat, staat hieronder bij visual.
**visual**: {"format":"poster","headline":"€300+ per dag","accent":"als promotor","sub":"Je krijgt een vast uurloon, met provisie erbovenop. Wat je op een dag verdient, hangt af van je resultaat.","points":["Met je team op pad naar verschillende locaties","Je spreekt mensen aan, maakt ze enthousiast en helpt ze om klant te worden","Bijbaan of fulltime, in Groningen, Friesland en Drenthe","Geen ervaring of cv nodig, gratis training","Iedereen is welkom: vrouw, man of x"],"footer":"Scan en bekijk de vacature","contact":["Vragen? App of bel ons:","*06 42787443*","*werk.trueculture.nl*"]}
**link_path**: /werk/promotor-noord-nederland?utm_source=poster&utm_medium=print&utm_content=poster-2
**when_to_use**: Printen op A4 (100%, in kleur) en ophangen waar het mag. Vraag altijd eerst toestemming, bijvoorbeeld bij een sportclub, supermarkt, bibliotheek, buurthuis of opleiding.
**posting_notes**: De QR-code opent de vacature voor heel Noord-Nederland. Scan hem na het printen één keer met je telefoon om te zien of hij werkt. Mail naar info@trueculture.nl waar en wanneer je de poster ophangt, en haal hem weg als de vacature sluit of als de afgesproken tijd om is. Alleen wie scant, telt mee als bron "poster". Wie de telefoon of WhatsApp beantwoordt, vraagt daarom waar iemand de vacature zag.
