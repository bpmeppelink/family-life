// Zo denken de tegenstanders: ze zoeken stoten, spelen die in hun hoofd na met dezelfde natuurkunde, kiezen de beste en stoten dan net niet perfect.
import { TW, TH, R, GATEN, KOP } from './poolmaten.js';
const MIK = GATEN.map(([x, y], i) => (i % 3 === 1 ? [x, y + (y < 0 ? 5 : -5)] : [x + (x < 0 ? 6 : -6), y + (y < 0 ? 6 : -6)])); // punt in de mond van het gat
const KRACHT = [0.2, 0.32, 0.46, 0.64], PUNT = [[0, 0], [0, 0.7], [0, -0.7], [0.6, 0], [-0.6, 0]];
const vrij = (T, x0, y0, x1, y1, niet) => { const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1; return T.ballen.every((b) => { if (!b.op || niet.includes(b.n)) return true; const k = Math.max(0, Math.min(1, ((b.x - x0) * dx + (b.y - y0) * dy) / l)); return Math.hypot(b.x - x0 - dx * k, b.y - y0 - dy * k) > 2 * R - 0.4; }); };
// alle rechtstreekse kansen vanaf (x, y): hoe rechter en dichterbij, hoe hoger
export function kansen(T, x, y, mag) {
  const uit = []; for (const b of T.ballen) {
    if (!b.op || !b.n || !mag(b.n)) continue;
    MIK.forEach(([gx, gy], g) => {
      const d2 = Math.hypot(gx - b.x, gy - b.y) || 1, ux = (gx - b.x) / d2, uy = (gy - b.y) / d2, sx = b.x - ux * 2 * R, sy = b.y - uy * 2 * R, d1 = Math.hypot(sx - x, sy - y) || 1, c = ((sx - x) * ux + (sy - y) * uy) / d1; if (c < 0.2 || (g % 3 === 1 && Math.abs(uy) < 0.5)) return;
      if (sx < R - 1 || sx > TW - R + 1 || sy < R - 1 || sy > TH - R + 1 || !vrij(T, b.x, b.y, gx, gy, [0, b.n]) || !vrij(T, x, y, sx, sy, [0, b.n])) return;
      uit.push({ n: b.n, g, h: Math.atan2(sy - y, sx - x), s: (c * c * 100) / (1 + (d1 * d2) / 26000 + d2 / 420), d1, d2, c });
    });
  } return uit.sort((a, b) => b.s - a.s);
}
const gauss = (r) => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(6.2832 * r());
// denkt in stukjes (generator), zodat het beeld blijft lopen; geeft aan het eind { h, k, ex, ey } terug
export function* denk(S, P, r) {
  const T = S.T, ik = S.beurt, wit = T.get(0), mag = (n) => S.mag(ik, n); let best = null;
  if (S.afstoot) { const kop = T.ballen.filter((b) => b.n).sort((a, b) => a.x - b.x)[0]; return ruis({ h: Math.atan2(kop.y - wit.y, kop.x - wit.x), k: 0.93, ex: 0, ey: 0.15 }, P, r); }
  const proef = function* (h, k, ex, ey, plus = 0, doel = 0) {
    const e = []; const K = T.kopie((n, d) => { if (n === 'klik' && !e.r && (d.a.n === 0 || d.b.n === 0)) e.r = d.a.n || d.b.n; if (n === 'gat') e.push(d.b.n); }); K.stoot(h, k, ex, ey); for (let i = 1; K.beweegt && K.t < 9; i++) { K.stap(); if (i % 250 === 0) yield; }
    const goed = e.r && mag(e.r) && !e.includes(0), af = e.includes(8), mij = e.filter((n) => n && n !== 8 && S.vanMij(ik, n)).length, jou = e.filter((n) => n && n !== 8 && !S.vanMij(ik, n)).length; let w = goed ? 0 : -60; const wint = af && goed && mag(8); if (af) w = wint ? 500 : -900;
    if (!af) { const w0 = K.get(0); if (goed && mij) w += 70 + mij * 8 - jou * 12 + (doel && !e.includes(doel) ? -18 : 0) + (P.plaats ? Math.min(60, (kansen(K, w0.x, w0.y, (n) => S.magNa(ik, n, e))[0] || { s: 0 }).s) * P.plaats : 0); else if (w0.op) w -= jou * 25 + Math.min(70, (kansen(K, w0.x, w0.y, (n) => S.magNa(1 - ik, n, e))[0] || { s: 0 }).s) * 0.4 * (P.plaats || 0.1); }
    w += plus; if (!best || w > best.w) best = { h, k, ex, ey, w, in: goed && (mij > 0 || wint) }; return goed && (mij > 0 || wint);
  };
  const K = kansen(T, wit.x, wit.y, mag).slice(0, P.ziet); 
  for (const q of K) for (const k of P.kracht || KRACHT) {
    if (P.kracht ? false : k < 0.14 + (q.d1 + q.d2) / 2600) continue; let raak = null; for (const o of [0, 0.004, -0.004, 0.009, -0.009, 0.016, -0.016]) { if (yield* proef(q.h + o * 1.2, k, 0, 0, q.s * 0.35, q.n)) { raak = q.h + o * 1.2; break; } }
    if (raak !== null && P.effect) for (const [ex, ey] of PUNT.slice(1, 1 + P.effect)) { yield* proef(raak, k, ex, ey, q.s * 0.35 - 3, q.n); }
  }
  if (!best || !best.in) { // niets rechtstreeks: over de band, of in elk geval netjes de goede bal raken
    const hs = []; for (const b of T.ballen) if (b.op && b.n && mag(b.n)) { const a = Math.atan2(b.y - wit.y, b.x - wit.x), d = Math.hypot(b.x - wit.x, b.y - wit.y); for (const o of [0, 0.5, -0.5, 0.85, -0.85]) hs.push(a + Math.asin(Math.min(0.99, (2 * R * o) / d))); for (const [bx, by] of [[b.x, 2 * R - b.y], [b.x, 2 * (TH - R) - b.y], [2 * R - b.x, b.y], [2 * (TW - R) - b.x, b.y]]) hs.push(Math.atan2(by - wit.y, bx - wit.x)); }
    for (let i = 0; i < P.zoekt; i++) hs.push(r() * 6.2832); for (const h of hs) for (const k of [0.3, 0.52]) { yield* proef(h, k, 0, 0); }
  }
  return ruis(best || { h: r() * 6.28, k: 0.4, ex: 0, ey: 0 }, P, r);
}
const ruis = (b, P, r) => ({ ...b, h: b.h + (gauss(r) * P.fout * Math.PI) / 180, k: Math.max(0.05, Math.min(1, b.k * (1 + gauss(r) * P.fout * 0.05))) });
// waar leg je de witte neer als je hem mag plaatsen?
export function legWit(S, ik, P, r) {
  const T = S.T; let best = null; const ok = (x, y) => S.magHier(x, y);
  for (const b of T.ballen) if (b.op && b.n && S.mag(ik, b.n)) for (const [gx, gy] of MIK) { const d = Math.hypot(gx - b.x, gy - b.y), ux = (b.x - gx) / d, uy = (b.y - gy) / d; for (const a of [40, 62, 90]) for (const o of [0, 0.25, -0.25]) { const x = b.x + (ux * Math.cos(o) - uy * Math.sin(o)) * a, y = b.y + (uy * Math.cos(o) + ux * Math.sin(o)) * a; if (!ok(x, y)) continue; const k = kansen(T, x, y, (n) => S.mag(ik, n))[0]; const s = k ? k.s + r() * 30 * (P.fout || 0) : 0; if (k && (!best || s > best.s)) best = { x, y, s }; } }
  for (let i = 0; !best && i < 300; i++) { const x = R + r() * (TW - 2 * R), y = R + r() * (TH - 2 * R); if (ok(x, y)) best = { x, y, s: 0 }; } return best || { x: KOP, y: TH / 2 };
}
