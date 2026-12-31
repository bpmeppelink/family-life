// Seizoenen en feestdagen in de tuin: de tekeningen krijgen per seizoen andere kleuren (bloesem, herfstblad, sneeuw),
// en op een feestdag staat er iets bijzonders klaar. Welke dag wat is, staat in kalender.js.
import { makeSprite, canvas, hash, vnoise, rng, PPM } from './pix.js';
import { conifer } from './flora.js';
import { SPOTS } from './garden.js';
import { amount } from './items.js';
import { portrait } from './portraits.js';
import { season, seasonNr, weekDay, year, feast } from './kalender.js';

const TUIN = 0, HUIS = 2, pick = (l) => l[Math.floor(Math.random() * l.length)];
const RUG = [11.3, 44.5], TREE = [16.9, 30.9], KIDS = [12.9, 46], FIRE = [17.4, 40.75], BOTTLE = [15.3, 30.6], SHOE = [15.9, 29.5];

// ---------- verkleuren ----------
const lum = (r, g, b) => (r * 0.3 + g * 0.59 + b * 0.11) / 255, green = (r, g, b) => g > r * 1.04 && g > b * 1.12 && g > 40;
function remap(img, fn) {
  const c = canvas(img.width, img.height), x = c.getContext('2d'); x.drawImage(img, 0, 0); const d = x.getImageData(0, 0, c.width, c.height), a = d.data, W = c.width;
  for (let i = 0, n = 0; i < a.length; i += 4, n++) if (a[i + 3] > 40) { const q = fn(a[i], a[i + 1], a[i + 2], n % W, Math.floor(n / W), a, i); if (q) { a[i] = q[0]; a[i + 1] = q[1]; a[i + 2] = q[2]; } }
  x.putImageData(d, 0, 0); return c;
}
const step = (ramp, v) => ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(v * ramp.length * 1.25)))];
const FALL = [[[70, 30, 24], [128, 52, 28], [186, 84, 32], [222, 124, 44], [244, 172, 74]], [[78, 48, 22], [138, 92, 28], [192, 138, 36], [226, 178, 56], [248, 216, 108]], [[66, 24, 28], [116, 34, 34], [168, 50, 40], [206, 82, 52], [236, 132, 80]]];
const FROST = [[52, 74, 92], [92, 118, 138], [160, 184, 206], [220, 232, 246], [250, 252, 255]];
// de grond: gras verkleurt helemaal, tegels en grind alleen hier en daar
const GROUND = [
  (r, g, b, x, y) => { // lente: fris gras met madeliefjes, narcissen en tulpen
    if (!green(r, g, b)) return null; const vers = [r * 1.1 + 16, g * 1.08 + 12, b * 0.98], a = x >> 2, c = y >> 2, h = hash(a, c, 311), veld = vnoise(x, y, 34, 312); if (lum(r, g, b) < 0.4 || h > (veld > 0.56 ? 0.09 : 0.03) || veld < 0.38) return vers;
    const i = x & 3, j = y & 3, col = [[255, 226, 72], [255, 255, 250], [240, 92, 132], [255, 160, 60]][Math.floor(h * 1331) % 4]; return (i === 1 || i === 2) && j < 2 ? col : i === 1 && j === 2 ? [46, 116, 44] : vers;
  },
  (r, g, b, x, y) => { // zomer: warm gras met droge plekken, klaprozen en korenbloemen
    if (!green(r, g, b)) return null; const droog = Math.max(0, vnoise(x, y, 40, 315) - 0.45) * 90, gras = [r * 1.05 + 14 + droog, g * 0.98 + droog * 0.35, b * 0.82], h = hash(x >> 2, y >> 2, 316);
    if (lum(r, g, b) < 0.4 || h > 0.022 || vnoise(x, y, 30, 317) < 0.5) return gras; const i = x & 3, j = y & 3; return (i === 1 || i === 2) && j < 2 ? [[226, 52, 40], [226, 52, 40], [88, 112, 226]][Math.floor(h * 1361) % 3] : i === 1 && j === 2 ? [40, 92, 36] : gras;
  },
  (r, g, b, x, y) => { // herfst: valer gras, met gevallen blad overal
    const h = hash(x >> 1, y >> 1, 321), n = vnoise(x, y, 26, 322); if (h < (n > 0.55 ? 0.1 : 0.02)) return FALL[Math.floor(h * 900) % 3][2 + (x + y) % 2];
    return green(r, g, b) ? [Math.min(255, r + 34), g * 0.93, b * 0.9] : null;
  },
  (r, g, b, x, y) => { // winter: sneeuw op het gras, plukken sneeuw op de tegels
    const l = lum(r, g, b); if (green(r, g, b)) return [200 + l * 66, 214 + l * 52, 236 + l * 24].map((v) => Math.min(252, v)); const n = vnoise(x, y, 17, 331) + (hash(x, y, 332) - 0.5) * 0.1;
    return n > 0.66 ? [226 + l * 24, 234 + l * 18, 248] : n > 0.6 ? [190, 204, 224] : null;
  },
];
// blaadjes en planten; seed verschilt per boom
const leaf = (nr, seed, tree) => (r, g, b, x, y) => {
  const l = lum(r, g, b); if (!green(r, g, b)) return null;
  if (nr === 3) return step(FROST, l * 1.12);
  if (nr === 2) return tree || seed % 3 === 0 ? step(FALL[seed % 3], l * 1.2) : [Math.min(255, r + 40), g * 0.94, b * 0.8];
  if (nr === 0) return [Math.min(255, r * 1.12 + 18), Math.min(255, g * 1.08 + 12), b * 0.95]; // jong, licht blad
  return null;
};
// laagje sneeuw bovenop: per kolom de bovenste pixels wit
function capped(img) {
  const c = canvas(img.width, img.height), x = c.getContext('2d'); x.drawImage(img, 0, 0); const d = x.getImageData(0, 0, c.width, c.height), a = d.data, W = c.width, H = c.height;
  for (let i = 0; i < W; i++) for (let j = 0; j < H; j++) if (a[(j * W + i) * 4 + 3] > 200) { const n = 2 + (hash(i >> 1, 7, W) > 0.5 ? 1 : 0); for (let k = 0; k < n && j + k < H * 0.6; k++) { const o = ((j + k) * W + i) * 4; if (a[o + 3] < 200) break; const q = k === n - 1 ? [196, 212, 234] : [250, 252, 255]; a[o] = q[0]; a[o + 1] = q[1]; a[o + 2] = q[2]; } break; }
  x.putImageData(d, 0, 0); return c;
}
// daken onder de sneeuw: alleen de pannen, niet de gevel
const roofed = (img, part, from = 0.1) => {
  const H = img.height * part, W = img.width, top = new Uint8Array(W * img.height), big = W > 100;
  remap(img, (r, g, b, x, y) => { const l = lum(r, g, b); if ((r > g * 1.45 && b < g * 0.77) || (big && b > r * 1.04 && l < (part < 0.7 ? 0.6 : 0.42) && y < img.height * (part < 0.7 ? 0.9 : 0.82)) || (part > 0.7 && big && r > g * 1.8 && y < img.height * 0.8) || (big && r > g * 1.8 && l < 0.235 && y < img.height * 0.93) || (l > from && y < H - 4 + hash(x >> 2, 1) * 8)) top[y * W + x] = 1; return null; });
  const near = (i, d) => top[i + d] || top[i + d * 2], all = (i) => top[i] || (big && ((near(i, 1) && near(i, -1)) || (near(i, W) && near(i, -W)))); // voegen tussen de pannen horen er ook bij
  return capped(remap(img, (r, g, b, x, y) => { const l = lum(r, g, b); return all(y * W + x) && vnoise(x, y, 13, 341) > 0.2 ? [Math.min(253, 190 + l * 90), Math.min(253, 205 + l * 75), Math.min(253, 230 + l * 40)] : null; }));
};

