// Raadslid van de Partij voor VERANDERING: portret, poppetje en verkiezingsbord. Een verzonnen man met een verzonnen gezicht.
// Lang en hangend hoofd, zware oogleden, flaporen en drie zorgvuldig gekamde haren. Blauw pak met stippeltjesdas.
import { makeSprite, hash } from './pix.js';
import { tone } from './henkart.js';

// Andere naam? Alleen hier aanpassen. SHORT is ook de naam bij het portret, dus een woord met een hoofdletter.
export const FULL = 'Douwe Dommelstra', SHORT = 'Dommelstra', TITLE = `Raadslid ${SHORT}`, PARTY = 'Partij voor VERANDERING';

const SKIN = ['#6c4038', '#966052', '#bc8470', '#d8a68c', '#eac4a8', '#f6dcc4'], SUIT = ['#0c1838', '#142858', '#1e3c7c', '#2c549c', '#4470b8'], SHIRT = ['#8c9cbc', '#b4c0d8', '#d4dcec', '#f0f4fc'], TIE = ['#102058', '#1c3888', '#2c54b4', '#4c78d0'], HAIR = ['#20181c', '#3c2c2c', '#5c443c', '#7c6050'],
  SKY = ['#8cacc4', '#a4c0d0', '#bcd0d8', '#d0dcdc', '#e0e4dc'], BRICK = ['#6c3428', '#8c4834', '#a86044', '#c07c5c'], LEAF = ['#30583c', '#447048', '#5c8850'];

