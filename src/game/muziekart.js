// Knoppen, noten en instrumenten van de muziekspelletjes, getekend door scripts/spel_muziek.py
import { heldBeeld } from './portraits.js';
import los from '../images/spel/muziek-los.webp';
import band from '../images/spel/band-los.webp';
const LOS = typeof Image === 'undefined' ? null : Object.assign(new Image(), { src: los });
// j/J = knop van vier banen (los/ingedrukt), b/B = knop van drie banen, n/N en m/M = de noten (gewoon/nu tikken), h = publiek
const DEEL = { j0: [0, 0, 44, 36], J0: [44, 0, 44, 36], j1: [88, 0, 44, 36], J1: [132, 0, 44, 36], j2: [176, 0, 44, 36], J2: [220, 0, 44, 36], j3: [264, 0, 44, 36], J3: [308, 0, 44, 36], b0: [0, 36, 72, 32], B0: [72, 36, 72, 32], b1: [144, 36, 72, 32], B1: [216, 36, 72, 32], b2: [288, 36, 72, 32], B2: [0, 68, 72, 32], n0: [72, 68, 34, 21], N0: [106, 68, 34, 21], n1: [140, 68, 34, 21], N1: [174, 68, 34, 21], n2: [208, 68, 34, 21], N2: [242, 68, 34, 21], n3: [276, 68, 34, 21], N3: [310, 68, 34, 21], m0: [344, 68, 44, 15], M0: [0, 100, 44, 15], m1: [44, 100, 44, 15], M1: [88, 100, 44, 15], m2: [132, 100, 44, 15], M2: [176, 100, 44, 15], kit: [220, 100, 82, 62], drum: [302, 100, 80, 42], gitaartje: [82, 162, 48, 38], piano: [130, 162, 80, 46], toetsen: [210, 162, 64, 24], vuist: [274, 162, 16, 13], h0: [290, 162, 22, 24], h1: [312, 162, 22, 24], h2: [334, 162, 22, 24] };
export const speel = (x, k, a, b, z = 1) => { const [u, v, w, h] = DEEL[k]; x.drawImage(LOS, u, v, w, h, Math.round(a), Math.round(b), Math.round(w * z), Math.round(h * z)); };
export const KLEUR = [['#98142c', '#f85060', '#ffb0a8'], ['#a86008', '#f8c430', '#fff0a0'], ['#1c7038', '#58c860', '#c0ffb8'], ['#1c4c98', '#48a4f0', '#c0e8ff']];

// de bandleden: de kop komt uit hun eigen portret, de kleren kies je zelf (scripts/spel_koppen.py)
const BAND = typeof Image === 'undefined' ? null : Object.assign(new Image(), { src: band });
const LID = { manny: [0, 0, 32, 38], anita: [32, 0, 30, 37], hans: [62, 0, 30, 39], manny_gewoon: [92, 0, 44, 38], manny_ruit: [136, 0, 44, 38], manny_trui: [180, 0, 44, 38], manny_glitter: [0, 39, 44, 38], anita_gewoon: [44, 39, 44, 38], anita_ruit: [88, 39, 44, 38], anita_trui: [132, 39, 44, 38], anita_glitter: [176, 39, 44, 38], hans_gewoon: [220, 39, 44, 38], hans_trui: [0, 77, 44, 38], hans_glitter: [44, 77, 44, 38] };
// een ander karakter dan Frans heeft een eigen kop en eigen gewone kleren; de trui en het glitterpak zijn van de band
const ZELF = {}, zelf = () => { const s = heldBeeld('band'); return s ? ZELF[s] ||= Object.assign(new Image(), { src: s }) : null; };
export const muzikant = (x, wie, wear, a, y, { suf = false, knik = 0 } = {}) => {
  const e = wie === 'hans' ? zelf() : null, gewoon = !['ruit', 'trui', 'glitter'].includes(wear), r = e && gewoon ? [30, 0, 44, 38] : LID[`${wie}_${wear}`] || LID[`${wie}_gewoon`], k = e ? [0, 0, 30, 40] : LID[wie]; if (e && !e.naturalWidth) return; x.save(); x.beginPath(); x.rect(0, 0, 264, 83); x.clip();
  x.drawImage(e && gewoon ? e : BAND, ...r, Math.round(a - 22), Math.round(y + 31), r[2], r[3]); x.translate(Math.round(a), Math.round(y + 38 + (suf ? 3 : knik))); if (suf) x.rotate(0.22); x.drawImage(e || BAND, ...k, -(k[2] >> 1), -36, k[2], k[3]); x.restore();
};
