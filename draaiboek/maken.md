# Teksten, pagina's en beelden maken

Hoort bij `CLAUDE.md`. Lees dit voordat je een tekst, een pagina, een beeld, de teampagina of iets in `site/` maakt of verandert.

## Een nieuwe variant

Een variant is de controle plus een paar benoemde wijzigingen. Zo kan een test nooit meer veranderen dan de
hypothese zegt.

1. Zet het experiment in `content/vacatures.mjs` (`experiment`) en voeg de variant toe aan `variants` met een
   nieuwe letter, `experiment`, `hypothesis` en `changes: (role) => ({ 'hero.h1': '...', 'sections[4].items': [...] })`.
2. `npm test`. De inhoudsregels (lengtes, alleen gepubliceerde feiten, sollicitatieknop in beeld op een
   telefoon, in elke variant) moeten slagen.
3. Criticus, minstens drie rondes (zie onder). Na elke aanpassing: opnieuw stap 2.
4. Zet de goedgekeurde tekst als concept in de database: voer de uitvoer van `node scripts/content.mjs variant-sql <letter>` uit
   en controleer dat `content_hash` gelijk is aan `node scripts/content.mjs hashes`. Leg daarna alle rondes vast. Eerder hoeft
   niet: elk oordeel draagt zelf de hash van de tekst die toen is gelezen, en zo gaat een lange tekst maar één keer door de koppeling.
5. Live: `update recruitment.variants set status = 'live' where key = '<letter>';` De database weigert als de
   rondes ontbreken. Start daarna het experiment.
6. Bekijk het resultaat op de site: de zelfcontrole moet de nieuwe letter bij elke pagina tonen.

Een uitdager verschilt alleen waar zijn hypothese dat zegt. Kleine verbeteringen aan de controle die daar
los van staan (de ideeën van het soort `page` in de backlog) neem je er dus niet ongemerkt in mee: maak er
tussen twee tests een nieuwe controle van (nieuwe letter, eigen criticus-rondes, daarna
`control: true`), of noem ze uitdrukkelijk in de hypothese van de uitdager. Heeft de lopende test nog geen
bezoekers, dan mag je beide varianten op dezelfde manier vervangen. Doe het in één opdracht, dan ziet een bezoeker altijd een
pagina (`db/tests/gate_and_rules.sql`, stap 36, bewijst deze volgorde):
```sql
select recruitment.close_experiment('<lopende test>', '<oude controle>', '<waarom>');
update recruitment.variants set status = 'retired' where role_slug = 'promotor' and key = '<oude controle>';
update recruitment.variants set status = 'live' where role_slug = 'promotor' and key = '<nieuwe controle>';
update recruitment.variants set status = 'live' where role_slug = 'promotor' and key = '<nieuwe uitdager>';
select recruitment.start_experiment('<nieuwe test>');
```

De pagina's zijn per provincie (Groningen, Friesland, Drenthe): dat is het werkgebied dat het bedrijf noemt. Het
kantoor is in Groningen. Een pagina voor een plaats maak je pas als het bedrijf heeft bevestigd dat het team daar op
pad gaat (vraag in de backlog); zet de plaats dan eerst in `content/feiten.md`.

Een pagina voor een nieuwe plaats of functie: alleen plaatsen en functies die het bedrijf zelf noemt. Voeg de
plaats toe aan `regions` of de functie aan `roles` in `content/vacatures.mjs`, zet hem met `structure-sql` als
concept in de database en na goedkeuring van de tekst op `live`. Een pagina kan pas live als zijn functie een
controle heeft die live staat. Verdwijnt een pagina, zet zijn adres dan in `site.redirects`, zodat oude links blijven
werken.

## Een nieuwe post

Posts staan in `content/posts.mjs`: vacatureteksten voor Indeed en LinkedIn, posts voor LinkedIn,
profielteksten en berichtsjablonen. Elke post heeft een `code`; die code staat ook in de link
(`utm_content`), zodat je per post ziet wat hij oplevert. Links staan als pad (`/werk/...`); wie plaatst of verstuurt,
krijgt het korte adres (opdracht `links` of `handout`).

