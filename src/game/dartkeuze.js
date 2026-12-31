// Het beginscherm van het dartspel: wie gooien er mee, 301 of 501, hoeveel sets en legs, best of of eerste met, en hoe je uitgooit.
import { DORP, KEUS, AANTAL, nodig } from './dartregels.js';
import { knoppen, klein, toets } from './flippernaam.js';
import { T, KL, knop } from './dartspel.js';

const VOL = 4, B = 484, H = 280;
export class Keuze {
  constructor(D) { this.D = D; }
  get s() { return this.D.g.state; }
  open() {
    const k = this.s.dartkeus || {}; this.opt = { ...KEUS, ...k.opt }; this.sp = (k.sp || [{ n: this.s.flipnaam || 'FRANS' }, { wie: 'raadslid' }]).slice(0, VOL).map((q) => (q ? { ...q } : null)); while (this.sp.length < VOL) this.sp.push(null); if (!this.sp[0] || this.sp[0].wie) this.sp[0] = { n: this.s.flipnaam || 'FRANS' };
    if (this.D.gast) { this.sp = [this.sp[0], { wie: this.D.gast.wie }, null, null]; } this.scherm = 'begin'; this.k = []; this.lei = null;
  }
  naam(q) { return q.wie ? DORP.find((d) => d.id === q.wie).n : q.n; }
  bewaar() { if (!this.D.gast) this.s.dartkeus = { opt: this.opt, sp: this.sp }; else this.s.dartkeus = { sp: (this.s.dartkeus || {}).sp, opt: this.opt }; this.D.g.saver.soon(); }
  start() { this.bewaar(); this.D.begin(this.sp.filter(Boolean).map((q) => ({ n: this.naam(q), wie: q.wie })), this.opt); }
  tik(a, b) { const q = this.k.findLast((r) => a >= r.x - 1 && a <= r.x + r.w + 1 && b >= r.y - 1.5 && b <= r.y + r.h + 1.5); if (!q || !q.fn) return; this.neer = q.id; this.nt = 0.13; if (!q.stil) this.D.g.klik('tik'); q.fn(); }
  toets(e) { if (this.scherm === 'naam') { if (e.key === 'Enter') this.klaar(); else this.letter(e.key === 'Backspace' ? 'wis' : e.key.toUpperCase()); } else if (e.key === 'Enter' && this.scherm === 'begin' && !e.repeat) this.start(); }
  letter(k) { if (k === 'blad') { this.blad = this.blad ? 0 : 1; this.D.g.klik('tik'); this.neer = 'tblad'; this.nt = 0.12; return; } const n = toets(this.tekst, k); if (n !== this.tekst) { this.tekst = n; this.D.g.klik('tik'); } this.neer = `t${k}`; this.nt = 0.12; }
  typ(i) { this.i = i; const q = this.sp[i]; this.tekst = q && !q.wie ? q.n : ''; this.blad = 0; this.scherm = 'naam'; }
  klaar() { const n = this.tekst.trim(); if (!n) return; this.D.g.klik('tik'); this.sp[this.i] = { n }; if (this.i === 0) this.s.flipnaam = n; this.scherm = 'begin'; this.bewaar(); }
  zet(i, q) { this.sp[i] = q; this.scherm = 'begin'; this.bewaar(); }

