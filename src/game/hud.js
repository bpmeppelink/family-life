// Schermknoppen, balken en tekstvensters in de stijl van klassieke 16-bit avonturenspellen:
// donkerblauwe vensters met een gouden sierrand en tekst die letter voor letter verschijnt. Alles eigen tekenwerk.
import { vul } from './held.js';
import { speaker, portrait } from './portraits.js';
import { callPhone, appBadge } from './telefoon.js';
import { clock } from './regina.js';
import { seasonNr } from './kalender.js';
import { floppy, seasonIcon } from './icons.js';
import '@fontsource/jersey-15/latin-400.css';
import { makeSprite } from './pix.js';
import { ITEMS, itemIcon } from './items.js';
import { zaadje } from './winkelart.js';
import { TOOL_DRAW, seedIcon, backpackIcon, shopPhone } from './icons.js';
import { CROP_KEYS } from './farm.js';
import { uiCss } from './ui.js';
import { Menus } from './menus.js';
import { MiniGames } from './minigames.js';
import { nameOf, wie, viaLine, split, stem } from './gesprek.js';
import { KLEIN } from './eten.js';
import { grotCss } from './grotten.js';
import { missieKnop, zetMissie, missieCss } from './missie.js';

// gouden sierrand als 9-delig plaatje (vier keer vergroot, zodat de pixels scherp blijven)
function goldFrame() {
  const n = 24, k = 4, c = document.createElement('canvas'); c.width = c.height = n * k;
  const x = c.getContext('2d'), R = (a, b, w, h, col) => { x.fillStyle = col; x.fillRect(a * k, b * k, w * k, h * k); };
  const ring = (d, col) => { R(d, d, n - 2 * d, 1, col); R(d, n - 1 - d, n - 2 * d, 1, col); R(d, d, 1, n - 2 * d, col); R(n - 1 - d, d, 1, n - 2 * d, col); };
  ring(1, '#1a1008'); ring(2, '#f8d868'); ring(3, '#c08828'); ring(4, '#5a3810'); ring(5, '#1a1008');
  for (const [a, b] of [[0, 0], [n - 8, 0], [0, n - 8], [n - 8, n - 8]]) { // hoekstukken: ruit op een vierkant plaatje
    R(a, b, 8, 8, '#1a1008'); R(a + 1, b + 1, 6, 6, '#c08828'); R(a + 1, b + 1, 6, 1, '#fff0a8'); R(a + 1, b + 1, 1, 6, '#f8d868'); R(a + 1, b + 6, 6, 1, '#7a4c14'); R(a + 6, b + 1, 1, 6, '#7a4c14');
    R(a + 3, b + 2, 2, 4, '#2a48b0'); R(a + 2, b + 3, 4, 2, '#2a48b0'); R(a + 3, b + 3, 1, 1, '#b8d0ff');
  }
  return c.toDataURL();
}
// hartje: vol, half of leeg
function heart(fill) {
  const c = document.createElement('canvas'); c.width = 9; c.height = 8; const x = c.getContext('2d');
  const rows = ['.##...##.', '####.####', '#########', '#########', '.#######.', '..#####..', '...###...', '....#....'];
  rows.forEach((l, y) => [...l].forEach((q, i) => {
    if (q !== '#') return;
    const edge = [[0, -1], [0, 1], [-1, 0], [1, 0]].some(([a, b]) => ((rows[y + b] || '')[i + a] || '.') !== '#');
    x.fillStyle = edge ? '#ffffff' : (fill === 2 || (fill === 1 && i < 5)) ? '#e83848' : '#38242c'; x.fillRect(i, y, 1, 1);
  }));
  return c.toDataURL();
}