1. Schrijf de post en draai `npm test`.
2. Criticus, minstens drie rondes. Zet daarna de goedgekeurde tekst in de database met `post-sql <code>`, vergelijk de hash en leg de rondes vast. Dan `update recruitment.posts set status = 'ready', planned_for = '<datum>' where code = '<code>';`
3. Plaatsen (als je toegang hebt): plaats de tekst precies zoals goedgekeurd, en dan
   `update recruitment.posts set status = 'published', published_url = '<link>' where code = '<code>';`
   Plaatst of verstuurt het team zelf, geef het dan `content/klaar-om-te-plaatsen.md` (opdracht `handout`):
   daarin staat elke tekst in een blok dat letterlijk te kopiëren is, met de link erbij. Een
   berichtsjabloon blijft `ready`: het team gebruikt het telkens opnieuw.
4. Een vacature op Indeed staat er 30 dagen. Zet hem daarna op `retired` en plaats een nieuwe versie.
5. Werk de teampagina bij.

## Criticus

Niets gaat de deur uit zonder minstens drie rondes. Een ronde is het duurste onderdeel van een week. Houd hem daarom klein: één criticus per ronde, met
in het pakket alleen de nieuwe en gewijzigde teksten (hooguit vier), en in de opdracht dat hij zuinig te werk gaat (een stuk of 25 handelingen, geen hele bestanden
als een deel genoeg zegt). Is een tekst na vijf rondes nog niet goedgekeurd, laat hem dan op `concept` staan en ga er volgende week mee verder. Elke ronde:

1. Maak het pakket en de schermafbeeldingen:
   `node scripts/content.mjs packet review/<datum>-<onderwerp>/ronde-<n> <letters en codes>` en
   `node scripts/shots.mjs review/<datum>-<onderwerp>/ronde-<n>`.
2. Start een **nieuwe** subagent van het type `criticus` (bestaat dat type niet in je sessie: `general-purpose`,
   met de opdracht om eerst `.claude/agents/criticus.md` te lezen en te volgen). Zet in de opdracht: welke
   ronde het is; beoordeel `review/.../ronde-<n>/pakket.md` met de schermafbeeldingen in `schermen/` en de
   feiten in `content/feiten.md`; lees de oordelen van eerdere rondes en controleer of de punten zijn
   opgelost; schrijf je oordeel naar `review/.../ronde-<n>/oordeel.json`; wijzig verder niets. Geef elke ronde
   een eigen nadruk: ronde 1 feiten en eerlijk beeld, ronde 2 taal en regels van wet en platform, ronde 3
   kans op een sollicitatie en hoe het er op een telefoon uitziet. Vertel de criticus niet wat je zelf van
   de tekst vindt; noem wel de bevindingen die je niet hebt overgenomen, met je reden, zodat hij erover
   oordeelt. Wijzig geen teksten of sitecode terwijl een criticus bezig is. Wil je
   intussen doorwerken, geef elke criticus dan een eigen kopie van de repository in de tijdelijke map, laat hem daar
   werken en zet zijn oordeel daarna in `review/`. Geef hem een eigen map voor proefbestanden: een criticus heeft
   eens per ongeluk een werkmap van de agent overschreven.
3. Leg elke ronde vast: voer de uitvoer van `node scripts/content.mjs review-sql review/.../ronde-<n>/oordeel.json`
   uit, ook als het oordeel `revise` of `reject` is. Dat mag voor alle rondes tegelijk als de tekst in de database staat. Neem de SQL
   letterlijk over en controleer daarna het aantal rijen van die ronde in `recruitment.critic_reviews`.
4. Verwerk de bevindingen. Ben je het met een bevinding oneens, schrijf dan in je logboek waarom, en laat de
   volgende ronde erover oordelen. Feiten gaan altijd voor: een bevinding over een niet-gepubliceerde bewering
   los je op door de bewering te schrappen.
