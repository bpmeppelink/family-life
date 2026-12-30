// De nacht. Om 22.00 uur luidt de kerkklok: bedtijd. De maan staat boven de tuin, en wie nog wakker is, maakt rare dingen mee.
// Elke nacht is er hooguit één grote gebeurtenis. Je kunt erop afgaan of gaan slapen, en wat je doet merk je dagen later nog.
// 's Ochtends kraait altijd de haan zodra de zon opkomt.
import { moon, halo, sceneLayers, rooster, wolf, lady, postman, bat, ring, silhouette, dith } from './nachtart.js';
import { canvas, PPM, vnoise, rng } from './pix.js';
import { RUN, COOP } from './chickens.js';
import { DOOR } from './doorbell.js';
import { weekDay, feast, sunHour, isWinter } from './kalender.js';
import { PASTOOR } from './portraits.js';
import { stayAway, away } from './bezoek.js';
import { Sound } from './sound.js';

const TUIN = 0, HUIS = 2, BED = 22 * 60, MID = 24 * 60;
const HEDGES = [[8.9, 26.4], [8.8, 31.5], [21.3, 29.6], [21.2, 36.4], [17.4, 44.2], [8.7, 38.2]]; // hier gluurt weleens iets tussen de bladeren
const RENPLEK = [[18.4, 28.6], [16.4, 31.6], [12.8, 29.4], [12.6, 35.6], [15.9, 25.4], [12.5, 25.4], [12.9, 40]];
const POST = [12.9, 43.8], LADY = [[18.4, 28.6], [16.4, 31.6], [12.8, 29.4], [12.6, 35.6]];
const pick = (l) => l[Math.floor(Math.random() * l.length)], clamp = (v) => Math.max(0, Math.min(1, v)), full = (day) => weekDay(day) === 7;
const PHASE = [null, [0.8, false], [0.6, false], [0.4, false], [0.4, true], [0.6, true], [0.8, true], [1, true]]; // elke week een keer volle maan, op de laatste dag

const css = `#l2bed { grid-column: 1 / 3; justify-self: end; display: none; margin-top: calc(var(--u) * 2); padding: 0 calc(var(--u) * 5); background: #18204c; border: var(--u) solid #a8bcf8; color: #e8eeff; font-size: calc(var(--u) * 11); line-height: 1.3; animation: l2bed 1.8s steps(2) infinite; } #l2bed.show { display: block; } #l2clock:has(#l2bed.show) ~ #l2saved { top: calc(1.5vh + var(--u) * 97); }
@keyframes l2bed { 50% { background: #34448c; } }`;

export class Nacht {
  constructor(game) { this.g = game; this.k = 0; this.t = 0; this.prints = []; this.bats = []; this.eyes = []; this.owl = 6; this.krekel = 0; }
  get s() { return (this.g.state.nacht ||= { gezien: [] }); }
  get d() { return this.g.drama; }
  get live() { const l = this.d.live; return l && l.nacht ? l : null; }
  get laat() { const t = this.g.state.time; return t >= BED || t < 5 * 60; }
  // na tienen is het buiten stil: geen vrolijke muziek
  get stil() { return !!this.kijk || !!this.live || (this.laat && this.g.floorIdx === TUIN); }
  get bevroren() { return !!this.kijk || !!(this.live && this.live.klok); } // de klok staat stil
  // gebeten door de wolf: 's nachts ben je sneller
  get speed() { return this.laat && this.d.knows('wolf') === 'ja' ? 1.25 : 1; }
  get losseSchaduw() { return (this.s.los || 0) >= this.g.state.day || !!(this.live && this.live.id === 'schaduw'); }

  // ---------- elke tel ----------
  update(dt) {
    const g = this.g, s = g.state, n = this.s, w = g.weather, h = s.time / 60; this.t += dt; this.h = h;
    if (this._st !== s) { this._st = s; this.kijk = null; this.lok = null; this.haan = null; }
    const dark = h > 12 ? g.sky.dark : 0; this.k += Math.max(-dt * 0.5, Math.min(dt * 0.5, clamp((dark - 0.5) * 3) * (1 - 0.9 * Math.max(w.over, w.k)) - this.k));
    if (g.sound) g.sound.donker = this.laat; this.sign();
    if (this.kijk) { this.kijk.t += dt; if (this.kijk.t > this.kijk.len) this.look(false); return; }
    if (g._sleeping) return; this.cock(dt); if (g.phase !== 'play') return;
    const out = g.floorIdx === TUIN; if (this.laat) this.ambient(dt, out); if (g._switching || h < 22) return;
    const calm = this.d.calm;
    if (n.teken !== s.day && calm) { n.teken = s.day; if (h < 23.6) { this.look(true); return; } }
    if (!calm || n.dag === s.day || s.quest.i < 1 || (this.d.s.brief && !this.d.s.brief.klaar)) return;
    const id = this.today(), E = NIGHTS[id]; if (!id || s.time < E.at(s.day)) return;
    if (!this.lok) { this.lok = id; g.saver.now(); if (E.binnen || out) { this.go(id); return; } g.sound.nacht(E.geluid); g.hud.msg(E.lok, 2); return; }
    if (out) this.go(id);
  }
  // je sliep tot twee uur 's nachts: ook als er vanavond al iets was, kan er nu nog iets gebeuren
  wakker() { const n = this.s, s = this.g.state; n.teken = s.day; if (n.dag === s.day) { n.dag = null; n.tweede = s.day; this._dag = null; this.lok = null; } this.d.wait = 5; }
  go(id) { this.lok = null; this.s.nu = id; NIGHTS[id].start(this, this.g, this.d); }
  // welke nacht wordt het? Eerst alles een keer, daarna door elkaar. Bij volle maan komt de wolf.
  today() {
    const s = this.g.state, n = this.s, can = (id) => NIGHTS[id].can(this.g, this) && !(NIGHTS[id].once && n.gezien.includes(id)); if (this._dag === s.day && this._id && can(this._id)) return this._id;
    this._dag = s.day; if (full(s.day) && n.tweede !== s.day && !feast(s.day) && can('wolf')) return (this._id = 'wolf');
    const all = Object.keys(NIGHTS).filter((id) => id !== 'wolf' && can(id)), r = rng(s.day * 389 + 11), oud = n.gezien.filter((id) => all.includes(id)); r(); // wat het langst geleden is, komt het eerst terug
    return (this._id = all.find((id) => !n.gezien.includes(id)) || oud[Math.floor(r() * Math.min(2, oud.length))]);
  }
  // live = er is iets aan de hand; zolang dat zo is, houdt de rest van het dorp zich stil
  begin(id, live) { this.d.live = Object.assign(live, { id, nacht: true }); this.g.regina.offer = null; this.g.pat.offer = null; }
  end() { const n = this.s, id = n.nu; if (id) n.gezien = [...n.gezien.filter((q) => q !== id), id]; n.nu = null; n.dag = this.g.state.day; this.d.live = null; this.d.wait = 8; this.g.saver.soon(); }

  // ---------- het teken: de klok slaat tien en de maan komt op ----------
  look(on) {
    const g = this.g; if (on) { this.kijk = { t: 0, len: this.s.keer ? 5 : 8 }; this.s.keer = (this.s.keer || 0) + 1; g._switching = true; g.hud.hideMsg(); g.hud.setPlaying(false); g.sound.slag(10); addEventListener('pointerdown', this.tap ||= () => { if (this.kijk && this.kijk.t > 0.7) this.look(false); }); return; }
    if (!this.kijk) return; this.kijk = null; removeEventListener('pointerdown', this.tap); g._switching = false; g.hud.setPlaying(true); this.wijs = 40; this.gaap = 3; g.sound.nacht('gaap'); this.d.wait = Math.max(this.d.wait, 5);
    g.hud.msg(g.state.chores.bed ? 'Hans gaapt. Bedtijd! Je bed is nog niet opgemaakt.' : 'Hans gaapt. Bedtijd!', 2);
  }
  sign() {
    const g = this.g; if (!this.el) { const st = document.createElement('style'); st.textContent = css; document.head.append(st); this.el = document.createElement('div'); this.el.id = 'l2bed'; this.el.textContent = 'Bedtijd'; g.hud.$('#l2clock').append(this.el); }
    const nu = g.state.today.nacht ? 'Nacht' : 'Bedtijd'; if (this.el.textContent !== nu) this.el.textContent = nu;
    const on = g.state.time >= BED && g.phase === 'play' && !g._sleeping; if (on !== this._on) { this._on = on; this.el.classList.toggle('show', on); }
  }
  // waar de pijl naar het bed naartoe wijst: alleen het eerste stukje
  get pijl() { return this.wijs > 0 && this.laat && !this.live; }

