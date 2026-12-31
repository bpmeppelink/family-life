// De pooltafel in de mancave, een spel in het spel: tekent de tafel, de ballen en de keu en regelt het richten en stoten.
// Regels: poolspel.js. Ballen: poolfysica.js. Tegenstanders: poolgasten.js en poolrobot.js. Tekening: scripts/pooltafel.py. Geluid: poolgeluid.js.
import { canvas } from './pix.js';
import { PoolSpel, HANS, ANDER } from './poolspel.js';
import { GASTEN, PRAAT } from './poolgasten.js';
import { PoolGeluid } from './poolgeluid.js';
import { TW, TH, R, LIJST, GATEN, KOP, kleurVan } from './poolmaten.js';
import { sterren, ster, VALT, LAND, REGEN, perfectTekst } from './ster.js';
import { hansFace } from './portraits.js';
import { CROSS } from './ui.js';
import vloer from '../images/pool/vloer.webp';
const LAKENS = import.meta.glob('../images/pool/tafel-*.webp', { eager: true, import: 'default' }), KOPPEN = import.meta.glob('../images/*.webp', { eager: true, import: 'default' });

const MW = 616, MH = 288, BW = TW + 2 * LIJST, BH = TH + 2 * LIJST, KOPB = 64, KOPH = 75; // kleinste beeld, de tafel met rand, en een portret
const KEU = { hans: ['#f0d8a0', '#7c3418', '#2858b0'], goud: ['#ffe890', '#c88820', '#fff4c0'], raadslid: ['#d8c8a8', '#484c58', '#8890a0'], henk: ['#d8b070', '#5c3818', '#a02c28'], activist: ['#e8d8a0', '#c83070', '#40b8a0'], pastoor: ['#f0e0b0', '#401c1c', '#d8a840'], sabine: ['#f0d8a8', '#1c6868', '#f0b0c0'], manny: ['#e0c090', '#304820', '#d8b030'], kwame: ['#e8c890', '#5c2018', '#207048'], wong: ['#f0d8a0', '#a81c1c', '#f0c040'], patricia: ['#f8e0b0', '#d04880', '#ffd0e0'], anita: ['#f0e0c0', '#183878', '#f0c848'] };
const CIJFER = [[7, 5, 5, 5, 7], [2, 6, 2, 2, 7], [7, 1, 7, 4, 7], [7, 1, 7, 1, 7], [5, 5, 7, 1, 1], [7, 4, 7, 1, 7], [7, 4, 7, 5, 7], [7, 1, 2, 2, 2], [7, 5, 7, 5, 7], [7, 5, 7, 1, 7]];
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), kies1 = (l) => l[Math.floor(Math.random() * l.length)], klem = (v, a, b) => Math.max(a, Math.min(b, v));
const cijfer = (n, a, b) => { const x = Math.floor(a), y = Math.floor(b); if (y < 0 || y > 4) return false; if (n < 10) return x >= 0 && x < 3 && !!(CIJFER[n][y] & (4 >> x)); return x === -1 || (x >= 1 && x < 4 && !!(CIJFER[n - 10][y] & (4 >> (x - 1)))); };
const FRONT = [1, 0, 0, 0, 1, 0, 0, 0, 1].map((v, i) => (i === 8 || i === 0 ? -v : v)); // nummer recht naar voren
export const poolstand = (s, k) => (s.poolbord || {})[k] || (k === 'manny' && s.pool ? [s.pool.w || 0, s.pool.v || 0] : [0, 0]);

