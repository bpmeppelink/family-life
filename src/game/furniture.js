// Meubels en spullen in huis, naar de foto's (16 px = 1 m, 3/4-aanzicht). Licht van linksboven, zie teken.js.
import { PPM, hash, hex, makeSprite, mix, shade } from './pix.js';
import { RAMP, leaves } from './art.js';
import { books } from './rooms.js';
import { bol, buis, deurtje, hout, kussen, lade, plaat, ramp, ruit, steen, step, tone, vlak } from './teken.js';

const M = (m) => Math.round(m * PPM);
const MESSING = '#d8a848', IJZER = '#2c2e36', KOPER = '#c8824c', CREME = '#efe9da';

// ---------- kleden ----------
export function persian(wM, dM, base, dark, light, seed = 1) { // geknoopt tapijt: franje, drie randen, een medaillon en ranken
  const w = M(wM), d = M(dM), B = hex(base), D = hex(dark), L = hex(light), G = mix(D, B, 0.5), H = mix(B, L, 0.45);
  return makeSprite(w, d, (p) => {
    for (let y = 0; y < d; y++) for (let x = 0; x < w; x++) {
      if (x === 0 || x === w - 1) { if (y % 2 === 0) p.px(x, y, '#e4d8c0'); continue; }
      const mx = Math.min(x - 1, w - 2 - x), my = Math.min(y, d - 1 - y), e = Math.min(mx, my), along = mx < my ? my : mx; let c = B;
      if (e === 0) c = D; else if (e === 1) c = H; else if (e < 5) { const q = along % 6; c = G; if (e === 3 && (q === 2 || q === 3)) c = L; else if (e === 2 && q === 5) c = H; else if (e === 4 && q === 5) c = H; } else if (e === 5) c = H; else if (e === 6) c = D;
      else {
        const u = Math.abs(x - (w - 1) / 2), v = Math.abs(y - (d - 1) / 2), q = u / (w / 2 - 7) + v / (d / 2 - 7);
        if (q > 1.42) c = (mx + my) % 3 === 0 ? H : G;                                             // hoekstukken
        else if (q > 1.34) c = L;
        else if (q < 0.2) c = (Math.round(u) + Math.round(v)) % 2 ? L : H; else if (q < 0.3) c = D; else if (q < 0.52) c = (Math.round(u) + Math.round(v)) % 3 === 0 ? H : G; else if (q < 0.6) c = L; // medaillon
        else { const a = (Math.round(u) * 2 + Math.round(v) * 3) % 12, b = (Math.round(u) * 3 + 40 - Math.round(v) * 2) % 13; if (a === 0 && b < 7) c = H; else if (b === 0) c = G; else if (a === 5 && b === 4) c = L; }
      }
      if (e > 0) c = mix(c, B, 0.38);        // zacht, zodat Frans en de meubels eruit springen
      const n = hash(x, y, seed); if (n < 0.14) c = mix(c, L, 0.12); else if (n > 0.9) c = mix(c, D, 0.12);
      if (y % 2) c = mix(c, D, 0.05); p.px(x, y, c);
    }
    p.rect(1, d - 1, w - 2, 1, mix(D, [20, 14, 24], 0.4));
  }, { outline: false });
}
export function mat(w, h, c) { // kokosmat met een rand
  return makeSprite(w, h, (p) => {
    vlak(p, 0, 0, w, h, (i, j) => { const e = Math.min(i, j, w - 1 - i, h - 1 - j); if (e === 1) return tone(c, 1.6); if (e === 0) return tone(c, j === h - 1 ? -3 : -1); return tone(c, ((i + j) % 2 ? 0.6 : -0.6) + (hash(i, j, 4) - 0.5) * 2); });
  }, { outline: false });
}

// kast in 3/4-aanzicht: blad + front
export function cabinet(wM, dM, h, top, front, { drawers = 0, stuff = null } = {}) {
  const w = M(wM), d = M(dM);
  return makeSprite(w, d + h, (p) => {
    hout(p, 0, 0, w, d, top, { plank: 4, k: 0.8 }); p.rect(0, d - 1, w, 1, tone(top, 2)); p.rect(0, d, w, 1, tone(front, -3.4));
    plaat(p, 0, d + 1, w, h - 1, front, { d: 1 }); const n = drawers + 1, dh = (h - 3) / n;
    for (let i = 0; i < n; i++) for (const [a, b] of [[1, (w >> 1) - 1], [(w >> 1) + 1, w - (w >> 1) - 2]]) lade(p, a, d + 2 + Math.round(i * dh), b, Math.round(dh), front, { k: 0.4, breed: 3 });
    p.rect(0, d + h - 1, 2, 1, tone(front, -3)); p.rect(2, d + h - 1, w - 4, 1, '#1c1218'); stuff && stuff(p, w, d, h);
  });
}

