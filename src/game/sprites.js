// Alle objecten en het poppetje als 16-bit pixel-art, in code getekend (eigen ontwerp, 16 px = 1 m).
// makeSprite zet er automatisch een donkere contour omheen.
import { makeSprite, shade, canvas, Pen } from './pix.js';
import { KITS } from './kleren.js';
import { HOOFDEN, hoofd } from './hoofden.js';

export function crate(open = false) {
  return makeSprite(18, 14, (p) => {
    p.rect(0, 5, 18, 9, '#a8743e'); for (let y = 7; y < 14; y += 3) p.rect(0, y, 18, 1, '#865a2e');
    p.rect(0, 5, 2, 9, '#c89058'); p.rect(16, 5, 2, 9, '#7a5028');
    if (open) { p.rect(0, 0, 18, 3, '#7a5028'); p.rect(1, 3, 16, 2, '#2a1a10'); }
    else { p.rect(0, 2, 18, 4, '#c08850'); p.rect(0, 2, 18, 1, '#e0aa70'); p.rect(8, 4, 2, 3, '#e8d070'); }
  });
}
export function dryingRack(full = false) {
  return makeSprite(26, 18, (p) => {
    p.rect(1, 6, 1, 12, '#c8c8c4'); p.rect(24, 6, 1, 12, '#c8c8c4');
    for (let y = 5; y <= 9; y += 2) p.rect(1, y, 24, 1, '#e8e8e4');
    if (full) { const cols = ['#e86a6a', '#6a9ae8', '#f4f4ee', '#e8c84a', '#7ac07a', '#c88ad8']; for (let i = 0; i < 6; i++) p.rect(2 + i * 4, 6 + (i % 2) * 2, 3, 6, cols[i]); }
  });
}
export function butterflyFrames(c1 = '#f8f4e8', c2 = '#f0a040') {
  return [0, 1].map((f) => makeSprite(5, 4, (p) => {
    if (f === 0) { p.rect(0, 0, 2, 2, c1); p.rect(3, 0, 2, 2, c1); p.px(0, 0, c2); p.px(4, 0, c2); } else { p.rect(1, 0, 1, 2, c1); p.rect(3, 0, 1, 2, c1); }
    p.rect(2, 0, 1, 3, '#3a3a3a');
  }, { outline: false }));
}
export function birdFrames() {
  return [0, 1, 2].map((f) => makeSprite(6, 5, (p) => {
    const b = '#8a6040';
    p.rect(1, 2, 4, 2, b); p.rect(3, 1, 2, 2, b); p.px(5, 2, '#f0b040'); p.px(4, 1, '#111');
    p.rect(1, 3, 3, 1, '#e8d4b0');
    if (f === 1) p.rect(0, 1, 3, 1, shade(b, -0.2));
    if (f === 2) { p.rect(0, 0, 2, 1, shade(b, -0.2)); p.rect(3, 0, 2, 1, shade(b, -0.2)); }
    if (f === 0) { p.px(2, 4, '#3a3a3a'); p.px(3, 4, '#3a3a3a'); }
  }, { outline: false }));
}

// ---------- personage (16x30) ----------
// Frans zoals op het plaatje van de maker (src/images/hans): bruine krullen met grijs aan de slapen, baard met grijs, blauw geruit
// overhemd met opgerolde mouwen dat over de broek hangt, zwart T-shirt, spijkerbroek, bruine schoenen en een horloge om zijn linkerpols.
const HAIR = '#4a3428', HAIRL = '#7a5a42', HAIRD = '#32221c', GREY = '#b4b0ac', GREYD = '#8a8684', BEARD = '#5e4436', BEARDG = '#948a82', BEARDD = '#746a64', BROW = '#3a2820', WATCH = '#7a5020', DIAL = '#1c1820', OUT = '#1c1626';
// de kleren (kleren.js); wear() zet ze klaar voor de tekening die volgt
let SK = '#f4c09a', SKD = '#d4906e', HOOFD = null; // huid, en het hoofd van wie je bent (hoofden.js); null = Frans, die staat hieronder
let KIT, BLUE, BLUED, LINE, CROSS, TEE, JEANS, JEANSD, SHOE, SHOEL, SOLE, ARM, ARMD, HAND, HANDD;
export function setHoofd(id) { HOOFD = HOOFDEN[id] || null; [SK, SKD] = HOOFD ? HOOFD.huid : ['#f4c09a', '#d4906e']; wear('blauw'); }
function wear(id) {
  if (HOOFD && id === 'blauw') id = HOOFD.id; // eigen kleren
  KIT = KITS[id] || KITS.blauw; [BLUE, BLUED, LINE, CROSS] = KIT.stof; TEE = KIT.shirt; [JEANS, JEANSD] = KIT.broek; [SHOE, SHOEL, SOLE] = KIT.schoen;
  [HAND, HANDD] = KIT.hand || [SK, SKD]; [ARM, ARMD] = KIT.lang ? [BLUE, shade(BLUE, -0.24)] : [SK, SKD];
}
wear('blauw');
// broekspijp van rij y tot y + h (de heup zit op rij 20); onder KIT.knip begint de blote kuit of de laars
const legC = (y, dark) => (KIT.knip && y >= KIT.knip ? KIT.onder : [JEANS, JEANSD])[dark ? 1 : 0];
function leg(rect, x, y, w, h, dark) { for (let j = y; j < y + h; j++) rect(x, j, w, 1, legC(j, dark)); }

// Ruit: om de vier pixels een baan (of een brede baan, KIT.breed), en waar twee banen kruisen een ander blokje. KIT.effen = zonder ruit.
// rect tekent (eventueel gespiegeld); oy laat de ruit meebewegen met het lijf, dark is de schaduwkant.
function plaid(rect, x, y, w, h, oy, dark = false) {
  for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) {
    const u = i & 3, v = (j - oy) & 3, n = KIT.effen ? 0 : (u === 1 || (KIT.breed && u === 2) ? 1 : 0) + (v === 2 || (KIT.breed && v === 3) ? 1 : 0), c = KIT.patroon ? KIT.patroon(i, j - oy) : [BLUE, LINE, CROSS][n];
    rect(i, j, 1, 1, dark ? shade(c, -0.24) : c);
  }
}

