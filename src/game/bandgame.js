// Minigame van het bandje: jij geeft aan wie er moet spelen. Links Manny (drums), midden Hans (gitaar), rechts Anita (piano).
// Elke noot die je raakt, hoor je echt; mis je er te veel van iemand, dan raakt die de draad kwijt.
import { Pen } from './pix.js';
import { MiniGames } from './minigames.js';
import { lights, GLOW } from './partyart.js';
import { speel, muzikant, KLEUR } from './muziekart.js';
import studio from '../images/spel/band.webp';
import kamer from '../images/spel/optreden.webp';

const W = 264, H = 176, LW = 86, LX = 3, FLOOR = 82, LINE = 152, FALL = 50; // LINE = midden van de knoppen, FALL = pixels per seconde
const BIAS = 'family-life-maat';
const F = { C: 261.63, D: 293.66, E: 329.63, F: 349.23, G: 392, A: 440, B: 493.88, g: 196, a: 220, c: 523.25 };
const CHORD = { C: ['C', 'E', 'G'], F: ['F', 'A', 'c'], G: ['g', 'B', 'D'], a: ['a', 'C', 'E'] };
// eigen liedjes: per maat een akkoord en acht achtste noten waar de gitaar uit speelt
const SONGS = [
  { name: 'Kippen op de snelweg', bpm: 104, bars: [['C', 'CCEGAGEC'], ['C', 'CEGAcAGE'], ['F', 'FFAcAAFF'], ['C', 'CCEGGEDC'], ['G', 'GGBBDDBG'], ['F', 'FAcAFFED'], ['C', 'CEGAcAGE'], ['G', 'GGFFEEDD']] },
  { name: 'Tranen in mijn regenton', bpm: 88, bars: [['C', 'EEEDCCEG'], ['a', 'AAGEEECC'], ['F', 'FFFEDDFA'], ['G', 'GGFFEEDD'], ['C', 'GGGEccBA'], ['a', 'AAGECCDE'], ['F', 'FFAAGGFF'], ['G', 'GGBBDDCC']] },
  { name: 'Heupen van hooi', bpm: 114, bars: [['a', 'AAcAGGEE'], ['F', 'FFAcAAFF'], ['C', 'EEGGccGE'], ['G', 'DDGGBBGD'], ['a', 'AcAGEEGA'], ['F', 'AAFFccAA'], ['C', 'GGEECCEG'], ['G', 'BBGGDDGG']] },
];
// wie is wanneer aan de beurt: m = Manny, f = Hans, a = Anita
const EASY = ['m-f-m-a-', 'm-f-f-a-', 'm-a-m-f-', 'f-f-a-m-'], MID = ['m-f-mfa-', 'm-ffm-a-', 'a-f-mfm-', 'mfm-a-f-', 'f-a-m-fa'];
const COL = [KLEUR[0], KLEUR[1], KLEUR[3]], WHO = ['MANNY', 'HANS', 'ANITA'];
const text = (x, s, a, b, size, c) => { x.font = `${size}px "Jersey 15"`; x.textAlign = 'center'; x.fillStyle = '#1c1020'; for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1]]) x.fillText(s, a + i, b + j); x.fillStyle = c; x.fillText(s, a, b); };

const beeld = (src) => (typeof Image === 'undefined' ? null : Object.assign(new Image(), { src })), STUDIO = beeld(studio), KAMER = beeld(kamer); // scripts/spel_muziek.py

