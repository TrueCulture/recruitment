# Beoordelingspakket

Elk onderdeel heeft een naam (`item`) en een `content_hash`. Neem beide letterlijk over in je oordeel.
De vacaturepagina's staan hier met Groningen ingevuld; op de site wordt de regio per pagina ingevuld:
Groningen, Friesland, Drenthe, of Noord-Nederland (de pagina waar alle posts en berichten naar verwijzen).

Experiment: De grote knop: het formulier (A) tegenover een appje (B)
Hypothese: Als de grote gele knop een appje start in plaats van het formulier te openen, nemen meer bezoekers contact op (formulier, appen of bellen), omdat een appje minder moeite kost dan een formulier. De gele knop in de bovenbalk en de tekst bij de knoppen gaan mee. Het formulier en bellen staan er steeds direct onder.
Maat: aandeel bezoekers dat contact zoekt: klikt op een sollicitatieknop, op appen of op bellen (alle drie tellen even zwaar).

## Overzichtspagina /werk (geen eigen item; meld problemen bij de vacaturepagina's)
Titel in Google: Vacatures promotor in Groningen, Friesland en Drenthe
Omschrijving in Google: Bijbaan of fulltime als promotor in Noord-Nederland, met een vast uurloon plus provisie. Kies je regio en solliciteer in 2 minuten, zonder cv.
[boven de kop] Vacatures in Noord-Nederland
[kop] €300+ per dag *als promotor*
[intro] *Je krijgt een vast uurloon, met provisie erbovenop. Wat je op een dag verdient, hangt af van je resultaat.* Met je team ga je op pad naar verschillende locaties in Noord-Nederland. Je voert gesprekken en helpt mensen om klant te worden.
[link onder de intro, naar het blok onderaan] Maakt de regio je niet uit? Solliciteer direct
[daaronder] een tegel per regio: de naam (Groningen, Friesland, Drenthe) met daaronder de tekst van de tegel; de hele tegel is de link
[blok onder de tegels] Solliciteer direct Dat duurt 2 minuten. Geef aan waar je woont en hoeveel dagen per week je beschikbaar bent, dan kijken we samen wat past. Liever eerst een vraag stellen? App of bel ons.
[knop] Solliciteer in 2 minuten   [direct onder de knop] Geen cv nodig. We bellen je binnen 24 uur.   [daaronder twee even grote knoppen] App ons | Bel ons   [rechtsboven] dezelfde twee, op een telefoon als rond pictogram

## Voettekst op elke pagina (geen eigen item; meld problemen bij de vacaturepagina's)
[kolom 1] True Culture Marketing: Marketingbureau uit Groningen. Met ons team van promotors gaan we op pad in heel Noord-Nederland.
[kolom 3] Alle vacatures / Website van True Culture / Privacyverklaring
We meten hoe deze pagina's worden gebruikt, zodat we ze kunnen verbeteren: welke pagina je bekijkt, hoe ver je leest, op welke knoppen en vragen je klikt, of je een telefoon of computer gebruikt en via welke link je kwam. Je ziet één van de versies van een pagina die we met elkaar vergelijken. Daarvoor plaatsen we twee cookies: één met een willekeurig nummer (90 dagen) en één die onthoudt via welke link je kwam (tot je de browser sluit). In die meting staat geen naam, e-mailadres of IP-adres, en er zijn geen advertentie- of volgcookies van andere partijen. Vraagt je browser om niet gevolgd te worden, dan meten we niets en plaatsen we geen cookies. Je kunt de meting ook zelf uitzetten met de link hieronder: dan onthouden we alleen die keuze, in één cookie (1 jaar). We bewaren deze metingen 12 maanden. Solliciteer je, dan geven we aan het sollicitatieformulier door via welke pagina, versie en link je kwam. Op deze pagina's vul je geen gegevens in: dat doe je pas op het sollicitatieformulier van True Culture. App of bel je ons, dan zien we je telefoonnummer. Vragen over deze meting? Mail of app ons.

