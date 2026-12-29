// De bomen om de tuin heen, bij de buren en langs de weg. Elke soort heeft zijn eigen vorm, bast en takken, en een eigen tekening
// per seizoen: bloesem of jong blad in de lente, vruchten in de zomer, herfstkleur, en kale takken met sneeuw in de winter.
// boom('eik', 3) geeft de zomerboom; .seizoen(nr) geeft dezelfde boom in een ander seizoen (0 lente, 1 zomer, 2 herfst, 3 winter).
import { makeSprite, rng, shade } from './pix.js';
import { leaves } from './art.js';

export const WIT = ['#6c6c84', '#9c9cb0', '#c8c6d2', '#e6e2e6', '#f6f2f0', '#ffffff'];
const GROEN = ['#143a2c', '#1f5432', '#336f33', '#50913a', '#7fb646', '#bcdc66'], JONG = ['#3c6a2c', '#5c9434', '#86bc40', '#b0d850', '#d6ee6c', '#f6fcac'];
const ROZE = ['#6e2c50', '#a04a74', '#d0749c', '#eea0be', '#fbc8d8', '#fff0f2'];
const ORANJE = ['#5a2418', '#8c3a1c', '#bc5c22', '#de842e', '#f2ac48', '#fcd680'], ROOD = ['#4c1620', '#7a2224', '#aa3428', '#d05230', '#ea7c44', '#f8b474'], GEEL = ['#5c4418', '#8c6a1e', '#bc9428', '#e0ba38', '#f4d85c', '#fdf0a0'], BRUIN = ['#40261a', '#643a20', '#8c5628', '#b07636', '#cc9a50', '#e4c07c'];
const LILA = ['#7a4a78', '#b07aa4', '#dca4c4', '#f2c8dc', '#fce4ec', '#ffffff'];
const RIJP = ['#7088a4', '#94acc4', '#b6cade', '#d4e2f0', '#ecf4fc', '#ffffff'];
const SNEEUW = '#f6faff', SNEEUW2 = '#c4d4ea';

