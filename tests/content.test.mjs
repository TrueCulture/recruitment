// Checks the texts themselves and the helpers the agent relies on when it compares local texts with the database.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { campaignPage, pathOf, regions, regionsOf, roles, settings, variantContent, variantKeys, variants } from '../content/vacatures.mjs';
import { DEFAULTS, SHARE, renderIndex, selfCheck } from '../site/lib/render.js';
import { checkPost, checkSettings, checkVariant } from '../scripts/check-content.mjs';
import { contentHash, pgJsonbText } from '../scripts/pgjson.mjs';
import { REPLY_CODE, SHARE_CODE, buildSite, handout, linksSql, nowCalled, publicLink, shortLinks } from '../scripts/content.mjs';
import { posts } from '../content/posts.mjs';
import { esc, teamPage } from '../scripts/teampagina.mjs';
import { pointsSql, weekMail } from '../scripts/weekmail.mjs';

test('every vacancy text passes the content rules', () => {
  for (const role of roles) for (const key of variantKeys) assert.deepEqual(checkVariant(variantContent(role, key)), [], `${role.slug} ${key}`);
});

const controlKey = variantKeys.find((key) => variants[key].control);
const blank = (content, place) => {
  const path = pathOf(place);
  const parent = path.slice(0, -1).reduce((node, part) => node[part], content);
  const value = parent[path.at(-1)];
  parent[path.at(-1)] = null;
  return value;
};

test('there is exactly one control, and every challenger differs from it only where its hypothesis says', () => {
  assert.equal(variantKeys.filter((key) => variants[key].control).length, 1);
  for (const role of roles) {
    for (const key of variantKeys.filter((k) => k !== controlKey)) {
      const places = Object.keys(variants[key].changes(role));
      assert.ok(places.length > 0, `${key} changes something`);
      assert.ok(variants[key].hypothesis, `${key} says what it expects and why`);
      const control = structuredClone(variantContent(role, controlKey));
      const challenger = structuredClone(variantContent(role, key));
      for (const place of places) assert.notDeepEqual(blank(challenger, place), blank(control, place), `${role.slug} ${key}: ${place} is the same as the control`);
      assert.deepEqual(challenger, control, `${role.slug} ${key} differs from the control outside ${places.join(', ')}`);
    }
  }
});

test('every post passes the content rules', async () => {
  const { posts } = await import('../content/posts.mjs');
  assert.ok(posts.length >= 10);
  assert.equal(new Set(posts.map((p) => p.code)).size, posts.length, 'every post has its own code');
  for (const post of posts) assert.deepEqual(checkPost(post), [], post.code);
});

test('the content rules catch what must never go out', () => {
  const base = variantContent(roles[0], controlKey);
  const withChange = (change) => {
    const copy = structuredClone(base);
    change(copy);
    return checkVariant(copy).join('\n');
  };
  assert.match(withChange((c) => (c.hero.intro = 'Verdien €450 per dag.')), /bedrag €450 staat niet op trueculture\.nl/);
  assert.match(withChange((c) => (c.closing.text = 'Je verdient €300+ per dag.')), /closing\.text: bij €300\+ hoort in dezelfde alinea dat wat je verdient van je resultaat afhangt/);
  assert.match(withChange((c) => (c.lead_contact = 'mail')), /onbekende grote knop "mail"/);
  assert.match(withChange((c) => (c.facts[2].value = 'Reiskosten vergoed')), /"reiskosten"/);
  assert.match(withChange((c) => (c.hero.h1 = 'Kom werken in {plaats}')), /onbekende invulplek \{plaats\}/);
  assert.match(withChange((c) => (c.hero.h1 = 'Een veel te lange kop die nooit op één telefoonscherm past')), /hero\.h1: \d+ tekens/);
  assert.match(withChange((c) => (c.sections = c.sections.filter((s) => s.type === 'faq'))), /lengte: \d+ woorden/);
  assert.match(withChange((c) => c.sections.push({ type: 'video', heading: 'x' })), /onbekend type "video"/);
  assert.match(withChange((c) => (c.facts = c.facts.slice(0, 2))), /kernpunt over verdienen ontbreekt/);

  const post = { code: 'li-x', channel: 'linkedin_page', kind: 'organic_post', content: { text: `${'Te lange opening '.repeat(10)}\n${'tekst '.repeat(80)}`, first_comment: 'Bekijk de vacatures', link_path: '/werk?utm_content=anders' } };
  const problems = checkPost(post).join('\n');
  assert.match(problems, /eerste regel is \d+ tekens/);
  assert.match(problems, /code van de post ontbreekt in utm_content/);
  const job = (content) => checkPost({ code: 'x', channel: 'indeed', kind: 'job_listing', content: { title: 'Promotor', location: 'Groningen', description: 'x'.repeat(1000), ...content } }).join('\n');
  assert.match(job({ title: 'Verdien €300+ per dag!' }), /alleen de functienaam/);
  // Indeed approved the company's own listing without a kind of product or an example of a place in it. Whoever places one of
  // these checks first that the team does not go from door to door more often there. Nothing is left open in the text.
  assert.match(job({}), /when_to_use: hier hoort te staan dat het team eerst nagaat of het vaker langs de deuren gaat/);
  assert.match(job({ description: `${'x'.repeat(1000)}\n\nOver True Culture Marketing\nEen marketingbureau.` }), /geen alinea "Over True Culture Marketing"/);
  assert.match(job({ description: `${'x'.repeat(1000)} Een baan in loondienst. Je werkt dus in loondienst.` }), /loondienst: staat 2 keer in de tekst/);
  assert.match(job({ description: `${'x'.repeat(1000)} [plaats]` }), /onbekende invulplek \[plaats\]/);
  // The company would rather not name the kind of product, on Indeed or anywhere else.
  assert.match(withChange((c) => (c.closing.text = 'Je helpt mensen aan een abonnement.')), /closing\.text: het soort product noemen we nergens/);
  assert.match(job({ description: `${'x'.repeat(1000)} Je vertelt over een abonnement.` }), /description: het soort product noemen we nergens/);
});

