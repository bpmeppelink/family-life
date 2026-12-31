// De demonstrant woont ook in het dorp en demonstreert voor alles wat groen, eerlijk of zielig is. Vaak in zijn eentje.
// Gewoon Robin: gebruik de naam, of hij en zijn. Geen uitleg of grappen over voornaamwoorden.
// De grap is het fanatisme (lijm, havermelk, afvalcontrole), en de demonstrant heeft ook gewoon weleens gelijk.
// Zijn tegenstanders zijn de pastoor en de politicus. De naam staat op één plek: ACTIVIST in portraits.js.
import { PPM } from './pix.js';
import { vertel } from './vertel.js';
import { Bezoeker } from './bezoeker.js';
import { portrait, ACTIVIST, PASTOOR } from './portraits.js';
import { comes, agenda, next } from './bezoek.js';
import { SHORT } from './politicusart.js';
import { activistSprite, beeSign } from './activistart.js';

const P = ACTIVIST.split(' ')[0];
// drie plekken in de tuin: 's middags op het gras bij het prikbord, en soms 's ochtends tegenover de pastoor of tegenover de slapende politicus
const PLEK = { gras: [15.1, 30.2], raad: [15.7, 29.6], tuin: [14.6, 31] };
const HOURS = { gras: [12 * 60 + 30, 17 * 60], raad: [9 * 60, 11 * 60 + 40], tuin: [8 * 60 + 20, 10 * 60 + 40] };
const FIRST_DAY = 2, SPEED = 1.9, REST = 3, JOIN = 3, MARCH = 45, COINS = 2; // SPEED in m per seconde; dagen tussen twee demonstraties; na hoeveel keer de demonstrant je vraagt; minuten per demonstratie; munten per goed antwoord
const SIGN = [12.25, 28.9];
const pick = (l) => l[Math.floor(Math.random() * l.length)];

