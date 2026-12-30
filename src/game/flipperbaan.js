// De tafel van de flipperkast "UFO boven Ezinge": alle wanden, banen en doelen op één plek. Het natuurkundige deel (flipperfysica.js) en de
// tekening (scripts/flipperkast.py) lezen allebei deze maten, dus wat je ziet is precies wat de bal raakt. Eenheid = 1 beeldpunt, y naar beneden.
export const TW = 300, TH = 640, BAL = 6.5, DIK = 2; // DIK = halve dikte van een wand
const boog = (cx, cy, r, a, b, n) => Array.from({ length: n + 1 }, (_, i) => { const h = ((a + ((b - a) * i) / n) * Math.PI) / 180; return [cx + Math.cos(h) * r, cy + Math.sin(h) * r]; });
// wanden: gebroken lijnen. s = soort (voor de tekening): rand, gids, rubber
export const WANDEN = [
  { s: 'rand', p: [[10, 600], [10, 150], ...boog(154, 150, 144, 180, 360, 40), [298, 622]] },
  { s: 'rand', p: [[276, 622], [276, 196]] },
  { s: 'gids', p: [[42, 262], [42, 168], ...boog(148, 168, 106, 180, 222, 8)] },          // binnenkant linker omloop
  { s: 'gids', p: [[250, 262], [250, 168], ...boog(144, 168, 106, 0, -42, 8)] },          // binnenkant rechter omloop
  { s: 'baan', p: [[42, 262], [48, 304], [57, 286], [57, 258]] }, { s: 'baan', p: [[98, 304], [95, 286], [95, 240]] },         // ingang linker baan
  { s: 'baan', p: [[250, 262], [248, 304], [239, 286], [239, 258]] }, { s: 'baan', p: [[198, 304], [201, 286], [201, 240]] },
  { s: 'gids', p: [[95, 243], [128, 228]] },                                   // achter Barends hol
  { s: 'gids', p: [[168, 228], [201, 243]] },                                  // achter het kippenhok
  { s: 'gids', p: [[120, 296], [120, 250], ...boog(148, 250, 28, 180, 360, 10), [176, 296]] }, // zak onder de ufo
  { s: 'gids', p: [[32, 452], [32, 508], [79, 538]] }, { s: 'gids', p: [[254, 452], [254, 508], [207, 538]] },
  { s: 'post', p: [[103, 60], [103, 84]] }, { s: 'post', p: [[133, 56], [133, 84]] }, { s: 'post', p: [[163, 56], [163, 84]] }, { s: 'post', p: [[193, 60], [193, 84]] },
  { s: 'kant', p: [[10, 322], [20, 334], [20, 396], [10, 410]] }, { s: 'kant', p: [[276, 322], [266, 334], [266, 396], [276, 410]] },
];
export const KLEP = [[297, 160], [277, 188]];                  // laat de bal uit de lanceerbaan, maar niet terug
export const SLING = [[[54, 450], [54, 497], [84, 517]], [[232, 450], [232, 497], [202, 517]]]; // driehoeken; de lange zijde (0 naar 2) schopt
export const BUMPER = [[112, 138, 13], [182, 138, 13], [147, 186, 13]];
export const FLIP = [{ x: 83, y: 548, k: 1 }, { x: 203, y: 548, k: -1 }], FL = 47, RUST = 0.5, OP = -0.52; // k = kant waar de punt heen wijst
export const KOE = [[122, 139], [139, 157], [157, 174]].map(([a, b]) => [[a, 296], [b, 296]]);   // valdoelen K-O-E
export const KABOUTER = [345, 365, 385].map((y) => [[23, y - 8], [23, y + 8]]);
export const KIP = [345, 365, 385].map((y) => [[263, y - 8], [263, y + 8]]);
export const HOK = [[180, 262], [198, 262]];                   // het kippenhok
export const UFO = [148, 262], HOL = [107, 264];
export const BOE = [[118, 74], [148, 72], [178, 74]];           // drie poortjes bovenin
export const RIJ = [[22, 480], [43, 480], [243, 480], [264, 480]]; // buiten links, binnen links, binnen rechts, buiten rechts
export const START = [287, 604];
const glad = (p, n = 8) => { const q = []; for (let i = 0; i < p.length - 1; i++) { const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)]; for (let j = 0; j < n; j++) { const t = j / n, f = (k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3); q.push([f(0), f(1)]); } } q.push(p[p.length - 1]); return q; };
// de hoge banen: tot 'top' is het een plastic helling, daarna draadrails. in = ingang [x0, x1, y]
export const BANEN = [
  { in: [58, 94, 284], top: 9 * 8, p: glad([[76, 284], [76, 262], [76, 238], [75, 214], [72, 192], [64, 174], [50, 163], [35, 166], [25, 180], [21, 205], [21, 240], [23, 280], [30, 320], [40, 350], [44, 385], [43, 420], [43, 446]]) },
  { in: [202, 238, 284], top: 9 * 8, p: glad([[220, 284], [220, 262], [220, 238], [221, 214], [225, 192], [233, 174], [247, 163], [261, 167], [270, 182], [272, 210], [270, 245], [262, 285], [248, 316], [228, 326], [213, 314], [214, 296], [230, 287], [248, 296], [256, 325], [254, 360], [246, 392], [243, 420], [243, 446]]) },
];
for (const b of BANEN) { b.l = [0]; for (let i = 1; i < b.p.length; i++) b.l.push(b.l[i - 1] + Math.hypot(b.p[i][0] - b.p[i - 1][0], b.p[i][1] - b.p[i - 1][1])); b.len = b.l[b.l.length - 1]; b.st = b.l[b.top]; }
export const opBaan = (b, s) => { s = Math.min(b.len - 0.001, Math.max(0, s)); let i = 1; while (b.l[i] < s) i++; const k = (s - b.l[i - 1]) / (b.l[i] - b.l[i - 1] || 1), [ax, ay] = b.p[i - 1], [bx, by] = b.p[i], d = Math.hypot(bx - ax, by - ay) || 1; return [ax + (bx - ax) * k, ay + (by - ay) * k, (bx - ax) / d, (by - ay) / d]; };
// lampjes in het speelveld: [naam, x, y, soort, kleur, extra]. soort: o = rond, p = pijl (extra = hoek), b = balkje, l = letter in een rondje (extra)
const K = { wit: '#fff4d0', geel: '#ffd838', oranje: '#ff9028', rood: '#ff4048', roze: '#ff60c0', cyaan: '#48e8ff', groen: '#58f068', paars: '#b878ff' };
export const LAMPEN = [
  ...['B', 'O', 'E'].map((l, i) => [`boe${i}`, 118 + i * 30, i === 1 ? 103 : 106, 'l', K.geel, l]),
  ...['K', 'O', 'E'].map((l, i) => [`koe${i}`, 129 + i * 19, 314, 'l', K.cyaan, l]),
  ['straal', 148, 340, 'p', K.groen, 0, 9], ['super', 148, 362, 'p', K.rood, 0, 8],
  ['baan0', 81, 322, 'p', K.oranje, -8, 8], ['baan1', 212, 340, 'p', K.oranje, 8, 8], ['pot0', 84, 344, 'p', K.rood, -8, 8], ['pot1', 209, 362, 'p', K.rood, 8, 8],
  ['om0', 27, 292, 'p', K.wit, 0, 7], ['om1', 263, 292, 'p', K.wit, 0, 7], ['hol', 107, 312, 'o', K.paars, 5], ['hok', 189, 312, 'o', K.geel, 5],
  ...[0, 1, 2].map((i) => [`kab${i}`, 34, 345 + i * 20, 'o', K.rood, 4]), ...[0, 1, 2].map((i) => [`kip${i}`, 252, 345 + i * 20, 'o', K.geel, 4]),
  ...[2, 3, 4, 5].map((n, i) => [`maal${n}`, 113 + i * 20, i === 0 || i === 3 ? 508 : 514, 'l', K.roze, `${n}`]),
  ...[0, 1, 2, 3, 4, 5].map((i) => { const a = ((-150 + i * 24) * Math.PI) / 180; return [`red${i}`, 143 + Math.cos(a) * 46, 482 + Math.sin(a) * 46, 'l', K.groen, 'EZINGE'[i]]; }),
  ['nogeens', 143, 566, 'b', K.oranje, 17], ['hulp', 22, 500, 'p', K.groen, 0, 6],
];
