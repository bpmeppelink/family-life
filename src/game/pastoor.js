// De pastoor van het dorp. Hij komt vaak 's ochtends langs met een wijze les en wil Frans dolgraag in de kerk hebben.
// Drinkt Frans bier of doet hij iets met wiet, dan weet hij dat meteen: dat is van de duivel.
// Toon: warm. De grap gaat over zijn aandringen, nooit over het geloof zelf. Zijn naam staat op één plek: PASTOOR in portraits.js.
import { churchNow } from './kerk.js';
import { vertel } from './vertel.js';
import { Bezoeker } from './bezoeker.js';
import { canvas, makeSprite, rng } from './pix.js';
import { comes, next } from './bezoek.js';
import { addPortrait, portrait, PASTOOR } from './portraits.js';
import { SHORT } from './politicusart.js';

const SPOT = [12.8, 30.4], SPEED = 1.8; // waar hij staat op het klinkerpad (m), en meters per seconde
const FIRST_DAY = 2, START = 8 * 60, END = 11 * 60;  // vanaf dag 2, tussen acht en elf; daarna is het erf voor boer Henk
const BLESS = 4, REST = 3, JOIN = 3, SERMON = 60;    // plantjes per zegen, dagen tussen twee diensten, na hoeveel diensten hij je vraagt, minuten per dienst
const pick = (l) => l[Math.floor(Math.random() * l.length)];

// wat hij zegt, en per antwoord van Frans wat hij terugzegt
const HELLO = [`Maar laat ik me eerst eens voorstellen. Ik ben ${PASTOOR}, van de kerk hier in het dorp. Ik heb een plekje voor je vrijgehouden. Voorste rij!`, [
  ['Aangenaam, ik ben Frans', 'Dat weet ik. Ik bid al voor je sinds de verhuiswagen de straat in reed. Vooral toen ik die biertap naar binnen zag gaan.'],
  ['Ik ben niet zo van de kerk', 'Dat zeggen ze allemaal. Geeft niks, ik heb geduld. En ik kom vaak langs.']]];
