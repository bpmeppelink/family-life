// Het mailscherm: links de lijst, rechts het bericht met een groot portret. Je kiest een antwoord, Hans typt het en je krijgt meteen reactie.
// Draait binnen het venster van de minigames (minigames.js), zodat sterren, records en pauzeren vanzelf meedoen. Teksten: mailpost.js.
import { MiniGames } from './minigames.js';
import { POST, WIE } from './mailpost.js';
import { portrait, hansFace } from './portraits.js';
import { star } from './icons.js';
import * as pastoor from './pastoor.js';
import weiland from '../images/start/avond.webp';

const files = import.meta.glob('../images/collega/*.webp', { eager: true, import: 'default' }), PIC = Object.fromEntries(Object.entries(files).map(([f, src]) => [f.split('/').pop().slice(0, -5), src])); // geschilderd door scripts/collegas.py
if (typeof Image !== 'undefined') for (const src of Object.values(PIC)) new Image().src = src;
const STAR = star(), STAR0 = star(['#5a4038', '#785848', '#907060', '#b09080']);
const mix = (l) => l.map((q) => [Math.random(), q]).sort((a, b) => a[0] - b[0]).map((q) => q[1]);
const svg = (w, h, d) => `<svg viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges">${d}</svg>`, R = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
const BAK = svg(11, 13, R(4, 0, 3, 1, '#fff') + R(0, 1, 11, 2, '#fff') + R(1, 4, 9, 9, '#fff') + R(3, 5, 1, 7, '#c83038') + R(5, 5, 1, 7, '#c83038') + R(7, 5, 1, 7, '#c83038'));
const BRIEF = svg(16, 11, R(0, 0, 16, 11, '#5c3c6c') + R(1, 1, 14, 9, '#fffaf0') + [0, 1, 2, 3, 4, 5, 6].map((i) => R(1 + i, 1 + i * 0.8, 1, 1, '#b89cc4') + R(14 - i, 1 + i * 0.8, 1, 1, '#b89cc4')).join('') + R(7, 4, 2, 3, '#e84858'));
const VINK = svg(9, 7, [[0, 3], [1, 4], [2, 5], [3, 4], [4, 3], [5, 2], [6, 1], [7, 0]].map(([x, y]) => R(x, y, 2, 2, '#2c9c40')).join(''));

const mailVan = (k, q) => ({ ...WIE[k], ...q, soort: k, pic: q.pic || k, weg: q.weg || WIE[k].weg });
const foto = (m, st = 'gewoon') => (m.kerk ? portrait(m.who) : PIC[`${m.pic}-${st}`] || PIC[m.pic]);