// ---------- woonkamer ----------
// het vuur achter het glas (11 x 13 pixels): vlammen die onderaan vastzitten en met hun punten heen en weer zwaaien. k loopt van 0 tot 1 en sluit rond.
export const FIRE_FRAMES = 24;
const FLAMES = [[1.8, 7, 1.7, 2, 0.4], [5.2, 11.5, 2.5, 1, 0], [8.7, 8, 1.8, 2, 2.6], [3.6, 9, 1.6, 3, 4.1], [7.0, 9.5, 1.6, 3, 1.2]]; // midden, hoogte, breedte, tempo, verschuiving
function fire(p, X, Y, k) {
  const T = k * Math.PI * 2, base = Y + 11, layer = (size, c) => {
    for (let y = 0; y < 12; y++) for (let x = 0; x < 11; x++) if (FLAMES.some(([m, h, w, n, o]) => {
      const H = h * size * (1 + 0.16 * Math.sin(T * (n + 1) + o * 2)), u = y / H; if (u >= 1) return false;
      const sway = (2.3 * Math.sin(T * n + o) + 0.9 * Math.sin(T * (n + 2) + o * 3 - u * 2)) * Math.pow(u, 1.2); return Math.abs(x + 0.5 - m - sway) < w * size * Math.pow(1 - u, 0.7);
    })) p.px(X + x, base - y, c);
  };
  p.rect(X, Y, 11, 13, '#1c0c0c'); p.rect(X, Y + 5, 11, 8, '#3c1410'); layer(1, '#c83410'); layer(0.8, '#f07818'); layer(0.58, '#fcc030'); layer(0.34, '#fff4b0');
  for (const [x, n, o] of [[2, 1, 0.1], [8, 1, 0.55], [5, 2, 0.3]]) { const q = (k * n + o) % 1; if (q < 0.75) p.px(X + x + Math.round(Math.sin(q * 9 + o * 7)), Y + 9 - Math.round(q * 11), q < 0.4 ? '#ffe070' : '#f07818'); } // vonkjes
  p.rect(X + 1, Y + 10, 9, 3, '#5c2c1c'); p.rect(X + 1, Y + 10, 9, 1, '#a04c20'); for (let i = 0; i < 5; i++) p.px(X + 1 + i * 2, Y + 11 + (i % 2), Math.sin(T * 2 + i * 2.1) > 0 ? '#ffa030' : '#c83c14'); p.rect(X, Y + 12, 11, 1, '#e85818');
}
// gloed op de vloer voor de kachel, gerasterd
export const fireGlow = (n) => makeSprite(34, 18, (p) => { for (let y = 0; y < 18; y++) for (let x = 0; x < 34; x++) { const d = Math.hypot((x - 17) / (14 + n), (y - 2) / (13 + n)); if (d < 0.55 || (d < 0.8 && (x + y) % 2 === 0) || (d < 1 && x % 2 === 0 && y % 2 === 0)) p.px(x, y, d < 0.55 ? 'rgba(255,176,64,0.30)' : 'rgba(255,150,48,0.30)'); } }, { outline: false });
export function stove(lit = true, k = 0) { // houtkachel op een stenen plaat, tegen een tegelwand
  return makeSprite(19, 54, (p) => {
    vlak(p, 0, 20, 19, 29, (i, j) => { const r = Math.floor(j / 4), o = (r % 2) * 3, a = i + o, b = Math.floor(a / 6); if (j % 4 === 3 || a % 6 === 5) return '#5c5a60'; return tone(['#8e8c8c', '#a09c98', '#7e7e82'][Math.floor(hash(b, r, 4) * 3)], j % 4 === 0 ? 1.4 : 0); });
    p.rect(0, 19, 19, 2, '#d0c8bc'); p.rect(0, 19, 19, 1, '#f0eae0');
    steen(p, 0, 48, 19, 5, '#4c4e58'); p.rect(0, 53, 19, 1, '#1c1c24');
    buis(p, 7, 0, 5, 29, '#3a3c46'); p.rect(6, 6, 7, 1, '#6c707e'); p.rect(6, 7, 7, 1, '#1c1c24'); p.rect(6, 20, 7, 1, '#6c707e');
    plaat(p, 1, 27, 17, 3, '#4a4c58', { k: 0.6 }); plaat(p, 2, 30, 15, 20, IJZER, { d: 1.6 });
    p.rect(3, 30, 13, 15, '#101016'); p.rect(3, 30, 13, 1, '#5a5e6c'); p.rect(3, 30, 1, 15, '#444854');
    if (lit) fire(p, 4, 31, k); else { p.rect(4, 31, 11, 13, '#16121a'); vlak(p, 4, 31, 11, 13, (i, j) => ((i + j) % 9 < 2 ? '#262630' : null)); p.rect(5, 42, 9, 2, '#5a565c'); p.rect(6, 41, 6, 1, '#6e6a70'); p.px(7, 42, '#8a868a'); p.px(11, 43, '#3a363c'); } // koud: alleen as, want hout moet je zelf halen
    p.rect(3, 45, 13, 1, '#6c707e'); p.rect(5, 47, 9, 1, '#14141a'); p.rect(15, 36, 1, 4, tone(MESSING, 1)); p.px(15, 40, tone(MESSING, -2));
    p.rect(3, 50, 2, 2, '#14141a'); p.rect(14, 50, 2, 2, '#14141a');
    p.rect(3, 24, 4, 3, '#a43c34'); p.rect(3, 24, 4, 1, '#e07860'); p.px(2, 25, '#a43c34'); p.px(5, 23, '#e8c890');   // keteltje
  });
}
export function roundTable() { // rond stenen blad op houten poten, met een vaas bloemen en een fruitschaal
  return makeSprite(34, 33, (p) => {
    for (const [a, b] of [[9, 5], [22, 26]]) for (let i = 0; i < 3; i++) p.line(a + i, 18, b + i, 31, tone('#7a5038', 1.4 - i * 1.6)); p.rect(15, 21, 4, 9, '#4c3024'); p.rect(15, 21, 1, 9, '#7a5038');
    p.ellipse(16.5, 16, 16, 8, '#5e5a62'); p.ellipse(16.5, 15, 16, 8, '#86868e'); p.ellipse(16.5, 14, 16, 8, '#c4c4c6');
    vlak(p, 2, 7, 30, 15, (i, j) => { const u = (i + 0.5 - 15) / 14.6, v = (j + 0.5 - 7.5) / 7; if (u * u + v * v > 1) return null; return tone('#b8b9bd', 1.3 - (i + j * 1.6) * 0.055 + (Math.abs(((i * 0.8 + j * 2 + Math.sin(i * 0.5) * 2) % 13) - 6) < 0.5 ? -0.9 : 0) + (hash(i, j, 7) > 0.94 ? 1 : 0)); });
    p.ellipse(18, 15, 4, 1, 'rgba(50,46,60,0.35)'); p.ellipse(26, 15, 4, 1, 'rgba(50,46,60,0.35)');
    bol(p, 17.5, 11.5, 3.6, 3.8, '#4c9c94'); p.rect(16, 7, 4, 2, '#7cc4b8'); p.rect(16, 7, 1, 2, '#c0ece0');
    leaves(p, [[17, 3, 8, 4]], RAMP.leaf, 4); for (const [x, y, c] of [[10, 1, '#f0c83c'], [14, -1, '#e85a9a'], [18, 0, '#f4f0e4'], [22, 2, '#f08a3c'], [16, 3, '#f49cc0'], [12, 4, '#d8407c'], [20, 4, '#f0c83c']]) { p.rect(x, y + 1, 3, 1, tone(c, -1)); p.rect(x, y, 3, 1, c); p.px(x + 1, y - 1, tone(c, 1.6)); p.px(x + 1, y, '#fff4c0'); }
    p.ellipse(26, 13, 4, 1, '#8c5c38'); p.ellipse(26, 12, 4, 1, '#c89058'); bol(p, 24.5, 11, 1.6, 1.6, '#d8482c'); bol(p, 27.5, 11, 1.6, 1.6, '#8cb838'); bol(p, 26, 10, 1.6, 1.6, '#f0a030');
    p.rect(7, 13, 4, 1, '#f8f4ea'); p.rect(6, 14, 6, 1, '#d8d0c4'); p.rect(8, 11, 3, 3, '#e8e2d4'); p.px(8, 11, '#ffffff'); p.px(11, 12, '#c4bcb0');
  });
}
export function diningChair(dir, c = '#b88a80') { // velours kuipstoeltje op houten poten
  return makeSprite(15, 21, (p) => {
    const leg = '#8a5436', poot = (x0, y0, x1, y1) => { p.line(x0, y0, x1, y1, tone(leg, 0.6)); };
    if (dir === 'd') { poot(2, 16, 1, 20); poot(12, 16, 13, 20); kussen(p, 1, 0, 13, 9, c, { r: 3 }); for (const x of [4, 7, 10]) p.rect(x, 2, 1, 5, tone(c, -1.2)); kussen(p, 1, 9, 13, 8, c, { r: 2, k: 0.7 }); p.rect(2, 9, 11, 1, tone(c, -2.4)); }
    else if (dir === 'u') { poot(2, 13, 0, 20); poot(12, 13, 14, 20); p.rect(3, 14, 1, 4, tone(leg, -1)); p.rect(11, 14, 1, 4, tone(leg, -1)); kussen(p, 2, 1, 11, 6, c, { k: 0.8 }); kussen(p, 1, 5, 13, 10, c, { r: 3, k: -0.3 }); p.rect(3, 13, 9, 1, tone(c, -2)); p.px(7, 8, tone(c, -2)); p.px(4, 9, tone(c, -2)); p.px(10, 9, tone(c, -2)); }
    else { const s = dir === 'l'; p.ctx.save(); if (s) { p.ctx.translate(15, 0); p.ctx.scale(-1, 1); } poot(2, 14, 1, 20); poot(12, 14, 13, 20); p.rect(5, 14, 1, 4, tone(leg, -1.6)); p.rect(10, 14, 1, 4, tone(leg, -1.6)); kussen(p, 2, 8, 12, 7, c, { r: 2, k: 0.6 }); kussen(p, 0, 0, 5, 13, c, { r: 2, k: s ? -0.3 : 0.3 }); p.rect(5, 9, 1, 4, tone(c, -2)); p.ctx.restore(); }
  });
}
export function rattanLamp() { // gevlochten lampenkap
  return makeSprite(26, 38, (p) => {
    p.rect(13, 0, 1, 16, '#2c2430'); p.rect(12, 14, 3, 3, tone(MESSING, 0)); p.rect(12, 14, 1, 3, tone(MESSING, 3));
    for (let y = 0; y < 17; y++) { const k = Math.sin(((y + 5) / 23) * Math.PI), w = Math.round(12 * Math.min(1, k * 1.06)); for (let x = -w; x <= w; x++) { const e = x / (w + 0.1), a = (x + y + 60) % 4, b = (x - y + 60) % 4, l = 1.6 - e * 1.2 - e * e * 2 + (y > 10 ? 1 : 0); p.px(13 + x, 17 + y, a === 0 || b === 0 ? tone('#d8a058', l) : (a === 2 && b === 2) || y < 2 ? tone('#7c4c28', l) : 'rgba(255,214,130,0.75)'); } }
    p.rect(2, 26, 23, 1, tone('#a86c34', 1)); p.rect(4, 33, 19, 1, tone('#a86c34', 2)); p.rect(4, 34, 19, 1, tone('#a86c34', -2));
    p.ellipse(13, 30, 4, 3, 'rgba(255,240,180,0.9)'); p.ellipse(13, 30, 2, 2, '#fffbe4');
  }, { outline: false });
}
export function sofa(hM = 2.6) { // okergele velours bank langs de rechtermuur
  const h = M(hM), c = '#cc8f2c';
  return makeSprite(24, h + 9, (p) => {
    kussen(p, 15, 1, 9, h + 1, c, { r: 3, k: -0.3 }); const n = 3, cu = (h - 13) / n;
    p.rect(0, 5, 17, h - 5, tone(c, -2.6));
    for (let i = 0; i < n; i++) { const y = Math.round(6 + i * cu), q = Math.round(cu); kussen(p, 0, y, 16, q, c, { r: 2, k: 0.7 }); kussen(p, 15, y + 1, 5, q - 1, c, { r: 2, k: 0.2 }); for (const [a, b] of [[5, 0.35], [10, 0.65]]) p.px(a, y + q * b, tone(c, -1.6)); }
    kussen(p, 0, 0, 23, 7, c, { r: 3, k: 0.4 }); p.rect(2, 6, 19, 1, tone(c, -3));
    kussen(p, 0, h - 7, 23, 8, c, { r: 3, k: 0.8 }); plaat(p, 0, h, 24, 7, c, { k: -1.4, d: 1.5 }); for (const x of [6, 12, 18]) p.rect(x, h + 1, 1, 5, tone(c, -2.8));
    for (const x of [1, 20]) { p.rect(x, h + 7, 3, 2, '#5c3824'); p.rect(x, h + 7, 1, 2, '#94603c'); }
    const kus = (x, y, q, patroon) => { kussen(p, x, y, 10, 9, q, { r: 2, k: 0.2 }); patroon && patroon(x, y); };
    kus(9, 9, '#8ea89c', (x, y) => { for (let i = 2; i < 8; i += 2) p.rect(x + i, y + 2, 1, 5, '#c4d4c8'); });
    kus(8, 17, '#e4cbb0', (x, y) => { for (const [a, b] of [[2, 2], [6, 2], [4, 4], [2, 6], [6, 6]]) { p.rect(x + a, y + b, 2, 1, '#8c4454'); p.px(x + a, y + b - 1, '#8c4454'); } });
    kus(10, 24, '#8c3448', null); kus(8, 31, '#2c6c58', (x, y) => { p.line(x + 2, y + 6, x + 7, y + 2, '#5cac8c'); p.line(x + 2, y + 3, x + 4, y + 5, '#5cac8c'); });
    vlak(p, 0, h - 14, 9, 14, (i, j) => { if (j > 11 && i % 2) return null; return tone('#e8dcc8', (i + j) % 4 === 0 ? -1.4 : j % 4 === 0 ? -0.5 : 0.6 - i * 0.1); }); // plaid over de leuning
  });
}
export function organicTable() { // twee zwarte tafeltjes in elkaar geschoven
  return makeSprite(26, 23, (p) => {
    p.ctx.translate(0, 2); for (const [x, y, x2, y2] of [[15, 5, 14, 13], [23, 5, 24, 13], [3, 12, 1, 20], [12, 12, 14, 20], [7, 14, 7, 20]]) { p.line(x, y, x2, y2, '#1c1c26'); p.line(x + 1, y, x2 + 1, y2, '#4c5060'); }
    p.ellipse(19, 5, 6, 3, '#1c1c26'); p.ellipse(19, 3, 6, 3, '#4a4d5c'); p.ellipse(18, 3, 4, 1, '#6c7082'); p.ellipse(8, 12, 8, 4, '#1c1c26'); p.ellipse(8, 10, 8, 4, '#3a3d4a'); p.ellipse(7, 9, 5, 2, '#50546a'); p.rect(3, 8, 5, 1, '#8088a0');
    p.rect(4, 10, 6, 3, '#d8604c'); p.rect(4, 10, 6, 1, '#f8a488'); p.rect(4, 13, 6, 1, '#f4ecdc'); p.rect(3, 9, 5, 1, '#5088b0'); // boekjes
    p.rect(11, 7, 3, 4, '#5494b0'); p.rect(11, 7, 1, 4, '#a8d8e8'); p.px(14, 8, '#5494b0'); p.ellipse(12, 7, 1, 0, '#4c2c1c'); p.rect(18, 0, 3, 3, '#e8d8b0'); p.rect(18, 0, 1, 3, '#fff8dc'); p.px(19, -1, '#ffb040');
  });
}
export function loungeChair() { // leren fauteuil met gebogen notenhouten schalen
  return makeSprite(23, 27, (p) => {
    p.line(4, 26, 11, 23, '#3c4048'); p.line(19, 26, 12, 23, '#3c4048'); buis(p, 10, 20, 3, 5, '#80858e'); p.rect(5, 25, 13, 1, '#5c6068'); p.rect(3, 26, 3, 1, '#23252c'); p.rect(17, 26, 3, 1, '#23252c');
    hout(p, 2, 0, 19, 10, '#8a4c2c', { v: true, plank: 60 }); kussen(p, 3, 1, 17, 8, '#2e2c36', { r: 2, k: 0.4 }); p.rect(6, 3, 9, 1, '#6c6a7c');
    hout(p, 2, 10, 19, 8, '#8a4c2c', { v: true, plank: 60 }); kussen(p, 3, 9, 17, 8, '#2e2c36', { r: 2, k: 0.5 }); for (const x of [8, 14]) { p.px(x, 5, '#14121a'); p.px(x, 12, '#14121a'); }
    kussen(p, 7, 8, 9, 7, '#9c4458', { r: 1 }); p.rect(9, 10, 5, 1, '#d08898'); p.rect(9, 12, 5, 1, '#d08898');
    kussen(p, 0, 11, 5, 6, '#35333f', { r: 1, k: 0.6 }); kussen(p, 18, 11, 5, 6, '#35333f', { r: 1 }); hout(p, 1, 18, 21, 4, '#8a4c2c', { plank: 60, k: 0.4 }); kussen(p, 2, 14, 19, 6, '#2e2c36', { r: 2, k: 0.9 }); p.rect(1, 21, 21, 1, '#4c2418');
  });
}
export function barnDoor(hM) { // schuifdeur met afgebladderde verf en ruitjes, tegen de zijmuur, aan een zwarte rail
  const h = M(hM) + 16;
  return makeSprite(12, h, (p) => {
    p.rect(0, 0, 3, h, '#22222a'); p.rect(0, 0, 1, h, '#4c4e5a'); plaat(p, 3, 1, 9, h - 1, '#ece2cc', { k: 0.4 }); const g = Math.round(h * 0.45);
    for (const y of [4, 4 + (g >> 1)]) { p.rect(4, y, 7, (g >> 1) - 1, '#8c7c64'); ruit(p, 5, y + 1, 2, (g >> 1) - 3); ruit(p, 8, y + 1, 2, (g >> 1) - 3); }
    p.rect(4, g + 6, 7, h - g - 9, '#b8aa8c'); p.rect(5, g + 7, 6, h - g - 10, '#ded2b8'); p.line(5, h - 5, 10, g + 8, '#c0b294');
    for (let i = 0; i < 20; i++) { const x = 3 + Math.floor(hash(i, 3, 6) * 9), y = 2 + Math.floor(hash(i, 9, 6) * (h - 5)); if (x > 4 && x < 10 && y < g + 5) continue; p.rect(x, y, 1, 1 + Math.floor(hash(i, 1, 2) * 3), hash(i, 2, 2) < 0.5 ? '#a87c50' : '#c8a47c'); }
    p.rect(9, h * 0.52, 2, 4, '#22222a'); p.px(9, h * 0.52, '#6c707e');
  });
}
export function wallLamp() { return makeSprite(22, 18, (p) => { p.line(21, 0, 8, 5, '#2a2a34'); p.line(21, 1, 8, 6, '#6c7080'); p.rect(19, 0, 3, 3, tone(MESSING, 0)); vlak(p, 1, 6, 16, 8, (i, j) => { const w = 3 + j * 0.65, u = (i - 7.5) / w; return Math.abs(u) > 1 ? null : tone('#34363f', 1.6 - u * 2 - u * u); }); p.rect(1, 14, 16, 1, tone(MESSING, 1)); p.rect(3, 15, 12, 1, '#fff2b8'); p.rect(5, 16, 8, 1, 'rgba(255,240,180,0.7)'); }, { outline: false }); }

