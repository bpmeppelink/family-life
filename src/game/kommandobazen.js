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
  constructor(S) { super(S, 330); this.soort = 'heli'; this.kant = 1; this.dir = -1; this.x = S.M.lang + 170; this.y = 40; this.vx = 0; this.vy = 0; this.kan = 0; this.rijen = [['raket', 'strook', 'raket', 'bom'], ['duik', 'raket', 'bom', 'strook']]; }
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
      if (this.hp < this.max * 0.5 && !snel) { this.fase = 2; this.i = 0; this.zet('breek'); S.meld('breek', { x: this.x, y: this.y, tekst: 'ENGINE HIT!' }); for (let i = 0; i < 3; i++) S.boem('groot', this.x + (i - 1) * 34, this.y - 22 + (i % 2) * 20); S.items.push({ s: 'kist', w: 'V', x: S.cx + W * 0.5, y: -20, vx: 0, vy: 0, t: 0 }); }
      else if (this.t > (snel ? 0.75 : 1.15) && Math.abs(plek(this.kant) - this.x) < 34 && !p.dood && !p.val) { const r = this.rijen[this.fase - 1]; this.zet(r[this.i++ % r.length]); this.vast = 0; this.mik = null; if (this.st === 'duik') S.meld('gil2', { heli: 1 }); }
    } else if (this.st === 'breek') { this.vx += klem(-this.vx, -300 * dt, 300 * dt); this.x += this.vx * dt; this.y += Math.sin(this.t * 22) * 40 * dt; kan = Math.sin(this.t * 9) * 0.2 * Math.max(0, 1 - this.t / 1.6); if (this.t > 1.6) { for (const f of [0.3, 0.65]) S.maak('para', S.cx + W * f, { golf: 1 }); this.zet('wacht'); } }
    else if (this.st === 'raket') {
      this.naar(plek(this.kant), hoog, 90, dt); const T = snel ? 0.95 : 1.15, n = snel ? 5 : 3; if (this.t < T - 0.38) this.mik = [p.x + p.vx * 0.12, p.y - 14]; else if (!this.vast) { this.vast = 1; S.meld('laad', { x: this.x, y: this.y }); }
      if (this.t >= T && this.n < n && this.t > T + this.n * 0.17) { const x = this.x + this.dir * 12, y = this.y + 10, h = Math.atan2(this.mik[1] - y, this.mik[0] - x) + (this.n - (n - 1) / 2) * 0.19; this.n++; S.schiet(x + Math.cos(h) * 14, y + Math.sin(h) * 14, h, 130, 'raket', { hp: 1 }); S.meld('raket', { x, y }); } if (this.n >= n) this.mik = null; if (this.t > T + n * 0.17 + 0.5) { this.zet('wacht'); if (snel || this.i % 2 === 0) this.kant *= -1; }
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
    // recht onder de helikopter blijven hangen is niet veilig: dan laten ze granaten uit de deur vallen
    if (['wacht', 'raket', 'strook'].includes(this.st) && !p.dood && !p.val && Math.abs(p.x - this.x) < 46) { this.ond = (this.ond || 0) + dt; if (this.ond > (snel ? 0.9 : 1.2)) { this.ond = 0; S.gr.push({ s: 'valbom', x: p.x + p.vx * 0.2, y: this.y + 18, vx: 0, vy: 30, g: 330, wacht: 0.45, van: 1, t: 0, kruis: 1 }); S.meld('laad', { x: this.x, y: this.y }); } } else this.ond = Math.max(0, (this.ond || 0) - dt);
    this.kan += (kan - this.kan) * Math.min(1, dt * 6); this.knal = Math.max(0, (this.knal || 0) - dt); if (!['raket', 'strook'].includes(this.st)) this.mik = null;
    if (snel && Math.floor(this.tt * 5) !== Math.floor((this.tt - dt) * 5)) S.meld('rook', { x: this.x - this.dir * 20, y: this.y - 26 });
    if (!p.dood && !p.val && Math.abs(p.x - this.x) < (p.wagen ? 96 : 72) && p.y - (p.wagen ? 40 : p.buk ? 19 : 32) < this.y + (this.st === 'duik' && this.n ? 28 : 20) && p.y > this.y - 20) S.raakSpeler('baas');
  }
}
// ---------- 3: de pantsertrein ----------
// Vier wagons rollen een voor een voor je langs. Alleen het wapen op het dak is te raken. 1: twee koepels, 2: raketten op kruisjes, 3: groot kanon met straal, 4: de locomotief met stoom.
class Trein extends Baas {
  constructor(S) { super(S, 285); this.soort = 'trein'; this.nr = 0; this.trek = S.cx + S.W + 210; this.v = 0; this.hoek = Math.PI / 2; this.zones = []; this.fase = 1; S.meld('hoorn', {}); }
  plek(i) { return this.trek + i * 318 + (i === 3 ? 260 : 0); } // de locomotief rijdt los achter de rest aan
  get x() { return this.plek(this.nr); } get y() { return this.S.M.grond.at(-1)[1] - 6; }
  vakken() { const x = this.x, y = this.y; return [[[x - 84, y - 100, 44, 24], [x + 40, y - 100, 44, 24]], [[x - 64, y - 114, 126, 46]], [[x - 50, y - 122, 96, 44]], [[x - 126, y - 106, 68, 27], [x - 22, y - 104, 44, 24]]][this.nr]; }
  raak(d, x, y) { const vloer = this.max * (1 - (this.nr + 1) / 4); if (this.dood || this.st === 'op') { this.S.meld('ketst', { x, y }); return; } if (this.nr < 3 && this.hp - d <= vloer) { this.hp = vloer; const X = this.x; for (let i = 0; i < 4; i++) this.S.boem(i % 2 ? 'reus' : 'groot', X + (i - 1.5) * 40, this.y - 84 - (i % 2) * 14); this.S.meld('breek', { x: X, y: this.y - 84, tekst: `WAGON ${this.nr + 1} DESTROYED!` }); this.nr++; this.S.items.push({ s: 'kist', w: 'HMVP'[this.nr] || 'M', x: this.S.cx + this.S.W * 0.5, y: -20, vx: 0, vy: 0, t: 0 }); this.zones = []; this.mik = null; this.S.kg = this.S.kg.filter((k) => !k.van); this.zet('op'); if (this.nr === 3) { this.fase = 2; this.S.meld('hoorn', {}); } return; } super.raak(d, x, y); if (this.dood) this.zones = []; }
  koepels() { const x = this.x, y = this.y - 88; return this.nr === 0 ? [[x - 62, y], [x + 62, y]] : [[x, y - 4]]; }
  vuur(k, h, v = 135) { const [x, y] = this.koepels()[k]; this.S.schiet(x + Math.cos(h) * 25, y + Math.sin(h) * 25, h, v); this.S.meld('vschot', { x: x + Math.cos(h) * 27, y: y + Math.sin(h) * 27 }); this.knal = 0.05; this.kk = k; }
  stap(dt) {
    const S = this.S, p = S.p, q = S.doel, z = S.zwaar; this.basis(dt); this.knal = Math.max(0, (this.knal || 0) - dt); this.terug = Math.max(0, (this.terug || 0) - dt * 2.4); const mid = S.cx + S.W / 2 + (this.nr === 3 ? 10 : 0);
    if (this.dood) { this.v *= 1 - dt; this.sterf(dt, 290, 84); return; } const weg = this.x - mid; if (this.st === 'op') { this.v += (klem(weg * 1.6, 0, 300) - this.v) * Math.min(1, dt * 2.5); this.trek -= this.v * dt; if (weg < 5 && this.t > 1) { this.v = 0; this.zet('rust'); this.i = 0; S.meld('rem', {}); } return; }
    for (const o of this.zones) { o.t += dt; if (o.t > 0.95 && o.t < 1.45 && !p.dood && !p.val && p.x > o.a - 4 && p.x < o.b + 4 && p.y > this.y - 70) S.raakSpeler('stoom'); if (o.t > 0.95 && !o.blies) { o.blies = 1; S.meld('stoom', { x: (o.a + o.b) / 2, y: this.y }); } } this.zones = this.zones.filter((o) => o.t < 1.6);
    if (this.nr !== 1) { const [kx, ky] = this.nr === 2 ? [this.x + 4, this.y - 94] : this.koepels()[0]; const d = Math.atan2(q.y - ky, q.x - kx); if (this.nr !== 2 || !this.vast) this.hoek += klem(Math.atan2(Math.sin(d - this.hoek), Math.cos(d - this.hoek)), -2.6 * dt, 2.6 * dt); }
    const klaar = () => this.zet('rust'), leeft = !p.dood && !p.val; if (this.st === 'rust') { this.mik = null; if (this.t > (this.nr === 3 ? 0.8 : 0.95) / z && leeft) { const R = [['salvo', 'waaier'], ['regen', 'zoekers'], ['kanon', 'kanon', 'para'], ['stoom', 'waaier', 'zoekers', 'stoom', 'salvo']][this.nr]; this.zet(R[this.i++ % R.length]); this.vast = 0; } return; }
    if (this.st === 'salvo') { if (this.t > 0.5 + this.n * 0.15 + Math.floor(this.n / 4) * 0.75) { const k = Math.floor(this.n / 4) % this.koepels().length, [x, y] = this.koepels()[k]; if (this.n % 4 === 0) this.lijn = Math.atan2(p.y - 5 - y, p.x - x); this.vuur(k, this.lijn, 140); this.n++; } if (this.n >= 12) klaar(); }
    else if (this.st === 'waaier') { const n = this.nr === 3 ? 13 : 10; if (this.t > 0.6 + this.n * 0.12) { const u = this.n / (n - 1), a = 0.3 + u * (Math.PI - 0.6), K = this.koepels(); if (this.n % 5 < 3) { if (K.length > 1 && this.i % 4 === 0) this.vuur(1, Math.PI - a, 105); else this.vuur(0, a, 105); } this.n++; } if (this.n >= n) klaar(); }
    else if (this.st === 'regen') { if (this.t > 0.3 + this.n * 0.1 && this.n < 8) { S.meld('raket', { x: this.x - 46 + (this.n % 4) * 29, y: this.y - 112, omhoog: 1 }); this.n++; if (this.n === 8) { const g = S.cx + S.W * (0.14 + S.r() * 0.72); S.tapijt(g, 42, () => 1.05 + S.r() * 0.35); } } if (this.t > 2.9) klaar(); }
    else if (this.st === 'zoekers') { const n = this.nr === 3 ? 3 : 4; if (this.t > 0.4 + this.n * 0.42 && this.n < n) { const x = this.nr === 3 ? this.x + 56 + this.n * 24 : this.x - 46 + this.n * 29, y = this.y - 112; S.schiet(x, y, -Math.PI / 2 + (q.x < x ? -0.9 : 0.9), 96, 'raket', { hp: 1 }); S.meld('raket', { x, y }); this.n++; } if (this.t > 0.4 + n * 0.42 + 0.9) klaar(); }
    else if (this.st === 'kanon') { const T = 1.25 / z, x = this.x + 4, y = this.y - 94; if (!this.vast) { this.mik = [p.x + p.vx * 0.15, S.grond(p.x) - 4]; if (this.t > T - 0.42) { this.vast = 1; this.hoek = Math.atan2(this.mik[1] - y, this.mik[0] - x); S.meld('laad', { x, y }); } } if (this.t > T && !this.n) { this.n = 1; this.terug = 1; const h = Math.atan2(this.mik[1] - y, this.mik[0] - x); S.schiet(x + Math.cos(h) * 96, y + Math.sin(h) * 96, h, 330, 'granaat', { groot: 1 }); S.meld('kanon', { x: x + Math.cos(h) * 100, y: y + Math.sin(h) * 100, baas: 1, a: h }); this.mik = null; } if (this.t > T + 0.55) klaar(); }
    else if (this.st === 'para') { if (!this.n) { this.n = 1; for (const f of [0.2, 0.8]) S.maak('para', S.cx + S.W * f, { golf: 1 }); } if (this.t > 1.5) klaar(); }
    else if (this.st === 'stoom') { if (!this.n) { this.n = 1; const n = 6, b = S.W / n, vrij = Math.floor(S.r() * n), v2 = (vrij + 3) % n; for (let i = 0; i < n; i++) if (i !== vrij && i !== v2) this.zones.push({ a: S.cx + i * b, b: S.cx + (i + 1) * b, t: 0 }); S.meld('laad', { x: this.x, y: this.y }); } if (this.t > 0.7 && this.t < 1.3 && Math.floor(this.t * 5) > this.m) { this.vuur(0, Math.atan2(q.y - this.y + 92, q.x - this.x), 110); } this.m = Math.floor(this.t * 5); if (this.t > 1.75) klaar(); }
  }
}
export const BAZEN = { tank: Tank, heli: Heli, trein: Trein };
