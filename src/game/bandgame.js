// Minigame van het bandje: jij geeft aan wie er moet spelen. Links Manny (drums), midden Frans (gitaar), rechts Anita (piano).
// Elke noot die je raakt, hoor je echt; mis je er te veel van iemand, dan raakt die de draad kwijt.
import { canvas, Pen, hash } from './pix.js';
import { MiniGames } from './minigames.js';
import { guitar, neon } from './studio.js';
import { mate } from './band.js';
import { guest, lights, GLOW } from './partyart.js';
import { wood } from './art.js';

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
// wie is wanneer aan de beurt: m = Manny, f = Frans, a = Anita
const EASY = ['m-f-m-a-', 'm-f-f-a-', 'm-a-m-f-', 'f-f-a-m-'], MID = ['m-f-mfa-', 'm-ffm-a-', 'a-f-mfm-', 'mfm-a-f-', 'f-a-m-fa'];
const COL = [['#a01c30', '#f04858', '#ffb0a8'], ['#a86c10', '#f8c030', '#fff0a0'], ['#1c4c98', '#48a0f0', '#c0e8ff']], WHO = ['MANNY', 'FRANS', 'ANITA'];
const text = (x, s, a, b, size, c) => { x.font = `${size}px "Jersey 15"`; x.textAlign = 'center'; x.fillStyle = '#1c1020'; for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1]]) x.fillText(s, a + i, b + j); x.fillStyle = c; x.fillText(s, a, b); };

const stage = (gig) => {
  const c = canvas(W, H), p = new Pen(c.getContext('2d'));
  for (let y = 0; y < FLOOR - 10; y++) for (let x = 0; x < W; x++) {
    if (gig) { const m = x % 16, n = (y + (x >> 4) % 2 * 8) % 16; p.px(x, y, (m === 4 && n > 3 && n < 9) || (n === 6 && m > 1 && m < 7) ? '#80486c' : (x >> 3) % 2 ? '#5c3454' : '#64385c'); } else { const l = (y >> 3) % 2 * 8; p.px(x, y, y % 8 === 7 || (x + l) % 16 === 15 ? '#241c34' : hash((x + l) >> 4, y >> 3, 3) > 0.6 ? '#443458' : '#3a2c4c'); }
  }
  wood(p, 0, FLOOR - 10, W, 14, gig ? '#a06c44' : '#6a4028', { plank: 6 }); p.rect(0, FLOOR - 11, W, 1, '#24141c'); if (!gig) neon(p, 'STUDIO', 66, 26, '#a02878', '#ffb0e8', 2);
  return c;
};

