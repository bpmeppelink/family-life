// Moestuin: schoffelen, zaaien, water geven, groeien per dag, oogsten. Tegels van 1 m (16 px).
import { makeSprite, shade, PPM } from './pix.js';
import { C } from './world.js';
import { inSeason } from './kalender.js';

export const CROPS = {
  wortel: { name: 'Wortel', seeds: 'wortelzaadjes', sow: 'Wortels', days: 3, price: 10, seed: 4, regrow: 0 },
  sla: { name: 'Sla', seeds: 'slazaadjes', sow: 'Sla', days: 3, price: 9, seed: 3, regrow: 0 },
  tomaat: { name: 'Tomaat', seeds: 'tomatenzaadjes', sow: 'Tomaten', days: 5, price: 9, seed: 12, regrow: 2 },
  aardbei: { name: 'Aardbei', seeds: 'aardbeienzaadjes', sow: 'Aardbeien', days: 4, price: 11, seed: 18, regrow: 3 },
  pompoen: { name: 'Pompoen', seeds: 'pompoenzaadjes', sow: 'Pompoenen', days: 6, price: 36, seed: 14, regrow: 0 },
  // groente die bij een seizoen hoort (kalender.js bepaalt welk)
  radijs: { name: 'Radijs', seeds: 'radijszaadjes', sow: 'Radijzen', days: 2, price: 7, seed: 3, regrow: 0 },
  mais: { name: 'Mais', seeds: 'maiskorrels', sow: 'Mais', days: 5, price: 26, seed: 9, regrow: 0, veld: true },
  biet: { name: 'Biet', seeds: 'bietenzaadjes', sow: 'Bieten', days: 4, price: 17, seed: 6, regrow: 0 },
  boerenkool: { name: 'Boerenkool', seeds: 'boerenkoolzaadjes', sow: 'Boerenkool', days: 4, price: 9, seed: 12, regrow: 2 },
  spruitjes: { name: 'Spruitjes', seeds: 'spruitjeszaadjes', sow: 'Spruitjes', days: 5, price: 24, seed: 9, regrow: 0 },
  spinazie: { name: 'Spinazie', seeds: 'spinaziezaadjes', sow: 'Spinazie', days: 2, price: 9, seed: 4, regrow: 0 },
  erwt: { name: 'Doperwten', seeds: 'erwtenzaadjes', sow: 'Doperwten', days: 4, price: 8, seed: 12, regrow: 2 },
  boon: { name: 'Sperziebonen', seeds: 'bonenzaadjes', sow: 'Sperziebonen', days: 4, price: 9, seed: 13, regrow: 2 },
  courgette: { name: 'Courgette', seeds: 'courgettezaadjes', sow: 'Courgettes', days: 4, price: 10, seed: 13, regrow: 2 },
  paprika: { name: 'Paprika', seeds: 'paprikazaadjes', sow: 'Paprika\'s', days: 6, price: 32, seed: 12, regrow: 0 },
  prei: { name: 'Prei', seeds: 'preizaadjes', sow: 'Prei', days: 4, price: 17, seed: 6, regrow: 0 },
  bloemkool: { name: 'Bloemkool', seeds: 'bloemkoolzaadjes', sow: 'Bloemkool', days: 5, price: 25, seed: 9, regrow: 0 },
  // veld: groeit net als mais alleen in een moestuin op gekochte grond (land.js)
  tarwe: { name: 'Tarwe', seeds: 'tarwekorrels', sow: 'Tarwe', days: 4, price: 22, seed: 6, regrow: 0, veld: true },
  gerst: { name: 'Gerst', seeds: 'gerstekorrels', sow: 'Gerst', days: 3, price: 17, seed: 5, regrow: 0, veld: true },
  hop: { name: 'Hop', seeds: 'hopstekjes', sow: 'Hop', days: 5, price: 15, seed: 18, regrow: 2, veld: true },
};
// wiet groeit van water (een bui of de gieter) en is daarna pas te plukken als de zon er een paar uur op heeft geschenen
export function growWeed(t, rain = false) {
  if (t.age >= 4) { if (!rain) return; t.big = true; } // was hij al rijp? Dan maakt een bui hem nog groter
  if (t.age !== 3) { t.age = 3; t.sun = 0; }
}
const randen = new Map(); // de rand om een plaatje, een pixel dik, in een kleur; binnenin is hij doorzichtig
export function omtrek(img, kleur) {
  let r = randen.get(img); if (!r) randen.set(img, (r = {})); if (r[kleur]) return r[kleur];
  const c = document.createElement('canvas'); c.width = img.width + 2; c.height = img.height + 2; const g = c.getContext('2d');
  for (const [a, b] of [[0, 1], [2, 1], [1, 0], [1, 2]]) g.drawImage(img, a, b);
  g.globalCompositeOperation = 'source-in'; g.fillStyle = kleur; g.fillRect(0, 0, c.width, c.height);
  g.globalCompositeOperation = 'destination-out'; g.drawImage(img, 1, 1); return (r[kleur] = c);
}
for (const k of ['ras1', 'ras2', 'ras3']) CROPS[k] = { name: 'Eigen ras', seeds: 'eigen zaadjes', sow: 'Eigen ras', days: 4, price: 10, seed: 0, regrow: 0, aard: '' }; // wat je zelf kruist (ras.js)
export const SUN = 1.5; // uren zon
export const CROP_KEYS = Object.keys(CROPS);
CROPS.wiet = { name: 'Wiet', days: 4, price: 15, regrow: 2 }; // staat vast in de linkerbak, niet te koop als zaadje

