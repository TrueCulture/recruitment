# Oordeel: teampagina "Klaar om te plaatsen", ronde 2

**Cijfer: 7. Oordeel: revise.** De vijf grote punten uit ronde 1 zijn opgelost en alle teksten zijn letterlijk goed. Er zijn twee nieuwe
grote fouten: de link die een nieuwe collega als eerste moet openen, laat de pagina verdwijnen, en de kaart met het automatische
antwoord wijst naar het verkeerde bericht. Allebei zijn het herstellen van één of twee regels.

De oplossingen staan in `voorstel.diff` in deze map (past met `patch -p1` op deze kopie). Uitgeprobeerd op een schone kopie: alle 70
tests slagen, en de vier nieuwe tests mislukken op de huidige pagina. In de werkkopie zijn dezelfde regels intussen veranderd: het stuk
in `CLAUDE.md` en het blok met `named` en `sentences` passen daar niet meer vanzelf. Neem die twee met de hand over.

## Grote bevindingen (major)

**1. De eerste link gooit de pagina weg.** `teampagina.html`, regel 60, `#stil`. Bij de planning staat: "Eerste keer op dit toestel? Open dan eerst
één keer https://werk.trueculture.nl/werk/niet-meten". Die link opent in hetzelfde venster, en op claude.ai staat de pagina in een kader. De
vacaturesite laat zich niet in een kader laden (`frame-ancestors 'none'` in `site/api/app.js`). Nagespeeld in een kader met andere herkomst: de
teampagina is weg, het scherm is wit en het koekje dat de meting uitzet, is niet gezet. De collega denkt dat de pagina stuk is, en zijn bezoeken
tellen gewoon mee. Of claude.ai zulke links zelf opvangt, kan ik hier niet zien; met deze regel maakt dat niet uit:
```html
<p>Eerste keer op dit toestel? Open dan eerst één keer <a id="stil" target="_blank" rel="noopener"></a>, in de browser die je altijd gebruikt. Dan tellen je eigen bezoeken aan de vacaturepagina's niet mee.</p>
```

**2. Na het automatische antwoord wijst de pagina naar het verkeerde bericht.** `teampagina.html`, `named()`, zichtbaar op de kaart "Automatisch antwoord en
voicemail": "Beantwoord elk appje daarna gewoon zelf, met de vaste antwoorden uit "Iemand appt ons" (kies daar "Een vervolgvraag")". De toevoeging
tussen haakjes is voor Delen en LinkedIn bedoeld. Hier klopt hij niet: het is het eerste antwoord van een mens. Wie dit volgt, stuurt iedereen
die 's avonds appte een kaal antwoord, zonder naam, zonder "Zal ik je even bellen?" en zonder hoe je solliciteert. Oplossing: geef de keuze mee.
```js
const named = (t, choice = 'Een vervolgvraag') => …   // en in de link: ` (kies daar "${choice}")`
const sentences = (t, choice) => …                    // geeft choice door aan named(s, choice)
// in card(x):
sentences(x.notes, /^wa-automatisch/.test(x.code) ? 'Het eerste appje' : undefined)
```

## Kleine punten (minor), alle verwerkt in het voorstel tenzij anders vermeld

3. **Wissen gaat te ver, en er is geen weg terug.** `visibilitychange`, regel 165. Na kopiëren en weggaan zijn voornaam, dag en tijd leeg, zonder uitleg. Dat is
   lastig als plakken mislukt of als Lisa nog niet in WhatsApp staat: dan moet je alles opnieuw typen. Ook wat je op een andere kaart al voor Bram had
   ingevuld, is weg. Voorstel: wis alleen de kaart die is gebruikt en toon daar "De vakjes zijn leeg voor de volgende. [Zet Lisa terug]".
4. **Op een laptop met WhatsApp ernaast krijgt Bram nog de dag en tijd van Lisa.** De pagina raakt daar niet uit beeld, dus er wordt niets gewist. Voorstel: "Gekopieerd
   voor Bram. Let op: de rest is nog hetzelfde als bij Lisa."
