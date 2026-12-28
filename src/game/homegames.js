// Minigames voor de andere kamers in huis: kleren opvouwen, mailtjes van de baas, de spiegel en de verstopte wc.
import { canvas, Pen, hash, rng } from './pix.js';
import { MiniGames } from './minigames.js';
import { hansLoose } from './portraits.js';
import { orb } from './icons.js';

const W = 264, H = 176;
const layer = (draw) => { const c = canvas(W, H); draw(new Pen(c.getContext('2d')), c.getContext('2d')); return c; };
const text = (x, s, a, b, size, c, align = 'left') => { x.font = `${size}px "Jersey 15"`; x.textAlign = align; x.fillStyle = c; x.fillText(s, a, b); };
const planks = (p, y0, y1, c = ['#c48a50', '#b47840', '#74441f']) => { for (let y = y0; y < y1; y++) for (let x = 0; x < W; x++) p.px(x, y, (y - y0) % 15 === 0 ? c[2] : hash(x >> 4, y, 8) > 0.72 ? c[1] : c[0]); };
const tiles = (p, y0, y1, a = '#f4ecd4', b = '#c0b494', acc = '#a8d0c8') => { for (let y = y0; y < y1; y++) for (let x = 0; x < W; x++) p.px(x, y, x % 16 === 15 || y % 16 === 15 ? b : hash(x >> 4, y >> 4, 6) > 0.85 ? acc : a); };

// ---------- kledingstukken, plat op tafel (140 x 140, midden op 70,70) ----------
const S = 140;
const shape = (parts, paint, line) => { // vlakken invullen met een patroon en daarna een donkere rand eromheen
  const c = canvas(S, S), g = c.getContext('2d'), p = new Pen(g); for (const q of parts) p.poly(q, '#ffffff');
  const d = g.getImageData(0, 0, S, S), on = (x, y) => x >= 0 && y >= 0 && x < S && y < S && d.data[(y * S + x) * 4 + 3] > 0;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (on(x, y)) p.px(x, y, !on(x - 1, y) || !on(x + 1, y) || !on(x, y - 1) || !on(x, y + 1) ? line : paint(x, y)); else if (on(x, y - 2) && !on(x, y)) p.px(x, y, 'rgba(60,24,10,0.35)');
  return [c, p];
};
const TORSO = [[50, 34], [90, 34], [92, 106], [48, 106]], SLEEVES = [[[50, 34], [52, 60], [30, 76], [18, 62]], [[90, 34], [88, 60], [110, 76], [122, 62]]];
const CLOTHES = [
  { c: ['#22346c', '#b8465c'], make: () => { // het blauwe ruitjeshemd van Hans
    const [c, p] = shape([TORSO, ...SLEEVES], (x, y) => { const a = x % 14 < 4, b = y % 14 < 4, r = x % 14 === 6 || y % 14 === 6; return a && b ? '#f4e4ec' : r ? '#c04858' : a || b ? '#8c90c8' : '#34509a'; }, '#141c3c');
    p.poly([[60, 33], [80, 33], [70, 46]], '#141c3c'); p.poly([[62, 33], [78, 33], [70, 43]], '#7c8cc8'); p.rect(69, 44, 3, 60, '#1c2c60'); for (let y = 52; y < 102; y += 12) p.rect(70, y, 1, 2, '#fff0d0'); p.rect(76, 54, 11, 12, '#22346c'); p.rect(76, 54, 11, 2, '#8c90c8'); return c; } },
  { c: ['#2868a8', '#70b8f0'], make: () => { // T-shirt met een kip
    const [c, p] = shape([TORSO, [[50, 34], [52, 56], [36, 64], [26, 50]], [[90, 34], [88, 56], [104, 64], [114, 50]]], (x, y) => (y < 38 ? '#90ccf8' : hash(x >> 1, y >> 1, 3) > 0.9 ? '#5ca4e4' : '#4890d8'), '#16305c');
    p.poly([[60, 33], [80, 33], [70, 42]], '#16305c'); p.poly([[62, 33], [78, 33], [70, 40]], '#2c5c98'); p.ellipse(69, 73, 12, 9, '#ffffff'); p.ellipse(78, 64, 5, 6, '#ffffff'); p.poly([[56, 74], [54, 62], [64, 70]], '#ffffff'); p.rect(75, 56, 6, 3, '#e83838'); p.rect(83, 64, 4, 2, '#f8b030'); p.rect(79, 63, 2, 2, '#202028'); p.rect(65, 82, 2, 6, '#f8b030'); p.rect(73, 82, 2, 6, '#f8b030'); p.ellipse(66, 74, 5, 3, '#d8e0ec'); return c; } },
  { c: ['#2c4478', '#6c90cc'], broek: true, make: () => { // spijkerbroek
    const [c, p] = shape([[[48, 28], [92, 28], [94, 112], [74, 112], [70, 56], [66, 112], [46, 112]]], (x, y) => (y < 34 ? '#3c5890' : hash(x, y >> 1, 5) > 0.82 ? '#6484c0' : '#4c6cac'), '#141e40');
    for (let x = 52; x < 90; x += 9) p.rect(x, 28, 2, 6, '#7c9cd4'); p.rect(69, 34, 1, 20, '#2c4478'); p.rect(68, 30, 4, 3, '#f0c860'); p.line(49, 48, 58, 36, '#e8b850'); p.line(91, 48, 82, 36, '#e8b850'); p.rect(47, 107, 20, 1, '#e8b850'); p.rect(74, 107, 19, 1, '#e8b850'); return c; } },
];
const FOLDS = [{ ax: 'x', at: 56, d: 1 }, { ax: 'x', at: 84, d: -1 }, { ax: 'y', at: 70, d: -1 }], FOLDS2 = [{ ax: 'x', at: 70, d: -1 }, { ax: 'y', at: 74, d: -1 }];

