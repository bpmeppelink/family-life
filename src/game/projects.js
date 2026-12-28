// Grote aankopen om voor te sparen. Alles wat je koopt, zie je meteen staan en verandert ook echt iets in het spel.
import { makeSprite, canvas, PPM, hex, mix } from './pix.js';
import { PLOT, BEDS, inPlot } from './garden.js';

const TUIN = 0, HUIS = 2, STUDIO = 3;
export const PLANS = {
  sproeier: { name: 'Tuinsproeier', price: 150, text: 'Geeft het moestuintje in het gras elke ochtend vanzelf water.', done: 'De sproeier staat bij het moestuintje in het gras. Daar hoef je geen water meer te geven!' },
  truus: { name: 'Kip Truus', price: 300, text: 'Een derde kip. Zo krijg je elke dag een ei extra.', done: 'Tok! Truus is ingetrokken bij Henny en Kakel. Ze is nog wat verlegen.' },
  maaier: { name: 'Robotmaaier', price: 450, text: 'Rijdt overdag door de tuin en haalt zelf het onkruid weg.', done: 'De robotmaaier rijdt! De kippen vertrouwen het nog niet helemaal.' },
  disco: { name: 'Lichtshow', price: 600, text: 'Een discobol in de studio. Van muziek maken word je twee keer zo blij.', done: 'Er hangt een discobol in je studio. Zet de buren maar vast oordoppen klaar!' },
  oven: { name: 'Pizzaoven', price: 700, text: 'Voor op het terras. Pizza geeft heel veel energie en geluk.', done: 'De pizzaoven staat op het terras. Voor een pizza heb je twee tomaten en een ei nodig.' },
  kas: { name: 'Kas', price: 1000, text: 'Komt over de tomatenbak. Alles groeit daar twee keer zo snel.', done: 'De kas staat over de tomatenbak. Alles groeit daar nu twee keer zo snel!' },
  keuken: { name: 'Nieuwe keuken', price: 1800, text: 'Een perfect gerecht is genoeg voor drie porties in plaats van twee.', done: 'Wat een keuken! Kook je perfect, dan heb je nu genoeg voor drie porties.' },
  hottub: { name: 'Hottub', price: 3500, text: 'Voor in de studio. Eén keer per dag word je er helemaal fit en gelukkig van.', done: 'De hottub staat in de studio en het water is al warm. Zwembroek aan!' },
};
export const PLAN_KEYS = Object.keys(PLANS);
export const OVEN = [11.95, 25.6], TUB = [11.7, 9.7];
const GLASS = BEDS[1], inGlass = (x, y) => x >= GLASS[0] && x < GLASS[0] + 2 && y >= GLASS[1] && y < GLASS[1] + 2;
const TUB_SAY = ['Aaah. Bubbels op precies de goede plek.', 'Hans sluit zijn ogen. Heel even bestaat er geen afwas.', 'Dit is het leven. Alleen een biertje ontbreekt nog.', 'Je vingers worden rimpelig. Dat hoort erbij.'];

