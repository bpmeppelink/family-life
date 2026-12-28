// Tekeningen bij de grote gebeurtenissen (drama.js): de agent, vlammen, een envelop, de collectebus en het kerkdak.
import { makeSprite } from './pix.js';
import { person } from './partyart.js';
import { face } from './dorpsboek.js';
import { addPortrait } from './portraits.js';

const COP = { hair: '#2c3c6c', hd: '#1c2848', hi: '#4c68a8', skin: '#f0b890', dark: '#c88860', shirt: ['#2c4078', '#4460a8', '#1c2850'], legs: ['#20284c', '#141a34'], shoe: '#14121c', snor: true };
// de agent: van voren, van achteren en al pratend
export const agent = ({ back = false, step = 0, talk = false } = {}) => makeSprite(16, 34, (p, w, h, c) => {
  c.translate(0, 4); person(p, COP, talk ? 3 : step);
  p.rect(2, -2, 12, 4, '#1c2848'); p.rect(3, -2, 9, 1, '#4c68a8'); p.rect(2, 2, 12, 1, '#0c1024'); if (back) p.rect(3, 3, 10, 7, '#6c4830'); else { p.rect(7, -1, 2, 2, '#f8d048'); p.rect(5, 13, 2, 2, '#f8d048'); }
  p.rect(4, 16, 8, 2, '#d8f050');
});
addPortrait('Agent', face({ sky: '#a8d0e8', wall: '#e8e0d0', hair: '#6c4830', hairL: '#8c6448', shirt: '#24386c', shirtL: '#3c58a0',
  extra: (p) => {
    p.rect(13, 13, 35, 9, '#1c2848'); p.rect(15, 10, 31, 6, '#2c4078'); p.rect(15, 10, 24, 2, '#5470b4'); p.rect(11, 21, 39, 4, '#0c1024'); p.rect(13, 21, 30, 1, '#4c68a8'); p.ellipse(30, 16, 4, 4, '#b88818'); p.ellipse(29, 15, 2, 2, '#fff0a0');
    p.rect(20, 46, 21, 4, '#6c4830'); p.rect(18, 48, 5, 3, '#6c4830'); p.rect(38, 48, 5, 3, '#6c4830'); p.rect(21, 46, 14, 1, '#a07858'); p.rect(9, 66, 12, 4, '#f4f4e8'); p.rect(11, 67, 8, 1, '#24386c'); p.rect(41, 63, 5, 6, '#f8d048');
  } }));

export const flame = (f, big) => makeSprite(18, 28, (p) => {
  const h = big ? 22 : 13, s = [0, 1, -1, 0][f];
  for (const [w, k, c] of [[15, 1, '#b82818'], [13, 0.88, '#f05818'], [9, 0.62, '#f8a020'], [5, 0.36, '#fff0a0']]) for (let y = 0; y < h * k; y++) { const q = y / (h * k), n = Math.max(1, Math.round(w * (1 - q * q) * (q < 0.15 ? 0.85 : 1))); p.rect(9 - (n >> 1) + Math.round(s * q * 3 + (y % 5 === f ? 1 : 0)), 27 - y, n, 1, c); }
  p.rect(4 + f * 3, 27 - h - 3 + f, 1, 2, '#f8a020');
}, { outline: false });

export const letterImg = makeSprite(61, 72, (p) => { // brief van uitgeknipte letters
  p.rect(0, 0, 61, 72, '#7c4c2c'); for (let y = 0; y < 72; y += 12) p.rect(0, y, 61, 1, '#5c3420'); p.poly([[7, 9], [51, 5], [56, 62], [11, 67]], '#c8b890'); p.poly([[6, 7], [50, 3], [55, 60], [10, 65]], '#f8f0d8');
  const C = ['#d83838', '#2c58a8', '#2c2430', '#e8a020', '#388848']; let i = 0;
  for (const [y, n] of [[14, 6], [25, 7], [36, 5], [47, 6]]) for (let k = 0; k < n; k++, i++) { const x = 11 + (y >> 4) + k * 6, d = (i * 7) % 3 - 1; p.rect(x, y + d, 5, 7, i % 3 ? '#ffffff' : C[(i + 2) % 5]); p.rect(x + 1, y + 1 + d, 3, 1, i % 3 ? C[i % 5] : '#ffffff'); p.rect(x + (i % 2 ? 1 : 2), y + 1 + d, 1, 5, i % 3 ? C[i % 5] : '#ffffff'); if (i % 2) p.rect(x + 1, y + 3 + d, 3, 1, i % 3 ? C[i % 5] : '#ffffff'); }
}, { outline: false }).toDataURL();

