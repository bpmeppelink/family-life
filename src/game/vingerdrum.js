// Drummen met je vingers: je kijkt van bovenaf op het drumstel en slaat met zoveel vingers tegelijk als je wilt.
// Bij een nummer trekt om elke trommel een ring dicht; raakt de ring de rand, dan sla je. Vrij drummen heeft geen noten.
import { Pen } from './pix.js';
import { MiniGames } from './minigames.js';
import { KLEUR } from './muziekart.js';
import drumstel from '../images/spel/drumstel.webp';

const KIT = typeof Image === 'undefined' ? null : Object.assign(new Image(), { src: drumstel }); // scripts/spel_drumstel.py
// midden en straal van wat je ziet; hit = een ruimer vlak om te raken; c = kleur van de ring. De letters staan bij DRUMS in sound.js.
const PADS = {
  h: { x: 29, y: 95, rx: 25, ry: 22, c: 2 }, x: { x: 68, y: 30, rx: 28, ry: 21, c: 3 }, p: { x: 188, y: 28, rx: 22, ry: 18, c: 3 }, r: { x: 217, y: 95, rx: 36, ry: 31, c: 2 },
  t: { x: 102, y: 52, rx: 19, ry: 16, c: 1 }, s: { x: 86, y: 114, rx: 26, ry: 25, c: 1 }, f: { x: 173, y: 116, rx: 25, ry: 24, c: 1 },
  k: { x: 125, y: 101, rx: 17, ry: 14, c: 0, hit: [125, 112, 17, 42] }, o: { x: 72, y: 153, rx: 11, ry: 16, c: 2 }, // o = het pedaal van de hihat: de open slag
};
const PAD = { o: 'h', b: 'r' }; // op welke plek je een noot slaat
const KEYS = { Space: 'k', KeyK: 'k', KeyF: 's', KeyD: 'h', KeyS: 'o', KeyE: 'x', KeyR: 't', KeyJ: 'f', KeyI: 'p', KeyL: 'r' };
// "k+h" = tegelijk, "h.5" = een halve tel. Eigen ritmes; elk nummer begint met losse slagen en eindigt met twee vingers.
const tune = (s) => { let t = 0; const out = []; for (const q of s.trim().split(/\s+/)) { const [, ks, len] = /^([a-z+-]+)([\d.]*)$/.exec(q); for (const k of ks.split('+')) if (k !== '-') out.push({ k, t }); t += +len || 1; } return out; };
const SONGS = [
  { name: 'Rock in de schuur', bpm: 112, notes: tune('k h s h k h s o k+h h s+h h k+h h s+h o k+r r s+r r k+r r s+r b t t f f k+x s k.5 k.5 s k+x2') },
  { name: 'Stampen op het erf', bpm: 104, notes: tune('f f s - f f s p k+f f s+f f k+f f s+p - k t s t k t f - k+h h.5 h.5 s+h h k+h h.5 h.5 s+h o t.5 t.5 f.5 f.5 s - k+x2') },
  { name: 'Regen op golfplaat', bpm: 92, notes: tune('h h s h k h.5 h.5 s o k+h.5 h.5 h s+h.5 h.5 h k+h.5 h.5 h s+h o k+r r.5 r.5 s+r b k+r r.5 r.5 s+r b t.5 t.5 s.5 s.5 f.5 f.5 k p+k - k+x2') },
];
const BIAS = 'family-life-maat', SHOW = 1.25; // SHOW = hoelang je een ring ziet aankomen
const text = (x, s, a, b, size, c) => { x.font = `${size}px "Jersey 15"`; x.textAlign = 'center'; x.fillStyle = '#1c1020'; for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1]]) x.fillText(s, a + i, b + j); x.fillStyle = c; x.fillText(s, a, b); };
// ring van losse pixels, dik = lijndikte
const ring = (x, p, z, c, dik = 2) => { x.fillStyle = c; const n = Math.ceil((p.rx + p.ry) * z * 3.4), seen = new Set(); for (let i = 0; i < n; i++) { const a = (i / n) * 6.2832, u = Math.round(p.x + Math.cos(a) * p.rx * z), v = Math.round(p.y + Math.sin(a) * p.ry * z), q = u * 999 + v; if (!seen.has(q)) { seen.add(q); x.fillRect(u - (dik >> 1), v - (dik >> 1), dik, dik); } } };
const dist = (p, x, y) => { const [a, b, u, v] = p.hit || [p.x, p.y, p.rx, p.ry]; return Math.hypot((x - a) / u, (y - b) / v); };

