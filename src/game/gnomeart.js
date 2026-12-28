// Tekeningen van de tuinkabouter: gewoon van steen, wakker, en zijn portret voor de tekstvensters.
import { makeSprite, shade } from './pix.js';

// look: open, dicht, lodderig (na de spacecake); talk = mond open; wave = zwaaiend armpje
// c = kleuren: muts, glans, baard (null = geen), jas, en vlechten of een pijp erbij
const BERTUS = { hat: '#d83028', hi: '#ff7060', beard: '#ffffff', coat: '#3a68b8' };
export const gnome = ({ look = 'open', talk = false, wave = false, c = BERTUS } = {}) => makeSprite(12, 16, (p) => {
  p.poly([[5, 0], [9, 6], [1, 6]], c.hat); p.rect(4, 2, 1, 4, c.hi); p.rect(2, 6, 7, 3, '#f4c09a');
  const eye = look === 'dicht' ? '#b87850' : '#1c1626'; p.px(3, 7, eye); p.px(7, 7, eye);
  if (look === 'lodderig') { p.px(3, 6, '#d08860'); p.px(7, 6, '#d08860'); p.px(4, 7, '#f06070'); p.px(8, 7, '#f06070'); } else if (wave || talk) p.rect(5, 7, 1, 1, '#f08878');
  p.rect(2, 9, 7, 6, c.coat); if (c.beard) { p.rect(2, 8, 7, 4, c.beard); p.rect(3, 12, 5, 2, c.beard); } else p.rect(3, 9, 5, 1, '#f4c09a');
  if (c.braid) { p.rect(1, 7, 1, 6, c.braid); p.rect(9, 7, 1, 6, c.braid); } if (c.pipe) { p.rect(8, 9, 3, 1, '#6a3a1c'); p.rect(10, 7, 2, 2, '#6a3a1c'); }
  if (talk) p.rect(4, 9, 3, 2, '#a02838');
  p.rect(1, 10, 1, 4, c.coat); if (wave) { p.rect(9, 9, 1, 2, c.coat); p.rect(10, 7, 1, 2, c.coat); p.rect(10, 5, 2, 2, '#f4c09a'); } else p.rect(9, 10, 1, 4, c.coat);
  p.rect(2, 12, 1, 3, c.coat); p.rect(8, 12, 1, 3, c.coat); p.rect(3, 14, 5, 1, c.coat); p.rect(2, 15, 3, 1, '#4a3426'); p.rect(6, 15, 3, 1, '#4a3426');
});

