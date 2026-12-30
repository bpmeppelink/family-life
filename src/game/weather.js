// Het weer: zon, regen en af en toe onweer. Elke dag ligt vast (dag-nummer), zodat het na opnieuw laden hetzelfde blijft.
import { rng, Pen, canvas, makeSprite } from './pix.js';
import { growWeed, SUN } from './farm.js';
import { SPOTS } from './garden.js';
import { season, isWinter, feast } from './kalender.js';

// wanneer valt er een bui? uren van de dag; null = droog
export function shower(day) {
  if (day === 1) return { from: 13, to: 14.8, storm: false };
  if (day === 2) return { from: 15, to: 17.2, storm: true };
  const r = rng(day * 911 + 5); for (let i = 0; i < 5; i++) r(); const q = season(day), snow = isWinter(day); if (day % 3 && r() < q.dry) return null; // minstens elke derde dag een bui
  const from = 8 + r() * 10; return { from, to: from + 1.3 + r() * 1.6 + (snow ? 1.5 : 0), storm: r() < q.storm, snow };
}

// wat voor dag is het verder: wind (0..1), ochtendmist en hitte
export function mood(day) {
  const b = shower(day), q = season(day), r = rng(day * 577 + 31); r(); r(); const wind = b && b.storm ? 0.75 + r() * 0.25 : r() < q.wind ? 0.62 + r() * 0.2 : 0.12 + r() * 0.3;
  return { wind: day === 1 ? 0.25 : wind, mist: day > 1 && (day === 3 || r() < q.mist), hot: !b && wind < 0.5 && r() < q.hot };
}
const clock = (h) => { const n = Math.round(h); return n >= 18 ? `${n - 12} uur 's avonds` : n > 12 ? `${n - 12} uur 's middags` : n === 12 ? '12 uur' : `${n} uur 's ochtends`; };
// het weerbericht in gewone zinnen
export function forecast(day) {
  const b = shower(day), m = mood(day), f = feast(day), a = `${f ? `Het is ${f.name}! ` : ''}${m.mist ? 'Eerst is het mistig. ' : ''}`;
  if (b) return `${a}Rond ${clock(b.from)} ${b.snow ? 'gaat het sneeuwen' : b.storm ? 'gaat het onweren' : 'gaat het regenen'}.`;
  if (isWinter(day)) return `${a}Het blijft droog, maar het is koud.`;
  return a + (m.hot ? 'Het wordt een warme dag.' : m.wind > 0.5 ? 'Het blijft droog, maar het waait hard.' : 'Het blijft droog, met veel zon.');
}
const DRY = 2; // uren buiten voordat de was droog is