// ---- plantjes in 5 groeistadia (0 = zaadje ... 4 = oogstklaar) ----
function cropSprite(kind, st) {
  const hoog = kind === 'hop' && st > 1 ? 14 : 0; // hop klimt langs een hoge paal
  return makeSprite(20, 28 + hoog, (p) => {
    const g = '#4aa838', gd = '#2e7a28', gl = '#8ad85a', x = 10, y = 25 + hoog;
    if (st === 0) { for (const [a, b] of [[4, 21], [9, 23], [14, 20], [7, 18], [13, 24]]) { p.rect(a, b, 2, 2, '#e8d8a0'); p.px(a, b, '#fff8d8'); } return; }
    if (st === 1) { for (const [a, b] of [[5, 22], [13, 23]]) { p.rect(a, b - 4, 1, 4, gd); p.rect(a - 2, b - 5, 2, 1, g); p.rect(a + 1, b - 6, 2, 1, gl); } return; }
    if (kind === 'wortel') { // twee wortels die uit de aarde steken, met veren loof
      for (const [a, b] of [[5, y - 3], [14, y]]) {
        const h = st === 2 ? 6 : 10, root = st === 4 ? 6 : st === 3 ? 2 : 0, top = b - root;
        for (const d of [-3, -1, 1, 3]) { p.line(a, top, a + d, top - h + Math.abs(d), gd); p.line(a + (d > 0 ? 1 : 0), top, a + d, top - h + Math.abs(d), g); p.rect(a + d - 1, top - h + Math.abs(d), 2, 2, gl); }
        if (root) { p.rect(a - 3, top, 6, root - 1, '#f07818'); p.rect(a - 2, top + root - 1, 4, 1, '#d05a10'); p.rect(a - 3, top, 2, root - 2, '#ffa848'); if (st === 4) { p.rect(a, top + 2, 3, 1, '#c85008'); p.px(a - 3, top + 4, '#c85008'); } }
      }
    } else if (kind === 'sla') {
      const q = st === 2 ? 4 : st === 3 ? 6 : 8; p.ellipse(x, y - q + 1, q, q - 1, gd); for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [-0.7, -0.7], [0.7, -0.7]]) p.ellipse(x + a * (q - 2), y - q + 1 + b * (q - 3), Math.max(1, q >> 1), Math.max(1, (q >> 1) - 1), g);
      p.ellipse(x, y - q, q - 3, Math.max(1, q - 4), '#9ae060'); p.ellipse(x - 1, y - q - 1, Math.max(1, q - 5), 1, '#d8f8a8'); if (st > 2) { p.line(x, y - q - 1, x, y - 2, '#d8f8a8'); p.px(x - q + 1, y - q, gl); p.px(x + q - 1, y - q, gl); }
    } else if (kind === 'tomaat') { // plant aan een stok, met trossen dikke tomaten
      p.rect(x, st === 2 ? 12 : 2, 2, y - (st === 2 ? 12 : 2) + 1, '#b89060'); const L = st === 2 ? [[10, 20, 4], [8, 16, 3]] : [[10, 21, 5], [6, 16, 4], [14, 15, 4], [10, 10, 5], [8, 6, 3]];
      for (const [a, b, q] of L) { p.ellipse(a, b, q, q - 1, gd); p.ellipse(a - 1, b - 1, q - 1, Math.max(1, q - 2), g); p.rect(a - 2, b - q + 1, 2, 1, gl); p.px(a + 1, b, gl); }
      const T = [[5, 17], [14, 13], [9, 22], [12, 19], [7, 9]]; if (st > 2) for (const [a, b] of st === 4 ? T : T.slice(0, 3)) { const c = st === 4 ? ['#a81818', '#f03828', '#ffb0a0'] : ['#5a9028', '#a8d850', '#e0f8a0']; p.ellipse(a, b, 2, 2, c[0]); p.rect(a - 1, b - 2, 3, 4, c[1]); p.rect(a - 2, b - 1, 4, 2, c[1]); p.px(a - 1, b - 1, c[2]); if (st === 4) p.px(a, b - 2, gd); }
    } else if (kind === 'aardbei') {
      const q = st === 2 ? 3 : 4; for (const [a, b] of st === 2 ? [[7, 21], [13, 21]] : [[5, 19], [14, 19], [10, 15]]) { p.ellipse(a, b, q, q - 1, gd); p.ellipse(a, b - 1, q - 1, Math.max(1, q - 2), g); p.rect(a - 1, b - 2, 2, 1, gl); }
      if (st === 3) for (const [a, b] of [[7, 21], [13, 16]]) { p.rect(a - 1, b, 3, 1, '#fff'); p.rect(a, b - 1, 1, 3, '#fff'); p.px(a, b, '#ffd840'); }
      if (st === 4) for (const [a, b] of [[4, 22], [10, 21], [15, 22], [13, 16]]) { p.rect(a - 2, b - 1, 5, 2, '#e82848'); p.rect(a - 1, b + 1, 3, 2, '#c81838'); p.rect(a - 1, b - 2, 3, 1, gl); p.px(a - 1, b, '#ffe080'); p.px(a + 1, b + 1, '#ffe080'); }
    } else if (kind === 'pompoen') {
      p.line(1, y - 1, 18, y - 3, gd); for (const [a, b, q] of [[4, 20, 3], [15, 18, 3], [16, 23, 2]]) { p.ellipse(a, b, q, q - 1, gd); p.ellipse(a, b - 1, q - 1, 1, g); }
      if (st > 2) { const q = st === 3 ? 4 : 7, c = st === 3 ? ['#6a8828', '#a8c848', '#d8f088'] : ['#b84c08', '#f08820', '#ffc060']; p.ellipse(x, y - q + 1, q, q - 2, c[0]); p.ellipse(x - 1, y - q, q - 1, q - 2, c[1]); for (const d of [-3, 0, 3]) if (Math.abs(d) < q - 1) p.rect(x + d, y - q * 2 + 4, 1, q * 2 - 5, c[0]); p.rect(x - q + 2, y - q - 1, 2, 3, c[2]); p.rect(x, y - q * 2, 2, 3, '#5a7a2a'); }
    } else if (kind === 'radijs') { // roze bolletjes die half boven de grond staan
      for (const [a, b] of [[5, y - 3], [14, y - 1]]) { const h = st === 2 ? 5 : 8, r = st === 4 ? 3 : st === 3 ? 2 : 0; for (const d of [-3, 0, 3]) { p.line(a, b - r, a + d, b - r - h + Math.abs(d), gd); p.ellipse(a + d, b - r - h + Math.abs(d), 1, 2, g); p.px(a + d, b - r - h + Math.abs(d) - 1, gl); } if (r) { p.ellipse(a, b - r + 1, r, r, '#b01850'); p.ellipse(a, b - r, r - 1, r - 1, '#f04880'); p.px(a - 1, b - r - 1, '#ffc0d8'); p.rect(a - 1, b + 1, 2, 1, '#ffffff'); } }
    } else if (kind === 'mais') { // hoge stengel met lange bladeren en gele kolven
      const h = st === 2 ? 11 : st === 3 ? 19 : 24; p.rect(x - 1, y - h, 2, h + 1, gd); p.rect(x - 1, y - h, 1, h, g);
      for (let i = 0; i < (st === 2 ? 2 : 4); i++) { const b = y - 3 - i * (h / 5), d = i % 2 ? 1 : -1; p.line(x, b, x + d * 5, b - 4, g); p.line(x + d * 5, b - 4, x + d * 8, b, g); p.line(x, b + 1, x + d * 5, b - 3, gd); p.px(x + d * 5, b - 5, gl); }
      if (st > 2) { for (const d of [-2, 0, 2]) p.line(x, y - h, x + d, y - h - 2, '#e8d080'); for (const [a, b] of [[x + 2, y - 13], [x - 5, y - 9]]) { const c = st === 4 ? ['#c08010', '#f8d030', '#fff4a0'] : ['#4a8a30', '#8ac850', '#c8f088']; p.rect(a, b, 4, 7, c[0]); p.rect(a, b, 3, 6, c[1]); p.rect(a, b + 1, 1, 3, c[2]); p.rect(a + 1, b - 1, 2, 1, c[1]); if (st === 4) for (const [m, n] of [[1, 1], [2, 3], [1, 5]]) p.px(a + m, b + n, c[0]); p.rect(a, b + 5, 4, 2, g); } }
    } else if (kind === 'tarwe' || kind === 'gerst') { // een vak vol halmen: tarwe staat rechtop met dikke aren, gerst buigt door en heeft lange haren
      const T = kind === 'tarwe', K = st < 4 ? [gd, g, gl, '#c8f088'] : T ? ['#8c5414', '#c88820', '#f0bc3c', '#fff0a0'] : ['#94743c', '#c8a85c', '#ecd890', '#fffadc'], h = st === 2 ? 8 : st === 3 ? 14 : T ? 17 : 15;
      for (const [a, b, q] of [[4, 5, 0], [9, 5, 1], [14, 5, 0], [17, 4, -2], [2, 0, -1], [6, 0, 1], [11, 0, 0], [15, 0, 1]]) {
        const v = y - b, t = v - h - q; p.rect(a, t, 1, h + q + 1, K[b ? 0 : 1]); p.line(a, v - 3, a + (a % 2 ? 2 : -2), v - 7, K[b ? 1 : 2]); if (st === 2) { p.line(a, v - 2, a - 2, t + 2, K[1]); p.px(a, t, K[2]); continue; }
        if (T) { p.rect(a - 1, t - 5, 3, 7, K[0]); p.rect(a - 1, t - 5, 2, 6, K[1]); for (const n of [0, 2, 4]) { p.px(a - 1, t - 5 + n, K[3]); p.px(a + 1, t - 4 + n, K[2]); } p.px(a, t - 6, K[2]); p.px(a, t - 7, K[1]); }
        else { const d = a < 10 ? -1 : 1; for (let i = 0; i < 6; i++) { const X = a + d * (i >> 1), Y = t - 2 + (i > 3 ? i - 3 : 1 - Math.min(i, 2)); p.rect(X, Y, 2, 2, K[i % 2 ? 1 : 2]); p.px(X, Y, K[3]); p.line(X, Y, X + d * 3, Y - 4 + (i >> 1), K[i % 2 ? 2 : 1]); } }
      }
    } else if (kind === 'hop') { // ranken langs een paal met touwen, vol lichtgroene bellen
      const top = 3, h = st === 2 ? 14 : st === 3 ? 27 : 35; p.rect(x - 1, top, 2, y - top + 1, '#8a5a30'); p.rect(x - 1, top, 1, y - top + 1, '#c89058'); for (const d of [-1, 1]) p.line(x, top + 2, x + d * 8, y, '#d8c498');
      for (let i = 0; i < h; i += 3) for (const d of [-1, 1, 0]) { if (!d && i % 2) continue; const u = i / (y - top - 2), X = x + d * Math.round(8 * (1 - u)), Y = y - i - (d ? 0 : 1), r = i > h - 4 ? 1 : 2; p.ellipse(X, Y, r, r, gd); p.ellipse(X, Y - 1, r, 1, (i + d) % 2 ? g : '#3c9434'); p.px(X - 1, Y - 1, gl); }
      if (st > 2) for (const [a, b] of [[4, 8], [15, 10], [9, 14], [4, 17], [15, 19], [10, 23], [6, 27], [13, 29], [3, 1], [16, 2]].slice(0, st === 3 ? 6 : 10)) { const X = a, Y = y - b; if (st === 3) { p.rect(X, Y, 2, 2, '#c8f088'); continue; } p.rect(X - 1, Y - 2, 4, 4, '#5c8c28'); p.rect(X, Y + 2, 2, 2, '#5c8c28'); p.rect(X - 1, Y - 2, 3, 3, '#b8dc58'); p.px(X, Y + 2, '#b8dc58'); p.px(X - 1, Y - 2, '#f4ffc0'); p.px(X + 1, Y - 1, '#f4ffc0'); p.px(X, Y, '#7cac38'); }
    } else if (kind === 'biet') { // donkerrode knol, blad met rode nerven
      for (const [a, b] of [[5, y - 3], [14, y]]) { const h = st === 2 ? 6 : 10, r = st === 4 ? 4 : st === 3 ? 2 : 0; for (const d of [-3, 0, 3]) { const T = b - r - h + Math.abs(d); p.line(a, b - r, a + d, T + 2, '#c02858'); p.ellipse(a + d, T + 2, 1, 3, d ? gd : g); p.rect(a + d, T + 1, 1, 3, '#e04870'); } if (r) { p.ellipse(a, b - r + 2, r, r - 1, '#5c1038'); p.ellipse(a, b - r + 1, r - 1, r - 2, '#9c2058'); p.rect(a - 2, b - r, 2, 1, '#e070a0'); } }
    } else if (kind === 'boerenkool') { // krullend blauwgroen blad op een stronk
      const K = ['#1c4a40', '#2f7458', '#58a47c', '#a4dcb0'], h = st === 2 ? 6 : st === 3 ? 11 : 15, w = st === 2 ? 4 : st === 3 ? 6 : 8; p.rect(x - 1, y - h + 2, 3, h - 1, '#a8b878');
      for (let r = 0; r < (st === 2 ? 2 : 4); r++) for (const d of [-1, 1, 0]) { const a = x + d * (w - 3) * (1 - r * 0.12), b = y - 3 - r * (h / 4) - (d ? 0 : 1); p.ellipse(a, b, 3, 2, K[0]); p.ellipse(a, b - 1, 2, 1, K[1]); for (const o of [-3, -1, 1, 3]) p.px(a + o, b - 2 + (Math.abs(o) >> 1), K[st === 4 ? 3 : 2]); p.px(a, b - 1, K[2]); }
    } else if (kind === 'spruitjes') { // stam vol spruitjes met een kruin van blad
      const h = st === 2 ? 9 : st === 3 ? 16 : 20; p.rect(x - 1, y - h, 3, h + 1, '#7c9a58');
      if (st > 2) for (let b = 0; b < h - 4; b += 4) for (const d of [-3, 3, 0]) { const r = st === 4 ? 2 : 1, X = x + d, Y = y - 2 - b - (d ? 0 : 2); p.ellipse(X, Y, r, r, gd); p.ellipse(X, Y - 1, Math.max(1, r - 1), Math.max(1, r - 1), st === 4 ? '#8cd050' : g); if (st === 4) p.px(X - 1, Y - 1, '#dcf8a0'); }
      for (const d of [-6, -3, 0, 3, 6]) { p.ellipse(x + d, y - h + Math.abs(d) / 3, 3, 2, gd); p.ellipse(x + d, y - h - 1 + Math.abs(d) / 3, 2, 1, g); p.px(x + d - 1, y - h - 2 + Math.abs(d) / 3, gl); }
    } else if (kind === 'spinazie') { // lage rozet van dikke, donkere bladeren
      const G = ['#17502c', '#2a7a3c', '#4ca450', '#a4e488'], L = st === 2 ? [[7, 22, 2], [13, 22, 2]] : st === 3 ? [[4, 20, 3], [15, 20, 3], [10, 17, 3]] : [[3, 18, 3], [16, 18, 3], [6, 12, 3], [13, 12, 3], [10, 20, 4]];
      for (const [a, b, q] of L) { p.line(x, y, a, b, G[2]); p.ellipse(a, b, q, q + 1, G[0]); p.ellipse(a - 1, b - 1, q - 1, q, G[1]); p.ellipse(a - 1, b - 2, Math.max(1, q - 2), 1, G[2]); p.line(a, b + q, a, b - q + 1, G[3]); if (q > 2) { p.px(a - 1, b, G[3]); p.px(a + 1, b - 1, G[3]); } }
    } else if (kind === 'erwt') { // klimt langs een rekje, met dikke peulen
      const h = st === 2 ? 10 : st === 3 ? 17 : 22; for (const a of [4, 15]) p.rect(a, y - h - 1, 1, h + 2, '#b89060'); p.rect(4, y - h, 12, 1, '#b89060'); if (st > 2) p.rect(4, y - 9, 12, 1, '#b89060');
      for (const [m, s] of [[6, 1], [13, -1]]) for (let i = 0; i < h; i++) { const a = m + Math.round(Math.sin(i * 0.5) * 2) * s; p.px(a, y - i, g); if (i % 4 === 2) { p.ellipse(a - 2 * s, y - i, 2, 1, gd); p.rect(a - 3 * s, y - i - 1, 2, 1, gl); } }
      if (st === 3) for (const [a, b] of [[8, 12], [13, 17], [5, 19]]) { p.rect(a - 1, b, 3, 2, '#ffffff'); p.px(a, b, '#f0a8d8'); }
      if (st === 4) for (const [a, b] of [[3, 9], [9, 12], [14, 7], [5, 18], [12, 19]]) { p.rect(a, b, 3, 6, '#3c8c28'); p.rect(a, b, 2, 5, '#8cdc48'); for (const n of [1, 3]) p.px(a, b + n, '#e0ffa0'); p.px(a + 1, b - 1, gd); }
    } else if (kind === 'boon') { // klimt in een wigwam van stokken, met lange dunne bonen
      const h = st === 2 ? 11 : st === 3 ? 18 : 23; for (const a of [3, 10, 17]) p.line(a, y, 10 + (a - 10) * 0.15, y - h - 2, '#b08850'); p.rect(8, y - h, 5, 1, '#e8d0a0');
      for (let i = 0; i < h; i += 3) for (const s of [-1, 1]) { const a = 10 + Math.round(s * (7 - i * 0.24)), b = y - i; p.ellipse(a, b, 2, 1, gd); p.rect(a - 1, b - 1, 2, 1, i % 2 ? g : gl); if (i % 6 === 0) p.ellipse(10 + s, b - 1, 2, 1, g); }
      if (st === 3) for (const [a, b] of [[6, 13], [14, 16], [10, 20]]) { p.rect(a - 1, b, 3, 2, '#ffffff'); p.px(a, b + 1, '#e0a0e8'); }
      if (st === 4) for (const [a, b, l] of [[3, 15, 7], [6, 8, 8], [10, 12, 9], [13, 7, 8], [16, 14, 8]]) { p.rect(a, b, 2, l, '#2c7424'); p.rect(a, b, 1, l - 1, '#94dc58'); p.px(a, b + l, '#2c7424'); p.px(a, b - 1, '#d8f0a0'); }
    } else if (kind === 'courgette') { // grote bladeren met groene staven ertussen
      const L = st === 2 ? [[6, 20, 3], [14, 20, 3]] : [[4, 16, 4], [15, 15, 4], [10, 11, 5]]; for (const [a, b, q] of L) { p.line(x, y, a, b, gl); p.ellipse(a, b, q, q - 1, gd); p.ellipse(a, b - 1, q - 1, q - 2, g); p.line(a, b + 1, a, b - 2, gl); p.px(a - 2, b - 1, '#c8e8a0'); p.px(a + 2, b, '#c8e8a0'); }
      if (st === 3) for (const [a, b] of [[7, 21], [13, 22]]) { p.poly([[a - 3, b - 3], [a + 3, b - 3], [a, b + 2]], '#f8a818'); p.rect(a - 1, b - 3, 2, 2, '#fff080'); }
      if (st === 4) for (const [a, b, d] of [[2, 20, 0], [9, 23, 1]]) { for (let i = 0; i < 9; i++) { p.rect(a + i, b - (d ? 0 : i >> 2), 1, 4, '#1c5c28'); p.rect(a + i, b - (d ? 0 : i >> 2), 1, 2, i % 3 ? '#4c9c38' : '#90d060'); } p.rect(a + 9, b + (d ? 0 : -2), 2, 3, '#f8b828'); }
    } else if (kind === 'paprika') { // struikje met rode en gele paprika's
      const h = st === 2 ? 9 : st === 3 ? 15 : 18; p.rect(x, y - h, 2, h + 1, '#6c8c38'); const L = st === 2 ? [[7, 18, 3], [13, 17, 3]] : [[5, 16, 4], [15, 15, 4], [10, 10, 5], [10, 18, 4]]; for (const [a, b, q] of L) { p.ellipse(a, b, q, q - 1, gd); p.ellipse(a - 1, b - 1, q - 1, q - 2, g); p.rect(a - 2, b - q + 1, 2, 1, gl); }
      if (st > 2) for (const [a, b, c] of [[4, 18, 0], [13, 19, 1], [9, 12, 0], [15, 11, 1]].slice(0, st === 3 ? 3 : 4)) { const C = st === 3 ? ['#3c7c20', '#78bc38', '#c8f078'] : c ? ['#c07808', '#f8c020', '#fff098'] : ['#981418', '#e83028', '#ffa890']; p.rect(a - 1, b, 5, 5, C[0]); p.rect(a - 1, b, 4, 4, C[1]); p.rect(a, b + 4, 1, 2, C[1]); p.rect(a + 2, b + 4, 1, 2, C[0]); p.rect(a - 1, b + 1, 1, 2, C[2]); p.rect(a + 1, b - 2, 1, 2, '#3c7c28'); }
    } else if (kind === 'prei') { // drie witte stengels met een waaier van blauwgroen blad
      const B = ['#1c5448', '#34806c', '#6cb898']; for (const a of st === 2 ? [6, 14] : [3, 16, 10]) { const b = a === 10 ? y : y - 2, h = st === 2 ? 8 : st === 3 ? 14 : 19, w = st === 4 ? 2 : 1, k = b - (h >> 1); for (const [d, q] of [[-4, 3], [4, 3], [-2, 0], [2, 0]]) { p.line(a, k, a + d, b - h + q, B[d < 0 ? 1 : 0]); p.line(a + 1, k, a + d + 1, b - h + q, B[d < 0 ? 2 : 1]); } p.rect(a - w + 1, k, w * 2, h >> 1, '#c4e0a0'); p.rect(a - w + 1, b - (h >> 2), w * 2, h >> 2, '#fffdf0'); p.rect(a + w, k, 1, h >> 1, '#94b880'); }
    } else if (kind === 'bloemkool') { // witte kool in een kraag van blad
      const q = st === 2 ? 4 : st === 3 ? 7 : 8; for (const [a, b] of [[-1, -0.5], [1, -0.5], [-0.7, 0.3], [0.7, 0.3], [0, -1]]) { const X = x + a * q, Y = y - q + b * (q - 2); p.ellipse(X, Y, Math.max(2, q >> 1), q >> 1, '#2c6c40'); p.ellipse(X, Y - 1, Math.max(1, (q >> 1) - 1), (q >> 1) - 1, '#58a858'); p.line(X, Y + 2, X, Y - 2, '#c8ecb0'); }
      if (st > 2) { const r = st === 4 ? 6 : 3, Y = y - q + 1; p.ellipse(x, Y, r, r - 1, '#c8b88c'); p.ellipse(x, Y - 1, r - 1, r - 2, '#f4ecd0'); for (const [a, b] of st === 4 ? [[-3, -2], [1, -3], [3, 0], [-1, 0], [-4, 1], [2, 2]] : [[-1, -1], [1, 0]]) { p.rect(x + a, Y + b - 1, 2, 2, '#ffffff'); p.px(x + a + 1, Y + b + 1, '#d8c898'); } }
    }
  });
}