// ---------- tekeningen voor de feestdagen ----------
const rug = () => makeSprite(44, 24, (p) => {
  p.rect(0, 2, 44, 21, '#d85c10'); p.rect(0, 2, 44, 2, '#ffb060'); p.rect(2, 5, 40, 16, '#f88828'); for (let x = 2; x < 42; x += 6) p.rect(x, 5, 1, 16, '#e87018'); for (let x = 1; x < 44; x += 3) p.rect(x, 23, 1, 1, '#ffb060');
  p.rect(5, 6, 6, 5, '#8890a4'); p.rect(5, 6, 6, 1, '#e8ecf8'); p.rect(7, 5, 2, 1, '#2a2030'); p.rect(15, 5, 2, 8, '#c89030'); p.poly([[12, 5], [20, 5], [18, 0], [14, 0]], '#f8e0a0'); p.rect(24, 8, 8, 3, '#b83030'); p.rect(24, 6, 8, 2, '#3868b8'); p.rect(25, 4, 7, 2, '#409048'); p.rect(35, 7, 5, 6, '#58a8d8'); p.rect(35, 7, 5, 1, '#ffffff'); p.rect(40, 9, 1, 2, '#58a8d8');
  p.ellipse(9, 16, 3, 2, '#f4d8a0'); p.px(8, 15, '#2a2030'); p.px(11, 15, '#2a2030'); p.rect(18, 15, 7, 4, '#6a3a1c'); p.rect(18, 15, 7, 1, '#c08850'); p.rect(29, 15, 10, 4, '#7850a8'); p.rect(29, 15, 10, 1, '#c0a0e8');
});
const flags = (cols) => makeSprite(140, 13, (p) => { for (let i = 0; i < 20; i++) { const y = Math.round(Math.sin((((i % 10) + 0.5) / 10) * Math.PI) * 4); p.rect(i * 7, y, 7, 1, '#f4f0e4'); p.poly([[i * 7 + 1, y + 1], [i * 7 + 6, y + 1], [i * 7 + 3.5, y + 7]], cols[i % cols.length]); } });
const BULB = [['#ff5868', '#ffe070'], ['#58d068', '#ffffff'], ['#58b0ff', '#ffe070']];
const string = (f) => makeSprite(140, 10, (p) => { let px = 0, py = 0; for (let i = 0; i <= 28; i++) { const x = i * 5, y = Math.round(Math.sin(((i % 7) / 7) * Math.PI) * 5); if (i) p.line(px, py, x, y, '#2c4438'); px = x; py = y; } for (let i = 0; i < 28; i++) { const y = Math.round(Math.sin(((i % 7) / 7) * Math.PI) * 5); p.rect(i * 5, y + 1, 2, 3, BULB[i % 3][(i + f) % 4 === 0 ? 1 : 0]); } }, { outline: false });
const tree = (lit, f = 0) => { const base = capped(remap(conifer(5, 62), (r, g, b) => (lum(r, g, b) > 0.52 ? [236, 244, 255] : null))), c = canvas(base.width, base.height + 8), g = c.getContext('2d'); g.drawImage(base, 0, 8); if (!lit) return c;
  const r = (x, y, w, h, q) => { g.fillStyle = q; g.fillRect(x, y, w, h); }, m = c.width >> 1; for (let k = 0; k < 6; k++) { const y = 17 + k * 7, w = 3 + k * 2; for (let x = -w; x <= w; x++) if ((x & 1) === 0) r(m + x, y + Math.round((x / w) * 2), 1, 1, '#ffd860'); for (const s of [-1, 0, 1]) { const i = k * 3 + s, x = m + Math.round(s * w * 0.75) + (k & 1), q = BULB[(i + 3) % 3]; r(x - 1, y + 2, 3, 3, q[0]); r(x - 1, y + 2, 1, 1, '#ffffff'); if ((i + f) % 4 === 0) r(x - 1, y + 2, 3, 3, '#fff4b0'); } }
  r(m - 1, 3, 3, 9, '#ffd840'); r(m - 4, 6, 9, 3, '#ffd840'); r(m, 5, 1, 4, '#fffbd0'); return c; };
