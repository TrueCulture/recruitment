# Beoordelingspakket

Elk onderdeel heeft een naam (`item`) en een `content_hash`. Neem beide letterlijk over in je oordeel.
De vacaturepagina's staan hier met Groningen ingevuld; op de site wordt de regio per pagina ingevuld:
Groningen, Friesland, Drenthe, of Noord-Nederland (de pagina waar alle posts en berichten naar verwijzen).

Experiment: De grote knop: het formulier (C) tegenover een appje (D)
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
We meten hoe deze pagina's worden gebruikt, zodat we ze kunnen verbeteren: welke pagina je bekijkt, hoe ver je leest, op welke knoppen, links en vragen je klikt, of je een telefoon of computer gebruikt en via welke link je kwam. Je ziet één van de versies van een pagina die we met elkaar vergelijken. Daarvoor plaatsen we twee cookies: één met een willekeurig nummer (90 dagen) en één die onthoudt via welke link je kwam (tot je de browser sluit). In die meting staat geen naam, e-mailadres of IP-adres, en er zijn geen advertentie- of volgcookies van andere partijen. Vraagt je browser om niet gevolgd te worden, dan meten we niets en plaatsen we geen cookies. Je kunt de meting ook zelf uitzetten met de link hieronder: dan onthouden we alleen die keuze, in één cookie (1 jaar). We bewaren deze metingen 12 maanden. Solliciteer je, dan geven we aan het sollicitatieformulier door via welke pagina, versie en link je kwam. Op deze pagina's vul je geen gegevens in: dat doe je pas op het sollicitatieformulier van True Culture. App of bel je ons, dan zien we je telefoonnummer. Wat we met de gegevens van je sollicitatie doen, staat in onze privacyverklaring. Vragen over deze meting? Mail of app ons.

## Vaste teksten van de site (staan in site/lib/render.js, niet in de hash; meld problemen bij de vacaturepagina's)
[bovenbalk] gele knop: bij "form" "Solliciteer", bij "app" "App ons"   [kruimelpad] Vacatures / functie / regio
[regel boven "Goed om te weten"] Veelgestelde vragen
[eerste scherm, volgorde op een telefoon] de grote gele knop, direct daaronder de regel die erbij hoort, daaronder twee even grote knoppen voor de andere twee manieren om contact op te nemen
[lead_contact] welke knop de grote gele is: "form" = het sollicitatieformulier (daaronder appen en bellen), "app" = WhatsApp (daaronder "Solliciteer" en bellen). Zo ook halverwege de pagina, in het slotblok en in de plakbalk
[plakbalk onderaan op een telefoon] bij "form": knop "Solliciteer" en twee ronde pictogrammen, WhatsApp (voorgelezen als "App ons via WhatsApp") en telefoon ("Bel ons: +31 6 42787443"). Bij "app": knop "App ons", knop "Solliciteer" en het pictogram van de telefoon
[vooringevuld WhatsApp-bericht] Hoi! Ik zag de vacature {functie} in {stad} en wil graag meer weten. / Hoi! Ik zag jullie vacatures en wil graag meer weten.
[slotblok, onder de drie knoppen, alleen als site.links een adres deel-<regio> heeft] Ken je iemand die dit leuk vindt? [link met het pictogram van WhatsApp] Stuur het door via WhatsApp   [bericht dat dan klaarstaat] Is dit iets voor jou? Promotor bij True Culture in Groningen, als bijbaan of fulltime: https://werk.trueculture.nl/deel-groningen
[voorbeeld bij een gedeelde link, op elke pagina gelijk] op het beeld: €300+ per dag als promotor. Vast uurloon, met provisie erbovenop. Wat je op een dag verdient, hangt af van je resultaat.   [zin onder het beeld] Op pad met je team: je spreekt mensen aan en helpt ze om klant te worden. Vast uurloon plus provisie, geen ervaring of cv nodig (m/v/x).
[pagina bestaat niet] Deze pagina bestaat niet. De vacature die je zoekt is er niet (meer). Bekijk de vacatures die nu openstaan.
[geen vacatures] Er staan op dit moment geen vacatures open. Kijk binnenkort nog eens.

