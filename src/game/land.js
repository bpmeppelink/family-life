// Het stuk weiland rechts van de tuin: later in het spel te koop in vier stukjes. Op elk stukje komt een moestuin, een wei met een
// houten hekje en dieren, bijenkasten of een vijver. Weien die aan elkaar grenzen, worden één grote wei met één hek eromheen (_hek).
// Plaatjes: scripts/dieren.py. Menu: het tabblad Grond in de winkel (card).
import vel from '../images/dieren.webp';
import { canvas, makeSprite, hash, vnoise, mix, shade, PPM } from './pix.js';
import { MAT } from './materials.js';
import { C } from './world.js';
import * as FLORA from './flora.js';
import * as O from './outdoor.js';
import { RAMP } from './art.js';
import { STORY } from './quests.js';
import { ground as inSeizoen } from './seizoen.js';
import { isWinter } from './kalender.js';
import { winkel } from './winkelart.js';

const TUIN = 0, OPEN_NA = STORY.findIndex((q) => q.title === 'Het buurtfeest') + 1; // Henk verkoopt pas als Frans erbij hoort
export const PRIJS = [1200, 1800, 2400, 3000]; // het eerste stukje dat je koopt, het tweede, enzovoort
const NAMEN = ['Linksboven', 'Rechtsboven', 'Linksonder', 'Rechtsonder'], VOL = 2; // dieren per wei
// r = het stukje (m), bed = moestuin in hele tegels (x, y, breed, diep), kant = waar het hekje opengaat: 1 rechts, -1 links
const STUK = [{ r: [21.9, 28.3, 26.2, 33.2], bed: [22, 29, 4, 3], kant: 1 }, { r: [27.5, 28.3, 31.85, 33.2], bed: [28, 29, 3, 4], kant: -1 }, { r: [21.9, 33.7, 26.2, 38.6], bed: [22, 35, 4, 3], kant: 1 }, { r: [27.5, 33.7, 31.85, 38.6], bed: [28, 34, 3, 4], kant: -1 }];
const BUREN = [[1, 2], [0, 3], [0, 3], [1, 2]]; // welke stukjes liggen tegen elkaar aan
const PAD = [21.3, 25.05, 23.0, 28.4], BOVEN = [21.7, 27.15, 32, 28.3], MIDDEN = [26.2, 28.2, 27.5, 38.7], VAK = [21.2, 25, 32, 39.4];
export const DOEL = {
  moestuin: { name: 'Moestuin', price: 300, text: 'Twaalf vakken, ook voor mais, hop, tarwe en gerst.', done: 'De grond is omgespit. Je hebt er twaalf vakken bij, ook voor mais, hop, tarwe en gerst!' },
  hek: { name: 'Houten hekje', price: 250, text: 'Een wei met een hekje en een voerbak, voor twee dieren.', done: 'Het hekje staat! Nu kun je in de winkel dieren kopen voor deze wei.' },
  bijen: { name: 'Bijenkasten', price: 500, text: 'Twee kasten vol bijen. Elke twee dagen haal je er een pot honing uit, behalve in de winter.', done: 'Zoem! De bijen zijn verhuisd. Over twee dagen is er honing.' },
  vijver: { name: 'Vijver', price: 700, text: 'Met waterlelies en een steiger. Eén keer per dag kom je er helemaal tot rust.', done: 'De vijver is klaar. Ga maar eens lekker op de steiger zitten.' },
};
export const DIER = {
  koe: { name: 'Koe', price: 900, text: 'Goed gevoerd geeft een koe elke ochtend twee flessen melk.', namen: ['Klaartje', 'Bella', 'Geertje', 'Roza', 'Margriet', 'Dina', 'Truida', 'Liesje'], geeft: 'melk', n: 2, dagen: 1, doe: 'melken', w: 16 },
  geit: { name: 'Geit', price: 450, text: 'Goed gevoerd geeft een geit elke ochtend een fles melk.', namen: ['Mekkie', 'Sikkie', 'Hupje', 'Gijsje', 'Belle', 'Snoes', 'Pukkie', 'Trien'], geeft: 'melk', n: 1, dagen: 1, doe: 'melken', w: 11 },
  schaap: { name: 'Schaap', price: 500, text: 'Heeft na drie dagen voer een dikke vacht. Dan kun je het scheren voor wol.', namen: ['Wolletje', 'Dotje', 'Krulletje', 'Pluis', 'Mientje', 'Bolletje', 'Sokje', 'Wattie'], geeft: 'wol', n: 1, dagen: 3, doe: 'scheren', w: 11 },
  varken: { name: 'Varken', price: 450, text: 'Snuffelt in de grond en vindt na elke twee dagen voer een truffel.', namen: ['Snuitje', 'Rozemarijn', 'Modder', 'Babs', 'Krulstaart', 'Pietje', 'Toos', 'Gerrit'], geeft: 'truffel', n: 1, dagen: 2, doe: 'truffel', w: 12 },
};
const ZEGT = { koe: 'loeit tevreden', geit: 'mekkert en eet bijna je mouw op', schaap: 'duwt een zachte neus in je hand', varken: 'knort en laat zich op een zij vallen' };
const STEIGER = ['Een kikker springt van een lelieblad. Verder gebeurt er niets. Heerlijk.', 'Frans laat zijn voeten in het water bungelen. Koud! Maar lekker.', 'De wolken drijven door de vijver. Je vergeet even dat er een afwas bestaat.', 'Een libel gaat op je knie zitten. Frans houdt zijn adem in.'];
export const nieuwLand = () => ({ own: [0, 0, 0, 0], use: ['', '', '', ''], vol: [0, 0, 0, 0], honing: [0, 0, 0, 0], dieren: [] });

