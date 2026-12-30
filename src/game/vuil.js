// Vuil op de vloer om op te zuigen. Elke kamer heeft vuil dat daar hoort: tuinaarde met modderige schoenafdrukken in de gang, koekkruimels in de keuken,
// popcorn in de woonkamer, papiersnippers in de werkkamer en grote stofvlokken in de andere kamers.
// Elke soort heeft een donkere rand en een lichte kant, zodat hij op elke vloer opvalt. Met de stofzuiger in de hand krijgt vuil een knipperende rand.
import { makeSprite, canvas, hash, rng } from './pix.js';
import { omtrek } from './farm.js';

export const VW = 28, VH = 20;          // maat van een tekening; het midden is de plek van het vuil
const PER = { Gang: ['aarde', 'aarde', 'pluis'], Hal: ['aarde', 'aarde', 'pluis'], Bijkeuken: ['aarde', 'pluis'], Keuken: ['kruimels'], Woonkamer: ['popcorn', 'kruimels', 'pluis'], Werkkamer: ['snippers', 'pluis'] };
export const soort = (kamer, seed) => { const l = PER[kamer] || ['pluis']; return l[seed % l.length]; };

// vieze veeg onder het hoopje, met losse spikkels eromheen
const veeg = (p, c, r, seed) => {
  for (let y = 0; y < VH; y++) for (let x = 0; x < VW; x++) { const u = (x + 0.5 - VW / 2) / 13, v = (y + 1 - VH / 2 - 2) / 7.5, d = u * u + v * v + (hash(x >> 1, y >> 1, seed) - 0.5) * 0.5; if (d < 0.95) p.px(x, y, c); }
  for (let i = 0; i < 9; i++) p.px(1 + r() * (VW - 2), 2 + r() * (VH - 3), c);
};
const VEEG = { pluis: 'rgba(40,30,44,0.38)', aarde: 'rgba(48,26,14,0.36)', kruimels: 'rgba(66,34,14,0.36)', popcorn: 'rgba(84,48,10,0.38)', snippers: 'rgba(40,30,44,0.32)' };

