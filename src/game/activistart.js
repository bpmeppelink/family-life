// Het poppetje van de demonstrant, passend bij het portret in src/images/activist.webp:
// regenboogmuts, gekleurd haar, cape, geruite sjaal, rood shirt en een vlag in de lucht.
import { makeSprite } from './pix.js';

export const RAINBOW = ['#e02c30', '#f48420', '#fcd434', '#349c48', '#2c60d0', '#8438a4'];
// ---------- het poppetje ----------
const SK = '#f0b48c', SKD = '#cc8464', RED = '#dc3438', REDD = '#98202c', REDL = '#ff6c60', JEANS = '#445074', JEANSD = '#30385c', SHOE = '#349c48', INK = '#2a2030', PNK = '#f468a4', TL = '#30bcb0', LIL = '#a070dc';
// 34 x 44, voeten op x = 9; van voren of van achteren; wave 0 of 1 = stand van de vlag; step = 0 staan, 1 en 2 zijn de pasjes
export const activistSprite = ({ back = false, step = 0, talk = false, blink = false, wave = 0 } = {}) => makeSprite(34, 44, (p, w, h, x) => {
  const F = (a, b, c, d, e) => p.rect(a, b, c, d, e); F(17, 1, 1, 21, '#a87440'); F(17, 0, 1, 1, '#f8c840');
  for (let i = 0; i < 15; i++) { const d = Math.round(Math.sin(i * 0.55 + wave * 2.2) * 1.3 * Math.min(1, i / 4)); RAINBOW.forEach((c, j) => F(18 + i, 2 + j * 2 + d, 1, 2, c)); }
  x.translate(0, 13); const R = F, l = step === 1 ? 2 : 0, r = step === 2 ? 2 : 0;
  R(4, 21, 4, 8 - l, JEANS); R(9, 21, 4, 8 - r, JEANSD); R(3, 29 - l, 5, 2, SHOE); R(9, 29 - r, 5, 2, '#247434');
  ['#e02c30', '#f48420', '#fcd434', '#349c48', '#2c60d0'].forEach((c, i) => { R(1 - (i > 2 ? 1 : 0) + (wave && i > 3 ? 1 : 0), 13 + i * 3, 3, 3, c); R(13, 13 + i * 3, 3, 3, c); }); // cape
  R(3, 12, 11, 10, RED); R(3, 12, 2, 9, REDL); R(12, 13, 2, 9, REDD); R(1, 13, 2, 4, RED); R(1, 17, 2, 4, SK); R(14, 11, 3, 4, RED); R(16, 6, 2, 6, SK); R(17, 8, 1, 4, SKD); R(16, 5, 3, 1, RAINBOW[2]); R(16, 6, 3, 1, RAINBOW[4]); R(16, 2, 3, 3, SK); // arm omhoog met de vlag
  R(4, 4, 9, 8, SK); R(11, 5, 2, 7, SKD);
  if (back) { R(3, 6, 11, 5, PNK); R(6, 6, 3, 6, TL); R(10, 6, 3, 6, LIL); RAINBOW.forEach((c, i) => R(3 - (i > 3 ? 1 : 0), 12 + i * 2, 11 + (i > 3 ? 2 : 0), 2, c)); }
  else {
    R(1, 6, 2, 1, '#e8b850'); R(14, 6, 1, 1, '#e8b850'); R(2, 6, 2, 4, PNK); R(2, 9, 2, 3, TL); R(13, 6, 2, 4, TL); R(13, 9, 2, 3, LIL);
    if (blink) { R(5, 7, 2, 1, SKD); R(10, 7, 2, 1, SKD); } else { R(5, 7, 2, 2, INK); R(10, 7, 2, 2, INK); R(5, 7, 1, 1, '#ffffff'); R(10, 7, 1, 1, '#ffffff'); } R(5, 6, 2, 1, '#8c5c34'); R(10, 6, 2, 1, '#8c5c34'); R(7, 7, 1, 1, '#8c5c34'); R(9, 7, 1, 1, '#8c5c34'); // boze wenkbrauwen
    if (talk) R(7, 10, 3, 2, '#702830'); else { R(7, 10, 3, 1, '#ffffff'); R(7, 11, 3, 1, '#702830'); }
    R(4, 12, 9, 2, '#f4f4f0'); R(6, 14, 5, 3, '#f4f4f0'); R(7, 17, 3, 1, '#d0d0d4'); for (let i = 0; i < 9; i += 2) R(4 + i, 12 + ((i >> 1) % 2), 1, 1, '#34343c'); R(7, 15, 1, 1, '#34343c'); R(9, 14, 1, 1, '#34343c'); R(6, 12, 2, 1, RAINBOW[2]); R(8, 12, 2, 1, RAINBOW[4]); R(4, 18, 2, 2, '#f468a4'); R(11, 18, 2, 2, '#74c850'); // knoop van de cape en buttons
  }
  R(5, 0, 7, 1, RAINBOW[0]); R(4, 1, 9, 1, RAINBOW[1]); R(4, 2, 9, 1, RAINBOW[2]); R(3, 3, 11, 1, RAINBOW[3]); R(3, 4, 11, 1, RAINBOW[4]); if (back) R(3, 5, 11, 1, RAINBOW[5]);
});
// het bordje dat Frans in zijn tuin krijgt als hij meedoet
export const beeSign = () => makeSprite(17, 21, (p) => { p.rect(8, 11, 2, 10, '#a87440'); p.rect(0, 0, 17, 12, '#f8f0d8'); p.rect(0, 11, 17, 1, '#c8b890'); p.rect(5, 4, 7, 5, '#fcc830'); p.rect(7, 4, 1, 5, INK); p.rect(10, 4, 1, 5, INK); p.rect(6, 1, 3, 3, '#a8d8f0'); p.rect(9, 2, 3, 2, '#d0ecf8'); p.rect(4, 5, 1, 2, INK); });
