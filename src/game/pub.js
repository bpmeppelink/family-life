// De Gouden Puntmuts: een geheim bruin café onder de tuin, voor kabouters en voor Hans.
// De ingang is een luik onder een kleedje in de studio. In oude spellen is er ook nog het luik onder de perenboom; dat blijft gewoon werken.
// Hier staat de klok stil en is er geen bereik. Bier en wiet zijn gratis, onbeperkt en zonder gevolgen.
import { PPM, makeSprite, mix, hex, hash, canvas } from './pix.js';
import { setup } from './house.js';
import { wood } from './art.js';
import { persian, mat } from './furniture.js';
import { STUDIO_SIZE, ST } from './studio.js';
import { gnome, PEOPLE } from './gnomeart.js';
import { portrait } from './portraits.js';
import { KroegHenk, PLEK } from './kroeghenk.js';

const TUIN = 0, STUDIO = 3; export const KROEG = 4;
export const HATCH = [18.95, 28.3]; // links onder de perenboom (m), alleen in oude spellen
export const LUIK = [11.9, 8.95]; // het luik in de studio (m): vrij in de gewone en in de grotere studio, houd deze plek leeg
const pick = (l) => l[Math.floor(Math.random() * l.length)];

// ---------- tekst ----------
const TALK = {
  Toon: [
    ['Hier beneden hoef je niks, Hans. Hoogstens een beetje rechtop blijven. En zelfs dat hoeft niet.', [['Heerlijk', 'Dat zei ik ook, driehonderd jaar geleden. Ik ben nooit meer weggegaan.'], ['Wat kost een biertje?', 'Niks. Dat kost het al sinds 1723. We hebben de prijs nooit verhoogd.']]],
    ['Van dit bier krijg je geen kater. We brouwen het van dauw en van goede bedoelingen.', [['En van hop?', 'Een beetje. Maar vooral van goede bedoelingen.'], ['Dat proef je', 'Dan heb je een fijne tong. Nog eentje?']]],
    ['Wij hebben maar één huisregel: wie hier binnenkomt, mag zijn buik laten hangen.', [['Eindelijk!', 'Zie je wel. Hij was al die tijd al van plan.'], ['Welke buik?', 'Mooi zo. Dat is ook regel twee.']]],
  ],
  Knor: [
    ['Ik ben ooit aan een zin begonnen. In 1954. Het wordt een mooie.', [['Waar gaat hij over?', 'Dat weet ik pas als hij af is, jongen.'], ['Neem je tijd', 'Dat doe ik al. Lekker hè, tijd?']]],
    ['Deze wiet groeit op de schaduwkant van een paddenstoel. Je wordt er heel rustig van. En een beetje groen.', [['Hoe groen?', 'Kijk eens naar mijn oren. Nee, de andere.'], ['Geef maar door', 'Rechtsom, jongen. Altijd rechtsom.']]],
    ['Boven rennen ze allemaal. Hier zitten we. Raad eens wie er het eerst is.', [['Wij!', 'Precies. Wij zijn er al.'], ['Waar dan?', 'Kijk, dat vraagt nou niemand boven.']]],
  ],
  Sjaan: [
    ['Ik ken maar één liedje, maar dat ken ik dan ook heel goed.', [['Speel het nog eens', 'Dat doe ik al, schat. De hele avond.'], ['Leer er eentje bij', 'Waarom? Iedereen kent dit nu net een beetje.']]],
    ['Jij zingt vals, Hans. Maar wel met je hele lijf. Dat zie je bijna niet meer.', [['Dank je!', 'Graag gedaan. Zing nog eens, dan doe ik mijn ogen dicht.'], ['Vals? Ik?', 'Heel vals. De mollen klappen ervoor.']]],
    ['Patricia heeft hier een keer door het luik gegluurd. Ze dacht dat het een kelder was.', [['Heeft ze iets gezien?', 'Alleen Kees zijn blote voeten. Ze is nooit meer teruggekomen.'], ['Zeg niks tegen haar!', 'Rustig maar. Ze past niet eens door de deur, met dat kapsel.']]],
  ],
  Kees: [
    ['Ik heb gewonnen met dammen. Van mezelf. Hij kon er niet goed tegen.', [['Gefeliciteerd', 'Dank je. Zeg het maar niet te hard, hij zit hier ook.'], ['Een potje met mij?', 'Graag! Maar de stenen zijn op. Dat waren drop.']]],
    ['Ik was laatst boven. Wat zijn jullie wasmachines toch gezellig! Al die sokken in de rondte.', [['Dus jij hebt mijn sokken!', 'Alleen de linker. Die zitten lekkerder.'], ['Kom eens langs', 'Dat doe ik elke dinsdag al. Jij kijkt nooit naar beneden.']]],
    ['Weet je wat ik zo leuk vind aan jou, Hans? Jij bent hier gewoon Hans.', [['Boven niet?', 'Boven ben je Hans met een dweil.'], ['Proost, Kees', 'Proost, grote vriend. Pas op je hoofd bij het opstaan.']]],
  ],
  Bertus: [
    ['Boven sta ik de hele dag stil. Dus hier zit ik. Dat is mijn sport.', [['Hoe kom jij hier zo snel?', 'Er is een gangetje onder de klimop. Voor jou is het een muizenhol.'], ['Proost, Bertus', 'Proost! Op steen, op bier en op jou.']]],
    ['Zie je die muts van jou? Die krijg je alleen als je goed bent voor kippen. En voor oude mannetjes.', [['Ik ben ontroerd', 'Huil maar in je bier. Dat wordt er lekkerder van.'], ['Zit hij recht?', 'Nee. En dat moet je zo laten.']]],
  ],
};
const BEER = ['Een schuimkraag als een wolkje. Hans zucht van geluk.', 'En nog eentje. Niemand telt mee. Nou ja, de lei telt mee.', 'Hans legt Toon uit hoe het leven zit. Toon knikt en tapt.', 'Proost! De hele kroeg heft het glas.', 'Dit biertje smaakt nog beter dan het vorige. Hoe doen ze dat?', 'Hans zijn riem gaat een gaatje losser. Niemand kijkt ervan op.', 'Hans heeft een schuimsnor. Hij staat hem goed.'];
const SMOKE = ['Knor geeft door. Hans blaast een kringetje. Knor blaast er een kabouter doorheen.', 'De lampen zingen zacht. Of is dat Sjaan?', 'Hans zakt achterover en is het met alles eens.', 'Lekker hoor. Sabine kan het hier niet ruiken. Alleen de mollen.', 'Hans kijkt heel lang naar het tafelkleed. Er staat een heel dorp op.'];
const DEEP = ['Ik ben gewoon... Hans.', 'Een tafel is een vloer voor bier.', 'Wat zijn mijn handen groot hier.', 'Boven bestaat even niet.', 'Kabouters snappen het.'];
const SING = ['Hans zingt uit volle borst. Hij kent de woorden niet, maar dat geldt voor iedereen.', 'De hele kroeg haakt in. Hans moet wel bukken.', 'Daar in dat kleine café onder de boom! Er wordt gestampt en geklapt.', 'Hans zingt zo hard dat boven een peer uit de boom valt.'];
const SNACK = ['Bitterballen! Ze zijn zo groot als een knikker, dus Hans neemt er twintig.', 'Nog een handje bitterballen. Er komen er vanzelf nieuwe bij.'];
const IDLE = ['Proost!', 'Hé, Hans!', 'Haha!', 'Nog een rondje!', 'Gezellig hè?', 'Lalala...', 'Bukken, Hans!', 'Hik!'];
// wat de nachtploeg kan doen
export const CREW = {
  water: ['Planten water geven', 'De kabouters hebben vannacht al je planten water gegeven.', (g) => { for (const t of g.farm.tiles.values()) if (t.crop) g.farm.water(t.tx, t.ty); }],
  onkruid: ['Onkruid wieden', 'De kabouters hebben vannacht al het onkruid gewied.', (g, c) => { c.weeds = []; }],
  kippen: ['Kippen voeren', 'De kabouters hebben de kippen al gevoerd. Straks ligt er een ei.', (g) => { const s = g.state; if (!s.chickens.some(Boolean)) return; s.fed = true; s.layAt = s.time + 120; }],
  ramen: ['Ramen lappen', 'De kabouters hebben vannacht de ramen gelapt. Op elkaars schouders.', (g, c) => { for (const k of Object.keys(c.windows)) c.windows[k] = false; }],
  stof: ['Stofzuigen', 'De kabouters hebben het huis geveegd. Er ligt nergens meer stof.', (g, c) => { c.dust = []; }],
  afwas: ['Afwassen', 'De kabouters hebben de afwas gedaan. Je kopjes staan nu wel heel laag.', (g, c) => { c.dishes = false; }],
};