const TALKS = [
  ['Alcohol is van de duivel, Frans. Eén glas en hij zit al naast je aan de bar.', [
    ['En de miswijn dan?', 'Dat is geen drinken. Dat is werk.'],
    ['Betaalt hij ook een rondje?', 'Nooit! Daar kun je hem aan herkennen.']]],
  ['Wiet is ook van de duivel. Hij heeft het zelf geplant, let maar op die puntige blaadjes.', [
    ['Het zijn tomaten, vader', 'Tomaten. Juist. Dan heeft buurman Manny gisteren wel een heel vrolijke tomaat gerookt.'],
    ['Alles groeit toch van boven?', 'Hm. Daar heb je een punt. Dat neem ik mee naar mijn volgende gebed.']]],
  ['Ledigheid is des duivels oorkussen. Weet je wat dat betekent?', [
    ['Dat ik moet werken', 'Heel goed! Je klinkt nu al als Sabina.'],
    ['Dat de duivel goed slaapt', 'Eh... nee. Of ja. Zo had ik het nog nooit bekeken.']]],
  ['Heb je naaste lief, Frans. Zo staat het geschreven.', [
    ['Ook Patricia?', 'Liefhebben, ja. Maar wel met de deur open en je schoenen aan.'],
    ['Ook boer Henk?', 'Ook boer Henk. Ik zeg niet dat het makkelijk is. Ik oefen zelf al dertig jaar.']]],
  ['Wie zaait, zal oogsten. Jij hebt een moestuin, dus jij snapt al de helft van mijn preek.', [
    ['En de andere helft?', 'Die gaat over het dak van de kerk. Dat lekt, en daar staat een busje voor.'],
    ['Ook als de kippen erbij kunnen?', 'Dan oogst de kip. Ook dat is een wijze les.']]],
  ['In het begin was er licht. En om tien uur was er koffie, met koek. Dat vergeten de mensen altijd.', [
    ['Wat voor koek?', 'Roomboter. Kijk, nu begin je te luisteren!'],
    ['Ik heb thuis ook koffie', 'Maar heb je thuis ook een orgel? Dat dacht ik al.']]],
  ['Een mens leeft niet van brood alleen.', [
    ['Ook van eieren', 'Dat stond er niet bij. Maar als je er een paar over hebt, zeg ik geen nee.'],
    ['Bakker Joost denkt van wel', 'Bakker Joost zit elke week achterin. Hij luistert met één oor en telt met het andere zijn broodjes.']]],
  ['Wie zonder zonde is, werpe de eerste steen.', [
    ['Ik gooi niks, hoor', 'Heel verstandig. Vorig jaar ging er een raam van de kerk aan. Dat was Henk.'],
    ['Hebt u ook zonden, vader?', 'Eén. Ik neem weleens twee koekjes en zeg dan dat het er één was.']]],
  ['Keer ook de andere wang toe, Frans. Al zie ik dat daar soms lippenstift op zit.', [
    ['Dat is tomatensaus', 'Tomatensaus in de vorm van een mond. De wegen van de keuken zijn ondoorgrondelijk.'],
    ['Dat was mijn tante', 'Dan heb je een erg jonge tante. Met roze gordijntjes, geloof ik.']]],
  ['Het koor zoekt nog een bas. Jij hebt het postuur ervoor, en wij hebben de gewaden.', [
    ['Ik zing zo vals als een kraai', 'De Heer hoort alles, maar hij klaagt nooit. De organist wel.'],
    ['Ik speel liever drums', 'Drums in de kerk? Hm. Dan blijft er tenminste niemand slapen. Ik ga het voorstellen!']]],
  ['Noach nam van elk dier twee mee. Ik zag dat jij al aardig op weg bent met je kippen.', [
    ['Gaat het dan regenen?', 'Dit is Groningen, mijn zoon. Het gaat altijd regenen.'],
    ['Ik bouw geen boot', 'Dat zei zijn buurman ook. Daar hebben we nooit meer iets van gehoord.']]],
  ['Klopt en u zal worden opengedaan. Daarom klop ik ook elke dag.', [
    ['En als ik niet opendoe?', 'Dan zwaai ik door het raam. Ik heb een ladder.'],
    ['U volhardt wel, zeg', 'Dank je! Volharding is een deugd. En ik woon hier vlakbij, dat scheelt.']]],
];
const SHOUT = ['Frans! Goed nieuws!', 'Psst, voorste rij!', 'Alles goed met je ziel?', 'Er is koffie na de dienst!', 'Mooie dag om te zingen!'];
const SHOUT_LID = ['Frans! Jij schenkt zondag koffie, hè?', 'Daar is mijn koffieman!', 'Alles goed met je ziel?', 'De koek is besteld, Frans!'], BYE_LID = ['Tot zondag, mijn zoon!', 'Zet jij de kopjes vast klaar?', 'Dag! En blijf van die tap af.'];
const BYE = ['Tot gauw, mijn zoon!', 'Ik bid voor je. Hard.', 'De voorste rij blijft vrij!', 'Dag! En blijf van die tap af.'];

