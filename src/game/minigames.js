// Minigames in een eigen houten lijst: afwassen, ramen lappen en peren vangen. Koken staat in koken.js. Tekening van 264 x 176 pixels.
import { canvas, Pen, hash, rgb } from './pix.js';
import { ster, sterren, kuil, STERTIJD, VALT, LAND, REGEN, perfectTekst } from './ster.js';
import { RECIPES } from './items.js';
import { CROSS } from './ui.js';
import { keyOf, secs } from './score.js';
import { lightAt } from './sky.js';
import raam from '../images/spel/raam.webp';
import raamVoor from '../images/spel/raam-voor.webp';
import raamVuil from '../images/spel/raam-vuil.webp';
import bak from '../images/spel/afwas.webp';
import huisLos from '../images/spel/huis-los.webp';
import peren from '../images/spel/peren.webp';
import perenLos from '../images/spel/peren-los.webp';

const W = 264, H = 176;
const beeld = (src) => (typeof Image === 'undefined' ? null : Object.assign(new Image(), { src })); // scripts/spel_huis.py
const RAAM = beeld(raam), VOOR = beeld(raamVoor), VUIL = beeld(raamVuil), BAK = beeld(bak), LOS = beeld(huisLos), PEREN = beeld(peren), PLOS = beeld(perenLos); // de peren: scripts/spel_rest.py
const DEEL = { spons: [0, 0, 42, 36], b0: [42, 0, 106, 106], b1: [148, 0, 106, 106], b2: [0, 106, 106, 106], v0: [106, 106, 98, 94], v1: [204, 106, 98, 94], v2: [0, 212, 98, 94], bel0: [98, 212, 18, 18], bel1: [116, 212, 18, 18], bel2: [134, 212, 18, 18] };
const PD = { peer: [0, 0, 20, 24], rot: [20, 0, 20, 24], achter: [40, 0, 62, 46], voor: [0, 46, 62, 46], bord: [62, 46, 50, 27] }, fruit = (g, n, x, y) => { const d = PD[n]; g.drawImage(PLOS, ...d, Math.round(x), Math.round(y), d[2], d[3]); };
const deel = (g, n, x, y, z = 1) => { const [a, b, w, h] = DEEL[n]; g.drawImage(LOS, a, b, w, h, Math.round(x), Math.round(y), Math.round(w * z), Math.round(h * z)); };
const spons = () => { const c = canvas(42, 36); deel(c.getContext('2d'), 'spons', 0, 0); return c; };

