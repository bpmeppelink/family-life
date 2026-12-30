// De bal, de flippers en alles waar de bal tegenaan kan. Geen beeld en geen geluid: gebeurtenissen gaan naar ev(naam, gegevens).
import { TH, BAL, DIK, WANDEN, KLEP, SLING, BUMPER, FLIP, FL, RUST, OP, KOE, KABOUTER, KIP, HOK, UFO, HOL, BOE, RIJ, START, BANEN, opBaan } from './flipperbaan.js';

export const STAP = 1 / 960; const G = 400, VMAX = 980;
const seg = (a, b, o = {}) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy; return { ax: a[0], ay: a[1], dx, dy, l, x0: Math.min(a[0], b[0]) - 10, x1: Math.max(a[0], b[0]) + 10, y0: Math.min(a[1], b[1]) - 10, y1: Math.max(a[1], b[1]) + 10, e: 0.42, ...o }; };
const VAST = [];
for (const w of WANDEN) for (let i = 1; i < w.p.length; i++) VAST.push(seg(w.p[i - 1], w.p[i], { e: w.s === 'rand' ? 0.3 : 0.42, soort: w.s }));
VAST.push(seg(...KLEP, { klep: true, e: 0.2 }));
SLING.forEach(([a, b, c], i) => { VAST.push(seg(a, b), seg(b, c), seg(a, c, { sling: i, e: 0.5 })); });
KOE.forEach(([a, b], i) => VAST.push(seg(a, b, { koe: i, e: 0.35 })));
KABOUTER.forEach(([a, b], i) => VAST.push(seg(a, b, { doel: 'kabouter', i })));
KIP.forEach(([a, b], i) => VAST.push(seg(a, b, { doel: 'kip', i })));
VAST.push(seg(...HOK, { doel: 'hok', i: 0 }));
// rooster, zodat elke stap maar een paar wanden bekijkt
const VAK = 20, vakken = new Map();
VAST.forEach((q) => { for (let j = Math.floor(q.y0 / VAK); j <= Math.floor(q.y1 / VAK); j++) for (let i = Math.floor(q.x0 / VAK); i <= Math.floor(q.x1 / VAK); i++) { const k = j * 100 + i; if (!vakken.has(k)) vakken.set(k, []); vakken.get(k).push(q); } });
const LEEG = [];