  // knoppen worden elk beeldje opnieuw neergezet; tik() kijkt in dezelfde lijst
  knop(x, id, q) { const r = { id, ...q }; this.k.push(r); if (!q.vrij) knop(x, { ...r, in: this.neer === id }); return r; }
  teken(x, dt) {
    if ((this.nt = (this.nt || 0) - dt) <= 0) this.neer = null; this.k = []; x.fillStyle = 'rgba(8,2,10,0.5)'; x.fillRect(5, 9, B, H); x.drawImage(this.lei ||= this.D.maakLei(B, H), 0, 4); this[`t_${this.scherm}`](x);
  }
  t_begin(x) {
    const o = this.opt, D = this.D; T(x, 'Wie gooien er?', 122, 30, 22, '#ffe058', 'center', null); T(x, 'De partij', 362, 30, 22, '#ffe058', 'center', null); x.fillStyle = 'rgba(232,240,232,0.3)'; x.fillRect(243, 18, 1, 200);
    const eerste = this.sp.findIndex((q) => !q); this.sp.forEach((q, i) => {
      const y = 40 + i * 45; if (!q && i !== eerste) { x.fillStyle = 'rgba(8,14,16,0.3)'; x.fillRect(14, y, 220, 41); return; } const vast = D.gast && i === 1;
      if (!q) { this.knop(x, `s${i}`, { s: i ? '+ Nog iemand erbij' : 'Kies', x: 14, y, w: 220, h: 41, kl: 'leeg', fn: () => { this.i = i; this.scherm = 'wie'; } }); return; }
      this.knop(x, `s${i}`, { x: 14, y, w: 220, h: 41, kl: 'uit', fn: () => { if (vast) return; if (!i) this.typ(0); else { this.i = i; this.scherm = 'wie'; } }, stil: vast }); D.lijst(x, 17, y + 3, 30, 34, q.wie || (i ? null : 'hans'), q.n, KL[i]); T(x, this.naam(q), 55, y + (q.wie ? 18 : 18), 22, '#ffffff', 'left'); const d = q.wie && DORP.findIndex((r) => r.id === q.wie);
      if (q.wie) this.niveau(x, 56, y + 25, d, KL[i]); else T(x, i ? 'Speler' : 'Tik om je naam te veranderen', 55, y + 33, 15, '#a8c0c8', 'left', null);
    });
    const rij = (y, l, id, opties, nu, zet) => { T(x, l, 254, y + 17, 15, '#d8e8e0', 'left', null); const n = opties.length, w = (150 - (n - 1) * 2) / n; opties.forEach(([v, s], i) => this.knop(x, `${id}${i}`, { s, x: Math.round(322 + i * (w + 2)), y, w: Math.round(w), h: 27, kl: v === nu ? 'aan' : 'uit', fn: () => { zet(v, i); this.bewaar(); } })); };
    rij(40, 'Spel', 'a', [[301, '301'], [501, '501']], o.start, (v) => { o.start = v; }); rij(73, 'Uitgooien', 'b', [['dubbel', 'Op dubbel'], ['alles', 'Alles telt']], o.uit, (v) => { o.uit = v; });
    rij(106, 'Winnen', 'c', [['best', 'Best of'], ['eerst', 'Eerste met']], o.tel, (v) => { if (v === o.tel) return; for (const k of ['sets', 'legs']) o[k] = AANTAL[v][Math.max(0, AANTAL[o.tel].indexOf(o[k]))]; o.tel = v; });
    for (const [k, y, l] of [['sets', 139, 'Sets'], ['legs', 172, 'Legs']]) rij(y, l, k, AANTAL[o.tel].map((n) => [n, `${n}`]), o[k], (v) => { o[k] = v; });
    const s = nodig(o, 'sets'), l = nodig(o, 'legs'), w = (n, e) => `${n} ${n === 1 ? e : `${e}s`}`; T(x, s === 1 ? `Wie het eerst ${w(l, 'leg')} pakt, wint` : `Een set is ${w(l, 'leg')}. Wie ${w(s, 'set')} pakt, wint`, 362, 215, 15, '#a8c0c8', 'center', null);
    const oud = !D.gast && this.s.dartpartij; if (oud) this.knop(x, 'verder', { s: 'Verder met vorige', x: 14, y: 234, w: 126, h: 38, fn: () => D.begin(null, null, JSON.parse(JSON.stringify(oud))) }); this.knop(x, 'start', { s: this.sp.filter(Boolean).length > 1 ? 'Gooien!' : 'Alleen oefenen', x: oud ? 146 : 14, y: 234, w: oud ? 326 : 458, h: 38, kl: 'groen', m: 30, fn: () => this.start() });
  }
  niveau(x, a, b, d, kl) { for (let i = 0; i < 10; i++) { x.fillStyle = i <= d ? kl : '#1c282e'; x.fillRect(a + i * 8, b + 2, 6, 7); if (i <= d) { x.fillStyle = 'rgba(255,255,255,0.5)'; x.fillRect(a + i * 8, b + 2, 6, 1); } } }
  t_wie(x) {
    const D = this.D, w = this.s.dartwinst || {}; T(x, 'De dartcomputer kent de worp van het hele dorp', 242, 29, 22, '#ffe058', 'center', null);
    DORP.forEach((d, i) => { const a = 16 + (i % 5) * 91, y = 38 + Math.floor(i / 5) * 98, al = this.sp.some((q, j) => q && q.wie === d.id && j !== this.i); this.knop(x, `w${d.id}`, { x: a, y, w: 88, h: 95, kl: 'uit', stil: al, fn: () => { if (!al) this.zet(this.i, { wie: d.id }); } }); x.globalAlpha = al ? 0.35 : 1; D.lijst(x, a + 18, y + 4, 52, 58, d.id, d.n, KL[this.i]); T(x, d.n, a + 44, y + 75, 15, '#ffffff'); this.niveau(x, a + 5, y + 80, -1, '#000'); this.niveau(x, a + 5, y + 80, i, i < 3 ? '#58e080' : i < 7 ? '#ffd040' : '#ff5868'); x.globalAlpha = 1; if (w[d.id]) T(x, `${w[d.id]}x`, a + 80, y + 15, 15, '#ffe058'); });
    this.knop(x, 'typ', { s: 'Een vriend: naam typen', x: 16, y: 238, w: 210, h: 34, kl: 'groen', m: 22, fn: () => this.typ(this.i) }); if (this.sp[this.i]) this.knop(x, 'weg', { s: 'Niemand', x: 232, y: 238, w: 118, h: 34, kl: 'rood', m: 22, fn: () => { this.sp.splice(this.i, 1); this.sp.push(null); this.scherm = 'begin'; this.bewaar(); } }); this.knop(x, 'terug', { s: 'Terug', x: 356, y: 238, w: 112, h: 34, m: 22, fn: () => { this.scherm = 'begin'; } });
  }
  t_naam(x) {
    T(x, this.i ? `Wie is speler ${this.i + 1}?` : 'Hoe heet jij?', 242, 38, 30, '#ffe058', 'center', null); x.fillStyle = '#0c1418'; x.fillRect(132, 48, 220, 36); x.fillStyle = KL[this.i]; x.fillRect(132, 83, 220, 2); T(x, this.tekst, 242, 75, 30, '#ffffff'); if (Math.floor(this.D.t * 2.5) % 2 && this.tekst.length < 9) { x.font = '30px "Jersey 15"'; x.fillStyle = KL[this.i]; x.fillRect(Math.round(242 + x.measureText(this.tekst).width / 2 + 3), 55, 3, 21); }
    for (const q of knoppen(this.blad)) { const letter = q.k.length === 1 || q.k === 'blad'; this.knop(x, `t${q.k}`, { s: q.t || q.k, x: 102 + (q.x - 8), y: q.y - 8, w: q.w, h: q.h, m: klein(q) ? 15 : 22, kl: q.k === 'wis' ? 'rood' : letter ? 'hout' : this.tekst.trim() ? 'groen' : 'uit', stil: true, fn: () => (q.k === 'speel' ? this.klaar() : this.letter(q.k)) , ...(q.k === 'speel' ? { s: 'Klaar' } : {}) }); }
    this.knop(x, 'terug', { s: 'Terug', x: 102, y: 238, w: 277, h: 28, fn: () => { this.scherm = 'begin'; } });
  }
}
