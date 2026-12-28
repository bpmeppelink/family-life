// Alles wat in je rugzak past: oogst, eieren, peren en gerechten. Prijs = wat de verkoopkist ervoor geeft.
import { makeSprite } from './pix.js';
import { CROPS, CROP_KEYS } from './farm.js';
import { drawIcon } from './icons.js';


const other = {
  ei: { desc: 'Vers uit het kippenhok, nog een beetje warm.', name: 'Ei', plural: 'eieren', price: 4 },
  peer: { desc: 'Rijp en zoet, van je eigen perenboom.', name: 'Peer', plural: 'peren', price: 3 },
  wiet: { desc: 'Van eigen bodem. Manny is er dol op.', name: 'Wiet', plural: 'zakjes wiet', price: 15 },
  vlees: { desc: 'Van je eigen erf. Daar moet je even van slikken.', name: 'Kip', plural: 'stukken kip', price: 20 },
};
// high = met wiet erin, en hoe sterk (high.js)
// gerechten: need = ingrediënten, energy/happy = wat je ervan krijgt als je het opeet, level = vanaf welk niveau je het recept kent
export const RECIPES = {
  gebakkenei: { desc: 'Krokant randje, zachte dooier.', name: 'Gebakken ei', plural: 'gebakken eieren', price: 7, need: { ei: 1 }, energy: 25, happy: 3, level: 1 },
  salade: { desc: 'Knapperig, fris en van eigen grond.', name: 'Salade', plural: 'salades', price: 19, need: { sla: 1, tomaat: 1 }, energy: 25, happy: 6, level: 1 },
  wortelsoep: { desc: 'Zoet, warm en lekker dik.', name: 'Wortelsoep', plural: 'kommen wortelsoep', price: 19, need: { wortel: 2 }, energy: 35, happy: 5, level: 1 },
  tomatensoep: { desc: 'Met een wolkje room.', name: 'Tomatensoep', plural: 'kommen tomatensoep', price: 21, need: { tomaat: 2 }, energy: 40, happy: 6, level: 2 },
  omelet: { desc: 'Goudgeel en luchtig.', name: 'Omelet', plural: 'omeletten', price: 22, need: { ei: 2, tomaat: 1 }, energy: 50, happy: 6, level: 2 },
  wietomelet: { desc: 'Een omelet waar je heel lang naar kunt kijken.', name: 'Wietomelet', plural: 'wietomeletten', price: 30, need: { ei: 2, wiet: 1 }, energy: 30, happy: 14, level: 2, high: 1 },
  wietsoep: { desc: 'Warm, groen en verdacht rustgevend.', name: 'Wietsoep', plural: 'kommen wietsoep', price: 42, need: { tomaat: 2, wiet: 1 }, energy: 30, happy: 16, level: 2, high: 2 },
  perentaart: { desc: 'Ruikt naar een luie zondagmiddag.', name: 'Perentaart', plural: 'perentaarten', price: 20, need: { peer: 3, ei: 1 }, energy: 40, happy: 10, level: 3 },
  stoofpot: { desc: 'Heeft uren staan pruttelen in de rode pan.', name: 'Stoofpot', plural: 'stoofpotten', price: 36, need: { vlees: 1, wortel: 1 }, energy: 70, happy: 6, level: 3 },
  aardbeientaart: { desc: 'Daar komt de hele straat op af.', name: 'Aardbeientaart', plural: 'aardbeientaarten', price: 36, need: { aardbei: 3, ei: 1 }, energy: 50, happy: 15, level: 4 },
  spacecake: { desc: 'Eén stukje is genoeg. Echt, Frans. Eén stukje.', name: 'Spacecake', plural: 'stukken spacecake', price: 46, need: { ei: 1, aardbei: 2, wiet: 1 }, energy: 25, happy: 22, level: 3, high: 3 },
  pompoensoep: { desc: 'Dik, romig en oranje.', name: 'Pompoensoep', plural: 'kommen pompoensoep', price: 42, need: { pompoen: 1, wortel: 1 }, energy: 80, happy: 10, level: 5 },
  // een gerecht bij elk seizoen
  lentesalade: { desc: 'Fris en een beetje pittig.', name: 'Lentesalade', plural: 'lentesalades', price: 20, need: { radijs: 2, sla: 1 }, energy: 30, happy: 7, level: 1 },
  maiskolf: { desc: 'De boter loopt langs je kin.', name: 'Geroosterde mais', plural: 'geroosterde maiskolven', price: 27, need: { mais: 1 }, energy: 40, happy: 8, level: 2 },
  bietensalade: { desc: 'Pas op voor je overhemd!', name: 'Bietensalade', plural: 'bietensalades', price: 26, need: { biet: 1, ei: 1 }, energy: 45, happy: 7, level: 2 },
  stamppot: { desc: 'Met een kuiltje jus, zoals het hoort.', name: 'Stamppot', plural: 'stamppotten', price: 28, need: { boerenkool: 1, wortel: 1 }, energy: 75, happy: 9, level: 2 },
  pizza: { desc: 'Krokante bodem, eigen tomaten, eitje erop.', name: 'Pizza', plural: 'pizza\'s', price: 32, need: { tomaat: 2, ei: 1 }, energy: 90, happy: 20, level: 0, oven: true }, // alleen in de pizzaoven
};
// eten van De Lachende Draak (wong.js): cost = wat Frans betaalt. Prijs 0: het gaat niet in de verkoopkist en de buren vragen er niet om
export const TAKEOUT = {
  loempia: { nr: 12, cost: 30, desc: 'Krokant, goed gevuld en zo lang als je onderarm.', name: 'Loempia', plural: 'loempia\'s', price: 0, energy: 35, happy: 4 },
  nasi: { nr: 24, cost: 50, desc: 'Met ham, ei en satésaus. Anita neemt altijd deze.', name: 'Nasi speciaal', plural: 'porties nasi speciaal', price: 0, energy: 60, happy: 7 },
  foeyonghai: { nr: 31, cost: 60, desc: 'Een omelet die zwemt in de tomatensaus.', name: 'Foe yong hai', plural: 'porties foe yong hai', price: 0, energy: 70, happy: 9 },
  babipangang: { nr: 39, cost: 75, desc: 'De beroemde nummer 39. Vooral de saus.', name: 'Babi pangang', plural: 'porties babi pangang', price: 0, energy: 85, happy: 12 },
  rijsttafel: { nr: 80, cost: 150, desc: 'Voor twee personen. Of voor één Frans.', name: 'Rijsttafel', plural: 'rijsttafels', price: 0, energy: 100, happy: 25 },
};
const cropPlural = { wortel: 'wortels', sla: 'kroppen sla', tomaat: 'tomaten', aardbei: 'aardbeien', pompoen: 'pompoenen', radijs: 'radijzen', mais: 'maiskolven', biet: 'bieten', boerenkool: 'stronken boerenkool', spruitjes: 'zakjes spruitjes' };