// wat de demonstrant zegt, per antwoord van Frans wat hij terugzegt, en soms een reactie van iemand anders
const HELLO = [`Ik heb me nog niet eens voorgesteld! Ik ben ${P}, ik woon ook in het dorp. Je ziet me vaak met een bord of een vlag, want er is hier genoeg om voor op te komen.`, [
  ['Aangenaam, ik ben Frans', 'Leuk je te ontmoeten, Frans! Als je iets wilt weten over bijen of over je afval, dan moet je bij mij zijn.'],
  ['Waar demonstreer je voor?', 'Voor het klimaat, voor de bijen en voor de bus. Vooral die bus is belangrijk, want zonder bus komen veel ouderen het dorp niet meer uit.']],
`Sabina appt: Heb je ${P} ontmoet? Leuk mens! Hij heeft vorig jaar in zijn eentje het bushokje gered. Zet je wel de bakken goed?`];
const TALKS = [
  ['Ik heb gisteren gedemonstreerd op het dorpsplein, voor de bus. Er kwamen niet zo veel mensen als ik had gehoopt.', [
    ['Hoeveel kwamen er?', 'Eentje, en dat was ik. Maar de buschauffeur heeft wel naar me getoeterd, dus hij weet nu dat ik achter hem sta.'],
    ['Wat jammer voor je', 'Ach, het geeft niet. Anita bracht me een kop soep, en die heeft ook meteen haar handtekening gezet.']]],
  ['Vanochtend heb ik actie gevoerd bij het gemeentehuis. Ik had mijn hand aan de deur vastgeplakt, zodat ze wel naar me moesten luisteren.', [
    ['En, hielp het?', 'Niet echt. Het bleek een schuifdeur te zijn, dus ik ging de hele ochtend met iedereen mee heen en weer.'],
    ['Doet dat geen pijn?', 'Nee hoor, ik gebruik lijm van aardappelzetmeel. Die laat los als het regent, en toen ging het regenen.']]],
  ['Ik heb een thermoskan koffie bij me, met havermelk. Wil je een kopje? Er is genoeg voor ons allebei.', [
    ['Lekker, graag', 'Alsjeblieft! Ik vind het altijd fijn om even samen koffie te drinken. Dan hoef ik een keer niemand te overtuigen.'],
    ['Heb je ook gewone melk?', 'Nee, sorry, die drink ik zelf niet. Maar proef het eens, je merkt er bijna niets van.']]],
  ['Weet je dat er vroeger veel meer bijen in het dorp zaten? Er liggen nu overal tegels, dus ze kunnen bijna geen bloemen meer vinden.', [
    ['Wat kan ik doen?', 'Je doet al heel veel, want jouw tuin staat vol. Als je ergens nog een hoekje over hebt, zet er dan wat bloemen in.'],
    ['Bijen prikken toch?', 'Alleen als ze schrikken. Als je rustig blijft staan, dan vliegen ze gewoon om je heen. Dat geldt trouwens ook voor mij.']],
  `Buurvrouw Anita: ${P} heeft gelijk van die bijen, lieverd. Ik heb meteen een zakje bloemzaad gegeven.`],
  ['Je gelooft het niet, maar boer Henk en ik waren het gisteren ergens over eens. We willen allebei dat de bus blijft rijden.', [
    ['Gefeliciteerd!', 'Dank je. We wisten allebei niet zo goed wat we toen moesten zeggen, dus hebben we het maar over het weer gehad.'],
    ['Hoe kwam dat zo?', 'Zijn trekker was kapot, dus hij moest zelf met de bus naar de bakker. Daarna vond hij hem ineens heel belangrijk.']],
  `Boer Henk: ${P}? Die heeft zijn fiets bij mij in de schuur staan. Tijdelijk, zei hij! Dat is nu vier jaar geleden.`],
  ['Vind je mijn trui mooi? Ik heb hem al elf jaar. Mijn oma heeft hem gemaakt van een oud gordijn.', [
    ['Hij staat je goed', 'Dank je! Ik koop bijna nooit nieuwe kleren. Als er een gat in zit, dan maak ik het gewoon weer dicht.'],
    ['Is dat wel warm genoeg?', 'Jazeker. Het was een dik gordijn, want mijn oma woonde aan een drukke weg.']]],
  ['Ik maak me zorgen over de bus. Hij rijdt nog maar twee keer per dag, en Anita moet er straks mee naar het ziekenhuis.', [
    ['Daar heb je gelijk in', 'Fijn dat je dat zegt. Ik ben het niet gewend dat iemand het meteen met me eens is. Ik had nog een hele uitleg klaar.'],
    ['Ik breng haar wel', 'Dat is lief van je, en dat zal ze fijn vinden. Maar er zijn nog meer mensen zonder auto, en die kun je niet allemaal brengen.']],
  'Buurvrouw Anita: We hebben al driehonderd handtekeningen voor de bus, Frans! Bijna het hele dorp heeft getekend.'],
  ['Ik probeer een week te leven zonder plastic. Het is lastiger dan ik dacht, want in de winkel zit overal een zakje omheen.', [
    ['En brood dan?', 'Dat haal ik bij bakker Joost, met mijn eigen tas. Hij vindt het prima, want het scheelt hem ook weer zakken.'],
    ['Wil je wat eieren van mij?', 'Dat is aardig, maar ik eet geen eieren. Geef ze maar aan Anita, die bakt er weer een cake van.']]],
  ['Gisteren heb ik de hele dag bij de oude eik gezeten. Ik had gehoord dat ze hem wilden kappen, en dat wilde ik tegenhouden.', [
    ['En, staat hij er nog?', 'Ja! Aan het eind van de dag kwam er iemand van de gemeente. Die zei dat ze alleen de dode takken gingen weghalen.'],
    ['De hele dag alleen?', 'Nee, Manny kwam naast me zitten. Hij wist niet waar het over ging, maar hij vond het een fijne plek.']],
  `Buurman Manny: ${P} zat bij die boom, man, dus ik ben ernaast gaan zitten. Het was heel gezellig. En lekker in de schaduw.`],
  ['Mensen denken vaak dat ik tegen boeren ben, maar dat is helemaal niet zo. Ik vind juist dat ze een eerlijke prijs moeten krijgen.', [
    ['Weet Henk dat?', 'Ik heb het hem verteld. Hij was het met me eens, en daar schrok hij zo van dat hij meteen naar huis is gegaan.'],
    ['Dat klinkt redelijk', 'Dank je. Ik ben best redelijk, hoor. Alleen hoor je dat niet zo goed als ik door een megafoon praat.']]],
  ['Bij ons thuis beslissen we alles samen. Nu moeten we een nieuwe kleur kiezen voor de keuken, en daar praten we al drie weken over.', [
    ['Wat vind jij mooi?', 'Ik wil graag geel, maar een van mijn huisgenoten krijgt daar hoofdpijn van. Dus nu kijken we naar heel licht geel.'],
    ['Kun je niet stemmen?', 'Dat kan, maar dan is er altijd iemand die verliest. Wij praten liever door tot iedereen het een goed idee vindt.']]],
  ['Soms twijfel ik wel, hoor. Dan sta ik daar met mijn bord en dan vraag ik me af of het wel helpt.', [
    ['Je hebt het bushokje gered', 'Ja, dat is waar. Als ik eraan twijfel, moet ik gewoon even langs dat bushokje lopen. Dank je, Frans.'],
    ['Waarom ga je dan door?', 'Omdat ik me nog slechter voel als ik niets doe. En ik kom op deze manier wel met iedereen aan de praat.']]],
  ['Ik heb Henk verteld dat hij Kwame met rust moet laten. Dat gemopper moet maar eens afgelopen zijn, vind ik.', [
    ['Wat vond Kwame daarvan?', 'Eerlijk gezegd ben ik vergeten dat aan hem te vragen. Dat had ik natuurlijk eerst moeten doen. Ik ga straks even langs.'],
    ['Goed dat je hem helpt', 'Dat wil ik graag, want hij hoort er gewoon bij. Al zegt hij zelf dat hij het prima alleen afkan met Henk.']],
  `Kwame: ${P} bedoelt het goed. Ik heb gezegd dat ik zelf wel met Henk praat, en toen hebben we samen een boterham gegeten.`],
];
// ruzie met de pastoor: wat de demonstrant zegt, wat hij zegt, en de antwoorden als Frans kiest voor de demonstrant, voor hem of voor koffie
const CHURCH = [
  ['Die kerk staat bijna de hele week leeg, en toch staat de verwarming aan. Leg er dan tenminste zonnepanelen op!', 'Wij krijgen ons licht al van boven, mijn kind.', ['Zie je wel, Frans snapt het! Als het licht toch van boven komt, dan kunnen we het net zo goed opvangen.', 'Ik snap best dat zo\'n oude kerk mooi moet blijven. Maar ik blijf erover beginnen, dat weet hij.', 'Goed idee, koffie. Ik zei net tegen hem dat we ook met de verwarming kunnen beginnen. Daar gaat hij over nadenken.']],
  ['Jullie doen het wijwater in plastic flesjes. Dat is toch zonde van al dat plastic?', 'Over wat zonde is ga ik hier, en dit is er geen.', ['Dank je, Frans! Met glazen flesjes kan het ook, en die kun je gewoon weer vullen.', 'Vooruit, het zijn er ook niet zo veel. Maar ik ga ze na de dienst wel ophalen, voor de plasticbak.', 'Onder de koffie zei hij dat hij nog een kast vol glazen flesjes heeft. Die gaat hij weer gebruiken!']],
  ['Iedereen moet erbij horen in dit dorp. Dat roep ik nu al jaren!', 'Heb je naaste lief. Dat roep ik al meer dan dertig jaar!', ['Wacht eens even. Als ik goed luister, dan zegt hij eigenlijk hetzelfde als ik.', 'Als ik goed luister, dan zeg ik eigenlijk hetzelfde als hij. Alleen gebruikt hij er een orgel bij.', 'We kwamen er bij de koffie achter dat we precies hetzelfde willen. Dat was even schrikken voor ons allebei.']],
  ['Die klokken beginnen al om acht uur \'s ochtends te luiden. Mensen willen ook weleens uitslapen!', 'En jouw megafoon dan? Die hoor ik tot in de sacristie.', ['Dank je, Frans. Ik vraag niet of ze stoppen, alleen of het een uurtje later kan.', 'Daar heeft hij wel een punt. Ik zal de megafoon wat zachter zetten, dan mag hij zijn klokken houden.', 'We hebben iets afgesproken. Hij luidt op zaterdag wat later, en ik laat op zondag de megafoon thuis.']],
];
// ruzie met de politicus, op dezelfde manier; hij slaapt er half doorheen
const COUNCIL = [
  ['Ik wil dat het klimaat bovenaan de agenda komt te staan!', 'De agenda is al vol. We beginnen altijd met de opening, en die duurt een uur.', ['Hoor je dat? Frans is het met me eens. Dan zijn we al met zijn tweeën, en zo begint het altijd.', 'Een uur voor de opening! Dan begrijp ik wel waarom ze nooit aan het klimaat toekomen.', 'Hij is met het kopje in zijn hand weer in slaap gevallen. Maar hij heeft wel beloofd dat hij erover nadenkt.']],
  ['Jullie heten Partij voor VERANDERING. Noem dan eens één ding dat je hebt veranderd!', 'Ik heb een keer een andere stropdas omgedaan.', ['Precies, dat bedoel ik nou. Een stropdas is geen verandering, daar heeft de bus niets aan.', 'Nou ja, je moet ergens beginnen. Dan vraag ik de volgende keer om een groene stropdas.', 'Bij de koffie zei hij dat hij de bus eigenlijk ook wel handig vindt. Dat had ik niet verwacht!']],
  ['Hij wil dat alle heggen precies even hoog worden. Maar waar moeten de egels dan door?', 'Een egel kan daar een formulier voor invullen.', ['Dank je, Frans. Een egel heeft gewoon een gat onder in de heg nodig, geen formulier.', 'Goed, laat die heggen dan maar even hoog worden. Als er maar een gat onder zit voor de egels.', 'We zijn eruit! De heggen worden even hoog, en in elke heg komt onderaan een gat voor de egels.']],
  ['Ik heb driehonderd handtekeningen opgehaald voor de bus. Daar moet je iets mee doen!', 'Dat heb ik ook gedaan. Ik heb ze op een nette stapel gelegd.', ['Dat helpt Anita niet als ze naar het ziekenhuis moet. Ik ben blij dat jij dat ook ziet, Frans.', 'Het is een nette stapel, dat moet ik toegeven. Maar je kunt er niet mee naar de stad.', 'Hij is de namen gaan lezen, en hij zag dat zijn eigen buurvrouw ook heeft getekend. Nu neemt hij de stapel mee naar de raad.']],
];
// geroep over en weer als ze tegenover elkaar staan: [de demonstrant, pastoor]
const SHOUT_CHURCH = [['Zonnepanelen op de kerk!', 'Eerst een nieuw dak!'], ['De aarde warmt op!', 'De koffie ook. Kom binnen!'], ['Weg met die klokken!', 'Weg met die megafoon!'], ['Kaarsen zijn fijnstof!', 'Kaarsen zijn sfeer!'], ['Ik bid niet!', 'Dan doe ik het voor je!']];
const SHOUT_COUNCIL = [['Wakker worden! De aarde warmt op!', 'Zzz... lekker warm...'], ['Wij eisen actie!', 'Zzz... na de rondvraag...'], ['Red de bus!', 'Zzz... volgende halte...'], ['Weg met alle tegels!', 'Zzz... wie zijn regels?'], ['Verandering! Het staat op je bord!', 'Zzz... aanbieding...']];
const SHOUT = ['Wat willen we? Compost!', 'Red de bij!', 'Wanneer willen we het? Nu!', 'Handen af van de bus!', 'Geen planeet B!', 'Meer bloemen, minder tegels!', 'Doppen erop laten, Frans!'];
const BYE = ['Hou vol, Frans!', 'Vergeet je bakken niet!', 'Ik moet door, er is nog zoveel mis!', 'Samen sterk! Ook met z\'n tweeën!'];

