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

# item: post:wa-automatisch-1
content_hash: 7ef8d0f9105a1629fcb8660ca1f6a625
Kanaal: whatsapp   Soort: message_template   Hoort bij pagina: /werk/promotor-noord-nederland

**type**: automatic
**text**

Hoi! Dit is een automatisch bericht van True Culture. We zijn er nu even niet, maar je appje is binnen. We antwoorden zo snel we kunnen.

Heb je net je sollicitatie geappt? Dan bellen we je binnen 24 uur. Je hoeft niets meer te doen.

Gaat het over werken als promotor? Hier lees je alvast wat je doet en hoe je loon is opgebouwd: [link]

Liever gebeld worden? App dan je naam en wanneer het uitkomt. Dan spreken we een tijd af.

**voicemail**: Hoi, je belt met True Culture. We kunnen nu niet opnemen. App ons gerust op dit nummer. Of spreek na de piep je naam, je telefoonnummer en je vraag in, dan bellen we je terug.
**link_path**: /werk/promotor-noord-nederland?utm_source=whatsapp&utm_medium=automatisch&utm_content=wa-automatisch-1
**when_to_use**: Eén keer instellen in WhatsApp Business, een gratis app. Gebruiken jullie nog de gewone WhatsApp? Maak dan eerst een back-up. Zet in het bedrijfsprofiel wanneer jullie appjes beantwoorden. Kies dan bij Tools, Afwezigheidsbericht: buiten openingstijden, aan iedereen die niet in je contacten staat.
**when_to_use_voicemail**: Spreek dit zelf in als voicemail van 06 42787443, rustig en in je eigen stem. Bel daarna één keer met een andere telefoon om te horen hoe het klinkt.
**posting_notes**: Bellen jullie sollicitanten in het weekend of op een feestdag niet binnen 24 uur? Zet het bericht dan nog niet aan en geef het door aan de agent. Heten de knoppen in de app anders, kies dan wat er het meest op lijkt. Wie in je contacten staat, zoals een opdrachtgever of collega, krijgt dit bericht niet. De tijden in het bedrijfsprofiel ziet iedereen die het opent. Laat de telefoon ook buiten die tijden aan staan, met internet: anders gaat het bericht niet weg. Zet het begroetingsbericht niet aan: dan krijgt iemand twee berichten achter elkaar en lijkt ook je eigen antwoord automatisch. Test het buiten de ingestelde tijden met een telefoon die niet in je contacten staat. Stuur daarmee twee appjes na elkaar. Kijk of de hele tekst aankomt en of de link opent. Komt het bericht twee keer, zet het dan uit en geef het door aan de agent. Beantwoord elk appje daarna gewoon zelf, met de vaste antwoorden uit wa-antwoord-2. Luister elke dag de voicemail af en bel dezelfde dag terug, ook wie ophing zonder iets in te spreken. Wis het voicemailbericht daarna. Wie via deze link solliciteert, telt als bron 'whatsapp', ook als diegene ons via een post of poster vond. Klopt een tekst niet meer, bijvoorbeeld door een ander nummer, geef het dan door aan de agent.
