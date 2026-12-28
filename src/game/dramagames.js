// Spannende minigames bij de grote gebeurtenissen: sluipen, op de loer liggen, zoeken met een zaklamp en het zeil op de toren.
// vrij = geen sterren of munten; wegtikken telt als mislukt.
import { MiniGames } from './minigames.js';
import { canvas, makeSprite, Pen, hash, hex } from './pix.js';
import { WALK_FRAMES } from './sprites.js';
import boom from '../images/spel/perenboom.webp';
import dak from '../images/spel/zeil.webp';
import wolken from '../images/spel/wolken.webp';
import zoek from '../images/spel/zoek.webp';
import zoekLos from '../images/spel/zoek-los.webp';
import henkSloot from '../images/spel/henk-sloot.webp';
import { kwameMan } from './kwameart.js';
import { thief } from './inbreker.js';
import { mate } from './band.js';
import { farmer as henkMan } from './henk.js';

const W = 264, H = 176;
const beeld = (src) => (typeof Image === 'undefined' ? null : Object.assign(new Image(), { src }));
const BOOM = beeld(boom), ZEIL = beeld(dak), WOLK = beeld(wolken); // de nachtboom is aangeleverd (scripts/perenboom.py), het torendak komt uit scripts/zeil.py
const ZOEK = beeld(zoek), ZOEKLOS = beeld(zoekLos), SLOOT = beeld(henkSloot); // scripts/spel_zoek.py: links het weiland in lamplicht, rechts bij nacht
const DING = { schaap: [0, 0, 38, 28], pop: [38, 0, 40, 48], kikker: [78, 0, 18, 14], hoed: [0, 48, 34, 20], laars: [34, 48, 26, 26] };
const layer = (draw) => { const c = canvas(W, H); draw(new Pen(c.getContext('2d')), c.getContext('2d')); return c; };
const word = (x, t, px, py, size, col, align = 'center') => { x.font = `${size}px "Jersey 15"`; x.textAlign = align; x.fillStyle = '#100c18'; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1]]) x.fillText(t, px + a, py + b); x.fillStyle = col; x.fillText(t, px, py); };
const free = (m, G) => { G.vrij = true; G.quit = () => { m.finish(0, G.weg || 'Dat ging mis!', 0); return true; }; return G; };
// getrapte lichtkring in een donkere laag, zonder zachte overgangen
const dark = (x, spots, alpha) => {
  const c = dark.c ||= canvas(W, H), g = c.getContext('2d'); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, H); g.fillStyle = `rgba(8,8,28,${alpha})`; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'destination-out';
  for (const [k, a] of [[1, 0.35], [0.82, 0.5], [0.62, 1]]) for (const s of spots) { g.fillStyle = `rgba(0,0,0,${a})`; if (s.r) { const r = s.r * k; for (let j = -r | 0; j <= r; j++) { const w = Math.round(Math.sqrt(Math.max(0, r * r - j * j))); g.fillRect(Math.round(s.x) - w, Math.round(s.y) + j, w * 2, 1); } } else { g.beginPath(); const [a0, b0, c0] = s.tri, my = (b0[1] + c0[1]) / 2; g.moveTo(a0[0], a0[1]); g.lineTo(b0[0], my + (b0[1] - my) * k); g.lineTo(c0[0], my + (c0[1] - my) * k); g.fill(); } }
  x.drawImage(c, 0, 0);
};