export function produceIcon(kind) {
  return makeSprite(12, 12, (p) => {
    if (kind === 'wortel') { p.poly([[2, 3], [7, 3], [5, 11]], '#f08a20'); p.rect(3, 4, 1, 3, '#ffb050'); p.rect(3, 0, 1, 3, '#4aa838'); p.rect(5, 0, 1, 3, '#2e7a28'); }
    else if (kind === 'sla') { p.ellipse(6, 6, 5, 4, '#4aa838'); p.ellipse(6, 5, 3, 3, '#9ae060'); p.px(5, 4, '#d0f8a0'); }
    else if (kind === 'tomaat') { p.ellipse(6, 7, 4, 4, '#e83a2a'); p.rect(4, 5, 2, 1, '#ff8a70'); p.rect(5, 2, 3, 1, '#4aa838'); }
    else if (kind === 'aardbei') { p.poly([[2, 4], [10, 4], [6, 11]], '#e8304a'); p.px(4, 6, '#ffe080'); p.px(7, 7, '#ffe080'); p.rect(4, 2, 4, 2, '#4aa838'); }
    else if (kind === 'pompoen') { p.ellipse(6, 7, 5, 4, '#f08a20'); p.rect(6, 3, 1, 8, '#d06a10'); p.rect(6, 1, 1, 2, '#5a7a2a'); p.rect(3, 5, 2, 1, '#ffb050'); }
  });
}

