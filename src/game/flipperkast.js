// De flipperkast in de mancave, een spel in het spel: tekent de tafel, de kast en het puntenscherm en regelt de knoppen.
// Regels: flipperspel.js. Bal en flippers: flipperfysica.js. Maten: flipperbaan.js. Tekening: scripts/flipperkast.py. Geluid: flippergeluid.js.
import { canvas, hash } from './pix.js';
import { FlipSpel, STERREN, PERFECT } from './flipperspel.js';
import { FlipGeluid } from './flippergeluid.js';
import { Scherm } from './flipperscherm.js';
import { TW, TH, FLIP, RUST, OP, KOE, KABOUTER, KIP, BUMPER, UFO, HOL, LAMPEN, BANEN } from './flipperbaan.js';
import { sterren, STERTIJD, VALT, LAND, REGEN, perfectTekst } from './ster.js';
import { CROSS } from './ui.js';
import { Staand } from './staand.js';
import { RANG, wisselDeel, vraagWeg } from './ranglijst.js';
import { toets, raakt, noteer, bord, tekenNaam, tekenBord } from './flippernaam.js';
import P from './flipperdelen.js';
import veld from '../images/flipper/veld.webp';
import boven from '../images/flipper/boven.webp';
import lampen from '../images/flipper/lampen.webp';
import los from '../images/flipper/los.webp';
import los2 from '../images/flipper/los2.webp';
import achter from '../images/flipper/achter.webp';

const SB = 304, SK = 90, ST = 624; // staand: breedte, hoogte van de strook met het puntenscherm, en de hele tafel eronder
const D = 2; // zoveel beeldpunten per punt op de tafel: veld, lampen, bovenlaag en los2 zijn zo fijn getekend
const MW = 508, MH = 288, FN = 14, R = 7; // kleinste beeld; hoe ruimer het scherm, hoe meer je van tafel en kast ziet
const SPREUK = [['OPSTAAN,', 'SOLDAAT!'], ['NIET', 'OPGEVEN!'], ['HERLADEN', 'EN DOOR!'], ['ZE KRIJGEN', 'ONS NIET!']];
const rgbvan = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const LI = Object.fromEntries(LAMPEN.map((l) => [l[0], l]));
const punten = (n) => Math.round(n).toLocaleString('nl-NL');