// ---------- keuken ----------
const GRAN = '#34363f', FRONT = '#ece7da';
// de nieuwe keuken uit de winkel: donkergroene kasten, een marmeren blad, een rood fornuis en een stalen koelkast
export const NIEUW = { blad: '#d9d4d0', front: '#2c6e5a', fornuis: '#b03a34', koelkast: '#a9b4c2', buffet: '#2c6e5a' };
const pot = (p, x, y, w, h, c, deksel = '#8c6a48') => { buis(p, x, y + 1, w, h - 1, c); p.rect(x, y, w, 1, tone(deksel, 1)); };
export function counterSide(hM, dM, { blad = GRAN } = {}) { // lang aanrecht langs de linkermuur (blad van bovenaf)
  const h = M(hM), w = M(dM);
  return makeSprite(w, h, (p) => {
    steen(p, 0, 0, w, h, blad); p.rect(w - 2, 0, 1, h, tone(blad, 2.4)); p.rect(w - 1, 0, 1, h, tone(blad, -2));
    plaat(p, 1, 2, 7, 8, '#3c3f4a', { d: 2 }); p.rect(2, 3, 5, 1, '#9ca2b0'); p.rect(3, 6, 3, 3, '#14141a'); p.rect(3, 7, 3, 2, '#e8e4da'); p.px(2, 5, '#f04838'); // koffiezetter
    p.ellipse(4, 17, 3, 2, '#7c4c2c'); p.ellipse(4, 16, 3, 2, '#c08850'); bol(p, 3, 15.4, 1.7, 1.7, '#f0b030'); bol(p, 6, 15.6, 1.7, 1.7, '#e0582c'); bol(p, 4.6, 14, 1.6, 1.6, '#90bc40');
    hout(p, 1, 22, 6, 8, '#cc9c60', { v: true, plank: 60 }); p.rect(2, 24, 4, 2, '#b86c38'); p.rect(2, 24, 4, 1, '#e8a868'); p.rect(3, 27, 3, 1, '#e8ecf0'); // plank met brood en mes
    pot(p, 2, 32, 3, 5, '#7cacb8');
  });
}
export function kitchenRun(wM, dM, h = 12, { blad = GRAN, front = FRONT } = {}) { // aanrecht: granieten blad, witte paneeldeurtjes en laden met messing knopjes
  return makeSprite(M(wM), M(dM) + h, (p, w) => {
    const d = M(dM); steen(p, 0, 0, w, d, blad); p.rect(0, d - 1, w, 1, tone(blad, 3)); p.rect(0, d, w, 1, tone(front, -4)); p.rect(0, d + 1, w, h - 1, tone(front, -2));
    const n = Math.max(1, Math.round(w / 9)), cw = w / n;
    for (let i = 0; i < n; i++) { const x = Math.round(i * cw), q = Math.round((i + 1) * cw) - x; if (n > 3 && i % 3 === 2) for (const [a, b] of [[1, 4], [5, 5]]) lade(p, x, d + a, q, b, front, { k: 0.3, breed: 3 }); else deurtje(p, x, d + 1, q, h - 2, front, { knop: i % 2 ? 'l' : 'r', k: 0.3 }); }
    p.rect(0, d + h - 1, w, 1, '#4c4640');
  });
}
export function cooker({ fornuis = '#2c2e38' } = {}) { // zwart fornuis met messing knoppen, een pan en een steelpan
  return makeSprite(19, 26, (p) => {
    p.ctx.translate(0, 2); plaat(p, 0, 0, 19, 10, '#2c2e38', { d: 0.4 }); for (const [x, y] of [[4, 3], [14, 2], [4, 7], [14, 7]]) { p.ellipse(x, y, 3, 1, '#12121a'); p.ellipse(x, y, 2, 1, '#50535f'); p.px(x, y, '#12121a'); }
    buis(p, 11, -1, 7, 4, '#a8b0bc'); p.ellipse(14, -1, 3, 1, '#dce2ea'); p.px(14, -2, '#3c404c'); p.px(10, 0, '#5c606c'); p.px(18, 0, '#5c606c');
    p.ellipse(4, 6, 3, 1, '#d8603c'); p.rect(1, 6, 7, 2, '#b04028'); p.rect(1, 6, 1, 2, '#f09070'); p.rect(2, 5, 5, 1, '#f8c878'); p.line(8, 7, 11, 8, '#3c2820');
    plaat(p, 0, 10, 19, 4, fornuis, { d: 1, k: 0.6 }); for (let x = 2; x < 18; x += 3) { p.px(x, 11, tone(MESSING, 3)); p.px(x, 12, tone(MESSING, -1)); }
    plaat(p, 0, 14, 19, 10, fornuis, { d: 1 }); p.rect(2, 14, 15, 1, tone(MESSING, 2)); p.rect(2, 16, 15, 5, '#0e0e14'); vlak(p, 3, 17, 13, 3, (i, j) => ((i + j) % 7 < 2 ? '#6a5a58' : j === 2 ? '#7c4424' : '#352830')); p.rect(0, 23, 19, 1, '#101016');
    vlak(p, 3, 14, 6, 7, (i, j) => (j === 0 ? '#e8ecf4' : i === 1 || i === 4 || j === 2 || j === 5 ? '#5878b8' : tone('#e4e8f0', -j * 0.15))); // theedoek
  });
}
export function fridge({ koelkast = '#ecdfba' } = {}) { // crème retro koelkast met magneten en een tekening
  return makeSprite(16, 38, (p) => {
    kussen(p, 0, 0, 16, 38, koelkast, { r: 3, stof: 0, k: 0.3 }); p.rect(2, 2, 1, 33, tone(koelkast, 3)); p.rect(13, 3, 1, 33, tone(koelkast, -1)); p.rect(14, 3, 2, 33, tone(koelkast, -2));
    p.rect(0, 14, 16, 1, tone(koelkast, -4)); p.rect(0, 15, 16, 1, tone(koelkast, 3)); for (const y of [10, 18]) { buis(p, 9, y, 5, 2, '#a8b0bc', { liggend: true }); p.px(9, y + 2, tone(koelkast, -2)); } p.rect(4, 3, 6, 2, '#b84038'); p.rect(4, 3, 6, 1, '#f08070');
    p.rect(3, 20, 6, 7, '#fffdf4'); p.rect(3, 27, 6, 1, tone(koelkast, -2)); p.rect(4, 24, 4, 2, '#7cb858'); p.rect(5, 22, 2, 2, '#e05848'); p.px(8, 21, '#f8c83c'); p.px(5, 20, '#3878c8');
    p.rect(4, 8, 3, 3, '#f8e488'); p.px(5, 8, '#e04838'); p.rect(11, 25, 2, 2, '#48a058'); p.px(11, 25, '#a8e0a0'); p.rect(11, 30, 2, 1, '#e8883c');
    p.rect(1, 36, 14, 1, '#7c6c50'); p.rect(2, 37, 2, 1, '#2c2430'); p.rect(12, 37, 2, 1, '#2c2430');
  });
}
export function dresser({ buffet = '#74344c' } = {}) { // aubergine buffetkast met glazen deurtjes en servies
  return makeSprite(17, 40, (p) => {
    const c = buffet; plaat(p, 0, 0, 17, 21, c, { d: 1 }); p.rect(0, 0, 17, 2, tone(c, 2)); p.rect(0, 2, 17, 1, tone(c, -2.4));
    for (const x of [1, 9]) deurtje(p, x, 3, 7, 16, c, { knop: x === 1 ? 'r' : 'l', glas: (X, Y, W, H) => { vlak(p, X - 1, Y - 1, W + 2, H + 2, (i, j) => (j < 1 ? '#2c1c28' : '#4c3440')); for (const y of [4, 9, 14]) p.rect(X - 1, Y + y - 1, W + 2, 1, '#c89870'); const S = x === 1 ? ['#f4ecdc', '#7cacb8', '#e8b050'] : ['#8cc0a8', '#f4ecdc', '#d86c5c']; S.forEach((q, n) => { const y = Y + n * 5; p.rect(X - 1, y, 2, 3, q); p.px(X - 1, y, tone(q, 2.4)); p.rect(X + 2, y + 1, 2, 2, tone(S[(n + 1) % 3], -0.4)); }); p.line(X, Y + 7, X + 3, Y + 3, 'rgba(255,255,255,0.45)'); } });
    p.rect(1, 20, 15, 4, tone(c, -2)); hout(p, 0, 23, 17, 4, '#a4663c', { plank: 60, k: 0.4 }); bol(p, 5, 21.6, 2.8, 2.6, '#f0ece0'); p.px(8, 21, '#c8c0b4'); p.rect(4, 18, 2, 1, '#c8c0b4'); p.rect(10, 20, 2, 4, '#e8a838'); p.rect(12, 21, 2, 3, '#58907c'); p.px(10, 20, '#ffe08c');
    plaat(p, 0, 27, 17, 13, c, { d: 1 }); for (const x of [1, 9]) deurtje(p, x, 28, 7, 10, c, { knop: x === 1 ? 'r' : 'l', k: 0.3 }); p.rect(0, 39, 3, 1, tone(c, -2)); p.rect(14, 39, 3, 1, tone(c, -2)); p.rect(3, 39, 11, 1, '#1c0c18');
  });
}
export function sink(dirty) { // spoelbak met een hoge messing kraan
  return makeSprite(18, 17, (p) => {
    p.ctx.translate(0, 5); plaat(p, 0, 2, 18, 9, '#b4bcc6', { d: 0.6 }); vlak(p, 2, 4, 14, 5, (i, j) => tone('#7c8898', j === 0 ? -2.4 : j === 4 ? 1.4 : i === 0 ? -1.4 : -0.6 + j * 0.3)); p.rect(8, 7, 2, 1, '#3c4450'); p.rect(3, 9, 12, 1, '#e4eaf0');
    buis(p, 8, -4, 2, 7, MESSING); p.rect(8, -5, 3, 1, tone(MESSING, 3)); p.rect(10, -4, 1, 2, tone(MESSING, 0)); p.px(6, 2, tone(MESSING, 1)); p.px(11, 2, tone(MESSING, 1));
    if (dirty) { for (const [y, q] of [[7, '#e4e8f0'], [6, '#f8f4ea'], [5, '#8cb8d0'], [4, '#f8f4ea']]) { p.ellipse(5, y, 3, 1, tone(q, -1.6)); p.rect(2, y - 1, 7, 1, q); } p.rect(3, 3, 3, 1, '#c8703c'); p.ellipse(12, 6, 3, 1, '#c8d0dc'); p.ellipse(12, 5, 3, 1, '#f8f8f4'); p.px(12, 5, '#d8885c'); p.rect(11, 0, 4, 4, '#d8604c'); p.rect(11, 0, 1, 4, '#f8a088'); p.px(15, 1, '#d8604c'); p.rect(15, 3, 1, 5, '#e8ecf4'); for (const x of [8, 9, 14]) p.px(x, 8, '#ffffff'); }
  });
}
export function prikbord() { // kurkbord in een houten lijst, vol briefjes van de buurt
  return makeSprite(26, 19, (p) => {
    hout(p, 0, 0, 26, 19, '#b4763f', { plank: 60, k: 0.4 }); p.rect(1, 1, 24, 17, tone('#b4763f', -2.6)); vlak(p, 2, 2, 23, 15, (i, j) => tone('#d0a068', (j === 0 || i === 0 ? -1.6 : 0) + (hash(i, j, 8) > 0.8 ? 1 : hash(i, j, 9) > 0.82 ? -1.2 : 0)));
    for (const [x, y, w, h, c, q] of [[3, 3, 7, 7, '#fff4c0', '#e04838'], [11, 2, 6, 6, '#f8f8f4', '#3c78c8'], [18, 3, 6, 6, '#c8ecc8', '#e8a030'], [4, 11, 5, 5, '#ffd0dc', '#48a058'], [11, 9, 7, 7, '#fffaec', '#e04838'], [19, 11, 5, 5, '#cce4f8', '#c84888']]) { p.rect(x + 1, y + 1, w, h, 'rgba(70,36,24,0.45)'); p.rect(x, y, w, h, c); p.rect(x, y, w, 1, tone(c, 2)); p.rect(x + w - 1, y + h - 1, 1, 1, tone(c, -2)); for (let k = 2; k < h - 1; k += 2) p.rect(x + 1, y + k, w - 2 - (k % 4 ? 0 : 2), 1, tone(c, -2.6)); p.rect(x + (w >> 1), y - 1, 2, 2, q); p.px(x + (w >> 1), y - 1, tone(q, 3)); }
  });
}
export function trashBin(full) { // pedaalemmer
  return makeSprite(12, 18, (p) => {
    buis(p, 0, 5, 12, 12, '#5c6474'); p.rect(1, 16, 10, 2, '#22242c'); p.rect(4, 16, 4, 1, '#a8b0bc'); p.rect(0, 8, 12, 1, '#3c4250'); p.rect(2, 9, 1, 6, '#b8c0cc');
    if (full) { p.poly([[1, 5], [2, 1], [5, 0], [9, 0], [11, 2], [11, 5]], '#e8e4d8'); p.rect(3, 1, 2, 3, '#ffffff'); p.rect(8, 2, 1, 3, '#b8b0a4'); p.rect(5, -1, 3, 2, '#e8a03c'); p.px(9, 0, '#c84838'); p.rect(0, 5, 12, 1, '#a4acb8'); } else { p.ellipse(5.5, 4, 5.5, 2, '#3c4250'); p.ellipse(5.5, 3, 5.5, 2, '#8c94a4'); p.rect(3, 2, 4, 1, '#c8d0dc'); }
  });
}

