// Geluid van het schaakbord: houten voetjes, krakende drop, een belletje bij schaak. Allemaal opgewekt, met het gereedschap van de flipperkast.
import { FlipGeluid } from './flippergeluid.js';
export class SchaakGeluid extends FlipGeluid {
  constructor(ctx, uit) { super(ctx, uit, false, {}); this.n = 0; }
  tokje(t, f, v) { this.n++; const q = f * (1 + ((this.n * 37) % 9 - 4) * 0.008); this.toon(t, q * 1.3, q, 0.07, 'triangle', 0.5 * v, 0.0008); this.toon(t, q * 2.7, q * 2.6, 0.03, 'sine', 0.22 * v, 0.0006); this.toon(t, 170, 90, 0.09, 'triangle', 0.4 * v); this.blaas(t, 0.014, 2400, 0.5 * v, 1); } // houten voet op houten bord
  fx(k, d = {}, t = this.c.currentTime) {
    if (t - (this.laatst[k] ?? -9) < 0.03) return; this.laatst[k] = t; const zwart = d.zwart;
    const D = {
      pak: () => { this.toon(t, 380, 560, 0.05, 'triangle', 0.16); this.blaas(t, 0.03, 1800, 0.12, 1.5); }, terug: () => this.toon(t, 520, 340, 0.06, 'triangle', 0.14),
      zet: () => this.tokje(t, zwart ? 330 : 430, 0.75), mis: () => { this.toon(t, 190, 150, 0.09, 'triangle', 0.3); this.toon(t + 0.09, 170, 130, 0.1, 'triangle', 0.25); },
      slaan: () => { this.tokje(t, zwart ? 400 : 300, 1); this.tokje(t + 0.07, 520, 0.5); if (zwart) for (let i = 0; i < 6; i++) this.blaas(t + 0.03 + i * 0.028, 0.022, 1500 + ((i * 733) % 1900), 0.34 - i * 0.04, 1.4); else this.blaas(t + 0.02, 0.09, 900, 0.3, 1); }, // drop kraakt
      rokade: () => { this.tokje(t, 380, 0.8); this.tokje(t + 0.12, 300, 0.8); }, kroon: () => { this.loop(t, [72, 76, 79, 84], 0.07, 0.14, 0.05); [84, 88, 91].forEach((n, i) => this.bel(t + 0.3 + i * 0.06, n, 0.1, 1)); },
      schaak: () => { this.bel(t + 0.05, 81, 0.13, 0.7); this.bel(t + 0.2, 87, 0.13, 1); this.toon(t + 0.05, 98, 82, 0.4, 'triangle', 0.3); }, tip: () => { this.bel(t, 79, 0.09, 0.5); this.bel(t + 0.1, 84, 0.09, 0.8); }, vlieg: () => this.blaas(t, 0.22, 500, 0.12, 1.4, 'bandpass', 1900),
      omval: () => { this.tokje(t, 260, 1); [0.16, 0.27, 0.35, 0.41, 0.45, 0.48].forEach((q, i) => this.tokje(t + q, 330 + i * 24, 0.6 - i * 0.08)); },
      winst: () => { this.loop(t, [67, 71, 74, 79, 74, 79, 83, 86, 91], 0.09, 0.16, 0.06); [79, 83, 86, 91].forEach((n, i) => this.bel(t + 0.85 + i * 0.05, n, 0.1, 1.4)); }, remise: () => { this.bel(t, 74, 0.1, 0.8); this.bel(t + 0.2, 74, 0.1, 1); },
      verlies: () => [62, 61, 60, 58].forEach((n, i) => { const f = 440 * 2 ** ((n - 76) / 12); for (const q of [1, 1.007]) this.toon(t + i * 0.3, f * q, f * q * (i === 3 ? 0.88 : 0.985), i === 3 ? 0.9 : 0.28, 'sawtooth', 0.08, 0.03); }),
    }[k]; if (D) D();
  }
}
