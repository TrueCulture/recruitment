# Oordeel: teampagina en mails aan het team, ronde 3

| Onderdeel | Cijfer | Oordeel |
| --- | --- | --- |
| Teampagina | **7** | **revise** |
| Mail aan het team | **6** | **revise** |
| Weekmail | **6** | **revise** |

Er zijn geen blockers. De elf punten uit ronde 2 zijn opgelost, op één gat na (punt 10 hieronder). De pagina heeft nog één grote fout: bij een
beltijd stuurt hij een collega naar de verkeerde dag. De mail aan het team belooft iets wat het draaiboek niet doet, en verwijst naar een pagina
die een collega nog niet kan openen. De weekmail is op een telefoon slecht te lezen en verstopt wat het team terug moet sturen.

Alles is klein te herstellen. Mijn voorstel staat klaar:
- `tmp-criticus/voorstel.diff`: de pagina, de weekmail, het draaiboek en de tests. Past met `patch -p1` op deze kopie. Op een schone kopie slagen alle
  76 tests in `tests/`. Vier ervan mislukken op de huidige pagina en weekmail, zoals het hoort. De databaseproeven (`npm run test:db`) heb ik niet gedraaid: `db/` verandert niet.
- `tmp-criticus/mail-voorstel.html`: de hele mail aan het team.

Heb je de inleidingen uit de aanvulling al in `teampagina.html` gezet, dan past dat ene stuk van de diff niet vanzelf (`GROUPS` is één lange regel).

## Grote bevindingen (major)

### Teampagina

**1. Bij een beltijd wijst de pagina naar de verkeerde dag en het verkeerde bericht.** `teampagina.html`, `HINTS.dag` en `answer()`.
Lisa appt om 22.30 uur "je kunt me morgen na 4 uur bellen". De volgende ochtend is dat vandaag. De pagina zegt dat wel, maar onder allebei de berichten: op
390 x 844 staat die regel op 1423 pixels, ver buiten beeld. Wat na de tik op "Antwoord met de beltijd" wél in beeld staat, is het voorbeeld
"bijvoorbeeld morgen" en het bericht "Je hebt al geantwoord", terwijl nog niemand haar heeft geantwoord. Wie doet wat hij ziet, stuurt: "Top, dan bel ik je
morgen om 16.00 uur." Dan wacht Lisa vandaag voor niets. Het automatische antwoord vraagt 's avonds zelf om een tijd, dus dit is een gewone situatie.
Voorstel:
- Voorbeeld in het vakje: "bijvoorbeeld vandaag".
- Boven de berichten: "Is het appje van gisteren? Dan is "morgen" vandaag. Staat er "na 4 uur"? Kies dan zelf één tijd. Kun je dan niet, of is die tijd al
  voorbij? Stel dan zelf een tijd voor." Zonder de tweede zin krijg je "Top, dan bel ik je vandaag om na 4 uur."
- De kop "Diegene kreeg alleen het automatische antwoord" wordt "Dit is je eerste antwoord", met eronder "Ook als diegene het automatische antwoord al kreeg."
  De oude kop klopt overdag niet, en ook niet zolang het automatische antwoord nog niet is ingesteld.
- Wie vanaf een vraag op de beltijd tikt, ziet eerst het juiste bericht en daaronder "Stuur daarna het antwoord op "Wat is het uurloon?"". Nu raakt haar vraag uit beeld.

In het voorstel passen uitleg, vakjes, bericht en knop op 390 breed in één scherm.

### Mail aan het team

**2. Niemand leest het antwoord op deze mail.** Slot: "Antwoord dan kort op deze mail met wat en waar. Dan volg ik wat het oplevert." De runs zoeken alleen naar
`subject:"Vragen van kandidaten"`, en stap 5 van de dagelijkse run zegt verder niets in het postvak te lezen. Een antwoord heet "Re: Nieuwe vacature: ..." en blijft dus
liggen, ook de plaatsnaam voor Friesland en Drenthe. Zet in `CLAUDE.md`, dagelijkse run, stap 4:
> Lees de antwoorden op je mails aan het team: `subject:("Vragen van kandidaten" OR "Nieuwe vacature: promotor") newer_than:3d`. Staat er dat iets is geplaatst, zet het dan
> op `published`. Noemt iemand een plaats of een ander feit, zet dat dan eerst in `content/feiten.md`.

