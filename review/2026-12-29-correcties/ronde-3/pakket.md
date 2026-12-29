# Beoordelingspakket

Elk onderdeel heeft een naam (`item`) en een `content_hash`. Neem beide letterlijk over in je oordeel.
De vacaturepagina's staan hier met Groningen ingevuld; op de site wordt de regio per pagina ingevuld:
Groningen, Friesland, Drenthe, of Noord-Nederland (de pagina waar alle posts en berichten naar verwijzen).

Experiment: De grote knop: het formulier (G) tegenover een appje (H)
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
[blok onder de tegels] Solliciteer direct Als promotor spreek je zelf mensen aan. Op wat voor plekken dat is, hoor je in het eerste gesprek. Iedereen is welkom: vrouw, man of x. Solliciteren duurt 2 minuten. Zodra we je naam en nummer hebben, bellen we je binnen 24 uur. Liever eerst een vraag stellen? App of bel ons.
[knop] Solliciteer in 2 minuten   [direct onder de knop] Geen cv nodig.   [daaronder twee even grote knoppen] App ons | Bel ons   [rechtsboven] dezelfde twee, op een telefoon als rond pictogram

## Voettekst op elke pagina (geen eigen item; meld problemen bij de vacaturepagina's)
[kolom 1] True Culture Marketing: Marketingbureau uit Groningen. Met ons team van promotors gaan we op pad in heel Noord-Nederland.
[kolom 3] Alle vacatures / Website van True Culture / Privacyverklaring
We meten hoe deze pagina's worden gebruikt, zodat we ze kunnen verbeteren: welke pagina je bekijkt, hoe ver je leest, op welke knoppen, links en vragen je klikt, of je een telefoon of computer gebruikt en via welke link je kwam. Je ziet één van de versies van een pagina die we met elkaar vergelijken. Daarvoor plaatsen we twee cookies: één met een willekeurig nummer (90 dagen) en één die onthoudt via welke link je kwam (tot je de browser sluit). In die meting staat geen naam, e-mailadres of IP-adres, en er zijn geen advertentie- of volgcookies van andere partijen. Vraagt je browser om niet gevolgd te worden, dan meten we niets en plaatsen we geen cookies. Je kunt de meting ook zelf uitzetten met de link hieronder: dan onthouden we alleen die keuze, in één cookie (1 jaar). We bewaren deze metingen 12 maanden. Solliciteer je op deze pagina, dan mailen we wat je invult naar ons team. We zetten erbij welke pagina en versie je zag en via welke link je kwam. De meting telt je sollicitatie mee: wanneer, vanaf welke pagina, versie en link, en op wat voor apparaat. Wat je invult, staat daar niet in, wel een kenmerk dat ook in die e-mail staat. Meten we je niet, dan staat in die e-mail alleen wat je invult en welke vacature je zag. We tellen dan alleen dat er die dag een sollicitatie was. App of bel je ons, dan zien we je telefoonnummer. Wat we met de gegevens van je sollicitatie doen, staat in onze privacyverklaring. Vragen over deze meting? Mail of app ons.

## Vaste teksten van de site (staan in site/lib/render.js, niet in de hash; meld problemen bij de vacaturepagina's)
[bovenbalk] gele knop: bij "form" "Solliciteer", bij "app" "App ons"   [kruimelpad] Vacatures / functie / regio
[regel boven "Goed om te weten"] Veelgestelde vragen
[eerste scherm, volgorde op een telefoon] de grote gele knop, direct daaronder de regel die erbij hoort, daaronder twee even grote knoppen voor de andere twee manieren om contact op te nemen
[lead_contact] welke knop de grote gele is: "form" = het sollicitatieformulier (daaronder appen en bellen), "app" = WhatsApp (daaronder "Solliciteer" en bellen). Zo ook halverwege de pagina, in het slotblok en in de plakbalk
[formulier, opent op de pagina zelf achter elke knop "Solliciteer"] Solliciteer als promotor. Laat je naam en nummer achter, dan bellen we je binnen 24 uur. Een cv is niet nodig.   [velden] Je naam | Je telefoonnummer | Je woonplaats (mag je overslaan) | Dagen per week (mag je overslaan)   [knop] Verstuur mijn sollicitatie   [daaronder] Liever eerst appen? App ons. We gebruiken je gegevens alleen voor je sollicitatie. Lees onze privacyverklaring.   [na het versturen] Gelukt! Je sollicitatie is verstuurd. We bellen je binnen 24 uur, ook in het weekend. Houd je telefoon dus bij de hand.
[plakbalk onderaan op een telefoon] bij "form": knop "Solliciteer" en twee ronde pictogrammen, WhatsApp (voorgelezen als "App ons via WhatsApp") en telefoon ("Bel ons: +31 6 42787443"). Bij "app": knop "App ons", knop "Solliciteer" en het pictogram van de telefoon
[vooringevuld WhatsApp-bericht] Hoi! Ik zag de vacature {functie} in {stad} en wil graag meer weten. / Hoi! Ik zag jullie vacatures en wil graag meer weten.
[slotblok, onder de drie knoppen, alleen als site.links een adres deel-<regio> heeft] Ken je iemand die dit leuk vindt? [link met het pictogram van WhatsApp] Stuur het door via WhatsApp   [bericht dat dan klaarstaat] Is dit iets voor jou? Promotor bij True Culture in Groningen, als bijbaan of fulltime: https://werk.trueculture.nl/deel-groningen
[voorbeeld bij een gedeelde link, op elke pagina gelijk] op het beeld: €300+ per dag als promotor. Vast uurloon, met provisie erbovenop. Wat je op een dag verdient, hangt af van je resultaat.   [zin onder het beeld] Je spreekt mensen aan, maakt ze enthousiast en helpt ze om klant te worden. Vast uurloon plus provisie. Altijd met je team, geen ervaring of cv nodig.
[pagina bestaat niet] Deze pagina bestaat niet. De vacature die je zoekt is er niet (meer). Bekijk de vacatures die nu openstaan.
[geen vacatures] Er staan op dit moment geen vacatures open. Kijk binnenkort nog eens.

---

# item: variant:promotor:G
content_hash: 31e2b237f7f5ca9a107bc6529dcd4e28
Hypothese van deze variant: Controle: de grote gele knop opent het sollicitatieformulier; appen en bellen staan er direct onder.

Titel in Google: Vacature promotor in Groningen: bijbaan of fulltime
Omschrijving in Google: Als promotor in Groningen krijg je een vast uurloon plus provisie. Geen ervaring of cv nodig: je krijgt gratis training. Solliciteer in 2 minuten.
Tekst op de tegel van de regio, op de overzichtspagina: Met je team op pad naar verschillende locaties. Bijbaan of fulltime, met een vast uurloon.

[boven de kop] Promotor · Groningen
[kop] €300+ per dag *als promotor*
[intro] *Je krijgt een vast uurloon, met provisie erbovenop. Wat je op een dag verdient, hangt af van je resultaat.* Met je team ga je op pad naar verschillende locaties in Groningen. Je voert gesprekken, maakt mensen enthousiast en helpt ze om klant te worden.
[knop] Solliciteer in 2 minuten
[onder de knop] Geen cv nodig. We bellen je binnen 24 uur.
[daaronder twee even grote knoppen naast elkaar] App ons (WhatsApp) | Bel ons (op een groot scherm met het nummer erbij)
[vinkjes] Bijbaan of fulltime | Geen ervaring nodig, gratis training | Gezellig team, met uitjes en borrels
[kernpunten] Waar: Verschillende locaties in heel Groningen | Werktijden: 9.00 tot 15.00 uur, weekend kan ook | Dagen per week: 1 à 2, 3 à 4 of fulltime | Verdienen: Vast uurloon plus provisie

## Over de functie
Als promotor ga je met je team op pad naar verschillende locaties. Je stapt zelf op mensen af en begint een gesprek. Je maakt ze enthousiast voor een product of dienst van een van onze opdrachtgevers en helpt ze om klant te worden.
Vind je het leuk om mensen te overtuigen en ga je voor resultaat? Dan zit je hier goed. Je krijgt gratis training en coaching, en je werkt nooit alleen.
We zijn een marketingbureau uit Groningen. In het eerste telefoongesprek vertellen we je op wat voor plekken je komt en welke projecten er nu lopen. Iedereen is welkom: vrouw, man of x.

## Wat je verdient
(opvallend blok met een gele rand)
Je krijgt een vast uurloon, met provisie erbovenop. Wat je verdient, hangt af van je resultaat. Bijvoorbeeld: bij 4 klanten op een dag zit je op €320. Dat kan per leeftijd verschillen.
Je vaste uurloon krijg je ook op een dag waarop je niks verkoopt. Worden er via jou mensen klant, dan krijg je daar provisie voor. Haal je je doel, dan komt er een bonus bij.
Je uurloon hangt af van je leeftijd. Bel of app ons, dan vertellen we wat het voor jou is.

[boven de lijsten, klein] De vacature   [kop boven de lijsten] Dit kun je verwachten

## Wat je krijgt
- Een baan in loondienst, als bijbaan of fulltime
- Een vast uurloon, met provisie erbovenop
- Een bonus als je je doel haalt
- Gratis training en coaching van ervaren collega's
- Een gezellig team, met bedrijfsuitjes en borrels
- Doorgroeimogelijkheden

## Wat je doet
- Met je team op pad naar verschillende locaties
- Mensen aanspreken
- Vertellen over het aanbod van een van onze opdrachtgevers

## Wat we vragen
- Energie, een open houding en zin om te leren
- Je durft mensen aan te spreken en vindt het leuk om ze te overtuigen
- Je gaat voor resultaat
- Je spreekt goed Nederlands
- In principe ben je 16 jaar of ouder: jonger mag je volgens de wet maar beperkt werken
- Geen ervaring of cv nodig

## Zo ziet je werkdag eruit   (kopje erboven: Van begin tot eind)
1. Samen van start: Je begint de dag met je team. Je hoort waar jullie naartoe gaan en wat het plan is.
2. In gesprek: Je spreekt mensen aan en maakt een praatje. Je vertelt over het aanbod, maakt ze enthousiast en helpt ze om klant te worden.
3. Samen afsluiten: Aan het eind kijk je met je team terug: wat ging goed, wat kan beter en wat heb je verdiend? We sluiten de dag af met een lekkere borrel!

## Zo ga je aan de slag   (kopje erboven: Solliciteren)
1. Solliciteer, app of bel: Solliciteren duurt 2 minuten en kan zonder cv. App of bel je ons? Noem dan je naam, je woonplaats en hoeveel dagen per week je kunt werken.
2. Het eerste gesprek: Zodra we je gegevens hebben, bellen we je binnen 24 uur, ook in het weekend. Je hoort hoe het werk eruitziet, op wat voor plekken je komt en wat je uurloon is.
3. Kennismaken: We spreken af en kijken samen of het werk en het team bij je passen.
4. Je eerste dag: Je begint met een training. Daarna ga je met je team op pad.

