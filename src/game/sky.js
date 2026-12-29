// Licht en lucht boven de tuin: slagschaduwen die met de zon meedraaien, wolkenschaduwen, avondlicht met lampen, plassen, mist, blaadjes en vuurvliegjes.
// Alles in hele pixels en met rasters in plaats van vloeiende overgangen, zodat het 16-bit blijft.
import { waai } from './wind.js';
import { PPM, canvas, hash, makeSprite, rng, vnoise } from './pix.js';
import { HX, HY, HD } from './garden.js';
import { DECOR } from './items.js';
import { sunHour, seasonNr } from './kalender.js';

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const dith = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
const lerp = (a, b, k) => a + (b - a) * k;
const TALL = new Set(['roof', 'shed', 'walls']); // gebouwen hebben hun eigen schaduw
const TUIN = 0, ZOLDER = 1, HUIS = 2;

// kleur van het licht per uur; de tekening wordt hiermee vermenigvuldigd
const LIGHT = [[0, 74, 92, 156], [5, 74, 92, 156], [6, 150, 128, 172], [7, 246, 208, 186], [8.5, 255, 250, 238], [16.5, 255, 252, 238], [18, 255, 222, 172], [19.3, 244, 166, 128], [20.3, 146, 108, 160], [21.4, 84, 98, 164], [24, 74, 92, 156]];
export function lightAt(h) { h = ((sunHour(h) % 24) + 24) % 24; let i = 1; while (LIGHT[i][0] < h) i++; const a = LIGHT[i - 1], b = LIGHT[i], k = (h - a[0]) / (b[0] - a[0]); return [1, 2, 3].map((j) => lerp(a[j], b[j], k)); }

// rond schijnsel in een paar heldere stappen, met een raster ertussen
const glows = new Map();
function glow(r, col, calm = false) {
  const key = r + col.join() + calm; if (glows.has(key)) return glows.get(key);
  const c = canvas(r * 2, Math.round(r * 1.7)), g = c.getContext('2d'), d = g.createImageData(c.width, c.height), N = calm ? 12 : 5; // calm = veel kleine stapjes zonder raster: binnen leek het raster op vlekken op de vloer
  for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) {
    const q = 1 - Math.hypot(x + 0.5 - r, (y + 0.5 - c.height / 2) / 0.85) / r; if (q <= 0) continue;
    const v = Math.min(1, Math.pow(q, 1.25) * 1.5) * N, s = Math.min(N, Math.floor(v) + (!calm && v % 1 > dith(x, y) ? 1 : 0)) / N, i = (y * c.width + x) * 4;
    d.data[i] = col[0] * s; d.data[i + 1] = col[1] * s; d.data[i + 2] = col[2] * s; d.data[i + 3] = 255;
  }
  g.putImageData(d, 0, 0); glows.set(key, c); return c;
}
const WARM = [255, 196, 120], ROOM = [128, 98, 62], SOFT = [170, 112, 52], AMBER = [255, 158, 74], WHITE = [226, 226, 240], PINK = [255, 96, 176], MOON = [56, 62, 80];
// lampen: [x, y, straal, kleur] in wereldpixels
const HOUSE_X = HX * PPM, FOOT = Math.round((HY + HD) * PPM);
const OUT = [[HOUSE_X + 28, FOOT - 6, 42, WARM], [HOUSE_X + 128, FOOT - 6, 42, WARM], [HOUSE_X + 60, FOOT + 4, 64, WARM], [HOUSE_X + 98, FOOT + 4, 66, WARM], [HOUSE_X + 79, FOOT - 46, 34, WARM], [HOUSE_X + 90, FOOT - 56, 26, WARM],
  [160, 632, 50, PINK], [236, 700, 46, WARM], [16 * 16.4, 40.4 * 16, 34, AMBER], ...[0, 1, 2, 3].map((i) => [(16.9 + i * 1.3) * PPM, 34.8 * PPM, 30, SOFT]), ...[0, 1, 2, 3].map((i) => [(16.9 + i * 1.3) * PPM, 39.9 * PPM, 30, SOFT]), [311, 400, 34, WHITE]];
