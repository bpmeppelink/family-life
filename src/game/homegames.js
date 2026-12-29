// Minigames voor de andere kamers in huis: kleren opvouwen, mailtjes van de baas, de spiegel en de verstopte wc.
import { canvas, Pen, hash, rng } from './pix.js';
import { MiniGames } from './minigames.js';
import { hansLoose } from './portraits.js';
import { orb } from './icons.js';
import wc from '../images/spel/wc.webp';
import wcLos from '../images/spel/wc-los.webp';
import spiegel from '../images/spel/spiegel.webp';
import vouw from '../images/spel/vouw.webp';
import vouwLos from '../images/spel/vouw-los.webp';
import mail from '../images/spel/mail.webp';
import mailLos from '../images/spel/mail-los.webp';

const W = 264, H = 176;
const beeld = (src) => (typeof Image === 'undefined' ? null : Object.assign(new Image(), { src })), WC = beeld(wc), WCLOS = beeld(wcLos), SPIEGEL = beeld(spiegel); // getekend door scripts/spel_wc.py
const VOUW = beeld(vouw), VLOS = beeld(vouwLos), SCHERM = beeld(mail), MLOS = beeld(mailLos); // getekend door scripts/spel_rest.py
const VD = { hemd: [0, 0, 140, 140], shirt: [140, 0, 140, 140], broek: [280, 0, 140, 140], s0: [0, 140, 52, 14], s1: [52, 140, 52, 14], s2: [104, 140, 52, 14], p0: [156, 140, 42, 23], p1: [198, 140, 42, 23], p2: [240, 140, 42, 23], rechts: [282, 140, 42, 33], links: [324, 140, 42, 33], op: [366, 140, 33, 42] };
const MD = { blad: [0, 0, 222, 87], baas: [222, 0, 34, 34], henk: [0, 87, 34, 34], ans: [34, 87, 34, 34], spam: [68, 87, 34, 34], weg: [102, 87, 116, 36], ja: [0, 123, 116, 36] };
const los = (x, im, d, a, b) => x.drawImage(im, ...d, Math.round(a), Math.round(b), d[2], d[3]);
const DEEL = { vies: [0, 0, 116, 60], schoon: [0, 60, 116, 60], plop: [116, 60, 66, 112], druk: [0, 172, 66, 112], eend: [66, 172, 56, 48], spons: [122, 172, 38, 34] };
const SPONS = () => { const c = canvas(38, 34); leg(c.getContext('2d'), 'spons', 0, 0); return c; };
const leg = (x, k, a, b, w = DEEL[k][2], h = DEEL[k][3]) => x.drawImage(WCLOS, ...DEEL[k], Math.round(a), Math.round(b), Math.round(w), Math.round(h));
const layer = (draw) => { const c = canvas(W, H); draw(new Pen(c.getContext('2d')), c.getContext('2d')); return c; };
const text = (x, s, a, b, size, c, align = 'left') => { x.font = `${size}px "Jersey 15"`; x.textAlign = align; x.fillStyle = c; x.fillText(s, a, b); };

// ---------- kledingstukken, plat op tafel (140 x 140, midden op 70,70) ----------
const S = 140, CLOTHES = [{ k: 'hemd' }, { k: 'shirt' }, { k: 'broek', broek: true }]; // het ruitjeshemd van Hans, een T-shirt met een kip en een spijkerbroek
const kleed = (k) => { const c = canvas(S, S); los(c.getContext('2d'), VLOS, VD[k], 0, 0); return c; };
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

