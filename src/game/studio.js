// De studio in de zwarte schuur: bar met biertap, tv-hoek, speelautomaat en een complete band. Eigen kaart, net als het huis.
import { PPM, hash, makeSprite, mix, hex } from './pix.js';
import { setup } from './house.js';
import { wood } from './art.js';
import { persian, mat } from './furniture.js';
import { houseplant } from './flora.js';

export const STUDIO_SIZE = { w: 18, h: 11.6 };
export const CAVE_W = 26.5; // de studio zelf is breder: rechts is de speelhoek met de grote aankopen (mancave.js)
export const ST = { door: [8.2, 9.8], exitY: 10.4, bar: [2.7, 6.0], seat: [6.7, 7.35], tv: [6.7, 7.2], arcade: [9.55, 4.7], piano: [11.75, 4.7], drums: [14.4, 6.3], guitar: [16.4, 7.0] };

const GLYPH = { S: '111100111001111', T: '111010010010010', U: '101101101101111', D: '110101101101110', I: '111010010010111', O: '111101101101111', B: '110101110101110', E: '111100110100111', R: '110101110101101', C: '111100100100111', F: '111100110100100' };
export function neon(p, text, x, y, c, hi, u = 1) { // buisletters met een zachte gloed
  [...text].forEach((l, n) => { const g = GLYPH[l]; for (const glow of [true, false]) for (let i = 0; i < 15; i++) if (g[i] === '1') { const a = x + (n * 4 + (i % 3)) * u, b = y + Math.floor(i / 3) * u; if (glow) p.rect(a - 1, b - 1, u + 2, u + 2, c); else p.rect(a, b, u, u, hi); } });
}
export function guitar(p, x, y, body, hi, { bass = false, acoustic = false } = {}) { // staand, hals omhoog
  p.rect(x + 3, y, 4, 4, '#2c1c14'); p.rect(x + 2, y + 1, 1, 1, '#e0c070'); p.rect(x + 7, y + 2, 1, 1, '#e0c070'); p.rect(x + 4, y + 4, 2, bass ? 13 : 11, '#7a4c28'); p.rect(x + 4, y + 4, 1, bass ? 13 : 11, '#d0a060');
  const b = y + (bass ? 15 : 13); p.ellipse(x + 4, b + 3, 4, 3, body); p.ellipse(x + 4, b + 9, 5, 4, body); p.ellipse(x + 3, b + 2, 2, 1, hi); p.ellipse(x + 2, b + 8, 2, 2, hi);
  if (acoustic) { p.ellipse(x + 4, b + 5, 2, 2, '#3a2010'); p.rect(x + 2, b + 10, 5, 1, '#5a3018'); } else { p.rect(x + 3, b + 2, 4, 6, '#f0ece0'); p.rect(x + 3, b + 3, 4, 1, '#30303a'); p.rect(x + 3, b + 6, 4, 1, '#30303a'); p.rect(x + 3, b + 10, 4, 1, '#d8dce8'); }
  p.rect(x + 4, y + 4, 1, b + 6 - y, 'rgba(255,255,240,0.35)');
}
const wall = () => makeSprite(392, 42, (p, W, H) => {
  for (let y = 4; y < H; y++) for (let x = 0; x < W; x++) { // donkerblauwe planken met houten lambrisering
    const low = y > 27, l = low ? x % 8 : (y - 4) % 6, n = hash(low ? x >> 3 : x >> 5, low ? 1 : (y - 4) / 6 | 0, 5) * 0.16;
    p.px(x, y, mix(hex(low ? '#8a5834' : '#3f5068'), l === 0 ? [16, 16, 28] : [220, 220, 210], l === 0 ? 0.4 : l === 1 ? 0.12 + n * 0.4 : n * 0.5));
  }
  p.rect(0, 26, W, 2, '#c08850'); p.rect(0, 26, W, 1, '#e8b87c'); p.rect(0, H - 4, W, 3, '#54321e'); p.rect(0, H - 4, W, 1, '#9c6a40'); p.rect(0, H - 1, W, 1, '#24161a');
  // bar: twee planken flessen en glazen, neon erboven
  neon(p, 'BIER', 18, 7, '#a85818', '#ffd860');
  for (const y of [21, 32]) { p.rect(3, y, 48, 2, '#b07840'); p.rect(3, y, 48, 1, '#e8b87c'); p.rect(3, y + 2, 48, 1, '#1c1820'); }
  for (let i = 0; i < 11; i++) { const c = ['#4a8c48', '#a8642c', '#d8b04c', '#7a3040', '#58a0b8'][i % 5], x = 5 + i * 4; p.rect(x, 17, 3, 4, c); p.rect(x + 1, 15, 1, 2, c); p.px(x, 17, '#ffffff'); if (i < 9) { p.rect(x + 1, 27, 3, 5, '#c8dce4'); p.rect(x + 1, 28, 3, 4, i % 2 ? '#f0b838' : '#a8c4d0'); p.px(x + 1, 27, '#ffffff'); } }
  // gouden platen
  for (const [x, c] of [[122, '#e8b838'], [122 + 17, '#c8ccd8']]) { p.rect(x, 7, 14, 15, '#1c1a20'); p.rect(x + 1, 8, 12, 13, '#f4ecd8'); p.ellipse(x + 7, 14, 4, 4, c); p.ellipse(x + 7, 14, 1, 1, '#a02828'); p.px(x + 5, 12, '#ffffff'); }
  neon(p, 'STUDIO', 159, 8, '#a02878', '#ffa8e0');
  // gitaren aan de muur
  for (const [x, a, b, o] of [[190, '#c82c2c', '#ff7860', {}], [206, '#d88828', '#ffd070', {}], [222, '#e8e4d8', '#ffffff', {}], [238, '#2c68b0', '#78b8f0', { bass: true }]]) { p.rect(x + 2, 5, 5, 2, '#1c1a20'); guitar(p, x, 7 - (o.bass ? 1 : 0), a, b, o); }
  neon(p, 'SCORE', 326, 8, '#1868a0', '#a0f0ff'); // boven de speelhoek
}, { outline: false });
export const PROGS = 4;
export function tvPic(p, k, f, w, h) { // wat er op tv is: voetbal, natuurfilm, kookprogramma, weerbericht (w x h pixels)
  if (k === 0) { p.rect(0, 0, w, h, '#4ca840'); for (let x = 0; x < w; x += 10) p.rect(x, 0, 5, h, '#5cb84c'); p.rect(w >> 1, 0, 1, h, '#e8ffe0'); p.ellipse(w >> 1, h >> 1, 4, 3, '#e8ffe0'); p.ellipse(w >> 1, h >> 1, 3, 2, '#54b048'); for (let i = 0; i < 7; i++) { const x = 4 + ((i * 11 + f * (i % 2 ? 1 : -1) + 99) % (w - 8)), y = 3 + (i * 7) % (h - 8); p.rect(x, y, 2, 2, i % 2 ? '#f07820' : '#f4f4ff'); p.rect(x, y + 2, 2, 2, '#202840'); } p.rect(6 + (f * 3) % (w - 12), 6 + (f * 2) % (h - 10), 2, 2, '#ffffff'); }
  else if (k === 1) { p.rect(0, 0, w, h, '#58b0e0'); p.rect(0, h * 0.55, w, h, '#2860a0'); p.ellipse(w * 0.75, 5, 3, 3, '#ffe880'); const y = h * 0.6 - Math.abs(Math.sin(f * 0.35)) * 8, x = (f * 1.4) % (w + 14) - 7; p.ellipse(x, y, 6, 3, '#38507c'); p.ellipse(x + 1, y + 1, 4, 1, '#c8d8e8'); p.poly([[x - 5, y], [x - 9, y - 3], [x - 8, y + 2]], '#38507c'); for (let i = 0; i < w; i += 6) p.rect(i + (f >> 1) % 6, h * 0.62 + (i % 4), 3, 1, '#78b8e8'); }
  else if (k === 2) { p.rect(0, 0, w, h, '#f0dcb8'); p.rect(0, h - 6, w, 6, '#a86838'); p.rect(w * 0.3, 3, 10, 5, '#ffffff'); p.rect(w * 0.3 + 1, 8, 8, 7, '#f0b890'); p.rect(w * 0.3 - 1, 15, 12, 8, '#ffffff'); p.rect(w * 0.3 + 2, 10, 1, 2, '#302028'); p.rect(w * 0.3 + 6, 10, 1, 2, '#302028'); p.ellipse(w * 0.72, h - 7, 7, 3, '#404858'); for (let i = 0; i < 3; i++) p.rect(w * 0.6 + i * 4, h - 13 - Math.abs(Math.sin(f * 0.5 + i)) * 5, 3, 2, ['#e84030', '#58a840', '#f0b030'][i]); }
  else { p.rect(0, 0, w, h, '#3870b8'); p.poly([[8, 4], [w * 0.5, 2], [w * 0.55, h * 0.5], [w * 0.4, h - 3], [10, h - 6]], '#68b858'); for (const [x, y, s] of [[12, 7, f], [w * 0.36, 11, f + 5]]) { p.ellipse(x, y, 3, 3, (s >> 2) % 2 ? '#ffe050' : '#ffc030'); } p.rect(w * 0.72, 6, 6, 5, '#f0b890'); p.rect(w * 0.72, 4, 6, 2, '#a86030'); p.rect(w * 0.72 - 1, 11, 8, h - 11, '#c83058'); p.rect(w * 0.72 - 6 + (f >> 2) % 2, 12, 6, 2, '#f0b890'); }
}
const tv = (k, f) => makeSprite(52, 30, (p, w, h, c) => { p.rect(0, 0, 52, 30, '#16181e'); p.rect(0, 0, 52, 1, '#545a68'); c.save(); c.beginPath(); c.rect(2, 2, 48, 25); c.clip(); c.translate(2, 2); if (k < 0) { p.rect(0, 0, 48, 25, '#242a36'); p.poly([[8, 0], [18, 0], [4, 25], [-6, 25]], '#343c4c'); } else { tvPic(p, k, f, 48, 25); } c.restore(); p.rect(24, 28, 4, 1, k < 0 ? '#c83030' : '#58e058'); });
const tvBench = () => makeSprite(56, 16, (p) => { wood(p, 0, 0, 56, 6, '#a87444', { plank: 6 }); p.rect(0, 0, 56, 1, '#e0b078'); p.rect(0, 6, 56, 9, '#24262e'); for (const x of [2, 20, 38]) p.rect(x, 7, 16, 6, '#34384a'); p.rect(4, 8, 12, 4, '#14161c'); p.rect(5, 9, 6, 2, '#e8e8f0'); p.px(13, 10, '#58b0ff'); p.rect(24, 1, 9, 3, '#e8e8f0'); p.rect(24, 3, 9, 1, '#a0a4b4'); p.rect(40, 1, 6, 3, '#30343e'); p.px(41, 2, '#e84838'); p.px(44, 2, '#58c848'); p.rect(2, 15, 3, 1, '#14161c'); p.rect(51, 15, 3, 1, '#14161c'); });
const sofaBack = () => makeSprite(56, 24, (p) => { // gezien van achteren, de zitting ligt aan de tv-kant
  const c = '#9c5630', d = '#6c381e', l = '#c87c4c'; p.rect(4, 0, 48, 8, d); for (const x of [6, 22, 38]) { p.rect(x, 0, 13, 7, c); p.rect(x, 0, 13, 1, l); } p.rect(0, 2, 7, 21, c); p.rect(49, 2, 7, 21, c); p.rect(0, 2, 7, 2, l); p.rect(49, 2, 7, 2, l);
  p.rect(5, 7, 46, 15, c); p.rect(5, 7, 46, 2, l); p.rect(5, 19, 46, 3, d); for (const x of [18, 36]) p.rect(x, 9, 1, 10, d); for (let x = 9; x < 50; x += 9) p.px(x, 12, l); p.rect(3, 23, 4, 1, '#2c1810'); p.rect(49, 23, 4, 1, '#2c1810');
  p.rect(40, 4, 9, 9, '#f0c050'); p.rect(40, 4, 9, 1, '#ffe8a0'); p.rect(42, 7, 5, 1, '#c88828'); p.rect(42, 10, 5, 1, '#c88828');
});
const table = () => makeSprite(26, 12, (p) => { wood(p, 0, 0, 26, 7, '#b88450', { plank: 4 }); p.rect(0, 0, 26, 1, '#f0c890'); p.rect(0, 7, 26, 2, '#6c4424'); p.rect(2, 9, 2, 3, '#4a2c18'); p.rect(22, 9, 2, 3, '#4a2c18'); p.rect(4, 2, 8, 3, '#2c303c'); p.rect(3, 3, 3, 3, '#2c303c'); p.rect(10, 3, 3, 3, '#2c303c'); p.px(5, 3, '#a0a8b8'); p.px(10, 3, '#e84838'); p.rect(17, 1, 5, 4, '#e84838'); p.rect(17, 0, 5, 1, '#ffe8a0'); });
const arcade = (f) => makeSprite(22, 42, (p) => {
  p.rect(1, 0, 20, 41, '#7c2c98'); p.rect(1, 0, 3, 41, '#a84cc8'); p.rect(18, 0, 3, 41, '#501c68'); p.rect(2, 1, 18, 7, f % 2 ? '#ffd840' : '#ffb028'); p.rect(2, 1, 18, 1, '#fff8c0'); for (const [x, w] of [[4, 2], [7, 3], [11, 2], [14, 4]]) p.rect(x, 3, w, 3, '#c02868');
  p.rect(3, 9, 16, 14, '#14121c'); p.rect(4, 10, 14, 12, '#58c0f0'); p.rect(4, 18, 14, 4, '#58b840'); p.rect(4 + (12 - (f * 2) % 13), 16, 2, 3, '#a86838'); const j = [0, 2, 3, 2, 0, 0][f % 6]; p.rect(6, 15 - j, 3, 3, '#ffffff'); p.px(8, 14 - j, '#e83030'); p.px(9, 16 - j, '#f0a020');
  p.poly([[1, 24], [21, 24], [22, 30], [0, 30]], '#34384a'); p.rect(0, 24, 22, 1, '#707890'); p.rect(5, 24, 1, 3, '#d0d4e0'); p.rect(4, 23, 3, 2, '#e83030'); p.rect(12, 26, 2, 2, '#ffd840'); p.rect(16, 26, 2, 2, '#58d058');
  p.rect(3, 31, 16, 9, '#5c2078'); p.rect(9, 33, 4, 4, '#d8b050'); p.rect(10, 34, 2, 1, '#201018'); p.poly([[4, 40], [8, 33], [8, 40]], '#f058a8');
});
const bar = () => makeSprite(54, 38, (p) => {
  // tapzuil met drie kranen
  p.rect(20, 6, 3, 10, '#c89838'); p.rect(31, 6, 3, 10, '#c89838'); p.rect(14, 3, 26, 5, '#e8b848'); p.rect(14, 3, 26, 1, '#fff4b8'); p.rect(14, 7, 26, 1, '#9c6c20'); [[17, '#e84030'], [26, '#f4f0e0'], [35, '#48a048']].forEach(([x, c]) => { p.rect(x, -1, 2, 5, c); p.rect(x, 8, 2, 3, '#e8ecf4'); });
  p.rect(25, 11, 5, 6, '#f0a828'); p.rect(25, 10, 5, 2, '#ffffff'); p.rect(30, 12, 2, 3, '#e8f0f4');
  wood(p, 0, 16, 54, 7, '#b0743c', { plank: 7 }); p.rect(0, 16, 54, 1, '#f4c890'); p.rect(0, 22, 54, 2, '#5c3418');
  for (let x = 1; x < 53; x++) p.rect(x, 24, 1, 13, x % 9 === 0 ? '#3c2010' : x % 9 === 1 ? '#a0683c' : '#80502c'); p.rect(1, 24, 52, 1, '#3c2010'); p.rect(0, 33, 54, 1, '#e8b848');
  p.ellipse(27, 29, 5, 3, '#e8b848'); p.ellipse(27, 29, 3, 1, '#7a3018'); p.rect(4, 13, 4, 4, '#c8dce4'); p.rect(9, 13, 4, 4, '#c8dce4'); p.rect(4, 13, 1, 4, '#ffffff'); p.rect(42, 14, 8, 2, '#c83830'); p.rect(42, 14, 8, 1, '#f07860');
});
const stool = () => makeSprite(11, 15, (p) => { p.ellipse(5, 3, 5, 2, '#5c1c20'); p.ellipse(5, 2, 5, 2, '#c03838'); p.rect(2, 1, 4, 1, '#f07868'); p.rect(4, 5, 3, 8, '#9ca4b4'); p.rect(4, 5, 1, 8, '#e8ecf4'); p.rect(1, 13, 9, 2, '#5c6474'); });
const piano = () => makeSprite(38, 36, (p) => {
  p.rect(0, 0, 38, 35, '#5a2c1c'); p.rect(0, 0, 38, 3, '#8c4c30'); p.rect(0, 0, 38, 1, '#c88058'); p.rect(3, 5, 14, 10, '#6c3824'); p.rect(21, 5, 14, 10, '#6c3824'); p.rect(3, 5, 14, 1, '#8c4c30'); p.rect(21, 5, 14, 1, '#8c4c30');
  p.rect(13, 7, 12, 9, '#fffaf0'); p.rect(19, 7, 1, 9, '#c8bca8'); for (const y of [9, 11, 13]) { p.rect(14, y, 4, 1, '#504858'); p.rect(21, y, 3, 1, '#504858'); }
  p.rect(-1, 17, 40, 8, '#7a4028'); p.rect(-1, 17, 40, 1, '#b87048'); p.rect(2, 18, 34, 5, '#ffffff'); for (let x = 2; x < 36; x += 2) p.rect(x, 18, 1, 5, '#d0ccd8'); for (let x = 3; x < 35; x += 4) p.rect(x, 18, 2, 3, '#1c1820'); p.rect(-1, 24, 40, 1, '#30140c');
  p.rect(2, 26, 34, 8, '#48221a'); p.rect(17, 32, 1, 2, '#e8b848'); p.rect(20, 32, 1, 2, '#e8b848'); for (const x of [3, 33]) { p.rect(x, -3, 2, 4, '#fff4d0'); p.px(x, -4, '#ffb030'); }
});
const drums = () => makeSprite(48, 38, (p) => {
  const c = '#c02c34', d = '#7c1824', l = '#f06858', drum = (x, y, w, h) => { p.rect(x - w, y, w * 2 + 1, h, c); p.rect(x - w, y, 2, h, l); p.rect(x + w - 2, y, 3, h, d); p.ellipse(x, y + h, w, 2, d); p.ellipse(x, y, w, 2, '#d8dce8'); p.ellipse(x, y, w - 1, 1, '#ffffff'); for (const q of [-w + 2, w - 3]) p.rect(x + q, y + 2, 1, h - 2, '#e8ecf4'); };
  for (const [x, y, h] of [[4, 11, 26], [44, 7, 30], [9, 5, 28]]) { p.rect(x, y, 1, h, '#a0a8b8'); p.line(x, y + h - 5, x - 4, y + h, '#a0a8b8'); p.line(x, y + h - 5, x + 4, y + h, '#a0a8b8'); }
  p.ellipse(4, 11, 6, 1, '#d8a030'); p.ellipse(4, 10, 6, 1, '#ffe070'); p.ellipse(43, 6, 7, 2, '#c89028'); p.ellipse(43, 5, 6, 1, '#ffe070'); p.ellipse(10, 4, 7, 1, '#ffe070'); p.ellipse(10, 5, 6, 0, '#c89028');
  drum(17, 9, 6, 6); drum(30, 9, 6, 6); drum(41, 21, 6, 12); drum(7, 20, 6, 5);
  p.ellipse(24, 26, 12, 11, d); p.ellipse(24, 26, 11, 10, c); p.ellipse(24, 26, 9, 9, '#f4f0e4'); p.ellipse(22, 24, 5, 4, '#ffffff'); for (const [x, y, w, h] of [[21, 21, 2, 10], [21, 21, 7, 2], [21, 25, 5, 2]]) p.rect(x, y, w, h, '#20202c');
});
const amp = (c = '#24262e') => makeSprite(20, 22, (p) => { p.rect(0, 0, 20, 21, c); p.rect(0, 0, 20, 1, '#5c6070'); p.rect(1, 2, 18, 4, '#d0a848'); for (let x = 3; x < 17; x += 3) p.rect(x, 3, 2, 2, '#20202a'); p.px(17, 3, '#ff4030'); for (let y = 7; y < 20; y++) for (let x = 1; x < 19; x++) p.px(x, y, (x + y) % 2 ? '#50463c' : '#6c6050'); p.rect(3, 9, 5, 1, '#f4f0e4'); p.rect(7, 0, 6, 1, '#a0a8b8'); });
const stand = (a, b, o) => makeSprite(12, 30, (p) => { p.line(1, 29, 5, 19, '#50586c'); p.line(10, 29, 6, 19, '#50586c'); guitar(p, 1, 1, a, b, o); });
const mic = () => makeSprite(10, 28, (p) => { p.rect(4, 5, 1, 21, '#a0a8b8'); p.rect(2, 1, 5, 4, '#50586c'); p.rect(3, 1, 2, 1, '#e8ecf4'); p.rect(1, 26, 8, 2, '#30343e'); });