export const politicianFace = () => makeSprite(122, 143, (p) => {
  const fill = (x0, y0, x1, y1, ramp, inside, light) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (inside(x, y)) p.px(x, y, tone(ramp, light(x, y), x, y)); };
  const ball = (cx, cy, rx, ry, ramp, k = 0, clip = () => true) => fill(Math.floor(cx - rx), Math.floor(cy - ry), Math.ceil(cx + rx), Math.ceil(cy + ry), ramp, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 && clip(x, y), (x, y) => 0.62 + k - 0.38 * (x - cx) / rx - 0.3 * (y - cy) / ry - 0.18 * (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2));
  // grijze lucht, de dorpskerk en een rij bomen
  fill(0, 0, 121, 142, SKY, () => true, (x, y) => y / 120);
  fill(4, 40, 24, 112, BRICK, () => true, (x, y) => 0.8 - (x - 4) / 30 - (y % 4 === 0 ? 0.25 : 0) - ((x + (y >> 2) % 2 * 3) % 6 === 0 ? 0.12 : 0));
  p.poly([[14, 6], [27, 40], [1, 40]], '#48506c'); p.poly([[14, 6], [14, 40], [1, 40]], '#68728c'); p.rect(14, 0, 1, 7, '#c89838'); p.rect(12, 2, 5, 1, '#c89838');
  p.ellipse(14, 52, 6, 6, '#3c2820'); p.ellipse(14, 52, 5, 5, '#f4ecd4'); p.line(14, 52, 14, 48, '#201820'); p.line(14, 52, 17, 53, '#201820'); p.rect(11, 68, 6, 12, '#2c2838'); p.ellipse(14, 68, 3, 3, '#2c2838');
  for (const [x, y, r] of [[98, 100, 13], [116, 94, 15], [32, 108, 10], [2, 112, 12]]) ball(x, y, r, r * 0.8, LEAF, 0.05);
  fill(0, 108, 121, 142, ['#4c7444', '#60884c', '#789c58'], () => true, (x, y) => 0.7 - (y - 108) / 60 + (hash(x >> 1, y, 4) - 0.5) * 0.25);
  // smalle, afhangende schouders in een blauw pak
  const half = (y) => 12 + Math.sqrt(Math.max(0, y - 106)) * 7.6;
  fill(6, 106, 114, 142, SUIT, (x, y) => Math.abs(x - 60) <= half(y), (x, y) => 0.72 - (x - 20) / 130 - (x % 6 === 0 ? 0.12 : 0) - (Math.abs(x - 60) > half(y) - 3 ? 0.18 : 0));
  p.line(26, 128, 30, 142, SUIT[0]); p.line(94, 128, 90, 142, SUIT[0]);
  fill(47, 100, 73, 118, SKIN, () => true, (x, y) => 0.42 - (x - 60) / 60 - (y < 112 ? 0.15 : 0)); // dunne nek in een te wijde boord
  fill(44, 110, 76, 142, SHIRT, (x, y) => Math.abs(x - 60) < 17 - (y - 110) * 0.42 && y > 112 + Math.max(0, 9 - Math.abs(x - 60)) * 0.7, (x, y) => 0.85 - (x - 44) / 50);
  p.poly([[43, 107], [59, 120], [51, 127], [41, 113]], SHIRT[3]); p.poly([[77, 107], [61, 120], [69, 127], [79, 113]], SHIRT[2]); p.line(41, 113, 51, 127, SHIRT[0]); p.line(79, 113, 69, 127, SHIRT[0]);
  fill(50, 118, 70, 142, TIE, (x, y) => Math.abs(x - 60 - (y > 126 ? (y - 126) * 0.12 : 0)) < (y < 126 ? 5.5 - (y - 118) * 0.25 : 3.5 + (y - 126) * 0.2), (x) => 0.75 - (x - 54) / 18); // das, een beetje scheef
  for (let y = 120; y < 143; y += 4) for (let x = 54 + (y >> 2) % 2 * 2; x < 68; x += 4) if (Math.abs(x - 60 - (y > 126 ? (y - 126) * 0.12 : 0)) < 3.2 + Math.max(0, y - 126) * 0.15) p.px(x, y, '#f0f4fc');
  p.line(51, 126, 53, 127, TIE[0]); p.poly([[40, 111], [52, 142], [36, 142], [31, 122]], SUIT[2]); p.poly([[80, 111], [70, 142], [84, 142], [89, 122]], SUIT[1]); p.line(40, 111, 52, 142, SUIT[4]); p.line(80, 111, 70, 142, SUIT[0]); p.line(31, 122, 37, 125, SUIT[0]); p.line(89, 122, 83, 125, SUIT[0]);
  p.ellipse(83, 131, 4, 4, '#a87820'); p.ellipse(83, 131, 3, 3, '#f0c840'); p.rect(81, 131, 5, 1, '#7c5410'); // button met een streep: geen mening
  // grote flaporen
  for (const s of [-1, 1]) { ball(60 + s * 27, 66, 8, 12, SKIN, s < 0 ? 0.08 : -0.1); ball(60 + s * 28, 66, 4, 8, SKIN, -0.32); }
  // lang peervormig hoofd met hangwangen
  const wide = (y) => (y < 40 ? 21 * Math.sqrt(Math.max(0, 1 - ((40 - y) / 23) ** 2)) : y < 90 ? 21 + (y - 40) * 0.07 : 24.5 * Math.sqrt(Math.max(0, 1 - ((y - 90) / 22) ** 2.4)));
  fill(32, 17, 88, 112, SKIN, (x, y) => Math.abs(x - 60) <= wide(y), (x, y) => { const u = (x - 60) / Math.max(1, wide(y)); return 0.82 - u * 0.24 - u * u * 0.24 - (y > 98 ? (y - 98) * 0.022 : 0) + (y < 36 && Math.hypot((x - 52) / 9, (y - 28) / 5) < 1 ? 0.2 : 0); });
  for (const [x, y, l] of [[47, 41, 25], [49, 45, 21], [51, 37, 17]]) { p.rect(x, y, l, 1, SKIN[2]); p.rect(x + 1, y + 1, l - 2, 1, SKIN[5]); } // denkrimpels
  // haar opzij, en drie slierten over de kale kop
  for (const s of [-1, 1]) fill(32, 36, 88, 62, HAIR, (x, y) => { const d = (x - 60) * s; return d <= wide(y) + 2 && d > wide(y) - 5 + (y - 36) * 0.12; }, (x, y) => 0.6 - s * 0.18 + (hash(x, y >> 2, 5) - 0.5) * 0.5);
  for (let i = 0; i < 4; i++) for (let x = 40; x < 80 - i * 2; x++) { const u = (x - 60) / 20, y = Math.round(18 + i * 4 + u * u * (13 - i * 2) + (x - 60) * 0.05); p.px(x, y, HAIR[2]); p.px(x, y + 1, HAIR[i % 2 ? 1 : 0]); }
  p.line(80, 26, 85, 21, HAIR[1]); p.line(79, 28, 87, 25, HAIR[1]); // eentje doet niet mee
  // slaperige ogen: zware oogleden, wallen en hoge, vermoeide wenkbrauwen
  for (const [x, s] of [[48, -1], [72, 1]]) {
    p.ellipse(x, 62, 8, 6, SKIN[3]); p.rect(x - 5, 62, 11, 4, '#f0ece0'); p.rect(x - 2, 62, 5, 4, '#6c5438'); p.rect(x - 1, 62, 3, 3, '#181218'); p.px(x + 1, 63, '#ffffff');
    p.ellipse(x, 59, 7, 4, SKIN[s < 0 ? 4 : 3]); p.rect(x - 6, 62, 13, 1, SKIN[0]); p.px(x + s * 7, 63, SKIN[0]); p.rect(x - 5, 56, 11, 1, SKIN[2]);
    p.rect(x - 5, 66, 11, 1, SKIN[1]); p.line(x - 6, 69, x - 2, 72, SKIN[2]); p.rect(x - 2, 72, 5, 1, SKIN[1]); p.line(x + 3, 72, x + 6, 69, SKIN[2]); p.rect(x - 2, 70, 5, 1, SKIN[5]);
    for (let i = 0; i < 14; i++) { const q = x - 7 + i, y = 51 + Math.round((s < 0 ? 13 - i : i) * 0.35); p.rect(q, y, 1, 2, HAIR[1 + (i % 3 === 0 ? 1 : 0)]); }
  }
  // lange, smalle neus en een recht mondje zonder snor
  fill(54, 58, 67, 82, SKIN, (x, y) => Math.abs(x - 60) < 2.5 + Math.max(0, y - 68) * 0.2, (x) => 1 - (x - 57) * 0.1); ball(60, 81, 6, 5, SKIN, 0.16); p.rect(56, 85, 2, 1, SKIN[0]); p.rect(63, 85, 2, 1, SKIN[0]); p.line(65, 66, 66, 80, SKIN[2]);
  p.line(51, 82, 47, 92, SKIN[2]); p.line(69, 82, 73, 92, SKIN[1]); p.rect(52, 93, 17, 1, '#7c3c38'); p.px(51, 94, '#7c3c38'); p.px(69, 94, '#7c3c38'); p.rect(54, 94, 13, 2, '#c08074'); p.rect(56, 98, 9, 1, SKIN[2]);
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) p.px(60 + s * (19 - Math.round(Math.abs(i - 4) * 0.4)), 90 + i, SKIN[s < 0 ? 2 : 1]); // hangwangen
  p.rect(57, 105, 7, 1, SKIN[2]);
}, { outline: false }).toDataURL();

