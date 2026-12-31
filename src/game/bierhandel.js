// Vaste klanten voor je eigen bier. Raadslid Dommelstra begint met één flesje "voor zijn maag" en wil er steeds meer; dat loopt langzaam
// uit de hand, tot Frans kan helpen minderen. Meneer Wong koopt in voor De Lachende Draak. Verkopen kan vanuit de rugzak of als ze langskomen.
import { SHORT } from './politicusart.js';
import { PASTOOR } from './portraits.js';
import { stayAway, away } from './bezoek.js';
import { ITEMS, amount } from './items.js';

const BIER = 'schuurbier', SAMEN = 4;                       // zoveel flesjes per dag, voor alle klanten bij elkaar
const FASE = [{ vanaf: 0, dag: 1, prijs: 26 }, { vanaf: 2, dag: 2, prijs: 28 }, { vanaf: 7, dag: 3, prijs: 30 }, { vanaf: 15, dag: 4, prijs: 32 }], KEER = 22, VAL = 34; // flesjes tot hij het zelf merkt, en tot het echt misgaat
const WONG = { max: 3, om: 2, prijs: 25, kaart: 6, dank: 12 }; // hooguit drie flesjes om de twee dagen
const TEL = ['nul', 'één', 'twee', 'drie', 'vier'], om = (l, n) => l[n % l.length];

const D_VRAAG = [
  ['Ezinger Goud, met de naam van ons eigen dorp! Als raadslid moet ik dat eigenlijk proeven. Eén flesje, voor mijn maag.', 'Dat bier was goed, Frans. Maar één keer proeven is geen onderzoek. Mag ik er nog een?'],
  ['Dat flesje van laatst was heel goed voor mijn maag, Frans. Daarom wil mijn maag er graag nog een paar.', 'Ik heb een flesje nodig voor de vergadering. En een voor na de vergadering.'],
  ['Heb je weer bier? Ik slaap er zo lekker op. Overdag ook, zegt mijn vrouw.', 'Het is voor een commissie, Frans. Ik ben de enige die erin zit, dus ik kan ze allemaal hebben.', 'Mijn vrouw denkt dat ik postzegels verzamel. Ze vraagt alleen wel waarom mijn postzegels zo rinkelen.'],
  ['Daar ben je, Frans! Ik zat al bij de telefoon. Hoeveel heb je er? Doe ze maar allemaal.', 'Ik heb uitgerekend dat het goedkoper is als ik er meteen vier neem. Dan hoef ik vanavond niet nog een keer te komen.'],
];
const D_DANK = [['Dank je. Ik neem heel kleine slokjes.'], ['Dank je wel. Ik zet ze achter de begroting, daar kijkt niemand.'], ['Dank je, Frans. Dit blijft onder ons, goed?', 'Fijn. Dan is mijn avond weer gevuld.'], ['Dank je, dank je. Tot morgen, Frans. Of tot straks.']];
// wat het dorp ervan merkt als hij in een volgende fase komt
const D_DORP = [null,
  `${PASTOOR}: ${SHORT} zong gisteren mee in de kerk, Frans. Dat doet hij anders nooit. Er was ook geen dienst.`,
  `Anita: Ik kwam ${SHORT} tegen met zijn fiets aan de hand. Alleen was het niet zijn fiets, lieverd. Het was de mijne.`,
  `Sem: ${SHORT} heeft in de raad voorgesteld om álles te veranderen! Zelfs de pomp! Iedereen denkt dat hij ziek is.`];
const MINDER = ['Eentje mag er, van mijn vrouw en van mezelf. We hebben erover gestemd en het was unaniem.', 'Ik drink nu meestal koffie, Frans. Maar een flesje op zijn tijd vind ik nog steeds een goed voorstel.'];
const W_VRAAG = ['Mijn gasten willen weleens iets anders dan thee. Mag ik je bier proeven, Frans? Zo ja, dan wil ik ook meteen een prijs.', 'Je bier is op, Frans! Tafel vijf vroeg er drie keer naar. Heb je er nog een paar voor me?', 'Bij de babi pangang willen ze er allemaal een. Vroeger wilden ze alleen extra saus.', 'Een gast uit Groningen vroeg waar Ezinger Goud vandaan komt. Uit een schuur, zei ik. Hij schreef het op als een compliment.'];

