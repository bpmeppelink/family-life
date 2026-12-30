// De achterwand (noordmuur) van elke kamer staat in volle hoogte overeind,
// met alles wat er op de foto's aan of tegen die muur zit. Licht van linksboven, zie teken.js.
import { PPM, hash, makeSprite, rng } from './pix.js';
import { leaves, RAMP } from './art.js';
import { hangingPlant } from './flora.js';
import { bol, buis, deurtje, hout, kussen, lade, plaat, ramp, step, tone, vaas, vlak } from './teken.js';

export const TALL = 38;
const M = (m) => Math.round(m * PPM);
const WHITE = '#e9e4d8', LIJST = '#f4efe2', MESSING = '#d8a848', KOPER = '#c8824c';

// zacht patroon op het behang: geeft per pixel een klein stapje lichter of donkerder
const BEHANG = {
  streep: (x) => (x % 8 < 4 ? 0.28 : -0.28),
  blad: (x, y) => { const r = Math.floor(y / 8), a = (x + (r % 2) * 5) % 10, b = y % 8; if (a === 5 && b > 0 && b < 7) return -0.75; if ((b === 2 && (a === 3 || a === 4)) || (b === 1 && a === 2) || (b === 4 && (a === 6 || a === 7)) || (b === 3 && a === 8)) return 0.95; return 0; },
  ruit: (x, y) => { const u = (x + y) % 10, v = (x - y + 200) % 10; return u === 0 || v === 0 ? -0.6 : (x + y) % 10 === 5 && (x - y + 200) % 10 === 5 ? 1.2 : 0; },
};
// wM breedte; wall = kleur; holes = deuropeningen [x0,x1] in meters vanaf links (doorzichtig)
export function backdrop(wM, { wall = WHITE, lower = null, holes = [], beams = false, pat = null } = {}, draw) {
  const w = M(wM), h = TALL + 4;
  return makeSprite(w, h, (p, W, H, ctx) => {
    const R = ramp(wall), B = BEHANG[pat];
    // muur: licht van boven, donkerder in de hoeken
    vlak(p, 0, 4, w, h - 4, (x, y) => { let q = 4.55 - (y / TALL) * 0.9 - Math.max(0, 1 - Math.min(x, w - 1 - x) / 4) * 1.1; if (B) q += B(x, y); else if (hash(x >> 1, y >> 1, 12) < 0.05) q -= 0.55; return step(R, q); });
    if (lower === 'wains') { // houten lambrisering met panelen
      p.rect(0, 21, w, h - 21, tone(LIJST, -0.6)); const n = Math.max(1, Math.round(w / 12)), cw = w / n;
      for (let i = 0; i < n; i++) { const x = Math.round(i * cw) + 2, q = Math.round((i + 1) * cw) - x - 1; p.rect(x, 25, q, 11, tone(LIJST, -2)); p.rect(x + 1, 26, q - 1, 10, tone(LIJST, 1)); p.rect(x + 1, 26, q - 2, 9, tone(LIJST, -0.4)); }
      p.rect(0, 20, w, 1, '#fffcf2'); p.rect(0, 21, w, 2, LIJST); p.rect(0, 23, w, 1, tone(LIJST, -2.4));
    }
    if (lower === 'tile') tegels(p, 0, 20, w, h - 20);
    // plint en kroonlijst
    p.rect(0, h - 6, w, 5, LIJST); p.rect(0, h - 6, w, 1, '#fffcf2'); p.rect(0, h - 5, w, 1, tone(LIJST, -1)); p.rect(0, h - 2, w, 1, tone(LIJST, -1.2)); p.rect(0, h - 1, w, 1, '#6c5c58');
    if (beams) atticBeams(p, w, h); else { p.rect(0, 4, w, 2, LIJST); p.rect(0, 4, w, 1, tone(LIJST, -1.4)); p.rect(0, 6, w, 1, tone(wall, -2)); }
    draw && draw(p, w, h);
    p.rect(0, 0, w, 4, '#3c2a2c'); p.rect(0, 0, w, 1, '#8c6a58'); p.rect(0, 3, w, 1, '#241820');
    for (const [a, b] of holes) { const x0 = M(a), x1 = M(b); ctx.clearRect(x0, 9, x1 - x0, h - 8); for (const x of [x0 - 3, x1]) { p.rect(x, 7, 3, h - 7, LIJST); p.rect(x, 7, 1, h - 7, '#fffcf2'); p.rect(x + 2, 7, 1, h - 7, tone(LIJST, -2)); p.rect(x, h - 5, 3, 4, tone(LIJST, -0.6)); } p.rect(x0 - 4, 5, x1 - x0 + 8, 3, LIJST); p.rect(x0 - 4, 5, x1 - x0 + 8, 1, '#fffcf2'); p.rect(x0 - 3, 8, x1 - x0 + 6, 1, tone(LIJST, -2.4)); }
  }, { outline: false });
}
// langwerpige wandtegels in halfsteensverband, elk met een glimmende bovenrand
function tegels(p, x, y, w, h, c = '#e6e8e4', { bw = 7, bh = 4, rand = true } = {}) {
  const R = ramp(c); vlak(p, x, y, w, h, (i, j) => { const r = Math.floor(j / bh), o = (r % 2) * (bw >> 1), b = Math.floor((i + o) / bw), l = (i + o) - b * bw, m = j % bh; if (m === bh - 1 || l === bw - 1) return tone(c, -1.6); let q = 4 + (hash(b, r, 77) - 0.5) * 1.2; if (m === 0) q += 1.6; else if (l === 0) q += 0.8; return step(R, q); });
  if (rand) { p.rect(x, y - 1, w, 1, tone(c, 2.4)); p.rect(x, y, w, 1, tone(c, -1)); }
}
function atticBeams(p, w, h) { // eiken spanten tegen het witte schuine dak
  const HB = '#7c5238'; p.rect(0, 28, w, 1, tone(WHITE, -1.4)); p.rect(0, 27, w, 1, tone(WHITE, 1.4));
  for (let x = 7; x < w; x += 19) for (let y = 4; y < 28; y++) { const o = Math.round((y - 4) * 0.32 * (x < w / 2 ? -1 : 1) + Math.sin(y * 0.4 + x) * 0.6); for (let i = 0; i < 4; i++) p.px(x + o + i, y, tone(HB, [1.4, 0.4, -0.6, -2][i] + (hash(x + i, y >> 1, 5) > 0.75 ? -1 : 0))); p.px(x + o + 4, y, tone(WHITE, -1.6)); }
  for (let i = 0; i < w; i++) for (let j = 0; j < 4; j++) p.px(i, 14 + j, tone(HB, [1.8, 0.6, -0.4, -2.4][j] + (hash(i >> 2, j, 9) > 0.75 ? -0.9 : 0))); p.rect(0, 18, w, 1, tone(WHITE, -1.8)); for (let x = 9; x < w; x += 19) p.px(x, 16, '#2c1a18');
}
// raam met uitzicht, linnen gordijnen en een vensterbank met een plantje
export function sashWindow(p, x, y, w, h, { gordijn = '#ece2cc', plant = true } = {}) {
  p.rect(x - 2, y - 2, w + 4, h + 4, LIJST); p.rect(x - 2, y - 2, w + 4, 1, '#fffcf2'); p.rect(x + w, y - 1, 1, h + 2, tone(LIJST, -1.4)); p.rect(x - 1, y - 1, w + 2, 1, tone(LIJST, -2.4));
  vlak(p, x, y, w, h, (i, j) => { const v = j / h, t = 0.56 + Math.sin((i + x) * 0.8) * 0.06 + Math.sin((i + x) * 0.31) * 0.05; if (v > t + 0.24) return tone('#7cb850', (i * 3 + j) % 7 === 0 ? 1.2 : 0); if (v > t) return tone('#3f8048', hash(i + x, j, 3) > 0.6 ? 1.4 : v < t + 0.06 ? 1.6 : 0); if (Math.abs(j - h * 0.28) < 1.5 && Math.abs(i - w * 0.62) < 3.4 - Math.abs(j - h * 0.28)) return '#f8fcff'; return tone('#90c8e8', 1.6 - v * 2); });
  p.line(x + 1, y + h - 5, x + 5, y + h - 9, 'rgba(255,255,255,0.5)');
  p.rect(x + (w >> 1), y, 1, h, '#fffcf2'); p.rect(x, y + (h >> 1), w, 1, '#fffcf2'); p.rect(x, y + (h >> 1) + 1, w, 1, 'rgba(60,70,90,0.35)');
  p.rect(x - 3, y + h + 1, w + 6, 2, '#fffcf2'); p.rect(x - 3, y + h + 3, w + 6, 1, tone(LIJST, -2.6));
  if (gordijn) { // roede met plooien aan beide kanten
    p.rect(x - 6, y - 3, w + 12, 1, tone(MESSING, 1)); p.px(x - 7, y - 3, tone(MESSING, 3)); p.px(x + w + 6, y - 3, tone(MESSING, 3));
    for (const s of [0, 1]) for (let i = 0; i < 6; i++) { const X = s ? x + w + 5 - i : x - 6 + i, len = h + 4 - (i > 4 ? 6 : 0); for (let j = 0; j < len; j++) { const open = j < len * 0.55 ? 0 : 1; if (i === 5 && open) continue; p.px(X, y - 2 + j, tone(gordijn, [0.4, 1.6, -0.6, 0.8, -1.4, 0.2][s ? 5 - i : i] - (j < 2 ? 1 : 0) - j * 0.02)); } }
    for (const X of [x - 6, x + w + 1]) p.rect(X, y + Math.round(h * 0.62), 5, 1, tone(MESSING, 0));
  }
  if (plant) { leaves(p, [[x + w - 3, y + h - 4, 3, 3]], RAMP.fern, x + 3); buis(p, x + w - 5, y + h - 2, 4, 3, '#c8704c'); }
}
// schilderijtjes: lijst met passe-partout en een echt voorstellinkje
const DOEK = {
  zee: (i, j, w, h) => { const v = j / h; if (v < 0.5) return tone('#e8d0a8', 1 - v * 2); if (v < 0.6) return tone('#4c8498', 1); return tone('#4c8498', (i + j * 2) % 5 === 0 ? 1.6 : -0.6); },
  heuvels: (i, j, w, h) => { const t = 0.45 + Math.sin(i * 0.7) * 0.12, v = j / h; return v < t ? tone('#a8ccd8', 1 - v) : v < t + 0.25 ? tone('#6c9870', 0.6) : tone('#c89c50', (i + j) % 3 ? 0 : 1); },
  zon: (i, j, w, h) => (Math.hypot(i - w * 0.55, j - h * 0.42) < h * 0.26 ? '#f8e0a0' : j > h * 0.62 ? tone('#a8584c', i % 3 ? 0 : 1) : tone('#e09468', 0.6 - (j / h))),
  bloem: (i, j, w, h) => { const d = Math.hypot(i - w / 2 + 0.5, j - h * 0.35); if (d < 1.1) return '#f0c040'; if (d < w * 0.34) return tone('#d86c7c', (i + j) % 2 ? 0 : 1); if (Math.abs(i - w / 2 + 0.5) < 0.6 && j > h * 0.4) return '#4c8450'; return '#f0e4cc'; },
  vormen: (i, j, w, h) => (Math.hypot(i - w * 0.35, j - h * 0.4) < h * 0.3 ? '#c8644c' : i > w * 0.5 && j > h * 0.45 ? '#34607c' : j > h * 0.75 ? '#d8a848' : '#efe4cc'),
};
function lijst(p, x, y, w, h, doek, { col = '#6c4634', passe = 1 } = {}) {
  p.rect(x + 1, y + h, w, 1, 'rgba(50,36,48,0.4)'); p.rect(x + w, y + 1, 1, h - 1, 'rgba(50,36,48,0.28)'); p.rect(x, y, w, h, col); p.rect(x, y, w, 1, tone(col, 2)); p.rect(x, y, 1, h, tone(col, 1.2)); p.rect(x, y + h - 1, w, 1, tone(col, -2));
  p.rect(x + 1, y + 1, w - 2, h - 2, passe ? '#f8f2e4' : tone(col, -3)); const a = 1 + passe; vlak(p, x + a, y + a, w - a * 2, h - a * 2, DOEK[doek]); p.line(x + w - a - 3, y + a, x + w - a - 1, y + a + 2, 'rgba(255,255,255,0.35)');
}
function wandlamp(p, x, y) { p.rect(x + 1, y + 4, 2, 4, tone(MESSING, 0)); p.rect(x + 1, y + 4, 1, 4, tone(MESSING, 2)); vlak(p, x - 1, y, 6, 5, (i, j) => (i + j * 0.5 < 1.4 || 5 - i + j * 0.5 < 1.4 ? (j > 1 ? tone('#f4dca4', 1) : null) : tone('#f8e4b0', 1.6 - j * 0.3))); p.rect(x - 1, y + 4, 6, 1, '#fffbe4'); }
const BOOKS = ['#a83c3c', '#34588c', '#d0a044', '#3a7a5c', '#6c4878', '#c4703c', '#34303c', '#e2d6bc', '#7098b0', '#884834', '#bcb4a4', '#c86c7c'];
export function books(p, x, y, w, h, seed) { // ruggen van verschillende hoogte, met een bandje of titel, en af en toe een schuin boek
  const r = rng(seed); let i = 0;
  while (i < w) {
    const t = r() < 0.62 ? 1 : 2, c = BOOKS[Math.floor(r() * BOOKS.length)], hh = Math.max(3, h - Math.floor(r() * 3)), q = Math.min(t, w - i), Y = y + h - hh; if (r() < 0.05) { i += 1; continue; }
    p.rect(x + i, Y, q, hh, c); p.rect(x + i, Y, 1, hh, tone(c, t > 1 ? 1.4 : 0.3)); p.rect(x + i, Y, q, 1, tone(c, 2)); if (r() < 0.55) p.rect(x + i, Y + 1 + Math.floor(r() * 2), q, 1, r() < 0.5 ? tone(MESSING, 1) : '#f4ecd8'); p.rect(x + i, y + h - 1, q, 1, tone(c, -1.6)); i += t;
  }
}
// tekening een stuk naar rechts schuiven
function shift(p, dx, fn) { p.ctx.save(); p.ctx.translate(dx, 0); fn(p); p.ctx.restore(); }
function bookcase(p, x0, x1, h, seed) { // witte vakkenkast tot het plafond, met paneeldeurtjes eronder
  const c = '#f0eadc'; p.rect(x0, 4, x1 - x0, h - 5, c); p.rect(x0, 4, x1 - x0, 2, tone(c, 2)); p.rect(x0, 6, x1 - x0, 1, tone(c, -2)); p.rect(x1 - 1, 5, 1, h - 6, tone(c, -2));
  const n = Math.max(1, Math.round((x1 - x0) / 14)), cw = (x1 - x0) / n;
  const DING = [(x, y) => { bol(p, x + 3, y + 3, 2.4, 2.6, '#c8703c'); p.rect(x + 7, y + 1, 3, 5, '#f4ecd8'); p.rect(x + 8, y + 2, 1, 2, '#5890b0'); }, (x, y) => { leaves(p, [[x + 4, y + 2, 4, 2]], RAMP.fern, x); buis(p, x + 3, y + 3, 3, 3, '#e4d8c0'); p.rect(x + 8, y + 3, 2, 3, '#d8a848'); }, (x, y) => { p.rect(x + 1, y + 4, 6, 1, '#a83c3c'); p.rect(x + 1, y + 5, 7, 1, '#34588c'); bol(p, x + 4, y + 2.5, 1.7, 1.8, MESSING); }];
  for (let i = 0; i < n; i++) {
    const x = Math.round(x0 + i * cw) + 2, w = Math.round(cw) - 3;
    for (let r = 0; r < 3; r++) { const y = 7 + r * 7; p.rect(x, y, w, 6, '#6c5a58'); p.rect(x, y, w, 1, '#443440'); p.rect(x, y, 1, 6, '#54444c'); if ((i * 3 + r) % 5 !== 2) books(p, x, y + 1, w, 5, seed + i * 7 + r); else DING[(i + r) % 3](x, y); p.rect(x, y + 6, w, 1, tone(c, 2)); p.rect(x + w, y, 1, 7, tone(c, -1.4)); }
    p.rect(x - 1, 28, w + 2, 1, tone(c, 2.6)); p.rect(x - 1, 29, w + 2, 1, tone(c, -2.4)); deurtje(p, x - 1, 30, w + 2, 9, c, { knop: i % 2 ? 'l' : 'r', k: 0.3 });
  }
  p.rect(x0, h - 3, x1 - x0, 2, tone(c, -0.6)); p.rect(x0, h - 1, x1 - x0, 1, '#4c3c40');
}

