// De missies van de shooter. Dit bestand wordt ook gelezen door scripts/kommando/decor.py, dat er de decors bij tekent: verander je de grond,
// een platform of een gebouw, draai dan dat script opnieuw. Maten in beeldpunten; y loopt naar beneden, het beeld is 224 hoog.
// grond: knikpunten [x, y]. vlak: [x0, x1, y] = platform waar je van onderen op springt. bouw: [soort, x, y?] = alleen tekening.
// komt: [x, soort, instelling] verschijnt zodra dat punt in beeld schuift. slot: hier stopt het beeld tot alle golven verslagen zijn.
export const MISSIES = [
  { naam: 'Operatie IJzeren Vuist', sfeer: 'sneeuw', lang: 3500, stuk: 'mars', baas: 'tank', baasnaam: 'Zware tank 214', tijd: 210,
    grond: [[0, 190], [420, 190], [500, 178], [760, 178], [840, 190], [1300, 190], [1380, 172], [1700, 172], [1790, 190], [3500, 190]], water: [],
    vlak: [[250, 350, 140], [600, 720, 128], [940, 1130, 132], [1010, 1085, 92], [1480, 1600, 124], [1900, 2080, 140], [2160, 2290, 126], [2560, 2720, 136]],
    bouw: [['kale', 40], ['lamp', 120], ['paalbord', 168], ['bunker', 250, 140, 100], ['draad', 400], ['vaandel', 455], ['puin', 545], ['stalen', 600, 128, 120], ['egel', 790], ['kale', 850], ['izba', 940, 132], ['lamp', 1160], ['den', 1220], ['egel', 1300], ['vaandel', 1440], ['muur', 1480, 124, 120], ['beeld', 1680], ['draad', 1790], ['flat', 1900, 140], ['puin', 2110], ['stalen', 2160, 126, 130], ['wrak', 2350], ['raketwagen', 2450], ['muur', 2560, 136, 160], ['vaandel', 2760], ['kale', 2840], ['poortoren', 2980], ['draad', 3170], ['lamp', 3260], ['puin', 3330], ['kale', 3440]],
    vuur: [[545, 0], [860, 0, 1], [1230, 0], [2110, 0], [2338, -36], [2372, -22, 1], [2905, 0, 1], [3340, 0], [3420, 0, 1]],
    komt: [[330, 'sol'], [420, 'sol'], [470, 'gev', ['g1', 'M']], [560, 'sol'], [640, 'sol', { y: 128, wacht: 1 }], [700, 'vat'], [720, 'gren'], [800, 'rat'], [860, 'rat'],
      [960, 'sol'], [1040, 'sol', { y: 132, wacht: 1 }], [1050, 'gev', ['g2', 'E'], 92], [1120, 'vat'], [1150, 'schild'], [1250, 'kraai'], [1300, 'kraai'],
      [1420, 'nest'], [1540, 'baz', { y: 124 }], [1600, 'sol'], [1650, 'gev', ['g3', 'H']], [1740, 'rat'], [1780, 'rat'], [1820, 'rat'],
      [1960, 'sol', { y: 140, wacht: 1 }], [2030, 'gren', { y: 140 }], [2060, 'vat'], [2080, 'vat'], [2140, 'schild'], [2220, 'baz', { y: 126 }], [2260, 'gev', ['g4', 'E'], 126], [2330, 'trekker'],
      [2500, 'sol'], [2530, 'sol'], [2560, 'kraai'], [2600, 'nest', { y: 136 }], [2680, 'sol'], [2760, 'schild'], [2790, 'sol'], [2830, 'gev', ['g5', 'V']], [2920, 'kraai'], [2960, 'kraai']],
    slot: [{ x: 620, golven: [[['sol', 1], ['gren', 1], ['para', .6]], [['schild', 1], ['sol', 1], ['sol', 0]]] }, { x: 1440, golven: [[['para', .35], ['para', .75]], [['baz', 1], ['sol', 1], ['sol', 0], ['rat', 0]]] }, { x: 2560, golven: [[['tank', 1], ['sol', 1]], [['para', .4], ['para', .7], ['baz', 1]]] }] },
];
export function hoogte(M, x) { const g = M.grond; for (let i = 1; i < g.length; i++) if (x <= g[i][0]) { const [a, b] = g[i - 1], [c, d] = g[i]; return b + ((d - b) * Math.max(0, x - a)) / (c - a); } return g[g.length - 1][1]; }
