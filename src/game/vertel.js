// Een gesprek afspelen. Een gesprek is een lijst met:
//   'tekst'                      degene met wie Frans praat zegt iets (een functie (m, g) => tekst mag ook)
//   ['Henk', 'tekst']            iemand anders zegt iets (naam zoals in portraits.js)
//   { k: [[keuze, [...], gevolg]] }   Frans kiest een antwoord; daarna gaat het gesprek verder. Staat altijd na een tekst
//   { als: (m, g) => ..., dan: [...], anders: [...] }   hangt af van wat er eerder gebeurde
// gevolg = { zet: [naam, waarde], weet: wat diegene onthoudt (Dorpsboek), blij: n, munt: n, hout: n, geef: [ding, n], zeg: bericht na afloop }
// De keuzes staan per persoon in de stand (m.keus), zodat een later gesprek erop terug kan komen.
import { portrait } from './portraits.js';

export const knopen = ([text, answers]) => [text, { k: answers.map(([label, back, x]) => [label, [back], x && (x === 'wood' ? { hout: 3 } : { zeg: x })]) }];

export function gevolg(g, wie, m, e) {
  if (!e) return; const d = g.drama, s = g.state;
  if (e.zet) (m.keus ||= {})[e.zet[0]] = e.zet[1]; if (e.weet) d.weet(wie, e.weet); if (e.blij) { d.happy(e.blij); if (e.blij > 0) g._hearts(g.player.x, g.player.y - 34); }
  if (e.zeg) g.hud.say(e.zeg); if (e.munt) d.pay(e.munt); if (e.hout) s.wood = Math.max(s.wood, e.hout); if (e.geef) s.bag[e.geef[0]] = (s.bag[e.geef[0]] || 0) + e.geef[1];
}

// wie = naam van degene die praat, m = zijn stand, einde = functie die de laatste keuzes geeft
export function vertel(g, wie, m, lijst, einde) {
  const gezicht = (n) => (n === 'Frans' ? g.hud.menus.portrait() : portrait(n));
  const stap = (rest) => {
    rest = [...rest]; while (rest[0] && rest[0].als) { const q = rest.shift(); rest.unshift(...((q.als(m, g) ? q.dan : q.anders) || [])); }
    const q = rest.shift(), wat = Array.isArray(q) ? q[1] : q, tekst = typeof wat === 'function' ? wat(m, g) : wat;
    while (rest[0] && rest[0].als) { const a = rest.shift(); rest.unshift(...((a.als(m, g) ? a.dan : a.anders) || [])); }
    const opts = !rest.length ? einde() : rest[0].k ? rest[0].k.map(([label, tak, e]) => ({ label, fn: () => { gevolg(g, wie, m, e); stap([...tak, ...rest.slice(1)]); } })) : [{ label: 'Verder', fn: () => stap(rest) }];
    g.hud.menus.ask(tekst, opts, gezicht(Array.isArray(q) ? q[0] : wie));
  };
  stap(lijst);
}
