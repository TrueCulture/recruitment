# Oordeel over de opmaak voor grote letters, ronde 1

- **Cijfer:** 7, en met de patch hieronder een 9
- **Oordeel:** `revise`. Neem je `tmp-criticus/voorstel.diff` letterlijk over, dan is het `approve` en is er geen nieuwe ronde nodig.
- **Bekeken:** `site/assets/styles.css`, `site/lib/render.js`, de nieuwe proeven en de zin in `CLAUDE.md`, in de bevroren kopie van
  27 december 2026. In versie C en D, met steeds één versie live.

Met gewone letters verandert er niets wat een bezoeker slechter vindt. Met grote letters is de vacaturepagina duidelijk beter. Eén ding
houdt de uitrol tegen: op het overzicht `/werk` haalt de wijziging de knoppen om te appen en te bellen weg.

## Bevindingen, op volgorde van ernst

### 1. Groot: op het overzicht verdwijnen appen en bellen uit het eerste scherm

Waar: `.top .btn{display:none}` in het nieuwe blok van `site/assets/styles.css`.

De uitleg erboven zegt dat dezelfde knoppen "right below it, and in the bar at the bottom" staan. Dat klopt op een vacaturepagina, niet op
het overzicht: daar is geen balk onderaan. Op deze schermen pasten de twee ronde knoppen vóór de wijziging gewoon, en nu zijn ze weg:

| Letters | Scherm | Appen en bellen voor | Appen en bellen na |
| --- | --- | --- | --- |
| 150% | 320 px | bovenaan in beeld | 2494 px naar beneden |
| 175% | 360 px | bovenaan in beeld | 2985 px naar beneden |
| 175% | 390 px | bovenaan in beeld | 2827 px naar beneden |
| 200% | 412 px | bovenaan in beeld | 3359 px naar beneden |

Wat overblijft, is de link "Solliciteer direct" op 728 tot 965 px, ook buiten het eerste scherm. Het bedrijf wil dat formulier, appen en
bellen even zwaar tellen, en dit treft precies de mensen voor wie de wijziging bedoeld is.

Oplossing (in de patch): verberg de knop alleen op een vacaturepagina, en laat het logo op het overzicht niet meegroeien.

```css
.has-sticky .top .btn{display:none}
.logo img{height:40px}
.top-talk .btn{width:2rem}
```

### 2. Klein: in versie D breekt het woord "Solliciteer" in de knop zelf

Bij 175% en 200% op 320 px en bij 200% op 360 px. Dat was al zo, maar `groot5.mjs` ziet het niet: het kijkt in knoppen alleen naar tekst in
een `span`. Oplossing (in de patch): als twee knoppen naast elkaar niet passen, komen ze onder elkaar.

```css
.talk{grid-template-columns:repeat(auto-fit,minmax(5.1rem,1fr))}
```

De patch lost ook gebroken woorden op in koppen ("verwachten", "verdient") en in "Bekijk alle vacatures" op `/werk/niet-meten`.

### 3. Klein: een regel in het nieuwe blok doet niets

`.role,.undecided{padding:1rem}` wordt overschreven door het blok voor telefoons dat erna komt (`1.25rem`). De patch zet het nieuwe blok
achter dat blok.

### 4. Klein: `forward` zegt soms `true` terwijl er niets is nagekeken

Dat gebeurt als een pagina geen live versie heeft, als haar functie ontbreekt en als ze niet kan worden opgebouwd. `ok` is dan al `false`,
dus je mist geen storing. In de patch is `forward` dan `false`.

### 5. Klein: vier fouten glippen door de nieuwe proeven

Haal je een van deze vier weg, dan slagen alle proeven toch: de kleinere regel boven de kop, de kleinere rand, `text-wrap:pretty`, en
`forward = false` in de zelfcontrole. Ook bevinding 1 en 2 zag geen proef. De patch vult dat aan: hij opent de pagina Noord-Nederland
(de langste naam, en de pagina waar alle posts naar verwijzen), kijkt of contact in het eerste scherm staat, en zoekt gebroken woorden in
knoppen en koppen.

### 6. Klein, in `CLAUDE.md`: zeg wat er moet gebeuren als `forward` niet `true` is