const TEKEN = {
  // stofvlok: ronde pluizenbol met piekjes rondom en krullen erin, en een kleintje ernaast; de losse haren komen uit ONDER
  pluis(p, r) {
    const bol = (cx, cy, R, s) => {
      const n = Math.round(R * 4.5);
      for (let i = 0; i < n; i++) { const a = (i / n) * 6.283, d = R * (0.95 + hash(i, s, 4) * 0.45); p.line(cx, cy, cx + Math.cos(a) * d * 1.15, cy + Math.sin(a) * d * 0.9, Math.sin(a + 0.6) > 0.25 ? '#a09aa2' : '#dcd6d0'); }
      for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) { const d = Math.hypot(x, y) / R; if (d > 0.92) continue; const l = -x * 0.5 / R - y * 0.8 / R + (hash(cx + x, cy + y, s) - 0.5) * 0.4; p.px(cx + x, cy + y, l > 0.35 ? '#f8f4ee' : l > -0.2 ? '#d6d0cc' : '#b0aab0'); }
      for (let t = 0; t < 40; t++) { const a = t * 0.27 + s, d = R * 0.8 * (1 - t / 46); if (t % 9 < 6) p.px(cx + Math.cos(a) * d, cy + Math.sin(a) * d, '#8c8692'); } // krul
    };
    bol(11, 9, 6, 1); bol(23, 14, 2, 2);
  },
  // twee modderige schoenafdrukken met profiel, kluitjes aarde en een blaadje van buiten
  aarde(p, r) {
    for (const [X, Y, m] of [[5, 5, 0], [14, 0, 1]]) ZOOL.forEach((q, j) => [...q].forEach((c, i) => {
      const x = X + (m ? 6 - i : i); if (c === '.') return; p.px(x, Y + j, c === '-' ? '#3a2010' : i < 2 && !m || i > 4 && m || q === ZOOL[0] ? '#a8744a' : hash(x, Y + j, 2) > 0.75 ? '#8c5c36' : '#74482a');
    }));
    for (const [x, y, a, b] of [[2, 17, 2, 1], [24, 13, 2, 2], [17, 18, 1, 1], [1, 4, 1, 1]]) { p.ellipse(x, y, a, b, '#643e24'); p.rect(x - a + 1, y - b, Math.max(1, a), 1, '#b88858'); }
    p.poly([[22, 5], [23, 2], [27, 1], [26, 4]], '#58a838'); p.line(23, 4, 26, 2, '#b8e878');
  },
  // halve koek met een hap eruit en grove kruimels
  kruimels(p, r) {
    p.ellipse(10, 9, 6, 5, '#b8702c'); p.ellipse(9, 8, 5, 4, '#e8a850'); p.ellipse(8, 6, 3, 1, '#ffd88c');
    for (let y = 1; y < 12; y++) for (let x = 9; x < 19; x++) if (Math.hypot(x - 15.5, y - 4.5) < 4.4) p.ctx.clearRect(x, y, 1, 1);
    for (const [x, y] of [[7, 7], [11, 10], [7, 11]]) { p.rect(x, y, 2, 2, '#4c2410'); p.px(x, y, '#8c5030'); }
    for (const [x, y, s] of [[16, 3, 2], [20, 8, 3], [23, 3, 1], [6, 17, 1], [18, 16, 1], [17, 13, 2], [24, 13, 2], [4, 15, 2], [13, 16, 2], [21, 15, 1], [2, 9, 1]]) { p.rect(x, y, s, s, '#f0b860'); p.px(x + s - 1, y + s - 1, '#b8702c'); }
  },
  // gemorste popcorn
  popcorn(p, r) {
    for (const [x, y] of [[7, 7], [14, 5], [11, 11], [19, 10], [4, 13], [17, 15], [23, 6]]) {
      p.rect(x - 1, y - 2, 3, 5, '#fff6d8'); p.rect(x - 2, y - 1, 5, 3, '#fff6d8'); p.px(x - 1, y - 2, '#ffffff'); p.rect(x, y + 1, 2, 2, '#f0c850'); p.px(x + 2, y + 1, '#d89c30'); p.px(x, y, '#d89c30');
    }
    p.rect(9, 15, 2, 1, '#d89c30'); p.rect(22, 13, 2, 1, '#d89c30');
  },
  // papiersnippers en een prop
  snippers(p, r) {
    p.ellipse(11, 9, 5, 4, '#c4c8d4'); p.ellipse(10, 8, 4, 3, '#ffffff'); p.line(8, 8, 11, 10, '#a0a8b8'); p.line(11, 6, 13, 9, '#a0a8b8'); p.line(9, 11, 12, 11, '#8890a4');
    for (const [x, y, w, h, c] of [[18, 5, 4, 2, '#ffffff'], [20, 10, 3, 3, '#ffe058'], [16, 14, 4, 2, '#ffffff'], [3, 13, 3, 2, '#78d8f8'], [4, 4, 3, 2, '#ffffff'], [23, 14, 2, 2, '#ff90b8'], [9, 15, 3, 2, '#ffe058']]) { p.rect(x, y, w, h, c); p.px(x + w - 1, y + h - 1, '#a0a8b8'); }
  },
};

// het profiel van een schoen (- is een groef)
const ZOOL = ['..###..', '.#####.', '#######', '#-----#', '#######', '#-----#', '#######', '.#---#.', '.#####.', '..###..', '..---..', '.#####.', '.#---#.', '.#####.', '..###..'];
// wat plat op de vloer ligt en geen donkere rand krijgt: haren om een stofvlok
const ONDER = {
  pluis: (p) => { for (const l of [[[4, 12], [1, 10], [1, 6], [3, 4]], [[17, 5], [20, 2], [24, 3], [25, 6]], [[8, 17], [12, 19], [17, 17]]]) l.slice(1).forEach(([x, y], i) => p.line(l[i][0], l[i][1], x, y, '#e4ded8')); p.line(19, 18, 22, 19, '#4890e0'); p.line(22, 19, 25, 18, '#4890e0'); },
};

