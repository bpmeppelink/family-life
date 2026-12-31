// Hoe een zwaardslag eruitziet: uithalen, zwaaien met een lichtspoor, de klap en hoe een vijand reageert.
// Alleen beeld: wat een slag doet (schade, bereik, tempo) staat in grotten.js.
import * as T from './grotart.js';
import { canvas } from './pix.js';
import { KITS } from './kleren.js';
import { HOOFDEN } from './hoofden.js';
import { held } from './held.js';

const UIT = 0.05, ZWAAI = 0.12, NA = 0.26, TERUG = 0.36; // uithalen, zwaaien, nazwaaien en terug naar rust (s, vanaf het begin van de slag)
const RUSTHOEK = { down: 2.1, up: -1.05, left: 2.6, right: 0.55 }, RUSTHAND = { down: [-7, -9], up: [7, -9], left: [-3, -8], right: [3, -8] };
const SPAT = { slijm: ['#78c848', '#b8f070', '#4c8c38'], vleermuis: ['#a870d0', '#e0b8ff', '#5c3880'], kever: ['#ffe060', '#ffffff', '#c8a060'], zwam: ['#f07068', '#ffe8d0', '#a83c58'], barend: ['#fff0a0', '#ffffff', '#c09870'] };
const uit3 = (k) => 1 - (1 - k) ** 3, tussen = (a, b, k) => a + (b - a) * Math.max(0, Math.min(1, k));
const draai = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;

export class Slag {
  constructor(caves) { this.c = caves; this.leeg(); }
  leeg() { this.t = 9; this.reeks = 0; this.sinds = 9; this.stop = 0; this.inslag = []; this.weg = []; this.cijfer = []; }
  // een nieuwe slag; elke derde achter elkaar is een hele draai
  begin(hoek, kant) { this.reeks = this.sinds < 0.75 ? (this.reeks + 1) % 3 : 0; this.sinds = 0; this.t = 0; this.hoek = hoek; this.kant = kant; this.rond = this.reeks === 2; this.boog = this.rond ? Math.PI * 2 : 3.1; this.van = hoek - kant * (this.rond ? Math.PI : 1.55); }
  get bezig() { return this.t < TERUG; }
  get zwaait() { return this.t < NA; }
  get ver() { return uit3(Math.max(0, Math.min(1, (this.t - UIT) / ZWAAI))); } // hoe ver de zwaai is, 0 tot 1
  // stand van het zwaard: [hoek, hand x, hand y]
  stand(dir) {
    const r = RUSTHOEK[dir], [rx, ry] = RUSTHAND[dir]; if (!this.bezig) return [r, rx, ry]; const h = this.hoek, k = this.kant;
    const a = this.t < UIT ? this.van - k * 0.4 * uit3(this.t / UIT) : tussen(this.van - k * 0.4, this.van + k * this.boog, this.ver) + k * 0.12 * Math.max(0, (this.t - UIT - ZWAAI) / 0.1 > 1 ? 1 : (this.t - UIT - ZWAAI) / 0.1), hx = Math.cos(a) * 6 + Math.cos(h) * 3, hy = -11 + Math.sin(a) * 4 + Math.sin(h) * 3;
    if (this.t < NA) return [a, hx, hy]; const q = (this.t - NA) / (TERUG - NA), e = q * q * (3 - 2 * q); return [draai(a, r, e), tussen(hx, rx, e), tussen(hy, ry, e)];
  }
  // Frans stapt in de slag: even naar achteren en dan naar voren; alleen het plaatje schuift
  get stap() { if (!this.zwaait) return [0, 0]; const d = this.t < UIT ? -1.5 * this.t / UIT : tussen(-1.5, 4, this.ver) * (1 - Math.max(0, (this.t - 0.18) / (NA - 0.18))); return [Math.round(Math.cos(this.hoek) * d), Math.round(Math.sin(this.hoek) * d * 0.7)]; }
  // bij de draai kijkt Frans even alle kanten op
  kijk(dir) { if (!this.rond || !this.zwaait || this.ver <= 0 || this.ver > 0.97) return dir; const a = this.van + this.kant * this.boog * this.ver, x = Math.cos(a), y = Math.sin(a); return Math.abs(x) > Math.abs(y) ? (x > 0 ? 'right' : 'left') : y > 0 ? 'down' : 'up'; }

