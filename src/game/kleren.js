// De kledingkast van Frans: wat hij kan dragen, hoe het er op het poppetje uitziet en wat het in de winkel kost.
import { makeSprite, canvas, Pen } from './pix.js';

const SK = '#f4c09a', SKD = '#d4906e', SKL = '#ffd8b8';
// stof = [basis, schaduw, baan, kruising], effen = geen ruit, breed = brede banen, lang = lange mouwen, knip + onder = vanaf welke rij de kuit of de laars begint,
// romp = tekent de voor-, achter- of zijkant over de stof heen, hoofd = baard of halsdoek. P(x, y, breedte, hoogte, kleur), o = hoe ver het lijf zakt bij het lopen.
export const KITS = {
  blauw: { stof: ['#34509a', '#22346c', '#b8465c', '#f4dce4'], shirt: '#24222c', broek: ['#3f78ac', '#2a5684'], schoen: ['#7c4826', '#a8683a', '#4a2c1a'] },
  rood: { stof: ['#d43038', '#5c1018', '#741824', '#1c1018'], breed: true, shirt: '#24222c', broek: ['#3f78ac', '#2a5684'], schoen: ['#7c4826', '#a8683a', '#4a2c1a'] },
  geel: { stof: ['#fcc428', '#6c4408', '#a87414', '#1c1410'], breed: true, shirt: '#24222c', broek: ['#3f78ac', '#2a5684'], schoen: ['#7c4826', '#a8683a', '#4a2c1a'] },
  zwart: { stof: ['#34343f', '#15151c', '#484858', '#565668'], effen: true, shirt: '#ece8e0', broek: ['#4c5468', '#343a4c'], schoen: ['#2c2830', '#58525c', '#141218'] },
  cowboy: { // leren vest over een licht hemd, rode halsdoek, riem met een gesp en laarzen
    stof: ['#f0e0bc', '#b89c70', '#e0cc9c', '#d0b888'], effen: true, lang: true, shirt: '#f0e0bc', broek: ['#4a6fa8', '#304c7c'], schoen: ['#6c3818', '#9c5c2c', '#3c1c0c'], knip: 25, onder: ['#8c4c20', '#6c3818'],
    romp(P, dir, o) {
      const V = '#8c5024', D = '#643414', L = '#b87840';
      if (dir === 'down') { P(4, 12 + o, 3, 8, V); P(9, 12 + o, 3, 8, V); P(4, 12 + o, 1, 8, L); P(11, 12 + o, 1, 8, D); P(6, 14 + o, 1, 6, D); P(9, 14 + o, 1, 6, D); P(10, 15 + o, 1, 2, '#f8d048'); P(9, 16 + o, 3, 1, '#f8d048'); }
      else if (dir === 'up') { P(4, 12 + o, 8, 8, V); P(4, 12 + o, 1, 8, L); P(11, 12 + o, 1, 8, D); P(4, 14 + o, 8, 1, D); }
      else { P(6, 12 + o, 6, 8, V); P(6, 12 + o, 1, 8, L); P(11, 13 + o, 1, 7, D); }
      P(dir === 'down' || dir === 'up' ? 4 : 5, 20 + o, dir === 'down' || dir === 'up' ? 8 : 7, 1, '#4c2810'); if (dir === 'down') P(7, 19 + o, 2, 2, '#f8d048');
    },
    hoofd(P, dir, o) { const [a, w] = dir === 'down' ? [4, 8] : dir === 'up' ? [3, 10] : [4, 8]; P(a, 12 + o, w, 1, '#d83030'); if (dir === 'down') { P(5, 13 + o, 6, 1, '#d83030'); P(7, 14 + o, 2, 1, '#a01c20'); P(5, 12 + o, 1, 1, '#ffffff'); P(9, 13 + o, 1, 1, '#ffffff'); } else if (dir === 'up') { P(6, 13 + o, 4, 1, '#a01c20'); P(7, 14 + o, 2, 2, '#d83030'); } else P(4, 13 + o, 3, 1, '#a01c20'); },
  },
  avontuur: { // bruin leren jack, kakihemd, schoudertas en een zweep aan de riem
    stof: ['#7c4a28', '#4c2814', '#94603a', '#5c341c'], effen: true, lang: true, shirt: '#e4d4a4', broek: ['#b89c68', '#8c7448'], schoen: ['#54301c', '#805030', '#2c180c'], knip: 26, onder: ['#6c4024', '#54301c'],
    romp(P, dir, o) {
      const K = '#e4d4a4', KD = '#bca674', B = '#3c2010';
      if (dir === 'down') { P(6, 12 + o, 4, 8, K); P(9, 13 + o, 1, 7, KD); P(6, 12 + o, 1, 1, SKD); P(7, 12 + o, 2, 2, SKD); P(5, 12 + o, 1, 5, '#a87048'); P(10, 12 + o, 1, 5, '#4c2814'); for (let i = 0; i < 7; i++) P(5 + i, 13 + o + i, 1, 2, B); P(4, 20 + o, 8, 1, B); P(7, 20 + o, 2, 1, '#e8c050'); P(11, 19 + o, 3, 4, '#a88450'); P(11, 19 + o, 3, 1, '#d0ac70'); }
      else if (dir === 'up') { P(4, 13 + o, 1, 7, '#a87048'); for (let i = 0; i < 7; i++) P(10 - i, 13 + o + i, 1, 2, B); P(4, 20 + o, 8, 1, B); P(2, 19 + o, 3, 4, '#a88450'); P(2, 19 + o, 3, 1, '#d0ac70'); P(10, 20 + o, 2, 3, '#5c3418'); P(11, 21 + o, 1, 1, '#c89050'); }
      else { P(5, 13 + o, 1, 7, K); P(6, 12 + o, 1, 8, '#a87048'); P(5, 20 + o, 7, 1, B); P(8, 20 + o, 4, 4, '#a88450'); P(8, 20 + o, 4, 1, '#d0ac70'); P(9, 22 + o, 2, 1, B); }
    },
  },
  kerst: { // rood pak met wit bont, brede riem en een echte kerstmannenbaard
    stof: ['#d42830', '#8c1420', '#f05048', '#b01c28'], effen: true, lang: true, shirt: '#d42830', broek: ['#d42830', '#a01c28'], schoen: ['#28242c', '#5c5660', '#100e14'], knip: 25, onder: ['#38343e', '#201c26'], hand: ['#ffffff', '#c8ccd8'],
    romp(P, dir, o) {
      const W = '#ffffff', G = '#ccd0dc', side = dir === 'left', a = side ? 5 : 4, w = side ? 7 : 8;
      if (dir === 'down') { P(7, 13 + o, 2, 7, W); P(8, 13 + o, 1, 7, G); } P(a, 17 + o, w, 2, '#201c26'); if (dir === 'down') { P(6, 17 + o, 4, 2, '#f8d048'); P(7, 17 + o, 2, 2, '#201c26'); P(6, 17 + o, 4, 1, '#fff0a0'); }
      P(a, 20 + o, w, 2, W); P(a, 21 + o, w, 1, G); if (dir === 'up') P(4, 12 + o, 8, 1, W);
    },
    hoofd(P, dir, o) {
      const W = '#ffffff', G = '#d0d4e0';
      if (dir === 'down') { P(2, 7 + o, 2, 5, W); P(12, 7 + o, 2, 5, G); P(3, 9 + o, 10, 4, W); P(4, 13 + o, 8, 2, W); P(6, 15 + o, 4, 1, G); P(5, 9 + o, 6, 1, W); P(7, 10 + o, 2, 1, '#c0605c'); P(5, 12 + o, 1, 2, G); P(9, 12 + o, 1, 2, G); P(7, 13 + o, 1, 2, G); P(5, 5 + o, 2, 1, W); P(9, 5 + o, 2, 1, W); }
      else if (dir === 'left') { P(2, 9 + o, 7, 3, W); P(3, 12 + o, 5, 2, W); P(3, 14 + o, 3, 1, G); P(8, 7 + o, 2, 4, G); P(3, 10 + o, 1, 1, '#c0605c'); P(6, 11 + o, 1, 2, G); P(4, 5 + o, 2, 1, W); }
    },
  },
  ruimte: { // wit pak met een rugzak vol zuurstof, knopjes op de borst en een vlaggetje op de mouw
    stof: ['#e8ecf4', '#8c96ac', '#c4ccdc', '#a4b0c4'], effen: true, lang: true, shirt: '#e8ecf4', broek: ['#e8ecf4', '#b0b8cc'], schoen: ['#78829c', '#a8b4cc', '#4c5468'], knip: 26, onder: ['#f08030', '#c05c1c'], hand: ['#f08030', '#c05c1c'],
    romp(P, dir, o) {
      if (dir === 'down') { P(4, 12 + o, 8, 1, '#8c96ac'); P(5, 14 + o, 6, 4, '#5c6880'); P(5, 14 + o, 6, 1, '#8c96ac'); P(6, 15 + o, 1, 1, '#f04838'); P(8, 15 + o, 1, 1, '#58e070'); P(9, 15 + o, 1, 1, '#ffd840'); P(6, 16 + o, 4, 1, '#58c8f8'); P(4, 20 + o, 8, 1, '#8c96ac'); P(3, 14 + o, 1, 3, '#c4ccdc'); }
      else if (dir === 'up') { P(4, 12 + o, 8, 8, '#a4b0c4'); P(4, 12 + o, 8, 1, '#e8ecf4'); P(5, 13 + o, 2, 6, '#f4f8ff'); P(9, 13 + o, 2, 6, '#d0d8e8'); P(5, 18 + o, 6, 1, '#5c6880'); P(7, 14 + o, 2, 1, '#f08030'); P(4, 20 + o, 8, 1, '#8c96ac'); }
      else { P(11, 12 + o, 3, 8, '#a4b0c4'); P(12, 13 + o, 2, 6, '#e8ecf4'); P(13, 13 + o, 1, 6, '#c4ccdc'); P(5, 14 + o, 1, 3, '#5c6880'); P(5, 20 + o, 7, 1, '#8c96ac'); }
    },
  },
};

