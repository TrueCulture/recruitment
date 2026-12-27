# Oordeel: teampagina "Klaar om te plaatsen", ronde 1

**Cijfer: 6. Oordeel: revise.** De basis is goed: alle teksten komen letterlijk op het klembord en haken kun je niet per ongeluk
versturen. Maar in vier alledaagse situaties gaat het mis: iemand van 17, een tweede kandidaat of regio, een geweigerd klembord en
een collega die pas na het plaatsen leest wat hij vooraf had moeten nagaan. En wie de pagina opent omdat iemand appt, ziet op zijn
telefoon alleen een planning.

Alle oplossingen hieronder staan uitgewerkt in `tmp-criticus/voorstel.diff` (past met `patch -p1` op `scripts/teampagina.html` en
`scripts/teampagina.mjs`). Ze zijn uitgeprobeerd op de pagina die daaruit komt: `tmp-criticus/team-voorstel/index.html`.

## Getest

Chromium met aanraken: 390 x 844, 360 x 740 en 320 x 640 en 1200 x 800, licht en donker. Niet te testen: een echte telefoon, WhatsApp
zelf en het kader op claude.ai. Dat kader is nagebootst: andere herkomst, `sandbox` zonder `allow-same-origin`, geen klembordrecht.

| Situatie | Uitkomst |
| --- | --- |
| a. "Is dit deur-aan-deur?" | Eerst 871 pixels scrollen. Daarna: 1 tik op de vraag, eenmalig je naam, 1 tik op Kopieer. Klembord letter voor letter gelijk aan `wa-antwoord-2`. |
| b. "wat verdien ik? ik ben 17" | **Mis.** Twee tikken leveren het bericht met €300+, €320 en "hoe oud ben je?". Zie 1. |
| c. Bellen en rekenhulp | Sommen kloppen, ook met 7,5 en 13,27 en met "€ 14,50" (17 combinaties). Leeg of letters geeft geen bedrag; een min-getal geeft wel een negatief bedrag. Zie 8. |
| d. Kennismaking | Haken versturen kan niet: niet via Kopieer of WhatsApp, niet met alleen spaties en niet met getypte haken. Wel gaan naam, dag en tijd van de vorige kandidaat mee. Zie 2. |
| e. Status en doorsturen | Goed: tekst met eigen link, aparte link voor Instagram, WhatsApp-link gelijk aan de tekst. |
| f. LinkedIn op 5 januari | Vanuit de planning 1 tik en je staat bij de goede post. Tekst, beeld en eerste reactie kloppen. Zie 5 en 11. |
| g. Indeed | Te begrijpen, maar de beslissing staat achterin 775 tekens grijze tekst. Friesland neemt de invulling van Groningen over. Zie 2 en 10. |
| Alle teksten | 31 van 31 teksten en 20 van 20 antwoorden (10 vragen, als eerste antwoord en als vervolg) letterlijk gelijk aan `content/posts.mjs`. |
| Toegankelijkheid | Geen contrast onder 4,5 (licht en donker), geen knop lager dan 44 pixels, elk veld een label, niets breder dan het scherm, geen dode links. |
| Privacy | Alleen de eigen naam van de collega wordt bewaard (`tc-naam`). Zonder localStorage werkt de pagina ook. Zie 14. |

## Grote bevindingen (major)

**1. Een 17-jarige krijgt het verkeerde antwoord.** `teampagina.html`, `answer()`. De waarschuwing "Is iemand jonger dan 18" is het
vijfde punt ónder de knop Kopieer en valt op 390 x 844 net buiten beeld. Het bericht dat je wel moet sturen, is nergens te kopiëren.
Oplossing: een eigen vraag "Ik ben jonger dan 18", met de zin die al in de goedgekeurde tekst staat, en bij elk antwoord een regel erboven:
```js
// teampagina.mjs, reply(): de zin komt uit de vaste antwoorden
const young = Object.values(c.answers).join(' ').match(/jonger dan 18[^']*'([^']+)'/)[1];
own.answers.splice(-1, 0, { question: 'Ik ben jonger dan 18', text: young, alone: true, notes: ['Noem nog geen bedragen en maak nog geen afspraak. Vraag het na in het team en laat het vandaag nog weten.'] });
// teampagina.html, answer(): boven het bericht; en bij alone geen slot met "Zal ik je even bellen?"
<b>Is iemand jonger dan 18?</b> Stuur dan alleen dit:<br><button data-q="…">Antwoord voor onder de 18</button>
```