// ---------- hal / trap ----------
export function stairs(wM, dM) { // witte trap met een loper, naar boven toe donkerder
  const w = M(wM), h = M(dM) + 6;
  return makeSprite(w, h, (p) => {
    const n = 9; for (let i = 0; i < n; i++) {
      const y = Math.round((i * h) / n), y2 = Math.round(((i + 1) * h) / n), k = -3 + i * 0.38;
      p.rect(0, y, w, y2 - y, tone('#e6dfd0', k)); p.rect(0, y, w, 2, tone('#fffaf0', k + 0.6)); p.rect(0, y2 - 1, w, 1, tone('#a89c8c', k));
      const a = 5, b = w - 10; p.rect(a, y, b, y2 - y, tone('#9c3c44', k - 0.6)); p.rect(a, y, b, 2, tone('#b84c50', k + 0.8)); p.rect(a + 1, y, 1, y2 - y, tone('#e0b468', k)); p.rect(a + b - 2, y, 1, y2 - y, tone('#e0b468', k)); p.rect(a, y2 - 1, b, 1, tone(MESSING, k + 0.6)); for (let x = a + 4 + (i % 2) * 2; x < a + b - 3; x += 4) p.px(x, y, tone('#e0b468', k));
    }
  });
}
export function stairRail(dM) { // trapleuning met een houten handgreep en een paal met bol
  const h = M(dM); return makeSprite(5, h + 16, (p) => {
    for (let y = 9; y < h + 8; y += 4) p.rect(1, y, 2, 3, '#cfc7b8'); p.rect(0, 2, 4, h + 6, '#e8e1d2'); hout(p, 0, 2, 4, h + 2, '#9c5c38', { v: true, plank: 60, k: 0.5 }); p.rect(0, 2, 1, h + 2, tone('#9c5c38', 2.6));
    plaat(p, 0, h + 4, 5, 12, '#ece6d8', { k: 0.4 }); p.rect(1, h + 7, 3, 6, '#cfc7b8'); p.rect(2, h + 8, 2, 5, '#f8f4ea'); bol(p, 2.5, h + 2, 2.5, 2.6, '#9c5c38');
  });
}
export function hallBench() { // zwart bankje met een lantaarn, sjaal en laarzen eronder
  return makeSprite(9, 26, (p) => {
    plaat(p, 1, 7, 7, 13, '#3a3d49', { k: 0.6, d: 1 }); for (const y of [10, 13, 16]) p.rect(2, y, 5, 1, '#22242c'); p.rect(1, 20, 7, 2, '#22242c'); for (const x of [1, 6]) p.rect(x, 22, 2, 4, '#22242c'); p.rect(3, 22, 2, 3, '#6c4430'); p.rect(5, 23, 1, 2, '#8c5c40');
    p.rect(3, 0, 3, 1, '#2c6c74'); plaat(p, 2, 1, 5, 8, '#3a8a94', { k: 0.4 }); p.rect(3, 3, 3, 4, '#ffe89c'); p.rect(4, 4, 1, 3, '#fffbe0'); kussen(p, 1, 14, 6, 5, '#c84c48', { r: 1 }); for (const x of [2, 4]) p.rect(x, 14, 1, 5, '#f0d8b8');
  });
}
export function vacuum() { return makeSprite(12, 20, (p) => { p.line(8, 1, 10, 14, '#5c6470'); p.line(7, 1, 9, 14, '#c4ccd8'); p.rect(4, 0, 5, 2, '#2c2c36'); p.rect(4, 0, 5, 1, '#6c7080'); kussen(p, 0, 9, 9, 9, '#d0403c', { r: 3, stof: 0, k: 0.3 }); p.rect(2, 13, 5, 1, '#6c1c28'); p.rect(3, 15, 3, 1, '#f8e8d0'); p.rect(2, 10, 3, 1, '#ffb0a0'); bol(p, 2, 18, 1.6, 1.6, '#30323c'); bol(p, 7, 18, 1.6, 1.6, '#30323c'); plaat(p, 8, 16, 4, 3, '#444854'); }); }

