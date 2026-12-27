# Oordeel: het beeld bij een gedeelde link, ronde 1

**Cijfer: 7. Oordeel: revise.** Elk woord op het beeld klopt, en elke pagina krijgt het juiste beeld. Er is één grote
bevinding: wie een kale link krijgt, ziet groot wat hij verdient en nergens wat hij doet. Dat is op te lossen met één zin in
de code, zonder nieuwe paginavariant. De rest is klein.

De voorstellen staan uitgewerkt in `tmp-criticus/voorstel.diff`. Toepassen met `patch -p1`, daarna het beeld opnieuw maken met
`node scripts/visuals.mjs site/public/werk/_ deelbeeld`. Getest op een schone kopie: `npm test` 70 van 70. Het resultaat is
`tmp-criticus/voorstel-deelbeeld.jpg`; `tmp-criticus/kale-link.png` zet nu en voorstel naast elkaar.

## Zou ik tikken?

**Een vriend stuurt de link met een eigen zin erbij:** ja, met 19 en met 25. Het bedrag trekt. Het logo, "Vacature promotor in
Groningen" en het adres maken het echt. Op een loterij lijkt het niet: geen uitroeptekens, geen "nu", geen emoji, en een
eerlijke uitleg eronder.

**Een kale link, of van iemand die ik nauwelijks ken:** met 19 tik ik uit nieuwsgierigheid, met 25 twijfel ik. Een groot
dagbedrag, geen ervaring of cv nodig, in 2 minuten geregeld, en niets over het werk: zo beginnen nepvacatures in WhatsApp
voor zover ik weet ook. Zeggen wat je doet (1) en de uitleg groter zetten (2) helpen daar het meest tegen. "Vast uurloon" en
"hangt af van je resultaat" zijn juist de woorden die je in een nepvacature niet verwacht.

## Grote bevinding (major)

**1. Het voorbeeld zegt wat je verdient, niet wat je doet.** `site/lib/render.js`, `og:description` in `head()`.
Een kale link toont drie dingen. Het beeld: het bedrag en hoe je betaald wordt. De titel: "Vacature promotor in Groningen: bijbaan
of fulltime". De tekst: "Als promotor in Groningen krijg je een vast uurloon plus provisie. Geen ervaring of cv nodig ...". Het
loon staat er dus twee keer. Dat je mensen aanspreekt en helpt om klant te worden, staat er niet, en niet iedereen weet wat een
promotor doet. Bij het oude logo woog dat minder: toen stond er geen bedrag. Hetzelfde gat was eerder twee keer een grote
bevinding (`wa-status-1` in aanvullingen ronde 1, `fb-groep-1` in facebook ronde 1). Geen blocker: de pagina zegt het direct
onder de kop. Voorstel, met woorden die al in goedgekeurde teksten staan (149 tekens):
```js
// in SHARE, onder sub
about: 'Op pad met je team: je spreekt mensen aan en helpt ze om klant te worden. Vast uurloon plus provisie, bijbaan of fulltime, geen ervaring of cv nodig.',
// in head()
<meta property="og:description" content="${esc(vacancy ? SHARE.about : description)}">
```
Wat je doet past zo binnen twee regels en het loon staat in de derde, in gewone leesbare letters. De omschrijving voor Google,
de hash van de teksten en de lopende test veranderen niet. A en B krijgen dezelfde zin.

## Kleine bevindingen (minor)

**2. De uitleg is klein, en een vierkant snijdt hem door.** `scripts/visuals.mjs`, `share`. In de chat is de uitleg leesbaar, maar
klein. In een vierkantje staat er "00+ PER DA / S PROMOT" en "st uurloon, met provisie erboven". Het commentaar zegt dat alles in
het midden staat, maar de kop is 920 breed en het vierkant 630.

| Grootte in px | Kop nu | Uitleg nu | Kop voorstel | Uitleg voorstel |
| --- | --- | --- | --- | --- |
| WhatsApp, breed in de chat (292) | 38 | 10 | 25 | 13 |
| WhatsApp, smalle telefoon (250) | 33 | 8,5 | 21 | 11 |
| Facebook op een telefoon (390) | 51 | 13 | 33 | 17 |
| Ter vergelijking: de pagina zelf (390) | 47 | 17 | | |

Is het erg? Niet erg genoeg om tegen te houden: de titel staat er altijd naast, en "00+ PER DA" belooft niets. Wel slordig, want
wie een link plakt, ziet voor zover ik weet dit vierkantje vlak voor hij verstuurt. Het kan simpel beter, met dezelfde woorden
(hier staat alleen wat verandert):
```css
.word{height:62px} h1{margin-top:24px;font-size:101px}
p{margin-top:22px;width:600px;font-family:Archivo,sans-serif;font-variation-settings:"wdth" 80;font-size:53px;line-height:1.14;font-weight:600;text-wrap:balance}
```
Alles staat dan tussen x 306 en 894, dus in een vierkant blijven kop en uitleg heel. De prijs: in het brede beeld wordt de kop een
derde kleiner. Hij blijft het grootste in de chat, en bij een dagbedrag in een appje is iets minder roepen eerder winst. Wil je de
grote kop houden, dan is `tmp-criticus/voorstel-breed.jpg` tweede keus (kop 140, uitleg 50); die wordt in het vierkant wel
doorgesneden. In heel kleine plaatjes, zoals bij LinkedIn, blijft de uitleg in elke versie onleesbaar. Daarom staat het loon ook in 1.