5. Ga door tot een ronde (de derde of later) elke tekst goedkeurt zoals hij op dat moment is. De criticus
   keurt goed bij geen blokkerende of grote bevindingen en een cijfer van 8 of hoger.

De map `review/` gaat mee naar GitHub (zonder de schermafbeeldingen), zodat elke beslissing na te lezen is.

**Ook de site zelf gaat langs de criticus.** De poort in de database bewaakt alleen teksten. Een wijziging in
`site/` (opmaak, knoppen, meting) rolt uit zodra je naar de hoofdtak pusht, dus: commit lokaal, laat een
criticus de schermafbeeldingen en de wijziging beoordelen, en push pas daarna. Alleen een herstel dat de
criticus letterlijk heeft voorgeschreven en zelf heeft uitgeprobeerd, mag zonder nieuwe ronde de deur uit,
met een test die de fout vangt. (Eerste week: een opmaakwijziging die vóór de beoordeling was gepusht, zette
op elke pagina één woord los op een regel; geen test zag het, de criticus wel.) Verandert een wijziging hoe
knoppen zich gedragen of wat er gemeten wordt, noteer dan het tijdstip in het logboek en vergelijk het
gebruik per knop niet over dat tijdstip heen.

De sitetests gebruiken een vast voorbeeld (`tests/fixtures/site.json`): dat werk je niet bij als je teksten
wijzigt. `tests/fixture.json` zijn de huidige teksten en wordt door `npm test` zelf opnieuw gemaakt.

## Adressen en links

Berichten en posts krijgen een kort adres: `https://werk.trueculture.nl/<code>` opent de pagina achter die post, met de
codes voor de meting erbij. `https://werk.trueculture.nl/groningen` (en `friesland`, `drenthe`, `noord-nederland`) opent
de pagina van die regio: handig aan de telefoon. De korte adressen staan in de instelling `site.links`; `post-sql` zet
ze er vanzelf bij en haalt er nooit een weg, want een oud bericht of een poster moet blijven werken. Verdwijnt een
pagina, zet haar dan in `site.redirects`: de zelfcontrole meldt elke korte link die nergens meer uitkomt. Een verkeerd
getypt kort adres opent het overzicht `/werk`.

Onderaan elke vacaturepagina kan een bezoeker de vacature doorsturen via WhatsApp ("Ken je iemand die dit leuk vindt?"). In dat
bericht staat `https://werk.trueculture.nl/deel-<regio>`. Wie zo binnenkomt, heeft in de cijfers bron `whatsapp`, medium
`doorgestuurd` en code `deelknop`; wie de link opent die hij zelf doorstuurde, telt daar ook in mee. Een tik op de knop zelf meten we
niet. Zonder `deel-<regio>` in `site.links` staat de regel er niet. `post-sql` en `settings-sql` laten die adressen weg, anders zet een
gewone post de regel aan. De SQL die ze erbij zet, en daarmee de regel op elke pagina, maak je met `links-sql deel`: pas na drie
criticus-rondes, en zet het tijdstip in het logboek.

## Teampagina

Het team werkt met een eigen pagina op claude.ai, niet met de uitdraai: kies de vraag van een kandidaat en het hele
antwoord staat klaar om te kopiëren, met de leidraden voor het telefoongesprek en de kennismaking, een rekenhulp, de planning en
alle goedgekeurde teksten en beelden.
De pagina is privé; alleen het bedrijf bepaalt wie hem nog meer ziet. Er staan geen gegevens van kandidaten op, en wat een
collega invult, blijft op zijn eigen toestel.

Werk hem bij als er een tekst is goedgekeurd, geplaatst of vervallen, of als een van de leidraden verandert:
1. Haal de codes op, nooit een tekst die nog langs de criticus moet:
   `select string_agg(code || coalesce('@' || planned_for, ''), ' ') from recruitment.posts where status = 'ready';`
   Is iets met een datum al gedaan en blijft het `ready` (zoals de status), laat dan de datum erachter weg: zo verdwijnt het
   uit de planning. Van de vaste antwoorden (`wa-antwoord-<nummer>`) geef je er één mee, de nieuwste.
