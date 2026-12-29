// De kaarten van het grottenstelsel onder het luik: drie lagen met holen (kamers) en gangen, en het tekenen van vloer en rotswand.
// Alle maten in meters. holen: [x, y, halve breedte, halve hoogte]; gangen: [breedte, x1, y1, x2, y2, ...].
// Poorten zitten altijd in een gang die van boven naar beneden loopt, want daar zie je ze van voren.
import { Floor, C, CELL } from './world.js';
import { PPM, hash, vnoise, mix, hex } from './pix.js';

export const KAART = 2; // hoog dit op als de plattegronden veranderen: wie dan halverwege een laag is, begint bij de ladder van die laag (Caves.plek)
export const LAGEN = [
  { // van linksboven alle kanten op: de sleutel ligt helemaal linksonder, de uitgang rechtsonder
    naam: 'De Wortelgangen', w: 58, h: 68, start: [6.2, 9.6], ladder: [6.2, 7.0], uit: [51, 61], licht: [84, 68, 70],
    vloer: ['#4a3630', '#5c443a', '#6e5444', '#806450'], steen: ['#1e141a', '#3a2a2c', '#5e4840', '#86684e', '#b08c64'], fakkel: '#ffa850',
    holen: [[8.5, 9.6, 5, 3.4], [23, 10, 5, 3.6], [44, 9, 5.4, 3.6], [36, 20, 4.6, 3.4], [19, 23, 5, 3.8], [7.5, 25, 4.2, 3.8], [49, 24, 4.8, 4], [29, 35, 5.6, 4], [10, 39.5, 5.2, 4], [48.5, 39, 4.8, 3.8], [21, 50.5, 5.2, 3.6], [37.5, 51, 4.8, 3.6], [8, 60, 4.6, 3.6], [50.4, 60.4, 5, 3.8], [29, 62, 4.4, 3]],
    gangen: [[2.7, 12, 9.6, 19, 9.8], [2.7, 22, 12.6, 19.6, 20.4], [2.6, 27, 11, 33, 18], [2.5, 38, 17.6, 42, 11.6], [2.6, 46.6, 11.6, 49, 21], [2.5, 39.6, 20.8, 45, 23], [2.5, 15, 23.6, 11, 24.8], [2.6, 21, 26, 27, 32], [2.5, 35, 22.8, 31, 32], [2.6, 7.4, 28, 9.4, 36.4], [2.6, 24.4, 36, 14.6, 38.8], [2.6, 49.4, 27, 47.4, 31, 48.6, 36], [2.7, 9, 42.8, 8, 57], [2.5, 13, 42, 18.4, 48], [2.6, 31, 38, 36, 48.2], [2.5, 25.4, 50.6, 33.4, 51], [2.5, 35.4, 53.6, 31, 59.8], [2.5, 25, 61.6, 12, 60.6], [2.8, 50, 42, 50, 57.4]],
    zwaard: [9.6, 9.8], wortels: [15.2, 9.9], poorten: [{ id: 'hek', at: [50, 51.4], b: 3.2, soort: 'slot' }],
    sleutel: [6.4, 60.6], kisten: [{ id: 'lantaarn', at: [46.6, 8.2] }],
    borden: [{ at: [11.6, 8.3], t: 'Welkom! Ga weg.\nGroeten, de kabouters.' }, { at: [25.6, 9], t: 'Naar beneden: dieper de grot in.\nNaar rechts: ook dieper, maar met een omweg.\nNaar huis: dat raden wij aan.' }, { at: [46, 38], t: 'De poort hieronder is op slot. De sleutel ligt helemaal links onderin. Wij komen daar nooit meer.' }],
    fakkels: [[4, 9], [20.6, 9.6], [42, 8.6], [36, 19.4], [17, 22], [21.4, 22.4], [6, 24.6], [47.4, 23], [27, 34], [31, 34], [8.4, 39], [47, 38.4], [51, 38.4], [19.4, 50], [23, 50], [37, 50], [6.6, 59.4], [28, 61.4], [48.4, 60], [53, 60]],
    kruiken: [[20, 11.4], [26, 11.4], [40.6, 9.6], [48, 10], [38.6, 21.4], [16.4, 24.8], [5, 25.8], [5.6, 27], [9.6, 23.8], [52, 25.2], [25.4, 36.8], [32.6, 36.8], [6.6, 40.8], [51.8, 40.4], [17.8, 51.6], [40.6, 52.4], [26.4, 62.8], [31.6, 62.8], [29, 63.4], [10.8, 61.6], [47, 61.6]],
    vijanden: { slijm: [[22, 9], [25, 11.6], [20, 24.4], [17.4, 22.6], [36, 21], [48, 25], [28, 36.4], [31, 34.6], [9, 40.8], [22, 51.4], [38.4, 52], [28, 61.4], [48, 40], [9.4, 59.4]], vleermuis: [[43, 9.8], [37, 19.4], [7.4, 26], [50.4, 23.4], [30, 33.8], [11, 38.6], [19.8, 50.4], [30.4, 62.6]], kever: [] },
  },
  { // hier begin je onderaan en moet je omhoog: een hendel rechtsonder, een hendel linksboven, de uitgang rechtsboven
    naam: 'De Druipsteenzalen', w: 66, h: 66, start: [7, 58.4], ladder: [7, 55.6], uit: [58.4, 12.4], licht: [66, 76, 98],
    vloer: ['#34405a', '#3e4c6a', '#4a5a7a', '#58698a'], steen: ['#121626', '#26304a', '#44567a', '#6c86a8', '#a8c4d8'], fakkel: '#ffb468',
    holen: [[9, 58.4, 4.8, 3.4], [26, 57.4, 6, 4], [45, 57.4, 5.4, 3.8], [58.6, 48, 4.6, 4], [11, 43, 5.2, 4], [29, 41, 7, 4.8], [45, 38, 4.4, 3.6], [9.5, 27, 5, 4], [24, 25, 5.2, 3.8], [41, 23, 5.4, 4], [57.4, 31, 4.8, 3.8], [9, 11, 5, 3.6], [27, 10, 5.4, 3.6], [57, 11.4, 5.6, 4]],
    gangen: [[2.6, 13, 58.4, 20.6, 57.6], [2.6, 10, 55.6, 11, 46.4], [2.7, 26, 54, 28, 45.2], [2.6, 31.4, 57.4, 40.4, 57.4], [2.5, 49.4, 56.4, 57, 51.2], [2.6, 15.6, 43, 22.6, 41.6], [2.7, 11, 39.4, 9.8, 30.4], [2.5, 35.4, 40.6, 41.4, 38.6], [2.6, 45.6, 54.2, 47.4, 48, 45.2, 41], [2.6, 44.4, 35, 42, 26.4], [2.5, 48.6, 37, 54.4, 33], [2.5, 14, 27, 19.4, 25.6], [2.7, 27.6, 36.8, 25, 28.2], [2.6, 28.6, 24.6, 36.2, 23.4], [2.7, 9, 23.6, 9, 14], [2.5, 13.4, 10.8, 22.2, 10.2], [2.5, 26.6, 13, 24.6, 21.8], [2.5, 31.6, 11, 38, 13.4, 40.4, 19.6], [2.8, 57.4, 27.8, 57.4, 14.6]],
    water: [[26.4, 58.2, 2.4, 1.1], [29, 41.4, 3, 1.5], [9, 28, 1.6, .8], [41.6, 23.8, 1.9, .9]],
    poorten: [{ id: 'hek', at: [57.4, 21.6], b: 3.2, soort: 'hendels' }], hendels: [{ id: 'h1', at: [59.8, 47] }, { id: 'h2', at: [6.6, 10.6] }],
    kisten: [{ id: 'slijpsteen', at: [28.4, 9.2] }],
    borden: [{ at: [11.8, 57.4], t: 'Let op: steenkevers. Van voren zijn ze keihard. Laat ze maar tegen de muur rennen.' }, { at: [55.4, 30.2], t: 'De poort hierboven gaat open met twee hendels. Eén rechtsonder, één helemaal linksboven. Wie bedenkt zoiets? Wij.' }, { at: [26, 39], t: 'Je bent nu in het midden. Dat is overal even ver vandaan.' }],
    fakkels: [[5, 58], [9, 58], [23, 57], [29, 57], [45, 57], [57, 47.6], [9, 42.4], [13, 42.4], [23.6, 41], [34, 40.6], [45, 37.4], [8, 26.4], [22, 24.4], [39, 22.4], [43, 22.4], [59, 30.4], [8.4, 10.6], [11, 10.6], [25, 9.6], [55, 11], [60.6, 11]],
    kruiken: [[21.6, 58.6], [30, 59.4], [41.4, 58.6], [48.6, 58.8], [61.4, 49.2], [56, 49.6], [7.6, 44.4], [14, 44.6], [24, 42.8], [33.8, 43], [47.6, 39.2], [6.4, 28.4], [27.4, 26.4], [37.6, 24.6], [44.6, 24.8], [60.6, 32], [11.8, 12.4], [23.4, 11.4], [30.6, 11.4], [53.4, 12.6], [60.6, 13.4]],
    vijanden: { slijm: [[23, 59], [28, 55.4], [44, 58.6], [12, 44.2], [26, 43.8], [33, 39], [10.6, 25.6], [41, 25.4], [28, 11.4], [57, 32]], vleermuis: [[27, 55.6], [59, 49.4], [30, 38.4], [45.6, 37], [24, 26], [42, 21.6], [10, 12], [56, 13]], kever: [[46.4, 55.8], [9.6, 42], [30.6, 43.8], [22.6, 24], [43.4, 22], [26, 9]] },
  },
  { // van middenboven naar twee kanten; de drie zwammen zitten in uithoeken, Barend woont helemaal onderaan
    naam: 'De Zwamkelders', w: 70, h: 76, start: [33, 9.4], ladder: [33, 6.9], uit: null, licht: [78, 64, 98],
    vloer: ['#3c3048', '#4a3a58', '#584668', '#66547a'], steen: ['#160f22', '#30243e', '#54406a', '#80649a', '#bc9cc8'], fakkel: '#68f0d8',
    holen: [[35, 9.4, 5, 3.4], [18, 12, 5.4, 3.8], [52, 13, 5.6, 4], [8.5, 26, 4.6, 3.8], [27, 25, 6, 4.2], [44.4, 27, 5.2, 4], [61, 27, 4.6, 4], [12, 40, 5.2, 4], [30.4, 41, 6, 4.2], [50, 42, 5.4, 4], [61.6, 55, 4.4, 3.8], [7.4, 54, 3.8, 3.4], [19.6, 61.4, 5.4, 4.2], [42, 63, 10.4, 6.4]],
    gangen: [[2.6, 30.8, 10, 22.6, 11.6], [2.6, 39.4, 10, 47, 12.4], [2.6, 15, 15, 10.4, 23], [2.6, 20.4, 15, 25, 21.6], [2.6, 49.4, 16.4, 46, 23.6], [2.6, 55, 16.2, 60, 23.6], [2.6, 32.4, 25.4, 39.6, 26.6], [2.6, 8.8, 29.2, 11, 36.6], [2.6, 28, 28.6, 30, 37.4], [2.6, 45.6, 30.4, 48.6, 38.6], [2.5, 60.6, 30.4, 60, 36, 54.6, 40.4], [2.5, 35.8, 41.4, 45, 42], [2.6, 53, 45.2, 60, 52], [2.5, 16.6, 39.6, 24.8, 40.4], [2.6, 10, 43.4, 7.8, 51], [2.6, 15, 42.6, 19, 46], [2.6, 26.4, 43.4, 19, 46], [2.8, 19, 46, 19, 58.6], [2.8, 24, 61.6, 33, 62.2]],
    poorten: [{ id: 'hek', at: [19, 53.4], b: 3.2, soort: 'zwammen' }], zwammen: [{ id: 'z1', at: [62.4, 26] }, { id: 'z2', at: [7.2, 53.2] }, { id: 'z3', at: [62.4, 54] }],
    baas: [42, 62.6], arena: [34, 56.6, 52.2, 69.4], versper: [32.6, 62.2], deur: [42, 58.4],
    kisten: [{ id: 'hart', at: [7.2, 25.2] }],
    borden: [{ at: [37.4, 8.4], t: 'Tik drie slapende lichtzwammen wakker met je zwaard. Ze zitten in de uithoeken: rechts, rechtsonder en linksonder. Dan gaat de poort naar beneden open.' }, { at: [22.6, 60.4], t: 'Hierachter woont Barend. Hij is de baas van alle mollen en hij heeft een slecht humeur. Niet op zijn dak kloppen.' }, { at: [15, 39], t: 'Links: niks.\nRechts: ook niks.\nNaar beneden: een poort. En een mol.' }],
    fakkels: [[31, 9], [35, 9], [16, 11.6], [20, 11.6], [50, 12.4], [54, 12.4], [9.6, 25.6], [24, 24.4], [30, 24.4], [44, 26.4], [59, 26.4], [10, 39.4], [28, 40.4], [33, 40.4], [48, 41.4], [52, 41.4], [59.6, 54.4], [9, 53.6], [17, 61], [35.4, 62], [39, 61], [45, 61], [48.8, 62]],
    kruiken: [[14.6, 13.4], [21, 13.6], [48.6, 14.6], [55.6, 14.6], [6, 27.4], [11, 27.4], [22.6, 26.4], [31, 27], [47.8, 28.2], [58.6, 28.6], [63.8, 28.4], [8.6, 41.6], [26, 42.4], [34, 42.8], [53.6, 43.4], [59, 56.4], [64, 56.4], [5.4, 55.4], [16.4, 63], [21.6, 63.6], [34.4, 65.4], [49.6, 65.6]],
    vijanden: { slijm: [[17, 13], [51, 14.4], [26, 26.6], [30, 42.8], [12, 41.4], [49, 43.4]], vleermuis: [[19.6, 11.4], [44, 28.4], [28.6, 24], [9, 27.6], [60.4, 56], [20.6, 62.6]], kever: [[53.6, 12], [32, 40], [18.4, 63]], zwam: [[24.4, 23.8], [46.6, 25.6], [59, 28.8], [51.6, 40.6], [13.8, 38.4]] },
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
