# Beoordelingspakket ronde 4: de laatste aanpassingen aan het formulier, de weekmail en wat het team erover leest

**Wat het is.** Straks opent elke knop "Solliciteer" een venster op de vacaturepagina zelf: naam en telefoonnummer, en wie wil zijn woonplaats en dagen per week. De site mailt dat
meteen naar het team, dat binnen 24 uur belt. Het bedrijf krijgt één korte mail per week, met hooguit drie punten die met ja, nee of gedaan te beantwoorden zijn. In ronde 3 zijn het
formulier (8) en de leidraden (8) goedgekeurd, en de weekmail (7) en de teampagina (7) nog niet. Alles wat daarna is veranderd, staat in de laatste commit van je kopie (`git show HEAD`).

**Onderdelen om te beoordelen** (geen hash):
1. `site:formulier-op-de-pagina`: alleen wat sinds ronde 3 is veranderd (zie hieronder, 4 tot en met 9), en of het geheel nog klopt.
2. `mail:weekmail`: `scripts/weekmail.mjs`, met het voorbeeld voor week 53 in `week-voorbeeld.json` en `schermen/weekmail.png`. In het echt valt in week 53 het blok met de twee getallen weg.
3. `team:teampagina-weekmail`: het blok "Eén keer per week" van de teampagina (`scripts/teampagina.html`).
4. `team:leidraden-weekmail`: "Na het gesprek" in `content/belscript.md`.

**Schermen** in `schermen/`: `blad-telefoon.png` (390x664: open, fouten, ingevuld, gelukt, mislukt), `blad-klein.png` (375x553 twee keer, 360x560, 320 en 240 breed), `blad-desktop.png`,
`mail-sollicitatie.png`, `weekmail.png`, `teampagina-weekmail.png`. De naam Sanne de Vries is verzonnen.

## Wat er met de bevindingen van ronde 3 is gedaan (`../ronde-3/oordeel.json`)
1. Weekmail, punt 1 (de sleutel): de voorgestelde tekst staat er letterlijk in, alleen nog voor het project trueculture-werk.
2. Nieuwjaarsdag: de voorgestelde zin staat er letterlijk in. De herinnering in `draaiboek/dagelijks.md` (stap 5) telt nu ook de mails die een sollicitant zelf stuurt ("Sollicitatie: ...").
3. "Tussendoor mailt hij alleen als iets niet kan wachten": nagekeken in het echte postvak. De rustige testrun van 27 december gaf geen mail, een proef met een melding wel. De zin op de teampagina blijft dus
   staan, en het draaiboek zegt nu hetzelfde (dagelijks stap 7, taken, kanalen, wekelijks stap 9). Het slotbericht van de wekelijkse run noemt geen punten meer, zodat er op maandag geen tweede mail komt.
4. Dubbel tikken: het voorstel staat erin. Links en knoppen in een scherm dat net verschijnt, werken na een halve seconde. De test laat het antwoord 1,2 seconde op zich wachten en faalt op de vorige code.
5. De proef van de agent heeft de tijd in zijn naam, en het draaiboek zegt waar je op let. Ook hiervoor een test die op de vorige code faalt.
6. Lage schermen: de voorgestelde stijl staat erin, maar tot 44rem hoog in plaats van 37,5. Door punt 8 viel de zin over je gegevens op 390x664 anders buiten beeld. Nu past daar het hele venster.
   De kop breekt niet meer met grote letters, en in het nummer op "Gelukt" breekt de regel niet.
7. `/werk`: de voorgestelde zin ("laat je naam en nummer achter, dan bellen we je binnen 24 uur") staat in de werkkopie en komt na goedkeuring in `site.index`.
8. Onder de verstuurknop staat nu "Liever eerst appen? App ons.", met dezelfde link als op de pagina en `data-pos="form-open"`.
9. Mail aan het team: "Bel het liefst meteen, in elk geval binnen 24 uur." en "Gesproken? Archiveer deze mail."
10. "Hoeveel mensen namen jullie in totaal aan?" staat in de weekmail, op de teampagina en in het belscript.
11. `bij_ja` zegt nu precies wat er bij "ja" en bij "gedaan" moet gebeuren, ook in het voorbeeld in het draaiboek.
12. Belscript: "Nam er niemand op? Laat de mail dan staan tot je diegene hebt gesproken."

Nog open voor het bedrijf, en daarom nergens beweerd: vanaf welk nummer het team belt, en of 24 uur ook op feestdagen geldt.