  // ---------- de klap ----------
  klap(m, n, hard, dood) {
    const g = this.c.g, a = this.hoek, S = SPAT[m.k], y = m.y - Math.min(22, m.r) - m.z * 0.6, groot = dood || this.rond || m.k === 'barend';
    this.stop = Math.max(this.stop, hard ? 0.03 : dood ? 0.075 : groot ? 0.06 : 0.045); m.deuk = hard ? 0.4 : 1; m.duwX = Math.cos(a);
    this.inslag.push({ x: m.x - Math.cos(a) * 3, y, a: a + this.kant * 1.1, t: 0, r: hard ? 9 : groot ? 17 : 13, hard });
    this.cijfer.push({ x: m.x + (Math.random() - 0.5) * 8, y: m.y - m.hoog - 6, n: String(n), t: 0, c: hard ? '#a8b8cc' : groot ? '#ffe060' : '#ffffff', b: groot && !hard });
    for (let i = 0; i < (dood ? 14 : 8); i++) { const u = a + (Math.random() - 0.5) * 1.5, v = 60 + Math.random() * (dood ? 120 : 90); g.particles.push({ x: m.x, y, vx: Math.cos(u) * v, vy: Math.sin(u) * v * 0.7 - 30, t: 0.25 + Math.random() * 0.25, c: hard ? (i % 2 ? '#ffffff' : '#ffd860') : S[i % 3] }); }
  }
  // het zwaard raakt een voorwerp of de rotswand
  tegen(x, y, kleuren, r = 10) {
    this.stop = Math.max(this.stop, 0.03); this.inslag.push({ x, y, a: this.hoek + this.kant * 1.1, t: 0, r, hard: r < 9 });
    for (let i = 0; i < 6; i++) { const u = this.hoek + Math.PI + (Math.random() - 0.5) * 2.2, v = 40 + Math.random() * 60; this.c.g.particles.push({ x, y, vx: Math.cos(u) * v, vy: Math.sin(u) * v * 0.7 - 25, t: 0.2 + Math.random() * 0.2, c: kleuren[i % kleuren.length] }); }
  }
  // het einde van een vijand: slijmen en zwammen gaan doormidden, vleermuizen en kevers tuimelen weg
  einde(m, im) { this.weg.push({ im, x: m.x, y: m.y - m.z, a: this.hoek, t: 0, heel: m.k === 'vleermuis' || m.k === 'kever', w: im.width, h: im.height }); }
  // indeuken en terugveren
  vorm(m) { if (!(m.deuk > 0)) return [1, 1, 0]; const d = m.deuk * m.deuk, w = Math.cos((1 - m.deuk) * 11) * d * (m.k === 'barend' ? 0.12 : 0.27); return [1 + w, 1 - w * 0.8, Math.round((m.duwX || 0) * d * 4)]; }

  // geeft true terug zolang het beeld heel even stilstaat op een klap
  update(dt) {
    for (const q of this.inslag) q.t += dt; this.inslag = this.inslag.filter((q) => q.t < 0.16); for (const q of this.cijfer) q.t += dt; this.cijfer = this.cijfer.filter((q) => q.t < 0.75);
    if (this.stop > 0) { this.stop -= dt; return true; }
    this.t += dt; this.sinds += dt; for (const q of this.weg) q.t += dt; this.weg = this.weg.filter((q) => q.t < 0.42); for (const m of this.c.mobs) if (m.deuk > 0) m.deuk = Math.max(0, m.deuk - dt * 3.6); return false;
  }

