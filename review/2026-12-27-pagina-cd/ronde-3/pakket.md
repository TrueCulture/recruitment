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
We meten hoe deze pagina's worden gebruikt, zodat we ze kunnen verbeteren: welke pagina je bekijkt, hoe ver je leest, op welke knoppen, links en vragen je klikt, of je een telefoon of computer gebruikt en via welke link je kwam. Je ziet één van de versies van een pagina die we met elkaar vergelijken. Daarvoor plaatsen we twee cookies: één met een willekeurig nummer (90 dagen) en één die onthoudt via welke link je kwam (tot je de browser sluit). In die meting staat geen naam, e-mailadres of IP-adres, en er zijn geen advertentie- of volgcookies van andere partijen. Vraagt je browser om niet gevolgd te worden, dan meten we niets en plaatsen we geen cookies. Je kunt de meting ook zelf uitzetten met de link hieronder: dan onthouden we alleen die keuze, in één cookie (1 jaar). We bewaren deze metingen 12 maanden. Solliciteer je, dan geven we aan het sollicitatieformulier door via welke pagina, versie en link je kwam. Op deze pagina's vul je geen gegevens in: dat doe je pas op het sollicitatieformulier van True Culture. App of bel je ons, dan zien we je telefoonnummer. Vragen over deze meting? Mail of app ons.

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

# item: variant:promotor:C
content_hash: 3a642d8d9bea3f854f16369161c73e63
Hypothese van deze variant: Controle: de grote gele knop opent het sollicitatieformulier; appen en bellen staan er direct onder.

Titel in Google: Vacature promotor in Groningen: bijbaan of fulltime
Omschrijving in Google: Als promotor in Groningen krijg je een vast uurloon plus provisie. Geen ervaring of cv nodig: je krijgt gratis training. Solliciteer in 2 minuten.
Tekst op de tegel van de regio, op de overzichtspagina: Met je team op pad naar verschillende locaties. Bijbaan of fulltime, met een vast uurloon.

[boven de kop] Promotor · Groningen
[kop] €300+ per dag *als promotor*
[intro] *Je krijgt een vast uurloon, met provisie erbovenop. Wat je op een dag verdient, hangt af van je resultaat.* Met je team ga je op pad naar verschillende locaties in Groningen. Je voert gesprekken en helpt mensen om klant te worden.
[knop] Solliciteer in 2 minuten
[onder de knop] Geen cv nodig. We bellen je binnen 24 uur.
[daaronder twee even grote knoppen naast elkaar] App ons (WhatsApp) | Bel ons (op een groot scherm met het nummer erbij)
[vinkjes] Bijbaan of fulltime | Geen ervaring nodig, gratis training | Gezellig team, met uitjes en borrels
[kernpunten] Functie: Promotor (m/v/x) | Waar: Verschillende locaties in Groningen | Dagen per week: 1 à 2, 3 à 4 of fulltime | Verdienen: Vast uurloon plus provisie

## Over de functie
Als promotor ga je met je team op pad naar verschillende locaties. Je spreekt mensen aan, maakt ze nieuwsgierig en vertelt over een product, dienst of organisatie van een van onze opdrachtgevers. Heeft iemand interesse, dan help je diegene om klant te worden.
Je werkt nooit alleen en je krijgt coaching. Niet iedereen zegt ja, en dat is normaal.
We zijn een marketingbureau uit Groningen en werken in Groningen, Friesland en Drenthe. Op wat voor plekken je mensen aanspreekt en welke projecten er nu lopen, vertellen we je in het eerste telefoongesprek. Je zit dan nog nergens aan vast.

## Wat je verdient
(opvallend blok met een gele rand)
Je bent in loondienst en krijgt een vast uurloon, ook op een dag waarop niemand ja zegt. Daarbovenop krijg je provisie: extra geld dat afhangt van hoeveel mensen er via jou klant worden. Haal je je doel, dan komt er een bonus bij.
Je kunt €300+ op een dag verdienen, maar dat is geen vast bedrag. Wat je verdient, hangt af van je resultaat: bij 4 nieuwe klanten op een dag is dat €320. In het eerste gesprek rekenen we samen uit wat voor jou realistisch is, met je vaste uurloon en provisie.
Je uurloon hangt af van je leeftijd. Bel of app ons, dan vertellen we wat het voor jou is.

[boven de lijsten, klein] De vacature   [kop boven de lijsten] Dit kun je verwachten

## Wat je krijgt
- Een baan in loondienst met een vast uurloon, als bijbaan of fulltime
- Een bonus als je je doel haalt
- Veel gratis training: goede gesprekken voeren en mensen overtuigen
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
- Je durft mensen aan te spreken en een nee neem je niet persoonlijk
- Je vindt het leuk om met mensen in gesprek te gaan
- Je spreekt goed Nederlands
- Geen ervaring of cv nodig

