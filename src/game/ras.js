// Je eigen groenterassen: twee groenten uit de rugzak kruisen (vanaf ster 6 voor tuinieren). De eerste geeft de vorm, de tweede de kleur.
// Er zijn drie vaste plekken (ras1 tot en met ras3) in CROPS en ITEMS; zet() vult zo'n plek met naam, prijs, eigenschap en plaatjes.
import { CROPS } from './farm.js';
import { ITEMS, VERS } from './items.js';
import { KLEIN, GROOT, plaat } from './eten.js';
import { zaadje } from './winkelart.js';
import { canvas } from './pix.js';

export const PLEKKEN = ['ras1', 'ras2', 'ras3'];
// begin en eind van de naam, het meervoud van het eind, en de kleur: tint, verzadiging, licht (tint null = wit)
const DEEL = {
  wortel: ['Wor', 'tel', 'tels', [28, 0.9, 0.5]], sla: ['Sla', 'sla', 'slaas', [88, 0.55, 0.5]], tomaat: ['Toma', 'maat', 'maten', [6, 0.9, 0.46]], aardbei: ['Aard', 'bei', 'beien', [352, 0.85, 0.45]],
  pompoen: ['Pom', 'poen', 'poenen', [36, 0.9, 0.5]], radijs: ['Radij', 'dijs', 'dijzen', [326, 0.8, 0.5]], biet: ['Biet', 'biet', 'bieten', [312, 0.75, 0.34]], boerenkool: ['Boeren', 'stronk', 'stronken', [140, 0.4, 0.28]],
  spruitjes: ['Spruit', 'spruit', 'spruiten', [86, 0.55, 0.5]], spinazie: ['Spin', 'spin', 'spinnen', [138, 0.5, 0.24]], erwt: ['Erwt', 'erwt', 'erwten', [96, 0.65, 0.48]], boon: ['Bone', 'boon', 'bonen', [102, 0.6, 0.46]],
  courgette: ['Cour', 'gette', 'gettes', [124, 0.6, 0.3]], paprika: ['Papri', 'prika', 'prika\'s', [0, 0.9, 0.44]], prei: ['Prei', 'prei', 'preien', [null, 0.1, 0.8]], bloemkool: ['Bloem', 'kool', 'kolen', [null, 0.1, 0.8]],
};
export const kruisbaar = (k) => !!DEEL[k];
// wat een ras bijzonder maakt; elk tweetal heeft er altijd dezelfde
export const AARD = {
  reus: 'Wordt hij een reus, dan groeit hij twee keer zo snel.', taai: 'Zo taai dat slakken en muizen hun tanden erop stukbijten.', snel: 'Al rijp na twee dagen.',
  zoet: 'Zo zoet dat je hem rauw opeet. Je krijgt er 40 energie van.', gil: 'Hij gilt als er iemand aankomt. Dieren rennen weg, maar jij slaapt slechter.', duur: 'De hele buurt wil hem hebben. Hij brengt het dubbele op.',
};
const NAMEN = Object.keys(DEEL), SOORT = Object.keys(AARD);
export const aard = (a, b) => SOORT[(NAMEN.indexOf(a) * 7 + NAMEN.indexOf(b) * 5 + (NAMEN.indexOf(a) * NAMEN.indexOf(b)) % 3) % SOORT.length];
export const naam = (a, b) => DEEL[a][0] + DEEL[b][1];