/** The page with one text of its own, in a place that has no further rules. */
const withText = (page, text) => ({ ...structuredClone(page), closing: { ...page.closing, text } });

test('words the company does not want candidates to see are refused, wherever a candidate can read them', () => {
  const base = variantContent(roles[0], controlKey);
  const refused = [
    'Kom werken bij ons salesbureau', 'Een baan in de sales', 'Je doet verkoopgesprekken', 'Je wordt verkoper', 'Als promotor deur-aan-deur',
    'Je gaat deur aan deur', 'Je voert gesprekken aan de deur', 'Je belt aan bij mensen', 'Aanbellen in een wijk', 'Je gaat huis-aan-huis',
    'Events en in-store', 'Instore promotie', 'Bij straatwerving sta je buiten', 'We werven klanten', 'Je werft donateurs',
    'Een face-to-face bureau', 'Een field marketingbureau', 'Verdien zonder plafond', 'Een bonus als je je targets haalt',
  ];
  const listed = ['Je werkt in woonwijken', 'In winkelstraten en op evenementen', 'Je staat op een beurs', 'Op stations en in winkelcentra', 'Je werkt op events', 'Je staat in winkelcentra', 'Je werkt op locatie, bijvoorbeeld in een winkelcentrum.'];
  for (const text of [...refused, ...listed]) {
    assert.match(checkVariant(withText(base, text)).join('\n'), /closing\.text: woordkeuze/, text);
    assert.match(checkSettings({ ...settings, 'site.index': { ...settings['site.index'], apply_text: text } }).join('\n'), /woordkeuze/, `overview: ${text}`);
  }
  // Neutral words for the same work are fine: the page must still say what the work is.
  for (const text of ['We bellen je binnen 24 uur.', 'Je gaat met mensen in gesprek op verschillende locaties in Noord-Nederland.', 'Je helpt mensen om klant te worden.', 'We werken samen aan je groei.', 'Deze prestatie telt.', 'Je werkt op verschillende locaties.', 'Verkopen kun je leren.']) {
    assert.deepEqual(checkVariant(withText(base, text)), [], text);
  }
  // The code of a post is in its link, so a candidate sees that too. Notes for the team may use any word.
  const post = posts.find((p) => p.kind === 'organic_post');
  assert.match(checkPost({ ...post, code: 'li-post-deur-aan-deur' }).join('\n'), /code: woordkeuze/);
  assert.deepEqual(checkPost({ ...post, content: { ...post.content, posting_notes: 'Vraagt iemand of het deur-aan-deur is, zeg dan eerlijk dat het een keer kan voorkomen.' } }), []);
});

test('every text is written from liking the work: nobody reads that people say no, or that he can still back out', () => {
  const base = variantContent(roles[0], controlKey);
  const refused = [
    'Niet iedereen zegt ja.', 'Een nee hoort erbij.', 'Ook op een dag waarop niemand ja zegt.', 'Mensen zeggen ook wel eens nee.', 'Je hoort vaak nee.',
    'Je zit nog nergens aan vast.', 'Je zit dan nergens aan vast.', 'Geheel zonder verplichtingen.', 'Promotor (m/v/x)', 'Dat is geen vast bedrag.', 'Mensen eerlijk informeren', 'We rekenen uit wat realistisch is.', 'En natuurlijk een lekker drankje!',
  ];
  for (const text of refused) {
    assert.match(checkVariant(withText(base, text)).join('\n'), /closing\.text: toon/, text);
    assert.match(checkSettings({ ...settings, 'site.index': { ...settings['site.index'], apply_text: text } }).join('\n'), /toon/, `overview: ${text}`);
  }
  for (const text of ['Ook als ze eerst twijfelen, overtuig je ze met je verhaal.', 'Je krijgt een vast uurloon, ook op een dag waarop je niks verkoopt.', 'Iedereen is welkom: vrouw, man of x.', 'We sluiten de dag af met een lekkere borrel!']) {
    assert.deepEqual(checkVariant(withText(base, text)), [], text);
  }
  // The guides for the team are read aloud to candidates, and no rule in the script reaches those.
  for (const file of ['belscript', 'kennismaking']) {
    const guide = readFileSync(new URL(`../content/${file}.md`, import.meta.url), 'utf8');
    assert.doesNotMatch(guide, /nergens aan vast|hoort erbij|niet iedereen zegt ja|niemand ja zegt|realistisch|\(m\/v\/x\)/i, file);
  }
});

