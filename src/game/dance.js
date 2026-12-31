// Dansen bij buurvrouw Patricia: schuif Frans met je vinger heen en weer en blijf in het licht van de spot, dat op de maat over de vloer zwaait.
import { canvas, Pen, rng } from './pix.js';
import { MiniGames } from './minigames.js';
import { lights, discoBall, dither, GLOW } from './partyart.js';
import zaal from '../images/spel/dans.webp';
import vloer from '../images/spel/dansvloer.webp';
import { figuur } from './figuren.js';

const W = 264, H = 176, WALL = 84, FEET = 146, L0 = 34, L1 = W - 34; // L0..L1 = hoe ver je kunt schuiven
const BAR = 164, STAR = [0.36, 0.56, 0.76]; // zo lang moet je in het licht zijn voor een, twee en drie sterren
const SONGS = [{ name: 'Disco bij Patricia', bpm: 104, bars: 12 }, { name: 'Heupen los', bpm: 116, bars: 14 }, { name: 'Langzaam en dichtbij', bpm: 84, bars: 10 }];
const beeld = (src) => (typeof Image === 'undefined' ? null : Object.assign(new Image(), { src })), ZAAL = beeld(zaal), VLOER = beeld(vloer); // scripts/spel_huis.py: de zaal, en de dansvloer in vier standen
const text = (x, s, a, b, size, c) => { x.font = `${size}px "Jersey 15"`; x.textAlign = 'center'; x.fillStyle = '#1c1020'; for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1]]) x.fillText(s, a + i, b + j); x.fillStyle = c; x.fillText(s, a, b); };

// lichtbundel van de spot: vaste pixelranden, met een heldere vlek op de vloer
const cone = (col) => { const c = canvas(96, FEET - 8), p = new Pen(c.getContext('2d')); for (let y = 0; y < FEET - 14; y++) { const r = 3 + y * 0.27; for (let q = Math.floor(48 - r); q <= 48 + r; q++) if (dither(q, y, 0.5)) p.px(q, y, col); } p.ellipse(48, FEET - 18, 40, 9, col); return c; };

