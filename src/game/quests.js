// Opdrachten en beloningen: een verhaallijn, briefjes van buren op het prikbord, ervaring en niveaus.
import { ITEMS, RECIPES, amount } from './items.js';
import { CROP_KEYS } from './farm.js';

// Verhaallijn. ev = waar het spel op telt, find = de actie waar het pijltje naar wijst.
export const STORY = [
  { title: 'Aarde klaarmaken', who: 'Briefje van oma', ev: 'hoe', n: 3, coins: 10, text: 'Gefeliciteerd met je nieuwe huis! Begin met een moestuin. Kies de schoffel en maak drie stukjes grond los.' },
  { title: 'Zaadjes zaaien', who: 'Briefje van oma', ev: 'plant', n: 3, seeds: { wortel: 3 }, text: 'Mooi zo. Kies nu de zaadjes en zaai er drie in de losse aarde.' },
  { title: 'Water geven', who: 'Briefje van oma', ev: 'water', n: 3, coins: 10, text: 'Zaadjes hebben dorst! Geef met de gieter drie plantjes water. Doe dat elke dag, dan groeien ze.' },
  { title: 'Kippen voeren', who: 'Henny en Kakel', ev: 'feed', n: 1, find: /Kippen voeren/, coins: 15, text: 'Tok tok tok! De kippen hebben honger. Hun voerbak staat in de ren, rechts in de tuin.' },
  { title: 'Kijk op het prikbord', who: 'Buurvrouw Anita', ev: 'board', n: 1, find: /Prikbord/, coins: 10, text: 'Hallo buur! Op het prikbord bij het gazon hangen briefjes van de buurt. Kijk eens of je iemand kunt helpen.' },
  { title: 'De afwas', who: 'Briefje op de deur', ev: 'dishes', n: 1, find: /Afwassen/, coins: 15, text: 'De vorige bewoner heeft de afwas laten staan. Ga door de tuindeur naar de keuken en was af.' },
  { title: 'Stofzuigen', who: 'Briefje op de deur', ev: 'dust', n: 5, coins: 20, text: 'Wat een stof! Kies de stofzuiger en loop over vijf stofwolken in huis.' },
  { title: 'Een nacht slapen', who: 'Je bed', ev: 'sleep', n: 1, find: /Slapen|Bed opmaken/, coins: 15, text: 'Hard gewerkt! Maak je bed op en ga slapen als je klaar bent voor vandaag. Dan begint er een nieuwe dag.' },
  { title: 'Eieren rapen', who: 'Henny en Kakel', ev: 'egg', n: 1, find: /Eieren rapen|Kippen voeren/, coins: 10, text: 'Tok! Wie gisteren gevoerd is, legt vandaag een ei. Kijk eens in het kippenhok.' },
  { title: 'Bak een ei', who: 'Kookboek van oma', ev: 'cook', n: 1, find: /Koken/, coins: 20, text: 'Een vers ei hoort in de pan. Ga naar het fornuis in de keuken en kook je eerste gerecht.' },
  { title: 'De eerste oogst', who: 'Briefje van oma', ev: 'harvest', n: 3, coins: 20, seeds: { tomaat: 2 }, text: 'Is er al iets rijp? Wortels en sla zijn na drie dagen water klaar. Oogst drie groenten.' },
  { title: 'Iets verkopen', who: 'Bakker Joost', ev: 'sell', n: 1, find: /erkoopkist/, coins: 15, text: 'Ik koop graag spullen uit de buurt! Leg iets in de verkoopkist op het terras, dan heb je morgen je geld.' },
  { title: 'Help de buren', who: 'Buurvrouw Anita', ev: 'order', n: 2, find: /Prikbord/, coins: 40, text: 'De buurt praat over je! Rond twee briefjes van het prikbord af.' },
  { title: 'Wortelsoep', who: 'Kookboek van oma', ev: 'cook:wortelsoep', n: 1, find: /Koken/, coins: 30, text: 'Twee wortels, een pan en een beetje liefde. Kook wortelsoep, net als vroeger.' },
  { title: 'Iets moois voor de tuin', who: 'Buurjongen Sem', ev: 'decor', n: 1, find: /Winkel/, coins: 20, text: 'Je tuin is netjes, maar er mag wel iets grappigs in. In het kraampje op de oprit hebben ze kabouters!' },
  { title: 'De kachel aan', who: 'Buurman Manny', ev: 'stove', n: 1, find: /Kachel|Hout pakken/, coins: 25, text: 'Niets zo gezellig als een brandende kachel. Pak hout uit het houthok bij de containers en steek hem aan in de woonkamer.' },
  { title: 'Spic en span', who: 'Buurvrouw Patricia', ev: 'alldone', n: 1, coins: 60, text: 'Een man die alle klusjes op één dag doet, daar word ik helemaal warm van. Lukt jou dat? Ik kijk wel even mee. Heel goed mee.', end: 'Buurvrouw Patricia: Poeh. Is het hier zo heet, of ben jij dat?\nFrans: Eh... de kachel staat aan, denk ik.' },
  { title: 'Het buurtfeest', who: 'De hele buurt', ev: 'cook', n: 4, fresh: true, find: /Koken/, coins: 150, text: 'We houden een feest in jouw tuin! Kook vier gerechten, dan nemen wij de slingers mee.', decor: 'vlaggetjes', end: 'Wat een feest! De buurt hangt een vlaggenlijn aan je gevel. Dit is nu echt jouw Happy Home. ♥' },
  { title: 'Frans in concert', who: 'Buurvrouw Patricia', ev: 'jam', n: 3, find: /Piano spelen|Drummen|Gitaar spelen/, coins: 60, text: 'Dus jij hebt een studio in je schuur, stouterd? Speel eens drie nummers op de piano, de gitaar of het drumstel. Ik zit graag vooraan.', end: 'Buurvrouw Patricia: Wat een vingers heb jij, Frans! Voor muziek, bedoel ik.\nFrans: Eh... nog een biertje?' },
];

