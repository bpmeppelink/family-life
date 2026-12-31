// De hoofden van de andere karakters op het poppetje (16 x 30), naar de plaatjes van de maker. Het hoofd van Frans staat in sprites.js.
// Het kale hoofd staat er al (x 3..12, y 2..11); P(x, y, breedte, hoogte, kleur) tekent er haar, bril en baard overheen, o = hoe ver het lijf zakt.
// haar = [basis, licht, donker], bril = kleur van het montuur, baard = [basis, donker]
export const HOOFDEN = {
  bjorn: { id: 'bjorn', huid: ['#f8c4a4', '#d8947a'], haar: ['#c89450', '#ecc078', '#94642c'], soort: 'krans', bril: '#14141c', baard: ['#dca878', '#c08c5c'], stoppel: true },
  joey: { id: 'joey', huid: ['#dc9c70', '#b87450'], haar: ['#30221e', '#54403a', '#1c1412'], soort: 'kort', bril: '#241814', baard: ['#8c5c44', '#744834'], snor: true },
  jordy: { id: 'jordy', huid: ['#f8c4a4', '#d8947a'], haar: ['#94703c', '#b89460', '#6c4c28'], soort: 'dun', bril: '#18181c', piloot: true },
  maarten: { id: 'maarten', huid: ['#f4bc98', '#d08c6c'], haar: ['#b0aaa0', '#e0dcd4', '#7c766e'], soort: 'knot', baard: ['#64442e', '#8c7c6c'], vol: true },
  baspeter: { id: 'baspeter', huid: ['#f4bc94', '#d08c68'], haar: ['#6c4a2c', '#94704a', '#48301c'], soort: 'kort', baard: ['#8c6444', '#6c4a30'], lach: true, oorbel: true },
};
const OOG = '#2a2030';
export function hoofd(P, dir, o, H, dicht) {
  const [A, L, D] = H.haar, [, SD] = H.huid, Q = (x, y, w, h, c) => P(x, y + o, w, h, c), S = H.soort;
  if (dir === 'down') {
    Q(2, 6, 1, 3, H.huid[0]); Q(13, 6, 1, 3, SD); // oren
    if (S === 'krans') { // hoog voorhoofd met krullen eromheen
      Q(4, 0, 8, 1, A); Q(3, 1, 10, 1, A); Q(2, 2, 3, 2, A); Q(11, 2, 3, 2, D); Q(1, 3, 2, 4, A); Q(13, 3, 2, 4, D); Q(3, 4, 1, 1, A); Q(12, 4, 1, 1, D);
      for (const [x, y] of [[4, 0], [7, 0], [10, 0], [2, 2], [5, 1], [12, 2], [1, 4], [13, 5]]) Q(x, y, 1, 1, L); for (const [x, y] of [[6, 0], [9, 1], [2, 5], [4, 2]]) Q(x, y, 1, 1, D); Q(6, 2, 3, 1, '#ffdcc4');
    } else if (S === 'dun') { Q(4, 0, 8, 1, A); Q(3, 1, 10, 1, A); Q(3, 2, 1, 4, A); Q(12, 2, 1, 4, D); Q(2, 3, 1, 3, A); Q(13, 3, 1, 3, D); Q(5, 0, 3, 1, L); Q(4, 1, 2, 1, L); Q(6, 2, 3, 1, '#ffdcc4'); }
    else if (S === 'knot') { Q(4, 0, 8, 1, A); Q(3, 1, 10, 2, A); Q(3, 3, 1, 3, A); Q(12, 3, 1, 3, D); Q(2, 3, 1, 3, A); Q(13, 3, 1, 3, D); for (const x of [4, 6, 8, 10]) Q(x, 0, 1, 2, L); for (const x of [5, 9, 11]) Q(x, 1, 1, 2, D); }
    else { // kort haar met een kuif
      Q(4, 0, 8, 1, A); Q(3, 1, 10, 2, A); Q(3, 3, 1, 3, A); Q(12, 3, 1, 3, D); Q(2, 2, 1, 4, A); Q(13, 2, 1, 4, D); Q(4, 3, 3, 1, A); Q(10, 3, 2, 1, D); Q(5, 0, 2, 1, L); Q(9, 0, 1, 1, L); Q(6, 1, 1, 1, L); Q(4, 2, 1, 1, L); Q(8, 2, 1, 1, D); Q(11, 1, 1, 1, D);
    }
    if (H.bril) { Q(4, 6, 3, 2, H.bril); Q(9, 6, 3, 2, H.bril); Q(3, 6, 10, 1, H.bril); Q(7, 7, 2, 1, H.huid[0]); Q(4, 6, 1, 1, '#6c7484'); Q(9, 6, 1, 1, '#6c7484'); if (H.piloot) { Q(5, 8, 2, 1, H.bril); Q(9, 8, 2, 1, H.bril); } }
    else { Q(5, 5, 2, 1, H.vol ? H.baard[0] : D); Q(9, 5, 2, 1, H.vol ? H.baard[0] : D); if (dicht) { Q(5, 7, 2, 1, OOG); Q(9, 7, 2, 1, OOG); } else { Q(5, 6, 2, 2, OOG); Q(9, 6, 2, 2, OOG); Q(5, 6, 1, 1, '#ffffff'); Q(9, 6, 1, 1, '#ffffff'); } }
    Q(7, 8, 2, 1, SD);
    if (H.baard) { const [B, C] = H.baard;
      if (H.vol) { Q(3, 7, 1, 5, B); Q(12, 7, 1, 5, B); Q(4, 9, 8, 3, B); Q(4, 12, 8, 1, B); Q(5, 13, 6, 1, B); Q(6, 14, 4, 1, C); Q(6, 11, 1, 3, C); Q(8, 12, 1, 2, C); Q(10, 11, 1, 2, C); Q(7, 10, 2, 1, '#d08470'); }
      else if (H.stoppel) { Q(3, 9, 1, 2, B); Q(12, 9, 1, 2, C); Q(4, 10, 8, 2, B); Q(5, 9, 6, 1, B); Q(6, 11, 4, 1, C); Q(7, 10, 2, 1, '#c87464'); }
      else if (H.snor) { Q(5, 9, 6, 1, B); Q(7, 11, 2, 1, B); Q(5, 10, 1, 1, C); Q(10, 10, 1, 1, C); Q(6, 10, 4, 1, '#c06c5c'); }
      else { Q(3, 8, 1, 3, B); Q(12, 8, 1, 3, C); Q(4, 9, 8, 3, B); Q(5, 11, 6, 1, C); }
    } else Q(6, 10, 4, 1, '#c87464');
    if (H.lach) { Q(6, 10, 4, 1, '#ffffff'); Q(5, 10, 1, 1, '#a04c40'); Q(10, 10, 1, 1, '#a04c40'); }
    if (H.oorbel) Q(13, 9, 1, 1, '#ffd040');
  } else if (dir === 'up') {
    Q(2, 6, 1, 3, H.huid[0]); Q(13, 6, 1, 3, SD); Q(4, 0, 8, 1, A); Q(3, 1, 10, 9, A); Q(2, 2, 12, 4, A); Q(12, 2, 1, 8, D); Q(4, 10, 8, 1, D); Q(4, 11, 8, 1, SD);
    if (S === 'krans') { Q(1, 3, 14, 5, A); Q(13, 3, 2, 5, D); for (const [x, y] of [[4, 1], [10, 1], [2, 4], [7, 5], [11, 4], [4, 7], [9, 8], [6, 9], [12, 7]]) { Q(x, y, 2, 1, L); Q(x + 1, y + 1, 1, 1, D); } Q(6, 1, 4, 2, H.huid[0]); Q(6, 3, 3, 1, SD); }
    else if (S === 'knot') { for (const x of [4, 7, 10]) Q(x, 1, 1, 3, L); for (const x of [3, 5, 9, 11]) Q(x, 6, 1, 3, D); Q(5, 3, 6, 5, D); Q(6, 3, 4, 4, A); Q(6, 3, 2, 2, L); Q(7, 8, 2, 2, A); }
    else { for (const [x, y] of [[5, 0], [8, 1], [4, 3], [9, 4], [6, 6], [11, 7]]) Q(x, y, 2, 1, L); for (const [x, y] of [[7, 3], [5, 5], [10, 6], [4, 8], [8, 8]]) Q(x, y, 1, 2, D); if (S === 'dun') { Q(6, 1, 4, 2, H.huid[0]); Q(6, 3, 3, 1, L); } }
    if (H.oorbel) { Q(2, 9, 1, 1, '#ffd040'); Q(13, 9, 1, 1, '#ffd040'); }
  } else { // naar links
    const kaal = S === 'krans' || S === 'dun';
    Q(4, 0, 8, 1, A); Q(kaal ? 5 : 3, 1, kaal ? 8 : 10, 1, A); Q(kaal ? 7 : 3, 2, kaal ? 7 : 11, 1, A); Q(8, 3, 6, 3, A); Q(10, 6, 4, 3, A); Q(11, 9, 2, 1, D); Q(13, 3, 1, 5, D);
    if (S === 'krans') { Q(9, 1, 5, 2, A); Q(12, 2, 3, 6, A); Q(14, 3, 1, 4, D); Q(11, 9, 3, 1, A); for (const [x, y] of [[6, 0], [9, 1], [11, 3], [9, 4], [13, 4], [12, 7]]) Q(x, y, 2, 1, L); for (const [x, y] of [[8, 2], [11, 5], [13, 6]]) Q(x, y, 1, 1, D); }
    else if (S === 'knot') { Q(3, 1, 2, 2, A); for (const [x, y] of [[4, 0], [5, 1], [7, 2], [9, 3]]) Q(x, y, 4, 1, L); Q(9, 4, 3, 1, D); Q(13, 2, 3, 4, A); Q(14, 2, 1, 2, L); Q(15, 4, 1, 2, D); Q(14, 6, 1, 2, A); }
    else if (S === 'kort') { Q(3, 2, 1, 1, L); Q(3, 0, 2, 1, A); Q(5, 0, 3, 1, L); Q(8, 1, 2, 1, L); Q(10, 3, 2, 1, L); Q(12, 5, 1, 1, L); Q(7, 2, 1, 1, D); } else { Q(6, 0, 3, 1, L); Q(9, 2, 2, 1, L); }
    Q(9, 6, 2, 3, H.huid[0]); Q(10, 7, 1, 1, SD); Q(9, 10, 2, 2, SD);
    if (H.bril) { Q(3, 6, 7, 1, H.bril); Q(3, 6, 3, 2, H.bril); if (H.piloot) Q(4, 8, 2, 1, H.bril); Q(3, 6, 1, 1, '#6c7484'); }
    else { Q(4, 5, 2, 1, H.vol ? H.baard[0] : D); if (dicht) Q(4, 7, 2, 1, OOG); else { Q(4, 6, 2, 2, OOG); Q(4, 6, 1, 1, '#ffffff'); } }
    if (H.baard) { const [B, C] = H.baard;
      if (H.vol) { Q(3, 9, 6, 3, B); Q(8, 7, 1, 3, B); Q(2, 10, 5, 3, B); Q(2, 13, 4, 1, B); Q(3, 14, 2, 1, C); Q(4, 11, 1, 3, C); Q(6, 10, 1, 2, C); Q(3, 10, 1, 1, '#d08470'); }
      else if (H.snor) { Q(3, 9, 3, 1, B); Q(3, 11, 2, 1, B); Q(3, 10, 2, 1, '#c06c5c'); }
      else { Q(8, 8, 1, 3, B); Q(3, 9, 5, 3, B); Q(3, 11, 6, 1, C); Q(3, 10, 2, 1, H.lach ? '#ffffff' : '#c87464'); }
    } else Q(3, 10, 2, 1, '#c87464');
    if (H.oorbel) Q(10, 9, 1, 1, '#ffd040');
  }
}