  // ---------- tekenen ----------
  // Frans zijn arm en zwaard; px en py is de plek van zijn voeten op het scherm
  arm(c, px, py, dir, scherp) {
    const [a, x, y] = this.stand(dir), [sx, sy] = this.stap, X = Math.round(px + sx), Y = Math.round(py + sy), hx = Math.round(x), hy = Math.round(y); let im = T.zwaard(a, scherp);
    if (this.zwaait && this.ver > 0 && this.ver < 0.93) im = this.wit(im);
    c.drawImage(im, X + hx - 30, Y + hy - 30);
    if (this.bezig) { // van schouder naar hand, in de kleren en de huidkleur van wie je bent
      const s = dir === 'left' ? 1 : dir === 'right' ? -1 : hx < 0 ? -4 : 4, n = 7, pak = this.c.g.kast.cur, K = KITS[pak === 'blauw' && held.id !== 'frans' ? held.id : pak], [H, HD] = K.hand || (HOOFDEN[held.id] ? HOOFDEN[held.id].huid : ['#f4c49c', '#e8b088']), mouw = pak === 'blauw' && held.id === 'frans' ? ['#5078b8', '#2c4470'] : [K.stof[0], K.stof[1]]; for (let i = 0; i <= n; i++) { const q = i / n, u = X + Math.round(s + (hx - s) * q), v = Y + Math.round(-16 + (hy + 16) * q); c.fillStyle = '#1c1830'; c.fillRect(u - 2, v - 2, 5, 5); }
      for (let i = 0; i <= n; i++) { const q = i / n, u = X + Math.round(s + (hx - s) * q), v = Y + Math.round(-16 + (hy + 16) * q); c.fillStyle = q < (K.lang ? 0.85 : 0.55) ? mouw[K.effen ? 0 : 1 - i % 2] : HD; c.fillRect(u - 1, v - 1, 3, 3); } c.fillStyle = H; c.fillRect(X + hx - 1, Y + hy - 1, 3, 3);
    }
  }
  wit(im) { const w = this._w ||= new Map(); if (!w.has(im)) { const c = canvas(im.width, im.height), x = c.getContext('2d'); x.drawImage(im, 0, 0); x.globalAlpha = 0.6; x.drawImage(T.wit(im, '#ffffff'), 0, 0); w.set(im, c); } return w.get(im); }
  // wat wegvliegt, tussen de andere beeldjes
  restjes(out) {
    for (const q of this.weg) out.push({ base: q.y + 2, z: 1, drawFn: (c, cx, cy) => {
      const k = q.t / 0.42, x = q.x - cx, y = q.y - cy, im = q.t < 0.05 ? T.wit(q.im) : q.im, v = uit3(k) * 26; c.save(); c.globalAlpha = k > 0.6 ? (1 - k) / 0.4 : 1;
      if (q.heel) { c.translate(Math.round(x + Math.cos(q.a) * v), Math.round(y - q.h / 2 + Math.sin(q.a) * v * 0.7 - Math.sin(k * Math.PI) * 12)); c.rotate(Math.round(k * 10) * 0.6 * (Math.cos(q.a) < 0 ? -1 : 1)); c.drawImage(im, -Math.round(q.w / 2), -Math.round(q.h / 2)); } else {
        for (const s of [-1, 1]) { c.save(); c.translate(Math.round(x + Math.cos(q.a) * v * 0.5 + s * v * 0.45), Math.round(y - q.h / 2 + 2 - (s < 0 ? Math.sin(k * Math.PI) * 9 : Math.sin(k * Math.PI) * 4))); c.rotate(s * Math.round(k * 6) * 0.16); c.beginPath(); if (s < 0) { c.moveTo(-40, -40); c.lineTo(5, -40); c.lineTo(-5, 40); c.lineTo(-40, 40); } else { c.moveTo(40, -40); c.lineTo(5, -40); c.lineTo(-5, 40); c.lineTo(40, 40); } c.clip(); c.drawImage(im, -Math.round(q.w / 2), -Math.round(q.h / 2)); c.restore(); }
      } c.restore(); } });
  }
  // het lichtspoor, de inslag en de cijfers; na het donker, zodat het oplicht
  boven(c, cx, cy, px, py, scherp) {
    const nu = this.ver; if (this.zwaait && nu > 0) { // sikkel: breed en wit bij het zwaard, smal en gekleurd aan de staart
      const [sx, sy] = this.stap, X = Math.round(px + sx + Math.cos(this.hoek) * 3), Y = Math.round(py + sy - 11 + Math.sin(this.hoek) * 3), tot = this.boog * nu, dooft = Math.max(0, (this.t - UIT - ZWAAI * 0.7) / (NA - UIT - ZWAAI * 0.7)), R = this.rond ? 31 : 29, rand = scherp ? '#40dcf8' : '#8068e8', midden = scherp ? '#c0f4ff' : '#d0d4ff';
      for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
        const r = Math.hypot(i, j * 1.12); if (r > R || r < 12) continue; let q = (Math.atan2(j * 1.12, i) - this.van) * this.kant; q = ((q % 6.2832) + 6.2832) % 6.2832; if (q > tot) continue; const kop = q / this.boog - dooft * 1.02; if (kop < 0 || q / tot < 0.12) continue; const z = Math.min(1, kop / (1 - dooft * 0.6)), b = 2 + 13 * z * (1 - dooft * 0.75); if (r < R - b) continue;
        if (z < 0.3 && (i + j) % 2) continue; const e = (R - r) / b; c.fillStyle = e < 0.14 || z < 0.35 ? rand : e < 0.5 && z > 0.6 ? '#ffffff' : midden; c.globalAlpha = e > 0.72 ? 0.45 : 0.92; c.fillRect(X + i, Y + j, 1, 1);
      } c.globalAlpha = 1;
    }
    for (const q of this.inslag) { // een ster met een lange streep in de richting van de slag
      const k = q.t / 0.16, x = Math.round(q.x - cx), y = Math.round(q.y - cy), l = q.r * (k < 0.25 ? 0.6 + k * 1.6 : 1), d = Math.max(0, 3.2 * (1 - k)); for (const [u, f, w] of [[q.a, 1.5, 1], [q.a + Math.PI / 2, 0.8, 0.8], [q.a + 0.8, 0.55, 0.6], [q.a - 0.8, 0.55, 0.6]]) for (const s of [-1, 1]) for (let r = k * l * 0.8; r < l * f; r++) { const b = Math.max(1, Math.round(d * w * (1 - r / (l * f)) * 2)); c.fillStyle = r < l * f * 0.55 ? '#ffffff' : q.hard ? '#a8c8f0' : '#ffe880'; c.fillRect(Math.round(x + Math.cos(u) * r * s - b / 2), Math.round(y + Math.sin(u) * r * s - b / 2), b, b); }
    }
    c.textAlign = 'center'; for (const q of this.cijfer) { const k = q.t / 0.75, z = (q.b ? 15 : 12) * (q.t < 0.07 ? 0.6 + q.t * 13 : Math.max(1, 1.5 - (q.t - 0.07) * 5)), x = Math.round(q.x - cx), y = Math.round(q.y - cy - uit3(k) * 15); c.font = `${Math.round(z)}px "Jersey 15", monospace`; c.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1; c.fillStyle = '#100c18'; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1]]) c.fillText(q.n, x + a, y + b); c.fillStyle = q.c; c.fillText(q.n, x, y); } c.globalAlpha = 1;
  }
  lichten(p) { const l = []; if (this.zwaait && this.ver > 0) l.push([p.x + Math.cos(this.hoek) * 14, p.y - 11 + Math.sin(this.hoek) * 14, 58, [150, 160, 170]]); for (const q of this.inslag) l.push([q.x, q.y, 46, [200, 170, 110]]); return l; }
}