// Staand poppetje. Met walk = { swing, bob } krijg je alleen het bovenlijf (armzwaai -3..3, lijf 0 of 1 px omlaag);
// de lopende benen komen uit walkLegs.
export function drawChar(p, dir, walk = null, { eyesClosed = false, armUp = 0, hold = 0 } = {}) {
  // hold: 1 = een zak in een hand (die arm hangt stil), 2 = met twee handen iets voor je uit dragen, 3 = een arm omhoog met de paraplu, 4 = de zuigbuis vast, 5 = met een hand gieten
  const idle = !walk, o = walk ? walk.dip : 0, sw = walk && hold !== 2 ? walk.swing : 0;
  if (dir === 'down' || dir === 'up') {
    const P = (x, y, w, h, c) => p.rect(x, y, w, h, c);
    if (idle) for (const [x, c] of dir === 'down' ? [[4, 0], [8, 1]] : [[4, 1], [8, 0]]) { leg(P, x, 20, 4, 8, c); P(x, 28, 4, 2, SHOE); P(x, 28, 4, 1, SHOEL); }
    let aL = Math.trunc(sw * 0.67), aR = -aL; if (hold === 1 || hold === 4) { if (dir === 'down') aL = 0; else aR = 0; }
    // hangende arm: mouw tot de elleboog met een omslag, dan de blote onderarm; het horloge zit om zijn linkerpols
    const arm = (x, a, dark, watch) => {
      const n = 8 + a - armUp, m = Math.max(2, n - 4), y = 13 + o; plaid(P, x, y, 2, m, o, dark); P(x, y + m, 2, n - m, dark ? ARMD : ARM); if (KIT.lang) P(x, y + n - 2, 2, 2, dark ? HANDD : HAND); P(x, KIT.lang ? y + n - 3 : y + m - 1, 2, 1, BLUED);
      if (watch && !KIT.lang && n - m > 2) { P(x, y + n - 3, 2, 1, WATCH); P(x + (x > 8 ? 1 : 0), y + n - 3, 1, 1, DIAL); }
    };
    if (hold === 2) { plaid(P, 2, 13 + o, 2, 4, o); plaid(P, 12, 13 + o, 2, 4, o, true); } else {
      if (hold === 5 && dir === 'down') { plaid(P, 2, 13 + o, 2, 3, o); P(2, 16 + o, 2, 1, BLUED); } else arm(2, aL, false, dir === 'up');
      if (hold === 3) { plaid(P, 12, 13 + o, 2, 4, o, true); P(13, 14 + o, 2, 3, BLUED); P(14, 12 + o, 2, 3, HANDD); P(14, 12 + o, 1, 2, HAND); }
      else if (hold === 5 && dir === 'up') plaid(P, 12, 13 + o, 2, 4, o, true);
      else arm(12, aR, true, dir === 'down');
    }
    plaid(P, 4, 12 + o, 8, 9, o); plaid(P, 10, 13 + o, 2, 8, o, true); P(4, 20 + o, 1, 1, dir === 'down' ? JEANS : JEANSD); P(11, 20 + o, 1, 1, dir === 'down' ? JEANSD : JEANS); // de zoom loopt rond
    if (KIT.romp) KIT.romp(P, dir, o);
    if (hold === 2 && dir === 'down') { P(2, 16 + o, 2, 2, BLUED); P(12, 16 + o, 2, 2, BLUED); P(3, 17 + o, 2, 2, HAND); P(11, 17 + o, 2, 2, HANDD); }
    if (dir === 'down' && !KIT.romp) { P(5, 12 + o, 6, 1, SKD); P(6, 13 + o, 4, 1, TEE); P(7, 14 + o, 2, 1, TEE); P(4, 12 + o, 1, 2, BLUED); P(5, 13 + o, 1, 1, BLUE); P(11, 12 + o, 1, 2, BLUED); P(10, 13 + o, 1, 1, BLUE); P(8, 15 + o, 1, 5, BLUED); }
    P(3, 2 + o, 10, 10, SK); P(11, 3 + o, 2, 9, SKD);
    if (HOOFD) hoofd(P, dir, o, HOOFD, eyesClosed);
    else if (dir === 'down') {
      // volle krullen met een scheiding, grijs aan de slapen
      P(4, 0 + o, 8, 1, HAIR); P(3, 1 + o, 10, 2, HAIR); P(2, 2 + o, 12, 1, HAIR); P(3, 3 + o, 4, 1, HAIR); P(9, 3 + o, 4, 1, HAIR); P(3, 4 + o, 2, 1, HAIR); P(11, 4 + o, 2, 1, HAIR);
      P(5, 0 + o, 2, 1, HAIRL); P(9, 0 + o, 2, 1, HAIRL); P(4, 1 + o, 1, 1, HAIRL); P(6, 2 + o, 1, 1, HAIRL); P(10, 1 + o, 1, 1, HAIRL); P(3, 3 + o, 1, 1, HAIRL); P(12, 3 + o, 1, 1, HAIRL); P(7, 1 + o, 1, 2, HAIRD); P(9, 2 + o, 1, 1, HAIRD);
      P(1, 3 + o, 2, 5, HAIR); P(13, 3 + o, 2, 5, HAIRD); P(1, 3 + o, 1, 1, HAIRL); P(2, 8 + o, 1, 2, HAIR); P(13, 8 + o, 1, 2, HAIRD);
      P(2, 4 + o, 1, 3, GREY); P(3, 5 + o, 1, 2, GREY); P(1, 6 + o, 1, 1, GREYD); P(13, 4 + o, 1, 3, GREYD); P(12, 5 + o, 1, 2, GREYD); P(14, 6 + o, 1, 1, GREYD);
      if (!eyesClosed) { P(5, 5 + o, 2, 1, BROW); P(9, 5 + o, 2, 1, BROW); }
      if (eyesClosed) { P(5, 7 + o, 2, 1, BROW); P(9, 7 + o, 2, 1, BROW); }
      else { P(5, 6 + o, 2, 2, '#2a2030'); P(9, 6 + o, 2, 2, '#2a2030'); P(5, 6 + o, 1, 1, '#ffffff'); P(9, 6 + o, 1, 1, '#ffffff'); }
      P(7, 8 + o, 2, 1, SKD);
      // bruine snor, de baard is grijs aan de kin en de wangen
      P(3, 8 + o, 1, 3, BEARDG); P(12, 8 + o, 1, 3, BEARDD); P(4, 10 + o, 8, 1, BEARDG); P(4, 11 + o, 8, 1, BEARDD); P(5, 9 + o, 6, 1, BEARD); P(5, 10 + o, 1, 1, BEARD); P(10, 10 + o, 1, 1, BEARD); P(7, 11 + o, 2, 1, BEARDG);
      P(7, 10 + o, 2, 1, '#d08470');
    } else {
      P(4, 0 + o, 8, 1, HAIR); P(3, 1 + o, 10, 1, HAIR); P(2, 2 + o, 12, 8, HAIR); P(1, 3 + o, 14, 5, HAIR); P(3, 10 + o, 10, 1, HAIRD); P(13, 3 + o, 2, 5, HAIRD); P(13, 8 + o, 1, 2, HAIRD);
      for (const [x, y] of [[5, 0], [10, 0], [3, 2], [8, 1], [6, 3], [11, 3], [2, 5], [9, 5], [4, 7], [12, 6], [7, 7], [10, 8], [3, 9]]) { P(x, y + o, 2, 1, HAIRL); P(x - 1, y + 1 + o, 1, 1, HAIRL); P(x + 1, y + 1 + o, 1, 1, HAIRD); } // krullen
      P(14, 5 + o, 1, 2, GREYD); P(1, 6 + o, 1, 1, GREYD);
      P(4, 11 + o, 8, 1, SKD); if (!KIT.romp) P(4, 12 + o, 8, 1, BLUED);
    }
  } else {
    const flip = dir === 'right';
    const R = (x, y, w, h, c) => p.rect(flip ? 16 - x - w : x, y, w, h, c);
    if (idle) { leg(R, 6, 20, 4, 8, 0); R(5, 28, 5, 2, SHOE); R(5, 28, 5, 1, SHOEL); }
    else if (hold !== 2) for (let y = 0; y < 7; y++) { const x = 7 + Math.round((sw * 1.3 * y) / 6); if (y > (KIT.lang ? 4 : 3)) R(x, 13 + o + y, 2, 1, HANDD); else plaid(R, x, 13 + o + y, 2, 1, o, true); } // verste arm zwaait tegengesteld
    plaid(R, 5, 12 + o, 7, 9, o); plaid(R, 10, 13 + o, 2, 8, o, true); R(5, 20 + o, 1, 1, JEANS); if (KIT.romp) KIT.romp(R, 'left', o); else R(5, 12 + o, 4, 1, BLUED);
    // mouw met een omslag bij de elleboog; naar links zie je zijn linkerarm, en dus het horloge
    if (armUp) { plaid(R, 4, 13, 3, 5 - armUp + 1, 0); R(4, 19 - armUp, 3, 1, BLUED); R(4, 20 - armUp, 3, 2, HAND); }
    else if (hold === 2 || hold === 5) { R(5, 13 + o, 4, 3, BLUE); R(5, 15 + o, 4, 1, LINE); R(4, 15 + o, 3, 3, BLUE); R(3, 15 + o, 1, 3, BLUED); R(-1, 15 + o, 4, 3, ARM); R(-1, 17 + o, 4, 1, ARMD); if (KIT.lang) R(-1, 15 + o, 2, 3, HAND); else if (!flip) R(1, 15 + o, 1, 3, WATCH); }
    else if (hold === 3) { R(6, 13 + o, 3, 4, BLUE); R(6, 16 + o, 3, 1, LINE); R(5, 14 + o, 1, 3, BLUED); R(1, 13 + o, 4, 3, ARM); R(3, 15 + o, 2, 1, ARMD); if (KIT.lang) R(1, 13 + o, 2, 3, HAND); else if (!flip) R(3, 13 + o, 1, 3, WATCH); }
    else if (hold === 4) { for (let y = 0; y < 6; y++) { const x = 6 - Math.round(y * 0.7); R(x, 13 + o + y, 3, 1, y > 3 ? ARM : y === 3 ? BLUED : y === 1 ? LINE : BLUE); } R(1, 18 + o, 3, 3, HAND); R(1, 20 + o, 3, 1, HANDD); }
    // de mouw heeft een donker randje, zodat de arm loskomt van de ruit op het lijf
    else for (let y = 0; y < 8; y++) { // elleboog: de onderarm buigt iets extra naar voren
      const x = 7 - Math.round(((hold === 1 ? 0 : sw) * 1.25 * y) / 7 + (walk && y > 4 ? 0.6 : 0)), skin = y > (KIT.lang ? 5 : 3), cuff = KIT.lang ? 5 : 3, watch = !flip && !KIT.lang && y === 5;
      R(x - 1, 13 + o + y, 1, 1, skin ? OUT : BLUED); R(x, 13 + o + y, 3, 1, watch ? WATCH : skin ? HAND : y === cuff ? BLUED : y === 1 ? LINE : BLUE); if (skin || y === 1) R(x + (y === 1 ? 1 : 2), 13 + o + y, 1, 1, watch ? DIAL : skin ? HANDD : CROSS); R(x + 3, 13 + o + y, 1, 1, skin ? OUT : BLUED);
    }
    R(3, 2 + o, 10, 10, SK); R(2, 7 + o, 1, 2, SK);
    if (HOOFD) hoofd(R, 'left', o, HOOFD, eyesClosed);
    else {
    // krullen tot in de nek, met een grijze pluk boven het oor
    R(4, 0 + o, 8, 1, HAIR); R(3, 1 + o, 11, 2, HAIR); R(3, 3 + o, 2, 1, HAIR); R(7, 3 + o, 8, 1, HAIR); R(9, 4 + o, 6, 5, HAIR); R(10, 9 + o, 4, 2, HAIR); R(11, 11 + o, 2, 1, HAIRD); R(13, 4 + o, 2, 4, HAIRD); R(12, 8 + o, 2, 2, HAIRD); R(2, 2 + o, 1, 1, HAIR);
    for (const [x, y] of [[5, 0], [9, 0], [3, 1], [7, 1], [11, 2], [8, 3], [12, 4], [11, 7], [13, 6], [11, 9]]) R(x, y + o, 2, 1, HAIRL);
    for (const [x, y] of [[6, 2], [10, 1], [10, 3]]) R(x, y + o, 1, 1, HAIRD);
    R(8, 4 + o, 3, 1, GREY); R(8, 5 + o, 4, 1, GREY); R(10, 6 + o, 2, 1, GREYD); R(8, 6 + o, 1, 2, BEARDG);
    R(9, 6 + o, 2, 2, SK); R(10, 7 + o, 1, 1, SKD); R(9, 10 + o, 2, 2, SKD);
    if (!eyesClosed) R(4, 5 + o, 2, 1, BROW);
    if (eyesClosed) R(4, 7 + o, 2, 1, BROW); else { R(4, 6 + o, 2, 2, '#2a2030'); R(4, 6 + o, 1, 1, '#ffffff'); }
    R(8, 8 + o, 2, 2, BEARDG); R(3, 10 + o, 6, 1, BEARDG); R(3, 11 + o, 6, 1, BEARDD); R(3, 9 + o, 4, 1, BEARD); R(5, 10 + o, 1, 1, BEARD); R(3, 10 + o, 1, 1, '#d08470');
    }
  }
  if (KIT.hoofd) KIT.hoofd((x, y, w, h, c) => p.rect(dir === 'right' ? 16 - x - w : x, y, w, h, c), dir === 'right' ? 'left' : dir, o); // baard of halsdoek
  if (MESSY) mess(p, dir, o);
}
let MESSY = false;
function mess(p, dir, o) { // haar in de war, overhemd scheef dicht, slip uit de broek en een kus op de wang
  const flip = dir === 'right', R = (x, y, w, h, c) => p.rect(flip ? 16 - x - w : x, y, w, h, c), LIP = '#ff2868';
  for (const [x, y, w, h] of [[1, 1, 2, 1], [3, 0, 1, 1], [0, 4, 1, 2], [13, 0, 2, 1], [14, 2, 1, 1], [15, 5, 1, 2], [6, 0, 1, 1], [0, 2, 1, 1]]) R(x, y + o, w, h, HOOFD ? HOOFD.haar[0] : HAIR);
  if (dir === 'up') { if (!KIT.romp) plaid(R, 8, 21 + o, 4, 2, o, true); return; }
  if (KIT.romp) { R(3, 8 + o, 3, 1, LIP); R(3, 9 + o, 1, 1, LIP); R(5, 9 + o, 1, 1, LIP); return; }
  if (dir === 'down') { R(3, 8 + o, 3, 1, LIP); R(3, 9 + o, 1, 1, LIP); R(5, 9 + o, 1, 1, LIP); R(4, 10 + o, 1, 1, LIP); R(10, 12 + o, 2, 1, LIP); R(6, 14 + o, 3, 3, SK); R(6, 17 + o, 2, 3, TEE); plaid(R, 4, 20 + o, 4, 3, o); R(4, 23 + o, 3, 1, BLUED); }
  else { R(6, 8 + o, 3, 1, LIP); R(6, 9 + o, 1, 1, LIP); R(8, 9 + o, 1, 1, LIP); plaid(R, 5, 20 + o, 4, 3, o); }
}

