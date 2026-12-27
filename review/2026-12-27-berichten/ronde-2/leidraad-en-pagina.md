# Oordeel leidraad, belleidraad, teampagina, uitdraai en weekmail, ronde 2

| Onderdeel | Cijfer | Oordeel |
| --- | --- | --- |
| Leidraad `content/kennismaking.md` | **8** | **approve** |
| De gewijzigde zinnen in `content/belscript.md` | **8** | **approve** |
| Teampagina | **8** | **approve** |
| Uitdraai | **8** | **approve** |
| Weekmail | **7** | **revise** |

Er zijn geen blockers en er is één groot punt: de weekmail. De grote punten van ronde 1 zijn allemaal opgelost. Alle voorstellen staan in `tmp-criticus/voorstel.diff`. Op een verse kopie slagen daarmee de
inhoudsregels, `tests/content.test.mjs` (24) en `tests/team.test.mjs` (21). `npm test` in zijn geheel heb ik niet gedraaid.

## Groot (major)

### 1. Weekmail: een statuspost wordt een bericht voor kandidaten en verliest zijn datum

`scripts/weekmail.mjs`, `TO_CANDIDATE`. De opdracht `node scripts/weekmail.mjs 53 https://voorbeeld.nl/team wa-bijbaan-1@2026-12-29 wa-werkdag-1@2027-01-05` geeft:

> Deze berichten voor kandidaten zijn nieuw of aangepast. Stuur ze als het zover is:
> - Status of story: bijbaan
> - Status of story: een werkdag

De dagen die je meegeeft, zijn weg, zonder melding. Een collega leest dat hij dit aan een kandidaat moet sturen, en niemand weet wanneer het online moet. De twee nieuwe onderwerpen zijn wel toegevoegd aan de teampagina, maar niet hier.
De teksten zelf horen niet bij deze ronde, deze regel wel. Het gaat mis in de eerste weekmail waar ze in staan. De mail uit de opdracht (`wa-welkom-1` en `wa-status-1`) klopt.

Oplossing: `/^wa-(?!status|bijbaan|werkdag|doorsturen|automatisch)/`. Er is een proef bij die elke post van dit soort langsloopt.

## Klein (minor), allemaal in de patch

**Weekmail**

2. Onderaan de mail staat de afwijzing met "[reden die met het werk te maken heeft]", zonder de lijst van wat nooit een reden is. Dat de aanwijzingen op de teampagina staan, lees je alleen helemaal bovenaan. Zet het bij elk
   bericht voor een kandidaat, na de regel over wanneer je het stuurt: "Lees eerst de aanwijzingen op de teampagina."

**Leidraad**

3. Stap 5, "Noem hetzelfde uurloon als aan de telefoon." Wie op 30 december belt en op 5 januari kennismaakt, noemt dan een bedrag dat misschien niet meer geldt. Dit hoort bij het grote punt bij `wa-welkom-1` (zie `oordeel.json`). Erbij: "Is
   het intussen omhooggegaan, op 1 januari, op 1 juli of door een verjaardag? Noem dan het nieuwe bedrag."
4. Stap 7, het verblijfsdocument. Er staat dat je leest of er een werkvergunning nodig is, maar niet wat dat betekent, en niets over een paspoort van buiten de EU. Erbij: "Is die nodig, dan mag iemand pas beginnen als de vergunning er is. Is
   het een paspoort van buiten de Europese Unie, vraag dan ook om het verblijfsdocument." Dit weet ik uit mijn hoofd: laat de agent het opzoeken bij de Arbeidsinspectie.
5. Over de leeftijd van wie 18 of ouder is, staat er niets, terwijl het uurloon hier van de leeftijd afhangt. Een collega kan dan laten meewegen dat iemand duurder is, en dat mag niet. Stap 6, na "Voor iedereen gelden dezelfde punten.": "Bij wie 18 of ouder is,
   telt de leeftijd nooit mee, ook niet omdat het uurloon hoger is."
6. Stap 6, "Schrijf direct na het gesprek bij elke vraag en bij het proberen op wat iemand zei of deed." Je leest eerst "het proberen op". Beter: "Schrijf direct na het gesprek op wat iemand zei of deed, bij elke vraag en bij het oefenen."

**Belleidraad**

7. "Kijk of de lijst nog klopt" gaat over vandaag, terwijl iemand later begint. Beter: "Kijk of de lijst ook klopt op de dag dat iemand begint: het wettelijk minimumloon verandert elk jaar op 1 januari en 1 juli".
8. Na het gesprek mag je alleen "dagen, afspraak en open vragen" opschrijven. De leidraad vraagt bij de kennismaking ook "welk uurloon". Voeg toe: "het uurloon dat je noemde". De zin over de weekmail is goed.

**Teampagina**

