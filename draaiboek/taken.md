# Geplande taken en het vangnet

Hoort bij `CLAUDE.md`. Lees dit als je het vangnet bent, de hoofdtak bijwerkt, een proef doet of een geplande taak wilt aanpassen.

Drie geplande taken in Claude houden de agent draaiend.

| Taak | Wanneer (Nederlandse tijd) | Waar | Wat |
| --- | --- | --- | --- |
| Recruitment: dagelijkse controle | dinsdag tot en met zondag, 06:43 | elke keer een nieuwe sessie | "Dagelijkse run" |
| Recruitment: wekelijkse verbeterronde | maandag, 05:37 | elke keer een nieuwe sessie | "Wekelijkse run" (met de dagelijkse controle erin) |
| Recruitment: vangnet | elke dag, 09:13 | het gesprek waarin de agent is gebouwd | Doet de run van vandaag als die niet is gedaan, en werkt de hoofdtak bij als een run die niet kon bereiken |

De eerste twee mailen het team alleen als er iets nodig is (stap 7 in `draaiboek/dagelijks.md`), en op maandag de weekmail. Ze hebben in hun instellingen de koppelingen Supabase, Vercel en Gmail
en de repository `TrueCulture/recruitment` nodig. Die voegt het bedrijf toe in de instellingen van de taak; een sessie kan dat
niet zelf. Ontbreekt er een, dan stopt de run direct en zegt het slotbericht wat er ontbreekt. Voor elke koppeling die erbij
komt (Buffer, LinkedIn Hiring Pro) geldt hetzelfde: een run kan hem pas gebruiken als hij in de instellingen van die taak staat.

Het vangnet draait in het gesprek waarin de agent is gebouwd, omdat dat gesprek de koppelingen heeft en naar
de hoofdtak pusht. Het vraagt de database wat er vandaag nog moet gebeuren:
```sql
select recruitment.run_due() as run,   -- due: none | daily | weekly, met de reden
  (select s.value ->> 'branch' from recruitment.settings s where s.key = 'agent.werkkopie') as werkkopie,
  (select s.value ->> 'bijwerken' from recruitment.settings s where s.key = 'agent.teampagina') as teampagina,
  (select count(*) from recruitment.runs r where r.kind = 'weekly' and r.origin = 'taak' and r.status in ('ok', 'attention')) as weekruns_door_taak;
```
- `none`: de run van vandaag is gedaan of nog bezig. Is er ook niets bij te werken, dan is één regel genoeg.
- `daily` of `weekly`: de geplande taak deed de run niet, de run mislukte, of de wekelijkse run van deze week is
  nog niet gelukt. Het vangnet doet hem zelf, met `start_run('<soort>', 'vangnet')`, en meldt het resultaat in
  het gesprek en met een pushmelding.
- `werkkopie` noemt een andere tak dan de hoofdtak: een run kon niet naar de hoofdtak pushen. Werk hem bij (zie
  onder).
- `teampagina` is `true`: een run kon de teampagina niet bijwerken. Doe het nu ("Teampagina" in `draaiboek/maken.md`).
- `retire_net` is `true` en `weekruns_door_taak` is 2 of meer: de geplande taken hebben zeven van de laatste
  acht dagen zelf gedraaid, ook de wekelijkse run is twee keer gelukt, en het vangnet was niet nodig, ook niet
  om de hoofdtak of de teampagina bij te werken. Het vangnet zet zichzelf dan uit (`update_trigger` met `enabled=false`) en zegt
  dat. Valt een geplande taak later weer uit, of kan een run niet naar de hoofdtak pushen, dan staat dat in zijn
  slotbericht; het team zet het vangnet dan weer aan of vraagt het werk in het gesprek.

## De hoofdtak bijwerken

Kon een run niet naar de hoofdtak pushen, dan staat zijn werk op een eigen tak en
wijst `agent.werkkopie` daarheen. De site rolt alleen uit vanaf de hoofdtak en elke nieuwe sessie begint
daar. Loopt er geen run, dan zet het vangnet de hoofdtak gelijk:
1. `select recruitment.start_run('manual', 'vangnet');` Zo telt het bijwerken als werk van het vangnet en zet
   het zichzelf niet uit zolang dit nodig is.
2. Probeer het eerst naast de hoofdtak: `git fetch origin claude/laughing-noether-060xnj <tak>`,
   `git checkout -B bijwerken origin/claude/laughing-noether-060xnj` en `git merge --no-edit origin/<tak>`.
   Bij een conflict: `git merge --abort`, niets pushen, melden.
3. `npm test`. Faalt er iets: niets pushen, melden wat faalt. Maakt de test `tests/fixture.json` opnieuw aan,
   commit dat dan mee.
4. Lees het verschil met de hoofdtak (`git diff --stat origin/claude/laughing-noether-060xnj`, en de inhoud van
   alles buiten `review/`). Staat er iets in dat niet bij het logboek van die run past, push dan niets en meld
   het. Raakt het `site/`, push dan alleen als `review/` laat zien dat een criticus die wijziging heeft
   beoordeeld: de regel "ook de site gaat langs de criticus" geldt hier ook.
5. Alles goed: `git checkout claude/laughing-noether-060xnj`, `git merge --ff-only bijwerken`,
   `git push -u origin claude/laughing-noether-060xnj`, zet `agent.werkkopie` op de hoofdtak, controleer de
   uitrol en de zelfcontrole van de site.
6. Sluit de run af in het logboek (`ok`, of `attention` als er niets gepusht is, met de reden) en meld het.

## Een proef