---

# item: post:wa-antwoord-3
content_hash: c603a1c847f7e73a2f2f24f78553af2a
Kanaal: whatsapp   Soort: message_template

**type**: message
**text**

Hoi! [naam] van True Culture hier. Leuk dat je appt!

[antwoord op de vraag: zie de vaste antwoorden]

Zal ik je even bellen? Dan vertel ik je alles over het werk. Wanneer komt het uit?

Liever meteen solliciteren? App me dan je naam, je woonplaats en hoeveel dagen per week je beschikbaar bent. Een cv is niet nodig.

**answers**: {"Ik wil graag meer weten":"Kort wat het werk is: je gaat met je team op pad naar verschillende locaties. Je spreekt mensen aan en vertelt over een product of dienst van een van onze opdrachtgevers. Heeft iemand interesse, dan help je diegene om klant te worden. Niet iedereen zegt ja, en dat is normaal.\n\nJe bent in loondienst, met een vast uurloon. Daarbovenop krijg je provisie, en die hangt af van je resultaat. Ervaring heb je niet nodig: je krijgt gratis training.\n\nOp wat voor plekken je werkt en wat je uurloon is, vertel ik je graag: hier of aan de telefoon.","Wat is het uurloon?":"Je uurloon hangt af van je leeftijd: hoe oud ben je? Dan zeg ik je meteen wat het is. Je vaste uurloon krijg je ook op een dag waarop niemand ja zegt. Daarbovenop krijg je provisie, en die hangt af van je resultaat. [Staat de leeftijd al in het appje, of krijg je hem als antwoord? Gebruik dan het bericht na een leeftijd. Is iemand jonger dan 18, stuur dit dan niet, maar het antwoord op 'Ik ben jonger dan 18'. Zegt iemand zijn leeftijd liever niet? Vraag dan of diegene 18 of ouder is, en noem pas na een ja de bedragen vanaf 18.]","Wat verdien ik?":"Je krijgt een vast uurloon in loondienst, ook op een dag waarop niemand ja zegt. Daarbovenop krijg je provisie: extra geld dat afhangt van hoeveel mensen er via jou klant worden. Je kunt €300+ op een dag verdienen. Wat je verdient, hangt af van je resultaat: bij 4 nieuwe klanten op een dag is dat €320. Haal je je doel, dan krijg je ook een bonus. Wat realistisch is voor jou, rekenen we samen uit als ik je bel.\n\nJe uurloon hangt af van je leeftijd: hoe oud ben je? Dan zeg ik je meteen wat het is. [Staat de leeftijd al in het appje, of krijg je hem als antwoord? Gebruik dan het bericht na een leeftijd. Is iemand jonger dan 18, stuur dit dan niet, maar het antwoord op 'Ik ben jonger dan 18'. Zegt iemand zijn leeftijd liever niet? Vraag dan of diegene 18 of ouder is, en noem pas na een ja de bedragen vanaf 18. Voor wie 18 of ouder is, telt de leeftijd verder nooit mee.]","Hoe vaak haal je €300+?":"Dat kan ik je niet beloven: het hangt af van je resultaat. Je vaste uurloon krijg je ook op een dag waarop niemand ja zegt. Daarbovenop krijg je provisie. Wat realistisch is voor jou, rekenen we samen uit als ik je bel. [Noem niet wat jij of een collega verdient.]","Is dit wel echt?":"Dit is een echte baan. We zijn een marketingbureau uit Groningen en je komt bij ons in loondienst. Je spreekt mensen aan en helpt ze om klant te worden bij een van onze opdrachtgevers. Je krijgt een vast uurloon, met provisie erbovenop. Je kunt €300+ op een dag verdienen, maar dat is geen vast bedrag: het hangt af van je resultaat.","Wat doe ik precies?":"Je gaat met je team op pad en spreekt mensen aan. Je maakt een praatje, vertelt over een product of dienst van een van onze opdrachtgevers en beantwoordt vragen. Heeft iemand interesse, dan help je diegene om klant te worden. Niet iedereen zegt ja, en dat is normaal. Op wat voor plekken dat is, vertel ik je graag: hier of aan de telefoon.","Waar werk ik?":"Op verschillende locaties in Groningen, Friesland en Drenthe: in woonwijken, in winkelstraten en op evenementen. Je gaat altijd met je team. We zitten zelf in Groningen. [Zeg ook waar het team in die regio verzamelt.]","Is dit deur-aan-deur?":"Ja, dat hoort erbij. We gaan in woonwijken langs de deuren, en we staan ook in winkelstraten en op evenementen. Je gaat altijd met je team op pad, krijgt eerst een training en hebt een vast uurloon.","Is dit verkoop?":"Ja, dat hoort erbij. Je vertelt over een product of dienst van een van onze opdrachtgevers. Heeft iemand interesse, dan help je diegene om klant te worden. Je vaste uurloon krijg je ook op een dag waarop niemand ja zegt. Daarbovenop krijg je provisie: extra geld dat afhangt van je resultaat.","Heb ik ervaring nodig?":"Ervaring heb je niet nodig. Je krijgt gratis training over gesprekken voeren en over het project waar je aan werkt, en je gaat altijd met je team op pad.","Kan het als bijbaan?":"Het kan ook als bijbaan, naast je studie of een andere baan. Je kunt 1 à 2 dagen per week werken, 3 à 4 dagen of fulltime. We kijken samen wat past. [Is iemand jonger dan 18, stuur dit dan niet, maar het antwoord op 'Ik ben jonger dan 18'. Dat geldt bij elke vraag.]","Ik ben jonger dan 18":"Tot je 18 bent, gelden er extra regels voor werk. Ik zoek uit wat er voor jou kan en laat het je vandaag weten. [Laat het slot van het bericht weg. Noem nog geen uurloon en maak nog geen afspraak. Vraag het na in het team en laat het dezelfde dag weten. Is het al avond? Schrijf dan \"morgen\" in plaats van \"vandaag\".]","Ben ik te oud?":"Je bent zeker niet te oud. Het gaat erom dat je mensen durft aan te spreken en graag uitleg geeft. Je leeftijd telt alleen mee voor je uurloon. [Noemde diegene zijn leeftijd al? Stuur dan ook het bericht na een leeftijd.]","Moet ik goed Nederlands spreken?":"Je voert gesprekken in het Nederlands en geeft mensen uitleg. Daar heb je goed Nederlands voor nodig. Een accent is geen probleem.","Voor wie werk ik?":"We werken voor verschillende opdrachtgevers, met verschillende producten en diensten. Welke projecten er nu lopen, vertel ik je graag als ik je bel.","Een andere vraag":"Goede vraag, dat vraag ik even na. Ik laat het je vandaag weten. [Weet je het antwoord zeker, bijvoorbeeld over werktijden, reiskosten, het contract of wanneer het loon komt? Geef het dan meteen, kort en eerlijk, in plaats van deze twee zinnen. Weet je het niet zeker, vraag het dan na in het team en kom er dezelfde dag op terug. Is het al avond? Schrijf dan \"morgen\" in plaats van \"vandaag\". Vraagt iemand vanaf welke leeftijd het kan, noem dan geen grens: vraag het eerst na.]"}
**bericht_na_een_leeftijd**