  // ---------- de haan ----------
  cock(dt) {
    const g = this.g, s = g.state, n = this.s, zon = sunHour(this.h); this.gaap = Math.max(0, (this.gaap || 0) - dt); this.wijs = Math.max(0, (this.wijs || 0) - dt);
    if (n.haan !== s.day && zon >= 6.5 && this.h < 9 && g.phase === 'play') { n.haan = s.day; this.haan = { t: 0, n: 0 }; }
    const q = this.haan; if (!q) return; q.t += dt; q.kraai = Math.max(0, (q.kraai || 0) - dt);
    if (q.n < 3 && q.t > 0.4 + q.n * 4.5) { q.n++; q.kraai = 1.7; g.sound.haan(g.floorIdx === TUIN ? 1 : 0.55); const p = g.player, out = g.floorIdx === TUIN; if (q.n < 3) g.particles.push({ x: out ? COOP.x * PPM : p.x, y: out ? (COOP.y - 3.4) * PPM : p.y - 46, vx: 0, vy: -7, t: 1.9, text: 'Kukelekuuu!', c: '#ffd868' }); }
    if (q.t > 40) this.haan = null;
  }

  // ---------- kleine rare dingen ----------
  ambient(dt, out) {
    const g = this.g, p = g.player; if (!g.sound) return; if (!out) { if ((this.kraak = (this.kraak ?? 25) - dt) < 0) { this.kraak = 40 + Math.random() * 40; g.sound.nacht('kraak'); } return; }
    if (g.weather.k < 0.2 && (this.owl -= dt) < 0) { this.owl = 14 + Math.random() * 16; g.sound.nacht('uil'); }
    if (g.weather.k < 0.2 && !isWinter() && (this.krekel -= dt) < 0) { this.krekel = 0.7 + Math.random() * 1.6; g.sound.nacht('krekel'); }
    // ogen in de heg, die dichtgaan als je dichterbij komt
    for (const e of this.eyes) { e.t -= dt; if (e.t > 0.3 && Math.hypot(e.x - p.x, e.y - p.y) < 34) e.t = 0.25; } this.eyes = this.eyes.filter((e) => e.t > 0);
    if (this.eyes.length < 2 && Math.random() < dt * 0.16) { const [x, y] = pick(HEDGES), X = x * PPM + Math.random() * 8 - 4, Y = y * PPM - 6; if (Math.hypot(X - p.x, Y - p.y) > 60 && !this.eyes.some((e) => Math.hypot(e.x - X, e.y - Y) < 40)) this.eyes.push({ x: X, y: Y, t: 5 + Math.random() * 5, c: pick(['#ffe860', '#ff6048', '#90ff90']) }); }
    // voetstappen in het gras, zonder iemand erboven
    if (!this.walk && Math.random() < dt * 0.022) { const l = Math.random() < 0.5; this.walk = { x: (l ? 13 : 18) * PPM, y: (28 + Math.random() * 3) * PPM, a: l ? 0.35 : Math.PI - 0.35, n: 0, t: 0 }; }
    const q = this.walk; if (q && (q.t -= dt) < 0) { q.t = 0.42; q.n++; q.x += Math.cos(q.a) * 9; q.y += Math.sin(q.a) * 9; const s = q.n % 2 ? 3 : -3; this.prints.push({ x: q.x - Math.sin(q.a) * s, y: q.y + Math.cos(q.a) * s, t: 7 }); if (Math.hypot(q.x - p.x, q.y - p.y) < 90) g.sound.step('grass'); if (q.n > 9) this.walk = null; }
    for (const f of this.prints) f.t -= dt; this.prints = this.prints.filter((f) => f.t > 0);
    if (!this.bats.length && this.k > 0.4 && Math.random() < dt * 0.05) { const y = 40 + Math.random() * 60; for (let i = 0; i < 4; i++) this.bats.push({ x: -20 - i * 17, y: y + (i % 2) * 14, v: 74 + i * 5, o: i * 1.7 }); }
    for (const b of this.bats) b.x += b.v * dt; this.bats = this.bats.filter((b) => b.x < g.vw + 30);
  }

  // ---------- slapen ----------
  // na het slapen: s.day is al de nieuwe dag, de nieuwe klusjes liggen klaar. Geeft regels tekst voor de ochtend terug.
  night() {
    const g = this.g, s = g.state, n = this.s, d = s.day - 1, out = [], c = s.chores, id = n.nu || (n.dag !== d ? this._id : null);
    if (n.dag !== d && id && this._dag === d && (n.nu || (this.lok && this.lok === id) || d % 2) && this.h >= 20 && s.quest.i >= 1) out.push(NIGHTS[id].gemist(g)); // je sliep erdoorheen
    if (n.schade) { n.schade = 0; s.eggs = 0; }
    n.nu = null; this.lok = null; this._id = null; this.haan = null; this.eyes = []; this.prints = []; this.walk = null; this.bats = [];
    if (n.gast >= s.day) { s.energy = Math.min(s.energy, 70); c.dust.push(...g._makeDust(4, s.day + 500)); c.dust0 = c.dust.length; out.push('Je hebt slecht geslapen. Er lag de hele nacht iemand naast je. Het kussen is nog nat.'); }
    if (n.los >= s.day) { s.energy = Math.min(s.energy, 80); out.push('Je hebt nog steeds geen schaduw. Je voelt je wat dun vandaag.'); }
    if (n.ring >= s.day) { s.energy = Math.min(s.energy, 75); out.push('Om drie uur stond er iemand naast je bed. Ze wees naar de ring.'); }
    if (n.vrij >= s.day) { c.weeds = []; c.dishes = false; out.push('Het onkruid is weg en de afwas is klaar. Op de keukenmuur zwaait je schaduw naar je.'); }
    if (n.verkocht === d) { s.time = 9 * 60; out.push('Je wordt twee uur later wakker dan anders. Die uren zijn van iemand anders nu.'); }
    if (this.d.knows('wolf') === 'ja' && full(d)) { s.eggs = 0; out.push('Er zit modder onder je nagels. De kippen willen je niet aankijken en er zijn geen eieren.'); }
    return out;
  }

