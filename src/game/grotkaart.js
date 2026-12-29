// De kaarten van het grottenstelsel onder het luik: drie lagen met holen (kamers) en gangen, en het tekenen van vloer en rotswand.
// Alle maten in meters. holen: [x, y, halve breedte, halve hoogte]; gangen: [breedte, x1, y1, x2, y2, ...].
// Poorten zitten altijd in een gang die van boven naar beneden loopt, want daar zie je ze van voren.
import { Floor, C, CELL } from './world.js';
import { PPM, hash, vnoise, mix, hex } from './pix.js';

export const LAGEN = [
  {
    naam: 'De Wortelgangen', w: 64, h: 46, start: [6.2, 9.6], ladder: [6.2, 7.0], uit: [55.6, 39.4], licht: [84, 68, 70],
    vloer: ['#4a3630', '#5c443a', '#6e5444', '#806450'], steen: ['#1e141a', '#3a2a2c', '#5e4840', '#86684e', '#b08c64'], fakkel: '#ffa850',
    holen: [[8.5, 9.6, 5, 3.4], [24, 9.5, 5.2, 3.6], [38, 8.6, 4.4, 3], [54, 10.5, 6, 4.2], [23, 23, 6.4, 4], [8, 24.5, 4.4, 3.8], [40, 22.5, 6, 4], [8.5, 37.5, 5.6, 3.7], [25, 37, 5.6, 3.6], [54.5, 25, 5, 3.8], [55, 38.6, 5.6, 3.6], [38.5, 36, 3.4, 2.8]],
    gangen: [[2.7, 12, 9.6, 20, 9.6], [2.5, 28, 9.5, 35, 8.6], [2.5, 41, 8.6, 49, 10], [2.8, 23.5, 12, 23, 20], [2.5, 18, 23.5, 11, 24.5], [2.7, 7.6, 27, 8.2, 35], [2.6, 28, 23, 35, 22.5], [2.5, 45, 22.5, 50, 24.6], [2.6, 54, 14, 54.5, 22], [2.6, 13, 37.6, 20, 37.2], [2.5, 29.5, 37, 36, 36.2], [2.6, 38.5, 34, 39.5, 25], [2.8, 54.5, 28, 54.5, 36]],
    zwaard: [9.6, 9.8], wortels: [15.2, 9.9], poorten: [{ id: 'hek', at: [54.5, 33.2], b: 3.2, soort: 'slot' }],
    sleutel: [5.2, 38.2], kisten: [{ id: 'lantaarn', at: [57.4, 9.6] }], borden: [{ at: [11.6, 8.3], t: 'Welkom! Ga weg.\nGroeten, de kabouters.' }, { at: [51.6, 25.2], t: 'De poort hieronder is op slot. De sleutel ligt helemaal links onderin. Wij komen daar nooit meer.' }],
    fakkels: [[4, 9], [18, 9.6], [24, 9], [21, 22], [26, 22], [32, 23], [38, 21], [43, 21], [48, 24], [52.6, 24], [57, 24], [6, 23.6], [52.6, 38], [58, 38]],
    kruiken: [[21, 11], [27.4, 8.4], [40.6, 9.6], [36.2, 8.2], [58, 12], [50.6, 11.8], [18.6, 24.4], [44.4, 23.8], [5.6, 25.6], [28.8, 38.2], [22, 38.6], [38.4, 37.2], [40.4, 35.6], [57.6, 26.4]],
    vijanden: { slijm: [[23, 9], [26, 10.5], [54, 9], [51.5, 11.5], [21, 23.5], [25.5, 24.5], [40, 23], [42.6, 21.8], [8, 25], [7, 37], [10.6, 38.4], [24, 37], [27, 38], [38.4, 36]], vleermuis: [[37, 8.4], [55.4, 12], [38, 22], [24, 21.6], [9.6, 36.4], [54, 25], [56, 25.6]], kever: [] },
  },
  {
    naam: 'De Druipsteenzalen', w: 74, h: 50, start: [6.6, 9.4], ladder: [6.6, 6.9], uit: [65.6, 41.4], licht: [66, 76, 98],
    vloer: ['#34405a', '#3e4c6a', '#4a5a7a', '#58698a'], steen: ['#121626', '#26304a', '#44567a', '#6c86a8', '#a8c4d8'], fakkel: '#ffb468',
    holen: [[8.6, 9.4, 4.8, 3.4], [23, 10.4, 6, 4], [41, 9.6, 6.2, 3.8], [61, 10, 6.2, 4.2], [12, 25.4, 6, 4.2], [31, 25.6, 7.4, 4.8], [51, 25.4, 6, 4.2], [10.5, 41, 5.6, 4], [28.5, 41.4, 5, 3.5], [46.5, 41, 6, 3.7], [65, 25, 4.4, 3.5], [65, 40.4, 5, 3.9]],
    gangen: [[2.6, 12, 9.4, 18, 10], [2.6, 28, 10.4, 36, 9.6], [2.6, 46, 9.6, 56, 10], [2.7, 24.5, 13, 28.4, 22], [2.6, 8.8, 12, 11, 22], [2.6, 17, 25.4, 25, 25.6], [2.7, 37, 25.6, 46, 25.4], [2.6, 56, 25.4, 62, 25], [2.5, 62, 13.4, 65, 22], [2.6, 11.6, 28.6, 10.6, 38], [2.6, 15, 41, 24.6, 41.4], [2.5, 32.6, 41.4, 41.6, 41], [2.6, 47, 38, 50, 28.6], [2.6, 43, 12.6, 49, 22], [2.8, 65, 28, 65, 37.6]],
    water: [[23.4, 9.7, 2.6, 1.3], [31, 25, 3, 1.5], [61.5, 11.6, 1.8, .9], [47.4, 42, 2, .9]],
    poorten: [{ id: 'hek', at: [65, 34.4], b: 3.2, soort: 'hendels' }], hendels: [{ id: 'h1', at: [64.4, 8.6] }, { id: 'h2', at: [7.2, 41] }],
    kisten: [{ id: 'slijpsteen', at: [28.4, 40.6] }], borden: [{ at: [11.2, 8.4], t: 'Let op: steenkevers. Van voren zijn ze keihard. Laat ze maar tegen de muur rennen.' }, { at: [62.2, 24.2], t: 'Deze poort gaat open met twee hendels. Eén rechtsboven, één linksonder. Wie bedenkt zoiets? Wij.' }],
    fakkels: [[4.6, 9], [15, 9.8], [20, 9.4], [31, 10], [39, 9], [44, 9], [51, 10], [58, 9.4], [9, 25], [21, 25.4], [26.6, 24.8], [36, 24.6], [42, 25.4], [49, 24.8], [59, 25], [64, 24.4], [8, 40.6], [19.6, 41], [63.4, 40], [67.4, 40]],
    kruiken: [[18.6, 11.6], [27, 11.8], [38, 11], [45.4, 9], [66, 11.6], [57, 11.6], [8.4, 27], [16, 26.4], [25.6, 27.6], [36.6, 27], [55, 26.6], [52, 23.6], [13.6, 42.6], [31.6, 42.4], [25.6, 42.6], [50.6, 41.8], [43, 42.2]],
    vijanden: { slijm: [[20, 12.4], [26.4, 9], [40, 10], [29, 28.4], [34, 28], [12, 26], [50, 26.6], [46, 40], [9, 42.6], [59.6, 8.8]], vleermuis: [[23, 12.6], [42, 8.8], [44, 10.6], [31, 28], [53, 25], [27, 41], [65.6, 25.4], [12, 40]], kever: [[60, 13], [35, 23.4], [14, 25.6], [48.4, 25], [44, 41.6], [12.6, 42.4]] },
  },
  {
    naam: 'De Zwamkelders', w: 70, h: 58, start: [6.6, 9.4], ladder: [6.6, 6.9], uit: null, licht: [78, 64, 98],
    vloer: ['#3c3048', '#4a3a58', '#584668', '#66547a'], steen: ['#160f22', '#30243e', '#54406a', '#80649a', '#bc9cc8'], fakkel: '#68f0d8',
    holen: [[8.6, 9.4, 4.8, 3.4], [25, 10, 6, 4], [43, 9.6, 6, 3.8], [59.5, 13, 5, 4.6], [13.5, 24.4, 6, 4.2], [34.5, 24.6, 7, 4.8], [56, 29.6, 5.4, 4], [12, 42.4, 5.6, 4.2], [36, 45, 10.4, 6.4]],
    gangen: [[2.6, 12, 9.4, 20, 10], [2.6, 30, 10, 38, 9.6], [2.6, 48, 9.6, 55.6, 12], [2.6, 59, 17, 56.6, 26.4], [2.6, 9.6, 12, 12.6, 21], [2.6, 18.6, 24.4, 28.4, 24.6], [2.6, 27, 13.4, 32, 20.6], [2.6, 41, 24.6, 51.6, 28.6], [2.8, 13, 28, 13, 39], [2.8, 17, 42.6, 27, 44]],
    poorten: [{ id: 'hek', at: [13, 35.4], b: 3.2, soort: 'zwammen' }], zwammen: [{ id: 'z1', at: [60.6, 12] }, { id: 'z2', at: [34.5, 23.4] }, { id: 'z3', at: [57.6, 29] }],
    baas: [36, 44.6], arena: [28, 38.6, 46.2, 51.4], versper: [26.6, 44.2], deur: [36, 40.4],
    kisten: [{ id: 'hart', at: [44.4, 8.8] }], borden: [{ at: [11.2, 8.4], t: 'Tik drie slapende lichtzwammen wakker met je zwaard. Dan gaat de poort linksonder open.' }, { at: [15.8, 41.4], t: 'Hierachter woont Barend. Hij is de baas van alle mollen en hij heeft een slecht humeur. Niet op zijn dak kloppen.' }],
    fakkels: [[4.6, 9], [22, 9.4], [28, 9.4], [40, 9], [57, 12], [10.6, 24], [16.4, 24], [31, 24], [38, 24], [53.6, 29], [10, 42], [29.4, 44], [33, 43], [39, 43], [42.8, 44]],
    kruiken: [[21, 11.4], [29.4, 11.6], [38.4, 10.8], [47.4, 10.6], [62.6, 15], [56, 14.6], [9.6, 26], [18, 25.8], [29.6, 26.6], [39.6, 26.4], [59.8, 31], [52.4, 31], [9.4, 44.4], [14.6, 44.6], [28.4, 47.4], [43.6, 47.6]],
    vijanden: { slijm: [[24, 11], [35, 27.4], [31.6, 23], [14, 26], [43, 11], [55, 31.4]], vleermuis: [[26.6, 9], [42, 10], [60, 15.6], [37.6, 25], [56, 28], [12, 43], [10.6, 41.6]], kever: [[45, 9.4], [12, 24], [58, 14], [33.6, 28], [13.6, 43.4]], zwam: [[27.6, 12], [40.6, 8.4], [61.6, 10.8], [58.6, 32], [38.6, 22.6], [30.6, 27.4], [10.4, 22.8]] },
  },
];

