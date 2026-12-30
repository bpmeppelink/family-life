// De sterren na een spelletje: eerst drie lege kuiltjes, dan tuimelen de gouden sterren er een voor een in. Tekening: scripts/spel_ster.py
import { canvas, hash } from './pix.js';
import vel from '../images/spel/ster.webp';
const VEL = typeof Image === 'undefined' ? null : Object.assign(new Image(), { src: vel });
const MAAT = { groot: [52, 0], midden: [34, 52], klein: [16, 86] }, STANDEN = 8, KUIL = 8;
const WACHT = 0.3, VAL = 0.34, START = 0.15;  // seconden tussen de sterren, hoe lang een ster valt, en tot de eerste
export const VALT = (i) => START + i * WACHT; // dan begint hij te vallen
export const LAND = (i) => START + i * WACHT + VAL; // dan ligt ster i op zijn plek
export const STERTIJD = LAND(2) + 0.1;
export const REGEN = LAND(2) + 0.4; // foutloos: dan trekt er een regenboog over de drie sterren (PERFECT)
const FONKEL = ['#ffffff', '#fff8b8', '#ffe868', '#fcc830'];
// stand 0-7 = een halve draai, 8 = leeg kuiltje, 9 = leeg kuiltje op licht hout of papier; z en zy rekken hem uit
export function ster(x, maat, stand, cx, cy, z = 1, zy = z) { const [m, y] = MAAT[maat], w = Math.round(m * z), h = Math.round(m * zy); x.drawImage(VEL, stand * m, y, m, m, Math.round(cx - w / 2), Math.round(cy - h / 2), w, h); }
export const kuil = (x, maat, cx, cy) => ster(x, maat, KUIL, cx, cy);
export const vonk = (x, cx, cy, s, c = '#ffffff') => { cx = Math.round(cx); cy = Math.round(cy); x.fillStyle = c; x.fillRect(cx - s, cy, s * 2 + 1, 1); x.fillRect(cx, cy - s, 1, s * 2 + 1); if (s > 2) { x.fillStyle = '#ffffff'; x.fillRect(cx - 1, cy - 1, 3, 3); } };
// een ster in regenboogkleuren: de tekening blijft, alleen de kleur schuift in schuine banen van hele pixels voorbij
const BOOG = ['#ff4868', '#ff8c28', '#ffdc28', '#48d850', '#30c8f0', '#5878ff', '#c058f8']; let boogDoek;
export function regenster(x, maat, cx, cy, t, deel = 1, z = 1, zy = z) { // deel = hoe ver de regenboog al over de ster is getrokken
  const m = MAAT[maat][0], c = (boogDoek ||= canvas(52, 52)), g = c.getContext('2d'), b = Math.max(3, Math.round(m / 7)), w = Math.round(m * z), h = Math.round(m * zy); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, 52, 52); ster(g, maat, 0, m / 2, m / 2);
  g.globalCompositeOperation = 'color'; const s = Math.floor(t * m * 0.45), v = m * 1.5 * deel;
  for (let y = 0; y < m; y++) for (let k = 0; k < v - (y >> 1); k++) { g.fillStyle = BOOG[Math.floor(((((k + (y >> 1) - s) % (b * 7)) + b * 7) % (b * 7)) / b)]; g.fillRect(k, y, 1, 1); }
  g.globalCompositeOperation = 'destination-in'; ster(g, maat, 0, m / 2, m / 2); x.drawImage(c, 0, 0, m, m, Math.round(cx - w / 2), Math.round(cy - h / 2), w, h);
}
// "Perfect!" valt letter voor letter in beeld, elke letter een eigen kleur die langzaam verspringt
export function perfectTekst(x, t, cx, cy, maat = 34) {
  if (t < REGEN) return; x.save(); x.font = `${maat}px "Jersey 15"`; x.textAlign = 'left'; const w = 'Perfect!', b = [...w].map((l) => x.measureText(l).width); let a = cx - b.reduce((p, q) => p + q, 0) / 2;
  [...w].forEach((l, i) => { const u = (t - REGEN - i * 0.05) / 0.22; if (u > 0) { const y = Math.round(cy - (u < 1 ? (1 - u * u) * 26 : Math.max(0, Math.sin(t * 5 - i * 0.6)) * 2)), q = Math.round(a); x.fillStyle = '#2a1410'; for (const [i2, j2] of [[2, 0], [-2, 0], [0, 2], [0, -2], [1, 1], [-1, 1], [0, 3]]) x.fillText(l, q + i2, y + j2); x.fillStyle = BOOG[(i + Math.floor(t * 5)) % 7]; x.fillText(l, q, y); } a += b[i]; }); x.restore();
}
// je beste resultaat als plaatje voor een menu: drie sterretjes, in regenboog als je het spel ooit foutloos deed
const besteBeeld = {}; export function beste(n, perfect) {
  if (!VEL || !VEL.complete) return ''; return besteBeeld[n + (perfect ? 'p' : '')] ||= (() => { const c = canvas(48, 16), x = c.getContext('2d'); for (let i = 0; i < 3; i++) if (i >= n) ster(x, 'klein', KUIL + 1, 8 + i * 16, 8); else if (perfect) regenster(x, 'klein', 8 + i * 16, 8, i * 0.7); else ster(x, 'klein', 0, 8 + i * 16, 8); return c.toDataURL(); })();
}
let glansDoek; // een baan licht die schuin over de ster trekt
function glans(x, maat, cx, cy, u) {
  const m = MAAT[maat][0], c = (glansDoek ||= canvas(52, 52)), g = c.getContext('2d'); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, 52, 52); ster(g, maat, 0, m / 2, m / 2);
  g.globalCompositeOperation = 'source-in'; g.fillStyle = '#ffffff'; const at = Math.round(-m * 0.6 + u * m * 2.2), b = Math.max(2, Math.round(m / 9)); g.beginPath();
  for (let y = 0; y < m; y++) { const a = at - (y >> 1); g.rect(a, y, b, 1); g.rect(a + b + 2, y, 1, 1); } g.fill();
  x.globalAlpha *= 0.75; x.drawImage(c, 0, 0, m, m, Math.round(cx - m / 2), Math.round(cy - m / 2), m, m); x.globalAlpha /= 0.75;
}
// stralen achter drie sterren; hele pixels, dus geen wazige randen
function stralen(x, cx, cy, t, r, k) { x.fillStyle = '#ffe890'; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6 + t * 0.35; x.globalAlpha = k * (i % 2 ? 0.13 : 0.24); x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); x.lineTo(cx + Math.cos(a + 0.24) * r, cy + Math.sin(a + 0.24) * r); x.fill(); } x.globalAlpha = 1; }
// n = hoeveel sterren je hebt; t = seconden sinds het eindscherm begon
export function sterren(x, t, n, { cx, cy, maat = 'groot', tussen = 58, boog = 9, straal = 0, licht = false, perfect = false }) {
  if (!VEL || !VEL.complete) return; const m = MAAT[maat][0], q = m / 52, P = [0, 1, 2].map((i) => [cx + (i - 1) * tussen, cy - (i === 1 ? boog : 0)]); x.save(); x.imageSmoothingEnabled = false;
  if (straal && n === 3 && t > LAND(2)) stralen(x, cx, cy, t, straal, Math.min(1, (t - LAND(2)) * 3));
  P.forEach(([a, b], i) => { const k = Math.min(1, Math.max(0, (t - i * 0.05) * 8)); if (k > 0) ster(x, maat, KUIL + licht, a, b, k); });
  P.forEach(([a, b], i) => {
    if (i >= n) return; const u = (t - START - i * WACHT) / VAL, na = t - LAND(i); if (u <= 0) return;
    if (u < 1) { // valt van boven en van buiten naar binnen, groot en tuimelend
      const v = u * u, z = 2 - v, fx = a + (i - 1) * 40 * q * (1 - v), fy = b - 95 * q * (1 - v), st = Math.floor(u * STANDEN * 1.999) % STANDEN;
      for (let j = 3; j > 0; j--) { const w = Math.max(0, u - j * 0.09) ** 2; vonk(x, a + (i - 1) * 40 * q * (1 - w) + (hash(i, j, 3) - 0.5) * 18 * q, b - 95 * q * (1 - w), 4 - j, FONKEL[j]); }
      ster(x, maat, st, fx, fy, z); return;
    }
    if (na < 0.28) { const r = (18 + na * 110) * q; x.globalAlpha = 1 - na / 0.28; x.fillStyle = '#fff8b8'; for (let j = 0; j < 40; j++) { const h = j * Math.PI / 20; x.fillRect(Math.round(a + Math.cos(h) * r), Math.round(b + Math.sin(h) * r * 0.8), 2, 2); } x.globalAlpha = 1; } // schokgolf
    const s = na < 0.3 ? Math.sin(na * 32) * 0.2 * (1 - na / 0.3) : 0; const rb = perfect ? (t - REGEN - i * 0.12) / 0.3 : 0; if (rb > 0) { const j = rb < 1 ? Math.sin(rb * Math.PI) * 0.16 : 0; regenster(x, maat, a, b, t, Math.min(1, rb), 1 + j); if (rb < 1.6) for (let q2 = 0; q2 < 7; q2++) { const h = hash(i, q2, 11) * 6.283, d = (16 + rb * 26) * q; vonk(x, a + Math.cos(h) * d, b + Math.sin(h) * d, rb < 0.9 ? 2 : 1, BOOG[q2]); } } else ster(x, maat, 0, a, b, 1 + s, 1 - s); // landt met een veertje
    if (na < 0.06) { x.globalCompositeOperation = 'lighter'; ster(x, maat, 0, a, b, 1 + s, 1 - s); x.globalCompositeOperation = 'source-over'; }
    if (na < 0.6) for (let j = 0; j < 9; j++) { const h = hash(i, j, 7) * 6.283, d = (22 + hash(i, j, 8) * 44) * q * (1 - (1 - na / 0.6) ** 2), g = 40 * na * na * q; x.globalAlpha = Math.min(1, (0.6 - na) * 4); vonk(x, a + Math.cos(h) * d, b + Math.sin(h) * d * 0.8 + g, na < 0.25 ? 2 : na < 0.45 ? 1 : 0, FONKEL[j % 4]); } x.globalAlpha = 1;
    const o = t - STERTIJD - 0.1 - i * 0.12, p = ((o % 1.8) + 1.8) % 1.8; if (o > 0 && p < 0.4) glans(x, maat, a, b, p / 0.4);
    for (let j = 0; j < 2; j++) { const f = (t * 1.1 + hash(i, j, 9)) % 1, k = Math.floor(t * 1.1 + hash(i, j, 9)); if (na > 0.4 && f < 0.35) vonk(x, a + (hash(i * 3 + j, k, 4) - 0.5) * 42 * q, b + (hash(i * 3 + j, k, 5) - 0.5) * 38 * q, Math.round(Math.sin(f / 0.35 * Math.PI) * (q > 0.8 ? 4 : 3))); }
  });
  x.restore();
}
