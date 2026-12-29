# Teksten voor het team en de site: wat er sinds ronde 2 veranderde

De leidraden, de teampagina en de aanwijzingen leest alleen het team. De wijziging in site/ zien bezoekers wel.

```diff
diff --git aoud/site/lib/render.js b/site/lib/render.js
@@ -30,4 +30,7 @@ const ICON = {
 
+/** "1 à 2 dagen" stays on one line: "vanaf 1 à" at the end of a line reads as "vanaf 1". */
+const tied = (html) => html.replace(/(\d) à (\d)/g, '$1&nbsp;à&nbsp;$2');
+
 /** Escaped text in which *stars* mark the words to highlight. */
-const rich = (text) => esc(text).replace(/\*([^*]+)\*/g, '<em>$1</em>');
+const rich = (text) => tied(esc(text)).replace(/\*([^*]+)\*/g, '<em>$1</em>');
 
@@ -36,3 +39,3 @@ const rich = (text) => esc(text).replace(/\*([^*]+)\*/g, '<em>$1</em>');
  *  words together: a lone "x." on a line looks like a mistake. */
-const body = (text) => esc(text).replace(/(^|[\s(])([\p{L}\d]{1,2}-[\p{L}\d]+)/gu, '$1<span class="nb">$2</span>').replace(/doorgroei(?=mogelijkheden)/gi, '$&&shy;').replace(/ of x\b/g, ' of&nbsp;x');
+const body = (text) => tied(esc(text)).replace(/(^|[\s(])([\p{L}\d]{1,2}-[\p{L}\d]+)/gu, '$1<span class="nb">$2</span>').replace(/doorgroei(?=mogelijkheden)/gi, '$&&shy;').replace(/ of x\b/g, ' of&nbsp;x');
 
diff --git aoud/content/belscript.md b/content/belscript.md
@@ -5,4 +5,4 @@ berichten die hier worden genoemd, zoals `wa-geen-gehoor-2`, staan onder die naa
 
-**Bel binnen 24 uur** nadat iemand zijn nummer heeft achtergelaten, ook in het weekend. Dat beloven we op elke pagina.
-Neemt iemand niet op, stuur dan meteen `wa-geen-gehoor-2`.
+**Bel binnen 24 uur** nadat iemand zijn nummer heeft achtergelaten, ook in het weekend. Dat beloven we op elke pagina, en daar
+staat geen uitzondering bij voor feestdagen: wie op 31 december solliciteert, rekent op een belletje op 1 januari. Neemt iemand niet op, stuur dan meteen `wa-geen-gehoor-2`.
 
@@ -43,3 +43,4 @@ hierboven dus bij de telefoon. Een gemiste oproep bel je dezelfde dag terug.
 - Je gaf aan dat je [1 à 2 dagen] per week wilt werken. Klopt dat nog?
-- Vulde iemand het formulier niet in: waar woon je, en hoeveel dagen per week wil je werken?
+- Staat er "niet ingevuld" bij de woonplaats of de dagen, of belde of appte iemand zelf? Vraag dan: waar woon je, en hoeveel
+  dagen per week wil je werken?
 - Op welke dagen kun je, en vanaf wanneer?
@@ -57,4 +58,4 @@ Laat daarna een stilte vallen. Iemand die twijfelt, kan dat beter nu zeggen dan
 
-> Wat lijkt je leuk aan mensen overtuigen? En vertel eens over iets wat je per se wilde winnen of halen. Wat deed je
-> daarvoor?
+> Wat lijkt je leuk aan mensen overtuigen? En vertel eens over iets wat je per se wilde winnen of halen. Hoe pakte je
+> dat aan?
 
@@ -105,7 +106,7 @@ Zeg daarna pas:
 
-Zag iemand op de pagina of in een post €300+ per dag? Zeg dan dat dit het voorbeeld daarbij is.
+Zag iemand €300+ per dag op de pagina of in een post? Zeg dan dat die €320 daar het voorbeeld van is.
 
 Beloof niet hoe vaak iemand dat haalt, en noem niet wat jij of een collega verdient. Is de dag met 4 klanten minder
-dan €300, zeg dat dan ook. Komt er iets anders uit dan €320? Zet dat dan in de weekmail, met de leeftijd en zonder naam:
-dan kijkt de agent of het voorbeeld in de vacature moet veranderen.
+dan €300, zeg dat dan ook. Komt er iets anders uit dan €320? Schrijf dat dan in een antwoord op de weekmail, met de
+leeftijd en zonder naam: dan kijkt de agent of het voorbeeld in de vacature moet veranderen.
 
diff --git aoud/scripts/teampagina.html b/scripts/teampagina.html
@@ -130,3 +130,3 @@ const KINDS = [[true, 'Het eerste appje'], [false, 'Een vervolgvraag'], ['age',
 /** What an application can look like, and what goes back. */
-const APPLIES = [['Naam, woonplaats en dagen', M.applied], ['Alleen dat iemand wil solliciteren', M.wants], ['Al gesolliciteerd op de website, maar we vinden niets', M.lost]];
+const APPLIES = [['Een sollicitatie, met naam en gegevens', M.applied], ['Alleen dat iemand wil solliciteren', M.wants], ['Al gesolliciteerd op de website, maar we vinden niets', M.lost]];
 /** An application with a time in it stays an application: he hears that it came in, and when we call. */
@@ -196,3 +196,3 @@ const sum = () => {
   const row = (text, amount) => `<div><span>${text}</span><b>${euro(amount)}</b></div>`;
-  $('som').innerHTML = `${row('Een dag waarop je niks verkoopt', base)}${row('Een dag met 4 klanten', four)}${Number.isFinite(other) && other !== 4 ? row(`Een dag met ${String(other).replace('.', ',')} klant${other === 1 ? '' : 'en'}`, day(other)) : ''}${Number.isFinite(four) && Math.abs(four - 320) >= .5 ? '<p class="say">In de vacature staat €320 bij 4 klanten op een dag. Voor deze kandidaat komt er iets anders uit: noem het bedrag van hierboven. Zet in de weekmail bij welke leeftijd dat was, zonder naam.</p>' : ''}${four < 300 ? '<p class="say"><b>Dit is minder dan de €300+ uit de vacature. Zeg dat er ook bij.</b></p>' : ''}<p class="say">Reken niets door naar een week of een maand.</p>`;
+  $('som').innerHTML = `${row('Een dag waarop je niks verkoopt', base)}${row('Een dag met 4 klanten', four)}${Number.isFinite(other) && other !== 4 ? row(`Een dag met ${String(other).replace('.', ',')} klant${other === 1 ? '' : 'en'}`, day(other)) : ''}${Number.isFinite(four) && Math.abs(four - 320) >= .5 ? '<p class="say">In de vacature staat €320 bij 4 klanten op een dag. Voor deze kandidaat komt er iets anders uit: noem het bedrag van hierboven. Schrijf in een antwoord op de weekmail bij welke leeftijd dat was, zonder naam.</p>' : ''}${four < 300 ? '<p class="say"><b>Dit is minder dan €300. Zeg dat er ook bij, zeker als iemand €300+ per dag op de pagina of in een post zag.</b></p>' : ''}<p class="say">Reken niets door naar een week of een maand.</p>`;
 };
diff --git aoud/scripts/content.mjs b/scripts/content.mjs
@@ -146,3 +146,3 @@ export const nowCalled = (text) => text.replace(/\bwa-antwoord-\d+(?!-?\w)/g, RE
 export const UNDER_POST =
-  'Antwoord je onder de post op een vraag, zet er dan geen link bij: de link staat al in de eerste reactie. Vraagt iemand op wat voor plekken je werkt, antwoord dan meteen en eerlijk met het vaste antwoord op "Waar werk ik?" uit ' + REPLY_CODE + '. Vraagt iemand waar je nog meer komt, gebruik dan het antwoord op "Waar werk ik nog meer?". Vraagt iemand of het uurloon in die €320 zit, gebruik dan het antwoord op "Zit mijn uurloon in die €320?". Vraagt iemand hoe vaak je €300+ haalt, schrijf dan: "Dat verschilt per persoon. In het begin moet je het nog leren, later lukt het vaker. Beloven kunnen we het je niet: het hangt af van je resultaat." Vraagt iemand vanaf welke leeftijd het kan, schrijf dan: "In principe vanaf 16 jaar. Jonger mag je volgens de wet maar beperkt werken. Tot je 18 bent, gelden er extra regels, vooral voor werktijden."';
+  'Antwoord je onder de post op een vraag, zet er dan geen link bij: de link staat al in de eerste reactie. Vraagt iemand op wat voor plekken je werkt, antwoord dan meteen en eerlijk met het vaste antwoord op "Waar werk ik?" uit ' + REPLY_CODE + '. Vraagt iemand waar je nog meer komt, gebruik dan het antwoord op "Waar werk ik nog meer?". Vraagt iemand of het uurloon in die €320 zit, gebruik dan het antwoord op "Zit mijn uurloon in die €320?". Reken onder de post niets uit: dat doe je in een appje of aan de telefoon. Vraagt iemand hoe vaak je €300+ haalt, schrijf dan: "Dat verschilt per persoon. In het begin moet je het nog leren, later lukt het vaker. Beloven kunnen we het je niet: het hangt af van je resultaat." Vraagt iemand vanaf welke leeftijd het kan, schrijf dan: "In principe vanaf 16 jaar. Jonger mag je volgens de wet maar beperkt werken. Tot je 18 bent, gelden er extra regels, vooral voor werktijden."';
 
@@ -151,3 +151,3 @@ export const JOB_MAIL = {
   indeed: 'Vul bij de meldingen info@trueculture.nl in en vink aan dat je bij elke sollicitatie een losse e-mail krijgt. Anders stuurt Indeed na de eerste paar alleen nog één overzicht per dag. Uit die mails telt de agent hoeveel mensen solliciteren.',
-  linkedin_job: 'Solliciteren mensen via LinkedIn zelf, vul dan info@trueculture.nl in als adres voor de meldingen. Kan dat niet, zet dan in de weekmail hoeveel mensen er via LinkedIn solliciteerden.',
+  linkedin_job: 'Solliciteren mensen via LinkedIn zelf, vul dan info@trueculture.nl in als adres voor de meldingen. Kan dat niet, schrijf dan in een antwoord op de weekmail hoeveel mensen er via LinkedIn solliciteerden.',
 };
diff --git aoud/content/feiten.md b/content/feiten.md
@@ -181,2 +181,4 @@ vraagt daarop door (`content/belscript.md`, `content/kennismaking.md`); op een p
     resultaat afhangt. Reken er niet mee door naar een week of een maand. Een ander bedrag noemt de agent niet.
+    Direct erachter staat: "Dat kan per leeftijd verschillen." Het uurloon zit in dat bedrag en hangt af van de leeftijd. Voor welke leeftijd
+    het precies klopt, is niet bekend: dat is een vraag aan het bedrijf (backlog 87).
   - In die €320 zit het vaste uurloon al (het bedrijf, 27 december 2026, 15.21 uur). Op de site en in vacatures hoeft dat er niet bij: een
@@ -216,3 +218,4 @@ Dit staat op trueculture.nl. Hoe het op de vacaturepagina zelf werkt, staat onde
    WhatsApp. Het gaat dan om naam, woonplaats en dagen per week. Hoe snel iemand antwoord krijgt die alleen iets vraagt, is niet
-   bekend. Ook in het weekend belt het bedrijf terug: "dat is geen probleem" (27 december 2026). Feestdagen zijn niet genoemd.
+   bekend. Ook in het weekend belt het bedrijf terug: "dat is geen probleem" (27 december 2026). Feestdagen zijn niet genoemd. De agent
+   heeft op 29 december 2026 gemeld dat de belofte van 24 uur ook rond de jaarwisseling geldt; daar is nog geen antwoord op.
 3. Kennismaking: "We spreken af om kennis te maken en kijken samen of het werk en het team bij je passen."
```