**3. De gorilla ligt over de letters.** `.ape` heeft `position:absolute` en komt zo boven de tekst: lichte vlekken in het geel van
PROMOTOR (`tmp-criticus/zoom-promotor.png`). Voorstel: `.ape{position:absolute;z-index:-1;...}`.

**4. Een verouderd beeld valt niet op.** Bij `SHARE` staat dat een test de woorden gelijk houdt. Die test vergelijkt `SHARE` met de
pagina, niet met het plaatje. Nagedaan: de zin gewijzigd op de pagina en in `SHARE`, het beeld niet opnieuw gemaakt, en 50 van 50
tests slagen. Na een nieuw besluit over de kop kan het oude bedrag dus online blijven. Voorstel, getest in
`tmp-criticus/voorstel-naam.diff` (na `voorstel.diff`): zet de woorden in de bestandsnaam. Zonder nieuw beeld faalt de test dan,
met de opdracht erbij, en een app die het oude beeld onder het oude adres onthoudt, moet het nieuwe ophalen.
```js
export const SHARE_IMAGE = `deelbeeld-${createHash('md5').update([SHARE.headline, SHARE.accent, SHARE.sub].join('|')).digest('hex').slice(0, 8)}.jpg`;
```
Zet ook een regel in `CLAUDE.md` onder "Opdrachten", want daar staat het beeld nu niet:
```bash
node scripts/visuals.mjs site/public/werk/_ deelbeeld   # het beeld bij een gedeelde link; opnieuw als kop of uitleg verandert (SHARE in site/lib/render.js)
```

**5. Geen vacatures, toch een aanbod.** Staat er niets open, dan zegt `/werk` "Er staan op dit moment geen vacatures open", maar het
voorbeeld toont nog "€300+ per dag als promotor". Voorstel in `renderIndex`: `vacancy: roles.length > 0` in plaats van `vacancy: true`.

**6. De test slaat het overzicht over.** `/werk` gebruikt hetzelfde beeld, maar "the image of a shared link says what the page behind
it says" kijkt alleen naar de varianten. Voorstel: neem `settings['site.index']` mee (staat in de patch).

**7. Het pakket is niet volledig.** `wijzigingen.diff` mist de nieuwe test in `tests/content.test.mjs`. Neem hem op in ronde 2.

## Gecontroleerd en in orde

| Vraag | Uitkomst |
| --- | --- |
| Feiten | Kop letterlijk gelijk aan de pagina. De uitleg ook, alleen "Je krijgt een" is weggelaten. Geen ander bedrag, geen woord uit de lijst "Woordkeuze". |
| Juiste beeld | 43 adressen opgehaald als WhatsApp, Facebook, LinkedIn, iMessage en telefoon (215 verzoeken): overzicht, alle pagina's, beide varianten, korte links en oude adressen krijgen `deelbeeld.jpg`; niet gevonden en meting uitzetten het logo. Geen pagina zonder beeld. |
| Maten, alt, gewicht | Beide bestanden zijn echt 1200 x 630. De alt-tekst bevat het bedrag met de hele uitleg. 88 kB. Het bestand wordt niet door git genegeerd. |
| Maakscript | Maakt precies hetzelfde bestand, byte voor byte. |
| Tests | `site.test.mjs` en `content.test.mjs`: 50 van 50. De hele set, in een kopie: 69 van 69. |
| Meting | Er verandert niets: geen gebeurtenis geteld, geen cookies voor apps die een voorbeeld ophalen. `measureNotice` hoeft niet mee. Noteer wel wanneer het beeld live gaat: het kan meer mensen laten tikken, dus vergelijk posts niet over dat moment heen. De lopende test kan doorgaan. |
| Goedgekeurde berichten | Het beeld verschijnt nu vanzelf ook bij berichten zonder bedrag, zoals `wa-doorsturen-1` en `li-bericht-2`. Geen bezwaar: vast uurloon, provisie en het werk staan in het bericht zelf. |

## Niet getest

WhatsApp, Facebook en LinkedIn zelf, en een echte telefoon: er is geen internet. De maten in de nabootsingen, en dat WhatsApp twee
of drie regels tekst toont, zijn schattingen. Stuur na de uitrol één keer `https://werk.trueculture.nl/groningen` naar een collega
en kijk naar het vierkantje bij het typen en naar het beeld in de chat.

Idee voor later, geen voorwaarde: een echte teamfoto wekt meer vertrouwen dan de gorilla. Dat kan pas als het bedrijf er een
aanlevert en iedereen op de foto het goedvindt.