// 20 x 33 poppetje: step = 0 staan, 1 en 2 zijn de pasjes; dicht = ogen toe, zak = knikkebollen
export const politician = ({ back = false, step = 0, talk = false, dicht = false, zak = 0 } = {}) => makeSprite(20, 33, (p) => {
  const R = (x, y, w, h, c) => p.rect(x, y, w, h, c), l = step === 1 ? 2 : 0, r = step === 2 ? 2 : 0, y = zak, S = SUIT[3], M = SUIT[2], D = SUIT[1], K = SKIN[4], KD = SKIN[2], H = HAIR[1];
  R(5, 23, 4, 7 - l, M); R(9, 23, 4, 7 - r, D); R(4, 30 - l, 5, 2, '#201c28'); R(9, 30 - r, 5, 2, '#201c28');
  R(3, 14, 12, 10, M); R(3, 14, 2, 9, S); R(13, 15, 2, 9, D); R(2, 15, 2, 7, S); R(2, 22, 2, 2, K); R(14, 15, 2, 7, D); R(14, 22, 2, 2, KD);
  if (!back) { R(7, 14, 4, 6, SHIRT[3]); R(8, 14, 2, 7, TIE[2]); p.px(8, 16, '#ffffff'); p.px(9, 18, '#ffffff'); p.px(8, 20, '#ffffff'); p.px(12, 17, '#f0c840'); }
  R(5, 3 + y, 8, 11, K); R(12, 5 + y, 2, 8, KD); R(4, 9 + y, 10, 4, K); R(12, 9 + y, 2, 4, KD); R(2, 6 + y, 2, 4, K); R(14, 6 + y, 2, 4, KD); R(6, 2 + y, 6, 1, K);
  R(4, 4 + y, 1, 4, H); R(13, 4 + y, 1, 4, H); R(6, 2 + y, 7, 1, H); R(5, 4 + y, 6, 1, back ? H : HAIR[2]); p.px(14, 2 + y, H);
  if (back) R(4, 6 + y, 10, 4, H);
  else { R(6, 6 + y, 2, 1, HAIR[2]); R(10, 6 + y, 2, 1, HAIR[2]); if (dicht) { R(6, 8 + y, 2, 1, SKIN[0]); R(10, 8 + y, 2, 1, SKIN[0]); } else { R(6, 7 + y, 2, 1, KD); R(10, 7 + y, 2, 1, KD); R(6, 8 + y, 2, 1, '#201820'); R(10, 8 + y, 2, 1, '#201820'); } R(8, 8 + y, 2, 2, SKIN[3]); if (talk) R(7, 11 + y, 4, 2, '#702830'); else R(7, 11 + y, 4, 1, '#94544c'); }
  if (!back) { R(15, 22, 5, 6, '#7c4c28'); R(15, 22, 5, 1, '#b07840'); R(16, 20, 3, 2, '#4c2c18'); p.px(17, 24, '#f0c840'); } // aktetas
});