// ---------- tekeningen ----------
const wall = () => makeSprite(256, 42, (p, W, H) => {
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { // rookgeel stucwerk boven, donkere lambrisering onder
    const low = y > 19, l = low ? x % 12 : 9, n = hash(x >> (low ? 3 : 2), low ? 1 : y >> 1, 7);
    p.px(x, y, low ? mix(hex('#5c3018'), l === 0 ? [28, 12, 8] : [190, 120, 70], l === 0 ? 0.55 : l === 1 ? 0.3 : n * 0.12) : mix(hex('#c89850'), n > 0.5 ? [240, 200, 120] : [120, 72, 36], 0.12 + (19 - y) * 0.012));
  }
  for (let x = 0; x < W; x++) { const d = 2 + Math.round(Math.sin(x * 0.11) * 1.5 + hash(x >> 2, 3, 9) * 2); p.rect(x, 0, 1, d, '#3c2416'); p.px(x, d, '#6c4426'); } // aarde langs het plafond
  for (const [x, l] of [[62, 9], [66, 6], [110, 8], [148, 11], [152, 7], [204, 9], [250, 12]]) for (let i = 0; i < l; i++) p.rect(x + Math.round(Math.sin(i * 0.8 + x) * 1.5), 3 + i, i < l - 3 ? 2 : 1, 1, i % 3 ? '#8a5c34' : '#5c3a20'); // wortels
  p.rect(0, 18, W, 2, '#8c5028'); p.rect(0, 18, W, 1, '#d08c50'); p.rect(0, H - 3, W, 3, '#30170c');
  // twee planken vol flessen en kruiken achter de bar
  for (const y of [17, 30]) { p.rect(4, y, 74, 2, '#a0643a'); p.rect(4, y, 74, 1, '#e0a468'); p.rect(4, y + 2, 74, 1, '#24120a'); for (let i = 0; i < 14; i++) { const c = ['#4a8c48', '#c87830', '#d8b04c', '#8c3448', '#5898b0', '#e8dcc0'][(i * 5 + y) % 6], x = 6 + i * 5, h = 5 + (i * 3 + y) % 4; if ((i + y) % 5 === 0) { p.ellipse(x + 1, y - 3, 2, 3, '#a86c40'); p.px(x, y - 4, '#e0a878'); } else { p.rect(x, y - h + 2, 3, h - 2, c); p.rect(x + 1, y - h, 1, 2, c); p.px(x, y - h + 3, '#ffffff'); } } }
  // lijstjes met foto's van stamgasten, een dambord en een geweitje van een vliegend hert
  for (const [x, y, w, h, c] of [[151, 6, 11, 11, '#d83028'], [165, 8, 9, 9, '#2c8c48'], [180, 5, 12, 12, '#7c5ca8']]) { p.rect(x, y, w, h, '#3c1c0c'); p.rect(x, y, w, 1, '#b87840'); p.rect(x + 1, y + 1, w - 2, h - 2, '#e8d8b0'); const m = x + (w >> 1); p.poly([[m, y + 2], [m + 3, y + 6], [m - 2, y + 6]], c); p.rect(m - 1, y + 6, 3, 2, '#f4c09a'); p.rect(m - 1, y + 7, 3, h - 9, '#ffffff'); }
  p.rect(200, 22, 13, 13, '#e8c888'); for (let i = 0; i < 36; i++) if ((i + (i / 6 | 0)) % 2) p.rect(201 + (i % 6) * 2, 23 + (i / 6 | 0) * 2, 2, 2, '#4a2410');
  // uithangbord met de gouden puntmuts
  p.rect(218, 5, 26, 13, '#3c1c0c'); p.rect(219, 6, 24, 11, '#20503c'); p.rect(219, 6, 24, 1, '#58a078'); p.poly([[231, 6], [236, 15], [226, 15]], '#f8c830'); p.line(230, 9, 228, 14, '#fff4b0'); p.rect(225, 15, 12, 1, '#e8a020'); for (const x of [221, 240]) p.rect(x, 10, 2, 2, '#f8c830');
}, { outline: false });
const bar = () => makeSprite(82, 26, (p) => { // laag, op kabouterhoogte
  p.rect(28, 0, 26, 3, '#e8b848'); p.rect(28, 0, 26, 1, '#fff4b8'); for (const x of [31, 40, 49]) { p.rect(x, -3, 2, 4, '#f4f0e0'); p.rect(x, 3, 2, 3, '#e8ecf4'); } p.rect(34, 2, 2, 6, '#c89838'); p.rect(46, 2, 2, 6, '#c89838');
  wood(p, 0, 8, 82, 5, '#9c5c2c', { plank: 9 }); p.rect(0, 8, 82, 1, '#f0b878'); p.rect(0, 13, 82, 1, '#30170c');
  for (let x = 1; x < 81; x++) p.rect(x, 14, 1, 12, x % 11 === 0 ? '#281208' : x % 11 === 1 ? '#8c5028' : '#64341a'); p.rect(0, 23, 82, 1, '#e8b848');
  for (const [x, c] of [[8, '#f0a828'], [15, '#f0a828'], [62, '#f0a828']]) { p.rect(x, 4, 4, 5, c); p.rect(x, 3, 4, 2, '#fffdf4'); p.rect(x + 4, 5, 1, 2, '#d8e8f0'); } p.ellipse(72, 7, 4, 1, '#e8e0d0'); for (const x of [69, 72, 74]) p.rect(x, 5, 2, 2, '#b86c28');
});
const stool = () => makeSprite(9, 9, (p) => { p.ellipse(4, 2, 4, 2, '#7a3018'); p.ellipse(4, 1, 4, 1, '#c05c30'); p.rect(1, 3, 1, 6, '#5c3018'); p.rect(7, 3, 1, 6, '#5c3018'); p.rect(4, 4, 1, 5, '#7a4824'); });
const table = (things) => makeSprite(34, 20, (p) => { // tafel met een pluchen kleedje, zoals het hoort
  p.rect(3, 9, 3, 11, '#4a2410'); p.rect(28, 9, 3, 11, '#4a2410'); p.rect(0, 0, 34, 10, '#8c2830'); p.rect(0, 0, 34, 1, '#d86858'); p.rect(2, 2, 30, 6, '#5c1824'); for (let x = 4; x < 31; x += 5) { p.rect(x, 3, 3, 3, '#d8a850'); p.px(x + 1, 4, '#8c2830'); } p.rect(0, 10, 34, 4, '#701c28'); for (let x = 0; x < 34; x += 2) p.rect(x, 14, 1, 2, '#d8a850');
  things(p);
});
const balls = (p) => { p.ellipse(17, 3, 7, 3, '#e8e0d0'); p.ellipse(17, 2, 6, 2, '#ffffff'); for (const [x, y] of [[12, 1], [15, 0], [18, 1], [20, 0], [14, 2], [17, 2], [16, -2]]) { p.rect(x, y, 3, 3, '#a05820'); p.px(x, y, '#e8a050'); } p.rect(27, 0, 4, 3, '#f0d040'); };
const ashtray = (p) => { p.ellipse(16, 4, 5, 2, '#5c7c98'); p.ellipse(16, 3, 4, 1, '#20303c'); p.rect(18, 1, 6, 1, '#fff8e8'); p.rect(23, 1, 1, 1, '#ff7030'); p.rect(5, 1, 7, 4, '#4a8c38'); p.rect(6, 0, 5, 2, '#78c050'); p.rect(27, -2, 4, 5, '#f0a828'); p.rect(27, -3, 4, 2, '#fffdf4'); };
const chair = () => makeSprite(20, 22, (p) => { p.rect(2, 0, 16, 14, '#6c4a28'); p.rect(2, 0, 16, 2, '#a87848'); p.rect(4, 3, 12, 10, '#4c6c3c'); p.rect(4, 3, 12, 1, '#80a860'); p.rect(0, 8, 4, 12, '#7c5630'); p.rect(16, 8, 4, 12, '#7c5630'); p.rect(0, 8, 4, 1, '#c09058'); p.rect(16, 8, 4, 1, '#c09058'); p.rect(4, 13, 12, 6, '#5c8048'); p.rect(4, 13, 12, 1, '#90b870'); });
const hearth = (f) => makeSprite(34, 40, (p) => {
  p.rect(6, 0, 22, 14, '#8c6c54'); for (let i = 0; i < 9; i++) p.rect(7 + (i * 9) % 19, 1 + i * 1.5, 5, 1, i % 2 ? '#a8886c' : '#64483a'); p.rect(0, 13, 34, 4, '#7a4420'); p.rect(0, 13, 34, 1, '#d08c50'); p.rect(2, 17, 30, 23, '#9c7c60'); for (const [x, y] of [[3, 19], [27, 21], [3, 26], [26, 29], [4, 34], [27, 36]]) { p.rect(x, y, 4, 3, '#b89878'); p.rect(x, y + 3, 4, 1, '#604838'); }
  p.rect(8, 21, 18, 19, '#1c0c0a'); p.ellipse(17, 21, 8, 3, '#1c0c0a'); p.rect(9, 36, 16, 3, '#6a3a1c'); p.rect(11, 35, 5, 3, '#8c5028');
  [[10, 7], [13, 11], [17, 9], [21, 6]].forEach(([x, h], i) => { const q = h + ((f * 2 + i * 3) % 4) - 1; p.rect(x, 37 - q, 4, q, '#e85018'); p.rect(x + 1, 38 - q * 0.8, 2, q * 0.8, '#ffa030'); p.rect(x + 1, 38 - q * 0.45, 2, q * 0.45, '#fff0a0'); });
  p.rect(4, 9, 3, 4, '#e8dcc0'); p.poly([[25, 13], [31, 13], [28, 7]], '#f8c830'); p.rect(12, 8, 8, 5, '#3c1c0c'); p.ellipse(16, 10, 2, 2, '#fff4d8'); p.px(16, 9, '#201010');
});
const lamp = () => makeSprite(19, 17, (p) => { p.rect(9, 0, 1, 7, '#30170c'); p.poly([[5, 6], [13, 6], [18, 13], [0, 13]], '#d88c28'); for (const [x, c] of [[3, '#c83838'], [7, '#f8d860'], [11, '#48a058'], [14, '#c83838']]) p.rect(x, 9, 3, 4, c); p.rect(5, 6, 9, 1, '#fff0a0'); p.rect(0, 13, 19, 1, '#6a3a14'); p.rect(7, 14, 5, 2, '#fffce0'); });
const podium = () => makeSprite(48, 14, (p) => { wood(p, 0, 0, 48, 10, '#a8683a', { plank: 5 }); p.rect(0, 0, 48, 1, '#f0b878'); p.rect(0, 10, 48, 4, '#4a2410'); for (let x = 3; x < 46; x += 7) p.rect(x, 11, 3, 2, x % 2 ? '#f8d860' : '#e85838'); });
const squeeze = (f) => makeSprite(13, 8, (p) => { const w = [0, 1, 2, 1][f]; p.rect(1 - w / 2, 0, 3, 7, '#c82c3c'); p.rect(9 + w / 2, 0, 3, 7, '#c82c3c'); for (let x = 4 - w / 2; x < 9 + w / 2; x += 2) { p.rect(x, 1, 1, 6, '#fff0d0'); p.rect(x + 1, 0, 1, 7, '#502028'); } p.px(2, 2, '#ffffff'); p.px(2, 4, '#ffffff'); p.px(10, 2, '#ffe070'); });
const shroom = (h, c) => makeSprite(11, h, (p) => { p.rect(4, 5, 4, h - 5, '#f0e4cc'); p.rect(7, 5, 1, h - 5, '#c8b898'); p.ellipse(5, 4, 5, 4, c); p.rect(0, 5, 11, 2, c); p.rect(2, 2, 2, 2, '#ffffff'); p.rect(7, 3, 2, 2, '#ffffff'); });
const keg = () => makeSprite(18, 20, (p) => { p.ellipse(8, 10, 8, 9, '#6a3a1c'); p.ellipse(8, 10, 7, 8, '#b0743c'); for (const x of [4, 8, 12]) p.rect(x, 3, 1, 14, '#7a4824'); p.rect(1, 6, 16, 2, '#808898'); p.rect(1, 13, 16, 2, '#808898'); p.rect(7, 15, 3, 3, '#e8b848'); });
const stairs = () => makeSprite(28, 12, (p) => { for (let i = 0; i < 3; i++) { p.rect(2 + i, i * 4, 24 - i * 2, 4, ['#c08048', '#a0683a', '#80502c'][i]); p.rect(2 + i, i * 4, 24 - i * 2, 1, '#f0c088'); } });
const slate = (n) => makeSprite(20, 16, (p) => { p.rect(0, 0, 20, 16, '#8c5028'); p.rect(1, 1, 18, 14, '#26322e'); p.rect(3, 2, 6, 1, '#f0f0e0'); p.rect(3, 2, 1, 4, '#f0f0e0'); p.rect(3, 4, 4, 1, '#f0f0e0'); for (let i = 0; i < Math.min(n, 20); i++) { const x = 3 + Math.floor(i / 5) % 2 * 8, y = 7 + Math.floor(i / 10) * 4; if (i % 5 < 4) p.rect(x + (i % 5) * 1.5, y, 1, 3, '#f0f0e0'); else p.line(x - 1, y + 2, x + 6, y, '#ffd860'); } });
export const joint = () => makeSprite(10, 5, (p) => { p.rect(0, 2, 7, 2, '#fff8e8'); p.rect(0, 3, 7, 1, '#d0c4a8'); p.rect(7, 2, 2, 2, '#ff7030'); p.px(8, 1, '#ffd060'); });
// het kleedje in de studio, met een bobbel erin, en het luik dat eronder zit
const rug = () => makeSprite(30, 21, (p) => {
  for (let y = 2; y < 19; y += 2) { p.rect(0, y, 2, 1, '#e8d8b0'); p.rect(28, y, 2, 1, '#e8d8b0'); }
  p.rect(2, 1, 26, 19, '#6c2430'); p.rect(3, 2, 24, 17, '#a83c3c'); p.rect(5, 4, 20, 13, '#e0b860'); p.rect(6, 5, 18, 11, '#2c4a58');
  p.poly([[15, 6], [20, 14], [10, 14]], '#d8503c'); p.poly([[15, 8], [18, 13], [12, 13]], '#f0c860'); for (const [x, y] of [[8, 7], [21, 7], [8, 13], [21, 13]]) p.rect(x, y, 2, 2, '#e8d8b0');
  p.rect(3, 2, 24, 1, '#d06850'); p.rect(3, 18, 24, 1, '#7c2834'); p.rect(4, 9, 22, 1, 'rgba(255,240,210,0.28)'); p.rect(4, 11, 22, 1, 'rgba(10,4,16,0.30)');
}, { outline: false });
const trap = () => makeSprite(42, 25, (p) => {
  p.rect(0, 1, 28, 22, '#1c0e0a'); p.rect(1, 2, 26, 20, '#f8c860'); p.rect(2, 3, 24, 18, '#5a3018'); // licht door de kieren
  for (let i = 0; i < 4; i++) { const x = 3 + i * 6, w = i === 3 ? 4 : 5; p.rect(x, 3, w, 18, i % 2 ? '#9c6034' : '#a86c3c'); p.rect(x, 3, 1, 18, '#d09858'); for (let y = 5; y < 20; y += 4) p.rect(x + 2, y + (i % 2), 1, 2, '#7a4824'); }
  for (const y of [5, 17]) { p.rect(2, y, 24, 2, '#6c7484'); p.rect(2, y, 24, 1, '#a8b0c0'); for (const x of [4, 13, 22]) p.px(x, y, '#e8ecf4'); }
  p.poly([[14, 8], [18, 15], [10, 15]], '#4a2410'); p.poly([[14, 10], [16, 14], [12, 14]], '#f8c830'); p.ellipse(23, 12, 2, 2, '#30343e'); p.px(22, 11, '#c8d0dc'); p.px(23, 12, '#9c6034');
  p.rect(32, 1, 8, 22, '#6c2430'); p.rect(33, 1, 5, 22, '#a83c3c'); p.rect(34, 1, 2, 22, '#d06850'); p.rect(33, 5, 6, 1, '#e0b860'); p.rect(33, 18, 6, 1, '#e0b860'); p.ellipse(36, 23, 4, 1, '#6c2430'); p.ellipse(36, 23, 2, 1, '#e0b860'); // opgerold kleedje
}, { outline: false });
const hatch = () => makeSprite(38, 30, (p) => { // open luik met een trapje, warm licht en een bordje met de puntmuts
  p.ellipse(15, 21, 14, 7, '#5a3820'); p.ellipse(15, 21, 12, 6, '#7a5230'); for (const [x, y] of [[2, 20], [27, 19], [5, 26], [23, 27]]) { p.rect(x, y, 2, 3, '#4c8c38'); p.px(x + 1, y - 1, '#80c050'); }
  p.rect(5, 15, 20, 12, '#3c2010'); p.rect(6, 16, 18, 10, '#ffb850'); p.rect(6, 16, 18, 2, '#c8702c'); p.rect(8, 18, 14, 3, '#ffe08c'); for (const [y, c] of [[18, '#8c5028'], [21, '#a8683a'], [24, '#c88850']]) { p.rect(9, y, 12, 2, c); p.rect(9, y, 12, 1, '#ffe8a8'); }
  p.rect(4, 3, 22, 12, '#6a3a1c'); for (let x = 5; x < 25; x += 5) { p.rect(x, 4, 4, 10, '#b0743c'); p.rect(x, 4, 1, 10, '#e0a468'); } p.rect(4, 6, 22, 1, '#a0a8b8'); p.rect(4, 11, 22, 1, '#a0a8b8'); p.rect(13, 8, 4, 2, '#f8c830');
  p.rect(32, 13, 2, 14, '#7a4824'); p.rect(28, 5, 10, 9, '#3c1c0c'); p.rect(29, 6, 8, 7, '#20503c'); p.poly([[33, 6], [35, 11], [30, 11]], '#f8c830'); p.rect(30, 11, 6, 1, '#fff0a0');
}, { outline: false });

