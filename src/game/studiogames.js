// Minigames in de studio: muziek maken, biertje tappen en Kippensprong op de speelautomaat.
import { canvas, Pen, hash } from './pix.js';
import { MiniGames } from './minigames.js';
import { guitar, neon } from './studio.js';
import { hen } from './chickens.js';
import { orb } from './icons.js';
import tap from '../images/spel/tap.webp';
import los from '../images/spel/tap-los.webp';

const beeld = (src) => (typeof Image === 'undefined' ? null : Object.assign(new Image(), { src })), TAP = beeld(tap), LOS = beeld(los); // getekend door scripts/tap.py
const W = 264, H = 176;
const layer = (draw) => { const c = canvas(W, H); draw(new Pen(c.getContext('2d')), c.getContext('2d')); return c; };
const text = (x, s, a, b, size, c, align = 'center') => { x.font = `${size}px "Jersey 15"`; x.textAlign = align; x.fillStyle = '#1c1020'; for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1]]) x.fillText(s, a + i, b + j); x.fillStyle = c; x.fillText(s, a, b); };
const F = { C: 261.63, D: 293.66, E: 329.63, F: 349.23, G: 392, A: 440, B: 493.88, g: 196, a: 220, c: 523.25 };
// noten als "toonhoogte lengte" (tellen); volksliedjes en eigen loopjes
const tune = (s) => { let t = 0; return s.trim().split(/\s+/).map((q) => { const n = { k: q[0], t }; t += +q.slice(1) || 1; return n; }).filter((n) => n.k !== '-'); };
const SONGS = {
  piano: [{ name: 'Vader Jacob', bpm: 126, notes: tune('C D E C C D E C E F G2 E F G2 G.5 A.5 G.5 F.5 E C G.5 A.5 G.5 F.5 E C C g C2 C g C2') }, { name: 'Ode aan de vreugde', bpm: 126, notes: tune('E E F G G F E D C C D E E1.5 D.5 D2 E E F G G F E D C C D E D1.5 C.5 C2') }],
  gitaar: [{ name: 'Schuurblues', bpm: 120, notes: tune('g C E C D E C2 g C E G F E D2 G E C E D C g2 C E G A G E C2') }, { name: 'Kampvuur', bpm: 116, notes: tune('C E G E D F A F E G c G F D C2 C E G E D F A F G F E D C2 C2') }],
  drums: [{ name: 'Rock in de schuur', bpm: 112, notes: tune('k h s h k k s h k h s h k k s x k h s h k k s h k h s s k.5 k.5 s x2') }],
};
const LANE = { C: 0, g: 0, D: 1, a: 1, E: 2, F: 3, G: 3, A: 2, B: 1, c: 3, k: 0, s: 1, h: 2, x: 3 };
const COL = [['#a01c30', '#f04858', '#ffb0a8'], ['#a86c10', '#f8c030', '#fff0a0'], ['#1c7038', '#48c060', '#c0ffb8'], ['#1c4c98', '#48a0f0', '#c0e8ff']];
const LKEY = ['C', 'D', 'E', 'F'];
const LX = 88, LW = 43, LINE = 150; // LINE = midden van de knoppen: daar moet de noot zijn, en daar kijk en tik je ook
const BIAS = 'family-life-maat'; // hoeveel je gemiddeld te vroeg of te laat tikt (scherm, geluid en vinger samen)