MiniGames.prototype.mail = function () {
  const g = this.g, s = g.state, bij = (s.mail ||= {}), lijst = (k) => POST[k][(bij[k] || 0) % POST[k].length];
  const list = mix([mailVan('baas', lijst('baas')), mailVan('henk', lijst('henk')), mailVan('ans', lijst('ans')), mailVan('nep', lijst('nep'))]);
  const kerk = pastoor.kerkmail ? pastoor.kerkmail(g) : null; if (kerk) list.splice(1 + Math.floor(Math.random() * list.length), 0, { ...kerk, kerk: true });
  const el = document.createElement('div'); el.className = 'post'; const win = this.el.querySelector('.win'); win.classList.add('mailwin'); win.append(el);
  const tel = list.filter((m) => !m.kerk).length * 2, G = { text: '', n: 0, sel: 0, pt: 0, fase: 'lees', el }, uur = () => `${Math.floor(s.time / 60) % 24}:${String(Math.floor(s.time % 60)).padStart(2, '0')}`;
  const klok = []; const na = (ms, f) => { const t = setTimeout(() => { if (this.game === G) f(); }, ms); klok.push(t); }; let typ = 0;
  for (const m of list) m.mix = m.kerk ? m.opts : mix(m.opts);

  const rij = (m, i) => `<div class="rij ${i === G.n && G.fase !== 'eind' ? 'nu' : ''} ${m.klaar ? 'klaar' : ''}"><img src="${foto(m, m.st)}"><span><b>${m.van}</b><small>${m.sub}</small></span>${m.klaar ? `<i class="${m.klaar}">${m.klaar === 'weg' ? BAK : VINK}</i>` : '<i class="stip"></i>'}</div>`;
  const teken = () => {
    const m = list[G.n], open = list.filter((q) => !q.klaar).length;
    el.innerHTML = `<div class="sch" style="background-image:url(${weiland})"><div class="ven"><div class="bar">${BRIEF}<span>Postvak van Hans</span><em>${open ? `${open} ongelezen` : 'Alles gelezen'}</em><u></u><u></u><u class="r"></u></div>
      <div class="twee"><div class="lijst">${list.map(rij).join('')}</div><div class="blad">
        <div class="boven"><div class="kiek"><img src="${foto(m)}"></div><div class="tekst"><div class="kop"><b>${m.van}</b><small>${m.adres}</small></div><h4>${m.sub}</h4><p>${m.t}</p></div></div>
        <div class="onder"><div class="jij"><img src="${hansFace(g.sheet === g.messy)}"><b>Jij</b></div><div class="ant">${m.mix.map((q, i) => `<button data-o="${i}" ${q.uit ? 'disabled' : ''}>${q.l}</button>`).join('')}</div><button class="gooi" data-o="weg">${BAK}<span>Weg&shy;gooien</span></button></div>
      </div></div></div><div class="balk"><b>${BRIEF}</b><i style="background:#f0b040"></i><i style="background:#58b8e8"></i><i style="background:#70c860"></i><span>${uur()}</span></div></div>`;
  };
  const $ = (q) => el.querySelector(q);
  const reactie = (m, tekst, st, stempel) => { // het gezicht verandert en er komt een bericht terug
    G.fase = 'klaar'; m.st = m.kerk || m.soort === 'nep' ? 'gewoon' : st; const k = $('.kiek'); k.querySelector('img').src = foto(m, m.st); k.classList.add('hop'); if (stempel) k.insertAdjacentHTML('beforeend', `<em class="${stempel === 'NEP!' ? 'goed' : ''}">${stempel}</em>`);
    const re = m.soort !== 'nep'; $('.tekst').innerHTML = `${re ? `<div class="kop"><b>${m.van}</b><small>antwoordt meteen</small></div><h4>Re: ${m.sub}</h4>` : `<h4 class="groot">${stempel === 'NEP!' ? 'Raak!' : 'Oei!'}</h4>`}<p class="re">${tekst}</p>`;
    const r = $('.lijst').children[G.n]; r.outerHTML = rij(m, G.n); this.sfx(st === 'boos' || stempel === 'OEI!' ? 'bad' : 'pop');
    $('.onder').innerHTML = `${$('.onder').dataset.zeg || '<span class="leeg"></span>'}<button class="door" data-o="door">${G.n + 1 < list.length ? 'Volgende' : 'Klaar'}</button>`;
  };
  const kies = (k) => {
    if (G.fase === 'eind') { this.over = Math.min(this.over, 0.01); return; }
    if (G.fase === 'klaar') { if (k === 'door') { this.g.klik('blad'); G.n++; if (G.n < list.length) { G.fase = 'lees'; G.sel = 0; G.t0 = this.time; teken(); } else slot(); } return; }
    if (G.fase === 'typ') { G.snel = true; return; }
    if (G.fase !== 'lees' || k === 'door' || this.time - (G.t0 || 0) < 0.25) return; const m = list[G.n];
    if (k === 'weg') {
      const goed = m.soort === 'nep'; G.fase = 'vlieg'; m.klaar = 'weg'; this.sfx('dust'); $('.blad').classList.add('prop'); if (goed) G.pt += 2; if (m.kerk && m.weg.doe) m.weg.doe(g);
      na(430, () => { $('.blad').classList.remove('prop'); reactie(m, m.kerk ? m.weg.r : m.weg, goed ? 'gewoon' : m.kerk ? 'gewoon' : 'boos', goed ? 'NEP!' : ''); }); return;
    }
    const q = m.mix[+k]; if (!q || q.uit) return; G.fase = 'typ'; G.snel = false; m.klaar = 'ja'; if (!m.kerk) G.pt += q.p; if (q.doe) q.doe(g); this.g.klik('kies', 2);
    const zeg = (t, x = '') => `<div class="jij"><img src="${hansFace(g.sheet === g.messy)}"><b>Jij</b></div><div class="zeg ${x}">${t}</div>`; $('.onder').innerHTML = `${zeg('')}<span class="pen"></span>`; let n = 0;
    clearInterval(typ); typ = setInterval(() => { // Hans typt
      if (this.game !== G) { clearInterval(typ); return; } n = G.snel ? q.l.length : n + 1; $('.zeg').textContent = q.l.slice(0, n); if (n % 2) this.sfx('type'); if (n < q.l.length) return;
      clearInterval(typ); G.fase = 'vlieg'; na(260, () => { $('.onder').dataset.zeg = zeg(q.l, 'weg'); $('.zeg').classList.add('weg'); $('.ven').insertAdjacentHTML('beforeend', `<div class="vlucht">${BRIEF}</div>`); this.sfx('dust'); na(620, () => { const f = $('.vlucht'); if (f) f.remove(); reactie(m, q.r, q.m || 'gewoon', m.soort === 'nep' ? 'OEI!' : ''); }); });
    }, 26);
  };
  const slot = () => {
    G.fase = 'eind'; for (const k of ['baas', 'henk', 'ans', 'nep']) bij[k] = ((bij[k] || 0) + 1) % POST[k].length;
    const f = G.pt / tel, st = f > 0.93 ? 3 : f > 0.68 ? 2 : f >= 0.4 ? 1 : 0; this.finish(st, '', st); this.fx = []; this.over = this.top = 4.5;
    $('.blad').innerHTML = `<div class="eind"><div class="st">${[0, 1, 2].map((i) => `<img src="${(i < st ? STAR : STAR0).toDataURL()}" style="animation-delay:${0.1 + i * 0.18}s">`).join('')}</div><h4 class="groot">Je inbox is leeg!</h4><p>${['De baas belt straks. Neem maar niet op.', 'Dat kan beter, maar iedereen heeft antwoord.', 'Bijna iedereen is tevreden over jou.', 'Iedereen op kantoor is blij met jou.'][st]}</p>${this.win.coins ? `<small>+${this.win.coins} munten</small>` : ''}<div class="ploeg">${['baas', 'henk', 'ans'].map((k) => { const m = list.find((q) => q.soort === k); return `<img src="${foto(m, m.st)}">`; }).join('')}</div></div>`;
    $('.lijst').innerHTML = list.map(rij).join('');
  };
  el.addEventListener('click', (e) => { const b = e.target.closest('[data-o]'); if (b) kies(b.dataset.o); else if (G.fase === 'typ' || G.fase === 'eind') kies(''); });
  G.key = (c) => { // toetsenbord: 1 2 3 en pijltjes, W of Delete is weggooien
    const b = [...el.querySelectorAll('[data-o]')].filter((q) => !q.disabled), d = /^Digit([1-4])$/.exec(c); if (G.fase === 'typ' || G.fase === 'eind') { kies(''); return; }
    if (d && b[d[1] - 1]) kies(b[d[1] - 1].dataset.o); else if (c === 'Delete' || c === 'Backspace') kies('weg'); else if (/^(Space|Enter|KeyE)$/.test(c)) { if (b[G.sel]) kies(b[G.sel].dataset.o); } else if (/^(Arrow|Key[WASD])/.test(c) && b.length) { G.sel = (G.sel + (/Down|Right|KeyS|KeyD/.test(c) ? 1 : -1) + b.length) % b.length; b.forEach((q, i) => q.classList.toggle('op', i === G.sel)); }
  };
  G.draw = () => {}; G.slot = () => {}; G.einde = () => { clearInterval(typ); klok.forEach(clearTimeout); el.remove(); win.classList.remove('mailwin'); };
  G.quit = () => { if (!list.some((m) => m.klaar)) return false; slot(); return true; }; // wat je laat liggen, telt als fout
  teken(); return G;
};