// ---------- de eigen kleren van de andere karakters (held.js) ----------
// patroon(i, j) = kleur van de stof per pixel. Ze staan op de plek van de blauwe ruit van Frans: altijd gratis, en alleen van hen.
const open = (P, dir, o, jas, rand, hemd, hemdD) => { // open jas met een kraag of capuchon
  if (dir === 'down') { P(6, 12 + o, 4, 8, hemd); P(9, 13 + o, 1, 7, hemdD); P(7, 12 + o, 2, 1, hemdD); P(5, 13 + o, 1, 8, rand); P(10, 13 + o, 1, 8, rand); P(4, 11 + o, 2, 2, jas); P(10, 11 + o, 2, 2, rand); }
  else if (dir === 'left') { P(5, 13 + o, 1, 7, hemd); P(6, 13 + o, 1, 8, rand); }
};
const kap = (P, dir, o, a, b) => { if (dir === 'up') { P(4, 11 + o, 8, 1, b); P(4, 12 + o, 8, 3, a); P(5, 15 + o, 6, 1, b); P(4, 12 + o, 1, 3, b); P(11, 12 + o, 1, 3, b); } else if (dir === 'left') { P(9, 11 + o, 4, 3, a); P(12, 12 + o, 1, 3, b); P(9, 14 + o, 4, 1, b); } else { P(3, 11 + o, 2, 2, a); P(11, 11 + o, 2, 2, b); } };
const VLEK = ['#1c5c78', '#a89060', '#ece4cc', '#5c4840', '#f07840', '#1c5c78', '#ece4cc', '#a89060'];
Object.assign(KITS, {
  bjorn: { stof: ['#64687a', '#34384a', '#9094a4', '#b0b4c0'], effen: true, lang: true, shirt: '#e4dccc', broek: ['#78a8cc', '#5480a4'], schoen: ['#30343c', '#8c94a0', '#20242a'],
    patroon: (i, j) => { const y = ((j % 6) + 6) % 6; return y === 1 ? (i & 1 ? '#9094a4' : '#64687a') : y === 3 ? (i % 4 === 1 ? '#a0a4b4' : '#64687a') : y === 4 ? (i % 4 === 3 ? '#a0a4b4' : '#50546a') : '#64687a'; },
    romp(P, dir, o) { open(P, dir, o, '#50546a', '#2c3040', '#e4dccc', '#bcb4a4'); if (dir === 'up') P(4, 11 + o, 8, 2, '#50546a'); if (dir === 'left') P(7, 11 + o, 5, 2, '#50546a'); } },
  joey: { stof: ['#d4b888', '#94744c', '#dcc498', '#c4a474'], effen: true, lang: true, shirt: '#24222c', broek: ['#78a8cc', '#5480a4'], schoen: ['#f0f0ec', '#ffffff', '#b0b0ac'],
    romp(P, dir, o) { kap(P, dir, o, '#dcc498', '#94744c'); if (dir === 'down') { P(6, 12 + o, 4, 1, '#24222c'); P(7, 13 + o, 2, 1, '#24222c'); P(8, 14 + o, 1, 7, '#94744c'); P(5, 18 + o, 1, 2, '#b08c5c'); P(10, 18 + o, 1, 2, '#94744c'); } } },
  jordy: { stof: ['#ccb48c', '#8c7450', '#d8c4a0', '#b89c70'], effen: true, lang: true, shirt: '#28262e', broek: ['#5888b0', '#3c6488'], schoen: ['#ecece8', '#2c2c30', '#1c1c20'],
    romp(P, dir, o) { open(P, dir, o, '#d8c4a0', '#8c7450', '#302e38', '#1c1a22'); kap(P, dir, o, '#d8c4a0', '#8c7450'); if (dir === 'down') { P(3, 11 + o, 1, 1, '#28262e'); P(4, 15 + o, 1, 2, '#a88c60'); P(11, 15 + o, 1, 2, '#a88c60'); } if (dir === 'up') P(5, 11 + o, 6, 1, '#28262e'); } },
  maarten: { stof: ['#46483c', '#24261e', '#5c5e50', '#34362c'], effen: true, lang: true, shirt: '#4c7cb0', broek: ['#4c4c58', '#34343e'], schoen: ['#c04430', '#f0e8dc', '#8c2c20'],
    romp(P, dir, o) { open(P, dir, o, '#5c5e50', '#1c1e18', '#5088bc', '#34608c'); kap(P, dir, o, '#54564a', '#24261e'); if (dir === 'down') { P(7, 15 + o, 1, 1, '#d8e8f4'); P(7, 18 + o, 1, 1, '#d8e8f4'); P(3, 18 + o, 2, 1, '#24261e'); P(11, 18 + o, 1, 1, '#24261e'); } } },
  baspeter: { stof: ['#a89060', '#4c3c34', '#ece4cc', '#1c5c78'], effen: true, lang: true, shirt: '#e4dccc', broek: ['#808890', '#5c646c'], schoen: ['#c88430', '#e8ac58', '#6c3c18'], knip: 26, onder: ['#c88430', '#9c6020'],
    patroon: (i, j) => VLEK[Math.floor(Math.abs(Math.sin(Math.floor((i + (j >> 1)) / 3) * 12.9 + Math.floor((j + 1) / 2) * 7.7) * 43.7)) & 7],
    romp(P, dir, o) { const K = '#c8b488', D = '#3c302c'; if (dir === 'down') { P(5, 11 + o, 6, 2, K); P(5, 13 + o, 6, 1, D); P(8, 12 + o, 1, 5, D); P(4, 20 + o, 8, 1, D); } else if (dir === 'up') { P(4, 11 + o, 8, 2, K); P(4, 20 + o, 8, 1, D); } else { P(6, 11 + o, 6, 2, K); P(5, 20 + o, 7, 1, D); } } },
});


