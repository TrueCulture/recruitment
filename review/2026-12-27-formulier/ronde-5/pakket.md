# Beoordelingspakket ronde 5: de weekmail en één zin op /werk

**Wat het is.** Het bedrijf krijgt één mail per week van de recruitment agent, met hooguit drie punten die met ja, nee of gedaan te beantwoorden zijn. In ronde 4 zijn het formulier (8), de
teampagina (8) en de leidraden (9) goedgekeurd. De weekmail (7) nog niet: punt 1, de code van de maildienst, kon iemand zonder kennis van techniek niet zeker zonder hulp uitvoeren.

**Onderdelen om te beoordelen** (geen hash):
1. `mail:weekmail`: `scripts/weekmail.mjs`, met het voorbeeld voor maandag 4 januari in `week-voorbeeld.json` (de cijfers daarin zijn verzonnen) en `schermen/weekmail.png`.
2. `site:overzicht-zin`: de nieuwe zin op `/werk` (`settings['site.index'].apply_text` in `content/vacatures.mjs`): "Solliciteren duurt 2 minuten. Zodra we je naam en nummer hebben, bellen we je binnen 24 uur."

## Wat er met de bevindingen van ronde 4 is gedaan (`../ronde-4/oordeel.json`)
- **Punt 1 van de weekmail**: de voorgestelde tekst staat er letterlijk in. Bij de bron nagekeken: Vercel vraagt een key en een value, en Resend laat een code maar één keer zien. `bij_ja` en
  `draaiboek/taken.md` ("Het formulier gaat aan") zeggen nu wat de agent doet als de code er niet blijkt te staan: dezelfde ochtend mailen welke stap er mist. Opnieuw uitrollen is echt uitgeprobeerd en staat er nu stap
  voor stap in.
- **Nieuwjaarsdag**: de weekmail van week 53 is maandagochtend al verstuurd, zonder dit punt en zonder het punt over de code. De vraag of 24 uur ook op feestdagen geldt, staat in de backlog.
- **`bij_ja` van de WhatsApp-status**, een wens of een antwoord van een ander adres: aangepast zoals voorgesteld (`draaiboek/wekelijks.md` en stap 4 van `draaiboek/dagelijks.md`).
- **De zin op /werk**: de voorgestelde zin staat er letterlijk in.
- **Formulier**: de voorgestelde aanpassing staat erin (ook de keuzes en het donkere vlak wachten een halve seconde), met een test die op de vorige code faalt.