## Vaste teksten van de site (staan in site/lib/render.js, niet in de hash; meld problemen bij de vacaturepagina's)
[bovenbalk] gele knop: bij "form" "Solliciteer", bij "app" "App ons"   [kruimelpad] Vacatures / functie / regio
[regel boven "Goed om te weten"] Veelgestelde vragen
[eerste scherm, volgorde op een telefoon] de grote gele knop, direct daaronder de regel die erbij hoort, daaronder twee even grote knoppen voor de andere twee manieren om contact op te nemen
[lead_contact] welke knop de grote gele is: "form" = het sollicitatieformulier (daaronder appen en bellen), "app" = WhatsApp (daaronder "Solliciteer" en bellen). Zo ook halverwege de pagina, in het slotblok en in de plakbalk
[plakbalk onderaan op een telefoon] bij "form": knop "Solliciteer" en twee ronde pictogrammen, WhatsApp (voorgelezen als "App ons via WhatsApp") en telefoon ("Bel ons: +31 6 42787443"). Bij "app": knop "App ons", knop "Solliciteer" en het pictogram van de telefoon
[vooringevuld WhatsApp-bericht] Hoi! Ik zag de vacature {functie} in {stad} en wil graag meer weten. / Hoi! Ik zag jullie vacatures en wil graag meer weten.
[pagina bestaat niet] Deze pagina bestaat niet. De vacature die je zoekt is er niet (meer). Bekijk de vacatures die nu openstaan.
[geen vacatures] Er staan op dit moment geen vacatures open. Kijk binnenkort nog eens.

---

# item: post:li-bericht-2
content_hash: 490b3cf553117fdef194a43d049b7e63
Kanaal: linkedin_personal   Soort: message_template

**type**: message
**text**

Hoi [voornaam], dank voor het accepteren!

True Culture is een marketingbureau uit Groningen. Als promotor ga je met je team op pad naar verschillende locaties in Noord-Nederland. Daar spreek je mensen aan en vertel je over een product of dienst van een van onze opdrachtgevers. Heeft iemand interesse, dan help je diegene om klant te worden. Niet iedereen zegt ja, en dat hoort erbij.

Je bent in loondienst: een vast uurloon, met provisie erbovenop. Hoeveel provisie je krijgt, hangt af van je resultaat. Het kan als bijbaan of fulltime, en ervaring heb je niet nodig: je krijgt gratis training.

Solliciteren kan zonder cv. Hier staat de vacature: [link]

Wil je eerst iets weten, bijvoorbeeld op wat voor plekken je werkt of wat je uurloon is? Vraag het gerust hier. Appen of bellen kan ook: 06 42787443

**opening_als_iemand_zelf_vroeg**: Hoi [voornaam], leuk dat je meer wilt weten!
**link_path**: /werk/promotor-noord-nederland?utm_source=linkedin&utm_medium=bericht&utm_content=li-bericht-2
**when_to_use**: Een collega verstuurt dit zelf, vanaf het eigen profiel. Nadat iemand de uitnodiging heeft geaccepteerd. Vroeg iemand zelf om informatie, gebruik dan de andere openingszin. Daarna alleen nog antwoorden op vragen, niet blijven aandringen.
**posting_notes**: Open vlak voor het versturen https://werk.trueculture.nl/werk op je telefoon, zonder wifi, en tik door tot het formulier. Opent er iets niet, verstuur dan niets en meld het. Open niet de link uit het bericht: dan tel je zelf mee in de cijfers van dit bericht. Vraagt iemand op wat voor plekken je werkt of wat het uurloon is, antwoord dan eerlijk en meteen; de vaste antwoorden staan in wa-antwoord-2.

---

# item: post:wa-antwoord-2
content_hash: 7b8369ea35c558b7675e7aa3d9094359
Kanaal: whatsapp   Soort: message_template

**type**: message
**text**

Hoi! [naam] van True Culture hier. Leuk dat je appt!

[antwoord op de vraag: zie de vaste antwoorden]

Zal ik je even bellen? Dan vertel ik je alles over het werk. Wanneer komt het uit?

Liever meteen solliciteren? App me dan je naam, je woonplaats en hoeveel dagen per week je beschikbaar bent. Een cv is niet nodig.

