// Het dak van de kerk: het verhaal dat het hele dorp deelt, en een doel om voor te sparen.
// De kerk vraagt af en toe zelf om een bijdrage: de pastoor aan de deur of in de tuin, een brief bij de post of een mail. Uit jezelf geven kan ook,
// in het opdrachtenboek (menus.js). Na elk stuk dak gebeurt er iets, en je keuzes bepalen hoe het feest aan het eind wordt.
// De stand hoort bij het dorp (state.dak). Er staat bewust geen collectebus in de tuin van Frans.
import { PPM } from './pix.js';
import { weekDay } from './kalender.js';
import { stayAway, away } from './bezoek.js';
import { SHORT as POL } from './politicusart.js';
import { SHORT as KWAME } from './kwameart.js';
import { ACTIVIST, PASTOOR } from './portraits.js';
import { cock } from './dramaart.js';
import { churchPic, churchNow } from './kerk.js';

const TUIN = 0, FORGE = [9.75, 44.9], COCK = [9.95, 38.9];
export const PARTS = [{ name: 'de balken', goal: 400, meer: 1 }, { name: 'de dakpannen', goal: 600, meer: 1 }, { name: 'het lood', goal: 800 }, { name: 'de klok', goal: 1000 }, { name: 'het torendak', goal: 1200 }];
const cap = (t) => t[0].toUpperCase() + t.slice(1);

// verzoeken met de post; het gaat over dit deel van het dak
const POST = [
  (p) => `Beste Frans, we sparen voor ${p} van de kerk. Elke bijdrage helpt, ook een kleintje. Hartelijke groet, Vader Wijwater. PS: het orgel is weer nat.`,
  (p) => `Beste Frans, het dorp heeft al flink gespaard voor ${p}. Kun jij ook iets missen? De envelop zit erbij. De postzegel had ik nog liggen, uit 1987.`,
  (p) => `Lieve mensen, wie helpt mee met ${p}? Anita bakt een cake voor iedereen die iets geeft. En ook voor iedereen die niets geeft, want zo is Anita.`,
];