const FACE = 40, RAND = 9; // hoogte van de rotswand en dikte van de rand eromheen (px)

// afstand tot de rand in pixels (negatief = vloer), met een grillige rand
function vorm(L, W, H) {
  const sd = new Float32Array(W * H).fill(99);
  const stamp = (x0, y0, x1, y1, fn) => { for (let y = Math.max(0, Math.floor(y0 * PPM)); y < Math.min(H, y1 * PPM); y++) for (let x = Math.max(0, Math.floor(x0 * PPM)); x < Math.min(W, x1 * PPM); x++) { const d = fn(x / PPM, y / PPM) * PPM, i = y * W + x; if (d < sd[i]) sd[i] = d; } };
  for (const [cx, cy, rx, ry] of L.holen) stamp(cx - rx - 1.6, cy - ry - 1.6, cx + rx + 1.6, cy + ry + 1.6, (x, y) => (Math.hypot(Math.abs((x - cx) / rx) ** 1.25, Math.abs((y - cy) / ry) ** 1.25) ** 0.8 - 1) * Math.min(rx, ry));
  for (const [b, ...p] of L.gangen) for (let i = 0; i + 3 < p.length; i += 2) {
    const [ax, ay, bx, by] = p.slice(i, i + 4), l2 = (bx - ax) ** 2 + (by - ay) ** 2, m = b / 2 + 1.6;
    stamp(Math.min(ax, bx) - m, Math.min(ay, by) - m, Math.max(ax, bx) + m, Math.max(ay, by) + m, (x, y) => { const t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / l2)); return Math.hypot(x - ax - t * (bx - ax), y - ay - t * (by - ay)) - b / 2; });
  }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (sd[i] < 40) sd[i] += (vnoise(x, y, 26, 5) - 0.5) * 11 + (vnoise(x, y, 9, 8) - 0.5) * 5; }
  return sd;
}
// losse keien in de wand: per pixel de dichtstbijzijnde kei, met licht van linksboven
const KX = 9, KY = 8;
function kei(x, y) {
  const gx = Math.floor(x / KX), gy = Math.floor(y / KY); let a = 99, b = 99, ax = 0, ay = 0, id = 0;
  for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) {
    const u = gx + i, v = gy + j, px = (u + 0.2 + hash(u, v, 11) * 0.6 + (v % 2) * 0.4) * KX, py = (v + 0.2 + hash(u, v, 12) * 0.6) * KY, d = Math.hypot(x - px, (y - py) * 1.15);
    if (d < a) { b = a; a = d; ax = x - px; ay = y - py; id = hash(u, v, 13); } else if (d < b) b = d;
  }
  return b - a < 1.3 ? 0 : Math.max(0.12, Math.min(1, 0.62 - (ax * 0.07 + ay * 0.1) + (id - 0.5) * 0.3));
}