// ---------- tekeningen ----------
const PLEK = { 'koe-sta': [0, 0, 37, 29], 'koe-loop0': [37, 0, 37, 29], 'koe-loop1': [74, 0, 37, 29], 'koe-loop2': [111, 0, 37, 29], 'koe-eet': [148, 0, 37, 29], 'koe-lig': [185, 0, 37, 29], 'geit-sta': [222, 0, 25, 23], 'geit-loop0': [247, 0, 25, 23], 'geit-loop1': [0, 29, 25, 23], 'geit-loop2': [25, 29, 25, 23], 'geit-eet': [50, 29, 25, 23], 'geit-lig': [75, 29, 25, 23], 'schaap-sta': [100, 29, 25, 21], 'schaap-loop0': [125, 29, 25, 21], 'schaap-loop1': [150, 29, 25, 21], 'schaap-loop2': [175, 29, 25, 21], 'schaap-eet': [200, 29, 25, 21], 'schaap-lig': [225, 29, 25, 21], 'varken-sta': [250, 29, 26, 19], 'varken-loop0': [0, 52, 26, 19], 'varken-loop1': [26, 52, 26, 19], 'varken-loop2': [52, 52, 26, 19], 'varken-eet': [78, 52, 26, 19], 'varken-lig': [104, 52, 26, 19], 'kaal-sta': [130, 52, 25, 21], 'kaal-loop0': [155, 52, 25, 21], 'kaal-loop1': [180, 52, 25, 21], 'kaal-loop2': [205, 52, 25, 21], 'kaal-eet': [230, 52, 25, 21], 'kaal-lig': [0, 73, 25, 21], 'bijenkast': [25, 73, 22, 28], 'bak0': [47, 73, 26, 14], 'bak1': [73, 73, 26, 14], 'emmer': [99, 73, 13, 14], 'bord': [112, 73, 22, 26], 'vijver': [134, 73, 60, 46], 'steiger': [194, 73, 18, 26] };
const VEL = typeof Image === 'undefined' ? null : Object.assign(new Image(), { src: vel }), wacht = [];
if (VEL) VEL.addEventListener('load', () => wacht.splice(0).forEach((f) => f()));
const snij = (k, om = false) => { const [x, y, w, h] = PLEK[k], c = canvas(w, h), t = () => { const g = c.getContext('2d'); if (om) { g.translate(w, 0); g.scale(-1, 1); } g.drawImage(VEL, x, y, w, h, 0, 0, w, h); }; if (VEL && VEL.complete && VEL.naturalWidth) t(); else wacht.push(t); return c; };
const W = '#b88450', paal = (p, x, y) => { p.rect(x, y, 7, 17, W); p.rect(x, y, 2, 17, shade(W, 0.22)); p.rect(x + 5, y, 2, 17, shade(W, -0.35)); p.ellipse(x + 3, y - 1, 3, 2, shade(W, 0.4)); p.rect(x + 2, y - 1, 3, 1, shade(W, -0.2)); };
// het hekje van opzij gezien, een meter per keer: twee liggers die van paal naar paal lopen
const zij = () => makeSprite(7, 35, (p) => { p.rect(4, 6, 2, 27, shade(W, -0.45)); p.rect(1, 4, 3, 27, W); p.rect(1, 4, 1, 27, shade(W, 0.35)); p.rect(3, 4, 1, 27, shade(W, -0.35)); paal(p, 0, 18); });
const poortDicht = () => makeSprite(7, 31, (p) => { p.rect(1, 2, 5, 28, shade(W, 0.12)); p.rect(1, 2, 1, 28, shade(W, 0.5)); p.rect(5, 2, 1, 28, shade(W, -0.4)); for (const y of [4, 14, 24]) p.rect(0, y, 7, 2, '#5a5f70'); p.rect(2, 9, 3, 1, shade(W, -0.4)); p.rect(2, 20, 3, 1, shade(W, -0.4)); });
const poortOpen = (om) => makeSprite(21, 17, (p) => { for (const y of [3, 9]) { p.rect(0, y, 21, 4, shade(W, 0.12)); p.rect(0, y, 21, 1, shade(W, 0.5)); p.rect(0, y + 3, 21, 1, shade(W, -0.4)); } p.line(om ? 20 : 1, 13, om ? 1 : 20, 3, shade(W, -0.25)); for (const x of [0, 18]) { p.rect(x, 1, 3, 15, shade(W, 0.05)); p.rect(x, 1, 1, 15, shade(W, 0.4)); } });
// rood met wit lint rond een stukje dat nog niet van jou is
const lintH = (w) => makeSprite(w, 15, (p) => { for (let x = 3; x < w - 3; x++) p.rect(x, 4 + Math.round(Math.sin((((x - 3) % 22) / 22) * Math.PI) * 2), 1, 2, Math.floor(x / 4) % 2 ? '#e04838' : '#fff4e4'); for (let x = 1; x < w - 1; x += 22) { p.rect(x, 1, 3, 14, '#a87444'); p.rect(x, 1, 1, 14, '#dca468'); } });
const lintV = (h) => makeSprite(3, h + 14, (p) => { for (let y = 4; y < h + 4; y++) p.rect(1, y, 1, 1, Math.floor(y / 4) % 2 ? '#e04838' : '#fff4e4'); for (let y = 0; y <= h; y += 22) { p.rect(0, y, 3, 14, '#a87444'); p.rect(0, y, 1, 14, '#dca468'); } });
const zand = (x, y) => { const n = vnoise(x, y, 9, 401), h = hash(x, y, 402), c = n < 0.4 ? [186, 146, 96] : n < 0.72 ? [200, 162, 110] : [212, 176, 124]; return h < 0.03 ? [150, 112, 72] : h > 0.975 ? [232, 204, 156] : c; };
const wolk = () => makeSprite(23, 23, (p) => { p.rect(1, 0, 20, 18, '#fffdf4'); p.rect(0, 1, 22, 16, '#fffdf4'); p.rect(9, 18, 4, 2, '#fffdf4'); p.rect(10, 20, 2, 1, '#fffdf4'); });

// de sproeier: op een hoge paal, zodat hij boven de planten uitkomt; de arm draait in vier standen rond
const ZWAAR = 120, STAAL = '#a8b4c8', MESSING = '#e0a030', sproeier = (n) => makeSprite(18, 32, (p) => {
  p.line(8, 22, 3, 30, shade(STAAL, -0.35)); p.line(9, 22, 14, 30, shade(STAAL, -0.35)); p.rect(2, 30, 3, 1, '#2858b0'); p.rect(13, 30, 3, 1, '#2858b0');
  p.rect(7, 8, 4, 23, STAAL); p.rect(7, 8, 1, 23, shade(STAAL, 0.4)); p.rect(10, 8, 1, 23, shade(STAAL, -0.35)); p.rect(6, 19, 6, 4, '#3878d8'); p.rect(6, 19, 6, 1, '#80b8f8'); p.rect(6, 22, 6, 1, '#2050a0');
  const b = [8, 6, 2, 6][n]; p.rect(9 - b, 4, b * 2, 3, MESSING); p.rect(9 - b, 4, b * 2, 1, shade(MESSING, 0.5)); p.rect(9 - b, 6, b * 2, 1, shade(MESSING, -0.35));
  for (const x of [9 - b, 7 + b]) { p.rect(x, 1, 2, 3, '#e04838'); p.rect(x, 1, 1, 3, '#ff9080'); } p.rect(7, 3, 4, 5, MESSING); p.rect(7, 3, 2, 2, '#fff0a0');
});
const sproeiPlek = ([x, y, w, h], i) => (i % 2 ? [x + w + 0.45, y + h / 2] : [x + w / 2, y - 0.12]); // naast of achter het bed, nooit erop

