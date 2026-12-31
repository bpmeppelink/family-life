// Praten met dorpsgenoten: een houten venster onderin met links de tekst, letter voor letter en met een eigen stemgeluidje,
// en rechts het portret met een naambordje. Staan er keuzes, dan verschijnen die onder de tekst zodra iemand is uitgepraat:
// een blauw vak (zijn overhemd) met het gezicht van Frans en zijn antwoorden als tekstballonnetjes, zodat je ziet dat jij aan de beurt bent.
// Elke tekst met het gezicht van iemand uit het Dorpsboek komt vanzelf in dit venster (zie ask() in menus.js en msg() in hud.js).
import { makeSprite, canvas } from './pix.js';
import { portrait, speaker, hansFace } from './portraits.js';
import { FOLK } from './dorpsboek.js';
import { vul } from './held.js';

const TEMPO = 24; // milliseconden per letter
// toonhoogte van de stem, per naam in het Dorpsboek (Hz)
const STEM = { Frans: 210, Ingrid: 390, Patricia: 340, Anita: 420, Manny: 150, 'Boer Henk': 125, 'Vader Wijwater': 165, 'Meneer Wong': 235, 'Agent Wiersma': 140, Bertus: 520, Sem: 560, 'Bakker Joost': 190, 'Juf Marloes': 440, 'Henny en Kakel': 760, Toon: 480, Knor: 300, Sjaan: 610, Kees: 500, Fenna: 580, Trui: 430, Noor: 520 };
export const stem = (name) => STEM[name] || (/Dommelstra/.test(name) ? 135 : /Mensah/.test(name) ? 175 : /Robin/.test(name) ? 270 : 260);

// bij welk plaatje hoort welke naam? null = geen persoon (eten, een brief, een kaart)
const LOS = { includes: (src) => src === portrait('Frans') || src === hansFace(false) || src === hansFace(true) }; // de speler zelf, in wat hij nu draagt
export function nameOf(src) { if (!src) return null; if (LOS.includes(src)) return 'Frans'; const f = FOLK.find((q) => portrait(q.id) === src); return f ? f.name : null; }

const VOOR = /^[A-Z][A-Za-z ]{1,30}?(?: (appt|belt))?: */; // "Patricia: ", "Ingrid appt: "
const VERTEL = /^(Je krijgt|Je wordt|Je hebt|Je haalt|En hij|[A-Z][a-z]+ (verslikt|knikt|mompelt))/;
// een tekst met meer sprekers wordt een rijtje: elke spreker met zijn eigen gezicht. img = wie er praat als er geen naam voor staat
export function pages(text, img = null) {
  const out = []; let main = img;
  for (const line of String(text).replace(/<br>/g, '\n').split('\n')) {
    const face = speaker(line), m = face && VOOR.exec(line), last = out[out.length - 1];
    if (face) { out.push({ img: face, via: (m && m[1]) || '', text: m ? line.slice(m[0].length) : line }); if (!LOS.includes(face)) main ||= face; } else if (last && !(LOS.includes(last.img) && main && last.img !== main && !VERTEL.test(line))) last.text += `\n${line}`; else out.push({ img: main, via: '', text: line });
  }
  return out;
}
// hetzelfde voor berichten in de wachtrij: knip "Patricia: ...\nFrans: ..." in losse berichten, de rest blijft zoals het was
export function split(text) {
  const out = []; let main = '';
  for (const line of String(text).split('\n')) {
    const face = speaker(line), hans = out.length && /^Frans:/.test(out[out.length - 1]);
    if (!out.length) { out.push(line); if (face && !/^Frans:/.test(line)) main = (VOOR.exec(line) || [''])[0].replace(/ (appt|belt)/, ''); } else if (face) out.push(line); else if (hans && main && !VERTEL.test(line)) out.push(`${main}${line}`); else out[out.length - 1] += `\n${line}`;
  }
  return out;
}

