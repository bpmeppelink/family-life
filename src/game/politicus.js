// Raadslid Douwe Dommelstra van de Partij voor VERANDERING. Hij wil dat alles blijft zoals het is.
// Milde dorpssatire: een saaie, wat behoudende politicus die alles eerst aan Vader Wijwater vraagt en overal in slaap valt.
// Alles is verzonnen: geen echte politici, geen echte standpunten. De grap gaat altijd over hemzelf.
// Hij sjokt om de dag in de ochtend achterom de tuin in, dommelt onder de perenboom in en wacht tot Frans hem wakker maakt. Hem laten slapen kost niks.
import { PPM, rng } from './pix.js';
import { Bezoeker } from './bezoeker.js';
import { agenda, away, next } from './bezoek.js';
import { PASTOOR } from './portraits.js';
import { DartAvond } from './dartbezoek.js';
import { FULL, SHORT, TITLE, PARTY, politician, sign } from './politicusart.js';

const SPOT = [17.0, 28.9], SPEED = 1.2, SIGN = [16.95, 46.1]; // waar hij staat, waar zijn bord staat (m), en hoe langzaam hij loopt (m per seconde)
const STAY = 180;                                                       // drie uur op de klok
const pick = (l) => l[Math.floor(Math.random() * l.length)];
export const WAKE_UP = `${SHORT} wakker maken`;