export class Dak {
  constructor(game) { this.g = game; this.cock = cock(); }
  get s() { return this.g.state.dak || null; }
  get d() { return this.g.drama; }
  get part() { return PARTS[this.s.i]; }
  get left() { return Math.max(0, this.part.goal - this.s.fund); }
  get open() { return !!this.s && !this.s.klaar && !this.s.vol; }
  pic() { return churchNow(this.g.state); }
  add(n) { const s = this.s; s.fund = Math.min(this.part.goal, s.fund + n); if (!this.left) { s.vol = this.g.state.day; this.g.sound.sfx('quest'); } }
  night() { // het dorp spaart elke nacht een beetje mee
    const s = this.s; if (!this.open) { if (s && s.klaar) this.d.happy(4); return; } const k = this.d.knows.bind(this.d); this.add(12 + (k('anita') === 'vriend' ? 12 : 0) + (k('henk') === 'vriend' ? 12 : 0) + (s.keus.dak === 'zon' ? 15 : 0));
  }
  // is er een volgend stuk van het verhaal? Geeft true terug als er iets begint
  beat() {
    const g = this.g, s = g.state, h = s.time / 60, met = (k) => !!(s[k] || {}).met; if (h < 8 || h > 21 || g.floorIdx > 2) return false;
    if (!this.s) { if (s.day < 6 || !met('pastoor') || !met('kwame') || h > 19) return false; this.begin(); return true; }
    if (this.s.wacht) { if (!this.d.s.later.some((q) => q.key === 'lood')) this.d.later(1, 'lood'); return false; }
    if (this.s.vol && s.day > this.s.vol && (this.s.i === 3 ? h >= 19 : h < 19)) { SCENES[this.s.i](this, this.d); return true; }
    if (this.dinner && !s.today.etenTip && h >= 15 && h < 20) { s.today.etenTip = 1; this.d.ring(); this.d.say(`Kwame appt: ${this.s.eten ? 'Vanavond weer eten bij mij? Vanaf vijf uur.' : 'Het is zaterdag. Ik had beloofd dat je mocht komen eten, en ik kom mijn beloftes na.'} Neem jij twee tomaten mee?`); return true; }
    return false;
  }
  begin() {
    const s = this.g.state, pot = s.dakpot || 0; this.d.ring('klok'); s.dak = { i: 0, fund: 0, day: s.day, keus: {}, eten: 0 };
    this.d.scene([[PASTOOR, 'Frans, het regent op het orgel. Bij het laatste lied spoot er water uit de lage tonen. De eerste rij had handdoeken om.'], [KWAME, 'De balken zijn rot, Frans. Nog één winter, en dan ligt het dak in de kerk. Het kost vierduizend munten.'], [PASTOOR, 'Er zitten vier munten in de collectebus. En een knoop. Wil jij ons helpen, mijn zoon?']], [
      { label: 'Ik help mee', fn: () => { this.d.happy(5); this.d.say(`Vader Wijwater komt af en toe vragen of je iets kunt missen voor het dak, en soms zit er een brief bij de post. Het dorp spaart een beetje mee.${pot ? `\nEr zitten al ${pot} munten in de pot. In een envelop met krantenletters.` : ''}`); if (pot) { this.add(pot); s.dakpot = 0; } this.g.saver.soon(); } },
      { label: 'Vierduizend?!', fn: () => { this.d.say('Vader Wijwater: Rustig, het hoeft niet vandaag. God heeft de tijd. Het dak iets minder.\nIk kom af en toe vragen of je iets kunt missen.'); if (pot) { this.add(pot); s.dakpot = 0; } this.g.saver.soon(); } }]);
  }
  actions(add) {
    const s = this.g.state;
    if (this.dinner && !s.today.eten && s.time >= 17 * 60 && s.time < 21 * 60 && !this.g.drama.hot) add(TUIN, FORGE, 1.3, 'Eten bij Kwame', () => this.eat(), 'hand', true);
  }
  // Frans geeft n munten; geeft terug hoe het ervoor staat
  geef(n) {
    const g = this.g, p = this.part; this.d.pay(-n); this.add(n); this.d.happy(Math.min(8, 1 + n / 50)); this.s.gaf = (this.s.gaf || 0) + n; g._hearts(g.player.x, g.player.y - 34); g.saver.soon();
    return this.s.vol ? `${cap(p.name)} ${p.meer ? 'zijn' : 'is'} nu helemaal betaald!` : `Nog ${this.left} munten te gaan.`;
  }
  bedragen(lijst) { return [...new Set([...lijst, this.left])].filter((n) => n <= this.g.state.coins && n <= this.left).sort((a, b) => a - b); }
  // uit zichzelf geven, vanuit het opdrachtenboek of het gesprek met de pastoor
  give() {
    const p = this.part, d = this.d; if (this.s.vol) { d.ask(this.pic(), `${cap(p.name)} ${p.meer ? 'zijn' : 'is'} betaald! Kwame gaat aan het werk. Morgen hoor je meer.`, [{ label: 'Mooi!' }]); return; }
    const opts = this.bedragen([25, 100, 250]).slice(-3).map((n) => ({ label: `${n} munten`, fn: () => this.g.hud.msg(`Bedankt! ${this.geef(n)}`, 2.5) }));
    d.ask(this.pic(), `Het dak van de kerk, deel ${this.s.i + 1} van 5: ${p.name}.<br>Opgehaald: ${this.s.fund} van de ${p.goal} munten.${opts.length ? '' : '<br>Je hebt nu te weinig om iets te geven.'}`, [...opts, { label: 'Niet nu' }]);
  }

