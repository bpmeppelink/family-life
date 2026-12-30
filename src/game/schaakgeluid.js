// Geluid van het schaakbord: houten stukken met vilt eronder op een zwaar houten bord. Geen melodietjes of piepjes; alles klinkt als hout.
// Elk geluid is een klap (een korte duw plus wat ruis) die een paar houten trillingen aanslaat. Die sterven snel uit, de hoge het eerst.
const BORD = [[152, 0.6, 0.07], [243, 0.7, 0.055], [402, 0.85, 0.045], [640, 0.8, 0.034], [1010, 0.6, 0.024], [1580, 0.36, 0.015], [2350, 0.16, 0.009]]; // [toon, sterkte, seconden]; genoeg midden, want een telefoon laat geen laag horen
const STUK = [[720, 1, 0.03], [1310, 0.62, 0.02], [2140, 0.34, 0.013], [3370, 0.15, 0.008]];
const BAK = [[205, 1, 0.05], [338, 0.7, 0.04], [512, 0.5, 0.03], [870, 0.3, 0.02]], KNOK = [[262, 0.8, 0.07], [430, 1, 0.055], [690, 0.7, 0.038], [1130, 0.4, 0.022]];
const SOORTEN = { // naam: [trillingen, hoe hoog, hoe hard het contact is (Hz), hoeveel ruis, lengte]
  bord: [BORD, 1, 2600, 0.3], bordzwart: [BORD, 0.88, 1900, 0.26], vilt: [BORD, 1.15, 700, 0.14], tik: [STUK, 1, 4200, 0.3], tikzwart: [STUK, 0.8, 2900, 0.3], bak: [BAK, 1, 1700, 0.32], knok: [KNOK, 1, 1500, 0.2],
};
export function klap([tonen, hoog, contact, ruis], sr, zaad) { // maakt één klap als rij getallen, piek 1
  let z = zaad * 7919 + 13; const toeval = () => { z = (Math.imul(z, 1664525) + 1013904223) >>> 0; return z / 4294967296; }; for (let i = 0; i < 5; i++) toeval();
  const n = Math.round(sr * 0.42), o = new Float32Array(n), stem = hoog * (1 + (toeval() - 0.5) * 0.05), k = 1 - Math.exp(-2 * Math.PI * contact / sr); // elke klap net iets anders
  for (const [f, a, d] of tonen) { const F = f * stem * (1 + (toeval() - 0.5) * 0.03), A = a * (0.75 + toeval() * 0.5) / (1 + (F / contact) ** 2 * 0.5), w = 2 * Math.PI * F / sr; for (let i = 0; i < n; i++) { const t = i / sr; o[i] += A * Math.sin(w * i) * Math.exp(-t / d) * Math.min(1, t * 4 * F); } }
  let l1 = 0, l2 = 0; for (let i = 0; i < n; i++) { l1 += k * (toeval() * 2 - 1 - l1); l2 += k * (l1 - l2); o[i] += l2 * ruis * 5 * Math.exp(-i / sr / 0.006); } // het contact zelf
  let p = 0; for (const v of o) p = Math.max(p, Math.abs(v)); for (let i = 0; i < n; i++) o[i] = o[i] / p * Math.min(1, (n - i) / (sr * 0.05)); return o;
}
export class SchaakGeluid {
  constructor(ctx, uit) {
    const c = this.c = ctx; this.hoofd = c.createGain(); this.hoofd.gain.value = 0.9; this.eind = c.createDynamicsCompressor(); this.eind.threshold.value = -10; this.eind.ratio.value = 3; this.eind.attack.value = 0.004; this.eind.release.value = 0.15; this.hoofd.connect(this.eind).connect(uit); this.laatst = {}; this.n = 0;
    this.B = {}; for (const [k, s] of Object.entries(SOORTEN)) this.B[k] = [1, 2, 3, 4].map((i) => { const d = klap(s, c.sampleRate, i + k.length * 10), b = c.createBuffer(1, d.length, c.sampleRate); b.getChannelData(0).set(d); return b; });
    // een klein, warm vertrek: korte galm zonder hoog
    const g = c.createBuffer(2, Math.round(c.sampleRate * 0.45), c.sampleRate); let z = 11; for (let k = 0; k < 2; k++) { const q = g.getChannelData(k); let l = 0; for (let i = 0; i < q.length; i++) { z = (Math.imul(z, 1664525) + 1013904223) >>> 0; l += 0.22 * (z / 2147483648 - 1 - l); q[i] = l * Math.exp(-i / c.sampleRate / 0.085) * Math.min(1, i / 300); } }
    const kamer = c.createConvolver(), nat = c.createGain(); kamer.buffer = g; nat.gain.value = 0.3; this.hoofd.connect(kamer).connect(nat).connect(this.eind);
  }
  stop() { setTimeout(() => this.eind.disconnect(), 900); }
  sla(k, t, vol = 0.5, hoog = 1) { const l = this.B[k], b = this.c.createBufferSource(), g = this.c.createGain(); b.buffer = l[this.n++ % l.length]; b.playbackRate.value = hoog; g.gain.value = vol; b.connect(g).connect(this.hoofd); b.start(t); }
  neer(t, zwart, vol = 0.6) { this.sla(zwart ? 'tikzwart' : 'tik', t, vol * 0.24); this.sla(zwart ? 'bordzwart' : 'bord', t + 0.011, vol); } // eerst raakt de rand van de voet het bord, dan staat hij
  schuif(t, len, vol) { const c = this.c, b = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), n = this.stof ||= (() => { const q = c.createBuffer(1, c.sampleRate, c.sampleRate), d = q.getChannelData(0); let z = 5; for (let i = 0; i < d.length; i++) { z = (Math.imul(z, 1664525) + 1013904223) >>> 0; d[i] = z / 2147483648 - 1; } return q; })(); b.buffer = n; f.type = 'bandpass'; f.frequency.value = 620; f.Q.value = 0.8; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + len * 0.4); g.gain.linearRampToValueAtTime(0.0001, t + len); b.connect(f).connect(g).connect(this.hoofd); b.start(t, (this.n++ * 0.137) % 0.7); b.stop(t + len + 0.02); } // vilt over hout
  staaf(t, n, vol = 0.2, len = 0.5) { const f = 440 * 2 ** ((n - 69) / 12); for (const [q, a, d] of [[1, 1, 1], [3.93, 0.2, 0.28], [9.2, 0.05, 0.1]]) { const o = this.c.createOscillator(), g = this.c.createGain(); o.frequency.value = f * q; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol * a, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0003, t + len * d); o.connect(g).connect(this.hoofd); o.start(t); o.stop(t + len * d + 0.02); } this.sla('vilt', t, vol * 0.3); } // een houten klankstaaf met een zachte stok, alleen aan het eind van de partij
  fx(k, d = {}, t = this.c.currentTime) {
    if (t - (this.laatst[k] ?? -9) < 0.03) return; this.laatst[k] = t; const zw = !!d.zwart;
    const D = {
      pak: () => { this.schuif(t, 0.07, 0.1); this.sla('tik', t, 0.05, 0.8); }, terug: () => this.sla('vilt', t, 0.32), mis: () => this.sla('vilt', t, 0.42, 0.75), tip: () => { this.sla('knok', t, 0.22, 1.3); this.sla('knok', t + 0.12, 0.26, 1.55); },
      zet: () => this.neer(t, zw), rokade: () => { this.neer(t, zw, 0.55); this.schuif(t + 0.06, 0.1, 0.08); this.neer(t + 0.17, zw, 0.62); }, opzet: () => [0, 0.11, 0.19, 0.33, 0.41, 0.56].forEach((q, i) => this.neer(t + q, i % 2, 0.26 + (i % 3) * 0.07)),
      slaan: () => { this.sla(zw ? 'tikzwart' : 'tik', t, 0.55); this.sla('tik', t + 0.028, 0.22, 0.9); this.neer(t + 0.085, !zw, 0.75); }, bak: () => { this.sla('bak', t, 0.34, zw ? 0.9 : 1); this.sla('tik', t + 0.055, 0.07); this.sla('bak', t + 0.09, 0.12, 1.1); }, // stuk tegen stuk, dan staat de winnaar; de ander gaat in het bakje
      schaak: () => { this.sla('knok', t + 0.15, 0.55); this.sla('knok', t + 0.29, 0.7, 1.06); }, mat: () => { this.sla('knok', t + 0.15, 0.6, 1.06); this.sla('knok', t + 0.29, 0.65); this.sla('knok', t + 0.47, 0.95, 0.72); }, // schaak = twee klopjes op tafel, mat = drie, de laatste laag
      omval: () => { this.sla('tik', t, 0.3, 0.8); this.sla('bord', t + 0.008, 0.95, 0.85); let q = 0.15; for (let i = 0; i < 7; i++) { this.sla('bordzwart', t + q, 0.36 * 0.72 ** i, 1.05 + i * 0.03); q += 0.13 * 0.8 ** i; } this.schuif(t + 0.1, 0.5, 0.07); }, // de koning valt en rolt uit
      kroon: () => { this.neer(t, zw, 0.6); [67, 72].forEach((n, i) => this.staaf(t + 0.16 + i * 0.12, n, 0.16)); },
      winst: () => [60, 67, 72, 76, 79].forEach((n, i) => this.staaf(t + i * 0.13, n, 0.2, i === 4 ? 1.3 : 0.8)), remise: () => [67, 67].forEach((n, i) => this.staaf(t + i * 0.24, n, 0.2, 0.7)), verlies: () => [67, 64, 59].forEach((n, i) => this.staaf(t + i * 0.24, n, 0.22, i === 2 ? 1.2 : 0.6)),
    }[k]; if (D) D();
  }
}
