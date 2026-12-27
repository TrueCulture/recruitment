# Oordeel: het beeld en de zin bij een gedeelde link, ronde 2

**Cijfer: 8,5. Oordeel: approve.** Geen blocker, geen major. De zeven punten uit ronde 1 zijn opgelost, elk woord klopt met
`content/feiten.md` en met de pagina's, en wie alleen dit voorbeeld ziet, krijgt een eerlijk beeld van het loon en van het werk.
Er blijven zes kleine punten over. Punt 1 hoort bij de uitrol zelf: lees het voordat je pusht.

De voorstellen staan in `tmp-criticus/voorstel.diff`: toepassen met `patch -p1`, daarna het beeld opnieuw maken met
`node scripts/visuals.mjs site/public/werk/_ deelbeeld`. Getest op een schone kopie: `npm test` 76 van 76.
`tmp-criticus/nu-en-voorstel.png` zet nu en voorstel naast elkaar.

## Blocker en major

Geen.

## Minor

**1. Vergeet je het nieuwe beeld bij de commit, dan merkt niets dat.** `site/public/werk/_/deelbeeld-f8c5bf61.jpg`, de laatste test
in `tests/site.test.mjs`, `/werk/gezondheid?diep=1`.
Het bestand stond tijdens mijn controle nog niet in git, terwijl er intussen wel een commit met ander werk bij kwam. Nagedaan met
`git commit -a`, dat nieuwe bestanden overslaat: de test slaagt, want die kijkt in de werkmap. In een schone kloon ontbreekt het
beeld, geeft het adres dat elke pagina noemt 404, en zegt de zelfcontrole toch `ok: true`. Een gedeelde link heeft dan geen beeld,
en dat is minder dan het logo van nu.
- Bij deze uitrol: `git add site/public/werk/_/deelbeeld-f8c5bf61.jpg`, en open daarna één keer
  `https://werk.trueculture.nl/werk/_/deelbeeld-f8c5bf61.jpg`.
- Voor later: laat de zelfcontrole het beeld ophalen, in `site/api/app.js` (`imageReachable` staat in de patch). Uitgeprobeerd met
  een nagebootste database: met beeld `ok: true`, zonder beeld `ok: false` met deze melding.
```js
const [tracker, image] = await Promise.all([trackerReachable(), process.env.TCW_FIXTURE ? true : imageReachable(`${origin}/werk/_/${SHARE_IMAGE}`)]);
if (!image) check.problems.push(`het beeld bij een gedeelde link is niet op te halen: ${SHARE_IMAGE}`);
```

**2. De zin herhaalt de titel, en (m/v/x) ontbreekt.** `SHARE.about` in `site/lib/render.js`.
De titel van elke vacaturepagina eindigt op "bijbaan of fulltime", en twee regels lager staat het er weer. In mijn nabootsing van een
chat met drie regels valt daardoor "geen ervaring of cv nodig" weg: "bijbaan of fulltime, geen ervari…". En elke openbare post,
vacature en pagina zegt (m/v/x); een test bewaakt dat, maar slaat dit voorbeeld over. Voorstel (136 tekens, nu 149):
```js
about: 'Op pad met je team: je spreekt mensen aan en helpt ze om klant te worden. Vast uurloon plus provisie, geen ervaring of cv nodig (m/v/x).',
```
Dit kan zolang "bijbaan of fulltime" in de titel van de pagina's staat. De prijs: op het overzicht `/werk` noemt het voorbeeld het
dan niet meer. Dat weegt licht, want elke post en elk bericht wijst naar een vacaturepagina.

**3. Op het beeld breekt de eerste zin onhandig af.** `scripts/visuals.mjs`, `share`.
Er staat "Vast uurloon, met / provisie erbovenop." Breek je op de komma, dan is elke regel een heel stukje zin, en staat "Vast uurloon,"
alleen op de eerste regel onder het bedrag. Dezelfde woorden, dezelfde maat (`tmp-criticus/voorstel-deelbeeld.jpg`):
```js
<p>${lines(SHARE.sub).replaceAll(', ', ',<br>')}</p>
```
Maak het beeld daarna opnieuw. De naam blijft gelijk, dus geen test waarschuwt als je dat vergeet.

**4. Bij een test loopt een volgende sessie vast op het stuk in `CLAUDE.md`.** Zoek op "stuurt een beeld en een zin mee".
Voor een nieuwe kop klopt het: ik heb de stappen gevolgd, en daarna slaagt alles. Drie dingen ontbreken:
- De alinea erboven zegt dat je mag testen "wat erachter of eronder komt". Een uitdager met een andere uitleg laat de nieuwe test
  mislukken. Doe je dan wat er staat ("pas dan ook `SHARE` aan"), dan mislukt hij weer, nu op het overzicht. Andere woorden achter
  "€300+ per dag" laten twee tests mislukken.
