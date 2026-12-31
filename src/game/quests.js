// Opdrachten en beloningen: een verhaallijn, briefjes van buren op het prikbord, ervaring en niveaus.
import { rng } from './pix.js';
import { ACTIVIST } from './portraits.js';
import { SHORT as KWA } from './kwameart.js';
import { ITEMS, RECIPES, amount } from './items.js';
import { CROPS } from './farm.js';
import { TITLE as POL } from './politicusart.js';
import { PASTOOR } from './portraits.js';
import { season, inSeason, isWinter } from './kalender.js';

// waar je muziek kunt maken; staat de piano nog op slot, dan vertelt hij je hoe je hem vrijspeelt
export const MUZIEK = /^(Piano spelen|Drummen|Oefenen met de band|Nog een keer spelen|Piano \(op slot\))$/;
// Verhaallijn. ev = waar het spel op telt, find = de actie waar het pijltje naar wijst.
// doe = wat je moet doen, in gewone woorden op het briefje linksboven.
export const STORY = [
  { title: 'Grond losmaken', doe: 'Maak drie stukjes grond los', ev: 'hoe', n: 3, coins: 10, text: 'Gefeliciteerd met je nieuwe huis! Begin met je moestuin. Loop naar het gele pijltje bij de aarde in het gras en druk op A. De schoffel pakt Frans vanzelf.' },
  { title: 'Zaadjes zaaien', doe: 'Zaai drie zaadjes in losse grond', ev: 'plant', n: 3, seeds: { wortel: 3 }, text: 'Goed zo! Ga nu voor de losse aarde staan en druk weer op A. Dan zaai je een zaadje. Doe dat drie keer.' },
  { title: 'Water geven', doe: 'Geef drie plantjes water', ev: 'water', n: 3, coins: 10, text: 'Zaadjes hebben dorst! Ga ervoor staan en druk op A om drie plantjes water te geven. Doe dat elke dag, dan groeien ze goed.' },
  { title: 'Kippen voeren', doe: 'Strooi voer in de tuin', who: 'Henny en Kakel', ev: 'feed', n: 1, find: /Kippen voeren/, coins: 15, text: 'Tok tok tok! Wij hebben honger! Strooi maar wat voer in de tuin, dan komen we eraan rennen.' },
  { title: 'Kijk op het prikbord', doe: 'Bekijk het prikbord in de keuken', who: 'Buurvrouw Anita', ev: 'board', n: 1, find: /Prikbord/, coins: 10, text: 'Hallo buurman! In je keuken hangt een prikbord met briefjes van de buurt. Ik heb ze zelf opgehangen, je achterdeur stond toch open. Kijk eens of je iemand kunt helpen.' },
  { title: 'De afwas', doe: 'Doe de afwas in de keuken', who: 'Briefje op de deur', ev: 'dishes', n: 1, find: /Afwassen/, coins: 15, text: 'De vorige bewoner heeft de afwas laten staan. Ga via de tuindeur naar de keuken en doe de afwas.' },
  { title: 'Stofzuigen', doe: 'Zuig vijf hoopjes vuil op in huis', who: 'Briefje op de deur', ev: 'dust', n: 5, coins: 20, text: 'Wat een stof! Pak de stofzuiger en loop in huis over vijf hoopjes vuil.' },
  { title: 'Lekker slapen', doe: 'Maak je bed op en ga slapen', who: 'Je bed', ev: 'sleep', n: 1, find: /Slapen|Bed opmaken/, coins: 15, text: 'Je hebt hard gewerkt! Maak je bed op en ga slapen als je klaar bent voor vandaag. Dan begint er een nieuwe dag.' },
  { title: 'Eieren rapen', doe: 'Raap een ei in het kippenhok', who: 'Henny en Kakel', ev: 'egg', n: 1, find: /Eieren rapen|Kippen voeren/, coins: 10, text: 'Tok! Als wij voer krijgen, leggen we twee uur later een ei. Kijk maar eens in het hok, rechts in de tuin.' },
  { title: 'Bak een ei', doe: 'Kook iets op het fornuis', who: 'Het kookboek', ev: 'cook', n: 1, find: /Koken/, coins: 20, text: 'Een vers ei hoort in de pan. Ga naar het fornuis in de keuken en maak je eerste gerecht.' },
  { title: 'De eerste oogst', doe: 'Oogst drie rijpe groenten', ev: 'harvest', n: 3, coins: 20, seeds: { tomaat: 2 }, text: 'Is er al iets rijp? Wortels en sla kun je oogsten als je ze drie dagen water hebt gegeven. Oogst drie groenten.' },
  { title: 'Iets verkopen', doe: 'Leg iets in de verkoopkist', who: 'Bakker Joost', ev: 'sell', n: 1, find: /erkoopkist/, coins: 15, text: 'Ik koop graag eten van eigen grond! Leg iets in de verkoopkist op het terras, dan heb je morgen je geld.' },
  { title: 'Help de buren', doe: 'Lever twee briefjes van het prikbord in', who: 'Buurvrouw Anita', ev: 'order', n: 2, find: /Prikbord/, coins: 40, text: 'De hele buurt heeft het over je! Doe wat er op twee briefjes van het prikbord staat.' },
  { title: 'Wortelsoep', doe: 'Kook wortelsoep op het fornuis', who: 'Het kookboek', ev: 'cook:wortelsoep', n: 1, find: /Koken/, coins: 30, text: 'Twee wortels, een pan en een beetje liefde. Maak wortelsoep, net als vroeger.' },
  { title: 'Iets moois voor de tuin', doe: 'Koop iets moois op je telefoon', who: 'Buurjongen Sem', ev: 'decor', n: 1, coins: 20, text: 'Je tuin is netjes, maar er mag wel iets grappigs in. Pak je telefoon, linksboven in beeld. In de Dorpswinkel verkopen ze kabouters! Ik breng je bestelling meteen langs.' },
  { title: 'De kachel aan', doe: 'Steek de kachel aan met hout', who: 'Buurman Manny', ev: 'stove', n: 1, find: /Kachel|Hout pakken/, coins: 25, text: 'Er gaat niets boven een brandende kachel. Pak hout uit het houthok bij de containers en steek de kachel in de woonkamer aan.' },
  { title: 'Spic en span', doe: 'Alle klusjes van vandaag', who: 'Buurvrouw Patricia', ev: 'alldone', n: 1, coins: 60, text: 'Een man die al zijn klusjes op één dag doet, daar krijg ik het heet van. De mijne komt niet eens van de bank. Lukt het jou wel? Ik kijk graag.', end: 'Buurvrouw Patricia: Poeh. Ik moet even gaan liggen. Kom je mee?\nFrans: Eh... ik geloof dat Sabina belt.' },
  { title: 'Het buurtfeest', doe: 'Kook vier gerechten', who: 'De hele buurt', ev: 'cook', n: 4, fresh: true, find: /Koken/, coins: 75, text: 'We geven een feest in jouw tuin! Kook vier gerechten, dan zorgen wij voor de slingers.', decor: 'vlaggetjes', end: 'Wat een feest! De buurt heeft een vlaggenlijn aan je gevel gehangen. Nu is dit echt jouw Happy Home. ♥' },
  { title: 'Frans in concert', doe: 'Speel drie nummers in de studio', who: 'Buurvrouw Patricia', ev: 'jam', n: 3, find: MUZIEK, coins: 60, text: 'Dus jij hebt een geluiddichte studio, stouterd? Handig, want ik kan nogal luid zijn. Speel eens drie nummers op de piano of het drumstel, of samen met je bandje.', end: 'Buurvrouw Patricia: Wat kun jij goed met je vingers, Frans! Mijn man raakt nooit de juiste snaar.\nFrans: Eh... biertje?' },
];