  // ---------- de kerk vraagt zelf om een bijdrage ----------
  // via = 'zelf' (de pastoor), 'post' of 'mail'. Hooguit eens per twee dagen en niet twee keer achter elkaar langs dezelfde weg, want bedelen moet leuk blijven
  vraagt(via) { const s = this.s; if (!this.open || !this.bedragen([25]).length) return false; const n = this.g.state.day - (s.vraag ? s.vraag.dag : -9); return n >= (s.vraag && s.vraag.via === via ? 4 : 2); }
  gevraagd(via) { const s = this.s; s.vraag = { via, dag: this.g.state.day }; s.keer = (s.keer || 0) + 1; this.g.saver.soon(); }
  // de knoppen bij een verzoek: hooguit twee bedragen, en gewoon nee kunnen zeggen
  keuzes(via, nee, na) {
    const b = this.bedragen([25, 100]).slice(0, 2), klaar = (n) => { this.gevraagd(via); na(n, n ? this.geef(n) : ''); };
    return [...b.map((n, i) => ({ label: via === 'post' ? `${n} munten` : i ? `Ik geef ${n} munten` : `Ja, hier zijn ${n} munten`, fn: () => klaar(n) })), { label: nee, fn: () => klaar(0) }];
  }
  // er ligt een brief van de kerk bij de post
  post() {
    const p = this.part, t = POST[(this.s.keer || 0) % POST.length](p.name, p.meer);
    this.d.ask(this.pic(), `Er zit een brief van de kerk bij de post.<br>"${t}"`, this.keuzes('post', 'Nu even niet', (n, stand) => this.g.hud.msg(n ? `Je doet ${n} munten in de envelop en brengt hem weg. ${stand}` : 'Je zet de brief naast de broodtrommel. Misschien een andere keer.', 3.5)));
  }
  next(bonus = 0) { const s = this.s; s.i++; s.vol = 0; s.fund = 0; s.wacht = 0; if (s.i >= PARTS.length) { s.klaar = this.g.state.day; this.g.saver.soon(); return; } s.fund = Math.max(-300, bonus); this.d.say(`Het volgende deel van het dak: ${this.part.name}. Daar is ${this.part.goal} munten voor nodig.`); this.g.saver.soon(); }

  // ---------- zaterdag eten bij Kwame ----------
  get dinner() { const s = this.g.state; return !!this.s && this.s.i > 0 && weekDay(s.day) === 6 && !away(s, 'kwame'); }
  eat() {
    const g = this.g, s = g.state, d = this.d, n = this.s.eten, tom = s.bag.tomaat || 0, sit = () => {
      s.today.eten = 1; this.s.eten++; g._switching = true; g.hud.fade(true, 'Bij Kwame aan tafel...'); g.sound.sfx('eat');
      setTimeout(() => {
        g._switching = false; g.hud.fade(false); s.time = Math.min(23.5 * 60, s.time + 150); s.energy = Math.min(100, s.energy + 50); d.happy(15); g._gain(12); const fixed = Object.keys(s.kapot || {}); for (const k of fixed) d.fix(k); d.weet(KWAME, `Je at ${n ? `al ${n + 1} keer` : 'voor het eerst'} bij hem aan tafel.`);
        const end = () => { if (fixed.length) d.say('Kwame: En die verbrande spullen uit je schuur heb ik meteen even meegenomen. Ze staan weer op hun plek.'); g.saver.soon(); }, t = DINNERS[n % DINNERS.length](d); d.scene(t.lines, t.opts.map(([label, back, fn]) => ({ label, fn: () => { if (fn) fn(); d.say(back); end(); } })));
      }, 1500);
    };
    if (tom >= 2) { s.bag.tomaat -= 2; if (!s.bag.tomaat) delete s.bag.tomaat; sit(); return; }
    d.ask(KWAME, 'Geen tomaten? Dan wordt het pindasoep zonder rood. Kom toch maar binnen.', [{ label: 'Ik koop ze onderweg (15)', fn: () => { d.pay(-15); sit(); } }, { label: 'Dan kom ik straks' }]);
  }