// ---------- tekeningen ----------
const sprinkler = () => makeSprite(12, 12, (p) => { p.rect(1, 9, 10, 2, '#3a5a9c'); p.rect(1, 9, 10, 1, '#78a8ec'); p.rect(5, 3, 2, 6, '#a4acc0'); p.rect(5, 3, 1, 6, '#ffffff'); p.rect(2, 1, 8, 3, '#e8a828'); p.rect(2, 1, 8, 1, '#fff0a0'); p.px(2, 3, '#a86c18'); p.px(9, 3, '#a86c18'); });
const mower = (left) => makeSprite(18, 12, (p) => {
  const X = (x, w) => (left ? 18 - x - w : x), r = (x, y, w, h, c) => p.rect(X(x, w), y, w, h, c);
  r(1, 3, 15, 7, '#2c303c'); r(2, 1, 11, 6, '#e87820'); r(3, 1, 9, 2, '#ffc070'); r(2, 6, 11, 1, '#a84c10'); r(13, 4, 4, 4, '#4c5468'); r(14, 5, 2, 2, '#a8f0ff'); r(6, 3, 3, 2, '#c02818'); r(1, 7, 5, 5, '#16181e'); r(2, 8, 3, 3, '#808898'); r(12, 9, 3, 3, '#16181e');
});
const oven = (f) => makeSprite(26, 38, (p) => {
  p.rect(16, 0, 5, 11, '#5c6070'); p.rect(16, 0, 2, 11, '#9ca4b8'); p.rect(15, 0, 7, 2, '#3a3e4c');
  p.ellipse(13, 15, 12, 10, '#a85a38'); p.ellipse(12, 14, 11, 9, '#cc7c50'); p.ellipse(10, 11, 7, 5, '#e8a070'); p.rect(0, 16, 26, 9, '#cc7c50'); p.rect(22, 15, 4, 10, '#a05434');
  for (const [x, y] of [[4, 9], [11, 6], [18, 9], [2, 15], [20, 18], [2, 21], [22, 22]]) p.rect(x, y, 4, 1, '#94492c');
  p.rect(6, 13, 14, 12, '#7a4430'); p.ellipse(13, 17, 5, 5, '#1c1014'); p.rect(8, 17, 11, 7, '#1c1014'); p.rect(8, 22, 11, 2, '#6c2414');
  [[9, 3], [12, 5], [15, 4]].forEach(([x, h], i) => { const q = h + ((f + i) % 3) - 1; p.rect(x, 23 - q, 3, q, '#f06818'); p.rect(x + 1, 24 - q, 1, q - 1, '#ffe060'); });
  p.rect(0, 25, 26, 3, '#d8d4c8'); p.rect(0, 25, 26, 1, '#ffffff'); p.rect(1, 28, 24, 10, '#8c8478'); p.rect(4, 30, 18, 8, '#2a2220');
  for (const [x, y] of [[5, 34], [10, 34], [15, 34], [7, 31], [13, 31]]) { p.ellipse(x + 2, y + 2, 2, 1, '#8a5a30'); p.rect(x + 1, y + 1, 2, 1, '#e8b878'); }
});
// kas: spanten en glas met strepen licht; de planten blijven erdoorheen te zien
const greenhouse = () => makeSprite(42, 58, (p, W, H) => {
  const w = '#f4f8f4', d = '#a8bcb4', pane = 'rgba(190,236,240,0.20)', hi = 'rgba(255,255,255,0.42)';
  p.poly([[1, 17], [21, 1], [41, 17]], pane); p.rect(1, 17, 40, H - 18, pane);
  for (const [x, y, n] of [[5, 24, 9], [26, 22, 9], [8, 42, 7], [30, 41, 8]]) for (let i = 0; i < n; i++) p.rect(x + n - i, y + i, 2, 1, hi);
  p.line(0, 17, 21, 0, w); p.line(1, 18, 21, 1, d); p.line(41, 17, 21, 0, w); p.line(40, 18, 21, 1, d);
  for (const x of [0, 20, 40]) { p.rect(x, x === 20 ? 1 : 17, 2, H, w); p.rect(x + 1, x === 20 ? 2 : 18, 1, H, d); }
  for (const y of [17, 36]) { p.rect(0, y, W, 2, w); p.rect(0, y + 1, W, 1, d); }
  p.rect(0, H - 4, W, 4, '#c8d4cc'); p.rect(0, H - 4, W, 1, '#ffffff'); p.rect(0, H - 1, W, 1, '#7c908a'); p.rect(17, 40, 2, 4, '#e8a828');
}, { outline: false });
const TW = 52;
const tubBack = () => makeSprite(TW, 24, (p) => { // kuip van bovenaf: houten rand
  p.ellipse(26, 12, 25, 11, '#5c3418'); p.ellipse(26, 11, 25, 11, '#b87440'); p.ellipse(26, 10, 24, 10, '#e0a468'); p.ellipse(26, 11, 22, 9, '#7c4824'); p.ellipse(26, 13, 21, 8, '#2c88b8');
});
const water = (f) => makeSprite(44, 18, (p) => {
  p.ellipse(22, 9, 20, 8, '#38a0cc'); p.ellipse(22, 10, 18, 6, '#58c0e0');
  for (let i = 0; i < 22; i++) { const a = i * 2.4, r = 0.35 + ((i * 7 + f * 3) % 10) / 16, x = 22 + Math.cos(a) * 19 * r, y = 9 + Math.sin(a) * 7 * r, big = (i + f) % 3 === 0; p.rect(x, y, big ? 3 : 2, big ? 2 : 1, '#c8f4ff'); p.px(x, y, '#ffffff'); }
}, { outline: false });
const tubFront = () => makeSprite(TW, 24, (p) => { // duigen aan de voorkant, over Hans heen
  for (let x = 1; x < TW - 1; x++) { const q = Math.sqrt(Math.max(0, 1 - ((x - 25.5) / 25.5) ** 2)), y = Math.round(q * 9), k = x % 6; p.rect(x, y, 1, 14, k === 0 ? '#6c3c1c' : k === 1 ? '#d89458' : '#b06c38'); p.rect(x, y, 1, 2, '#f0bc80'); p.rect(x, y + 4, 1, 1, '#8890a4'); p.rect(x, y + 11, 1, 1, '#8890a4'); }
});
const duck = () => makeSprite(8, 7, (p) => { p.rect(1, 3, 6, 3, '#ffd830'); p.rect(4, 0, 3, 4, '#ffd830'); p.rect(1, 3, 3, 1, '#fff4a0'); p.px(5, 1, '#201818'); p.rect(7, 2, 1, 1, '#f07820'); });
const ball = (f) => makeSprite(17, 26, (p) => { p.rect(8, 0, 1, 10, '#50586c'); for (let y = -7; y <= 7; y++) for (let x = -7; x <= 7; x++) if (x * x + y * y < 54) p.px(8 + x, 17 + y, ['#7c88a8', '#b8c4dc', '#ffffff', '#98a8c8'][((x + 8 + f) >> 1) * 3 + ((y + 8) >> 1) * 5 & 3]); });
// nieuwe kleuren over de bestaande kasten: donkergroene deurtjes, marmeren blad, messing knopjes en een stalen koelkast
const lum = (c) => (c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11) / 255;
const ramp = (list, v) => { const q = Math.max(0, Math.min(0.999, v)) * (list.length - 1), i = Math.floor(q); return mix(hex(list[i]), hex(list[i + 1]), Math.round((q - i) * 3) / 3); };
const GREEN = ['#143c34', '#1c5448', '#28705c', '#3c8c70'], STONE = ['#d0ccc8', '#ece8e4', '#ffffff'], STEEL = ['#5c6878', '#94a0b0', '#c8d4e0', '#f4faff'];
const LOOK = {
  kast: (c, l) => (Math.max(...c) - Math.min(...c) > 40 ? null : l > 0.6 ? ramp(GREEN, (l - 0.6) / 0.36) : l > 0.13 ? ramp(STONE, l * 2) : null),
  fornuis: (c, l) => (c[2] > c[0] * 1.5 || l > 0.6 ? null : l > 0.1 ? ramp(['#7c1c20', '#b43430', '#e86850'], (l - 0.1) * 3) : null),
  koelkast: (c, l) => (l > 0.2 ? ramp(STEEL, (l - 0.3) / 0.7) : null),
  buffet: (c, l) => (c[0] > c[1] * 1.45 && c[2] > c[1] ? ramp(GREEN, l * 2.4) : null),
  muur: (c) => (c[0] > c[1] + 24 && c[0] < 200 && Math.abs(c[1] - c[2]) < 14 ? mix(c, [232, 216, 176], 0.7) : null),
};
function paint(img, fn) { const c = canvas(img.width, img.height), g = c.getContext('2d'); g.drawImage(img, 0, 0); const d = g.getImageData(0, 0, c.width, c.height), a = d.data; for (let i = 0; i < a.length; i += 4) if (a[i + 3] > 200) { const q = [a[i], a[i + 1], a[i + 2]], n = fn(q, lum(q)); if (n) [a[i], a[i + 1], a[i + 2]] = n; } g.putImageData(d, 0, 0); return c; }

