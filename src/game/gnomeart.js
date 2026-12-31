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

// de gouden puntmuts op het hoofd van Frans
export const goldHat = () => makeSprite(14, 12, (p) => { p.poly([[7, -1], [12, 10], [2, 10]], '#c88818'); p.poly([[7, 0], [10, 9], [2, 9]], '#f8c830'); p.line(6, 3, 4, 8, '#fff4b0'); p.rect(1, 9, 12, 2, '#e8a020'); p.rect(1, 9, 12, 1, '#fff0a0'); p.px(8, 5, '#ffffff'); });
// schatkaart: n van de vijf stukken zijn al bekend, het stuk met het kruis komt als laatste (getekend door scripts/schatkaart.py)
const KAART = import.meta.glob('../images/kaart/*.webp', { eager: true, import: 'default' });
export const treasureMap = (n) => `${KAART[`../images/kaart/${n}.webp`]}#fijn`; // #fijn: vloeiend verkleind (ui.js)