const present = () => makeSprite(12, 10, (p) => { p.rect(0, 3, 12, 7, '#d83048'); p.rect(0, 3, 12, 1, '#ff9098'); p.rect(5, 3, 2, 7, '#ffe070'); p.rect(2, 0, 3, 3, '#ffe070'); p.rect(7, 0, 3, 3, '#e8b030'); });
const kid = (coat, hat, lamp, f) => makeSprite(20, 25, (p) => {
  p.rect(3, 19, 3, 5, '#3c4468'); p.rect(7, 19, 3, 5, '#2c3454'); p.rect(3, 23, 3, 2, '#4a3426'); p.rect(7, 23, 3, 2, '#4a3426'); p.rect(2, 11, 9, 9, coat); p.rect(2, 11, 2, 8, '#ffffff55'); p.rect(6, 12, 1, 7, '#2a203055'); p.rect(3, 4, 8, 7, '#f4c09a'); p.rect(2, 1, 9, 4, hat); p.rect(2, 4, 9, 1, '#ffffff'); p.rect(5, 0, 3, 1, '#ffffff'); p.rect(5, 6, 1, 2, '#2a2030'); p.rect(8, 6, 1, 2, '#2a2030'); p.rect(6, 9, 2, f ? 1 : 2, '#a83040');
  p.rect(10, 13, 4, 2, coat); p.line(13, 13, 16, 7, '#b88850'); p.rect(16, 7, 1, 2, '#b88850'); const y = 9 + f; p.ellipse(16, y + 3, 3, 3, lamp); p.rect(14, y + 2, 2, 3, '#fff8c0'); p.rect(15, y, 3, 1, '#3a2a20'); p.rect(15, y + 6, 3, 1, '#3a2a20');
});
const flame = (f) => makeSprite(18, 17, (p) => { [[2, 7], [6, 12], [10, 10], [13, 6]].forEach(([x, h], i) => { const q = h + ((f + i * 2) % 4) - 1; p.rect(x, 16 - q, 3, q, '#f06018'); p.rect(x, 16 - q + 3, 3, Math.max(1, q - 4), '#f8a828'); p.rect(x + 1, 16 - (q >> 1), 1, q >> 1, '#fff0a0'); }); }, { outline: false });
const shoe = () => makeSprite(15, 11, (p) => { p.rect(0, 4, 6, 5, '#7c4a28'); p.rect(4, 6, 10, 3, '#7c4a28'); p.rect(0, 4, 6, 1, '#b87c48'); p.rect(6, 6, 6, 1, '#b87c48'); p.rect(0, 9, 14, 2, '#3a2418'); p.poly([[2, 5], [5, 5], [8, 0], [6, 0]], '#f08820'); p.rect(7, 0, 3, 1, '#58b040'); });
const bottle = () => makeSprite(7, 22, (p) => { p.rect(1, 12, 5, 10, '#2c7848'); p.rect(2, 9, 3, 3, '#2c7848'); p.rect(1, 12, 1, 9, '#8cdca0'); p.rect(3, 4, 1, 8, '#c89858'); p.rect(2, 1, 3, 6, '#e03848'); p.rect(3, 0, 1, 1, '#ffe070'); p.rect(2, 3, 3, 1, '#ffffff'); });
const EGGS = [['#f05c8c', '#ffe070'], ['#58b0f0', '#ffffff'], ['#f8c830', '#e85838'], ['#78d060', '#ffffff'], ['#b078e8', '#ffe070']];
const egg = (i) => makeSprite(8, 9, (p) => { const [a, b] = EGGS[i % 5]; p.ellipse(4, 5, 3, 3, a); p.rect(3, 0, 3, 3, a); p.rect(2, 1, 5, 2, a); p.rect(1, 4, 7, 1, b); for (let x = 1; x < 8; x += 2) p.px(x, 6, b); p.px(3, 2, '#ffffff'); });