// vaardigheden: elke handeling telt mee; per niveau krijg je een klein voordeel; wat je vrijspeelt staat in vaardig.js
export const SKILLS = [
  { id: 'tuin', name: 'Tuinieren', ev: { hoe: 1, plant: 1, water: 1, harvest: 4, weed: 2, pear: 4 }, perk: 'Elke ster geeft 4% meer kans op een dubbele oogst.' },
  { id: 'koken', name: 'Koken', ev: { cook: 10, eat: 1, brouw: 10 }, perk: 'Met elke ster wordt het groene vlak bij het koken breder.' },
  { id: 'huis', name: 'Huishouden', ev: { dust: 1, dishes: 5, window: 4, bed: 3, trash: 4, laundry: 6, plant2: 2, stove: 3, bed2: 2, fold: 4, mail: 3, mirror: 4, plunge: 5, book: 4 }, perk: 'Vanaf drie sterren kosten klusjes je geen energie meer.' },
  { id: 'dieren', name: 'Dieren', ev: { feed: 6, egg: 3, pet: 3, voer: 5, melk: 4, honing: 3, aai: 2 }, perk: 'Elke ster geeft 5% meer kans op een extra ei.' },
  { id: 'buurt', name: 'Burenhulp', ev: { order: 12, sell: 1 }, perk: 'Met elke ster krijg je 3% meer munten voor de briefjes.' },
];
export const xpFor = (l) => 10 * l + 5 * l * (l - 1); // zoveel punten heb je nodig voor ster l
export const skillLevel = (x) => { let l = 0; while (l < 10 && x >= xpFor(l + 1)) l++; return l; };