Object.assign(MiniGames.prototype, {
  band({ song: nr = 0, gig = false, easy = false, sleepy = false, name = '', wear = 'gewoon' }) {
    const song = SONGS[nr % SONGS.length], beat = 60 / (song.bpm * (easy ? 0.86 : 1) * (1 + this.lvl * 0.05)), lead = 2.8, bars = gig ? 14 : easy ? 8 : 11, snd = this.g.sound;
    const notes = []; for (let b = 0; b < bars; b++) { const [chord, mel] = song.bars[b % 8], set = easy || b < 2 ? EASY : MID, pat = set[(b * 3 + (b >> 2)) % set.length]; for (let i = 0; i < 8; i++) { const l = 'mfa'.indexOf(pat[i]); if (l >= 0) notes.push({ lane: l, at: lead + (b * 4 + i / 2) * beat, k: l === 0 ? (i === 6 && b % 4 === 3 ? 'x' : i % 4 === 0 ? 'k' : 's') : mel[i], chord }); } }
    const last = notes[notes.length - 1].at, bg = stage(gig), man = this.g.sheet;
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
        const im = l === 1 ? man.downIdle : mate(l ? 'anita' : 'manny', wear)[off ? 0 : on ? (G.hit % 2 ? 1 : 2) : 0]; x.globalAlpha = 0.4; P.ellipse(a, FLOOR, 24, 3, '#1c1020'); x.globalAlpha = 1;
        x.drawImage(im, Math.round(a - im.width * 0.95), Math.round(FLOOR + 1 - im.height * 1.9 - up + (off ? 3 : 0)), Math.round(im.width * 1.9), Math.round(im.height * 1.9));
        if (l === 1) { x.save(); x.translate(a + 1, 62 - up); x.rotate(-0.95); x.scale(1.4, 1.4); guitar(new Pen(x), -5, -26, '#c82c2c', '#ff7860'); x.restore(); }
        if (l === 0) { for (const q of [-22, 22]) { P.rect(a + q - 10, 63, 21, 11, '#c02c34'); P.ellipse(a + q, 63, 10, 3, '#d8dce8'); P.ellipse(a + q, 63, 9, 2, '#fff8f0'); } P.ellipse(a, 73, 14, 11, '#7c1824'); P.ellipse(a, 73, 12, 9, '#f4f0e4'); P.rect(a + 32, 53, 1, 28, '#a0a8b8'); P.ellipse(a + 32, 52 + (on ? 1 : 0), 9, 2, '#ffe070'); }
        if (l === 2) { P.rect(a - 32, 60, 64, 14, '#5a2c1c'); P.rect(a - 32, 60, 64, 2, '#b87048'); P.rect(a - 29, 63, 58, 8, '#ffffff'); for (let i = 0; i < 14; i++) { P.rect(a - 25 + i * 4, 63, 1, 8, '#b8b4c4'); if (i % 7 !== 2 && i % 7 !== 6) P.rect(a - 26 + i * 4, 63, 3, 5, '#1c1820'); } if (on) P.rect(a - 24 + (G.hit * 12) % 44, 63, 7, 8, '#ffe060'); for (const q of [-26, 24]) P.rect(a + q, 74, 3, 9, '#3c1c14'); }
        if (off) for (let i = 0; i < 3; i++) text(x, l === 0 ? 'z' : '?', a + 18 + i * 7, 34 - i * 6 - Math.sin(t * 3 + i) * 2, 12 + i * 3, '#ffffff');
      }
      // de banen
      P.rect(0, FLOOR + 3, W, H, '#4a1c10'); for (let l = 0; l < 3; l++) { const a = LX + l * LW; P.rect(a, FLOOR + 5, LW - 1, H, l % 2 ? '#241c38' : '#2c2244'); if (G.flash[l]) { x.globalAlpha = G.flash[l] * 3; P.rect(a, FLOOR + 5, LW - 1, H, COL[l][1]); x.globalAlpha = 1; } }
      for (let k = -1; k < 6; k++) { const y = LINE - (k * beat - ((((t - lead) % beat) + beat) % beat)) * FALL; if (y > FLOOR + 5 && y < H) for (let l = 0; l < 3; l++) P.rect(LX + l * LW, y, LW - 1, 1, '#4a3c68'); }
      for (let l = 0; l < 3; l++) { const a = LX + l * LW + LW / 2, pr = G.flash[l] ? 2 : 0; P.ellipse(a, LINE + 2, 34, 13, '#140c20'); P.ellipse(a, LINE, 34, 13, '#ffffff'); P.ellipse(a, LINE, 32, 11, '#140c20'); P.ellipse(a, LINE + pr, 31, 10, COL[l][0]); P.ellipse(a, LINE - 1 + pr, 30, 9, G.flash[l] ? COL[l][2] : COL[l][1]); text(x, WHO[l], a, LINE + 21, 13, '#ffffff'); }
      if (gig && t > lead) for (let i = 0; i < 9; i++) { const up = G.combo > 5 && (b + i) % 2 ? 4 : 0; x.globalAlpha = 0.9; const a = 14 + i * 29.5; P.ellipse(a, FLOOR + 8 - up, 6, 6, '#1c1020'); P.rect(a - 8, FLOOR + 12 - up, 17, 6, '#1c1020'); if (G.combo > 9 && i % 2 === 0) { P.rect(a - 9, FLOOR - 2 - up, 3, 14, '#1c1020'); P.rect(a + 7, FLOOR - 2 - up, 3, 14, '#1c1020'); } x.globalAlpha = 1; } // hoofden van het publiek
      x.save(); x.beginPath(); x.rect(0, FLOOR + 5, W, H); x.clip();
      for (const n of notes) {
        if (n.done) continue; const y = LINE - (n.at - t) * FALL; if (t - n.at > 0.3 && !n.miss) { n.miss = true; G.combo = 0; G.awake[n.lane]--; } if (y < FLOOR - 8 || y > H + 8) continue;
        const a = LX + n.lane * LW + LW / 2, hot = Math.abs(n.at - t) < 0.12; x.globalAlpha = n.miss ? 0.25 : 1; P.ellipse(a, y + 1, 21, 6, '#140c20'); P.ellipse(a, y, 20, 6, hot ? '#ffffff' : COL[n.lane][0]); P.ellipse(a, y - 1, 18, 4, COL[n.lane][1]); P.ellipse(a - 6, y - 2, 7, 1, COL[n.lane][2]); x.globalAlpha = 1;
      }
      x.restore();
      G.goodT = Math.max(0, (G.goodT || 0) - dt); if (G.goodT) text(x, G.good, LX + G.goodL * LW + LW / 2, 118 + G.goodT * 20, 18, G.good === 'Perfect!' ? '#ffe858' : '#c8ff98'); if (G.combo > 4) text(x, `${G.combo} op rij`, W / 2, 100, 16, '#ffffff');
      if (t < lead - 0.3) { text(x, gig ? name : song.name, W / 2, 104, 24, '#ffe858'); text(x, gig ? `met "${song.name}"` : t < 1.4 ? 'Klaar?' : 'Een, twee, drie...', W / 2, 124, 17, '#ffffff'); }
      if (t > last + 0.7 && !this.over) { const k = (G.hit - Math.max(0, G.stray - notes.length * 0.1) * 0.35) / notes.length, s = k > 0.85 ? 3 : k > 0.55 ? 2 : k > 0.2 ? 1 : 0; this.finish(s, (gig ? ['Het publiek zoekt zijn jas', 'Een beleefd applausje', 'De hele kamer klapt mee!', 'Toegift! Toegift!'] : ['Dat was vooral veel lawaai', 'Het begint ergens op te lijken', 'Dat klinkt als een echte band!', 'Wat een samenspel!'])[s], s); }
    };
    return G;
  },
});
