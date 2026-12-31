// De regels van Staalstorm: kogels, vijanden, wapens, gevangenen en het beeld dat meeschuift. Tekent niets, zodat een speelrobot het ook zonder scherm kan spelen.
// Kaarten: kommandokaart.js. Eindbazen: kommandobazen.js. Tekening: kommandokip.js. Vaste stap van 1/60 seconde.
import { MISSIES, hoogte } from './kommandokaart.js';
import { BAZEN } from './kommandobazen.js';

export const HB = 224, STAP = 1 / 60;
export const WAPEN = { // n = hoeveel schoten je krijgt, r = schoten per seconde
  K: { naam: 'Geweer', n: Infinity, r: 6 }, M: { naam: 'Mitrailleur', n: 200, r: 14 }, H: { naam: 'Hagelgeweer', n: 24, r: 1.9 }, V: { naam: 'Raketwerper', n: 30, r: 3.2 }, P: { naam: 'Vlammenwerper', n: 160, r: 20 },
};
const klem = (v, a, b) => Math.max(a, Math.min(b, v)), GR = Math.PI / 180;
const HP = { sol: 1, gren: 1, baz: 2, schild: 1, rat: 1, kraai: 1, para: 1, nest: 8, tank: 55, vat: 3, mijn: 1, snip: 1, motor: 3, vlam: 3, jeep: 11 }, PUNT = { sol: 100, gren: 150, baz: 200, schild: 250, rat: 80, kraai: 120, para: 150, nest: 500, tank: 3000, vat: 50, mijn: 100, snip: 300, motor: 250, vlam: 300, jeep: 1500 };
const VAK = { sol: [8, 34], gren: [8, 34], baz: [9, 28], schild: [9, 34], rat: [12, 14], kraai: [10, 10], para: [8, 34], nest: [18, 30], tank: [32, 34], vat: [9, 24], mijn: [6, 6], snip: [10, 27], motor: [23, 34], vlam: [9, 35], jeep: [42, 40] }; // halve breedte en hoogte
export const LEUK = ['mais', 'peer', 'munt', 'bier'];

export const NIVEAU = [{ naam: 'Makkelijk', levens: 5, zwaar: 0.72, kogel: 0.78, punten: 0.5 }, { naam: 'Normaal', levens: 3, zwaar: 1, kogel: 1, punten: 1 }, { naam: 'Moeilijk', levens: 3, zwaar: 1.3, kogel: 1.18, punten: 1.5, extra: 1 }]; // zwaar: hoe snel vijanden richten en hoeveel een eindbaas kan hebben; extra: meer man per golf

export class Spel {
  constructor(uit, nr = 0, { W = 440, zaad = 1, lvl = 0, niveau = 1 } = {}) {
    this.meld = uit; this.nr = nr; this.M = MISSIES[nr]; this.W = W; this.z = zaad >>> 0; this.lvl = lvl; this.t = 0; this.cx = 0; this.score = 0; this.N = NIVEAU[niveau]; this.levens = this.N.levens; this.vrij = []; this.totaal = this.M.komt.filter((k) => k[1] === 'gev').length; this.reeks = 0; this.reekst = 0; this.dood = 0; this.klok = this.M.tijd;
    this.V = []; this.kg = []; this.gr = []; this.items = []; this.gev = []; this.knal = []; this.wag = []; this.jets = []; this.lijst = [...this.M.komt].sort((a, b) => a[0] - b[0]); this.li = 0; this.sl = 0; this.lock = null; this.baas = null; this.einde = null; this.traag = 0; this.zwaar = (1 + lvl * 0.12) * this.N.zwaar; this.beste = 1; this.schoten = 0; this.raak = 0;
    this.p = { x: 70, y: -20, vx: 0, vy: 0, kijk: 1, hoek: 0, wapen: 'K', ammo: Infinity, ei: 10, wacht: 0, val: 1, veilig: 3, t: 0, loop: 0, schoot: 9, gooit: 9, pikt: 9, grond: false }; this.in = { x: 0, y: 0, vuur: false, spring: false, gooi: false };
    this.meld('start', {});
  }
  r() { this.z = (Math.imul(this.z, 1664525) + 1013904223) >>> 0; return this.z / 4294967296; }
  grond(x) { return hoogte(this.M, x); }
  vloer(x, y0, y1, door = false) { let g = this.grond(x); if (!door) for (const [a, b, h] of this.M.vlak) if (x > a - 3 && x < b + 3 && y0 <= h + 1.5 && y1 >= h && h < g) g = h; return g; }
  nat(x) { return this.M.water.find(([a, b]) => x > a && x < b); }
  mis(x) { return x < this.cx - 60 || x > this.cx + this.W + 60; }
  boem(soort, x, y) { this.knal.push({ s: soort, x, y, t: 0 }); this.meld('knal', { soort, x, y }); }