// ---------- lopen ----------
// Vier duidelijke poses per cyclus (twee stappen), gekoppeld aan de afgelegde afstand: benen uit elkaar, ene knie op,
// benen uit elkaar, andere knie op. Weinig poses die je elk goed ziet; veel kleine pasjes leken op schaatsen.
export const WALK_FRAMES = 4;
export const WALK_CYCLE = 22; // px per cyclus
// het lijf zakt een pixel als de voeten uit elkaar staan en komt omhoog als de benen elkaar passeren
const walkDip = (f) => (f % 2 ? 0 : 1);
// zijaanzicht, per rij van heup naar enkel de plek van het been (vooruit = +); shoe = [x, y, breedte]
const SIDE_LEG = [
  { rows: [0, 1, 1, 2, 2, 3, 3, 4], shoe: [4, 28, 5] },                   // voor, op de grond
  { rows: [0], shoe: [0, 28, 5] },                                        // recht onder het lijf
  { rows: [0, 0, -1, -1, -2, -3, -4], shoe: [-6, 27, 4], toe: [-4, 29, 2] }, // achter, afzetten op de tenen
  { rows: [1, 2, 3, 2, 1], shoe: [0, 25, 4] },                            // knie op, voet van de grond
];
// voor- en achteraanzicht: hoe ver de voet in de looprichting staat en hoe hoog hij is opgetild
const VERT_LEG = [[2, 0], [0, 0], [-1, 0], [0, 5]];