// biechten: hij begint over het ergste wat Frans vandaag of kort geleden deed
const CONFESS = {
  slip: 'Frans: Ik ben bij de buurvrouw geweest. Tien minuten.\nWe zwijgen allebei even. Ga in bad, mijn zoon. En vertel het aan de vrouw die je hartjes stuurt.',
  bier: 'Frans: Ik heb bier gedronken.\nIk weet het. Je ruikt als het buurthuis na carnaval. Drink een glas water en denk aan je lever, want die is ook geschapen.',
  wiet: 'Frans: Er zat wiet in mijn soep. Of in mijn vloeitje. Dat weet ik niet meer.\nDaarom sta je al vijf minuten tegen de regenton te praten. Ik vergeef het je. De regenton ook.',
  niks: ['Frans: Ik heb een sok van Sabina bij het vuil gegooid.\nEén sok? Dan is er ook één eenzame sok achtergebleven. Denk daar maar eens over na.', 'Frans: Ik heb gezegd dat de afwas klaar was. De pan stond nog te weken.\nAch jongen. Zelfs de apostelen lieten weleens een pan weken.', 'Frans: Ik heb gelachen toen boer Henk in de sloot viel.\nIk ook. We houden het onder ons.', 'Frans: Ik heb een kip beloofd dat ze de liefste was. Allebei de kippen.\nDat is een lastige. Morgen aai je ze even lang.'],
};
// hij merkt het meteen als er bier of wiet in het spel is; [waar, wat hij zegt]
const DEVIL = {
  bier: ['Bier! Ik hoorde de tap tot in de kerk. Alcohol is van de duivel, Frans!\nFrans: Het was maar een kleintje.', 'Dat schuim, Frans, dat is de baard van de duivel zelf!\nFrans: Het smaakt anders best goed.', 'Zet dat glas neer! In de kerk schenken we koffie, en daar kun je ook wakker van liggen.', 'Elke keer als jij tapt, gaat er in de toren een klok scheef hangen. Van de duivel is het!'],
  wiet: ['Je ogen zijn zo rood als mijn gewaad! Dat duivelse kruid, Frans!\nFrans: Wauw. U bent echt heel erg rood, vader.', 'Weg met die duivelse dampen! Heb je trek? In de kerk is koek.\nFrans: Koek... Vertel eens wat meer over de kerk.', 'Zie je sterretjes, mijn zoon? Dat is geen openbaring. Dat is de wiet van de duivel!'],
  oogst: ['Ik ruik het tot in de biechtstoel! Wat pluk jij daar?\nFrans: Oregano, vader.\nDe oregano van de duivel, zul je bedoelen!', 'Er staat een tuin vol goeds, en jij plukt uitgerekend dat duivelse kruid!\nFrans: Het is voor de rug van Manny.'],
};
const WHERE = ['Er tikt iemand op het raam.', 'Er gaat een zolderraam open. Buiten staat een ladder.', 'Er tikt iemand op het raam.', 'Er bonst iemand op de deur van de schuur.'];
// de dienst: wat er die ochtend gebeurde
const CHURCH = [
  'Frans zat op de voorste rij. Na vijf minuten viel hij in slaap. Hij snurkte precies op de maat van het orgel.',
  'De preek ging over een man met een biertap in zijn schuur. Hij noemde geen namen, maar wel jouw huisnummer.',
  'Frans zong uit volle borst mee. Anita hield zijn hand vast. De organist hield zijn oren vast.',
  'Boer Henk zat achterin en mopperde dat de psalmen uit het buitenland komen. Hij kende ze wel allemaal uit zijn hoofd.',
  'Buurman Manny was er ook. Hij komt voor de rust, zegt hij. Bij de koffie at hij elf plakken koek.',
  `Raadslid ${SHORT} zat naast Frans en sliep al voor de eerste klok. Bij het amen stak hij zijn hand op en stemde voor.`,
];
// af en toe belt hij 's middags aan: wat hij wil, wat Frans kan doen (tekst, antwoord, munten) en anders een nee
const DOOR = [
  ['Ik kom met de collectebus, mijn zoon. Het dak van de kerk lekt precies boven het orgel. Heb je een paar muntjes?', ['Hier, 5 munten', 'Wat een gulle gever! Hiervoor krijg je een plekje dicht bij de verwarming.', 5], ['Ik ben blut, vader', 'Zalig zijn de armen. Maar ik zag net een nieuwe biertap naar binnen gaan.']],
  ['Ik was toevallig in de buurt. Al voor de vijfde keer. Zou er misschien koffie zijn?', ['Kom binnen, vader', 'Heerlijke koffie. Ik heb een foldertje onder je kopje gelegd. En onder je kussen. En in de koelkast.'], ['Ik eh... moet stofzuigen', 'Een schoon huis, een schone ziel! Ik wacht hier wel tot je klaar bent.']],
  ['Ik heb een folder voor je: tien redenen om op tijd in de kerk te zijn. Reden één is de koek.', ['Geef maar hier', 'Lees hem voor het slapengaan. Reden zeven gaat over bier. Reden acht ook.'], ['Ik heb een sticker: geen reclame', 'Die sticker heb ik er zelf vanaf gehaald, mijn zoon. Dit is geen reclame. Dit is redding.']],
  ['Is dat wierook wat ik ruik, Frans? Of is het dat kruid van de duivel?', ['Wierook, natuurlijk', 'Mooi! Dan neem ik een zakje mee voor de dienst.\nFrans: Nee! Eh... het is op.'], ['Dat is de soep', 'Dan bid ik voor je soep. Hard, en vanaf een veilige afstand.']],
  ['Het koor repeteert vanavond en we hebben maar één man. Hij is negentig en hij slaapt. Zing jij even iets voor?', ['Laaa!', 'Prachtig! De kippen van de buren zijn er stil van. Je hoort nog van ons.'], ['Ik ben hees', 'Dat hoorde ik gisteren in de tuin anders niet. Je zong een heel lied voor een wortel.']],
];
// af en toe vraagt hij zelf om een bijdrage voor het dak: [vraag, dank, als Frans nee zegt]
const GEEF = [
  ['Ik begin er niet graag over, mijn zoon, maar het regent nog steeds op het orgel. Kun jij iets missen voor het dak?', 'Dank je wel, mijn zoon. Daar ben ik echt blij mee.', 'Dat geeft helemaal niets. Ik vraag het gewoon een andere keer nog eens.'],
  ['We zijn weer aan het sparen voor het dak. Anita heeft al iets gegeven, en Henk ook, maar dat mocht ik niet zeggen. Doe jij ook mee?', 'Wat goed van je! Ik zal aan niemand vertellen hoeveel het was. Behalve aan Kwame, want die moet ermee bouwen.', 'Dat begrijp ik best. Je doet al genoeg voor het dorp.'],
  ['Kwame heeft uitgerekend wat het volgende stuk van het dak kost. Ik moest er even bij gaan zitten. Zou jij een beetje kunnen helpen?', 'Dank je, Frans. Nu durf ik Kwame weer onder ogen te komen.', 'Geen probleem, mijn zoon. Dan ga ik eerst nog een paar andere tuinen langs.'],
];
// dezelfde vraag per mail, voor het mailscherm: null als er nu geen verzoek is. doe regelt de munten, uit = te weinig munten
const MAIL = [
  ['Het regent in de kerk', 'Beste Frans, het regent weer op het orgel. We sparen voor het dak van de kerk. Kun jij iets missen? Hartelijke groet, Vader Wijwater.'],
  ['Mijn eerste mailtje ooit', 'Beste Frans, dit is mijn eerste mailtje! Sem heeft het me geleerd. Zou je iets willen geven voor het dak? Groet, Vader Wijwater. PS: hoe zet ik dit ding uit?'],
  ['Sparen voor het dak', 'Beste Frans, het dorp spaart hard voor het dak. We zijn al een eind op weg. Doe jij ook mee? Groet, Vader Wijwater.'],
];
export function kerkmail(g) {
  const dak = g.dak; if (!dak.vraagt('mail')) return null; const [sub, t] = MAIL[(dak.s.keer || 0) % MAIL.length];
  const geef = (n, r) => ({ l: `Ik geef ${n} munten`, r, doe: () => { dak.gevraagd('mail'); dak.geef(n); }, uit: g.state.coins < n }), b = [25, 100].filter((n) => n <= dak.left);
  return { van: PASTOOR, adres: 'kerk@dorp.nl', who: PASTOOR, sub, t, opts: [...(b.length ? b : [dak.left]).map((n, i) => geef(n, i ? 'Honderd munten! Ik ben er even bij gaan zitten. Dank je wel, mijn zoon!' : 'Dank je wel, mijn zoon. Daar ben ik echt blij mee.')), { l: 'Nu even niet, vader', r: 'Dat geeft helemaal niets. Fijn dat je even antwoordt.', doe: () => dak.gevraagd('mail') }],
    weg: { r: 'Je gooit de mail van de kerk weg. Hij vraagt het vast nog weleens.', doe: () => dak.gevraagd('mail') } };
}
const AT_DOOR = ['Vrede zij met dit huis!', 'Joehoe! Ik ben het, met goed nieuws!', 'Klopt en u zal worden opengedaan!'];
const KISS = 'Er zit een rode mond op je wang, mijn zoon. En je overhemd zit scheef dicht. Wil je er iets over kwijt?';
// om de dag, en alleen op dagen dat Patricia 's ochtends al aanbelt: zo staan ze nooit samen op de stoep
export const churchBell = (day) => { if (day < 3 || day % 2 === 0) return null; const r = rng(day * 3677 + 29); for (let i = 0; i < 5; i++) r(); return 16 + r() * 2; };
const JOINED = 'Halleluja! Jij wordt onze koffieman. Je begint om tien uur, je krijgt een schort, en van de koek blijf je af tot na het amen.';