## Zo ziet je werkdag eruit   (kopje erboven: Van begin tot eind)
1. Samen van start: Je begint de dag met je team. Je hoort waar jullie naartoe gaan en wat het plan is.
2. In gesprek: Op locatie spreek je mensen aan en maak je een praatje. Een nee hoort erbij.
3. Samen afsluiten: Aan het eind kijk je met je team terug: wat ging goed, wat kan beter en wat heb je verdiend?

## Zo ga je aan de slag   (kopje erboven: Solliciteren)
1. Solliciteer, app of bel: Solliciteren duurt 2 minuten en kan zonder cv. Je vult je naam, telefoonnummer, e-mailadres, woonplaats en dagen per week in. Appen of bellen mag ook: noem dan je naam, je woonplaats en hoeveel dagen per week je kunt werken.
2. Het eerste gesprek: Zodra we je gegevens hebben, bellen we je binnen 24 uur. We vertellen hoe het werk eruitziet, op wat voor plekken je komt en wat je verdient. Je kunt al je vragen stellen.
3. Kennismaken: We spreken af en kijken samen of het werk bij je past. Eerlijk en zonder verplichtingen.
4. Je eerste dag: Je begint met een training over gesprekken voeren en over het project waar je aan werkt. Daarna ga je met je team op pad.

## Goed om te weten
V: Heb ik ervaring nodig?
A: Nee. Je krijgt een gratis training over gesprekken voeren en over het project waar je aan werkt. Onderweg krijg je tips van ervaren collega's. Wat je wel nodig hebt: energie, een open houding en zin om te leren.
V: Wat voor werk is het?
A: Je gaat op pad en spreekt mensen aan. Je vertelt over een product, dienst of organisatie van een van onze opdrachtgevers. Heeft iemand interesse, dan help je diegene om klant te worden. Het werk is op locatie, niet online. Hoe dat precies gaat, vertellen we je in het eerste gesprek.
V: Waar ga ik werken?
A: Op verschillende locaties in Groningen, altijd met je team. We zijn gevestigd in Groningen en werken in de provincies Groningen, Friesland en Drenthe. Op wat voor plekken je aan de slag gaat en waar je team verzamelt, vertellen we je in het eerste gesprek, aan de telefoon. Wil je het nu al weten? App of bel ons.
V: Verdien ik elke dag hetzelfde?
A: Nee. Je vaste uurloon krijg je ook op een dag waarop niemand ja zegt, maar je provisie hangt af van je resultaat. €300+ per dag is dus geen vast bedrag. Wil je weten wat voor jou realistisch is? App of bel ons, dan rekenen we het samen uit.
V: Krijg ik een vast uurloon?
A: Ja. Je bent in loondienst en krijgt een vast uurloon, ook op een dag waarop niemand ja zegt. Daarbovenop kun je provisie en een bonus krijgen: die hangen af van je resultaat. Hoe hoog je uurloon is, hangt af van je leeftijd: bel of app ons, dan vertellen we wat het voor jou is.
V: Wat als mensen nee zeggen?
A: Dat hoort erbij. Je leert om een nee niet persoonlijk op te vatten en je team houdt je scherp en gemotiveerd.
V: Kan ik dit als bijbaan doen?
A: Ja, ook naast je studie of een andere baan. Laat ons weten hoeveel dagen per week je beschikbaar bent, dan kijken we samen wat past.
V: Voor welke opdrachtgevers werk ik?
A: We werken voor verschillende opdrachtgevers. Welke projecten er nu lopen, hoor je in het eerste gesprek.
V: Hoe snel hoor ik iets?
A: Zodra we je gegevens hebben, bellen we je binnen 24 uur. Dat geldt ook als je ze appt: je naam, je woonplaats en hoeveel dagen per week je kunt werken.
[onder de vragen] Staat je vraag er niet tussen, bijvoorbeeld over werktijden of wanneer je wordt uitbetaald? App of bel ons, of stel hem in het eerste gesprek. Je zit nergens aan vast.

[slotblok] Zin om te beginnen? Solliciteer in 2 minuten, zonder cv of motivatiebrief: dan bellen we je binnen 24 uur. Liever eerst een vraag stellen? App of bel ons.

---

# item: variant:promotor:D
content_hash: 671a6be37961fcde1076083c17f89409
Hypothese van deze variant: Als de grote gele knop een appje start in plaats van het formulier te openen, nemen meer bezoekers contact op (formulier, appen of bellen), omdat een appje minder moeite kost dan een formulier. De gele knop in de bovenbalk en de tekst bij de knoppen gaan mee. Het formulier en bellen staan er steeds direct onder.

Gelijk aan variant C van deze functie, behalve:
- lead_contact: "app"
- hero.whatsapp: "Stuur ons een appje"
- hero.cta_note: "Je bericht staat al klaar. Geen cv nodig."
- closing.text: "Stuur ons een appje en vraag wat je wilt weten. Of solliciteer in 2 minuten, zonder cv: dan bellen we je binnen 24 uur."
