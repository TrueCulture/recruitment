# Oordeel over de leidraad voor het bellen en de teampagina

Ronde 2, 27 december 2026. De voorstellen staan in `tmp-criticus/voorstel.diff`.

| Onderdeel | Cijfer | Oordeel |
| --- | --- | --- |
| `content/belscript.md` | 8 | approve |
| Teampagina | 8 | approve |

## `content/belscript.md`: 8, approve

De zeven punten van ronde 1 zijn opgelost. De collega vertelt nu ook over het team en wat hij zelf leuk vindt, de vraag naar de
leeftijd en het uurloon staan bij elkaar, en bij de grens van 16 jaar staat de reden. De regels voor gelijke behandeling zijn goed
uitgewerkt: voor iedereen dezelfde drie punten, niets vragen over afkomst, geloof of gezondheid, en leeftijd telt alleen mee voor
het uurloon en de werktijden.

- **minor**, stap 2. "Op welke dagen kun je, en vanaf wanneer?" staat in het punt dat begint met "Je gaf aan dat je [1 à 2 dagen] per
  week wilt werken". Wie appte of belde, gaf nog niets aan: dan slaat de collega dat punt over, en de vraag ook. Komt er daarna
  geen plek op die dagen, dan kwam diegene voor niets kennismaken. Oplossing: een eigen punt, als laatste van het rijtje.
- **minor**, stap 3. De collega zoekt vooraf uit of er avonddiensten zijn, maar vertelt het nergens. In het gesprek hoort iemand
  alleen "van 9.00 tot 15.00 uur". Wie overdag naar school gaat of werkt, kan dan denken dat het niet past. Oplossing: "Vertel ook
  welke projecten er nu lopen, of er avonddiensten zijn, waar het team verzamelt en hoe een dag eruitziet."
- **minor**, "Na het gesprek". Volgens `content/kennismaking.md` zoek je vóór de kennismaking uit wanneer iemand van 16 of 17 kan
  werken. In de aantekeningen staat de leeftijd niet, dus een andere collega weet dat niet. Oplossing: "Is iemand 16 of 17, zet dat
  er dan bij: daarvoor gelden andere werktijden."
- **minor**, stap 4. "Ga gewoon verder, en kijk voor je iets afspreekt bij ..." lees je eerst verkeerd ("kijk voor je"). Oplossing:
  "Ga gewoon verder. Lees "Regels voor 16 en 17 jaar", onder stap 6, voordat je iets afspreekt."

Neem je deze vier regels letterlijk over, dan geldt dit oordeel ook voor die tekst.

## Teampagina: 8, approve

Het grote punt van ronde 1 is opgelost. Nagespeeld op een telefoon van 390 bij 844, langs drie wegen: "Iemand noemt een leeftijd"
als je al hebt geantwoord, hetzelfde als eerste antwoord, en vanuit "Waar werk ik?". Steeds: "16 of 17 jaar" aan, uurloon invullen,
kopiëren, weg en terug.

- De knop gaat uit, het uurloon is leeg en de zin over extra regels is weg. De melding staat in beeld zonder scrollen.
- "Zet ze terug" zet de knop en het uurloon allebei terug. Nog een keer kopiëren geeft precies hetzelfde bericht.
- De volgende kandidaat krijgt de zin over extra regels niet.

Weg en terug is nagebootst in de browser: de pagina wordt verborgen en weer zichtbaar. Het is niet op een echte telefoon met WhatsApp
gedaan. Dat de knop "Een leeftijd van 16 of ouder" niet meer bij de vraag over leeftijd staat, is alleen in de code nagekeken.

- **minor**, "Die tijd kan niet (meer)" blijft na het kopiëren wel aan. Gelezen in de code (`state.late`), niet nagespeeld: de opdracht
  ging alleen over "16 of 17 jaar". Noemt de volgende een tijd die wel kan, dan staat er "Sorry, die tijd lukt me niet. Kan ik je
  [dag] om [tijd] bellen?" met de tijd die diegene net voorstelde. De collega ziet het bericht staan, dus het is klein. Oplossing:
  laat deze knop uitgaan op dezelfde plek als "16 of 17 jaar", laat "Zet ze terug" hem ook terugzetten, en zet er een proef bij.
  Niet in de patch, omdat ik het niet heb uitgeprobeerd.
- **minor**, de aanwijzing onder een post (`UNDER_POST`). Voor "op wat voor plekken je werkt" verwijst die naar "Waar werk ik?", en dat
  eindigt met "hoor je in het eerste gesprek". Zie de bevinding bij `wa-antwoord-3`. Oplossing in de patch: "Vraagt iemand waar je nog
  meer komt, gebruik dan het antwoord op "Waar werk ik nog meer?"."

## Wat er in de patch zit

- `content/posts.mjs`, `wa-antwoord-3`: de nieuwe vraag "Waar werk ik nog meer?" en een verwijzing ernaar bij "Waar werk ik?". De
  hash verandert, dus er is nog een ronde nodig. De andere berichten blijven gelijk.
- `content/belscript.md`: de vier punten hierboven.
- `scripts/content.mjs`: de extra zin in `UNDER_POST`.

De patch past op een verse kopie, de teksten laden en de teampagina krijgt de nieuwe vraag er vanzelf bij. De tests en de inhoudsregels
zijn niet gedraaid, zoals de opdracht vroeg. De naam "Waar werk ik nog meer?" valt onder de bestaande uitzondering voor eerlijke
antwoorden in `scripts/check-content.mjs`.