const cropDesc = { wortel: 'Zoet, stevig en vers uit de grond.', sla: 'Een volle krop met knapperige blaadjes.', tomaat: 'Door de zon gerijpt. Er groeien steeds nieuwe aan de plant.', aardbei: 'Een zomerkoninkje. Er groeien steeds nieuwe aan de plant.', pompoen: 'Een joekel! Je moet er lang op wachten, maar hij levert veel op.', radijs: 'Klein, roze en verrassend scherp.', mais: 'Een kolf vol zomerzon.', biet: 'Je vingers blijven er drie dagen roze van.', boerenkool: 'Wordt pas echt lekker als het koud is. Er groeien steeds nieuwe bladeren aan.', spruitjes: 'Regina is er dol op. Frans doet alsof.' };
export const ITEMS = { ...Object.fromEntries(CROP_KEYS.map((k) => [k, { ...CROPS[k], plural: cropPlural[k], desc: cropDesc[k] }])), ...other, ...RECIPES, ...TAKEOUT };
// de verkoopkist: de eerste drie van elke soort voor de volle prijs, daarna de helft
export const FULL = 3;
export const crateValue = (k, n) => Math.round(ITEMS[k].price * (Math.min(n, FULL) + Math.max(0, n - FULL) / 2));
export const itemIcon = (k) => drawIcon(k);
// aantal in gewone taal: een kom wortelsoep, drie tomaten
const ONE = { wiet: 'zakje wiet', sla: 'krop sla', mais: 'maiskolf', boerenkool: 'stronk boerenkool', spruitjes: 'zakje spruitjes', maiskolf: 'geroosterde maiskolf', vlees: 'stuk kip', wortelsoep: 'kom wortelsoep', tomatensoep: 'kom tomatensoep', pompoensoep: 'kom pompoensoep', wietsoep: 'kom wietsoep', spacecake: 'stuk spacecake' };
export const amount = (n, k) => (n === 1 ? `een ${ONE[k] || ITEMS[k].name.toLowerCase()}` : `${['', '', 'twee', 'drie', 'vier', 'vijf', 'zes'][n] || n} ${ITEMS[k].plural}`);