In dezelfde run staat dat je een kapotte versie op `paused` zet. Daar is een ontbrekende doorstuurregel geen reden voor. Voeg toe na
"(de regel om de vacature door te sturen staat erop).":

> Is hij `false`, dan ontbreekt het adres `deel-<regio>` in `site.links` of klopt het niet: zet het terug met `links-sql deel`. Pauzeer er
> geen versie voor.

### 7. Klein: de meting vergeleek C met D

`?v=C` kiest geen versie: de site accepteert daar alleen het nummer van een versie. Ik haalde `?v=C` 40 keer op en kreeg 19 keer C en 21 keer
D. De "hooguit 29 px langer of korter" uit de achtergrond is precies het verschil tussen C en D. Het echte verschil door deze wijziging is
0 px. Verbeter `groot5.mjs` en `losse-woorden.mjs` voordat je ze opnieuw gebruikt, en neem de 29 px niet over in het logboek.

### 8. Ter informatie: soms groeien alleen de letters

In een app op Android en met "aA" in Safari groeien, voor zover ik weet, alleen de letters. De grenzen in de opmaak verschuiven dan niet, en
de nieuwe regels doen niets. "A page nobody sees" in de proef is dus te stellig. Nagebootst: bij 130% op 360 px valt de belknop onderaan in
versie D 9 px buiten beeld (in C niet), en bij 200% is de pagina 385 px breed op een scherm van 360. Voor en na de wijziging is dat gelijk.
Iets voor een eigen ronde.

## Antwoord op de vier vragen

**Gewone letters: niets slechter.** In 120 vergelijkingen (320 tot en met 1440 px, C en D, de vier vacaturepagina's, het overzicht,
`/werk/niet-meten` en de foutpagina) staan de kop, de zinnen eronder en de knoppen op precies dezelfde plek. Losse woorden op de laatste
regel: van 328 naar 90 op telefoons, dus meer winst dan de helft die je noemde.

**Grote letters: past nu overal, op bevinding 1 en 2 na.** Voor de wijziging was de pagina in 34 van 128 metingen te breed, nu nooit. Ook
tussen de gemeten schermen in (elke 6 px van 300 tot 660) past alles. Op de vacaturepagina staan de drie manieren van contact nu meteen in de
balk onderaan. Dat is beter dan de ene knop die er eerst half in beeld stond. Lange woorden zoals "opdrachtgevers" breken nog op smalle
schermen, veel minder vaak dan eerst.

**De zelfcontrole klopt.** In twaalf situaties meldde hij elke ontbrekende of verkeerde doorstuurregel. Vals alarm vond ik niet, wel een
tussenstand: zet je een nieuwe pagina en haar adres `deel-<regio>` niet in één opdracht live, dan meldt hij in de tussentijd een probleem.

**De proeven vangen de hoofdzaak.** `tests/site.test.mjs` slaagt met 34 van 34 en `tests/browser.test.mjs` met 15 van 15. Met de oude opmaak
faalt de nieuwe proef, zoals het hoort. Wat erdoor glipt, staat bij bevinding 5.

## De patch

`tmp-criticus/voorstel.diff`, toe te passen met `patch -p1`. Hij raakt `site/assets/styles.css`, `site/lib/render.js` en de twee
testbestanden; de zin voor `CLAUDE.md` zit er niet in.

- Op een schone kopie slagen alle 86 proeven.
- Acht kapotgemaakte versies worden allemaal gevangen, ook die uit bevinding 1, 2, 4 en 5.
- Met gewone letters is de pagina in alle 120 vergelijkingen gelijk aan jouw versie. Daarna heb ik in het blok voor grote letters nog de
  tekst in de knoppen gecentreerd; die 120 heb ik niet opnieuw gemeten, de 86 proeven wel.
- Een keuze die je ziet: op een vacaturepagina blijft met grote letters ook het logo op zijn gewone maat.

## Niet nagelopen

- Safari, Firefox en echte telefoons. `text-wrap:pretty` breekt in Safari mogelijk anders af. Op 375 bij 548 is er onder de grote knop 84 px
  over, dus een extra regel past.
- De echte database: of de vier `deel-`adressen er nu in staan.
