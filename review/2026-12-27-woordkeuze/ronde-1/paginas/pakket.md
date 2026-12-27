# Beoordelingspakket

Elk onderdeel heeft een naam (`item`) en een `content_hash`. Neem beide letterlijk over in je oordeel.
De vacaturepagina's staan hier met Groningen ingevuld; op de site wordt de regio per pagina ingevuld:
Groningen, Friesland, Drenthe, of Noord-Nederland (de pagina waar alle posts en berichten naar verwijzen).

Experiment: De grote knop: het formulier (A) tegenover een appje (B)
Hypothese: Als de grote gele knop een appje start in plaats van het formulier te openen, nemen meer bezoekers contact op (formulier, appen of bellen), omdat een appje minder moeite kost dan een formulier. Het formulier en bellen staan er direct onder.
Maat: aandeel bezoekers dat contact zoekt: klikt op een sollicitatieknop, op appen of op bellen (alle drie tellen even zwaar).

## Overzichtspagina /werk (geen eigen item; meld problemen bij de vacaturepagina's)
Titel in Google: Vacatures promotor in Groningen, Friesland en Drenthe | True Culture
Omschrijving in Google: Bijbaan of fulltime als promotor in Noord-Nederland, met een vast uurloon plus provisie. Kies je regio en solliciteer in 2 minuten, zonder cv.
[boven de kop] Vacatures in Noord-Nederland
[kop] €300+ per dag *als promotor*
[intro] *Je krijgt een vast uurloon, met provisie erbovenop. Wat je verdient, hangt af van je resultaat.* Met je team ga je op pad naar verschillende locaties in Noord-Nederland. Je voert gesprekken en helpt mensen om klant te worden.
[link onder de intro, naar het blok onderaan] Maakt de regio je niet uit? Solliciteer direct
[daaronder] een tegel per regio: de naam (Groningen, Friesland, Drenthe) met daaronder de tekst van de tegel; de hele tegel is de link
[blok onder de tegels] Solliciteer direct Dat duurt 2 minuten. Geef aan waar je woont en hoeveel dagen per week je beschikbaar bent, dan kijken we samen wat past. Liever eerst iemand spreken? App of bel ons.
[knop] Solliciteer in 2 minuten   [direct onder de knop] Geen cv nodig. We bellen je binnen 24 uur.   [daaronder twee even grote knoppen] App ons | Bel ons   [rechtsboven] dezelfde twee, op een telefoon als rond pictogram

## Voettekst op elke pagina (geen eigen item; meld problemen bij de vacaturepagina's)
[kolom 1] True Culture Marketing: Marketingbureau uit Groningen. Met ons team van promotors gaan we op pad in heel Noord-Nederland.
[kolom 3] Alle vacatures / Website van True Culture / Privacyverklaring
We meten hoe deze pagina's worden gebruikt, zodat we ze kunnen verbeteren: welke pagina je bekijkt, hoe ver je leest, op welke knoppen en vragen je klikt, of je een telefoon of computer gebruikt en via welke link je kwam. Je ziet één van de versies van een pagina die we met elkaar vergelijken. Daarvoor plaatsen we twee cookies: één met een willekeurig nummer (90 dagen) en één die onthoudt via welke link je kwam (tot je de browser sluit). In die meting staat geen naam, e-mailadres of IP-adres, en er zijn geen advertentie- of volgcookies van andere partijen. Vraagt je browser om niet gevolgd te worden, dan meten we niets en plaatsen we geen cookies. We bewaren deze metingen 12 maanden. Solliciteer je, dan geven we aan het sollicitatieformulier door via welke pagina, versie en link je kwam. Je gegevens vul je pas in op het sollicitatieformulier van True Culture. Vragen over deze meting? Mail of app ons.