**answers**: {"Ik wil graag meer weten":"Kort wat het werk is: je gaat met je team op pad naar verschillende locaties. Je spreekt mensen aan en vertelt over een product of dienst van een van onze opdrachtgevers. Heeft iemand interesse, dan help je diegene om klant te worden. Niet iedereen zegt ja, en dat is normaal.\n\nJe bent in loondienst, met een vast uurloon. Daarbovenop krijg je provisie, en die hangt af van je resultaat. Ervaring heb je niet nodig: je krijgt gratis training.\n\nOp wat voor plekken je werkt en wat je uurloon is, vertel ik je graag: hier of aan de telefoon.","Wat verdien ik?":"Je krijgt een vast uurloon in loondienst, ook op een dag waarop niemand ja zegt. Daarbovenop krijg je provisie: extra geld dat afhangt van hoeveel mensen er via jou klant worden. Op een dag kun je €300+ verdienen. Wat je verdient, hangt af van je resultaat: bij 4 nieuwe klanten op een dag is dat €320. Haal je je doel, dan krijg je ook een bonus. Wat realistisch is voor jou, rekenen we samen uit als ik je bel.\n\nJe uurloon hangt af van je leeftijd: hoe oud ben je? Dan zeg ik je meteen wat het is. [Houd de lijst met het uurloon per leeftijd bij de hand, en zeg erbij of het bruto is. Staat de leeftijd al in het bericht, noem dan direct het uurloon. Haal de vraag naar de leeftijd dan weg. Zegt iemand zijn leeftijd liever niet, noem dan de bedragen per leeftijd. Is iemand jonger dan 18, maak dan nog geen afspraak: app 'Ik zoek uit wat er voor jou kan en laat het je vandaag weten' en vraag het na in het team. Voor wie 18 of ouder is, telt de leeftijd verder nooit mee.]","Wat doe ik precies?":"Je gaat met je team op pad en spreekt mensen aan. Je maakt een praatje, vertelt over een product of dienst van een van onze opdrachtgevers en beantwoordt vragen. Heeft iemand interesse, dan help je diegene om klant te worden. Niet iedereen zegt ja, en dat is normaal. Op wat voor plekken dat is, vertel ik je graag: hier of aan de telefoon.","Waar werk ik?":"Op verschillende locaties in Groningen, Friesland en Drenthe: in woonwijken, in winkelstraten en op evenementen. Je gaat altijd met je team. We zitten zelf in Groningen. [Zeg ook waar het team in die regio verzamelt.]","Is dit deur-aan-deur?":"Ja, dat hoort erbij. We gaan in woonwijken langs de deuren, en we staan ook in winkelstraten en op evenementen. Je gaat altijd met je team op pad, krijgt eerst een training en hebt een vast uurloon.","Is dit verkoop?":"Ja, dat hoort erbij. Je vertelt over een product of dienst van een van onze opdrachtgevers. Heeft iemand interesse, dan help je diegene om klant te worden. Je vaste uurloon krijg je ook op een dag waarop niemand ja zegt. Daarbovenop krijg je provisie: extra geld dat afhangt van je resultaat.","Heb ik ervaring nodig?":"Nee. Je krijgt gratis training over gesprekken voeren en over het project waar je aan werkt, en je gaat altijd met je team op pad.","Kan het als bijbaan?":"Ja, ook naast je studie of een andere baan. Je kunt 1 à 2 dagen per week werken, 3 à 4 dagen of fulltime. We kijken samen wat past. [Is iemand jonger dan 18, stuur dit antwoord dan niet en maak nog geen afspraak: app 'Ik zoek uit wat er voor jou kan en laat het je vandaag weten' en vraag het na in het team. Dat geldt bij elke vraag.]","Moet ik goed Nederlands spreken?":"Ja, dat vragen we wel. Je voert gesprekken met mensen en geeft ze uitleg.","Voor wie werk ik?":"We werken voor verschillende opdrachtgevers, met verschillende producten en diensten. Welke projecten er nu lopen, vertel ik je graag als ik je bel.","Een andere vraag":"[Bijvoorbeeld over werktijden, reiskosten, het contract, of je tijdens de training betaald krijgt of wanneer het loon komt: beantwoord hem zelf, kort en eerlijk. Weet je het niet zeker, zeg dat dan, vraag het na in het team en kom er dezelfde dag op terug. Vraagt iemand vanaf welke leeftijd het kan, noem dan geen grens: vraag het eerst na.]"}
**bericht_na_doorgestuurde_sollicitatie**: Hoi [voornaam], [naam] van True Culture hier. Je sollicitatie is binnen, leuk! Ik bel je binnen 24 uur. Wanneer komt het uit?
**when_to_use_bericht_na_doorgestuurde_sollicitatie**: Als iemand via WhatsApp solliciteert. Dat kan op twee manieren. Iemand stuurt zijn sollicitatie door: zo'n appje begint met 'Hoi! Ik wil graag solliciteren.' en noemt naam, telefoonnummer en woonplaats. Of iemand appt na je eerste antwoord naam, woonplaats en dagen: laat dan '[naam] van True Culture hier.' weg. Bel ook echt binnen 24 uur.
**link_path**: /werk/promotor-noord-nederland?utm_source=whatsapp&utm_medium=bericht&utm_content=wa-antwoord-2
**links**: {"Groningen":"/werk/promotor-groningen?utm_source=whatsapp&utm_medium=bericht&utm_content=wa-antwoord-2","Friesland":"/werk/promotor-friesland?utm_source=whatsapp&utm_medium=bericht&utm_content=wa-antwoord-2","Drenthe":"/werk/promotor-drenthe?utm_source=whatsapp&utm_medium=bericht&utm_content=wa-antwoord-2","Heel Noord-Nederland":"/werk/promotor-noord-nederland?utm_source=whatsapp&utm_medium=bericht&utm_content=wa-antwoord-2"}
**when_to_use**: Als iemand appt, met of zonder vraag. Staat er geen vraag in, gebruik dan 'Ik wil graag meer weten'. Antwoord vanaf het WhatsApp-nummer van het bedrijf, binnen een paar uur. Op een volgende vraag stuur je alleen het vaste antwoord. Reageert iemand niet meer, stuur dan geen herinnering.
**posting_notes**: Het hele bericht is voor je eerste antwoord. Noemt iemand een tijd, app dan terug: 'Top, dan bel ik je [dag] om [tijd].' Wil iemand de vacature nalezen, stuur dan de link van de regio; weet je die niet, gebruik dan Heel Noord-Nederland. Typ een adres nooit zelf over: één tikfout geeft een foutpagina. Staan er nog vierkante haken in je bericht, dan is het niet af: vul ze in of haal ze weg. Gebruik het nummer en de gegevens van wie appt alleen voor dit gesprek en de sollicitatie: niet in een lijst zetten, niet later opnieuw benaderen. Wordt het niets, verwijder het gesprek dan uiterlijk vier weken later. Onder een LinkedIn-post leest iedereen mee: noem daar geen uurloon, vraag niet naar een leeftijd en bied aan om te appen of te bellen. Wie via een van deze links solliciteert, telt als bron 'whatsapp'. Appjes en telefoontjes ziet de agent niet. Mail daarom eens per week naar het eigen adres van het bedrijf, met als onderwerp 'Vragen van kandidaten': hoeveel mensen er appten en belden, en welke vragen niet in de lijst staan, met het antwoord erbij. Nooit een naam of nummer. De agent zet die antwoorden op de vacaturepagina.