Voor jou is het vaste uurloon [uurloon]. Daar komt provisie bovenop, en die hangt af van je resultaat.

Zal ik je even bellen? Dan rekenen we samen uit wat voor jou realistisch is, en kun je al je vragen stellen. Wanneer komt het uit?

**when_to_use_bericht_na_een_leeftijd**: Als iemand van 18 jaar of ouder zijn leeftijd noemt en wil weten wat hij verdient.
**let_op_bericht_na_een_leeftijd**: Zoek het bedrag op in jullie lijst met het uurloon per leeftijd, en zet erbij of het bruto is. Is iemand jonger dan 18? Noem dan geen bedrag, maar stuur het antwoord op 'Ik ben jonger dan 18'.
**bericht_bij_een_tijd**: Top, dan bel ik je [dag] om [tijd].
**when_to_use_bericht_bij_een_tijd**: Als iemand zegt wanneer je kunt bellen. Is diegene jonger dan 18? Stuur dan het antwoord op "Ik ben jonger dan 18".
**let_op_bericht_bij_een_tijd**: Is het appje van gisteren? Dan is "morgen" vandaag. Staat er "na 4 uur"? Kies dan zelf één tijd.
**bericht_als_die_tijd_niet_lukt**: Sorry, die tijd lukt me niet. Kan ik je [dag] om [tijd] bellen?
**when_to_use_bericht_als_die_tijd_niet_lukt**: Als je dan niet kunt bellen, of als die tijd al voorbij is.
**let_op_bericht_als_die_tijd_niet_lukt**: Is die tijd al voorbij? Schrijf dan "Sorry, ik zag je appje te laat." in plaats van de eerste zin.
**bericht_na_doorgestuurde_sollicitatie**: Hoi [voornaam]! [naam] van True Culture hier. Je sollicitatie is binnen, leuk! Ik bel je [binnen 24 uur of vandaag]. Wanneer komt het uit?
**when_to_use_bericht_na_doorgestuurde_sollicitatie**: Als iemand zijn sollicitatie doorstuurt vanaf de website: zo'n appje begint met 'Hoi! Ik wil graag solliciteren.' en daaronder staan de gegevens. Of als iemand je zijn naam, woonplaats en dagen appt.
**let_op_bericht_na_doorgestuurde_sollicitatie**: Bel ook echt binnen 24 uur nadat het appje binnenkwam. Kwam het gisteren al? Kies dan "vandaag". Noemde diegene al een tijd? Schrijf dan "Ik bel je [dag] om [tijd]." in plaats van de laatste twee zinnen. Is iemand jonger dan 18? Stuur dan het antwoord op "Ik ben jonger dan 18".
**bericht_als_iemand_wil_solliciteren**: Hoi! [naam] van True Culture hier. Leuk dat je wilt solliciteren! Dat kan gewoon hier, zonder cv: app me je naam, je woonplaats en hoeveel dagen per week je wilt werken. Dan bel ik je binnen 24 uur.
**when_to_use_bericht_als_iemand_wil_solliciteren**: Als iemand appt dat hij wil solliciteren, maar zijn naam, woonplaats en dagen er nog niet bij zet.
**let_op_bericht_als_iemand_wil_solliciteren**: Is iemand jonger dan 18? Stuur dan het antwoord op "Ik ben jonger dan 18".
**bericht_sollicitatie_niet_gevonden**: Hoi! [naam] van True Culture hier. Sorry, je sollicitatie is niet bij ons aangekomen. App me je naam, je woonplaats en hoeveel dagen per week je wilt werken. Dan bel ik je vandaag nog.
**when_to_use_bericht_sollicitatie_niet_gevonden**: Als iemand op de website solliciteerde, maar je vindt niets in WhatsApp en ook niet in de mail.
**let_op_bericht_sollicitatie_niet_gevonden**: Kijk ook bij de ongewenste mail. Vind je de sollicitatie toch? Bel dan meteen, en zeg eerst sorry. Is het al avond? Schrijf dan "Dan bel ik je morgen."
**link_path**: /werk/promotor-noord-nederland?utm_source=whatsapp&utm_medium=bericht&utm_content=wa-antwoord-3
**links**: {"Groningen":"/werk/promotor-groningen?utm_source=whatsapp&utm_medium=bericht&utm_content=wa-antwoord-3","Friesland":"/werk/promotor-friesland?utm_source=whatsapp&utm_medium=bericht&utm_content=wa-antwoord-3","Drenthe":"/werk/promotor-drenthe?utm_source=whatsapp&utm_medium=bericht&utm_content=wa-antwoord-3","Heel Noord-Nederland":"/werk/promotor-noord-nederland?utm_source=whatsapp&utm_medium=bericht&utm_content=wa-antwoord-3"}
**when_to_use**: Als iemand appt. Alleen 'hoi'? Vraag eerst waar het over gaat. Geen vraag? Gebruik 'Ik wil graag meer weten'. Voor een leeftijd, tijd of sollicitatie is er een eigen bericht. Antwoord binnen een paar uur, vanaf het nummer van het bedrijf. Op een volgende vraag stuur je alleen het vaste antwoord.
**posting_notes**: Het hele bericht is voor je eerste antwoord, ook als iemand het automatische bericht al kreeg. Heb je al geantwoord, haal dan '[naam] van True Culture hier.' uit het volgende bericht. Noemt iemand in zijn eerste appje al een leeftijd of een tijd? Stuur dan het begin, het antwoord op zijn vraag en dat eigen bericht, zonder het slot. Noemt iemand allebei? Stuur dan de eerste alinea van het bericht na een leeftijd, met daaronder de zin bij een tijd. Stelt iemand twee vragen? Stuur dan het antwoord op de tweede er los achteraan. Antwoordt iemand niet meer, laat het dan daarbij. Spreek je een tijd af om te bellen, zet die dan meteen in je agenda. Wil iemand de vacature nalezen, stuur dan de link van de regio; weet je die niet, gebruik dan Heel Noord-Nederland. Typ een adres nooit zelf over: met een tikfout opent een andere pagina. Staan er nog vierkante haken in je bericht, dan is het niet af: vul ze in of haal ze weg. Gebruik het nummer en de gegevens van wie appt alleen voor dit gesprek en de sollicitatie: niet in een lijst zetten, niet later opnieuw benaderen. Wordt het niets, verwijder het gesprek dan uiterlijk vier weken later. Onder een LinkedIn-post leest iedereen mee: noem daar geen uurloon, vraag niet naar een leeftijd en bied aan om te appen of te bellen. Wie via een van deze links solliciteert, telt als bron 'whatsapp'. Appjes en telefoontjes ziet de agent niet. Beantwoord daarom elke week de mail 'Vragen van kandidaten': hoeveel mensen er appten en belden, waar ze de vacature zagen (vraag dat aan de telefoon), en welke vragen niet in de lijst staan, met het antwoord erbij. Nooit een naam of nummer. De agent zet die antwoorden op de vacaturepagina.

