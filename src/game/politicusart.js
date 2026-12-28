// Raadslid van de Partij voor VERANDERING: naam, poppetje en verkiezingsbord. Zijn portret is src/images/raadslid.webp.
// Kaal, ronde bril, rossig sikje met snor, grijs pak en een stippeltjesdas, net als op zijn portret.
import { makeSprite } from './pix.js';

// Andere naam? Alleen hier aanpassen. SHORT is ook de naam bij het portret, dus een woord met een hoofdletter.
export const FULL = 'Douwe Dommelstra', SHORT = 'Dommelstra', TITLE = `Raadslid ${SHORT}`, PARTY = 'Partij voor VERANDERING';

const SK = '#f0b098', SKL = '#fcd0bc', SKD = '#c88070', RED = '#a8683c', REDL = '#cc8c58', REDD = '#74401f', BRIL = '#d0d4d8', SUIT = '#5c6068', SUITL = '#7c828c', SUITD = '#3c4048', SHIRT = '#f0f4fc', TIE = '#30488c', DARK = '#201820';

// 20 x 33 poppetje: step = 0 staan, 1 en 2 zijn de pasjes; dicht = ogen toe, zak = knikkebollen
export const politician = ({ back = false, step = 0, talk = false, dicht = false, zak = 0 } = {}) => makeSprite(20, 33, (p) => {
  const R = (x, y, w, h, c) => p.rect(x, y, w, h, c), l = step === 1 ? 2 : 0, r = step === 2 ? 2 : 0, y = zak;
  R(4, 23, 5, 7 - l, SUIT); R(9, 23, 5, 7 - r, SUITD); R(3, 30 - l, 6, 2, '#201c28'); R(9, 30 - r, 6, 2, '#201c28');
  R(2, 14, 14, 10, SUIT); R(2, 14, 2, 9, SUITL); R(14, 15, 2, 9, SUITD); R(1, 15, 2, 7, SUITL); R(1, 22, 2, 2, SK); R(15, 15, 2, 7, SUITD); R(15, 22, 2, 2, SKD); // fors, met brede schouders
  if (!back) { R(6, 14, 6, 6, SHIRT); R(8, 14, 2, 8, TIE); p.px(8, 16, '#ffffff'); p.px(9, 18, '#ffffff'); p.px(8, 20, '#ffffff'); R(6, 18, 1, 3, SUITD); R(11, 18, 1, 3, SUITD); }
  R(5, 1 + y, 8, 13, SK); R(4, 2 + y, 10, 11, SK); R(12, 4 + y, 2, 9, SKD); R(3, 6 + y, 1, 3, SK); R(14, 6 + y, 1, 3, SKD); R(6, 2 + y, 4, 2, SKL); // glimmende kale kop
  if (back) { R(5, 11 + y, 8, 1, SKD); R(5, 9 + y, 7, 1, SKD); }
  else {
    R(5, 5 + y, 3, 1, RED); R(10, 5 + y, 3, 1, RED); R(5, 6 + y, 3, 3, BRIL); R(10, 6 + y, 3, 3, BRIL); R(8, 7 + y, 2, 1, BRIL); R(3, 7 + y, 2, 1, BRIL); R(13, 7 + y, 1, 1, BRIL);
    for (const x of [6, 11]) if (dicht) { R(x, 6 + y, 1, 2, SKL); R(x, 8 + y, 1, 1, SKD); } else R(x, 7 + y, 1, 2, DARK);
    R(8, 8 + y, 2, 1, '#e08c7c'); R(6, 9 + y, 6, 1, RED); R(6, 9 + y, 2, 1, REDL); R(5, 10 + y, 2, 3, RED); R(11, 10 + y, 2, 3, REDD); R(6, 12 + y, 6, 2, RED); R(7, 12 + y, 2, 1, REDL); if (talk) R(7, 10 + y, 4, 2, '#702830'); else { R(7, 10 + y, 4, 1, dicht ? '#94544c' : '#ffffff'); R(7, 11 + y, 4, 1, SK); } // sikje
    R(15, 22, 5, 6, '#7c4c28'); R(15, 22, 5, 1, '#b07840'); R(16, 20, 3, 2, '#4c2c18'); p.px(17, 24, '#f0c840'); // aktetas
  }
});

const LETTER = { P: [7, 5, 7, 4, 4], V: [5, 5, 5, 5, 2] }; // 3 x 5 pixels
// verkiezingsbord naast de oprit, al jaren hetzelfde
export const sign = () => makeSprite(23, 30, (p) => {
  p.rect(3, 18, 2, 12, '#8c6440'); p.rect(18, 18, 2, 12, '#6c4828'); p.rect(0, 0, 23, 20, '#e8ecf4'); p.rect(0, 0, 23, 9, '#2c549c'); p.rect(0, 19, 23, 1, '#98a0b4');
  [...'PVV'].forEach((q, n) => LETTER[q].forEach((row, y) => { for (let x = 0; x < 3; x++) if (row & (4 >> x)) p.px(6 + n * 4 + x, 2 + y, '#ffffff'); }));
  p.rect(4, 11, 7, 7, SK); p.rect(5, 10, 5, 1, SK); p.rect(3, 13, 1, 2, SKD); p.rect(11, 13, 1, 2, SKD); p.rect(5, 13, 2, 2, DARK); p.rect(8, 13, 2, 2, DARK); p.rect(5, 15, 5, 3, RED); p.rect(6, 16, 3, 1, '#ffffff'); p.rect(14, 12, 7, 1, '#8890a4'); p.rect(14, 14, 5, 1, '#8890a4'); p.rect(14, 16, 6, 1, '#8890a4');
  p.rect(1, 17, 3, 2, '#78a048'); p.px(20, 1, '#78a048'); p.px(21, 2, '#78a048'); // mos
});