// Elke soort: maat (w, h), stam [dikte, hoogte tot de eerste takken], bast, bollen blad [x, y, rx, ry] rond het midden (y = hoogte boven de grond),
// en de kleuren per seizoen. achter = hoeveel bollen achter de takken zitten, zodat je hier en daar hout tussen het blad ziet.
const SOORT = {
  eik: { w: 88, h: 88, stam: [10, 28], bast: '#7a604a', knoest: 1, achter: 4, blad: [['#4a6a2a', '#6c8c30', '#98b03c', '#c0cc4c', '#e0e06c', '#f8f4a8'], ['#123828', '#1b4e2c', '#2c6830', '#478434', '#74a23e', '#aac654'], ORANJE],
    bollen: [[-26, 44, 14, 11], [26, 46, 14, 11], [0, 58, 26, 18], [-14, 36, 12, 8], [-30, 54, 12, 10], [30, 57, 12, 10], [-19, 66, 17, 13], [18, 67, 18, 13], [0, 76, 16, 10], [16, 40, 14, 9], [-4, 46, 15, 10]], vrucht: { 2: ['#c89048', 9] } },
  linde: { w: 70, h: 90, stam: [8, 26], bast: '#77675a', achter: 3, blad: [JONG, ['#173f2c', '#245830', '#387634', '#58963a', '#88b846', '#bcd864'], GEEL],
    bollen: [[-17, 40, 13, 10], [17, 40, 13, 10], [0, 50, 22, 15], [-21, 53, 12, 11], [21, 54, 12, 11], [-13, 66, 15, 12], [13, 67, 15, 12], [0, 78, 13, 10], [0, 38, 13, 8]] },
  kastanje: { w: 80, h: 88, stam: [9, 24], bast: '#6c5648', achter: 2, blad: [JONG, ['#12382c', '#1c5230', '#2c6c34', '#46883a', '#70a844', '#aacc60'], BRUIN],
    bollen: [[-22, 36, 14, 10], [22, 37, 14, 10], [4, 40, 14, 9], [-26, 50, 11, 10], [26, 51, 11, 10], [0, 55, 25, 15], [-15, 65, 15, 12], [15, 66, 15, 12], [0, 76, 14, 10]], kaars: 1 },
  berk: { w: 56, h: 94, stam: [5, 40], bast: '#e6e2da', berk: 1, achter: 3, dicht: 0.8, blad: [JONG, ['#224e30', '#366a36', '#528640', '#76a448', '#a2c458', '#d0e080'], GEEL], hang: 1,
    bollen: [[-14, 42, 9, 9], [14, 44, 9, 9], [0, 54, 13, 10], [-12, 58, 11, 10], [13, 60, 10, 10], [-6, 70, 12, 10], [8, 73, 10, 9], [0, 83, 8, 8], [2, 44, 8, 6]] },
  kers: { w: 74, h: 68, stam: [8, 18], bast: '#74483c', achter: 3, blad: [ROZE, GROEN, ROOD], bloesem: 1, vrucht: { 1: ['#d42838', 20, 1] },
    bollen: [[-22, 30, 13, 9], [22, 31, 13, 9], [0, 36, 20, 12], [-26, 41, 10, 8], [26, 43, 10, 8], [-13, 49, 15, 11], [14, 50, 15, 11], [0, 57, 13, 8], [4, 27, 11, 7]] },
  appel: { w: 74, h: 60, stam: [8, 15], bast: '#80684e', knoest: 1, achter: 3, blad: [WIT, ['#1c4428', '#2e6230', '#4a8036', '#6ea03e', '#9cc04c', '#d0dc74'], GEEL], bloesem: 1, vrucht: { 1: ['#e04030', 13], 2: ['#e04030', 8] },
    bollen: [[-21, 26, 12, 8], [20, 27, 12, 9], [-2, 32, 19, 11], [-23, 36, 9, 8], [23, 38, 9, 8], [-11, 43, 14, 10], [12, 44, 14, 10], [0, 50, 11, 7], [-5, 29, 9, 6]] },
  magnolia: { w: 74, h: 68, stam: [7, 17], bast: '#8a7c74', achter: 2, blad: [LILA, ['#16402e', '#225a32', '#367836', '#54963c', '#84b448', '#b8d464'], GEEL], bloesem: 1, kelk: 1,
    bollen: [[-20, 30, 12, 9], [21, 29, 13, 9], [-25, 41, 10, 9], [25, 42, 10, 9], [0, 36, 18, 11], [-13, 50, 14, 11], [14, 51, 14, 10], [1, 58, 12, 8]] },
  beuk: { w: 86, h: 88, stam: [10, 22], bast: '#8c8884', achter: 2, blad: [['#6a2a40', '#983f56', '#c46070', '#e48a90', '#f6b6b0', '#fee0d4'], ['#2c1428', '#4a1e36', '#6c2c40', '#90444c', '#b4685c', '#d89c80'], ORANJE],
    bollen: [[-25, 34, 13, 10], [25, 35, 13, 10], [-5, 38, 14, 9], [-29, 48, 10, 10], [29, 49, 10, 10], [0, 53, 27, 16], [-17, 64, 16, 12], [17, 65, 16, 12], [0, 76, 15, 10]] },
  esdoorn: { w: 78, h: 80, stam: [8, 24], bast: '#7e6a58', achter: 2, blad: [JONG, ['#123e30', '#1d5636', '#30723a', '#4c903e', '#78b048', '#aed060'], ROOD],
    bollen: [[-19, 34, 12, 9], [20, 36, 13, 10], [2, 46, 18, 13], [-24, 47, 11, 10], [24, 50, 11, 11], [-12, 59, 14, 12], [12, 62, 14, 11], [-1, 70, 11, 8], [0, 35, 12, 7]] },
};
SOORT.plataan = { ...SOORT.linde, bast: '#a89c80', vlek: 1, blad: [JONG, ['#224424', '#365f2a', '#527c32', '#749a3a', '#a0b84a', '#ccd66c'], ORANJE] };