---

# item: post:wa-niet-gekomen-1
content_hash: 61e7addb560de6b7e7412ccb2105918d
Kanaal: whatsapp   Soort: message_template

**type**: message
**text**

Hoi [voornaam], [naam] van True Culture hier. We zouden vandaag om [tijd] kennismaken, maar ik heb je niet gezien. Kwam er iets tussen?

Wil je nog langskomen? Dan zoeken we een nieuw moment: welke dag komt jou uit? Heb je je bedacht, dan is dat ook goed. Laat het me even weten.

**when_to_use**: Als iemand er een kwartier na de afgesproken tijd niet is en ook de telefoon niet opneemt. Stuur het dezelfde dag, één keer.
**posting_notes**: Noemt iemand een nieuwe dag? Bevestig die dan met wa-afspraak-1. Komt er geen antwoord, stuur dan geen tweede bericht. Verwijder het gesprek en de gegevens uiterlijk vier weken later. Komt iemand ook de tweede keer niet, laat het dan daarbij.

---

# item: post:wa-welkom-1
content_hash: d93ec7ed381f542768b505f79f031151
Kanaal: whatsapp   Soort: message_template

**type**: message
**text**

Hoi [voornaam], leuk dat je promotor wordt bij True Culture! Je begint met een gratis training:

