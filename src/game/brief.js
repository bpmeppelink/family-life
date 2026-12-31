// Dreigbrieven met uitgeknipte letters. De brief over de perenboom is door de maker van het spel aangeleverd en gaat over precies 200 munten.
// Elke andere tekst wordt met dezelfde soort snippers op hetzelfde papier geplakt (scripts/brief.py maakt het lege papier).
import echt from '../images/brief/perenboom.webp';
import leeg from '../images/brief/leeg.webp';
import font from '../fonts/roboto-condensed-700.woff2?url';
import { hash } from './pix.js';

export const PRIJS = 200; // dit bedrag staat op de aangeleverde brief
let paper = null; const made = {};
if (typeof Image !== 'undefined') { paper = new Image(); paper.src = leeg; new Image().src = echt; new FontFace('Knipsel', `url(${font})`).load().then((f) => document.fonts.add(f), () => {}); }
const SNIP = [['#d83030', '#fff'], ['#2f66b8', '#fff'], ['#f0bc2c', '#111'], ['#1c1c1e', '#fff'], ['#c8a878', '#111'], ['#74a8b8', '#111'], ['#7c4c2c', '#fff'], ['#dcdce4', '#111'], ['#ecdcb0', '#111'], ['#b8804c', '#111'], ['#3c9450', '#fff'], ['#e88890', '#111'], ['#e4644c', '#111']];
const ROWS = [180, 256, 328, 398, 470], LEFT = 100, RIGHT = 772;

function paste(text, z = 1) { // z = maat van de snippers; past de tekst niet, dan wordt alles iets kleiner
  if (made[text]) return made[text]; const c = document.createElement('canvas'); c.width = 864; c.height = 648; const g = c.getContext('2d'); g.drawImage(paper, 0, 0, 864, 648);
  const ready = document.fonts.check('40px Knipsel'); g.textBaseline = 'alphabetic'; g.textAlign = 'center'; let x = LEFT, row = 0, n = 0, last = -1;
  const size = (first) => (first ? 47 : 41) * z, wide = (ch, first) => { g.font = `${size(first)}px Knipsel, "Arial Narrow", sans-serif`; return g.measureText(ch).width + (ch === '.' ? 5 : 7) * z; };
  for (const word of text.split(' ')) {
    const chars = [...word], w = chars.reduce((t, ch, i) => t + wide(ch, !i), 0); if (x > LEFT && x + w > (row === 4 ? 640 : RIGHT)) { x = LEFT + hash(row, 5) * 8; row++; if (row > 4) return paste(text, z - 0.05); }
    chars.forEach((ch, i) => {
      const cw = wide(ch, !i), h = (i ? 48 : 55) * z, y = ROWS[row] + Math.round((hash(n, 3) - 0.5) * 5), dot = ch === '.'; let k = Math.floor(hash(n, 7, text.length) * SNIP.length); if (k === last) k = (k + 4) % SNIP.length; last = k; n++;
      const [bg, ink] = dot ? ['#f4eedc', '#111'] : /\d/.test(ch) ? ['#ece0c8', '#111'] : SNIP[k], j = (q) => (hash(n, q) - 0.5) * 4, top = y - h / 2, box = (dx, dy) => { g.beginPath(); g.moveTo(x + dx, top + j(11) + dy); g.lineTo(x + cw + dx, top + j(12) + dy); g.lineTo(x + cw + j(13) / 2 + dx, top + h + j(14) + dy); g.lineTo(x + j(15) / 2 + dx, top + h + j(16) + dy); g.fill(); };
      g.fillStyle = '#6c604866'; box(2, 3); g.fillStyle = bg; box(0, 0); g.font = `${size(!i)}px Knipsel, "Arial Narrow", sans-serif`; g.fillStyle = ink; g.fillText(ch, x + cw / 2, y + (i ? 15 : 17) * z); x += cw;
    }); x += 15 * z;
  }
  const url = c.toDataURL('image/jpeg', 0.92); if (ready) made[text] = url; return url;
}
// b = de brief uit het spel: n munten, pat = over Patricia, second = de tweede brief, weg = Frans heeft de afperser laten ontsnappen
export function letterPic(b) {
  if (!b.weg && !b.second && !b.pat && b.n === PRIJS) return echt; if (!paper.naturalWidth) return leeg;
  if (b.weg) return paste(`IK ZAG JE WEL ZITTEN. NU ${b.n} MUNTEN. ZELFDE BOOM. MORGEN VOOR MIDDERNACHT. EN BLIJF BINNEN.`);
  if (b.second) return paste(`DAT GING MAKKELIJK. NU ${b.n} MUNTEN. ZELFDE BOOM. VOOR MIDDERNACHT.`);
  return paste(`IK WEET ${b.pat ? 'VAN PATRICIA' : 'WAT ER ONDER JE PERENBOOM ZIT'}. ${b.n} MUNTEN ONDER DE PERENBOOM. VOOR MIDDERNACHT. ANDERS ${b.pat ? 'KRIJGT INGRID EEN FOTO' : 'HAAL IK DE SCHOP'}.`);
}