function walkLegs(p, dir, f) {
  if (dir === 'left' || dir === 'right') {
    const R = (x, y, w, h, c) => p.rect(dir === 'right' ? x : 16 - x - w, y, w, h, c);
    for (const near of [false, true]) {
      const q = SIDE_LEG[(f + (near ? 0 : 2)) % 4], x0 = near ? 6 : 7;
      const n = q.shoe[1] - 20; // aantal rijen tot de schoen
      for (let j = 0; j < n; j++) R(x0 + q.rows[Math.min(q.rows.length - 1, j)], 20 + j, j < 2 ? 4 : 3, 1, legC(20 + j, !near));
      if (near) for (let j = 1; j < n; j++) R(x0 + q.rows[Math.min(q.rows.length - 1, j)], 20 + j, 1, 1, legC(20 + j, true));
      R(x0 + q.shoe[0], q.shoe[1], q.shoe[2], 2, near ? SHOE : SOLE); if (near) R(x0 + q.shoe[0], q.shoe[1], q.shoe[2], 1, SHOEL);
      if (q.toe) R(x0 + q.toe[0], q.toe[1], q.toe[2], 1, near ? SHOE : SOLE);
    }
    return;
  }
  const down = dir === 'down', legs = [0, 1].map((i) => { const [k, lift] = VERT_LEG[(f + i * 2) % 4]; return { x: i ? 8 : 4, y: 28 + (down ? k : -k) - lift, lift, back: k < 0 }; });
  legs.sort((a, b) => a.y - b.y);
  legs.forEach((l, i) => { // het been dat het dichtst bij de camera is, is lichter
    const P = (x, y, w, h, c) => p.rect(x, y, w, h, c); leg(P, l.x, 20, 4, l.y - 20, !i); leg(P, l.x === 4 ? 7 : 8, 20, 1, l.y - 20, true);
    if (!down && l.back && l.lift) { p.rect(l.x, l.y, 4, 2, '#38200f'); p.rect(l.x + 1, l.y, 2, 1, '#6a4428'); } // je ziet de zool
    else { p.rect(l.x, l.y, 4, 2, SHOE); p.rect(l.x, l.y, 4, 1, SHOEL); }
  });
}

