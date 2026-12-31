// Iedereen die langskomt: in Ezinge loop je gewoon achterom. Bezoekers komen onder de oprit vandaan, lopen langs de containers en
// de pergola de tuin in en gaan dezelfde weg terug. Af en toe (en vaker als het regent) bellen ze eerst netjes aan de voordeur;
// doet Frans niet open, dan lopen ze alsnog achterom. Wie iemand toevoegt, maakt een klasse die hiervan erft.
import { PPM, rng } from './pix.js';
import { inPlot, inBed } from './garden.js';
import { ACHTEROM, BRUG, VERHAAL, VRAGEN } from './verhalen.js';
import { vertel, knopen } from './vertel.js';
import { nameOf } from './gesprek.js';
import { portrait } from './portraits.js';

const POORT = [13.1, 47.4], IN = [13.1, 45]; // waar ze vandaan komen, en het eerste punt op de oprit (m)
const ST = 4;                                // het raster om een route te zoeken (px)
const BEL = 0.3, BEL_NAT = 0.75;             // kans dat iemand aanbelt in plaats van achterom te lopen: droog, en als het regent
const U = ['pastoor', 'wong'];              // tegen wie Frans u zegt
const GEDULD = 75, PAUZE = 20;               // wie er staat, maakt na zoveel minuten op de klok plaats als er iemand wacht; zo lang is de tuin daarna even leeg
const VRAAG = 2;                             // zoveel vragen kun je per bezoek stellen

// kortste weg over het erf van de oprit naar een plek, om alles heen wat in de weg staat en niet door de moestuin
export function route(g, to) {
  const f = g.floors[0], W = Math.ceil(f.w / ST), key = (a, b) => b * W + a, vrij = (x, y) => g._fits(f, x, y) && !((inPlot(Math.floor(x / PPM), Math.floor(y / PPM)) || inBed(Math.floor(x / PPM), Math.floor(y / PPM))));
  const s = [Math.round(IN[0] * PPM / ST), Math.round(IN[1] * PPM / ST)], tx = to[0] * PPM, ty = to[1] * PPM, prev = new Map([[key(...s), -1]]), q = [s]; let best = s, bd = 1e9;
  for (let i = 0; i < q.length; i++) {
    const [a, b] = q[i], d = Math.hypot(a * ST - tx, b * ST - ty); if (d < bd) { bd = d; best = q[i]; if (d < ST) break; }
    for (const [u, v] of [[0, -1], [1, 0], [-1, 0], [0, 1]]) { const k = key(a + u, b + v); if (!prev.has(k) && vrij((a + u) * ST, (b + v) * ST)) { prev.set(k, key(a, b)); q.push([a + u, b + v]); } }
  }
  const p = []; for (let c = key(...best); c !== -1; c = prev.get(c)) p.unshift([(c % W) * ST, Math.floor(c / W) * ST]);
  const zicht = (a, b) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 3); for (let i = 1; i < n; i++) if (!vrij(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n)) return false; return true; };
  const out = [p[0]]; for (let i = 0; i < p.length - 1;) { let j = p.length - 1; while (j > i + 1 && !zicht(p[i], p[j])) j--; out.push(p[j]); i = j; } // rechte stukken in plaats van trapjes
  return [POORT, ...out.map(([x, y]) => [x / PPM, y / PPM]), ...(bd < 16 ? [to] : [])];
}