// ---------- mailtjes ----------
const MAIL = [
  { van: 'De baas', k: 'baas', t: ['Kan dit vandaag nog af?', 'Het is best belangrijk.'], ja: 'Je schrijft: "Komt goed!" Morgen dus.', weg: 'Oei, die was van de baas!' },
  { van: 'De baas', k: 'baas', t: ['Morgen vergaderen we over', 'hoe we minder vergaderen.'], ja: 'Je schrijft: "Zin in!" Dat is gelogen.', weg: 'Oei, nu mis je de vergadering!' },
  { van: 'De baas', k: 'baas', t: ['Waar blijft je verslag?', 'Ik wacht al sinds dinsdag.'], ja: 'Je schrijft: "Bijna klaar!" Je moet nog beginnen.', weg: 'Oei, hij wacht nu nog steeds!' },
  { van: 'De baas', k: 'baas', t: ['Hoor ik nou kippen', 'als jij aan het bellen bent?'], ja: 'Je schrijft: "Nee hoor." Tok, klinkt het buiten.', weg: 'Oei, dat maakt je verdacht!' },
  { van: 'Collega Henk', k: 'henk', t: ['Wie heeft mijn boterham', 'uit de koelkast gepakt?'], ja: 'Je schrijft: "Ik werk thuis, Henk."', weg: 'Oei, nu denkt Henk dat jij het was!' },
  { van: 'Collega Ans', k: 'ans', t: ['Er is taart op kantoor!', 'Kom je ook een stukje eten?'], ja: 'Je schrijft: "Bewaar een punt voor me!"', weg: 'Oei, daar gaat je stuk taart!' },
  { van: 'Een rijke prins', k: 'spam', t: ['U krijgt een miljoen van mij!', 'Stuur eerst even 50 euro.'], weg: 'Goed zo! Weg met die nepprins.', ja: 'Oei, daar gaat je 50 euro!' },
  { van: 'Win Win Win', k: 'spam', t: ['U bent de miljoenste bezoeker!', 'Klik hier voor uw prijs!'], weg: 'Goed zo! Daar trap jij niet in.', ja: 'Oei, nu krijg je er honderd per dag!' },
  { van: 'Uw bank (echt waar)', k: 'spam', t: ['Uw pas doet het niet meer.', 'Mail ons snel uw pincode!'], weg: 'Goed zo! Een bank vraagt dat nooit.', ja: 'Oei, dat was oplichterij!' },
  { van: 'Grasmaaier Gigant', k: 'spam', t: ['Drie grasmaaiers', 'voor de prijs van twee!'], weg: 'Goed zo! Je hebt er al een.', ja: 'Oei, waar laat je drie grasmaaiers?' },
];
const face = (p, k) => { // gezichtje van 30 x 30
  p.rect(0, 0, 30, 30, '#2a1c38'); p.rect(1, 1, 28, 28, { baas: '#c8a060', henk: '#78b0d0', ans: '#e8a8b8', spam: '#e8d048' }[k]);
  if (k === 'spam') { p.poly([[15, 4], [27, 26], [3, 26]], '#2a1c38'); p.poly([[15, 7], [24, 24], [6, 24]], '#f04838'); p.rect(14, 12, 3, 7, '#ffffff'); p.rect(14, 21, 3, 2, '#ffffff'); return; }
  const hair = { baas: '#a8a8b0', henk: '#7c3c1c', ans: '#f0c850' }[k]; p.rect(5, 23, 20, 6, { baas: '#30344c', henk: '#48804c', ans: '#8c4c98' }[k]);
  if (k === 'ans') p.rect(6, 6, 18, 18, hair); p.rect(8, 6, 14, 16, '#a86440'); p.rect(9, 7, 12, 14, '#f0b890'); p.rect(9, 7, 4, 14, '#ffd4b0'); p.rect(8, 4, 14, k === 'baas' ? 2 : 5, hair); if (k === 'baas') { p.rect(7, 8, 2, 6, hair); p.rect(21, 8, 2, 6, hair); p.rect(14, 23, 3, 6, '#d83838'); p.rect(10, 10, 4, 1, '#5c5c68'); p.rect(16, 10, 4, 1, '#5c5c68'); }
  p.rect(11, 12, 2, 3, '#20182c'); p.rect(17, 12, 2, 3, '#20182c'); if (k === 'henk') p.rect(11, 17, 8, 3, hair); else p.rect(12, 18, 6, 1, k === 'ans' ? '#d83858' : '#8c4830');
};

