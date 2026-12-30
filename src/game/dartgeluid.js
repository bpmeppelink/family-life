// Geluid van het dartspel, helemaal opgewekt: de pijl door de lucht, de plof in het bord, het draad, en een zaaltje vol dorpsgenoten.
import { FlipGeluid } from './flippergeluid.js';
const MUZIEK = { url: new URL('../music/darts.m4a', import.meta.url).href, kop: 0.5, lus: 45 };
const HZ = (n) => 440 * 2 ** ((n - 69) / 12);

export class DartGeluid extends FlipGeluid {
  constructor(ctx, uit, muziek = true) { super(ctx, uit, muziek); this.mv.gain.value = 0.3; }
  async laad() {
    await Promise.all([(async () => { try { this.buf.darts = await this.c.decodeAudioData(await (await fetch(MUZIEK.url)).arrayBuffer()); } catch { /* zonder muziek kan het ook */ } })(), ...['juich', 'ach', 'klap', 'zaal'].map(async (k) => { this.buf[k] = await this.zaal(k); })]);
    if (this.wil) this.muziek(this.wil, this.c.currentTime + 0.05); if (this.c.currentTime && !this.gonst) this.gons();
  }
  // het publiek: veel stemmen door elkaar, elk met een eigen toon en klinker, of een heleboel klappende handen
  async zaal(k) {
    const sr = this.c.sampleRate, len = { juich: 2.8, ach: 1.5, klap: 2.6, zaal: 6 }[k], c = new OfflineAudioContext(2, Math.ceil(len * sr), sr); let z = { juich: 11, ach: 23, klap: 37, zaal: 51 }[k]; const r = () => (z = (Math.imul(z, 1664525) + 1013904223) >>> 0) / 4294967296;
    const stem = (t, f0, f1, l, vol, a, b) => {
      const o = c.createOscillator(), g = c.createGain(), p = c.createStereoPanner(), v = c.createOscillator(), vd = c.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f0, t); o.frequency.linearRampToValueAtTime(f1, t + l * 0.4); o.frequency.linearRampToValueAtTime(f1 * 0.9, t + l); v.frequency.value = 4.5 + r() * 2; vd.gain.value = f0 * 0.015; v.connect(vd).connect(o.frequency); p.pan.value = r() * 1.6 - 0.8;
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(0.16, l * 0.3)); g.gain.setValueAtTime(vol, t + l * 0.55); g.gain.linearRampToValueAtTime(0.0001, t + l);
      for (const [f, q, w] of [[a, 5, 1], [b, 7, 0.6], [2700, 6, 0.18]]) { const n = c.createBiquadFilter(), m = c.createGain(); n.type = 'bandpass'; n.frequency.value = f * (0.92 + r() * 0.16); n.Q.value = q; m.gain.value = w; o.connect(n).connect(m).connect(g); } g.connect(p).connect(c.destination); for (const q of [o, v]) { q.start(t); q.stop(Math.min(len, t + l)); }
    };
    if (k === 'juich') for (let i = 0; i < 34; i++) { const h = r() < 0.4 ? 260 + r() * 160 : 130 + r() * 90; stem(r() * 0.28, h, h * (1.25 + r() * 0.3), 1.2 + r() * 1.2, 0.09, r() < 0.5 ? 720 : 480, r() < 0.5 ? 1150 : 900); }
    if (k === 'ach') for (let i = 0; i < 22; i++) { const h = r() < 0.4 ? 300 + r() * 90 : 150 + r() * 60; stem(r() * 0.12, h, h * 0.72, 0.9 + r() * 0.4, 0.09, 620, 980); }
    if (k === 'zaal') for (let i = 0; i < 80; i++) { const h = r() < 0.45 ? 190 + r() * 70 : 100 + r() * 50, l = 0.12 + r() * 0.22, t = r() * (len - 0.6); stem(t, h, h * (0.85 + r() * 0.35), l, 0.035 + r() * 0.03, 350 + r() * 450, 900 + r() * 900); }
    if (k === 'klap') { // elke hand klapt in zijn eigen tempo
      const b = c.createBuffer(2, Math.ceil(len * sr), sr), L = [b.getChannelData(0), b.getChannelData(1)]; for (let i = 0; i < 16; i++) { const tempo = 0.17 + r() * 0.09, pan = r(), dem = 0.02 + r() * 0.03, hoog = 0.3 + r() * 0.5, stop = len - 0.3 - r() * 0.9; for (let t = r() * 0.3; t < stop; t += tempo * (0.92 + r() * 0.16)) { let p = 0; const n = Math.floor(0.03 * sr), s = Math.floor(t * sr), vol = 0.16 * (0.6 + r() * 0.5) * Math.min(1, (stop - t) * 2); for (let j = 0; j < n && s + j < b.length; j++) { const w = r() * 2 - 1; p += (w - p) * hoog; const v = (w - p) * Math.exp(-j / sr / dem * 6) * vol; L[0][s + j] += v * (1 - pan * 0.7); L[1][s + j] += v * (0.3 + pan * 0.7); } } }
      const q = c.createBufferSource(), f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1500; f.Q.value = 0.5; q.buffer = b; q.connect(f).connect(c.destination); q.start();
    }
    return c.startRendering();
  }
  speel(k, t, vol = 0.5, hoog = 1) { if (!this.buf[k]) return null; const b = this.c.createBufferSource(), g = this.c.createGain(); b.buffer = this.buf[k]; b.playbackRate.value = hoog; g.gain.value = vol; b.connect(g).connect(this.hoofd); b.start(t); return { b, g }; }
  gons(t = this.c.currentTime) { this.gonst = this.speel('zaal', t, 0.16); if (this.gonst) this.gonst.b.loop = true; }
  stop() { if (this.gonst) this.gonst.b.stop(this.c.currentTime + 0.1); super.stop(); }
  muziek(k, t = this.c.currentTime) { // zachter tijdens het spelen, '' = stil
    this.wil = k; if (!k || !this.muz) { if (this.nu) { this.nu.v.gain.setTargetAtTime(0, t, 0.12); this.nu.b.stop(t + 0.5); this.nu = null; } return; } if (!this.buf.darts) return;
    if (!this.nu) { const b = this.c.createBufferSource(), v = this.c.createGain(); b.buffer = this.buf.darts; b.loop = true; b.loopStart = MUZIEK.kop; b.loopEnd = MUZIEK.kop + MUZIEK.lus; v.gain.value = 0; b.connect(v).connect(this.mv); b.start(t, MUZIEK.kop); this.nu = { b, v }; } this.nu.v.gain.setTargetAtTime(k === 'spel' ? 0.42 : 1, t, 0.4);
  }
  fx(k, d = {}, t = this.c.currentTime) {
    if (t - (this.laatst[k] ?? -9) < 0.03) return; this.laatst[k] = t;
    const D = {
      hou: () => { this.blaas(t, 0.05, 900, 0.12, 1.5); this.toon(t, 240, 300, 0.06, 'triangle', 0.08); }, stil: () => this.toon(t, 1320, 1320, 0.05, 'sine', 0.07),
      gooi: () => { this.blaas(t, 0.2, 700, 0.42, 1.2, 'bandpass', 3200); this.toon(t, 180, 90, 0.06, 'triangle', 0.14); },
      raak: () => { this.toon(t, 190, 74, 0.09, 'triangle', 0.75); this.blaas(t, 0.045, 1100, 0.8, 0.9); this.blaas(t, 0.012, 4200, 0.5, 1, 'highpass'); this.toon(t + 0.012, 330, 300, 0.14, 'sine', 0.09); if (d.m > 1) this.bel(t + 0.02, d.n === 25 ? 88 : d.m === 3 ? 83 : 79, 0.09, 0.5); },
      draad: () => { this.toon(t, 3300, 3240, 0.16, 'sine', 0.1); this.toon(t, 4700, 4650, 0.1, 'sine', 0.05); },
      mis: () => { this.toon(t, 130, 60, 0.12, 'triangle', 0.7); this.blaas(t, 0.07, 420, 0.8, 1.1); this.blaas(t + 0.01, 0.02, 2600, 0.35, 2); },
      krijt: () => { for (let i = 0; i < 5; i++) this.blaas(t + i * 0.055, 0.04, 3800 + (i % 2) * 900, 0.13, 3); },
      pak: () => { for (let i = 0; i < (d.n || 3); i++) { this.toon(t + i * 0.08, 420, 640, 0.04, 'triangle', 0.14); this.blaas(t + i * 0.08, 0.02, 2400, 0.2, 2); } },
      ton: () => { this.speel('klap', t + 0.05, 0.5); if (d.som >= 140) this.speel('juich', t, 0.45); this.loop(t, [67, 71, 74, 79], 0.07, 0.12, 0.05); },
      max: () => { this.speel('juich', t, 0.95); this.speel('juich', t + 0.7, 0.8, 1.12); this.speel('klap', t + 0.2, 0.8); this.speel('klap', t + 2.2, 0.6, 0.95); this.toon(t, 110, 40, 0.5, 'triangle', 0.5); this.loop(t, [67, 71, 74, 79, 74, 79, 83, 86, 83, 86, 91], 0.085, 0.16, 0.08); [79, 83, 86, 91].forEach((n, i) => this.bel(t + 0.95 + i * 0.05, n, 0.1, 1.2)); },
      kapot: () => { this.speel('ach', t + 0.05, 0.7); [55, 54, 53, 48].forEach((n, i) => { const f = HZ(n); for (const q of [1, 1.006]) this.toon(t + i * 0.17, f * q, f * q * 0.985, i === 3 ? 0.5 : 0.16, 'sawtooth', 0.08, 0.02); }); },
      ach: () => this.speel('ach', t, 0.4), leg: () => { this.speel('klap', t + 0.1, 0.7); this.speel('juich', t, 0.6); this.loop(t, [67, 71, 74, 79, 0, 74, 79, 83], 0.09, 0.15, 0.08); this.bel(t + 0.65, 91, 0.12, 1); },
      partij: () => { this.speel('juich', t, 1); this.speel('juich', t + 1.4, 0.9, 1.1); this.speel('klap', t, 0.8); this.speel('klap', t + 1.9, 0.7, 0.96); this.loop(t, [67, 67, 71, 74, 71, 74, 79, 83, 79, 83, 86, 91], 0.1, 0.18, 0.09); [79, 83, 86, 91, 95].forEach((n, i) => this.bel(t + 1.25 + i * 0.06, n, 0.12, 1.4)); },
      hart: () => { this.toon(t, 62, 40, 0.16, 'sine', 0.6, 0.01); this.toon(t + 0.19, 54, 36, 0.18, 'sine', 0.45, 0.01); }, voor: () => { this.speel('klap', t + 0.1, 0.55); [55, 62, 67, 71].forEach((n, i) => this.chip(t + i * 0.12, n, i === 3 ? 0.4 : 0.12, 0.08)); },
      beurt: () => this.bel(t, d.i ? 74 : 79, 0.07, 0.35), snurk: () => { this.blaas(t, 0.7, 180, 0.4, 3, 'bandpass', 320); this.blaas(t + 0.8, 0.6, 700, 0.12, 5, 'bandpass', 400); },
    }[k]; if (D) D();
  }
}