// ---------- tekenen ----------
const SK = '#f0b490', SKD = '#cc8464', W = '#f6f2ea', WD = '#c4c0c0', RED = '#e0183c', REDL = '#ff5468', REDD = '#980c2c', BAND = '#5c0c24', GOLD = '#f0b050', BOOK = '#7c1420', INK = '#2a2030';
// 18 x 31, van voren of (als hij naar het huis loopt) van achteren; step = 0 staan, 1 en 2 zijn de pasjes
const drawPriest = (p, { back = false, step = 0, talk = false, blink = false } = {}) => {
  const R = (x, y, w, h, c) => p.rect(x, y, w, h, c), sway = step === 1 ? 1 : 0;
  R(5, 28, 3, step === 1 ? 1 : 2, INK); R(10, 28, 3, step === 2 ? 1 : 2, INK); // schoenen onder het gewaad
  p.poly([[5, 12], [13, 12], [16, 19], [15, 29], [3, 29], [2, 19]], RED); R(3, 15, 2, 11, REDL); R(13, 15, 2, 13, REDD); R(4, 27, 11, 1, REDD); R(8 + sway, 22, 1, 6, REDD);
  R(6, 13, 2, 15, BAND); R(10, 13, 2, 15, BAND); for (let y = 14; y < 27; y += 3) { R(6 + (y % 2), y, 1, 2, GOLD); R(11 - (y % 2), y, 1, 2, GOLD); }
  R(3, 3, 12, 6, W); R(4, 2, 10, 9, SK); R(12, 4, 2, 7, SKD); // hoofd met wit haar opzij
  if (back) { R(3, 1, 12, 9, W); R(5, 0, 8, 1, W); R(13, 3, 2, 7, WD); R(4, 9, 10, 1, WD); R(6, 3, 5, 2, SK); R(5, 11, 8, 2, REDD); return; }
  R(5, 0, 8, 1, W); R(4, 1, 2, 2, W); R(12, 1, 2, 2, WD); R(6, 1, 6, 1, WD); R(3, 3, 1, 4, W); R(14, 3, 1, 4, WD); // hoog voorhoofd, golvend wit haar opzij
  if (blink) { R(6, 6, 2, 1, SKD); R(10, 6, 2, 1, SKD); } else { R(6, 5, 2, 2, INK); R(10, 5, 2, 2, INK); R(6, 5, 1, 1, '#ffffff'); R(10, 5, 1, 1, '#ffffff'); }
  R(5, 3, 3, 1, W); R(10, 3, 3, 1, W); R(5, 5, 1, 2, '#fff4e4'); R(12, 5, 1, 2, '#fff4e4'); R(5, 7, 3, 1, '#94705c'); R(10, 7, 3, 1, '#94705c'); R(8, 5, 2, 1, '#94705c'); // witte wenkbrauwen en een rond brilletje
  R(8, 7, 2, 1, SKD); R(4, 8, 10, 4, W); R(5, 12, 8, 1, W); R(6, 13, 6, 1, WD); R(12, 8, 2, 4, WD); if (talk) R(7, 9, 4, 2, '#702830'); else { R(7, 10, 4, 1, '#b04c4c'); R(6, 9, 1, 1, '#b04c4c'); R(11, 9, 1, 1, '#b04c4c'); } // baard met een glimlach
  R(2, 18, 4, 3, REDL); R(12, 18, 4, 3, REDD); R(4, 17, 10, 5, BOOK); R(4, 17, 10, 1, W); R(8, 17, 2, 5, '#4c0c18'); R(3, 19, 2, 2, SK); R(13, 19, 2, 2, SKD); // open boek
};
const priest = (o) => makeSprite(18, 31, (p) => drawPriest(p, o));
// de open voordeur met de pastoor op de stoep, voor als hij aanbelt (doorbell.js)
export const priestAtDoor = () => makeSprite(16, 37, (p, w, h, x) => {
  p.rect(0, 0, 16, 37, '#ffffff'); p.rect(1, 1, 14, 36, '#a8dcf0'); p.rect(1, 15, 14, 22, '#6cb050'); p.rect(4, 26, 8, 11, '#c8b49c'); p.rect(1, 1, 2, 36, '#245244'); x.translate(-1, 6); drawPriest(p);
}, { outline: false });
// zolang er geen plaatje in src/images staat: het hoofd van ons eigen poppetje, groot, voor een kerkraam
const face = (im) => {
  const c = canvas(61, 72), x = c.getContext('2d'), R = (a, b, w, h, q) => { x.fillStyle = q; x.fillRect(a, b, w, h); }; R(0, 0, 61, 72, '#5c4c5c'); for (let y = 0; y < 72; y += 9) { R(0, y, 61, 1, '#483a4a'); for (let i = (y % 2) * 8; i < 61; i += 16) R(i, y, 1, 9, '#483a4a'); }
  for (const [a, q] of [[3, ['#e8b040', '#3878c0', '#c03850', '#48a070']], [47, ['#48a070', '#c03850', '#e8b040', '#3878c0']]]) { R(a - 1, 7, 13, 34, '#281c2c'); q.forEach((k, i) => { R(a, 8 + i * 8, 5, 7, k); R(a + 6, 8 + i * 8, 5, 7, q[(i + 2) % 4]); }); }
  x.drawImage(im, 0, 0, 20, 21, 1, 6, 63, 66); return c.toDataURL();
};

