# Teksten voor het team: wat er sinds ronde 1 veranderde

Geen kandidaat leest dit. Het staat op de afgeschermde teampagina. De hele leidraden staan in content/belscript.md en content/kennismaking.md.

```diff
diff --git aoud/content/belscript.md b/content/belscript.md
@@ -16,3 +16,3 @@ Neemt iemand niet op, stuur dan meteen `wa-geen-gehoor-2`.
 
-- het uurloon per leeftijd, de provisie per nieuwe klant, de bonus met het doel dat erbij hoort, en of die bedragen bruto
+- het uurloon per leeftijd, de provisie per klant, de bonus met het doel dat erbij hoort, en of die bedragen bruto
   zijn. Kijk of de lijst ook klopt op de dag dat iemand begint: het wettelijk minimumloon verandert elk jaar op 1 januari en
@@ -45,5 +45,2 @@ hierboven dus bij de telefoon. Een gemiste oproep bel je dezelfde dag terug.
 - Op welke dagen kun je, en vanaf wanneer?
-- Wat lijkt je leuk aan mensen overtuigen? En vertel eens over iets wat je per se wilde winnen of halen. Wat deed je daarvoor?
-
-Vraag op die laatste door. Dit is verkoopwerk: wie graag wint en niet snel opgeeft, doet het hier goed.
 
@@ -58,4 +55,9 @@ Op de vacaturepagina staat dat iemand in het eerste gesprek hoort op wat voor pl
 
-Laat daarna een stilte vallen. Iemand die twijfelt, kan dat beter nu zeggen dan na een week. Vertel dan wat iemand van
-ons krijgt:
+Laat daarna een stilte vallen. Iemand die twijfelt, kan dat beter nu zeggen dan na een week. Klinkt het goed, vraag dan:
+
+> Wat lijkt je leuk aan mensen overtuigen? En vertel eens over iets wat je per se wilde winnen of halen. Wat deed je
+> daarvoor?
+
+Vraag door. Dit is verkoopwerk: wie graag wint en niet snel opgeeft, doet het hier goed. Vertel daarna wat iemand van ons
+krijgt:
 
@@ -81,4 +83,4 @@ Vertel ook welke projecten er nu lopen, of er avonddiensten zijn, waar het team
 
-> Je bent bij ons in loondienst, met een vast uurloon. Hoe hoog dat is, hangt af van je leeftijd. Mag ik vragen hoe oud
-> je bent? Dan vertel ik wat het voor jou is.
+> Je krijgt een vast uurloon. Hoe hoog dat is, hangt af van je leeftijd. Mag ik vragen hoe oud je bent? Dan vertel ik wat
+> het voor jou is.
 
@@ -96,3 +98,3 @@ Zeg bij elk bedrag of het bruto is. Reken daarna een dag voor:
 - een dag waarop je niks verkoopt: [uren] x [uurloon];
-- een dag met 4 nieuwe klanten, het voorbeeld uit de vacature: [uren] x [uurloon], plus 4 x [provisie per klant].
+- een dag met 4 klanten, het voorbeeld uit de vacature: [uren] x [uurloon], plus 4 x [provisie per klant].
 
@@ -100,9 +102,10 @@ Zeg daarna pas:
 
-> In de vacature staat €300+ per dag. Het voorbeeld daarbij is een dag met 4 klanten: dan zit je op €320. Daar zit je
-> vaste uurloon al in. Voor jou is zo'n dag [bedrag]. Hoe vaak dat lukt, verschilt per persoon. In het begin moet je het
-> nog leren, later lukt het vaker.
+> In de vacature staat een voorbeeld: bij 4 klanten op een dag zit je op €320. Daar zit je vaste uurloon al in. Voor jou
+> is zo'n dag [bedrag]. Hoe vaak dat lukt, verschilt per persoon. In het begin moet je het nog leren, later lukt het vaker.
+
+Zag iemand op de pagina of in een post €300+ per dag? Zeg dan dat dit het voorbeeld daarbij is.
 
-Beloof niet hoe vaak iemand dat haalt, en noem niet wat jij of een collega verdient. Is de dag met 4 nieuwe klanten minder
-dan €300, zeg dat dan ook. Komt er iets anders uit dan €320, meld het dan in het team: het voorbeeld in de
-vacature klopt dan niet voor iedereen.
+Beloof niet hoe vaak iemand dat haalt, en noem niet wat jij of een collega verdient. Is de dag met 4 klanten minder
+dan €300, zeg dat dan ook. Komt er iets anders uit dan €320? Zet dat dan in de weekmail, met de leeftijd en zonder naam:
+dan kijkt de agent of het voorbeeld in de vacature moet veranderen.
 
@@ -113,4 +116,4 @@ of een maand.
 
-Vragen die je kunt verwachten: vervoer, reiskosten, het contract, de training en wanneer het loon komt. Weet je iets niet
-zeker, zeg dat dan en kom er dezelfde dag op terug.
+Vragen die je kunt verwachten: vervoer, reiskosten, het contract (iedereen komt bij ons in loondienst), de training en
+wanneer het loon komt. Weet je iets niet zeker, zeg dat dan en kom er dezelfde dag op terug.
 
diff --git aoud/content/kennismaking.md b/content/kennismaking.md
@@ -50,3 +50,3 @@ van school, sport of thuis is net zo goed: ervaring is niet nodig.
 - **Gaat iemand voor resultaat?** "Vertel eens over iets wat je per se wilde winnen of halen, en wat niet meteen lukte. Wat deed
-  je toen?"
+  je toen?" Vroeg je dit al aan de telefoon? Vraag dan om een ander voorbeeld.
 - **Wil iemand leren?** "Wat vond je eerst lastig en kun je nu wel? Hoe heb je dat geleerd?"
diff --git aoud/scripts/teampagina.html b/scripts/teampagina.html
@@ -59,4 +59,4 @@ footer{padding:28px 0 48px;color:var(--soft);font-size:15px}footer a{color:inher
 <section id="bellen"><div class="w"><h2>Bellen</h2><p>Een leidraad voor het eerste gesprek, geen tekst om voor te lezen. Bel binnen 24 uur. Belt iemand ons? Beantwoord eerst de vraag, noteer naam en nummer en ga verder bij stap 2.</p><div class="card" id="gids"></div>
-<div class="card" id="reken"><h3>Reken een dag uit</h3><p class="when">Beloof niet hoe vaak een dag met 4 nieuwe klanten lukt: dat verschilt per persoon. De pagina rekent alleen met wat jij invult en bewaart niets.</p>
-<div class="fields"><label>Betaalde uren op een dag<input id="r-uren" inputmode="decimal" autocomplete="off"></label><label>Uurloon voor deze leeftijd<input id="r-loon" inputmode="decimal" autocomplete="off"></label><label>Provisie per nieuwe klant<input id="r-prov" inputmode="decimal" autocomplete="off"></label><label>Ander aantal nieuwe klanten (mag leeg)<input id="r-klant" inputmode="decimal" autocomplete="off"></label></div>
+<div class="card" id="reken"><h3>Reken een dag uit</h3><p class="when">Beloof niet hoe vaak een dag met 4 klanten lukt: dat verschilt per persoon. De pagina rekent alleen met wat jij invult en bewaart niets.</p>
+<div class="fields"><label>Betaalde uren op een dag<input id="r-uren" inputmode="decimal" autocomplete="off"></label><label>Uurloon voor deze leeftijd<input id="r-loon" inputmode="decimal" autocomplete="off"></label><label>Provisie per klant<input id="r-prov" inputmode="decimal" autocomplete="off"></label><label>Ander aantal klanten (mag leeg)<input id="r-klant" inputmode="decimal" autocomplete="off"></label></div>
 <div class="sum" id="som" role="status"></div></div></div></section>
@@ -196,3 +196,3 @@ const sum = () => {
   const row = (text, amount) => `<div><span>${text}</span><b>${euro(amount)}</b></div>`;
-  $('som').innerHTML = `${row('Een dag waarop je niks verkoopt', base)}${row('Een dag met 4 nieuwe klanten', four)}${Number.isFinite(other) && other !== 4 ? row(`Een dag met ${String(other).replace('.', ',')} nieuwe klant${other === 1 ? '' : 'en'}`, day(other)) : ''}${Number.isFinite(four) && Math.abs(four - 320) >= .5 ? '<p class="say">In de vacature staat €320 bij 4 nieuwe klanten. Voor deze kandidaat komt er iets anders uit: noem het bedrag van hierboven en meld het in het team.</p>' : ''}${four < 300 ? '<p class="say"><b>Dit is minder dan de €300+ uit de vacature. Zeg dat er ook bij.</b></p>' : ''}<p class="say">Reken niets door naar een week of een maand.</p>`;
+  $('som').innerHTML = `${row('Een dag waarop je niks verkoopt', base)}${row('Een dag met 4 klanten', four)}${Number.isFinite(other) && other !== 4 ? row(`Een dag met ${String(other).replace('.', ',')} klant${other === 1 ? '' : 'en'}`, day(other)) : ''}${Number.isFinite(four) && Math.abs(four - 320) >= .5 ? '<p class="say">In de vacature staat €320 bij 4 klanten op een dag. Voor deze kandidaat komt er iets anders uit: noem het bedrag van hierboven. Zet in de weekmail bij welke leeftijd dat was, zonder naam.</p>' : ''}${four < 300 ? '<p class="say"><b>Dit is minder dan de €300+ uit de vacature. Zeg dat er ook bij.</b></p>' : ''}<p class="say">Reken niets door naar een week of een maand.</p>`;
 };
diff --git aoud/scripts/content.mjs b/scripts/content.mjs
@@ -135,6 +135,9 @@ export function postLinks(codes = []) {
 
-/** The fixed answers for WhatsApp. Approved texts mention them by name and cannot change any more, so a new version takes over the name.
- *  The same goes for the weekly mail, which used to be called "Vragen van kandidaten". */
-export const REPLY_CODE = posts.find((p) => /^wa-antwoord-\d+$/.test(p.code)).code;
+/** Approved texts mention the fixed answers and the message to pass on by name, and cannot change any more: a new version takes over
+ *  the name, but never inside an address. The same goes for the weekly mail, which used to be called "Vragen van kandidaten". */
+const newest = (family) => posts.find((p) => p.code.startsWith(family) && /^\d+$/.test(p.code.slice(family.length))).code;
+export const REPLY_CODE = newest('wa-antwoord-');
+export const SHARE_CODE = newest('wa-doorsturen-');
 export const nowCalled = (text) => text.replace(/\bwa-antwoord-\d+(?!-?\w)/g, REPLY_CODE)
+  .replace(/(?<![/=])\bwa-doorsturen-\d+(?!-?\w)/g, SHARE_CODE)
   .replace(/(?:de |wekelijkse )*mail ["']Vragen van kandidaten["']/g, (found) => (found.startsWith('de ') ? 'de weekmail' : 'weekmail'));
@@ -143,3 +146,3 @@ export const nowCalled = (text) => text.replace(/\bwa-antwoord-\d+(?!-?\w)/g, RE
 export const UNDER_POST =
-  'Antwoord je onder de post op een vraag, zet er dan geen link bij: de link staat al in de eerste reactie. Vraagt iemand op wat voor plekken je werkt, antwoord dan meteen en eerlijk met het vaste antwoord op "Waar werk ik?" uit ' + REPLY_CODE + '. Vraagt iemand waar je nog meer komt, gebruik dan het antwoord op "Waar werk ik nog meer?". Vraagt iemand hoe vaak je €300+ haalt, schrijf dan: "Dat verschilt per persoon. In het begin moet je het nog leren, later lukt het vaker. Beloven kunnen we het je niet: het hangt af van je resultaat." Vraagt iemand vanaf welke leeftijd het kan, schrijf dan: "In principe vanaf 16 jaar. Jonger mag je volgens de wet maar beperkt werken. Tot je 18 bent, gelden er extra regels, vooral voor werktijden."';
+  'Antwoord je onder de post op een vraag, zet er dan geen link bij: de link staat al in de eerste reactie. Vraagt iemand op wat voor plekken je werkt, antwoord dan meteen en eerlijk met het vaste antwoord op "Waar werk ik?" uit ' + REPLY_CODE + '. Vraagt iemand waar je nog meer komt, gebruik dan het antwoord op "Waar werk ik nog meer?". Vraagt iemand of het uurloon in die €320 zit, gebruik dan het antwoord op "Zit mijn uurloon in die €320?". Vraagt iemand hoe vaak je €300+ haalt, schrijf dan: "Dat verschilt per persoon. In het begin moet je het nog leren, later lukt het vaker. Beloven kunnen we het je niet: het hangt af van je resultaat." Vraagt iemand vanaf welke leeftijd het kan, schrijf dan: "In principe vanaf 16 jaar. Jonger mag je volgens de wet maar beperkt werken. Tot je 18 bent, gelden er extra regels, vooral voor werktijden."';
 
diff --git aoud/content/feiten.md b/content/feiten.md
@@ -255,2 +255,6 @@ hij er ongeveer 30 dagen, dus tot rond 26 januari 2027.
 
+**De soort plek en het soort product laat het bedrijf bewust weg, ook op Indeed** (27 december 2026). Dat wijkt af van de regel hierboven. Indeed
+liet het bij Groningen toe, maar kan een vacature later nog verbergen. Vul zelf nooit een plek of product in. Zet het risico wel boven elke
+Indeed-vacature, zodat wie hem plaatst het weet, en vraag het bedrijf of hij zo mag.
+
 De vacatures voor Friesland en Drenthe zeggen het in dezelfde woorden: op verschillende locaties, het product van een van onze opdrachtgevers,
@@ -297,2 +301,8 @@ Geen feit over het bedrijf, wel waar voor elke werkgever:
   niet open): [Rijksoverheid](https://www.rijksoverheid.nl/documenten/vraag-en-antwoord/bijbaan-vakantiewerk-en-stage-door-jongeren/wat-voor-werk-15-jaar).
+- Openheid over loon: er ligt een wetsvoorstel (36 949) waardoor elke werkgever, ook een kleine, sollicitanten het loon of de bandbreedte moet
+  vertellen voordat er over loon wordt gesproken, en niet meer mag vragen wat iemand eerder verdiende. Op 29 december 2026 was het nog niet
+  aangenomen; het wordt waarschijnlijk 1 juli 2027. Bron, gevonden met een zoekopdracht (de pagina's zelf gingen niet open):
+  [Tweede Kamer](https://www.tweedekamer.nl/kamerstukken/wetsvoorstellen/detail?cfg=wetsvoorsteldetails&qry=wetsvoorstel%3A36949) en
+  [Rijksoverheid](https://www.rijksoverheid.nl/themas/werk/gelijke-behandeling-op-het-werk/plannen-kabinet-meer-openheid-over-loonkloof-tussen-mannen-en-vrouwen).
+  Het team noemt het uurloon nu al in het eerste telefoongesprek en vraagt niet naar het vorige loon. Kijk er in mei 2027 opnieuw naar.
 - Noemt een vacature een leeftijdsgrens, dan moet de reden erbij staan: artikel 9 van de Wet gelijke behandeling op grond van leeftijd
```
