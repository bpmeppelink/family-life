// De demonstrant woont ook in het dorp en demonstreert voor alles wat groen, eerlijk of zielig is. Vaak in hun eentje.
// De demonstrant is non-binair: in alle teksten hen en hun. Dat is nooit de grap.
// De grap is het fanatisme (lijm, havermelk, afvalcontrole), en de demonstrant heeft ook gewoon weleens gelijk.
// Hun tegenstanders zijn de pastoor en de politicus. De naam staat op één plek: ACTIVIST in portraits.js.
import { PPM } from './pix.js';
import { addPortrait, portrait, ACTIVIST, PASTOOR } from './portraits.js';
import { politicianHour } from './politicus.js';
import { SHORT } from './politicusart.js';
import { activistFace, activistSprite, beeSign } from './activistart.js';

const P = ACTIVIST.split(' ')[0];
// drie plekken: 's middags op het gras bij het prikbord, en soms 's ochtends tegenover de pastoor in de tuin of tegenover de politicus op de oprit
const ROUTE = { gras: [[12.8, 36.6], [12.8, 31.6], [15.9, 29.9]], raad: [[13.3, 47], [13.3, 43.6]], tuin: [[12.8, 36.6], [12.8, 33.8], [14.6, 32.3], [14.6, 31]] };
const HOURS = { gras: [12 * 60 + 30, 17 * 60], raad: [9 * 60, 11 * 60 + 40], tuin: [8 * 60 + 20, 11 * 60] };
const FIRST_DAY = 2, SPEED = 1.9, REST = 3, JOIN = 3, MARCH = 45, COINS = 2; // SPEED in m per seconde; dagen tussen twee demonstraties; na hoeveel keer de demonstrant je vraagt; minuten per demonstratie; munten per goed antwoord
const SIGN = [12.25, 28.9];
const pick = (l) => l[Math.floor(Math.random() * l.length)];

