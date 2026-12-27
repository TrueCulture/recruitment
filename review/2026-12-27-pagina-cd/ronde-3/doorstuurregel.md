# Oordeel over de doorstuurregel, ronde 3

- **Cijfer:** 9
- **Oordeel:** `approve`
- **Bekeken:** `passOn` in `site/lib/render.js`, de vier adressen `deel-<regio>`, het bericht dat klaarstaat, en de pagina die iemand
  daarna opent. In de bevroren kopie van 27 december 2026, in C en D.

De vier adressen mogen in de database (`node scripts/content.mjs links-sql deel`). Er zijn geen blokkerende of grote bevindingen, en er
hoeft niets aan de tekst te veranderen.

## Bevindingen, op volgorde van ernst

### 1. Klein, over het moment: zet de adressen er in dezelfde run bij als C en D

De regel verschijnt pas als de adressen in de database staan. Komen ze er een week later bij, dan verandert de pagina halverwege de test.
C en D veranderen dan allebei, dus hun vergelijking blijft eerlijk. Maar de cijfers van voor en na dat moment kun je niet meer naast
elkaar leggen. Noteer het tijdstip in het logboek, zoals het draaiboek al zegt.

### 2. Klein, geen actie: een tik op de regel wordt niet gemeten

Je ziet dus niet hoeveel mensen de vacature doorsturen, alleen hoeveel mensen via zo'n link binnenkomen. Dat laatste is het getal dat
telt. Doorsturen is geen contact, en het telt ook niet zo mee.

## Opgelost sinds ronde 2

- Het bericht zegt nu van wie de vacature is: "Is dit iets voor jou? Promotor **bij True Culture** in Groningen, als bijbaan of fulltime:
  https://werk.trueculture.nl/deel-groningen".
- De link zegt nu zelf dat hij WhatsApp opent: "Stuur het door via WhatsApp". Eerst hoorde alleen een schermlezer dat.
- Klopt een adres niet, dan staat de regel er niet. Er is een proef voor.

## Wat ik heb nagelopen

- **Alle vier de regio's**, in C en D, op 320, 360 en 390 px breed: 24 keer getikt. Steeds opende WhatsApp met het goede bericht (125 tot
  141 tekens), en de link daarin opende de goede pagina.
- **De herkomst** gaat mee tot in het sollicitatieformulier: bron `whatsapp`, medium `doorgestuurd`, code `C-deelknop` of `D-deelknop`.
- **Op het scherm:** de link is 254 bij 44 px, staat onder de drie knoppen en valt niet onder de balk. Met letters van 130% loopt hij op
  een smal scherm over twee regels. Dat ziet er goed uit en is nog steeds makkelijk te raken.
- **Geen valse cijfers:** na alle tikken was er geen klik op contact bij gekomen.
- **De regel gaat niet ongemerkt aan:** `post-sql fb-groep-1`, `settings-sql` en de gewone `links-sql` bevatten geen `deel-`adres.
  `links-sql deel` zet er precies de vier bij.
- **Als iemand van 19** zou ik dit bericht zo naar een vriend sturen. Er staat geen bedrag in en geen belofte, en je kunt het nog aanpassen.

## Wet en regels

Uit het hoofd, zonder internet. Er is niets nieuws sinds ronde 2, en één ding is beter: de ontvanger ziet nu in het bericht zelf van wie
de vacature is. Komt er ooit een beloning voor wie iemand aandraagt, kijk er dan opnieuw naar.

## Niet nagelopen

- WhatsApp zelf: of het voorbeeld met beeld verschijnt en hoe het bericht op een echte telefoon opent.
- Safari, Firefox en een echte schermlezer.
- De echte database. Kijk na het toevoegen één keer op elk van de vier pagina's of de regel er staat.