Object.assign(MiniGames.prototype, {
  vingerdrum({ nr = 0, vrij = false }) {
    const song = SONGS[nr % SONGS.length], beat = 60 / (song.bpm * (Math.min(1, 0.74 + nr * 0.05) + this.lvl * 0.05)), lead = 2.8, snd = this.g.sound;
    const notes = vrij ? [] : song.notes.map((n) => ({ ...n, pad: PAD[n.k] || n.k, at: lead + n.t * beat })), last = vrij ? Infinity : notes[notes.length - 1].at;
    const G = { notes, vrij, text: vrij ? 'Vrij drummen: sla erop los!' : `${song.name}: sla als de ring dicht is!`, combo: 0, hit: 0, stray: 0, flash: {}, was: {} };
    // net als bij de andere muziekspelletjes loopt alles op de echte klok
    const clock = () => performance.now() / 1000, ctx = snd && snd.ctx, late = Math.min(0.2, Math.max(0, (ctx && (ctx.outputLatency || ctx.baseLatency)) || 0));
    let bias = Math.max(-0.12, Math.min(0.16, +localStorage.getItem(BIAS) || 0)); G.t0 = clock(); G.seen = G.t0;
    const near = (pad, t) => notes.filter((q) => !q.done && q.pad === pad && Math.abs(q.at - t) < 0.3).sort((a, b) => Math.abs(a.at - t) - Math.abs(b.at - t))[0];
    // k = de slag die je raakt; also = plekken vlak ernaast, die tellen mee als daar net een noot klaarstaat
    G.press = (k, stamp = 0, also = []) => {
      const raw = (stamp && Math.abs(stamp / 1000 - clock()) < 0.25 ? stamp / 1000 : clock()) - G.t0 - late, t = raw - bias; let pad = PAD[k] || k, n = this.over ? null : near(pad, t);
      if (!this.over) for (const q of also) if (!n && (n = near(PAD[q] || q, t))) pad = n.pad;
      G.flash[k === 'o' && !n ? 'o' : pad] = 0.2;
      if (!n) { if (snd) snd.drumstel(k, vrij || this.over ? 1 : 0.5); if (!vrij && !this.over && t > lead - 0.4 && t < last + 0.3 && t - (G.was[pad] ?? -9) > 0.2) { G.stray++; G.combo = 0; } return; }
      const off = Math.abs(n.at - t), p = PADS[pad]; bias = Math.max(-0.12, Math.min(0.16, bias + (raw - n.at - bias) * 0.12)); localStorage.setItem(BIAS, bias.toFixed(3));
      n.done = true; G.was[pad] = t; G.hit++; G.combo++; G.good = off < 0.11 ? 'Perfect!' : 'Goed!'; G.goodT = 0.4; if (snd) snd.drumstel(n.k); this.puff(p.x, p.y, KLEUR[p.c], 9, 90, 120, 2);
    };
    G.tap = (x, y, stamp) => {
      const all = Object.keys(PADS).map((k) => [k, dist(PADS[k], x, y)]).filter((q) => q[1] < 1.4).sort((a, b) => a[1] - b[1]); if (!all.length) return; let k = all[0][0];
      if (k === 'r' && all[0][1] < 0.34) k = 'b'; G.press(k, stamp, all.slice(1).map((q) => q[0])); // midden op de ride zit de bel
    };
    G.key = (c) => { if (KEYS[c]) G.press(KEYS[c]); };
    G.auto = () => { for (const n of notes) { n.done = true; G.hit++; } G.t0 = clock() - last - 1.2; };
    G.draw = (x, dt) => {
      const c = clock(); if (c - G.seen > 0.4) G.t0 += c - G.seen; G.seen = c; // spel stond even stil
      const t = c - G.t0 - late, bt = Math.floor((t - lead) / beat); x.drawImage(KIT, 0, 0);
      if (!vrij && bt !== G.bt && t > lead - beat * 4.2 && t < last + beat && !this.over) { G.bt = bt; if (snd) snd.note('tik', bt % 4 ? 0 : 1); }
      // net geslagen: het vel licht op en er loopt een kring uit
      for (const k in G.flash) { const f = G.flash[k] = Math.max(0, G.flash[k] - dt), p = PADS[k]; if (!f) continue; x.globalAlpha = f * 3; new Pen(x).ellipse(p.x, p.y, p.rx - 2, p.ry - 2, KLEUR[p.c][1]); x.globalAlpha = f * 5; ring(x, p, 1.3 - f * 1.5, '#ffffff', 1); x.globalAlpha = 1; }
      const next = notes.find((n) => !n.done && !n.miss && n.at - t < SHOW);
      for (let i = notes.length - 1; i >= 0; i--) {
        const n = notes[i], d = n.at - t, p = PADS[n.pad]; if (n.done) continue; if (d < -0.3 && !n.miss) { n.miss = true; G.combo = 0; } if (d > SHOW || d < -0.3 || notes.filter((q) => !q.done && !q.miss && q.pad === n.pad && q.at < n.at).length > 1) continue; // hooguit twee ringen per trommel
        const hot = Math.abs(d) < 0.12, col = KLEUR[p.c], z = 1 + Math.max(0, d) / SHOW * 1.1;
        if (next && n.at === next.at) { x.globalAlpha = hot ? 0.75 : 0.35; new Pen(x).ellipse(p.x, p.y, p.rx - 2, p.ry - 2, col[1]); } // wat nu aan de beurt is, licht op
        x.globalAlpha = Math.min(1, (SHOW - d) * 4) * (d < 0 ? 1 + d * 2.5 : 1); ring(x, p, 1, '#1c1020', 3); ring(x, p, 1, col[2], 1); ring(x, p, z, '#1c1020', 4); ring(x, p, z, hot ? '#ffffff' : col[1], 2); x.globalAlpha = 1;
      }
      G.goodT = Math.max(0, (G.goodT || 0) - dt); if (G.goodT) text(x, G.good, 132, 76 + G.goodT * 20, 22, G.good === 'Perfect!' ? '#ffe858' : '#c8ff98'); if (G.combo > 3) text(x, `${G.combo} op rij`, 232, 168, 17, '#ffffff');
      if (vrij) return;
      if (t < lead - 0.3) text(x, t < 0.9 ? 'Klaar?' : t < 1.6 ? 'En...' : 'Spelen!', 132, 84, 28, '#ffffff');
      if (t > last + 0.7 && !this.over) { const k = (G.hit - Math.max(0, G.stray - notes.length * 0.1) * 0.35) / notes.length, s = k > 0.85 ? 3 : k > 0.55 ? 2 : k > 0.2 ? 1 : 0; G.perfect = G.hit === notes.length && !G.stray; this.finish(s, ['De kippen vonden het mooi', 'Dat swingt al een beetje!', 'Wat een optreden!', 'De hele buurt klapt!'][s], s); }
    };
    return G;
  },
});