// wat de demonstrant zegt, per antwoord van Frans wat hen terugzegt, en soms een reactie van iemand anders
const HELLO = [`Hoi! Ik ben ${P}, zeg maar hen. Ik kom kijken of jij je afval goed scheidt. En ja, ik heb al in je container gekeken.`, [
  ['Aangenaam, ik ben Frans', 'Leuk je te ontmoeten, Frans! Je theedoos zat bij het restafval. Ik heb hem eruit gevist en even getroost.'],
  ['Waar demonstreer je voor?', 'Voor het klimaat, de bijen, de bus, betaalbare huizen en havermelk in het dorpshuis. Op dinsdag ook tegen dinsdagen.']],
`Regina appt: Heb je ${P} ontmoet? Leuk mens! Hen heeft vorig jaar in hun eentje het bushokje gered. Zet je wel de bakken goed?`];
const TALKS = [
  ['Gisteren had ik een grote demonstratie op het dorpsplein. De opkomst was honderd procent.', [
    ['Met hoeveel waren jullie?', 'Met mij. Maar ik heb heel hard geroepen. En één schaap liep een stukje mee.'],
    ['Waar ging het over?', 'Dat was ik halverwege kwijt. Toen heb ik voor de zekerheid alle borden omhooggehouden.']]],
  ['Ik heb me vanochtend vastgeplakt aan de deur van het gemeentehuis. Uit protest!', [
    ['En, hielp het?', 'Het was een schuifdeur. Ik ben vier uur lang heen en weer gegaan.'],
    ['Welke lijm gebruik je?', 'Biologische, van aardappels. Hij plakt voor geen meter. Maar het gaat om het gebaar.']]],
  ['Wil je een kopje koffie met havermelk? Ik heb een thermoskan bij me, en een beker van oud brood.', [
    ['Lekker!', 'Wel snel drinken. Na vijf minuten is de beker pap. Dan heb je meteen ontbijt.'],
    ['Heb je ook gewone melk?', 'Van een koe? Frans! Weet die koe daarvan?']]],
  ['Weet je hoeveel soorten bijen we in dit dorp hadden? En nu? Overal tegels!', [
    ['Wat kan ik doen?', 'Minder tegels, meer bloemen. Zo simpel is het. Jouw tuin is trouwens nu al de drukste van de straat.'],
    ['Bijen prikken', 'Alleen als je vervelend doet. Dat is precies hoe ik het ook aanpak.']],
  `Buurvrouw Anita: ${P} heeft gelijk van die bijen, lieverd. Ik heb hun meteen een zakje bloemzaad meegegeven.`],
  ['Boer Henk vroeg wat hen betekent. Ik zei: zo mag je mij noemen. Hij zei dat hij er al twaalf in de ren had.', [
    ['Wat zei jij toen?', 'Dat hij even mocht oefenen. Nu zegt hij het elke ochtend voor aan zijn kippen. Foutloos!'],
    ['Henk leert het nooit', 'Wacht maar. Gisteren zei hij het goed, zomaar, tegen de postbode. Hij schrok er zelf van.']],
  `Boer Henk: ${P}? Die heeft hun fiets bij mij in de schuur staan. Hun! Zie je wel dat ik het kan? En nou weer mijn erf af.`],
  ['Ik heb deze trui al elf jaar. Hij was van mijn oma, en daarvoor was hij een gordijn.', [
    ['Hij staat je goed', 'Dank je! Bij harde wind trek ik nog steeds vanzelf dicht.'],
    ['Zit er een gat in?', 'Dat is ventilatie. Helemaal zonder stroom.']]],
  ['De bus naar de stad rijdt nog maar twee keer per dag. Hoe moet Anita dan naar het ziekenhuis?', [
    ['Daar heb je gelijk in', 'Hè? Ik eh... had nog acht argumenten klaarliggen. Niemand zegt dat ooit zo snel.'],
    ['Ik breng haar wel', 'Dat is lief van je. Maar een dorp moet niet draaien op één man met een auto. En die auto van jou, Frans, daar moeten we het nog over hebben.']],
  'Buurvrouw Anita: Zeshonderd handtekeningen voor de bus, Frans! We hebben hier vierhonderd inwoners. Knap hè?'],
  ['Ik ben een hele week zonder plastic. Het gaat goed, maar ik eet nu alleen nog losse appels.', [
    ['En brood dan?', 'Bakker Joost doet het in mijn muts. Daarom ruik ik zo lekker.'],
    ['Wil je een ei?', 'Nee, dank je. Maar mag ik de kippen even bedanken voor het aanbod?']]],
  ['Ik zat gisteren vastgeketend aan een boom. Heel spannend! Niemand mocht hem kappen.', [
    ['Wie wilde hem kappen?', 'Niemand. Dat hoorde ik na zes uur. Maar nu weten ze het in elk geval.'],
    ['Hoe kwam je weer los?', 'De sleutel zat in mijn andere broek. Manny heeft me soep gevoerd tot mijn huisgenoot kwam.']],
  `Buurman Manny: ${P} is een topper, man. Hen zat aan die boom en ik zat ernaast. Voor de solidariteit. En de schaduw.`],
  ['Zonder boeren geen eten. Dus ik ben niet tegen boeren. Ik ben tegen gif, en voor een eerlijke prijs.', [
    ['Weet Henk dat?', 'Ik heb het hem verteld. Hij was het met me eens en is toen heel boos weggelopen.'],
    ['Dat klinkt redelijk', 'Sst! Niet zo hard. Ik heb een naam hoog te houden.']]],
  ['Mijn huisgenoten en ik beslissen alles samen. We vergaderen nu drie weken over de kleur van de wc-bril.', [
    ['Welke kleur wordt het?', 'Dat ligt bij de werkgroep. Tot die tijd hebben we geen wc-bril.'],
    ['Kun je niet stemmen?', 'Stemmen? Dan verliest er iemand! We praten door tot iedereen moe is.']]],
  ['Ik ben ook weleens onzeker, hoor. Dan denk ik: helpt het wel, een bord en een vlag?', [
    ['Het bushokje staat er nog', 'Ja, hè? Dat staat er mooi nog. Dank je, Frans. Zo. En nu terug naar jouw container.'],
    ['Je maakt wel lawaai', 'Dat is waar. En van lawaai is nog nooit iemand per ongeluk in slaap gevallen.']]],
  ['Ik sta volledig achter Kwame! Henk moet ophouden met dat gemopper. Dat heb ik Henk ook verteld, namens Kwame.', [
    ['Wat vond Kwame daarvan?', 'O. Dat ben ik eigenlijk vergeten te vragen. Ik schrijf het op: Kwame vragen wat Kwame vindt.'],
    ['Mooi dat je hem helpt', 'Ik hield gisteren zijn ladder vast. De pastoor ook. We hebben een uur vergaderd over wie er mocht loslaten.']],
  'Kwame: Robin is een schat. Maar ik hing intussen wel een uur aan de dakgoot.'],
];
// ruzie met de pastoor: wat de demonstrant zegt, wat hij zegt, en de antwoorden als Frans kiest voor de demonstrant, voor hem of voor koffie
const CHURCH = [
  ['Die kerk staat de hele week leeg, met de verwarming aan! Zet er zonnepanelen op!', 'Ons licht komt al van boven, mijn kind.', ['Precies! Van boven. Op het dak. Met twaalf panelen.', 'Jij ook al? Dan plak ik me vast aan het orgel. Zodra ik weet waar je dat instapt.', 'Is de koffie eerlijk ingekocht? Dan hebben we een wapenstilstand van één kopje.']],
  ['Wijwater in plastic flesjes! Dat is toch zonde?', 'Over zonde ga ik hier, en dit is er geen.', ['Dank je! Glas, met statiegeld. Tien cent per zegen.', 'Goed, dan scheid ik voortaan zijn afval. Wie weet wat ik daar vind.', 'Hij drinkt drie koppen! Maar hij spoelt ze wel zelf om. Dat valt me van hem mee.']],
  ['Iedereen hoort erbij. Dat roep ik nu al jaren!', 'Heb je naaste lief. Dat roep ik al veertig jaar!', [`Wacht eens. Zegt hij nu hetzelfde als ik? ${PASTOOR}: Dat blijft onder ons.`, `Wacht eens. Zeg ik nu hetzelfde als hij? ${PASTOOR}: Welkom op de voorste rij!`, 'We hebben samen je hele koektrommel leeggegeten. Morgen zijn we weer boos op elkaar.']],
  ['Die klokken beginnen om acht uur! Dat is geluidsoverlast!', 'En jouw megafoon dan? Daar viel de haan van flauw.', ['Dank je. Ik ga een klacht indienen. Met de megafoon.', 'Vooruit. Ik zet hem wat zachter. Voor de haan, niet voor hem.', 'Stil, hè? We hebben allebei een mondvol koek. Het hele dorp geniet mee.']],
];
// ruzie met de politicus, op dezelfde manier; hij slaapt er half doorheen
const COUNCIL = [
  ['Ik eis dat het klimaat bovenaan de agenda komt!', 'De agenda is vol. Bovenaan staat: opening. Dat kost ons altijd een uur.', ['Hoor je dat? Frans is het met me eens! Dat zijn al twee mensen. Dat is een stroming!', 'Een opening van een uur! In die tijd smelt er een hele ijsberg. En mijn havermelkijsje.', 'Hij slaapt met het kopje in zijn hand. Ik heb er een flyer onder gelegd.']],
  ['Partij voor VERANDERING! Noem dan eens één ding dat je veranderd hebt!', 'Ik heb een andere stropdas overwogen.', ['Precies! Overwogen! Ik heb vandaag al vier dingen veranderd, en twee daarvan waren mijn sokken.', 'Nou ja, het is een begin. Welke kleur? Groen? Zeg alsjeblieft groen.', 'Onder de koffie zei hij dat hij de bus ook wel handig vindt. Ik heb het opgenomen!']],
  ['Alle heggen precies even hoog? En waar moeten de egels dan heen?', 'De egel kan een formulier invullen.', ['Dank je! Ik vul het samen met de egel in. We zijn al bij vraag drie: geboorteplaats.', 'Best. Maar dan wil ik ook egels van precies een meter twintig.', 'We hebben een akkoord! Eén gat per heg. Hij noemt het een doorgang, ik noem het een revolutie.']],
  ['Ik heb zeshonderd handtekeningen voor de bus. Doe er iets mee!', 'Ik heb ze op een stapel gelegd. Een heel nette stapel.', ['Zie je wel? Dit gaat over Anita, over school, over iedereen. Hè, nu ben ik gewoon serieus geworden.', 'Het is een nette stapel, dat geef ik toe. Maar je kunt er niet mee naar de stad.', 'Hij heeft de stapel gelezen! Bij nummer veertig viel hij in slaap. Dat is zijn record.']],
];
// geroep over en weer als ze tegenover elkaar staan: [de demonstrant, pastoor]
const SHOUT_CHURCH = [['Zonnepanelen op de kerk!', 'Eerst een nieuw dak!'], ['De aarde warmt op!', 'De koffie ook. Kom binnen!'], ['Weg met die klokken!', 'Weg met die megafoon!'], ['Kaarsen zijn fijnstof!', 'Kaarsen zijn sfeer!'], ['Ik bid niet!', 'Dan doe ik het voor je!']];
const SHOUT_COUNCIL = [['Wakker worden! De aarde warmt op!', 'Zzz... lekker warm...'], ['Wij eisen actie!', 'Zzz... na de rondvraag...'], ['Red de bus!', 'Zzz... volgende halte...'], ['Weg met alle tegels!', 'Zzz... wie zijn regels?'], ['Verandering! Het staat op je bord!', 'Zzz... aanbieding...']];
const SHOUT = ['Wat willen we? Compost!', 'Red de bij!', 'Wanneer willen we het? Nu!', 'Handen af van de bus!', 'Geen planeet B!', 'Meer bloemen, minder tegels!', 'Doppen erop laten, Frans!'];
const BYE = ['Hou vol, Frans!', 'Vergeet je bakken niet!', 'Ik moet door, er is nog zoveel mis!', 'Samen sterk! Ook met z\'n tweeën!'];
const MORE = ['Heb je nog even? De wereld redden kan ook in kwartiertjes.', 'Verder nog iets? Ik sta hier toch.', 'Ik heb nog drie borden en een hele middag.'];

