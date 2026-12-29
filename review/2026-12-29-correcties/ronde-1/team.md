# Teksten voor het team

Geen kandidaat leest dit. Het staat op de afgeschermde teampagina. Hieronder alleen de regels die veranderden; de hele leidraden staan in content/belscript.md en content/kennismaking.md.

## Leidraad bij bellen en leidraad bij de kennismaking
```diff
diff --git a/content/belscript.md b/content/belscript.md
@@ -19,3 +19,2 @@ Neemt iemand niet op, stuur dan meteen `wa-geen-gehoor-2`.
   1 juli;
-- of het uurloon in het voorbeeld van €320 zit;
 - hoeveel uur er wordt betaald op een werkdag van 9.00 tot 15.00 uur, en of er in deze regio ook avonddiensten zijn;
@@ -46,2 +45,5 @@ hierboven dus bij de telefoon. Een gemiste oproep bel je dezelfde dag terug.
 - Op welke dagen kun je, en vanaf wanneer?
+- Wat lijkt je leuk aan mensen overtuigen? En vertel eens over iets wat je per se wilde winnen of halen. Wat deed je daarvoor?
+
+Vraag op die laatste door. Dit is verkoopwerk: wie graag wint en niet snel opgeeft, doet het hier goed.
 
@@ -98,4 +100,5 @@ Zeg daarna pas:
 
-> In de vacature staat €300+ per dag. Het voorbeeld daarbij is een dag met 4 nieuwe klanten. Voor jou is zo'n dag
-> [bedrag]. Hoe vaak dat lukt, verschilt per persoon. In het begin moet je het nog leren, later lukt het vaker.
+> In de vacature staat €300+ per dag. Het voorbeeld daarbij is een dag met 4 klanten: dan zit je op €320. Daar zit je
+> vaste uurloon al in. Voor jou is zo'n dag [bedrag]. Hoe vaak dat lukt, verschilt per persoon. In het begin moet je het
+> nog leren, later lukt het vaker.
 
@@ -122,5 +125,6 @@ Nodig iedereen uit die na je uitleg nog wil, en die:
 - het leuk vindt om mensen te overtuigen, en wil leren hoe dat moet;
+- graag een doel haalt en niet snel opgeeft;
 - goed genoeg Nederlands spreekt om een gesprek te voeren.
 
-Let bij iedereen op dezelfde drie punten. Twijfel je, nodig iemand dan uit. Een accent, een naam of de situatie thuis is
+Let bij iedereen op dezelfde vier punten. Twijfel je, nodig iemand dan uit. Een accent, een naam of de situatie thuis is
 nooit een reden om nee te zeggen.
diff --git a/content/kennismaking.md b/content/kennismaking.md
@@ -6,3 +6,3 @@ bepalen jullie zelf. De berichten die hier worden genoemd, zoals `wa-welkom-1`,
 
-**In het kort:** je vertelt eerlijk hoe een dag gaat, stelt iedereen dezelfde drie vragen en oefent samen een gesprekje.
+**In het kort:** je vertelt eerlijk hoe een dag gaat, stelt iedereen dezelfde vier vragen en oefent samen een gesprekje.
 Daarna beantwoord je vragen. Binnen twee dagen bel je met een ja of een nee.
@@ -49,2 +49,4 @@ van school, sport of thuis is net zo goed: ervaring is niet nodig.
   Hoe deed je dat?"
+- **Gaat iemand voor resultaat?** "Vertel eens over iets wat je per se wilde winnen of halen, en wat niet meteen lukte. Wat deed
+  je toen?"
 - **Wil iemand leren?** "Wat vond je eerst lastig en kun je nu wel? Hoe heb je dat geleerd?"
@@ -62,4 +64,5 @@ Geef daarna één tip, bijvoorbeeld: "Begin met een vraag aan mij." Doe het dan
 nog niet." Kijk niet of het meteen goed gaat, maar wat iemand met je tip doet en wat er gebeurt als jij twijfelt. Vraagt
-iemand vriendelijk door, of komt er een nieuw voorbeeld? Dan zit het goed. Aandringen hoeft niet: vriendelijk afronden is
-ook goed. De rest leert diegene in de training.
+iemand vriendelijk door, of komt er een nieuw voorbeeld? Dan zit het goed: zo krijg je iemand mee die eerst twijfelt. Rondt
+iemand meteen af, vraag dan: "Hoe zou je me toch nog enthousiast krijgen?" Doorgaan mag, zolang het vriendelijk blijft.
+De rest leert diegene in de training.
 
@@ -87,4 +90,4 @@ iemand eruitziet of klinkt. Schrijf het zo op dat diegene het zelf mag lezen. Ki
 
-- **Ja**, als iemand mensen durft aan te spreken, vriendelijk doorgaat als jij twijfelt, iets met je tip doet en goed genoeg
-  Nederlands spreekt om een gesprek te voeren, en er plek is op de dagen dat diegene kan. Perfect hoeft niet: daar is de
+- **Ja**, als iemand mensen durft aan te spreken, vriendelijk doorgaat als jij twijfelt, graag een doel haalt, iets met je tip
+  doet en goed genoeg Nederlands spreekt om een gesprek te voeren, en er plek is op de dagen dat diegene kan. Perfect hoeft niet: daar is de
   training voor.
```