export class BierHandel {
  constructor(game) { this.g = game; }
  get st() { const s = this.g.state; return (s.klant ||= { d: 0, w: 0 }); } // d en w = hoeveel flesjes, wdag = laatste dag van Wong, minder = Dommelstra doet het rustig aan
  get fase() { const n = this.st.d; return FASE.findLastIndex((f) => n >= f.vanaf); }
  get heb() { return this.g.state.bag[BIER] || 0; }
  get over() { return SAMEN - (this.g.state.today.bierweg || 0); }
  prijs(wie) { return wie === 'w' ? WONG.prijs : this.st.minder ? FASE[0].prijs : FASE[this.fase].prijs; }
  // hoeveel wil hij er vandaag nog?
  wil(wie) {
    const s = this.g.state, t = this.st; if (!((wie === 'w' ? s.wong : s.politicus) || {}).met) return 0;
    const max = wie === 'w' ? (s.day - (t.wdag ?? -9) >= WONG.om || t.wdag === s.day ? WONG.max : 0) : away(s, 'politicus') ? 0 : t.minder ? 1 : FASE[this.fase].dag;
    return Math.max(0, Math.min(this.over, max - (s.today[`bier:${wie}`] || 0)));
  }
  // knop voor als hij bij Frans staat; terug = waar het gesprek daarna verdergaat
  knop(wie, terug) { return this.heb && this.wil(wie) ? [{ label: 'Bier verkopen', fn: () => this.bied(wie, terug) }] : []; }