export class Tafel {
  constructor(ev, zaad = 1) { this.ev = ev || (() => {}); this.t = 0; this.zaad = zaad; this.ballen = []; this.om = [false, false, false]; this.fl = FLIP.map(() => ({ a: RUST, w: 0, op: false })); this.tril = [0, 0]; this.redden = 0; }
  kopie() { const k = new Tafel(null, this.zaad); k.t = this.t; k.ballen = this.ballen.map((b) => ({ ...b, sens: { ...b.sens } })); k.om = [...this.om]; k.fl = this.fl.map((f) => ({ ...f })); return k; }
  toeval() { this.zaad = (Math.imul(this.zaad, 1103515245) + 12345) >>> 0; return ((this.zaad >>> 8) & 0xffff) / 65536; }
  nieuw(koe = false) { const b = { x: START[0], y: START[1], vx: 0, vy: 0, m: 'vrij', sens: {}, koe, r: [1, 0, 0, 0, 1, 0, 0, 0, 1] }; this.ballen.push(b); return b; }
  opRail(b, i, s, u) { b.m = 'baan'; b.b = i; b.s = s; b.u = u; const [x, y] = opBaan(BANEN[i], s); b.x = x; b.y = y; }
  get inLanceer() { return this.ballen.find((b) => b.m === 'vrij' && b.x > 278 && b.y > 560 && Math.abs(b.vy) < 60); }
  schiet(kracht) { const b = this.inLanceer; if (!b) return false; b.vy = -(610 + 290 * kracht); return true; }
  duw(dx, dy) { for (const b of this.ballen) if (b.m === 'vrij') { b.vx += dx; b.vy += dy; } }
  stap() {
    const dt = STAP; this.t += dt;
    for (const [i, f] of this.fl.entries()) { // hoek 0 = plat, positief = omlaag
      const v = f.op && !this.dood ? -16.5 : 11, na = Math.max(OP, Math.min(RUST, f.a + v * dt)); f.w = (na - f.a) / dt; if (f.w && (na === OP || na === RUST) && f.a !== na) this.ev('aanslag', { i, op: na === OP }); f.a = na;
    }
    for (const b of this.ballen) { if (b.m === 'vrij') this.vrij(b, dt); else if (b.m === 'baan') this.baan(b, dt); }
    for (let i = 0; i < this.ballen.length; i++) for (let j = i + 1; j < this.ballen.length; j++) {
      const a = this.ballen[i], b = this.ballen[j]; if (a.m !== 'vrij' || b.m !== 'vrij') continue; const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy); if (d >= BAL * 2 || !d) continue;
      const nx = dx / d, ny = dy / d, o = (BAL * 2 - d) / 2; a.x -= nx * o; a.y -= ny * o; b.x += nx * o; b.y += ny * o; const v = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (v < 0) { const k = v * 0.95; a.vx += nx * k; a.vy += ny * k; b.vx -= nx * k; b.vy -= ny * k; if (v < -40) this.ev('ketst', { x: a.x, y: a.y, v: -v }); }
    }
    if (this.ballen.some((b) => b.weg)) { const w = this.ballen.filter((b) => b.weg); this.ballen = this.ballen.filter((b) => !b.weg); for (const b of w) this.ev('weg', { b }); }
  }
  baan(b, dt) {
    const B = BANEN[b.b], [, , , ty] = opBaan(B, b.s), klim = b.s < B.st; b.u += (G * ty * (klim ? 0.62 : 0.55) - b.u * 0.12) * dt;
    if (!klim) b.u = Math.max(95, Math.min(330, b.u)); const was = b.s; b.s += b.u * dt;
    if (was < B.st && b.s >= B.st) this.ev('baan', { i: b.b, b });
    if (b.s <= 0 && b.u < 0) { const u = b.u; b.m = 'vrij'; [b.x, b.y] = B.p[0]; b.y += 2; b.vx = 0; b.vy = Math.max(60, -u); this.ev('terug', { i: b.b }); return; }
    if (b.s >= B.len) { b.m = 'vrij'; [b.x, b.y] = B.p[B.p.length - 1]; b.vx = 0; b.vy = 70; this.ev('land', { x: b.x, y: b.y }); return; }
    const ox = b.x, oy = b.y;[b.x, b.y] = opBaan(B, b.s); b.vx = (b.x - ox) / dt; b.vy = (b.y - oy) / dt;
  }
  vrij(b, dt) {
    b.vy += G * dt; const rem = 1 - 0.1 * dt; b.vx *= rem; b.vy *= rem; let v = Math.hypot(b.vx, b.vy); if (v > VMAX) { b.vx *= VMAX / v; b.vy *= VMAX / v; }
    const oy = b.y; b.x += b.vx * dt; b.y += b.vy * dt;
    for (const q of vakken.get(Math.floor(b.y / VAK) * 100 + Math.floor(b.x / VAK)) || LEEG) {
      if (b.x < q.x0 || b.x > q.x1 || b.y < q.y0 || b.y > q.y1 || (q.koe !== undefined && this.om[q.koe])) continue;
      const k = Math.max(0, Math.min(1, ((b.x - q.ax) * q.dx + (b.y - q.ay) * q.dy) / q.l)), nx = b.x - q.ax - q.dx * k, ny = b.y - q.ay - q.dy * k, d = Math.hypot(nx, ny); if (d >= BAL + DIK || !d) continue;
      if (q.klep && (b.vy < 0 || ny > 0 || b.klep > this.t)) { b.klep = this.t + 0.05; continue; }
      this.bots(b, nx / d, ny / d, BAL + DIK - d, q);
    }
    if (b.y < 210) BUMPER.forEach(([x, y, r], i) => { const dx = b.x - x, dy = b.y - y, d = Math.hypot(dx, dy); if (d >= r + BAL || !d) return; const nx = dx / d, ny = dy / d, h = (this.toeval() - 0.5) * 0.5, c = Math.cos(h), s = Math.sin(h); b.x = x + nx * (r + BAL); b.y = y + ny * (r + BAL); const kx = nx * c - ny * s, ky = nx * s + ny * c, uit = b.vx * nx + b.vy * ny; if (uit > 60) return; const t = 0.35; b.vx = (b.vx - uit * nx) * t + kx * 290; b.vy = (b.vy - uit * ny) * t + ky * 290; this.ev('bumper', { i, x: x + nx * r, y: y + ny * r }); });
    if (b.y > 495) this.fl.forEach((f, i) => this.flipper(b, f, FLIP[i]));
    // gaten: onder de ufo en het hol van Barend
    for (const [n, p] of [['ufo', UFO], ['hol', HOL]]) { const d = Math.hypot(b.x - p[0], b.y - p[1]); if (d < 9 && b.y < p[1] + 5) { b.m = 'gat'; b.x = p[0]; b.y = p[1]; b.vx = b.vy = 0; this.ev(n, { b }); return; } }
    // ingangen van de banen
    if (b.vy < -60) BANEN.forEach((B, i) => { const [x0, x1, y] = B.in; if (oy >= y && b.y < y && b.x > x0 && b.x < x1) { this.opRail(b, i, 0, Math.hypot(b.vx, b.vy) * 0.96); this.ev('oprit', { i }); } });
    this.sensor(b, oy);
    if (b.y > TH - 14 && b.x < 276) b.weg = true; if (b.x > 278 && b.y > START[1]) { b.y = START[1]; b.vy = b.vy > 40 ? -b.vy * 0.25 : 0; b.vx = 0; }
  }
  sensor(b, oy) {
    const s = b.sens, eens = (k, ja, fn, na = 0.35) => { if (ja && !(s[k] > this.t)) { s[k] = this.t + na; fn(); } };
    if (b.y < 100) BOE.forEach(([x, y], i) => eens(`l${i}`, Math.abs(b.x - x) < 11 && Math.abs(b.y - y) < 7, () => this.ev('poort', { i })));
    if (b.y > 460 && b.y < 500) RIJ.forEach(([x, y], i) => eens(`r${i}`, Math.abs(b.x - x) < 9 && Math.abs(b.y - y) < 5, () => this.ev('rij', { i, b })));
    if (b.x < 42 && ((oy > 215) !== (b.y > 215))) this.ev('molen', { v: Math.abs(b.vy) });
    // omlopen: onderaan erin, bovenlangs eruit
    if (b.y < 250 && b.y > 236 && b.vy < 0) { if (b.x < 42) s.om = ['l', this.t]; if (b.x > 250 && b.x < 276) s.om = ['r', this.t]; }
    if (b.y < 60 && s.om && Math.abs(b.x - 150) < 12) { if (this.t - s.om[1] < 1.6) { b.vx *= 0.12; b.vy *= 0.3; this.ev('omloop', { k: s.om[0] }); } s.om = null; }
  }
  bots(b, nx, ny, o, q) {
    b.x += nx * o; b.y += ny * o; const vn = b.vx * nx + b.vy * ny; if (vn >= 0) return; const e = vn > -35 ? 0 : q.e; b.vx -= (1 + e) * vn * nx; b.vy -= (1 + e) * vn * ny; const tx = -ny, vt = b.vx * tx + b.vy * nx; b.vx -= tx * vt * 0.004; b.vy -= nx * vt * 0.004;
    if (q.sling !== undefined && vn < -45 && ny < 0.2) { const k = 270 + this.toeval() * 60; b.vx += nx * k; b.vy += ny * k - 40; this.ev('sling', { i: q.sling, x: b.x, y: b.y }); return; }
    if (q.koe !== undefined && vn < -30 && ny > 0) { this.om[q.koe] = true; this.ev('koe', { i: q.koe }); return; }
    if (q.doel && vn < -30) { this.ev('doel', { n: q.doel, i: q.i, x: b.x, y: b.y }); return; }
    if (vn < -70) this.ev('tik', { v: -vn, soort: q.soort, x: b.x - nx * BAL, y: b.y - ny * BAL });
  }
  flipper(b, f, F) {
    const c = Math.cos(f.a) * F.k, s = Math.sin(f.a), rx = b.x - F.x, ry = b.y - F.y, k = Math.max(0, Math.min(FL, rx * c + ry * s)), R = 7 - (k / FL) * 2.6, nx = rx - c * k, ny = ry - s * k, d = Math.hypot(nx, ny); if (d >= R + BAL || !d) return;
    const ux = nx / d, uy = ny / d, w = f.w * F.k, wx = -s * k * w, wy = c * k * w, vn = (b.vx - wx) * ux + (b.vy - wy) * uy; b.x += ux * (R + BAL - d); b.y += uy * (R + BAL - d); if (vn >= 0) return;
    const e = f.w < 0 ? 0.3 : vn > -60 ? 0 : 0.35; b.vx -= (1 + e) * vn * ux; b.vy -= (1 + e) * vn * uy; if (f.w < 0) this.ev('raak', { v: -vn }); else if (vn < -80) this.ev('tik', { v: -vn, soort: 'rubber', x: b.x, y: b.y });
  }
}