export class Bezoeker {
  // key = naam in de stand en in bezoek.js, naam = zoals in portraits.js, plek = waar hij staat (m), speed = m per seconde
  constructor(game, { key, naam, plek, speed = 1.8, hoog = 34, ox = 9 }) {
    this.g = game; this.key = key; this.naam = naam; this.plaats = plek; this.speed = speed; this.hoog = hoog; this.ox = ox; // ox = het midden van het poppetje (px)
    this.mode = 'weg'; this.d = 0; this.weg = [POORT, plek]; this.len = 0; this.back = true; this.word = ''; this.wordT = 0;
  }
  get s() { return (this.g.state[this.key] ||= {}); }
  get here() { return this.mode === 'staat'; }
  get at() { // waar op de route
    let d = this.d; const r = this.weg;
    for (let i = 1; i < r.length; i++) { const [a, b] = [r[i - 1], r[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d <= l && l) return [a[0] + (b[0] - a[0]) * d / l, a[1] + (b[1] - a[1]) * d / l, b[1] - a[1], b[0] - a[0]]; d -= l; }
    const e = r[r.length - 1]; return [e[0], e[1], 0, 0];
  }
  ga(plek) { this.plaats = plek; this.weg = route(this.g, plek); this.len = this.weg.slice(1).reduce((n, b, i) => n + Math.hypot(b[0] - this.weg[i][0], b[1] - this.weg[i][1]), 0); }
  say(t, sec = 2.4) { this.word = t; this.wordT = sec; }
  night() { if (this.mode === 'deur') this.g.bell.ring = 0; this.mode = 'weg'; this.d = 0; this.wordT = 0; }

  // belt hij vandaag aan? Alleen wie Frans al kent, en één keer per dag
  belt() {
    const g = this.g, s = g.state, k = `deur:${this.key}`; if (!this.s.met || !this.s.tuin || s.today[k] || !this.bellen || g.floorIdx === 3 || g.floorIdx === 0) return false;
    const r = rng(s.day * 613 + this.key.length * 97 + this.key.charCodeAt(0)); for (let i = 0; i < 4; i++) r(); if (r() > (g.weather.k > 0.3 ? BEL_NAT : BEL)) return false;
    if (!g.bell.bezoek(this)) return false; s.today[k] = 1; return true;
  }
  // ---------- één tegelijk ----------
  // Er is nooit meer dan één dorpsgenoot op bezoek. Wie ook wil komen, wacht tot de ander helemaal weg is. Meneer Wong met een bestelling gaat voor
  get anderen() { const g = this.g; return [g.henk, g.politicus, g.pastoor, g.activist, g.kwame, g.wong, g.buur].filter((v) => v && v !== this); }
  get bezig() { return this.mode !== 'weg'; }
  get wil() { return this.due && !this.g.state.today[`plaats:${this.key}`]; }
  get spoed() { return false; }
  get vrij() { const s = this.g.state; return !this.anderen.some((v) => v.bezig || (v.spoed && !this.spoed)) && (this.spoed || s.time - (s.today.bezoekT ?? -999) >= PAUZE); }
  // hoort hij er nu te zijn, en mag het ook?
  get mag() {
    if (!this.wil) return false; if (!this.bezig) return this.vrij; if (this.mode !== 'staat') return true;
    const s = this.g.state, t = s.time - (this.sinds ??= s.time), wacht = this.anderen.filter((v) => v.wil); if (this.spoed || !wacht.length || t < (wacht.some((v) => v.spoed) ? 5 : GEDULD)) return true;
    s.today[`plaats:${this.key}`] = 1; return false;
  }
  // lopen: due = hoort hij er nu te zijn? tekst = de melding als hij eraan komt
  loop(dt, due, tekst) {
    const g = this.g, garden = g.floorIdx === 0; if (this.bezig) g.state.today.bezoekT = g.state.time; if (this.mode !== 'staat') this.sinds = undefined;
    if (this.mode === 'binnen') { if (!due) this.mode = 'weg'; return; } // hij staat bij Frans in de gang
    if (this.mode === 'deur') { if (g.bell.waiting) return; this.mode = 'weg'; }
    if (due) {
      if (this.mode === 'weg') {
        if (this.belt()) { this.mode = 'deur'; return; }
        this.ga(this.kies ? this.kies() : this.plaats); this.d = garden ? 0 : this.len; this.mode = 'komt'; if (garden && g.regina._calm()) g.hud.msg(tekst, 2);
      }
      if (this.mode !== 'staat') { this.d = Math.min(this.len, this.d + this.speed * dt); this.mode = this.d < this.len ? 'komt' : 'staat'; }
    } else if (this.mode !== 'weg') { this.d -= this.speed * dt; this.mode = this.d <= 0 || !garden ? 'weg' : 'gaat'; }
    if (this.mode === 'komt' || this.mode === 'gaat') { const [, , dy, dx] = this.at, up = this.mode === 'komt' ? dy : -dy; if (Math.abs(up) > Math.abs(dx) * 0.5) this.back = up < 0; } else this.back = false;
  }
  // I = { sta, praat, knip, heen: [2], terug: [2] }
  beeld(I, tempo = 5) {
    const t = this.g.t, f = Math.floor(t * tempo) % 2, m = this.g.hud.menus.praat; if (this.mode === 'komt' || this.mode === 'gaat') return (this.back ? I.heen : I.terug)[f];
    return (this.wordT > 0 || m.talks(nameOf(portrait(this.naam)))) && Math.floor(t * 7) % 2 ? I.praat : t % 3.7 < 0.15 ? I.knip || I.sta : I.sta;
  }
  teken(im, ox) { const [mx, my] = this.at, x = Math.round(mx * PPM) - ox, y = Math.round(my * PPM) - im.height; return { base: my * PPM, z: 1, sh: { img: im, x, y }, drawFn: (c, cx, cy) => c.drawImage(im, x - cx, y - cy) }; }
  get zichtbaar() { return /^(komt|staat|gaat)$/.test(this.mode) && this.g.floorIdx === 0; }
  bubble(ctx) { if (this.wordT > 0 && this.zichtbaar && this.g.phase === 'play') { const [x, y] = this.at; this.g.high.bubble(ctx, this.word, x * PPM, y * PPM - this.hoog, this.wordT); } }

  // ---------- praten ----------
  // Frans draait zich naar wie er praat
  kijk() { if (!this.here || this.g.floorIdx !== 0) return; const p = this.g.player, [x, y] = this.at, dx = x * PPM - p.x, dy = y * PPM - p.y; p.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up'; }
  // Het gesprek van vandaag: de eerste keer over achterom lopen, daarna om en om een hoofdstuk van zijn verhaal en een praatje.
  // praatje = [tekst, [[keuze, antwoord], ...]], klaar(soort) = na afloop, extra = wat Frans aan het eind nog kan doen
  bezoek({ praatje, voor = null, klaar, dag, extra = () => [] }) {
    const m = this.s, k = this.key, lijst = VERHAAL[k] || [], h = m.hfst || 0, nieuw = !m.met, wil = h < lijst.length && (m.beurt || 0) % 2 === 0;
    const soort = nieuw ? 'nieuw' : voor ? 'voor' : wil ? 'verhaal' : 'praatje', brug = !nieuw && BRUG[k][0], roep = !nieuw && m.tuin && !voor ? this.g.karakter.opmerking(k) : null, begin = roep ? [...knopen(roep), ...(brug ? [brug] : [])] : m.tuin ? [] : [...(ACHTEROM[k] || []), ...(brug ? [brug] : [])];
    this.kijk(); this.wordT = 0; this.af = false; this.einde = { dag, extra, over: nieuw ? 0 : VRAAG };
    vertel(this.g, this.naam, m, [...begin, ...(soort === 'verhaal' ? lijst[h] : knopen(voor || praatje))], () => {
      m.tuin = 1; if (!this.af) { this.af = true; if (!nieuw) m.beurt = (m.beurt || 0) + 1; if (soort === 'verhaal') m.hfst = h + 1; klaar(soort); }
      return this.slot();
    });
  }
  // Na het laatste antwoord komen de keuzes nooit zomaar uit de lucht vallen: eerst 'Verder', dan vraagt hij zelf of er nog iets is.
  // Valt er niets meer te doen of te vragen, dan is er alleen het afscheid
  slot(n = 1) { return this.einde.extra().length || this.vraagt ? [{ label: 'Verder', fn: () => this.rond(n) }] : [this.doei()]; }
  get vraagt() { return this.einde.over > 0 && this.vragen().length > 0; }
  doei(nee = '') { return { label: nee + this.einde.dag, fn: () => { this.af = false; this.g.saver.soon(); this.dag(); } }; }
  brug(n) { return BRUG[this.key][n]; }
  rond(n) {
    const o = this.einde.extra(), u = U.includes(this.key) ? 'u' : 'je'; if (this.vraagt) o.push({ label: o.length ? `Mag ik ${u} iets vragen?` : `Ja, ik wil ${u} iets vragen`, fn: () => this.vraag() });
    vertel(this.g, this.naam, this.s, [this.brug(n, o)], () => [...o, this.doei('Nee hoor. ')]);
  }
  vraag() {
    const m = this.s, k = this.key, kies = this.vragen().slice(0, 3).map((i) => ({ label: VRAGEN[k][i][0], fn: () => { this.einde.over--; (m.vr ||= []).push(i); vertel(this.g, this.naam, m, VRAGEN[k][i][1], () => this.slot(2)); } }));
    vertel(this.g, this.naam, m, ['Natuurlijk. Wat wil je weten?'], () => [...kies, ...(kies.length < 3 ? [{ label: 'Laat maar', fn: () => this.rond(2) }] : [])]);
  }
  get verhaal() { return VERHAAL[this.key] || []; }
  vragen() { const m = this.s; return (VRAGEN[this.key] || []).map((_, i) => i).filter((i) => !(m.vr || []).includes(i)); }
  dag() {}
}