export class Land {
  constructor(game) {
    this.g = game; const f = this.f = game.floors[TUIN], add = (img, x, y, o = {}) => f.add(img, x, y, { alpha: 0, ...o });
    this.beeld = Object.fromEntries(Object.keys(PLEK).map((k) => [k, [snij(k), /-/.test(k) ? snij(k, true) : null]]));
    // alles wat er nu groeit, gaat weg zodra je het eerste stukje koopt; de struiken achteraan blijven staan
    this.wild = f.entities.filter((e) => { const x = (e.x + e.img.width / 2) / PPM, y = (e.y + e.img.height) / PPM; return x > 21.6 && ((y > 27.15 && y < 40.4) || (x < 22.2 && y > 25 && y < 28)) && e !== f.sideFence; });
    this.peer = f.entities.find((e) => e.group === 'tall');
    this.open = [add(O.fenceSide(1.1, true), 21.55, 25.15, { base: 23.4 }), add(O.fenceSide(10.7, true), 21.55, 39.3, { base: 23.45 }), add(FLORA.hedge(Math.round(10.6 * PPM), 12, 13, RAMP.hedge, 101), 26.85, 39.7)];
    this.bordje = add(this.beeld.bord[0], 22.75, 26.75, { alpha: 1 });
    this.stuk = STUK.map((q) => {
      const [x0, y0, x1, y1] = q.r, mx = (x0 + x1) / 2, my = (y0 + y1) / 2, gate = q.kant > 0 ? x1 : x0, H = Math.round((x1 - x0) * PPM), out = { hek: [], te: [], bijen: [] };
      for (const y of [y0, y1]) { out.hek.push([add(FLORA.logFence(4), mx, y + 0.1)]); out.te.push(add(lintH(H), mx, y + 0.1)); }
      for (const x of [gate, x0 + x1 - gate]) out.hek.push([0, 1, 2, 3, 4].filter((i) => x !== gate || (i !== 2 && i !== 3)).map((i) => add(zij(), x, y0 + 1.02 + i * 0.98)));
      out.poort = [add(poortDicht(), gate, y0 + 3.55), add(poortOpen(q.kant < 0), gate - q.kant * 0.75, y0 + 1.95)]; out.gate = [gate, y0 + 2.85];
      out.te.push(add(lintV(Math.round((y1 - y0) * PPM)), gate, y1 + 0.1, { base: y0 + 1 })); out.bord = add(this.beeld.bord[0], gate - q.kant * 0.95, my + 0.5); out.koop = [gate - q.kant * 0.6, my + 0.3];
      for (const d of [-0.85, 0.85]) out.bijen.push(add(this.beeld.bijenkast[0], mx + d, my + 0.4)); for (const [d, e, s] of [[-1.5, 1.3, 61], [-0.4, 1.6, 62], [0.7, 1.4, 63], [1.5, 0.9, 64]]) out.bijen.push(add(FLORA.lavender(s), mx + d, my + e));
      out.bak = [add(this.beeld.bak0[0], mx, y0 + 1.15), add(this.beeld.bak1[0], mx, y0 + 1.15)]; return { ...q, ...out, mx, my };
    });
    // stukken hek die alleen nodig zijn als weien samen één geheel worden: tussen twee weien boven elkaar, en dwars over het zandpad
    this.tussen = [0, 1].map((k) => { const [x0, , x1] = STUK[k].r; return (k ? [x1, x0] : [x0, x1]).map((x) => add(zij(), x, 33.76)); }); // per kant: buitenkant, padkant
    this.dwars = [[28.3, 1.75], [33.2, 0], [33.7, 1.75]].map(([y, d]) => ({ y, poort: [add(poortOpen(false), 26.86, y + 0.1), add(poortDicht(), 26.42, y + d)] })); this.dicht = add(FLORA.logFence(1), 26.86, 38.7);
    this.sproeiers = [0, 1, 2, 3].map(sproeier); this.sproei = this.stuk.map((q, i) => add(this.sproeiers[0], ...sproeiPlek(q.bed, i)));
    this.wolkje = wolk(); this.loop = new WeakMap();
  }
  get s() { return this.g.state; }
  get l() { return this.s.land; }
  get mag() { return this.s.quest.i >= OPEN_NA || this.any; } // mag je al kopen?
  get any() { return this.l.own.some(Boolean); }
  get akker() { return this.l.use.includes('moestuin'); } // hier groeien de gewassen met veld: true
  get prijs() { return this.g.score.price(PRIJS[Math.min(3, this.l.own.filter(Boolean).length)]); }
  bij(i) { return this.l.dieren.filter((d) => d.p === i); }
  kan(i) { return !this.l.own[i] && (i % 2 === 0 || BUREN[i].some((b) => this.l.own[b])); } // links grenst aan de tuin, rechts pas aan je eigen grond
  // alle weien die samen één geheel zijn met deze, en de dieren die er lopen
  groep(i) { if (this.l.use[i] !== 'hek') return []; const uit = [i]; for (const a of uit) for (const b of BUREN[a]) if (this.l.use[b] === 'hek' && !uit.includes(b)) uit.push(b); return uit.sort(); }
  kudde(i) { const w = this.groep(i); return this.l.dieren.filter((d) => w.includes(d.p)); }
  bak(i) { return i > 1 && this.l.use[i - 2] === 'hek' ? i - 2 : i; } // weien boven elkaar delen de bovenste voerbak
  bed(tx, ty) { return this.l.use.some((u, i) => { const [x, y, w, h] = STUK[i].bed; return u === 'moestuin' && tx >= x && tx < x + w && ty >= y && ty < y + h; }); }

  // de sproeier hoort alleen bij een moestuin op gekochte grond; l.sproei = bij welke. Is die moestuin weg, dan gaat hij naar een andere
  get sproeier() { const l = this.l; if (!(this.s.plan || {}).sproeier) return -1; return l.use[l.sproei] === 'moestuin' ? l.sproei : l.use.indexOf('moestuin'); }
  besproeid(tx, ty) { const i = this.sproeier; if (i < 0) return false; const [x, y, w, h] = STUK[i].bed; return tx >= x && tx < x + w && ty >= y && ty < y + h; }
  zetSproeier(i = this.sproeier) { this.l.sproei = i; for (const t of this.g.farm.tiles.values()) if (this.besproeid(t.tx, t.ty)) t.wet = true; this.spuit = 8; }

