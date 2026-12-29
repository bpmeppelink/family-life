// De klikgeluidjes van menu's en knoppen: hout, papier en een plopje, opgewekt in de browser en bewust zachter dan de geluiden uit het spel.
// Vervangen kan ook hier: zet een opname in src/sounds/ met de naam klik-<soort>, zoals klik-dicht.m4a.
import { Sound } from './sound.js';

// vakjes naast elkaar klinken als een ladder zonder valse noten, zodat rondklikken een wijsje wordt
const LADDER = [0, 2, 4, 7, 9, 12, 14, 16, 19];
const up = (n) => 2 ** (LADDER[((n % 9) + 9) % 9] / 12);

// soort: tik (knop), kies (vakje, n = plek), blad (tabblad), open, dicht, pak (gereedschap, n = plek), weg (tekst wegtikken), aan, uit, deur, niveau
Sound.prototype.klik = function (soort, n = 0) {
  this.resume(); if (this.sample(`klik-${soort}`)) return;
  const c = this.ctx, t0 = c.currentTime + 0.003;
  // toon die in een paar duizendsten opkomt (anders kraakt hij) en wegsterft; f1 = waar hij naartoe glijdt
  const toon = (f0, f1, len, vol, at = 0, type = 'sine') => { const o = c.createOscillator(), g = c.createGain(), t = t0 + at; o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + len * 0.7); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.003); g.gain.exponentialRampToValueAtTime(0.0006, t + len); o.connect(g).connect(this.master); o.start(t); o.stop(t + len + 0.02); };
  const ruis = (f0, f1, len, vol, at = 0, q = 1) => { const b = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), t = t0 + at; b.buffer = this._wit ||= wit(c); f.type = 'bandpass'; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + len); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(0.02, len * 0.25)); g.gain.exponentialRampToValueAtTime(0.0006, t + len); b.connect(f).connect(g).connect(this.master); b.start(t, Math.random() * 0.4, len + 0.05); };
  const hout = (f, vol, at = 0) => { toon(f * 1.25, f, 0.075, vol, at); toon(f * 2.76, f * 2.7, 0.03, vol * 0.35, at); ruis(2600, 1800, 0.012, vol * 0.8, at); }; // tokje van een houten blokje
  if (soort === 'tik') hout(n ? 620 : 520, 0.13);
  else if (soort === 'kies') { const f = 440 * up(n); toon(f, f, 0.13, 0.085, 0, 'triangle'); toon(f * 2, f * 2, 0.06, 0.03); ruis(3200, 2400, 0.012, 0.07); }
  else if (soort === 'blad') { ruis(1500, 5200, 0.11, 0.1, 0, 0.8); hout(430, 0.08, 0.075); }
  else if (soort === 'open') { ruis(900, 3400, 0.12, 0.07, 0, 0.8); hout(392, 0.11, 0.03); hout(587, 0.11, 0.1); }
  else if (soort === 'dicht') { toon(760, 250, 0.1, 0.15); hout(294, 0.14, 0.085); }
  else if (soort === 'pak') { const f = 330 * up(n); hout(f, 0.12); toon(f * 2, f * 2, 0.09, 0.025, 0.02, 'triangle'); }
  else if (soort === 'weg') toon(560, 380, 0.06, 0.07);
  else if (soort === 'aan') { hout(440, 0.1); hout(660, 0.11, 0.08); }
  else if (soort === 'uit') { hout(660, 0.1); hout(440, 0.11, 0.08); }
  else if (soort === 'deur') { ruis(2400, 1600, 0.02, 0.12); hout(210, 0.12, 0.03); toon(120, 62, 0.16, 0.16, 0.3); ruis(700, 300, 0.07, 0.14, 0.3); }
  else if (soort === 'niveau' && t0 - (this._last.niveau ?? -9) > 1) { this._last.niveau = t0; // na het deuntje van een opdracht, niet erdoorheen
    const at = Math.max(0, (this._last.quest ?? -9) + 0.95 - t0);
    [523.3, 659.3, 784, 1046.5, 1318.5].forEach((f, i) => { toon(f, f, i > 3 ? 0.7 : 0.2, 0.075, at + i * 0.085, 'triangle'); toon(f * 2, f * 2, i > 3 ? 0.5 : 0.12, 0.022, at + i * 0.085); });
    for (const f of [261.6, 392]) toon(f, f, 0.8, 0.05, at + 0.34, 'triangle');
  }
};
const wit = (c) => { const b = c.createBuffer(1, c.sampleRate * 0.6, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; };