// vaardigheden: elke handeling telt mee; per niveau krijg je een klein voordeel
export const SKILLS = [
  { id: 'tuin', name: 'Tuinieren', ev: { hoe: 1, plant: 1, water: 1, harvest: 4, weed: 2, pear: 4 }, perk: 'Tuinieren: per niveau 4% kans op een dubbele oogst.' },
  { id: 'koken', name: 'Koken', ev: { cook: 10, eat: 1 }, perk: 'Koken: het groene vlak bij het koken wordt per niveau breder.' },
  { id: 'huis', name: 'Huishouden', ev: { dust: 1, dishes: 5, window: 4, bed: 3, trash: 4, laundry: 6, plant2: 2, stove: 3 }, perk: 'Huishouden: vanaf niveau 3 kosten klusjes geen energie meer.' },
  { id: 'dieren', name: 'Dieren', ev: { feed: 6, egg: 3, pet: 3 }, perk: 'Dieren: per niveau 5% kans op een extra ei.' },
  { id: 'buurt', name: 'Buurt', ev: { order: 12, sell: 1 }, perk: 'Buurt: per niveau 3% meer munten voor briefjes.' },
];
export const skillLevel = (x) => { let l = 0; while (l < 10 && x >= 10 * (l + 1) + 5 * l * (l + 1)) l++; return l; };

const NEED = (l) => 50 + l * 40;               // ervaring van niveau l naar l + 1
const TITLES = ['Nieuwkomer', 'Klusser', 'Tuinier', 'Thuiskok', 'Goede buur', 'Tuinheld', 'Buurtheld', 'Happy Homie'];
const PERKS = { 3: 'Je krijgt een grote gieter: 40 keer water!', 4: 'Nieuwe schoenen: je loopt sneller.', 6: 'Een gouden schoffel: schoffelen kost geen energie meer.' };
export const levelTitle = (l) => TITLES[Math.min(TITLES.length, l) - 1];

