// Portret van de demonstrant voor de tekstvensters: zelf bedacht en getekend, geen bestaand gezicht.
// Regenboogmuts met golvend haar eronder in allerlei kleuren, ronde bril, sproeten, een geruite sjaal, buttons en een vlag.
import { makeSprite, hash } from './pix.js';

export const RAINBOW = ['#e02c30', '#f48420', '#fcd434', '#349c48', '#2c60d0', '#8438a4'];
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const tone = (ramp, v, x, y) => ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(v * (ramp.length - 1) + (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16)))];
const mul = (c, k) => { const n = parseInt(c.slice(1), 16); return `rgb(${[16, 8, 0].map((b) => Math.max(0, Math.min(255, Math.round(((n >> b) & 255) * k)))).join(',')})`; };
const SKIN = ['#8c4838', '#b8684c', '#dc9068', '#f0b088', '#fccca4', '#ffe0c0'], SHIRT = ['#5c1020', '#8c1828', '#bc2430', '#dc3c3c', '#f46458'], CLOTH = ['#8c8c98', '#b8b8c0', '#dcdce0', '#f4f4f0', '#ffffff'], WOOD = ['#5c3818', '#845424', '#ac7438', '#d09c58'], TEAL = ['#0c5c68', '#188c90', '#30bcb0', '#74e4cc'], PINK = ['#8c2060', '#cc3c84', '#f468a4', '#ffa4c8'], LILA = ['#4c2c84', '#7448b4', '#a070dc', '#cca4f4'];

