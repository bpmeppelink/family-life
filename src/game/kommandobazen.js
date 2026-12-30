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
  constructor(S) { super(S, 270); this.thuis = S.M.lang - 78; this.x = S.M.lang + 200; this.y = S.grond(this.thuis); this.rol = 0; this.terug = 0; this.rijen = [['kanon', 'mortier', 'kanon', 'rit'], ['vuur', 'rit', 'kanon', 'mortier', 'rit']]; }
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
// ---------- 2: de gevechtshelikopter ----------
// Raketten: een rode straal volgt je, dan komt er een salvo (je kunt raketten uit de lucht schieten). Strook: het neuskanon trekt een lijn kogels over de straat, onder hem
// ben je veilig. Bommen: hij vliegt over en laat ze op de kruisjes vallen, met één gat. Duik: hij scheert laag over de straat, dan moet je bukken.
class Heli extends Baas {
  constructor(S) { super(S, 260); this.soort = 'heli'; this.kant = 1; this.dir = -1; this.x = S.M.lang + 170; this.y = 40; this.vx = 0; this.vy = 0; this.kan = 0; this.rijen = [['raket', 'strook', 'raket', 'bom'], ['duik', 'raket', 'bom', 'strook']]; }
  vakken() { const d = this.dir, x = this.x, y = this.y, V = (a, b, c, e) => [d > 0 ? x + a : x - b, y + c, b - a, e - c]; return [V(-40, 74, -32, 16), V(-122, -40, -26, 2)]; }
  get loop() { return [this.x + this.dir * 84, this.y + 23]; }
  naar(tx, ty, v, dt) { const g = klem((tx - this.x) * 2.4, -v, v), h = klem((ty - this.y) * 2.4, -v * 0.8, v * 0.8); this.vx += klem(g - this.vx, -420 * dt, 420 * dt); this.vy += klem(h - this.vy, -300 * dt, 300 * dt); this.x += this.vx * dt; this.y += this.vy * dt; return Math.abs(tx - this.x) < 9 && Math.abs(ty - this.y) < 9; }
  stap(dt) {
    const S = this.S, p = S.p, g = S.M.grond.at(-1)[1]; this.basis(dt);
    if (this.dood) { this.dood < 2.2 && (this.kan += dt * 0.35 * this.dir); this.vy = Math.min(60, (this.vy || 0) + 26 * dt); this.y = Math.min(g - 26, this.y + this.vy * dt); this.x += Math.sin(this.dood * 5) * 26 * dt; this.sterf(dt, 150, 50); return; }
    const snel = this.fase === 2, W = S.W, plek = (k) => S.cx + W * (k > 0 ? 0.77 : 0.23), hoog = 66 + Math.sin(this.tt * 1.7) * 5; let kan = klem(this.vx * this.dir * 0.0016, -0.22, 0.22);
    if (this.st === 'op') { this.naar(plek(1), hoog, 170, dt); if (this.t > 2.8) this.zet('wacht'); }
    else if (this.st === 'wacht') {
      this.naar(plek(this.kant), hoog, 150, dt); this.dir = this.kant > 0 ? -1 : 1;
      if (this.hp < this.max * 0.5 && !snel) { this.fase = 2; this.i = 0; this.zet('breek'); S.meld('breek', { x: this.x, y: this.y, tekst: 'MOTOR GERAAKT!' }); for (let i = 0; i < 3; i++) S.boem('groot', this.x + (i - 1) * 34, this.y - 22 + (i % 2) * 20); S.items.push({ s: 'kist', w: 'V', x: S.cx + W * 0.5, y: -20, vx: 0, vy: 0, t: 0 }); }
      else if (this.t > (snel ? 0.75 : 1.15) && Math.abs(plek(this.kant) - this.x) < 34 && !p.dood && !p.val) { const r = this.rijen[this.fase - 1]; this.zet(r[this.i++ % r.length]); this.vast = 0; this.mik = null; if (this.st === 'duik') S.meld('gil2', { heli: 1 }); }
    } else if (this.st === 'breek') { this.vx += klem(-this.vx, -300 * dt, 300 * dt); this.x += this.vx * dt; this.y += Math.sin(this.t * 22) * 40 * dt; kan = Math.sin(this.t * 9) * 0.2 * Math.max(0, 1 - this.t / 1.6); if (this.t > 1.6) { for (const f of [0.3, 0.65]) S.maak('para', S.cx + W * f, { golf: 1 }); this.zet('wacht'); } }
    else if (this.st === 'raket') {
      this.naar(plek(this.kant), hoog, 90, dt); const T = snel ? 0.95 : 1.15, n = snel ? 5 : 3; if (this.t < T - 0.38) this.mik = [p.x + p.vx * 0.12, p.y - 14]; else if (!this.vast) { this.vast = 1; S.meld('laad', { x: this.x, y: this.y }); }
      if (this.t >= T && this.n < n && this.t > T + this.n * 0.17) { const x = this.x + this.dir * 12, y = this.y + 10, h = Math.atan2(this.mik[1] - y, this.mik[0] - x) + (this.n - (n - 1) / 2) * 0.13; this.n++; S.schiet(x + Math.cos(h) * 14, y + Math.sin(h) * 14, h, 130, 'raket', { hp: 1 }); S.meld('raket', { x, y }); } if (this.n >= n) this.mik = null; if (this.t > T + n * 0.17 + 0.5) { this.zet('wacht'); if (snel || this.i % 2 === 0) this.kant *= -1; }
    } else if (this.st === 'strook') { // van ver weg naar vlak voor zijn eigen neus
      this.naar(plek(this.kant), hoog, 60, dt); const [a, b] = this.loop, ver = this.kant > 0 ? S.cx + 8 : S.cx + W - 8, dicht = this.x + this.dir * 62, D = snel ? 1.5 : 1.9, u = klem((this.t - 0.85) / D, 0, 1), tx = ver + (dicht - ver) * u; this.mik = this.t < 0.85 + D ? [tx, g - 2] : null; this.vast = this.t > 0.55 ? 1 : 0;
      if (this.t > 0.85 && this.t < 0.85 + D && Math.floor(this.t * 13) > this.n) { this.n = Math.floor(this.t * 13); if (this.n % 7 < 5) { S.schiet(a, b, Math.atan2(g - b, tx - a), 300); S.meld('vschot', { x: a, y: b }); this.knal = 0.05; } } if (this.t > D + 1.4) this.zet('wacht');
    } else if (this.st === 'bom') {
      const naar = -this.kant, v = snel ? 215 : 175; if (!this.n) { this.n = 1; this.gat = S.cx + W * (0.2 + S.r() * 0.6); const x0 = plek(this.kant), n = Math.floor(W / 40); for (let i = 0; i < n; i++) { const x = S.cx + 20 + i * 40; if (Math.abs(x - this.gat) < 38 || (x - this.x) * naar < 6) continue; S.gr.push({ s: 'valbom', x, y: 92, vx: 0, vy: 40, g: 330, wacht: 0.95 + Math.abs(x - x0) / v, van: 1, t: 0, kruis: 1 }); } S.meld('laad', { x: this.x, y: this.y }); }
      this.dir = naar; if (this.t > 0.7) { this.vx += klem(naar * v - this.vx, -700 * dt, 700 * dt); this.x += this.vx * dt; this.y += (64 - this.y) * dt * 2; } if (this.t > 0.7 && (plek(naar) - this.x) * naar < 30) { this.kant = naar; this.zet('wacht'); }
    } else if (this.st === 'duik') { // eerst naar buiten beeld zakken, dan laag voorbij
      const laag = g - 57, k = this.kant, uit = k > 0 ? S.cx + W + 150 : S.cx - 150; if (this.n === 0) { this.dir = -k; this.vy = 0; this.x += (uit - this.x > 0 ? 1 : -1) * Math.min(240 * dt, Math.abs(uit - this.x)); this.y += (laag - this.y) * dt * 2.6; if (Math.abs(uit - this.x) < 2) { this.n = 1; this.tk = this.t; S.meld('duik', {}); } }
      else if (this.t > this.tk + 0.95) { this.y = laag; this.vx = -k * 330; this.x += this.vx * dt; kan = 0.1; if ((this.x - (k > 0 ? S.cx - 170 : S.cx + W + 170)) * k < 0) { this.kant = -k; this.y = -30; this.vx = 0; this.x = plek(-k) - k * 60; this.zet('wacht'); } }
    }
    this.kan += (kan - this.kan) * Math.min(1, dt * 6); this.knal = Math.max(0, (this.knal || 0) - dt); if (!['raket', 'strook'].includes(this.st)) this.mik = null;
    if (snel && Math.floor(this.tt * 5) !== Math.floor((this.tt - dt) * 5)) S.meld('rook', { x: this.x - this.dir * 20, y: this.y - 26 });
    if (!p.dood && !p.val && Math.abs(p.x - this.x) < (p.wagen ? 96 : 72) && p.y - (p.wagen ? 40 : p.buk ? 19 : 32) < this.y + (this.st === 'duik' && this.n ? 28 : 20) && p.y > this.y - 20) S.raakSpeler('baas');
  }
}
export const BAZEN = { tank: Tank, heli: Heli };
