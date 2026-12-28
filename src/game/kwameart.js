// Kwame Mensah: naam en poppetje. Zijn portret is het plaatje src/images/kwame.webp (een verzonnen man, aangeleverd door de maker van het spel).
import { makeSprite } from './pix.js';

export const FULL = 'Kwame Mensah', SHORT = 'Kwame'; // andere naam? Alleen hier aanpassen. SHORT is ook de naam bij het portret, dus een woord met een hoofdletter

const SKIN = ['#2c1410', '#48241a', '#683828', '#885038', '#a86c4c', '#c88c68'], HAIR = ['#0c080c', '#1c1418', '#30242a', '#4c3c40'], COAT = ['#0c2420', '#14382c', '#1e4e3c', '#2c684c', '#44845c'], CHECK = ['#101c34', '#1a2c4c', '#284064', '#3c587c'],
  KNIT = ['#340c18', '#541424', '#741e34', '#942c44', '#b0445c'], SHIRT = ['#98641c', '#c08828', '#e0ac3c', '#f4cc60', '#fce490'], GOLD = '#f0c050';

// 20 x 33 poppetje: step = 0 staan, 1 en 2 zijn de pasjes; blink = knipperen
export const kwameMan = ({ back = false, step = 0, talk = false, blink = false } = {}) => makeSprite(20, 33, (p) => {
  const R = (x, y, w, h, c) => p.rect(x, y, w, h, c), l = step === 1 ? 2 : 0, r = step === 2 ? 2 : 0, K = SKIN[3], KL = SKIN[4], KD = SKIN[2], C = COAT[2], CL = COAT[3], CD = COAT[1], H = HAIR[1];
  R(5, 23, 4, 7 - l, '#3c3448'); R(9, 23, 4, 7 - r, '#2c2838'); R(4, 30 - l, 5, 2, '#8c5428'); R(9, 30 - r, 5, 2, '#6c3c1c'); // nette bruine schoenen
  R(3, 14, 12, 11, C); R(3, 14, 2, 11, CL); R(13, 15, 2, 10, CD); R(1, 15, 2, 7, CL); R(1, 22, 2, 2, K); R(15, 15, 2, 7, CD); R(15, 22, 2, 2, KD);
  for (const y of [17, 22]) { R(1, y, 2, 1, CHECK[2]); R(3, y, 12, 1, CHECK[1]); R(15, y, 2, 1, CHECK[0]); } R(4, 15, 1, 10, CHECK[1]); R(13, 15, 1, 10, CHECK[0]);
  if (!back) { R(6, 14, 6, 9, KNIT[3]); R(11, 14, 1, 9, KNIT[1]); R(7, 14, 4, 3, SHIRT[3]); R(8, 17, 2, 2, SHIRT[2]); p.px(8, 20, GOLD); p.px(8, 22, GOLD); }
  R(5, 4, 8, 10, K); R(5, 5, 2, 8, KL); R(12, 5, 1, 8, KD); R(4, 7, 1, 3, K); R(13, 7, 1, 3, KD); if (!back) R(7, 13, 4, 2, KD);
  R(4, 2, 10, 2, H); R(5, 1, 8, 1, H); R(4, 4, 1, 2, H); R(13, 4, 1, 2, H); for (const [x, y] of [[6, 1], [9, 2], [11, 1]]) p.px(x, y, HAIR[2]);
  if (back) { R(4, 4, 10, 6, H); for (const [x, y] of [[6, 5], [9, 4], [11, 6], [7, 8]]) p.px(x, y, HAIR[2]); }
  else {
    if (blink) { R(6, 8, 2, 1, SKIN[0]); R(10, 8, 2, 1, SKIN[0]); } else { R(6, 7, 2, 2, '#f8f0e4'); R(10, 7, 2, 2, '#f8f0e4'); p.px(7, 8, '#140c10'); p.px(10, 8, '#140c10'); p.px(7, 7, '#140c10'); p.px(10, 7, '#140c10'); }
    R(6, 5, 2, 1, H); R(10, 5, 2, 1, H); for (const x of [5, 8, 9, 12]) R(x, 7, 1, 2, '#c08838'); R(6, 9, 2, 1, '#c08838'); R(10, 9, 2, 1, '#c08838'); R(6, 6, 2, 1, '#c08838'); R(10, 6, 2, 1, '#c08838'); // ronde bril
    R(5, 12, 8, 2, H); R(5, 10, 1, 2, H); R(12, 10, 1, 2, H); R(7, 10, 4, 1, H); R(6, 14, 6, 1, H); // kort baardje
    if (talk) { R(7, 11, 4, 2, '#501418'); R(7, 11, 4, 1, '#fff8f0'); } else { R(7, 11, 4, 1, '#f8ece0'); }
    R(16, 21, 4, 3, '#e8ecf4'); R(16, 18, 3, 12, '#4078b8'); R(16, 18, 1, 12, '#78a8dc'); R(16, 18, 3, 1, '#e8ecf4'); R(16, 24, 3, 1, '#d84838'); // opgerolde bouwtekening
  }
});
