// Kwame Mensah: portret en poppetje. Een verzonnen man met een verzonnen gezicht.
// Lang ovaal gezicht, opgeschoren haar met korte twists, ronde bril, één opgetrokken wenkbrauw en een potlood achter zijn oor.
import { makeSprite, hash } from './pix.js';
import { tone } from './henkart.js';

export const FULL = 'Kwame Mensah', SHORT = 'Kwame'; // andere naam? Alleen hier aanpassen. SHORT is ook de naam bij het portret, dus een woord met een hoofdletter

const SKIN = ['#2c1410', '#48241a', '#683828', '#885038', '#a86c4c', '#c88c68'], HAIR = ['#0c080c', '#1c1418', '#30242a', '#4c3c40'], COAT = ['#0c2420', '#14382c', '#1e4e3c', '#2c684c', '#44845c'], CHECK = ['#101c34', '#1a2c4c', '#284064', '#3c587c'],
  KNIT = ['#340c18', '#541424', '#741e34', '#942c44', '#b0445c'], SHIRT = ['#98641c', '#c08828', '#e0ac3c', '#f4cc60', '#fce490'], WALL = ['#7c5434', '#94683c', '#ac8048', '#c49858', '#d8b070'], WOOD = ['#4c2c18', '#6c4424', '#8c6034', '#ac7c48'], GOLD = '#f0c050';

