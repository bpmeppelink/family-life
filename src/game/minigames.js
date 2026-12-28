// Minigames in een eigen houten lijst: koken, afwassen, ramen lappen en peren vangen. Tekening van 264 x 176 pixels.
import { canvas, makeSprite, Pen, hash, rng, mix, hex, rgb } from './pix.js';
import { drawIcon, orb, star, TOOL_DRAW } from './icons.js';
import { RECIPES } from './items.js';
import { RAMP, leaves, clump } from './art.js';
import { CROSS } from './ui.js';
import { keyOf, secs } from './score.js';
import { lightAt } from './sky.js';

const W = 264, H = 176;
const layer = (draw) => { const c = canvas(W, H); draw(new Pen(c.getContext('2d')), c.getContext('2d')); return c; };
const STAR = star(), STAR0 = star(['#5a4038', '#785848', '#907060', '#b09080']);

export class MiniGames {
  constructor(hud) {
    this.hud = hud; this.g = hud.g;
    this.el = document.createElement('div'); this.el.id = 'fmini'; this.el.className = 'fl';
    this.el.innerHTML = `<div class="win wood"><canvas width="${W}" height="${H}"></canvas><div class="cap wood"></div><button class="wbtn x" aria-label="Stoppen" style="padding:0;width:calc(var(--u)*24);height:calc(var(--u)*24)"><span style="width:calc(var(--u)*14);display:block">${CROSS}</span></button></div>`;
    this.cv = this.el.querySelector('canvas'); this.ctx = this.cv.getContext('2d'); this.cap = this.el.querySelector('.cap');
    const at = (e) => { const r = this.cv.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H]; };
    this.el.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); if (e.target.closest('.x')) { this.leave(); return; } const [x, y] = at(e); this.ptr = [x, y]; this.down = true; this.began = true; if (this.game && this.time > 0.35 && !this.over) this.game.tap && this.game.tap(x, y, e.timeStamp); });
    this.el.addEventListener('pointermove', (e) => { const [x, y] = at(e); if (this.down && this.game && this.game.drag && !this.over) this.game.drag(x, y, this.ptr); this.ptr = [x, y]; });
    for (const n of ['pointerup', 'pointercancel']) window.addEventListener(n, () => { this.down = false; });
  }
  sfx(k) { if (this.g.sound) this.g.sound.sfx(k); }
  // op het kruisje getikt: is de uitslag er al, dan geldt die. Sommige spellen (quit) tellen mee zodra je begonnen bent.
  leave() { if (this.over) this.stop(this.result); else if (this.game && !(this.game.quit && this.game.quit())) this.stop(null); }
  // cb(resultaat); null = weggetikt, dan verandert er niets
  play(kind, cb, data) {
    this.hud.hideMsg(); this.hud._dlgOpen = true; this.g.input.enabled = false; this.cb = cb; this.fx = []; this.time = 0; this.over = 0; this.ptr = [W / 2, H / 2]; this.down = false;
    this.key = keyOf(kind, data); this.lvl = this.g.score.medals(this.key); this.stars = 0; this.pts = null; this.low = false; this.began = false; this.used = (this.carry ||= {})[this.key] || 0; // wie wegtikt en opnieuw begint, houdt zijn tijd
    this.game = this[kind](data); this.cap.textContent = this.game.text; this.el.classList.add('show');
    let last = performance.now(); cancelAnimationFrame(this.raf);
    const run = (now) => { this.raf = requestAnimationFrame(run); this.frame(Math.min(0.05, (now - last) / 1000)); last = now; }; this.raf = requestAnimationFrame(run);
  }
  stop(result) { const par = this.game && this.game.par; if (par) this.carry[this.key] = result === null ? this.used : 0; if (result !== null && !this.game.vrij) this.g.score.award(this.key, this.stars, this.pts, this.low);
    cancelAnimationFrame(this.raf); this.el.classList.remove('show'); this.game = null; this.hud._dlgOpen = false; this.g.input.enabled = true; if (result !== null) this.cb(result); }
  // par = [seconden voor drie sterren, voor twee]; elke medaille maakt de tijd wat krapper
  parStars() { const [a, b] = this.game.par, k = 1 - this.lvl * 0.12; return this.used <= a * k ? 3 : this.used <= b * k ? 2 : 1; }
  finish(result, text, stars, pts = null) { if (this.over) return; if (this.game.par) { stars = this.parStars(); pts = Math.round(this.used * 10) / 10; this.low = true; }
    this.pts = pts; this.win = this.game.vrij ? {} : this.g.score.look(this.key, stars, pts, this.low); this.over = 2; this.top = 2; this.result = result; this.cap.textContent = text; this.stars = stars; this.sfx(stars || (this.game.vrij && result) ? 'quest' : 'bad'); for (let i = 0; i < 30; i++) this.fx.push({ x: W / 2, y: 70, vx: (Math.random() - 0.5) * 190, vy: -60 - Math.random() * 110, g: 210, t: 1.6, c: ['#f85878', '#f8d040', '#58c048', '#48a8e8', '#ffffff'][i % 5], s: 3 }); }
  puff(x, y, c, n = 6, sp = 40, g = 0, s = 2, t = 0.7) { for (let i = 0; i < n; i++) this.fx.push({ x, y, vx: (Math.random() - 0.5) * sp, vy: (Math.random() - 0.7) * sp, g, t: t * (0.6 + Math.random() * 0.6), c: Array.isArray(c) ? c[i % c.length] : c, s }); }
  frame(dt) {
    const x = this.ctx; x.imageSmoothingEnabled = false; x.globalAlpha = 1; this.time += dt; if (this.game.par && this.began && !this.over) this.used += dt; this.game.draw(x, dt);
    if (this.game.par && !this.over) for (let i = 0, n = this.parStars(); i < 3; i++) x.drawImage(i < n ? STAR : STAR0, 5 + i * 16, H - 18); // zo zie je hoeveel sterren je nog kunt halen
    for (const q of this.fx) { q.t -= dt; q.vy += q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; x.globalAlpha = Math.min(1, q.t * 3); if (q.spark) { x.fillStyle = q.c; const s = q.t > 0.3 ? 2 : 1; x.fillRect(Math.round(q.x) - s, Math.round(q.y), s * 2 + 1, 1); x.fillRect(Math.round(q.x), Math.round(q.y) - s, 1, s * 2 + 1); } else { x.fillStyle = q.c; x.fillRect(Math.round(q.x), Math.round(q.y), q.s, q.s); } }
    x.globalAlpha = 1; this.fx = this.fx.filter((q) => q.t > 0);
    if (this.over) {
      this.over -= dt; const t = this.top - this.over;
      if (!this.game.vrij) for (let i = 0; i < 3; i++) { const k = Math.min(1, Math.max(0, (t - 0.12 - i * 0.18) * 6)), z = k < 1 ? 5 - 2 * k : 3, im = i < this.stars ? STAR : STAR0; if (k > 0) x.drawImage(im, Math.round(W / 2 + (i - 1) * 54 - (im.width * z) / 2), Math.round(76 - (i === 1 ? 10 : 0) - (im.height * z) / 2), im.width * z, im.height * z); }
      if (t > 0.7) {
        const w = this.win, l = [w.record ? 'Nieuw record!' : '', this.low ? secs(this.pts) : '', w.coins ? `+${w.coins} munten` : ''].filter(Boolean).join('   '); x.font = '19px "Jersey 15"'; x.textAlign = 'center';
        x.fillStyle = '#2a1410'; for (const [a, b] of [[2, 0], [-2, 0], [0, 2], [0, -2], [1, 2]]) x.fillText(l, W / 2 + a, 122 + b); x.fillStyle = w.record ? '#ffe858' : '#ffffff'; x.fillText(l, W / 2, 122);
      }
      if (this.over <= 0) this.stop(this.result);
    }
  }

  // ---------- koken: drie keer op tijd tikken ----------
  koken({ recipe, skill = 0 }) {
    const q = RECIPES[recipe], soup = /soep|stoof/.test(recipe), bake = /taart|cake/.test(recipe), ings = Object.entries(q.need).flatMap(([k, n]) => Array(n).fill(k)).slice(0, 4).map(drawIcon), dish = drawIcon(recipe);
    const col = { gebakkenei: '#fff8e8', salade: '#6cc048', wortelsoep: '#f0982c', tomatensoep: '#e8442c', omelet: '#f8d048', perentaart: '#e4dc58', stoofpot: '#8c4a24', aardbeientaart: '#f04a5c', pompoensoep: '#f0a028', wietomelet: '#d8d048', wietsoep: '#68b040', spacecake: '#7a4424', lentesalade: '#f07898', maiskolf: '#f8d038', bietensalade: '#a83468', stamppot: '#b4c458' }[recipe];
    const bg = layer((p) => {
      for (let y = 0; y < 104; y++) for (let x = 0; x < W; x++) { const e = x % 16 === 15 || y % 16 === 15, l = x % 16 === 0 || y % 16 === 0, k = hash(x >> 4, y >> 4, 3); p.px(x, y, e ? '#c0b494' : l ? '#fffcec' : k > 0.92 ? '#a8d0c8' : k > 0.84 ? '#f0c8a0' : k > 0.5 ? '#f4ecd4' : '#efe4c8'); }
      p.rect(0, 20, 78, 5, '#a86830'); p.rect(0, 20, 78, 1, '#e8b070'); p.rect(0, 25, 78, 2, '#5a3018'); p.rect(186, 20, 78, 5, '#a86830'); p.rect(186, 20, 78, 1, '#e8b070'); p.rect(186, 25, 78, 2, '#5a3018');
      [[6, '#e84838'], [22, '#f0b030'], [38, '#58a848'], [54, '#8c5cb0'], [194, '#f08838'], [210, '#e8dcb8'], [226, '#a83c28'], [242, '#58a8d8']].forEach(([x, c]) => { p.rect(x, 6, 12, 14, '#4a2c20'); p.rect(x + 1, 7, 10, 12, '#d8f0f4'); p.rect(x + 1, 10, 10, 9, c); p.rect(x + 2, 8, 2, 10, '#ffffff'); p.rect(x, 4, 12, 3, '#c88848'); p.rect(x, 4, 12, 1, '#f8c888'); });
      for (const [x, w] of [[20, 3], [32, 5], [46, 4]]) { p.rect(x + 1, 27, 1, 12, '#50586c'); p.rect(x, 38, w, 14, '#8c96ac'); p.rect(x, 38, 1, 14, '#e8ecf4'); p.rect(x, 51, w, 1, '#50586c'); }
      for (const [x, s] of [[206, 9], [226, 7], [244, 8]]) { p.rect(x, 27, 1, 9, '#50586c'); p.ellipse(x, 36 + s, s, s, '#3a3e4a'); p.ellipse(x - 1, 35 + s, s - 2, s - 2, '#6c7488'); p.ellipse(x - 2, 34 + s, s - 5, s - 5, '#a8b0c4'); }
      p.rect(0, 100, W, 6, '#6a3c20'); p.rect(0, 100, W, 2, '#d8a060'); for (let y = 106; y < H; y++) for (let x = 0; x < W; x++) p.px(x, y, hash(x >> 3, y, 5) > 0.7 ? '#a86c38' : (y - 106) % 14 === 0 ? '#74441f' : '#b87c44');
      p.rect(68, 96, 128, 80, '#1c1e26'); p.rect(70, 98, 124, 44, '#30343e'); p.rect(70, 98, 124, 2, '#707888'); p.rect(70, 142, 124, 34, '#3a3f4a'); p.rect(70, 142, 124, 2, '#8890a0'); for (const x of [82, 100, 158, 176]) { p.ellipse(x + 2, 153, 5, 5, '#14161c'); p.ellipse(x + 2, 152, 4, 4, '#a8b0c0'); p.rect(x + 2, 148, 1, 4, '#e83828'); } p.rect(112, 150, 40, 22, '#14161c'); p.rect(114, 152, 36, 20, '#28201c');
      for (let i = 0; i < 14; i++) p.rect(90 + i * 6, 134, 3, 5, '#14161c');
      p.rect(8, 118, 50, 34, '#7a4420'); p.rect(8, 116, 50, 33, '#e4b070'); p.rect(8, 116, 50, 2, '#ffe0a8'); for (let y = 122; y < 148; y += 6) p.rect(12, y, 42, 1, '#c89050');
      p.ellipse(232, 138, 24, 9, '#8c5c34'); p.ellipse(232, 134, 24, 9, '#c8ccd8'); p.ellipse(232, 133, 22, 7, '#ffffff'); p.ellipse(232, 133, 15, 4, '#e4e8f0');
    });
    const steps = [bake ? 'Tik als de oven heet is!' : 'Tik om alles in de pan te doen!', bake ? 'Nu bakken tot het goudbruin is!' : 'Roer op het juiste moment!', 'Haal het op tijd van het vuur!'];
    const G = { text: steps[0], step: 0, score: 0, hold: 0, fill: 0, stir: 0, mark: [], fly: [], drop: 0 };
    const zone = () => { G.mid = 0.3 + Math.random() * 0.5; G.w = (0.13 + skill * 0.008) * (1 - this.lvl * 0.1); G.speed = (0.75 + G.step * 0.17) * (1 + this.lvl * 0.12); G.t0 = this.time + Math.random() * 0.4; }; zone();
    const pos = () => { const t = ((this.time - G.t0) * G.speed + 2) % 2; return t < 1 ? t : 2 - t; };
    G.pos = pos; G.quit = () => { if (!G.mark.length) return false; this.finish(0, 'Weggelopen! Nu is het aangebrand', 0); return true; };
    G.tap = () => {
      if (G.hold > 0 || G.step > 2) return; const d = Math.abs(pos() - G.mid), s = d < 0.045 ? 2 : d < G.w ? 1 : 0; G.score += s; G.mark.push(s); G.at = pos(); G.hold = 0.75;
      G.word = ['Oei!', 'Goed!', 'Perfect!'][s]; this.sfx(s ? (G.step === 0 ? 'sizzle' : 'pop') : 'bad'); this.puff(132, 88, s ? ['#ffffff', '#fff0a0', col] : ['#504848', '#302828'], 14, 90, 60, 3);
      if (G.step === 0) { G.fly = ings.map((im, i) => ({ im, i, t: -i * 0.1 })); G.fill = 0.01; } if (G.step === 1) G.stir = 1.2; if (G.step === 2) G.drop = 0.01;
    };
    G.auto = () => { G.t0 = this.time - G.mid / G.speed; G.tap(); };
    G.draw = (x, dt) => {
      const t = this.time; x.drawImage(bg, 0, 0); const P = new Pen(x);
      if (G.hold > 0 && !(this.over && G.step < 2)) { G.hold -= dt; if (G.hold <= 0) { G.step++; if (G.step < 3) { zone(); this.cap.textContent = steps[G.step]; } else { const st = G.score >= 5 ? 3 : G.score >= 3 ? 2 : G.score >= 1 ? 1 : 0; this.finish(st === 3 ? 2 : st ? 1 : 0, ['Een beetje aangebrand', 'Net gelukt!', 'Dat ruikt heerlijk!', 'Perfect gekookt!'][st], st); } } }
      if (G.fill && G.fill < 1) G.fill = Math.min(1, G.fill + dt * 1.6); G.stir = Math.max(0, G.stir - dt);
      for (let i = 0; i < 11; i++) { const h = 7 + Math.sin(t * 13 + i * 2.1) * 3 + (G.step === 1 ? 4 : 0), fx = 97 + i * 6.6; P.rect(fx, 134 - h, 4, h, '#e8501c'); P.rect(fx + 1, 134 - h * 0.7, 2, h * 0.7, '#f8a828'); P.rect(fx + 1, 134 - h * 0.35, 2, h * 0.35, '#fff4a0'); }
      if (G.drop) G.drop = Math.min(1, G.drop + dt * 2);
      // pan (hoog voor soep, plat voor bakken), schudt een beetje mee
      const jx = 132 + (G.stir > 0 ? Math.round(Math.sin(t * 26) * 1.5) : 0), top = soup ? 88 : 108, bot = 124;
      P.rect(jx + 44, top + 5, 44, 6, '#2a1a14'); P.rect(jx + 44, top + 6, 42, 3, '#a86838'); P.rect(jx + 44, top + 6, 42, 1, '#e8a868');
      P.ellipse(jx, bot, 42, 6, '#101218'); P.rect(jx - 47, top, 95, bot - top, '#101218'); P.rect(jx - 45, top, 91, bot - top, soup ? '#b83028' : '#484e5c'); P.rect(jx - 45, top, 16, bot - top, soup ? '#e85c48' : '#788094'); P.rect(jx + 32, top, 14, bot - top, soup ? '#801c1c' : '#2c303c'); P.ellipse(jx, bot, 40, 4, soup ? '#801c1c' : '#2c303c');
      P.ellipse(jx, top, 48, 10, '#101218'); P.ellipse(jx, top, 46, 8, soup ? '#ff8c70' : '#98a0b4'); P.ellipse(jx, top + 1, 43, 7, '#1c1a20');
      if (G.fill) {
        const burn = G.mark.filter((m) => !m).length * 0.18, c = mix(hex(col), [50, 26, 14], burn), r = 41 * G.fill; P.ellipse(jx, top + 1, r, 6.2 * G.fill, rgb(mix(c, [60, 20, 10], 0.3))); P.ellipse(jx, top, r - 2, 5 * G.fill, rgb(c)); P.ellipse(jx - 10, top - 2, r * 0.4, 1, rgb(mix(c, [255, 255, 240], 0.5)));
        for (let i = 0; i < 9; i++) { const a = i * 2.4 + (G.stir > 0 ? t * 7 : t * 0.5), rr = (0.3 + (i % 4) * 0.19) * r; const bx = jx + Math.cos(a) * rr, by = top + Math.sin(a) * rr * 0.13; if (recipe === 'gebakkenei' ? i === 0 : true) { if (recipe === 'gebakkenei') orb(P, jx, top - 1, 10, 4, ['#d87c10', '#f8a818', '#ffcc40', '#fff0a0']); else P.rect(bx, by, 4, 2, ['#f0f8d0', '#58a038', '#e84830'][i % 3]); } }
        if (Math.random() < dt * 12) this.fx.push({ x: jx - 30 + Math.random() * 60, y: top - 4, vx: (Math.random() - 0.5) * 6, vy: -16 - Math.random() * 12, g: 0, t: 1.3, c: 'rgba(255,255,255,0.6)', s: 3 + (Math.random() * 3 | 0) });
      }
      if (G.step === 1 || G.stir > 0) { const a = G.stir > 0 ? t * 7 : Math.sin(t) * 0.4, sx = jx + Math.cos(a) * 24, sy = top + Math.sin(a) * 4; for (let i = 0; i < 40; i++) { P.rect(sx + i * 0.45, sy - i, 4, 1, '#5a3018'); P.rect(sx + i * 0.45 + 1, sy - i, 2, 1, i % 7 ? '#d89c58' : '#c08444'); } }
      ings.forEach((im, i) => { const f = G.fly[i]; if (!f) { x.drawImage(im, 10 + (i % 2) * 23, 114 + (i >> 1) * 18); return; } f.t += dt * 1.8; if (f.t >= 1) return; const k = Math.max(0, f.t); x.drawImage(im, Math.round(10 + (i % 2) * 23 + (112 - (i % 2) * 23) * k), Math.round(114 + (i >> 1) * 18 + (top - 118) * k - Math.sin(k * Math.PI) * 52)); });
      if (G.drop) x.drawImage(dish, 214, Math.round(100 - 40 * (1 - G.drop) * (1 - G.drop)), 36, 36);
      // meter in een houten lijst
      const mx = 34, my = 60, mw = 196, X = (k) => mx + 3 + Math.round((mw - 6) * k); P.rect(mx - 3, my - 3, mw + 6, 22, '#4a1c10'); P.rect(mx - 2, my - 2, mw + 4, 20, '#e88c34'); P.rect(mx - 2, my - 2, mw + 4, 1, '#ffd090'); P.rect(mx, my, mw, 16, '#4a1c10');
      for (let i = X(0); i < X(1); i++) { const k = (i - mx - 3) / (mw - 6); let c = mix([88, 152, 224], [232, 72, 40], k); if (G.step < 3 && Math.abs(k - G.mid) < G.w) c = [92, 200, 64]; if (G.step < 3 && Math.abs(k - G.mid) < 0.045) c = [255, 224, 72]; P.rect(i, my + 2, 1, 12, c); P.rect(i, my + 2, 1, 3, mix(c, [255, 255, 255], 0.45)); P.rect(i, my + 12, 1, 2, mix(c, [40, 10, 30], 0.35)); }
      const m = X(G.hold > 0 || G.step > 2 ? G.at : pos()); P.poly([[m - 6, my - 8], [m + 7, my - 8], [m + 0.5, my + 3]], '#2a1410'); P.poly([[m - 4, my - 7], [m + 5, my - 7], [m + 0.5, my + 1]], '#ffffff'); P.rect(m - 1, my, 3, 17, '#2a1410'); P.rect(m, my, 1, 16, '#ffffff');
      for (let i = 0; i < 3; i++) { const v = G.mark[i]; orb(P, 116 + i * 16, 36, 6, 6, v === 2 ? ['#c07008', '#f8b820', '#ffe058', '#ffffff'] : v === 1 ? ['#1f6a28', '#38a038', '#78d850', '#e0ffc0'] : v === 0 ? ['#301818', '#5c3030', '#804444', '#b08080'] : ['#a89878', '#c8b898', '#dcd0b0', '#fff8e0']); }
      if (G.hold > 0 && G.word && !this.over) { x.font = '20px "Jersey 15"'; x.textAlign = 'center'; const y = 100 - (0.75 - G.hold) * 26; x.fillStyle = '#2a1410'; for (const [a, b] of [[2, 0], [-2, 0], [0, 2], [0, -2], [1, 2]]) x.fillText(G.word, 132 + a, y + b); x.fillStyle = ['#ff9880', '#c8ff98', '#ffe858'][G.mark[G.mark.length - 1]]; x.fillText(G.word, 132, y); }
    };
    return G;
  }

  // buitenspelletjes krijgen het weer van dit moment mee: kleur van het licht, regen en wegwaaiende blaadjes
  _weather(x, W1, dt) {
    const t = this.time, h = this.g.state.time / 60, c = lightAt(h).map((v, i) => Math.round((90 + v * 0.65) * (1 - W1.rain * [0.34, 0.26, 0.12][i]))); x.globalCompositeOperation = 'multiply'; x.fillStyle = `rgb(${c.map((v) => Math.min(255, v)).join()})`; x.fillRect(0, 0, W, H); x.globalCompositeOperation = 'source-over';
    if (W1.rain) for (let i = 0; i < 46; i++) { const near = i % 3 === 0, v = near ? 300 : 210, y = ((hash(i, 1, 5) * H + t * v) % (H + 20)) - 14, a = ((hash(i, 2, 5) * W - t * v * W1.lean) % (W + 20) + W + 20) % (W + 20) - 4; x.fillStyle = near ? 'rgba(236,246,255,0.75)' : 'rgba(176,206,240,0.55)'; for (let j = 0; j < (near ? 11 : 6); j += 2) x.fillRect(Math.round(a - j * W1.lean), Math.round(y + j), 1, 2); }
    if (W1.wind) for (let i = 0; i < 9; i++) { const a = ((hash(i, 3, 5) * W + t * (90 + 50 * hash(i, 4, 5))) % (W + 20)) - 10, y = (hash(i, 5, 5) * 120 + t * 14 + Math.sin(t * 3 + i) * 8) % H, f = Math.floor(t * 9 + i) % 2; x.fillStyle = ['#88b840', '#d8b848', '#d88840'][i % 3]; x.fillRect(Math.round(a), Math.round(y), f ? 4 : 2, f ? 2 : 4); }
  }
  // ---------- schoonvegen: veeg met je vinger het vuil weg ----------
  _wipe({ par, rain, clean, areas, tool, r, text, done, paint, front }) { // areas = [x, y, w, h, rond?]
    const G = { text, n: 0, par }, C = 4; let cells, dirt, total;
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
  _big(k, z) { const im = makeSprite(16, 16, TOOL_DRAW[k]), c = canvas(im.width * z, im.height * z), g = c.getContext('2d'); g.drawImage(im, 0, 0, c.width, c.height); return c; }

  ramen() {
    const bg = layer((p) => {
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const row = Math.floor(y / 8), off = (row % 2) * 10, m = y % 8 === 7 || (x + off) % 20 === 19, k = hash(Math.floor((x + off) / 20), row, 4); p.px(x, y, m ? '#d8bca0' : y % 8 === 0 ? '#d87860' : ['#b84c3c', '#c45844', '#a84034', '#cc6850'][Math.floor(k * 4)]); }
      p.rect(38, 8, 188, 150, '#2a1c18'); p.rect(40, 10, 184, 146, '#fffaf0'); p.rect(220, 10, 4, 146, '#ccc4b4'); p.rect(40, 152, 184, 4, '#ccc4b4'); p.rect(34, 154, 196, 10, '#2a1c18'); p.rect(35, 155, 194, 7, '#8890a0'); p.rect(35, 155, 194, 2, '#d0d8e4');
      p.rect(48, 18, 168, 130, '#18382e'); p.rect(50, 20, 164, 126, '#2c6450'); p.rect(50, 20, 164, 2, '#58987c');
      // binnen: behang, plank met plant, lamp en gordijnen
      const inside = (x, y, w, h) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const X = x + i, Y = y + j; p.px(X, Y, Y > 118 ? (Y === 119 ? '#f0c080' : '#a86838') : (X % 14 < 7 ? '#5a7494' : '#526a8a')); } };
      inside(56, 26, 152, 114); p.rect(96, 70, 72, 50, '#7c3c50'); p.rect(96, 70, 72, 3, '#b86478'); p.rect(92, 84, 8, 36, '#8c485c'); p.rect(164, 84, 8, 36, '#64304a'); p.rect(102, 92, 28, 16, '#f0c050'); p.rect(102, 92, 28, 3, '#ffe898'); p.rect(131, 26, 2, 16, '#241a20'); p.poly([[116, 56], [124, 42], [140, 42], [148, 56]], '#f8d070'); p.rect(118, 53, 28, 3, '#fff4b8');
      p.rect(184, 104, 14, 14, '#b85c38'); p.rect(184, 104, 14, 2, '#f09868'); for (const [a, b] of [[-10, -22], [-4, -30], [4, -32], [10, -24], [14, -14], [-14, -12]]) { p.line(191, 104, 191 + a, 104 + b, '#2c7038'); p.ellipse(191 + a, 104 + b, 4, 3, '#48a048'); p.px(190 + a, 103 + b, '#a8e078'); }
      for (const [x, s] of [[56, 1], [188, -1]]) for (let i = 0; i < 20; i++) p.rect(x + (s > 0 ? i : 19 - i), 26, 1, 114 - i * 1.5, i % 6 < 2 ? '#fff4e0' : i % 6 < 4 ? '#ecd8bc' : '#d0b494');
      // kat op de vensterbank
      p.ellipse(76, 128, 12, 9, '#e88838'); p.ellipse(72, 114, 7, 6, '#f09c4c'); p.poly([[66, 111], [67, 103], [72, 108]], '#e88838'); p.poly([[73, 108], [78, 103], [79, 111]], '#e88838'); p.rect(69, 113, 2, 2, '#204020'); p.rect(75, 113, 2, 2, '#204020'); p.rect(72, 116, 2, 1, '#c04848'); for (const y of [122, 126, 130]) p.rect(80, y, 7, 1, '#b85c1c'); p.line(87, 134, 98, 130, '#c86c28'); p.line(87, 133, 98, 129, '#f09c4c');
    });
    const front = layer((p, g) => { for (const [x, w] of [[104, 5], [155, 5]]) { p.rect(x, 22, w, 122, '#18382e'); p.rect(x + 1, 22, w - 2, 122, '#2c6450'); p.rect(x + 1, 22, 1, 122, '#58987c'); } p.rect(52, 62, 160, 6, '#18382e'); p.rect(52, 63, 160, 4, '#2c6450'); p.rect(52, 63, 160, 1, '#58987c'); g.globalAlpha = 0.2; for (const [x, w] of [[70, 9], [84, 4], [172, 10]]) p.poly([[x, 26], [x + w, 26], [x + w - 28, 140], [x - 28, 140]], '#ffffff'); });
    const sq = this._big('sponge', 2), rain = this.g.weather.raining;
    return this._wipe({ clean: () => bg, front, par: rain ? [11, 16] : [6, 10], rain, areas: [[56, 26, 152, 114]], tool: sq, r: 15, text: rain ? 'Regen! Veeg de nieuwe strepen ook weg.' : 'Veeg het raam schoon met je vinger!', done: 'Het raam glimt weer!', paint: (p, [ax, ay, aw, ah]) => {
      const r = rng(9 + Math.floor(Math.random() * 99)); p.ctx.globalAlpha = rain ? 0.5 : 0.72; for (let y = 0; y < ah; y++) for (let x = 0; x < aw; x++) { const k = hash((x + ax) >> 1, (y + ay) >> 1, 7); p.px(ax + x, ay + y, k > 0.6 ? '#a89870' : k > 0.25 ? '#988860' : '#b8a880'); }
      p.ctx.globalAlpha = 0.9; for (let i = 0; i < 16; i++) { const x = ax + 10 + r() * (aw - 24), y = ay + 8 + r() * (ah - 30), s = 3 + r() * 7; p.ellipse(x, y, s, s * 0.7, i % 3 ? '#7c6844' : '#645434'); p.rect(x - 1, y, 2, s * 2.2, '#7c6844'); } p.ctx.globalAlpha = 1;
      for (const [x, y] of [[ax + 24, ay + ah - 34], [ax + 96, ay + 58]]) { p.ellipse(x, y, 4, 4, '#d8ccb0'); p.rect(x - 1, y + 2, 2, 8, '#d8ccb0'); }
    } });
  }
  afwas() {
    const plate = (g, cx, cy, i) => { const p = new Pen(g), rim = ['#4878c0', '#d85848', '#58a048'][i]; p.ellipse(cx, cy + 5, 50, 48, 'rgba(20,60,90,0.45)'); p.ellipse(cx, cy, 50, 48, '#5a6478'); p.ellipse(cx, cy, 48, 46, '#ffffff'); p.ellipse(cx, cy, 44, 42, rim); p.ellipse(cx, cy, 41, 39, '#ffffff'); p.ellipse(cx + 1, cy + 1, 32, 30, '#c8d0e0'); p.ellipse(cx, cy, 31, 29, '#f4f6fc'); for (let a = 0; a < 6.28; a += 0.524) { const x = cx + Math.cos(a) * 36, y = cy + Math.sin(a) * 34.5; p.rect(x - 1, y, 3, 1, rim); p.rect(x, y - 1, 1, 3, rim); } p.ellipse(cx - 14, cy - 16, 8, 4, '#ffffff'); };
    const base = layer((p) => {
      for (let y = 0; y < 34; y++) for (let x = 0; x < W; x++) p.px(x, y, x % 16 === 15 || y % 16 === 15 ? '#c0b494' : hash(x >> 4, y >> 4, 6) > 0.8 ? '#a8d0c8' : '#f4ecd4'); for (let y = 34; y < H; y++) for (let x = 0; x < W; x++) p.px(x, y, (y - 34) % 15 === 0 ? '#74441f' : hash(x >> 4, y, 8) > 0.72 ? '#b47840' : '#c48a50');
      p.rect(38, 22, 188, 150, '#50586c'); p.rect(40, 24, 184, 146, '#c4ccdc'); p.rect(40, 24, 184, 2, '#ffffff'); p.rect(46, 30, 172, 134, '#707c94'); p.rect(48, 32, 168, 132, '#58b0dc'); for (let y = 32; y < 164; y++) for (let x = 48; x < 216; x++) { const k = hash(x >> 2, y >> 1, 3); if (k > 0.94) p.px(x, y, '#a8e4f8'); else if (k < 0.05) p.px(x, y, '#3c90c4'); }
      p.rect(124, 0, 16, 22, '#50586c'); p.rect(126, 0, 12, 20, '#a8b4c8'); p.rect(126, 0, 3, 20, '#ffffff'); p.rect(126, 20, 12, 5, '#8c96ac'); for (const [x, c] of [[104, '#e84838'], [152, '#4888e0']]) { p.ellipse(x + 4, 12, 7, 5, '#50586c'); p.ellipse(x + 4, 11, 6, 4, '#c4ccdc'); p.rect(x + 3, 10, 3, 3, c); }
      p.rect(8, 44, 18, 34, '#286838'); p.rect(9, 45, 16, 32, '#58b050'); p.rect(10, 45, 4, 32, '#98e080'); p.rect(12, 36, 10, 9, '#f4f0e0'); p.rect(12, 56, 10, 10, '#fff8d8'); p.ellipse(17, 60, 3, 3, '#f0c030');
    });
    const cv = canvas(W, H);
    const clean = (n, t) => { const g = cv.getContext('2d'), p = new Pen(g); g.drawImage(base, 0, 0); for (let i = 0; i < 26; i++) { const x = 54 + (i * 37) % 156, y = 36 + (i * 53) % 122 + Math.sin(t * 1.5 + i) * 1.5, s = 3 + (i % 4) * 1.6; orb(p, x, y, s, s, ['#90c8e8', '#d0ecfc', '#f4fcff', '#ffffff']); } for (let i = 0; i < n; i++) { p.ellipse(244, 142 - i * 9, 17, 6, '#5a6478'); p.ellipse(244, 141 - i * 9, 16, 5, '#ffffff'); p.ellipse(244, 141 - i * 9, 12, 3, ['#4878c0', '#d85848', '#58a048'][i]); } plate(g, 132, 96, n); return cv; };
    return this._wipe({ par: [9, 14], clean, areas: [0, 1, 2].map(() => [84, 50, 96, 92, true]), tool: this._big('sponge', 2), r: 13, text: 'Boen drie borden schoon!', done: 'De afwas is klaar!', paint: (p, [ax, ay, aw, ah], n) => {
      const cs = [['#c83c20', '#e86030', '#f8a050'], ['#6a4020', '#94602c', '#c08840'], ['#5c7c28', '#88a838', '#c0d868']][n], r = rng(31 + n * 7); for (let i = 0; i < 46; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * 0.84, x = ax + aw / 2 + Math.cos(a) * d * (aw / 2 - 5), y = ay + ah / 2 + Math.sin(a) * d * (ah / 2 - 5), s = 3 + r() * 6; p.ellipse(x, y, s, s * 0.8, cs[i % 3 ? 1 : 0]); p.ellipse(x - 1, y - 1, s * 0.5, s * 0.35, cs[2]); }
    } });
  }

  // ---------- peren vangen: schuif de mand heen en weer ----------
  peren() {
    const pear = drawIcon('peer'), bad = canvas(18, 18); { const g = bad.getContext('2d'); g.drawImage(pear, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(90,50,20,0.65)'; g.fillRect(0, 0, 18, 18); }
    const bg = layer((p, g) => {
      for (let y = 0; y < 128; y++) for (let x = 0; x < W; x++) p.px(x, y, mix([88, 176, 232], [214, 240, 248], Math.min(1, Math.floor(y / 8 + hash(x, y) * 0.8) / 15)));
      for (const [x, y, s] of [[34, 78, 12], [48, 74, 9], [218, 88, 13], [234, 84, 9]]) p.ellipse(x, y, s, s * 0.6, '#ffffff'); for (let x = 0; x < W; x++) { const h = 24 + Math.sin(x * 0.07) * 5 + Math.sin(x * 0.23) * 3; p.rect(x, 128 - h, 1, h, '#3c9058'); p.rect(x, 128 - h, 1, 2, '#68b868'); }
      for (let y = 128; y < H; y++) for (let x = 0; x < W; x++) { const k = hash(x, y, 4); p.px(x, y, k > 0.94 ? '#b0e868' : k < 0.05 ? '#48943c' : (y >> 3) % 2 ? '#68b044' : '#74bc4c'); } for (let x = 0; x < W; x += 17) { p.rect(x + 4, 104, 6, 26, '#5a3018'); p.rect(x + 5, 104, 4, 25, '#c8905c'); p.rect(x + 5, 104, 1, 25, '#f0c088'); } p.rect(0, 110, W, 4, '#a06838'); p.rect(0, 110, W, 1, '#e0a868');
      p.ellipse(134, 150, 70, 7, '#4c9038'); const bark = ['#4a2c1c', '#74482c', '#946440', '#b88858'];
      for (let y = 20; y < 154; y++) { const half = 9 + (y > 132 ? (y - 132) * 0.45 : 0) + (y < 60 ? (60 - y) * 0.12 : 0), mid = 132 + Math.sin(y * 0.04) * 3; for (let x = Math.round(mid - half); x <= mid + half; x++) { const k = (x - mid) / half, n = hash(x >> 1, y >> 3, 6) * 0.5; p.px(x, y, Math.abs(k) > 0.88 ? '#2c1a14' : bark[Math.max(0, Math.min(3, Math.floor((0.75 - k) * 1.7 + n)))]); } }
      const crown = makeSprite(W + 20, 72, (q) => leaves(q, [...clump(45, 24, 46, 26, 3, 14, 0.42), ...clump(140, 22, 60, 30, 5, 18, 0.4), ...clump(238, 24, 46, 27, 8, 14, 0.42)], RAMP.leaf, 7)); g.drawImage(crown, -11, -8);
      for (const [x, y] of [[22, 30], [50, 38], [92, 34], [158, 40], [186, 30], [214, 40], [242, 28], [122, 36]]) g.drawImage(pear, x - 9, y - 9);
      for (let i = 0; i < 26; i++) { const x = (i * 71) % W, y = 134 + (i * 29) % 38; p.rect(x, y, 3, 1, i % 3 ? '#ffffff' : '#f8d848'); p.rect(x + 1, y - 1, 1, 3, i % 3 ? '#ffffff' : '#f8d848'); }
    });
    const basket = (p, x, y) => { p.ellipse(x, y, 25, 6, '#3a2010'); p.ellipse(x, y, 23, 4, '#6a4020'); return () => { p.poly([[x - 25, y + 1], [x + 25, y + 1], [x + 19, y + 21], [x - 19, y + 21]], '#3a2010'); for (let j = 0; j < 18; j++) { const w = 23 - j * 0.32; for (let i = -Math.floor(w); i < w; i++) p.px(x + i, y + 2 + j, ((i + 40) >> 2) % 2 === (j >> 1) % 2 ? '#d89c54' : '#a86c30'); } p.rect(x - 25, y, 51, 3, '#e8b468'); p.rect(x - 25, y, 51, 1, '#ffe0a0'); }; };
    const w = this.g.weather, rain = w.raining, wind = w.wind > 0.5 ? w.wind : 0, N = wind ? 17 : 14; // wind schudt er meer peren uit, maar ze waaien weg; regen maakt de mand glad
    const G = { text: wind ? 'Harde wind: meer peren, maar ze zwaaien!' : rain ? 'Je mand is glad van de regen. Vang de rijpe peren!' : 'Vang de rijpe peren! Laat de bruine vallen.', got: 0, x: 132, fall: [], next: 0.5, made: 0, bounce: 0 };
    G.drag = (x) => { G.to = x; }; G.tap = (x) => { G.to = x; };
    G.draw = (x, dt) => {
      const t = this.time, P = new Pen(x); if (G.to != null) G.x += (Math.max(26, Math.min(W - 26, G.to)) - G.x) * Math.min(1, dt * (rain ? 7 : 16));
      x.drawImage(bg, 0, 0);
      if (!this.over) { G.next -= dt; if (G.next <= 0 && G.made < N) { G.made++; G.next = (0.72 - G.made * 0.018) * (1 - this.lvl * 0.08); G.fall.push({ x: 40 + Math.random() * 184, y: 38 + Math.random() * 12, vy: 0, wait: 0.45, bad: G.made > 2 && Math.random() < 0.24, r: Math.random() * 6 }); } }
      for (const f of G.fall) { if (f.wait > 0) { f.wait -= dt; f.sh = Math.round(Math.sin(t * 40) * 1.5); if (f.wait <= 0) this.puff(f.x, f.y, ['#58a838', '#90d050'], 4, 30, 60); } else { f.sh = 0; f.vy += 135 * (1 + this.lvl * 0.25) * dt; f.y += f.vy * dt; if (wind) f.x = Math.max(16, Math.min(W - 16, f.x + (14 + 30 * Math.sin(t * 1.7)) * wind * dt)); }
        if (!f.done && f.y > 138 && f.y < 152 && Math.abs(f.x - G.x) < 25) { f.done = true; f.gone = true; G.bounce = 0.15; if (f.bad) { G.got = Math.max(0, G.got - 1); this.sfx('bad'); this.puff(f.x, 140, ['#6a4020', '#4a2c18'], 8, 60, 90); } else { G.got++; this.sfx('pop'); this.puff(f.x, 138, ['#ffffff', '#fff090', '#e4e450'], 9, 70, 60); } }
        if (f.y > 164 && !f.gone) { f.gone = true; this.puff(f.x, 164, f.bad ? '#6a4020' : '#d8d848', 6, 46, 100); } }
      G.bounce = Math.max(0, G.bounce - dt); const by = 146 + (G.bounce > 0 ? 3 : 0), fr = basket(P, Math.round(G.x), by);
      for (let i = 0; i < Math.min(5, G.got); i++) x.drawImage(pear, Math.round(G.x) - 22 + i * 7, by - 11 + (i % 2) * 2); fr();
      for (const f of G.fall) if (!f.gone) x.drawImage(f.bad ? bad : pear, Math.round(f.x - 9 + f.sh), Math.round(f.y - 9)); G.fall = G.fall.filter((f) => !f.gone); this._weather(x, { rain: rain ? 1 : 0, wind, lean: 0.15 + w.wind * 0.4 }, dt);
      P.rect(6, 148, 48, 22, '#4a1c10'); P.rect(7, 149, 46, 20, '#e88c34'); P.rect(9, 151, 42, 16, '#fcd494'); x.drawImage(pear, 10, 150); x.font = '15px "Jersey 15"'; x.textAlign = 'left'; x.fillStyle = '#5a2410'; x.fillText(`${G.got}`, 32, 164);
      if (G.made >= N && !G.fall.length) end();
    };
    const end = () => { const s = G.got >= 9 ? 3 : G.got >= 6 ? 2 : G.got >= 4 ? 1 : 0; this.finish(Math.max(1, Math.ceil(G.got / 2)), G.got ? G.got === 1 ? 'Eén peer gevangen!' : `${G.got} peren gevangen!` : 'Er lag er nog één in het gras.', s, G.got); };
    G.quit = () => { if (G.made < 3) return false; end(); return true; };
    G.auto = () => { G.got = 8; G.made = N; G.fall = []; };
    return G;
  }
}
