# Oordeel: teampagina en mails aan het team, ronde 4

| Onderdeel | Cijfer | Oordeel |
| --- | --- | --- |
| Teampagina | **7** | **revise** |
| Mail aan het team | **8** | **approve** |
| Weekmail | **7** | **revise** |

Er zijn geen blockers. De 23 punten uit ronde 3 zijn verwerkt, en in alle gesprekken die ik heb nagespeeld, krijgt de juiste persoon het juiste bericht, op de juiste dag en zonder
lege plek. Wat nog misgaat, zit eromheen: vanaf welk account een LinkedIn-post komt, of de agent leest wat een collega doorgeeft, en over welke week de aantallen gaan.
Twee van die drie zijn door het verwerken van ronde 3 ontstaan.

De mail aan het team kan weg zoals hij is. Voor de andere twee staat het herstel klaar en uitgeprobeerd:

- `tmp-criticus/voorstel.diff`: de pagina, de weekmail, het belleidraad en de tests. Past met `patch -p1`.
- `tmp-criticus/voorstel-draaiboek.diff`: drie kleine stukken in `CLAUDE.md`. Een los bestand, zodat je daar apart over beslist. Bevinding 3 is pas opgelost als allebei erin zitten.
- `tmp-criticus/team-voorstel/index.html` en `tmp-criticus/weekmail-1-voorstel.html`: hoe de pagina en de weekmail er dan uitzien.
- `tmp-criticus/mail-voorstel.html`: de mail aan het team met de vier kleine verbeteringen.

Neem je dit letterlijk over, dan is er van mij geen nieuwe ronde nodig: de pagina en de weekmail krijgen dan een 8 en `approve`. Ik heb precies die versie nagespeeld. Op een schone kopie
met beide patches slagen alle 81 tests, en elke nieuwe controle faalt als ik het bijbehorende herstel terugdraai. Verander je iets aan de voorstellen, dan is een nieuwe ronde wel nodig.
Maak na de patch ook `content/klaar-om-te-plaatsen.md` opnieuw: daarin verandert één zin (punt 5).

## Grote bevindingen (major)

### Teampagina

**1. Nergens staat vanaf welk account een LinkedIn-post komt, en wat er staat, wijst de verkeerde kant op.** `teampagina.html`, `GROUPS`, onderdeel `linkedin`.
De eerste post staat op 5 januari. De bedrijfspagina is dan net gemaakt, dus haar kaart verdwijnt van de teampagina, en met die kaart de zin "Eerst moet de bedrijfspagina er zijn". Dat
laatste is nieuw: vóór deze ronde stond die zin er altijd. Ik heb de pagina gemaakt zoals die er op 5 januari uitziet. Onder de kop LinkedIn staat alleen nog "Berichten verstuur je met de
hand, vanaf je eigen profiel.", direct boven de kaarten met posts. Het woord bedrijfspagina komt in dat deel niet meer voor. Voor de meeste mensen is een post ook een bericht, dus wie
doet wat er staat, zet de posts op zijn eigen profiel. De uitdraai zegt het wel goed: "Waar: LinkedIn-bedrijfspagina". (De zin over berichten stond er al, en het oordeel van
ronde 3 nam hem zo over. Daar had dit al moeten opvallen.)

Voorstel, na de zin over de kaart:
> Posts plaats je vanaf de bedrijfspagina, niet vanaf je eigen profiel. Kun je daar niet bij? Vraag dan de collega die de pagina maakte om je beheerder te maken. Uitnodigingen en berichten
> aan één persoon verstuur je juist met de hand, vanaf je eigen profiel.

En in de planning en de weekmail (`planName` in `teampagina.mjs`): "(post op de LinkedIn-pagina)" in plaats van "(post op LinkedIn)".

**2. Wat een collega volgens de pagina doorgeeft, laat de agent liggen.** Koptekst, "Eén keer per week" en het belleidraad.
De pagina zegt: "Mail dat naar info@trueculture.nl ... De recruitment agent leest die mail" en "De agent zet de antwoorden op de vacaturepagina en telt de aantallen mee." Wie naar info@ mailt, doet dat
meestal vanaf zijn eigen adres. Maar het draaiboek zegt sinds deze ronde: "een antwoord van een ander adres meld je en laat je verder liggen." Die regel is goed, want iedereen kan naar info@ mailen.
De pagina belooft alleen iets anders. Het raakt meer dan de weekcijfers: op elf plekken op de pagina staat dat je iets aan de agent moet doorgeven, zoals een goed doel, een vacature die Indeed
verwijdert of de plaats voor Friesland.
Daarnaast vraagt het blok op de pagina niet naar sollicitaties, het aantal waar het om draait. De weekmail doet dat wel. Ook het belleidraad slaat ze over.

