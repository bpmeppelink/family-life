// De regels van "Operatie Ezinge": punten, gijzelaars (hier koeien geheten, naar de eerste versie), multiball en alles wat er op een bal kan gebeuren. Zonder beeld, dus ook los te testen.
import { Tafel, STAP } from './flipperfysica.js';
import { BANEN } from './flipperbaan.js';

export const KOEIEN = ['Henk', 'Patricia', 'Kwame', 'Anita', 'Manny', 'Robin'];
const LEEG3 = () => [false, false, false];
export const STERREN = [200000, 750000, 2000000]; // punten voor een, twee en drie sterren; elke medaille legt de lat 15% hoger
export const PERFECT = 5000000;

export class FlipSpel {
  constructor(uit = () => {}, zaad = 7) {
    this.uit = uit; this.T = new Tafel((n, d) => this.ev(n, d), zaad); this.score = 0; this.bal = 1; this.t = 0; this.rest = 0;
    this.koeien = 0; this.maal = 1; this.poort = LEEG3(); this.kab = LEEG3(); this.kip = LEEG3(); this.hulp = true; this.koorts = 0; this.multi = false; this.pot = [false, false]; this.super = false;
    this.combo = 0; this.comboT = 0; this.banen = 0; this.bump = 0; this.redden = 0; this.wacht = []; this.klaar = false; this.tilt = false; this.duws = []; this.extra = false; this.nieuw();
  }
  get open() { return this.T.om.every(Boolean); }
  nieuw() { this.T.nieuw(); this.redden = 0; this.vers = true; this.tilt = this.T.dood = false; this.duws = []; this.bump = 0; this.balB = 0; this.stil = 0; this.uit('bal', { n: this.bal }); }
  tel(n, waar) { if (this.tilt || this.klaar) return; this.score += n; if (waar) this.uit('punten', { n, ...waar }); if (!this.extra && this.score >= 1500000) { this.extra = true; this.bonusBal = true; this.uit('extra', {}); } }
  straks(sec, fn) { this.wacht.push({ t: this.t + sec, fn }); }
  flip(i, op) { const f = this.T.fl[i]; if (f.op !== op) { f.op = op; if (op && !this.tilt) { this.uit('flip', { i }); this.poort = i ? [this.poort[2], this.poort[0], this.poort[1]] : [this.poort[1], this.poort[2], this.poort[0]]; } } } // flippers schuiven de brandende letters door
  schiet(k) { if (this.T.schiet(k)) { this.uit('schiet', { k }); return true; } return false; }
  duw() {
    if (this.tilt || !this.T.ballen.length) return; this.T.duw((this.duws.length % 2 ? 1 : -1) * 55, -75); this.duws = this.duws.filter((t) => this.t - t < 3); this.duws.push(this.t); this.uit('duw', { n: this.duws.length });
    if (this.duws.length > 3) { this.tilt = this.T.dood = true; this.uit('tilt', {}); }
  }
  update(dt) {
    this.rest += dt; while (this.rest >= STAP) { this.rest -= STAP; this.t += STAP; this.T.stap(); }
    const nu = this.wacht.filter((w) => w.t <= this.t); if (nu.length) { this.wacht = this.wacht.filter((w) => w.t > this.t); nu.forEach((w) => w.fn()); }
    if (this.koorts > 0) { this.koorts -= dt; if (this.koorts <= 0) this.uit('koortsuit', {}); } if (this.redden > 0) this.redden -= dt; if (this.comboT > 0) { this.comboT -= dt; if (this.comboT <= 0) this.combo = 0; }
    const lig = !this.vers && this.T.inLanceer; if (lig) { this.lig = (this.lig || 0) + dt; if (this.lig > 0.6) { this.lig = 0; lig.vy = -800; this.uit('schiet', { k: 0.6 }); } } else this.lig = 0;
    // een bal die nergens meer heen gaat, krijgt een tikje
    const vast = this.T.ballen.find((b) => b.m === 'vrij' && b.x < 276 && Math.hypot(b.vx, b.vy) < 12); this.stil = vast && !this.T.fl.some((f) => f.op) ? this.stil + dt : 0; if (this.stil > 2.5) { vast.vx += (vast.x < 143 ? 1 : -1) * 90; vast.vy -= 160; this.stil = 0; }
  }
  ev(n, d) {
    if (this.vers && this.T.ballen.some((b) => b.x < 276)) { this.vers = false; this.redden = 9; }
    if (n === 'weg') { this.weg(d.b); return; }
    if (this.tilt) { this.uit(n, d); return; }
    const p = d.b ? { x: d.b.x, y: d.b.y } : { x: d.x, y: d.y };
    if (n === 'bumper') { this.tel(this.koorts > 0 ? 7500 : 1500, this.koorts > 0 ? p : null); this.bump++; }
    if (n === 'sling') this.tel(500);
    if (n === 'molen') { const k = Math.min(14, 2 + Math.round(d.v / 45)); for (let i = 0; i < k; i++) this.straks(i * 0.055 + i * i * 0.004, () => { this.tel(750); this.uit('molentik', { i }); }); }
    if (n === 'poort') { this.tel(2500, p); if (!this.poort[d.i]) { this.poort[d.i] = true; if (this.poort.every(Boolean)) { this.poort = LEEG3(); this.maal = Math.min(5, this.maal + 1); this.tel(20000); this.uit('boe', { maal: this.maal }); } } }
    if (n === 'koe') { this.tel(5000, { x: 131 + d.i * 17, y: 300 }); this.balB++; if (this.open) this.uit('straal', {}); }
    if (n === 'doel') this.doel(d);
    if (n === 'baan') this.baan(d.i);
    if (n === 'omloop') { this.tel(20000, { x: 148, y: 40 }); }
    if (n === 'ufo') this.ufo(d.b); if (n === 'hol') this.hol(d.b);
    if (n === 'rij') { this.tel(1000); if (d.i === 0 && this.hulp && !this.tilt) { this.hulp = false; d.b.vx = 0; d.b.vy = -760; this.uit('hulp', {}); return; } }
    this.uit(n, d);
  }
  doel(d) {
    if (d.n === 'hok') { this.tel(7500, d); this.kip = [true, true, true]; }
    else { const l = d.n === 'kip' ? this.kip : this.kab; this.tel(l[d.i] ? 500 : 3000, l[d.i] ? null : d); l[d.i] = true; }
    if (this.kip.every(Boolean)) { this.kip = LEEG3(); this.koorts = 15; this.tel(25000); this.straks(0.05, () => this.uit('koorts', {})); }
    if (this.kab.every(Boolean)) { this.kab = LEEG3(); this.tel(15000); this.hulp = true; this.straks(0.05, () => this.uit('kabouters', {})); }
  }
  baan(i) {
    this.banen++; this.balB += 2; this.combo = this.comboT > 0 ? Math.min(6, this.combo + 1) : 1; this.comboT = 6; const waar = { x: BANEN[i].p[BANEN[i].top][0], y: 150 };
    if (this.multi && this.pot[i]) { this.pot[i] = false; const n = 150000; this.tel(n, waar); if (!this.pot[0] && !this.pot[1]) { this.super = true; this.T.om = [true, true, true]; } this.uit('jackpot', { n, super: this.super }); return; }
    const n = 25000 * this.combo; this.tel(n, waar); if (this.combo > 1) this.uit('combo', { k: this.combo, n, i }); else this.uit('ramp', { i, n });
  }
  ufo(b) {
    if (!this.open) { this.tel(10000, b); this.uit('kier', {}); this.straks(1, () => this.omhoog(b)); return; }
    this.T.om = [false, false, false];
    if (this.super) { const n = 500000; this.super = false; this.pot = [true, true]; this.tel(n, b); this.uit('superjackpot', { n }); this.straks(2.6, () => this.omhoog(b)); return; }
    this.koeien++; this.balB += 5; const n = 100000 + 25000 * (this.koeien - 1), naam = KOEIEN[(this.koeien - 1) % KOEIEN.length], mb = this.koeien % 2 === 0 && !this.multi; this.tel(n, b); this.uit('gered', { n, naam, k: this.koeien, mb });
    this.straks(mb ? 3 : 2.6, () => { this.omhoog(b); if (mb) this.begin(); });
  }
  begin() { this.multi = true; this.pot = [true, true]; this.super = false; this.redden = 14; this.uit('multi', {}); for (const s of [0.7, 1.5]) this.straks(s, () => this.bijbal(true)); }
  bijbal(koe) { const b = this.T.nieuw(koe); b.vy = -(790 + this.T.toeval() * 60); this.uit('schiet', { k: 0.6 }); }
  hol(b) { const l = [[20000, 'Kist munitie'], [50000, 'Geheime plannen'], [75000, 'De goudstaven'], [0, 'kab']], q = l[Math.floor(this.T.toeval() * 4)]; if (q[0]) this.tel(q[0], b); else { this.hulp = true; this.kip = [true, true, false]; this.tel(10000, b); } this.balB += 2; this.uit('barend', { n: q[0] || 10000, wat: q[0] ? q[1] : 'Nieuwe dekking' }); this.straks(1.9, () => this.los(b, 0)); }
  los(b, i) { if (this.T.ballen.includes(b)) { this.T.opRail(b, i, BANEN[i].st + 1, 110); this.uit('los', { i, b }); } }
  omhoog(b) { if (this.T.ballen.includes(b)) { b.m = 'vrij'; b.x = 148 + (this.T.toeval() - 0.5) * 34; b.y = 34; b.vx = (this.T.toeval() - 0.5) * 40; b.vy = 30; b.sens = {}; this.uit('omhoog', { x: b.x, y: b.y }); } } // de ufo zet de bal boven de poortjes neer, vlak bij de paddenstoelen
  weg(b) {
    if (this.redden > 0 && !this.tilt) { this.uit('gespaard', { multi: this.multi }); if (!this.multi) this.redden = 3; this.straks(0.7, () => this.bijbal(b.koe)); return; }
    if (this.wacht.some((w) => w.bal)) return;
    const n = this.T.ballen.length; if (this.multi && n === 1) { this.multi = false; this.pot = [false, false]; if (this.super) { this.super = false; this.T.om = [false, false, false]; } this.uit('multiuit', {}); } if (n) return;
    const bonus = this.tilt ? 0 : (this.bump * 500 + this.balB * 4000) * this.maal; this.uit('kwijt', { bonus, maal: this.maal, bumpers: this.bump, tilt: this.tilt }); this.wacht = [];
    this.straks(this.tilt ? 2 : 3, () => { this.tilt = false; this.score += bonus; this.maal = 1; this.combo = 0; this.koorts = 0; if (this.bonusBal) { this.bonusBal = false; this.nieuw(); this.uit('nogeens', {}); return; } if (this.bal >= 3) { this.klaar = true; this.uit('einde', { score: this.score }); return; } this.bal++; this.nieuw(); });
  }
}