export class Flipperkast {
  constructor(g) {
    this.g = g; const el = this.el = document.createElement('div'); el.id = 'fflip'; el.className = 'fl';
    el.innerHTML = `<style>#fflip{position:fixed;inset:0;z-index:16;display:none;background:#0c0e08;touch-action:none;user-select:none;-webkit-user-select:none}#fflip.show{display:block}body.rechtop #rotate{display:none!important}#fflip canvas{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated}#fflip .x{position:absolute;right:calc(var(--u)*5);top:calc(var(--u)*5);padding:0;width:calc(var(--u)*24);height:calc(var(--u)*24)}#fflip .duw{position:absolute;right:calc(var(--u)*5);top:calc(var(--u)*36)}#fflip .klaar{position:absolute;left:0;right:0;bottom:calc(var(--u)*14);display:none;justify-content:center;gap:calc(var(--u)*8)}#fflip.uit .klaar{display:flex}#fflip.st .x{right:calc(var(--u)*3);top:calc(var(--u)*3)}#fflip.st .duw{right:calc(var(--u)*3);top:calc(var(--u)*33);padding:0 calc(var(--u)*3)}#fflip.uit .duw,#fflip.naam .duw{display:none}</style><canvas></canvas><button class="wbtn duw">Duw</button><button class="wbtn x" aria-label="Stoppen"><span style="width:calc(var(--u)*14);display:block">${CROSS}</span></button><div class="klaar"><button class="wbtn go weer">Nog een potje</button><button class="wbtn weg">Stoppen</button></div>`;
    this.cv = el.querySelector('canvas'); this.x = this.cv.getContext('2d'); document.body.append(el); this.st = new Staand(el, () => this.maat()); el.addEventListener('contextmenu', (e) => e.preventDefault());
    const op = (q, fn) => el.querySelector(q).addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); fn(); });
    op('.x', () => { g.klik('dicht'); this.dicht(); }); op('.duw', () => this.S && !this.kies && this.S.duw()); op('.weer', () => { g.klik('tik'); this.kiesnaam(); }); op('.weg', () => { g.klik('dicht'); this.dicht(); });
    this.vingers = new Map(); el.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); const [ex, ey] = this.st.punt(e); if (this.kies) { const q = raakt((ex / this.st.w) * this.W - this.x0, (ey / this.st.h) * this.H - this.ny, this.blad); if (q) this.tik(q.k); return; } const k = ex < this.st.w / 2 ? 0 : 1; this.vingers.set(e.pointerId, k); this.druk(k); });
    for (const n of ['pointerup', 'pointercancel']) window.addEventListener(n, (e) => { if (!this.vingers.has(e.pointerId)) return; const k = this.vingers.get(e.pointerId); this.vingers.delete(e.pointerId); if (![...this.vingers.values()].includes(k)) this.laat(k); });
    const TOETS = { ArrowLeft: 0, KeyZ: 0, KeyA: 0, ShiftLeft: 0, ArrowRight: 1, KeyM: 1, KeyD: 1, ShiftRight: 1, Slash: 1, Space: 2, ArrowDown: 2, Enter: 2 };
    for (const n of ['keydown', 'keyup']) window.addEventListener(n, (e) => { if (!this.open) return; e.stopImmediatePropagation(); if (e.code === 'Escape' && n === 'keydown') { this.dicht(); return; } if (this.kies) { if (e.ctrlKey || e.metaKey || e.altKey) return; e.preventDefault(); if (n === 'keydown') { if (e.key === 'Enter') { if (!e.repeat) this.tik('speel'); } else if (e.key === 'Backspace') this.tik('wis'); else this.tik(e.key.toUpperCase()); } return; } if (e.code === 'ArrowUp' || e.code === 'KeyW') { if (n === 'keydown' && !e.repeat) this.S.duw(); e.preventDefault(); return; } const k = TOETS[e.code]; if (k === undefined) return; e.preventDefault(); if (n === 'keydown') { if (!e.repeat) this.druk(k); } else this.laat(k); }, true);
    window.addEventListener('blur', () => { if (this.open) { this.vingers.clear(); this.laat(0); this.laat(1); this.kracht = null; } });
    document.addEventListener('visibilitychange', () => { if (this.open && this.G) { const c = this.G.c; document.hidden ? c.suspend() : c.resume(); } });
  }
  // ---------- openen, spelen, sluiten ----------
  async laadBeeld() { if (this.B) return; const B = {}; await Promise.all(Object.entries({ veld, boven, lampen, los, los2, achter }).map(async ([k, src]) => { const i = new Image(); i.src = src; await i.decode(); B[k] = i; })); const c = canvas(TW, TH), x = c.getContext('2d', { willReadFrequently: true }); const m = canvas(TW / 10, TH / 10), y = m.getContext('2d'); y.imageSmoothingQuality = 'high'; y.drawImage(B.veld, 0, 0, TW / 10, TH / 10); x.drawImage(m, 0, 0, TW, TH); this.spiegel = x.getImageData(0, 0, TW, TH).data; this.B = B; this.gloeden = {}; for (const l of LAMPEN) this.gloed(l[4]); this.balc = canvas(15 * D, 15 * D); }
  gloed(kl, r = 26) { const k = kl + r; return this.gloeden[k] ||= (() => { const c = canvas(r * 2, r * 2), x = c.getContext('2d'), [a, b, d] = rgbvan(kl), g = x.createRadialGradient(r, r, 0, r, r, r); g.addColorStop(0, `rgba(${a},${b},${d},0.75)`); g.addColorStop(0.35, `rgba(${a},${b},${d},0.28)`); g.addColorStop(1, `rgba(${a},${b},${d},0)`); x.fillStyle = g; x.fillRect(0, 0, r * 2, r * 2); return c; })(); }
  async start(cb) {
    if (this.open) return; this.open = true; this.cb = cb; this.g.hud.hideMsg(); this.g.hud._dlgOpen = true; this.g.input.enabled = false; await Promise.all([this.laadBeeld(), this.st.aan()]); if (!this.open) return;
    const s = this.g.sound; s.resume(); this.G = new FlipGeluid(s.ctx, s.master, !this.g.music || this.g.music.on); this.G.laad(); this.dmd = new Scherm(this.B.los); this.el.classList.add('show'); this.maat(); this.kiesnaam();
    let l = performance.now(); const run = (nu) => { if (!this.open) return; this.raf = requestAnimationFrame(run); if (this.hand) return; const dt = Math.max(0, Math.min(0.05, (nu - l) / 1000)); l = nu; this.beeld(dt); }; this.raf = requestAnimationFrame(run);
  }
  // eerst je naam, elke keer opnieuw leeg
  kiesnaam() { this.begin(); this.kies = true; this.naam = ''; this.blad = 0; this.el.classList.add('naam'); RANG.haal('flipper'); }
  stand() { const l = RANG.lijst('flipper'), u = this.uitslag; return l ? { l, plek: u ? RANG.plek('flipper', this.naam, u.n) : -1, samen: true } : { l: bord(this.g.state), plek: u ? u.plek : -1 }; } // alle spelers samen, of zonder internet het eigen bord
  tik(k) {
    if (this.el.querySelector('.deelvraag')) return; if (k === 'deel') { wisselDeel(this.el, () => { this.g.klik('tik'); setTimeout(() => this.open && RANG.haal('flipper')); }); return; }
    if (k === 'speel') { this.naam = this.naam.trim(); if (!this.naam) return; this.g.klik('tik'); this.begin(); return; }
    if (k === 'blad') { this.blad = 1 - this.blad; this.g.klik('tik'); this.in = k; this.int = 0.12; return; }
    const n = toets(this.naam, k); if (n !== this.naam) { this.naam = n; this.g.klik('tik'); } this.in = k; this.int = 0.12;
  }
  begin(zaad = (Math.random() * 1e9) | 0) {
    this.el.classList.remove('uit', 'naam'); this.kies = false; this.fx = []; this.ringen = []; this.zweef = []; this.t = 0; this.cam = this.rechtop ? 5 : TH - this.H; this.schok = 0; this.flits = 0; this.flitsk = '#ffffff'; this.wiek = 0; this.wiekv = 0.6; this.hop = {}; this.bumpt = [0, 0, 0]; this.ufot = 0; this.barendt = 0; this.lampfeest = 0; this.kracht = null; this.uitslag = null; this.spoor = []; this.toonscore = 0; this.dmd.nu = null; this.dmd.rij = [];
    this.S = null; const wacht = []; this.S = new FlipSpel((n, d) => (this.S ? this.uit(n, d) : wacht.push([n, d])), zaad); wacht.forEach((w) => this.uit(...w)); this.muziek('nacht');
  }
  dicht() {
    if (!this.open) return; vraagWeg(this.el); if (this.S && !this.uitslag && this.S.score > 0) this.verwerk(); this.open = false; this.st.uit(); cancelAnimationFrame(this.raf); this.el.classList.remove('show', 'uit', 'naam'); this.kies = false; if (this.G) this.G.stop(); this.G = null; this.vingers.clear(); this.g.hud._dlgOpen = false; this.g.input.enabled = true; const u = this.uitslag; this.uitslag = null; this.cb(u);
  }
  verwerk() { // sterren, munten en record gaan door dezelfde molen als bij de andere spelletjes
    const n = this.S.score, q = this.g.score, k = 1 + q.medals('flipper') * 0.15, st = STERREN.filter((s) => n >= s * k).length, w = q.look('flipper', st, n), oud = (q.rec('flipper').pts || 0), perfect = n >= PERFECT * k; q.award('flipper', st, n, false, perfect); let plek = noteer(this.g.state, this.naam, n); RANG.meld('flipper', this.naam, n); if (RANG.lijst('flipper')) plek = RANG.plek('flipper', this.naam, n); this.g.saver.soon(); this.uitslag = { plek, n, st, perfect, record: n > oud, eerste: !oud, munten: w.coins, t: 0, klonk: 0 }; return this.uitslag;
  }
  maat() { // rechtop past de hele tafel in beeld, met het puntenscherm erboven; liggend schuift het beeld mee met de bal
    const { w, h } = this.st, st = this.rechtop = h > w, z = st ? Math.min(w / SB, h / (SK + ST)) : Math.min(w / MW, h / MH); this.W = Math.round(w / z); this.H = st ? Math.round(h / z) : Math.min(TH, Math.round(h / z)); this.cv.width = this.W * D; this.cv.height = this.H * D; this.kast = null;
    this.top = st ? SK + Math.floor((this.H - SK - ST) / 2) : 0; this.tH = st ? ST : this.H; this.x0 = Math.floor((this.W - (st ? TW : MW)) / 2); this.ny = st ? this.top + 164 : Math.max(0, Math.floor((this.H - MH) / 2)) + 10; this.el.classList.toggle('st', st); this.el.style.setProperty('--u', `${(st ? 1.42 : 1.4) * z}px`); if (this.S) this.cam = st ? 5 : Math.max(0, Math.min(TH - this.H, this.cam));
  }
  druk(k) { const S = this.S; if (!S || S.klaar || this.kies) return; if (S.T.inLanceer && S.vers) { if (this.kracht === null) { this.kracht = 0; this.trekt = k; } } if (k < 2) S.flip(k, true); }
  laat(k) { const S = this.S; if (!S) return; if (this.kracht !== null && k === this.trekt) { S.schiet(this.kracht); this.kracht = null; } if (k < 2) S.flip(k, false); }
  geluid(n, d) { if (this.G) this.G.fx(n, d, this.klok ? this.klok() : undefined); } muziek(k) { if (this.G) this.G.muziek(k, this.klok ? this.klok() : undefined); }
  // ---------- alles wat er op de tafel gebeurt ----------
  uit(n, d) {
    const S = this.S, D = this.dmd, T = (naam, q, duur, rang) => D.toon(naam, q, duur, rang); if (S.tilt && n !== 'tilt' && n !== 'kwijt' && n !== 'bal') { if (['tik', 'flip', 'raak'].includes(n)) this.geluid(n, d); return; }
    if (n !== 'punten') this.geluid(n, d);
    if (n === 'punten') { if (d.n >= 2000) this.zweef.push({ s: punten(d.n), x: d.x, y: d.y - 8, t: 0, g: d.n >= 50000 }); }
    if (n === 'bumper') { this.bumpt[d.i] = 0.22; this.ringen.push({ x: BUMPER[d.i][0], y: BUMPER[d.i][1], t: 0, kl: S.koorts > 0 ? '#ffd838' : ['#ff6050', '#ff6050', '#a0c8e8'][d.i] }); this.spat(d.x, d.y, ['#ffffff', '#ffe058', '#ff9060'], 7, 130); if (S.koorts > 0) this.veren(d.x, d.y, 3); this.schok = Math.max(this.schok, 1.2); }
    if (n === 'sling') { this.hop[`s${d.i}`] = 0.12; this.spat(d.x, d.y, ['#ffffff', d.i ? '#ff8040' : '#58e8ff'], 6, 120); }
    if (n === 'tik' && d.v > 260) this.spat(d.x, d.y, ['#fff8c0', '#ffd060'], Math.min(6, d.v / 120), 90, 0.25); if (n === 'ketst') this.spat(d.x, d.y, ['#ffffff'], 5, 100, 0.2);
    if (n === 'koe') { this.spat(131 + d.i * 17, 300, ['#ffe058', '#ffffff'], 10, 110); this.ufot = 0.35; if (!S.open) T('tekst', { a: ['T . .', '. N .', '. . T'][d.i], b: 'GERAAKT!', tank: true }, 0.9, 1); }
    if (n === 'straal') { this.lampfeest = 0.8; this.flits = 0.35; this.flitsk = '#ffb040'; T('tekst', { a: 'DE TANK', b: 'IS OPEN!' }, 1.8, 2); }
    if (n === 'doel') { this.hop[`${d.n}${d.i}`] = 0.4; if (d.n !== 'kabouter') { this.veren(d.x, d.y, 6); this.ringen.push({ x: d.x, y: d.y, t: 0, kl: '#ff9030', r: 18 }); } else this.spat(d.x, d.y, ['#ff5060', '#ffffff'], 6, 80); }
    if (n === 'baan' || n === 'omloop') this.lampfeest = Math.max(this.lampfeest, 0.35); if (n === 'ramp') T('ramp', d, 1.3, 1); if (n === 'combo') { T('combo', d, 1.3, 2); this.flits = 0.15; this.flitsk = '#ffb040'; }
    if (n === 'molen') this.wiekv = 5 + d.v / 40;
    if (n === 'ufo') { this.ufot = 1; this.spat(UFO[0], UFO[1], ['#ffb040', '#ffffff'], 20, 150); }
    if (n === 'gered') { T('gered', d, 2.8, 4); this.lampfeest = 1.6; this.flits = 0.6; this.flitsk = '#ffb040'; this.schok = 3; }
    if (n === 'multi') { T('multi', d, 3.2, 5); this.lampfeest = 3; this.flits = 0.8; this.flitsk = '#ff6030'; this.schok = 5; this.muziek('regen'); } if (n === 'multiuit') this.muziek('nacht');
    if (n === 'jackpot') { T('jackpot', d, 1.9, 5); this.lampfeest = 1.6; this.flits = 0.8; this.flitsk = '#ffd838'; this.schok = 6; this.regen(26); }
    if (n === 'superjackpot') { T('superjackpot', d, 3.4, 6); this.lampfeest = 3.2; this.flits = 1.2; this.flitsk = '#ffffff'; this.schok = 12; this.ufot = 2.4; this.regen(70); for (let i = 0; i < 5; i++) this.ringen.push({ x: UFO[0], y: 238, t: -i * 0.12, kl: '#ffb040', r: 120 }); }
    if (n === 'barend') { T('barend', d, 2.2, 3); this.barendt = 1.8; for (let i = 0; i < 18; i++) this.fx.push({ x: HOL[0] + (Math.random() - 0.5) * 12, y: HOL[1], vx: (Math.random() - 0.5) * 90, vy: -60 - Math.random() * 90, g: 300, t: 0.8, c: ['#7c4c24', '#c08848', '#3c2010'][i % 3], s: 2 }); }
    if (n === 'koorts') { T('koorts', d, 2.4, 4); this.lampfeest = 1; this.flits = 0.4; this.flitsk = '#ffd838'; for (let i = 0; i < 6; i++) this.veren(60 + i * 35, 200, 5); } if (n === 'kabouters') T('kabouters', d, 1.8, 3);
    if (n === 'boe') { T('boe', d, 1.7, 3); this.lampfeest = 0.7; } if (n === 'extra') T('tekst', { a: 'EXTRA BAL', b: 'VERDIEND!' }, 2, 4); if (n === 'nogeens') T('tekst', { a: 'NOG EENS', b: 'DEZELFDE BAL' }, 1.6, 4);
    if (n === 'hulp') { T('tekst', { a: 'DEKKING!', b: 'BAL GERED' }, 1.4, 3); this.spat(22, 480, ['#58f068', '#ffffff'], 16, 160); } if (n === 'gespaard') T('tekst', { a: 'BAL GERED', b: 'SPEEL DOOR!' }, 1.3, S.multi ? 1 : 3);
    if (n === 'bal') T('bal', d, 1.4, 2); if (n === 'tilt') { T('tilt', d, 2, 9); this.muziek(''); } if (n === 'duw') { this.schok = 7; if (d.n === 3) T('tekst', { a: 'PAS OP!', b: 'BIJNA TILT' }, 1, 7); }
    if (n === 'kwijt' && !d.tilt) T('kwijt', { ...d, spreuk: SPREUK[(this.S.bal + Math.floor(S.score / 500)) % SPREUK.length] }, 3, 8); if (n === 'kwijt') this.muziek(''); if (n === 'bal' && this.G && this.t) this.muziek('nacht');
    if (n === 'land' || n === 'los') this.spat(n === 'los' ? BANEN[d.i].p[BANEN[d.i].top][0] : d.x, n === 'los' ? BANEN[d.i].p[BANEN[d.i].top][1] : d.y, ['#ffffff', '#b0c8ff'], 6, 70, 0.3);
    if (n === 'omhoog') { this.ringen.push({ x: d.x, y: d.y, t: 0, kl: '#ffb040', r: 26 }); this.spat(d.x, d.y, ['#ffb040', '#ffffff'], 14, 90); }
    if (n === 'einde') { const u = this.verwerk(); T('einde', { score: d.score, record: u.record && !u.eerste, naam: this.naam, plek: u.plek }, 9999, 10); this.el.classList.add('uit'); }
  }
  spat(x, y, kl, n = 6, v = 90, t = 0.45) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, q = v * (0.4 + Math.random() * 0.8); this.fx.push({ x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q, g: 120, t: t * (0.5 + Math.random() * 0.7), c: kl[i % kl.length], s: Math.random() < 0.35 ? 2 : 1, l: true }); } }
  veren(x, y, n) { for (let i = 0; i < n; i++) this.fx.push({ x, y, vx: (Math.random() - 0.5) * 90, vy: -20 - Math.random() * 50, g: 45, t: 1 + Math.random(), c: ['#ffb040', '#ff6020', '#3c3430'][i % 3], s: 2, veer: Math.random() * 6 }); }
  regen(n) { for (let i = 0; i < n; i++) this.fx.push({ x: Math.random() * 276, y: this.cam - Math.random() * 120, vx: 0, vy: 90 + Math.random() * 120, g: 60, t: 2.4, c: ['#ffd838', '#ff7028', '#fff0b0', '#c42c20'][i % 4], s: 2, veer: Math.random() * 6 }); }
  // ---------- een beeldje ----------
  beeld(dt) {
    const S = this.S, x = this.x; this.t += dt; if (this.kracht !== null) { this.krt = (this.krt || 0) + dt; this.kracht = Math.min(1, this.kracht + dt * 0.75); if (this.krt > 0.07) { this.krt = 0; if (this.kracht < 1) this.geluid('trek', { k: this.kracht }); } } if (!S.klaar && !this.kies) S.update(dt);
    // het geluid van de rollende bal volgt de snelste
    let v = 0, rail = false; for (const b of S.T.ballen) { const q = b.m === 'baan' ? Math.abs(b.u) : b.m === 'vrij' ? Math.hypot(b.vx, b.vy) : 0; if (q > v && !(b.y > 590 && b.x > 278)) { v = q; rail = b.m === 'baan' && b.s > BANEN[b.b].st; } } if (this.G) this.G.rollen(S.klaar ? 0 : v, rail, this.klok ? this.klok() : undefined);
    // de camera volgt de onderste bal, met wat vooruitzien
    const laag = S.T.ballen.filter((b) => b.m !== 'gat' || S.T.ballen.length === 1).sort((a, b) => b.y - a.y)[0], rij = laag && laag.x > 278 && laag.y > 300; let doel = TH - this.H; if (laag && !rij) doel = laag.y - this.H * 0.5 + Math.max(-60, Math.min(60, laag.vy * 0.1)); if (S.klaar) doel = 150; doel = this.rechtop ? 5 : Math.max(0, Math.min(TH - this.H, doel)); this.cam += (doel - this.cam) * Math.min(1, dt * (doel > this.cam ? 9 : 6.5));
    this.schok = Math.max(0, this.schok - dt * 22); const sx = Math.round(Math.sin(this.t * 71) * this.schok * 0.5), sy = Math.round(Math.cos(this.t * 83) * this.schok * 0.5);
    x.setTransform(D, 0, 0, D, 0, 0); x.imageSmoothingEnabled = false; x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.drawImage(this.kast ||= this.maakKast(), 0, 0);
    x.save(); x.beginPath(); x.rect(this.x0, this.top, TW, this.tH); x.clip(); x.translate(this.x0 + sx, this.top - Math.round(this.cam) + sy); this.tafel(x, dt); x.restore(); if (!this.rechtop) this.zijkant(x, dt); if (this.uitslag) this.eind(x, dt);
    if (this.kies) { x.fillStyle = 'rgba(14,16,8,0.72)'; x.fillRect(this.x0, this.top, TW, this.tH); if ((this.int = (this.int || 0) - dt) <= 0) this.in = null; x.save(); x.translate(this.x0, this.ny); tekenNaam(x, this.naam, this.t, this.in, this.blad, RANG.aan); x.restore(); }
    if (this.rechtop) this.zijkant(x, dt);
  }
  maakKast() { // het donker om de tafel heen, met neonlicht langs de rand
    const c = canvas(this.W, this.H), x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, this.H); g.addColorStop(0, '#242a1c'); g.addColorStop(1, '#0e120c'); x.fillStyle = g; x.fillRect(0, 0, this.W, this.H); for (let j = 0; j < this.H; j += 2) for (let i = (j / 2) % 2; i < this.W; i += 2) if (hash(i, j, 4) > 0.55) { x.fillStyle = 'rgba(110,120,60,0.13)'; x.fillRect(i, j, 1, 1); }
    x.globalCompositeOperation = 'lighter'; for (const [a, kl] of [[this.x0 - 2, '#983c10'], [this.x0 + TW + 2, '#8c5c1c']]) { const [r, q, b] = rgbvan(kl), h = x.createLinearGradient(a - 46, 0, a + 46, 0); h.addColorStop(0, `rgba(${r},${q},${b},0)`); h.addColorStop(0.5, `rgba(${r},${q},${b},0.4)`); h.addColorStop(1, `rgba(${r},${q},${b},0)`); x.fillStyle = h; x.fillRect(a - 46, 0, 92, this.H); x.fillStyle = kl; x.fillRect(a - 1, 0, 3, this.H); x.fillStyle = '#ffffff'; x.fillRect(a, 0, 1, this.H); } return c;
  }
  deel(x, n, a, b, w = 0, h = 0, om = false) { const [i, j, c, d] = P[n]; w ||= c; h ||= d; if (om) { x.save(); x.translate(Math.round(a) + w, Math.round(b)); x.scale(-1, 1); x.drawImage(this.B.los2, i * D, j * D, c * D, d * D, 0, 0, w, h); x.restore(); } else x.drawImage(this.B.los2, i * D, j * D, c * D, d * D, Math.round(a), Math.round(b), w, h); }
  aan(n) { // brandt dit lampje?
    const S = this.S, t = this.t, k = Math.floor(t * 5) % 2, snel = Math.floor(t * 10) % 2, i = +n.slice(-1), l = LI[n]; if (S.tilt) return 0; if (this.lampfeest > 0) return Math.floor((l[2] * 0.05 - t * 14 + l[1] * 0.02)) % 3 === 0 ? 1 : 0.0;
    if (n.startsWith('boe')) return S.poort[i] ? 1 : 0; if (n.startsWith('koe')) return S.T.om[i] ? 1 : k * 0.55; if (n === 'straal') return S.open && !S.super ? k : 0; if (n === 'super') return S.super ? snel : 0;
    if (n.startsWith('baan')) return S.multi ? 0 : S.combo > 0 ? snel : Math.floor(t * 2 + i) % 2 * 0.8; if (n.startsWith('pot')) return S.multi && S.pot[i] ? snel : 0; if (n.startsWith('om')) return Math.floor(t * 1.4 + i) % 3 === 0 ? 0.7 : 0; if (n === 'hol') return Math.floor(t * 2.2) % 2; if (n === 'hok') return S.kip.some(Boolean) ? k : 0;
    if (n.startsWith('kab')) return S.kab[i] ? 1 : 0; if (n.startsWith('kip')) return S.koorts > 0 ? snel : S.kip[i] ? 1 : 0; if (n.startsWith('maal')) return S.maal >= i ? 1 : 0; if (n.startsWith('red')) return S.koeien % 6 > i || (S.koeien && S.koeien % 6 === 0) ? 1 : 0; if (n === 'nogeens') return S.redden > 0 ? (S.redden < 3 ? snel : k) : S.bonusBal ? 1 : 0; if (n === 'hulp') return S.hulp ? 1 : 0; return 0;
  }
  tafel(x, dt) {
    const S = this.S, B = this.B, t = this.t, y0 = Math.max(0, Math.round(this.cam) - 8), h = Math.min(TH - y0, this.tH + 16), laag = (i) => x.drawImage(i, 0, y0 * D, TW * D, h * D, 0, y0, TW, h), zicht = (y, r = 30) => y > y0 - r && y < y0 + h + r; laag(B.veld);
    // sfeerlicht: donkerder bij tilt, kleurt mee tijdens de koeienregen
    if (S.multi || S.tilt) { x.globalCompositeOperation = 'multiply'; const a = 0.5 + 0.5 * Math.sin(t * 4.2); x.fillStyle = S.tilt ? '#544c48' : `rgb(255,${238 - 92 * a | 0},${228 - 112 * a | 0})`; x.fillRect(0, y0, TW, h); x.globalCompositeOperation = 'source-over'; }
    this.lampfeest = Math.max(0, this.lampfeest - dt); const br = []; for (const l of LAMPEN) if (zicht(l[2])) { const k = this.aan(l[0]); if (k > 0) { const r = l[3] === 'b' ? 24 : 12; x.globalAlpha = k; x.drawImage(B.lampen, (l[1] - r) * D, (l[2] - 12) * D, r * 2 * D, 24 * D, l[1] - r, l[2] - 12, r * 2, 24); br.push([l, k]); } }
    x.globalCompositeOperation = 'lighter'; for (const [l, k] of br) { x.globalAlpha = k * 0.75; x.drawImage(this.gloed(l[4]), Math.round(l[1]) - 26, Math.round(l[2]) - 26); } x.globalAlpha = 1;
    if (S.open && !S.tilt && zicht(330, 120)) { const p = 0.32 + 0.12 * Math.sin(t * 6); for (let j = 254; j < 372; j++) { const w = 13 + (j - 254) * 0.3, f = 1 - (j - 254) / 118; x.fillStyle = `rgba(${S.super ? '255,120,120' : '255,200,90'},${p * f * (((j - t * 60) % 12 + 12) % 12 < 5 ? 1.35 : 0.8)})`; x.fillRect(Math.round(148 - w), j, Math.round(w * 2), 1); } } x.globalCompositeOperation = 'source-over';
    // valdoelen K-O-E
    KOE.forEach(([a, b], i) => { const om = S.T.om[i], q = this.koeh ||= [1, 1, 1]; q[i] += ((om ? 0 : 1) - q[i]) * Math.min(1, dt * 16); const k = Math.round(q[i] * 9), w = b[0] - a[0] + 2, xx = a[0] - 1; x.fillStyle = '#0c0c08'; x.fillRect(xx, 295, w, 4); if (k > 0) { x.fillStyle = '#482008'; x.fillRect(xx, 298 - k, w, k + 1); x.fillStyle = '#f0a028'; x.fillRect(xx + 1, 298 - k, w - 2, k); x.fillStyle = '#fff0b0'; x.fillRect(xx + 1, 298 - k, w - 2, 2); if (k > 6) { x.fillStyle = '#ffffff'; x.fillRect(xx + w / 2 - 3 | 0, 298 - k + 4, 6, 3); x.fillStyle = '#e83050'; x.fillRect(xx + w / 2 - 1 | 0, 298 - k + 4, 2, 3); } } });
    this.lancering(x); const vrij = S.T.ballen.filter((b) => b.m === 'vrij'), hoog = S.T.ballen.filter((b) => b.m === 'baan');
    for (const b of vrij) { x.fillStyle = 'rgba(4,2,20,0.55)'; x.beginPath(); x.ellipse(b.x + 4, b.y + 5, 8, 7, 0, 0, 7); x.fill(); x.fillStyle = 'rgba(235,245,255,0.34)'; x.beginPath(); x.arc(b.x, b.y, 9.5, 0, 7); x.fill(); } this.sporen(x, dt); vrij.forEach((b) => this.bal(x, b, dt)); this.flippers(x);
    BUMPER.forEach(([a, b], i) => { if (!zicht(b)) return; const q = this.bumpt[i] = Math.max(0, this.bumpt[i] - dt), aan = q > 0 || S.koorts > 0 && Math.floor(t * 9 + i) % 2 || this.lampfeest > 0 && Math.floor(t * 12 + i) % 2, z = 1 + Math.sin(Math.min(1, q / 0.22) * 3.14) * 0.16, m = Math.round(40 * z); x.fillStyle = 'rgba(4,2,20,0.35)'; x.beginPath(); x.ellipse(a + 5, b + 6, 16, 15, 0, 0, 7); x.fill(); this.deel(x, `bump${i === 2 ? 1 : 0}${aan ? 'a' : ''}`, a - m / 2, b - 2 - m / 2, m, m); if (aan) { x.globalCompositeOperation = 'lighter'; x.drawImage(this.gloed(i === 2 ? '#a0d0ff' : '#ff9028', 44), a - 44, b - 46); x.globalCompositeOperation = 'source-over'; } });
    const spring = (k) => { const q = this.hop[k] = Math.max(0, (this.hop[k] || 0) - dt); return q > 0 ? Math.sin((q / 0.4) * 3.14) * 9 : 0; };
    if (zicht(365, 50)) for (let i = 0; i < 3; i++) { const a = KABOUTER[i][0], b = KIP[i][0]; this.deel(x, S.kab[i] ? 'solda' : 'sold', 5, a[1] - 5 - spring(`kabouter${i}`)); this.deel(x, S.kip[i] || S.koorts > 0 ? 'vata' : 'vat', 261, b[1] - 4 - spring(`kip${i}`) - (S.koorts > 0 ? Math.abs(Math.sin(t * 11 + i)) * 5 : 0)); }
    for (let i = 0; i < 2; i++) { const q = this.hop[`s${i}`] = Math.max(0, (this.hop[`s${i}`] || 0) - dt); if (q > 0) { x.strokeStyle = '#ffffff'; x.lineWidth = 3; x.beginPath(); const u = i ? -1 : 1, a = i ? 232 : 54, c = i ? 202 : 84; x.moveTo(a, 450); x.lineTo((a + c) / 2 + 7 * u, 480); x.lineTo(c, 517); x.stroke(); } }
    laag(B.boven); this.ufo(x, dt); if (zicht(250, 40)) { this.deel(x, 'kist', 173, 243 - spring('hok0')); if (this.barendt > 0) { this.barendt -= dt; const k = Math.min(1, this.barendt * 5, (1.8 - this.barendt) * 5), hh = Math.round(46 * k); const [a, b, c, d] = P.held; x.drawImage(B.los2, a * D, b * D, c * D, Math.min(d, hh) * D, HOL[0] - 20, HOL[1] + 4 - hh + Math.round(Math.sin(t * 12)), c, Math.min(d, hh)); } }
    this.wiekv += (0.6 - this.wiekv) * Math.min(1, dt * 1.1); this.wiek += this.wiekv * dt; if (zicht(222)) { x.fillStyle = 'rgba(4,2,20,0.25)'; const f = Math.floor((this.wiek * 8) % 8); this.deel(x, `molen${f}`, 3, 199); }
    for (const b of hoog) { x.fillStyle = 'rgba(4,2,20,0.3)'; x.beginPath(); x.ellipse(Math.round(b.x) + 8, Math.round(b.y) + 13, 7, 6, 0, 0, 7); x.fill(); this.bal(x, b, dt); if (b.s > BANEN[b.b].st) { x.fillStyle = '#ffffff'; x.globalAlpha = 0.6; x.fillRect(Math.round(b.x) - 7, Math.round(b.y), 1, 4); x.fillRect(Math.round(b.x) + 7, Math.round(b.y), 1, 4); x.globalAlpha = 1; } }
    // ringen, vonken, veren en zwevende punten
    x.globalCompositeOperation = 'lighter'; this.ringen = this.ringen.filter((r) => (r.t += dt) < 0.45); for (const r of this.ringen) if (r.t > 0) { const k = r.t / 0.45; x.globalAlpha = (1 - k) * 0.9; x.strokeStyle = r.kl; x.lineWidth = 3 * (1 - k) + 1; x.beginPath(); x.arc(r.x, r.y, 14 + k * (r.r || 34), 0, 7); x.stroke(); } x.globalCompositeOperation = 'source-over';
    for (const q of this.fx) { q.t -= dt; q.vy += q.g * dt; if (q.veer !== undefined) { q.vx += Math.sin(t * 5 + q.veer) * 160 * dt; q.vy = Math.min(q.vy, 150); } q.x += q.vx * dt; q.y += q.vy * dt; x.globalAlpha = Math.min(1, q.t * 4); x.fillStyle = q.c; x.fillRect(Math.round(q.x), Math.round(q.y), q.s + (q.veer !== undefined && Math.sin(t * 9 + q.veer) > 0 ? 2 : 0), q.s); } this.fx = this.fx.filter((q) => q.t > 0); x.globalAlpha = 1;
    x.textAlign = 'center'; this.zweef = this.zweef.filter((q) => (q.t += dt) < 1.1); for (const q of this.zweef) { const y = Math.round(q.y - q.t * 26), a = Math.max(26, Math.min(250, Math.round(q.x))); x.globalAlpha = Math.min(1, (1.1 - q.t) * 4); x.font = `${q.g ? 22 : 15}px "Jersey 15"`; x.fillStyle = '#141008'; for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) x.fillText(q.s, a + i, y + j); x.fillStyle = q.g ? (Math.floor(t * 12) % 2 ? '#ffffff' : '#ffe058') : '#ffffff'; x.fillText(q.s, a, y); } x.globalAlpha = 1;
    if (this.flits > 0) { this.flits = Math.max(0, this.flits - dt * 1.9); x.globalCompositeOperation = 'lighter'; x.globalAlpha = Math.min(0.34, this.flits * 0.5); x.fillStyle = this.flitsk; x.fillRect(0, y0, TW, h); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; }
  }
  lancering(x) { // veer, stok en krachtmeter
    const k = this.kracht ?? 0, y = 613 + Math.round(k * 16); x.fillStyle = '#e83850'; x.fillRect(281, y, 13, 4); x.fillStyle = '#ffb0b8'; x.fillRect(281, y, 13, 1); for (let j = y + 4, i = 0; j < 640; j += Math.max(2, Math.round((640 - y) / 7)), i++) { x.fillStyle = i % 2 ? '#8890b0' : '#e0e8ff'; x.fillRect(282, j, 11, 1); }
    if (this.kracht !== null) { x.fillStyle = '#10120a'; x.fillRect(266, 520, 9, 82); for (let i = 0; i < 20; i++) { x.fillStyle = i / 20 < k ? (i < 8 ? '#68ff80' : i < 14 ? '#ffe058' : '#ff5048') : '#343c24'; x.fillRect(268, 597 - i * 4, 5, 3); } }
  }
  flippers(x) { FLIP.forEach((f, i) => { const k = Math.max(0, Math.min(FN - 1, Math.round(((this.S.T.fl[i].a - RUST) / (OP - RUST)) * (FN - 1)))), [a, b, c, d] = P[`flip${k}`]; x.save(); x.translate(f.x, f.y); if (f.k < 0) x.scale(-1, 1); x.globalAlpha = 0.35; x.filter = 'none'; x.fillStyle = '#04020c'; const h = this.S.T.fl[i].a; x.beginPath(); x.moveTo(3 * f.k, 11); x.lineTo(Math.cos(h) * 44 + 3 * f.k, Math.sin(h) * 47 + 10); x.lineWidth = 9; x.lineCap = 'round'; x.strokeStyle = '#04020c'; x.stroke(); x.globalAlpha = 1; x.drawImage(this.B.los2, a * D, b * D, c * D, d * D, -9, -27, c, d); x.restore(); }); }
  sporen(x, dt) { for (const b of this.S.T.ballen) if (b.m === 'vrij' && Math.hypot(b.vx, b.vy) > 330) this.spoor.push({ x: b.x, y: b.y, t: 0.13, k: b.koe }); this.spoor = this.spoor.filter((q) => (q.t -= dt) > 0); x.globalCompositeOperation = 'lighter'; for (const q of this.spoor) { x.globalAlpha = (q.t / 0.13) * 0.3; x.fillStyle = q.k ? '#ffa0d0' : '#a0d8ff'; const r = 2 + (q.t / 0.13) * 4; x.beginPath(); x.arc(Math.round(q.x), Math.round(q.y), r, 0, 7); x.fill(); } x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; }
  // de bal: spiegelend staal dat de tafel om zich heen laat zien, of een zwart met gele granaat
  bal(x, b, dt) {
    const m = b.r, w = Math.hypot(b.vx, b.vy) * dt / R; if (w > 0.001 && b.koe) { const v = Math.hypot(b.vx, b.vy), ax = -b.vy / v, ay = b.vx / v, c = Math.cos(w), s = Math.sin(w), q = 1 - c, d = [c + ax * ax * q, ax * ay * q, ay * s, ax * ay * q, c + ay * ay * q, -ax * s, -ay * s, ax * s, c]; b.r = [0, 1, 2].flatMap((i) => [0, 1, 2].map((j) => d[i * 3] * m[j] + d[i * 3 + 1] * m[3 + j] + d[i * 3 + 2] * m[6 + j])); }
    const g = this.balc.getContext('2d'), im = g.createImageData(15 * D, 15 * D), Q = im.data, V = this.spiegel, r = b.r, bx = Math.round(b.x), by = Math.round(b.y);
    for (let j = 0; j < 15 * D; j++) for (let i = 0; i < 15 * D; i++) {
      const u = ((i + 0.5) / D - 7.5) / 7.2, v = ((j + 0.5) / D - 7.5) / 7.2, q = u * u + v * v; if (q > 1) continue; const z = Math.sqrt(1 - q), o = (j * 15 * D + i) * 4, l = -u * 0.45 - v * 0.6 + z * 0.66; let kl;
      if (b.koe) { const X = r[0] * u + r[3] * v + r[6] * z, Y = r[1] * u + r[4] * v + r[7] * z, Z = r[2] * u + r[5] * v + r[8] * z, vlek = Math.sin(X * 3.1 + 1) + Math.sin(Y * 3.7 + Z * 1.6) + Math.sin(Z * 3.3 - X * 1.9 + 2); kl = Z > 0.86 ? [255, 90, 60] : vlek > 0.55 ? [38, 32, 30] : [255, 190, 48]; const k = 0.5 + 0.62 * Math.max(0, l); kl = kl.map((n) => n * k); }
      else { const px = Math.max(0, Math.min(TW - 1, bx + Math.round(u * 52))), py = Math.max(0, Math.min(TH - 1, by + Math.round(v * 52))), n = (py * TW + px) * 4, k = 0.42 + 0.5 * z, e = v < -0.1 ? 105 * (1 - Math.abs(v + 0.55) * 1.3) : 26 * (v > 0.55 ? 2.4 : 0.6), gr = (V[n] + V[n + 1] + V[n + 2]) / 3, f = (c) => (gr + (V[n + c] - gr) * 0.45) * k * 0.55 + e * 1.35; kl = [f(0) + 104, f(1) + 112, f(2) + 128]; }
      const sp = Math.max(0, l) ** 26 * 260, rand = q > 0.8 ? 0.16 : 1; Q[o] = (kl[0] + sp) * rand; Q[o + 1] = (kl[1] + sp) * rand; Q[o + 2] = (kl[2] + sp) * rand; Q[o + 3] = 255;
    }
    g.putImageData(im, 0, 0); x.drawImage(this.balc, Math.round(b.x * D) / D - 7.5, Math.round(b.y * D) / D - 7.5, 15, 15);
  }
  ufo(x, dt) {
    const S = this.S, t = this.t; this.ufot = Math.max(0, this.ufot - dt); const q = this.ufot, stuk = q > 1.0 && S.super === false && this.dmd.nu && this.dmd.nu.naam === 'superjackpot', a = 96 + Math.round(Math.sin(t * 1.3) * 2 + (q > 0 ? Math.sin(t * 60) * Math.min(3, q * 5) : 0)), b = 198 + Math.round(Math.sin(t * 2.1) * 2); if (b + 60 < this.cam - 10 || b > this.cam + this.tH) return;
    x.fillStyle = 'rgba(4,2,20,0.3)'; x.beginPath(); x.ellipse(a + 60, b + 54, 44, 12, 0, 0, 7); x.fill(); if (Math.random() < dt * (q > 0 ? 40 : 7)) this.fx.push({ x: a + 14 + Math.random() * 8, y: b + 5, vx: -6, vy: -26, g: -8, t: 0.8, c: ['#50545c', '#787c80', '#a0a4a0'][Math.floor(Math.random() * 3)], s: 3 }); this.deel(x, 'tank', a, b - 5); const aan = Math.floor(t * (S.open || q > 0 || this.lampfeest > 0 ? 10 : 2.5)) % 2 === 0, lx = a + 47, ly = b - 3; this.deel(x, aan ? 'ul1' : 'ul0', lx - 4.5, ly - 3.5); // zwaailicht op de koepel
    if (aan) { x.globalCompositeOperation = 'lighter'; x.globalAlpha = 0.7; x.drawImage(this.gloed(S.super ? '#ff4048' : S.open ? '#58f068' : '#ffd838', 14), lx - 14, ly - 14); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; }
    if (stuk) for (let i = 0; i < 2; i++) this.fx.push({ x: a + 14 + Math.random() * 76, y: b + 14 + Math.random() * 34, vx: (Math.random() - 0.5) * 60, vy: -30 - Math.random() * 50, g: -30, t: 0.5, c: ['#ffffff', '#ffe058', '#ff7030', '#808098'][Math.floor(Math.random() * 4)], s: 3 + Math.floor(Math.random() * 3) });
  }
  // ---------- de achterwand rechts: de commando en de tank, puntenscherm en de stand ----------
  zijkant(x, dt) {
    if (this.rechtop) { this.bovenkant(x, dt); return; } const S = this.S, t = this.t, a = this.x0 + TW + 8, y = Math.max(0, Math.floor((this.H - MH) / 2)); this.dorp(x, a, y);
    if (this.kies || this.uitslag) { const b = this.stand(); tekenBord(x, a, y + 6, b.l, b.plek, t, b.samen); };
    this.lijst(x, dt, a, y + 157);
    // onderste strook: ballen, koeien en wat er brandt
    const sy = y + 251; x.fillStyle = '#1a1e14'; x.fillRect(a - 2, sy, 204, 33); x.fillStyle = '#6c7840'; x.fillRect(a - 2, sy, 204, 1); const T = (s, i, j, kl, kant = 'left') => { x.font = '15px "Jersey 15"'; x.textAlign = kant; x.fillStyle = kl; x.fillText(s, i, j); };
    T('BAL', a + 4, sy + 13, '#c8d090'); for (let i = 0; i < 3; i++) { x.fillStyle = i + 1 < S.bal ? '#38205c' : i + 1 === S.bal ? '#ffe058' : '#c8d0f0'; x.beginPath(); x.arc(a + 34 + i * 12, sy + 8, 4, 0, 7); x.fill(); } T('BEVRIJD', a + 78, sy + 13, '#c8d090'); for (let i = 0; i < Math.min(3, S.koeien); i++) this.deel(x, 'kooi', a + 120 + i * 18, sy + 1, 15, 15); if (S.koeien > 3) T(`+${S.koeien - 3}`, a + 180, sy + 13, '#ffe058');
    const nog = this.kies ? [this.stand().l.length ? 'Zet jij een nieuwe topscore neer?' : 'Vul je naam in en speel!', '#ffe058'] : this.uitslag ? [this.stand().plek >= 0 ? `${this.naam} staat op plek ${this.stand().plek + 1}!` : 'Net niet op het bord. Nog eens?', '#ffe058'] : S.super ? ['Alles of niets: raak de tank!', '#ff8090'] : S.multi ? ['Schiet beide hellingen: jackpot!', '#ffb060'] : S.open ? ['De tank is open: schiet!', '#68ff80'] : S.koeien % 2 ? ['Nog een keer: luchtaanval!', '#ffe058'] : ['Raak T-N-T en open de tank', '#ffe898']; T(nog[0], a + 100, sy + 28, nog[1], 'center');
  }
  dorp(x, a, y) { // de commando en de tank voor het brandende dorp
    const B = this.B, t = this.t; x.fillStyle = '#080a08'; x.fillRect(a - 2, y + 4, 204, 150); x.drawImage(B.achter, 0, 0, 200 * D, 146 * D, a, y + 6, 200, 146);
    const k = (t % 2.6) / 2.6, stoot = k < 0.08 ? 3 * (1 - k / 0.08) : 0, ux = a + 97 + Math.round((stoot + Math.sin(t * 0.7) * 2) * D) / D, uy = y + 82 + Math.round(Math.sin(t * 9)) / D; this.deel(x, 'tank', ux, uy, 0, 0, true);
    if (k < 0.09) { x.globalCompositeOperation = 'lighter'; x.drawImage(this.gloed('#ffb040', 26), ux - 26, uy - 11); x.drawImage(this.gloed('#fff0c0', 12), ux - 12, uy + 3); x.globalCompositeOperation = 'source-over'; } this.deel(x, 'logo', a + 68, y + 8);
    if (this.flits > 0) { x.globalCompositeOperation = 'lighter'; x.globalAlpha = Math.min(0.4, this.flits * 0.4); x.fillStyle = this.flitsk; x.fillRect(a, y + 6, 200, 146); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; }
  }
  lijst(x, dt, a, dy) { // puntenscherm in een metalen lijst
    const S = this.S; x.fillStyle = '#50587c'; x.fillRect(a - 2, dy, 204, 90); x.fillStyle = '#c0c8e8'; x.fillRect(a - 2, dy, 204, 1); x.fillRect(a - 2, dy, 1, 90); x.fillStyle = '#20203c'; x.fillRect(a + 1, dy + 3, 198, 84); x.drawImage(this.dmd.teken(dt, S), a + 4, dy + 5); x.globalCompositeOperation = 'lighter'; x.globalAlpha = 0.05; x.fillStyle = '#ff9040'; x.fillRect(a + 4, dy + 5, 192, 80); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
  }
  bovenkant(x, dt) { // rechtop: puntenscherm bovenaan, met links de ballen en de bevrijde dorpelingen
    const S = this.S, t = this.t, a = Math.round((this.W - 200) / 2), y = Math.max(0, this.top - SK); x.fillStyle = '#1a1e14'; x.fillRect(0, 0, this.W, this.top - 1); x.fillStyle = '#6c7840'; x.fillRect(0, this.top - 2, this.W, 2); this.lijst(x, dt, a, y);
    const m = Math.round((a - 2) / 2), T = (s, j, kl) => { x.font = '15px "Jersey 15"'; x.textAlign = 'center'; x.fillStyle = kl; x.fillText(s, m, j); }; T('BAL', y + 18, '#c8d090'); for (let i = 0; i < 3; i++) { x.fillStyle = i + 1 < S.bal ? '#38205c' : i + 1 === S.bal ? '#ffe058' : '#c8d0f0'; x.beginPath(); x.arc(m - 13 + i * 13, y + 28, 4, 0, 7); x.fill(); }
    T('BEVRIJD', y + 54, '#c8d090'); this.deel(x, 'kooi', m - 20, y + 59, 20, 20); T(`   ${S.koeien}`, y + 75, '#ffe058');
    if (this.kies) { const b = Math.round(this.x0 + 46), k = this.top + 6; this.dorp(x, b, k - 6); x.save(); { const q = this.stand(); tekenBord(x, b, this.top + this.tH - 162, q.l, -1, t, q.samen); } x.restore(); }
    else if (this.uitslag && this.uitslag.t > 0.05) { const q = this.stand(); tekenBord(x, Math.round(this.x0 + 46), this.top + 252, q.l, q.plek, t, q.samen); }
  }
  eind(x, dt) {
    const u = this.uitslag, cx = this.x0 + TW / 2 - 12, cy = this.rechtop ? this.top + 108 : Math.round(this.H * 0.36); u.t += dt; x.fillStyle = `rgba(12,12,10,${Math.min(0.62, u.t * 2)})`; x.fillRect(this.x0, this.top, TW, this.tH); sterren(x, u.t, u.st, { cx, cy, straal: 170, perfect: u.perfect }); if (u.perfect) perfectTekst(x, u.t, cx, cy - 44, 34); if (u.perfect && !this.klok && !u.regen && u.t >= REGEN) { u.regen = true; this.g.sound.perfect(); } const s = this.g.sound; while (!this.klok && u.klonk < u.st * 2 && u.t >= (u.klonk % 2 ? LAND : VALT)(u.klonk >> 1)) { const i = u.klonk++; s[i % 2 ? 'ster' : 'val'](i >> 1, i === u.st * 2 - 1); }
    x.textAlign = 'center'; const T = (q, y, m, kl) => { x.font = `${m}px "Jersey 15"`; x.fillStyle = '#141008'; for (const [i, j] of [[2, 0], [-2, 0], [0, 2], [0, -2]]) x.fillText(q, cx + i, y + j); x.fillStyle = kl; x.fillText(q, cx, y); }; T(punten(u.n), cy + 66, 30, '#ffffff'); if (u.t > STERTIJD) T(u.record && !u.eerste ? 'Nieuw record!' : u.eerste ? 'Je eerste score!' : `Je record is ${punten(this.g.score.rec('flipper').pts || 0)}`, cy + 88, 15, '#ffe058'); if (u.t > STERTIJD && u.munten) T(`+${u.munten} ${u.munten === 1 ? 'munt' : 'munten'}`, cy + 104, 15, '#ffd070');
  }
}
