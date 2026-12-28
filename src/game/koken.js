// Koken: drie stappen, en bij elke stap een keer op tijd tikken. De wijzer loopt van te vroeg naar te laat.
// De eerste keer dat je iets maakt, zie je eerst een voorbeeld. Aan het eind staat per stap hoe het ging, zodat je weet waar je sterren vandaan komen.
import { MiniGames } from './minigames.js';
import { canvas, Pen, hash, mix, hex, rgb } from './pix.js';
import { drawIcon, orb, star } from './icons.js';
import { RECIPES } from './items.js';

const W = 264, H = 176;
const STAR = star(), STAR0 = star(['#5a4038', '#785848', '#907060', '#b09080']);
export const SOORT = (k) => (k === 'pizza' ? 'pizza' : /salade/.test(k) ? 'kom' : /taart|cake/.test(k) ? 'oven' : /soep|stoof|stamp/.test(k) ? 'soep' : 'pan');
const STAPPEN = [
  { kort: 'Alles erin', zin: 'Tik in het groen: alles erin!', vroeg: 'Te vroeg!', laat: 'Te laat!' },
  { kort: 'Roeren', zin: 'Tik in het groen: roeren!', vroeg: 'Te vroeg!', laat: 'Te laat!' },
  { kort: 'Klaar', zin: 'Tik in het groen: het is klaar!', vroeg: 'Te vroeg!', laat: 'Te laat!' },
];
const SLOT = ['Dat ging mis', 'Net gelukt!', 'Dat ruikt heerlijk!', 'Perfect gekookt!'];
const TEMPO = [0.42, 0.48, 0.54], GOED = 0.085, PERFECT = 0.028, PUNTEN = ['mis', 'goed', 'perfect'];

// wat Hans zegt als het klaar is
export const smaak = (k, score, n) => [SOORT(k) === 'kom' ? 'Niet je mooiste salade, maar je kunt hem eten.' : 'Een beetje mislukt, maar nog te eten.', 'Dat ruikt heerlijk!', `Perfect! Je hebt genoeg voor ${n === 3 ? 'drie' : 'twee'} porties.`][score];
export const sterren = (punten) => (punten >= 5 ? 3 : punten >= 3 ? 2 : punten >= 1 ? 1 : 0);