test('pay is told in full: the fixed wage always, commission never on its own, and no amount per hour', () => {
  const base = variantContent(roles[0], controlKey);
  const refused = [
    ['Je krijgt provisie.', /provisie/], ['Je verdient per resultaat.', /per resultaat/], ['Je verdient 14,71 per uur.', /per uur/], ['Een uurloon van 15 euro per uur', /per uur/],
    ['€300+ per dag is mogelijk.', /afhangt/], ['Wat je verdient, hangt af van je resultaat: soms €320.', /4 klanten op een dag/], ['Bij 4 klanten op een dag zit je op €320.', /afhangt/],
    // Being employed is said once, in the list of what you get; the first thing to read is the fixed wage itself.
    ['Je bent in loondienst en krijgt een vast uurloon.', /schrijf "je krijgt een vast uurloon"/],
    // The amount and what it is built from belong together, not a list or a paragraph apart.
    ['Je kunt €300+ per dag verdienen. Hoeveel het wordt, hangt af van je resultaat.', /in dezelfde alinea het vaste uurloon/],
    // The wage depends on age, and it is part of the €320: a sixteen-year-old may not read that amount as his own.
    ['Vast uurloon plus provisie. Wat je verdient, hangt af van je resultaat. Bijvoorbeeld: bij 4 klanten op een dag zit je op €320.', /per leeftijd kan verschillen/],
    // The wage is part of the €320. The company tells that in the conversation, so no page or post adds the two up.
    ['Met je vaste uurloon en provisie samen kun je op een dag €300+ verdienen. Hoeveel het wordt, hangt af van je resultaat: bij 4 klanten op een dag is het €320.', /zegt dat het uurloon erin zit/],
    ['Je krijgt een vast uurloon, en provisie. Samen is dat €320: het hangt af van je resultaat, bij 4 klanten op een dag.', /zegt dat het uurloon erin zit/],
    ['Je krijgt een vast uurloon, met provisie erbovenop.\n\nEen gezellig team.\n\nZo verdien je €300+ op een dag. Het hangt af van je resultaat.', /in dezelfde alinea de provisie/],
    ['Wat je verdient, hangt af van je resultaat: €1.600 per week.', /bedrag €1\.600/], ['Je leeftijd bepaalt of je kunt solliciteren.', /leeftijd/], ['Een gegarandeerd inkomen', /gegarandeerd/],
    // Whether the wage is paid during the training is not known, so no text may promise it.
    ['Je vaste uurloon krijg je altijd.', /tijdens de training/], ['Je vaste uurloon krijg je ook tijdens de training.', /tijdens de training/], ['Tijdens je training word je betaald.', /tijdens de training/],
  ];
  for (const [text, why] of refused) assert.match(checkVariant(withText(base, text)).join('\n'), why, text);
  for (const text of ['Een vast uurloon, met provisie erbovenop.', 'Met een vast uurloon plus provisie kun je op een dag €300+ verdienen. Hoeveel het wordt, hangt af van je resultaat.', 'Vast uurloon plus provisie. Wat je verdient, hangt af van je resultaat. Bijvoorbeeld: bij 4 klanten op een dag zit je op €320. Dat kan per leeftijd verschillen.', 'Je uurloon hangt af van je leeftijd.', 'Een bonus als je je doel haalt.']) {
    assert.deepEqual(checkVariant(withText(base, text)), [], text);
  }
  const page = structuredClone(base);
  page.sections.find((s) => s.style === 'box').body = ['Wat je verdient, hangt af van je resultaat. In het eerste gesprek vertellen we je meer.'];
  assert.match(checkVariant(page).join('\n'), /sections: bij wat je verdient hoort het vaste uurloon/, 'the block about pay always names the fixed wage');
});

test('a headline with the amount is explained in the first two sentences under it: fixed wage, commission, your result', () => {
  const base = variantContent(roles[0], controlKey);
  assert.match(base.hero.h1, /^€300\+ per dag/, 'the headline the company chose');
  assert.match(settings['site.index'].h1, /^€300\+ per dag/);
  for (const key of variantKeys) assert.equal(variantContent(roles[0], key).hero.h1, base.hero.h1, `variant ${key} has the same headline`);
  for (const [intro, missing] of [
    ['Met je team ga je op pad.', /het vaste uurloon/],
    ['Je krijgt een vast uurloon. Wat je verdient, hangt af van je resultaat.', /noemen provisie/],
    ['Je krijgt een vast uurloon, met provisie erbovenop. Met je team ga je op pad. Wat je verdient, hangt af van je resultaat.', /van je resultaat afhangt/],
  ]) {
    assert.match(checkVariant({ ...base, hero: { ...base.hero, intro } }).join('\n'), missing, intro);
    assert.match(checkSettings({ ...settings, 'site.index': { ...settings['site.index'], intro } }).join('\n'), missing, `overview: ${intro}`);
  }
  // The same on the image of a post and in its opening lines.
  const post = posts.find((p) => p.content.visual?.headline.includes('€300+'));
  assert.ok(post, 'there is a post with the amount on the image');
  assert.deepEqual(checkPost(post), []);
  assert.match(checkPost({ ...post, content: { ...post.content, visual: { ...post.content.visual, sub: 'Met je team op pad' } } }).join('\n'), /visual\.sub/);
  assert.match(checkPost({ ...post, content: { ...post.content, text: post.content.text.replace(/\nVast uurloon[^\n]+/, '') } }).join('\n'), /text: de kop noemt een bedrag/);
});

test('someone who asks straight out gets a straight answer', () => {
  const post = posts.find((p) => p.code === REPLY_CODE);
  const { answers } = post.content;
  assert.match(answers['Is dit verkoop?'], /^Ja\. .+klant te worden/);
  // Going from door to door can happen now and then (the company, 27 December 2026): neither denied nor presented as the job.
  assert.match(answers['Is dit deur-aan-deur?'], /^Meestal niet\. .+Het kan een keer voorkomen dat we langs de deuren gaan\./);
  assert.match(answers['Is dit deur-aan-deur?'], /\[Gaat het team nu vaker langs de deuren\? Zeg dat dan/);
  // Who asks where the work is, hears what kind of places: the page says so little about them because it can be asked.
  for (const place of [/Groningen, Friesland en Drenthe/, /winkelcentrum/, /op straat/, /event/, /\[Gaat het team in die regio nu ook langs de deuren\? Zeg dat er dan bij/]) assert.match(answers['Waar werk ik?'], place);
  // Who asks what it pays, is told how to find out the wage right away.
  assert.match(answers['Wat verdien ik?'], /uurloon hangt af van je leeftijd: hoe oud ben je\?/);
  // The company tells who asks that the fixed wage is part of the amount in the vacancy (27 December 2026).
  assert.match(answers['Zit mijn uurloon in die €320?'], /^Ja\. .+vaste uurloon over die dag en je provisie bij elkaar.+hangt af van je resultaat/);
  // How often someone earns the amount of the headline is left open, and that is said instead of a figure.
  assert.match(answers['Hoe vaak haal je €300+?'], /verschilt per persoon.+moet je het nog leren.+beloven kan ik het je niet/);
  assert.doesNotMatch(answers['Hoe vaak haal je €300+?'].replace('€300+', ''), /\d/);
  // Only those answers may use the plain words; in any other text for a candidate they are refused.
  const other = { ...post, content: { ...post.content, answers: { ...answers, 'Wat doe ik precies?': 'Je werkt deur-aan-deur.' } } };
  assert.match(checkPost(other).join('\n'), /answers\.Wat doe ik precies\?: woordkeuze/);
  // The page says where that answer can be had before anything is signed.
  const questions = variantContent(roles[0], controlKey).sections.find((s) => s.type === 'faq').items;
  assert.match(questions.find((f) => f.q === 'Waar ga ik werken?').a, /wat voor plekken[^.]*vertellen we je in het eerste gesprek/);
});

test('every fixed answer fits in the message it is sent with', () => {
  const { text, answers } = posts.find((p) => p.code === REPLY_CODE).content;
  // The site prepares a message without a question in it: there is an answer to that one too.
  assert.match(settings['site.apply'].whatsapp_text, /wil graag meer weten/);
  assert.ok(answers['Ik wil graag meer weten']);
  for (const [question, answer] of Object.entries(answers)) {
    const sent = text.replace(/\[antwoord op de vraag[^\]]*\]/, answer.replace(/\s*\[[^\]]*\]/g, ''));
    const sentences = sent.split(/(?<=[.!?])\s+/).map((line) => line.trim()).filter(Boolean);
    assert.deepEqual(sentences.filter((line, i) => sentences.indexOf(line) !== i), [], `${question}: a sentence is sent twice`);
  }
});

