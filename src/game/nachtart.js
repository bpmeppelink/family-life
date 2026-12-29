// Tekeningen voor de nacht: de maan, de haan, en wat er na tienen zoal in de tuin rondloopt.
import { canvas, hash, makeSprite, Pen, rng } from './pix.js';

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
export const dith = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;

// de maan met kraters; vol = 0..1 hoeveel er verlicht is, was = wassend (licht aan de rechterkant)
const CRATERS = [[-0.35, -0.3, 0.24], [0.28, -0.42, 0.16], [0.18, 0.18, 0.28], [-0.42, 0.34, 0.17], [0.52, 0.02, 0.12], [-0.05, 0.62, 0.13], [-0.1, -0.02, 0.1]];
const moons = new Map();
export function moon(r, vol = 1, was = true) {
  const key = `${r}/${vol}/${was}`; if (moons.has(key)) return moons.get(key);
  const c = canvas(r * 2 + 1, r * 2 + 1), p = new Pen(c.getContext('2d'));
  for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
    const u = x / (r + 0.4), v = y / (r + 0.4), d = Math.hypot(u, v); if (d > 1) continue;
    const half = Math.sqrt(1 - v * v), q = (was ? u : -u) / (half || 1), lit = q >= 1 - 2 * vol; // de schaduwgrens is een halve ellips
    if (!lit) { p.px(x + r, y + r, d > 0.9 ? '#3a4678' : '#2c3664'); continue; }
    let k = 3 - (u + v) * 0.55 - d * d * 0.5; for (const [a, b, s] of CRATERS) { const e = Math.hypot(u - a, v - b) / s; if (e < 1) k -= 1.15; else if (e < 1.35 && u - a + (v - b) > 0) k += 0.5; }
    p.px(x + r, y + r, ['#a8a8c0', '#ccc8cc', '#ece4cc', '#fff8dc', '#ffffff'][Math.max(0, Math.min(4, Math.floor(k + dith(x + r, y + r) * 0.8)))]);
  }
  moons.set(key, c); return c;
}
// schijnsel om de maan, in stappen met een raster
const halos = new Map();
export function halo(r) {
  if (halos.has(r)) return halos.get(r); const c = canvas(r * 2, r * 2), g = c.getContext('2d');
  for (let y = 0; y < r * 2; y++) for (let x = 0; x < r * 2; x++) { const q = 1 - Math.hypot(x + 0.5 - r, y + 0.5 - r) / r; if (q <= 0) continue; const v = q * q * 5, s = Math.floor(v) + (v % 1 > dith(x, y) ? 1 : 0); if (s) { g.fillStyle = `rgba(150,180,255,${Math.min(0.5, s * 0.09)})`; g.fillRect(x, y, 1, 1); } }
  halos.set(r, c); return c;
}