## Goed om te weten
V: Heb ik ervaring nodig?
A: Nee. Je krijgt gratis training over gesprekken voeren en over het project waar je aan werkt. Wat je wel nodig hebt: energie, een open houding en zin om te leren.
V: Hoe word ik hier goed in?
A: Je krijgt gratis training en coaching van ervaren collega's. Je leert hoe je mensen enthousiast maakt en overtuigt, ook als ze eerst twijfelen. En je team houdt je scherp en gemotiveerd.
V: Waar ga ik werken?
A: Op verschillende locaties in heel Groningen, en altijd met je team. Het is dus geen online marketing. We zijn gevestigd in Groningen en werken in de provincies Groningen, Friesland en Drenthe. Op wat voor plekken je komt en waar je team verzamelt, vertellen we je in het eerste gesprek. Wil je het nu al weten? App of bel ons.
V: Op welke dagen en tijden werk ik?
A: In principe kun je elke dag werken, dus ook in het weekend, van 9.00 tot 15.00 uur. Avonddiensten zijn eventueel ook mogelijk. Laat ons weten hoeveel dagen per week je beschikbaar bent, dan kijken we samen wat past.
V: Kan ik dit als bijbaan doen?
A: Ja, ook naast je studie of een andere baan. Het kan vanaf 1 à 2 dagen per week.
V: Verdien ik elke dag hetzelfde?
A: Nee. Je vaste uurloon krijg je ook op een dag waarop je niks verkoopt. Je provisie hangt af van je resultaat, dus de ene dag verdien je meer dan de andere. Wil je weten wat jouw uurloon is? App of bel ons.
V: Hoe oud moet ik zijn?
A: In principe kun je vanaf 16 jaar bij ons beginnen. Jonger mag je volgens de wet maar beperkt werken. Tot je 18 bent, gelden er extra regels, vooral voor werktijden. Wat er voor jou kan, vertellen we je in het eerste gesprek.
V: Voor welke opdrachtgevers werk ik?
A: We werken voor verschillende opdrachtgevers. Welke projecten er nu lopen, hoor je in het eerste gesprek.
V: Hoe snel hoor ik iets?
A: Zodra we je gegevens hebben, bellen we je binnen 24 uur, ook in het weekend. Dat geldt ook als je ze appt: je naam, je woonplaats en hoeveel dagen per week je kunt werken.
[onder de vragen] Staat je vraag er niet tussen, bijvoorbeeld over vervoer of wanneer je wordt uitbetaald? App of bel ons, of stel hem in het eerste gesprek.

[slotblok] Zin om te beginnen? Solliciteer in 2 minuten, zonder cv of motivatiebrief: dan bellen we je binnen 24 uur. Liever eerst een vraag stellen? App of bel ons.

---

# item: variant:promotor:H
content_hash: 045421c1268fe2b5e1f614ee8310fae7
Hypothese van deze variant: Als de grote gele knop een appje start in plaats van het formulier te openen, nemen meer bezoekers contact op (formulier, appen of bellen), omdat een appje minder moeite kost dan een formulier. De gele knop in de bovenbalk en de tekst bij de knoppen gaan mee. Het formulier en bellen staan er steeds direct onder.

Gelijk aan variant G van deze functie, behalve:
- lead_contact: "app"
- hero.whatsapp: "Stuur ons een appje"
- hero.cta_note: "Je bericht staat al klaar. Geen cv nodig."
- closing.text: "Stuur ons een appje en vraag wat je wilt weten. Of solliciteer in 2 minuten, zonder cv: dan bellen we je binnen 24 uur."

---

# item: variant:bijbaan:G
content_hash: 5fe17bde2dd9cb64cd17dec622037afd
Hypothese van deze variant: Controle: de grote gele knop opent het sollicitatieformulier; appen en bellen staan er direct onder.

Titel in Google: Bijbaan in Groningen als promotor: 1 à 2 dagen per week
Omschrijving in Google: Bijbaan in Groningen, vanaf 1 à 2 dagen per week. Als promotor spreek je mensen aan en help je ze om klant te worden. Vast uurloon plus provisie.
Tekst op de tegel van de regio, op de overzichtspagina: Als promotor met je team op pad, vanaf 1 à 2 dagen per week. Met een vast uurloon.

[boven de kop] Bijbaan · Groningen
[kop] €300+ per dag *als promotor*
[intro] *Je krijgt een vast uurloon, met provisie erbovenop. Wat je op een dag verdient, hangt af van je resultaat.* Als promotor spreek je mensen aan en help je ze om klant te worden, op verschillende locaties in Groningen. Dat kan als bijbaan, vanaf 1 à 2 dagen per week.
[knop] Solliciteer in 2 minuten
[onder de knop] Geen cv nodig. We bellen je binnen 24 uur.
[daaronder twee even grote knoppen naast elkaar] App ons (WhatsApp) | Bel ons (op een groot scherm met het nummer erbij)
[vinkjes] Naast je studie of baan | Geen ervaring nodig, gratis training | Gezellig team, met uitjes en borrels
[kernpunten] Dagen per week: Vanaf 1 à 2, fulltime kan ook | Werktijden: 9.00 tot 15.00 uur, weekend kan ook | Waar: Verschillende locaties in de provincie Groningen | Verdienen: Vast uurloon plus provisie

## Werken naast je studie of baan
Je kunt aan de slag vanaf 1 à 2 dagen per week. Werken kan in principe elke dag van 9.00 tot 15.00 uur, dus ook in het weekend. Avonddiensten zijn eventueel ook mogelijk.
Laat weten hoeveel dagen je kunt, dan kijken we samen wat past.

## Over de functie
Als promotor ga je met je team op pad naar verschillende locaties. Je stapt zelf op mensen af en begint een gesprek. Je maakt ze enthousiast voor een product of dienst van een van onze opdrachtgevers en helpt ze om klant te worden.
Vind je het leuk om mensen te overtuigen en ga je voor resultaat? Dan zit je hier goed. Je krijgt gratis training en coaching, en je werkt nooit alleen.
We zijn een marketingbureau uit Groningen. In het eerste telefoongesprek vertellen we je op wat voor plekken je komt en welke projecten er nu lopen. Iedereen is welkom: vrouw, man of x.

## Wat je verdient
(opvallend blok met een gele rand)
Je krijgt een vast uurloon, met provisie erbovenop. Wat je verdient, hangt af van je resultaat. Bijvoorbeeld: bij 4 klanten op een dag zit je op €320. Dat kan per leeftijd verschillen.
Je vaste uurloon krijg je ook op een dag waarop je niks verkoopt. Worden er via jou mensen klant, dan krijg je daar provisie voor. Haal je je doel, dan komt er een bonus bij.
Je uurloon hangt af van je leeftijd. Bel of app ons, dan vertellen we wat het voor jou is.

[boven de lijsten, klein] De vacature   [kop boven de lijsten] Dit kun je verwachten

## Wat je krijgt
- Een baan in loondienst, als bijbaan of fulltime
- Een vast uurloon, met provisie erbovenop
- Een bonus als je je doel haalt
- Gratis training en coaching van ervaren collega's
- Een gezellig team, met bedrijfsuitjes en borrels
- Doorgroeimogelijkheden

## Wat we vragen
- Energie, een open houding en zin om te leren
- Je durft mensen aan te spreken en vindt het leuk om ze te overtuigen
- Je gaat voor resultaat
- Je spreekt goed Nederlands
- In principe ben je 16 jaar of ouder: jonger mag je volgens de wet maar beperkt werken
- Geen ervaring of cv nodig

## Zo ziet je werkdag eruit   (kopje erboven: Van begin tot eind)
1. Samen van start: Je begint de dag met je team. Je hoort waar jullie naartoe gaan en wat het plan is.
2. In gesprek: Je spreekt mensen aan en maakt een praatje. Je vertelt over het aanbod, maakt ze enthousiast en helpt ze om klant te worden.
3. Samen afsluiten: Aan het eind kijk je met je team terug: wat ging goed, wat kan beter en wat heb je verdiend? We sluiten de dag af met een lekkere borrel!

## Zo ga je aan de slag   (kopje erboven: Solliciteren)
1. Solliciteer, app of bel: Solliciteren duurt 2 minuten en kan zonder cv. App of bel je ons? Noem dan je naam, je woonplaats en hoeveel dagen per week je kunt werken.
2. Het eerste gesprek: Zodra we je gegevens hebben, bellen we je binnen 24 uur, ook in het weekend. Je hoort hoe het werk eruitziet, op wat voor plekken je komt en wat je uurloon is.
3. Kennismaken: We spreken af en kijken samen of het werk en het team bij je passen.
4. Je eerste dag: Je begint met een training. Daarna ga je met je team op pad.

## Goed om te weten
V: Heb ik ervaring nodig?
A: Nee. Je krijgt gratis training over gesprekken voeren en over het project waar je aan werkt. Wat je wel nodig hebt: energie, een open houding en zin om te leren.
V: Hoe word ik hier goed in?
A: Je krijgt gratis training en coaching van ervaren collega's. Je leert hoe je mensen enthousiast maakt en overtuigt, ook als ze eerst twijfelen. En je team houdt je scherp en gemotiveerd.
V: Waar ga ik werken?
A: Op verschillende locaties in de provincie Groningen, en altijd met je team. Het is dus geen online marketing. We zijn gevestigd in Groningen en werken in de provincies Groningen, Friesland en Drenthe. Op wat voor plekken je komt en waar je team verzamelt, vertellen we je in het eerste gesprek. Wil je het nu al weten? App of bel ons.
V: Verdien ik elke dag hetzelfde?
A: Nee. Je vaste uurloon krijg je ook op een dag waarop je niks verkoopt. Je provisie hangt af van je resultaat, dus de ene dag verdien je meer dan de andere. Wil je weten wat jouw uurloon is? App of bel ons.
V: Hoe oud moet ik zijn?
A: In principe kun je vanaf 16 jaar bij ons beginnen. Jonger mag je volgens de wet maar beperkt werken. Tot je 18 bent, gelden er extra regels, vooral voor werktijden. Wat er voor jou kan, vertellen we je in het eerste gesprek.
V: Voor welke opdrachtgevers werk ik?
A: We werken voor verschillende opdrachtgevers. Welke projecten er nu lopen, hoor je in het eerste gesprek.
V: Hoe snel hoor ik iets?
A: Zodra we je gegevens hebben, bellen we je binnen 24 uur, ook in het weekend. Dat geldt ook als je ze appt: je naam, je woonplaats en hoeveel dagen per week je kunt werken.
[onder de vragen] Staat je vraag er niet tussen, bijvoorbeeld over vervoer of wanneer je wordt uitbetaald? App of bel ons, of stel hem in het eerste gesprek.