test('an age, a time or an application has a message of its own, and nobody under 16 gets an appointment or an amount', () => {
  const c = posts.find((p) => p.code === REPLY_CODE).content;
  const messages = Object.keys(c).filter((field) => field.startsWith('bericht_'));
  assert.equal(messages.length, 6);
  for (const field of messages) {
    assert.ok(c[`when_to_use_${field}`], `${field}: when to use it`);
    // Who has already answered leaves his name out: then the sentence still has to be right.
    assert.doesNotMatch(c[field].replace('[naam] van True Culture hier. ', ''), /True Culture|\[naam\]/, field);
    assert.doesNotMatch(c[field], /€|\d+ euro/, `${field}: an amount stands only in the list of the company`);
    // Every message with a call or an application in it says what to do when someone is under 16.
    assert.match(`${c[`when_to_use_${field}`]} ${c[`let_op_${field}`]}`, /16|die tijd|ongewenste mail/, field);
  }
  assert.match(c.when_to_use_bericht_na_een_leeftijd, /van 16 jaar of ouder/);
  assert.match(c.let_op_bericht_na_een_leeftijd, /jonger dan 16\? Noem dan geen bedrag/);
  assert.match(c.answers['Ik ben jonger dan 16'], /vanaf 16 jaar.+\[.*Noem geen uurloon, maak geen afspraak en bewaar niets/);
  assert.doesNotMatch(c.answers['Ik ben jonger dan 16'], /€|bel(len)? (ik|je)|solliciteren/);
  // At 16 or 17 the law limits the hours: the candidate hears that right away, and the colleague looks it up before calling.
  assert.match(c.zin_bij_16_of_17, /Tot je 18 bent, gelden er extra regels/);
  assert.match(c.let_op_bericht_na_een_leeftijd, /16 of 17\? Zet dan de extra zin onder het uurloon, en zoek voor je belt uit/);
  const guide = readFileSync(new URL('../content/belscript.md', import.meta.url), 'utf8');
  for (const rule of [/16/, /17/, /12 uur/, /4,5|vierenhalf/]) assert.match(guide, rule, 'the call guide has the rules for 16 and 17');
  // No message or answer still works with the old limit.
  for (const { code, content } of posts) assert.doesNotMatch(JSON.stringify(content), /jonger dan 18|onder de 18/, code);
});

test('after the meeting everyone hears something, and nothing private goes through WhatsApp', () => {
  const text = (code) => posts.find((p) => p.code === code).content;
  const guide = readFileSync(new URL('../content/kennismaking.md', import.meta.url), 'utf8');
  for (const code of ['wa-niet-gekomen-1', 'wa-welkom-1', 'wa-eerste-dag-1', 'wa-afwijzing-1']) assert.ok(guide.includes(`\`${code}\``), `the guide says when to send ${code}`);
  // The training has a place and a length of its own: those of the meeting may never end up in it.
  for (const code of ['wa-welkom-1', 'wa-eerste-dag-1']) assert.doesNotMatch(text(code).text, /\[adres\]|\[duur\]/, code);
  // An identity document is looked at, never sent.
  assert.match(text('wa-welkom-1').posting_notes, /Vraag nooit om een foto ervan via WhatsApp/);
  assert.match(guide, /Laat nooit een foto ervan appen/);
  for (const { code, content } of posts) assert.doesNotMatch(content.text ?? '', /(stuur|app)[^.]*(paspoort|id-kaart|burgerservicenummer|rekeningnummer)/i, code);
  // The same term as in the privacy statement, and a reason that is about the work.
  assert.match(text('wa-afwijzing-1').text, /uiterlijk over vier weken/);
  assert.match(text('wa-afwijzing-1').text, /omdat \[reden die met het werk te maken heeft\]/);
});

test('softer words do not hide what the work is', () => {
  // A reader of the page, a post or a listing knows afterwards where the work is, what it is and how it pays, that there are
  // days without a sale, and that he hears about the other kinds of places when he asks or in the first conversation
  // (content/feiten.md, "Woordkeuze").
  const facts = [
    [/verschillende locaties|op locatie/i, 'on location'],
    [/spreek(t)? (je |op verschillende locaties )?mensen aan|mensen aan(spreken| te spreken)/i, 'you walk up to people yourself'],
    [/klant te worden|klant worden/, 'helping people become a customer'],
    [/vaste? uurloon/i, 'the fixed wage'],
    [/provisie[^.!?]*erbovenop|(er|daar)bovenop[^.!?]*provisie|uurloon plus provisie/i, 'the commission on top'],
    [/(hangt|afhangt)( af)? van je resultaat/i, 'what you earn depends on your result'],
  ];
  const whole = [[/niks verkoopt/i, 'there are days without a sale'], [/wat voor plekken/i, 'what kind of places: in the first conversation']];
  const page = (role, key) => JSON.stringify({ ...variantContent(role, key), seo: null, card: null });
  const text = (p) => p.content.text ?? p.content.description ?? p.content.about;
  const long = [
    ...roles.flatMap((role) => variantKeys.map((key) => [`${role.slug} ${key}`, page(role, key)])),
    ...posts.filter((p) => p.kind === 'job_listing').map((p) => [p.code, text(p)]),
  ];
  const short = posts.filter((p) => (p.kind === 'organic_post' && [undefined, 'group'].includes(p.content.type)) || p.kind === 'profile' || p.code.startsWith('li-bericht')).map((p) => [p.code, text(p)]);
  assert.ok(long.length >= 5 && short.length >= 5);
  for (const [name, read] of [...long, ...short]) for (const [pattern, what] of [...facts, ...whole]) assert.match(read, pattern, `${name}: ${what}`);
  // A colleague's status and a poster are short: what is told later is on the page they lead to.
  for (const { code, content } of posts.filter((p) => p.content.type === 'status')) for (const [pattern, what] of facts) assert.match(JSON.stringify([content.text, content.visual]), pattern, `${code}: ${what}`);
  // A poster is what is printed on it.
  const posters = posts.filter((p) => p.content.type === 'poster');
  assert.ok(posters.length);
  for (const { code, content } of posters) for (const [pattern, what] of facts) assert.match(JSON.stringify(content.visual), pattern, `${code}: ${what}`);
});

test('every vacancy says that everyone is welcome', () => {
  const welcome = /iedereen is welkom: vrouw, man of x/gi;
  for (const role of roles) for (const key of variantKeys) assert.equal(JSON.stringify(variantContent(role, key)).match(welcome)?.length, 1, `variant ${key}: once`);
  // The overview has an application button of its own: who applies there may never have seen a vacancy page.
  assert.equal(JSON.stringify(settings['site.index']).match(welcome)?.length, 1, 'overview: once');
  const site = buildSite();
  const controlByRole = Object.fromEntries(site.variants.filter((v) => v.is_control).map((v) => [v.role_slug, v]));
  const overview = renderIndex({ site, origin: 'https://werk.trueculture.nl', controlByRole, attribution: {}, track: false, nonce: 'test' });
  assert.match(overview, /vrouw, man of&nbsp;x\./, 'a lone "x." on a line looks like a mistake');
  for (const post of posts.filter((p) => ['organic_post', 'job_listing', 'profile'].includes(p.kind) && p.content.type !== 'status')) {
    assert.equal(JSON.stringify(post.content).match(welcome)?.length, 1, `${post.code}: once`);
  }
});

test('every link in a post or message leads to a page that exists', () => {
  const pages = new Set(roles.flatMap((role) => regionsOf(role).map((region) => `${role.landing_prefix}-${region.slug}`)));
  assert.ok(pages.has(campaignPage));
  for (const post of posts) {
    for (const link of [post.content.link_path, ...Object.values(post.content.links ?? {})].filter(Boolean)) {
      assert.ok(pages.has(/^\/werk\/([a-z-]+)\?/.exec(link)?.[1]), `${post.code}: ${link}`);
    }
    if (post.landing_slug) assert.ok(pages.has(post.landing_slug), `${post.code}: ${post.landing_slug}`);
  }
  for (const target of Object.values(settings['site.redirects'])) assert.ok(pages.has(target), `redirect to ${target}`);
});

test('the local content hash equals the one the database computes', () => {
  // Value and hash verified against md5(content::text) in the database on 2026-12-26.
  const value = { b: 1, aa: [1, 'é\n"q"', { z: true, y: null }], a: null, 'Zo ga je': 'Promotor · {stad} €300+ – “x”', n: 1.5, t: 'tab\there' };
  assert.equal(pgJsonbText(value), '{"a": null, "b": 1, "n": 1.5, "t": "tab\\there", "aa": [1, "é\\n\\"q\\"", {"y": null, "z": true}], "Zo ga je": "Promotor · {stad} €300+ – “x”"}');
  assert.equal(contentHash(value), '2d89bfad9615cdf333c79c22f1e58264');
});

test('the texts the site falls back on when a setting is missing are the current ones', () => {
  // If the database ever misses a setting, the site must not show an older text (such as towns that are not confirmed).
  assert.deepEqual(DEFAULTS, { company: settings['site.company'], apply: { ...settings['site.apply'], url: DEFAULTS.apply.url }, index: settings['site.index'] });
});

test('every link the team gets is a short address that the site knows', () => {
  const links = shortLinks();
  for (const post of posts) {
    for (const path of new Set([post.content.link_path, ...Object.values(post.content.links ?? {})].filter(Boolean))) {
      const address = new URL(publicLink(path));
      assert.equal(address.search, '', `${post.code}: ${address}`);
      assert.ok(address.href.length <= 60, `${post.code}: ${address} is long`);
      assert.equal(links[address.pathname.slice(1)], path, post.code);
    }
  }
  assert.doesNotMatch(handout(posts.map((p) => p.code)), /utm_/, 'no campaign codes in what the team copies');
  for (const region of regions) assert.match(links[region.slug], new RegExp(`-${region.slug}$`), 'a region has an address of its own');
  assert.deepEqual(selfCheck({ site: buildSite(), origin: 'https://werk.trueculture.nl' }).problems, []);
});

test('a new post does not switch on the line with which a visitor forwards the vacancy', () => {
  // The line stands on the page as soon as its address is in the database, so that address only goes along when asked for.
  assert.doesNotMatch(linksSql(), /"deel-/);
  for (const region of regions) {
    const path = `/werk/${roles[0].landing_prefix}-${region.slug}?utm_source=whatsapp&utm_medium=doorgestuurd&utm_content=deelknop`;
    assert.equal(shortLinks()[`deel-${region.slug}`], path);
    assert.ok(linksSql({ share: true }).includes(`"deel-${region.slug}":"${path}"`));
  }
});

test('what the team copies from the handout can be sent as it is', () => {
  const text = handout(posts.map((p) => p.code));
  const blocks = [...text.matchAll(/```text\n([\s\S]*?)\n```/g)].map((m) => m[1]);
  assert.ok(blocks.length > 25, 'every text and link sits in a block of its own');
  // An address is never typed by hand: every link is complete, inside a block and outside it.
  for (const [link] of text.matchAll(/\S*\/werk\/\S+/g)) assert.match(link, /^https:\/\/[a-z.-]+\/werk\//, `a link without the address of the site: ${link}`);
  // An instruction for the colleague ("[Zeg erbij ...]") stays outside the answer that is copied.
  const answers = text.slice(text.indexOf('### Vaste antwoorden'), text.indexOf('### Links, klaar om te kopiëren'));
  for (const [, b] of answers.matchAll(/```text\n([\s\S]*?)\n```/g)) assert.doesNotMatch(b, /[\[\]]/, `an answer with square brackets in it: ${b.slice(0, 80)}`);
  assert.match(answers, /Let op: Staat de leeftijd al in het appje, of krijg je hem als antwoord\? Gebruik dan het bericht na een leeftijd\./);
  // The first answer is cut where the fixed answer goes, so nobody has to edit a message on a telephone.
  const reply = handout([REPLY_CODE]);
  assert.match(reply, /Begin van je bericht\n```text\nHoi! \[naam\] van True Culture hier\. Leuk dat je appt!\n```/);
  assert.match(reply, /Plak hieronder het vaste antwoord[^\n]+\n\nSlot van je bericht\n```text\nZal ik je even bellen\?/);
  assert.doesNotMatch(reply, /zie de vaste antwoorden\]/);
  // What the team checks first stands above the text of a listing, not under it.
  const listing = handout(['indeed-promotor-friesland-3']);
  assert.ok(listing.indexOf('Eerst regelen, voordat je iets plaatst') > 0 && listing.indexOf('Eerst regelen, voordat je iets plaatst') < listing.indexOf('\nTitel\n'));
  // Nobody makes up a text for a question he cannot answer yet.
  assert.match(answers, /\*\*Een andere vraag\*\*\n```text\nGoede vraag, dat vraag ik even na\. Ik laat het je vandaag weten\.\n```\nLet op: Weet je het antwoord zeker/);
  // The headline of an image runs over two lines, but is read out as one sentence.
  const { headline, accent } = posts.find((p) => p.kind === 'organic_post' && !p.content.type).content.visual;
  assert.ok(text.includes(`\`\`\`text\n${headline} ${accent}`), 'the description of an image starts with its headline');
  // Nothing a colleague needs is left out, and the names of the fields are not in it.
  for (const { code, content } of posts) {
    const part = handout([code]);
    for (const [field, value] of Object.entries(content)) {
      if (typeof value !== 'string' || ['type', 'link_path'].includes(field) || content.type === 'poster') continue;
      const start = value.split(/\[|\n/)[0].trim() || value;
      // An approved text may name an older version of the fixed answers: the handout names the current one.
      assert.ok(part.includes(nowCalled(start)), `${code}: ${field} is not in the handout`);
    }
    assert.doesNotMatch(part, /\b(pay_field|apply_method|posting_notes|job_type|when_to_use|let_op|bericht_\w+|link_path|solliciteren_via_linkedin)/, `${code}: the name of a field`);
  }
  assert.throws(() => handout(['bestaat-niet']), /Onbekende post/);
});

test('an approved text that names an older version of the fixed answers leads to the current one', () => {
  assert.equal(nowCalled('De vaste antwoorden staan in wa-antwoord-1.'), `De vaste antwoorden staan in ${REPLY_CODE}.`);
  // An address that was sent earlier stays what it is.
  assert.equal(nowCalled('https://werk.trueculture.nl/wa-antwoord-1-groningen'), 'https://werk.trueculture.nl/wa-antwoord-1-groningen');
  assert.equal(nowCalled('Gebruik wa-doorsturen-1.'), `Gebruik ${SHARE_CODE}.`);
  assert.equal(nowCalled('/werk?utm_content=wa-doorsturen-1'), '/werk?utm_content=wa-doorsturen-1');
});

test('the page for the team shows the approved texts and nothing else', () => {
  const codes = posts.filter((p) => p.code !== REPLY_CODE).map((p) => p.code);
  const html = teamPage([REPLY_CODE, ...codes], '2026-12-27');
  const data = JSON.parse(html.match(/<script type="application\/json" id="data">(.*?)<\/script>/s)[1]);
  assert.equal(data.items.length, codes.length);
  for (const item of data.items) {
    const c = posts.find((p) => p.code === item.code).content;
    assert.notEqual(item.title, item.code, `${item.code} has a name a colleague understands`);
    for (const { label, text } of item.copies) {
      assert.doesNotMatch(text, /\[link\]/, `${item.code} ${label}: the address is filled in`);
      assert.doesNotMatch(text, /https:\/\/werk\.trueculture\.nl\/werk\//, `${item.code} ${label}: the short address`);
    }
    // Leaving out the address, what is copied is word for word what was approved.
    const main = item.copies.find((x) => ['Bericht', 'Tekst van de post', 'Tekst erbij', 'Tekst van de vacature'].includes(x.label));
    if (main) assert.equal(main.text, (c.text ?? c.description).replace('[link]', c.link_path ? publicLink(c.link_path) : '[link]'));
  }
  // The same message with another opening: only the first paragraph differs.
  const message = data.items.find((x) => x.code === 'li-bericht-4').copies;
  assert.equal(message.length, 2);
  assert.notEqual(message[0].text.split('\n\n')[0], message[1].text.split('\n\n')[0]);
  assert.deepEqual(message[0].text.split('\n\n').slice(1), message[1].text.split('\n\n').slice(1));
  // The first reply: opening, answer and closing together are the approved message.
  const reply = posts.find((p) => p.code === REPLY_CODE).content;
  assert.equal([data.reply.begin, '[antwoord op de vraag: zie de vaste antwoorden]', data.reply.end].join('\n\n'), reply.text);
  assert.equal(data.reply.answers.length, Object.keys(reply.answers).length);
  // Every message the call guide mentions is a link on the page, by its name.
  const guide = data.guide.map((g) => g.html).join('');
  assert.doesNotMatch(guide, /`|klaar-om-te-plaatsen/);
  for (const [, code] of guide.matchAll(/href="#([^"]+)"/g)) assert.ok(code === 'reken' || codes.includes(code), code);
  assert.match(guide, /href="#reken"/, 'the step about the wage opens the calculator');
  // The remarks were written for the printed list; what the page does differently is said in the words of the page.
  const remarks = data.items.map((x) => [x.when, x.notes, ...x.facts.map(([, v]) => v)].join(' ')).join(' ');
  assert.doesNotMatch(remarks, /andere openingszin|andere alinea hieronder|tweede haken/);
  // The agent counts applications on a job board from the mails it sends, so whoever places a vacancy has to turn those on.
  for (const post of posts.filter((p) => p.kind === 'job_listing')) {
    assert.match(data.items.find((x) => x.code === post.code).facts.at(-1)[1], /info@trueculture\.nl/, post.code);
    assert.match(handout([post.code]), /bij de meldingen info@trueculture\.nl in|vul dan info@trueculture\.nl in/, post.code);
  }
  // For someone under 16 there is one answer, and it is the only one that leaves out the closing.
  assert.deepEqual(data.reply.answers.filter((a) => a.alone).map((a) => a.question), ['Ik ben jonger dan 16']);
  assert.equal(data.reply.teen, reply.zin_bij_16_of_17);
});

test('the image of a shared link says what the page behind it says', () => {
  // The overview uses the same image, so its headline and intro count too.
  const heroes = [['overview', settings['site.index']], ...roles.flatMap((role) => variantKeys.map((key) => [key, variantContent(role, key).hero]))];
  for (const [name, { h1, intro }] of heroes) {
    assert.equal(h1.replaceAll('*', ''), `${SHARE.headline} ${SHARE.accent}`, `${name}: the headline`);
    for (const part of SHARE.sub.split(/(?<=\.) /)) assert.ok(intro.toLowerCase().includes(part.toLowerCase()), `${name}: ${part}`);
  }
});

test('the words under a shared link say what the work is, and follow the content rules', () => {
  assert.match(SHARE.about, /spreekt mensen aan.*klant te worden\. Vast uurloon plus provisie/);
  // WhatsApp shows two or three lines: what you do comes first.
  assert.ok(SHARE.about.indexOf('klant te worden') < 80, 'what you do stands in the first two lines');
  assert.ok(SHARE.about.length <= 160);
  // The page only lends its rules here; how long the page itself is does not matter for this sentence.
  assert.deepEqual(checkVariant(withText(variantContent(roles[0], controlKey), SHARE.about)).filter((problem) => !problem.startsWith('lengte:')), []);
});

const WEEK = { week: 1, team: 'https://voorbeeld.nl/team', stand: 'Vorige week bekeken 40 mensen de vacature.', zelf: 'Ik test een kortere pagina.' };
const readable = (html) => html.replace(/<br>|<\/(p|li|h2|h3)>/g, '\n').replace(/<li[^>]*>/g, '- ').replace(/<[^>]+>/g, '');

test('the weekly mail starts with what the company has to do, and says it when there is nothing', () => {
  const ask = (n) => Array.from({ length: n }, (_, i) => ({ vraag: `Vraag ${i + 1}?`, bij_ja: `Doe ${i + 1}` }));
  const quiet = weekMail(WEEK);
  assert.equal(quiet.subject, 'Recruitment week 1: niets nodig');
  assert.match(quiet.html, /Ik heb deze week niets van jullie nodig/);
  assert.doesNotMatch(quiet.html, /<ol|De teksten van deze week|undefined|null/);
  const one = weekMail({ ...WEEK, nodig: ask(1) });
  assert.equal(one.subject, 'Recruitment week 1: 1 punt voor jullie');
  const { subject, html } = weekMail({ ...WEEK, nodig: ask(2), teksten: ['li-post-13-start@2027-01-07'] });
  assert.equal(subject, 'Recruitment week 1: 2 punten voor jullie');
  assert.match(html, /<ol[^>]*><li[^>]*>Vraag 1\?<\/li><li[^>]*>Vraag 2\?<\/li><\/ol>/);
  // No answer is not a yes, and only the company's own mailbox counts (see the run-book).
  assert.match(html, /met het nummer en ja, nee of gedaan.+Lukt iets niet\? Schrijf dan waar je vastloopt\. Krijg ik geen antwoord, dan doe ik er niets mee/);
  // Who switches between the mail and two websites finds the next step on a line of its own.
  assert.match(weekMail({ ...WEEK, nodig: [{ vraag: 'Stap 1.\nStap 2.', bij_ja: 'Doe 1' }] }).html, /<li[^>]*>Stap 1\.<br>Stap 2\.<\/li>/);
  // Said once, with the points or else with the numbers: never twice, never not at all.
  for (const mail of [html, quiet.html]) assert.equal(mail.split('Antwoord vanuit info@trueculture.nl: wat van een ander adres komt, voer ik niet uit').length, 2);
  // What the company has to read fits on one or two screens of a telephone; the texts to copy stand below it.
  const top = readable(html.slice(0, html.indexOf('De teksten van deze week')));
  assert.ok(top.split(/\s+/).length < 200, `${top.split(/\s+/).length} woorden`);
  assert.match(top, /Hoeveel mensen appten of belden er, en hoeveel mensen namen jullie in totaal aan\? Een schatting is genoeg, bijvoorbeeld &quot;5 appten of belden, 1 aangenomen&quot;/);
  // "Antwoord met het nummer" and "geen nummers" would be the opposite of each other.
  assert.match(top, /Zet er geen namen of telefoonnummers in/);
  assert.doesNotMatch(weekMail({ ...WEEK, getallen: false }).html, /Twee getallen/);
  // What the agent does with a yes is for the agent: it is remembered with the point, not mailed.
  assert.doesNotMatch(html, /Doe 1/);
  assert.match(pointsSql({ week: 1, nodig: ask(1) }), /'agent\.nodig', \$nodig\$\{"week":1,"punten":\[\{"nr":1,"vraag":"Vraag 1\?","bij_ja":"Doe 1","antwoord":null\}\]\}\$nodig\$::jsonb\).+settings\.value \|\| excluded\.value/);
  assert.throws(() => weekMail({ ...WEEK, nodig: ask(4) }), /Hooguit 3 punten/);
  assert.throws(() => weekMail({ ...WEEK, nodig: [{ vraag: 'Mag het?' }] }), /bij_ja/);
  assert.throws(() => weekMail({ ...WEEK, stand: '' }), /"stand" ontbreekt/);
  assert.throws(() => weekMail({ ...WEEK, zelf: 'a'.repeat(500) }), /te lang/);
  // Every part may fit while the whole does not: a mail of a minute has at most 280 words above the texts.
  const wordy = 'Vier woorden per zin. '.repeat(19).trim();
  assert.throws(() => weekMail({ ...WEEK, stand: wordy, zelf: wordy, nodig: ask(3).map((point) => ({ ...point, vraag: wordy })) }), /De mail is te lang \(\d{3} woorden, hooguit 280\): schrap/);
  assert.throws(() => weekMail({ ...WEEK, week: undefined }), /weeknummer/);
});

test('the weekly mail holds the texts of the week in full, in the order of the week', () => {
  const { html } = weekMail({ ...WEEK, teksten: ['li-post-13-start@2027-01-07', 'li-profiel-4@2027-01-04', 'li-job-promotor-groningen-3@2027-01-05'] });
  const lines = new Set(readable(html).split('\n').map((l) => l.replace(/^- /, '').trim()));
  const content = (code) => posts.find((p) => p.code === code).content;
  for (const text of [content('li-post-13-start').text, content('li-profiel-4').about, content('li-job-promotor-groningen-3').description]) {
    for (const line of text.split('\n').filter(Boolean)) assert.ok(lines.has(esc(line.replace(/^- /, '')).trim()), line);
  }
  assert.doesNotMatch(html, /\[link\]|undefined|null/);
  assert.ok(html.includes(`href="${publicLink(content('li-post-13-start').link_path)}"`));
  // One long address without a place to break makes the whole mail wider than a telephone, and every letter smaller.
  for (const [link] of html.matchAll(/<a href="[^"]+"[^>]*>https?:[^<]{40,}/g)) assert.match(link, /word-break:break-all/);
  // The same vacancy with another paragraph stays on the team page, and the mail says where it is.
  assert.equal(html.split('Wanneer je werkt<br>').length, 2);
  assert.match(html, /laatste tekst bij deze vacature op de teampagina/);
  const order = ['Maandag 4 januari', 'Dinsdag 5 januari', 'Donderdag 7 januari'].map((day) => html.indexOf(`>${day}`));
  assert.ok(order.every((at, n) => at > (order[n - 1] ?? 0)), String(order));
  // The fixed answers are too many for a mail: it says that they changed, not a heading with nothing under it.
  assert.match(weekMail({ ...WEEK, teksten: [`${REPLY_CODE}@2027-01-11`] }).html, /Vaste antwoorden voor WhatsApp<\/h3>\n<p>Deze zijn vernieuwd/);
  // A message to a candidate has no day of its own: "Dinsdag 29 december: Ja: de eerste training" reads as an appointment.
  const message = weekMail({ ...WEEK, teksten: ['wa-welkom-1@2026-12-29', 'li-post-13-start@2026-12-31'] }).html;
  assert.doesNotMatch(message, /29 december/);
  assert.match(message, /<h3[^>]*>Donderdag 31 december: /);
  assert.match(message, /<h3[^>]*>Ja: de eerste training<\/h3>\n<p><i>Nadat je hebt gebeld/);
  // Whatever a colleague puts online has a day, also a status with another subject. What goes to one candidate says where the remarks are.
  for (const { code } of posts.filter((p) => /^wa-(status|bijbaan|werkdag|doorsturen|automatisch)/.test(p.code))) {
    assert.match(weekMail({ ...WEEK, teksten: [`${code}@2026-12-29`] }).html, /<h3[^>]*>Dinsdag 29 december: /, code);
  }
  assert.match(weekMail({ ...WEEK, teksten: ['wa-afwijzing-1'] }).html, /een nee\.<\/i> Lees eerst <a href="[^"]+">de aanwijzingen op de teampagina<\/a>\./);
  // Without a date the team does not know when, and a text that does not exist is a typing error.
  assert.throws(() => weekMail({ ...WEEK, teksten: ['li-post-13-start'] }), /datum/);
  assert.throws(() => weekMail({ ...WEEK, teksten: ['bestaat-niet@2027-01-05'] }), /Onbekende post/);
});

test('an approved text that still uses an old name gets the new one on the way to the team', () => {
  // These texts are frozen in the database: the weekly mail was called "Vragen van kandidaten" when they were approved.
  assert.equal(nowCalled('Zet in de wekelijkse mail "Vragen van kandidaten" in welke groepen de post staat.'), 'Zet in de weekmail in welke groepen de post staat.');
  assert.equal(nowCalled("Beantwoord daarom elke week de mail 'Vragen van kandidaten': hoeveel mensen er appten"), 'Beantwoord daarom elke week de weekmail: hoeveel mensen er appten');
  assert.doesNotMatch(handout(posts.map((p) => p.code)), /Vragen van kandidaten/);
});
