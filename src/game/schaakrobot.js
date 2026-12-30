// Het schaakverstand van de kroeggasten. Zoekt een paar zetten vooruit, telt stukken en kijkt of ze goed staan.
// Iedereen speelt volgens dezelfde logica: slaan wat gratis is, je stukken beschermen, mat zien. Zwakkere spelers kijken minder ver en schatten slordiger, maar doen nooit zomaar iets.
import { Bord, Partij, PION, PAARD, LOPER, TOREN, DAME, KONING } from './schaakregels.js';
export const WAARDE = [0, 100, 320, 332, 500, 940, 0]; const MAT = 30000;
// waar staat een stuk graag? eigen formules, gezien vanaf de eigen kant: r = 0 is je eigen achterste rij, f = lijn
const mid = (r, f) => 3.5 - Math.max(Math.abs(r - 3.5), Math.abs(f - 3.5)), dicht = (r, f) => 7 - Math.abs(r - 3.5) - Math.abs(f - 3.5); // 0 (rand) tot 3 of 6 (midden)
const PLEK = [ // [middenspel, eindspel]
  null,
  [(r, f) => (r < 1 || r > 6 ? 0 : [0, 0, 6, 14, 26, 44, 80][r] * (f > 1 && f < 6 ? 1 : 0.5) + (r === 3 && (f === 3 || f === 4) ? 16 : 0) - (r === 1 && (f === 3 || f === 4) ? 18 : 0) + (r === 1 && (f > 4 || f < 3) ? 6 : 0) - (r > 1 && r < 5 && f > 4 ? 8 : 0)), (r) => [0, 0, 6, 16, 34, 62, 104][r] || 0],
  [(r, f) => mid(r, f) * 13 - 24 + (r > 3 && r < 6 ? 6 : 0) - (r === 0 ? 10 : 0), (r, f) => mid(r, f) * 11 - 20],
  [(r, f) => dicht(r, f) * 3 - 8 - (r === 0 ? 12 : 0) + (r === 1 && (f === 1 || f === 6) ? 12 : 0), (r, f) => dicht(r, f) * 3 - 8],
  [(r, f) => (r === 6 ? 18 : 0) + (r === 0 && f > 2 && f < 6 ? 8 : 0) - (r === 0 && (f === 1 || f === 6) ? 6 : 0), (r) => (r === 6 ? 14 : 0)],
  [(r, f) => dicht(r, f) * 1.5 - (r > 1 && r < 5 ? 0 : 3) - (r > 3 ? 4 : 0), (r, f) => dicht(r, f) * 5 - 14],
  [(r, f) => (r === 0 ? [16, 30, 12, -8, 0, -8, 34, 18][f] : r === 1 ? [6, 4, -12, -24, -24, -12, 4, 6][f] : -28 - r * 8), (r, f) => dicht(r, f) * 9 - 26],
];
const MG = [], EG = []; for (let k = 0; k < 2; k++) for (let t = 1; t < 7; t++) { const p = t | (k << 3); MG[p] = new Int16Array(128); EG[p] = new Int16Array(128); for (let r = 0; r < 8; r++) for (let f = 0; f < 8; f++) { const e = k ? r : 7 - r; MG[p][r * 16 + f] = Math.round(PLEK[t][0](e, f)) + WAARDE[t]; EG[p][r * 16 + f] = Math.round(PLEK[t][1](e, f)) + WAARDE[t] + (t === PION ? 12 : 0); } }
const FASE = [0, 0, 1, 1, 2, 4, 0], VRIJ = [0, 4, 8, 18, 36, 64, 100, 0], pw = new Int8Array(16), pz = new Int8Array(16);
const RICHT = { [LOPER]: [-17, -15, 15, 17], [TOREN]: [-16, -1, 1, 16] };