// tak die naar het eind dunner wordt, met licht van links; bocht = hoe ver hij doorbuigt
const r3 = (a, b) => { const q = Math.sin(a * 12.99 + b * 78.2) * 43758.5; return q - Math.floor(q); };
function tak(p, x0, y0, x1, y1, w0, w1, bast, bocht = 0, wit = 0) {
  const n = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0))), mx = (x0 + x1) / 2 + bocht * 0.2, my = (y0 + y1) / 2 + bocht, steil = Math.abs(y1 - y0) >= Math.abs(x1 - x0) * 0.8;
  for (let i = 0; i <= n; i++) {
    const t = i / n, u = 1 - t, x = u * u * x0 + 2 * u * t * mx + t * t * x1, y = u * u * y0 + 2 * u * t * my + t * t * y1, w = Math.max(1, Math.round(w0 + (w1 - w0) * t));
    for (let j = 0; j < w; j++) { const s = w < 2 ? -0.2 : j === 0 ? 0.18 : j < w * 0.6 ? -0.05 : -0.38; if (steil) p.px(x - w / 2 + j, y, shade(bast, s)); else p.px(x, y - w / 2 + j, shade(bast, s)); }
    if (wit && r3(x0 + i, y1) < 0.35) continue;
    if (wit && !steil) { p.px(x, y - w / 2 - 1, SNEEUW); if (w > 1) p.px(x, y - w / 2, SNEEUW2); } else if (wit && i % 3) p.px(x - w / 2, y, SNEEUW2);
  }
}
function stam(p, cx, by, o, r, wit) {
  const [w, h] = o.stam, b = o.bast, d = Math.max(3, w * 0.6);
  for (const k of [-1, 1]) for (let i = 0; i <= d; i++) { const t = i / d, y = by - Math.round((1 - t) ** 2 * d * 0.8); p.rect(cx + k * (w / 2 + i) - 1, y, 2, by - y + 1, shade(b, k < 0 ? -0.02 : -0.42)); } // wortels
  for (let y = 0; y <= h + 6; y++) {
    const k = y / h, tw = Math.max(2, Math.round(w * (1.12 - k * 0.34) + (y < 4 ? (4 - y) * 0.8 : 0))), dx = Math.round(Math.sin(y * 0.13 + o.zaad) * (o.knoest ? 1.8 : 0.7) * Math.min(1, k * 2)), x = Math.round(cx - tw / 2) + dx;
    for (let i = 0; i < tw; i++) {
      const u = (i + 0.5) / tw; let s = u < 0.16 ? 0.08 : u < 0.5 ? 0.16 : u < 0.76 ? -0.14 : -0.42;
      if (!o.berk) { if ((i * 3 + Math.floor(Math.sin(y * 0.28 + i * 1.7) * 1.6) + 40) % 5 === 0) s -= 0.2; if (r() < 0.05) s += 0.12; } // groeven in de bast
      p.px(x + i, by - y, shade(b, s));
    }
    if (o.berk && r() < 0.34) { const l = 1 + Math.floor(r() * (tw - 1)); p.rect(r() < 0.5 ? x : x + tw - l, by - y, l, 1, '#3a3438'); }
    if (o.vlek && r() < 0.4) p.rect(x + 1 + r() * (tw - 3), by - y, 2, 2, r() < 0.5 ? '#d8d0a8' : '#7c7458');
    if (wit && y > 2) p.px(x, by - y, r() < 0.7 ? SNEEUW2 : SNEEUW);
  }
  if (wit) for (const k of [-1, 1]) p.rect(cx + k * (w / 2 + 2) - 2, by, 4, 1, SNEEUW);
}
const punten = (o, r, n, k = 0.85) => Array.from({ length: n }, () => { const b = o.b[Math.floor(r() * o.b.length)], a = r() * 6.283, d = Math.sqrt(r()) * k; return [Math.round(b[0] + Math.cos(a) * d * b[2]), Math.round(b[1] + Math.sin(a) * d * b[3])]; });