// armen zwaaien tegen de benen in
const ARM_SWING = [-3, 0, 3, 0];
export function charSheet(messy = false, kit = 'blauw') {
  MESSY = messy; wear(kit);
  const sheet = {};
  for (const d of ['down', 'up', 'left', 'right']) {
    sheet[d] = Array.from({ length: WALK_FRAMES }, (_, f) => makeSprite(16, 32, (p) => { walkLegs(p, d, f); drawChar(p, d, { swing: ARM_SWING[f], dip: walkDip(f) }); }));
    sheet[d + 'Blink'] = makeSprite(16, 30, (p) => drawChar(p, d, null, { eyesClosed: true }));
    sheet[d + 'Idle'] = makeSprite(16, 30, (p) => drawChar(p, d));
    for (const h of [1, 2, 3, 4]) { // met een vuilniszak (1), de wasmand (2), de paraplu (3) of de stofzuiger (4)
      sheet[d + 'Hold' + h] = Array.from({ length: WALK_FRAMES }, (_, f) => makeSprite(16, 32, (p) => { walkLegs(p, d, f); drawChar(p, d, { swing: ARM_SWING[f], dip: walkDip(f) }, { hold: h }); }));
      sheet[d + 'HoldIdle' + h] = makeSprite(16, 30, (p) => drawChar(p, d, null, { hold: h }));
    }
    sheet[d + 'HoldBlink1'] = makeSprite(16, 30, (p) => drawChar(p, d, null, { hold: 1, eyesClosed: true }));
    sheet[d + 'Giet'] = makeSprite(16, 30, (p) => drawChar(p, d, null, { hold: 5 }));
    sheet[d + 'Use'] = makeSprite(16, 30, (p) => drawChar(p, d, null, { armUp: 4 }));
  }
  const lie = (closed) => {
    const src = makeSprite(16, 30, (p) => drawChar(p, 'down', null, { eyesClosed: closed }));
    const c = canvas(src.height, src.width), ctx = c.getContext('2d');
    ctx.translate(0, src.width); ctx.rotate(-Math.PI / 2); ctx.drawImage(src, 0, 0);
    return c;
  };
  sheet.lie = lie(true); sheet.lieOpen = lie(false); sheet.kit = kit;
  MESSY = false; wear('blauw'); return sheet;
}

// ---------- gereedschap (pictogrammen; ook klein in de hand) ----------
export const TOOL_ICONS = {
  hand: (p) => { p.rect(4, 6, 8, 7, '#f8c898'); p.rect(4, 2, 2, 5, '#f8c898'); p.rect(7, 1, 2, 6, '#f8c898'); p.rect(10, 2, 2, 5, '#f8c898'); p.rect(12, 7, 2, 4, '#f8c898'); p.rect(5, 12, 6, 2, '#d89870'); },
  hoe: (p) => { p.line(3, 14, 11, 4, '#a8743e'); p.line(4, 14, 12, 4, '#c89058'); p.rect(9, 1, 6, 3, '#9aa4b0'); p.rect(9, 1, 6, 1, '#e0e8f0'); },
  can: (p) => { p.rect(2, 6, 9, 8, '#4a90d0'); p.rect(2, 6, 9, 1, '#8ac0f0'); p.rect(10, 8, 3, 2, '#4a90d0'); p.rect(12, 5, 3, 3, '#4a90d0'); p.rect(4, 3, 5, 3, '#2a6aa8'); },
  seeds: (p) => { p.rect(3, 4, 10, 11, '#e8d098'); p.rect(3, 4, 10, 2, '#c0a070'); p.rect(6, 8, 4, 4, '#6ab04a'); p.px(7, 9, '#a8e070'); },
  vacuum: (p) => { p.rect(2, 9, 9, 5, '#d04a4a'); p.rect(2, 9, 9, 1, '#f08a8a'); p.rect(3, 14, 2, 1, '#333'); p.rect(8, 14, 2, 1, '#333'); p.line(10, 9, 13, 2, '#555'); p.rect(12, 1, 3, 2, '#333'); },
  sponge: (p) => { p.rect(2, 6, 11, 7, '#f0d040'); p.rect(2, 6, 11, 2, '#6ab04a'); p.px(6, 10, '#c8a820'); p.px(10, 11, '#c8a820'); p.rect(12, 2, 2, 2, '#bfe4ff'); p.px(10, 3, '#bfe4ff'); },
};
export function toolIcon(name) { return makeSprite(16, 16, TOOL_ICONS[name]); }