  // ---------- tekenen ----------
  // de figuren tussen de spullen in de tuin
  actors() {
    const g = this.g, out = []; if (g.floorIdx !== TUIN) return out; const cx = Math.floor(g.cam.x), cy = Math.floor(g.cam.y), t = this.t, l = this.live;
    const put = (im, x, y, { a = 1, flip = false, sh = true, dy = 0 } = {}) => out.push({ base: y, z: 1, sh: sh ? { img: im, x: x - im.width / 2, y: y - im.height } : null, drawFn: (c) => { const X = Math.round(x) - cx, Y = Math.round(y + dy) - cy; c.globalAlpha = a; if (flip) { c.save(); c.translate(X, 0); c.scale(-1, 1); c.drawImage(im, -(im.width >> 1), Y - im.height); c.restore(); } else c.drawImage(im, X - (im.width >> 1), Y - im.height); c.globalAlpha = 1; } });
    const q = this.haan; if (q) { const R = this.cocks ||= [rooster(0), rooster(1)], off = Math.max(0, q.t - 34), im = R[q.kraai > 0 || (off && Math.floor(t * 10) % 2) ? 1 : 0]; out.push({ base: COOP.y * PPM + 2, z: 2, drawFn: (c) => c.drawImage(im, Math.round(COOP.x * PPM - 10 + off * 46) - cx, Math.round(COOP.y * PPM - 52 - off * 40 + (q.kraai > 0 ? -1 : 0)) - cy) }); }
    if (!l) return out;
    if (l.id === 'wolf' && l.x !== undefined) { const W = this.wolves ||= [0, 1, 2, 3].map(wolf); put(W[l.run ? Math.floor(t * 11) % 4 : l.sta > 0 ? 2 : Math.floor(t * 6) % 4], l.x, l.y, { flip: l.flip }); }
    if (l.id === 'vrouw' && l.a > 0) { const L = this.ladies ||= [0, 1, 2, 3].map(lady); put(L[Math.floor(t * 4) % 4], l.at[0] * PPM, l.at[1] * PPM, { a: 0.82 * l.a, sh: false, dy: Math.round(Math.sin(t * 2) * 2) - 3 }); }
    if (l.id === 'post' && l.a > 0) { const P = this.posts ||= [postman(0), postman(1)]; put(P[Math.floor(t * 3) % 2], POST[0] * PPM, POST[1] * PPM, { a: l.a }); }
    if (l.id === 'schaduw') { const S = g.sheet, im = silhouette(l.go ? S[l.dir][Math.floor(t * 9) % S[l.dir].length] : S.downIdle); put(im, l.x, l.y, { a: 0.85, sh: false, dy: im.height - 32 }); out.push({ base: l.y + 0.1, z: 2, drawFn: (c) => { if (l.dir === 'up' && l.go) return; c.fillStyle = '#e8f0ff'; const X = Math.round(l.x) - cx, Y = Math.round(l.y) - cy - 20; c.fillRect(X - 3, Y, 2, 1); c.fillRect(X + 2, Y, 2, 1); } }); }
    if (l.id === 'licht' && l.up !== undefined) { const f = g.chickens.frames[l.hen.color][Math.floor(t * 12) % 2]; out.push({ base: l.y + 4, z: 3, drawFn: (c) => c.drawImage(f, Math.round(l.x + Math.sin(t * 5) * 2) - 7 - cx, Math.round(l.y - 12 - l.up) - cy) }); }
    return out;
  }
  // licht dat van de figuren zelf komt, zodat je ze in het donker goed ziet
  get lampen() {
    const l = this.live; if (!l) return []; const P = PPM;
    if (l.id === 'vrouw' && l.a > 0.3) return [[l.at[0] * P, l.at[1] * P - 16, 46, [84, 100, 150]]]; if (l.id === 'post' && l.a > 0.3) return [[POST[0] * P - 8, POST[1] * P - 12, 40, [90, 190, 220]]];
    if (l.id === 'wolf' && l.x !== undefined) return [[l.x, l.y - 10, 44, [110, 120, 170]]]; if (l.id === 'licht' && l.k > 0) return [[l.x, l.y - 14, 70, [120, 210, 180]]]; return [];
  }
  // maanlicht op de grond: zilveren vlekken tussen de schaduwen van de bladeren
  ground(ctx, cx, cy, W, H) {
    if (this.k > 0.03 && !this.g.sky.low) {
      const f = this.g.floors[TUIN]; if (!this.pool) { const c = this.pool = canvas(f.w, f.h), x = c.getContext('2d'); x.fillStyle = '#9cb8ff'; for (let b = 0; b < f.h; b++) for (let a = 0; a < f.w; a++) { const v = vnoise(a, b * 1.5, 34, 91) * 0.7 + vnoise(a, b * 1.5, 11, 92) * 0.3; if ((v - 0.5) * 5 > dith(a, b)) x.fillRect(a, b, 1, 1); } }
      const x0 = Math.max(0, cx), y0 = Math.max(0, cy), w = Math.min(W + 2, f.w - x0), h = Math.min(H + 2, f.h - y0); ctx.globalAlpha = (full(this.g.state.day) ? 0.3 : 0.2) * this.k; if (w > 0 && h > 0) ctx.drawImage(this.pool, x0, y0, w, h, x0 - cx, y0 - cy, w, h); ctx.globalAlpha = 1;
    }
    for (const q of this.prints) { ctx.fillStyle = `rgba(8,16,40,${0.6 * Math.min(1, q.t / 3)})`; ctx.fillRect(Math.round(q.x) - cx - 1, Math.round(q.y) - cy - 1, 3, 4); ctx.fillRect(Math.round(q.x) - cx, Math.round(q.y) - cy + 4, 2, 1); }
  }
  // over het licht heen: ogen, de bundel, vleermuizen en de maan zelf
  draw(ctx, cx, cy, W, H) {
    const g = this.g, t = this.t, l = this.live; if (this.kijk) return;
    if (g.floorIdx === TUIN) {
      for (const e of this.eyes) { if (t % 3.1 < 0.12) continue; const x = Math.round(e.x) - cx, y = Math.round(e.y) - cy; ctx.fillStyle = e.c; ctx.fillRect(x - 3, y, 2, 2); ctx.fillRect(x + 2, y, 2, 2); ctx.fillStyle = '#181018'; ctx.fillRect(x - 2, y, 1, 2); ctx.fillRect(x + 2, y, 1, 2); }
      if (l && l.id === 'licht' && l.k > 0) this.beam(ctx, l, cx, cy);
      if (l && l.klok) { ctx.fillStyle = 'rgba(70,110,130,0.3)'; ctx.fillRect(0, 0, W, H); }
      for (const b of this.bats) { const B = this.batImg ||= [bat(0), bat(1)]; ctx.drawImage(B[Math.floor(t * 12 + b.o) % 2], Math.round(b.x), Math.round(b.y + Math.sin(t * 4 + b.o) * 8)); }
      if (this.k > 0.02) this.moonSky(ctx, W, H);
    }
    if (this.gaap > 0) { const p = g.player; ctx.font = '10px "Jersey 15", monospace'; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; for (let i = 0; i < 3; i++) { const q = 3 - this.gaap - i * 0.5; if (q < 0 || q > 1.6) continue; const x = Math.round(p.x - cx + 9 + i * 4 + Math.sin(q * 4) * 2), y = Math.round(p.y - cy - 24 - q * 14); ctx.fillStyle = '#100c18'; ctx.fillText(i ? 'z' : 'Z', x + 1, y + 1); ctx.fillStyle = '#d8e4ff'; ctx.fillText(i ? 'z' : 'Z', x, y); } }
  }
  // een strook nachtlucht langs de bovenrand, met sterren en de maan, die in de loop van de nacht verschuift
  moonSky(ctx, W) {
    const h = 34, key = W; if (this.band?.w !== key) { const c = canvas(W, h), x = c.getContext('2d'); for (let b = 0; b < h; b++) for (let a = 0; a < W; a++) if ((1 - b / h) * 1.5 > dith(a, b)) { x.fillStyle = b / 18 < dith(a + 1, b + 2) ? '#0c1234' : '#141d4a'; x.fillRect(a, b, 1, 1); } const r = rng(5); this.band = { w: key, c, st: Array.from({ length: Math.round(W / 9) }, () => [Math.floor(r() * W), Math.floor(r() * 20), r() * 6]) }; }
    ctx.globalAlpha = 0.9 * this.k; ctx.drawImage(this.band.c, 0, 0); for (const [x, y, o] of this.band.st) { const q = Math.sin(this.t * 1.6 + o); ctx.fillStyle = q > 0.6 ? '#ffffff' : '#8c9cd8'; ctx.fillRect(x, y, 1, 1); }
    const day = this.g.state.day, [vol, was] = PHASE[weekDay(day)] || PHASE[7], r = vol === 1 ? 12 : 10, im = moon(r, vol, was), ha = halo(vol === 1 ? 52 : 40), u = clamp((this.g.state.time - 20 * 60) / 360), x = Math.round(W * (0.27 + 0.085 * u)), y = Math.round(20 - Math.sin(u * Math.PI) * 5);
    ctx.globalCompositeOperation = 'screen'; ctx.drawImage(ha, x - ha.width / 2, y - ha.height / 2); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = this.k; ctx.drawImage(im, x - r, y - r); ctx.globalAlpha = 1;
  }
  beam(ctx, l, cx, cy) {
    const x = Math.round(l.x) - cx, y = Math.round(l.y) - cy, top = Math.min(-4, y - 150), t = this.t; ctx.globalCompositeOperation = 'lighter';
    for (let b = Math.max(0, top); b < y; b++) { const u = (b - top) / (y - top), w = Math.round((5 + 21 * u) * l.k), s = Math.floor(b / 7 - t * 9) % 3 === 0; ctx.fillStyle = `rgba(${s ? '110,220,190' : '60,150,140'},${0.42 * l.k})`; ctx.fillRect(x - w, b, w * 2, 1); if (b % 2) { ctx.fillStyle = 'rgba(70,170,150,0.25)'; ctx.fillRect(x - w - 3, b, w * 2 + 6, 1); } }
    ctx.fillStyle = `rgba(120,240,200,${0.45 * l.k})`; for (let j = -7; j <= 7; j++) { const w = Math.round(26 * Math.sqrt(1 - (j * j) / 50)) || 0; ctx.fillRect(x - w, y + j, w * 2, 1); }
    ctx.globalCompositeOperation = 'source-over'; for (let i = 0; i < 9; i++) { const q = (t * 0.5 + i / 9) % 1; ctx.fillStyle = '#e8fff4'; ctx.fillRect(Math.round(x + Math.sin(i * 2.4 + t) * 14), Math.round(y - q * 120), 1, 2); }
  }
  // de maan boven Ezinge, om tien uur
  panorama(ctx, W, H) {
    const q = this.kijk; if (!q) return false; if (this.scene?.w !== W || this.scene.h !== H) this.scene = { w: W, h: H, ...sceneLayers(W, H) };
    const L = this.scene, day = this.g.state.day, [vol, was] = PHASE[weekDay(day)] || PHASE[7], R = Math.round(H * 0.13), u = 1 - (1 - clamp(q.t / (q.len * 0.7))) ** 2, mx = Math.round(W * 0.6), my = Math.round(L.hor - (L.hor - H * 0.27) * u);
    ctx.drawImage(L.sky, 0, 0); for (const [x, y, o, big] of L.stars) { const v = Math.sin(this.t * 2 + o); ctx.fillStyle = v > 0.3 ? '#ffffff' : '#8494d0'; ctx.fillRect(x, y, 1, 1); if (big && v > 0.6) { ctx.fillRect(x - 1, y, 3, 1); ctx.fillRect(x, y - 1, 1, 3); } }
    const ha = halo(R * 4), im = moon(R, vol, was); ctx.globalCompositeOperation = 'screen'; ctx.drawImage(ha, mx - ha.width / 2, my - ha.height / 2); ctx.globalCompositeOperation = 'source-over'; ctx.drawImage(im, mx - R, my - R);
    for (const [a, b, v] of [[0.1, 0.3, 5], [0.55, 0.42, -4], [0.75, 0.2, 3]]) { ctx.globalAlpha = 0.85; ctx.drawImage(L.cloud, Math.round(((a * W + q.t * v + W + 120) % (W + 120)) - 60), Math.round(b * H)); } ctx.globalAlpha = 1;
    ctx.drawImage(L.land, 0, 0); for (const [i, [x, y]] of [L.win, L.win2].entries()) { const on = q.t < q.len * (i ? 0.55 : 2); ctx.fillStyle = on ? '#ffc868' : '#182048'; ctx.fillRect(x, y, 9, 8); ctx.fillStyle = on ? '#fff0b0' : '#24305c'; ctx.fillRect(x, y, 4, 4); ctx.fillStyle = '#0a1024'; ctx.fillRect(x + 4, y, 1, 8); ctx.fillRect(x, y + 4, 9, 1); }
    for (let y = L.hor + 11; y < H; y += 2) { const w = Math.round(R * (0.5 + 0.5 * Math.abs(Math.sin(y * 0.9 + this.t * 2))) * u * vol); ctx.fillStyle = y % 4 ? '#c8d0f0' : '#7c8cc8'; ctx.fillRect(mx - w + Math.round(Math.sin(y + this.t * 3) * 2), y, w * 2, 1); }
    const X = Math.round(W * 0.3); ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; const txt = (s, y, px, c) => { ctx.font = `${px}px "Jersey 15", monospace`; ctx.fillStyle = '#060a1a'; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1]]) ctx.fillText(s, X + a, y + b); ctx.fillStyle = c; ctx.fillText(s, X, y); };
    if (q.t > 0.8) txt('22.00 uur', H - 25, 20, '#fff0b8'); if (q.t > 1.5) txt(full(day) ? 'Bedtijd, Hans. Het is volle maan.' : 'Bedtijd, Hans.', H - 9, 15, '#d8e4ff');
    const dim = Math.max(1 - q.t * 2.5, 1 - (q.len - q.t) * 2.5); if (dim > 0) { ctx.fillStyle = `rgba(4,6,20,${dim})`; ctx.fillRect(0, 0, W, H); } return true;
  }
}

