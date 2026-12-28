// Tekeningen voor het feest bij Patricia: verlichte ramen, slingers, en binnen haar feestkamer met gasten.
import { canvas, Pen, hash, makeSprite } from './pix.js';
import { wood } from './art.js';

// vier tinten per lichtkleur, van fel naar donker
export const GLOW = [['#ffe0e4', '#ff94b4', '#d85088', '#842858'], ['#fff0b8', '#ffc858', '#e08c30', '#8c4820'], ['#d0fff0', '#6cdcc4', '#30989c', '#1c5464'], ['#ecd8ff', '#b88cf4', '#7850c4', '#402c78'], ['#d4ecff', '#7cb4fc', '#4470d4', '#283c88']];
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]; // raster om kleuren in hele pixels te laten overlopen
export const dither = (x, y, k) => BAYER[(y & 3) * 4 + (x & 3)] < k * 16;

// ramen van het buurhuis in wereldpixels: x, y, breedte, hoogte, tuindeur
export const WINDOWS = [[3, 344, 24, 17], [33, 344, 24, 17], [64, 343, 26, 23, true]];
export function windowImg([, , w, h, door], pal = null) {
  return makeSprite(w, h, (p) => {
    p.rect(0, 0, w, h, '#e4dac4'); p.rect(0, 0, w, 1, '#fff8e8'); p.rect(w - 1, 1, 1, h - 1, '#b8ac94'); p.rect(0, h - 1, w, 1, '#a89c84');
    const c = pal || ['#6c8498', '#3c5468', '#2c4054', '#1e2c40'], gw = w - 4, gh = h - (door ? 7 : 4);
    for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) { const v = (y / gh) * 1.7 + (pal ? Math.abs(x - gw / 2) / gw * 0.9 : 0.6), n = Math.floor(v); p.px(x + 2, y + 2, c[Math.min(3, n + (dither(x, y, v - n) ? 1 : 0))]); }
    if (!pal) for (let i = 0; i < 7; i++) p.px(5 + i, 9 - i, c[0]);
    // gordijnen opzij, met een golvende rand
    const cur = pal ? c[3] : '#8c5468', cl = pal ? c[2] : '#b07488';
    for (let y = 0; y < gh; y++) { const e = 3 + Math.round((y / gh) ** 2 * 1.6); p.rect(2, y + 2, e, 1, cur); p.px(3, y + 2, cl); p.rect(w - 2 - e, y + 2, e, 1, cur); p.px(w - 4, y + 2, cl); } p.rect(2, 2, gw, 2, cur); for (let x = 3; x < w - 2; x += 3) p.px(x, 3, cl);
    p.rect((w >> 1) - 1, 2, 2, gh, '#e4dac4'); p.rect(w >> 1, 2, 1, gh, '#b8ac94'); if (!door) p.rect(2, 9, gw, 1, '#e4dac4');
    if (door) { p.rect(2, h - 4, gw, 3, '#c8bca4'); p.rect(3, h - 3, 8, 1, '#a89c84'); p.rect(w - 11, h - 3, 8, 1, '#a89c84'); p.rect((w >> 1) + 2, 12, 1, 3, '#e0b040'); }
  });
}
// lichtschijnsel op de muur rond het raam en op het gras eronder
export function spillImg([, , w, h], pal) {
  const m = 10, len = 366 - 343 - h + 24, c = canvas(w + m * 2, h + len), p = new Pen(c.getContext('2d'));
  for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) {
    const dx = Math.max(m - x, x - (m + w - 1), 0), dy = y - h; let k = 0;
    if (dy < 0) k = dx ? 0.62 - dx * 0.16 : 0; else k = dx > dy * 0.45 ? 0 : 0.8 - (dy / len) * 0.85;
    if (k > 0 && dither(x, y, k)) p.px(x, y, pal[2]);
  }
  return c;
}
const BULBS = [['#ff7888', '#ffe0dc'], ['#ffd050', '#fffce0'], ['#68dc90', '#e4ffe4'], ['#70b4ff', '#e0f4ff'], ['#d08cff', '#f8e4ff']];
const sag = (x0, y0, x1, y1, d) => Array.from({ length: x1 - x0 + 1 }, (_, i) => { const u = i / (x1 - x0); return [x0 + i, Math.round(y0 + (y1 - y0) * u + d * 4 * u * (1 - u))]; });
// slinger met lampjes; on = welke lampjes nu fel zijn (null = uit)
export function lights(p, x0, y0, x1, y1, d, on = null, lit = false, n = 0) {
  const l = sag(x0, y0, x1, y1, d); if (!lit) for (const [x, y] of l) p.px(x, y, '#241c2c');
  for (let i = 3; i < l.length - 1; i += 7, n++) {
    const [x, y] = l[i], [c, h] = BULBS[n % 5];
    if (!lit) { p.rect(x - 1, y + 1, 3, 4, '#241c2c'); p.rect(x, y + 2, 1, 2, '#8c8494'); continue; }
    const f = (n + on) % 3 !== 0; p.rect(x - 1, y + 2, 3, 3, c); p.rect(x, y + 1, 1, 1, '#6c5c50'); p.px(x, y + 5, c); if (f) { p.rect(x - 1, y + 2, 2, 2, h); p.ctx.globalAlpha = 0.45; p.rect(x - 2, y + 3, 1, 1, c); p.rect(x + 2, y + 3, 1, 1, c); p.px(x, y + 7, c); p.px(x - 2, y + 6, c); p.px(x + 2, y + 6, c); p.ctx.globalAlpha = 1; }
  }
  return n;
}
const FLAG = [['#e85868', '#b03450'], ['#f4c040', '#c08828'], ['#58b478', '#347c54'], ['#5c98e0', '#3864a8'], ['#f4ecdc', '#c0b4a4']];
export function flags(p, x0, y0, x1, y1, d, n = 0) {
  const l = sag(x0, y0, x1, y1, d); for (const [x, y] of l) p.px(x, y, '#ece0cc');
  for (let i = 2; i + 6 < l.length; i += 8, n++) { const [c, s] = FLAG[n % 5]; for (let r = 0; r < 7; r++) { const w = 7 - r, y = l[i + 3][1] + 1 + r, x = l[i][0] + (r >> 1); p.rect(x - 1, y, w + 2, 1, '#241c2c'); } for (let r = 0; r < 6; r++) { const w = 6 - r, x = l[i][0] + ((r + 1) >> 1), y = l[i + 3][1] + 1 + r; p.rect(x, y, Math.max(1, w), 1, c); p.px(x + Math.max(1, w) - 1, y, s); } }
  return n;
}
export const lantern = (lit) => makeSprite(9, 12, (p) => {
  const c = lit ? ['#fff4c0', '#ffb8a0', '#f07080', '#b03c60'] : ['#e8a8a8', '#c87880', '#a85868', '#7c3c50'];
  p.rect(3, 0, 3, 1, '#5c4438'); p.ellipse(4, 5, 4, 4, c[2]); p.ellipse(4, 5, 3, 4, c[1]); p.rect(3, 3, 3, 4, c[0]); for (const y of [3, 7]) p.rect(1, y, 7, 1, c[3]); p.rect(3, 10, 3, 1, '#5c4438'); p.px(4, 11, '#ffd860');
});

