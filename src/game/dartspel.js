// Het dartspel in de mancave, een spel in het spel: tekent het bord, de pijlen, het publiek en het scorebord en regelt het mikken.
// Regels: dartregels.js. Beginscherm: dartkeuze.js. Tekening: scripts/darts.py. Geluid: dartgeluid.js. Teksten: dartpraat.js.
import { canvas, hash } from './pix.js';
import { R, RING, VAK, DORP, KEUS, uitgooien, naam, roep, plek, vak, waarde, nieuw, nodig, gooi, volgende, gemiddeld, beurtsom, doel, normaal } from './dartregels.js';
import { DartGeluid } from './dartgeluid.js';
import { Keuze } from './dartkeuze.js';
import { PRAAT } from './dartpraat.js';
import { portrait, hansFace, PASTOOR, ACTIVIST } from './portraits.js';
import { sterren, STERTIJD, VALT, LAND, REGEN, perfectTekst } from './ster.js';
import { CROSS } from './ui.js';
import P from './dartdelen.js';
import muur from '../images/darts/muur.webp';
import dichtbij from '../images/darts/dichtbij.webp';
import pijlen from '../images/darts/pijlen.webp';
import publiek from '../images/darts/publiek.webp';

const MW = 508, MH = 288, BX = 142, PX = 280, PW = 200; // kleinste beeld, midden van het bord, en het scorebord
export const KL = ['#ff5868', '#58b0ff', '#ffd040', '#58e080'];
const FACE = { pastoor: PASTOOR, raadslid: 'Dommelstra', activist: ACTIVIST, henk: 'Henk', anita: 'Anita', manny: 'Manny', patricia: 'Patricia', wong: 'Wong', kwame: 'Kwame', barend: 'Barend' };
const pick = (l) => l[Math.floor(Math.random() * l.length)], klem = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), komma = (n) => n.toFixed(1).replace('.', ',');
export const T = (x, s, a, b, m, kl, kant = 'center', rand = '#1c0c14') => { x.font = `${m}px "Jersey 15"`; x.textAlign = kant; a = Math.round(a); b = Math.round(b); if (kant === 'center') { a -= Math.round(x.measureText(s).width / 2); x.textAlign = 'left'; } if (rand) { x.fillStyle = rand; for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1]]) x.fillText(s, a + i, b + j); } x.fillStyle = kl; x.fillText(s, a, b); };
export const regels = (x, s, w, m = 15) => { x.font = `${m}px "Jersey 15"`; const l = ['']; for (const q of s.split(' ')) { const p = `${l[l.length - 1]} ${q}`.trim(); if (x.measureText(p).width > w && l[l.length - 1]) l.push(q); else l[l.length - 1] = p; } return l; };
// 'Best of 3 sets, 5 legs'
export const formaat = (o) => { const t = o.tel === 'best' ? 'best of' : 'win', n = (k, w) => `${k} ${k === 1 ? w : `${w}s`}`; return o.sets === 1 ? (o.legs === 1 ? 'één leg' : `${t} ${n(o.legs, 'leg')}`) : `${t} ${n(o.sets, 'set')} van ${n(o.legs, 'leg')}`; };