export class Pastoor extends Bezoeker {
  constructor(game) {
    super(game, { key: 'pastoor', naam: PASTOOR, plek: SPOT, speed: SPEED, ox: 10 }); this.shout = 1.5; this.sin = null; this.seen = null;
    addPortrait(PASTOOR, face(priest())); this.img = { sta: priest(), praat: priest({ talk: true }), knip: priest({ blink: true }), heen: [priest({ back: true, step: 1 }), priest({ back: true, step: 2 })], terug: [priest({ step: 1 }), priest({ step: 2 })] };
  }
  get find() { return new RegExp(`^Praten met ${PASTOOR}`); }
  get due() { const s = this.g.state; return s.day >= FIRST_DAY && !!comes(s, 'pastoor') && !s.today.pastoor && s.time >= START && s.time < END; }
  actions(add) { if (this.here && !this.g.state.today.pastoor) add(0, this.plaats, 1.4, `Praten met ${PASTOOR}`, () => this.talk(), 'hand', true); }

  update(dt) {
    const g = this.g, garden = g.floorIdx === 0; this.wordT = Math.max(0, this.wordT - dt);
    if (g.hud._dlgOpen || g.hud.mini.game) return; // tijdens het gesprek blijft hij staan
    this.devil(dt); const calm = g.regina._calm() && !g.under && !g.party.in;
    if (this.asks && calm) { this.asks = false; this.join(); return; } // pas na het verslag van de dienst
    const mag = this.mag; if (mag && this.mode === 'weg' && !calm) return;
    if (mag && this.mode === 'weg') g.sound.sfx('klok'); this.loop(dt, mag, `De kerkklok luidt. ${PASTOOR} loopt achterom je tuin in.`);
    if (!this.here || !garden || !calm) return;
    this.shout -= dt; if (this.shout <= 0) { this.shout = 8 + Math.random() * 4; this.say(pick(this.s.lid ? SHOUT_LID : SHOUT)); }
  }
  night() { super.night(); this.sin = null; this.asks = false; }