Wil je het draaiboek niet aanpassen, schrijf dan in de mail: "Mail dat dan naar info@trueculture.nl, met als onderwerp "Vragen van kandidaten"."

**3. Een collega kan de teampagina niet openen, en dat staat er niet bij.** Volgens het draaiboek is de pagina privé en bepaalt alleen het bedrijf wie hem ziet. Stap 3
en 4, de status en de teksten voor Friesland en Drenthe verwijzen ernaar. Voorstel, in de eerste alinea:
> Die pagina is nog privé: deel hem met de collega's die appjes beantwoorden of iets plaatsen, met de knop Delen (Share).

Kijk na hoe die knop op claude.ai heet. Is de pagina al gedeeld, laat de zin dan weg.

**4. LinkedIn (aanvulling, punt 2): de makkelijkste weg ontbreekt en de planning klopt niet.**
- "Regel deze week een LinkedIn-profiel op naam van een collega" klinkt alsof er een nieuw profiel moet komen. Heeft een collega er al een, dan hoeft er niets te worden
  aangemaakt of afgewacht. Dat hoort voorop.
- "Vóór 4 januari" botst met de teampagina en de weekmail: daar staat de pagina op maandag 4 januari. De mail zegt "een paar dagen wachten", de teampagina "een week".
  Bij een week wachten lukt 4 januari alleen als het profiel er maandag 28 december is.
- "Zet er dan je eigen naam op" geeft een tweede profiel aan wie er al een heeft. Voor zover ik weet, staat LinkedIn één profiel per persoon toe.
- "Vul True Culture Marketing in bij je werk en leg een paar contacten" is onduidelijk voor wie LinkedIn niet kent.

Maak er twee stappen van, elk met een dag:
> **Deze week: kies wie de LinkedIn-pagina maakt.** Dat kan alleen een collega met een LinkedIn-profiel op de eigen naam, met True Culture Marketing erin als werkgever. Heeft
> niemand dat? Maak dan maandag 28 december een profiel aan en voeg een paar bekenden toe. LinkedIn laat een nieuw profiel soms een week wachten. Een profiel met de naam van
> het bedrijf mag niet van LinkedIn. Hebben jullie dat al, zet er dan de naam op van een collega die nog geen profiel heeft.
>
> **Maandag 4 januari: maak de LinkedIn-pagina.** De tekst, het logo en de omslag staan op de teampagina. Vanaf dinsdag 5 januari volgen de vacature en vier posts. Is de
> pagina later klaar, dan schuift de rest mee.

**5. Stap 2 is niet te volgen voor wie geen techneut is.** "Maak een account bij Resend en zet de sleutel (RESEND_API_KEY) ... in Vercel": hier haakt de lezer af, terwijl elke sollicitant
nu zijn gegevens zelf moet doorsturen. Ook ontbreekt dat de site daarna opnieuw moet worden gepubliceerd, anders werkt de sleutel niet. Maak er een stukje van dat hij kan doorsturen:
> **Deze week: laat trueculture.nl zelf mailen.** Nu moet een sollicitant zijn gegevens na het invullen zelf nog doorsturen. Vergeet hij dat, dan horen jullie niets. Stuur dit door aan wie
> jullie website beheert: "Maak een account bij Resend. Zet in Vercel, bij het project trueculture, de sleutel (RESEND_API_KEY) en het adres info@trueculture.nl (CONTACT_TO_EMAIL).
> Publiceer de site opnieuw en doe één proefsollicitatie, met Proef als naam."

De naam Proef is nodig omdat de agent de proef anders als sollicitatie telt. De regel daarvoor staat in de diff.