// het bedtijdplaatje: de maan komt op boven Ezinge. Lucht en dorp zijn vaste vellen, de maan schuift ertussen.
export function sceneLayers(W, H) {
  const sky = canvas(W, H), s = sky.getContext('2d'), B = ['#0c1030', '#141c48', '#202c64', '#34407e', '#545a96', '#7c74a4'], hor = Math.round(H * 0.74);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x += 1) { const v = Math.min(4.99, (y / hor) ** 1.5 * 5), n = Math.floor(v), i = n + (v % 1 > dith(x, y) ? 1 : 0); s.fillStyle = B[Math.min(5, i)]; s.fillRect(x, y, 1, 1); }
  const r = rng(77), stars = []; for (let i = 0; i < 90; i++) stars.push([Math.floor(r() * W), Math.floor(r() * hor * 0.8), r() * 6, r() < 0.2]);
  const land = canvas(W, H), p = new Pen(land.getContext('2d')), D = '#0a1024', E = '#141c3a', L = '#2c3a68';
  // verre bomenrij
  for (let x = 0; x < W; x++) { const h = 5 + Math.round(4 * Math.sin(x * 0.05) + 3 * Math.sin(x * 0.13 + 1) + hash(x >> 1, 3) * 3); p.rect(x, hor - h, 1, h + 2, E); }
  // de kerk: schip en een stompe toren met zadeldak
  const kx = Math.round(W * 0.2), roof = (x, y, w, h, c, hi) => { for (let j = 0; j < h; j++) { const q = Math.round((j / h) * (w / 2)); p.rect(x + w / 2 - q, y + j, q * 2, 1, c); p.rect(x + w / 2 + q - 1, y + j, 1, 1, hi); } };
  p.rect(kx, hor - 26, 52, 28, D); for (let j = 0; j < 15; j++) p.rect(kx, hor - 41 + j, 45 + (j >> 1), 1, D); p.rect(kx + 2, hor - 41, 43, 1, L);
  for (let i = 0; i < 4; i++) { p.rect(kx + 8 + i * 12, hor - 20, 4, 11, '#ffc868'); p.rect(kx + 9 + i * 12, hor - 21, 2, 1, '#ffc868'); p.rect(kx + 9 + i * 12, hor - 20, 1, 11, '#fff0b0'); }
  p.rect(kx - 20, hor - 58, 22, 60, D); p.rect(kx + 1, hor - 58, 1, 58, L); roof(kx - 22, hor - 70, 26, 12, D, L); p.rect(kx - 10, hor - 78, 1, 8, D); p.rect(kx - 13, hor - 78, 6, 2, D); p.rect(kx - 13, hor - 50, 3, 6, L); p.rect(kx - 7, hor - 50, 3, 6, L);
  // bomen en het huis van Hans
  const boom = (x, y, a) => { p.rect(x - 1, y - a, 3, a + 2, D); for (const [u, v, q] of [[0, -1.5, 1], [-0.7, -1.1, 0.7], [0.7, -1.1, 0.7]]) p.ellipse(x + u * a, y + v * a, Math.round(q * a), Math.round(q * a * 0.8), D); };
  boom(Math.round(W * 0.05), hor, 13); boom(Math.round(W * 0.46), hor, 9); boom(Math.round(W * 0.95), hor, 15);
  const hx = Math.round(W * 0.7); p.rect(hx, hor - 22, 58, 24, D); roof(hx - 5, hor - 46, 68, 24, D, L); p.rect(hx + 42, hor - 50, 6, 14, D); p.rect(hx + 47, hor - 50, 1, 10, L);
  // sloot met riet
  p.rect(0, hor + 1, W, H - hor, '#0c1430'); for (let y = hor + 9; y < H; y++) for (let x = 0; x < W; x++) if (dith(x, y * 3) < 0.18 + 0.12 * Math.sin(y * 1.7)) p.px(x, y, '#1c2856');
  p.rect(0, hor + 1, W, 8, D); for (let x = 0; x < W; x += 2) if (hash(x, 9) > 0.55) p.rect(x, hor + 8, 1, 2 + Math.floor(hash(x, 5) * 4), D);
  for (let x = 0; x < W; x += 3) if (hash(x, 21) > 0.6) { const h = 6 + Math.floor(hash(x, 8) * 14); p.rect(x, H - h, 1, h, '#060a1a'); if (h > 14) p.rect(x - 1, H - h - 3, 2, 5, '#060a1a'); }
  const cloud = canvas(120, 14), cp = new Pen(cloud.getContext('2d')); for (const [x, y, a, b] of [[30, 8, 28, 3], [62, 6, 34, 4], [90, 9, 24, 2]]) cp.ellipse(x, y, a, b, '#2c376c'); for (const [x, y, a] of [[40, 5, 16], [66, 3, 18]]) cp.rect(x - a / 2, y, a, 1, '#6470a8');
  return { sky, land, stars, cloud, hor, win: [hx + 12, hor - 16], win2: [hx + 36, hor - 16] };
}

