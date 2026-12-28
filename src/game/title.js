// Getekend startscherm: een zomerochtend in het Groninger land met je huis, de kippen en een eigen houten titel.
import { canvas, hash, makeSprite, rng, vnoise, mix, hex, rgb } from './pix.js';
import { RAMP, leaves, clump } from './art.js';
import { houseExterior } from './outdoor.js';
import { HW, KITCHEN_DOOR, LIVING_DOOR, KITCHEN_WIN, LIVING_WIN } from './garden.js';
import { roundTree, pearTree, hydrangea, bush, lavender } from './flora.js';
import { charSheet } from './sprites.js';
import { hen } from './chickens.js';
import { crate } from './sprites.js';

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const dither = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;

// eigen letters op een raster van 5 x 7 blokjes
const GLYPH = {
  F: ['#####', '#####', '##...', '####.', '####.', '##...', '##...'], A: ['.###.', '#####', '##.##', '##.##', '#####', '##.##', '##.##'],
  M: ['##...##', '###.###', '#######', '##.#.##', '##...##', '##...##', '##...##'], I: ['##', '##', '##', '##', '##', '##', '##'],
  L: ['##...', '##...', '##...', '##...', '##...', '#####', '#####'], Y: ['##.##', '##.##', '##.##', '.###.', '..##.', '..##.', '..##.'], E: ['#####', '#####', '##...', '####.', '##...', '#####', '#####'],
  H: ['##.##', '##.##', '##.##', '#####', '##.##', '##.##', '##.##'], P: ['####.', '##.##', '##.##', '####.', '##...', '##...', '##...'], O: ['.###.', '#####', '##.##', '##.##', '##.##', '#####', '.###.'],
};
// tekst als dikke planken-letters met lichte bovenkant, nerf en donkere rand
function lettering(text, u, ramp, seed, wobble = 1) {
  const r = rng(seed), gs = [...text].map((c) => (c === ' ' ? null : GLYPH[c]));
  const w = gs.reduce((a, g) => a + (g ? g[0].length * u + Math.ceil(u * 0.75 + 1.5) : u * 2.6), 0), H = 7 * u + 6 + wobble * 2;
  const mask = canvas(w + 6, H), m = mask.getContext('2d'); let x = 3;
  m.fillStyle = '#fff';
  const tops = [];
  for (const g of gs) {
    if (!g) { x += u * 2.6; continue; }
    const dy = 2 + Math.round(r() * 2 * wobble); tops.push([x, dy, g[0].length * u]);
    g.forEach((row, j) => [...row].forEach((q, i) => { if (q === '#') m.fillRect(x + i * u, dy + j * u, u, u); }));
    x += g[0].length * u + Math.ceil(u * 0.75 + 1.5);
  }
  const W = mask.width, src = m.getImageData(0, 0, W, H).data, on = (a, b) => a >= 0 && b >= 0 && a < W && b < H && src[(b * W + a) * 4 + 3] > 0;
  // hoeken een pixel afronden
  const solid = (a, b) => on(a, b) && !((!on(a - 1, b) && !on(a, b - 1)) || (!on(a + 1, b) && !on(a, b - 1)) || (!on(a - 1, b) && !on(a, b + 1)) || (!on(a + 1, b) && !on(a, b + 1)));
  const out = canvas(W + 6, H + 9), g = out.getContext('2d');
  const put = (a, b, c) => { g.fillStyle = c; g.fillRect(a + 3, b + 3, 1, 1); };
  for (let b = -3; b < H + 6; b++) for (let a = -3; a < W + 3; a++) { // schaduw en dikke rand
    let near = false; for (let dy = -2; dy <= 2 && !near; dy++) for (let dx = -2; dx <= 2; dx++) if (Math.abs(dx) + Math.abs(dy) < 4 && solid(a + dx, b + dy)) { near = true; break; }
    if (near) put(a, b, '#3a1810'); else if (solid(a, b - 3) || solid(a, b - 4) || solid(a - 1, b - 4) || solid(a + 1, b - 4) || solid(a, b - 5)) put(a, b, '#24101c');
  }
  for (let b = 0; b < H; b++) for (let a = 0; a < W; a++) {
    if (!solid(a, b)) continue;
    const k = (b - 2) / (7 * u); let c = ramp[Math.min(3, Math.max(0, Math.floor(k * 4 + dither(a, b) * 0.9)))];
    const grain = vnoise(a, b * 5, 13, seed); if (grain > 0.68) c = mix(hex(c), [140, 60, 10], 0.28);
    if (!solid(a, b - 1)) c = '#fffbe0'; else if (!solid(a, b - 2) || !solid(a - 1, b)) c = ramp[0]; else if (!solid(a, b + 1)) c = ramp[5]; else if (!solid(a, b + 2) || !solid(a + 1, b)) c = ramp[4];
    put(a, b, Array.isArray(c) ? rgb(c) : c);
  }
  out.tops = tops; return out;
}
const GOLD = ['#fff0a0', '#ffd85c', '#f8b838', '#ec9828', '#c8701c', '#8c4414'];

