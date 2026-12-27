# Oordeel: het voorbeeld bij een gedeelde link en de regel om door te sturen, ronde 3

| Deel | Cijfer | Oordeel |
| --- | --- | --- |
| 1. Het voorbeeld bij een gedeelde link (derde ronde) | 9 | **approve** |
| 2. De regel "Ken je iemand die dit leuk vindt?" (eerste ronde) | 7 | **revise** |

**Lees dit voordat je pusht.** Deel 1 mag eruit. Maar met dezelfde code gaat deel 2 ongemerkt aan: de eerstvolgende `post-sql`, ook
voor een heel andere post, zet de deelregel op alle vier de pagina's. Neem bevinding 1 van deel 2 dus mee in deze uitrol.

Alle voorstellen staan in `tmp-criticus/voorstel.diff` (toepassen met `patch -p1`; er is geen nieuw beeld nodig). Getest op een schone
kopie: `npm test` 80 van 80. `tmp-criticus/nu-en-voorstel.png` zet de deelregel nu en in het voorstel naast elkaar.

Neem je de patch letterlijk over, dan hoeft deel 1 niet opnieuw langs de criticus. Voor deel 2 komen er daarna nog minstens twee rondes;
pas dan draai je `links-sql deel`.

---

# Deel 1: het voorbeeld bij een gedeelde link

**Cijfer 9, approve.** De vijf punten sinds ronde 2 zijn goed verwerkt, elk woord klopt met `content/feiten.md` en met de pagina's, en
het beeld is leesbaar op de maten waarop WhatsApp en Facebook het tonen. Geen blocker, geen major, één kleine bevinding.

## Minor

**1. De melding van de zelfcontrole wijst de verkeerde kant op als het hele adres plat ligt, en geen test bewaakt haar.**
`site/api/app.js`. Werkt `werk.trueculture.nl` zelf niet, dan staat er "het beeld bij een gedeelde link is niet op te halen:
deelbeeld-f8c5bf61.jpg". De volgende sessie zoekt dan een vergeten bestand. Ook heb ik de melding uitgezet, en 54 van de 54 tests
slaagden. Voorstel, met een test in de patch die dit wel vangt:
```js
const imageUrl = `${origin}/werk/_/${SHARE_IMAGE}`;
const [tracker, image] = await Promise.all([trackerReachable(), process.env.TCW_FIXTURE ? true : imageReachable(imageUrl)]);
if (!image) check.problems.push(`het beeld bij een gedeelde link is niet op te halen: ${imageUrl}`);
```

## Zijn de punten sinds ronde 2 goed verwerkt?

| Punt | Uitkomst |
| --- | --- |
| Zelfcontrole haalt het beeld op | Ja, zie hieronder. |
| Kortere zin met (m/v/x) | Letterlijk de zin uit ronde 2, 136 tekens. Na twee regels staat het werk er helemaal. |
| Regels op het beeld eindigen op een komma of punt | Ja. Opnieuw gemaakt: byte voor byte gelijk aan het bestand in `site/public/`. |
| Tekst in `CLAUDE.md` | Letterlijk de tekst uit ronde 2. |
| Geen vacatures, geen aanbod | Ja: het logo, met "Er staan op dit moment geen vacatures open. Kijk binnenkort nog eens." |

## Gecontroleerd