function loofboom(naam, zaad, nr) {
  const o = { ...SOORT[naam], zaad }, r0 = rng(zaad * 97 + 5), { w, h } = o, cx = w / 2, by = h - 2, spiegel = zaad % 2 ? 1 : -1;
  o.b = o.bollen.map(([x, y, a, b]) => [cx + (x + (r0() - 0.5) * 4) * spiegel, by - y + (r0() - 0.5) * 3, a * (0.94 + r0() * 0.12), b * (0.94 + r0() * 0.12)]);
  const jong = nr === 0 && !o.bloesem; if (jong) o.b = o.b.map(([x, y, a, b], i) => [x, y, a * (i < o.achter ? 0.7 : 0.84), b * (i < o.achter ? 0.7 : 0.8)]);
  const beeld = makeSprite(w, h, (p) => {
    const r = rng(zaad * 31 + 7), wit = nr === 3, donker = shade(o.bast, o.berk ? -0.55 : -0.42);
    if (wit) p.ctx.drawImage(makeSprite(w, h, (q) => stam(q, cx, by, o, rng(zaad * 31 + 7), true)), -1, -1);
    const top = by - o.stam[1], [sw] = o.stam, voor = o.b.slice(o.achter), ramp = o.blad[nr], hoog = [...o.b].sort((m, n) => n[1] - m[1]);
    if (!wit) leaves(p, o.b.slice(0, o.achter), ramp, zaad + 40, { light: -1.1, density: 0.8 });
    if (!wit) stam(p, cx, by, o, r, false);
    for (const [i, b] of hoog.entries()) { if (!wit && !jong && (Math.abs(b[0] - cx) < 6 || b[1] < top - 26)) continue; const laag = b[1] > top - 8, x0 = cx + Math.sign(b[0] - cx) * sw * 0.2, y0 = laag ? top + 7 : top + 1; tak(p, x0, y0, b[0], b[1] + (wit ? -b[3] * 0.2 : 2), Math.max(2, sw * (i < 3 ? 0.42 : 0.5)), 1, o.bast, -3, wit); }
    if (wit) { // kale kroon: twijgen die uitwaaieren, met sneeuw erop en hier en daar rijp
      const T = []; for (const b of o.b) for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * 0.5 + (r() - 0.5) * 0.3, l = 0.75 + r() * 0.35; T.push([b, b[0] + Math.cos(a) * b[2] * l, b[1] + Math.sin(a) * b[3] * l, a]); }
      for (const [b, x, y, a] of T) { p.line(b[0], b[1], x, y, donker); for (const d of [-0.6, 0.6]) { const q = 0.55, mx = b[0] + (x - b[0]) * q, my = b[1] + (y - b[1]) * q; p.line(mx, my, mx + Math.cos(a + d) * 5, my + Math.sin(a + d) * 5, donker); } }
      for (const [, x, y] of T) if (r() < 0.7) { p.rect(x - 1, y - 1, 2 + r() * 2, 1, SNEEUW); p.px(x, y, RIJP[2]); }
      for (const [x, y] of punten(o, r, 70)) { p.rect(x, y, 2, 1, RIJP[3]); p.px(x, y + 1, RIJP[1]); }
      return;
    }
    leaves(p, voor, ramp, zaad, { density: (o.dicht || 1) * (jong ? 0.85 : 1.02), light: jong ? 0.25 : 0 });
    if (o.hang) for (const b of o.b) for (let i = 0; i < 6; i++) { const x = b[0] - b[2] + r() * b[2] * 2, y = b[1] + b[3] * 0.5, l = 5 + r() * 9; for (let j = 0; j < l; j++) if (r() < 0.8) p.px(x + (j % 3 === 0 ? 1 : 0), y + j, ramp[2 + Math.floor(r() * 3)]); } // slierten van de berk
    if (nr === 0 && o.bloesem) for (const [x, y] of punten(o, r, 30)) { p.rect(x, y, 2, 2, r() < 0.5 ? JONG[2] : JONG[4]); p.px(x + 1, y + 1, JONG[1]); } // eerste blaadjes tussen de bloesem
    if (nr === 0 && o.kelk) for (const [x, y] of punten(o, r, 34)) { p.rect(x, y - 2, 1, 1, '#ffffff'); p.rect(x - 1, y - 1, 3, 2, '#fff4f8'); p.rect(x - 1, y + 1, 3, 1, '#e08cb4'); p.px(x, y + 2, '#a85888'); } // kelken van de magnolia
    if (nr === 0 && o.kaars) for (const [x, y] of punten(o, r, 24, 0.8)) { p.rect(x, y - 3, 1, 1, '#ffffff'); p.rect(x - 1, y - 2, 3, 2, '#fbf2ea'); p.rect(x - 1, y, 3, 2, '#f2d2d0'); p.px(x + 1, y + 1, '#c88c94'); p.rect(x - 1, y + 2, 3, 1, JONG[1]); } // kaarsen van de kastanje
    if (nr === 2) for (const [x, y] of punten(o, r, 10)) p.rect(x, y, 2, 1, GROEN[3]); // het laatste groen
    const v = o.vrucht && o.vrucht[nr]; if (v) for (const [x, y] of punten(o, r, v[1], 0.8)) { const c = v[0]; if (v[2]) { p.px(x, y - 2, '#4a5a28'); p.px(x + 2, y - 2, '#4a5a28'); p.rect(x - 1, y - 1, 2, 2, c); p.rect(x + 2, y - 1, 2, 2, c); p.px(x - 1, y - 1, '#ff9890'); p.px(x + 2, y - 1, '#ff9890'); } else { p.px(x, y - 2, '#4a3420'); p.rect(x - 1, y - 1, 3, 3, c); p.px(x - 1, y - 1, '#ffb088'); p.rect(x, y + 1, 2, 1, shade(c, -0.35)); } }
  }, { outline: nr !== 3 });
  if ((nr === 0 && o.bloesem) || nr === 2) { // bloemblaadjes of herfstblad rond de voet
    const g = beeld.getContext('2d'), r = rng(zaad * 7 + 2), R = o.blad[nr]; for (let i = 0; i < 46; i++) { const a = (r() + r() - 1) * w * 0.46, y = beeld.height - 1 - Math.floor(r() * 7 * (1 - Math.abs(a) / w)); g.fillStyle = R[2 + Math.floor(r() * 4)]; g.fillRect(Math.round(beeld.width / 2 + a), y, r() < 0.4 ? 2 : 1, 1); }
  }
  return beeld;
}

