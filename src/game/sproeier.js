// Tuinsproeiers: bij elke moestuin kun je er een zetten, zodra de grond naast de tuin te koop is. Elke sproeier geeft alleen zijn eigen moestuin water.
// Bewaard in state.sproei = de plekken waar er een staat; state.sproeiVrij = sproeiers waarvan de moestuin is weggehaald, die zet je gratis ergens anders neer.
import { makeSprite, shade, PPM } from './pix.js';
import { BEDS, PLOT } from './garden.js';
import { STUK, NAMEN } from './land.js';
import { PLANS } from './projects.js';

const TUIN = 0, ZWAAR = 120; // ZWAAR: zo hard vallen druppels (index.js)
// bed = x, y, breed, diep; at = waar de paal staat: naast of achter het bed, waar niets hem verstopt
const PLEKKEN = {
  gras: { naam: 'In het gras', bed: PLOT, at: [PLOT[0] + PLOT[2] / 2, PLOT[1] - 0.15] },
  ...Object.fromEntries(BEDS.map(([x, y], i) => [`b${i}`, { naam: ['Bovenste bak', 'Middelste bak', 'Onderste bak'][i], bed: [x, y, 2, 2], at: [x + 2.7, y + 1.1] }])),
  ...Object.fromEntries(STUK.map(({ bed: [x, y, w, h] }, i) => [`g${i}`, { naam: `Eigen grond ${NAMEN[i].toLowerCase()}`, grond: i, bed: [x, y, w, h], at: i % 2 ? [x + w + 0.45, y + h / 2] : [x + w / 2, y - 0.12] }])),
};
const in_ = ([x, y, w, h], tx, ty) => tx >= x && tx < x + w && ty >= y && ty < y + h;
// op een hoge paal, zodat hij boven de planten uitkomt; de arm draait in vier standen rond
const STAAL = '#a8b4c8', MESSING = '#e0a030', teken = (n) => makeSprite(18, 32, (p) => {
  p.line(8, 22, 3, 30, shade(STAAL, -0.35)); p.line(9, 22, 14, 30, shade(STAAL, -0.35)); p.rect(2, 30, 3, 1, '#2858b0'); p.rect(13, 30, 3, 1, '#2858b0');
  p.rect(7, 8, 4, 23, STAAL); p.rect(7, 8, 1, 23, shade(STAAL, 0.4)); p.rect(10, 8, 1, 23, shade(STAAL, -0.35)); p.rect(6, 19, 6, 4, '#3878d8'); p.rect(6, 19, 6, 1, '#80b8f8'); p.rect(6, 22, 6, 1, '#2050a0');
  const b = [8, 6, 2, 6][n]; p.rect(9 - b, 4, b * 2, 3, MESSING); p.rect(9 - b, 4, b * 2, 1, shade(MESSING, 0.5)); p.rect(9 - b, 6, b * 2, 1, shade(MESSING, -0.35));
  for (const x of [9 - b, 7 + b]) { p.rect(x, 1, 2, 3, '#e04838'); p.rect(x, 1, 1, 3, '#ff9080'); } p.rect(7, 3, 4, 5, MESSING); p.rect(7, 3, 2, 2, '#fff0a0');
});

