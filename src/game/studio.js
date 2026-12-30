// De studio in de zwarte schuur: bar met biertap, tv-hoek, speelautomaat en een complete band. Eigen kaart, net als het huis.
import { PPM, Pen, canvas, makeSprite, mix } from './pix.js';
import { setup } from './house.js';
import { wood } from './art.js';
import { houseplant } from './flora.js';
import vel from '../images/studio/studio.webp';

export const STUDIO_SIZE = { w: 18, h: 11.6 };
export const CAVE_W = 26.5; // de studio zelf is breder: rechts is de speelhoek met de grote aankopen (mancave.js)
export const ST = { door: [8.2, 9.8], exitY: 10.4, bar: [2.7, 6.0], seat: [6.7, 7.35], tv: [6.7, 7.2], arcade: [9.55, 4.7], piano: [11.75, 4.7], drums: [14.4, 6.3], guitar: [16.4, 7.0] };

const GLYPH = { S: '111100111001111', T: '111010010010010', U: '101101101101111', D: '110101101101110', I: '111010010010111', O: '111101101101111', B: '110101110101110', E: '111100110100111', R: '110101110101101', C: '111100100100111', F: '111100110100100' };
export function neon(p, text, x, y, c, hi, u = 1) { // buisletters met een zachte gloed
  [...text].forEach((l, n) => { const g = GLYPH[l]; for (const glow of [true, false]) for (let i = 0; i < 15; i++) if (g[i] === '1') { const a = x + (n * 4 + (i % 3)) * u, b = y + Math.floor(i / 3) * u; if (glow) p.rect(a - 1, b - 1, u + 2, u + 2, c); else p.rect(a, b, u, u, hi); } });
}
// De spullen zijn getekend door scripts/studio.py en staan samen op een vel. Een canvas is leeg (.leeg) tot het vel geladen is en wordt dan vanzelf gevuld.
const PLEK = { wand: [0, 0, 392, 42], vloer: [0, 42, 392, 106], bar: [0, 148, 58, 44], kruk: [58, 148, 15, 20], tvkast: [73, 148, 60, 20], bank: [133, 148, 60, 30], tafel: [193, 148, 32, 18], speelkast: [225, 148, 25, 46], piano: [250, 148, 44, 44], drums: [294, 148, 52, 42], amp0: [346, 148, 23, 30], amp1: [369, 148, 23, 30], rood: [392, 148, 15, 33], akoestisch: [0, 194, 15, 33], mic: [15, 194, 14, 32], mengtafel: [29, 194, 44, 34], platenkast: [73, 194, 40, 34], balk: [0, 228, 408, 8] };
const VEL = typeof Image === 'undefined' ? null : Object.assign(new Image(), { src: vel }), wacht = [];
if (VEL) VEL.addEventListener('load', () => wacht.splice(0).forEach((f) => f()));
const stuk = (k, erbij = null) => { // een ding van het vel; erbij = wat er in code nog overheen komt
  const [x, y, w, h] = PLEK[k], c = canvas(w, h), g = c.getContext('2d'), teken = () => { g.drawImage(VEL, x, y, w, h, 0, 0, w, h); if (erbij) erbij(new Pen(g), g); c.leeg = false; }; c.leeg = true;
  if (VEL && VEL.complete && VEL.naturalWidth) teken(); else wacht.push(teken); return c;
};
export const PROGS = 4;
export function tvPic(p, k, f, w, h) { // wat er op tv is: voetbal, natuurfilm, kookprogramma, weerbericht (w x h pixels)
  if (k === 0) { p.rect(0, 0, w, h, '#4ca840'); for (let x = 0; x < w; x += 10) p.rect(x, 0, 5, h, '#5cb84c'); p.rect(w >> 1, 0, 1, h, '#e8ffe0'); p.ellipse(w >> 1, h >> 1, 4, 3, '#e8ffe0'); p.ellipse(w >> 1, h >> 1, 3, 2, '#54b048'); for (let i = 0; i < 7; i++) { const x = 4 + ((i * 11 + f * (i % 2 ? 1 : -1) + 99) % (w - 8)), y = 3 + (i * 7) % (h - 8); p.rect(x, y, 2, 2, i % 2 ? '#f07820' : '#f4f4ff'); p.rect(x, y + 2, 2, 2, '#202840'); } p.rect(6 + (f * 3) % (w - 12), 6 + (f * 2) % (h - 10), 2, 2, '#ffffff'); }
  else if (k === 1) { p.rect(0, 0, w, h, '#58b0e0'); p.rect(0, h * 0.55, w, h, '#2860a0'); p.ellipse(w * 0.75, 5, 3, 3, '#ffe880'); const y = h * 0.6 - Math.abs(Math.sin(f * 0.35)) * 8, x = (f * 1.4) % (w + 14) - 7; p.ellipse(x, y, 6, 3, '#38507c'); p.ellipse(x + 1, y + 1, 4, 1, '#c8d8e8'); p.poly([[x - 5, y], [x - 9, y - 3], [x - 8, y + 2]], '#38507c'); for (let i = 0; i < w; i += 6) p.rect(i + (f >> 1) % 6, h * 0.62 + (i % 4), 3, 1, '#78b8e8'); }
  else if (k === 2) { p.rect(0, 0, w, h, '#f0dcb8'); p.rect(0, h - 6, w, 6, '#a86838'); p.rect(w * 0.3, 3, 10, 5, '#ffffff'); p.rect(w * 0.3 + 1, 8, 8, 7, '#f0b890'); p.rect(w * 0.3 - 1, 15, 12, 8, '#ffffff'); p.rect(w * 0.3 + 2, 10, 1, 2, '#302028'); p.rect(w * 0.3 + 6, 10, 1, 2, '#302028'); p.ellipse(w * 0.72, h - 7, 7, 3, '#404858'); for (let i = 0; i < 3; i++) p.rect(w * 0.6 + i * 4, h - 13 - Math.abs(Math.sin(f * 0.5 + i)) * 5, 3, 2, ['#e84030', '#58a840', '#f0b030'][i]); }
  else { p.rect(0, 0, w, h, '#3870b8'); p.poly([[8, 4], [w * 0.5, 2], [w * 0.55, h * 0.5], [w * 0.4, h - 3], [10, h - 6]], '#68b858'); for (const [x, y, s] of [[12, 7, f], [w * 0.36, 11, f + 5]]) { p.ellipse(x, y, 3, 3, (s >> 2) % 2 ? '#ffe050' : '#ffc030'); } p.rect(w * 0.72, 6, 6, 5, '#f0b890'); p.rect(w * 0.72, 4, 6, 2, '#a86030'); p.rect(w * 0.72 - 1, 11, 8, h - 11, '#c83058'); p.rect(w * 0.72 - 6 + (f >> 2) % 2, 12, 6, 2, '#f0b890'); }
}
const tv = (k, f) => makeSprite(52, 30, (p, w, h, c) => {
  p.rect(0, 0, 52, 30, '#101218'); p.rect(0, 0, 52, 1, '#687088'); p.rect(0, 1, 1, 28, '#343a48'); c.save(); c.beginPath(); c.rect(2, 2, 48, 25); c.clip(); c.translate(2, 2);
  if (k < 0) { for (let y = 0; y < 25; y++) p.rect(0, y, 48, 1, mix([22, 26, 38], [44, 52, 74], y / 25)); p.poly([[10, 0], [20, 0], [6, 25], [-4, 25]], '#3a445c'); p.poly([[24, 0], [27, 0], [13, 25], [10, 25]], '#343e54'); } else tvPic(p, k, f, 48, 25);
  c.restore(); p.rect(23, 28, 6, 1, '#50566a'); p.px(48, 28, k < 0 ? '#f04038' : '#58f078');
});
// speelkast: de knipperende lichtbak en de kip die over de tractor springt
const arcade = (f) => stuk('speelkast', (p) => {
  p.rect(4, 3, 17, 6, f % 2 ? '#ffe060' : '#ffb830'); p.rect(4, 3, 17, 1, '#fffbd8'); p.rect(4, 8, 17, 1, '#d87818'); for (const [x, y, w, h] of [[6, 4, 1, 4], [7, 5, 1, 1], [8, 4, 1, 1], [7, 6, 1, 1], [8, 7, 1, 1], [10, 4, 1, 4], [12, 4, 1, 4], [13, 4, 1, 1], [14, 4, 1, 3], [13, 6, 1, 1], [17, 4, 1, 2], [17, 7, 1, 1]]) p.rect(x, y, w, h, '#a81860');
  p.rect(5, 10, 15, 13, '#48b0f0'); p.rect(5, 10, 15, 4, '#2c80d8'); p.rect(15, 11, 3, 2, '#fff080'); p.rect(6 + (f >> 2), 12, 4, 1, '#d8f0ff'); p.rect(5, 17, 15, 1, '#308850'); p.rect(5, 18, 15, 5, '#50b840'); p.rect(5, 18, 15, 1, '#90e068'); for (let i = 0; i < 4; i++) p.px(5 + ((i * 4 - f + 26) % 15), 21, '#2c8430');
  const h = 5 + (12 - (f * 2) % 13); p.rect(h, 16, 2, 3, '#8c4c20'); p.rect(h, 16, 2, 1, '#e8a860'); const y = [0, 2, 3, 2, 0, 0][f % 6]; p.rect(7, 15 - y, 3, 3, '#ffffff'); p.px(6, 14 - y, '#e0d8d0'); p.px(9, 14 - y, '#e83030'); p.px(10, 16 - y, '#ffa820'); p.px(9, 15 - y, '#181018');
  for (let y = 11; y < 23; y += 2) p.rect(5, y, 15, 1, 'rgba(10,8,40,0.13)'); p.rect(5, 10, 6, 1, 'rgba(255,255,255,0.4)');
});
// het geluid op de laptop beweegt mee
const mengtafel = (f) => stuk('mengtafel', (p) => { p.rect(14, 6, 16, 7, '#101828'); for (let i = 0; i < 14; i++) { const h = 1 + Math.round(1.1 + Math.sin(i * 1.7 + f * 1.3) + 0.9 * Math.sin(i * 0.8 - f * Math.PI / 4)); if (h > 0) p.rect(15 + i, 9 - h + 1, 1, Math.max(1, h * 2 - 1), h > 2 ? '#f0e050' : h > 1 ? '#80f080' : '#40e0a0'); } });
// de lp draait: een glansje gaat rond
const platenkast = (f) => stuk('platenkast', (p) => { const a = f * Math.PI / 4; for (const [r, c] of [[5.4, '#5c6478'], [3.8, '#444c60']]) for (const q of [0, Math.PI]) p.px(12.5 + Math.cos(a + q) * r - 0.5, 6.5 + Math.sin(a + q) * r * 0.45, c); p.px(12.5 + Math.cos(a) * 1.5, 6.5 + Math.sin(a) * 0.8, '#ffc8a0'); });
// lampjes aan een snoer langs de balk
export const lampjes = (f, W = 392) => makeSprite(W, 11, (p) => {
  const sag = (x) => Math.round(1 + 4 * (1 - (((x % 32) - 16) / 16) ** 2)); for (let x = 0; x < W; x++) p.px(x, sag(x), '#14101a');
  for (let i = 0; i < W / 8 - 1; i++) { const x = i * 8 + 4, y = sag(x) + 1, c = [['#ffd050', '#fff8d0'], ['#ff7858', '#ffe0c8'], ['#60c8ff', '#e0f8ff'], ['#90e060', '#f0ffd0']][i % 4], on = (i * 5 + f) % 7 !== 0; p.rect(x - 2, y, 5, 3, on ? 'rgba(255,220,130,0.20)' : 'rgba(0,0,0,0)'); p.rect(x - 1, y - 1, 3, 5, on ? 'rgba(255,220,130,0.20)' : 'rgba(0,0,0,0)'); p.px(x, y, '#14101a'); p.rect(x, y + 1, 1, 2, c[0]); p.px(x, y + 1, on ? c[1] : c[0]); }
}, { outline: false });

