// Vloer- en grondmaterialen in 16-bit stijl: weinig ruis, duidelijke tegels/planken, verzadigde kleuren.
// Per pixel een kleur, in wereldcoördinaten (16 px = 1 m) zodat alles naadloos doorloopt.
import { hash, vnoise, mix } from './pix.js';

const pick = (v, cols) => cols[Math.min(cols.length - 1, Math.floor(v * cols.length))];

// houten vloerdelen: a = dwars op de plank, b = in de lengte
function deel(a, b, w, seed, cols, naad, licht, lengte) {
  const n = Math.floor(a / w), l = a - n * w, len = lengte + Math.floor(hash(n, 0, seed) * 26), off = Math.floor(hash(n, 1, seed + 1) * len), s = Math.floor((b + off) / len), t = b + off - s * len;
  if (l === w - 1) return naad; if (t === 0) return mix(naad, cols[0], 0.25);
  let c = pick(hash(s, n, seed + 2), cols); const g = vnoise(b, n * 19 + l * 3.7, 9, seed + 3);
  if (g > 0.7) c = mix(c, naad, 0.24); else if (g < 0.2) c = mix(c, licht, 0.24);
  const kx = 8 + Math.floor(hash(s, n, seed + 4) * (len - 16)), k = Math.hypot((t - kx) * 0.6, l - (w - 1) / 2 + 0.5); // noest
  if (hash(s, n, seed + 5) < 0.2) { if (k < 0.8) return mix(naad, [40, 20, 24], 0.2); if (k < 1.7) return mix(c, naad, 0.5); }
  if ((t === 2 || t === len - 2) && (l === 1 || l === w - 3)) c = mix(c, naad, 0.55);   // spijkers
  return l === 0 ? mix(c, licht, 0.5) : c;
}