// ---------- badkamer, wc, bijkeuken ----------
export function bath(hM) { // bad met afgeronde rand, koperen kraan en een badborstel
  const h = M(hM); return makeSprite(14, h + 7, (p) => {
    kussen(p, 0, 0, 14, h, '#f2f2f0', { r: 4, stof: 0, k: 0.6 }); vlak(p, 2, 2, 10, h - 4, (i, j, w, q) => { const dx = Math.max(3 - i - 0.5, i + 0.5 - (w - 3), 0), dy = Math.max(3 - j - 0.5, j + 0.5 - (q - 3), 0); if (dx * dx + dy * dy > 9.1) return null; return tone('#c4d8de', j < 2 || i === 0 ? -1.8 : i === 1 ? -0.8 : i > 7 ? 1.6 : 0.4 + (j / q) * 0.8); });
    p.rect(4, h - 7, 2, 2, '#7c8890'); p.rect(4, h - 7, 1, 1, '#e8f0f4'); p.line(5, 7, 5, 14, '#f4fafc');
    plaat(p, 0, h, 14, 7, '#e2dfd8', { k: -0.4, d: 1.6 }); p.rect(2, h + 2, 10, 3, '#c8c4bc'); p.rect(3, h + 3, 9, 2, '#eceae4');
    buis(p, 10, 8, 4, 2, KOPER, { liggend: true }); buis(p, 10, 12, 4, 2, KOPER, { liggend: true }); buis(p, 8, 10, 5, 2, KOPER, { liggend: true }); p.rect(8, 11, 1, 2, tone(KOPER, 1)); p.line(12, 14, 11, 20, tone(KOPER, -1)); p.rect(10, 20, 2, 3, tone(KOPER, 1.6));
  });
}
export function shower(wM, dM) { // inloopdouche: tegelvloer, glazen wand met zwart staal en druppels
  const w = M(wM), h = M(dM) + 20; return makeSprite(w, h, (p) => {
    vlak(p, 0, 20, w, h - 20, (i, j) => (i % 5 === 4 || j % 5 === 4 ? 'rgba(66,70,82,0.85)' : 'rgba(112,118,130,0.8)')); p.rect(w / 2 - 2, 27, 4, 3, '#b8c0cc'); p.rect(w / 2 - 1, 28, 2, 1, '#3c404c');
    vlak(p, 1, h - 33, w - 2, 31, (i, j) => { const d = (i + j) % 17; return d < 2 ? 'rgba(255,255,255,0.42)' : d === 3 ? 'rgba(255,255,255,0.28)' : 'rgba(190,222,232,0.2)'; });
    for (const [x, y] of [[4, 16], [7, 24], [15, 19], [18, 29], [9, 33], [20, 14]]) { p.px(x, y, 'rgba(255,255,255,0.85)'); p.px(x, y + 1, 'rgba(255,255,255,0.4)'); }
    const st = '#24262e', li = '#5a5e6c'; for (const [x, y, a, b] of [[0, h - 34, w, 2], [0, h - 2, w, 2], [0, h - 34, 2, 34], [w - 2, h - 34, 2, 34], [w * 0.5, h - 34, 1, 34]]) { p.rect(x, y, a, b, st); p.rect(x, y, a > b ? a : 1, a > b ? 1 : b, li); } p.rect(w * 0.5, h - 34, 1, 34, st);
    buis(p, w * 0.5 + 3, h - 22, 1, 9, MESSING); p.rect(0, 0, 1, h - 34, st); p.rect(w - 1, 0, 1, h - 34, st);
  }, { outline: false });
}
export function vanity() { // wastafelmeubel met twee kommen, koperen kranen en houten laden
  return makeSprite(27, 25, (p) => {
    p.ctx.translate(0, 3); steen(p, 0, 0, 27, 9, '#9a9ca4'); p.rect(0, 8, 27, 1, '#dcdce0');
    for (const x of [2, 15]) { p.ellipse(x + 5, 4, 5, 3, '#c8ccd2'); p.ellipse(x + 5, 3, 5, 3, '#fbfaf6'); p.ellipse(x + 5, 4, 3, 1, '#a4b8c4'); p.ellipse(x + 5, 3, 3, 1, '#8498a8'); p.px(x + 5, 4, '#3c4450'); buis(p, x + 4, -3, 2, 5, KOPER); p.rect(x + 4, -3, 3, 1, tone(KOPER, 3)); p.px(x + 6, -2, tone(KOPER, 1)); }
    p.rect(13, 2, 2, 4, '#e8788c'); p.rect(13, 1, 2, 1, '#f8f4ea'); p.rect(26, 3, 1, 3, '#78b8a0');
    p.rect(0, 9, 27, 1, '#2c1814'); hout(p, 0, 10, 27, 11, '#7c4a30', { plank: 60, k: 0.2 }); for (const x of [0, 14]) { plaat(p, x, 10, 13, 5, '#7c4a30', { k: 0.6 }); plaat(p, x, 15, 13, 5, '#7c4a30', { k: 0 }); for (const y of [12, 17]) { p.rect(x + 5, y, 4, 1, tone(KOPER, 2)); p.rect(x + 5, y + 1, 4, 1, tone(KOPER, -3)); } } p.rect(13, 10, 1, 11, '#2c1814'); p.rect(0, 20, 27, 2, '#2c1814');
  });
}
export function towels() { return makeSprite(10, 15, (p) => { p.ctx.translate(0, 4); p.line(2, 4, 1, 10, '#6c4028'); p.line(7, 4, 8, 10, '#6c4028'); p.ellipse(4.5, 3, 4.5, 2, '#a86c40'); for (const [y, c] of [[1, '#d88c78'], [-1, '#f4ece0'], [-3, '#7cb0a8']]) { p.rect(1, y, 8, 2, tone(c, -0.6)); p.rect(1, y, 8, 1, tone(c, 1.4)); p.rect(8, y, 1, 2, tone(c, -2)); } }); } // krukje met opgevouwen handdoeken
export function toilet() { // wc met een houten bril en een stortbak
  return makeSprite(12, 20, (p) => {
    kussen(p, 1, 0, 10, 9, '#f0efe8', { r: 1, stof: 0, k: 0.4 }); p.rect(1, 2, 10, 1, '#c4c4c0'); p.rect(1, 0, 10, 1, '#ffffff'); p.rect(5, 0, 2, 1, tone(MESSING, 0)); p.rect(1, 8, 10, 1, '#9c9ca0');
    p.rect(3, 15, 6, 5, '#d4d2cc'); p.rect(3, 15, 1, 5, '#f8f8f4'); p.rect(8, 15, 1, 5, '#a8a8a8'); p.ellipse(5.5, 13, 5, 4, '#dedcd4'); p.ellipse(5.5, 12, 5, 4, tone('#b87444', -0.6)); p.ellipse(5.5, 11.5, 5, 3, tone('#c8844e', 1)); p.ellipse(5.5, 12, 3, 2, '#c4d8de'); p.ellipse(5.5, 12, 2, 1, '#8cb4c4'); p.px(4, 11, '#ffffff'); p.rect(3, 9, 6, 1, tone('#b87444', -1));
  });
}
export function washer(running, f = 0) { // wasmachine met een houten blad en wasmiddel
  return makeSprite(16, 25, (p) => {
    const o = running && f ? 1 : 0; p.ctx.translate(o, 0); hout(p, 0, 0, 15, 7, '#dcb080', { plank: 4, k: 0.6 }); p.rect(0, 6, 15, 1, tone('#dcb080', 2)); p.rect(2, 1, 4, 4, '#3c7cc0'); p.rect(2, 1, 4, 1, '#98c8f0'); p.rect(3, 3, 2, 1, '#f8f8f0'); p.rect(3, 0, 2, 1, '#e85c4c'); p.ellipse(10, 3, 2, 1, '#e8e4da'); p.rect(9, 2, 3, 1, '#8cc4b4');
    plaat(p, 0, 7, 15, 18, '#eceae6', { d: 1 }); p.rect(0, 7, 15, 1, '#8c8884'); p.rect(1, 9, 4, 2, '#c4c8cc'); p.rect(1, 9, 4, 1, '#ffffff'); bol(p, 7.5, 10, 1.5, 1.5, '#a8b0bc'); p.rect(10, 9, 4, 2, '#20242e'); p.px(11, 9, running ? '#58f070' : '#8898a8'); if (running) p.px(12, 10, '#58f070');
    p.ellipse(7, 17, 6, 5, '#8c949c'); p.ellipse(7, 17, 5, 5, '#d8dce0'); p.ellipse(7, 17, 4, 4, '#282c38'); p.ellipse(7, 17, 3, 3, running ? '#3c78b0' : '#44505e');
    if (running) { p.rect(5 + f * 2, 15, 3, 2, '#e8605c'); p.rect(7 - f * 2, 18, 3, 2, '#f8f0dc'); p.px(8, 16 + f, '#a8dcf8'); } p.px(5, 14, '#f0f8ff'); p.px(4, 15, '#a8bcc8'); p.px(6, 14, '#a8bcc8'); p.rect(2, 23, 3, 1, '#b8b4b0'); p.rect(0, 24, 15, 1, '#807c7c');
  });
}
export function basket(full) { // rieten wasmand
  return makeSprite(15, 16, (p) => {
    p.ctx.translate(0, 1); vlak(p, 0, 5, 15, 10, (i, j) => { const e = Math.abs(i - 7) / 7.5; if (j > 7 && (i === 0 || i === 14)) return null; const a = ((i >> 1) + (j >> 1)) % 2; return tone('#c8985a', (a ? 1 : -0.8) + (j % 2 ? -0.7 : 0.4) + 0.7 - e * e * 2.4); }); p.rect(0, 5, 15, 1, tone('#c8985a', 2.8)); p.rect(0, 6, 15, 1, tone('#c8985a', -1.6)); p.rect(1, 14, 13, 1, '#6c4424'); for (const x of [2, 11]) p.rect(x, 8, 2, 2, '#5c3820');
    if (full) { kussen(p, 0, 1, 8, 6, '#d8584c', { r: 2 }); kussen(p, 5, -1, 7, 7, '#5888c8', { r: 2 }); kussen(p, 9, 1, 6, 5, '#f0e8d8', { r: 2 }); p.rect(6, 2, 5, 1, '#a8ccf0'); p.rect(2, 5, 4, 2, '#e8c050'); p.rect(2, 7, 2, 2, '#e8c050'); } else { p.rect(1, 6, 13, 2, '#5c3c24'); p.rect(1, 6, 13, 1, '#3c2418'); }
  });
}

