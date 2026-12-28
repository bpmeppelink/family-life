// Tekeningen bij de grote gebeurtenissen (drama.js): agent Wiersma, vlammen, een envelop, de collectebus en het kerkdak.
import { makeSprite } from './pix.js';
import { person } from './partyart.js';

const COP = { hair: '#80746c', hd: '#585050', hi: '#a89c90', skin: '#e8a884', dark: '#b87458', shirt: ['#22304c', '#3c5074', '#141c30'], legs: ['#1c2438', '#10141f'], shoe: '#0c0a10' };
// agent Wiersma: donkerblauwe jas, zwarte das, pet met een blauwe band en een grijze krulsnor. Zijn portret is src/images/wiersma.webp
export const agent = ({ talk = false } = {}) => makeSprite(16, 34, (p, w, h, c) => {
  c.translate(0, 4); person(p, COP);
  p.rect(1, -3, 14, 3, '#141a30'); p.rect(3, -4, 10, 1, '#141a30'); p.rect(3, -3, 7, 1, '#34436c'); p.rect(3, 0, 10, 1, '#2c58b8'); p.rect(2, 1, 12, 2, '#0a0c18'); p.rect(3, 1, 10, 1, '#c89830');
  p.rect(4, 9, 8, 2, '#685848'); p.rect(4, 9, 7, 1, '#94826c'); p.px(3, 8, '#685848'); p.px(12, 8, '#685848'); if (talk) p.rect(6, 11, 4, 1, '#58181c');
  p.rect(6, 13, 4, 4, '#f4f4f0'); p.rect(7, 13, 2, 6, '#14141c'); p.rect(4, 20, 8, 1, '#0a0c14'); p.px(7, 20, '#c8ccd4');
});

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
  p.rect(1, 5, 13, 11, '#a83028'); p.rect(1, 5, 13, 2, '#e06050'); p.rect(12, 7, 2, 9, '#781c1c'); p.rect(4, 3, 7, 2, '#c84038'); p.rect(5, 3, 5, 1, '#2a1010'); p.rect(3, 9, 8, 6, '#f4ead0'); p.rect(5, 12, 5, 2, '#c85038'); p.rect(5, 11, 5, 1, '#f08030'); p.rect(4, 10, 2, 4, '#d86848'); p.rect(4, 9, 2, 1, '#a84818');
});

export const cock = () => makeSprite(17, 20, (p) => { // de gouden haan op de schuur
  p.rect(8, 9, 1, 11, '#584838'); p.rect(3, 14, 11, 1, '#584838'); p.rect(4, 4, 8, 5, '#e8b030'); p.rect(4, 4, 7, 1, '#fff0a0'); p.rect(10, 1, 4, 5, '#e8b030'); p.rect(10, 0, 3, 1, '#d83838'); p.rect(14, 3, 2, 1, '#f07820'); p.px(12, 2, '#201818'); p.rect(1, 1, 3, 5, '#c88818'); p.rect(2, 0, 3, 3, '#f8d860'); p.rect(6, 9, 3, 1, '#c88818');
});