[slotblok] Zin om te beginnen? Solliciteer in 2 minuten, zonder cv of motivatiebrief: dan bellen we je binnen 24 uur. Liever eerst een vraag stellen? App of bel ons.

---

# item: variant:bijbaan:H
content_hash: c51527c594a01aa5ca201300eb87852a
Hypothese van deze variant: Als de grote gele knop een appje start in plaats van het formulier te openen, nemen meer bezoekers contact op (formulier, appen of bellen), omdat een appje minder moeite kost dan een formulier. De gele knop in de bovenbalk en de tekst bij de knoppen gaan mee. Het formulier en bellen staan er steeds direct onder.

Gelijk aan variant G van deze functie, behalve:
- lead_contact: "app"
- hero.whatsapp: "Stuur ons een appje"
- hero.cta_note: "Je bericht staat al klaar. Geen cv nodig."
- closing.text: "Stuur ons een appje en vraag wat je wilt weten. Of solliciteer in 2 minuten, zonder cv: dan bellen we je binnen 24 uur."

---

# item: post:indeed-promotor-friesland-3
content_hash: af54b4a8fa1345a4ebd1bfbe786640b0
Kanaal: indeed   Soort: job_listing   Hoort bij pagina: /werk/promotor-friesland

**title**: Promotor op locatie
**location**: Provincie Friesland
**job_type**: Parttime en fulltime, en ook bijbaan als dat in de lijst staat
**pay_field**: Vul geen bedrag in: het uurloon hangt af van de leeftijd. Kies bij aanvullende beloning "provisie" en "bonus" als Indeed daarnaar vraagt.
**description**

Als promotor ga je met je team op pad naar verschillende locaties in de provincie Friesland. Daar spreek je mensen aan en help je ze om klant te worden bij een van onze opdrachtgevers. Je krijgt een vast uurloon, met provisie erbovenop. Fulltime of als bijbaan, ook naast je studie of een andere baan. Geen ervaring of cv nodig: je krijgt gratis training.

Over de functie
Je maakt een praatje, vertelt over het product van een van onze opdrachtgevers, beantwoordt vragen en maakt mensen enthousiast. Heeft iemand interesse, dan help je diegene om klant te worden. Je werkt nooit alleen, en je krijgt coaching.

Op wat voor plekken je komt, waar je team verzamelt en welke projecten er nu lopen, vertellen we je in het eerste gesprek. Iedereen is welkom: vrouw, man of x.

Wat je verdient
Je krijgt een vast uurloon, ook op een dag waarop je niks verkoopt. Daarbovenop krijg je provisie: extra geld dat afhangt van hoeveel mensen er via jou klant worden. Wat je verdient, hangt af van je resultaat. Bijvoorbeeld: bij 4 klanten op een dag zit je op €320. Dat kan per leeftijd verschillen. Haal je je doel, dan komt er een bonus bij.

Hoe hoog je uurloon is, hangt af van je leeftijd. Dat hoor je in het eerste gesprek.

Wat je krijgt
- Een baan in loondienst met een vast uurloon, als bijbaan of fulltime
- Een bonus als je je doel haalt
- Veel gratis training: goede gesprekken voeren en mensen overtuigen
- Een gezellig team, met bedrijfsuitjes en borrels
- Coaching en tips van ervaren collega's
- Doorgroeimogelijkheden

Wat je doet
- Met je team op pad naar verschillende locaties
- Mensen aanspreken
- Vertellen over het aanbod van een van onze opdrachtgevers

Wat we vragen
- Je bent 16 jaar of ouder: jonger mag je volgens de wet maar beperkt werken
- Energie, een open houding en zin om te leren
- Je durft mensen aan te spreken en vindt het leuk om ze te overtuigen
- Je spreekt goed Nederlands
- Geen ervaring of cv nodig

Wanneer je werkt
Je kunt elke dag van de week werken, meestal van 9.00 tot 15.00 uur. Soms zijn er ook avonddiensten. We kijken samen welke dagen bij je passen.

Zo ziet je werkdag eruit
Je begint de dag met je team en hoort waar jullie naartoe gaan. Op locatie spreek je mensen aan. Aan het eind van de dag kijk je met je team terug: wat ging goed, wat kan beter en wat heb je verdiend? We sluiten de dag af met een lekkere borrel!

Solliciteren
Solliciteer direct via Indeed. Een cv of motivatiebrief is niet nodig. Geef aan hoeveel dagen per week je beschikbaar bent: 1 à 2 dagen, 3 à 4 dagen of fulltime. Zet je telefoonnummer erbij: we bellen je binnen 24 uur, ook in het weekend. In dat eerste gesprek vertellen we hoe het werk eruitziet en wat je uurloon is. Je kunt al je vragen stellen, bijvoorbeeld over vervoer en je contract. Daarna maken we kennis en kijken we samen of het werk bij je past.

**apply_method**: Solliciteren via Indeed, met meldingen naar het postvak van True Culture. Zet "cv verplicht" uit, maak "telefoonnummer" een verplichte vraag en voeg de vraag toe: "Hoeveel dagen per week ben je beschikbaar?"
**when_to_use**

Plaats deze vacature als jullie nu mensen zoeken in Friesland. De tekst volgt jullie eigen vacature voor Groningen, die sinds 28 december op Indeed staat.

Lees dit eerst. Indeed schrijft bij werk met provisie voor dat in de vacature staat op wat voor plekken je werkt en om welk product of welke dienst het gaat. Dat staat er niet in, omdat jullie dat zo willen, net als bij Groningen. Indeed liet Groningen toe, maar kan een vacature later nog verbergen, en dan misschien ook die van Groningen. Plaats hem pas als jullie daar ja op hebben gezegd: de agent heeft het gevraagd.

Gaat het team in Friesland vaker dan een enkele keer langs de deuren? Plaats hem dan nog niet en meld het aan de agent: dan komt er een tekst die klopt.

**posting_notes**: Het snelst: kies bij een nieuwe vacature "Eerdere vacature gebruiken als template" en neem die van Groningen. Zet de provincie Friesland erin als plaats en vervang de tekst door deze. Zie je die keuze niet, vul dan alles in zoals bij Groningen. Wil Indeed per se een stad of dorp, kies dan een plaats waar het team echt komt. Vraagt Indeed om te betalen of te sponsoren, stop dan en meld het aan de agent. Vraagt Indeed naar de soort beloning, kies dan: in loondienst, vast uurloon plus provisie en bonus. Vraagt Indeed naar uren per week, het aantal plekken of een startdatum, vul dan in wat klopt en niets op gevoel. Vraagt Indeed naar arbeidsvoorwaarden, vink dan alleen aan wat in de tekst staat: training, doorgroeien, uitjes en borrels. Krijgen jullie promotors reiskosten of pensioen? Vink dat dan ook aan en meld het aan de agent, dan kan het ook in de teksten. Weet je het niet zeker, laat het dan leeg. Maak de kopjes vet en de opsommingen tot lijstjes. Kijk na het plaatsen, en een dag later nog eens, of Indeed zelf een bedrag bij de titel toont: laat dat weghalen of haal de vacature offline, want daar staat geen uitleg bij. Plaats de functie één keer per provincie: dubbele of telkens ververste vacatures verbergt Indeed. Verbergt of verwijdert Indeed de vacature, herschrijf hem dan niet om de controle heen, maar meld het aan de agent. Laat hem na 30 dagen verlopen: daarna komt er voor deze provincie een nieuwe tekst. Elke sollicitatie komt als melding in het postvak; daaruit telt de agent ze, met de code indeed-promotor-friesland-3.

---

# item: post:indeed-promotor-drenthe-3
content_hash: e5d4aded6a3ad8e8fd4ff7196aa4f54f
Kanaal: indeed   Soort: job_listing   Hoort bij pagina: /werk/promotor-drenthe

**title**: Promotor op locatie
**location**: Provincie Drenthe
**job_type**: Parttime en fulltime, en ook bijbaan als dat in de lijst staat
**pay_field**: Vul geen bedrag in: het uurloon hangt af van de leeftijd. Kies bij aanvullende beloning "provisie" en "bonus" als Indeed daarnaar vraagt.
**description**

Als promotor ga je met je team op pad naar verschillende locaties in de provincie Drenthe. Daar spreek je mensen aan en help je ze om klant te worden bij een van onze opdrachtgevers. Je krijgt een vast uurloon, met provisie erbovenop. Fulltime of als bijbaan, ook naast je studie of een andere baan. Geen ervaring of cv nodig: je krijgt gratis training.

Over de functie
Je maakt een praatje, vertelt over het product van een van onze opdrachtgevers, beantwoordt vragen en maakt mensen enthousiast. Heeft iemand interesse, dan help je diegene om klant te worden. Je werkt nooit alleen, en je krijgt coaching.

Op wat voor plekken je komt, waar je team verzamelt en welke projecten er nu lopen, vertellen we je in het eerste gesprek. Iedereen is welkom: vrouw, man of x.

Wat je verdient
Je krijgt een vast uurloon, ook op een dag waarop je niks verkoopt. Daarbovenop krijg je provisie: extra geld dat afhangt van hoeveel mensen er via jou klant worden. Wat je verdient, hangt af van je resultaat. Bijvoorbeeld: bij 4 klanten op een dag zit je op €320. Dat kan per leeftijd verschillen. Haal je je doel, dan komt er een bonus bij.

Hoe hoog je uurloon is, hangt af van je leeftijd. Dat hoor je in het eerste gesprek.

Wat je krijgt
- Een baan in loondienst met een vast uurloon, als bijbaan of fulltime
- Een bonus als je je doel haalt
- Veel gratis training: goede gesprekken voeren en mensen overtuigen
- Een gezellig team, met bedrijfsuitjes en borrels
- Coaching en tips van ervaren collega's
- Doorgroeimogelijkheden

Wat je doet
- Met je team op pad naar verschillende locaties
- Mensen aanspreken
- Vertellen over het aanbod van een van onze opdrachtgevers

Wat we vragen
- Je bent 16 jaar of ouder: jonger mag je volgens de wet maar beperkt werken
- Energie, een open houding en zin om te leren
- Je durft mensen aan te spreken en vindt het leuk om ze te overtuigen
- Je spreekt goed Nederlands
- Geen ervaring of cv nodig

Wanneer je werkt
Je kunt elke dag van de week werken, meestal van 9.00 tot 15.00 uur. Soms zijn er ook avonddiensten. We kijken samen welke dagen bij je passen.

Zo ziet je werkdag eruit
Je begint de dag met je team en hoort waar jullie naartoe gaan. Op locatie spreek je mensen aan. Aan het eind van de dag kijk je met je team terug: wat ging goed, wat kan beter en wat heb je verdiend? We sluiten de dag af met een lekkere borrel!