export const box = () => makeSprite(15, 26, (p) => { // collectebus op een paaltje, met een kerkje erop
  p.rect(6, 15, 3, 10, '#7c4c2c'); p.rect(6, 15, 1, 10, '#b07848'); p.rect(4, 24, 7, 2, '#5c3420');
  p.rect(1, 5, 13, 11, '#a83028'); p.rect(1, 5, 13, 2, '#e06050'); p.rect(12, 7, 2, 9, '#781c1c'); p.rect(4, 3, 7, 2, '#c84038'); p.rect(5, 3, 5, 1, '#2a1010'); p.rect(3, 9, 8, 6, '#f4ead0'); p.poly([[4, 12], [6, 9], [8, 12]], '#486088'); p.rect(4, 12, 6, 2, '#a86038'); p.rect(8, 10, 2, 4, '#c88050');
});

const roofs = {};
// de kerk van Ezinge met de losse toren: n = hoeveel van de vijf stukken dak klaar zijn
export const church = (n) => roofs[n] ||= makeSprite(61, 72, (p) => {
  p.rect(0, 0, 61, 72, '#88c8ec'); for (const [x, y, w] of [[3, 9, 14], [40, 5, 17], [33, 16, 10]]) { p.rect(x, y, w, 3, '#d8f0fc'); p.rect(x + 2, y - 2, w - 6, 2, '#ffffff'); }
  p.rect(0, 56, 61, 16, '#58a040'); p.rect(0, 56, 61, 2, '#88c858'); p.poly([[22, 72], [27, 58], [33, 58], [42, 72]], '#d8c498');
  const brick = (x, y, w, h) => { p.rect(x, y, w, h, '#b06040'); p.rect(x, y, 2, h, '#d08860'); p.rect(x + w - 2, y, 2, h, '#844028'); for (let j = y + 3; j < y + h; j += 4) for (let i = x + 1 + (j % 3); i < x + w - 3; i += 6) p.rect(i, j, 3, 1, '#944c30'); };
  brick(5, 27, 17, 32); p.rect(10, 48, 7, 11, '#4c2818'); p.rect(11, 33, 5, 7, '#30283c'); p.rect(9, 42, 8, 1, '#844028'); brick(26, 42, 31, 17);
  for (const x of [30, 39, 48]) { p.rect(x, 46, 5, 9, '#30405c'); p.rect(x + 1, 45, 3, 1, '#30405c'); p.rect(x + 2, 46, 1, 9, '#c8d8e8'); p.rect(x, 50, 5, 1, '#c8d8e8'); }
  const tile = (x, w, top, bot, ok) => { for (let y = top; y < bot; y++) for (let i = x; i < x + w; i++) p.px(i, y, ok ? ((y - top) % 3 === 2 ? '#30405c' : (i + ((y - top) / 3 | 0)) % 4 === 0 ? '#40547c' : '#5c78a4') : (i + y) % 7 < 2 ? '#2c68b0' : '#4888d0'); if (!ok) { p.rect(x + 1, top, 1, bot - top, '#a8d0f8'); p.rect(x + w - 2, bot - 2, 2, 2, '#f8f0c0'); } };
  for (let i = 0; i < 4; i++) tile(24 + i * 9 - (i ? 0 : 0), 9, 29, 43, i < n); p.rect(24, 28, 36, 1, n > 3 ? '#90a8cc' : '#6c4830');
  const top = n > 4; for (let y = 0; y < 13; y++) { const w = 3 + y * 1.4; for (let i = -w / 2; i < w / 2; i++) p.px(13.5 + i, 14 + y, top ? (y % 3 === 2 ? '#30405c' : '#5c78a4') : (i + y) % 7 < 2 ? '#2c68b0' : '#4888d0'); }
  p.rect(13, 7, 1, 7, '#584838'); if (top) { p.rect(9, 5, 8, 3, '#f0c040'); p.rect(15, 3, 3, 3, '#f0c040'); p.rect(8, 3, 2, 4, '#f8e080'); p.rect(18, 4, 1, 1, '#d83838'); }
}, { outline: false }).toDataURL();

export const cock = () => makeSprite(17, 20, (p) => { // de gouden haan op de schuur
  p.rect(8, 9, 1, 11, '#584838'); p.rect(3, 14, 11, 1, '#584838'); p.rect(4, 4, 8, 5, '#e8b030'); p.rect(4, 4, 7, 1, '#fff0a0'); p.rect(10, 1, 4, 5, '#e8b030'); p.rect(10, 0, 3, 1, '#d83838'); p.rect(14, 3, 2, 1, '#f07820'); p.px(12, 2, '#201818'); p.rect(1, 1, 3, 5, '#c88818'); p.rect(2, 0, 3, 3, '#f8d860'); p.rect(6, 9, 3, 1, '#c88818');
});