export class MiniGames {
  constructor(hud) {
    this.hud = hud; this.g = hud.g;
    this.el = document.createElement('div'); this.el.id = 'fmini'; this.el.className = 'fl';
    this.el.innerHTML = `<div class="win wood"><canvas width="${W}" height="${H}"></canvas><div class="cap wood"></div><button class="wbtn x" aria-label="Stoppen" style="padding:0;width:calc(var(--u)*24);height:calc(var(--u)*24)"><span style="width:calc(var(--u)*14);display:block">${CROSS}</span></button></div>`;
    this.cv = this.el.querySelector('canvas'); this.ctx = this.cv.getContext('2d'); this.cap = this.el.querySelector('.cap');
    const at = (e) => { const r = this.cv.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H]; };
    this.el.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); if (e.target.closest('.x')) { this.g.klik('dicht'); this.leave(); return; } const [x, y] = at(e); this.ptr = [x, y]; this.down = true; this.began = true; if (this.game && this.time > 0.35 && (!this.over || this.game.slot)) this.game.tap && this.game.tap(x, y, e.timeStamp); });
    this.el.addEventListener('pointermove', (e) => { const [x, y] = at(e); if (this.down && this.game && this.game.drag && !this.over) this.game.drag(x, y, this.ptr); this.ptr = [x, y]; });
    for (const n of ['pointerup', 'pointercancel']) window.addEventListener(n, () => { this.down = false; });
  }
  sfx(k) { if (this.g.sound) this.g.sound.sfx(k); }
  // op het kruisje getikt: is de uitslag er al, dan geldt die. Sommige spellen (quit) tellen mee zodra je begonnen bent.
  leave() { if (this.over) this.stop(this.result); else if (this.game && !(this.game.quit && this.game.quit())) this.stop(null); }
  // cb(resultaat); null = weggetikt, dan verandert er niets
  play(kind, cb, data) {
    this.hud.hideMsg(); this.hud._dlgOpen = true; this.g.input.enabled = false; this.cb = cb; this.fx = []; this.time = 0; this.over = 0; this.ptr = [W / 2, H / 2]; this.down = false;
    this.key = keyOf(kind, data); this.lvl = this.g.score.medals(this.key); this.stars = 0; this.perfect = false; this.pts = null; this.low = false; this.began = false; this.used = (this.carry ||= {})[this.key] || 0; // wie wegtikt en opnieuw begint, houdt zijn tijd
    this.game = this[kind](data); this.cap.textContent = this.game.text; this.el.classList.add('show');
    let last = performance.now(); cancelAnimationFrame(this.raf);
    const run = (now) => { this.raf = requestAnimationFrame(run); this.frame(Math.min(0.05, (now - last) / 1000)); last = now; }; this.raf = requestAnimationFrame(run);
  }
  stop(result) { const par = this.game && this.game.par; if (par) this.carry[this.key] = result === null ? this.used : 0; if (result !== null && !this.game.vrij && !this.game.mislukt) this.g.score.award(this.key, this.stars, this.pts, this.low, this.perfect);
    cancelAnimationFrame(this.raf); this.el.classList.remove('show'); if (this.game && this.game.einde) this.game.einde(); this.game = null; this.hud._dlgOpen = false; this.g.input.enabled = true; if (result !== null) this.cb(result); }
  // par = [seconden voor drie sterren, voor twee, voor perfect]; elke medaille maakt de eerste twee wat krapper (krap = hoeveel)
  parStars() { const [a, b] = this.game.par, k = 1 - this.lvl * (this.game.krap || 0.12); return this.used <= a * k ? 3 : this.used <= b * k ? 2 : 1; }
  finish(result, text, stars, pts = null) { if (this.over) return; if (this.game.par) { stars = this.parStars(); pts = Math.round(this.used * 10) / 10; this.low = true; }
    this.perfect = !this.game.vrij && stars === 3 && (this.game.par ? this.used <= this.game.par[2] : !!this.game.perfect); this.regen = false; // spellen zonder tijd zetten zelf G.perfect
    this.pts = pts; this.win = this.game.vrij ? {} : this.g.score.look(this.key, stars, pts, this.low); this.over = this.top = this.game.vrij ? 2 : this.perfect ? 4 : 2.6; this.result = result; this.cap.textContent = text; this.stars = stars; this.klonk = 0; if (this.game.vrij || !stars) this.sfx(this.game.vrij && result ? 'quest' : 'bad'); /* sterren hebben hun eigen geluid */ if (!this.game.mislukt) for (let i = 0; i < 30; i++) this.fx.push({ x: W / 2, y: 70, vx: (Math.random() - 0.5) * 190, vy: -60 - Math.random() * 110, g: 210, t: 1.6, c: ['#f85878', '#f8d040', '#58c048', '#48a8e8', '#ffffff'][i % 5], s: 3 }); }
  puff(x, y, c, n = 6, sp = 40, g = 0, s = 2, t = 0.7) { for (let i = 0; i < n; i++) this.fx.push({ x, y, vx: (Math.random() - 0.5) * sp, vy: (Math.random() - 0.7) * sp, g, t: t * (0.6 + Math.random() * 0.6), c: Array.isArray(c) ? c[i % c.length] : c, s }); }
  frame(dt) {
    const x = this.ctx; x.imageSmoothingEnabled = false; x.globalAlpha = 1; this.time += dt; if (this.game.par && this.began && !this.over) this.used += dt; this.game.draw(x, dt);
    if (this.game.par && !this.over) for (let i = 0, n = this.parStars(); i < 3; i++) i < n ? ster(x, 'klein', 0, 13 + i * 17, H - 11) : kuil(x, 'klein', 13 + i * 17, H - 11); // zo zie je hoeveel sterren je nog kunt halen
    for (const q of this.fx) { q.t -= dt; q.vy += q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; x.globalAlpha = Math.min(1, q.t * 3); if (q.spark) { x.fillStyle = q.c; const s = q.t > 0.3 ? 2 : 1; x.fillRect(Math.round(q.x) - s, Math.round(q.y), s * 2 + 1, 1); x.fillRect(Math.round(q.x), Math.round(q.y) - s, 1, s * 2 + 1); } else { x.fillStyle = q.c; x.fillRect(Math.round(q.x), Math.round(q.y), q.s, q.s); } }
    x.globalAlpha = 1; this.fx = this.fx.filter((q) => q.t > 0);
    if (this.over && !this.game.vrij && this.g.sound) { // elke ster klinkt als hij valt en als hij landt; klonk telt die momenten
      const t = this.top - this.over + dt; while (this.klonk < this.stars * 2 && t >= (this.klonk % 2 ? LAND : VALT)(this.klonk >> 1)) { const i = this.klonk++; this.g.sound[i % 2 ? 'ster' : 'val'](i >> 1, i === this.stars * 2 - 1); }
      if (this.perfect && !this.regen && t >= REGEN) { this.regen = true; this.g.sound.perfect(); }
    }
    if (this.over && this.game.slot) { this.over -= dt; this.game.slot(x, this.top - this.over); if (this.over <= 0) this.stop(this.result); } // eigen eindscherm (koken.js)
    else if (this.over) {
      this.over -= dt; const t = this.top - this.over;
      if (!this.game.vrij) { x.fillStyle = `rgba(30,14,24,${Math.min(0.5, t * 2.5)})`; x.fillRect(0, 0, W, H); sterren(x, t, this.stars, { cx: W / 2, cy: 80, straal: 190, perfect: this.perfect }); if (this.perfect) perfectTekst(x, t, W / 2, 38, 34); }
      if (t > (this.game.vrij ? 0.7 : STERTIJD)) {
        const w = this.win, l = [w.record ? 'Nieuw record!' : '', this.low ? secs(this.pts) : '', w.coins ? `+${w.coins} ${w.coins === 1 ? 'munt' : 'munten'}` : ''].filter(Boolean).join('   '); x.font = '19px "Jersey 15"'; x.textAlign = 'center';
        x.fillStyle = '#2a1410'; for (const [a, b] of [[2, 0], [-2, 0], [0, 2], [0, -2], [1, 2]]) x.fillText(l, W / 2 + a, 130 + b); x.fillStyle = w.record ? '#ffe858' : '#ffffff'; x.fillText(l, W / 2, 130);
      }
      if (this.over <= 0) this.stop(this.result);
    }
  }

  // buitenspelletjes krijgen het weer van dit moment mee: kleur van het licht, regen en wegwaaiende blaadjes
  _weather(x, W1, dt) {
    const t = this.time, h = this.g.state.time / 60, c = lightAt(h).map((v, i) => Math.round((90 + v * 0.65) * (1 - W1.rain * [0.34, 0.26, 0.12][i]))); x.globalCompositeOperation = 'multiply'; x.fillStyle = `rgb(${c.map((v) => Math.min(255, v)).join()})`; x.fillRect(0, 0, W, H); x.globalCompositeOperation = 'source-over';
    if (W1.rain) for (let i = 0; i < 46; i++) { const near = i % 3 === 0, v = near ? 300 : 210, y = ((hash(i, 1, 5) * H + t * v) % (H + 20)) - 14, a = ((hash(i, 2, 5) * W - t * v * W1.lean) % (W + 20) + W + 20) % (W + 20) - 4; x.fillStyle = near ? 'rgba(236,246,255,0.75)' : 'rgba(176,206,240,0.55)'; for (let j = 0; j < (near ? 11 : 6); j += 2) x.fillRect(Math.round(a - j * W1.lean), Math.round(y + j), 1, 2); }
    if (W1.wind) for (let i = 0; i < 9; i++) { const a = ((hash(i, 3, 5) * W + t * (90 + 50 * hash(i, 4, 5))) % (W + 20)) - 10, y = (hash(i, 5, 5) * 120 + t * 14 + Math.sin(t * 3 + i) * 8) % H, f = Math.floor(t * 9 + i) % 2; x.fillStyle = ['#88b840', '#d8b848', '#d88840'][i % 3]; x.fillRect(Math.round(a), Math.round(y), f ? 4 : 2, f ? 2 : 4); }
  }
  // ---------- schoonvegen: veeg met je vinger het vuil weg ----------
  _wipe({ par, rain, clean, areas, tool, r, text, done, paint, front }) { // areas = [x, y, w, h, rond?]
    const G = { text, n: 0, par, krap: 0.06 }, C = 4; let cells, dirt, total;
    const load = () => {
      const [ax, ay, aw, ah, round] = areas[G.n]; cells = new Set(); dirt = canvas(W, H); const g = dirt.getContext('2d'), p = new Pen(g); paint(p, areas[G.n], G.n);
      for (let y = ay; y < ay + ah; y += C) for (let x = ax; x < ax + aw; x += C) { const nx = (x + 2 - ax - aw / 2) / (aw / 2), ny = (y + 2 - ay - ah / 2) / (ah / 2); if (!round || nx * nx + ny * ny < 0.9) cells.add(y * 1000 + x); }
      total = cells.size;
    }; load();
    G.part = () => (G.n + 1 - cells.size / total) / areas.length;
    const wipe = (x, y) => {
      const g = dirt.getContext('2d'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; for (let j = -r; j <= r; j++) { const w = Math.round(Math.sqrt(r * r - j * j)); g.fillRect(Math.round(x) - w, Math.round(y) + j, w * 2, 1); } g.globalCompositeOperation = 'source-over';
      let hit = 0; for (const c of cells) { const cy = Math.floor(c / 1000), cx = c - cy * 1000; if (Math.hypot(cx + 2 - x, cy + 2 - y) < r) { cells.delete(c); hit++; } }
      if (hit) { if (Math.random() < 0.6) this.fx.push({ x: x + (Math.random() - 0.5) * 24, y: y + (Math.random() - 0.5) * 18, vx: (Math.random() - 0.5) * 14, vy: -8 - Math.random() * 14, g: 0, t: 0.9, c: Math.random() > 0.4 ? '#ffffff' : '#b8e4ff', s: 2 + (Math.random() * 3 | 0) }); if (this.time - (G.snd || 0) > 0.32) { G.snd = this.time; this.sfx('scrub'); } }
    };
    G.drag = (x, y, from) => { if (G.wait) return; const n = Math.max(1, Math.ceil(Math.hypot(x - from[0], y - from[1]) / (r * 0.6))); for (let i = 1; i <= n; i++) wipe(from[0] + ((x - from[0]) * i) / n, from[1] + ((y - from[1]) * i) / n); check(); };
    G.tap = (x, y) => { if (!G.wait) { wipe(x, y); check(); } };
    const check = () => { if (cells.size > total * 0.07) return; cells.clear(); dirt = canvas(W, H); const [ax, ay, aw, ah] = areas[G.n]; for (let i = 0; i < 9; i++) this.fx.push({ spark: true, x: ax + Math.random() * aw, y: ay + Math.random() * ah, vx: 0, vy: 0, g: 0, t: 0.5 + Math.random() * 0.6, c: '#ffffff' }); if (G.n + 1 < areas.length) { G.wait = 0.6; this.sfx('pop'); } else { G.wait = 9; this.finish(true, done, 3); } };
    G.auto = () => { const [ax, ay, aw, ah] = areas[G.n]; for (let y = ay; y <= ay + ah; y += r) G.drag(ax + aw, y, [ax, y]); };
    // regen: af en toe loopt er een nieuwe modderstreep langs het glas
    let next = 1.6, left = rain ? 5 : 0; const run = [];
    const streaks = (dt) => {
      const [ax, ay, aw, ah] = areas[G.n]; next -= dt; if (next <= 0 && left > 0 && !G.wait) { next = 1.5; left--; run.push({ x: ax + 8 + Math.random() * (aw - 16), y: ay, end: ay + ah * (0.45 + Math.random() * 0.45) }); }
      for (const q of run) { if (G.wait || q.y >= q.end) continue; const to = Math.min(q.end, q.y + dt * 60), g = dirt.getContext('2d'); for (let y = Math.floor(q.y); y < to; y++) { q.x += (Math.random() - 0.5) * 0.8; g.fillStyle = '#8c7a54'; g.fillRect(Math.round(q.x) - 2, y, 5, 1); g.fillStyle = '#a89468'; g.fillRect(Math.round(q.x) - 1, y, 2, 1); } const cx = ax + Math.floor((q.x - ax) / C) * C, cy = ay + Math.floor((to - ay) / C) * C; if (cy < ay + ah && cx >= ax && cx < ax + aw) cells.add(cy * 1000 + cx); q.y = to; }
    };
    G.draw = (x, dt) => {
      if (rain && this.began && !this.over) streaks(dt);
      if (G.wait && G.wait < 9) { G.wait -= dt; if (G.wait <= 0) { G.wait = 0; G.n++; load(); } }
      x.drawImage(clean(G.n, this.time), 0, 0); x.drawImage(dirt, 0, 0); if (front) x.drawImage(front, 0, 0); if (rain) this._weather(x, { rain: 1, lean: 0.25 }, dt);
      const P = new Pen(x), k = Math.min(1, G.part()); P.rect(57, H - 15, 150, 10, '#4a1c10'); P.rect(58, H - 14, 148, 8, '#e88c34'); P.rect(60, H - 13, 144, 6, '#4a1c10'); P.rect(60, H - 13, 144 * k, 6, '#58b8f0'); P.rect(60, H - 13, 144 * k, 2, '#c8f0ff');
      if (this.over) return; const [px, py] = this.ptr, sh = this.down ? Math.round(Math.sin(this.time * 30)) : 0; x.drawImage(tool, Math.round(px - tool.width / 2) + sh, Math.round(py - tool.height / 2));
    };
    return G;
  }

  ramen() {
    const rain = this.g.weather.raining;
    return this._wipe({ clean: () => RAAM, front: VOOR, par: rain ? [5, 8.5, 2.8] : [4, 7, 2.3], rain, areas: [[56, 26, 152, 114]], tool: spons(), r: 15, text: rain ? 'Regen! Veeg de nieuwe strepen ook weg.' : 'Veeg het raam schoon met je vinger!', done: 'Het raam glimt weer!', paint: (p, [ax, ay]) => { p.ctx.globalAlpha = rain ? 0.75 : 1; p.ctx.drawImage(VUIL, ax, ay); p.ctx.globalAlpha = 1; } });
  }
  afwas() {
    const cv = canvas(W, H), clean = (n, t) => {
      const g = cv.getContext('2d'); g.drawImage(BAK, 0, 0); for (let i = 0; i < n; i++) deel(g, `b${i}`, 222, 128 - i * 5, 0.34); // schoon: op een stapeltje
      deel(g, `b${n}`, 79, 45); for (let i = 0; i < 30; i++) { const a = (i * 2.4) % 6.28, k = 0.86 + ((i * 7) % 5) * 0.07; deel(g, `bel${i % 3}`, 123 + Math.cos(a) * 72 * k + Math.sin(t + i) * 1.5, 88 + Math.sin(a) * 56 * k + Math.sin(t * 1.5 + i) * 1.5); } return cv;
    };
    return this._wipe({ par: [6.2, 10, 4.4], clean, areas: [0, 1, 2].map(() => [84, 50, 96, 92, true]), tool: spons(), r: 13, text: 'Boen drie borden schoon!', done: 'De afwas is klaar!', paint: (p, [ax, ay], n) => deel(p.ctx, `v${n}`, ax - 1, ay - 1) });
  }

  // ---------- peren vangen: schuif de mand heen en weer ----------
  peren() {
    const w = this.g.weather, rain = w.raining, wind = w.wind > 0.5 ? w.wind : 0, N = wind ? 17 : 14; // wind schudt er meer peren uit, maar ze waaien weg; regen maakt de mand glad
    const G = { text: wind ? 'Harde wind: meer peren, maar ze zwaaien!' : rain ? 'Je mand is glad van de regen. Vang de rijpe peren!' : 'Vang de rijpe peren! Laat de bruine vallen.', got: 0, mis: 0, x: 132, fall: [], next: 0.5, made: 0, bounce: 0 };
    G.drag = (x) => { G.to = x; }; G.tap = (x) => { G.to = x; };
    G.draw = (x, dt) => {
      const t = this.time, P = new Pen(x); if (G.to != null) G.x += (Math.max(26, Math.min(W - 26, G.to)) - G.x) * Math.min(1, dt * (rain ? 7 : 16));
      x.drawImage(PEREN, 0, 0);
      if (!this.over) { G.next -= dt; if (G.next <= 0 && G.made < N) { G.made++; G.next = (0.72 - G.made * 0.018) * (1 - this.lvl * 0.08); G.fall.push({ x: 40 + Math.random() * 184, y: 38 + Math.random() * 12, vy: 0, wait: 0.45, bad: G.made > 2 && Math.random() < 0.24, r: Math.random() * 6 }); } }
      for (const f of G.fall) { if (f.wait > 0) { f.wait -= dt; f.sh = Math.round(Math.sin(t * 40) * 1.5); if (f.wait <= 0) this.puff(f.x, f.y, ['#58a838', '#90d050'], 4, 30, 60); } else { f.sh = 0; f.vy += 135 * (1 + this.lvl * 0.25) * dt; f.y += f.vy * dt; if (wind) f.x = Math.max(16, Math.min(W - 16, f.x + (14 + 30 * Math.sin(t * 1.7)) * wind * dt)); }
        if (!f.done && f.y > 138 && f.y < 152 && Math.abs(f.x - G.x) < 25) { f.done = true; f.gone = true; G.bounce = 0.15; if (f.bad) { G.got = Math.max(0, G.got - 1); G.mis++; this.sfx('bad'); this.puff(f.x, 140, ['#6a4020', '#4a2c18'], 8, 60, 90); } else { G.got++; this.sfx('pop'); this.puff(f.x, 138, ['#ffffff', '#fff090', '#e4e450'], 9, 70, 60); } }
        if (f.y > 164 && !f.gone) { f.gone = true; if (!f.bad) G.mis++; this.puff(f.x, 164, f.bad ? '#6a4020' : '#d8d848', 6, 46, 100); } }
      G.bounce = Math.max(0, G.bounce - dt); const by = 146 + (G.bounce > 0 ? 3 : 0), bx = Math.round(G.x) - 31; fruit(x, 'achter', bx, by - 20);
      for (let i = 0; i < Math.min(7, G.got); i++) fruit(x, 'peer', bx + 21 + [-13, 13, 0, -7, 7, -3, 4][i], by - [11, 11, 12, 15, 15, 20, 19][i]); fruit(x, 'voor', bx, by - 20);
      for (const f of G.fall) if (!f.gone) fruit(x, f.bad ? 'rot' : 'peer', f.x - 10 + f.sh, f.y - 13); G.fall = G.fall.filter((f) => !f.gone); this._weather(x, { rain: rain ? 1 : 0, wind, lean: 0.15 + w.wind * 0.4 }, dt);
      fruit(x, 'bord', 5, 146); fruit(x, 'peer', 10, 146); x.font = '15px "Jersey 15"'; x.textAlign = 'left'; x.fillStyle = '#30140c'; x.fillText(`${G.got}`, 33, 165); x.fillStyle = '#ffe8b0'; x.fillText(`${G.got}`, 33, 164);
      if (G.made >= N && !G.fall.length) end();
    };
    const end = () => { G.perfect = !G.mis && G.made >= N; const s = G.got >= 9 ? 3 : G.got >= 6 ? 2 : G.got >= 4 ? 1 : 0; this.finish(Math.max(1, Math.ceil(G.got / 2)), G.got ? G.got === 1 ? 'Eén peer gevangen!' : `${G.got} peren gevangen!` : 'Er lag er nog één in het gras.', s, G.got); };
    G.quit = () => { if (G.made < 3) return false; end(); return true; };
    G.auto = () => { G.got = 8; G.made = N; G.fall = []; };
    return G;
  }
}