// ---------- teksten ----------
const OPEN = {
  koningsdag: 'Sabina appt: Fijne Koningsdag, schat! Ik heb je oude troep op een kleedje gelegd, op de oprit bij je studio. Verkopen jij! En die lamp van je moeder ook.',
  pasen: 'Buurvrouw Anita: Vrolijk Pasen, buurman! Ik heb vannacht acht eieren in je tuin verstopt. Op mijn knieën, met een zaklamp. Zoek je ze allemaal?',
  midzomer: 'Buurman Manny: Vanavond is het midzomerfeest, man. Steek na zessen de vuurkorf bij je loungebank aan. Wij nemen de marshmallows mee.',
  maarten: 'Buurvrouw Anita: Het is Sint-Maarten! Vanaf vijf uur komen de kinderen zingen op je oprit. Zorg dat je iets lekkers hebt, anders zingen ze door.',
  sinterklaas: 'Sabina appt: Vanavond je schoen zetten, Frans! Bij de kachel. En stop er een wortel in voor het paard, geen biertje.',
  kerst: 'Sabina belt: Vrolijk kerstfeest, lieverd! Er staat een boom in het gras. Versier jij hem? De piek hoort bovenop. Bovenóp, Frans.',
  oudjaar: 'Buurman Manny: Laatste dag van het jaar, buurman! Er staan vijf vuurpijlen voor je klaar in het gras. Afsteken vanaf acht uur. Ver weg van mijn planten graag.',
};
const JUNK = ['je broodrooster met maar één gleuf', 'de schemerlamp van je moeder', 'drie boeken over vissen', 'een mok met "Beste oom" erop', 'een pluchen aap met één oor', 'een houten kistje zonder sleutel', 'een paarse trui die nooit gepast heeft'];
const BUYERS = ['Buurvrouw Anita', 'Buurman Manny', 'Sem', 'Bakker Joost', 'Juf Marloes'];
const YES = ['Vooruit, omdat het Koningsdag is!', 'Je bent een echte marktkoopman, Frans.', 'Verkocht! Heb je er een tasje bij?'], NO = ['Zoveel? Daar koop ik een nieuwe voor. Dag!', 'Haha! Nee.', 'Dan geef ik het geld liever uit aan oranje tompoucen.'];
const SONG = 'Kinderen: Lampion, lampion, jij lijkt wel een kleine zon!\nFrans, doe open, wees niet flauw, want onze neuzen zijn al blauw!';
const FIREWORK = ['#ff5868', '#ffd840', '#58d068', '#58b0ff', '#e078ff', '#ffffff'];
const early = (h) => `Dat kan pas vanaf ${h}:00 uur.`;

export const ground = (img) => (GROUND[seasonNr()] ? remap(img, GROUND[seasonNr()]) : img); // voor grond die er later bij komt (land.js)

