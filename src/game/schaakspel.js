// Het schaakbord in De Gouden Puntmuts: tekent het bord en de stukken en regelt het zetten. Kees sneed de stukken zelf; de zwarte zijn van drop.
// Regels: schaakregels.js. Tegenstanders: schaakgasten.js en schaakrobot.js (denkt in schaakwerker.js). Tekening: scripts/schaak.py. Geluid: schaakgeluid.js.
import { canvas } from './pix.js';
import { Partij, KONING, DAME, TOREN, LOPER, PAARD, PION, ENPAS, KORT, LANG, van, naar, promo, soort, kleur, type } from './schaakregels.js';
import { GASTEN, PRAAT } from './schaakgasten.js';
import { kiesZet } from './schaakrobot.js';
import { SchaakGeluid } from './schaakgeluid.js';
import { FIJN, VB, VH, RAND, DIK, SB, SV, AX, AY, SW } from './schaakmaten.js';
import { sterren, ster, VALT, LAND, REGEN, perfectTekst } from './ster.js';
import { hansFace, portrait } from './portraits.js';
import { CROSS } from './ui.js';
import Werker from './schaakwerker.js?worker&inline';
import bBord from '../images/schaak/bord.webp';
import bTafel from '../images/schaak/tafel.webp';
import bStuk from '../images/schaak/stukken.webp';
import bSchaduw from '../images/schaak/schaduw.webp';
import bSpul from '../images/schaak/spul.webp';

const MW = 616, MH = 288, RV = 10, BW = 8 * VB + 2 * RAND, BH = 8 * VH + 2 * RV + DIK, KOPB = 64, KOPH = 75; // kleinste beeld, het bord met rand, en een portret
const KOL = [0, 0, 1, 2, 3, 4, 5], SPUL = { pul: [0, 0, 38, 44], kaars: [38, 0, 30, 62], drop: [68, 0, 50, 30], sok: [118, 0, 44, 34] };
const UITLEG = ['', 'De pion loopt vooruit en slaat schuin', 'Het paard springt in een L, ook over stukken heen', 'De loper gaat schuin, zo ver als je wilt', 'De toren gaat recht, zo ver als je wilt', 'De dame mag alle kanten op, zo ver als je wilt', 'De koning zet één stap, en mag nooit schaak staan'];
const SNEL = 35; // binnen zoveel zetten winnen zonder hulp = perfect
const kies1 = (l) => l[Math.floor(Math.random() * l.length)], klem = (v, a, b) => Math.max(a, Math.min(b, v)), in_ = ([a, b, w, h], x, y, m = 3) => x >= a - m && x <= a + w + m && y >= b - m && y <= b + h + m;
export const schaakstand = (s, k) => (s.schaakbord || {})[k] || [0, 0, 0]; // gewonnen, verloren, remise
const kampioen = (s) => schaakstand(s, 'trui')[0] > 0;

