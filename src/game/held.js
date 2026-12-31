// Wie ben jij? Bij een nieuw spel kies je een van de zes karakters. Een opgeslagen spel onthoudt wie je bent (state.held);
// spellen van voor het kiezen zijn altijd van Frans. Een karakter toevoegen: vervang een null door { id, name, face, rol, tekst }.
import { portrait } from './portraits.js';

export const HELDEN = [
  { id: 'frans', name: 'Frans', face: () => portrait('Frans'), rol: 'De huisman', tekst: 'Hij ruilde zijn flat in Zwolle voor een huis met een moestuin, twee kippen en een zwarte schuur.' },
  null, null, null, null, null,
];
export const held = (id) => HELDEN.find((h) => h && h.id === id) || HELDEN[0];

export const heldCss = () => `
#fstart .held { position: absolute; inset: 0; z-index: 4; display: flex; align-items: center; justify-content: center; background: #140c28b0; animation: pop 0.14s ease-out; }
.held .kader { box-sizing: border-box; width: min(97vw, calc(var(--u) * 400)); max-height: 98vh; padding: calc(var(--u) * 4) calc(var(--u) * 7) calc(var(--u) * 6); color: #5a2410; font-size: calc(var(--u) * 11.5); line-height: 1.1; }
.held h2 { margin: 0 0 calc(var(--u) * 4); font-weight: 400; font-size: calc(var(--u) * 16); text-align: center; line-height: 1; }
.held .rij { display: grid; grid-template-columns: repeat(6, 1fr); gap: calc(var(--u) * 4); }
.held .krt { padding: calc(var(--u) * 3) 0 calc(var(--u) * 2); min-width: 0; border: 0; color: #5a2410; font-size: calc(var(--u) * 11); line-height: 1.1; background: #c8803c; border-radius: calc(var(--u) * 2); box-shadow: inset 0 0 0 calc(var(--u) * 1.2) #7c3c14; }
.held .krt.aan { background: #ffd858; box-shadow: inset 0 0 0 calc(var(--u) * 1.6) #fff4b8, 0 0 0 calc(var(--u) * 1.2) #7c3c14; }
.held .krt img, .held .krt i { display: grid; place-items: center; box-sizing: border-box; width: calc(100% - var(--u) * 7); height: calc(var(--u) * 58); margin: 0 auto calc(var(--u) * 2.5); object-fit: cover; object-position: 50% 12%; border: calc(var(--u) * 1.4) solid #6a3414; }
.held .krt i { background: #8c5428; color: #c88c50; font-style: normal; font-size: calc(var(--u) * 30); } .held .krt:disabled { color: #7c4418; opacity: 0.75; }
.held .onder { display: flex; align-items: center; gap: calc(var(--u) * 5); margin-top: calc(var(--u) * 5); min-height: calc(var(--u) * 42); }
.held .onder p { flex: 1; margin: 0; } .held .onder p b { display: block; font-weight: 400; color: #a04c14; }
.held .onder canvas { height: calc(var(--u) * 42); image-rendering: pixelated; flex: none; } .held .onder .wbtn { flex: none; }
`;

// het keuzescherm op het startscherm. klaar(id) = begin met dit karakter
export function kiesHeld(el, game, klaar) {
  const box = document.createElement('div'); box.className = 'held'; let cur = HELDEN[0];
  const weg = () => box.remove();
  const teken = () => {
    box.innerHTML = `<div class="kader wood"><h2>Wie wil je zijn?</h2><div class="rij">${HELDEN.map((h, i) => (h ? `<button class="krt ${h === cur ? 'aan' : ''}" data-i="${i}"><img src="${h.face()}" alt="">${h.name}</button>` : '<button class="krt" disabled><i>?</i>Komt nog</button>')).join('')}</div>
      <div class="onder"><p><b>${cur.name}, ${cur.rol[0].toLowerCase()}${cur.rol.slice(1)}</b>${cur.tekst}</p><button class="wbtn" data-a="terug">Terug</button><button class="wbtn go" data-a="ja">Speel als ${cur.name}</button></div></div>`;
    box.querySelector('.onder').prepend(game.kast.doll('blauw'));
  };
  box.addEventListener('click', (e) => {
    e.stopPropagation(); const b = e.target.closest('button'); if (!b || b.disabled) return; game.klik('tik', b.dataset.a === 'ja' ? 1 : 0);
    if (b.dataset.i) { cur = HELDEN[+b.dataset.i]; teken(); } else { weg(); if (b.dataset.a === 'ja') klaar(cur.id); }
  });
  teken(); el.append(box);
}
