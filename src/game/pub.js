// De Gouden Puntmuts: een geheim bruin café onder de tuin, voor kabouters en voor Hans.
// De ingang is een luik onder een kleedje in de studio. In oude spellen is er ook nog het luik onder de perenboom; dat blijft gewoon werken.
// Hier staat de klok stil en is er geen bereik. Bier en wiet zijn gratis, onbeperkt en zonder gevolgen.
import { PPM, makeSprite, mix, hex, hash, canvas } from './pix.js';
import { setup } from './house.js';
import { STUDIO_SIZE, ST, lampjes } from './studio.js';
import { portrait } from './portraits.js';
import { KroegHenk, PLEK } from './kroeghenk.js';
import { Dames } from './kroegdames.js';
import { PLEK as DEEL } from './kroegvel.js';
import { Schaakspel } from './schaakspel.js';
import vel from '../images/kroeg/kroeg.webp';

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
    ['Ik heb gewonnen met schaken. Van mezelf. Hij kon er niet goed tegen.', [['Gefeliciteerd', 'Dank je. Zeg het maar niet te hard, hij zit hier ook.'], ['Een potje met mij?', 'Graag! De stukken heb ik zelf gesneden. De zwarte zijn van drop, dus niet snoepen.', 'schaak']]],
    ['Ik was laatst boven. Wat zijn jullie wasmachines toch gezellig! Al die sokken in de rondte.', [['Dus jij hebt mijn sokken!', 'Alleen de linker. Die zitten lekkerder.'], ['Kom eens langs', 'Dat doe ik elke dinsdag al. Jij kijkt nooit naar beneden.']]],
    ['Weet je wat ik zo leuk vind aan jou, Hans? Jij bent hier gewoon Hans.', [['Boven niet?', 'Boven ben je Hans met een dweil.'], ['Proost, Kees', 'Proost, grote vriend. Pas op je hoofd bij het opstaan.']]],
  ],
  Bertus: [
    ['Boven sta ik de hele dag stil. Dus hier zit ik. Dat is mijn sport.', [['Hoe kom jij hier zo snel?', 'Er is een gangetje onder de klimop. Voor jou is het een muizenhol.'], ['Proost, Bertus', 'Proost! Op steen, op bier en op jou.']]],
    ['Zie je die muts van jou? Die krijg je alleen als je goed bent voor kippen. En voor oude mannetjes.', [['Ik ben ontroerd', 'Huil maar in je bier. Dat wordt er lekkerder van.'], ['Zit hij recht?', 'Nee. En dat moet je zo laten.']]],
  ],
};
const BEER = ['Een schuimkraag als een wolkje. Hans zucht van geluk.', 'En nog eentje. Niemand telt mee. Nou ja, de lei telt mee.', 'Hans legt Toon uit hoe het leven zit. Toon knikt en tapt.', 'Proost! De hele kroeg heft het glas.', 'Dit biertje smaakt nog beter dan het vorige. Hoe doen ze dat?', 'Hans zijn riem gaat een gaatje losser. Niemand kijkt ervan op.', 'Hans heeft een schuimsnor. Hij staat hem goed.'];
const SMOKE = ['Knor geeft door. Hans blaast een kringetje. Knor blaast er een kabouter doorheen.', 'De lampen zingen zacht. Of is dat Sjaan?', 'Hans zakt achterover en is het met alles eens.', 'Lekker hoor. Sabina kan het hier niet ruiken. Alleen de mollen.', 'Hans kijkt heel lang naar het tafelkleed. Er staat een heel dorp op.'];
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
// Alles in de kroeg is getekend door scripts/kroeg.py en staat samen op een vel. Een canvas is leeg tot het vel geladen is en wordt dan vanzelf gevuld.
const VEL = typeof Image === 'undefined' ? null : Object.assign(new Image(), { src: vel }), wacht = [], klaar = {};
if (VEL) VEL.addEventListener('load', () => wacht.splice(0).forEach((f) => f()));
export const stuk = (k) => klaar[k] ||= (() => {
  const [x, y, w, h] = DEEL[k], c = canvas(w, h), g = c.getContext('2d'), teken = () => g.drawImage(VEL, x, y, w, h, 0, 0, w, h);
  if (VEL && VEL.complete && VEL.naturalWidth) teken(); else wacht.push(teken); return c;
})();
export const gast = (n) => Object.fromEntries(['idle', 'talk', 'wave', 'blink', 'drink'].map((k) => [k, stuk(`${n}_${k}`)]));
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

