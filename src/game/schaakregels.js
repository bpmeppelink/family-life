// De regels van het schaken: zetten maken en terugnemen, schaak, mat, pat, rokade, en passant, promotie en remise.
// Het bord is een rij van 128 vakjes: vak = rij * 16 + lijn, rij 0 is de achtste rij (bovenaan). Een vak buiten het bord herken je aan vak & 0x88.
// Stukken: 1 pion, 2 paard, 3 loper, 4 toren, 5 dame, 6 koning; zwart is 8 hoger. Een zet is een getal: van | naar << 7 | promotie << 14 | soort << 17.
export const WIT = 0, ZWART = 1, PION = 1, PAARD = 2, LOPER = 3, TOREN = 4, DAME = 5, KONING = 6;
export const DUBBEL = 1, ENPAS = 2, KORT = 3, LANG = 4; // soort zet
export const van = (z) => z & 127, naar = (z) => (z >> 7) & 127, promo = (z) => (z >> 14) & 7, soort = (z) => z >> 17;
export const kleur = (p) => p >> 3, type = (p) => p & 7;
export const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const zet = (a, b, p = 0, s = 0) => a | (b << 7) | (p << 14) | (s << 17);
export const SPRONG = [-33, -31, -18, -14, 14, 18, 31, 33], RECHT = [-16, -1, 1, 16], SCHUIN = [-17, -15, 15, 17], ROND = [...RECHT, ...SCHUIN];
const LETTER = ' pnbrqk', A1 = 112, E1 = 116, H1 = 119, A8 = 0, E8 = 4, H8 = 7;
const RECHTEN = new Uint8Array(128).fill(15); RECHTEN[E1] = 12; RECHTEN[H1] = 14; RECHTEN[A1] = 13; RECHTEN[E8] = 3; RECHTEN[H8] = 11; RECHTEN[A8] = 7; // welke rokades blijven over als dit vak verandert
// willekeurige getallen om een stand te herkennen (twee keer 32 bits)
let z0 = 20271; const rnd = () => { z0 ^= z0 << 13; z0 ^= z0 >>> 17; z0 ^= z0 << 5; return z0 | 0; };
export const ZA = Int32Array.from({ length: 16 * 128 }, rnd), ZB = Int32Array.from({ length: 16 * 128 }, rnd); const RA = Int32Array.from({ length: 16 }, rnd), RB = Int32Array.from({ length: 16 }, rnd), EA = Int32Array.from({ length: 128 }, rnd), EB = Int32Array.from({ length: 128 }, rnd), KA = rnd(), KB = rnd();

