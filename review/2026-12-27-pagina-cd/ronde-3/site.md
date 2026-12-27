# Oordeel over de wijzigingen in de site, ronde 3

- **Cijfer:** 8, en met de patch hieronder een 9
- **Oordeel:** `approve`
- **Bekeken:** `site/lib/render.js`, `site/api/app.js` en `site/assets/styles.css`, met de tests die erbij horen. In de bevroren kopie van
  27 december 2026.

De code kan zo uitrollen. Er zijn geen blokkerende of grote bevindingen.

**Moet de zin over de privacyverklaring in de voettekst? Ja, en neem hem met deze uitrol mee.** Hij staat met een test in
`tmp-criticus/voorstel.diff`. Je kunt hem overnemen zonder nieuwe ronde.

## Bevindingen, op volgorde van ernst

### 1. Klein, meenemen met deze uitrol: de voettekst noemt minder dan we krijgen

Waar: `measureNotice` en `footer` in `site/lib/render.js`.

Stap 1 van C en D zegt nieuw: "Appen of bellen mag ook: noem dan je naam, je woonplaats en hoeveel dagen per week je kunt werken." Wat nu
live staat, vraagt dat niet. De voettekst zegt alleen: "App of bel je ons, dan zien we je telefoonnummer." Het wordt dus:

> App of bel je ons, dan zien we je telefoonnummer. Wat we met de gegevens van je sollicitatie doen, staat in onze privacyverklaring.
> Vragen over deze meting? Mail of app ons.

- **"privacyverklaring" is een link.** Anders moet je op een telefoon terug omhoog om hem te vinden.
- **Waarom niet de zin uit ronde 2** ("In onze privacyverklaring staat wat we met je gegevens doen."): het stuk dat ik uit de verklaring
  kreeg, gaat over wie solliciteert, ook via WhatsApp. Direct na "telefoonnummer" zou "je gegevens" ook slaan op wie alleen iets vraagt.
  Dat staat niet in dat stuk. Mijn zin belooft precies wat er staat.
- **Waarom het geen voorwaarde is:** de link "Privacyverklaring" staat al in de voettekst van elke pagina.
- **Nagekeken** met C, D en de oude teksten, op de vacaturepagina, `/werk` en `/werk/niet-meten`, van 320 tot 1280 px breed. De link werkt,
  niets valt onder de balk, en een vacaturepagina wordt er op een telefoon 42 px langer van.

### 2. Klein, mag mee: de app van Instagram telt soms als Facebook

Waar: `attributionOf` in `site/api/app.js`. Wie vanuit de app van Instagram komt zonder verwijzer, telt nu als `facebook`. De app noemt
zichzelf wel in de naam van de browser. De patch kijkt daar ook naar, met een proef. Haast heeft het niet: onze eigen links hebben altijd
een code, en die gaat voor.

### 3. Idee voor later: één los woord op de laatste regel

Op telefoons van 412 en 430 px breed staat in het eerste scherm "worden." alleen op de laatste regel van de intro, behalve bij
Noord-Nederland op 412. Live is dat ook zo. Verderop gebeurt het per pagina twee tot zes keer, tegen een tot vijf keer live. Met
`text-wrap:pretty` op de lopende tekst blijft er hooguit één over, zonder dat de pagina langer wordt of een knop verschuift. Niet in de
patch: het is opmaak op elke pagina, en daar hoort een eigen ronde bij.

### 4. Ter informatie: letters van 130%

Op 320 bij 568 en 360 bij 640 valt de grote knop dan onder het eerste scherm, en de balk komt pas na het scrollen. De gele knop in de
bovenbalk is wel in beeld. Live is het net zo.

## De vier dingen waar je naar vroeg

**"App of bel ons" aantikken.** Werkt overal. Er zijn tien links per pagina. Ik tikte ze aan in C en D, op telefoons van 320, 360 en 390
px breed en op bredere schermen, elk op vijf plekken: 550 tikken, allemaal op de goede link en op de goede plek geteld. Op een telefoon
zijn ze 29 tot 71 px breed en ongeveer 30 px hoog. Ze raken elkaar nergens. Op een breed scherm staat het nummer erbij, de rand bij het
toetsenbord blijft om de woorden, en in wat een schermlezer krijgt, staat "ons" niet meer dubbel.

**`fbclid`.** Klopt. In 18 van de 19 situaties kwam de juiste bron uit; de negentiende is bevinding 2. Een gewone klik telt als `facebook`
of `instagram`, medium `referral`. Onze eigen codes gaan voor, en `gclid` blijft een advertentie. De code zelf komt nergens op de pagina of
in de link naar het formulier. Wie de meting uitzet of in zijn browser vraagt om niet gevolgd te worden, krijgt ook met `fbclid` geen
cookie. Dat Facebook en Instagram `fbclid` achter elke link zetten, weet ik uit het hoofd; ik kon het niet nazoeken.

**De zin over de meting.** "Op welke knoppen, links en vragen je klikt" klopt: de woorden in de tekst tellen mee als appen of bellen.

**De minuten waarin de nieuwe code met de oude teksten draait.** Gaat goed. Er veranderen dan twee dingen: de woorden "App of bel ons" zijn
aan te tikken, op een breed scherm met het nummer erbij, en in de voettekst staat "links" (met de patch ook de privacyzin). De
zelfcontrole vindt geen problemen. Andersom werkt het ook: moet je de code terugzetten, dan toont de oude code C en D zonder fouten.

## De voorstellen

| Voorstel | Wanneer | Nieuwe ronde nodig? |
| --- | --- | --- |
| De privacyzin met link, een test en de bron in `content/feiten.md` | Met deze uitrol | Nee |
| De app van Instagram herkennen, met een test | Mag met deze uitrol mee | Nee |
| De bron voor "bijvoorbeeld €320" in `content/feiten.md` | Mag met deze uitrol mee | Nee, het is geen tekst voor kandidaten |
| "is dat bijvoorbeeld €320" op de pagina | Volgende versie | Ja: C en D krijgen een nieuwe hash |

De eerste drie zitten in `tmp-criticus/voorstel.diff`. Getest op een schone kopie: `npm test` slaagt met 84 van 84, en alle 27 hashes
blijven gelijk. Drie proeven falen zonder de wijziging in de code. De vierde staat apart in `tmp-criticus/voorstel-volgende-versie.diff`,
zodat je hem niet per ongeluk meeneemt.

**Let op bij `content/feiten.md`:** de twee citaten van trueculture.nl komen uit je bericht. Ik heb geen internet en kon ze niet nalezen.

## Niet nagelopen

- trueculture.nl zelf, dus ook niet of `/privacy` opent.
- Facebook, Instagram en WhatsApp zelf. De proeven gebruiken nagemaakte bezoeken.
- Safari, echte telefoons en een echte schermlezer.
- De echte database en de uitrol op Vercel.