9. **Een sollicitatie met een tijd erin.** Er staan twee aanwijzingen voor hetzelfde: "Schrijf dan "Ik bel je [dag] om [tijd]."" en de knop "Een tijd om te bellen". Wie op de knop tikt, stuurt "Leuk dat je appt! Top, dan bel ik je morgen om
   16.15 uur." Dan hoort Lisa niet dat haar sollicitatie binnen is. Met de patch maakt de knop: "Hoi Lisa! Tom van True Culture hier. Je sollicitatie is binnen, leuk! Ik bel je morgen om 16.15 uur." De losse zin is daar weg.
10. **Twee punten achter elkaar.** Typt een collega een punt achter de reden, dan staat er in de afwijzing "op de dagen dat jij kunt..". De patch haalt die punt weg, bij elk vakje aan het eind van een zin.
11. **"Als er geen reactie komt"** staat boven de aanwijzingen bij "Iemand is niet gekomen", maar die beginnen sinds ronde 1 met "Noemt iemand een nieuwe dag?" Wie een antwoord krijgt, klapt dat dus niet open. Beter: "Wat je daarna doet".
12. **Het voorbeeld bij het contract is "vrijdag"**, en bij de training "donderdag 7 januari". Zo lijkt het of het contract na de training komt, terwijl het ervoor getekend moet zijn. Beter: "dinsdag".
13. **"Lukt niet, of al voorbij"** zegt niet wat er niet lukt. Even lang en duidelijk: "Die tijd kan niet (meer)".

**Uitdraai**

De inhoud is volledig. De twee aanwijzingen die beter kunnen (een leeftijd bij een vraag over loon, en "in plaats van de eerste zin"), staan bij `wa-antwoord-3` in `oordeel.json`.

## Het samengestelde bericht (uurloon en beltijd)

> Hoi! Tom van True Culture hier. Leuk dat je appt!
>
> Voor jou is het vaste uurloon €15,29 bruto. Daar komt provisie bovenop, en die hangt af van je resultaat.
>
> Top, dan bel ik je morgen om 16.15 uur.

Goed: het geeft antwoord, vraagt niets wat diegene al zei, en noemt provisie samen met het vaste uurloon. Zonder begroeting klopt het ook, net als met "Sorry, die tijd lukt me niet. Kan ik je [dag] om [tijd] bellen?" Het uurloon, de dag en de
tijd zijn leeg als je na het kopiëren de pagina verlaat. Op een laptop waarschuwt de pagina: "Let op: dit uurloon stuurde je net ook al." Alleen de aanwijzing "in plaats van de eerste zin" klopt hier niet (zie `oordeel.json`).

## Wat er met ronde 1 is gedaan

- **Opgelost:** alle grote punten over de teksten, de leidraad, de zin over de weekmail, de waarschuwing op de laptop, "22, en morgen na 4 uur" en de afspraak die geen afspraak was.
- **De drie punten die anders zijn gedaan:** ik ben het met alle drie eens. Bij een tijd en bij een sollicitatie staat een knop voor jonger dan 18, en die geeft het goede antwoord, met en zonder begroeting. "Bel dan meteen, en zeg eerst sorry" is
  genoeg zonder de twee weggelaten zinnen. "Noemt iemand allebei?" klopt met wat de pagina maakt.
- **Nieuw ontstaan sinds ronde 1:** punt 1, 9 en 11, en "in plaats van de eerste zin" bij `wa-antwoord-3`.

## Wat ik heb nagespeeld

In Chromium op 390 x 844, op 320 x 640 en op een laptop (1280 x 800), zonder verkeer naar buiten en met het klembord teruggelezen:

- een leeftijd, een tijd en allebei, als eerste appje en als vervolg, ook als de tijd niet kan of als iemand toch 17 is;
- "Is dit deur-aan-deur?" en "Ben ik te oud?" met een leeftijd of tijd erbij, en de drie soorten sollicitatie;
- de vier kaarten bij de kennismaking, ingevuld zoals een collega typt ("4 uur", "morgen per mail", een punt achter de reden);
- op de laptop drie kandidaten na elkaar.

Op 320 pixels is niets te breed, ook niet met alles opengeklapt. Met de patch heb ik dezelfde situaties opnieuw gespeeld: alleen de bedoelde zinnen zijn anders. De nieuwe proeven vallen om op de aangeleverde versie.

## Niet nagekeken

- Er was geen internet. De bronnen uit de achtergrond (minimumuurloon, identiteitsbewijs, verblijfsdocument, sollicitatiecode) heb ik niet zelf geopend. Wat ik over de AVG, leeftijd en een paspoort van buiten de EU zeg, komt uit mijn hoofd.
- Laat de agent opzoeken of en wanneer de Nederlandse wet over loontransparantie ingaat (Europese richtlijn 2023/970). Voor zover ik weet mag een sollicitant dan vóór het gesprek weten wat het loon is, en mag je niet naar zijn vorige loon vragen.
  De werkwijze past daar al bij, als de collega het bedrag echt noemt voordat iemand langskomt.
- Een echte telefoon, WhatsApp zelf, de pagina op claude.ai, de links naar buiten, `npm test` in zijn geheel en `npm run test:db`.