// wat hij zegt, per antwoord van Frans wat hij terugzegt (en soms de uitslag), en soms een reactie van iemand anders
const HELLO = [`Maar laat ik me even voorstellen. Ik ben ${FULL}, raadslid voor de ${PARTY}. Wij willen dat alles in het dorp blijft zoals het is.`, [
  ['Wat verandert er dan?', 'Alleen de naam van de partij. Vroeger heetten we Partij voor Zo Laten, maar daar kregen we te weinig stemmen mee.'],
  ['Dus afgekort is dat PVV?', 'Ja, daar kwam ik later ook achter. Maar toen hadden we al vierhonderd pennen laten drukken.']],
`Ingrid appt: Was dat ${SHORT}? Die viel ooit in slaap tijdens zijn eigen toespraak. Hij werd wakker van het applaus.`];
const TALKS = [
  [`Als raadslid neem ik mijn eigen beslissingen, Frans. Maar ik vraag altijd wel eerst even wat ${PASTOOR} ervan vindt.`, [
    ['En als jullie het oneens zijn?', 'Dan denk ik er thuis nog eens rustig over na, net zo lang tot ik het toch met hem eens ben.'],
    ['Dan beslist hij toch?', 'Dat heb ik hem ook gevraagd. Hij vond van niet, en toen was ik gerustgesteld.']],
  `${PASTOOR}: ${SHORT} is een trouw schaap. Hij slaapt ook als een schaap, meestal tijdens mijn preek.`],
  ['Ik vind dat er veel te veel regels zijn. Daarom heb ik voorgesteld dat er geen nieuwe regels meer bij mogen komen.', [
    ['Dat is toch ook een regel?', 'Dat zei de secretaris ook. Daar zijn we nu al een half jaar over aan het vergaderen.'],
    ['Dat klinkt goed', 'Dank je. Je bent de eerste die dat zegt. De rest van de raad wilde eerst een rapport.']]],
  [`Ik vind dat de zondag weer een echte rustdag moet worden, zonder grasmaaiers. ${PASTOOR} is het daar helemaal mee eens.`, [
    ['Wat doe jij op zondag?', 'Dan ga ik naar de kerk en daarna doe ik een dutje. Soms doe ik het andersom.'],
    ['En de kerkklok dan?', 'Die hoort erbij. En eerlijk gezegd heb ik hem nodig, want anders slaap ik door de dienst heen.']]],
  ['Er is een beetje geld over op de begroting. Ik wil het gebruiken om de dorpspomp op te knappen.', [
    ['Die pomp is toch kapot?', 'Al dertig jaar. Maar hij staat er zo mooi bij, en iedereen spreekt daar altijd af. Dan mag er best een likje verf op.'],
    ['Hoeveel geld is het?', 'Elf euro. Dus het wordt een klein potje verf, en ik schilder hem zelf.']]],
  ['Ik ben bezig met de heggen in het dorp. Het zou zo netjes staan als ze allemaal precies even hoog waren.', [
    ['En als iemand niet wil?', 'Dan stuur ik een vriendelijke brief. En daarna nog een, maar verder durf ik eigenlijk niet te gaan.'],
    ['Hoe hoog is die van jou?', 'Die is twee meter tien. Dat is te hoog, ik weet het. Maar er zit een merel in te broeden, dus ik kan er niet aankomen.']]],
  ['Ik heb een toespraak geschreven voor het dorpsfeest. Hij duurt ongeveer drie uur. Zal ik hem eens voorlezen?', [
    ['Graag, ik luister', 'Dames en heren, het doet mij veel plezier... zzz... O, neem me niet kwalijk. Dat gebeurt me nou altijd bij de eerste zin.'],
    ['Kan hij wat korter?', 'Dat vraagt iedereen. Ik zou het stuk over de geschiedenis van de lantaarnpalen kunnen schrappen, maar dat is juist zo mooi.']]],
  [`${PASTOOR} vindt dat er in het dorp te veel gedronken wordt. Ik heb beloofd dat ik er een voorstel over schrijf.`, [
    ['Wat zit er in je thermoskan?', 'Kruidenbitter, voor mijn maag. Dat had ik er misschien niet bij moeten zeggen.'],
    ['Wat vindt de raad ervan?', 'Dat weet ik nog niet. Toen ik het wilde bespreken, zaten ze allemaal in het café.']]],
  ['Henk is boos op me. Hij vindt dat ik te voorzichtig ben en dat ik nooit eens met mijn vuist op tafel sla.', [
    ['Klopt dat?', 'Ik ben bang van wel. Ik heb het thuis geprobeerd, maar toen viel mijn kopje om. Het past niet bij me.'],
    ['Trek je er niets van aan', 'Dat is aardig van je. Meestal wacht ik tot hij is uitgemopperd, en dan drinken we samen koffie.']],
  `Boer Henk: Die ${SHORT}? Die is zo traag, daar groeit mos op. Aan de noordkant.`],
  ['Soms denk ik dat vroeger alles beter was. Ik heb thuis een foto van het dorp uit 1962, en daar kijk ik graag naar.', [
    ['Wat staat erop?', 'De kerk, de pomp en een man die op een stoel voor zijn huis zit te slapen. Ik voel me erg met hem verbonden.'],
    ['Nu is het ook mooi, hoor', 'Dat is zo. En eerlijk gezegd zou ik de verwarming niet kunnen missen.']]],
  ['In twaalf jaar tijd heb ik één ding voor elkaar gekregen, en daar ben ik trots op. Dat is het bankje bij de kerk.', [
    ['Het is een mooi bankje', 'Dank je. Alleen hebben ze het verkeerd om neergezet, met de rug naar het uitzicht. Dat zit me nog steeds dwars.'],
    ['Is dat alles?', 'Er zou nog een prullenbak naast komen. Maar we werden het niet eens over de kleur, en toen is het blijven liggen.']]],
  [`${PASTOOR} heeft geklaagd over de badjas van Patricia. Hij vindt hem te kort, en nu moet ik er iets over opschrijven.`, [
    ['En, wat schrijf je op?', 'Dat het haar eigen badjas is, en dat de gemeente daar niet over gaat. Ik ben er best tevreden over.'],
    ['Laat haar toch', 'Dat vind ik eigenlijk ook. Ze gaf me een kop thee en toen ben ik op haar bank in slaap gevallen.']],
  `Patricia: ${SHORT} viel op mijn bank in slaap, nog voordat ik iets kon uittrekken. Mijn regenjas, bedoel ik.`],
  ['Ik moet je iets bekennen, Frans. Ik ben een beetje bang voor verandering. Vorige week hadden ze andere koffie op het gemeentehuis.', [
    ['Was die niet lekker?', 'Hij was juist heel lekker. Dat maakte het nog moeilijker, want nu weet ik niet meer wat ik moet kiezen.'],
    ['Waarom heet je partij dan zo?', 'Het bord was in de aanbieding, want het hing eerst bij een kapper. Pas later bedacht ik wat er eigenlijk op stond.']]],
  ['Het is zover, Frans. Vandaag kiest Ezinge een nieuwe dorpsraad. Er is één stoel, en daar zit ik al twaalf jaar op. Op wie ga jij stemmen?', [
    [`Op ${SHORT}`, 'Dank je wel, dat doet me goed. Met die van mijzelf erbij heb ik er dan al twee.', `De uitslag in Ezinge: ${SHORT} wint met twee stemmen. Hij belooft dat er niets verandert.`],
    ['Op boer Henk', 'Dat mag natuurlijk, daar zijn het verkiezingen voor. Ik vind het wel jammer, maar ik kan ertegen.', `De uitslag in Ezinge: Henk krijgt twee stemmen en wil een hertelling. Hij denkt dat er één van buiten komt. ${SHORT} blijft gewoon zitten.`],
    ['Op Henny de kip', 'Ik geloof niet dat ze op de lijst staat. Al is ze wel een stuk wakkerder dan ik.', `De uitslag in Ezinge: kip Henny wint met 61 stemmen. Toch blijft ${SHORT} zitten. Henny ook, op een ei.`]]],
];
const SNORE = ['Zzz...', 'Zzz... rondvraag...', 'Zzz... bezwaar...', 'Zzz... nog koffie...', 'Zzz... zevende punt...', 'Zzz... amen...'];
const BYE = ['Ik ga eens rustig vertrekken.', 'Ik neem het mee naar de commissie.', 'Zo. Dat was weer een drukke dag.'];

