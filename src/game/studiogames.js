// Minigames in de studio: muziek maken, biertje tappen en Kippensprong op de speelautomaat.
import { canvas, Pen, hash } from './pix.js';
import { MiniGames } from './minigames.js';


import { orb } from './icons.js';
import tap from '../images/spel/tap.webp';
import los from '../images/spel/tap-los.webp';
import muziek from '../images/spel/muziek.webp';
import lucht from '../images/spel/kip-lucht.webp';
import rijen from '../images/spel/kip-rijen.webp';
import kipLos from '../images/spel/kip-los.webp';
import { speel, KLEUR } from './muziekart.js';
import { hansLoose } from './portraits.js';

const beeld = (src) => (typeof Image === 'undefined' ? null : Object.assign(new Image(), { src })), TAP = beeld(tap), LOS = beeld(los); // getekend door scripts/tap.py
const MUZIEK = beeld(muziek), LUCHT = beeld(lucht), RIJEN = beeld(rijen), KIPLOS = beeld(kipLos); // scripts/spel_muziek.py en scripts/spel_kip.py
const KIP = { hek: [0, 34, 22, 26], sloot: [22, 34, 28, 20], pompoen: [50, 34, 24, 24] };
const W = 264, H = 176;
const layer = (draw) => { const c = canvas(W, H); draw(new Pen(c.getContext('2d')), c.getContext('2d')); return c; };
const text = (x, s, a, b, size, c, align = 'center') => { x.font = `${size}px "Jersey 15"`; x.textAlign = align; x.fillStyle = '#1c1020'; for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1]]) x.fillText(s, a + i, b + j); x.fillStyle = c; x.fillText(s, a, b); };
const F = { C: 261.63, D: 293.66, E: 329.63, F: 349.23, G: 392, A: 440, B: 493.88, g: 196, a: 220, c: 523.25 };
// noten als "toonhoogte lengte" (tellen); volksliedjes en eigen loopjes
const tune = (s) => { let t = 0; return s.trim().split(/\s+/).map((q) => { const n = { k: q[0], t }; t += +q.slice(1) || 1; return n; }).filter((n) => n.k !== '-'); };
const SONGS = {
  piano: [{ name: 'Vader Jacob', bpm: 126, notes: tune('C D E C C D E C E F G2 E F G2 G.5 A.5 G.5 F.5 E C G.5 A.5 G.5 F.5 E C C g C2 C g C2') }, { name: 'Ode aan de vreugde', bpm: 126, notes: tune('E E F G G F E D C C D E E1.5 D.5 D2 E E F G G F E D C C D E D1.5 C.5 C2') }],
  gitaar: [{ name: 'Schuurblues', bpm: 120, notes: tune('g C E C D E C2 g C E G F E D2 G E C E D C g2 C E G A G E C2') }, { name: 'Kampvuur', bpm: 116, notes: tune('C E G E D F A F E G c G F D C2 C E G E D F A F G F E D C2 C2') }],
  drums: [{ name: 'Rock in de schuur', bpm: 112, notes: tune('k h s h k k s o k h s h k k s p k r s r k k s b k r t t f.5 f.5 s x2') }],
};
const LANE = { C: 0, g: 0, D: 1, a: 1, E: 2, F: 3, G: 3, A: 2, B: 1, c: 3, k: 0, f: 0, s: 1, t: 1, h: 2, o: 2, r: 2, b: 2, x: 3, p: 3 }; // drums: zie DRUMS in sound.js
const COL = KLEUR;
const LKEY = ['C', 'D', 'E', 'F'];
const LX = 88, LW = 43, LINE = 150; // LINE = midden van de knoppen: daar moet de noot zijn, en daar kijk en tik je ook
const BIAS = 'family-life-maat'; // hoeveel je gemiddeld te vroeg of te laat tikt (scherm, geluid en vinger samen)

