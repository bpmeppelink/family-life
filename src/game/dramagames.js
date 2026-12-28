// Spannende minigames bij de grote gebeurtenissen: sluipen, op de loer liggen, zoeken met een zaklamp en het zeil op de toren.
// vrij = geen sterren of munten; wegtikken telt als mislukt.
import { MiniGames } from './minigames.js';
import { canvas, Pen, hash } from './pix.js';
import { WALK_FRAMES } from './sprites.js';
import boom from '../images/spel/perenboom.webp';
import { thief } from './inbreker.js';
import { mate } from './band.js';
import { farmer as henkMan } from './henk.js';

const W = 264, H = 176, BOOM = typeof Image === 'undefined' ? null : Object.assign(new Image(), { src: boom }); // de grote boom bij nacht, aangeleverd door de maker van het spel (scripts/perenboom.py)
const layer = (draw) => { const c = canvas(W, H); draw(new Pen(c.getContext('2d')), c.getContext('2d')); return c; };
const word = (x, t, px, py, size, col, align = 'center') => { x.font = `${size}px "Jersey 15"`; x.textAlign = align; x.fillStyle = '#100c18'; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1]]) x.fillText(t, px + a, py + b); x.fillStyle = col; x.fillText(t, px, py); };
const free = (m, G) => { G.vrij = true; G.quit = () => { m.finish(0, G.weg || 'Dat ging mis!', 0); return true; }; return G; };
// getrapte lichtkring in een donkere laag, zonder zachte overgangen
const dark = (x, spots, alpha) => {
  const c = dark.c ||= canvas(W, H), g = c.getContext('2d'); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, H); g.fillStyle = `rgba(8,8,28,${alpha})`; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'destination-out';
  for (const [k, a] of [[1, 0.35], [0.82, 0.5], [0.62, 1]]) for (const s of spots) { g.fillStyle = `rgba(0,0,0,${a})`; if (s.r) { const r = s.r * k; for (let j = -r | 0; j <= r; j++) { const w = Math.round(Math.sqrt(Math.max(0, r * r - j * j))); g.fillRect(Math.round(s.x) - w, Math.round(s.y) + j, w * 2, 1); } } else { g.beginPath(); const [a0, b0, c0] = s.tri, my = (b0[1] + c0[1]) / 2; g.moveTo(a0[0], a0[1]); g.lineTo(b0[0], my + (b0[1] - my) * k); g.lineTo(c0[0], my + (c0[1] - my) * k); g.fill(); } }
  x.drawImage(c, 0, 0);
};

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
    const scene = (n) => layer((p) => {
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x += 2) p.rect(x, y, 2, 1, y < 34 ? '#38507c' : hash(x >> 1, y >> 1, n + 4) > 0.82 ? '#88a850' : (y >> 3) % 2 ? '#587c40' : '#648a48'); p.rect(0, 33, W, 2, '#2c4030');
      const sy = 96 + n * 8; for (let x = 0; x < W; x++) { const o = Math.round(Math.sin(x / 34 + n) * 9); p.rect(x, sy + o, 1, 30, '#3c5c80'); p.rect(x, sy + o, 1, 2, '#5c4830'); p.rect(x, sy + o + 28, 1, 3, '#5c4830'); if ((x * 7 + n) % 19 < 6) p.rect(x, sy + o + 8 + (x % 13), 1, 1, '#90b8d8'); }
      for (let i = 0; i < 26; i++) { const x = hash(i, n, 8) * W, y = 50 + hash(i, n, 9) * 116; for (let k = -3; k < 4; k++) p.line(x + k, y, x + k * 2, y - 9 - (k & 1) * 4, k % 2 ? '#b0b060' : '#809040'); }
      p.poly([[200, 40], [206, 20], [240, 20], [246, 40]], '#5c3830'); p.rect(206, 38, 34, 16, '#8c5840');
    });
    const at = (n) => (n < 2 ? [40 + Math.random() * 184, 60 + Math.random() * 92] : [40 + Math.random() * 184, 128]), decoys = (n) => [['schaap', 0], ['pop', 1], ['kikker', 2]].filter(([, k]) => (k + n) % 3 < 2).map(([k]) => ({ k, x: 26 + Math.random() * 210, y: 62 + Math.random() * 88 }));
    const G = free(this, { text: 'Sleep met je zaklamp. Luister waar hij roept!', n: 0, left: sec, lx: W / 2, ly: H / 2, hold: 0, call: 0.6, weg: 'Je keert om. Het is te donker.' }); let bg, p0, fake; const load = () => { bg = scene(G.n); p0 = at(G.n); fake = decoys(G.n); G.hold = 0; }; load();
    G.drag = (x, y) => { G.lx = x; G.ly = y; }; G.tap = G.drag; G.auto = () => { [G.lx, G.ly] = p0; }; G.at = () => p0;
    G.draw = (x, dt) => {
      const P = new Pen(x), go = !this.over, id = LOST[G.n].id, [ox, oy] = p0, d = Math.hypot(G.lx - ox, G.ly - oy); x.drawImage(bg, 0, 0);
      for (const f of fake) {
        if (f.k === 'schaap') { P.ellipse(f.x, f.y - 6, 11, 7, '#f0ece0'); P.ellipse(f.x - 3, f.y - 8, 6, 4, '#ffffff'); P.rect(f.x + 8, f.y - 12, 6, 7, '#302830'); P.rect(f.x + 11, f.y - 10, 1, 1, '#f8f060'); P.rect(f.x - 6, f.y, 2, 4, '#302830'); P.rect(f.x + 4, f.y, 2, 4, '#302830'); }
        else if (f.k === 'pop') { P.rect(f.x, f.y - 26, 2, 28, '#6c4828'); P.rect(f.x - 11, f.y - 19, 24, 5, '#a04838'); P.rect(f.x - 5, f.y - 19, 12, 13, '#b85848'); P.ellipse(f.x + 1, f.y - 25, 5, 5, '#e0c078'); P.rect(f.x - 6, f.y - 31, 15, 3, '#584028'); P.rect(f.x - 1, f.y - 26, 1, 1, '#201818'); P.rect(f.x + 3, f.y - 26, 1, 1, '#201818'); }
        else { P.ellipse(f.x, f.y - 2, 5, 3, '#58a838'); P.rect(f.x - 4, f.y - 7, 3, 3, '#88d050'); P.rect(f.x + 2, f.y - 7, 3, 3, '#88d050'); P.rect(f.x - 3, f.y - 6, 1, 1, '#201818'); P.rect(f.x + 3, f.y - 6, 1, 1, '#201818'); }
      }
      if (id === 'hoed') { P.ellipse(ox, oy, 11, 3, '#5c4028'); P.rect(ox - 6, oy - 8, 12, 8, '#7c5838'); P.rect(ox - 6, oy - 3, 12, 2, '#c84030'); P.rect(ox - 5, oy - 8, 4, 5, '#a07850'); }
      else if (id === 'laars') { P.rect(ox - 4, oy - 13, 7, 12, '#2c6040'); P.rect(ox - 4, oy - 13, 2, 12, '#4c9060'); P.rect(ox - 4, oy - 4, 13, 5, '#2c6040'); P.rect(ox - 4, oy + 1, 13, 1, '#142c20'); }
      else { x.drawImage(henkMan({ talk: Math.floor(this.time * 6) % 2 === 0 }), 0, 0, 20, 20, Math.round(ox) - 15, Math.round(oy) - 22, 30, 30); P.rect(ox - 20, oy + 6, 40, 3, '#5c80a8'); P.rect(ox - 14, oy + 5, 28, 1, '#c8e0f0'); }
      if (go) {
        G.left -= dt; G.call -= dt; if (d < 15) { G.hold += dt; if (G.hold > 0.45) { this.sfx('done'); this.puff(ox, oy - 8, ['#ffffff', '#ffe860'], 12, 80); if (G.n < 2) { this.cap.textContent = LOST[G.n].text; G.n++; load(); } else this.finish(1, LOST[2].text, 0); } } else G.hold = 0;
        if (G.call <= 0) { const w = HINT[d < 45 ? 2 : d < 105 ? 1 : 0]; G.say = { t: 1.4, w: w[Math.floor(Math.random() * w.length)], big: d < 45 ? 17 : d < 105 ? 14 : 12 }; G.call = 2.2; this.sfx('type'); } if (G.left <= 0) this.finish(0, 'Je zaklamp is leeg. Je vindt hem niet.', 0);
      }
      dark(x, this.over && this.result ? [{ x: ox, y: oy, r: 200 }] : [{ x: G.lx, y: G.ly, r: 34 }], 0.9);
      if (G.say && (G.say.t -= dt) > 0 && go) { const q = Math.max(50, Math.min(W - 50, ox + (G.lx - ox) * 0.45)), r = Math.max(48, Math.min(H - 20, oy + (G.ly - oy) * 0.45 - 20)); word(x, G.say.w, q, r, G.say.big, d < 45 ? '#ffe860' : '#d0d8f0'); }
      P.rect(8, 161, 84, 11, '#100c18'); P.rect(9, 162, 82, 9, '#38304c'); P.rect(9, 162, Math.round(82 * Math.max(0, G.left / sec)), 9, G.left < 12 ? '#f05040' : '#f0e060'); word(x, 'zaklamp', 97, 170, 13, '#ffffff', 'left');
    };
    return G;
  },

  // ---------- storm op de toren: hou het zeil vast ----------
  zeil() {
    const C = [[62, 58], [202, 58], [46, 128], [218, 128], [132, 44]], bg = layer((p) => {
      for (let y = 0; y < H; y++) p.rect(0, y, W, 1, y < 50 ? '#2c3450' : y < 100 ? '#3c4868' : '#4c5878'); for (let i = 0; i < 8; i++) p.ellipse(i * 40, 12 + (i % 3) * 8, 34, 11, i % 2 ? '#222a44' : '#30385a');
      p.poly([[132, 26], [246, 152], [18, 152]], '#5c4030'); for (let i = 0; i < 12; i++) { const y = 40 + i * 10, w = (y - 26) * 0.9; p.rect(132 - w, y, w * 2, 2, '#8c6040'); } p.rect(0, 152, W, 24, '#7c5038'); for (let i = 0; i < W; i += 22) p.rect(i, 152, 1, 24, '#4c2c20'); p.rect(0, 152, W, 2, '#b88058');
    });
    const G = free(this, { text: 'Het zeil waait los! Tik op elk los touw.', left: 24, scheur: 0, ropes: C.map(() => ({ los: 0, tik: 0 })), next: 0.8, weg: 'Het zeil vliegt over het dorp.' });
    G.tap = (x, y) => { let b = null, m = 34; G.ropes.forEach((r, i) => { const d = Math.hypot(C[i][0] - x, C[i][1] - y); if (r.los > 0 && d < m) { m = d; b = i; } }); if (b === null) return; const r = G.ropes[b]; r.tik++; this.sfx('scrub'); if (r.tik >= 3) { r.los = 0; r.tik = 0; this.sfx('pop'); this.puff(...C[b], ['#ffffff', '#ffe860'], 8, 60); } };
    G.auto = () => { G.left = 0.01; };
    G.draw = (x, dt) => {
      const P = new Pen(x), go = !this.over, t = this.time; x.drawImage(bg, 0, 0);
      if (go) {
        G.left -= dt; G.next -= dt; if (G.next <= 0) { const f = G.ropes.map((r, i) => i).filter((i) => !G.ropes[i].los); if (f.length) G.ropes[f[Math.floor(Math.random() * f.length)]].los = 0.01; G.next = Math.max(0.75, 1.7 - (24 - G.left) * 0.04); if (Math.random() < 0.3) { G.flits = 0.25; this.g.sound.thunder(0); } }
        for (const r of G.ropes) if (r.los > 0) { r.los += dt; if (r.los > 3.4) { r.los = 0; r.tik = 0; G.scheur++; this.sfx('bad'); if (G.scheur >= 3) this.finish(0, 'Het zeil scheurt los en waait weg!', 0); } }
        if (G.left <= 0 && !this.over) this.finish(1, 'De wind gaat liggen. Het zeil zit nog vast!', 0);
      }
      const pt = C.map(([a, b], i) => { const r = G.ropes[i]; return r.los > 0 || (this.over && !this.result) ? [a + Math.sin(t * 17 + i) * 8, b - 9 + Math.cos(t * 13 + i * 2) * 8] : [a, b]; }), poly = [pt[4], pt[1], pt[3], [132, 136 + Math.sin(t * 6) * 4], pt[2], pt[0]];
      if (!(this.over && !this.result && this.over < 1.4)) { P.poly(poly, '#2c68b0'); P.poly(poly.map(([a, b]) => [132 + (a - 132) * 0.86, 92 + (b - 92) * 0.84]), '#4888d0'); for (let i = 0; i < 5; i++) { const q = 84 + i * 24, w = Math.sin(t * 9 + i) * 4; P.line(q, 66 + w, q - 6, 122 + w, i % 2 ? '#78b0f0' : '#2c68b0'); } for (let i = 0; i < G.scheur; i++) P.poly([[100 + i * 30, 76], [106 + i * 30, 90], [101 + i * 30, 112], [97 + i * 30, 92]], '#5c4030'); }
      G.ropes.forEach((r, i) => { const [a, b] = pt[i]; P.rect(C[i][0] - 2, C[i][1] + 5, 5, 7, '#b0b8c8'); if (r.los > 0) { P.ellipse(a, b, 9, 9, '#100c18'); P.ellipse(a, b, 8, 8, r.los > 2.2 ? '#f05040' : '#f0a030'); for (let k = 0; k < 3; k++) P.rect(a - 6 + k * 4, b - 1, 3, 3, k < r.tik ? '#ffffff' : '#7c3018'); } else { P.ellipse(a, b, 4, 4, '#e8d8a0'); P.ellipse(a, b, 2, 2, '#8c7040'); } });
      for (let i = 0; i < 70; i++) { const y = (hash(i, 1, 5) * H + t * 330) % (H + 20) - 12, a = ((hash(i, 2, 5) * W - t * 190) % (W + 20) + W + 20) % (W + 20) - 8; P.line(a, y, a - 3, y + 6, i % 3 ? '#88a0c8' : '#d0e0f8'); }
      if (G.flits > 0) { G.flits -= dt; x.fillStyle = 'rgba(240,248,255,0.45)'; x.fillRect(0, 0, W, H); }
      P.rect(8, 161, 84, 11, '#100c18'); P.rect(9, 162, 82, 9, '#38304c'); P.rect(9, 162, Math.round(82 * Math.max(0, G.left / 24)), 9, '#78c8f0'); word(x, 'storm', 97, 170, 13, '#ffffff', 'left'); for (let i = 0; i < 3; i++) word(x, i < 3 - G.scheur ? '■' : '×', 232 + i * 10, 170, 13, i < 3 - G.scheur ? '#78b0f0' : '#f05040');
    };
    return G;
  },
});
