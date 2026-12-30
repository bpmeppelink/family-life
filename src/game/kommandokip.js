// Kommando Kip op de speelautomaat in de studio, een spel in het spel: tekent alles en regelt de knoppen.
// Regels: kommandospel.js. Kaarten: kommandokaart.js. Eindbazen: kommandobazen.js. Geluid: kommandogeluid.js. Tekeningen: scripts/kommando/.
import { Spel, HB, STAP, WAPEN } from './kommandospel.js';
import { MISSIES } from './kommandokaart.js';
import DEEL, { VELLEN } from './kommandodelen.js';
import { KomGeluid } from './kommandogeluid.js';
import { schrijf, breed, letterKlaar } from './kommandoletters.js';
import { canvas } from './pix.js';
import { sterren, VALT, LAND, REGEN, perfectTekst } from './ster.js';
import { CROSS } from './ui.js';
const BRON = import.meta.glob('../images/kommando/*.webp', { eager: true, import: 'default' }), BOVEN = 40; // zoveel lucht staat er op de decors nog boven het beeld
export const KLAAR = 1; // zoveel missies zijn er af
const NAAM = { hans: 'Hans', sabina: 'Sabina', manny: 'Manny', anita: 'Anita', henk: 'Boer Henk', pastoor: 'Vader Wijwater', kwame: 'Kwame', wong: 'Meneer Wong', patricia: 'Patricia', robin: 'Robin', raadslid: 'Dommelstra' };
const klem = (v, a, b) => Math.max(a, Math.min(b, v)), R = (n) => Math.random() * n, S1 = () => Math.random() - 0.5, kies = (l) => l[Math.floor(Math.random() * l.length)];