// ================= de nachten =================
const at = (from, len) => (day) => { const r = rng(day * 733 + 19); r(); r(); return from * 60 + r() * len; };
const step = (l, tx, ty, v) => { const a = Math.atan2(ty - l.y, tx - l.x), q = Math.hypot(tx - l.x, ty - l.y); l.flip = tx < l.x; if (q < v) { l.x = tx; l.y = ty; return true; } l.x += Math.cos(a) * v; l.y += Math.sin(a) * v; return false; };
const henk = (g) => !!(g.state.henk || {}).met && !away(g.state, 'henk');

const NIGHTS = {
  // ---------- een licht boven de kippenren ----------
  licht: {
    at: at(22.35, 25), can: (g) => g.state.chickens.some(Boolean), geluid: 'zoem', lok: 'Buiten zoemt iets. Er schijnt groen licht over de tuin.',
    gemist: () => 'In het gras naast de kippenren zit een kring van platgedrukt gras. Hij is precies rond. De kippen zeggen niks.',
    start(n, g, d) {
      const s = g.state, i = s.chickens.findIndex(Boolean), hen = g.chickens.list[i], L = { hen, x: (RUN[0] + 0.7) * PPM, y: (RUN[1] + 2.4) * PPM, up: 8, k: 0, left: 1, max: 1 };
      g.sound.nacht('zoem'); n.begin('licht', L); L.snd = 2.5; L.text = () => (L.klaar ? '' : `${hen.name} zweeft weg! Pak haar poten!`); L.finds = () => (L.klaar || Math.hypot(L.x - g.player.x, L.y - g.player.y) < 60 ? [] : [/vasthouden$/]);
      L.update = (dt) => { L.k = L.klaar ? Math.max(0, L.k - dt) : Math.min(1, L.k + dt * 1.5); if (L.klaar) return; if ((L.snd -= dt) < 0) { L.snd = 2.5; g.sound.nacht('zoem'); } L.up += dt * 3.7; L.left = Math.max(0, 1 - L.up / 88); if (L.up >= 88) lost(); };
      L.actions = (add) => { if (!L.klaar) add(TUIN, [L.x / PPM, L.y / PPM], 1.7, `${hen.name} vasthouden`, () => g._work(0.45, 'cluck', 'hand', () => { L.up -= 17; if (L.up <= 0) won(); }), 'hand', true); };
      const won = () => { L.klaar = 1; L.up = 0; g.sound.sfx('quest'); d.happy(8); g._gain(15); d.ask(null, `Je hebt ${hen.name} vast. Het licht gaat niet weg. Het schuift langzaam naar jou toe.`, [
        { label: 'Zwaaien', fn: () => { d.fact('licht', 'vriend'); d.later(2, 'goudei'); d.say('Het licht knippert twee keer. Het lijkt wel terug te zwaaien. Dan is het weg, zonder geluid.'); n.end(); } },
        { label: 'Een klomp ernaar gooien', fn: () => { d.fact('licht', 'boos'); d.later(1, 'knop'); d.say('TINK! Hoog in de lucht gaat iets kapot. Het licht slingert weg over de kerk. Er valt iets in de sloot.'); n.end(); } }]); };
      const lost = () => { L.klaar = 1; delete L.up; s.chickens[i] = false; (n.s.weg ||= []).push(i); g._applyVisuals(); d.happy(-12); d.later(2, 'kipTerug'); g.sound.sfx('bad'); d.ask(null, `${hen.name} wordt een stipje, en dan een ster. Het licht gaat uit. Er dwarrelt één veer naar beneden.`, [{ label: `${hen.name}!`, fn: () => n.end() }]); };
    } },
  // ---------- iemand belt met de telefoon van Sabine ----------
  telefoon: {
    at: at(22.5, 30), can: () => true, binnen: true, gemist: () => 'Je telefoon heeft 14 gemiste oproepen. Allemaal van Sabine, allemaal om 3:00 uur. Zij weet van niks.',
    start(n, g, d) {
      const L = { left: 25, max: 25, kracht: 6 }; n.begin('telefoon', L); L.finds = () => (L.on ? [/^(Deur dichthouden|Naar de voordeur)/] : []); g.sound.sfx('app');
      const go = () => { L.on = 1; g.hud.msg('BONK. BONK. Er staat iemand bij de voordeur.', 2); };
      L.text = () => (!L.on ? '' : L.vast ? `Houd de deur dicht! ${'■'.repeat(Math.max(0, Math.ceil(L.kracht)))}` : `De klink beweegt! Nog ${Math.ceil(L.left)} tellen`);
      L.update = (dt) => {
        if (!L.on || L.klaar) return; L.left -= dt; L.bonk = (L.bonk ?? 2) - dt; if (L.bonk < 0) { L.bonk = L.vast ? 0.9 : 2.4; g.sound.nacht('bonk'); if (L.vast) { L.kracht -= Math.random() < 0.25 ? 2.6 : 1.3; if (L.kracht <= 0) { inn(); return; } } }
        if (L.left <= 0) (L.vast ? held : inn)();
      };
      L.actions = (add) => { if (!L.on || L.klaar) return; if (L.vast) add(HUIS, DOOR, 1.6, 'Deur dichthouden', () => g._work(0.22, 'hoe', null, () => { L.kracht = Math.min(6, L.kracht + 1); }), 'hand', true); else add(HUIS, DOOR, 1.6, 'Naar de voordeur', door, 'hand', true); };
      const door = () => { g.sound.sfx('app'); d.ask(null, 'Je hebt je hand op de klink. Dan trilt je telefoon.<br>"Welterusten schat! Ik heb nachtdienst, dus wacht niet op mij. Kusje, Sabine."<br>Aan de andere kant van de deur zegt iemand zacht: "Hans?"', [
        { label: 'De deur dichthouden', fn: () => { L.vast = 1; L.left = L.max = 12; g.hud.msg('Druk snel op A!', 2); } }, { label: 'Toch opendoen', fn: inn }]); };
      const held = () => { L.klaar = 1; g.sound.sfx('quest'); d.happy(10); g._gain(15); d.later(1, 'handen'); d.ask(null, 'Het bonken stopt. Je hoort natte voeten over het grind lopen. Eerst twee. Dan vier.', [{ label: 'Alle sloten dicht', fn: () => n.end() }]); };
      const inn = () => { L.klaar = 1; g.sound.nacht('kraak'); n.s.gast = g.state.day + 2; d.happy(-10); g.state.energy = Math.max(5, g.state.energy - 25); d.later(3, 'gastWeg'); d.weet('Sabine', 'Iemand belde jou met haar stem. Zij had nachtdienst.'); d.ask(null, 'De deur zwaait open. Er staat niemand. Maar op de mat verschijnen natte voetstappen. Ze lopen langs je heen. Naar de slaapkamer.', [{ label: 'O nee', fn: () => { d.say('Boven je kleren hangt nu een geur van slootwater. Je slaapt de komende nachten niet alleen.'); n.end(); } }]); };
      g.hud.menus.phone('Hans, ik sta voor de deur. Het is zo koud. Doe je open?', [
        { label: 'Sabine?! Ik kom eraan!', reply: 'Ja. Kom maar. Doe maar open. Doe maar open. Doe maar open.', fn: go }, { label: 'Jij bent hier toch niet?', reply: 'Ik ben er nu wel.', fn: go }, { label: 'Hoe heet onze kat?', reply: 'Hans.', fn: go }], 'Sabine');
    } },
  // ---------- je schaduw gaat ervandoor ----------
  schaduw: {
    at: at(22.4, 35), can: (g) => !g.weather.raining, geluid: 'fluister', lok: 'Buiten rent iemand door de tuin. Hij rent precies zoals jij.',
    gemist: (g) => { g.state.nacht.los = g.state.day; return 'Je staat in de zon, maar er ligt geen schaduw achter je. Hij is vannacht weggelopen. Morgen is hij vast weer terug.'; },
    start(n, g, d) {
      const p = g.player, f = g.floors[TUIN], L = { go: 0, dir: 'down', left: 50, max: 50, n: 0, a: 0 }; const spring = () => { const q = pick(RENPLEK.map((o) => [o, Math.hypot(o[0] * PPM - p.x, o[1] * PPM - p.y)]).sort((a, b) => b[1] - a[1]).slice(0, 4))[0]; L.x = q[0] * PPM; L.y = q[1] * PPM; L.rust = 0.7; L.kies = 0; }; spring(); g.sound.nacht('fluister'); n.begin('schaduw', L);
      L.text = () => (L.klaar ? '' : `Vang je schaduw! ${L.n}/3`); L.finds = () => (L.klaar || Math.hypot(L.x - p.x, L.y - p.y) < 90 ? [] : [[L.x / PPM, L.y / PPM]]);
      L.update = (dt) => {
        if (L.klaar) return; L.left -= dt; if (L.left <= 0) { lost(); return; } if (L.rust > 0) { L.rust -= dt; L.go = 0; if (L.rust <= 0) { L.ren = 1.3 + Math.random() * 0.7; L.kies = 0; } return; }
        L.ren -= dt; L.kies -= dt; if (L.ren <= 0) { L.rust = 1.15 - L.n * 0.12; return; } const v = 2.45 * PPM * dt;
        if (L.kies <= 0) { L.kies = 0.35; let best = -1e9; for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; let k = 0; while (k < 5 && g._fits(f, L.x + Math.cos(a) * 9 * (k + 1), L.y + Math.sin(a) * 9 * (k + 1))) k++; const q = Math.hypot(L.x + Math.cos(a) * 9 * k - p.x, L.y + Math.sin(a) * 9 * k - p.y) + k * 6 + Math.cos(a - L.a) * 8; if (k && q > best) { best = q; L.b = a; } } L.a = L.b ?? L.a; }
        const X = L.x + Math.cos(L.a) * v, Y = L.y + Math.sin(L.a) * v; if (g._fits(f, X, Y)) { L.x = X; L.y = Y; L.go = 1; L.dir = Math.abs(Math.cos(L.a)) > 0.7 ? (Math.cos(L.a) > 0 ? 'right' : 'left') : Math.sin(L.a) > 0 ? 'down' : 'up'; } else L.kies = 0;
      };
      L.actions = (add) => { if (!L.klaar && Math.hypot(L.x - p.x, L.y - p.y) < 28) add(TUIN, [p.x / PPM, p.y / PPM - 0.2], 1.5, 'Grijpen!', () => g._work(0.25, 'dust', 'hand', () => { if (Math.hypot(L.x - p.x, L.y - p.y) > 34) return; L.n++; g.sound.sfx('pop'); for (let i = 0; i < 10; i++) g.particles.push({ x: L.x, y: L.y - 12, vx: (Math.random() - 0.5) * 70, vy: -20 - Math.random() * 40, t: 0.7, c: i % 2 ? '#080c24' : '#38406c' }); if (L.n >= 3) won(); else { spring(); g.hud.msg('Hij glipt door je vingers en duikt ergens anders op!', 1.6); } }), 'hand', true); };
      const won = () => { L.klaar = 1; g.sound.sfx('quest'); g._gain(15); d.ask(null, 'Je hebt hem vast aan zijn mouw. Hij voelt als koude rook. Je schaduw kijkt je aan en houdt zijn handen tegen elkaar. Alsjeblieft?', [
        { label: 'Terug aan je voeten', fn: () => { d.happy(10); d.fact('schaduw', 'vast'); d.say('Hij klikt vast aan je schoenen. De rest van de nacht loopt hij een halve tel achter.'); n.end(); } },
        { label: 'Laat hem vrij', fn: () => { n.s.vrij = g.state.day + 4; n.s.los = g.state.day + 4; d.fact('schaduw', 'vrij'); d.later(5, 'schaduwBoef'); d.say('Hij buigt diep. Dan pakt hij de schoffel en begint in het donker te werken.'); n.end(); } }]); };
      const lost = () => { L.klaar = 1; n.s.los = g.state.day + 2; d.happy(-8); d.later(3, 'schaduwTerug'); g.sound.sfx('bad'); d.ask(null, 'Je schaduw springt over de heg. Hij zwaait nog één keer. Onder je voeten is het nu leeg.', [{ label: 'Kom terug!', fn: () => n.end() }]); };
    } },
  // ---------- de vrouw in het wit ----------
  vrouw: {
    at: at(22.4, 40), can: () => true, once: 1, geluid: 'fluister', lok: 'In de tuin neuriet iemand een heel oud liedje.', gemist: () => 'Op het raam staat met een vinger geschreven: WAAR BLIJF JE. Aan de binnenkant.',
    start(n, g, d) {
      const p = g.player, L = { i: 0, at: LADY[0], a: 0, left: 45, max: 45 }; g.sound.nacht('fluister'); n.begin('vrouw', L); g.hud.msg('Bij de perenboom staat een vrouw. Je kijkt dwars door haar heen.', 2);
      L.text = () => (L.klaar ? '' : L.i < 3 ? 'Volg haar, voor ze verdwijnt' : 'Ze wijst naar de grond'); L.finds = () => (L.i === 3 && !L.klaar ? [/^Hier graven/] : []);
      L.update = (dt) => {
        if (L.klaar) return; L.left -= dt; if (L.left <= 0) { L.klaar = 1; d.ask(null, 'Ze lost op in de mist. Op de plek waar ze stond, is het gras wit bevroren. Ze komt vast terug.', [{ label: 'Brrr', fn: () => { n.s.nu = null; n.end(); } }]); return; }
        if (L.weg) { L.a -= dt * 2.2; if (L.a <= 0) { L.weg = 0; L.i++; L.at = LADY[L.i]; g.sound.nacht('fluister'); } return; }
        L.a = Math.min(1, L.a + dt * 1.6); if (L.i < 3 && L.a > 0.8 && Math.hypot(L.at[0] * PPM - p.x, L.at[1] * PPM - p.y) < 30) L.weg = 1;
      };
      L.actions = (add) => { if (L.i === 3 && !L.klaar && !L.weg) add(TUIN, [LADY[3][0], LADY[3][1] + 0.3], 1.5, 'Hier graven', () => g._work(1.6, 'hoe', 'hoe', found), 'hoe', true); };
      const found = () => { L.klaar = 1; g.sound.sfx('done'); d.ask(ringCard(), 'Een roestig blikje. Er zit een ring in, en een briefje: "Voor Trijntje. Zondag vraag ik het. 1931." Achter je houdt iemand haar adem in.', [
        { label: 'De ring houden', fn: () => { d.pay(120); n.s.ring = g.state.day + 3; d.fact('trijntje', 'ring'); d.later(4, 'ringTerug'); d.say('Je verkoopt hem morgen wel, voor 120 munten. Het wordt ineens heel koud achter je.'); n.end(); } },
        { label: 'Hem weer begraven', fn: () => { d.fact('trijntje', 'rust'); d.happy(12); d.later(2, 'trijntje'); d.say('Ze knikt. Voor het eerst zie je haar lachen. Dan staat er alleen nog maanlicht.'); n.end(); } },
        { label: 'Naar de pastoor brengen', fn: () => { d.fact('trijntje', 'kerk'); d.happy(6); d.later(1, 'trijntjeKerk'); d.say('Je stopt het blikje in je jas. De hele weg terug loopt er iemand naast je, zonder geluid.'); n.end(); } }]); };
    } },
  // ---------- het dertiende uur ----------
  post: {
    at: () => MID, can: () => true, geluid: 'slag13', lok: 'De kerkklok slaat dertien keer. Buiten staat alles stil.', gemist: () => 'Er ligt een grijs kaartje op de mat: "U was niet thuis tijdens het dertiende uur. Wij komen terug."',
    start(n, g, d) {
      const L = { klok: 1, a: 0, left: 60, max: 60 }; g.sound.nacht('slag13'); n.begin('post', L); g.state.time = MID; g.hud.msg('De klok slaat dertien. Zelfs de krekels houden op.', 2);
      L.text = () => (L.klaar ? '' : 'Het dertiende uur. Er staat iemand op de oprit'); L.finds = () => (L.klaar || (g.floorIdx === TUIN && Math.hypot(POST[0] * PPM - g.player.x, POST[1] * PPM - g.player.y) < 80) ? [] : [/^Praten met de postbode/]);
      const done = (t) => { L.klaar = 1; d.say(t); g.state.time = MID + 1; n.end(); };
      L.update = (dt) => { g.state.time = MID; L.a = Math.min(1, L.a + dt); L.left -= dt; if (L.left <= 0) done('De klok tikt weer. De oprit is leeg. Op de grond ligt een postzegel met jouw gezicht erop.'); };
      L.actions = (add) => { if (!L.klaar) add(TUIN, POST, 1.6, 'Praten met de postbode', () => d.scene([[null, 'Onder zijn pet zit geen gezicht. Zijn tas zit vol horloges. Ze staan allemaal stil.'], [null, '"Goedenavond, Hans. Ik handel in tijd. Ik koop, ik verkoop en ik bezorg. Wat mag het zijn?"']], [
        { label: 'Twee uur verkopen (+90 munten)', fn: () => { d.pay(90); n.s.verkocht = g.state.day; n.s.uren = (n.s.uren || 0) + 1; if (n.s.uren % 2 === 0) d.later(2, 'rente'); done('Hij knipt iets van je pols. Het doet geen pijn. Morgen begint je dag twee uur later.'); } },
        { label: 'Een brief van later', fn: () => { d.later(1, 'brieflater'); done('Hij scheurt een blaadje uit een agenda die nog niet bestaat. "Morgen bezorgd. Of gisteren."'); } },
        { label: 'Niks. Welterusten', fn: () => { d.happy(5); done('"Verstandig," zegt hij. "Uw opa zei dat ook." Dan tikt de klok weer.'); } }]), 'hand', true); };
    } },
  // ---------- volle maan ----------
  wolf: {
    at: at(22.6, 20), can: () => true, geluid: 'huil', lok: 'Heel dichtbij huilt een wolf. De kippen zijn doodstil.', gemist: (g) => { g.state.eggs = 0; g._applyVisuals(); return 'Het kippenhok staat open. De kippen zitten op het dak en alle eieren zijn weg. In de modder staan enorme poten.'; },
    start(n, g, d) {
      const s = g.state, p = g.player, C = [(COOP.x - 1.3) * PPM, (COOP.y + 0.6) * PPM], L = { x: 8.6 * PPM, y: 35.8 * PPM, n: 0, sta: 1.5, left: 1, max: 1 }; g.sound.nacht('huil'); n.begin('wolf', L); const far = Math.hypot(L.x - C[0], L.y - C[1]);
      if (d.knows('trijntje') === 'rust') { L.x = undefined; L.update = () => {}; L.klaar = 1; L.text = () => ''; d.ask(null, 'Tussen de struiken staat een wolf, zo groot als een kalf. Dan gaat Trijntje voor hem staan, in haar witte jurk. Hij legt zijn oren plat en sluipt weg.', [{ label: 'Dank je, Trijntje', fn: () => { d.happy(8); n.end(); } }]); return; }
      L.text = () => (L.klaar ? '' : L.run ? 'RENNEN! Naar binnen!' : `Jaag de wolf weg bij de kippen! ${L.n}/3`); L.finds = () => (L.klaar || L.run || Math.hypot(L.x - p.x, L.y - p.y) < 70 ? [] : [/^Wegjagen/]);
      L.update = (dt) => {
        if (L.klaar) return;
        if (L.run) { if (g.floorIdx !== TUIN) { safe(); return; } if (L.sta > 0) { L.sta -= dt; L.flip = p.x < L.x; return; } step(L, p.x, p.y, 3.25 * PPM * dt); if (!g._switching && Math.hypot(L.x - p.x, L.y - p.y) < 11) bite(); return; }
        if (L.sta > 0) { L.sta -= dt; return; } if (L.terug > 0) { L.terug -= dt; step(L, 9 * PPM, 36 * PPM, 3.4 * PPM * dt); return; }
        L.left = Math.max(0.02, Math.hypot(L.x - C[0], L.y - C[1]) / far); if (step(L, C[0], C[1], 0.95 * PPM * dt)) eaten();
      };
      L.actions = (add) => { if (!L.klaar && !L.run && !(L.terug > 0)) add(TUIN, [L.x / PPM, L.y / PPM], 2.6, 'Wegjagen!', () => g._work(0.3, 'bad', 'hoe', () => { g.sound.nacht('grom'); L.n++; if (L.n >= 3) { L.run = 1; L.sta = 1.3; L.max = 0; g.sound.nacht('huil'); g.hud.msg('Nu is hij boos. RENNEN!', 1.8); } else L.terug = 0.9; }), 'hoe', true); };
      const safe = () => { L.klaar = 1; g.sound.nacht('bonk'); d.happy(12); g._gain(20); d.later(1, henk(g) ? 'wolfHenk' : 'wolfSok'); d.ask(null, 'KLAP! De deur is net op tijd dicht. Je hoort lange nagels over het hout gaan. En dan, heel duidelijk, iemand die "verdorie" zegt.', [{ label: 'Zei hij dat echt?', fn: () => n.end() }]); };
      const bite = () => { L.klaar = 1; g.hud.ouch(); g.sound.nacht('grom'); s.energy = Math.min(s.energy, 10); d.happy(-12); d.fact('wolf', 'ja'); d.later(2, 'beet'); d.ask(null, 'Hij bijt in je been en laat meteen weer los. Hij spuugt. "Bah," lijkt hij te zeggen. Dan is hij weg. Je been gloeit in het maanlicht.', [{ label: 'Au!', fn: () => { d.say('Vreemd. Je ruikt opeens alles. Ook wat de buren gisteren aten.'); n.end(); } }]); };
      const eaten = () => { L.klaar = 1; n.s.schade = 1; s.eggs = 0; g._applyVisuals(); d.happy(-14); d.ask(null, 'Je bent te laat. Hij heeft alle eieren op, met schaal en al. De kippen zitten trillend op het dak. Morgen leggen ze niet.', [{ label: 'Arme kippen', fn: () => n.end() }]); };
    } },
};
let ringPic = null; const ringCard = () => (ringPic ||= (() => { const c = canvas(96, 110), x = c.getContext('2d'), q = ring(); x.fillStyle = '#18204c'; x.fillRect(0, 0, 96, 110); x.drawImage(halo(46), 2, 9); x.drawImage(q, 15, 22, q.width * 6, q.height * 6); return c.toDataURL(); })());

