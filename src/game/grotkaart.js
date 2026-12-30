// De kaarten van het grottenstelsel onder het luik: drie lagen met holen (kamers) en gangen, en het tekenen van vloer en rotswand.
// Alle maten in meters. holen: [x, y, halve breedte, halve hoogte]; gangen: [breedte, x1, y1, x2, y2, ...].
// Poorten zitten altijd in een gang die van boven naar beneden loopt, want daar zie je ze van voren.
import { Floor, C, CELL } from './world.js';
import { PPM, hash, vnoise, mix, hex } from './pix.js';

export const KAART = 2; // hoog dit op als de plattegronden veranderen: wie dan halverwege een laag is, begint bij de ladder van die laag (Caves.plek)
export const LAGEN = [
  // elke laag is een korte, slingerende route zonder terugweg, met één zijkamer waar een kist staat
  { // naar rechts, omlaag naar de sleutel, omhoog, en omlaag door de poort
    naam: 'De Wortelgangen', w: 48, h: 44, start: [6.2, 9.6], ladder: [6.2, 7.0], uit: [38.6, 37], licht: [84, 68, 70],
    vloer: ['#4a3630', '#5c443a', '#6e5444', '#806450'], steen: ['#1e141a', '#3a2a2c', '#5e4840', '#86684e', '#b08c64'], fakkel: '#ffa850',
    holen: [[8.5, 9.6, 5, 3.4], [23, 10, 5, 3.6], [21, 25, 5.4, 4], [38, 21, 5, 3.8], [38, 8.4, 4.4, 3.2], [38, 36.6, 5, 3.8]],
    gangen: [[2.7, 12, 9.6, 19, 9.8], [2.7, 22.6, 12.6, 21.4, 22], [2.6, 25.4, 25.4, 34, 22.2], [2.5, 38, 18.4, 38, 10.6], [2.8, 38, 24, 38, 33.6]],
    zwaard: [9.6, 9.8], wortels: [15.2, 9.9], poorten: [{ id: 'hek', at: [38, 30.2], b: 3.2, soort: 'slot' }],
    sleutel: [18.6, 25.6], kisten: [{ id: 'lantaarn', at: [39.6, 8] }],
    borden: [{ at: [11.6, 8.3], t: 'Welkom! Ga weg.\nGroeten, de kabouters.' }, { at: [35.4, 20], t: 'Naar beneden: de poort. De sleutel ligt één kamer terug.\nNaar boven: een kist. Afblijven.' }],
    fakkels: [[4, 9], [20.6, 9.6], [25.6, 9.6], [19, 24], [23.4, 24], [36.4, 8], [40.4, 20.4], [36.4, 36], [40.6, 36]],
    kruiken: [[20, 11.4], [26, 11.4], [24.4, 26.6], [17.6, 27], [41, 22.6], [35.6, 9.6], [35, 37.8], [41.6, 37.8]],
    vijanden: { slijm: [[22, 9], [25, 11.6], [19.4, 24.4], [23, 26.6], [37, 22.4], [40, 37.4]], vleermuis: [[24, 24.4], [39.6, 20.4], [37, 9.4]], kever: [] },
  },
  { // onderaan beginnen en omhoog klimmen: twee hendels op de route, de poort bovenaan
    naam: 'De Druipsteenzalen', w: 50, h: 50, start: [7, 40.4], ladder: [7, 37.6], uit: [24.4, 9.6], licht: [66, 76, 98],
    vloer: ['#34405a', '#3e4c6a', '#4a5a7a', '#58698a'], steen: ['#121626', '#26304a', '#44567a', '#6c86a8', '#a8c4d8'], fakkel: '#ffb468',
    holen: [[9, 40.4, 4.8, 3.4], [24, 39.4, 5.8, 4], [40.4, 40.6, 4.8, 3.8], [40.4, 23.4, 5, 4], [23, 24.6, 6, 4.2], [8.6, 23, 4.4, 3.6], [23, 9, 5.4, 3.6]],
    gangen: [[2.6, 13, 40.4, 19, 39.6], [2.6, 29, 39.6, 36.4, 40.4], [2.6, 40.4, 37.6, 40.4, 26.6], [2.6, 36, 23.6, 28, 24.4], [2.5, 18, 24.2, 12, 23.2], [2.8, 23, 21.4, 23, 12]],
    water: [[24.4, 40.2, 2.2, 1]],
    poorten: [{ id: 'hek', at: [23, 18], b: 3.2, soort: 'hendels' }], hendels: [{ id: 'h1', at: [42, 39.8] }, { id: 'h2', at: [42.2, 22.6] }],
    kisten: [{ id: 'slijpsteen', at: [7.4, 22.4] }],
    borden: [{ at: [11.8, 39.4], t: 'Let op: steenkevers. Van voren zijn ze keihard. Laat ze maar tegen de muur rennen.' }, { at: [26, 23.6], t: 'Naar boven: de poort. Die gaat open met de twee hendels op je route.\nNaar links: een kist. Van ons.' }],
    fakkels: [[5, 40], [9, 40], [21, 39], [27, 39], [39, 40], [38.4, 22.6], [20, 23.8], [9.6, 22.4], [21, 8.6], [25.6, 8.6]],
    kruiken: [[20, 41], [27.6, 41.4], [37.6, 42], [43, 42], [37.6, 24.8], [43.4, 25], [19, 26.2], [27, 26.4], [6.4, 24.4], [19.8, 10.4]],
    vijanden: { slijm: [[21.6, 38], [27, 40.6], [41.6, 42], [39, 24.8], [21, 26]], vleermuis: [[25, 37.6], [41.4, 24.6], [24.6, 26.6], [22, 10]], kever: [[38.6, 41.6], [20.6, 23.4]] },
  },
  { // drie zwammen in drie kamers op rij, dan omlaag naar Barend
    naam: 'De Zwamkelders', w: 52, h: 56, start: [10, 9.4], ladder: [10, 6.9], uit: null, licht: [78, 64, 98],
    vloer: ['#3c3048', '#4a3a58', '#584668', '#66547a'], steen: ['#160f22', '#30243e', '#54406a', '#80649a', '#bc9cc8'], fakkel: '#68f0d8',
    holen: [[12, 9.4, 5, 3.4], [28, 10.4, 5.4, 3.8], [28.4, 25.4, 5.6, 4.2], [12.6, 25, 5, 4], [43, 25, 4.2, 3.6], [12, 42.4, 5.6, 4.2], [36, 45, 10.4, 6.4]],
    gangen: [[2.6, 16, 9.6, 23.6, 10.2], [2.6, 28, 13.4, 28.4, 22.2], [2.6, 23.6, 25.2, 17, 25], [2.5, 33.2, 25.2, 39.6, 25], [2.8, 13, 28, 13, 39], [2.8, 17, 42.6, 27, 44]],
    poorten: [{ id: 'hek', at: [13, 35.4], b: 3.2, soort: 'zwammen' }], zwammen: [{ id: 'z1', at: [30, 9.6] }, { id: 'z2', at: [30.2, 24.4] }, { id: 'z3', at: [10.4, 24.2] }],
    baas: [36, 44.6], arena: [28, 38.6, 46.2, 51.4], versper: [26.6, 44.2], deur: [36, 40.4], terug: [12.6, 43], // hier word je wakker als Barend wint
    kisten: [{ id: 'hart', at: [44, 24.4] }],
    borden: [{ at: [14.4, 8.4], t: 'Onderweg slapen drie lichtzwammen. Tik ze wakker met je zwaard, dan gaat de poort naar beneden open.' }, { at: [15.4, 41.4], t: 'Hierachter woont Barend. Hij is de baas van alle mollen en hij heeft een slecht humeur. Niet op zijn dak kloppen.' }, { at: [31.6, 24.2], t: 'Naar links: verder.\nNaar rechts: iets lekkers tegen de pijn.' }],
    fakkels: [[8, 9], [12, 9], [26, 9.8], [26.6, 24.6], [13.6, 24.4], [42, 24.4], [10, 42], [29.4, 44], [33, 43], [39, 43], [42.8, 44]],
    kruiken: [[25, 11.8], [31.4, 12], [25.4, 27], [31.6, 27], [9.6, 26.6], [15.8, 26.6], [44.6, 26.4], [9.4, 44.4], [14.6, 44.6], [28.4, 47.4], [43.6, 47.6]],
    vijanden: { slijm: [[27, 11.6], [29.4, 27.4], [14, 26.6], [11, 43.6]], vleermuis: [[29.6, 12], [26.6, 24.2], [11.4, 27]], kever: [[27.6, 26.6]], zwam: [[25.4, 10], [41.4, 26], [14.8, 23.4]] },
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