5. **Eerste antwoord of vervolg is bij het bericht niet te zien.** Na een vervolgvraag van Lisa blijft die keuze staan, buiten beeld. Appt Bram daarna voor het
   eerst, dan kopieer je een antwoord zonder begroeting. Voorstel: zet boven het bericht "Je eerste antwoord, met begroeting" of "Vervolg: alleen het antwoord".
6. **Aanwijzingen die door de nieuwe opzet niet meer kloppen.**
   - Doorsturen: "stuur dan het antwoord dat hierboven staat". De aanwijzingen staan nu bovenaan, dus wordt het: "dat hieronder staat, bij "Antwoorden op vragen"".
   - Onder de 18: "Laat het slot van het bericht weg." De pagina heeft dat al gedaan; wie het leest, knipt in het antwoord zelf. Weg ermee.
   - Bij "Een sollicitatie" en de LinkedIn-uitnodiging breekt een zin af na een aanhalingsteken, met een los bolletje "weg.". Breek niet af als het volgende woord met een
     kleine letter begint.
7. **Opmaak op een telefoon.**
   - Van 390 tot en met 402 pixels breed (veel iPhones) stopt het menu precies na "Kennismaken". Niets laat zien dat Delen, Automatisch, LinkedIn, Indeed en Weekmail er nog
     naast staan. Voorstel: laat de rechterrand vervagen.
   - In de lege rekenhulp steekt "vul een getal in" 15 pixels uit; op 320 breed valt het van het scherm. `.sum b{flex:none}`.
   - De letters in de vakjes zijn 15 pixels. Een iPhone zoomt in bij minder dan 16: `font-size:16px`.
   - Telefoons maken van "een half uur" vanzelf "Een half uur", ook midden in een zin: `autocapitalize="none"`, behalve bij namen en het adres.
   - Een iPhone van vóór iOS 17.5 kent `light-dark()` niet: knoppen verliezen hun rand en je ziet niet welke vraag gekozen is (nagebootst). Eén regel `@supports not` vangt dat op.
8. **"Eerder gepland" zegt niet wat je moet doen.** Zet erbij: "Staat er "Eerder gepland"? Vraag dan eerst na of het al gedaan is." Zo plaatst niemand iets dubbel.
9. **Het bouwscript heeft vallen voor een volgende sessie.** `teampagina.mjs`.
   - `wa-antwoord-2` staat vast in de code. Komt er een `wa-antwoord-3`, dan toont de pagina zonder waarschuwing nog de oude antwoorden. Voorstel: neem de code uit de opdracht, en stop
     als die ontbreekt.
   - De volgorde van de kaarten hangt af van de volgorde van de codes. Alfabetisch staat "De bedrijfspagina" bijna onderaan en begint Indeed met "nog niet plaatsen". Voorstel: een vaste volgorde.
   - Is een bericht uit het belleidraad nog niet goedgekeurd, dan staat er een link die niets doet. Voorstel: alleen de naam, en een melding bij het bouwen.
   - De beelden kopieer je met de hand. Voorstel: het script doet het zelf en stopt als er een ontbreekt.
10. **Hoofdstuk "Teampagina" in `CLAUDE.md`.** Het klopt met hoe de pagina werkt. Voor een volgende sessie ontbreken: de query die de codes oplevert, dat `bijwerken` weer op `false` moet
    (anders publiceert het vangnet elke dag opnieuw; in de werkkopie staat dat inmiddels bij de laatste stap), de mogelijkheid `downloads`, en wat "laat je weg uit de planning" betekent voor iets wat `ready` blijft, zoals de status. De tekst staat in het
    voorstel. De query heb ik niet op een database uitgevoerd.
11. **Wat ontbreekt** (niet in het voorstel: dit hoort bij de volgende versie van de teksten).
    - Iemand noemt een tijd om te bellen. Daar vragen we zelf om, in het eerste antwoord en in het automatische. Het antwoord "Top, dan bel ik je [dag] om [tijd]." staat alleen in de dichte
      lijst "Afspraken bij het appen". Maak er een vierde keuze van: "Iemand noemt een tijd".
    - Wie na je eerste antwoord zijn naam, woonplaats en dagen appt, krijgt een bericht waar je zelf een zin uit moet knippen. Zet er een tweede bericht bij: "Hoi [voornaam], je sollicitatie is binnen,
      leuk! Ik bel je binnen 24 uur. Wanneer komt het uit?"