// groot gezicht, met de tuin erachter
export const gnomeFace = (c = BERTUS, pub = false) => makeSprite(61, 72, (p) => {
  ['#4a3a80', '#6a4898', '#9858a8', '#d070a0', '#f09890'].forEach((c, i) => p.rect(0, i * 9, 61, 9, c)); p.rect(0, 45, 61, 27, '#4a9a40');
  if (pub) { p.rect(0, 0, 61, 72, '#5c3018'); for (let x = 0; x < 61; x += 10) { p.rect(x, 0, 1, 72, '#3a1c10'); p.rect(x + 1, 0, 1, 72, '#7c4824'); } p.rect(0, 12, 61, 2, '#a86c38'); for (const [x, q] of [[2, '#4a8c48'], [8, '#c87830'], [50, '#d8b04c'], [56, '#7a3040']]) { p.rect(x, 4, 4, 8, q); p.rect(x + 1, 1, 2, 3, q); p.rect(x, 5, 1, 5, '#ffffff'); } }
  else for (let i = 0; i < 26; i++) p.rect((i * 23) % 61, 45 + (i * 11) % 14, 2, 1, i % 2 ? '#78c850' : '#2e7a34');
  if (!pub) for (const [x, y, q] of [[6, 8, '#fff4b0'], [52, 14, '#ffb8e0'], [12, 27, '#a8f0ff'], [55, 34, '#fff4b0'], [44, 4, '#a8f0ff']]) { p.rect(x - 1, y, 3, 1, q); p.rect(x, y - 1, 1, 3, q); }
  p.ellipse(30, 74, 26, 16, shade(c.coat, -0.3)); p.ellipse(30, 75, 25, 16, c.coat); p.rect(9, 65, 6, 1, shade(c.coat, 0.4));
  p.poly([[34, 1], [51, 33], [9, 33]], shade(c.hat, -0.4)); p.poly([[33, 3], [48, 32], [11, 32]], c.hat); p.poly([[32, 6], [25, 31], [14, 31]], shade(c.hat, 0.16)); p.line(31, 10, 19, 29, shade(c.hat, 0.5)); p.rect(29, 19, 9, 1, shade(c.hat, -0.3)); p.rect(33, 25, 9, 1, shade(c.hat, -0.3));
  p.ellipse(10, 40, 4, 5, '#c88058'); p.ellipse(10, 40, 3, 4, '#f0b088'); p.ellipse(50, 40, 4, 5, '#c88058'); p.ellipse(50, 40, 3, 4, '#f0b088');
  p.ellipse(30, 40, 19, 13, '#d89068'); p.ellipse(30, 39, 18, 13, '#f4c09a'); p.rect(9, 30, 43, 4, shade(c.hat, -0.2)); p.rect(9, 30, 43, 1, shade(c.hat, 0.35)); p.rect(9, 34, 43, 1, '#c88058');
  for (const x of [21, 40]) { p.ellipse(x, 40, 5, 4, '#ffffff'); p.ellipse(x, 40, 2, 3, '#3878b8'); p.rect(x - 1, 39, 3, 3, '#181424'); p.px(x, 39, '#ffffff'); p.rect(x - 5, 36, 11, 1, '#b87850'); p.px(x - 4, 42, '#f0808c'); p.px(x + 4, 41, '#f0808c'); }
  p.poly([[14, 35], [25, 33], [26, 36], [15, 38]], '#ffffff'); p.poly([[35, 31], [46, 33], [46, 36], [35, 34]], '#ffffff');
  p.ellipse(14, 48, 4, 3, '#f09088'); p.ellipse(47, 48, 4, 3, '#f09088');
  if (c.beard) {
    p.poly([[10, 47], [51, 47], [45, 63], [31, 71], [16, 63]], shade(c.beard, -0.2)); p.poly([[11, 46], [50, 46], [44, 61], [31, 69], [17, 61]], c.beard);
    for (const [x, y, l] of [[17, 53, 7], [23, 58, 7], [30, 60, 7], [37, 58, 7], [43, 53, 7]]) p.rect(x, y, 1, l, shade(c.beard, -0.16));
  }
  if (c.braid) for (const x of [6, 49]) for (let y = 40; y < 68; y += 6) { p.ellipse(x + 3, y + 3, 4, 3, shade(c.braid, -0.25)); p.ellipse(x + 3, y + 2, 3, 2, c.braid); }
  p.rect(25, 53, 12, 4, '#8c2030'); p.rect(26, 53, 10, 1, '#ffffff'); p.rect(28, 56, 6, 1, '#f07080');
  if (c.beard) { p.poly([[13, 51], [28, 47], [30, 51], [24, 54]], c.beard); p.poly([[48, 51], [33, 47], [31, 51], [37, 54]], c.beard); p.line(15, 52, 24, 54, shade(c.beard, -0.2)); p.line(46, 52, 37, 54, shade(c.beard, -0.2)); }
  p.ellipse(30, 46, 5, 4, '#d07858'); p.ellipse(30, 45, 5, 4, '#f09878'); p.rect(27, 43, 3, 2, '#ffd0b8'); if (c.pipe) { p.line(36, 55, 46, 60, '#4a2814'); p.line(36, 56, 46, 61, '#7a4824'); p.rect(44, 53, 8, 9, '#6a3a1c'); p.rect(44, 53, 8, 2, '#f08030'); p.rect(45, 56, 2, 4, '#a86838'); }
}, { outline: false }).toDataURL();