## Vaste teksten van de site (staan in site/lib/render.js, niet in de hash; meld problemen bij de vacaturepagina's)
[bovenbalk] knop "Solliciteer"   [kruimelpad] Vacatures / functie / regio
[regel boven "Goed om te weten"] Veelgestelde vragen
[eerste scherm, volgorde op een telefoon] de grote gele knop, direct daaronder de regel die erbij hoort, daaronder twee even grote knoppen voor de andere twee manieren om contact op te nemen
[lead_contact] welke knop de grote gele is: "form" = het sollicitatieformulier (daaronder appen en bellen), "app" = WhatsApp (daaronder "Solliciteer" en bellen). Zo ook halverwege de pagina, in het slotblok en in de plakbalk
[plakbalk onderaan op een telefoon] bij "form": knop "Solliciteer" en twee ronde pictogrammen, WhatsApp (voorgelezen als "App ons via WhatsApp") en telefoon ("Bel ons: +31 6 42787443"). Bij "app": knop "App ons", knop "Solliciteer" en het pictogram van de telefoon
[vooringevuld WhatsApp-bericht] Hoi! Ik zag de vacature {functie} in {stad} en wil graag meer weten. / Hoi! Ik zag jullie vacatures en wil graag meer weten.
[pagina bestaat niet] Deze pagina bestaat niet. De vacature die je zoekt is er niet (meer). Bekijk de vacatures die nu openstaan.
[geen vacatures] Er staan op dit moment geen vacatures open. Kijk binnenkort nog eens.

---

# item: variant:promotor:A
content_hash: 149f9027c3ff82d3fae2216b527e1d90
Hypothese van deze variant: Controle: de grote gele knop opent het sollicitatieformulier; appen en bellen staan er direct onder.

Titel in Google: Vacature promotor in Groningen: bijbaan of fulltime
Omschrijving in Google: Als promotor in Groningen krijg je een vast uurloon plus provisie. Geen ervaring of cv nodig: je krijgt gratis training. Solliciteer in 2 minuten.
Tekst op de tegel van de regio, op de overzichtspagina: Met je team op pad naar verschillende locaties. Bijbaan of fulltime, met een vast uurloon.

[boven de kop] Promotor · Groningen
[kop] €300+ per dag *als promotor*
[intro] *Je krijgt een vast uurloon, met provisie erbovenop. Wat je verdient, hangt af van je resultaat.* Met je team ga je op pad naar verschillende locaties in Groningen. Je voert gesprekken en helpt mensen om klant te worden.
[knop] Solliciteer in 2 minuten
[onder de knop] Geen cv nodig. We bellen je binnen 24 uur.
[daaronder twee even grote knoppen naast elkaar] App ons (WhatsApp) | Bel ons (op een groot scherm met het nummer erbij)
[vinkjes] Bijbaan of fulltime | Geen ervaring nodig, gratis training | Gezellig team, met uitjes en borrels
[kernpunten] Functie: Promotor (m/v/x) | Waar: Verschillende locaties in Groningen | Dagen per week: 1 à 2, 3 à 4 of fulltime | Verdienen: Vast uurloon plus provisie

## Over de functie
Als promotor ga je met je team op pad naar verschillende locaties. Je maakt een praatje, maakt mensen nieuwsgierig en vertelt over een product, dienst of organisatie van een van onze opdrachtgevers. Heeft iemand interesse, dan help je diegene om klant te worden.
Je werkt nooit alleen: je gaat met je team op pad en krijgt coaching. Niet iedereen zegt ja, en dat is normaal.
We zijn een marketingbureau uit Groningen en werken in heel Noord-Nederland. In het eerste gesprek vertellen we je welke projecten er nu lopen, waar je aan de slag gaat en hoe een dag eruitziet.

## Wat je verdient
(opvallend blok met een gele rand)
Je bent bij ons in loondienst en krijgt een vast uurloon, ook op een dag waarop niemand ja zegt. Daarbovenop krijg je provisie, en een bonus als je je doel haalt.
Zo kun je op een dag €300+ verdienen. Hoeveel het wordt, hangt af van je resultaat. In het eerste gesprek rekenen we samen uit wat realistisch is voor jou.
Je uurloon hangt af van je leeftijd. Bel of app ons, dan vertellen we wat het voor jou is.

[boven de lijsten, klein] De vacature   [kop boven de lijsten] Dit kun je verwachten

## Wat je krijgt
- Een baan in loondienst, als bijbaan of fulltime
- Een bonus als je je doel haalt
- Veel gratis training, vanaf je eerste dag
- Een gezellig team, met bedrijfsuitjes en borrels
- Coaching en tips van ervaren collega's
- Kans om door te groeien naar teamleider

## Wat je doet
- Met je team op pad naar verschillende locaties
- Mensen aanspreken en nieuwsgierig maken
- Vertellen over het aanbod van een van onze opdrachtgevers en vragen beantwoorden
- Mensen eerlijk informeren en helpen om klant te worden

## Wat we vragen
- Energie, een open houding en zin om te leren
- Je vindt het leuk om met mensen in gesprek te gaan
- Een nee neem je niet persoonlijk
- Je spreekt goed Nederlands
- Geen ervaring of cv nodig