const NEED = (l) => 50 + l * 40;               // ervaring van niveau l naar l + 1
const PERKS = { 3: 'Je krijgt een grotere gieter. Daar past twee keer zoveel water in!', 4: 'Je krijgt nieuwe schoenen. Daarmee loop je sneller.', 6: 'Je krijgt een gouden schoffel. Schoffelen kost je geen energie meer.' };

const PAT = 'Buurvrouw Patricia';
const WHO = ['Buurvrouw Anita', 'Buurman Manny', 'Buurjongen Sem', 'Bakker Joost', 'Juf Marloes', 'Boer Henk', POL, ACTIVIST, KWA, PAT];
const OLD_WHO = { 'Buurvrouw Ans': 'Buurvrouw Anita', 'Opa Geert': 'Buurman Manny', 'Postbode Fien': PAT }; // namen uit oudere saves
// Patricia flirt met alles en iedereen, en vooral met Frans
// Patricia is getrouwd, verveelt zich en heeft haar oog op Frans laten vallen. Ze windt er geen doekjes om.
const PAT_ASK = [
  (w) => `Mijn man is tot zondag weg en het bed is zo groot. Breng jij me ${w}? Kom achterom, dan ziet niemand je.`,
  (w) => `Ik heb weer over ons gedroomd. Ik droeg alleen een schort en jij bracht ${w}. Kom je het afmaken?`,
  (w) => `Tegen mijn man zeg ik dat je ${w} komt brengen. Wat we daarna doen, hoeft hij niet te weten.`,
  (w) => `Breng me ${w} en doe de deur achter je op slot. Sabina hoeft dit niet te weten.`,
  (w) => `Mijn lakens zijn net schoon. Zonde, eigenlijk. Breng me ${w} en blijf een nachtje plakken.`,
];
const PAT_ITEM = {
  tomaat: (w) => `Wat heb jij stevige tomaten, Frans! Ik wil er zo graag in knijpen. Breng me ${w}, dan mag jij ook bij mij.`,
  peer: (w) => `Niemand heeft zulke rijpe peren als jij. Behalve ik dan. Breng me ${w}, dan gaan we vergelijken.`,
  wortel: (w) => `Ik zag je vanuit bad met die joekel van een wortel! Die van mijn man is maar klein. Breng me ${w}.`,
  ei: (w) => `Breng je me ${w}? Dan maak ik ontbijt voor je. Morgenochtend. Ja, dat lees je goed.`,
};
const PAT_JOB = {
  weed: 'Elke keer als jij bukt, beslaat mijn raam. Trek nog eens vier plukjes onkruid uit. Langzaam.',
  pet: 'Jouw kippen worden vaker geaaid dan ik. Doe het nog eens twee keer, dan kijk ik naar je handen.',
  window: 'Lap je ramen eens, Frans. Ik lig hier met een verrekijker en ik zie bijna niks.',
  dust: 'Mijn man weet niet eens waar de slang zit. Jij wel! Zuig zes hoopjes vuil op en denk aan mij.',
  pear: 'Ik hou van een man die overal bij kan. Klim in die boom en pluk hem helemaal leeg.',
  water: 'Ik sta al jaren droog, Frans. Geef zes plantjes water en kom daarna bij mij langs.',
  cook: 'In ons bed brandt het vuur al jaren niet meer. Maak jij eens iets heets voor me?',
  bath: 'Ga eens lekker in bad, viezerik. Laat het raam open en hou een plekje voor me vrij.',
};
const PAT_THX = [
  'Jij weet precies wat een vrouw nodig heeft. De pantoffels van mijn man passen jou vast ook.\nFrans wordt zo rood als een tomaat.',
  'Tweede deur, roze gordijntjes. De sleutel ligt onder de kabouter.\nFrans: Ja. Nee! Sabina gaat zo bellen!',
  'Er zit lippenstift op je kraag, schat. Zeg maar dat het tomatensaus is.\nFrans begint driftig te boenen.',
  'Blijf je volgende keer iets langer? Mijn man is pas om zes uur thuis.\nFrans springt over de heg.',
];
// Anita is de lieve buurvrouw die alles bakt, breit en ziet
const ANI = 'Buurvrouw Anita';
const ANI_ASK = [
  (w) => `Dag lieverd! De kleinkinderen komen eten. Heb je ${w} voor me?`,
  (w) => `Ik sta hier met mijn schort om en nu mis ik nog ${w}. Help je me even?`,
  (w) => `Jouw tuin is de mooiste van Ezinge. Mag ik ${w}? Dan krijg jij een stuk appeltaart.`,
  (w) => `Joehoe, buurman! Ik ruil ${w} voor een paar gebreide sokken. En voor muntjes, hoor.`,
];
const ANI_THX = ['Wat ben je toch een schat! Neem een plakje cake mee, je zit daar maar alleen.', 'Dank je wel, jongen. Kom gauw eens koffie drinken.', 'Heerlijk! Doe je wel een jas aan? Het waait.', 'Jij bent goud waard. Maar vertel eens, wat had Patricia nou weer?'];
// Manny wil maar een ding
const MAN = 'Buurman Manny';
const MAN_ASK = [
  (w) => `Psst, Frans. Mijn rug doet weer zeer. Kun je ${w} missen? Puur medicinaal, hè.`,
  (w) => `Buurman! Mijn wiet is op en het is bijna weekend. Breng je me ${w}? De chips staat al klaar.`,
  (w) => `Hé maat, hoe staan je planten erbij? Ik heb ${w} nodig. Niks tegen Anita zeggen.`,
  (w) => `Ik kan mijn vloeitjes wel vinden, maar mijn wiet niet. Mag ik ${w} uit jouw bak?`,
];
const MAN_EAT = [(w) => `Frans, man! Anita zegt dat ik beter moet eten. Maak jij ${w} voor me? Telt ook als groente.`, (w) => `Ik heb ineens zo'n trek in ${w}. Jij hebt toch een keuken?`];
const MAN_JOB = 'Onze wietplanten hebben dorst, man. Geef ze alle vier water en praat er zachtjes tegen.';
const MAN_THX = ['Topspul, man. Ik voel mijn rug nu al niet meer.', 'Jij hebt groene vingers, Frans. Echt groen.', 'Relaxed, buurman. Wat kwam ik ook alweer doen?', 'Kom vanavond langs, dan kijken we naar de vissenkom.'];
// Henk is tegen alles van buiten, maar hij heeft wel steeds iets nodig (zie henk.js)
const HEN = 'Boer Henk';
const HEN_ASK = [
  (w) => `Ik koop niks van import. Maar ik heb ${w} nodig en de winkel is dicht. Dit blijft onder ons.`,
  (w) => `Breng me ${w}. Ik wil proeven of het wel echt Hollands is. Dat kan even duren.`,
  (w) => `Voor de vergadering van mijn partij heb ik ${w} nodig. We zijn met z'n enen.`,
];
const HEN_THX = ['Hm. Niet slecht, voor import. Niet verder vertellen.', 'Ik had erop gerekend dat het zou tegenvallen. Nu weet ik niet wat ik moet zeggen.', 'Goed gedaan. Maar ik blijf je in de gaten houden. Morgen weer?'];
// het raadslid van de Partij voor VERANDERING (zie politicus.js)
const POL_ASK = [
  (w) => `Voor de raadsvergadering heb ik ${w} nodig. We zijn met weinig, maar we vergaderen lang.`,
  (w) => `Ik stel voor dat je mij ${w} brengt. Wie is daarvoor? Ik. Dan is het aangenomen.`,
  (w) => `${PASTOOR} vindt dat ik beter moet eten. Kun je ${w} missen? Het heeft geen haast. Niks heeft haast.`,
];
const POL_THX = ['Dank je. Ik zet het op de agenda voor het avondeten.', 'Keurig. Ik stel een commissie in om het op te eten.', 'Dank je wel. Dit is de grootste verandering van het jaar.'];
// De demonstrant eet niets van een dier, maar zijn huisgenoten wel (zie activist.js)
const PUC_ASK = [
  (w) => `Mijn huisgenoten hebben na zes uur vergaderen besloten dat ze ${w} willen. Help jij ons?`,
  (w) => `Heb jij ${w} voor me? Eerlijk, uit de buurt en zonder plastic. Ik haal het op met de bakfiets.`,
  (w) => `Voor de actievoerders heb ik ${w} nodig. Nou ja, voor de actievoerder.`,
];
const PUC_THX = ['Top! De hele beweging bedankt je. Dat ben ik.', 'Geen verpakking, geen vrachtwagen, alleen jij en je tuin. Zo moet het!', 'Dank je! Ik heb het briefje al bij het papier gedaan.'];
// Kwame zit de hele dag op de steiger bij de kerktoren (zie kwame.js)
const KWA_ASK = [
  (w) => `Van klimmen krijg je trek. Heb jij ${w} voor me? Ik laat het mandje wel zakken.`,
  (w) => `Vanavond eet ik voor het eerst in de smederij. Met ${w} erbij wordt het een feest.`,
  (w) => `De pastoor heeft weer boterhammen met spruitjes gesmeerd. Red me, Frans! Heb jij ${w}?`,
];
const KWA_THX = ['Vakwerk, Frans. En dat zeg ik niet snel.', 'Dank je! Kijk even omhoog, ik zwaai.', 'Netjes gedaan. Henk keek mee en kon niks vinden om over te mopperen.'];
const cap = (t) => t[0].toUpperCase() + t.slice(1);
// de tekst volgt altijd uit de opdracht, zodat oude saves ook de nieuwe teksten krijgen
const noteText = (o) => {
  if (o.who === MAN && RECIPES[o.item]) return MAN_EAT[o.day % 2](amount(1, o.item));
  if (o.who === MAN) return o.item ? MAN_ASK[(o.day + o.n) % 4](amount(o.n, o.item)) : MAN_JOB;
  if (o.who === ANI && o.item) return ANI_ASK[(o.day + o.n) % 4](amount(o.n, o.item));
  if (o.who === HEN) return o.item ? HEN_ASK[(o.day + o.n) % 3](amount(o.n, o.item)) : `Ik hou je in de gaten, import. ${(JOBS.find((j) => j.ev === o.ev) || o).text}`;
  if (o.who === POL) return o.item ? POL_ASK[(o.day + o.n) % 3](amount(o.n, o.item)) : `Namens de Partij voor VERANDERING. ${(JOBS.find((j) => j.ev === o.ev) || o).text}`;
  if (o.who === ACTIVIST) return o.item ? PUC_ASK[(o.day + o.n) % 3](amount(o.n, o.item)) : `Kleine moeite, groot gebaar! ${(JOBS.find((j) => j.ev === o.ev) || o).text}`;
  if (o.who === KWA) return o.item ? KWA_ASK[(o.day + o.n) % 3](amount(o.n, o.item)) : `Vanaf de toren zie ik je hele tuin, Frans. ${(JOBS.find((j) => j.ev === o.ev) || o).text}`;
  if (o.item) return ((o.who === PAT && PAT_ITEM[o.item]) || (o.who === PAT ? PAT_ASK[(o.day * 3 + o.n) % 5] : ASK[(o.day + o.n) % 4]))(amount(o.n, o.item));
  return (o.who === PAT && PAT_JOB[o.ev]) || (JOBS.find((j) => j.ev === o.ev) || o).text;
};
const ASK = [
  (w) => `Ik krijg vanavond bezoek. Kun jij ${w} missen?`,
  (w) => `Wat ziet jouw tuin er goed uit! Mag ik ${w} van je kopen?`,
  (w) => `Ik heb zo'n zin in ${w}! Kom je even langs?`,
  (w) => `Voor de buurtlunch heb ik nog ${w} nodig. Ik betaal er goed voor.`,
];
const JOBS = [
  { ev: 'weed', n: 4, title: 'Onkruid wieden', text: 'Dat onkruid waait zo mijn tuin in! Wil jij vier plukjes weghalen?', coins: 15 },
  { ev: 'pet', n: 2, title: 'Kippen aaien', text: 'Kippen leggen beter als ze aandacht krijgen. Aai ze twee keer.', coins: 12 },
  { ev: 'window', n: 1, title: 'Ramen lappen', text: 'Ik kan niet meer bij je naar binnen kijken. Lap eens een raam!', coins: 12 },
  { ev: 'dust', n: 6, title: 'Stofzuigen', text: 'Ik moet niezen als ik bij jou op bezoek kom. Zuig jij zes hoopjes vuil op?', coins: 15 },
  { ev: 'pear', n: 1, title: 'Peren plukken', text: 'De perenboom hangt vol. Pluk hem leeg voordat de vogels het doen!', coins: 12 },
  { ev: 'water', n: 6, title: 'Planten water geven', text: 'De grond is droog. Geef zes plantjes in je moestuin water.', coins: 15 },
  { ev: 'cook', n: 1, title: 'Iets lekkers koken', text: 'Ik ruik bij jou nooit eens iets lekkers. Ga eens koken!', coins: 15 },
  { ev: 'bath', n: 1, title: 'In bad gaan', text: 'Je hebt zo hard gewerkt. Neem eens een warm bad.', coins: 10 },
];