// ---------- het zeil: een doek dat echt plooit ----------
const BLAUW = ['#0c1c48', '#143070', '#1c4898', '#2c64b8', '#4488d4', '#70b0ec', '#acd8fa'].map(hex), GRIJS = ['#28303c', '#3c4858', '#566478', '#748498', '#94a4b4', '#b4c0cc', '#d8e0e8'].map(hex), RASTER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const bolt = () => { const r = Math.random() < 0.5, grens = (b) => (r ? [218 + b * 0.27, 262] : [2, 68 - b * 0.36]); let a = r ? 246 : 26, b = 0; const l = [[a, b]]; while (b < 114) { b += 5 + Math.random() * 9; const [p, q] = grens(b); a = Math.max(p, Math.min(q, a + (Math.random() - 0.5) * 22)); l.push([a, Math.min(116, b)]); } return l; }; // naast het dak, nooit ervoor
let fist; const VUIST = () => fist ||= makeSprite(17, 15, (p) => { // een hand die aan een touw trekt
  p.rect(7, 0, 3, 15, '#c8a468'); for (let y = 0; y < 15; y += 3) p.rect(7, y, 3, 1, '#8c683c'); p.rect(3, 4, 11, 7, '#f0c098'); p.rect(3, 4, 11, 1, '#ffe0c0'); for (const y of [6, 8]) p.rect(3, y, 8, 1, '#c07c58'); p.rect(11, 5, 3, 5, '#e0a47c'); p.rect(13, 6, 4, 5, '#c83830'); p.rect(13, 6, 4, 1, '#f07868');
});
// R = de ringen, Q = de vier hoeken in rust. Het resultaat tekent het zeil en geeft terug waar de ringen nu zitten.
function cloak(R, Q) {
  const NU = 20, NV = 14, cv = canvas(W, H), g = cv.getContext('2d'), im = g.createImageData(W, H), D = im.data, sh = canvas(W, H), sg = sh.getContext('2d'), si = sg.createImageData(W, H), pts = [], base = (u, v) => { const [a, b, c, d] = Q; return [0, 1].map((k) => (a[k] * (1 - u) + b[k] * u) * (1 - v) + (d[k] * (1 - u) + c[k] * u) * v); };
  return (x, t, lift, tear, away, rust) => {
    const at = (u, v) => { // plek en hoogte van een punt van het doek
      let [a, b] = base(u, v), z = (Math.sin(u * 9 + v * 4 - t * 5) + Math.sin(u * 4 - v * 7 - t * 3.4) * 0.8) * 1.8 * rust, dx = 0, dy = 0;
      const vast = Math.min(1, 4 * Math.min(...R.map((r, i) => (lift[i] ? 9 : Math.hypot(u - r.u, v - r.v))))); z *= vast;
      R.forEach((r, i) => { if (!lift[i]) return; const d = Math.hypot((u - r.u) * 1.15, v - r.v), w = Math.max(0, 1 - d / 0.62) ** 1.6 * lift[i], wv = Math.sin(d * 13 - t * 13 + i * 2); dx += (r.u < 0.4 ? 10 : r.u > 0.6 ? -14 : 3) * w + wv * 4 * w; dy += (r.v ? -40 : -13) * w + Math.cos(d * 11 - t * 15 + i) * 6 * w; z += (6 + wv * 7) * w; });
      if (away) { const q = away * away; dx += -150 * q - 30 * away * (1 - v); dy += -90 * q + Math.sin(u * 6 + away * 9) * 14 * Math.min(1, away * 2); z += Math.sin(u * 8 + v * 5 - t * 14) * 7; } return [a + dx, b + dy - z * 0.8, z];
    };
    D.fill(0); si.data.fill(0); pts.length = 0; for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) pts.push(at(i / NU, j / NV));
    const licht = pts.map((q, n) => { const i = n % (NU + 1), j = Math.floor(n / (NU + 1)), l = pts[j * (NU + 1) + Math.max(0, i - 1)], r = pts[j * (NU + 1) + Math.min(NU, i + 1)], o = pts[Math.max(0, j - 1) * (NU + 1) + i], u = pts[Math.min(NV, j + 1) * (NU + 1) + i]; return 0.5 + (r[2] - l[2]) * 0.085 - (u[2] - o[2]) * 0.06; });
    const scheur = [[0.3, 0.3], [0.66, 0.45], [0.42, 0.68]].slice(0, tear), tri = (A, B, C, back) => {
      const [p, q, r] = [pts[A[0]], pts[B[0]], pts[C[0]]], det = (q[1] - r[1]) * (p[0] - r[0]) + (r[0] - q[0]) * (p[1] - r[1]); if (Math.abs(det) < 0.01) return; const pal = back ? GRIJS : BLAUW;
      for (let y = Math.max(0, Math.floor(Math.min(p[1], q[1], r[1]))); y <= Math.min(H - 1, Math.ceil(Math.max(p[1], q[1], r[1]))); y++) for (let X = Math.max(0, Math.floor(Math.min(p[0], q[0], r[0]))); X <= Math.min(W - 1, Math.ceil(Math.max(p[0], q[0], r[0]))); X++) {
        const a = ((q[1] - r[1]) * (X - r[0]) + (r[0] - q[0]) * (y - r[1])) / det, b = ((r[1] - p[1]) * (X - r[0]) + (p[0] - r[0]) * (y - r[1])) / det, c = 1 - a - b; if (a < -0.02 || b < -0.02 || c < -0.02) continue;
        const u = a * A[1] + b * B[1] + c * C[1], v = a * A[2] + b * B[2] + c * C[2]; if (scheur.some(([e, f], k) => { const s = Math.abs(v - f) * 5.5, w = 0.034 * (1 - s) * (0.7 + 0.6 * hash(Math.floor(v * 40), k)); return s < 1 && Math.abs(u - e - (v - f) * 0.4) < w; })) continue;
        const zoom = Math.min(u, 1 - u) * 1.3 < 0.022 || Math.min(v, 1 - v) < 0.026, vouw = Math.abs(u - 0.333) < 0.006 || Math.abs(u - 0.666) < 0.006 || Math.abs(v - 0.5) < 0.008;
        let s = a * licht[A[0]] + b * licht[B[0]] + c * licht[C[0]] + (zoom ? 0.16 : 0) - (vouw ? 0.12 : 0); s = Math.max(0, Math.min(6, Math.floor(s * 6 + RASTER[(y & 3) * 4 + (X & 3)] / 20 + 0.1))); const col = pal[s], n = (y * W + X) * 4; D[n] = col[0]; D[n + 1] = col[1]; D[n + 2] = col[2]; D[n + 3] = 255;
        const hoog = Math.max(2, (a * p[2] + b * q[2] + c * r[2]) * 0.8 + 3) | 0, m = ((Math.min(H - 1, y + hoog)) * W + Math.min(W - 1, X + 3)) * 4; si.data[m + 3] = 120;
      }
    };
    for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const n = (a, b) => [(j + b) * (NU + 1) + i + a, (i + a) / NU, (j + b) / NV], A = n(0, 0), B = n(1, 0), C = n(1, 1), E = n(0, 1), [p, q, r] = [pts[A[0]], pts[B[0]], pts[C[0]]], back = (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]) < 0; tri(A, B, C, back); tri(A, C, E, back); }
    // donkere rand om het doek
    for (let y = 1; y < H - 1; y++) for (let X = 1; X < W - 1; X++) { const n = (y * W + X) * 4; if (D[n + 3] === 0 && (D[n + 7] === 255 || D[n - 1] === 255 || D[n + 3 + W * 4] === 255 || D[n + 3 - W * 4] === 255)) { D[n] = 10; D[n + 1] = 14; D[n + 2] = 34; D[n + 3] = 254; } }
    if (!away) { sg.putImageData(si, 0, 0); x.drawImage(sh, 0, 0); } g.putImageData(im, 0, 0); x.drawImage(cv, 0, 0); return R.map((r) => { const q = at(r.u + (r.u === 0 ? 0.03 : r.u === 1 ? -0.03 : 0), r.v ? 0.97 : 0.03); return [q[0], q[1]]; });
  };
}