const tekst = (x, t, px, py, size, col, align = 'center', rand = '#2a1410') => { x.font = `${size}px "Jersey 15"`; x.textAlign = align; if (rand) { x.fillStyle = rand; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [0, 2]]) x.fillText(t, px + a, py + b); } x.fillStyle = col; x.fillText(t, px, py); };
const bordje = (P, x, y, w, h) => { P.rect(x - 3, y - 3, w + 6, h + 6, '#4a1c10'); P.rect(x - 2, y - 2, w + 4, h + 4, '#e88c34'); P.rect(x - 2, y - 2, w + 4, 1, '#ffd090'); P.rect(x - 2, y + h + 1, w + 4, 1, '#b85c1c'); P.rect(x, y, w, h, '#fcd89c'); P.rect(x, y, w, 1, '#ffecc4'); };
const handje = (P, x, y) => { P.rect(x - 1, y - 1, 5, 9, '#2a1410'); P.rect(x - 4, y + 6, 14, 10, '#2a1410'); P.rect(x, y, 3, 9, '#fff0dc'); P.rect(x - 3, y + 7, 12, 8, '#fff0dc'); P.rect(x + 4, y + 5, 2, 3, '#fff0dc'); P.rect(x + 7, y + 6, 2, 3, '#fff0dc'); P.rect(x - 3, y + 13, 12, 2, '#e4b48c'); P.rect(x + 7, y + 8, 2, 5, '#e4b48c'); };
// de meter: blauw = te vroeg, groen = goed, geel = perfect, rood = te laat
function meter(x, P, mx, my, mw, mid, w, perfect, at, namen = true) {
  const X = (k) => mx + Math.round(mw * k); P.rect(mx - 4, my - 4, mw + 8, 23, '#4a1c10'); P.rect(mx - 3, my - 3, mw + 6, 21, '#e88c34'); P.rect(mx - 3, my - 3, mw + 6, 1, '#ffd090'); P.rect(mx - 1, my - 1, mw + 2, 17, '#4a1c10');
  for (let i = 0; i < mw; i++) { const k = i / mw, d = Math.abs(k - mid); let c = k < mid ? [96, 148, 212] : [224, 84, 56]; if (d < w) c = [84, 196, 64]; if (d < perfect) c = [255, 224, 72]; P.rect(mx + i, my, 1, 15, c); P.rect(mx + i, my, 1, 3, mix(c, [255, 255, 255], 0.45)); P.rect(mx + i, my + 13, 1, 2, mix(c, [40, 10, 30], 0.35)); }
  if (namen) { tekst(x, 'te vroeg', mx + 4, my + 12, 12, '#ffffff', 'left', '#24426c'); if (mw * (1 - mid - w) > 34) tekst(x, 'te laat', mx + mw - 4, my + 12, 12, '#ffffff', 'right', '#7c2018'); }
  const m = X(at); P.poly([[m - 7, my - 10], [m + 8, my - 10], [m + 0.5, my + 3]], '#2a1410'); P.poly([[m - 5, my - 9], [m + 6, my - 9], [m + 0.5, my + 1]], '#ffffff'); P.rect(m - 1, my - 1, 3, 17, '#2a1410'); P.rect(m, my - 1, 1, 16, '#ffffff');
}
const laag = (draw) => { const c = canvas(W, H); draw(new Pen(c.getContext('2d'))); return c; };
const bolletje = (P, x, y, v, r = 6) => orb(P, x, y, r, r, v === 2 ? ['#c07008', '#f8b820', '#ffe058', '#ffffff'] : v === 1 ? ['#1f6a28', '#38a038', '#78d850', '#e0ffc0'] : v === 0 ? ['#701818', '#b83028', '#e85848', '#ffb0a0'] : ['#a89878', '#c8b898', '#dcd0b0', '#fff8e0']);