  actors() { // de gouden haan, als het dak klaar is
    if (this.g.floorIdx !== TUIN || !this.s || !this.s.klaar) return []; const k = this.cock, a = Math.round(COCK[0] * PPM) - 8, b = Math.round(COCK[1] * PPM) - 20;
    return [{ base: 41.9 * PPM, drawFn: (c, cx, cy) => c.drawImage(k, a - cx, b - cy) }];
  }
  // regel voor in het opdrachtenboek
  book() {
    const s = this.s; if (!s) return ''; if (s.klaar) return '<div class="cut"></div><h3>Het dak van de kerk</h3><p>Klaar! De gouden haan staat op je schuur en kijkt naar de toren.</p>';
    return `<div class="cut"></div><h3>Het dak van de kerk</h3><p>Deel ${s.i + 1} van 5: ${this.part.name}. ${this.s.vol ? 'Dit deel is betaald, morgen hoor je meer.' : ''}</p><div class="bar"><i style="width:${Math.max(0, (s.fund / this.part.goal) * 100)}%"></i><span>${s.fund} / ${this.part.goal} munten</span></div>${this.open ? '<button class="wbtn" data-a="dak" style="margin-top:calc(var(--u)*4)">Geld geven</button>' : ''}`;
  }
}

const DINNERS = [
  (d) => ({ lines: [[KWAME, 'Pindasoep, met jouw tomaten erin. Mijn oma maakte hem ook zo. Alleen klopte háár klok altijd.'], ['Henk', 'Ik kwam toevallig langs. Met een lepel. Dat is geen misdaad.']], opts: [
    ['Schuif aan, Henk', 'Boer Henk: Hm. Pinda\'s. Die groeien hier niet. ...Is er nog?\nHij neemt vier borden. Kwame telt ze, met een potlood op de muur.', () => d.weet('Henk', 'Jullie aten samen pindasoep. Hij nam vier borden.')], ['Moet jij niet mopperen?', 'Boer Henk: Dat doe ik onder het eten. Kijk maar. Hm! Hmm. HMM!\nKwame: Dat betekent dat het lekker is.']] }),
  (d) => ({ lines: [[KWAME, 'Ik zal je iets vertellen, Frans. Ik wilde na dit dak weer weg. Zo doe ik het altijd. Een gebouw, een jaar, en dan verder.'], [KWAME, 'Maar gisteren vroeg de bakker of ik "het gewone" wilde. Ik heb hier een gewone, Frans. Dat had ik nog nergens.']], opts: [
    ['Blijf dan', 'Kwame zegt een hele tijd niks. Dan zet hij een derde haakje naast de deur. "Voor jouw jas," zegt hij.', () => { d.fact('kwame', 'blijft'); d.weet(KWAME, 'Jij vroeg of hij wilde blijven.'); }], ['Volg je hart', 'Kwame: Dat is het lastige, Frans. Dat zit al te eten.', () => d.weet(KWAME, 'Hij vertelde je dat hij misschien weggaat.')]] }),
  (d) => ({ lines: [['Patricia', 'Verrassing! Ik was vast begonnen met het toetje, schat. Kwame zei dat het alleen eten was. Dat zeggen ze altijd.'], [KWAME, 'Ze stond al binnen toen ik thuiskwam. Er zit een deur in die ik nog moet repareren. Vandaag nog.']], opts: [
    ['Ik ga tussen jullie in zitten', 'Kwame knipoogt dankbaar. Patricia zegt dat ze zo ook goed zit.', () => d.happy(4)], ['Smakelijk eten samen', 'Kwame: Frans. Ga. Zitten.\nHet wordt een lange avond. Patricia kent veertig moppen, en maar één kan door de beugel.', () => d.g.secret.add(3)]] }),
];

