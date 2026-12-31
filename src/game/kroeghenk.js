// Boer Henk in De Gouden Puntmuts. Hij komt de kroeg sluiten en gaat er als laatste weg.
// Satire, net als in henk.js: de grap is Henk zelf. Voor de kabouters, die er al sinds 1723 wonen, is hij zelf import.
import { PPM } from './pix.js';
import { farmer } from './henk.js';

export const PLEK = [8.9, 6.7]; // waar hij staat (m)
const AGAIN = 4, ROUNDS = 3;     // na zijn eerste avond komt hij om de vier dagen terug, voor drie rondjes

// per rondje: wat Henk zegt en per antwoord wat erop volgt. Een regel met een naam erbij is van iemand anders
const FIRST = [
  ['Aha! Een geheim hol onder de grond, vol vreemd volk. Ik wist het! Dit ga ik melden, Frans.', [
    ['Bij wie dan?', ['Bij mijn partij. Dat ben ik zelf. Ik neem de klacht meteen in behandeling. Hebben ze hier bier?']],
    ['Biertje, Henk?', ['Eentje dan. Voor het bewijs.']]]],
  ['Dit bier smaakt naar vroeger. En vroeger was alles beter. Dus dit bier is, eh... goed.', [
    ['Het is kabouterbier', ['Buitenlands dus! Doe er nog maar een. Ik moet het zeker weten.']],
    ['Proost, Henk', ['Proost, import. Dit betekent niks.']]]],
  ['Zeg, die kleintjes. Hoe lang wonen die hier eigenlijk al? Ik zit hier al vier generaties.', [
    ['Vraag het Toon maar', [['Toon', 'Wij? Al sinds 1723. Vier generaties, zei je? O, wat leuk, dan ben je nieuw hier! Welkom, hoor.'], 'Nieuw? Ik?!']],
    ['Langer dan jij', [['Toon', 'Klopt. Ik heb je overgrootvader nog zien aankomen, op zijn fiets. Wij dachten: zo, import.'], 'Import? Mijn eigen overgrootvader?!']]]],
  ['Ik ben import, Frans. Al die tijd al. Ik had mezelf allang moeten wegsturen.', [
    ['Jij mag blijven, Henk', ['Echt? Op proef? Dat is het liefste wat iemand ooit tegen mij gezegd heeft.']],
    ['Eigen erf eerst, toch?', ['Maar dit is hún erf. En ze gaven me gewoon bier. Daar staat niks over in mijn folder.']]]],
  ['Weet je wat het is, Frans? Ik ben helemaal niet boos. Ik ben vooral alleen. Als je hard genoeg roept, hoor je het verschil niet.', [
    ['Kom eens koffie drinken', ['Koffie? Die komt uit... Nee. Ik zeg niks. Graag, Frans.']],
    ['Kom hier, ouwe brompot', ['Niet knijpen! Nou, vooruit. Nog heel even dan.']]]],
  ['Jongens! Ik geef mijn partij een nieuwe naam. Vanaf nu heet hij: Eigen Erf Voor Iedereen!', [
    ['Hoeveel leden heb je nu?', ['Zeven! Vijf daarvan komen tot mijn knie, maar ze tellen gewoon mee.']],
    ['Zingen, Henk!', ['Ik ken alleen het Gronings volkslied. En alles van ABBA. Maar dat blijft onder ons.']]]],
];
const LATER = [
  ['Boven ken ik jou niet, Frans. Maar hier beneden ben je mijn beste vriend. Is dat duidelijk?', [
    ['Heel duidelijk', ['Mooi. Kom hier, beste vriend. Nee, niet zó dichtbij.']],
    ['Neem Manny ook eens mee', ['Dat mag. Maar dan moet hij wel zijn eigen bank meenemen.']]]],
  ['Kees heeft mijn linkersok gepikt. Boven had ik de politie gebeld. Hier heb ik hem de rechter ook maar gegeven.', [
    ['Wat aardig van je!', ['Ssst! Niet zo hard. Straks hoort iemand het.']],
    ['Waren ze van Anita?', ['Ja. Morgen vraag ik om nieuwe. Ik zeg wel dat het de mollen waren.']]]],
  ['Ik heb de kabouters mijn folder laten lezen. Ze hebben er een dakje van gevouwen.', [
    ['Is het een goed dakje?', ['Het regent niet meer bij Knor. Dat is meer dan mijn partij ooit bereikt heeft.']],
    ['Vond je dat erg?', ['Eerst wel. Toen heb ik er nog twintig gehaald. Ze willen er ook een schuurtje van.']]]],
  ['Ik heb dokter Yilmaz over deze kroeg verteld. Ze vroeg of ik weer op mijn hoofd gevallen was.', [
    ['En, was dat zo?', ['Ja. Op het luik. Maar dat staat er helemaal los van.']],
    ['Zij is toch van buiten?', ['Uit Assen. Met een biertje erbij valt dat eigenlijk best mee.']]]],
  ['Mijn vrouw had dit moeten zien. Henk, had ze gezegd, je lacht.', [
    ['Stuur haar eens een kaart', ['Heb ik gedaan. Met een peer erop. Ze schreef terug: wie is dit?']],
    ['Je lacht nu ook', ['Dat is kramp. Van het lachen.']]]],
  ['Ik had een hek getekend om deze kroeg. Met een deurtje erin. Toen dacht ik: laat dat hek maar zitten, alleen dat deurtje is genoeg.', [
    ['Proost op het deurtje', ['Op het deurtje! Het mooiste wat ik ooit niet op slot heb gedaan.']],
    ['Wie mag er dan in?', ['Iedereen. Zelfs mensen uit Drenthe. Nou ja, eentje. Om te beginnen.']]]],
];
// de volgende dag, boven op de oprit
export const DROOM = ['Ik heb raar gedroomd, Frans. Van kleine mannetjes. Ze waren heel aardig, en ik was de import.', [
  ['Er steekt een puntmuts uit je zak', 'Die is van de partij. En als je er met iemand over praat, dan ken ik jou niet.'],
  ['Heb je geen hoofdpijn?', 'Geen spat. Ik heb zelfs goeie zin. Dat vind ik nog het engste.']]];