// ---------- gasten, even groot als Frans ----------
export const LOOKS = {
  patricia: { skin: '#f0aa78', dark: '#d08858', hair: '#e8b858', hi: '#fff0a0', hd: '#a87030', long: 1, dress: ['#f4e0a8', '#fff8dc', '#c89850'], dots: '#e85878', lip: '#e0184c', shoe: '#ffd840' },
  rood: { skin: '#f8ccac', dark: '#d89c7c', hair: '#b04428', hi: '#e07c48', hd: '#70281c', long: 1, dress: ['#2c8c84', '#54bcac', '#1c5c60'], lip: '#c03850', shoe: '#1c4c50' },
  blauw: { skin: '#9c6444', dark: '#744430', hair: '#2c2028', hi: '#50404c', hd: '#1c141c', shirt: ['#4c78c8', '#7ca8ec', '#30508c'], legs: ['#c8b48c', '#a08c68'], shoe: '#5c3c2c' },
  geel: { skin: '#f4c09a', dark: '#d4906e', hair: '#8c8c94', hi: '#c0c0c8', hd: '#606068', bril: 1, shirt: ['#e8a838', '#ffd070', '#b07424'], legs: ['#48405c', '#342c44'], shoe: '#2c2028' },
  paars: { skin: '#d89868', dark: '#b07048', hair: '#38242c', hi: '#6c4850', hd: '#24161c', bun: 1, dress: ['#a050b0', '#cc80d4', '#6c3480'], lip: '#c03060', shoe: '#6c3480' },
  groen: { skin: '#f8ccac', dark: '#d89c7c', hair: '#d09040', hi: '#f0c070', hd: '#98602c', snor: 1, shirt: ['#58a050', '#8ccc74', '#387040'], legs: ['#4a74b8', '#30508c'], shoe: '#4a3426' },
};
// pose 0 = rustig, 1 = arm links omhoog, 2 = arm rechts omhoog, 3 = beide handen in de lucht
export function person(p, L, pose = 0) {
  const lean = pose === 1 ? -1 : pose === 2 ? 1 : 0, o = pose ? 0 : 1, R = (x, y, w, h, c) => p.rect(x + lean, y + o, w, h, c), B = L.dress || L.shirt, up = [pose === 1 || pose === 3, pose === 2 || pose === 3];
  if (L.long) { R(2, 3, 12, 11, L.hd); R(2, 4, 2, 11, L.hair); }
  if (L.bun) { R(5, -2, 6, 3, L.hair); R(6, -2, 2, 1, L.hi); }
  const lx = pose === 1 ? 3 : 4, rx = pose === 2 ? 10 : 9;
  if (L.dress) { p.rect(lx + 1, 24, 2, 5, L.skin); p.rect(rx, 24, 2, 5, L.dark); p.rect(lx, 28, 3, 2, L.shoe); p.rect(rx, 28, 3, 2, L.shoe); } else { p.rect(lx, 20, 4, 8, L.legs[0]); p.rect(rx - 1, 20, 4, 8, L.legs[1]); p.rect(lx - 1, 28, 5, 2, L.shoe); p.rect(rx - 1, 28, 5, 2, L.shoe); }
  R(4, 12, 8, 9, B[0]); R(4, 12, 2, 8, B[1]); R(10, 13, 2, 8, B[2]); R(6, 12, 4, 1, L.dark); if (L.dress) { R(6, 13, 4, 1, L.skin); R(5, 17, 6, 1, B[2]); for (let y = 0; y < 5; y++) { p.rect(4 - (y >> 1) + lean, 20 + y + o, 8 + (y >> 1) * 2, 1, B[0]); p.rect(4 - (y >> 1) + lean, 20 + y + o, 2, 1, B[1]); p.rect(10 + (y >> 1) + lean, 20 + y + o, 2, 1, B[2]); } if (L.dots) for (const [x, y] of [[6, 15], [9, 18], [5, 21], [8, 22], [10, 23]]) R(x, y, 1, 1, L.dots); } else { R(7, 13, 2, 7, B[1]); R(4, 20, 8, 1, '#3c2c28'); }
  const sl = L.dress ? L.skin : B[0], sr = L.dress ? L.dark : B[2];
  if (up[0]) { R(1, 7, 2, 7, sl); R(1, 4, 2, 3, L.skin); } else { R(2, 13, 2, 5, sl); R(2, 18, 2, 3, L.skin); }
  if (up[1]) { R(13, 7, 2, 7, sr); R(13, 4, 2, 3, L.dark); } else { R(12, 13, 2, 5, sr); R(12, 18, 2, 3, L.dark); }
  R(3, 2, 10, 10, L.skin); R(11, 3, 2, 9, L.dark); R(3, 0, 10, 3, L.hair); R(4, 0, 5, 1, L.hi); R(2, 2, 1, 5, L.hair); R(13, 2, 1, 5, L.hd); R(3, 3, 3, 1, L.hair); R(10, 3, 2, 1, L.hd);
  if (L.long) { R(2, 3, 2, 10, L.hair); R(2, 4, 1, 6, L.hi); R(12, 3, 2, 10, L.hd); }
  R(5, 6, 2, 2, '#2a2030'); R(9, 6, 2, 2, '#2a2030'); R(5, 6, 1, 1, '#ffffff'); R(9, 6, 1, 1, '#ffffff'); R(7, 8, 2, 1, L.dark);
  if (L.bril) { R(4, 6, 1, 2, '#3c3848'); R(7, 6, 2, 1, '#3c3848'); R(11, 6, 1, 2, '#3c3848'); }
  if (L.snor) R(5, 9, 6, 1, L.hd); R(6, 10, 4, 1, L.lip || '#b05c48'); if (pose === 3) R(7, 10, 2, 1, '#fff4ec');
}
const cache = {};
export const guest = (id) => cache[id] ||= [0, 1, 2, 3].map((k) => makeSprite(16, 32, (p, w, h, ctx) => { ctx.translate(0, 2); person(p, LOOKS[id], k); }));