// hoe staat het, in honderdsten van een pion, voor wie aan zet is
export function waardeer(B) {
  const b = B.b; let m = 0, e = 0, fase = 0, lw = 0, lz = 0, over = 0; pw.fill(-1); pz.fill(8); // pw = achterste witte pion per lijn (rij), pz = achterste zwarte
  for (let v = 0; v < 120; v++) { if (v & 0x88) { v += 7; continue; } if (b[v] === 1) { const f = (v & 7) + 1; if (v >> 4 > pw[f]) pw[f] = v >> 4; } else if (b[v] === 9) { const f = (v & 7) + 1; if (v >> 4 < pz[f]) pz[f] = v >> 4; } }
  for (let v = 0; v < 120; v++) {
    if (v & 0x88) { v += 7; continue; } const p = b[v]; if (!p) continue; const t = p & 7, w = p < 8, s = w ? 1 : -1, r = v >> 4, f = (v & 7) + 1; m += s * MG[p][v]; e += s * EG[p][v]; fase += FASE[t];
    if (t === PION) {
      if (w) { if (pw[f] > r) { m -= 9; e -= 16; } if (pw[f - 1] < 0 && pw[f + 1] < 0) { m -= 11; e -= 13; } if (pz[f] >= r && pz[f - 1] >= r && pz[f + 1] >= r) { m += VRIJ[7 - r] / 2; e += VRIJ[7 - r]; } }
      else { if (pz[f] < r) { m += 9; e += 16; } if (pz[f - 1] > 7 && pz[f + 1] > 7) { m += 11; e += 13; } if (pw[f] <= r && pw[f - 1] <= r && pw[f + 1] <= r) { m -= VRIJ[r] / 2; e -= VRIJ[r]; } }
    } else if (t === LOPER || t === TOREN) {
      if (t === LOPER) { if (w) lw++; else lz++; } else { const eigen = w ? pw[f] < 0 : pz[f] > 7, ander = w ? pz[f] > 7 : pw[f] < 0; if (eigen) { m += s * (ander ? 24 : 12); e += s * 8; } }
      let n = 0; for (const d of RICHT[t]) { let q = v + d; while (!(q & 0x88)) { n++; if (b[q]) break; q += d; } } m += s * n * (t === LOPER ? 4 : 2); e += s * n * (t === LOPER ? 4 : 4);
    } else if (t === KONING && fase >= 0) { const vr = w ? -16 : 16; let n = 0; for (let d = -1; d < 2; d++) { const q = v + vr + d; if (!(q & 0x88) && b[q] === (w ? 1 : 9)) n++; else if (!((q + vr) & 0x88) && b[q + vr] === (w ? 1 : 9)) n += 0.5; } m += s * n * 11; }
    if (t !== KONING) over += s * WAARDE[t];
  }
  if (lw > 1) { m += 28; e += 42; } if (lz > 1) { m -= 28; e -= 42; } fase = Math.min(24, fase); let u = (m * fase + e * (24 - fase)) / 24;
  if (fase < 9 && Math.abs(over) > 380) { const [a, c] = over > 0 ? [B.koning[1], B.koning[0]] : [B.koning[0], B.koning[1]], rand = 7 - dicht(a >> 4, a & 7), ver = Math.abs((a >> 4) - (c >> 4)) + Math.abs((a & 7) - (c & 7)); u += Math.sign(over) * (rand * 14 + (14 - ver) * 6); } // drijf de kale koning naar de kant
  return Math.round(B.aan ? -u : u) + 8;
}

