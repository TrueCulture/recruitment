# Oordeel over de doorstuurregel, ronde 2

- **Cijfer:** 8
- **Oordeel:** `approve`
- **Bekeken:** `passOn` in `site/lib/render.js`, de korte adressen `deel-<regio>` uit `shortLinks()` in `scripts/content.mjs`, het
  bericht, en wat iemand ziet die de link opent. In de bevroren kopie van 27 december 2026, in C en D.

De regel kan zo live. Hij is te vinden zonder de drie knoppen in de weg te zitten, het bericht is waar en kort, en wie de link opent,
komt op de goede pagina uit. Er is één klein punt dat ik zou meenemen.

## Bevindingen, op volgorde van ernst

### 1. Klein: het bericht zegt niet van wie de vacature is

Nu staat er: "Is dit iets voor jou? Promotor in Noord-Nederland, als bijbaan of fulltime:
https://werk.trueculture.nl/deel-noord-nederland". Alleen het webadres verraadt om welk bedrijf het gaat. Laadt WhatsApp het voorbeeld
bij de link, dan staat daar "€300+ per dag" in beeld. Een kaal bericht met een link en een bedrag lijkt op de nepvacatures die mensen op
WhatsApp krijgen. Ik zou hem naar een vriend sturen, maar er eerst zelf bij zetten van wie hij is.

Voorstel, voor Noord-Nederland:

> Is dit iets voor jou? Promotor bij True Culture in Noord-Nederland, als bijbaan of fulltime: https://werk.trueculture.nl/deel-noord-nederland

En voor een provincie:

> Is dit iets voor jou? Promotor bij True Culture in Groningen, als bijbaan of fulltime: https://werk.trueculture.nl/deel-groningen

Het bericht wordt 125 tot 141 tekens, dat is 17 meer dan nu. De wijziging en de twee tests die erbij horen, zitten in
`tmp-criticus/voorstel.diff`.

### 2. Klein, geen actie nodig: een tik wordt niet gemeten, de voettekst noemt wel "links"

De voettekst zegt dat we meten op welke "knoppen, links en vragen" je klikt. Een tik op "Stuur de vacature door" telt niet mee. Daarmee
zegt de voettekst iets meer dan er gebeurt, en dat kan geen kwaad. Het is ook goed zo: doorsturen is geen contact, en in mijn proef
kwam er geen contact bij in de cijfers.

## Wat ik heb nagelopen

- **Het bericht**, voor alle vier de regio's. "Promotor in Noord-Nederland" klopt ook op de pagina die niet over één provincie gaat. Er
  staat geen bedrag en geen belofte in, en niets wat je een vriend niet zou schrijven. Je kunt het nog aanpassen voor je het verstuurt.
- **De link.** `deel-<regio>` opent de goede pagina. Bron `whatsapp`, medium `doorgestuurd` en code `deelknop` gaan mee, ook naar het
  sollicitatieformulier (`C-deelknop` en `D-deelknop`).
- **Het voorbeeld onder de link:** "Vacature promotor in Groningen: bijbaan of fulltime", met de zin dat je mensen aanspreekt en ze helpt
  om klant te worden. Het beeld zelf heeft een eigen ronde; dat heb ik niet beoordeeld.
- **Op een telefoon en een computer**, getikt en geklikt op 320, 390 en 1280 px breed, in C en D: de link is 207 bij 44 px, valt niet onder
  de balk onderaan en staat onder de drie knoppen. Op een telefoon staan vraag en link onder elkaar, op een computer naast elkaar.
- **Schermlezer en toetsenbord:** de link heet "Stuur de vacature door via WhatsApp". De woorden die je ziet, zitten daarin.

## Wet en regels

Uit het hoofd, zonder internet.

- **Zeker:** de site krijgt of bewaart niets over degene die het bericht ontvangt. Het nummer kies je in WhatsApp, en de link is voor
  iedereen gelijk: er staat niet in wie hem doorstuurde.
- **Vermoeden:** dit past binnen de Nederlandse uitleg over "vertel het een vriend"-berichten. Die vraagt, voor zover ik weet, dat je het
  zelf verstuurt, zonder beloning, dat je het bericht vooraf ziet en dat de ontvanger weet van wie het komt. Dat is hier allemaal zo.
  Komt er ooit een beloning voor wie iemand aandraagt, kijk er dan opnieuw naar.

## Niet nagelopen

- WhatsApp zelf: of het voorbeeld met beeld echt verschijnt, en hoe het bericht op een echte telefoon opent.
- Safari en Firefox, en een echte schermlezer.
- De korte adressen in de database. De regel verschijnt pas als die er staan, dus kijk na het toevoegen één keer op de site.
