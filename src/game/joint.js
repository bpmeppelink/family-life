// Een joint van je eigen wiet: draaien, aansteken, drie trekken nemen en grote wolken uitblazen. Daarna is Frans stoned (high.js).
// Knop in de rugzak bij Wiet. In de kroeg is roken gratis (pub.js), in de grotten kan het niet.
import { canvas } from './pix.js';

const ROL = 1.5, SEC = 7.8; // seconden draaien en roken
const TREK = [[0.7, 1.5], [3.0, 3.9], [5.2, 6.3]], BLAAS = [[1.8, 2.7], [4.2, 5.0], [6.6, 7.7]]; // wanneer hij trekt en uitblaast
const MOND = [8, 11]; // plek van zijn mond in het poppetje, van voren
const tussen = (l, t) => l.findIndex(([a, b]) => t >= a && t < b);
// wolkjes in vaste maten: hoekige pixels, licht van linksboven
const wolk = (r) => {
  const c = canvas(r * 2 + 1, r * 2 + 1), x = c.getContext('2d');
  for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const d = Math.hypot(i, j); if (d > r + 0.3) continue; x.fillStyle = Math.hypot(i + r * 0.35, j + r * 0.4) < r * 0.55 ? '#ffffff' : i + j > r * 0.75 ? '#b4b0c4' : '#dcdae6'; x.fillRect(i + r, j + r, 1, 1); }
  return c;
};