// ---------- na elk stuk dak ----------
const SCENES = [
  (k, d) => d.scene([[KWAME, 'De balken liggen klaar, Frans. Maar er moet een vergunning komen. Van de gemeente. En dus van hem.'], [POL, 'Zzz... aanvraag... zzz... bezwaar... zzz...']], [
    ...(d.knows('gunst') ? [{ label: 'Hij is mij nog iets schuldig', fn: () => { k.s.keus.papier = 'gunst'; d.say(`${POL}: De koffer, ja. Ik teken. Alles. Geeft u maar hier. Zo. En nu is het voor mij weer nacht.`); k.next(100); } }] : []),
    { label: 'Zijn hand sturen', fn: () => { k.s.keus.papier = 'vals'; d.later(5, 'handtekening'); d.happy(6); d.say('Je zet de pen in zijn hand en beweegt zijn arm. Het wordt een prachtige handtekening. Met een sliertje kwijl.\nKwame: Ik heb niks gezien. Ik was naar de lucht aan het kijken.'); k.next(); } },
    { label: 'Wakker maken en betalen (100)', fn: () => { d.pay(-100); k.s.keus.papier = 'netjes'; d.say(`${POL}: Een dak dat hetzelfde wordt als het was? Eindelijk een plan waar ik achter sta! Honderd munten leges, alstublieft.`); k.next(); } }]),
  (k, d) => d.scene([[ACTIVIST, 'STOP! Geen dakpannen! Op dat dak moeten zonnepanelen! De zon is van iedereen!'], [PASTOOR, 'Dit dak ligt er al zevenhonderd jaar, mijn kind. God ziet het liever in het oranje.'], ['Henk', 'Straks brandt het licht nog gratis! Waar gaan we dan heen?']], [
    { label: 'Zonnepanelen', fn: () => { k.s.keus.dak = 'zon'; stayAway(d.g.state, 'pastoor', 3); d.weet(ACTIVIST, 'Dankzij jou liggen er panelen op de kerk.'); d.weet(PASTOOR, 'Jij koos voor panelen. Hij bidt nu voor bewolking.'); d.say('Robin huilt van geluk op je schouder. De stroom levert elke dag iets op voor het dak.\nVader Wijwater: Ik zeg niks. Ik ga drie dagen niks zeggen.'); k.next(); } },
    { label: 'Dakpannen, zoals het hoort', fn: () => { k.s.keus.dak = 'lei'; stayAway(d.g.state, 'activist', 3); d.weet(PASTOOR, 'Jij koos voor oranje dakpannen.'); d.weet(ACTIVIST, 'Jij koos voor dakpannen. Robin heeft er een lied over.'); d.happy(5); d.pay(50); d.say('Vader Wijwater: Kom hier, mijn zoon. Dit is voor jou, uit het potje voor kaarsen. 50 munten.\nRobin maakt een spandoek met jouw naam erop. Niet de aardige soort.'); k.next(); } },
    { label: 'Allebei, ik betaal bij (200)', fn: () => { const g = d.g; if (g.state.coins < 200) { d.say('Dat kun je niet betalen. Dan worden het toch dakpannen. Iedereen moppert, en dat verbindt.'); k.s.keus.dak = 'lei'; k.next(); return; } d.pay(-200); k.s.keus.dak = 'allebei'; d.happy(12); d.weet(PASTOOR, 'Jij hield de vrede, en het dak.'); d.weet(ACTIVIST, 'Jij regelde panelen én dakpannen.'); d.say('Aan de voorkant dakpannen, aan de achterkant panelen. Vader Wijwater en Robin geven elkaar een hand. Ze knijpen allebei iets te hard.'); k.next(); } }]),
  (k, d) => d.scene([[PASTOOR, 'Een ramp, Frans! Het lood is gestolen! Achthonderd munten aan lood, vannacht, uit de kerk!'], ['Henk', 'Ik wist het! Wie heeft er de sleutel? HIJ! Wie komt er niet van hier? OOK hij!'], [KWAME, '...'], [KWAME, 'Ik heb elke steen van die kerk in mijn handen gehad. En jij denkt dat ik steel. Zeg jij eens iets, Frans.']], [
    { label: 'Kwame steelt niet', fn: () => { k.s.keus.lood = 'trouw'; d.weet(KWAME, 'Jij geloofde hem, toen niemand iets zei.'); d.happy(6); d.say('Het blijft stil op de oprit. Dan legt Kwame zijn hand op je schouder. Hij zegt niks. Dat is ook niet nodig.'); k.s.wacht = 1; d.later(1, 'lood'); } },
    { label: 'Ik weet het niet, Kwame', fn: () => { k.s.keus.lood = 'twijfel'; stayAway(d.g.state, 'kwame', 3); d.weet(KWAME, 'Jij twijfelde aan hem. Dat hoorde hij.'); d.happy(-10); d.say('Kwame knikt langzaam. Hij legt de sleutel van de kerk op je tuinhek en loopt weg. Zonder om te kijken.'); k.s.wacht = 1; d.later(1, 'lood'); } }]),
  (k, d) => d.scene([[KWAME, 'Frans! Er komt storm! Het zeil op de toren zit los, en de klok hangt eronder aan één touw. Ik red het niet alleen!'], [null, 'Buiten slaat een deur. Je hoort de klok vanzelf luiden, twintig meter hoog.']], [
    { label: 'Ik kom naar boven!', fn: () => d.g.hud.mini.play('zeil', (r) => { const s = d.g.state; s.time = Math.max(s.time, Math.min(25 * 60, s.time + 90)); s.energy = Math.max(5, s.energy - 25); k.s.keus.klok = r ? 'gered' : 'gevallen'; if (r) { d.g._gain(30); d.happy(12); d.weet(KWAME, 'Jullie hielden samen het zeil vast, in de storm.'); d.say('Kwame: We staan nog! Kijk eens, Frans. Alle lichtjes. Dat is ons dorp.\nJullie zeggen een hele tijd niks. Boven je tikt de klok weer.'); k.next(); } else { d.weet(KWAME, 'Het zeil ging, maar jij stond er wel.'); d.say('Het zeil vliegt weg en de klok valt dwars door de vloer. Hij landt in het doopvont. Rechtop.\nKwame: Er is niemand gewond. De rest kan ik maken. Het kost wel 300 munten extra.'); k.next(-300); } }) },
    { label: 'Daar ga ik niet op!', fn: () => { k.s.keus.klok = 'bang'; d.happy(-8); d.weet(KWAME, 'Jij bleef beneden tijdens de storm.'); d.say('Je kijkt vanuit het raam. Om elf uur klinkt er een klap, en dan niks meer. De klok is gevallen. Dat kost 300 munten extra.\nKwame: Ik snap het, Frans. Het was ook hoog.'); k.next(-300); } }]),
  (k, d) => feast(k, d),
];