  // vanuit de rugzak: wie bel je?
  open() {
    const g = this.g, s = g.state, h = s.time / 60, nee = (t) => g.hud.msg(t, 3.5); if (!this.heb) return;
    if (g.caves.in || g.pub.in || g.party.in) return nee('Hier heb je geen bereik. Straks, thuis.'); if (g.drama.hot) return nee('Nu even niet! Er is iets aan de hand.');
    if (h < 9 || h >= 22) return nee('Bel je klanten tussen 9 uur \'s ochtends en 10 uur \'s avonds.');
    if (this.over <= 0) return nee('Je klanten hebben vandaag genoeg bier. Morgen weer!');
    const kan = [['d', `${SHORT} bellen`], ['w', 'Meneer Wong bellen']].filter(([k]) => this.wil(k) > 0);
    if (!kan.length) return nee((s.wong || {}).met || (s.politicus || {}).met ? 'Niemand heeft vandaag nog bier nodig. In de verkoopkist kan het altijd.' : 'Je kent nog niemand die bier wil kopen. In de verkoopkist kan het altijd.');
    g.drama.ask('Frans', `Ik heb ${amount(this.heb, BIER)}. Wie zou er wat willen hebben?`, [...kan.map(([k, label]) => ({ label, fn: () => this.bied(k) })), { label: 'Toch niet' }]);
  }
  bied(wie, terug = () => {}) {
    const g = this.g, t = this.st, s = g.state, n = Math.min(this.wil(wie), this.heb), p = this.prijs(wie); if (n <= 0) { terug(); return; }
    if (wie === 'd' && !t.minder && t.d >= KEER && !t.keer) { this.keerpunt(terug); return; }
    const tekst = wie === 'w' ? (t.w ? om(W_VRAAG.slice(1), s.day) : W_VRAAG[0]) : t.minder ? om(MINDER, s.day) : om(D_VRAAG[this.fase], this.fase ? s.day : t.d);
    const knop = (q) => ({ label: `${TEL[q][0].toUpperCase()}${TEL[q].slice(1)} voor ${q * p} munten`, fn: () => this.verkoop(wie, q, terug) });
    g.drama.ask(wie === 'w' ? 'Wong' : SHORT, tekst, [knop(n), ...(n > 1 ? [knop(1)] : []), { label: 'Toch niet', fn: terug }]);
  }
  verkoop(wie, n, terug = () => {}) {
    const g = this.g, s = g.state, t = this.st, was = this.fase; n = Math.min(n, this.wil(wie), this.heb); if (n <= 0) return; const geld = n * this.prijs(wie);
    s.bag[BIER] -= n; if (!s.bag[BIER]) delete s.bag[BIER]; s.coins += geld; s.today.bierweg = (s.today.bierweg || 0) + n; s.today[`bier:${wie}`] = (s.today[`bier:${wie}`] || 0) + n; t[wie] += n; if (wie === 'w') t.wdag = s.day;
    g.sound.sfx('coin'); g._gain(2 * n); g.saver.soon(); const na = [`Je krijgt ${geld} munten voor ${amount(n, BIER)}.`];
    if (wie === 'w') {
      const zeg = t.w === n ? 'Zacht, een beetje bitter, en een mooie schuimkraag. Net als mijn schoonvader. Ik wil er meer van!' : om(['Dank je, Frans. Ik zet ze koud, naast de sambal.', 'Uitstekend. Mijn vrouw telt ze even na. Dat doet ze ook bij mij.'], s.day); na.unshift(`Meneer Wong: ${zeg}`);
      if (t.w >= WONG.kaart && !t.kaart) { t.kaart = true; na.push('Meneer Wong: Je staat op mijn kaart, Frans! Nummer 81: Ezinger Goud. Daar heb ik dertig jaar op gewacht. Nou ja, op nummer 81.'); s.happy = Math.min(100, s.happy + 8); }
      if (t.w >= WONG.dank && !t.dank) { t.dank = true; s.bag.babipangang = (s.bag.babipangang || 0) + 1; na.push('Meneer Wong: Je bent nu mijn vaste brouwer. Daar hoort een babi pangang bij. Die zit al in je rugzak.'); }
    } else {
      na.unshift(`${SHORT}: ${t.minder ? 'Dank je. Ik drink hem vanavond, met een glas water ernaast.' : om(D_DANK[was], s.day)}`); if (!t.minder && this.fase > was) na.push(D_DORP[this.fase]);
      if (!t.minder && t.keer && t.d >= VAL) this.val(na);
    }
    terug(); for (const q of na) g.hud.say(q);
  }
  // hij merkt het zelf, en Frans kan helpen
  keerpunt(terug) {
    const g = this.g, t = this.st, s = g.state; t.keer = true; g.saver.soon(); const ask = (x, o) => g.drama.ask(SHORT, x, o);
    ask('Wacht even, Frans. Ik wilde net bier kopen, maar ik moet je iets vertellen. Gisteren heb ik mijn eigen toespraak uitgejoeld.', [{ label: 'Drink je niet te veel?', fn: () =>
      ask('Ik ben bang van wel. Het begon met één flesje, en nu wil ik er elke dag vier. Dat is een verandering, en daar was ik juist tegen.', [
        { label: 'Ik help je minderen', fn: () => { t.minder = true; g.drama.weet(SHORT, 'Je hielp hem om minder te drinken.'); s.happy = Math.min(100, s.happy + 15); g._gain(15); g._hearts(g.player.x, g.player.y - 34); g.saver.soon();
          ask('Dank je wel, Frans. Jij verdient er minder aan, en toch zeg je het. Dat zou ik in de politiek eens moeten proberen.', [{ label: 'Hou je taai', fn: () => { terug(); g.hud.say(`${PASTOOR}: ${SHORT} was vanmorgen wakker tijdens mijn preek. De hele preek! Ik raakte er zelf van in de war. Goed gedaan, Frans.\nVoortaan koopt ${SHORT} nog één flesje per dag.`); } }]); } },
        { label: 'Dat moet je zelf weten', fn: () => { g.drama.weet(SHORT, 'Hij vertelde dat hij te veel drinkt. Je bleef hem bier verkopen.'); ask('Dat is ook zo. Dan zeg ik: nog even aankijken. Zo doen we dat in de raad ook altijd.', [{ label: 'Goed dan', fn: terug }]); } }]) }]);
  }
  // Frans bleef verkopen: het gaat een keer mis, en daarna moet hij het rustig aan doen
  val(na) {
    const g = this.g, s = g.state; this.st.minder = true; stayAway(s, 'politicus', 5); s.happy = Math.max(0, s.happy - 15); g.drama.weet(SHORT, 'Door jouw bier viel hij van het podium.');
    na.push(`${PASTOOR}: ${SHORT} is van het podium gevallen, Frans. Midden in een zin over stoepranden. Hij heeft een dikke enkel en moet vijf dagen rusten.`, `Ingrid appt: Was dat van jouw bier, Frans? Je had het kunnen zien aankomen. Ik heb hem namens ons beterschap gewenst.\n${SHORT} koopt voortaan nog één flesje per dag.`);
  }
}