export class Bord {
  constructor(fen = START) { this.b = new Uint8Array(128); this.koning = [E1, E8]; this.oud = []; this.lees(fen); }
  lees(fen) {
    const [p, k, r, e, h] = fen.split(' '); this.b.fill(0); let v = 0;
    for (const c of p) { if (c === '/') v = (v & 112) + 16; else if (c >= '1' && c <= '8') v += +c; else { const t = LETTER.indexOf(c.toLowerCase()), q = t | (c === c.toLowerCase() ? 8 : 0); this.b[v] = q; if (t === KONING) this.koning[q >> 3] = v; v++; } }
    this.aan = k === 'b' ? 1 : 0; this.rok = [...'KQkq'].reduce((n, c, i) => n | (r.includes(c) ? 1 << i : 0), 0); this.ep = e && e !== '-' ? (8 - +e[1]) * 16 + e.charCodeAt(0) - 97 : -1; this.half = +h || 0; this.oud.length = 0;
    this.ha = 0; this.hb = 0; for (let i = 0; i < 128; i++) if (!(i & 0x88) && this.b[i]) { this.ha ^= ZA[this.b[i] * 128 + i]; this.hb ^= ZB[this.b[i] * 128 + i]; } if (this.aan) { this.ha ^= KA; this.hb ^= KB; } this.ha ^= RA[this.rok]; this.hb ^= RB[this.rok]; if (this.ep >= 0) { this.ha ^= EA[this.ep]; this.hb ^= EB[this.ep]; }
  }
  // wordt dit vak aangevallen door deze kleur?
  aangevallen(v, k) {
    const b = this.b, c = k << 3, p = k ? -16 : 16; let n;
    for (const d of [p - 1, p + 1]) { n = v + d; if (!(n & 0x88) && b[n] === (c | PION)) return true; }
    for (let i = 0; i < 8; i++) { n = v + SPRONG[i]; if (!(n & 0x88) && b[n] === (c | PAARD)) return true; n = v + ROND[i]; if (!(n & 0x88) && b[n] === (c | KONING)) return true; }
    for (let i = 0; i < 8; i++) { const d = ROND[i], t = c | (i < 4 ? TOREN : LOPER); n = v + d; while (!(n & 0x88)) { const q = b[n]; if (q) { if (q === t || q === (c | DAME)) return true; break; } n += d; } }
    return false;
  }
  get schaak() { return this.aangevallen(this.koning[this.aan], this.aan ^ 1); }
  // alle zetten zonder te kijken of de eigen koning daarna schaak staat; slaan = alleen slaan en promoveren
  ruw(slaan = false, l = []) {
    const b = this.b, k = this.aan, c = k << 3, vooruit = k ? 16 : -16, thuis = k ? 1 : 6, eind = k ? 7 : 0;
    const pion = (a, n, s = 0) => { if (n >> 4 === eind) for (let p = DAME; p >= (slaan ? DAME : PAARD); p--) l.push(zet(a, n, p)); else l.push(zet(a, n, 0, s)); };
    for (let v = 0; v < 120; v++) {
      if (v & 0x88) { v += 7; continue; } const q = b[v]; if (!q || q >> 3 !== k) continue; const t = q & 7;
      if (t === PION) {
        let n = v + vooruit; if (!b[n] && (!slaan || n >> 4 === eind)) { pion(v, n); if (!slaan && v >> 4 === thuis && !b[n + vooruit]) l.push(zet(v, n + vooruit, 0, DUBBEL)); }
        for (let d = -1; d < 2; d += 2) { n = v + vooruit + d; if (n & 0x88) continue; if (b[n] ? b[n] >> 3 !== k : false) pion(v, n); else if (n === this.ep) l.push(zet(v, n, 0, ENPAS)); } continue;
      }
      const D = t === PAARD ? SPRONG : t === LOPER ? SCHUIN : t === TOREN ? RECHT : ROND, stap = t === PAARD || t === KONING;
      for (let i = 0; i < D.length; i++) { let n = v + D[i]; while (!(n & 0x88)) { const r = b[n]; if (r) { if (r >> 3 !== k) l.push(zet(v, n)); break; } if (!slaan) l.push(zet(v, n)); if (stap) break; n += D[i]; } }
      if (t === KONING && !slaan && this.rok & (3 << (k * 2))) {
        const e = k ? E8 : E1, r = this.rok >> (k * 2); if (v !== e || this.aangevallen(e, k ^ 1)) continue;
        if (r & 1 && !b[e + 1] && !b[e + 2] && b[e + 3] === (c | TOREN) && !this.aangevallen(e + 1, k ^ 1)) l.push(zet(e, e + 2, 0, KORT));
        if (r & 2 && !b[e - 1] && !b[e - 2] && !b[e - 3] && b[e - 4] === (c | TOREN) && !this.aangevallen(e - 1, k ^ 1)) l.push(zet(e, e - 2, 0, LANG));
      }
    }
    return l;
  }
  leg(v, p) { const q = this.b[v]; if (q) { this.ha ^= ZA[q * 128 + v]; this.hb ^= ZB[q * 128 + v]; } this.b[v] = p; if (p) { this.ha ^= ZA[p * 128 + v]; this.hb ^= ZB[p * 128 + v]; } }
  // doet een zet; geeft false en neemt hem terug als de eigen koning dan geslagen kan worden
  doe(z) {
    const a = z & 127, n = (z >> 7) & 127, p = (z >> 14) & 7, s = z >> 17, k = this.aan, q = this.b[a], weg = s === ENPAS ? n + (k ? -16 : 16) : n, g = this.b[weg];
    this.oud.push(z, g, this.rok, this.ep, this.half, this.ha, this.hb); if (this.ep >= 0) { this.ha ^= EA[this.ep]; this.hb ^= EB[this.ep]; } this.ha ^= RA[this.rok]; this.hb ^= RB[this.rok];
    if (s === ENPAS) this.leg(weg, 0); this.leg(a, 0); this.leg(n, p ? p | (k << 3) : q); if ((q & 7) === KONING) this.koning[k] = n;
    if (s === KORT) { this.leg(n - 1, this.b[n + 1]); this.leg(n + 1, 0); } else if (s === LANG) { this.leg(n + 1, this.b[n - 2]); this.leg(n - 2, 0); }
    this.rok &= RECHTEN[a] & RECHTEN[n]; this.ep = s === DUBBEL ? (a + n) >> 1 : -1; this.half = g || (q & 7) === PION ? 0 : this.half + 1; this.aan = k ^ 1; this.ha ^= KA ^ RA[this.rok]; this.hb ^= KB ^ RB[this.rok]; if (this.ep >= 0) { this.ha ^= EA[this.ep]; this.hb ^= EB[this.ep]; }
    if (this.aangevallen(this.koning[k], k ^ 1)) { this.terug(); return false; } return true;
  }
  terug() {
    const o = this.oud, hb = o.pop(), ha = o.pop(), half = o.pop(), ep = o.pop(), rok = o.pop(), g = o.pop(), z = o.pop(), a = z & 127, n = (z >> 7) & 127, p = (z >> 14) & 7, s = z >> 17, k = this.aan ^= 1, b = this.b, q = p ? PION | (k << 3) : b[n];
    b[a] = q; b[n] = 0; if (s === ENPAS) b[n + (k ? -16 : 16)] = g; else b[n] = g; if (s === KORT) { b[n + 1] = b[n - 1]; b[n - 1] = 0; } else if (s === LANG) { b[n - 2] = b[n + 1]; b[n + 1] = 0; }
    if ((q & 7) === KONING) this.koning[k] = a; this.rok = rok; this.ep = ep; this.half = half; this.ha = ha; this.hb = hb;
  }
  // een beurt overslaan, alleen voor het denken
  pas() { this.oud.push(this.ep, this.ha, this.hb); if (this.ep >= 0) { this.ha ^= EA[this.ep]; this.hb ^= EB[this.ep]; } this.ep = -1; this.aan ^= 1; this.ha ^= KA; this.hb ^= KB; }
  onpas() { this.hb = this.oud.pop(); this.ha = this.oud.pop(); this.ep = this.oud.pop(); this.aan ^= 1; }
  zetten(v = -1) { return this.ruw().filter((z) => (v < 0 || (z & 127) === v) && this.doe(z) && (this.terug(), true)); }
  // met deze stukken kan niemand meer mat zetten
  get tekaal() { let l = [0, 0], n = 0; for (let v = 0; v < 120; v++) { if (v & 0x88) { v += 7; continue; } const t = this.b[v] & 7; if (!t || t === KONING) continue; if (t === PAARD) n++; else if (t === LOPER) l[((v >> 4) + v) & 1]++; else return false; } return n + l[0] + l[1] <= 1 || (!n && !(l[0] && l[1])); }
}