// ---- versiering uit de schuur: plek (m) en tekening; elke versiering maakt je elke ochtend iets gelukkiger ----
export const DECOR = {
  kabouter: { name: 'Tuinkabouter', price: 40, extra: ' Kijkt hij je nou aan?', at: [19.15, 31.2], size: [9, 16], draw: (p) => { p.poly([[4, 0], [8, 6], [0, 6]], '#d83028'); p.rect(3, 2, 1, 4, '#ff7060'); p.rect(1, 6, 7, 3, '#f4c09a'); p.px(2, 7, '#1c1626'); p.px(6, 7, '#1c1626'); p.rect(1, 8, 7, 4, '#ffffff'); p.rect(2, 12, 5, 2, '#ffffff'); p.rect(0, 10, 1, 4, '#3a68b8'); p.rect(8, 10, 1, 4, '#3a68b8'); p.rect(1, 12, 1, 3, '#3a68b8'); p.rect(7, 12, 1, 3, '#3a68b8'); p.rect(2, 14, 5, 1, '#3a68b8'); p.rect(1, 15, 3, 1, '#4a3426'); p.rect(5, 15, 3, 1, '#4a3426'); } },
  molentje: { name: 'Windmolentje', price: 35, at: [11.75, 33.7], size: [13, 24], draw: (p) => { p.rect(6, 6, 1, 18, '#b89060'); p.poly([[6, 6], [6, 0], [10, 2]], '#e84858'); p.poly([[6, 6], [12, 6], [10, 10]], '#f8c830'); p.poly([[6, 6], [6, 12], [2, 10]], '#48a8e8'); p.poly([[6, 6], [0, 6], [2, 2]], '#58c048'); p.rect(5, 5, 3, 3, '#ffffff'); } },
  bloembak: { name: 'Bloembak', price: 60, at: [18.0, 28.2], size: [22, 15], draw: (p) => { for (let i = 0; i < 7; i++) { p.ellipse(2 + i * 3, 6 - (i % 2) * 2, 2, 2, i % 2 ? '#3a9038' : '#2c7430'); p.rect(1 + i * 3, 2 + (i % 3), 2, 2, ['#f85878', '#f8d040', '#ffffff', '#b070e0'][i % 4]); } p.rect(0, 8, 22, 7, '#b0703c'); p.rect(0, 8, 22, 1, '#e0a468'); p.rect(0, 11, 22, 1, '#8a5228'); } },
  vogelbad: { name: 'Vogelbad', price: 80, at: [14.75, 34.3], size: [18, 18], draw: (p) => { p.ellipse(9, 3, 8, 3, '#c8c8c0'); p.ellipse(9, 3, 6, 2, '#58b0e0'); p.rect(6, 2, 4, 1, '#c8f0ff'); p.rect(7, 6, 4, 8, '#b0b0a8'); p.rect(7, 6, 1, 8, '#e0e0d8'); p.rect(4, 14, 10, 3, '#a0a098'); p.rect(12, 0, 3, 2, '#c85838'); p.px(15, 0, '#f0b040'); } },
  vlaggetjes: { name: 'Vlaggenlijn', price: 100, at: [15.0, 21.6], base: 23.2, size: [84, 14], draw: (p) => { const c = ['#e84858', '#f8d040', '#48a8e8', '#ffffff', '#58c048']; for (let i = 0; i < 12; i++) { const y = Math.round(Math.sin(((i + 0.5) / 12) * Math.PI) * 5); p.rect(i * 7, y, 7, 1, '#f4f0e4'); p.poly([[i * 7 + 1, y + 1], [i * 7 + 6, y + 1], [i * 7 + 3.5, y + 7]], c[i % 5]); } } },
  lampionnen: { name: 'Lampionnen', price: 140, at: [20.0, 25.6], base: 27.6, size: [44, 26], draw: (p) => { [[4, 6, '#f85868'], [18, 12, '#f8c840'], [32, 4, '#68c8f0']].forEach(([x, y, c]) => { p.rect(x + 4, 0, 1, y, '#3a2a20'); p.ellipse(x + 4, y + 5, 4, 5, c); p.rect(x + 2, y + 2, 2, 6, '#ffffff'); p.rect(x + 2, y, 5, 1, '#3a2a20'); p.rect(x + 2, y + 10, 5, 1, '#3a2a20'); }); } },
};
export const decorImg = (k) => makeSprite(...DECOR[k].size, DECOR[k].draw);

export const boardSprite = () => makeSprite(24, 30, (p) => {
  p.rect(2, 4, 3, 26, '#8a5a30'); p.rect(19, 4, 3, 26, '#8a5a30'); p.rect(2, 4, 1, 26, '#b88050');
  p.poly([[-1, 5], [12, -1], [25, 5]], '#b8402c'); p.rect(0, 5, 24, 1, '#7a2418');
  p.rect(1, 6, 22, 15, '#a8743e'); p.rect(2, 7, 20, 13, '#d8a868');
  p.rect(4, 8, 6, 7, '#fff8e0'); p.rect(5, 10, 4, 1, '#a0a0b0'); p.rect(5, 12, 3, 1, '#a0a0b0'); p.px(6, 8, '#e83848');
  p.rect(12, 9, 7, 5, '#fff080'); p.rect(13, 11, 5, 1, '#b09840'); p.px(15, 9, '#3a68d8'); p.rect(11, 15, 6, 4, '#c0e8ff'); p.rect(12, 17, 4, 1, '#7098b0'); p.px(13, 15, '#e83848');
});
export const weedSprite = () => makeSprite(11, 10, (p) => { for (const [x, y, c] of [[1, 3, '#7a9a28'], [9, 2, '#8cb030'], [4, 0, '#a8c840'], [6, 4, '#6a8a20']]) p.line(5, 9, x, y, c); p.rect(3, 0, 3, 2, '#f8d830'); p.px(4, 0, '#fff8a0'); p.rect(8, 2, 2, 2, '#f8d830'); });
