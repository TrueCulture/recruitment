# Oordeel leidraad voor de kennismaking, ronde 1

| Onderdeel | Cijfer | Oordeel |
| --- | --- | --- |
| `content/kennismaking.md` | **7** | **revise** |
| De gewijzigde zin in `content/belscript.md` | **7** | **revise** |

Gelezen als een collega van 23 die morgen voor het eerst zo'n gesprek voert.

- **Kort genoeg?** Ja. 984 woorden, tegen 1562 in het belleidraad. Dat lees je vanavond in vijf minuten. Met al mijn voorstellen worden het er 1246,
  nog steeds minder dan het belleidraad. Met een kandidaat tegenover je is het wel veel:
  dan wil je bovenaan in twee zinnen zien wat er komt (punt 4).
- **Weet ik wat ik moet doen?** Tot en met stap 5 wel. Bij stap 6 niet: mag ik iemand aannemen, is er plek, en wat zeg ik als dat niet zo is?
- **Eerlijk tegenover de kandidaat?** Grotendeels. Iedereen krijgt dezelfde vragen, hoort het lastige ook en krijgt binnen twee dagen antwoord met een
  reden. Maar niemand vertelt vooraf dat er geoefend wordt (punt 3).

Goed, en zo laten: dezelfde drie vragen voor iedereen, een voorbeeld van school of thuis telt ook mee, oefenen met één tip, een collega laten meelezen
voordat je zegt wat je zelf vindt, en bellen na de eerste werkdag.

De voorstellen hieronder staan in `tmp-criticus/voorstel.diff`. Met die patch slagen de inhoudsregels en alle 89 tests, ook die van de teampagina waarop deze
leidraad staat.

## Moet anders (major)

### 1. Een collega neemt iemand aan, en nergens staat of hij dat mag

"Leg klaar" en stap 6: "**Ja**, als iemand mensen durft aan te spreken, ..." en "Ja: bel. Zijn jullie het eens, stuur dan `wa-welkom-1`."

Wie aan vier punten voldoet, krijgt een ja, ook als er geen plek is. Met `wa-welkom-1` staat dat op schrift. Nagespeeld: Jesse (22) antwoordt "Top! Dan zeg
ik vandaag mijn baan bij de supermarkt op", terwijl hij nog geen contract heeft gezien. Er staat niet wie er beslist, hoeveel mensen er nodig zijn en
waarover jullie het eens moeten zijn.

Zet bij "Leg klaar", als tweede punt:

- wie er ja mag zeggen, hoeveel mensen jullie nu kunnen aannemen en op welke dagen;

Stap 6 wordt:

- **Ja**, als iemand mensen durft aan te spreken, tegen een nee kan, iets met je tip doet en goed genoeg Nederlands spreekt om een gesprek te voeren, en
  er plek is op de dagen dat diegene kan. Perfect hoeft niet: daar is de training voor.

En onderaan stap 6:

- Ja: bel. Bespreek de dagen, het uurloon, de training en het contract, en zeg wanneer diegene het contract krijgt. Zijn jullie het over alles eens, stuur
  dan `wa-welkom-1`. Met dat bericht is iemand aangenomen: stuur het pas als dat vaststaat.

### 2. Voor een gewone reden om nee te zeggen is geen ruimte

Stap 6: "**Nee**, alleen om een van de punten hierboven."

Is er geen plek, of kan iemand alleen op dagen waarop jullie niet op pad gaan, dan moet de collega een van de vier punten kiezen. De kandidaat hoort dan dat
hij iets niet goed deed, en dat is niet waar. Omgekeerd houdt niets de vage reden "je past niet in het team" tegen, terwijl we in de uitnodiging zelf
schrijven dat we kijken of het team bij iemand past. Die reden zegt niets over het werk en klinkt als iets anders. (Dat is mijn oordeel. Ik heb er geen
uitspraak bij gezocht.)

Schrijf:

- **Nee**, alleen om een van de punten hierboven, of omdat er geen plek is op de dagen dat iemand kan. Zeg dan ook dat dat de reden is. Voor iedereen gelden
  dezelfde punten. "Je past niet in het team" is geen reden: noem wat je zag of hoorde.