function cloud(w, seed) { // stapelwolk met lichte kop en blauwe onderkant
  const h = Math.round(w * 0.42), c = canvas(w, h), g = c.getContext('2d'), r = rng(seed), b = [];
  for (let i = 0; i < 11; i++) { const t = (i + 0.5) / 11; b.push([w * (0.1 + t * 0.8), h * (0.78 - Math.sin(t * Math.PI) * (0.28 + r() * 0.2)), h * (0.17 + Math.sin(t * Math.PI) * 0.16 + r() * 0.05)]); }
  for (let y = 0; y < h * 0.9; y++) for (let x = 0; x < w; x++) {
    let best = -1; for (const [cx, cy, rr] of b) { const dx = (x - cx) / rr, dy = (y - cy) / rr, d = dx * dx + dy * dy; if (d < 1) best = Math.max(best, -(dx * 0.4 + dy) + (1 - y / h) * 0.8); }
    if (best < 0 && !(y > h * 0.7 && x > w * 0.12 && x < w * 0.88)) { if (best === -1) continue; }
    const k = best + dither(x, y) * 0.35; g.fillStyle = k > 0.95 ? '#ffffff' : k > 0.45 ? '#f0f8fc' : k > 0 ? '#cce4f4' : '#a4cce8'; g.fillRect(x, y, 1, 1);
  }
  return c;
}
function cow(flip) { return makeSprite(15, 10, (p) => { const X = (x, w) => (flip ? 15 - x - w : x); p.rect(X(2, 10), 2, 10, 5, '#f4f0e8'); p.rect(X(4, 3), 2, 3, 3, '#2c2830'); p.rect(X(9, 2), 4, 2, 3, '#2c2830'); p.rect(X(11, 4), 1, 4, 3, '#2c2830'); p.rect(X(14, 1), 3, 1, 1, '#e8a898'); for (const x of [3, 5, 9, 11]) p.rect(X(x, 1), 7, 1, 3, '#c8c0b8'); }); }
function mill(f) { // molen; de wieken draaien in acht standen
  return makeSprite(44, 60, (p) => {
    p.poly([[15, 58], [18, 26], [26, 26], [29, 58]], '#7c5040'); p.poly([[22, 26], [26, 26], [29, 58], [23, 58]], '#5c3a38'); p.rect(12, 42, 20, 2, '#e8dcc0'); p.rect(20, 50, 4, 8, '#2c5c4c'); p.rect(20, 34, 3, 4, '#f0e4c0'); p.poly([[17, 26], [22, 17], [27, 26]], '#3c5868'); p.rect(20, 21, 4, 3, '#a8c0c8');
    for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 2 + (f / 8) * (Math.PI / 2), c = Math.cos(a), s = Math.sin(a); for (let t = 3; t < 20; t++) { p.px(22 + c * t, 22 + s * t, '#4a2c24'); if (t > 5) for (let q = 1; q < 4; q++) p.px(22 + c * t - s * q, 22 + s * t + c * q, (t + q) % 2 ? '#f4ecd4' : '#c8b490'); } }
  });
}
const church = () => makeSprite(34, 40, (p) => { // de kerk van Ezinge: stompe toren met een zadeldak, windvaan en een oranje pannendak
  p.rect(12, 28, 21, 11, '#b45448'); p.poly([[11, 28], [15, 19], [31, 17], [33, 28]], '#e07030'); for (let y = 20; y < 28; y += 2) p.rect(15, y, 17, 1, '#c05428'); for (const x of [15, 21, 27]) p.rect(x, 31, 2, 4, '#f8e8a8');
  p.rect(2, 16, 11, 23, '#cc6450'); p.rect(9, 16, 4, 23, '#a84c44'); p.poly([[1, 17], [4, 9], [10, 9], [13, 17]], '#a85430'); p.rect(3, 7, 2, 3, '#cc6450'); p.rect(10, 7, 2, 10, '#a84c44'); p.rect(5, 20, 2, 3, '#3c3040'); p.rect(4, 34, 3, 5, '#f8e8a8'); p.rect(7, 2, 1, 7, '#584858'); p.rect(6, 1, 3, 1, '#f0c040');
});