// plaatjes voor de winkel
export function planImg(k, g) {
  if (k === 'truus') return g.chickens.frames.zwart[0];
  if (k === 'hottub') return makeSprite(TW, 40, (p, w, h, c) => { c.drawImage(tubBack(), -1, 3); c.drawImage(water(1), 3, 7); c.drawImage(tubFront(), -1, 14); c.drawImage(duck(), 30, 11); });
  if (k === 'keuken') return makeSprite(30, 30, (p) => { p.rect(0, 0, 30, 9, '#e8dcb8'); p.rect(3, 2, 10, 1, '#b87440'); for (const x of [4, 8]) p.rect(x, 3, 3, 4, '#d88848'); p.rect(0, 9, 30, 4, '#f8f4f0'); p.rect(0, 12, 30, 1, '#b8b4b0'); p.rect(0, 13, 30, 17, '#28705c'); for (const x of [0, 10, 20]) { p.rect(x, 13, 1, 17, '#143c34'); p.rect(x + 2, 15, 6, 12, '#3c8c70'); p.rect(x + 7, 20, 1, 3, '#f0c040'); } p.rect(18, 4, 6, 5, '#c83430'); p.rect(18, 4, 6, 1, '#f08070'); p.rect(24, 5, 3, 1, '#7c1c20'); });
  return { sproeier: sprinkler, maaier: () => mower(false), disco: () => ball(0), oven: () => oven(0), kas: greenhouse }[k]();
}