const u = (n) => `calc(var(--u) * ${n})`;
export const mailCss = `
#fmini .mailwin { border: 0; border-image: none; background: none; box-shadow: none; line-height: 1; } #fmini .mailwin > canvas, #fmini .mailwin > .cap { display: none; } #fmini .mailwin > .x { right: ${u(-6)}; top: ${u(-5)}; z-index: 4; }
.post { position: relative; box-sizing: border-box; width: min(94vw, ${u(404)}); height: ${u(192)}; padding: ${u(5)} ${u(5)} ${u(7)}; background: linear-gradient(115deg, #98a4b8, #4c566c 7%, #2c3244 50%, #1c2030); border-radius: ${u(7)}; box-shadow: 0 0 0 ${u(1.2)} #0c0c14, 0 ${u(4)} ${u(12)} #000a; color: #38243c; font-size: ${u(11.5)}; text-shadow: none; }
.post::after { content: ''; position: absolute; left: 50%; bottom: ${u(2.4)}; width: ${u(3)}; height: ${u(2)}; background: #98f0b0; box-shadow: 0 0 ${u(3)} #98f0b0; }
.post svg { display: block; } .post img { display: block; object-fit: cover; }
.post .sch { position: relative; height: 100%; box-sizing: border-box; overflow: hidden; background-size: cover; background-position: 50% 78%; border-radius: ${u(2)}; box-shadow: inset 0 0 0 ${u(1)} #0c0c14; padding: ${u(4)} ${u(6)} ${u(16)}; image-rendering: pixelated; }
.post .ven { position: relative; height: 100%; display: flex; flex-direction: column; background: #fffaf0; box-shadow: 0 0 0 ${u(1.2)} #38243c, ${u(2.5)} ${u(3)} 0 ${u(1)} #1c102466; }
.post .bar { flex: none; display: flex; align-items: center; gap: ${u(4)}; height: ${u(14)}; padding: 0 ${u(3)} 0 ${u(5)}; background: linear-gradient(#a874d0, #7c4cac 55%, #6c3c98); color: #fff; box-shadow: inset 0 ${u(1)} 0 #d0a8f0, inset 0 ${u(-1)} 0 #502878; text-shadow: 0 ${u(0.8)} 0 #3c1c5c; } .post .bar svg { height: ${u(8)}; } .post .bar em { font-style: normal; margin-left: auto; margin-right: ${u(3)}; font-size: 0.86em; color: #f8e0a0; } .post .bar u { width: ${u(7)}; height: ${u(7)}; background: #e8d4f8; box-shadow: inset ${u(-1)} ${u(-1)} 0 #a880c8; } .post .bar u.r { background: #f86868; box-shadow: inset ${u(-1)} ${u(-1)} 0 #b83040; margin-right: ${u(12)}; }
.post .twee { flex: 1; min-height: 0; display: flex; } .post .lijst { flex: none; width: ${u(113)}; background: #ece0f4; border-right: ${u(1)} solid #b8a0cc; overflow: hidden; }
.post .rij { display: flex; align-items: center; gap: ${u(4)}; height: ${u(27)}; box-sizing: border-box; padding: 0 ${u(4)}; border-bottom: ${u(0.8)} solid #d0bce0; background: #f8f0fc; } .post .rij img { flex: none; width: ${u(20)}; height: ${u(20)}; object-position: 50% 30%; box-shadow: 0 0 0 ${u(0.9)} #5c3c6c; } .post .rij span { flex: 1; min-width: 0; } .post .rij b { font-weight: 400; } .post .rij b, .post .rij small { display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; line-height: 1; } .post .rij small { font-size: 0.86em; color: #7c6090; }
.post .rij.nu { background: #ffe8a0; box-shadow: inset ${u(2)} 0 0 #f09030; } .post .rij.klaar:not(.nu) { background: #e4d8ec; color: #8c7898; } .post .rij.klaar:not(.nu) img { opacity: 0.75; } .post .rij i { flex: none; width: ${u(8)}; } .post .rij i svg { width: 100%; } .post .rij i.stip { width: ${u(5)}; height: ${u(5)}; margin-right: ${u(1.5)}; border-radius: 50%; background: #3c8cf0; } .post .rij i.weg { filter: brightness(0) opacity(0.4); }
.post .blad { flex: 1; min-width: 0; display: flex; flex-direction: column; transform-origin: 80% 100%; } .post .blad.prop { animation: prop 0.45s ease-in forwards; } @keyframes prop { 40% { transform: scale(0.5) rotate(-8deg); border-radius: 40%; opacity: 1; } to { transform: scale(0.03) rotate(50deg); opacity: 0.6; } }
.post .boven { flex: 1; min-height: 0; display: flex; gap: ${u(7)}; padding: ${u(6)} ${u(7)} ${u(3)}; } .post .kiek { position: relative; flex: none; align-self: flex-start; width: ${u(68)}; height: ${u(78)}; box-shadow: 0 0 0 ${u(1)} #fff8e0, 0 0 0 ${u(2.2)} #5c3c6c, ${u(1.5)} ${u(3)} 0 ${u(2)} #38243c33; } .post .kiek img { width: 100%; height: 100%; object-position: 50% 40%; }
.post .kiek.hop { animation: hop 0.4s ease-out; } @keyframes hop { 30% { transform: translateY(${u(-5)}) scale(1.04); } 60% { transform: translateY(${u(1)}) scale(0.99); } }
.post .kiek em { position: absolute; left: 50%; bottom: ${u(5)}; transform: translateX(-50%) rotate(-9deg); font-style: normal; font-size: ${u(20)}; line-height: 0.9; padding: 0 ${u(4)}; color: #fff; background: #d83038; box-shadow: 0 0 0 ${u(1)} #fff, 0 0 0 ${u(2)} #7c1420; animation: stmp 0.22s ease-in; } .post .kiek em.goed { background: #2c9c40; box-shadow: 0 0 0 ${u(1)} #fff, 0 0 0 ${u(2)} #14501c; } @keyframes stmp { from { transform: translateX(-50%) rotate(12deg) scale(2.4); opacity: 0; } }
.post .tekst { flex: 1; min-width: 0; } .post .kop { display: flex; align-items: baseline; gap: ${u(5)}; white-space: nowrap; overflow: hidden; } .post .kop b { font-weight: 400; color: #7c4cac; } .post .kop small { font-size: 0.84em; color: #a08cac; overflow: hidden; text-overflow: ellipsis; } .post h4 { margin: 0 0 ${u(3)}; padding-bottom: ${u(2.4)}; border-bottom: ${u(0.8)} dashed #c8b0d8; font-weight: 400; font-size: ${u(14.5)}; line-height: 1; } .post h4.groot { font-size: ${u(18)}; color: #7c4cac; } .post p { margin: 0; line-height: 1.08; } .post p.re { font-size: ${u(13.5)}; animation: fpop 0.3s; }
.post .onder { flex: none; display: flex; align-items: center; gap: ${u(6)}; min-height: ${u(52)}; box-sizing: border-box; margin: 0 ${u(3)} ${u(3)}; padding: ${u(3)} ${u(4)}; background: #3c6ca4; box-shadow: inset 0 0 0 ${u(1)} #234a7c, inset 0 ${u(2)} 0 #5c8cc4; }
.post .jij { flex: none; text-align: center; color: #fff; } .post .jij img { width: ${u(26)}; height: ${u(26)}; object-position: 50% 8%; border: ${u(1)} solid #fff; background: #a8d0f0; } .post .jij b { font-weight: 400; }
.post .ant { flex: 1; min-width: 0; display: grid; gap: ${u(1.8)}; } .post .onder button { border: 0; margin: 0; text-shadow: none; line-height: 1; } .post .ant button, .post .zeg { position: relative; min-height: ${u(14.6)}; padding: ${u(1)} ${u(5)}; text-align: left; color: #1c3c68; background: #f4faff; border-radius: ${u(3)}; box-shadow: 0 ${u(1)} 0 #234a7c; } .post .ant button::before, .post .zeg::before { content: ''; position: absolute; left: ${u(-4)}; top: 50%; margin-top: ${u(-3)}; border: ${u(3)} solid transparent; border-right: ${u(4.4)} solid #f4faff; border-left: 0; }
.post .ant button:active, .post .ant button.op { background: #ffe88c; } .post .ant button:disabled { opacity: 0.5; } .post .zeg { flex: 1; min-height: ${u(22)}; font-size: ${u(13)}; display: flex; align-items: center; } .post .zeg.weg { background: #d8ecff; }
.post .gooi { flex: none; align-self: stretch; width: ${u(43)}; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: ${u(2)}; color: #fff !important; background: #c83038; border-radius: ${u(3)}; box-shadow: inset 0 ${u(1.4)} 0 #f07870, 0 ${u(1)} 0 #641420; padding: 0; } .post .gooi svg { height: ${u(17)}; } .post .gooi span { font-size: ${u(9.6)}; } .post .gooi:active, .post .gooi.op { background: #e85048; }
.post .door { flex: none; min-width: ${u(52)}; height: ${u(26)}; padding: 0 ${u(7)}; color: #4a2408 !important; font-size: ${u(13)} !important; background: #f8c040; border-radius: ${u(3)}; box-shadow: inset 0 ${u(1.4)} 0 #fff0a0, 0 ${u(1.4)} 0 #8c5010; } .post .door:active { filter: brightness(0.92); } .post .leeg { flex: 1; }
.post .pen { flex: none; width: ${u(2)}; height: ${u(14)}; background: #fff; animation: l2next 0.5s steps(2) infinite; }
.post .vlucht { position: absolute; z-index: 3; left: 52%; bottom: ${u(16)}; width: ${u(30)}; animation: vlucht 0.62s ease-in forwards; } .post .vlucht svg { width: 100%; } @keyframes vlucht { 25% { transform: translate(${u(-6)}, ${u(-6)}) rotate(-8deg) scale(1.15); } to { transform: translate(${u(170)}, ${u(-190)}) rotate(24deg) scale(0.6); } }
.post .balk { position: absolute; left: 0; right: 0; bottom: 0; height: ${u(12)}; display: flex; align-items: center; gap: ${u(4)}; padding: 0 ${u(6)}; background: #241c38e8; color: #f0e8ff; border-top: ${u(0.8)} solid #8878b0; font-size: 0.86em; } .post .balk b svg { height: ${u(7)}; } .post .balk i { width: ${u(7)}; height: ${u(6)}; box-shadow: inset 0 ${u(1)} 0 #fff8; } .post .balk span { margin-left: auto; }
.post .eind { margin: auto; text-align: center; display: flex; flex-direction: column; align-items: center; gap: ${u(3)}; } .post .eind h4 { border: 0; margin: 0; padding: 0; } .post .eind small { color: #a86810; font-size: ${u(12)}; } .post .st { display: flex; gap: ${u(8)}; } .post .st img { width: ${u(30)}; height: ${u(30)}; object-fit: contain; animation: stmp2 0.25s ease-out backwards; } @keyframes stmp2 { from { transform: scale(2.2); opacity: 0; } } .post .ploeg { display: flex; gap: ${u(7)}; margin-top: ${u(4)}; } .post .ploeg img { width: ${u(38)}; height: ${u(38)}; object-position: 50% 34%; box-shadow: 0 0 0 ${u(1)} #fff8e0, 0 0 0 ${u(2)} #5c3c6c; }
`;
