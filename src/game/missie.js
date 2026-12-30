// Open missies linksboven: elk een eigen briefje op perkament, met een gekleurd blokje links dat zegt van wie het is.
import { canvas } from './pix.js';

const UITROEP = ['..##..', '..##..', '..##..', '..##..', '......', '..##..', '..##..'];
const HART = ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...'];
function plaatje(rows) {
  const w = rows[0].length, c = canvas(w, rows.length), x = c.getContext('2d');
  x.fillStyle = '#ffffff'; rows.forEach((l, j) => [...l].forEach((q, i) => { if (q === '#') x.fillRect(i, j, 1, 1); }));
  return c.toDataURL();
}
export const missieKnop = (id, soort) => `<button id="${id}" class="missie ${soort}"><i><img src="${plaatje(soort === 'verhaal' ? UITROEP : HART)}" alt=""></i><span><u><small></small><b></b></u><em></em></span></button>`;

// kop = klein erboven (naam van de opdracht of wie het vraagt), titel = wat je moet doen
// titel leeg = briefje weg; een nieuwe missie schuift in beeld, een nieuwe stand laat het tellertje opspringen
export function zetMissie(el, titel, stand = '', kop = '') {
  if (el._t === titel && el._s === stand) return;
  const nieuw = el._t !== titel, tel = !nieuw && el._s !== stand; el._t = titel; el._s = stand;
  el.classList.toggle('open', !!titel); el.querySelector('em').textContent = titel; el.querySelector('small').textContent = kop; el.querySelector('b').textContent = stand;
  el.classList.remove('nieuw', 'tel'); if (!titel || !(nieuw || tel)) return;
  void el.offsetWidth; el.classList.add(nieuw ? 'nieuw' : 'tel');
}

const u = (n) => `calc(var(--u) * ${n})`;
export const missieCss = () => `
#l2top { align-items: flex-start !important; }
#l2top > div { display: flex; flex-direction: column; align-items: flex-start; gap: ${u(2.5)}; max-width: max(${u(66)}, calc(48.4vw - var(--u) * 113)); }
#l2ui .missie { --kl: #d08010; display: none; align-items: stretch; box-sizing: border-box; max-width: 100%; min-height: ${u(16)}; padding: 0; border: ${u(1)} solid #4a1c10; background: linear-gradient(#fff4d0, #fbe0a4); box-shadow: inset 0 0 0 ${u(0.7)} #fffbe8, 0 ${u(1.5)} 0 rgba(20, 8, 16, 0.45); color: #4a1c10; text-shadow: none; text-align: left; font-size: ${u(11)}; line-height: 0.92; pointer-events: auto; }
#l2ui .missie.open { display: flex; } #l2ui .missie:active { filter: brightness(0.93); }
#l2ui .missie i { flex: none; width: ${u(13)}; display: flex; align-items: center; justify-content: center; background: var(--kl); border-right: ${u(1)} solid #4a1c10; box-shadow: inset ${u(0.7)} ${u(0.7)} 0 #ffffff66; } #l2ui .missie i img { width: ${u(8)}; }
#l2ui .missie span { flex: 1; min-width: 0; padding: ${u(1)} ${u(3)} ${u(1.5)}; } #l2ui .missie u { display: flex; align-items: center; justify-content: space-between; gap: ${u(4)}; text-decoration: none; } #l2ui .missie b { flex: none; font-weight: 400; padding: 0 ${u(2)}; background: #4a1c10; color: #fff4d0; white-space: nowrap; font-size: ${u(9)}; line-height: 1; } #l2ui .missie b:empty { display: none; }
#l2ui .missie small { font-size: ${u(9)}; color: #9a4410; white-space: nowrap; min-width: 0; overflow: hidden; text-overflow: ellipsis; } #l2ui .missie em { display: block; font-style: normal; } #fmenu .quest .doe { color: #b01830; }
#l2ui .missie.sabine { --kl: #d83878; } #l2ui .missie.patricia { --kl: #8848b8; }
#l2ui .missie.soon b { background: #f8c020; color: #4a1c10; animation: soon 1s steps(2, jump-none) infinite; } #l2ui .missie.late b { background: #c82018; color: #fff; }
@keyframes soon { from { opacity: 1; } to { opacity: 0.55; } }
#l2ui .missie.nieuw { animation: misin 0.45s cubic-bezier(0.2, 1.4, 0.5, 1), mislicht 0.5s steps(2, jump-none) 0.45s 4; } @keyframes misin { from { transform: translateX(-120%); } } @keyframes mislicht { to { box-shadow: 0 0 0 ${u(1.5)} #ffe058; } }
#l2ui .missie.tel b { animation: mistel 0.4s; } @keyframes mistel { 40% { transform: scale(1.35); } }
@media (prefers-reduced-motion: reduce) { #l2ui .missie, #l2ui .missie b { animation: none !important; } }
`;