Object.assign(MiniGames.prototype, {
  koken({ recipe, skill = 0 }) {
    const q = RECIPES[recipe], gezien = (this.g.state.kooktip ||= {}), decor = kookplaat(recipe, q), dish = drawIcon(recipe);
    const G = { text: `${q.name} maken`, step: -1, marks: [], fout: [], hold: 0, at: 0, word: '', recipe };
    const zone = () => { const s = G.step; G.mid = 0.6 + Math.random() * 0.2; G.speed = TEMPO[s] * (1 + this.lvl * 0.12); G.w = (GOED + skill * 0.004) * (1 - this.lvl * 0.1); G.p = PERFECT * (1 - this.lvl * 0.06); G.t0 = this.time + 0.45; this.cap.textContent = STAPPEN[s].zin; };
    const begin = () => { G.step = 0; gezien[recipe] = 1; zone(); }; G.uitleg = !gezien[recipe]; if (!G.uitleg) { begin(); G.t0 += 0.4; G.text = STAPPEN[0].zin; }
    const pos = () => Math.max(0, Math.min(1, (this.time - G.t0) * G.speed)); G.pos = pos;
    const tel = () => G.marks.reduce((a, b) => a + b, 0);
    const slaan = () => {
      const p = pos(), d = Math.abs(p - G.mid), s = d < G.p ? 2 : d < G.w ? 1 : 0, S = STAPPEN[G.step]; G.marks.push(s); G.at = p; G.hold = s ? 0.9 : 1.2; G.fout.push(s ? '' : p < G.mid ? S.vroeg : S.laat); G.word = s === 2 ? 'Perfect!' : s ? 'Goed!' : G.fout.at(-1);
      this.sfx(s ? (G.step === 0 ? 'sizzle' : 'pop') : 'bad'); this.puff(132, 92, s ? ['#ffffff', '#fff0a0', decor.kleur] : ['#504848', '#302828'], 14, 90, 60, 3); decor.stap(G.step);
    };
    G.tap = () => {
      if (this.over) { if (this.top - this.over > 0.9) this.stop(this.result); return; }
      if (G.step < 0) { if (this.time > 0.6) { this.sfx('type'); begin(); } return; }
      if (G.hold > 0 || G.step > 2 || this.time < G.t0) return; slaan();
    };
    G.quit = () => { if (!G.marks.length) return false; while (G.marks.length < 3) { G.marks.push(0); G.fout.push('Weggelopen!'); } eind(0, 'Weggelopen! Nu is het mislukt'); return true; };
    G.auto = () => { if (G.step < 0) begin(); G.t0 = this.time - G.mid / G.speed; G.tap(); };
    const eind = (st, zin) => { this.finish(st === 3 ? 2 : st ? 1 : 0, zin || SLOT[st], st); this.over = this.top = 12; };
    G.draw = (x, dt) => {
      const t = this.time, P = new Pen(x);
      if (G.hold > 0 && !this.over) { G.hold -= dt; if (G.hold <= 0) { if (G.step < 2) { G.step++; zone(); } else { G.step = 3; eind(sterren(tel())); } } }
      else if (G.step >= 0 && G.step < 3 && !this.over && pos() >= 1) slaan(); // niets gedaan: te laat
      decor.draw(x, P, dt, { t, step: G.step, bezig: G.hold > 0, mis: G.marks.filter((m) => !m).length, pos: pos(), G, m: this });
      if (this.over) return;
      if (G.step < 0) { uitleg(x, P, t); return; }
      meter(x, P, 26, 62, 212, G.mid, G.w, G.p, G.hold > 0 || G.step > 2 ? G.at : pos());
      for (let i = 0; i < 3; i++) { bolletje(P, 108 + i * 24, 40, G.marks[i]); if (i === G.step && !(G.hold > 0) && t % 0.6 < 0.35) { P.rect(105 + i * 24, 49, 7, 2, '#ffffff'); } }
      if (G.hold > 0) tekst(x, G.word, 132, 102 - Math.min(0.3, (G.fout.at(-1) ? 1.2 : 0.9) - G.hold) * 30, 22, ['#ff9880', '#c8ff98', '#ffe858'][G.marks.at(-1)]);
    };
    // het voorbeeld: een wijzer die loopt en een vinger die precies in het geel tikt
    const uitleg = (x, P, t) => {
      x.fillStyle = 'rgba(30,14,24,0.55)'; x.fillRect(0, 0, W, H); bordje(P, 28, 24, 208, 140); x.drawImage(dish, 34, 28, 36, 36);
      tekst(x, 'Tik als de wijzer', 76, 42, 16, '#5a2410', 'left', null); tekst(x, 'in het groen staat.', 76, 57, 16, '#5a2410', 'left', null);
      const u = (t * 0.5) % 1.5, at = Math.min(0.66, u), raak = u > 0.66 && u < 1.35; meter(x, P, 44, 80, 176, 0.66, 0.11, 0.035, at); const hx = 44 + Math.round(176 * 0.66); handje(P, hx - 1, raak && u < 0.78 ? 98 : 104); if (raak) tekst(x, 'Perfect!', hx + 14, 118, 16, '#ffe858', 'left');
      for (const [i, [v, l]] of [[2, '2 punten'], [1, '1 punt']].entries()) { bolletje(P, 44, 110 + i * 14, v, 5); tekst(x, l, 54, 114 + i * 14, 13, '#5a2410', 'left', null); }
      if (t > 0.6 && t % 1 < 0.7) tekst(x, 'Tik om te beginnen', 132, 156, 16, '#b83018', 'center', null);
    };
    // eindscherm: de sterren, en per stap hoe het ging
    G.slot = (x, t) => {
      const P = new Pen(x), w = this.win; x.fillStyle = 'rgba(30,14,24,0.5)'; x.fillRect(0, 0, W, H); bordje(P, 34, 22, 196, 144);
      for (let i = 0; i < 3; i++) { const k = Math.min(1, Math.max(0, (t - 0.1 - i * 0.16) * 6)), z = k < 1 ? 4 - 2 * k : 2, im = i < this.stars ? STAR : STAR0; if (k > 0) x.drawImage(im, Math.round(132 + (i - 1) * 38 - (im.width * z) / 2), Math.round(44 - (im.height * z) / 2), im.width * z, im.height * z); }
      STAPPEN.forEach((s, i) => { if (t < 0.5 + i * 0.12) return; const v = G.marks[i], y = 76 + i * 17; bolletje(P, 48, y - 5, v, 5); tekst(x, s.kort, 60, y, 15, '#5a2410', 'left', null); tekst(x, v ? `${PUNTEN[v]}  +${v}` : G.fout[i].toLowerCase().replace('!', ''), 220, y, 15, v === 2 ? '#a86400' : v ? '#2c7828' : '#b83018', 'right', null); });
      if (t < 0.9) return; P.rect(44, 116, 176, 1, '#c88848'); const n = tel(), st = this.stars; tekst(x, `${n} ${n === 1 ? 'punt' : 'punten'}`, 48, 129, 15, '#5a2410', 'left', null);
      tekst(x, st === 3 ? (w.coins ? `+${w.coins} ${w.coins === 1 ? 'munt' : 'munten'}` : 'Mooier kan niet') : `Bij ${[1, 3, 5][st]} ${st ? 'punten' : 'punt'}: ${st + 1} ${st ? 'sterren' : 'ster'}`, 220, 129, 15, st === 3 ? '#a86400' : '#8c4c28', 'right', null);
      if (t % 1 < 0.7) tekst(x, 'Tik om verder te gaan', 132, 153, 16, '#b83018', 'center', null);
    };
    return G;
  },
});

