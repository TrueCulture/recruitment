# Kanalen

Hoort bij `CLAUDE.md`. Lees dit als je iets plaatst, een kanaal nakijkt of een nieuw kanaal wilt gebruiken.

Het bedrijf wil zo min mogelijk zelf plaatsen. De volgorde is dus: kanalen die vanzelf lopen, dan kanalen waar jij plaatst, en pas daarna iets wat een
collega met de hand doet. Vraag nooit meer dan één nieuwe handeling per week voor een kanaal.

| Kanaal | Wat er klaarstaat | Wat nodig is om zelf te plaatsen |
| --- | --- | --- |
| Eigen vacaturepagina's | Staan live; Google kan ze vinden via de sitemap en de vacaturegegevens op elke pagina. | Niets. |
| Indeed | Groningen staat er al: het bedrijf diende op 27-12-2026 zelf "Promotor op locatie" in, met een eigen tekst. Die staat sinds 28-12-2026 online, tot rond 26-01-2027. Plaats daar niets dubbel en herschrijf hem niet; verbergt Indeed hem, meld dat dan aan het bedrijf. Voor Friesland en Drenthe zijn er twee goedgekeurde teksten in dezelfde woorden (`indeed-promotor-<provincie>-<nummer>`). Die staan op `concept` en niet op de teampagina, tot het bedrijf ja zegt op de vraag of ze zo op Indeed mogen (de eerste vraag in `wachtrij`). Er is ook een feed op `/werk/feed/indeed.xml`; die blijft uit zolang er vacatures met de hand op Indeed staan (instelling `site.feeds`), want dubbele vacatures verbergt Indeed. | Inloggen in het werkgeversaccount: dat heeft het bedrijf, de agent niet. Indeed heeft geen koppeling om gratis vacatures te plaatsen. Plaatsen gaat in het account zelf, via een browser op de computer van het bedrijf als de sessie die heeft; anders plakt het team de teksten. Indeed schrijft voor dat in de tekst staat wat iemand promoot en waar. De tekst van het bedrijf zegt "het product van een van onze opdrachtgevers" en "op verschillende locaties", en die keurde Indeed goed: houd het daarbij (`content/feiten.md`, "Regels van Indeed"). Een vacature wordt pas zichtbaar als Indeed het account en de vacature heeft gecontroleerd: volgens Indeed meestal binnen 24 tot 48 uur, en er komt een mail als hij online staat. Vraagt Indeed in een mail om een document of een telefoontje, geef dat dan dezelfde dag door aan het team. |
| LinkedIn | Bedrijfsprofiel met logo en omslag, vier posts met beeld (`node scripts/visuals.mjs` maakt de beelden in `content/beelden/`), berichtsjablonen en één gratis vacature. | Een bedrijfspagina en een koppeling of browser om te plaatsen. Een collega maakt de pagina vanaf een profiel op de eigen naam: een profiel op bedrijfsnaam mag niet van LinkedIn en kan worden geblokkeerd. Dat profiel heeft een paar contacten nodig en True Culture Marketing als huidig werk; een nieuw profiel moet volgens LinkedIn één tot zeven dagen wachten. De gratis vacature hoort bij de bedrijfspagina en komt van zo'n eigen profiel. Berichten en uitnodigingen aan personen verstuurt een collega zelf, met de hand, vanaf het eigen profiel: LinkedIn staat geautomatiseerd versturen niet toe. Jij levert de tekst en zegt wie in aanmerking komt (regio en het signaal dat iemand openstaat voor werk; nooit foto, naam of leeftijd). |
| WhatsApp en telefoon | Vaste antwoorden (`wa-antwoord-<nummer>`; een goedgekeurde tekst die een oudere versie noemt, krijgt in de uitdraai en op de teampagina vanzelf de nieuwste), een bericht na een gemiste oproep, een bevestiging en herinnering voor de kennismaking (`wa-afspraak-2`, `wa-herinnering-1`), berichten voor daarna (`wa-niet-gekomen-1`, `wa-welkom-1`, `wa-eerste-dag-1`, `wa-afwijzing-1`), een automatisch antwoord en een voicemailtekst voor als niemand kan antwoorden (`wa-automatisch-1`) en twee leidraden: `content/belscript.md` voor het eerste gesprek en `content/kennismaking.md` voor de kennismaking. | Niets: het team antwoordt en belt zelf, en stelt het automatische antwoord één keer in. De leidraden hebben geen poort in de database: leg een wijziging daarin wel aan de criticus voor. |
| Collega's en eigen kring | Een beeld voor een status of verhaal (`wa-status-2`, en met een ander onderwerp `wa-bijbaan-1`), een tekst om door te sturen (`wa-doorsturen-<nummer>`), een post voor Facebook-groepen (`fb-groep-<nummer>`) en een A4-poster met QR-code (`poster-2`, ook als pdf). Elk heeft een eigen code in de link. | Niets: een collega plaatst, stuurt door of hangt op. Een status is voor de eigen telefoon van een promotor: diens vrienden kennen ons nog niet. Vraag het bedrijf nooit om een status op het eigen nummer, want wie dat nummer heeft, werkt er meestal al (het bedrijf, 29-12-2026). Mensen die ons nog niet kennen, bereik je eerst via Indeed. Een beloning voor wie iemand aandraagt, noem je pas als het bedrijf die heeft. |
| E-mail aan het team | Eén weekmail op maandag, met een nieuwe vacature of post in zijn geheel erin, en een bericht als er vandaag iets nodig is. Alleen naar het eigen adres van het bedrijf. | De Gmail-koppeling (staat in alle taken). Verstuur nooit een e-mail aan een kandidaat of iemand anders. |