// slingers, een houtmand, een egel bij de haard, een mol in de vloer en een vat als tafel
const bunting = () => makeSprite(100, 12, (p) => { for (let x = 0; x < 100; x++) { const y = Math.round(Math.sin((x % 25) / 25 * Math.PI) * 4); p.px(x, y, '#30170c'); if (x % 7 === 2) { const c = ['#d83028', '#f8c830', '#2c8c48', '#3a68b8', '#e85898'][(x / 7 | 0) % 5]; p.poly([[x, y + 1], [x + 4, y + 1], [x + 2, y + 6]], c); } } }, { outline: false });
const basket = () => makeSprite(18, 15, (p) => { for (const [x, y] of [[2, 3], [8, 1], [12, 3], [5, 0]]) { p.rect(x, y, 4, 8, '#8c5830'); p.ellipse(x + 2, y + 1, 2, 2, '#e8b878'); p.px(x + 2, y + 1, '#a86c3c'); } p.rect(0, 6, 17, 8, '#a8743c'); for (let y = 6; y < 14; y += 2) for (let x = (y >> 1) % 2 * 2; x < 17; x += 4) p.rect(x, y, 2, 2, '#d8a058'); p.rect(0, 6, 17, 1, '#f0c880'); p.rect(0, 13, 17, 1, '#5c3818'); });
const hedgehog = () => makeSprite(17, 10, (p) => { p.ellipse(8, 6, 8, 4, '#c8a078'); p.ellipse(7, 5, 7, 5, '#6c4c34'); for (let i = 0; i < 13; i++) p.rect(1 + i, 1 + (i * 5) % 6, 1, 2, i % 2 ? '#a88460' : '#3c281c'); p.rect(14, 6, 2, 2, '#e0b890'); p.px(16, 7, '#201418'); p.rect(12, 6, 2, 1, '#4a2c1c'); });
const mole = () => makeSprite(20, 13, (p) => { p.ellipse(10, 9, 10, 4, '#2c140a'); p.ellipse(10, 9, 8, 3, '#140805'); p.ellipse(10, 6, 5, 5, '#4c4454'); p.rect(6, 3, 2, 5, '#6c6478'); p.rect(7, 5, 2, 1, '#181018'); p.rect(12, 5, 2, 1, '#181018'); p.rect(9, 6, 3, 2, '#f088a0'); p.px(9, 6, '#ffc0d0'); p.rect(3, 9, 4, 2, '#f0a0b0'); p.rect(14, 9, 4, 2, '#f0a0b0'); p.rect(5, 11, 11, 1, '#8c5028'); }, { outline: false });
const cask = () => makeSprite(22, 22, (p) => { p.rect(2, 5, 18, 16, '#9c6030'); for (const x of [6, 11, 16]) p.rect(x, 5, 1, 16, '#6a3a1c'); p.rect(2, 5, 2, 16, '#c88850'); p.rect(18, 5, 2, 16, '#6a3a1c'); p.rect(1, 9, 20, 2, '#808898'); p.rect(1, 16, 20, 2, '#808898'); p.ellipse(11, 4, 10, 4, '#7a4824'); p.ellipse(11, 3, 10, 3, '#c88850'); p.rect(4, 2, 3, 3, '#ffffff'); p.px(5, 3, '#d83028'); p.rect(8, 4, 3, 2, '#ffffff'); p.rect(14, 1, 3, 4, '#f0a828'); p.rect(14, 0, 3, 2, '#fffdf4'); p.rect(10, -3, 2, 5, '#fff4d8'); p.rect(10, -5, 2, 2, '#ffb030'); });
const seat = (c) => { const im = gnome({ c }), s = stool(); return makeSprite(12, 23, (p, w, h, x) => { x.drawImage(s, 1, 13); x.drawImage(im, 0, 0); }, { outline: false }); };
const TWINS = [{ hat: '#3a68b8', hi: '#88b0f0', beard: '#8c5030', coat: '#a83830' }, { hat: '#a83830', hi: '#f08070', beard: '#8c5030', coat: '#3a68b8' }];

