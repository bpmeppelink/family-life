// De grote partij: de kabouters kopen één keer Hans zijn hele voorraad wiet, voor meer dan Manny geeft.
// Nu alles verkopen of eerst doorsparen? Doorsparen levert meer op, maar een volle rugzak ruikt het hele dorp (geur() telt mee in handel.js) en dan kan de politie komen.
// In de kroeg zelf gaat nooit iets mis; het gevaar is alleen boven. state.gnome.deal = { dag, klaar, n, geld }
import { PRIJS as MANNY } from './handel.js';

export const PRIJS = 50, MAX = 40, RUIKT = 20; // munten per zakje, hoeveel er in de kelder past, en vanaf hoeveel zakjes je rugzak ruikt
const zak = (n) => (n === 1 ? 'één zakje' : `${n} zakjes`);
// waar Toon en Knor het na de verkoop over hebben
export const NA = {
  Toon: [['De kelder ligt vol, dankzij jou. We hebben genoeg tot 1954. En ja, dat is al geweest. Knor heeft het uitgerekend.', [['Dan is het goed', 'Heel goed. Niemand weet waarom, maar heel goed.'], ['Koop je nog wat bij?', 'Nee jongen, er past niks meer bij. Manny wil vast nog wel.']]]],
  Knor: [['Jouw wiet, Hans. Ik nam één trek en ik snapte mijn eigen zin. Toen was ik hem weer kwijt.', [['Wat jammer', 'Welnee. Ik heb er nu tijd en wiet genoeg voor.'], ['Schrijf hem dan op', 'Dat heb ik gedaan. Op een vloeitje.']]]],
};

export class KroegDeal {
  constructor(pub) { this.p = pub; this.g = pub.g; }
  get s() { return this.p.s.deal; }
  get klaar() { return !!(this.s && this.s.klaar); }
  get open() { return !!this.s && !this.s.klaar; } // Hans kent het aanbod en heeft nog niet verkocht
  get heb() { return this.g.state.bag.wiet || 0; }
  // hoeveel aandacht de voorraad per nacht trekt; alleen zolang Hans voor de kabouters spaart, want dan is hij gewaarschuwd
  geur() { return this.open && this.heb >= RUIKT ? 2 : 0; }
  ask(t, o) { this.p.ask('Toon', t, o); }

  // Toon begint er zelf over, de eerste keer dat je hem aanspreekt
  begin() {
    const m = this.p.s, aanbod = () => this.ask('Zeg Hans, even iets ernstigs. Onze wiet is bijna op. Knor geeft de mollen de schuld. Maar het is gewoon Knor.', [{ label: 'Ik kweek zelf wiet', fn: () => this.prijs('Dat weten we. Bertus staat er de hele dag naast.') }, { label: 'Kan ik iets doen?', fn: () => this.prijs('Ja! Jij hebt boven een bak vol staan.') }]);
    if (!m.job) return aanbod(); delete m.job; // oude spellen: de nachtklusjes zijn gestopt
    this.ask('Eerst slecht nieuws. De jongens stoppen met de nachtklusjes. Jip is in jullie afwasteil gevallen en Job moest er ook in.', [{ label: 'Arme jongens', fn: aanbod }]);
  }
  prijs(voor) {
    this.p.s.deal = { dag: this.g.state.day }; this.g.saver.soon();
    this.ask(`${voor} Wij kopen in één keer je hele voorraad. ${PRIJS} munten per zakje, en Manny geeft er maar ${MANNY}.`, [{ label: 'Dat is een mooie prijs!', fn: () => this.regels() }]);
  }
  regels() {
    this.ask(`Het kan maar één keer, en er passen ${MAX} zakjes in de kelder. Je mag doorsparen. Maar vanaf ${RUIKT} zakjes ruikt het hele dorp je rugzak, en agent Wiersma ook.`, [{ label: 'Even tellen wat ik heb', fn: () => this.keus() }]);
  }
  keus() {
    const n = Math.min(this.heb, MAX), geld = n * PRIJS;
    if (!n) { this.ask(`Je hebt nu geen wiet bij je. Kom terug als je geoogst hebt. ${PRIJS} munten per zakje, één keer, hooguit ${MAX} zakjes.`, [{ label: 'Ik kom terug' }]); return; }
    this.ask(n === MAX ? `${this.heb > MAX ? `Je hebt ${this.heb} zakjes, en er passen er ${MAX} in de kelder. De rest hou je zelf.` : `Precies ${MAX} zakjes, voller kan de kelder niet.`} Dat is ${geld} munten. Doen we het?`
      : `Je hebt nu ${zak(n)} bij je. Daar krijg je ${geld} munten voor. Verkoop je alles, of spaar je door tot ${MAX}?`,
    [{ label: `Alles, voor ${geld} munten`, fn: () => (n === MAX ? this.verkoop() : this.zeker(n, geld)) }, { label: n === MAX ? 'Nog even niet' : 'Ik spaar nog even door', fn: () => this.wacht() }]);
  }
  zeker(n, geld) { this.ask(`Zeker weten? ${n === 1 ? 'Eén zakje' : `${n} zakjes`} voor ${geld} munten, en daarna kopen wij nooit meer iets van je.`, [{ label: 'Ja, verkoop alles', fn: () => this.verkoop() }, { label: 'Nee, ik spaar door', fn: () => this.wacht() }]); }
  wacht() { this.ask(this.heb >= RUIKT ? 'Dat mag. Maar ik ruik je rugzak van hier, Hans. Wacht niet te lang, anders is Wiersma ons voor.' : 'Dat mag. De kelder loopt niet weg. Knor trouwens ook niet, die heeft al sinds dinsdag niet bewogen.', [{ label: 'Tot later, Toon' }]); }
  verkoop() {
    const g = this.g, s = g.state, n = Math.min(this.heb, MAX), geld = n * PRIJS; if (!n || this.klaar) return;
    s.bag.wiet -= n; if (!s.bag.wiet) delete s.bag.wiet; s.coins += geld; this.p.s.deal = { ...this.s, klaar: s.day, n, geld }; for (const k of Object.keys(NA)) this.p.volgende(k);
    g.sound.sfx('coin'); g._confetti(); g._gain(20); this.p.dance = 6; this.p.say('Knor', 'Joehoe!', 2.5); g.saver.soon();
    this.ask(`Verkocht! Hier zijn je ${geld} munten. Jongens, de kelder is weer vol! Vanavond rookt iedereen Hans.`, [{ label: 'Proost, Toon!' }]);
  }
}