Object.assign(MiniGames.prototype, {
  // ---------- muziek: tik een baan aan als de noot op de streep is; elke rake noot speelt de melodie ----------
  jam({ kind, nr = 0 }) {
    const snd = kind;
    const song = SONGS[kind][nr % SONGS[kind].length], beat = 60 / (song.bpm * (Math.min(1, 0.74 + nr * 0.05) + this.lvl * 0.05)), lead = 2.8; // begint rustig, elke keer iets vlotter
    const notes = song.notes.map((n) => ({ ...n, lane: LANE[n.k], at: lead + n.t * beat }));
    const last = notes[notes.length - 1].at, man = this.g.sheet;
    const bg = layer((p) => {
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const l = (y >> 3) % 2 * 8; p.px(x, y, y > 140 ? (y % 9 === 0 ? '#3a2018' : hash(x >> 3, y, 2) > 0.7 ? '#6a4028' : '#5c3420') : y % 8 === 7 || (x + l) % 16 === 15 ? '#241c34' : hash((x + l) >> 4, y >> 3, 3) > 0.6 ? '#443458' : '#3a2c4c'); }
      neon(p, 'STUDIO', 8, 32, '#a02878', '#ffb0e8', 3); p.rect(4, 104, 26, 40, '#20222a'); p.rect(5, 105, 24, 5, '#d0a848'); for (let y = 112; y < 142; y++) for (let x = 6; x < 28; x++) p.px(x, y, (x + y) % 2 ? '#50463c' : '#6c6050');
    });
    const G = { text: `${song.name}: tik mee op de maat!`, combo: 0, hit: 0, stray: 0, was: [-9, -9, -9, -9], flash: [0, 0, 0, 0], t0: this.time };
    // Alles loopt op de echte klok, niet op beeldjes: een haperend beeld kost je dan nooit een noot.
    const clock = () => performance.now() / 1000, ctx = this.g.sound && this.g.sound.ctx;
    const late = Math.min(0.2, Math.max(0, (ctx && (ctx.outputLatency || ctx.baseLatency)) || 0)); // het beeld wacht op het geluid
    let bias = Math.max(-0.12, Math.min(0.16, +localStorage.getItem(BIAS) || 0)); G.t0 = clock(); G.seen = G.t0;
    const now = () => clock() - G.t0 - late;
    const near = (l, t) => notes.filter((q) => !q.done && q.lane === l && Math.abs(q.at - t) < 0.3).sort((a, b) => Math.abs(a.at - t) - Math.abs(b.at - t))[0];
    // side = waar in de baan je tikt (0 links .. 1 rechts), stamp = het moment van de tik zelf
    G.press = (l, side = 0.5, stamp = 0) => {
      const raw = (stamp && Math.abs(stamp / 1000 - clock()) < 0.25 ? stamp / 1000 : clock()) - G.t0 - late, t = raw - bias;
      let n = near(l, t);
      if (!n && side < 0.4 && l > 0) n = near(l - 1, t); if (!n && side > 0.6 && l < 3) n = near(l + 1, t); // net over de rand telt ook
      G.flash[n ? n.lane : l] = 0.18;
      if (!n) { if (this.g.sound) this.g.sound.note(snd, F[LKEY[l]], snd === 'drums' ? 'kshx'[l] : LKEY[l], 0.35); if (t > lead - 0.4 && t < last + 0.3 && t - G.was[l] > 0.2) { G.stray++; G.combo = 0; } return; } // een paar keer mis is niet erg, maar rammen kost sterren
      const off = Math.abs(n.at - t); bias = Math.max(-0.12, Math.min(0.16, bias + (raw - n.at - bias) * 0.12)); localStorage.setItem(BIAS, bias.toFixed(3));
      n.done = true; G.was[n.lane] = t; G.hit++; G.combo++; G.good = off < 0.11 ? 'Perfect!' : 'Goed!'; G.goodT = 0.4; G.bob = 0.14; if (this.g.sound) this.g.sound.note(snd, F[n.k] || 0, n.k); this.puff(LX + n.lane * LW + LW / 2, LINE, COL[n.lane], 9, 90, 120, 2);
    };
    G.tap = (x, y, stamp) => { const u = (x - LX) / LW; if (u < -0.6) return; const l = Math.max(0, Math.min(3, Math.floor(u))); G.press(l, u - l, stamp); };
    G.key = (c) => { const l = ['KeyD', 'KeyF', 'KeyJ', 'KeyK'].indexOf(c); if (l >= 0) G.press(l); };
    G.auto = () => { for (const n of notes) { n.done = true; G.hit++; } G.t0 = clock() - last - 1.2; };
    G.draw = (x, dt) => {
      const c = clock(); if (c - G.seen > 0.4) G.t0 += c - G.seen; G.seen = c; // spel stond even stil (melding, ander scherm)
      const t = now(), P = new Pen(x), bt = Math.floor((t - lead) / beat); x.drawImage(bg, 0, 0);
      if (bt !== G.bt && t > lead - beat * 4.2 && t < last + beat && !this.over) { G.bt = bt; this.g.sound && this.g.sound.note('tik', bt % 4 ? 0 : 1); } // zachte maat eronder
      G.bob = Math.max(0, (G.bob || 0) - dt); const up = G.bob > 0 ? 3 : 0;
      for (let i = 0; i < 3; i++) { const a = Math.sin(t * (0.8 + i * 0.3) + i * 2) * 40; x.globalAlpha = 0.13; P.poly([[30 + i * 34, 0], [38 + i * 34, 0], [70 + i * 34 + a, 150], [10 + i * 34 + a, 150]], ['#ff60b0', '#60b0ff', '#ffe060'][i]); x.globalAlpha = 1; }
      const im = kind === 'piano' ? man.upIdle : man.downIdle; x.globalAlpha = 0.35; P.ellipse(46, 160, 24, 4, '#000000'); x.globalAlpha = 1;
      x.drawImage(im, 22, 72 - up, im.width * 2.75, im.height * 2.75);
      if (kind === 'gitaar') { x.save(); x.translate(42, 134 - up); x.rotate(-0.95); x.scale(2, 2); guitar(new Pen(x), -5, -26, '#c82c2c', '#ff7860'); x.restore(); }
      x.save(); x.translate(-17, 0);
      if (kind === 'drums') { const a = G.bob > 0 ? 8 : 0; for (const [a0, w] of [[44, 13], [80, 13]]) { P.ellipse(a0, 142, w, 5, '#5c1420'); P.rect(a0 - w, 142, w * 2 + 1, 14, '#c02c34'); P.ellipse(a0, 142, w - 1, 4, '#fff8f0'); } P.ellipse(62, 160, 19, 15, '#7c1824'); P.ellipse(62, 160, 16, 12, '#f4f0e4'); P.ellipse(92, 116, 13, 3, '#ffe070'); P.rect(92, 119, 1, 40, '#a0a8b8'); P.line(46, 128, 40, 138 - a, '#e8c890'); P.line(78, 128, 84, 138 - (a ? 0 : 6), '#e8c890'); }
      if (kind === 'piano') { P.rect(26, 126, 72, 40, '#5a2c1c'); P.rect(26, 126, 72, 2, '#b87048'); P.rect(30, 130, 64, 12, '#ffffff'); for (let i = 0; i < 16; i++) { P.rect(33 + i * 4, 130, 1, 12, '#b8b4c4'); if (i % 7 !== 2 && i % 7 !== 6) P.rect(32 + i * 4, 130, 3, 7, '#1c1820'); } if (G.bob > 0) P.rect(34 + (G.hit * 12) % 56, 130, 4, 12, '#ffe060'); }
      x.restore();
      // vier banen
      P.rect(LX - 5, 16, LW * 4 + 10, H, '#4a1c10'); P.rect(LX - 4, 16, LW * 4 + 8, H, '#e88c34'); for (let l = 0; l < 4; l++) { const a = LX + l * LW; G.flash[l] = Math.max(0, G.flash[l] - dt); P.rect(a, 16, LW - 1, H, l % 2 ? '#241c38' : '#2c2244'); if (G.flash[l]) { x.globalAlpha = G.flash[l] * 3; P.rect(a, 70, LW - 1, H - 70, COL[l][1]); x.globalAlpha = 1; } }
      for (let k = 0; k < 12; k++) { const b = LINE - ((k * beat - ((t - lead) % beat)) * 78); if (b > 16 && b < H) P.rect(LX, b, LW * 4 - 1, 1, '#4a3c68'); }
      for (let l = 0; l < 4; l++) { // de knop is meteen het doel
        const a = LX + l * LW + 21, pr = G.flash[l] ? 2 : 0; P.ellipse(a, LINE + 2, 20, 15, '#140c20'); P.ellipse(a, LINE, 20, 15, '#ffffff'); P.ellipse(a, LINE, 18, 13, '#140c20'); P.ellipse(a, LINE + pr, 17, 12, COL[l][0]); P.ellipse(a, LINE - 2 + pr, 16, 10, G.flash[l] ? COL[l][2] : COL[l][1]);
        if (!G.flash[l]) P.ellipse(a - 6, LINE - 7, 5, 2, COL[l][2]);
      }
      for (const n of notes) {
        if (n.done) continue; const y = LINE - (n.at - t) * 78; if (t - n.at > 0.3 && !n.miss) { n.miss = true; G.combo = 0; } if (y < 4 || y > H + 6) continue;
        const a = LX + n.lane * LW + 21, hot = Math.abs(n.at - t) < 0.12; x.globalAlpha = n.miss ? 0.25 : 1;
        P.ellipse(a, y + 1, 16, 9, '#140c20'); P.ellipse(a, y, 15, 8, hot ? '#ffffff' : COL[n.lane][0]); P.ellipse(a, y - 1, 13, 6, COL[n.lane][1]); P.ellipse(a - 4, y - 4, 5, 1, COL[n.lane][2]); x.globalAlpha = 1;
      }
      if (snd === 'drums') for (let l = 0; l < 4; l++) text(x, ['BOEM', 'TAK', 'TS', 'KSJ'][l], LX + l * LW + 21, LINE + 25, 12, '#ffffff');
      G.goodT = Math.max(0, (G.goodT || 0) - dt); if (G.goodT) text(x, G.good, LX + LW * 2, 92 + G.goodT * 20, 22, G.good === 'Perfect!' ? '#ffe858' : '#c8ff98'); if (G.combo > 3) text(x, `${G.combo} op rij`, 44, 66, 17, '#ffffff');
      if (t < lead - 0.3) text(x, t < 0.9 ? 'Klaar?' : t < 1.6 ? 'En...' : 'Spelen!', LX + LW * 2, 92, 26, '#ffffff');
      if (t > last + 0.7 && !this.over) { const k = (G.hit - Math.max(0, G.stray - notes.length * 0.1) * 0.35) / notes.length, s = k > 0.85 ? 3 : k > 0.55 ? 2 : k > 0.2 ? 1 : 0; this.finish(s, ['De kippen vonden het mooi', 'Dat swingt al een beetje!', 'Wat een optreden!', 'De hele buurt klapt!'][s], s); }
    };
    return G;
  },

  // ---------- biertje tappen: vasthouden om te tappen, loslaten bij de streep ----------
  bier() {
    const G = { text: 'Vasthouden, en loslaten bij de streep!', lv: 0, v: 0, foam: 0 }, goal = this.lvl ? 0.6 + Math.random() * 0.26 : 0.84, tol = 1 - this.lvl * 0.12; // met een medaille zit de streep steeds ergens anders
    G.auto = () => { G.lv = goal; G.touched = true; G.release = true; }; G.key = (c) => { if (c === 'Space') G.kb = !G.kb; };
    G.draw = (x, dt) => {
      const P = new Pen(x), pour = (this.down || G.kb) && this.time > 0.35 && !this.over; x.drawImage(TAP, 0, 0, W, H);
      if (pour) { G.touched = true; G.v = Math.min(0.5, G.v + dt * 0.45); G.lv += (0.14 + G.v) * dt; G.foam = Math.min(1, G.foam + dt * 1.4); if (this.time - (G.s || 0) > 0.25) { G.s = this.time; this.sfx('water'); } }
      else { G.v = 0; if (G.touched && !this.over && !G.kb && (G.lv > 0.12 || G.release)) { const d = Math.abs(G.lv - goal), s = d < 0.045 * tol ? 3 : d < 0.1 * tol ? 2 : d < 0.22 ? 1 : 0; this.finish(s, ['Dat is meer schuim dan bier', 'Proost! Nog even oefenen', 'Proost! Mooi getapt', 'Perfect getapt. Proost!'][s], s); } }
      if (G.lv > 1.06 && !this.over) { this.puff(132, 76, ['#ffffff', '#f0b838'], 26, 120, 200, 3, 1); this.finish(0, 'Oeps, hij loopt over!', 0); }
      // de hendel kantelt mee als je tapt
      G.kan = (G.kan || 0) + ((pour ? 1 : 0) - (G.kan || 0)) * Math.min(1, dt * 14); x.save(); x.translate(132, 44); x.rotate(G.kan * 0.95); x.drawImage(LOS, 0, 0, 16, 34, -8, -33, 16, 34); x.restore();
      // het glas is van binnen 54 breed en 60 hoog; bier, schuimkraag en straal zitten achter de voorkant van het glas
      const L = 105, top = 75, bot = 135, hh = bot - top, lv = Math.min(1.02, G.lv), hoog = Math.round(hh * lv), y = bot - hoog, f = Math.round(3 + G.foam * 9), t = this.time; x.fillStyle = 'rgba(168,204,224,0.22)'; x.fillRect(L, top, 54, hh);
      if (pour) { const w = 4 + Math.round(G.v * 4), l = 132 - (w >> 1), eind = Math.max(3, y - 70); P.rect(l, 70, w, eind, '#d88418'); P.rect(l, 70, w - 1, eind, '#f8c440'); P.rect(l, 70, 1, eind, '#fff4b0'); for (let k = 0; k < 4; k++) P.rect(l + 1, 70 + ((t * 160 + k * 19) % eind), 1, 4, '#ffffff'); }
      if (hoog > 0) {
        x.drawImage(LOS, 20, 60 - Math.min(60, hoog), 54, Math.min(60, hoog), L, y, 54, Math.min(60, hoog));
        for (let i = 0; i < 26; i++) { const v = 14 + hash(i, 2) * 20, d = (t * v + hash(i, 3) * 90) % Math.max(5, hoog), q = L + 3 + Math.round(hash(i, 4) * 47 + Math.sin(t * 4 + i) * 0.8); P.rect(q, bot - d, 1, 1, '#fffbe0'); if (i % 4 === 0 && d < hoog - 3) { P.rect(q, bot - d - 1, 2, 2, '#ffe89c'); P.rect(q, bot - d - 1, 1, 1, '#ffffff'); } }
        // schuim: onderaan fijne belletjes, bovenop een bolle kraag
        const k = Math.max(0, y - f + 3); for (let j = 0; j < f; j++) P.rect(L, k + j, 54, 1, j > f - 3 ? '#f0dcac' : '#fbf2dc'); G.kraag = () => { for (let i = 0; i < 9; i++) { const r = 3 + ((i * 5) % 3) * 0.8 + G.foam, q = L + 3 + i * 6, o = Math.sin(t * 1.6 + i * 2) * 0.5 - (4 - Math.abs(4 - i)) * 0.4 * G.foam; P.ellipse(q, k + 1 + o, r, r * 0.75, '#e8d8b0'); P.ellipse(q, k + o, r, r * 0.7, '#fffdf4'); } }; G.kraag();
        for (let i = 0; i < 22; i++) P.rect(L + 1 + Math.round(hash(i, 6) * 51), k + 3 + Math.round(hash(i, 7) * Math.max(0, f - 4)), 1, 1, i % 3 ? '#e4d0a0' : '#ffffff');
        if (pour) for (let i = 0; i < 5; i++) P.rect(127 + Math.round(hash(i, Math.floor(t * 14)) * 10), k - 1 - Math.round(hash(i, Math.floor(t * 14), 3) * 4), 1, 1, '#ffffff');
        if (G.lv > 0.98) for (const [q, v] of [[L + 6, 9], [L + 40, 14]]) { P.rect(q, top - 3, 3, v, '#fffdf4'); P.rect(q, top - 3 + v, 2, 2, '#fbf2dc'); }
      }
      x.drawImage(LOS, 80, 0, 88, 72, L - 4, top - 4, 88, 72);
      if (hoog > 0 && y - f < top) { x.save(); x.beginPath(); x.rect(L - 1, 0, 56, top - 1); x.clip(); G.kraag(); x.restore(); } // de kraag bolt boven de rand uit
      // de streep: een rode lijn op het glas met een messing wijzer ernaast
      const gy = Math.round(bot - hh * goal); P.rect(L - 3, gy - 1, 60, 3, 'rgba(60,8,12,0.55)'); for (let i = 0; i < 60; i += 7) { P.rect(L - 3 + i, gy - 1, 5, 2, '#f03c30'); P.rect(L - 3 + i, gy - 1, 5, 1, '#ff9c88'); }
      P.poly([[86, gy - 7], [101, gy], [86, gy + 7]], '#1c0c0c'); P.poly([[88, gy - 4], [98, gy], [88, gy + 4]], '#f03c30'); P.rect(88, gy - 3, 2, 5, '#ff9c88');
    };
    return G;
  },

  // ---------- Kippensprong: spring over hekjes en sloten, het gaat steeds sneller ----------
  kip({ best = 0 } = {}) {
    const chick = hen(0, '#f4f0e6'), cx = 44, gy = 128, bg = layer((p) => {
      for (let y = 0; y < 130; y++) for (let x = 0; x < W; x++) p.px(x, y, ['#58b8f0', '#78c8f4', '#98d8f8', '#b8e8fc'][Math.min(3, (y + hash(x, y) * 10) / 34 | 0)]); p.ellipse(214, 46, 12, 12, '#fff080'); p.ellipse(214, 46, 9, 9, '#fffce0');
      for (let y = 130; y < H; y++) for (let x = 0; x < W; x++) p.px(x, y, y < 134 ? '#88d048' : y < 138 ? '#58a838' : hash(x >> 2, y >> 2, 3) > 0.7 ? '#8c5c34' : '#7c4e2c');
    });
    const G = { text: best ? `Kippensprong! Record: ${best}` : 'Kippensprong! Tik om te springen', y: 0, v: 0, ob: [], next: 1.3, score: 0, x: 0, sp: 92 };
    G.tap = () => { if (G.y <= 0.5 && !G.dead) { G.v = 218; G.y = 1; this.sfx('pop'); } }; G.key = (c) => c === 'Space' && G.tap(); G.auto = () => { G.score = 12; G.dead = 0.01; };
    G.draw = (x, dt) => {
      const P = new Pen(x), go = !G.dead && !this.over; x.drawImage(bg, 0, 0);
      if (go) { G.sp = Math.min(190, 92 + this.lvl * 8 + G.score * 4.5) + Math.min(45, Math.max(0, G.score - 20)); G.x += G.sp * dt; G.v -= 560 * dt; G.y = Math.max(0, G.y + G.v * dt); if (!G.y) G.v = 0; G.next -= dt; if (G.next <= 0) { G.next = 0.95 + Math.random() * 0.75; G.ob.push({ x: G.x + W, k: Math.random() * 3 | 0 }); } }
      for (let i = 0; i < 4; i++) { const a = ((i * 90 - G.x * 0.2) % 360 + 360) % 360 - 50; P.ellipse(a, 56 + (i % 2) * 16, 16, 5, '#ffffff'); P.ellipse(a + 8, 52 + (i % 2) * 16, 9, 5, '#ffffff'); }
      for (let i = 0; i < 7; i++) { const a = ((i * 54 - G.x * 0.45) % 378 + 378) % 378 - 40; P.rect(a - 2, 108, 5, 22, '#6a4020'); P.ellipse(a, 100, 15, 13, '#38883c'); P.ellipse(a - 4, 96, 8, 6, '#60b048'); }
      for (let i = 0; i < 12; i++) { const a = ((i * 26 - G.x) % 312 + 312) % 312 - 20; P.rect(a, 129, 2, 3, '#b8f070'); P.rect(a + 9, 152, 6, 3, '#5c3820'); }
      for (const o of G.ob) { const a = Math.round(o.x - G.x); if (o.k === 0) { for (const q of [0, 10]) { P.rect(a + q, 112, 4, 19, '#5a3018'); P.rect(a + q + 1, 112, 2, 18, '#e0a868'); } P.rect(a - 2, 116, 18, 4, '#5a3018'); P.rect(a - 2, 116, 18, 3, '#c8884c'); } else if (o.k === 1) { P.rect(a - 2, 129, 24, 16, '#48341c'); P.rect(a, 130, 20, 14, '#3888d0'); P.rect(a, 130, 20, 2, '#a8e0ff'); P.rect(a + 3 + (this.time * 8 | 0) % 8, 135, 6, 1, '#a8e0ff'); } else { orb(P, a + 8, 121, 9, 9, ['#a85808', '#e88820', '#ffb848', '#ffe8a0']); P.rect(a + 7, 110, 3, 4, '#48883c'); }
        const w = o.k === 1 ? 18 : 13, h = o.k === 1 ? 2 : 14; if (go && cx + 7 > a + 2 && cx - 7 < a + w && G.y < h) { G.dead = 0.6; G.v = 0; this.sfx('cluck'); this.sfx('bad'); this.puff(cx, gy - 8 - G.y, ['#ffffff', '#f0e8d8'], 16, 90, 60, 3, 1); }
        if (!o.ok && a + w < cx - 8 && go) { o.ok = true; G.score++; this.sfx('coin'); } }
      G.ob = G.ob.filter((o) => o.x - G.x > -40);
      if (!this.over || this.over > 1.2) { const hop = go && G.y === 0 ? Math.abs(Math.sin(this.time * 16)) * 2 : 0; x.save(); x.translate(cx, gy + 4 - G.y - hop); x.scale(2, 2); if (G.dead) x.rotate(0.5); x.drawImage(chick, -chick.width / 2, -chick.height); x.restore(); }
      text(x, `${G.score}`, 24, 54, 28, '#ffffff'); if (best) text(x, `record ${best}`, 14, 70, 13, '#fff0a0', 'left');
      if (G.dead && !this.over) { G.dead -= dt; if (G.dead <= 0) { const s = G.score >= 20 ? 3 : G.score >= 10 ? 2 : G.score >= 4 ? 1 : 0; this.finish(G.score, G.score > best ? `Nieuw record: ${G.score}!` : `Je sprong ${G.score} keer!`, s, G.score); } }
    };
    return G;
  },
});
