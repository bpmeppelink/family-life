// De spelregels van het poolen (8-ball zoals in de kroeg): wie is aan de beurt, wat is een fout en wanneer heb je gewonnen. Beeld: pooltafel.js
import { TW, TH, R, VOET, KOP, soort } from './poolmaten.js';
import { Biljart } from './poolfysica.js';
import { denk, legWit } from './poolrobot.js';
export const HANS = 0, ANDER = 1;

export class PoolSpel {
  // uit(naam, gegevens) krijgt alles te horen wat er gebeurt; robot = speelstijl van de ander, null = alleen oefenen
  constructor(uit, robot = null, zaad = 1) {
    this.uit = uit; this.robot = robot; let z = zaad >>> 0; this.r = () => { z = (Math.imul(z, 1664525) + 1013904223) >>> 0; return ((z >>> 4) & 0xffffff) / 16777216; };
    this.t = 0; this.beurt = HANS; this.groep = [null, null]; this.afstoot = true; this.klaar = false; this.fase = 'plaats'; this.achterKop = true; this.reeks = 0; this.langst = 0; this.fouten = 0; this.beurten = 0; this.gepot = []; this.over = 0; this.rust = 0; this.rek();
  }
  rek() {
    const T = this.T = new Biljart((n, d) => this.gebeurt(n, d)); T.bal(0, KOP, TH / 2); const vol = [2, 3, 4, 5, 6, 7], half = [9, 10, 11, 12, 13, 14, 15], hus = (l) => { for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(this.r() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
    hus(vol); hus(half); const om = this.r() < 0.5, hoek = om ? [vol.pop(), half.pop()] : [half.pop(), vol.pop()], rest = hus([...vol, ...half]); let i = 0; // 1 voorop, 8 in het midden, op de hoeken een hele en een halve
    for (let k = 0; k < 5; k++) for (let q = 0; q <= k; q++, i++) { const n = i === 0 ? 1 : k === 2 && q === 1 ? 8 : k === 4 && q === 0 ? hoek[0] : k === 4 && q === 4 ? hoek[1] : rest.pop(), b = T.bal(n, VOET[0] + k * (R * 1.7321 + 0.03), VOET[1] + (q - k / 2) * (2 * R + 0.05) + (this.r() - 0.5) * 0.03); const a = this.r() * 6.28, c = this.r() * 6.28, ca = Math.cos(a), sa = Math.sin(a), cc = Math.cos(c), sc = Math.sin(c); b.r = [cc, sc, 0, -sc * ca, cc * ca, sa, sc * sa, -cc * sa, ca]; }
  }
  over8(ik) { return this.groep[ik] !== null && !this.rest(ik); }
  rest(ik) { return this.T.ballen.filter((b) => b.op && soort(b.n) === this.groep[ik] && b.n && b.n !== 8).length; }
  mag(ik, n) { if (!this.robot) return n > 0; if (n === 8) return this.over8(ik); return this.groep[ik] === null ? true : soort(n) === this.groep[ik] && n !== 8; }
  vanMij(ik, n) { return this.groep[ik] === null || soort(n) === this.groep[ik]; }
  magNa(ik, n, weg) { const g = this.groep[ik]; if (g === null) return n !== 8; const over = this.T.ballen.some((b) => b.op && soort(b.n) === g && !weg.includes(b.n)); return over ? soort(n) === g : n === 8; } // hetzelfde, maar dan nadat er ballen weg zijn
  magHier(x, y) { return x >= R + 0.5 && x <= (this.achterKop ? KOP : TW - R - 0.5) && y >= R + 0.5 && y <= TH - R - 0.5 && this.T.ballen.every((b) => !b.op || !b.n || Math.hypot(b.x - x, b.y - y) > 2 * R + 0.3); }
  leg(x, y) { const w = this.T.get(0); x = Math.max(R + 0.6, Math.min(this.achterKop ? KOP : TW - R - 0.6, x)); y = Math.max(R + 0.6, Math.min(TH - R - 0.6, y)); if (!this.magHier(x, y)) return false; Object.assign(w, { x, y, op: true, vx: 0, vy: 0, wx: 0, wy: 0, wz: 0 }); return true; }
  stoot(h, k, ex = 0, ey = 0) {
    if (this.klaar || (this.fase !== 'richt' && this.fase !== 'plaats' && this.fase !== 'denkt')) return; this.eerst = 0; this.in = []; this.band = 0; this.was8 = this.over8(this.beurt); this.fase = 'rolt'; this.beurten++; this.rust = 0; const v = this.T.stoot(h, k, ex, ey); this.uit('stoot', { k, v, wie: this.beurt });
  }
  gebeurt(n, d) {
    if (n === 'klik') { const w = !d.a.n ? d.b : !d.b.n ? d.a : null; if (w && !this.eerst) this.eerst = w.n; }
    if (n === 'gat') { this.in.push(d.b.n); if (d.b.n) this.gepot.push(d.b.n); } this.uit(n, d);
  }
  // dt in seconden; het laatste uitrollen gaat wat sneller, dan hoef je niet te wachten
  update(dt) {
    this.t += dt; if (this.klaar) return;
    if (this.fase === 'rolt') { const v = this.T.snelst; let n = this.over + dt * (v < 60 && this.T.t > 1 ? 1.9 : 1) * (this.traag || 1); while (n > 0 && this.T.beweegt) n -= this.T.stap(); this.over = Math.min(0, n); if (!this.T.beweegt) { this.rust += dt; if (this.rust > 0.35) this.uitkomst(); } return; }
    if (this.fase === 'denkt') {
      this.denkt += dt; if (this.plan) { if (this.denkt > this.wacht) { const p = this.plan; this.plan = null; this.stoot(p.h, p.k, p.ex, p.ey); } return; }
      const t0 = performance.now(); do { const q = this.brein.next(); if (q.done) { this.plan = q.value; this.wacht = this.denkt + this.robot.tijd; this.mik = this.denkt; this.uit('mikt', this.plan); break; } } while (performance.now() - t0 < 5);
    }
  }
  uitkomst() {
    const ik = this.beurt, ander = 1 - ik, weg = this.in, wit = weg.includes(0), acht = weg.includes(8), brk = this.afstoot, kleur = weg.filter((n) => n && n !== 8);
    if (!this.robot) { this.reeks = kleur.length || acht ? this.reeks + kleur.length + acht : 0; this.langst = Math.max(this.langst, this.reeks); this.afstoot = this.achterKop = false; if (this.T.ballen.every((b) => !b.op || !b.n)) { this.einde(HANS); return; } if (wit) this.witTerug(); this.uit('beurt', { wie: HANS, zelfde: true, plaats: wit }); if (!wit) this.fase = 'richt'; return; }
    const geraakt = this.eerst, goed = geraakt && (brk || (geraakt === 8 ? this.was8 : this.groep[ik] === null || soort(geraakt) === this.groep[ik])), fout = wit ? 'wit' : !geraakt ? 'mis' : !goed ? 'verkeerd' : '';
    if (acht && !brk) { this.einde(this.was8 && !fout ? ik : ander, this.was8 && !fout ? '' : this.was8 ? 'wit8' : 'vroeg8'); return; }
    if (acht) { const b = this.T.get(8); this.gepot = this.gepot.filter((n) => n !== 8); let x = VOET[0]; while (this.T.ballen.some((q) => q !== b && q.op && Math.hypot(q.x - x, q.y - VOET[1]) < 2 * R + 0.2)) x += 1; Object.assign(b, { x, y: VOET[1], op: true, vx: 0, vy: 0, wx: 0, wy: 0, wz: 0 }); this.uit('terug8', {}); }
    this.afstoot = this.achterKop = false; let door = false;
    if (!fout && !brk && this.groep[ik] === null && kleur.length) { const g = soort(kleur[0]); this.groep[ik] = g; this.groep[ander] = g === 'heel' ? 'half' : 'heel'; this.uit('groep', { wie: ik, g }); door = true; } else if (!fout) door = kleur.some((n) => this.vanMij(ik, n));
    const eigen = kleur.filter((n) => this.vanMij(ik, n)).length; this.reeks = door ? this.reeks + eigen : 0; if (ik === HANS) { this.langst = Math.max(this.langst, this.reeks); if (fout) this.fouten++; }
    if (fout) this.uit('fout', { wie: ik, fout }); else if (door) this.uit('raak', { wie: ik, n: eigen, reeks: this.reeks }); else this.uit('mis', { wie: ik, jou: kleur.length });
    if (!door) { this.beurt = ander; this.reeks = 0; } this.uit('beurt', { wie: this.beurt, zelfde: door, plaats: !!fout }); if (fout) this.witTerug(); else this.fase = 'richt'; if (this.beurt === ANDER) this.ga();
  }
  witTerug() { this.fase = 'plaats'; const w = this.T.get(0); if (!w.op) for (let i = 0; i < 400; i++) { const x = KOP + (i % 20) * 9 * (i % 2 ? 1 : -0.5), y = TH / 2 + (Math.floor(i / 20) * 9) * (i % 3 ? 1 : -1); if (this.leg(x, y)) break; } }
  ga() { if (this.fase === 'plaats') { const p = legWit(this, ANDER, this.robot, this.r); this.leg(p.x, p.y); this.uit('gelegd', p); } this.fase = 'denkt'; this.denkt = 0; this.plan = null; this.brein = denk(this, this.robot, this.r); this.uit('denkt', {}); }
  einde(wie, hoe = '') { this.klaar = true; this.fase = 'klaar'; this.wint = wie; this.uit('einde', { wie, hoe }); }
}
