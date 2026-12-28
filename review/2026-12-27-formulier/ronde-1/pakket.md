# Beoordelingspakket: het formulier op de vacaturepagina zelf (ronde 1)

**Wat het is.** Nu opent elke knop "Solliciteer" het formulier op trueculture.nl. Straks opent dezelfde knop een venster op de
vacaturepagina zelf: naam en telefoonnummer, en wie wil zijn woonplaats en dagen per week. De website mailt dat meteen naar het team, dat binnen 24
uur belt. De bezoeker hoeft de pagina niet meer af. Het venster is er pas als de sleutel van de maildienst (Resend) in het Vercel-project
staat; tot dan verandert er voor een bezoeker niets.

**Bestanden.** `site/lib/lead.js` (nieuw), `site/api/app.js` (`handleLead`, controle), `site/lib/render.js` (`applyForm`, `measureNotice`,
`selfCheck`), `site/assets/client.js`, `site/assets/styles.css`, `db/002_functions.sql` (`rec_track`), `tests/form.test.mjs` (nieuw).
`git show HEAD` laat de hele wijziging zien.

**Schermen** in `schermen/`: het venster open, met fouten, ingevuld, gelukt en mislukt, op een gewone telefoon (390x664), kleine
telefoons (360x560 en 320x480), een ingezoomde telefoon (240 breed) en een computer; en de mail zoals het team hem op een telefoon ziet.

**Onderdeel om te beoordelen:** `site:formulier-op-de-pagina` (geen hash).

**Teksten in het venster**
- Kop: Solliciteer als promotor
- Laat je naam en nummer achter, dan bellen we je binnen 24 uur. Een cv is niet nodig.
- Je naam / Je telefoonnummer / Je woonplaats (mag je overslaan) / Dagen per week (mag je overslaan): 1 à 2 dagen, 3 à 4 dagen, Fulltime, Weet ik nog niet
- Knop: Verstuur mijn sollicitatie
- We gebruiken je gegevens alleen om contact met je op te nemen over dit werk. Lees onze privacyverklaring.
- Gelukt: "Gelukt, Sanne! Je sollicitatie is binnen. We bellen je binnen 24 uur, ook in het weekend, op 06 12345678. Houd je telefoon dus bij de hand." met "Sluiten" en "Klopt je nummer niet? Vul het opnieuw in"
- Mislukt: "Versturen lukt nu niet. Dat ligt aan ons. App ons wat je hebt ingevuld, dan bellen we je binnen 24 uur. Het appje staat al klaar." met "App mijn gegevens", "Bel ons" en "Probeer het nog een keer"
- Voettekst: zie `measureNotice(company, true)` in `site/lib/render.js`
