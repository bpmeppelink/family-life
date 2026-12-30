// Geluid van de pooltafel: botsende ballen, banden, gaten, krijt en keu. Allemaal opgewekt, met het gereedschap van de flipperkast.
import { FlipGeluid } from './flippergeluid.js';
const STUKKEN = { blues: { url: new URL('../music/pool-1.m4a', import.meta.url).href, kop: 0.5, lus: 55.3846 }, acht: { url: new URL('../music/pool-2.m4a', import.meta.url).href, kop: 0.5, lus: 20.8696 } };

export class PoolGeluid extends FlipGeluid {
  constructor(ctx, uit, muziek = true) { super(ctx, uit, muziek, STUKKEN); this.mv.gain.value = 0.5; this.n = 0; }
  // rollen over laken: zacht en dof
  rollen(v, _, t = this.c.currentTime) { this.rol[0].v.gain.setTargetAtTime(Math.min(0.1, v / 4200), t, 0.05); this.rol[0].f.frequency.setTargetAtTime(120 + v * 0.45, t, 0.05); }
  tikbal(t, v) { // twee harde ballen: een heel korte, hoge tik met een beetje body
    const k = Math.min(1, (v / 700) ** 0.7), f = 2050 + ((this.n++ * 137) % 260) + k * 500; this.toon(t, f, f * 0.94, 0.028 + k * 0.02, 'sine', 0.34 * k + 0.02, 0.0006); this.toon(t, f * 2.31, f * 2.2, 0.014, 'sine', 0.2 * k, 0.0005); this.toon(t, 880, 620, 0.022, 'triangle', 0.16 * k, 0.0006); this.blaas(t, 0.008, 5200, 0.42 * k, 0.8, 'highpass');
  }
  fx(k, d = {}, t = this.c.currentTime) {
    if (k === 'klik') { if (d.v > 6 && t - (this.laatst.klik ?? -9) > 0.007) { this.laatst.klik = t; this.tikbal(t, d.v); } return; }
    if (t - (this.laatst[k] ?? -9) < 0.03) return; this.laatst[k] = t;
    const D = {
      band: () => { const v = Math.min(1, d.v / 600); if (v < 0.02) return; this.toon(t, 150, 72, 0.09, 'triangle', 0.5 * v); this.blaas(t, 0.05, 340, 0.6 * v, 0.9); },
      stoot: () => { const v = 0.35 + d.k * 0.65; this.toon(t, 1250, 760, 0.03, 'triangle', 0.42 * v, 0.0008); this.toon(t, 310, 170, 0.05, 'triangle', 0.35 * v); this.blaas(t, 0.016, 2600, 0.55 * v, 1); if (d.k > 0.75) this.toon(t, 110, 45, 0.16, 'triangle', 0.5); },
      gat: () => { const v = 0.45 + Math.min(0.55, d.v / 900); this.toon(t, 190, 64, 0.14, 'triangle', 0.65 * v); this.blaas(t, 0.07, 520, 0.8 * v, 0.8); this.blaas(t + 0.12, 0.75, 260, 0.34, 1.4, 'bandpass', 150); for (let i = 0; i < 5; i++) this.toon(t + 0.18 + i * 0.12, 210 - i * 12, 150, 0.03, 'triangle', 0.07); this.tikbal(t + 0.92, 150); },
      goed: () => this.loop(t + 0.12, [67, 71, 74, 79].map((n) => n + Math.min(7, (d.reeks || 1) - 1) * 1), 0.06, 0.12, 0.035), reeks: () => { this.loop(t + 0.1, [67, 70, 72, 74, 77, 79, 82], 0.055, 0.14, 0.045); this.bel(t + 0.5, 91, 0.1, 0.9); },
      mis: () => this.toon(t, 230, 150, 0.22, 'triangle', 0.1), fout: () => { this.toon(t, 196, 185, 0.2, 'sawtooth', 0.1); this.toon(t + 0.22, 165, 120, 0.42, 'sawtooth', 0.12); },
      krijt: () => { for (let i = 0; i < 3; i++) this.blaas(t + i * 0.13, 0.09, 3200 + i * 300, 0.13, 3, 'bandpass', 4300); }, trek: () => this.blaas(t, 0.02, 700 + d.k * 1600, 0.07, 4), leg: () => { this.toon(t, 420, 260, 0.05, 'triangle', 0.2); this.blaas(t, 0.03, 700, 0.25, 1); },
      groep: () => { this.bel(t + 0.1, 79, 0.1, 0.6); this.bel(t + 0.22, 84, 0.1, 0.9); }, hart: () => { this.toon(t, 62, 44, 0.16, 'sine', 0.6); this.toon(t + 0.2, 56, 40, 0.18, 'sine', 0.45); },
      winst: () => { this.loop(t, [67, 71, 74, 79, 74, 79, 83, 86, 91], 0.09, 0.16, 0.07); [79, 83, 86, 91].forEach((n, i) => this.bel(t + 0.85 + i * 0.05, n, 0.1, 1.4)); this.klap(t + 0.3, 2.4); }, verlies: () => [62, 61, 60, 58].forEach((n, i) => { const f = 440 * 2 ** ((n - 76) / 12); for (const q of [1, 1.007]) this.toon(t + i * 0.3, f * q, f * q * (i === 3 ? 0.88 : 0.985), i === 3 ? 0.9 : 0.28, 'sawtooth', 0.1, 0.03); }),
    }[k]; if (D) D();
  }
  klap(t, len) { let z = 5; for (let i = 0; i < len * 26; i++) { z = (Math.imul(z, 1664525) + 1013904223) >>> 0; const q = (z >>> 8) / 16777216, a = t + q * len; this.blaas(a, 0.028, 900 + ((z >>> 5) % 900), 0.2 * (1 - q * 0.7), 1.3); } } // applaus
}
