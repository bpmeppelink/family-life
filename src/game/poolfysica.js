// Natuurkunde van het biljarten: ballen die glijden, gaan rollen, effect meenemen en tegen elkaar en de band stuiteren. Maten: poolmaten.js
// x naar rechts, y naar beneden, z de tafel in. Zelfde stoot geeft altijd precies dezelfde uitkomst; daar rekenen de tegenstanders op.
import { TW, TH, R, GATEN, BANDEN } from './poolmaten.js';
const GLIJ = 330, ROL = 36, TOL = 9, BOTS = 0.96, SCHUUR = 0.055, BAND = 0.8, GRIP = 0.17, D2 = 4 * R * R;
export const VMAX = 1800; // zo hard gaat een stoot op volle kracht
export const STAAT = [1, 0, 0, 0, 1, 0, 0, 0, 1];

export class Biljart {
  constructor(ev) { this.ev = ev; this.t = 0; this.ballen = []; }
  bal(n, x, y) { const b = { n, x, y, vx: 0, vy: 0, wx: 0, wy: 0, wz: 0, op: true, r: STAAT }; this.ballen.push(b); return b; }
  kopie(ev = null) { const K = new Biljart(ev); K.stil = true; K.ballen = this.ballen.map((b) => ({ ...b })); return K; }
  get(n) { return this.ballen.find((b) => b.n === n); }
  get beweegt() { return this.ballen.some((b) => b.op && (b.vx || b.vy)); }
  get snelst() { let v = 0; for (const b of this.ballen) if (b.op) v = Math.max(v, b.vx * b.vx + b.vy * b.vy); return Math.sqrt(v); }
  // hoek in radialen, kracht 0..1, (ex, ey) = waar je de witte raakt: links/rechts en onder/boven, -1..1
  stoot(hoek, kracht, ex = 0, ey = 0) {
    const b = this.get(0), v = VMAX * (0.04 + 0.96 * kracht ** 1.75), c = Math.cos(hoek), s = Math.sin(hoek), k = (1.25 * v) / R; // half van de straal uit het midden
    b.vx = c * v; b.vy = s * v; const top = ey * k; b.wx = s * top; b.wy = -c * top; b.wz = -ex * k * 0.8; return v;
  }
  // een klein stapje; geeft terug hoeveel tijd er voorbij is
  stap() {
    const B = this.ballen, vm = this.snelst, dt = Math.min(1 / 240, 1.3 / (vm || 1)); this.t += dt;
    for (const b of B) {
      if (!b.op) continue; if (b.wz) b.wz = Math.abs(b.wz) < TOL * dt ? 0 : b.wz - Math.sign(b.wz) * TOL * dt; if (!b.vx && !b.vy && !b.wx && !b.wy) continue;
      const ux = b.vx + b.wy * R, uy = b.vy - b.wx * R, u = Math.hypot(ux, uy);
      if (u > 0.5) { const du = Math.min(3.5 * GLIJ * dt, u) / 3.5, ax = (-ux / u) * du, ay = (-uy / u) * du; b.vx += ax; b.vy += ay; b.wx -= (2.5 / R) * ay; b.wy += (2.5 / R) * ax; }
      else { const v = Math.hypot(b.vx, b.vy), n = v - ROL * dt; if (n <= 0.6) { b.vx = b.vy = b.wx = b.wy = 0; continue; } b.vx *= n / v; b.vy *= n / v; b.wx = b.vy / R; b.wy = -b.vx / R; }
      b.x += b.vx * dt; b.y += b.vy * dt; if (!this.stil) this.draai(b, dt);
    }
    for (let i = 0; i < B.length; i++) { const a = B[i]; if (!a.op) continue; const am = a.vx || a.vy; for (let j = i + 1; j < B.length; j++) { const b = B[j]; if (!b.op || !(am || b.vx || b.vy)) continue; const dx = b.x - a.x; if (dx > 14 || dx < -14) continue; const dy = b.y - a.y; if (dx * dx + dy * dy < D2) this.bots(a, b, dt); } }
    for (const b of B) if (b.op && (b.x < R + 1 || b.x > TW - R - 1 || b.y < R + 1 || b.y > TH - R - 1)) this.rand(b);
    return dt;
  }
  bots(a, b, dt) {
    // eerst terug naar het moment van raken, anders klopt de hoek niet
    const rx = b.x - a.x, ry = b.y - a.y, ux = b.vx - a.vx, uy = b.vy - a.vy, q = ux * ux + uy * uy, p = rx * ux + ry * uy; let s = 0;
    if (p < 0) { const D = p * p - q * (rx * rx + ry * ry - D2); s = Math.min(dt * 1.5, (p + Math.sqrt(Math.max(0, D))) / q); if (s < 0) s = 0; a.x -= a.vx * s; a.y -= a.vy * s; b.x -= b.vx * s; b.y -= b.vy * s; }
    let nx = b.x - a.x, ny = b.y - a.y; const d = Math.hypot(nx, ny) || 1; nx /= d; ny /= d; if (d < 2 * R) { const o = (2 * R - d) / 2 + 0.0005; a.x -= nx * o; a.y -= ny * o; b.x += nx * o; b.y += ny * o; }
    const vn = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
    if (vn > 0) {
      const jn = ((1 + BOTS) / 2) * vn, tx = -ny, ty = nx, vt = (a.vx - b.vx) * tx + (a.vy - b.vy) * ty + R * (a.wz + b.wz), jt = Math.max(-SCHUUR * jn, Math.min(SCHUUR * jn, vt / 7));
      a.vx -= jn * nx + jt * tx; a.vy -= jn * ny + jt * ty; b.vx += jn * nx + jt * tx; b.vy += jn * ny + jt * ty; a.wz -= (2.5 / R) * jt; b.wz -= (2.5 / R) * jt;
      if (this.ev) this.ev('klik', { a, b, v: vn, x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
    }
    if (s) { a.x += a.vx * s; a.y += a.vy * s; b.x += b.vx * s; b.y += b.vy * s; }
  }
  rand(b) {
    for (let i = 0; i < 6; i++) { const g = GATEN[i], d = Math.hypot(b.x - g[0], b.y - g[1]); if (d < g[3] || (d < 40 && (b.x < -15 || b.x > TW + 15 || b.y < -15 || b.y > TH + 15))) { b.op = false; if (this.ev) this.ev('gat', { b, i, v: Math.hypot(b.vx, b.vy) }); return; } }
    for (const [x0, y0, x1, y1] of BANDEN) {
      const dx = x1 - x0, dy = y1 - y0, k = Math.max(0, Math.min(1, ((b.x - x0) * dx + (b.y - y0) * dy) / (dx * dx + dy * dy))); let nx = b.x - x0 - dx * k, ny = b.y - y0 - dy * k; const d = Math.hypot(nx, ny); if (d >= R || !d) continue; nx /= d; ny /= d;
      const vn = b.vx * nx + b.vy * ny; b.x += nx * (R - d); b.y += ny * (R - d); if (vn >= 0) continue;
      const e = BAND - 0.12 * Math.min(1, -vn / 900), tx = -ny, ty = nx, vt = b.vx * tx + b.vy * ty - R * b.wz, jn = -(1 + e) * vn, jt = Math.max(-GRIP * jn, Math.min(GRIP * jn, (-vt * 2) / 7));
      b.vx += jn * nx + jt * tx; b.vy += jn * ny + jt * ty; b.wz -= (2.5 / R) * jt; b.wx *= 0.55; b.wy *= 0.55;
      if (this.ev) this.ev('band', { b, v: -vn, x: b.x - nx * R, y: b.y - ny * R });
    }
  }
  draai(b, dt) { const w = Math.hypot(b.wx, b.wy, b.wz) * dt; if (w < 1e-5) return; const k = dt / w, x = b.wx * k, y = b.wy * k, z = b.wz * k, c = Math.cos(w), s = Math.sin(w), q = 1 - c, d = [c + x * x * q, x * y * q - z * s, x * z * q + y * s, x * y * q + z * s, c + y * y * q, y * z * q - x * s, x * z * q - y * s, y * z * q + x * s, c + z * z * q], m = b.r; b.r = [0, 3, 6].flatMap((i) => [0, 1, 2].map((j) => d[i] * m[j] + d[i + 1] * m[3 + j] + d[i + 2] * m[6 + j])); }
  rolUit(max = 14) { const t = this.t; let n = 0; while (this.beweegt && this.t - t < max && n++ < 20000) this.stap(); return this; }
}