// stamgasten: plek (m), sorteerlijn, hoogte in pixels, en hoever je mag staan om te praten
const GUESTS = { Toon: { at: [2.9, 5.1], base: 5.3, up: -6, talk: [2.5, 6.3], r: 1.0 }, Bertus: { at: [5.7, 6.9], up: 0, r: 0.95 }, Knor: { at: [12.15, 5.05], base: 5.2, up: -5, r: 1.15 }, Sjaan: { at: [15.4, 5.0], base: 5.3, up: -8, talk: [15.0, 5.7], r: 1.0 }, Kees: { at: [15.95, 8.45], up: 0, r: 0.95 } };
const TWEELING = { Jip: { at: [9.9, 8.25] }, Job: { at: [12.0, 8.25] } }; // kaarten aan het vat
const AT = { tap: [4.2, 6.2], rook: [13.7, 6.5], zing: [16.4, 5.8], hap: [6.6, 8.9], schaak: [14.0, 9.0] };
// waar rook vandaan komt (m): Knor, Kees, een van de tweeling, de waterpijp en de asbak, met hoeveel wolkjes per seconde
const ROOK = [[12.65, 3.9, 2.4], [16.45, 7.6, 1.2], [12.5, 7.3, 1.1], [13.25, 4.2, 0.9], [14.1, 4.55, 0.8]];

export function buildPub(f) {
  const { room, build, pass, put, add, label } = setup(f); const r = room('De Gouden Puntmuts', [1, 3.5, 17, 10.1], 'darkwood', 'kroeg', stuk('wand')); build();
  pass([ST.door[0], 10.1, ST.door[1], 10.6], r, 'oakPale', false); label('Naar boven', 9, 10.85); const props = f.props = { plants: [] };
  const plat = (img, x, y, base) => { const e = { img, x, y, base, group: 'in', alpha: 1, z: 0 }; f.entities.push(e); return e; };
  plat(stuk('vloer'), 16, 56, 0); plat(stuk('balk'), 8, 6, 0); // de vloer heeft het kleed, de lichtplassen en de schaduwen al in zich
  add(stuk('bar'), 3.65, 5.95, null); f.block([1, 3.5, 6.3, 5.85]); add(stuk('vaten'), 1.95, 4.75, null); add(stuk('kruk'), 5.7, 6.85, [5.45, 6.6, 5.95, 6.85]); add(stuk('kruk'), 1.6, 6.85, [1.35, 6.6, 1.85, 6.85]);
  const vast = (k, x, y, w, d, opts) => add(stuk(k), x, y, [x - w / 2, y - d, x + w / 2, y], opts);
  props.hearth = { e: vast('haard0', 8.7, 4.0, 2.8, 0.5), frames: [0, 1, 2, 3, 4, 5, 6, 7].map((i) => stuk(`haard${i}`)) }; props.egel = { e: add(stuk('egel0'), 9.75, 4.75, null), frames: [stuk('egel0'), stuk('egel1')] };
  vast('fauteuil', 12.15, 5.1, 1.5, 0.7); vast('wiet', 13.75, 5.8, 2.2, 0.75); vast('podium', 15.35, 5.15, 3.3, 0.9);
  vast('hap', 6.6, 8.45, 2.2, 0.75); add(stuk('kruk'), 5.05, 8.35, [4.8, 8.1, 5.3, 8.35]); vast('dam', 14.3, 8.65, 2.2, 0.75); vast('vattafel', 10.95, 8.2, 1.5, 0.6);
  for (const { at: [x, y] } of Object.values(TWEELING)) f.block([x - 0.3, y - 0.3, x + 0.3, y]);
  for (const [k, x, y] of [['zwam0', 1.75, 9.85], ['zwam1', 2.75, 10.0], ['zwam2', 16.35, 9.95]]) vast(k, x, y, 0.6, 0.3);
  props.lei = { e: add(slate(0), 6.75, 2.95, null, { base: 3.6 }), n: 0 }; for (const x of [3.2, 6.7, 14.05]) add(stuk('lamp'), x, 2.0, null, { base: 20 }); add(stuk('trapje'), 9, 10.65, null, { base: 3 });
  vast('mand', 10.75, 4.05, 1.3, 0.5); vast('mol', 12.7, 9.75, 1.2, 0.35);
  props.lampjes = { e: plat(lampjes(0, 256), 16, 7, 3.55 * PPM), frames: Array.from({ length: 7 }, (_, i) => lampjes(i, 256)) };
  // zachte gloed over alles heen: haard, kaarsen, lampen, podium en de paddenstoelen
  const c = f.glow = canvas(f.w, f.h), x = c.getContext('2d'); x.beginPath(); x.rect(16, 14, 256, 148); x.clip();
  for (const [gx, gy, rad, col, a] of [[8.7, 3.6, 4.2, '255,130,40', 0.36], [3.6, 3.4, 3.8, '255,180,80', 0.22], [3.2, 2.2, 2.2, '255,210,120', 0.2], [6.7, 2.2, 2.4, '255,210,120', 0.2], [14.05, 2.2, 2.2, '255,210,120', 0.2], [15.4, 4, 2.8, '255,110,150', 0.2], [13.2, 5.2, 1.8, '110,255,190', 0.1], [6.8, 7.8, 2.2, '255,180,90', 0.15], [14.3, 8.2, 2.2, '255,180,90', 0.13], [10.95, 7.2, 2.3, '255,190,90', 0.2], [1.8, 9.2, 1.6, '255,110,90', 0.2], [16.4, 9.3, 1.6, '180,120,255', 0.24]]) { const g = x.createRadialGradient(gx * PPM, gy * PPM, 0, gx * PPM, gy * PPM, rad * PPM); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); x.fillStyle = g; x.fillRect(0, 0, f.w, f.h); }
}