Object.assign(MiniGames.prototype, {
  // ---------- muziek: tik een baan aan als de noot op de streep is; elke rake noot speelt de melodie ----------
  jam({ kind, nr = 0 }) {
    const snd = kind;
    const song = SONGS[kind][nr % SONGS[kind].length], beat = 60 / (song.bpm * (Math.min(1, 0.74 + nr * 0.05) + this.lvl * 0.05)), lead = 2.8; // begint rustig, elke keer iets vlotter
    const notes = song.notes.map((n) => ({ ...n, lane: LANE[n.k], at: lead + n.t * beat }));
    const last = notes[notes.length - 1].at;
    const G = { notes, text: `${song.name}: tik mee op de maat!`, combo: 0, hit: 0, stray: 0, was: [-9, -9, -9, -9], flash: [0, 0, 0, 0], t0: this.time };
    // Alles loopt op de echte klok, niet op beeldjes: een haperend beeld kost je dan nooit een noot.
    const play = (k, vol = 1) => { const q = this.g.sound; if (!q) return; if (snd === 'drums') q.drumstel(k, vol); else q.note(snd, F[k] || 0, k, vol); };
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
      if (!n) { play(snd === 'drums' ? 'kshx'[l] : LKEY[l], 0.35); if (t > lead - 0.4 && t < last + 0.3 && t - G.was[l] > 0.2) { G.stray++; G.combo = 0; } return; } // een paar keer mis is niet erg, maar rammen kost sterren
      const off = Math.abs(n.at - t); bias = Math.max(-0.12, Math.min(0.16, bias + (raw - n.at - bias) * 0.12)); localStorage.setItem(BIAS, bias.toFixed(3));
      n.done = true; G.was[n.lane] = t; G.hit++; G.combo++; G.good = off < 0.11 ? 'Perfect!' : 'Goed!'; G.goodT = 0.4; G.bob = 0.14; play(n.k); this.puff(LX + n.lane * LW + LW / 2, LINE, COL[n.lane], 9, 90, 120, 2);
    };
    G.tap = (x, y, stamp) => { const u = (x - LX) / LW; if (u < -0.6) return; const l = Math.max(0, Math.min(3, Math.floor(u))); G.press(l, u - l, stamp); };
    G.key = (c) => { const l = ['KeyD', 'KeyF', 'KeyJ', 'KeyK'].indexOf(c); if (l >= 0) G.press(l); };
    G.auto = () => { for (const n of notes) { n.done = true; G.hit++; } G.t0 = clock() - last - 1.2; };
    G.draw = (x, dt) => {
      const c = clock(); if (c - G.seen > 0.4) G.t0 += c - G.seen; G.seen = c; // spel stond even stil (melding, ander scherm)
      const t = now(), P = new Pen(x), bt = Math.floor((t - lead) / beat); x.drawImage(MUZIEK, 0, 0);
      if (bt !== G.bt && t > lead - beat * 4.2 && t < last + beat && !this.over) { G.bt = bt; this.g.sound && this.g.sound.note('tik', bt % 4 ? 0 : 1); } // zachte maat eronder
      G.bob = Math.max(0, (G.bob || 0) - dt); const up = G.bob > 0 ? 3 : 0;
      x.save(); x.beginPath(); x.rect(0, 0, LX - 6, H); x.clip();
      for (let i = 0; i < 3; i++) { const a = Math.sin(t * (0.8 + i * 0.3) + i * 2) * 26; x.globalAlpha = 0.11; for (const w of [22, 14]) P.poly([[12 + i * 28, 0], [18 + i * 28, 0], [16 + w + i * 28 + a, 170], [14 - w + i * 28 + a, 170]], ['#ff60b0', '#60b0ff', '#ffe060'][i]); x.globalAlpha = 1; }
      // Hans achter zijn instrument; hij veert mee op elke noot die je raakt
      const im = hansLoose(this.g.sheet === this.g.messy), iw = 88, ih = Math.round(iw * im.naturalHeight / im.naturalWidth) || 0, pit = Math.round(Math.sin(((t - lead) / beat) * Math.PI) * 1), hy = 164 - ih - up + pit, a = G.hit % 2, slag = G.bob > 0; x.globalAlpha = 0.35; P.ellipse(42, 168, 36, 6, '#000000'); x.globalAlpha = 1;
      x.save(); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; if (ih) x.drawImage(im, 42 - iw / 2, hy, iw, ih); x.restore();
      if (kind === 'gitaar') { speel(x, 'gitaar', 2, 98 - up + pit); speel(x, 'vuist', 13, 111 - up + pit + (a ? 1 : 0)); speel(x, 'vuist', 50 + (slag ? 3 : 0), 136 - up + pit + (slag ? (a ? 5 : -4) : 0)); }
      if (kind === 'drums') { for (const [k, b] of [[0, 18], [1, 64]]) { const op = slag && a === k ? 9 : 0, hx = k ? 58 : 26, hy2 = 124 - up + (op ? 5 : 0); P.line(hx, hy2, b, 126 + (op ? 7 : 0), '#6c3c1c'); P.line(hx, hy2 - 1, b, 125 + (op ? 7 : 0), '#ffd898'); P.ellipse(b, 126 + (op ? 7 : 0), 2, 1, '#fff0d0'); speel(x, 'vuist', hx - 8, hy2 - 6); } speel(x, 'kit', 1, 112); if (slag) { P.ellipse(a ? 66 : 17, a ? 146 : 145, 10, 2, '#ffffff'); } }
      if (kind === 'piano') { speel(x, 'piano', 2, 128); if (slag) P.rect(6 + (G.hit * 15) % 65, 137, 4, 13, '#ffe060'); speel(x, 'vuist', 14 + (G.hit * 5) % 12, 134 + (slag && a ? 2 : 0)); speel(x, 'vuist', 50 + (G.hit * 7) % 12, 134 + (slag && !a ? 2 : 0)); }
      x.restore();
      // vier banen
      for (let l = 0; l < 4; l++) { G.flash[l] = Math.max(0, G.flash[l] - dt); if (G.flash[l]) for (let i = 0; i < 5; i++) { x.globalAlpha = G.flash[l] * 0.9; P.rect(LX + l * LW, 60 + i * 20, LW - 1, H, COL[l][1]); x.globalAlpha = 1; } }
      for (let k = 0; k < 12; k++) { const b = LINE - ((k * beat - ((t - lead) % beat)) * 78); if (b > 16 && b < H) { P.rect(LX, b, LW * 4 - 1, 1, '#6c5c98'); P.rect(LX, b + 1, LW * 4 - 1, 1, '#140e20'); } }
      for (let l = 0; l < 4; l++) speel(x, `${G.flash[l] ? 'J' : 'j'}${l}`, LX + l * LW - 1, LINE - 16); // de knop is meteen het doel
      x.save(); x.beginPath(); x.rect(LX, 16, LW * 4, H); x.clip();
      for (const n of notes) {
        if (n.done) continue; const y = LINE - (n.at - t) * 78; if (t - n.at > 0.3 && !n.miss) { n.miss = true; G.combo = 0; } if (y < 4 || y > H + 10) continue;
        const hot = Math.abs(n.at - t) < 0.12; x.globalAlpha = n.miss ? 0.25 : 1; speel(x, `${hot ? 'N' : 'n'}${n.lane}`, LX + n.lane * LW + 4, y - 10); x.globalAlpha = 1;
      }
      x.restore();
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
    const cx = 44, gy = 128, rij = (x, v, h, y, o) => { const q = Math.round(((o % 528) + 528) % 528); for (const a of [-q, 528 - q]) if (a < W && a > -528) x.drawImage(RIJEN, 0, v, 528, h, a, y, 528, h); };
    const ding = (x, k, a, b) => x.drawImage(KIPLOS, ...KIP[k], a, b, KIP[k][2], KIP[k][3]);
    const G = { text: best ? `Kippensprong! Record: ${best}` : 'Kippensprong! Tik om te springen', y: 0, v: 0, ob: [], next: 1.3, score: 0, x: 0, sp: 92 };
    G.tap = () => { if (G.y <= 0.5 && !G.dead) { G.v = 218; G.y = 1; this.sfx('pop'); } }; G.key = (c) => c === 'Space' && G.tap(); G.auto = () => { G.score = 12; G.dead = 0.01; };
    G.draw = (x, dt) => {
      const P = new Pen(x), go = !G.dead && !this.over; x.drawImage(LUCHT, 0, 0);
      if (go) { G.sp = Math.min(190, 92 + this.lvl * 8 + G.score * 4.5) + Math.min(45, Math.max(0, G.score - 20)); G.x += G.sp * dt; G.v -= 560 * dt; G.y = Math.max(0, G.y + G.v * dt); if (!G.y) G.v = 0; G.next -= dt; if (G.next <= 0) { G.next = 0.95 + Math.random() * 0.75; G.ob.push({ x: G.x + W, k: Math.random() * 3 | 0 }); } }
      rij(x, 0, 60, 18, G.x * 0.08 + this.time * 3); rij(x, 60, 56, 78, G.x * 0.18); rij(x, 116, 70, 62, G.x * 0.45); rij(x, 186, 48, 129, G.x);
      for (const o of G.ob) { const a = Math.round(o.x - G.x); if (o.k === 0) { P.ellipse(a + 7, 131, 12, 2, 'rgba(12,32,16,0.45)'); ding(x, 'hek', a - 4, 107); } else if (o.k === 1) { ding(x, 'sloot', a - 4, 129); for (let i = 0; i < 2; i++) P.rect(a + 2 + ((this.time * 8 + i * 9) | 0) % 14, 134 + i * 4, 5, 1, '#c0ecff'); } else { P.ellipse(a + 8, 131, 12, 2, 'rgba(12,32,16,0.45)'); ding(x, 'pompoen', a - 4, 108); }
        const w = o.k === 1 ? 18 : 13, h = o.k === 1 ? 2 : 14; if (go && cx + 7 > a + 2 && cx - 7 < a + w && G.y < h) { G.dead = 0.6; G.v = 0; this.sfx('cluck'); this.sfx('bad'); this.puff(cx, gy - 8 - G.y, ['#ffffff', '#f0e8d8'], 16, 90, 60, 3, 1); }
        if (!o.ok && a + w < cx - 8 && go) { o.ok = true; G.score++; this.sfx('coin'); } }
      G.ob = G.ob.filter((o) => o.x - G.x > -40);
      if (!this.over || this.over > 1.2) { const loop = go && G.y === 0, hop = loop ? Math.abs(Math.sin(this.time * 16)) * 2 : 0, f = G.y > 0 ? 3 : loop ? Math.floor(this.time * 13) % 3 : 1, s = Math.max(4, 12 - G.y * 0.12); P.ellipse(cx, gy + 3, s, 2, 'rgba(12,32,16,0.45)'); if (loop && Math.random() < 0.2) this.puff(cx - 10, gy + 2, ['#c8a878', '#a88858'], 1, 14, 20, 2); x.save(); x.translate(cx, Math.round(gy + 4 - G.y - hop)); if (G.dead) x.rotate(0.5); x.drawImage(KIPLOS, f * 34, 0, 34, 34, -17, -33, 34, 34); x.restore(); }
      text(x, `${G.score}`, 24, 54, 28, '#ffffff'); if (best) text(x, `record ${best}`, 42, 53, 13, '#fff0a0', 'left');
      if (G.dead && !this.over) { G.dead -= dt; if (G.dead <= 0) { const s = G.score >= 20 ? 3 : G.score >= 10 ? 2 : G.score >= 4 ? 1 : 0; this.finish(G.score, G.score > best ? `Nieuw record: ${G.score}!` : `Je sprong ${G.score} keer!`, s, G.score); } }
    };
    return G;
  },
});