// treurwilg: lange slierten die bijna tot de grond hangen
function wilg(zaad, nr) {
  const w = 84, h = 82, R = [['#5c7a2c', '#86a034', '#b0c040', '#d2d650', '#ecec78', '#fcfab4'], ['#1c4430', '#2e5e36', '#46783c', '#669444', '#8eb252', '#bed278'], GEEL, ['#5a5444', '#7a6e54', '#9a8c68', '#b8ac88', '#dce6f2', '#ffffff']][nr], cx = w / 2, by = h - 2;
  return makeSprite(w, h, (p) => {
    const r = rng(zaad * 13 + 3), slier = (x, y, l, licht) => { const zw = (x - cx) / w, S = []; for (let j = 0; j < l; j++) S.push([x + zw * 11 * Math.sin((j / l) * 1.6), y + j]); S.forEach(([a, b], j) => { const t = j / l, k = Math.max(0, Math.min(5, Math.round(licht + 1.3 - t * 1.7 + (r() - 0.5) * 1.5))); p.px(a, b, R[k]); if (nr !== 3 ? r() < 0.62 : r() < 0.12) p.px(a + (j % 2 ? 1 : -1), b, R[Math.max(0, k - 1)]); }); };
    if (nr !== 3) { p.ellipse(cx, 34, 32, 24, R[0]); for (let i = 0; i < 90; i++) slier(cx - 34 + r() * 68, 30 + r() * 8, 20 + r() * 20, 0.9); }
    stam(p, cx, by, { stam: [10, 34], bast: '#786450', knoest: 1, zaad }, r, nr === 3);
    for (const [x, y] of [[-24, 24], [-12, 13], [2, 9], [14, 13], [25, 25]]) tak(p, cx, by - 36, cx + x, y, 5, 2, '#786450', -5, nr === 3);
    const rijen = nr === 3 ? 60 : 210; const S = []; for (let i = 0; i < rijen; i++) { const a = -1 + 2 * r(), y = 9 + a * a * 16 + r() * (24 - a * a * 8); S.push([cx + a * 35, y, (nr === 3 ? 20 : 15) + r() * 26 + Math.abs(a) * 6]); }
    S.sort((m, n) => m[1] - n[1]); for (const [x, y, l] of S) { if (Math.abs(x - cx) < 9 && y + l > 52 && nr !== 3) slier(x, y, 48 - y, 3.1 - (x - cx) / 40); else slier(x, y, Math.min(l, by - 5 - y), 3.1 - (x - cx) / 40); }
    if (nr !== 3) leaves(p, [[cx, 14, 20, 9], [cx - 17, 20, 13, 8], [cx + 17, 20, 13, 8]], R, zaad, { density: 0.8, light: 0.2 });
    else for (let i = 0; i < 34; i++) { const a = -1 + 2 * r(); p.rect(cx + a * 28, 8 + a * a * 15 + r() * 4, 3, 1, SNEEUW); }
  });
}
// knotwilg: dikke knoestige stam met een pruik van rechte twijgen
function knot(zaad, nr) {
  const w = 52, h = 60, cx = w / 2, by = h - 2, bast = '#80705c', R = [JONG, ['#34563c', '#4c7248', '#6c9254', '#94b266', '#bcd084', '#e4eeb4'], GEEL, null][nr];
  return makeSprite(w, h, (p) => {
    const r = rng(zaad * 17 + 9), T = [], kop = by - 25; for (let i = 0; i < 34; i++) { const a = -Math.PI / 2 + (r() + r() - 1) * 1.45, l = 19 + r() * 11; T.push([cx + (r() - 0.5) * 14, kop, cx + Math.cos(a) * l * 0.92, kop + Math.sin(a) * l]); }
    T.sort((m, n) => m[3] - n[3]); for (const [x0, y0, x1, y1] of T) p.line(x0, y0, x1, y1, nr === 3 ? (r() < 0.5 ? '#a06a3c' : '#c88c4c') : '#6a6a3c');
    if (R) { const B = T.map(([x0, y0, x1, y1]) => [(x0 + x1 * 2) / 3, (y0 + y1 * 2) / 3 + 1, 4.5, 6]); leaves(p, [[cx, kop - 12, 17, 12], ...B], R, zaad, { density: 0.95 }); }
    else for (const [, , x, y] of T) { p.rect(x - 1, y, 2, 1, SNEEUW); if (r() < 0.6) p.px(x, y + 4, RIJP[3]); }
    stam(p, cx, by, { stam: [13, 22], bast, knoest: 1, zaad }, r, nr === 3);
    for (const [x, y, a, b] of [[-7, 1, 5, 4], [7, 0, 5, 4], [0, -2, 7, 5], [-2, 4, 6, 4]]) { p.ellipse(cx + x, kop + y, a, b, shade(bast, -0.4)); p.ellipse(cx + x - 0.6, kop + y - 1, a - 1, b - 1, shade(bast, x > 4 ? -0.15 : 0.06)); p.rect(cx + x - 2, kop + y - 2, 3, 1, shade(bast, 0.28)); }
    p.ellipse(cx + 1, by - 12, 2, 4, '#3a2e28'); p.rect(cx - 1, by - 15, 1, 6, shade(bast, 0.25)); // holte
    if (nr === 3) for (const x of [-9, -3, 3]) p.rect(cx + x, kop - 5, 6, 2, SNEEUW);
  });
}
// spar: lagen takken die naar beneden hangen, van boven in het licht
function spar(zaad, nr, h = 76) {
  const w = 46, cx = w / 2, by = h - 2, R = ['#0e2e2c', '#154237', '#1f5a40', '#307448', '#4e9450', '#86ba66'];
  return makeSprite(w, h, (p) => {
    const r = rng(zaad * 23 + 1); p.rect(cx - 3, by - 9, 6, 10, '#5c4234'); p.rect(cx - 3, by - 9, 2, 10, '#84644c'); p.rect(cx + 1, by - 9, 2, 10, '#3a2822');
    const n = 7; for (let i = n - 1; i >= 0; i--) {
      const k = i / (n - 1), y = 6 + k * (h - 30), a = 4.5 + k * 16 + (r() - 0.5) * 2, d = 10 + k * 7;
      for (let x = -Math.ceil(a); x <= a; x++) { // elke laag: losse naaldpunten met een gekartelde onderrand
        const u = Math.abs(x) / a, y0 = y - 4 + u * u * d * 0.75, l = Math.max(2, d * (1.05 - u * 0.75) + (((x + 60) % 4) < 2 ? 2 : -1) + r() * 1.5);
        for (let j = 0; j < l; j++) { const t = j / l, q = Math.round(0.7 + t * 3.5 - (x / a) * 1.1 - (j > l - 2 ? 1.6 : 0) + (r() - 0.5) * 1.4); p.px(cx + x, y0 + j, R[Math.max(0, Math.min(5, q))]); }
        if (nr === 3 && r() < 0.8) { const q = y0 + l * 0.5; p.rect(cx + x, q, 1, 2 + r() * 2, x > a * 0.4 ? SNEEUW2 : SNEEUW); p.px(cx + x, q + 3 + r(), SNEEUW2); }
      }
    }
    p.rect(cx - 1, 0, 2, 5, R[3]); p.rect(cx - 1, 0, 1, 4, nr === 3 ? SNEEUW : R[5]);
    if (nr !== 3) for (let i = 0; i < 7; i++) { const k = 0.25 + r() * 0.65, x = cx + (r() - 0.5) * 26 * k, y = 8 + k * (h - 24); p.rect(x, y, 2, 4, '#8a5c38'); p.px(x, y, '#c08c58'); } // dennenappels
  });
}

const STIL = { berk: 0.42, wilg: 0.3, knot: 0.42, spar: 0.14, kers: 0.32, appel: 0.32 };
export function boom(soort, zaad = 1, hoog) { // hoog = alleen voor de spar
  const K = [], teken = (nr) => { if (K[nr]) return K[nr]; const c = soort === 'wilg' ? wilg(zaad, nr) : soort === 'knot' ? knot(zaad, nr) : soort === 'spar' ? (nr === 3 || !K[1] ? spar(zaad, nr, hoog) : K[1]) : loofboom(soort, zaad, nr); c.leafy = STIL[soort] || 0.3; return (K[nr] = c); };
  const b = teken(1); b.seizoen = teken; return b;
}
export const SOORTEN = [...Object.keys(SOORT), 'wilg', 'knot', 'spar'];