**6. Wie alleen de mail volgt, kan op Indeed een verkeerd beeld geven.** De goedgekeurde aanwijzing zegt: "Noem ze ook hier allemaal, juist als jullie bij mensen thuis komen: wie iets weglaat, geeft een
verkeerd beeld van het werk." In de mail staat alleen "op wat voor plekken jullie mensen aanspreken". Ook de regel over een goed doel en de extra vraag ontbreken. Voorstel:
> De twee gele plekken in de tekst vullen jullie zelf in: wat jullie nu in Groningen promoten, zonder merknaam, en op wat voor plekken jullie mensen aanspreken. Noem alles, juist als jullie bij
> mensen thuis komen. Is het voor een goed doel? Plaats de vacature dan niet en laat het me weten.

En in het lijstje: "Dienstverband: parttime en fulltime, en ook bijbaan als dat in de lijst staat" en "Extra vraag: "Hoeveel dagen per week ben je beschikbaar?""

### Weekmail

**7. Op een telefoon worden alle letters half zo groot.** `weekmail.mjs`, `asHtml`. De lange WhatsApp-link in de eerste reactie breekt niet af. Daardoor is de mail 786 pixels breed op een scherm van 390,
in elk mailprogramma dat lange adressen niet zelf afbreekt. Voorstel: `style="word-break:break-all"` op de links. Dan is hij 390 breed.

**8. Wat het team terug moet sturen, staat na dertien schermen, en bovenaan staat er niets over.** Zonder dit blok weet de agent niets over appjes, telefoontjes en kennismakingen. Zet het direct onder de
lijst van deze week en de teksten eronder. In het voorstel begint het blok in het eerste scherm. Met deze zin, want in een antwoord op een telefoon is een blok lastig in te vullen:
> Antwoord op deze mail. In je eigen woorden mag ook, en een ruwe telling is genoeg. Zet er geen namen of nummers in.

**9. "Er hoeft deze week niets nieuws geplaatst te worden" spreekt de planning tegen.** In week 53 staan Indeed (28 december) en de status (29 december) gepland. Indeed is al volledig gemaild, dus volgens stap 8 gaat
die tekst niet meer mee. Het team krijgt dan een dag na "plaats de vacature op Indeed" te horen dat er niets hoeft. Voorstel:
> Er zijn deze week geen nieuwe teksten. Wat er gepland staat, zie je op de teampagina onder "Planning".

## Kleine punten (minor), verwerkt in het voorstel tenzij anders vermeld

Teampagina:

10. **Op een laptop met WhatsApp ernaast waarschuwt de beltijd niet.** `copy()`. De waarschuwing uit ronde 2 werkt alleen bij berichten met een voornaam. "Top, dan bel ik je vandaag om 16.00 uur." heeft er geen: de volgende
    kandidaat kan de tijd van Lisa krijgen. Voorstel: "Gekopieerd. Let op: dit is dezelfde dag en tijd als in je vorige bericht." Op een telefoon worden dag en tijd gewist en gaat het goed.
11. **Er staat iets te veel boven het bericht.** De twee vragen zijn duidelijk, maar nemen 237 pixels (390 breed) tot 277 pixels (320 breed). Op 320 x 640 zie je van het bericht alleen de begroeting. Voorstel: één regel met twee knoppen,
    "Staat dit in het appje? Tik er dan op: [Een leeftijd onder de 18] [Een tijd om te bellen]". Dat scheelt 82 tot 105 pixels.
12. **"Een sollicitatie".** De keuze is duidelijk. Onderaan staat een losse zin die niets zegt: "Als iemand via WhatsApp solliciteert." Weg ermee. De regel "Kwam het gisteren al, schrijf dan 'Ik bel je vandaag'" hoort
    boven de berichten, om dezelfde reden als bij punt 1.
13. **Inleiding bij LinkedIn (aanvulling, punt 1).** Klopt en is te volgen, maar blijft staan als de pagina er allang is. Zet de uitleg op de kaart "De bedrijfspagina": die verdwijnt vanzelf na het plaatsen, en de weekmail
    neemt hem dan mee. Inleiding: "Eerst moet de bedrijfspagina er zijn: hoe je die maakt, staat hieronder. Berichten verstuur je met de hand, vanaf je eigen profiel." Kaart: "Maak de pagina vanaf een LinkedIn-profiel op je
    eigen naam. Een profiel op de naam van het bedrijf mag niet van LinkedIn, en twee profielen ook niet. Zet True Culture Marketing in je profiel bij je werk. Is je profiel nieuw, maak het dan een week eerder aan en voeg een
    paar bekenden toe."
