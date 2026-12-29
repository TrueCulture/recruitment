# Wekelijkse run: verbeteren

Hoort bij `CLAUDE.md`. Doel: elke week iets aantoonbaar beter maken, zonder dat het bedrijf er iets voor hoeft te doen. Werk in deze volgorde en
rond elke stap af voordat je aan de volgende begint.

## Stap 1: begin

`select recruitment.start_run('weekly');` en dan de dagelijkse controle: stap 1 tot en met 6 van `draaiboek/dagelijks.md`.

## Stap 2: waar knelt het?

`select recruitment.week_report();` en de aantallen uit het antwoord op de vorige weekmail. Loop de weg van een kandidaat af en zoek de eerste plek waar het
misgaat. Werk deze week daaraan; een betere pagina helpt niet als er niemand komt.

| Wat je ziet | Waar het knelt | Waar je aan werkt |
| --- | --- | --- |
| Minder bezoekers dan het doel | Bereik | Kanalen, plaatsingen, vindbaarheid in Google, een pagina voor een zoekvraag |
| Genoeg bezoekers, weinig contact | De pagina | Een nieuwe uitdager: opening, volgorde, manier van contact |
| Wel contact, weinig kennismakingen | De opvolging | Berichten, belscript, snelheid (hoelang lagen sollicitaties in het postvak?) |
| Wel kennismakingen, weinig mensen die beginnen | De verwachting | Wat de pagina en het belscript over het werk zeggen |

Kijk verder welke pagina's en bronnen onder het gemiddelde presteren, met welke knop mensen contact zoeken, en welke vragen ze openen (een veel geopende vraag
hoort hoger op de pagina). Trek alleen conclusies uit genoeg bezoekers: bij minder dan 100 per vergelijking is het een vermoeden, geen bevinding. Over
een invalshoek van een post oordeel je pas als die minstens drie keer is geplaatst. De test meet kliks op formulier, appen en bellen, geen gesprekken: noem een uitslag ook zo.

## Stap 3: het experiment

Volg "Experimenten" onderaan. Is er een beslissing, voer hem uit en start de volgende test. Loopt er geen test, start er dan een.

## Stap 4: kies

Kies uit `recruitment.backlog` (hoogste prioriteit eerst) en uit stap 2 wat je deze week doet: minstens één verbetering die een kandidaat merkt, en
hooguit vier nieuwe of gewijzigde teksten. Zet nieuwe ideeën in de backlog, ook als je ze nu niet uitvoert.

## Stap 5: maak het

Lees `draaiboek/maken.md`. Maak het, laat het minstens drie keer beoordelen, en zet het live of klaar zodra de criticus het in de derde ronde of later goedkeurt. Je
vraagt het bedrijf daar geen akkoord voor, tenzij het op de lijst "Je vraagt eerst akkoord" in `CLAUDE.md` staat.

## Stap 6: kanalen

Is er iets te plaatsen of te vervangen, lees dan `draaiboek/kanalen.md`. Heb je de toegang, plaats het dan zelf. Zo niet, dan is het een punt voor de weekmail.

## Stap 7: controleer je werk

`npm test`, de zelfcontrole van de site, en of de werkkopie gelijk is aan de database. Dat laatste is één regel vergelijken:
`node scripts/content.mjs hashes som` geeft een aantal en een code, en deze opdracht hoort hetzelfde te geven:
```sql
select count(*) || ' ' || md5(string_agg(item || ' ' || hash, E'\n' order by item collate "C")) as som from (
  select 'variant:' || role_slug || ':' || key as item, content_hash as hash from recruitment.variants where status in ('concept', 'live')
  union all select 'post:' || code, content_hash from recruitment.posts where status in ('concept', 'ready', 'published')
  union all select 'setting:' || key, md5(value::text) from recruitment.settings where key in ('site.address', 'site.company', 'site.apply', 'site.index', 'site.redirects')
) x;
```
Verschilt het, haal dan van beide kanten de hele lijst op (`hashes` zonder `som`, en dezelfde opdracht zonder de som) en zoek het verschil. De teksten van `/werk`
en de voettekst staan in `recruitment.settings` en hebben geen criticus-poort: leg een wijziging daarin altijd aan de criticus voor, en zet hem pas daarna in de database.