export function buildStudio(f) {
  const { room, build, pass, put, add, decal, label } = setup(f);
  const r = room('Studio', [1, 3.5, 25.5, 10.1], 'darkwood', 'studio', wall()); build();
  pass([ST.door[0], 10.1, ST.door[1], 10.6], r, 'oakPale', false); label('Tuin', 9, 10.85);
  const props = f.props = { plants: [] };
  // bar links
  put(bar(), 2.7, 5.7, null); f.block([1, 3.5, 4.4, 5.7]); put(stool(), 1.8, 6.6, 0.5, 0.35); put(stool(), 3.65, 6.6, 0.5, 0.35);
  // tv-hoek
  decal(persian(4.4, 3.2, '#5c7c94', '#2c4460', '#d8d4c4', 7), 4.5, 4.9);
  props.tv = { e: add(tv(-1, 0), 6.7, 3.15, null, { base: 3.6 }), off: tv(-1, 0), on: Array.from({ length: PROGS }, (_, k) => Array.from({ length: 24 }, (_, i) => tv(k, i * 2))) };
  put(tvBench(), 6.7, 4.3, 3.5, 0.8); put(table(), 6.7, 6.0, 1.6, 0.4); put(sofaBack(), 6.7, 8.2, 3.5, 1.0);
  // speelautomaat
  props.arcade = { e: put(arcade(0), 9.55, 4.4, 1.3, 0.9), frames: Array.from({ length: 13 }, (_, i) => arcade(i)) };
  // band rechts
  decal(persian(5.2, 3.0, '#a04848', '#54202c', '#e8c8a0', 4), 11.75, 4.75);
  put(piano(), 11.75, 4.3, 2.4, 0.8); put(amp(), 13.75, 4.3, 1.2, 0.8); put(amp('#4c3024'), 15.7, 4.3, 1.2, 0.8);
  props.drums = put(drums(), 14.4, 6.4, 2.8, 1.5); props.gitaar = put(stand('#c82c2c', '#ff7860', {}), 16.4, 6.6, 0.6, 0.35); put(stand('#d89848', '#ffd890', { acoustic: true }), 16.4, 8.3, 0.6, 0.35); put(mic(), 13.1, 7.5, 0.4, 0.25);
  put(houseplant('tall', 41, 1.0), 1.7, 9.8, 0.6, 0.35); decal(mat(26, 10, '#5c4a40'), 8.2, 9.4);
  decal(persian(5.6, 3.4, '#4c5c8c', '#28305c', '#d8c8a0', 9), 20.2, 6.9); // hier komt de pooltafel
  // warm licht van de bar en roze gloed van het neon op de vloer
  const c = document.createElement('canvas'); c.width = f.w; c.height = f.h; f.glow = c; const x = c.getContext('2d');
  for (const [gx, gy, rad, col] of [[2.7, 6.2, 3, '255,190,80'], [11.8, 5.2, 3, '255,110,200'], [15.2, 6.4, 3, '255,200,130'], [6.7, 6.2, 3, '110,180,255'], [20.2, 6.8, 3.6, '255,214,140']]) { const g = x.createRadialGradient(gx * PPM, gy * PPM, 0, gx * PPM, gy * PPM, rad * PPM); g.addColorStop(0, `rgba(${col},0.22)`); g.addColorStop(1, `rgba(${col},0)`); x.fillStyle = g; x.fillRect(0, 0, f.w, f.h); }
}

