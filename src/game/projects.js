// Grote aankopen om voor te sparen. Alles wat je koopt, zie je meteen staan en verandert ook echt iets in het spel.
import { canvas, PPM } from './pix.js';
import { ding } from './winkelart.js';
import { BEDS, inPlot } from './garden.js';
import { CAVE, Mancave } from './mancave.js';
import { PRIJS, DOEL, DIER, OPEN_NA } from './land.js';
import { Sproeiers } from './sproeier.js';
import { OUTFITS } from './kleren.js';
import { DECOR } from './items.js';

const TUIN = 0, HUIS = 2, STUDIO = 3;
export const PLANS = {
  truus: { name: 'Kip Truus', price: 200, text: 'Een derde kip. Zo krijg je elke dag een ei extra.', done: 'Tok! Truus is ingetrokken bij Henny en Kakel. Ze is nog wat verlegen.' },
  maaier: { name: 'Robotmaaier', price: 400, text: 'Rijdt overdag door de tuin en haalt zelf het onkruid weg.', done: 'De robotmaaier rijdt! De kippen vertrouwen het nog niet helemaal.' },
  sproeier: { name: 'Tuinsproeier', price: 450, text: 'Geeft één moestuin elke ochtend vanzelf water. Je kunt er bij elke moestuin een zetten.', done: 'De sproeier staat er, en hij doet het meteen. Hier hoef je geen water meer te geven!' },
  disco: { name: 'Lichtshow', price: 500, text: 'Een discobol in de studio. Van muziek maken word je twee keer zo blij.', done: 'Er hangt een discobol in je studio. Zet de buren maar vast oordoppen klaar!' },
  oven: { name: 'Pizzaoven', price: 700, text: 'Voor op de oprit, naast je studio. Pizza geeft heel veel energie en geluk.', done: 'De pizzaoven staat links op de oprit, voor je studio. Je kunt er acht soorten pizza in bakken.' },
  kas: { name: 'Kas', price: 900, text: 'Komt over de tomatenbak. Alles groeit daar twee keer zo snel.', done: 'De kas staat over de tomatenbak. Alles groeit daar nu twee keer zo snel!' },
  keuken: { name: 'Nieuwe keuken', price: 1500, text: 'Een perfect gerecht is genoeg voor drie porties in plaats van twee.', done: 'Wat een keuken! Kook je perfect, dan heb je nu genoeg voor drie porties.' },
  hottub: { name: 'Hottub', price: 2800, text: 'Voor in de studio. Eén keer per dag word je er helemaal fit en gelukkig van.', done: 'De hottub staat in de studio en het water is al warm. Zwembroek aan!' },
};
// Wanneer komt iets te koop? Twee dingen: geld = zoveel munten heb je in totaal verdiend (ongeveer als je alles wat goedkoper is hebt gekocht
// en voor dit ding bijna genoeg hebt gespaard), en een missie: nu = hoe ver je bent, n = zo ver moet je zijn. Hoe duurder, hoe later.
const ster = (id) => (g) => g.prog.skill(id), verhaal = (g) => g.state.quest.i;
export const EIS = {
  sproeier: { geld: 0, wat: 'Opdrachten uit het verhaal', nu: (g) => (g.land.mag ? OPEN_NA : verhaal(g)), n: OPEN_NA }, // tegelijk met de grond
  flipperkast: { geld: 2500, wat: 'Opdrachten uit het verhaal', nu: verhaal, n: 10 },
  jukebox: { geld: 3100, wat: 'Oefenen met je band', nu: (g) => (g.state.band && g.state.band.n) || 0, n: 3 },
  kas: { geld: 3900, wat: 'Sterren voor tuinieren', nu: ster('tuin'), n: 4 },
  aquarium: { geld: 4700, wat: 'Sterren voor dieren', nu: ster('dieren'), n: 4 },
  massagestoel: { geld: 5600, wat: 'Klusjes voor Ingrid', nu: (g) => g.state.helped, n: 25 },
  pooltafel: { geld: 6800, wat: 'Opdrachten uit het verhaal', nu: verhaal, n: 16 },
  keuken: { geld: 8000, wat: 'Sterren voor koken', nu: ster('koken'), n: 5 },
  motor: { geld: 9500, wat: 'Sterren voor burenhulp', nu: ster('buurt'), n: 5 },
  hottub: { geld: 12000, wat: 'Jouw niveau', nu: (g) => g.state.level, n: 14 },
};
export const PLAN_KEYS = Object.keys(PLANS);
Object.assign(PLANS, CAVE); // de spullen voor de mancave sta je ook voor te sparen, in hun eigen tabblad
export const CAVE_KEYS = Object.keys(CAVE), ALL_KEYS = Object.keys(PLANS);
export const OVEN = [8.8, 44.2], TUB = [11.7, 9.7];
const GLASS = BEDS[1], inGlass = (x, y) => x >= GLASS[0] && x < GLASS[0] + 2 && y >= GLASS[1] && y < GLASS[1] + 2;
const TUB_SAY = ['Aaah. Bubbels op precies de goede plek.', 'Frans sluit zijn ogen. Heel even bestaat er geen afwas.', 'Dit is het leven. Alleen een biertje ontbreekt nog.', 'Je vingers worden rimpelig. Dat hoort erbij.'];