// ================= wat er dagen later nog van komt =================
export const NACHT_LATER = {
  goudei: (d) => { d.pay(75); d.happy(8); d.say('In het nest ligt een ei dat licht geeft. Kwakend valt het open: er zitten 75 munten in. En een briefje met een tekening van een zwaaiende man.'); },
  knop: (d) => { d.pay(40); d.say('Sem: Hans! Ik viste dit uit de sloot. Een knop met een lampje. Een man in een zwart pak gaf me er 80 munten voor. Hier is de helft.'); d.later(4, 'licht2'); },
  licht2: (d) => { d.happy(-6); d.say('Alle klokken in huis staan stil op 22:47. Op het dak ligt een klomp. Jouw klomp. Hij is keurig gepoetst.'); },
  kipTerug: (d) => { const g = d.g, s = g.state, w = (s.nacht || {}).weg || [], l = w.map((i) => { s.chickens[i] = true; return g.chickens.list[i].name; }); if (s.nacht) s.nacht.weg = []; if (!l.length) return; s.eggs += 3; g._applyVisuals(); d.happy(14); d.say(`${l.join(' en ')} zit weer in de ren, met een klein medaille om haar nek! Er liggen drie eieren naast haar. Ze kijkt steeds naar boven.`); },
  handen: (d) => { const c = d.g.state.chores; for (const k of Object.keys(c.windows)) c.windows[k] = true; d.g._applyVisuals(); d.say('Op alle ramen staan handafdrukken. Van buiten, en heel hoog. Ze moeten er nog af ook.'); },
  gastWeg: (d) => { d.pay(60); d.say('De natte voetstappen lopen vanmorgen de deur uit. Op het kussen liggen 60 oude munten en wat kroos. Voor de overnachting, denk je.'); },
  schaduwBoef: (d) => { d.pay(-60); d.happy(4); d.weet('Wiersma', 'Hij zoekt een man die precies op jou lijkt, maar dan plat.'); d.say('Agent Wiersma: Er zijn zes kazen gestolen, meneer Hans. De dader was zwart, plat en had uw neus. Dat is dan 60 munten.'); d.say('Je schaduw ligt weer aan je voeten. Hij is wel dikker geworden.'); },
  schaduwTerug: (d) => { d.happy(5); d.say('Je schaduw is terug. Hij heeft een vakantiehoed op. Jij niet.'); },
  ringTerug: (d) => { const n = d.g.state.nacht || {}; d.ask(null, 'Alle deuren in huis staan open. Op de spiegel staat: MIJN RING. Je hebt nu al drie nachten niet geslapen.', [
    { label: 'Ring terugkopen (100)', fn: () => { d.pay(-100); n.ring = 0; d.fact('trijntje', 'rust'); d.happy(10); d.say('Je begraaft de ring waar je hem vond. Die nacht hoor je iemand neuriën. Het klinkt tevreden.'); } },
    { label: 'Spoken bestaan niet', fn: () => { n.ring = d.g.state.day + 3; d.happy(-10); d.later(4, 'ringTerug'); d.say('Achter je valt een kopje kapot. Dan nog een. Dan de hele kast.'); } }]); },
  trijntje: (d) => { const s = d.g.state; s.bag.peer = (s.bag.peer || 0) + 5; d.happy(6); d.say('Op de tuintafel liggen vijf peren in een kring, glanzend gepoetst. Trijntje past nu op je tuin. Ook als het volle maan is.'); },
  trijntjeKerk: (d) => { const s = d.g.state; s.dakpot = (s.dakpot || 0) + 40; d.happy(8); d.fact('trijntje', 'rust'); d.weet(PASTOOR, 'Jij bracht hem de ring van Trijntje.'); d.say(`${PASTOOR}: Trijntje was mijn oudtante, Hans. Ze heeft haar leven lang bij die boom gewacht. Vannacht luidde de klok vanzelf. Twee keer, zoals bij een bruiloft.`); },
  rente: (d) => { const s = d.g.state; s.energy = Math.max(10, s.energy - 25); d.say('Er zit een rekening in de bus: "Rente over uw verkochte uren." Je knippert één keer en je bent opeens doodmoe.'); },
  brieflater: (d) => { d.pay(30); d.say('Er ligt een brief op de mat, in je eigen handschrift: "Beste Hans, ik ben jij, over veertig jaar. Bel Sabine vaker. En die knie: laat er nu naar kijken. Hier is 30 munten."'); },
  wolfSok: (d) => { d.pay(30); d.say('Aan de voordeur hangt een stuk van een geruite pyjamabroek, met 30 munten in de zak. Sinds wanneer dragen wolven een pyjama?'); },
  wolfHenk: (d) => d.ask('Henk', 'Morgen. Ik heb beroerd geslapen. Ik werd wakker in de sloot en er zaten veren in mijn baard. Heb jij vannacht iets gezien, import?', [
    { label: 'Nee hoor, Henk. Niks', fn: () => { d.pay(50); d.g.state.wood = 3; d.weet('Henk', 'Jij zag niks, die nacht met volle maan. Dat waardeert hij.'); d.say('Boer Henk: Mooi. Hier is 50 munten en wat hout. Voor de schrik die jij niet had.'); } },
    { label: 'Jij was de wolf!', fn: () => { stayAway(d.g.state, 'henk', 3); d.happy(6); d.weet('Henk', 'Jij noemde hem een weerwolf. Hij ontkende iets te hard.'); d.say('Boer Henk: WAT?! Een wolf? Die komen uit het buitenland! Drie dagen zie je mij niet meer!\nHij krabt zich met zijn voet achter zijn oor.'); } }]),
  beet: (d) => { const s = d.g.state, met = (s.pastoor || {}).met; d.ask(met ? PASTOOR : 'Anita', met ? 'Hans, je hebt haar op je handen. En je gromde net naar mijn fiets. Zal ik je zegenen? Het prikt even.' : 'Lieverd, je hebt haar op je handen en je gromde net naar de postbode. Ik heb knoflooksoep. Dat helpt overal tegen.', [
    { label: 'Graag, maak me beter', fn: () => { d.fact('wolf', 'nee'); d.happy(8); s.energy = Math.min(100, s.energy + 20); d.say('Het sist en het ruikt naar natte hond. Dan is het over. Je bent weer gewoon Hans.'); } },
    { label: 'Nee. Dit bevalt me wel', fn: () => { d.happy(5); d.say('Vanaf nu ren je na tien uur sneller dan ooit. Maar na elke volle maan zijn de eieren weg. En je weet niet waarom.'); } }]); },
};