// ---------- werkkamer / kamer ----------
export function desk(wM, top, leg, { pc = true, h = 20 } = {}) { // bureau met scherm, toetsenbord, bureaulamp, koffie en papieren
  const w = M(wM); return makeSprite(w, h + 12, (p) => {
    const y = 10; for (const x of [1, w - 5]) { buis(p, x, y + 9, 4, h - 7, leg); p.rect(x, y + 17, 4, 1, tone(leg, 2)); } plaat(p, 1, y + 11, w - 2, 4, leg, { d: 1 }); lade(p, 7, y + 11, 9, 4, leg, { k: 0.6 }); lade(p, w - 16, y + 11, 9, 4, leg, { k: 0.6 });
    hout(p, 0, y, w, 9, top, { plank: 5, k: 0.3 }); p.rect(0, y + 8, w, 1, tone(top, 2.4)); p.rect(0, y + 9, w, 2, tone(top, -2.6));
    if (pc) { const X = Math.round(w * 0.42); p.rect(X, 0, 15, 10, '#20222c'); p.rect(X, 0, 15, 1, '#5c6070'); vlak(p, X + 1, 1, 13, 7, (i, j) => (j > 4 && Math.sin(i * 0.7) * 1.3 + 4.6 < j + 0.4 ? '#4c9c68' : (i + j) % 9 < 1 ? '#a8dcf4' : tone('#58a0d0', 1 - j * 0.35))); p.rect(X + 2, 2, 5, 3, '#f4f8fc'); p.rect(X + 2, 2, 5, 1, '#e87c4c'); p.rect(X + 6, 10, 3, 2, '#5c6070'); p.rect(X + 4, 12, 7, 1, '#3c3f4c'); p.rect(X, y + 5, 11, 2, '#eceef0'); for (let i = 0; i < 10; i += 2) p.px(X + 1 + i, y + 5, '#a8b0bc'); p.rect(X + 13, y + 5, 2, 2, '#eceef0'); }
    p.rect(1, y + 3, 5, 1, '#23252e'); p.line(3, y + 2, 6, 1, '#3c3f4c'); p.line(6, 1, 9, 3, '#3c3f4c'); p.poly([[7, 6], [9, 2], [12, 3], [13, 7]], '#c84c3c'); p.rect(8, 6, 5, 1, '#fff0a8'); p.px(9, 3, '#f8a088');
    p.rect(w - 8, y + 1, 6, 5, '#f8f4ea'); p.rect(w - 7, y + 2, 4, 1, '#a8a4a4'); p.rect(w - 7, y + 4, 3, 1, '#a8a4a4'); p.rect(w - 6, y - 3, 4, 4, '#e07840'); p.rect(w - 6, y - 3, 1, 4, '#ffb890'); p.rect(w - 6, y - 3, 4, 1, '#5c3020'); p.px(w - 2, y - 2, '#e07840');
  });
}
export function officeChair(back = '#3a3d4a') { return makeSprite(16, 25, (p) => { p.line(2, 24, 7, 20, '#3c4048'); p.line(13, 24, 8, 20, '#3c4048'); buis(p, 7, 17, 2, 7, '#8c94a4'); for (const x of [1, 7, 13]) p.rect(x, 24, 2, 1, '#14141c'); kussen(p, 2, 0, 12, 14, back, { r: 3, k: 0.4 }); for (let y = 3; y < 11; y += 2) p.rect(4, y, 8, 1, tone(back, -1)); kussen(p, 1, 12, 14, 6, back, { r: 2, k: 0.9 }); for (const x of [0, 14]) { p.rect(x, 8, 2, 6, '#23252e'); p.rect(x, 8, 2, 1, '#6c7080'); } }); }
export function statue() { // groot heiligenbeeld: donkerbruine mantel, crème kleed en een geheven hand, op het groene krukje
  return makeSprite(17, 42, (p) => {
    plaat(p, 0, 30, 17, 4, '#94bc7c', { k: 0.6 }); for (const x of [1, 13]) buis(p, x, 34, 3, 8, '#7ca468'); p.rect(4, 37, 9, 2, '#6c9458'); p.rect(4, 37, 9, 1, '#b4d89c');
    const m = '#7a4628'; vlak(p, 2, 10, 13, 20, (i, j) => { const b = 4 + Math.min(2, j * 0.16) + (j > 14 ? 0.5 : 0), u = (i - 6) / b; if (Math.abs(u) > 1) return null; return tone(m, 0.8 - u * 1.6 - (Math.sin(i * 1.9 + j * 0.16) > 0.45 ? 1.4 : 0) - (j > 17 ? 0.6 : 0)); });
    vlak(p, 6, 11, 6, 18, (i, j) => (i === 0 && j < 3 ? null : tone('#e4c078', 1.2 - i * 0.45 - (i % 2 ? 0.8 : 0) - j * 0.03))); p.rect(6, 18, 6, 1, '#8c5c2c'); p.rect(10, 19, 1, 5, '#8c5c2c'); p.rect(3, 29, 11, 1, tone(MESSING, 0));
    p.line(4, 25, 7, 14, tone(m, 1.4)); p.line(12, 13, 13, 27, tone(m, -2));
    p.ellipse(8.5, 5, 6, 5, tone(MESSING, -0.4)); p.ellipse(8.5, 5, 5, 4, tone(MESSING, 1.6)); p.ellipse(8.5, 5.5, 4, 5, '#5c3420'); bol(p, 8.8, 6, 2.9, 3.4, '#e8b890', { glans: false }); p.rect(6, 2, 6, 2, '#5c3420'); p.rect(7, 8, 4, 3, '#74482c'); p.px(8, 9, '#94643c'); p.px(7, 5, '#3c2018'); p.px(10, 5, '#3c2018'); p.px(9, 6, '#c88c64');
    p.rect(14, 11, 2, 4, tone(m, -0.4)); p.rect(14, 7, 2, 4, '#e8b890'); p.px(14, 6, '#f8d0a8'); p.rect(2, 17, 4, 3, '#e8b890'); p.rect(2, 19, 4, 1, '#c48c64');
  });
}
export function goldStatue(p, x, y) { bol(p, x + 3, y + 7, 3, 3.4, MESSING); bol(p, x + 3, y + 2.4, 2, 2.4, MESSING, { k: 0.5 }); plaat(p, x, y + 10, 6, 2, '#8c5c24'); p.px(x + 2, y, '#fff4b8'); }
export function blackCabinet() { // zwarte ladekast met het gouden beeldje, boeken en een lampje
  return makeSprite(24, 34, (p) => {
    plaat(p, 0, 12, 24, 7, '#444652', { k: 0.6, d: 0.6 }); plaat(p, 0, 19, 24, 14, '#2a2c37', { d: 1 }); for (const y of [20, 24, 28]) for (const x of [1, 12]) { lade(p, x, y, 11, 4, '#30323e', { metaal: '#d8c08c', k: 0.6 }); } p.rect(0, 33, 24, 1, '#0c0c12'); p.rect(1, 33, 3, 1, '#4c4e5a'); p.rect(20, 33, 3, 1, '#4c4e5a');
    p.ellipse(6, 15, 4, 1, '#22242e'); goldStatue(p, 3, 3); p.rect(13, 14, 7, 2, '#8c3c48'); p.rect(13, 14, 7, 1, '#d07c80'); p.rect(14, 12, 6, 2, '#4c8c94'); p.rect(14, 12, 6, 1, '#98d0d0'); p.rect(19, 12, 1, 2, '#f4ecdc'); buis(p, 15, 8, 3, 4, '#f0ead8'); p.px(16, 7, '#ffb040'); p.px(16, 6, '#fff0a0');
  });
}
export function birdcage() { // vogelkooi met een plant, op een zwart kastje
  return makeSprite(21, 42, (p) => {
    plaat(p, 0, 20, 21, 4, '#50535f', { k: 0.6 }); plaat(p, 0, 24, 21, 17, '#2e303c', { d: 1 }); deurtje(p, 1, 25, 9, 15, '#363845', { k: 0.4 }); deurtje(p, 11, 25, 9, 15, '#363845', { knop: 'l', k: 0.2 }); p.rect(0, 41, 21, 1, '#0c0c12');
    const g = '#c49454'; p.ellipse(14, 19, 6, 1, tone(g, -1)); for (let x = 8; x < 21; x += 2) p.rect(x, 8, 1, 11, tone(g, x < 14 ? 1.4 : -0.6)); for (let x = 9; x < 20; x += 4) p.line(x, 8, 14, 1, tone(g, x < 14 ? 1.4 : -0.6)); p.rect(8, 8, 13, 1, tone(g, 2)); p.rect(8, 13, 13, 1, tone(g, 0.6)); p.rect(8, 18, 13, 1, tone(g, 1.6)); p.ellipse(14, 0, 1, 1, tone(g, 2)); p.rect(12, 14, 4, 3, '#3c8ccc'); p.rect(12, 14, 2, 1, '#a0d8f8'); p.px(11, 15, '#f0a030'); p.px(16, 17, '#2c5c98');
    leaves(p, [[4, 13, 5, 5], [2, 17, 3, 3]], RAMP.fern, 8); buis(p, 1, 17, 6, 5, '#c86c48'); p.rect(0, 16, 8, 1, '#f0a078');
  });
}
export function armchair() { // houten fauteuil met een schapenvacht
  return makeSprite(21, 23, (p) => {
    for (const x of [1, 18]) { buis(p, x, 9, 2, 14, '#b07c4c'); } hout(p, 1, 17, 19, 3, '#a87044', { plank: 60 }); for (const x of [0, 16]) hout(p, x, 8, 5, 3, '#c08c58', { v: true, plank: 60, k: 0.8 });
    const W = ['#988c80', '#b8aa98', '#d4c8b4', '#e8dfcc', '#f6f0e2', '#fffdf6']; leaves(p, [[10, 5, 7, 6], [10, 13, 7, 5], [10, 17, 6, 3]], W, 5, { density: 1.2 }); p.rect(5, 10, 11, 1, '#c4b8a4');
  });
}
export function wardrobe() { // grote notenhouten kledingkast: links een spiegeldeur, rechts open met gekleurde kleren aan de stang
  return makeSprite(27, 46, (p) => {
    const H = '#a8582c';
    plaat(p, 0, 2, 27, 4, H, { k: 1.2 }); p.rect(9, 0, 9, 2, tone(H, 0.6)); p.rect(11, 0, 5, 1, tone(H, 2)); p.rect(12, 2, 3, 2, tone(MESSING, 1)); plaat(p, 1, 6, 25, 37, H, { d: 1 });
    deurtje(p, 1, 6, 11, 28, H, { k: 0.4, glas: (x, y, w, h) => { p.rect(x, y, w, h, tone(MESSING, 0)); ruit(p, x + 1, y + 1, w - 1, h - 1, '#a8d4dc'); } });
    p.rect(12, 7, 13, 27, '#2c1820'); p.rect(12, 7, 13, 1, '#180c14'); p.rect(12, 9, 13, 1, tone(MESSING, 1));
    [['#d84038', 15], ['#3c74c8', 19], ['#f0b838', 13], ['#4c9c50', 17]].forEach(([c, l], n) => { const x = 13 + n * 3; p.px(x + 1, 9, '#e8ecf4'); p.px(x + 1, 10, '#b8c0cc'); p.rect(x, 11, 3, l, tone(c, 0)); p.rect(x, 11, 1, l, tone(c, 1.6)); p.rect(x + 2, 12, 1, l - 1, tone(c, -1.8)); p.rect(x, 10 + l, 3, 1, tone(c, -2.4)); });
    p.rect(13, 32, 4, 2, '#7c4c30'); p.rect(19, 32, 4, 2, '#e8e0d0'); p.rect(13, 32, 4, 1, '#a8704c');
    lade(p, 1, 35, 12, 8, H, { k: 0.3 }); lade(p, 14, 35, 12, 8, H, { k: 0.3 }); p.rect(0, 43, 27, 1, tone(H, -3)); for (const x of [1, 22]) p.rect(x, 44, 4, 2, tone(H, -1.8)); p.rect(5, 44, 17, 1, '#1c1218');
  });
}
export function shelfSide(hM, seed = 5) { // boekenkast tegen de zijmuur
  const h = M(hM); return makeSprite(10, h + 10, (p) => {
    plaat(p, 0, 0, 10, h + 10, '#eee8da', { k: 0.4, d: 0.8 }); for (let y = 2, i = 0; y < h - 6; y += 9, i++) { p.rect(1, y, 8, 7, '#6c5c58'); p.rect(1, y, 8, 1, '#443840'); p.rect(1, y + 7, 8, 1, '#fffaf0'); if (i % 2 === 0) books(p, 1, y + 1, 8, 6, seed + i); else { p.rect(2, y + 3, 3, 4, '#c8703c'); p.rect(2, y + 3, 1, 4, '#f0a878'); leaves(p, [[3, y + 2, 2, 2]], RAMP.fern, seed + i); p.rect(6, y + 3, 3, 4, '#f4ecd8'); p.rect(7, y + 4, 1, 2, '#5890b0'); } }
    deurtje(p, 1, h + 1, 8, 8, '#eee8da', { k: 0 });
  });
}