// kraampje met gestreepte luifel op de oprit: hier zit nu de winkel
export const stall = () => makeSprite(34, 38, (p) => {
  p.rect(1, 6, 2, 32, '#8a5a30'); p.rect(31, 6, 2, 32, '#8a5a30'); p.rect(3, 11, 28, 12, '#5a3a24'); for (let x = 0; x < 34; x++) { const c = (x >> 2) % 2; p.rect(x, 0, 1, 9, c ? '#f8f0e0' : '#d84038'); p.rect(x, 0, 1, 1, c ? '#ffffff' : '#f88070'); p.rect(x, 9, 1, 2 - ((x % 4 === 0 || x % 4 === 3) ? 1 : 0), c ? '#d0c4b0' : '#9c2828'); }
  ['#e88a34', '#7cc04c', '#d84838', '#f0b030', '#e8506a'].forEach((c, i) => { p.rect(4 + i * 5, 14, 4, 6, '#f0e4c4'); p.rect(5 + i * 5, 16, 2, 3, c); });
  wood(p, 0, 21, 34, 5, '#c89058', { plank: 5 }); p.rect(0, 21, 34, 1, '#f0c890'); p.rect(1, 26, 32, 11, '#9c6838'); for (let x = 5; x < 32; x += 6) p.rect(x, 26, 1, 11, '#5c3a1e');
  p.rect(10, 28, 14, 7, '#fff4d8'); p.ellipse(17, 31, 2, 2, '#e8b030'); p.px(16, 30, '#fff4a0'); p.rect(3, 19, 6, 3, '#e88030'); p.rect(25, 18, 5, 4, '#58a040');
});
// houten bord boven de schuurdeur
export const studioSign = () => makeSprite(34, 11, (p) => { p.rect(0, 0, 34, 11, '#5a3018'); p.rect(1, 1, 32, 9, '#241828'); neon(p, 'STUDIO', 5, 3, '#a02878', '#ffb0e8'); });
