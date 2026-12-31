// Koken: drie stappen, en bij elke stap een keer op tijd tikken. De wijzer loopt van te vroeg naar te laat.
// De eerste keer dat je iets maakt, zie je eerst een voorbeeld. Aan het eind staat per stap hoe het ging, zodat je weet waar je sterren vandaan komen.
import { MiniGames } from './minigames.js';
import { canvas, Pen, mix } from './pix.js';
import { orb } from './icons.js';
import { sterren as toonSterren } from './ster.js';
import { plaat, klaar, KLEIN, GROOT, DECOR } from './eten.js';
import { RECIPES } from './items.js';

const W = 264, H = 176;
export const SOORT = (k) => (/^pizza/.test(k) ? 'pizza' : k === 'brood' ? 'brood' : k === 'ratatouille' ? 'gesneden' : /schotel/.test(k) ? 'schotel' : /salade/.test(k) ? 'kom' : /taart|cake/.test(k) ? 'oven' : /soep|stoof|stamp/.test(k) ? 'soep' : 'pan');
// per soort drie stappen: korte naam, wat je moet doen, en wat er mis is als je te vroeg of te laat tikt
const st = (kort, zin, vroeg, laat) => ({ kort, zin, vroeg, laat });
const PER = {
  pan: [st('Boter', 'Tik als de boter bruist!', 'Te koud!', 'Te heet!'), st('Bakken', 'Tik als het gaar is!', 'Nog rauw!', 'Aangebrand!'), st('Eruit', 'Haal het op tijd uit de pan!', 'Te vroeg!', 'Te donker!')],
  soep: [st('Water', 'Tik als het water kookt!', 'Te koud!', 'Overgekookt!'), st('Koken', 'Tik als alles zacht is!', 'Nog hard!', 'Te lang gekookt!'), st('Vuur uit', 'Zet op tijd het vuur uit!', 'Te vroeg!', 'Aangebrand!')],
  oven: [st('Kloppen', 'Tik als het beslag glad is!', 'Nog klontjes!', 'Te lang geklopt!'), st('Oven', 'Tik als de oven heet is!', 'Te koud!', 'Te heet!'), st('Bakken', 'Haal het eruit als het goudbruin is!', 'Nog rauw!', 'Aangebrand!')],
  gesneden: [st('Snijden', 'Tik als alles gesneden is!', 'Te grof!', 'Te fijn!'), st('Oven', 'Tik als de oven heet is!', 'Te koud!', 'Te heet!'), st('Bakken', 'Haal het eruit als het zacht en bruin is!', 'Nog hard!', 'Aangebrand!')],
  schotel: [st('Saus', 'Tik als de kaassaus glad is!', 'Nog klontjes!', 'Te lang geklopt!'), st('Oven', 'Tik als de oven heet is!', 'Te koud!', 'Te heet!'), st('Bakken', 'Haal het eruit als het goudbruin is!', 'Nog rauw!', 'Aangebrand!')],
  brood: [st('Kneden', 'Tik als het deeg soepel is!', 'Nog plakkerig!', 'Te lang gekneed!'), st('Oven', 'Tik als de oven heet is!', 'Te koud!', 'Te heet!'), st('Bakken', 'Haal het eruit als het goudbruin is!', 'Nog rauw!', 'Aangebrand!')],
  kom: [st('Snijden', 'Tik als alles gesneden is!', 'Te grof!', 'Te fijn!'), st('Husselen', 'Tik als alles gemengd is!', 'Niet gemengd!', 'Geplet!'), st('Dressing', 'Tik als er genoeg dressing op zit!', 'Te droog!', 'Te nat!')],
  pizza: [st('Deeg', 'Tik als het deeg mooi dun is!', 'Te dik!', 'Te dun!'), st('Vuur', 'Tik als de oven heet is!', 'Te koud!', 'Te heet!'), st('Bakken', 'Haal hem eruit als de kaas bubbelt!', 'Nog rauw!', 'Aangebrand!')],
};
const SLOT = ['Dat ging mis', 'Net gelukt!', 'Dat ruikt heerlijk!', 'Perfect gekookt!'];
const TEMPO = [0.42, 0.48, 0.54], GOED = 0.085, PERFECT = 0.028, PUNTEN = ['mis', 'goed', 'perfect'];