export const kwameFace = () => makeSprite(122, 143, (p) => {
  const fill = (x0, y0, x1, y1, ramp, inside, light) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (inside(x, y)) p.px(x, y, tone(ramp, light(x, y), x, y)); };
  const ball = (cx, cy, rx, ry, ramp, k = 0) => fill(Math.floor(cx - rx), Math.floor(cy - ry), Math.ceil(cx + rx), Math.ceil(cy + ry), ramp, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1, (x, y) => 0.62 + k - 0.38 * (x - cx) / rx - 0.3 * (y - cy) / ry - 0.18 * (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2));
  // zijn werkplaats: warme muur, een bouwtekening van de kerktoren en gereedschap aan de wand
  fill(0, 0, 121, 142, WALL, () => true, (x, y) => 0.95 - Math.hypot(x - 52, y - 50) / 125);
  for (const y of [30, 62, 94]) p.rect(0, y, 122, 1, WALL[0]);
  p.rect(3, 10, 27, 42, '#e8ecf0'); p.rect(4, 11, 25, 40, '#2c5c94'); for (let i = 15; i < 50; i += 6) p.rect(4, i, 25, 1, '#3c70a8'); for (let i = 8; i < 28; i += 6) p.rect(i, 11, 1, 40, '#3c70a8');
  const LINE = '#dcecf8'; p.line(16, 14, 9, 24, LINE); p.line(16, 14, 23, 24, LINE); p.rect(9, 24, 15, 1, LINE); p.rect(9, 24, 1, 22, LINE); p.rect(23, 24, 1, 22, LINE); p.rect(7, 46, 19, 1, LINE); p.rect(13, 28, 1, 5, LINE); p.rect(18, 28, 1, 5, LINE); p.rect(13, 27, 6, 1, LINE); p.rect(14, 39, 1, 7, LINE); p.rect(18, 39, 1, 7, LINE); p.rect(14, 38, 5, 1, LINE); p.rect(3, 10, 2, 2, '#d84838'); p.rect(28, 10, 2, 2, '#d84838');
  p.rect(92, 18, 28, 2, WOOD[1]); p.rect(92, 18, 28, 1, WOOD[3]); // rek met zaag en hamer
  p.poly([[97, 26], [106, 26], [102, 56], [99, 56]], '#b8c0cc'); p.line(98, 28, 100, 54, '#eef2f6'); for (let y = 29; y < 55; y += 3) p.px(106 - Math.round((y - 26) * 0.14), y, '#747c8c'); p.rect(96, 19, 11, 8, WOOD[2]); p.rect(99, 21, 5, 3, WALL[1]);
  p.rect(113, 22, 3, 30, WOOD[3]); p.rect(115, 22, 1, 30, WOOD[1]); p.rect(108, 20, 13, 6, '#6c7484'); p.rect(108, 20, 13, 1, '#b8c0cc');
  // schouders: groene geruite jas
  const half = (y) => 15 + Math.sqrt(Math.max(0, y - 107)) * 7.4;
  const coat = (x, y) => Math.abs(x - 60) <= half(y);
  const light = (x, y) => 0.72 - (x - 14) / 140 - (Math.abs(x - 60) > half(y) - 3 ? 0.2 : 0);
  fill(4, 107, 117, 142, COAT, coat, (x, y) => light(x, y) + ((x + y) % 3 === 0 ? 0.08 : 0));
  fill(4, 107, 117, 142, CHECK, (x, y) => coat(x, y) && ((x + 4) % 17 < 5 || (y - 107) % 15 > 9) && ((x + y) % 2 === 0 || ((x + 4) % 17 < 5 && (y - 107) % 15 > 9)), (x, y) => light(x, y) + 0.05);
  // geel overhemd, bordeauxrood vest
  fill(38, 108, 82, 142, KNIT, (x, y) => Math.abs(x - 60) < 21 - (y - 108) * 0.12, (x, y) => 0.75 - (x - 38) / 75 + (x % 3 === 0 ? -0.18 : 0) + (y % 4 === 0 ? 0.1 : 0));
  fill(42, 104, 78, 138, SHIRT, (x, y) => Math.abs(x - 60) < 17 - (y - 108) * 0.55, (x, y) => 0.8 - (x - 44) / 60);
  for (const s of [-1, 1]) for (let y = 109; y < 139; y++) { const d = 17 - (y - 108) * 0.55; p.rect(60 + s * d - (s < 0 ? 2 : 0), y, 2, 1, s < 0 ? KNIT[4] : KNIT[1]); }
  p.rect(60, 124, 1, 14, SHIRT[0]); p.rect(59, 126, 2, 2, SHIRT[4]); p.rect(59, 139, 3, 3, GOLD); p.px(60, 140, '#8c5c18');
  fill(48, 98, 72, 122, SKIN, (x, y) => Math.abs(x - 60) < 11 - Math.max(0, y - 111) * 1.05, (x, y) => 0.42 - (x - 60) / 55 - (y < 112 ? 0.2 : 0)); // hals
  p.poly([[47, 105], [60, 122], [51, 128], [42, 112]], SHIRT[3]); p.poly([[74, 105], [61, 122], [70, 128], [79, 112]], SHIRT[2]); p.line(42, 112, 51, 128, SHIRT[0]); p.line(79, 112, 70, 128, SHIRT[0]); p.line(47, 105, 60, 122, SHIRT[4]);
  // revers
  p.poly([[41, 108], [52, 142], [38, 142], [27, 124], [34, 121]], COAT[3]); p.poly([[80, 108], [69, 142], [83, 142], [94, 124], [87, 121]], COAT[2]); p.line(41, 108, 52, 142, COAT[0]); p.line(80, 108, 69, 142, COAT[0]); p.line(27, 124, 38, 142, COAT[0]); p.line(94, 124, 83, 142, COAT[0]); p.line(27, 124, 35, 121, COAT[0]); p.line(94, 124, 86, 121, COAT[0]); p.line(34, 118, 42, 140, COAT[4]);
  p.rect(92, 132, 14, 2, COAT[0]); p.rect(94, 126, 2, 6, GOLD); p.px(94, 125, '#4c2c18'); p.px(95, 125, '#4c2c18'); p.rect(98, 127, 2, 5, '#d8dce4'); // borstzak met potlood en liniaal
  // oren
  ball(35, 68, 5, 9, SKIN, -0.02); ball(85, 68, 5, 9, SKIN, -0.14); p.rect(34, 65, 2, 6, SKIN[1]); p.rect(85, 65, 2, 6, SKIN[0]);
  // lang, slank hoofd met hoge jukbeenderen
  const wide = (y) => (y < 44 ? 22.5 * Math.sqrt(Math.max(0, 1 - ((44 - y) / 26) ** 2)) : y < 76 ? 22.5 + Math.sin((y - 44) / 32 * Math.PI) * 1.6 : 22.5 * Math.sqrt(Math.max(0, 1 - ((y - 76) / 34) ** 2.1)));
  fill(34, 18, 86, 110, SKIN, (x, y) => Math.abs(x - 60) <= wide(y), (x, y) => { const u = (x - 60) / Math.max(1, wide(y)); return 0.74 - u * 0.24 - u * u * 0.22 - (y > 96 ? (y - 96) * 0.022 : 0) + (Math.hypot((x - 52) / 9, (y - 42) / 5) < 1 ? 0.14 : 0) + (Math.hypot((x - 45) / 6, (y - 77) / 4) < 1 ? 0.16 : 0) + (Math.hypot((x - 74) / 5, (y - 77) / 3) < 1 ? 0.12 : 0); });
  // opgeschoren zijkant en bovenop korte twists
  fill(34, 26, 86, 62, HAIR, (x, y) => { const d = Math.abs(x - 60); return d <= wide(y) + 1 && d > wide(y) - 4.5 + Math.max(0, y - 40) * 0.13; }, (x, y) => 0.55 + (y - 26) / 80 - (x > 60 ? 0.2 : 0));
  fill(36, 12, 84, 37, HAIR, (x, y) => Math.abs(x - 60) <= 23.5 * Math.sqrt(Math.max(0, 1 - ((37 - y) / 27) ** 2.6)) && y < 35 - Math.cos((x - 60) / 23 * 1.4) * 2, (x, y) => 0.4 - (y - 12) / 90);
  for (let r = 0; r < 5; r++) for (let i = 0; i < 9; i++) { const x = 41 + i * 5 + (r % 2) * 2 + Math.round((hash(i, r, 3) - 0.5) * 2), y = 11 + r * 5 + Math.round(((x - 60) / 22) ** 2 * (7 - r)); if (Math.abs(x - 60) > 22 || y > 33) continue; p.ellipse(x, y + 1, 2, 3, HAIR[0]); p.ellipse(x, y, 2, 2, HAIR[1]); p.rect(x - 1, y - 2, 2, 1, HAIR[3]); p.px(x - 1, y, HAIR[2]); p.px(x, y + 1, HAIR[2]); }
  // potlood achter het oor
  p.line(80, 57, 95, 48, '#8c5c18'); p.line(80, 56, 95, 47, '#f0c040'); p.line(80, 55, 95, 46, '#fce080'); p.rect(94, 45, 3, 3, '#e87878'); p.rect(78, 56, 2, 2, '#e8c8a0');
  // ogen achter een ronde bril
  for (const [x, s] of [[48, -1], [72, 1]]) {
    p.ellipse(x, 66, 7, 5, SKIN[s < 0 ? 3 : 2]); p.rect(x - 5, 64, 11, 5, '#f4ece0'); p.rect(x - 4, 63, 9, 1, '#f4ece0'); p.rect(x - 2, 63, 5, 6, '#48281a'); p.rect(x - 1, 64, 3, 4, '#140c10'); p.rect(x - 1, 64, 1, 1, '#ffffff'); p.px(x + 1, 67, '#7c5038');
    p.rect(x - 5, 62, 11, 1, SKIN[0]); p.px(x + s * 6, 63, SKIN[0]); p.px(x + s * 7, 62, SKIN[0]); p.rect(x - 4, 69, 9, 1, SKIN[1]); p.rect(x - 4, 60, 9, 1, SKIN[1]);
    for (let a = 0; a < 90; a++) { const q = a / 90 * Math.PI * 2, X = Math.round(x + Math.cos(q) * 10), Y = Math.round(66 + Math.sin(q) * 9); p.px(X, Y, Y < 63 ? '#b87c2c' : Y < 70 ? '#dca040' : '#f4c868'); }
    p.line(x - 7, 61, x - 4, 59, '#f8f0e0');
    const up = s > 0 ? 4 : 0; for (let i = 0; i < 15; i++) { const q = x - 7 + i, y = 54 - up - Math.round(Math.sin(i / 14 * Math.PI) * 2.4) + (s > 0 ? 0 : Math.round((14 - i) * 0.08)); p.rect(q, y, 1, i > 1 && i < 13 ? 3 : 2, HAIR[1]); p.px(q, y, HAIR[2]); } // zijn linkerwenkbrauw weet het nog niet zo zeker
  }
  p.rect(58, 64, 5, 1, '#d09838'); p.rect(57, 65, 1, 1, '#d09838'); p.rect(63, 65, 1, 1, '#d09838'); p.line(38, 64, 35, 63, '#d09838'); p.line(82, 64, 85, 63, '#6c3c1c');
  // neus
  fill(54, 66, 66, 84, SKIN, (x, y) => Math.abs(x - 60) < 2.5 + Math.max(0, y - 70) * 0.18, (x, y) => 0.95 - (x - 56) * 0.09); ball(60, 82, 5, 4, SKIN, 0.16); ball(54, 83, 3, 3, SKIN, 0); ball(66, 83, 3, 3, SKIN, -0.14); p.rect(55, 85, 3, 1, SKIN[0]); p.rect(63, 85, 3, 1, SKIN[0]); p.rect(58, 79, 2, 2, SKIN[5]);
  // scheve glimlach, een klein sikje
  for (let i = 0; i < 23; i++) { const x = 49 + i, u = (i - 10) / 12, y = 94 + Math.round(2.4 - u * u * 3 - i * 0.12); p.rect(x, y, 1, 1, '#381014'); if (i > 3 && i < 20) { p.rect(x, y - 2, 1, 2, '#8c4840'); p.rect(x, y + 1, 1, i > 5 && i < 17 ? 3 : 2, i < 12 ? '#b06458' : '#94504a'); } }
  p.rect(56, 97, 6, 1, '#d08878'); p.line(72, 88, 75, 92, SKIN[1]); p.line(47, 89, 46, 93, SKIN[2]); p.px(73, 91, SKIN[1]); p.rect(55, 101, 10, 1, SKIN[1]);
  fill(55, 103, 66, 108, HAIR, (x, y) => Math.abs(x - 60.5) < 5.5 - (y - 103) * 0.7, (x, y) => 0.6 - (y - 103) * 0.06 + (hash(x, y, 8) - 0.5) * 0.5);
}, { outline: false }).toDataURL();