export class Pub {
  constructor(game) {
    this.g = game; this.haze = 0; this.dance = 0; this.word = ''; this.wordT = 0; this.who = 'Toon'; this.next = 4; this.smoke = []; this.turn = {}; this.last = null;
    this.img = Object.fromEntries([...Object.keys(GUESTS), ...Object.keys(TWEELING)].map((n) => [n, gast(n)]));
    this.acc = [0, 1, 2, 3].map((i) => stuk(`acc${i}`)); this.ground = { rug: rug(), trap: trap(), hatch: hatch() }; this.floor = KROEG; this.henk = new KroegHenk(this); this.dames = new Dames(this);
  }
  get in() { return this.g.floorIdx === KROEG; }
  get s() { return this.g.gnome.s; }
  one(l) { let q; do q = pick(l); while (q === this.last); this.last = q; return q; }
  fun(k) { const g = this.g, s = g.state, n = s.today['kroeg:' + k] = (s.today['kroeg:' + k] || 0) + 1; if (n <= 3) { s.happy = Math.min(100, s.happy + 3); g._gain(2); } g._hearts(g.player.x, g.player.y - 34); }

  actions(add) {
    const g = this.g, m = this.s;
    if (!m.luik && !m.open) add(STUDIO, LUIK, 1.0, 'Onder het kleedje kijken', () => this.kleedje(), 'hand');
    else { add(STUDIO, LUIK, 1.0, 'Geheim luik openen', () => g.caves.hatch('studio'), 'hand'); if (m.open) add(TUIN, HATCH, 1.1, 'Luik openen', () => g.caves.hatch('tuin'), 'hand'); } // eerst het grottenstelsel door (grotten.js)
    add(KROEG, AT.tap, 1.0, 'Biertje drinken', () => this.beer(), 'hand'); add(KROEG, AT.rook, 1.0, 'Jointje roken', () => this.joint(), 'hand'); add(KROEG, AT.zing, 0.9, 'Meezingen', () => this.sing(), 'hand'); add(KROEG, AT.hap, 1.1, 'Bitterballen eten', () => this.snack(), 'hand'); add(KROEG, AT.schaak, 1.0, 'Potje schaken', () => this.schaak(), 'hand');
    for (const [n, q] of Object.entries(GUESTS)) add(KROEG, q.talk || q.at, q.r, `Praten met ${n}`, () => this.talk(n), 'hand'); this.henk.actions(add); this.dames.actions(add);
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
    const g = this.g; g.sound.giggle(0.7); if (n === 'Kees') { this.ask(n, 'Hé, Hans! Kom zitten. Ik heb een heel schaakspel gesneden, met mutsen en al.', [{ label: 'Potje schaken!', fn: () => this.schaak() }, { label: 'Even kletsen', fn: () => this.chat(n) }, { label: 'Straks, Kees' }]); return; }
    if (n !== 'Toon') { this.chat(n); return; }
    this.ask(n, 'Zeg het eens, Hans.', [{ label: 'Even kletsen', fn: () => this.chat(n) }, { label: 'Klusje voor vannacht', fn: () => this.crew() }, { label: 'Dag, Toon' }]);
  }
  chat(n) { const l = TALK[n], i = this.turn[n] ?? Math.floor(Math.random() * l.length), [text, a] = l[i]; this.turn[n] = (i + 1) % l.length; this.ask(n, text, a.map(([label, back, dan]) => ({ label, fn: () => { this.g.sound.giggle(0.7); this.ask(n, back, dan === 'schaak' ? [{ label: 'Zet maar neer!', fn: () => this.schaak() }, { label: 'Straks' }] : [{ label: 'Proost!' }]); } }))); }
  // aan het bord van Kees, tegen iedereen uit de kroeg (schaakspel.js). Net als alles hier: verliezen kost niets.
  schaak() {
    const g = this.g; (g.schaakspel ||= new Schaakspel(g)).start((u) => {
      if (!u) { if (g.state.schaakpartij) g.hud.msg('Kees laat de stukken staan. Je kunt later verder.', 3.5); return; } this.fun('schaak'); if (u.win) this.dance = 4;
      g.hud.msg(u.kampioen ? 'De hele kroeg klapt. Hans is schaakkampioen van onder de grond!' : u.win ? `Gewonnen van ${u.naam}! Toon schrijft het op de lei.` : u.gelijk ? `Gelijkspel met ${u.naam}. Dat vraagt om een biertje.` : `${u.naam} wint. Geeft niks, hier kun je niet echt verliezen.`, 4);
    });
  }
  crew() {
    const m = this.s, now = CREW[m.job]; this.ask('Toon', now ? `Nu doen we elke nacht: ${now[0].toLowerCase()}. Wat wordt het?` : 'De jongens doen elke nacht één klusje voor je. Wat wordt het?', Object.entries(CREW).map(([k, q]) => ({ label: q[0], fn: () => { m.job = k; this.g.saver.soon(); this.ask('Toon', 'Komt voor elkaar! Vanaf vannacht, en elke nacht weer. Tot je iets anders kiest.', [{ label: 'Bedankt!' }]); } })));
  }
  // na het slapen: de kabouters hebben hun klusje gedaan
  night() { this.haze = 0; const q = (this.s.open || this.s.luik) && CREW[this.s.job], henk = this.henk.night(); if (q) q[2](this.g, this.g.state.chores); return [q && q[1], henk].filter(Boolean); }