// afvalcontrole: wat het is, in welke bak het hoort, en wat de demonstrant erover zegt
const BINS = ['Groenbak', 'Papier', 'Plastic', 'Restafval'];
const WASTE = [
  ['een bananenschil', 0, 'De makkelijkste. Hier had Henk een uur voor nodig.'], ['een pizzadoos vol kaas en vet', 3, 'Met vet erop is karton verloren. Een moment stilte, graag.'], ['een kassabon', 3, 'Dat lijkt papier, maar er zit een laagje op. Het is een instinker!'],
  ['een leeg pak havermelk', 2, 'Melkpakken horen bij het plastic. Lekker merk trouwens.'], ['een oude krant', 1, 'Eerst lezen, dan scheiden. Zo hoort het.'], ['eierschalen', 0, 'Die worden mooie compost voor je wortels.'],
  ['een yoghurtbekertje', 2, 'Leeg lepelen is genoeg, uitwassen hoeft niet.'], ['een vies stuk keukenpapier', 3, 'Vies papier kan nergens meer iets voor worden. Net als mijn eerste spandoek.'], ['een folder van boer Henk', 1, 'Papier. Hoe erg de inhoud ook is.'],
  ['een lege shampoofles', 2, 'Dop erop laten! Dan raakt de dop niet kwijt.'], ['een klokhuis', 0, 'Of je geeft hem aan de pissebedden. Die demonstreren nooit, maar ze verdienen het.'], ['een kapotte stofzuigerzak', 3, 'Ja, helaas. Al heb ik het stof wel een voor een bekeken.'],
];
// samen demonstreren: wat er die middag gebeurde
const DEMO = [
  'Frans droeg het bord en NAAM droeg de megafoon. Jullie waren met z\'n tweeën. Dat is een verdubbeling, zei NAAM.',
  'Het ging over de bus. De buschauffeur toeterde, Anita deelde krentenbollen uit en Sem riep heel hard: pizza!',
  'Jullie bord stond ondersteboven. Drie toeristen dachten dat het moderne kunst was en gaven twee euro.',
  'Halverwege begon het te waaien. De vlag won. Jullie zijn teruggevonden in het weiland van Henk, die thee inschonk en mopperde.',
  'Het hele dorp liep een stukje mee, want het was op weg naar de bakker. NAAM pinkte een traantje weg.',
].map((t) => t.replaceAll('NAAM', P));
const JOINED = 'Echt waar? Nu zijn we een beweging! Jij wordt penningmeester. In de kas zit een knoop. En ik heb een bord met een bij voor in je tuin!';
// De demonstrant merkt dingen op; [hoe de tekst begint, wat hen zegt]
const NOTICE = {
  stove: ['Er plakt een briefje op het raam. De lijm houdt niet.', ['Ik zie rook! Hout stoken is fijnstof, Frans.\nFrans: Het is ook fijn.\nDat staat er anders niet voor!', 'Weer die kachel? Trek een trui aan! Ik heb er nog een, hij was vroeger een gordijn.', 'Mag ik heel even bij je kachel komen zitten? Alleen om te controleren. Ik heb koude voeten.']],
  trash: ['Er gaat een deksel van de container open. Er zit een muts onder.', ['Netjes buiten gezet, Frans! Maar er zat een theezakje bij het papier.\nFrans: Zit je daar al lang?\nSinds het ontbijt.', 'Ik heb je afval een cijfer gegeven: een acht min. Die min is voor het rietje.', 'Prachtig gescheiden! Ik heb er een foto van gemaakt voor mijn huisgenoten.']],
};