export class Weather {
  constructor(game) { this.g = game; this.flash = 0; this.next = 6; this.drops = Array.from({ length: 260 }, () => ({ x: Math.random(), y: Math.random(), z: 0.6 + Math.random() * 0.6 })); this.rings = []; this.k = 0; this.wind = 0.2; this.mist = 0; this.over = 0; this.wet = 0; this.bow = 0; }
  get hot() { const h = this.g.state.time / 60; return mood(this.g.state.day).hot && h > 12 && h < 17; }
  get snowing() { return this.k > 0.05 && !!this.now && this.now.snow; }
  get raining() { return this.k > 0.4; }
  get cosy() { return this.raining && !this.g.state.stove; } // regen en nog geen vuur: dan wijst een pijltje de weg naar hout en kachel
  update(dt) {
    const g = this.g, s = g.state, h = s.time / 60, b = shower(s.day), on = !!b && h > b.from && h < b.to, m = mood(s.day); this.now = b;
    // de lucht: bewolking komt voor de bui uit, daarna blijft het nog een paar uur nat
    const ramp = (a, z) => Math.max(0, Math.min(1, (h - a) / (z - a)));
    this.over = b ? Math.min(ramp(b.from - 1.2, b.from), 1 - ramp(b.to, b.to + 0.5)) : 0;
    this.wet = b && !b.snow ? Math.min(ramp(b.from, b.from + 0.6), 1 - ramp(b.to, b.to + 3)) : 0;
    this.mist = m.mist ? 1 - ramp(7.5, 9.5) : 0;
    this.bow = b && !b.snow && b.to < 19 ? Math.min(ramp(b.to + 0.1, b.to + 0.35), 1 - ramp(b.to + 1, b.to + 1.6)) : 0;
    this.wind = Math.min(1, m.wind * (0.72 + 0.28 * Math.sin(g.t * 0.35) + 0.2 * Math.sin(g.t * 0.9 + 1)) + this.k * 0.25);
    this._life(h, b, m);
    this.k += Math.max(-dt * 0.3, Math.min(dt * 0.3, (on ? 1 : 0) - this.k)); // trekt rustig op en weg
    g.sound.rain((b && b.snow) || g.caves.in ? 0 : this.k, g.floorIdx === 0 ? 0 : 1);
    if (this.raining && s.rained !== s.day) { for (const t of g.farm.tiles.values()) if (t.crop === 'wiet') growWeed(t, true); s.rained = s.day; s.grown = 0; g.hud.say(b && b.snow ? 'Het sneeuwt! De sneeuw smelt op je planten, dus water geven hoeft niet.' : b && b.storm ? 'Het gaat onweren! Je planten krijgen vanzelf water.' : 'Het regent. Je planten krijgen vanzelf water!'); if (!s.stove) g.hud.say(`Tip: ${g.floorIdx === 0 ? 'ga lekker naar binnen' : 'blijf lekker binnen'} en steek het haardvuur aan.${s.wood ? '' : ' Hout ligt in het houthok bij de containers.'}`); }
    if (this.raining) for (const t of g.farm.tiles.values()) t.wet = true;
    if (this.k < 0.1 && h > 7 && h < 20) { // zon op de wietplanten
      const past = Math.max(0, Math.min(1, h - (this.h || h))); let ripe = 0; for (const t of g.farm.tiles.values()) if (t.crop === 'wiet' && t.age === 3) { t.sun = (t.sun || 0) + past; if (t.sun >= SUN) { t.age = 4; ripe++; } }
      if (ripe) g.hud.say('De zon heeft zijn werk gedaan: er is wiet rijp om te plukken!');
    }
    this.h = h;
    if (!on && s.rained === s.day && s.grown !== s.day && this.k < 0.1) { // de bui is over: alles schiet omhoog
      s.grown = s.day; if (b && b.snow) g.hud.say('Het is opgehouden met sneeuwen. Wat is de tuin mooi wit!');
      else { s.chores.weeds = s.chores.weeds.concat(g._makeWeeds(9, s.day * 13 + 5, s.chores.weeds)); g.regina.weedy(); g.hud.say('De bui is over. Kijk nou, het onkruid schiet de grond uit! De wiet is ook flink gegroeid. Nu nog wat zon.'); }
    }
    this.flash = Math.max(0, this.flash - dt * 2.6);
    if (this.k > 0.7 && b && b.storm && !g.caves.in) { this.next -= dt; if (this.next <= 0) { this.next = 7 + Math.random() * 9; this.flash = 1; this.bolt = null; const far = 0.4 + Math.random() * 1.6; g.sound.thunder(far); } }
    for (const q of this.rings) q.t -= dt; this.rings = this.rings.filter((q) => q.t > 0);
    if (this.k > 0.2 && g.floorIdx === 0 && !(b && b.snow)) for (let i = 0; i < 4; i++) if (Math.random() < this.k * 0.8) this.rings.push({ x: g.cam.x + Math.random() * g.vw, y: g.cam.y + Math.random() * g.vh, t: 0.22 });
  }
  // wat het weer met je dag doet
  _life(h, b, m) {
    const g = this.g, s = g.state, c = s.chores, past = Math.max(0, Math.min(1, h - (this._h || h))), wet = this.raining; this._h = h;
    if (c.rack === true) { // de was buiten: drogen in zon en wind, en op tijd binnenhalen
      if (wet) { if (!c.soaked) { c.soaked = true; c.dry = 0; s.happy = Math.max(0, s.happy - 4); g.hud.say('Oei, de was hangt nog buiten! Die is weer kletsnat.'); } }
      else {
        const was = c.dry || 0; c.dry = was + past * (0.7 + m.wind * 0.8) * (h > 7 && h < 20 ? 1 : 0.4); if (was < DRY && c.dry >= DRY) g.hud.say('De was op het terras is droog. Je kunt hem binnenhalen.');
        if (b && h > b.from - 1.2 && h < b.from && !c.warned) { c.warned = true; g.hud.say('De lucht wordt donker. Haal snel de was binnen!'); }
      }
    }
    if (m.mist && !c.dew) { c.dew = true; for (const t of g.farm.tiles.values()) if (t.crop) t.wet = true; } // dauw
    if (wet && !c.filled) { c.filled = true; if (s.water < g.maxWater) { s.water = g.maxWater; g.hud.say(b && b.snow ? 'Je gieter zit vol gesmolten sneeuw. Scheelt weer sjouwen!' : 'Je gieter is volgeregend. Scheelt weer sjouwen!'); } }
    if (!c.fall && !isWinter(s.day) && ((m.wind > 0.55 && h > 9 && this.k < 0.1) || (this.k > 0.8 && b && b.storm))) { // afgewaaide peren
      const r = rng(s.day * 71 + 3); c.fall = []; for (let i = 0; i < 40 && c.fall.length < 3; i++) { const x = (SPOTS.pear[0] + r() * 4 - 2) * 16, y = (SPOTS.pear[1] + r() * 2.4 - 0.6) * 16; if (g._fits(g.floors[0], x, y) && !c.fall.some((q) => Math.hypot(q[0] - x, q[1] - y) < 14)) c.fall.push([Math.round(x), Math.round(y)]); }
    }
    if (this.hot && !c.hotTip) { c.hotTip = true; g.hud.say('Pfoe, wat een hitte! Werken in de tuin kost nu meer energie.'); }
  }
  // extra energie voor werken buiten: regen en hitte maken het zwaarder
  toil() { if (this.g.floorIdx !== 0) return 0; return this.raining || this.hot ? 1 : 0; }
  actions(add) {
    const g = this.g, s = g.state, c = s.chores, h = s.time / 60, b = this.now, dry = (c.dry || 0) >= DRY;
    if (c.rack === true && (dry || (b && h > b.from - 1.2 && h < b.to))) add(0, SPOTS.rack, 1.1, 'Was binnenhalen', () => g._work(0.8, 'scrub', 'hand', () => {
      c.rack = 'in'; g._applyVisuals(); if (dry) { s.happy = Math.min(100, s.happy + 6); g._gain(6); g._hearts(g.player.x, g.player.y - 34); g.hud.msg('Heerlijk, de was ruikt naar buiten!', 2.5); } else { g._gain(3); g.hud.msg(this.raining ? 'De natte was hangt nu binnen te drogen.' : 'Net op tijd! De was droogt binnen verder.', 2.5); }
    }));
    for (const q of c.fall || []) add(0, [q[0] / 16, q[1] / 16 - 0.2], 0.7, 'Peer oprapen', () => { c.fall = c.fall.filter((o) => o !== q); s.bag.peer = (s.bag.peer || 0) + 1; g._gain(1); g.sound.sfx('pop'); g.hud.msg('Een afgewaaide peer. Zo in de tas!', 1.8); });
  }
  actors() { const c = this.g.state.chores; if (!c || !c.fall) return []; this.pearImg ||= makeSprite(9, 9, (p) => { p.ellipse(4, 5, 3, 2, '#a8a828'); p.ellipse(4, 4, 2, 2, '#d8d048'); p.rect(3, 3, 1, 2, '#f8f0a0'); p.rect(5, 0, 1, 2, '#6a4420'); p.px(6, 1, '#4a9a38'); }); return c.fall.map(([x, y]) => ({ base: y, drawFn: (ctx) => ctx.drawImage(this.pearImg, x - 4 - Math.floor(this.g.cam.x), y - 8 - Math.floor(this.g.cam.y)) })); }
  // regenboog na de bui: harde kleurbanden met een raster, zoals op de oude spelcomputers
  _rainbow(ctx, W, H) {
    if (!this.arc) { const c = this.arc = canvas(300, 160), x = c.getContext('2d'), col = ['#f05860', '#f8a048', '#f8e860', '#68d068', '#58b0f0', '#9870e0']; for (let j = 0; j < 160; j++) for (let i = 0; i < 300; i++) { const d = 148 - Math.hypot(i - 150, j - 158); if (d < 0 || d >= 24 || (i + j) % 2) continue; x.fillStyle = col[Math.floor(d / 4)]; x.fillRect(i, j, 1, 1); } }
    const g = this.g, X = Math.round(W * 0.5 - 150 + 60 - (g.cam.x - 60) * 0.25), Y = Math.round(12 - (g.cam.y - 300) * 0.12); ctx.globalAlpha = 0.5 * this.bow; ctx.drawImage(this.arc, X, Y); ctx.globalAlpha = 1;
  }
  // klein weerplaatje voor bij de klok
  icon() { const h = this.g.state.time / 60; return this.raining ? (this.now && this.now.snow ? 'sneeuw' : this.now && this.now.storm ? 'onweer' : 'regen') : this.over > 0.35 ? 'wolk' : this.mist > 0.35 ? 'mist' : h > 20 || h < 6 ? 'maan' : this.wind > 0.55 && !this.hot ? 'wind' : 'zon'; }
  // sneeuw: vlokken in drie maten die traag naar beneden dwarrelen
  _snow(ctx, W, H, k) {
    const g = this.g, t = g.t, n = Math.round(this.drops.length * k * 0.8);
    for (let i = 0; i < n; i++) {
      const d = this.drops[i], s = i % 9 === 0 ? 3 : i % 3 === 0 ? 2 : 1, v = 16 + s * 9 * d.z, y = ((d.y * H + t * v - g.cam.y) % (H + 12) + H + 12) % (H + 12) - 6, x = ((d.x * W + Math.sin(t * 0.9 + i) * 7 - t * this.wind * 34 - g.cam.x) % (W + 12) + W + 12) % (W + 12) - 6, X = Math.round(x), Y = Math.round(y);
      ctx.fillStyle = s === 1 ? 'rgba(214,228,248,0.85)' : '#ffffff'; if (s === 3) { ctx.fillRect(X - 1, Y, 3, 1); ctx.fillRect(X, Y - 1, 1, 3); } else ctx.fillRect(X, Y, s, s);
    }
  }
  draw(ctx, W, H) {
    if (this.bow > 0 && this.g.floorIdx === 0) this._rainbow(ctx, W, H);
    const g = this.g, k = this.k, out = g.floorIdx === 0; if (k <= 0 && !this.flash) return;
    if (out && this.now && this.now.snow) this._snow(ctx, W, H, k);
    else if (out) {
      const X = Math.floor(g.cam.x), Y = Math.floor(g.cam.y);
      for (const q of this.rings) { // druppels die op de grond uiteenspatten
        const x = Math.round(q.x) - X, y = Math.round(q.y) - Y; ctx.fillStyle = `rgba(226,240,255,${0.75 * k})`;
        if (q.t > 0.18) { ctx.fillRect(x, y - 2, 1, 2); ctx.fillRect(x, y, 1, 1); } else if (q.t > 0.1) { ctx.fillRect(x - 1, y - 2, 1, 1); ctx.fillRect(x + 1, y - 3, 1, 1); ctx.fillRect(x - 1, y, 3, 1); } else { ctx.fillStyle = `rgba(226,240,255,${0.45 * k})`; ctx.fillRect(x - 3, y, 2, 1); ctx.fillRect(x + 2, y, 2, 1); ctx.fillRect(x - 1, y - 1, 3, 1); ctx.fillRect(x - 1, y + 1, 3, 1); }
      }
      // twee lagen regen: ver weg fijn en dof, dichtbij lang en helder; de wind bepaalt hoe schuin
      const t = g.t, lean = 0.16 + this.wind * 0.5, n = Math.round(this.drops.length * k);
      for (let i = 0; i < n; i++) {
        const d = this.drops[i], near = i % 4 === 0, v = (near ? 430 : 300) * d.z, l = Math.round((near ? 13 : 7) * d.z);
        const y = ((d.y * H + t * v - g.cam.y) % (H + 20) + H + 20) % (H + 20) - 14, x = ((d.x * W - t * v * lean - g.cam.x) % (W + 24) + W + 24) % (W + 24) - 8;
        ctx.fillStyle = near ? `rgba(232,244,255,${0.8 * k})` : `rgba(168,198,236,${0.6 * k})`;
        for (let j = 0; j < l; j += 2) ctx.fillRect(Math.round(x - j * lean), Math.round(y + j), 1, 2);
      }
    }
    if (this.flash > 0) { // zacht oplichten, geen fel geknipper
      if (out && this.flash > 0.45) {
        if (!this.bolt) { let x = W * (0.2 + Math.random() * 0.6), y = 0; this.bolt = []; while (y < H * 0.62) { const nx = x + (Math.random() - 0.5) * 26, ny = y + 8 + Math.random() * 12; this.bolt.push([x, y, nx, ny]); if (Math.random() < 0.25) this.bolt.push([nx, ny, nx + (Math.random() - 0.5) * 50, ny + 22]); x = nx; y = ny; } }
const pen = new Pen(ctx); for (const [a, b, e, f] of this.bolt) { for (const q of [-2, 2]) pen.line(a + q, b, e + q, f, 'rgba(170,190,255,0.4)'); pen.line(a - 1, b, e - 1, f, '#c8d4ff'); pen.line(a, b, e, f, '#ffffff'); pen.line(a + 1, b, e + 1, f, '#e8eeff'); }
      }
      ctx.fillStyle = `rgba(226,234,255,${this.flash * (out ? 0.34 : 0.14)})`; ctx.fillRect(0, 0, W, H);
    }
  }
}