## Kan beter (minor)

### 3. Vertel aan de telefoon dat jullie gaan oefenen

In het belletje en in `wa-afspraak-1` heet het: samen kijken of het werk bij je past. Ter plekke krijgt iemand drie vragen en twee keer een rollenspel, en
daar hangt het antwoord van af. Je zegt het bij stap 1, maar dan zit diegene er al. Wie het spannend vindt om te oefenen of nog zoekt naar Nederlandse woorden,
had dat graag eerder gehoord. De sollicitatiecode waar de vier weken uit komen, vraagt voor zover ik weet ook om vooraf te vertellen hoe de procedure gaat
(niet nagekeken).

`content/belscript.md`, stap 6, het citaat wordt:

> Zullen we kennismaken? Dat is in [plaats] en duurt ongeveer [duur]. Ik vertel je dan hoe een dag gaat, stel je een paar vragen en we oefenen even een
> gesprekje. Zo kijken we samen of het werk bij je past, en je zit nergens aan vast. Kan [dag] om [tijd]? Mag ik je de afspraak even appen?

En in stap 1 van de leidraad, na "oefenen we een gesprekje.": "Ik schrijf af en toe iets op."

### 4. De alinea "Waar het om gaat"

"jij wilt weten of iemand het aankan" klinkt alsof je kijkt of iemand sterk genoeg is. "Daar kom je allebei achter als je eerlijk vertelt" loopt niet: wie is
"je"? Vervang de alinea door een samenvatting waar je tijdens het gesprek iets aan hebt:

> **In het kort:** je vertelt eerlijk hoe een dag gaat, stelt iedereen dezelfde drie vragen en oefent samen een gesprekje. Daarna beantwoord je vragen. Binnen
> twee dagen bel je met een ja of een nee.

### 5. Stap 2: geef de zin erbij

"Loop met iemand een gewone dag door" lees ik eerst als: neem iemand een dag mee. En "op wat voor plekken jullie werken" is wat een nieuwe collega vaag gaat
zeggen, omdat hij weet dat het bedrijf liever niet over deuren praat. Dit is de laatste kans voordat iemand ja zegt. Neem de woorden uit het belleidraad over:

Vertel hoe een gewone dag gaat, van begin tot eind: waar jullie verzamelen, hoe laat, met wie iemand op pad gaat en hoe de dag eindigt. Zeg ook hier gewoon op
wat voor plekken jullie werken:

> In woonwijken bellen we bij mensen thuis aan, zonder afspraak. En we staan in winkelstraten en op evenementen: daar spreek je mensen aan die langskomen. Je
> hoort dus ook vaak nee.

Vertel wat nieuwe collega's lastig vinden. Iemand die schrikt, kan dat beter nu zeggen dan na een week.

### 6. Stap 5: "En hoe vaak haal je die 300 nou echt?"

Die vraag komt aan tafel zeker, en er staat niets over. In de vaste antwoorden mag je geen bedrag van jezelf of een collega noemen. Hier laat je iemand
zelfs met een collega praten, die dan vertelt wat hij verdient. Voeg toe:

Vraagt iemand hoe vaak je €300+ haalt, of wat jij verdient? Beloof niets, en noem geen bedrag van jezelf of een collega. Pak de berekening uit het
telefoongesprek er weer bij: het hangt af van je resultaat.

En achter de zin over de collega: "Voor die collega geldt hetzelfde."

### 7. Stap 4: welke tip, en wat is goed na een nee?

Als je dit nooit deed, weet je niet welke tip je geeft, en ook niet of iemand na "Nee, geen interesse" moet doorgaan of stoppen. Bij "een plek waar je graag
komt" kan iemand over zijn kerk of moskee beginnen, en daar stel jij dan "een paar vragen" over. Schrijf:

> Kies iets waar je enthousiast over bent, zoals een sport, een serie of een gerecht. Doe alsof je mij niet kent. Spreek me aan en vertel er een minuut over.
> Ik stel een paar vragen.