**2. Gegevens gaan mee naar de volgende kandidaat en de volgende regio.** `teampagina.html`, `state.v`: een vakje met dezelfde naam is
overal hetzelfde. Gemeten: na de afspraak met Lisa staat bij "Iemand neemt niet op" al "Lisa" ingevuld, en één tik kopieert "Hoi Lisa".
Vul je daarna Bram in, dan krijgt hij de dag en tijd van Lisa. Bij Indeed neemt Friesland "Soort product of dienst" en "Op wat voor
plekken" over van Groningen, terwijl de aanwijzing "in deze regio" zegt; de ingevulde woorden vallen buiten het afgeknipte vak. Zo kan er
een onjuiste vacature online komen. Oplossing: alleen `naam`, `adres` en `duur` delen, de rest per kaart; voornaam, dag, tijd, regio en de
eigen zin wissen zodra het bericht is gekopieerd en de collega de pagina verlaat; melden voor wie er is gekopieerd:
```js
const SHARED = ['naam', 'adres', 'duur'];
const at = (k, card) => (SHARED.includes(k) ? k : `${card}|${k}`);
const PERSON = /^(voornaam|dag en datum|tijd|regio|één eigen zin)/;
// na kopiëren en weggaan (visibilitychange): verwijder de sleutels van PERSON; melding: `Gekopieerd voor ${who}`
```

**3. Kopieer werkt niet als het klembord geweigerd wordt.** `teampagina.html`, `copy()`. In het nagebootste kader blijft het klembord leeg en
staat er "De tekst is geselecteerd. Kopieer hem zelf." Een collega moet dan zelf het kopieermenu van zijn telefoon zien te openen (op een echte telefoon niet getest). Oplossing: eerst de
oude manier proberen. In hetzelfde kader stond daarna de hele tekst (808 tekens) op het klembord, en ook de link:
```js
const copyOld = (text) => {
  const was = document.activeElement, t = document.createElement('textarea');
  t.value = text; t.readOnly = true; t.style.cssText = 'position:fixed;top:0;left:0;opacity:0;font-size:16px'; document.body.append(t);
  t.focus({ preventScroll: true }); t.setSelectionRange(0, text.length);
  let ok = false; try { ok = document.execCommand('copy'); } catch { /* de melding helpt verder */ }
  t.remove(); was?.focus?.({ preventScroll: true }); return ok;
};
```
Lukt ook dat niet: "Kopiëren lukte niet. Houd de tekst hierboven ingedrukt en kies Kopiëren.", met `user-select:all` op `.msg`.

**4. Wie een appje of telefoontje krijgt, ziet daar op het eerste scherm niets van.** De planning vult het hele scherm. Het menu begint pas op
871 pixels (390 x 844), 968 (360 x 740) en 1092 (320 x 640). De planning heeft ook geen kopje. Oplossing: menu direct onder de inleiding,
en de planning als eigen onderdeel "Wat we wanneer plaatsen" na Bellen, ook in het menu. Dan begint het menu op 334 (390 breed) en 356
(320 breed) en staat "Iemand appt ons" in beeld. Let op: `.plan a` moet dan `.plan li a` worden, anders is de tekst zwart op zwart.

**5. "Lees dit voordat je begint" staat onderaan, dicht, onder de kopieerknoppen.** `teampagina.html`, `card()`. Bij de LinkedIn-posts staat daar
"openen de vacature en het formulier? Zo niet, plaats de post dan nog niet", bij Facebook wanneer je niet mag plaatsen. Wie van boven naar
beneden werkt, leest dat na het plaatsen. Oplossing: het blok direct onder de titel en de uitleg zetten, boven beeld en tekst. Bij "Iemand neemt
niet op" gaat het over daarna: noem het daar "Als er geen reactie komt".