## Zo ziet je werkdag eruit   (kopje erboven: Van begin tot eind)
1. Samen van start: Je begint de dag met je team. Je hoort naar welke locatie jullie gaan en wat het plan voor vandaag is.
2. In gesprek: Op locatie ga je met mensen in gesprek. Niet iedereen zegt ja, en dat is normaal.
3. Samen afsluiten: Aan het eind van de dag kijk je met je team terug: wat ging goed, wat kan beter en wat heb je verdiend?

## Zo ga je aan de slag   (kopje erboven: Solliciteren)
1. Solliciteer, app of bel: Solliciteren duurt 2 minuten: je naam, telefoonnummer, e-mailadres, woonplaats en hoeveel dagen per week je beschikbaar bent. Geen cv of motivatiebrief. Liever eerst iemand spreken? App of bel ons.
2. We bellen je binnen 24 uur: We vertellen hoe het werk eruitziet, hoe je verdient en welke projecten er lopen. Je kunt al je vragen stellen.
3. Kennismaken: We spreken af en kijken samen of het werk bij je past. Eerlijk en zonder verplichtingen.
4. Training en je eerste dag: Je krijgt een training over gesprekken voeren en over het project waar je aan werkt. Daarna ga je met je team op pad.

## Goed om te weten
V: Heb ik ervaring nodig?
A: Nee. Je krijgt een gratis training over gesprekken voeren en over het project waar je aan werkt. Onderweg krijg je tips van ervaren collega's. Wat je wel meeneemt: energie, een open houding en zin om te leren.
V: Wat voor werk is het precies?
A: Je gaat op locatie met mensen in gesprek en vertelt over een product, dienst of organisatie van een van onze opdrachtgevers. Heeft iemand interesse, dan help je diegene om klant te worden. Het werk is dus niet online. In het eerste gesprek vertellen we je precies hoe het gaat.
V: Waar ga ik werken?
A: Op verschillende locaties in Groningen, altijd met je team. We zijn gevestigd in Groningen en werken in heel Noord-Nederland. Op wat voor plekken je aan de slag gaat en waar je team verzamelt, vertellen we je in het eerste gesprek.
V: Krijg ik een vast loon?
A: Ja. Al onze functies zijn in loondienst, met een vast uurloon. Dat krijg je ook op een dag waarop niemand ja zegt. Provisie en bonussen komen daar bovenop. Hoe hoog je uurloon is, hangt af van je leeftijd: bel of app ons, dan vertellen we wat het voor jou is.
V: Wat als mensen nee zeggen?
A: Dat hoort erbij. Je leert om een nee niet persoonlijk op te vatten en je team houdt je scherp en gemotiveerd.
V: Kan ik dit als bijbaan doen?
A: Ja, ook naast je studie of een andere baan. Geef in je sollicitatie aan hoeveel dagen per week je beschikbaar bent, dan kijken we samen wat past.
V: Voor welke opdrachtgevers werk ik?
A: We werken voor verschillende opdrachtgevers. Welke projecten er nu lopen, hoor je in het eerste gesprek.
V: Heb ik een cv nodig?
A: Nee. Je vult je naam, telefoonnummer, e-mailadres en woonplaats in en geeft aan hoeveel dagen per week je beschikbaar bent. De rest bespreken we in het eerste gesprek.
V: Hoe snel hoor ik iets?
A: Binnen 24 uur bellen we je op het nummer dat je hebt opgegeven.
[onder de vragen] Staat je vraag er niet tussen? App of bel ons, of stel hem in het eerste belletje. Je zit nergens aan vast.

[slotblok] Zin om te beginnen? Solliciteer in 2 minuten, zonder cv of motivatiebrief. We bellen je binnen 24 uur. Liever eerst iemand spreken? App of bel ons.

---

# item: variant:promotor:B
content_hash: 8a0be7d1544c2f80befe1dd75f546b7b
Hypothese van deze variant: Als de grote gele knop een appje start in plaats van het formulier te openen, nemen meer bezoekers contact op (formulier, appen of bellen), omdat een appje minder moeite kost dan een formulier. Het formulier en bellen staan er direct onder.

Gelijk aan variant A van deze functie, behalve:
- lead_contact: "app"
- hero.whatsapp: "Stuur ons een appje"
- hero.cta_note: "Vraag wat je wilt weten. Een cv is niet nodig."