const N = 1 << 17, tA = new Int32Array(N), tB = new Int32Array(N), tZ = new Int32Array(N), tW = new Int16Array(N), tD = new Int8Array(N), tV = new Uint8Array(N); // wat al uitgezocht is
export class Denker {
  constructor(B, gezien = null) { this.B = B; this.gezien = gezien; this.hist = new Int32Array(16 * 128); this.kil = new Int32Array(256); this.knopen = 0; this.pad = []; }
  sorteer(l, tt, p) {
    const b = this.B.b, w = l.map((z) => { if (z === tt) return 1e9; const n = (z >> 7) & 127, g = b[n] & 7, s = z >> 17, q = (z >> 14) & 7; if (g || s === 2) return 1e7 + (g || 1) * 100 - (b[z & 127] & 7) + (q ? 5000 : 0); if (q) return 9e6 + q; if (z === this.kil[p * 2]) return 8e6; if (z === this.kil[p * 2 + 1]) return 7e6; return this.hist[b[z & 127] * 128 + n]; });
    for (let i = 1; i < l.length; i++) { const z = l[i], a = w[i]; let j = i - 1; while (j >= 0 && w[j] < a) { l[j + 1] = l[j]; w[j + 1] = w[j]; j--; } l[j + 1] = z; w[j + 1] = a; } return l;
  }
  op() { if (!(++this.knopen & 1023) && performance.now() > this.stop) throw this; }
  rust(a, b, p) { // alleen nog slaan, tot het rustig is
    this.op(); const B = this.B, sch = p < 40 && B.schaak; let s = -MAT + p; if (!sch) { s = waardeer(B); if (s >= b) return s; if (s > a) a = s; } if (p > 60) return s; let gedaan = 0; const sta = s;
    for (const z of this.sorteer(B.ruw(!sch), 0, 0)) { if (!sch) { const g = B.b[(z >> 7) & 127] & 7; if (sta + WAARDE[g || 1] + 180 + ((z >> 14) & 7 ? 800 : 0) < a) continue; if (WAARDE[B.b[z & 127] & 7] > WAARDE[g] + 60 && g && B.aangevallen((z >> 7) & 127, B.aan ^ 1) && (B.b[z & 127] & 7) !== KONING && this.gedekt((z >> 7) & 127)) continue; } if (!B.doe(z)) continue; gedaan++; const w = -this.rust(-b, -a, p + 1); B.terug(); if (w > s) { s = w; if (w > a) { a = w; if (a >= b) break; } } }
    return s;
  }
  gedekt(v) { const B = this.B, k = B.aan ^ 1, q = B.b, c = k << 3, d = k ? -16 : 16; for (const e of [d - 1, d + 1]) { const n = v + e; if (!(n & 0x88) && q[n] === (c | PION)) return true; } return false; } // door een pion
  zoek(d, a, b, p, nul = true) {
    const B = this.B; if (p && (B.half >= 100 || this.herhaling() || B.tekaal)) return 0; const sch = B.schaak; if (sch) d++; if (d <= 0) return this.rust(a, b, p); this.op(); if (p > 60) return waardeer(B);
    const i = B.ha & (N - 1), raak = tA[i] === B.ha && tB[i] === B.hb, tt = raak ? tZ[i] : 0; if (raak && p && tD[i] >= d) { let w = tW[i]; if (w > MAT - 200) w -= p; else if (w < 200 - MAT) w += p; if (tV[i] === 1 || (tV[i] === 2 && w >= b) || (tV[i] === 3 && w <= a)) return w; }
    if (nul && p && !sch && d >= 3 && b < MAT - 200 && this.stukken() && waardeer(B) >= b) { this.pad.push(B.ha); B.pas(); const w = -this.zoek(d - 3, -b, 1 - b, p + 1, false); B.onpas(); this.pad.pop(); if (w >= b) return b; }
    let best = -MAT, bz = 0, n = 0; const a0 = a; this.pad.push(B.ha);
    for (const z of this.sorteer(B.ruw(), tt, p)) {
      const stil = !B.b[(z >> 7) & 127] && !((z >> 14) & 7); if (!B.doe(z)) continue; n++; let w;
      if (n === 1) w = -this.zoek(d - 1, -b, -a, p + 1); else { const r = d >= 3 && n > 3 && stil && !sch ? (n > 10 ? 2 : 1) : 0; w = -this.zoek(d - 1 - r, -a - 1, -a, p + 1); if (w > a && (r || w < b)) w = -this.zoek(d - 1, -b, -a, p + 1); }
      B.terug(); if (w > best) { best = w; bz = z; if (w > a) { a = w; if (a >= b) { if (stil) { if (this.kil[p * 2] !== z) { this.kil[p * 2 + 1] = this.kil[p * 2]; this.kil[p * 2] = z; } this.hist[B.b[z & 127] * 128 + ((z >> 7) & 127)] += d * d; } break; } } }
    }
    this.pad.pop(); if (!n) return sch ? p - MAT : 0; tA[i] = B.ha; tB[i] = B.hb; tZ[i] = bz; tD[i] = d; tV[i] = best >= b ? 2 : best > a0 ? 1 : 3; tW[i] = best > MAT - 200 ? best + p : best < 200 - MAT ? best - p : best; return best;
  }
  stukken() { const b = this.B.b, k = this.B.aan; for (let v = 0; v < 120; v++) { if (v & 0x88) { v += 7; continue; } const t = b[v] & 7; if (t > 1 && t < 6 && b[v] >> 3 === k) return true; } return false; }
  herhaling() { const h = this.B.ha; for (let i = this.pad.length - 2; i >= 0; i -= 2) if (this.pad[i] === h) return true; return this.gezien ? this.gezien.has(h) : false; }
  // de waarde van elke zet; met marge > 0 zijn alle zetten binnen die marge van de beste ook precies bekend (nodig om slordig te kunnen kiezen)
  wortel(diep, tijd, marge = 0) {
    const B = this.B; this.stop = performance.now() + tijd; let l = B.zetten().map((z) => ({ z, w: 0 })), klaar = 0; if (!l.length) return { l, diep: 0 };
    try { for (let d = 1; d <= diep; d++) { const nu = []; let a = -MAT; for (const q of l) { B.doe(q.z); this.pad.push(0); const grens = Math.max(-MAT, a - marge); let w = nu.length && !marge ? -this.zoek(d - 1, -grens - 1, -grens, 1) : -this.zoek(d - 1, -MAT, -grens, 1); if (nu.length && !marge && w > grens) w = -this.zoek(d - 1, -MAT, -grens, 1); this.pad.pop(); B.terug(); nu.push({ z: q.z, w }); if (w > a) a = w; } l = nu.map((q, i) => ({ ...q, i })).sort((x, y) => y.w - x.w || x.i - y.i); klaar = d; if (l[0].w > MAT - 200 && MAT - l[0].w <= d) break; if (l.length === 1 && d > 3) break; if (performance.now() > this.stop - tijd * 0.45) break; } } catch (e) { if (e !== this) throw e; } // tijd op: het bord staat dan halverwege, dus een Denker is maar voor een keer
    return { l, diep: klaar };
  }
}