Voorstel: laat de regel staan en wijs de weg die wel werkt.

Koptekst, vanaf "Moet er iets anders staan?":
> Moet er iets anders staan, of wil je iets doorgeven aan de recruitment agent? Zet dat in een antwoord op de laatste mail "Vragen van kandidaten", in het postvak info@trueculture.nl.

"Eén keer per week":
> Elke maandag komt er bij info@trueculture.nl een mail binnen met deze vragen over de week ervoor. Beantwoord die mail vanuit dat postvak: van een ander adres neemt de agent niets over. Kun je er niet
> bij? Kopieer dit dan en stuur het ingevuld naar een collega die er wel bij kan. De agent telt de aantallen mee en vult met jullie antwoorden de vacaturepagina aan.

Het blok eronder: dezelfde lijst als in de weekmail. Zet die lijst één keer in `content.mjs` en gebruik haar op allebei de plekken, dan kunnen ze niet meer verschillen:
```js
export const WEEK_FORM = [
  'Appjes', 'Telefoontjes', 'Sollicitaties, alles bij elkaar (formulier, WhatsApp, Indeed, LinkedIn)', 'Kennismakingen',
  'Waar ze de vacature zagen (poster, status, Facebook-groep, via een collega, ergens anders online)',
  'Geplaatst of opgehangen, en waar', 'Vragen die nog niet op de pagina staan, met jullie antwoord',
];
```

`content/belscript.md`, laatste punt:
> Beantwoord eens per week de mail "Vragen van kandidaten", die elke maandag bij info@trueculture.nl binnenkomt. Zet erin hoeveel mensen er in de week ervoor appten, belden, solliciteerden en kwamen
> kennismaken, waar ze de vacature zagen (poster, status, Facebook-groep, via een collega, ergens anders online), en welke vragen niet op de vacaturepagina staan, met het antwoord erbij. Geen naam of
> nummer. De recruitment agent leest die mail: de antwoorden komen op de pagina, en de aantallen laten zien wat de vacature echt oplevert.

### Weekmail

**3. Er staat niet over welke week het gaat. Daardoor klopt het aantal sollicitaties straks niet.** `weekmail.mjs`, onder "Vul dit in en stuur het terug", en `CLAUDE.md`, "Wat je kunt meten".
De mail komt op maandagochtend en begint met "deze week". Daarna staat er "Appjes:", "Telefoontjes:", "Sollicitaties". Vult een collega vorige week in, of wacht hij tot vrijdag? Er staat ook niet wanneer hij
moet antwoorden en wat er met zijn antwoord gebeurt.
Het draaiboek heeft hetzelfde gat: "meer sollicitaties dan jij die week hebt vastgelegd", met `'<tijdstip>'`. Nagespeeld op een wegwerpdatabase:
- De agent heeft 4 sollicitaties vastgelegd in de week van 28 december en 1 in de week erna. Het team antwoordt op dinsdag 5 januari: 5 sollicitaties. Het zijn er samen dus 6.
- Een nieuwe sessie leest dat op maandag 11 januari. Neemt zij de week van haar eigen rapport, dan staat daar 1 en legt zij er 4 bij. Dan staan er 9 in de cijfers, bij een doel van 10.

Ook zegt "Sollicitaties (ook een formulier dat iemand via WhatsApp doorstuurde)" niet of Indeed en LinkedIn meetellen, terwijl de agent met een totaal rekent.

Voorstel voor de mail:
> Het gaat om vorige week, van maandag tot en met zondag. Antwoord op deze mail, het liefst vandaag. In je eigen woorden mag ook, en een ruwe telling is genoeg. Zet er geen namen of nummers in.
>
> Zo zie ik wat de vacature oplevert, en met jullie antwoorden vul ik de vacaturepagina aan. Antwoord wel vanuit info@trueculture.nl: van een ander adres neem ik niets over.

De regel over sollicitaties: "Sollicitaties, alles bij elkaar (formulier, WhatsApp, Indeed, LinkedIn)".

