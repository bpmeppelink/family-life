// Regels van het dartspel, zonder beeld: het bord, 301 en 501, legs en sets, uitgooien, en hoe de dorpsgenoten gooien.
// Een partij (nieuw()) is gewone data, zodat hij halverwege bewaard kan worden. scripts/darts.py leest de maten hieruit.
export const R = 100, VAK = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5]; // R = tot de buitenrand van de dubbels, in beeldpunten
export const RING = { roos: 0.05, bull: 0.11, t0: 0.563, t1: 0.637, d0: 0.932 };                    // delen van R; de ringen zijn iets ruimer dan echt
const RAD = Math.PI / 180;

// wat raak je op deze plek (afstand tot het midden)? n = vak, m = keer
export function vak(dx, dy) {
  const r = Math.hypot(dx, dy) / R; if (r < RING.roos) return { n: 25, m: 2 }; if (r < RING.bull) return { n: 25, m: 1 }; if (r > 1) return { n: 0, m: 0 };
  const n = VAK[Math.floor(((Math.atan2(dx, -dy) / RAD + 369) % 360) / 18) % 20]; return { n, m: r > RING.d0 ? 2 : r > RING.t0 && r < RING.t1 ? 3 : 1 };
}
export const waarde = (h) => h.n * h.m;
export const naam = (h) => (!h.m ? 'Mis' : h.n === 25 ? (h.m === 2 ? 'Roos' : '25') : `${['', '', 'D', 'T'][h.m]}${h.n}`);
export const roep = (h) => (!h.m ? 'Mis!' : h.n === 25 ? (h.m === 2 ? 'Roos!' : 'Bull') : `${['', '', 'Dubbel ', 'Tripel '][h.m]}${h.n}`);
// het midden van een vak
export function plek(h) { if (h.n === 25) return h.m === 2 ? [0, 0] : [0, -R * 0.08]; const a = VAK.indexOf(h.n) * 18 * RAD, r = R * (h.m === 3 ? (RING.t0 + RING.t1) / 2 : h.m === 2 ? (RING.d0 + 1) / 2 : 0.79); return [Math.sin(a) * r, -Math.cos(a) * r]; }

// ---------- uitgooien: de handigste weg naar nul met zoveel pijlen, of null ----------
const V = (n, m) => ({ n, m }), DUBBEL = [20, 16, 8, 12, 10, 18, 4, 14, 6, 2, 15, 17, 19, 13, 9, 7, 11, 5, 3, 1].map((n) => V(n, 2)).concat(V(25, 2));
const ENKEL = VAK.map((n) => V(n, 1)).sort((a, b) => b.n - a.n), TRIPEL = VAK.map((n) => V(n, 3)).sort((a, b) => b.n - a.n), WORP = [...ENKEL, V(25, 1), ...TRIPEL, V(25, 2)], kent = new Map();
export function uitgooien(rest, pijlen, dubbel = true) {
  if (rest < 1 || rest > 60 * pijlen || pijlen < 1) return null; const k = `${rest}:${pijlen}:${dubbel}`; if (kent.has(k)) return kent.get(k);
  let uit = null; const laatste = dubbel ? DUBBEL : [...ENKEL, V(25, 1), ...DUBBEL, ...TRIPEL], een = laatste.find((h) => waarde(h) === rest); if (een) uit = [een];
  for (let p = 2; !uit && p <= pijlen; p++) { let best = 1e9; for (const h of WORP) { const r = uitgooien(rest - waarde(h), p - 1, dubbel); if (!r || r.length !== p - 1) continue; const q = [h, ...r], e = q[q.length - 1], s = q.slice(0, -1).reduce((a, b, i) => a + (b.m === 1 ? (b.n === 25 ? 6 : b.n < 6 ? 0.5 : 0) + (q[i + 1].m === 3 ? 1 : 0) : b.m === 3 ? 2 + (20 - b.n) * 0.12 : 9), 0) + (dubbel ? DUBBEL.indexOf(e) * 0.35 : e.m * 2 + (e.n === 25 ? 6 : 0)); if (s < best) { best = s; uit = q; } } }
  kent.set(k, uit); return uit;
}