const IN_HOUSE = [[3.05, 3.4, 34, WARM], [5.95, 3.4, 34, WARM], [14.1, 4.0, 40, WARM], [15.3, 3.9, 26, [130, 180, 255]], [13.6, 27.6, 74, WARM], [16.7, 23.2, 50, WARM], [9.3, 7, 60, WARM], [9.2, 15, 60, WARM], [15, 15, 58, WARM], [2.9, 22, 56, WARM], [7.2, 17.6, 36, WHITE], [2.8, 14, 50, WHITE], [3.4, 28.6, 62, WARM], [7.2, 29.6, 56, WARM], [7.6, 22.6, 46, WARM], [14.4, 7.4, 40, WARM]];
const IN_LOFT = [[4.2, 6, 62, WARM], [11.2, 6, 62, WARM], [7.8, 14, 58, WARM], [11, 12.4, 34, AMBER], [6.4, 21.4, 46, WARM], [8.2, 24, 56, WARM]];

// verlichte ruiten van de achtergevel, als los object zodat Hans er gewoon voor kan staan
const litWindows = () => makeSprite(144, 66, (p) => {
  const pane = (x, y, w, h, cols, rows) => { const cw = w / cols, ch = h / rows; for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { const a = Math.round(x + i * cw) + 1, b = Math.round(y + j * ch) + 1, ww = Math.round(cw) - 2, hh = Math.round(ch) - 2; p.rect(a, b, ww, hh, '#f0a040'); p.rect(a, b, ww, Math.max(1, hh - 3), '#ffcc68'); p.rect(a + 1, b, Math.max(1, ww - 3), Math.max(1, hh >> 1), '#ffe8a0'); } };
  pane(20, 35, 16, 18, 2, 2); pane(119, 35, 16, 18, 2, 2); pane(68, 5, 11, 12, 2, 2); pane(87, 2, 17, 15, 2, 2);
  for (const [x, w] of [[46, 28], [82, 31]]) { pane(x + 1, 20, w - 2, 8, 2, 1); pane(x + 2, 29, w - 4, 22, 2, 2); }
}, { outline: false });