// stamgasten: plek (m), sorteerlijn, hoogte in pixels, en hoever je mag staan om te praten
const GUESTS = { Toon: { at: [2.5, 5.0], base: 5.3, up: -7, talk: [2.5, 6.3], r: 1.0 }, Bertus: { at: [5.7, 6.75], up: -6, r: 0.95 }, Knor: { at: [12.15, 5.05], base: 5.2, up: -5, r: 1.15 }, Sjaan: { at: [15.4, 5.0], base: 5.3, up: -7, talk: [15.0, 5.7], r: 1.0 }, Kees: { at: [15.95, 8.35], up: 0, r: 0.95 } };
const AT = { tap: [4.2, 6.2], rook: [13.7, 6.5], zing: [16.4, 5.8], hap: [6.6, 8.9] };

export function buildPub(f) {
  const { room, build, pass, put, add, decal, label } = setup(f); const r = room('De Gouden Puntmuts', [1, 3.5, 17, 10.1], 'darkwood', 'kroeg', wall()); build();
  pass([ST.door[0], 10.1, ST.door[1], 10.6], r, 'oakPale', false); label('Naar boven', 9, 10.85); const props = f.props = { plants: [] };
  put(bar(), 3.6, 5.85, null); f.block([1, 3.5, 6.2, 5.85]); put(keg(), 1.7, 4.7, null); put(stool(), 5.7, 6.8, 0.5, 0.25); put(stool(), 1.6, 6.8, 0.5, 0.25);
  props.hearth = { e: put(hearth(0), 8.7, 4.0, 2.1, 0.5), frames: [0, 1, 2, 3].map(hearth) }; decal(persian(3.6, 1.7, '#8c3830', '#4a1820', '#d8b070', 5), 7.0, 4.6);
  put(chair(), 12.15, 5.1, 1.2, 0.7); put(table(ashtray), 13.7, 5.7, 2.0, 0.7); put(podium(), 15.4, 5.05, 3, 0.8);
  put(table(balls), 6.6, 8.4, 2.0, 0.7); put(stool(), 5.1, 8.3, 0.5, 0.25); put(table((p) => { p.rect(10, 1, 12, 7, '#e8c888'); for (let i = 0; i < 15; i++) if (i % 2) p.rect(11 + (i % 5) * 2, 2 + Math.floor(i / 5) * 2, 2, 2, '#4a2410'); p.rect(26, -2, 4, 5, '#f0a828'); p.rect(26, -3, 4, 2, '#fffdf4'); }), 14.3, 8.6, 2.0, 0.7);
  for (const [x, y, h, c] of [[1.5, 9.8, 16, '#d83028'], [2.2, 9.95, 11, '#e8a020'], [16.5, 9.9, 15, '#7c5ca8']]) put(shroom(h, c), x, y, 0.5, 0.3);
  props.lei = { e: add(slate(0), 7.0, 2.85, null, { base: 3.6 }), n: 0 }; for (const x of [2.4, 4.8, 11.0, 13.7]) add(lamp(), x, 2.35, null, { base: 3.7 }); decal(mat(26, 10, '#5c4a40'), 8.2, 9.4); put(stairs(), 9, 10.55, null, null, { base: 3 });
  add(bunting(), 6.9 + 3.6, 2.35, null, { base: 3.65 }); put(basket(), 10.45, 4.0, 1.0, 0.5); decal(hedgehog(), 9.75, 4.6); put(mole(), 12.7, 9.55, 0.9, 0.3);
  put(cask(), 10.95, 8.1, 1.2, 0.6); put(seat(TWINS[0]), 9.95, 8.15, 0.5, 0.3); put(seat(TWINS[1]), 11.95, 8.15, 0.5, 0.3);
  // warm licht: haard, lampen en podium
  const c = f.glow = canvas(f.w, f.h), x = c.getContext('2d'); for (const [gx, gy, rad, col, a] of [[8.7, 4.4, 4, '255,140,50', 0.34], [3.4, 5.2, 3.6, '255,190,90', 0.26], [13.7, 5, 3, '255,180,90', 0.24], [15.4, 4.4, 2.6, '255,120,130', 0.16], [6.6, 8.2, 2.4, '255,180,90', 0.14], [14.3, 8.4, 2.4, '255,180,90', 0.14], [10.95, 7.5, 2.2, '255,190,90', 0.2]]) { const g = x.createRadialGradient(gx * PPM, gy * PPM, 0, gx * PPM, gy * PPM, rad * PPM); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); x.fillStyle = g; x.fillRect(0, 0, f.w, f.h); }
}