// wat je draagt; [x, y] is de plek ten opzichte van het poppetje, per kijkrichting. behind = achter het lijf
export const trashBag = () => makeSprite(10, 12, (p) => { p.rect(3, 0, 3, 3, '#e8c838'); p.rect(4, 0, 1, 2, '#fff0a0'); p.poly([[3, 2], [6, 2], [10, 7], [9, 12], [1, 12], [0, 7]], '#30343e'); p.rect(1, 6, 8, 5, '#30343e'); p.rect(2, 5, 2, 4, '#5c6474'); p.rect(3, 4, 1, 2, '#8890a4'); p.rect(6, 7, 1, 3, '#1c1e26'); p.rect(2, 11, 6, 1, '#1c1e26'); });
export const laundryBasket = (side = false) => makeSprite(side ? 12 : 18, 11, (p, W) => {
  const c = ['#f4f4ee', '#e86a6a', '#6a9ae8', '#e8c84a']; for (let i = 0; i < W / 4; i++) { p.rect(1 + i * 4, 1 - (i % 2), 4, 4, c[i % 4]); p.rect(1 + i * 4, 1 - (i % 2), 4, 1, '#ffffff'); }
  p.rect(0, 3, W, 2, '#ecc488'); p.rect(0, 4, W, 1, '#8c5c30'); p.rect(1, 5, W - 2, 6, '#c8945c'); for (let y = 5; y < 11; y += 2) for (let x = 1 + ((y >> 1) % 2) * 2; x < W - 1; x += 4) p.rect(x, y, 2, 1, '#e4b478'); p.rect(1, 10, W - 2, 1, '#8c5c30');
});
export const CARRY = {
  trash: { down: [-6, 20], up: [12, 20], left: [5, 20], right: [1, 20] },
  laundry: { down: [-1, 15], up: [-1, 14, true], left: [-11, 13], right: [15, 13] },
};

// Frans op de roeitrainer, van inhaal (0) tot doorgetrokken (ROW_FRAMES - 1). Het toestel staat 14 px lager in het vak dan het losse meubel.
export const ROW_FRAMES = 6, ROW_TOP = 14;
export function rowFrames(messy = false, kit = 'blauw') {
  wear(kit); const [dij, dijD] = [JEANS, JEANSD];
  const limb = (p, x0, y0, x1, y1, c) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) p.rect(Math.round(x0 + ((x1 - x0) * i) / n) - 1, Math.round(y0 + ((y1 - y0) * i) / n) - 1, 3, 3, c); };
  const frames = Array.from({ length: ROW_FRAMES }, (_, i) => makeSprite(54, 24 + ROW_TOP, (p, w, h, x) => {
    x.translate(0, ROW_TOP); MESSY = messy;
    const k = i / (ROW_FRAMES - 1), slide = Math.min(1, k * 1.35), hip = Math.round(27 + slide * 9), lean = Math.round(-1 + k * 3), pull = k > 0.7, bx = hip - 9, by = -10; // eerst de benen, dan de rug, dan de armen
    // toestel: rail, vliegwiel met draaiende spaken, scherm en voetplaat
    p.rect(12, 16, 36, 3, '#3a3d44'); p.rect(12, 16, 36, 1, '#7c828c'); p.rect(43, 19, 3, 4, '#26282d'); p.rect(4, 21, 12, 2, '#26282d'); p.ellipse(9, 13, 8, 8, '#1f2025'); p.ellipse(9, 13, 6, 6, '#3a3d44');
    for (let q = 0; q < 3; q++) { const a = (q / 3) * Math.PI + i * 0.35; p.line(9 - Math.cos(a) * 5, 13 - Math.sin(a) * 5, 9 + Math.cos(a) * 5, 13 + Math.sin(a) * 5, '#5c626e'); } p.ellipse(9, 13, 2, 2, '#8c929c');
    p.line(14, 8, 18, 0, '#26282d'); p.line(15, 8, 19, 0, '#26282d'); p.rect(15, 0, 8, 5, '#1f2025'); p.rect(16, 1, 6, 3, i % 2 ? '#8cd8a8' : '#6cb898'); p.rect(17, 2, 1 + Math.round(k * 3), 1, '#1f4038');
    p.rect(hip - 5, 12, 10, 3, '#1f2025'); p.rect(hip - 5, 12, 10, 1, '#5c606a'); p.rect(hip - 3, 15, 6, 1, '#26282d');
    // benen: voeten vast op de plaat, de knie zakt als hij naar achteren schuift
    const fx = 20, fy = 13, hy = 11, d = Math.hypot(hip - fx, hy - fy), up = Math.sqrt(Math.max(0, 8.6 * 8.6 - (d / 2) ** 2)), kx = (hip + fx) / 2 - up * 0.1, ky = (hy + fy) / 2 - up;
    limb(p, hip + 1, hy, kx + 2, ky, dijD); limb(p, kx + 2, ky, fx + 2, fy, dijD);
    // bovenlijf: kijkt naar het scherm, armen gestrekt of tegen de borst
    const hx = pull ? bx + 5 + lean : bx + lean, hv = pull ? by + 17 : by + 16; p.line(14, 10, hx, hv, '#b8bcc8');
    for (const [y, n, s] of [[-2, 14, lean], [12, 5, Math.round(lean / 2)], [17, 5, 0]]) { x.save(); x.beginPath(); x.rect(bx + s - 4, by + y, 26, n); x.clip(); x.translate(bx + s, by); drawChar(p, 'left', null, pull ? { armUp: 4 } : { hold: 2 }); x.restore(); }
    limb(p, hip, hy, kx, ky, JEANS); limb(p, kx, ky, fx, fy, dij); p.rect(fx - 3, fy - 2, 3, 6, SHOE); p.rect(fx - 3, fy - 2, 1, 6, SHOEL); p.rect(fx - 4, fy + 2, 7, 2, SHOE); p.rect(fx - 5, fy - 3, 1, 8, '#26282d');
    p.rect(hx - 1, hv - 2, 2, 5, '#3a2a20'); p.rect(hx - 1, hv - 2, 1, 4, '#8c6040');
  }));
  MESSY = false; wear('blauw'); return frames;
}