// gangkast: groen geschilderd met een eiken blad, laden, paneeldeurtjes en in het midden een open vak met manden en schoenen
function gangkast(p, x, y, w) {
  const g = '#5c8a78', E = '#b4783c', mid = 16, zij = (w - mid) >> 1, X = x + zij, bodem = y + 20;
  p.rect(x + 1, y + 2, w, 20, 'rgba(50,36,48,0.35)');                                     // slagschaduw op de muur
  p.rect(x + 1, bodem, w - 2, 4, '#3a2a30'); for (const q of [x + 1, X - 2, X + mid, x + w - 4]) plaat(p, q, bodem, 3, 4, E, { k: -0.6 }); // pootjes met donker eronder
  plaat(p, x, y + 3, w, 17, g, { d: 1 }); p.rect(x, y + 3, w, 1, tone(g, -3)); p.rect(x, bodem - 1, w, 1, tone(g, -2.4));
  for (const q of [x + 1, X + mid]) { // laden met een messing greep en daaronder twee deurtjes
    const b = zij - 1, h = b >> 1; lade(p, q, y + 4, b, 5, g, { k: 0.7 });
    p.rect(q, y + 9, b, 1, tone(g, -3)); deurtje(p, q, y + 10, h, 9, g, { knop: 'r', k: 0.5 }); deurtje(p, q + h, y + 10, b - h, 9, g, { knop: 'l', k: 0.5 });
  }
  p.rect(X, y + 4, mid, 15, '#38303c'); p.rect(X, y + 4, 1, 15, '#241c28'); p.rect(X, y + 4, mid, 1, '#241c28'); hout(p, X, y + 11, mid, 1, E, { plank: 60 });
  for (const q of [X + 1, X + 9]) { vlak(p, q, y + 6, 6, 5, (i, j) => tone('#c8965c', j === 0 ? 2 : (i + j) % 2 ? 0.6 : -1.2)); p.rect(q + 2, y + 7, 2, 1, '#5c3c28'); } // manden
  for (const [q, c] of [[X + 1, '#8c4c2c'], [X + 5, '#8c4c2c'], [X + 10, '#4c78a8'], [X + 13, '#4c78a8']]) { const l = q < X + 9 ? 3 : 2; p.rect(q, y + 14, 2, 2, tone(c, 1)); p.rect(q, y + 16, l, 2, tone(c, 0.4)); p.rect(q, y + 18, l, 1, '#f0e4cc'); } // laarsjes en gympen
  hout(p, x - 1, y, w + 2, 2, E, { plank: 60, k: 0.8 }); p.rect(x - 1, y, w + 2, 1, tone(E, 2.6)); p.rect(x - 1, y + 2, w + 2, 1, tone(E, -2.2)); // eiken blad
  // op het blad: bakje met sleutels, post en een vaas met bloemen
  p.rect(x + 11, y - 2, 6, 1, tone('#4c78a8', 1.6)); p.rect(x + 12, y - 1, 4, 1, tone('#4c78a8', -0.6)); p.px(x + 13, y - 3, tone(MESSING, 2)); p.px(x + 15, y - 3, tone(MESSING, 0));
  p.rect(X + 5, y - 1, 7, 1, '#f8f2e4'); p.rect(X + 6, y - 2, 6, 1, '#e0c8a0'); p.px(X + 10, y - 2, '#c8503c');
  const v = x + w - 17; leaves(p, [[v + 2, y - 7, 3, 2]], RAMP.fern, v); for (const [a, b, c] of [[0, -8, '#e8788c'], [3, -10, '#f4c850'], [5, -7, '#e8788c'], [2, -7, '#fff4e0']]) { p.rect(v + a, y + b, 2, 2, c); p.px(v + a, y + b, tone(c, 2)); } vaas(p, v, y - 5, 5, 5, '#e8e0d0');
}