// ================= geluid =================
// Eigen opnames kunnen ook hier: haan.m4a, uil.m4a, huil.m4a enzovoort in src/sounds/.
Sound.prototype.toonlijn = function (type, pts, vol, delay = 0, { vib = 0, form = 0, q = 1 } = {}) { // een toon langs een lijn van [tijd, hoogte]
  const c = this.ctx, t = c.currentTime + delay, o = c.createOscillator(), g = c.createGain(), end = pts[pts.length - 1][0]; o.type = type; o.frequency.setValueAtTime(pts[0][1], t); for (const [a, f] of pts.slice(1)) o.frequency.linearRampToValueAtTime(f, t + a);
  if (vib) { const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = 6; lg.gain.value = vib; l.connect(lg).connect(o.frequency); l.start(t); l.stop(t + end); }
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(0.05, end * 0.2)); g.gain.setValueAtTime(vol, t + end * 0.75); g.gain.linearRampToValueAtTime(0.0001, t + end);
  if (form) { const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = form; f.Q.value = q; o.connect(f).connect(g); } else o.connect(g); g.connect(this.master); o.start(t); o.stop(t + end + 0.02);
};
Sound.prototype.haan = function (vol = 1) { // ku-ke-le-kuuu
  if (this.sample('haan', vol)) return;
  for (const [at, pts] of [[0, [[0, 480], [0.06, 640], [0.17, 590]]], [0.22, [[0, 660], [0.05, 780], [0.13, 740]]], [0.38, [[0, 740], [0.05, 880], [0.15, 840]]], [0.56, [[0, 820], [0.12, 1010], [0.55, 960], [0.85, 700], [1.02, 520]]]]) { this.toonlijn('sawtooth', pts, 0.2 * vol, at, { vib: at > 0.5 ? 16 : 0, form: 1500, q: 1.1 }); this.toonlijn('square', pts, 0.07 * vol, at, { vib: at > 0.5 ? 16 : 0, form: 2700, q: 2 }); }
};
Sound.prototype.slag = function (n, gap = 0.95, vol = 1) { for (let i = 0; i < n; i++) for (const [f, v, l] of [[196, 0.13, 2], [392, 0.055, 1.4], [466, 0.045, 1.1], [588, 0.03, 0.8]]) { const c = this.ctx, t = c.currentTime + i * gap, o = c.createOscillator(), g = c.createGain(); o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v * vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0006, t + l); o.connect(g).connect(this.master); o.start(t); o.stop(t + l + 0.05); } };
Sound.prototype.nacht = function (kind) {
  if (kind === 'slag13') { this.slag(13, 0.55); return; } if (this.sample(kind)) return; const S = (...a) => this.toonlijn(...a);
  if (kind === 'uil') { S('sine', [[0, 390], [0.3, 370]], 0.07); for (const d of [0.55, 0.8]) S('sine', [[0, 400], [0.16, 385]], 0.05, d); S('sine', [[0, 395], [0.6, 350]], 0.07, 1.05, { vib: 9 }); }
  else if (kind === 'krekel') for (let i = 0; i < 3; i++) S('sine', [[0, 4300], [0.03, 4250]], 0.012, i * 0.055);
  else if (kind === 'huil') { S('triangle', [[0, 240], [0.7, 520], [1.7, 500], [2.8, 270]], 0.16, 0, { vib: 8 }); S('sine', [[0, 480], [0.7, 1040], [1.7, 1000], [2.8, 540]], 0.03, 0, { vib: 12 }); S('triangle', [[0, 300], [0.5, 610], [1.4, 560], [2, 340]], 0.05, 1.9, { vib: 8 }); }
  else if (kind === 'grom') { S('sawtooth', [[0, 85], [0.35, 120], [0.8, 60]], 0.3, 0, { vib: 26, form: 420, q: 0.8 }); }
  else if (kind === 'zoem') { S('sine', [[0, 220], [1.2, 330], [2.6, 220]], 0.09, 0, { vib: 14 }); S('sine', [[0, 440], [1.2, 663], [2.6, 442]], 0.04, 0, { vib: 20 }); }
  else if (kind === 'fluister') { S('sine', [[0, 587], [0.5, 587]], 0.05, 0, { vib: 6 }); S('sine', [[0, 698], [0.5, 659]], 0.05, 0.55, { vib: 6 }); S('sine', [[0, 587], [1.1, 440]], 0.05, 1.1, { vib: 7 }); }
  else if (kind === 'kraak') S('sawtooth', [[0, 90], [0.2, 140], [0.45, 95], [0.7, 170]], 0.07, 0, { form: 900, q: 4 });
  else if (kind === 'bonk') for (const d of [0, 0.22]) S('sine', [[0, 120], [0.16, 45]], 0.4, d);
  else if (kind === 'gaap') S('triangle', [[0, 200], [0.35, 330], [0.9, 150]], 0.1, 0, { form: 700, q: 0.7 });
};