  say(who, t, sec = 1.8) { this.who = who; this.word = t; this.wordT = sec; }
  puff(x, y, n = 2) { if (this.smoke.length < 90) this.smoke.push({ x, y, r: n, t: 0, l: 3 + Math.random() * 2.5, s: Math.random() * 6 }); }
  update(dt) {
    const g = this.g; g.sound.pub(this.in && !(g.muted) ? (g.schaakspel && g.schaakspel.open ? 0.22 : 0.5) : 0); this.wordT = Math.max(0, this.wordT - dt); if (!this.in) { this.smoke.length = 0; return; }
    this.haze = Math.max(0, this.haze - dt); this.dance = Math.max(0, this.dance - dt); for (const q of this.smoke) { q.t += dt; q.y -= dt * 7; q.x += Math.sin(q.t * 1.6 + q.s) * dt * 5; } this.smoke = this.smoke.filter((q) => q.t < q.l);
    for (const [x, y, n] of ROOK) if (Math.random() < dt * n) this.puff(x * PPM, y * PPM, n > 2 ? 2 : 1); if (g.busyTool === 'joint' && g.busy > 0 && Math.random() < dt * 9) this.puff(g.player.x + 5, g.player.y - 22);
    if (this.dance > 0 && Math.random() < dt * 5) { const q = pick(Object.values(GUESTS)).at, me = g.busy > 0 && Math.random() < 0.5; g.particles.push({ x: me ? g.player.x : q[0] * PPM, y: me ? g.player.y - 32 : q[1] * PPM - 22, vx: (Math.random() - 0.5) * 16, vy: -16, t: 1.3, text: Math.random() < 0.5 ? 'la' : 'laaa', c: pick(['#ffe060', '#ff90b8', '#90e8ff']) }); }
    const f = g.floors[KROEG], p = f.props; p.hearth.e.img = p.hearth.frames[Math.floor(g.t * 11) % 8]; p.egel.e.img = p.egel.frames[Math.floor(g.t * 0.8) % 2]; p.lampjes.e.img = p.lampjes.frames[Math.floor(g.t * 1.6) % 7]; this.dames.update(dt); if (p.lei.n !== (this.s.bier || 0)) { p.lei.n = this.s.bier || 0; p.lei.e.img = slate(p.lei.n % 20 || (p.lei.n ? 20 : 0)); }
    if (g._switching || g.hud._dlgOpen || g.busy > 0) return; if (!this.s.pub || !this.s.muts) { this.welcome(); return; } if (g.state.grot && g.state.grot.vertel) { g.state.grot.vertel = false; g.saver.soon(); this.ask('Toon', 'Helemaal door de grotten gekomen, en langs Barend! Dat is voor het laatst gelukt in 1891. Ik zet de korte weg voor je open. Bij het luik kun je voortaan kiezen.', [{ label: 'Proost, Toon!' }]); return; }
    if (this.haze > 0 && (this.deep -= dt) <= 0 && !g.hud.msgOpen()) { this.deep = 9; g.high.say(this.one(DEEP)); }
    this.next -= dt; if (this.next <= 0) { this.next = 5 + Math.random() * 4; if (this.henk.here && Math.random() < 0.45) this.henk.call(); else if (Math.random() < 0.4) this.dames.call(); else this.say(pick(Object.keys(GUESTS)), pick(IDLE)); }
  }