Solliciteren
Solliciteer direct via Indeed. Een cv of motivatiebrief is niet nodig. Geef aan hoeveel dagen per week je beschikbaar bent: 1 à 2 dagen, 3 à 4 dagen of fulltime. Zet je telefoonnummer erbij: we bellen je binnen 24 uur, ook in het weekend. In dat eerste gesprek vertellen we hoe het werk eruitziet en wat je uurloon is. Je kunt al je vragen stellen, bijvoorbeeld over vervoer en je contract. Daarna maken we kennis en kijken we samen of het werk bij je past.

**apply_method**: Solliciteren via Indeed, met meldingen naar het postvak van True Culture. Zet "cv verplicht" uit, maak "telefoonnummer" een verplichte vraag en voeg de vraag toe: "Hoeveel dagen per week ben je beschikbaar?"
**when_to_use**

Plaats deze vacature als jullie nu mensen zoeken in Drenthe. De tekst volgt jullie eigen vacature voor Groningen, die sinds 28 december op Indeed staat.

Lees dit eerst. Indeed schrijft bij werk met provisie voor dat in de vacature staat op wat voor plekken je werkt en om welk product of welke dienst het gaat. Dat staat er niet in, omdat jullie dat zo willen, net als bij Groningen. Indeed liet Groningen toe, maar kan een vacature later nog verbergen, en dan misschien ook die van Groningen. Plaats hem pas als jullie daar ja op hebben gezegd: de agent heeft het gevraagd.

Gaat het team in Drenthe vaker dan een enkele keer langs de deuren? Plaats hem dan nog niet en meld het aan de agent: dan komt er een tekst die klopt.

**posting_notes**: Het snelst: kies bij een nieuwe vacature "Eerdere vacature gebruiken als template" en neem die van Groningen. Zet de provincie Drenthe erin als plaats en vervang de tekst door deze. Zie je die keuze niet, vul dan alles in zoals bij Groningen. Wil Indeed per se een stad of dorp, kies dan een plaats waar het team echt komt. Vraagt Indeed om te betalen of te sponsoren, stop dan en meld het aan de agent. Vraagt Indeed naar de soort beloning, kies dan: in loondienst, vast uurloon plus provisie en bonus. Vraagt Indeed naar uren per week, het aantal plekken of een startdatum, vul dan in wat klopt en niets op gevoel. Vraagt Indeed naar arbeidsvoorwaarden, vink dan alleen aan wat in de tekst staat: training, doorgroeien, uitjes en borrels. Krijgen jullie promotors reiskosten of pensioen? Vink dat dan ook aan en meld het aan de agent, dan kan het ook in de teksten. Weet je het niet zeker, laat het dan leeg. Maak de kopjes vet en de opsommingen tot lijstjes. Kijk na het plaatsen, en een dag later nog eens, of Indeed zelf een bedrag bij de titel toont: laat dat weghalen of haal de vacature offline, want daar staat geen uitleg bij. Plaats de functie één keer per provincie: dubbele of telkens ververste vacatures verbergt Indeed. Verbergt of verwijdert Indeed de vacature, herschrijf hem dan niet om de controle heen, maar meld het aan de agent. Laat hem na 30 dagen verlopen: daarna komt er voor deze provincie een nieuwe tekst. Elke sollicitatie komt als melding in het postvak; daaruit telt de agent ze, met de code indeed-promotor-drenthe-3.

---

# item: post:li-job-promotor-groningen-3
content_hash: e26203adad95c21d87362ef79785f6b1
Kanaal: linkedin_job   Soort: job_listing   Hoort bij pagina: /werk/promotor-groningen

**title**: Promotor
**location**: Groningen
**job_type**: Parttime (LinkedIn vraagt één keuze; dat fulltime ook kan, staat in de tekst)
**pay_field**: Vul geen loon in: het uurloon hangt af van de leeftijd.
**workplace**: Op locatie
**description**

Als promotor ga je met je team op pad naar verschillende locaties in de provincie Groningen. Daar spreek je mensen aan en help je ze om klant te worden bij een van onze opdrachtgevers. Je krijgt een vast uurloon, met provisie erbovenop. Fulltime of als bijbaan, ook naast je studie of een andere baan. Geen ervaring of cv nodig: je krijgt gratis training.

Over de functie
Je maakt een praatje, vertelt over het product van een van onze opdrachtgevers, beantwoordt vragen en maakt mensen enthousiast. Heeft iemand interesse, dan help je diegene om klant te worden. Je werkt nooit alleen, en je krijgt coaching.

Op wat voor plekken je komt, waar je team verzamelt en welke projecten er nu lopen, vertellen we je in het eerste gesprek. Iedereen is welkom: vrouw, man of x.

Wat je verdient
Je krijgt een vast uurloon, ook op een dag waarop je niks verkoopt. Daarbovenop krijg je provisie: extra geld dat afhangt van hoeveel mensen er via jou klant worden. Wat je verdient, hangt af van je resultaat. Bijvoorbeeld: bij 4 klanten op een dag zit je op €320. Dat kan per leeftijd verschillen. Haal je je doel, dan komt er een bonus bij.

Hoe hoog je uurloon is, hangt af van je leeftijd. Dat hoor je in het eerste gesprek.

Wat je krijgt
- Een baan in loondienst met een vast uurloon, als bijbaan of fulltime
- Een bonus als je je doel haalt
- Veel gratis training: goede gesprekken voeren en mensen overtuigen
- Een gezellig team, met bedrijfsuitjes en borrels
- Coaching en tips van ervaren collega's
- Doorgroeimogelijkheden

Wat je doet
- Met je team op pad naar verschillende locaties
- Mensen aanspreken
- Vertellen over het aanbod van een van onze opdrachtgevers

Wat we vragen
- Je bent 16 jaar of ouder: jonger mag je volgens de wet maar beperkt werken
- Energie, een open houding en zin om te leren
- Je durft mensen aan te spreken en vindt het leuk om ze te overtuigen
- Je spreekt goed Nederlands
- Geen ervaring of cv nodig

Wanneer je werkt
Je kunt elke dag van de week werken, meestal van 9.00 tot 15.00 uur. Soms zijn er ook avonddiensten. We kijken samen welke dagen bij je passen.

Zo ziet je werkdag eruit
Je begint de dag met je team en hoort waar jullie naartoe gaan. Op locatie spreek je mensen aan. Aan het eind van de dag kijk je met je team terug: wat ging goed, wat kan beter en wat heb je verdiend? We sluiten de dag af met een lekkere borrel!

Solliciteren
De knop om te solliciteren opent onze vacaturepagina. Daar solliciteer je in 2 minuten, zonder cv of motivatiebrief. Wil je eerst iets vragen, dan kun je ons daar ook appen of bellen. Zodra we je gegevens hebben, bellen we je binnen 24 uur, ook in het weekend. In dat eerste gesprek vertellen we hoe het werk eruitziet en wat je uurloon is. Je kunt al je vragen stellen, bijvoorbeeld over vervoer en je contract. Daarna maken we kennis en kijken we samen of het werk bij je past.

**apply_method**: Solliciteren op de website van het bedrijf (externe link). Kan dat bij een gratis vacature niet, vervang dan alles onder het kopje "Solliciteren" door de andere alinea hieronder.
**solliciteren_via_linkedin**: Solliciteer direct via LinkedIn. Een cv of motivatiebrief is niet nodig. Geef aan hoeveel dagen per week je beschikbaar bent: 1 à 2 dagen, 3 à 4 dagen of fulltime. Zet je telefoonnummer erbij: we bellen je binnen 24 uur, ook in het weekend. In dat eerste gesprek vertellen we hoe het werk eruitziet en wat je uurloon is. Je kunt al je vragen stellen, bijvoorbeeld over vervoer en je contract. Daarna maken we kennis en kijken we samen of het werk bij je past.
**when_to_use_solliciteren_via_linkedin**: Alleen als mensen via LinkedIn zelf solliciteren. Stel dan bij LinkedIn in: een cv is niet verplicht, het telefoonnummer wel. Voeg ook de vraag toe: "Hoeveel dagen per week ben je beschikbaar?"
**link_path**: /werk/promotor-groningen?utm_source=linkedin&utm_medium=job&utm_content=li-job-promotor-groningen-3
**posting_notes**: Open vlak voor het plaatsen de link op een telefoon, zonder wifi: openen de vacature en het formulier? Zo niet, plaats de vacature dan nog niet en meld het. Vraagt LinkedIn naar de soort beloning, kies dan: in loondienst, vast uurloon plus provisie en bonus. Maak de kopjes vet en de opsommingen tot lijstjes. Stelt LinkedIn vaardigheden voor, kies dan alleen wat in de tekst staat, zoals communicatie en samenwerken, en haal "sales" en "verkoop" weg. Kijk na het plaatsen, en een dag later nog eens, of LinkedIn zelf een bedrag toont: laat dat weghalen of haal de vacature offline. Vraagt LinkedIn om welk product of welke dienst het gaat, leg dat dan eerst aan het bedrijf voor: het bedrijf noemt dat liever niet. Solliciteren mensen via LinkedIn zelf, dan telt de agent die sollicitaties uit de meldingen, met deze code. Plaats precies deze tekst, met de hand. Stelt LinkedIn zelf een tekst voor, gebruik die dan niet. Er kan één gratis vacature tegelijk openstaan. Een andere regio kan pas als daar een eigen, goedgekeurde tekst voor is.

---

# item: post:li-profiel-4
content_hash: 304eeb39e4a02487bf731b7c83cafdd7
Kanaal: linkedin_page   Soort: profile

**name**: True Culture Marketing
**tagline**: Marketingbureau uit Groningen. Word promotor in heel Noord-Nederland: met je team op pad, als bijbaan of fulltime.
**about**

True Culture Marketing is een marketingbureau uit Groningen. We werken voor verschillende opdrachtgevers. Dat doen we met persoonlijk contact: onze promotors gaan in heel Noord-Nederland op verschillende locaties met mensen in gesprek.

Bij ons staat cultuur voorop. Een goed gesprek voer je alleen als je energie hebt, weet waar je over praat en je gesteund voelt door je team. Daarom investeren we in training en coaching.

Werken als promotor
- Je gaat met je team op pad naar verschillende locaties in Groningen, Friesland en Drenthe.
- Je spreekt mensen aan, maakt ze enthousiast voor een product of dienst van een van onze opdrachtgevers en helpt ze om klant te worden.
- Je krijgt een vast uurloon, ook op een dag waarop je niks verkoopt. Daarbovenop krijg je provisie, en die hangt af van je resultaat. Haal je je doel, dan krijg je een bonus.
- Je werkt in loondienst, fulltime of als bijbaan, ook naast je studie of een andere baan.
- Je hebt geen ervaring of cv nodig: je krijgt veel gratis training, vanaf je eerste dag.
- Je komt in een gezellig team, met bedrijfsuitjes, borrels en doorgroeimogelijkheden.
- Iedereen is welkom: vrouw, man of x.