// ---------- het fornuis ----------
const KLEUR = { gebakkenei: '#fff8e8', salade: '#6cc048', wortelsoep: '#f0982c', tomatensoep: '#e8442c', omelet: '#f8d048', perentaart: '#e4dc58', stoofpot: '#8c4a24', aardbeientaart: '#f04a5c', pompoensoep: '#f0a028', wietomelet: '#d8d048', wietsoep: '#68b040', spacecake: '#7a4424', lentesalade: '#f07898', maiskolf: '#f8d038', bietensalade: '#a83468', stamppot: '#b4c458', pizza: '#f0b040' };
function kookplaat(recipe, q) {
  const soup = /soep|stoof/.test(recipe), ings = Object.entries(q.need).flatMap(([k, n]) => Array(n).fill(k)).slice(0, 4).map(drawIcon), dish = drawIcon(recipe), col = KLEUR[recipe] || '#e8b050', G = { fill: 0, stir: 0, fly: [], drop: 0 };
  const bg = laag((p) => {
    for (let y = 0; y < 104; y++) for (let x = 0; x < W; x++) { const e = x % 16 === 15 || y % 16 === 15, l = x % 16 === 0 || y % 16 === 0, k = hash(x >> 4, y >> 4, 3); p.px(x, y, e ? '#c0b494' : l ? '#fffcec' : k > 0.92 ? '#a8d0c8' : k > 0.84 ? '#f0c8a0' : k > 0.5 ? '#f4ecd4' : '#efe4c8'); }
    p.rect(0, 20, 78, 5, '#a86830'); p.rect(0, 20, 78, 1, '#e8b070'); p.rect(0, 25, 78, 2, '#5a3018'); p.rect(186, 20, 78, 5, '#a86830'); p.rect(186, 20, 78, 1, '#e8b070'); p.rect(186, 25, 78, 2, '#5a3018');
    [[6, '#e84838'], [22, '#f0b030'], [38, '#58a848'], [54, '#8c5cb0'], [194, '#f08838'], [210, '#e8dcb8'], [226, '#a83c28'], [242, '#58a8d8']].forEach(([x, c]) => { p.rect(x, 6, 12, 14, '#4a2c20'); p.rect(x + 1, 7, 10, 12, '#d8f0f4'); p.rect(x + 1, 10, 10, 9, c); p.rect(x + 2, 8, 2, 10, '#ffffff'); p.rect(x, 4, 12, 3, '#c88848'); p.rect(x, 4, 12, 1, '#f8c888'); });
    for (const [x, w] of [[20, 3], [32, 5], [46, 4]]) { p.rect(x + 1, 27, 1, 12, '#50586c'); p.rect(x, 38, w, 14, '#8c96ac'); p.rect(x, 38, 1, 14, '#e8ecf4'); p.rect(x, 51, w, 1, '#50586c'); }
    for (const [x, s] of [[206, 9], [226, 7], [244, 8]]) { p.rect(x, 27, 1, 9, '#50586c'); p.ellipse(x, 36 + s, s, s, '#3a3e4a'); p.ellipse(x - 1, 35 + s, s - 2, s - 2, '#6c7488'); p.ellipse(x - 2, 34 + s, s - 5, s - 5, '#a8b0c4'); }
    p.rect(0, 100, W, 6, '#6a3c20'); p.rect(0, 100, W, 2, '#d8a060'); for (let y = 106; y < H; y++) for (let x = 0; x < W; x++) p.px(x, y, hash(x >> 3, y, 5) > 0.7 ? '#a86c38' : (y - 106) % 14 === 0 ? '#74441f' : '#b87c44');
    p.rect(68, 96, 128, 80, '#1c1e26'); p.rect(70, 98, 124, 44, '#30343e'); p.rect(70, 98, 124, 2, '#707888'); p.rect(70, 142, 124, 34, '#3a3f4a'); p.rect(70, 142, 124, 2, '#8890a0'); for (const x of [82, 100, 158, 176]) { p.ellipse(x + 2, 153, 5, 5, '#14161c'); p.ellipse(x + 2, 152, 4, 4, '#a8b0c0'); p.rect(x + 2, 148, 1, 4, '#e83828'); } p.rect(112, 150, 40, 22, '#14161c'); p.rect(114, 152, 36, 20, '#28201c');
    for (let i = 0; i < 14; i++) p.rect(90 + i * 6, 134, 3, 5, '#14161c');
    p.rect(8, 118, 50, 34, '#7a4420'); p.rect(8, 116, 50, 33, '#e4b070'); p.rect(8, 116, 50, 2, '#ffe0a8'); for (let y = 122; y < 148; y += 6) p.rect(12, y, 42, 1, '#c89050');
    p.ellipse(232, 138, 24, 9, '#8c5c34'); p.ellipse(232, 134, 24, 9, '#c8ccd8'); p.ellipse(232, 133, 22, 7, '#ffffff'); p.ellipse(232, 133, 15, 4, '#e4e8f0');
  });
  return { kleur: col, stap: (n) => { if (n === 0) { G.fly = ings.map((im, i) => ({ im, i, t: -i * 0.1 })); G.fill = 0.01; } if (n === 1) G.stir = 1.2; if (n === 2) G.drop = 0.01; },
    draw: (x, P, dt, s) => {
      const t = s.t; x.drawImage(bg, 0, 0);
      if (G.fill && G.fill < 1) G.fill = Math.min(1, G.fill + dt * 1.6); G.stir = Math.max(0, G.stir - dt);
      for (let i = 0; i < 11; i++) { const h = 7 + Math.sin(t * 13 + i * 2.1) * 3 + (s.step === 1 ? 4 : 0), fx = 97 + i * 6.6; P.rect(fx, 134 - h, 4, h, '#e8501c'); P.rect(fx + 1, 134 - h * 0.7, 2, h * 0.7, '#f8a828'); P.rect(fx + 1, 134 - h * 0.35, 2, h * 0.35, '#fff4a0'); }
      if (G.drop) G.drop = Math.min(1, G.drop + dt * 2);
      // pan (hoog voor soep, plat voor bakken), schudt een beetje mee
      const jx = 132 + (G.stir > 0 ? Math.round(Math.sin(t * 26) * 1.5) : 0), top = soup ? 88 : 108, bot = 124;
      P.rect(jx + 44, top + 5, 44, 6, '#2a1a14'); P.rect(jx + 44, top + 6, 42, 3, '#a86838'); P.rect(jx + 44, top + 6, 42, 1, '#e8a868');
      P.ellipse(jx, bot, 42, 6, '#101218'); P.rect(jx - 47, top, 95, bot - top, '#101218'); P.rect(jx - 45, top, 91, bot - top, soup ? '#b83028' : '#484e5c'); P.rect(jx - 45, top, 16, bot - top, soup ? '#e85c48' : '#788094'); P.rect(jx + 32, top, 14, bot - top, soup ? '#801c1c' : '#2c303c'); P.ellipse(jx, bot, 40, 4, soup ? '#801c1c' : '#2c303c');
      P.ellipse(jx, top, 48, 10, '#101218'); P.ellipse(jx, top, 46, 8, soup ? '#ff8c70' : '#98a0b4'); P.ellipse(jx, top + 1, 43, 7, '#1c1a20');
      if (G.fill) {
        const burn = s.mis * 0.18, c = mix(hex(col), [50, 26, 14], burn), r = 41 * G.fill; P.ellipse(jx, top + 1, r, 6.2 * G.fill, rgb(mix(c, [60, 20, 10], 0.3))); P.ellipse(jx, top, r - 2, 5 * G.fill, rgb(c)); P.ellipse(jx - 10, top - 2, r * 0.4, 1, rgb(mix(c, [255, 255, 240], 0.5)));
        for (let i = 0; i < 9; i++) { const a = i * 2.4 + (G.stir > 0 ? t * 7 : t * 0.5), rr = (0.3 + (i % 4) * 0.19) * r; const bx = jx + Math.cos(a) * rr, by = top + Math.sin(a) * rr * 0.13; if (recipe === 'gebakkenei' ? i === 0 : true) { if (recipe === 'gebakkenei') orb(P, jx, top - 1, 10, 4, ['#d87c10', '#f8a818', '#ffcc40', '#fff0a0']); else P.rect(bx, by, 4, 2, ['#f0f8d0', '#58a038', '#e84830'][i % 3]); } }
        if (Math.random() < dt * 12) s.m.fx.push({ x: jx - 30 + Math.random() * 60, y: top - 4, vx: (Math.random() - 0.5) * 6, vy: -16 - Math.random() * 12, g: 0, t: 1.3, c: 'rgba(255,255,255,0.6)', s: 3 + (Math.random() * 3 | 0) });
      }
      if (s.step === 1 || G.stir > 0) { const a = G.stir > 0 ? t * 7 : Math.sin(t) * 0.4, sx = jx + Math.cos(a) * 24, sy = top + Math.sin(a) * 4; for (let i = 0; i < 40; i++) { P.rect(sx + i * 0.45, sy - i, 4, 1, '#5a3018'); P.rect(sx + i * 0.45 + 1, sy - i, 2, 1, i % 7 ? '#d89c58' : '#c08444'); } }
      ings.forEach((im, i) => { const f = G.fly[i]; if (!f) { x.drawImage(im, 10 + (i % 2) * 23, 114 + (i >> 1) * 18); return; } f.t += dt * 1.8; if (f.t >= 1) return; const k = Math.max(0, f.t); x.drawImage(im, Math.round(10 + (i % 2) * 23 + (112 - (i % 2) * 23) * k), Math.round(114 + (i >> 1) * 18 + (top - 118) * k - Math.sin(k * Math.PI) * 52)); });
      if (G.drop) x.drawImage(dish, 214, Math.round(100 - 40 * (1 - G.drop) * (1 - G.drop)), 36, 36);
    } };
}
