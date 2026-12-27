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

# item: variant:promotor:E
content_hash: bbe568183392896e6130b42a4f434fee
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
[kernpunten] Waar: Verschillende locaties in Groningen | Werktijden: 9.00 tot 15.00 uur, weekend kan ook | Dagen per week: 1 à 2, 3 à 4 of fulltime | Verdienen: Vast uurloon plus provisie

## Over de functie
Als promotor ga je met je team op pad naar verschillende locaties, bijvoorbeeld een winkelcentrum. Je spreekt mensen aan, maakt ze enthousiast voor een product of dienst van een van onze opdrachtgevers en helpt ze om klant te worden.
Vind je het leuk om mensen te overtuigen en ga je voor resultaat? Dan zit je hier goed. Je krijgt gratis training en coaching, en je werkt nooit alleen.
We zijn een marketingbureau uit Groningen. In het eerste telefoongesprek vertellen we je op wat voor plekken je nog meer komt en welke projecten er nu lopen. Iedereen is welkom: vrouw, man of x.

## Wat je verdient
(opvallend blok met een gele rand)
Je bent in loondienst en krijgt een vast uurloon, met provisie erbovenop. Wat je verdient, hangt af van je resultaat: bij 4 nieuwe klanten op een dag is dat bijvoorbeeld €320.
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
- Mensen aanspreken en enthousiast maken
- Vertellen over het aanbod van een van onze opdrachtgevers en vragen beantwoorden
- Mensen overtuigen en helpen om klant te worden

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
3. Samen afsluiten: Aan het eind kijk je met je team terug: wat ging goed, wat kan beter en wat heb je verdiend? En natuurlijk een lekker drankje!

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
A: Op verschillende locaties in Groningen, bijvoorbeeld in een winkelcentrum, en altijd met je team. Het is dus geen online marketing. We zijn gevestigd in Groningen en werken in de provincies Groningen, Friesland en Drenthe. Op wat voor plekken je nog meer komt en waar je team verzamelt, vertellen we je in het eerste gesprek. Wil je het nu al weten? App of bel ons.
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

# item: variant:promotor:F
content_hash: a905205b8068e6b44c3eede72b993a06
Hypothese van deze variant: Als de grote gele knop een appje start in plaats van het formulier te openen, nemen meer bezoekers contact op (formulier, appen of bellen), omdat een appje minder moeite kost dan een formulier. De gele knop in de bovenbalk en de tekst bij de knoppen gaan mee. Het formulier en bellen staan er steeds direct onder.

Gelijk aan variant E van deze functie, behalve:
- lead_contact: "app"
- hero.whatsapp: "Stuur ons een appje"
- hero.cta_note: "Je bericht staat al klaar. Geen cv nodig."
- closing.text: "Stuur ons een appje en vraag wat je wilt weten. Of solliciteer in 2 minuten, zonder cv: dan bellen we je binnen 24 uur."