  // ---------- de kaart bijwerken: wat is grond, waar kun je lopen, wat staat er ----------
  sync() {
    const f = this.f, l = this.l, S = l.own.join() + l.use.join() + this.sproeier; if (S === this.key) return; this.key = S; this.over = null; const on = this.any;
    const stof = (r, naam) => { let m = f.matNames.indexOf(naam); if (m < 0) { f.matNames.push(naam); m = f.matNames.length - 1; } f._cells(...r, (i) => { f.cells[i] = C.FLOOR; f.mat[i] = m; f.room[i] = 0; }); };
    if (on) { stof(PAD, 'zand'); stof(BOVEN, 'zand'); stof(MIDDEN, 'zand'); f.block([22.2, 25, 23.1, 26.05]); f.sideFence.alpha = 0; }
    for (const e of this.wild) e.alpha = on ? 0 : 1; for (const e of this.open) e.alpha = on ? 1 : 0; this.bordje.alpha = on ? 0 : 1;
    this.stuk.forEach((q, i) => {
      const own = on && l.own[i], u = own ? l.use[i] : '', [x0, y0, x1, y1] = q.r, show = (L, v) => { for (const e of L) e.alpha = v ? 1 : 0; };
      if (on) f.set([x0, y0 - 0.1, x1, y1 + 0.12], C.SOLID); if (own) stof([x0, y0 - 0.1, x1, y1 + 0.12], 'wei');
      show(q.te, on && !own); q.bord.alpha = on && this.kan(i) ? 1 : 0; show(q.bijen, u === 'bijen'); show(q.bak, false);
      if (u === 'moestuin') { const [a, b, w, h] = q.bed; stof([a, b, a + w, b + h], 'soil'); }
      if (u === 'bijen') for (const d of [-0.85, 0.85]) f.block([q.mx + d - 0.55, q.my, q.mx + d + 0.55, q.my + 0.4]);
      if (u === 'vijver') { f.block([q.mx - 1.75, q.my - 1.2, q.mx + 1.75, q.my + 0.4]); f.block([q.mx - 1.3, q.my + 0.5, q.mx - 0.45, q.my + 1.1]); f.block([q.mx + 0.45, q.my + 0.5, q.mx + 1.3, q.my + 1.1]); }
    });
    this.sproei.forEach((e, i) => { const v = i === this.sproeier, [x, y] = sproeiPlek(STUK[i].bed, i); e.alpha = v ? 1 : 0; if (v) f.block([x - 0.2, y - 0.2, x + 0.2, y]); });
    for (const k of [0, 1]) if (l.own[k] && l.own[k + 2]) { const [x0, , x1] = STUK[k].r; stof([x0, 33.1, x1, 33.8], 'wei'); }
    this._hek();
  }
  // het hek loopt om alle weien die aan elkaar grenzen heen; waar twee weien elkaar raken, staat niets
  _hek() {
    const f = this.f, W = this.l.use.map((u) => u === 'hek'), rij = [W[0] && W[1], W[2] && W[3]], zuil = [W[0] && W[2], W[1] && W[3]], alles = rij[0] && rij[1], H = 0.12;
    const zet = (L, v, ...blok) => { for (const e of L) e.alpha = v ? 1 : 0; if (v) for (const b of blok) f.block(b); };
    this.poorten = [];
    this.stuk.forEach((q, i) => {
      const [x0, y0, x1, y1] = q.r, [gx, gy] = q.gate, z = x0 + x1 - gx, k = i % 2, onder = i > 1, w = W[i], [boven, beneden, pad, buiten] = q.hek;
      zet(boven, w && !(onder && zuil[k]), [x0 - H, y0 - H, x1 + H, y0 + H]); zet(beneden, w && !(!onder && zuil[k]), [x0 - H, y1 - H, x1 + H, y1 + H]); zet(buiten, w, [z - H, y0, z + H, y1]);
      const deur = w && !rij[onder ? 1 : 0]; zet(pad, deur, [gx - H, y0, gx + H, gy - 0.8], [gx - H, gy + 0.65, gx + H, y1]); zet(q.poort, false); if (deur) this.poorten.push({ at: q.gate, poort: q.poort });
      if (w && this.bak(i) === i) f.block([q.mx - 0.7, y0 + 0.65, q.mx + 0.7, y0 + 1.1]);
    });
    this.tussen.forEach(([buiten, pad], k) => { const [x0, , x1] = STUK[k].r, [a, b] = k ? [x1, x0] : [x0, x1]; zet([buiten], zuil[k], [a - H, 33.1, a + H, 33.8]); zet([pad], zuil[k] && !alles, [b - H, 33.1, b + H, 33.8]); });
    [rij[0], rij[0] && !alles, rij[1] && !alles].forEach((v, n) => { const q = this.dwars[n]; zet(q.poort, false); if (v) this.poorten.push({ at: [26.85, q.y], poort: q.poort }); }); zet([this.dicht], rij[1], [26, 38.5, 27.7, 38.75]);
    for (const d of this.l.dieren) { const a = this.loop.get(d); if (a && !this.groep(d.p).includes(a.p)) this.loop.delete(d); } // zijn stuk wei is weg
  }
  // de grond zelf, over de vaste tekening heen; per seizoen verkleurd zoals de rest van de tuin
  grond() {
    const l = this.l, X = VAK[0] * PPM, Y = VAK[1] * PPM, w = Math.round((VAK[2] - VAK[0]) * PPM), h = Math.round((VAK[3] - VAK[1]) * PPM), c = canvas(w, h), g = c.getContext('2d'), im = g.createImageData(w, h), d = im.data;
    const inn = (r, x, y, j = 0) => x > r[0] - j && x < r[2] + j && y > r[1] - j && y < r[3] + j;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const wx = Math.round(X) + x, wy = Math.round(Y) + y, mx = (wx + 0.5) / PPM, my = (wy + 0.5) / PPM, j = (hash(wx >> 1, wy >> 1, 403) - 0.5) * 0.22; let q = null;
      if (my > 27.1 && mx > 21.5) q = MAT.wild(wx, wy);
      if (inn(PAD, mx, my, j - 0.05) || inn([21.9, 27.3, 27.3, 28.1], mx, my, j) || inn([26.45, 27.4, 27.25, 38.5], mx, my, j)) q = zand(wx, wy);
      STUK.forEach((s, i) => {
        const r = i < 2 && l.own[i + 2] ? [s.r[0], s.r[1], s.r[2], 33.75] : s.r; if (!l.own[i] || !inn(r, mx, my, 0.05)) return; q = MAT.grass(wx, wy); if (l.use[i] === 'hek' && vnoise(wx, wy, 11, 404) > 0.74) q = mix(q, [150, 116, 72], 0.5);
        const [a, b, bw, bh] = s.bed; if (l.use[i] !== 'moestuin') return; if (inn([a, b, a + bw, b + bh], mx, my, 0.13)) q = MAT.kerb(wx, wy); if (inn([a, b, a + bw, b + bh], mx, my)) q = MAT.soil(wx, wy);
      });
      if (q) { const k = (y * w + x) * 4; d[k] = q[0]; d[k + 1] = q[1]; d[k + 2] = q[2]; d[k + 3] = 255; }
    }
    g.putImageData(im, 0, 0);
    this.stuk.forEach((q, i) => { if (l.use[i] !== 'vijver') return; const v = this.beeld.vijver[0], s = this.beeld.steiger[0], cx = Math.round(q.mx * PPM - X); g.drawImage(v, cx - (v.width >> 1), Math.round(q.my * PPM - Y) - 26); g.drawImage(s, cx - (s.width >> 1), Math.round(q.my * PPM - Y) + 2); });
    return inSeizoen(c);
  }
  under(ctx, cx, cy) {
    if (!this.any || !VEL.complete) return; const nr = this.g.season.nr; if (!this.over || this.overNr !== nr) { this.over = this.grond(); this.overNr = nr; }
    ctx.drawImage(this.over, Math.round(VAK[0] * PPM) - cx, Math.round(VAK[1] * PPM) - cy);
  }
  visuals() { this.sync(); this.stuk.forEach((q, i) => { const vol = this.l.vol[i] === this.s.day, u = this.l.use[i] === 'hek' && this.bak(i) === i; q.bak[0].alpha = u && !vol ? 1 : 0; q.bak[1].alpha = u && vol ? 1 : 0; }); }

  // ---------- kopen ----------
  _betaal(n) { const g = this.g; if (this.s.coins < n) return false; this.s.coins -= n; g.sound.sfx('quest'); g.saver.soon(); return true; }
  _klaar(text, xp) { const g = this.g; g._applyVisuals(); g.hud.menus.close(); g._confetti(); g.hud.say(text); g._gain(xp); }
  koop(i) {
    const eerste = !this.any; if (!this.mag || !this.kan(i) || !this._betaal(this.prijs)) return; this.l.own[i] = this.s.day; this._pasOp();
    this._klaar(eerste ? 'Je eerste eigen stuk weiland! Naast de perenboom zit nu een opening in de schutting. In de winkel kies je bij Grond wat erop komt.' : 'Weer een stukje grond erbij! In de winkel kies je bij Grond wat erop komt.', 40);
  }
  bouw(i, k) { const q = DOEL[k]; if (!this.l.own[i] || this.l.use[i] || !this._betaal(this.g.score.price(q.price))) return; this.l.use[i] = k; this.l.honing[i] = 0;
    const w = this.groep(i); if (w.some((n) => this.l.vol[n] === this.s.day)) for (const n of w) this.l.vol[n] = this.s.day; this._klaar(w.length > 1 ? `Het hek is opgeschoven! Je hebt nu één grote wei, met plek voor ${w.length * VOL} dieren.` : q.done, 20); this._pasOp(); }
  dier(i, k) {
    const q = DIER[k], vrij = [i, ...this.groep(i)].find((n) => this.l.use[n] === 'hek' && this.bij(n).length < VOL); if (vrij === undefined || !this._betaal(this.g.score.price(q.price))) return;
    const naam = q.namen.find((n) => !this.l.dieren.some((d) => d.n === n)) || q.namen[0]; this.l.dieren.push({ k, n: naam, p: vrij, d: 0, r: 0, a: 0 }); this.g.sound.sfx(k);
    this._klaar(`${naam} is er! ${this.l.vol[i] === this.s.day ? '' : 'Vul elke dag de voerbak in de wei, dan gaat het goed.'}`.trim(), 30);
  }
  leeg(i) { // alles van het stukje af; dieren gaan voor de halve prijs terug naar de boer
    const g = this.g, l = this.l, rest = this.groep(i).filter((n) => BUREN[i].includes(n)), plek = rest.flatMap((n) => Array(VOL - this.bij(n).length).fill(n)), blijft = this.bij(i).slice(0, plek.length), dieren = this.bij(i).slice(plek.length), terug = dieren.reduce((a, d) => a + DIER[d.k].price / 2, 0), weer = () => { g.hud.menus.shop('land'); g.hud.menus.view.plot = i; g.hud.menus.draw(); };
    g.hud.menus.ask(`${DOEL[l.use[i]].name} weghalen? Wat je ervoor betaald hebt, krijg je niet terug.${dieren.length ? ` ${dieren.map((d) => d.n).join(' en ')} ${dieren.length > 1 ? 'gaan' : 'gaat'} naar een andere boer, voor ${terug} munten.` : ''}${blijft.length ? ` ${blijft.map((d) => d.n).join(' en ')} ${blijft.length > 1 ? 'verhuizen' : 'verhuist'} naar het stuk ernaast.` : ''}`, [{ label: 'Laten staan', fn: weer }, { label: 'Weghalen', fn: () => {
      blijft.forEach((d, n) => { d.p = plek[n]; }); l.dieren = l.dieren.filter((d) => d.p !== i); this.s.coins += terug; if (l.use[i] === 'moestuin') { const [x, y, w, h] = STUK[i].bed; for (const [k, t] of g.farm.tiles) if (t.tx >= x && t.tx < x + w && t.ty >= y && t.ty < y + h) g.farm.tiles.delete(k); }
      l.use[i] = ''; g._applyVisuals(); this._pasOp(); g.saver.soon(); weer();
    } }]);
  }
  _pasOp() { const p = this.g.player, f = this.f, g = this.g; if (g.floorIdx !== TUIN || g._fits(f, p.x, p.y)) return; p.x = 26.85 * PPM; p.y = 27.8 * PPM; } // staat Frans ineens in een hek of een vijver, dan zet hij een stap opzij

  // ---------- elke dag ----------
  night() {
    const l = this.l, day = this.s.day; for (const d of l.dieren) { const q = DIER[d.k]; if (l.vol[d.p] !== day || d.r) continue; d.d++; if (d.d >= q.dagen) { d.d = 0; d.r = 1; } }
    if (!isWinter()) l.use.forEach((u, i) => { if (u === 'bijen' && l.honing[i] < 2) l.honing[i]++; });
  }
  chores() { const w = [0, 1, 2, 3].filter((i) => this.bij(i).length); return w.length ? [{ label: 'Dieren in de wei voeren', done: w.every((i) => this.l.vol[i] === this.s.day) }] : []; }
  _pak(k, n, x, y) { const g = this.g, s = this.s; s.bag[k] = (s.bag[k] || 0) + n; for (let i = 0; i < n; i++) g.particles.push({ x: x - 8 + i * 9, y: y - 30, vx: 0, vy: -20, t: 1, img: g.prodImgs[k] }); g.sound.sfx('pop'); }
  // melken en scheren duren even, en het dier blijft daarvoor staan
  _oogst(d, a) {
    const g = this.g, s = this.s, p = g.player, q = DIER[d.k], melk = q.doe === 'melken'; p.dir = Math.abs(a.x - p.x) > Math.abs(a.y - p.y) ? (a.x > p.x ? 'right' : 'left') : a.y > p.y ? 'down' : 'up'; this.bezig = { d, melk };
    const klaar = () => { this.bezig = null; d.r = 0; this._pak(q.geeft, q.n, a.x, a.y); s.happy = Math.min(100, s.happy + 3); g._gain(5); g.hud.msg(melk ? (q.n > 1 ? `${d.n} geeft ${q.n} flessen verse melk.` : `${d.n} geeft een fles verse melk.`) : q.doe === 'scheren' ? `${d.n} is geschoren. Wat een berg wol!` : `${d.n} heeft een truffel gevonden!`, 2.5); g.prog.ev('melk', 1, d.k); };
    if (q.doe === 'truffel') { klaar(); g.sound.sfx(d.k); return; } g._work(melk ? 3 : 2.2, melk ? 'melk' : 'scrub', 'hand', klaar);
  }
  actions(add) {
    const g = this.g, s = this.s, l = this.l; if (g.floorIdx !== TUIN) { for (const i of [0, 1, 2, 3]) if (this.bij(i).length && l.vol[i] !== s.day) add(TUIN, [this.stuk[i].mx, this.stuk[this.bak(i)].r[1] + 1.4], 0, 'Dieren voeren', () => {}); return; }
    const winkelen = (i) => () => { g.hud.menus.shop('land'); g.hud.menus.view.plot = i; g.hud.menus.draw(); };
    if (!this.any) { add(TUIN, [21.9, 26.6], 1.6, 'Bordje lezen', winkelen(0)); return; }
    this.stuk.forEach((q, i) => {
      if (!l.own[i]) { if (this.kan(i)) add(TUIN, q.koop, 1.5, 'Te koop', winkelen(i)); return; } const u = l.use[i], bak = u === 'hek' && this.bak(i) === i, honger = bak && this.kudde(i).some((d) => l.vol[d.p] !== s.day);
      if (!u) add(TUIN, [q.mx, q.my], 1.6, 'Iets neerzetten', winkelen(i));
      if (honger) add(TUIN, [q.mx, q.r[1] + 1.2], 1.1, 'Dieren voeren', () => g._work(0.9, 'dust', 'hand', () => { for (const n of this.groep(i)) l.vol[n] = s.day; const kan = this.kudde(i); g.sound.sfx(kan[0].k); g._applyVisuals(); g._choreDone(kan.length > 2 ? 'Alle dieren smullen ervan.' : kan.length > 1 ? `${kan.map((d) => d.n).join(' en ')} smullen ervan.` : `${kan[0].n} smult ervan.`, 'voer'); }));
      if (bak && !this.kudde(i).length) add(TUIN, [q.mx, q.r[1] + 1.2], 1.1, 'Dier kiezen', winkelen(i));
      if (u === 'bijen') add(TUIN, [q.mx, q.my + 0.4], 1.5, l.honing[i] >= 2 ? 'Honing pakken' : 'Bijen bekijken', () => { if (l.honing[i] >= 2) { l.honing[i] = 0; this._pak('honing', 1, q.mx * PPM, q.my * PPM); g._gain(4); g.hud.msg('Een pot honing van je eigen bijen!', 2.5); g.prog.ev('honing'); } else g.hud.msg(isWinter() ? 'De bijen houden winterslaap. In de lente gaan ze weer aan de slag.' : 'Zoem! Ze zijn druk bezig. Nog even geduld, dan is er honing.', 3); });
      if (u === 'vijver') add(TUIN, [q.mx, q.my + 0.7], 1.0, 'Op de steiger zitten', () => { const eerst = !s.today.steiger; s.today.steiger = 1; g.hud.msg(STEIGER[(s.day + (this.rust = (this.rust || 0) + 1)) % STEIGER.length], 4); g.player.dir = 'up'; g.player.sit = true; g.sound.sfx('water'); g.busy = 4; g.busyTool = null; g._busyDone = () => { g.player.sit = false; g._hearts(g.player.x, g.player.y - 34); s.happy = Math.min(100, s.happy + (eerst ? 10 : 1)); if (eerst) { s.energy = Math.min(100, s.energy + 15); g._gain(3); } }; });
    });
    for (const d of l.dieren) {
      const a = this.plek(d), at = [a.x / PPM, a.y / PPM - 0.25], q = DIER[d.k];
      if (d.r) add(TUIN, at, 1.5, q.doe === 'truffel' ? 'Truffel pakken' : `${d.n} ${q.doe}`, () => this._oogst(d, a), 'hand');
      else if (d.a !== s.day) add(TUIN, at, 1.3, `${d.n} aaien`, () => { d.a = s.day; s.happy = Math.min(100, s.happy + 2); g.sound.sfx(d.k); g._hearts(a.x, a.y - 26); g.hud.msg(`${d.n} ${ZEGT[d.k]}.`, 2); g._gain(2); g.prog.ev('aai'); });
    }
  }
  // ---------- rondlopen in de wei ----------
  plek(d) { let a = this.loop.get(d); if (!a) { const q = this.stuk[d.p], n = this.bij(d.p).indexOf(d); a = { x: (q.mx + (n ? 0.5 : -0.5)) * PPM, y: (q.r[1] + (n ? 3.9 : 2.4)) * PPM, tx: 0, ty: 0, p: d.p, t: Math.random() * 9, wait: 1 + Math.random() * 3, eet: 0, om: !!n, u: 0 }; this.loop.set(d, a); } return a; }
  update(dt) {
    const g = this.g, l = this.l, p = g.player, h = this.s.time / 60; if (g.phase !== 'play') return; this._vertel(dt);
    if (this.peer && this.any) { const x = p.x / PPM, y = p.y / PPM, onder = g.floorIdx === TUIN && x > 18.4 && x < 23.2 && y > 21 && y < 26.9; this.peer.alpha += ((onder ? 0.55 : 1) - this.peer.alpha) * Math.min(1, dt * 8); }
    if (g.floorIdx !== TUIN) return;
    for (const q of this.poorten || []) { const near = Math.hypot(p.x / PPM - q.at[0], p.y / PPM - q.at[1]) < 1.5; q.poort[0].alpha = near ? 0 : 1; q.poort[1].alpha = near ? 1 : 0; }
    this.nacht = h >= 20.5 || h < 6; this._sproei(dt, h);
    for (const d of l.dieren) {
      const a = this.plek(d), w = DIER[d.k].w; a.t += dt; a.gaat = false; if (this.nacht || (this.bezig && this.bezig.d === d)) { a.eet = 0; continue; }
      if (Math.hypot(p.x - a.x, p.y - a.y) < 30) { a.eet = 0; a.wait = Math.max(a.wait, 0.6); continue; } // Frans is vlakbij: even blijven staan
      if (a.eet > 0) { a.eet -= dt; continue; } if (a.wait > 0) { a.wait -= dt; if (a.wait <= 0 && Math.random() < 0.6) a.eet = 2 + Math.random() * 3; continue; }
      if (!a.tx) this._doel(d, a, w);
      const dx = a.tx - a.x, dy = a.ty - a.y, m = Math.hypot(dx, dy); if (m < 2) { a.tx = 0; a.wait = 1.5 + Math.random() * 4; continue; } a.x += (dx / m) * 9 * dt; a.y += (dy / m) * 9 * dt; a.u += dt; a.gaat = true; if (Math.abs(dx) > 3) a.om = dx < 0;
    }
    if (this.bezig && this.bezig.melk && g.busy > 0) { const a = this.plek(this.bezig.d); this.tik = (this.tik || 0) - dt; if (this.tik <= 0) { this.tik = 0.42; g.sound.sfx('melk'); for (let i = 0; i < 3; i++) g.particles.push({ x: a.x - 3 + i, y: a.y - 8, vx: 0, vy: 26, t: 0.14, c: '#ffffff' }); } }
  }
  // 's ochtends, en als hij net is neergezet: de arm draait en het water valt over het hele bed
  _sproei(dt, h) {
    const i = this.sproeier, g = this.g; this.spuit = Math.max(0, (this.spuit || 0) - dt); if (i < 0) return; const e = this.sproei[i], aan = this.spuit > 0 || (h >= 6 && h < 10 && !g.weather.raining);
    e.img = this.sproeiers[aan ? Math.floor(g.t * 9) % 4 : 0]; this.nat = aan ? (this.nat || 0) + dt * 55 : 0;
    for (; this.nat >= 1; this.nat--) { const [x, y, w, d] = STUK[i].bed, T = 0.75, sx = e.x + 10, sy = e.y + 4, tx = (x + Math.random() * w) * PPM, ty = (y + Math.random() * d) * PPM; g.particles.push({ x: sx, y: sy, vx: (tx - sx) / T, vy: (ty - sy) / T - ZWAAR * T / 2, t: T, c: Math.random() < 0.5 ? '#d0f0ff' : '#8ac8ff' }); }
  }
  // een nieuw plekje om heen te lopen: in dit stuk wei of in een stuk dat ertegenaan ligt, en liever niet bovenop een ander dier
  _doel(d, a, w) {
    const buren = BUREN[a.p].filter((n) => this.l.use[n] === 'hek'), anders = this.l.dieren.filter((o) => o !== d).map((o) => this.plek(o));
    for (let k = 0; k < 8; k++) {
      const n = buren.length && Math.random() < 0.45 ? buren[Math.floor(Math.random() * buren.length)] : a.p, r = this.stuk[n].r, hoog = this.bak(n) === n ? 2.1 : 1, laag = n < 2 && this.l.use[n + 2] === 'hek' ? 4.7 : 4.1; // niet verstopt achter het hek aan de voorkant
      const x = r[0] * PPM + w + 5 + Math.random() * ((r[2] - r[0]) * PPM - 2 * w - 10), y = (r[1] + hoog + Math.random() * (laag - hoog)) * PPM;
      if (k < 7 && anders.some((o) => (Math.abs(o.x - x) < 28 && Math.abs(o.y - y) < 14) || (o.tx && Math.abs(o.tx - x) < 28 && Math.abs(o.ty - y) < 14))) continue;
      if (k === 7 && anders.some((o) => Math.abs(o.x - x) < 20 && Math.abs(o.y - y) < 10)) { a.wait = 2; a.tx = a.x; a.ty = a.y; return; }
      a.tx = x; a.ty = y; a.p = n; return;
    }
  }
  // een keer vertellen dat het weiland te koop is, en dat je er genoeg voor hebt
  _vertel(dt) {
    this.w = (this.w || 0) + dt; if (this.w < 2) return; this.w = 0; const g = this.g, l = this.l; if (this.any || !this.mag || this.nacht || !g.regina._calm()) return;
    if (!l.told) { l.told = 1; g.sound.sfx('quest'); g.hud.say(`Boer Henk: Dat weiland naast je tuin mag weg. Normaal verkoop ik alleen aan mensen van hier. Maar goed, je was op het buurtfeest.\nHet eerste stukje kost ${this.prijs} munten. Kijk in de winkel bij Grond.`); g.saver.soon(); } else if (l.told === 1 && this.s.coins >= this.prijs) { l.told = 2; g.sound.sfx('coin'); g.hud.say('Je hebt genoeg gespaard voor een stukje weiland!\nKijk in de winkel bij Grond. Of spaar nog even door.'); }
  }
  actors(cx, cy) {
    const out = [], g = this.g; if (g.floorIdx !== TUIN) return out;
    for (const d of this.l.dieren) {
      const a = this.plek(d), stand = this.nacht ? 'lig' : a.eet > 0 ? 'eet' : a.gaat ? ['loop0', 'loop1', 'loop2', 'loop1'][Math.floor(a.u * 5) % 4] : 'sta', img = this.beeld[`${d.k === 'schaap' && !d.r && d.d < 2 ? 'kaal' : d.k}-${stand}`][a.om ? 1 : 0], x = Math.round(a.x - img.width / 2), y = Math.round(a.y - img.height + 1);
      out.push({ base: a.y, sh: { img, x, y }, drawFn: (c) => {
        c.fillStyle = 'rgba(20,30,10,0.28)'; c.fillRect(x + 6 - cx, Math.round(a.y) - 2 - cy, img.width - 12, 2); c.drawImage(img, x - cx, y - cy);
        if (d.r && !this.nacht && !(this.bezig && this.bezig.d === d)) { const bx = Math.round(a.x) - 12 - cx, by = y - 21 - cy + Math.round(Math.sin(g.t * 3 + a.x) * 1.5); c.drawImage(this.wolkje, bx, by); c.drawImage(g.prodImgs[DIER[d.k].geeft], bx + 3, by + 2); }
      } });
      if (this.bezig && this.bezig.d === d && this.bezig.melk) { const e = this.beeld.emmer[0]; out.push({ base: a.y + 1, drawFn: (c) => c.drawImage(e, Math.round(a.x) - (a.om ? -1 : 10) - cx, Math.round(a.y) - 10 - cy) }); }
    }
    this.stuk.forEach((q, i) => { if (this.l.use[i] !== 'bijen') return; const x = q.mx * PPM - cx, y = q.my * PPM - cy;
      if (!isWinter() && !this.nacht) out.push({ base: q.my * PPM + 30, drawFn: (c) => { for (let k = 0; k < 7; k++) { const t = g.t * (0.7 + k * 0.11) + k * 2.3, bx = Math.round(x + Math.sin(t) * (12 + k * 3)), by = Math.round(y - 8 + Math.cos(t * 1.7) * 11 + k); c.fillStyle = '#f8c838'; c.fillRect(bx, by, 2, 1); c.fillStyle = '#1c1626'; c.fillRect(bx + 1, by, 1, 1); if (Math.floor(g.t * 20 + k) % 2) { c.fillStyle = '#eef6ff'; c.fillRect(bx, by - 1, 1, 1); } } } });
      if (this.l.honing[i] >= 2) out.push({ base: q.my * PPM + 31, drawFn: (c) => { const by = Math.round(y - 42 + Math.sin(g.t * 3) * 1.5); c.drawImage(this.wolkje, Math.round(x) - 12, by); c.drawImage(g.prodImgs.honing, Math.round(x) - 9, by + 2); } }); });
    return out;
  }

  // ---------- het tabblad in de winkel ----------
  // het kaartje: je eigen tuin en het weiland van boven, zoals het er nu echt uitziet, met het gekozen stukje omlijnd
  kaart(i) {
    const g = this.g, f = this.f, X = 12.6 * PPM | 0, Y = Math.round(24.6 * PPM), w = 310, h = 240, c = canvas(w, h), x = c.getContext('2d'), oud = [g.vw, g.vh]; [g.vw, g.vh] = [w, h];
    try { f.draw(x, X, Y, w, h, [...this.actors(X, Y), ...g.farm.actors(X, Y, w, h)]); } finally { [g.vw, g.vh] = oud; }
    const k = canvas(w / 2, h / 2), q = k.getContext('2d'); q.imageSmoothingEnabled = true; q.imageSmoothingQuality = 'high'; q.drawImage(c, 0, 0, w / 2, h / 2);
    const vlak = (n) => { const [a, b, d, e] = STUK[n].r; return [a * 8 - X / 2 - 1, b * 8 - Y / 2 - 1, (d - a) * 8 + 2, (e - b) * 8 + 2].map(Math.round); }, rand = (r, n, kleur) => { q.fillStyle = kleur; const [a, b, d, e] = r; q.fillRect(a, b, d, n); q.fillRect(a, b + e - n, d, n); q.fillRect(a, b, n, e); q.fillRect(a + d - n, b, n, e); };
    STUK.forEach((_, n) => { const r = vlak(n); if (this.l.own[n]) return; q.fillStyle = this.kan(n) ? 'rgba(255,244,200,0.3)' : 'rgba(30,20,30,0.5)'; q.fillRect(...r); rand(r, 1, this.kan(n) ? '#fff4d0' : '#4a3a3a'); });
    const [a, b, d, e] = vlak(i), W2 = w / 2, H2 = h / 2; q.fillStyle = 'rgba(24,16,40,0.38)'; q.fillRect(0, 0, W2, b); q.fillRect(0, b + e, W2, H2); q.fillRect(0, b, a, e); q.fillRect(a + d, b, W2, e); // de rest wat donkerder, dan springt het gekozen stukje eruit
    rand([a - 3, b - 3, d + 5, e + 6], 5, '#5a1810'); rand([a - 2, b - 2, d + 3, e + 4], 3, '#ffd848'); return k.toDataURL();
  }
  card(m) {
    const v = m.view, l = this.l, s = this.s, g = this.g, i = v.plot ??= Math.max(0, l.own.findIndex((o, n) => o && !l.use[n])), own = l.own[i], u = l.use[i], groep = this.groep(i), hier = this.kudde(i), plek = groep.length * VOL, kan = this.kan(i), naast = BUREN[i].some((n) => l.use[n] === 'hek'), wei = u === 'hek' || !own, L = wei ? DIER : DOEL, opts = !u || wei ? Object.keys(L) : [], k = opts.includes(m.sel) ? m.sel : '';
    const vak = (a, im, txt, cls) => `<button class="sl ${cls}" style="width:calc(var(--u)*50);height:calc(var(--u)*44);flex-direction:column;justify-content:space-evenly" data-a="land:${a}"><img style="width:calc(var(--u)*30);height:calc(var(--u)*30)" src="${im}">${txt}</button>`, grid = (h) => `<div class="grid" style="grid-template-columns:repeat(4, calc(var(--u)*50));gap:calc(var(--u)*3) calc(var(--u)*4)">${h}</div>`, prijs = (q) => g.score.price(q.price);
    const top = NAMEN.map((n, q) => vak(`p${q}`, winkel(l.own[q] ? (this.bij(q)[0] || {}).k || l.use[q] || 'grond' : 'grond'), l.own[q] ? `<span class="good" style="white-space:nowrap">${l.use[q] ? 'Van jou' : 'Nog leeg'}</span>` : !this.mag ? `${m.slotje()}<span>Later</span>` : this.kan(q) ? m.coin(this.prijs) : `${m.slotje()}<span style="white-space:nowrap">Nog niet</span>`, `${q === i ? 'on' : ''} ${l.own[q] ? '' : 'poor'}`)).join('');
    const onder = opts.map((q) => vak(q, winkel(q), m.coin(prijs(L[q])), `${q === k ? 'on' : ''} ${own ? '' : 'poor'}`)).join(''), spaar = (n, label, a) => `<div class="row" style="align-self:stretch"><div class="bar"><i style="width:${Math.min(100, (s.coins / n) * 100)}%"></i><span>${Math.min(s.coins, n)} / ${n}</span></div></div>${m.btn(s.coins < n ? `Nog ${n - s.coins} sparen` : `${label} ${m.coin(n)}`, a, { go: true, off: s.coins < n })}`;
    let kop = NAMEN[i], pic = '', tekst, knop = '';
    if (k) { kop = L[k].name; pic = winkel(k); tekst = k === 'hek' && naast ? `Het hek van de wei ernaast schuift op. Samen wordt het één grote wei.` : L[k].text; knop = !own ? '<small>Hiervoor heb je eerst een stukje grond met een houten hekje nodig.</small>' : wei && hier.length >= plek ? '<small>Deze wei is vol.</small>' : spaar(prijs(L[k]), 'Kopen', 'land:koop'); }
    else if (!own) { tekst = !this.mag ? 'Boer Henk verkoopt pas als je op het buurtfeest was.' : kan ? 'Voor groente en graan, dieren, bijen of een vijver.' : `Dit grenst nog niet aan jouw grond. Koop eerst ${BUREN[i].filter((n) => this.kan(n)).map((n) => NAMEN[n].toLowerCase()).join(' of ')}.`; knop = this.mag && !kan ? '' : this.mag ? spaar(this.prijs, 'Kopen', 'land:koop') : `<div class="row" style="align-self:stretch"><div class="bar"><i style="width:${(s.quest.i / OPEN_NA) * 100}%"></i><span>Verhaal ${Math.min(s.quest.i, OPEN_NA)} / ${OPEN_NA}</span></div></div><small>Het eerste stukje kost ${this.prijs} munten.</small>`; }
    else if (!u) { tekst = 'Dit stukje is van jou. Kies hiernaast wat erop komt.'; }
    else { kop = u === 'hek' && groep.length > 1 ? `Grote wei` : DOEL[u].name; const namen = hier.map((d) => d.n); tekst = u === 'moestuin' && i === this.sproeier ? 'De sproeier staat hier. Deze moestuin krijgt elke ochtend vanzelf water.' : u === 'hek' ? (hier.length ? `Hier ${hier.length > 1 ? 'wonen' : 'woont'} ${namen.length > 1 ? `${namen.slice(0, -1).join(', ')} en ${namen.at(-1)}` : namen[0]}.` : 'De wei is nog leeg. Kies hiernaast een dier.') : DOEL[u].text; knop = `${u === 'moestuin' && this.sproeier >= 0 && i !== this.sproeier ? m.btn('Sproeier hier zetten', 'land:sproei', { go: true }) : ''}${m.btn('Weghalen', 'land:leeg')}`; }
    return m.frame(`<div class="body"><div><small>Het weiland naast je tuin</small>${grid(top)}<small style="margin-top:calc(var(--u)*2)">${!opts.length ? '&nbsp;' : !own ? 'Dieren voor later' : wei ? `Dieren voor in de wei (${hier.length} van ${plek})` : 'Wat komt er op dit stukje?'}</small>${opts.length ? grid(onder) : ''}</div><div class="side" style="gap:calc(var(--u)*2);padding-top:0"><div style="display:flex;align-items:center;gap:calc(var(--u)*4)"><div class="sl" style="width:calc(var(--u)*90);height:calc(var(--u)*70);padding:0;overflow:hidden"><img style="width:100%;height:100%" src="${this.kaart(i)}"></div>${pic ? `<div class="sl pic"><img src="${pic}"></div>` : ''}</div><h3>${kop}</h3><p class="grow">${tekst}</p>${knop}</div></div>`, { tabs: m.shopTabs(), on: 'land' });
  }
  klik(a, m) {
    const v = m.view, i = v.plot || 0; if (/^p\d$/.test(a)) { v.plot = +a[1]; m.sel = null; return m.draw(); } if (a === 'leeg') return this.leeg(i);
    if (a === 'sproei') { this.zetSproeier(i); const g = this.g; g._applyVisuals(); this._pasOp(); g.sound.sfx('water'); m.close(); g.hud.say('De sproeier staat nu bij deze moestuin.'); g.saver.soon(); return; }
    if (a === 'koop') { if (!this.l.own[i]) this.koop(i); else if (this.l.use[i] === 'hek') this.dier(i, m.sel); else this.bouw(i, m.sel); return m.view && m.draw(); }
    m.sel = m.sel === a ? null : a; return m.draw();
  }
}
