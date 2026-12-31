// Alles wat in je rugzak past: oogst, eieren, peren en gerechten. Prijs = wat de verkoopkist ervoor geeft.
import { drawGnome } from './gnomeart.js';
import { makeSprite } from './pix.js';
import { CROPS, CROP_KEYS } from './farm.js';
import { drawIcon } from './icons.js';
import { ding } from './winkelart.js';


const other = {
  ei: { desc: 'Vers uit het kippenhok, nog een beetje warm.', name: 'Ei', plural: 'eieren', price: 5 },
  peer: { desc: 'Rijp en zoet, van je eigen perenboom.', name: 'Peer', plural: 'peren', price: 3 },
  wiet: { desc: 'Van eigen bodem. Om te roken, te koken of te delen.', name: 'Wiet', plural: 'zakjes wiet', price: 15 }, // Manny betaalt meer (handel.js)
  vlees: { desc: 'Van je eigen erf. Daar moet je even van slikken.', name: 'Kip', plural: 'stukken kip', price: 20 },
};
// van de dieren en de bijen op je eigen grond (land.js); melk en honing kun je ook zo opeten
export const VERS = {
  melk: { desc: 'Vers van de wei.', name: 'Melk', plural: 'flessen melk', price: 16, energy: 20, happy: 3 },
  honing: { desc: 'Van je eigen bijen.', name: 'Honing', plural: 'potten honing', price: 40, energy: 25, happy: 6 },
};
const drank = { schuurbier: { desc: 'Van je eigen gerst en hop. Lekker, niet gezond.', name: 'Ezinger Goud', plural: 'flesjes Ezinger Goud', price: 22 } }; // uit de brouwketel in de studio (brouwen.js)
const wei = {
  wol: { desc: 'Zacht, warm en het ruikt naar schaap. Anita breit er zo een trui van.', name: 'Wol', plural: 'bollen wol', price: 54 },
  truffel: { desc: 'Lelijk, duur en gevonden door een varken.', name: 'Truffel', plural: 'truffels', price: 40 },
};
// high = met wiet erin, en hoe sterk (high.js)
// gerechten: need = ingrediënten, energy/happy = wat je ervan krijgt als je het opeet, level = vanaf welk niveau je het recept kent
export const RECIPES = {
  gebakkenei: { desc: 'Krokant randje, zachte dooier.', name: 'Gebakken ei', plural: 'gebakken eieren', price: 7, need: { ei: 1 }, energy: 25, happy: 3, level: 1 },
  salade: { desc: 'Knapperig, fris en van eigen grond.', name: 'Salade', plural: 'salades', price: 21, need: { sla: 1, tomaat: 1 }, energy: 25, happy: 6, level: 1 },
  wortelsoep: { desc: 'Zoet, warm en lekker dik.', name: 'Wortelsoep', plural: 'kommen wortelsoep', price: 22, need: { wortel: 2 }, energy: 35, happy: 5, level: 1 },
  tomatensoep: { desc: 'Met een wolkje room.', name: 'Tomatensoep', plural: 'kommen tomatensoep', price: 21, need: { tomaat: 2 }, energy: 40, happy: 6, level: 2 },
  omelet: { desc: 'Goudgeel en luchtig.', name: 'Omelet', plural: 'omeletten', price: 22, need: { ei: 2, tomaat: 1 }, energy: 50, happy: 6, level: 2 },
  wietomelet: { desc: 'Een omelet waar je heel lang naar kunt kijken.', name: 'Wietomelet', plural: 'wietomeletten', price: 30, need: { ei: 2, wiet: 1 }, energy: 30, happy: 14, level: 2, high: 1 },
  wietsoep: { desc: 'Warm, groen en verdacht rustgevend.', name: 'Wietsoep', plural: 'kommen wietsoep', price: 42, need: { tomaat: 2, wiet: 1 }, energy: 30, happy: 16, level: 2, high: 2 },
  perentaart: { desc: 'Ruikt naar een luie zondagmiddag.', name: 'Perentaart', plural: 'perentaarten', price: 20, need: { peer: 3, ei: 1 }, energy: 40, happy: 10, level: 3 },
  stoofpot: { desc: 'Heeft uren staan pruttelen in de rode pan.', name: 'Stoofpot', plural: 'stoofpotten', price: 36, need: { vlees: 1, wortel: 1 }, energy: 70, happy: 6, level: 3 },
  aardbeientaart: { desc: 'Daar komt de hele straat op af.', name: 'Aardbeientaart', plural: 'aardbeientaarten', price: 36, need: { aardbei: 3, ei: 1 }, energy: 50, happy: 15, level: 4 },
  spacecake: { desc: 'Eén stukje is genoeg. Echt, Frans. Eén stukje.', name: 'Spacecake', plural: 'stukken spacecake', price: 46, need: { ei: 1, aardbei: 2, wiet: 1 }, energy: 25, happy: 22, level: 3, high: 3 },
  pompoensoep: { desc: 'Dik, romig en oranje.', name: 'Pompoensoep', plural: 'kommen pompoensoep', price: 48, need: { pompoen: 1, wortel: 1 }, energy: 80, happy: 10, level: 5 },
  // een gerecht bij elk seizoen
  lentesalade: { desc: 'Fris en een beetje pittig.', name: 'Lentesalade', plural: 'lentesalades', price: 25, need: { radijs: 2, sla: 1 }, energy: 30, happy: 7, level: 1 },
  maiskolf: { desc: 'De boter loopt langs je kin.', name: 'Geroosterde mais', plural: 'geroosterde maiskolven', price: 34, need: { mais: 1 }, energy: 40, happy: 8, level: 2 },
  bietensalade: { desc: 'Pas op voor je overhemd!', name: 'Bietensalade', plural: 'bietensalades', price: 26, need: { biet: 1, ei: 1 }, energy: 45, happy: 7, level: 2 },
  stamppot: { desc: 'Met een kuiltje jus, zoals het hoort.', name: 'Stamppot', plural: 'stamppotten', price: 28, need: { boerenkool: 1, wortel: 1 }, energy: 75, happy: 9, level: 2 },
  brood: { desc: 'Van je eigen tarwe.', name: 'Brood', plural: 'broden', price: 52, need: { tarwe: 2 }, energy: 70, happy: 9, level: 2 },
  // van de nieuwere groente; elk gerecht is in een seizoen te maken
  bonensalade: { desc: 'Knapperig, met tomaat en een beetje ui.', name: 'Bonensalade', plural: 'bonensalades', price: 34, need: { boon: 2, tomaat: 1 }, energy: 40, happy: 8, level: 2 },
  erwtensoep: { desc: 'Zo groen dat het bijna licht geeft.', name: 'Doperwtensoep', plural: 'kommen doperwtensoep', price: 34, need: { erwt: 2, wortel: 1 }, energy: 45, happy: 8, level: 2 },
  preisoep: { desc: 'Romig en zacht. Het hele huis ruikt ernaar.', name: 'Preisoep', plural: 'kommen preisoep', price: 42, need: { prei: 2 }, energy: 55, happy: 8, level: 3 },
  spinazietaart: { desc: 'Hartig, met witte kaas. Ook lekker als hij koud is.', name: 'Spinazietaart', plural: 'spinazietaarten', price: 38, need: { spinazie: 2, ei: 2 }, energy: 60, happy: 11, level: 3 },
  ratatouille: { desc: 'De hele zomer op een rij.', name: 'Ratatouille', plural: 'porties ratatouille', price: 62, need: { courgette: 1, paprika: 1, tomaat: 1 }, energy: 75, happy: 13, level: 4 },
  bloemkoolschotel: { desc: 'Met een dikke laag kaassaus.', name: 'Bloemkoolschotel', plural: 'bloemkoolschotels', price: 38, need: { bloemkool: 1, ei: 1 }, energy: 65, happy: 10, level: 4 },
  spruitjesschotel: { desc: 'Met prei en gesmolten kaas. Nu vindt Frans ze echt lekker.', name: 'Spruitjesschotel', plural: 'spruitjesschotels', price: 50, need: { spruitjes: 1, prei: 1 }, energy: 80, happy: 11, level: 5 },
  // pizza's (oven): alleen in de pizzaoven op de oprit
  pizza: { desc: 'Krokante bodem, eigen tomaten, eitje erop.', name: 'Pizza met ei', plural: 'pizza\'s met ei', price: 32, need: { tomaat: 2, ei: 1 }, energy: 90, happy: 20, level: 0, oven: true },
  pizzamargherita: { desc: 'Tomaat, kaas en basilicum. Meer hoeft niet.', name: 'Pizza margherita', plural: 'pizza\'s margherita', price: 26, need: { tomaat: 2 }, energy: 80, happy: 16, level: 0, oven: true },
  pizzamais: { desc: 'Zoete mais, recht van de kolf.', name: 'Pizza mais', plural: 'pizza\'s mais', price: 42, need: { mais: 1, tomaat: 1 }, energy: 90, happy: 18, level: 0, oven: true },
  pizzakip: { desc: 'Met rode ui en rooksaus. Niet aan de kippen vertellen.', name: 'Pizza kip', plural: 'pizza\'s kip', price: 38, need: { vlees: 1, tomaat: 1 }, energy: 100, happy: 16, level: 0, oven: true },
  pizzapompoen: { desc: 'Zoete pompoen met witte kaas. De herfst op een bord.', name: 'Pizza pompoen', plural: 'pizza\'s pompoen', price: 46, need: { pompoen: 1 }, energy: 90, happy: 20, level: 0, oven: true },
  pizzapeer: { desc: 'Peer, blauwe kaas en walnoten. Frans was de ananas vergeten.', name: 'Pizza peer', plural: 'pizza\'s peer', price: 22, need: { peer: 3 }, energy: 75, happy: 20, level: 0, oven: true },
  pizzawinter: { desc: 'Boerenkool en spruitjes. Frans bewaart een punt voor Ingrid, voor na haar dienst.', name: 'Winterpizza', plural: 'winterpizza\'s', price: 38, need: { boerenkool: 1, spruitjes: 1 }, energy: 95, happy: 18, level: 0, oven: true },
  pizzaerwt: { desc: 'Doperwten, munt en witte kaas. De lente op een bord.', name: 'Pizza doperwt', plural: 'pizza\'s doperwt', price: 26, need: { erwt: 2 }, energy: 80, happy: 17, level: 0, oven: true },
  pizzaspinazie: { desc: 'Met een eitje in het midden. Wie krijgt de dooier?', name: 'Pizza spinazie', plural: 'pizza\'s spinazie', price: 34, need: { spinazie: 2, ei: 1 }, energy: 90, happy: 18, level: 0, oven: true },
  pizzazomer: { desc: 'Courgette en paprika, nog warm van de zon.', name: 'Zomerpizza', plural: 'zomerpizza\'s', price: 52, need: { courgette: 1, paprika: 1 }, energy: 95, happy: 21, level: 0, oven: true },
  pizzabloemkool: { desc: 'Geroosterde bloemkool met prei. Lekkerder dan het klinkt.', name: 'Pizza bloemkool', plural: 'pizza\'s bloemkool', price: 52, need: { bloemkool: 1, prei: 1 }, energy: 95, happy: 19, level: 0, oven: true },
  pizzawiet: { desc: 'Bedacht door Manny. Hij weet niet meer wanneer.', name: 'Pizza Manny', plural: 'pizza\'s Manny', price: 44, need: { tomaat: 2, wiet: 1 }, energy: 40, happy: 24, level: 0, oven: true, high: 2 },
};
// eten van De Lachende Draak (wong.js): cost = wat Frans betaalt. Prijs 0: het gaat niet in de verkoopkist en de buren vragen er niet om
export const TAKEOUT = {
  loempia: { nr: 12, cost: 30, desc: 'Krokant, goed gevuld en zo lang als je onderarm.', name: 'Loempia', plural: 'loempia\'s', price: 0, energy: 35, happy: 4 },
  nasi: { nr: 24, cost: 50, desc: 'Met ham, ei en satésaus. Anita neemt altijd deze.', name: 'Nasi speciaal', plural: 'porties nasi speciaal', price: 0, energy: 60, happy: 7 },
  foeyonghai: { nr: 31, cost: 60, desc: 'Een omelet die zwemt in de tomatensaus.', name: 'Foe yong hai', plural: 'porties foe yong hai', price: 0, energy: 70, happy: 9 },
  babipangang: { nr: 39, cost: 75, desc: 'De beroemde nummer 39. Vooral de saus.', name: 'Babi pangang', plural: 'porties babi pangang', price: 0, energy: 85, happy: 12 },
  rijsttafel: { nr: 80, cost: 150, desc: 'Voor twee personen. Of voor één Frans.', name: 'Rijsttafel', plural: 'rijsttafels', price: 0, energy: 100, happy: 25 },
};
const cropPlural = { wortel: 'wortels', sla: 'kroppen sla', tomaat: 'tomaten', aardbei: 'aardbeien', pompoen: 'pompoenen', radijs: 'radijzen', mais: 'maiskolven', biet: 'bieten', boerenkool: 'stronken boerenkool', spruitjes: 'zakjes spruitjes', spinazie: 'bossen spinazie', erwt: 'bakjes doperwten', boon: 'bakjes sperziebonen', courgette: 'courgettes', paprika: 'paprika\'s', prei: 'preien', bloemkool: 'bloemkolen', tarwe: 'bossen tarwe', gerst: 'bossen gerst', hop: 'mandjes hop' };