- Het beeld gaat pas mee met een uitrol, een tekst in de database is er binnen een minuut. Lukt de uitrol niet, dan zegt de pagina iets
  anders dan het beeld.
- Een langere kop loopt buiten het vierkant, zonder waarschuwing (`tmp-criticus/langere-kop.jpg`).

Voorstel, vanaf "wat je wel kunt testen":
```
wat je wel kunt testen, is wat er na die uitleg komt, de volgorde en de manier van contact.

Wie een link naar een vacature doorstuurt, stuurt een beeld en een zin mee. Het beeld (`site/public/werk/_/deelbeeld-<code>.jpg`)
heeft de kop van de pagina met de uitleg eronder, de zin zegt wat je doet. Beide staan in `SHARE` in `site/lib/render.js` en zijn
voor elke pagina en elke versie gelijk. Een uitdager houdt daarom de kop en de twee zinnen eronder letterlijk zo. Verandert het
bedrag, de kop of de uitleg in de controle:
1. Pas `SHARE` aan en maak het beeld opnieuw: `node scripts/visuals.mjs site/public/werk/_ deelbeeld`. `npm test` weigert een beeld
   dat iets anders zegt dan de pagina. De code in de naam volgt uit de woorden, want apps bewaren een beeld dat al is gedeeld.
   Verander je alleen de opmaak, dan blijft de naam gelijk en waarschuwt geen test: maak het beeld dan uit jezelf opnieuw.
2. Bekijk het beeld. Een langere kop loopt buiten het vierkant in het midden, en apps snijden dat vierkant soms uit.
3. Neem het nieuwe bestand mee in de commit (`git commit -a` slaat het over; de test op je eigen computer merkt dat niet) en haal
   het oude weg.
4. Het beeld gaat pas mee met een uitrol, een tekst in de database is er binnen een minuut: rol eerst uit, controleer of het beeld
   op de site opent en zet dan de tekst live.

Komt er een functie bij met een andere kop, geef die dan een eigen beeld.
```

**5. Geen open vacatures, en de tekst biedt nog werk aan.** `renderIndex` in `site/lib/render.js`.
Het beeld is dan het logo, zoals ronde 1 vroeg. Eronder staat nog: "Bijbaan of fulltime als promotor in Noord-Nederland, met een vast
uurloon plus provisie. Kies je regio en solliciteer in 2 minuten, zonder cv." Het komt zelden voor. Voorstel (in de patch): gebruik dan
de zin van de pagina zelf, "Er staan op dit moment geen vacatures open. Kijk binnenkort nog eens."

**6. LinkedIn en iMessage tonen de zin niet, voor zover ik weet.** `og:description`.
Daar blijven beeld, titel en adres over, dus daar staat nog steeds niet wat je doet. In iMessage is het beeld groot en de uitleg
leesbaar. Op LinkedIn is het plaatje soms klein: bij 128 breed is de kop 11 px en de uitleg 6 px, dus alleen het bedrag is te lezen.
Ik houd het hier niet voor tegen: de titel zegt dat het een vacature voor promotor is, bij jullie eigen posts staat de uitleg in de
post, en de pagina zegt het direct onder de kop. Voorstel: nu niets veranderen, wel na de uitrol op LinkedIn kijken hoe het eruitziet.

## Zijn de zeven punten uit ronde 1 opgelost?

| Punt | Uitkomst |
| --- | --- |
| 1. Zeggen wat je doet | Ja, waar een app de zin toont. Elke vacaturepagina en `/werk` geven hem mee. Zie 6 voor LinkedIn en iMessage. |
| 2. Uitleg groter, vierkant heel | Ja. Alle letters staan tussen x 307 en 892; het vierkant loopt van 285 tot 915. |
| 3. Gorilla achter de letters | Ja. Het geel is links (zonder gorilla) en rechts (met gorilla) gelijk. |
| 4. Verouderd beeld valt op | Ja. Woorden veranderd en beeld niet gemaakt: één test mislukt, met de juiste opdracht in de melding. Beeld gemaakt: alles slaagt. |
| 5. Geen vacatures, geen bedrag | Ja voor het beeld. De tekst eronder nog niet, zie 5. |
| 6. Overzicht in de test | Ja. Een andere kop op alleen het overzicht laat de test mislukken. |
| 7. Pakket volledig | Ja, de tests staan erin. Het stuk in `CLAUDE.md` staat niet in de diff; dat heb ik in de kopie gelezen. |