const voorraad = new Map();
// { img: alles, los: alleen het hoopje, rand: de knipperende rand }
export function vuil(k, seed = 0) {
  const n = seed % 4, key = k + n; if (voorraad.has(key)) return voorraad.get(key);
  const keer = (b) => { if (n % 2 === 0) return b; const c = canvas(b.width, b.height), x = c.getContext('2d'); x.scale(-1, 1); x.drawImage(b, -b.width, 0); return c; }; // de helft ligt in spiegelbeeld
  const los = keer(makeSprite(VW, VH, (p) => TEKEN[k](p, rng(n * 97 + 11))));
  const img = canvas(VW + 2, VH + 2), x = img.getContext('2d'); x.drawImage(keer(makeSprite(VW, VH, (p) => { veeg(p, VEEG[k], rng(n * 31 + 5), n + 1); if (ONDER[k]) ONDER[k](p); }, { outline: false })), 1, 1); x.drawImage(los, 0, 0);
  const o = { img, los, rand: omtrek(los, '#fff4b0') }; voorraad.set(key, o); return o;
}
const KLEUR = { pluis: ['#f6f2ea', '#aaa4a4'], aarde: ['#74482a', '#b07c4c'], kruimels: ['#f0b860', '#b8702c'], popcorn: ['#fff6d8', '#f0c850'], snippers: ['#ffffff', '#ffe058'] };

export class Vuil {
  constructor(game) { this.g = game; this.weg = []; this.t = 0; }
  _soort(d) { const f = this.g.floors[2], q = f.rooms[f.roomAt(d.x, d.y)]; return soort(q ? q.name : '', d.seed); }
  // het hoopje vliegt de zuigmond in
  zuig(d) { const k = this._soort(d); this.weg.push({ x: d.x, y: d.y, k, seed: d.seed, t: 0 }); for (let i = 0; i < 7; i++) this.g.particles.push({ x: d.x + (Math.random() - 0.5) * 16, y: d.y + (Math.random() - 0.5) * 8, vx: (Math.random() - 0.5) * 30, vy: -20 - Math.random() * 25, t: 0.35, c: KLEUR[k][i % 2] }); }
  update(dt) { this.t += dt; if (this.weg.length) { for (const w of this.weg) w.t += dt / 0.28; this.weg = this.weg.filter((w) => w.t < 1); } }
  draw(ctx, cx, cy) {
    const g = this.g, c = g.state.chores; if (!c) return; const zuigt = g.tool === 'vacuum';
    for (const d of c.dust) {
      const x = Math.round(d.x - cx) - 15, y = Math.round(d.y - cy) - 11; if (x < -32 || y < -24 || x > g.vw || y > g.vh) continue;
      const v = vuil(this._soort(d), d.seed); ctx.drawImage(v.img, x, y);
      if (zuigt) { ctx.globalAlpha = 0.55 + 0.45 * Math.sin(this.t * 5); ctx.drawImage(v.rand, x - 1, y - 1); ctx.globalAlpha = 1; }
      else for (let i = 0; i < 2; i++) { const u = (this.t * 0.35 + i * 0.5 + d.seed * 0.137) % 1; ctx.globalAlpha = Math.sin(u * Math.PI) * 0.9; ctx.fillStyle = '#fff8e4'; ctx.fillRect(Math.round(x + 10 + i * 9 + Math.sin(u * 6 + i) * 2), Math.round(y + 6 - u * 9), 1, 1); ctx.globalAlpha = 1; } // stofjes die opdwarrelen
    }
    for (const w of this.weg) {
      const [nx, ny] = g._front(17), k = w.t * w.t, s = 1 - w.t * 0.8, v = vuil(w.k, w.seed).los, X = w.x + (nx - w.x) * k - cx, Y = w.y + (ny + 4 - w.y) * k - cy;
      ctx.drawImage(v, Math.round(X - v.width * s / 2), Math.round(Y - v.height * s / 2), Math.round(v.width * s), Math.round(v.height * s));
    }
  }
}