Waar we voor staan
Eerlijk: geen mooie praatjes, wel duidelijke afspraken.
Samen: je staat er nooit alleen voor.
Groei: iedereen begint ergens, en je krijgt training en coaching.
Plezier: hard werken mag leuk zijn.

Meer weten of solliciteren
Je uurloon hangt af van je leeftijd. Bel of app ons op 06 42787443. Dan hoor je wat het voor jou is en op wat voor plekken je komt. Solliciteren kan ook via de knop bovenaan deze pagina. Dat duurt 2 minuten. Zodra we je gegevens hebben, bellen we je binnen 24 uur.

**industry**: Marketingdiensten
**specialties**: ["Promotie op locatie","Promotieteams","Persoonlijk contact"]
**button**: Website bezoeken
**link_path**: /werk/promotor-noord-nederland?utm_source=linkedin&utm_medium=social&utm_content=li-profiel-4
**posting_notes**: Adres van de pagina: true-culture-marketing (is dat bezet: trueculturemarketing). Websiteveld: https://trueculture.nl. Telefoonnummer van de pagina: +31 6 42787443. Vestigingsplaats: Groningen. Aangepaste knop 'Website bezoeken': het volledige adres dat bij dit profiel staat, met de code erachter. Bedrijfsgrootte: 2-10 medewerkers. Het bedrijfstype kiest het bedrijf zelf. Logo: het beeldmerk op zwart. Omslag: een teamfoto zodra die er is, anders de gele woordmerkbanner. Vraag collega's om de pagina te volgen en de eerste posts te delen: een nieuwe pagina heeft nog geen bereik. Delen doe je met 'Opnieuw posten' zonder eigen tekst: dan blijft het de oorspronkelijke post, met de link in de eerste reactie. Schrijf je er zelf iets bij, zet de link dan ook in je eigen eerste reactie.

---

# item: post:li-post-13-start
content_hash: 04087e9f61112d3fcdc3326693cb74db
Kanaal: linkedin_page   Soort: organic_post

**text**

€300+ per dag als promotor.
Vast uurloon, met provisie erbovenop: extra geld dat afhangt van hoeveel mensen er via jou klant worden. Wat je verdient, hangt af van je resultaat. Bijvoorbeeld: bij 4 klanten op een dag zit je op €320. Dat kan per leeftijd verschillen.

We zijn een marketingbureau uit Groningen en zoeken zo'n 10 nieuwe collega's in Groningen, Friesland en Drenthe. Je gaat met je team op pad naar verschillende locaties. Je spreekt mensen aan, maakt ze enthousiast voor een product of dienst van een van onze opdrachtgevers en helpt ze om klant te worden.

Wat je krijgt:
→ Werk in loondienst, als bijbaan of fulltime
→ Je vaste uurloon, ook op een dag waarop je niks verkoopt
→ Een bonus als je je doel haalt
→ Veel gratis training, vanaf je eerste dag
→ Een gezellig team, met bedrijfsuitjes en borrels
→ Doorgroeimogelijkheden

Vind je het leuk om mensen te overtuigen en ga je voor resultaat? Dan maken we graag kennis. Ervaring heb je niet nodig. Iedereen is welkom: vrouw, man of x.

Je uurloon hangt af van je leeftijd. Bel of app ons op 06 42787443. Dan hoor je wat het voor jou is en op wat voor plekken je komt.

Liever meteen solliciteren? Dat duurt 2 minuten, zonder cv. Zodra we je gegevens hebben, bellen we je binnen 24 uur. De links om te solliciteren en te appen staan in de eerste reactie.

#vacature #bijbaan #Groningen

**first_comment**

Bekijk de vacature en solliciteer in 2 minuten: [link]
Liever appen? https://wa.me/31642787443?text=Hoi%21%20Ik%20zag%20jullie%20post%20op%20LinkedIn%20en%20wil%20graag%20meer%20weten

**link_path**: /werk/promotor-noord-nederland?utm_source=linkedin&utm_medium=social&utm_content=li-post-13-start
**visual**: {"headline":"€300+ per dag","accent":"als promotor","sub":"Vast uurloon, met provisie erbovenop. Wat je op een dag verdient, hangt af van je resultaat. Met je team op pad en mensen enthousiast maken, in Groningen, Friesland en Drenthe.","footer":"Link in de eerste reactie","tag":"App of bel 06 42787443"}
**posting_notes**: De ongeveer 10 nieuwe collega's komen uit een antwoord van het bedrijf van 27 december 2026, voor de 30 dagen daarna. Plaats de post dus voor 26 januari 2027. Vraagt iemand hoe vaak je dat bedrag haalt, of twijfelt iemand of dit echt is? Antwoord dan met het vaste antwoord uit wa-antwoord-4. Open vlak voor het plaatsen de link uit de eerste reactie op een telefoon, zonder wifi: openen de vacature en het formulier? Zo niet, plaats de post dan nog niet en meld het. Zet de eerste reactie direct na het plaatsen onder de post en tik daarna zelf op allebei de links. Vul als alt-tekst van het beeld de tekst in die erop staat. Beantwoord appjes en gemiste oproepen dezelfde dag. Onder de post leest iedereen mee: antwoord kort en eerlijk, noem nooit een uurloon en vraag niemand naar zijn leeftijd. Schrijf bij een vraag over het uurloon: "Dat hangt af van je leeftijd. App of bel ons op 06 42787443, dan vertellen we wat het voor jou is." Vraagt iemand of het deur-aan-deur of verkoop is, antwoord dan meteen en eerlijk, met het vaste antwoord uit wa-antwoord-4. Schrijft iemand dat hij interesse heeft, antwoord dan meteen: "Leuk! App of bel ons op 06 42787443, of solliciteer via de link in de eerste reactie." Laat kritische reacties staan.

---

# item: post:li-post-14-werkdag
content_hash: c0cab937b9d30992f95b8fab4df791f6
Kanaal: linkedin_page   Soort: organic_post

**text**

Zo ziet je werkdag als promotor eruit.
Met je team op pad en mensen enthousiast maken. Bijbaan of fulltime, vast uurloon plus provisie.

1. Samen van start
Je begint de dag met je team. Je hoort waar jullie naartoe gaan en wat het plan is.

2. In gesprek
Op locatie spreek je mensen aan. Je maakt ze enthousiast voor een product of dienst van een van onze opdrachtgevers, beantwoordt vragen en helpt ze om klant te worden.

3. Samen afsluiten
Aan het eind van de dag kijk je met je team terug: wat ging goed, wat kan beter en wat heb je verdiend? We sluiten de dag af met een lekkere borrel!

Je werkt meestal van 9.00 tot 15.00 uur, vanaf 1 à 2 dagen per week. In principe kan dat elke dag, ook in het weekend. Soms zijn er ook avonddiensten. Je vaste uurloon krijg je ook op een dag waarop je niks verkoopt. Je provisie hangt af van je resultaat. Haal je je doel, dan komt er een bonus bij.

Ervaring heb je niet nodig: je krijgt gratis training en onderweg tips van ervaren collega's. Iedereen is welkom: vrouw, man of x.

We zijn een marketingbureau uit Groningen en zoeken promotors in Groningen, Friesland en Drenthe.

Je uurloon hangt af van je leeftijd. Bel of app ons op 06 42787443. Dan hoor je wat het voor jou is en op wat voor plekken je komt.

Liever meteen solliciteren? Dat duurt 2 minuten, zonder cv. Zodra we je gegevens hebben, bellen we je binnen 24 uur. De links om te solliciteren en te appen staan in de eerste reactie.

#vacature #bijbaan #NoordNederland

**first_comment**

Bekijk de vacature en solliciteer in 2 minuten: [link]
Liever appen? https://wa.me/31642787443?text=Hoi%21%20Ik%20zag%20jullie%20post%20op%20LinkedIn%20en%20wil%20graag%20meer%20weten

**link_path**: /werk/promotor-noord-nederland?utm_source=linkedin&utm_medium=social&utm_content=li-post-14-werkdag
**visual**: {"headline":"Een werkdag","accent":"als promotor","sub":"Met je team op pad, mensen enthousiast maken en samen afsluiten. In Groningen, Friesland en Drenthe. Vast uurloon, met provisie erbovenop.","footer":"Link in de eerste reactie","tag":"App of bel 06 42787443"}
**posting_notes**: Open vlak voor het plaatsen de link uit de eerste reactie op een telefoon, zonder wifi: openen de vacature en het formulier? Zo niet, plaats de post dan nog niet en meld het. Zet de eerste reactie direct na het plaatsen onder de post en tik daarna zelf op allebei de links. Vul als alt-tekst van het beeld de tekst in die erop staat. Beantwoord appjes en gemiste oproepen dezelfde dag. Onder de post leest iedereen mee: antwoord kort en eerlijk, noem nooit een uurloon en vraag niemand naar zijn leeftijd. Schrijf bij een vraag over het uurloon: "Dat hangt af van je leeftijd. App of bel ons op 06 42787443, dan vertellen we wat het voor jou is." Vraagt iemand of het deur-aan-deur of verkoop is, antwoord dan meteen en eerlijk, met het vaste antwoord uit wa-antwoord-4. Schrijft iemand dat hij interesse heeft, antwoord dan meteen: "Leuk! App of bel ons op 06 42787443, of solliciteer via de link in de eerste reactie." Laat kritische reacties staan.

---

# item: post:li-post-15-overtuigen
content_hash: 9d26c935389474f6b4c6e827be19058d
Kanaal: linkedin_page   Soort: organic_post

**text**

Hoe maak je iemand enthousiast die nog twijfelt?
Dat leer je bij ons als promotor. Ervaring heb je niet nodig.

Je gaat met je team op pad naar verschillende locaties. Je spreekt mensen aan, vertelt over een product of dienst van een van onze opdrachtgevers en helpt ze om klant te worden.

Zo word je er goed in:
→ Gratis training: hoe je een goed gesprek voert, mensen enthousiast maakt en ze overtuigt
→ Coaching en tips van ervaren collega's
→ Een team dat je scherp en gemotiveerd houdt

Wat je zelf meeneemt: energie, een open houding en zin om te leren.

Je krijgt een vast uurloon, ook op een dag waarop je niks verkoopt. Daarbovenop krijg je provisie, en die hangt af van je resultaat.

We zijn een marketingbureau uit Groningen en zoeken promotors in Groningen, Friesland en Drenthe, als bijbaan of fulltime. Iedereen is welkom: vrouw, man of x.