const PAT = 'Buurvrouw Patricia';
const WHO = ['Buurvrouw Anita', 'Buurman Manny', 'Buurjongen Sem', 'Bakker Joost', 'Juf Marloes', PAT];
const OLD_WHO = { 'Buurvrouw Ans': 'Buurvrouw Anita', 'Opa Geert': 'Buurman Manny', 'Postbode Fien': PAT }; // namen uit oudere saves
// Patricia flirt met alles en iedereen, en vooral met Frans
const PAT_ASK = [
  (w) => `Dag lekkere buurman. Mijn bakje is leeg. Kom jij ${w} brengen? De deur is los.`,
  (w) => `Ik droomde vannacht over jou... en ${w}. Maak jij de helft waar?`,
  (w) => `Kopje suiker lenen is zo afgezaagd. Doe mij maar ${w}. Knipoog!`,
  (w) => `Mijn man is een weekend weg en ik lust wel wat. ${w[0].toUpperCase() + w.slice(1)}, bijvoorbeeld.`,
];
const PAT_ITEM = { tomaat: (w) => `Wat heb jij toch een stevige tomaten, Frans! Mag ik er even in knijpen? Doe mij ${w}.`, peer: (w) => `Niemand in de straat heeft zulke mooie peren als jij. En ik kan het weten. ${w}, graag!`, wortel: (w) => `Ik zag je vanuit mijn raam met een joekel van een wortel. Ik wil ${w}. Grote!`, ei: (w) => `Een zacht eitje, dat ben je. Breng je ${w}? Dan maak ik ontbijt.` };
const PAT_JOB = { weed: 'Als jij voorover buigt in de tuin, valt mijn koffie om. Wied er nog eens vier, wil je?', pet: 'Ik zie je steeds die kippen aaien. Bofkonten. Doe het nog eens twee keer.', window: 'Lap je ramen eens. Ik kan je zo niet goed zien, en dat is zonde.', dust: 'Een man met een stofzuiger, daar smelt ik van. Zes stofwolken, en langzaam graag.', pear: 'Ik kijk zo graag als jij op je tenen staat. Pluk de perenboom eens leeg.', water: 'Wat een hitte! Pak je slang... gieter, bedoel ik. Geef zes plantjes water.', cook: 'De liefde van de vrouw gaat ook door de maag. Kook eens iets lekkers!', bath: 'Je hebt zo hard gewerkt, je zit onder de modder. In bad jij! Ik kijk niet. Beloofd.' };
const PAT_THX = ['Mmm, wat ben je toch een schat.\nFrans wordt zo rood als een tomaat.', 'Je weet me te vinden, hè? Tweede deur, roze gordijntjes.\nFrans: Ja. Nee! Ik bedoel... goedendag.', 'Als ik twintig jaar jonger was! Nou ja, tien. Nou ja, vanavond.\nFrans kijkt heel geïnteresseerd naar de heg.', 'Handig én knap. Waar was jij toen ik trouwde?\nFrans struikelt over zijn eigen klompen.'];
const patText = (o) => (o.item ? (PAT_ITEM[o.item] || PAT_ASK[(o.day + o.n) % PAT_ASK.length])(amount(o.n, o.item)) : PAT_JOB[o.ev] || o.text);
const ASK = [
  (w) => `Ik krijg vanavond bezoek en zoek nog ${w}. Heb jij dat voor me?`,
  (w) => `Jouw tuin ziet er heerlijk uit! Mag ik ${w} van je kopen?`,
  (w) => `Ik heb zo'n trek in ${w}. Zou je dat willen brengen?`,
  (w) => `Voor de buurtlunch zoek ik ${w}. Ik betaal er goed voor.`,
];
const JOBS = [
  { ev: 'weed', n: 4, title: 'Onkruid wieden', text: 'Dat onkruid waait zo mijn tuin in! Wil je er vier weghalen?', coins: 25 },
  { ev: 'pet', n: 2, title: 'Kippen aaien', text: 'Kippen leggen beter als ze liefde krijgen. Aai ze twee keer.', coins: 20 },
  { ev: 'window', n: 1, title: 'Ramen lappen', text: 'Ik kan niet meer bij je naar binnen gluren. Lap eens een raam!', coins: 20 },
  { ev: 'dust', n: 6, title: 'Stofzuigen', text: 'Ik moet niezen als ik bij je langskom. Zuig zes stofwolken op.', coins: 25 },
  { ev: 'pear', n: 1, title: 'Peren plukken', text: 'De perenboom hangt vol. Pluk hem leeg voordat de vogels het doen!', coins: 20 },
  { ev: 'water', n: 6, title: 'Water geven', text: 'Het wordt warm vandaag. Geef zes plantjes in de moestuin water.', coins: 25 },
  { ev: 'cook', n: 1, title: 'Iets koken', text: 'Het ruikt bij jou nooit naar eten. Kook eens iets lekkers!', coins: 25 },
  { ev: 'bath', n: 1, title: 'In bad', text: 'Je werkt zo hard. Neem eens een warm bad.', coins: 15 },
];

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
      if (this.skill(k.id) > old) this.g.hud.say(`${k.name} is nu niveau ${this.skill(k.id)}!`);
    }
    for (const o of s.orders) if (o.ev && keys.includes(o.ev) && o.have < o.n) { o.have = Math.min(o.n, o.have + n); if (o.have === o.n) this.g.hud.say(`Klaar: "${o.title}". ${o.who} heeft je beloning op het prikbord gehangen.`); }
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
    for (const [k, n] of Object.entries(q.seeds || {})) { s.seeds[k] = (s.seeds[k] || 0) + n; got.push(`${n} zaadjes ${ITEMS[k].name.toLowerCase()}`); }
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
  // oude briefjes krijgen de nieuwe namen; de opdracht en de voortgang blijven staan
  renameNeighbours() { for (const o of this.s.orders) if (OLD_WHO[o.who]) { o.who = OLD_WHO[o.who]; if (o.who === PAT) o.text = patText(o); } }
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
        o = { item, n, title: amount(n, item), text: ASK[Math.floor(r() * ASK.length)](amount(n, item)), coins: Math.round((ITEMS[item].price * n * 1.5) / 5) * 5 + 5 };
      }
      if (s.orders.some((q) => (o.item && q.item === o.item) || (o.ev && q.ev === o.ev))) continue;
      o = { ...o, who, day: s.day }; if (who === PAT) o.text = patText(o);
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