export class Joint {
  constructor(game) { this.g = game; this.rook = []; this.mist = 0; this.floor = 0; this.was = -1; this.wolken = []; for (let r = 1; r <= 11; r++) this.wolken[r] = wolk(r); }
  get aan() { const g = this.g; return g.busyTool === 'roken' && g.busy > 0; }
  start() {
    const g = this.g, s = g.state; if (g.phase !== 'play' || g.busy > 0 || !s.bag.wiet) return;
    if (g.pub.in) { g.hud.msg('Toon: Hou je eigen wiet maar in je zak, jongen. Hier rook je van het huis. Aan de tafel bij Knor.', 4); return; }
    const nee = g.caves.in ? 'Een joint, hier? Met al die beesten? Straks, boven.' : g.drama.hot ? 'Nu even niet! Er is iets aan de hand.' : g.party.in ? 'Niet op de dansvloer. Straks, thuis.' : g.gnome.hide ? 'Eerst Bertus zoeken!' : g.player.carry ? 'Je hebt je handen vol. Breng dat eerst weg.' : '';
    if (nee) { g.hud.msg(nee, 3); return; }
    s.bag.wiet--; if (!s.bag.wiet) delete s.bag.wiet; g.player.dir = 'down';
    g._work(ROL, 'draai', 'joint', () => { this.was = -1; g._work(SEC, 'vlam', 'roken', () => this.klaar()); g.saver.soon(); });
  }
  klaar() {
    const g = this.g, s = g.state, n = s.today.joint = (s.today.joint || 0) + 1;
    s.happy = Math.min(100, s.happy + (n === 1 ? 10 : 4)); s.energy = Math.max(5, s.energy - 5); g._hearts(g.player.x, g.player.y - 34); g.high.smoke(2); g.saver.soon();
  }
  puf(x, y, vx, vy, r, groei, l, a) { if (this.rook.length < 150) this.rook.push({ x, y, vx, vy, r, groei, l, a, t: 0, s: Math.random() * 6 }); }
  update(dt) {
    const g = this.g, p = g.player, R = Math.random; if (this.floor !== g.floorIdx) { this.floor = g.floorIdx; this.rook.length = 0; this.mist = 0; }
    const buiten = g.floorIdx === 0, wind = buiten ? 5 : 0.8;
    if (this.aan) {
      const t = SEC - g.busy, mx = p.x, my = p.y - 20, trek = tussen(TREK, t), blaas = tussen(BLAAS, t);
      if (trek >= 0 && this.was !== trek) { this.was = trek; g.sound.sfx('trek'); } else if (blaas >= 0 && this.was !== blaas + 10) { this.was = blaas + 10; g.sound.sfx('blaas'); }
      if (R() < dt * 9) { const [x, y] = this.punt(t); this.puf(p.x - 8 + x, p.y - 31 + y, R() * 3 - 1, -11, 1, 1.6, 2.6, 0.32); } // sliertje van het puntje
      if (blaas >= 0) for (this.rest = (this.rest || 0) + dt * 22; this.rest >= 1; this.rest--) this.puf(mx + R() * 4, my + R() * 3, 15 + R() * 20, -5 - R() * 9, 2, 6 + R() * 3, 3.2 + R() * 2.6, 0.55);
      if (t > BLAAS[0][0]) this.mist = Math.min(1, this.mist + dt * 0.2);
    } else this.mist = Math.max(0, this.mist - dt * (buiten ? 0.16 : 0.09)); // binnen blijft het langer hangen
    for (const q of this.rook) { q.t += dt; q.vx += (wind - q.vx) * dt * 1.3; q.vy += (-6 - q.vy) * dt * 0.8; q.x += (q.vx + Math.sin(q.t * 1.8 + q.s) * 4) * dt; q.y += q.vy * dt; }
    this.rook = this.rook.filter((q) => q.t < q.l);
  }
  // waar het gloeiende puntje zit in het poppetje: aan zijn mond, of ernaast als hij uitblaast
  punt(t) { return tussen(TREK, t) >= 0 || t < 0.7 ? [MOND[0] + 6, MOND[1] + 1] : [15, 18]; }
  // de joint zelf, over het poppetje heen
  hand(c, px, py) {
    if (!this.aan) return; const t = SEC - this.g.busy, trek = tussen(TREK, t) >= 0, [x, y] = this.punt(t), len = 5 - Math.floor(t / 2.7), X = px + x, Y = py + y;
    c.fillStyle = '#4a3428'; c.fillRect(X - len - 1, Y - 1, len + 2, 3); c.fillStyle = '#fff8e8'; c.fillRect(X - len, Y, len, 1); c.fillStyle = '#e0a878'; c.fillRect(X - len - 1, Y, 2, 2);
    c.fillStyle = trek ? '#ffe070' : '#ff7030'; c.fillRect(X, Y, 1, 1);
    if (trek || t < 0.6) { c.fillStyle = `rgba(255,150,50,${0.3 + Math.sin(this.g.t * 22) * 0.1})`; c.fillRect(X - 1, Y - 2, 3, 5); c.fillRect(X - 2, Y - 1, 5, 3); }
    if (t < 0.6) { const h = 3 + Math.floor(t * 20) % 2; c.fillStyle = '#c83030'; c.fillRect(X - 1, Y + 4, 3, 5); c.fillStyle = '#ffb030'; c.fillRect(X, Y + 4 - h, 1, h); } // aansteker
  }
  // rookwolken in de wereld, en slierten door het hele beeld
  draw(ctx, cx, cy) {
    const g = this.g, W = g.vw, H = g.vh, t = g.t; if (g.phase !== 'play') return;
    for (const q of this.rook) { const k = q.t / q.l, r = Math.max(1, Math.min(11, Math.round(q.r + q.groei * Math.sqrt(k)))); ctx.globalAlpha = q.a * Math.min(1, (1 - k) * 1.4) * Math.min(1, q.t * 8); ctx.drawImage(this.wolken[r], Math.round(q.x - cx) - r, Math.round(q.y - cy) - r); }
    ctx.globalAlpha = 1; if (this.mist < 0.02) return;
    for (let i = 0; i < 9; i++) {
      const w = 90 + (i * 37) % 80, x = Math.round((i * 71 + t * (5 + i % 4 * 2)) % (W + w)) - w, y = Math.round(H * ((i * 0.37) % 1) + Math.sin(t * 0.5 + i * 2) * 5); ctx.fillStyle = `rgba(232,230,242,${0.075 * this.mist})`;
      ctx.fillRect(x, y, w, 8); ctx.fillRect(x + 8, y - 3, w - 22, 14); ctx.fillRect(x + 24, y - 6, w - 58, 19);
    }
  }
}