const LETTER = { P: [7, 5, 7, 4, 4], V: [5, 5, 5, 5, 2] }; // 3 x 5 pixels
// verkiezingsbord naast de oprit, al jaren hetzelfde
export const sign = () => makeSprite(23, 30, (p) => {
  p.rect(3, 18, 2, 12, '#8c6440'); p.rect(18, 18, 2, 12, '#6c4828'); p.rect(0, 0, 23, 20, '#e8ecf4'); p.rect(0, 0, 23, 9, '#2c549c'); p.rect(0, 19, 23, 1, '#98a0b4');
  [...'PVV'].forEach((q, n) => LETTER[q].forEach((row, y) => { for (let x = 0; x < 3; x++) if (row & (4 >> x)) p.px(6 + n * 4 + x, 2 + y, '#ffffff'); }));
  p.rect(4, 11, 7, 7, SKIN[4]); p.rect(3, 13, 1, 2, SKIN[3]); p.rect(11, 13, 1, 2, SKIN[3]); p.rect(4, 11, 7, 1, HAIR[1]); p.rect(5, 14, 2, 1, HAIR[0]); p.rect(8, 14, 2, 1, HAIR[0]); p.rect(6, 16, 3, 1, '#94544c'); p.rect(14, 12, 7, 1, '#8890a4'); p.rect(14, 14, 5, 1, '#8890a4'); p.rect(14, 16, 6, 1, '#8890a4');
  p.rect(1, 17, 3, 2, '#78a048'); p.px(20, 1, '#78a048'); p.px(21, 2, '#78a048'); // mos
});
