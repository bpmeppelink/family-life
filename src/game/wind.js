// Wind in bomen en struiken. De stam staat stil, de kruin zwaait een paar pixels mee en losse plukjes blad ritselen.
// Elke stand wordt een keer getekend en daarna bewaard.
import { canvas, hash } from './pix.js';

export const PAD = 4;
const bron = new WeakMap(), glad = (k) => { const q = Math.max(0, Math.min(1, k)); return q * q * (3 - 2 * q); };
function stand(img, stil, zwaai, ritsel, druk) {
  let b = bron.get(img); if (!b) { b = { d: img.getContext('2d').getImageData(0, 0, img.width, img.height), l: new Map() }; bron.set(img, b); }
  const key = zwaai * 100 + ritsel * 10 + druk; if (b.l.has(key)) return b.l.get(key);
  const w = img.width, h = img.height, W = w + PAD * 2, src = new Uint32Array(b.d.data.buffer), c = canvas(W, h), g = c.getContext('2d'), o = g.createImageData(W, h), out = new Uint32Array(o.data.buffer), voet = h * (1 - stil);
  for (let y = 0; y < h; y++) {
    const dx = Math.round(zwaai * glad((voet - y) / (voet * 0.8))), los = druk && y < voet - 3;
    for (let x = 0; x < w; x++) {
      let sx = x; const a = src[y * w + x]; if (!(a >>> 24)) continue;
      // plukje blad van 4 bij 3 pixels dat net even opzij gaat; alleen binnen de kruin, zodat de rand heel blijft
      if (los) { const n = hash(x >> 2, Math.floor(y / 3), 71); if (n < druk * 0.13 && Math.floor(n * 997 + ritsel) % 4 === 0 && x > 1 && (src[y * w + x - 1] >>> 24)) sx = x - 1; }
      out[y * W + x + dx + PAD] = src[y * w + sx];
    }
  }
  g.putImageData(o, 0, 0); b.l.set(key, c); return c;
}
// een windvlaag trekt van links naar rechts door de tuin, dus bomen naast elkaar bewegen vlak na elkaar
export function waai(img, stil, x, y, golf, wind, simpel) {
  const f = golf - x * 0.011 - y * 0.005, groot = Math.min(1, 0.35 + img.height / 90), vlaag = 0.55 + 0.45 * Math.sin(f * 0.31);
  const zwaai = Math.round((wind * 1.5 * vlaag + Math.sin(f) * (0.3 + wind * 1.3 * vlaag) + Math.sin(f * 2.1 + 1) * 0.25 * wind) * groot);
  const druk = simpel ? 0 : wind * vlaag > 0.42 ? 2 : wind > 0.2 ? 1 : 0;
  return stand(img, stil, Math.max(-2, Math.min(PAD - 1, zwaai)), druk ? Math.floor(golf * 2.2 + x * 0.1) & 3 : 0, druk);
}