// ================= begane grond (breedtes horen bij de kamers in house.js) =================
export const WALLS = {
  // boekenwand; links de opening naar de gang met de mintgroene deur
  woonkamer: (w, holes) => backdrop(w, { holes }, (p, W, h) => {
    const g = '#62a894'; plaat(p, 22, 9, 6, 32, g, { d: 1 }); for (const [y, q] of [[12, 11], [27, 11]]) { p.rect(23, y, 4, q, tone(g, -2)); p.rect(24, y + 1, 3, q - 1, tone(g, 0.6)); } p.rect(25, 24, 2, 1, tone(MESSING, 2)); p.px(26, 25, tone(MESSING, -2));
    bookcase(p, 32, W - 1, h, 11); hangingPlant(9, 17, 5)(p, W - 12, 5);
  }),
  keuken: (w, nieuw = false) => backdrop(w, { wall: nieuw ? '#dfcfa6' : '#a8827c', pat: 'streep' }, (p, W, h) => {
    tegels(p, 0, 18, 76, h - 18, '#ece9de', { bw: 8, bh: 4 });
    const plank = (x, y, b) => { hout(p, x, y, b, 2, '#b8804c', { plank: 60, k: 0.5 }); p.rect(x, y + 2, b, 1, 'rgba(60,30,40,0.45)'); for (const q of [x + 2, x + b - 3]) p.rect(q, y + 2, 1, 2, tone(MESSING, -1)); };
    const potje = (x, y, c, k = 6) => { p.rect(x, y - k, 3, k, tone('#dcecec', 0)); p.rect(x, y - k + 2, 3, k - 2, c); p.rect(x, y - k + 2, 1, k - 2, tone(c, 1.6)); p.rect(x, y - k, 3, 1, '#7a5840'); p.px(x + 2, y - k + 1, '#ffffff'); };
    plank(1, 13, 16); [['#c89048', 5], ['#a84a3a', 4], ['#e0c878', 6], ['#7c9a4c', 5]].forEach(([c, k], i) => potje(2 + i * 4, 13, c, k));
    // schouw met een messing rand
    p.poly([[25, 4], [36, 4], [42, 17], [19, 17]], '#e6e0d2'); p.poly([[25, 4], [29, 4], [25, 17], [19, 17]], '#fbf8ee'); p.poly([[34, 4], [36, 4], [42, 17], [38, 17]], '#c4bcac'); for (let j = 0; j < 12; j += 4) p.rect(26 - j * 0.35, 6 + j, 9 + j * 0.7, 1, '#d2cabb'); p.rect(18, 16, 25, 4, '#f6f1e4'); p.rect(18, 16, 25, 1, '#fffcf2'); p.rect(18, 19, 25, 1, tone(MESSING, 0)); p.rect(18, 20, 25, 1, '#8c8478'); p.rect(24, 20, 12, 1, '#fff0b0');
    plank(46, 13, 30); ['#c89048', '#e4dcc8', '#a84a3a', '#d8b858', '#8cb0b8', '#c86a4c', '#6c9a6c'].forEach((c, i) => potje(47 + i * 4, 13, c, 5 + (i * 2) % 3));
    p.rect(47, 21, 27, 1, tone(MESSING, 1)); for (const [x, k, c] of [[49, 5, '#a86c40'], [52, 6, '#b8c0c8'], [68, 6, '#b8c0c8'], [71, 5, '#a86c40']]) { p.rect(x, 22, 1, k, c); p.rect(x - 1, 21 + k, 3, 2, tone(c, 1)); } // rek met lepels
  }),
  bad: (w) => backdrop(w, { wall: '#d6dcd4', lower: 'tile' }, (p, W) => {
    vlak(p, 0, 4, 24, 37, (i, j) => { const b = Math.floor((i + (Math.floor(j / 8) % 2) * 6) / 12), r = Math.floor(j / 8); if (j % 8 === 7 || (i + (r % 2) * 6) % 12 === 11) return '#50545e'; return tone('#8a8e98', (hash(b, r, 4) - 0.5) * 1.6 + (j % 8 === 0 ? 1.2 : 0) + (hash(i, j, 6) > 0.9 ? 1 : 0)); }); p.rect(23, 4, 1, 37, '#c8ccd0');
    buis(p, 11, 7, 1, 19, KOPER); buis(p, 7, 6, 9, 2, KOPER, { liggend: true }); p.rect(7, 8, 9, 1, tone(KOPER, -3)); for (const [x, y] of [[8, 10], [11, 12], [14, 10], [9, 15], [14, 15]]) p.rect(x, y, 1, 2, 'rgba(200,236,248,0.8)'); buis(p, 9, 24, 5, 3, KOPER, { liggend: true }); p.rect(3, 20, 5, 1, '#c8ccd0'); p.rect(4, 17, 2, 3, '#e8a0ac'); p.rect(6, 18, 1, 2, '#78b8a0'); // regendouche en flesjes
    for (const x of [30, 39]) p.rect(x, 9, 1, 22, '#2c2e38'); for (let y = 11; y < 31; y += 4) p.rect(30, y, 10, 1, '#3c3f4c'); kussen(p, 31, 12, 8, 9, '#cc8c7c', { r: 1 }); p.rect(31, 18, 8, 1, '#f4e4d4'); kussen(p, 32, 23, 6, 7, '#f0eadc', { r: 1 }); p.rect(32, 28, 6, 1, '#7cb0a8'); // handdoekenrek
    p.ellipse(48, 17, 6, 11, tone(MESSING, -1)); p.ellipse(48, 17, 5, 11, tone(MESSING, 2)); vlak(p, 43, 7, 11, 21, (i, j) => { const u = (i - 5) / 4.6, v = (j - 10) / 9.8; return u * u + v * v > 1 ? null : (i + j) % 13 < 3 ? '#e8f6f8' : tone('#b0ccd4', 0.6 - j * 0.05); }); // ovale spiegel
    hangingPlant(9, 16, 8)(p, W - 7, 5);
  }),
  wc: (w) => backdrop(w, { wall: '#5c7c80', lower: 'tile', pat: 'blad' }, (p) => {
    hout(p, 2, 16, 15, 2, '#c08c54', { plank: 60, k: 0.4 }); p.rect(2, 18, 15, 1, 'rgba(30,20,40,0.45)'); for (const [y, x] of [[13, 3], [13, 6], [10, 4]]) { p.rect(x, y, 3, 3, '#f8f4ea'); p.px(x + 1, y + 1, '#c0b4a4'); p.rect(x + 2, y, 1, 3, '#d8d0c4'); } buis(p, 12, 13, 3, 3, '#d8785c'); leaves(p, [[13, 11, 3, 3]], RAMP.fern, 6);
    lijst(p, 20, 8, 10, 10, 'bloem', { col: '#d8a848' }); p.rect(24, 23, 5, 1, tone(MESSING, 1)); p.rect(24, 24, 4, 4, '#fbf8f0'); p.rect(27, 24, 1, 4, '#d0c8bc'); p.rect(24, 28, 3, 3, '#f0ebe0'); // rol
  }),
  bijkeuken: (w) => backdrop(w, { wall: '#dce4e0', lower: 'tile' }, (p) => {
    for (const x of [1, 9]) deurtje(p, x, 7, 8, 11, '#8cb0a8', { knop: x === 1 ? 'r' : 'l', k: 0.3 }); p.rect(1, 18, 16, 1, 'rgba(40,50,60,0.4)'); sashWindow(p, 24, 8, 12, 12, { gordijn: null });
    p.rect(41, 8, 1, 27, '#c8503c'); p.rect(41, 8, 1, 5, '#f09078'); p.rect(39, 34, 5, 2, '#a8683c'); vlak(p, 38, 36, 7, 4, (i) => tone('#e0bc5c', i % 2 ? 1 : -1)); p.rect(38, 8, 7, 1, tone(MESSING, -1));
    p.poly([[48, 7], [52, 7], [54, 14], [54, 37], [46, 37], [46, 14]], '#6c7480'); vlak(p, 46, 8, 8, 28, (i, j) => { if (j < 6 && Math.abs(i - 3.5) > 1.5 + j * 0.4) return null; return tone('#a4c8c0', ((i * 5 + j * 3) % 11 === 0 ? 2.4 : (i * 5 + j * 3) % 11 === 5 ? -1.6 : 0) + 0.4 - i * 0.12); }); p.rect(48, 37, 1, 4, '#4c505c'); p.rect(52, 37, 1, 4, '#4c505c');
  }),
  gangNoord: (w) => backdrop(w, { lower: 'wains', wall: '#dcd2bc', pat: 'streep' }, (p) => { // voordeur van binnen
    shift(p, 16, () => {
      const g = '#2f6a58'; p.rect(-2, 4, 20, 38, LIJST); p.rect(-2, 4, 1, 38, '#fffcf2'); p.rect(17, 4, 1, 38, tone(LIJST, -2)); plaat(p, 1, 6, 14, 36, g, { d: 0.8 });
      p.rect(2, 8, 12, 15, tone(g, -3)); vlak(p, 3, 9, 10, 13, (i, j) => ((i === 3 || i === 6) ? tone(g, 0.6) : j > 7 ? tone('#6ca85c', (i + j) % 4 === 0 ? 1.6 : 0) : (i + j) % 7 < 2 ? '#d8f0f8' : tone('#90c8dc', 1 - j * 0.15))); p.rect(3, 15, 10, 1, tone(g, 0.6));
      p.rect(5, 26, 6, 2, tone(MESSING, 0)); p.rect(5, 26, 6, 1, tone(MESSING, 3)); p.rect(12, 25, 1, 3, tone(MESSING, 2)); p.px(12, 28, tone(MESSING, -2)); p.rect(3, 31, 10, 8, tone(g, -2.4)); p.rect(4, 32, 9, 7, tone(g, 1.6)); p.rect(4, 32, 8, 6, tone(g, 0.4)); p.rect(1, 40, 14, 1, tone(MESSING, -1));
    });
    hout(p, 1, 9, 12, 2, '#9c6844', { plank: 60 }); for (const x of [2, 6, 10]) { p.px(x + 1, 11, tone(MESSING, 2)); } kussen(p, 1, 12, 6, 17, '#405c84', { r: 2 }); p.rect(4, 13, 1, 15, '#2a3c60'); p.px(5, 17, MESSING); p.px(5, 21, MESSING); kussen(p, 7, 12, 6, 14, '#c88438', { r: 2 }); p.rect(9, 12, 2, 10, '#a83c48'); p.rect(9, 12, 1, 10, '#d87078'); // jassen aan de kapstok
    lijst(p, 36, 8, 10, 11, 'heuvels', { col: '#26262e' });
  }),
  gang: (w) => backdrop(w, { lower: 'wains', wall: '#dcd2bc', pat: 'streep' }, (p, W) => { // houten blokjes aan de muur, met de gangkast eronder
    for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) { const c = ['#d8a860', '#a87438', '#c08c48', '#8c5c2c', '#e4c08c'][(i * 3 + j * 2) % 5], x = 14 + i * 4, y = 7 + j * 4 + (i % 2); p.rect(x + 1, y + 1, 4, 4, 'rgba(50,30,40,0.35)'); plaat(p, x, y, 4, 4, c); }
    wandlamp(p, 5, 7); wandlamp(p, 48, 7); gangkast(p, 2, 18, W - 4);
  }),
  hal: (w, holes) => backdrop(w, { lower: 'wains', holes, wall: '#dcd2bc', pat: 'streep' }, (p) => { lijst(p, 31, 7, 12, 12, 'zee', { col: '#26262e' }); }),
  kamer: (w) => backdrop(w, { wall: '#b8c4c4', pat: 'blad' }, (p, W) => { p.ellipse(16, 15, 7, 7, tone('#a8703c', -0.6)); p.ellipse(16, 15, 6, 6, tone('#a8703c', 1.6)); vlak(p, 11, 10, 11, 11, (i, j) => (Math.hypot(i - 5, j - 5) > 5.3 ? null : (i + j) % 9 < 2 ? '#e8f6f8' : tone('#a4c0c8', 0.8 - j * 0.12))); lijst(p, 31, 8, 15, 14, 'heuvels'); lijst(p, 49, 9, 10, 11, 'zon', { col: '#26262e' }); hangingPlant(10, 18, 6)(p, W - 13, 5); }),
  werkkamer: (w) => backdrop(w, { wall: '#90a064', pat: 'ruit' }, (p) => { sashWindow(p, 27, 9, 13, 19, { gordijn: '#e8dcb8', plant: false }); lijst(p, 50, 8, 17, 13, 'zee', { col: '#d8b878' }); }),
  // saliegroene slaapkamer: twee ramen aan weerszijden van het bed
  slaapkamer: (w) => backdrop(w, { wall: '#849a76', pat: 'blad' }, (p) => { sashWindow(p, 20, 9, 13, 19); sashWindow(p, 79, 9, 13, 19); hangingPlant(8, 13, 3)(p, 5, 5); lijst(p, 44, 8, 11, 9, 'bloem', { col: '#d8a848', passe: 1 }); lijst(p, 58, 8, 11, 9, 'heuvels', { col: '#d8a848', passe: 1 }); }),
};