// wat Frans zegt als het klaar is
export const smaak = (k, score, n) => [SOORT(k) === 'kom' ? 'Niet je mooiste salade, maar je kunt hem eten.' : 'Een beetje mislukt, maar nog te eten.', 'Dat ruikt heerlijk!', `Heerlijk! Je hebt genoeg voor ${n === 3 ? 'drie' : 'twee'} porties.`][score];
export const sterren = (punten) => (punten >= 5 ? 3 : punten >= 3 ? 2 : punten >= 1 ? 1 : 0);

const tekst = (x, t, px, py, size, col, align = 'center', rand = '#2a1410') => { x.font = `${size}px "Jersey 15"`; x.textAlign = align; if (rand) { x.fillStyle = rand; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [0, 2]]) x.fillText(t, px + a, py + b); } x.fillStyle = col; x.fillText(t, px, py); };
const bordje = (P, x, y, w, h) => { P.rect(x - 3, y - 3, w + 6, h + 6, '#4a1c10'); P.rect(x - 2, y - 2, w + 4, h + 4, '#e88c34'); P.rect(x - 2, y - 2, w + 4, 1, '#ffd090'); P.rect(x - 2, y + h + 1, w + 4, 1, '#b85c1c'); P.rect(x, y, w, h, '#fcd89c'); P.rect(x, y, w, 1, '#ffecc4'); };
const handje = (P, x, y) => { P.rect(x - 1, y - 1, 5, 9, '#2a1410'); P.rect(x - 4, y + 6, 14, 10, '#2a1410'); P.rect(x, y, 3, 9, '#fff0dc'); P.rect(x - 3, y + 7, 12, 8, '#fff0dc'); P.rect(x + 4, y + 5, 2, 3, '#fff0dc'); P.rect(x + 7, y + 6, 2, 3, '#fff0dc'); P.rect(x - 3, y + 13, 12, 2, '#e4b48c'); P.rect(x + 7, y + 8, 2, 5, '#e4b48c'); };
// de meter: blauw = te vroeg, groen = goed, geel = perfect, rood = te laat. Alles behalve de wijzer staat stil en wordt een keer getekend.
const KOUD = ['#1c2c64', '#2c4c94', '#4478c0', '#6ca4e0', '#a8d4f8'], WARM = ['#ffb868', '#f08040', '#d04c30', '#a02c28', '#6c1820'], GROEN = ['#1c5c2c', '#2c8c38', '#54b844', '#90dc60', '#d0f8a0'], GOUD = ['#b86c08', '#e8a018', '#ffd038', '#ffec80', '#fffbd8'];
const NERF = ['#5c2810', '#7c3c18', '#a05424', '#c47434', '#e09848', '#f8c070'], BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const trap = (l, v, x, y) => l[Math.max(0, Math.min(l.length - 1, Math.floor(v * (l.length - 1) + BAY[(y & 3) * 4 + (x & 3)] / 16 * 0.7 + 0.15)))];
const VLOK = ['..x.x..', 'x..x..x', '.x.x.x.', '..xxx..', '.x.x.x.', 'x..x..x', '..x.x..'], VLAM = ['...x...', '..xx...', '..xxx..', '.xxxx.x', 'xxxxxxx', 'xxoooxx', '.xooox.', '..xxx..'];
let balk = null;
function balkje(mw, mid, w, perfect, namen) {
  const key = [mw, mid, w, perfect, namen].join(); if (balk && balk.key === key) return balk.c; const c = canvas(mw + 32, 40), g = c.getContext('2d'), P = new Pen(g), ox = 16, oy = 12;
  P.rect(5, 8, mw + 22, 28, 'rgba(30,12,16,0.35)'); P.rect(3, 4, mw + 26, 30, '#2a1008'); P.rect(2, 6, mw + 28, 26, '#2a1008'); // houten lijst met nerf
  for (let y = 5; y < 33; y++) for (let x = 3; x < mw + 29; x++) { const rand = y === 5 || x === 3 ? 0.4 : y === 32 || x === mw + 28 ? -0.4 : 0, golf = Math.sin(x * 0.07 + Math.sin(y * 0.9) * 2) * 0.12 + Math.sin(x * 0.31 + y * 2.3) * 0.08; P.px(x, y, trap(NERF, 0.62 - (y - 5) / 70 + golf + rand, x, y)); }
  P.rect(ox - 3, oy - 3, mw + 6, 20, '#8c4418'); P.rect(ox - 3, oy + 16, mw + 6, 1, '#ffd898'); P.rect(ox - 2, oy - 2, mw + 4, 18, '#2a1008');
  for (let x = 0; x < mw; x++) for (let y = 0; y < 14; y++) { // het glazen buisje: bol, met een glans bovenin
    const k = x / mw, d = Math.abs(k - mid), bol = 0.86 - Math.abs(y - 4.5) * 0.085, col = d < perfect ? GOUD : d < w ? GROEN : k < mid ? KOUD : WARM.toReversed(), v = d < w ? bol : k < mid ? bol - 0.34 + (k / Math.max(0.1, mid - w)) * 0.3 : bol - ((k - mid - w) / Math.max(0.05, 1 - mid - w)) * 0.32;
    P.px(ox + x, oy + y, trap(col, v, x, y)); if (y === 2 && x > 1 && x < mw - 2) P.px(ox + x, oy + y, 'rgba(255,255,255,0.55)'); if (y === 3 && x > 1 && x < mw - 2 && (x * 7) % 23 < 15) P.px(ox + x, oy + y, 'rgba(255,255,255,0.25)');
  }
  for (const k of [mid - w, mid + w]) { const x = ox + Math.round(k * mw); P.rect(x, oy, 1, 14, '#123c1c'); } for (const k of [mid - perfect, mid + perfect]) P.rect(ox + Math.round(k * mw), oy, 1, 14, '#8c5008');
  for (const [x, y] of [[0, 0], [mw - 1, 0], [0, 13], [mw - 1, 13]]) P.px(ox + x, oy + y, '#2a1008');
  for (let i = 1; i < 20; i++) P.rect(ox + Math.round((mw * i) / 20), oy + 17, 1, i % 5 ? 1 : 3, '#5c2810'); // streepjes van een maatbeker
  const teken = (rijen, x, y, kl) => rijen.forEach((r, j) => [...r].forEach((q, i) => { if (kl[q]) P.px(x + i, y + j, kl[q]); }));
  for (const [x, vorm, kl] of [[8, VLOK, { x: '#e8f8ff' }], [mw + 24, VLAM, { x: '#ffb038', o: '#fff4b0' }]]) { P.ellipse(x, 19, 9, 9, '#2a1008'); P.ellipse(x, 19, 8, 8, '#c08028'); P.ellipse(x - 1, 18, 7, 7, '#ffdc80'); P.ellipse(x, 19, 6, 6, x < 20 ? '#2c4c94' : '#8c2424'); P.ellipse(x - 1, 18, 5, 5, x < 20 ? '#4478c0' : '#c03c2c'); teken(vorm, x - 3, 15, kl); }
  const s = ox + Math.round(mid * mw); P.rect(s - 1, 2, 3, 5, '#2a1008'); for (const [a, b, l] of [[0, 1, 1], [-1, 2, 3], [-4, 3, 9], [-3, 4, 7], [-2, 5, 5], [-2, 6, 2], [1, 6, 2]]) { P.rect(s + a - 1, b, l + 2, 1, '#2a1008'); } P.rect(s, 0, 1, 1, '#2a1008'); for (const [a, b, l] of [[0, 1, 1], [-1, 2, 3], [-4, 3, 9], [-3, 4, 7], [-2, 5, 5], [-2, 6, 2], [1, 6, 2]]) P.rect(s + a, b, l, 1, b < 4 ? '#ffec80' : '#ffc030');
  if (namen) { const over = (a, b, t, kant) => { if (mw * (b - a) > 40) tekst(g, t, kant === 'left' ? ox + a * mw + 8 : ox + b * mw - 8, oy + 11, 12, '#ffffff', kant, kant === 'left' ? '#1c2c64' : '#5c1418'); }; over(0, mid - w, 'te vroeg', 'left'); over(mid + w, 1, 'te laat', 'right'); }
  balk = { key, c }; return c;
}
function meter(x, P, mx, my, mw, mid, w, perfect, at, namen = true) {
  x.drawImage(balkje(mw, mid, w, perfect, namen), mx - 16, my - 12); const m = mx + Math.round(mw * at), raak = Math.abs(at - mid) < w;
  P.rect(m + 2, my, 1, 14, 'rgba(30,12,16,0.3)'); P.rect(m - 1, my - 2, 3, 17, '#2a1008'); P.rect(m, my - 1, 1, 15, '#ffffff'); // naald met een gouden knop en een rode steen
  P.ellipse(m, my - 6, 6, 6, '#2a1008'); P.poly([[m - 5, my - 3], [m + 6, my - 3], [m + 0.5, my + 4]], '#2a1008'); P.ellipse(m, my - 6, 5, 5, '#c07818'); P.poly([[m - 3, my - 3], [m + 4, my - 3], [m + 0.5, my + 2]], '#c07818'); P.ellipse(m - 1, my - 7, 4, 4, '#ffd860'); P.ellipse(m, my - 6, 3, 3, raak ? '#1c6c2c' : '#8c1c24'); P.ellipse(m, my - 6, 2, 2, raak ? '#58d050' : '#e84040'); P.rect(m - 1, my - 8, 2, 1, '#ffffff');
}
const laag = (draw) => { const c = canvas(W, H); draw(new Pen(c.getContext('2d'))); return c; };
const bolletje = (P, x, y, v, r = 6) => orb(P, x, y, r, r, v === 2 ? ['#c07008', '#f8b820', '#ffe058', '#ffffff'] : v === 1 ? ['#1f6a28', '#38a038', '#78d850', '#e0ffc0'] : v === 0 ? ['#701818', '#b83028', '#e85848', '#ffb0a0'] : ['#a89878', '#c8b898', '#dcd0b0', '#fff8e0']);