export class Dartspel {
  constructor(g) {
    this.g = g; const el = this.el = document.createElement('div'); el.id = 'fdart'; el.className = 'fl';
    el.innerHTML = `<style>#fdart{position:fixed;inset:0;z-index:16;display:none;background:#140a18;touch-action:none;user-select:none;-webkit-user-select:none}#fdart.show{display:block}#fdart canvas{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated}#fdart .x{position:absolute;right:calc(var(--u)*5);top:calc(var(--u)*5);padding:0;width:calc(var(--u)*24);height:calc(var(--u)*24)}</style><canvas></canvas><button class="wbtn x" aria-label="Stoppen"><span style="width:calc(var(--u)*14);display:block">${CROSS}</span></button>`;
    this.cv = el.querySelector('canvas'); this.x = this.cv.getContext('2d'); document.body.append(el); this.koppen = {}; this.keuze = new Keuze(this);
    el.querySelector('.x').addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); g.klik('dicht'); this.dicht(); });
    const op = (e) => { const r = this.cv.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * this.W, ((e.clientY - r.top) / r.height) * this.H]; };
    el.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); if (!this.B) return; const [a, b] = op(e); this.druk(a, b, e.pointerId); });
    window.addEventListener('pointermove', (e) => { if (this.open && this.hou && this.hou.id === e.pointerId) { const [a, b] = op(e); this.sleep(a, b); } });
    window.addEventListener('pointerup', (e) => { if (this.open && this.hou && this.hou.id === e.pointerId) this.los(); }); window.addEventListener('pointercancel', (e) => { if (this.hou && this.hou.id === e.pointerId) this.hou = null; });
    for (const n of ['keydown', 'keyup']) window.addEventListener(n, (e) => {
      if (!this.open) return; e.stopImmediatePropagation(); const neer = n === 'keydown'; if (e.code === 'Escape') { if (neer) this.dicht(); return; } if (e.ctrlKey || e.metaKey || e.altKey) return; e.preventDefault();
      if (this.fase === 'kies') { if (neer) this.keuze.toets(e); return; } const pijl = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.code]; if (pijl) { this.stuur[e.code] = neer ? pijl : null; return; }
      if (e.code === 'Space' || e.code === 'Enter') { if (neer && !e.repeat) { if (this.fase === 'eind') this.nogeens(); else if (this.mens) this.pak(null, 0, 0); else this.snel = 5; } else if (!neer && this.hou && this.hou.id === null) this.los(); }
    }, true);
    window.addEventListener('blur', () => { this.hou = null; this.stuur = {}; }); window.addEventListener('resize', () => this.open && this.maat()); this.stuur = {};
    document.addEventListener('visibilitychange', () => { if (this.open && this.G) document.hidden ? this.G.c.suspend() : this.G.c.resume(); });
  }
  // ---------- openen en sluiten ----------
  async beeldIn(src) { const i = new Image(); i.src = src; await i.decode(); return i; }
  async laadBeeld() { if (this.B) return; const B = {}; await Promise.all(Object.entries({ muur, dichtbij, pijlen, publiek }).map(async ([k, s]) => { B[k] = await this.beeldIn(s); })); this.B = B; }
  // een gezicht op maat; het plaatje zelf blijft zoals het is, alleen kleiner
  kop(wie, w, h) { const src = wie === 'hans' ? hansFace(false) : portrait(FACE[wie]), k = `${src}:${w}`; if (!src) return null; if (this.koppen[k] === undefined) { this.koppen[k] = null; this.beeldIn(src).then((im) => { const c = canvas(w, h), x = c.getContext('2d'), v = im.height * 0.8, b = v * (w / h), top = im.height > 440 ? im.height * 0.16 : im.height * 0.04; x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; x.drawImage(im, (im.width - b) / 2, top, b, v, 0, 0, w, h); this.koppen[k] = c; }, () => {}); } return this.koppen[k]; }
  // gast = een dorpsgenoot die echt op bezoek is: { wie, bier }
  async start(cb, gast = null) {
    if (this.open) return; this.open = true; this.cb = cb; this.gast = gast; this.uitslag = null; this.g.hud.hideMsg(); this.g.hud._dlgOpen = true; this.g.input.enabled = false; await this.laadBeeld(); if (!this.open) return;
    const s = this.g.sound; s.resume(); this.G = new DartGeluid(s.ctx, s.master, !this.g.music || this.g.music.on); this.G.laad(); this.el.classList.add('show'); this.maat(); this.kiezen();
    let l = performance.now(); const run = (nu) => { if (!this.open) return; this.raf = requestAnimationFrame(run); if (this.hand) return; const dt = Math.min(0.05, (nu - l) / 1000); l = nu; this.beeld(dt); }; this.raf = requestAnimationFrame(run);
  }
  schoon() { this.fx = []; this.zweef = []; this.t = this.t || 0; this.z = 1; this.zd = 1; this.zf = [0, 0]; this.feest = 0; this.ring = { kl: '#ffe8c0', t: 0 }; this.hou = null; this.vlucht = null; this.balk = null; this.praat = null; this.snel = 1; this.schok = 0; this.uitslag = null; this.mikt = [18, -34]; this.stuur = {}; this.oud = []; }
  kiezen() { this.schoon(); this.S = null; this.fase = 'kies'; this.keuze.open(); this.muziek('menu'); }
  dicht() {
    if (!this.open) return; if (this.S && !this.S.klaar) this.bewaar(); this.open = false; cancelAnimationFrame(this.raf); this.el.classList.remove('show'); if (this.G) this.G.stop(); this.G = null; this.hou = null; this.g.hud._dlgOpen = false; this.g.input.enabled = true; this.g.saver.soon(); const u = this.uitslag; this.uitslag = null; this.cb(u);
  }
  bewaar() { const s = this.g.state; if (!this.S || this.S.klaar) { delete s.dartpartij; return; } const c = JSON.parse(JSON.stringify(this.S)); if (c.eind) { volgende(c); this.stand = c; } s.dartpartij = this.stand || c; this.g.saver.soon(); } // een afgemaakte beurt telt mee, een halve begint opnieuw
  maat() { const w = innerWidth, h = innerHeight, z = Math.min(w / MW, h / MH); this.W = Math.round(w / z); this.H = Math.min(410, Math.round(h / z)); this.cv.width = this.W; this.cv.height = this.H; this.x0 = Math.floor((this.W - MW) / 2); this.ny = Math.max(0, Math.floor((this.H - MH) / 2)); this.bx = this.x0 + BX; this.by = this.ny + 139; this.lei = null; }
  geluid(n, d) { if (this.G) this.G.fx(n, d, this.klok ? this.klok() : undefined); } muziek(k) { if (this.G) this.G.muziek(k, this.klok ? this.klok() : undefined); }
  get q() { return this.S.sp[this.S.aan]; } get D() { return DORP.find((d) => d.id === this.q.wie); } get mens() { return this.fase === 'mik' && this.S && !this.q.wie; }

  // ---------- de partij ----------
  begin(spelers, opt, S = null) { this.schoon(); this.S = S || nieuw(spelers, opt); this.lvl = this.g.score.medals('darts'); this.fase = 'voor'; this.ft = S ? 0.6 : 2.6; this.muziek('spel'); if (!S) this.geluid('voor'); }
  nogeens() { const S = this.S; const sp = S.sp.map((q) => ({ n: q.n, wie: q.wie })); this.begin(sp, S.opt); }
  beurt() {
    const S = this.S, q = this.q; this.stand = JSON.parse(JSON.stringify(S)); this.bewaar(); this.fase = 'mik'; this.snel = 1; this.oud = []; this.ring = { kl: KL[S.aan], t: 0 }; this.geluid('beurt', { i: S.aan });
    if (S.sp.length > 1) this.balk = { s: q.n, u: `nog ${q.rest}`, kl: KL[S.aan], t: 0, d: 1 }; this.richt();
  }
  // elke pijl begint je hand ergens anders, dus je moet echt zelf mikken
  richt() { const D = this.D, a = Math.random() * 6.28, d = 24 + Math.random() * 20; const h = D ? doel(this.S, D) : this.raad(); const [x, y] = plek(h); this.mikt = [klem(x + Math.cos(a) * d, -118, 118), klem(y + Math.sin(a) * d, -118, 118)]; this.wt = Math.random() * 9; if (D) { const n = D.s; this.ai = { t: 0, van: [...this.mikt], naar: [x, y], land: [x + normaal() * n, y + normaal() * n], duur: this.S.worp.length ? 0.75 + Math.random() * 0.3 : 1.15, dut: D.id === 'raadslid' && !this.S.worp.length && Math.random() < 0.45 ? 1.7 : 0 }; if (this.ai.dut) this.geluid('snurk'); } }
  raad() { const S = this.S, w = uitgooien(this.q.rest, 3 - S.worp.length, S.opt.uit === 'dubbel'); return w ? w[0] : { n: 20, m: 3 }; }
  get stil() { return 10 * (1 + (this.lvl || 0) * 0.1); }
  onrust(h) { const r = this.stil; return h < 0.85 ? 25 + (r - 25) * (1 - (1 - h / 0.85) ** 2) : h < 2.5 ? r : Math.min(20, r + (h - 2.5) * 7); }
  zwaai(h) { const t = this.t + this.wt, a = h < 2.5 ? 2.6 : 2.6 + (h - 2.5) * 3; return [Math.sin(t * 1.9) * a + Math.sin(t * 3.7 + 1) * a * 0.4, Math.cos(t * 1.6 + 2) * a + Math.sin(t * 4.3) * a * 0.4]; }
  druk(a, b, id) {
    if (this.fase === 'kies') { this.keuze.tik(a - this.x0, b - this.ny); return; }
    if (this.fase === 'eind') { const k = (this.knoppen || []).find((q) => a >= q.x - 2 && a <= q.x + q.w + 2 && b >= q.y - 2 && b <= q.y + q.h + 2); if (k && this.uitslag.t > 0.6) { this.g.klik('tik'); k.fn(); } return; }
    if (this.mens) this.pak(id, a, b); else if (this.fase === 'voor') this.ft = Math.min(this.ft, 0.15); else this.snel = 5;
  }
  pak(id, a, b) { if (this.hou) return; this.hou = { id, a, b, t: 0, spoor: [] }; this.geluid('hou'); }
  sleep(a, b) { const h = this.hou, k = 0.8; this.mikt = [klem(this.mikt[0] + (a - h.a) * k, -124, 124), klem(this.mikt[1] + (b - h.b) * k, -124, 124)]; h.a = a; h.b = b; }
  // loslaten = gooien. Je vinger verschuift altijd een beetje bij het optillen, dus telt de plek van net daarvoor
  los() {
    const h = this.hou; this.hou = null; if (!h || this.fase !== 'mik') return; if (h.t < 0.16) { this.hint = 2.5; return; } const nu = h.spoor.find((q) => q.t >= h.t - 0.06) || { p: this.mikt, z: this.zwaai(h.t) }, r = this.onrust(h.t) * Math.sqrt(Math.random()), w = Math.random() * 6.28;
    this.gooien(nu.p[0] + nu.z[0] + Math.cos(w) * r, nu.p[1] + nu.z[1] + Math.sin(w) * r);
  }
  gooien(x, y) { // spannend = met deze pijl kan de leg uit, of er kan 180 komen
    const S = this.S, q = this.q, som = beurtsom(S), een = uitgooien(q.rest, 1, S.opt.uit === 'dubbel'), raak = een && Math.hypot(...plek(een[0]).map((v, i) => v - [x, y][i])) < 22, span = raak || (som === 120 && S.worp.length === 2 && Math.hypot(x, y + 60) < 20);
    this.fase = 'vlieg'; this.vlucht = { x, y, u: 0, d: span ? 0.85 : 0.3, k: S.aan, span, v: S.worp.length, van: [klem(this.mikt[0], -60, 60) * 0.4 + 26, 150] }; if (span) { this.zd = 2; this.zf = [x, y]; this.geluid('hart'); } this.geluid('gooi');
  }
  land() {
    const S = this.S, v = this.vlucht, q = this.q, wie = q.wie; this.vlucht = null; const u = gooi(S, v.x, v.y), h = u.h; this.pt = 0.3; this.schok = h.m ? 1.6 : 2.4; const d = this.dichtst(v.x, v.y);
    this.geluid(h.m || Math.hypot(v.x, v.y) < 124 ? 'raak' : 'mis', h); if (d < 1.1 && h.m) this.geluid('draad'); this.spat(v.x, v.y, h.m ? ['#f0dca8', '#c8b080', '#ffffff'] : ['#a87048', '#6c4028'], 6 + h.m * 2, 60);
    const groot = h.m === 3 || h.n === 25 || (h.m === 2 && u.soort !== 'beurt' && u.soort !== 'pijl'); this.zweef.push({ s: h.m ? roep(h) : 'Mis!', x: v.x, y: v.y - 10, t: 0, g: groot, kl: !h.m ? '#b8a8c0' : h.m === 3 ? '#ffd040' : h.m === 2 ? '#80f0a0' : '#ffffff' }); if (groot) { this.spat(v.x, v.y, ['#ffe860', '#ffffff', KL[v.k]], 14, 120); this.ring.t = 0.5; }
    this.fase = 'na'; this.ft = v.span ? 1.1 : 0.32; const P_ = wie && PRAAT[wie], zeg = (w, s) => { if (w && s) this.praat = { wie: w, s, t: 0 }; }, ander = S.sp.find((p) => p.wie && p !== q);
    if (u.soort === 'pijl') return; const D = u.som;
    if (u.soort === 'kapot') { this.ft = 1.9; this.balk = { s: 'KAPOT!', u: q.rest - 0 === S.voor ? `terug naar ${S.voor}` : '', kl: '#ff4048', t: 0, d: 1.8 }; this.ring = { kl: '#ff3040', t: 1.5 }; this.geluid('kapot'); if (P_) zeg(wie, pick(P_.kapot)); return; }
    if (u.soort === 'beurt') {
      this.ft = D >= 100 ? 2.1 : v.span ? 1.7 : 1.15; this.geluid('krijt'); if (D >= 60) this.balk = { s: `${D}!`, u: D === 180 ? 'DRIE KEER TRIPEL 20' : D >= 140 ? 'WAT EEN BEURT' : D >= 100 ? 'EEN TON!' : '', kl: KL[S.aan], t: 0, d: D === 180 ? 3.2 : D >= 100 ? 1.9 : 1 };
      if (D === 180) { this.ft = 3.4; this.feest = 3.4; this.confetti(90); this.ring = { kl: '#ffd040', t: 3 }; this.geluid('max'); } else if (D >= 100) { this.feest = 1.6; this.ring.t = 1.2; this.geluid('ton', { som: D }); } else if (v.span) this.geluid('ach');
      if (P_) { if (D >= 100) zeg(wie, pick(P_.goed)); else if (D < 20) zeg(wie, pick(P_.zwak)); } else if (D >= 100 && ander) zeg(ander.wie, pick(PRAAT[ander.wie].jij)); return;
    }
    // uitgegooid
    this.ft = u.soort === 'partij' ? 3.2 : 3; this.feest = 3; this.ring = { kl: '#ffd040', t: 2.8 }; this.confetti(u.soort === 'partij' ? 130 : 50); this.geluid(u.soort === 'partij' ? 'partij' : 'leg'); this.balk = { s: u.soort === 'partij' ? 'GAME, SHOT EN DE PARTIJ!' : u.soort === 'set' ? 'GAME, SHOT EN DE SET!' : 'GAME, SHOT!', u: `${q.n} gooit ${S.voor} uit`, kl: KL[S.aan], t: 0, d: 2.8 }; if (P_) zeg(wie, u.soort === 'partij' ? P_.wint : pick(P_.leg)); else if (ander && u.soort === 'partij') zeg(ander.wie, PRAAT[ander.wie].verliest); if (u.soort === 'partij') { this.stand = null; this.bewaar(); }
  }
  dichtst(x, y) { const r = Math.hypot(x, y), w = (((Math.atan2(x, -y) * 180) / Math.PI + 369) % 18), a = Math.min(w, 18 - w) * 0.01745 * r; return Math.min(r > R * RING.bull && r < R ? a : 9, ...Object.values(RING).map((k) => Math.abs(r - k * R)), Math.abs(r - R)); }
  na() {
    const S = this.S; if (S.klaar) { this.einde(); return; } this.zd = 1; if (!S.eind) { this.fase = 'mik'; this.richt(); return; }
    this.oud = S.worp.map((h) => ({ ...h, k: S.aan, t: 0.3 })); this.geluid('pak', { n: S.worp.length }); volgende(S); this.beurt();
  }
  // sterren, munten en record gaan door dezelfde molen als bij de andere spelletjes. De eerste speler telt, dat is de baas van de mancave
  einde() {
    const S = this.S, ik = S.sp[0], g = this.g, s = g.state, st = ik.st, gem = gemiddeld(ik), won = S.wint === 0, D = Math.max(-1, ...S.sp.map((q) => DORP.findIndex((d) => d.id === q.wie))), k = 1 + this.lvl * 0.1, telt = !ik.wie && (won || st.d >= 9); this.zd = 1; this.fase = 'eind'; this.balk = null;
    const n = !telt ? 0 : Math.max([25, 45, 65].filter((v) => gem >= v * k).length, won && D >= 0 ? (D >= 7 ? 3 : D >= 3 ? 2 : 1) : 0), w = telt ? g.score.look('darts', n, st.hoog) : { coins: 0 }; const perfect = n === 3 && st.max > 0; if (telt) g.score.award('darts', n, st.hoog, false, perfect); // perfect: drie sterren met een 180 erin
    if (telt) { const r = s.dartrec || {}; s.dartrec = { hoog: Math.max(r.hoog || 0, st.hoog), uit: Math.max(r.uit || 0, st.uit), max: (r.max || 0) + st.max, gem: Math.max(r.gem || 0, Math.round(gem * 10) / 10) }; if (won) { s.dartwinst = { ...s.dartwinst }; for (const q of S.sp) if (q.wie) s.dartwinst[q.wie] = (s.dartwinst[q.wie] || 0) + 1; } }
    g.saver.soon(); this.uitslag = { n: st.hoog, st: n, perfect, munten: w.coins, record: w.record, won, wint: S.sp[S.wint].n, tegen: S.sp.filter((q) => q.wie).map((q) => q.n), solo: S.sp.length === 1, t: 0, klonk: 0 }; this.muziek('menu');
  }
  spat(x, y, kl, n, v) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, q = v * (0.3 + Math.random() * 0.8); this.fx.push({ x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q - 20, g: 190, t: 0.3 + Math.random() * 0.4, c: kl[i % kl.length], s: Math.random() < 0.4 ? 2 : 1 }); } }
  confetti(n) { for (let i = 0; i < n; i++) this.fx.push({ x: (Math.random() - 0.5) * 330, y: -150 - Math.random() * 150, vx: 0, vy: 60 + Math.random() * 80, g: 30, t: 3.6, c: ['#ffd040', '#ff5868', '#58b0ff', '#58e080', '#ffffff'][i % 5], s: 2, w: Math.random() * 6 }); }

  // ---------- een beeldje ----------
  beeld(dt) {
    const x = this.x; this.t += dt; this.stap(dt); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.imageSmoothingEnabled = false;
    this.z += (this.zd - this.z) * Math.min(1, dt * (this.zd > this.z ? 7 : 6)); if (Math.abs(this.z - this.zd) < 0.02) this.z = this.zd; this.schok = Math.max(0, this.schok - dt * 14); const sx = Math.round(Math.sin(this.t * 80) * this.schok * 0.6), sy = Math.round(this.schok * 0.6);
    x.save(); x.beginPath(); x.rect(0, 0, this.W, this.H); x.clip(); this.wand(x, dt, sx, sy); x.restore(); this.publiek(x, dt);
    if (this.fase === 'kies') { x.fillStyle = 'rgba(16,6,20,0.62)'; x.fillRect(0, 0, this.W, this.H); x.save(); x.translate(this.x0, this.ny); this.keuze.teken(x, dt); x.restore(); return; }
    if (this.mens) this.hand_(x); if (this.vlucht && this.z < 1.05) this.vlieg(x, 1); this.bord(x, dt); if (this.fase === 'voor') this.voorstel(x); this.strook(x, dt); if (this.uitslag) this.slot(x, dt);
  }
  stap(dt) {
    const S = this.S; if (!S || this.fase === 'kies') return; const d = dt * (this.snel > 1 && this.S.sp[S.aan].wie ? this.snel : 1); this.hint = Math.max(0, (this.hint || 0) - dt); if (this.praat && (this.praat.t += dt) > 5) this.praat = null;
    if (this.fase === 'voor') { this.ft -= dt; if (this.ft <= 0) { this.beurt(); const w = S.sp.find((q) => q.wie); if (w && !this.S.worp.length && S.nr === 1 && !w.st.d) this.praat = { wie: w.wie, s: PRAAT[w.wie].hoi, t: 0 }; } }
    else if (this.fase === 'mik' && this.D) { const A = this.ai; if (A.dut > 0) { A.dut -= d; return; } A.t += d; const k = klem(A.t / A.duur), e = 1 - (1 - k) ** 3, z = this.zwaai(1); this.mikt = [A.van[0] + (A.naar[0] - A.van[0]) * e + z[0], A.van[1] + (A.naar[1] - A.van[1]) * e + z[1]]; if (A.t > A.duur + 0.18) this.gooien(...A.land); }
    else if (this.fase === 'mik') { const p = Object.values(this.stuur).filter(Boolean); for (const [a, b] of p) { const v = this.hou ? 46 : 90; this.mikt = [klem(this.mikt[0] + a * v * dt, -124, 124), klem(this.mikt[1] + b * v * dt, -124, 124)]; } const h = this.hou; if (h) { const w = h.t; h.t += dt; if (w < 0.85 && h.t >= 0.85) this.geluid('stil'); h.spoor.push({ t: h.t, p: [...this.mikt], z: this.zwaai(h.t) }); if (h.spoor.length > 14) h.spoor.shift(); } }
    else if (this.fase === 'vlieg') { const v = this.vlucht, w = v.u; v.u += d / v.d; if (v.span && w < 0.5 && v.u >= 0.5) this.geluid('hart'); if (v.u >= 1) this.land(); }
    else if (this.fase === 'na') { this.ft -= d; this.pt = Math.max(0, this.pt - dt); if (this.ft <= 0) this.na(); }
  }
  deel(x, n, a, b, z = 1) { const [i, j, w, h, ox, oy] = P[n]; x.drawImage(this.B.pijlen, i, j, w, h, a - ox * z, b - oy * z, w * z, h * z); }
  wand(x, dt, sx, sy) {
    const B = this.B, z = this.z, k = (z - 1), fx = this.zf[0] * k, fy = this.zf[1] * k, bx = this.bx, by = this.by; x.translate(bx + sx, by + sy); if (z !== 1) { x.translate(-Math.round(fx), -Math.round(fy)); x.scale(z, z); }
    x.drawImage(B.muur, -300, -210); if (z > 1.05) x.drawImage(B.dichtbij, -150, -150, 300, 300); this.lampring(x, dt);
    if (this.mens && !this.vlucht) { const S = this.S, w = uitgooien(this.q.rest, 3 - S.worp.length, S.opt.uit === 'dubbel'); if (w) this.wijs(x, w[0]); }
    const fijn = z > 1.4, m = fijn ? 0.5 : 1, s = fijn ? 2 : 1; const L = [...(this.S ? this.S.worp.map((h, i) => ({ ...h, k: this.S.aan, i })) : [])];
    for (const h of L) { x.globalAlpha = 0.34; this.deel(x, `sch${s}${h.i % 3}`, Math.round(h.x), Math.round(h.y), m); } x.globalAlpha = 1;
    L.forEach((h, i) => { const tr = i === L.length - 1 && this.pt > 0 ? Math.sin(this.pt * 70) * this.pt * 7 : 0; if (tr) { x.save(); x.translate(Math.round(h.x), Math.round(h.y)); x.rotate(tr * 0.05); this.deel(x, `in${s}${h.i % 3}${h.k}`, 0, 0, m); x.restore(); } else this.deel(x, `in${s}${h.i % 3}${h.k}`, Math.round(h.x), Math.round(h.y), m); });
    this.oud = this.oud.filter((h) => (h.t -= dt) > 0); this.oud.forEach((h, i) => { x.globalAlpha = h.t / 0.3; this.deel(x, `in1${i % 3}${h.k}`, Math.round(h.x), Math.round(h.y + (0.3 - h.t) * 120)); }); x.globalAlpha = 1; if (this.vlucht && z >= 1.05) this.vlieg(x, 0);
    for (const q of this.fx) { q.t -= dt; q.vy += q.g * dt; if (q.w !== undefined) { q.vx = Math.sin(this.t * 4 + q.w) * 26; q.vy = Math.min(q.vy, 120); } q.x += q.vx * dt; q.y += q.vy * dt; x.globalAlpha = Math.min(1, q.t * 4); x.fillStyle = q.c; x.fillRect(Math.round(q.x), Math.round(q.y), q.s + (q.w !== undefined && Math.sin(this.t * 9 + q.w) > 0 ? 1 : 0), q.s); } this.fx = this.fx.filter((q) => q.t > 0); x.globalAlpha = 1;
    this.zweef = this.zweef.filter((q) => (q.t += dt) < 1); for (const q of this.zweef) { x.globalAlpha = Math.min(1, (1 - q.t) * 4); T(x, q.s, klem(q.x, -100, 100), z > 1.4 ? Math.max(q.y - q.t * 24, (22 - by + fy) / z) : q.y - q.t * 24, z > 1.4 ? 15 : q.g ? 30 : 22, q.kl); } x.globalAlpha = 1;
    if (this.fase === 'mik' && !(this.ai && this.D && this.ai.dut > 0)) this.vizier(x); if (this.fase === 'mik' && this.D && this.ai.dut > 0) T(x, 'Zzz...', 40, 60 - Math.sin(this.t * 3) * 4, 30, '#b8d0ff');
    if (z === 1 && this.fase === 'mik' && this.mens) { const S = this.S, nieuweling = this.q.st.d < 6 && !this.g.score.rec('darts').best; const onder = this.mikt[1] < 20 ? 58 : -92, vak_ = (h) => { x.fillStyle = 'rgba(16,6,20,0.84)'; x.fillRect(-108, onder, 216, h); x.fillStyle = KL[S.aan]; x.fillRect(-108, onder, 216, 1); }; if ((nieuweling || this.hint > 0) && !this.hou) { vak_(36); T(x, 'Houd vast en sleep om te mikken.', 0, onder + 15, 15, '#ffffff'); T(x, 'Laat los als de cirkel klein is!', 0, onder + 30, 15, '#ffe058'); } else if (nieuweling && this.hou) { vak_(22); T(x, this.hou.t < 0.85 ? 'Wacht tot je hand stil is...' : this.hou.t < 2.5 ? 'Nu! Laat los' : 'Je hand wordt moe', 0, onder + 16, 15, this.hou.t < 0.85 || this.hou.t > 2.5 ? '#ffffff' : '#80ff98'); } }
  }
  lampring(x, dt) { // ledring om het bord: rustig wit, met de kleur van wie er gooit, en feest bij een ton
    const q = this.ring; q.t = Math.max(0, q.t - dt); x.save(); x.globalCompositeOperation = 'lighter'; const a = q.t > 0 ? 0.55 + 0.35 * Math.sin(this.t * 22) : 0.3 + 0.05 * Math.sin(this.t * 2); x.strokeStyle = q.kl; for (const [w, k] of [[9, 0.16], [5, 0.3], [2, 0.8]]) { x.globalAlpha = a * k; x.lineWidth = w; x.beginPath(); x.arc(0, 0, 129, 0, 7); x.stroke(); }
    if (q.t > 0.6) for (let i = 0; i < 24; i++) { const h = i * 0.2618 + this.t * 4; x.globalAlpha = i % 3 ? 0.25 : 1; x.fillStyle = '#ffffff'; x.fillRect(Math.round(Math.cos(h) * 129) - 1, Math.round(Math.sin(h) * 129) - 1, 3, 3); } x.restore();
  }
  wijs(x, h) { const [a, b] = h.n === 25 ? [0, h.m === 2 ? RING.roos : RING.bull] : h.m === 2 ? [RING.d0, 1] : h.m === 3 ? [RING.t0, RING.t1] : [RING.t1, RING.d0], w = VAK.indexOf(h.n) * 18, g = (v) => ((v - 90) * Math.PI) / 180; x.save(); x.globalCompositeOperation = 'lighter'; x.globalAlpha = 0.28 + 0.2 * Math.sin(this.t * 5); x.fillStyle = '#ffe870'; x.beginPath(); if (h.n === 25) x.arc(0, 0, b * R, 0, 7); else { x.arc(0, 0, b * R, g(w - 9), g(w + 9)); x.arc(0, 0, a * R, g(w + 9), g(w - 9), true); } x.fill(); x.restore(); }
  vizier(x) {
    const h = this.hou, ai = !!this.D, t = h ? h.t : ai ? 1 : 0, z = h ? this.zwaai(t) : [0, 0], a = Math.round(this.mikt[0] + z[0]), b = Math.round(this.mikt[1] + z[1]), r = ai ? 7 : h ? this.onrust(t) : 12 + Math.sin(this.t * 3) * 2, goed = h && t >= 0.85 && t < 2.5, kl = ai ? KL[this.S.aan] : goed ? '#70ff90' : h && t >= 2.5 ? '#ff8060' : '#ffffff'; x.globalAlpha = h || ai ? 1 : 0.65;
    const n = Math.max(16, Math.round(r * 2.4)); for (const [o, k] of [[1, 'rgba(16,4,16,0.75)'], [0, kl]]) { x.fillStyle = k; for (let i = 0; i < n; i++) { const w = (i / n) * 6.2832 + this.t * 0.6; x.fillRect(Math.round(a + Math.cos(w) * r) + o - 1, Math.round(b + Math.sin(w) * r) + o - 1, 2, 2); } for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (let q = 3; q < 8; q++) x.fillRect(a + i * q + o, b + j * q + o, 1, 1); } x.fillStyle = '#ff3850'; x.fillRect(a - 1, b, 3, 1); x.fillRect(a, b - 1, 1, 3); x.globalAlpha = 1;
  }
  hand_(x) { const h = this.hou, a = klem(this.mikt[0], -60, 60) * 0.4 + 26, trek = h ? Math.min(1, h.t * 3) * 12 : Math.sin(this.t * 2) * 2, laag = klem(this.mikt[1] - 20, 0, 80) * 0.75; this.deel(x, `vl0${this.S.aan}`, Math.round(this.bx + a), Math.round(this.H - 66 + trek + laag)); }
  vlieg(x, los) { const v = this.vlucht, u = klem(v.u), e = 1 - (1 - u) ** 1.7, f = Math.min(8, Math.floor(e * 9)), ox = los ? this.bx : 0, oy = los ? this.by : 0, y0 = los ? this.H - this.by - 60 : 100, boog = Math.sin(u * Math.PI) * 24; const z = los ? 1 : 0.62; this.deel(x, `vl${f}${v.k}`, Math.round(ox + v.van[0] + (v.x - v.van[0]) * e), Math.round(oy + y0 + (v.y - y0) * e - boog), z); }
  publiek(x, dt) { // het dorp kijkt mee vanaf de onderkant; mik je laag, dan bukken ze
    this.feest = Math.max(0, this.feest - dt); const aim = this.fase === 'mik' && this.mikt[1] > 45 || this.z > 1.05, d = this.duik = (this.duik || 0) + ((aim ? 1 : 0) - (this.duik || 0)) * Math.min(1, dt * 6), n = Math.ceil(this.W / 47) + 1; for (let i = 0; i < n; i++) { const s = [2, 0, 4, 9, 5, 1, 6, 3, 8, 7][i % 10], blij = this.feest > 0 && (this.feest > 1 || i % 3), hop = blij ? Math.abs(Math.sin(this.t * 9 + i * 1.7)) * 9 : Math.sin(this.t * 1.3 + i * 2) > 0.92 ? 1 : 0; x.drawImage(this.B.publiek, s * 54, blij ? 62 : 0, 54, 62, i * 47 - 14, Math.round(this.H - (blij ? 47 : 31) - hop + d * 22), 54, 62); }
  }
  // ---------- het scorebord: een krijtbord in een houten lijst ----------
  maakLei(w, h) { const c = canvas(w, h), x = c.getContext('2d'); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const r = Math.min(i, j, w - 1 - i, h - 1 - j), n = hash(i, j, 3), g = hash(i >> 4, j >> 3, 8) * 7 + hash(i >> 1, j, 5) * 5; if (r < 6) { const l = [40, 128, 112, 98, 84, 44][r] + (Math.sin((i > j && r === j) || (h - 1 - j === r) ? i * 0.31 + j : j * 0.31 + i) * 10) + (n - 0.5) * 12, k = r === i || r === j ? 1.12 : 0.8; x.fillStyle = `rgb(${l * 1.18 * k | 0},${l * 0.68 * k | 0},${l * 0.42 * k | 0})`; } else { const s = r < 9 ? -9 : 0; x.fillStyle = `rgb(${26 + g + s | 0},${38 + g + s | 0},${40 + g + s | 0})`; } x.fillRect(i, j, 1, 1); } x.fillStyle = 'rgba(230,240,235,0.035)'; for (let i = 0; i < 26; i++) { const a = hash(i, 1, 9) * (w - 70) + 10, b = hash(i, 2, 9) * (h - 30) + 14; for (let q = 0; q < 50; q++) x.fillRect(a + q | 0, b + q * 0.12 | 0, 1, 5); } return c; }
  lijn(x, a, b, w) { x.fillStyle = 'rgba(232,240,232,0.5)'; for (let i = 0; i < w; i++) if (hash(i, b, 6) > 0.18) x.fillRect(a + i, b + (hash(i >> 4, b, 2) > 0.6 ? 1 : 0), 1, 1); }
  bord(x, dt) {
    const S = this.S, a = this.x0 + PX, y = this.ny + 4, N = S.sp.length, rij = N <= 2 ? 34 : N === 3 ? 27 : 23, sets = S.opt.sets > 1, t = this.t, C = (s, i, j, m, kl, kant) => T(x, s, a + i, y + j, m, kl, kant, null); x.fillStyle = 'rgba(10,4,12,0.45)'; x.fillRect(a + 4, y + 5, PW, 280); x.drawImage(this.lei ||= this.maakLei(PW, 280), a, y);
    C(`${S.opt.start}, ${formaat(S.opt)}`, 100, 21, 15, '#ffe8a8'); C(S.opt.uit === 'dubbel' ? 'Dubbel uit' : 'Alles telt uit', 12, 35, 15, '#88a098', 'left'); if (sets) C('S', 117, 35, 15, '#88a098'); C('L', 135, 35, 15, '#88a098'); this.lijn(x, a + 10, y + 38, 180);
    S.sp.forEach((q, i) => { const j = 40 + i * rij, ik = i === S.aan && !S.klaar || S.klaar && i === S.wint; if (ik) { x.fillStyle = `rgba(255,255,255,${0.09 + 0.03 * Math.sin(t * 4)})`; x.fillRect(a + 8, y + j, 184, rij - 1); } x.fillStyle = KL[i]; x.fillRect(a + 8, y + j, 3, rij - 1); const m = y + j + rij / 2; x.font = '22px "Jersey 15"'; const g = N <= 2 && x.measureText(q.n).width < (sets ? 88 : 104) ? 22 : 15; C(q.n, 15, j + rij / 2 + (g === 22 ? 7 : 5), g, ik ? '#ffffff' : '#b8c8c0', 'left'); if (i === S.legaan && !S.klaar) { x.fillStyle = '#ffe058'; x.fillRect(a + 15, Math.round(m + (g === 22 ? 10 : 8)), 8, 2); } if (sets) C(`${q.set}`, 117, j + rij / 2 + 7, 22, '#e8f0e8'); C(`${q.leg}`, 135, j + rij / 2 + 7, 22, '#e8f0e8'); C(`${q.rest}`, 189, j + rij / 2 + (N <= 2 ? 10 : 7), N <= 2 ? 30 : 22, ik ? '#ffe058' : '#e8f0e8', 'right'); });
    let j = 40 + N * rij + 3; this.lijn(x, a + 10, y + j, 180); if (this.uitslag) { this.cijfers(x, a, y + j + 6); return; }
    // de drie pijlen van deze beurt
    for (let i = 0; i < 3; i++) { const h = S.worp[i], b = a + 10 + i * 45; x.fillStyle = 'rgba(8,14,16,0.55)'; x.fillRect(b, y + j + 7, 42, 25); x.fillStyle = h ? KL[S.aan] : '#4c6060'; x.fillRect(b, y + j + 31, 42, 1); if (h) T(x, naam(h), b + 21, y + j + 26, 22, !h.m ? '#988ca0' : h.m === 3 ? '#ffd040' : h.m === 2 ? '#80f0a0' : '#ffffff', 'center', null); else { const q = P[`los${S.aan}`]; x.globalAlpha = i === S.worp.length ? 1 : 0.55; this.deel(x, `los${S.aan}`, b + 21 - (q[2] >> 1) + q[4], y + j + 19 - (q[3] >> 1) + q[5]); x.globalAlpha = 1; }; }
    T(x, `${S.eind === 'kapot' ? 0 : beurtsom(S)}`, a + 189, y + j + 30, 30, S.eind === 'kapot' ? '#ff6068' : '#ffffff', 'right', null); j += 37;
    const w = !S.eind && uitgooien(this.q.rest, 3 - S.worp.length, S.opt.uit === 'dubbel'); C(S.eind === 'kapot' ? 'Te veel gegooid' : w ? `Uit met ${w.map(naam).join(', ')}` : `Gemiddeld ${komma(gemiddeld(this.q))}`, 100, j + 13, 15, w ? '#ffe058' : '#a8bcb0'); j += 19; this.lijn(x, a + 10, y + j, 180); j += 5;
    // wie is er aan de beurt, met zijn gezicht en wat hij zegt
    const p = this.praat, wie = p ? p.wie : this.q.wie, slot = p ? Math.max(0, S.sp.findIndex((q) => q.wie === wie)) : S.aan, hoog = Math.min(94, 270 - j), br = Math.round(hoog * 0.84); this.gezicht(x, a + 11, y + j, br, hoog, slot); const tx = 17 + br, tw = 174 - br;
    if (p) regels(x, p.s, tw).slice(0, 5).forEach((s, i) => C(p.t > i * 0.12 ? s : '', tx, j + 12 + i * 14, 15, '#ffffff', 'left')); else { const st = this.q.st; [[`Hoogste ${st.hoog || '-'}`, '#e8f0e8'], [`100 of meer: ${st.ton}`, '#e8f0e8'], [`180: ${st.max}`, st.max ? '#ffd040' : '#e8f0e8'], ...(this.q.wie && this.snel === 1 && this.fase === 'mik' ? [['Tik = sneller', '#88a098']] : [])].forEach(([s, kl], i) => C(s, tx, j + 13 + i * 15, 15, kl, 'left')); }
    if (this.gast && this.gast.bier && this.q.wie === this.gast.wie) this.bier(x, a + 178, y + 270);
  }
  gezicht(x, a, b, w, h, i) { const q = this.S.sp[i]; this.lijst(x, a, b, w, h, q.wie || (i === 0 ? 'hans' : null), q.n, KL[i]); }
  lijst(x, a, b, w, h, wie, n, kl) { const im = wie && this.kop(wie, w - 4, h - 4); x.fillStyle = '#100a10'; x.fillRect(a, b, w, h); x.fillStyle = kl; x.fillRect(a + 1, b + 1, w - 2, h - 2); if (im) x.drawImage(im, a + 2, b + 2); else { x.fillStyle = '#2c2038'; x.fillRect(a + 2, b + 2, w - 4, h - 4); T(x, (n || '?')[0], a + w / 2, b + h / 2 + (h > 50 ? 10 : 7), h > 50 ? 30 : 22, kl); } }
  bier(x, a, b) { // het biertje van je bezoek wordt per beurt wat leger
    const S = this.S, q = S.sp.find((p) => p.wie === this.gast.wie), v = Math.max(0, 1 - q.st.d / 45), h = Math.round(15 * v); x.fillStyle = '#201018'; x.fillRect(a - 8, b - 20, 14, 20); x.fillRect(a + 5, b - 15, 5, 11); x.fillStyle = '#d8e8f0'; x.fillRect(a + 6, b - 13, 2, 7); x.fillStyle = '#93a8b4'; x.fillRect(a - 7, b - 19, 12, 18); if (h) { x.fillStyle = '#e8a028'; x.fillRect(a - 6, b - 2 - h, 10, h); x.fillStyle = '#ffd468'; x.fillRect(a - 5, b - 2 - h, 2, h); x.fillStyle = '#fff8e8'; x.fillRect(a - 7, b - 5 - h, 12, 4); } x.fillStyle = '#ffffff'; x.fillRect(a - 6, b - 17, 1, 13);
  }
  cijfers(x, a, y) { const S = this.S, N = S.sp.length, C = (s, i, j, kl, k = 'left') => T(x, s, a + i, y + j, 15, kl, k, null), ko = (i) => 190 - (N - 1 - i) * (N > 2 ? 30 : 40); S.sp.forEach((q, i) => { x.fillStyle = KL[i]; x.fillRect(a + ko(i) - 20, y + 2, 20, 3); }); [['Gemiddeld', (q) => (N > 2 ? Math.round(gemiddeld(q)) : komma(gemiddeld(q)))], ['Hoogste', (q) => q.st.hoog], ['Uitgooi', (q) => q.st.uit || '-'], ['100 en meer', (q) => q.st.ton], ['180', (q) => q.st.max], ['Pijlen', (q) => q.st.d]].forEach(([n, f], j) => { C(n, 12, 20 + j * 16, '#a8bcb0'); S.sp.forEach((q, i) => C(`${f(q)}`, ko(i), 20 + j * 16, i === S.wint ? '#ffe058' : '#ffffff', 'right')); }); const p = this.praat, r = this.g.state.dartrec; if (p) regels(x, p.s, 170).slice(0, 2).forEach((s, i) => C(s, 100, 126 + i * 14, '#ffe8a8', 'center')); else if (r && N < 4) { C(`Je beste beurt ooit: ${r.hoog}`, 100, 126, '#ffe8a8', 'center'); C(`Al ${r.max} keer 180`, 100, 140, '#ffe8a8', 'center'); } }
  // ---------- over het beeld heen ----------
  strook(x, dt) { const q = this.balk; if (!q) return; q.t += dt; if (q.t > q.d) { this.balk = null; return; } const u = Math.min(1, q.t * 7, (q.d - q.t) * 7), h = Math.round((q.u ? 44 : 32) * u), y = this.by - Math.round(h / 2) + (this.z > 1.2 ? 84 : 0), x1 = this.x0 + PX - 4; if (h < 4) return; x.fillStyle = 'rgba(16,6,20,0.86)'; x.fillRect(0, y, x1, h); x.fillStyle = q.kl; x.fillRect(0, y, x1, 2); x.fillRect(0, y + h - 2, x1, 2); if (u < 0.8) return; const s = Math.round((1 - klem(q.t * 6)) * -30); x.font = '30px "Jersey 15"'; const m = x.measureText(q.s).width > 262 ? 22 : 30; T(x, q.s, this.bx + s, y + (q.u ? 24 : 26), m, Math.floor(this.t * 8) % 2 && q.d > 1.7 ? q.kl : '#ffffff'); if (q.u) T(x, q.u, this.bx - s, y + 38, 15, '#ffe8a8'); }
  voorstel(x) { // de spelers stellen zich voor
    const S = this.S, N = S.sp.length, u = klem((2.6 - this.ft) * 3), weg = klem(this.ft * 5); x.globalAlpha = Math.min(u, weg); x.fillStyle = 'rgba(16,6,20,0.8)'; x.fillRect(0, this.by - 74, this.x0 + PX - 4, 148); x.globalAlpha = weg; const w = N > 2 ? 58 : 76, h = N > 2 ? 68 : 90, g = N > 2 ? 9 : 40, b0 = this.bx - (N * w + (N - 1) * g) / 2; S.sp.forEach((q, i) => { const s = Math.round((1 - klem((2.6 - this.ft) * 3 - i * 0.4) ** 0.5) * (i % 2 ? 200 : -200)); this.gezicht(x, Math.round(b0 + i * (w + g)) + s, this.by - 62, w, h, i); T(x, N > 2 ? q.n.split(' ').pop() : q.n, b0 + i * (w + g) + w / 2 + s, this.by - 62 + h + 15, 15, KL[i]); }); if (N === 2) T(x, 'TEGEN', this.bx, this.by - 14, 15, '#ffe058'); T(x, `${S.opt.start}, ${formaat(S.opt)}`, this.bx, this.by + 64, 15, '#ffffff'); x.globalAlpha = 1;
  }
  slot(x, dt) {
    const u = this.uitslag, cx = this.bx, by = this.by; u.t += dt; x.fillStyle = `rgba(16,6,20,${Math.min(0.72, u.t * 2)})`; x.fillRect(0, 0, this.x0 + PX - 4, this.H); if (!(u.perfect && u.t >= REGEN)) T(x, u.solo ? 'Klaar!' : `${u.wint} wint!`, cx, by - 92, 30, KL[this.S.wint]);
    sterren(x, u.t, u.st, { cx, cy: by - 38, straal: 160, perfect: u.perfect }); if (u.perfect) perfectTekst(x, u.t, cx, by - 92, 34); if (u.perfect && !this.klok && !u.regen && u.t >= REGEN) { u.regen = true; this.g.sound.perfect(); } const s = this.g.sound; while (!this.klok && u.klonk < u.st * 2 && u.t >= (u.klonk % 2 ? LAND : VALT)(u.klonk >> 1)) { const i = u.klonk++; s[i % 2 ? 'ster' : 'val'](i >> 1, i === u.st * 2 - 1); }
    if (u.t > STERTIJD) { T(x, u.record ? `Nieuw record: ${u.n} in één beurt!` : `Je hoogste beurt was ${u.n}`, cx, by + 12, 15, '#ffe8a8'); if (u.munten) T(x, `+${u.munten} ${u.munten === 1 ? 'munt' : 'munten'}`, cx, by + 28, 15, '#ffd070'); }
    this.knoppen = [{ s: 'Revanche', kl: 'groen', x: cx - 84, y: by + 40, w: 168, h: 32, m: 22, fn: () => this.nogeens() }, { s: 'Andere partij', x: cx - 84, y: by + 78, w: 96, h: 26, m: 15, fn: () => this.kiezen() }, { s: 'Stoppen', kl: 'rood', x: cx + 18, y: by + 78, w: 66, h: 26, m: 15, fn: () => this.dicht() }]; if (u.t > 0.6) this.knoppen.forEach((k) => knop(x, k));
  }
}
const KNOP = { hout: ['#b06c38', '#e8a860', '#6c3818'], groen: ['#28944c', '#80e898', '#125028'], rood: ['#a83040', '#f08088', '#601420'], aan: ['#f0b838', '#fff0a0', '#98600c'], uit: ['#34444c', '#58707c', '#182428'], leeg: ['#22303a', '#3c505c', '#101a20'] };
export function knop(x, { s, x: a, y: b, w, h, kl = 'hout', m = 15, in: neer }) { const [k, l, d] = KNOP[kl]; x.fillStyle = '#140a10'; x.fillRect(a, b, w, h); x.fillStyle = d; x.fillRect(a + 1, b + 1, w - 2, h - 2); x.fillStyle = k; x.fillRect(a + 1, b + 1 + (neer ? 2 : 0), w - 2, h - 4); x.fillStyle = l; x.fillRect(a + 1, b + 1 + (neer ? 2 : 0), w - 2, 1); if (s) T(x, s, a + w / 2, b + h / 2 + (m > 20 ? 7 : 4) + (neer ? 1 : 0), m, kl === 'uit' ? '#b0c4cc' : '#ffffff', 'center', kl === 'aan' ? '#6c3c08' : '#1c0c14'); }