export function buildStudio(f) {
  const { room, build, pass, put, add, label } = setup(f);
  const r = room('Studio', [1, 3.5, 25.5, 10.1], 'darkwood', 'studio', stuk('wand')); build();
  pass([ST.door[0], 10.1, ST.door[1], 10.6], r, 'oakPale', false); label('Tuin', 9, 10.85);
  const props = f.props = { plants: [] }, plat = (img, x, y, base) => f.entities.push({ img, x, y, base, group: 'in', alpha: 1, z: 0 });
  plat(stuk('vloer'), 16, 56, 0); plat(stuk('balk'), 8, 6, 0); // vloer met kleden, snoeren en schaduwen; balk boven de achterwand
  // bar links
  put(stuk('bar'), 2.7, 5.75, null); f.block([1, 3.5, 4.4, 5.7]); put(stuk('kruk'), 1.8, 6.65, 0.5, 0.35); put(stuk('kruk'), 3.65, 6.65, 0.5, 0.35);
  // tv-hoek
  props.tv = { e: add(tv(-1, 0), 6.7, 3.15, null, { base: 3.6 }), off: tv(-1, 0), on: Array.from({ length: PROGS }, (_, k) => Array.from({ length: 24 }, (_, i) => tv(k, i * 2))) };
  put(stuk('tvkast'), 6.7, 4.35, 3.5, 0.8); put(stuk('tafel'), 6.7, 6.05, 1.6, 0.4); put(stuk('bank'), 6.7, 8.25, 3.5, 1.0);
  // speelautomaat
  props.arcade = { e: put(arcade(0), 9.55, 4.4, 1.3, 0.9), frames: Array.from({ length: 13 }, (_, i) => arcade(i)) };
  // band rechts
  put(stuk('piano'), 11.75, 4.35, 2.4, 0.8); put(stuk('amp0'), 13.85, 4.35, 1.2, 0.8); put(stuk('amp1'), 15.55, 4.35, 1.2, 0.8);
  props.drums = put(stuk('drums'), 14.4, 6.45, 2.8, 1.5); props.gitaar = put(stuk('rood'), 16.4, 6.6, 0.6, 0.35); put(stuk('akoestisch'), 5.45, 10.0, 0.6, 0.35); put(stuk('mic'), 13.1, 7.5, 0.4, 0.25);
  // achterin: plant en platenkast links, mengtafel rechts
  put(houseplant('tall', 41, 1.0, '#8c4c34'), 1.75, 9.9, 0.6, 0.35);
  const lp = Array.from({ length: 8 }, (_, i) => platenkast(i)), meng = Array.from({ length: 8 }, (_, i) => mengtafel(i)), licht = Array.from({ length: 7 }, (_, i) => lampjes(i));
  const eLp = put(lp[0], 3.7, 10.02, 2.3, 0.6), eMeng = put(meng[0], 15.5, 10.02, 2.5, 0.6), eLicht = { img: licht[0], x: 16, y: 7, base: 3.55 * PPM, group: 'in', alpha: 1, z: 0 }; f.entities.push(eLicht);
  props.leef = (t) => { eLp.img = lp[Math.floor(t * 7) % 8]; eMeng.img = meng[Math.floor(t * 6) % 8]; eLicht.img = licht[Math.floor(t * 1.6) % 7]; };
  // zachte gloed over alles heen, ook over wie er loopt; de lichtplassen op de vloer zitten al in de vloer zelf
  const c = f.glow = canvas(f.w, f.h), x = c.getContext('2d'); x.beginPath(); x.rect(16, 14, 392, 148); x.clip();
  for (const [gx, gy, rad, col] of [[2.7, 4, 3.2, '255,180,70'], [11.8, 2.6, 2.6, '255,80,190'], [14.8, 3.4, 3.4, '255,190,110'], [6.7, 3.4, 3, '110,120,255'], [18.4, 2.6, 2.4, '90,190,255'], [21.6, 3.2, 3.2, '255,140,200'], [20.2, 7, 3.2, '255,200,120']]) { const g = x.createRadialGradient(gx * PPM, gy * PPM, 0, gx * PPM, gy * PPM, rad * PPM); g.addColorStop(0, `rgba(${col},0.15)`); g.addColorStop(1, `rgba(${col},0)`); x.fillStyle = g; x.fillRect(0, 0, f.w, f.h); }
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
