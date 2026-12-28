# Beoordelingspakket ronde 3: het formulier op de vacaturepagina, de weekmail en wat het team erover leest

**Wat het is.** Nu opent elke knop "Solliciteer" het formulier op trueculture.nl. Straks opent dezelfde knop een venster op de vacaturepagina zelf:
naam en telefoonnummer, en wie wil zijn woonplaats en dagen per week. De site mailt dat meteen naar het team, dat binnen 24 uur belt. Daarnaast krijgt het bedrijf
voortaan één korte mail per week, met hooguit drie punten die met ja, nee of gedaan te beantwoorden zijn. Tussendoor komt er alleen een mail als er de volgende ochtend nog
een sollicitatie in het postvak staat, of als er iets stuk is.

**Onderdelen om te beoordelen** (geen hash):
1. `site:formulier-op-de-pagina`: het venster, de mail aan het team, de voettekst over de meting, en hoe het zich gedraagt.
2. `mail:weekmail`: `scripts/weekmail.mjs`, met een voorbeeld voor week 53 in `week-voorbeeld.json` en `schermen/weekmail.png` (de punten en de stand schrijft de agent elke week opnieuw; de vaste tekst eromheen niet).
3. `team:teampagina-weekmail`: de kop en het blok "Eén keer per week" van de teampagina (`scripts/teampagina.html`).
4. `team:leidraden-weekmail`: de punten over tellen, archiveren en de weekmail in `content/belscript.md` (onder "Na het gesprek") en `content/kennismaking.md`.

**Schermen** in `schermen/`: `blad-telefoon.png` (390x664: open, fouten, ingevuld, gelukt, mislukt), `blad-klein.png` (320 en 240 breed), `blad-desktop.png`,
`mail-sollicitatie.png`, `weekmail.png`, `teampagina-kop.png`, `teampagina-weekmail.png`. De naam Sanne de Vries is verzonnen.

## Teksten van het formulier
- Kop: Solliciteer als promotor
- Laat je naam en nummer achter, dan bellen we je binnen 24 uur. Een cv is niet nodig.
- Je naam / Je telefoonnummer / Je woonplaats (mag je overslaan) / Dagen per week (mag je overslaan): 1 à 2 dagen, 3 à 4 dagen, Fulltime, Weet ik nog niet
- Knop: Verstuur mijn sollicitatie (tijdens het versturen: Even geduld...)
- Eronder: We gebruiken je gegevens alleen voor je sollicitatie. Lees onze privacyverklaring.
- Gelukt: "Gelukt, Sanne! Je sollicitatie is verstuurd. We bellen je binnen 24 uur, ook in het weekend, op 06 12345678. Houd je telefoon dus bij de hand." Knop "Sluiten". Eronder: "Klopt je nummer
  niet? Of heb je na 24 uur nog niets gehoord? App ons of bel +31 6 42787443." Het appje: "Hoi! Ik ben Sanne de Vries en heb op jullie vacaturepagina gesolliciteerd als promotor in Groningen. Kunnen jullie
  me op dit nummer bellen?"
- Mislukt: "Versturen lukt nu niet. App ons wat je hebt ingevuld, dan bellen we je binnen 24 uur. Het appje staat al klaar." Knoppen "App mijn gegevens" en "Bel ons", link "Probeer het nog een keer"
- Voettekst: `measureNotice(company, true)` in `site/lib/render.js`

## Wat er met de bevindingen van ronde 2 is gedaan (`../ronde-2/oordeel.json`)
1. Voettekst en tellen van wie niet gemeten wil worden: de voorgestelde tekst staat er letterlijk in, en het draaiboek legt nooit meer het bericht-id vast. Zo'n sollicitatie heet in de database
   `niet-gemeten-<datum>-<volgnummer>`, om 12:00 uur, zonder verdere herkomst.
2. Dubbel tikken met de vinger: opgelost zoals voorgesteld, met een nieuwe test op een telefoon ("the second tap of a double one does nothing"). Op de oude code faalt die test.
3. Loos alarm bij weggegooide mails: de zoekopdracht kijkt nu ook in de prullenbak, neemt alleen kenmerken van na de vorige run, en meldt een kenmerk zonder mail één keer.
4. Herinnering: zoekt twee dagen terug en telt "Proef" niet mee, met de voorgestelde tekst. In het draaiboek staat overal "staat de volgende ochtend nog in het postvak".
5. Gelukt: de voorgestelde zin en het voorgestelde appje, met de naam erin.
6. `Origin`: het openbare adres uit `site.address` telt ook als eigen adres, en een weigering staat in het logboek van de site. De proefmail van de agent gaat nu door het echte formulier op werk.trueculture.nl, ook
   als het formulier nog dicht is. Een bezoeker of iemand van het team hoeft het dus niet te testen. De mail van een proef zegt dat het een proef is en vraagt niemand om te bellen.
7. Weekmail: punt 1 is herschreven met waar de sleutel vandaan komt, dat hij niet in de mail hoort en wat er na "1 gedaan" gebeurt. De knopnamen zijn nagekeken bij Resend. Er staat niet "maak een account", want dat
   account is er al. De twee getallen vragen nu zoals voorgesteld. Boven 280 woorden weigert het script de mail.
8. Nieuwjaarsdag: geen extra vraag aan het bedrijf, maar één zin in de weekmail van week 53 en gewoon een herinnering op vrijdagochtend. De vraag over feestdagen staat in de lijst met open vragen.
9. Teampagina en belscript: de vier voorstellen staan erin.

Nog open voor het bedrijf, en daarom nergens beweerd: vanaf welk nummer het team belt, en of 24 uur ook op feestdagen geldt.
