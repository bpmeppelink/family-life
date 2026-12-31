// Wiet verkopen aan de kabouters: vier keer, elke keer voor minder, en dan hebben ze genoeg. Tussen twee verkopen zitten een paar dagen, want eerst moet de voorraad op.
// Nu verkopen of eerst doorsparen? Een volle partij levert meer op, maar een te volle rugzak ruikt het hele dorp (geur() telt mee in handel.js) en dan kan de politie komen.
// In de kroeg zelf gaat nooit iets mis; het gevaar is alleen boven. state.gnome.deal = { dag, keer, laatst, geld }; in oudere spellen { dag, klaar, n, geld } van toen het maar een keer kon
import { PRIJS as MANNY } from './handel.js';

export const PRIJZEN = [45, 40, 35, 30], MAX = 15, RUST = 4, RUIKT = 20; // munten per zakje bij elke verkoop, zakjes per keer, dagen ertussen, en vanaf hoeveel zakjes je rugzak ruikt
const zak = (n) => (n === 1 ? 'één zakje' : `${n} zakjes`);
// waar Toon en Knor het over hebben als de kabouters genoeg wiet hebben
export const NA = {
  Toon: [['De kelder ligt vol, dankzij jou. We hebben genoeg tot 1954. En ja, dat is al geweest. Knor heeft het uitgerekend.', [['Dan is het goed', 'Heel goed. Niemand weet waarom, maar heel goed.'], ['Koop je nog wat bij?', 'Nee jongen, er past niks meer bij. Manny wil vast nog wel.']]]],
  Knor: [['Jouw wiet, Frans. Ik nam één trek en ik snapte mijn eigen zin. Toen was ik hem weer kwijt.', [['Wat jammer', 'Welnee. Ik heb er nu tijd en wiet genoeg voor.'], ['Schrijf hem dan op', 'Dat heb ik gedaan. Op een vloeitje.']]]],
};

// wat Toon zegt na elke verkoop: ze worden er steeds rustiger van
const VERKOCHT = ['Jongens, er is weer wiet! Vanavond rookt iedereen Frans.', 'De jongens worden er wel erg rustig van. Jip telt al een uur zijn eigen vingers.', 'Eigenlijk hebben we bijna genoeg. Sjaan speelt al de hele avond dezelfde noot.', 'Maar nu is het klaar, Frans. Niemand komt nog van zijn kruk af, en ik moet alles zelf tappen.'];

export class KroegDeal {
  constructor(pub) { this.p = pub; this.g = pub.g; }
  get s() { const d = this.p.s.deal; if (d && d.klaar) { d.keer = 1; d.laatst = d.klaar; delete d.klaar; } return d; }
  get keer() { return (this.s && this.s.keer) || 0; } // hoe vaak Frans al verkocht heeft
  get klaar() { return this.keer >= PRIJZEN.length; }
  get open() { return !!this.s && !this.klaar; } // Frans kent het aanbod en ze willen nog
  get munt() { return PRIJZEN[this.keer]; }
  get wachten() { return this.keer ? Math.max(0, this.s.laatst + RUST - this.g.state.day) : 0; } // nog zoveel dagen voor ze weer kopen
  get heb() { return this.g.state.bag.wiet || 0; }
  // hoeveel aandacht de voorraad per nacht trekt; alleen zolang Frans voor de kabouters spaart, want dan is hij gewaarschuwd
  geur() { return this.open && this.heb >= RUIKT ? 2 : 0; }
  ask(t, o) { this.p.ask('Toon', t, o); }

  // Toon begint er zelf over, de eerste keer dat je hem aanspreekt
  begin() {
    const m = this.p.s, aanbod = () => this.ask('Zeg Frans, even iets ernstigs. Onze wiet is bijna op. Knor geeft de mollen de schuld. Maar het is gewoon Knor.', [{ label: 'Ik kweek zelf wiet', fn: () => this.prijs('Dat weten we. Bertus staat er de hele dag naast.') }, { label: 'Kan ik iets doen?', fn: () => this.prijs('Ja! Jij hebt boven een bak vol staan.') }]);
    if (!m.job) return aanbod(); delete m.job; // oude spellen: de nachtklusjes zijn gestopt
    this.ask('Eerst slecht nieuws. De jongens stoppen met de nachtklusjes. Jip is in jullie afwasteil gevallen en Job moest er ook in.', [{ label: 'Arme jongens', fn: aanbod }]);
  }
  prijs(voor) {
    this.p.s.deal = { dag: this.g.state.day, keer: 0 }; this.g.saver.soon();
    this.ask(`${voor} Wij geven ${this.munt} munten per zakje, en Manny maar ${MANNY}. We nemen er ${MAX} per keer.`, [{ label: 'Dat is een mooie prijs!', fn: () => this.regels() }]);
  }
  regels() {
    this.ask(`Je mag vaker komen, maar elke keer geven we iets minder. Tot we genoeg hebben. En vanaf ${RUIKT} zakjes ruikt het hele dorp je rugzak, en agent Wiersma ook.`, [{ label: 'Even tellen wat ik heb', fn: () => this.keus() }]);
  }
  keus() {
    const w = this.wachten, p = this.munt, n = Math.min(this.heb, MAX), geld = n * p, na = PRIJZEN[this.keer + 1];
    if (w) { this.ask(`We hebben nog wiet van jou, Frans. Kom over ${w === 1 ? 'één dag' : `${w} dagen`} terug. Dan geven we ${p} munten per zakje.`, [{ label: 'Tot dan, Toon' }]); return; }
    if (!n) { this.ask(`Je hebt nu geen wiet bij je. Kom terug als je geoogst hebt. We geven nu ${p} munten per zakje, voor hooguit ${MAX} zakjes.`, [{ label: 'Ik kom terug' }]); return; }
    this.ask(`${this.heb > MAX ? `Je hebt ${this.heb} zakjes. Wij nemen er ${MAX}` : `Je hebt ${zak(n)} bij je`}. Daar krijg je ${geld} munten voor. ${na ? `De keer daarna geven we ${na} per zakje.` : 'Dit is de laatste keer dat we kopen.'} Verkopen?`,
      [{ label: `Ja, voor ${geld} munten`, fn: () => this.verkoop() }, { label: n === MAX ? 'Nog even niet' : 'Ik spaar nog even door', fn: () => this.wacht() }]);
  }
  wacht() { this.ask(this.heb >= RUIKT ? 'Dat mag. Maar ik ruik je rugzak van hier, Frans. Wacht niet te lang, anders is Wiersma ons voor.' : 'Dat mag. Wij lopen niet weg. Knor al helemaal niet, die heeft sinds dinsdag niet bewogen.', [{ label: 'Tot later, Toon' }]); }
  verkoop() {
    const g = this.g, s = g.state, d = this.s, n = Math.min(this.heb, MAX), geld = n * this.munt; if (!n || this.klaar || this.wachten) return;
    s.bag.wiet -= n; if (!s.bag.wiet) delete s.bag.wiet; s.coins += geld; d.keer = this.keer + 1; d.laatst = s.day; d.geld = (d.geld || 0) + geld; if (this.klaar) for (const k of Object.keys(NA)) this.p.volgende(k);
    g.sound.sfx('coin'); g._confetti(); g._gain(10); this.p.dance = 6; this.p.say('Knor', 'Joehoe!', 2.5); g.saver.soon();
    this.ask(`Verkocht! Hier zijn je ${geld} munten. ${VERKOCHT[d.keer - 1]}`, [{ label: 'Proost, Toon!' }]);
  }
}