// ---------- het feest: wie er naast je staat, hangt af van wat je deed ----------
function feast(k, d) {
  const g = d.g, s = g.state, q = k.s.keus, friend = d.knows('henk') === 'vriend', stays = d.knows('kwame') === 'blijft' || q.lood === 'trouw'; g._switching = true; g.hud.fade(true, 'Het hele dorp loopt naar de kerk...', churchPic(5, q.dak === 'zon', true)); d.ring('klok');
  setTimeout(() => {
    g._switching = false; g.hud.fade(false); s.time = Math.min(22 * 60, Math.max(s.time, 17 * 60)); const last = [];
    last.push([churchPic(5, q.dak === 'zon'), `Het dak is klaar. ${q.dak === 'zon' ? 'De panelen glimmen in de avondzon.' : q.dak === 'allebei' ? 'Van voren is het oud, van achteren gloednieuw.' : 'Elke dakpan ligt recht. Kwame heeft het nagemeten.'} ${q.klok === 'gered' ? 'De oude klok luidt, voor het eerst in twaalf jaar.' : 'De klok heeft een deuk en klinkt nu als een pan. Iedereen vindt hem mooier.'}`]);
    last.push([PASTOOR, 'Vierduizend munten. Van een dorp met honderd deurbellen. En de grootste gever staat daar, met kippenveren aan zijn trui. Kom naar voren, Frans.']);
    last.push(['Henk', friend ? 'Ik ga iets zeggen en dan nooit meer. Van buiten komt soms ook wat goeds. Zo. Waar is het bier?' : 'Het is... recht. Dat zeg ik. Recht. En nu heb ik iets in mijn oog. Stof. Van buiten.']);
    if (d.knows('anita') === 'vriend' || d.knows('anita') === 'geheim') last.push(['Anita', 'En ik zeg alleen dit, lieverd: sommige brieven zijn het waard om te schrijven.']);
    last.push([KWAME, stays ? 'Ik heb een kaartje voor de bus gekocht, Frans. Drie weken geleden al. Ik heb er een boekenlegger van gemaakt. Ik blijf.' : 'Volgende week begin ik in Leeuwarden, dacht ik. Maar er moet hier nog een pomp gemaakt worden. En een deur. En jij kunt niet zagen.']);
    last.push([KWAME, 'Er staat een nieuwe windvaan op de toren. Dus deze is voor jou: de oude haan. Hij keek honderden jaren uit over Ezinge. Nu kijkt hij uit over jou.']);
    d.scene(last, [{ label: 'Op Ezinge!', fn: () => { k.next(); d.happy(40); d.pay(200); g._gain(80); g._confetti(); g.sound.sfx('quest'); d.weet(KWAME, stays ? 'Hij blijft in Ezinge. Ook een beetje om jou.' : 'Hij gaf je de oude haan van de toren.'); d.weet(PASTOOR, 'Dankzij jou is het droog in de kerk.'); d.say('De gouden haan staat op je schuur! Daar word je elke dag een beetje gelukkiger van. En in de kerk staat jouw naam, onder een balk waar niemand kijkt.'); d.say('Ingrid belt: Ik hoorde de klok door de telefoon, Frans. Heb jij dat gedaan? Mijn Frans, die nog geen plankje kan ophangen?'); g.saver.soon(); } }]);
  }, 2600);
}