export class Projects {
  constructor(game) {
    this.g = game; const [f0, , f2, f3] = game.floors;
    this.ovens = [0, 1, 2].map(oven); this.waters = [0, 1, 2, 3, 4, 5].map(water); this.balls = [0, 1, 2, 3].map(ball); this.mowers = [mower(false), mower(true)];
    this.e = {
      sproeier: [f0.add(sprinkler(), PLOT[0] - 0.55, PLOT[1] + 1.2, { alpha: 0 })],
      oven: [f0.add(this.ovens[0], OVEN[0], OVEN[1], { alpha: 0 })],
      kas: [f0.addOverhead(greenhouse(), GLASS[0] + 1, GLASS[1] + 2.3, { alpha: 0 })],
      maaier: [f0.add(this.mowers[0], 17, 29.4, { alpha: 0 })],
      hottub: [f3.add(tubBack(), TUB[0], TUB[1] - 0.6, { base: TUB[1] - 1.4, alpha: 0 }), f3.add(this.waters[0], TUB[0], TUB[1] - 0.72, { base: TUB[1] - 1.39, alpha: 0 }), f3.add(tubFront(), TUB[0], TUB[1], { base: TUB[1], alpha: 0 }), f3.add(duck(), TUB[0] + 0.85, TUB[1] - 1.05, { base: TUB[1] - 1.38, alpha: 0 })],
      disco: [f3.addOverhead(this.balls[0], 8.62, 3.5, { alpha: 0 })],
    };
    // de keukenkasten staan al op de kaart: zoek ze op en maak er een tweede versie van
    const near = (x, y) => f2.entities.find((q) => Math.abs(q.x + q.img.width / 2 - x * PPM) < 3 && Math.abs(q.y + q.img.height - y * PPM) < 3);
    this.kitchen = [['kast', 3.3, 28.6], ['fornuis', 2.9, 28.65], ['kast', 1.35, 30.7], ['kast', 1.35, 31.4], ['koelkast', 6.2, 28.5], ['buffet', 7.4, 28.45], ['muur', 5.375, 27.625]].map(([k, x, y]) => ({ k, e: near(x, y) })).filter((q) => q.e).map((q) => ({ e: q.e, old: q.e.img, look: LOOK[q.k] }));
  }
  get s() { return this.g.state; }
  has(k) { return !!(this.s.plan && this.s.plan[k]); }
  glass(t) { return this.has('kas') && inGlass(t.tx, t.ty); } // in de kas is het altijd het goede seizoen
  visuals() {
    for (const [k, l] of Object.entries(this.e)) for (const e of l) e.alpha = this.has(k) ? 1 : 0;
    for (const q of this.kitchen) q.e.img = this.has('keuken') ? (q.nieuw ||= paint(q.old, q.look)) : q.old;
    const [f0, , , f3] = this.g.floors;
    if (this.has('oven') && !this.solidOven) { this.solidOven = true; f0.block([OVEN[0] - 0.7, OVEN[1] - 0.55, OVEN[0] + 0.7, OVEN[1]]); }
    if (this.has('hottub') && !this.solidTub) { this.solidTub = true; f3.block([TUB[0] - 1.55, TUB[1] - 1.5, TUB[0] + 1.55, TUB[1]]); }
  }
  buy(k) {
    const g = this.g, s = this.s, q = PLANS[k], price = g.score.price(q.price); if (this.has(k) || s.coins < price) return;
    s.coins -= price; s.plan = { ...s.plan, [k]: s.day }; if (k === 'truus') { s.chickens = [s.chickens[0], s.chickens[1], true]; }
    g.sound.sfx('quest'); g._applyVisuals(); g.hud.menus.close(); g._confetti(); g.hud.say(q.done); g._gain(40); g.saver.soon();
  }
  // 's nachts: de kas laat planten een dag extra groeien, de sproeier maakt het moestuintje nat
  night() {
    for (const t of this.g.farm.tiles.values()) {
      if (this.has('kas') && t.crop && t.grew && inGlass(t.tx, t.ty)) t.age++;
      if (this.has('sproeier') && inPlot(t.tx, t.ty)) t.wet = true;
    }
  }
  actions(add) {
    const g = this.g, s = this.s;
    if (this.has('oven')) add(TUIN, OVEN, 1.3, 'Pizza bakken', () => g.hud.menus.kitchen(true));
    if (this.has('hottub')) add(STUDIO, TUB, 1.9, 'In de hottub', () => this.soak());
    return s;
  }
  soak() {
    const g = this.g, p = g.player, s = this.s, back = [p.x, p.y, p.dir], first = !s.today.hottub; s.today.hottub = 1;
    p.x = TUB[0] * PPM; p.y = (TUB[1] - 0.45) * PPM; p.dir = 'down'; p.sit = p.bath = true; g.sound.sfx('water'); g.hud.msg(TUB_SAY[(s.day + (this.dips = (this.dips || 0) + 1)) % TUB_SAY.length], 4);
    g.busy = 5; g.busyTool = null; g._busyDone = () => {
      p.sit = p.bath = false; [p.x, p.y, p.dir] = back; g._hearts(p.x, p.y - 34);
      if (first) { s.energy = 100; s.happy = Math.min(100, s.happy + 20); g._gain(5); g.hud.msg('Je bent weer helemaal fit en je krijgt er een hartje bij.', 3); } else { s.happy = Math.min(100, s.happy + 2); g.hud.msg('Nog even nagenieten.', 2); }
    };
  }
  // Hans in bad: alleen zijn hoofd en schouders komen boven het water uit
  bather(sheet) {
    this.baths ||= new Map(); if (!this.baths.has(sheet)) this.baths.set(sheet, (() => { const c = canvas(18, 32), g = c.getContext('2d'); g.drawImage(sheet.downIdle, 0, 0, 18, 14, 0, 0, 18, 14); const r = (x, y, w, h, q) => { g.fillStyle = q; g.fillRect(x, y, w, h); }; r(5, 14, 8, 1, '#c88460'); r(2, 15, 14, 1, '#3c2418'); r(1, 16, 16, 14, '#3c2418'); r(3, 15, 12, 1, '#f4c09a'); r(2, 16, 14, 14, '#f0b48c'); r(3, 16, 4, 2, '#ffd8b8'); r(4, 21, 4, 1, '#d08c68'); r(10, 21, 4, 1, '#d08c68'); return c; })()); return this.baths.get(sheet);
  }
  _busyWeeds() { // ligt er een klusje om onkruid te wieden, dan laat de maaier dat voor Hans staan
    const g = this.g, s = this.s, w = (t) => t && t.ev === 'weed'; return w(g.regina.cur) || w(g.regina.offer) || w(g.pat.cur) || w(g.pat.offer) || s.orders.some((o) => o.ev === 'weed' && o.have < o.n);
  }
  update(dt) {
    const g = this.g, s = this.s, t = g.t; if (g.phase !== 'play' || !s.chores) return;
    if (this.has('oven')) this.e.oven[0].img = this.ovens[Math.floor(t * 7) % 3];
    if (this.has('disco')) this.e.disco[0].img = this.balls[Math.floor(t * 5) % 4];
    if (this.has('hottub')) { this.e.hottub[1].img = this.waters[Math.floor(t * 5) % 6]; if (g.floorIdx === STUDIO && Math.random() < dt * 5) g.particles.push({ x: (TUB[0] - 1.1 + Math.random() * 2.2) * PPM, y: (TUB[1] - 1.3) * PPM, vx: (Math.random() - 0.5) * 5, vy: -9 - Math.random() * 7, t: 1.1, c: '#e8f4ff' }); }
    if (this.has('sproeier') && g.floorIdx === TUIN && s.time < 9 * 60 && !g.weather.raining) for (let i = 0; i < 2; i++) { const a = t * 2.2 + i * Math.PI, e = this.e.sproeier[0]; g.particles.push({ x: e.x + 6, y: e.y + 2, vx: Math.cos(a) * 46, vy: -34 + Math.sin(a) * 14, t: 0.7, c: i ? '#d0f0ff' : '#8ac8ff' }); }
    if (this.has('maaier')) this._mow(dt);
    // zeg het een keer als je genoeg hebt gespaard
    this._w = (this._w || 0) + dt; if (this._w > 2) { this._w = 0; this._tell(); }
  }
  _tell() {
    const g = this.g, s = this.s, can = PLAN_KEYS.filter((k) => !this.has(k) && !(s.told || {})[k] && s.coins >= g.score.price(PLANS[k].price)); if (!can.length || s.quest.i < 6 || !g.regina._calm()) return;
    const k = can.at(-1); s.told = { ...s.told, ...Object.fromEntries(can.map((q) => [q, 1])) }; g.sound.sfx('coin'); g.hud.say(`Je hebt genoeg gespaard voor ${{ sproeier: 'een tuinsproeier', truus: 'een derde kip', maaier: 'een robotmaaier', disco: 'een lichtshow in de studio', oven: 'een pizzaoven', kas: 'een kas', keuken: 'een nieuwe keuken', hottub: 'een hottub' }[k]}!\nKijk in de winkel bij Grote plannen. Of spaar nog even door.`);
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
    if (g.floorIdx === TUIN && Math.hypot(p.x - m.x, p.y - m.y) < 15 && (p.x - m.x) * dx + (p.y - m.y) * dy > 0) return; // even wachten tot Hans weg is
    const free = (x, y) => !inPlot(Math.floor(x / PPM), Math.floor((y - 2) / PPM)) && [-6, 0, 6].every((q) => g.floors[TUIN].isWalk(x + q, y));
    const nx = m.x + (dx / d) * v, ny = m.y + (dy / d) * v, sx = Math.sign(dx) * v, sy = Math.sign(dy) * v;
    if (free(nx, ny)) { m.x = nx; m.y = ny; } else if (free(m.x + sx, m.y)) m.x += sx; else if (free(m.x, m.y + sy)) m.y += sy; else { m.no = m.w; m.tx = 0; }
    if (Math.abs(dx) > 2) e.img = this.mowers[dx < 0 ? 1 : 0]; e.x = Math.round(m.x - 10); e.y = Math.round(m.y - 12); e.base = m.y;
  }
  // gekleurde lichtvlekken in hele pixels, draaiend door de studio
  light(ctx, cx, cy) {
    if (this.g.floorIdx !== STUDIO || !this.has('disco')) return; const t = this.g.t, C = ['#7c1850', '#184c80', '#6c5410', '#146c40', '#4c2080'];
    ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < 26; i++) { const a = i * 2.399 + t * 0.35, r = 0.16 + ((i * 7) % 26) / 30, x = (9 + Math.cos(a) * 7.6 * r) * PPM - cx, y = (6.9 + Math.sin(a) * 3 * r) * PPM - cy; ctx.fillStyle = C[(i + Math.floor(t * 0.8)) % 5]; ctx.fillRect(Math.round(x) + 1, Math.round(y), 7, 5); ctx.fillRect(Math.round(x), Math.round(y) + 1, 9, 3); }
    ctx.globalCompositeOperation = 'source-over';
  }
}