## Stap 8: de weekmail

Het bedrijf krijgt één mail per week, en die is in een minuut gelezen: hooguit 280 woorden boven de teksten, het script weigert er meer. Maak een bestand buiten de repository, bijvoorbeeld `week.json`:
```json
{
  "week": 53,
  "stand": "Vorige week bekeken 84 mensen de vacature. 6 solliciteerden via het formulier en 5 tikten op appen of bellen.",
  "zelf": "Deze week zet ik een pagina voor wie een bijbaan in Groningen zoekt online, en test ik of een kortere pagina meer reacties oplevert.",
  "nodig": [{ "vraag": "Zet donderdag de vacature voor Friesland op Indeed. De tekst staat hieronder.",
    "bij_ja": "Bij gedaan: zet indeed-promotor-friesland-3 op published. Bij ja: doe dat pas als Indeed mailt dat hij online staat." }],
  "teksten": ["indeed-promotor-friesland-3@2026-12-31"]
}
```
`node scripts/weekmail.mjs week.json <adres van de teampagina>` (het adres staat in `recruitment.settings`, sleutel `agent.teampagina`) geeft het onderwerp, de mail en de SQL
die de punten in `agent.nodig` zet. Voer die SQL uit en verstuur de mail via Gmail, alleen naar het eigen adres van het bedrijf.

- **`stand`**: hooguit drie zinnen, met de cijfers van de week en wat ze betekenen. Geen lijst met alles wat je deed. Je telt tikken op een knop, niet
  of iemand echt appte of belde: schrijf het ook zo.
- **`zelf`**: wat je deze week zelf doet en wat je vorige week live zette, in hooguit drie zinnen.
- **`nodig`**: hooguit drie punten ("Zo vraag je het" in `CLAUDE.md`). Kijk eerst naar punten zonder antwoord en naar `wachtrij` in `agent.nodig`: daar staat wat
  nog komt, op volgorde van opbrengst, met wanneer het aan de beurt is. In `bij_ja` staat precies wat er bij "ja" en bij "gedaan" moet gebeuren: wie het antwoord leest, begint met een lege sessie. Schrijf een punt zo dat iemand het in een paar minuten kan doen zonder iets op te zoeken. Zijn het meer stappen, zet dan `\n` tussen de stappen: elke stap krijgt een eigen regel.
- **`teksten`**: alleen wat het team deze week zelf plaatst of wat nieuw is, met de datum erachter. De rest staat op de teampagina. Welke teksten het team al volledig in de mail kreeg, staat in
  `actions` van eerdere runs; zet jouw codes er ook in, als `{"gemaild": ["<code>"]}`.

Kwam er twee weken geen antwoord op de twee getallen, laat ze dan een week weg met `"getallen": false`.

## Stap 9: vastleggen

Werk `content/klaar-om-te-plaatsen.md` (`handout`) en de teampagina bij als er een tekst is veranderd, push de werkkopie en sluit de run af ("Vastleggen" in
`CLAUDE.md`). Zet in het logboek wat niet in de mail past: de cijfers naast die van de week ervoor en de doelen, wat je hebt geleerd met de aantallen erbij, wat je hebt
veranderd en waarom, en het plan voor volgende week. Het slotbericht is dan één regel, zodat het team op maandag geen tweede mail krijgt: "De weekmail is verstuurd. Verder is er niets nodig."

## Experimenten

Met weinig bezoekers kun je alleen grote verschillen aantonen. Test daarom boodschappen en volgorde (waarmee
open je, wat beloof je, wat staat bovenaan), geen details als knopkleur. Eén test tegelijk, over alle functies
en plaatsen samen: een bezoeker ziet op elke pagina dezelfde variantletter.

De regels staan in de database (`recruitment.settings`, sleutel `agent.rules`) en
`select recruitment.experiment_decision('<slug>');` past ze toe:

