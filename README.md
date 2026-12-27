# Recruitment agent van True Culture Marketing

Een agent die zelfstandig promotors werft voor True Culture Marketing: hij schrijft vacaturepagina's en posts,
meet wat ze opleveren, controleert elke dag of alles werkt en verbetert elke week. Niets gaat naar buiten
zonder minimaal drie rondes van een onafhankelijke criticus.

- Vacaturesite: https://trueculture-werk.vercel.app/werk
- Draaiboek van de agent: [`CLAUDE.md`](CLAUDE.md), met een hoofdstuk per taak in [`draaiboek/`](draaiboek)
- Wat over het bedrijf beweerd mag worden: [`content/feiten.md`](content/feiten.md)

## Hoe het werkt

| Onderdeel | Waar | Wat |
| --- | --- | --- |
| Vacaturesite | `site/` (Vercel) | Een pagina per functie en plaats. De teksten komen uit de database, dus een tekstwijziging heeft geen uitrol nodig. Elke bezoeker krijgt één van de varianten die met elkaar worden vergeleken. |
| Teksten | `content/` | De werkkopie van alle vacaturepagina's, vacatures voor Indeed en LinkedIn, posts en berichtsjablonen. |
| Database | `db/` (Supabase, schema `recruitment`) | Teksten, varianten, oordelen van de criticus, anonieme metingen, doelen, logboek. De database weigert een tekst live te zetten zonder drie rondes en een goedkeuring van precies die tekst. |
| Criticus | `.claude/agents/criticus.md` | De rol en de beoordelingspunten van de criticus. Elke ronde staat in `review/`. |
| Tests | `tests/` | De inhoudsregels, de site en een echte browser op telefoonformaat. |

De agent draait op een vast schema: elke dag een controle en analyse, elke maandag een verbeterronde. Hij beslist zelf en vraagt het
bedrijf hooguit drie dingen per week, in één mail. Wat hij
doet en besluit staat in het logboek in de database (`recruitment.runs`) en in `review/`.

## Zelf draaien

```bash
npm test                  # inhoudsregels en alle tests
node scripts/dev.mjs      # de site lokaal, met de teksten uit content/
```

Node 22 of hoger. Voor de browsertests is Playwright met Chromium nodig; zonder browser worden die
overgeslagen.

## Privacy

Deze repository is openbaar en bevat geen sleutels en geen persoonsgegevens. De site meet anoniem (geen naam,
e-mailadres of IP-adres) en meet niets bij browsers die vragen om niet gevolgd te worden. Wat een
kandidaat op het formulier van een vacaturepagina invult, mailt de site direct naar het bedrijf; de site en de database bewaren het niet.