Voorstel voor het draaiboek (het hele stuk staat in `voorstel-draaiboek.diff`):
> De aantallen gaan over de week vóór de maandag van die mail, ook als het antwoord dagen later komt. [...] Het aantal sollicitaties is een totaal. Kijk eerst hoeveel er in die week al zijn vastgelegd:
> `select recruitment.week_report('<maandag van de week waarin de mail ging>') -> 'this_week' -> 'applications';`
> Noemt het team er meer, leg dan alleen het verschil vast met bron `team`, op de zondag van die week:
> `record_application('<bericht-id van het antwoord>-1', '<zondag> 12:00 Europe/Amsterdam', 'team', '', '', '')`, dan `-2`, enzovoort.

Met deze tekst komt de proef uit op 5 en 1, samen 6. Dezelfde mail nog een keer lezen voegt niets toe.

## Kleine punten (minor)

Teampagina, verwerkt in de patch:

4. **Op een laptop verdwijnt de waarschuwing over de beltijd als er een sollicitatie tussendoor komt.** `copy()`. Nagespeeld: Lisa "vandaag om 16.00 uur", dan een sollicitatie van Bram, dan een beltijd voor Kim zonder iets te
   veranderen. Kim krijgt "Top, dan bel ik je vandaag om 16.00 uur." en de pagina zegt alleen "Gekopieerd". Herstel: `if (rest) last = { card: cards[n], who, rest };` in plaats van `if (person.length) ...`, en als tekst
   "Gekopieerd. Let op: deze dag en tijd stuurde je net ook al."
5. **"Is je profiel nieuw, maak het dan een week eerder aan"** (`PAGE_MAKER`) staat ook in de weekmail van 4 januari. Dan kan dat niet meer. Voorstel: "Heb je nog geen profiel? Maak het dan nu aan en voeg een paar bekenden toe.
   LinkedIn laat een nieuw profiel soms een week wachten: dan schuift de rest van de planning mee."

Mail aan het team, verwerkt in `mail-voorstel.html`:

6. **Wie alleen de mail volgt, mist de aanwijzingen voor Indeed.** Bijvoorbeeld welke arbeidsvoorwaarden je niet aanvinkt, en dat je na het plaatsen kijkt of Indeed zelf een bedrag bij de titel zet. Na "De tekst staat onderaan deze mail.":
   > Lees eerst de aanwijzingen op de teampagina, bij "Vacature Groningen": daar staat wat je kiest als Indeed iets vraagt, en wat je na het plaatsen nakijkt.

   En bij Loon erachter: "Vraagt Indeed naar aanvullende beloning, kies dan provisie en bonus".
7. **LinkedIn, stap 5.** "Vanaf dinsdag 5 januari plaatsen jullie op de LinkedIn-pagina de vacature en vier posts. Is die pagina later klaar, dan schuift de rest mee."
8. **Slot.** "... en met de vraag hoeveel mensen er in de week ervoor appten, belden en solliciteerden. Antwoord altijd vanuit info@trueculture.nl: van een ander adres neem ik niets over."
9. **"Deze week"** (stap 2, 3 en 4) klopt als de mail op maandag weggaat. Gaat hij zondag 27 december al weg, schrijf dan "Komende week". Dit zit niet in `mail-voorstel.html`.

Weekmail en draaiboek:

10. **De mail van week 53.** Volgens stap 8 hoort de status van 29 december erin: die tekst heeft het team nog niet volledig gemaild gekregen. Dat werkt met `node scripts/weekmail.mjs 53 <adres> wa-status-1@2026-12-29`.
    Zet onder "Hoi," ook: "De vacature staat er net. Vul alleen in wat er al binnenkwam." Anders vraagt de mail naar een week waarin er nog niets stond.
11. **`gemaild` ontbreekt bij de losse mail.** De Indeed-tekst voor Groningen staat volledig in de mail aan het team, maar het draaiboek laat dat alleen bij de weekmail vastleggen. Een nieuwe sessie stuurt hem dan nog eens. Voorstel in
    stap 8: "zet er zelf ook in welke codes er deze keer volledig in de mail stonden, ook na een losse mail aan het team". Zit in `voorstel-draaiboek.diff`.

## Is het draaiboek uit te voeren zonder voorkennis?

- **Hoofdstuk "Teampagina":** ja. De opdracht die de codes ophaalt, geeft op een wegwerpdatabase precies de vorm die het script verwacht. Het bouwscript stopt nu met een duidelijke melding als een aanwijzing anders is verwoord (punt 16
  uit ronde 3, drie varianten geprobeerd).
