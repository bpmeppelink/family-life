// Geluid van Staalstorm: eigen opnames uit scripts/staalgeluid.py en muziek uit scripts/kommandomuziek.py. Elk geluid krijgt zijn eigen tijd mee.
import { FlipGeluid } from './flippergeluid.js';
const M = (n, lus) => ({ url: n, kop: 0.5, lus }), MUZIEK = {
  mars: M(new URL('../music/kommando-1.m4a', import.meta.url).href, 52.6829), baas: M(new URL('../music/kommando-baas.m4a', import.meta.url).href, 33.1034), menu: M(new URL('../music/kommando-menu.m4a', import.meta.url).href, 17.1429), winst: M(new URL('../music/kommando-winst.m4a', import.meta.url).href, 13.3333),
  haven: M(new URL('../music/kommando-2.m4a', import.meta.url).href, 55.3846), valk: M(new URL('../music/kommando-valk.m4a', import.meta.url).href, 42.6667),
  kloof: M(new URL('../music/kommando-3.m4a', import.meta.url).href, 51.4286), trein: M(new URL('../music/kommando-trein.m4a', import.meta.url).href, 44.6512),
};
const STAAL = Object.fromEntries(Object.entries(import.meta.glob('../sounds/staal/*.m4a', { eager: true, query: '?url', import: 'default' })).map(([k, url]) => ['s_' + k.split('/').pop().slice(0, -4), { url }]));
const MV = 1.05; // hoe hard de muziek staat naast de schoten
const kies = (l) => l[Math.floor(Math.random() * l.length)];
export class KomGeluid extends FlipGeluid {
  constructor(c, uit, muziek) { super(c, uit, muziek, { ...MUZIEK, ...STAAL }); this.mv.gain.value = MV; this.bezig = {}; this.pers.threshold.value = -12;
    const v = c.createGain(), k = c.createWaveShaper(), n = 1025; v.gain.value = 0.42; k.curve = Float32Array.from({ length: n }, (_, i) => { const x = (i / (n - 1)) * 4 - 2, a = Math.abs(x); return Math.sign(x) * (a < 0.6 ? a : 0.6 + 0.35 * Math.tanh((a - 0.6) / 0.35)); }); this.pers.disconnect(); this.pers.connect(v).connect(k).connect(uit); this.mv.disconnect(); this.mv.connect(v); } // zachte begrenzer: grote klappen kraken niet, en de muziek gaat om de compressor heen zodat schoten haar niet wegdrukken
  // eerst de geluiden, de muziek komt per nummer binnen: alles tegelijk uitpakken is te zwaar voor een telefoon
  async laad() { await Promise.all(Object.keys(STAAL).map((k) => this.haal(k))); }
  haal(k) { return this.bezig[k] ||= (async () => { for (let i = 0; i < 3 && !this.buf[k]; i++) try { const a = await fetch(this.lijst[k].url); if (!a.ok) throw new Error(k); this.buf[k] = await this.c.decodeAudioData(await a.arrayBuffer()); } catch { await new Promise((ok) => { setTimeout(ok, 700); }); } if (!this.buf[k]) delete this.bezig[k]; })(); }
  async vast(l) { for (const k of Object.keys(MUZIEK)) if (!l.includes(k) && k !== 'menu' && k !== this.wil) { delete this.buf[k]; delete this.bezig[k]; } for (const k of l) await this.haal(k); } // alleen de nummers van deze missie blijven in het geheugen
  muziek(k, t = this.c.currentTime) { super.muziek(k, t); if (k && this.muz && !this.buf[k]) this.haal(k).then(() => { if (this.wil === k && !this.nu && this.muz) super.muziek(k); }); }
  zet(aan) { const k = this.wil; if (!aan) { this.muziek(''); this.wil = k; this.muz = false; } else { this.muz = true; this.muziek(k); } }
  sp(t, n, vol = 0.5, toon = 1, op = 0) { const b = this.buf['s_' + n]; if (!b) return; const s = this.c.createBufferSource(), g = this.c.createGain(); s.buffer = b; s.playbackRate.value = toon; g.gain.value = vol; s.connect(g).connect(this.pers); s.start(t + op); }
  zeg(t, n, vol = 0.75, op = 0) { this.sp(t, 'o_' + n, vol, 1, op); this.mv.gain.setTargetAtTime(MV * 0.5, t + op, 0.05); this.mv.gain.setTargetAtTime(MV, t + op + 1, 0.3); } // de muziek duikt even weg voor de omroep
  rijd(v, t = this.c.currentTime) { // doorlopend: v = [motor 0..1, toerental, rupsen 0..1, drones 0..1, rotor 0..1, toerental]
    if (!this.lopend) { if (!['motor', 'rups', 'drone', 'rotor'].every((n) => this.buf['s_' + n])) return; this.lopend = ['motor', 'rups', 'drone', 'rotor'].map((n) => { const s = this.c.createBufferSource(), g = this.c.createGain(), b = this.buf['s_' + n]; s.buffer = b; s.loop = true; s.loopStart = 0.06; s.loopEnd = b.duration - 0.06; g.gain.value = 0; s.connect(g).connect(this.pers); s.start(t); return { s, g }; }); }
    const [m, r, d, h] = this.lopend; h.g.gain.setTargetAtTime((v[4] || 0) * 0.42, t, 0.12); h.s.playbackRate.setTargetAtTime(v[5] || 1, t, 0.2); m.g.gain.setTargetAtTime(v[0] * 0.3, t, 0.08); m.s.playbackRate.setTargetAtTime(v[1], t, 0.15); r.g.gain.setTargetAtTime(v[2] * 0.34, t, 0.06); d.g.gain.setTargetAtTime(v[3] * 0.1, t, 0.1);
  }
  stop() { if (this.lopend) this.lopend.forEach((l) => l.s.stop(this.c.currentTime + 0.1)); super.stop(); }
  fx(k, d = {}, t = this.c.currentTime) {
    if (t - (this.laatst[k] ?? -9) < 0.03) return; this.laatst[k] = t; const w = (a = 0.06) => 1 + (Math.random() - 0.5) * 2 * a, S = (n, v, r = 1, op = 0) => this.sp(t, n, v, r, op);
    const D = {
      begin: () => S('laden', 0.7), start: () => this.zeg(t, d.nr ? 'start' + (d.nr + 1) : 'start', 0.8, 0.35), brom: () => S('brom', 0.5, w(0.05)), duik: () => S('duik', 0.95), snip: () => S('snip', 0.75, w(0.04)), jet: () => S('jet', 0.95, w(0.05)), hoorn: () => S('hoorn', 0.8), rem: () => S('rem', 0.55), stoom: () => S('stoom', 0.6, w()), claxon: () => S('claxon', 0.6), vlammen: () => S('vlammen', 0.7, w()), spring: () => S('spring', 0.4, w()), land: () => S('land', 0.35, w()),
      schot: () => { ({ K: () => S('geweer', 0.36, w(0.04)), M: () => S(kies(['mg1', 'mg2', 'mg3']), 0.29, w(0.05)), H: () => S('hagel', 0.58, w(0.03)), V: () => S('raket', 0.43, w()), P: () => S('vlam', 0.29, w(0.15)), T: () => S('zwaarmg', 0.32, w(0.05)) })[d.w]?.(); },
      raak: () => (d.s === 'tank' || d.s === 'nest' || d.s === 'baas' ? S(kies(['plaat1', 'plaat2']), 0.2, w(0.14)) : S('vlees', 0.4, w(0.1))), ketst: () => S(kies(['ketst1', 'ketst2']), 0.3, w(0.14)), pik: () => S('mes', 0.6, w()), schildstuk: () => S('breek', 0.45, 1.3),
      weg: () => { if (d.s === 'kraai' || d.s === 'rat') S('klein', 0.4, 1.2); else if (d.s !== 'vat' && d.s !== 'mijn' && d.s !== 'tank') S(kies(['gil1', 'gil2', 'gil3', 'gil4']), 0.34, w(0.12)); },
      knal: () => ({ klein: () => S('klein', 0.55, w(0.1)), groot: () => S(kies(['groot1', 'groot2']), 0.75, w(0.08)), reus: () => S('reus', 0.95, w(0.05)) })[d.soort]?.(),
      combo: () => { S('laden', 0.4, 1.25); this.bel(t + 0.05, { 2: 76, 4: 81, 8: 88 }[d.m] || 76, 0.07, 0.4); }, slot: () => S('sirene', 0.3), verder: () => this.zeg(t, 'ga', 0.8), ga: () => S('piep', 0.35), baas: () => { S('sirene', 0.55); this.zeg(t, { heli: 'heli', trein: 'trein' }[d.soort] || 'baas', 0.85, 0.7); }, gil: () => S(kies(['gil1', 'gil3', 'gil4']), 0.28, w(0.12)), gil2: () => S(d.heli ? 'sirene' : 'brul', d.heli ? 0.5 : 0.75),
      piep: () => S('piep', 0.4, 1.3), piepje: () => S('piep', 0.4, 1.6), laad: () => S('laden', 0.5), kras: () => S('plaat1', 0.3), stuit: () => S('ketst1', 0.16, 0.7), vgooi: () => S('gooi', 0.4), raket: () => S('raket', 0.6, w()), stoot: () => S('plaat2', 0.5, 0.8), leeg: () => S('laden', 0.4, 1.3), op: () => S('laden', 0.5, 0.85), tik: () => S('piep', 0.35), gooi: () => S('gooi', 0.6, w()),
      wagenspring: () => S('raket', 0.35, 1.3), instap: () => { S('laden', 0.6, 0.7); S('brul', 0.35, 1.5, 0.1); }, vschot: () => S('vijand', 0.4, w(0.08)), baasdood: () => { S('reus', 1); S('breek', 0.8, 0.8, 0.1); }, baasweg: () => { S('reus', 1, 0.8); S('reus', 0.8, 1.1, 0.35); S('breek', 0.7, 0.7, 0.2); }, breek: () => { S('breek', 0.9); S('groot1', 0.7); },
      kanon: () => S('kanon', d.baas ? 1 : 0.6, d.baas ? 0.92 : w()), mortier: () => { S('mortier', 0.6, w()); S('fluit', 0.28, w(0.08), 0.75); }, bonk: () => { S('groot2', 0.5, 0.7); S('plaat1', 0.7, 0.5); }, wagenraak: () => S('plaat1', 0.6, 0.7), wagenstuk: () => { S('breek', 0.7); S('reus', 0.6); },
      vrij: () => { S('pakken', 0.4); this.sp(t, 'o_vrij', 0.55, w(0.12), 0.15); }, leven: () => { this.zeg(t, 'leven', 0.8); [76, 81, 88].forEach((n, i) => this.bel(t + i * 0.08, n, 0.09)); }, wapen: () => { S('pakken', 0.7); this.zeg(t, d.w, 0.85, 0.12); }, lekker: () => { S('pakken', 0.35, 1.3); this.bel(t, 88, 0.06, 0.3); },
      dood: () => S('dood', 0.75), terug: () => S('laden', 0.6), verloren: () => this.zeg(t, 'verloren', 0.85, 0.5), gewonnen: () => this.zeg(t, 'winst', 0.9, 0.3), tel: () => { S('laden', 0.4, 1 + d.i * 0.06); this.bel(t, 72 + d.i * 3, 0.07, 0.4); }, huls: () => S('huls', 0.12, w(0.15)),
    };
    D[k]?.();
  }
}
