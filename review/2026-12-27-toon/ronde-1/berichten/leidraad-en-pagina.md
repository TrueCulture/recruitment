# Oordeel over de leidraden, de teampagina, de weekmail en de aanwijzingen onder een post

Ronde 1, 27 december 2026. De teampagina is nagelopen op een telefoon van 390 bij 844. Alle voorstellen staan in
`tmp-criticus/voorstel.diff`.

| Onderdeel | Cijfer | Oordeel |
| --- | --- | --- |
| `content/belscript.md` | 7 | revise |
| `content/kennismaking.md` | 8 | approve |
| Teampagina | 7 | revise |
| Weekmail | 9 | approve |
| Aanwijzingen onder een post (`UNDER_POST`) | 9 | approve |

## `content/belscript.md`: 7, revise

Sterk: de plekken en de deuren komen uit de mond van de collega zelf, twijfelaars worden niet omgepraat, en de rekensom begint
met een dag waarop je niks verkoopt.

- **major**, stap 3, "Vertel dan wat iemand van ons krijgt". Daarna volgt alleen de training. Het gezellige team, de borrels en
  uitjes en de doorgroeimogelijkheden staan in `content/feiten.md` onder "Wat het bedrijf biedt", maar komen in het hele gesprek
  niet voor. Nergens staat dat de collega vertelt wat hij zelf leuk vindt. Een kandidaat hoort plekken, een stilte, regels en
  bedragen, en moet dan beslissen of hij komt. Zo klinkt het niet als iemand die zin heeft in het werk.
  Oplossing, achter de zin over de training: "We zijn een gezellig team, met borrels en bedrijfsuitjes. Haal je goede resultaten
  en help je graag anderen? Dan kun je doorgroeien naar teamleider." En daaronder, voor de collega: "Vertel ook in een paar
  zinnen wat jij zelf leuk vindt aan dit werk, zonder te zeggen wat jij verdient."
- **minor**, stap 4 op een telefoon. Tussen "Mag ik vragen hoe oud je bent?" en "Dan is je uurloon [bedrag]" staat bijna 600
  pixels tekst, vooral regels voor 16 en 17 jaar. De volgende zin die je moet zeggen valt dus buiten beeld, ook als je iemand
  van 30 belt. Oplossing: in stap 4 drie korte punten (liever niet, 16 of 17, jonger dan 16) en de regels in een eigen
  onderdeel "Regels voor 16 en 17 jaar", onder stap 6. Met de patch staan vraag en uurloon samen op één scherm. Wie vanuit een
  antwoord of de kennismaking naar de regels wordt gestuurd, ziet ze dan ook meteen in het rijtje staan.
- **minor**, stap 6. Je moet erop letten of iemand "mensen durft aan te spreken" en "het leuk vindt om mensen te overtuigen", maar
  geen vraag in het gesprek gaat daarover. Oplossing: eindig de uitleg in stap 3 met "Je stapt dus zelf op mensen af. Hoe lijkt je
  dat?" in plaats van "Hoe klinkt dat voor jou?".
- **minor**, stap 2. Er wordt gevraagd hoeveel dagen iemand wil werken, niet welke. In de leidraad voor de kennismaking is "geen
  plek op de dagen dat iemand kan" een reden voor een nee: dan komt iemand voor niets. Oplossing: "Op welke dagen kun je, en vanaf
  wanneer?"
- **minor**, stap 3, "In de training leer je hoe je daarmee omgaat". Dat staat niet in `content/feiten.md`. Wel: "In de training leer
  je hoe je mensen enthousiast maakt en overtuigt, ook als ze eerst twijfelen."
- **minor**, stap 4, jonger dan 16. De reden ontbreekt. Oplossing: "Jonger mag je volgens de wet maar beperkt werken."
- **minor**, stap 1. "Je hebt bij ons gesolliciteerd als promotor" klinkt als een dossier. Oplossing: "Leuk dat je bij ons hebt
  gesolliciteerd als promotor!"

## `content/kennismaking.md`: 8, approve

Goed: eerlijk over een gewone dag, voor iedereen dezelfde drie vragen, en een oefening waarin je ziet of iemand iets met een tip
doet. Dat past bij wat het bedrijf zoekt, zonder dat iemand al moet kunnen verkopen.

- **minor**, "Leg klaar": "hoeveel dagen" moet "welke dagen" zijn, want daar hangt een ja of een nee van af.
- **minor**, stap 7, het paspoort. Het uurloon en de regels voor 16 en 17 jaar hangen af van de leeftijd, en die heeft iemand alleen
  zelf genoemd. Oplossing: "Kijk ook naar de geboortedatum: het uurloon en de regels voor 16 en 17 jaar hangen ervan af."