// ---------- tekenwerk ----------
const url = (c, k = 4) => { const b = canvas(c.width * k, c.height * k), x = b.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(c, 0, 0, b.width, b.height); return b.toDataURL(); };
// naambordje: een strook perkament met omgekrulde randen (24 breed, in drie stukken op te rekken)
const bordje = () => url(makeSprite(24, 14, (p) => {
  p.rect(0, 3, 5, 11, '#7c4418'); p.rect(19, 3, 5, 11, '#7c4418'); p.rect(1, 4, 4, 9, '#e0b070'); p.rect(19, 4, 4, 9, '#c89050'); p.rect(3, 4, 2, 9, '#a86c30'); p.rect(19, 4, 1, 9, '#a86c30');
  p.rect(4, 0, 16, 13, '#7c4418'); p.rect(5, 1, 14, 11, '#ffe8b4'); p.rect(5, 1, 14, 1, '#fff8dc'); p.rect(5, 10, 14, 2, '#f0c884');
}, { outline: false }));
// planken achter het portret (een tegel van 32 x 32)
const planken = () => url(makeSprite(32, 32, (p) => {
  p.rect(0, 0, 32, 32, '#d88c44'); for (const [x, l, d] of [[0, '#eca45c', '#a85c24'], [16, '#e49850', '#a05420']]) { p.rect(x, 0, 1, 32, l); p.rect(x + 15, 0, 1, 32, d); p.rect(x + 14, 0, 1, 32, '#c4783a'); }
  for (const [x, y, h] of [[4, 2, 9], [9, 14, 12], [5, 22, 7], [20, 6, 10], [26, 18, 9], [22, 25, 5], [12, 3, 5]]) p.rect(x, y, 1, h, '#c07434'); p.rect(6, 12, 3, 2, '#a85c24'); p.rect(7, 12, 1, 1, '#7c3c14'); p.rect(24, 13, 3, 2, '#a85c24');
}, { outline: false }));