// late soorten vragen de buren pas als je wat verder bent; en alleen wat nu ook groeit
const LATER = ['aardbei', 'pompoen', 'mais', 'spruitjes', 'paprika', 'bloemkool'], fresh = (k, akker) => Object.keys(RECIPES[k].need).every((i) => (CROPS[i] ? inSeason(i) && (akker || !CROPS[i].veld) : i !== 'peer' || !isWinter()));
const topic = (o) => (o.ev === 'water:wiet' || (RECIPES[o.item] && RECIPES[o.item].high) ? 'wiet' : o.ev === 'pear' ? 'peer' : o.ev === 'cook' || RECIPES[o.item] ? 'koken' : o.item || o.ev); // waar gaat het briefje over?

const worth = (k, n) => (k === 'wiet' ? 35 * n : Math.round((ITEMS[k].price * n * 1.5) / 5) * 5 + 5); // een briefje betaalt beter dan de verkoopkist

export class Progress {
  constructor(game) { this.g = game; }
  get s() { return this.g.state; }
  // hoe ver je bent, als [gedaan, totaal]; bij 'alle klusjes' telt de lijst van vandaag
  stand() { const q = this.quest; if (!q) return [0, 0]; if (q.ev !== 'alldone') return [Math.min(this.s.quest.n, q.n), q.n]; const l = this.g.choreList(); return [l.filter((c) => c.done).length, l.length]; }
  get quest() { return STORY[this.s.quest.i] || null; }