14. **Indeed controleert eerst (aanvulling, punt 3 en 4).** Goed op allebei de plekken. Zeg er ook bij wat iemand moet doen: "... en let op een mail of telefoontje van Indeed."
15. **De regel over meldingen (`JOB_MAIL`).** Voor zover ik weet, stuurt Indeed altijd een dagoverzicht en is de losse mail per sollicitatie een extra vinkje. Dan is "of ... of" verwarrend, en telt de agent dubbel als allebei
    binnenkomen: `record_application` herkent alleen hetzelfde bericht. Voorstel: "Vul bij de meldingen info@trueculture.nl in. Zet aan dat je bij elke sollicitatie een e-mail krijgt, ook als Indeed al een overzicht per dag
    stuurt." En in het draaiboek: "Komen ze allebei, tel dan alleen de losse mails." Bij LinkedIn erbij: "Kan dat niet, zet dan in de weekmail hoeveel mensen er via LinkedIn solliciteerden."
16. **Een andere formulering kan een keuze laten verdwijnen.** `answer()` en `reply()`. De pagina vindt de beltijdzin doordat er in de aanwijzing van `wa-antwoord-2` "app dan terug:" voor staat. Nagespeeld: maak daar "stuur dan terug:" van,
    en de keuze "Iemand noemt een tijd" is weg, zonder melding. Bij "appje begint met" verdwijnt zo de uitleg hoe je een doorgestuurde sollicitatie herkent. De beltijdzin zelf mag wel veranderen. Voorstel: het bouwscript stopt dan
    met een melding. Ook dat is nagespeeld.

Mail aan het team:

17. **De vacaturetekst heeft geen begin en geen eind.** Hij is letterlijk goed (30 regels vergeleken) en plakt goed, met kopjes en lijstjes. Maar direct eronder staat "Friesland en Drenthe hebben een eigen tekst", en dat kopieer je zo
    mee. De invulplekken zijn vet en blijven vet na het invullen. Voorstel: een gele streep ernaast, "Kopieer alles naast de gele streep", en geel in plaats van vet.
18. **`niet-meten` staat als laatste en mist iets.** De links naar de vacature staan er direct onder. Zet het bij die links: "Open eerst één keer ..., op elk eigen toestel en in de browser die je altijd gebruikt."
19. **Het automatische antwoord belooft een telefoontje binnen 24 uur**, en dit is de week van oud en nieuw. Voorstel: "Bellen jullie in het weekend of rond oud en nieuw niet binnen 24 uur? Zet het dan nog niet aan en laat het me weten."
20. **Taal.** "Friesland en Drenthe hebben een eigen tekst. Die staan op de teampagina, voor als jullie weten in welke plaats." wordt "Voor Friesland en Drenthe staat ook een tekst klaar. Die kan pas op Indeed als ik weet in welke plaats
    het team daar werkt. Antwoord met de plaats, dan zet ik hem erin." En zonder komma: "Alle teksten staan op de teampagina".

Weekmail en draaiboek:

21. **De LinkedIn-vacature staat er twee keer voluit in.** Alleen het stukje over solliciteren verschilt. Laat de tweede op de teampagina. De zin "Kan dat bij een gratis vacature niet, kopieer dan de laatste tekst hieronder." wijst bovendien verkeerd: de laatste tekst in de mail is een reactie onder een post. Met de smalle streep in
    plaats van inspringen gaat de mail van 13,6 naar 9,9 schermen.
