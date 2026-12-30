// Het puntenscherm van de flipperkast: 96 x 40 gekleurde bolletjes, met een eigen filmpje voor alles wat er gebeurt.
import { canvas } from './pix.js';
import P from './flipperdelen.js';

export const DW = 96, DH = 40;
const punten = (n) => Math.round(n).toLocaleString('nl-NL'), klem = (v) => Math.max(0, Math.min(1, v)), uit = (v) => 1 - (1 - klem(v)) ** 3;
export class Scherm {
  constructor(los) {
    this.los = los; this.c = canvas(DW, DH); this.x = this.c.getContext('2d', { willReadFrequently: true }); this.groot = canvas(DW * 2, DH * 2); this.g = this.groot.getContext('2d'); this.rij = []; this.nu = null; this.t = 0;
    this.masker();
  }
  masker() { const m = this.m = canvas(DW * 2, DH * 2), g = m.getContext('2d'); g.fillStyle = 'rgba(6,2,14,0.27)'; for (let i = 0; i < DW; i++) g.fillRect(i * 2 + 1, 0, 1, DH * 2); for (let j = 0; j < DH; j++) g.fillRect(0, j * 2 + 1, DW * 2, 1); }
  // rang: een belangrijker filmpje kapt een minder belangrijk filmpje af
  toon(naam, d = {}, duur = 2, rang = 1) { if (this.nu && this.nu.rang > rang && this.nu.duur - this.nu.t > 0.25) { if (rang > 1) this.rij.push({ naam, d, duur, rang, t: 0 }); return; } this.nu = { naam, d, duur, rang, t: 0 }; }
  deel(n, x, y, w = 0, h = 0, spiegel = false) { const [a, b, c, d] = P[n]; w ||= c; h ||= d; const g = this.x; if (spiegel) { g.save(); g.translate(Math.round(x) + w, Math.round(y)); g.scale(-1, 1); g.drawImage(this.los, a, b, c, d, 0, 0, w, h); g.restore(); } else g.drawImage(this.los, a, b, c, d, Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
  tekst(s, x, y, kl, maat = 15, rand = '#000', kant = 'center') { const g = this.x; g.font = `${maat}px "Jersey 15"`; g.textAlign = kant; x = Math.round(x); if (kant === 'center') { x -= Math.round(g.measureText(s).width / 2); g.textAlign = 'left'; } g.fillStyle = rand; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) g.fillText(s, x + a, y + b); g.fillStyle = kl; g.fillText(s, x, y); }
  past(s, y, kl, maat = 30) { const g = this.x; g.font = `${maat}px "Jersey 15"`; while (maat > 15 && g.measureText(s).width > DW - 2) { maat = maat > 22 ? 22 : 15; g.font = `${maat}px "Jersey 15"`; } this.tekst(s, 48, y, kl, maat); }
  lucht(t, snel = 6) { const g = this.x; g.fillStyle = '#1c1408'; g.fillRect(0, 0, DW, DH); for (let i = 0; i < 26; i++) { const v = 0.4 + (i % 4) * 0.4; g.fillStyle = ['#6c3410', '#a85818', '#f09030', '#ffe070'][i % 4]; g.fillRect(((i * 37 - t * snel * v) % DW + DW) % DW | 0, (i * 23) % DH, 1, 1); } }
  gras(y = 34) { const g = this.x; g.fillStyle = '#4c5428'; g.fillRect(0, y, DW, DH - y); g.fillStyle = '#8c9848'; for (let i = 0; i < DW; i += 3) g.fillRect(i, y - (i % 2), 1, 1); }
  straal(x, y, b, k = 0.5) { const g = this.x; for (let j = y; j < 36; j++) { const w = 4 + (j - y) * b; g.fillStyle = `rgba(110,255,220,${k * ((j + Math.floor(this.t * 20)) % 5 < 2 ? 1 : 0.7)})`; g.fillRect(Math.round(x - w), j, Math.round(w * 2), 1); } }
  teken(dt, S) {
    const g = this.x; this.t += dt; g.globalAlpha = 1; g.imageSmoothingEnabled = false; if (this.nu) { this.nu.t += dt; if (this.nu.t >= this.nu.duur) this.nu = this.rij.shift() || null; }
    const n = this.nu; if (n) { this[`s_${n.naam}`](n.t, n.d, S, n.duur); } else this.rust(S);
    const k = this.g; k.imageSmoothingEnabled = false; k.drawImage(this.c, 0, 0, DW * 2, DH * 2); k.globalCompositeOperation = 'source-over'; k.drawImage(this.m, 0, 0); return this.groot;
  }
  // ---- tussen de filmpjes door: de stand
  rust(S) {
    const t = this.t; this.lucht(t); const g = this.x;
    if (S.vers && S.T.inLanceer) { if (Math.floor(t / 2.4) % 2) { this.tekst('HOUD VAST', 48, 16, '#ffe058'); this.tekst('EN LAAT LOS', 48, 32, '#ffe898'); return; } }
    if (S.koorts > 0) { this.tekst(`SPERVUUR ${Math.ceil(S.koorts)}`, 48, 12, '#ffd838'); this.kogels(t, 32); this.past(punten(S.score), 27, '#ffffff', 15); return; }
    this.past(punten(S.score), 24, '#ffb838'); g.fillStyle = '#d87828'; g.fillRect(0, 28, DW, 1);
    const r = S.multi ? (S.super ? 'RAAK DE TANK!' : 'JACKPOT: HELLING') : S.open ? 'RAAK DE TANK' : S.combo > 0 ? `COMBO x${S.combo + 1} STAAT AAN` : S.T.om.some(Boolean) ? `NOG ${S.T.om.filter((q) => !q).length} VAN T-N-T` : 'RAAK T-N-T'; if (!S.open && !S.multi || Math.floor(t * 4) % 4) this.tekst(r, 48, 38, S.multi ? '#ff8040' : S.open ? '#68ff80' : '#ffe898');
  }
  kogels(t, y0 = 36) { const g = this.x; for (let i = 0; i < 9; i++) { const x = ((i * 23 + t * 190) % 130) - 16 | 0, y = y0 - (i * 7) % 22; g.fillStyle = '#ff9030'; g.fillRect(x - 9, y, 8, 1); g.fillStyle = '#fff0b0'; g.fillRect(x, y, 4, 2); } }
  knalbol(x, y, t, r = 16) { if (t <= 0 || t > 0.8) return; const g = this.x, k = uit(t / 0.35), v = 1 - klem((t - 0.3) / 0.5); for (const [q, kl] of [[1, '#6c2410'], [0.82, '#e85018'], [0.6, '#ffa830'], [0.36, '#fff0b0']]) for (let i = 0; i < 6; i++) { const a = i * 1.05 + r, d = r * 0.5 * k; g.fillStyle = kl; g.beginPath(); g.arc(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.8, Math.max(0.1, r * 0.55 * q * v * k), 0, 7); g.fill(); } }
  s_bal(t, d) { this.lucht(this.t, 30); this.gras(); this.deel('tank', 96 - uit(t / 1.2) * 150 + 20, 5, 52, 32, true); this.tekst(`BAL ${d.n}`, 48, 27, '#ffe058', 30); }
  s_gered(t, d) { // de tank ontploft, de commando meldt wie er vrij is
    this.lucht(t); this.gras(); if (t < 0.75) this.deel('tank', 22 + Math.sin(t * 60) * 1.5, 6, 52, 32); this.knalbol(40, 20, t - 0.15, 14); this.knalbol(56, 18, t - 0.35, 18); this.knalbol(46, 24, t - 0.6, 26);
    if (t > 1.15) { this.deel('held', 0, 2, 34, 38); this.tekst(d.naam.toUpperCase(), 66, 12, '#ffffff'); this.tekst('IS VRIJ!', 66, 24, '#68ff80'); if (t > 1.6) this.tekst(`+${punten(d.n)}`, 66, 37, Math.floor(t * 8) % 2 ? '#ffe058' : '#ffffff'); }
  }
  s_multi(t) { const f = Math.floor(t * 10) % 2; this.lucht(t, 60); for (let i = 0; i < 9; i++) { const y = ((i * 31 + t * (30 + (i % 3) * 12)) % 80) - 36; this.deel('para', (i * 29) % 92 - 6 + Math.sin(t * 3 + i) * 3, y, 24, 32); } if (t > 0.5) { this.tekst('LUCHT', 48, 18, f ? '#ffe058' : '#ffffff', 22, '#400c04'); this.tekst('AANVAL!', 48, 35, f ? '#ff8040' : '#ffe898', 22, '#400c04'); } }
  knal(t, kl) { const g = this.x; for (let i = 0; i < 40; i++) { const a = i * 2.4, r = (t * (30 + (i * 13) % 50)) % 62; g.fillStyle = kl[i % kl.length]; g.fillRect(48 + Math.cos(a) * r | 0, 20 + Math.sin(a) * r * 0.6 | 0, r > 30 ? 2 : 1, r > 30 ? 2 : 1); } }
  s_jackpot(t, d) { const f = Math.floor(t * 12) % 2; const g = this.x; g.fillStyle = t < 0.1 ? '#ffffff' : '#5c1408'; g.fillRect(0, 0, DW, DH); this.knal(t, ['#ffe058', '#ff8040', '#ffffff']); const z = t < 0.18 ? 30 : 22; this.tekst('JACKPOT', 48, 19, f ? '#ffe058' : '#ffffff', z, '#400420'); this.tekst(punten(d.n), 48, 36, '#ffe898', 22, '#400420'); }
  s_superjackpot(t, d) {
    const g = this.x, f = Math.floor(t * 14) % 2; this.lucht(t); if (t < 0.7) { this.deel('tank', 22 + (Math.random() - 0.5) * 6, 5 + (Math.random() - 0.5) * 4, 52, 32); for (let i = 0; i < 5; i++) { g.fillStyle = ['#ffe058', '#ff7030', '#ffffff'][i % 3]; g.fillRect(24 + Math.random() * 48, 6 + Math.random() * 26, 4, 4); } return; }
    const u = t - 0.7; g.fillStyle = u < 0.12 ? '#ffffff' : '#601010'; g.fillRect(0, 0, DW, DH); for (let r = 0; r < 4; r++) { g.strokeStyle = ['#ff7030', '#ffb838', '#ffe898', '#ffffff'][r]; g.lineWidth = 3; g.beginPath(); g.arc(48, 20, Math.max(1, (u * 70 - r * 9) % 70), 0, 7); g.stroke(); } this.knal(u, ['#ffe058', '#ff8040', '#ffffff', '#ffe898']); this.tekst('SUPER', 48, 14, f ? '#ffffff' : '#ffe058', 15, '#400420'); this.tekst('JACKPOT', 48, 28, f ? '#ffe058' : '#ff8040', 22, '#400420'); this.tekst(punten(d.n), 48, 39, '#ffffff', 15, '#400420');
  }
  s_barend(t, d) { const g = this.x; g.fillStyle = '#28140c'; g.fillRect(0, 0, DW, DH); for (let i = 0; i < 60; i++) { g.fillStyle = i % 3 ? '#38401c' : '#6c7840'; g.fillRect((i * 41) % DW, (i * 17) % DH, 2, 1); } const y = 40 - uit((t - 0.35) * 2.5) * 38; if (t < 0.6) for (let i = 0; i < 14; i++) { g.fillStyle = '#b07840'; g.fillRect(18 + Math.cos(i * 1.9) * t * 40, 38 - Math.abs(Math.sin(i * 2.3)) * 30 * Math.sin(t * 5), 2, 2); } this.deel('held', 0, y, 35, 40); if (t > 0.6) { this.tekst('BUNKER', 65, 11, '#c8d468'); const w = d.wat.split(' '), m = Math.ceil(w.length / 2); this.tekst(w.slice(0, m).join(' '), 65, 22, '#ffffff'); this.tekst(t > 1.3 ? `+${punten(d.n)}` : w.slice(m).join(' '), 65, 35, t > 1.3 ? '#ffe058' : '#ffffff'); } }
  s_koorts(t) { const g = this.x; g.fillStyle = Math.floor(t * 5) % 2 ? '#7c2408' : '#501404'; g.fillRect(0, 0, DW, DH); this.kogels(t, 30); this.kogels(t * 1.3 + 5, 24); for (let i = 0; i < 3; i++) this.deel(Math.floor(t * 6 + i) % 2 ? 'vat' : 'vata', 12 + i * 28, 15, 15, 18); this.tekst('SPERVUUR!', 48, 13, '#ffffff', 15, '#401000'); if (t > 0.8) this.tekst('BUMPERS x5', 48, 37, '#ffe058', 15, '#401000'); }
  s_kabouters(t) { this.lucht(t); this.gras(); for (let i = 0; i < 5; i++) this.deel(i % 2 ? 'sold' : 'solda', 3 + i * 19, 17 + klem(t - i * 0.22) * 26, 18, 21); this.tekst('VIJAND WEG!', 48, 12, '#ffffff'); if (t > 0.7) this.tekst('DEKKING KLAAR', 48, 26, '#68ff80'); }
  s_boe(t, d) { this.lucht(t, 20); this.knalbol(22, 20, t, 20); this.knalbol(30, 14, t - 0.2, 14); this.knalbol(18, 24, t - 0.45, 22); this.tekst('BAM!', 68, 20, '#ffe058', 22); this.tekst(`BONUS x${d.maal}`, 66, 35, '#ff8040'); }
  s_ramp(t, d) { this.lucht(t, 80); const x = -40 + uit(t / 0.5) * 38; this.kogels(t, 34); this.deel('held', x, 2, 34, 38); this.tekst(d.i ? 'UITKIJK' : 'LOOPGRAAF', 66, 17, '#ffffff'); this.tekst(punten(d.n), 66, 32, '#ffe058'); }
  s_combo(t, d) { const g = this.x, kl = ['#ffe898', '#68ff80', '#ffe058', '#ff9028', '#ff8040', '#ff4048'][Math.min(5, d.k - 1)]; g.fillStyle = '#1c1008'; g.fillRect(0, 0, DW, DH); for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#5c2408' : '#3c1806'; const y = ((i * 10 - t * 60) % 80 + 80) % 80 - 20; for (let q = 0; q < 48; q++) { g.fillRect(48 + q, y + q * 0.4 | 0, 1, 5); g.fillRect(47 - q, y + q * 0.4 | 0, 1, 5); } } this.tekst(`COMBO x${d.k}`, 48, 20, Math.floor(t * 12) % 2 ? '#ffffff' : kl, 22); this.tekst(punten(d.n), 48, 35, kl); }
  s_tekst(t, d) { this.lucht(t, 20); if (d.tank) { this.deel('tank', 54 + Math.sin(t * 50) * (t < 0.4 ? 2 : 0), 8, 42, 26, true); this.knalbol(72, 18, t, 9); this.tekst(d.a, 27, 17, '#ffffff'); this.tekst(d.b, 27, 31, Math.floor(t * 6) % 2 ? '#68ff80' : '#ffe058'); } else { this.past(d.a, 18, '#ffffff', 22); this.past(d.b, 34, Math.floor(t * 6) % 2 ? '#68ff80' : '#ffe058', 22); } }
  s_tilt(t) { const g = this.x; g.fillStyle = Math.floor(t * 2.5) % 2 ? '#a01020' : '#500810'; g.fillRect(0, 0, DW, DH); this.tekst('TILT', 48 + Math.sin(t * 50) * 2, 29, '#ffffff', 30); }
  s_kwijt(t, d) { this.lucht(t); this.deel('held', 0, 2, 34, 38); if (t < 1.1) { this.tekst(d.spreuk[0], 65, 16, '#ffffff'); this.tekst(d.spreuk[1], 65, 29, '#ffffff'); } else { const k = klem((t - 1.1) / 1.1); this.tekst('BONUS', 65, 12, '#ffe058'); this.tekst(d.maal > 1 ? `x${d.maal}` : '', 65, 23, '#ff8040'); this.tekst(punten(d.bonus * k), 65, 36, '#ffe898'); } }
  s_einde(t, d) { this.lucht(t); this.tekst(d.plek >= 0 && t % 5 > 2.5 ? `${d.naam}: PLEK ${d.plek + 1}` : d.record ? 'NIEUW RECORD!' : 'EINDSTAND', 48, 13, d.record && Math.floor(t * 6) % 2 ? '#ff8040' : '#ffe058'); this.past(punten(d.score), 35, '#ffffff'); }
}