Je uurloon hangt af van je leeftijd. Bel of app ons op 06 42787443. Dan hoor je wat het voor jou is en op wat voor plekken je komt.

Liever meteen solliciteren? Dat duurt 2 minuten, zonder cv. Zodra we je gegevens hebben, bellen we je binnen 24 uur. De links om te solliciteren en te appen staan in de eerste reactie.

#vacature #bijbaan #Friesland

**first_comment**

Bekijk de vacature en solliciteer in 2 minuten: [link]
Liever appen? https://wa.me/31642787443?text=Hoi%21%20Ik%20zag%20jullie%20post%20op%20LinkedIn%20en%20wil%20graag%20meer%20weten

**link_path**: /werk/promotor-noord-nederland?utm_source=linkedin&utm_medium=social&utm_content=li-post-15-overtuigen
**visual**: {"headline":"Overtuigen","accent":"kun je leren","sub":"Word promotor in Groningen, Friesland of Drenthe. Met gratis training en coaching, een vast uurloon en provisie erbovenop.","footer":"Link in de eerste reactie","tag":"App of bel 06 42787443"}
**posting_notes**: Open vlak voor het plaatsen de link uit de eerste reactie op een telefoon, zonder wifi: openen de vacature en het formulier? Zo niet, plaats de post dan nog niet en meld het. Zet de eerste reactie direct na het plaatsen onder de post en tik daarna zelf op allebei de links. Vul als alt-tekst van het beeld de tekst in die erop staat. Beantwoord appjes en gemiste oproepen dezelfde dag. Onder de post leest iedereen mee: antwoord kort en eerlijk, noem nooit een uurloon en vraag niemand naar zijn leeftijd. Schrijf bij een vraag over het uurloon: "Dat hangt af van je leeftijd. App of bel ons op 06 42787443, dan vertellen we wat het voor jou is." Vraagt iemand of het deur-aan-deur of verkoop is, antwoord dan meteen en eerlijk, met het vaste antwoord uit wa-antwoord-4. Schrijft iemand dat hij interesse heeft, antwoord dan meteen: "Leuk! App of bel ons op 06 42787443, of solliciteer via de link in de eerste reactie." Laat kritische reacties staan.

---

# item: post:li-post-16-bijbaan
content_hash: 8f4bfb9da8d393bfda72c692b9a82da3
Kanaal: linkedin_page   Soort: organic_post

**text**

Een bijbaan naast je studie of je andere baan? Word promotor.
Met je team op pad en mensen enthousiast maken, vanaf 1 à 2 dagen per week.

Wat doe je?
Je gaat met je team op pad naar verschillende locaties in Noord-Nederland. Je spreekt mensen aan, maakt ze enthousiast voor een product of dienst van een van onze opdrachtgevers en helpt ze om klant te worden.

Wanneer werk je?
Van 9.00 tot 15.00 uur, in principe op elke dag, dus ook in het weekend. Avonddiensten zijn eventueel mogelijk. Meer dagen of fulltime kan ook: we kijken samen wat past.

Wat verdien je?
Je krijgt een vast uurloon, ook op een dag waarop je niks verkoopt. Daarbovenop krijg je provisie. Wat je verdient, hangt af van je resultaat. Bijvoorbeeld: bij 4 klanten op een dag zit je op €320. Dat kan per leeftijd verschillen.

Wat krijg je nog meer?
→ Een bonus als je je doel haalt
→ Gratis training vanaf je eerste dag: ervaring heb je niet nodig
→ Een gezellig team, met bedrijfsuitjes en borrels
→ Doorgroeimogelijkheden

We zijn een marketingbureau uit Groningen en zoeken promotors in Groningen, Friesland en Drenthe. Iedereen is welkom: vrouw, man of x.

Je uurloon hangt af van je leeftijd. Bel of app ons op 06 42787443. Dan hoor je wat het voor jou is en op wat voor plekken je komt.

Liever meteen solliciteren? Dat duurt 2 minuten, zonder cv. Zodra we je gegevens hebben, bellen we je binnen 24 uur. De links om te solliciteren en te appen staan in de eerste reactie.

#bijbaan #vacature #Drenthe

**first_comment**

Bekijk de vacature en solliciteer in 2 minuten: [link]
Liever appen? https://wa.me/31642787443?text=Hoi%21%20Ik%20zag%20jullie%20post%20op%20LinkedIn%20en%20wil%20graag%20meer%20weten

**link_path**: /werk/promotor-noord-nederland?utm_source=linkedin&utm_medium=social&utm_content=li-post-16-bijbaan
**visual**: {"headline":"Bijbaan naast","accent":"studie of baan?","sub":"Als promotor ga je met je team op pad en maak je mensen enthousiast. Vanaf 1 à 2 dagen per week, met een vast uurloon en provisie. In Groningen, Friesland en Drenthe.","footer":"Link in de eerste reactie","tag":"App of bel 06 42787443"}
**posting_notes**: Open vlak voor het plaatsen de link uit de eerste reactie op een telefoon, zonder wifi: openen de vacature en het formulier? Zo niet, plaats de post dan nog niet en meld het. Zet de eerste reactie direct na het plaatsen onder de post en tik daarna zelf op allebei de links. Vul als alt-tekst van het beeld de tekst in die erop staat. Beantwoord appjes en gemiste oproepen dezelfde dag. Onder de post leest iedereen mee: antwoord kort en eerlijk, noem nooit een uurloon en vraag niemand naar zijn leeftijd. Schrijf bij een vraag over het uurloon: "Dat hangt af van je leeftijd. App of bel ons op 06 42787443, dan vertellen we wat het voor jou is." Vraagt iemand of het deur-aan-deur of verkoop is, antwoord dan meteen en eerlijk, met het vaste antwoord uit wa-antwoord-4. Schrijft iemand dat hij interesse heeft, antwoord dan meteen: "Leuk! App of bel ons op 06 42787443, of solliciteer via de link in de eerste reactie." Laat kritische reacties staan.

---

# item: post:li-bericht-4
content_hash: c5bcb594b3b94096599eea0055f5c45d
Kanaal: linkedin_personal   Soort: message_template

**type**: message
**text**

Hoi [voornaam], dank voor het accepteren!

Ik ben van True Culture, een marketingbureau uit Groningen. We zoeken promotors in Noord-Nederland. Je gaat met je team op pad naar verschillende locaties. Je spreekt mensen aan, maakt ze enthousiast voor een product of dienst van een van onze opdrachtgevers en helpt ze om klant te worden.

Je krijgt een vast uurloon, ook op een dag waarop je niks verkoopt. Daarbovenop krijg je provisie, en die hangt af van je resultaat. Het kan als bijbaan of fulltime, en ervaring heb je niet nodig: je krijgt gratis training.

Solliciteren kan zonder cv. Hier staat de vacature: [link]

Wil je eerst iets weten, bijvoorbeeld wat je uurloon is of op wat voor plekken je komt? Vraag het gerust hier. Appen of bellen kan ook: 06 42787443

**opening_als_iemand_zelf_vroeg**: Hoi [voornaam], leuk dat je meer wilt weten!
**link_path**: /werk/promotor-noord-nederland?utm_source=linkedin&utm_medium=bericht&utm_content=li-bericht-4
**when_to_use**: Een collega verstuurt dit zelf, vanaf het eigen profiel. Nadat iemand de uitnodiging heeft geaccepteerd. Vroeg iemand zelf om informatie, gebruik dan de andere openingszin. Daarna alleen nog antwoorden op vragen, niet blijven aandringen.
**posting_notes**: Open vlak voor het versturen https://werk.trueculture.nl/werk op je telefoon, zonder wifi, en tik door tot het formulier. Opent er iets niet, verstuur dan niets en meld het. Open niet de link uit het bericht: dan tel je zelf mee in de cijfers van dit bericht. Vraagt iemand op wat voor plekken je werkt of wat het uurloon is, antwoord dan eerlijk en meteen; de vaste antwoorden staan in wa-antwoord-4. Heb je de lijst met het uurloon per leeftijd niet, vraag dan niet naar een leeftijd en stuur het antwoord op "Wat verdien ik?" dat bij wa-doorsturen-3 staat.

---

# item: post:wa-antwoord-4
content_hash: ed410b97d85b983d5ed5c11b566f167f
Kanaal: whatsapp   Soort: message_template

**type**: message
**text**

Hoi! [naam] van True Culture hier. Leuk dat je appt!

[antwoord op de vraag: zie de vaste antwoorden]

Zal ik je even bellen? Dan vertel ik je alles over het werk. Wanneer komt het uit?

Liever meteen solliciteren? App me dan je naam, je woonplaats en hoeveel dagen per week je beschikbaar bent. Een cv is niet nodig.

