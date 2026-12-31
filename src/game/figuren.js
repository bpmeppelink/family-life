// Frans, Patricia en de feestgasten van top tot teen (scripts/spel_figuren.py): h = Frans danst, p = Patricia danst, l = Frans sluipt, g = gasten.
import { heldBeeld } from './portraits.js';
import src from '../images/spel/figuren.webp';
const VEL = typeof Image === 'undefined' ? null : Object.assign(new Image(), { src });
const BR = 76, HO = 98, GB = 48, GH = 62, plek = {};
// zelfde volgorde als vel() in het script: 608 breed, van links naar rechts
{ const l = [...[0, 1, 2, 3, 4, 5].flatMap((i) => [`h${i}`, `p${i}`]), ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `l${i}`), ...[0, 1, 2, 3, 4].flatMap((g) => [0, 1, 2].map((i) => `g${g}${i}`))]; let x = 0, y = 0, rij = 0; for (const n of l) { const [w, h] = n[0] === 'g' ? [GB, GH] : [BR, HO]; if (x + w > 608) { x = 0; y += rij; rij = 0; } plek[n] = [x, y, w, h]; x += w; rij = Math.max(rij, h); } }
// speel je een ander karakter, dan komen h en l van zijn eigen vel (scripts/held_figuren.py), acht vakjes op een rij
const EIGEN = {}, eigen = () => { const s = heldBeeld('figuren'); return s ? EIGEN[s] ||= Object.assign(new Image(), { src: s }) : null; };
// voeten op (x, y); up = in de lucht, flip = gespiegeld, mid = waar het lijf in het vakje staat
export function figuur(ctx, naam, x, y, up = 0, flip = false, mid = null) {
  const zelf = /^[hl]/.test(naam) ? eigen() : null, n = zelf ? +naam[1] + (naam[0] === 'l' ? 6 : 0) : 0, [a, b, w, h] = zelf ? [(n % 8) * BR, (n >> 3) * HO, BR, HO] : plek[naam], voet = Math.round(h * 0.95), m = mid ?? w / 2; ctx.save(); ctx.translate(Math.round(x), Math.round(y - up)); if (flip) ctx.scale(-1, 1); if (!zelf || zelf.naturalWidth) ctx.drawImage(zelf || VEL, a, b, w, h, Math.round(-m), -voet, w, h); ctx.restore();
}