22. **Koppen zonder plek.** "Vacature Groningen" zegt niet dat het Indeed is. Gebruik dezelfde namen als in de planning. En een nieuwe versie van de vaste antwoorden geeft nu een lege kop "wa-antwoord-2".
23. **Stap 8 kan een nieuwe sessie niet helemaal zelf.** Er staat niet waar het adres van de teampagina staat, en nergens wordt vastgelegd welke teksten al volledig zijn gemaild. Voorstel: "zet er zelf ook in welke codes er deze keer volledig in
    de mail stonden, als `{"gemaild": ["<code>"]}`". Ik ga ervan uit dat het adres in `agent.teampagina` staat: controleer dat.

Het hoofdstuk "Teampagina" is zonder vragen uit te voeren. `planned_for` is een datum, dus de query geeft de vorm die het script verwacht.

## Voor de volgende versie van de vaste antwoorden

- Een tijd die niet kan of al voorbij is: de collega moet nu zelf iets schrijven. Tekst: "Die tijd lukt me niet. Kan ik je [dag] om [tijd] bellen?"
- Een sollicitatie van gisteren: een eigen bericht met "Ik bel je vandaag", zodat niemand in een bericht hoeft te knippen.

## Nagespeeld

Chromium met aanraken, 390 x 844, 360 x 740 en 320 x 640, licht en donker. De berichten zijn op alle zes gelijk.

| Situatie | Wat eruit komt | Oordeel |
| --- | --- | --- |
| a. Lisa, 22.30 uur, uurloon en "morgen na 4 uur" | "Hoi! Sam van True Culture hier. Leuk dat je appt! Top, dan bel ik je vandaag om 16.15 uur." en daarna het antwoord over het uurloon | Goed als de collega oplet. De pagina stuurt naar "morgen" (punt 1) |
| b. Bram (17), "wat verdien ik?" | Leeftijd bekend: "Tot je 18 bent, gelden er extra regels voor werk. Ik zoek uit wat er voor jou kan en laat het je vandaag weten." Geen bedrag, geen belvoorstel. Leeftijd nog niet bekend: het gewone antwoord vraagt ernaar | Goed |
| c. Doorgestuurde sollicitatie, daarna iemand anders | "Hoi Lisa! Sam van True Culture hier. Je sollicitatie is binnen, leuk! ..." en "Hoi Bram! Je sollicitatie is binnen, leuk! ..." | Goed. Zonder nieuwe naam weigert de pagina te kopiëren |
| d. Deur-aan-deur, daarna het uurloon | Een eerlijk "Ja, dat hoort erbij", daarna alleen het antwoord, zonder tweede begroeting | Goed |
| e. Een tijd die al voorbij is | De pagina kopieert "vandaag om 16.00 uur" ook om 17.00 uur. De waarschuwing staat buiten beeld | Zie punt 1 |

Op een telefoon gaat niets naar de verkeerde persoon en blijft er geen lege plek staan. Op een laptop kan de verkeerde tijd meegaan (punt 10). De enige belofte die misgaat, is de verkeerde dag.

Ook gecontroleerd:
- Ronde 2: de link `niet-meten` in een kader van een andere herkomst, de verwijzing na het automatische antwoord, wissen en terugzetten, de aanwijzingen, de opmaak, een oudere iPhone (nagebootst), de planning op
  27 december en 5 januari, en het bouwscript met ontbrekende codes.
- De meegeleverde tests: 10 van 10 en 20 van 20 goed. De pagina en de weekmails zijn precies wat de scripts nu maken.
- De mails op 390 en 700 breed, alle data en weekdagen, en de Indeed-tekst uit de mail geplakt in een vak met en zonder opmaak.

Niet gecontroleerd:
- Een echte telefoon, WhatsApp, Gmail en claude.ai.
- Of alle links openen, de query op een echte database, en `npm run test:db`.
- De regels van Indeed, LinkedIn, Resend en Vercel. De wachttijd en de regel over bedrijfsnamen komen uit jullie aanvulling. Uit mijn geheugen, dus nog na te kijken: één profiel per persoon (punt 4), opnieuw
  publiceren na een nieuwe sleutel (punt 5) en het dagoverzicht van Indeed (punt 15). Of Resend ook wil dat het domein trueculture.nl wordt bevestigd, weet ik niet: laat dat navragen.