**answers**: {"Ik wil graag meer weten":"Kort wat het werk is: je gaat met je team op pad naar verschillende locaties. Je spreekt mensen aan, maakt ze enthousiast voor een product of dienst van een van onze opdrachtgevers en helpt ze om klant te worden.\n\nJe krijgt een vast uurloon, ook op een dag waarop je niks verkoopt. Daarbovenop krijg je provisie, en die hangt af van je resultaat. Ervaring heb je niet nodig: je krijgt gratis training.\n\nWat je uurloon is en op wat voor plekken je komt, vertel ik je graag: hier of aan de telefoon.","Wat is het uurloon?":"Je uurloon hangt af van je leeftijd: hoe oud ben je? Dan zeg ik je meteen wat het is. Je vaste uurloon krijg je ook op een dag waarop je niks verkoopt. Daarbovenop krijg je provisie, en die hangt af van je resultaat. [Staat de leeftijd al in het appje, of krijg je hem als antwoord? Gebruik dan het bericht na een leeftijd. Zegt iemand zijn leeftijd liever niet? Stuur dan het uurloon per leeftijd uit jullie lijst.]","Wat verdien ik?":"Je krijgt een vast uurloon, ook op een dag waarop je niks verkoopt. Worden er via jou mensen klant, dan krijg je daar provisie bovenop. Wat je verdient, hangt af van je resultaat. Bijvoorbeeld: bij 4 klanten op een dag zit je op €320. Dat kan per leeftijd verschillen. Haal je je doel, dan krijg je ook een bonus.\n\nJe uurloon hangt af van je leeftijd: hoe oud ben je? Dan zeg ik je meteen wat het is. [Staat de leeftijd al in het appje, of krijg je hem als antwoord? Gebruik dan het bericht na een leeftijd. Zegt iemand zijn leeftijd liever niet? Stuur dan het uurloon per leeftijd uit jullie lijst.]","Zit mijn uurloon in die €320?":"Ja. Bij 4 klanten op een dag zit je op €320: dat is je vaste uurloon over die dag en je provisie bij elkaar. Je uurloon hangt af van je leeftijd, dus bij jou kan het bedrag anders zijn. En wat je verdient, hangt af van je resultaat. [Weet je de leeftijd? Reken het dan uit bij \"Reken een dag uit\" op de teampagina en noem wat eruit komt, ook als dat minder is.]","Hoe vaak haal je €300+?":"Dat verschilt per persoon. In het begin moet je het nog leren, later lukt het vaker. Het hangt af van je resultaat, dus beloven kan ik het je niet. Je vaste uurloon krijg je ook op een dag waarop je niks verkoopt. [Noem niet wat jij of een collega verdient.]","Is dit wel echt?":"Dit is een echte baan. We zijn een marketingbureau uit Groningen en je komt bij ons in loondienst. Ons nummer staat ook op trueculture.nl, dus je kunt het zelf nakijken. Je spreekt mensen aan, maakt ze enthousiast en helpt ze om klant te worden bij een van onze opdrachtgevers. Je krijgt een vast uurloon, met provisie erbovenop. Wat je verdient, hangt af van je resultaat. Bijvoorbeeld: bij 4 klanten op een dag zit je op €320. Dat kan per leeftijd verschillen.","Wat doe ik precies?":"Je gaat met je team op pad naar verschillende locaties. Daar spreek je mensen aan en maak je een praatje. Je vertelt over een product of dienst van een van onze opdrachtgevers, beantwoordt vragen en maakt mensen enthousiast. Wil iemand klant worden, dan help je daarbij. Hoe je dat goed doet, leer je in de training.","Waar werk ik?":"Op verschillende locaties in Groningen, Friesland en Drenthe, bijvoorbeeld in een winkelcentrum, op straat of op een event. Je gaat altijd met je team. We zitten zelf in Groningen. Op wat voor plekken je nog meer komt, hoor je in het eerste gesprek. [Gaat het team in die regio nu ook langs de deuren? Zeg dat er dan bij. Zeg ook waar het team verzamelt. Vraagt iemand door? Stuur dan meteen het antwoord op \"Waar werk ik nog meer?\".]","Waar werk ik nog meer?":"Je werkt vooral op locatie, bijvoorbeeld in een winkelcentrum, op straat of op een event. Het kan ook een keer voorkomen dat we langs de deuren gaan. Je gaat altijd met je team op pad. [Gaat het team nu vaker langs de deuren? Zeg dat dan, en meld het aan de agent: dan klopt dit antwoord niet meer.]","Is dit deur-aan-deur?":"Meestal niet. Je werkt vooral op locatie, bijvoorbeeld in een winkelcentrum. Het kan een keer voorkomen dat we langs de deuren gaan. Je gaat altijd met je team op pad en krijgt eerst een training. [Gaat het team nu vaker langs de deuren? Zeg dat dan, en meld het aan de agent: dan klopt dit antwoord niet meer.]","Is dit verkoop?":"Ja. Je maakt mensen enthousiast voor een product of dienst van een van onze opdrachtgevers en helpt ze om klant te worden. Hoe je dat doet, leer je in de training. Je vaste uurloon krijg je ook op een dag waarop je niks verkoopt. Daarbovenop krijg je provisie, en die hangt af van je resultaat.","Heb ik ervaring nodig?":"Ervaring heb je niet nodig. Je krijgt gratis training over gesprekken voeren en over het project waar je aan werkt. Daarna ga je met je team op pad, en onderweg krijg je tips van ervaren collega's.","Op welke dagen en tijden?":"In principe kun je elke dag werken, dus ook in het weekend, van 9.00 tot 15.00 uur. Avonddiensten zijn eventueel ook mogelijk. Je kunt 1 à 2 dagen per week werken, 3 à 4 dagen of fulltime. We kijken samen wat past.","Kan het als bijbaan?":"Het kan ook als bijbaan, naast je studie of een andere baan. Dat kan vanaf 1 à 2 dagen per week. We werken van 9.00 tot 15.00 uur, en in principe kan dat elke dag, ook in het weekend. Avonddiensten zijn eventueel ook mogelijk. We kijken samen wat past.","Vanaf welke leeftijd kan het?":"In principe kun je vanaf 16 jaar bij ons beginnen. Jonger mag je volgens de wet maar beperkt werken. Tot je 18 bent, gelden er extra regels, vooral voor werktijden. [Is diegene 16 of 17? Zoek voor je belt uit op welke dagen en tijden het kan. De regels staan in de leidraad bij Bellen.]","Ik ben jonger dan 16":"Dan kan het nog niet: in principe kun je vanaf 16 jaar bij ons beginnen. Jonger mag je volgens de wet maar beperkt werken. Ben je straks 16? App ons dan gerust nog een keer. [Laat het slot van het bericht weg. Noem geen uurloon, maak geen afspraak en bewaar niets over diegene.]","Ben ik te oud?":"Je leeftijd telt alleen mee voor je uurloon. Het gaat erom dat je mensen durft aan te spreken en ze graag enthousiast maakt. [Noemde diegene zijn leeftijd al? Stuur dan ook het bericht na een leeftijd.]","Moet ik goed Nederlands spreken?":"Je voert gesprekken in het Nederlands en overtuigt mensen met je verhaal. Daar heb je goed Nederlands voor nodig. Een accent is geen probleem.","Voor wie werk ik?":"We werken voor verschillende opdrachtgevers, met verschillende producten en diensten. Welke projecten er nu lopen, vertel ik je graag als ik je bel.","Een andere vraag":"Goede vraag, dat vraag ik even na. Ik laat het je vandaag weten. [Weet je het antwoord zeker, bijvoorbeeld over reiskosten, het contract of wanneer het loon komt? Geef het dan meteen, kort en eerlijk, in plaats van deze twee zinnen. Weet je het niet zeker, vraag het dan na in het team en kom er dezelfde dag op terug. Is het al avond? Schrijf dan \"morgen\" in plaats van \"vandaag\".]"}
**bericht_na_een_leeftijd**

Voor jou is het vaste uurloon [uurloon]. Daar komt provisie bovenop, en die hangt af van je resultaat.

Zal ik je even bellen? Dan vertel ik je hoe het werkt en kun je al je vragen stellen. Wanneer komt het uit?

**zin_bij_16_of_17**: Tot je 18 bent, gelden er extra regels, vooral voor werktijden. Wat er voor jou kan, vertel ik je aan de telefoon.
**when_to_use_bericht_na_een_leeftijd**: Als iemand van 16 jaar of ouder zijn leeftijd noemt en wil weten wat het verdient.
**let_op_bericht_na_een_leeftijd**: Zoek het bedrag op in jullie lijst met het uurloon per leeftijd, en zet erbij of het bruto is. Kies het bedrag dat geldt op de dag dat iemand begint. Is iemand 16 of 17? Zet dan de extra zin onder het uurloon, en zoek voor je belt uit op welke dagen en tijden het kan. Is iemand jonger dan 16? Noem dan geen bedrag, maar stuur het antwoord op 'Ik ben jonger dan 16'.
**bericht_bij_een_tijd**: Top, dan bel ik je [dag] om [tijd].
**when_to_use_bericht_bij_een_tijd**: Als iemand zegt wanneer je kunt bellen. Is diegene jonger dan 16? Stuur dan het antwoord op "Ik ben jonger dan 16".
**let_op_bericht_bij_een_tijd**: Is het appje van gisteren? Dan is "morgen" vandaag. Staat er "na 4 uur"? Kies dan zelf één tijd.
**bericht_als_die_tijd_niet_lukt**: Sorry, die tijd lukt me niet. Kan ik je [dag] om [tijd] bellen?
**when_to_use_bericht_als_die_tijd_niet_lukt**: Als je dan niet kunt bellen, of als die tijd al voorbij is.
**let_op_bericht_als_die_tijd_niet_lukt**: Is die tijd al voorbij? Schrijf dan "Sorry, ik zag je appje te laat." in plaats van "Sorry, die tijd lukt me niet."
**bericht_na_doorgestuurde_sollicitatie**: Hoi [voornaam]! [naam] van True Culture hier. Je sollicitatie is binnen, leuk! Ik bel je [binnen 24 uur of vandaag]. Wanneer komt het uit?
**when_to_use_bericht_na_doorgestuurde_sollicitatie**: Als iemand zijn sollicitatie doorstuurt vanaf de website. Zo'n appje begint met 'Hoi! Ik wil graag solliciteren.' of met 'Hoi! Ik wil graag aan de slag als promotor', en de gegevens staan erbij. Of als iemand je zijn naam, woonplaats en dagen appt. Staat de woonplaats of het aantal dagen er niet bij? Vraag dat dan aan de telefoon.
**let_op_bericht_na_doorgestuurde_sollicitatie**: Bel ook echt binnen 24 uur nadat het appje binnenkwam, ook in het weekend. Kwam het gisteren al? Kies dan "vandaag". Noemde diegene al een tijd? Schrijf dan "Ik bel je [dag] om [tijd]." in plaats van de laatste twee zinnen. Is iemand jonger dan 16? Stuur dan het antwoord op "Ik ben jonger dan 16".
**bericht_als_iemand_wil_solliciteren**: Hoi! [naam] van True Culture hier. Leuk dat je wilt solliciteren! Dat kan gewoon hier, zonder cv: app me je naam, je woonplaats en hoeveel dagen per week je wilt werken. Dan bel ik je binnen 24 uur.
**when_to_use_bericht_als_iemand_wil_solliciteren**: Als iemand appt dat hij wil solliciteren, maar zijn naam, woonplaats en dagen er nog niet bij zet.
**let_op_bericht_als_iemand_wil_solliciteren**: Is iemand jonger dan 16? Stuur dan het antwoord op "Ik ben jonger dan 16".
**bericht_sollicitatie_niet_gevonden**: Hoi! [naam] van True Culture hier. Sorry, je sollicitatie is niet bij ons aangekomen. App me je naam, je woonplaats en hoeveel dagen per week je wilt werken. Dan bel ik je vandaag nog.
**when_to_use_bericht_sollicitatie_niet_gevonden**: Als iemand op de website solliciteerde, maar je vindt niets in WhatsApp en ook niet in de mail.
**let_op_bericht_sollicitatie_niet_gevonden**: Kijk ook bij de ongewenste mail. Vind je de sollicitatie toch? Bel dan meteen, en zeg eerst sorry. Is het al avond? Schrijf dan "Dan bel ik je morgen."
**link_path**: /werk/promotor-noord-nederland?utm_source=whatsapp&utm_medium=bericht&utm_content=wa-antwoord-4
**links**: {"Groningen":"/werk/promotor-groningen?utm_source=whatsapp&utm_medium=bericht&utm_content=wa-antwoord-4","Friesland":"/werk/promotor-friesland?utm_source=whatsapp&utm_medium=bericht&utm_content=wa-antwoord-4","Drenthe":"/werk/promotor-drenthe?utm_source=whatsapp&utm_medium=bericht&utm_content=wa-antwoord-4","Heel Noord-Nederland":"/werk/promotor-noord-nederland?utm_source=whatsapp&utm_medium=bericht&utm_content=wa-antwoord-4"}
**when_to_use**: Als iemand appt. Alleen 'hoi'? Vraag eerst waar het over gaat. Geen vraag? Gebruik 'Ik wil graag meer weten'. Voor een leeftijd, tijd of sollicitatie is er een eigen bericht. Antwoord binnen een paar uur, vanaf het nummer van het bedrijf. Op een volgende vraag stuur je alleen het vaste antwoord.
**posting_notes**: Het hele bericht is voor je eerste antwoord, ook als iemand het automatische bericht al kreeg. Heb je al geantwoord, haal dan '[naam] van True Culture hier.' uit het volgende bericht. Noemt iemand in zijn eerste appje al een leeftijd of een tijd? Stuur dan het begin, het antwoord op zijn vraag en dat eigen bericht, zonder het slot. Ging de vraag over het loon en staat de leeftijd erbij? Dan is het bericht na een leeftijd het antwoord. Noemt iemand allebei? Stuur dan de eerste alinea van het bericht na een leeftijd, met daaronder de zin bij een tijd. Stelt iemand twee vragen? Stuur dan het antwoord op de tweede er los achteraan. Antwoordt iemand niet meer, laat het dan daarbij. Spreek je een tijd af om te bellen, zet die dan meteen in je agenda. Wil iemand de vacature nalezen, stuur dan de link van de regio; weet je die niet, gebruik dan Heel Noord-Nederland. Typ een adres nooit zelf over: met een tikfout opent een andere pagina. Staan er nog vierkante haken in je bericht, dan is het niet af: vul ze in of haal ze weg. Gebruik het nummer en de gegevens van wie appt alleen voor dit gesprek en de sollicitatie: niet in een lijst zetten, niet later opnieuw benaderen. Wordt het niets, verwijder het gesprek dan uiterlijk vier weken later. Onder een LinkedIn-post leest iedereen mee: noem daar geen uurloon, vraag niet naar een leeftijd en bied aan om te appen of te bellen. Wie via een van deze links solliciteert, telt als bron 'whatsapp'. Appjes en telefoontjes ziet de agent niet. Beantwoord daarom elke week de weekmail: hoeveel mensen er appten en belden, waar ze de vacature zagen (vraag dat aan de telefoon), en welke vragen niet in de lijst staan, met het antwoord erbij. Nooit een naam of nummer. De agent zet die antwoorden op de vacaturepagina.