// afvalcontrole: wat het is, in welke bak het hoort, en wat de demonstrant erover zegt
const BINS = ['Groenbak', 'Papier', 'Plastic', 'Restafval'];
const WASTE = [
  ['een bananenschil', 0, 'De makkelijkste. Daar kun je goede compost van maken.'], ['een pizzadoos vol kaas en vet', 3, 'Met vet erop is karton verloren. Alleen het schone stuk kan bij het papier.'], ['een kassabon', 3, 'Dat lijkt papier, maar er zit een laagje op. Bijna iedereen heeft deze fout.'],
  ['een leeg pak havermelk', 2, 'Melkpakken horen bij het plastic. Lekker merk trouwens.'], ['een oude krant', 1, 'Eerst lezen, dan scheiden. Zo hoort het.'], ['eierschalen', 0, 'Die worden mooie compost voor je wortels.'],
  ['een yoghurtbekertje', 2, 'Leeg lepelen is genoeg, uitwassen hoeft niet.'], ['een vies stuk keukenpapier', 3, 'Vies papier kunnen ze niet meer hergebruiken.'], ['een folder van boer Henk', 1, 'Gewoon papier, wat er ook op staat.'],
  ['een lege shampoofles', 2, 'Dop erop laten! Dan raakt de dop niet kwijt.'], ['een klokhuis', 0, 'Daar zijn de pissebedden in de composthoop ook blij mee.'], ['een kapotte stofzuigerzak', 3, 'Ja, helaas. Daar is nog geen betere bak voor.'],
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
// De demonstrant merkt dingen op; [hoe de tekst begint, wat hij zegt]
const NOTICE = {
  stove: ['Er plakt een briefje op het raam. De lijm houdt niet.', ['Ik zie rook! Hout stoken is fijnstof, Frans.\nFrans: Het is ook fijn.\nDat staat er anders niet voor!', 'Weer die kachel? Trek een trui aan! Ik heb er nog een, hij was vroeger een gordijn.', 'Mag ik heel even bij je kachel komen zitten? Alleen om te controleren. Ik heb koude voeten.']],
  trash: ['Er gaat een deksel van de container open. Er zit een muts onder.', ['Netjes buiten gezet, Frans! Maar er zat een theezakje bij het papier.\nFrans: Zit je daar al lang?\nSinds het ontbijt.', 'Ik heb je afval een cijfer gegeven: een acht min. Die min is voor het rietje.', 'Prachtig gescheiden! Ik heb er een foto van gemaakt voor mijn huisgenoten.']],
};

export class Activist extends Bezoeker {
  constructor(game) {
    super(game, { key: 'activist', naam: ACTIVIST, plek: PLEK.gras, speed: SPEED, hoog: 46 }); this.plek = 'gras'; this.bellen = true; this.shout = 1.5; this.reply = null; this.seen = null; this.note = null;
    const two = (o) => [0, 1].map((wave) => activistSprite({ ...o, wave })); this.img = { sta: two({}), praat: two({ talk: true }), knip: two({ blink: true }), heen: [1, 2].map((step) => activistSprite({ back: true, step, wave: step - 1 })), terug: [1, 2].map((step) => activistSprite({ step, wave: step - 1 })), bord: beeSign() };
  }
  get find() { return new RegExp(`^Praten met ${ACTIVIST}`); }
  // 's middags op het gras. 'tuin' en 'raad' (ruzie met de pastoor of het raadslid) staan niet meer in de agenda, want er is maar één bezoeker tegelijk. Eén keer per dag gekozen, zodat hij niet halverwege omdraait
  get today() {
    const s = this.g.state, w = agenda(s.day).activist, met = (k) => this.s.met && s[k] && s[k].met && !(s.weg && s.weg[k] > s.day);
    return (s.today.robin ||= w === 'tuin' && met('pastoor') ? 'tuin' : w === 'raad' && met('politicus') ? 'raad' : 'gras');
  }
  get due() { const s = this.g.state, [a, b] = HOURS[this.today]; return s.day >= FIRST_DAY && !!comes(s, 'activist') && !s.today.activist && s.time >= a && s.time < b; }
  kies() { this.plek = this.today; return PLEK[this.plek]; }
  actions(add) { if (this.here && !this.g.state.today.activist) add(0, this.plaats, 1.3, `Praten met ${ACTIVIST}`, () => this.talk(), 'hand', true); }

  update(dt) {
    const g = this.g, garden = g.floorIdx === 0; this.wordT = Math.max(0, this.wordT - dt);
    if (g.hud._dlgOpen || g.hud.mini.game) return; // tijdens het gesprek blijft de demonstrant staan
    const calm = g.regina._calm() && !g.under && !g.party.in; this.notice(dt, calm);
    if (this.asks && calm) { this.asks = false; this.join(); return; } // pas na het verslag van de demonstratie
    this.loop(dt, this.mag, `${this.s.met ? P : 'Iemand'} loopt met een vlag achterom je tuin in.`);
    if (this.reply && (this.reply.t -= dt) <= 0) { const { who, text } = this.reply; this.reply = null; if (this.here && who.here) who.say(text); }
    if (!this.here || !garden || !calm) return;
    this.shout -= dt; if (this.shout > 0) return; this.shout = 7 + Math.random() * 4;
    const f = this.foe; if (f) { const [a, b] = pick(f.shout); this.say(a, 2.3); this.reply = { who: f.who, text: b, t: 2.4 }; if (f.key === 'raad') f.who.snore = 7; else f.who.shout = Math.max(f.who.shout, 7); f.who.wordT = 0; } else this.say(pick(SHOUT));
  }
  // de tegenstander die er nu ook staat
  get foe() {
    const g = this.g; if (!this.here) return null; if (this.plek === 'tuin' && g.pastoor.here) return { key: 'kerk', who: g.pastoor, name: PASTOOR, label: 'De pastoor', list: CHURCH, shout: SHOUT_CHURCH };
    return this.plek === 'raad' && g.politicus.here ? { key: 'raad', who: g.politicus, name: SHORT, label: SHORT, list: COUNCIL, shout: SHOUT_COUNCIL } : null;
  }
  night() { super.night(); this.reply = null; this.note = null; this.asks = false; }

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
    if (this.s.met && this.foe) { this.kijk(); this.fight(); return; }
    const m = this.s, n = m.n || 0, praatje = m.met ? TALKS[n % TALKS.length] : HELLO;
    this.bezoek({ praatje, dag: `Dag, ${P}`, extra: () => this.keuzes(), klaar: (soort) => { if (soort === 'praatje') next(m, n, TALKS.length); m.met = true; this.done(); this.after = soort === 'verhaal' ? null : praatje[2]; } });
  }
  dag() { this.bye(); }
  fight() {
    this.einde = { dag: `Dag, ${P}`, extra: () => this.keuzes(), over: 0 }; const g = this.g, m = this.s, f = this.foe, n = m[f.key] || 0, [a, b, r] = f.list[n % f.list.length]; this.wordT = 0; f.who.wordT = 0; this.reply = null;
    const go = (i, happy) => () => { m[f.key] = n + 1; m.ruzie = (m.ruzie || 0) + 1; this.done(happy); if (i === 2) g._hearts(g.player.x, g.player.y - 34); this.menu(r[i]); };
    this.ask(`${P}: ${a}\n${f.name}: ${b}`, [{ label: `${P} heeft gelijk`, fn: go(0, 3) }, { label: `${f.label} heeft gelijk`, fn: go(1, 3) }, { label: 'Ik zet koffie voor jullie', fn: go(2, 5) }]);
  }
  // één ding tegelijk: de ene keer vraagt hij Frans mee naar de demonstratie, de andere keer helpt hij met het afval
  keuzes() {
    const s = this.g.state, m = this.s, demo = (m.n || 0) + (m.ruzie || 0) + (m.hfst || 0) > 0 && s.day - (m.demo || -9) >= REST;
    if (!m.bod || m.bod[0] !== s.day) m.bod = [s.day, demo && !(m.bod && m.bod[1] === 'demo') ? 'demo' : 'afval'];
    if (m.bod[1] === 'demo') return demo ? [{ label: 'Ja, ik loop met je mee', fn: () => { this.af = false; this.march(); } }] : [];
    return s.today.afval ? [] : [{ label: 'Ja, help me met het afval', fn: () => { s.today.afval = 1; this.sort(0, 0, ''); } }];
  }
  brug(n, o) {
    if (/loop/.test(o[0].label)) return `${n > 1 ? 'En dan nog iets. Ik' : 'Zeg, ik'} ga straks demonstreren voor de bus, op het dorpsplein. Heb je zin om mee te lopen?`;
    return /afval/.test(o[0].label) ? `${n > 1 ? 'En dan nog iets.' : 'Zeg, nu ik hier toch ben.'} Zal ik je helpen met je afval? Dan zoeken we samen uit wat in welke bak hoort.` : super.brug(n);
  }
  menu(text) { vertel(this.g, ACTIVIST, this.s, [text], () => this.slot(2)); }
  bye() { this.say(pick(BYE), 3); if (this.after) this.g.hud.say(this.after); this.after = null; }

  // drie dingen in de goede bak; per goed antwoord wat statiegeld
  sort(i, good, back) {
    const g = this.g, s = g.state, m = this.s;
    if (i === 3) {
      if (good) { s.coins += good * COINS; g.sound.sfx('coin'); g._gain(good * 2); } g.saver.soon();
      this.menu(`${back} ${good === 3 ? 'Alles goed! Jij weet er echt al veel van.' : good ? `${good} van de 3 goed. Dat is een mooi begin.` : 'Helaas, geen een goed. Volgende keer beter.'}${good ? ` Hier is ${good * COINS} munten statiegeld.` : ''}`); return;
    }
    const w = m.w || 0, [what, bin, why] = WASTE[w % WASTE.length]; m.w = w + 1;
    this.ask(`${back ? `${back}\n` : ''}Waar hoort dit: ${what}?`, BINS.map((label, b) => ({ label, fn: () => { g.sound.sfx(b === bin ? 'done' : 'bad'); this.sort(i + 1, good + (b === bin ? 1 : 0), b === bin ? `Goed! ${why}` : `Nee, ${BINS[bin].toLowerCase()}! ${why}`); } })));
  }
  march() {
    const g = this.g, s = g.state, m = this.s, n = m.demos || 0; m.demos = n + 1; m.demo = s.day; g._switching = true; g.hud.fade(true, 'Een heel kleine demonstratie later...');
    setTimeout(() => {
      s.time += MARCH; if (s.regina && s.regina.by) s.regina.by += MARCH; // Sabina rekent de demonstratie niet mee
      s.happy = Math.min(100, s.happy + 10); s.energy = Math.max(4, s.energy - 5); g._gain(8); g._snapCam(); g.hud.fade(false); g._switching = false; g.saver.soon();
      g.hud.say(`${DEMO[n % DEMO.length]}\nJe wordt er moe maar gelukkig van.`); this.bye();
      if (!m.lid && m.demos >= JOIN) this.asks = true;
    }, 3000);
  }
  join() {
    const g = this.g, m = this.s;
    this.ask(`Je liep nu al ${m.demos} keer mee, Frans. Kom je bij Ezinge Kan Groener? We zijn nu met één lid en een vlag.`, [
      { label: 'Ik doe mee', fn: () => { m.lid = true; g.sound.sfx('quest'); g._confetti(); g.state.happy = Math.min(100, g.state.happy + 20); g.prog.xp(20); g.saver.soon(); g.hud.say(`${P}: ${JOINED}`); g.hud.say('Sabina appt: Penningmeester! Van een knoop! Ik ben trots op je, schat.\nJe krijgt een hartje.'); } },
      { label: 'Ik loop liever los mee', fn: () => g.hud.say(`${P}: Snap ik. Druk van bovenaf werkt niet. Ik vraag het je gewoon de volgende keer weer!`) }]);
  }

  actors() {
    if (this.g.floorIdx !== 0) return [];
    const out = [], put = (im, x, y, ox) => { const X = Math.round(x * PPM) - ox, Y = Math.round(y * PPM) - im.height; out.push({ base: y * PPM, z: 1, sh: { img: im, x: X, y: Y }, drawFn: (c, cx, cy) => c.drawImage(im, X - cx, Y - cy) }); };
    if (this.s.lid) put(this.img.bord, SIGN[0], SIGN[1], 9);
    if (!this.zichtbaar) return out;
    const I = this.img, w = Math.floor(this.g.t * 2.5) % 2; out.push(this.teken(this.beeld({ sta: I.sta[w], praat: I.praat[w], knip: I.knip[w], heen: I.heen, terug: I.terug }), 9)); return out;
  }
}