---

# item: post:wa-geen-gehoor-2
content_hash: 43414547af990a27c51865c1bc5facd6
Kanaal: whatsapp   Soort: message_template

**type**: message
**text**

Hoi [voornaam], [naam] van True Culture hier. Je hebt bij ons gesolliciteerd als promotor, leuk!

Ik heb je net gebeld, maar kreeg je niet te pakken. Wanneer kan ik je het beste bellen? Dan vertel ik je hoe het werk eruitziet en wat je uurloon is, en kun je al je vragen stellen.

Terugbellen mag ook, op dit nummer. Liever eerst appen? Stel je vraag gerust hier.

**opening_na_een_belafspraak**: Hoi [voornaam], [naam] van True Culture hier. We zouden even bellen.
**when_to_use**: Direct na een gemiste belpoging, binnen de 24 uur die we beloven, vanaf het WhatsApp-nummer van het bedrijf. Had iemand nog niet gesolliciteerd maar wel een belafspraak, gebruik dan de andere openingszin. Bel nog één keer op het moment dat iemand noemt.
**posting_notes**: Komt er geen reactie, stuur dan geen tweede bericht. Bel de volgende werkdag nog één keer, op een ander tijdstip. Daarna niet meer. Blijft het stil, verwijder dan uiterlijk vier weken later het gesprek en de gegevens.

---

# item: post:wa-status-1
content_hash: c6d69d50b004923758d1b76a4ed8b698
Kanaal: whatsapp   Soort: organic_post   Hoort bij pagina: /werk/promotor-noord-nederland

**type**: status
**text**

We zoeken promotors (m/v/x) in Groningen, Friesland en Drenthe. App me gerust, of kijk hier: [link]

Je gaat met een team op pad naar verschillende locaties, spreekt mensen aan en helpt ze om klant te worden. Niet iedereen zegt ja, en dat is normaal. Je krijgt een vast uurloon, met provisie erbovenop. Bijbaan of fulltime, en ervaring heb je niet nodig. Iets voor jou, of voor iemand die je kent?

