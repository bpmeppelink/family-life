// Het weer: zon, regen en af en toe onweer. Elke dag ligt vast (dag-nummer), zodat het na opnieuw laden hetzelfde blijft.
import { rng } from './pix.js';
import { growWeed, SUN } from './farm.js';

// wanneer valt er een bui? uren van de dag; null = droog
export function shower(day) {
  if (day === 1) return { from: 13, to: 14.8, storm: false };
  if (day === 2) return { from: 15, to: 17.2, storm: true };
  const r = rng(day * 911 + 5); for (let i = 0; i < 5; i++) r(); if (day % 3 && r() < 0.62) return null; // minstens elke derde dag een bui
  const from = 8 + r() * 10; return { from, to: from + 1.3 + r() * 1.6, storm: r() < 0.45 };
}

export class Weather {
  constructor(game) { this.g = game; this.k = 0; this.flash = 0; this.next = 6; this.drops = Array.from({ length: 190 }, () => ({ x: Math.random(), y: Math.random(), z: 0.6 + Math.random() * 0.6 })); this.rings = []; }
  get raining() { return this.k > 0.4; }
  get cosy() { return this.raining && !this.g.state.stove; } // regen en nog geen vuur: dan wijst een pijltje de weg naar hout en kachel
  update(dt) {
    const g = this.g, s = g.state, h = s.time / 60, b = shower(s.day), on = !!b && h > b.from && h < b.to; this.now = b;
    this.k += Math.max(-dt * 0.3, Math.min(dt * 0.3, (on ? 1 : 0) - this.k)); // trekt rustig op en weg
    g.sound.rain(this.k, g.floorIdx === 0 ? 0 : 1);
    if (this.raining && s.rained !== s.day) { for (const t of g.farm.tiles.values()) if (t.crop === 'wiet') growWeed(t, true); s.rained = s.day; s.grown = 0; g.hud.say(b && b.storm ? 'Het gaat onweren! Je planten krijgen vanzelf water.' : 'Het regent. Je planten krijgen vanzelf water!'); if (!s.stove) g.hud.say(`Tip: ${g.floorIdx === 0 ? 'ga lekker naar binnen' : 'blijf lekker binnen'} en steek het haardvuur aan.${s.wood ? '' : ' Hout ligt in het houthok bij de containers.'}`); }
    if (this.raining) for (const t of g.farm.tiles.values()) t.wet = true;
    if (this.k < 0.1 && h > 7 && h < 20) { // zon op de wietplanten
      const past = Math.max(0, Math.min(1, h - (this.h || h))); let ripe = 0; for (const t of g.farm.tiles.values()) if (t.crop === 'wiet' && t.age === 3) { t.sun = (t.sun || 0) + past; if (t.sun >= SUN) { t.age = 4; ripe++; } }
      if (ripe) g.hud.say('De zon heeft zijn werk gedaan: er is wiet rijp om te plukken!');
    }
    this.h = h;
    if (!on && s.rained === s.day && s.grown !== s.day && this.k < 0.1) { // de bui is over: alles schiet omhoog
      s.grown = s.day; s.chores.weeds = s.chores.weeds.concat(g._makeWeeds(9, s.day * 13 + 5)); g.regina.weedy(); g.hud.say('De bui is over. Kijk nou, het onkruid schiet de grond uit! De wiet is ook flink gegroeid. Nu nog wat zon.');
    }
    this.flash = Math.max(0, this.flash - dt * 2.6);
    if (this.k > 0.7 && b && b.storm) { this.next -= dt; if (this.next <= 0) { this.next = 7 + Math.random() * 9; this.flash = 1; this.bolt = null; const far = 0.4 + Math.random() * 1.6; g.sound.thunder(far); } }
    for (const q of this.rings) q.t -= dt; this.rings = this.rings.filter((q) => q.t > 0);
    if (this.k > 0.2 && g.floorIdx === 0) for (let i = 0; i < 3; i++) if (Math.random() < this.k * 0.8) this.rings.push({ x: g.cam.x + Math.random() * g.vw, y: g.cam.y + Math.random() * g.vh, t: 0.22 });
  }
  draw(ctx, W, H) {
    const g = this.g, k = this.k, out = g.floorIdx === 0; if (k <= 0 && !this.flash) return;
    ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = `rgba(96,116,160,${(out ? 0.5 : 0.22) * k})`; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over';
    if (out) {
      ctx.fillStyle = `rgba(214,232,255,${0.6 * k})`; for (const q of this.rings) { const x = Math.round(q.x - g.cam.x), y = Math.round(q.y - g.cam.y); if (q.t > 0.11) ctx.fillRect(x, y, 1, 1); else { ctx.fillRect(x - 2, y, 1, 1); ctx.fillRect(x + 2, y, 1, 1); ctx.fillRect(x - 1, y - 1, 3, 1); } }
      ctx.fillStyle = `rgba(200,222,255,${0.72 * k})`;
      const t = g.t; for (const d of this.drops) { // schuine streepjes, los van de camera zodat ze niet meeschuiven
        const y = ((d.y * H + t * 330 * d.z - g.cam.y) % (H + 16) + H + 16) % (H + 16) - 8, x = ((d.x * W - t * 70 * d.z - g.cam.x) % (W + 16) + W + 16) % (W + 16) - 8, l = Math.round(7 * d.z);
        for (let j = 0; j < l; j += 2) ctx.fillRect(Math.round(x - j * 0.22), Math.round(y + j), 1, 2);
      }
    }
    if (this.flash > 0) { // zacht oplichten, geen fel geknipper
      if (out && this.flash > 0.45) {
        if (!this.bolt) { let x = W * (0.2 + Math.random() * 0.6), y = 0; this.bolt = []; while (y < H * 0.62) { const nx = x + (Math.random() - 0.5) * 26, ny = y + 8 + Math.random() * 12; this.bolt.push([x, y, nx, ny]); if (Math.random() < 0.25) this.bolt.push([nx, ny, nx + (Math.random() - 0.5) * 50, ny + 22]); x = nx; y = ny; } }
        for (const [w, c] of [[5, 'rgba(170,190,255,0.35)'], [2, '#f4f6ff']]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); for (const [a, b, e, f] of this.bolt) { ctx.moveTo(a, b); ctx.lineTo(e, f); } ctx.stroke(); }
      }
      ctx.fillStyle = `rgba(226,234,255,${this.flash * (out ? 0.34 : 0.14)})`; ctx.fillRect(0, 0, W, H);
    }
  }
}