// ---------- voorwerpen in de feestkamer ----------
export function discoBall(f) { return makeSprite(17, 17, (p) => { p.ellipse(8, 8, 8, 8, '#5c6484'); for (let y = 0; y < 17; y++) for (let x = 0; x < 17; x++) { const a = x - 8, b = y - 8; if (a * a + b * b > 62) continue; if (x % 3 === 2 || y % 3 === 2) continue; const v = hash((x / 3 | 0) + f, y / 3 | 0, 9) * 0.8 - (a + b) / 22; p.px(x, y, v > 0.85 ? '#ffffff' : v > 0.5 ? '#c8d4f0' : v > 0.15 ? '#98a4cc' : '#707ca4'); } }); }
const speaker = () => makeSprite(20, 36, (p) => { p.box(0, 0, 20, 36, '#3c3444'); for (const [y, r] of [[8, 5], [24, 8]]) { p.ellipse(9, y, r, r, '#1c1824'); p.ellipse(9, y, r - 2, r - 2, '#6c6478'); p.ellipse(9, y, 2, 2, '#2c2434'); p.px(7, y - 2, '#a098ac'); } });
const drinks = () => makeSprite(50, 32, (p) => {
  wood(p, 0, 12, 50, 7, '#b07840'); p.rect(0, 12, 50, 1, '#e0b070'); wood(p, 2, 19, 46, 11, '#7c4c2c'); p.rect(2, 19, 46, 1, '#4c2c1c'); for (const x of [16, 32]) p.rect(x, 20, 1, 10, '#54301c');
  for (const [x, c, h] of [[4, '#2c6c48', '#64a878'], [10, '#7c2438', '#b85068'], [43, '#c89038', '#f0cc70']]) { p.rect(x + 1, 0, 2, 4, c); p.rect(x, 4, 4, 10, c); p.rect(x, 4, 1, 9, h); p.rect(x, 8, 4, 3, '#f4ecd8'); }
  p.ellipse(23, 9, 7, 4, '#a8c8e0'); p.rect(17, 7, 13, 2, '#e85878'); p.rect(19, 7, 3, 1, '#ffa0b0'); p.rect(25, 7, 2, 2, '#ffd050'); p.rect(20, 13, 7, 1, '#7898b8'); for (const x of [33, 38]) { p.rect(x, 7, 3, 3, '#f0c050'); p.rect(x + 1, 10, 1, 3, '#d8e8f4'); p.rect(x, 13, 3, 1, '#d8e8f4'); p.px(x, 7, '#fff4c0'); }
});
const sofa = () => makeSprite(58, 30, (p) => { p.box(2, 0, 54, 18, '#a03c5c'); for (const x of [6, 30]) { p.rect(x, 3, 22, 10, '#b84c6c'); p.rect(x, 3, 22, 1, '#d87890'); p.px(x + 11, 8, '#702840'); } p.box(0, 9, 9, 18, '#b04464'); p.box(49, 9, 9, 18, '#b04464'); p.rect(9, 14, 40, 6, '#cc6480'); p.rect(9, 14, 40, 1, '#e890a4'); p.rect(29, 14, 1, 6, '#8c3450'); p.rect(9, 20, 40, 6, '#8c3450'); p.rect(3, 27, 3, 3, '#4c2c1c'); p.rect(52, 27, 3, 3, '#4c2c1c'); p.box(12, 7, 9, 8, '#f0c050'); });
const plant = () => makeSprite(20, 34, (p) => { p.foliage(10, 11, 9, 10, '#3c8450', 6); p.rect(4, 21, 12, 3, '#d88858'); p.rect(5, 24, 10, 9, '#b86840'); p.rect(5, 24, 2, 9, '#e09868'); });

