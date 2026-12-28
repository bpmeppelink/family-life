// Pictogrammen van 16 x 16 voor rugzak, winkel en kookboek (eigen tekenwerk, licht van linksboven).
import { makeSprite, hash } from './pix.js';
import { weedIcon } from './weed.js';

// bolle vorm met vier tinten: [schaduw, midden, licht, glans]
export function orb(p, cx, cy, rx, ry, ramp) {
  for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
    const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry, d = nx * nx + ny * ny; if (d > 1) continue;
    const l = -(nx * 0.55 + ny * 0.8) - d * 0.35 + 0.1;
    p.px(x, y, ramp[l > 0.52 ? 3 : l > 0.12 ? 2 : l > -0.45 ? 1 : 0]);
  }
}
const GREEN = ['#1f5a28', '#348a34', '#5cb840', '#a0e060'], ORANGE = ['#a8400c', '#e07018', '#f89830', '#ffd070'], RED = ['#7c1420', '#c82430', '#f04838', '#ff9880'], CREAM = ['#b09070', '#dcc09a', '#f6e4c4', '#ffffff'], CRUST = ['#7a4018', '#b06a28', '#dc9848', '#f8cc80'], WHITE = ['#9aa0b4', '#c8ccd8', '#eceef2', '#ffffff'], WOOD = ['#5a3218', '#8a5228', '#b87c40', '#e0ac68'];
const steam = (p, x) => { for (const [dx, y] of [[0, 3], [1, 2], [1, 1], [0, 0]]) p.px(x + dx, y, '#ffffff'); };
const bowl = (soup, bits) => (p) => {
  steam(p, 5); steam(p, 10);
  p.ellipse(8, 12, 6, 3, '#38589c'); p.rect(2, 8, 13, 4, '#4c78c8'); p.rect(2, 8, 4, 4, '#80a8ec'); p.rect(3, 12, 3, 1, '#80a8ec'); p.rect(5, 15, 7, 1, '#28407c'); for (let x = 3; x < 14; x += 3) p.px(x, 10, '#f0f4ff');
  p.ellipse(8, 7, 7, 2, '#e8ecf8'); p.ellipse(8, 7, 6, 1, soup[1]); p.rect(4, 7, 5, 1, soup[2]); p.px(5, 7, soup[3]); p.px(10, 7, bits); p.px(7, 8, bits); p.px(12, 7, bits);
};
const pie = (ramp, spot) => (p) => {
  p.ellipse(8, 11, 7, 4, CRUST[0]); p.ellipse(8, 10, 7, 4, CRUST[1]); p.ellipse(8, 8, 7, 4, CRUST[2]); p.ellipse(8, 8, 5, 3, ramp[1]);
  for (let x = 2; x < 15; x += 2) p.px(x, 11 - Math.abs(8 - x) / 4, CRUST[3]);
  for (const [x, y] of [[4, 6], [8, 5], [11, 7], [6, 9], [9, 8]]) { p.rect(x, y, 2, 2, ramp[2]); p.px(x, y, spot); }
  p.rect(3, 14, 11, 1, '#c8ccd8');
};