export const gesprekCss = () => `
#fmenu.praat { background: none; align-items: flex-end; padding-bottom: 1.4vh; box-sizing: border-box; }
#fmenu.praat.show { animation: pop 0.14s ease-out; } @keyframes pop { from { transform: translateY(18%); opacity: 0; } }
body.inpraat #l2ui > :not(#l2fade) { opacity: 0; transition: opacity 0.12s; }
.pr { display: flex; box-sizing: border-box; width: min(97vw, calc(var(--u) * 390)); color: #5a2410; font-size: calc(var(--u) * 12.5); line-height: 1.12; }
.pr .tx { flex: 1; min-width: 0; padding: calc(var(--u) * 3) calc(var(--u) * 8) calc(var(--u) * 5); position: relative; white-space: pre-line; display: flex; flex-direction: column; justify-content: space-between; }
.pr .tx p { margin: 0 !important; } .pr .rest { opacity: 0; }
.pr .wie { flex: none; width: calc(var(--u) * 88); margin: calc(var(--u) * -2); margin-left: 0; border-left: calc(var(--u) * 2) solid #7c3c14; box-shadow: inset calc(var(--u) * 1.4) 0 0 #f0b060; background: url(${planken()}) 0 0 / calc(var(--u) * 32); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: calc(var(--u) * 1); padding: calc(var(--u) * 4) 0 calc(var(--u) * 3); box-sizing: border-box; }
.pr .wie img { display: block; box-sizing: border-box; width: calc(var(--u) * 58); height: calc(var(--u) * 62); object-fit: cover; object-position: 50% 12%; border: calc(var(--u) * 1.4) solid #6a3414; outline: calc(var(--u) * 1.4) solid #f8c878; box-shadow: 0 0 0 calc(var(--u) * 2.6) #6a3414; margin: calc(var(--u) * 2) 0 calc(var(--u) * 3); }
.pr .wie b { font-weight: 400; min-width: calc(var(--u) * 66); max-width: calc(var(--u) * 84); box-sizing: border-box; text-align: center; font-size: calc(var(--u) * 11); line-height: calc(var(--u) * 11); white-space: nowrap; border: solid transparent; border-width: calc(var(--u) * 1.5) calc(var(--u) * 6); border-image: url(${bordje()}) 8 24 12 24 fill / calc(var(--u) * 1.5) calc(var(--u) * 6) stretch; text-shadow: none; }
.pr .wie b.lang { font-size: calc(var(--u) * 9); }
.pr .keus { display: flex; gap: calc(var(--u) * 7); align-items: center; margin: calc(var(--u) * 4) calc(var(--u) * -5) calc(var(--u) * -2); padding: calc(var(--u) * 3); background: #3c6ca4; border-radius: calc(var(--u) * 2); box-shadow: inset 0 0 0 calc(var(--u) * 1) #234a7c, inset 0 calc(var(--u) * 2) 0 #5c8cc4; }
.pr .keus.wacht { visibility: hidden; } .pr .jij { flex: none; width: calc(var(--u) * 30); display: flex; flex-direction: column; align-items: center; gap: calc(var(--u) * 1); }
.pr .jij img { display: block; box-sizing: border-box; width: calc(var(--u) * 28); height: calc(var(--u) * 28); object-fit: cover; object-position: 50% 8%; border: calc(var(--u) * 1.2) solid #fff; background: #a8d0f0; } .pr .jij img:only-child { width: calc(var(--u) * 20); height: calc(var(--u) * 20); }
.pr .jij b { font-weight: 400; font-size: calc(var(--u) * 11); line-height: calc(var(--u) * 9); color: #fff; text-shadow: 0 calc(var(--u) * 1) 0 #234a7c; }
.pr .zeg { flex: 1; min-width: 0; display: grid; gap: calc(var(--u) * 2); } .pr .zeg.duo { grid-template-columns: 1fr 1fr; column-gap: calc(var(--u) * 7); }
.pr .zeg button { box-sizing: border-box; min-height: calc(var(--u) * 19); padding: calc(var(--u) * 1) calc(var(--u) * 5) calc(var(--u) * 1) calc(var(--u) * 7); text-align: left; color: #1c3c68; border: 0; border-radius: calc(var(--u) * 3); background: #f4faff; box-shadow: 0 calc(var(--u) * 1.2) 0 #234a7c; position: relative; line-height: 1; text-shadow: none; }
.pr .zeg button::before { content: ''; position: absolute; left: calc(var(--u) * -5); top: 50%; margin-top: calc(var(--u) * -3.5); border: calc(var(--u) * 3.5) solid transparent; border-right: calc(var(--u) * 5.5) solid #f4faff; border-left: 0; }
.pr .zeg button.op, .pr .zeg button:active { background: #ffe88c; } .pr .zeg button.op::before, .pr .zeg button:active::before { border-right-color: #ffe88c; }
.pr .pijl { position: absolute; right: calc(var(--u) * 5); bottom: calc(var(--u) * 3); border: calc(var(--u) * 4) solid transparent; border-top: calc(var(--u) * 5.5) solid #c0501c; border-bottom: 0; animation: l2next 0.7s steps(2) infinite; }
.pr .via { font-size: calc(var(--u) * 9.5); color: #a05820; display: block; line-height: 1; margin-bottom: calc(var(--u) * 1); }
#fmenu .pr .tx { min-height: calc(var(--u) * 82); }
#l2msg.pr { padding: 0; width: min(92vw, calc(var(--u) * 340)); min-height: 0; color: #5a2410; font-size: calc(var(--u) * 12); white-space: normal; }
#l2msg.pr .tx { min-height: calc(var(--u) * 48); display: block; } #l2msg.pr .wie { width: calc(var(--u) * 74); padding: calc(var(--u) * 2) 0 calc(var(--u) * 2); } #l2msg.pr .wie img { width: calc(var(--u) * 42); height: calc(var(--u) * 44); }
#l2msg.pr .wie b { min-width: calc(var(--u) * 56); max-width: calc(var(--u) * 72); font-size: calc(var(--u) * 10); } #l2msg.pr .wie b.lang { font-size: calc(var(--u) * 8); }
#l2msg.pr.done::after { border-width: calc(var(--u) * 4); border-top: calc(var(--u) * 5) solid #c0501c; right: calc(var(--u) * 78); bottom: calc(var(--u) * 2); }
`;
const VIA = { appt: 'Bericht op je telefoon', belt: 'Aan de telefoon' };
export const wie = (img, name) => `<div class="wie"><img src="${img}" alt=""><b class="${name.length > 11 ? 'lang' : ''}">${name}</b></div>`;
export const viaLine = (via) => (via ? `<span class="via">${VIA[via]}</span>` : '');