export class Farm {
  constructor(floor) {
    this.f = floor;
    this.tiles = new Map();
    this.sprites = {};
    for (const k of CROP_KEYS) this.sprites[k] = [0, 1, 2, 3, 4].map((s) => cropSprite(k, s));
  }
  key(tx, ty) { return tx + ',' + ty; }
  // een tegel is beplantbaar als hij helemaal uit gras of aarde bestaat en vrij is
  farmable(tx, ty) {
    const f = this.f;
    for (const [dx, dy] of [[2, 2], [13, 2], [2, 13], [13, 13], [8, 8]]) {
      const x = tx * PPM + dx, y = ty * PPM + dy;
      const m = f.matAt(x, y);
      if (m !== 'grass' && m !== 'soil') return false;
      const gx = Math.floor(x / 2), gy = Math.floor(y / 2);
      if (f.cells[gy * f.gw + gx] !== C.FLOOR) return false;
    }
    return true;
  }
  get(tx, ty) { return this.tiles.get(this.key(tx, ty)); }
  till(tx, ty) {
    if (!this.farmable(tx, ty)) return false;
    const t = this.get(tx, ty);
    if (t) return false;
    this.tiles.set(this.key(tx, ty), { tx, ty, watered: false, crop: null, age: 0, dry: 0 });
    return true;
  }
  // in een nieuw spel (of een oud spel met lege bakken) groeit er al iets: wortels en tomaten, de eerste meteen rijp
  starter(beds) {
    for (const [i, kind, ages] of [[0, 'wortel', [3, 3, 1, 2]], [1, 'tomaat', [5, 2, 4, 5]]]) for (let j = 0; j < 4; j++) { const tx = beds[i][0] + (j % 2), ty = beds[i][1] + (j >> 1), t = this.get(tx, ty); if (!t || !t.crop) this.tiles.set(this.key(tx, ty), { tx, ty, watered: false, crop: kind, age: ages[j], dry: 0 }); }
  }
  water(tx, ty) { const t = this.get(tx, ty); if (!t || t.watered) return false; t.watered = true; if (t.crop === 'wiet') growWeed(t); return true; }
  plant(tx, ty, kind) { const t = this.get(tx, ty); if (!t || t.crop) return false; t.crop = kind; t.age = 0; t.free = t.rest = false; return true; }
  // hoeveel nachtjes nog? Buiten zijn seizoen groeit een plant maar om de nacht, behalve in de kas.
  slow(t) { return !!t.crop && t.crop !== 'wiet' && !t.free && !inSeason(t.crop) && !(this.sheltered && this.sheltered(t)); }
  nights(t) { const n = CROPS[t.crop].days - t.age; return this.slow(t) ? n * 2 - (t.rest ? 1 : 0) : n; }
  stage(t) { const c = CROPS[t.crop]; return t.age >= c.days ? 4 : t.age === 0 ? 0 : Math.min(3, 1 + Math.floor((t.age / c.days) * 3)); }
  ready(tx, ty) { const t = this.get(tx, ty); return !!(t && t.crop && this.stage(t) === 4); }
  harvest(tx, ty) {
    const t = this.get(tx, ty);
    if (!t || !t.crop || this.stage(t) !== 4) return null;
    const kind = t.crop, c = CROPS[kind];
    t.big = false; if (c.regrow) t.age = c.days - c.regrow; else { t.crop = null; t.age = 0; t.free = false; }
    return kind;
  }
  newDay() {
    for (const [k, t] of this.tiles) {
      const wet = t.watered || t.wet; t.grew = !!(t.crop && wet && t.crop !== 'wiet'); if (t.grew && this.slow(t)) { t.rest = !t.rest; t.grew = !t.rest; } if (t.grew) t.age++; t.wet = false;
      if (!t.crop && !wet) { t.dry++; if (t.dry > 2) { this.tiles.delete(k); continue; } } else t.dry = 0;
      t.watered = false;
    }
  }
  drawSoil(ctx, cx, cy) {
    for (const t of this.tiles.values()) {
      const x = t.tx * PPM - cx, y = t.ty * PPM - cy;
      if (x < -16 || y < -16 || x > ctx.canvas.width || y > ctx.canvas.height) continue;
      ctx.fillStyle = t.watered || t.wet ? '#5a3a22' : '#8a5a34'; ctx.fillRect(x + 1, y + 1, 14, 14);
      ctx.fillStyle = t.watered || t.wet ? '#4a2e1a' : '#6e4628';
      for (let r = 3; r < 15; r += 4) ctx.fillRect(x + 2, y + r, 12, 1);
      ctx.fillStyle = t.watered || t.wet ? '#7a5434' : '#a87448';
      for (let r = 2; r < 15; r += 4) ctx.fillRect(x + 2, y + r, 12, 1);
      ctx.fillStyle = t.watered || t.wet ? '#3a2414' : '#5e3c22'; ctx.fillRect(x + 1, y + 15, 14, 1); ctx.fillRect(x + 15, y + 1, 1, 15);
      if (t.watered || t.wet) { ctx.fillStyle = 'rgba(160,200,255,0.35)'; ctx.fillRect(x + 3, y + 3, 2, 1); ctx.fillRect(x + 10, y + 9, 2, 1); }
    }
  }
  // aim = het vak waar Frans naar kijkt: dat gewas krijgt een rand en komt voor de planten onder hem, zodat je ziet voor welke je staat.
  // Staat Frans er zelf onder (onder = true), dan blijft hij voor de plant staan en loopt alleen de rand over hem heen. Zaadjes zijn te klein voor een rand, die houden het vierkante kader.
  // dorst(t) = heeft deze plant water nodig? Dan licht hij zachtjes blauw op (gloed = hoe fel, 0 tot 1). De druppel erboven tekent index.js.
  actors(cx, cy, vw, vh, aim = null, rand = '#ffffff', onder = false, dorst = null, gloed = 0) {
    const out = [];
    for (const t of this.tiles.values()) {
      if (!t.crop) continue;
      const reus = t.reus && this.reus && this.reus.teken(t, cx, cy); if (reus) { out.push(...reus); continue; } // reus.js
      const st = this.stage(t), img = this.sprites[t.crop][t.big && st > 2 ? st + 2 : st];
      const x = t.tx * PPM + 1, y = t.ty * PPM + 15 - img.height + 2;
      if (x - cx > vw || y - cy > vh || x + 20 < cx || y + img.height < cy) continue;
      if (aim && st > 0 && t.tx === aim[0] && t.ty === aim[1]) {
        const X = x - cx - ((img.width - 16) >> 1), Y = y - cy, o = omtrek(img, rand);
        out.push({ base: t.ty * PPM + (onder ? 14 : this.eronder(t, 2) ? 47 : this.eronder(t, 1) ? 31 : 14), sh: { img, x: x - ((img.width - 16) >> 1), y }, drawFn: (ctx) => { ctx.drawImage(o, X - 1, Y - 1); ctx.drawImage(img, X, Y); } });
        if (onder) out.push({ base: t.ty * PPM + 60, drawFn: (ctx) => ctx.drawImage(o, X - 1, Y - 1) }); continue;
      }
      const blauw = dorst && st > 0 && dorst(t) ? omtrek(img, '#58c8ff') : null;
      out.push({ base: t.ty * PPM + 14, sh: { img, x: x - ((img.width - 16) >> 1), y }, drawFn: (ctx) => { const X = x - cx - ((img.width - 16) >> 1), Y = y - cy; if (blauw) { ctx.globalAlpha = gloed; ctx.drawImage(blauw, X - 1, Y - 1); ctx.globalAlpha = 1; } ctx.drawImage(img, X, Y); } });
    }
    return out;
  }
  // hoe hoog steekt de plant boven zijn vak uit? Daar komt de druppel
  top(t) { const st = this.stage(t), h = this.sprites[t.crop][t.big && st > 2 ? st + 2 : st].height; return t.ty * PPM + 17 - (st === 0 ? 7 : Math.min(h, [0, 9, 13, 18, 22][st])); }
  eronder(t, n) { const o = this.get(t.tx, t.ty + n); return !!(o && o.crop); } // staat er n vakken lager ook iets?
  save() { return [...this.tiles.values()]; }
  load(arr) { this.tiles.clear(); for (const t of arr || []) this.tiles.set(this.key(t.tx, t.ty), t); }
}