const NURSE = ['Boer Henk: Nog vijf minuutjes, mam.', 'Boer Henk: Eigen... bed... eerst...', 'Boer Henk mompelt iets over ABBA en slaapt verder.'];
const CALLS = [['Hé! Import!', 'Niks aanraken! Bewijs!'], ['Nog een rondje!', 'Op Toon!', 'Hik.', 'Ik ben niet dronken. Jij bent wazig.', 'Wat een fijn volk.']];
const pick = (l) => l[Math.floor(Math.random() * l.length)];

export class KroegHenk {
  constructor(pub) {
    this.p = pub; this.g = pub.g; const o = { mug: true };
    this.img = [{}, { red: true }, { red: true, hat: true }].map((q) => ({ idle: farmer({ ...o, ...q }), talk: farmer({ ...o, ...q, talk: true }), blink: farmer({ ...o, ...q, blink: true }), hup: farmer({ ...o, ...q, talk: true, up: true }) }));
  }
  get s() { const h = (this.g.state.henk ||= {}); return (h.kroeg ||= {}); } // van: eerste dag dat hij komt, n: rondje, klaar: eerste avond gehad, l: volgende praatje
  get slaapt() { return !!this.g.state.today.henkslaap; }
  get here() { const s = this.s; return !this.g.henk.due && (this.slaapt || (!!s.van && this.g.state.day >= s.van)); } // nooit tegelijk op de oprit en in de kroeg
  get look() { const s = this.s; return s.klaar || s.n > 4 ? 2 : s.n > 2 ? 1 : 0; }

