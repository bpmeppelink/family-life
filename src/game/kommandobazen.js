// De eindbazen van Staalstorm. Elke baas heeft vakken() = waar je hem raakt, raak(), stap() en een vaste rij aanvallen die je van tevoren ziet aankomen.
const klem = (v, a, b) => Math.max(a, Math.min(b, v));
class Baas {
  constructor(S, hp) { this.S = S; this.max = this.hp = Math.round(hp * S.zwaar); this.t = 0; this.tt = 0; this.st = 'op'; this.pijn = 0; this.i = 0; this.fase = 1; }
  zet(st) { this.st = st; this.t = 0; this.n = 0; }
  raak(d, x, y) { if (this.dood || this.st === 'op' || this.st === 'breek') { this.S.meld('ketst', { x, y }); return; } this.hp -= d; this.pijn = 0.08; this.S.meld('raak', { s: 'baas', x, y }); if (this.hp <= 0) { this.hp = 0; this.dood = 0.001; this.t = 0; this.n = 0; this.S.punten(10000, x, y - 20); this.S.meld('baasdood', { x: this.x, y: this.y - 60 }); this.S.kg = this.S.kg.filter((q) => !q.van); this.S.gr = this.S.gr.filter((q) => !q.van); } }
  basis(dt) { this.t += dt; this.tt += dt; this.pijn = Math.max(0, this.pijn - dt); }
  sterf(dt, b, h) { this.dood += dt; const k = Math.floor(this.dood / 0.16); if (k > this.n && this.dood < 2.9) { this.n = k; this.S.boem(k % 3 ? 'groot' : 'reus', this.x + (this.S.r() - 0.5) * b, this.y - 10 - this.S.r() * h); } if (this.dood > 3 && !this.uit) { this.uit = true; for (let i = 0; i < 5; i++) this.S.boem('reus', this.x + (i - 2) * b / 5, this.y - 30 - (i % 2) * 40); this.S.meld('baasweg', { x: this.x, y: this.y }); } if (this.dood > 4.4 && !this.S.einde) this.S.gewonnen(); }
}
// ---------- 1: de zware tank ----------
// Kanon: hij richt met een rode straal op de plek waar je staat en schiet daar een granaat in. Mitrailleur: een waaier kogels van boven naar beneden.
// Mortieren vallen op rode kruisjes. En hij komt op je af gereden. Op de helft vliegt het reactieve pantser eraf en wordt hij sneller.
class Tank extends Baas {
  constructor(S) { super(S, 330); this.thuis = S.M.lang - 78; this.x = S.M.lang + 200; this.y = S.grond(this.thuis); this.rol = 0; this.terug = 0; this.rijen = [['kanon', 'mortier', 'kanon', 'rit'], ['vuur', 'rit', 'kanon', 'mortier', 'rit']]; }
  vakken() { const x = this.x, y = this.y; return [[x - 124, y - 58, 244, 56], [x - 66, y - 92, 122, 36]]; }
  get loop() { return [this.x - 181 + this.terug * 9, this.y - 76]; }
  stap(dt) {
    const S = this.S, p = S.p; this.basis(dt); this.terug = Math.max(0, this.terug - dt * 3); if (this.dood) { this.sterf(dt, 190, 90); return; }
    const x0 = this.x, naar = (doel, v) => { const d = doel - this.x; this.x += klem(d, -v * dt, v * dt); return Math.abs(d) < 1.5; }, snel = this.fase === 2;
    if (this.st === 'op') { if (naar(this.thuis, 95) && this.t > 2.6) this.zet('wacht'); }
    else if (this.st === 'wacht') { naar(this.thuis, 70); if (this.hp < this.max * 0.5 && !snel) { this.fase = 2; this.i = 0; this.zet('breek'); S.meld('breek', { x: this.x, y: this.y - 60 }); for (let i = 0; i < 4; i++) S.boem('groot', this.x + (i - 1.5) * 40, this.y - 50 - (i % 2) * 24); S.items.push({ s: 'kist', w: 'M', x: S.cx + S.W * 0.3, y: -20, vx: 0, vy: 0, t: 0 }); } else if (this.t > (snel ? 0.7 : 1.1) && !p.dood && !p.val) { const r = this.rijen[this.fase - 1]; this.zet(r[this.i++ % r.length]); if (this.st === 'rit') S.meld('gil2', {}); } }
    else if (this.st === 'breek') { if (this.t > 1.6) this.zet('wacht'); }
    else if (this.st === 'kanon') { // richten, vastzetten, schieten
      const n = snel ? 2 : 1, T = snel ? 0.95 : 1.15, u = this.t - this.n * T; if (this.n < n) { if (u < T - 0.42) { this.mik = [p.x + p.vx * 0.15, S.grond(p.x) - 4]; } else if (!this.vast) { this.vast = 1; S.meld('laad', { x: this.x, y: this.y }); } if (u >= T) { const [a, b] = this.loop, h = Math.atan2(this.mik[1] - b, this.mik[0] - a); this.n++; this.vast = 0; this.terug = 1; S.schiet(a, b, h, 330, 'granaat', { groot: 1 }); S.meld('kanon', { x: a, y: b, baas: 1 }); } } else { this.mik = null; if (u > 0.5) this.zet('wacht'); } }
    else if (this.st === 'mortier') { const n = snel ? 6 : 4; if (this.n < n && this.t > 0.4 + this.n * 0.3) { const i = this.n++; S.meld('mortier', { x: this.x - 44, y: this.y - 84 }); const q = i % 2 ? p.x + p.vx * 0.5 : S.cx + 26 + S.r() * (S.W * 0.5); S.gr.push({ s: 'valbom', x: klem(q, S.cx + 16, this.x - 150), y: -70, vx: 0, vy: 90, g: 240, wacht: 0.95, van: 1, t: 0, kruis: 1 }); } if (this.t > 1.9 + n * 0.3) this.zet('wacht'); }
    else if (this.st === 'vuur') { if (this.t > 0.6 && this.t < 2.4 && Math.floor(this.t * 9) > this.n) { this.n = Math.floor(this.t * 9); if (this.n % 6 < 3) { const h = Math.PI - 0.62 + (this.t - 0.6) * 0.34; S.schiet(this.x - 42, this.y - 98, h, 150); S.meld('vschot', { x: this.x - 44, y: this.y - 98 }); this.knal = 0.06; } } if (this.t > 2.8) this.zet('wacht'); }
    else if (this.st === 'rit') { // motor brult, dan rijden, dan achteruit
      if (this.t > 1.05 && !this.n) { if (naar(S.cx + S.W * 0.34 + 128, snel ? 235 : 190)) { this.n = 1; S.meld('bonk', { x: this.x - 110, y: this.y }); this.tk = this.t; } } if (this.n && this.t > this.tk + 0.35 && naar(this.thuis, 115)) this.zet('wacht'); }
    this.knal = Math.max(0, (this.knal || 0) - dt); if (this.st !== 'kanon') { this.mik = null; this.vast = 0; } this.rol += (this.x - x0) / 9; if (snel && Math.floor(this.tt * 3) !== Math.floor((this.tt - dt) * 3)) S.meld('rook', { x: this.x + 40, y: this.y - 70 });
    if (!p.dood && !p.val && this.st !== 'op' && p.x > this.x - (p.y > this.y - 44 ? 126 : 70) && p.y > this.y - 88) { if (S.raakSpeler('baas') && !p.wagen) return; if (!p.wagen) p.x = Math.max(S.cx + 12, this.x - 130); else { p.wagen.x = Math.max(S.cx + 36, this.x - 166); p.wagen.vx = -160; } }
  }
}
export const BAZEN = { tank: Tank };