export function bouwLaag(L, id) {
  const f = new Floor(L.w, L.h, { bg: [8, 6, 10] }), W = f.w, H = f.h, d = f.img.data, sd = vorm(L, W, H), vl = L.vloer.map(hex), st = L.steen.map(hex);
  f.zones = []; f.labels = []; f.sd = sd; f.grot = true;
  const room = f.addRoom({ name: L.naam }), mi = f.matNames.push('rots') - 1;
  const nat = (x, y) => (L.water || []).some(([a, b, r, s]) => Math.hypot((x / PPM - a) / r, (y / PPM - b) / s) + (vnoise(x, y, 8, 3) - 0.5) * 0.25 < 1);
  const zet = (i, c, k = 1) => { d[i] = c[0] * k; d[i + 1] = c[1] * k; d[i + 2] = c[2] * k; };
  for (let x = 0; x < W; x++) {
    let up = 999; // hoeveel pixels hieronder begint de vloer
    for (let y = H - 1; y >= 0; y--) {
      const q = sd[y * W + x], i = (y * W + x) * 4;
      if (q < 0) {
        up = 0; const n = vnoise(x, y, 30, 21) * 0.62 + vnoise(x, y, 7, 22) * 0.38 + ((x + y) % 2 ? 0.03 : -0.03);
        let c = vl[Math.max(0, Math.min(3, Math.floor((n - 0.22) * 6.4)))];
        const gx = x >> 3, gy = y >> 2, h = hash(gx + (gy % 2) * 57, gy, 31), u = (x + (gy % 2) * 4) & 7, v = y & 3; // schubjes en steentjes in de aarde
        if (h > 0.62 && ((v === 0 && u > 1 && u < 6) || (v === 1 && (u === 1 || u === 6)))) c = mix(c, [12, 8, 14], 0.26); else if (h > 0.62 && v === 1 && u > 1 && u < 5) c = mix(c, [255, 236, 210], 0.09);
        if (h < 0.02 && v < 3 && u > 1 && u < 6) c = mix(st[3], st[v === 0 ? 4 : 2], 0.5);
        const ao = q > -4 ? 0.62 : q > -9 ? 0.8 : 1; zet(i, c, ao);
        if (nat(x, y)) { const w = nat(x, y - 4), v = y % 5, k = hash(Math.floor((x + hash(y, 1, 4) * 9) / 9), y, 41), g = v === 2 && k > 0.62; zet(i, !w ? [14, 22, 42] : !nat(x, y + 2) ? [92, 160, 196] : g ? [128, 200, 230] : vnoise(x, y, 14, 6) > 0.52 ? [38, 96, 148] : [30, 78, 128]); }
        continue;
      }
      up++;
      if (up <= FACE) { const k = kei(x, y), h = up / FACE, c = k === 0 ? st[0] : st[1 + Math.min(3, Math.floor(k * 4))]; zet(i, c, (up < 3 ? 0.55 : up < 6 ? 0.8 : 1) * (h > 0.55 ? 1 - (h - 0.55) * 1.7 : 1)); } else if (q < RAND) { const k = kei(x, y), c = k === 0 ? st[0] : st[1 + Math.min(2, Math.floor(k * 3))]; zet(i, c, 0.62 * (1 - q / (RAND * 1.4))); }
    }
  }
  for (let y = 0; y < f.gh; y++) for (let x = 0; x < f.gw; x++) { const px = x * CELL, py = y * CELL; if (px < W && py < H && sd[py * W + px] < -1.5 && !nat(px, py)) { const k = y * f.gw + x; f.cells[k] = C.FLOOR; f.room[k] = room; f.mat[k] = mi; } }
  f.laag = id; return f;
}
// de rotswand recht boven een plek op de vloer: y (px) waar de vloer begint
export function wandBoven(f, xm, ym) { const x = Math.round(xm * PPM); let y = Math.round(ym * PPM); while (y > 0 && f.sd[y * f.w + x] < 0) y--; return y; }
