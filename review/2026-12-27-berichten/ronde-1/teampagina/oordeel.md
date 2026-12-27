# Oordeel: teampagina, uitdraai en weekmail bij de nieuwe berichten, ronde 1

**Cijfer 7, verdict: revise.**

| Onderdeel | Cijfer | Oordeel |
| --- | --- | --- |
| Teampagina | **7** | **revise** |
| Uitdraai | **8** | **approve** |
| Weekmail | **6** | **revise** |

Er zijn geen blockers. De nieuwe keuzes doen wat ze beloven: elke situatie uit de opdracht levert een bericht op dat klopt, en een leeg vakje wordt altijd geweigerd. "De kennismaking" is te vinden, de leidraad
leest goed en alle verwijzingen kloppen. Drie dingen houden het tegen: een opgelost punt uit ronde 4 is terug, een leeftijd en een tijd in één appje hebben geen passend bericht, en de weekmail maakt van een
bericht een afspraak.

De patch `tmp-criticus/voorstel.diff` lost punt 1 tot en met 15 op. Ik heb hem op een verse kopie toegepast met `patch -p1`: daarna slagen alle 93 proeven van `npm test`. Punt 16 en 17 zijn tekst en staan er niet in.

## Grote bevindingen (major)

**1. Op een laptop krijgt een kandidaat weer zonder waarschuwing de tijd van de vorige, en bij een uurloon klopt de waarschuwing niet.** `teampagina.html`, `copy()`.
Dit is punt 4 uit ronde 4. Staat WhatsApp in een venster naast de pagina, dan wist de pagina niets, en dan moet zij waarschuwen. Nagespeeld, in beide versies:

| | Vorige versie | Deze versie |
| --- | --- | --- |
| Lisa: "Top, dan bel ik je vandaag om 16.00 uur." | Gekopieerd | Gekopieerd |
| Bram: "Je sollicitatie is binnen, leuk! [...]" | Gekopieerd voor Bram | Gekopieerd voor Bram |
| Kim, vakjes niet veranderd: "Top, dan bel ik je vandaag om 16.00 uur." | "Gekopieerd. Let op: deze dag en tijd stuurde je net ook al." | **Alleen "Gekopieerd"** |

Oorzaak: een sollicitatie heeft nu ook een vakje ("binnen 24 uur" of "vandaag"), en de pagina onthoudt maar één vorig bericht. Met een leeftijd ertussen gaat het net zo mis. De proef die dit bewaakte, is in dezelfde
wijziging uit `tests/team.test.mjs` gehaald. Daarom slaagt alles.

Bij het uurloon staat er wel iets, maar het verkeerde. Lisa (22) krijgt haar bedrag, daarna krijgt Bram (19) hetzelfde bedrag, en de pagina zegt: "Let op: deze **dag en tijd** stuurde je net ook al." In dat bericht staat geen
dag en geen tijd, dus de collega leest eroverheen. Een verkeerd uurloon in een appje is een toezegging op papier.

Oplossing: onthoud per vakje wat er het laatst wegging, en noem wat er is blijven staan. De proef is terug, ook voor het uurloon.
```js
let sent = null, gone = null, last = {};   // in visibilitychange: sent = null; last = {}; gone = {};
// in copy(), in plaats van rest, same, say.textContent en last:
const rest = person.filter((k) => k !== 'voornaam'), kept = rest.filter((k) => last[at(k, cards[n])]?.value === own(k, n)), before = last[at(rest[0], cards[n])]?.who;
const left = [kept.includes('uurloon') && 'dit uurloon', kept.includes('dag') && kept.includes('tijd') && 'deze dag en tijd'].filter(Boolean).join(' en ');
say.textContent = who ? `Gekopieerd voor ${who}${rest.length && kept.length === rest.length && before !== who ? `. Let op: de rest is nog hetzelfde als bij ${before || 'de vorige'}.` : ''}` : `Gekopieerd${left && `. Let op: ${left} stuurde je net ook al.`}`;
for (const k of rest) last[at(k, cards[n])] = { value: own(k, n), who };
```

**2. "22, en morgen na 4 uur kan ik": voor het meest logische antwoord op ons eigen bericht is er geen passend bericht.** `teampagina.html`, `answer()`.
Onze antwoorden op "Wat verdien ik?" en "Wat is het uurloon?" vragen "hoe oud ben je?" en eindigen met "Wanneer komt het uit?". Mensen beantwoorden dat in één keer. De pagina kan dat niet:
- Kies je de leeftijd, dan eindigt het bericht met "Zal ik je even bellen? [...] Wanneer komt het uit?" Dat zei diegene net.
- Kies je de tijd, dan hoort diegene het uurloon niet, terwijl we schreven: "Dan zeg ik je meteen wat het is."
- Staan de vraag, de leeftijd en de tijd in één appje, dan zet de pagina na de beltijd het antwoord klaar dat vraagt: "hoe oud ben je?"

De collega moet dus zelf knippen, en dat wilde deze wijziging juist voorkomen.