Object.assign(MiniGames.prototype, {
  // ---------- kleren opvouwen: veeg met de pijl mee ----------
  vouwen() {
    const bg = layer((p) => {
      planks(p, 0, H); p.rect(48, 10, 142, 150, '#8c4c68'); p.rect(50, 12, 138, 146, '#e8c8b8'); for (let y = 12; y < 158; y += 8) for (let x = 50; x < 188; x += 8) if (((x - 50) / 8 + (y - 12) / 8) % 2 === 0) p.rect(x, y, Math.min(8, 188 - x), Math.min(8, 158 - y), '#f4dccc');
      p.rect(50, 12, 138, 2, '#fff4e8'); p.rect(196, 136, 62, 26, '#4a2414'); p.rect(198, 138, 58, 22, '#a86830'); p.rect(198, 138, 58, 2, '#e8b070'); // plankje voor de stapel
      p.poly([[4, 122], [42, 122], [38, 164], [8, 164]], '#4a2c14'); for (let y = 124; y < 162; y++) for (let x = 6 + ((y - 124) >> 4); x < 40 - ((y - 124) >> 4); x++) p.px(x, y, ((x >> 2) + (y >> 2)) % 2 ? '#c89048' : '#e8bc78');
    });
    const G = { par: [9.5, 14], text: 'Veeg met de pijl mee om te vouwen!', n: 0, i: 0, t: -1, inn: 0, out: 0, stack: [] };
    let cur, part, back, from = null; const folds = () => (CLOTHES[G.n].broek ? FOLDS2 : FOLDS);
    const load = () => { cur = CLOTHES[G.n].make(); G.i = 0; G.inn = 1; }; load();
    const cut = (f) => { // het stuk dat omslaat, van voren en gespiegeld
      const r = f.ax === 'x' ? (f.d > 0 ? [0, 0, f.at, S] : [f.at, 0, S - f.at, S]) : f.d > 0 ? [0, 0, S, f.at] : [0, f.at, S, S - f.at];
      part = canvas(S, S); part.getContext('2d').drawImage(cur, r[0], r[1], r[2], r[3], r[0], r[1], r[2], r[3]); cur.getContext('2d').clearRect(...r);
      back = canvas(S, S); const g = back.getContext('2d'); g.save(); if (f.ax === 'x') { g.translate(2 * f.at, 0); g.scale(-1, 1); } else { g.translate(0, 2 * f.at); g.scale(1, -1); } g.drawImage(part, 0, 0); g.restore(); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(30,10,40,0.22)'; g.fillRect(0, 0, S, S);
    };
    const go = () => { if (G.t >= 0 || G.inn > 0 || G.out > 0) return; cut(folds()[G.i]); G.t = 0; from = null; this.sfx('pop'); };
    G.tap = (x, y) => { from = [x, y]; };
    G.drag = (x, y) => { if (!from) { from = [x, y]; return; } if (G.t >= 0 || G.inn > 0 || G.out > 0) { from = [x, y]; return; } const f = folds()[G.i], dx = x - from[0], dy = y - from[1], v = (f.ax === 'x' ? dx : dy) * f.d, w = Math.abs(f.ax === 'x' ? dy : dx); if (v > 18 && v > w) go(); };
    G.auto = go;
    G.draw = (x, dt) => {
      x.drawImage(bg, 0, 0); const P = new Pen(x), ox = 119 - 70, oy = 85 - 70;
      for (let i = G.n + 1; i < CLOTHES.length; i++) { const q = CLOTHES[i].c, y = 118 - (i - G.n - 1) * 8; P.ellipse(23, y, 17, 8, '#2a1420'); P.ellipse(23, y - 1, 16, 7, q[0]); P.ellipse(20, y - 3, 11, 4, q[1]); }
      G.stack.forEach((q, i) => { const y = 129 - i * 9; P.rect(203, y - 1, 48, 10, '#2a1420'); P.rect(204, y, 46, 8, q[0]); P.rect(204, y, 46, 3, q[1]); P.rect(204, y + 5, 46, 1, '#2a1420'); });
      const f = folds()[G.i];
      if (G.inn > 0) { G.inn = Math.max(0, G.inn - dt * 4); x.drawImage(cur, Math.round(ox - G.inn * 100), Math.round(oy + G.inn * 60)); }
      else if (G.out > 0) {
        G.out += dt * 3; const k = Math.min(1, G.out - 0.4); x.drawImage(cur, Math.round(ox + Math.max(0, k) * 104), Math.round(oy + Math.max(0, k) * 40)); if (k >= 1) { G.out = 0; G.stack.push(CLOTHES[G.n].c); this.sfx('dust'); this.puff(227, 132 - G.stack.length * 9, ['#ffffff', '#fff0c0'], 8, 60);
          if (G.n + 1 < CLOTHES.length) { G.n++; load(); } else { cur = canvas(S, S); G.end = true; this.finish(true, 'Alles ligt netjes op een stapel!', 3); } } }
      else {
        x.drawImage(cur, ox, oy);
        if (G.t >= 0) {
          G.t = Math.min(1, G.t + dt * 4.5); const k = 1 - 2 * G.t, im = k > 0 ? part : back, z = Math.max(0.04, Math.abs(k)); // omslaan: smal worden en aan de andere kant weer breed
          if (f.ax === 'x') x.drawImage(im, Math.round(ox + f.at - f.at * z), oy, Math.round(S * z), S); else x.drawImage(im, ox, Math.round(oy + f.at - f.at * z), S, Math.round(S * z));
          if (G.t >= 1) { cur.getContext('2d').drawImage(back, 0, 0); G.t = -1; G.i++; if (G.i >= folds().length) { G.i = 0; G.out = 0.01; } }
        } else if (!G.end && !this.over) { // stippellijn en pijl
          for (let i = 22; i < 118; i += 6) if (f.ax === 'x') P.rect(ox + f.at, oy + i, 1, 3, '#ffffff'); else P.rect(ox + i, oy + f.at, 3, 1, '#ffffff');
          const m = Math.round(((this.time * 1.3) % 1) * 14), A = (c, b) => { const at = (u, v) => (f.ax === 'x' ? [ox + f.at + f.d * (u - 20 + m), oy + 66 + v] : [ox + 70 + v, oy + f.at + f.d * (u - 26 + m)]); P.poly([[-b, -4 - b], [12, -4 - b], [12, -11 - b * 2], [26 + b * 1.6, 0], [12, 11 + b * 2], [12, 4 + b], [-b, 4 + b]].map(([u, v]) => at(u, v)), c); }; A('#4a1c10', 2); A('#ffd840', 0);
        }
      }
    };
    return G;
  },

  // ---------- mailtjes: beantwoorden of weggooien ----------
  mail() {
    const mix = (l) => l.map((q) => [Math.random(), q]).sort((a, b) => a[0] - b[0]).map((q) => q[1]), list = mix([...mix(MAIL.filter((m) => m.k === 'baas')).slice(0, 2), ...mix(MAIL.filter((m) => m.k !== 'baas' && m.k !== 'spam')).slice(0, 1), ...mix(MAIL.filter((m) => m.k === 'spam')).slice(0, 3)]);
    const BT = { weg: [14, 134, 112, 28], ja: [138, 134, 112, 28] };
    const bg = layer((p) => {
      planks(p, 0, H); p.rect(8, 4, 248, 122, '#14161c'); p.rect(10, 6, 244, 118, '#3a3e4a'); p.rect(10, 6, 244, 1, '#788094'); p.rect(15, 11, 234, 108, '#2c5c9c'); for (let y = 11; y < 119; y += 2) for (let x = 15 + ((y >> 1) % 2) * 2; x < 249; x += 4) p.px(x, y, '#346cb0');
      for (const [k, c] of [['weg', ['#6c1818', '#d84038', '#ff9080']], ['ja', ['#184c20', '#40a048', '#98e078']]]) { const [x, y, w, h] = BT[k]; p.rect(x - 2, y - 2, w + 4, h + 5, '#1c1018'); p.rect(x, y, w, h, c[1]); p.rect(x, y, w, 2, c[2]); p.rect(x, y + h - 3, w, 3, c[0]); }
      p.rect(24, 141, 10, 13, '#ffffff'); p.rect(22, 139, 14, 2, '#ffffff'); p.rect(27, 137, 4, 2, '#ffffff'); for (const x of [26, 29, 32]) p.rect(x, 143, 1, 9, '#d84038'); // prullenbak
      p.rect(147, 142, 15, 11, '#ffffff'); p.line(147, 142, 154, 148, '#184c20'); p.line(162, 142, 155, 148, '#184c20');
    });
    const icons = Object.fromEntries(['baas', 'henk', 'ans', 'spam'].map((k) => { const c = canvas(30, 30); face(new Pen(c.getContext('2d')), k); return [k, c]; }));
    const G = { text: `Mailtje 1 van ${list.length}: antwoorden of weggooien?`, n: 0, good: 0, t: 0, wait: 0, inn: 1 };
    const pick = (k) => { if (G.wait > 0 || G.inn > 0) return; const m = list[G.n], ok = (k === 'weg') === (m.k === 'spam'); G.k = k; G.ok = ok; G.good += ok ? 1 : 0; G.wait = 1.9; this.cap.textContent = m[k]; this.sfx(ok ? 'pop' : 'bad'); this.puff(k === 'ja' ? 194 : 70, 130, ok ? ['#ffffff', '#a0f080'] : ['#f05040', '#702020'], 10, 80, 60); };
    G.tap = (x, y) => { for (const [k, [a, b, w, h]] of Object.entries(BT)) if (x > a - 5 && x < a + w + 5 && y > b - 6 && y < b + h + 14) { G.press = [k, 0.15]; pick(k); } };
    const end = () => { G.wait = 1e9; const n = list.length, st = G.good === n ? 3 : G.good === n - 1 ? 2 : G.good > n / 2 ? 1 : 0; this.finish(st, ['De inbox is leeg, maar vraag niet hoe.', 'De inbox is leeg. Dat kan beter.', 'De inbox is leeg. Bijna alles ging goed.', 'Inbox leeg! De baas is tevreden.'][st], st); };
    G.quit = () => { if (!G.n && !(G.wait > 0)) return false; end(); return true; }; // wat je laat liggen, telt als fout
    G.auto = () => { G.inn = 0; pick(list[G.n].k === 'spam' ? 'weg' : 'ja'); G.wait = Math.min(G.wait, 0.05); };
    G.draw = (x, dt) => {
      x.drawImage(bg, 0, 0); const P = new Pen(x), m = list[G.n];
      for (const [k, l] of [['weg', 'Weggooien'], ['ja', 'Antwoorden']]) { const [a, b, w] = BT[k]; text(x, l, a + 28 + (w - 32) / 2, b + 19, 15, '#1c1018', 'center'); text(x, l, a + 28 + (w - 32) / 2, b + 18, 15, '#ffffff', 'center'); }
      if (G.press) { const [a, b, w, h] = BT[G.press[0]]; x.globalAlpha = 0.35; P.rect(a, b, w, h, '#ffffff'); x.globalAlpha = 1; G.press[1] -= dt; if (G.press[1] <= 0) G.press = null; }
      for (let i = 0; i < list.length; i++) P.rect(24 + i * 9, 111, 6, 4, i < G.n || (i === G.n && G.wait > 0) ? '#a0f080' : '#18345c');
      if (G.wait > 0) { G.wait -= dt; if (G.wait <= 0) { if (G.n + 1 < list.length) { G.n++; G.inn = 1; this.cap.textContent = `Mailtje ${G.n + 1} van ${list.length}: antwoorden of weggooien?`; } else end(); } }
      G.inn = Math.max(0, G.inn - dt * 4); if (G.wait > 1e6) return;
      const gone = G.wait > 0 ? Math.max(0, 1.1 - G.wait) : 0, dx = Math.round(gone * gone * (G.k === 'ja' ? 260 : -260)), dy = Math.round(-G.inn * 40); x.save(); x.beginPath(); x.rect(15, 11, 234, 98); x.clip();
      const a = 24 + dx, b = 24 + dy; P.rect(a - 2, b - 2, 220, 85, '#14243c'); P.rect(a, b, 216, 81, '#fffaf0'); P.rect(a, b, 216, 38, '#e4d8c4'); P.rect(a, b + 38, 216, 1, '#a89880'); x.drawImage(icons[m.k], a + 4, b + 4); text(x, 'Van:', a + 40, b + 15, 15, '#8c7860'); text(x, m.van, a + 40, b + 31, 15, '#2a1c38');
      text(x, m.t[0], a + 8, b + 56, 15, '#2a1c38'); text(x, m.t[1], a + 8, b + 72, 15, '#2a1c38'); x.restore();
    };
    return G;
  },

  // ---------- spiegel poetsen: onder de vlekken zie je jezelf ----------
  spiegel() {
    const bg = layer((p, g) => {
      tiles(p, 0, H, '#e4e0d8', '#c0bab0', '#d4dcd8'); p.ellipse(132, 80, 72, 76, '#4a2c1c'); p.ellipse(132, 80, 70, 74, '#c88c48'); p.ellipse(131, 78, 68, 71, '#f0c078'); p.ellipse(132, 80, 63, 67, '#5c3c24');
      for (let y = 14; y < 147; y++) for (let x = 70; x < 194; x++) { const nx = (x + 0.5 - 132) / 61, ny = (y + 0.5 - 80) / 65; if (nx * nx + ny * ny < 1) p.px(x, y, (x + y) % 46 < 9 ? '#d4ecf0' : (x >> 4) % 2 ? '#b4d4dc' : '#bcdce4'); }
      const im = hansLoose(this.g.sheet === this.g.messy), iw = 138, ih = Math.round(iw * im.naturalHeight / im.naturalWidth) || 0; // in spiegelbeeld
      g.save(); g.beginPath(); for (let y = 14; y < 147; y++) { const ny = (y + 0.5 - 80) / 65, w = Math.round(Math.sqrt(Math.max(0, 1 - ny * ny)) * 61); g.rect(132 - w, y, w * 2, 1); } g.clip(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.translate(264, 0); g.scale(-1, 1); if (ih) g.drawImage(im, 132 - iw / 2, 28, iw, ih); g.restore();
    });
    const front = layer((p, g) => { g.globalAlpha = 0.25; p.poly([[92, 52], [112, 30], [120, 30], [84, 72]], '#ffffff'); p.poly([[84, 84], [128, 32], [132, 32], [84, 92]], '#ffffff'); });
    return this._wipe({ par: [6, 10], clean: () => bg, front, areas: [[70, 14, 124, 132, true]], tool: this._big('sponge', 2), r: 14, text: 'Poets de spiegel met je vinger!', done: 'Kijk eens aan, wat een knappe vent!', paint: (p, [ax, ay, aw, ah]) => {
      const r = rng(5 + Math.floor(Math.random() * 99)); for (let y = 0; y < ah; y++) for (let x = 0; x < aw; x++) { const nx = (x - aw / 2 + 0.5) / (aw / 2), ny = (y - ah / 2 + 0.5) / (ah / 2); if (nx * nx + ny * ny >= 1) continue; const k = hash((x + ax) >> 1, (y + ay) >> 1, 7); p.px(ax + x, ay + y, k > 0.75 ? 'rgba(200,212,210,0.96)' : k > 0.35 ? 'rgba(178,194,194,0.96)' : 'rgba(160,178,180,0.96)'); }
      for (let i = 0; i < 24; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * 0.78, x = ax + aw / 2 + Math.cos(a) * d * aw / 2, y = ay + ah / 2 + Math.sin(a) * d * ah / 2, s = 2 + r() * 4; p.ellipse(x, y, s, s, i % 4 ? '#f4f8f4' : '#8ce0d0'); if (i % 3 === 0) p.rect(x - 1, y, 2, s * 3, i % 4 ? '#f4f8f4' : '#8ce0d0'); }
      p.ctx.globalAlpha = 1;
    } });
  },

  // ---------- verstopte wc: pompen met de plopper ----------
  plopper() {
    const bg = layer((p) => {
      tiles(p, 0, 118, '#8c9498', '#70787c', '#a0a8ac'); tiles(p, 118, H, '#f0f0ec', '#c4c8c8', '#dce8ec');
      p.rect(78, 0, 108, 58, '#5a6070'); p.rect(80, 0, 104, 56, '#f0f0ea'); p.rect(80, 0, 10, 56, '#ffffff'); p.rect(174, 0, 10, 56, '#c8c8c0'); p.rect(80, 52, 104, 4, '#c0c0b8'); p.rect(118, 6, 28, 12, '#8c94a4'); p.rect(119, 7, 26, 10, '#d8dce4'); p.rect(131, 7, 1, 10, '#8c94a4');
      p.poly([[92, 120], [172, 120], [158, 172], [106, 172]], '#5a6070'); p.poly([[95, 120], [169, 120], [155, 170], [109, 170]], '#dcdcd4'); p.poly([[95, 120], [118, 120], [122, 170], [109, 170]], '#ffffff');
      p.ellipse(132, 104, 76, 42, '#5a6070'); p.ellipse(132, 102, 74, 40, '#fbfaf4'); p.ellipse(132, 106, 70, 36, '#d8d8d0'); p.ellipse(132, 102, 60, 30, '#8c94a0'); p.ellipse(132, 103, 58, 28, '#c4ccd0');
      p.rect(214, 122, 30, 34, '#5a6070'); p.rect(216, 124, 26, 30, '#fffaf0'); p.ellipse(229, 124, 14, 5, '#5a6070'); p.ellipse(229, 124, 12, 4, '#fffaf0'); p.ellipse(229, 124, 4, 2, '#a88c68'); // wc-rol
    });
    const G = { par: [5, 8], text: 'Tik zo snel als je kunt om te pompen!', k: 0, push: 0, n: 0, end: 0 };
    G.tap = () => { if (G.end) return; G.push = 1; G.n++; G.k = Math.min(1, G.k + 0.085); this.sfx(G.n % 2 ? 'scrub' : 'water'); this.puff(132, 96, ['#a8d8e8', '#ffffff', '#78a088'], 7, 110, 170, 3); if (G.k > 0.55 && !G.half) { G.half = true; this.cap.textContent = 'Er zit beweging in! Nog even!'; } if (G.k >= 1) { G.end = 0.01; this.sfx('water'); for (let i = 0; i < 40; i++) this.fx.push({ x: 132, y: 92, vx: (Math.random() - 0.5) * 190, vy: -90 - Math.random() * 130, g: 260, t: 1.3, c: ['#48a8e0', '#a8e0f8', '#ffffff'][i % 3], s: 3 }); } };
    G.auto = () => G.tap();
    G.draw = (x, dt) => {
      x.drawImage(bg, 0, 0); const P = new Pen(x), t = this.time; if (!G.end) G.k = Math.max(0, G.k - dt * 0.07); G.push = Math.max(0, G.push - dt * 7);
      const lv = G.end ? 0.72 : 1 - G.k * 0.12, w = 56 * lv, h = 26 * lv, cy = 104 + (1 - lv) * 14, c = G.end ? ['#2c7cb8', '#58b0e0', '#b8e8f8'] : ['#54705c', '#7c9874', '#a8bc90']; P.ellipse(132, cy, w, h, c[0]); P.ellipse(132, cy + 1, w - 3, h - 2, c[1]);
      for (let i = 0; i < 6; i++) { const a = i * 1.05 + t * 0.6, q = 0.35 + (i % 3) * 0.2; P.rect(132 + Math.cos(a) * w * q - 5, cy + Math.sin(a) * h * q, 10, 1, c[2]); }
      if (!G.end) { // plopper: steel en rubberen kap
        for (let i = 0; i < 3; i++) { const r = 24 + ((t * 26 + i * 12) % 30); if (G.push > 0) for (let a = 0; a < 40; a++) P.rect(132 + Math.cos(a * 0.157) * r, cy + Math.sin(a * 0.157) * r * 0.45, 2, 1, c[2]); }
        const y = 96 - 12 + Math.round(G.push * 12); P.rect(127, y - 74, 11, 62, '#3a1c10'); P.rect(128, y - 74, 9, 61, '#c07838'); P.rect(128, y - 74, 3, 61, '#f0b878'); P.rect(135, y - 74, 2, 61, '#8c5020'); const sq = Math.round(G.push * 5); P.poly([[126, y - 14], [139, y - 14], [154 + sq, y + 9 - sq], [111 - sq, y + 9 - sq]], '#3a1010'); P.poly([[127, y - 13], [138, y - 13], [151 + sq, y + 8 - sq], [114 - sq, y + 8 - sq]], '#c83828'); P.poly([[127, y - 13], [131, y - 13], [123 - sq, y + 8 - sq], [114 - sq, y + 8 - sq]], '#f07858'); P.ellipse(132, y + 9 - sq, 21 + sq, 5, '#3a1010'); P.ellipse(132, y + 8 - sq, 19 + sq, 3, '#902018');
      } else { // floep: daar komt het badeendje
        G.end += dt; const k = Math.min(1, G.end * 1.5), y = Math.round(cy - 10 - Math.sin(k * Math.PI) * 74 + (k >= 1 ? Math.round(Math.sin(t * 4)) : 0)), d = 132;
        orb(P, d, y, 17, 10, ['#b87808', '#f0b010', '#ffd830', '#fff4a0']); P.poly([[d + 12, y - 6], [d + 22, y - 10], [d + 15, y + 3]], '#f0b010'); orb(P, d - 8, y - 14, 9, 8, ['#b87808', '#f0b010', '#ffd830', '#fff4a0']); P.rect(d - 22, y - 14, 8, 3, '#f07820'); P.rect(d - 22, y - 12, 8, 1, '#b84c10'); P.rect(d - 12, y - 18, 3, 3, '#201820'); P.rect(d - 12, y - 18, 1, 1, '#ffffff'); if (k >= 1) P.ellipse(d, cy + 2, 21, 4, c[1]);
        if (G.end > 1.1 && !this.over) this.finish(true, 'Floep! Er zat een badeendje in de afvoer.', 3);
      }
      P.rect(57, H - 13, 150, 10, '#4a1c10'); P.rect(58, H - 12, 148, 8, '#e88c34'); P.rect(60, H - 11, 144, 6, '#4a1c10'); const v = G.end ? 1 : G.k; P.rect(60, H - 11, 144 * v, 6, '#58c848'); P.rect(60, H - 11, 144 * v, 2, '#c8ffa0');
    };
    return G;
  },
});