  // ---------- bier en wiet zijn van de duivel ----------
  // hooguit een keer per dag per zonde, en pas als het gesprek of het glas waar Frans mee bezig is klaar is
  devil(dt) {
    const g = this.g, t = g.state.today, now = { bier: t.glas || 0, wiet: g.high.on ? 1 : 0, oogst: t['harvest:wiet'] || 0 }, was = this.seen; this.seen = now;
    if (!was || !this.s.met || !WHERE[g.floorIdx]) return;
    for (const k of ['oogst', 'bier', 'wiet']) if (now[k] > was[k]) { this.s[k] = g.state.day; if (!t[`preek:${k}`]) { t[`preek:${k}`] = 1; this.sin = { k, t: 5 }; } }
    if (!this.sin || !g.regina._calm() || g.party.in || g.bell.waiting || g.gnome.hide) return;
    this.sin.t -= dt; if (this.sin.t > 0) return;
    const { k } = this.sin, m = this.s, n = m[`n:${k}`] || 0; m[`n:${k}`] = n + 1; this.sin = null; g.sound.sfx('klok');
    g.hud.say(`${g.floorIdx === 0 ? 'Er komt een wit hoofd boven de schutting uit.' : WHERE[g.floorIdx]}`); g.hud.say(`${PASTOOR}: ${DEVIL[k][n % DEVIL[k].length]}`);
  }

