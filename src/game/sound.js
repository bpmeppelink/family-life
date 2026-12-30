// Geluid, helemaal in de browser opgewekt: vogels, zachte wind, voetstappen, en de fluittoon van het felle licht.

export class Sound {
  constructor() {
    const AC = window.AudioContext || window.webkitAudioContext;
    this.ctx = new AC();
    const c = this.ctx;
    this.master = c.createGain(); this.master.gain.value = 0.9; this.master.connect(c.destination);
    // buitengeluid gaat door een filter dat dicht gaat als je binnen bent
    this.outLp = c.createBiquadFilter(); this.outLp.type = 'lowpass'; this.outLp.frequency.value = 12000;
    this.outGain = c.createGain(); this.outGain.gain.value = 1;
    this.outLp.connect(this.outGain).connect(this.master);
    this.noiseBuf = this._noise(2);
    this._birdT = 1.5; this.indoor = 0; this.attic = false; this._last = {}; this.loadSamples();
  }
  resume() { if (this.ctx.state !== 'running') this.ctx.resume().catch(() => {}); }
  _noise(sec) {
    const c = this.ctx, b = c.createBuffer(1, c.sampleRate * sec, c.sampleRate), d = b.getChannelData(0);
    let last = 0;
    for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5 * 0.5 + w * 0.02; }
    return b;
  }
  startWind() {
    const c = this.ctx, n = c.createBufferSource(); n.buffer = this.noiseBuf; n.loop = true;
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 500;
    const g = c.createGain(); g.gain.value = 0.0;
    n.connect(lp).connect(g).connect(this.outLp); n.start();
    g.gain.linearRampToValueAtTime(0.22, c.currentTime + 6);
    this.wind = { g, lp };
  }
  // de hoge fluittoon van het felle licht, die langzaam wegtrekt
  ring(dur = 7) {
    const c = this.ctx, t = c.currentTime;
    const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.06, t + 0.3); g.gain.setValueAtTime(0.06, t + dur * 0.35); g.gain.exponentialRampToValueAtTime(0.0005, t + dur);
    g.connect(this.master);
    for (const f of [3520, 3527]) { const o = c.createOscillator(); o.frequency.value = f; o.connect(g); o.start(t); o.stop(t + dur + 0.1); }
    // zacht 'zonnig' akkoord eronder
    const pad = c.createGain(); pad.gain.setValueAtTime(0, t); pad.gain.linearRampToValueAtTime(0.05, t + dur * 0.5); pad.gain.linearRampToValueAtTime(0, t + dur + 3);
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1400;
    pad.connect(lp).connect(this.master);
    for (const f of [261.6, 329.6, 392, 523.3]) { const o = c.createOscillator(); o.type = 'triangle'; o.frequency.value = f; o.detune.value = (Math.random() - 0.5) * 8; o.connect(pad); o.start(t); o.stop(t + dur + 3.2); }
  }
  chirp() {
    const c = this.ctx, t = c.currentTime + 0.02;
    const kind = Math.random();
    const notes = kind < 0.4 ? 3 + Math.floor(Math.random() * 4) : kind < 0.75 ? 2 : 6;
    const base = 2600 + Math.random() * 1800;
    const pan = c.createStereoPanner ? c.createStereoPanner() : null;
    const g = c.createGain(); g.gain.value = (this.attic ? 0.03 : 0.06) * (0.5 + Math.random() * 0.6);
    if (pan) { pan.pan.value = Math.random() * 1.6 - 0.8; g.connect(pan).connect(this.outLp); } else g.connect(this.outLp);
    let tt = t;
    for (let i = 0; i < notes; i++) {
      const o = c.createOscillator(), e = c.createGain();
      const len = kind < 0.4 ? 0.06 : kind < 0.75 ? 0.18 : 0.035;
      const f0 = base * (1 + (Math.random() - 0.5) * 0.25), f1 = f0 * (kind < 0.75 ? 1.35 : 0.85);
      o.frequency.setValueAtTime(f0, tt); o.frequency.exponentialRampToValueAtTime(f1, tt + len);
      e.gain.setValueAtTime(0, tt); e.gain.linearRampToValueAtTime(1, tt + 0.01); e.gain.exponentialRampToValueAtTime(0.001, tt + len);
      o.connect(e).connect(g); o.start(tt); o.stop(tt + len + 0.02);
      tt += len + (kind < 0.75 ? 0.05 : 0.02) + Math.random() * 0.04;
    }
  }
  step(mat) {
    const c = this.ctx, t = c.currentTime;
    const n = c.createBufferSource(); n.buffer = this.noiseBuf; n.playbackRate.value = 1 + Math.random() * 0.5;
    const f = c.createBiquadFilter(), g = c.createGain();
    let vol = 0.25, len = 0.08;
    if (mat === 'grass') { f.type = 'lowpass'; f.frequency.value = 900; vol = 0.35; len = 0.12; }
    else if (mat === 'gravel') { f.type = 'bandpass'; f.frequency.value = 2400; f.Q.value = 0.7; vol = 0.9; len = 0.14; }
    else if (mat === 'wood') { f.type = 'bandpass'; f.frequency.value = 380; f.Q.value = 1.5; vol = 1.6; len = 0.07; }
    else if (mat === 'tile') { f.type = 'highpass'; f.frequency.value = 1800; vol = 0.5; len = 0.04; }
    else { f.type = 'bandpass'; f.frequency.value = 1100; f.Q.value = 0.8; vol = 0.7; len = 0.06; }
    g.gain.setValueAtTime(vol * 0.5, t); g.gain.exponentialRampToValueAtTime(0.001, t + len);
    n.connect(f).connect(g).connect(this.master); n.start(t, Math.random() * 1.5); n.stop(t + len + 0.02);
  }
  update(dt, indoor) {
    this.indoor += (indoor - this.indoor) * Math.min(1, dt * 3);
    this.outLp.frequency.value = 12000 - this.indoor * 10800;
    this.outGain.gain.value = this.diep ? 0 : 1 - this.indoor * 0.45;
    this._birdT -= dt;
    if (this._birdT <= 0 && (this.wet > 0.3 || this.donker)) this._birdT = 1; // vogels schuilen voor de regen en slapen 's nachts
    if (this._birdT <= 0) { this.chirp(); this._birdT = 0.4 + Math.random() * (Math.random() < 0.3 ? 4 : 1.6); }
  }
}