// hij komt als hij op de agenda staat (bezoek.js), ergens tussen half negen en tien
export const politicianHour = (day) => { if (!agenda(day).politicus) return null; const r = rng(day * 4391 + 29); for (let i = 0; i < 5; i++) r(); return 8.5 + r() * 1.5; };

export class Politicus extends Bezoeker {
  constructor(game) {
    super(game, { key: 'politicus', naam: SHORT, plek: SPOT, speed: SPEED, hoog: 41 }); this.snore = 1; this.awake = false; this.teased = false;
    this.img = { slaap: [politician({ dicht: true }), politician({ dicht: true, zak: 1 })], sta: politician(), praat: politician({ talk: true }), heen: [politician({ back: true, step: 1 }), politician({ back: true, step: 2 })], terug: [politician({ step: 1 }), politician({ step: 2 })], bord: sign() };
    this.darts = new DartAvond(this); // 's avonds een potje darten
  }
  // met = kennisgemaakt, n = volgende gesprek
  get due() { return this.ochtend || this.darts.due; }
  get ochtend() { const s = this.g.state, h = politicianHour(s.day); return h !== null && !away(s, 'politicus') && !s.today.politicus && s.time >= h * 60 && s.time < h * 60 + STAY; }
  get bezig() { return this.mode !== 'weg' || this.darts.hier; }
  actions(add) { this.darts.actions(add); if (this.here && this.due) add(0, this.plaats, 1.5, WAKE_UP, () => this.talk(), 'hand', true); }

  update(dt) {
    const g = this.g, garden = g.floorIdx === 0; this.wordT = Math.max(0, this.wordT - dt);
    if (g.hud._dlgOpen || g.hud.mini.game) return; this.darts.update(dt); if (this.here && this.darts.due) this.darts.tip();
    const mag = this.mag; if (mag && this.mode === 'weg') this.awake = false; this.loop(dt, mag, this.darts.due ? `${TITLE} sjokt je tuin in, met een koker dartpijlen onder zijn arm.` : this.s.met ? `${TITLE} sjokt achterom je tuin in.` : 'Er sjokt een man in een grijs pak je tuin in.');
    if (!this.here || !garden || !g.regina._calm()) return;
    this.snore -= dt; if (this.snore > 0 || g.henk.wordT > 0) return; this.snore = 5 + Math.random() * 3;
    if (g.henk.here && !this.teased) { this.teased = true; g.henk.say('Wakker worden, slapjanus!', 3); } else this.say(g.bier.fase > 1 && !g.bier.st.minder && Math.random() < 0.4 ? 'Zzz... nog één flesje...' : pick(SNORE));
  }
  night() { super.night(); this.darts.night(); this.teased = false; }

  talk() {
    if (this.darts.due) { this.darts.vraag(); return; }
    const g = this.g, m = this.s, n = m.n || 0, q = m.met ? TALKS[n % TALKS.length] : HELLO, praatje = [q[0], q[1].filter(([l]) => !/Henny/.test(l) || g.state.chickens[0]), q[2]]; this.awake = true;
    this.bezoek({ praatje, dag: `Dag, ${SHORT}`, extra: () => g.bier.knop('d', () => this.rond(2)), klaar: (soort) => {
      const s = g.state; if (soort === 'praatje') next(m, n, TALKS.length, [TALKS.length - 1]); m.met = true; s.today.politicus = 1; s.happy = Math.min(100, s.happy + 3); g._gain(4); g.saver.soon(); if (soort !== 'verhaal' && praatje[2]) g.hud.say(praatje[2]);
    } });
  }
  dag() { this.say(this.g.state.today.pastoor ? 'Eerst nog even langs de pastoor.' : pick(BYE), 3); }

  bubble(ctx) { super.bubble(ctx); this.darts.bubble(ctx); }
  actors() {
    if (this.g.floorIdx !== 0) return this.darts.actors();
    const t = this.g.t, I = this.img, out = [];
    if (this.s.met) { const x = Math.round(SIGN[0] * PPM) - 9, y = Math.round(SIGN[1] * PPM) - I.bord.height; out.push({ base: SIGN[1] * PPM, z: 1, sh: { img: I.bord, x, y }, drawFn: (c, cx, cy) => c.drawImage(I.bord, x - cx, y - cy) }); } // zijn verkiezingsbord staat voortaan naast de oprit
    if (this.zichtbaar) out.push(this.teken(this.here && !this.awake ? I.slaap[Math.floor(t * 0.8) % 2] : this.beeld(I, 3), 9));
    return out;
  }
}