- **minor**, stap 6. Hier is het voor iemand van 16 of 17 "wel een reden" als het op die dagen of tijden nog niet mag, terwijl
  `wa-afwijzing-1` zegt dat leeftijd nooit een reden is. Oplossing: "noem dan de dagen of de tijden, niet de leeftijd."
- De verwijzing "bij stap 4" gaat mee met de verhuizing van de regels.

## Teampagina: 7, revise

Zonder fouten nagelopen: een vraag in het eerste appje en als vervolg, 17 jaar met en zonder tijd, 15 jaar langs twee wegen (geen
bedrag, geen afspraak, geen slot), een sollicitatie met en zonder tijd, en de rekenhulp voor een volwassene, voor iemand van 17
en leeg. Alles past in de breedte. De rekenhulp zegt het er eerlijk bij als een dag met 4 nieuwe klanten onder de €300 uitkomt.

- **major**, de knop "16 of 17 jaar" blijft aan voor de volgende kandidaat. Nagespeeld: leeftijd, "16 of 17 jaar", uurloon invullen,
  Kopieer, naar WhatsApp en terug. De pagina zegt "De vakjes zijn leeg voor de volgende", maar de knop staat nog aan. De
  volgende is 22, krijgt een ander uurloon, en leest: "Tot je 18 bent, gelden er extra regels, vooral voor werktijden." Er blijft geen
  leeg vakje over dat de collega waarschuwt. De proef in `tests/team.test.mjs` mist het, omdat die zelf opnieuw op "Iemand noemt
  een leeftijd" tikt. Oplossing in de patch: de knop gaat uit samen met het uurloon, en "Zet ze terug" brengt allebei terug. Er
  zit een proef bij die dit vangt.
- **minor**, "Ik ben 17, kan ik bij jullie werken?". Bij de vraag "Vanaf welke leeftijd kan het?" staat het goede antwoord al klaar,
  maar de pagina vraagt om op "Een leeftijd van 16 of ouder" te tikken als er een leeftijd in het appje staat. Dan krijgt de
  kandidaat eerst zijn uurloon, waar hij niet naar vroeg, en daarna een tweede bericht dat de zin over extra regels herhaalt.
  Oplossing in de patch: die knop staat niet meer bij deze vraag.
- Niet in de patch: op een computer, met WhatsApp ernaast, maakt de pagina niets leeg. Ze waarschuwt daar wel voor hetzelfde
  uurloon, niet voor deze knop.

## Weekmail: 9, approve

Duidelijk wat er te doen is, het invulblok staat bovenaan, en de nieuwe vraag naar het aantal aangenomen mensen past erbij.

- **minor**, bij `wa-afspraak-2` staat "Lees eerst de aanwijzingen op de teampagina", maar die kaart heeft geen aanwijzingen.
  Oplossing in de patch: de zin staat er alleen als er aanwijzingen zijn.

## Aanwijzingen onder een post (`UNDER_POST`): 9, approve

De antwoorden over €300+ en over de leeftijd zijn kort, eerlijk en geschikt voor een plek waar iedereen meeleest. Eén ding hangt af
van `wa-antwoord-3`: "meteen en eerlijk" verwijst naar het antwoord op "Waar werk ik?", en dat zegt nu niet dat je nog op andere
plekken komt.

## Wat er in de patch zit

- `content/belscript.md` en `content/kennismaking.md`: alle punten hierboven.
- `scripts/teampagina.html`, `scripts/weekmail.mjs` en twee stukjes proef in `tests/team.test.mjs`.
- `content/posts.mjs`: `wa-antwoord-3` (zes antwoorden) en `wa-doorsturen-2` (twee alinea's). Deze twee krijgen een nieuwe hash en
  dus nog een ronde. De andere vijf berichten blijven gelijk.
- `scripts/check-content.mjs`: de uitzondering voor "Ik ben jonger dan 16" is weg, omdat het antwoord nu een reden heeft.

Gecontroleerd op een kopie met de patch: de inhoudsregels slagen, en `tests/content.test.mjs` slaagt (25 van 25). Die proef draaide
voordat "Niet elke dag" bij "Hoe vaak haal je €300+?" kwam; daarna zijn alleen de inhoudsregels nog gedraaid.
`tests/team.test.mjs` is niet gedraaid: dezelfde stappen zijn los nagelopen op de opnieuw gebouwde pagina, en die klopten.