// Een partij: het bord met de hele geschiedenis, en wanneer het klaar is
export class Partij {
  constructor(zetten = []) { this.bord = new Bord(); this.zetten = []; this.gezien = {}; this.tel(1); for (const z of zetten) this.doe(z); }
  sleutel() { const b = this.bord; let ep = -1; if (b.ep >= 0 && b.zetten().some((z) => soort(z) === ENPAS)) ep = b.ep; return `${Array.from(b.b).map((q, i) => (i & 0x88 ? '' : q.toString(16))).join('')}${b.aan}${b.rok}${ep}`; }
  tel(n) { const k = this.sleutel(); this.gezien[k] = (this.gezien[k] || 0) + n; return this.gezien[k]; }
  doe(z) { if (!this.bord.doe(z)) return false; this.zetten.push(z); this.herhaald = this.tel(1); return true; }
  terug() { if (!this.zetten.length) return 0; this.tel(-1); this.bord.terug(); this.herhaald = this.gezien[this.sleutel()]; return this.zetten.pop(); }
  // '' = nog bezig; anders mat, pat, kaal, herhaling of vijftig
  get einde() { const b = this.bord; if (!b.zetten().length) return b.schaak ? 'mat' : 'pat'; return b.tekaal ? 'kaal' : this.herhaald >= 3 ? 'herhaling' : b.half >= 100 ? 'vijftig' : ''; }
}