export class Pub {
  constructor(game) {
    this.g = game; this.haze = 0; this.dance = 0; this.word = ''; this.wordT = 0; this.who = 'Toon'; this.next = 4; this.smoke = []; this.turn = {}; this.last = null;
    this.img = Object.fromEntries(Object.entries(PEOPLE).map(([n, c]) => [n, { idle: gnome({ c }), talk: gnome({ c, talk: true }), wave: gnome({ c, wave: true }), blink: gnome({ c, look: 'dicht' }) }]));
    this.acc = [0, 1, 2, 3].map(squeeze); this.ground = { rug: rug(), trap: trap(), hatch: hatch() }; this.floor = KROEG; this.henk = new KroegHenk(this);
  }
  get in() { return this.g.floorIdx === KROEG; }
  get s() { return this.g.gnome.s; }
  one(l) { let q; do q = pick(l); while (q === this.last); this.last = q; return q; }
  fun(k) { const g = this.g, s = g.state, n = s.today['kroeg:' + k] = (s.today['kroeg:' + k] || 0) + 1; if (n <= 3) { s.happy = Math.min(100, s.happy + 3); g._gain(2); } g._hearts(g.player.x, g.player.y - 34); }

  actions(add) {
    const g = this.g, m = this.s;
    if (!m.luik && !m.open) add(STUDIO, LUIK, 1.0, 'Onder het kleedje kijken', () => this.kleedje(), 'hand');
    else { add(STUDIO, LUIK, 1.0, 'Geheim luik openen', () => g.caves.hatch('studio'), 'hand'); if (m.open) add(TUIN, HATCH, 1.1, 'Luik openen', () => g.caves.hatch('tuin'), 'hand'); } // eerst het grottenstelsel door (grotten.js)
    add(KROEG, AT.tap, 1.0, 'Biertje drinken', () => this.beer(), 'hand'); add(KROEG, AT.rook, 1.0, 'Jointje roken', () => this.joint(), 'hand'); add(KROEG, AT.zing, 0.9, 'Meezingen', () => this.sing(), 'hand'); add(KROEG, AT.hap, 1.1, 'Bitterballen eten', () => this.snack(), 'hand');
    for (const [n, q] of Object.entries(GUESTS)) add(KROEG, q.talk || q.at, q.r, `Praten met ${n}`, () => this.talk(n), 'hand'); this.henk.actions(add);
  }
leave() { const g = this.g; this.haze = 0; this.dance = 0; this.wordT = 0; this.boven(); g.saver.soon(); }
  boven() { const m = this.s; if (m.open && (this.g.caves.s.via === 'tuin' || !this.g.caves.s.via)) this.g._goTo(TUIN, HATCH[0], HATCH[1] + 0.3, 'down', true); else this.g._goTo(STUDIO, LUIK[0] - 1.1, LUIK[1] + 0.2, 'down', true); } // terug door het luik waar je in ging