2. `node scripts/teampagina.mjs <map> <codes>`, met een lege map buiten deze repository. De opdracht bepaalt zelf de volgorde en
   zet de beelden erbij. Hij stopt als een beeld nog niet is gemaakt (`scripts/visuals.mjs`) of als een nieuw soort tekst nog
   geen plek heeft, en meldt het als een tekst verwijst naar iets wat niet op de pagina staat.
3. Publiceer alles in die map met `mcp__claude-artifacts__publish_files`: het nummer en de laatste versie staan in
   `recruitment.settings`, sleutel `agent.teampagina`. De pagina gebruikt de mogelijkheid `downloads` voor de knop "Bewaar het
   beeld". Zet daarna de nieuwe versie en de datum in die instelling, en `bijwerken` op `false`. Geef de pagina nooit vrij voor
   anderen.
4. Heeft je sessie dat gereedschap niet, zet dan `"bijwerken": true` in `agent.teampagina`. Het vangnet publiceert hem dan.
   Staat het vangnet uit, zeg dan in je slotbericht dat de teampagina achterloopt en dat het team het in het gesprek kan vragen
   waarin de agent is gebouwd.

Verandert `scripts/teampagina.html` of `scripts/teampagina.mjs`, dan gaat de pagina langs de criticus (drie rondes bij een
nieuwe opzet, één bij een kleine wijziging) voordat je hem publiceert. `tests/team.test.mjs` speelt op een telefoon na wat
eerder misging: een kandidaat die jonger is dan 16, gegevens van de vorige kandidaat, een browser die kopiëren weigert, een link die de
pagina in haar kader verving.

## Opdrachten

```bash
npm test                                         # inhoudsregels + alle tests (ook in een echte browser)
npm run test:db                                  # de regels in de database, op een wegwerpdatabase; na elke wijziging in db/
node scripts/content.mjs hashes [som]            # hash per tekst en per site-instelling, om te vergelijken met de database (som: in één regel)
node scripts/content.mjs links <code>...         # het korte adres van elke link van een post, en welke pagina het opent
node scripts/content.mjs handout <code[@datum]>...  # content/klaar-om-te-plaatsen.md: de goedgekeurde teksten voor het team
node scripts/teampagina.mjs <map> <code[@datum]>...  # de teampagina: dezelfde teksten met kopieerknoppen (zie "Teampagina")
node scripts/weekmail.mjs <week.json> <adres teampagina>   # de weekmail: onderwerp, tekst en de SQL voor `agent.nodig` (draaiboek/wekelijks.md, stap 8)
node scripts/visuals.mjs [<map> <code>...]       # de beelden bij de posts, de poster en het logo en de omslag voor LinkedIn
node scripts/visuals.mjs site/public/werk/_ deelbeeld   # het beeld bij een gedeelde link; hoort bij de site
node scripts/content.mjs variant-sql C           # SQL die variant C als concept in de database zet
node scripts/content.mjs structure-sql           # SQL voor functies, pagina's en experiment (nieuw is concept)
node scripts/content.mjs settings-sql            # SQL voor de site-instellingen; staat meteen live, dus eerst de criticus
node scripts/content.mjs post-sql <code>...      # SQL die posts als concept in de database zet, met hun korte adressen
node scripts/content.mjs links-sql deel          # SQL die de regel "Ken je iemand die dit leuk vindt?" op elke pagina zet
node scripts/content.mjs packet review/<map>/ronde-1 C <code>...   # pakket voor de criticus (zonder namen: alles)
node scripts/check-content.mjs                   # alleen de inhoudsregels, met per tekst wat er mis is
node scripts/shots.mjs review/<map>/ronde-1      # schermafbeeldingen van elke variant op telefoon en desktop
node scripts/content.mjs review-sql review/<map>/ronde-1/oordeel.json   # SQL die een ronde vastlegt
node scripts/dev.mjs                             # de site lokaal, met de teksten uit content/
```