[dag en datum] om [tijd]
[adres van de training]
Het duurt ongeveer [duur van de training].

Neem je paspoort, ID-kaart of verblijfsdocument mee: dat bekijken we voordat je begint. Een rijbewijs is niet genoeg. Is het verlopen, of heb je het niet? Laat het me dan nu al weten.

Na de training ga je met je team op pad. Je contract krijg je [dag waarop je het contract geeft]. Lees het rustig door voordat je tekent. Heb je nog vragen? Bel of app me gerust. Komt er iets tussen, laat het dan even weten: dan zoeken we een ander moment.

[naam], True Culture

**when_to_use**: Nadat je hebt gebeld en jullie het eens zijn over de dagen, het uurloon en het contract. Met dit bericht is iemand aangenomen: stuur het pas als dat vaststaat. Bel liefst dezelfde dag of de dag na de kennismaking.
**posting_notes**: Bespreek aan de telefoon de dagen, het uurloon, de training en het contract. Zeg erbij of het uurloon tijdens de training doorloopt. Geef diegene de tijd om het contract te lezen, en laat het tekenen voordat de training begint. Het uurloon in het contract is het bedrag dat jullie eerder noemden. Bekijk voordat de training begint het originele paspoort, de ID-kaart of het verblijfsdocument, en bewaar een kopie bij de loonadministratie. Dat is wettelijk verplicht, en een rijbewijs telt niet. Vraag nooit om een foto ervan via WhatsApp. Is iemand jonger dan 18, zoek dan eerst uit welke regels er gelden.