Object.assign(MiniGames.prototype, {
  koken({ recipe, skill = 0 }) {
    const q = RECIPES[recipe], gezien = (this.g.state.kooktip ||= {}), STAPPEN = PER[SOORT(recipe)], decor = decorVan(recipe, q), dish = plaat(GROOT[recipe]);
    const G = { text: `${q.name} maken`, step: -1, marks: [], fout: [], hold: 0, at: 0, word: '', recipe };
    const zone = () => { const s = G.step; G.mid = 0.6 + Math.random() * 0.2; G.speed = TEMPO[s] * (1 + this.lvl * 0.12); G.w = (GOED + skill * 0.004) * (1 - this.lvl * 0.1); G.p = PERFECT * (1 - this.lvl * 0.06); G.t0 = this.time + 0.45; this.cap.textContent = STAPPEN[s].zin; };
    const begin = () => { G.step = 0; gezien[recipe] = 1; zone(); }; G.uitleg = !gezien[recipe]; if (!G.uitleg) { begin(); G.t0 += 0.4; G.text = STAPPEN[0].zin; }
    const pos = () => Math.max(0, Math.min(1, (this.time - G.t0) * G.speed)); G.pos = pos;
    const tel = () => G.marks.reduce((a, b) => a + b, 0);
    const slaan = () => {
      const p = pos(), d = Math.abs(p - G.mid), s = d < G.p ? 2 : d < G.w ? 1 : 0, S = STAPPEN[G.step]; G.marks.push(s); G.at = p; G.hold = (s ? 0.9 : 1.2) + (G.step === 2 ? 0.9 : 0); G.h0 = G.hold; G.fout.push(s ? '' : p < G.mid ? S.vroeg : S.laat); G.word = s === 2 ? 'Perfect!' : s ? 'Goed!' : G.fout.at(-1);
      this.sfx(s ? (G.step === 0 && /pan|soep/.test(SOORT(recipe)) ? 'sizzle' : 'pop') : 'bad'); this.puff(132, 92, s ? ['#ffffff', '#fff0a0', decor.kleur] : ['#504848', '#302828'], 14, 90, 60, 3); decor.stap(G.step);
    };
    G.tap = () => {
      if (this.over) { if (this.top - this.over > 0.9) this.stop(this.result); return; }
      if (G.step < 0) { if (this.time > 0.6) { this.sfx('type'); begin(); } return; }
      if (G.hold > 0 || G.step > 2 || this.time < G.t0) return; slaan();
    };
    G.quit = () => { if (!G.marks.length) return false; while (G.marks.length < 3) { G.marks.push(0); G.fout.push('Weggelopen!'); } eind(0, 'Weggelopen! Nu is het mislukt'); return true; };
    G.auto = () => { if (G.step < 0) begin(); G.t0 = this.time - G.mid / G.speed; G.tap(); };
    const eind = (st, zin) => { G.perfect = tel() === 6; this.finish(st === 3 ? 2 : st ? 1 : 0, zin || (st === 3 && !G.perfect ? 'Dat smaakt als bij oma!' : SLOT[st]), st); this.over = this.top = 12; };
    G.draw = (x, dt) => {
      const t = this.time, P = new Pen(x);
      if (G.hold > 0 && !this.over) { G.hold -= dt; if (G.hold <= 0) { if (G.step < 2) { G.step++; zone(); } else { G.step = 3; eind(sterren(tel())); } } }
      else if (G.step >= 0 && G.step < 3 && !this.over && pos() >= 1) slaan(); // niets gedaan: te laat
      decor.draw(x, P, dt, { t, step: G.step, bezig: G.hold > 0, mis: G.marks.filter((m) => !m).length, pos: pos(), G, m: this });
      if (this.over) return;
      if (G.hold > 0 && G.step === 2 && G.h0 - G.hold > 0.45) { this.cap.textContent = 'Klaar!'; tekst(x, `${q.name}!`, 132, 58, 26, '#ffe858'); return; }
      if (G.step < 0) { uitleg(x, P, t); return; }
      meter(x, P, 26, 46, 212, G.mid, G.w, G.p, G.hold > 0 || G.step > 2 ? G.at : pos());
      for (let i = 0; i < 3; i++) { bolletje(P, 108 + i * 24, 24, G.marks[i]); if (i === G.step && !(G.hold > 0) && t % 0.6 < 0.35) { P.rect(105 + i * 24, 32, 7, 2, '#ffffff'); } }
      if (G.hold > 0) tekst(x, G.word, 132, 90 - Math.min(0.3, G.h0 - G.hold) * 30, 22, ['#ff9880', '#c8ff98', '#ffe858'][G.marks.at(-1)]);
    };
    // het voorbeeld: een wijzer die loopt en een vinger die precies in het geel tikt
    const uitleg = (x, P, t) => {
      x.fillStyle = 'rgba(30,14,24,0.55)'; x.fillRect(0, 0, W, H); bordje(P, 28, 24, 208, 140); if (klaar(dish)) x.drawImage(dish, 32, 22, 58, 58);
      tekst(x, 'Tik als de wijzer', 98, 44, 16, '#5a2410', 'left', null); tekst(x, 'in het groen staat.', 98, 59, 16, '#5a2410', 'left', null);
      const u = (t * 0.5) % 1.5, at = Math.min(0.66, u), raak = u > 0.66 && u < 1.35; meter(x, P, 44, 80, 176, 0.66, 0.11, 0.035, at); const hx = 44 + Math.round(176 * 0.66); handje(P, hx - 1, raak && u < 0.78 ? 98 : 104); if (raak) tekst(x, 'Perfect!', hx + 14, 118, 16, '#ffe858', 'left');
      for (const [i, [v, l]] of [[2, '2 punten'], [1, '1 punt']].entries()) { bolletje(P, 44, 110 + i * 14, v, 5); tekst(x, l, 54, 114 + i * 14, 13, '#5a2410', 'left', null); }
      if (t > 0.6 && t % 1 < 0.7) tekst(x, 'Tik om te beginnen', 132, 156, 16, '#b83018', 'center', null);
    };
    // eindscherm: de sterren, en per stap hoe het ging
    G.slot = (x, t) => {
      const P = new Pen(x), w = this.win; x.fillStyle = 'rgba(30,14,24,0.5)'; x.fillRect(0, 0, W, H); bordje(P, 34, 22, 196, 144);
      toonSterren(x, t, this.stars, { cx: 132, cy: 47, maat: 'midden', tussen: 42, boog: 4, licht: true, perfect: this.perfect });
      STAPPEN.forEach((s, i) => { if (t < 0.9 + i * 0.12) return; const v = G.marks[i], y = 76 + i * 17; bolletje(P, 48, y - 5, v, 5); tekst(x, s.kort, 60, y, 15, '#5a2410', 'left', null); tekst(x, v ? `${PUNTEN[v]}  +${v}` : G.fout[i].toLowerCase().replace('!', ''), 220, y, 15, v === 2 ? '#a86400' : v ? '#2c7828' : '#b83018', 'right', null); });
      if (t < 1.3) return; P.rect(44, 116, 176, 1, '#c88848'); const n = tel(), st = this.stars; tekst(x, `${n} ${n === 1 ? 'punt' : 'punten'}`, 48, 129, 15, '#5a2410', 'left', null);
      tekst(x, st === 3 ? (w.coins ? `+${w.coins} ${w.coins === 1 ? 'munt' : 'munten'}` : this.perfect ? 'Foutloos!' : 'Bijna foutloos') : `Bij ${[1, 3, 5][st]} ${st ? 'punten' : 'punt'}: ${st + 1} ${st ? 'sterren' : 'ster'}`, 220, 129, st === 3 ? 15 : 13, st === 3 ? '#a86400' : '#8c4c28', 'right', null);
      if (t % 1 < 0.7) tekst(x, 'Tik om verder te gaan', 132, 153, 16, '#b83018', 'center', null);
    };
    return G;
  },
});