// ---------- hoeden: losse plaatjes over het hoofd heen, want ze steken boven het poppetje uit ----------
// brim = hoe breed de rand is; getekend in een vak van 24 x 24 met het hoofd op (4, 9)
const X0 = 4, Y0 = 9;
const vak = (draw, flip) => makeSprite(24, 24, (p) => draw((x, y, w, h, c) => p.rect(flip ? 24 - (x + X0) - w : x + X0, y + Y0, w, h, c)));
const HOED = {
  cowboy(P, dir) {
    const A = '#c08850', B = '#8c5828', L = '#e8b87c';
    if (dir === 'left') { P(3, -5, 9, 6, A); P(4, -6, 3, 1, A); P(9, -6, 3, 1, A); P(3, -5, 2, 5, L); P(10, -5, 2, 6, B); P(3, 0, 9, 1, '#5c2c14'); P(-2, 1, 19, 2, A); P(-2, 1, 19, 1, L); P(-3, 0, 3, 1, L); P(15, 0, 3, 1, A); P(1, 3, 13, 1, B); return; }
    P(4, -5, 8, 6, A); P(4, -6, 3, 1, A); P(9, -6, 3, 1, A); P(4, -5, 1, 5, L); P(5, -6, 2, 1, L); P(11, -5, 1, 5, B); P(7, -5, 2, 2, B); P(4, 0, 8, 1, '#5c2c14'); if (dir === 'down') P(7, 0, 2, 1, '#f8d048');
    P(-2, 1, 20, 2, A); P(-2, 1, 20, 1, L); P(-3, -1, 2, 2, L); P(17, -1, 2, 2, B); P(1, 3, 14, 1, B);
  },
  avontuur(P, dir) {
    const A = '#74482a', B = '#4c2a16', L = '#a06c40';
    if (dir === 'left') { P(3, -4, 10, 5, A); P(4, -5, 7, 1, A); P(4, -5, 6, 1, L); P(3, -4, 1, 3, L); P(11, -4, 2, 5, B); P(3, -1, 10, 2, '#24140c'); P(-1, 1, 16, 1, L); P(-2, 2, 17, 1, A); P(1, 3, 13, 1, B); return; }
    P(3, -4, 10, 5, A); P(4, -5, 8, 1, A); P(4, -5, 3, 1, L); P(3, -4, 1, 3, L); P(12, -4, 1, 5, B); P(7, -5, 2, 2, B); P(3, -1, 10, 2, '#24140c'); P(0, 1, 16, 1, L); P(-1, 2, 18, 1, A); P(1, 3, 14, 1, B);
  },
  kerst(P, dir) {
    const A = '#d42830', B = '#981822', L = '#f86058', W = '#ffffff', G = '#ccd0dc';
    P(3, -2, 10, 3, A); P(4, -4, 9, 2, A); P(6, -6, 7, 2, A); P(3, -2, 1, 2, L); P(4, -4, 2, 2, L); P(6, -6, 2, 2, L); P(11, -5, 4, 3, B); P(13, -3, 3, 4, B); P(13, 1, 4, 4, W); P(14, 4, 3, 1, G); P(13, 1, 2, 1, W);
    P(1, 1, 14, 3, W); P(1, 3, 14, 1, G); P(2, 0, 11, 1, W); if (dir === 'up') P(3, 4, 10, 1, G);
  },
};
KITS.bandshirt = { ...KITS.maarten, stof: ['#26262e', '#121216', '#34343e', '#34343e'], lang: false, // Maarten zonder jas
  romp(P, dir, o) { const W = '#ecebe6'; if (dir === 'down') { P(5, 12 + o, 6, 1, '#3c3c48'); P(5, 14 + o, 6, 1, W); P(7, 16 + o, 2, 1, W); P(4, 18 + o, 8, 1, W); P(7, 14 + o, 1, 1, '#26262e'); P(8, 18 + o, 1, 1, '#26262e'); } else if (dir === 'up') P(4, 12 + o, 8, 1, '#3c3c48'); else { P(5, 12 + o, 4, 1, '#3c3c48'); P(5, 14 + o, 1, 1, W); P(5, 18 + o, 1, 1, W); } } };
