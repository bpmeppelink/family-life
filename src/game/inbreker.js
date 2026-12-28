// De inbreker van drie uur 's nachts. De vijf houdingen zijn door de maker van het spel aangeleverd en losgeknipt met scripts/inbreker.py.
import { canvas, Pen } from './pix.js';
const files = import.meta.glob('../images/inbreker/*.webp', { eager: true, import: 'default' }), IMG = {}, made = {};
if (typeof Image !== 'undefined') for (const [f, src] of Object.entries(files)) { const i = IMG[f.split('/').pop().slice(0, -5)] = new Image(); i.src = src; }
const POSE = ['voor', 'uithaal', 'zij', 'schuin', 'achter'], CW = 52, CH = 82;

// klein, voor in het sluipspel: voeten op (x, y); flip = naar links kijken
export function thief(ctx, pose, x, y, flip = false) {
  if (!IMG.klein.naturalWidth) return; ctx.save(); ctx.translate(Math.round(x), Math.round(y)); if (flip) ctx.scale(-1, 1);
  ctx.drawImage(IMG.klein, POSE.indexOf(pose) * CW, 0, CW, CH, -CW / 2, 1 - CH, CW, CH); ctx.restore();
}
// groot, voor naast een tekst: in de donkere kamer, met maanlicht achter zich zodat je hem goed ziet
export function thiefCard(pose, flip = false) {
  const key = pose + flip, im = IMG[pose]; if (made[key]) return made[key]; if (!im.naturalWidth) return files[`../images/inbreker/${pose}.webp`];
  const low = canvas(122, 143), p = new Pen(low.getContext('2d'));
  p.rect(0, 0, 122, 112, '#2c2c50'); for (let x = 0; x < 122; x += 12) p.rect(x, 0, 6, 112, '#343660'); p.ellipse(61, 62, 56, 58, '#444a7c'); p.ellipse(61, 62, 44, 48, '#5a649c'); p.ellipse(61, 60, 31, 36, '#7480b8');
  p.rect(0, 108, 122, 4, '#8084a8'); p.rect(0, 112, 122, 31, '#40304c'); for (let i = 0; i < 4; i++) p.rect(0, 112 + i * 9, 122, 1, '#2c2038'); p.ellipse(61, 132, 48, 8, '#5c4c70');
  p.rect(4, 12, 28, 40, '#241c38'); p.rect(6, 14, 24, 36, '#16204c'); p.rect(17, 14, 2, 36, '#241c38'); p.rect(6, 31, 24, 2, '#241c38'); p.ellipse(24, 22, 4, 4, '#f8f4d8');
  for (const [x, y] of [[8, 138], [16, 134], [98, 137], [108, 133], [112, 139]]) p.rect(x, y, 3, 1, '#d8f0ff'); // glas op de vloer
  const c = canvas(366, 429), g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(low, 0, 0, 366, 429); g.imageSmoothingEnabled = true;
  const k = Math.min(396 / im.naturalHeight, 346 / im.naturalWidth), w = im.naturalWidth * k, h = im.naturalHeight * k; if (flip) { g.translate(366, 0); g.scale(-1, 1); } g.drawImage(im, (366 - w) / 2, 416 - h, w, h);
  return (made[key] = c.toDataURL());
}
