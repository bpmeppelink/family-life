// Opdrachten en beloningen: een verhaallijn, briefjes van buren op het prikbord, ervaring en niveaus.
import { rng } from './pix.js';
import { ITEMS, RECIPES, amount } from './items.js';
import { CROP_KEYS, CROPS } from './farm.js';

// Verhaallijn. ev = waar het spel op telt, find = de actie waar het pijltje naar wijst.
export const STORY = [
  { title: 'Grond losmaken', who: 'Briefje van oma', ev: 'hoe', n: 3, coins: 10, text: 'Gefeliciteerd met je nieuwe huis! Begin met een moestuin. Pak de schoffel en maak drie stukjes grond los.' },
  { title: 'Zaadjes zaaien', who: 'Briefje van oma', ev: 'plant', n: 3, seeds: { wortel: 3 }, text: 'Goed zo! Pak nu de zaadjes en zaai er drie in de losse aarde.' },
  { title: 'Water geven', who: 'Briefje van oma', ev: 'water', n: 3, coins: 10, text: 'Zaadjes hebben dorst! Geef drie plantjes water met de gieter. Doe dat elke dag, dan groeien ze goed.' },
  { title: 'Kippen voeren', who: 'Henny en Kakel', ev: 'feed', n: 1, find: /Kippen voeren/, coins: 15, text: 'Tok tok tok! Wij hebben honger! De voerbak staat in de ren, rechts in de tuin.' },
  { title: 'Kijk op het prikbord', who: 'Buurvrouw Anita', ev: 'board', n: 1, find: /Prikbord/, coins: 10, text: 'Hallo buurman! Op het prikbord bij het gras hangen briefjes van de buurt. Kijk eens of je iemand kunt helpen.' },
  { title: 'De afwas', who: 'Briefje op de deur', ev: 'dishes', n: 1, find: /Afwassen/, coins: 15, text: 'De vorige bewoner heeft de afwas laten staan. Ga via de tuindeur naar de keuken en doe de afwas.' },
  { title: 'Stofzuigen', who: 'Briefje op de deur', ev: 'dust', n: 5, coins: 20, text: 'Wat een stof! Pak de stofzuiger en loop in huis over vijf stofwolkjes.' },
  { title: 'Lekker slapen', who: 'Je bed', ev: 'sleep', n: 1, find: /Slapen|Bed opmaken/, coins: 15, text: 'Je hebt hard gewerkt! Maak je bed op en ga slapen als je klaar bent voor vandaag. Dan begint er een nieuwe dag.' },
  { title: 'Eieren rapen', who: 'Henny en Kakel', ev: 'egg', n: 1, find: /Eieren rapen|Kippen voeren/, coins: 10, text: 'Tok! Als wij vandaag voer krijgen, leggen we morgen een ei. Kijk maar eens in het hok.' },
  { title: 'Bak een ei', who: 'Kookboek van oma', ev: 'cook', n: 1, find: /Koken/, coins: 20, text: 'Een vers ei hoort in de pan. Ga naar het fornuis in de keuken en maak je eerste gerecht.' },
  { title: 'De eerste oogst', who: 'Briefje van oma', ev: 'harvest', n: 3, coins: 20, seeds: { tomaat: 2 }, text: 'Is er al iets rijp? Wortels en sla kun je oogsten als je ze drie dagen water hebt gegeven. Oogst drie groenten.' },
  { title: 'Iets verkopen', who: 'Bakker Joost', ev: 'sell', n: 1, find: /erkoopkist/, coins: 15, text: 'Ik koop graag eten van eigen grond! Leg iets in de verkoopkist op het terras, dan heb je morgen je geld.' },
  { title: 'Help de buren', who: 'Buurvrouw Anita', ev: 'order', n: 2, find: /Prikbord/, coins: 40, text: 'De hele buurt heeft het over je! Doe wat er op twee briefjes van het prikbord staat.' },
  { title: 'Wortelsoep', who: 'Kookboek van oma', ev: 'cook:wortelsoep', n: 1, find: /Koken/, coins: 30, text: 'Twee wortels, een pan en een beetje liefde. Maak wortelsoep, net als vroeger.' },
  { title: 'Iets moois voor de tuin', who: 'Buurjongen Sem', ev: 'decor', n: 1, find: /Winkel/, coins: 20, text: 'Je tuin is netjes, maar er mag wel iets grappigs in. Bij het kraampje op de oprit verkopen ze kabouters!' },
  { title: 'De kachel aan', who: 'Buurman Manny', ev: 'stove', n: 1, find: /Kachel|Hout pakken/, coins: 25, text: 'Er gaat niets boven een brandende kachel. Pak hout uit het houthok bij de containers en steek de kachel in de woonkamer aan.' },
  { title: 'Spic en span', who: 'Buurvrouw Patricia', ev: 'alldone', n: 1, coins: 60, text: 'Een man die al zijn klusjes op één dag doet, daar krijg ik het warm van. Lukt jou dat? Ik kijk wel even mee. Van heel dichtbij.', end: 'Buurvrouw Patricia: Poeh. Is het hier zo warm, of ligt dat aan jou?\nFrans: Eh... ik denk dat de kachel aanstaat.' },
  { title: 'Het buurtfeest', who: 'De hele buurt', ev: 'cook', n: 4, fresh: true, find: /Koken/, coins: 150, text: 'We geven een feest in jouw tuin! Kook vier gerechten, dan zorgen wij voor de slingers.', decor: 'vlaggetjes', end: 'Wat een feest! De buurt heeft een vlaggenlijn aan je gevel gehangen. Nu is dit echt jouw Happy Home. ♥' },
  { title: 'Frans in concert', who: 'Buurvrouw Patricia', ev: 'jam', n: 3, find: /Piano spelen|Drummen|Gitaar spelen/, coins: 60, text: 'Dus jij hebt een studio in je schuur, stouterd? Speel eens drie nummers op de piano, de gitaar of het drumstel. Ik zit op de eerste rij.', end: 'Buurvrouw Patricia: Wat kun jij goed met je vingers, Frans! Muziek maken, bedoel ik.\nFrans: Eh... biertje?' },
];