const gauss = (r) => Math.sqrt(-2 * Math.log(1 - r() * 0.9999)) * Math.cos(6.2832 * r());
// kies een zet. P: diep = halve zetten vooruit, tijd = milliseconden, slord = hoe slordig hij schat, grens = zoveel mag hij hooguit weggeven, mist = kans dat hij iets over het hoofd ziet
export function kiesZet(zetten, P, r = Math.random) {
  const S = new Partij(zetten), gezien = new Set(), T = new Bord(); gezien.add(T.ha); for (const z of zetten) { T.doe(z); if (T.half === 0) gezien.clear(); gezien.add(T.ha); } gezien.delete(T.ha);
  const B = new Bord(fenVan(S.bord)), D = new Denker(B, gezien), vroeg = zetten.length < 10; let slord = Math.max(P.slord, vroeg ? 14 : 0), grens = Math.max(P.grens, vroeg ? 30 : 0); if (P.mist && r() < P.mist) { slord *= 2.2; grens *= 1.8; }
  const { l, diep } = D.wortel(P.diep, P.tijd, slord ? grens : 0); if (!l.length) return null; const top = l[0].w; if (!slord || top > MAT - 200) return { z: l[0].z, w: top, diep, knopen: D.knopen };
  let b = l[0], bw = -1e9; for (const q of l) { if (q.w <= top - grens || q.w < 200 - MAT) continue; const w = q.w + gauss(r) * slord; if (w > bw) { bw = w; b = q; } } return { z: b.z, w: b.w, diep, knopen: D.knopen };
}
export function fenVan(B) {
  let s = ''; for (let r = 0; r < 8; r++) { let n = 0; for (let f = 0; f < 8; f++) { const p = B.b[r * 16 + f]; if (!p) { n++; continue; } if (n) { s += n; n = 0; } const c = ' pnbrqk'[p & 7]; s += p < 8 ? c.toUpperCase() : c; } if (n) s += n; if (r < 7) s += '/'; }
  return `${s} ${B.aan ? 'b' : 'w'} ${[...'KQkq'].filter((_, i) => B.rok & (1 << i)).join('') || '-'} ${B.ep >= 0 ? String.fromCharCode(97 + (B.ep & 7)) + (8 - (B.ep >> 4)) : '-'} ${B.half} 1`;
}