  skill(id) { return skillLevel(this.s.skills[id] || 0); }
  xpNeed() { return NEED(this.s.level); }
  // iets is gebeurd: telt mee voor de verhaallijn en de briefjes. sub = bijvoorbeeld welk gerecht
  ev(kind, n = 1, sub = null) {
    this.g.saver.soon(); // wat je net deed, is meteen bewaard
    const s = this.s, keys = sub ? [kind, `${kind}:${sub}`] : [kind];
    for (const k of keys) s.today[k] = (s.today[k] || 0) + n;
    for (const k of SKILLS) if (k.ev[kind]) {
      const old = this.skill(k.id); s.skills[k.id] = (s.skills[k.id] || 0) + k.ev[kind] * n;
      if (this.skill(k.id) > old) { this.g._ster(); this.g.hud.say(`Je krijgt een ster voor ${k.name.toLowerCase()}! Dat is ster ${this.skill(k.id)} van de 10.\n${k.perk}`); }
    }
    for (const o of s.orders) if (o.ev && keys.includes(o.ev) && o.have < o.n) { o.have = Math.min(o.n, o.have + n); if (o.have === o.n) this.g.hud.say(`Klaar: ${o.title}!\n${o.who} heeft je beloning op het prikbord gehangen.`); }
    this.g.regina.ev(kind, n); this.g.karakter.ev(kind); this.g.pat.ev(kind, n);
    const q = this.quest;
    if (q && keys.includes(q.ev)) { s.quest.n += n; this._check(); }
  }
  _check() {
    const s = this.s, q = this.quest;
    if (!q || s.quest.n < q.n) return;
    s.quest.i++; s.quest.n = 0;
    const got = [];
    if (q.coins) { s.coins += q.coins; got.push(`${q.coins} munten`); }
    for (const [k, n] of Object.entries(q.seeds || {})) { s.seeds[k] = (s.seeds[k] || 0) + n; got.push(`${n} ${CROPS[k].seeds}`); }
    if (q.decor) { s.decor[q.decor] = true; this.g._applyVisuals(); }
    this.g.sound.sfx('quest'); this.g._confetti();
    this.g.hud.say(`Opdracht klaar: ${q.title}!\nJe krijgt ${got.join(' en ')}.`);
    if (q.end) this.g.hud.say(q.end);
    this.xp(20);
    this.announce();
  }
  announce() {
    const q = this.quest; if (!q) return;
    // wat je vandaag al deed telt mee (behalve bij opdrachten die echt opnieuw moeten)
    this.s.quest.n = q.fresh ? 0 : Math.min(q.n, q.ev === 'decor' ? Object.keys(this.s.decor).length : this.s.today[q.ev] || 0);
    if (q.who) this.g.hud.say(`${q.who}: ${q.text}`); // zonder afzender staat de opdracht alleen linksboven en in je tas
    if (this.s.quest.n >= q.n) this._check();
  }