// vaardigheden: elke handeling telt mee; per niveau krijg je een klein voordeel
export const SKILLS = [
  { id: 'tuin', name: 'Tuinieren', ev: { hoe: 1, plant: 1, water: 1, harvest: 4, weed: 2, pear: 4 }, perk: 'Elke ster geeft 4% meer kans op een dubbele oogst.' },
  { id: 'koken', name: 'Koken', ev: { cook: 10, eat: 1 }, perk: 'Met elke ster wordt het groene vlak bij het koken breder.' },
  { id: 'huis', name: 'Huishouden', ev: { dust: 1, dishes: 5, window: 4, bed: 3, trash: 4, laundry: 6, plant2: 2, stove: 3 }, perk: 'Vanaf drie sterren kosten klusjes je geen energie meer.' },
  { id: 'dieren', name: 'Dieren', ev: { feed: 6, egg: 3, pet: 3 }, perk: 'Elke ster geeft 5% meer kans op een extra ei.' },
  { id: 'buurt', name: 'Burenhulp', ev: { order: 12, sell: 1 }, perk: 'Met elke ster krijg je 3% meer munten voor de briefjes.' },
];
export const skillLevel = (x) => { let l = 0; while (l < 10 && x >= 10 * (l + 1) + 5 * l * (l + 1)) l++; return l; };

