// Reserveportret van boer Henk: alleen in beeld als src/images/henk.webp ontbreekt. Andere portretten gebruiken tone().
// Smal en lang hoofd, grote rode neus, borstelige wenkbrauwen en een walrussnor.
import { makeSprite, hash } from './pix.js';

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
// kleur uit een reeks van donker naar licht, met een rasterpatroon tussen twee tinten
export const tone = (ramp, v, x, y) => ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(v * (ramp.length - 1) + (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16)))];
const SKIN = ['#7c3c30', '#a85c44', '#cc8060', '#e4a07c', '#f4bc98', '#fcd4b4'], NOSE = ['#8c3430', '#b8504a', '#d8705f', '#ec9480', '#fcc0a8'], STRAW = ['#6c4c20', '#98702c', '#c49c48', '#e0c070', '#f4e0a0'],
  SHIRT = ['#2c0c20', '#481430', '#682040', '#883050', '#a04464'], DENIM = ['#243c64', '#38588c', '#5078b0', '#6c98cc', '#94bce4'], HAIR = ['#5c5854', '#84807c', '#aca8a0', '#d0ccc4', '#f0ece4'], STEEL = ['#4c5468', '#747c90', '#a0a8b8', '#ccd4e0', '#f0f4f8'], WOOD = ['#5c3818', '#845424', '#ac7438', '#d09c58'];