export const activistFace = () => makeSprite(122, 143, (p) => {
  const fill = (x0, y0, x1, y1, ramp, inside, light) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (inside(x, y)) p.px(x, y, tone(ramp, light(x, y), x, y)); };
  const ball = (cx, cy, rx, ry, ramp, k = 0) => fill(Math.floor(cx - rx), Math.floor(cy - ry), Math.ceil(cx + rx), Math.ceil(cy + ry), ramp, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1, (x, y) => 0.62 + k - 0.38 * (x - cx) / rx - 0.3 * (y - cy) / ry - 0.18 * (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2));
  // lucht, wolk, velden en een windmolentje in de verte
  fill(0, 0, 121, 110, ['#70b0dc', '#8cc4e4', '#a8d8ec', '#c8e8f0', '#e4f4ec'], () => true, (x, y) => y / 110);
  for (const [x, y, r] of [[104, 58, 9], [114, 61, 7], [95, 62, 6]]) ball(x, y, r, r * 0.55, ['#c8e4ec', '#e8f4f4', '#ffffff'], 0.1);
  fill(0, 100, 121, 142, ['#3c7030', '#548c38', '#74a844', '#98c458'], () => true, (x, y) => 0.8 - (y - 100) / 80 + (hash(x >> 1, y, 4) - 0.5) * 0.2);
  p.rect(108, 80, 2, 24, '#f4f4f0'); p.line(109, 80, 109, 68, '#ffffff'); p.line(109, 80, 119, 86, '#ffffff'); p.line(109, 80, 99, 86, '#ffffff');
  // vlag aan een stok, wappert naar rechts
  fill(9, 2, 12, 142, WOOD, () => true, (x) => 1 - (x - 9) / 4); p.ellipse(10, 3, 3, 3, '#f8c840');
  for (let x = 13; x < 119; x++) { const w = Math.sin((x - 13) * 0.085) * 4 * Math.min(1, (x - 13) / 25), k = 0.96 + Math.cos((x - 13) * 0.085) * 0.16; for (let y = 0; y < 42; y++) p.px(x, Math.round(5 + y + w), mul(RAINBOW[Math.floor(y / 7)], k)); }
  // golvend haar tot op de schouders, in lokken van drie kleuren
  const lock = (x0, y0, y1, w, ramp, ph) => { for (let y = y0; y <= y1; y++) { const c = x0 + Math.sin(y * 0.17 + ph) * 2.2, h = w * Math.min(1, (y1 - y + 2) / 9); for (let x = Math.ceil(c - h); x <= c + h; x++) p.px(x, y, tone(ramp, 0.75 - (x - c + h) / (2 * h + 1) * 0.6 + ((y + x) % 7 === 0 ? 0.2 : 0), x, y)); } };
  lock(35, 64, 113, 5, PINK, 0); lock(41, 64, 118, 5, TEAL, 1.2); lock(30, 66, 106, 4, LILA, 2); lock(87, 64, 113, 5, TEAL, 2.6); lock(81, 64, 118, 5, LILA, 0.6); lock(92, 66, 106, 4, PINK, 3.4);
  // schouders en nek
  ball(61, 156, 52, 42, SHIRT, 0.08); fill(50, 100, 72, 122, SKIN, () => true, (x) => 0.35 - (x - 61) / 50);
  // hoofd: rond, met een kuiltje in de kin
    const wide = (y) => (y < 86 ? 23 : 23 * Math.sqrt(Math.max(0, 1 - ((y - 86) / 27) ** 2)));
  fill(36, 52, 86, 113, SKIN, (x, y) => Math.abs(x - 61) <= wide(y), (x, y) => { const u = (x - 61) / 24; return 0.84 - u * 0.2 - u * u * 0.24 - (y > 104 ? (y - 104) * 0.03 : 0); });
  ball(46, 91, 5, 4, ['#d87860', '#ec9478', '#f8ac8c'], 0.1); ball(76, 91, 5, 4, ['#d07058', '#e48c70', '#f0a484'], 0);
  for (const [x, y] of [[43, 88], [47, 87], [45, 92], [50, 90], [72, 88], [76, 87], [78, 91], [74, 92], [58, 86], [64, 87]]) p.px(x, y, '#b8684c'); // sproeten
  // ogen achter een grote ronde bril
  for (const [x, d] of [[50, 1], [72, -1]]) {
    p.ellipse(x, 79, 9, 8, '#2c4c7c'); p.ellipse(x, 79, 7, 6, '#f8d4b0'); p.ellipse(x, 79, 5, 4, '#ffffff'); p.rect(x - 5, 74, 11, 2, '#6c3428'); p.ellipse(x + d, 79, 2, 3, '#3c8c5c'); p.rect(x + d - 1, 78, 3, 3, '#14241c'); p.px(x + d - 1, 77, '#ffffff'); p.px(x + d, 77, '#ffffff'); p.line(x - 5, 84, x - 3, 85, '#ffffff');
  }
  p.rect(59, 77, 5, 2, '#2c4c7c');
  p.line(42, 69, 54, 67, '#7c3c70'); p.line(42, 68, 54, 66, '#a85498'); p.line(68, 66, 80, 68, '#a85498'); p.line(68, 67, 80, 69, '#7c3c70'); // wenkbrauwen omhoog
  fill(58, 80, 64, 91, SKIN, (x, y) => Math.abs(x - 61) < 1.5 + (y - 80) * 0.18, (x) => 1 - (x - 58) * 0.08); p.rect(58, 91, 7, 1, '#b8684c'); p.rect(64, 89, 2, 3, '#e8e8f0'); p.px(65, 90, '#fff8c0'); // neusringetje
  // een leus, maar wel met een lach
  fill(52, 96, 70, 105, ['#5c1424', '#7c2030', '#982c3c'], (x, y) => { const u = Math.abs(x - 61) / 9; return u <= 1 && y >= 97 - u * 1.5 && y <= 97 + 8 * Math.sqrt(1 - u * u); }, () => 0.4); p.rect(54, 97, 15, 2, '#ffffff'); p.ellipse(61, 103, 4, 1, '#e8646c'); p.line(51, 94, 52, 96, '#b8684c'); p.line(71, 94, 70, 96, '#b8684c');
  // muts in regenboogstrepen, met omslag en twee buttons
  fill(34, 38, 88, 70, ['#000000'], (x, y) => ((x - 61) / 27) ** 2 + ((y - 70) / 31) ** 2 <= 1 && y < 63, () => 0);
  for (let y = 39; y < 63; y++) for (let x = 34; x <= 88; x++) if (((x - 61) / 27) ** 2 + ((y - 70) / 31) ** 2 <= 1) { const b = y - ((x - 61) / 27) ** 2 * -5; p.px(x, y, mul(RAINBOW[Math.max(0, Math.min(5, Math.floor((b - 39) / 4.4)))], 1.08 - (x - 40) / 130 - (x % 3 === 0 ? 0.12 : 0))); }
  for (let x = 34; x <= 88; x++) { const y0 = Math.round(59 + ((x - 61) / 27) ** 2 * 5); for (let y = 0; y < 8; y++) p.px(x, y0 + y, mul('#8438a4', 1.2 - (x - 34) / 100 - (x % 3 === 0 ? 0.25 : 0) - (y === 7 ? 0.3 : 0) + (y === 0 ? 0.2 : 0))); }
  const button = (x, y, r, c) => { p.ellipse(x, y, r + 1, r + 1, '#2c2438'); p.ellipse(x, y, r, r, c); p.px(x - r + 2, y - r + 2, '#ffffff'); };
  button(77, 54, 4, '#74c850'); p.line(75, 56, 79, 52, '#2c6c34'); // blaadje
  // geruite sjaal, buttons en vuist om de stok
  const check = (x, y) => ((x + y) % 9 < 2 || (x - y + 300) % 9 < 2 ? -0.75 : 0), scarf = (x0, y0, x1, y1, ins) => fill(x0, y0, x1, y1, ['#34343c', ...CLOTH], ins, (x, y) => 0.85 + check(x, y) - (x - 34) / 260);
  scarf(36, 109, 86, 128, (x, y) => ((x - 61) / 25) ** 2 + ((y - 117) / 10) ** 2 <= 1); scarf(48, 122, 76, 142, (x, y) => Math.abs(x - 62) < 14 - (y - 122) * 0.45); for (let x = 40; x < 83; x++) p.px(x, Math.round(119 + 5 * Math.sqrt(1 - ((x - 61) / 22) ** 2)), '#74747e');
  button(35, 132, 6, '#fcd434'); p.rect(32, 130, 2, 2, '#2c2438'); p.rect(37, 130, 2, 2, '#2c2438'); p.rect(33, 135, 5, 1, '#2c2438'); p.px(32, 134, '#2c2438'); p.px(38, 134, '#2c2438'); // lachebekje
  button(90, 131, 7, '#ffffff'); RAINBOW.forEach((c, i) => p.rect(86 + (i === 0 || i === 5 ? 1 : 0), 127 + i + (i > 2 ? 1 : 0), i === 0 || i === 5 ? 6 : 8, 2, c));
  ball(12, 122, 9, 8, SKIN, 0.1); for (let i = 0; i < 3; i++) p.rect(6, 118 + i * 4, 10, 1, '#b8684c'); fill(4, 130, 22, 142, SHIRT, (x, y) => x > 3 + (y - 130) * 0.2, (x) => 0.8 - x / 60);
}, { outline: false }).toDataURL();