Oplossing: bij de leeftijd een knop "Er staat ook een tijd in", bij de tijd een knop "Er staat ook een leeftijd in". Het bericht is dan de eerste alinea na een leeftijd, met de zin bij een tijd eronder:
> Op jouw leeftijd is het vaste uurloon [uurloon]. Daar komt provisie bovenop, en die hangt af van je resultaat.
>
> Top, dan bel ik je [dag] om [tijd].

De aanwijzing over "morgen" komt mee, en de knop voor een tijd die niet kan ook. Die heet nu "Lukt niet, of al voorbij": met de lange naam viel "Kopieer" op 390 pixels net onder de rand, en nu staan de knoppen naast elkaar.
Leg dit samengestelde bericht ook voor aan de criticus van de teksten. Het leunt op de alinea's: het uurloon moet in de eerste alinea blijven en het aanbod om te bellen in de tweede.

**3. In de weekmail wordt een bericht een afspraak.** `weekmail.mjs`. Met `wa-welkom-1@2026-12-29` staat er bovenaan:
> Dit kunnen jullie deze week plaatsen: [...] Dinsdag 29 december: Ja: de eerste training

Wie dat leest, denkt dat er dinsdag een training is. Net zo: "Dinsdag 29 december: Iemand is niet gekomen" en "Dinsdag 29 december: Nee: jullie gaan niet verder". Een bericht aan één kandidaat plaats je niet en heeft geen dag, maar
zonder datum weigert het script. Na goedkeuring van deze teksten staat dit in de eerstvolgende weekmail. De tekst van het bericht zelf staat er goed in.

Oplossing: een eigen lijst zonder datum, en boven de tekst wanneer je hem stuurt.
> Deze berichten voor kandidaten zijn nieuw of aangepast. Stuur ze als het zover is:
> - Ja: de eerste training

Zet in het draaiboek, bij stap 8 van de wekelijkse run: "Een bericht voor een kandidaat (zoals `wa-welkom-1`) krijgt in de weekmail geen datum, ook niet als je er een meegeeft." Die regel staat niet in de patch.

## Kleine punten (minor), verwerkt in de patch

4. **"Een sollicitatie" onthoudt de keuze van de vorige kandidaat.** Na iemand die niets hoorde, geeft een tik op "Een sollicitatie" en "Kopieer" aan Lisa, die net haar gegevens stuurde: "Sorry, je sollicitatie is niet bij ons aangekomen." Geen vakje
   houdt dat tegen. De gekozen knop is wel zwart. Oplossing: `state.apply = 0` bij elke tik in stap 1.
5. **Een tijd die niet kan, blijft staan.** Eerst "vandaag, 16.00 uur" ingevuld en dan pas de knop: "Sorry, die tijd lukt me niet. Kan ik je vandaag om 16.00 uur bellen?" Oplossing: maak dag en tijd leeg bij die tik.
6. **Jonger dan 18 ontbreekt bij een tijd en bij een sollicitatie.** "Ik ben 17, bel me morgen na 4 uur" geeft daar een belafspraak, terwijl de regel is: eerst uitzoeken, geen afspraak. Oplossing: ook daar een knop. En komt een eerste appje "ik ben 17" binnen via
   "Iemand noemt een leeftijd", dan mist het antwoord de begroeting en je naam. Oplossing: laat dan beide vormen zien.
7. **"Ik wil graag meer weten, ik ben 22" krijgt alleen het uurloon.** De uitleg over het werk valt weg, en de pagina zegt dat niet. Oplossing: toon ook dan de regel "Vroeg diegene ook nog iets anders [...]".
8. **Taalfout.** "Stelde diegene ook nog iets anders dan wat het verdient?" wordt "Vroeg diegene ook nog iets anders dan wat het verdient?"
9. **"Noemde diegene al een tijd? Bevestig dan die tijd."** Er staat niet hoe. Oplossing: de knop "Een tijd om te bellen" eronder.
10. **Na een keuze staat het vervolg buiten beeld.** Na "Iemand noemt een leeftijd" begint de aanwijzing op 924 pixels, op een scherm van 844. Na "Alleen dat iemand wil solliciteren" begint het bericht op 978. Bij een vraag schuift de pagina er zelf naartoe. Oplossing: hier ook.
11. **Een nee staat vijf schermen onder de kop "De kennismaking"** (4327 pixels). Oplossing: onder de kop een knop naar elk bericht, ook bij "Na het belletje". Dan is het twee tikken.
12. **Welke reden nooit mag, zit dicht.** "Leeftijd (van 18 of ouder), afkomst, een accent [...] is nooit een reden" staat achter "Lees dit voordat je begint", terwijl je het nodig hebt als je de reden typt. Oplossing: op deze kaart staat het open.
13. **"De vakjes zijn leeg voor de volgende", maar "Wie er klaarstaat" blijft staan.** Begint de volgende op een andere dag, dan vraagt die naar de verkeerde collega. Oplossing: `wie` in `PERSON`.
14. **Het vakje voor het uurloon heeft geen voorbeeld.** Wie alleen een getal typt, stuurt een bedrag zonder euroteken en zonder "bruto". Oplossing: "bijvoorbeeld €… bruto".
15. **"Het eerste appje" en "Een vervolgvraag" passen op 390 net niet naast elkaar** (2 pixels). Oplossing: 11 in plaats van 12 pixels ruimte. Dat scheelt een regel.