// korte geluidseffecten (opgewekt)
Sound.prototype.sfx = function (kind) {
  const c = this.ctx, t = c.currentTime;
  if (t - (this._last[kind] ?? -9) < 0.025) return; this._last[kind] = t; // tien keer tegelijk (alles in de verkoopkist) klinkt als een keer
  if (this.sample(kind)) return;
  const tone = (f0, f1, len, type = 'square', vol = 0.06, delay = 0) => {
    const o = c.createOscillator(), g = c.createGain(); o.type = type;
    o.frequency.setValueAtTime(f0, t + delay); o.frequency.exponentialRampToValueAtTime(f1, t + delay + len);
    g.gain.setValueAtTime(vol, t + delay); g.gain.exponentialRampToValueAtTime(0.0008, t + delay + len);
    o.connect(g).connect(this.master); o.start(t + delay); o.stop(t + delay + len + 0.02);
  };
  const noise = (len, freq, q = 1, vol = 0.3, type = 'bandpass', delay = 0) => {
    const n = c.createBufferSource(); n.buffer = this.noiseBuf; const f = c.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
    const g = c.createGain(); g.gain.setValueAtTime(vol, t + delay); g.gain.exponentialRampToValueAtTime(0.001, t + delay + len);
    n.connect(f).connect(g).connect(this.master); n.start(t + delay, Math.random()); n.stop(t + delay + len + 0.02);
  };
  // het grottenstelsel
  if (kind === 'zwiep') noise(0.13, 2600, 0.9, 0.55);
  if (kind === 'zwoesj') { noise(0.24, 1500, 0.9, 0.7); noise(0.13, 3000, 0.9, 0.5); }
  if (kind === 'raakhard') { noise(0.14, 480, 0.8, 1.7); noise(0.05, 2400, 1, 0.6); tone(200, 48, 0.17, 'square', 0.09); }
  if (kind === 'raak') { noise(0.09, 700, 0.8, 1.3); tone(240, 90, 0.1, 'square', 0.07); }
  if (kind === 'klonk') { tone(1320, 1240, 0.16, 'square', 0.035); tone(2090, 2010, 0.22, 'triangle', 0.05); noise(0.04, 3200, 1, 0.5); }
  if (kind === 'plop') { tone(520, 120, 0.16, 'triangle', 0.14); noise(0.12, 500, 0.8, 0.6); }
  if (kind === 'piep') { tone(2700, 3500, 0.07, 'triangle', 0.035); tone(3300, 2500, 0.08, 'triangle', 0.03, 0.08); }
  if (kind === 'au') { tone(330, 120, 0.2, 'sawtooth', 0.08); noise(0.1, 400, 0.8, 1); }
  if (kind === 'breek') { noise(0.18, 1900, 0.7, 0.9); noise(0.1, 480, 1, 1.1); tone(900, 300, 0.08, 'square', 0.03); }
  if (kind === 'hek') { for (let i = 0; i < 7; i++) { noise(0.05, 1500 + (i % 2) * 700, 3, 0.6, 'bandpass', i * 0.09); tone(150 - i * 6, 110, 0.06, 'square', 0.04, i * 0.09); } noise(0.2, 200, 0.8, 1.6, 'lowpass', 0.66); }
  if (kind === 'toet') { for (const d of [0, 0.2]) { tone(440, 436, 0.13, 'square', 0.05, d); tone(554, 550, 0.13, 'square', 0.04, d); } }
  // een joint: vloeitje, aansteker, trekken en uitblazen
  if (kind === 'draai') { for (let i = 0; i < 6; i++) noise(0.11, 3400 + (i % 3) * 700, 1.4, 0.16, 'bandpass', i * 0.2 + Math.random() * 0.06); }
  if (kind === 'vlam') { noise(0.03, 4200, 1.5, 0.5); noise(0.03, 3600, 1.5, 0.5, 'bandpass', 0.14); noise(0.4, 800, 0.6, 0.35, 'bandpass', 0.18); }
  if (kind === 'trek') { noise(0.8, 2600, 0.8, 0.1); for (let i = 0; i < 8; i++) noise(0.015, 5000, 2, 0.22, 'bandpass', 0.08 + i * 0.09 + Math.random() * 0.05); }
  if (kind === 'blaas') noise(1, 900, 0.6, 0.28);
  if (kind === 'hoe') { noise(0.12, 300, 1, 1.4); tone(140, 70, 0.1, 'triangle', 0.12); }
  else if (kind === 'water') { for (let i = 0; i < 5; i++) noise(0.08, 1800 + Math.random() * 1500, 2, 0.5, 'bandpass', i * 0.05); }
  else if (kind === 'plant') { tone(520, 780, 0.08, 'square', 0.04); }
  else if (kind === 'pop') { tone(400, 900, 0.09, 'square', 0.06); tone(900, 1300, 0.08, 'square', 0.05, 0.08); }
  else if (kind === 'coin') { tone(988, 988, 0.08, 'square', 0.05); tone(1318, 1318, 0.25, 'square', 0.05, 0.08); }
  else if (kind === 'scrub') { for (let i = 0; i < 4; i++) noise(0.09, 3000, 3, 0.4, 'bandpass', i * 0.11); }
  else if (kind === 'dust') { noise(0.15, 900, 0.6, 0.5, 'bandpass'); tone(600, 1200, 0.1, 'sine', 0.03); }
  else if (kind === 'cluck') { tone(700, 500, 0.06, 'sawtooth', 0.03); tone(760, 520, 0.07, 'sawtooth', 0.03, 0.09); }
  else if (kind === 'koe') { tone(118, 150, 0.35, 'sawtooth', 0.07); tone(150, 96, 0.8, 'sawtooth', 0.07, 0.3); tone(300, 190, 0.8, 'triangle', 0.04, 0.3); }
  else if (kind === 'geit' || kind === 'schaap') { const f = kind === 'geit' ? 430 : 300; for (let i = 0; i < 7; i++) tone(f + (i % 2) * 34 - i * 6, f - 14 - i * 6, 0.075, 'sawtooth', 0.045, i * 0.065); }
  else if (kind === 'varken') { for (const d of [0, 0.16, 0.38]) { noise(0.12, 420, 3, 0.9, 'bandpass', d); tone(130, 84, 0.12, 'sawtooth', 0.05, d); } }
  else if (kind === 'melk') { noise(0.16, 2600, 2.5, 0.35, 'bandpass'); tone(900, 1500, 0.1, 'sine', 0.02); }
  else if (kind === 'done') { [523, 659, 784, 1046].forEach((f, i) => tone(f, f, 0.12, 'square', 0.045, i * 0.08)); }
  else if (kind === 'bad') { tone(220, 160, 0.18, 'square', 0.05); }
  else if (kind === 'sleep') { [784, 659, 523, 392].forEach((f, i) => tone(f, f * 0.99, 0.35, 'triangle', 0.06, i * 0.3)); }
  else if (kind === 'type') this.stem(0);   // tikje per paar letters in een tekstvenster zonder spreker
  else if (kind === 'quest') { [523, 523, 523, 698, 880, 1046].forEach((f, i) => { tone(f, f, i > 2 ? 0.22 : 0.09, 'square', 0.045, [0, 0.1, 0.2, 0.3, 0.45, 0.6][i]); tone(f / 2, f / 2, 0.2, 'triangle', 0.06, [0, 0.1, 0.2, 0.3, 0.45, 0.6][i]); }); }
  else if (kind === 'sizzle') { noise(1.4, 5200, 0.8, 0.22, 'highpass'); }
  else if (kind === 'eat') { for (let i = 0; i < 3; i++) noise(0.07, 900, 1.5, 0.6, 'bandpass', i * 0.16); }
  else if (kind === 'bel') { tone(659, 655, 0.7, 'sine', 0.2); tone(1318, 1310, 0.4, 'sine', 0.05); tone(523, 520, 1.0, 'sine', 0.2, 0.42); tone(1046, 1040, 0.5, 'sine', 0.05, 0.42); }
  else if (kind === 'klok') { for (const q of [0, 1.1, 2.2]) for (const [f, v, l] of [[196, 0.16, 2], [392, 0.07, 1.4], [466, 0.06, 1.1], [588, 0.04, 0.8], [784, 0.03, 0.5]]) tone(f, f * 0.995, l, 'sine', v, q); } // de kerkklok in de verte
  else if (kind === 'app') { for (const q of [0, 0.16]) { tone(92, 90, 0.11, 'square', 0.035, q); } tone(1175, 1170, 0.12, 'sine', 0.07, 0.3); tone(1568, 1560, 0.22, 'sine', 0.07, 0.4); }
  else if (kind === 'burp') { tone(150, 70, 0.4, 'sawtooth', 0.07); tone(96, 60, 0.35, 'square', 0.04, 0.05); }
  else if (kind === 'wash') { noise(0.6, 400, 0.5, 0.4, 'lowpass'); }
};
// Een ster die op zijn plek valt: een tik en een helder klokje, per ster hoger en voller. De laatste die je krijgt (ook als dat de eerste of tweede is) maakt het akkoord af met een glinsterend loopje.
// Wordt los aangeroepen als hij gaat vallen (val) en als hij landt (ster), zie minigames.js. wacht = seconden later.
Sound.prototype.val = function (i) {
  const c = this.ctx, t = c.currentTime, n = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); n.buffer = this.noiseBuf; f.type = 'bandpass'; f.Q.value = 1.6;
  f.frequency.setValueAtTime(3400 + i * 500, t); f.frequency.exponentialRampToValueAtTime(900 + i * 200, t + 0.32); g.gain.setValueAtTime(0.001, t); g.gain.exponentialRampToValueAtTime(0.7, t + 0.28); g.gain.linearRampToValueAtTime(0, t + 0.34);
  n.connect(f).connect(g).connect(this.master); n.start(t, Math.random()); n.stop(t + 0.36);
};
const STERTOON = [783.99, 1046.5, 1318.51]; // G5, C6, E6
Sound.prototype.ster = function (i, laatste = false, wacht = 0) {
  this.resume(); const c = this.ctx, t = c.currentTime + wacht + 0.002, uit = c.createGain(), echo = c.createDelay(0.5), terug = c.createGain(); uit.gain.value = 0.5; echo.delayTime.value = 0.13; terug.gain.value = 0.26; uit.connect(this.master); uit.connect(echo); echo.connect(terug); terug.connect(this.master); terug.connect(echo);
  const toon = (f, v, len, at = 0, type = 'sine', van = f) => { const o = c.createOscillator(), g = c.createGain(), q = t + at; o.type = type; o.frequency.setValueAtTime(van, q); o.frequency.exponentialRampToValueAtTime(f, q + 0.03); g.gain.setValueAtTime(0.0001, q); g.gain.linearRampToValueAtTime(v, q + 0.003); g.gain.exponentialRampToValueAtTime(0.0005, q + len); o.connect(g).connect(uit); o.start(q); o.stop(q + len + 0.02); };
  const klok = (f, v, len, at) => { toon(f, v, len, at); toon(f * 2, v * 0.42, len * 0.6, at); toon(f * 3.01, v * 0.2, len * 0.35, at); toon(f * 5.4, v * 0.12, 0.07, at); };
  const f = STERTOON[i] || STERTOON[2]; toon(260, 0.2, 0.11, 0, 'triangle', 620); // de tik van het landen
  klok(f, 0.15 + i * 0.01, 0.75 + i * 0.2); if (i) toon(f / 2, 0.07, 0.5, 0, 'triangle');
  if (laatste) { for (const h of STERTOON) if (h !== f) klok(h, 0.07, 1.2, 0.015); [1568, 2093, 2637, 3136].forEach((h, k) => toon(h, 0.06 - k * 0.008, 0.45, 0.1 + k * 0.065)); }
  setTimeout(() => { uit.disconnect(); terug.disconnect(); echo.disconnect(); }, (wacht + 3) * 1000);
};
// Foutloos: na de drie sterren trekt er een regenboog overheen, met een snel loopje omhoog en een open akkoord dat blijft hangen.
Sound.prototype.perfect = function () {
  this.resume(); const c = this.ctx, t = c.currentTime + 0.002, uit = c.createGain(), echo = c.createDelay(0.5), terug = c.createGain(); uit.gain.value = 0.5; echo.delayTime.value = 0.17; terug.gain.value = 0.3; uit.connect(this.master); uit.connect(echo); echo.connect(terug); terug.connect(this.master); terug.connect(echo);
  const toon = (f, v, len, at, type = 'sine') => { const o = c.createOscillator(), g = c.createGain(), q = t + at; o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0.0001, q); g.gain.linearRampToValueAtTime(v, q + 0.004); g.gain.exponentialRampToValueAtTime(0.0005, q + len); o.connect(g).connect(uit); o.start(q); o.stop(q + len + 0.02); };
  [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66].forEach((f, i) => { toon(f, 0.13, 0.3, i * 0.055, 'triangle'); toon(f * 2, 0.05, 0.22, i * 0.055); }); // zeven kleuren, zeven tonen
  for (const [f, v] of [[523.25, 0.08], [783.99, 0.1], [1318.51, 0.12], [1567.98, 0.09], [2093, 0.06]]) { toon(f, v, 1.5, 0.42); toon(f * 2.01, v * 0.3, 0.7, 0.42); }
  [2637, 3136, 3520, 4186].forEach((f, k) => toon(f, 0.04 - k * 0.006, 0.4, 0.62 + k * 0.07)); setTimeout(() => { uit.disconnect(); terug.disconnect(); echo.disconnect(); }, 4000);
};
// Een lettergreepje van iemand die praat: een rond houten tikje, alsof je op een kleine marimba speelt. hz = hoe hoog zijn stem is
// (gesprek.js), 0 = de verteller, wat zachter. Bewust boven de 450 Hz, want lager geluid komt niet uit de luidspreker van een telefoon.
const WIJS = [1, 1.125, 1.25, 1, 1.5, 1.25, 0.8333, 1.125]; // tonen die bij elkaar passen, zodat een zin een wijsje wordt
Sound.prototype.stem = function (hz) {
  this.resume(); const c = this.ctx, t = c.currentTime + 0.002; if (t - (this._last.stem ?? -9) < 0.045) return; this._last.stem = t;
  this._wijs = ((this._wijs || 0) + 1 + Math.floor(Math.random() * 2)) % WIJS.length; const q = (hz ? 380 + hz * 0.95 : 700) * WIJS[this._wijs], vol = hz ? 0.17 : 0.1;
  const toon = (type, f, v, len) => { const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f * 1.04, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.015); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.003); g.gain.exponentialRampToValueAtTime(0.0006, t + len); o.connect(g).connect(this.master); o.start(t); o.stop(t + len + 0.01); };
  toon('triangle', q, vol, 0.085); toon('sine', q * 2, vol * 0.35, 0.05); toon('sine', q * 3.9, vol * 0.3, 0.016);
};
Sound.prototype.vacuum = function (on) {
  const c = this.ctx;
  if (!this._vac) {
    const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 118;
    const n = c.createBufferSource(); n.buffer = this.noiseBuf; n.loop = true;
    const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 900; f.Q.value = 0.8;
    const g = c.createGain(); g.gain.value = 0;
    o.connect(f); n.connect(f); f.connect(g).connect(this.master); o.start(); n.start();
    this._vac = g;
  }
  this._vac.gain.setTargetAtTime(on ? 0.05 : 0, c.currentTime, 0.08);
};
// kroegmuziek: een eigen walsje op de trekzak, met een hoempabas eronder
Sound.prototype.pub = function (k) {
  const c = this.ctx; if (!this._pub) { if (k <= 0) return; const g = c.createGain(), f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 2100; g.gain.value = 0; f.connect(g).connect(this.master); this._pub = { g, f, at: 0, i: 0 }; }
  const p = this._pub, t = c.currentTime; p.g.gain.setTargetAtTime(k, t, 0.25); if (k <= 0) return; if (p.at < t) p.at = t + 0.05;
  const N = (n) => 261.63 * 2 ** (n / 12), CH = [0, 0, 7, 7, 7, 7, 0, 0, 0, 0, 5, 5, 0, 7, 0, 0], MEL = [[4, 7, 12], [12, null, 7], [11, 9, 7], [5, null, null], [2, 5, 11], [11, null, 9], [7, 5, 2], [4, null, null], [4, 7, 12], [16, null, 12], [14, 12, 9], [9, null, null], [7, 12, 16], [14, 11, 7], [12, null, null], [12, 7, null]];
  while (p.at < t + 0.25) { const e = 60 / 156, bar = Math.floor(p.i / 3) % 16, q = p.i % 3, at = p.at, tone = (type, f, len, v) => { const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, at); g.gain.setValueAtTime(0.0001, at); g.gain.linearRampToValueAtTime(v, at + 0.03); g.gain.setValueAtTime(v, at + len * 0.7); g.gain.linearRampToValueAtTime(0.0001, at + len); o.connect(g).connect(p.f); o.start(at); o.stop(at + len + 0.02); };
    const root = CH[bar]; if (!q) tone('triangle', N(root - 24 + (bar % 2 ? 7 : 0)), e * 0.9, 0.5); else for (const n of root === 7 ? [-5, -1, 2] : root === 5 ? [-7, -3, 0] : [-5, 0, 4]) tone('triangle', N(n), e * 0.4, 0.09);
    const m = MEL[bar][q]; if (m !== null) { const l = MEL[bar][q + 1] === null ? 2 : 1; tone('sawtooth', N(m), e * l * 0.95, 0.075); tone('sawtooth', N(m) * 1.006, e * l * 0.95, 0.06); }
    p.i++; p.at += e; }
};
// hoog gegiechel van de kabouter
Sound.prototype.giggle = function (vol = 1) {
  if (this.sample('giechel', vol)) return;
  const c = this.ctx; [1180, 1420, 1250, 1500, 1320].forEach((f, i) => { const t = c.currentTime + i * 0.085, o = c.createOscillator(), g = c.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 0.72, t + 0.07); g.gain.setValueAtTime(0.09 * vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + 0.075); o.connect(g).connect(this.master); o.start(t); o.stop(t + 0.09); });
};
// losse noten voor de band in de studio
// Eigen opnames: zet een bestand in src/sounds/ en het vervangt vanzelf het opgewekte geluid met die naam.
// piano.m4a of gitaar.m4a = een C, wordt meegestemd; piano-E.m4a = precies die noot; zie DRUMS voor het drumstel (geknipt door scripts/drums.py).
// Met -2, -3 erachter (drums-s-2.m4a) komen de opnames om de beurt, zodat niet elke slag precies gelijk klinkt;
// verder elke naam uit sfx(), zoals coin.m4a of cluck.m4a.
// het drumstel: k bas, s snare, h hihat dicht, o hihat open, x crash, p splash, r ride, b bel van de ride, t tom, f vloertom.
// Zolang de opname nog niet geladen is, klinkt het opgewekte geluid dat er het meest op lijkt.
const DRUMS = { k: 'k', s: 's', h: 'h', o: 'h', x: 'x', p: 'x', r: 'h', b: 'h', t: 's', f: 'k' };
// stilte vooraan (die maakt m4a er soms zelf bij) overslaan, anders komt elke slag te laat
const startOf = (b) => { const d = b.getChannelData(0); let top = 0, i = 0; for (let j = 0; j < d.length; j++) top = Math.max(top, Math.abs(d[j])); while (i < d.length && Math.abs(d[i]) < top * 0.03) i++; return i < d.length ? Math.max(0, i / b.sampleRate - 0.002) : 0; };
const FILES = import.meta.glob('../sounds/*.{m4a,mp3,ogg,wav}', { eager: true, query: '?url', import: 'default' });
Sound.prototype.loadSamples = function () {
  this.samples = {}; this.starts = {}; this.turn = {};
  for (const [p, url] of Object.entries(FILES)) fetch(url).then((q) => q.arrayBuffer()).then((b) => this.ctx.decodeAudioData(b)).then((b) => { const name = p.split('/').pop().replace(/\.\w+$/, ''); this.starts[name] = startOf(b); this.samples[name] = b; }).catch(() => {});
};
// het zwaard in de grotten: elke vijand en elk voorwerp heeft een eigen klap (gemaakt met scripts/klapgeluid.py), steeds een tikje anders van toon
const KLAP = { zwaai: 'zwiep', 'zwaai-rond': 'zwoesj', 'klap-schild': 'klonk', 'klap-poort': 'klonk', 'klap-hendel': 'klonk', 'klap-licht': 'klonk', 'klap-kruik': 'breek', 'klap-muur': 'klonk', 'klap-wortels': 'hoe', 'klap-spore': 'plop' };
Sound.prototype.klap = function (naam, vol = 1, rate = 1) {
  const t = this.ctx.currentTime; if (t - (this._last[naam] ?? -9) < 0.03) return; this._last[naam] = t;
  if (!this.sample(naam, vol * 0.72, rate * (0.95 + Math.random() * 0.1))) this.sfx(KLAP[naam] || (naam.startsWith('einde') ? 'raakhard' : 'raak'));
};
Sound.prototype.sample = function (name, vol = 1, rate = 1) {
  if (!this.samples || !this.samples[name]) return false;
  const i = this.turn[name] = (this.turn[name] || 0) + 1, all = [name, `${name}-2`, `${name}-3`].filter((q) => this.samples[q]), pick = all[i % all.length], b = this.samples[pick];
  const n = this.ctx.createBufferSource(), g = this.ctx.createGain(); n.buffer = b; n.playbackRate.value = rate; g.gain.value = vol; n.connect(g).connect(this.master); n.start(0, this.starts[pick]);
  if (/^drums-[ho]$/.test(name)) { const t = this.ctx.currentTime, o = this._hat; if (o) { o.g.gain.setTargetAtTime(0, t, 0.02); o.n.stop(t + 0.15); } this._hat = name === 'drums-o' ? { n, g } : null; } // de hihat gaat dicht: de open slag stopt
  return true;
};
// het eigen drumstel, alleen voor de drumgame in de studio; het bandje, het dansen en de radio houden via note('drums') het opgewekte geluid
Sound.prototype.drumstel = function (k, vol = 1) { if (!this.sample(`drums-${k}`, vol)) this.note('drums', 0, DRUMS[k] || 'x', vol); };
// de vleugel in de studio: een melodietoon en/of een akkoord (midinoten). Opnames om de drie halve tonen (scripts/piano.py), de tonen ertussen
// worden een halve toon bijgestemd. Een nieuwe toon dempt de vorige en een nieuw akkoord het vorige, zoals bij het wisselen van het pedaal.
Sound.prototype.vleugel = function (m, chord, vol = 1) {
  const c = this.ctx, t = c.currentTime, old = this._vl || (this._vl = {});
  const hit = (part, list, v) => {
    for (const { n, g } of old[part] || []) { g.gain.setTargetAtTime(0, t, 0.09); n.stop(t + 0.6); }
    old[part] = [];
    for (const q of list) {
      const base = 59 + Math.round((q - 59) / 3) * 3, name = `vleugel-${base}`, b = this.samples && this.samples[name];
      if (!b) { this.note('piano', 440 * 2 ** ((q - 69) / 12), '', v); continue; } // nog niet geladen
      const n = c.createBufferSource(), g = c.createGain(); n.buffer = b; n.playbackRate.value = 2 ** ((q - base) / 12); g.gain.setValueAtTime(v, t); n.connect(g).connect(this.master); n.start(t, this.starts[name]); old[part].push({ n, g });
    }
  };
  if (chord) hit('chord', chord, vol * 0.42); if (m) hit('toon', [m], vol * 0.95);
};
Sound.prototype.note = function (kind, freq, k, vol = 1) {
  if (kind !== 'drums' && (this.sample(`${kind}-${k}`, vol) || this.sample(kind, vol, (freq || 261.63) / 261.63))) return;
  const c = this.ctx, t = c.currentTime, out = c.createGain(); out.gain.value = vol; out.connect(this.master);
  const osc = (type, f, vol, len, f1 = f, to = out) => { const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f1 !== f) o.frequency.exponentialRampToValueAtTime(f1, t + len * 0.6); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0006, t + len); o.connect(g).connect(to); o.start(t); o.stop(t + len + 0.02); };
  const hiss = (len, type, f, vol) => { const b = this._white || (this._white = (() => { const q = c.createBuffer(1, c.sampleRate, c.sampleRate), d = q.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return q; })()), n = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain(); n.buffer = b; fl.type = type; fl.frequency.value = f; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0006, t + len); n.connect(fl).connect(g).connect(out); n.start(t, Math.random() * 0.2, len); };
  if (kind === 'piano') { osc('triangle', freq, 0.22, 1.1); osc('sine', freq * 2, 0.07, 0.7); osc('sine', freq * 3, 0.025, 0.4); }
  else if (kind === 'gitaar') { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = 2; f.frequency.setValueAtTime(3200, t); f.frequency.exponentialRampToValueAtTime(700, t + 0.7); f.connect(out); osc('sawtooth', freq / 2, 0.1, 1.0, freq / 2, f); osc('sawtooth', freq / 2 * 1.006, 0.08, 1.0, freq / 2 * 1.006, f); osc('square', freq, 0.03, 0.5, freq, f); }
  else if (kind === 'drums') { if (k === 'k') { osc('sine', 150, 0.55, 0.28, 45); hiss(0.02, 'highpass', 2000, 0.1); } else if (k === 's') { hiss(0.17, 'highpass', 1400, 0.24); osc('triangle', 210, 0.2, 0.12, 140); } else if (k === 'h') hiss(0.06, 'highpass', 7500, 0.16); else hiss(0.9, 'highpass', 5000, 0.18); }
  else if (kind === 'tik') hiss(0.035, 'highpass', 6000, freq ? 0.05 : 0.025);
  else osc('triangle', freq, 0.06, 0.09, freq * 0.8);
};
// regen: ruis die aanzwelt; binnen doffer. Donder: lang laag gerommel, later als het onweer ver weg is.
Sound.prototype.rain = function (k, indoor) {
  const c = this.ctx; this.wet = k; if (!this._rain) { if (k <= 0) return; const n = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), b = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * 0.5; n.buffer = b; n.loop = true; f.type = 'lowpass'; g.gain.value = 0; n.connect(f).connect(g).connect(this.master); n.start(); this._rain = { f, g }; }
  this._rain.g.gain.setTargetAtTime(k * (indoor ? 0.09 : 0.13), c.currentTime, 0.3); this._rain.f.frequency.setTargetAtTime(indoor ? 700 : 3800, c.currentTime, 0.3);
};
Sound.prototype.thunder = function (delay) {
  if (this.sample('donder')) return;
  const c = this.ctx, t = c.currentTime + delay, n = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); n.buffer = this.noiseBuf; n.loop = true; f.type = 'lowpass'; f.frequency.setValueAtTime(420, t); f.frequency.exponentialRampToValueAtTime(70, t + 2.6);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(1.5 / (1 + delay * 0.6), t + 0.08); g.gain.linearRampToValueAtTime(0.5, t + 0.5); g.gain.linearRampToValueAtTime(0.8, t + 0.8); g.gain.exponentialRampToValueAtTime(0.001, t + 3); n.connect(f).connect(g).connect(this.master); n.start(t); n.stop(t + 3.1);
};
// feestmuziek van de buren: een dof dreunende beat met een baslijntje, gedempt door de muur
Sound.prototype.party = function (k, indoor) {
  const c = this.ctx; if (!this._pt) { if (k <= 0) return; const g = c.createGain(), f = c.createBiquadFilter(); f.type = 'lowpass'; g.gain.value = 0; f.connect(g).connect(this.master); this._pt = { g, f, at: 0, i: 0 }; }
  const p = this._pt, t = c.currentTime; p.g.gain.setTargetAtTime(k * 0.5, t, 0.4); p.f.frequency.setTargetAtTime(indoor ? 150 : 520, t, 0.4); if (k <= 0) return; if (p.at < t) p.at = t + 0.05;
  while (p.at < t + 0.25) { const e = 60 / 116 / 2, i = p.i++, at = p.at, tone = (type, a, b, len, v) => { const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(a, at); o.frequency.exponentialRampToValueAtTime(b, at + len); g.gain.setValueAtTime(v, at); g.gain.exponentialRampToValueAtTime(0.001, at + len); o.connect(g).connect(p.f); o.start(at); o.stop(at + len + 0.02); };
    if (i % 2 === 0) tone('sine', 130, 44, 0.2, 0.9); const n = [55, 55, 65.4, 49][(i >> 3) % 4]; if (i % 2 || i % 8 === 6) tone('sawtooth', n * (i % 4 === 3 ? 2 : 1), n, 0.18, 0.28); if (i % 16 > 11) tone('square', n * 6, n * 6, 0.1, 0.1); p.at += e; }
};
// ambience van het grottenstelsel: een eigen opname van een minuut (scripts/grotgeluid.py) die naadloos rondgaat
const GROTGELUID = new URL('../music/grot.m4a', import.meta.url).href, KOP = 1, LUS = 64; // een seconde voorloop, dan 64 seconden lus
Sound.prototype.grot = function (k) {
  const c = this.ctx; if (!this._gr) { if (k <= 0) return; const g = c.createGain(); g.gain.value = 0; g.connect(this.master); this._gr = { g, k: 0 }; const q = this._gr; fetch(GROTGELUID).then((r) => r.arrayBuffer()).then((b) => c.decodeAudioData(b)).then((b) => { const n = c.createBufferSource(); n.buffer = b; n.loop = true; n.loopStart = KOP; n.loopEnd = KOP + LUS; n.connect(g); n.start(0, KOP); }).catch(() => {}); }
  if (this._gr.k !== k) { this._gr.k = k; this._gr.g.gain.setTargetAtTime(k * 0.8, c.currentTime, k ? 1.2 : 0.4); }
};