// ---------- slaapkamer ----------
// bed met een echt hoofdeinde, bolle kussens, een omgeslagen laken en een dekbed met plooien; rommelig ligt alles scheef
export function bed(wM, lM, { duvet = '#dfe4cc', line = '#94a87a', frame = '#a89c92', style = 'check', messy = false, plaid = null } = {}) {
  const w = M(wM), l = M(lM), hb = 10, dubbel = w > 20;
  return makeSprite(w, l + hb + 6, (p) => {
    // hoofdeinde
    kussen(p, 0, 0, w, hb + 6, frame, { r: 3, stof: style === 'wood' ? 0 : 0.4, k: 0.2 }); if (dubbel) for (let x = 4; x < w - 2; x += 6) for (const y of [3, 7]) { p.px(x + (y > 4 ? 3 : 0), y, tone(frame, -2.4)); p.px(x + (y > 4 ? 3 : 0), y - 1, tone(frame, 1.6)); } else for (let x = 4; x < w - 3; x += 4) p.rect(x, 2, 1, hb - 3, tone(frame, -1.2));
    p.rect(0, hb, w, l, tone(frame, -1.4)); vlak(p, 1, hb + 1, w - 2, l - 2, (i, j) => tone('#f4f0e6', j < 2 ? -1.6 : 0.4 - (messy && Math.sin(i * 0.7 + j * 0.45) > 0.7 ? 1.4 : 0)));
    // kussens
    const n = dubbel ? 2 : 1, pw = dubbel ? (w - 5) >> 1 : w - 4;
    for (let i = 0; i < n; i++) { const x = 2 + i * (pw + 1), q = messy ? (i ? 1 : 4) : 1; p.rect(x, hb + q + 8, pw, 1, '#b4a89c'); kussen(p, x, hb + q - 1, pw, 9, i && dubbel ? '#fbf8f0' : '#f6f2e8', { r: 2, stof: 0.3, k: 0.3 }); if (messy) p.line(x + 2, hb + q + 5, x + pw - 4, hb + q + 2, '#cfc6b8'); if (style === 'check') p.rect(x + 1, hb + q + 6, pw - 2, 1, line); }
    if (!messy && dubbel) kussen(p, (w >> 1) - 5, hb + 4, 10, 6, line, { r: 2, k: 0.4 });
    // dekbed
    const top = (x) => hb + (messy ? 13 + Math.round((x / w) * 9 + Math.sin(x * 0.9) * 1.2) : 10), D = ramp(duvet), N = ramp(line), end = l + hb - 1;
    for (let x = 0; x < w; x++) for (let y0 = top(x), y = y0; y < end; y++) {
      const yy = y - y0, wob = messy ? Math.round(Math.sin(x * 0.45) * 2 + Math.sin(yy * 0.5)) : 0, a = x + wob, b = yy + wob + 60; let q = 4.6, R = D;
      if (style === 'tri') { const u = a % 6, v = b % 6; R = ramp((Math.floor(a / 6) + Math.floor(b / 6)) % 2 ? (u < v ? '#5c8aa4' : '#e8eeec') : u + v < 6 ? '#e8eeec' : '#d8a87c'); }
      else if (style === 'feather') { const h = hash(Math.floor(a / 4), Math.floor(b / 4), 8), u = a % 4, v = b % 4; if (h < 0.55 && u === v && u < 3) R = ramp(h < 0.2 ? '#54809c' : h < 0.38 ? '#d89c84' : '#7cb0a8'); else if (h < 0.55 && u === v + 1) R = ramp(h < 0.2 ? '#a4c0d0' : '#ecc8b4'); }
      else { const u = a % 7, v = b % 7; if (u < 2 && v < 2) R = N; else if (u < 2 || v < 2) R = ramp(mix(hex(duvet), hex(line), 0.5)); if ((u === 5 || v === 5) && R === D) q -= 0.5; }
      if (yy < (messy ? 3 : 4)) { R = ramp('#fbf8f0'); q = yy === 0 ? 5 : yy === (messy ? 2 : 3) ? 2.6 : 4.2; }              // omgeslagen laken
      const u = (x + 0.5) / w; q -= 2.2 * Math.max(0, Math.abs(u - 0.48) * 2 - 0.72) * 3; q += Math.sin(x * 0.42 + Math.sin(y * 0.2) * 1.4) * 0.45 + 0.2 - (yy / l) * 0.5; // bolling en zachte plooien
      if (messy && Math.sin(x * 0.5 + yy * 0.35) > 0.72) q -= 1.4; p.px(x, y, step(R, q));
    }
    if (!messy && (plaid || dubbel)) { const c = plaid || line, y0 = l + hb - 11; kussen(p, 0, y0, w, 8, c, { r: 0, k: -0.2, stof: 1.4 }); p.rect(0, y0 + 2, w, 1, tone(c, 2.4)); p.rect(0, y0 + 5, w, 1, tone(c, 2.4)); p.rect(0, y0 + 8, w, 1, tone(duvet, -2.4)); } // plaid op het voeteneind
    // voeteneind
    plaat(p, 0, end, w, 6, frame, { k: 0, d: 1.4 }); p.rect(2, end + 2, w - 4, 2, tone(frame, -1.6)); p.rect(3, end + 3, w - 6, 1, tone(frame, 1)); p.rect(0, end + 6, 2, 1, tone(frame, -3)); p.rect(w - 2, end + 6, 2, 1, tone(frame, -3)); p.rect(2, end + 6, w - 4, 1, '#1c1218');
    if (messy) { const c = style === 'check' ? duvet : '#e8eeec', n2 = Math.round(w * 0.4); for (let x = 2; x < 2 + n2; x++) { const h = 6 + Math.round(Math.sin(x * 0.8)); for (let j = 0; j < h; j++) p.px(x, end - 1 + j, tone(c, x % 4 === 0 ? -1.6 : x % 4 === 1 ? 0.8 : 0)); p.px(x, end - 1 + h, tone(c, -3)); } } // en een punt hangt over de rand
  });
}
export function nightstand() { // nachtkastje met een lampje en een boek
  return makeSprite(11, 26, (p) => {
    plaat(p, 1, 13, 9, 3, '#4c4e5a', { k: 0.8 }); lade(p, 1, 16, 9, 5, '#353743', { k: 0.4, breed: 3 }); for (const x of [1, 8]) buis(p, x, 21, 2, 5, '#3a3c48');
    p.ellipse(5, 13, 2, 1, tone(MESSING, -1)); buis(p, 5, 7, 1, 6, MESSING); vlak(p, 0, 0, 11, 7, (i, j) => { const w = 2.6 + j * 0.42; return Math.abs(i - 5) > w ? null : tone('#3f6452', 2 - (i - 5) * 0.35 - j * 0.1); }); p.rect(1, 7, 9, 1, '#fff2b4'); p.rect(3, 1, 1, 5, '#a8c8a8'); p.rect(7, 12, 4, 1, '#c85048'); p.rect(7, 13, 4, 1, '#f4ecdc');
  });
}
export function fireplace(hM) { // witte schouw tegen de zijmuur: marmeren blad met spiegel, kandelaars en klokje
  const h = M(hM); return makeSprite(14, h + 16, (p) => {
    steen(p, 0, 0, 14, h + 4, '#efeade', { seed: 9, ader: 0.9 }); p.rect(12, 0, 1, h + 4, '#fffdf6'); p.rect(13, 0, 1, h + 4, '#b8ae9c'); p.rect(0, h + 4, 14, 1, '#968a7c');
    plaat(p, 0, h + 5, 14, 11, '#e6dfd0', { d: 1 }); p.rect(2, h + 6, 10, 10, '#b8ae9c'); p.rect(3, h + 7, 8, 9, '#17141c'); vlak(p, 3, h + 7, 8, 5, (i, j) => (((i + (j >> 1) * 2) % 4 === 0 || j % 2) ? '#2c2028' : '#3c2c30')); hout(p, 4, h + 13, 6, 2, '#6c4430', { plank: 2 }); p.px(5, h + 12, '#e87830'); p.px(8, h + 13, '#f8b048'); p.px(7, h + 12, '#c84820');
    p.ellipse(5, h / 2, 4, 9, tone(MESSING, -0.6)); p.ellipse(5, h / 2, 3, 8, tone(MESSING, 1.8)); vlak(p, 2, h / 2 - 7, 7, 15, (i, j) => { const u = (i - 3) / 3, v = (j - 7) / 7.4; return u * u + v * v > 1 ? null : (i + j) % 8 < 2 ? '#e8f4f4' : '#a4bcc0'; });
    for (const y of [3, h - 7]) { p.ellipse(9, y + 6, 1, 1, tone(MESSING, -1)); p.rect(9, y + 3, 1, 3, tone(MESSING, 1)); p.rect(9, y, 1, 3, '#f8f0dc'); p.px(9, y - 1, '#ffb848'); } p.rect(8, h / 2 + 4, 3, 5, '#2c7c7c'); p.rect(9, h / 2 + 5, 2, 2, '#f8f4e4');
  });
}
export function velvetChair(c = '#225848') { return makeSprite(15, 22, (p) => { for (const x of [1, 13]) buis(p, x, 12, 1, 9, MESSING); for (const x of [4, 10]) p.rect(x, 16, 1, 4, tone(MESSING, -2)); kussen(p, 1, 0, 13, 11, c, { r: 4, k: 0.4 }); for (const x of [4, 7, 10]) { p.rect(x, 2, 1, 7, tone(c, -1.2)); p.rect(x + 1, 2, 1, 5, tone(c, 1.2)); } kussen(p, 0, 10, 15, 7, c, { r: 3, k: 1 }); p.rect(2, 10, 11, 1, tone(c, -2.4)); p.rect(2, 16, 11, 1, tone(c, -2.4)); }); }
export function chalkCabinet() { // krijtbord op een wit kastje
  return makeSprite(13, 37, (p) => {
    hout(p, 0, 0, 13, 20, '#9c6c44', { v: true, plank: 60, k: 0.4 }); vlak(p, 1, 1, 11, 18, (i, j) => (j === 0 || i === 0 ? '#14161c' : hash(i, j, 5) > 0.82 ? '#3c4448' : '#2a3034')); p.rect(3, 3, 5, 1, '#e8ece8'); p.rect(3, 6, 7, 1, '#a8b0ac'); p.rect(3, 8, 5, 1, '#a8b0ac'); p.rect(3, 10, 6, 1, '#a8b0ac'); p.px(5, 13, '#f4a0b0'); p.px(7, 13, '#f4a0b0'); p.rect(4, 14, 5, 1, '#f4a0b0'); p.rect(5, 15, 3, 1, '#f4a0b0'); p.px(6, 16, '#f4a0b0');
    plaat(p, 0, 20, 13, 3, CREME, { k: 1 }); plaat(p, 0, 23, 13, 13, CREME, { d: 1 }); deurtje(p, 1, 23, 11, 12, CREME, { k: 0.3 }); p.rect(0, 36, 2, 1, tone(CREME, -2)); p.rect(11, 36, 2, 1, tone(CREME, -2)); p.rect(2, 36, 9, 1, '#1c1218'); p.rect(2, 17, 3, 3, '#e8b848'); p.px(2, 17, '#fff0b0');
  });
}