export const henkFace = () => makeSprite(122, 143, (p) => {
  // een vlak vullen: inside bepaalt de vorm, light de helderheid (0 tot 1)
  const fill = (x0, y0, x1, y1, ramp, inside, light) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (inside(x, y)) p.px(x, y, tone(ramp, light(x, y), x, y)); };
  // bol vlak met licht van linksboven
  const ball = (cx, cy, rx, ry, ramp, k = 0, clip = () => true) => fill(Math.floor(cx - rx), Math.floor(cy - ry), Math.ceil(cx + rx), Math.ceil(cy + ry), ramp, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 && clip(x, y), (x, y) => 0.62 + k - 0.38 * (x - cx) / rx - 0.3 * (y - cy) / ry - 0.18 * (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2));
  // lucht, velden en een schuur in de verte
  fill(0, 0, 121, 100, ['#78b4d8', '#90c8e0', '#acdae8', '#c8e8ec', '#e0f0e8'], () => true, (x, y) => y / 100);
  for (const [cx, cy, r] of [[14, 24, 9], [24, 27, 7], [6, 29, 6], [100, 88, 11], [116, 86, 13]]) ball(cx, cy, r, r * 0.55, cy < 50 ? ['#c8e4ec', '#e8f4f4', '#ffffff'] : ['#386c48', '#4c8854', '#68a45c'], 0.1);
  fill(0, 92, 121, 142, ['#3c7030', '#548c38', '#74a844', '#98c458'], () => true, (x, y) => 0.75 - (y - 92) / 90 + 0.12 * Math.sin(y * 0.8) + (hash(x >> 1, y, 4) - 0.5) * 0.2);
  p.poly([[3, 84], [10, 75], [22, 75], [29, 84]], '#686470'); p.rect(4, 84, 25, 14, '#a83c30'); p.rect(4, 84, 25, 1, '#d06850'); p.rect(12, 88, 9, 10, '#e8d8c0'); p.rect(13, 89, 7, 9, '#a83c30'); p.line(13, 89, 19, 97, '#e8d8c0'); p.line(19, 89, 13, 97, '#e8d8c0');
  // schop
  fill(106, 48, 110, 142, WOOD, () => true, (x) => 1 - (x - 106) / 5);
  fill(96, 10, 120, 50, STEEL, (x, y) => Math.abs(x - 108) <= (y < 26 ? 11 * Math.sqrt(Math.max(0, 1 - ((26 - y) / 16) ** 2)) : 11) && (y < 46 || Math.abs(x - 108) < 5), (x, y) => 0.85 - (x - 97) / 30 - (Math.abs(x - 108) < 2 ? 0.25 : 0)); p.rect(97, 45, 9, 1, '#4c5468'); p.rect(111, 45, 9, 1, '#4c5468');
  // schouders, kraag en tuinbroek
  ball(60, 152, 51, 44, SHIRT, 0.05); fill(44, 98, 76, 120, SKIN, (x, y) => Math.abs(x - 60) < 12 + (y - 98) * 0.12, (x, y) => 0.28 - (x - 60) / 50 - (y < 113 ? 0.2 : 0));
  p.poly([[45, 107], [60, 122], [52, 128], [38, 114]], '#883050'); p.poly([[76, 107], [61, 122], [69, 128], [83, 114]], '#682040'); p.line(38, 114, 52, 128, '#2c0c20'); p.line(83, 114, 69, 128, '#2c0c20');
  for (const s of [-1, 1]) fill(20, 110, 100, 142, DENIM, (x, y) => Math.abs((x - 60) * s - 33 + (y - 110) * 0.22) < 4.5 && ((x - 60) / 52) ** 2 + ((y - 152) / 45) ** 2 <= 1, (x, y) => 0.65 - s * 0.12 + (((x - 60) * s - 33 + (y - 110) * 0.22) < -3 ? 0.2 : 0));
  fill(32, 132, 88, 142, DENIM, () => true, (x, y) => 0.72 - (x - 32) / 110 + (y < 134 ? 0.25 : 0) - (y === 136 ? 0.3 : 0)); for (const x of [34, 82]) { p.rect(x, 130, 5, 5, '#c89838'); p.rect(x + 1, 131, 2, 2, '#fff0a0'); }
  // oren en hoofd: smal, met een lange kin
  ball(35, 72, 6, 10, SKIN, -0.02); ball(85, 72, 6, 10, SKIN, -0.12); p.rect(34, 69, 2, 6, '#a85c44'); p.rect(84, 69, 2, 6, '#7c3c30');
  const wide = (y) => (y < 78 ? 24 : 24 - ((y - 78) / 31) ** 1.7 * 13);
  fill(34, 40, 86, 109, SKIN, (x, y) => Math.abs(x - 60) <= wide(y) && y < 109 - ((x - 60) / 11) ** 2, (x, y) => { const u = (x - 60) / wide(y); return 0.78 - u * 0.24 - u * u * 0.26 - (y < 58 ? (58 - y) * 0.035 : 0) - (y > 100 ? (y - 100) * 0.02 : 0); });
  for (const [x, y, l, c] of [[50, 53, 20, '#cc8060'], [52, 56, 16, '#cc8060'], [38, 74, 1, '#cc8060']]) p.rect(x, y, l, 1, c); // rimpels
  ball(44, 80, 5, 5, NOSE, 0.12); ball(76, 80, 5, 5, NOSE, -0.08); // rode wangen
  for (let i = 0; i < 60; i++) { const x = 45 + Math.floor(hash(i, 1, 9) * 31), y = 97 + Math.floor(hash(i, 2, 9) * 10); if (Math.abs(x - 60) < wide(y) - 2) p.px(x, y, i % 3 ? '#b08c78' : '#d8c8b8'); } // stoppels
  fill(35, 58, 40, 78, HAIR, (x, y) => x < 40 - (y - 58) * 0.18, () => 0.6); fill(80, 58, 85, 78, HAIR, (x, y) => x > 80 + (y - 58) * 0.18, () => 0.3); // bakkebaarden
  // samengeknepen ogen met wallen
  for (const [x, d] of [[49, 1], [71, -1]]) {
    p.ellipse(x, 68, 7, 4, '#cc8060'); p.rect(x - 5, 66, 11, 4, '#f8f4ec'); p.rect(x - 5, 66, 11, 1, '#5c2c24'); p.rect(x - 1 + d, 66, 4, 4, '#54708c'); p.rect(x + d, 66, 2, 3, '#181420'); p.px(x + d, 67, '#ffffff'); p.rect(x - 5, 70, 11, 1, '#a85c44'); p.rect(x - 4, 73, 9, 1, '#a85c44'); p.rect(x - 2, 74, 6, 1, '#cc8060');
  }
  // boze borstelwenkbrauwen, naar het midden toe lager
  for (const s of [-1, 1]) for (let i = 0; i < 17; i++) { const x = 60 + s * (4 + i), y = 63 - Math.round(i * 0.32); for (let j = -3; j < 2 + (hash(i, s, 5) > 0.5 ? 1 : 0); j++) p.px(x, y + j, tone(HAIR, 0.75 - (j + 3) * 0.13 - s * 0.08 + (hash(i, j, 6) - 0.5) * 0.35, x, y + j)); }
  // neus en walrussnor
  fill(56, 62, 65, 78, SKIN, (x, y) => Math.abs(x - 60) < 2.5 + (y - 62) * 0.12, (x) => 0.95 - (x - 57) * 0.09); ball(60, 79, 8, 7, NOSE, 0.12); p.rect(55, 84, 3, 1, '#7c3c30'); p.rect(63, 84, 3, 1, '#7c3c30'); p.rect(56, 75, 3, 2, '#ffe0d0');
  p.rect(52, 95, 17, 2, '#5c2028'); p.rect(53, 97, 15, 1, '#c87868');
  fill(38, 83, 82, 100, HAIR, (x, y) => { const u = Math.abs(x - 60) / 20; return u <= 1 && y >= 84 + u * u * 7 && y <= 95 + u * 5 - (u > 0.85 ? (u - 0.85) * 20 : 0); }, (x, y) => 0.85 - (y - 84) * 0.035 - (x > 60 ? 0.14 : 0) + (hash(x >> 1, 3, 7) - 0.5) * 0.4 - (Math.abs(x - 60) < 1 ? 0.3 : 0));
  // strohoed: bol, band en een brede rand die schaduw geeft
  fill(38, 10, 82, 44, STRAW, (x, y) => Math.abs(x - 60) <= 18 + (y - 10) * 0.1 && y >= 10 + ((x - 60) / 19) ** 2 * 5, (x, y) => 0.8 - (x - 40) / 70 + ((x + (y >> 1)) % 4 === 0 ? -0.18 : 0) + (y % 3 === 0 ? -0.1 : 0) - (Math.hypot((x - 62) / 9, (y - 12) / 4) < 1 ? 0.35 : 0));
  fill(38, 32, 82, 41, ['#141830', '#20284c', '#343f6c'], (x) => Math.abs(x - 60) <= 21, (x, y) => 0.7 - (x - 40) / 60 + (y === 33 ? 0.2 : 0)); 
  fill(10, 34, 110, 54, STRAW, (x, y) => { const u = (x - 60) / 45, m = 45 - u * u * 6; return Math.abs(u) <= 1 && Math.abs(y - m) <= 6.5 * Math.sqrt(1 - u * u) + 0.5 && !(y < 41 && Math.abs(x - 60) <= 21); }, (x, y) => 0.85 - (x - 15) / 160 - (y > 47 - ((x - 60) / 45) ** 2 * 6 ? 0.45 : 0) + ((x + y * 2) % 5 === 0 ? -0.15 : 0));
}, { outline: false }).toDataURL();
