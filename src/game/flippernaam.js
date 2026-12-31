// Naam invullen en het highscorebord van de flipperkast. Het bord hoort bij het opgeslagen spel en begint leeg: alleen scores van de speler zelf.
export const MAX = 9, PLEKKEN = 8, NW = 300;
// twee bladen, zoals op een telefoon: letters in qwerty-volgorde, en cijfers met tekens; de knop linksonder wisselt
const BLADEN = [['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'], ['1234567890', '-.,!?\'&+/', '@#*:()=']], TW = 26, TH = 27, X0 = 7, Y0 = 104;
const TOETSEN = BLADEN.map((rijen, i) => [...rijen.flatMap((r, j) => [...r].map((t, n) => ({ k: t, t, x: X0 + j * 14 + n * (TW + 2), y: Y0 + j * (TH + 3), w: TW, h: TH }))), { k: 'blad', t: i ? 'ABC' : '123', x: X0, y: Y0 + 2 * (TH + 3), w: TW, h: TH }, { k: ' ', t: 'Spatie', x: X0 + 224, y: Y0 + 2 * (TH + 3), w: 54, h: TH }, { k: 'wis', t: 'Wissen', x: X0, y: Y0 + 94, w: 84, h: 34 }, { k: 'speel', t: 'Spelen', x: X0 + 90, y: Y0 + 94, w: 188, h: 34 }]);
export const knoppen = (blad = 0) => TOETSEN[blad ? 1 : 0], klein = (q) => q.k === 'wis' || q.k === 'blad' || q.k === ' ';
const MAG = new Set([...BLADEN.flat().join(''), ' ']);
export const bord = (s) => (Array.isArray(s.flipbord) ? s.flipbord.filter((r) => !r.dorp) : []); // oudere spellen hebben nog dorpsgenoten (dorp) op het bord, die tellen niet mee
// zet een score op het bord; geeft de plek (0 = bovenaan) of -1
export function noteer(s, n, p) { if (!(p > 0)) return -1; const rij = { n, p }, l = [...bord(s), rij].sort((a, b) => b.p - a.p || (a === rij ? 1 : b === rij ? -1 : 0)).slice(0, PLEKKEN); s.flipbord = l; return l.indexOf(rij); }
export function toets(naam, k) { if (k === 'wis') return naam.slice(0, -1); return MAG.has(k) && naam.length < MAX && !(k === ' ' && (!naam || naam.endsWith(' '))) ? naam + k : naam; }
export const raakt = (x, y, blad) => (y >= 22 && y < 52 && x >= X0 - 2 && x <= X0 + 280 ? { k: 'deel' } : null) || knoppen(blad).find((q) => x >= q.x - 1 && x <= q.x + q.w + 1 && y >= q.y - 1.5 && y <= q.y + q.h + 1.5);