export class Season {
  constructor(game) {
    this.g = game; const f = game.floors[TUIN], f2 = game.floors[HUIS]; this.nr = -1; this.sparks = []; this.auto = 0;
    const skip = new Set([f.houseEntity, f.rackEntity, game.sky.win, game.lock, ...f.doors]);
    this.items = [...f.entities, ...f.overhead].filter((e) => !skip.has(e)).map((e) => ({ e, old: e.img, now: e.img, seed: Math.abs(Math.round(e.x * 7 + e.y * 3)) }));
    this.ground = f.groundCanvas;
    const add = (fl, img, at, o = {}) => fl.add(img, at[0], at[1], { alpha: 0, ...o });
    this.art = { boom: [0, 1, 2, 3].map((i) => tree(true, i)), kaal: tree(false), string: [0, 1, 2, 3].map(string), flame: [0, 1, 2, 3].map(flame), kids: [['#d84850', '#3878c8', '#ffb030'], ['#48a058', '#e8b030', '#ff7090'], ['#5868c8', '#d85838', '#70d0ff']].map((c) => [kid(...c, 0), kid(...c, 1)]), eggs: EGGS.map((_, i) => egg(i)) };
    this.p = {
      kleed: add(f, rug(), RUG, { base: 26, group: 'roof' }), oranje: add(f, flags(['#f88020', '#ffffff', '#f88020', '#e83838', '#ffffff', '#3868c8']), [14.5, 21.0], { base: 23.21, group: 'roof' }),
      licht: add(f, this.art.string[0], [14.5, 21.0], { base: 23.21, group: 'roof' }), boom: add(f, this.art.kaal, TREE), cadeau: add(f, present(), [TREE[0] + 1.0, TREE[1] + 0.15]),
      vuur: add(f, this.art.flame[0], [FIRE[0], FIRE[1] - 0.45], { base: FIRE[1] + 0.01, group: 'roof' }), fles: add(f, bottle(), BOTTLE), schoen: add(f2, shoe(), SHOE),
    };
    this.p.kids = [0, 1, 2].map((i) => add(f, this.art.kids[i][0], [KIDS[0] - 1.1 + i * 1.1, KIDS[1] - (i === 1 ? 0.25 : 0)]));
  }
  get s() { return this.g.state; }
  get id() { const f = feast(); return f ? f.id : ''; }
  get hour() { return this.s.time / 60; }
  get lit() { return seasonNr() === 3 && this.s.tree === year(); }
  // ---------- uiterlijk ----------
  visuals() {
    const nr = seasonNr(), f = this.g.floors[TUIN];
    if (nr !== this.nr) {
      this.nr = nr; f.groundCanvas = GROUND[nr] ? remap(this.ground, GROUND[nr]) : this.ground;
      for (const q of this.items) if (q.e.img === q.now) { q[nr] ||= this._dress(q, nr); q.now = q.e.img = q[nr]; }
    }
    const s = this.s, t = s.today, id = this.id, p = this.p, show = (e, on) => { e.alpha = on ? 1 : 0; };
    this.rug(); show(p.oranje, id === 'koningsdag'); show(p.licht, nr === 3); show(p.boom, nr === 3); show(p.cadeau, id === 'kerst' && this.lit && !t.cadeau);
    show(p.vuur, id === 'midzomer' && t.vuur); show(p.fles, id === 'oudjaar' && (t.pijl || 0) < 5); show(p.schoen, !!s.schoen); this.kids();
  }
  // het kleedje ligt er alleen zolang er nog iets te verkopen is, en 's avonds is het weg
  rug() { const on = this.id === 'koningsdag' && (this.s.today.markt || 0) < 4 && this.hour < 21; this.p.kleed.alpha = on ? 1 : 0; return on; }
  kids() { const on = this.id === 'maarten' && this.hour >= 17 && this.hour < 21.5 && !this.s.today.lied; for (const e of this.p.kids) e.alpha = on ? 1 : 0; return on; }
  _dress({ e, old, seed }, nr) {
    if (old.seizoen) return old.seizoen(nr); // bomen.js tekent elk seizoen zelf
    if (nr === 0 && old.lente) return old.lente;
    if (nr === 3 && e.group === 'shed' && old.height > 60) return roofed(old, 0.8, 0.27);
    if (nr === 1) return old; const big = old.width >= 40;
    if (old.leafy) { const c = remap(old, leaf(nr, seed, big)); return nr === 3 ? capped(c) : c; }
    if (nr === 3) return old.width > 100 && old.height > 100 ? roofed(old, 0.66) : old.height > 9 ? capped(remap(old, leaf(3, seed, big))) : old;
    if (nr === 2) return remap(old, (r, g, b) => (green(r, g, b) ? [Math.min(255, r + 26), g * 0.96, b * 0.85] : null));
    return old;
  }
  // de gevel wordt steeds opnieuw getekend (vieze ramen), dus de sneeuw gaat er elke keer weer op
  house(img) { return seasonNr() === 3 ? roofed(img, 0.72) : img; }
  lamps() {
    const L = [], P = PPM, on = (e) => e.alpha > 0.5; if (on(this.p.licht)) for (let i = 0; i < 4; i++) L.push([(11.2 + i * 2.2) * P, 21.6 * P, 26, [200, 130, 90]]);
    if (this.lit) L.push([TREE[0] * P, (TREE[1] - 1.8) * P, 46, [255, 200, 120]]); if (on(this.p.vuur)) L.push([FIRE[0] * P, (FIRE[1] - 0.8) * P, 74, [255, 158, 74]]);
    if (this.p.kids[0].alpha) this.p.kids.forEach((e, i) => L.push([e.x + 17, e.y + 13, 28, [[255, 190, 90], [255, 130, 150], [130, 210, 255]][i]])); return L;
  }
  // ---------- een nieuwe dag ----------
  morning() {
    const g = this.g, s = this.s; if (weekDay() === 1) g.hud.say(season().hello);
    if (s.schoen) { s.schoen = 0; s.coins += 20; s.seeds.boerenkool = (s.seeds.boerenkool || 0) + 2; s.seeds.spruitjes = (s.seeds.spruitjes || 0) + 1; s.happy = Math.min(100, s.happy + 12); g.hud.say('Er zit iets in je schoen! Een chocoladeletter H, 20 munten en zaadjes voor de winter. De wortel is weg. Er ligt wel een hoop stro op het kleed.'); }
    this.hello(); const f = feast(s.day + 1); if (f && !this.id) g.hud.say(`Morgen is het ${f.name}.`);
  }
  hello() { const s = this.s; if (this.id && s.feestje !== s.day) { s.feestje = s.day; this.g.hud.say(OPEN[this.id]); } }
  // ---------- wat je kunt doen ----------
  _joy(n, xp) { const g = this.g; this.s.happy = Math.min(100, this.s.happy + n); g._hearts(g.player.x, g.player.y - 34); g._gain(xp); g.saver.soon(); g._applyVisuals(); }
  _later(h) { this.g.sound.sfx('bad'); this.g.hud.msg(early(h), 2); }
  actions(add) {
    const g = this.g, s = this.s, t = s.today, id = this.id, h = this.hour; if (!id) return;
    if (this.rug()) add(TUIN, RUG, 1.4, 'Spullen verkopen', () => this._market());
    if (id === 'pasen') for (const [i, q] of this.eggs().entries()) if (!(t.eieren || []).includes(i)) add(TUIN, [q[0] / PPM, q[1] / PPM - 0.2], 0.7, 'Paasei pakken', () => this._egg(i));
    if (id === 'midzomer' && !t.vuur) add(TUIN, FIRE, 1.4, 'Vuurkorf aansteken', () => {
      if (h < 18) { this._later(18); return; } if (!s.wood) { g.sound.sfx('bad'); g.hud.msg('Je hebt geen hout. Haal het uit het houthok bij de containers.', 3); return; }
      g._work(1.2, 'dust', 'hand', () => { s.wood--; t.vuur = 1; this._joy(15, 10); g.hud.say(`Het vuur brandt! Jij pakt je gitaar, Anita zingt en Manny heeft een zak marshmallows bij zich. ${g.secret.quiet ? 'Patricia zwaait van een afstandje.' : 'Patricia schuift wel heel dicht tegen je aan.'}`); });
    });
    if (id === 'midzomer' && t.vuur && (t.mars || 0) < 3) add(TUIN, FIRE, 1.4, 'Marshmallow roosteren', () => g._work(1.6, 'sizzle', 'hand', () => { t.mars = (t.mars || 0) + 1; s.energy = Math.min(100, s.energy + 8); g.sound.sfx('eat'); this._joy(4, 3); g.hud.msg(['Goudbruin! Frans kan dit gewoon.', 'Die viel bijna in het vuur. Bijna.', 'Pikzwart van buiten, vloeibaar van binnen. Perfect.'][t.mars - 1], 3); }));
    if (id === 'maarten' && this.kids()) add(TUIN, KIDS, 1.6, 'Naar het liedje luisteren', () => this._song());
    if (id === 'sinterklaas' && !s.schoen) add(HUIS, SHOE, 0.8, 'Schoen zetten', () => {
      if (h < 17) { this._later(17); return; } if (!s.bag.wortel) { g.sound.sfx('bad'); g.hud.msg('Je hebt een wortel nodig voor het paard.', 2.5); return; }
      s.bag.wortel--; if (!s.bag.wortel) delete s.bag.wortel; s.schoen = s.day; g.sound.sfx('done'); this._joy(5, 5); g.hud.msg('Je schoen staat klaar, met een wortel erin. Nu gauw slapen!', 3);
    });
    if (id === 'kerst' && !this.lit) add(TUIN, TREE, 1.4, 'Kerstboom versieren', () => g._work(2.2, 'pop', 'hand', () => { s.tree = year(); g._confetti(); this._joy(12, 10); g.sound.sfx('quest'); g.hud.say('De lampjes branden! De piek staat een beetje scheef, maar dat hoort. Hé, er ligt een cadeautje onder de boom.'); }));
    if (id === 'kerst' && this.lit && !t.cadeau) add(TUIN, TREE, 1.4, 'Cadeautje openen', () => { t.cadeau = 1; s.energy = 100; s.bag.stamppot = (s.bag.stamppot || 0) + 2; g._confetti(); g.sound.sfx('quest'); this._joy(20, 10); g.hud.say('Twee borden stamppot van Anita en een gebreide trui van Sabina! Hij kriebelt, maar je bent meteen weer fit.\nSabina belt: En? Past hij?\nFrans: Als gegoten. Vooral de derde mouw.'); });
    if (id === 'oudjaar' && (t.pijl || 0) < 5) add(TUIN, BOTTLE, 1.3, `Vuurpijl afsteken (${5 - (t.pijl || 0)})`, () => {
      if (h < 20) { this._later(20); return; } t.pijl = (t.pijl || 0) + 1; this.rocket(BOTTLE[0] * PPM, (BOTTLE[1] - 1.2) * PPM); this._joy(3, 3); if (t.pijl === 5) g.hud.say('Dat was de laatste vuurpijl. Al je vingers zitten er nog aan. Om middernacht barst het hele dorp los!');
    });
  }
  // kleedje: verkopen, of gokken op een betere prijs
  _market() {
    const g = this.g, t = this.s.today, n = t.markt || 0, r = rng(this.s.day * 131 + n * 17 + 5); r(); r(); const thing = JUNK[(this.s.day + n * 2) % JUNK.length], who = BUYERS[(this.s.day + n) % BUYERS.length], bid = 3 + Math.floor(r() * 4), more = bid + 4;
    const sell = (c, line) => { t.markt = n + 1; this.s.coins += c; g.sound.sfx('coin'); this._joy(4, 3); g.hud.msg(`${who}: ${line}\nJe krijgt ${c} munten.${n === 3 ? ' Je kleedje is leeg!' : ''}`, 3.5); };
    g.hud.menus.ask(`${who} wil ${thing} kopen en biedt ${bid} munten.`, [{ label: `Verkocht voor ${bid}!`, fn: () => sell(bid, pick(YES)) }, { label: `Ik wil er ${more} voor`, fn: () => { if (Math.random() < 0.5) sell(more, pick(YES)); else { t.markt = n + 1; g.sound.sfx('bad'); g.hud.msg(`${who}: ${pick(NO)}${n === 3 ? '\nJe pakt je kleedje weer in.' : ''}`, 3.5); g.saver.soon(); } } }, { label: 'Ik stop ermee', fn: () => { t.markt = 4; g.hud.msg('Je pakt je kleedje weer in.', 2.5); g.saver.soon(); } }], portrait(who.split(' ').pop()));
  }
  // acht eieren op plekken waar je echt bij kunt
  eggs() {
    const s = this.s; if (this._eggDay === s.day) return this._eggs; this._eggDay = s.day; const g = this.g, f = g.floors[TUIN], w = f.w >> 1, seen = new Uint8Array(w * (f.h >> 1)), q = [[(SPOTS.start[0] * PPM) >> 1, (SPOTS.start[1] * PPM) >> 1]], r = rng(s.day * 997 + 13), out = [];
    while (q.length) { const [a, b] = q.pop(), k = b * w + a; if (seen[k] || !g._fits(f, a * 2, b * 2)) continue; seen[k] = 1; q.push([a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]); }
    for (let i = 0; i < 3000 && out.length < 8; i++) { const x = Math.round((9 + r() * 12) * 8) * 2, y = Math.round((24.2 + r() * 20) * 8) * 2; if (seen[(y >> 1) * w + (x >> 1)] && !g.farm.get(x >> 4, y >> 4) && !out.some((o) => Math.hypot(o[0] - x, o[1] - y) < 50)) out.push([x, y]); }
    return this._eggs = out;
  }
  _egg(i) {
    const g = this.g, s = this.s, t = s.today; t.eieren = [...(t.eieren || []), i]; const n = t.eieren.length, all = this.eggs().length; g.sound.sfx('pop'); this._joy(1, 2);
    if (n < all) { g.hud.msg(`Paasei gevonden! Nog ${all - n}.`, 1.8); return; }
    s.coins += 20; s.happy = Math.min(100, s.happy + 12); g._confetti(); g.sound.sfx('quest'); g.hud.say('Alle paaseieren gevonden! Je krijgt 20 munten.\nBuurvrouw Anita: Knap hoor! Vorig jaar vond ik er in augustus nog eentje.');
  }
  _song() {
    const g = this.g, s = this.s, give = (k, happy, xp, text) => () => { if (k === 'munten') s.coins -= 3; else { s.bag[k]--; if (!s.bag[k]) delete s.bag[k]; } s.today.lied = 1; g.sound.sfx('quest'); this._joy(happy, xp); g.hud.say(text); };
    const o = []; if (s.coins >= 3) o.push({ label: 'Snoep (3 munten)', fn: give('munten', 15, 10, 'Kinderen: Dank u wel, meneer Frans! U bent de liefste van de hele straat!') });
    for (const [k, happy, text] of [['peer', 14, 'Kinderen: Een peer! Die is lekker zoet. Dank u wel!'], ['wortel', 8, 'Kinderen: Een wórtel?!\nSem: Die bewaar ik wel voor het paard van Sinterklaas.']]) if (s.bag[k]) o.push({ label: `${amount(1, k)[0].toUpperCase()}${amount(1, k).slice(1)}`, fn: give(k, happy, 8, text) });
    o.push({ label: 'Straks' }); g.hud.menus.ask(SONG, o);
  }
  // ---------- vuurwerk ----------
  rocket(x, y, high = 84) { this.sparks.push({ x, y, vx: (Math.random() - 0.5) * 10, vy: -high / 0.8, t: 0.8, c: '#ffe8a0', up: true }); if (this.g.floorIdx === TUIN) this.g.sound.sfx('dust'); }
  _burst(q) {
    const c = pick(FIREWORK), d = pick(FIREWORK), n = 34; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, v = i % 2 ? 46 : 28; this.sparks.push({ x: q.x, y: q.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 1 + Math.random() * 0.5, c: i % 2 ? c : d }); }
    if (this.g.floorIdx === TUIN) this.g.sound.thunder(0);
  }
  update(dt) {
    const g = this.g, s = this.s; if (g.phase !== 'play' || !s.chores) return; const id = this.id, t = g.t, p = this.p; this.rug();
    if (p.licht.alpha) p.licht.img = this.art.string[Math.floor(t * 1.5) % 4]; if (p.boom.alpha) p.boom.img = this.lit ? this.art.boom[Math.floor(t * 1.5) % 4] : this.art.kaal; if (p.vuur.alpha) p.vuur.img = this.art.flame[Math.floor(t * 9) % 4];
    if (id === 'maarten' && this.kids()) p.kids.forEach((e, i) => { e.img = this.art.kids[i][Math.floor(t * 2.4 + i * 0.6) % 2]; });
    if (id === 'oudjaar') {
      const h = this.hour, out = g.floorIdx === TUIN; if (h >= 24 && !s.today.nieuw) { s.today.nieuw = 1; s.happy = Math.min(100, s.happy + 10); g._confetti(); g.hud.say('Gelukkig nieuwjaar, Frans! ♥\nSabina belt: Gelukkig nieuwjaar, lieverd! Ik hoor het knallen tot hier. Dit jaar hang jij dat plankje op, hè?'); }
      this.auto -= dt; if (h >= 20 && out && this.auto <= 0) { const wild = h >= 24 && h < 25; this.auto = wild ? 0.5 + Math.random() * 0.7 : 7 + Math.random() * 8; this.rocket(g.cam.x + Math.random() * g.vw, g.cam.y + g.vh * 0.62, g.vh * (0.3 + Math.random() * 0.2)); }
    }
    for (const q of [...this.sparks]) { q.t -= dt; q.x += q.vx * dt; q.y += q.vy * dt; if (!q.up) { q.vy += 26 * dt; q.vx *= 1 - dt; } else if (q.t <= 0) this._burst(q); } this.sparks = this.sparks.filter((q) => q.t > 0);
  }
  actors(cx, cy) {
    if (this.id !== 'pasen') return []; const got = this.s.today.eieren || [];
    return this.eggs().map(([x, y], i) => ({ base: y, i, drawFn: (ctx) => ctx.drawImage(this.art.eggs[i % 5], x - 5 - cx, y - 9 - cy) })).filter((q) => !got.includes(q.i));
  }
  draw(ctx, cx, cy) { if (this.g.floorIdx !== TUIN) return; for (const q of this.sparks) { ctx.globalAlpha = Math.min(1, q.t * 2); ctx.fillStyle = q.c; const x = Math.round(q.x - cx), y = Math.round(q.y - cy); ctx.fillRect(x, y, 2, 2); if (q.up) { ctx.fillStyle = '#ff9040'; ctx.fillRect(x, y + 2, 1, 4); } else ctx.fillRect(Math.round(x - q.vx * 0.04), Math.round(y - q.vy * 0.04), 1, 1); } ctx.globalAlpha = 1; }
}
