// De kerk van Ezinge. Het plaatje is door de maker van het spel aangeleverd; de lagen met het kapotte dak maakt scripts/kerk-dak.py.
import base from '../images/kerk/kerk.webp';
const files = import.meta.glob('../images/kerk/{dak*,zon}.webp', { eager: true, import: 'default' });

const load = (src) => { const i = new Image(); i.src = src; return i; }, IMG = {}, made = {};
if (typeof Image !== 'undefined') { IMG.kerk = load(base); for (const [f, src] of Object.entries(files)) IMG[f.split('/').pop().slice(0, -5)] = load(src); }
const CROP = [285, 38, 465, 545]; // staand stuk voor naast een tekst: de toren en het dak

// n = hoeveel van de vijf stukken dak klaar zijn; zon = er liggen zonnepanelen; wide = het hele plaatje, anders staand
export function churchPic(n, zon = false, wide = false) {
  const key = `${n}${zon}${wide}`; if (made[key]) return made[key];
  const list = [IMG.kerk, n > 1 && zon && IMG.zon, IMG[`dak${n}`]].filter(Boolean); if (!list.every((i) => i.complete && i.naturalWidth)) return base; // nog aan het laden
  const [x, y, w, h] = wide ? [0, 0, 960, 600] : CROP, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); for (const i of list) g.drawImage(i, -x, -y, 960, 600);
  return (made[key] = c.toDataURL('image/jpeg', 0.92));
}
// zoals de kerk er nu bij staat; zonder dakverhaal is het dak nog gewoon lek
export const churchNow = (s, wide) => { const d = s.dak; return churchPic(d ? d.i : 0, !!d && d.keus.dak === 'zon', wide); };