Geef daarna één tip, bijvoorbeeld: "Begin met een vraag aan mij." Doe het dan nog een keer, en zeg halverwege: "Nee, geen interesse." Kijk niet of het meteen
goed gaat, maar wat iemand met je tip doet en of iemand rustig en aardig blijft na de nee. Vriendelijk afronden is goed: aandringen hoeft niet. De rest leert
diegene in de training.

### 8. Iemand vraagt om een aanpassing

In het belleidraad staat wat je dan doet, hier niet, terwijl juist het oefenen lastig kan zijn voor wie stottert of slecht hoort. Zet onder "Wat je niet
vraagt" dezelfde alinea:

Vraagt iemand of er iets aangepast kan worden, bijvoorbeeld door een beperking? Zeg dan dat je het navraagt en kom er dezelfde dag op terug. Het is geen reden
om nee te zeggen.

### 9. Jonger dan 18 staat onderaan

Wie dat pas na het gesprek leest, heeft al afspraken gemaakt. Zet het onder "Leg klaar": "Is iemand jonger dan 18, zoek dan vóór het gesprek uit welke regels er
gelden. Maak daarvóór geen afspraken over werk."

### 10. Stap 7: het document en het contract

De regel klopt met de bron in de achtergrond: origineel bekijken, kopie bij de loonadministratie, geen rijbewijs. Drie aanvullingen:

- "voordat iemand begint" is te lezen als de eerste dag op pad. Schrijf "voordat de training begint".
- Op een verblijfsdocument staat voor zover ik weet ook of iemand hier mag werken. Dat moet een werkgever nagaan, en in een studentenstad komt het voor. Niet
  nagekeken: laat de agent dit opzoeken. Voorstel: "Laat iemand een verblijfsdocument zien, kijk dan ook of erop staat dat diegene mag werken. Twijfel je, vraag
  het na bij wie de loonadministratie doet." Vraag er vóór het ja niet naar: dan gaat het over nationaliteit.
- "Geef het contract op tijd mee, zodat iemand het rustig kan lezen, en laat het tekenen voordat de training begint."

### 11. Kleiner

- "Leg klaar", de training: "dag, tijd, adres, hoe lang die duurt en of het uurloon dan doorloopt". Dat staat ook in het belleidraad, en iemand wil het weten
  voordat hij ja zegt. Een verplichte training telt voor zover ik weet als werktijd (niet nagekeken): laat het bedrijf dat bevestigen.
- Stap 3: "Zo kun je kandidaten eerlijk vergelijken" klopt niet met stap 6, waar je iemand langs vaste punten legt en niet langs een ander. Schrijf "Zo krijgt
  iedereen dezelfde kans."
- Stap 6, na "eruitziet of klinkt.": "Schrijf het zo op dat diegene het zelf mag lezen." Iemand kan zijn gegevens opvragen, en daar horen aantekeningen bij.

## De gewijzigde zin in het belleidraad (major)

"hoeveel mensen er in de week ervoor appten, belden, solliciteerden, kwamen kennismaken en beginnen"

Dit loopt niet: vier keer verleden tijd en dan "beginnen". Je leest "kwamen kennismaken en beginnen", dus mensen die langskwamen om te beginnen. Dan weet niemand
of hij telt wie er begon of wie er gaat beginnen, en dit getal moet laten zien wat de vacature oplevert. Schrijf:

> Zet erin hoeveel mensen er in de week ervoor appten, belden, solliciteerden en kwamen kennismaken, hoeveel jullie er aannamen, waar ze de vacature zagen
> (poster, status, Facebook-groep, via een collega, ergens anders online), en welke vragen niet op de vacaturepagina staan, met het antwoord erbij.

"Aannamen" is één moment: het ja aan de telefoon. Onder "Na afloop" in de leidraad hoort dan ook "Tel hoeveel mensen er kwamen en hoeveel jullie er aannamen". De
weekmail en de teampagina vragen "Kennismakingen, en hoeveel mensen er beginnen" (`WEEK_FORM`). Gebruik daar dezelfde woorden. Dat laatste zit niet in de patch, want
de teampagina wordt apart beoordeeld.