| Uitkomst | Betekenis | Wat je doet |
| --- | --- | --- |
| `wait` | Minder dan 300 bezoekers per variant of korter dan 14 dagen. | Niets. Niet eerder stoppen omdat het er goed of slecht uitziet. |
| `variant_wins` | Minstens 95% kans dat de uitdager echt beter is. | `select recruitment.close_experiment('<slug>', '<letter uitdager>', '<waarom>');` De uitdager wordt de controle. |
| `control_stays` | Minstens 95% kans dat de uitdager slechter is. | `close_experiment` met de letter van de controle. |
| `no_difference` | 56 dagen of 1500 bezoekers per variant zonder winnaar. | `close_experiment` met de controle. Test daarna iets dat sterker verschilt. |
| `not_measurable` | Er staat geen controle of geen uitdager live. | Herstel dat. |

In de uitslag heet het aantal bezoekers dat contact zocht nog `apply_clicks`: dat zijn alle drie de manieren, niet
alleen het formulier.

Twee uitzonderingen op "niets doen":
- Verandert er tijdens een test iets waardoor kliks van ervoor en erna niet te vergelijken zijn (bijvoorbeeld:
  trueculture.nl kan zelf mailen, of de knoppen veranderen), start de klok dan opnieuw en schrijf op waarom:
  `update recruitment.experiments set started_at = now() where slug = '<slug>' and status = 'running';`
  Doe dat nooit omdat de uitslag tegenvalt of omdat het lang duurt.
- Het formulier op de vacaturepagina en dat op trueculture.nl mailen een sollicitatie sinds 29 december 2026 allebei zelf. Viel de maildienst
  tijdens de test een tijd uit, wijs het formulier dan niet aan als winnaar: een klik naar het formulier was toen geen sollicitatie. Laat
  de test doorlopen en leg het uit in het weekrapport.

Na het afsluiten: verwerk de winnaar in `content/vacatures.mjs` (de tekst van de winnaar wordt `basePage`, de
winnaar krijgt `control: true` en lege `changes`, de verliezer verdwijnt uit `variants`) en controleer dat de
hash van de controle gelijk blijft aan die in de database. Daarna maak je de volgende uitdager.

Een nieuwe test starten:
```sql
insert into recruitment.experiments (slug, name, hypothesis, metric)
values ('<slug>', '<naam>', '<wat je verwacht en waarom>', 'contact_rate');
-- zet de uitdager live (na drie criticus-rondes), en dan:
select recruitment.start_experiment('<slug>');
```
Schrijf de hypothese zo dat hij fout kan zijn: "Als X, dan nemen meer bezoekers contact op, omdat Y."

De kop "€300+ per dag" en de uitleg eronder zijn een keuze van het bedrijf. Test dus geen versie zonder die kop of
zonder die uitleg; wat je wel kunt testen, is wat er na die uitleg komt, de volgorde en de manier van contact.

Wie een link naar een vacature doorstuurt, stuurt een beeld en een zin mee. Het beeld (`site/public/werk/_/deelbeeld-<code>.jpg`)
heeft de kop van de pagina met de uitleg eronder, de zin zegt wat je doet. Beide staan in `SHARE` in `site/lib/render.js` en zijn
voor elke pagina en elke versie gelijk. Een uitdager houdt daarom de kop en de twee zinnen eronder letterlijk zo. Verandert het
bedrag, de kop of de uitleg in de controle:
1. Pas `SHARE` aan en maak het beeld opnieuw: `node scripts/visuals.mjs site/public/werk/_ deelbeeld`. `npm test` weigert een beeld
   dat iets anders zegt dan de pagina. De code in de naam volgt uit de woorden, want apps bewaren een beeld dat al is gedeeld.
   Verander je alleen de opmaak, dan blijft de naam gelijk en waarschuwt geen test: maak het beeld dan uit jezelf opnieuw.
2. Bekijk het beeld. Een langere kop loopt buiten het vierkant in het midden, en apps snijden dat vierkant soms uit.
3. Neem het nieuwe bestand mee in de commit (`git commit -a` slaat het over; de test op je eigen computer merkt dat niet) en haal
   het oude weg.
4. Het beeld gaat pas mee met een uitrol, een tekst in de database is er binnen een minuut: rol eerst uit, controleer of het beeld
   op de site opent en zet dan de tekst live.

Komt er een functie bij met een andere kop, geef die dan een eigen beeld.