export class Pooltafel {
  constructor(g) {
    this.g = g; const el = this.el = document.createElement('div'); el.id = 'fpool'; el.className = 'fl';
    el.innerHTML = `<style>#fpool{position:fixed;inset:0;z-index:16;display:none;background:#10080c;touch-action:none;user-select:none;-webkit-user-select:none}#fpool.show{display:block}#fpool canvas{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated}#fpool .x{position:absolute;right:calc(var(--u)*4);top:calc(var(--u)*4);padding:0;width:calc(var(--u)*24);height:calc(var(--u)*24)}#fpool .klaar{position:absolute;left:0;right:0;bottom:calc(var(--u)*20);display:none;justify-content:center;gap:calc(var(--u)*8)}#fpool.uit .klaar{display:flex}</style><canvas></canvas><button class="wbtn x" aria-label="Stoppen"><span style="width:calc(var(--u)*14);display:block">${CROSS}</span></button><div class="klaar"><button class="wbtn go weer">Nog een potje</button><button class="wbtn ander">Iemand anders</button><button class="wbtn weg">Stoppen</button></div>`;
    this.cv = el.querySelector('canvas'); this.x = this.cv.getContext('2d'); document.body.append(el);
    const op = (q, fn) => el.querySelector(q).addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); fn(); });
    op('.x', () => { g.klik('dicht'); this.dicht(); }); op('.weg', () => { g.klik('dicht'); this.dicht(); }); op('.weer', () => { g.klik('tik'); this.begin(); }); op('.ander', () => { g.klik('tik'); this.kiesgast(); });
    const punt = (e) => { const r = this.cv.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * this.W, ((e.clientY - r.top) / r.height) * this.H]; };
    el.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); if (this.vinger !== null) return; this.vinger = e.pointerId; this.pak(...punt(e)); });
    window.addEventListener('pointermove', (e) => { if (this.open && e.pointerId === this.vinger) this.sleep(...punt(e)); });
    window.addEventListener('pointerup', (e) => { if (e.pointerId !== this.vinger) return; this.vinger = null; if (this.open) this.los(); }); window.addEventListener('pointercancel', (e) => { if (e.pointerId === this.vinger) { this.vinger = null; this.greep = null; this.kracht = 0; } });
    this.toets = new Set(); this.vinger = null;
    for (const n of ['keydown', 'keyup']) window.addEventListener(n, (e) => { if (!this.open) return; e.stopImmediatePropagation(); const c = e.code, neer = n === 'keydown'; if (neer && c === 'Escape') { this.dicht(); return; } if (!/^(Arrow|Space|Enter|Key[ADWS])/.test(c)) return; e.preventDefault(); if (this.kies) { if (neer) this.kiestoets(c); return; } if (neer) this.toets.add(c); else { this.toets.delete(c); if (c === 'Space' && this.laadt) { this.laadt = false; this.schiet(); } } }, true);
    window.addEventListener('blur', () => { this.toets.clear(); this.laadt = false; this.vinger = null; this.greep = null; this.kracht = 0; }); window.addEventListener('resize', () => this.open && this.maat());
    document.addEventListener('visibilitychange', () => { if (this.open && this.G) { const c = this.G.c; document.hidden ? c.suspend() : c.resume(); } });
  }
  // ---------- openen en sluiten ----------
  async laadBeeld() { const pl = async (src) => { const i = new Image(); i.src = src; await i.decode(); return i; }; if (!this.B) { const B = { vloer: await pl(vloer), kop: {} }; await Promise.all(GASTEN.map(async (q) => { B.kop[q.k] = this.portret(await pl(KOPPEN[`../images/${q.k}.webp`])); })); this.B = B; this.voor = {}; this.laken = {}; } this.B.kop.hans = this.portret(await pl(hansFace(false))); }
  portret(i) { const c = canvas(KOPB, KOPH), x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; const h = i.width * KOPH / KOPB; x.drawImage(i, 0, Math.min(8, Math.max(0, i.height - h)), i.width, Math.min(h, i.height), 0, 0, KOPB, KOPH); return c; }
  get s() { return this.g.state; }
  get lvl() { return this.g.score.medals('pool'); }
  vrij(i) { return i === 0 || poolstand(this.s, GASTEN[i - 1].k)[0] > 0 || poolstand(this.s, GASTEN[i].k)[0] > 0 || (GASTEN[i].k === 'manny' && this.g.band.here); }
  async start(cb) {
    if (this.open) return; this.open = true; this.cb = cb; this.potjes = 0; this.laatste = null; this.g.hud.hideMsg(); this.g.hud._dlgOpen = true; this.g.input.enabled = false; await this.laadBeeld(); if (!this.open) return;
    const s = this.g.sound; s.resume(); this.G = new PoolGeluid(s.ctx, s.master, !this.g.music || this.g.music.on); this.G.laad(); this.el.classList.add('show'); this.kiesgast(); this.muziek('blues');
    let l = performance.now(); const run = (nu) => { if (!this.open) return; this.raf = requestAnimationFrame(run); if (this.hand) return; const dt = Math.min(0.05, (nu - l) / 1000); l = nu; this.beeld(dt); }; this.raf = requestAnimationFrame(run);
  }
  dicht() { if (!this.open) return; this.open = false; cancelAnimationFrame(this.raf); this.el.classList.remove('show', 'uit'); if (this.G) this.G.stop(); this.G = null; this.vinger = null; this.greep = null; this.toets.clear(); this.g.hud._dlgOpen = false; this.g.input.enabled = true; this.S = null; this.cb(this.potjes ? this.laatste : null); }
  maat() {
    const w = innerWidth, h = innerHeight, z = Math.min(w / MW, h / MH); this.W = Math.round(w / z); this.H = Math.round(h / z); this.cv.width = this.W; this.cv.height = this.H; this.bx = Math.floor((this.W - BW) / 2); this.by = 40 + Math.max(0, Math.floor((this.H - 40 - BH - 2) / 2)); this.ox = this.bx + LIJST; this.oy = this.by + LIJST; const k = this.by - 40, q = Math.min(44, this.bx / 2);
    this.li = Math.round(this.bx - q); this.re = Math.round(this.bx + BW + q); this.ky = k; this.meter = { x: this.li - 15, y: k + 148, h: 132 }; this.eff = { x: this.re, y: k + 254, r: 26 }; this.fond = null; this.grond();
  }
  grond() { // vloer en tafel samen in een plaat
    const kl = this.gast ? this.gast.laken : 'groen', i = this.laken[kl]; if (!i) { const q = new Image(); q.src = LAKENS[`../images/pool/tafel-${kl}.webp`]; q.decode().then(() => { this.laken[kl] = q; this.fond = null; this.grond(); }); if (this.fond) return; }
    const c = canvas(this.W, this.H), x = c.getContext('2d'), v = this.B.vloer; x.drawImage(v, Math.round(this.W / 2 - v.width / 2), Math.round(this.by + BH / 2 - v.height / 2)); if (i) x.drawImage(i, this.bx, this.by); this.fond = c; const [r, g, b] = i ? x.getImageData(this.ox + 60, this.oy + 60, 1, 1).data : [20, 90, 60]; this.glans = [r, g, b]; this.vers = {};
  }
  // ---------- tegenstander kiezen ----------
  kiesgast() { this.kies = true; this.S = null; this.el.classList.remove('uit'); this.uitslag = null; this.t = 0; if (this.kr === undefined) { const n = GASTEN.findIndex((q, i) => this.vrij(i) && !poolstand(this.s, q.k)[0]); this.kr = n < 0 ? GASTEN.length - 1 : n; if (this.g.band.here && this.vrij(5)) this.kr = 5; } else if (this.vrij(this.kr + 1 < GASTEN.length ? this.kr + 1 : this.kr) && poolstand(this.s, GASTEN[Math.max(0, this.kr)].k)[0] && this.kr + 1 < GASTEN.length && !poolstand(this.s, GASTEN[this.kr + 1].k)[0]) this.kr++; this.gast = null; this.maat(); this.muziek('blues'); }
  kaart(i) { const b = 84, h = 104, x0 = Math.round(this.W / 2 - (5 * b + 4 * 6) / 2); return [x0 + (i % 5) * (b + 6), this.ky + 30 + Math.floor(i / 5) * (h + 5), b, h]; }
  knoppen() { const m = Math.round(this.W / 2), y = this.ky + 252; return { oefen: [m - 222, y, 84, 30], speel: [m + 122, y, 100, 30] }; }
  kiestoets(c) { if (c === 'Enter' || c === 'Space') { this.speel(); return; } const d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -5, ArrowDown: 5 }[c], n = this.kr + (d || 0); if (d && n >= 0 && n < GASTEN.length) { this.kr = n; this.g.klik('tik'); } }
  speel() { if (!this.vrij(this.kr)) { this.g.sound.sfx('bad'); this.schud = 0.3; return; } this.g.klik('tik'); this.gast = GASTEN[this.kr]; this.begin(); }
  begin(zaad = (Math.random() * 1e9) | 0) {
    this.kies = false; this.el.classList.remove('uit'); this.uitslag = null; this.t = 0; this.hoek = 0; this.kracht = 0; this.ex = 0; this.ey = 0; this.greep = null; this.slag = null; this.fx = []; this.ringen = []; this.vallen = []; this.leus = null; this.tekst = null; this.schok = 0; this.zoom = 1; this.zx = TW / 2; this.zy = TH / 2; this.strepen = []; this.keuh = 0; this.hart = 0; this.vers = {}; this.tipje = true; this.sprong = [0, 0];
    const P = this.gast ? { ...this.gast, fout: this.gast.fout * (1 - this.lvl * 0.1) } : null; this.S = new PoolSpel((n, d) => this.uit(n, d), P, zaad); this.maat(); this.muziek('blues'); this.roep(this.gast ? `Jij mag afstoten` : 'Oefenen', 1.6); if (this.gast) this.zeg('begin'); this.geluid('krijt', {});
  }
  geluid(n, d) { if (this.G) this.G.fx(n, d, this.klok ? this.klok() : undefined); } muziek(k) { if (this.G && this.stuk !== k) { this.G.muziek(k, this.klok ? this.klok() : undefined); } this.stuk = this.G ? k : null; }
  roep(s, t = 1.4, kl = '#ffe058') { this.leus = { s, t: 0, d: t, kl }; } zeg(k) { if (this.gast) this.tekst = { s: kies1(PRAAT[this.gast.k][k]), t: 0 }; }
  // ---------- alles wat er op de tafel gebeurt ----------
  uit(n, d) {
    const S = this.S, ik = d && d.wie === HANS;
    if (n === 'klik') { this.geluid('klik', { v: d.v }); if (d.v > 260) { this.vonk(d.x, d.y, ['#ffffff', '#fff0b0'], Math.min(9, d.v / 130), d.v / 9, 0.25); if (d.v > 900 && this.ringen.length < 2) this.ringen.push({ x: d.x, y: d.y, t: 0, r: 26, kl: '#ffffff' }); } this.schok = Math.max(this.schok, Math.min(5, (d.v - 450) / 160)); return; }
    if (n === 'band') { this.geluid('band', { v: d.v }); if (d.v > 320) this.vonk(d.x, d.y, ['#e8f0e0', '#a8c8a8'], 4, 40, 0.35); return; }
    if (n === 'gat') { this.geluid('gat', { v: d.v }); const g = GATEN[d.i], kl = d.b.n ? kleurVan(d.b.n) : '#ffffff'; this.vallen.push({ n: d.b.n, x: d.b.x, y: d.b.y, g, t: 0, r: d.b.r }); this.ringen.push({ x: g[0], y: g[1], t: 0, r: 34, kl }); this.vonk(g[0], g[1], [kl, '#ffffff', '#ffe058'], d.b.n ? 18 : 8, 110, 0.6); return; }
    if (n === 'stoot') { this.geluid('stoot', { k: d.k }); this.tipje = false; const w = S.T.get(0); this.vonk(w.x - Math.cos(this.keuh) * 8, w.y - Math.sin(this.keuh) * 8, ['#78b8f0', '#b8dcff'], 10, 34, 0.7); if (S.beurten === 1) this.schok = 4; }
    if (n === 'groep') { this.geluid('groep', {}); this.roep(ik ? `Jij speelt de ${d.g === 'heel' ? 'hele' : 'halve'} ballen` : `Jij krijgt de ${d.g === 'heel' ? 'halve' : 'hele'} ballen`, 2.2); }
    if (n === 'raak') { this.sprong[d.wie] = 0.5; if (ik) { this.geluid(d.reeks >= 3 ? 'reeks' : 'goed', { reeks: d.reeks }); if (d.reeks >= 2) this.roep(`${d.reeks} op rij!`, 1.3, d.reeks >= 4 ? '#ff80c0' : '#ffe058'); } if (Math.random() < 0.6) this.zeg(ik ? 'jij' : 'raak'); }
    if (n === 'mis') { if (!ik) { this.geluid('mis', {}); if (Math.random() < 0.7) this.zeg('mis'); } }
    if (n === 'fout') { this.geluid('fout', {}); this.roep({ wit: 'Fout: witte bal erin!', mis: 'Fout: niets geraakt!', verkeerd: 'Fout: verkeerde bal!' }[d.fout], 1.8, '#ff7060'); if (ik) this.zeg('fout'); else this.zeg('mis'); }
    if (n === 'beurt') { this.ex = this.ey = 0; if (d.wie === HANS && this.gast) this.richtop(); if (d.plaats && d.wie === HANS && this.gast) this.plaatst = 2.4; if (!d.zelfde) this.geluid('krijt', {}); this.muziek(this.gast && S.over8(d.wie) ? 'acht' : 'blues'); }
    if (n === 'gelegd') this.geluid('leg', {}); if (n === 'mikt') this.mikt = { van: this.keuh, naar: d.h };
    if (n === 'terug8') this.roep('De 8 komt terug op tafel', 1.6);
    if (n === 'einde') this.einde(d);
  }
  // Frans draait zich alvast naar de makkelijkste bal toe
  richtop() { const w = this.S.T.get(0); let b = null, m = 1e9; for (const q of this.S.T.ballen) if (q.op && q.n && this.S.mag(HANS, q.n)) { const d = Math.hypot(q.x - w.x, q.y - w.y); if (d < m) { m = d; b = q; } } if (b && w.op) this.hoek = Math.atan2(b.y - w.y, b.x - w.x) + 0.05; }
  einde({ wie, hoe }) {
    const S = this.S, q = this.g.score, s = this.s, win = wie === HANS; this.muziek(''); this.tekst = null;
    if (!this.gast) { this.potjes++; this.laatste = { oefen: true, beurten: S.beurten }; this.geluid('winst', {}); this.uitslag = { t: 0, st: 0, kop: 'Tafel leeg!', regels: [`In ${S.beurten} stoten. Langste serie: ${S.langst}.`], klonk: 9 }; this.el.classList.add('uit'); return; }
    const over = S.rest(ANDER), st = win ? (over >= this.gast.nog ? 3 : 2) : S.groep[HANS] !== null && S.rest(HANS) <= 1 ? 1 : 0, w = q.look('pool', st, S.langst), kampioen = win && this.gast.k === 'anita' && !poolstand(s, 'anita')[0], i = GASTEN.indexOf(this.gast), nieuw = win && i + 1 < GASTEN.length && !this.vrij(i + 1);
    const b = poolstand(s, this.gast.k), n = [b[0] + (win ? 1 : 0), b[1] + (win ? 0 : 1)]; s.poolbord = { ...s.poolbord, [this.gast.k]: n }; const perfect = st === 3 && !S.fouten; q.award('pool', st, S.langst, false, perfect); // perfect: drie sterren zonder een enkele fout this.g.saver.soon(); this.potjes++; this.laatste = { win, naam: this.gast.naam, stand: n, kampioen }; this.zeg(win ? 'verliest' : 'wint');
    const waarom = { wit8: win ? `${this.gast.naam} stootte ook wit erin` : 'De witte bal viel er ook in', vroeg8: win ? `${this.gast.naam} speelde de 8 te vroeg` : 'De 8 viel te vroeg' }[hoe];
    const r = [waarom, kampioen ? 'Poolkampioen van Ezinge! Je krijgt een gouden keu.' : nieuw ? `${GASTEN[i + 1].naam} wil nu ook tegen je spelen` : st === 2 ? `Drie sterren: win als ${this.gast.naam} nog ${this.gast.nog} ${this.gast.nog === 1 ? 'bal' : 'ballen'} heeft` : '', [w.record ? 'Nieuw record!' : '', `Langste serie: ${S.langst}`, w.coins ? `+${w.coins} ${w.coins === 1 ? 'munt' : 'munten'}` : ''].filter(Boolean).join('   ')].filter(Boolean);
    this.uitslag = { t: 0, st, perfect, kop: win ? 'Gewonnen!' : `${this.gast.naam} wint`, regels: r, klonk: 0, win }; this.geluid(win ? 'winst' : 'verlies', {}); if (win) this.confetti(kampioen ? 160 : 70); this.el.classList.add('uit');
  }
  // ---------- vingers ----------
  get mijn() { const S = this.S; return S && !this.slag && !S.klaar && S.beurt === HANS && (S.fase === 'richt' || S.fase === 'plaats'); }
  pak(x, y) {
    if (this.kies) { const i = GASTEN.findIndex((_, i) => { const [a, b, w, h] = this.kaart(i); return x >= a - 2 && x <= a + w + 2 && y >= b - 2 && y <= b + h + 2; }); if (i >= 0) { if (i === this.kr && this.vrij(i) && this.t - (this.kt || -9) < 0.45) { this.speel(); return; } this.kr = i; this.kt = this.t; this.g.klik('tik'); return; } const in_ = ([a, b, w, h]) => x >= a - 3 && x <= a + w + 3 && y >= b - 3 && y <= b + h + 5, K = this.knoppen(); if (in_(K.speel)) this.speel(); else if (in_(K.oefen)) { this.g.klik('tik'); this.gast = null; this.begin(); } return; }
    if (!this.mijn) return; const m = this.meter, e = this.eff, w = this.S.T.get(0), a = x - this.ox, b = y - this.oy;
    if (x < this.bx - 2 && y > m.y - 12) { this.greep = { k: 'kracht', y0: y }; this.kracht = 0; return; }
    if (Math.hypot(x - e.x, y - e.y) < e.r + 10) { this.greep = { k: 'effect' }; this.sleep(x, y); return; }
    if (this.S.fase === 'plaats' && Math.hypot(a - w.x, b - w.y) < 20) { this.greep = { k: 'wit', dx: w.x - a, dy: w.y - b }; return; }
    if (x > this.bx - 6 && x < this.bx + BW + 6) this.greep = { k: 'richt', a, b, a0: a, b0: b, t: this.t, weg: 0 };
  }
  sleep(x, y) {
    const q = this.greep; if (!q || !this.mijn) return; const w = this.S.T.get(0), a = x - this.ox, b = y - this.oy;
    if (q.k === 'kracht') { const k = klem((y - q.y0 - 4) / 105, 0, 1); if (Math.abs(k - this.kracht) > 0.03) this.geluid('trek', { k }); this.kracht = k; }
    if (q.k === 'effect') { const e = this.eff; let u = (x - e.x) / (e.r - 6), v = -(y - e.y) / (e.r - 6); const d = Math.hypot(u, v); if (d > 1) { u /= d; v /= d; } if (d < 0.16) u = v = 0; this.ex = u; this.ey = v; }
    if (q.k === 'wit') this.S.leg(a + q.dx, b + q.dy);
    if (q.k === 'richt') { // langzaam slepen richt extra fijn
      q.weg = Math.max(q.weg, Math.hypot(a - q.a0, b - q.b0)); const van = Math.atan2(q.b - w.y, q.a - w.x), naar = Math.atan2(b - w.y, a - w.x), ver = Math.hypot(a - w.x, b - w.y); let d = naar - van; d = Math.atan2(Math.sin(d), Math.cos(d)); if (q.weg > 3 && ver > 10) this.hoek += d * klem(Math.abs(d) / 0.03, 0.22, 1); q.a = a; q.b = b;
    }
  }
  los() {
    const q = this.greep; this.greep = null; if (!q || !this.mijn) { this.kracht = 0; return; } if (q.k === 'kracht') this.schiet(); if (q.k === 'wit') this.geluid('leg', {});
    if (q.k === 'richt' && q.weg <= 3 && this.t - q.t < 0.45) { const w = this.S.T.get(0); if (Math.hypot(q.a - w.x, q.b - w.y) > 10) { this.hoek = Math.atan2(q.b - w.y, q.a - w.x); this.geluid('trek', { k: 0.5 }); } }
  }
  schiet() { if (!this.mijn || this.kracht < 0.03) { this.kracht = 0; return; } this.slag = { t: 0, k: this.kracht, h: this.hoek }; }
  // ---------- een beeldje ----------
  beeld(dt) {
    const x = this.x, S = this.S; this.t += dt; x.setTransform(1, 0, 0, 1, 0, 0); x.imageSmoothingEnabled = false; x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; if (this.kies) { this.tekenKies(x, dt); return; }
    if (this.mijn) { const f = this.toets, d = (f.has('ArrowRight') || f.has('KeyD') ? 1 : 0) - (f.has('ArrowLeft') || f.has('KeyA') ? 1 : 0); this.druk = d ? (this.druk || 0) + dt : 0; if (d) this.hoek += d * dt * Math.min(1.4, 0.06 + this.druk * this.druk * 0.7); if (f.has('Space')) { if (!this.laadt) { this.laadt = true; this.kracht = 0; } this.kracht = Math.min(1, this.kracht + dt * 0.7); } }
    if (this.slag) { this.slag.t += dt; if (this.slag.t > 0.08) { const q = this.slag; this.slag = null; this.kracht = 0; this.keuh = q.h; this.na = { t: 0, h: q.h, x: S.T.get(0).x, y: S.T.get(0).y }; S.stoot(q.h, q.k, this.ex, this.ey); } }
    // gaat de 8 erin? dan vertraagt alles en kruipt de camera erbij
    const acht = S.fase === 'rolt' && S.was8 && S.T.get(8), v8 = acht && acht.op ? Math.hypot(acht.vx, acht.vy) : 0; let dicht = null; if (v8 > 25) for (const g of GATEN) { const dx = g[0] - acht.x, dy = g[1] - acht.y, d = Math.hypot(dx, dy); if (d < 85 && (dx * acht.vx + dy * acht.vy) / d / v8 > 0.9) dicht = g; }
    if (dicht) { this.zd = { x: (dicht[0] + acht.x) / 2, y: (dicht[1] + acht.y) / 2, t: 0.7 }; if (!this.hart) { this.hart = 1; this.geluid('hart', {}); } } else if (!this.zd) this.hart = 0; S.traag = this.zd && this.zd.t > 0.55 ? 0.3 : 1; if (this.zd && (this.zd.t -= dt) <= 0) this.zd = null;
    const zw = this.zd ? 2 : 1; this.zoom += (zw - this.zoom) * Math.min(1, dt * 6); if (Math.abs(this.zoom - 1) < 0.01 && zw === 1) this.zoom = 1; if (this.zd) { this.zx += (this.zd.x - this.zx) * Math.min(1, dt * 9); this.zy += (this.zd.y - this.zy) * Math.min(1, dt * 9); } else if (this.zoom === 1) { this.zx = TW / 2; this.zy = TH / 2; }
    S.update(dt); if (!this.S) return; if (this.G) this.G.rollen(S.fase === 'rolt' ? S.T.snelst : 0, false, this.klok ? this.klok() : undefined);
    this.schok = Math.max(0, this.schok - dt * 16); const sx = Math.round(Math.sin(this.t * 71) * this.schok * 0.6), sy = Math.round(Math.cos(this.t * 83) * this.schok * 0.6), z = this.zoom, cx = this.ox + this.zx, cy = this.oy + this.zy, px = this.W / 2 + (cx - this.W / 2) * (2 - Math.min(2, z)), py = this.H / 2 + (cy - this.H / 2) * (2 - Math.min(2, z));
    x.setTransform(z, 0, 0, z, Math.round((z === 1 ? 0 : px - cx * z) + sx), Math.round((z === 1 ? 0 : py - cy * z) + sy)); x.drawImage(this.fond, 0, 0); x.translate(this.ox, this.oy); this.tafel(x, dt); x.setTransform(1, 0, 0, 1, 0, 0); this.rand(x, dt); if (this.uitslag) this.eind(x, dt);
  }
  tafel(x, dt) {
    const S = this.S, T = S.T, w = T.get(0), t = this.t, mijn = this.mijn;
    // vallende ballen: ze rollen het gat in en verdwijnen in het donker
    this.vallen = this.vallen.filter((q) => (q.t += dt) < 0.32); for (const q of this.vallen) { const k = q.t / 0.32, a = q.x + (q.g[0] - q.x) * Math.min(1, k * 1.6), b = q.y + (q.g[1] - q.y) * Math.min(1, k * 1.6) + k * 2, m = Math.round(17 * (1 - k * 0.35)); x.globalAlpha = 1 - k * k; x.drawImage(this.balbeeld({ n: q.n, x: q.x, y: q.y, r: q.r }, `v${q.n}`, true), Math.round(a - m / 2), Math.round(b - m / 2), m, m); x.globalAlpha = 1; }
    for (const b of T.ballen) if (b.op) { const dx = (b.x - TW / 2) / TW, dy = (b.y - TH / 2) / TH; x.fillStyle = 'rgba(0,4,8,0.26)'; x.beginPath(); x.ellipse(Math.round(b.x) + 0.5 + dx * 9, Math.round(b.y) + 3 + dy * 6, 8.5, 7.5, 0, 0, 7); x.fill(); x.fillStyle = 'rgba(0,4,8,0.36)'; x.beginPath(); x.ellipse(Math.round(b.x) + 0.5 + dx * 5, Math.round(b.y) + 2 + dy * 3, 7, 6.5, 0, 0, 7); x.fill(); }
    if (S.fase === 'rolt') for (const b of T.ballen) if (b.op && Math.hypot(b.vx, b.vy) > 380) this.strepen.push({ x: b.x, y: b.y, t: 0.12, c: kleurVan(b.n) }); this.strepen = this.strepen.filter((q) => (q.t -= dt) > 0); for (const q of this.strepen) { x.globalAlpha = q.t * 2.6; x.fillStyle = q.c; const r = 2 + q.t * 34; x.beginPath(); x.arc(Math.round(q.x), Math.round(q.y), r, 0, 7); x.fill(); } x.globalAlpha = 1;
    if (mijn) this.richtlijn(x, w); const doel = mijn && this.gast && (S.groep[HANS] !== null);
    for (const b of T.ballen) if (b.op) { if (doel && S.mag(HANS, b.n) && b.n) { x.globalAlpha = 0.3 + 0.2 * Math.sin(t * 4 + b.n); x.strokeStyle = '#fff4b0'; x.lineWidth = 1; x.beginPath(); x.arc(Math.round(b.x) + 0.5, Math.round(b.y) + 0.5, 9.5, 0, 7); x.stroke(); x.globalAlpha = 1; } x.drawImage(this.balbeeld(b, b.n), Math.round(b.x) - 8, Math.round(b.y) - 8); }
    if (mijn && S.fase === 'plaats') { const r = 13 + Math.sin(t * 5) * 1.5; x.strokeStyle = '#ffffff'; x.lineWidth = 1; for (let i = 0; i < 4; i++) { const a = t * 0.8 + i * 1.571; x.beginPath(); x.arc(w.x, w.y, r, a, a + 0.9); x.stroke(); } x.fillStyle = '#ffffff'; for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) { const p = Math.round(w.x + a * (r + 5)), q = Math.round(w.y + b * (r + 5)); x.fillRect(p - (a ? 0 : 2), q - (b ? 0 : 2), a ? 1 : 5, b ? 1 : 5); x.fillRect(p + a - (a ? 0 : 1), q + b - (b ? 0 : 1), a ? 1 : 3, b ? 1 : 3); } }
    this.keus(x, w, dt);
    x.globalCompositeOperation = 'lighter'; this.ringen = this.ringen.filter((r) => (r.t += dt) < 0.45); for (const r of this.ringen) { const k = r.t / 0.45; x.globalAlpha = (1 - k) * 0.8; x.strokeStyle = r.kl; x.lineWidth = 3 * (1 - k) + 0.6; x.beginPath(); x.arc(r.x, r.y, 9 + k * r.r, 0, 7); x.stroke(); } x.globalCompositeOperation = 'source-over';
    for (const q of this.fx) { q.t -= dt; q.vx *= 1 - 2.4 * dt; q.vy = q.vy * (1 - 2.4 * dt) + q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; x.globalAlpha = Math.min(1, q.t * 4); x.fillStyle = q.c; x.fillRect(Math.round(q.x), Math.round(q.y), q.s, q.s); } this.fx = this.fx.filter((q) => q.t > 0); x.globalAlpha = 1;
    // stofjes in het lamplicht
    for (let i = 0; i < 14; i++) { const a = (i * 83.7 + t * (3 + i % 4)) % TW, b = TH * 0.5 + Math.sin(i * 2.3 + t * 0.21) * TH * 0.42; x.globalAlpha = 0.14 + 0.12 * Math.sin(t * 1.3 + i * 1.9); x.fillStyle = '#fff0c0'; x.fillRect(Math.round(a), Math.round(b), 1, 1); } x.globalAlpha = 1;
  }
  vonk(x, y, kl, n, v, t) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, q = v * (0.3 + Math.random()); this.fx.push({ x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q, g: 0, t: t * (0.5 + Math.random() * 0.7), c: kl[i % kl.length], s: Math.random() < 0.3 ? 2 : 1 }); } }
  confetti(n) { for (let i = 0; i < n; i++) this.fx.push({ x: Math.random() * TW, y: -30 - Math.random() * 90, vx: (Math.random() - 0.5) * 60, vy: 60 + Math.random() * 60, g: 150, t: 2 + Math.random() * 1.5, c: ['#ffd838', '#ff70c0', '#58e8ff', '#68ff80', '#ffffff'][i % 5], s: 2 }); }
  // een bal als echte bol: nummer, streep en stippen draaien mee, de lampen boven de tafel spiegelen erin
  balbeeld(b, sleutel, altijd = false) {
    const q = this.vers[sleutel] ||= { c: canvas(17, 17), k: '' }, k = `${b.r[0].toFixed(3)},${b.r[4].toFixed(3)},${b.r[8].toFixed(3)},${b.r[1].toFixed(3)},${b.x | 0},${b.y | 0}`; if (q.k === k && !altijd) return q.c; q.k = k;
    const g = q.c.getContext('2d'), im = this.vel ||= g.createImageData(17, 17), D = im.data, r = b.r, n = b.n, kl = rgb(kleurVan(n)), wit = [246, 240, 220], [lr, lg, lb] = this.glans, hx = (TW / 2 - b.x) / TW * 0.62, hy = (TH / 2 - b.y) / TH * 0.62 - 0.12; D.fill(0);
    for (let j = 0; j < 17; j++) for (let i = 0; i < 17; i++) {
      const u = (i - 8) / 7.25, v = (j - 8) / 7.25, d = u * u + v * v, o = (j * 17 + i) * 4; if (d > 1.24) continue; if (d > 1.02) { D[o] = kl[0] * 0.2; D[o + 1] = kl[1] * 0.2; D[o + 2] = kl[2] * 0.2; D[o + 3] = 175; continue; }
      const z = -Math.sqrt(Math.max(0, 1 - d)), X = r[0] * u + r[3] * v + r[6] * z, Y = r[1] * u + r[4] * v + r[7] * z, Z = r[2] * u + r[5] * v + r[8] * z; let c = kl;
      if (!n) { if (Math.max(Math.abs(X), Math.abs(Y), Math.abs(Z)) > 0.962) c = [214, 40, 40]; } else { if (n > 8 && Math.abs(Y) > 0.56) c = wit; if (Math.abs(Z) > 0.855) c = cijfer(n, X * -Math.sign(Z) * 7.25 + 1.5, Y * 7.25 + 2.5) ? [28, 20, 28] : wit; }
      let l = 0.42 + 0.66 * Math.max(0, -z * 0.86 - v * 0.34 - u * 0.12), s = 0; const a = u - hx, e = v - hy; if (Math.abs(e) < 0.115 && Math.abs(a) < 0.44 && Math.abs(Math.abs(a) - 0.155) > 0.045) s = 0.86; else s = Math.max(0, 0.36 - Math.hypot(a * 0.75, e)) * 0.7; const rf = Math.max(0, d - 0.55) * 0.55 * (0.5 + v * 0.5); if (d > 0.86) l *= 0.8;
      for (let m = 0; m < 3; m++) D[o + m] = Math.min(255, c[m] * l * (1 - rf) + [lr, lg, lb][m] * rf * 1.2 + 255 * s); D[o + 3] = 255;
    } g.putImageData(im, 0, 0); return q.c;
  }
  // waar komt de witte bal terecht als je nu stoot?
  straal(w, h) { const c = Math.cos(h), s = Math.sin(h); let t = 1e9, b = null; for (const q of this.S.T.ballen) if (q.op && q.n) { const dx = q.x - w.x, dy = q.y - w.y, p = dx * c + dy * s, o = Math.abs(dx * s - dy * c); if (p > 0 && o < 2 * R) { const u = p - Math.sqrt(4 * R * R - o * o); if (u < t) { t = u; b = q; } } } const m = Math.min(c > 0 ? (TW - R - w.x) / c : c < 0 ? (R - w.x) / c : 1e9, s > 0 ? (TH - R - w.y) / s : s < 0 ? (R - w.y) / s : 1e9); if (m < t) { t = m; b = null; } t = Math.max(0, t); return { x: w.x + c * t, y: w.y + s * t, t, b }; }
  stippel(x, a, b, h, van, tot, kl, vervaag = false) { const c = Math.cos(h), s = Math.sin(h), loop = (this.t * 14) % 5; for (let i = van + loop; i < tot; i += 5) { x.globalAlpha = vervaag ? 0.95 * (1 - (i - van) / (tot - van)) : 0.85; const p = Math.round(a + c * i), q = Math.round(b + s * i); x.fillStyle = 'rgba(0,10,6,0.5)'; x.fillRect(p + 1, q + 1, 2, 2); x.fillStyle = kl; x.fillRect(p, q, 2, 2); } x.globalAlpha = 1; }
  richtlijn(x, w) {
    if (!w.op) return; const h = this.hoek, q = this.straal(w, h), mag = !q.b || this.S.mag(HANS, q.b.n); this.stippel(x, w.x - 0.5, w.y - 0.5, h, 11, q.t - 7, '#ffffff'); x.strokeStyle = mag ? '#ffffff' : '#ff5848'; x.lineWidth = 1; x.beginPath(); x.arc(Math.round(q.x) + 0.5, Math.round(q.y) + 0.5, 7, 0, 7); x.stroke();
    if (!q.b) return; if (!mag) { x.fillStyle = '#ff5848'; for (let i = -3; i <= 3; i++) { x.fillRect(Math.round(q.x) + i, Math.round(q.y) + i, 1, 1); x.fillRect(Math.round(q.x) + i, Math.round(q.y) - i, 1, 1); } }
    const n = Math.atan2(q.b.y - q.y, q.b.x - q.x), L = [92, 70, 50, 34][this.lvl], d = Math.sin(h - n), k = Math.cos(h - n); this.stippel(x, q.b.x - 0.5, q.b.y - 0.5, n, 9, 9 + L * (0.35 + 0.65 * k), mag ? '#ffe058' : '#ff8070', true); if (Math.abs(d) > 0.12) this.stippel(x, q.x - 0.5, q.y - 0.5, n + Math.sign(d) * Math.PI / 2, 9, 9 + 34 * Math.abs(d), '#a8e8ff', true);
  }
  keus(x, w, dt) { // wie heeft de keu vast, en hoe ver staat hij naar achteren
    const S = this.S, t = this.t; if (this.na) { this.na.t += dt; if (this.na.t < 0.45) { const k = this.na.t; this.keu(x, this.na.x, this.na.y, this.na.h, -14 + k * 60, this.wieKeu(HANS), Math.min(1, (0.45 - k) * 5)); } else this.na = null; }
    if (this.mijn || this.slag) { if (!w.op) return; const h = this.slag ? this.slag.h : this.hoek, k = this.slag ? this.slag.k * (1 - (this.slag.t / 0.08) ** 2) : this.kracht; this.keuh = h; const e = this.ex * 3; this.keu(x, w.x - Math.sin(h) * e, w.y + Math.cos(h) * e, h, 10 + k * 46 + (this.kracht || this.slag ? 0 : Math.sin(t * 2.4) * 1.2), this.wieKeu(HANS)); return; }
    if (S.fase === 'denkt' && this.gast) { const m = this.mikt; let v = 12 + Math.sin(t * 3) * 1.5; if (S.plan && m) { const u = klem((S.denkt - S.mik) / this.gast.tijd, 0, 1), a = klem(u * 2.2, 0, 1); let d = m.naar - m.van; d = Math.atan2(Math.sin(d), Math.cos(d)); this.keuh = m.van + d * a * a * (3 - 2 * a); const kr = S.plan.k; v = u < 0.5 ? 12 : u < 0.93 ? 12 + kr * 46 * ((u - 0.5) / 0.43) + (u < 0.8 ? Math.sin(t * 9) * 2.5 : 0) : 12 + kr * 46 * (1 - (u - 0.93) / 0.07); } else this.keuh += Math.sin(t * 1.7) * dt * 0.5; this.nw = { x: w.x, y: w.y, h: this.keuh, t: 0 }; this.keu(x, w.x, w.y, this.keuh, v, this.gast.k); return; }
    if (this.nw && S.fase === 'rolt') { this.nw.t += dt; const k = this.nw.t; if (k < 0.45) this.keu(x, this.nw.x, this.nw.y, this.nw.h, -12 + k * 60, this.gast.k, Math.min(1, (0.45 - k) * 5)); else this.nw = null; }
  }
  wieKeu(w) { return w === HANS ? (poolstand(this.s, 'anita')[0] ? 'goud' : 'hans') : this.gast.k; }
  keu(x, a, b, h, ver, wie, al = 1) {
    const [licht, donker, ring] = KEU[wie], c = -Math.cos(h), s = -Math.sin(h), n = 196, P = [licht, donker, ring].map(rgb); const teken = (dx, dy, schaduw) => { for (let i = 0; i < n; i += 0.9) { const m = 1.1 + i / n * 2.1, d = ver + i + R * 0.6; for (let q = -m; q <= m; q += 0.8) { const px = Math.round(a + c * d - s * q + dx * (0.6 + i / n)), py = Math.round(b + s * d + c * q + dy * (0.6 + i / n)); if (schaduw) { x.fillRect(px, py, 1, 1); continue; } const u = (-s * q * -0.5 + c * q * -0.85) / m, k = i < 3 ? [90, 160, 230] : i < 7 ? [250, 246, 232] : i > n - 4 ? [30, 24, 28] : (i > 96 && i < 99) || (i > 106 && i < 109) || (i > 182 && i < 186) ? P[2] : i < 104 ? P[0] : (Math.floor(i / 7) + Math.floor(q + 9)) % 5 === 0 && i > 112 && i < 160 ? P[2] : P[1], l = 0.78 + u * 0.55; x.fillStyle = `rgb(${Math.min(255, k[0] * l) | 0},${Math.min(255, k[1] * l) | 0},${Math.min(255, k[2] * l) | 0})`; x.fillRect(px, py, 1, 1); } } };
    x.globalAlpha = al * 0.12; x.fillStyle = '#000408'; teken(4, 8, true); x.globalAlpha = al; teken(0, 0, false); x.globalAlpha = 1;
  }
  // ---------- alles rond de tafel ----------
  T(x, s, a, b, m, kl, kant = 'center', rand = '#1c0810') { x.font = `${m}px "Jersey 15"`; x.textAlign = kant; x.fillStyle = rand; for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1]]) x.fillText(s, a + i, b + j); x.fillStyle = kl; x.fillText(s, a, b); }
  plaat(x, a, b, w, h, kl = '#2c1410', li = '#8c5428') { x.fillStyle = '#0c0406'; x.fillRect(a - 1, b - 1, w + 2, h + 2); x.fillStyle = li; x.fillRect(a, b, w, h); x.fillStyle = '#e0a860'; x.fillRect(a, b, w, 1); x.fillRect(a, b, 1, h); x.fillStyle = kl; x.fillRect(a + 2, b + 2, w - 4, h - 4); }
  kader(x, k, cx, y, aan, dt, i) {
    const s = this.sprong[i] = Math.max(0, this.sprong[i] - dt), a = Math.round(cx - KOPB / 2), b = y - Math.round(Math.abs(Math.sin(s * 12.6)) * 7 * Math.min(1, s * 4)); if (aan) { x.globalCompositeOperation = 'lighter'; const g = x.createRadialGradient(cx, b + 38, 26, cx, b + 38, 66), q = 0.34 + 0.12 * Math.sin(this.t * 4); g.addColorStop(0, `rgba(255,200,80,${q})`); g.addColorStop(1, 'rgba(255,180,60,0)'); x.fillStyle = g; x.fillRect(cx - 66, b - 28, 132, 132); x.globalCompositeOperation = 'source-over'; }
    this.plaat(x, a - 4, b - 4, KOPB + 8, KOPH + 8, '#0c0406', aan ? '#f0b838' : '#7c4c28'); x.drawImage(this.B.kop[k], a, b); if (!aan) { x.fillStyle = 'rgba(16,6,20,0.38)'; x.fillRect(a, b, KOPB, KOPH); }
  }
  rand(x, dt) {
    const S = this.S, k = this.ky, t = this.t, bh = S.klaar ? S.wint === HANS : S.beurt === HANS, st = this.gast ? poolstand(this.s, this.gast.k) : null;
    this.kader(x, 'hans', this.li, k + 43, bh, dt, HANS); this.T(x, 'Frans', this.li, k + 136, 18, bh ? '#ffe058' : '#d8b890'); if (st) this.T(x, `${st[0]} - ${st[1]}`, this.li, k + 29, 22, '#ffffff');
    if (this.gast) { this.kader(x, this.gast.k, this.re, k + 43, !bh, dt, ANDER); this.T(x, this.gast.naam, this.re, k + 136, 18, !bh ? '#ffe058' : '#d8b890'); } else { this.plaat(x, this.re - 36, k + 40, 72, 62); this.T(x, `${S.beurten}`, this.re, k + 74, 30, '#ffffff'); this.T(x, S.beurten === 1 ? 'stoot' : 'stoten', this.re, k + 92, 15, '#d8b890'); }
    this.bak(x, HANS, this.bx + 4, k + 10); if (this.gast) this.bak(x, ANDER, this.bx + BW - 132, k + 10); this.krachtmeter(x); this.effect(x); this.wolk(x, dt);
    // midden boven: wat moet je doen
    this.plaatst = Math.max(0, (this.plaatst || 0) - dt); const mid = this.W / 2, o = S.klaar ? '' : S.fase === 'rolt' ? '' : !bh ? `${this.gast.naam} ${this.gast.k === 'raadslid' && !S.plan ? 'dut in...' : 'mikt...'}` : S.fase === 'plaats' && !S.afstoot ? 'Leg wit neer' : S.over8(HANS) && this.gast ? 'Speel de 8!' : 'Jouw beurt'; if (o) this.T(x, o, mid, k + 26, 22, bh ? (S.over8(HANS) && this.gast && Math.floor(t * 3) % 2 ? '#ff80a0' : '#ffe058') : '#c8b8d8');
    if (this.tipje && bh) { const q = ['Sleep over de tafel om te richten', 'Trek links de keu omlaag en laat los', 'Rechtsonder kies je waar je de bal raakt', 'De witte bal kun je nog verschuiven'][Math.floor(t / 3.2) % 4], kl = Math.min(1, (t % 3.2) * 4, (3.2 - t % 3.2) * 4); x.globalAlpha = kl; x.fillStyle = 'rgba(12,4,8,0.72)'; x.fillRect(mid - 132, this.by + BH - 50, 264, 20); this.T(x, q, mid, this.by + BH - 35, 17, '#ffffff'); x.globalAlpha = 1; }
    if (this.leus) { const q = this.leus; q.t += dt; if (q.t > q.d) this.leus = null; else { const u = Math.min(1, q.t * 7), m = Math.round(34 * (u < 1 ? 1.5 - 0.5 * u : 1)); x.globalAlpha = Math.min(1, u * 1.4, (q.d - q.t) * 5); const y = this.by + 72; x.font = `${m}px "Jersey 15"`; const b = x.measureText(q.s).width / 2 + 18; x.fillStyle = 'rgba(12,4,10,0.62)'; x.fillRect(Math.round(mid - b), y - 28, Math.round(b * 2), 40); x.fillStyle = q.kl; x.fillRect(Math.round(mid - b), y - 28, Math.round(b * 2), 1); x.fillRect(Math.round(mid - b), y + 11, Math.round(b * 2), 1); this.T(x, q.s, mid, y + 3, m, q.kl); x.globalAlpha = 1; } }
  }
  bak(x, wie, a, b) { // houten bakje met de ballen die je nog weg moet spelen
    const S = this.S, g = S.groep[wie], l = !this.gast ? S.T.ballen.filter((q) => q.n && q.op).map((q) => q.n).slice(0, 8) : g === null ? [] : [1, 2, 3, 4, 5, 6, 7].map((n) => (g === 'heel' ? n : n + 8)); this.plaat(x, a, b, 128, 21, '#180a0c');
    for (let i = 0; i < 8; i++) { const cx = a + 9 + i * 15.6 | 0, n = !this.gast ? l[i] : i === 7 ? 8 : l[i]; x.fillStyle = '#0a0406'; x.beginPath(); x.arc(cx + 0.5, b + 10.5, 7, 0, 7); x.fill(); if (!n) { if (this.gast) { x.fillStyle = '#4c2c20'; x.fillRect(cx, b + 10, 1, 1); } continue; } const op = S.T.get(n).op, dof = i === 7 && this.gast && !S.over8(wie); if (!op) { if (i === 7 && S.klaar && S.wint !== wie) continue; x.fillStyle = '#58c878'; for (const [p, q] of [[-3, 0], [-2, 1], [-1, 2], [0, 1], [1, 0], [2, -1], [3, -2]]) x.fillRect(cx + p, b + 10 + q, 1, 2); continue; } if (dof) x.globalAlpha = 0.45; x.drawImage(this.balbeeld({ n, r: FRONT, x: TW / 2, y: TH / 2 }, `h${n}`), cx - 8, b + 2); x.globalAlpha = 1; }
  }
  krachtmeter(x) {
    const m = this.meter, aan = this.mijn, k = this.slag ? this.slag.k * (1 - this.slag.t / 0.08) : this.kracht, y = m.y + 6 + Math.round(k * 30); x.globalAlpha = aan || this.slag ? 1 : 0.45; this.plaat(x, m.x, m.y, 30, m.h, '#180a0c');
    for (let i = 0; i < 24; i++) { const q = i / 24; x.fillStyle = q < k ? (q < 0.4 ? '#68e880' : q < 0.72 ? '#ffd848' : '#ff5848') : '#38201c'; x.fillRect(m.x + 5, m.y + 6 + i * 5, 5, 3); }
    const [li, dk, ri] = KEU[this.wieKeu(HANS)]; for (let j = 0; j < 90; j++) { const w = j < 3 ? 2 : 3 + Math.floor(j / 30); x.fillStyle = j < 2 ? '#58a0e8' : j < 5 ? '#fff8e8' : j < 42 ? li : j < 45 ? ri : j < 84 ? dk : ri; x.fillRect(m.x + 20 - (w >> 1), y + j, w, 1); x.fillStyle = 'rgba(255,255,255,0.35)'; x.fillRect(m.x + 20 - (w >> 1), y + j, 1, 1); }
    if (aan && !k && !this.greep) { const q = Math.floor(this.t * 5) % 6; x.fillStyle = '#ffe058'; for (let i = 0; i < 4; i++) x.fillRect(m.x + 17 + i, m.y + 108 + q + i, 7 - i * 2, 1); } x.globalAlpha = 1;
  }
  effect(x) { // de witte bal van dichtbij: de stip is waar de keu hem raakt
    const e = this.eff; x.globalAlpha = this.mijn ? 1 : 0.45; x.fillStyle = '#0c0406'; x.beginPath(); x.arc(e.x, e.y, e.r + 4, 0, 7); x.fill(); x.fillStyle = '#8c5428'; x.beginPath(); x.arc(e.x, e.y, e.r + 3, 0, 7); x.fill(); x.fillStyle = '#180a0c'; x.beginPath(); x.arc(e.x, e.y, e.r + 1, 0, 7); x.fill();
    this.grotewit ||= (() => { const n = 2 * e.r + 1, c = canvas(n, n), g = c.getContext('2d'); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const u = (i - e.r) / e.r, v = (j - e.r) / e.r, d = u * u + v * v; if (d > 1) continue; const z = Math.sqrt(1 - d), ruw = (((i * 7 + j * 13) % 16) / 16 - 0.5) * 0.06, l = Math.round(klem(0.5 + 0.55 * (z * 0.8 - u * 0.25 - v * 0.42) + ruw, 0.3, 1) * 14) / 14, h = Math.hypot(u + 0.36, (v + 0.5) * 1.6) < 0.2 ? 1 : 0; g.fillStyle = h ? '#ffffff' : `rgb(${250 * l | 0},${242 * l | 0},${224 * l | 0})`; g.fillRect(i, j, 1, 1); } return c; })(); x.drawImage(this.grotewit, e.x - e.r, e.y - e.r);
    x.fillStyle = 'rgba(60,40,40,0.3)'; x.fillRect(e.x - e.r + 5, e.y, 2 * e.r - 9, 1); x.fillRect(e.x, e.y - e.r + 5, 1, 2 * e.r - 9); const a = Math.round(e.x + this.ex * (e.r - 6)), b = Math.round(e.y - this.ey * (e.r - 6)); x.fillStyle = '#5c0c14'; x.beginPath(); x.arc(a + 0.5, b + 0.5, 5, 0, 7); x.fill(); x.fillStyle = '#e83840'; x.beginPath(); x.arc(a + 0.5, b + 0.5, 4, 0, 7); x.fill(); x.fillStyle = '#ffb0a8'; x.fillRect(a - 1, b - 2, 2, 2); x.globalAlpha = 1;
  }
  wolk(x, dt) { // wat de tegenstander roept, onder het portret
    const q = this.tekst; if (!q) return; q.t += dt; if (q.t > 3.4 && !this.S.klaar) { this.tekst = null; return; } x.font = '15px "Jersey 15"'; const br = Math.min(84, 2 * (this.W - this.re) - 8), l = []; for (const w of q.s.split(' ')) { const p = l.length ? `${l[l.length - 1]} ${w}` : w; if (l.length && x.measureText(p).width <= br - 8) l[l.length - 1] = p; else l.push(w); }
    const b = Math.ceil(Math.max(...l.map((s) => x.measureText(s).width))) + 12, h = l.length * 13 + 9, a = Math.round(this.re - b / 2), y = this.ky + 148, u = Math.min(1, q.t * 8); x.globalAlpha = Math.min(1, u, this.S.klaar ? 1 : (3.4 - q.t) * 4); x.fillStyle = '#1c0810'; x.fillRect(a - 1, y, b + 2, h); x.fillRect(a, y - 1, b, h + 2); x.fillStyle = '#fff8e4'; x.fillRect(a, y, b, h); for (let i = 0; i < 6; i++) { x.fillStyle = '#1c0810'; x.fillRect(this.re - 7 + i, y - 1 - i, 13 - 2 * i, 1); x.fillStyle = '#fff8e4'; if (i < 5) x.fillRect(this.re - 5 + i, y - i, 9 - 2 * i, 1); } x.fillStyle = '#4c1c18'; x.textAlign = 'center'; l.forEach((s, i) => x.fillText(s, this.re, y + 13 + i * 13)); x.globalAlpha = 1;
  }
  // ---------- kiesscherm en eindscherm ----------
  tekenKies(x, dt) {
    x.drawImage(this.fond, 0, 0); x.fillStyle = 'rgba(14,5,12,0.74)'; x.fillRect(0, 0, this.W, this.H); const k = this.ky, m = Math.round(this.W / 2), s = this.s, t = this.t; this.T(x, 'Wie daag je uit?', m, k + 21, 28, '#ffe058'); this.schud = Math.max(0, (this.schud || 0) - dt);
    GASTEN.forEach((q, i) => {
      const [a0, b, w, h] = this.kaart(i), aan = i === this.kr, open = this.vrij(i), st = poolstand(s, q.k), a = a0 + (aan && this.schud ? Math.round(Math.sin(t * 60) * 3) : 0); if (aan) { x.fillStyle = `rgba(255,208,72,${0.32 + 0.14 * Math.sin(t * 4)})`; x.fillRect(a - 4, b - 4, w + 8, h + 8); } this.plaat(x, a, b, w, h, aan ? '#5c2414' : '#2c1410', aan ? '#ffc840' : '#8c5428');
      x.drawImage(this.B.kop[q.k], 0, 0, KOPB, 66, a + 10, b + 5, KOPB, 66); if (!open) { x.fillStyle = 'rgba(12,5,14,0.86)'; x.fillRect(a + 10, b + 5, KOPB, 66); const cx = a + 42, cy = b + 40; x.fillStyle = '#e0a840'; x.fillRect(cx - 9, cy - 3, 18, 14); x.fillStyle = '#fff0b0'; x.fillRect(cx - 9, cy - 3, 18, 1); x.fillStyle = '#3c1c10'; x.fillRect(cx - 1, cy + 2, 3, 5); x.strokeStyle = '#c8ccd8'; x.lineWidth = 3; x.beginPath(); x.arc(cx, cy - 4, 6, Math.PI, 0); x.stroke(); }
      this.T(x, q.naam, a + w / 2, b + 84, 16, open ? '#ffffff' : '#9c8478'); this.T(x, st[0] || st[1] ? `${st[0]} - ${st[1]}` : open ? 'Nieuw' : `${i + 1}`, a + w / 2, b + 98, 15, st[0] ? '#78e890' : open ? '#ffe058' : '#7c645c'); if (st[0]) ster(x, 'klein', 0, a + w - 12, b + 11);
    });
    const q = GASTEN[this.kr], open = this.vrij(this.kr), K = this.knoppen(); this.T(x, open ? q.stijl : `Versla eerst ${GASTEN[this.kr - 1].naam}`, m - 8, k + 265, 19, '#ffffff'); this.T(x, `Drie sterren: ${q.naam} heeft nog ${q.nog} ${q.nog === 1 ? 'bal' : 'ballen'}`, m - 8, k + 280, 14, '#d8b890');
    for (const [n, tx, go] of [['oefen', 'Oefenen', false], ['speel', 'Spelen', true]]) { const [a, b, w, h] = K[n]; x.globalAlpha = go && !open ? 0.4 : 1; x.fillStyle = '#0c0406'; x.fillRect(a - 1, b - 1, w + 2, h + 3); x.fillStyle = go ? '#1c8844' : '#8c4c20'; x.fillRect(a, b, w, h); x.fillStyle = go ? '#2cb05c' : '#c07838'; x.fillRect(a + 1, b + 1, w - 2, h - 5); x.fillStyle = go ? '#98f0a8' : '#ffd090'; x.fillRect(a + 1, b + 1, w - 2, 1); this.T(x, tx, a + w / 2, b + 20, go ? 24 : 19, '#ffffff'); x.globalAlpha = 1; }
  }
  eind(x, dt) {
    const u = this.uitslag, m = Math.round(this.W / 2), y = this.by; u.t += dt; const wacht = 0.5, t = u.t - wacht; if (t < 0) return; x.fillStyle = `rgba(12,4,12,${Math.min(0.72, t * 3)})`; x.fillRect(this.bx, y - 2, BW, BH + 4); const c = u.kop.startsWith('Tafel') ? 60 : 84; if (this.gast) { sterren(x, t, u.st, { cx: m, cy: y + 52, straal: 90, perfect: u.perfect }); if (u.perfect && !u.regen && t >= REGEN) { u.regen = true; this.g.sound.perfect(); } while (u.klonk < u.st && t > VALT(u.klonk)) { this.g.sound.ster(u.klonk, u.klonk === u.st - 1, LAND(0) - VALT(0)); u.klonk++; } }
    if (t > 0.15) { if (u.perfect && t >= REGEN) perfectTekst(x, t, m, y + c + 30, 40); else this.T(x, u.kop, m, y + c + 30, 40, u.win === false ? '#ff9080' : '#ffe058'); u.regels.forEach((r, i) => this.T(x, r, m, y + c + 52 + i * 18, i === u.regels.length - 1 ? 18 : 19, i === u.regels.length - 1 ? '#ffffff' : '#ffd8a0')); }
  }
}