// Frans in bad: hoofd op de rand, een arm over de rand, schuim op het water en zijn tenen erbovenuit. tub = het lege bad;
// het tekenvak is BATH_X breder aan beide kanten en BATH_TOP hoger, voor het hoofd en de damp.
export const BATH_FRAMES = 16, BATH_X = 5, BATH_TOP = 20;
export function bathFrames(sheet, tub) {
  return Array.from({ length: BATH_FRAMES }, (_, f) => {
    const c = canvas(tub.width + BATH_X * 2, tub.height + BATH_TOP), x = c.getContext('2d'), p = new Pen(x), bob = f % 8 < 4 ? 0 : 1; x.drawImage(tub, BATH_X, BATH_TOP);
    x.translate(BATH_X, BATH_TOP); // vanaf hier: maten van het bad, het water loopt van (3, 4) tot (13, 29)
    p.rect(2, 4, 12, 26, '#8398a4'); p.rect(3, 4, 10, 25, '#78bcd4'); p.rect(3, 4, 1, 25, '#5c9cb8'); for (let i = 0; i < 4; i++) p.rect(4 + ((i * 3 + (f >> 2)) % 7), 21 + i * 2, 2, 1, '#b4e4f0');
    p.rect(3, 9, 10, 6, SK); p.rect(12, 9, 1, 6, SKD); p.rect(5, 9, 6, 1, SKD); p.rect(7, 12, 2, 1, SKD); // schouders en borst
    p.rect(0, 9, 4, 8, OUT); p.rect(1, 10, 2, 6, SK); p.rect(1, 14, 2, 2, SKD); // arm over de rand
    x.drawImage(sheet[f < 11 ? 'downBlink' : 'downIdle'], 0, 0, 18, 13, -1, -4, 18, 13);
    x.save(); x.beginPath(); x.rect(3, 9, 10, 20); x.clip();
    for (const [a, b, r] of [[4, 15, 1.6], [7, 16, 2.2], [11, 15, 1.7], [5, 18, 1.6], [9, 19, 2], [12, 18, 1]]) { p.ellipse(a, b + bob, r, r, '#a8cce0'); p.ellipse(a, b + bob - 1, r, r, '#ffffff'); } x.restore();
    p.rect(3, 23 + bob, 2, 2, '#f4fafc'); p.rect(10, 22 - bob, 3, 2, '#f4fafc');
    for (const a of [5, 9]) { p.rect(a - 1, 24, 4, 4, '#5c9cb8'); p.rect(a, 24 - (f > 11 && a === 9 ? 1 : 0), 2, 3, SK); p.rect(a, 26, 2, 1, SKD); } // tenen, soms wiebelt er een
    for (let i = 0; i < 4; i++) { // damp, stijgt op en vervaagt
      const u = (f / BATH_FRAMES + i / 4) % 1, a = [0, 11, 3, 14][i] + Math.round(Math.sin(u * 6.28 + i) * 1.5), b = Math.round(-5 - u * 14); x.globalAlpha = 0.75 * Math.sin(u * Math.PI); p.rect(a, b, 2, 3, '#ffffff'); p.rect(a + 1, b - 2, 1, 2, '#ffffff');
    }
    x.globalAlpha = 1; return c;
  });
}

// Rode slee-stofzuiger: Frans houdt de zuigbuis vast, de slee rolt achter hem aan. Twee lagen: achter en voor het poppetje.
// Tekenvak 56 x 56 met het poppetje op (VAC, VAC); naar rechts is het spiegelbeeld van naar links.
export const VAC = 20;
const vacLayer = (draw) => makeSprite(56, 56, (p, w, h, x) => { x.translate(VAC - 1, VAC - 1); draw(p); });
const sled = (p, x, y) => { p.rect(x + 1, y, 11, 8, '#d83840'); p.rect(x, y + 2, 13, 5, '#d83840'); p.rect(x + 1, y, 10, 2, '#ff8878'); p.rect(x + 1, y + 6, 11, 2, '#982030'); p.rect(x + 4, y + 3, 5, 2, '#f0e0c0'); p.rect(x + 1, y + 8, 3, 2, '#30343e'); p.rect(x + 9, y + 8, 3, 2, '#30343e'); };
const hose = (p, pts) => pts.slice(1).forEach(([x, y], i) => { p.line(pts[i][0], pts[i][1], x, y, '#50586c'); p.line(pts[i][0], pts[i][1] + 1, x, y + 1, '#343a4c'); });
const tube = (p, x0, y0, x1, y1) => { p.line(x0, y0, x1, y1, '#e8ecf4'); p.line(x0 + 1, y0, x1 + 1, y1, '#98a4b8'); };
export function vacuumLayers() {
  const side = { back: vacLayer((p) => { hose(p, [[19, 23], [17, 18], [12, 16], [6, 17], [2, 19]]); sled(p, 18, 20); }), front: vacLayer((p) => { p.line(3, 18, 5, 17, '#343a4c'); tube(p, 2, 19, -7, 27); p.rect(-13, 27, 9, 3, '#404858'); p.rect(-13, 27, 9, 1, '#8890a8'); p.rect(1, 19, 2, 2, '#f0b088'); }) };
  const flip = (c) => { const q = document.createElement('canvas'); q.width = c.width; q.height = c.height; const x = q.getContext('2d'); x.scale(-1, 1); x.drawImage(c, -(VAC * 2 + 16), 0); return q; };
  return {
    left: side, right: { back: flip(side.back), front: flip(side.front) },
    down: { back: vacLayer((p) => { hose(p, [[20, 14], [16, 11], [10, 13], [4, 17]]); sled(p, 16, 12); }), front: vacLayer((p) => { hose(p, [[-1, 16], [2, 18]]); tube(p, 2, 20, 3, 33); p.rect(-2, 33, 11, 3, '#404858'); p.rect(-2, 33, 11, 1, '#8890a8'); p.rect(2, 19, 2, 2, '#f0b088'); }) },
    up: { back: vacLayer((p) => { tube(p, 13, 19, 17, 11); p.rect(12, 8, 11, 3, '#404858'); p.rect(12, 8, 11, 1, '#8890a8'); }), front: vacLayer((p) => { hose(p, [[13, 20], [17, 24], [15, 29], [10, 31]]); sled(p, 0, 30); }) },
  };
}

