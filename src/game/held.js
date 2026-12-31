// Wie ben jij? Bij een nieuw spel kies je een van de zes karakters. Een opgeslagen spel onthoudt wie je bent (state.held);
// spellen van voor het kiezen zijn altijd van Frans. Een karakter = naam en tekst hier, hoofd in hoofden.js, kleren in kleren.js,
// en plaatjes in src/images/held/<id> (scripts/helden.py en scripts/held_figuren.py).
// In alle teksten en saves staat 'Frans' op de plek van de speler. Speel je iemand anders, dan verandert vul() dat pas op het scherm.
import { setHeldFace, heldFace } from './portraits.js';
import { setHoofd } from './sprites.js';
import { OUTFITS, PET_KEYS, hatOf } from './kleren.js';

export const HELDEN = [
  { id: 'frans', name: 'Frans', kleren: 'Blauwe ruit' },
  { id: 'bjorn', name: 'Bjorn', kleren: 'Grijs vest' },
  { id: 'joey', name: 'Joey', kleren: 'Beige jas' },
  { id: 'jordy', name: 'Jordy', kleren: 'Beige jas' },
  { id: 'maarten', name: 'Maarten', kleren: 'Groene jas' },
  { id: 'baspeter', name: 'Bas Peter', kleren: 'Bonte trui' },
];
const zoek = (id) => HELDEN.find((h) => h.id === id) || HELDEN[0];
export let held = HELDEN[0]; // wie er nu speelt
// Wisselen mag nu altijd. Krijgen de karakters straks een talent, zet dat dan bij hun regel in HELDEN en begrens het wisselen hier,
// bijvoorbeeld met s.gewisseld !== s.day (de dag van de laatste keer). Geeft de reden terug als het niet mag, anders ''.
export const nietWisselen = (s) => ''; // eslint-disable-line no-unused-vars
export function setHeld(id) { held = zoek(id); setHeldFace(held.id); setHoofd(held.id); }
// de naam en tekst op het kaartje: ieders eigen kleren staan op de plek van de blauwe ruit van Frans
export const eigenPak = (k) => (k === 'blauw' && held.id !== 'frans' ? { ...OUTFITS.blauw, name: held.kleren, text: 'Je eigen vertrouwde kleren. Zitten als gegoten.' } : k === 'kerst' && held.id === 'jordy' ? { ...OUTFITS.kerst, sabine: 'Frans, je hebt ineens een baard. Ho ho ho.' } : OUTFITS[k]);
export const heldNaam = (id) => zoek(id).name;

// ---------- de naam op het scherm ----------
export const vul = (t) => (held.id === 'frans' || typeof t !== 'string' ? t : t.replace(/\bFrans\b/g, held.name).replace(/\bFRANS\b/g, held.name.toUpperCase()));
// Vangnet voor alles wat op de pagina of op een canvas komt, zodat geen enkele tekst wordt overgeslagen. Wat letter voor letter
// verschijnt (hud.js, gesprek.js, telefoon.js) gaat zelf al door vul(), anders zie je de naam halverwege veranderen.
export function volgNamen() {
  const doe = (n) => { const e = n.nodeType === 1 ? n : n.parentElement; if (e && e.closest('.held')) return; // op het keuzescherm heet Frans gewoon Frans
    if (n.nodeType === 3) { const v = vul(n.data); if (v !== n.data) n.data = v; } else if (n.nodeType === 1 && n.tagName !== 'STYLE' && n.tagName !== 'SCRIPT') n.childNodes.forEach(doe); };
  new MutationObserver((l) => { if (held.id !== 'frans') for (const m of l) { if (m.type === 'characterData') doe(m.target); else m.addedNodes.forEach(doe); } }).observe(document.body, { childList: true, characterData: true, subtree: true });
  const C = CanvasRenderingContext2D.prototype; for (const k of ['fillText', 'strokeText', 'measureText']) { const echt = C[k]; C[k] = function (t, ...r) { return echt.call(this, vul(t), ...r); }; }
}

// na het wisselen: wat al op het scherm stond met de oude naam
export function hernoem(oud) {
  if (oud === held.name) return; const r = new RegExp(`\\b${oud}\\b`, 'g'), doe = (n) => { if (n.nodeType === 3) { if (r.test(n.data)) n.data = n.data.replace(r, held.name); r.lastIndex = 0; } else if (n.nodeType === 1 && n.tagName !== 'STYLE' && n.tagName !== 'SCRIPT') n.childNodes.forEach(doe); }; doe(document.body);
}