  actions(add) {
    if (!this.here) return; const s = this.s;
    if (this.slaapt) add(this.p.floor, PLEK, 1.2, 'Henk wakker maken', () => this.g.hud.msg(pick(NURSE), 2.5), 'hand');
    else if (!s.klaar && !s.n) add(this.p.floor, PLEK, 1.2, 'Praten met boer Henk', () => this.round(), 'hand');
    else add(this.p.floor, PLEK, 1.2, 'Zuipen met boer Henk', () => this.drink(), 'hand');
  }
  drink() {
    const g = this.g, m = this.p.s; g._work(1.5, 'eat', 'beer', () => { m.bier = (m.bier || 0) + 1; g.sound.sfx('burp'); this.p.fun('bier'); this.round(); });
  }
  round() {
    const s = this.s, n = s.n || 0, [text, answers] = s.klaar ? LATER[(s.l || 0) % LATER.length] : FIRST[n];
    this.g.henk.ask(text, answers.map(([label, lines]) => ({ label, fn: () => this.reply(lines, 0) })));
  }
  reply(lines, i) {
    const l = lines[i], last = i === lines.length - 1, opts = [{ label: last ? 'Proost!' : 'Verder', fn: () => (last ? this.next() : this.reply(lines, i + 1)) }];
    if (Array.isArray(l)) this.p.ask(l[0], l[1], opts); else this.g.henk.ask(l, opts);
  }
  next() {
    const g = this.g, s = this.s; s.n = (s.n || 0) + 1; if (s.klaar) s.l = (s.l || 0) + 1; g.saver.soon();
    if (s.n < (s.klaar ? ROUNDS : FIRST.length)) { this.p.say('Henk', s.klaar || s.n > 2 ? pick(CALLS[1]) : 'Proost dan.'); return; }
    const first = !s.klaar; s.klaar = true; s.n = 0; s.van = g.state.day + AGAIN; g.state.today.henkslaap = 1; this.p.dance = 6; g.sound.sfx('quest');
    if (!first) { g.hud.say('Henk zingt nog één keer ABBA en valt dan staand in slaap.'); return; }
    g.state.happy = Math.min(100, g.state.happy + 10); g._gain(20); g._confetti(); s.droom = g.state.day + 1;
    g.hud.say('De hele kroeg zingt mee. Boer Henk krijgt een puntmuts op en valt met een glimlach in slaap.\nToon: Laat hem maar. We rijden hem straks naar huis met de kruiwagen. Hij hoort er nu bij.');
  }
  // de dag na je eerste bezoek heeft Henk het luik ontdekt
  night() {
    const g = this.g, s = this.s; if (s.van || !this.p.s.pub || !g.state.henk.met) return null; s.van = g.state.day;
    return `Er staan grote laarsafdrukken bij het luik ${this.p.s.open ? 'onder de perenboom' : 'in de studio'}. Die zijn niet van een kabouter.`;
  }
  call() { this.p.say('Henk', this.slaapt ? 'Zzzz...' : pick(CALLS[this.look ? 1 : 0]), 2.2); }

  actors(on, dance) {
    if (!this.here) return [];
    const t = this.g.t, I = this.img[this.look], im = this.slaapt ? I.blink : dance && Math.floor(t * 5) % 2 ? I.hup : on && Math.floor(t * 7) % 2 ? I.talk : t % 3.7 < 0.15 ? I.blink : I.idle;
    const sway = this.look && !this.slaapt ? Math.round(Math.sin(t * 1.7) * 1.4) : 0, hop = dance && !this.slaapt ? Math.floor(Math.abs(Math.sin(t * 8)) * 3) : 0, x = Math.round(PLEK[0] * PPM) - 9 + sway, y = Math.round(PLEK[1] * PPM) - im.height - hop;
    return [{ base: PLEK[1] * PPM, z: 1, drawFn: (c, cx, cy) => c.drawImage(im, x - cx, y - cy) }];
  }
}