  // ---------- het luik ----------
  kleedje() {
    const g = this.g, m = this.s; g._work(0.7, 'dust', 'hand', () => {
      if ((m.map || 0) < 5) { g.sound.sfx('klonk'); g.hud.msg(m.map ? 'Een luik! Het zit nog op slot. Je schatkaart is nog niet compleet.' : 'Een luik! Het zit op slot. Er staat een puntmuts in het hout gekrast. Wie zou daar meer van weten?', 4); return; }
      m.luik = true; g.sound.sfx('quest'); g._confetti(); g._gain(40); g.saver.soon(); g.hud.say('Je klopt drie keer en het slot springt open. Een geheim luik, onder je eigen kleedje! Van heel diep komt muziek, en het ruikt naar bier.');
    });
  }
  welcome() {
    const g = this.g, m = this.s; m.pub = true; this.ask('Toon', 'Daar is hij! Welkom in De Gouden Puntmuts, Hans. Hier staat de klok stil, heb je geen bereik en is alles gratis.', [{ label: 'Droom ik?', fn: () => this.gift('Nee joh. Dromen zijn boven. Hier kun je gewoon jezelf zijn.') }, { label: 'Doe mij een biertje', fn: () => this.gift('Kijk, die hoort hier. Neem er zoveel als je wilt, je krijgt er nergens last van.') }]);
  }
  gift(t) {
    const g = this.g, m = this.s; this.ask('Toon', `${t}\nEn deze is voor jou: de gouden puntmuts. Draag je hem, dan versta je Bertus altijd.`, [{ label: 'Opzetten!', fn: () => { m.muts = m.op = true; g.sound.sfx('quest'); g._confetti(); g._gain(20); g.saver.soon(); g.hud.say('Toon: Hij staat je goed! Hij zit in je rugzak als je hem af wilt zetten. O ja, zeg het maar als wij \'s nachts een klusje voor je moeten doen.'); } }]);
  }
  ask(who, text, opts) { this.g.hud.menus.ask(text, opts, portrait(who)); }