export class Title {
  constructor(cv) {
    this.cv = cv; this.t = 0;
    this.logo = lettering('FAMILY LIFE', 6, GOLD, 7); this._logoDecor();
    this.sheet = charSheet();
    this.hens = ['#f4f0e6', '#b86a30'].map((c) => [0, 1, 2].map((f) => hen(f, c)));
    this.mills = [...Array(8).keys()].map(mill); this.cows = [cow(false), cow(true)];
    this.clouds = [cloud(150, 3), cloud(96, 8), cloud(120, 14), cloud(64, 21)];
  }
  // klimop, bloemen, hart en een kip op de titel; daaronder een hangend bordje
  _logoDecor() {
    const L = this.logo, w = L.width, h = L.height, c = canvas(w + 24, h + 52), g = c.getContext('2d'); g.drawImage(L, 12, 16);
    const leaf = makeSprite(34, 24, (p) => { leaves(p, clump(16, 12, 14, 9, 4, 9, 0.5), RAMP.bright || RAMP.leaf, 3); for (const [x, y, q] of [[8, 9, '#ffffff'], [18, 6, '#f878a0'], [24, 13, '#ffffff'], [14, 15, '#f878a0']]) { p.rect(x - 1, y, 3, 1, q); p.rect(x, y - 1, 1, 3, q); p.px(x, y, '#f8d040'); } });
    g.drawImage(leaf, 0, h - 14); g.drawImage(leaf, w - 16, 6);
    const [x4, , w4] = L.tops[3]; g.drawImage(makeSprite(20, 20, (p, a, b, k) => k.drawImage(hen(0, '#f4f0e6'), 0, 0, 20, 20), { outline: false }), 12 + x4 + w4 / 2 - 8, 1);
    // bordje aan twee kettinkjes
    const s = lettering('HAPPY HOME', 2, ['#ffffff', '#fff4d8', '#ffe8b8', '#ffd890', '#f0b860', '#c88838'], 3, 0), sw = s.width + 18, sx = Math.round((c.width - sw) / 2), sy = h + 24;
    g.drawImage(makeSprite(sw, 22, (p) => { for (let y = 0; y < 22; y++) for (let x = 0; x < sw; x++) { const k = vnoise(x, y * 6, 16, 5); p.px(x, y, y === 0 ? '#e8a868' : y > 19 ? '#6a3818' : k > 0.62 ? '#9c5a2c' : '#b46c34'); } p.rect(0, 10, sw, 1, '#7c4420'); for (const x of [3, sw - 5]) for (const y of [3, 16]) { p.rect(x, y, 2, 2, '#ffe090'); p.px(x + 1, y + 1, '#a87830'); } }), sx, sy);
    for (const x of [sx + 14, sx + sw - 14]) for (let y = h + 12; y < sy + 2; y += 3) { g.fillStyle = '#3a2418'; g.fillRect(x - 1, y, 3, 3); g.fillStyle = '#e8b858'; g.fillRect(x, y, 1, 2); }
    g.drawImage(s, sx + 9, sy + 1); this.logoImg = c;
  }
  resize(W, H, S) {
    this.S = S; this.w = Math.ceil(W / S); this.h = Math.ceil(H / S); const { w, h } = this;
    const hz = this.hz = Math.round(h * 0.6);
    // lucht
    const sky = this.sky = canvas(w, h), g = sky.getContext('2d'), stops = [[0, '#142860'], [0.22, '#20509c'], [0.5, '#48a0dc'], [0.78, '#a0dcf0'], [1, '#fff0c0']].map(([a, c]) => [a, hex(c)]);
    const im = g.createImageData(w, hz + 10);
    for (let y = 0; y < hz + 10; y++) for (let x = 0; x < w; x++) {
      const k = Math.min(0.999, Math.max(0, Math.floor((y / hz) * 26 + dither(x, y)) / 26)); let i = 0; while (i < 3 && k > stops[i + 1][0]) i++;
      const c = mix(stops[i][1], stops[i + 1][1], (k - stops[i][0]) / (stops[i + 1][0] - stops[i][0])), o = (y * w + x) * 4; im.data[o] = c[0]; im.data[o + 1] = c[1]; im.data[o + 2] = c[2]; im.data[o + 3] = 255;
    }
    g.putImageData(im, 0, 0);
    const r = rng(5); this.stars = [...Array(46)].map(() => [Math.floor(r() * w), Math.floor(r() * h * 0.2), r() * 6, r() > 0.8]);
    // land: van blauwe boomranden in de verte naar groen weiland dichtbij
    const land = this.land = canvas(w, h), q = land.getContext('2d'), P = (x, y, ww, hh, c) => { q.fillStyle = Array.isArray(c) ? rgb(c) : c; q.fillRect(x, y, ww, hh); };
    const line = (y0, amp, sc, seed, cs) => { for (let x = 0; x < w; x++) { const t = Math.round(y0 - vnoise(x, 0, sc, seed) * amp - vnoise(x, 9, 7, seed + 1) * amp * 0.45); for (let y = t; y < y0 + 8; y++) P(x, y, 1, 1, y < t + 2 ? cs[0] : hash(x >> 1, y >> 1, seed) > 0.72 ? cs[0] : cs[1]); } };
    line(hz - 4, 26, 60, 2, ['#8cc4dc', '#78b0d0']); q.drawImage(church(), Math.round(w * 0.12), hz - 42);
    line(hz, 20, 38, 6, ['#6cae9c', '#549a90']);
    this.millAt = [Math.round(w * 0.42), hz - 56];
    line(hz + 5, 11, 22, 12, ['#5ca868', '#3c8c5c']);
    for (let y = hz + 4; y < h; y++) for (let x = 0; x < w; x++) { // weiland in banen met sloten
      const d = (y - hz - 4) / (h - hz - 4), band = Math.floor(Math.sqrt(d) * 9 + vnoise(x, y, 70, 3) * 0.7);
      let c = band % 2 ? [112, 190, 70] : [92, 172, 62]; c = mix([170, 214, 110], c, Math.min(1, d * 3)); const n = hash(x, y, 8); if (n > 0.965) c = mix(c, [210, 240, 120], 0.5); else if (n < 0.04) c = mix(c, [40, 110, 50], 0.45);
      P(x, y, 1, 1, c);
    }
    for (const [y, t] of [[hz + 14, 2], [hz + 30, 3]]) for (let x = 0; x < w * 0.74; x++) { const yy = y + Math.round(Math.sin(x / 60) * 2); P(x, yy, 1, 1, '#3c8848'); P(x, yy + 1, 1, t, hash(x >> 2, y) > 0.8 ? '#e8fcff' : '#68b8dc'); P(x, yy + 1 + t, 1, 1, '#a8dc70'); }
    // pad van voor naar de deur
    const hx = this.houseX = Math.round(w - 178), base = this.base = h - 26;
    for (let y = base - 4; y < h; y++) { const d = (y - base + 4) / 30, mid = hx + 92 - d * 60, half = 34 + d * 70; for (let x = Math.floor(mid - half - 4); x < mid + half + 4; x++) { const e = Math.abs(x - mid) + (vnoise(x, y, 6, 4) - 0.5) * 12; if (e > half) continue; const n = hash(x, y, 2); P(x, y, 1, 1, e > half - 3 ? '#c89850' : n > 0.95 ? '#fce8b0' : n < 0.05 ? '#c89850' : '#ecc878'); } }
    // huis en groen
    const sh = houseExterior(HW, 5, { kitchenDoor: KITCHEN_DOOR, livingDoor: LIVING_DOOR, kitchenWin: KITCHEN_WIN, livingWin: LIVING_WIN }, null), hc = canvas(sh.width, sh.height), hg = hc.getContext('2d');
    hg.drawImage(makeSprite(14, 30, (p) => { for (let y = 3; y < 30; y++) for (let x = 0; x < 14; x++) p.px(x, y, (y % 4 === 0 || (x + (y >> 2) % 2 * 3) % 6 === 0) ? '#c89880' : x > 9 ? '#8c3c30' : '#b85440'); p.rect(-1, 1, 16, 3, '#e8d8c0'); p.rect(-1, 3, 16, 1, '#a08c78'); }), 88, 34);
    hg.drawImage(sh, 0, 0); hg.clearRect(20, 10, 26, 26); hg.clearRect(112, 26, 22, 24);
    P(hx + 6, base - 1, 146, 4, 'rgba(30,60,30,0.45)'); const at = (img, x, yb) => { q.fillStyle = 'rgba(30,70,30,0.4)'; q.fillRect(Math.round(x - img.width * 0.36), yb - 2, Math.round(img.width * 0.72), 4); q.drawImage(img, Math.round(x - img.width / 2), yb - img.height); };
    at(roundTree(34, 30, RAMP.leaf, 12), hx - 12, base - 12); q.drawImage(hc, hx, base - hc.height); at(pearTree(), hx + 172, base + 6);
    at(hydrangea(5, 34, 28), hx + 14, base + 6); at(hydrangea(9, 26, 22), hx + 146, base + 7); at(lavender(3), hx + 34, base + 7); at(crate(true), hx + 126, base + 10);
    for (let x = -4; x < hx - 44; x += 22) { P(x, h - 30, 4, 20, '#5a3018'); P(x + 1, h - 30, 2, 19, '#c88848'); P(x + 1, h - 30, 2, 1, '#ffd898'); for (const y of [h - 26, h - 18]) { P(x + 4, y, 18, 4, '#5a3018'); P(x + 4, y, 18, 3, '#b87840'); P(x + 4, y, 18, 1, '#eeb878'); } }
    for (let i = 0; i < 9; i++) at(bush(24 + (i % 3) * 8, 15 + (i % 2) * 5, i % 2 ? RAMP.leaf : RAMP.bright || RAMP.leaf, i + 4, i % 3 ? null : ['#f878a0', '#ffffff']), i * (hx - 60) / 8.5 - 4, h + 4 + (i % 2) * 3);
  }
  render() {
    const ctx = this.cv.getContext('2d'), S = this.S, t = this.t, { w, h, hz, base, houseX: hx } = this;
    ctx.setTransform(S, 0, 0, S, 0, 0); ctx.imageSmoothingEnabled = false; ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    ctx.drawImage(this.sky, 0, 0);
    for (const [x, y, p, big] of this.stars) { const k = Math.sin(t * 1.6 + p); if (k < -0.4) continue; ctx.fillStyle = k > 0.5 ? '#ffffff' : '#9cc0f0'; ctx.fillRect(x, y, 1, 1); if (big && k > 0.6) { ctx.fillRect(x - 1, y, 3, 1); ctx.fillRect(x, y - 1, 1, 3); } }
    this.clouds.forEach((c, i) => { const sp = [2.6, 4, 3.2, 5][i], span = w + 200; const x = Math.floor((([0.04, 0.5, 0.72, 0.3][i] * span + t * sp) % span) - 160); ctx.drawImage(c, x, Math.round(hz - [62, 84, 74, 100][i])); });
    ctx.drawImage(this.land, 0, 0);
    const [mx, my] = this.millAt; ctx.drawImage(this.mills[Math.floor(t * 5) % 8], mx, my);
    [[0.08, 24, 0], [0.2, 21, 1], [0.31, 27, 0], [0.55, 22, 1]].forEach(([x, y, f], i) => ctx.drawImage(this.cows[f], Math.round(w * x + Math.sin(t * 0.12 + i) * 5), hz + y - 12 - (Math.sin(t * 0.9 + i * 2) > 0.95 ? 1 : 0)));
    // rook uit de schoorsteen
    for (let i = 0; i < 6; i++) { const k = ((t * 0.22 + i / 6) % 1), s = 2 + Math.floor(k * 7); ctx.globalAlpha = 0.75 * (1 - k); ctx.fillStyle = k < 0.3 ? '#ffffff' : '#d8e8f4'; const x = Math.round(hx + 96 + k * 22 + Math.sin(k * 9 + i) * 3), y = Math.round(base - 182 - k * 40); ctx.fillRect(x - s / 2, y - s / 2 + 1, s, s - 1); ctx.fillRect(x - s / 2 + 1, y - s / 2, Math.max(1, s - 2), s + 1); } ctx.globalAlpha = 1;
    // kippen scharrelen, het baasje staat bij de deur te kijken
    const man = this.sheet[t % 4.1 < 0.14 ? 'downBlink' : 'downIdle']; ctx.fillStyle = 'rgba(60,40,10,0.35)'; ctx.fillRect(hx + 72, base + 9, 13, 3); ctx.drawImage(man, hx + 70, base + 11 - man.height);
    this.hens.forEach((fr, i) => { const c = t * (0.5 + i * 0.13) + i * 2, walk = Math.sin(c) , x = Math.round(hx + (i ? 118 : 22) - i * 14 + walk * 16), dir = Math.cos(c) < 0, f = Math.abs(Math.cos(c)) < 0.35 ? (Math.floor(t * 4) % 2 ? 2 : 0) : Math.floor(t * 7) % 2, y = base + 18 + i * 4 - 12; ctx.fillStyle = 'rgba(60,40,10,0.3)'; ctx.fillRect(x + 2, y + 10, 8, 2); ctx.save(); if (dir) { ctx.translate(x + 12, y); ctx.scale(-1, 1); ctx.drawImage(fr[f], 0, 0); } else ctx.drawImage(fr[f], x, y); ctx.restore(); });
    // vlinders
    for (let i = 0; i < 3; i++) { const x = Math.round(w * (0.12 + i * 0.17) + Math.sin(t * 0.7 + i * 2) * 26), y = Math.round(h - 44 + Math.sin(t * 1.9 + i) * 9), o = Math.floor(t * 9 + i) % 2; ctx.fillStyle = ['#ffffff', '#f8d040', '#f89850'][i]; ctx.fillRect(x - 1 - o, y, 1 + o, 2); ctx.fillRect(x + 1, y, 1 + o, 2); ctx.fillStyle = '#3a2418'; ctx.fillRect(x, y, 1, 3); }
    // titel valt naar binnen en veert even na
    const L = this.logoImg, k = Math.min(1, t / 0.9), b = k < 1 ? 1 - Math.abs(Math.cos(k * k * Math.PI * 1.5)) * (1 - k) : 1, lx = Math.round(Math.max(6, (hx + 14 - L.width) / 2)), ly = Math.round(-L.height + (L.height + h * 0.045) * b);
    ctx.drawImage(L, lx, ly);
  }
}