## Regels per platform

- **Indeed**: hooguit drie gratis vacatures per kalendermaand, elk zichtbaar tot 30 dagen. Vervang een vacature die verloopt door een nieuwe versie met een andere
  plaats of functie, en zet de oude op `retired`.
- **LinkedIn-pagina**: dinsdag tot en met donderdag, de link in de eerste reactie, hooguit drie hashtags.
- **Gratis vacature op LinkedIn**: één tegelijk, twee tot drie weken zichtbaar (de helppagina's noemen 14 en 21 dagen), en na ongeveer tien sollicitaties niet meer te
  vinden in de zoekresultaten. Dezelfde functietitel binnen 7 dagen opnieuw plaatsen kan niet gratis.

## Zo kan het zonder handwerk (uitgezocht op 27-12-2026)

Elk van deze stappen kost het bedrijf één keer een paar minuten. Zet ze op volgorde in de weekmail als aan de voorwaarde is voldaan (`wachtrij` in `agent.nodig`).

1. **Indeed neemt de vacatures vanzelf over.** Indeed zet vacatures van een eigen werkenbij-site gratis in de zoekresultaten, en die tellen niet mee voor de drie
   gratis plaatsingen. Voorwaarden: elke vacature een eigen adres, geen pdf, en solliciteren op de eigen site zelf, zonder door te sturen of in te loggen. Onze pagina's voldoen
   daar pas aan als het formulier op de pagina `aan` staat. *Wanneer:* het formulier staat aan en Indeed heeft de vacature voor Groningen goedgekeurd. *Wat het
   bedrijf doet:* in het werkgeversaccount rechtsboven op "Hulp nodig?" en deze vraag insturen: "Willen jullie de vacatures op onze eigen vacaturesite
   https://werk.trueculture.nl/werk opnemen in jullie zoekresultaten? Solliciteren kan direct op de pagina." Dezelfde vacature hoort niet twee keer op Indeed te staan: laat
   de met de hand geplaatste vacatures dan verlopen in plaats van ze te vernieuwen.
2. **LinkedIn, Facebook en Instagram via Buffer.** Een sessie kan met de koppeling Buffer zelf posts inplannen. Gratis: drie kanalen en tien ingeplande posts per kanaal. De eerste
   reactie kan alleen in het betaalde pakket, dus zet de link dan in de post zelf. Facebook-groepen en losse vacatures kunnen niet via Buffer. *Wanneer:* de LinkedIn-pagina bestaat.
   *Wat het bedrijf doet:* een gratis account op buffer.com maken, de pagina's eraan koppelen, en Buffer als koppeling toevoegen in Claude en in de instellingen van de geplande taken.
3. **Gratis vacaturesites** (Adzuna, Jooble, Talent.com). Adzuna neemt volgens de eigen site gratis vacatures over uit een feed. Daar moet iemand voor mailen of een account voor maken: vraag
   eerst akkoord. *Wanneer:* de eerste twee stappen zijn gezet.

Niet mogelijk zonder betaald pakket of erkend wervingssysteem: gratis vacatures in bulk op LinkedIn, en een eigen feed naar Indeed (sinds 31-03-2026 niet meer gratis zichtbaar).

## Een nieuw kanaal

Krijg je toegang tot een nieuw kanaal: lees eerst de regels van dat kanaal, plaats alleen goedgekeurde
teksten (`ready`), en begin klein.