  // ---------- gezelligheid ----------
  beer() {
    const g = this.g, m = this.s; g._work(1.5, 'eat', 'beer', () => { m.bier = (m.bier || 0) + 1; g.sound.sfx('burp'); this.fun('bier'); if (m.bier % 10 === 0) { this.dance = 5; g._confetti(); g.hud.msg(`Toon: Dat is nummer ${m.bier}! Een rondje voor de hele zaak!`, 3.5); } else g.hud.msg(this.one(BEER), 3.5); this.say(pick(Object.keys(GUESTS)), 'Proost!'); });
  }
  joint() {
    const g = this.g; g.player.dir = 'up'; g._work(2.4, 'dust', 'joint', () => { this.haze = 45; this.deep = 6; for (let i = 0; i < 16; i++) this.puff(g.player.x + (Math.random() - 0.5) * 10, g.player.y - 24, 3); this.fun('wiet'); g.hud.msg(this.one(SMOKE), 4); });
  }
  sing() {
    const g = this.g; this.dance = 6; g.player.dir = 'down'; g.busy = 5; g.busyTool = null; g.player.sit = true;
    g._busyDone = () => { g.player.sit = false; this.fun('zing'); g.hud.msg(this.one(SING), 4); };
  }
  snack() { const g = this.g, s = g.state, first = !s.today.bal; g._work(1, 'eat', 'hand', () => { s.today.bal = 1; if (first) s.energy = Math.min(100, s.energy + 25); this.fun('hap'); g.hud.msg(first ? `${SNACK[0]}\nJe krijgt er 25 energie van.` : SNACK[1], 3.5); }); }
  talk(n) {
    const g = this.g; g.sound.giggle(0.7); if (n !== 'Toon') { this.chat(n); return; }
    this.ask(n, 'Zeg het eens, Hans.', [{ label: 'Even kletsen', fn: () => this.chat(n) }, { label: 'Klusje voor vannacht', fn: () => this.crew() }, { label: 'Dag, Toon' }]);
  }
  chat(n) { const l = TALK[n], i = this.turn[n] ?? Math.floor(Math.random() * l.length), [text, a] = l[i]; this.turn[n] = (i + 1) % l.length; this.ask(n, text, a.map(([label, back]) => ({ label, fn: () => { this.g.sound.giggle(0.7); this.ask(n, back, [{ label: 'Proost!' }]); } }))); }
  crew() {
    const m = this.s, now = CREW[m.job]; this.ask('Toon', now ? `Nu doen we elke nacht: ${now[0].toLowerCase()}. Wat wordt het?` : 'De jongens doen elke nacht één klusje voor je. Wat wordt het?', Object.entries(CREW).map(([k, q]) => ({ label: q[0], fn: () => { m.job = k; this.g.saver.soon(); this.ask('Toon', 'Komt voor elkaar! Vanaf vannacht, en elke nacht weer. Tot je iets anders kiest.', [{ label: 'Bedankt!' }]); } })));
  }
  // na het slapen: de kabouters hebben hun klusje gedaan
  night() { this.haze = 0; const q = (this.s.open || this.s.luik) && CREW[this.s.job], henk = this.henk.night(); if (q) q[2](this.g, this.g.state.chores); return [q && q[1], henk].filter(Boolean); }

