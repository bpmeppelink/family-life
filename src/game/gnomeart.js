// Tekeningen van de tuinkabouter: gewoon van steen, wakker, en zijn portret voor de tekstvensters.
import { makeSprite } from './pix.js';

// look: open, dicht, lodderig (na de spacecake); talk = mond open; wave = zwaaiend armpje
export const gnome = ({ look = 'open', talk = false, wave = false } = {}) => makeSprite(12, 16, (p) => {
  p.poly([[5, 0], [9, 6], [1, 6]], '#d83028'); p.rect(4, 2, 1, 4, '#ff7060'); p.rect(2, 6, 7, 3, '#f4c09a');
  const eye = look === 'dicht' ? '#b87850' : '#1c1626'; p.px(3, 7, eye); p.px(7, 7, eye);
  if (look === 'lodderig') { p.px(3, 6, '#d08860'); p.px(7, 6, '#d08860'); p.px(4, 7, '#f06070'); p.px(8, 7, '#f06070'); } else if (wave || talk) p.rect(5, 7, 1, 1, '#f08878');
  p.rect(2, 8, 7, 4, '#ffffff'); p.rect(3, 12, 5, 2, '#ffffff'); if (talk) p.rect(4, 9, 3, 2, '#a02838');
  p.rect(1, 10, 1, 4, '#3a68b8'); if (wave) { p.rect(9, 9, 1, 2, '#3a68b8'); p.rect(10, 7, 1, 2, '#3a68b8'); p.rect(10, 5, 2, 2, '#f4c09a'); } else p.rect(9, 10, 1, 4, '#3a68b8');
  p.rect(2, 12, 1, 3, '#3a68b8'); p.rect(8, 12, 1, 3, '#3a68b8'); p.rect(3, 14, 5, 1, '#3a68b8'); p.rect(2, 15, 3, 1, '#4a3426'); p.rect(6, 15, 3, 1, '#4a3426');
});

// groot gezicht, met de tuin erachter
export const gnomeFace = () => makeSprite(61, 72, (p) => {
  ['#4a3a80', '#6a4898', '#9858a8', '#d070a0', '#f09890'].forEach((c, i) => p.rect(0, i * 9, 61, 9, c)); p.rect(0, 45, 61, 27, '#4a9a40');
  for (let i = 0; i < 26; i++) p.rect((i * 23) % 61, 45 + (i * 11) % 14, 2, 1, i % 2 ? '#78c850' : '#2e7a34');
  for (const [x, y, c] of [[6, 8, '#fff4b0'], [52, 14, '#ffb8e0'], [12, 27, '#a8f0ff'], [55, 34, '#fff4b0'], [44, 4, '#a8f0ff']]) { p.rect(x - 1, y, 3, 1, c); p.rect(x, y - 1, 1, 3, c); }
  p.ellipse(30, 74, 26, 16, '#24407c'); p.ellipse(30, 75, 25, 16, '#3a68b8'); p.rect(9, 65, 6, 1, '#7ca4e8');
  p.poly([[34, 1], [51, 33], [9, 33]], '#8c1820'); p.poly([[33, 3], [48, 32], [11, 32]], '#d83028'); p.poly([[32, 6], [25, 31], [14, 31]], '#f85848'); p.line(31, 10, 19, 29, '#ffa090'); p.rect(29, 19, 9, 1, '#a02020'); p.rect(33, 25, 9, 1, '#a02020');
  p.ellipse(10, 40, 4, 5, '#c88058'); p.ellipse(10, 40, 3, 4, '#f0b088'); p.ellipse(50, 40, 4, 5, '#c88058'); p.ellipse(50, 40, 3, 4, '#f0b088');
  p.ellipse(30, 40, 19, 13, '#d89068'); p.ellipse(30, 39, 18, 13, '#f4c09a'); p.rect(9, 30, 43, 4, '#b02028'); p.rect(9, 30, 43, 1, '#ff7868'); p.rect(9, 34, 43, 1, '#c88058');
  for (const x of [21, 40]) { p.ellipse(x, 40, 5, 4, '#ffffff'); p.ellipse(x, 40, 2, 3, '#3878b8'); p.rect(x - 1, 39, 3, 3, '#181424'); p.px(x, 39, '#ffffff'); p.rect(x - 5, 36, 11, 1, '#b87850'); p.px(x - 4, 42, '#f0808c'); p.px(x + 4, 41, '#f0808c'); }
  p.poly([[14, 35], [25, 33], [26, 36], [15, 38]], '#ffffff'); p.poly([[35, 31], [46, 33], [46, 36], [35, 34]], '#ffffff');
  p.ellipse(14, 48, 4, 3, '#f09088'); p.ellipse(47, 48, 4, 3, '#f09088');
  p.poly([[10, 47], [51, 47], [45, 63], [31, 71], [16, 63]], '#c8ccd8'); p.poly([[11, 46], [50, 46], [44, 61], [31, 69], [17, 61]], '#ffffff');
  for (const [x, y, l] of [[17, 53, 7], [23, 58, 7], [30, 60, 7], [37, 58, 7], [43, 53, 7]]) p.rect(x, y, 1, l, '#d0d4e0');
  p.rect(25, 53, 12, 4, '#8c2030'); p.rect(26, 53, 10, 1, '#ffffff'); p.rect(28, 56, 6, 1, '#f07080');
  p.poly([[13, 51], [28, 47], [30, 51], [24, 54]], '#ffffff'); p.poly([[48, 51], [33, 47], [31, 51], [37, 54]], '#ffffff'); p.line(15, 52, 24, 54, '#c8ccd8'); p.line(46, 52, 37, 54, '#c8ccd8');
  p.ellipse(30, 46, 5, 4, '#d07858'); p.ellipse(30, 45, 5, 4, '#f09878'); p.rect(27, 43, 3, 2, '#ffd0b8');
}, { outline: false }).toDataURL();
