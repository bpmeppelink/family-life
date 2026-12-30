// Alle maten van de pooltafel. De natuurkunde (poolfysica.js), het spel en de tekening (scripts/pooltafel.py) lezen ze allemaal hier.
export const TW = 404, TH = 202, R = 7;       // speelvlak tussen de banden, en de straal van een bal
export const LIJST = 22;                      // breedte van band en houten rand rondom
export const HOEK = 22.5, MIDDEN = 16.5;        // hoe ver de band ophoudt voor een hoek en voor een middengat
export const VOET = [TW * 0.72, TH / 2], KOP = TW * 0.25; // waar het rek ligt, en de lijn waarachter je afstoot
// gaten: x, y, straal van het zwarte gat, en binnen welke afstand een bal valt
export const GATEN = [[-4, -4, 14, 12.5], [TW / 2, -9, 13, 11.5], [TW + 4, -4, 14, 12.5], [-4, TH + 4, 14, 12.5], [TW / 2, TH + 9, 13, 11.5], [TW + 4, TH + 4, 14, 12.5]];
// banden als lijnstukken: eerst het rechte stuk, dan de schuine kanten het gat in
const M = TW / 2, H = HOEK, S = MIDDEN;
export const BANDEN = [
  [H, 0, M - S, 0], [M + S, 0, TW - H, 0], [H, TH, M - S, TH], [M + S, TH, TW - H, TH], [0, H, 0, TH - H], [TW, H, TW, TH - H],
  ...[[0, 0, 1, 1], [TW, 0, -1, 1], [0, TH, 1, -1], [TW, TH, -1, -1]].flatMap(([x, y, a, b]) => [[x + H * a, y, x + (H - 13) * a, y - 13 * b], [x, y + H * b, x - 13 * a, y + (H - 13) * b]]),
  ...[[0, -1], [TH, 1]].flatMap(([y, b]) => [[M - S, y, M - S + 4, y + 12 * b], [M + S, y, M + S - 4, y + 12 * b]]),
];
// kleur per nummer; 9 tot en met 15 zijn de halve ballen
export const KLEUR = ['#f6f0dc', '#f8c420', '#2058d8', '#e02c28', '#7030b0', '#f07818', '#189048', '#981c34', '#1c1a24'];
export const kleurVan = (n) => KLEUR[n > 8 ? n - 8 : n];
export const soort = (n) => (n === 0 || n === 8 ? null : n < 8 ? 'heel' : 'half');