const cropDesc = { wortel: 'Zoet, stevig en vers uit de grond.', sla: 'Een volle krop met knapperige blaadjes.', tomaat: 'Door de zon gerijpt. Er groeien steeds nieuwe aan de plant.', aardbei: 'Een zomerkoninkje. Er groeien steeds nieuwe aan de plant.', pompoen: 'Een joekel! Je moet er lang op wachten, maar hij levert veel op.', radijs: 'Klein, roze en verrassend scherp.', mais: 'Een kolf vol zomerzon.', biet: 'Je vingers blijven er drie dagen roze van.', boerenkool: 'Wordt pas echt lekker als het koud is. Er groeien steeds nieuwe bladeren aan.', spruitjes: 'Ingrid is er dol op. Frans doet alsof.', spinazie: 'Een hele bos. In de pan blijft er een lepeltje van over.', erwt: 'Zo zoet dat de helft de keuken niet haalt. Er groeien steeds nieuwe aan.', boon: 'Knapperig en vers van de stok. Er groeien steeds nieuwe aan.', courgette: 'Je kijkt even niet, en hij is een meter lang. Er groeien steeds nieuwe aan.', paprika: 'Knalrood, zoet en knapperig.', prei: 'Steekt altijd uit je boodschappentas.', bloemkool: 'Mooi wit, met een kraag van blad.', tarwe: 'Goudgeel en van je eigen land.', gerst: 'Met lange haren die in je mouw kruipen.', hop: 'Ruikt nu al naar een biertje. Er groeien steeds nieuwe bellen aan.' };
export const ITEMS = { ...Object.fromEntries(CROP_KEYS.map((k) => [k, { ...CROPS[k], plural: cropPlural[k], desc: cropDesc[k] }])), ...other, ...RECIPES, ...TAKEOUT, ...VERS, ...drank, ...wei };
// de verkoopkist: de eerste drie van elke soort voor de volle prijs, daarna de helft
export const FULL = 3;
export const crateValue = (k, n) => Math.round(ITEMS[k].price * (Math.min(n, FULL) + Math.max(0, n - FULL) / 2));
export const itemIcon = (k) => drawIcon(RECIPES[k]?.oven ? 'pizza' : /^ras/.test(k) ? 'sla' : k); // het simpele plaatje in de wereld; in de menu's staat het echte (eten.js)
// aantal in gewone taal: een kom wortelsoep, drie tomaten
const ONE = { schuurbier: 'flesje Ezinger Goud', melk: 'fles melk', honing: 'pot honing', wol: 'bol wol', wiet: 'zakje wiet', sla: 'krop sla', mais: 'maiskolf', boerenkool: 'stronk boerenkool', spruitjes: 'zakje spruitjes', spinazie: 'bos spinazie', erwt: 'bakje doperwten', boon: 'bakje sperziebonen', tarwe: 'bos tarwe', gerst: 'bos gerst', hop: 'mandje hop', maiskolf: 'geroosterde maiskolf', vlees: 'stuk kip', wortelsoep: 'kom wortelsoep', tomatensoep: 'kom tomatensoep', pompoensoep: 'kom pompoensoep', wietsoep: 'kom wietsoep', erwtensoep: 'kom doperwtensoep', preisoep: 'kom preisoep', ratatouille: 'portie ratatouille', spacecake: 'stuk spacecake', pizzawiet: 'pizza Manny' };
export const amount = (n, k) => (n === 1 ? `een ${ONE[k] || ITEMS[k].name.toLowerCase()}` : `${['', '', 'twee', 'drie', 'vier', 'vijf', 'zes'][n] || n} ${ITEMS[k].plural}`);