// ---------- de partij ----------
export const KEUS = { start: 501, uit: 'dubbel', tel: 'best', sets: 1, legs: 3 };
export const AANTAL = { best: [1, 3, 5, 7, 9, 11], eerst: [1, 2, 3, 4, 5, 6] };
export const nodig = (opt, wat) => (opt.tel === 'best' ? Math.ceil(opt[wat] / 2) : opt[wat]);
export const leeg = () => ({ p: 0, d: 0, hoog: 0, ton: 0, max: 0, uit: 0 }); // punten, pijlen, hoogste beurt, 100 of meer, 180's, hoogste uitgooi
export function nieuw(spelers, opt) { return { opt: { ...opt }, sp: spelers.map((q) => ({ n: q.n, wie: q.wie || null, rest: opt.start, leg: 0, set: 0, st: leeg() })), aan: 0, legaan: 0, setaan: 0, worp: [], voor: opt.start, klaar: false, wint: -1, nr: 1 }; }
export const gemiddeld = (q) => (q.st.d ? (q.st.p / q.st.d) * 3 : 0);
export const beurtsom = (S) => S.worp.reduce((a, h) => a + waarde(h), 0);
// een pijl: geeft { h, soort } met soort pijl | beurt | kapot | leg | set | partij. Na alles behalve 'pijl' en 'partij' roep je volgende() aan
export function gooi(S, dx, dy) {
  const q = S.sp[S.aan], h = vak(dx, dy), n = waarde(h), rest = q.rest - n, dub = S.opt.uit === 'dubbel'; S.worp.push({ ...h, x: dx, y: dy }); q.st.d++;
  if (rest < 0 || (dub && (rest === 1 || (rest === 0 && h.m !== 2)))) { q.st.p -= S.voor - q.rest; q.rest = S.voor; return { h, soort: S.eind = 'kapot' }; }
  q.rest = rest; q.st.p += n; const som = beurtsom(S);
  if (rest > 0 && S.worp.length < 3) return { h, soort: 'pijl' };
  q.st.hoog = Math.max(q.st.hoog, som); if (som >= 100) q.st.ton++; if (som === 180) q.st.max++; if (rest) return { h, soort: S.eind = 'beurt', som };
  q.st.uit = Math.max(q.st.uit, S.voor); q.leg++; let soort = 'leg'; if (q.leg >= nodig(S.opt, 'legs')) { q.set++; soort = 'set'; if (q.set >= nodig(S.opt, 'sets')) { soort = 'partij'; S.klaar = true; S.wint = S.aan; } }
  return { h, soort: S.eind = soort, som };
}
export function volgende(S) {
  const N = S.sp.length; if (S.eind === 'leg' || S.eind === 'set') { S.nr++; for (const q of S.sp) { q.rest = S.opt.start; if (S.eind === 'set') q.leg = 0; } if (S.eind === 'set') { S.setaan = (S.setaan + 1) % N; S.legaan = S.setaan; } else S.legaan = (S.legaan + 1) % N; S.aan = S.legaan; } else S.aan = (S.aan + 1) % N;
  S.worp = []; S.eind = null; S.voor = S.sp[S.aan].rest;
}

// ---------- de dorpsgenoten: van klungel naar kampioen. s = spreiding in beeldpunten, mik = waar hij punten mee maakt, per beurt een ander vak ----------
export const DORP = [
  { id: 'pastoor', n: 'Vader Wijwater', s: 17.5, mik: [V(20, 1), V(19, 1), V(20, 1), V(16, 1)] }, { id: 'raadslid', n: 'Dommelstra', s: 15.4, mik: [V(20, 1), V(20, 1), V(19, 1), V(20, 1), V(18, 1)] }, { id: 'activist', n: 'Robin', s: 13.8, mik: [V(16, 1), V(20, 1), V(19, 1)] }, { id: 'henk', n: 'Boer Henk', s: 12.6, mik: V(20, 1) }, { id: 'anita', n: 'Anita', s: 11.4, mik: V(19, 3) },
  { id: 'manny', n: 'Manny', s: 10.2, mik: V(20, 3) }, { id: 'patricia', n: 'Patricia', s: 8.6, mik: V(20, 3) }, { id: 'wong', n: 'Meneer Wong', s: 7.3, mik: V(20, 3) }, { id: 'kwame', n: 'Kwame', s: 6.2, mik: V(20, 3) }, { id: 'barend', n: 'Barend', s: 4.9, mik: V(20, 3) },
];
// waar mikt hij? Net als aan een echt bord: eerst punten maken, dan een mooie dubbel overhouden, en dan uitgooien.
// Zwakke gooiers (s > 12) mikken op grote vakken en alleen aan het eind op een dubbel, de rest gaat voor tripels en kent de uitgooien
const FIJN = [32, 40, 16, 24, 8, 20, 36, 4, 12, 2]; // wat je graag overhoudt
export function doel(S, D) {
  const q = S.sp[S.aan], rest = q.rest, over = 3 - S.worp.length, dub = S.opt.uit === 'dubbel', zwak = D.s > 12, mik = Array.isArray(D.mik) ? D.mik[Math.floor((q.st.d - S.worp.length) / 3) % D.mik.length] : D.mik;
  if (!dub && rest <= 20) return V(rest, 1);
  if (!dub && rest <= 40 && (zwak || over > 1)) return over === 1 && rest % 2 === 0 ? V(rest / 2, 2) : V(Math.min(20, rest - 10), 1); if (!dub && zwak) return mik;
  if (dub && rest <= 40 && rest % 2 === 0) return V(rest / 2, 2);
  const weg = uitgooien(rest, over, dub); if (weg && (zwak ? rest <= 40 : D.s < 9 || !weg.some((h) => h.n === 25))) return weg[0];
  if (dub && rest > 1 && rest <= 60) for (const g of FIJN) { const n = rest - g; if (n > 0 && n <= 20) return V(n, 1); }
  if (zwak) return mik;
  if (rest <= 60) return V(Math.min(20, rest - 1), 1);
  // niet uit te gooien in deze beurt: een tripel die een mooie dubbel overlaat, en anders gewoon punten
  if (over === 1 && rest < 100) { const n = [20, 19, 18, 17].find((n) => FIJN.includes(rest - n * 3) && rest - n * 3 >= 8); return n ? V(n, 3) : rest < 71 ? V(20, 1) : mik; }
  if (D.s < 9 && over === 2 && rest <= 180) { const n = [20, 19, 18, 17].find((n) => uitgooien(rest - n * 3, 1, dub)); if (n) return V(n, 3); }
  return mik;
}
export function normaal(r = Math.random) { return Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(6.2832 * r()); }