export class Activist {
  constructor(game) {
    this.g = game; this.mode = 'weg'; this.plek = 'gras'; this.d = 0; this.word = ''; this.wordT = 0; this.shout = 1.5; this.reply = null; this.seen = null; this.note = null;
    const f = activistFace(); for (const n of new Set([ACTIVIST, P, ACTIVIST.split(' ').pop()])) addPortrait(n, f);
    const two = (o) => [0, 1].map((wave) => activistSprite({ ...o, wave })); this.img = { sta: two({}), praat: two({ talk: true }), knip: two({ blink: true }), heen: [1, 2].map((step) => activistSprite({ back: true, step, wave: step - 1 })), terug: [1, 2].map((step) => activistSprite({ step, wave: step - 1 })), bord: beeSign() };
  }
  get s() { return (this.g.state.activist ||= {}); }
  get find() { return new RegExp(`^Praten met ${ACTIVIST}`); }
  get here() { return this.mode === 'staat'; }
  get at() { // waar op de route
    let d = this.d; const r = ROUTE[this.plek];
    for (let i = 1; i < r.length; i++) { const [a, b] = [r[i - 1], r[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d <= l) return [a[0] + (b[0] - a[0]) * d / l, a[1] + (b[1] - a[1]) * d / l]; d -= l; }
    return r[r.length - 1];
  }
  get len() { const r = ROUTE[this.plek]; return r.slice(1).reduce((n, b, i) => n + Math.hypot(b[0] - r[i][0], b[1] - r[i][1]), 0); }
  // elke derde dag 's ochtends tegenover de pastoor, op de andere even dagen tegenover de politicus (als je ze kent), en verder 's middags op het gras
  get today() { const s = this.g.state; return s.day % 3 === 0 && this.s.met && s.pastoor && s.pastoor.met ? 'tuin' : politicianHour(s.day) !== null && s.day % 3 && this.s.met && s.politicus && s.politicus.met ? 'raad' : 'gras'; }
  get due() { const s = this.g.state, [a, b] = HOURS[this.today]; return s.day >= FIRST_DAY && !s.today.activist && s.time >= a && s.time < b; }
  say(t, sec = 2.4) { this.word = t; this.wordT = sec; }
  actions(add) { if (this.here && !this.g.state.today.activist) add(0, ROUTE[this.plek].at(-1), 1.3, `Praten met ${ACTIVIST}`, () => this.talk(), 'hand', true); }

  update(dt) {
    const g = this.g, garden = g.floorIdx === 0; this.wordT = Math.max(0, this.wordT - dt);
    if (g.hud._dlgOpen || g.hud.mini.game) return; // tijdens het gesprek blijft de demonstrant staan
    const calm = g.regina._calm() && !g.pub.in && !g.party.in; this.notice(dt, calm);
    if (this.asks && calm) { this.asks = false; this.join(); return; } // pas na het verslag van de demonstratie
    if (this.due) {
      if (this.mode === 'weg') { this.plek = this.today; this.d = garden ? 0 : this.len; this.mode = 'komt'; const name = this.s.met ? P : 'Iemand'; if (garden && calm) g.hud.msg(this.plek === 'raad' ? `${name} komt de oprit op met een vlag.` : `${name} loopt met een vlag je tuin in.`, 2); }
      if (this.mode !== 'staat') { this.d = Math.min(this.len, this.d + SPEED * dt); this.mode = this.d < this.len ? 'komt' : 'staat'; }
    } else if (this.mode !== 'weg') { this.d -= SPEED * dt; this.mode = this.d <= 0 || !garden ? 'weg' : 'gaat'; }
    if (this.reply && (this.reply.t -= dt) <= 0) { const { who, text } = this.reply; this.reply = null; if (this.here && who.here) who.say(text); }
    if (!this.here || !garden || !calm) return;
    this.shout -= dt; if (this.shout > 0) return; this.shout = 7 + Math.random() * 4;
    const f = this.foe; if (f) { const [a, b] = pick(f.shout); this.say(a, 2.3); this.reply = { who: f.who, text: b, t: 2.4 }; if (f.key === 'raad') f.who.snore = 7; else f.who.shout = Math.max(f.who.shout, 7); f.who.wordT = 0; } else this.say(pick(SHOUT));
  }
  // de tegenstander die er nu ook staat
  get foe() {
    const g = this.g; if (this.plek === 'tuin' && g.pastoor.here) return { key: 'kerk', who: g.pastoor, name: PASTOOR, label: 'De pastoor', list: CHURCH, shout: SHOUT_CHURCH };
    return this.plek === 'raad' && g.politicus.here ? { key: 'raad', who: g.politicus, name: SHORT, label: SHORT, list: COUNCIL, shout: SHOUT_COUNCIL } : null;
  }
  night() { this.mode = 'weg'; this.d = 0; this.wordT = 0; this.reply = null; this.note = null; this.asks = false; }

  // de kachel aan of het vuil buiten: de demonstrant ziet het. Hooguit één keer per twee dagen
  notice(dt, calm) {
    const g = this.g, m = this.s, t = g.state.today, now = { stove: t.stove || 0, trash: t.trash || 0 }, was = this.seen; this.seen = now;
    if (!was || !m.met) return;
    for (const k of ['stove', 'trash']) if (now[k] > was[k] && !this.note && g.state.day - (m.zag || -9) >= 2) this.note = { k, t: 5 };
    if (!this.note || !calm || g.bell.waiting || (this.note.t -= dt) > 0) return;
    const { k } = this.note, n = m[`n:${k}`] || 0, [start, lines] = NOTICE[k]; m[`n:${k}`] = n + 1; m.zag = g.state.day; this.note = null; g.sound.sfx('pop');
    g.hud.say(start); g.hud.say(`${P}: ${lines[n % lines.length]}`);
  }

  // ---------- praten ----------
  ask(text, opts) { this.g.hud.menus.ask(text.replace(/\n/g, '<br>'), opts, portrait(ACTIVIST)); }
  done(happy = 3) { const s = this.g.state; s.today.activist = 1; s.happy = Math.min(100, s.happy + happy); this.g._gain(4); this.g.saver.soon(); }
  talk() {
    if (this.s.met && this.foe) { this.fight(); return; }
    const m = this.s, n = m.n || 0, [text, answers, after] = m.met ? TALKS[n % TALKS.length] : HELLO; this.wordT = 0;
    this.ask(text, answers.map(([label, back]) => ({ label, fn: () => { if (m.met) m.n = (n + 1) % TALKS.length; m.met = true; this.done(); this.after = after; this.menu(back); } })));
  }
  fight() {
    const g = this.g, m = this.s, f = this.foe, n = m[f.key] || 0, [a, b, r] = f.list[n % f.list.length]; this.wordT = 0; f.who.wordT = 0; this.reply = null;
    const go = (i, happy) => () => { m[f.key] = n + 1; m.ruzie = (m.ruzie || 0) + 1; this.done(happy); if (i === 2) g._hearts(g.player.x, g.player.y - 34); this.menu(r[i]); };
    this.ask(`${P}: ${a}\n${f.name}: ${b}`, [{ label: `${P} heeft gelijk`, fn: go(0, 3) }, { label: `${f.label} heeft gelijk`, fn: go(1, 3) }, { label: 'Ik zet koffie voor jullie', fn: go(2, 5) }]);
  }
  menu(text) {
    const s = this.g.state, m = this.s, o = [];
    if ((m.n || 0) + (m.ruzie || 0) > 0 && s.day - (m.demo || -9) >= REST) o.push({ label: 'Meedemonstreren', fn: () => this.march() });
    if (!s.today.afval) o.push({ label: 'Afval scheiden', fn: () => { s.today.afval = 1; this.sort(0, 0, ''); } });
    o.push({ label: `Dag, ${P}`, fn: () => this.bye() }); this.ask(text, o);
  }
  bye() { this.say(pick(BYE), 3); if (this.after) this.g.hud.say(this.after); this.after = null; }

  // drie dingen in de goede bak; per goed antwoord wat statiegeld
  sort(i, good, back) {
    const g = this.g, s = g.state, m = this.s;
    if (i === 3) {
      if (good) { s.coins += good * COINS; g.sound.sfx('coin'); g._gain(good * 2); } g.saver.soon();
      this.menu(`${back} ${good === 3 ? 'Alles goed! Ik word er warm van, en dat mag eigenlijk niet.' : good ? `${good} van de 3 goed. Het begin is er.` : 'Geen een goed. Knap, eigenlijk.'}${good ? ` Hier is ${good * COINS} munten statiegeld.` : ''}`); return;
    }
    const w = m.w || 0, [what, bin, why] = WASTE[w % WASTE.length]; m.w = w + 1;
    this.ask(`${back ? `${back}\n` : ''}Waar hoort dit: ${what}?`, BINS.map((label, b) => ({ label, fn: () => { g.sound.sfx(b === bin ? 'done' : 'bad'); this.sort(i + 1, good + (b === bin ? 1 : 0), b === bin ? `Goed! ${why}` : `Nee, ${BINS[bin].toLowerCase()}! ${why}`); } })));
  }
  march() {
    const g = this.g, s = g.state, m = this.s, n = m.demos || 0; m.demos = n + 1; m.demo = s.day; g._switching = true; g.hud.fade(true, 'Een heel kleine demonstratie later...');
    setTimeout(() => {
      s.time += MARCH; if (s.regina && s.regina.by) s.regina.by += MARCH; // Regina rekent de demonstratie niet mee
      s.happy = Math.min(100, s.happy + 10); s.energy = Math.max(4, s.energy - 5); g._gain(8); g._snapCam(); g.hud.fade(false); g._switching = false; g.saver.soon();
      g.hud.say(`${DEMO[n % DEMO.length]}\nJe wordt er moe maar gelukkig van.`); this.bye();
      if (!m.lid && m.demos >= JOIN) this.asks = true;
    }, 3000);
  }
  join() {
    const g = this.g, m = this.s;
    this.ask(`Je liep nu al ${m.demos} keer mee, Frans. Kom je bij Ezinge Kan Groener? We zijn nu met één lid en een vlag.`, [
      { label: 'Ik doe mee', fn: () => { m.lid = true; g.sound.sfx('quest'); g._confetti(); g.state.happy = Math.min(100, g.state.happy + 20); g.prog.xp(20); g.saver.soon(); g.hud.say(`${P}: ${JOINED}`); g.hud.say('Regina appt: Penningmeester! Van een knoop! Ik ben trots op je, schat.\nJe krijgt een hartje.'); } },
      { label: 'Ik loop liever los mee', fn: () => g.hud.say(`${P}: Snap ik. Druk van bovenaf werkt niet. Ik vraag het je gewoon de volgende keer weer!`) }]);
  }

  actors() {
    if (this.g.floorIdx !== 0) return [];
    const out = [], put = (im, x, y, ox) => { const X = Math.round(x * PPM) - ox, Y = Math.round(y * PPM) - im.height; out.push({ base: y * PPM, z: 1, sh: { img: im, x: X, y: Y }, drawFn: (c, cx, cy) => c.drawImage(im, X - cx, Y - cy) }); };
    if (this.s.lid) put(this.img.bord, SIGN[0], SIGN[1], 9);
    if (this.mode === 'weg') return out;
    const t = this.g.t, I = this.img, f = Math.floor(t * 5) % 2, w = Math.floor(t * 2.5) % 2, [x, y] = this.at;
    put(this.mode === 'komt' ? I.heen[f] : this.mode === 'gaat' ? I.terug[f] : (this.wordT > 0 && Math.floor(t * 7) % 2 ? I.praat : t % 3.1 < 0.15 ? I.knip : I.sta)[w], x, y, 9); return out;
  }
  bubble(ctx) { if (this.wordT > 0 && this.mode !== 'weg' && this.g.floorIdx === 0 && this.g.phase === 'play') { const [x, y] = this.at; this.g.high.bubble(ctx, this.word, x * PPM, y * PPM - 46, this.wordT); } }
}