Object.assign(MiniGames.prototype, {
  // ---------- drie uur 's nachts: met de koekenpan door je eigen huis ----------
  sluip() {
    const planks = [84, 138], END = 182, fy = 152, sheet = this.g.tidy;
    const bg = layer((p) => {
      p.rect(0, 0, W, 112, '#8c7898'); for (let x = 0; x < W; x += 12) { p.rect(x, 0, 6, 112, '#9c88a8'); p.rect(x + 2, 8 + (x % 5) * 3, 2, 2, '#c0a8b8'); } p.rect(0, 104, W, 8, '#d8c8b0'); p.rect(0, 104, W, 1, '#fff0d8');
      p.rect(0, 112, W, 64, '#9c6438'); for (let i = 0; i < 4; i++) { p.rect(0, 112 + i * 16, W, 1, '#6c4020'); for (let x = (i * 37) % 60; x < W; x += 60) p.rect(x, 112 + i * 16, 1, 16, '#6c4020'); }
      for (const x of planks) { p.rect(x, 134, 13, 34, '#c08850'); p.rect(x, 134, 13, 1, '#e8b878'); p.rect(x, 167, 13, 1, '#5c3418'); p.rect(x, 134, 1, 34, '#5c3418'); p.rect(x + 12, 134, 1, 34, '#5c3418'); for (const y of [137, 163]) { p.rect(x + 3, y, 1, 1, '#30201c'); p.rect(x + 9, y, 1, 1, '#30201c'); } }
      p.rect(24, 26, 40, 50, '#5c3420'); p.rect(27, 29, 34, 44, '#1c2850'); p.rect(43, 29, 2, 44, '#5c3420'); p.rect(27, 50, 34, 2, '#5c3420'); p.ellipse(52, 38, 5, 5, '#f8f4d8');
      p.rect(196, 20, 44, 60, '#f0e8d8'); p.rect(199, 23, 38, 54, '#24386c'); p.poly([[204, 30], [214, 42], [230, 27], [225, 46], [236, 58], [220, 60], [212, 74], [208, 57], [200, 50]], '#0c1430'); p.line(214, 42, 222, 50, '#c8e0f8'); p.line(225, 46, 220, 60, '#c8e0f8');
      p.rect(92, 62, 48, 48, '#4c2c1c'); p.rect(94, 64, 44, 44, '#7c4c2c'); for (const y of [76, 91]) p.rect(94, y, 44, 2, '#4c2c1c'); for (let i = 0; i < 18; i++) p.rect(96 + (i % 9) * 4, 66 + (i > 8 ? 13 : 0), 3, 9, ['#c84838', '#d8a030', '#487898', '#589048', '#d8c8a8'][i % 5]); p.rect(150, 84, 34, 28, '#6c4028'); p.rect(150, 84, 34, 2, '#a87048');
      for (let i = 0; i < 9; i++) p.rect(204 + (i * 11) % 38, 114 + (i * 7) % 12, 3, 1, '#d8f0ff');
    });
    const G = free(this, { text: 'Hou vast om te sluipen. Sta stil als hij kijkt!', x: 18, noise: 0, st: 'rommelt', t: 2.4, step: 0, weg: 'Hij hoorde je en rende weg!' });
    let hop = 0, near = false; const stepOver = () => planks.find((q) => G.x > q - 26 && G.x < q - 6);
    G.tap = () => { const q = stepOver(); if (q && !(hop > 0)) { hop = 0.45; G.from = G.x; G.to = q + 17; } };
    G.key = (c) => c === 'Space' && G.tap(); G.auto = () => { G.x = END + 1; };
    G.draw = (x, dt) => {
      const P = new Pen(x), go = !this.over, look = G.st === 'kijkt'; let walk = false; x.drawImage(bg, 0, 0);
      if (go) {
        G.t -= dt; if (G.t <= 0) { [G.st, G.t] = G.st === 'rommelt' ? ['stopt', 0.6] : G.st === 'stopt' ? ['kijkt', 1.1 + Math.random() * 0.9] : ['rommelt', 1.3 + Math.random() * 1.5]; if (G.st === 'rommelt') this.sfx('scrub'); if (G.st === 'stopt') this.sfx('type'); }
        if (hop > 0) { hop -= dt; G.x = G.from + (G.to - G.from) * Math.min(1, 1 - hop / 0.45); walk = true; } else if (this.down && this.time > 0.4) { walk = true; const old = G.x; G.x += 30 * dt; for (const q of planks) if (old < q - 5 && G.x >= q - 5) { G.noise += 0.55; G.kraak = 1; this.sfx('hoe'); } }
        if (walk) { G.step += dt * 1.6; if (look) G.noise += dt * 1.5; } else G.noise = Math.max(0, G.noise - dt * 0.07);
        const q = !!stepOver() && !hop; if (q !== near) { near = q; this.cap.textContent = q ? 'Losse plank! Laat los en tik: dan stap je eroverheen.' : G.text; }
        if (G.noise >= 1) { this.sfx('bad'); this.finish(0, 'Hij hoorde je en rende weg!', 0); } else if (G.x >= END) { G.bonk = 1; this.sfx('hoe'); this.finish(1, 'BONK! Midden op zijn capuchon.', 0); }
      }
      // de inbreker: grijze capuchon, leren jas en een blauwe koevoet. Hij rommelt met zijn rug naar je toe, luistert, en draait zich dan om
      const run = this.over && !G.bonk ? (2 - this.over) * 90 : 0, bx = 222 + run, bob = G.st === 'rommelt' && go ? Math.floor(this.time * 9) % 2 : 0, by = fy - 76 + bob, pose = G.bonk ? 'uithaal' : !go ? 'zij' : look ? 'voor' : G.st === 'stopt' ? 'achter' : 'schuin';
      P.ellipse(bx, fy + 2, 21, 3, '#4c2c1c');
      const cx = Math.round(G.x), idle = !walk, im = this.over && G.bonk ? sheet.rightUse : idle ? sheet.rightIdle : sheet.right[Math.floor((G.step % 1) * WALK_FRAMES)]; x.save(); x.translate(cx, fy + 3 - (hop > 0 ? Math.sin((1 - hop / 0.45) * Math.PI) * 9 : 0)); x.scale(1.8, 1.8); x.drawImage(im, -9, -32); x.restore();
      thief(x, pose, bx, fy + 4 + bob - (run ? Math.abs(Math.sin(this.time * 14)) * 3 : 0));
      const px = cx + 13, py = G.bonk ? fy - 62 : fy - 34 + (walk ? Math.floor(G.step * 8) % 2 : 0); P.rect(px, py + 3, 9, 3, '#5c3418'); P.ellipse(px + 15, py + 4, 8, 4, '#20242c'); P.ellipse(px + 14, py + 3, 6, 2, '#606878');
      const s = [{ x: cx, y: fy - 26, r: 34 }]; if (look && go) s.push({ x: bx, y: fy - 40, r: 44 }); s.push(look && go ? { tri: [[bx - 8, by + 14], [10, fy - 78], [10, fy + 24]] } : { x: bx, y: fy - 38, r: 46 }); dark(x, G.bonk ? [{ x: 210, y: 110, r: 110 }] : s, 0.8);
      if (go && G.st === 'stopt') word(x, '?', bx, by - 6, 26, '#ffe860'); if (go && look) word(x, '!', bx, by - 6, 30, '#ff7060'); if (go && G.st === 'rommelt') word(x, 'rommel rommel', bx, by - 7 + bob, 13, '#d8d0e8');
      if (G.kraak > 0) { G.kraak -= dt; word(x, 'KRAAK!', cx, fy - 66, 22, '#ff9060'); } if (G.bonk) word(x, 'BONK!', 196, 70, 36, '#ffe860');
      word(x, 'Lawaai', 8, 170, 14, '#ffffff', 'left'); P.rect(44, 161, 84, 11, '#100c18'); P.rect(45, 162, 82, 9, '#38304c'); P.rect(45, 162, Math.round(82 * Math.min(1, G.noise)), 9, G.noise > 0.6 ? '#f05040' : '#f0b040');
    };
    return G;
  },

  // ---------- op de loer: pas springen als iemand bukt ----------
  loer({ who = 'anita' } = {}) {
    const tx = 150, gy = 158, NAAST = 31, ENV = 4; // de figuur staat naast de brede stam, de envelop ligt ervoor
    // eerst een paar dieren, dan de dader: lopen, rondkijken, bukken, weg
    const list = [...['kat', 'kip', 'egel'].sort(() => Math.random() - 0.5).slice(0, 2), 'dader']; if (Math.random() < 0.5) list.splice(1, 0, 'schim');
    const G = free(this, { text: 'Sst! Tik pas als iemand bij de boom bukt.', i: 0, x: -20, st: 'loopt', t: 1, fout: 0, weg: 'Weg is de kans!' }), kind = () => list[G.i], shade = who === 'henk' ? henkMan() : mate(who)[0];
    const speed = { kat: 62, kip: 40, egel: 34, schim: 70, dader: 46 }; let side = 1;
    G.tap = () => {
      if (G.wacht > 0) return; if (kind() === 'dader' && G.st === 'bukt') { G.gepakt = 1; this.sfx('quest'); this.finish(1, 'Hebbes!', 0); return; }
      G.fout++; G.wacht = 1; G.ritsel = 0.8; this.sfx('dust'); if (G.fout > 1) { this.finish(0, 'Iemand schrok en rende hard weg.', 0); return; } G.st = kind() === 'dader' ? 'schrikt' : 'vlucht'; G.t = 1.2;
    };
    G.key = (c) => c === 'Space' && G.tap(); G.auto = () => { G.i = list.length - 1; G.st = 'bukt'; G.t = 1; G.x = tx - NAAST; G.wacht = 0; G.tap(); };
    G.draw = (x, dt) => {
      const P = new Pen(x), k = kind(), go = !this.over; x.drawImage(BOOM, 0, 0, W, H); G.wacht = Math.max(0, (G.wacht || 0) - dt); G.ritsel = Math.max(0, (G.ritsel || 0) - dt);
      const v = speed[k] * side, stop = tx - side * NAAST; let duck = 0, dir = side;
      if (go) {
        G.t -= dt;
        if (G.st === 'loopt') { G.x += v * dt; if (k !== 'schim' && (stop - G.x) * side <= 0) { G.x = stop; G.st = 'kijkt'; G.t = k === 'dader' ? 1 + Math.random() * 1.4 : 0.9; } else if (Math.abs(G.x - W / 2) > 160) G.klaar = true; }
        else if (G.st === 'schrikt') { if (G.t <= 0) { G.st = 'kijkt'; G.t = 1.2; } }
        else if (G.st === 'kijkt') { dir = Math.floor(G.t * 2.2) % 2 ? side : -side; if (G.t <= 0) { G.st = k === 'dader' ? 'bukt' : 'weg'; G.t = 1.05; if (k === 'dader') this.sfx('type'); } }
        else if (G.st === 'bukt') { duck = 1; if (G.t <= 0) { this.sfx('bad'); this.finish(0, 'Te laat! De envelop is weg.', 0); } }
        else { G.x += v * (G.st === 'vlucht' ? 2.6 : 1) * dt; if (Math.abs(G.x - W / 2) > 160) G.klaar = true; }
        if (G.klaar) { G.klaar = false; G.i++; side = Math.random() < 0.5 ? 1 : -1; G.x = W / 2 - side * 155; G.st = 'loopt'; }
      } else if (G.gepakt) duck = 1; else G.x += side * 130 * dt;
      if (!(this.over && !G.gepakt)) { const ex = tx - ENV + (G.st === 'bukt' ? -side * 12 : 0); P.rect(ex - 6, gy + 1, 13, 8, '#141a30'); P.rect(ex - 5, gy + 2, 11, 6, '#f8f0d8'); P.rect(ex - 5, gy + 2, 11, 1, '#ffffff'); P.line(ex - 4, gy + 3, ex, gy + 5, '#b8a888'); P.line(ex, gy + 5, ex + 4, gy + 3, '#b8a888'); }
      const X = Math.round(G.x), hop = Math.floor(this.time * 8) % 2, sil = '#141a30', eye = '#f8f060', F = (a, b, w, h, c) => { const q = dir > 0 ? X + a : X - a - w; P.rect(q, gy + b, w, h, c); if (c === sil && w > 2) P.rect(q, gy + b - 1, w, 1, '#7c9ccc'); }; // maanlicht op de rug
      if (k === 'kat') { F(-9, -9, 15, 6, sil); F(-8, -4, 2, 5 - hop, sil); F(3, -4, 2, 4 + hop, sil); F(5, -14, 7, 7, sil); F(5, -16, 2, 2, sil); F(10, -16, 2, 2, sil); F(-13, -16, 3, 9, sil); F(7, -12, 1, 1, eye); F(10, -12, 1, 1, eye); }
      else if (k === 'kip') { F(-7, -11, 13, 8, sil); F(-9, -14, 4, 5, sil); F(4, -17 + hop, 5, 9, sil); F(9, -14 + hop, 3, 1, '#a86838'); F(5, -19 + hop, 3, 2, '#702838'); F(-2, -3, 1, 4, sil); F(2, -3, 1, 4, sil); F(6, -15 + hop, 1, 1, eye); }
      else if (k === 'egel') { P.ellipse(X, gy - 3, 8, 5, sil); for (let i = -6; i < 7; i += 3) P.rect(X + i, gy - 9 + Math.abs(i) / 3, 1, 2, sil); F(7, -4, 5, 3, '#3c3440'); F(9, -4, 1, 1, eye); }
      else if (k === 'schim') { F(-8, -34, 15, 22, sil); F(-5, -47, 11, 12, sil); F(-9, -48, 17, 2, sil); F(-6, -12, 4, 13 - hop * 2, sil); F(2, -12, 4, 11 + hop * 2, sil); }
      else { // de dader: een schim met een randje maanlicht, die zich bij het bukken naar de envelop buigt
        const s = this._sil ||= canvas(24, 40), g = s.getContext('2d'), low = duck && !G.gepakt, stamp = (col, dx) => {
          g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, 24, 40); g.drawImage(shade, 2, 40 - shade.height); if (col) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = col; g.fillRect(0, 0, 24, 40); }
          x.save(); x.translate(X + dx, gy + 2 - (G.st === 'loopt' && go ? hop : 0)); x.scale(dir * 1.7, 1.7); if (low) { x.drawImage(s, 0, 25, 24, 15, -11, -15, 24, 15); x.translate(0, -14); x.rotate(1.05); x.drawImage(s, 0, 0, 24, 27, -12, -25, 24, 27); } else x.drawImage(s, -11, -40); x.restore();
        };
        if (G.gepakt) stamp(null, 0); else { stamp('#5c78ac', -1); stamp('#a8c8e8', 2); stamp(sil, 0); const ey = gy - (low ? 32 : 36), ex = X + (low ? dir * 17 : dir * 2), hand = tx - ENV - side * 12; if (low) for (let i = 0; i < 4; i++) P.line(X + dir * (17 + i), gy - 28, hand + dir * (i - 2), gy + 1, sil); if (this.time % 2.6 > 0.15) { P.rect(ex - (low ? 1 : 4), ey, 2, 2, '#e8f0ff'); P.rect(ex + (low ? 1 + dir * 2 : 3), ey + (low ? 5 : 0), 2, 2, '#e8f0ff'); } }
        if (G.st === 'schrikt') word(x, '?', X, gy - 72, 26, '#ffe860'); }
      if (G.gepakt) word(x, '!!!', X, gy - 74, 28, '#ffe860');
      const r = G.ritsel > 0 ? Math.round(Math.sin(this.time * 50) * 2) : 0; for (const [a, b, q] of [[20, 168, 26], [48, 172, 22], [2, 160, 18], [34, 154, 18]]) { P.ellipse(a + r, b, q, q * 0.8, '#183828'); P.ellipse(a + r - 4, b - 4, q * 0.7, q * 0.5, '#2c5840'); }
      if (this.time % 3.4 > 0.15) for (const a of [30, 38]) { P.rect(a + r, 150, 5, 4, '#ffffff'); P.rect(a + r + 2, 151, 2, 2, '#201828'); } if (G.ritsel > 0) word(x, 'Ritsel!', 44, 132, 20, '#c8f0a0');
      if (go && G.fout) word(x, 'Nog één keer en je bent gezien', W / 2, 168, 14, '#ffb0a0');
    };
    return G;
  },

  // ---------- zoeken in het donker met een zaklamp ----------
  zoek({ sec = 45 } = {}) {
    const LOST = [{ id: 'hoed', text: 'Een hoed! Dit is het goede pad.' }, { id: 'laars', text: 'Een laars. Hij kan niet ver zijn.' }, { id: 'henk', text: 'Daar! In de sloot!' }], HINT = [['Hallo?', 'Is daar iemand?', 'Joehoe!'], ['Hier!', 'Deze kant op!', 'Ik zie je lampje!'], ['HIER, SUKKEL!', 'WARM! HEEL WARM!', 'NIET OP MIJN HOED STAAN!']];
    const at = (n) => (n < 2 ? [40 + Math.random() * 184, 60 + Math.random() * 92] : [40 + Math.random() * 184, 128]), decoys = (n) => [['schaap', 0], ['pop', 1], ['kikker', 2]].filter(([, k]) => (k + n) % 3 < 2).map(([k]) => ({ k, x: 26 + Math.random() * 210, y: 62 + Math.random() * 88 }));
    const G = free(this, { text: 'Sleep met je zaklamp. Luister waar hij roept!', n: 0, left: sec, lx: W / 2, ly: H / 2, hold: 0, call: 0.6, weg: 'Je keert om. Het is te donker.' }); let p0, fake; const load = () => { p0 = at(G.n); fake = decoys(G.n); G.hold = 0; }; load();
    G.drag = (x, y) => { G.lx = x; G.ly = y; }; G.tap = G.drag; G.auto = () => { [G.lx, G.ly] = p0; }; G.at = () => p0;
    G.draw = (x, dt) => {
      const P = new Pen(x), go = !this.over, id = LOST[G.n].id, [ox, oy] = p0, d = Math.hypot(G.lx - ox, G.ly - oy), t = this.time, gone = !go && this.result;
      const ding = (k, a, b) => { const [u, v, w, h] = DING[k]; x.drawImage(ZOEKLOS, u, v, w, h, Math.round(a - w / 2), Math.round(b - h), w, h); };
      const spullen = () => {
        for (const f of fake) { P.ellipse(f.x, f.y + 1, DING[f.k][2] * 0.4, 2, 'rgba(8,16,8,0.45)'); ding(f.k, f.x, f.y + 2 - (f.k === 'kikker' && (t * 0.8 + f.x) % 3 < 0.25 ? 4 : 0)); }
        if (id !== 'henk') { P.ellipse(ox + 1, oy + 3, 14, 2, 'rgba(8,16,8,0.5)'); ding(id, ox, oy + 4); return; }
        const dob = Math.round(Math.sin(t * 3)); P.ellipse(ox, oy + 8, 27, 5, '#1c3c58'); x.drawImage(SLOOT, 0, 0, 48, 40, Math.round(ox) - 24, Math.round(oy) - 31 + dob, 48, 40); for (const [q, w, c] of [[6, 44, '#1c3c58'], [7, 52, '#4880a4'], [9, 44, '#84b4cc'], [10, 30, '#2c587c']]) P.rect(ox - w / 2 + Math.sin(t * 2 + q) * 2, oy + q, w, q === 9 ? 1 : 2, c); for (let i = 0; i < 4; i++) P.rect(ox - 26 + i * 15, oy + 8 + Math.sin(t * 4 + i * 2), 6, 1, '#d8f0f4');
      };
      // eerst alles bij nacht, met de spullen als donkere vormen; dan een rond stuk in het licht van de lamp
      x.drawImage(ZOEK, W, G.n * H, W, H, 0, 0, W, H); x.save(); x.globalAlpha = 0.16; spullen(); x.restore();
      const cx = Math.round(gone ? ox : G.lx), cy = Math.round(gone ? oy : G.ly), r = Math.round((gone ? 34 + Math.min(1, this.over * 1.5) * 190 : 34) + Math.sin(t * 9) * 0.5), ring = (r) => { x.beginPath(); for (let j = -r; j <= r; j++) { const w = Math.round(Math.sqrt(r * r - j * j)); x.rect(cx - w, cy + j, w * 2, 1); } };
      for (const [q, a] of [[8, 0.3], [4, 0.6], [0, 1]]) { x.save(); ring(r + q); x.clip(); x.globalAlpha = a; x.drawImage(ZOEK, 0, G.n * H, W, H, 0, 0, W, H); if (a === 1) spullen(); x.restore(); }
      x.save(); x.globalAlpha = 0.1; ring(Math.round(r * 0.72)); x.fillStyle = '#fff0b0'; x.fill(); ring(Math.round(r * 0.4)); x.fill(); x.restore();
      if (go) {
        G.left -= dt; G.call -= dt; if (d < 15) { G.hold += dt; if (G.hold > 0.45) { this.sfx('done'); this.puff(ox, oy - 8, ['#ffffff', '#ffe860'], 12, 80); if (G.n < 2) { this.cap.textContent = LOST[G.n].text; G.n++; load(); } else this.finish(1, LOST[2].text, 0); } } else G.hold = 0;
        if (G.call <= 0) { const w = HINT[d < 45 ? 2 : d < 105 ? 1 : 0]; G.say = { t: 1.4, w: w[Math.floor(Math.random() * w.length)], big: d < 45 ? 17 : d < 105 ? 14 : 12 }; G.call = 2.2; this.sfx('type'); } if (G.left <= 0) this.finish(0, 'Je zaklamp is leeg. Je vindt hem niet.', 0);
      }
      if (G.say && (G.say.t -= dt) > 0 && go) { const q = Math.max(50, Math.min(W - 50, ox + (G.lx - ox) * 0.45)), r = Math.max(48, Math.min(H - 20, oy + (G.ly - oy) * 0.45 - 20)); word(x, G.say.w, q, r, G.say.big, d < 45 ? '#ffe860' : '#d0d8f0'); }
      const k = Math.max(0, G.left / sec), low = G.left < 12; // de zaklamp zelf laat zien hoeveel stroom er nog is
      P.rect(6, 159, 88, 13, '#140c18'); P.rect(7, 160, 86, 11, '#5a2e10'); P.rect(7, 160, 86, 1, '#e0ac40'); P.rect(9, 162, 82, 7, '#1c1420'); for (let i = 0; i < 10; i++) if (k * 10 > i) { P.rect(10 + i * 8, 163, 7, 5, low ? '#c02c20' : '#d89820'); P.rect(10 + i * 8, 163, 7, 2, low ? '#ff8060' : '#ffe878'); } P.rect(94, 162, 2, 7, '#e0ac40'); word(x, 'zaklamp', 100, 170, 13, '#ffffff', 'left');
    };
    return G;
  },

  // ---------- storm op de toren: hou het zeil vast ----------
  zeil() {
    // vijf ringen in het zeil (u en v op het doek) en waar het touw aan de muur zit
    const R = [{ u: 0, v: 0, m: [70, 62] }, { u: 1, v: 0, m: [221, 62] }, { u: 0, v: 1, m: [16, 137] }, { u: 1, v: 1, m: [208, 146] }, { u: 0.5, v: 1, m: [104, 160] }], Q = [[88, 56], [201, 36], [177, 129], [34, 136]], KNOP = [[58, 48], [226, 50], [26, 118], [212, 128], [105, 146]];
    const kwame = kwameMan(), roept = kwameMan({ talk: true }), hans = this.g.tidy, cloth = cloak(R, Q), G = free(this, { text: 'Het zeil waait los! Tik op elk los touw.', left: 24, scheur: 0, ropes: R.map(() => ({ los: 0, tik: 0 })), next: 0.8, weg: 'Het zeil vliegt over het dorp.' });
    G.tap = (x, y) => {
      let b = null, m = 34; G.ropes.forEach((r, i) => { const d = Math.hypot(KNOP[i][0] - x, KNOP[i][1] - y); if (r.los > 0 && d < m) { m = d; b = i; } }); if (b === null) return;
      const r = G.ropes[b]; r.tik++; r.ruk = 0.18; G.trek = 0.3; G.kant = KNOP[b][0] < 132 ? 0 : 1; this.sfx('scrub'); if (r.tik >= 3) { r.los = 0; r.tik = 0; this.sfx('pop'); this.puff(...KNOP[b], ['#ffffff', '#ffe860', '#a8d0f8'], 9, 60); }
    };
    G.auto = () => { G.left = 0.01; };
    G.draw = (x, dt) => {
      const P = new Pen(x), go = !this.over, t = this.time, weg = this.over && !this.result; x.drawImage(ZEIL, 0, 0, W, H);
      if (go) {
        G.left -= dt; G.next -= dt; if (G.next <= 0) { const f = G.ropes.map((r, i) => i).filter((i) => !G.ropes[i].los); if (f.length) G.ropes[f[Math.floor(Math.random() * f.length)]].los = 0.01; G.next = Math.max(0.75, 1.7 - (24 - G.left) * 0.04); if (Math.random() < 0.3) { G.flits = 0.5; G.bout = bolt(); this.g.sound.thunder(0); } }
        for (const r of G.ropes) if (r.los > 0) { r.los += dt; if (r.los > 3.4) { r.los = 0; r.tik = 0; G.scheur++; this.sfx('bad'); if (G.scheur >= 3) this.finish(0, 'Het zeil scheurt los en waait weg!', 0); } }
        if (G.left <= 0 && !this.over) this.finish(1, 'De wind gaat liggen. Het zeil zit nog vast!', 0);
      }
      G.trek = Math.max(0, (G.trek || 0) - dt); for (const r of G.ropes) r.ruk = Math.max(0, (r.ruk || 0) - dt);
      const rust = this.over && this.result ? Math.max(0.15, 1 - (2 - this.over)) : 1; // aan het eind gaat de wind liggen
      G.wolk = (G.wolk || 0) + dt * 46 * rust; const wx = -Math.round(G.wolk % 528); for (const q of [0, 528]) x.drawImage(WOLK, 0, 0, 528, 34, wx + q, 0, 528, 34); for (const [a, b, c, d] of [[71, 35, 15, 20], [202, 9, 16, 22]]) x.drawImage(ZEIL, a, b, c, d, a, b, c, d); // de schoorsteentjes staan voor de wolken
      // bliksem achter het dak: een schicht en een helder moment
      if (G.flits > 0) { G.flits -= dt; if (G.bout && G.flits > 0.24) for (const [c, w] of [['#5c74c0', 3], ['#f4f8ff', 1]]) for (let i = 1; i < G.bout.length; i++) for (let k = 0; k < w; k++) P.line(G.bout[i - 1][0] + k - (w >> 1), G.bout[i - 1][1], G.bout[i][0] + k - (w >> 1), G.bout[i][1], c); }
      // het zeil, met schaduw op het dak
      const lift = G.ropes.map((r) => (weg ? 1.5 : r.los > 0 ? Math.min(1, 0.45 + r.los * 0.3) * (1 - r.tik * 0.22) : 0)), away = weg ? 2 - this.over : 0, ring = cloth(x, t, lift, G.scheur, away, rust);
      // touwen: strak om de ring in de muur, of los in de wind
      R.forEach(({ m: [mx, my] }, i) => {
        const r = G.ropes[i], [ax, ay] = ring[i]; P.ellipse(mx, my, 3, 3, '#14101c'); P.ellipse(mx, my, 2, 2, '#a8b4c8'); P.rect(mx, my, 1, 1, '#14101c');
        const n = 12, los = r.los > 0 || weg, pts = []; for (let k = 0; k <= n; k++) { const q = k / n; pts.push(los ? [ax + (R[i].u < 0.5 ? -1 : 1) * q * 12 + Math.sin(t * 15 + q * 6 + i) * q * 7, ay + q * 10 - Math.cos(t * 12 + q * 5) * q * 9] : [ax + (mx - ax) * q, ay + (my - ay) * q + Math.sin(q * Math.PI) * Math.sin(t * 30 + i) * 0.7 * rust]); }
        if (away < 0.5) { for (let k = 1; k <= n; k++) { const [a, b] = pts[k - 1], [c, d] = pts[k]; for (const [o, col] of [[-1, '#14101c'], [2, '#14101c'], [0, k % 2 ? '#f0dca8' : '#c8a468'], [1, k % 2 ? '#b89058' : '#8c683c']]) P.line(a, b + o, c, d + o, col); } P.ellipse(ax, ay, 3, 3, '#14101c'); P.ellipse(ax, ay, 2, 2, '#f0c860'); P.rect(ax, ay, 1, 1, '#3c2818'); }
      });
      // Hans en Kwame op de steiger; ze trekken mee
      const pull = (k) => (G.trek > 0 && G.kant === k ? Math.round(Math.sin(G.trek * 20)) : 0); x.drawImage(G.trek > 0 && G.kant === 0 ? hans.rightUse : hans.rightIdle, 1 + pull(0), 171 - hans.rightIdle.height); x.drawImage(go && t % 3 < 0.7 ? roept : kwame, 238 - pull(1), 171 - kwame.height);
      // regen in twee lagen, met spatjes
      for (const [n, v, l, c, s] of [[60, 260, 5, '#5c7498', 5], [34, 390, 10, '#b8cce8', 6]]) for (let i = 0; i < n * (0.35 + rust * 0.65); i++) { const y = (hash(i, 1, s) * H + t * v) % (H + 20) - 14, q = ((hash(i, 2, s) * W - t * v * 0.55) % (W + 20) + W + 20) % (W + 20) - 6; P.line(q, y, q - l * 0.5, y + l, c); }
      for (let i = 0; i < 16; i++) { const k = Math.floor(t * 9 + i * 0.37), u = hash(k, i, 3), v = hash(k, i, 4), a = 84 + 122 * u - (58 - 30 * u) * v, b = 52 - 22 * u + (94 + 14 * u) * v; P.rect(a - 1, b, 3, 1, '#a8c4e4'); P.rect(a, b - 1, 1, 1, '#e8f4ff'); }
      if (G.flits > 0) { const f = G.flits > 0.38 || (G.flits > 0.2 && G.flits < 0.28) ? 0.3 : 0.08; x.save(); x.globalCompositeOperation = 'lighter'; x.fillStyle = `rgba(150,176,232,${f})`; x.fillRect(0, 0, W, H); x.restore(); }
      // knop bij een los touw: houten bordje met een hand, en drie knopen die vol lopen
      if (go) G.ropes.forEach((r, i) => {
        if (!(r.los > 0)) return; const hot = r.los > 2.2, [kx, ky] = KNOP[i], a = Math.round(kx + (hot ? Math.sin(t * 40) : 0)), b = Math.round(ky + (r.ruk > 0 ? 2 : Math.sin(t * 7) * 1.5)), [d, m, l] = hot ? ['#781c1c', '#e04838', '#ff9080'] : ['#6a3418', '#f0b040', '#ffe088'];
        P.rect(a - 13, b - 12, 27, 25, '#14101c'); P.rect(a - 12, b - 13, 25, 27, '#14101c'); P.rect(a - 12, b - 12, 25, 25, d); P.rect(a - 11, b - 11, 23, 22, m); P.rect(a - 11, b - 11, 23, 1, l); P.rect(a - 11, b - 11, 1, 22, l); P.rect(a - 11, b + 10, 23, 1, d); x.drawImage(VUIST(), a - 8, b - 10 + (r.ruk > 0 ? 2 : 0));
        for (let k = 0; k < 3; k++) { P.rect(a - 9 + k * 7, b + 6, 5, 4, '#14101c'); P.rect(a - 8 + k * 7, b + 7, 3, 2, k < r.tik ? '#ffffff' : d); }
      });
      // hoe lang de storm nog duurt, en hoeveel scheuren het zeil nog aankan
      P.rect(118, 162, 92, 12, '#14101c'); P.rect(119, 163, 90, 10, '#6a3418'); P.rect(120, 164, 88, 8, '#241828'); const lw = Math.round(88 * Math.max(0, G.left / 24)); P.rect(120, 164, lw, 8, '#4c88c8'); P.rect(120, 164, lw, 2, '#a8dcf8'); word(x, 'storm', 164, 172, 12, '#ffffff');
      for (let i = 0; i < 3; i++) { const q = 30 + i * 13, ok = i < 3 - G.scheur; P.rect(q, 162, 12, 11, '#14101c'); P.rect(q + 1, 163, 10, 9, ok ? '#2c68b8' : '#4c2030'); P.rect(q + 1, 163, 10, 2, ok ? '#8cc0f0' : '#803440'); if (ok) P.line(q + 7, 164, q + 4, 171, '#5c98dc'); else { P.line(q + 3, 165, q + 8, 170, '#ff8070'); P.line(q + 8, 165, q + 3, 170, '#ff8070'); } }
    };
    return G;
  },
});
