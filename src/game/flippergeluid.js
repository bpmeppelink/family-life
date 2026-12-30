// Geluid van de flipperkast, helemaal opgewekt: spoelen, bellen, koeien, kippen en het rollen van de bal. Elk geluid krijgt zijn eigen tijd mee.
export const MUZIEK = { nacht: { url: new URL('../music/flipper-1.m4a', import.meta.url).href, kop: 0.5, lus: 50.526 }, regen: { url: new URL('../music/flipper-2.m4a', import.meta.url).href, kop: 0.5, lus: 22.326 } };
const HZ = (n) => 440 * 2 ** ((n - 69) / 12);

export class FlipGeluid {
  constructor(ctx, uit, muziek = true, lijst = MUZIEK) { this.lijst = lijst;
    const c = this.c = ctx; this.muz = muziek; this.pers = c.createDynamicsCompressor(); this.pers.threshold.value = -16; this.pers.ratio.value = 5; this.pers.attack.value = 0.002; this.pers.release.value = 0.12; this.pers.connect(uit);
    this.hoofd = c.createGain(); this.hoofd.gain.value = 0.85; this.hoofd.connect(this.pers);
    const n = c.createBuffer(1, c.sampleRate, c.sampleRate), d = n.getChannelData(0); let z = 7; for (let i = 0; i < d.length; i++) { z = (Math.imul(z, 1664525) + 1013904223) >>> 0; d[i] = z / 2147483648 - 1; } this.ruis = n;
    const g = c.createBuffer(2, c.sampleRate * 0.5, c.sampleRate); for (let k = 0; k < 2; k++) { const q = g.getChannelData(k); for (let i = 0; i < q.length; i++) { z = (Math.imul(z, 1664525) + 1013904223) >>> 0; q[i] = (z / 2147483648 - 1) * Math.exp(-i / c.sampleRate / 0.09); } } // de houten kast galmt een beetje na
    const kast = c.createConvolver(), nat = c.createGain(); kast.buffer = g; nat.gain.value = 0.16; this.hoofd.connect(kast).connect(nat).connect(this.pers);
    // de rollende bal: hout en metaal, elk met een eigen volume
    this.rol = ['lowpass', 'bandpass'].map((type, i) => { const b = c.createBufferSource(), f = c.createBiquadFilter(), v = c.createGain(); b.buffer = n; b.loop = true; b.playbackRate.value = i ? 0.8 : 0.35; f.type = type; f.frequency.value = i ? 2600 : 420; f.Q.value = i ? 5 : 0.8; v.gain.value = 0; b.connect(f).connect(v).connect(this.hoofd); b.start(); return { b, f, v }; });
    this.mv = c.createGain(); this.mv.gain.value = 0.42; this.mv.connect(this.pers); this.buf = {}; this.laatst = {};
  }
  async laad() { await Promise.all(Object.entries(this.lijst).map(async ([k, m]) => { try { this.buf[k] = await this.c.decodeAudioData(await (await fetch(m.url)).arrayBuffer()); } catch { /* zonder muziek kan het ook */ } })); if (this.wil) this.muziek(this.wil, this.c.currentTime + 0.05); }
  muziek(k, t = this.c.currentTime) { // wisselt van stuk; '' = stil
    this.wil = k; const o = this.nu; if (o && o.k === k) return; if (o) { o.v.gain.setValueAtTime(1, t); o.v.gain.linearRampToValueAtTime(0, t + 0.35); o.b.stop(t + 0.4); this.nu = null; } if (!k || !this.muz || !this.buf[k]) return;
    const b = this.c.createBufferSource(), v = this.c.createGain(), m = this.lijst[k]; b.buffer = this.buf[k]; b.loop = true; b.loopStart = m.kop; b.loopEnd = m.kop + m.lus; b.connect(v).connect(this.mv); b.start(t, m.kop); this.nu = { k, b, v };
  }
  rollen(v, rail, t = this.c.currentTime) { this.rol[0].v.gain.setTargetAtTime(rail ? 0 : Math.min(0.5, v / 1500), t, 0.03); this.rol[1].v.gain.setTargetAtTime(rail ? Math.min(0.2, 0.05 + v / 2200) : 0, t, 0.03); this.rol[0].f.frequency.setTargetAtTime(180 + v * 0.7, t, 0.04); this.rol[1].f.frequency.setTargetAtTime(1900 + v * 3, t, 0.04); }
  stop() { this.muziek(''); this.rol.forEach((r) => r.b.stop(this.c.currentTime + 0.1)); setTimeout(() => this.pers.disconnect(), 600); }
  toon(t, f0, f1, len, type = 'sine', vol = 0.1, op = 0.002) { const o = this.c.createOscillator(), g = this.c.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + len); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + op); g.gain.exponentialRampToValueAtTime(0.0006, t + len); o.connect(g).connect(this.hoofd); o.start(t); o.stop(t + len + 0.02); return o; }
  blaas(t, len, freq, vol = 0.3, q = 1, type = 'bandpass', naar = 0) { const b = this.c.createBufferSource(), f = this.c.createBiquadFilter(), g = this.c.createGain(); b.buffer = this.ruis; f.type = type; f.frequency.setValueAtTime(freq, t); if (naar) f.frequency.exponentialRampToValueAtTime(naar, t + len); f.Q.value = q; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + len); b.connect(f).connect(g).connect(this.hoofd); b.start(t, (t * 7.31) % 0.8); b.stop(t + len + 0.02); }
  bel(t, n, vol = 0.12, len = 0.7) { const f = HZ(n); this.toon(t, f, f, len, 'sine', vol); this.toon(t, f * 2.76, f * 2.75, len * 0.45, 'sine', vol * 0.35); this.toon(t, f * 5.4, f * 5.38, len * 0.2, 'sine', vol * 0.18); }
  chip(t, n, len = 0.1, vol = 0.06) { const f = HZ(n); this.toon(t, f, f, len, 'square', vol); this.toon(t, f * 1.005, f * 1.005, len, 'sawtooth', vol * 0.5); }
  loop(t, l, d = 0.08, len = 0.14, vol = 0.06) { l.forEach((n, i) => n && this.chip(t + i * d, n, i === l.length - 1 ? len * 3 : len, vol)); }
  boe(t, hoog = 1, len = 1, vol = 0.5) { // een koe: een zagende keel door twee klinkers, van 'm' naar 'oe'
    const c = this.c, g = c.createGain(), o = c.createOscillator(), o2 = c.createOscillator(); o.type = 'sawtooth'; o2.type = 'square'; for (const [q, k] of [[o, 1], [o2, 0.5]]) { q.frequency.setValueAtTime(118 * hoog * k, t); q.frequency.linearRampToValueAtTime(168 * hoog * k, t + len * 0.35); q.frequency.linearRampToValueAtTime(150 * hoog * k, t + len * 0.7); q.frequency.linearRampToValueAtTime(92 * hoog * k, t + len); }
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + len * 0.18); g.gain.setValueAtTime(vol, t + len * 0.65); g.gain.linearRampToValueAtTime(0.0001, t + len);
    for (const [a, b, q, v] of [[240, 520, 5, 1], [700, 980, 7, 0.5], [2300, 2500, 8, 0.12]]) { const f = c.createBiquadFilter(), w = c.createGain(); f.type = 'bandpass'; f.Q.value = q; w.gain.value = v; f.frequency.setValueAtTime(a * hoog, t); f.frequency.linearRampToValueAtTime(b * hoog, t + len * 0.4); f.frequency.linearRampToValueAtTime(a * 1.1 * hoog, t + len); o.connect(f); o2.connect(f); f.connect(w).connect(g); }
    g.connect(this.hoofd); for (const q of [o, o2]) { q.start(t); q.stop(t + len + 0.02); }
  }
  tok(t, h = 1, vol = 0.16) { this.toon(t, 620 * h, 980 * h, 0.05, 'sawtooth', vol * 0.6); this.toon(t + 0.05, 980 * h, 420 * h, 0.07, 'sawtooth', vol); this.blaas(t, 0.04, 1800 * h, vol, 2); }
  theremin(t, f0, f1, len, vol = 0.09) { const c = this.c, o = c.createOscillator(), l = c.createOscillator(), d = c.createGain(), g = c.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + len * 0.8); l.frequency.value = 7; d.gain.value = Math.max(f0, f1) * 0.035; l.connect(d).connect(o.frequency); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.08); g.gain.setValueAtTime(vol, t + len * 0.75); g.gain.linearRampToValueAtTime(0.0001, t + len); o.connect(g).connect(this.hoofd); this.toon(t, f0 * 2, f1 * 2, len, 'triangle', vol * 0.25, 0.08); for (const q of [o, l]) { q.start(t); q.stop(t + len + 0.02); } }
  fx(k, d = {}, t = this.c.currentTime) {
    if (t - (this.laatst[k] ?? -9) < 0.03) return; this.laatst[k] = t;
    const D = { // d = gegevens van de gebeurtenis
      flip: () => { this.blaas(t, 0.035, 1500, 0.7, 0.8); this.toon(t, 170, 62, 0.07, 'triangle', 0.4); this.blaas(t, 0.012, 5000, 0.35, 1, 'highpass'); },
      aanslag: () => { if (d.op === false) { this.blaas(t, 0.03, 700, 0.28, 1); this.toon(t, 120, 70, 0.04, 'triangle', 0.12); } },
      raak: () => { const v = Math.min(1, d.v / 700); this.toon(t, 260, 120, 0.05, 'triangle', 0.25 * v); this.blaas(t, 0.02, 2600, 0.35 * v, 1); },
      tik: () => { const v = Math.min(1, d.v / 420); if (d.soort === 'rubber') this.toon(t, 190, 110, 0.06, 'triangle', 0.25 * v); else { this.blaas(t, 0.018, 3400, 0.45 * v, 2); this.toon(t, d.soort === 'baan' ? 1650 : 1180, d.soort === 'baan' ? 1600 : 1140, 0.09, 'sine', 0.06 * v); } },
      ketst: () => { this.toon(t, 3100, 3050, 0.05, 'sine', 0.12); this.blaas(t, 0.01, 6000, 0.4, 1, 'highpass'); },
      bumper: () => { this.toon(t, 210, 52, 0.11, 'triangle', 0.55); this.blaas(t, 0.03, 2200, 0.55, 0.8); this.bel(t + 0.004, [76, 79, 83][d.i], 0.14, 0.5); this.toon(t, HZ([64, 67, 71][d.i]), HZ([76, 79, 83][d.i]), 0.1, 'square', 0.05); },
      sling: () => { this.blaas(t, 0.03, 2800, 0.7, 1); this.toon(t, 330, 90, 0.08, 'sawtooth', 0.16); this.toon(t, 900, 1500, 0.06, 'square', 0.04); },
      koe: () => { this.toon(t, 150, 70, 0.09, 'triangle', 0.45); this.blaas(t, 0.05, 900, 0.6, 1.2); this.bel(t, [72, 76, 79][d.i], 0.14); },
      straal: () => { this.theremin(t, 220, 880, 1.1, 0.12); [76, 79, 83, 88].forEach((n, i) => this.bel(t + 0.1 + i * 0.09, n, 0.09)); },
      ufo: () => { this.theremin(t, 1300, 180, 0.9, 0.14); this.blaas(t, 0.8, 400, 0.4, 2, 'bandpass', 3200); },
      gered: () => { this.boe(t + 0.75, 1.05, 1.1, 0.6); this.loop(t + 0.3, [64, 67, 71, 76, 0, 71, 76, 79, 83], 0.085, 0.13, 0.07); [76, 83, 88].forEach((n, i) => this.bel(t + 1.15 + i * 0.05, n, 0.1, 1.2)); },
      multi: () => { for (let i = 0; i < 4; i++) this.theremin(t + i * 0.36, 440, 1100, 0.36, 0.1); this.boe(t + 0.2, 0.8, 0.8, 0.45); this.boe(t + 0.7, 1.3, 0.7, 0.4); this.boe(t + 1.2, 1, 1.1, 0.5); this.loop(t, [60, 64, 67, 72, 67, 72, 76, 79, 76, 79, 84, 88], 0.12, 0.13, 0.06); },
      omhoog: () => { this.theremin(t, 300, 1200, 0.35, 0.09); this.bel(t + 0.2, 91, 0.1); },
      los: () => { this.theremin(t, 700, 330, 0.5, 0.06); this.toon(t + 0.4, 1900, 1850, 0.12, 'sine', 0.1); },
      ramp: () => { this.loop(t, [69, 73, 76, 81], 0.055, 0.1, 0.06); this.blaas(t, 0.3, 900, 0.18, 1, 'bandpass', 4000); },
      combo: () => { const h = Math.min(8, d.k * 2 - 2); this.loop(t, [69, 73, 76, 81, 85, 88].map((n) => n + h), 0.05, 0.11, 0.07); this.bel(t + 0.3, 88 + h, 0.14, 0.9); },
      jackpot: () => { this.toon(t, 120, 40, 0.5, 'triangle', 0.5); this.loop(t, [72, 72, 72, 76, 79, 84, 79, 84], 0.09, 0.15, 0.09); [84, 88, 91, 96].forEach((n, i) => this.bel(t + 0.65 + i * 0.05, n, 0.12, 1.2)); this.boe(t + 0.5, 1.4, 0.6, 0.35); },
      superjackpot: () => { this.blaas(t, 1.4, 1800, 1, 0.5, 'lowpass', 90); this.toon(t, 160, 28, 1.2, 'sawtooth', 0.4); this.loop(t + 0.35, [67, 72, 76, 79, 76, 79, 84, 88, 84, 88, 91, 96], 0.085, 0.16, 0.09); this.boe(t + 1.3, 0.75, 1.3, 0.6); },
      barend: () => { for (let i = 0; i < 9; i++) this.blaas(t + i * 0.075, 0.05, 600 + (i % 3) * 260, 0.55, 1.6); [50, 53, 50, 57].forEach((n, i) => { const f = HZ(n - 12); this.toon(t + 0.72 + i * 0.13, f, f * 0.97, 0.13, 'sawtooth', 0.2); }); this.bel(t + 1.25, 86, 0.1); this.bel(t + 1.33, 91, 0.1); },
      kier: () => this.theremin(t, 500, 300, 0.4), oprit: () => this.blaas(t, 0.22, 700, 0.2, 1.4, 'bandpass', 2400), terug: () => this.toon(t, 500, 190, 0.3, 'triangle', 0.1),
      molentik: () => { this.blaas(t, 0.018, 1900 - d.i * 60, 0.5, 3); this.toon(t, 900 - d.i * 22, 860 - d.i * 22, 0.04, 'square', 0.05); }, poort: () => { this.bel(t, 81 + d.i * 3, 0.13, 0.5); this.blaas(t, 0.012, 4000, 0.3, 2); },
      boe: () => { this.boe(t, 1.15, 0.8, 0.6); this.loop(t + 0.1, [72, 76, 79, 84, 88], 0.07, 0.12, 0.06); }, rij: () => this.bel(t, 74 + d.i * 2, 0.08, 0.35), land: () => { this.blaas(t, 0.03, 2600, 0.4, 2); this.toon(t, 1500, 1450, 0.08, 'sine', 0.09); },
      doel: () => { this.toon(t, 170, 90, 0.06, 'triangle', 0.35); this.blaas(t, 0.02, 2000, 0.4, 1); if (d.n === 'kabouter') { [0, 0.07, 0.14].forEach((q, i) => this.toon(t + q, 1150 + i * 160, 1500 + i * 160, 0.05, 'triangle', 0.1)); } else { this.tok(t, 1 + d.i * 0.12); this.tok(t + 0.13, 1.15 + d.i * 0.12); } },
      koorts: () => { for (let i = 0; i < 11; i++) this.tok(t + i * 0.1, 0.9 + ((i * 7) % 5) * 0.12, 0.14); this.toon(t + 1.1, 700, 1500, 0.22, 'sawtooth', 0.12); this.toon(t + 1.32, 1500, 600, 0.3, 'sawtooth', 0.12); }, kabouters: () => { this.loop(t, [79, 83, 86, 91, 86, 91], 0.07, 0.1, 0.06); [0.45, 0.53, 0.61, 0.69].forEach((q, i) => this.toon(t + q, 1300 - i * 90, 1700 - i * 90, 0.06, 'triangle', 0.1)); },
      omloop: () => this.theremin(t, 330, 990, 0.45, 0.08), extra: () => { this.loop(t, [76, 79, 83, 88, 83, 88, 91, 95], 0.08, 0.14, 0.08); this.blaas(t, 0.05, 2500, 1, 1); }, trek: () => this.blaas(t, 0.03, 300 + d.k * 900, 0.14, 4),
      schiet: () => { this.toon(t, 90, 260, 0.14, 'sawtooth', 0.22); this.toon(t + 0.02, 420, 150, 0.35, 'triangle', 0.2); this.blaas(t, 0.5, 500, 0.4, 1, 'bandpass', 3600); }, hulp: () => { this.toon(t, 140, 50, 0.12, 'triangle', 0.6); this.toon(t, 400, 1800, 0.4, 'sine', 0.16); },
      gespaard: () => { this.loop(t, [79, 84, 79, 84, 88], 0.08, 0.12, 0.07); }, kwijt: () => { [62, 61, 60, 59].forEach((n, i) => { const f = HZ(n - 7); for (const q of [1, 1.006]) this.toon(t + i * 0.26, f * q, f * q * (i === 3 ? 0.86 : 0.985), i === 3 ? 0.8 : 0.25, 'sawtooth', 0.11, 0.03); }); if (!d.tilt) this.boe(t + 1.2, 0.7, 1.1, 0.4); },
      duw: () => { this.toon(t, 95, 40, 0.18, 'triangle', 0.7); this.blaas(t, 0.1, 260, 0.9, 0.8); }, tilt: () => { this.toon(t, 110, 100, 0.9, 'sawtooth', 0.2); this.toon(t, 116, 70, 1.1, 'square', 0.12); }, telbonus: () => this.chip(t, 72 + ((d.i || 0) % 12), 0.05, 0.05), einde: () => { this.loop(t, [64, 67, 71, 76, 71, 76, 79, 83, 79, 83, 88], 0.1, 0.16, 0.08); this.boe(t + 1.2, 1, 1.2, 0.55); },
    }[k]; if (D) D();
  }
}