## Kleine punten (minor), alle verwerkt in het voorstel tenzij anders vermeld

6. **Keuzes in het appgedeelte.** Veertien gelijke knoppen onder elkaar zonder kopje; "Volgende vraag" leest als "ga verder". Wordt: "1. Wat voor appje
   is het?" (Het eerste appje, Een vervolgvraag, Een sollicitatie) en "2. Wat vraagt diegene?".
7. **Verwijzing naar "Iemand appt ons"** vanuit Delen en LinkedIn opent het eerste antwoord met "Zal ik je even bellen?", terwijl de kaart zegt "beloof geen
   telefoontje". Zet erbij: (kies daar "Een vervolgvraag").
8. **Rekenhulp en belleidraad.** Onder de €300 ontbreekt "zeg dat dan ook": "Dit is minder dan de €300+ uit de vacature. Zeg dat er ook bij." Ook ontbreekt: "Is
   iemand jonger dan 18, reken dan nog niets uit." "8 uur" en "14,-" geven "nog invullen": laat die toe. Stap 4 krijgt een link naar de rekenhulp.
9. **Weekmail.** Het belleidraad vraagt waar mensen de vacature zagen; die regel ontbreekt: "Waar ze de vacature zagen (poster, status, via een collega,
   online):". Hetzelfde invulblok staat in `CLAUDE.md`: pas het daar ook aan (niet in het voorstel).
10. **Indeed.** Zet de lange uitleg als lijst onder "Eerst regelen", met voorbeelden in de twee vakjes, en noem Friesland en Drenthe "Vacature Friesland: nog
    niet plaatsen" zolang de plaats ontbreekt. Knip een tekst met vakjes niet af.
11. **LinkedIn.** De alt-tekst hoort bij het beeld en staat nu na de eerste reactie: zet hem ervoor, als "Beschrijving van het beeld (LinkedIn noemt dit
    alt-tekst)". Voor de bedrijfspagina zijn logo en omslag genoemd, maar ze staan niet op de pagina en niet in `content/beelden/` (niet in het voorstel).
12. **Poster.** Alleen het beeld staat er, niet het printbestand. "A4, 100%" klopt daar niet mee: op 100% is het beeld 42 bij 59 cm. Link naar `fileLink('poster-1.pdf')`.
13. **Woorden die niet bij deze pagina horen.** "de andere openingszin", "de andere alinea hieronder", "de tweede haken", "Vul in wat geel is" (de hele tekst is
    geel, en erop tikken doet niets) en "geef het door aan de recruitment agent" (hoe?). Het voorstel geeft de vervanging en het mailadres.
14. **Privacy.** `hot.snapshot(() => state)` neemt ook de voornaam en afspraak van een kandidaat mee als de pagina ververst. Beperk het tot
    `{ ...state, v: { naam: state.v.naam } }`.
15. **Eigen bezoeken uitzetten** staat onderaan een pagina van 30.000 pixels, terwijl de kaarten vragen om links te testen. Zet het bij de planning.
16. **Hulp bij voorlezen.** 43 knoppen heten alleen "Kopieer", en "Gekopieerd" blijft staan nadat de tekst is veranderd.
17. **Jargon in de aanwijzingen** (niet in het voorstel, hoort bij de volgende versie van de teksten): "via de feed", "met deze code", "een koppeling", "langs de
    criticus", "telt als bron 'whatsapp'".
18. **Planning veroudert** (werkwijze): op 5 januari staat 28 december nog bovenaan en niemand ziet of iets al geplaatst is. Maak de pagina opnieuw na elke
    plaatsing en laat weg wat gedaan is. Indeed verbergt dubbele vacatures.

## Voor de volgende ronde

Kijk na het publiceren op een echte telefoon, in de app en in de browser: kopieert de knop, laden de beelden, en kun je een beeld bewaren?