// ---------- het poppetje ----------
const SK = '#f0b48c', SKD = '#cc8464', RED = '#dc3438', REDD = '#98202c', REDL = '#ff6c60', JEANS = '#445074', JEANSD = '#30385c', SHOE = '#349c48', INK = '#2a2030', PNK = '#f468a4', TL = '#30bcb0', LIL = '#a070dc';
// 34 x 44, voeten op x = 9; van voren of van achteren; wave 0 of 1 = stand van de vlag; step = 0 staan, 1 en 2 zijn de pasjes
export const activistSprite = ({ back = false, step = 0, talk = false, blink = false, wave = 0 } = {}) => makeSprite(34, 44, (p, w, h, x) => {
  const F = (a, b, c, d, e) => p.rect(a, b, c, d, e); F(17, 1, 1, 34, '#a87440'); F(17, 0, 1, 1, '#f8c840');
  for (let i = 0; i < 15; i++) { const d = Math.round(Math.sin(i * 0.55 + wave * 2.2) * 1.3 * Math.min(1, i / 4)); RAINBOW.forEach((c, j) => F(18 + i, 2 + j * 2 + d, 1, 2, c)); }
  x.translate(0, 13); const R = F, l = step === 1 ? 2 : 0, r = step === 2 ? 2 : 0;
  R(4, 21, 4, 8 - l, JEANS); R(9, 21, 4, 8 - r, JEANSD); R(3, 29 - l, 5, 2, SHOE); R(9, 29 - r, 5, 2, '#247434');
  R(3, 12, 11, 10, RED); R(3, 12, 2, 9, REDL); R(12, 13, 2, 9, REDD); R(1, 13, 2, 4, RED); R(1, 17, 2, 4, SK); R(14, 13, 2, 3, REDD); R(15, 14, 3, 3, SKD); R(16, 13, 3, 3, SK);
  R(4, 4, 9, 8, SK); R(11, 5, 2, 7, SKD);
  if (back) { R(3, 6, 11, 5, PNK); R(6, 6, 3, 6, TL); R(10, 6, 3, 6, LIL); R(4, 12, 9, 2, '#f0f0ec'); }
  else {
    R(2, 6, 2, 4, PNK); R(2, 9, 2, 3, TL); R(13, 6, 2, 4, TL); R(13, 9, 2, 3, LIL);
    if (blink) { R(5, 7, 2, 1, SKD); R(10, 7, 2, 1, SKD); } else { R(5, 6, 3, 3, '#ffffff'); R(9, 6, 3, 3, '#ffffff'); R(6, 7, 1, 2, INK); R(10, 7, 1, 2, INK); } R(4, 5, 4, 1, '#2c4c7c'); R(9, 5, 4, 1, '#2c4c7c'); R(8, 7, 1, 1, '#2c4c7c');
    if (talk) R(7, 10, 3, 2, '#702830'); else R(7, 10, 3, 1, '#b05840');
    R(4, 12, 9, 2, '#f4f4f0'); R(6, 14, 5, 3, '#f4f4f0'); R(7, 17, 3, 1, '#d0d0d4'); for (let i = 0; i < 9; i += 2) R(4 + i, 12 + ((i >> 1) % 2), 1, 1, '#34343c'); R(7, 15, 1, 1, '#34343c'); R(9, 14, 1, 1, '#34343c'); R(4, 18, 2, 2, '#fcd434'); R(11, 18, 2, 2, '#74c850');
  }
  R(5, 0, 7, 1, RAINBOW[0]); R(4, 1, 9, 1, RAINBOW[1]); R(4, 2, 9, 1, RAINBOW[2]); R(3, 3, 11, 1, RAINBOW[3]); R(3, 4, 11, 1, RAINBOW[4]); if (back) R(3, 5, 11, 1, RAINBOW[5]);
});
// het bordje dat Frans in zijn tuin krijgt als hij meedoet
export const beeSign = () => makeSprite(17, 21, (p) => { p.rect(8, 11, 2, 10, '#a87440'); p.rect(0, 0, 17, 12, '#f8f0d8'); p.rect(0, 11, 17, 1, '#c8b890'); p.rect(5, 4, 7, 5, '#fcc830'); p.rect(7, 4, 1, 5, INK); p.rect(10, 4, 1, 5, INK); p.rect(6, 1, 3, 3, '#a8d8f0'); p.rect(9, 2, 3, 2, '#d0ecf8'); p.rect(4, 5, 1, 2, INK); });