// ---------- het venster ----------
export class Gesprek {
  constructor(menus) { this.m = menus; this.sel = -1; }
  get v() { const v = this.m.view; return v && v.praat ? v : null; }
  // is dit een tekst van een persoon? Dan de weergave voor dit venster, anders null
  static view(text, opts, img) { return nameOf(img) ? { id: 'ask', ask: true, praat: pages(text, img), i: 0, opts, text, img } : null; }
  html(v) {
    const q = v.praat[v.i], last = v.i === v.praat.length - 1, o = last && !this.auto(v) ? v.opts : [];
    return `<div class="pr wood"><div class="tx"><p>${viaLine(q.via)}<span class="a"></span><span class="rest"></span></p>${o.length ? `<div class="keus wacht"><div class="jij"><img src="${this.m.portrait()}" alt="">${o.length > 1 ? '<b>Jij</b>' : ''}</div><div class="zeg ${o.length > 3 ? 'duo' : ''}">${o.map((k, i) => `<button data-a="opt:${i}">${k.label}</button>`).join('')}</div></div>` : ''}</div>${wie(LOS.includes(q.img) ? this.m.portrait() : q.img, nameOf(q.img) || '')}</div>`;
  }
  auto(v) { return v.opts.length === 1 && v.opts[0].label === 'Verder'; }
  start() { // na het tekenen: laat de tekst van deze bladzijde verschijnen
    const v = this.v, el = this.m.el; clearInterval(this.t); this.sel = -1; if (!v) return;
    const text = vul(v.praat[v.i].text), a = el.querySelector('.a'), r = el.querySelector('.rest'), hz = stem(nameOf(v.praat[v.i].img) || ''); let n = 0; this.busy = true; r.textContent = text;
    const step = () => {
      n = this.busy === 'vol' ? text.length : n + 1; a.textContent = text.slice(0, n); r.textContent = text.slice(n);
      if (n % 3 === 1 && /[a-z0-9]/i.test(text[n - 1] || '') && this.m.g.sound) this.m.g.sound.stem(hz);
      if (n < text.length) return;
      clearInterval(this.t); this.busy = false; const k = el.querySelector('.keus'); if (k) k.classList.remove('wacht'); else el.querySelector('.tx').insertAdjacentHTML('beforeend', '<i class="pijl"></i>');
    };
    this.vol = () => { this.busy = 'vol'; step(); }; this.t = setInterval(step, TEMPO);
  }
  stop() { clearInterval(this.t); this.busy = false; }
  // tik of spatie: eerst de hele zin, dan de volgende bladzijde of het enige antwoord
  tap() {
    const v = this.v; if (!v) return; if (this.busy) { this.vol(); return; }
    if (v.i < v.praat.length - 1) { v.i++; if (this.m.g.sound) this.m.g.sound.sfx('type'); this.m.draw(); return; }
    if (v.opts.length === 1) this.m.act('opt', '0');
  }
  key(e) {
    const v = this.v; if (!v || e.repeat || performance.now() - this.m._opened < 200) return; const n = v.opts.length, open = !this.busy && v.i === v.praat.length - 1 && !this.auto(v);
    if (/^(Space|Enter|KeyE)$/.test(e.code)) { e.preventDefault(); if (open && this.sel >= 0) this.m.act('opt', String(this.sel)); else this.tap(); return; }
    if (!open) return; const d = { ArrowDown: 1, KeyS: 1, ArrowUp: -1, KeyW: -1 }[e.code], c = parseInt(e.key, 10); if (c >= 1 && c <= n) { this.m.act('opt', String(c - 1)); return; }
    if (d) { e.preventDefault(); this.sel = this.sel < 0 ? (d > 0 ? 0 : n - 1) : (this.sel + d + n) % n; this.m.el.querySelectorAll('.keus button').forEach((b, i) => b.classList.toggle('op', i === this.sel)); }
  }
  // praat deze persoon nu? (dan beweegt zijn mond)
  talks(name) { const v = this.v; return !!v && !!this.busy && nameOf(v.praat[v.i].img) === name; }
}