const NEED = (l) => 50 + l * 40;               // ervaring van niveau l naar l + 1
const TITLES = ['Nieuwkomer', 'Klusser', 'Tuinier', 'Thuiskok', 'Goede buur', 'Tuinheld', 'Buurtheld', 'Happy Homie'];
const PERKS = { 3: 'Je krijgt een grotere gieter. Daar past twee keer zoveel water in!', 4: 'Je krijgt nieuwe schoenen. Daarmee loop je sneller.', 6: 'Je krijgt een gouden schoffel. Schoffelen kost je geen energie meer.' };
export const levelTitle = (l) => TITLES[Math.min(TITLES.length, l) - 1];

const PAT = 'Buurvrouw Patricia';
const WHO = ['Buurvrouw Anita', 'Buurman Manny', 'Buurjongen Sem', 'Bakker Joost', 'Juf Marloes', PAT];
const OLD_WHO = { 'Buurvrouw Ans': 'Buurvrouw Anita', 'Opa Geert': 'Buurman Manny', 'Postbode Fien': PAT }; // namen uit oudere saves
// Patricia flirt met alles en iedereen, en vooral met Frans
const PAT_ASK = [
  (w) => `Dag lekkere buurman. Breng jij me ${w}? De deur is open.`,
  (w) => `Ik heb vannacht over je gedroomd. Je stond voor mijn deur met ${w}. Maak je dat waar?`,
  (w) => `Een kopje suiker lenen is zo ouderwets. Ik wil liever ${w}. Knipoog!`,
  (w) => `Mijn man is een weekendje weg en ik heb zo'n trek. In ${w}, bedoel ik.`,
];
const PAT_ITEM = {
  tomaat: (w) => `Wat heb jij stevige tomaten, Frans! Mag ik er even in knijpen? Breng maar ${w} mee.`,
  peer: (w) => `Niemand in de straat heeft zulke mooie peren als jij. Mag ik ${w} van je?`,
  wortel: (w) => `Ik zag je vanuit mijn raam met een joekel van een wortel. Breng je me ${w}?`,
  ei: (w) => `Je bent een zacht eitje, maar wel een leuk eitje. Breng je ${w}? Dan maak ik ontbijt voor twee.`,
};
const PAT_JOB = {
  weed: 'Als jij in de tuin bukt, laat ik steeds mijn koffie vallen. Trek je nog vier plukjes onkruid uit?',
  pet: 'Ik zie je steeds die kippen aaien. Die boffen maar! Doe het nog eens twee keer.',
  window: 'Lap je ramen eens. Ik kan je zo niet goed zien, en dat is zonde.',
  dust: 'Een man met een stofzuiger, daar smelt ik van. Zuig zes stofwolkjes op. En doe maar rustig aan.',
  pear: 'Ik kijk zo graag als jij op je tenen staat. Pluk de perenboom eens leeg.',
  water: 'Wat een hitte! Pak je slang... eh, je gieter. Geef zes plantjes water.',
  cook: 'De liefde van een vrouw gaat ook door de maag. Maak eens iets lekkers!',
  bath: 'Je hebt zo hard gewerkt, je zit onder de modder. Ga maar lekker in bad. Ik kijk niet. Echt niet.',
};
const PAT_THX = [
  'Mmm, wat ben je toch een schat.\nFrans wordt zo rood als een tomaat.',
  'Je weet me te vinden, hè? Tweede deur, roze gordijntjes.\nFrans: Ja. Nee! Ik bedoel... fijne dag nog.',
  'Was ik maar twintig jaar jonger! Nou ja, tien.\nFrans kijkt ineens heel geïnteresseerd naar de heg.',
  'Handig én knap. Waar was jij toen ik trouwde?\nFrans struikelt bijna over zijn eigen voeten.',
];
const cap = (t) => t[0].toUpperCase() + t.slice(1);
// de tekst volgt altijd uit de opdracht, zodat oude saves ook de nieuwe teksten krijgen
const noteText = (o) => {
  if (o.item) return ((o.who === PAT && PAT_ITEM[o.item]) || (o.who === PAT ? PAT_ASK : ASK)[(o.day + o.n) % 4])(amount(o.n, o.item));
  return (o.who === PAT && PAT_JOB[o.ev]) || JOBS.find((j) => j.ev === o.ev).text;
};
const ASK = [
  (w) => `Ik krijg vanavond bezoek. Kun jij ${w} missen?`,
  (w) => `Wat ziet jouw tuin er goed uit! Mag ik ${w} van je kopen?`,
  (w) => `Ik heb zo'n zin in ${w}! Kom je even langs?`,
  (w) => `Voor de buurtlunch heb ik nog ${w} nodig. Ik betaal er goed voor.`,
];
const JOBS = [
  { ev: 'weed', n: 4, title: 'Onkruid wieden', text: 'Dat onkruid waait zo mijn tuin in! Wil jij vier plukjes weghalen?', coins: 25 },
  { ev: 'pet', n: 2, title: 'Kippen aaien', text: 'Kippen leggen beter als ze aandacht krijgen. Aai ze twee keer.', coins: 20 },
  { ev: 'window', n: 1, title: 'Ramen lappen', text: 'Ik kan niet meer bij je naar binnen kijken. Lap eens een raam!', coins: 20 },
  { ev: 'dust', n: 6, title: 'Stofzuigen', text: 'Ik moet niezen als ik bij jou op bezoek kom. Zuig jij zes stofwolkjes op?', coins: 25 },
  { ev: 'pear', n: 1, title: 'Peren plukken', text: 'De perenboom hangt vol. Pluk hem leeg voordat de vogels het doen!', coins: 20 },
  { ev: 'water', n: 6, title: 'Planten water geven', text: 'Het wordt warm vandaag. Geef zes plantjes in je moestuin water.', coins: 25 },
  { ev: 'cook', n: 1, title: 'Iets lekkers koken', text: 'Ik ruik bij jou nooit eens iets lekkers. Ga eens koken!', coins: 25 },
  { ev: 'bath', n: 1, title: 'In bad gaan', text: 'Je hebt zo hard gewerkt. Neem eens een warm bad.', coins: 15 },
];

