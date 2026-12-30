// Letters van Kommando Kip: het pixelletter van het spel, met harde randen, een verloop in banen en een donkere omlijning. Elke letter wordt een keer gemaakt.
import { canvas } from './pix.js';
const STIJL = { // banen van boven naar beneden
  goud: ['#fffff0', '#fff6a8', '#ffe048', '#ffb820', '#f88010', '#c84808'], wit: ['#ffffff', '#ffffff', '#ffffff', '#e8ecf8', '#c8d0e8', '#a8b4d8'], rood: ['#fff0c0', '#ffb060', '#ff6830', '#e83018', '#b01410', '#780810'],
  groen: ['#ffffe0', '#e0ff90', '#98f048', '#50c828', '#289020', '#146020'], blauw: ['#ffffff', '#c8f4ff', '#78d8ff', '#38a0f0', '#2068c8', '#183c90'], staal: ['#ffffff', '#e8f0f8', '#b8c4d8', '#e0e8f0', '#8898b4', '#58688c'], grijs: ['#b8b8c0', '#a8a8b4', '#9898a8', '#888898', '#787888', '#686878'],
};
const bak = new Map();
function glyf(c, m, st) {
  const k = c + m + st; let g = bak.get(k); if (g) return g; const r = m >= 40 ? 2 : 1, d = canvas(m * 1.2 + 12, m * 1.5 + 8), x = d.getContext('2d', { willReadFrequently: true }); x.font = `${m}px "Jersey 15"`; x.textBaseline = 'alphabetic'; const w = Math.max(1, Math.round(x.measureText(c).width)), W = w + r * 2 + 2, H = Math.round(m * 1.2) + r * 2 + 2, by = Math.round(m * 0.9) + r;
  x.fillStyle = '#fff'; x.fillText(c, r + 1, by); const i = x.getImageData(0, 0, W, H), o = canvas(W, H), y = o.getContext('2d'), uit = y.createImageData(W, H), aan = (a, b) => a >= 0 && b >= 0 && a < W && b < H && i.data[(b * W + a) * 4 + 3] > 110, top = by - m * 0.66, B = STIJL[st].map((h) => [1, 3, 5].map((q) => parseInt(h.slice(q, q + 2), 16)));
  for (let b = 0; b < H; b++) for (let a = 0; a < W; a++) { let kl = null; if (aan(a, b)) { const u = Math.max(0, Math.min(5, Math.floor(((b - top) / (m * 0.68)) * 6))); kl = m < 16 ? B[Math.min(3, u)] : B[u]; } else { let rand = false; for (let q = -r; q <= r && !rand; q++) for (let p = -r; p <= r; p++) if (aan(a - p, b - q) || (q > 0 && aan(a - p, b - q - r))) { rand = true; break; } if (rand) kl = [32, 12, 20]; } if (kl) { const n = (b * W + a) * 4; uit.data[n] = kl[0]; uit.data[n + 1] = kl[1]; uit.data[n + 2] = kl[2]; uit.data[n + 3] = 255; } }
  y.putImageData(uit, 0, 0); g = { c: o, w, by, r }; bak.set(k, g); return g;
}
export const breed = (s, m) => [...String(s)].reduce((a, c) => a + glyf(c, m, 'wit').w + (m >= 40 ? 2 : 1), 0);
// lijn: 0 = links, 0.5 = midden, 1 = rechts. los(i) geeft per letter een eigen verschuiving [dx, dy, schaal]
export function schrijf(x, s, px, py, m = 15, st = 'wit', lijn = 0, los = null) { s = String(s); let a = Math.round(px - breed(s, m) * lijn); [...s].forEach((c, i) => { const g = glyf(c, m, st); if (c !== ' ') { if (los) { const [dx, dy, z = 1] = los(i); if (z > 0) x.drawImage(g.c, Math.round(a - g.r - 1 + dx - (g.c.width * (z - 1)) / 2), Math.round(py - g.by + dy - (g.c.height * (z - 1)) / 2), Math.round(g.c.width * z), Math.round(g.c.height * z)); } else x.drawImage(g.c, a - g.r - 1, Math.round(py) - g.by); } a += g.w + (m >= 40 ? 2 : 1); }); }
