// Tekeningen voor het grottenstelsel: vijanden, het zwaard, poorten, kisten en Barend, de baas van de mollen. Alles eigen werk.
import { makeSprite, canvas, shade, hash, Pen, outlineCanvas } from './pix.js';

const spiegel = (im) => { const c = canvas(im.width, im.height), x = c.getContext('2d'); x.translate(im.width, 0); x.scale(-1, 1); x.drawImage(im, 0, 0); return c; };
export const wit = (im, kleur = '#ffffff') => { const c = canvas(im.width, im.height), x = c.getContext('2d'); x.drawImage(im, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = kleur; x.fillRect(0, 0, c.width, c.height); return c; };

// ---------- kleislijm: een brok levende klei met een sprietje gras ----------
// f: 0 = zit, 1 = zakt in, 2 = in de lucht
export const slijm = ([a, b, c, d]) => [[8, 6, 0], [9, 5, 1], [7, 7, 0]].map(([rx, ry, z]) => makeSprite(20, 19, (p) => {
  const cx = 9, cy = 17 - ry; p.ellipse(cx, cy, rx, ry, b); p.rect(cx - rx, cy, rx * 2 + 1, ry, b); p.rect(cx - rx + 1, 17, rx * 2 - 1, 1, a);
  p.ellipse(cx - 1, cy - 1, rx - 2, ry - 2, c); p.rect(cx - rx + 2, cy + ry - 2, rx * 2 - 3, 2, a); p.ellipse(cx - 3, cy - ry + 3, 2, 1, d); p.px(cx - 5, cy - ry + 5, d); p.px(cx + 4, cy + 2, d); p.px(cx + rx - 2, cy + 1, a);
  const ey = cy + z; for (const s of [-1, 1]) { p.rect(cx + s * 3 - 1, ey - 1, 3, 3, '#fffdf0'); p.rect(cx + s * 3 - (s > 0 ? 1 : 0), ey, 2, 2, '#1c1020'); p.rect(cx + s * 3 - 1, ey - 2, 3, 1, a); p.px(cx + s * (s > 0 ? 2 : 2), ey - 1, a); }
  p.rect(cx - 2, ey + 3, 5, 1, a); p.px(cx - 1, ey + 4, '#fffdf0'); p.px(cx + 1, ey + 4, '#fffdf0');
  const g = cy - ry; p.rect(cx, g - 3, 1, 3, '#4c8c38'); p.rect(cx + 1, g - 4, 2, 1, '#78c048'); p.rect(cx - 2, g - 3, 2, 1, '#78c048'); p.px(cx + 3, g - 3, '#4c8c38');
}));
export const SLIJM = [['#2c5020', '#58903a', '#80b850', '#d0f090'], ['#1c4870', '#3888b8', '#60b8dc', '#c8f4ff'], ['#5c2468', '#a04cb0', '#cc78d4', '#fcd0ff']];

// ---------- vleermuis ----------
export const vleermuis = () => [0, 1, 2].map((f) => makeSprite(26, 16, (p) => {
  const c = '#6c4c80', l = '#9870ac', k = '#3c2850', y = [2, 6, 10][f];
  for (const s of [-1, 1]) { const X = (v) => 13 + s * v; p.poly([[X(3), 7], [X(8), y - 1], [X(13), y + 1], [X(11), y + 5], [X(8), y + 3 + (f === 2 ? -1 : 2)], [X(5), 11]], k); p.poly([[X(3), 7], [X(8), y], [X(11), y + 2], [X(7), y + 3], [X(4), 10]], c); p.line(X(4), 8, X(8), y, l); }
  p.ellipse(13, 8, 4, 4, c); p.ellipse(12, 7, 2, 2, l); p.poly([[9, 6], [9, 1], [12, 4]], c); p.poly([[17, 6], [17, 1], [14, 4]], c); p.px(10, 3, '#e898b0'); p.px(16, 3, '#e898b0');
  p.rect(10, 7, 2, 2, '#ffd840'); p.rect(14, 7, 2, 2, '#ffd840'); p.px(11, 8, '#201020'); p.px(14, 8, '#201020'); p.rect(11, 10, 4, 1, k); p.px(11, 11, '#ffffff'); p.px(14, 11, '#ffffff');
}));

// ---------- steenkever: schild van steen, hoorn vooruit ----------
export function kever() {
  const zij = (f) => makeSprite(27, 19, (p) => {
    for (const x of [7, 13, 19]) { const u = (f + x) % 2 ? 1 : -1; p.rect(x + u, 14, 2, 4, '#20182c'); p.px(x + u * 2, 17, '#4c3c5c'); }
    p.ellipse(14, 9, 10, 7, '#3c4860'); p.rect(4, 11, 21, 4, '#2a3248'); p.ellipse(13, 7, 8, 5, '#5c7090'); p.ellipse(11, 5, 5, 2, '#90a8c4'); p.rect(9, 3, 3, 1, '#d0e0ec');
    for (const [a, b, c, d] of [[14, 2, 16, 8], [16, 8, 13, 14], [16, 8, 23, 9], [7, 6, 10, 10]]) p.line(a, b, c, d, '#28304a'); p.rect(19, 5, 3, 2, '#7c94b0'); p.rect(8, 12, 3, 1, '#7c94b0');
    p.ellipse(4, 11, 4, 4, '#6a3a28'); p.ellipse(3, 10, 2, 2, '#a05c38'); p.rect(2, 10, 2, 2, '#ffd840'); p.px(2, 11, '#201020'); p.poly([[2, 8], [-1, 1], [5, 7]], '#e8d8b8'); p.px(0, 3, '#ffffff'); p.rect(0, 14, 3, 1, '#e8d8b8');
  });
  const rug = (f) => makeSprite(27, 19, (p) => { // op zijn rug, met spartelende poten
    p.ellipse(14, 12, 10, 6, '#3c4860'); p.ellipse(14, 10, 9, 5, '#c08860'); p.ellipse(13, 9, 6, 3, '#e0b080'); for (const x of [8, 12, 16, 20]) { p.rect(x, 7, 1, 7, '#8c5838'); const u = (f + x / 4) % 2 ? 2 : -1; p.line(x, 6, x + u, 1, '#20182c'); }
    p.ellipse(3, 13, 3, 3, '#6a3a28'); p.line(1, 11, 3, 13, '#ffffff'); p.line(3, 11, 1, 13, '#ffffff');
  });
  const L = [zij(0), zij(1)], B = [rug(0), rug(1)]; return { left: L, right: L.map(spiegel), stun: B };
}

// ---------- giftige paddenstoel ----------
export const zwam = () => [0, 1].map((f) => makeSprite(21, 21, (p) => {
  const y = f ? 2 : 0; p.rect(7, 10 + y, 8, 10 - y, '#d8c8b8'); p.rect(7, 10 + y, 2, 10 - y, '#fff4e4'); p.rect(13, 10 + y, 2, 10 - y, '#a08c94'); p.rect(6, 18, 10, 2, '#a08c94');
  p.ellipse(10, 6 + y, 10, 6 - (f ? 1 : 0), '#8c2050'); p.rect(0, 7 + y, 21, 3, '#8c2050'); p.ellipse(9, 5 + y, 8, 4, '#cc3868'); p.ellipse(7, 3 + y, 4, 1, '#ff80a0'); p.rect(1, 10 + y, 19, 1, '#50102c');
  for (const [a, b] of [[3, 6], [9, 3], [15, 5], [11, 7]]) { p.rect(a, b + y, 3, 2, '#c8ffe8'); p.px(a, b + y, '#ffffff'); }
  p.rect(8, 12 + y, 2, 2, '#201020'); p.rect(12, 12 + y, 2, 2, '#201020'); p.line(7, 11 + y, 9, 12 + y, '#604850'); p.line(14, 11 + y, 12, 12 + y, '#604850'); if (f) p.ellipse(11, 17, 1, 1, '#401828'); else p.rect(9, 16, 4, 1, '#401828');
}));
export const spore = () => makeSprite(7, 7, (p) => { p.ellipse(3, 3, 3, 3, '#58c8a0'); p.ellipse(2, 2, 1, 1, '#e8fff4'); });
export const kluit = () => makeSprite(9, 8, (p) => { p.ellipse(4, 4, 4, 3, '#7a5840'); p.ellipse(3, 3, 2, 1, '#b08c64'); p.px(6, 5, '#4a3024'); });

// ---------- Barend: een reusachtige mol met een bril en een kroon ----------
export function barend() {
  const hoop = (f) => makeSprite(46, 22, (p) => { p.ellipse(22, 14, 21, 7, '#3c2830'); p.ellipse(22, 11, 17, 7, '#5c4038'); p.ellipse(20, 9, 13, 5, '#80604c'); for (let i = 0; i < 16; i++) { const x = 4 + hash(i, f, 3) * 36, y = 5 + hash(i, f, 4) * 12; p.rect(x, y, 4, 3, '#a07c5c'); p.rect(x, y + 2, 4, 1, '#4c3430'); } }, { outline: false });
  const lijf = ({ mond = 0, arm = 0, dicht = false }) => makeSprite(58, 56, (p) => {
    const V = '#4c4258', VD = '#30283c', VL = '#6c6080', VH = '#9488a8', R = '#f0909c', RD = '#b85868', RL = '#ffc0c4';
    p.ellipse(29, 50, 27, 5, '#3c2830'); p.ellipse(29, 48, 24, 5, '#6c4c40');
    p.ellipse(29, 33, 19, 20, VD); p.ellipse(28, 32, 18, 19, V); p.ellipse(24, 26, 12, 13, VL); p.ellipse(29, 41, 11, 10, '#8c7c98'); p.ellipse(28, 40, 9, 8, '#b0a0b8');
    for (let i = 0; i < 46; i++) { const a = hash(i, 1, 5) * 6.28, r = hash(i, 2, 5), x = 28 + Math.cos(a) * r * 17, y = 32 + Math.sin(a) * r * 17; if (y > 33 && Math.abs(x - 29) < 11) continue; p.rect(x, y, 1, 2, x < 26 && y < 30 ? VH : i % 2 ? VD : VL); } // vacht
    for (const s of [-1, 1]) { // graafklauwen
      const X = (v, w = 1) => (s < 0 ? 29 - v - w : 29 + v), u = arm ? -14 : 0; p.rect(X(15, 7), 30 + u * 0.6, 7, 10, V); p.rect(X(15, 7), 30 + u * 0.6, 7, 2, VL); p.ellipse(X(22, 0), 41 + u, 6, 6, RD); p.ellipse(X(22, 0) - 1, 40 + u, 5, 5, R); p.px(X(22, 0) - 3, 37 + u, RL);
      for (let k = 0; k < 4; k++) { const cx = X(22, 0) - 6 + k * 4; if (arm) { p.poly([[cx, 36 + u], [cx + 3, 36 + u], [cx + 1, 29 + u]], '#f4ecd8'); p.px(cx + 1, 31 + u, '#ffffff'); } else { p.poly([[cx, 44], [cx + 3, 44], [cx + 1, 51]], '#f4ecd8'); p.px(cx + 1, 46, '#ffffff'); } }
    }
    for (const s of [-1, 1]) { p.ellipse(29 + s * 7, 22, 6, 6, '#e8b030'); p.ellipse(29 + s * 7, 22, 5, 5, dicht ? V : '#d8f0f8'); if (dicht) p.rect(26 + s * 7, 22, 6, 1, VD); else { p.rect(28 + s * 7 - s, 21, 3, 4, '#201020'); p.px(28 + s * 7 - s, 21, '#ffffff'); p.line(25 + s * 7, 18, 27 + s * 7, 20, '#ffffff'); } p.line(29 + s * 3, 14, 29 + s * 12, 13 - (dicht ? 0 : 1) + (s < 0 ? 0 : 0), VD); p.line(29 + s * 3, 15, 29 + s * 12, 13, VD); }
    p.rect(27, 21, 4, 1, '#e8b030'); // dikke bril, want een mol ziet slecht
    p.ellipse(29, 30, 6, 4, RD); p.ellipse(28, 29, 5, 3, R); p.ellipse(27, 28, 2, 1, RL); p.px(27, 31, '#80303c'); p.px(31, 31, '#80303c');
    for (const s of [-1, 1]) { p.line(29 + s * 9, 30, 29 + s * 17, 28, '#c8bcd0'); p.line(29 + s * 9, 32, 29 + s * 17, 33, '#c8bcd0'); }
    if (mond) { p.ellipse(29, 37, 5, 3, '#401020'); p.rect(27, 38, 4, 2, '#d85068'); } else p.rect(25, 36, 9, 1, '#401020'); p.rect(26, 35, 3, 3, '#fffdf0'); p.rect(30, 35, 3, 3, '#fffdf0');
    p.poly([[17, 14], [16, 2], [22, 8], [29, 0], [36, 8], [42, 2], [41, 14]], '#e8a820'); p.poly([[19, 12], [18, 6], [23, 10], [29, 3], [33, 9], [33, 12]], '#ffe070'); p.rect(17, 12, 25, 3, '#b87418'); p.rect(17, 12, 25, 1, '#ffd040'); for (const [x, c] of [[21, '#e83848'], [28, '#48b8e8'], [35, '#58c858']]) { p.rect(x, 12, 3, 2, c); p.px(x, 12, '#ffffff'); }
  });
  return { hoop: [hoop(0), hoop(1), hoop(2)], sta: lijf({}), gooi: lijf({ arm: 1, mond: 1 }), au: lijf({ dicht: true, mond: 1 }), blij: lijf({ dicht: true }) };
}

// ---------- het zwaard, in 24 standen ----------
const N = 24, zw = {};
export function zwaard(hoek, scherp = false) { // hoek in radialen: waar de punt heen wijst; het handvat zit in het midden van het plaatje
  const i = ((Math.round(hoek / (Math.PI * 2) * N) % N) + N) % N, key = i + (scherp ? 's' : ''); if (zw[key]) return zw[key];
  const a = i / N * Math.PI * 2, c = canvas(60, 60), p = new Pen(c.getContext('2d')), ux = Math.cos(a), uy = Math.sin(a), at = (r, s) => [30 + ux * r - uy * s, 30 + uy * r + ux * s];
  for (let r = -4; r < 22; r += 0.4) for (let s = -5; s <= 5; s += 0.4) {
    const w = r > 18 ? (22 - r) * 0.5 : 2; let k = null;
    if (r < 3) { if (Math.abs(s) < (r < -2.6 ? 1.6 : 1.1)) k = r < -2.6 ? '#8c70e4' : Math.floor(r) % 2 ? '#5038a4' : '#40c8a8'; } // paarse greep met groen koord
    else if (r < 6 && Math.abs(s) < 5 && Math.abs(r - 3.6 - Math.abs(s) * 0.36) < 1.1) k = Math.abs(s) < 1 ? '#f8c830' : s < 0 ? '#8c70e4' : '#5038a4'; // gebogen stootplaat met een gouden steen
    else if (r >= 4 && Math.abs(s) < w) k = scherp ? (s < -0.6 ? '#ffffff' : s < 0.7 ? '#70e0ff' : '#4878d8') : (s < -0.6 ? '#ffffff' : s < 0.7 ? '#a0c8f0' : '#7084b8');
    if (k) p.px(...at(r, s).map((v) => Math.floor(v)), k);
  }
  outlineCanvas(c); return zw[key] = c;
}
export const steenMetZwaard = () => makeSprite(28, 36, (p, w, h, x) => { p.ellipse(13, 28, 13, 7, '#3a2c34'); p.ellipse(12, 26, 11, 6, '#6c5658'); p.ellipse(10, 24, 7, 3, '#98807c'); p.rect(11, 22, 5, 3, '#20141c'); x.save(); x.beginPath(); x.rect(-1, -1, 30, 25); x.clip(); x.drawImage(zwaard(Math.PI / 2), -17, -25); x.restore(); for (const [a, b] of [[4, 30], [20, 27], [16, 32]]) p.rect(a, b, 3, 1, '#4c8c38'); }, { outline: false });

// ---------- dingen ----------
export const ladderOp = () => makeSprite(16, 44, (p) => { for (const x of [1, 12]) { p.rect(x, 0, 3, 44, '#8c5830'); p.rect(x, 0, 1, 44, '#c89058'); } for (let y = 3; y < 44; y += 6) { p.rect(3, y, 10, 2, '#a87040'); p.rect(3, y, 10, 1, '#e0a868'); } });
export const ladderNeer = () => makeSprite(30, 24, (p) => { p.ellipse(15, 13, 14, 10, '#6c5650'); p.ellipse(14, 12, 13, 9, '#90786c'); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28; p.rect(14 + Math.cos(a) * 12, 12 + Math.sin(a) * 8, 3, 2, i % 2 ? '#b8a08c' : '#54423e'); } p.ellipse(15, 13, 10, 6, '#0a060c'); for (const x of [10, 18]) { p.rect(x, 2, 2, 16, '#a87040'); p.rect(x, 2, 1, 16, '#e0a868'); } for (const y of [5, 10, 15]) p.rect(12, y, 6, 1, '#c89058'); });
export const poort = (soort, open) => makeSprite(58, 46, (p) => {
  for (const x of [0, 47]) { p.rect(x, 4, 11, 42, '#5c4c54'); p.rect(x, 4, 3, 42, '#8c7880'); p.rect(x + 9, 4, 2, 42, '#34282e'); for (let y = 11; y < 46; y += 8) p.rect(x, y, 11, 1, '#34282e'); p.rect(x - 1, 0, 13, 5, '#7c6870'); p.rect(x - 1, 0, 13, 1, '#b8a4a8'); }
  p.rect(10, 1, 38, 6, '#64504c'); p.rect(10, 1, 38, 1, '#a88c80'); p.poly([[29, -1], [35, 8], [23, 8]], '#e8b030'); p.poly([[29, 0], [31, 7], [25, 7]], '#ffe070');
  for (let x = 13; x < 46; x += 6) { const h = open ? 7 : 38; p.rect(x, 7, 3, h, '#4c5468'); p.rect(x, 7, 1, h, '#a0acc0'); if (open) p.poly([[x, 14], [x + 3, 14], [x + 1, 18]], '#a0acc0'); } if (!open) for (const y of [16, 32]) { p.rect(11, y, 36, 3, '#4c5468'); p.rect(11, y, 36, 1, '#8c98ac'); }
  if (soort === 'slot' && !open) { p.rect(22, 20, 14, 13, '#b87818'); p.rect(22, 20, 14, 2, '#ffe070'); p.ellipse(29, 25, 2, 2, '#301808'); p.rect(28, 26, 3, 5, '#301808'); }
});
export const lampjes = (n, aan) => makeSprite(n * 8, 7, (p) => { for (let i = 0; i < n; i++) { p.rect(i * 8, 0, 6, 6, '#34282e'); p.rect(i * 8 + 1, 1, 4, 4, i < aan ? '#70ffb0' : '#702830'); if (i < aan) p.px(i * 8 + 1, 1, '#ffffff'); } });
export const hendel = (aan) => makeSprite(22, 22, (p) => { p.rect(3, 14, 16, 8, '#5c5468'); p.rect(3, 14, 16, 2, '#a098ac'); p.rect(3, 20, 16, 2, '#383044'); p.rect(8, 15, 6, 2, '#181020'); p.line(11, 15, aan ? 18 : 4, 5, '#c0c8d8'); p.line(12, 15, aan ? 19 : 5, 5, '#707c94'); p.ellipse(aan ? 18 : 4, 4, 3, 3, aan ? '#48c868' : '#d83848'); p.px(aan ? 17 : 3, 3, '#ffffff'); });
export const lichtzwam = (aan) => makeSprite(26, 28, (p) => { const c = aan ? ['#1c9c90', '#48e8d0', '#c8fff4'] : ['#3c3858', '#585080', '#7c74a4']; p.rect(10, 13, 7, 14, '#a898b8'); p.rect(10, 13, 2, 14, '#dcd0e8'); p.rect(15, 13, 2, 14, '#706084'); p.ellipse(13, 9, 12, 8, c[0]); p.rect(1, 9, 25, 5, c[0]); p.ellipse(12, 7, 10, 6, c[1]); p.ellipse(9, 4, 4, 2, c[2]); p.rect(2, 14, 23, 1, '#282040'); for (const [a, b] of [[4, 9], [12, 6], [18, 10]]) p.rect(a, b, 3, 2, c[2]); p.rect(3, 22, 3, 5, '#a898b8'); p.ellipse(4, 21, 3, 2, c[1]); if (!aan) { p.rect(10, 17, 2, 1, '#282040'); p.rect(14, 17, 2, 1, '#282040'); } else { p.rect(10, 16, 2, 2, '#282040'); p.rect(14, 16, 2, 2, '#282040'); p.rect(11, 20, 4, 1, '#282040'); } });
export const kist = (open) => makeSprite(24, 20, (p) => { p.rect(1, 8, 22, 12, '#9c5c2c'); for (const y of [12, 16]) p.rect(1, y, 22, 1, '#6a3a1c'); p.rect(1, 8, 22, 1, '#d89858'); if (open) { p.rect(1, 0, 22, 6, '#6a3a1c'); p.rect(2, 1, 20, 4, '#3c1c10'); p.rect(2, 6, 20, 4, '#1c0c0c'); p.rect(4, 7, 16, 2, '#ffd850'); } else { p.ellipse(12, 6, 11, 5, '#b06c34'); p.rect(1, 5, 22, 4, '#b06c34'); p.rect(4, 2, 14, 1, '#e8a868'); p.rect(1, 8, 22, 1, '#4a2410'); } for (const x of [1, 20]) p.rect(x, open ? 8 : 3, 3, open ? 12 : 17, '#e0a828'); p.rect(10, 7, 5, 5, '#ffe070'); p.rect(12, 9, 1, 2, '#4a2410'); });
export const kruik = (k) => makeSprite(13, 15, (p) => { const [a, b, c] = [['#8c4828', '#c07040', '#f0b080'], ['#30587c', '#5088ac', '#a0d0e4'], ['#6a3c74', '#9c60a4', '#dca4e0']][k]; p.ellipse(6, 9, 6, 5, a); p.ellipse(5, 8, 5, 4, b); p.rect(3, 1, 7, 4, b); p.rect(2, 0, 9, 2, a); p.rect(2, 0, 9, 1, c); p.rect(2, 6, 2, 3, c); p.rect(1, 9, 11, 1, c); for (let x = 2; x < 11; x += 3) p.px(x, 10, a); });
export const wortels = () => makeSprite(34, 58, (p) => { for (const [x, c, s] of [[8, '#3c2418', 9], [22, '#3c2418', 8], [15, '#4c3020', 7], [4, '#5c3a24', 1], [12, '#7c5434', 2], [20, '#5c3a24', 3], [27, '#7c5434', 4], [9, '#6c4830', 6], [15, '#9c7044', 5]]) for (let y = 0; y < 57; y++) { const X = x + Math.sin(y * 0.16 + s * 2) * 5; p.rect(X, y, 4, 1, c); p.px(X, y, shade(c, 0.25)); p.px(X + 3, y, shade(c, -0.35)); } for (const [x, y] of [[4, 12], [24, 20], [10, 34], [27, 44], [16, 50]]) { p.rect(x, y, 4, 2, '#4c8c38'); p.px(x + 1, y - 1, '#80c050'); } });
export const sleutel = () => makeSprite(16, 9, (p) => { p.ellipse(4, 4, 4, 4, '#e0a020'); p.ellipse(4, 4, 2, 2, '#3c1c0c'); p.rect(8, 3, 8, 2, '#e0a020'); p.rect(8, 3, 8, 1, '#ffe880'); p.rect(11, 5, 2, 3, '#e0a020'); p.rect(14, 5, 2, 2, '#e0a020'); p.px(2, 2, '#ffffff'); });
export const bord = () => makeSprite(20, 20, (p) => { p.rect(9, 10, 3, 10, '#6a3a1c'); p.rect(0, 0, 20, 12, '#a06838'); p.rect(0, 0, 20, 1, '#e0a868'); p.rect(0, 11, 20, 1, '#5c3018'); for (const y of [3, 6, 8]) p.rect(3, y, y === 8 ? 8 : 14, 1, '#4a2410'); });
export const hartje = () => makeSprite(11, 12, (p) => { p.rect(4, 6, 4, 6, '#f8ead0'); p.ellipse(5, 4, 5, 4, '#e84050'); p.rect(0, 5, 11, 2, '#e84050'); p.rect(2, 2, 2, 2, '#ffffff'); p.rect(7, 3, 2, 2, '#ffffff'); }); // een eetbare paddenstoel: daar word je beter van
export const munt = () => makeSprite(7, 8, (p) => { p.ellipse(3, 4, 3, 3, '#f0b020'); p.rect(2, 2, 1, 4, '#fff0a0'); });
export const fakkel = () => [0, 1, 2, 3].map((f) => makeSprite(11, 24, (p) => { p.rect(4, 11, 3, 12, '#7c4826'); p.rect(4, 11, 1, 12, '#c08048'); p.rect(2, 10, 7, 3, '#54485c'); p.rect(2, 10, 7, 1, '#9088a0'); const h = [8, 10, 9, 7][f], d = [0, 1, 0, -1][f]; p.poly([[2, 10], [5 + d, 10 - h], [9, 10]], '#e85018'); p.poly([[3, 10], [5 + d, 12 - h], [8, 10]], '#ffa030'); p.rect(4, 7, 3, 3, '#fff0a0'); }));
export const zwamlicht = () => [0, 1, 2, 3].map((f) => makeSprite(13, 20, (p) => { const g = f % 2 ? '#a0fff0' : '#78f0dc'; p.rect(4, 8, 3, 12, '#c0b0cc'); p.ellipse(5, 6, 5, 4, '#28a898'); p.ellipse(4, 5, 4, 3, g); p.rect(10, 13, 2, 6, '#c0b0cc'); p.ellipse(10, 12, 2, 2, g); p.px(3, 4, '#ffffff'); }));
export const kristal = (c = ['#2868a8', '#58b0e0', '#c8f4ff']) => makeSprite(20, 22, (p) => { for (const [x, y, w, h] of [[1, 9, 5, 12], [13, 7, 6, 14], [6, 0, 7, 21]]) { p.poly([[x, y + 4], [x + w / 2, y], [x + w, y + 4], [x + w, y + h], [x, y + h]], c[0]); p.poly([[x, y + 4], [x + w / 2, y], [x + w / 2, y + h], [x, y + h]], c[1]); p.rect(x + 1, y + 5, 1, h - 7, c[2]); } });
export const druip = () => makeSprite(14, 26, (p) => { p.poly([[0, 25], [5, 1], [8, 1], [13, 25]], '#54688c'); p.poly([[1, 25], [5, 2], [6, 2], [6, 25]], '#90acc8'); for (const y of [8, 14, 20]) p.rect(6 - (y >> 2), y, 6 + (y >> 2), 1, '#38486c'); p.px(5, 4, '#e0f0f8'); });
export const steen = (k) => makeSprite(15, 11, (p) => { const [a, b, c] = [['#4c3438', '#80605c', '#b89484'], ['#303c5c', '#5c7090', '#a0b8d0'], ['#443058', '#745c8c', '#b498c8']][k]; p.ellipse(7, 6, 7, 4, a); p.ellipse(6, 5, 5, 3, b); p.ellipse(5, 3, 3, 1, c); p.line(8, 4, 10, 8, a); });
export const valsteen = () => makeSprite(15, 22, (p) => { p.poly([[1, 0], [14, 0], [8, 21], [6, 21]], '#30243e'); p.poly([[2, 1], [12, 1], [7, 19]], '#745c8c'); p.poly([[3, 1], [6, 1], [7, 15]], '#b8a0cc'); });
export const kabouterdeur = (open) => makeSprite(34, 40, (p) => {
  p.ellipse(17, 16, 16, 15, '#6a5450'); p.rect(1, 16, 32, 24, '#6a5450'); for (let i = 0; i < 9; i++) { const a = Math.PI + i / 8 * Math.PI; p.rect(17 + Math.cos(a) * 14 - 2, 16 + Math.sin(a) * 13 - 1, 4, 3, i % 2 ? '#a88c7c' : '#80685c'); } for (let y = 18; y < 40; y += 5) { p.rect(1, y, 4, 4, '#a08474'); p.rect(29, y, 4, 4, '#80685c'); }
  if (open) { p.ellipse(17, 17, 11, 11, '#ffb850'); p.rect(6, 17, 23, 23, '#ffb850'); p.ellipse(17, 19, 8, 9, '#ffe49c'); p.rect(9, 20, 17, 20, '#ffe49c'); p.rect(6, 14, 4, 26, '#7c4824'); } else { p.ellipse(17, 17, 11, 11, '#2c6c48'); p.rect(6, 17, 23, 23, '#2c6c48'); for (const x of [10, 15, 20, 25]) p.rect(x, 9, 1, 31, '#1c4830'); p.rect(6, 20, 23, 2, '#a0a8b8'); p.rect(6, 32, 23, 2, '#a0a8b8'); p.ellipse(24, 27, 2, 2, '#f8c830'); }
  p.poly([[17, 0], [21, 8], [13, 8]], '#f8c830'); p.line(16, 2, 15, 6, '#fff4b0');
});
// zachte lichtvlek om de duisternis mee weg te halen
export function gloed(r, [a, b, c]) { const g = canvas(r * 2, r * 2), x = g.getContext('2d'); for (const [k, v] of [[1, 0.22], [0.82, 0.24], [0.62, 0.27], [0.42, 0.27]]) { const q = x.createRadialGradient(r, r, 0, r, r, r * k); q.addColorStop(0, `rgba(${a},${b},${c},${v})`); q.addColorStop(0.75, `rgba(${a},${b},${c},${v * 0.7})`); q.addColorStop(1, `rgba(${a},${b},${c},0)`); x.fillStyle = q; x.fillRect(0, 0, r * 2, r * 2); } return g; }