  // ---------- tekenen ----------
  actors() {
    const g = this.g, m = this.s, t = g.t;
    if (g.floorIdx === STUDIO) { const los = m.luik || m.open, im = los ? this.ground.trap : this.ground.rug, x = Math.round(LUIK[0] * PPM - 15), y = Math.round(LUIK[1] * PPM - 13); return [{ base: 4 * PPM, drawFn: (c, cx, cy) => c.drawImage(im, x - cx, y - cy) }]; }
    if (g.floorIdx === TUIN) { if (!m.open) return []; const im = this.ground.hatch, x = Math.round(HATCH[0] * PPM - im.width / 2), y = Math.round(HATCH[1] * PPM - im.height / 2) - 6; return [{ base: (HATCH[1] - 1.3) * PPM, drawFn: (c, cx, cy) => c.drawImage(im, x - cx, y - cy) }]; }
    if (!this.in) return [];
    const pose = (n, i, on) => { const I = this.img[n]; return on && Math.floor(t * 7) % 2 ? I.talk : this.dance > 0 && Math.floor(t * 5 + i) % 2 ? I.wave : (t + i * 2.3) % 9 < 1.1 ? I.drink : (t + i * 0.7) % 3.3 < 0.14 ? I.blink : I.idle; };
    const twee = Object.entries(TWEELING).map(([n, q], i) => { const im = pose(n, i + 1.5, false), hop = this.dance > 0 ? Math.floor(Math.abs(Math.sin(t * 8 + i)) * 3) : 0, x = Math.round(q.at[0] * PPM) - 13, y = Math.round(q.at[1] * PPM) - im.height - hop; return { base: q.at[1] * PPM, z: 1, drawFn: (c, cx, cy) => c.drawImage(im, x - cx, y - cy) }; });
    return [...this.henk.actors(this.wordT > 0 && this.who === 'Henk', this.dance > 0), ...this.dames.actors(), ...twee, ...Object.entries(GUESTS).map(([n, q], i) => {
      const im = pose(n, i, this.wordT > 0 && this.who === n), hop = this.dance > 0 ? Math.floor(Math.abs(Math.sin(t * 8 + i)) * 4) : Math.floor(t * 1.6 + i * 0.4) % 2;
      const x = Math.round(q.at[0] * PPM) - 13, y = Math.round(q.at[1] * PPM) - im.height + (q.up || 0) - hop; return { base: (q.base || q.at[1]) * PPM + 1, z: 1, drawFn: (c, cx, cy) => { c.drawImage(im, x - cx, y - cy); if (n === 'Sjaan') c.drawImage(this.acc[Math.floor(t * 5) % 4], x + 2 - cx, y + 19 - cy); } };
    })];
  }
  // schemerig, met het flakkeren van de haard en een laagje rook onder het plafond
  light(ctx, cx, cy) {
    if (!this.in) return; const g = this.g, W = g.vw, H = g.vh, t = g.t; ctx.fillStyle = `rgba(48,16,8,${0.2 + Math.sin(t * 7) * 0.012 + Math.sin(t * 17) * 0.01})`; ctx.fillRect(0, 0, W, H);
    // het haardvuur: licht dat over de vloer danst, en vonken die omhoog schieten
    const fx = 8.7 * PPM - cx, fy = 3.5 * PPM - cy, k = 0.17 + Math.sin(t * 9) * 0.04 + Math.sin(t * 23) * 0.03 + Math.sin(t * 3.7) * 0.04, rad = 62 + Math.sin(t * 6.1) * 5, gl = ctx.createRadialGradient(fx, fy, 4, fx, fy, rad); gl.addColorStop(0, `rgba(255,150,50,${k * 1.6})`); gl.addColorStop(0.45, `rgba(255,120,30,${k * 0.7})`); gl.addColorStop(1, 'rgba(255,90,20,0)');
    ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = gl; ctx.fillRect(fx - 70, fy - 70, 140, 140); ctx.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 7; i++) { const u = (t * (0.45 + i * 0.05) + i * 0.37) % 1, x = Math.round(fx - 9 + ((i * 7) % 19) + Math.sin(u * 7 + i) * 3), y = Math.round(fy + 3 - u * (i % 3 ? 17 : 30)); ctx.fillStyle = u < 0.4 ? '#fff0a0' : u < 0.75 ? '#ffa838' : 'rgba(220,70,20,0.7)'; if (u < 0.92) ctx.fillRect(x, y, 1, 1); }
    for (const q of this.smoke) { const k = q.t / q.l, r = Math.round(q.r + k * 4), x = Math.round(q.x - cx), y = Math.round(q.y - cy); ctx.fillStyle = `rgba(232,226,214,${0.17 * (1 - k)})`; ctx.fillRect(x - r, y - r + 1, r * 2, r * 2 - 2); ctx.fillRect(x - r + 1, y - r, r * 2 - 2, r * 2); }
    ctx.save(); ctx.beginPath(); ctx.rect(PPM - cx, 0, 16 * PPM, H); ctx.clip(); ctx.fillStyle = 'rgba(236,224,200,0.05)'; for (let i = 0; i < 7; i++) { const w = 60 + (i * 23) % 50, x = Math.round((i * 47 + t * (3 + i % 3)) % (18 * PPM + w)) - w, y = Math.round(3.1 * PPM + (i * 13) % 34 + Math.sin(t * 0.5 + i) * 3); ctx.fillRect(x - cx, y - cy, w, 5); ctx.fillRect(x + 6 - cx, y - 2 - cy, w - 12, 9); }
    ctx.restore();
  }
  bubble(ctx) { if (!this.in || !(this.wordT > 0)) return; const q = GUESTS[this.who] || this.dames.wie(this.who) || { at: PLEK, up: -7 }; this.g.high.bubble(ctx, this.word, q.at[0] * PPM, q.at[1] * PPM + (q.up || 0) - 36, this.wordT); }
}