**visual**: {"format":"story","headline":"€300+ per dag","accent":"als promotor","sub":"Vast uurloon, met provisie erbovenop. Wat je op een dag verdient, hangt af van je resultaat.","points":["Met een gezellig team op pad in Groningen, Friesland en Drenthe","Je spreekt mensen aan en helpt ze om klant te worden","Bijbaan of fulltime (m/v/x)","Geen ervaring nodig, gratis training"],"footer":"Stuur me een bericht of kijk op","tag":"werk.trueculture.nl"}
**link_path**: /werk/promotor-noord-nederland?utm_source=whatsapp&utm_medium=status&utm_content=wa-status-1
**links**: {"WhatsApp-status":"/werk/promotor-noord-nederland?utm_source=whatsapp&utm_medium=status&utm_content=wa-status-1","Instagram-story, voor de linksticker":"/werk/promotor-noord-nederland?utm_source=instagram&utm_medium=story&utm_content=wa-status-1"}
**when_to_use**: Voor collega's die de vacature in hun eigen WhatsApp-status of Instagram-story willen delen. Delen is vrijwillig. WhatsApp: het beeld met de tekst als bijschrift. Instagram: alleen het beeld, met de Instagram-link in een linksticker op de plek van het adres onderaan.
**posting_notes**: Bekijk de status na het plaatsen zelf even: opent de link? Krijg je een reactie, antwoord dan eerlijk. Vraagt iemand wat voor werk het is, wat hij verdient of voor wie je werkt, stuur dan het antwoord dat bij wa-doorsturen-1 staat. Voor andere vragen gebruik je de vaste antwoorden uit wa-antwoord-2. Vraag niet naar iemands leeftijd en beloof geen telefoontje. Wil iemand verder, stuur dan de link of laat diegene zelf appen of bellen naar 06 42787443. Geef een naam of nummer alleen door aan het team als diegene dat goedvindt. Deel het beeld hooguit eens in de twee weken opnieuw.

---

# item: post:wa-doorsturen-1
content_hash: 4075662ac4394f6768cfee2c9046e971
Kanaal: whatsapp   Soort: message_template   Hoort bij pagina: /werk/promotor-noord-nederland

**type**: message
**text**

Hoi [voornaam], [één eigen zin: waarom je aan diegene denkt]. Bij True Culture zoeken we promotors.

Je gaat met een team op pad naar verschillende locaties in Noord-Nederland, spreekt mensen aan en helpt ze om klant te worden. Niet iedereen zegt ja, en dat hoort erbij. Op wat voor plekken we werken, hoor je in het eerste gesprek. Je mag het ook mij vragen. Je bent in loondienst: een vast uurloon, met provisie erbovenop. Het kan als bijbaan of fulltime en ervaring heb je niet nodig.

Is dat iets voor jou, of ken je iemand? Hier staat de vacature: [link]

Vragen? App me gerust. Het team appen of bellen kan ook: 06 42787443.

**link_path**: /werk/promotor-noord-nederland?utm_source=whatsapp&utm_medium=vrienden&utm_content=wa-doorsturen-1
**answers**: {"Wat voor werk is het?":"Je gaat met een team op pad en spreekt mensen aan. Je maakt een praatje, vertelt over een product of dienst van een van onze opdrachtgevers en beantwoordt vragen. Heeft iemand interesse, dan help je diegene om klant te worden. Niet iedereen zegt ja, en dat is normaal. Ervaring heb je niet nodig: je krijgt gratis training en je team helpt je op weg.\n\nWil je weten op wat voor plekken we werken? Vraag het gerust, dan vertel ik het je.","Wat verdien ik?":"Je krijgt een vast uurloon in loondienst, ook op een dag waarop niemand ja zegt. Daarbovenop krijg je provisie: extra geld dat afhangt van hoeveel mensen er via jou klant worden. Op een dag kun je €300+ verdienen. Wat je verdient, hangt af van je resultaat: bij 4 nieuwe klanten op een dag is dat €320. Haal je je doel, dan krijg je ook een bonus.\n\nJe uurloon hangt af van je leeftijd. App of bel het team op 06 42787443, dan hoor je wat het voor jou is.","Voor wie werk ik?":"We werken voor verschillende opdrachtgevers, met verschillende producten en diensten. Welke projecten er nu lopen, hoor je van het team: app of bel 06 42787443."}
**when_to_use**: Voor collega's die een vriend, familielid of kennis op de vacature willen wijzen. Alleen naar mensen die je persoonlijk kent, één voor één en één keer, niet naar groepen of lijsten. Vul bij de tweede haken in je eigen woorden in waarom je aan diegene denkt, zonder iets te beloven.
**posting_notes**: Vraagt iemand wat voor werk het is, wat hij verdient of voor wie je werkt, stuur dan het antwoord dat hierboven staat. Voor andere vragen gebruik je de vaste antwoorden uit wa-antwoord-2. Vraag niet naar iemands leeftijd en beloof geen telefoontje. Beloof ook niet dat iemand wordt aangenomen. Wil iemand verder, laat diegene dan solliciteren via de link of zelf appen of bellen naar 06 42787443. Geef een nummer alleen door als diegene dat goedvindt. Komt er geen antwoord, laat het dan daarbij.