  xp(n) {
    const s = this.s; s.xp += this.g.score.gain(n);
    while (s.xp >= NEED(s.level)) {
      s.xp -= NEED(s.level); s.level++; s.coins += 20;
      const rec = Object.values(RECIPES).filter((r) => r.level === s.level && !r.need.vlees).map((r) => r.name.toLowerCase());
      const lines = [`Je bent nu niveau ${s.level}! Je krijgt 20 munten.`];
      if (PERKS[s.level]) lines.push(PERKS[s.level]);
      if (rec.length) lines.push(`${rec.length > 1 ? 'Nieuwe recepten' : 'Nieuw recept'}: ${rec.join(' en ')}.`);
      this.g.klik('niveau'); this.g.hud.say(lines.join('\n'));
      if (s.level === 3) s.water = this.g.maxWater;
    }
  }
  xpPart() { return this.s.xp / NEED(this.s.level); }

  // ---------- briefjes op het prikbord ----------
  // oude briefjes krijgen de nieuwe namen en teksten; de opdracht en de voortgang blijven staan
  renameNeighbours() { for (const o of this.s.orders) { o.who = OLD_WHO[o.who] || o.who; if (o.item) { o.title = cap(amount(o.n, o.item)); o.coins = Math.min(o.coins, worth(o.item, o.n)); } o.text = noteText(o); }
    this.s.orders = this.s.orders.filter((o) => o.who !== MAN || topic(o) === 'wiet' || (o.ev && o.have >= o.n));
    this.s.orders = this.s.orders.filter((o, i, l) => l.findIndex((q) => topic(q) === topic(o)) === i); this.fillBoard(rng(this.s.day * 313 + 11)); }
  fillBoard(r) {
    const s = this.s;
    const stil = s.secret && s.day < s.secret.quiet; // Patricia hangt even niks op als ze zich gedeisd houdt
    s.orders = s.orders.filter((o) => (!stil || o.who !== PAT) && (s.day - o.day < 5 || (o.ev && o.have >= o.n))); // oude briefjes verdwijnen, een verdiende beloning niet
    for (let tries = 0; s.orders.length < 3 && tries < 40; tries++) {
      const has = (w) => s.orders.some((o) => o.who === w), who = !stil && !has(PAT) ? PAT : !has(MAN) ? MAN : !has(ANI) && r() < 0.6 ? ANI : WHO[Math.floor(r() * WHO.length)]; // Patricia en Manny hebben altijd wel iets nodig
      if (s.orders.some((o) => o.who === who) || (stil && who === PAT)) continue;
      let o;
      if (who === MAN) { const n = 1 + Math.floor(r() * 2), dish = Object.keys(RECIPES).filter((k) => RECIPES[k].high && RECIPES[k].level <= s.level && (!RECIPES[k].oven || (s.plan && s.plan.oven))); o = dish.length && r() < 0.35 ? this._mannyDish(dish[Math.floor(r() * dish.length)]) : r() < 0.6 ? { item: 'wiet', n, title: cap(amount(n, 'wiet')), coins: worth('wiet', n) } : { ev: 'water:wiet', n: 4, title: 'Wietplanten water geven', coins: 15, have: 0 }; }
      else if (r() < 0.4) { const jobs = JOBS.filter((q) => !isWinter() || (q.ev !== 'pear' && q.ev !== 'water')), j = jobs[Math.floor(r() * jobs.length)]; o = { ...j, have: 0 }; }
      else {
        const dishes = Object.keys(RECIPES).filter((k) => RECIPES[k].level <= s.level && k !== 'stoofpot' && !RECIPES[k].high && !RECIPES[k].oven && fresh(k, this.g.land.akker)); // wietgerechten zijn alleen voor Manny
        const pool = r() < 0.35 ? dishes : [...season().crops.filter((k) => (s.level > 3 || !LATER.includes(k)) && (!CROPS[k].veld || this.g.land.akker)), 'ei', ...(isWinter() ? [] : ['peer']), ...(s.brouw && who !== 'Buurjongen Sem' ? ['schuurbier'] : [])]; // geen bier voor Sem
        const item = pool[Math.floor(r() * pool.length)], n = RECIPES[item] || /pompoen|mais|spruitjes|paprika|bloemkool/.test(item) ? 1 : 2 + Math.floor(r() * 3);
        o = { item, n, title: cap(amount(n, item)), coins: worth(item, n) };
      }
      if (s.orders.some((q) => topic(q) === topic(o))) continue;
      o = { ...o, who, day: s.day }; o.text = noteText(o);
      s.orders.push(o);
    }
  }
  _mannyDish(k) { return { item: k, n: 1, title: cap(amount(1, k)), coins: Math.round((ITEMS[k].price * 1.4) / 5) * 5 }; }
  have(o) { return o.item ? Math.min(o.n, this.s.bag[o.item] || 0) : o.have; }
  ready(o) { return this.have(o) >= o.n; }
  openBoard() { this.ev('board'); this.g.hud.menus.board(); }
  give(o) {
    const s = this.s; if (!o || !this.ready(o)) return;
    if (o.item) { s.bag[o.item] -= o.n; if (!s.bag[o.item]) delete s.bag[o.item]; }
    const coins = Math.round(o.coins * (1 + 0.03 * this.skill('buurt')) * this.g.score.pay);
    s.orders = s.orders.filter((q) => q !== o); s.coins += coins; s.happy = Math.min(100, s.happy + 4);
    this.g.sound.sfx('coin'); this.g._confetti();
    this.g.hud.say(`${o.who}: ${o.who === PAT ? PAT_THX[(s.day + o.n + o.coins) % PAT_THX.length] : o.who === MAN ? MAN_THX[(s.day + o.n) % 4] : o.who === ANI ? ANI_THX[(s.day + o.n) % 4] : o.who === HEN ? HEN_THX[(s.day + o.n) % 3] : o.who === POL ? POL_THX[(s.day + o.n) % 3] : o.who === ACTIVIST ? PUC_THX[(s.day + o.n) % 3] : o.who === KWA ? KWA_THX[(s.day + o.n) % 3] : 'Dank je wel, wat fijn!'}\nJe krijgt ${coins} munten.`);
    if (o.who === PAT && Math.random() < 0.5) this.g.secret.rumour();
    this.xp(15); this.ev('order');
  }
}