  say(who, t, sec = 1.8) { this.who = who; this.word = t; this.wordT = sec; }
  puff(x, y, n = 2) { if (this.smoke.length < 90) this.smoke.push({ x, y, r: n, t: 0, l: 3 + Math.random() * 2.5, s: Math.random() * 6 }); }
  update(dt) {
    const g = this.g; g.sound.pub(this.in && !(g.muted) ? 0.5 : 0); this.wordT = Math.max(0, this.wordT - dt); if (!this.in) { this.smoke.length = 0; return; }
    this.haze = Math.max(0, this.haze - dt); this.dance = Math.max(0, this.dance - dt); for (const q of this.smoke) { q.t += dt; q.y -= dt * 7; q.x += Math.sin(q.t * 1.6 + q.s) * dt * 5; } this.smoke = this.smoke.filter((q) => q.t < q.l);
    if (Math.random() < dt * 2.5) this.puff(12.65 * PPM, 4.35 * PPM); if (Math.random() < dt * 1.2) this.puff(14.0 * PPM, 4.5 * PPM, 1); if (g.busyTool === 'joint' && g.busy > 0 && Math.random() < dt * 9) this.puff(g.player.x + 5, g.player.y - 22);
    if (this.dance > 0 && Math.random() < dt * 5) { const q = pick(Object.values(GUESTS)).at, me = g.busy > 0 && Math.random() < 0.5; g.particles.push({ x: me ? g.player.x : q[0] * PPM, y: me ? g.player.y - 32 : q[1] * PPM - 22, vx: (Math.random() - 0.5) * 16, vy: -16, t: 1.3, text: Math.random() < 0.5 ? 'la' : 'laaa', c: pick(['#ffe060', '#ff90b8', '#90e8ff']) }); }
    const f = g.floors[KROEG], p = f.props; p.hearth.e.img = p.hearth.frames[Math.floor(g.t * 8) % 4]; if (p.lei.n !== (this.s.bier || 0)) { p.lei.n = this.s.bier || 0; p.lei.e.img = slate(p.lei.n % 20 || (p.lei.n ? 20 : 0)); }
    if (g._switching || g.hud._dlgOpen || g.busy > 0) return; if (!this.s.pub || !this.s.muts) { this.welcome(); return; } if (g.state.grot && g.state.grot.vertel) { g.state.grot.vertel = false; g.saver.soon(); this.ask('Toon', 'Helemaal door de grotten gekomen, en langs Barend! Dat is voor het laatst gelukt in 1891. Ik zet de korte weg voor je open. Bij het luik kun je voortaan kiezen.', [{ label: 'Proost, Toon!' }]); return; }
    if (this.haze > 0 && (this.deep -= dt) <= 0 && !g.hud.msgOpen()) { this.deep = 9; g.high.say(this.one(DEEP)); }
    this.next -= dt; if (this.next <= 0) { this.next = 5 + Math.random() * 4; if (this.henk.here && Math.random() < 0.45) this.henk.call(); else this.say(pick(Object.keys(GUESTS)), pick(IDLE)); }
  }

  // ---------- tekenen ----------
  actors() {
    const g = this.g, m = this.s, t = g.t;
    if (g.floorIdx === STUDIO) { const los = m.luik || m.open, im = los ? this.ground.trap : this.ground.rug, x = Math.round(LUIK[0] * PPM - 15), y = Math.round(LUIK[1] * PPM - 13); return [{ base: 4 * PPM, drawFn: (c, cx, cy) => c.drawImage(im, x - cx, y - cy) }]; }
    if (g.floorIdx === TUIN) { if (!m.open) return []; const im = this.ground.hatch, x = Math.round(HATCH[0] * PPM - im.width / 2), y = Math.round(HATCH[1] * PPM - im.height / 2) - 6; return [{ base: (HATCH[1] - 1.3) * PPM, drawFn: (c, cx, cy) => c.drawImage(im, x - cx, y - cy) }]; }
    if (!this.in) return [];
    return [...this.henk.actors(this.wordT > 0 && this.who === 'Henk', this.dance > 0), ...Object.entries(GUESTS).map(([n, q], i) => {
      const I = this.img[n], on = this.wordT > 0 && this.who === n, im = on && Math.floor(t * 7) % 2 ? I.talk : this.dance > 0 && Math.floor(t * 5 + i) % 2 ? I.wave : (t + i * 0.7) % 3.3 < 0.14 ? I.blink : I.idle, hop = this.dance > 0 ? Math.floor(Math.abs(Math.sin(t * 8 + i)) * 4) : Math.floor(t * 1.6 + i * 0.4) % 2;
      const x = Math.round(q.at[0] * PPM - 6), y = Math.round(q.at[1] * PPM) - im.height + (q.up || 0) - hop; return { base: (q.base || q.at[1]) * PPM + 1, z: 1, drawFn: (c, cx, cy) => { c.drawImage(im, x - cx, y - cy); if (n === 'Sjaan') c.drawImage(this.acc[Math.floor(t * 5) % 4], x - 1 - cx, y + 9 - cy); if (n === 'Bertus' && !on) { c.fillStyle = '#f0a828'; c.fillRect(x + 11 - cx, y + 9 - cy, 3, 4); c.fillStyle = '#fffdf4'; c.fillRect(x + 11 - cx, y + 8 - cy, 3, 2); } } };
    })];
  }
  // schemerig, met het flakkeren van de haard en een laagje rook onder het plafond
  light(ctx, cx, cy) {
    if (!this.in) return; const g = this.g, W = g.vw, H = g.vh, t = g.t; ctx.fillStyle = `rgba(48,16,8,${0.2 + Math.sin(t * 7) * 0.012 + Math.sin(t * 17) * 0.01})`; ctx.fillRect(0, 0, W, H);
    for (const q of this.smoke) { const k = q.t / q.l, r = Math.round(q.r + k * 4), x = Math.round(q.x - cx), y = Math.round(q.y - cy); ctx.fillStyle = `rgba(232,226,214,${0.17 * (1 - k)})`; ctx.fillRect(x - r, y - r + 1, r * 2, r * 2 - 2); ctx.fillRect(x - r + 1, y - r, r * 2 - 2, r * 2); }
    ctx.save(); ctx.beginPath(); ctx.rect(PPM - cx, 0, 16 * PPM, H); ctx.clip(); ctx.fillStyle = 'rgba(236,224,200,0.05)'; for (let i = 0; i < 7; i++) { const w = 60 + (i * 23) % 50, x = Math.round((i * 47 + t * (3 + i % 3)) % (18 * PPM + w)) - w, y = Math.round(3.1 * PPM + (i * 13) % 34 + Math.sin(t * 0.5 + i) * 3); ctx.fillRect(x - cx, y - cy, w, 5); ctx.fillRect(x + 6 - cx, y - 2 - cy, w - 12, 9); }
    ctx.restore();
  }
  bubble(ctx) { if (!this.in || !(this.wordT > 0)) return; const q = GUESTS[this.who] || { at: PLEK, up: -25 }; this.g.high.bubble(ctx, this.word, q.at[0] * PPM, q.at[1] * PPM + (q.up || 0) - 18, this.wordT); }
}