---

# item: post:wa-doorsturen-3
content_hash: dac682d6e9ba906c73ad6f23ea8303b3
Kanaal: whatsapp   Soort: message_template   Hoort bij pagina: /werk/promotor-noord-nederland

**type**: message
**text**

Hoi [voornaam], [één eigen zin: waarom je aan diegene denkt]. Bij True Culture zoeken we promotors.

Je gaat met een team op pad naar verschillende locaties in Noord-Nederland. Je spreekt mensen aan, maakt ze enthousiast voor een product of dienst van een van onze opdrachtgevers en helpt ze om klant te worden. Je krijgt een vast uurloon, ook op een dag waarop je niks verkoopt. Daarbovenop krijg je provisie, en die hangt af van je resultaat. Het kan als bijbaan of fulltime. Ervaring heb je niet nodig: je krijgt gratis training.

Is dat iets voor jou, of ken je iemand? Hier staat de vacature: [link]

Vragen? App me gerust, ook als je wilt weten op wat voor plekken we werken. Het team appen of bellen kan ook: 06 42787443.

**link_path**: /werk/promotor-noord-nederland?utm_source=whatsapp&utm_medium=vrienden&utm_content=wa-doorsturen-3
**answers**: {"Wat voor werk is het?":"Je gaat met een team op pad naar verschillende locaties. Daar spreek je mensen aan, vertel je over een product of dienst van een van onze opdrachtgevers en maak je ze enthousiast. Wil iemand klant worden, dan help je daarbij. Ervaring heb je niet nodig: je krijgt gratis training en je team helpt je op weg.\n\nWil je weten op wat voor plekken we werken? Vraag het gerust, dan vertel ik het je.","Wat verdien ik?":"Je krijgt een vast uurloon, ook op een dag waarop je niks verkoopt. Worden er via jou mensen klant, dan krijg je daar provisie bovenop. Wat je verdient, hangt af van je resultaat. Bijvoorbeeld: bij 4 klanten op een dag zit je op €320. Dat kan per leeftijd verschillen. Haal je je doel, dan krijg je ook een bonus.\n\nJe uurloon hangt af van je leeftijd. App of bel het team op 06 42787443, dan hoor je wat het voor jou is.","Voor wie werk ik?":"We werken voor verschillende opdrachtgevers, met verschillende producten en diensten. Welke projecten er nu lopen, hoor je van het team: app of bel 06 42787443."}
**when_to_use**: Voor collega's die een vriend, familielid of kennis op de vacature willen wijzen. Alleen naar mensen die je persoonlijk kent, één voor één en één keer, niet naar groepen of lijsten. Schrijf bij de tweede haken zelf waarom je aan diegene denkt, zonder iets te beloven.
**posting_notes**: Vraagt iemand wat voor werk het is, wat het verdient of voor wie je werkt, stuur dan het antwoord dat hierboven staat. Voor andere vragen gebruik je de vaste antwoorden uit wa-antwoord-4. Vraag niet naar iemands leeftijd en beloof geen telefoontje. Beloof ook niet dat iemand wordt aangenomen. Wil iemand verder, laat diegene dan solliciteren via de link of zelf appen of bellen naar 06 42787443. Geef een nummer alleen door als diegene dat goedvindt. Komt er geen antwoord, laat het dan daarbij.

---

# item: post:fb-groep-3
content_hash: 95e585726dc3bb6d1044a9be2e729232
Kanaal: facebook   Soort: organic_post   Hoort bij pagina: /werk/promotor-noord-nederland

**type**: group
**text**

Zoek je een bijbaan of fulltime werk in Groningen, Friesland of Drenthe? Ons team zoekt promotors: je maakt mensen enthousiast en helpt ze om klant te worden.

Ik werk bij True Culture, een marketingbureau uit Groningen. We gaan met een team op pad naar verschillende locaties. Daar spreek je mensen aan en vertel je over het aanbod van een van onze opdrachtgevers. Hoe je iemand overtuigt die nog twijfelt, leer je in een gratis training.

Je krijgt een vast uurloon, ook op een dag waarop je niks verkoopt. Daarbovenop krijg je provisie. Wat je verdient, hangt af van je resultaat. Bijvoorbeeld: bij 4 klanten op een dag zit je op €320. Dat kan per leeftijd verschillen.

Je werkt van 9.00 tot 15.00 uur, vanaf 1 à 2 dagen per week, ook naast je studie of een andere baan. In principe kan het elke dag, ook in het weekend, en eventueel 's avonds. Ervaring of een cv heb je niet nodig. We hebben een gezellig team, met bedrijfsuitjes en borrels. Iedereen is welkom: vrouw, man of x.

Je uurloon hangt af van je leeftijd. App of bel 06 42787443. Dan hoor je wat het voor jou is en op wat voor plekken je komt.

Bekijk de vacature en solliciteer in 2 minuten: [link]

**visual**: {"headline":"Bijbaan of","accent":"fulltime werk?","sub":"Als promotor maak je mensen enthousiast, in Groningen, Friesland en Drenthe. Je krijgt een vast uurloon, met provisie erbovenop.","footer":"App of bel 06 42787443","tag":"Geen ervaring of cv nodig"}
**link_path**: /werk/promotor-noord-nederland?utm_source=facebook&utm_medium=groep&utm_content=fb-groep-3
**when_to_use**: Voor collega's die al in een Facebook-groep over werk of hun eigen plaats zitten. Plaatsen is vrijwillig. Lees eerst de groepsregels: mag een vacature met provisie, en op welke dag? Twijfel je, vraag de beheerder. Eén keer per groep, ook als er meer collega's in zitten, en hooguit een paar per dag.
**posting_notes**

Mag een vacature voor verkoop niet in de groep, of moet er een uurloon bij staan? Plaats de post daar dan niet. Vraagt de beheerder of het deur-aan-deur is, zeg dan eerlijk dat jullie vooral op locatie werken en dat deur-aan-deur een keer kan voorkomen. Open de link eerst zelf op je telefoon, zonder wifi: openen de vacature en het formulier? Plaats dan het beeld en de tekst samen, onder je eigen naam. Is True Culture jouw bedrijf, schrijf dan "True Culture is mijn bedrijf" in plaats van "Ik werk bij True Culture".

Onder de post leest iedereen mee: antwoord kort en eerlijk, noem nooit een uurloon of wat je zelf verdient, en vraag niemand naar zijn leeftijd. Schrijf bij een vraag over het uurloon: "Dat hangt af van je leeftijd. App of bel ons op 06 42787443, dan vertellen we wat het voor jou is." Vraagt iemand wat jij verdient, schrijf dan: "Dat zet ik liever niet online. Je krijgt een vast uurloon, en de provisie die erbij komt, hangt af van je resultaat." Vraagt iemand of het uurloon al in dat voorbeeld zit, hoe vaak zo'n dag lukt, op wat voor plekken we werken, of het deur-aan-deur is of verkoop, of vanaf welke leeftijd het kan? Antwoord dan meteen, met het vaste antwoord uit wa-antwoord-4, en reken niets uit. Vraagt iemand voor welk bedrijf of product het is, gebruik dan het antwoord op "Voor wie werk ik?" dat bij wa-doorsturen-3 staat. Laat kritische reacties staan: antwoord één keer en ga niet in discussie.

Stuur mensen die reageren geen bericht uit jezelf: vraag of ze willen appen of bellen. Stuurt iemand jou een privébericht, noem dan ook daar geen uurloon, vraag niet naar een leeftijd en beloof geen telefoontje. Wil diegene meer weten, stuur dan de link uit je post. Vraagt diegene wat voor werk het is, wat het verdient of voor wie je werkt, stuur dan het antwoord dat bij wa-doorsturen-3 staat. Voor andere vragen gebruik je de vaste antwoorden uit wa-antwoord-4. Laat diegene daarna zelf appen, bellen of solliciteren. Geef een naam of nummer alleen door als diegene dat goedvindt.

Haalt een beheerder de post weg, plaats hem dan niet opnieuw. Is de vacature gesloten, haal je post dan weg. Schrijf in een antwoord op de weekmail in welke groepen de post staat en sinds welke dag: alle groepen delen één code. Wie de telefoon of WhatsApp beantwoordt, vraagt waar iemand ons zag.

