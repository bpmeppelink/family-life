// Geluid van de flipperkast, helemaal opgewekt: schoten, ontploffingen, sirenes, staal en het rollen van de bal. Elk geluid krijgt zijn eigen tijd mee.
export const MUZIEK = { nacht: { url: new URL('../music/flipper-1.m4a', import.meta.url).href, kop: 0.5, lus: 48 }, regen: { url: new URL('../music/flipper-2.m4a', import.meta.url).href, kop: 0.5, lus: 20.8696 } };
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
  knal(t, z = 1, vol = 0.8) { // ontploffing: klap, dreun en puin; z = grootte
    this.blaas(t, 0.05, 3200, vol * 0.8, 0.6, 'highpass'); this.blaas(t, 0.35 + z * 0.55, 1500, vol, 0.5, 'lowpass', 70); this.toon(t, 150, 30, 0.25 + z * 0.35, 'triangle', vol * 0.75); for (let i = 0; i < z * 5; i++) this.blaas(t + 0.16 + i * 0.07 + (i % 3) * 0.02, 0.05, 900 + ((i * 7) % 5) * 420, vol * 0.2, 3);
  }
  schot(t, vol = 0.5, h = 1) { this.blaas(t, 0.02, 4200 * h, vol, 0.8, 'highpass'); this.blaas(t, 0.11, 1700 * h, vol, 0.8, 'lowpass', 220); this.toon(t, 240 * h, 60, 0.07, 'square', vol * 0.16); }
  salvo(t, n = 5, d = 0.07, vol = 0.4) { for (let i = 0; i < n; i++) this.schot(t + i * d, vol, 0.92 + ((i * 5) % 4) * 0.05); }
  staal(t, f = 900, vol = 0.12, len = 0.35) { [1, 1.47, 2.09, 2.83].forEach((k, i) => this.toon(t, f * k, f * k * 0.995, len / (1 + i * 0.5), i ? 'sine' : 'triangle', vol / (1 + i * 0.6))); }
  fluit(t, f0, f1, len, vol = 0.12) { this.toon(t, f0, f1, len, 'sine', vol, 0.04); this.toon(t, f0 * 1.01, f1 * 1.01, len, 'triangle', vol * 0.4, 0.04); } // vallende bom of opstijgende raket
  sirene(t, n = 2, vol = 0.08) { for (let i = 0; i < n; i++) { const o = this.toon(t + i * 0.5, 440, 440, 0.5, 'sawtooth', vol, 0.03); o.frequency.cancelScheduledValues(t + i * 0.5); o.frequency.setValueAtTime(440, t + i * 0.5); o.frequency.linearRampToValueAtTime(760, t + i * 0.5 + 0.25); o.frequency.linearRampToValueAtTime(440, t + i * 0.5 + 0.5); } }
  koper(t, l, d = 0.1, vol = 0.07) { l.forEach((n, i) => { if (!n) return; const f = HZ(n), len = i === l.length - 1 ? 0.6 : d * 1.1; for (const k of [0.997, 1.004]) this.toon(t + i * d, f * k, f * k, len, 'sawtooth', vol, 0.012); this.toon(t + i * d, f / 2, f / 2, len, 'square', vol * 0.5, 0.012); }); }
  fx(k, d = {}, t = this.c.currentTime) {
    if (t - (this.laatst[k] ?? -9) < 0.03) return; this.laatst[k] = t;
    const D = { // d = gegevens van de gebeurtenis
      flip: () => { this.blaas(t, 0.035, 1500, 0.7, 0.8); this.toon(t, 170, 62, 0.07, 'triangle', 0.4); this.blaas(t, 0.012, 5000, 0.35, 1, 'highpass'); },
      aanslag: () => { if (d.op === false) { this.blaas(t, 0.03, 700, 0.28, 1); this.toon(t, 120, 70, 0.04, 'triangle', 0.12); } },
      raak: () => { const v = Math.min(1, d.v / 700); this.toon(t, 260, 120, 0.05, 'triangle', 0.25 * v); this.blaas(t, 0.02, 2600, 0.35 * v, 1); },
      tik: () => { const v = Math.min(1, d.v / 420); if (d.soort === 'rubber') this.toon(t, 190, 110, 0.06, 'triangle', 0.25 * v); else { this.blaas(t, 0.018, 3400, 0.45 * v, 2); this.toon(t, d.soort === 'baan' ? 1650 : 1180, d.soort === 'baan' ? 1600 : 1140, 0.09, 'sine', 0.06 * v); } },
      ketst: () => { this.toon(t, 3100, 3050, 0.05, 'sine', 0.12); this.blaas(t, 0.01, 6000, 0.4, 1, 'highpass'); },
      bumper: () => { this.knal(t, 0.12, 0.5); this.staal(t, [520, 610, 440][d.i], 0.13, 0.3); },
      sling: () => { this.schot(t, 0.5); this.toon(t + 0.03, 2600, 900, 0.16, 'sine', 0.07); },
      koe: () => { this.schot(t, 0.5, 0.8); this.staal(t, [700, 830, 990][d.i], 0.15, 0.4); },
      straal: () => { this.sirene(t, 2, 0.07); this.koper(t + 0.1, [62, 65, 69, 74], 0.11, 0.06); },
      ufo: () => { this.fluit(t, 1700, 260, 0.4, 0.13); this.knal(t + 0.36, 0.7, 0.7); },
      gered: () => { this.knal(t, 1.4, 0.85); this.knal(t + 0.22, 0.7, 0.5); this.koper(t + 0.45, [62, 62, 65, 69, 0, 69, 74], 0.11, 0.075); this.staal(t + 0.4, 330, 0.16, 0.6); },
      multi: () => { this.sirene(t, 3, 0.08); for (let i = 0; i < 5; i++) { this.fluit(t + 0.2 + i * 0.26, 1900 - i * 90, 420, 0.3, 0.07); this.knal(t + 0.5 + i * 0.26, 0.4, 0.45); } this.salvo(t + 1.7, 7, 0.06, 0.35); },
      omhoog: () => { this.fluit(t, 300, 1500, 0.3, 0.1); this.blaas(t, 0.3, 700, 0.35, 1, 'bandpass', 3200); },
      los: () => { this.blaas(t, 0.4, 2200, 0.25, 1, 'bandpass', 600); this.staal(t + 0.35, 1200, 0.07, 0.2); },
      ramp: () => { this.koper(t, [62, 65, 69], 0.07, 0.06); this.blaas(t, 0.4, 600, 0.35, 1, 'bandpass', 3800); this.salvo(t + 0.24, 3, 0.06, 0.3); },
      combo: () => { const h = Math.min(8, d.k * 2 - 2); this.salvo(t, 3 + d.k, 0.05, 0.35); this.koper(t + 0.12, [62, 65, 69, 74].map((n) => n + h), 0.07, 0.07); },
      jackpot: () => { this.knal(t, 1.2, 0.85); this.koper(t + 0.2, [62, 62, 62, 65, 69, 74, 72, 74], 0.095, 0.08); this.knal(t + 0.75, 0.6, 0.5); this.salvo(t + 1, 5, 0.06, 0.3); },
      superjackpot: () => { for (let i = 0; i < 6; i++) this.knal(t + i * 0.2 + (i % 2) * 0.05, i === 5 ? 2.2 : 0.7, i === 5 ? 0.95 : 0.6); this.koper(t + 1.5, [62, 65, 69, 74, 69, 74, 77, 81], 0.11, 0.085); },
      barend: () => { for (let i = 0; i < 9; i++) this.blaas(t + i * 0.075, 0.05, 600 + (i % 3) * 260, 0.55, 1.6); [50, 53, 50, 57].forEach((n, i) => { const f = HZ(n - 12); this.toon(t + 0.72 + i * 0.13, f, f * 0.97, 0.13, 'sawtooth', 0.2); }); this.bel(t + 1.25, 86, 0.1); this.bel(t + 1.33, 91, 0.1); },
      kier: () => { this.staal(t, 420, 0.2, 0.6); this.toon(t, 160, 60, 0.16, 'triangle', 0.4); }, oprit: () => this.blaas(t, 0.22, 700, 0.2, 1.4, 'bandpass', 2400), terug: () => this.toon(t, 500, 190, 0.3, 'triangle', 0.1),
      molentik: () => { this.schot(t, 0.3, 1.1); }, poort: () => { this.bel(t, 81 + d.i * 3, 0.13, 0.5); this.blaas(t, 0.012, 4000, 0.3, 2); },
      boe: () => { [0, 0.2, 0.4].forEach((q, i) => this.knal(t + q, i === 2 ? 1 : 0.25, 0.55 + i * 0.12)); this.koper(t + 0.45, [69, 74], 0.12, 0.07); }, rij: () => this.bel(t, 74 + d.i * 2, 0.08, 0.35), land: () => { this.blaas(t, 0.03, 2600, 0.4, 2); this.toon(t, 1500, 1450, 0.08, 'sine', 0.09); },
      doel: () => { this.toon(t, 170, 90, 0.06, 'triangle', 0.35); this.blaas(t, 0.02, 2000, 0.4, 1); if (d.n === 'kabouter') { this.schot(t, 0.5); this.staal(t, 480 + d.i * 90, 0.13, 0.3); } else { this.staal(t, 260 + d.i * 40, 0.18, 0.35); this.knal(t + 0.04, 0.3, 0.5); } },
      koorts: () => { this.salvo(t, 16, 0.065, 0.4); this.koper(t + 0.2, [62, 0, 62, 65, 69, 74], 0.13, 0.075); this.knal(t + 1.1, 1, 0.7); }, kabouters: () => { this.salvo(t, 5, 0.07, 0.35); this.koper(t + 0.35, [69, 74, 77], 0.09, 0.06); },
      omloop: () => { this.blaas(t, 0.5, 500, 0.5, 1, 'bandpass', 4200); this.fluit(t, 500, 1400, 0.45, 0.06); }, extra: () => { this.koper(t, [62, 65, 69, 74, 77, 81], 0.09, 0.075); this.knal(t + 0.5, 0.5, 0.5); }, trek: () => this.blaas(t, 0.03, 300 + d.k * 900, 0.14, 4),
      schiet: () => { this.knal(t, 0.35, 0.6); this.blaas(t, 0.5, 500, 0.4, 1, 'bandpass', 3600); }, hulp: () => { this.knal(t, 0.4, 0.6); this.fluit(t, 400, 1900, 0.4, 0.12); },
      gespaard: () => { this.koper(t, [69, 69, 74], 0.09, 0.07); }, kwijt: () => { this.fluit(t, 1500, 160, 0.7, 0.12); this.knal(t + 0.68, 1, 0.7); if (!d.tilt) this.koper(t + 1.15, [57, 56, 55, 50], 0.2, 0.06); },
      duw: () => { this.toon(t, 95, 40, 0.18, 'triangle', 0.7); this.blaas(t, 0.1, 260, 0.9, 0.8); }, tilt: () => { this.toon(t, 110, 100, 0.9, 'sawtooth', 0.2); this.toon(t, 116, 70, 1.1, 'square', 0.12); }, telbonus: () => this.chip(t, 72 + ((d.i || 0) % 12), 0.05, 0.05), einde: () => { this.knal(t, 1.6, 0.8); this.koper(t + 0.35, [62, 62, 65, 69, 65, 69, 74, 0, 74, 77, 81], 0.12, 0.08); },
    }[k]; if (D) D();
  }
}