| Vraag | Uitkomst |
| --- | --- |
| Zelfcontrole | Tien situaties nagebootst, met een namaakdatabase. Beeld aanwezig: `ok: true`. Beeld niet uitgerold, adres antwoordt niet, poort dicht, adres bestaat niet, serverfout, webpagina in plaats van beeld: steeds `ok: false` met de melding. Een adres dat zwijgt kost 4 seconden; de functie mag er 10 gebruiken. |
| Leesbaar | WhatsApp 292 breed: kop 25 px, uitleg 13 px. 250 breed: 21 en 11. Facebook op een telefoon van 390: 33 en 17. Contrast van de uitleg minstens 7 op 1. Alle letters staan binnen het vierkant in het midden. |
| Juiste beeld, titel en zin | Elk adres dat we uitdelen (pagina's, korte links, oude adressen, overzicht) opgevraagd als WhatsApp (Android en iPhone), Facebook, LinkedIn, iMessage en Telegram, in beide varianten: 468 verzoeken, geen fout. |
| Tests | De twee gevraagde opdrachten: 54 van 54 en 13 van 13. De hele set in een kopie: 79 van 79. |

**Zou ik tikken?** Ja. In één blik staat er wat het is, waar, wat je doet en hoe je betaald wordt, en het bedrag staat nergens los.

---

# Deel 2: de regel om de vacature door te sturen

**Cijfer 7, revise.** Wat de bezoeker ziet is goed: korte, gewone tekst, in alle vier de regio's juist, rustig onder de knoppen, en de hele
weg werkt. Eén grote bevinding, en die gaat over de drempel: de regel kan live gaan zonder drie rondes. Met de patch erbij zou ik een 8,5
geven.

## Major

**1. Een gewone post zet de regel aan.** `linksSql` in `scripts/content.mjs`.
De afspraak is: "Die vier adressen zetten we er pas in na drie rondes. Tot die tijd staat de regel er niet, ook als de code al is
uitgerold." Dat klopt niet. `shortLinks()` bevat de vier adressen nu, en `post-sql` en `settings-sql` zetten alle korte adressen in de
database. Nagedaan met `post-sql fb-groep-1`:

| Stap | Nu | Met de patch |
| --- | --- | --- |
| Na de uitrol, zonder deeladressen | 0 van 4 pagina's met de regel | 0 van 4 |
| Na `post-sql` voor één andere post | **4 van 4** | 0 van 4 |
| Na `links-sql deel` | 4 van 4 | 4 van 4 |
| Daarna weer een gewone post | 4 van 4 | 4 van 4 |

Met de patch noemt van alle SQL-opdrachten alleen `links-sql deel` nog een deeladres.

`post-sql` is stap 1 van elke nieuwe post. Dit gebeurt dus waarschijnlijk vandaag al, of in de wekelijkse run van morgen, door een sessie
die van niets weet. Dan staat er een tekst live na één ronde, op een moment dat niemand noteert. Voorstel, met een test:
```js
export const linksSql = ({ share = false } = {}) => {
  const links = Object.fromEntries(Object.entries(shortLinks()).filter(([code]) => share || !code.startsWith('deel-')));
  return `insert into recruitment.settings (key, value) values ('site.links', ${j(links)}) on conflict (key) do update set value = recruitment.settings.value || excluded.value, updated_at = now();`;
};
// bij de opdracht 'links-sql':
console.log(linksSql({ share: args.includes('deel') }));
```
En in `CLAUDE.md`, in de alinea "Onderaan elke vacaturepagina":
```
`post-sql` en `settings-sql` laten die adressen weg, anders zet een gewone post de regel aan. De SQL die ze erbij zet, en daarmee de
regel op elke pagina, maak je met `links-sql deel`: pas na drie criticus-rondes, en zet het tijdstip in het logboek.
```

## Minor

**2. Alleen een schermlezer hoort dat de link WhatsApp opent.** `passOn` in `site/lib/render.js`.
Wie kijkt, ziet "Stuur de vacature door" met een pictogram. Op een computer is een nieuw tabblad van WhatsApp dan een verrassing. Voorstel:
zet het in de tekst zelf; een apart `aria-label` is dan niet meer nodig. Het past op één regel vanaf 320 pixels breed (254 van de 280), en
`.pass svg{flex:none}` houdt het pictogram heel als iemand inzoomt.
```js
return `<p class="pass">Ken je iemand die dit leuk vindt? <a href="${esc(`https://wa.me/?text=${encodeURIComponent(message)}`)}" target="_blank" rel="noopener">${ICON.whatsapp}Stuur het door via WhatsApp</a></p>`;
```

**3. Bij een kapot adres staat de regel er toch.** `passOn`.
Staat er een spatie of een # in het adres, of een hoofdletter in de naam (`deel-Groningen`), dan toont de pagina de regel, maar opent de
link in het bericht het overzicht `/werk`, zonder codes. De zelfcontrole meldt het wel. Voorstel: gebruik de functie die de link straks
ook opent.
```js
const code = Object.keys(site.settings?.['site.links'] ?? {}).find((name) => name.startsWith('deel-') && shortLink(site, `/${name}`)?.startsWith(`/werk/${landing.slug}?`));
```

**4. De tests bewaken minder dan ze zeggen.** `tests/browser.test.mjs`, "easy to tap, on one line".
De controle op één regel kan niet mislukken: met "Stuur de vacature door via WhatsApp", dat op 320 pixels twee regels wordt, slaagde de
test. Ook merkte geen test het toen ik de tik liet meetellen als contact, of de codes in de echte adressen veranderde. De patch vangt ze
alle drie; dit zijn de eerste twee:
```js
assert.equal(await share.evaluate((a) => { const r = document.createRange(); r.selectNode(a.lastChild); return r.getClientRects().length; }), 1, `${width}px: on one line`);
assert.equal(await share.getAttribute('data-t'), null, 'forwarding is not contact, so a tap is not counted');
```

**5. Het pakket voor de volgende criticus noemt de regel niet.** `packet` in `scripts/content.mjs`, "Vaste teksten van de site".
De vraag, de link, het bericht en ook de zin en het beeld uit deel 1 ontbreken daar. Voorstel, met `SHARE` erbij in de import:
```js
'[slotblok, onder de drie knoppen, alleen als site.links een adres deel-<regio> heeft] Ken je iemand die dit leuk vindt? [link met het pictogram van WhatsApp] Stuur het door via WhatsApp   [bericht dat dan klaarstaat] Is dit iets voor jou? Promotor in Groningen, als bijbaan of fulltime: https://werk.trueculture.nl/deel-groningen',
`[voorbeeld bij een gedeelde link, op elke pagina gelijk] op het beeld: ${SHARE.headline} ${SHARE.accent}. ${SHARE.sub}   [zin onder het beeld] ${SHARE.about}`,
```

**6. Zonder voorbeeld zegt het bericht niet wat je doet.** Nu niets veranderen: met het voorbeeld erbij is kort beter. Blijkt na de uitrol
dat WhatsApp het voorbeeld weglaat bij een bericht dat al klaarstaat, neem dan deze tekst (188 tekens, voldoet aan de inhoudsregels):
```
Is dit iets voor jou? Promotor in Groningen: je gaat met een team op pad, spreekt mensen aan en helpt ze om klant te worden. Bijbaan of fulltime: https://werk.trueculture.nl/deel-groningen
```

**7. Wie zijn eigen link opent, telt mee als `deelknop`.** Nagedaan: ook zijn contact daarna krijgt die bron. Haal bij kleine aantallen dus
niet te veel uit dat getal. De patch zet het in `CLAUDE.md`.

## Antwoord op de vragen

| Vraag | Uitkomst |
| --- | --- |
| Klopt de tekst? | Ja, ook voor Noord-Nederland. "Promotor in ...", "bijbaan of fulltime" staan in de feiten en op de pagina. Geen bedrag, geen woord uit de lijst "Woordkeuze", geen druk. |
| Staat hij goed op 320, 360, 390 en 1280? | Ja, in C en D. Vraag en link elk op één regel, op 1280 naast elkaar. De link is 44 px hoog en staat op een telefoon 54 px onder de knoppen. De plakbalk schuift er nooit overheen (stap voor stap gescrold op vijf schermen). Bij letters tot 200% blijft de link binnen het scherm en maakt de regel de pagina niet breder. |
| Leidt hij af van de drie knoppen? | Nee. Gewone tekst onder een grote zwarte knop en twee omlijnde. Komt de regel in beeld, dan staan alle drie de knoppen er helemaal bij. |
| WhatsApp zonder nummer? | Ja: `https://wa.me/?text=...`, met de tekst klaar. |
| Juiste pagina en codes? | Ja, vier regio's, twee varianten. De sollicitatielink heeft `whatsapp`, `doorgestuurd`, de pagina en `C-deelknop` of `D-deelknop`. Het appje noemt de juiste regio; een code staat daar nooit in, dus van een appje weet het team niet dat iemand de vacature kreeg doorgestuurd. |
| Zonder `deel-` in `site.links`? | Geen regel, geen lege ruimte. Een al verstuurde link opent dan het overzicht. |
| Verkeerd adres? | Andere site of onbekende pagina: geen regel, wel een melding. Zie 3 voor de rest. Wijst `deel-groningen` naar Friesland, dan staat de regel alleen op de pagina van Friesland. |
| Voorvertoning en meting uit? | De regel werkt gewoon. Bij een pagina die nog niet live staat, opent de link "Deze pagina bestaat niet"; dat ziet alleen het team. |
| Wordt de tik gemeten? | Nee: acht keer getikt, geen verzoek naar onze site, geen gebeurtenis. De voettekst klopt nog. "Via welke link je kwam" dekt de code, en die is voor iedereen gelijk: we zien niet wie doorstuurde. |
| Schermlezer en toetsenbord? | Goed. Hoort eerst de vraag, dan "Stuur de vacature door via WhatsApp, link". Met Tab bereikbaar na de drie knoppen, met een zichtbare rand. |
| Zie je na vier weken of het werkt? | Ja: `by_source` toont `whatsapp` met `doorgestuurd` apart, met bezoekers en contact. |
| Regels | Voor zover ik weet in orde: de bezoeker kiest zelf aan wie hij stuurt, ziet de tekst vooraf, krijgt er niets voor en wij krijgen geen nummer van de ander. Komt er ooit een beloning voor doorsturen, laat dat dan eerst nakijken. |

**Tikt iemand erop?** Ik verwacht er weinig tikken op; te meten valt dat pas als hij live staat. Op een telefoon van 390 breed staat de
regel tien schermen diep, en wie afhaakt is dan al weg. Voor nu is dit toch de goede plek: hoger zou hij de knoppen in de weg zitten. Idee
voor de backlog: dezelfde vraag nadat iemand heeft gesolliciteerd. Dat is op trueculture.nl, dus alleen met toestemming.

---

# Niet gecontroleerd

- WhatsApp, Facebook, LinkedIn en iMessage zelf, Safari en een echte telefoon: er is geen internet en alleen Chromium.
- De SQL op een database. Bij bevinding 1 heb ik nagebootst wat hij doet: oude en nieuwe adressen samenvoegen. `npm run test:db` heb ik
  niet gedraaid; deze wijziging raakt `db/` niet.
- De patch op een nieuwere versie van de repository dan deze kopie.
- Of het beeld in git staat, de varianten A en B (niet in deze kopie), de uitrol op Vercel en de actuele tekst van wetten en regels.

# Na de uitrol

1. Zit `site/public/werk/_/deelbeeld-f8c5bf61.jpg` in de commit? In ronde 2 stond het nog niet in git, en `git commit -a` slaat een nieuw
   bestand over.
2. Open `/werk/gezondheid?diep=1`. Staat er `ok: false` terwijl het beeld in een browser gewoon opent, dan kan de functie haar eigen adres
   niet bereiken. Los dat dezelfde dag op, anders slaat de dagelijkse controle elke dag vals alarm.
3. Bij deel 2, na drie rondes, op een iPhone en een Android: tik op de regel. Staat het voorbeeld erbij zonder dat je iets typt? Tik bij de
   ontvanger op het beeld in plaats van op de link: eindigt de sollicitatielink dan ook op `-deelknop`? Zo niet, dan mist de meting die mensen.

**Nog open bij het bedrijf** (uit ronde 2): hoe vaak haalt een promotor €300 of meer op een dag, en is dat bruto? Met deel 2 sturen ook
onbekenden dat bedrag door.

**Buiten deze ronde gezien:** wie via een gewone Facebook-post zonder onze codes komt, telt als `meta`, `paid`, alsof het een advertentie
was. Facebook zet voor zover ik weet achter elke link `fbclid`, en `AD_CLICKS` in `site/api/app.js` ziet dat als betaald. En met letters
op 200% wordt de hele pagina breder dan een telefoon (499 px op een scherm van 320), ook zonder de nieuwe regel.