## De vragen uit de opdracht

- **Ronde 1 opgelost?** Ja, alle vijf de grote punten. Van de kleine is het eigen bezoek uitzetten (15) wel verplaatst, maar het werkt niet in een kader (zie 1). De interne woorden in de aanwijzingen (17) staan er nog en
  horen bij de teksten.
- **Eerste keer openen.** Binnen tien seconden duidelijk: menu en "Iemand appt ons" staan op alle drie de formaten in beeld, en op 390 en 360 breed ook de eerste keuze. Op 320 breed duwt de inleiding van
  zeven regels die keuze net uit beeld. Overbodig is verder niets wat in de weg zit.
- **Logo en omslag.** Goed. Het logo is op 24 pixels nog te herkennen, ook in een rondje. Het woordmerk in de omslag blijft vrij van het logo, op een laptop (1128 en 780 breed) en op een telefoon (390 breed, twee uitsneden).
  Maten: 400 x 400 en 4200 x 700.
- **Draaiboek.** Klopt, en genoeg voor de codes van nu. Zie 9 en 10.

## Getest

Chromium met aanraken: 390 x 844, 360 x 740 en 320 x 640, en 1200 x 800; licht en donker.

| Situatie | Uitkomst nu | Met het voorstel |
| --- | --- | --- |
| 17 jaar, "Wat verdien ik?" | Goed, op alle drie de formaten: het blok "Is iemand jonger dan 18?" staat bovenaan, en het bericht heeft geen bedrag en geen belvoorstel | Goed |
| Lisa, dan Bram | Goed op een telefoon: Bram kan niets van Lisa krijgen. Zie 3 en 4 | Goed, ook terugzetten en naast WhatsApp |
| Terugkomen omdat plakken mislukte | Alles leeg, geen uitleg | Eén tik en het bericht is letterlijk hetzelfde |
| Indeed Groningen, dan Friesland | Goed: niets gaat mee, en Groningen blijft staan als je weg bent geweest | Goed |
| Klembord geweigerd, in drie soorten kaders | Goed: antwoord, link en post staan volledig op het klembord. Lukt niets, dan staat er wat je moet doen | Goed |
| LinkedIn op 5 januari, van boven naar beneden | Goed: "Lees dit voordat je begint", beeld, tekst, beschrijving, eerste reactie | Goed |
| Planning op 27 december en 5 januari (00.30 en 23.30 uur) | Goede volgorde, vandaag telt als vandaag | Goed |
| Rekenhulp, 16 combinaties | "8 uur", "14,-" en "€ 14,50" kloppen. Wat hij niet begrijpt ("14 euro"), geeft geen bedrag | Gelijk |
| Alle teksten | 40 letterlijk gelijk aan `content/posts.mjs`, 3 samengesteld uit goedgekeurde delen, plus het weekblok. 22 van 22 antwoorden gelijk | Gelijk |
| Link `niet-meten` in een kader | **Pagina weg, meting blijft aan** | Opent ernaast, meting uit |
| Verwijzingen | Geen dode links met de codes van nu. Eén verkeerde keuze (zie 2) | Goed |
| Bewaar het beeld (nagebootst) en verversen | Goed; alleen de eigen naam van de collega blijft bewaard | Goed |
| Contrast, knophoogte, labels | Alles voldoet | Gelijk |

Niet getest: een echte telefoon, WhatsApp zelf en claude.ai. Dat een iPhone inzoomt en hoofdletters zet, is bekend gedrag van iOS; hier heb ik alleen de lettergrootte en de instelling van de vakjes nagemeten.

## Voor de volgende ronde

Met punt 1 en 2 hersteld kan de pagina wat mij betreft naar het team. Kijk na het publiceren op een echte telefoon, in de app en in de browser: opent de link `niet-meten` naast de pagina, kopieert de knop, en kun je een beeld bewaren?