- **Stap 8, de weekmail:** ja, met punt 11. Voorwaarde is dat het adres echt in `agent.teampagina` staat. Dat kan ik niet zien.
- **Stap 4, de antwoorden:** ja, maar in tegenspraak met de pagina (bevinding 2).
- **"Wat je kunt meten", de aantallen van het team:** nee, week en tijdstip ontbreken (bevinding 3).

## Nagespeeld

Chromium met aanraken op 390 x 844. De opmaak en de beltijd ook op 320 x 640 en op 360 x 740 in donker, de waarschuwing op een laptop. Alle gesprekken eerst op de pagina zoals die er nu is en daarna op de pagina met de patch.

| Situatie | Wat eruit komt | Oordeel |
| --- | --- | --- |
| Lisa appt om 22.30 uur: uurloon, en "morgen na 4 uur". Gelezen de volgende ochtend | "Hoi! Sam van True Culture hier. Leuk dat je appt! Top, dan bel ik je vandaag om 16.15 uur.", daarna het antwoord over het uurloon | Goed. Op 390 x 844 staan uitleg, vakjes, bericht en knop in één scherm. Op 360 x 740 en 320 x 640 staat de knop er net onder |
| Iemand van 17: "wat verdien ik?" | "Tot je 18 bent, gelden er extra regels voor werk. Ik zoek uit wat er voor jou kan en laat het je vandaag weten." Geen bedrag, geen belvoorstel | Goed |
| Doorgestuurde sollicitatie van Lisa, daarna Bram | "Hoi Lisa! Sam van True Culture hier. Je sollicitatie is binnen, leuk! ..." en "Hoi Bram! Je sollicitatie is binnen, leuk! ..." | Goed. Zonder naam weigert de pagina te kopiëren |
| "Is dit deur-aan-deur?", daarna het uurloon | Een eerlijk "Ja, dat hoort erbij.", daarna alleen het antwoord, zonder tweede begroeting | Goed |
| Post op LinkedIn, 5 januari | Eén tik vanuit de planning naar de juiste kaart. Tekst, alt-tekst en eerste reactie kopiëren goed | Het account ontbreekt (bevinding 1) |
| Vacature op Indeed, 28 december | Leeg kopiëren geweigerd. Na twee vakjes precies de goedgekeurde tekst, geen haken over. Friesland neemt niets over | Goed |
| Laptop: beltijd, sollicitatie, beltijd | De tweede kandidaat krijgt de tijd van de eerste, zonder waarschuwing | Zie punt 4 |

Verder gecontroleerd:
- De meegeleverde tests: 10 van 10 en 21 van 21 goed. De pagina, de weekmails en de uitdraai zijn precies wat de scripts nu maken.
- "Bewaar het beeld", met een nagebootste claude.ai: bewaart het juiste bestand, en zegt wat je moet doen als het niet lukt of niet kan.
- De mails op 390 en 320 breed: nergens breder dan het scherm. Het invulblok begint in het eerste scherm.
- Alle data en weekdagen, ook week 53 en week 1. De Indeed-tekst in de mail is gelijk aan de goedgekeurde tekst (30 van 30 regels). Uit de vier teksten in de weekmail ontbreekt geen regel.
- Elk kort adres in de mails staat in de lijst die `content.mjs` voor `site.links` maakt, en wijst naar de juiste pagina. Alle beelden waar de weekmail naar verwijst, bestaan.

Niet gecontroleerd:
- Een echte telefoon, WhatsApp, Gmail en claude.ai. Let bij het versturen op de link naar de teampagina: alles in de mail hangt daaraan. Opent hij niet zonder in te loggen, zet dan in de mail met welk account dat moet.
- Of links op internet echt openen, de echte database, en `npm run test:db`. De patches raken `db/` en `site/` niet.
- De regels van Indeed, LinkedIn, Resend en Vercel, en of het Vercel-project echt `trueculture` heet. Dat alleen een beheerder vanaf een LinkedIn-pagina kan plaatsen, weet ik uit mijn geheugen.

## Apart, buiten deze ronde

Uit mijn geheugen en niet nagezocht: de Europese regels over loontransparantie zouden in Nederland vanaf 1 januari 2027 gelden. Een sollicitant moet dan vóór het sollicitatiegesprek weten wat het loon of de bandbreedte is. Jullie
noemen het uurloon pas in het eerste telefoongesprek. Laat nakijken of dat genoeg is, en of het al ingaat.
