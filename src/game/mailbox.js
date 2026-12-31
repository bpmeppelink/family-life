// Het mailscherm: links de lijst, rechts het bericht met een groot portret. Je kiest een antwoord, Frans typt het en je krijgt meteen reactie.
// Draait binnen het venster van de minigames (minigames.js), zodat sterren, records en pauzeren vanzelf meedoen. Teksten: mailpost.js.
import { MiniGames } from './minigames.js';
import { POST, WIE } from './mailpost.js';
import { portrait, hansFace } from './portraits.js';
import { sterren } from './ster.js';
import * as pastoor from './pastoor.js';
import weiland from '../images/start/avond.webp';

const files = import.meta.glob('../images/collega/*.webp', { eager: true, import: 'default' }), PIC = Object.fromEntries(Object.entries(files).map(([f, src]) => [f.split('/').pop().slice(0, -5), src])); // geschilderd door scripts/collegas.py
if (typeof Image !== 'undefined') for (const src of Object.values(PIC)) new Image().src = src;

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
  const teller = () => { const n = list.filter((q) => !q.klaar).length; return n ? `${n} ongelezen` : 'Alles gelezen'; };
  const teken = () => {
    const m = list[G.n];
    el.innerHTML = `<div class="sch" style="background-image:url(${weiland})"><div class="ven"><div class="bar">${BRIEF}<span>Postvak van Frans</span><em>${teller()}</em><u></u><u></u><u class="r"></u></div>
      <div class="twee"><div class="lijst">${list.map(rij).join('')}</div><div class="blad">
        <div class="boven"><div class="kiek"><img src="${foto(m)}"></div><div class="tekst"><div class="kop"><b>${m.van}</b><small>${m.adres}</small></div><h4>${m.sub}</h4><p>${m.t}</p></div></div>
        <div class="onder"><div class="jij"><img src="${hansFace(g.sheet === g.messy)}"><b>Jij</b></div><div class="ant">${m.mix.map((q, i) => `<button data-o="${i}" ${q.uit ? 'disabled' : ''}>${q.l}</button>`).join('')}</div><button class="gooi" data-o="weg">${BAK}<span>Weg&shy;gooien</span></button></div>
      </div></div></div><div class="balk"><b>${BRIEF}</b><i style="background:#f0b040"></i><i style="background:#58b8e8"></i><i style="background:#70c860"></i><span>${uur()}</span></div></div>`;
  };
  const $ = (q) => el.querySelector(q);
  const reactie = (m, tekst, st, stempel) => { // het gezicht verandert en er komt een bericht terug
    G.fase = 'klaar'; m.st = m.kerk || m.soort === 'nep' ? 'gewoon' : st; const k = $('.kiek'); k.querySelector('img').src = foto(m, m.st); k.classList.add('hop'); if (stempel) k.insertAdjacentHTML('beforeend', `<em class="${stempel === 'NEP!' ? 'goed' : ''}">${stempel}</em>`);
    const re = m.soort !== 'nep'; $('.tekst').innerHTML = `${re ? `<div class="kop"><b>${m.van}</b><small>antwoordt meteen</small></div><h4>Re: ${m.sub}</h4>` : `<h4 class="groot">${stempel === 'NEP!' ? 'Raak!' : 'Oei!'}</h4>`}<p class="re">${tekst}</p>`;
    const r = $('.lijst').children[G.n]; r.outerHTML = rij(m, G.n); $('.bar em').textContent = teller(); this.sfx(st === 'boos' || stempel === 'OEI!' ? 'bad' : 'pop');
    $('.onder').innerHTML = `${$('.onder').dataset.zeg || `<span class="leeg">${BAK}In de prullenbak</span>`}<button class="door" data-o="door">${G.n + 1 < list.length ? 'Volgende' : 'Klaar'}</button>`;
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
    clearInterval(typ); typ = setInterval(() => { // Frans typt
      if (this.game !== G) { clearInterval(typ); return; } n = G.snel ? q.l.length : n + 1; $('.zeg').textContent = q.l.slice(0, n); if (n % 2) this.sfx('type'); if (n < q.l.length) return;
      clearInterval(typ); G.fase = 'vlieg'; na(260, () => { $('.onder').dataset.zeg = zeg(q.l, 'weg'); $('.zeg').classList.add('weg'); $('.ven').insertAdjacentHTML('beforeend', `<div class="vlucht">${BRIEF}</div>`); this.sfx('dust'); na(620, () => { const f = $('.vlucht'); if (f) f.remove(); reactie(m, q.r, q.m || 'gewoon', m.soort === 'nep' ? 'OEI!' : ''); }); });
    }, 26);
  };
  const slot = () => {
    G.fase = 'eind'; for (const k of ['baas', 'henk', 'ans', 'nep']) bij[k] = ((bij[k] || 0) + 1) % POST[k].length;
    const f = G.pt / tel, st = f > 0.93 ? 3 : f > 0.68 ? 2 : f >= 0.4 ? 1 : 0; G.perfect = f >= 1; this.finish(st, '', st); this.fx = []; this.over = this.top = 4.5;
    $('.blad').innerHTML = `<div class="eind"><canvas class="st" width="170" height="100"></canvas><h4 class="groot">Je inbox is leeg!</h4><p>${this.perfect ? 'Perfect! ' : ''}${['Je oude baas belt straks. Neem maar niet op.', 'Dat kan beter, maar iedereen heeft antwoord.', 'Bijna iedereen is tevreden over jou.', 'Op kantoor missen ze je nu nog meer.'][st]}</p>${this.win.coins ? `<small>+${this.win.coins} munten</small>` : ''}<div class="ploeg">${['baas', 'henk', 'ans'].map((k) => { const m = list.find((q) => q.soort === k); return `<img src="${foto(m, m.st)}">`; }).join('')}</div></div>`;
    $('.lijst').innerHTML = list.map(rij).join(''); $('.bar em').textContent = teller();
  };
  el.addEventListener('click', (e) => { const b = e.target.closest('[data-o]'); if (b) kies(b.dataset.o); else if (G.fase === 'typ' || G.fase === 'eind') kies(''); });
  G.key = (c) => { // toetsenbord: 1 2 3 en pijltjes, W of Delete is weggooien
    const b = [...el.querySelectorAll('[data-o]')].filter((q) => !q.disabled), d = /^Digit([1-4])$/.exec(c); if (G.fase === 'typ' || G.fase === 'eind') { kies(''); return; }
    if (d && b[d[1] - 1]) kies(b[d[1] - 1].dataset.o); else if (c === 'Delete' || c === 'Backspace') kies('weg'); else if (/^(Space|Enter|KeyE)$/.test(c)) { if (b[G.sel]) kies(b[G.sel].dataset.o); } else if (/^(Arrow|Key[WASD])/.test(c) && b.length) { G.sel = (G.sel + (/Down|Right|KeyS|KeyD/.test(c) ? 1 : -1) + b.length) % b.length; b.forEach((q, i) => q.classList.toggle('op', i === G.sel)); }
  };
  G.draw = () => {}; G.slot = (_, t) => { const c = $('.st'), x = c && c.getContext('2d'); if (!x) return; x.clearRect(0, 0, 170, 100); sterren(x, t, this.stars, { cx: 85, cy: 78, maat: 'midden', tussen: 42, boog: 4, licht: true, perfect: this.perfect }); }; G.einde = () => { clearInterval(typ); klok.forEach(clearTimeout); el.remove(); win.classList.remove('mailwin'); };
  G.quit = () => { if (!list.some((m) => m.klaar)) return false; slot(); return true; }; // wat je laat liggen, telt als fout
  teken(); return G;
};