Object.assign(MiniGames.prototype, {
  band({ song: nr = 0, gig = false, easy = false, sleepy = false, name = '', wear = 'gewoon' }) {
    const song = SONGS[nr % SONGS.length], beat = 60 / (song.bpm * (easy ? 0.86 : 1) * (1 + this.lvl * 0.05)), lead = 2.8, bars = gig ? 14 : easy ? 8 : 11, snd = this.g.sound;
    const drum = (b, i) => (b % 4 < 3 ? (i % 4 ? 's' : 'k') : i === 6 ? 'x' : i === 4 ? 'f' : i ? 's' : 't'); // elke vierde maat over de toms, met een klap op het bekken
    const notes = []; for (let b = 0; b < bars; b++) { const [chord, mel] = song.bars[b % 8], set = easy || b < 2 ? EASY : MID, pat = set[(b * 3 + (b >> 2)) % set.length]; for (let i = 0; i < 8; i++) { const l = 'mfa'.indexOf(pat[i]); if (l >= 0) notes.push({ lane: l, at: lead + (b * 4 + i / 2) * beat, k: l === 0 ? drum(b, i) : mel[i], chord }); } }
    const last = notes[notes.length - 1].at, bg = gig ? KAMER : STUDIO;
    const G = { notes, text: 'Tik op wie er aan de beurt is!', hit: 0, stray: 0, combo: 0, flash: [0, 0, 0], bob: [0, 0, 0], was: [-9, -9, -9], awake: [sleepy ? 0 : 3, 3, 3] };
    // net als bij de andere muziekspelletjes loopt alles op de echte klok
    const clock = () => performance.now() / 1000, ctx = snd && snd.ctx, late = Math.min(0.2, Math.max(0, (ctx && (ctx.outputLatency || ctx.baseLatency)) || 0));
    let bias = Math.max(-0.12, Math.min(0.16, +localStorage.getItem(BIAS) || 0)); G.t0 = clock(); G.seen = G.t0;
    const sound = (n, vol) => { if (!snd) return; if (n.lane === 0) snd.note('drums', 0, n.k, vol); else if (n.lane === 1) snd.note('gitaar', F[n.k], n.k, vol); else for (const q of CHORD[n.chord]) snd.note('piano', F[q], q, vol * 0.6); };
    const near = (l, t) => notes.filter((q) => !q.done && q.lane === l && Math.abs(q.at - t) < 0.3).sort((a, b) => Math.abs(a.at - t) - Math.abs(b.at - t))[0];
    G.press = (l, side = 0.5, stamp = 0) => {
      const raw = (stamp && Math.abs(stamp / 1000 - clock()) < 0.25 ? stamp / 1000 : clock()) - G.t0 - late, t = raw - bias; let n = near(l, t);
      if (!n && side < 0.25 && l > 0) n = near(l - 1, t); if (!n && side > 0.75 && l < 2) n = near(l + 1, t); // net over de rand telt ook
      G.flash[n ? n.lane : l] = 0.18;
      if (!n) { if (t > lead - 0.4 && t < last + 0.3 && t - G.was[l] > 0.2) { G.stray++; G.combo = 0; if (snd) snd.note('tik', 0, 1); } return; }
      const off = Math.abs(n.at - t); bias = Math.max(-0.12, Math.min(0.16, bias + (raw - n.at - bias) * 0.12)); localStorage.setItem(BIAS, bias.toFixed(3));
      n.done = true; l = n.lane; G.was[l] = t; G.hit++; G.combo++; G.bob[l] = 0.22; G.awake[l] = Math.min(3, G.awake[l] + 1); G.good = off < 0.11 ? 'Perfect!' : 'Goed!'; G.goodT = 0.4; G.goodL = l; sound(n, 1); this.puff(LX + l * LW + LW / 2, LINE, COL[l], 9, 90, 120, 2);
    };
    G.tap = (x, y, stamp) => { const u = (x - LX) / LW, l = Math.max(0, Math.min(2, Math.floor(u))); G.press(l, u - l, stamp); };
    G.key = (c) => { const l = { KeyD: 0, KeyF: 1, KeyG: 2, KeyJ: 2, ArrowLeft: 0, ArrowDown: 1, ArrowRight: 2 }[c]; if (l !== undefined) G.press(l); };
    G.auto = () => { for (const n of notes) { n.done = true; G.hit++; } G.t0 = clock() - last - 1.2; };
    // van het podium weglopen kan niet meer als het nummer begonnen is
    G.quit = () => { if (!gig || clock() - G.t0 < lead) return false; this.finish(0, 'Halverwege van het podium gelopen!', 0); return true; };
    G.draw = (x, dt) => {
      const c = clock(); if (c - G.seen > 0.4) G.t0 += c - G.seen; G.seen = c; const t = c - G.t0 - late, P = new Pen(x), bt = Math.floor((t - lead) / beat); x.drawImage(bg, 0, 0);
      if (bt !== G.bt && t > lead - beat * 4.2 && t < last + beat && !this.over) { G.bt = bt; if (snd) { snd.note('tik', bt % 4 ? 0 : 1); if (bt >= 0 && bt % 2 === 0) { const q = song.bars[(bt >> 2) % 8][0]; snd.note('gitaar', F[q] / (F[q] > 300 ? 2 : 1), 'bas', 0.45); } } } // zachte bas en maat
      const b = Math.max(0, bt + 4);
      if (gig) { for (let i = 0; i < 4; i++) { lights(P, i * 66, 17, i * 66 + 66, 17, 6, null, false, i * 7); lights(P, i * 66, 17, i * 66 + 66, 17, 6, b >> 1, true, i * 7); } x.globalAlpha = 0.16; for (let i = 0; i < 3; i++) { const a = 46 + i * LW, w = Math.sin(t * 0.9 + i * 2) * 26; P.poly([[a - 4, 16], [a + 4, 16], [a + 28 + w, FLOOR], [a - 28 + w, FLOOR]], GLOW[(b >> 2) + i & 3][1]); } x.globalAlpha = 1; }
      // de muzikanten
      for (let l = 0; l < 3; l++) {
        G.bob[l] = Math.max(0, G.bob[l] - dt); G.flash[l] = Math.max(0, G.flash[l] - dt); const a = LX + l * LW + LW / 2, on = G.bob[l] > 0, off = G.awake[l] <= 0, up = on ? 3 : 0;
        x.globalAlpha = 0.4; P.ellipse(a, FLOOR, 24, 3, '#1c1020'); x.globalAlpha = 1;
        muzikant(x, ['manny', 'hans', 'anita'][l], wear, a, 19 - up, { suf: off, knik: t > 0 && (b + l) % 2 ? 1 : 0 });
        if (l === 1) { speel(x, 'gitaartje', a - 30, 45 - up); speel(x, 'vuist', a - 23, 50 - up, 0.65); speel(x, 'vuist', a - 5, 66 - up + (on ? (G.hit % 2 ? 3 : -3) : 0), 0.65); }
        if (l === 0) { speel(x, 'drum', a - 40, 43); if (on) { const k = G.hit % 2 ? 1 : -1; P.ellipse(a + k * 25, 65, 8, 2, '#ffffff'); P.line(a + k * 10, 56, a + k * 24, 64, '#ffd898'); } }
        if (l === 2) { speel(x, 'toetsen', a - 32, 59); if (on) P.rect(a - 28 + (G.hit * 12) % 52, 65, 3, 7, '#ffe060'); }
        if (off) for (let i = 0; i < 3; i++) text(x, l === 0 ? 'z' : '?', a + 18 + i * 7, 34 - i * 6 - Math.sin(t * 3 + i) * 2, 12 + i * 3, '#ffffff');
      }
      // de banen
      for (let l = 0; l < 3; l++) if (G.flash[l]) for (let i = 0; i < 4; i++) { x.globalAlpha = G.flash[l] * 1.2; P.rect(LX + l * LW, FLOOR + 6 + i * 18, LW - 1, H, COL[l][1]); x.globalAlpha = 1; }
      for (let k = -1; k < 6; k++) { const y = LINE - (k * beat - ((((t - lead) % beat) + beat) % beat)) * FALL; if (y > FLOOR + 5 && y < H) for (let l = 0; l < 3; l++) P.rect(LX + l * LW, y, LW - 1, 1, '#6c5c98'); }
      for (let l = 0; l < 3; l++) { const a = LX + l * LW + LW / 2, pr = G.flash[l] ? 2 : 0; speel(x, `${G.flash[l] ? 'B' : 'b'}${l}`, a - 36, LINE - 14); text(x, WHO[l], a, LINE + 21, 13, '#ffffff'); }
      if (gig && t > lead) for (let i = 0; i < 9; i++) { const up = G.combo > 5 && (b + i) % 2 ? 4 : 0; const a = 14 + i * 29.5; if (G.combo > 9 && i % 2 === 0) for (const q of [-10, 7]) { P.rect(a + q - 1, FLOOR - 4 - up, 5, 20, '#100a16'); P.rect(a + q, FLOOR - 3 - up, 3, 18, '#3c2848'); P.rect(a + q, FLOOR - 3 - up, 3, 4, '#c08060'); } speel(x, `h${(i * 2 + (i >> 1)) % 3}`, a - 11, FLOOR - 1 - up); } // hoofden van het publiek
      x.save(); x.beginPath(); x.rect(0, FLOOR + 5, W, H); x.clip();
      for (const n of notes) {
        if (n.done) continue; const y = LINE - (n.at - t) * FALL; if (t - n.at > 0.3 && !n.miss) { n.miss = true; G.combo = 0; G.awake[n.lane]--; } if (y < FLOOR - 8 || y > H + 8) continue;
        const a = LX + n.lane * LW + LW / 2, hot = Math.abs(n.at - t) < 0.12; x.globalAlpha = n.miss ? 0.25 : 1; speel(x, `${hot ? 'M' : 'm'}${n.lane}`, a - 22, y - 7); x.globalAlpha = 1;
      }
      x.restore();
      G.goodT = Math.max(0, (G.goodT || 0) - dt); if (G.goodT) text(x, G.good, LX + G.goodL * LW + LW / 2, 118 + G.goodT * 20, 18, G.good === 'Perfect!' ? '#ffe858' : '#c8ff98'); if (G.combo > 4) text(x, `${G.combo} op rij`, W / 2, 100, 16, '#ffffff');
      if (t < lead - 0.3) { text(x, gig ? name : song.name, W / 2, 104, 24, '#ffe858'); text(x, gig ? `met "${song.name}"` : t < 1.4 ? 'Klaar?' : 'Een, twee, drie...', W / 2, 124, 17, '#ffffff'); }
      if (t > last + 0.7 && !this.over) { const k = (G.hit - Math.max(0, G.stray - notes.length * 0.1) * 0.35) / notes.length, s = k > 0.85 ? 3 : k > 0.55 ? 2 : k > 0.2 ? 1 : 0; this.finish(s, (gig ? ['Het publiek zoekt zijn jas', 'Een beleefd applausje', 'De hele kamer klapt mee!', 'Toegift! Toegift!'] : ['Dat was vooral veel lawaai', 'Het begint ergens op te lijken', 'Dat klinkt als een echte band!', 'Wat een samenspel!'])[s], s); }
    };
    return G;
  },
});