Object.assign(MiniGames.prototype, {
  dans({ nr = 0 } = {}) {
    const song = SONGS[nr % SONGS.length], beat = 60 / (song.bpm * (1 + this.lvl * 0.06)), lead = 2.4, beats = song.bars * 4, end = lead + beats * beat, snd = this.g.sound;
    // om de twee tellen een nieuwe plek: van links naar rechts en terug, met steeds grotere zwaaien
    const r = rng(this.g.state.day * 13 + nr * 7 + 3), spots = [W / 2]; for (let i = 1; i <= beats / 2 + 2; i++) { const side = i % 2 ? -1 : 1, far = i % 7 === 6 ? 0.1 : 0.4 + Math.min(0.35, i * 0.02) + r() * 0.25; spots.push(Math.round(W / 2 + side * far * (L1 - W / 2))); }
    const at = (t) => { const u = Math.max(0, (t - lead) / beat / 2), i = Math.min(spots.length - 2, Math.floor(u)), f = Math.min(1, (u - i) / 0.7), k = f * f * (3 - 2 * f); return spots[i] + (spots[i + 1] - spots[i]) * k; };
    const cones = [cone('#ff90c8'), cone('#ffe890')], balls = [0, 1, 2, 3].map(discoBall);
    const G = { text: 'Schuif heen en weer en dans mee in het licht!', x: W / 2, to: W / 2, v: 0, on: 0, all: 0, run: 0, bt: -99, spin: 0, word: '', wordT: 0 };
    G.tap = G.drag = (x) => { G.to = Math.max(L0, Math.min(L1, x)); };
    G.part = () => (G.all ? G.on / G.all : 0);
    G.auto = () => { G.on = G.all = 20; this.time = end + 0.1; };
    G.draw = (x, dt) => {
      const t = Math.max(0, this.time), P = new Pen(x), bt = Math.floor((t - lead) / beat), b = Math.max(0, bt + 4), play = t > lead && t < end && !this.over, spot = at(t);
      const old = G.x; G.x += (G.to - G.x) * Math.min(1, dt * 13); G.v = G.v * 0.8 + ((G.x - old) / Math.max(dt, 0.001)) * 0.2;
      const off = Math.abs(G.x - spot), hit = off < 30;
      if (play) { G.all += dt; if (hit) { G.on += dt; G.run += dt; } else if (off > 44) G.run = 0; }
      // muziek en maat; dans je mee, dan klinkt de band voller
      if (bt !== G.bt && bt >= -4 && t < end) {
        G.bt = bt; const n = ((bt % 4) + 4) % 4; if (snd) { snd.note('drums', 0, 'k', 0.5); if (n % 2) snd.note('drums', 0, 's', hit ? 0.5 : 0.25); snd.note('gitaar', [110, 110, 130.8, 98][((bt >> 2) % 4 + 4) % 4] * (n % 2 ? 2 : 1), 'bas', 0.55); }
        G.half = t + beat / 2; if (play && hit) this.puff(G.x, FEET - 2, [GLOW[b % 5][0], '#ffffff'], 6, 60, 50, 2);
        if (play && G.run > beat * 7.5) { G.run = 0; G.spin = 0.7; G.word = ['Lekker bezig!', 'Heupen los!', 'Wat een ritme!', 'Swingen, Frans!'][(b >> 3) % 4]; G.wordT = 1.1; this.sfx('pop'); }
      }
      if (G.half && t > G.half) { G.half = 0; if (snd && t < end) snd.note('drums', 0, 'h', 0.7); }
      x.drawImage(ZAAL, 0, 0);
      x.drawImage(VLOER, 0, (((b >> 1) % 4) + 4) % 4 * 54, W, 54, 0, 97, W, 54);
      for (let i = 0; i < 4; i++) { lights(P, i * 66, 26, i * 66 + 66, 26, 7, null, false, i * 7); lights(P, i * 66, 26, i * 66 + 66, 26, 7, b >> 1, true, i * 7); }
      for (let i = 0; i < 12; i++) P.rect(Math.floor((i * 61 + t * 6) % W), 34 + (i * 23) % 32, 2, 1, GLOW[i % 5][0]);
      for (let i = 0; i < 5; i++) figuur(x, `g${i}${[1, 0, 2, 0][(b + i) % 4]}`, 48 + i * 42, 97);
      // de spot, en een pijl naar waar hij heen gaat
      x.globalCompositeOperation = 'screen'; x.globalAlpha = hit ? 0.5 : 0.36; x.drawImage(cones[hit ? 1 : 0], Math.round(spot) - 48, 14); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
      P.rect(131, 12, 1, 14, '#241c2c'); x.drawImage(balls[Math.floor(t * 2) % 4], 123, 25);
      // Patricia danst naast de spot mee, Frans waar je vinger is
      G.gx ??= spot + 36; const gx = G.gx += (Math.min(W - 18, spot + 36) - G.gx) * Math.min(1, dt * 7), pose = [1, 0, 2, 0, 3, 4, 5, 0][b % 8];
      G.spin = Math.max(0, G.spin - dt); const moving = Math.abs(G.v) > 26, him = G.spin ? 5 : moving ? (G.v < 0 ? 4 : 3) : hit ? [0, 1, 0, 2, 3, 4, 1, 2][b % 8] : 0, hop = !moving && hit && (t - lead) / beat % 1 < 0.3 ? 3 : 0;
      for (const a of [gx, G.x]) { x.globalAlpha = 0.45; P.ellipse(Math.round(a), FEET, 15, 3, '#1c1020'); x.globalAlpha = 1; }
      figuur(x, `p${pose}`, gx, FEET, pose === 5 ? 3 : 0); figuur(x, `h${him}`, G.x, FEET, hop, G.spin && Math.floor(G.spin * 11) % 2);
      // schuifbalk: de roze plek is het licht, de knop ben jij
      P.rect(L0 - 14, BAR - 6, L1 - L0 + 28, 13, '#4a1c10'); P.rect(L0 - 13, BAR - 5, L1 - L0 + 26, 11, '#e88c34'); P.rect(L0 - 11, BAR - 3, L1 - L0 + 22, 7, '#2c1c2c'); const s = Math.round(spot); P.rect(s - 20, BAR - 3, 40, 7, hit ? '#f8d850' : '#e8589c'); P.rect(s - 20, BAR - 3, 40, 2, hit ? '#fff4b0' : '#ff9cc8');
      const k = Math.round(G.x); P.ellipse(k, BAR, 11, 9, '#2a1410'); P.ellipse(k, BAR, 10, 8, '#fff8e0'); P.ellipse(k, BAR + 1, 9, 6, '#f0a840'); P.ellipse(k - 2, BAR - 2, 5, 2, '#ffe0a0'); for (const q of [-1, 1]) P.poly([[k + q * 7, BAR], [k + q * 3, BAR - 3], [k + q * 3, BAR + 4]], '#5a2410');
      if (play) { P.rect(82, 40, 100, 7, '#1c1020'); P.rect(83, 41, 98, 5, '#50304c'); P.rect(83, 41, 98 * G.on / (beats * beat), 5, '#ff6cac'); P.rect(83, 41, 98 * G.on / (beats * beat), 1, '#ffc0dc'); for (const q of STAR) P.rect(83 + 98 * q, 40, 1, 7, '#ffe858'); }
      G.wordT = Math.max(0, G.wordT - dt); if (G.wordT) text(x, G.word, W / 2, 66 + G.wordT * 8, 22, '#ffe858');
      if (t < lead) text(x, t < 0.8 ? song.name : t < 1.6 ? 'Klaar?' : 'Dansen!', W / 2, 74, 26, '#ffffff');
      if (t > end && !this.over) { const v = G.part(), n = STAR.filter((q) => v > q).length; G.perfect = v > 0.92; this.finish(n, ['Je danst als een tuinhek', 'Je heupen komen los!', 'Iedereen kijkt naar jou!', 'De koning van de dansvloer!'][n], n); }
    };
    return G;
  },
});
