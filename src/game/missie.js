// Open missies linksboven: elk een eigen briefje op perkament, met een gekleurd blokje links dat zegt van wie het is.
import { canvas } from './pix.js';

const UITROEP = ['..##..', '..##..', '..##..', '..##..', '......', '..##..', '..##..'];
const HART = ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...'];
function plaatje(rows) {
  const w = rows[0].length, c = canvas(w, rows.length), x = c.getContext('2d');
  x.fillStyle = '#ffffff'; rows.forEach((l, j) => [...l].forEach((q, i) => { if (q === '#') x.fillRect(i, j, 1, 1); }));
  return c.toDataURL();
}
export const missieKnop = (id, soort) => `<button id="${id}" class="missie ${soort}"><i><img src="${plaatje(soort === 'verhaal' || soort === 'dreig' ? UITROEP : HART)}" alt=""></i><span><u><small></small><b></b></u><em></em></span></button>`;

// kop = klein erboven (naam van de opdracht of wie het vraagt), titel = wat je moet doen
// titel leeg = briefje weg; een nieuwe missie schuift in beeld met de naam erboven en wordt na een paar tellen een smalle regel, een nieuwe stand laat het tellertje opspringen
export function zetMissie(el, titel, stand = '', kop = '') {
  if (el._t === titel && el._s === stand) return;
  const nieuw = el._t !== titel, tel = !nieuw && el._s !== stand; el._t = titel; el._s = stand;
  el.classList.toggle('open', !!titel); el.querySelector('em').textContent = titel; el.querySelector('small').textContent = kop; el.querySelector('b').textContent = stand;
  el.classList.remove('nieuw', 'tel'); if (!titel || !(nieuw || tel)) return;
  void el.offsetWidth; el.classList.add(nieuw ? 'nieuw' : 'tel');
  if (nieuw) { el.classList.add('vol'); clearTimeout(el._vt); el._vt = setTimeout(() => el.classList.remove('vol', 'nieuw'), 7000); }
}

const u = (n) => `calc(var(--u) * ${n})`;
export const missieCss = () => `
#l2top { align-items: flex-start !important; }
#l2top .nt { display: flex; flex-direction: column; align-items: flex-start; gap: ${u(1.5)}; max-width: max(${u(66)}, min(${u(172)}, calc(96vw - var(--u) * 182))); }
#l2ui .missie { --kl: #d08010; display: none; align-items: stretch; box-sizing: border-box; max-width: 100%; min-height: ${u(13)}; padding: 0; border: ${u(1)} solid #4a1c10; background: #fdecbe; color: #4a1c10; text-shadow: none; text-align: left; font-size: ${u(11)}; line-height: 0.92; pointer-events: auto; }
#l2ui .missie.open { display: flex; } #l2ui .missie:active { filter: brightness(0.93); }
#l2ui .missie i { flex: none; width: ${u(10)}; display: flex; align-items: center; justify-content: center; background: var(--kl); } #l2ui .missie i img { width: ${u(6)}; }
#l2ui .missie span { flex: 1; min-width: 0; display: flex; align-items: center; gap: 0 ${u(4)}; padding: 0 ${u(2.5)} ${u(0.5)}; } #l2ui .missie u { display: contents; } #l2ui .missie em { flex: 0 1 auto; min-width: 0; font-style: normal; }
#l2ui .missie b { order: 2; flex: none; font-weight: 400; padding: 0 ${u(1.5)}; background: #4a1c10; color: #fff4d0; white-space: nowrap; font-size: ${u(9)}; line-height: 1; } #l2ui .missie b:empty { display: none; }
#l2ui .missie small { display: none; font-size: ${u(9)}; color: #9a4410; white-space: nowrap; } #fmenu .quest .doe { color: #b01830; }
#l2ui .missie.vol span { display: grid; grid-template-columns: auto auto; justify-content: start; padding-bottom: ${u(1.5)}; } #l2ui .missie.vol small { display: block; grid-column: 1 / 3; }
#l2ui .missie.dreig { --kl: #b02030; } #l2ui .missie.sabine { --kl: #d83878; } #l2ui .missie.patricia { --kl: #8848b8; }
#l2ui .missie.soon b { background: #f8c020; color: #4a1c10; animation: soon 1s steps(2, jump-none) infinite; } #l2ui .missie.late b { background: #c82018; color: #fff; }
@keyframes soon { from { opacity: 1; } to { opacity: 0.55; } }
#l2ui .missie.nieuw { animation: misin 0.45s cubic-bezier(0.2, 1.4, 0.5, 1), mislicht 0.5s steps(2, jump-none) 0.45s 4; } @keyframes misin { from { transform: translateX(-120%); } } @keyframes mislicht { to { box-shadow: 0 0 0 ${u(1.5)} #ffe058; } }
#l2ui .missie.tel b { animation: mistel 0.4s; } @keyframes mistel { 40% { transform: scale(1.35); } }
@media (prefers-reduced-motion: reduce) { #l2ui .missie, #l2ui .missie b { animation: none !important; } }
`;