export class Sproeiers {
  constructor(projects) {
    this.P = projects; this.g = projects.g; const f = this.f = this.g.floors[TUIN]; this.beeld = [0, 1, 2, 3].map(teken); this.spuit = {}; this.druk = {}; this.oud = {};
    this.e = Object.fromEntries(Object.entries(PLEKKEN).map(([k, q]) => [k, f.add(this.beeld[0], ...q.at, { alpha: 0 })]));
  }
  get s() { return this.g.state; }
  // wie er vroeger een kocht, had hem bij het moestuintje in het gras: daar staat hij nog steeds
  get lijst() { const s = this.s; return (s.sproei ||= s.plan && s.plan.sproeier ? ['gras'] : []); }
  bestaat(k) { const n = PLEKKEN[k].grond; return n === undefined || this.s.land.use[n] === 'moestuin'; }
  get mijn() { return Object.keys(PLEKKEN).filter((k) => this.bestaat(k)); }
  get over() { const l = this.lijst; return this.mijn.filter((k) => !l.includes(k)); } // moestuinen zonder sproeier
  get prijs() { return this.s.sproeiVrij > 0 ? 0 : this.g.score.price(PLANS.sproeier.price); }
  nat(tx, ty) { return this.lijst.some((k) => in_(PLEKKEN[k].bed, tx, ty)); }
  stand() { const n = this.mijn.length - this.over.length; return !n && !this.s.sproeiVrij ? '' : `<br>${n} van je ${this.mijn.length} moestuinen ${n === 1 ? 'heeft' : 'hebben'} er een.${this.s.sproeiVrij > 0 ? ' Je hebt er nog een liggen: die is gratis neer te zetten.' : ''}`; }
  // in de winkel: eerst kiezen waar hij komt, pas dan betalen
  kies() {
    const g = this.g, m = g.hud.menus, p = this.prijs, terug = () => { m.shop('plans'); m.sel = 'sproeier'; m.draw(); }; if (this.P.opSlot('sproeier') || this.s.coins < p || !this.over.length) return;
    m.ask(`Waar komt de sproeier?${p ? ` Hij kost ${p} munten.` : ''}`, [...this.over.map((k) => ({ label: PLEKKEN[k].naam, fn: () => this.zet(k) })), { label: 'Toch niet', fn: terug }], null, 'sproei');
  }
  // de knop bij een moestuin op eigen grond
  knop(m, i) { const p = this.prijs; return this.lijst.includes(`g${i}`) ? '<p class="good">Met sproeier</p>' : this.P.opSlot('sproeier') ? '' : m.btn(p ? `Sproeier ${m.coin(p)}` : 'Sproeier neerzetten', 'land:sproei', { go: true, off: this.s.coins < p }); }
  zet(k) {
    const g = this.g, s = this.s, p = this.prijs; if (this.P.opSlot('sproeier') || !this.over.includes(k) || s.coins < p) return;
    if (s.sproeiVrij > 0) s.sproeiVrij--; else s.coins -= p; this.lijst.push(k); s.plan = { ...s.plan, sproeier: s.plan.sproeier || s.day };
    for (const t of g.farm.tiles.values()) if (in_(PLEKKEN[k].bed, t.tx, t.ty)) t.wet = true; this.spuit[k] = 8;
    g.sound.sfx('quest'); g._applyVisuals(); g._opzij(); g.hud.menus.close(); g._confetti(); g.hud.say(PLANS.sproeier.done); if (p) g._gain(20); g.saver.soon();
  }
  weg(k) { const l = this.lijst, i = l.indexOf(k); if (i >= 0) { l.splice(i, 1); this.s.sproeiVrij = (this.s.sproeiVrij || 0) + 1; } }
  visuals() { for (const [k, e] of Object.entries(this.e)) { const [x, y] = PLEKKEN[k].at, v = this.lijst.includes(k); e.alpha = v ? 1 : 0; if (v) { if (!this.oud[k]) { this.oud[k] = []; this.f._cells(x - 0.2, y - 0.2, x + 0.2, y, (i) => this.oud[k].push([i, this.f.cells[i]])); } this.f.block([x - 0.2, y - 0.2, x + 0.2, y]); } else if (this.oud[k]) { for (const [i, c] of this.oud[k]) this.f.cells[i] = c; this.oud[k] = null; } } } // weg: daar kun je weer lopen
  // 's ochtends, en als hij net is neergezet: de arm draait en het water valt over het hele bed
  update(dt) {
    const g = this.g, h = this.s.time / 60, ochtend = h >= 6 && h < 10 && !g.weather.raining;
    for (const k of this.lijst) {
      this.spuit[k] = Math.max(0, (this.spuit[k] || 0) - dt); if (g.floorIdx !== TUIN) continue; const e = this.e[k], aan = this.spuit[k] > 0 || ochtend, [x, y, w, d] = PLEKKEN[k].bed;
      e.img = this.beeld[aan ? Math.floor(g.t * 9) % 4 : 0]; if (!aan || Math.hypot(e.x - g.player.x, e.y - g.player.y) > 400) continue; // ver weg zie je het toch niet
      for (this.druk[k] = (this.druk[k] || 0) + dt * (12 + w * d * 3.5); this.druk[k] >= 1; this.druk[k]--) { const T = 0.75, sx = e.x + 10, sy = e.y + 4, tx = (x + Math.random() * w) * PPM, ty = (y + Math.random() * d) * PPM; g.particles.push({ x: sx, y: sy, vx: (tx - sx) / T, vy: (ty - sy) / T - (ZWAAR * T) / 2, t: T, c: Math.random() < 0.5 ? '#d0f0ff' : '#8ac8ff' }); }
    }
  }
}