const T = (x, s, a, b, m, kl, kant = 'center') => { x.font = `${m}px "Jersey 15"`; x.textAlign = kant; x.fillStyle = '#141008'; for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1]]) x.fillText(s, a + i, b + j); x.fillStyle = kl; x.fillText(s, a, b); };
// meedoen met het leaderboard: een schuifje, groen en rechts = aan, rood en links = uit, met de stand ook in letters
const EN = { Spatie: 'Space', Wissen: 'Delete', Spelen: 'Play', 'Meedoen met het leaderboard': 'Join the leaderboard', AAN: 'ON', UIT: 'OFF', 'Wie speelt er?': 'Who is playing?' }, zeg = (s, taal) => (taal === 'en' && EN[s]) || s; // de shooter is Engels, de rest Nederlands
function schuif(x, aan, taal) {
  const V = (a, b, w, h, kl) => { x.fillStyle = kl; x.fillRect(a, b, w, h); }; V(X0, 26, 278, 24, '#0c0c06'); V(X0 + 1, 27, 276, 22, '#2c3026'); T(x, zeg('Meedoen met het leaderboard', taal), X0 + 8, 43, 15, '#ffffff', 'left');
  const a = X0 + 206, b = 29, w = 68, h = 18, k = aan ? a + w - 21 : a + 1; V(a - 1, b - 1, w + 2, h + 2, '#0c0c06'); V(a, b, w, h, aan ? '#2c8a2c' : '#b42818'); V(a, b, w, 2, aan ? '#1c5c1c' : '#741810'); V(k, b + 1, 20, h - 2, '#141008'); V(k + 1, b + 2, 18, h - 4, '#e8e4d8'); V(k + 1, b + h - 5, 18, 3, '#a8a498'); for (const q of [6, 9, 12]) V(k + q, b + 6, 1, 6, '#807c70'); T(x, zeg(aan ? 'AAN' : 'UIT', taal), aan ? a + 24 : a + 44, b + 14, 15, '#ffffff');
}
// het naamscherm over de tafel heen
export function tekenNaam(x, naam, t, in_, blad, deel, taal) {
  T(x, zeg('Wie speelt er?', taal), 146, 21, 22, '#ffe058'); schuif(x, deel, taal);
  x.fillStyle = '#0c0c06'; x.fillRect(38, 52, 216, 38); x.fillStyle = '#ffa830'; x.fillRect(38, 52, 216, 1); x.fillRect(38, 89, 216, 1); x.fillRect(38, 52, 1, 38); x.fillRect(253, 52, 1, 38);
  T(x, naam, 146, 81, 30, '#ffffff'); if (Math.floor(t * 2.5) % 2 && naam.length < MAX) { x.font = '30px "Jersey 15"'; x.fillStyle = '#ffa830'; x.fillRect(Math.round(146 + x.measureText(naam).width / 2 + 3), 60, 3, 22); }
  for (const q of knoppen(blad)) { const go = q.k === 'speel', uit = go && !naam, op = in_ === q.k; x.globalAlpha = uit ? 0.4 : 1; x.fillStyle = '#14160c'; x.fillRect(q.x, q.y, q.w, q.h); x.fillStyle = op ? '#ff9030' : go ? '#c43c18' : klein(q) ? '#54483c' : '#505c30'; x.fillRect(q.x + 1, q.y + 1, q.w - 2, q.h - 4 + (op ? 2 : 0)); x.fillStyle = op ? '#fff0b0' : go ? '#ff9458' : klein(q) ? '#a09080' : '#98a860'; x.fillRect(q.x + 1, q.y + 1, q.w - 2, 1); T(x, zeg(q.t || q.k, taal), q.x + q.w / 2, q.y + q.h / 2 + (klein(q) ? 5 : 7), go ? 30 : klein(q) ? 15 : 22, '#ffffff'); x.globalAlpha = 1; }
}
// het bord op de achterwand, 200 x 146; plek = de rij van dit potje
export function tekenBord(x, a, y, l, plek, t, samen) {
  x.fillStyle = 'rgba(16,18,10,0.9)'; x.fillRect(a, y, 200, 146); T(x, samen ? 'ALLE SPELERS' : 'HIGHSCORES', a + 100, y + 20, 22, '#ffe058'); x.fillStyle = '#e86820'; x.fillRect(a + 14, y + 25, 172, 1);
  if (!l.length) { T(x, 'Nog geen scores', a + 100, y + 76, 22, '#c0c8a0'); T(x, 'Zet jij de eerste neer?', a + 100, y + 96, 15, '#ffa830'); }
  l.forEach((r, i) => { const b = y + 39 + i * 14, ik = i === plek; if (ik) { x.fillStyle = Math.floor(t * 2.5) % 2 ? '#c04818' : '#7c2c10'; x.fillRect(a + 8, b - 11, 184, 14); } const kl = ik ? '#ffffff' : i === 0 ? '#ffe058' : '#c0c8a0'; T(x, `${i + 1}`, a + 22, b, 15, kl, 'right'); T(x, r.n, a + 32, b, 15, kl, 'left'); T(x, r.p.toLocaleString('nl-NL'), a + 184, b, 15, kl, 'right'); });
}