export class Schaakspel {
  constructor(g) {
    this.g = g; const el = this.el = document.createElement('div'); el.id = 'fschaak'; el.className = 'fl';
    el.innerHTML = `<style>#fschaak{position:fixed;inset:0;z-index:16;display:none;background:#10080c;touch-action:none;user-select:none;-webkit-user-select:none}#fschaak.show{display:block}#fschaak canvas{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated}#fschaak .x{position:absolute;right:calc(var(--u)*4);top:calc(var(--u)*4);padding:0;width:calc(var(--u)*24);height:calc(var(--u)*24)}#fschaak .klaar{position:absolute;left:0;right:0;bottom:calc(var(--u)*20);display:none;justify-content:center;gap:calc(var(--u)*8)}#fschaak.uit .klaar{display:flex}</style><canvas></canvas><button class="wbtn x" aria-label="Stoppen"><span style="width:calc(var(--u)*14);display:block">${CROSS}</span></button><div class="klaar"><button class="wbtn go weer">Nog een potje</button><button class="wbtn ander">Iemand anders</button><button class="wbtn weg">Stoppen</button></div>`;
    this.cv = el.querySelector('canvas'); this.x = this.cv.getContext('2d'); document.body.append(el);
    const op = (q, fn) => el.querySelector(q).addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); fn(); });
    op('.x', () => { g.klik('dicht'); this.dicht(); }); op('.weg', () => { g.klik('dicht'); this.dicht(); }); op('.weer', () => { g.klik('tik'); this.begin(); }); op('.ander', () => { g.klik('tik'); this.kiesgast(); });
    const punt = (e) => { const r = this.cv.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * this.W, ((e.clientY - r.top) / r.height) * this.H]; }; this.vinger = null;
    el.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); if (this.vinger !== null || !this.klaar) return; this.vinger = e.pointerId; this.pak(...punt(e)); });
    window.addEventListener('pointermove', (e) => { if (this.open && e.pointerId === this.vinger) this.sleep(...punt(e)); });
    window.addEventListener('pointerup', (e) => { if (e.pointerId !== this.vinger) return; this.vinger = null; if (this.open) this.los(...punt(e)); }); window.addEventListener('pointercancel', (e) => { if (e.pointerId === this.vinger) { this.vinger = null; this.greep = null; } });
    window.addEventListener('keydown', (e) => { if (!this.open) return; e.stopImmediatePropagation(); if (e.code === 'Escape') { this.dicht(); return; } if (!/^(Arrow|Space|Enter)/.test(e.code) || !this.klaar) return; e.preventDefault(); this.toets(e.code); }, true); window.addEventListener('keyup', (e) => { if (this.open) e.stopImmediatePropagation(); }, true);
    window.addEventListener('blur', () => { this.vinger = null; this.greep = null; }); window.addEventListener('resize', () => this.open && this.klaar && this.maat());
    document.addEventListener('visibilitychange', () => { if (this.open && this.G) { const c = this.G.c; document.hidden ? c.suspend() : c.resume(); } });
  }
  // ---------- openen en sluiten ----------
  async laadBeeld() {
    const pl = async (src) => { const i = new Image(); i.src = src; await i.decode(); return i; };
    if (!this.B) { const [bord, tafel, stuk, schaduw, spul] = await Promise.all([bBord, bTafel, bStuk, bSchaduw, bSpul].map(pl)), B = { bord, tafel, stuk, schaduw, spul, kop: {} }; await Promise.all(GASTEN.map(async (q) => { B.kop[q.k] = this.portret(await pl(portrait(q.naam))); })); const c = canvas(stuk.width, stuk.height), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(stuk, 0, 0); this.pix = x.getImageData(0, 0, c.width, c.height); this.B = B; }
    this.B.kop.hans = this.portret(await pl(hansFace(false)));
  }
  portret(i) { const c = canvas(KOPB * FIJN, KOPH * FIJN), x = c.getContext('2d'); x.scale(FIJN, FIJN); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; const h = i.width * KOPH / KOPB; x.drawImage(i, 0, Math.min(8, Math.max(0, i.height - h)), i.width, Math.min(h, i.height), 0, 0, KOPB, KOPH); return c; }
  get s() { return this.g.state; }
  get lvl() { return this.g.score.medals('schaak'); }
  vrij(i) { return i === 0 || schaakstand(this.s, GASTEN[i - 1].k)[0] > 0 || schaakstand(this.s, GASTEN[i].k)[0] > 0; }
  async start(cb) {
    if (this.open) return; this.open = true; this.klaar = false; this.cb = cb; this.laatste = null; this.g.hud.hideMsg(); this.g.hud._dlgOpen = true; this.g.input.enabled = false; await this.laadBeeld(); if (!this.open) return;
    const s = this.g.sound; s.resume(); this.G = new SchaakGeluid(s.ctx, s.master); this.el.classList.add('show'); this.klaar = true; this.kiesgast();
    let l = performance.now(); const run = (nu) => { if (!this.open) return; this.raf = requestAnimationFrame(run); if (this.hand) return; const dt = Math.min(0.05, Math.max(0, nu - l) / 1000); l = nu; this.beeld(dt); }; this.raf = requestAnimationFrame(run);
  }
  dicht() { if (!this.open) return; this.bewaar(); this.vraag++; this.open = false; this.klaar = false; cancelAnimationFrame(this.raf); this.el.classList.remove('show', 'uit'); if (this.G) this.G.stop(); this.G = null; this.vinger = null; this.greep = null; this.P = null; this.g.hud._dlgOpen = false; this.g.input.enabled = true; this.cb(this.laatste); }
  maat() {
    const w = innerWidth, h = innerHeight, z = Math.min(w / MW, h / MH); this.W = Math.round(w / z); this.H = Math.round(h / z); this.cv.width = this.W * FIJN; this.cv.height = this.H * FIJN; this.bx = Math.floor((this.W - BW) / 2); this.ky = Math.max(0, Math.floor((this.H - MH) / 2)); this.by = this.ky + 32; this.ox = this.bx + RAND; this.oy = this.by + RV;
    const q = Math.min(96, this.bx / 2); this.li = Math.round(this.bx - q); this.re = Math.round(this.bx + BW + q); const vel = () => { const c = canvas(this.W * FIJN, this.H * FIJN), x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.scale(FIJN, FIJN); return [c, x]; }, [c, x] = vel(), t = this.B.tafel, tw = t.width / FIJN, th = t.height / FIJN, f = Math.max(1, this.W / tw, this.H / th); x.drawImage(t, Math.round((this.W - tw * f) / 2), Math.round((this.H - th * f) / 2), Math.round(tw * f), Math.round(th * f)); this.kaal = c;
    const [e, y] = vel(); y.drawImage(c, 0, 0, this.W, this.H); for (let i = 9; i > 0; i--) { y.fillStyle = 'rgba(8,2,6,0.1)'; y.fillRect(this.bx - i + 6, this.by - i + 9, BW + 2 * i, BH + 2 * i - 5); } y.drawImage(this.B.bord, this.bx, this.by, BW, BH); this.fond = e;
  }
  geluid(n, d) { if (this.G) this.G.fx(n, d, this.klok ? this.klok() : undefined); }
  // ---------- tegenstander kiezen ----------
  kiesgast() { this.bewaar(); this.vraag = (this.vraag || 0) + 1; this.kies = true; this.P = null; this.el.classList.remove('uit'); this.uitslag = null; this.t = 0; if (this.kr === undefined) { const n = GASTEN.findIndex((q, i) => this.vrij(i) && !schaakstand(this.s, q.k)[0]), o = this.s.schaakpartij; this.kr = o ? Math.max(0, GASTEN.findIndex((q) => q.k === o.k)) : n < 0 ? GASTEN.length - 1 : n; } else if (this.kr + 1 < GASTEN.length && schaakstand(this.s, GASTEN[this.kr].k)[0] && !schaakstand(this.s, GASTEN[this.kr + 1].k)[0]) this.kr++; this.maat(); }
  kaart(i) { const x0 = Math.round(this.W / 2 - 272); return [x0 + (i % 4) * 90, this.ky + 40 + Math.floor(i / 4) * 116, 84, 110]; }
  knoppen() { const a = Math.round(this.W / 2 + 98), k = this.ky, o = !!this.s.schaakpartij; return { wit: [a, k + 154, 56, 24], zwart: [a + 60, k + 154, 56, 24], om: [a + 120, k + 154, 56, 24], speel: [a, k + (o ? 190 : 206), 176, o ? 32 : 40], ...(o ? { verder: [a, k + 230, 176, 32] } : {}) }; }
  get keus() { return this.s.schaakkleur || 'wit'; }
  speel() { if (!this.vrij(this.kr)) { this.g.sound.sfx('bad'); this.schud = 0.3; return; } this.g.klik('tik'); this.begin(); }
  verder() { const o = this.s.schaakpartij; if (!o) return; this.g.klik('tik'); this.kr = Math.max(0, GASTEN.findIndex((q) => q.k === o.k)); this.begin(o); }
  begin(oud = null) {
    this.vraag = (this.vraag || 0) + 1; this.kies = false; this.el.classList.remove('uit'); this.gast = GASTEN[this.kr]; this.uitslag = null; this.t = 0; const s = this.s; if (!oud) { this.ik = this.keus === 'zwart' ? 1 : this.keus === 'wit' ? 0 : s.schaakom ? 1 : 0; if (this.keus === 'om') s.schaakom = !s.schaakom; } else this.ik = oud.kleur;
    this.P = new Partij(oud ? oud.zetten : []); this.hulp = oud ? oud.hulp : 0; this.sel = -1; this.kan = []; this.mv = null; this.fx = []; this.vlucht = []; this.leus = null; this.tekst = null; this.greep = null; this.kroon = null; this.tip = null; this.val = null; this.sprong = [0, 0]; this.zeker = 0; this.denkt = null; this.hop = null; this.regel = null; this.cur = this.ik ? 0x14 : 0x64; this.muis = false; this.zoekt = false; this.laatst = null; this.maat();
    this.roep(oud ? 'We gaan verder' : `Jij speelt met ${this.ik ? 'zwart' : 'wit'}`, 1.7); if (!oud) this.zeg('begin'); this.geluid('opzet', {}); this.bewaar(); this.beurt();
  }
  bewaar() { const s = this.s, P = this.P; if (!P || this.uitslag || this.val || this.kies) return; if (P.zetten.length > 1) s.schaakpartij = { k: this.gast.k, kleur: this.ik, zetten: [...P.zetten], hulp: this.hulp }; else if (P.zetten.length || !s.schaakpartij) delete s.schaakpartij; this.g.saver.soon(); }
  roep(s, t = 1.4, kl = '#ffe058') { this.leus = { s, t: 0, d: t, kl }; } zeg(k) { this.tekst = { s: kies1(PRAAT[this.gast.k][k]), t: 0 }; }
  // ---------- beurten ----------
  get mijn() { const P = this.P; return !!P && !this.mv && !this.val && !this.uitslag && !this.kroon && P.bord.aan === this.ik; }
  vraagZet(P, fn) { // laat iemand nadenken; antwoordt later, tenzij er intussen iets anders gebeurde
    const id = ++this.vraag, zetten = [...this.P.zetten], klaar = (r) => { if (id === this.vraag && this.open && this.P) fn(r); }; if (this.bedenk) { this.bedenk(zetten, P, klaar); return; }
    const zelf = () => setTimeout(() => id === this.vraag && klaar(kiesZet(zetten, { ...P, tijd: Math.min(300, P.tijd) })), 60); if (this.werker === undefined) try { this.werker = new Werker(); } catch { this.werker = null; } if (!this.werker) { zelf(); return; }
    this.werker.onmessage = ({ data }) => data.id === id && klaar(data.r); this.werker.onerror = (e) => { e.preventDefault(); this.werker = null; zelf(); }; this.werker.postMessage({ id, zetten, P: { diep: P.diep, tijd: P.tijd, slord: P.slord, grens: P.grens, mist: P.mist } });
  }
  beurt() {
    const P = this.P; if (P.einde || P.bord.aan === this.ik) return; const q = this.gast, k = 1 - this.lvl * 0.15; this.denkt = { t: 0, min: 0.7 + Math.random() * (q.k === 'knor' ? 1.8 : 0.9), r: null }; if (P.zetten.length > 4 && Math.random() < 0.14) this.zeg('denkt');
    this.vraagZet({ ...q, slord: q.slord * k, grens: q.grens * k, mist: q.mist * k }, (r) => { if (this.denkt) this.denkt.r = r; });
  }
  zet(z, sleep = false) { // een zet op het bord uitvoeren, met beweging
    const P = this.P, b = P.bord, a = van(z), n = naar(z), s = soort(z), weg = s === ENPAS ? n + (b.aan ? -16 : 16) : n, oud = b.b.slice(), p = oud[a]; if (!P.doe(z)) return; const ver = Math.hypot((a & 7) - (n & 7), (a >> 4) - (n >> 4));
    this.mv = { z, a, n, p, oud, weg: oud[weg] ? weg : -1, g: oud[weg], t: 0, d: sleep ? 0.06 : 0.26 + ver * 0.035, hoog: type(p) === PAARD ? 26 : 10 + ver, toren: s === KORT ? [n + 1, n - 1] : s === LANG ? [n - 2, n + 1] : null, sleep }; this.sel = -1; this.kan = []; this.tip = null; this.regel = null; this.laatst = [a, n]; this.zoekt = false;
  }
  geland() {
    const m = this.mv, P = this.P, ik = kleur(m.p) === this.ik; this.mv = null; const [x, y] = this.plek(m.n); this.stof(x, y + 4, m.g ? 9 : 5);
    if (m.g) { this.geluid('slaan', { zwart: kleur(m.g) === 1 }); const w = kleur(m.g), [a, b] = this.plek(m.weg); this.vlucht.push({ p: m.g, x: a, y: b, t: 0 }); this.kruim(a, b - 12, w); if (Math.random() < (type(m.g) === PION ? 0.35 : 0.8)) this.zeg(ik ? 'jij' : 'slaat'); if (w === 1 && ik && !this.s.dropgeproefd) { this.s.dropgeproefd = true; this.roep('Hap! Lekkere drop.', 1.6, '#d8b8ff'); } } else this.geluid(m.toren ? 'rokade' : 'zet', { zwart: kleur(m.p) === 1 });
    if (promo(m.z)) { this.geluid('kroon', {}); this.vonk(x, y - 20, ['#ffffff', '#ffe058', '#ff90c8'], 26, 70, 0.8); this.sprong[ik ? 0 : 1] = 0.5; }
    const e = P.einde; if (e) { if (e === 'mat') this.geluid('mat', {}); this.slot(e); return; } if (P.bord.schaak) { this.roep('Schaak!', 1.3, ik ? '#ffe058' : '#ff7060'); this.geluid('schaak', {}); this.schok = 1.5; this.zeg(ik ? 'jijschaak' : 'schaakt'); } this.bewaar(); this.beurt();
  }
  slot(e, opgegeven = false) { // de partij is klaar: bij mat valt de koning eerst om
    const k = opgegeven ? this.ik : this.P.bord.aan; this.denkt = null; this.vraag++; this.sel = -1; this.kan = []; this.greep = null; this.val = { e, k, t: 0, v: this.P.bord.koning[k], opgegeven }; if (e === 'mat' || opgegeven) { if (!opgegeven) this.roep('Schaakmat!', 1.9, k === this.ik ? '#ff7060' : '#ffe058'); this.hop = 1 - k; }
  }
  einde() {
    const { e, k, opgegeven } = this.val, s = this.s, q = this.g.score, win = e === 'mat' && k !== this.ik, gelijk = e !== 'mat' && !opgegeven, n = Math.ceil((this.P.zetten.length + this.ik) / 2), st = win ? (this.hulp ? 2 : 3) : gelijk ? 1 : 0, perfect = st === 3 && n <= SNEL, i = GASTEN.indexOf(this.gast), nieuw = win && i + 1 < GASTEN.length && !this.vrij(i + 1), eerst = win && this.gast.k === 'trui' && !kampioen(s);
    const b = schaakstand(s, this.gast.k); s.schaakbord = { ...s.schaakbord, [this.gast.k]: [b[0] + (win ? 1 : 0), b[1] + (!win && !gelijk ? 1 : 0), b[2] + (gelijk ? 1 : 0)] }; delete s.schaakpartij; const w = q.look('schaak', st); q.award('schaak', st, null, false, perfect); this.g.saver.soon(); this.laatste = { win, gelijk, naam: this.gast.naam, kampioen: eerst }; this.zeg(win ? 'verliest' : gelijk ? 'remise' : 'wint');
    const waarom = { pat: `Pat: ${k === this.ik ? 'jij kunt' : `${this.gast.naam} kan`} niets meer zetten`, kaal: 'Te weinig stukken over om mat te zetten', herhaling: 'Drie keer dezelfde stand', vijftig: 'Vijftig zetten zonder slaan' }[e];
    this.uitslag = { t: 0, st, perfect, win, kop: win ? 'Gewonnen!' : gelijk ? 'Remise' : `${this.gast.naam} wint`, klonk: 0, regels: [waarom, eerst ? 'Schaakkampioen van onder de grond! Je stukken krijgen gouden mutsen.' : nieuw ? `${GASTEN[i + 1].naam} wil nu ook tegen je spelen` : win && this.hulp ? 'Drie sterren: win zonder tip en zonder terugnemen' : win && !perfect ? `Perfect: win binnen ${SNEL} zetten` : '', [`${n} ${n === 1 ? 'zet' : 'zetten'}`, w.coins ? `+${w.coins} ${w.coins === 1 ? 'munt' : 'munten'}` : ''].filter(Boolean).join('   ')].filter(Boolean) };
    this.geluid(win ? 'winst' : gelijk ? 'remise' : 'verlies', {}); if (win) this.confetti(eerst ? 170 : 80); this.el.classList.add('uit');
  }
  terug() { // Frans neemt zijn laatste zet terug, en die van de ander ook
    const P = this.P; if (this.mv || this.val || this.uitslag || this.kroon || !P.zetten.some((_, i) => i % 2 === this.ik)) { this.geluid('mis', {}); return; } this.vraag++; this.denkt = null; do P.terug(); while (P.bord.aan !== this.ik && P.zetten.length); this.hulp++; this.sel = -1; this.kan = []; this.tip = null; this.laatst = null; this.vlucht = []; this.geluid('terug', {}); this.bewaar(); this.beurt();
  }
  vraagtip() { if (!this.mijn || this.zoekt) { if (!this.zoekt) this.geluid('mis', {}); return; } this.zoekt = true; this.g.klik('tik'); this.vraagZet({ diep: 8, tijd: 700, slord: 0, grens: 0, mist: 0 }, (r) => { this.zoekt = false; if (!r || !this.mijn) return; this.hulp++; this.tip = [van(r.z), naar(r.z)]; this.sel = -1; this.kan = []; this.geluid('tip', {}); this.bewaar(); }); }
  opgeven() { if (this.mv || this.val || this.uitslag) return; if (this.zeker > 0) { this.kroon = null; this.zeker = 0; this.slot('', true); return; } this.zeker = 2.6; this.g.klik('tik'); }
  // ---------- vingers ----------
  plek(v) { const k = this.ik, f = k ? 7 - (v & 7) : v & 7, r = k ? 7 - (v >> 4) : v >> 4; return [this.ox + f * VB + VB / 2, this.oy + r * VH + VH / 2]; } // midden van een vak op het scherm
  vak(x, y) { const f = Math.floor((x - this.ox) / VB), r = Math.floor((y - this.oy) / VH); if (f < 0 || f > 7 || r < 0 || r > 7) return -1; return this.ik ? (7 - r) * 16 + 7 - f : r * 16 + f; }
  raakt(x, y, ok) { // het voorste stuk waarvan je echt een beeldpunt aanraakt
    const b = this.P.bord.b; let best = -1, by = -1; for (let v = 0; v < 120; v++) { if (v & 0x88 || !b[v] || !ok(v)) continue; const [a, c] = this.plek(v), px = Math.round((x - a + AX) * FIJN), py = Math.round((y - c + AY) * FIJN); if (px < 0 || py < 0 || px >= SB * FIJN || py >= SV * FIJN || c < by) continue; if (this.pix.data[((kleur(b[v]) * SV * FIJN + py) * this.pix.width + KOL[type(b[v])] * SB * FIJN + px) * 4 + 3]) { best = v; by = c; } } return best;
  }
  knop() { const a = this.li - 60, k = this.ky; return { terug: [a, k + 214, 58, 28], tip: [a + 62, k + 214, 58, 28], op: [a, k + 248, 120, 24] }; }
  kroonvak(i) { return [Math.round(this.W / 2 - 104 + i * 53), this.ky + 104, 49, 80]; }
  kiesStuk(v) { this.sel = v; this.kan = this.P.bord.zetten(v); this.tip = null; this.regel = { s: UITLEG[type(this.P.bord.b[v])], t: 0 }; this.geluid('pak', {}); this.selt = this.t; if (!this.kan.length) this.regel = { s: this.P.bord.schaak ? 'Je staat schaak. Dit stuk kan niet helpen.' : 'Dit stuk kan nu nergens heen', t: 0 }; }
  naarVak(v, sleep) { const l = this.kan.filter((z) => naar(z) === v); if (!l.length) return false; if (l.length > 1) { this.kroon = { l, t: 0, sleep }; this.g.klik('open'); return true; } this.zet(l[0], sleep); return true; }
  pak(x, y) {
    if (this.kies) {
      const i = GASTEN.findIndex((_, j) => in_(this.kaart(j), x, y, 2)); if (i >= 0) { if (i === this.kr && this.vrij(i) && this.t - (this.kt || -9) < 0.45) { this.speel(); return; } this.kr = i; this.kt = this.t; this.g.klik('tik'); return; }
      const K = this.knoppen(); for (const n of ['wit', 'zwart', 'om']) if (in_(K[n], x, y)) { this.s.schaakkleur = n; this.g.klik('tik'); } if (in_(K.speel, x, y)) this.speel(); else if (K.verder && in_(K.verder, x, y)) this.verder(); return;
    }
    if (this.uitslag) return; this.muis = false; if (this.kroon) { for (let i = 0; i < 4; i++) if (in_(this.kroonvak(i), x, y)) { const { l, sleep } = this.kroon; this.kroon = null; this.zet(l.find((z) => promo(z) === [DAME, TOREN, LOPER, PAARD][i]), sleep); return; } this.kroon = null; this.g.klik('dicht'); return; }
    const K = this.knop(); if (in_(K.terug, x, y)) { this.terug(); return; } if (in_(K.tip, x, y)) { this.vraagtip(); return; } if (in_(K.op, x, y)) { this.opgeven(); return; }
    if (!this.mijn) return; const b = this.P.bord.b, v = this.vak(x, y), eigen = (q) => q >= 0 && b[q] && kleur(b[q]) === this.ik, doel = (q) => this.kan.some((z) => naar(z) === q);
    if (this.sel >= 0) { if (doel(v)) { this.naarVak(v); return; } const r = this.raakt(x, y, doel); if (r >= 0) { this.naarVak(r); return; } }
    let w = this.raakt(x, y, eigen); if (eigen(v) && (w < 0 || (w !== v && !this.P.bord.zetten(w).length && this.P.bord.zetten(v).length))) w = v; /* kan het voorste stuk niet weg, dan bedoel je dat erachter */ const zelfde = w >= 0 && w === this.sel; if (zelfde && eigen(v) && v !== w) w = v; // twee keer op dezelfde plek: dan bedoel je het stuk erachter
    if (w < 0) { if (this.sel >= 0) { this.sel = -1; this.kan = []; this.regel = null; this.geluid('terug', {}); } return; } if (w !== this.sel) this.kiesStuk(w); this.greep = { v: w, x0: x, y0: y, x, y, los: false, zelfde: zelfde && w === this.sel };
  }
  sleep(x, y) { const q = this.greep; if (!q) return; q.x = x; q.y = y; if (Math.hypot(x - q.x0, y - q.y0) > 7) q.los = true; }
  los(x, y) {
    const q = this.greep; this.greep = null; if (!q || !this.mijn || this.sel < 0) return; if (!q.los) { if (q.zelfde) { this.sel = -1; this.kan = []; this.regel = null; this.geluid('terug', {}); } return; }
    const v = this.vak(x, y + 4); if (v === this.sel || v < 0) return; if (!this.naarVak(v, true)) this.geluid('mis', {});
  }
  toets(c) {
    const ja = c === 'Space' || c === 'Enter'; if (this.kies) { if (ja) { this.speel(); return; } const n = this.kr + { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -4, ArrowDown: 4 }[c]; if (n >= 0 && n < GASTEN.length) { this.kr = n; this.g.klik('tik'); } return; } if (this.uitslag) { if (ja && this.uitslag.t > 1) this.begin(); return; }
    if (this.kroon) { if (ja) { const { l } = this.kroon; this.kroon = null; this.zet(l[0]); } return; } this.muis = true; const k = this.ik ? -1 : 1; if (!ja) { const n = this.cur + { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -16, ArrowDown: 16 }[c] * k; if (!(n & 0x88)) this.cur = n; return; }
    if (!this.mijn) return; if (this.sel >= 0 && this.naarVak(this.cur)) return; const p = this.P.bord.b[this.cur]; if (p && kleur(p) === this.ik) this.kiesStuk(this.cur); else { this.sel = -1; this.kan = []; this.geluid('mis', {}); }
  }
  // ---------- een beeldje ----------
  beeld(dt) {
    const x = this.x; this.t += dt; x.setTransform(FIJN, 0, 0, FIJN, 0, 0); x.imageSmoothingEnabled = false; x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; if (this.kies) { this.tekenKies(x, dt); return; }
    if (this.denkt) { this.denkt.t += dt; if (this.denkt.r && this.denkt.t > this.denkt.min && !this.mv) { const { z } = this.denkt.r; this.denkt = null; this.zet(z); } } if (this.mv && (this.mv.t += dt) >= this.mv.d) this.geland(); if (this.zeker > 0) this.zeker -= dt;
    if (this.val) { const v = this.val, o = v.t; v.t += dt; const om = v.e === 'mat' || v.opgegeven; if (om && o < 0.55 && v.t >= 0.55) { this.geluid('omval', {}); this.schok = 4; } if (!this.uitslag && v.t > (om ? 1.9 : 0.9)) this.einde(); }
    this.schok = Math.max(0, (this.schok || 0) - dt * 12); x.setTransform(FIJN, 0, 0, FIJN, Math.round(Math.sin(this.t * 71) * this.schok * 0.6), Math.round(Math.cos(this.t * 83) * this.schok * 0.6)); x.drawImage(this.fond, 0, 0, this.W, this.H); this.bord(x, dt); x.setTransform(FIJN, 0, 0, FIJN, 0, 0); this.rand(x, dt); this.licht(x); this.boven(x, dt); if (this.uitslag) this.eind(x, dt);
  }
  stuk(x, p, a, b, kl = kleur(p) + (kleur(p) === this.ik && kampioen(this.s) ? 2 : 0)) { const f = FIJN; x.drawImage(this.B.stuk, KOL[type(p)] * SB * f, kl * SV * f, SB * f, SV * f, Math.round(a * f) / f - AX, Math.round(b * f) / f - AY, SB, SV); }
  schaduw(x, p, a, b, hoog = 0) { const o = x.globalAlpha; x.globalAlpha = o * (1 - Math.min(0.5, hoog / 60)); const f = FIJN; x.drawImage(this.B.schaduw, KOL[type(p)] * SW * f, 0, SW * f, SV * f, Math.round((a + hoog * 0.5) * f) / f - AX, Math.round((b - hoog * 0.1) * f) / f - AY, SW, SV); x.globalAlpha = o; }
  vlak(x, v, kl, al) { const [a, b] = this.plek(v); x.globalAlpha = al; x.fillStyle = kl; x.fillRect(a - VB / 2, b - VH / 2, VB, VH); x.globalAlpha = 1; }
  hoeken(x, v, kl, s = 0) { const [a, b] = this.plek(v), w = VB / 2 - 1 - s, h = VH / 2 - 1 - s; x.fillStyle = kl; for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { x.fillRect(Math.round(a + i * w - (i > 0 ? 7 : 0)), Math.round(b + j * h - (j > 0 ? 2 : 0)), 7, 2); x.fillRect(Math.round(a + i * w - (i > 0 ? 2 : 0)), Math.round(b + j * h - (j > 0 ? 6 : 0)), 2, 6); } }
  bord(x, dt) {
    const P = this.P, t = this.t, m = this.mv, b = m ? m.oud : P.bord.b, B = P.bord;
    for (let i = 0; i < 8; i++) { const f = this.ik ? 7 - i : i, a = this.ox + i * VB + VB / 2, r = this.oy + i * VH + VH / 2 + 4; this.T(x, 'abcdefgh'[f], a, this.oy + 8 * VH + 9, 13, '#fff0c0', 'center', '#3c1c10'); this.T(x, `${this.ik ? i + 1 : 8 - i}`, this.ox - 7, r, 13, '#fff0c0', 'center', '#3c1c10'); }
    if (this.laatst) for (const v of this.laatst) this.vlak(x, v, '#ffd840', m ? 0.24 : 0.36); if (this.sel >= 0) this.vlak(x, this.sel, '#ffe860', 0.6); if (this.tip) { const q = 0.5 + 0.15 * Math.sin(t * 6); this.vlak(x, this.tip[0], '#58d8ff', q); this.vlak(x, this.tip[1], '#58d8ff', q + 0.1); this.hoeken(x, this.tip[0], '#d0f8ff'); this.hoeken(x, this.tip[1], '#ffffff', Math.floor(t * 4) % 2); }
    if (!m && B.schaak) { const v = B.koning[B.aan]; this.vlak(x, v, '#ff2820', 0.4 + 0.2 * Math.sin(t * 8)); this.hoeken(x, v, '#ffb0a0', 0); }
    const boven = this.greep && this.greep.los ? this.vak(this.greep.x, this.greep.y + 4) : -1;
    for (const z of this.kan) { const v = naar(z), [a, c] = this.plek(v), sla = b[v] || soort(z) === ENPAS; if (v === boven) this.vlak(x, v, '#a8ff90', 0.55); if (sla) { this.vlak(x, v, '#ff5838', 0.34); this.hoeken(x, v, '#ffd0b0', Math.floor(t * 3) % 2); } else { x.fillStyle = 'rgba(16,8,8,0.5)'; x.beginPath(); x.ellipse(a, c + 1, 6, 4.5, 0, 0, 7); x.fill(); x.fillStyle = '#fff4b0'; x.beginPath(); x.ellipse(a, c, 4.6 + Math.sin(t * 5) * 0.4, 3.4, 0, 0, 7); x.fill(); } }
    if (this.muis && this.mijn) this.hoeken(x, this.cur, '#ffffff');
    // alles op het bord van achter naar voren, eerst de schaduwen
    const l = [], sleep = this.greep && this.greep.los ? this.greep.v : -1, u = m ? Math.min(1, m.t / m.d) : 0, e = u * u * (3 - 2 * u);
    for (let v = 0; v < 120; v++) { if (v & 0x88) { v += 7; continue; } const p = b[v]; if (!p || v === sleep || (m && v === m.a)) continue; let [a, c] = this.plek(v), h = 0; if (m && m.toren && v === m.toren[0]) { a += (this.plek(m.toren[1])[0] - a) * e; h = Math.sin(u * Math.PI) * 4; } if (v === this.sel) h = 3 + Math.abs(Math.sin((t - this.selt) * 5)) * 3; if (this.hop === kleur(p)) h = Math.max(0, Math.sin(t * 9 - (v & 7) * 0.7 - (v >> 4) * 0.5)) * 9; l.push({ p, a, c, h, v }); }
    if (m) { const [a0, c0] = m.sleep ? [m.sleep.x, m.sleep.y] : this.plek(m.a), [a1, c1] = this.plek(m.n); l.push({ p: m.p, a: a0 + (a1 - a0) * e, c: c0 + (c1 - c0) * e, h: Math.sin(u * Math.PI) * m.hoog, v: m.n, z: 1 }); }
    l.sort((p, q) => p.c - q.c || (p.z || 0) - (q.z || 0)); x.save(); x.beginPath(); x.rect(this.bx, this.by, BW + 26, BH); x.clip(); for (const q of l) this.schaduw(x, q.p, q.a, q.c, q.h); x.restore();
    for (const q of l) { if (this.val && q.v === this.val.v && (this.val.e === 'mat' || this.val.opgegeven)) { const k = Math.min(1, this.val.t / 0.55), h = k * k * 1.45 + (this.val.t > 0.55 ? Math.sin((this.val.t - 0.55) * 22) * 0.1 * Math.max(0, 1 - (this.val.t - 0.55) * 3) : 0); x.save(); x.translate(Math.round(q.a), Math.round(q.c + 4)); x.rotate(h); this.stuk(x, q.p, 0, -4); x.restore(); continue; } this.stuk(x, q.p, q.a, q.c - q.h); }
    if (sleep >= 0) { const { x: a, y: c } = this.greep; x.globalAlpha = 0.6; this.schaduw(x, b[sleep], a, c + 4, 14); x.globalAlpha = 1; this.stuk(x, b[sleep], a, c - 10); }
    for (const q of this.fx) { q.t -= dt; q.vx *= 1 - 2.4 * dt; q.vy = q.vy * (1 - 2 * dt) + q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; x.globalAlpha = klem(q.t * 4, 0, 1) * (q.a || 1); x.fillStyle = q.c; x.fillRect(Math.round(q.x), Math.round(q.y), q.s, q.s); } this.fx = this.fx.filter((q) => q.t > 0); x.globalAlpha = 1;
  }
  vonk(x, y, kl, n, v, t, g = 0) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, q = v * (0.3 + Math.random()); this.fx.push({ x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q * 0.7 - g * 0.18, g, t: t * (0.5 + Math.random() * 0.7), c: kl[i % kl.length], s: Math.random() < 0.4 ? 2 : 1 }); } }
  stof(x, y, n) { for (let i = 0; i < n; i++) { const k = i % 2 ? 1 : -1; this.fx.push({ x: x + k * 9, y: y + Math.random() * 4, vx: k * (14 + Math.random() * 26), vy: -4 - Math.random() * 8, g: 0, t: 0.35, c: '#f0dcb0', s: 2, a: 0.55 }); } }
  kruim(x, y, zwart) { this.vonk(x, y, zwart ? ['#181024', '#403054', '#6c5c84', '#c0b4d8'] : ['#c89a60', '#e8c88c', '#fffbe8'], 18, 80, 0.7, 220); }
  confetti(n) { for (let i = 0; i < n; i++) this.fx.push({ x: this.bx + Math.random() * BW, y: -10 - Math.random() * 90, vx: (Math.random() - 0.5) * 60, vy: 60 + Math.random() * 60, g: 120, t: 2.2 + Math.random() * 1.5, c: ['#ffd838', '#ff70c0', '#58e8ff', '#68ff80', '#ffffff'][i % 5], s: 2 }); }
  // het haardvuur en de kaars flakkeren over de tafel
  licht(x) {
    const t = this.t, k = 0.1 + Math.sin(t * 7) * 0.012 + Math.sin(t * 17) * 0.01 + Math.sin(t * 3.1) * 0.012; x.globalCompositeOperation = 'lighter'; let g = x.createRadialGradient(this.W * 0.3, -30, 10, this.W * 0.3, -30, this.W * 0.62); g.addColorStop(0, `rgba(255,140,50,${k * 1.5})`); g.addColorStop(1, 'rgba(255,110,30,0)'); x.fillStyle = g; x.fillRect(0, 0, this.W, this.H);
    const [a, b] = this.vlam; g = x.createRadialGradient(a, b, 2, a, b, 74); g.addColorStop(0, `rgba(255,190,90,${0.34 + Math.sin(t * 11) * 0.04})`); g.addColorStop(1, 'rgba(255,150,50,0)'); x.fillStyle = g; x.fillRect(a - 74, b - 74, 148, 148); x.globalCompositeOperation = 'source-over';
    const h = 7 + Math.sin(t * 13) * 1.2 + Math.sin(t * 23) * 0.8; for (const [br, ho, kl] of [[4.6, 1.25, '#f07820'], [3.6, 1, '#ffc040'], [2.2, 0.72, '#fff8d0'], [2.6, 0.16, '#5890e8']]) for (let i = 0; i < h * ho; i += 0.5) { const u = i / (h * ho), w = Math.max(0.5, Math.round(br * Math.sin(Math.min(1, 0.22 + u * 0.8) * Math.PI) * 2) / 2), q = Math.round((a + Math.sin(t * 9 + i * 0.5) * i * 0.12) * 2) / 2; x.fillStyle = kl; x.fillRect(q - w / 2, Math.round((b - i) * 2) / 2, w, 0.5); }
  }
  // ---------- alles naast het bord ----------
  T(x, s, a, b, m, kl, kant = 'center', rand = '#1c0810') { x.font = `${m}px "Jersey 15"`; x.textAlign = kant; x.fillStyle = rand; for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1]]) x.fillText(s, a + i, b + j); x.fillStyle = kl; x.fillText(s, a, b); }
  plaat(x, a, b, w, h, kl = '#2c1410', li = '#8c5428') { x.fillStyle = '#0c0406'; x.fillRect(a - 1, b - 1, w + 2, h + 2); x.fillStyle = li; x.fillRect(a, b, w, h); x.fillStyle = '#e0a860'; x.fillRect(a, b, w, 1); x.fillRect(a, b, 1, h); x.fillStyle = kl; x.fillRect(a + 2, b + 2, w - 4, h - 4); }
  kader(x, k, cx, y, aan, dt, i) {
    const s = this.sprong[i] = Math.max(0, this.sprong[i] - dt), a = Math.round(cx - KOPB / 2), b = y - Math.round(Math.abs(Math.sin(s * 12.6)) * 7 * Math.min(1, s * 4)); if (aan) { x.globalCompositeOperation = 'lighter'; const g = x.createRadialGradient(cx, b + 38, 26, cx, b + 38, 66), q = 0.34 + 0.12 * Math.sin(this.t * 4); g.addColorStop(0, `rgba(255,200,80,${q})`); g.addColorStop(1, 'rgba(255,180,60,0)'); x.fillStyle = g; x.fillRect(cx - 66, b - 28, 132, 132); x.globalCompositeOperation = 'source-over'; }
    this.plaat(x, a - 4, b - 4, KOPB + 8, KOPH + 8, '#0c0406', aan ? '#f0b838' : '#7c4c28'); x.drawImage(this.B.kop[k], a, b, KOPB, KOPH); if (!aan) { x.fillStyle = 'rgba(16,6,20,0.38)'; x.fillRect(a, b, KOPB, KOPH); }
  }
  houten(x, [a, b, w, h], tx, { kl = 'bruin', m = 17, uit = false, plaatje = null } = {}) { const K = { groen: ['#1c8844', '#2cb05c', '#98f0a8'], bruin: ['#8c4c20', '#c07838', '#ffd090'], rood: ['#8c1c1c', '#d04430', '#ffb098'], licht: ['#a87820', '#f0b838', '#fff4b0'] }[kl]; x.globalAlpha = uit ? 0.45 : 1; x.fillStyle = '#0c0406'; x.fillRect(a - 1, b - 1, w + 2, h + 3); x.fillStyle = K[0]; x.fillRect(a, b, w, h); x.fillStyle = K[1]; x.fillRect(a + 1, b + 1, w - 2, h - 4); x.fillStyle = K[2]; x.fillRect(a + 1, b + 1, w - 2, 1); this.T(x, tx, a + w / 2 + (plaatje ? 8 : 0), b + h / 2 + m * 0.26, m, '#ffffff'); if (plaatje) plaatje(a + 10, b + h / 2 - 1); x.globalAlpha = 1; }
  geslagen(k) { const tel = new Int8Array(7), b = this.mv ? this.mv.oud : this.P.bord.b; for (let v = 0; v < 120; v++) if (!(v & 0x88) && b[v] && kleur(b[v]) === k) tel[type(b[v])]++; const l = []; let extra = 0; for (const [t, n] of [[DAME, 1], [TOREN, 2], [LOPER, 2], [PAARD, 2]]) { for (let i = tel[t]; i < n; i++) l.push(t | (k << 3)); extra += Math.max(0, tel[t] - n); } for (let i = tel[PION] + extra; i < 8; i++) l.push(PION | (k << 3)); return l; } // wat er van deze kleur af is; een gepromoveerde pion is niet geslagen
  bakje(x, cx, y, k) { // geslagen stukken: de grote achteraan, de pionnen ervoor; wat nog door de lucht vliegt, ligt er nog niet
    this.plaat(x, cx - 62, y, 124, 58, '#24483c', '#6c3c20'); x.fillStyle = '#16302a'; x.fillRect(cx - 60, y + 2, 120, 4); x.fillRect(cx - 60, y + 2, 2, 54); x.fillStyle = '#34604e'; x.fillRect(cx - 58, y + 55, 118, 1); x.fillStyle = '#4c2814'; x.fillRect(cx - 62, y + 57, 124, 1); /* een houten bakje met groen vilt */ const l = this.geslagen(k); for (const q of this.vlucht) { const i = l.indexOf(q.p); if (i >= 0) l.splice(i, 1); }
    const groot = l.filter((p) => type(p) !== PION), klein = l.filter((p) => type(p) === PION); groot.forEach((p, i) => this.stuk(x, p, cx - 45 + i * 15, y + 35)); klein.forEach((p, i) => this.stuk(x, p, cx - 47 + i * 13.4, y + 51));
  }
  rand(x, dt) {
    const P = this.P, k = this.ky, bh = this.uitslag || this.val ? false : P.bord.aan === this.ik && !this.mv, bz = !this.uitslag && !this.val && !!this.denkt, st = schaakstand(this.s, this.gast.k), d = (n, a, b) => { const [i, j, w, h] = SPUL[n]; x.drawImage(this.B.spul, i * FIJN, j * FIJN, w * FIJN, h * FIJN, Math.round(a), Math.round(b), w, h); };
    // spullen op tafel, zo ver uit de weg als het scherm toelaat
    d('pul', this.re - 58, k + 236); d('kaars', this.re + 24, k + 222); this.vlam = [Math.round(this.re + 24 + 15), k + 224]; d('drop', this.re - 20, k + 256); if (this.bx > 190) d('sok', this.bx - 46, k + 30);
    this.kader(x, 'hans', this.li, k + 36, bh, dt, 0); this.kader(x, this.gast.k, this.re, k + 36, bz, dt, 1); this.T(x, 'Frans', this.li, k + 130, 18, bh ? '#ffe058' : '#d8b890'); this.T(x, this.gast.naam, this.re, k + 130, 18, bz ? '#ffe058' : '#d8b890');
    const schaak = !this.mv && P.bord.schaak && bh; if (bh) this.T(x, schaak ? 'Je staat schaak!' : this.zoekt ? 'Even kijken...' : 'Jouw beurt', this.li, k + 24, 20, schaak && Math.floor(this.t * 3) % 2 ? '#ff8070' : '#ffe058'); else this.T(x, `${st[0]} - ${st[1]}`, this.li, k + 24, 20, '#ffffff'); if (bz) this.T(x, `Denkt${'...'.slice(0, 1 + Math.floor(this.t * 3) % 3)}`, this.re, k + 24, 20, '#ffe058');
    this.bakje(x, this.li, k + 150, 1 - this.ik); this.bakje(x, this.re, k + 150, this.ik);
    const K = this.knop(), dood = !!this.uitslag || !!this.val; this.houten(x, K.terug, 'Terug', { uit: dood || !P.zetten.length }); this.houten(x, K.tip, 'Tip', { kl: 'licht', uit: dood || !bh, plaatje: (a, b) => { x.fillStyle = '#5c3408'; x.fillRect(a - 3, b - 7, 7, 8); x.fillRect(a - 4, b - 6, 9, 6); x.fillRect(a - 2, b + 1, 5, 5); x.fillStyle = '#fffce0'; x.fillRect(a - 3, b - 6, 7, 6); x.fillStyle = '#d0d8e0'; x.fillRect(a - 1, b + 2, 3, 1); x.fillRect(a - 1, b + 4, 3, 1); } }); this.houten(x, K.op, this.zeker > 0 ? 'Zeker weten?' : 'Opgeven', { kl: this.zeker > 0 ? 'rood' : 'bruin', uit: dood });
  }
  boven(x, dt) { // wat over alles heen gaat: weggevlogen stukken, uitleg, roepen, tekstwolk en promotie
    const k = this.ky, mid = Math.round(this.W / 2); this.vlucht = this.vlucht.filter((q) => { if ((q.t += dt) < 0.5) return true; this.geluid('bak', { zwart: kleur(q.p) === 1 }); return false; }); for (const q of this.vlucht) { const u = q.t / 0.5, e = u * u * (3 - 2 * u), a = kleur(q.p) === this.ik ? this.re : this.li; this.stuk(x, q.p, q.x + (a - q.x) * e, q.y + (k + 186 - q.y) * e - Math.sin(u * Math.PI) * 46); }
    if (this.regel && !this.val) { const q = this.regel; q.t += dt; if (q.t < 4) { x.globalAlpha = Math.min(1, q.t * 6, (4 - q.t) * 4); x.fillStyle = 'rgba(16,6,10,0.86)'; x.fillRect(this.bx + 6, this.by + BH - 21, BW - 12, 19); this.T(x, q.s, mid, this.by + BH - 7, 16, '#ffffff'); x.globalAlpha = 1; } }
    if (this.leus) { const q = this.leus; q.t += dt; if (q.t > q.d) this.leus = null; else { const u = Math.min(1, q.t * 7), m = Math.round(34 * (u < 1 ? 1.5 - 0.5 * u : 1)), y = this.oy + 4 * VH + 4; x.globalAlpha = Math.min(1, u * 1.4, (q.d - q.t) * 5); x.font = `${m}px "Jersey 15"`; const b = x.measureText(q.s).width / 2 + 18; const B = b + 44, lint = (kl) => { const g = x.createLinearGradient(mid - B, 0, mid + B, 0); g.addColorStop(0, `${kl}00`); g.addColorStop(0.3, kl); g.addColorStop(0.7, kl); g.addColorStop(1, `${kl}00`); return g; }; x.globalAlpha *= 0.8; x.fillStyle = lint('#1a0a0c'); x.fillRect(mid - B, y - 24, B * 2, 42); x.globalAlpha /= 0.8; x.fillStyle = lint(q.kl); x.fillRect(mid - B, y - 24, B * 2, 1); x.fillRect(mid - B, y + 17, B * 2, 1); this.T(x, q.s, mid, y + 8, m, q.kl); x.globalAlpha = 1; } }
    this.wolk(x, dt);
    if (this.kroon) { x.fillStyle = 'rgba(12,4,12,0.66)'; x.fillRect(0, 0, this.W, this.H); this.plaat(x, mid - 116, k + 70, 232, 122, '#4c2414', '#d89840'); this.T(x, 'Wat wordt je pion?', mid, k + 93, 22, '#ffe058'); [DAME, TOREN, LOPER, PAARD].forEach((t, i) => { const [a, b, w, h] = this.kroonvak(i); this.plaat(x, a, b, w, h, '#8c5c34', '#e0a040'); this.stuk(x, t | (this.ik << 3), a + w / 2, b + 62); }); }
  }
  wolk(x, dt) { // wat de tegenstander zegt, onder het portret
    const q = this.tekst; if (!q) return; q.t += dt; if (q.t > 3.6 && !this.uitslag) { this.tekst = null; return; } x.font = '15px "Jersey 15"'; const br = Math.min(136, 2 * (this.W - this.re) - 8), l = []; for (const w of q.s.split(' ')) { const p = l.length ? `${l[l.length - 1]} ${w}` : w; if (l.length && x.measureText(p).width <= br - 12) l[l.length - 1] = p; else l.push(w); }
    const b = Math.ceil(Math.max(...l.map((s) => x.measureText(s).width))) + 14, h = l.length * 13 + 9, a = Math.round(this.re - b / 2), y = this.ky + 140, u = Math.min(1, q.t * 8); x.globalAlpha = Math.min(1, u, this.uitslag ? 1 : (3.6 - q.t) * 4); x.fillStyle = '#1c0810'; x.fillRect(a - 1, y, b + 2, h); x.fillRect(a, y - 1, b, h + 2); x.fillStyle = '#fff8e4'; x.fillRect(a, y, b, h); for (let i = 0; i < 6; i++) { x.fillStyle = '#1c0810'; x.fillRect(this.re - 7 + i, y - 1 - i, 13 - 2 * i, 1); x.fillStyle = '#fff8e4'; if (i < 5) x.fillRect(this.re - 5 + i, y - i, 9 - 2 * i, 1); } x.fillStyle = '#4c1c18'; x.textAlign = 'center'; l.forEach((s, i) => x.fillText(s, this.re, y + 13 + i * 13)); x.globalAlpha = 1;
  }
  // ---------- kiesscherm en eindscherm ----------
  tekenKies(x, dt) {
    x.drawImage(this.kaal, 0, 0, this.W, this.H); x.fillStyle = 'rgba(14,5,12,0.62)'; x.fillRect(0, 0, this.W, this.H); const k = this.ky, s = this.s, t = this.t, K = this.knoppen(), px = K.wit[0], pm = px + 88; this.T(x, 'Wie schuift er aan?', Math.round(this.W / 2 - 272 + 177), k + 28, 28, '#ffe058'); this.schud = Math.max(0, (this.schud || 0) - dt);
    GASTEN.forEach((q, i) => {
      const [a0, b, w, h] = this.kaart(i), aan = i === this.kr, open = this.vrij(i), st = schaakstand(s, q.k), a = a0 + (aan && this.schud ? Math.round(Math.sin(t * 60) * 3) : 0); if (aan) { x.fillStyle = `rgba(255,208,72,${0.32 + 0.14 * Math.sin(t * 4)})`; x.fillRect(a - 4, b - 4, w + 8, h + 8); } this.plaat(x, a, b, w, h, aan ? '#5c2414' : '#2c1410', aan ? '#ffc840' : '#8c5428'); x.drawImage(this.B.kop[q.k], 0, 0, KOPB * FIJN, 70 * FIJN, a + 10, b + 5, KOPB, 70);
      if (!open) { x.fillStyle = 'rgba(12,5,14,0.86)'; x.fillRect(a + 10, b + 5, KOPB, 70); const cx = a + 42, cy = b + 42; x.fillStyle = '#e0a840'; x.fillRect(cx - 9, cy - 3, 18, 14); x.fillStyle = '#fff0b0'; x.fillRect(cx - 9, cy - 3, 18, 1); x.fillStyle = '#3c1c10'; x.fillRect(cx - 1, cy + 2, 3, 5); x.strokeStyle = '#c8ccd8'; x.lineWidth = 3; x.beginPath(); x.arc(cx, cy - 4, 6, Math.PI, 0); x.stroke(); }
      this.T(x, q.naam, a + w / 2, b + 89, 17, open ? '#ffffff' : '#9c8478'); this.T(x, st.some(Boolean) ? `${st[0]} - ${st[1]}` : open ? 'Nieuw' : `${i + 1}`, a + w / 2, b + 104, 15, st[0] ? '#78e890' : open ? '#ffe058' : '#7c645c'); if (st[0]) ster(x, 'klein', 0, a + w - 12, b + 11);
    });
    const q = GASTEN[this.kr], open = this.vrij(this.kr); this.stuk(x, DAME, pm - 45, k + 86, kampioen(s) ? 2 : 0); this.stuk(x, KONING, pm - 15, k + 88, kampioen(s) ? 2 : 0); this.stuk(x, KONING | 8, pm + 15, k + 88, 1); this.stuk(x, PAARD | 8, pm + 45, k + 86, 1);
    this.T(x, q.naam, pm, k + 118, 22, '#ffe058'); this.T(x, open ? q.stijl : `Versla eerst ${GASTEN[this.kr - 1].naam}`, pm, k + 134, 15, '#ffffff'); this.T(x, 'Jouw stukken', pm, k + 150, 13, '#d8b890');
    for (const [n, tx] of [['wit', 'Wit'], ['zwart', 'Drop'], ['om', 'Om en om']]) this.houten(x, K[n], tx, { kl: this.keus === n ? 'licht' : 'bruin', m: n === 'om' ? 14 : 16 }); this.houten(x, K.speel, 'Spelen', { kl: 'groen', m: 24, uit: !open }); if (K.verder) { const o = s.schaakpartij, w = GASTEN.find((g) => g.k === o.k); this.houten(x, K.verder, `Verder met ${w ? w.naam : 'vorige'}`, { m: 19 }); }
  }
  eind(x, dt) {
    const u = this.uitslag, m = Math.round(this.W / 2), y = this.by; u.t += dt; const t = u.t - 0.3; if (t < 0) return; x.fillStyle = `rgba(12,4,12,${Math.min(0.76, t * 3)})`; x.fillRect(this.bx, this.ky, BW, MH); sterren(x, t, u.st, { cx: m, cy: y + 42, straal: 90, perfect: u.perfect });
    if (u.perfect && !u.regen && t >= REGEN) { u.regen = true; this.g.sound.perfect(); } while (u.klonk < u.st && t > VALT(u.klonk)) { this.g.sound.ster(u.klonk, u.klonk === u.st - 1, LAND(0) - VALT(0)); u.klonk++; } if (t < 0.15) return;
    if (u.perfect && t >= REGEN) perfectTekst(x, t, m, y + 108, 40); else this.T(x, u.kop, m, y + 108, 40, u.win ? '#ffe058' : u.st ? '#a8e8ff' : '#ff9080'); let r = 0; u.regels.forEach((s, i) => { x.font = '18px "Jersey 15"'; const l = []; for (const w of s.split(' ')) { const p = l.length ? `${l[l.length - 1]} ${w}` : w; if (l.length && x.measureText(p).width <= BW - 24) l[l.length - 1] = p; else l.push(w); } for (const q of l) this.T(x, q, m, y + 132 + r++ * 18, 18, i === u.regels.length - 1 ? '#ffffff' : '#ffd8a0'); });
  }
}
