// De agenda van het dorp: wie komt er vandaag langs? Hooguit drie bezoekers per dag, en ze lopen elkaar niet in de weg.
// Een ritme van zes dagen. Meneer Wong staat er niet bij: die komt alleen als Hans iets bestelt.
const PLAN = [
  { pastoor: 1, activist: 'tuin', buur: 1 },     // Robin en de pastoor op het gras
  { pastoor: 1, henk: 1, kwame: 1 },             // Henk en Kwame naast elkaar in de tuin
  { politicus: 1, activist: 'raad', buur: 1 },   // Robin maakt het raadslid wakker
  { pastoor: 1, kwame: 1, activist: 'gras' },
  { politicus: 1, henk: 1, buur: 1 },          // buur = een van de anderen (buren.js)
  { henk: 1, kwame: 1, activist: 'gras' },
];
const START = { 1: { henk: 1 }, 2: { pastoor: 1, politicus: 1 }, 3: { activist: 'gras', henk: 1 }, 4: { pastoor: 1, politicus: 1, buur: 1 }, 5: { henk: 1, kwame: 1 } }; // de eerste week leert Hans iedereen rustig kennen
export const agenda = (day) => START[day] || PLAN[day % 6];
// who komt vandaag, tenzij diegene even wegblijft (boos, ziek, in het ziekenhuis...). s.weg = { naam: eerste dag dat hij weer komt }
export const away = (s, who) => (s.weg || {})[who] > s.day;
export const comes = (s, who) => !away(s, who) && agenda(s.day)[who];
export const stayAway = (s, who, n) => { (s.weg ||= {})[who] = Math.max(s.weg[who] || 0, s.day + n); };

// het volgende gesprek. Wat maar één keer kan gebeuren (een jubileum, de verkiezingen) komt de tweede ronde niet terug
export function next(m, n, len, once = []) {
  n = (n + 1) % len; if (!n) m.rond = 1; if (m.rond) while (once.includes(n)) n = (n + 1) % len; m.n = n;
}