// ---- versiering uit de schuur: plek (m) en tekening; elke versiering maakt je elke ochtend iets gelukkiger ----
export const DECOR = {
  kabouter: { name: 'Tuinkabouter', price: 40, extra: ' Kijkt hij je nou aan?', at: [19.15, 31.2], size: [12, 16], draw: (p) => drawGnome(p) },
  molentje: { name: 'Windmolentje', price: 35, at: [11.75, 33.7] },
  bloembak: { name: 'Bloembak', price: 60, at: [14.75, 27.65] },
  vogelbad: { name: 'Vogelbad', price: 80, at: [14.75, 34.3] },
  vlaggetjes: { name: 'Vlaggenlijn', price: 100, at: [15.0, 21.6], base: 23.2 },
  lampionnen: { name: 'Lampionnen', price: 140, at: [20.0, 25.6], base: 27.6 },
};
export const decorImg = (k) => (k === 'kabouter' ? makeSprite(...DECOR[k].size, DECOR[k].draw) : ding(k)); // zoals het in de tuin staat

export const weedSprite = () => makeSprite(11, 10, (p) => { for (const [x, y, c] of [[1, 3, '#7a9a28'], [9, 2, '#8cb030'], [4, 0, '#a8c840'], [6, 4, '#6a8a20']]) p.line(5, 9, x, y, c); p.rect(3, 0, 3, 2, '#f8d830'); p.px(4, 0, '#fff8a0'); p.rect(8, 2, 2, 2, '#f8d830'); });