const css = () => `
#l2ui.fl { --u: clamp(1.45px, 0.485vh, 3.2px); }
#l2ui { position: fixed; inset: 0; z-index: 12; pointer-events: none; font-family: 'Jersey 15', 'Courier New', monospace; font-weight: 400; color: #fff; -webkit-user-select: none; user-select: none; --out: 0 2px 0 #100c18, 2px 0 0 #100c18, -2px 0 0 #100c18, 0 -2px 0 #100c18, 2px 2px 0 #100c18; }
#l2ui button { font-family: inherit; font-weight: inherit; color: inherit; }
#l2ui .panel { background: rgba(16, 20, 72, 0.94); background-clip: padding-box; border: 12px solid transparent; border-image: url(${goldFrame()}) 32 / 12px stretch; text-shadow: 2px 2px 0 #04061c; }
/* links boven: rugzak en opdracht */
#l2top { position: absolute; left: 1.6vw; top: 1.5vh; display: flex; gap: calc(var(--u) * 4); align-items: flex-start; text-shadow: var(--out); font-size: calc(var(--u) * 11); line-height: 1.1; }
#l2top .lvl { display: none; align-items: center; gap: calc(var(--u) * 3); } #l2top .lvl.toon { display: flex; } /* alleen even te zien als er ervaring bij komt; verder in je rugzak */
#l2top .xp { width: calc(var(--u) * 26); height: calc(var(--u) * 4); background: #100c18; outline: calc(var(--u) * 0.8) solid #f8f0d8; border-radius: 2px; } #l2top .xp i { display: block; height: 100%; background: #48a8f0; border-top: 1px solid #b8e8ff; box-sizing: border-box; }
/* rechts boven: een klein bordje met dag, tijd, geluk en geld */
#l2clock { position: absolute; right: 1.6vw; top: 1.5vh; display: flex; flex-direction: column; align-items: flex-end; color: #5a2410; font-size: calc(var(--u) * 11); line-height: 1; }
#l2sky { width: calc(var(--u) * 11); height: calc(var(--u) * 9.3); image-rendering: pixelated; vertical-align: -8%; margin-right: calc(var(--u) * 2); }
#l2clock .szn { height: calc(var(--u) * 9); margin-right: calc(var(--u) * 2); vertical-align: -10%; }
#l2clock .box { display: grid; grid-template-columns: auto auto; gap: calc(var(--u) * 1) calc(var(--u) * 7); align-items: center; border-width: calc(var(--u) * 4); border-image-width: calc(var(--u) * 4); box-shadow: none; padding: 0 calc(var(--u) * 1); white-space: nowrap; }
#l2clock .t { text-align: right; } #l2hearts { display: flex; gap: calc(var(--u) * 0.5); } #l2hearts img { width: calc(var(--u) * 7.5); }
#l2money { display: flex; align-items: center; justify-content: flex-end; gap: calc(var(--u) * 2.5); } #l2money img { width: calc(var(--u) * 8); }
/* rechts onder: energie */
#l2tube { position: absolute; right: 1.6vw; bottom: 3vh; width: calc(var(--u) * 14); height: calc(var(--u) * 54); box-sizing: border-box; display: flex; flex-direction: column; align-items: center; border-width: calc(var(--u) * 4) !important; border-image-width: calc(var(--u) * 4) !important; }
#l2tube b { font-weight: 400; font-size: calc(var(--u) * 10); line-height: 0.9; } #l2tube span { flex: 1; width: 100%; background: #6a3018; display: flex; flex-direction: column; justify-content: flex-end; overflow: hidden; }
#l2en { background: linear-gradient(90deg, #1c8c2c 0 22%, #58e048 22% 60%, #2cb038 60%); border-top: 2px solid #d8ffc0; transition: height 0.4s; }
#l2en.low { background: linear-gradient(90deg, #a83018 0 22%, #ff7040 22% 60%, #d84828 60%); }
#l2room { position: absolute; left: 50%; top: calc(1.5vh + var(--u) * 32); transform: translateX(-50%); padding: 0 1.4vh; font-size: clamp(16px, 5.4vh, 26px); opacity: 0; transition: opacity 0.4s; white-space: nowrap; }
#l2room.show { opacity: 1; }
#l2msg { position: absolute; left: 50%; bottom: 1.5vh; transform: translateX(-50%); width: min(56vw, 620px); min-height: 19vh; box-sizing: border-box; padding: 0.6vh 2.4vh 1.2vh; font-size: clamp(18px, 6.6vh, 32px); line-height: 1.15; text-align: left; visibility: hidden; white-space: pre-line; z-index: 3; }
#l2msg.show { visibility: visible; pointer-events: auto; }
#l2msg .rest { opacity: 0; }
#l2msg.done::after { content: ''; position: absolute; right: 8px; bottom: 2px; border: 7px solid transparent; border-top: 9px solid #f8d868; border-bottom: 0; animation: l2next 0.7s steps(2) infinite; }
#l2msg.tip { pointer-events: none; width: auto; max-width: 60vw; min-height: 0; bottom: 4vh; padding: 0 1.4vh; font-size: clamp(16px, 5.2vh, 25px); white-space: pre-line; text-align: center; }
#l2msg.tip::after { display: none; }
@keyframes l2next { 50% { transform: translateY(4px); } }
#l2fade { position: absolute; inset: 0; background: #000; display: flex; align-items: center; justify-content: center; color: #ffe8b0; font-size: calc(var(--u) * 14); opacity: 0; transition: opacity 0.4s; }
#l2fade.pic { background: #58a040 50% 55% / cover; image-rendering: pixelated; align-items: flex-end; } #l2fade.pic span { margin-bottom: 7vh; padding: calc(var(--u) * 3) calc(var(--u) * 10); background: #1c1420e0; border-radius: calc(var(--u) * 5); }
/* gereedschap: een knop met wat je vasthoudt; tik erop en de hele balk klapt even uit */
#l2hot { flex: none; box-sizing: border-box; height: calc(var(--u) * 27); display: flex; align-items: center; pointer-events: auto; text-shadow: none; border-width: calc(var(--u) * 3) !important; border-image-width: calc(var(--u) * 3) !important; box-shadow: none !important; margin-left: calc(var(--u) * -2); }
#l2hot .sl { width: calc(var(--u) * 21); height: calc(var(--u) * 21); } #l2hot .sl img { width: calc(var(--u) * 16); height: calc(var(--u) * 16); } #l2hot .sl i { font-size: calc(var(--u) * 9); }
#l2hot .sl::after { content: ''; position: absolute; inset: calc(var(--u) * -4) 0 calc(var(--u) * -8); }
#l2hot:not(.open) .sl:not(.on) { display: none; } #l2hot:not(.open) .sl { border-color: transparent; border-image: none; background: none; } #l2hot.open ~ .nt { display: none; }
#l2hot:not(.open)::after { content: ''; margin: 0 calc(var(--u) * 1.5) 0 calc(var(--u) * 0.5); border: calc(var(--u) * 3.5) solid transparent; border-left: calc(var(--u) * 4) solid #8a4418; border-right: 0; } /* pijltje: hier klapt iets uit */
#l2ui:has(#l2dr.show) #l2hot, #l2ui:has(#l2dr.show) .nt { display: none; } /* tijdens een gebeurtenis telt alleen die ene opdracht */
#l2act { position: absolute; right: calc(1.6vw + var(--u) * 22); bottom: 4vh; display: flex; flex-direction: column; align-items: center; gap: 4px; pointer-events: auto; }
#l2act .btn { width: clamp(62px, 20vh, 92px); height: clamp(62px, 20vh, 92px); border-radius: 50%; background: radial-gradient(circle at 35% 30%, #ff9080, #d83038 58%, #901820); border: 3px solid #100c18; outline: 3px solid #f8d868; outline-offset: -5px; box-shadow: 0 4px 0 #100c18; font-size: clamp(34px, 12vh, 58px); text-shadow: 0 3px 0 #58101c; display: flex; align-items: center; justify-content: center; padding: 0; }
#l2act .btn:active { transform: translateY(3px); box-shadow: 0 1px 0 #100c18; }
#l2act.off .btn { filter: grayscale(0.85) brightness(0.9); opacity: 0.4; }
#l2act .lbl { padding: 0 6px; line-height: 1.1; font-size: clamp(15px, 4.7vh, 22px); white-space: nowrap; }
#l2act.off .lbl { opacity: 0; }
#l2tasksBtn { flex: none; pointer-events: auto; width: calc(var(--u) * 27); height: calc(var(--u) * 27); padding: 0; } #l2tasksBtn img { width: calc(var(--u) * 19); height: calc(var(--u) * 19); }
#l2tel { flex: none; pointer-events: auto; width: calc(var(--u) * 21); height: calc(var(--u) * 27); padding: 0; margin-left: calc(var(--u) * -2); } #l2tel img { width: calc(var(--u) * 12); height: calc(var(--u) * 19); }
#l2tel.roept { animation: l2tel 1.5s ease-in-out infinite; } @keyframes l2tel { 0%, 40%, 100% { transform: none; filter: none; } 8%, 24% { transform: rotate(-7deg) scale(1.1); filter: brightness(1.15); } 16%, 32% { transform: rotate(7deg) scale(1.1); filter: brightness(1.15); } }
#l2pat { width: calc(var(--u) * 152) !important; display: flex; align-items: center; gap: calc(var(--u) * 5); }
/* appje van Ingrid: schuift links in beeld, het midden blijft vrij */
#l2saved { position: absolute; right: 1.6vw; top: calc(1.5vh + var(--u) * 36); display: flex; align-items: center; gap: calc(var(--u) * 3); font-size: calc(var(--u) * 11); color: #fff8dc; opacity: 0; transition: opacity 0.3s; } #l2saved.show { opacity: 1; } #l2saved img { height: calc(var(--u) * 13); image-rendering: pixelated; }
#l2pop, #l2pat { position: absolute; left: 1.6vw; top: calc(1.5vh + var(--u) * 34); width: calc(var(--u) * 122); box-sizing: border-box; padding: calc(var(--u) * 3) calc(var(--u) * 5) calc(var(--u) * 4); color: #5a2410; font-size: calc(var(--u) * 12); line-height: 1.05; transform: translateX(-130%); visibility: hidden; transition: transform 0.35s cubic-bezier(0.2, 1.3, 0.5, 1), visibility 0.35s; }
#l2pop { width: calc(var(--u) * 142) !important; display: flex; flex-direction: column; } #l2pop b { order: -1; display: flex; align-items: center; gap: calc(var(--u) * 5); margin-bottom: calc(var(--u) * 2); } #l2pop b span { flex: 1; }
#l2pop.show, #l2pat.show { transform: none; visibility: visible; pointer-events: auto; } #l2pop p { margin: 0 0 calc(var(--u) * 2); } #l2pop div { display: flex; gap: calc(var(--u) * 4); margin-top: calc(var(--u) * 4); } #l2pop .wbtn { flex: 1; flex-direction: column; font-size: calc(var(--u) * 11); padding: calc(var(--u) * 1.5) 0; line-height: 1; white-space: nowrap; } #l2pop .wbtn i { display: block; font-style: normal; font-size: calc(var(--u) * 9); color: #b01830; }
#l2hearts.ouch { animation: ouch 0.12s linear 6; } @keyframes ouch { 25% { transform: translateX(-3px); } 75% { transform: translateX(3px); } }
`;