const topic = (o) => (o.ev === 'pear' ? 'peer' : o.ev === 'cook' || RECIPES[o.item] ? 'koken' : o.item || o.ev); // waar gaat het briefje over?

export class Progress {
  constructor(game) { this.g = game; }
  get s() { return this.g.state; }
  get quest() { return STORY[this.s.quest.i] || null; }

  skill(id) { return skillLevel(this.s.skills[id] || 0); }
  xpNeed() { return NEED(this.s.level); }
  // iets is gebeurd: telt mee voor de verhaallijn en de briefjes. sub = bijvoorbeeld welk gerecht
  ev(kind, n = 1, sub = null) {
    const s = this.s, keys = sub ? [kind, `${kind}:${sub}`] : [kind];
    for (const k of keys) s.today[k] = (s.today[k] || 0) + n;
    for (const k of SKILLS) if (k.ev[kind]) {
      const old = this.skill(k.id); s.skills[k.id] = (s.skills[k.id] || 0) + k.ev[kind] * n;
      if (this.skill(k.id) > old) this.g.hud.say(`Je krijgt een ster voor ${k.name.toLowerCase()}! Dat is ster ${this.skill(k.id)} van de 10.\n${k.perk}`);
    }
    for (const o of s.orders) if (o.ev && keys.includes(o.ev) && o.have < o.n) { o.have = Math.min(o.n, o.have + n); if (o.have === o.n) this.g.hud.say(`Klaar: ${o.title}!\n${o.who} heeft je beloning op het prikbord gehangen.`); }
    this.g.regina.ev(kind, n);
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
    this.g.hud.say(`${q.who}: ${q.text}`);
    if (this.s.quest.n >= q.n) this._check();
  }