Is een taak gestart met een tekst waarin "PROEF" staat, dan kijkt de sessie alleen of alles bereikbaar is. Er begint geen run, er verandert geen tekst en er gaat
geen mail uit. Loop dit af en meld per punt "gelukt" of precies wat er werd geweigerd:
1. Database lezen: `select recruitment.run_due();`
2. Database schrijven, zonder iets te veranderen aan de inhoud:
   `insert into recruitment.settings (key, value) values ('agent.proef', jsonb_build_object('gelukt', now())) on conflict (key) do update set value = excluded.value, updated_at = now() returning key;`
3. Site: `https://trueculture-werk.vercel.app/werk/gezondheid?diep=1`.
4. Postvak: tel `subject:"Nieuwe sollicitatie" newer_than:3d`, zonder iets te openen.
5. GitHub: `git fetch origin claude/laughing-noether-060xnj` en `git push --dry-run origin HEAD:claude/laughing-noether-060xnj`.
6. Tests: `npm test`.
7. Bestaan het type `criticus`, `mcp__Gmail__send_message` en `mcp__claude-artifacts__publish_files` in deze sessie?

## Het formulier gaat aan

Het bedrijf zet de sleutel van de maildienst (`RESEND_API_KEY`) in Vercel, bij het project `trueculture-werk`, en ook bij `trueculture` als die website zelf moet
mailen. Bekijk of kopieer die sleutel nooit. Hij werkt pas na een nieuwe uitrol. Het formulier blijft dicht tot jij hebt gezien dat een mail echt aankomt: anders denkt een
sollicitant dat hij wordt gebeld, terwijl niemand iets weet.

**Opnieuw uitrollen** (getest op 28-12-2026, duurt een halve minuut): neem het nummer van de nieuwste uitrol uit Vercel `list_deployments` (`projectId` `prj_nY0Se1rKztpdVeaJ0gr19uCrbxlY`,
`target` `production`, `limit` 1) en roep `create_deployment` aan met `forceNew` "1" en `requestBody` `{"name": "trueculture-werk", "project": "trueculture-werk", "deploymentId": "<nummer>",
"target": "production", "withLatestCommit": true}`; allebei met de `teamId` uit `CLAUDE.md`. Dan staat de laatste stand van de hoofdtak live, met de sleutel erin.

Schrijft het bedrijf "gedaan", maar staat `RESEND_API_KEY` er niet bij, of schrijft het dat iets niet lukt? Mail dan dezelfde ochtend welke stap er nog mist, als antwoord in het gesprek van de weekmail.
Kan dat niet, begin het onderwerp dan met "Recruitment week <nummer>": alleen zo vindt de dagelijkse run het antwoord. Twee dingen gaan makkelijk mis: de code hoort in
Vercel bij Value en de naam bij Key, en Resend laat een code maar één keer zien. Is hij kwijt, dan maakt het bedrijf een nieuwe.
Lukt het met de hand niet, dan heeft Resend zelf een koppeling met Vercel die de code maakt en invult (https://resend.com/blog/vercel-integration); daar kiest het bedrijf het project `trueculture-werk`.
Die weg is niet uitgeprobeerd en vraagt waarschijnlijk om een eigen domein.

Zegt de zelfcontrole `"form":"klaar"`:
1. `https://trueculture-werk.vercel.app/werk/gezondheid?diep=1` geeft `"mail":true`. Zo niet, dan klopt de sleutel niet: meld het.
2. Stuur één proef: `https://trueculture-werk.vercel.app/werk/gezondheid?proef=<code>`, met de code uit `recruitment.settings`, sleutel `agent.proefcode`. De site vult dan zelf het formulier in op het
   openbare adres, met de naam "Proef van de recruitment agent". Zoek de mail in het postvak: `in:inbox subject:"Nieuwe sollicitatie: Proef" newer_than:1d`, en kijk of de tijd in
   het onderwerp die van deze proef is. Staat er geen `proof_sent` in het antwoord, dan klopt de code niet of was er in de laatste tien minuten al een proef. Staat de mail er niet, dan blijft het formulier dicht en meld je het:
   - `"proof_sent":false`: kijk in `get_runtime_logs` bij `[lead]`. Bij `mail refused: 403` is dit de gewone oorzaak: zonder eigen domein bezorgt Resend alleen bij het adres waarmee het Resend-account is
     gemaakt. Is dat een ander adres dan dat van het bedrijf, dan moet trueculture.nl in Resend worden bevestigd ("Domains") en komt de afzender in Vercel te staan als `EMAIL_FROM`.
     Bij `refused:` klopt het adres van de site niet met `site.address`.
   - `"proof_sent":true`, maar niet in het postvak: kijk na een paar minuten nog eens. Daarna staat hij waarschijnlijk in de spam, en die map laat de koppeling jou niet zien. Vraag het bedrijf
     hem daar op "Geen spam" te zetten.
3. Zet het formulier open: `insert into recruitment.settings (key, value) values ('site.form', '{"on": true}') on conflict (key) do update set value = excluded.value, updated_at = now();`
   Na een minuut zegt de zelfcontrole `"form":"aan"`, zonder `problems`.
4. De knoppen doen nu iets anders, dus de lopende test begint opnieuw: `update recruitment.experiments set started_at = now() where status = 'running';`
5. Zet `e-mail-website` in `recruitment.needs` op `granted`, het tijdstip in het logboek, en meld het in één regel. Wie wil, kan het zelf op zijn telefoon proberen met de naam "Proef".

Dezelfde proef kan altijd nog eens, ook als het formulier open is: na elke wijziging aan het formulier, en als je twijfelt of mails aankomen.

## Een taak wijzigen

De nummers van de drie taken staan in `recruitment.settings`, sleutel `agent.taken`. De opdracht van een taak wijzig je alleen als het draaiboek verandert
op een punt dat in de opdracht staat. Maak nooit een taak opnieuw aan: de koppelingen en de repository staan in zijn instellingen.