---

# item: post:wa-eerste-dag-1
content_hash: 83c8eec463a4d51ccd398973fde27347
Kanaal: whatsapp   Soort: message_template

**type**: message
**text**

Hoi [voornaam], morgen begin je! We zien je om [tijd] op dit adres: [adres van de training]. Vraag daar naar [wie er klaarstaat].

Je begint met een training over gesprekken voeren en over het project waar je aan werkt. Heb je je paspoort, ID-kaart of verblijfsdocument nog niet laten zien? Neem dat dan mee. Een rijbewijs is niet genoeg.

Komt er iets tussen of kun je het niet vinden? Bel dan dit nummer. Tot morgen!

[naam], True Culture

**when_to_use**: De dag voor iemands eerste dag, in de middag.
**posting_notes**: Zeg ook tegen de collega die klaarstaat wie er komt, hoe laat, en of diegene nog een paspoort, ID-kaart of verblijfsdocument moet laten zien. Bekijk dat voordat de training begint. Is het er niet, spreek dan een nieuwe dag af. Komt iemand niet, bel dan één keer.

---

# item: post:wa-afwijzing-1
content_hash: 47aba620e21ac2e25bb7f8672d6d1c5c
Kanaal: whatsapp   Soort: message_template

**type**: message
**text**

Hoi [voornaam], bedankt dat je kwam kennismaken. We gaan niet met je verder, omdat [reden die met het werk te maken heeft].

Dat is misschien niet wat je hoopte. Wil je er meer over weten? Bel of app me gerust.

Ik wens je veel succes met het vinden van werk dat wel bij je past. Je gegevens verwijderen we uiterlijk over vier weken.

[naam], True Culture

**when_to_use**: Als jullie na de kennismaking nee zeggen. Bel liever, en stuur dit als iemand niet opneemt. Doe het binnen twee dagen: niets horen is vervelender dan een nee.
**posting_notes**: Noem één echte reden, en schrijf wat je zag of hoorde, niet hoe iemand is. Bijvoorbeeld: 'je het nog moeilijk vindt om mensen aan te spreken', 'het oefenen lastig werd toen ik nee zei', 'een gesprek in het Nederlands nog niet goed genoeg lukt' of 'we geen plek hebben op de dagen dat jij kunt'. 'Je past niet in het team' is geen reden. Dit is ook nooit een reden: leeftijd (van 18 of ouder), geslacht, zwangerschap, afkomst of nationaliteit, een accent, een naam, geloof, geaardheid, politieke voorkeur, gezondheid, een beperking of de situatie thuis. Schrijf niets wat je niet aan de telefoon zou zeggen. Vraagt iemand waarom? Bel dan, vertel wat je zag of hoorde, en noem geen andere reden dan in je bericht. Wil je iemand later nog eens vragen? Vraag dan aan de telefoon of je de gegevens mag bewaren, hooguit een jaar. Zonder ja gaan ze binnen vier weken weg.