// De gieter in Frans zijn hand, per kijkrichting: loop = hangend aan zijn arm, giet = schuin naar voren, ook met een hand.
// tuit is de plek van de broes bij het gieten (in de maat van het poppetje), daar komt het water uit.
const GI = '#2f78b4', GIL = '#5ca4d8', GIH = '#a4d4f0', GID = '#1f5484';
export function canLayers() {
  const hand = (p, x, y) => { p.rect(x, y, 2, 2, '#f4c09a'); p.rect(x + 1, y + 1, 1, 1, '#d4906e'); };
  const bol = (p, x, y, w, h) => { p.rect(x, y, w, h, GI); p.rect(x, y, 2, h, GIL); p.rect(x + w - 2, y, 2, h, GID); p.rect(x, y, w, 1, GIH); p.rect(x, y + h - 2, w, 1, GID); };
  const side = {
    loop: vacLayer((p) => { p.line(4, 27, 0, 22, GI); p.line(4, 28, 0, 23, GID); p.rect(-2, 20, 2, 3, GIL); p.rect(-2, 20, 1, 3, GIH); p.rect(5, 20, 6, 1, GID); p.rect(4, 21, 1, 2, GID); p.rect(11, 21, 1, 2, GID); bol(p, 4, 22, 8, 7); hand(p, 7, 19); }),
    giet: vacLayer((p) => { p.line(-5, 21, -10, 21, GI); p.line(-5, 22, -10, 22, GID); p.rect(-12, 20, 2, 4, GIL); p.rect(-12, 20, 1, 4, GIH);
      for (let i = 0; i < 8; i++) { const y = 17 + Math.round(i * 0.5); p.rect(2 - i, y, 1, 6, i < 2 ? GID : i > 5 ? GIL : GI); p.rect(2 - i, y, 1, 1, GIH); p.rect(2 - i, y + 5, 1, 1, GID); }
      p.line(2, 15, -3, 17, GID); p.rect(-4, 17, 1, 2, GID); hand(p, -1, 15); }),
  };
  const spiegel = (c) => { const q = canvas(c.width, c.height), x = q.getContext('2d'); x.scale(-1, 1); x.drawImage(c, -(VAC * 2 + 16), 0); return q; };
  return {
    left: { ...side, tuit: [-10, 24] }, right: { loop: spiegel(side.loop), giet: spiegel(side.giet), tuit: [27, 24] },
    down: { tuit: [2, 28],
      loop: vacLayer((p) => { p.rect(-1, 20, 1, 2, GID); p.rect(4, 20, 1, 2, GID); p.rect(0, 19, 4, 1, GID); bol(p, -2, 22, 8, 7); p.rect(0, 22, 4, 5, GID); p.rect(1, 25, 2, 3, GIL); p.rect(0, 21, 4, 4, GIH); p.rect(0, 24, 4, 1, GIL); p.rect(1, 22, 2, 1, GI); p.rect(1, 23, 2, 1, GIL); hand(p, 1, 18); }),
      giet: vacLayer((p) => { p.rect(0, 18, 6, 1, GID); p.rect(-1, 18, 1, 3, GID); p.rect(6, 18, 1, 3, GID); bol(p, -2, 20, 9, 6); p.rect(1, 22, 3, 3, GI); p.rect(0, 24, 5, 4, GIH); p.rect(0, 27, 5, 1, GIL); p.rect(1, 25, 3, 1, GI); p.rect(1, 26, 3, 1, GIL); hand(p, 2, 17); }) },
    up: { tuit: [19, 7],
      loop: vacLayer((p) => { p.rect(11, 20, 6, 1, GID); p.rect(11, 20, 1, 2, GID); p.rect(16, 20, 1, 2, GID); bol(p, 10, 22, 8, 7); p.rect(13, 21, 2, 6, GID); p.rect(13, 21, 1, 6, GIL); hand(p, 13, 19); }),
      giet: vacLayer((p) => { p.line(17, 13, 19, 9, GI); p.line(18, 13, 20, 9, GID); p.rect(17, 6, 5, 2, GIL); p.rect(17, 6, 5, 1, GIH); bol(p, 11, 11, 8, 7); p.rect(13, 14, 5, 1, GID); hand(p, 14, 15); }) },
  };
}

// rode paraplu voor in de regen; Frans houdt de steel vast
export const umbrella = () => makeSprite(28, 13, (p) => {
  for (let y = 0; y < 10; y++) { const w = Math.round(13 * Math.sqrt(1 - ((9 - y) / 10) ** 2)); for (let x = -w; x < w; x++) { const seg = Math.floor(((x / Math.max(1, w)) + 1) * 2.5); p.px(14 + x, 1 + y, y < 3 ? '#f07868' : seg % 2 ? (x > 4 ? '#a02030' : '#c83040') : (x > 4 ? '#b8a898' : '#f0e4d0')); } }
  for (const x of [3, 8, 14, 19, 24]) p.rect(x - 1, 11, 2, 1, '#782028'); p.rect(13, 0, 2, 1, '#f8d878');
});