// ---------- het decor: per stap een beeld voor en een beeld erna ----------
// [decor, nummer]; nummer 0 is het hele beeld, de rest zijn alleen de pixels die anders zijn (scripts/eten/maak.py)
const RIJ = { gebakkenei: 2, omelet: 4, wietomelet: 6, maiskolf: 8, wortelsoep: 2, tomatensoep: 4, wietsoep: 6, pompoensoep: 8, stoofpot: 10, stamppot: 12, erwtensoep: 14, preisoep: 16, perentaart: 2, aardbeientaart: 4, spacecake: 6, brood: 8, spinazietaart: 10, ratatouille: 12, bloemkoolschotel: 14, spruitjesschotel: 16, salade: 0, lentesalade: 1, bietensalade: 2, bonensalade: 3, pizza: 2, pizzamargherita: 4, pizzakip: 6, pizzamais: 8, pizzapompoen: 10, pizzawinter: 12, pizzapeer: 14, pizzawiet: 16, pizzaspinazie: 18, pizzazomer: 20, pizzabloemkool: 22, pizzaerwt: 24 };
const SNIJ = [0, 2, 4, 8]; // welk beeld van de snijplank bij welke salade hoort
function beelden(k) {
  const r = RIJ[k], s = SOORT(k); if (s === 'pan' || s === 'soep') { const d = s === 'pan' ? 'pan' : 'pot'; return [[d, 0, 1], [d, r, r + 1], [d, r + 1, r + 1]]; }
  if (s === 'gesneden') return [['plank', 10, 11], ['oven', 0, 1], ['oven', r, r + 1]];
  if (s === 'oven' || s === 'schotel') { const b = k === 'spacecake' ? 2 : 0; return [['beslag', b, b + 1], ['oven', 0, 1], ['oven', r, r + 1]]; }
  if (s === 'brood') return [['plank', 6, 7], ['oven', 0, 1], ['oven', r, r + 1]];
  if (s === 'kom') return [['plank', SNIJ[r], SNIJ[r] + 1], ['kom', r * 3, r * 3 + 1], ['kom', r * 3 + 1, r * 3 + 2]];
  return [['plank', 6, 7], ['buiten', 0, 1], ['buiten', r, r + 1]];
}
const RASTER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]; let maskers;
const masker = (n) => (maskers ||= [...Array(17)].map((_, m) => { const c = canvas(4, 4), g = c.getContext('2d'); g.fillStyle = '#000'; RASTER.forEach((v, i) => { if (v < m) g.fillRect(i % 4, i >> 2, 1, 1); }); return c; }))[n];
function decorVan(recipe, q) {
  const heel = SOORT(recipe), rij = beelden(recipe), im = (d, n) => plaat(DECOR[`${d}-${n}`]), dish = plaat(GROOT[recipe]), ings = Object.entries(q.need).flatMap(([k, n]) => Array(n).fill(k)).slice(0, 4).map((k) => plaat(KLEIN[k]));
  for (const [d, a, b] of rij) for (const n of [0, a, b]) im(d, n); // vast ophalen, zodat er straks niets hapert
  const doek = canvas(W, H), g = doek.getContext('2d'), los = canvas(W, H), lg = los.getContext('2d'), F = { fly: 9, klaar: 0, schud: 0 };
  const beeld = (c, d, n) => { c.clearRect(0, 0, W, H); if (klaar(im(d, 0))) c.drawImage(im(d, 0), 0, 0); if (n && klaar(im(d, n))) c.drawImage(im(d, n), 0, 0); };
  const warm = (n) => heel === 'pan' || heel === 'soep' || (n > 0 && /^(oven|schotel|gesneden|brood|pizza)$/.test(heel));
  return { kleur: '#ffe8b0', stap: (n) => { if (n === 0 && (heel === 'pan' || heel === 'soep')) F.fly = 0; F.schud = 0.3; if (n === 2) F.klaar = 0.01; },
    draw: (x, P, dt, s) => {
      const n = Math.max(0, Math.min(2, s.step)), [d, a, b] = rij[n], mid = s.G.mid || 0.7, p = s.step < 0 ? 0 : s.bezig || s.step > 2 ? s.G.at : s.pos, k = Math.max(0, Math.min(16, Math.round((p / mid) * 16)));
      beeld(g, d, a); if (b !== a && k > 0) { beeld(lg, d, b); if (k < 16) { lg.globalCompositeOperation = 'destination-in'; lg.fillStyle = lg.createPattern(masker(k), 'repeat'); lg.fillRect(0, 0, W, H); lg.globalCompositeOperation = 'source-over'; } g.drawImage(los, 0, 0); }
      F.schud = Math.max(0, F.schud - dt); x.drawImage(doek, F.schud > 0 ? Math.round(Math.sin(s.t * 50) * F.schud * 5) : 0, 0);
      const te = Math.max(0, (p - mid - s.G.w) / Math.max(0.05, 1 - mid - s.G.w)); // te laat: op het vuur wordt het donker en gaat het roken
      if (te > 0 && warm(n) && s.step >= 0) { x.globalCompositeOperation = 'multiply'; x.fillStyle = `rgba(70,34,20,${Math.min(0.7, Math.ceil(te * 5) / 5 * 0.7)})`; const [cx, cy, rx, ry] = heel === 'pan' ? [131, 107, 62, 45] : heel === 'soep' ? [132, 101, 62, 43] : [heel === 'pizza' ? 148 : 132, heel === 'pizza' ? 128 : 112, 68, 40]; for (let y = -ry; y <= ry; y++) { const w = Math.round(rx * Math.sqrt(1 - (y / ry) ** 2)); x.fillRect(cx - w, cy + y, w * 2, 1); } x.globalCompositeOperation = 'source-over'; }
      if (warm(n) && !s.m.over && Math.random() < dt * (te > 0 ? 40 : 6 + 14 * (p / mid))) s.m.fx.push({ x: 96 + Math.random() * 72, y: 96, vx: (Math.random() - 0.5) * 8, vy: -18 - Math.random() * 14, g: 0, t: 1.2, c: te > 0 ? 'rgba(60,48,48,0.6)' : 'rgba(255,255,255,0.5)', s: 3 + (Math.random() * 3 | 0) });
      if (F.fly < 2) { F.fly += dt * 2.4; ings.forEach((q2, i) => { const u = F.fly - i * 0.16; if (u <= 0 || u >= 1 || !klaar(q2)) return; x.drawImage(q2, Math.round(-30 + 144 * u), Math.round(120 - 20 * u - Math.sin(u * Math.PI) * 50)); }); } // de ingredienten springen in de pan
      if (F.klaar) { F.klaar = Math.min(1, F.klaar + dt * 2.6); const u = 1 - (1 - F.klaar) ** 3; x.fillStyle = `rgba(30,14,24,${0.45 * u})`; x.fillRect(0, 0, W, H); if (klaar(dish)) { const y = Math.round(178 - 114 * u); if (F.klaar > 0.7) { x.fillStyle = 'rgba(255,236,170,0.28)'; for (let i = 0; i < 10; i++) { const h = i * 0.6283 + s.t * 0.5; x.beginPath(); x.moveTo(132, y + 58); x.lineTo(132 + Math.cos(h) * 170, y + 58 + Math.sin(h) * 170); x.lineTo(132 + Math.cos(h + 0.26) * 170, y + 58 + Math.sin(h + 0.26) * 170); x.fill(); } } x.drawImage(dish, 132 - (dish.width >> 1), y); } }
    } };
}
