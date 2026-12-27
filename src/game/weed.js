// De wietplanten van buurman Manny: vier vaste planten in de linkerbak. Het blad is het herkenningspunt.
import { makeSprite, PPM } from './pix.js';
import { BEDS } from './garden.js';

const D = '#0f3a1c', G = '#2f9038', L = '#6cc850', H = '#a4e070';
// het blad staat met de hand uitgetekend: zeven losse, spitse vingers, zodat je het meteen herkent
const SMALL = ['......G......', '......G......', '..G...G...G..', '..GG..G..GG..', '...GG.G.GG...', 'G...G.G.G...G', '.GGG.GLG.GGG.', '...GGLLLGG...', '..GG..G..GG..', '......s......'];
const BIG = ['.......G.......', '.......G.......', '..G...GLG...G..', '..GG..GLG..GG..', '...LG.GLG.GL...', '...GLG.L.GLG...', 'G...GL.L.LG...G', '.GLL.GGLGG.LLG.', '..GGLLLLLLLGG..', '....GGLLLGG....', '..GLG.GsG.GLG..', '.GG....s....GG.', '.......s.......', '.......s.......'];
// x, y = het midden onderin het blad
function leaf(p, x, y, { big = false, c = G, hi = L, edge = D } = {}) {
  const M = big ? BIG : SMALL, w = M[0].length, x0 = x - (w >> 1), y0 = y - M.length + 1;
  const each = (fn) => M.forEach((row, j) => { for (let i = 0; i < w; i++) if (row[i] !== '.') fn(x0 + i, y0 + j, row[i]); });
  if (edge) each((a, b) => { p.rect(a - 1, b, 3, 1, edge); p.rect(a, b - 1, 1, 3, edge); });
  each((a, b, k) => p.px(a, b, k === 'L' ? hi : k === 's' ? '#8cb048' : c));
}
const BRIGHT = { c: '#48b040', hi: '#a0e868' };
export const weedPlant = (st) => makeSprite(24, st > 4 ? 50 : 38, (p) => { // 5 en 6: na een bui nog groter, eerst zonder en dan met toppen
  const b = st > 4 ? 48 : 36, h = [8, 14, 22, 28, 30, 40, 42][st]; p.rect(11, b - h, 2, h, '#6a8a38'); p.rect(11, b - h, 1, h, '#9cc058');
  // weinig, maar grote bladeren: zo blijft de vorm van elk blad te zien
  const lv = [[[11, 3, 1]], [[11, 8, 1]], [[7, 3], [15, 9], [11, 14, 1]], [[11, 4], [11, 19, 2]], [[11, 4], [11, 18, 2]], [[11, 4], [11, 17, 2], [11, 30, 2]], [[11, 4], [11, 17, 2], [11, 30, 2]]][st];
  for (const [x, y, top] of lv) leaf(p, x, b - y, { ...(top ? BRIGHT : {}), big: st > 2 });
  if (st === 4 || st === 6) for (const [x, y, k] of st === 6 ? [[11, b - 43, 5], [4, b - 23, 3], [18, b - 23, 3]] : [[11, b - 32, 4]]) { p.ellipse(x, y + 1, 3, k + 1, D); p.ellipse(x, y, 2, k, H); p.rect(x - 1, y - k + 1, 1, k, '#e0f8b0'); for (const [a, c] of [[-2, -1], [2, 1], [-1, 2], [1, -3]]) p.px(x + a, y + c, '#f08838'); } // rijpe toppen
}, { outline: false });
export const weedIcon = (p) => leaf(p, 8, 14, { big: true, ...BRIGHT, edge: null });
export const weedSign = () => makeSprite(21, 42, (p) => { p.rect(9, 18, 3, 24, '#8a5a30'); p.rect(9, 18, 1, 24, '#b88050'); p.rect(0, 0, 21, 19, '#7a4a28'); p.rect(1, 1, 19, 17, '#f0dcb0'); leaf(p, 10, 16, { big: true, c: '#207030', hi: '#48a840', edge: null }); });
export const WEED_BED = BEDS[2];
export const isWeedTile = (tx, ty) => tx >= WEED_BED[0] && tx < WEED_BED[0] + 2 && ty >= WEED_BED[1] && ty < WEED_BED[1] + 2;
// de bak hoort altijd vol met vier planten te staan; stond er iets anders, dan krijg je de zaadjes terug
export function fillWeedBed(g) {
  let i = 0; for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++, i++) {
    const tx = WEED_BED[0] + x, ty = WEED_BED[1] + y, t = g.farm.get(tx, ty); if (t && t.crop === 'wiet') continue;
    if (t && t.crop) g.state.seeds[t.crop] = (g.state.seeds[t.crop] || 0) + 1;
    g.farm.tiles.set(g.farm.key(tx, ty), { tx, ty, watered: false, crop: 'wiet', age: i < 2 ? 4 : 2, sun: 0, dry: 0 });
  }
}
