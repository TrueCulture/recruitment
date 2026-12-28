# Beoordelingspakket ronde 2: het formulier op de vacaturepagina, de weekmail en wat het team erover leest

**Wat het is.** Nu opent elke knop "Solliciteer" het formulier op trueculture.nl. Straks opent dezelfde knop een venster op de vacaturepagina zelf:
naam en telefoonnummer, en wie wil zijn woonplaats en dagen per week. De site mailt dat meteen naar het team, dat binnen 24 uur belt. Daarnaast krijgt het bedrijf
voortaan één korte mail per week, met hooguit drie punten die met ja, nee of gedaan te beantwoorden zijn.

**Onderdelen om te beoordelen** (geen hash):
1. `site:formulier-op-de-pagina`: het venster, de mail aan het team, de voettekst over de meting, en hoe het zich gedraagt.
2. `mail:weekmail`: `scripts/weekmail.mjs`, met een voorbeeld voor week 53 in `schermen/weekmail.png` (de punten schrijft de agent elke week opnieuw; de vaste tekst eromheen niet).
3. `team:teampagina-weekmail`: de kop en het blok "Eén keer per week" van de teampagina (`scripts/teampagina.html` regel 51 en 65).
4. `team:leidraden-weekmail`: de punten over tellen en de weekmail in `content/belscript.md` en `content/kennismaking.md`.

**Schermen** in `schermen/`: `blad-telefoon.png` (390x664: open, fouten, ingevuld, gelukt, mislukt), `blad-klein.png` (320 en 240 breed), `blad-desktop.png`,
`mail-sollicitatie.png`, `weekmail.png`, `teampagina-kop.png`, `teampagina-weekmail.png`. De naam Sanne de Vries is verzonnen.

## Teksten van het formulier
- Kop: Solliciteer als promotor
- Laat je naam en nummer achter, dan bellen we je binnen 24 uur. Een cv is niet nodig.
- Je naam / Je telefoonnummer / Je woonplaats (mag je overslaan) / Dagen per week (mag je overslaan): 1 à 2 dagen, 3 à 4 dagen, Fulltime, Weet ik nog niet
- Knop: Verstuur mijn sollicitatie (tijdens het versturen: Even geduld...)
- Eronder: We gebruiken je gegevens alleen voor je sollicitatie. Lees onze privacyverklaring.
- Gelukt: "Gelukt, Sanne! Je sollicitatie is verstuurd. We bellen je binnen 24 uur, ook in het weekend, op 06 12345678. Houd je telefoon dus bij de hand." Knop "Sluiten". Eronder: "Klopt je nummer
  niet, of na 24 uur nog niets gehoord? App ons of bel +31 6 42787443." Het appje begint met "Hoi! Ik heb op jullie vacaturepagina gesolliciteerd als promotor in Groningen."
- Mislukt: "Versturen lukt nu niet. App ons wat je hebt ingevuld, dan bellen we je binnen 24 uur. Het appje staat al klaar." Knoppen "App mijn gegevens" en "Bel ons", link "Probeer het nog een keer"
- Voettekst: `measureNotice(company, true)` in `site/lib/render.js`

## Wat er met de bevindingen van ronde 1 is gedaan (`../ronde-1/oordeel.json`)
1. Mail: de herinnering bestaat nu echt. De dagelijkse run telt elke ochtend de sollicitaties die nog in het postvak staan en mailt het team dat aantal, zonder namen. Erbij staat dat de mail uiterlijk vier weken later weg moet.
2. Voettekst: de voorgestelde tekst staat erin. Wie niet gemeten wil worden, krijgt in de mail alleen "Herkomst: niet gemeten", zonder kenmerk, pagina, versie of link.
3. "Gelukt" komt alleen nog als de maildienst deze sollicitatie heeft aangenomen: het verborgen veld geeft een fout, twee mensen met één nummer zijn twee sollicitaties, en een tweede verzoek krijgt de uitkomst van het eerste.
4. Traag netwerk: het venster gaat weer open met de uitkomst, en na 15 seconden stopt het verzoek echt.
5. Dubbelklikken en tekst selecteren sluiten het venster niet meer.
6. Het venster gaat pas open als `site.form` op `{"on": true}` staat, en dat doet de agent pas als hij een proefmail in het postvak heeft gezien. De zelfcontrole kent nu `uit`, `klaar` en `aan`. Mislukte verzendingen
   worden geteld (alleen aantal en laatste tijdstip, niets over de bezoeker) en geven een signaal in de dagelijkse controle.
7. "Is verstuurd" in plaats van "is binnen", met wat iemand kan doen als er niets komt.
8. Tellen: de agent gebruikt het kenmerk uit de mail en kijkt ook andersom of er bij elk kenmerk een mail is. Gaat het venster aan, dan begint de lopende test opnieuw.
9. De knop "Vul het opnieuw in" is weg. Wie een verkeerd nummer invulde, appt of belt.
10. Zonder of met een vreemde `Origin` wordt geweigerd, IPv6 telt per aansluiting, boven dertig sollicitaties in tien minuten krijgt iedereen het appje, en 0800- en 0900-nummers worden geweigerd.
11. "Dat ligt aan ons" is weg. 12. "Alleen voor je sollicitatie" staat er nu. 13. Geen appknop bij een vast nummer; Beantwoorden gaat naar het bedrijf zelf.
14. De meting houdt het antwoord hooguit één seconde op, en de functie krijgt 15 seconden.

Nagekeken bij Resend: de afzender onboarding@resend.dev mailt alleen naar het adres van de rekening zelf, en de verwerkersovereenkomst geldt voor elke rekening vanaf het aanmelden.
Nog open voor het bedrijf, en daarom nergens beweerd: vanaf welk nummer het team belt, en of 24 uur ook op feestdagen geldt.