export const ROOF_LATER = {
  handtekening: (d) => { const n = d.pay(-60); d.say(`${POL}: Op uw vergunning staat mijn handtekening. Er zit kwijl op. Het klopt dus. Maar ik was niet wakker, en dat kost ${n} munten.`); },
  lood: (d) => {
    const k = d.g.dak, trust = k.s && k.s.keus.lood === 'trouw'; d.scene([['Sem', 'Frans! Ik heb het lood gevonden! Het ligt in de schuur van boer Henk! Onder een zeil, met een briefje erop!'], ['Henk', 'Eh. Daar staat: "NIET VERGETEN: LOOD BINNENGEZET TEGEN DIEVEN." Dat is... mijn handschrift. Dat was ik vergeten.'], [KWAME, trust ? 'Je hebt dus op mijn lood gepast, Henk. Dank je wel. Zeg nu maar sorry, dan help jij morgen dragen.' : 'Dus het lag bij Henk. En jij wist het niet zeker, Frans. Dat doet meer pijn dan Henk.']], [
      { label: trust ? 'Zeg het maar, Henk' : 'Het spijt me, Kwame', fn: () => { if (trust) { d.say('Boer Henk: Sor... sorr... Mijn kaak zit vast. Ik draag het wel. Alles. Alleen. Goed?'); k.next(100); } else { d.pay(-50); d.weet(KWAME, 'Jij bood je excuses aan. Hij nam ze aan.'); d.say('Je koopt een nieuwe rolmaat voor hem, van 50 munten.\nKwame: Hij is te lang. Net als mijn geheugen. Maar dank je, Frans.'); k.next(); } } }]);
  },
};