Object.assign(MiniGames.prototype, {
  // ---------- kleren opvouwen: veeg met de pijl mee ----------
  vouwen() {
    const G = { par: [9.5, 14], text: 'Veeg met de pijl mee om te vouwen!', n: 0, i: 0, t: -1, inn: 0, out: 0, stack: [] };
    let cur, part, back, from = null; const folds = () => (CLOTHES[G.n].broek ? FOLDS2 : FOLDS);
    const load = () => { cur = kleed(CLOTHES[G.n].k); G.i = 0; G.inn = 1; }; load();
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
      x.drawImage(VOUW, 0, 0); const P = new Pen(x), ox = 119 - 70, oy = 85 - 70;
      for (let i = CLOTHES.length - 1; i > G.n; i--) los(x, VLOS, VD[`p${i}`], 2, 101 - (i - G.n - 1) * 11); // nog te doen: in de mand
      G.stack.forEach((q, i) => los(x, VLOS, VD[`s${q}`], 200, 126 - i * 11));
      const f = folds()[G.i];
      if (G.inn > 0) { G.inn = Math.max(0, G.inn - dt * 4); x.drawImage(cur, Math.round(ox - G.inn * 100), Math.round(oy + G.inn * 60)); }
      else if (G.out > 0) {
        G.out += dt * 3; const k = Math.min(1, G.out - 0.4); x.drawImage(cur, Math.round(ox + Math.max(0, k) * 104), Math.round(oy + Math.max(0, k) * 40)); if (k >= 1) { G.out = 0; G.stack.push(G.n); this.sfx('dust'); this.puff(227, 132 - G.stack.length * 9, ['#ffffff', '#fff0c0'], 8, 60);
          if (G.n + 1 < CLOTHES.length) { G.n++; load(); } else { cur = canvas(S, S); G.end = true; this.finish(true, 'Alles ligt netjes op een stapel!', 3); } } }
      else {
        x.drawImage(cur, ox, oy);
        if (G.t >= 0) {
          G.t = Math.min(1, G.t + dt * 4.5); const k = 1 - 2 * G.t, im = k > 0 ? part : back, z = Math.max(0.04, Math.abs(k)); // omslaan: smal worden en aan de andere kant weer breed
          if (f.ax === 'x') x.drawImage(im, Math.round(ox + f.at - f.at * z), oy, Math.round(S * z), S); else x.drawImage(im, ox, Math.round(oy + f.at - f.at * z), S, Math.round(S * z));
          if (G.t >= 1) { cur.getContext('2d').drawImage(back, 0, 0); G.t = -1; G.i++; if (G.i >= folds().length) { G.i = 0; G.out = 0.01; } }
        } else if (!G.end && !this.over) { // stippellijn en pijl
          for (let i = 22; i < 118; i += 6) if (f.ax === 'x') P.rect(ox + f.at, oy + i, 1, 3, '#ffffff'); else P.rect(ox + i, oy + f.at, 3, 1, '#ffffff');
          const m = Math.round(((this.time * 1.3) % 1) * 14) * f.d; if (f.ax === 'x') los(x, VLOS, VD[f.d > 0 ? 'rechts' : 'links'], ox + f.at - 21 + m, oy + 50); else los(x, VLOS, VD.op, ox + 54, oy + f.at - 21 + m);
        }
      }
    };
    return G;
  },

  // ---------- mailtjes: beantwoorden of weggooien ----------
  mail() {
    const mix = (l) => l.map((q) => [Math.random(), q]).sort((a, b) => a[0] - b[0]).map((q) => q[1]), list = mix([...mix(MAIL.filter((m) => m.k === 'baas')).slice(0, 2), ...mix(MAIL.filter((m) => m.k !== 'baas' && m.k !== 'spam')).slice(0, 1), ...mix(MAIL.filter((m) => m.k === 'spam')).slice(0, 3)]);
    const BT = { weg: [14, 134, 112, 28], ja: [138, 134, 112, 28] };
    const G = { text: `Mailtje 1 van ${list.length}: antwoorden of weggooien?`, n: 0, good: 0, t: 0, wait: 0, inn: 1 };
    const pick = (k) => { if (G.wait > 0 || G.inn > 0) return; const m = list[G.n], ok = (k === 'weg') === (m.k === 'spam'); G.k = k; G.ok = ok; G.good += ok ? 1 : 0; G.wait = 1.9; this.cap.textContent = m[k]; this.sfx(ok ? 'pop' : 'bad'); this.puff(k === 'ja' ? 194 : 70, 130, ok ? ['#ffffff', '#a0f080'] : ['#f05040', '#702020'], 10, 80, 60); };
    G.tap = (x, y) => { for (const [k, [a, b, w, h]] of Object.entries(BT)) if (x > a - 5 && x < a + w + 5 && y > b - 6 && y < b + h + 14) { G.press = [k, 0.15]; pick(k); } };
    const end = () => { G.wait = 1e9; const n = list.length, st = G.good === n ? 3 : G.good === n - 1 ? 2 : G.good > n / 2 ? 1 : 0; this.finish(st, ['De inbox is leeg, maar vraag niet hoe.', 'De inbox is leeg. Dat kan beter.', 'De inbox is leeg. Bijna alles ging goed.', 'Inbox leeg! De baas is tevreden.'][st], st); };
    G.quit = () => { if (!G.n && !(G.wait > 0)) return false; end(); return true; }; // wat je laat liggen, telt als fout
    G.auto = () => { G.inn = 0; pick(list[G.n].k === 'spam' ? 'weg' : 'ja'); G.wait = Math.min(G.wait, 0.05); };
    G.draw = (x, dt) => {
      x.drawImage(SCHERM, 0, 0); const P = new Pen(x), m = list[G.n];
      for (const [k, l] of [['weg', 'Weggooien'], ['ja', 'Antwoorden']]) { const [a, b, w] = BT[k]; los(x, MLOS, MD[k], a - 2, b - 2); text(x, l, a + 28 + (w - 32) / 2, b + 19, 15, '#1c1018', 'center'); text(x, l, a + 28 + (w - 32) / 2, b + 18, 15, '#ffffff', 'center'); }
      if (G.press) { const [a, b, w, h] = BT[G.press[0]]; x.globalAlpha = 0.35; P.rect(a + 1, b, w - 2, h, '#ffffff'); x.globalAlpha = 1; G.press[1] -= dt; if (G.press[1] <= 0) G.press = null; }
      for (let i = 0; i < list.length; i++) { P.rect(23 + i * 10, 110, 8, 7, '#0c0c1c'); P.rect(24 + i * 10, 111, 6, 5, i < G.n || (i === G.n && G.wait > 0) ? '#90e878' : '#54487c'); P.rect(24 + i * 10, 111, 6, 1, i < G.n || (i === G.n && G.wait > 0) ? '#e0ffc8' : '#8878b0'); }
      if (G.wait > 0) { G.wait -= dt; if (G.wait <= 0) { if (G.n + 1 < list.length) { G.n++; G.inn = 1; this.cap.textContent = `Mailtje ${G.n + 1} van ${list.length}: antwoorden of weggooien?`; } else end(); } }
      G.inn = Math.max(0, G.inn - dt * 4); if (G.wait > 1e6) return;
      const gone = G.wait > 0 ? Math.max(0, 1.1 - G.wait) : 0, dx = Math.round(gone * gone * (G.k === 'ja' ? 260 : -260)), dy = Math.round(-G.inn * 40); x.save(); x.beginPath(); x.rect(15, 7, 234, 101); x.clip();
      const a = 24 + dx, b = 24 + dy; x.globalAlpha = 0.35; P.rect(a + 2, b + 3, 218, 84, '#0c0818'); x.globalAlpha = 1; los(x, MLOS, MD.blad, a - 3, b - 3); P.rect(a + 2, b + 1, 36, 36, '#241c34'); los(x, MLOS, MD[m.k], a + 3, b + 2); text(x, 'Van:', a + 44, b + 15, 15, '#7c6c94'); text(x, m.van, a + 44, b + 31, 15, '#2a1c38');
      text(x, m.t[0], a + 8, b + 56, 15, '#2a1c38'); text(x, m.t[1], a + 8, b + 72, 15, '#2a1c38'); x.restore();
    };
    return G;
  },

  // ---------- spiegel poetsen: onder de vlekken zie je jezelf ----------
  spiegel() {
    const bg = layer((p, g) => {
      g.drawImage(SPIEGEL, 0, 0); // achter hem zie je de badkamer
      for (let y = 14; y < 147; y++) for (let x = 70; x < 194; x++) { const nx = (x + 0.5 - 132) / 61, ny = (y + 0.5 - 80) / 65; if (nx * nx + ny * ny >= 1) continue; const d = ((x & 1) * 2 + (y & 1) * 3) % 4 / 4, t = (x + 6) % 18 === 0 || (y + 4) % 18 === 0; p.px(x, y, t ? '#7ca4b0' : ['#88b0bc', '#98c0c8', '#acd0d4', '#c4e0dc', '#dcf0e8'][Math.max(0, Math.min(4, Math.floor(4.6 - Math.hypot(nx + 0.4, ny + 0.5) * 2.4 + d)))]); }
      const im = hansLoose(this.g.sheet === this.g.messy), iw = 138, ih = Math.round(iw * im.naturalHeight / im.naturalWidth) || 0; // in spiegelbeeld
      g.save(); g.beginPath(); for (let y = 14; y < 147; y++) { const ny = (y + 0.5 - 80) / 65, w = Math.round(Math.sqrt(Math.max(0, 1 - ny * ny)) * 61); g.rect(132 - w, y, w * 2, 1); } g.clip(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.translate(264, 0); g.scale(-1, 1); if (ih) g.drawImage(im, 132 - iw / 2, 28, iw, ih); g.restore();
    });
    const front = layer((p, g) => { g.globalAlpha = 0.25; p.poly([[92, 52], [112, 30], [120, 30], [84, 72]], '#ffffff'); p.poly([[84, 84], [128, 32], [132, 32], [84, 92]], '#ffffff'); });
    return this._wipe({ par: [6, 10], clean: () => bg, front, areas: [[70, 14, 124, 132, true]], tool: SPONS(), r: 14, text: 'Poets de spiegel met je vinger!', done: 'Kijk eens aan, wat een knappe vent!', paint: (p, [ax, ay, aw, ah]) => {
      // aangeslagen glas: grote en kleine wolken damp, aan de rand het dikst, met vegen, druppels en tandpasta
      const r = rng(5 + Math.floor(Math.random() * 99)), z = Math.floor(r() * 90), vlek = (x, y, q) => { const i = Math.floor(x / q), j = Math.floor(y / q), u = x / q - i, v = y / q - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (hash(i, j, z) * (1 - a) + hash(i + 1, j, z) * a) * (1 - b) + (hash(i, j + 1, z) * (1 - a) + hash(i + 1, j + 1, z) * a) * b; };
      const DAMP = ['rgba(116,144,156,0.93)', 'rgba(136,164,172,0.95)', 'rgba(158,182,188,0.96)', 'rgba(182,202,204,0.97)', 'rgba(208,222,220,0.98)'], DRUP = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
      for (let y = 0; y < ah; y++) for (let x = 0; x < aw; x++) { const nx = (x - aw / 2 + 0.5) / (aw / 2), ny = (y - ah / 2 + 0.5) / (ah / 2), e = nx * nx + ny * ny; if (e >= 1) continue; const veeg = Math.sin((x * 0.5 + y) * 0.16 + vlek(x, y, 22) * 5) * 0.09, v = vlek(x, y, 26) * 0.6 + vlek(x + 50, y, 9) * 0.3 + e * 0.22 + veeg; p.px(ax + x, ay + y, DAMP[Math.max(0, Math.min(4, Math.floor(v * 4.6 + DRUP[y & 3][x & 3] / 16 - 0.3)))]); }
      const kwak = (x, y, s, c) => { p.ellipse(x, y + 1, s + 1, s, c[0]); p.ellipse(x, y, s, s, c[1]); p.ellipse(x - s * 0.3, y - s * 0.35, s * 0.5, s * 0.4, c[2]); }, PASTA = ['#8ca8a8', '#f0f8f4', '#ffffff'], MUNT = ['#3c9088', '#80dcc8', '#d8fff0'], VIES = ['#5c6c58', '#8c9468', '#b8bc88'];
      for (let i = 0; i < 22; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * 0.78, x = Math.round(ax + aw / 2 + Math.cos(a) * d * aw / 2), y = Math.round(ay + ah / 2 + Math.sin(a) * d * ah / 2), s = 1.5 + r() * 3.5, c = i % 5 === 0 ? VIES : i % 4 ? PASTA : MUNT; if (i % 3 === 0) { const l = Math.round(s * 3 + r() * 6); p.rect(x - 1, y, 3, l, c[0]); p.rect(x - 1, y, 2, l, c[1]); kwak(x, y + l, 1.6, c); } kwak(x, y, s, c); }
      for (let i = 0; i < 34; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * 0.86, x = Math.round(ax + aw / 2 + Math.cos(a) * d * aw / 2), y = Math.round(ay + ah / 2 + Math.sin(a) * d * ah / 2); p.rect(x, y, 2, 3, '#6c8c9c'); p.rect(x, y, 1, 1, '#ffffff'); p.rect(x + 1, y + 2, 1, 1, '#d8ecf0'); }
      p.ctx.globalAlpha = 1;
    } });
  },

  // ---------- verstopte wc: pompen met de plopper ----------
  plopper() {
    const G = { par: [5, 8], text: 'Tik zo snel als je kunt om te pompen!', k: 0, push: 0, n: 0, end: 0 };
    G.tap = () => { if (G.end) return; G.push = 1; G.n++; G.k = Math.min(1, G.k + 0.085); this.sfx(G.n % 2 ? 'scrub' : 'water'); this.puff(132, 96, ['#a8d8e8', '#ffffff', '#78a088'], 7, 110, 170, 3); if (G.k > 0.55 && !G.half) { G.half = true; this.cap.textContent = 'Er zit beweging in! Nog even!'; } if (G.k >= 1) { G.end = 0.01; this.sfx('water'); for (let i = 0; i < 40; i++) this.fx.push({ x: 132, y: 92, vx: (Math.random() - 0.5) * 190, vy: -90 - Math.random() * 130, g: 260, t: 1.3, c: ['#48a8e0', '#a8e0f8', '#ffffff'][i % 3], s: 3 }); } };
    G.auto = () => G.tap();
    G.draw = (x, dt) => {
      x.drawImage(WC, 0, 0); const P = new Pen(x), t = this.time; if (!G.end) G.k = Math.max(0, G.k - dt * 0.07); G.push = Math.max(0, G.push - dt * 7);
      const lv = G.end ? 0.74 : 1 - G.k * 0.12, w = 57 * lv, h = 28 * lv, cy = 103 + (1 - lv) * 14 + (G.end ? 0 : Math.sin(t * 2) * 0.6), c = G.end ? ['#2478b0', '#90d8f4', '#f0ffff'] : ['#446048', '#a8bc90', '#d0dcb0']; leg(x, G.end ? 'schoon' : 'vies', 132 - w, cy - h, w * 2, h * 2);
      for (let i = 0; i < 6; i++) { const a = i * 1.05 + t * 0.6, q = 0.4 + (i % 3) * 0.2; P.rect(132 + Math.cos(a) * w * q - 5, cy + Math.sin(a) * h * q, 10, 1, c[2]); P.rect(132 + Math.cos(a) * w * q - 3, cy + Math.sin(a) * h * q + 1, 8, 1, c[0]); }
      if (!G.end) { // plopper: steel en rubberen kap
        for (let i = 0; i < 3; i++) { const r = 24 + ((t * 26 + i * 12) % 30); if (G.push > 0) for (let a = 0; a < 40; a++) { P.rect(132 + Math.cos(a * 0.157) * r, cy + Math.sin(a * 0.157) * r * 0.45, 2, 1, c[2]); P.rect(132 + Math.cos(a * 0.157) * r, cy + Math.sin(a * 0.157) * r * 0.45 + 1, 2, 1, c[0]); } }
        P.ellipse(133, cy + 5, 22 + G.push * 6, 6, 'rgba(20,32,28,0.4)'); leg(x, G.push > 0.4 ? 'druk' : 'plop', 99, -4 + Math.round(G.push * 8));
      } else { // floep: daar komt het badeendje
        G.end += dt; const k = Math.min(1, G.end * 1.5), y = Math.round(cy - 10 - Math.sin(k * Math.PI) * 62 + (k >= 1 ? Math.round(Math.sin(t * 4)) : 0)), d = 132;
        if (k >= 1) P.ellipse(d, cy + 6, 27, 6, 'rgba(12,48,88,0.45)'); leg(x, 'eend', d - 28, y - 28); if (k >= 1) { P.rect(d - 24, cy + 7, 46, 2, c[1]); P.rect(d - 18, cy + 9, 34, 1, c[2]); }
        if (G.end > 1.1 && !this.over) this.finish(true, 'Floep! Er zat een badeendje in de afvoer.', 3);
      }
      P.rect(57, H - 13, 150, 10, '#4a1c10'); P.rect(58, H - 12, 148, 8, '#e88c34'); P.rect(60, H - 11, 144, 6, '#4a1c10'); const v = G.end ? 1 : G.k; P.rect(60, H - 11, 144 * v, 6, '#58c848'); P.rect(60, H - 11, 144 * v, 2, '#c8ffa0');
    };
    return G;
  },
});