// de haan op het kippenhok; f: 0 = rustig, 1 = kraait
export const rooster = (f) => makeSprite(19, 21, (p) => {
  p.rect(0, 4, 4, 9, '#1c5c58'); p.rect(1, 2, 4, 5, '#2c8c78'); p.rect(3, 1, 3, 4, '#48c0a0'); p.rect(0, 9, 2, 5, '#144048'); p.rect(4, 5, 2, 5, '#1c5c58');
  p.rect(4, 9, 10, 7, '#a83c18'); p.rect(5, 8, 8, 3, '#d86c20'); p.rect(5, 15, 7, 2, '#702410'); p.rect(5, 10, 6, 4, '#7c2c14'); p.rect(6, 10, 4, 2, '#c05020');
  const y = f ? -1 : 1, x = f ? 0 : 1; p.rect(10 + x, 4 + y, 4, 8 - y, '#f0a830'); p.rect(10 + x, 4 + y, 2, 7, '#ffd868'); p.rect(11 + x, 2 + y, 4, 4, '#f0a830');
  p.rect(11 + x, y, 1, 2, '#e82c30'); p.rect(13 + x, y, 1, 2, '#e82c30'); p.rect(11 + x, 1 + y, 4, 1, '#e82c30'); p.px(13 + x, 3 + y, '#181018');
  if (f) { p.rect(15, 0, 2, 1, '#ffe060'); p.rect(15, 3, 2, 1, '#e8a020'); p.rect(14, 5, 1, 2, '#e82c30'); } else { p.rect(16, 4, 2, 1, '#ffe060'); p.rect(15, 6, 1, 2, '#e82c30'); }
  p.rect(7, 17, 1, 3, '#f0b030'); p.rect(10, 17, 1, 3, '#f0b030'); p.rect(7, 20, 2, 1, '#f0b030'); p.rect(10, 20, 2, 1, '#f0b030');
});

// de wolf, naar rechts kijkend; f = 0..3 galop
export const wolf = (f) => makeSprite(40, 25, (p) => {
  const A = '#2a2c44', B = '#464a6c', C = '#7480a8', L = [[[6, 9], [12, 6], [25, 9], [30, 6]], [[3, 6], [9, 5], [28, 6], [34, 5]], [[7, 9], [13, 9], [23, 9], [27, 9]], [[10, 6], [15, 8], [20, 8], [25, 5]]][f], b = [0, -1, 0, 1][f];
  for (const [i, [x, h]] of L.entries()) { p.rect(x, 15 + b, 3, h - b, i % 2 ? A : B); p.rect(x, 14 + h, 4, 1, A); }
  p.rect(6, 8 + b, 24, 8, B); p.rect(5, 10 + b, 3, 5, B); p.rect(8, 7 + b, 20, 2, C); for (let x = 9; x < 28; x += 3) p.rect(x, 6 + b, 1, 2, C); p.rect(9, 14 + b, 16, 2, A); p.rect(22, 6 + b, 9, 10, B); p.rect(23, 5 + b, 6, 3, C);
  p.rect(0, 7 + b, 7, 3, B); p.rect(-1, 5 + b, 4, 3, C); // staart
  p.rect(28, 3 + b, 8, 8, B); p.rect(28, 3 + b, 7, 2, C); p.rect(28, b, 2, 4, B); p.rect(32, b, 2, 4, B); p.px(28, b, C); p.px(32, b, C); p.rect(35, 6 + b, 5, 3, B); p.rect(35, 6 + b, 4, 1, C); p.rect(38, 6 + b, 2, 1, '#0c0c18'); p.rect(34, 9 + b, 5, 2, '#58182c'); for (const x of [35, 37]) p.px(x, 9 + b, '#ffffff');
  p.rect(33, 5 + b, 2, 1, '#fff060');
});