  xp(n) {
    const s = this.s; s.xp += n;
    while (s.xp >= NEED(s.level)) {
      s.xp -= NEED(s.level); s.level++; s.coins += 25;
      const rec = Object.values(RECIPES).filter((r) => r.level === s.level && !r.need.vlees).map((r) => r.name.toLowerCase());
      const lines = [`Niveau ${s.level}: ${levelTitle(s.level)}! Je krijgt 25 munten.`];
      if (PERKS[s.level]) lines.push(PERKS[s.level]);
      if (rec.length) lines.push(`${rec.length > 1 ? 'Nieuwe recepten' : 'Nieuw recept'}: ${rec.join(' en ')}.`);
      this.g.sound.sfx('quest'); this.g.hud.say(lines.join('\n'));
      if (s.level === 3) s.water = this.g.maxWater;
    }
  }
  xpPart() { return this.s.xp / NEED(this.s.level); }

  // ---------- briefjes op het prikbord ----------
  // oude briefjes krijgen de nieuwe namen en teksten; de opdracht en de voortgang blijven staan
  renameNeighbours() { for (const o of this.s.orders) { o.who = OLD_WHO[o.who] || o.who; if (o.item) o.title = cap(amount(o.n, o.item)); o.text = noteText(o); }
    this.s.orders = this.s.orders.filter((o, i, l) => l.findIndex((q) => topic(q) === topic(o)) === i); this.fillBoard(rng(this.s.day * 313 + 11)); }
  fillBoard(r) {
    const s = this.s;
    s.orders = s.orders.filter((o) => s.day - o.day < 5 || (o.ev && o.have >= o.n)); // oude briefjes verdwijnen, een verdiende beloning niet
    for (let tries = 0; s.orders.length < 3 && tries < 40; tries++) {
      const who = s.orders.some((o) => o.who === PAT) ? WHO[Math.floor(r() * WHO.length)] : PAT; // Patricia heeft altijd wel iets nodig
      if (s.orders.some((o) => o.who === who)) continue;
      let o;
      if (r() < 0.4) { const j = JOBS[Math.floor(r() * JOBS.length)]; o = { ...j, have: 0 }; }
      else {
        const dishes = Object.keys(RECIPES).filter((k) => RECIPES[k].level <= s.level && k !== 'stoofpot');
        const pool = r() < 0.35 ? dishes : [...CROP_KEYS.slice(0, s.level > 3 ? 5 : 3), 'ei', 'peer'];
        const item = pool[Math.floor(r() * pool.length)], n = RECIPES[item] || item === 'pompoen' ? 1 : 2 + Math.floor(r() * 3);
        o = { item, n, title: cap(amount(n, item)), coins: Math.round((ITEMS[item].price * n * 1.5) / 5) * 5 + 5 };
      }
      if (s.orders.some((q) => topic(q) === topic(o))) continue;
      o = { ...o, who, day: s.day }; o.text = noteText(o);
      s.orders.push(o);
    }
  }
  have(o) { return o.item ? Math.min(o.n, this.s.bag[o.item] || 0) : o.have; }
  ready(o) { return this.have(o) >= o.n; }
  openBoard() { this.ev('board'); this.g.hud.menus.board(); }
  give(o) {
    const s = this.s; if (!o || !this.ready(o)) return;
    if (o.item) { s.bag[o.item] -= o.n; if (!s.bag[o.item]) delete s.bag[o.item]; }
    const coins = Math.round(o.coins * (1 + 0.03 * this.skill('buurt')));
    s.orders = s.orders.filter((q) => q !== o); s.coins += coins; s.happy = Math.min(100, s.happy + 4);
    this.g.sound.sfx('coin'); this.g._confetti();
    this.g.hud.say(`${o.who}: ${o.who === PAT ? PAT_THX[(s.day + o.n + o.coins) % PAT_THX.length] : 'Dank je wel, wat fijn!'}\nJe krijgt ${coins} munten.`);
    this.xp(15); this.ev('order');
  }
}