export const TOOLS = [
  { id: 'hand', name: 'Hand' },
  { id: 'hoe', name: 'Schoffel' },
  { id: 'can', name: 'Gieter' },
  { id: 'seeds', name: 'Zaadjes' },
  { id: 'vacuum', name: 'Stofzuiger' },
];

const toolImg = (k) => (k === 'seeds' ? seedIcon(CROP_KEYS[0]) : makeSprite(16, 16, TOOL_DRAW[k]));

export class Hud {
  constructor(game) {
    this.g = game; this._queue = [];
    const st = document.createElement('style'); st.textContent = css() + uiCss() + missieCss() + grotCss; document.head.appendChild(st);
    const ui = this.el = document.createElement('div');
    ui.id = 'l2ui'; ui.className = 'fl';
    ui.innerHTML = `
      <div id="l2top"><button id="l2tasksBtn" class="wbtn" aria-label="Menu"></button><button id="l2tel" class="wbtn" aria-label="Winkelen op je telefoon"></button><div id="l2hot" class="wood"></div><div class="nt">
        ${missieKnop('l2afp', 'dreig')}${missieKnop('l2quest', 'verhaal')}${missieKnop('l2reg', 'sabine')}${missieKnop('l2patl', 'patricia')}
        <div class="lvl"><span class="lv"></span><span class="xp"><i></i></span></div>
      </div></div>
      <div id="l2clock"><div class="box wood"><div class="d"><img class="szn" alt=""><span></span></div><div class="t"><canvas id="l2sky" width="13" height="11"></canvas><span></span></div><div id="l2hearts">${'<img alt="">'.repeat(5)}</div><div id="l2money"><img class="coin" alt=""><span class="coins"></span></div></div></div>
      <div id="l2tube" class="wood"><b>E</b><span><i id="l2en"></i></span></div>
      <div id="l2room" class="wood"></div><div id="l2saved"><img src="${floppy()}" alt="">Opgeslagen</div>
      <div id="l2pop"><p></p><b>${appBadge('Ingrid')}<span>Ingrid ♥</span><small>nu</small></b><div><button class="wbtn go">Doe ik!</button><button class="wbtn">Straks<i>-0,5 ♥</i></button><button class="wbtn">Nee<i>-1 ♥</i></button></div></div>
      <div id="l2pat">${appBadge('Patricia')}<div class="tx"><b>Patricia<small>nu</small></b><p></p></div></div>
      <div id="l2call" class="fl"></div><div id="l2msg" class="panel"></div>
      <div id="l2act" class="off"><button class="btn">A</button><div class="lbl wood"></div></div>
      <div id="l2fade"></div>`;
    this.$ = (s) => ui.querySelector(s);
    const coin = document.createElement('canvas'); coin.width = coin.height = 8;
    const c = coin.getContext('2d'); c.fillStyle = '#8a5a10'; c.fillRect(1, 0, 6, 8); c.fillRect(0, 1, 8, 6); c.fillStyle = '#f8c830'; c.fillRect(1, 1, 6, 6); c.fillStyle = '#fff0a0'; c.fillRect(2, 2, 2, 2); c.fillStyle = '#c89010'; c.fillRect(4, 3, 1, 3);
    this.$('#l2money .coin').src = this.coinUrl = coin.toDataURL(); this.$('#l2tasksBtn').innerHTML = `<img src="${backpackIcon().toDataURL()}">`; this.$('#l2tel').innerHTML = `<img src="${shopPhone().toDataURL()}">`;
    this.hearts = [0, 1, 2].map(heart);
    this.icons = {};
    for (const t of TOOLS) this.icons[t.id] = toolImg(t.id).toDataURL();
    this.produce = {};
    for (const k of Object.keys(ITEMS)) this.produce[k] = KLEIN[k] || itemIcon(k).toDataURL();
    this.seedImg = Object.fromEntries(CROP_KEYS.map((k) => [k, zaadje(k)]));
    this.menus = new Menus(this); this.mini = new MiniGames(this);
    const hot = this.$('#l2hot');
    TOOLS.forEach((t) => {
      const b = document.createElement('button'); b.className = 'sl'; b.dataset.tool = t.id;
      b.innerHTML = `<img alt="${t.name}" src="${this.icons[t.id]}"><i class="n"></i>`;
      b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); this.tik(t.id); });
      hot.appendChild(b);
    });
    this.$('#l2msg').addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); this.g.klik('weg'); if (this.g.phase === 'awake') this.g._wakeTap(); else this.hideMsg(); }); // tik = wegklikken
    const act = this.$('#l2act .btn');
    act.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); this.g.action(); });
    this.$('#l2tasksBtn').addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); this.menus.book('bag'); });
    this.$('#l2tel').addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); const g = this.g; if (g.phase !== 'play' || g.busy > 0) return; if (g.under) { g.sound.sfx('bad'); this.msg('Hier onder de grond heb je geen bereik.', 2.5); return; } this.menus.shop(); });
    for (const id of ['#l2hot', '#l2act', '#l2top']) this.$(id).addEventListener('pointerdown', (e) => e.stopPropagation());
    window.addEventListener('keydown', (e) => {
      if (this.menus.praat.v) { this.menus.praat.key(e); return; }
      if (this.mini.game && this.mini.game.key) { this.mini.game.key(e.code); if (!e.repeat) e.preventDefault(); return; }
      if (e.code === 'Space' || e.code === 'KeyE' || e.code === 'Enter') { e.preventDefault(); if (this.mini.game && this.mini.game.tap) { this.mini.game.tap(...this.mini.ptr); return; } if (this._dlgOpen) return; this.g.action(); }
      const n = parseInt(e.key, 10); if (n >= 1 && n <= TOOLS.length) { this.klap(1.5); this.g.selectTool(TOOLS[n - 1].id, true); }
    });
    const [yes, later, no] = this.$('#l2pop').querySelectorAll('button'), on = (b, fn) => b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); fn(); });
    on(this.$('#l2pop'), () => {}); on(yes, () => { this.g.sound.sfx('pop'); this.g.regina.accept(); const t = this.g.regina.cur; if (t) this.msg(t.tip, 2); }); on(later, () => this.g.regina.dismiss()); on(no, () => this.g.regina.refuse());
    on(this.$('#l2reg'), () => { const t = this.g.regina.cur; if (t) this.g.klik('tik'); if (t) this.menus.ask(`Ingrid vroeg je of je ${t.q}. ${t.tip}${this.g.state.regina.late ? ' Je bent al te laat, dus schiet op!' : this.g.state.regina.by ? ` Het moet voor ${clock(this.g.state.regina.by)} uur klaar zijn.` : ''}`, [{ label: 'Ik ga al!' }, { label: 'Toch niet (-1 ♥)', fn: () => this.g.regina.drop() }], portrait('Ingrid')); });
    const P = () => this.g.pat; on(this.$('#l2pat'), () => { this.g.klik('tik', 1); P().read(); });
    on(this.$('#l2patl'), () => { const t = P().cur; if (t) this.g.klik('tik'); if (t) this.menus.ask(`Patricia: ${t.q}`, [{ label: 'Ik ga al!' }, { label: 'Toch maar niet', fn: () => P().drop() }], portrait('Patricia')); });
    this.$('#l2quest').addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); this.menus.book('quests', 'verhaal'); });
    this.g.secret.mount(ui); this.g.drama.mount(ui); this.setPlaying(false);
  }
  ouch() { const el = this.$('#l2hearts'); el.classList.remove('ouch'); void el.offsetWidth; el.classList.add('ouch'); }
  msgOpen() { return this.$('#l2msg').classList.contains('show'); }
  // appje van Ingrid (offer) en de regel onder je opdracht (cur)
  regina(offer, cur) {
    const el = this.$('#l2pop'), r = this.g.state.regina;
    if (offer) { const t = `Ingrid vroeg je of je ${offer.q}. Graag voor ${clock(this.g.regina.by(offer))} uur.`; if (el.firstChild.textContent !== t) { el.firstChild.textContent = t; } }
    el.classList.toggle('show', !!offer);
    const n = cur ? this.g.regina.need(cur) : 1;
    const extra = cur ? [n > 1 ? `${Math.min(n, r.have)}/${n}` : '', r.late ? 'te laat!' : r.by ? `voor ${clock(r.by)}` : ''].filter(Boolean).join(', ') : '';
    const b = this.$('#l2reg'); zetMissie(b, cur && this.g.phase === 'play' ? cur.short : '', extra, 'Ingrid');
    b.classList.toggle('late', !!(cur && r.late)); b.classList.toggle('soon', !!(cur && r.by && !r.late && r.by - this.g.state.time <= 30));
  }
  patricia(offer, cur) {
    const el = this.$('#l2pat'), r = this.g.state.pat; if (offer) { const p = el.querySelector('p'), t = offer.q; if (p.textContent !== t) p.textContent = t; } el.classList.toggle('show', !!offer);
    const n = cur ? cur.n || 1 : 1; zetMissie(this.$('#l2patl'), cur && this.g.phase === 'play' ? cur.doe : '', n > 1 ? `${Math.min(n, r.have)}/${n}` : '', 'Patricia');
  }
  // gereedschap: dichtgeklapt klapt een tik de balk uit; open kiest een tik, en daarna klapt hij vanzelf weer dicht
  tik(id) { const open = this.$('#l2hot').classList.contains('open'); this.klap(open && id !== 'seeds' ? 0.6 : 4); if (open) this.g.selectTool(id, true); else this.g.klik('tik'); }
  klap(sec) { const el = this.$('#l2hot'); el.classList.add('open'); clearTimeout(this._hotT); this._hotT = setTimeout(() => el.classList.remove('open'), sec * 1000); }
  // raakt dit vak (in wereldpixels op het scherm) iets van de knoppen of balken? Dan moet een tekstwolkje opzij
  bezet(x, y, w, h) {
    const k = this.g.S / Math.min(window.devicePixelRatio || 1, 3); x *= k; y *= k; w *= k; h *= k;
    return ['#l2dr', '#l2doel', '#l2top', '#l2clock'].some((q) => { const el = this.$(q), r = el && el.getBoundingClientRect(); return r && r.width && x < r.right && x + w > r.left && y < r.bottom && y + h > r.top; });
  }
  saved() { const el = this.$('#l2saved'); el.classList.add('show'); clearTimeout(this._svT); this._svT = setTimeout(() => el.classList.remove('show'), 1800); }
  mount() { document.body.append(this.el, this.menus.el, this.mini.el); }
  setPlaying(on) {
    for (const s of ['#l2top', '#l2clock', '#l2tube', '#l2hot', '#l2act']) this.$(s).style.visibility = on ? 'visible' : 'hidden';
  }
  // weerplaatje naast de tijd
  _sky(kind) {
    const c = this.$('#l2sky').getContext('2d'), R = (x, y, w, h, q) => { c.fillStyle = q; c.fillRect(x, y, w, h); }; c.clearRect(0, 0, 13, 11);
    const cloud = (y, a, b) => { R(2, y + 3, 9, 3, a); R(4, y, 4, 3, a); R(1, y + 4, 11, 2, a); R(8, y + 2, 2, 1, a); R(1, y + 5, 11, 1, b); R(4, y, 2, 1, '#ffffff'); };
    if (kind === 'zon') { R(4, 3, 5, 5, '#f8a820'); R(5, 4, 3, 3, '#ffe058'); for (const [x, y] of [[6, 0], [6, 10], [1, 5], [11, 5], [2, 1], [10, 1], [2, 9], [10, 9]]) R(x, y, 1, 1, '#e88818'); }
    else if (kind === 'maan') { const q = '#4a5aa8'; R(3, 1, 7, 9, q); R(2, 2, 9, 7, q); R(4, 0, 5, 11, q); R(4, 2, 4, 7, '#fff0b0'); R(3, 3, 5, 5, '#fff0b0'); R(6, 3, 3, 4, q); R(7, 7, 2, 1, '#fff0b0'); R(9, 3, 1, 1, '#ffffff'); }
    else if (kind === 'wind') for (const [x, y, w] of [[1, 2, 8], [3, 5, 9], [1, 8, 7]]) { R(x, y, w, 1, '#4888b8'); R(x + w - 1, y - 1, 1, 1, '#4888b8'); }
    else if (kind === 'mist') for (const [x, y, w] of [[2, 1, 8], [1, 4, 11], [3, 7, 9], [1, 10, 7]]) R(x, y, w, 1, '#8c98a8');
    else { cloud(kind === 'wolk' ? 3 : 0, kind === 'wolk' ? '#c0ccd8' : '#8898b0', '#60708c'); if (kind === 'sneeuw') for (const [x, y] of [[2, 7], [6, 7], [10, 7], [4, 9], [8, 9]]) { R(x, y, 2, 2, '#4898e0'); R(x, y, 1, 1, '#ffffff'); } if (kind === 'regen') for (const x of [2, 5, 8, 11]) R(x, 7 + (x % 2), 1, 3, '#3080d8'); if (kind === 'onweer') { R(6, 6, 2, 2, '#f8b010'); R(5, 8, 3, 1, '#f8b010'); R(5, 9, 1, 2, '#f8b010'); R(2, 7, 1, 3, '#3080d8'); R(10, 7, 1, 3, '#3080d8'); } }
  }
  update() {
    const g = this.g, s = g.state, sky = g.weather.icon(); if (sky !== this._skyK) { this._skyK = sky; this._sky(sky); }
    const h = Math.floor(s.time / 60) % 24, m = Math.floor(s.time % 60 / 10) * 10;
    const txt = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`, day = `Dag ${s.day}`, nr = seasonNr(); if (nr !== this._nr) { this._nr = nr; this.$('#l2clock .szn').src = seasonIcon(nr).toDataURL(); }
    if (day + txt !== this._t) { this._t = day + txt; this.$('#l2clock .d span').textContent = day; this.$('#l2clock .t span').textContent = txt; }
    this.$('#l2money .coins').textContent = s.coins; this.$('#l2tel').classList.toggle('roept', !g.under && (!s.tel || !!(g.prog.quest && g.prog.quest.ev === 'decor')));
    this.$('#l2top .lv').textContent = `Niveau ${s.level}`; this.$('#l2top .xp i').style.width = `${Math.round(g.prog.xpPart() * 100)}%`;
    const xp = s.level * 1e5 + s.xp; if (s !== this._xs) { this._xs = s; this._xp = xp; } if (xp !== this._xp) { this._xp = xp; const el = this.$('#l2top .lvl'); el.classList.add('toon'); clearTimeout(this._xpT); this._xpT = setTimeout(() => el.classList.remove('toon'), 3500); }
    const br = g.phase === 'play' && g.drama.s.brief; zetMissie(this.$('#l2afp'), br && !br.klaar ? `Betaal ${br.n} munten voor middernacht` : '', '', 'Afperser');
    const q = g.phase === 'play' && g.prog.quest; const [af, van] = g.prog.stand(); zetMissie(this.$('#l2quest'), q ? q.doe : '', q && van > 1 ? `${af}/${van}` : '', q ? q.title : '');
    // berichten in de wachtrij komen pas als het venster vrij is
    if (this._queue.length && !this._dlgOpen && g.busy <= 0 && !g._sleeping && !g._switching && !this.$('#l2msg').classList.contains('show')) this.msg(this._queue.shift(), 6);
    const en = this.$('#l2en'); en.style.height = `${Math.max(0, s.energy)}%`; en.classList.toggle('low', s.energy < 25);
    const hp = Math.ceil(s.happy / 10);        // geluk in halve hartjes
    if (hp !== this._hp) { this._hp = hp; [...this.$('#l2hearts').children].forEach((im, i) => { im.src = this.hearts[Math.max(0, Math.min(2, hp - i * 2))]; }); }
    for (const b of this.$('#l2hot').children) {
      const id = b.dataset.tool;
      b.classList.toggle('on', g.tool === id);
      const n = b.querySelector('.n');
      if (id === 'seeds') { n.textContent = `${s.seeds[g.seedKind] || 0}`; const img = b.querySelector('img'); const src = this.seedImg[g.seedKind]; if (img.dataset.k !== g.seedKind) { img.src = src; img.dataset.k = g.seedKind; } }
      else if (id === 'can') n.textContent = `${s.water}`;
      else n.textContent = '';
    }
    const a = g.currentAction();
    const act = this.$('#l2act');
    act.classList.toggle('off', !a);
    const lbl = a ? a.label : '';
    if (lbl !== this._lbl) { act.querySelector('.lbl').textContent = lbl; this._lbl = lbl; }
  }
  // bericht dat niet verloren mag gaan: wacht tot het vorige venster weg is
  say(text) { this._queue.push(...split(text)); }
  // Korte aanwijzingen verschijnen klein onderin; de rest als groot tekstvenster onderin, letter voor letter.
  msg(text, sec = 0) {
    const el = this.$('#l2msg'), tip = sec > 0 && sec <= 2;
    this.hideMsg();
    el.className = `panel show${tip ? ' tip' : ''}`;
    if (tip) { el.textContent = text; this._msgT = setTimeout(() => this.hideMsg(), sec * 1000); return; }
    const face = speaker(text), bel = /^(\w+) belt:/.exec(text), name = face && !bel && nameOf(face); let a, b, hz = 0; if (face && bel) { const c = this.$('#l2call'); c.innerHTML = callPhone(bel[1], this.menus.clock()); c.classList.add('show'); }
    this.wie = face ? nameOf(face) : null;
    if (name) { // iemand aan het woord: hetzelfde houten venster als bij een gesprek
      const m = /^[A-Z][A-Za-z ]{1,30}?(?: (appt|belt))?: */.exec(text), via = m && m[1]; text = m ? text.slice(m[0].length) : text; hz = stem(name); el.className = 'pr wood show';
      el.innerHTML = `<div class="tx">${viaLine(via)}<span></span><span class="rest"></span></div>${wie(face === portrait('Frans') ? this.menus.portrait() : face, name)}`; [a, b] = el.querySelectorAll('.tx > span:not(.via)');
    } else { a = document.createElement('span'); b = document.createElement('span'); b.className = 'rest'; el.replaceChildren(a, b); }
    text = vul(text); let n = 0; this._skip = false; this._step = () => { this._skip = true; step(); };
    const step = () => {
      n = Math.min(text.length, this._skip ? text.length : n + 1); a.textContent = text.slice(0, n); b.textContent = text.slice(n);
      if (this.g.sound && hz && n % 3 === 1 && /[a-z0-9]/i.test(text[n - 1])) this.g.sound.stem(hz); else if (!hz && n % 3 === 1 && text[n - 1] !== ' ' && this.g.sound) this.g.sound.sfx('type');
      if (n < text.length) return;
      clearInterval(this._typeT); this._step = null; el.classList.add('done');
      if (sec) this._msgT = setTimeout(() => this.hideMsg(), sec * 1000);
    };
    step(); this._typeT = setInterval(step, 26);
  }
  // true als er nog letters kwamen; die staan er dan in een keer
  finishTyping() { if (!this._step) return false; this._step(); return true; }
  hideMsg() { this._step = null; clearTimeout(this._msgT); clearInterval(this._typeT); this.$('#l2msg').className = 'panel'; this.wie = null; this.$('#l2call').classList.remove('show'); }
  room(name) {
    const el = this.$('#l2room');
    if (!name) { el.classList.remove('show'); return; }
    el.textContent = name; el.classList.add('show');
    clearTimeout(this._roomT); this._roomT = setTimeout(() => el.classList.remove('show'), 2200);
  }
  fade(on, text = '', img = '') { // met plaatje: beeldvullend, met de tekst onderin
    const el = this.$('#l2fade'); if (on) { el.innerHTML = '<span></span>'; el.firstChild.textContent = text; el.classList.toggle('pic', !!img); el.style.backgroundImage = img ? `url(${img})` : ''; } el.style.opacity = on ? '1' : '0';
  }
}