const hsl = (r, g, b) => { r /= 255; g /= 255; b /= 255; const M = Math.max(r, g, b), m = Math.min(r, g, b), d = M - m, l = (M + m) / 2; if (!d) return [0, 0, l]; return [60 * (M === r ? ((g - b) / d + 6) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4), d / (1 - Math.abs(2 * l - 1)), l]; };
const rgb = (h, s, l) => { const f = (n) => { const k = (n + h / 30) % 12; return Math.round(255 * (l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1)))); }; return [f(0), f(8), f(4)]; };
const draai = (a, b) => ((a - b + 540) % 360) - 180;
// geeft een kopie waarin de kleur van groente a de kleur van groente b is geworden; loof en steeltjes blijven groen
export function kleur(img, a, b) {
  const c = canvas(img.width, img.height), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0); const im = x.getImageData(0, 0, c.width, c.height), D = im.data, A = DEEL[a][3]; let B = DEEL[b][3];
  if ((A[0] === null && B[0] === null) || (A[0] !== null && B[0] !== null && Math.abs(draai(A[0], B[0])) < 24)) B = [264, 0.6, 0.5]; // twee dezelfde kleuren geven samen iets paars
  for (let i = 0; i < D.length; i += 4) {
    if (D[i + 3] < 8) continue; const [h, s, l] = hsl(D[i], D[i + 1], D[i + 2]); let H, S;
    if (A[0] === null) { if (s > 0.45 || l < 0.3) continue; H = B[0]; S = B[1] * (l > 0.93 ? 0.5 : 0.9); } else { const d = draai(h, A[0]); if (Math.abs(d) > 40 || s < 0.14) continue; H = B[0] === null ? 48 : B[0] + d * 0.45; S = Math.min(1, s * (B[1] / A[1])); }
    const L = Math.max(0, Math.min(1, l + (B[2] - A[2]) * (1 - Math.abs(2 * l - 1)))); [D[i], D[i + 1], D[i + 2]] = rgb((H + 360) % 360, S, L);
  }
  x.putImageData(im, 0, 0); return c;
}

export const beeld = {}; // de grote plaatjes van de rassen, voor de reuzengroente
const op = async (u) => { const im = plaat(u); if (!im.complete || !im.naturalWidth) await new Promise((r) => { im.addEventListener('load', r, { once: true }); im.addEventListener('error', r, { once: true }); }); return im; };
const leeg = JSON.stringify(CROPS.ras1);
// zet ras r = { a, b, ken } op plek k, of maak de plek leeg. Geeft een belofte: klaar als de plaatjes er zijn.
export async function zet(g, k, r) {
  delete VERS[k]; delete beeld[k]; Object.assign(CROPS[k], JSON.parse(leeg)); if (!r) return; const { a, b } = r, A = CROPS[a], B = CROPS[b], soort = aard(a, b), n = naam(a, b), klein = n.toLowerCase(), gem = Math.round((A.price + B.price) * 0.55);
  Object.assign(CROPS[k], { name: n, seeds: `${klein}zaadjes`, sow: DEEL[a][0] + DEEL[b][2], days: soort === 'snel' ? 2 : Math.round((A.days + B.days) / 2), price: soort === 'duur' ? Math.min(40, gem * 2) : Math.min(30, gem), aard: soort });
  Object.assign(ITEMS[k], CROPS[k], { plural: (DEEL[a][0] + DEEL[b][2]).toLowerCase(), desc: `Je eigen ras, half ${ITEMS[a].name.toLowerCase()} en half ${ITEMS[b].name.toLowerCase()}. ${r.ken ? AARD[soort] : 'Wat hij kan, ontdek je bij de eerste oogst.'}` });
  if (soort === 'zoet' && r.ken) VERS[k] = Object.assign(ITEMS[k], { energy: 40, happy: 12 });
  g.farm.sprites[k] = g.farm.sprites[a].map((s, i) => (i < 2 ? s : kleur(s, a, b)));
  const hud = g.hud, zak = (u) => { hud.seedImg[k] = hud.menus.seed[k] = u; }, item = (u) => { KLEIN[k] = hud.produce[k] = u; }; GROOT[k] = GROOT[a]; item(KLEIN[a]); zak(zaadje(a));
  const [groot, kl, zaad] = await Promise.all([op(GROOT[a]), op(KLEIN[a]), op(zaadje(a))]); if (CROPS[k].name !== n) return; // intussen alweer iets anders
  beeld[k] = kleur(groot, a, b); GROOT[k] = beeld[k].toDataURL(); item(kleur(kl, a, b).toDataURL()); zak(`${kleur(zaad, a, b).toDataURL()}#fijn`); const p = canvas(16, 16), x = p.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(beeld[k], 0, 0, 16, 16); g.prodImgs[k] = p;
}
