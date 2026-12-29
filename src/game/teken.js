// Gereedschap voor de meubels en wanden in huis: vlakken met licht van linksboven, houtnerf, stof, metaal, glas en paneeldeurtjes.
// Alles in hele pixels en vaste kleurstappen, zodat het 16-bit blijft.
import { hash, hex, mix, vnoise } from './pix.js';

const DARK = [30, 16, 48], LIGHT = [255, 246, 214];
const ramps = new Map();
// kleurverloop in negen stappen: schaduw wordt koeler, licht wordt warmer. Stap 4 is de kleur zelf.
export function ramp(c) {
  const key = String(c); if (ramps.has(key)) return ramps.get(key);
  c = hex(c); const r = [-0.68, -0.48, -0.31, -0.15, 0, 0.14, 0.3, 0.5, 0.74].map((k) => (k < 0 ? mix(c, DARK, -k) : mix(c, LIGHT, k)));
  ramps.set(key, r); return r;
}
export const step = (r, v) => r[Math.max(0, Math.min(8, Math.round(v)))];
export const tone = (c, k) => step(ramp(c), 4 + k);
// een vlak per pixel: fn(i, j) geeft een kleur of niets
export function vlak(p, x, y, w, h, fn) { x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const c = fn(i, j, w, h); if (c) p.px(x + i, y + j, c); } }
const inRound = (i, j, w, h, r) => { const dx = Math.max(r - i - 0.5, i + 0.5 - (w - r), 0), dy = Math.max(r - j - 0.5, j + 0.5 - (h - r), 0); return dx * dx + dy * dy <= r * r + 0.1; };
// zacht kussen of beklede vorm
export function kussen(p, x, y, w, h, c, { r = 2, stof = 0.5, k = 0, seed = 1 } = {}) {
  const R = ramp(c);
  vlak(p, x, y, w, h, (i, j) => {
    if (!inRound(i, j, w, h, r)) return null;
    const u = ((i + 0.5) / w) * 2 - 1, v = ((j + 0.5) / h) * 2 - 1; let l = 4.7 + k - v * 0.9 - u * 0.5 - 1.3 * (u ** 6 + Math.max(0, v) ** 5);
    if (j === 0) l += 1.3; if (j === h - 1) l -= 0.9; return step(R, l + (hash(x + i, y + j, seed) - 0.5) * stof * 1.6);
  });
}
// planken met nerf; staand (v) of liggend
export function hout(p, x, y, w, h, c, { v = false, plank = 5, seed = 1, k = 0, glans = true } = {}) {
  const R = ramp(c);
  vlak(p, x, y, w, h, (i, j) => {
    const a = v ? i : j, b = v ? j : i, n = Math.floor(a / plank), l = a - n * plank; let q = 4 + k + (hash(n, seed, 31) - 0.5) * 1.3;
    if (plank < 40 && l === plank - 1) q -= 1.7; else if (plank < 40 && l === 0) q += 0.7;
    const g = vnoise(b, n * 13 + l * 4.2, 7, seed + 40); if (g > 0.7) q -= 1; else if (g < 0.22) q += 0.7;
    if (glans && j === 0) q += 1.6; return step(R, q);
  });
}
// gewoon vlak met een lichte bovenrand, donkere onderrand en een zacht verloop
export function plaat(p, x, y, w, h, c, { k = 0, d = 1, rand = true } = {}) {
  const R = ramp(c); vlak(p, x, y, w, h, (i, j) => { let q = 4.4 + k - (j / Math.max(1, h - 1)) * d; if (rand) { if (j === 0) q += 1.6; else if (i === 0) q += 0.9; if (j === h - 1 && h > 2) q -= 1.4; else if (i === w - 1) q -= 1; } return step(R, q); });
}
// paneeldeurtje: omlijsting met een verdiept vlak, en een knopje
export function deurtje(p, x, y, w, h, c, { knop = 'r', metaal = '#d8b25c', glas = null, k = 0 } = {}) {
  plaat(p, x, y, w, h, c, { k, d: 0.8 }); const X = x + 2, Y = y + 2, W = w - 4, H = h - 4;
  if (W > 1 && H > 1) {
    if (glas) glas(X, Y, W, H); else vlak(p, X, Y, W, H, (i, j) => tone(c, k + (j === 0 || i === 0 ? -1.7 : j === H - 1 || i === W - 1 ? 1.4 : 0.35)));
  }
  if (knop) { const kx = knop === 'r' ? x + w - 2 : knop === 'l' ? x + 1 : x + (w >> 1), ky = y + (h >> 1); p.px(kx, ky, tone(metaal, 2)); p.px(kx, ky + 1, tone(metaal, -2)); }
}
export function lade(p, x, y, w, h, c, { metaal = '#d8b25c', k = 0, breed = 4 } = {}) {
  plaat(p, x, y, w, h, c, { k, d: 0.6 }); if (h > 3) { const kx = x + ((w - breed) >> 1), ky = y + (h >> 1) - (h > 4 ? 0 : 1); p.rect(kx, ky, breed, 1, tone(metaal, 2)); p.rect(kx, ky + 1, breed, 1, tone(metaal, -3)); }
}
// ronde staaf of pijp
export function buis(p, x, y, w, h, c, { liggend = false, k = 0 } = {}) {
  const R = ramp(c); vlak(p, x, y, w, h, (i, j) => { const u = w === 1 && !liggend ? 0.4 : ((liggend ? j : i) + 0.5) / (liggend ? h : w); return step(R, 4 + k + 2.4 - Math.abs(u - 0.32) * 6.4); });
}
export function bol(p, cx, cy, rx, ry, c, { k = 0, stof = 0, glans = true, seed = 1 } = {}) {
  const R = ramp(c), x0 = Math.floor(cx - rx), y0 = Math.floor(cy - ry);
  for (let y = y0; y <= cy + ry + 0.5; y++) for (let x = x0; x <= cx + rx + 0.5; x++) {
    const u = (x + 0.5 - cx) / rx, v = (y + 0.5 - cy) / ry, d = u * u + v * v; if (d > 1) continue;
    const z = Math.sqrt(1 - d), l = z * 0.6 - u * 0.42 - v * 0.62; let q = 2.2 + k + l * 4 + (hash(x, y, seed) - 0.5) * stof; if (glans && l > 0.96) q += 2; p.px(x, y, step(R, q));
  }
}
// vloeiend blad van steen: donker graniet of licht marmer
export function steen(p, x, y, w, h, c, { seed = 3, ader = 0.5 } = {}) {
  const R = ramp(c); vlak(p, x, y, w, h, (i, j) => { const n = hash(x + i, y + j, seed), a = Math.abs(vnoise(i + j * 0.7, j * 1.6, 6, seed) - 0.5); let q = 4; if (a < 0.035 * ader * 2) q += 1.6; if (n > 0.93) q += 1.8; else if (n < 0.1) q -= 1; if (j === 0) q += 1.6; return step(R, q); });
}
// ruit met schuine glans en iets erachter
export function ruit(p, x, y, w, h, c = '#7fb0bc') { const R = ramp(c); vlak(p, x, y, w, h, (i, j) => { const d = (i + j) % 11; return step(R, 4 - (j / h) * 1.4 + (d < 2 ? 2.2 : d === 3 ? 1.4 : 0) - (j === 0 || i === 0 ? 1.6 : 0)); }); }
export function vaas(p, x, y, w, h, c) { bol(p, x + w / 2, y + h * 0.62, w / 2, h * 0.4, c); buis(p, x + w / 2 - w / 4, y, w / 2, h * 0.35, c); p.rect(x + w / 2 - w / 4 - 0.5, y, w / 2 + 1, 1, tone(c, 3)); }