// de stamgasten van de kabouterkroeg
export const PEOPLE = {
  Bertus: BERTUS,
  Toon: { hat: '#2c8c48', hi: '#80d890', beard: '#c87838', coat: '#7a4a28' },
  Knor: { hat: '#7c5ca8', hi: '#b89ae0', beard: '#d0d0c8', coat: '#50586c', pipe: true },
  Sjaan: { hat: '#e85898', hi: '#ffb0d0', beard: null, braid: '#f0c040', coat: '#2c8890' },
  Kees: { hat: '#e8a020', hi: '#ffe070', beard: null, coat: '#a83830' },
};
// de gouden puntmuts op het hoofd van Frans
export const goldHat = () => makeSprite(14, 12, (p) => { p.poly([[7, -1], [12, 10], [2, 10]], '#c88818'); p.poly([[7, 0], [10, 9], [2, 9]], '#f8c830'); p.line(6, 3, 4, 8, '#fff4b0'); p.rect(1, 9, 12, 2, '#e8a020'); p.rect(1, 9, 12, 1, '#fff0a0'); p.px(8, 5, '#ffffff'); });
// schatkaart: n van de vijf stukken zijn al bekend, het midden met het kruis komt als laatste
export const treasureMap = (n) => makeSprite(61, 72, (p) => {
  p.rect(0, 0, 61, 72, '#4a2c1c'); for (let i = 0; i < 9; i++) p.rect(0, i * 8, 61, 1, '#5c3a26');
  p.rect(3, 3, 55, 66, '#e8cc90'); for (let i = 0; i < 40; i++) p.rect(4 + (i * 17) % 52, 4 + (i * 29) % 63, 2, 1, i % 2 ? '#d8b878' : '#f8e4b4');
  const ink = '#7a4420', r = (x, y, w, h, c = ink) => { p.rect(x, y, w, 1, c); p.rect(x, y + h - 1, w, 1, c); p.rect(x, y, 1, h, c); p.rect(x + w - 1, y, 1, h, c); };
  r(14, 13, 30, 12); p.line(14, 13, 22, 6, ink); p.line(43, 13, 35, 6, ink); p.rect(22, 6, 14, 1, ink); r(20, 18, 5, 7); r(33, 18, 5, 7); // het huis
  for (const y of [33, 42, 51]) { r(7, y, 9, 7); p.rect(9, y + 2, 5, 1, ink); p.rect(9, y + 4, 5, 1, ink); } for (let y = 27; y < 60; y += 4) p.rect(20, y, 2, 2, ink); // bakken en pad
  p.rect(48, 34, 3, 9, ink); p.ellipse(49, 30, 6, 6, ink); p.ellipse(49, 30, 5, 5, '#8cac50'); for (const [x, y] of [[46, 29], [51, 31], [49, 27]]) p.rect(x, y, 2, 2, '#f0d840'); r(8, 60, 14, 7); r(44, 52, 10, 8); p.line(44, 52, 49, 48, ink); p.line(53, 52, 49, 48, ink);
  for (const [x, y] of [[24, 56], [28, 52], [31, 48], [34, 45]]) p.rect(x, y, 2, 1, '#c83828'); p.line(36, 37, 42, 43, '#d82818'); p.line(37, 37, 43, 43, '#d82818'); p.line(42, 37, 36, 43, '#d82818'); p.line(43, 37, 37, 43, '#d82818');
  for (let y = 0; y < 72; y++) for (let x = 0; x < 61; x++) { const j = Math.sin(x * 0.9) * 1.5 + Math.sin(y * 0.7) * 1.5, k = Math.hypot(x - 38, y - 41) < 11 + j ? 4 : y < 32 + j ? (x < 30 + j ? 0 : 1) : (x < 27 + j ? 2 : 3); if (k >= n) p.px(x, y, y % 8 ? '#4a2c1c' : '#5c3a26'); }
}, { outline: false }).toDataURL();