## Voor de criticus van de teksten (minor, niet in de patch)

16. `wa-antwoord-3`, `when_to_use`: "Stuur nooit een herinnering." spreekt de pagina tegen, want daar staan twee kaarten die "Herinnering" heten. Voorstel: "Reageert iemand niet meer, stuur dan geen herinnering." Let op de grens van 300 tekens.
17. Dezelfde tekst begint met "Als iemand appt." Onder "Afspraken bij het appen" staat dat als losse regel die niets zegt. Voorstel: weglaten.

## Wat ik heb nagespeeld

In een echte browser (Chromium, verkeer naar buiten geblokkeerd), met het klembord teruggelezen. Tikken zijn inclusief de vakjes. Scrollen is in pixels, eerst op 390 x 844 en dan op 320 x 640.

| Situatie | Tikken | Scrollen nu | Met de patch | Uitkomst van de aangeleverde versie |
| --- | --- | --- | --- | --- |
| "Hoi", zonder vraag | 2 | 2078 / 2641 | 1988 / 2641 | Goed. Korter als je op "Ik wil graag meer weten" tikt |
| "Wat verdien je? Ik ben 22" | 5 | 512 / 1064 | 475 / 1118 | Goed, één bericht |
| "Ik ben 17" als eerste appje | 3 | 706 / 1012 | 652 / 1012 | Goed: geen bedrag, geen belafspraak |
| "17" als antwoord | 3 | 357 / 655 | 0 / 255 | Goed |
| "22" als antwoord | 3 | 810 / 1158 | 0 / 572 | Goed |
| Uurloon en "morgen na 4 uur", van gisteravond | 7 | 661 / 1167 | 607 / 1221 | Goed: "vandaag om 16.15 uur", daarna het uurloon |
| De tijd is al voorbij | 5 | 695 / 971 | 0 / 439 | Goed, maar zie punt 5 |
| Doorgestuurde sollicitatie van gisteren | 6 | 1192 / 1578 | 1233 / 1733 | Goed: "Ik bel je vandaag" |
| "Ik wil solliciteren" | 4 | 880 / 1243 | 220 / 796 | Goed |
| Solliciteerde op de site, hoort niets | 4 | 941 / 1303 | 292 / 940 | Goed |
| "22, en morgen na 4 uur" | 7, met de patch 6 | - | 264 / 831 | Mis: punt 2 |
| Niet gekomen, ja, eerste dag en nee | - | - | - | Berichten goed; vinden kan sneller (punt 11) |
| Laptop, 1280 x 800, kandidaten na elkaar | - | - | - | Mis bij tijd en uurloon (punt 1); goed bij sollicitatie, afwijzing en eerste dag |

- **Alle keuzes achter elkaar:** 136 berichten gekopieerd en 138 keer geprobeerd met één leeg vakje. Nooit een haak in een bericht, nooit een dubbele begroeting, elk leeg vakje geweigerd.
- **De kennismaking:** 10 delen, dicht 693 en open 4893 pixels. Leesbaar in licht en donker. Alle verwijzingen, ook die in het belleidraad, komen uit bij de goede kaart.
- **Opmaak:** niets te breed op 320, 390 en 1280, in licht en donker.
- **Uitdraai:** volledig, met bij elk nieuw bericht wanneer je het stuurt en waar je op let.
- **De punten uit ronde 3 en 4:** nog steeds opgelost, behalve punt 4 uit ronde 4. De twee wensen voor de volgende versie (een tijd die niet uitkomt, een sollicitatie van gisteren) zijn uitgevoerd.

**Met de patch** heb ik dit opnieuw gespeeld, plus elke vraag met een leeftijd, een tijd en allebei: 214 berichten, geen fout, en nergens een vraag naar iets wat diegene al zei. Een doorgestuurde sollicitatie kost iets meer
scrollen, door de knoppen die erbij zijn gekomen; op 320 pixels geldt dat ook voor twee andere situaties.

Vier proeven zijn nieuw en drie bestaande zijn uitgebreid. Ik heb veertien keer een stuk van de herstellen weggehaald, en elke keer faalde er een proef. Punt 9, 14 en 15 hebben geen eigen proef. Letterlijke zinnen uit de
berichten staan ook in de proeven: verandert de criticus van de teksten er een, pas de proef dan mee aan.

`npm test` maakt `tests/fixture.json` opnieuw, omdat daar nog `wa-antwoord-2` in staat. Neem dat bestand mee in de commit.

**Niet gecontroleerd:** een echte telefoon, WhatsApp zelf, de pagina op claude.ai, de links naar buiten en `npm run test:db`.
