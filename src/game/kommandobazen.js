// De eindbazen van Kommando Kip. Elke baas heeft vakken() = waar je hem raakt, raak(), stap() en een vaste rij aanvallen die je van tevoren ziet aankomen.
const klem = (v, a, b) => Math.max(a, Math.min(b, v));
class Baas {
  constructor(S, hp) { this.S = S; this.max = this.hp = Math.round(hp * S.zwaar); this.t = 0; this.tt = 0; this.st = 'op'; this.pijn = 0; this.i = 0; this.fase = 1; }
  zet(st) { this.st = st; this.t = 0; this.n = 0; }
  raak(d, x, y) { if (this.dood || this.st === 'op' || this.st === 'breek') { this.S.meld('ketst', { x, y }); return; } this.hp -= d; this.pijn = 0.08; this.S.meld('raak', { s: 'baas', x, y }); if (this.hp <= 0) { this.hp = 0; this.dood = 0.001; this.t = 0; this.n = 0; this.S.punten(10000, x, y - 20); this.S.meld('baasdood', { x: this.x, y: this.y - 60 }); this.S.kg = this.S.kg.filter((q) => !q.van); this.S.gr = this.S.gr.filter((q) => !q.van); } }
  basis(dt) { this.t += dt; this.tt += dt; this.pijn = Math.max(0, this.pijn - dt); }
  sterf(dt, b, h) { this.dood += dt; const k = Math.floor(this.dood / 0.16); if (k > this.n && this.dood < 2.9) { this.n = k; this.S.boem(k % 3 ? 'groot' : 'reus', this.x + (this.S.r() - 0.5) * b, this.y - 10 - this.S.r() * h); } if (this.dood > 3 && !this.uit) { this.uit = true; for (let i = 0; i < 5; i++) this.S.boem('reus', this.x + (i - 2) * b / 5, this.y - 30 - (i % 2) * 40); this.S.meld('baasweg', { x: this.x, y: this.y }); } if (this.dood > 4.4 && !this.S.einde) this.S.gewonnen(); }
}
// ---------- 1: de Dorser ----------
// Balen rollen op je af, mortieren vallen op rode kruisjes, en als de haspel gaat gillen komt hij eraan. Op de helft vliegt het pantser eraf.
class Dorser extends Baas {
  constructor(S) { super(S, 330); this.thuis = S.M.lang - 112; this.x = S.M.lang + 170; this.y = S.grond(this.thuis); this.haspel = 0; this.rol = 0; this.hv = 2; this.rijen = [['baal', 'mortier', 'rit'], ['vuur', 'rit', 'mortier', 'baal', 'rit']]; }
  vakken() { const x = this.x, y = this.y; return [[x - 70, y - 100, 134, 84], [x - 58, y - 124, 48, 26], [x - 124, y - 66, 44, 52]]; }
  stap(dt) {
    const S = this.S, p = S.p; this.basis(dt); this.haspel += this.hv * dt; if (this.dood) { this.hv *= 1 - dt; this.sterf(dt, 170, 100); return; }
    const x0 = this.x, naar = (doel, v) => { const d = doel - this.x; this.x += klem(d, -v * dt, v * dt); return Math.abs(d) < 1.5; }, zwaai = 2 + (this.fase - 1) * 2; let hv = zwaai;
    if (this.st === 'op') { if (naar(this.thuis, 95) && this.t > 2.6) this.zet('wacht'); }
    else if (this.st === 'wacht') { naar(this.thuis, 70); if (this.hp < this.max * 0.5 && this.fase === 1) { this.fase = 2; this.i = 0; this.zet('breek'); S.meld('breek', { x: this.x, y: this.y - 60 }); for (let i = 0; i < 4; i++) S.boem('groot', this.x + (i - 1.5) * 36, this.y - 70 + (i % 2) * 24); S.items.push({ s: 'kist', w: 'M', x: S.cx + S.W * 0.4, y: -20, vx: 0, vy: 0, t: 0 }); } else if (this.t > (this.fase === 1 ? 1.1 : 0.65) && !p.dood && !p.val) { const r = this.rijen[this.fase - 1]; this.zet(r[this.i++ % r.length]); if (this.st === 'rit') S.meld('gil2', {}); } }
    else if (this.st === 'breek') { if (this.t > 1.6) this.zet('wacht'); }
    else if (this.st === 'baal') { const n = this.fase === 1 ? 3 : 4; if (this.n < n && this.t > 0.5 + this.n * (this.fase === 1 ? 0.95 : 0.72)) { this.n++; const hoog = this.n % 2 === 0; S.gr.push({ s: 'baal', x: this.x - 84, y: this.y - (hoog ? 84 : 40), vx: hoog ? -150 : -128 - this.fase * 12, vy: hoog ? -170 : -20, van: 1, hp: 6, straal: 13, t: 0 }); this.klap = 0.2; S.meld('baal', { x: this.x - 84, y: this.y - 60 }); } if (this.t > 0.9 + n * 0.95) this.zet('wacht'); }
    else if (this.st === 'mortier') { const n = this.fase === 1 ? 4 : 6; if (this.n < n && this.t > 0.4 + this.n * 0.3) { const i = this.n++; S.meld('mortier', { x: this.x + 42, y: this.y - 124 }); const q = i % 2 ? p.x + p.vx * 0.5 : S.cx + 26 + S.r() * (S.W * 0.6); S.gr.push({ s: 'valbom', x: klem(q, S.cx + 16, this.x - 120), y: -70, vx: 0, vy: 90, g: 240, wacht: 0.85, van: 1, t: 0, kruis: 1 }); } if (this.t > 1.9 + n * 0.3) this.zet('wacht'); }
    else if (this.st === 'vuur') { if (this.t > 0.5 && this.t < 2.3 && Math.floor(this.t * 9) > this.n) { this.n = Math.floor(this.t * 9); if (this.n % 6 < 3) { const h = Math.PI + 0.62 - (this.t - 0.5) * 0.62; S.schiet(this.x - 60, this.y - 112, h - Math.PI * 0 * 1, 150); S.meld('vschot', { x: this.x - 62, y: this.y - 112 }); } } if (this.t > 2.8) this.zet('wacht'); }
    else if (this.st === 'rit') { // eerst gillen, dan rijden, dan achteruit
      hv = this.t < 1 ? 2 + this.t * 14 : 16; if (this.t > 1 && !this.n) { if (naar(S.cx + S.W * 0.36 + 118, this.fase === 1 ? 225 : 275)) { this.n = 1; S.meld('bonk', { x: this.x - 110, y: this.y }); this.tk = this.t; } } if (this.n && this.t > this.tk + 0.35) { hv = 4; if (naar(this.thuis, 105)) this.zet('wacht'); }
    }
    this.hv += (hv - this.hv) * Math.min(1, dt * 5); this.rol += (this.x - x0) / 26; this.klap = Math.max(0, (this.klap || 0) - dt); if (this.fase === 2 && Math.floor(this.tt * 2) !== Math.floor((this.tt - dt) * 2)) S.meld('rook', { x: this.x + 20, y: this.y - 100 });
    if (!p.dood && !p.val && this.st !== 'op' && p.x > this.x - 128 && p.y > this.y - 96) { if (S.raakSpeler('dorser') && !p.wagen) return; if (!p.wagen) p.x = Math.max(S.cx + 12, this.x - 130); else { p.wagen.x = Math.max(S.cx + 36, this.x - 150); p.wagen.vx = -160; } }
  }
}
export const BAZEN = { dorser: Dorser };