// De twee grottenpakken. In de grotten hoort er een schild bij: dat zijn de KITS met een W erachter (kledingkast.js sheet()).
const schild = (P, dir, o) => {
  const S = '#ccd8e4', V = '#40389c', G = '#50ecc4';
  if (dir === 'down') { P(11, 14 + o, 4, 5, S); P(12, 19 + o, 2, 1, S); P(12, 15 + o, 2, 4, V); P(12, 15 + o, 2, 1, G); }
  else if (dir === 'up') { P(5, 13 + o, 6, 6, S); P(6, 19 + o, 4, 1, S); P(7, 20 + o, 2, 1, S); P(6, 14 + o, 4, 5, V); P(6, 14 + o, 4, 2, G); P(7, 16 + o, 2, 2, '#ffffff'); }
  else { P(12, 13 + o, 2, 6, S); P(13, 14 + o, 1, 4, V); }
};
const GROTBROEK = { effen: true, lang: true, broek: ['#c8b484', '#988458'], schoen: ['#74421f', '#a86c38', '#3c1c0c'], knip: 25, onder: ['#84502a', '#5c3418'] };
KITS.grot = { ...GROTBROEK, stof: ['#2c78bc', '#184878', '#4ca0dc', '#70b8ec'], shirt: '#a0acb8', hand: ['#50ecc4', '#28a888'], // blauw: tuniek, mantel met kap, leren riemen en gloeiende handschoenen
  romp(P, dir, o) {
    const M = '#262636', D = '#14141e', Z = '#c4ccdc', R = '#74421f';
    if (dir === 'down') { P(3, 12 + o, 2, 5, M); P(11, 12 + o, 2, 5, D); P(5, 12 + o, 1, 4, Z); P(10, 12 + o, 1, 4, Z); P(7, 13 + o, 2, 1, '#e0ac40'); for (let i = 0; i < 5; i++) P(5 + i, 14 + o + i, 2, 1, R); P(4, 19 + o, 8, 2, R); P(7, 19 + o, 2, 2, '#f0b030'); }
    else if (dir === 'up') { P(3, 12 + o, 10, 10, M); P(12, 12 + o, 1, 10, D); P(3, 21 + o, 10, 1, Z); P(7, 15 + o, 2, 1, Z); P(6, 16 + o, 1, 2, Z); P(9, 16 + o, 1, 2, Z); P(7, 18 + o, 2, 1, Z); }
    else { P(9, 12 + o, 4, 10, M); P(12, 12 + o, 1, 10, D); P(9, 21 + o, 4, 1, Z); P(5, 19 + o, 5, 2, R); P(6, 13 + o, 1, 2, R); }
  },
};
KITS.groen = { ...GROTBROEK, stof: ['#3c8440', '#20502a', '#509a4c', '#88c474'], shirt: '#e8dec4', hand: ['#8c5428', '#5c3418'], // groen: tuniek met een linnen kraag en gekruiste riemen
  romp(P, dir, o) {
    const R = '#74421f', K = '#e8dec4', kruis = () => { for (let i = 0; i < 6; i++) { P(5 + i, 13 + o + i, 1, 1, R); P(10 - i, 13 + o + i, 1, 1, R); } };
    if (dir === 'down') { kruis(); P(5, 12 + o, 6, 1, K); P(6, 13 + o, 4, 1, K); P(7, 14 + o, 2, 1, '#a0acb8'); P(7, 16 + o, 2, 1, '#f0b030'); P(4, 19 + o, 8, 1, R); P(7, 19 + o, 2, 1, '#f0b030'); P(4, 21 + o, 8, 1, '#a0acb8'); }
    else if (dir === 'up') { kruis(); P(4, 12 + o, 8, 1, K); P(4, 19 + o, 8, 1, R); P(4, 21 + o, 8, 1, '#a0acb8'); }
    else { P(5, 12 + o, 4, 1, K); P(5, 19 + o, 7, 1, R); P(10, 14 + o, 1, 5, R); P(5, 21 + o, 7, 1, '#a0acb8'); }
  },
};
for (const k of ['grot', 'groen']) KITS[`${k}W`] = { ...KITS[k], romp(P, dir, o) { KITS[k].romp(P, dir, o); schild(P, dir, o); } };
// de petten van Jordy: [stof, donker, licht, rand van het embleem, midden]; de grote plaatjes komen uit scripts/petten.py
const PETTEN = { pet: ['#262a34', '#14161e', '#525868', '#c4ccd8', '#ffffff'], petrood: ['#6c1424', '#400a16', '#b04050', '#f4ead4', '#2c9c98'], petgroen: ['#16442c', '#0a2618', '#448460', '#e8d8a8', '#16442c'], petblauw: ['#1c2e60', '#101a3c', '#5070a8', '#f4f0e4', '#f09040'], petgeel: ['#c48c24', '#7c4c0c', '#f0c45c', '#ffffff', '#d02c28'] };
export const PET_KEYS = Object.keys(PETTEN);
for (const k of PET_KEYS) {
  const [A, B, L, R, M] = PETTEN[k]; KITS[k] = KITS.jordy;
  HOED[k] = (P, dir) => {
    if (dir === 'left') { P(5, -1, 7, 1, A); P(4, 0, 9, 1, A); P(3, 1, 11, 4, A); P(5, -1, 3, 1, L); P(4, 0, 2, 1, L); P(12, 1, 2, 4, B); P(0, 4, 6, 1, L); P(0, 5, 6, 1, B); P(3, 1, 2, 2, R); return; }
    P(5, -1, 6, 1, A); P(4, 0, 8, 1, A); P(3, 1, 10, 2, A); P(2, 3, 12, 2, A); P(5, -1, 2, 1, L); P(4, 0, 1, 1, L); P(3, 1, 1, 2, L); P(12, 1, 1, 2, B); P(13, 3, 1, 2, B);
    if (dir === 'down') { P(6, 0, 4, 3, R); P(7, 1, 2, 1, M); P(2, 4, 12, 1, L); P(2, 5, 12, 1, B); } else { P(8, -1, 1, 5, B); P(3, 5, 10, 1, B); P(6, 4, 4, 1, '#94703c'); }
  };
}
HOED.groen = (P, dir) => { // lange muts, de punt valt naar achteren
  const A = '#3c8440', B = '#20502a', L = '#70b060', G = '#f0b030';
  if (dir === 'left') { P(4, -3, 8, 2, A); P(3, -1, 11, 3, A); P(4, -3, 4, 1, L); P(11, -2, 4, 3, A); P(13, 1, 4, 3, A); P(15, 4, 3, 4, B); P(16, 8, 2, 2, B); P(16, 10, 2, 2, G); P(2, 2, 12, 2, L); P(2, 3, 12, 1, A); return; }
  P(5, -4, 6, 1, A); P(3, -3, 10, 2, A); P(2, -1, 12, 3, A); P(4, -3, 3, 1, L); P(12, -2, 2, 4, B); P(1, 2, 14, 2, L); P(1, 3, 14, 1, A);
  if (dir === 'up') { P(6, 0, 5, 6, B); P(7, 6, 4, 4, B); P(8, 10, 2, 2, B); P(7, 0, 1, 7, L); P(8, 12, 2, 2, G); return; }
  P(14, 0, 2, 5, B); P(15, 5, 2, 4, B); P(15, 9, 2, 2, G);
};
HOED.grot = (P, dir) => { // de kap
  const M = '#262636', D = '#14141e', L = '#40405a', Z = '#c4ccdc';
  if (dir === 'left') { P(4, -2, 8, 2, M); P(3, 0, 11, 2, M); P(8, 2, 7, 6, M); P(9, 8, 5, 4, M); P(14, 2, 1, 6, D); P(13, 8, 1, 4, D); P(5, -2, 4, 1, L); P(2, 1, 1, 2, M); P(2, 2, 6, 1, Z); P(8, 3, 1, 8, Z); return; }
  P(5, -3, 6, 1, M); P(3, -2, 10, 2, M); P(2, 0, 12, 2, M); P(5, -3, 3, 1, L); P(3, -2, 3, 1, L);
  if (dir === 'up') { P(1, 2, 14, 7, M); P(2, 9, 12, 3, M); P(13, 1, 2, 8, D); P(7, 0, 1, 8, L); P(4, 11, 8, 1, D); return; }
  P(1, 2, 2, 8, M); P(13, 2, 2, 8, D); P(2, 10, 2, 2, M); P(12, 10, 2, 2, D); P(3, 2, 10, 1, Z); P(3, 3, 1, 7, Z); P(12, 3, 1, 7, Z);
};
const bolHelm = (dir) => { // glazen bol: half doorzichtig, met een ring om de hals en een glimlicht
  const c = canvas(26, 26), x = c.getContext('2d'), p = new Pen(x), cx = 12.5, cy = 15.5;
  for (let j = 0; j < 26; j++) for (let i = 0; i < 26; i++) { const d = Math.hypot(i - cx, (j - cy) * 1.04); if (d < 9.6 && j < 23) p.px(i, j, d > 8.7 ? '#1c2438' : d > 7.7 ? '#e8f4ff' : dir === 'up' ? 'rgba(200,216,236,0.92)' : 'rgba(150,212,255,0.2)'); }
  for (const [a, b, w, h] of [[7, 9, 3, 1], [6, 10, 2, 2], [5, 12, 1, 3]]) p.rect(a, b, w, h, '#ffffff'); if (dir !== 'up') p.rect(18, 18, 1, 2, 'rgba(255,255,255,0.8)'); else { p.rect(9, 11, 7, 1, '#a8b8d0'); p.rect(12, 9, 1, 9, '#a8b8d0'); }
  p.rect(6, 21, 14, 3, '#1c2438'); p.rect(7, 21, 12, 2, '#a4b0c4'); p.rect(7, 21, 12, 1, '#f4f8ff'); p.rect(12, 21, 2, 2, '#f08030');
  return c;
};
const hats = {};
// hoed bij een pak: { img, x, y } ten opzichte van de linkerbovenhoek van het poppetje, of null
export function hatOf(kit, dir) {
  if (kit !== 'ruimte' && !HOED[kit]) return null; const k = kit + dir;
  return hats[k] ||= kit === 'ruimte' ? { img: bolHelm(dir), x: -4, y: -9 } : { img: vak((P) => HOED[kit](P, dir === 'right' ? 'left' : dir), dir === 'right'), x: -4, y: -9 };
}