## Taal en regels

**Klopt elk woord?** Ja. De kop en "Wat je op een dag verdient, hangt af van je resultaat." staan letterlijk zo op elke pagina en op het
overzicht. Bij de zin over het vaste uurloon is alleen "Je krijgt een" weggelaten. "Op pad met je team", "je spreekt mensen aan en helpt
ze om klant te worden", "bijbaan of fulltime" en "geen ervaring of cv nodig" staan in `content/feiten.md` en op de pagina's. Geen woord
uit de lijst "Woordkeuze", geen bedrag per uur, geen opsomming van plekken.

**Misleidend voor wie nooit op de pagina komt?** Nee, zolang het bedrijf het bedrag kan onderbouwen. In de chat staat de uitleg op het
beeld zelf, leesbaar en direct onder het bedrag, en de zin eronder zegt dat je mensen aanspreekt en helpt om klant te worden. Dat je
ook nee hoort en dat je de plekken in het eerste gesprek hoort, staat er niet; voor een voorbeeld van een link is dat genoeg, want de
pagina erachter zegt het wel.

**Regels van de apps.** Ik ken geen regel van WhatsApp, Facebook of LinkedIn die dit verbiedt. Wat ze voor zover ik weet wel weren, is
een vacature die veel geld belooft en niet zegt wat het werk is. Dat gat is dicht waar de zin wordt getoond.

**Afgekapt?** Goed. Na twee regels staat het werk er helemaal: "Op pad met je team: je spreekt mensen aan en helpt ze om klant te
worden. Vast uurloon…". Op een smalle telefoon valt alleen "worden" weg. Nergens blijft een halve belofte over.

## Zou ik tikken?

Ja, ook bij een kale link. De criticus van ronde 1 twijfelde daar, omdat er niets over het werk stond en de uitleg te klein was;
allebei is opgelost. Is dit het aantrekkelijkste dat het eerlijk kan zijn? Binnen deze vorm bijna, met de regels op de komma (3) wel. Een echte
teamfoto zou meer doen, maar die vraag ligt al bij het bedrijf.

## Gecontroleerd

| Vraag | Uitkomst |
| --- | --- |
| Juiste beeld en zin | 43 adressen opgevraagd als WhatsApp (Android en iPhone), Facebook, LinkedIn, iMessage, Telegram en gewone telefoon, 532 verzoeken met doorverwijzingen. Overzicht, 4 pagina's, 21 korte links, 9 oude adressen en tikfouten: het nieuwe beeld, de zin en de titel van de juiste regio. Niet gevonden en meting uit: het logo. |
| Varianten en uitzonderingen | A en B apart live gezet: zelfde beeld, titel en zin. Geen vacatures of database weg: het logo. |
| Leesbaarheid | 390 breed: kop 33 px, uitleg 17 px. 290 breed: 24 en 13. Vierkant van 90: 14 en 8, dus de uitleg is daar niet te lezen; in WhatsApp ziet voor zover ik weet alleen de afzender dat vierkant, bij het typen. Contrast van de uitleg minstens 7 op 1. |
| Bestand | 1200 x 630, 79 kB. Opnieuw gemaakt: byte voor byte gelijk. Git negeert het niet. |
| Tests | De twee gevraagde bestanden: 52 van 52. De hele set in een kopie: 76 van 76. |
| Meting | Verandert niet. In `site/` wijzigt alleen `lib/render.js`; apps krijgen geen cookies en er is geen gebeurtenis geteld. Zet het moment van de uitrol wel in het logboek en vergelijk posts niet over dat moment heen. |

Buiten de kopie heb ik alleen gelezen: `git status`, `git log` en `git diff` in de werkmap, om te zien of het beeld al in git stond.

## Niet gecontroleerd

WhatsApp, Facebook, LinkedIn en iMessage zelf, een echte telefoon, de uitrol op Vercel en de actuele tekst van wetten en
platformregels: er is geen internet. Hoeveel regels een app toont, is een schatting. Stuur na de uitrol één keer
`https://werk.trueculture.nl/groningen` naar een collega en kijk in de chat, en plak hem één keer in een LinkedIn-bericht.

## Vraag voor het bedrijf

Hoe vaak haalt een promotor €300 of meer op een dag, en is dat bruto? (Open sinds 26 december.) Dit weegt nu zwaarder: het bedrag reist
mee met elke gedeelde link, ook bij berichten waar het niet in staat, zoals `wa-doorsturen-1` en `li-bericht-2`. Voor zover ik weet valt
een personeelsadvertentie onder de Nederlandse Reclame Code en moet het bedrijf zo'n bedrag aannemelijk kunnen maken.