## Teampagina
```diff
diff --git a/scripts/teampagina.html b/scripts/teampagina.html
@@ -173 +173 @@ $('gids').innerHTML = guide(data.guide, true);
['delen', 'Delen met je eigen kring', [-'Delen-]{+'Voor promotors en andere collega\'s, vanaf hun eigen telefoon: hun vrienden kennen ons nog niet. Op het nummer van het bedrijf heeft een status weinig zin, want wie dat nummer heeft, werkt hier meestal al. Delen+} is vrijwillig. Elke tekst heeft een eigen link, zodat we zien wat werkt.', /^(wa-(status|bijbaan|werkdag|doorsturen)|fb-|poster)/], ['afwezig', 'Als niemand kan antwoorden', 'Eén keer instellen. Daarna krijgt ook wie \'s avonds appt of belt meteen iets terug.', /^wa-automatisch/], ['linkedin', 'LinkedIn', `${data.items.some((x) => /^li-profiel/.test(x.code)) ? 'Eerst moet de bedrijfspagina er zijn: hoe je die maakt, staat hieronder. ' : ''}Posts plaats je vanaf de bedrijfspagina, niet vanaf je eigen profiel. Kun je daar niet bij? Vraag dan de collega die de pagina maakte om je beheerder te maken. Uitnodigingen en berichten aan één persoon verstuur je juist met de hand, vanaf je eigen profiel.`, /^li-/], ['indeed', 'Indeed', 'De vacature voor Groningen {+staat er al: die+} hebben jullie zelf [-al ingediend.-]{+geplaatst.+} Dit zijn die voor Friesland en Drenthe, in dezelfde [-stijl.-]{+woorden.+} Na het plaatsen controleert Indeed[-je account en-] de vacature. Reken op een dag of twee, en let op een mail of telefoontje van Indeed.', /^indeed-/]];
diff --git a/scripts/teampagina.mjs b/scripts/teampagina.mjs
@@ -29 +29 @@ const TITLES = [
[/^wa-status/, [-'Je WhatsApp-status-]{+'Status+} of [-Instagram-story'],-]{+story: promotor worden'],+} [/^wa-doorsturen/, 'Doorsturen aan iemand die je kent'], [/^fb-groep/, 'Post in een Facebook-groep'], [/^poster/, 'Poster ophangen'],
@@ -81 +81 @@ const onPage = (text) => text?.replace('gebruik dan de andere openingszin', 'kop
@@ -117 +117 @@ export function entry(code, date) {
```