// klein wietblaadje, voor op gerechten
const leaf = (p, x, y) => { for (const [a, b] of [[0, -3], [0, -2], [0, -1], [-1, -1], [1, -1], [-2, -2], [2, -2], [-2, 0], [2, 0], [-1, 0], [1, 0], [0, 0]]) p.px(x + a, y + b, '#1f7a30'); for (const [a, b] of [[0, -3], [-2, -2], [2, -2], [0, -1]]) p.px(x + a, y + b, '#8ce858'); p.px(x, y + 1, '#1f5a28'); };
const DRAW = {
  wortel: (p) => { for (let i = 0; i < 12; i++) { const w = Math.max(1, Math.round((12 - i) * 0.5)); const x = 10 - i * 0.75, y = 4 + i; p.rect(x - w / 2, y, w, 1, ORANGE[1]); p.rect(x - w / 2, y, Math.ceil(w / 3), 1, ORANGE[2]); if (w > 3) p.px(x + w / 2 - 1, y, ORANGE[0]); } p.px(8, 5, ORANGE[3]); p.px(7, 7, ORANGE[3]); p.rect(9, 9, 2, 1, ORANGE[0]); p.rect(6, 11, 2, 1, ORANGE[0]); for (const [x, y] of [[8, 0], [11, 0], [14, 1], [15, 4]]) p.line(11, 5, x, y, GREEN[1]); p.line(11, 4, 11, 0, GREEN[3]); p.line(11, 4, 14, 2, GREEN[2]); },
  sla: (p) => { orb(p, 8, 9, 7.5, 6.5, GREEN); for (const [x, y] of [[2, 4], [5, 2], [9, 2], [13, 4]]) orb(p, x, y + 1, 2.6, 2.4, GREEN); orb(p, 8, 8, 4.5, 4, ['#5cb840', '#8cd850', '#c4f484', '#f0ffc8']); p.line(8, 12, 8, 6, '#f0ffc8'); p.line(8, 9, 5, 7, '#f0ffc8'); p.line(8, 9, 11, 7, '#c4f484'); },
  tomaat: (p) => { orb(p, 8, 9, 7, 6.2, RED); p.rect(4, 6, 2, 2, '#ffd8c8'); for (const [x, y] of [[3, 4], [5, 5], [8, 6], [11, 5], [13, 4]]) p.line(8, 3, x, y, GREEN[1]); p.rect(7, 1, 2, 3, GREEN[2]); },
  aardbei: (p) => { p.poly([[2, 5], [14, 5], [12, 11], [8, 16], [4, 11]], RED[1]); p.poly([[2, 5], [8, 5], [7, 13], [4, 11]], RED[2]); p.rect(4, 6, 2, 2, RED[3]); for (const [x, y] of [[5, 9], [8, 7], [11, 8], [7, 11], [10, 11], [8, 14]]) { p.px(x, y, '#ffe890'); p.px(x, y + 1, RED[0]); } for (const [x, y] of [[2, 3], [5, 5], [8, 6], [11, 5], [14, 3]]) p.line(8, 2, x, y, GREEN[2]); p.rect(6, 3, 5, 1, GREEN[1]); p.rect(8, 0, 1, 3, GREEN[3]); },
  pompoen: (p) => { for (const [x, r] of [[3.5, 3.5], [12.5, 3.5], [5.5, 4], [10.5, 4], [8, 3.6]]) orb(p, x, 9.5, r, 5.8, ORANGE); p.rect(7, 1, 2, 4, '#5a7a2a'); p.px(7, 1, '#a0c050'); p.rect(9, 1, 2, 1, '#5a7a2a'); p.line(10, 4, 14, 3, GREEN[2]); },
  radijs: (p) => { orb(p, 8, 10, 5, 4.6, ['#8c1444', '#d42c68', '#f45c90', '#ffc4d8']); p.rect(7, 14, 2, 2, '#ffffff'); p.px(8, 15, '#d8c8d0'); for (const [x, y] of [[4, 1], [8, 0], [12, 1]]) { p.line(8, 6, x, y + 1, GREEN[1]); orb(p, x, y + 2, 1.8, 2.2, GREEN); } },
  mais: (p) => { p.poly([[8, 0], [11, 3], [12, 9], [10, 14], [6, 14], [4, 9], [5, 3]], '#e8a818'); p.rect(6, 2, 3, 10, '#f8d038'); p.rect(6, 3, 1, 7, '#fff4a0'); for (let y = 3; y < 12; y += 2) for (let x = 6; x < 12; x += 2) p.px(x + (y % 4 === 1 ? 1 : 0), y, '#c08010'); p.poly([[2, 5], [6, 10], [8, 16], [4, 15]], GREEN[2]); p.poly([[14, 5], [10, 10], [8, 16], [12, 15]], GREEN[1]); p.line(3, 7, 6, 13, GREEN[3]); },
  biet: (p) => { orb(p, 8, 10, 5.4, 4.8, ['#4c0c30', '#84204c', '#b03c70', '#e890b4']); p.rect(8, 14, 1, 2, '#84204c'); for (const [x, y] of [[4, 1], [8, 0], [12, 1]]) { p.line(8, 6, x, y + 1, '#d03060'); orb(p, x, y + 1.6, 1.8, 2.4, GREEN); p.px(x, y + 2, '#e85080'); } },
  boerenkool: (p) => { const K = ['#1c4a40', '#2f7458', '#58a47c', '#b4e8bc']; p.rect(7, 9, 3, 7, '#c8d49c'); p.rect(7, 9, 1, 7, '#e8f0c8'); for (const [x, y] of [[3, 7], [13, 7], [4, 4], [12, 4], [8, 3], [6, 8], [10, 8], [8, 6]]) { orb(p, x, y, 3, 2.6, K); p.px(x - 2, y - 1, K[3]); p.px(x + 1, y - 2, K[3]); } },
  spruitjes: (p) => { for (const [x, y] of [[4, 11], [11, 11], [8, 5]]) { orb(p, x, y, 4, 3.8, GREEN); p.line(x, y + 3, x, y - 1, '#d8f8a0'); p.line(x, y + 1, x - 2, y - 1, '#a0e060'); p.line(x, y + 1, x + 2, y - 1, '#a0e060'); } },
  ei: (p) => { orb(p, 8, 8.5, 5.4, 7, CREAM); p.rect(6, 3, 2, 3, '#ffffff'); p.px(10, 11, '#c89c70'); p.px(7, 12, '#c89c70'); },
  peer: (p) => { const R = ['#8a8a1c', '#c0c030', '#e4e450', '#fcfca8']; orb(p, 8, 11, 6, 5, R); orb(p, 8, 6, 3.6, 4, R); p.rect(5, 7, 2, 4, R[2]); p.px(5, 9, R[3]); p.rect(8, 0, 1, 3, '#5a3218'); p.poly([[9, 2], [14, 0], [12, 4]], GREEN[2]); p.px(11, 12, '#d8883c'); p.px(10, 14, '#d8883c'); },
  vlees: (p) => { orb(p, 6.5, 6.5, 6, 5.5, ['#7a3814', '#b8642c', '#e49450', '#ffd098']); p.line(10, 10, 13, 13, CREAM[2]); p.line(11, 10, 14, 13, CREAM[1]); orb(p, 14, 13, 1.8, 1.8, CREAM); orb(p, 12.5, 14.5, 1.6, 1.6, CREAM); },
  wiet: weedIcon,
  hout: (p) => { for (const [x, y] of [[1, 9], [6, 9], [3, 4]]) { p.rect(x + 2, y, 8, 5, WOOD[1]); p.rect(x + 2, y, 8, 1, WOOD[3]); p.rect(x + 2, y + 1, 8, 1, WOOD[2]); p.rect(x + 3, y + 3, 5, 1, WOOD[0]); orb(p, x + 2, y + 2.5, 2.4, 2.6, ['#a87c48', '#d8ac70', '#ecc890', '#fce4b8']); p.px(x + 2, y + 2, WOOD[1]); } },
  gebakkenei: (p) => { p.ellipse(7, 9, 7, 5, '#24262e'); p.ellipse(7, 8, 7, 5, '#4a4e5a'); p.ellipse(7, 8, 6, 4, '#30333c'); p.line(12, 11, 15, 15, WOOD[1]); p.line(13, 11, 15, 14, WOOD[2]); p.ellipse(7, 8, 5, 3, '#ffffff'); p.rect(3, 9, 3, 2, '#e0e4ec'); orb(p, 7.5, 7.5, 2.4, 2.2, ['#d87c10', '#f8a818', '#ffcc40', '#fff0a0']); },
  salade: (p) => { p.ellipse(8, 12, 6, 3, WOOD[1]); p.rect(2, 8, 13, 4, WOOD[2]); p.rect(2, 8, 4, 3, WOOD[3]); p.rect(5, 15, 7, 1, WOOD[0]); for (const [x, y] of [[3, 6], [7, 4], [11, 5], [13, 7], [8, 7], [5, 7]]) orb(p, x, y, 3, 2.6, GREEN); orb(p, 5, 5, 2, 2, RED); orb(p, 11, 6, 2, 2, RED); p.rect(8, 4, 2, 2, '#fff0a0'); },
  lentesalade: (p) => { DRAW.salade(p); p.rect(4, 3, 4, 4, '#5cb840'); p.rect(10, 4, 3, 4, '#5cb840'); for (const [x, y] of [[5, 5], [11, 6], [8, 8]]) { p.ellipse(x, y, 2, 1, '#e83c78'); p.rect(x - 1, y, 3, 1, '#ffffff'); } },
  maiskolf: (p) => { p.ellipse(8, 12, 7, 3, WHITE[1]); p.ellipse(8, 11, 7, 3, WHITE[3]); p.rect(2, 6, 12, 5, '#e8a818'); p.rect(3, 5, 10, 5, '#f8d038'); p.rect(3, 5, 9, 1, '#fff4a0'); for (let x = 4; x < 13; x += 2) for (const y of [7, 9]) p.px(x + (y === 9 ? 1 : 0), y, x % 4 ? '#c08010' : '#7a4018'); p.rect(7, 4, 4, 2, '#fffbd0'); p.rect(0, 7, 2, 2, GREEN[1]); p.rect(14, 7, 2, 2, GREEN[1]); },
  bietensalade: (p) => { bowl(['#4c0c30', '#94285c', '#c04c80', '#f0a0c0'], '#ffffff')(p); p.rect(6, 5, 3, 2, '#fff8e8'); p.px(7, 6, '#f8b020'); p.rect(11, 6, 2, 1, '#e070a0'); },
  stamppot: (p) => { steam(p, 4); steam(p, 11); p.ellipse(8, 12, 7, 3, WHITE[1]); p.ellipse(8, 11, 7, 3, WHITE[3]); orb(p, 8, 8, 5.6, 4.4, ['#7c9438', '#b4c458', '#dce08c', '#fbf8d0']); for (const [x, y] of [[5, 7], [10, 9], [12, 7], [6, 10], [9, 5]]) p.rect(x, y, 2, 1, '#2f7458'); p.ellipse(8, 7, 2, 1, '#7a3c14'); p.px(7, 7, '#c07838'); p.rect(4, 9, 1, 1, ORANGE[2]); p.rect(11, 6, 1, 1, ORANGE[2]); },
  wortelsoep: bowl(ORANGE, '#7cd048'), tomatensoep: bowl(RED, '#fff4d8'), pompoensoep: bowl(['#a85808', '#e88c18', '#ffb840', '#ffe8a0'], '#fff4d8'),
  omelet: (p) => { p.ellipse(8, 12, 7, 3, WHITE[1]); p.ellipse(8, 11, 7, 3, WHITE[3]); orb(p, 8, 8.5, 6.2, 4, ['#c88818', '#f0b828', '#ffdc58', '#fff4b0']); for (const [x, y, c] of [[5, 7, RED[2]], [9, 6, RED[2]], [11, 9, RED[2]], [7, 9, GREEN[2]], [10, 8, GREEN[2]], [6, 6, GREEN[2]]]) p.px(x, y, c); p.rect(3, 9, 9, 1, '#c88818'); },
  wietomelet: (p) => { DRAW.omelet(p); orb(p, 8, 8.5, 6.2, 4, ['#a89018', '#d8c030', '#f0e058', '#fcf8b0']); p.rect(3, 10, 9, 1, '#a89018'); leaf(p, 5, 9); leaf(p, 11, 8); },
  wietsoep: (p) => { bowl(['#2c6824', '#4c9c38', '#80cc50', '#d0f898'], '#d8f8a0')(p); leaf(p, 8, 7); },
  spacecake: (p) => { p.rect(2, 13, 13, 2, '#c8ccd8'); p.rect(3, 6, 11, 7, '#6a3818'); p.rect(3, 9, 11, 1, '#f8c8e0'); p.rect(3, 6, 3, 7, '#8c5028'); p.rect(3, 9, 3, 1, '#ffe4f0'); p.rect(2, 4, 13, 3, '#7c50b8'); p.rect(2, 4, 13, 1, '#b890f0'); for (const x of [4, 8, 12]) p.rect(x, 7, 2, 1 + (x % 3), '#7c50b8'); for (const [x, y, c] of [[3, 5, '#ffe858'], [13, 5, '#80e8f0'], [12, 4, '#ff90b8']]) p.px(x, y, c); leaf(p, 8, 4); },
  pizza: (p) => { p.ellipse(8, 9, 7, 6, CRUST[0]); p.ellipse(8, 8, 7, 6, CRUST[2]); p.ellipse(7, 7, 5, 4, CRUST[3]); p.ellipse(8, 8, 5, 4, '#d83820'); p.ellipse(8, 8, 4, 3, '#f8c850'); for (const [x, y] of [[4, 7], [10, 5], [11, 9], [6, 10]]) { p.rect(x, y, 2, 2, '#d83820'); p.px(x, y, '#ff9880'); } p.ellipse(8, 8, 2, 1, '#ffffff'); p.px(8, 8, '#ffb020'); p.px(5, 5, '#48a038'); p.px(12, 7, '#48a038'); },
  perentaart: pie(['#a8a020', '#dcd44c', '#f4f080', '#ffffff'], '#ffffff'), aardbeientaart: pie(RED, '#ffd8d0'),
  stoofpot: (p) => { steam(p, 5); steam(p, 9); p.rect(2, 6, 12, 8, RED[1]); p.rect(2, 6, 3, 8, RED[2]); p.rect(12, 6, 2, 8, RED[0]); p.rect(3, 14, 10, 1, RED[0]); p.rect(0, 8, 2, 3, RED[0]); p.rect(14, 8, 2, 3, RED[0]); p.ellipse(8, 5, 6, 1, '#6a3818'); p.rect(4, 5, 2, 1, ORANGE[2]); p.rect(9, 5, 2, 1, ORANGE[2]); p.px(7, 5, GREEN[2]); p.rect(2, 7, 12, 1, RED[3]); },
};
export function drawIcon(k) { return makeSprite(16, 16, DRAW[k]); }
export const seedIcon = (k) => makeSprite(16, 16, (p, w, h, ctx) => { // zaadzakje met de groente erop
  p.poly([[3, 2], [13, 2], [14, 15], [2, 15]], '#e8d4a0'); p.rect(3, 2, 4, 13, '#fcf0cc'); p.rect(12, 4, 2, 11, '#c0a068'); p.rect(3, 1, 10, 2, '#b88848'); for (let x = 3; x < 13; x += 2) p.px(x, 1, '#7a5428'); p.rect(4, 14, 9, 1, '#a88850');
  ctx.drawImage(drawIcon(k), 3, 4, 10, 10);
});
export const star = (c = ['#a85c08', '#f0a818', '#ffe058', '#fffbd0']) => makeSprite(14, 14, (p) => { p.poly([[7, 0], [9.2, 4.6], [14, 5.2], [10.6, 8.6], [11.6, 13.6], [7, 11.2], [2.4, 13.6], [3.4, 8.6], [0, 5.2], [4.8, 4.6]], c[1]); p.poly([[7, 2], [8, 6], [7, 10], [4, 11], [5, 8], [2, 6], [5.4, 5.6]], c[2]); p.rect(6, 4, 1, 3, c[3]); });
export const cup = () => makeSprite(16, 16, (p) => { p.rect(1, 2, 14, 1, '#a86c18'); p.rect(1, 2, 2, 5, '#e8a828'); p.rect(13, 2, 2, 5, '#a86c18'); p.rect(2, 6, 3, 2, '#e8a828'); p.rect(11, 6, 3, 2, '#a86c18'); p.poly([[3, 1], [13, 1], [12, 8], [9, 11], [7, 11], [4, 8]], '#f0b020'); p.rect(4, 1, 2, 7, '#fff098'); p.rect(3, 1, 10, 1, '#fffbd0'); p.rect(7, 10, 2, 3, '#c88418'); p.rect(4, 13, 8, 2, '#8c4c20'); p.rect(4, 13, 8, 1, '#d8904c'); });
export const pin = (c) => makeSprite(6, 7, (p) => { orb(p, 3, 2.6, 2.8, 2.6, c); p.rect(3, 5, 1, 2, '#707888'); });
// gereedschap op 16 x 16, met dezelfde belichting
const metal = ['#50586c', '#8c96ac', '#c4ccdc', '#ffffff'];
export const TOOL_DRAW = {
  hand: (p) => { const s = ['#b87048', '#e4a078', '#f8c8a0', '#ffe8d0']; for (const [x, y, h] of [[4, 3, 7], [7, 1, 9], [10, 2, 8]]) { p.rect(x, y, 3, h, s[1]); p.rect(x, y, 2, h, s[2]); p.px(x, y, s[3]); } p.rect(3, 8, 10, 6, s[1]); p.rect(3, 8, 7, 5, s[2]); p.poly([[12, 8], [16, 5], [16, 8], [13, 12]], s[1]); p.rect(4, 13, 8, 2, RED[1]); p.rect(4, 13, 4, 1, RED[2]); p.rect(4, 15, 8, 1, RED[0]); },
  hoe: (p) => { for (let i = 0; i < 12; i++) { p.rect(1 + i, 14 - i, 2, 2, WOOD[1]); p.px(1 + i, 14 - i, WOOD[3]); } p.rect(11, 1, 3, 3, metal[0]); p.rect(12, 1, 2, 1, metal[2]); p.poly([[5, 1], [12, 1], [12, 3], [9, 4], [7, 8], [3, 6]], metal[1]); p.poly([[5, 1], [12, 1], [12, 2], [6, 3], [4, 6], [3, 6]], metal[3]); },
  can: (p) => { const b = ['#1c4c8c', '#3078c4', '#58a8ec', '#b0dcff']; p.rect(2, 6, 9, 9, b[1]); p.rect(2, 6, 3, 9, b[2]); p.rect(3, 7, 1, 6, b[3]); p.rect(9, 6, 2, 9, b[0]); p.rect(2, 14, 9, 1, b[0]); p.rect(2, 6, 9, 1, b[3]); p.line(11, 12, 14, 6, b[1]); p.line(11, 11, 13, 6, b[2]); p.rect(12, 4, 4, 2, b[2]); p.rect(12, 4, 4, 1, b[3]); p.rect(3, 2, 6, 1, b[1]); p.rect(3, 2, 1, 4, b[1]); p.rect(9, 3, 1, 3, b[0]); p.rect(3, 1, 6, 1, b[2]); },
  vacuum: (p) => { orb(p, 6, 11, 6, 4.5, RED); p.rect(1, 11, 11, 1, '#5c1018'); p.rect(8, 9, 2, 1, '#ffe890'); for (const x of [2, 9]) { p.rect(x, 14, 3, 2, '#30343e'); p.px(x + 1, 14, '#8890a0'); } p.line(10, 8, 13, 1, '#4a5060'); p.line(11, 8, 14, 1, '#8890a0'); p.rect(12, 0, 4, 2, '#30343e'); p.rect(12, 0, 2, 1, '#8890a0'); },
  sponge: (p) => { p.rect(2, 6, 12, 8, '#f0c830'); p.rect(2, 6, 12, 3, '#58b048'); p.rect(2, 6, 12, 1, '#98e078'); p.rect(2, 9, 2, 5, '#ffe878'); for (const [x, y] of [[5, 11], [9, 10], [12, 12], [7, 13]]) p.rect(x, y, 1 + (hash(x, y) > 0.5), 1, '#b88c10'); for (const [x, y, r] of [[4, 3, 2], [9, 2, 2.4], [13, 4, 1.6]]) orb(p, x, y, r, r, ['#80b8e8', '#b8e0fc', '#e8f8ff', '#ffffff']); },
};
export const heartIcon = () => makeSprite(14, 12, (p) => { for (const x of [3.8, 10.2]) orb(p, x, 4, 4, 4, RED); p.poly([[0.5, 6], [13.5, 6], [7, 13]], RED[1]); p.poly([[1, 5], [7, 5], [7, 11]], RED[2]); p.rect(3, 2, 2, 2, '#ffd8d0'); });
export const houseIcon = () => makeSprite(16, 16, (p) => { p.rect(2, 7, 12, 9, '#f0dcb0'); p.rect(10, 7, 4, 9, '#c8a878'); p.poly([[8, 0], [16, 8], [0, 8]], '#d85830'); p.poly([[8, 0], [8, 3], [2, 8], [0, 8]], '#f89860'); p.rect(6, 10, 4, 6, '#2c6a50'); p.px(9, 13, '#ffe080'); p.rect(12, 1, 2, 4, '#a84828'); });
export const henIcon = () => makeSprite(16, 15, (p) => { orb(p, 7, 9, 6, 5, WHITE); p.poly([[0, 3], [4, 7], [2, 11]], WHITE[2]); orb(p, 11.5, 5, 3, 4, WHITE); p.rect(10, 0, 4, 2, RED[2]); p.rect(14, 5, 2, 2, '#f8a828'); p.rect(13, 7, 1, 2, RED[2]); p.px(12, 4, '#1c1626'); p.rect(4, 9, 5, 2, WHITE[1]); p.rect(6, 13, 1, 2, '#f8a828'); p.rect(9, 13, 1, 2, '#f8a828'); });
export const peopleIcon = () => makeSprite(16, 15, (p) => { for (const [x, h, c] of [[4, '#c8a050', ['#1c4c8c', '#3078c4', '#58a8ec', '#b0dcff']], [11, '#5a3a28', RED]]) { orb(p, x, 12, 4, 4, c); orb(p, x, 5, 3.4, 3.6, ['#b87048', '#e4a078', '#f8c8a0', '#ffe8d0']); p.rect(x - 3, 1, 6, 3, h); p.px(x - 1, 5, '#1c1626'); p.px(x + 1, 5, '#1c1626'); } });
export const potIcon = () => makeSprite(16, 15, (p) => { steam(p, 5); steam(p, 10); p.rect(2, 6, 12, 8, metal[1]); p.rect(2, 6, 3, 8, metal[2]); p.px(3, 8, metal[3]); p.rect(12, 6, 2, 8, metal[0]); p.rect(1, 5, 14, 2, metal[2]); p.rect(0, 8, 2, 2, metal[0]); p.rect(14, 8, 2, 2, metal[0]); p.rect(3, 14, 10, 1, metal[0]); });
export const bookIcon = () => makeSprite(16, 15, (p) => { p.rect(0, 2, 16, 12, '#a83c28'); p.rect(1, 1, 7, 12, '#fff4d8'); p.rect(8, 1, 7, 12, '#ecd8ac'); p.rect(7, 1, 2, 13, '#c8a878'); for (let y = 3; y < 12; y += 2) { p.rect(2, y, 4, 1, '#a08868'); p.rect(10, y, 4, 1, '#a08868'); } p.rect(11, 0, 2, 5, RED[2]); });
export const backpackIcon = () => makeSprite(15, 16, (p) => { p.rect(2, 3, 11, 13, WOOD[1]); p.rect(2, 3, 4, 13, WOOD[2]); p.rect(3, 2, 9, 5, WOOD[2]); p.rect(3, 2, 9, 1, WOOD[3]); p.rect(5, 0, 5, 1, WOOD[0]); p.rect(5, 0, 1, 2, WOOD[0]); p.rect(9, 0, 1, 2, WOOD[0]); p.rect(3, 9, 9, 6, WOOD[0]); p.rect(4, 10, 7, 4, WOOD[1]); p.rect(6, 6, 3, 3, '#f8d060'); p.rect(0, 7, 2, 7, WOOD[0]); p.rect(13, 7, 2, 7, WOOD[0]); });
export const gearIcon = () => makeSprite(15, 15, (p) => { for (const [a, b, w, h] of [[6, 0, 3, 15], [0, 6, 15, 3]]) p.rect(a, b, w, h, metal[1]); for (const [x, y] of [[2, 2], [10, 2], [2, 10], [10, 10]]) p.rect(x, y, 3, 3, metal[1]); orb(p, 7.5, 7.5, 5.4, 5.4, metal); p.ellipse(7, 7, 2, 2, '#5a3218'); });
// lippenstiftkus op de briefjes van Patricia
export const lipsIcon = () => makeSprite(18, 12, (p) => { p.poly([[0, 5], [4, 1], [7, 0], [9, 2], [11, 0], [14, 1], [18, 5], [13, 10], [9, 12], [5, 10]], '#d82858'); p.poly([[2, 5], [6, 4], [9, 5], [12, 4], [16, 5], [12, 7], [6, 7]], '#ffd4e4'); for (const x of [4, 7, 11, 14]) p.rect(x, 2, 1, 2, '#f06890'); for (const x of [6, 9, 12]) p.rect(x, 8, 1, 2, '#f06890'); }, { outline: false });
// telefoon met een hartje op het scherm
// Regina is er alleen via de telefoon: haar gezicht naast de tekst is dus een telefoon met een appje van haar
export const reginaPhone = () => makeSprite(61, 72, (p) => {
  p.rect(0, 0, 61, 72, '#f0d8a8'); for (let y = 0; y < 72; y += 12) p.rect(0, y, 61, 1, '#d8b880'); p.rect(0, 60, 61, 12, '#c89860'); p.rect(0, 60, 61, 1, '#f8e4b8');
  p.rect(11, 3, 39, 67, '#1c1626'); p.rect(12, 2, 37, 69, '#1c1626'); p.rect(12, 4, 1, 64, '#6c6488'); p.rect(14, 6, 33, 58, '#e4f6f0'); p.rect(14, 6, 33, 15, '#2c9488'); p.rect(14, 20, 33, 1, '#1c6c68'); p.rect(27, 66, 7, 2, '#6c6488');
  const hart = (x, y, c, h) => { p.rect(x + 1, y, 3, 1, c); p.rect(x + 6, y, 3, 1, c); p.rect(x, y + 1, 10, 3, c); p.rect(x + 1, y + 4, 8, 1, c); p.rect(x + 2, y + 5, 6, 1, c); p.rect(x + 3, y + 6, 4, 1, c); p.rect(x + 4, y + 7, 2, 1, c); p.rect(x + 2, y + 1, 2, 2, h); };
  p.ellipse(21, 13, 5, 5, '#fff4e0'); p.rect(19, 10, 4, 1, '#c03858'); p.rect(19, 10, 1, 6, '#c03858'); p.rect(22, 11, 1, 2, '#c03858'); p.rect(19, 13, 3, 1, '#c03858'); p.rect(22, 14, 1, 2, '#c03858'); p.rect(29, 11, 14, 2, '#ffffff'); p.rect(29, 15, 9, 1, '#a0dcd0');
  p.rect(17, 25, 23, 13, '#ffffff'); p.rect(17, 38, 2, 2, '#ffffff'); p.rect(20, 28, 17, 2, '#98a8a8'); p.rect(20, 32, 12, 2, '#98a8a8'); p.rect(26, 43, 18, 6, '#a0e4d0'); p.rect(28, 45, 13, 2, '#4c9c8c'); hart(18, 52, '#f04870', '#ffb0c0');
}, { outline: false }).toDataURL();
// kloppend hart met een huisje erin, voor het openingsscherm
export const homeHeart = () => makeSprite(30, 27, (p) => {
  const R = [[3, 9], [1, 13], [0, 14], [0, 15], [0, 15], [0, 15], [0, 15], [0, 15], [0, 15], [0, 15], [1, 15], [1, 15], [2, 15], [3, 15], [4, 15], [5, 15], [6, 15], [7, 15], [8, 15], [9, 15], [10, 15], [11, 15], [12, 15], [13, 15], [14, 15]];
  R.forEach(([a, b], y) => { p.rect(a, y, b - a, 1, y < 3 ? '#ff7890' : '#e83858'); p.rect(30 - b, y, b - a, 1, y > 11 ? '#b82448' : '#d83054'); }); p.rect(4, 3, 4, 2, '#ffd0d8'); p.rect(3, 5, 2, 4, '#ffd0d8');
  for (let y = 0; y < 6; y++) p.rect(14 - y, 5 + y, 2 + y * 2, 1, '#f0a048'); p.rect(10, 11, 10, 7, '#fff0c8'); p.rect(14, 13, 3, 5, '#8c4824'); p.rect(11, 13, 2, 2, '#68b8dc');
}).toDataURL();
export const mapIcon = () => makeSprite(14, 13, (p) => { p.rect(1, 1, 12, 11, '#e8cc90'); p.rect(0, 0, 14, 2, '#c89858'); p.rect(0, 11, 14, 2, '#c89858'); for (const [x, y] of [[3, 8], [5, 7], [6, 5]]) p.px(x, y, '#7a4420'); p.line(8, 4, 11, 7, '#d82818'); p.line(11, 4, 8, 7, '#d82818'); }).toDataURL();
export const floppy = () => makeSprite(11, 11, (p) => { p.rect(0, 0, 11, 11, '#3c68c8'); p.rect(0, 0, 11, 1, '#7ca4f4'); p.rect(3, 0, 6, 4, '#d8dce8'); p.rect(6, 1, 2, 2, '#3c4468'); p.rect(2, 6, 7, 5, '#fff8e8'); p.rect(3, 7, 5, 1, '#c89868'); p.rect(3, 9, 5, 1, '#c89868'); }).toDataURL();
// seizoensplaatjes van 9 x 9: bloem, zon, blad en sneeuwvlok; en een kalenderblaadje
export const seasonIcon = (nr) => makeSprite(9, 9, (p) => {
  if (nr === 0) { for (const [x, y] of [[4, 1], [1, 4], [7, 4], [4, 7]]) p.ellipse(x, y, 1, 1, '#f070a8'); for (const [x, y] of [[2, 2], [6, 2], [2, 6], [6, 6]]) p.px(x, y, '#d04080'); p.rect(3, 3, 3, 3, '#ffd840'); p.px(3, 3, '#fff8b0'); }
  else if (nr === 1) { p.ellipse(4, 4, 2, 2, '#f8a820'); p.rect(3, 3, 2, 2, '#ffe868'); for (const [x, y] of [[4, 0], [4, 8], [0, 4], [8, 4], [1, 1], [7, 1], [1, 7], [7, 7]]) p.px(x, y, '#e88010'); }
  else if (nr === 2) { p.poly([[8, 0], [8, 5], [4, 8], [1, 7], [1, 4], [4, 1]], '#d86820'); p.poly([[8, 0], [4, 1], [1, 4], [1, 7]], '#f09838'); p.line(0, 8, 6, 2, '#8c3810'); }
  else { for (const [a, b, c, d] of [[4, 0, 4, 8], [0, 4, 8, 4], [1, 1, 7, 7], [7, 1, 1, 7]]) p.line(a, b, c, d, '#58a0e0'); p.rect(3, 3, 3, 3, '#a8d8ff'); p.px(4, 4, '#ffffff'); }
}, { outline: false });
export const calendarIcon = () => makeSprite(15, 15, (p) => { p.rect(0, 2, 15, 13, '#fff8e0'); p.rect(0, 2, 15, 4, RED[1]); p.rect(0, 2, 15, 1, RED[2]); for (const x of [3, 10]) { p.rect(x, 0, 2, 4, metal[1]); p.px(x, 0, metal[3]); } for (let y = 8; y < 14; y += 2) for (let x = 2; x < 13; x += 3) p.rect(x, y, 2, 1, x === 8 && y === 10 ? RED[2] : '#b89868'); });
export const phoneIcon = () => makeSprite(14, 22, (p) => { p.rect(0, 1, 14, 20, '#38304c'); p.rect(1, 0, 12, 22, '#38304c'); p.rect(1, 1, 1, 19, '#6c6488'); p.rect(2, 3, 10, 15, '#ffd0e4'); p.rect(2, 3, 10, 4, '#fff0f8'); for (const [x, y, w] of [[4, 8, 2], [8, 8, 2], [3, 9, 8], [4, 11, 6], [5, 12, 4], [6, 13, 2]]) p.rect(x, y, w, y === 9 ? 2 : 1, '#e83870'); p.rect(6, 19, 2, 1, '#a8a0c0'); }).toDataURL();