  // ---------- een stap ----------
  stap(inv) {
    const dt = STAP; this.t += dt; this.in = inv; const p = this.p;
    if (!this.einde && this.cx > 0 && !p.dood) { const k = Math.ceil(this.klok); this.klok -= dt; if (Math.ceil(this.klok) !== k && this.klok < 10) this.meld('tik', {}); if (this.klok <= 0) { this.klok = 60; this.raakSpeler('tijd'); } }
    this.reekst -= dt; if (this.reekst <= 0 && this.reeks) { this.reeks = Math.max(0, this.reeks - 2); this.reekst = 0.6; }
    this.speler(dt); this.komen(); for (const v of this.V) this.vijand(v, dt); this.V = this.V.filter((v) => !v.weg);
    if (this.baas) this.baas.stap(dt); this.kogels(dt); this.gegooid(dt); this.spullen(dt);
    this.knal = this.knal.filter((k) => (k.t += dt) < 1.4); this.beeld(dt);
  }
  get maal() { return this.reeks < 3 ? 1 : this.reeks < 7 ? 2 : this.reeks < 13 ? 4 : 8; }
  punten(n, x, y) { const m = this.maal, k = Math.round(n * m * this.N.punten); this.score += k; this.meld('punten', { n: k, m, x, y }); this.beste = Math.max(this.beste, m); }
  // ---------- het beeld ----------
  beeld(dt) {
    const p = this.p, L = this.M.lang - this.W; let doel = p.x - this.W * 0.38 + (p.wagen ? 20 : 0); const s = this.M.slot[this.sl];
    if (this.lock) doel = Math.min(doel, this.lock.x); else if (s && this.cx >= s.x - 1 && !this.einde) { this.cx = s.x; this.lock = { x: s.x, g: -1, wacht: 0.4 }; this.sl++; this.meld('slot', {}); } else if (s) doel = Math.min(doel, s.x);
    if (this.lock) { this.lock.wacht -= dt; const over = this.V.filter((v) => !v.dood && v.golf).length; if (this.lock.wacht <= 0 && (this.lock.g < 0 || over === 0)) { const G = this.M.slot[this.sl - 1].golven; this.lock.g++; if (this.lock.g >= G.length) { this.lock = null; this.meld('verder', {}); } else { (this.N.extra ? [...G[this.lock.g], ['para', 0.25], ['sol', 1]] : G[this.lock.g]).forEach(([soort, f], i) => { const van = f === 0 ? this.cx - 22 - i * 16 : f === 1 ? this.cx + this.W + 22 + i * 22 : this.cx + this.W * f; this.maak(soort, van, { golf: 1, dir: f === 0 ? 1 : -1 }); }); this.lock.wacht = 1; } } }
    doel = klem(doel, this.cx, L); this.cx = Math.min(L, this.cx + Math.min((doel - this.cx) * Math.min(1, dt * 7), 260 * dt)); if (L - this.cx < 0.6) this.cx = L;
    if (!this.baas && !this.einde && this.cx >= L && BAZEN[this.M.baas]) { this.baas = new BAZEN[this.M.baas](this); this.meld('baas', { naam: this.M.baasnaam }); }
  }
  komen() { while (this.li < this.lijst.length && this.lijst[this.li][0] <= this.cx + this.W + 24) { const [x, s, o, y] = this.lijst[this.li++]; this.maak(s, x, o, y); } }
  maak(s, x, o = {}, y) {
    if (s === 'gev') { this.gev.push({ wie: o[0], geeft: o[1], x, y: y ?? this.grond(x), st: 'vast', t: 0 }); return; }
    if (s === 'trekker') { this.wag.push({ x, y: this.grond(x), vx: 0, vy: 0, hp: 6, kan: 0, ammo: 10, rol: 0, terug: 0, wacht: 0, t: 0 }); return; }
    if (s === 'jet') { const d = this.r() < 0.5 ? -1 : 1; this.jets.push({ x: this.cx + (d > 0 ? -190 : this.W + 190), y: 46, dir: d, wacht: 0.55 }); this.tapijt(klem(this.p.x + (this.r() - 0.5) * 190, this.cx + 50, this.cx + this.W - 50), 44, (x) => 0.95 + (d > 0 ? x - this.cx : this.cx + this.W - x) / 560); this.meld('jet', {}); return; }
    const yy = s === 'kraai' ? 56 + this.r() * 30 : s === 'para' ? -30 - this.r() * 30 : o.y ?? this.vloer(x, -99, 999, true);
    const v = { s, x, y: yy, vx: 0, vy: 0, hp: HP[s], dir: o.dir || -1, st: s === 'para' ? 'val' : 'loop', t: 0, f: this.r() * 8, ver: 110 + this.r() * 100, golf: o.golf, wacht: o.wacht, blijf: !!o.y, k: this.r() }; if (s === 'schild') v.schild = 9; if (s === 'motor') { v.st = 'rit'; v.dir = o.dir || -1; this.meld('brom', { x }); } if (s === 'snip') { v.st = 'sta'; v.hoek = 0; v.wt = 0.7 + v.k; } if (s === 'nest') { v.st = 'sta'; v.hoek = 0; } if (s === 'tank') v.hp = Math.round(v.hp * this.zwaar); this.V.push(v); return v;
  }
  tapijt(gat, stap, wacht) { for (let x = this.cx + 18; x < this.cx + this.W - 8; x += stap) if (Math.abs(x - gat) > 40) this.gr.push({ s: 'valbom', x, y: 74, vx: 0, vy: 60, g: 380, wacht: wacht(x), van: 1, t: 0, kruis: 1 }); } // bommen op kruisjes, met een gat erin
  // ---------- de speler ----------
  speler(dt) {
    const p = this.p, i = this.in; p.t += dt; p.schoot += dt; p.gooit += dt; p.pikt += dt; p.wacht -= dt; p.veilig = Math.max(0, p.veilig - dt);
    if (p.dood) { p.dood += dt; p.vy += 700 * dt; p.x += p.vx * dt; const y1 = p.y + p.vy * dt, g = this.vloer(p.x, p.y, y1); if (y1 >= g && p.vy > 0) { p.y = g; p.vy = 0; p.vx *= 0.8; p.ligt = true; } else p.y = y1; if (p.dood > 1.7) { if (this.levens > 0) this.terug(); else if (!this.einde) { this.einde = { win: false, t: 0 }; this.meld('einde', { win: false }); } } return; }
    if (this.einde && this.einde.win) { p.vx = 0; const y1 = p.y + 240 * dt; p.y = Math.min(this.vloer(p.x, p.y, y1), y1); p.juich = (p.juich || 0) + dt; return; }
    if (p.val) { // aan de parachute naar beneden
      p.vy = 72; p.x = klem(p.x + i.x * 40 * dt, this.cx + 14, this.cx + this.W - 14); const y1 = p.y + p.vy * dt, g = this.vloer(p.x, p.y, y1); p.y = Math.min(y1, g); if (p.y >= g) { p.val = 0; p.vy = 0; p.grond = true; p.veilig = 1.6; this.meld('land', {}); } if (i.vuur || i.gooi) this.vuur(p, i); return;
    }
    if (p.wagen) { this.rijden(p.wagen, dt); return; }
    const k0 = p.kijk; if (i.x) p.kijk = Math.sign(i.x); else if (i.kant) p.kijk = i.kant; p.buk = p.grond && i.y > 0.45 && !i.spring; this.richt(p, i, dt, k0 !== p.kijk);
    const snel = p.buk ? 42 : 106, wil = Math.abs(i.x) > 0.25 ? Math.sign(i.x) * snel : 0; p.vx += klem(wil - p.vx, -1100 * dt, 1100 * dt); const o = p.x; p.x = klem(p.x + p.vx * dt, this.cx + 10, Math.min(this.cx + this.W - 10, this.M.lang - 10)); if (p.grond) p.loop = Math.abs(p.vx) > 12 ? p.loop + Math.abs(p.x - o) / (p.buk ? 29 : 56) : 0; // zo ver komt hij in een hele cyclus (GANG in leger.py), dan glijden de voeten niet
    if (i.spring) { if (p.grond && i.y > 0.45 && p.y < this.grond(p.x) - 4) { p.door = 0.22; p.grond = false; p.vy = 60; } else if (p.grond || p.lucht < 0.09) { p.vy = -304; p.grond = false; p.lucht = 9; p.hoog = true; this.meld('spring', {}); } else p.wil = 0.12; }
    p.wil = Math.max(0, (p.wil || 0) - dt); if (p.wil && p.grond) { p.wil = 0; p.vy = -304; p.grond = false; p.lucht = 9; p.hoog = true; this.meld('spring', {}); } if (p.hoog && !i.houd && p.vy < -130) p.vy = -130; p.door = Math.max(0, (p.door || 0) - dt);
    if (p.grond) { const g = this.vloer(p.x, p.y - 8, p.y + 7, p.door > 0); if (g <= p.y + 7) { p.y = g; p.lucht = 0; } else { p.grond = false; p.vy = 20; p.hoog = false; } }
    if (!p.grond) { p.lucht = (p.lucht || 0) + dt; p.vy = Math.min(420, p.vy + 830 * dt); const y1 = p.y + p.vy * dt, g = this.vloer(p.x, p.y, y1, p.door > 0); if (p.vy > 0 && y1 >= g) { p.y = g; p.grond = true; p.vy = 0; p.lucht = 0; this.meld('land', { nat: !!this.nat(p.x) }); } else p.y = Math.min(y1, this.grond(p.x)); }
    for (const w of this.wag) if (!w.stuk && !w.weg && Math.abs(w.x - p.x) < 22 && (i.y > 0.45 || (p.vy > 0 && !p.grond && p.y > w.y - 40)) && (w.uit || 0) <= 0) { p.wagen = w; p.vx = 0; p.grond = true; w.hp = Math.max(w.hp, 3); this.meld('instap', {}); return; }
    this.vuur(p, i);
  }
  // het geweer draait vloeiend mee, van recht omhoog (-90 graden) tot recht omlaag (90, alleen in de lucht); duim en muis geven zelf een hoek, toetsen alleen de hoofdrichtingen
  mikpunt(p, i) { if (p.buk) return 0; const a = i.hoek !== undefined ? i.hoek : i.y < -0.4 ? (Math.abs(i.x) > 0.4 ? -45 : -90) * GR : i.y > 0.45 && !p.grond ? (Math.abs(i.x) > 0.4 ? 45 : 90) * GR : 0; return klem(a, -90 * GR, (p.grond ? 30 : 90) * GR); }
  richt(p, i, dt, om) { const doel = this.mikpunt(p, i); if (om && Math.abs(p.hoek) > 0.5 && doel * p.hoek > 0) p.hoek = Math.sign(p.hoek) * 90 * GR; const v = (doel ? 600 : 900) * GR * dt; p.hoek += klem(doel - p.hoek, -v, v); } // wie zich omdraait, zwaait over zijn hoofd heen
  loopmond(p) { const h = p.buk ? 21.2 : 26.2, a = p.hoek, l = p.wapen === 'K' ? 21.5 : 27.5, om = klem(-a / GR / 45 - 1, 0, 1), ox = 1.5 + 5.5 * om, oy = -h + 2.4 * om; return [p.x + p.kijk * (ox + Math.cos(a) * l), p.y + oy + Math.sin(a) * l, a]; }
  vuur(p, i) {
    if (i.gooi && p.gooit > 0.32) { if (p.ei > 0) { p.ei--; p.gooit = 0; this.gr.push({ s: 'ei', x: p.x + p.kijk * 8, y: p.y - 30, vx: p.kijk * 128 + p.vx * 0.55, vy: -205, van: 0, t: 0 }); this.meld('gooi', {}); } else if (i.gooi) this.meld('leeg', {}); }
    if (!i.vuur || p.wacht > 0) return;
    const dicht = this.V.find((v) => !v.dood && ['sol', 'gren', 'baz', 'schild', 'rat', 'para', 'snip', 'vlam'].includes(v.s) && Math.abs(v.y - p.y) < 22 && (v.x - p.x) * p.kijk > -6 && (v.x - p.x) * p.kijk < 27); if (dicht && Math.abs(p.hoek) < 0.35) { p.pikt = 0; p.wacht = 0.24; this.meld('pik', { x: dicht.x, y: dicht.y - 20 }); this.tref(dicht, 4, 'pik', p.kijk); return; }
    const w = WAPEN[p.wapen], [x, y, a0] = this.loopmond(p), a = Math.abs(a0) < 0.09 ? this.bij(x, y, p.kijk) : this.zuig(x, y, p.kijk, a0); p.wacht = 1 / w.r; p.schoot = 0; this.schoten++; const D = (h, v, q) => this.kg.push({ x, y, vx: Math.cos(h) * v * p.kijk, vy: Math.sin(h) * v, van: 0, t: 0, a: h, k: p.kijk, ...q });
    if (p.wapen === 'K') D(a, 460, { s: 'kogel', d: 1 }); if (p.wapen === 'M') D(a + (this.r() - 0.5) * 0.09, 500, { s: 'korrel', d: 1 }); if (p.wapen === 'V') D(a + (this.r() - 0.5) * 0.3, 250, { s: 'pijl', d: 4 });
    if (p.wapen === 'P') D(a + (this.r() - 0.5) * 0.24, 230 + p.vx * p.kijk * 0.5, { s: 'peper', d: 0.6, duur: 0.5, door: 1, geraakt: new Set() });
    if (p.wapen === 'H') { this.kg.push({ s: 'hagel', x, y, vx: 0, vy: 0, a, k: p.kijk, van: 0, t: 0, d: 0, duur: 0.3 }); for (const v of [...this.V, ...(this.baas ? [this.baas] : [])]) { if (v.dood) continue; const vakken = v.vakken ? v.vakken() : [this.vak(v)]; for (const [bx, by, bw, bh] of vakken) { const mx = klem(x, bx, bx + bw) - x, my = klem(y, by, by + bh) - y, l = Math.hypot(mx, my), h = Math.atan2(my, mx * p.kijk); if (l < 92 && (l < 14 || Math.abs(Math.atan2(Math.sin(h - a), Math.cos(h - a))) < 0.42)) { if (v.vakken) v.raak(7, x + mx, y + my); else this.tref(v, 7, 'hagel', p.kijk); break; } } } for (const q of this.kg) if (q.van && q.s === 'raket' && Math.hypot(q.x - x, q.y - y) < 80) { q.weg = true; this.boem('klein', q.x, q.y); } }
    this.meld('schot', { w: p.wapen, x, y, a, k: p.kijk }); if (p.ammo !== Infinity && --p.ammo <= 0) { p.wapen = 'K'; p.ammo = Infinity; p.wacht = 0.25; this.meld('op', {}); }
  }
  // op een helling zou je net over een vijand heen schieten: recht vooruit buigt het schot hooguit 14 graden mee
  bij(x, y, k) { let m = 999, h = 0; const V = this.V.filter((v) => !v.dood && v.s !== 'vat').map((v) => this.vak(v)); for (const [a, b, w, g] of V) { const d = (k > 0 ? a - x : x - a - w); if (d < 4 || d > 330 || d > m) continue; if (y > b + 2 && y < b + g - 2) { m = d; h = 0; continue; } const q = Math.atan2(b + g * 0.45 - y, d + w / 2); if (Math.abs(q) < 0.24) { m = d; h = q; } } return h; }
  // schuin helpt het spel ook een klein beetje: wie er tot 4 graden naast zit, raakt toch
  zuig(x, y, k, a) { let m = 300, h = a; for (const v of this.V) { if (v.dood || v.s === 'vat') continue; const [bx, by, bw, bh] = this.vak(v), dx = (bx + bw / 2 - x) * k, dy = by + bh / 2 - y, l = Math.hypot(dx, dy); if (l > m || l < 24) continue; const q = Math.atan2(dy, dx), d = Math.abs(Math.atan2(Math.sin(q - a), Math.cos(q - a))); if (d < 0.07 + Math.min(bw, bh) * 0.35 / l) { m = l; h = d < 0.07 ? q : a; } } return h; }
  terug() { const p = this.p; Object.assign(p, { x: klem(p.x, this.cx + 30, this.cx + this.W * 0.6), y: -24, vx: 0, vy: 0, dood: 0, ligt: false, val: 1, veilig: 3.4, wapen: 'K', ammo: Infinity, ei: Math.max(10, p.ei), buk: false, hoek: 0, wagen: null, grond: false }); this.meld('terug', {}); }
  raakSpeler(door) {
    const p = this.p; if (p.dood || p.veilig > 0 || this.einde) return false;
    if (p.wagen && door !== 'tijd') { const w = p.wagen; if (w.pijn > 0) return true; w.hp -= this.baas ? 2 : 1; w.pijn = 0.7; this.meld('wagenraak', { x: w.x, y: w.y - 24 }); if (w.hp <= 0) this.uitstap(true); return true; }
    if (p.wagen) this.uitstap(false); p.dood = 0.001; p.vy = -190; p.vx = -p.kijk * 60; this.levens--; this.dood++; this.reeks = 0; this.meld('dood', { door }); return true;
  }
  // ---------- de pantserwagen ----------
  rijden(w, dt) {
    const p = this.p, i = this.in; w.t += dt; w.wacht -= dt; w.terug = Math.max(0, w.terug - dt * 14); w.pijn = Math.max(0, (w.pijn || 0) - dt);
    w.vx += klem((Math.abs(i.x) > 0.25 ? Math.sign(i.x) * 98 : 0) - w.vx, -420 * dt, 420 * dt); w.x = klem(w.x + w.vx * dt, this.cx + 34, this.cx + this.W - 34); w.rol += w.vx * dt / 26; if (i.x) p.kijk = Math.sign(i.x); else if (i.kant) p.kijk = i.kant;
    if (i.spring && i.y > 0.45) { this.uitstap(false); return; } if (i.spring && w.op !== false) { w.vy = -262; w.op = false; this.meld('wagenspring', {}); } if (w.op === false) { w.vy += 760 * dt; w.y += w.vy * dt; const g = this.grond(w.x); if (w.vy > 0 && w.y >= g) { w.y = g; w.op = true; w.vy = 0; this.meld('bonk', { x: w.x, y: g }); } } else w.y = this.grond(w.x);
    const op = klem(-(i.hoek !== undefined ? i.hoek / GR : i.y < -0.4 ? (Math.abs(i.x) > 0.4 ? -45 : -90) : 0), 0, 90), doel = p.kijk > 0 ? op : 180 - op; p.hoek = 0; w.kan += klem(doel - w.kan, -330 * dt, 330 * dt); p.x = w.x; p.y = w.y; p.grond = true; p.buk = false;
    const h = -w.kan * Math.PI / 180, mx = w.x - 9 + Math.cos(h) * 24, my = w.y - 37 + Math.sin(h) * 24;
    if (i.vuur && w.wacht <= 0) { w.wacht = 1 / 13; const q = h + (this.r() - 0.5) * 0.08; this.kg.push({ s: 'korrel', x: mx, y: my, vx: Math.cos(q) * 520, vy: Math.sin(q) * 520, a: q, k: 1, d: 1, van: 0, t: 0 }); w.terug = 1.5; p.schoot = 0; this.meld('schot', { w: 'T', x: mx, y: my, a: h, k: 1 }); }
    if (i.gooi && p.gooit > 0.7 && w.ammo > 0) { p.gooit = 0; w.ammo--; w.terug = 7; this.gr.push({ s: 'bom', x: mx, y: my, vx: Math.cos(h) * 270, vy: Math.sin(h) * 270 - 70, van: 0, t: 0, d: 14, r: 48 }); this.meld('kanon', { x: mx, y: my }); }
    if (Math.abs(w.vx) > 30 || w.op === false) for (const v of this.V) if (!v.dood && ['sol', 'gren', 'baz', 'schild', 'rat', 'para', 'snip', 'motor', 'vlam'].includes(v.s) && Math.abs(v.x - w.x) < 32 && Math.abs(v.y - w.y) < 30) this.tref(v, 9, 'plet', Math.sign(w.vx) || 1);
  }
  uitstap(stuk) { const p = this.p, w = p.wagen; p.wagen = null; p.y = w.y - 26; p.vy = -230; p.grond = false; p.lucht = 9; p.hoog = false; p.veilig = Math.max(p.veilig, stuk ? 1.8 : 0.4); w.uit = 0.8; w.vx = 0; if (stuk) { w.stuk = true; this.boem('reus', w.x, w.y - 18); this.meld('wagenstuk', { x: w.x, y: w.y }); } else this.meld('spring', {}); }
  // ---------- de vijanden ----------
  vak(v) { const [b, h] = VAK[v.s], q = v.st === 'buk' ? h * 0.62 : h; return v.s === 'kraai' ? [v.x - b, v.y - h, b * 2, h * 2] : [v.x - b, v.y - q, b * 2, q]; }
  get doel() { const p = this.p; return p.wagen ? { x: p.x, y: p.y - 24 } : { x: p.x, y: p.y - (p.buk ? 13 : 20) }; }
  schiet(x, y, h, v = 135, s = 'vkogel', q = {}) { v *= this.N.kogel; this.kg.push({ s, x, y, vx: Math.cos(h) * v, vy: Math.sin(h) * v, a: h, k: 1, van: 1, t: 0, d: 1, ...q }); }
  tref(v, d, hoe, dir = 1) { // een vijand krijgt een klap
    if (v.dood || v.weg) return false; if (v.s === 'schild' && v.schild > 0 && hoe !== 'knal' && hoe !== 'plet' && hoe !== 'peper' && dir === -v.dir && v.st !== 'val') { v.schild -= d; v.pijn = 0.08; v.x += dir * 1.5; this.meld('ketst', { x: v.x + v.dir * 12, y: v.y - 20 }); if (v.schild <= 0) { v.s = 'sol'; v.st = 'schrik'; v.t = 0; this.meld('schildstuk', { x: v.x, y: v.y - 18 }); } return false; }
    v.hp -= d; v.pijn = 0.09; this.meld('raak', { s: v.s, x: v.x, y: v.y - VAK[v.s][1] / 2 }); if (v.hp > 0) return false; this.verslagen(v, hoe, dir); return true;
  }
  verslagen(v, hoe, dir) {
    v.dood = 0.001; v.hoe = hoe; this.reeks++; this.reekst = 3.2; this.punten(PUNT[v.s] + (hoe === 'pik' ? 400 : 0), v.x, v.y - 34); this.meld('weg', { s: v.s, hoe, x: v.x, y: v.y - 18, dir });
    if (v.s === 'vat') { v.weg = true; this.ontplof(v.x, v.y - 14, 46, 8, 'groot', 2); this.pak(v.x, v.y - 10); return; } if (v.s === 'mijn') { v.weg = true; this.ontplof(v.x, v.y - 6, 34, 6, 'groot', 2); return; }
    if (v.s === 'nest') { v.weg = true; this.boem('groot', v.x, v.y - 16); this.pak(v.x, v.y - 16); return; } if (v.s === 'tank') { v.weg = true; this.ontplof(v.x, v.y - 20, 54, 9, 'reus', 0); this.items.push({ s: 'kist', w: this.r() < 0.5 ? 'V' : 'M', x: v.x, y: v.y - 30, vy: -160, vx: 0, t: 0 }); for (let i = 0; i < 4; i++) this.pak(v.x + (i - 1.5) * 16, v.y - 30); return; }
    if (v.s === 'jeep') { v.weg = true; this.ontplof(v.x, v.y - 18, 52, 9, 'reus', 0); for (let i = 0; i < 3; i++) this.pak(v.x + (i - 1) * 18, v.y - 26); this.V.push({ s: 'sol', x: v.x, y: v.y - 40, vx: v.dir * 60, vy: -300, hp: 0, dir: v.dir, st: 'loop', t: 0, f: 0, k: 0, dood: 0.001, hoe: 'knal' }); return; } if (v.s === 'vlam') this.ontplof(v.x - v.dir * 9, v.y - 24, 34, 4, 'groot', 0);
    if (v.s === 'motor') { v.weg = true; this.ontplof(v.x, v.y - 14, 34, 6, 'groot', 0); this.V.push({ s: 'sol', x: v.x, y: v.y - 22, vx: v.dir * 90, vy: -270, hp: 0, dir: v.dir, st: 'loop', t: 0, f: 0, k: 0, dood: 0.001, hoe: 'knal' }); return; } if (v.s === 'kraai') { v.vx = dir * 60; v.vy = -60; return; } v.vy = hoe === 'knal' || hoe === 'plet' ? -250 - this.r() * 60 : -110; v.vx = dir * (hoe === 'knal' || hoe === 'plet' ? 90 + this.r() * 60 : 55); if (this.r() < 0.14) this.pak(v.x, v.y - 20);
    if (hoe === 'knal') for (const b of this.V) if (!b.dood && b !== v && ['sol', 'gren'].includes(b.s) && Math.abs(b.x - v.x) < 90 && this.r() < 0.4 && b.st !== 'vlucht') { b.st = 'vlucht'; b.t = 0; b.dir = Math.sign(b.x - this.p.x) || 1; this.meld('gil', { x: b.x, y: b.y }); }
  }
  pak(x, y) { this.items.push({ s: LEUK[Math.floor(this.r() * LEUK.length)], x, y, vx: (this.r() - 0.5) * 70, vy: -150 - this.r() * 50, t: 0 }); }
  ontplof(x, y, r, d, soort = 'groot', wie = 0) { // wie: 0 = raakt vijanden, 1 = raakt de speler, 2 = allebei
    this.boem(soort, x, y); if (wie !== 1) { for (const v of this.V) if (!v.dood) { const [a, b, w, h] = this.vak(v), dx = klem(x, a, a + w) - x, dy = klem(y, b, b + h) - y; if (Math.hypot(dx, dy) < r) this.tref(v, d, 'knal', Math.sign(v.x - x) || 1); } if (this.baas && !this.baas.dood) for (const [a, b, w, h] of this.baas.vakken()) if (Math.hypot(klem(x, a, a + w) - x, klem(y, b, b + h) - y) < r) { this.baas.raak(d * 1.2, x, y); break; } for (const q of this.kg) if (q.van && Math.hypot(q.x - x, q.y - y) < r) q.weg = true; }
    if (wie) { const q = this.doel; if (Math.hypot(q.x - x, q.y - y) < r * (wie === 2 ? 0.7 : 0.8) + 6) this.raakSpeler('knal'); }
  }
  vijand(v, dt) {
    const p = this.p, dx = p.x - v.x, ad = Math.abs(dx), leeft = !p.dood && !p.val; v.t += dt; v.pijn = Math.max(0, (v.pijn || 0) - dt);
    if (v.dood) { v.dood += dt; if (v.s === 'vat') { v.weg = true; return; } v.vy += 640 * dt; v.x += v.vx * dt; const y1 = v.y + v.vy * dt, g = this.vloer(v.x, v.y, y1); if (y1 >= g && v.vy > 0) { if (v.s === 'kraai') { v.weg = true; this.meld('veren', { x: v.x, y: g - 4, n: 8 }); return; } v.y = g; if (!v.ligt) { v.ligt = v.dood; v.vx = 0; } v.vy = 0; } else v.y = y1; if (v.ligt && v.dood - v.ligt > 0.9) v.weg = true; return; }
    if (v.x < this.cx - 70 && !v.golf) { v.weg = true; return; } if (v.golf && v.x < this.cx - 80) v.dir = 1;
    const botst = (b, h) => leeft && !p.wagen && ad < b && p.y > v.y - h && p.y - (p.buk ? 18 : 32) < v.y - 2;
    if (v.s === 'vat') return; if (v.s === 'mijn') { if (v.st === 'piep') { if (v.t > 0.45) { v.dood = 1; v.weg = true; this.ontplof(v.x, v.y - 6, 36, 6, 'groot', 2); } } else if (leeft && ad < 26 && p.y > v.y - 30) { v.st = 'piep'; v.t = 0; this.meld('piep', { x: v.x, y: v.y }); } return; }
    v.knal = v.s === 'snip' ? Math.max(0, (v.knal || 0) - dt) : v.knal; if (v.s === 'kraai') { v.x += v.dir * 92 * dt; v.y += Math.cos(this.t * 3 + v.f) * 22 * dt; v.f += dt * 11; if (!v.gooide && ad < 26 && leeft) { v.gooide = true; this.gr.push({ s: 'valbom', x: v.x, y: v.y + 8, vx: v.dir * 26, vy: 30, van: 1, t: 0 }); this.meld('kras', { x: v.x, y: v.y }); } if (v.x < this.cx - 50 || v.x > this.cx + this.W + 60) { if (v.golf && !v.rond) { v.dir *= -1; v.gooide = false; v.rond = 1; } else if (v.x < this.cx - 50 || v.rond) v.weg = true; } return; }
    if (v.s === 'para') { v.y += 40 * dt; v.x += Math.sin(this.t * 2 + v.f) * 9 * dt; v.dir = Math.sign(dx) || 1; const g = this.grond(v.x); if (v.t > 1.1 && !v.schoot && leeft) { v.schoot = 1; const q = this.doel; this.schiet(v.x + v.dir * 8, v.y - 20, Math.atan2(q.y - v.y + 20, q.x - v.x), 105); this.meld('vschot', { x: v.x, y: v.y - 20 }); } if (v.y >= g) { v.y = g; v.s = 'sol'; v.st = 'loop'; v.t = 0; this.meld('paraweg', { x: v.x, y: v.y }); } return; }
    if (v.s === 'nest') { v.dir = Math.sign(dx) || v.dir; const q = this.doel, h = Math.atan2(v.y - 20 - q.y, ad); v.hoek += (klem(Math.round(h / 0.436) * 25, 0, 50) - v.hoek) * Math.min(1, dt * 5); v.wt = (v.wt ?? 1) - dt; if (v.wt < 0.45 && v.wt > 0 && !v.waarsch) { v.waarsch = 1; this.meld('laad', { x: v.x, y: v.y - 22 }); } if (v.wt <= 0 && leeft && ad < this.W * 0.75) { const n = v.n = (v.n || 0) + 1; v.knal = 0.06; const a = -v.hoek * Math.PI / 180; this.schiet(v.x + v.dir * 18 * Math.cos(a), v.y - 21 + 18 * Math.sin(a), v.dir > 0 ? a : Math.PI - a, 150); this.meld('vschot', { x: v.x + v.dir * 20, y: v.y - 20 }); if (n % 4) v.wt = 0.13; else { v.wt = 2.2 / this.zwaar; v.waarsch = 0; } } v.knal = Math.max(0, (v.knal || 0) - dt); return; }
    if (v.s === 'tank') { this.tank(v, dt, dx, ad, leeft); return; }
    if (v.s === 'motor') { // raast in een rechte lijn voorbij: springen of neerschieten
      v.x += v.dir * 178 * dt; v.f += 178 * dt / 53; v.y = this.grond(v.x); if (botst(24, 27)) this.raakSpeler('motor'); else if (leeft && p.wagen && ad < 44 && !v.botste) { v.botste = 1; this.raakSpeler('motor'); this.tref(v, 9, 'plet', -v.dir); return; }
      if (v.x < this.cx - 60 || v.x > this.cx + this.W + 80) { if (v.golf && (v.rond || 0) < 2) { v.rond = (v.rond || 0) + 1; v.dir = Math.sign(this.cx + this.W / 2 - v.x); v.x += v.dir * 4; this.meld('brom', { x: v.x }); } else if (v.dir * (v.x - this.cx - this.W / 2) > 0) v.weg = true; } return;
    }
    if (v.s === 'snip') { // rode straal volgt je, staat even stil, en dan valt het schot
      v.dir = v.st === 'mik' && v.vast ? v.dir : Math.sign(dx) || v.dir; const sx = v.x + v.dir * 4, sy = v.y - 19; if (!leeft || ad > this.W * 0.86 || v.x > this.cx + this.W + 10) { v.st = 'sta'; v.mik = null; v.wt = Math.max(v.wt, 0.5); return; }
      if (v.st === 'sta') { v.wt -= dt; if (v.wt <= 0) { v.st = 'mik'; v.t = 0; v.vast = 0; } return; } const q = this.doel, T = 1.45 / this.zwaar; if (v.t < T - 0.5) { v.mik = [q.x, q.y]; v.hoek = klem(Math.atan2(q.y - sy, Math.max(12, Math.abs(q.x - sx))), -1, 1); } else if (!v.vast) { v.vast = 1; this.meld('laad', { x: v.x, y: sy }); }
      if (v.t >= T) { const h = Math.atan2(v.mik[1] - sy, v.mik[0] - sx); this.schiet(sx + Math.cos(h) * 27, sy + Math.sin(h) * 27, h, 380, 'snipk'); this.meld('snip', { x: sx + Math.cos(h) * 28, y: sy + Math.sin(h) * 28, a: h }); v.st = 'sta'; v.mik = null; v.wt = 2.3 / this.zwaar; v.knal = 0.08; } return;
    }
    if (v.s === 'jeep') { // komt aanrijden, vuurt twee salvo's en ramt dan
      v.y = this.grond(v.x); v.knal = Math.max(0, (v.knal || 0) - dt); const rijd = (s) => { v.vx = s; v.x += s * dt; v.f += Math.abs(s) * dt / 60; }; if (botst(40, 34)) this.raakSpeler('jeep'); else if (leeft && p.wagen && ad < 66 && v.st === 'ram' && !v.botste) { v.botste = 1; this.raakSpeler('jeep'); this.tref(v, 6, 'knal', -v.dir); if (v.dood) return; }
      if (v.st === 'loop') { v.dir = Math.sign(dx) || v.dir; if (ad > 185 || v.x > this.cx + this.W - 30) rijd(v.dir * 105); else { v.st = 'vuur'; v.t = 0; v.n = 0; v.wt = 0.55; } }
      else if (v.st === 'vuur') { v.wt -= dt; if (v.wt <= 0 && leeft) { const q = { x: p.x, y: p.y - 5 }, x = v.x + v.dir * 26, y = v.y - 51, h = Math.atan2(q.y - y, q.x - x), kan = v.dir > 0 ? klem(h, -0.35, 0.6) : Math.PI - klem(Math.atan2(q.y - y, x - q.x), -0.35, 0.6); if (v.n % 3 === 0) v.lijn = kan; this.schiet(x, y, v.lijn, 128); this.meld('vschot', { x, y }); v.knal = 0.06; v.n++; v.wt = v.n % 3 ? 0.12 : 1.4 / this.zwaar; if (v.n >= 6) { v.st = 'gas'; v.t = 0; v.dir = Math.sign(dx) || v.dir; this.meld('claxon', { x: v.x, y: v.y }); } } }
      else if (v.st === 'gas') { if (v.t > 0.75 / this.zwaar) { v.st = 'ram'; v.t = 0; v.botste = 0; } } else { rijd(v.dir * Math.min(190, 70 + v.t * 240)); const uit = v.dir > 0 ? v.x > this.cx + this.W - 34 : v.x < this.cx + 34; if (uit) { v.st = 'vuur'; v.n = 0; v.wt = 0.8; v.dir *= -1; v.t = 0; } } return;
    }
    // alles wat loopt: valt van randen af en volgt de grond
    const loop = (s) => { v.x += v.dir * s * dt; v.f += Math.abs(s) * dt / (v.s === 'rat' ? 38 : v.st === 'vlucht' ? 56 : v.s === 'schild' ? 31 : 44); if (v.golf) v.x = Math.min(v.x, this.cx + this.W + 90); }; const y1 = v.y + (v.vy += 760 * dt) * dt, g = this.vloer(v.x, v.y - 8, Math.max(y1, v.y + 6)); if (v.vy >= 0 && y1 + 6 >= g) { v.y = g; v.vy = 0; v.op = true; } else { v.y = y1; v.op = false; }
    if (v.s === 'rat') { if (v.st === 'loop') { if (v.t > 0.25 && Math.sign(dx) !== v.dir && ad > 46) v.dir = Math.sign(dx) || v.dir; loop(158); if (ad < 64 && Math.sign(dx) === v.dir && v.op && v.t > 0.7 && leeft) { v.st = 'sprong'; v.vy = -205; v.t = 0; this.meld('piepje', { x: v.x, y: v.y }); } } else { loop(178); if (v.op && v.t > 0.15) { v.st = 'loop'; v.t = 0; } } if (botst(13, 15)) this.raakSpeler('rat'); return; }
    if (v.st === 'vlucht') { loop(125); if (v.t > 1.5 || this.mis(v.x)) { if (this.mis(v.x) && !v.golf) v.weg = true; v.st = 'loop'; v.t = 0; v.dir = Math.sign(dx) || 1; } return; } if (v.st === 'schrik') { if (v.t > 0.5) { v.st = 'vlucht'; v.dir = -Math.sign(dx) || 1; v.t = 0; this.meld('gil', { x: v.x, y: v.y }); } return; }
    if (!leeft) { if (v.s !== 'schild') { v.st = 'lach'; if (v.op) v.vx = 0; } return; } if (v.st === 'lach') { v.st = 'loop'; v.t = 0; }
    if (v.s === 'vlam') { // sjokt op je af en spuit een vlam van ruim zeventig punten; erover springen of afstand houden
      if (v.st === 'loop') { v.dir = Math.sign(dx) || v.dir; if (ad > 72 || v.x > this.cx + this.W - 8) { v.x += v.dir * 46 * dt; v.f += 46 * dt / 31; } else { v.st = 'richt'; v.t = 0; this.meld('laad', { x: v.x, y: v.y - 20 }); } }
      else if (v.st === 'richt') { if (v.t > 0.55 / this.zwaar) { v.st = 'spuit'; v.t = 0; this.meld('vlammen', { x: v.x, y: v.y }); } } else if (v.st === 'spuit') { const l = Math.min(80, v.t * 260), a = (p.x - v.x) * v.dir; if (v.t < 1.05 && a > 6 && a < 20 + l + (p.wagen ? 22 : 0) && p.y > v.y - 13 && p.y - (p.wagen ? 40 : p.buk ? 19 : 32) < v.y - 8) this.raakSpeler('vlam'); if (v.t > 1.05) { v.st = 'rust'; v.t = 0; } } else if (v.t > 0.9 / this.zwaar) { v.st = 'loop'; v.t = 0; } return;
    }
    const zicht = v.x > this.cx - 4 && v.x < this.cx + this.W + 4;
    if (v.s === 'schild') { v.dir = Math.sign(dx) || v.dir; if (v.st === 'stoot') { if (v.t > 0.42 && !v.sloeg) { v.sloeg = 1; if (ad < 36 && Math.abs(p.y - v.y) < 22) this.raakSpeler('schild'); this.meld('stoot', { x: v.x, y: v.y }); } if (v.t > 0.85) { v.st = 'loop'; v.t = 0; } } else { if (ad > 24) loop(44); if (ad < 30 && Math.abs(p.y - v.y) < 24 && v.t > 0.4) { v.st = 'stoot'; v.t = 0; v.sloeg = 0; } } return; }
    if (v.st === 'loop') { v.dir = Math.sign(dx) || v.dir; if (v.blijf ? v.t > 0.4 : ad < v.ver && zicht) { v.st = 'sta'; v.t = 0; v.vx = 0; return; } if (!v.blijf) loop(66); return; }
    if (v.st === 'sta') { v.dir = Math.sign(dx) || v.dir; const w = (v.s === 'baz' ? 1.1 : v.s === 'gren' ? 0.9 : 0.55) + v.k * 0.7; if (v.t > w / this.zwaar && zicht) { v.k = this.r(); v.st = v.s === 'gren' ? 'gooi' : v.s === 'sol' && v.k < 0.3 ? 'buk' : 'mik'; v.t = 0; v.vuurde = 0; } else if (!v.blijf && ad > v.ver + 70) { v.st = 'loop'; v.t = 0; } return; }
    if (v.st === 'mik' || v.st === 'buk') { // je ziet hem eerst richten
      const tijd = v.s === 'baz' ? 0.75 : 0.5; if (!v.vuurde && v.t > tijd) { v.vuurde = 1; const q = this.doel, hoog = p.y < v.y - 34 && ad < 150, y = v.y - (v.st === 'buk' ? 17 : 23); v.hoog = hoog; if (v.s === 'baz') { this.schiet(v.x + v.dir * 20, v.y - 23, hoog ? Math.atan2(q.y - v.y + 23, q.x - v.x) : v.dir > 0 ? 0 : Math.PI, 112, 'raket', { hp: 1 }); this.meld('raket', { x: v.x + v.dir * 20, y: v.y - 23 }); } else { this.schiet(v.x + v.dir * 19, y, hoog ? Math.atan2(q.y - y, q.x - v.x) : v.dir > 0 ? 0 : Math.PI, 126 + this.nr * 10 + this.lvl * 8); this.meld('vschot', { x: v.x + v.dir * 21, y }); } }
      if (v.t > tijd + 0.35) { v.st = 'sta'; v.t = 0; v.hoog = false; } return;
    }
    if (v.st === 'gooi') { if (!v.vuurde && v.t > 0.45) { v.vuurde = 1; const T = 0.95, q = this.doel; this.gr.push({ s: 'gran', x: v.x, y: v.y - 34, vx: klem((q.x - v.x) / T, -210, 210), vy: klem((p.y - (v.y - 34)) / T - 0.5 * 520 * T, -330, -120), g: 520, van: 1, t: 0 }); this.meld('vgooi', { x: v.x, y: v.y }); } if (v.t > 0.85) { v.st = 'sta'; v.t = 0; } }
  }
  tank(v, dt, dx, ad, leeft) {
    v.y = this.grond(v.x); v.wt = (v.wt ?? 1.8) - dt; if (v.st !== 'mik') { v.dir = Math.sign(dx) || v.dir; if (ad > 130) { v.x += v.dir * 32 * dt; v.f += dt * 1.6; } } if (leeft && !this.p.wagen && ad < 36 && this.p.y > v.y - 30) this.raakSpeler('tank');
    if (v.st !== 'mik' && v.wt <= 0 && leeft && v.x < this.cx + this.W + 10) { v.st = 'mik'; v.t = 0; v.vuurde = 0; v.recht = this.r() < 0.45; this.meld('laad', { x: v.x + v.dir * 20, y: v.y - 28 }); }
    if (v.st === 'mik') { if (!v.vuurde && v.t > 0.7) { v.vuurde = 1; v.terug = 1; const x = v.x + v.dir * 24, y = v.y - 28; if (v.recht) this.schiet(x + v.dir * 18, v.y - 26, v.dir > 0 ? 0 : Math.PI, 150, 'granaat', { groot: 1 }); else { const T = 1.05, q = this.doel; this.gr.push({ s: 'bom', x, y, vx: (q.x - x) / T, vy: (this.p.y - y) / T - 0.5 * 520 * T, g: 520, van: 1, t: 0 }); } this.meld('kanon', { x, y }); } if (v.t > 1.2) { v.st = 'loop'; v.wt = 1.4 / this.zwaar; } } v.terug = Math.max(0, (v.terug || 0) - dt * 3);
  }
  // ---------- kogels en granaten ----------
  kogels(dt) {
    const p = this.p; for (const q of this.kg) {
      if (q.weg) continue; q.t += dt; if (q.s === 'hagel') { if (q.t > q.duur) q.weg = true; continue; }
      if (q.s === 'pijl' && q.t > 0.12) { let b = null, m = 190; const L = this.V.filter((v) => !v.dood && !(v.s === 'vat')).map((v) => { const [a, c, w, h] = this.vak(v); return [a + w / 2, c + h / 2]; }); if (this.baas && !this.baas.dood) { const [a, c, w, h] = this.baas.vakken()[0]; L.push([a + w / 2, c + h / 2]); } for (const c of L) { const d = Math.hypot(c[0] - q.x, c[1] - q.y); if (d < m) { m = d; b = c; } } const v = Math.min(430, Math.hypot(q.vx, q.vy) + 460 * dt); let h = Math.atan2(q.vy, q.vx); if (b) { const e = Math.atan2(b[1] - q.y, b[0] - q.x) - h; h += klem(Math.atan2(Math.sin(e), Math.cos(e)), -7 * dt, 7 * dt); } q.vx = Math.cos(h) * v; q.vy = Math.sin(h) * v; q.a = h; q.k = 1; }
      if (q.s === 'peper') { q.vx *= 1 - 1.6 * dt; q.vy = q.vy * (1 - 1.6 * dt) - 60 * dt; if (q.t > q.duur) q.weg = true; } if (q.s === 'raket' && q.van && !p.dood) { const d = this.doel, h = Math.atan2(q.vy, q.vx), e = Math.atan2(d.y - q.y, d.x - q.x) - h, z = klem(Math.atan2(Math.sin(e), Math.cos(e)), -0.55 * dt, 0.55 * dt) * (q.t < 1.6 ? 1 : 0), v = Math.min(190, Math.hypot(q.vx, q.vy) + 50 * dt); q.vx = Math.cos(h + z) * v; q.vy = Math.sin(h + z) * v; q.a = h + z; }
      q.x += q.vx * dt; q.y += q.vy * dt; if (this.mis(q.x) || q.y < -60) { q.weg = true; continue; } if (!q.van && (q.x > this.cx + this.W + 12 || q.x < this.cx - 12)) { q.weg = true; continue; }
      const g = this.grond(q.x); if (q.y > g) { q.weg = true; if (q.s === 'raket' || q.groot) this.ontplof(q.x, g - 6, 24, 1, 'groot', 1); else if (q.s === 'pijl') this.ontplof(q.x, g - 4, 24, 3, 'klein', 0); else if (q.s !== 'peper') this.meld('stof', { x: q.x, y: g }); continue; }
      if (q.van) { if (p.dood || p.val) continue; const b = p.wagen ? 26 : 6, h = p.wagen ? 36 : p.buk ? 18 : 31; if (Math.abs(q.x - p.x) < b + (q.groot ? 4 : 1) && q.y < p.y && q.y > p.y - h) { q.weg = true; if (q.s === 'raket' || q.groot) this.boem('groot', q.x, q.y); this.raakSpeler(q.s); } continue; }
      for (const e of this.kg) if (e.van && e.hp && !e.weg && Math.abs(e.x - q.x) < 11 && Math.abs(e.y - q.y) < 9) { e.weg = true; this.boem('klein', e.x, e.y); this.punten(50, e.x, e.y - 8); if (!q.door) q.weg = true; } if (q.weg) continue;
      for (const e of this.gr) if (e.van && e.hp && !e.weg && Math.hypot(e.x - q.x, e.y - q.y) < (e.straal || 8) + 4) { e.hp -= q.d; this.meld('raak', { s: 'baal', x: q.x, y: q.y }); if (!q.door) q.weg = true; if (e.hp <= 0) { e.weg = true; this.boem('klein', e.x, e.y); this.punten(80, e.x, e.y - 12); this.meld('hooi', { x: e.x, y: e.y }); } break; } if (q.weg) continue;
      for (const v of this.V) { if (v.dood || q.geraakt?.has(v)) continue; const [a, b, w, h] = this.vak(v), m = q.s === 'peper' ? 9 : 2; if (q.x > a - m && q.x < a + w + m && q.y > b - m && q.y < b + h + m) { this.raak++; if (q.s === 'pijl') { q.weg = true; this.ontplof(q.x, q.y, 26, q.d, 'klein', 0); } else { this.tref(v, q.d, q.s, Math.sign(q.vx) || 1); if (q.door) q.geraakt.add(v); else q.weg = true; } break; } } if (q.weg || !this.baas || this.baas.dood || q.geraakt?.has(this.baas)) continue;
      for (const [a, b, w, h] of this.baas.vakken()) if (q.x > a && q.x < a + w && q.y > b && q.y < b + h) { this.raak++; if (q.s === 'pijl') { q.weg = true; this.ontplof(q.x, q.y, 14, q.d, 'klein', 0); } else { this.baas.raak(q.d, q.x, q.y); if (q.door) q.geraakt.add(this.baas); else q.weg = true; } break; }
    } this.kg = this.kg.filter((q) => !q.weg);
  }
  gegooid(dt) {
    for (const j of this.jets) { j.wacht -= dt; if (j.wacht < 0) j.x += j.dir * 560 * dt; if ((j.x - this.cx - this.W / 2) * j.dir > this.W / 2 + 200) j.weg = true; } this.jets = this.jets.filter((j) => !j.weg);
    const p = this.p; for (const q of this.gr) {
      q.t += dt; if (q.wacht > 0) { q.wacht -= dt; continue; } if (q.s === 'baal') { q.vy += 620 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.f = (q.f || 0) + q.vx * dt / 13; const g = this.grond(q.x) - 13; if (q.y >= g) { q.y = g; q.vy = q.vy > 90 ? -q.vy * 0.42 : 0; } if (q.x < this.cx - 30 || q.x > this.cx + this.W + 60) q.weg = true; if (!p.dood && !p.val && Math.abs(q.x - p.x) < (p.wagen ? 34 : 15) && q.y + 11 > p.y - (p.buk ? 18 : 30) && q.y - 11 < p.y) { if (this.raakSpeler('baal') && p.wagen) { q.weg = true; this.boem('klein', q.x, q.y); this.meld('hooi', { x: q.x, y: q.y }); } } continue; }
      q.vy += (q.g || 560) * dt; q.x += q.vx * dt; q.y += q.vy * dt; const r = q.r || (q.van ? 26 : 36), d = q.d || 6; let klap = false;
      if (!q.van) { for (const v of this.V) if (!v.dood) { const [a, b, w, h] = this.vak(v); if (q.x > a - 3 && q.x < a + w + 3 && q.y > b - 3 && q.y < b + h) klap = true; } if (this.baas && !this.baas.dood) for (const [a, b, w, h] of this.baas.vakken()) if (q.x > a && q.x < a + w && q.y > b && q.y < b + h) klap = true; } else if (!p.dood && !p.val && Math.abs(q.x - p.x) < (p.wagen ? 26 : 9) && q.y > p.y - 30 && q.y < p.y) klap = true;
      const g = this.vloer(q.x, q.y - q.vy * dt - 1, q.y); if (q.y >= g) { if (q.s === 'ei' && !q.stuit) { q.stuit = 1; q.y = g - 1; q.vy = -110; q.vx *= 0.7; } else if (q.s === 'gran' && !q.stuit) { q.stuit = 1; q.y = g - 1; q.vy = -120; q.vx *= 0.6; this.meld('stuit', { x: q.x, y: g }); } else klap = true; }
      if (klap) { q.weg = true; this.ontplof(q.x, Math.min(q.y, this.grond(q.x) - 4), r, d, 'groot', q.van ? 1 : 0); }
    } this.gr = this.gr.filter((q) => !q.weg);
  }
  // ---------- dorpelingen, kisten en lekkers ----------
  spullen(dt) {
    const p = this.p; for (const g of this.gev) { g.t += dt; if (g.x < this.cx - 40) { g.weg = true; continue; }
      if (g.st === 'vast' && !p.dood && !p.val && Math.abs(p.x - g.x) < (p.wagen ? 36 : 20) && Math.abs(p.y - g.y) < 26) { g.st = 'vrij'; g.t = 0; this.vrij.push(g.wie); this.punten(1000, g.x, g.y - 40); this.meld('vrij', { wie: g.wie, n: this.vrij.length, x: g.x, y: g.y }); if (this.vrij.length === 4) { this.levens++; this.meld('leven', { x: g.x, y: g.y - 50 }); } }
      if (g.st === 'vrij' && g.t > 0.9) { g.st = 'groet'; g.t = 0; this.items.push({ s: 'kist', w: g.geeft, x: g.x + 14, y: g.y - 22, vx: 26, vy: -120, t: 0 }); } if (g.st === 'groet' && g.t > 0.9) { g.st = 'ren'; g.t = 0; } if (g.st === 'ren') { g.x -= 120 * dt; const y1 = g.y + 4, h = this.vloer(g.x, g.y - 8, g.y + 5); g.vy = h > g.y + 5 ? (g.vy || 0) + 700 * dt : 0; g.y = h > g.y + 5 ? Math.min(h, g.y + g.vy * dt) : h; } } this.gev = this.gev.filter((g) => !g.weg);
    for (const i of this.items) { i.t += dt; i.vy = Math.min(300, i.vy + 520 * dt); i.x = klem(i.x + (i.vx || 0) * dt, this.cx + 8, this.cx + this.W - 8); const y1 = i.y + i.vy * dt, h = this.vloer(i.x, i.y, y1); if (i.vy > 0 && y1 >= h) { i.y = h; i.vy = 0; i.vx = 0; } else i.y = y1; if (i.t > 14) i.weg = true;
      if (i.t > 0.35 && !p.dood && !p.val && Math.abs(i.x - p.x) < (p.wagen ? 34 : 17) && i.y > p.y - 42 && i.y < p.y + 14) { i.weg = true; if (i.s !== 'kist') { this.punten({ mais: 200, peer: 300, munt: 500, bier: 700 }[i.s] || 200, i.x, i.y - 18); this.meld('lekker', { s: i.s, x: i.x, y: i.y - 8 }); } else if (i.w === 'E') { p.ei += 10; if (p.wagen) p.wagen.ammo += 6; this.meld('wapen', { w: 'E', naam: 'Granaten', x: i.x, y: i.y }); } else { const w = WAPEN[i.w]; p.ammo = p.wapen === i.w ? Math.min(w.n * 2, p.ammo + w.n) : w.n; p.wapen = i.w; this.meld('wapen', { w: i.w, naam: w.naam, x: i.x, y: i.y }); } } } this.items = this.items.filter((i) => !i.weg);
    for (const w of this.wag) { w.uit = Math.max(0, (w.uit || 0) - dt); if (w.stuk || w.x < this.cx - 60) w.weg = true; } this.wag = this.wag.filter((w) => !w.weg);
  }
  gewonnen() { this.einde = { win: true, t: 0 }; this.kg = this.kg.filter((q) => !q.van); this.gr = []; for (const v of this.V) if (!v.dood) { v.hp = 0; v.dood = 0.001; v.vy = -200; v.vx = 40; v.hoe = 'knal'; } const p = this.p; if (p.wagen) this.uitstap(false); this.meld('gewonnen', {}); }
  // sterren: gehaald = 1, geen leven kwijt of vier dorpelingen vrij = 2, allebei = 3. Foutloos = iedereen vrij en geen leven kwijt.
  uitslag() { const alle = this.vrij.length >= this.totaal, goed = this.dood <= 1, vier = this.vrij.length >= Math.min(4, this.totaal); this.tijdbonus = Math.ceil(this.klok) * 50; return { win: true, score: this.score + this.tijdbonus + this.vrij.length * 1000, st: 1 + goed + vier, perfect: alle && this.dood === 0, vrij: this.vrij, totaal: this.totaal, tijdbonus: this.tijdbonus }; }
}