export const heldCss = () => `
.held { position: absolute; inset: 0; z-index: 4; display: flex; align-items: center; justify-content: center; background: #140c28b0; animation: pop 0.14s ease-out; }
.held .kader { box-sizing: border-box; width: min(97vw, calc(var(--u) * 400)); max-height: 98vh; padding: calc(var(--u) * 4) calc(var(--u) * 7) calc(var(--u) * 6); color: #5a2410; font-size: calc(var(--u) * 11.5); line-height: 1.1; }
.held h2 { margin: 0 0 calc(var(--u) * 4); font-weight: 400; font-size: calc(var(--u) * 16); text-align: center; line-height: 1; }
.held .rij { display: grid; grid-template-columns: repeat(6, 1fr); gap: calc(var(--u) * 4); }
.held .krt { padding: calc(var(--u) * 3) 0 calc(var(--u) * 2); min-width: 0; border: 0; color: #5a2410; font-size: calc(var(--u) * 11); line-height: 1.1; background: #c8803c; border-radius: calc(var(--u) * 2); box-shadow: inset 0 0 0 calc(var(--u) * 1.2) #7c3c14; }
.held .krt.aan { background: #ffd858; box-shadow: inset 0 0 0 calc(var(--u) * 1.6) #fff4b8, 0 0 0 calc(var(--u) * 1.2) #7c3c14; }
.held .krt img { display: grid; place-items: center; box-sizing: border-box; width: calc(100% - var(--u) * 7); height: calc(var(--u) * 58); margin: 0 auto calc(var(--u) * 2.5); object-fit: cover; object-position: 50% 12%; border: calc(var(--u) * 1.4) solid #6a3414; }
.held .onder { display: flex; align-items: center; gap: calc(var(--u) * 5); margin-top: calc(var(--u) * 5); min-height: calc(var(--u) * 42); }
.held .onder p { flex: 1; margin: 0; }
.held .onder canvas { height: calc(var(--u) * 42); image-rendering: pixelated; flex: none; } .held .onder .wbtn { flex: none; }
.held .petten { flex: 1; display: flex; gap: calc(var(--u) * 2.5); }
.held .petten button { flex: 1; min-width: 0; height: calc(var(--u) * 30); padding: 0; border: 0; display: grid; place-items: center; color: #5a2410; font-size: calc(var(--u) * 9.5); line-height: 1; background: #e8b878; border-radius: calc(var(--u) * 2); box-shadow: inset 0 0 0 calc(var(--u) * 1.2) #7c3c14; }
.held .petten button.aan { background: #ffd858; box-shadow: inset 0 0 0 calc(var(--u) * 1.6) #fff4b8, 0 0 0 calc(var(--u) * 1.2) #7c3c14; }
.held .petten canvas { height: auto; width: calc(var(--u) * 23); }
`;

const petje = (k) => { const c = document.createElement('canvas'); c.width = 18; c.height = 11; c.getContext('2d').drawImage(hatOf(k, 'down').img, -3, -5); return c; }; // alleen de pet, voor op de knop
const KEUZE = { jordy: ['blauw', ...PET_KEYS], maarten: ['blauw', 'bandshirt'] }; // kleren die alleen van dit karakter zijn
// het keuzescherm, op het startscherm of thuis bij de kledingkast (wissel). klaar(id, kleren) = speel met dit karakter
export function kiesHeld(el, game, klaar, wissel = false) {
  const box = document.createElement('div'); box.className = 'held'; let cur = wissel ? held : HELDEN[0]; const kleren = wissel ? { [held.id]: game.kast.cur } : {}; // Jordy kiest er een pet bij of geen, Maarten zijn jas of zijn bandshirt
  const pak = () => kleren[cur.id] || 'blauw';
  const uitleg = () => (!wissel ? `${cur.name} gaat in Ezinge wonen, in een huis met een moestuin, twee kippen en een zwarte schuur.` : cur === held ? `Je speelt nu als ${cur.name}.` : 'Alleen je uiterlijk en je naam veranderen. Je huis, je munten en je missies blijven zoals ze zijn.');
  const naam = (k) => (k !== 'blauw' ? OUTFITS[k].name : cur.id === 'jordy' ? 'Geen<br>pet' : cur.kleren);
  const weg = () => box.remove();
  const teken = () => {
    box.innerHTML = `<div class="kader wood"><h2>Wie wil je zijn?</h2><div class="rij">${HELDEN.map((h, i) => `<button class="krt ${h === cur ? 'aan' : ''}" data-i="${i}"><img src="${heldFace(h.id, kleren[h.id] || 'blauw')}" alt="">${h.name}</button>`).join('')}</div>
      <div class="onder">${KEUZE[cur.id] ? `<div class="petten">${KEUZE[cur.id].map((k) => `<button class="${k === pak() ? 'aan' : ''}" data-p="${k}" aria-label="${naam(k).replace("<br>", " ")}">${/^pet/.test(k) ? '' : naam(k)}</button>`).join('')}</div>` : `<p>${uitleg()}</p>`}<button class="wbtn" data-a="terug">Terug</button><button class="wbtn go" data-a="ja">Speel als ${cur.name}</button></div></div>`;
    box.querySelector('.onder').prepend(game.kast.doll(pak(), cur.id));
    for (const b of box.querySelectorAll('[data-p^=pet]')) b.append(petje(b.dataset.p));
  };
  box.addEventListener('click', (e) => {
    e.stopPropagation(); const b = e.target.closest('button'); if (!b || b.disabled) return; game.klik('tik', b.dataset.a === 'ja' ? 1 : 0);
    if (b.dataset.i) { cur = HELDEN[+b.dataset.i]; teken(); } else if (b.dataset.p) { kleren[cur.id] = b.dataset.p; teken(); } else { weg(); if (b.dataset.a === 'ja') klaar(cur.id, pak()); }
  });
  teken(); el.append(box);
}