export const RW = 336, RH = 190; const WALL = 62, FX = 88, FY = 92, TILE = 16, NX = 10, NY = 4;
export class PartyRoom {
  constructor() {
    const c = this.bg = canvas(RW, RH), p = new Pen(c.getContext('2d')), at = (i, x, y) => c.getContext('2d').drawImage(i, x, y);
    for (let y = 0; y < WALL; y++) for (let x = 0; x < RW; x++) { const s = (x >> 3) % 2, m = x % 16, n = (y + (x >> 4) % 2 * 8) % 16; p.px(x, y, (m === 4 && n > 3 && n < 9) || (n === 6 && m > 1 && m < 7) ? '#80486c' : s ? '#5c3454' : '#64385c'); }
    p.rect(0, 0, RW, 3, '#e4d4bc'); p.rect(0, 3, RW, 1, '#a08c78'); p.rect(0, 4, RW, 2, '#40223c'); wood(p, 0, WALL - 14, RW, 14, '#8c5c40', { vertical: true, plank: 10 }); p.rect(0, WALL - 15, RW, 2, '#c89468'); p.rect(0, WALL - 13, RW, 1, '#50301c'); p.rect(0, WALL - 3, RW, 3, '#6c4430');
    wood(p, 0, WALL, RW, RH - WALL, '#a06c44', { plank: 8, seed: 5 }); p.rect(0, WALL, RW, 2, '#5c3824'); for (let x = 0; x < RW; x++) for (let y = 2; y < 8; y++) if (dither(x, y, 0.7 - y / 11)) p.px(x, WALL + y, '#6c4430');
    for (const x of [96, 208]) { p.box(x, 13, 32, 30, '#e4dac4'); for (let y = 0; y < 24; y++) for (let q = 0; q < 26; q++) p.px(x + 3 + q, 16 + y, dither(q, y, y / 26) ? '#34407c' : '#1c2454'); for (const [a, b] of [[8, 4], [19, 8], [12, 13], [22, 17]]) p.px(x + a, 16 + b, '#fff4c8'); p.rect(x + 15, 16, 2, 24, '#e4dac4'); for (const [q, d] of [[x - 3, 1], [x + 28, -1]]) { p.rect(q, 11, 7, 36, '#b84868'); p.rect(q + (d > 0 ? 1 : 4), 11, 1, 36, '#e07c94'); p.rect(q + 3, 11, 1, 36, '#8c3050'); } p.rect(x - 5, 9, 42, 2, '#d8a848'); }
    // schilderij van een flamingo
    p.box(52, 14, 24, 26, '#d8a848'); p.rect(55, 17, 18, 20, '#78c0b8'); p.ellipse(64, 28, 4, 3, '#f07c98'); p.line(61, 27, 60, 21, '#f07c98'); p.rect(60, 20, 3, 2, '#f07c98'); p.px(63, 21, '#2c2028'); p.line(64, 31, 64, 35, '#c84c70');
    p.rect(FX - 4, FY - 4, NX * TILE + 8, NY * TILE + 8, '#2c1c2c'); p.rect(FX - 3, FY - 3, NX * TILE + 6, NY * TILE + 6, '#c8a058'); p.rect(FX - 3, FY + NY * TILE + 2, NX * TILE + 6, 1, '#8c6430'); p.rect(FX - 1, FY - 1, NX * TILE + 2, NY * TILE + 2, '#2c1c2c');
    const sh = (x, y, w) => { for (let a = 0; a < w; a++) for (let b = 0; b < 3; b++) if (dither(a, b, 0.75)) p.px(x + a, y + b, '#54341f'); };
    at(drinks(), 12, 52); sh(13, 85, 50); at(speaker(), 262, 44); at(speaker(), 312, 44); sh(263, 81, 20); sh(313, 81, 20); this.table(p, 284, 56); at(sofa(), 10, 132); sh(12, 163, 56); at(plant(), 306, 126); sh(309, 160, 14); at(plant(), 74, 34);
    // dansvloer in twee standen, zodat de tegels rustig van kleur wisselen
    const T = [['#9c4470', '#c46c94', '#6c2c54'], ['#4c5ca4', '#7c8ccc', '#343c78'], ['#b8843c', '#e0b468', '#805428'], ['#3c8484', '#68b4ac', '#28585c']];
    this.floor = [0, 1, 2, 3].map((f) => { const q = canvas(NX * TILE, NY * TILE), d = new Pen(q.getContext('2d')); for (let i = 0; i < NX; i++) for (let j = 0; j < NY; j++) { const [m, l, k] = T[(i + j * 3 + f) % 4], x = i * TILE, y = j * TILE; d.rect(x, y, 15, 15, m); d.rect(x, y, 15, 1, l); d.rect(x, y, 1, 15, l); d.rect(x, y + 14, 15, 1, k); d.rect(x + 14, y, 1, 15, k); d.rect(x + 3, y + 3, 4, 1, l); d.rect(x + 3, y + 4, 1, 2, l); d.rect(x, y + 15, 16, 1, '#2c1c2c'); d.rect(x + 15, y, 1, 16, '#2c1c2c'); } return q; });
    this.ball = [0, 1, 2, 3].map(discoBall);
    // lichtkegels met harde pixelranden en een gerasterde overgang
    this.cones = GLOW.map((g) => [-1, 0, 1].map((s) => { const q = canvas(150, 118), d = new Pen(q.getContext('2d')); for (let y = 0; y < 118; y++) { const mid = 75 + s * y * 0.32, r = 2 + y * 0.2; for (let x = Math.floor(mid - r); x <= mid + r; x++) if (dither(x, y, Math.abs(x - mid) > r - 3 ? 0.4 : 0.85)) d.px(x, y, g[2]); } return q; }));
  }
  table(p, x, y) { p.box(x, y + 4, 27, 20, '#54405c'); p.rect(x + 1, y + 1, 25, 5, '#2c2434'); for (const a of [6, 20]) { p.ellipse(x + a, y + 3, 4, 2, '#100c18'); p.px(x + a, y + 3, '#f0c050'); } p.rect(x + 12, y + 2, 3, 1, '#e85868'); p.rect(x + 12, y + 4, 3, 1, '#68dc90'); p.rect(x + 9, y + 11, 9, 7, '#e85878'); p.rect(x + 11, y + 13, 5, 3, '#ffc0cc'); }
  draw(ctx, vw, vh, t, frans, stage = null) {
    ctx.fillStyle = '#181218'; ctx.fillRect(0, 0, vw, vh); const ox = Math.round((vw - RW) / 2), oy = Math.round((vh - RH) / 2); ctx.save(); ctx.translate(ox, oy);
    ctx.drawImage(this.bg, 0, 0); ctx.drawImage(this.floor[Math.floor(t / 1.07) % 4], FX, FY); const p = new Pen(ctx), beat = Math.floor(t / 0.535);
    let n = 0; for (let i = 0; i < 6; i++) { lights(p, i * 56, 6, i * 56 + 56, 6, 7, null, false, n); n = lights(p, i * 56, 6, i * 56 + 56, 6, 7, beat >> 1, true, n); }
    if (stage) stage(ctx);
    const S = (l) => l.sort((a, b) => a[2] - b[2]); // wie voor staat, wordt het laatst getekend
    for (const [id, x, y, f] of S([['blauw', 100, 116, 0], ['paars', 124, 112, 1], ['rood', 214, 114, 2], ['geel', 238, 152, 3], ['groen', 92, 156, 1], ['patricia', 172, 141, 2], ['frans', 150, 142, 0]])) {
      const b = beat + f, pose = [1, 0, 2, 0, 3, 0, 1, 0][b % 8]; ctx.fillStyle = 'rgba(28,14,28,0.4)'; ctx.fillRect(x - 5, y - 1, 11, 2); ctx.fillRect(x - 4, y - 2, 9, 4);
      const im = id === 'frans' ? frans(b) : guest(id)[pose], h = pose === 3 && id !== 'frans' ? 2 : 0; ctx.drawImage(im, x - (im.width >> 1), y - im.height + 2 - h);
    }
    ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = 0.34; const s = Math.floor(t / 1.6), sw = (k) => [0, 1, 2, 1][k % 4]; ctx.drawImage(this.cones[s % 5][sw(s)], 25, 48); ctx.drawImage(this.cones[(s + 2) % 5][sw(s + 2)], 161, 48); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    p.rect(168, 4, 1, 22, '#241c2c'); ctx.drawImage(this.ball[Math.floor(t * 2) % 4], 159, 25);
    for (let i = 0; i < 12; i++) { const a = Math.floor((i * 61 + t * 5) % (RW - 20)) + 10, y = 14 + (i * 47) % 30; p.rect(a, y, 2, 1, GLOW[i % 5][0]); } // spikkels van de discobal op de muur
    ctx.restore();
  }
}
