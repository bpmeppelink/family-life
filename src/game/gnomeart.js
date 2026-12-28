// Tekeningen van de tuinkabouter: gewoon van steen en wakker. De portretten staan in src/images.
import { makeSprite } from './pix.js';

// look: open, dicht, lodderig (na de spacecake); talk = mond open; wave = zwaaiend armpje
// c = kleuren: muts, glans, baard (null = geen), jas; en verder: dik (met een broodje), blos, bier, joint, vlechten of een bloem
const BERTUS = { hat: '#d83028', hi: '#ff7060', beard: null, coat: '#3a68b8', dik: true };
export const drawGnome = (p, { look = 'open', talk = false, wave = false, c = BERTUS } = {}) => {
  p.poly([[5, 0], [9, 6], [1, 6]], c.hat); p.rect(4, 2, 1, 4, c.hi); p.rect(2, 6, 7, 3, '#f4c09a');
  const eye = look === 'dicht' ? '#b87850' : '#1c1626'; p.px(3, 7, eye); p.px(7, 7, eye);
  if (look === 'lodderig') { p.px(3, 6, '#d08860'); p.px(7, 6, '#d08860'); p.px(4, 7, '#f06070'); p.px(8, 7, '#f06070'); } else if (wave || talk) p.rect(5, 7, 1, 1, '#f08878');
  p.rect(2, 9, 7, 6, c.coat); if (c.beard) { p.rect(2, 8, 7, 4, c.beard); p.rect(3, 12, 5, 2, c.beard); } else p.rect(3, 9, 5, 1, '#f4c09a');
  if (c.dik) { p.rect(1, 7, 9, 3, '#f4c09a'); p.rect(2, 10, 7, 1, '#d89870'); p.px(1, 6, '#e8e8f0'); p.px(9, 6, '#e8e8f0'); p.px(2, 8, '#f09888'); p.px(8, 8, '#f09888'); p.px(3, 7, eye); p.px(7, 7, eye); p.rect(4, 9, 3, 1, '#c06858'); p.rect(1, 11, 9, 4, c.coat); p.rect(3, 12, 2, 1, '#6c98dc'); }
  if (c.blos) { p.px(2, 8, '#f07868'); p.px(8, 8, '#f07868'); p.px(5, 8, '#f07868'); }
  if (c.braid) { p.rect(1, 7, 1, 6, c.braid); p.rect(9, 7, 1, 6, c.braid); } if (c.bloem) { p.rect(0, 5, 3, 1, '#ffb8e0'); p.rect(1, 4, 1, 3, '#ffb8e0'); p.px(1, 5, '#ffe060'); }
  if (talk) p.rect(4, 9, 3, c.dik ? 1 : 2, '#a02838');
  if (c.joint) { p.rect(7, 9, 3, 1, '#fff8e8'); p.px(10, 9, '#ff7030'); p.px(11, 7, '#c8c8d0'); p.px(10, 5, '#c8c8d0'); if (look !== 'dicht') { p.px(3, 8, '#f08890'); p.px(7, 8, '#f08890'); } }
  p.rect(1, 10, 1, 4, c.coat); if (wave) { p.rect(9, 9, 1, 2, c.coat); p.rect(10, 7, 1, 2, c.coat); p.rect(10, 5, 2, 2, '#f4c09a'); } else p.rect(9, 10, 1, 4, c.coat);
  p.rect(2, 12, 1, 3, c.coat); p.rect(8, 12, 1, 3, c.coat); p.rect(3, 14, 5, 1, c.coat); p.rect(2, 15, 3, 1, '#4a3426'); p.rect(6, 15, 3, 1, '#4a3426');
  if (c.dik) { p.rect(0, 11, 1, 3, c.coat); if (!wave) p.rect(10, 11, 1, 3, c.coat); p.rect(0, 10, 3, 2, '#e0a050'); p.rect(0, 10, 2, 1, '#f8d890'); p.px(0, 12, '#f4c09a'); }
  if (c.bier && !wave) { p.rect(8, 11, 3, 3, '#f0a828'); p.rect(8, 10, 3, 1, '#fffdf4'); p.px(11, 12, '#d8e8f0'); }
};
export const gnome = (o) => makeSprite(12, 16, (p) => drawGnome(p, o));

// de stamgasten van de kabouterkroeg
export const PEOPLE = {
  Bertus: BERTUS,
  Toon: { hat: '#2c8c48', hi: '#80d890', beard: '#9c602c', coat: '#7a4a28', blos: true, bier: true },
  Knor: { hat: '#7c5ca8', hi: '#b89ae0', beard: '#d0d0c8', coat: '#50586c', joint: true },
  Sjaan: { hat: '#e85898', hi: '#ffb0d0', beard: null, braid: '#f0c040', coat: '#2c8890', bloem: true },
  Kees: { hat: '#e8a020', hi: '#ffe070', beard: '#b04c28', coat: '#a83830' },
};
// de gouden puntmuts op het hoofd van Hans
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