const NAAM = { sproeier: 'een tuinsproeier', truus: 'een derde kip', maaier: 'een robotmaaier', disco: 'een lichtshow in de studio', oven: 'een pizzaoven', kas: 'een kas', keuken: 'een nieuwe keuken', hottub: 'een hottub' };

export class Projects {
  constructor(game) {
    this.g = game; const [f0, , f2, f3] = game.floors; this.cave = new Mancave(this); this.sproei = new Sproeiers(this);
    this.ovens = [0, 1, 2].map((i) => ding(`oven${i}`)); this.waters = [0, 1, 2, 3, 4, 5].map((i) => ding(`water${i}`)); this.balls = [0, 1, 2, 3].map((i) => ding(`bal${i}`)); this.mowers = [ding('maaier'), ding('maaierL')];
    this.e = {
      oven: [f0.add(this.ovens[0], OVEN[0], OVEN[1], { alpha: 0 })],
      kas: [f0.addOverhead(ding('kas'), GLASS[0] + 1, GLASS[1] + 2.3, { alpha: 0 })],
      maaier: [f0.add(this.mowers[0], 17, 29.4, { alpha: 0 })],
      hottub: [['kuipA', -1.4], ['water0', -1.39], ['eend', -1.38], ['kuipV', 0]].map(([k, b]) => (k === 'eend' ? f3.add(ding(k), TUB[0] + 0.85, TUB[1] - 1.35, { base: TUB[1] + b, alpha: 0 }) : f3.add(ding(k), TUB[0], TUB[1], { base: TUB[1] + b, alpha: 0 }))),
      disco: [f3.addOverhead(this.balls[0], 8.62, 3.5, { alpha: 0 })],
    };
    this.kitchen = f2.entities.filter((e) => e.nieuw); // de nieuwe keuken: zelfde plek, andere tekening (house.js)
  }
  get s() { return this.g.state; }
  has(k) { return !!(this.s.plan && this.s.plan[k]); }
  get verdiend() { // een spel van voor deze teller: wat je hebt, plus wat alles wat je kocht ongeveer kostte
    const s = this.s; if (s.verdiend !== undefined) return s.verdiend; const l = s.land, som = (o, prijs) => Object.keys(o || {}).reduce((a, k) => a + (o[k] && prijs[k] ? prijs[k].price : 0), 0);
    const uit = som(s.plan, PLANS) + som(s.outfits, OUTFITS) + som(s.decor, DECOR) + PRIJS.slice(0, l.own.filter(Boolean).length).reduce((a, n) => a + n, 0) + l.use.reduce((a, u) => a + (DOEL[u] ? DOEL[u].price : 0), 0) + l.dieren.reduce((a, d) => a + DIER[d.k].price, 0);
    return (s.verdiend = Math.round(s.coins + uit * 0.85 + s.day * 15));
  }
  _tel() { const s = this.s; if (this._van !== s) { this._van = s; this._had = s.coins; } const d = s.coins - this._had; this._had = s.coins; const v = this.verdiend; if (d > 0) s.verdiend = v + d; }
  vol(k) { return k === 'sproeier' ? this.has(k) && !this.sproei.over.length : this.has(k); } // hier valt niets meer van te kopen
  opSlot(k) { const e = EIS[k]; return (k === 'sproeier' || !this.has(k)) && !!e && (e.nu(this.g) < e.n || this.verdiend < e.geld); } // nog niet te koop; wat je al hebt, blijft gewoon van jou
  glass(t) { return this.has('kas') && inGlass(t.tx, t.ty); } // in de kas is het altijd het goede seizoen
  visuals() {
    for (const [k, l] of Object.entries(this.e)) for (const e of l) e.alpha = this.has(k) ? 1 : 0;
    for (const e of this.kitchen) e.img = this.has('keuken') ? e.nieuw : e.oud;
    const [f0, , , f3] = this.g.floors; this.cave.visuals();
    if (this.has('oven') && !this.solidOven) { this.solidOven = true; f0.block([OVEN[0] - 0.7, OVEN[1] - 0.55, OVEN[0] + 0.7, OVEN[1]]); }
    if (this.has('hottub') && !this.solidTub) { this.solidTub = true; f3.block([TUB[0] - 1.55, TUB[1] - 1.5, TUB[0] + 1.55, TUB[1]]); }
  }
  buy(k) {
    if (k === 'sproeier') return this.sproei.kies();
    const g = this.g, s = this.s, q = PLANS[k], price = g.score.price(q.price); if (this.has(k) || this.opSlot(k) || s.coins < price) return;
    s.coins -= price; s.plan = { ...s.plan, [k]: s.day }; if (k === 'truus') { s.chickens = [s.chickens[0], s.chickens[1], true]; }
    g.sound.sfx('quest'); g._applyVisuals(); g._opzij(); g.hud.menus.close(); g._confetti(); g.hud.say(q.done); g._gain(40); g.saver.soon();
  }
  // 's nachts: de kas laat planten een dag extra groeien, de sproeier maakt zijn moestuin nat
  night() {
    for (const t of this.g.farm.tiles.values()) {
      if (this.has('kas') && t.crop && t.grew && inGlass(t.tx, t.ty)) t.age++;
      if (this.sproei.nat(t.tx, t.ty)) t.wet = true;
    }
  }
  actions(add) {
    const g = this.g, s = this.s;
    if (this.has('oven')) add(TUIN, OVEN, 1.3, 'Pizza bakken', () => g.hud.menus.kitchen(true));
    if (this.has('hottub')) add(STUDIO, TUB, 1.9, 'In de hottub', () => this.soak());
    this.cave.actions(add);
    return s;
  }
  soak() {
    const g = this.g, p = g.player, s = this.s, back = [p.x, p.y, p.dir], first = !s.today.hottub; s.today.hottub = 1;
    p.x = TUB[0] * PPM; p.y = (TUB[1] - 0.6) * PPM; p.dir = 'down'; p.sit = p.bath = true; g.sound.sfx('water'); g.hud.msg(TUB_SAY[(s.day + (this.dips = (this.dips || 0) + 1)) % TUB_SAY.length], 4);
    g.busy = 5; g.busyTool = null; g._busyDone = () => {
      p.sit = p.bath = false; [p.x, p.y, p.dir] = back; g._hearts(p.x, p.y - 34);
      if (first) { s.energy = 100; s.happy = Math.min(100, s.happy + 20); g._gain(5); g.hud.msg('Je bent weer helemaal fit en je krijgt er een hartje bij.', 3); } else { s.happy = Math.min(100, s.happy + 2); g.hud.msg('Nog even nagenieten.', 2); }
    };
  }
  // Frans in bad: alleen zijn hoofd en schouders komen boven het water uit
  bather(sheet) {
    this.baths ||= new Map(); if (!this.baths.has(sheet)) this.baths.set(sheet, (() => { const c = canvas(18, 32), g = c.getContext('2d'); g.drawImage(sheet.downIdle, 0, 0, 18, 14, 0, 0, 18, 14); const r = (x, y, w, h, q) => { g.fillStyle = q; g.fillRect(x, y, w, h); }; r(5, 14, 8, 1, '#c88460'); r(2, 15, 14, 1, '#3c2418'); r(1, 16, 16, 14, '#3c2418'); r(3, 15, 12, 1, '#f4c09a'); r(2, 16, 14, 14, '#f0b48c'); r(3, 16, 4, 2, '#ffd8b8'); r(4, 21, 4, 1, '#d08c68'); r(10, 21, 4, 1, '#d08c68'); return c; })()); return this.baths.get(sheet);
  }
  _busyWeeds() { // ligt er een klusje om onkruid te wieden, dan laat de maaier dat voor Frans staan
    const g = this.g, s = this.s, w = (t) => t && t.ev === 'weed'; return w(g.regina.cur) || w(g.regina.offer) || w(g.pat.cur) || w(g.pat.offer) || s.orders.some((o) => o.ev === 'weed' && o.have < o.n);
  }
  update(dt) {
    const g = this.g, s = this.s, t = g.t; if (g.phase !== 'play' || !s.chores) return;
    this._tel(); this.cave.update(dt); this.sproei.update(dt);
    if (this.has('oven')) this.e.oven[0].img = this.ovens[Math.floor(t * 7) % 3];
    if (this.has('disco')) this.e.disco[0].img = this.balls[Math.floor(t * 5) % 4];
    if (this.has('hottub')) { this.e.hottub[1].img = this.waters[Math.floor(t * 5) % 6]; if (g.floorIdx === STUDIO && Math.random() < dt * 5) g.particles.push({ x: (TUB[0] - 1.1 + Math.random() * 2.2) * PPM, y: (TUB[1] - 1.6) * PPM, vx: (Math.random() - 0.5) * 5, vy: -9 - Math.random() * 7, t: 1.1, c: '#e8f4ff' }); }
    if (this.has('maaier')) this._mow(dt);
    // zeg het een keer als je genoeg hebt gespaard
    this._w = (this._w || 0) + dt; if (this._w > 2) { this._w = 0; this._tell(); }
  }
  _tell() {
    const g = this.g, s = this.s, open = Object.keys(EIS).filter((k) => !this.opSlot(k)); s.vrij = s.vrij ? s.vrij.filter((k) => open.includes(k)) : open;
    const nieuw = open.filter((k) => !s.vrij.includes(k)); if (nieuw.length && g.regina._calm()) { s.vrij = open; const l = nieuw.filter((k) => !this.has(k)); if (l.length) { g.sound.sfx('quest'); g.hud.say(`Nieuw in de winkel: ${l.map((k) => NAAM[k] || CAVE[k].een).join(' en ')}!\nHet slotje is eraf.`); return; } }
    const can = ALL_KEYS.filter((k) => !this.has(k) && !this.opSlot(k) && !(s.told || {})[k] && s.coins >= g.score.price(PLANS[k].price)); if (!can.length || s.quest.i < 6 || !g.regina._calm()) return;
    const k = can.sort((a, b) => PLANS[a].price - PLANS[b].price).at(-1); s.told = { ...s.told, ...Object.fromEntries(can.map((q) => [q, 1])) }; g.sound.sfx('coin'); g.hud.say(`Je hebt genoeg gespaard voor ${NAAM[k] || CAVE[k].een}!\nKijk in de winkel bij ${CAVE[k] ? 'Mancave' : 'Grote plannen'}. Of spaar nog even door.`);
  }
  _mow(dt) {
    const g = this.g, s = this.s, e = this.e.maaier[0], h = s.time / 60, m = this.m ||= { x: 17 * PPM, y: 29.4 * PPM, wait: 0, tx: 0, ty: 0, go: 0 };
    if (h < 8 || h > 20 || g.weather.raining) return; // 's nachts en in de regen staat hij stil
    const skip = this._busyWeeds(); m.go -= dt; m.wait -= dt;
    if (!m.tx || m.go <= 0) {
      const l = skip ? [] : s.chores.weeds.filter((w) => w !== m.no), w = l.sort((a, b) => Math.hypot(a[0] - m.x, a[1] - m.y) - Math.hypot(b[0] - m.x, b[1] - m.y))[0]; m.w = w && Math.random() < 0.7 ? w : null;
      [m.tx, m.ty] = m.w || [(14.4 + Math.random() * 3.6) * PPM, (27.2 + Math.random() * 4.4) * PPM]; m.go = 16;
    }
    const dx = m.tx - m.x, dy = m.ty - m.y, d = Math.hypot(dx, dy), v = 13 * dt, p = g.player;
    if (d < 3) { if (m.w && !skip && s.chores.weeds.includes(m.w)) { const w = m.w; s.chores.weeds = s.chores.weeds.filter((q) => q !== w); for (let i = 0; i < 8; i++) g.particles.push({ x: w[0], y: w[1] - 3, vx: (Math.random() - 0.5) * 50, vy: -20 - Math.random() * 30, t: 0.5, c: i % 2 ? '#7a9a28' : '#a8c840' }); g.saver.soon(); } m.tx = 0; return; }
    if (g.floorIdx === TUIN && Math.hypot(p.x - m.x, p.y - m.y) < 15 && (p.x - m.x) * dx + (p.y - m.y) * dy > 0) return; // even wachten tot Frans weg is
    const free = (x, y) => !inPlot(Math.floor(x / PPM), Math.floor((y - 2) / PPM)) && [-6, 0, 6].every((q) => g.floors[TUIN].isWalk(x + q, y));
    const nx = m.x + (dx / d) * v, ny = m.y + (dy / d) * v, sx = Math.sign(dx) * v, sy = Math.sign(dy) * v;
    if (free(nx, ny)) { m.x = nx; m.y = ny; } else if (free(m.x + sx, m.y)) m.x += sx; else if (free(m.x, m.y + sy)) m.y += sy; else { m.no = m.w; m.tx = 0; }
    if (Math.abs(dx) > 2) e.img = this.mowers[dx < 0 ? 1 : 0]; e.x = Math.round(m.x - 11); e.y = Math.round(m.y - 13); e.base = m.y;
  }
  // gekleurde lichtvlekken in hele pixels, draaiend door de studio
  light(ctx, cx, cy) {
    if (this.g.floorIdx !== STUDIO || !this.has('disco')) return; const t = this.g.t, C = ['#7c1850', '#184c80', '#6c5410', '#146c40', '#4c2080'];
    ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < 26; i++) { const a = i * 2.399 + t * 0.35, r = 0.16 + ((i * 7) % 26) / 30, x = (9 + Math.cos(a) * 7.6 * r) * PPM - cx, y = (6.9 + Math.sin(a) * 3 * r) * PPM - cy; ctx.fillStyle = C[(i + Math.floor(t * 0.8)) % 5]; ctx.fillRect(Math.round(x) + 1, Math.round(y), 7, 5); ctx.fillRect(Math.round(x), Math.round(y) + 1, 9, 3); }
    ctx.globalCompositeOperation = 'source-over';
  }
}