// ================= zolder =================
export const ATTIC = {
  slaap: (w, holes) => backdrop(w, { beams: true, holes }, (p) => shift(p, 14, () => { // boogvenster
    p.ellipse(23, 13, 9, 7, LIJST); p.rect(14, 13, 19, 21, LIJST); p.ellipse(23, 13, 7, 5, '#a8d4ec'); vlak(p, 16, 13, 15, 20, (i, j) => (j > 13 + Math.sin(i * 0.8) * 1.4 ? tone('#4c8c50', hash(i, j, 3) > 0.6 ? 1.4 : 0) : (i + j) % 12 < 2 ? '#eaf8fc' : tone('#a0d0ec', 1 - j * 0.06))); for (const x of [20, 26]) p.rect(x, 8, 1, 25, '#fffcf2'); for (const y of [14, 20, 26]) p.rect(16, y, 15, 1, '#fffcf2'); p.rect(12, 34, 23, 2, '#fffcf2'); p.rect(12, 36, 23, 1, tone(LIJST, -2.6));
  })),
  overloop: (w, holes) => backdrop(w, { beams: true, holes }, (p) => { lijst(p, 5, 20, 12, 10, 'vormen', { col: '#26262e' }); shift(p, 32, () => { p.rect(27, 4, 1, 7, '#2c2c36'); p.rect(25, 10, 5, 10, '#2c2c36'); p.rect(26, 12, 3, 7, '#ffe49c'); p.rect(27, 13, 1, 6, '#fffbe0'); p.rect(24, 10, 7, 1, '#5c6070'); p.rect(24, 20, 7, 1, '#5c6070'); }); }),
  sport: (w) => backdrop(w, { beams: true }, (p) => { skylight(p, 46, 8); lijst(p, 28, 20, 9, 11, 'zon'); }),
  kind: (w) => backdrop(w, { wall: '#c8d0c8', beams: true }, (p, W) => { skylight(p, 45, 7); // slinger met vlaggetjes
    for (let i = 0; i < W; i++) p.px(i, 20 + Math.round(Math.abs(Math.sin(i / W * Math.PI * 3)) * 3), '#fff8e4'); for (let i = 0; i < 14; i++) { const x = 3 + i * 7.3, y = 21 + Math.round(Math.abs(Math.sin((x + 2) / W * Math.PI * 3)) * 3), c = ['#e0604c', '#f0b83c', '#5898c8', '#58a878', '#e88ca8'][i % 5]; p.rect(x, y, 5, 1, tone(c, 1.4)); p.rect(x, y + 1, 5, 1, c); p.rect(x + 1, y + 2, 3, 2, c); p.rect(x + 2, y + 4, 1, 1, tone(c, -1)); } }),
};
function skylight(p, x, y) { hout(p, x - 1, y - 1, 16, 20, '#c49058', { v: true, plank: 60, k: 0.3 }); p.rect(x + 1, y + 1, 12, 16, '#7c5030'); vlak(p, x + 2, y + 2, 11, 15, (i, j) => { const n = Math.hypot((i - 4.5) / 2.6, (j - 9) / 1.7) < 1 || Math.hypot((i - 7) / 2.4, (j - 8) / 2) < 1; return n ? '#f8fcff' : (i + j) % 14 < 2 ? '#e4f6fc' : tone('#80c0e8', 1.4 - j * 0.12); }); p.rect(x - 1, y + 19, 16, 1, 'rgba(60,40,40,0.4)'); p.rect(x + 6, y + 17, 3, 1, tone(MESSING, 2)); }
