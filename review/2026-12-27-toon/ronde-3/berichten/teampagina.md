# Oordeel over de teampagina

Ronde 3, 27 december 2026. Beoordeeld is alleen de wijziging van nu.

| Onderdeel | Cijfer | Oordeel |
| --- | --- | --- |
| Teampagina | 9 | approve |

Het punt van ronde 2 is opgelost. Nagespeeld in een browser van 390 bij 844, langs vier wegen: "Iemand noemt een tijd" als je al hebt
geantwoord, hetzelfde als eerste antwoord, "Iemand noemt een leeftijd" met "16 of 17 jaar" en een tijd erbij, en "Een sollicitatie"
met een tijd. Steeds: "Die tijd kan niet (meer)" aan, vakjes invullen, kopiëren, weg en terug.

- De knop gaat uit, de vakjes van de kandidaat zijn leeg en "Sorry, die tijd lukt me niet" is weg. De melding met "Zet ze terug" staat
  in beeld zonder scrollen.
- "Zet ze terug" zet de knop, "16 of 17 jaar" en de vakjes terug. Nog een keer kopiëren geeft precies hetzelfde bericht.
- De volgende kandidaat krijgt niets van de vorige, ook niet via "Zet ze terug" en ook niet als er een andere kaart tussen zat.
- De nieuwe vraag "Waar werk ik nog meer?" staat direct na "Waar werk ik?". Kopiëren geeft alleen het antwoord, zonder de aanwijzing.
- De browser gaf geen fouten.

Weg en terug is nagebootst: de pagina wordt verborgen en weer zichtbaar. Het is niet op een echte telefoon met WhatsApp gedaan.

- **minor**, "Er staat ook een tijd in" blijft na het terugkomen wel aan. Nagespeeld: noemt de volgende alleen een leeftijd, dan vraagt
  de pagina toch om een dag en een tijd ("Vul eerst in: dag, tijd."). Er gaat niets verkeerds uit, want kopiëren kan dan niet, en wie
  opnieuw "Iemand noemt een leeftijd" kiest, is ervan af. Oplossing bij de eerstvolgende wijziging van deze pagina: laat `state.both`
  uitgaan en terugkomen op dezelfde plek als `state.teen` en `state.late`. Geen patch: het is niet nodig voor publicatie, en ik heb de
  oplossing niet uitgeprobeerd.