export class KommandoKip {
  constructor(g) {
    this.g = g; const el = this.el = document.createElement('div'); el.id = 'fkom'; el.className = 'fl';
    el.innerHTML = `<style>#fkom{position:fixed;inset:0;z-index:16;display:none;background:#08060c;touch-action:none;user-select:none;-webkit-user-select:none}#fkom.show{display:block}#fkom canvas{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated}#fkom .x{position:absolute;right:calc(var(--u)*4 + env(safe-area-inset-right));top:calc(var(--u)*4);padding:0;width:calc(var(--u)*24);height:calc(var(--u)*24)}#fkom .klaar{position:absolute;left:0;right:0;bottom:calc(var(--u)*10);display:none;justify-content:center;gap:calc(var(--u)*8)}#fkom.uit .klaar{display:flex}</style><canvas></canvas><button class="wbtn x" aria-label="Stoppen"><span style="width:calc(var(--u)*14);display:block">${CROSS}</span></button><div class="klaar"><button class="wbtn go weer">Nog een keer</button><button class="wbtn menu">Menu</button></div>`;
    this.cv = el.querySelector('canvas'); this.x = this.cv.getContext('2d'); document.body.append(el);
    const op = (q, fn) => el.querySelector(q).addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); fn(); });
    op('.x', () => { g.klik('dicht'); if (this.S && !this.uitslag && !this.zeker) { this.zeker = 2.5; return; } this.dicht(); }); op('.weer', () => { g.klik('tik'); this.begin(this.nr); }); op('.menu', () => { g.klik('tik'); this.menu(); });
    this.duim = matchMedia('(pointer: coarse)').matches; this.vingers = new Map(); this.stok = null; this.toets = new Set(); this.springt = this.gooit = false;
    const punt = (e) => { const r = this.cv.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * this.W, ((e.clientY - r.top) / r.height) * this.H]; };
    el.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); if (e.pointerType === 'touch') this.duim = true; const [a, b] = punt(e); if (!this.S) { this.start1(); return; } if (this.uitslag) return; if (!this.duim) { this.toets.add(e.button === 2 ? 'KeyC' : 'KeyZ'); this.muis = true; return; } this.neer(e.pointerId, a, b); });
    el.addEventListener('contextmenu', (e) => e.preventDefault());
    window.addEventListener('pointermove', (e) => { if (this.open && this.vingers.has(e.pointerId)) this.schuif(e.pointerId, ...punt(e)); });
    for (const n of ['pointerup', 'pointercancel']) window.addEventListener(n, (e) => { if (this.muis) { this.muis = false; this.toets.delete('KeyZ'); this.toets.delete('KeyC'); } this.vingers.delete(e.pointerId); if (this.stok && this.stok.id === e.pointerId) this.stok = null; });
    for (const n of ['keydown', 'keyup']) window.addEventListener(n, (e) => {
      if (!this.open) return; e.stopImmediatePropagation(); const c = e.code, neer = n === 'keydown'; if (neer && c === 'Escape') { this.dicht(); return; } if (!/^(Arrow|Space|Enter|Shift|Key[ADWSZXCJKL])/.test(c)) return; e.preventDefault(); this.duim = false;
      if (neer && !e.repeat) { if (!this.S) { if (/Enter|Space|KeyZ|KeyJ/.test(c)) this.start1(); return; } if (this.uitslag) { if (c === 'Enter' && this.uitslag.t > 1) this.begin(this.nr); return; } if (/^(Space|KeyX|KeyK)$/.test(c)) this.springt = true; if (/^(KeyC|KeyL)$/.test(c)) this.gooit = true; } if (neer) this.toets.add(c); else this.toets.delete(c);
    }, true);
    window.addEventListener('blur', () => { this.toets.clear(); this.vingers.clear(); this.stok = null; }); window.addEventListener('resize', () => this.open && this.maat());
    document.addEventListener('visibilitychange', () => { if (this.open && this.G) { const c = this.G.c; document.hidden ? c.suspend() : c.resume(); } });
  }
  // ---------- openen en sluiten ----------
  async plaat(n) { const s = BRON[`../images/kommando/${n}.webp`]; if (!s) return null; const i = new Image(); i.src = s; await i.decode(); return i; }
  async laadBeeld() { // vellen met figuren, elk ook in een lichte versie voor als er iets geraakt wordt
    if (this.V) return; const V = await Promise.all(VELLEN.map((n) => this.plaat(n))); await letterKlaar(); this.licht = V.map((i) => { const c = canvas(i.width, i.height), x = c.getContext('2d'); x.drawImage(i, 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(255,190,90,0.72)'; x.fillRect(0, 0, i.width, i.height); return c; }); this.V = V;
  }
  async laadDecor(nr) { if (this.dnr === nr) return; const n = `m${nr + 1}-`, D = { voor: [] }; [D.lucht, D.ver, D.mid] = await Promise.all(['lucht', 'ver', 'mid'].map((k) => this.plaat(n + k))); for (let i = 0; BRON[`../images/kommando/${n}voor${i}.webp`]; i++) D.voor.push(this.plaat(`${n}voor${i}`)); D.voor = await Promise.all(D.voor); this.D = D; this.dnr = nr; }
  async start(cb) {
    if (this.open) return; this.open = true; this.cb = cb; this.laatste = null; this.g.hud.hideMsg(); this.g.hud._dlgOpen = true; this.g.input.enabled = false; await this.laadBeeld(); await this.laadDecor(0); if (!this.open) return;
    const s = this.g.sound; s.resume(); this.G = new KomGeluid(s.ctx, s.master, !this.g.music || this.g.music.on); this.G.laad(); this.el.classList.add('show'); this.maat(); this.menu();
    let l = performance.now(); const run = (nu) => { if (!this.open) return; this.raf = requestAnimationFrame(run); if (this.hand) return; const dt = Math.min(0.05, (nu - l) / 1000); l = nu; this.beeld(dt); }; this.raf = requestAnimationFrame(run);
  }
  dicht() { if (!this.open) return; this.open = false; cancelAnimationFrame(this.raf); this.el.classList.remove('show', 'uit'); if (this.G) this.G.stop(); this.G = null; this.S = null; this.vingers.clear(); this.stok = null; this.toets.clear(); this.g.hud._dlgOpen = false; this.g.input.enabled = true; this.cb(this.laatste); }
  maat() { // 224 hoog; op een hoog scherm zie je meer lucht
    const w = innerWidth, h = innerHeight, z = Math.min(h / HB, w / 392); this.W = Math.min(520, Math.round(w / z)); this.H = Math.round(h / z * (this.W / (w / z))); this.cv.width = this.W; this.cv.height = this.H; this.oy = this.H > HB ? Math.min(this.H - HB, Math.max(0, Math.round((this.H - HB) / 2))) : this.H - HB; if (this.S) this.S.W = this.W;
    const k = this.k = this.H / h, m = (css) => css * k, W = this.W, H = this.H; this.rand = { l: 0 }; this.knop = { vuur: { x: W - m(142), y: H - m(62), r: m(41) }, spring: { x: W - m(54), y: H - m(92), r: m(37) }, ei: { x: W - m(118), y: H - m(150), r: m(27) } };
  }
  menu() { this.S = null; this.uitslag = null; this.t = 0; this.schok = 0; this.el.classList.remove('uit'); this.muziek('menu'); }
  start1() { if (this.t < 0.4) return; this.geluid('begin', {}); this.begin(0); }
  begin(nr, zaad = (Math.random() * 1e9) | 0) {
    this.nr = nr; this.el.classList.remove('uit'); this.uitslag = null; this.t = 0; this.rest = 0; this.schok = 0; this.deel = []; this.tekst = []; this.vogels = []; this.flits = 0; this.traag = 0; this.kop = null; this.ga = 0; this.combo = { m: 1, t: 9 }; this.vingers.clear(); this.stok = null; this.springt = this.gooit = false; this.vel = 0; this.wapenlicht = 9; this.zeker = 0; this.stil = 0; this.getal = 0; this.rood = 0;
    this.S = new Spel((n, d) => this.uit(n, d), nr, { W: this.W, zaad, lvl: this.lvl }); this.muziek(this.S.M.stuk);
  }
  get lvl() { return this.g.score.medals('kip'); }
  geluid(n, d = {}) { if (this.G) this.G.fx(n, d, this.klok ? this.klok() : undefined); } muziek(k) { if (this.G) this.G.muziek(k, this.klok ? this.klok() : undefined); }
  // ---------- vingers: links een losse stok, rechts drie knoppen ----------
  neer(id, a, b) { if (a < this.W * 0.45) { this.stok = { id, x: a, y: b, a, b }; this.vingers.set(id, { k: 'stok' }); return; } const v = { k: '' }; this.vingers.set(id, v); this.druk(v, a, b, true); }
  druk(v, a, b, eerst) { let q = null, m = 1e9; for (const [n, r] of Object.entries(this.knop)) { const d = Math.hypot(a - r.x, b - r.y) - r.r; if (d < m) { m = d; q = n; } } if (m > (eerst ? 26 * this.k : 2 * this.k)) q = null; if (eerst && !q) q = 'vuur'; if (q === 'vuur') v.vuur = true; if (q && q !== v.nu) { if (q === 'spring') this.springt = true; if (q === 'ei') this.gooit = true; } v.nu = q; } // wie van vuur naar springen schuift, blijft schieten
  schuif(id, a, b) { const v = this.vingers.get(id); if (v.k === 'stok') { const s = this.stok; if (!s) return; s.a = a; s.b = b; const m = 46 * this.k, d = Math.hypot(a - s.x, b - s.y); if (d > m) { s.x = a - ((a - s.x) / d) * m; s.y = b - ((b - s.y) / d) * m; } } else this.druk(v, a, b, false); }
  invoer() {
    const t = this.toets, h = (...l) => l.some((c) => t.has(c)), i = { x: (h('ArrowRight', 'KeyD') ? 1 : 0) - (h('ArrowLeft', 'KeyA') ? 1 : 0), y: (h('ArrowDown', 'KeyS') ? 1 : 0) - (h('ArrowUp', 'KeyW') ? 1 : 0), vuur: h('KeyZ', 'KeyJ', 'ShiftLeft', 'ShiftRight'), spring: this.springt, gooi: this.gooit, houd: h('Space', 'KeyX', 'KeyK') };
    if (this.stok) { const m = 30 * this.k, a = (this.stok.a - this.stok.x) / m, b = (this.stok.b - this.stok.y) / m; if (Math.hypot(a, b) > 0.35) { const w = Math.atan2(b, a), o = Math.round(w / (Math.PI / 4)); i.x = [1, 1, 0, -1, -1, -1, 0, 1, 1][(o + 8) % 8]; i.y = Math.abs(w) < 0.5 || Math.abs(w) > Math.PI - 0.5 ? 0 : Math.sign(b); if (b > 0 && Math.abs(a) > Math.abs(b) * 0.9) i.y = 0; } }
    for (const v of this.vingers.values()) { if (v.vuur) i.vuur = true; if (v.nu === 'spring') i.houd = true; } this.springt = this.gooit = false; return i;
  }
  // ---------- wat er gebeurt ----------
  vonk(x, y, n, kl, v = 90, d = 0.35, g = 300, s = 2) { for (let i = 0; i < n; i++) { const h = R(6.28), q = v * (0.3 + R(0.7)); this.deel.push({ x, y, vx: Math.cos(h) * q, vy: Math.sin(h) * q - v * 0.3, g, t: 0, d: d * (0.6 + R(0.6)), kl: kies(kl), s: s > 1 && R(1) < 0.5 ? s : 1 }); } }
  beeldje(n, x, y, f = 14, q = {}) { let m = 0; while (DEEL[`e_${n}${m}`]) m++; this.deel.push({ x, y, vx: 0, vy: 0, g: 0, t: 0, d: m / f, bl: n, m, f, ...q }); }
  veer(x, y, n) { for (let i = 0; i < n; i++) this.deel.push({ x: x + S1() * 10, y: y + S1() * 12, vx: S1() * 130, vy: -30 - R(110), g: 0, t: R(0.3), d: 1.1 + R(0.9), veer: R(6), kl: kies(['#ffffff', '#f0ead8', '#d8ccb0']) }); }
  roep(s, x, y, st = 'goud', m = 15) { this.tekst.push({ s, x, y, t: 0, st, m }); }
  uit(n, d) {
    const S = this.S, p = S && S.p, G = (k = n) => this.geluid(k, d);
    switch (n) {
      case 'start': G(); return; case 'land': G(); if (p) this.beeldje('stof', p.x, p.y, 16); return; case 'spring': G(); this.beeldje('stof', p.x, p.y, 18); return;
      case 'schot': { G(); if (d.w !== 'H' && d.w !== 'P') this.deel.push({ x: d.x - d.k * 9, y: d.y, vx: -d.k * (30 + R(50)), vy: -110 - R(50), g: 520, t: 0, d: 0.9, huls: 1, stuit: 1 }); if (d.w === 'H') this.schok = Math.max(this.schok, 3); if (d.w === 'T') this.schok = Math.max(this.schok, 1); if (!this.vogels.length && S.cx > (this.vv || 0) + 700) { this.vv = S.cx; for (let i = 0; i < 9; i++) this.vogels.push({ x: S.cx + this.W * (0.55 + R(0.4)), y: 120 + R(50), vx: -20 - R(60), vy: -50 - R(40), t: -R(0.4), f: R(4) }); } return; }
      case 'raak': G(); this.vonk(d.x, d.y, d.s === 'baas' ? 3 : 4, d.s === 'tank' || d.s === 'nest' || d.s === 'baas' ? ['#ffffff', '#ffe878', '#ff9830'] : ['#fff8d0', '#ff9860', '#d04028'], 100, 0.22, 200, 1); return;
      case 'ketst': G(); this.vonk(d.x, d.y, 4, ['#ffffff', '#fff0a0', '#c8d8f0'], 120, 0.18, 0, 1); return; case 'pik': G(); this.vonk(d.x, d.y, 8, ['#ffffff', '#ffe878'], 90, 0.2, 0, 1); return;
      case 'schildstuk': G(); this.vonk(d.x, d.y, 14, ['#b07838', '#7c4c20', '#e0b068', '#584030'], 150, 0.7, 500, 3); return;
      case 'weg': G(); if (d.s === 'kraai') this.veer(d.x, d.y, 6); else if (d.hoe === 'knal') this.schok = Math.max(this.schok, 3); return;
      case 'knal': { G(); const z = { klein: 2, groot: 5, reus: 9 }[d.soort]; this.schok = Math.max(this.schok, z); if (d.soort !== 'klein') { this.vonk(d.x, d.y, z * 3, ['#fff8c0', '#ffc040', '#ff7020', '#903018'], 190, 0.6, 420, 2); for (let i = 0; i < z; i++) this.rook(d.x + S1() * 26, d.y - R(16)); } if (d.soort === 'reus') this.flits = Math.max(this.flits, 0.5); return; }
      case 'punten': this.roep(d.n, d.x, d.y, d.m > 2 ? 'rood' : d.m > 1 ? 'goud' : 'wit', d.n >= 1000 ? 30 : 15); if (d.m !== this.combo.m) { if (d.m > this.combo.m) this.geluid('combo', { m: d.m }); this.combo = { m: d.m, t: 0 }; } return;
      case 'slot': G(); return; case 'verder': this.ga = 3.2; G(); return;
      case 'baas': this.kop = { s: d.naam, t: 0, baas: 1 }; this.muziek('baas'); G(); this.schok = 8; return; case 'gil': case 'piep': case 'laad': case 'kras': case 'piepje': case 'stuit': case 'vgooi': case 'raket': case 'stoot': case 'leeg': case 'op': case 'tik': case 'gooi': case 'wagenspring': case 'instap': case 'vschot': G(); return;
      case 'baasdood': G(); this.muziek(''); this.traag = 1.1; this.flits = 1; this.schok = 12; return; case 'baasweg': G(); this.flits = 1; this.schok = 14; for (let i = 0; i < 40; i++) this.deel.push({ x: d.x + S1() * 180, y: d.y - R(110), vx: S1() * 340, vy: -120 - R(260), g: 520, t: 0, d: 1.6 + R(0.8), kl: kies(['#c88828', '#804818', '#586078', '#303444', '#c03020']), s: 3 + Math.floor(R(4)), stuit: 1 }); return;
      case 'breek': G(); this.schok = 12; this.flits = 0.7; this.roep('PANTSER KAPOT!', d.x - 40, d.y - 60, 'rood', 30); for (let i = 0; i < 26; i++) this.deel.push({ x: d.x + S1() * 130, y: d.y + S1() * 60, vx: -60 + S1() * 300, vy: -80 - R(230), g: 560, t: 0, d: 1.7, kl: kies(['#c03828', '#7c1c18', '#e87840', '#586078']), s: 3 + Math.floor(R(4)), stuit: 1 }); return;
      case 'gil2': G(); this.roep('!', S.baas.x - 60, S.baas.y - 128, 'rood', 45); return; case 'kanon': case 'mortier': G(); this.schok = Math.max(this.schok, 3); for (let i = 0; i < 4; i++) this.rook(d.x, d.y, -20); return; case 'baal': case 'hooi': G(); this.vonk(d.x, d.y, 12, ['#fce080', '#e4b440', '#bc8424', '#fff0a0'], 90, 0.7, 260, 2); return;
      case 'bonk': G(); this.schok = Math.max(this.schok, 7); this.beeldje('stof', d.x - 20, d.y, 12); this.beeldje('stof', d.x + 12, d.y, 12); return; case 'wagenraak': G(); this.schok = 5; this.vonk(d.x, d.y, 10, ['#ffffff', '#ffe878', '#ff9830'], 130, 0.3, 200, 2); return; case 'wagenstuk': G(); return;
      case 'vrij': G(); this.roep(`${NAAM[d.wie]} is vrij!`, d.x, d.y - 48, 'groen', 15); return; case 'leven': this.geluid('leven'); this.roep('Extra leven!', d.x, d.y - 24, 'rood', 30); return;
      case 'wapen': G(); this.wapenlicht = 0; this.roep(d.w === 'E' ? '+10 granaten' : `${d.naam}!`, d.x, d.y - 40, 'goud', 30); this.vonk(d.x, d.y - 8, 14, ['#ffffff', '#ffe878', '#78d8ff'], 110, 0.5, 60, 2); return; case 'lekker': G(); this.vonk(d.x, d.y, 7, ['#ffffff', '#ffe878'], 60, 0.35, 0, 1); return;
      case 'veren': this.veer(d.x, d.y, d.n); return; case 'stof': this.vonk(d.x, d.y, 4, ['#e8d8a8', '#b89860', '#806038'], 60, 0.3, 200, 1); return; case 'rook': this.rook(d.x, d.y, -26); return;
      case 'dood': G(); this.veer(p.x, p.y - 20, 22); this.schok = 6; this.rood = 0.5; this.traag = 0.35; this.combo = { m: 1, t: 9 }; return; case 'terug': G(); return; case 'paraweg': this.deel.push({ x: d.x, y: d.y - 34, vx: 24, vy: -26, g: 0, t: 0, d: 1.4, para: 1 }); return;
      case 'gewonnen': this.kop = { s: 'Missie volbracht!', t: 0 }; this.muziek('winst'); G(); return; case 'einde': if (!d.win) this.einde(false); return;
    }
  }
  rook(x, y, vy = -16) { this.deel.push({ x, y, vx: S1() * 14, vy: vy - R(12), g: -8, t: -R(0.1), d: 0.8 + R(0.6), rook: 3 + R(5) }); }
  einde(win) {
    const S = this.S, q = this.g.score, u = win ? S.uitslag() : { score: S.score, st: 0, vrij: S.vrij, totaal: S.totaal, perfect: false, tijdbonus: 0 }, w = q.look('kip', u.st, u.score); if (win || u.score) q.award('kip', u.st, u.score, false, u.perfect); this.g.saver.soon(); this.laatste = { win, score: Math.max(u.score, this.laatste ? this.laatste.score : 0), st: Math.max(u.st, this.laatste ? this.laatste.st : 0) };
    this.uitslag = { t: 0, win, ...u, record: w.record, munten: w.coins, klonk: 0 }; if (!win) { this.muziek(''); this.geluid('verloren', {}); } this.vingers.clear(); this.stok = null; this.toets.clear(); this.el.classList.add('uit');
  }
  // ---------- een beeldje ----------
  beeld(dt) {
    const x = this.x; this.t += dt; x.setTransform(1, 0, 0, 1, 0, 0); x.imageSmoothingEnabled = false; x.globalAlpha = 1; if (!this.S) { this.tekenMenu(x, dt); return; }
    const S = this.S; let stap = dt; if (this.traag > 0) { this.traag -= dt; stap = dt * 0.35; } this.rest += Math.min(stap, 0.05); while (this.rest >= STAP - 1e-6) { this.rest -= STAP; S.stap(this.uitslag ? { x: 0, y: 0 } : this.invoer()); } this.zeker = Math.max(0, this.zeker - dt);
    if (S.einde && S.einde.win && !this.uitslag && (S.einde.w = (S.einde.w || 0) + dt) > 3.4) this.einde(true); this.stil += dt;
    this.schok = Math.max(0, this.schok - dt * 14); this.flits = Math.max(0, this.flits - dt * 2.4); this.rood = Math.max(0, this.rood - dt); const sx = Math.round(Math.sin(this.t * 71) * this.schok * 0.5), sy = Math.round(Math.cos(this.t * 83) * this.schok * 0.5), cx = Math.round(S.cx);
    this.decor(x, cx, sx, sy); x.setTransform(1, 0, 0, 1, sx - cx, this.oy + sy); this.wereld(x, stap); x.setTransform(1, 0, 0, 1, 0, 0);
    if (this.flits > 0) { x.globalAlpha = Math.min(0.75, this.flits); x.fillStyle = '#fff4d0'; x.fillRect(0, 0, this.W, this.H); x.globalAlpha = 1; } if (this.rood > 0) { x.globalAlpha = this.rood * 0.5; x.fillStyle = '#d01818'; x.fillRect(0, 0, this.W, this.H); x.globalAlpha = 1; }
    this.meters(x, dt); if (this.uitslag) this.eindscherm(x, dt); else if (this.duim && this.S.t > 1) this.knoppen(x);
  }
  decor(x, cx, sx, sy) {
    const D = this.D, W = this.W, y = this.oy - BOVEN + sy, tegel = (i, k) => { let a = -Math.floor((cx * k) % i.width) + sx; if (a > 0) a -= i.width; for (; a < W; a += i.width) x.drawImage(i, a, y); };
    if (y > 0) { x.fillStyle = this.D.kl ||= (() => { const c = canvas(1, 1), q = c.getContext('2d', { willReadFrequently: true }); q.drawImage(D.lucht, 0, 0, 1, 1, 0, 0, 1, 1); const [r, g, b] = q.getImageData(0, 0, 1, 1).data; return `rgb(${r},${g},${b})`; })(); x.fillRect(0, 0, W, y + 4); } x.drawImage(D.lucht, Math.round(-(cx / (this.S ? this.S.M.lang : 3500)) * (D.lucht.width - W)), y); tegel(D.ver, 0.2); tegel(D.mid, 0.5);
    for (const [i, p] of D.voor.entries()) { const a = i * 1024 - cx + sx; if (a < W && a > -1024) x.drawImage(p, a, y); } const o = y + 264; if (o < this.H) { x.fillStyle = '#1c120c'; x.fillRect(0, o, W, this.H - o); }
  }
  b(x, n, px, py, om = false, licht = false, h = 0, z = 1) { // een beeldje; om = naar links
    const q = DEEL[n]; if (!q) return; const [v, a, b, w, ho, ax, ay] = q, bl = licht ? this.licht[v] : this.V[v]; px = Math.round(px); py = Math.round(py); if (!om && !h && z === 1) { x.drawImage(bl, a, b, w, ho, px - ax, py - ay, w, ho); return; }
    x.save(); x.translate(px, py); if (om) x.scale(-1, 1); if (h) x.rotate(h); if (z !== 1) x.scale(z, z); x.drawImage(bl, a, b, w, ho, -ax, -ay, w, ho); x.restore();
  }
  schaduw(x, px, w) { const y = Math.round(this.S.grond(px)); x.fillStyle = 'rgba(20,10,20,0.28)'; x.fillRect(Math.round(px - w), y - 1, w * 2, 2); x.fillRect(Math.round(px - w + 3), y - 2, w * 2 - 6, 4); }
  wereld(x, dt) {
    const S = this.S, t = S.t, p = S.p;
    for (const v of this.vogels) { v.t += dt; if (v.t < 0) continue; v.x += v.vx * dt; v.y += v.vy * dt; v.f += dt * 14; const a = Math.round(v.x), b = Math.round(v.y), f = Math.floor(v.f) % 3 - 1; x.fillStyle = '#ffffff'; x.fillRect(a - 1, b, 3, 1); x.fillRect(a - 3, b - f, 2, 1); x.fillRect(a + 2, b - f, 2, 1); x.fillStyle = '#c8d0e0'; x.fillRect(a - 5, b - f * 2, 2, 1); x.fillRect(a + 4, b - f * 2, 2, 1); } this.vogels = this.vogels.filter((v) => v.y > -60);
    for (const g of S.gev) { if (g.st !== 'vast') this.schaduw(x, g.x, 7); const n = `d_${g.wie}_`; this.b(x, g.st === 'vast' ? n + 'vast' + (Math.floor(t * 3) % 2) : g.st === 'vrij' ? n + 'vrij' + (Math.floor(g.t * 8) % 2) : g.st === 'groet' ? n + 'groet' : n + 'ren' + (Math.floor(g.t * 12) % 6), g.x, g.y, g.st === 'ren'); if (g.st === 'vast' && Math.floor(t * 2.5) % 3) schrijf(x, 'Help!', g.x, g.y - 42, 15, 'wit', 0.5); }
    for (const w of S.wag) { this.schaduw(x, w.x, 30); this.wagen(x, w, p); }
    const B = S.baas; if (B && !B.uit) this.baas(x, B);
    for (const v of S.V) this.vijand(x, v, t);
    for (const i of S.items) if (i.t < 11 || Math.floor(i.t * 10) % 2) { const y = i.y - (i.vy === 0 ? Math.abs(Math.sin(i.t * 4)) * 3 : 0); this.b(x, i.s === 'kist' ? 'e_kist' + i.w : 'e_' + i.s, i.x, y, false, i.s === 'kist' && Math.floor(i.t * 6) % 4 === 0); }
    if (!p.wagen) this.henny(x, p);
    this.schoten(x); if (S.M.sfeer === 'sneeuw') this.sneeuw(x); for (const k of S.knal) { let n = Math.floor(k.t * (k.s === 'reus' ? 19 : 22)); this.b(x, `e_${k.s}${n}`, k.x, k.y); }
    this.deel = this.deel.filter((q) => (q.t += dt) < q.d); for (const q of this.deel) this.korrel(x, q, dt);
    this.tekst = this.tekst.filter((q) => (q.t += dt) < (q.m > 15 ? 1.4 : 0.8)); for (const q of this.tekst) { const u = Math.min(1, q.t / 0.12), w = breed(q.s, q.m) / 2 + 4; if (q.t > (q.m > 15 ? 1.1 : 0.6) && Math.floor(q.t * 24) % 2) continue; schrijf(x, q.s, klem(q.x, S.cx + w, S.cx + this.W - w), Math.max(30, q.y) - 16 * (1 - (1 - u) ** 2) - q.t * 9, q.m, q.st, 0.5); }
  }
  sneeuw(x) { // vlokken in drie lagen, elk met een eigen snelheid
    const t = this.t, cx = this.S ? Math.round(this.S.cx) : 0, W = this.W, y0 = -this.oy; for (let i = 0; i < 90; i++) { const l = 1 + (i % 3), v = 16 + l * 13, a = (((i * 97.3 - cx * (0.25 + l * 0.3) - t * (9 + l * 9) + Math.sin(t * 1.3 + i) * 7) % W) + W) % W, b = y0 + ((i * 61.7 + t * v) % this.H); x.fillStyle = l === 3 ? '#ffffff' : l === 2 ? '#dcecf8' : '#a8c0e0'; const s = l === 3 && i % 2 ? 2 : 1; x.fillRect(cx + Math.round(a), Math.round(b), s, s); }
  }
  korrel(x, q, dt) {
    if (q.t < 0) return; q.vy += (q.g || 0) * dt; q.x += q.vx * dt; q.y += q.vy * dt; if (q.stuit) { const g = this.S.grond(q.x); if (q.y > g && q.vy > 0) { q.y = g; q.vy *= -0.4; q.vx *= 0.6; if (q.huls && !q.klonk) { q.klonk = 1; if (R(1) < 0.4) this.geluid('huls', {}); } } } const a = Math.round(q.x), b = Math.round(q.y), k = q.t / q.d;
    if (q.bl) { this.b(x, `e_${q.bl}${Math.min(q.m - 1, Math.floor(q.t * q.f))}`, a, b); return; } if (q.huls) { this.b(x, 'e_hulsje', a, b, false, false, q.t * 18); return; } if (q.para) { x.globalAlpha = 1 - k; this.b(x, 'e_val', a, b); x.globalAlpha = 1; return; }
    if (q.veer !== undefined) { q.vx *= 1 - 2.2 * dt; q.vy += (26 - q.vy) * Math.min(1, 2.6 * dt); const s = Math.sin(q.t * 7 + q.veer); x.globalAlpha = k > 0.75 ? 0.5 : 1; x.fillStyle = q.kl; x.fillRect(Math.round(a + s * 5), b, s > 0.3 ? 3 : 2, s > 0.3 ? 1 : 2); x.globalAlpha = 1; return; }
    if (q.rook) { const r = q.rook * (0.6 + k * 0.9); x.globalAlpha = 0.42 * (1 - k); x.fillStyle = k < 0.3 ? '#685c60' : '#8c8488'; const s = Math.round(r); x.fillRect(a - s, b - Math.round(s * 0.6), s * 2, Math.round(s * 1.2)); x.fillRect(a - Math.round(s * 0.6), b - s, Math.round(s * 1.2), s * 2); x.globalAlpha = 1; return; } x.fillStyle = q.kl; const s = k > 0.65 ? Math.max(1, q.s - 1) : q.s; x.fillRect(a, b, s, s);
  }
  henny(x, p) {
    const t = this.S.t, om = p.kijk < 0; if (p.y > -30) this.schaduw(x, p.x, 8); if (p.dood) { const k = Math.min(4, Math.floor(p.dood * 7)); if (p.dood < 1.2 || Math.floor(p.dood * 16) % 2) this.b(x, 'h_dood' + (p.ligt ? 4 : Math.min(3, k)), p.x, p.y, om); return; } if (p.juich !== undefined) { this.b(x, 'h_juich' + (Math.floor(p.juich * 4) % 2), p.x, p.y, om); return; }
    if (p.val) this.b(x, 'e_val', p.x, p.y - 24); if (p.veilig > 0 && !p.val && Math.floor(t * 18) % 2) return; const ren = Math.abs(p.vx) > 12, bn = p.buk ? 'b_buk' : p.val || (!p.grond && p.vy >= 0) ? 'b_val' : !p.grond ? 'b_spring' : ren ? 'b_ren' + (Math.floor(p.loop * 8) % 8) : 'b_sta', adem = p.grond && !ren && !p.buk && Math.floor(t * 2.4) % 2 ? 1 : 0, ty = p.y + (p.buk ? 5 : ren && p.grond && Math.floor(p.loop * 8) % 4 === 2 ? -1 : adem);
    this.b(x, 'h_' + bn, p.x, p.y, om); const w = p.wapen === 'K' ? 'p' : 'm', f = p.schoot < 0.04 ? 1 : p.schoot < 0.09 ? 2 : 0; let r = `r_${w}${p.mik}${f}`; if (p.pikt < 0.2) r = 'r_pik' + (p.pikt < 0.06 ? 0 : 1); else if (p.gooit < 0.27) r = 'r_gooi' + Math.min(2, Math.floor(p.gooit * 11)); this.b(x, 'h_' + r, p.x, ty, om);
    if (p.schoot < 0.05 && p.pikt > 0.2 && p.wapen !== 'H' && p.wapen !== 'P') { const [a, b, h] = this.S.loopmond(p); this.b(x, 'e_vlam' + Math.floor(R(3)), a, b, om, false, h); }
  }
  wagen(x, w, p) {
    const h = Math.round(w.kan / 15) * 15, q = p.wagen === w, tr = w.terug, a = (-w.kan * Math.PI) / 180, l = w.pijn > 0.5, f = ((Math.floor(w.rol * 6) % 4) + 4) % 4, y = w.y + (q && Math.floor(w.t * 12) % 2 ? -1 : 0); this.b(x, 'w_trek' + f, w.x, y, false, l); this.b(x, 'w_kan' + h, w.x - 9 - Math.cos(a) * tr, y - 37 - Math.sin(a) * tr, false, l); if (q && p.schoot < 0.05) this.b(x, 'e_vlam' + Math.floor(R(3)), w.x - 9 + Math.cos(a) * 25, y - 37 + Math.sin(a) * 25, false, false, a);
    if (!q && Math.floor(this.t * 3) % 2) { schrijf(x, 'Stap in!', w.x, w.y - 56, 15, 'groen', 0.5); x.fillStyle = '#98f048'; for (let i = 0; i < 5; i++) x.fillRect(Math.round(w.x) - 4 + i, Math.round(w.y) - 53 + i, 9 - i * 2, 1); } if (q && w.hp <= 2 && R(1) < 0.15) this.rook(w.x, w.y - 30, -24);
  }
  vijand(x, v, t) {
    const om = v.dir < 0, l = v.pijn > 0; if (!v.dood && v.s !== 'kraai') this.schaduw(x, v.x, v.s === 'tank' ? 30 : 7); const z = (n) => this.b(x, n, v.x, v.y, om, l), loop = Math.floor(v.f * 8) % 8; if (v.dood && v.ligt && v.dood - v.ligt > 0.45 && Math.floor(v.dood * 22) % 2) return;
    if (v.s === 'vat') { z('e_vat'); return; } if (v.s === 'mijn') { this.b(x, 'e_mijn', v.x, v.y, false, v.st === 'piep' && Math.floor(t * 20) % 2); return; }
    if (v.s === 'kraai') { z(v.dood ? 'w_kraaidood' : 'w_kraai' + (Math.floor(v.f) % 8)); return; } if (v.s === 'rat') { if (v.dood) this.b(x, 'w_ratdood', v.x, v.y, om); else z(v.st === 'sprong' ? 'w_ratsprong' : 'w_rat' + loop); return; }
    if (v.s === 'nest') { const k = klem(Math.round(v.hoek / 25), 0, 2); z((v.knal > 0 ? 'w_nests' : 'w_nest') + k); return; }
    if (v.s === 'tank') { const tr = (v.terug || 0) * 4; z('w_tank' + (Math.floor(v.f * 4) % 4)); if (v.st === 'mik' && !v.vuurde && Math.floor(v.t * 14) % 2) this.vonk(v.x + v.dir * 24, v.y - 28, 1, ['#ffffff', '#ffe878'], 20, 0.15, 0, 1); if (tr > 3) this.b(x, 'e_vlam1', v.x + v.dir * (v.recht ? 34 : 26), v.y - (v.recht ? 16 : 32), om, false, v.recht ? 0 : -0.8); return; }
    if (v.dood) { const knal = v.hoe === 'knal' || v.hoe === 'plet'; this.b(x, knal && !v.ligt ? 'v_draai' + (Math.floor(v.dood * 14) % 3) : 'v_dood' + (v.ligt ? 3 : Math.min(2, Math.floor(v.dood * 9))), v.x, v.y, v.vx > 0 ? true : v.vx < 0 ? false : om, v.dood < 0.08); return; }
    if (v.s === 'para') { this.b(x, 'e_val', v.x, v.y - 24); z('v_para'); return; } if (v.s === 'schild') { z(v.st === 'stoot' && v.t > 0.3 ? 'v_schildstoot' : 'v_schild' + (v.st === 'stoot' ? 0 : loop)); return; }
    const baz = v.s === 'baz', mik = v.st === 'mik'; if (v.st === 'schrik' || v.st === 'vlucht') { z('v_vlucht' + (v.st === 'schrik' ? Math.floor(v.t * 14) % 2 * 4 : loop)); return; } if (v.st === 'lach') { z('v_lach' + (Math.floor(t * 8 + v.k * 4) % 4)); return; }
    if (baz) { z(mik ? (v.vuurde ? 'v_buisleeg' : v.hoog || (this.S.p.y < v.y - 34) ? 'v_buisop' : 'v_buis0') : 'v_buis' + (v.st === 'loop' ? Math.floor(v.f * 4) % 4 : 0)); if (mik && !v.vuurde && Math.floor(v.t * 12) % 2) { x.fillStyle = '#ff3020'; x.fillRect(Math.round(v.x + v.dir * 18), Math.round(v.y - 25), 3, 3); } return; }
    if (mik) { const vuurt = v.vuurde && v.t < 0.62; z(v.hoog || (this.S.p.y < v.y - 34 && Math.abs(this.S.p.x - v.x) < 150) ? 'v_mikomhoog' : vuurt ? 'v_schiet' : 'v_mik'); return; } if (v.st === 'buk') { z(v.vuurde && v.t < 0.62 ? 'v_bukschiet' : 'v_buk'); return; } if (v.st === 'gooi') { z('v_gooi' + Math.min(2, Math.floor(v.t * 5))); return; }
    z(v.st === 'loop' ? 'v_ren' + loop : 'v_sta' + (Math.floor(t * 5 + v.k * 4) % 4));
  }
  baas(x, B) {
    const S = this.S; if (S.M.baas === 'beer') { const beef = B.dood ? S1() * 4 : B.st === 'rit' && B.t < 1 ? S1() * 3 : 0, bek = B.dood ? 2 : B.bek || 0; this.schaduw(x, B.x, 118); this.b(x, `b_beer${B.fase === 2 ? 'k' : ''}${bek}_${((Math.floor(B.rol * 5) % 4) + 4) % 4}`, B.x + beef, B.y + (Math.floor(B.tt * 14) % 2 ? 0 : -1), true, B.pijn > 0 || (B.st === 'rit' && B.t < 1 && Math.floor(B.t * 12) % 2 === 0));
      if (B.st === 'rit' && B.t > 1 && !B.n && !B.dood) this.vonk(B.x - 130, B.y - 3, 2, ['#ffffff', '#d0e4f4', '#a8c0e0'], 130, 0.4, 200, 2); if (B.st === 'rit' && B.t < 1) { for (let i = 0; i < 2; i++) this.deel.push({ x: B.x - 150, y: B.y - 78 + S1() * 10, vx: -80 - R(90), vy: S1() * 40, g: 0, t: 0, d: 0.5, rook: 3 + R(4) }); } if (R(1) < 0.2 && B.st !== 'op') this.rook(B.x + 90, B.y - 126, -34); }
  }
  schoten(x) {
    const S = this.S, t = S.t; for (const q of S.gr) {
      if (q.kruis) { const g = Math.round(S.grond(q.x)); if (Math.floor(t * 12) % 2) { x.fillStyle = '#ff2818'; for (let i = -6; i <= 6; i++) { x.fillRect(Math.round(q.x) + i, g - 5 + Math.round(i * 0.5), 2, 2); x.fillRect(Math.round(q.x) + i, g - 5 - Math.round(i * 0.5), 2, 2); } x.fillStyle = 'rgba(255,60,30,0.35)'; x.fillRect(Math.round(q.x) - 1, g - 90, 2, 84); } if (q.wacht > 0) continue; }
      const f = Math.floor(q.t * 14) % 8; if (q.s === 'baal') this.b(x, 'e_baal' + (((Math.floor((q.f || 0) * 1.3) % 8) + 8) % 8), q.x, q.y); else if (q.s === 'ei') this.b(x, 'e_gran' + f, q.x, q.y); else if (q.s === 'gran') this.b(x, 'e_gran' + f, q.x, q.y); else this.b(x, 'e_bom', q.x, q.y, false, false, q.s === 'bom' ? Math.atan2(q.vy, q.vx) - Math.PI / 2 : 0); if (q.s === 'bom' && R(1) < 0.5) this.rook(q.x, q.y, 0);
    }
    for (const q of S.kg) { const h = q.van ? q.a : q.a, om = !q.van && q.k < 0; if (q.s === 'hagel') this.b(x, 'e_hagel' + Math.min(5, Math.floor(q.t * 20)), q.x, q.y, om, false, h); else if (q.s === 'peper') this.b(x, 'e_peper' + Math.min(7, Math.floor(q.t * 16)), q.x, q.y); else if (q.s === 'vkogel') this.b(x, 'e_vkogel' + (Math.floor(t * 16) % 4), q.x, q.y); else if (q.s === 'raket') { this.b(x, 'e_raket' + (Math.floor(t * 20) % 2), q.x, q.y, false, false, h); if (R(1) < 0.5) this.rook(q.x - Math.cos(h) * 16, q.y - Math.sin(h) * 16, 0); } else if (q.s === 'granaat') this.b(x, 'e_bom', q.x, q.y, false, false, h - Math.PI / 2); else if (q.s === 'pijl') { this.b(x, 'e_pijl' + (Math.floor(t * 20) % 2), q.x, q.y, om, false, h); if (R(1) < 0.4) this.rook(q.x, q.y, 0); } else this.b(x, 'e_' + q.s, q.x, q.y, om, false, h); }
  }
  // ---------- meters ----------
  hoofd(x, px, py) { x.save(); x.beginPath(); x.rect(px, py, 16, 17); x.clip(); this.b(x, 'h_r_pv0', px + 5, py + 44); x.restore(); }
  meters(x, dt) {
    const S = this.S, p = S.p, W = this.W, H = this.H, w = p.wagen; this.wapenlicht += dt; this.combo.t += dt; this.getal += (S.score - this.getal) * Math.min(1, dt * 10); if (S.score - this.getal < 8) this.getal = S.score;
    for (let i = 0; i < Math.min(5, S.levens); i++) this.hoofd(x, 7 + i * 17, 4); schrijf(x, String(Math.round(this.getal)).padStart(7, '0'), 8, 36, 15, 'goud');
    const kl = Math.max(0, Math.ceil(S.klok)); schrijf(x, kl, W / 2, 24, 30, kl < 20 && Math.floor(this.t * 4) % 2 ? 'rood' : 'goud', 0.5);
    // wapen en eieren
    const bx = Math.round(W * 0.23), licht = this.wapenlicht < 1 && Math.floor(this.wapenlicht * 12) % 2; x.fillStyle = 'rgba(28,12,20,0.62)'; x.fillRect(bx, 4, 96, 21); x.fillStyle = licht ? '#ffe878' : '#c88828'; x.fillRect(bx, 4, 96, 1); x.fillRect(bx, 24, 96, 1); x.fillRect(bx, 4, 1, 21); x.fillRect(bx + 95, 4, 1, 21);
    if (w) { schrijf(x, 'Tank', bx + 6, 19, 15, 'groen'); for (let i = 0; i < 6; i++) { x.fillStyle = i < w.hp ? '#98f048' : '#483040'; x.fillRect(bx + 31 + i * 5, 10, 4, 9); } } else { if (p.wapen === 'K') this.b(x, 'e_korrel', bx + 14, 15); else this.b(x, 'e_kist' + p.wapen, bx + 13, 23); if (p.ammo === Infinity) { x.fillStyle = '#fff6a8'; for (const q of [0, 8]) { x.fillRect(bx + 28 + q, 11, 6, 1); x.fillRect(bx + 28 + q, 18, 6, 1); x.fillRect(bx + 27 + q, 12, 1, 6); x.fillRect(bx + 34 + q, 12, 1, 6); } } else schrijf(x, p.ammo, bx + 26, 19, 15, p.ammo < 12 && Math.floor(this.t * 6) % 2 ? 'rood' : 'goud'); } this.b(x, w ? 'e_bom' : 'e_gran0', bx + 67, 16); schrijf(x, w ? w.ammo : p.ei, bx + 76, 19, 15, (w ? w.ammo : p.ei) ? 'wit' : 'rood');
    // bevrijde dorpelingen
    const vx = Math.round(W * 0.66); for (let i = 0; i < S.totaal; i++) { x.fillStyle = 'rgba(28,12,20,0.7)'; x.fillRect(vx + i * 9, 7, 8, 11); x.fillStyle = i < S.vrij.length ? '#98f048' : '#6c5c60'; x.fillRect(vx + 2 + i * 9, 9, 4, 3); x.fillRect(vx + 1 + i * 9, 13, 6, 4); }
    if (this.combo.m > 1 && S.reeks) { const u = Math.max(0, 1 - this.combo.t / 0.18), v = klem(S.reekst / 3.2, 0, 1), st = { 2: 'goud', 4: 'rood', 8: 'blauw' }[this.combo.m]; schrijf(x, `x${this.combo.m}`, 8, 64 - Math.round(u * 6), 30, st); x.fillStyle = '#201018'; x.fillRect(38, 53, 42, 6); x.fillStyle = { 2: '#ffb820', 4: '#ff6830', 8: '#78d8ff' }[this.combo.m]; x.fillRect(39, 54, Math.round(40 * v), 4); x.fillStyle = 'rgba(255,255,255,0.5)'; x.fillRect(39, 54, Math.round(40 * v), 1); }
    if (this.ga > 0) { const o = this.ga; this.ga -= dt; if (Math.floor(o * 3) !== Math.floor(this.ga * 3) && Math.floor(this.ga * 3) % 2) this.geluid('ga', {}); if (Math.floor(this.ga * 6) % 2 === 0) { const a = W - 96, b = Math.round(H * 0.36); x.fillStyle = '#201018'; x.fillRect(a - 2, b - 15, 56, 30); for (let i = 0; i < 25; i++) x.fillRect(a + 52 + i, b - 25 + i, 2, 50 - i * 2); x.fillStyle = '#f04018'; x.fillRect(a, b - 13, 54, 26); for (let i = 0; i < 21; i++) x.fillRect(a + 53 + i, b - 21 + i, 1, 42 - i * 2); x.fillStyle = '#ffb040'; x.fillRect(a, b - 13, 54, 3); schrijf(x, 'GA!', a + 28, b + 9, 30, 'goud', 0.5); } }
    const B = S.baas; if (B && B.st !== 'op' && !B.dood) { const l = Math.min(230, W - 190), a = Math.round((W - l) / 2), y = H - (this.duim ? 18 : 13); x.fillStyle = '#201018'; x.fillRect(a - 2, y - 2, l + 4, 9); x.fillStyle = '#581018'; x.fillRect(a, y, l, 5); const v = Math.round((l * B.hp) / B.max); this.bh = Math.max(v, (this.bh || l) - dt * 60); x.fillStyle = '#fff0a0'; x.fillRect(a, y, Math.round(this.bh), 5); x.fillStyle = B.fase === 2 ? '#ff5028' : '#f8a820'; x.fillRect(a, y, v, 5); x.fillStyle = '#ffe898'; x.fillRect(a, y, v, 1); schrijf(x, S.M.baasnaam, W / 2, y - 4, 15, 'rood', 0.5); } else this.bh = 0;
    // begin van de missie: letters vallen binnen en vliegen daarna uit elkaar
    if (S.t < 3.1 && S.dood === 0) this.leus(x, `MISSIE ${this.nr + 1}`, S.M.naam, S.t, 3.1); if (this.kop) { this.kop.t += dt; const d = this.kop.baas ? 2.6 : 3.4; if (this.kop.t < d) { if (this.kop.baas) { const u = this.kop.t; if (Math.floor(u * 5) % 2 === 0 || u > 1.6) { x.fillStyle = 'rgba(144,12,16,0.72)'; x.fillRect(0, H * 0.33, W, 44); x.fillStyle = '#ffb040'; for (let i = -1; i < W / 14 + 1; i++) { const q = Math.round(i * 14 + ((u * 40) % 14)); x.fillRect(q, H * 0.33, 7, 3); x.fillRect(q, H * 0.33 + 41, 7, 3); } } schrijf(x, 'PAS OP!', W / 2, H * 0.33 + 17, 15, 'wit', 0.5); schrijf(x, this.kop.s.toUpperCase(), W / 2, H * 0.33 + 38, 30, 'goud', 0.5); } else this.leus(x, 'MISSIE', 'volbracht!', this.kop.t, d); } else this.kop = null; }
    if (this.zeker > 0) { x.fillStyle = 'rgba(20,8,16,0.8)'; x.fillRect(W / 2 - 110, H / 2 - 16, 220, 26); schrijf(x, 'Nog een keer tikken om te stoppen', W / 2, H / 2 + 3, 15, 'wit', 0.5); }
  }
  leus(x, a, b, t, d) { const W = this.W, y = this.H * 0.42, uit = Math.max(0, t - (d - 0.5)) / 0.5, L = (n, r) => (i) => { const u = klem((t - i * 0.05 - r) / 0.22, 0, 1), z = u >= 1 ? 1 : 3.4 - 2.4 * u, h = i * 2.4 + r * 9; return [Math.cos(h) * uit * uit * 260, Math.sin(h) * uit * uit * 200, u <= 0 ? 0 : z]; }; schrijf(x, a, W / 2, y, 60, 'goud', 0.5, L(a.length, 0)); schrijf(x, b, W / 2, y + 28, 30, 'wit', 0.5, L(b.length, 0.35)); }
  knoppen(x) { // half doorzichtige knoppen onder je duimen
    const k = this.k, aan = new Set([...this.vingers.values()].flatMap((v) => [v.vuur && 'vuur', v.nu])); for (const [n, q] of Object.entries(this.knop)) { const a = aan.has(n), kl = { vuur: ['#d83020', '#ff8058'], spring: ['#2870d0', '#78c0ff'], ei: ['#d09820', '#ffe078'] }[n]; x.globalAlpha = a ? 0.85 : 0.5; x.fillStyle = '#180c14'; schijf(x, q.x, q.y + (a ? 0 : 2), q.r + 1.5); x.fillStyle = kl[0]; schijf(x, q.x, q.y, q.r); x.fillStyle = kl[1]; schijf(x, q.x, q.y - q.r * 0.12, q.r * 0.74); x.fillStyle = kl[0]; schijf(x, q.x, q.y, q.r * 0.7); x.globalAlpha = a ? 1 : 0.85; if (n === 'vuur') { this.b(x, 'e_vlam1', q.x - 8, q.y); } if (n === 'ei') this.b(x, 'e_gran0', q.x, q.y); if (n === 'spring') { x.fillStyle = '#ffffff'; for (let i = 0; i < 6; i++) { x.fillRect(Math.round(q.x) - i, Math.round(q.y) - 6 + i, i * 2 + 1, 1); } x.fillRect(Math.round(q.x) - 2, Math.round(q.y), 5, 6); } x.globalAlpha = 1; }
    const s = this.stok, a = s ? s.x : 66 * k, b = s ? s.y : this.H - 74 * k; x.globalAlpha = s ? 0.4 : 0.28; x.fillStyle = '#180c14'; schijf(x, a, b, 46 * k); x.fillStyle = '#e8e0f0'; schijf(x, a, b, 43 * k); x.fillStyle = '#403048'; schijf(x, a, b, 41 * k); x.globalAlpha = s ? 0.8 : 0.45; const d = s ? Math.hypot(s.a - s.x, s.b - s.y) || 1 : 1, m = s ? Math.min(d, 28 * k) / d : 0; x.fillStyle = '#e8e0f0'; schijf(x, a + (s ? (s.a - s.x) * m : 0), b + (s ? (s.b - s.y) * m : 0), 19 * k); x.globalAlpha = 1;
  }
  // ---------- begin- en eindscherm ----------
  tekenMenu(x, dt) {
    const W = this.W, H = this.H, t = this.t, cx = Math.round(620 + Math.sin(t * 0.08) * 380); this.decor(x, cx, 0, 0); x.fillStyle = 'rgba(24,8,28,0.5)'; x.fillRect(0, 0, W, H); const y = Math.round(H * 0.3);
    for (let i = 0; i < 16; i++) { const h = i * Math.PI / 8 + t * 0.12; x.fillStyle = 'rgba(255,176,48,0.10)'; x.beginPath(); x.moveTo(W * 0.5, y); x.lineTo(W * 0.5 + Math.cos(h) * 600, y + Math.sin(h) * 600); x.lineTo(W * 0.5 + Math.cos(h + 0.2) * 600, y + Math.sin(h + 0.2) * 600); x.fill(); }
    const L = (r) => (i) => { const u = klem((t - r - i * 0.06) / 0.2, 0, 1); return [0, Math.round(Math.sin(t * 3 - i * 0.5) * 1), u <= 0 ? 0 : 3 - 2 * u]; }; schrijf(x, 'KOMMANDO', W / 2, y, 60, 'staal', 0.5, L(0)); schrijf(x, 'KIP', W / 2, y + 46, 75, 'goud', 0.5, L(0.45));
    const g = H - 14; const lo = Math.floor(t * 9); x.save(); this.b(x, 'h_b_ren' + (lo % 8), W * 0.17, g, false, false, 0, 2); this.b(x, `h_r_mv${t % 1.2 < 0.5 ? 1 + (lo % 2) : 0}`, W * 0.17, g, false, false, 0, 2); if (t % 1.2 < 0.5) this.b(x, 'e_vlam' + (lo % 3), W * 0.17 + 52, g - 43, false, false, 0, 2); x.restore(); this.b(x, 'v_vlucht' + (lo % 8), W * 0.82, g, false, false, 0, 2); this.b(x, 'v_vlucht' + ((lo + 3) % 8), W * 0.93, g, false, false, 0, 2);
    const r = this.g.score.rec('kip').pts; schrijf(x, `Missie 1: ${MISSIES[0].naam}`, W / 2, H * 0.68, 15, 'wit', 0.5); if (r > 200) schrijf(x, `Beste score ${r}`, W / 2, H * 0.68 + 15, 15, 'goud', 0.5); if (Math.floor(t * 2) % 3) schrijf(x, this.duim ? 'Tik om te beginnen' : 'Druk op Enter', W / 2, H * 0.86, 30, 'goud', 0.5); if (!this.duim) schrijf(x, 'Pijltjes lopen en richten, Z schieten, X springen, C granaat gooien', W / 2, H - 6, 15, 'wit', 0.5);
  }
  eindscherm(x, dt) {
    const u = this.uitslag, W = this.W, H = this.H; u.t += dt; const a = Math.min(1, u.t / 0.3), w = Math.min(340, W - 20), h = 164, px = Math.round((W - w) / 2), py = Math.round((H - h) / 2 - 18 - (1 - a) * 220); x.fillStyle = `rgba(12,4,16,${0.62 * a})`; x.fillRect(0, 0, W, H);
    x.fillStyle = '#180c10'; x.fillRect(px - 3, py - 3, w + 6, h + 6); x.fillStyle = '#c88828'; x.fillRect(px - 2, py - 2, w + 4, h + 4); x.fillStyle = '#3c2430'; x.fillRect(px, py, w, h); x.fillStyle = '#4c3040'; for (let i = 0; i < h; i += 4) x.fillRect(px, py + i, w, 1); for (const [q, r] of [[2, 2], [w - 5, 2], [2, h - 5], [w - 5, h - 5]]) { x.fillStyle = '#ffe878'; x.fillRect(px + q, py + r, 3, 3); }
    schrijf(x, u.win ? `Missie ${this.nr + 1} volbracht` : 'Henny is verslagen', W / 2, py + 26, 30, u.win ? 'goud' : 'rood', 0.5);
    schrijf(x, 'Bevrijde dorpelingen', px + 14, py + 42, 15, 'wit'); u.vrij.forEach((k, i) => { const q = 0.5 + i * 0.22; if (u.t > q) { if (u.klonk <= i) { u.klonk = i + 1; this.geluid('tel', { i }); } this.b(x, `d_${k}_${(u.t - q) % 2 < 0.8 ? 'groet' : 'vrij0'}`, px + 32 + i * 34, py + 88); } }); if (!u.vrij.length) schrijf(x, 'Nog niemand', px + 14, py + 62, 15, 'grijs');
    const rij = (s, v, y, st = 'goud') => { schrijf(x, s, px + 14, y, 15, 'wit'); schrijf(x, v, px + w * 0.56, y, 15, st, 1); }; rij('Vrij', `${u.vrij.length} van ${u.totaal}`, py + 106); if (u.win) rij('Tijdbonus', u.tijdbonus, py + 121); rij('Score', Math.round(u.score * klem((u.t - 0.8) / 0.8, 0, 1)), py + 136); if (u.record && u.t > 1.8 && Math.floor(u.t * 4) % 3) schrijf(x, 'Nieuw record!', px + 14, py + 153, 15, 'groen'); if (u.munten) schrijf(x, `+${u.munten} ${u.munten === 1 ? 'munt' : 'munten'}`, px + w * 0.56, py + 153, 15, 'goud', 1);
    if (u.win) { const s = u.t - 1.6; if (s > 0) { for (let i = 0; i < 3; i++) if (s > VALT(i) && (u.st0 || 0) <= i && i < u.st) { u.st0 = i + 1; if (this.g.sound.ster) this.g.sound.ster(i, i === u.st - 1); } sterren(x, s, u.st, { cx: Math.round(px + w * 0.79), cy: py + 118, maat: 'midden', tussen: 38, boog: 7, perfect: u.perfect }); if (u.perfect) perfectTekst(x, s, Math.round(px + w * 0.79), py + 156, 20); } } else schrijf(x, 'Geef niet op!', px + w * 0.79, py + 124, 15, 'wit', 0.5);
  }
}
function schijf(x, cx, cy, r) { cx = Math.round(cx); cy = Math.round(cy); for (let b = -Math.ceil(r); b <= r; b++) { const w = Math.round(Math.sqrt(Math.max(0, r * r - b * b))); if (w) x.fillRect(cx - w, cy + b, w * 2, 1); } }