// ---------- zolder ----------
export function stairWell(wM, hM) { const w = M(wM), h = M(hM); return makeSprite(w, h, (p) => { vlak(p, 0, 0, w, h, (i, j) => tone('#4c3c3c', -1.4 - (j / h) * 1.6 - (j % 5 === 4 ? 0.8 : 0))); const n = 7, sw = M(0.8), X = w - sw - 2; for (let i = 0; i < n; i++) { const y = Math.round((i * h) / n), q = Math.ceil(h / n), k = 0.4 - i * 0.6; p.rect(X, y, sw, q, tone('#d8d0c0', k)); p.rect(X, y, sw, 1, tone('#fffaf0', k + 0.6)); p.rect(X + 3, y, sw - 6, q, tone('#9c3c44', k)); p.rect(X + 3, y, sw - 6, 1, tone('#b84c50', k + 1)); } p.rect(X - 1, 0, 1, h, '#241a20'); p.rect(0, 0, w, 2, tone('#a06840', 0.6)); p.rect(0, 2, w, 1, '#1c1218'); }, { outline: false }); }
export function railingSide(hM) { const h = M(hM); return makeSprite(4, h + 14, (p) => { hout(p, 0, 0, 4, h, '#a8683c', { v: true, plank: 60, k: 0.6 }); p.rect(0, 0, 1, h, tone('#a8683c', 2.8)); plaat(p, 0, h, 4, 14, '#ece6d8', { k: 0.2 }); p.rect(1, h + 3, 2, 8, '#c8beac'); bol(p, 2, 1, 2, 2, '#a8683c'); }); }
export function snackWall() { // gele snackautomaat met verlichte luikjes
  return makeSprite(13, 44, (p) => {
    kussen(p, 0, 0, 13, 44, '#2c2830', { r: 2, stof: 0 }); plaat(p, 1, 1, 11, 41, '#ecb420', { k: 0.4, d: 1.4 }); plaat(p, 1, 1, 11, 6, '#d0302c', { d: 0.8 }); for (const x of [2, 4, 6, 8, 10]) p.rect(x, 3, 1, 2, '#fff4d8'); p.rect(2, 6, 9, 1, '#ffe89c');
    for (let y = 8, i = 0; y < 34; y += 7, i++) { p.rect(1, y, 8, 6, '#b8c0c8'); p.rect(1, y, 8, 1, '#f0f4f8'); p.rect(2, y + 1, 6, 4, '#fff0b8'); p.rect(2, y + 4, 6, 1, '#d8a860'); const c = ['#b8642c', '#d8903c', '#a85428', '#e0a848'][i]; p.rect(3, y + 2, 4, 2, c); p.rect(3, y + 2, 4, 1, tone(c, 1.8)); p.px(2, y + 1, '#ffffff'); p.rect(10, y + 1, 1, 3, '#7c5410'); p.px(10, y + 1, '#fff8d0'); }
    p.rect(2, 36, 7, 5, '#6c4c14'); p.rect(3, 37, 5, 3, '#241c1c'); p.rect(10, 37, 1, 2, '#5cf078');
  });
}
export function lowShelf(wM) { // lage platenkast met de radio en twee luidsprekers
  const w = M(wM); return makeSprite(w, 24, (p) => {
    p.ctx.translate(0, 3); plaat(p, 0, 6, w, 4, CREME, { k: 1 }); plaat(p, 0, 10, w, 11, CREME, { d: 1 }); for (let x = 1; x < w - 6; x += 13) { p.rect(x, 11, 12, 8, '#5c4c50'); p.rect(x, 11, 12, 1, '#382c38'); books(p, x, 12, 12, 7, 30 + x); } p.rect(0, 20, w, 1, tone(CREME, -3));
    for (const x of [1, w - 8]) { hout(p, x, -2, 7, 10, '#8a5434', { v: true, plank: 60 }); p.rect(x + 1, -1, 5, 8, '#22242e'); bol(p, x + 3.5, 4.5, 2.2, 2.2, '#5c6070'); p.px(x + 3, 0, '#8c94a4'); p.px(x + 4, 1, '#8c94a4'); }
    plaat(p, w / 2 - 5, 0, 10, 8, '#3c8c94', { k: 0.4 }); p.rect(w / 2 - 4, 2, 5, 3, '#fff0a8'); p.rect(w / 2 - 2, 2, 1, 3, '#e05040'); bol(p, w / 2 + 3, 3.5, 1.4, 1.4, MESSING); for (let x = -4; x < 4; x += 2) p.px(w / 2 + x, 6, '#1c545c'); p.line(w / 2 + 3, -1, w / 2 + 5, -3, '#b8c0cc');
  });
}
export function rower() { // roeitrainer
  return makeSprite(44, 24, (p) => {
    p.rect(4, 21, 12, 2, '#2c2e38'); p.rect(4, 21, 12, 1, '#5c6070'); p.rect(37, 19, 4, 4, '#2c2e38'); p.rect(36, 22, 6, 1, '#5c6070'); buis(p, 12, 16, 31, 4, '#7c8494', { liggend: true }); p.rect(13, 17, 29, 1, '#e0e6ee');
    bol(p, 9.5, 13.5, 9, 9, '#343744'); p.ellipse(9, 13, 6, 6, '#20222c'); for (let a = 0; a < 8; a++) p.line(9 + Math.cos(a * 0.785) * 2, 13 + Math.sin(a * 0.785) * 2, 9 + Math.cos(a * 0.785 + 0.3) * 6, 13 + Math.sin(a * 0.785 + 0.3) * 6, '#6c7484'); bol(p, 9.5, 13.5, 2.5, 2.5, '#d8583c');
    p.line(14, 8, 18, 1, '#3c3f4c'); p.line(15, 8, 19, 1, '#8c94a4'); plaat(p, 15, 0, 9, 6, '#30323e'); p.rect(16, 1, 7, 4, '#a8d8b8'); p.rect(17, 2, 3, 1, '#2c5c48'); p.rect(17, 3, 5, 1, '#5c9478'); hout(p, 18, 12, 2, 7, '#c08850', { v: true, plank: 60 }); p.line(16, 13, 19, 13, '#b8b0a0');
    p.rect(21, 13, 3, 4, '#2c2e38'); p.rect(21, 13, 3, 1, '#d8583c'); kussen(p, 28, 10, 11, 5, '#2e303c', { r: 2, k: 0.6 }); p.rect(30, 15, 7, 1, '#8c94a4');
  });
}
export function chairBed() { return makeSprite(24, 31, (p) => { const c = '#ece6da'; kussen(p, 1, 0, 22, 16, c, { r: 3, k: 0.1 }); p.rect(12, 2, 1, 11, tone(c, -1.2)); for (const x of [2, 20]) p.rect(x, 28, 2, 3, '#7c5038'); plaat(p, 0, 21, 24, 8, c, { k: -1, d: 1.2 }); for (let x = 4; x < 24; x += 5) { p.rect(x, 22, 1, 6, tone(c, -2.4)); p.rect(x + 1, 22, 1, 6, tone(c, 0)); } kussen(p, 0, 13, 24, 10, c, { r: 2, k: 0.7 }); p.rect(2, 13, 20, 1, tone(c, -1.8)); kussen(p, 5, 5, 13, 10, '#28705c', { r: 2, k: 0.2 }); for (const [x, y] of [[8, 8], [12, 10], [15, 7], [9, 12]]) { p.px(x, y, '#8cd0ac'); p.px(x + 1, y - 1, '#8cd0ac'); p.px(x + 1, y, '#4c9c80'); } vlak(p, 15, 16, 9, 10, (i, j) => (j > 8 && i % 2 ? null : tone('#d8745c', (i + j) % 3 === 0 ? 1.6 : j % 4 === 0 ? -1.2 : 0))); }); }
export function cubes(kind) { // open vakkenkast: grijs met oranje mappen, of wit met blauwe bakken en een wereldbol
  return makeSprite(29, 30, (p) => {
    p.ctx.translate(0, 3); const kid = kind === 'kid', f = kid ? '#f0ebe0' : '#a09a94'; plaat(p, 0, 4, 29, 4, f, { k: 1.2 }); plaat(p, 0, 8, 29, 19, f, { d: 1 });
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { const x = 1 + i * 9, y = 9 + j * 9; p.rect(x + 0, y, 9, 8, tone(f, -4)); p.rect(x, y, 9, 1, tone(f, -5)); p.rect(x + 8, y, 1, 8, tone(f, 1)); p.rect(x, y + 8, 9, 1, tone(f, 1.6));
      if (kid) { if (j || i === 2) { const c = ['#5878a8', '#d87c5c', '#58987c'][i]; plaat(p, x, y + 2, 8, 6, c, { k: 0.3 }); p.rect(x + 3, y + 4, 2, 1, '#241c28'); if (j) p.rect(x + 1, y + 1, 5, 1, ['#f0c040', '#8cc8e8', '#f08ca8'][i]); } else books(p, x, y + 1, 8, 7, 80 + i); }
      else if ((i + j) % 2 === 0) for (const q of [0, 3]) { plaat(p, x + 1 + q, y + 1, 3, 7, '#dc8c34'); p.rect(x + 2 + q, y + 3, 1, 2, '#fff4d8'); } else if (i === 1) { buis(p, x + 2, y + 3, 4, 5, '#7cb0b0'); } else { p.rect(x + 1, y + 5, 6, 3, '#e8e0d0'); p.rect(x + 1, y + 6, 6, 1, '#a89c90'); } }
    if (kid) { p.rect(4, 3, 4, 2, '#8c5c34'); bol(p, 6, 0.5, 3.4, 3.4, '#4c9cc8'); p.rect(4, -1, 2, 2, '#78b858'); p.rect(7, 1, 2, 1, '#78b858'); p.rect(18, 1, 5, 4, '#f0c040'); p.rect(18, 1, 5, 1, '#fff0a0'); p.rect(19, -2, 4, 3, '#e06050'); p.rect(19, -2, 4, 1, '#f8a898'); } else { buis(p, 5, 3, 5, 3, '#c87850'); leaves(p, [[7, 1, 5, 3]], RAMP.fern, 5); p.rect(20, 0, 6, 5, '#d8b050'); p.rect(21, -1, 4, 1, '#fff0a8'); p.rect(22, 5, 2, 1, '#8c5c24'); }
  });
}
export function bedstee(wM, dM) { // bedstee met openslaande deurtjes, een kussen en een gewatteerde deken
  const w = M(wM), h = M(dM) + 20; return makeSprite(w, h, (p) => {
    plaat(p, 0, 0, w, h, CREME, { d: 0.8 }); hout(p, 0, 0, w, 3, '#a8683c', { plank: 60, k: 0.4 }); for (let x = 4; x < w; x += 5) p.rect(x, 3, 1, 6, tone(CREME, -1.6)); p.rect(0, 9, w, 1, tone(CREME, -2.4));
    p.rect(3, 10, w - 6, h - 14, '#3c2c34'); vlak(p, 4, 10, w - 8, 9, (i, j) => (i % 3 === 2 ? '#4c3838' : '#644a44')); p.rect(4, 10, w - 8, 2, '#2c1c28'); p.rect(w / 2 - 1, 12, 2, 3, '#ffe89c'); p.rect(w / 2 - 1, 11, 2, 1, tone(MESSING, 0));
    kussen(p, 4, 17, w - 8, 6, '#f4efe4', { r: 2 }); vlak(p, 4, 22, w - 8, h - 31, (i, j) => tone('#3a7c8c', j === 0 ? 2.4 : (i % 4 === 0 || j % 4 === 0 ? -1.6 : i % 4 === 1 || j % 4 === 1 ? 1 : 0))); p.rect(4, 22, w - 8, 1, '#f4efe4'); plaat(p, 3, h - 9, w - 6, 5, CREME, { k: 0.2 });
    for (const x of [0, w - 4]) { plaat(p, x, 9, 4, h - 10, CREME, { k: 0.8 }); p.rect(x + 1, 12, 2, 12, tone(CREME, -1)); p.rect(x + 1, 27, 2, h - 34, tone(CREME, -1)); p.px(x ? x : 3, 25, MESSING); p.rect(x ? w - 1 : 0, 13, 1, 2, '#3a3a44'); p.rect(x ? w - 1 : 0, h - 8, 1, 2, '#3a3a44'); }
  });
}
export function kidDesk() { // bureautje met een tekening op een ezel, potloden en een schrift
  return makeSprite(26, 34, (p) => {
    for (const x of [1, 23]) buis(p, x, 22, 2, 12, '#c8a478'); plaat(p, 0, 12, 26, 9, '#f0e6d2', { k: 0.8, d: 0.6 }); p.rect(0, 20, 26, 1, '#fffaf0'); plaat(p, 0, 21, 26, 4, '#dcc8a4', { d: 1 }); lade(p, 3, 21, 9, 4, '#7cbcb4', { k: 0.4, metaal: '#f8f4e8' }); lade(p, 14, 21, 9, 4, '#e8a488', { k: 0.4, metaal: '#f8f4e8' });
    hout(p, 2, 1, 12, 13, '#c89058', { v: true, plank: 60 }); p.rect(3, 2, 10, 11, '#a8dcec'); p.rect(3, 9, 10, 4, '#7cc060'); p.rect(4, 6, 4, 4, '#e8705c'); p.poly([[3, 6], [6, 3], [9, 6]], '#a84838'); p.rect(5, 8, 2, 2, '#5c3424'); p.rect(10, 3, 2, 2, '#ffd848'); p.rect(10, 8, 1, 3, '#8c5c34'); p.rect(9, 6, 3, 2, '#48a048');
    buis(p, 21, 11, 4, 5, '#e87c98'); for (const [x, c] of [[21, '#f0b830'], [22, '#4888d0'], [23, '#48a858'], [24, '#e05040']]) { p.rect(x, 8 + (x % 2), 1, 3, c); } p.rect(14, 15, 6, 4, '#fffdf4'); p.rect(17, 15, 1, 4, '#c8c0b4'); p.rect(15, 16, 1, 1, '#5890d0'); p.rect(18, 17, 1, 1, '#e87050'); p.line(12, 17, 14, 19, '#f0b830');
  });
}
export { M };