  // ---------- praten ----------
  ask(text, opts) { this.g.hud.menus.ask(text.replace(/\n/g, '<br>'), opts, portrait(PASTOOR)); }
  // om en om een stuk van zijn eigen verhaal en een wijze les; daarna de kerk, de biecht, de moestuin of een vraag
  talk() {
    const g = this.g, m = this.s, n = m.n || 0;
    this.bezoek({ praatje: m.met ? TALKS[n % TALKS.length] : HELLO, dag: 'Dag, vader', extra: () => this.keuzes(), klaar: (soort) => { const s = g.state; if (soort === 'praatje') next(m, n, TALKS.length); m.met = true; s.today.pastoor = 1; s.happy = Math.min(100, s.happy + 3); g._gain(4); g.saver.soon(); } });
  }
  dag() { this.say(pick(this.s.lid ? BYE_LID : BYE), 3); }
  // hij heeft aangebeld en Frans doet open (de deur zelf zit in doorbell.js)
  door() {
    const g = this.g, s = g.state, m = this.s, dak = g.dak.s, bye = (t) => { g.hud.say(`${PASTOOR}: ${t}`); g.saver.soon(); };
    if (s.today.slip) { this.ask(KISS, [{ label: 'Dat is tomatensaus', fn: () => bye('Dan zou ik maar in bad gaan, voor de soep koud wordt. Ik heb niets gezien. Hij daarboven wel.') }, { label: 'Biechten, snel!', fn: () => { s.today.biecht = 1; s.happy = Math.min(100, s.happy + 3); bye('Dat dacht ik al. Ga in bad, mijn zoon, en vertel het aan Sabina voordat een ander het doet.'); } }]); return; }
    if (g.dak.vraagt('zelf')) { this.collecte((t) => bye(t)); return; }
    let i = m.deur || 0; if (dak && i % DOOR.length === 0) i++; // over het dak begint hij alleen nog als er echt gespaard wordt
    const [q, yes, no] = DOOR[i % DOOR.length]; m.deur = i + 1; const cost = yes[2] || 0, opts = [];
    if (s.coins >= cost) opts.push({ label: yes[0], fn: () => { s.coins -= cost; if (cost) g.sound.sfx('coin'); s.happy = Math.min(100, s.happy + 5); g._hearts(g.player.x, g.player.y - 34); g._gain(4); bye(yes[1]); } });
    opts.push({ label: no[0], fn: () => bye(no[1]) }); this.ask(q, opts);
  }
  greet() { return `${PASTOOR}: ${pick(AT_DOOR)}`; }
  get service() { return (this.s.n || 0) > 0 && this.g.state.day - (this.s.kerk || -9) >= REST; } // na de kennismaking, en niet elke dag
  keuzes() {
    const o = []; if (this.service) o.push({ label: 'Ik ga met u mee', fn: () => { this.af = false; this.church(); } });
    if (this.hulp().length) o.push({ label: 'Ja, kunt u me helpen?', fn: () => vertel(this.g, PASTOOR, this.s, ['Daar ben ik voor, mijn zoon. Waar kan ik je mee helpen?'], () => [...this.hulp(), { label: 'Laat maar, vader', fn: () => this.rond(2) }]) });
    return o;
  }
  hulp() {
    const t = this.g.state.today, o = []; if (!t.biecht) o.push({ label: 'Ik wil iets opbiechten', fn: () => this.confess() });
    if (!t.zegen) o.push({ label: 'Wilt u mijn moestuin zegenen?', fn: () => this.bless() });
    if (this.g.dak.open) o.push({ label: 'Ik wil iets geven voor het dak', fn: () => { this.af = false; this.g.dak.give(); } });
    return o;
  }
  // de vraag om een bijdrage; daarna gaat het gesprek (of het afscheid aan de deur) gewoon verder met zijn antwoord
  collecte(verder) { const [q, ja, nee] = GEEF[(this.g.dak.s.keer || 0) % GEEF.length]; vertel(this.g, PASTOOR, this.s, [q], () => this.g.dak.keuzes('zelf', 'Nu even niet, vader', (n, stand) => verder(n ? `${ja} ${stand}` : nee))); }
  rond(n) { if (n === 1 && this.g.dak.vraagt('zelf')) this.collecte((t) => this.menu(t)); else super.rond(n); }
  brug(n, o) { return this.service ? `${n > 1 ? 'En dan nog iets.' : 'Zo.'} De dienst in de kerk begint bijna. Ga je met me mee, of kan ik hier nog iets voor je doen?` : super.brug(n, o); }
  menu(text) { vertel(this.g, PASTOOR, this.s, [text], () => this.slot(2)); }
  confess() {
    const g = this.g, s = g.state, m = this.s, recent = (k) => m[k] && s.day - m[k] <= 1; s.today.biecht = 1; s.happy = Math.min(100, s.happy + 3); g._hearts(g.player.x, g.player.y - 34);
    const k = s.today.slip ? 'slip' : recent('bier') ? 'bier' : recent('wiet') ? 'wiet' : 'niks', l = CONFESS[k], i = m.b || 0; if (k === 'niks') m.b = i + 1; else delete m[k];
    this.menu(k === 'niks' ? l[i % l.length] : l);
  }
  bless() { // wijwater werkt ook gewoon als water
    const g = this.g; let n = 0; g.state.today.zegen = 1; g.sound.sfx('water');
    for (const t of g.farm.tiles.values()) if (n < BLESS && t.crop && g.farm.water(t.tx, t.ty)) { n++; g._splash(t.tx, t.ty); }
    this.menu(n ? `Hopla, een flinke scheut wijwater! ${n === 1 ? 'Eén plantje heeft' : `${n} plantjes hebben`} nu geen dorst meer. En ze zijn nog gezegend ook.` : `Je plantjes zijn al nat. Dan krijg jij het wijwater!`);
  }
  church() {
    const g = this.g, s = g.state, m = this.s, n = m.diensten || 0; m.diensten = n + 1; m.kerk = s.day; g._switching = true; g.hud.fade(true, 'Een heel lange preek later...', churchNow(s, true)); g.sound.sfx('klok');
    setTimeout(() => {
      s.time += SERMON; if (s.regina && s.regina.by) s.regina.by += SERMON; // Sabina rekent de kerk niet mee
      s.happy = Math.min(100, s.happy + 8); s.energy = Math.min(100, s.energy + 10); g._gain(8); g._snapCam(); g.hud.fade(false); g._switching = false; g.saver.soon();
      g.hud.say(`${CHURCH[n % CHURCH.length]}\nJe krijgt er geluk en energie van.`);
      if (!m.lid && m.diensten >= JOIN) this.asks = true; else g.hud.say(`${PASTOOR}: ${m.lid ? 'De koffie was weer heerlijk, Frans. Niemand heeft geslapen!' : 'Zie je wel dat het meeviel? Over een paar dagen weer!'}`);
    }, 3000);
  }
  join() {
    const g = this.g, m = this.s;
    this.ask(`Je bent nu al ${m.diensten} keer geweest, Frans. Hoor je dat? De klokken zeggen je naam. Kom je bij onze kerk?`, [
      { label: 'Vooruit, ik doe mee', fn: () => { m.lid = true; g.sound.sfx('quest'); g._confetti(); g.state.happy = Math.min(100, g.state.happy + 20); g.prog.xp(20); g.saver.soon(); g.hud.say(`${PASTOOR}: ${JOINED}`); g.hud.say('Sabina appt: Jij? Koffie schenken in de kerk? Stuur een foto, anders geloof ik het niet.\nJe krijgt een hartje.'); } },
      { label: 'Ik kom alleen voor de koek', fn: () => g.hud.say(`${PASTOOR}: Dat zei ik veertig jaar geleden ook. En kijk nu eens. Ik vraag het je gewoon de volgende keer weer!`) }]);
  }

  actors() { return this.zichtbaar ? [this.teken(this.beeld(this.img), 10)] : []; }
}