// de vrouw in het wit: je kunt door haar heen kijken
export const lady = (f) => makeSprite(22, 38, (p) => {
  const H = '#5c70b4', h = '#8ca0dc', a = '#f4f8ff', b = '#c4d4f8', c = '#8ea2dc', w = Math.round(Math.sin(f * 1.57)), D = 11;
  p.rect(7, 1, 8, 9, H); p.rect(8, 0, 6, 1, H); p.rect(8, 1, 5, 2, h); p.rect(6, 4, 2, 15, H); p.rect(14, 4, 2, 16, H); p.rect(6, 5, 1, 12, h); p.rect(5, 12, 1, 8 + w, H); p.rect(16, 13, 1, 7 - w, H); // los haar tot haar middel
  p.rect(8, 3, 6, 7, a); p.rect(8, 9, 6, 1, b); p.rect(9, 5, 1, 2, '#2c3870'); p.rect(12, 5, 1, 2, '#2c3870'); p.px(9, 7, c); p.px(12, 7, c); p.rect(10, 8, 2, 1, '#6c7cc0'); p.rect(10, 10, 2, 2, b);
  p.rect(7, 12, 8, 7, a); p.rect(9, 12, 4, 1, c); p.rect(13, 13, 2, 6, b); p.rect(8, 18, 6, 2, c);
  p.rect(6, 13, 2, 6, a); p.rect(14, 13, 2, 6, b); p.rect(8, 16, 6, 2, b); p.rect(9, 15, 4, 2, a); p.rect(10, 13, 2, 2, '#ff9cc0'); p.px(10, 13, '#ffd0e4'); // handen gevouwen om een roosje
  for (let y = 20; y < 36; y++) { const q = (y - 20) / 16, n = Math.round(3 + q * 5), s = Math.round(Math.sin(y * 0.45 + f * 1.57) * q * 1.6); p.rect(D - n + s, y, n * 2, 1, a); p.rect(D + n - 1 - Math.round(q * 2) + s, y, 1 + Math.round(q * 2), 1, b); p.px(D - Math.round(n * 0.4) + s, y, c); if (y > 24) p.px(D + Math.round(n * 0.35) + s, y, b); }
  for (let x = 4; x < 18; x += 2) p.rect(x, 36, 1, 1 + ((x / 2 + f) % 2), b);
}, { outline: false });

// de postbode van het dertiende uur
export const postman = (f) => makeSprite(20, 38, (p) => {
  const A = '#12121e', B = '#24243a', C = '#44466c';
  p.rect(3, 1, 12, 4, B); p.rect(3, 1, 12, 1, C); p.rect(1, 5, 16, 2, A); p.rect(7, 2, 4, 2, '#c8a040'); p.rect(4, 7, 10, 7, '#080810'); // onder de pet is niets
  p.rect(2, 13, 14, 20, B); p.rect(2, 13, 2, 20, C); p.rect(13, 14, 3, 19, A); p.rect(4, 12, 10, 3, A); for (const y of [17, 21, 25]) p.px(9, y, '#c8a040'); p.rect(1, 15, 2, 11, B); p.rect(15, 15, 2, 9, B);
  p.rect(3, 33, 4, 4, A); p.rect(10, 33, 4, 4, A); for (let i = 0; i < 10; i++) p.px(4 + i, 15 + i, '#6c4428'); p.rect(11, 24, 7, 6, '#7c4c2c'); p.rect(11, 24, 7, 2, '#a86c40'); p.rect(12, 22, 4, 2, '#f4ecd8');
  p.rect(-1, 24, 4, 1, '#8890a8'); p.rect(-1, 25, 4, 6, f ? '#a0f0ff' : '#58c0e0'); p.rect(0, 26, 2, 4, '#ffffff'); p.rect(-1, 31, 4, 1, '#8890a8');
});

export const ring = () => makeSprite(9, 9, (p) => { p.rect(2, 3, 5, 1, '#ffe070'); p.rect(1, 4, 1, 3, '#ffe070'); p.rect(7, 4, 1, 3, '#c08828'); p.rect(2, 7, 5, 1, '#c08828'); p.rect(3, 0, 3, 3, '#a0e0ff'); p.px(3, 0, '#ffffff'); });
export const bat = (f) => makeSprite(13, 6, (p) => { const c = '#141428'; p.rect(5, 1, 3, 4, c); if (f) { p.rect(1, 0, 4, 2, c); p.rect(8, 0, 4, 2, c); } else { p.rect(1, 3, 4, 2, c); p.rect(8, 3, 4, 2, c); } }, { outline: false });
// zwart silhouet van een tekening
const sils = new WeakMap();
export function silhouette(im) { let c = sils.get(im); if (c) return c; c = canvas(im.width, im.height); const x = c.getContext('2d'); x.drawImage(im, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#080c24'; x.fillRect(0, 0, c.width, c.height); sils.set(im, c); return c; }