export const MAT = {
  grass(x, y) {
    // zonnig gazon: grote zachte vlekken, daarover losse sprietjes in lichte en donkere tinten
    const n = vnoise(x, y, 40, 1);
    const k = n < 0.36 ? 0 : 1;                       // rustige, egale vlakken in twee tinten
    const cols = [[88, 160, 60], [102, 176, 66]];
    const tx = Math.floor(x / 5), ty = Math.floor(y / 4), lx = x - tx * 5, ly = y - ty * 4, h = hash(tx, ty, 3);
    const ox = Math.floor(hash(tx, ty, 4) * 3), oy = Math.floor(hash(tx, ty, 5) * 2);
    if (h < 0.13) {
      if (lx === ox && (ly === oy || ly === oy + 1)) return [162, 214, 84];
      if (lx === ox + 1 && (ly === oy + 1 || ly === oy + 2)) return [62, 128, 46];
      if (h < 0.09 && lx === ox + 2 && ly === oy) return [146, 204, 76];
    } else if (h < 0.17 && lx === ox && ly === oy + 1) return [66, 132, 46];
    if (hash(tx, ty, 9) < 0.012) { if (lx === 2 && ly === 2) return [252, 226, 96]; if ((lx === 1 || lx === 3) && ly === 2) return [252, 252, 244]; if (lx === 2 && (ly === 1 || ly === 3)) return [252, 252, 244]; }
    return cols[k];
  },
  wild(x, y) { // ruig groen buiten de tuin
    const c = MAT.grass(x + 700, y + 300);
    return mix([c[0] * 0.72, c[1] * 0.8, c[2] * 0.86], [40, 90, 60], 0.18);
  },
  soil(x, y) {
    const n = vnoise(x, y, 5, 50), h = hash(x, y, 52);
    let c = n < 0.35 ? [98, 64, 44] : n < 0.7 ? [114, 76, 50] : [130, 88, 58];
    if (h < 0.05) c = [74, 48, 36]; else if (h > 0.965) c = [164, 122, 84];
    else if (hash(x >> 1, y >> 1, 53) < 0.05) c = [148, 104, 70];
    return c;
  },
  border(x, y) { // beplante rand: aarde met bladafval
    const h = hash(x >> 1, y, 57);
    if (h < 0.08) return [70, 116, 54]; if (h > 0.96) return [178, 122, 62];
    return mix(MAT.soil(x, y), [58, 56, 40], 0.35);
  },
  patio(x, y) { // grijze betontegels, per vier omlijst door een rij klinkers (zoals op de foto's)
    const P = 23, tx = Math.floor(x / P), ty = Math.floor(y / P), lx = x - tx * P, ly = y - ty * P;
    if (lx >= 19 || ly >= 19) {
      const along = lx >= 19 ? y : x, ac = lx >= 19 ? lx - 19 : ly - 19;
      if (ac === 0 || ac === 3) return hash(x, y, 21) < 0.42 ? [98, 124, 62] : [104, 92, 78];
      const b = Math.floor(along / 5); if (along - b * 5 === 4) return [104, 92, 78];
      return pick(hash(b, tx * 7 + ty, 24), [[158, 116, 84], [142, 104, 80], [170, 130, 94], [132, 108, 92]]);
    }
    const sx = lx < 9 ? lx : lx - 10, sy = ly < 9 ? ly : ly - 10;
    if (lx === 9 || ly === 9) return hash(x, y, 21) < 0.35 ? [104, 128, 70] : [120, 116, 104];
    const s = hash(tx * 2 + (lx > 9 ? 1 : 0), ty * 2 + (ly > 9 ? 1 : 0), 22);
    let c = pick(s, [[178, 174, 160], [188, 184, 168], [170, 164, 152], [194, 188, 174]]);
    if (sy === 0 || sx === 0) c = mix(c, [226, 222, 206], 0.5); else if (sy === 8 || sx === 8) c = mix(c, [128, 122, 112], 0.5);
    const g = hash(x, y, 23); if (g < 0.06) c = mix(c, [120, 116, 104], 0.5); else if (g > 0.95) c = mix(c, [232, 228, 214], 0.5);
    if (vnoise(x, y, 7, 25) > 0.8) c = mix(c, [136, 150, 104], 0.4);
    return c;
  },
  klinker(x, y) { // oud klinkerpad in gemengde bruinen
    const row = Math.floor(y / 3), off = (row & 1) * 3, bx = Math.floor((x + off) / 6), lx = (x + off) - bx * 6, ly = y - row * 3;
    if (lx === 5 || ly === 2) return hash(x, y, 33) < 0.16 ? [92, 116, 58] : [92, 74, 62];
    const c = pick(hash(bx, row, 32), [[156, 118, 90], [168, 134, 100], [140, 106, 88], [178, 146, 108], [150, 110, 80], [128, 104, 92]]);
    return ly === 0 ? mix(c, [226, 196, 156], 0.28) : c;
  },
  driveway(x, y) { return mix(MAT.klinker(y, x), [186, 164, 116], 0.3); },
  kerb(x, y) { // donkere opsluitband met groen
    if (hash(x >> 1, y >> 1, 36) < 0.24) return [104, 148, 62];
    return Math.floor(y / 6) !== Math.floor((y - 1) / 6) ? [64, 60, 60] : pick(hash(0, Math.floor(y / 6), 35), [[108, 102, 100], [120, 112, 106], [96, 90, 92]]);
  },
  wallTop(x, y) { // bovenkant van het lage stenen muurtje langs het gazon
    const b = Math.floor(y / 4);
    if (y - b * 4 === 3) return [96, 62, 50];
    return mix(pick(hash(b, 1, 38), [[172, 108, 78], [156, 96, 74], [184, 122, 88], [146, 94, 80]]), [232, 190, 150], y - b * 4 === 0 ? 0.3 : 0);
  },
  gravel(x, y) { // wit split
    const cx = Math.floor((x + (Math.floor(y / 2) & 1)) / 3), cy = Math.floor(y / 2), h = hash(cx, cy, 41), lx = x + (cy & 1) - cx * 3, ly = y - cy * 2;
    if (h < 0.1) return [150, 144, 132];
    if (ly === 1 && lx === 2) return [158, 152, 140];
    const c = pick(hash(cx, cy, 42), [[214, 208, 194], [226, 221, 208], [204, 196, 180], [236, 232, 222]]);
    return ly === 0 && lx === 0 ? [250, 248, 240] : c;
  },
  oak(x, y) { // vloer beneden: brede eiken delen met nerf, afgeronde randen en af en toe een noest
    return deel(y, x, 6, 62, [[196, 151, 104], [188, 143, 97], [204, 160, 113], [182, 138, 95]], [140, 100, 66], [226, 188, 138], 46);
  },
  oakPale(x, y) { return mix(MAT.oak(x, y), [230, 218, 200], 0.42); },
  darkwood(x, y) { // slaapkamer: oude roodbruine delen (noord-zuid)
    return deel(x, y, 6, 172, [[150, 86, 54], [142, 80, 50], [158, 93, 60], [136, 75, 48]], [98, 54, 38], [182, 114, 76], 54);
  },
  pine(x, y) { // zolder: warm vurenhout (noord-zuid) met noesten
    return deel(x, y, 7, 70, [[214, 147, 88], [207, 139, 80], [221, 156, 97], [202, 134, 78]], [158, 98, 54], [240, 188, 126], 52);
  },
  terracotta(x, y) { // oude plavuizen in ruitpatroon, elk net iets anders gebakken
    const u = x + y, v = x - y + 4000, S = 12, tu = Math.floor(u / S), tv = Math.floor(v / S), lu = u - tu * S, lv = v - tv * S;
    if (lu === 0 || lv === 0) return hash(x, y, 84) < 0.3 ? [148, 104, 84] : [160, 116, 94];
    let c = pick(hash(tu, tv, 81), [[190, 112, 80], [183, 105, 74], [197, 120, 87], [177, 100, 72], [188, 108, 72]]);
    if (vnoise(x, y, 5, 83) > 0.7) c = mix(c, [160, 88, 64], 0.3); if (hash(x, y, 85) > 0.965) c = mix(c, [226, 160, 122], 0.6);
    if (lu === 1 || lv === 1) c = mix(c, [232, 168, 128], 0.36); else if (lu === S - 1 || lv === S - 1) c = mix(c, [118, 62, 50], 0.34);
    return c;
  },
  whiteTile(x, y) { // lichte tegels met een klein donker blokje op elk kruispunt
    const S = 12, lx = ((x % S) + S) % S, ly = ((y % S) + S) % S, d = Math.min(lx, S - lx) + Math.min(ly, S - ly);
    if (d < 3) return d === 2 ? [86, 104, 112] : (lx === 0 && ly === 0) ? [112, 134, 142] : [98, 118, 126];
    if (lx === 0 || ly === 0) return [184, 188, 186];
    let c = pick(hash(Math.floor(x / S), Math.floor(y / S), 82), [[228, 230, 226], [234, 236, 232], [224, 227, 224]]);
    if (lx === 1 || ly === 1) c = [246, 247, 243]; else if (lx === S - 1 || ly === S - 1) c = mix(c, [176, 180, 180], 0.4);
    return Math.abs(vnoise(x + y * 0.6, y * 1.4, 7, 86) - 0.5) < 0.025 ? mix(c, [190, 196, 198], 0.5) : c;
  },
  bathWood(x, y) { return mix(MAT.oak(x, y), [240, 220, 188], 0.34); },
  roofInside() { return [32, 26, 30]; },
  dark() { return [34, 28, 30]; },
};

// Vul een rechthoek (wereldpixels) in een ImageData-buffer met een materiaal
export function paint(img, x0, y0, x1, y1, fn, ox = 0, oy = 0) {
  const W = img.width, H = img.height, d = img.data;
  x0 = Math.max(0, Math.round(x0)); y0 = Math.max(0, Math.round(y0));
  x1 = Math.min(W, Math.round(x1)); y1 = Math.min(H, Math.round(y1));
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    const c = fn(x + ox, y + oy), i = (y * W + x) * 4;
    d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255;
  }
}