export class Sky {
  constructor(game) {
    this.g = game; this.casts = new WeakMap(); const r = rng(41);
    // wolken: grillige vlekken met een gerasterde rand
    this.clouds = [0, 1, 2].map((s) => { const w = 210, h = 110, c = canvas(w, h), g = c.getContext('2d'); g.fillStyle = '#000'; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const d = 1 - Math.hypot((x - w / 2) / (w / 2), (y - h / 2) / (h / 2)), v = d * 1.5 + (vnoise(x, y, 26, 50 + s) - 0.5) * 1.3; if (v > 0.42 || (v > 0.3 && dith(x >> 1, y >> 1) < (v - 0.3) * 8)) g.fillRect(x, y, 1, 1); } return c; });
    this.drift = Array.from({ length: 5 }, (_, i) => ({ x: r() * 760, y: r() * 740, c: i % 3, z: 0.7 + r() * 0.5 }));
    // mist: een rondlopend ruisvlak in drie tinten
    const mc = canvas(256, 128), mg = mc.getContext('2d'); for (let y = 0; y < 128; y++) for (let x = 0; x < 256; x++) { const t = Math.PI * 2, v = 0.5 + 0.22 * Math.sin((x / 256) * t * 2 + 3 * Math.sin((y / 128) * t)) + 0.2 * Math.sin((y / 128) * t * 3 + 2 * Math.sin((x / 256) * t)) + (hash(x >> 2, y >> 1, 3) - 0.5) * 0.1, s = Math.floor(v * 3 + dith(x, y) * 0.9); if (s > 0) { mg.fillStyle = `rgba(232,240,246,${0.2 * Math.min(3, s)})`; mg.fillRect(x, y, 1, 1); } } this.mist = mc;
    this.flies = Array.from({ length: 22 }, () => ({ x: (8 + r() * 14) * PPM, y: (26 + r() * 18) * PPM, o: r() * 9 }));
    this.motes = Array.from({ length: 34 }, () => ({ x: r(), y: r(), z: 0.5 + r() * 0.8, o: r() * 9, c: Math.floor(r() * 4) }));
    this.puddles = this._puddles(r);
    this.win = game.floors[TUIN].add(litWindows(), 0, 0, { base: HY + HD + 0.011, group: 'roof', alpha: 0 }); this.win.x = HOUSE_X; this.win.y = FOOT - 66;
    for (const e of game.floors[TUIN].entities) if (e.img.leafy) e.stil = e.img.leafy;
    game.floors[TUIN].cast = (ctx, cx, cy, list) => this.ground(ctx, cx, cy, list);
  }
  _puddles(r) {
    const f = this.g.floors[TUIN], out = [];
    for (let i = 0; i < 900 && out.length < 17; i++) {
      const x = Math.round((9 + r() * 12) * PPM), y = Math.round((24.5 + r() * 20) * PPM), w = 9 + Math.floor(r() * 9), h = Math.round(w * 0.42);
      if (![[0, 0], [-w, 0], [w, 0], [0, -h], [0, h]].every(([a, b]) => f.isWalk(x + a, y + b) && /patio|klinker|gravel|driveway/.test(f.matAt(x + a, y + b))) || out.some((q) => Math.hypot(q.x - x, (q.y - y) * 2) < 44)) continue;
      const seed = i, imgs = [0.45, 0.72, 1].map((k) => { const c = canvas(w * 2 + 4, h * 2 + 4), g = c.getContext('2d'); for (let b = 0; b < c.height; b++) for (let a = 0; a < c.width; a++) { const n = (hash(a >> 2, b >> 1, seed) - 0.5) * 0.4 + 0.2 * Math.sin(a * 0.5 + seed), d = Math.hypot((a - w - 2) / (w * k), (b - h - 2) / (h * k)) + n * 0.5; if (d > 1) continue; g.fillStyle = d > 0.82 ? 'rgba(34,48,72,0.55)' : b < h ? 'rgba(96,140,184,0.6)' : 'rgba(132,178,216,0.6)'; g.fillRect(a, b, 1, 1); } return c; });
      out.push({ x, y, w, h, imgs, need: 0.12 + r() * 0.45 });
    }
    return out;
  }
  // hoe laag staat de zon: scheefte en lengte van de schaduw, en hoe fel
  sun() {
    const w = this.g.weather, h = sunHour(this.g.state.time / 60), day = h > 6.5 && h < 20.2;
    if (!day) { const m = this.g.nacht ? this.g.nacht.k : 0, u = Math.round(Math.max(0, Math.min(6, this.g.state.time / 60 - 20)) * 2) / 12; return { sx: Math.round((0.75 - 1.4 * u) * 20) / 20, sq: 0.42, a: 0.13 + 0.25 * m }; } // de maan trekt langzaam over en geeft lange schaduwen
    const u = Math.max(-1, Math.min(1, (h - 13) / 6.4)); return { sx: Math.round(u * 1.25 * 20) / 20, sq: Math.round((0.3 + 0.3 * u * u) * 20) / 20, a: 0.42 * Math.min(1, (h - 6.5) * 1.2, (20.2 - h) * 1.1) * (1 - 0.8 * w.over) };
  }
  // silhouet van een plaatje, plat op de grond gelegd
  _cast(img, sx, sq) {
    let q = this.casts.get(img); if (q && q.sx === sx && q.sq === sq) return q;
    const w = img.width, h = Math.min(img.height, 78), rows = Math.max(1, Math.round(h * sq)), pad = Math.ceil(Math.abs(sx) * h), c = canvas(w + pad, rows), g = c.getContext('2d'), off = sx < 0 ? pad : 0;
    for (let d = 0; d < rows; d++) { const up = d / sq; g.drawImage(img, 0, Math.max(0, Math.round(img.height - 2 - up)), w, 1, off + Math.round(up * sx), d, w, 1); }
    g.globalCompositeOperation = 'source-in'; g.fillStyle = '#121e3a'; g.fillRect(0, 0, c.width, rows); q = { c, off, sx, sq }; this.casts.set(img, q); return q;
  }
  _shade(x, o, S, cx, cy) { const im = o.img; if (!im || im.width > 100 || im.height > 130 || im.height < 8) return; const q = this._cast(im, S.sx, S.sq); x.drawImage(q.c, Math.round(o.x) - cx - q.off, Math.round(o.y) + im.height - 2 - cy); }
  // tussen de grond en de spullen: nat, plassen, schaduwen en wolken
  ground(ctx, cx, cy, list) {
    const g = this.g, w = g.weather, W = g.vw, H = g.vh;
    if (w.wet > 0.05) {
      ctx.fillStyle = `rgba(20,34,70,${0.17 * Math.min(1, w.wet)})`; ctx.fillRect(0, 0, W, H);
      for (const q of this.puddles) { const v = (w.wet - q.need) * 2.6; if (v <= 0) continue; const im = q.imgs[Math.min(2, Math.floor(v * 1.6))], x = q.x - im.width / 2 - cx, y = q.y - im.height / 2 - cy; if (x < -40 || y < -20 || x > W || y > H) continue; ctx.drawImage(im, Math.round(x), Math.round(y)); const t = Math.floor(g.t * 2 + q.x) % 7; ctx.fillStyle = 'rgba(236,248,255,0.8)'; ctx.fillRect(q.x - cx - 5 + t, q.y - cy - 1, 3, 1); ctx.fillRect(q.x - cx + 2 - t, q.y - cy + 1, 2, 1); }
    }
    if (g.nacht) g.nacht.ground(ctx, cx, cy, W, H);
    const S = this.sun(); if (S.a > 0.02) {
      // alles wat stilstaat zit in een vast vel, dat alleen opnieuw wordt gemaakt als de zon verschuift of er iets verandert
      const f = g.floors[TUIN]; let key = `${S.sx}/${S.sq}`, n = 0; for (const e of f.entities) if (e.alpha > 0.5 && !e.group) n += e.img.width * 7 + e.x; key += n;
      if (!this.sc || this.key !== key) { this.key = key; const sc = this.sc ||= canvas(f.w, f.h), x = sc.getContext('2d'); x.clearRect(0, 0, f.w, f.h); for (const e of f.entities) if (!TALL.has(e.group) && e.alpha > 0.5) this._shade(x, e, S, 0, 0); }
      ctx.globalAlpha = S.a; const x0 = Math.max(0, cx), y0 = Math.max(0, cy), ww = Math.min(W + 2, f.w - x0), hh = Math.min(H + 2, f.h - y0); if (ww > 0 && hh > 0) ctx.drawImage(this.sc, x0, y0, ww, hh, x0 - cx, y0 - cy, ww, hh);
      for (const e of list) if (e.drawFn && e.sh) this._shade(ctx, e.sh, S, cx, cy); ctx.globalAlpha = 1;
    }
  }
  // verlicht = tussen 0 en 1: hoe donker is het buiten
  get dark() { const [r] = lightAt(this.g.state.time / 60); return Math.max(0, Math.min(1, (235 - r) / 130)); }
  // bewegende dingen: wind in de bomen
  update(dt) {
    const g = this.g, w = g.weather; for (const c of this.drift) { c.x += dt * (6 + w.wind * 22) * c.z; if (c.x > 720) { c.x = -230; c.y = Math.random() * 700; } }
    if (g.floorIdx !== TUIN) return; this.golf = (this.golf || 0) + dt * (0.8 + w.wind * 1.1); // optellen, niet t * snelheid: anders springt alles zodra de wind verandert
    for (const e of g.floors[TUIN].entities) if (e.stil) e.waai = waai(e.img, e.stil, e.x, e.y, this.golf, w.wind, this.low);
    this.win.alpha = this.dark > 0.25 ? 1 : 0;
    // voeten in een plas
    if (w.wet > 0.2 && g.player.moving && g.phase === 'play') for (const q of this.puddles) if ((w.wet - q.need) * 2.6 > 0 && Math.abs(g.player.x - q.x) < q.w && Math.abs(g.player.y - q.y) < q.h + 1 && Math.random() < dt * 14) for (let i = 0; i < 3; i++) g.particles.push({ x: g.player.x + (Math.random() - 0.5) * 8, y: g.player.y - 1, vx: (Math.random() - 0.5) * 46, vy: -26 - Math.random() * 20, t: 0.35, c: '#bfe0f8' });
  }
  // over alles heen: wolken, mist, licht en lampen
  over(ctx) {
    if (this.g.pub.in) return; // de kroeg heeft zijn eigen licht
    const now = performance.now(), gap = now - (this.last || now); this.last = now; if (gap < 200) this.slow = (this.slow || 16) * 0.98 + gap * 0.02; if (this.slow > 30) this.low = true; // trage telefoon: de zwaarste effecten uit
    const g = this.g, w = g.weather, W = g.vw, H = g.vh, cx = Math.floor(g.cam.x), cy = Math.floor(g.cam.y), out = g.floorIdx === TUIN, h = g.state.time / 60, dark = this.dark;
    if (out && dark < 0.7 && !this.low) { ctx.globalAlpha = 0.15 * (1 - dark) * (1 - w.over * 0.5); for (const c of this.drift) { const im = this.clouds[c.c], x = Math.round(c.x - cx), y = Math.round(c.y - cy); if (x > -im.width && x < W && y > -im.height && y < H) ctx.drawImage(im, x, y); } ctx.globalAlpha = 1; }
    if (out) this._air(ctx, cx, cy, W, H, h, dark);
    // licht: eerst de kleur van het uur, daarna de lampen erbij, en dat over de tekening
    const lm = (this.lm ||= canvas(8, 8)); if (lm.width !== W + 2 || lm.height !== H + 2) { lm.width = W + 2; lm.height = H + 2; } const x = lm.getContext('2d');
    let c = lightAt(h); if (out && g.nacht && g.nacht.k > 0) c = c.map((v, i) => Math.min(255, v + [10, 20, 34][i] * g.nacht.k)); const k = Math.max(w.k, w.over * 0.6) * 0.62; c = c.map((v, i) => v * lerp(1, [0.52, 0.62, 0.8][i], out ? k : k * 0.35)); if (!out) c = c.map((v, i) => lerp(v, [255, 236, 206][i], 0.8)); // binnen brandt overal licht: egaal en warm if (g.floorIdx === 3) c = [255, 255, 255].map((v, i) => lerp(v, c[i], 0.35));
    if (c[0] > 252 && c[1] > 248 && c[2] > 236) { if (w.mist > 0.02 && out) this._mist(ctx, cx, cy, W, H); return; }
    x.globalCompositeOperation = 'source-over'; x.fillStyle = `rgb(${c.map((v) => Math.round(v)).join()})`; x.fillRect(0, 0, W + 2, H + 2);
    const need = Math.max(dark, out ? Math.max(0, w.k - 0.5) * 0.7 : w.k * 0.6); const L = [];
    if (need > 0.05) {
      if (out) { L.push(...OUT); if (g.state.decor.lampionnen) for (const [dx, dy, col] of [[-1.05, -0.95, [255, 120, 100]], [-0.15, -0.55, [255, 206, 100]], [0.7, -1.05, [120, 204, 255]]]) L.push([(DECOR.lampionnen.at[0] + dx) * PPM, (DECOR.lampionnen.at[1] + dy) * PPM, 34, col]); L.push(...g.season.lamps(), ...g.nacht.lampen); for (const [a, b] of g.drama.lamps) L.push([a, b, 52, AMBER]); if (g.outfits) for (const [a, b] of g.outfits.lamps) L.push([a, b, 34, AMBER]); if (g.state.gnome.open) L.push([18.95 * PPM, 28.2 * PPM, 30, AMBER]); L.push([g.player.x, g.player.y - 12, 44, MOON]); }
      else if (g.floorIdx === HUIS) { for (const [a, b, r, q] of IN_HOUSE) L.push([a * PPM, b * PPM, r, q]); if (g.state.stove) L.push([16.7 * PPM, 29.4 * PPM, 62 + Math.round(Math.sin(g.t * 9) * 2 + Math.sin(g.t * 23)) * 2, AMBER]); }
      else if (g.floorIdx === ZOLDER) for (const [a, b, r, q] of IN_LOFT) L.push([a * PPM, b * PPM, r, q]);
      if (!out && g.floorIdx !== 3) L.push([g.player.x, g.player.y - 16, 110, ROOM]); // de kamer waar je bent is altijd goed te zien
    }
    // bij onweer knipperen de lampen soms even
    const dip = w.flash > 0.3 && !out ? 0.35 : 1; x.globalCompositeOperation = 'lighter'; const see = L.filter(([a, b, r]) => a - r < cx + W && a + r > cx && b - r < cy + H && b + r > cy);
    for (const [a, b, r, q] of see) { const im = glow(r, q, !out); x.globalAlpha = Math.min(1, need * 1.25) * dip * (out ? 1 : 0.4); x.drawImage(im, Math.round(a - cx - r), Math.round(b - cy - im.height / 2)); } x.globalAlpha = 1;
    ctx.globalCompositeOperation = 'multiply'; ctx.drawImage(lm, 0, 0); ctx.globalCompositeOperation = 'screen'; if (!this.low) for (const [a, b, r, q] of see) if (q !== MOON && q !== ROOM) { const im = glow(r, q, !out); ctx.globalAlpha = 0.13 * need * dip; ctx.drawImage(im, Math.round(a - cx - r), Math.round(b - cy - im.height / 2)); } ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    if (out && dark > 0.55 && w.k < 0.3 && seasonNr() < 2) for (const f of this.flies) { // vuurvliegjes
      const t = g.t * 0.6 + f.o, on = Math.sin(t * 2.6); if (on < 0) continue; const a = Math.round(f.x + Math.sin(t) * 16 - cx), b = Math.round(f.y + Math.cos(t * 0.8) * 9 - cy); ctx.fillStyle = on > 0.5 ? 'rgba(220,255,110,0.35)' : 'rgba(220,255,110,0.18)'; ctx.fillRect(a - 1, b, 3, 1); ctx.fillRect(a, b - 1, 1, 3); ctx.fillStyle = on > 0.5 ? '#f8ffb0' : '#b8dc50'; ctx.fillRect(a, b, 1, 1);
    }
    if (w.mist > 0.02 && out) this._mist(ctx, cx, cy, W, H);
  }
  _mist(ctx, cx, cy, W, H) { const m = this.g.weather.mist, t = this.g.t; for (const [v, a, o] of [[7, 0.8, 0], [-4, 0.6, 61]]) { ctx.globalAlpha = a * m; const ox = (((Math.round(t * v) - cx) % 256) + 256) % 256, oy = (((o - cy) % 128) + 128) % 128; for (let x = ox - 256; x < W; x += 256) for (let y = oy - 128; y < H; y += 128) ctx.drawImage(this.mist, x, y); } ctx.globalAlpha = 1; }
  // blaadjes in de wind, en pluisjes die in de zon zweven
  _air(ctx, cx, cy, W, H, h, dark) {
    const g = this.g, w = g.weather, t = g.t, nr = seasonNr(), n = nr === 3 ? 0 : Math.max(nr === 2 ? 9 : nr === 0 ? 4 : 0, w.wind > 0.45 ? Math.round((w.wind - 0.35) * 40) : 0); // in de herfst dwarrelt er altijd wel wat, in de lente zijn het bloesemblaadjes
    const col = [['#ffd0e0', '#ffffff', '#f8a8c8', '#78a838'], ['#78a838', '#c8b040', '#d88838', '#5c8c34'], ['#e07828', '#d8a828', '#b84820', '#a86c28'], []][nr];
    this.motes.forEach((m, i) => {
      const leaf = i < n; if (!leaf && (dark > 0.4 || w.k > 0.2 || i % 3 || nr === 3)) return;
      const vx = leaf ? 60 + w.wind * 90 * m.z : 5 * m.z, vy = leaf ? 24 * m.z : -2.5 * m.z, x = Math.round((((m.x * W + t * vx - cx) % (W + 20)) + W + 20) % (W + 20) - 10), y = Math.round((((m.y * H + t * vy + Math.sin(t * 2 * m.z + m.o) * (leaf ? 9 : 4) - cy) % (H + 20)) + H + 20) % (H + 20) - 10);
      if (leaf) { const f = Math.floor(t * 9 * m.z + m.o) % 4; ctx.fillStyle = col[m.c]; if (f === 0) ctx.fillRect(x, y, 3, 1); else if (f === 1) { ctx.fillRect(x, y, 2, 1); ctx.fillRect(x + 1, y + 1, 2, 1); } else if (f === 2) ctx.fillRect(x + 1, y - 1, 1, 3); else { ctx.fillRect(x + 1, y, 2, 1); ctx.fillRect(x, y + 1, 2, 1); } } else { ctx.fillStyle = Math.sin(t * 3 + m.o) > 0.2 ? 'rgba(255,252,214,0.85)' : 'rgba(255,252,214,0.4)'; ctx.fillRect(x, y, 1, 1); }
    });
  }
}
