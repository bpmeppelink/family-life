// Wiet verkopen aan buurman Manny: het loont, maar hij neemt per dag maar een paar zakjes. Wie elke dag alles verkoopt, valt op,
// en dan staat agent Wiersma voor de deur (de inval in drama.js). Knop in de rugzak bij Wiet en bij alles waar wiet in zit.
import { ITEMS, RECIPES, amount } from './items.js';

export const PER_DAG = 3, PRIJS = 30; // zakjes per dag, munten per zakje
const LET_OP = 4, GEVAAR = 6, MAX = 12, RUST = 8; // opval: elk verkocht zakje telt voor een, elke nacht gaat er een af. RUST = dagen na een inval zonder nieuwe tip
export const isWiet = (k) => k === 'wiet' || !!(RECIPES[k] && RECIPES[k].high);
export const mannyPrijs = (k) => (k === 'wiet' ? PRIJS : ITEMS[k].price);

export class Handel {
  constructor(game) { this.g = game; }
  get s() { const s = this.g.state; return (s.handel ||= { opval: 0, tip: 0, vrij: 0 }); }
  get over() { return PER_DAG - (this.g.state.today.manny || 0); }
  get stand() { const n = this.s.opval; return n >= GEVAAR ? 'Maar kijk uit, het hele dorp praat over jouw tuin. De politie kan elke dag voor je deur staan.' : n >= LET_OP ? 'Er wordt in het dorp wel al over gepraat, man.' : 'Niemand heeft iets door, man.'; }
  // k = wat je aanbiedt
  open(k) {
    const g = this.g, s = g.state, h = s.time / 60, nee = (t) => g.hud.msg(t, 3.5);
    if (!s.bag[k]) return; if (g.caves.in || g.pub.in || g.party.in) return nee('Hier heb je geen bereik. Straks, thuis.'); if (g.drama.hot) return nee('Nu even niet! Er is iets aan de hand.');
    if ((s.weg || {}).manny > s.day) return nee('Manny neemt niet op. Hij is nog een paar dagen boos op je.');
    if (h < 9 || h >= 23) return nee('Manny slaapt. Probeer het tussen 9 uur \'s ochtends en 11 uur \'s avonds.');
    if (this.over <= 0) return nee('Manny: Ho, man. Drie per dag is mijn max. Van de dokter. Nou ja, van mezelf. Morgen weer!');
    const n = Math.min(this.over, s.bag[k]), p = mannyPrijs(k), knop = (q) => ({ label: `${q === 1 ? 'Eén' : q === 2 ? 'Twee' : 'Drie'} voor ${q * p} munten`, fn: () => this.verkoop(k, q) });
    g.drama.ask('Manny', `Hé man. Ik kan vandaag nog ${this.over === 1 ? 'één ding' : `${this.over} dingen`} van je gebruiken. Geef het maar over de heg.\n${this.stand}`, [knop(n), ...(n > 1 ? [knop(1)] : []), { label: 'Toch niet' }]);
  }
  verkoop(k, n) {
    const g = this.g, s = g.state, m = this.s, was = m.opval; n = Math.min(n, this.over, s.bag[k] || 0); if (n <= 0) return;
    s.bag[k] -= n; if (!s.bag[k]) delete s.bag[k]; const geld = n * mannyPrijs(k); s.coins += geld; s.today.manny = (s.today.manny || 0) + n; m.opval = Math.min(MAX, m.opval + n);
    g.sound.sfx('coin'); g._gain(3 * n); g.hud.say(`Manny: ${n === 1 ? 'Relaxed, man.' : 'Topspul, man. Je bent een kunstenaar.'}\nJe krijgt ${geld} munten voor ${amount(n, k)}.`);
    if (was < GEVAAR && m.opval >= GEVAAR) g.hud.say('Sem: Frans! Iedereen heeft het over jouw tuin. Agent Wiersma vroeg al waar je woont. Verkoop maar even niks!');
    else if (was < LET_OP && m.opval >= LET_OP) g.hud.say('Anita: Het ruikt zo bijzonder bij jullie in de straat, Frans. Ik ben niet de enige die het merkt, hoor.');
    g.saver.soon();
  }
  // elke nacht zakt de aandacht wat, behalve als Frans een rugzak vol wiet bewaart voor de kabouters (kroegdeal.js). Is het te veel geweest, dan krijgt de politie misschien een tip
  night() {
    const s = this.g.state, m = this.s, was = m.opval, geur = this.g.pub.deal.geur(); m.tip = m.opval >= GEVAAR && s.day >= m.vrij && Math.random() < 0.1 * (m.opval - GEVAAR + 2) ? s.day : 0; m.opval = Math.max(0, Math.min(MAX, m.opval - 1 + geur));
    if (!geur) return []; if (was < GEVAAR && m.opval >= GEVAAR) return ['Sem appt: Frans, ik ruik je rugzak tot in de klas! Agent Wiersma vroeg waar het vandaan kwam. Doe er snel iets mee!'];
    return was < LET_OP && m.opval >= LET_OP ? ['Anita appt: Het ruikt zo sterk bij jullie, Frans. Heb je soms iets in je rugzak zitten?'] : [];
  }
  get inval() { return this.s.tip === this.g.state.day; }
  naInval() { const m = this.s; m.opval = 0; m.tip = 0; m.vrij = this.g.state.day + RUST; }
}