// 20 x 33 poppetje: step = 0 staan, 1 en 2 zijn de pasjes; blink = knipperen
export const kwameMan = ({ back = false, step = 0, talk = false, blink = false } = {}) => makeSprite(20, 33, (p) => {
  const R = (x, y, w, h, c) => p.rect(x, y, w, h, c), l = step === 1 ? 2 : 0, r = step === 2 ? 2 : 0, K = SKIN[3], KL = SKIN[4], KD = SKIN[2], C = COAT[2], CL = COAT[3], CD = COAT[1], H = HAIR[1];
  R(5, 23, 4, 7 - l, '#3c3448'); R(9, 23, 4, 7 - r, '#2c2838'); R(4, 30 - l, 5, 2, '#8c5428'); R(9, 30 - r, 5, 2, '#6c3c1c'); // nette bruine schoenen
  R(3, 14, 12, 11, C); R(3, 14, 2, 11, CL); R(13, 15, 2, 10, CD); R(1, 15, 2, 7, CL); R(1, 22, 2, 2, K); R(15, 15, 2, 7, CD); R(15, 22, 2, 2, KD);
  for (const y of [17, 22]) { R(1, y, 2, 1, CHECK[2]); R(3, y, 12, 1, CHECK[1]); R(15, y, 2, 1, CHECK[0]); } R(4, 15, 1, 10, CHECK[1]); R(13, 15, 1, 10, CHECK[0]);
  if (!back) { R(6, 14, 6, 9, KNIT[3]); R(11, 14, 1, 9, KNIT[1]); R(7, 14, 4, 3, SHIRT[3]); R(8, 17, 2, 2, SHIRT[2]); p.px(8, 20, GOLD); p.px(8, 22, GOLD); }
  R(5, 4, 8, 10, K); R(5, 5, 2, 8, KL); R(12, 5, 1, 8, KD); R(4, 7, 1, 3, K); R(13, 7, 1, 3, KD); if (!back) R(7, 13, 4, 2, KD);
  R(4, 1, 10, 4, H); R(5, 0, 8, 1, H); R(4, 5, 1, 2, H); R(13, 5, 1, 2, H); for (const [x, y] of [[5, 1], [8, 0], [11, 1], [6, 3], [9, 2], [12, 3]]) p.px(x, y, HAIR[3]);
  if (back) { R(4, 4, 10, 6, H); for (const [x, y] of [[6, 5], [9, 4], [11, 6], [7, 8]]) p.px(x, y, HAIR[2]); }
  else {
    if (blink) { R(6, 8, 2, 1, SKIN[0]); R(10, 8, 2, 1, SKIN[0]); } else { R(6, 7, 2, 2, '#f8f0e4'); R(10, 7, 2, 2, '#f8f0e4'); p.px(7, 8, '#140c10'); p.px(10, 8, '#140c10'); p.px(7, 7, '#140c10'); p.px(10, 7, '#140c10'); }
    R(5, 5, 3, 1, H); R(10, 5, 3, 1, H); for (const x of [5, 8, 9, 12]) R(x, 7, 1, 2, '#c08838'); R(6, 9, 2, 1, '#c08838'); R(10, 9, 2, 1, '#c08838'); R(6, 6, 2, 1, '#c08838'); R(10, 6, 2, 1, '#c08838'); // ronde bril
    if (talk) { R(7, 11, 4, 2, '#501418'); R(7, 11, 4, 1, '#fff8f0'); } else { R(7, 11, 4, 1, '#f8ece0'); p.px(6, 10, KD); p.px(11, 10, KD); }
    p.line(13, 6, 16, 4, '#f0c040'); // potlood
    R(16, 21, 4, 3, '#e8ecf4'); R(16, 18, 3, 12, '#4078b8'); R(16, 18, 1, 12, '#78a8dc'); R(16, 18, 3, 1, '#e8ecf4'); R(16, 24, 3, 1, '#d84838'); // opgerolde bouwtekening
  }
});