// ---------- winkel ----------
// level = vanaf welk niveau je het kunt kopen; sabine = wat ze appt als je het voor het eerst draagt
export const OUTFITS = {
  blauw: { name: 'Blauwe ruit', price: 0, text: 'Je eigen vertrouwde overhemd. Zit als gegoten.' },
  pet: { name: 'Zwarte pet', price: 0, text: 'Met een piraat erop. Geen schip, wel twee kippen als bemanning.', van: 'jordy' },
  petrood: { name: 'Bordeauxrode pet', price: 0, text: 'Met een verentooi erop, veer voor veer geborduurd.', van: 'jordy' },
  petgroen: { name: 'Donkergroene pet', price: 0, text: 'Met een hert erop. In de moestuin ben je bijna onzichtbaar.', van: 'jordy' },
  petblauw: { name: 'Donkerblauwe pet', price: 0, text: 'Met een molen erop. Vooral niet dragen als het hard waait.', van: 'jordy' },
  petgeel: { name: 'Okergele pet', price: 0, text: 'Met een kip erop. Jouw kippen vinden dat ze niet lijkt.', van: 'jordy' },
  bandshirt: { name: 'Bandshirt', price: 0, text: 'Nick Grot & De Slechte Zaden. Gekocht bij het concert, en sindsdien elke week gewassen.', van: 'maarten' },
  rood: { name: 'Rood-zwarte ruit', price: 60, text: 'Stoer genoeg om een boom om te hakken. Dat hoeft niet, maar het kan.', sabine: 'Anita zegt dat er een houthakker in onze tuin staat. Een knappe.' },
  geel: { name: 'Geel-zwarte ruit', price: 60, text: 'Niemand loopt je meer voorbij. Bijen ook niet.', sabine: 'Is dat overhemd nieuw? Ik zie je hiervandaan bijna.' },
  zwart: { name: 'Zwarte blouse', price: 90, text: 'Voor als je er een beetje mysterieus uit wilt zien.', sabine: 'Een zwarte blouse? Gaan we uit, of is er iemand overleden?' },
  cowboy: { name: 'Cowboypak', price: 300, level: 3, text: 'Met hoed, laarzen en een echte sheriffster. Zonder paard.', sabine: 'Howdy, Frans. De kippen zijn geen vee, dat weet je toch?' },
  avontuur: { name: 'Avonturierspak', price: 450, level: 4, text: 'Leren jack, deukhoed en een schoudertas. Zonder slangen.', sabine: 'Als je toch op zoek bent naar verloren schatten: mijn oorbel ligt onder de bank.' },
  kerst: { name: 'Kerstmanpak', price: 600, level: 5, text: 'Het hele jaar te dragen. Alleen in december kijkt niemand ervan op.', sabine: 'Frans, je hebt een baard OVER je baard. Ho ho ho.' },
  ruimte: { name: 'Ruimtepak', price: 1200, level: 6, text: 'Echt getest in de ruimte. Nou ja, in de bijkeuken.', sabine: 'Houston, we hebben een probleem. Mijn vriend wiedt onkruid in een ruimtepak.' },
  grot: { name: 'Blauwe tuniek', price: 0, text: 'Met een mantel, en een handschoen die licht geeft.', diep: true },
  groen: { name: 'Groene tuniek', price: 0, text: 'Met een lange muts en een belletje. Bertus is jaloers.', diep: true },
};
// diep = grottenpak: bij de ladder te kiezen, en na je eerste bezoek aan de kabouterkroeg ook gewoon in de winkel en de kast. van = alleen van dit karakter. 'blauw' is voor iedereen de plek van zijn eigen kleren; de andere overhemden zijn alleen van Frans, de pakken zijn voor iedereen
const VAN_FRANS = ['rood', 'geel', 'zwart'];
export const mag = (k, wie) => !!OUTFITS[k] && (!OUTFITS[k].van || OUTFITS[k].van === wie) && (wie === 'frans' || !VAN_FRANS.includes(k));
export const OUTFIT_KEYS = Object.keys(OUTFITS);
