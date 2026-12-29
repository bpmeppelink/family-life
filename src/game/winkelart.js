// Wat je in de winkel koopt, getekend door scripts/winkel.py: groot voor in de winkel en op ware grootte voor in de wereld.
import wereld from '../images/winkel/wereld.webp';
import mancave from '../images/winkel/mancave.webp';
import { canvas } from './pix.js';
const files = import.meta.glob(['../images/winkel/*.webp', '!../images/winkel/wereld.webp', '!../images/winkel/mancave.webp'], { eager: true, import: 'default' });
export const winkel = (k) => `${files[`../images/winkel/${k}.webp`]}#fijn`; // #fijn: deze plaatjes worden vloeiend verkleind (ui.js)
export const zaadje = (k) => winkel(`zaad-${k}`);

const PLEK = { molentje: [0, 0, 18, 30], bloembak: [18, 0, 26, 19], vogelbad: [44, 0, 22, 24], vlaggetjes: [66, 0, 86, 17], lampionnen: [152, 0, 46, 28], sproeier: [198, 0, 16, 17], maaier: [214, 0, 22, 15], maaierL: [0, 30, 22, 15], kas: [22, 30, 44, 60], eend: [66, 30, 11, 10], kuipA: [77, 30, 56, 42], kuipV: [133, 30, 56, 42], water0: [189, 30, 56, 42], water1: [0, 90, 56, 42], water2: [56, 90, 56, 42], water3: [112, 90, 56, 42], water4: [168, 90, 56, 42], water5: [0, 132, 56, 42], oven0: [56, 132, 28, 40], oven1: [84, 132, 28, 40], oven2: [112, 132, 28, 40], bal0: [140, 132, 20, 29], bal1: [160, 132, 20, 29], bal2: [180, 132, 20, 29], bal3: [200, 132, 20, 29], wit0: [220, 132, 15, 15], wit1: [235, 132, 15, 15], wit2: [0, 174, 15, 15], bruin0: [15, 174, 15, 15], bruin1: [30, 174, 15, 15], bruin2: [45, 174, 15, 15], zwart0: [60, 174, 15, 15], zwart1: [75, 174, 15, 15], zwart2: [90, 174, 15, 15] };
// een vel met losse tekeningen: geeft per naam een canvas op de goede maat; zolang het plaatje nog laadt is het leeg en daarna wordt het vanzelf gevuld
const vel = (src, plek) => {
  const V = typeof Image === 'undefined' ? null : Object.assign(new Image(), { src }), made = {}, wacht = []; if (V) V.addEventListener('load', () => wacht.splice(0).forEach((f) => f()));
  return (k) => made[k] ||= (() => { const [x, y, w, h] = plek[k], c = canvas(w, h), teken = () => c.getContext('2d').drawImage(V, x, y, w, h, 0, 0, w, h); if (V && V.complete && V.naturalWidth) teken(); else wacht.push(teken); return c; })();
};
export const ding = vel(wereld, PLEK);
// voor in de mancave (scripts/mancave.py)
export const cave = vel(mancave, { dartbord: [0, 0, 38, 24], massagestoel: [38, 0, 34, 38], pooltafel: [72, 0, 60, 40], motor: [132, 0, 54, 34], popcorn0: [186, 0, 26, 42], popcorn1: [212, 0, 26, 42], popcorn2: [0, 42, 26, 42], flipperkast0: [26, 42, 28, 46], flipperkast1: [54, 42, 28, 46], jukebox0: [82, 42, 30, 44], jukebox1: [112, 42, 30, 44], jukebox2: [142, 42, 30, 44], jukebox3: [172, 42, 30, 44], jukebox4: [202, 42, 30, 44], aquarium0: [0, 88, 46, 38], aquarium1: [46, 88, 46, 38], aquarium2: [92, 88, 46, 38], aquarium3: [138, 88, 46, 38] });

// het kraampje op de oprit (scripts/kraam.py)
import kraampje from '../images/winkel/kraam.webp';
export const kraam = () => { const c = canvas(50, 50), im = new Image(); im.onload = () => c.getContext('2d').drawImage(im, 0, 0); im.src = kraampje; return c; };
