// Het grottenstelsel tussen het geheime luik in de studio en De Gouden Puntmuts: drie lagen met gangen, vijanden, poorten en een eindbaas.
// Frans vindt beneden aan de eerste ladder een zwaard. Verslagen worden kost niks: je begint opnieuw bij de ladder van die laag,
// en wat je al openmaakte blijft open. Wie er één keer door is, mag voortaan ook de korte weg naar de kroeg nemen.
// De stand staat in state.grot. Net als in de kroeg staat de klok hier stil en is er geen bereik.
import { PPM, canvas } from './pix.js';
import { C, CELL } from './world.js';
import { KAART, LAGEN, bouwLaag, wandBoven } from './grotkaart.js';
import * as T from './grotart.js';
import { Slag } from './grotslag.js';
import { KROEG } from './pub.js';
import { portrait, pakFace } from './portraits.js';
import { OUTFITS } from './kleren.js';

export const GROT = 5; // verdieping van de eerste laag; daarna 6 en 7
const MAX = 100, MUNTEN = 40, TELT = 40; // MUNTEN en TELT: hoeveel munten en verslagen vijanden per dag iets opleveren
const SLAG = 0.24, RUST = 0.34, BEREIK = 27, KWETS = 0.95, HART = 18, HAAL = 38, VAL = 0.95; // zwaardslag en rust (s), bereik (px), even onkwetsbaar na een klap (s)
const HOEK = { right: 0, down: Math.PI / 2, left: Math.PI, up: -Math.PI / 2 }, RICHT = (dx, dy) => (Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up');
const SOORT = { // hp en pijn per laag; Frans heeft 100 (130 met de hartzwam) en slaat 10 (15 met de slijpsteen)
  slijm: { hp: [34, 36, 40], pijn: [12, 13, 12], r: 8, h: 14 }, vleermuis: { hp: [18, 22, 24], pijn: [9, 9, 10], r: 7, h: 24 },
  kever: { hp: [42, 44, 46], pijn: [16, 17, 16], r: 10, h: 16 }, zwam: { hp: [32, 32, 36], pijn: [9, 9, 9], r: 9, h: 18 }, barend: { hp: [190, 190, 190], pijn: [12, 12, 12], r: 17, h: 46 },
};
const KIST = {
  lantaarn: 'Een mijnlamp! Je ziet nu een stuk verder in het donker.',
  slijpsteen: 'Een slijpsteen! Je zwaard glimt en slaat nu anderhalf keer zo hard.',
  hart: 'Een hartzwam! Je bent weer helemaal beter, en je kunt voortaan meer hebben.',
};
const ROEP = ['Wie stampt daar op mijn dak?!', 'Ik zie je wel! Een beetje!', 'Blijf nou eens staan!', 'Dit is míjn tunnel!', 'Waar ben je? O, daar!', 'Nu word ik boos! Pas op je hoofd!', 'Mijn kroon zit scheef! Dit is MENENS!'];
const TIP = ['Terug bij de ladder. Barend en zijn vrienden zijn weer fit.', 'Tip: gaat zijn klauw omhoog? Doe dan snel een stap achteruit.', 'Tip: ga weg bij de schaduwen op de grond, daar vallen stenen.', 'Tip: eten uit je rugzak geeft je nieuwe kracht, ook hier beneden.'];
const pick = (l) => l[Math.floor(Math.random() * l.length)];

export class Caves {
  constructor(game) {
    this.g = game; this.slag = new Slag(this); this.mobs = []; this.schot = []; this.buit = []; this.ding = []; this.kruik = []; this.licht = []; this.slaat = 0; this.rust = 0; this.kwets = 0; this.duw = [0, 0]; this.kant = 1; this.poef = []; this.stil = 0;
  }
  get in() { return this.g.floorIdx >= GROT; }
  get i() { return this.g.floorIdx - GROT; }
  get L() { return LAGEN[this.i]; }
  get s() { return this.g.state.grot ||= { kaart: KAART, diep: -1, zwaard: false, klaar: false, hp: MAX, open: {}, kist: {}, sleutel: false, baas: false, wortels: false }; }
  get max() { return MAX + (this.s.kist.hart ? 30 : 0); }
  get speed() { return this.slag.stop > 0 ? 0 : this.slaat > 0 ? 0.45 : 1; }
  get blink() { return this.in && this.kwets > 0 && Math.floor(this.g.t * 16) % 2 === 0; }
  get pauze() { const g = this.g; return g.hud._dlgOpen || g._switching || g._sleeping || g.phase !== 'play'; }

  // ---------- opbouwen ----------
  // een laag wordt pas getekend als je er voor het eerst komt
  ensure(idx) { const g = this.g; if (idx < GROT || idx >= GROT + LAGEN.length || g.floors[idx]) return; const L = LAGEN[idx - GROT], f = bouwLaag(L, idx - GROT); this.aankleden(f, L, idx - GROT); f.bake(); g.floors[idx] = f; }
  img(k, make) { return (this._img ||= {})[k] ||= make(); }
  aankleden(f, L, n) {
    f.lampen = []; f.vlammen = []; const vast = (img, x, y, r = 0.4, o = {}) => f.add(img, x, y, { solid: r ? [x - r, y - 0.35, x + r, y] : null, ...o });
    const lad = wandBoven(f, L.ladder[0], L.start[1]); f.add(T.ladderOp(), L.ladder[0], (lad + 5) / PPM, { base: (lad - 2) / PPM }); f.lampen.push([L.ladder[0] * PPM, lad + 6, 62, [255, 232, 180]]); f.ladderY = (lad + 10) / PPM;
    if (L.uit) f.add(T.ladderNeer(), L.uit[0], L.uit[1], { base: L.uit[1] - 1.2 });
    const vuur = n < 2 ? T.fakkel() : T.zwamlicht(), kl = n < 2 ? [255, 160, 74] : [70, 214, 196];
    for (const [x, y] of L.fakkels) { const w = wandBoven(f, x, y), e = f.add(vuur[0], x, (n < 2 ? w - 10 : w + 7) / PPM, { base: (n < 2 ? w - 1 : w + 7) / PPM }); f.vlammen.push(e); f.lampen.push([x * PPM, n < 2 ? w - 14 : w, 58, kl, true]); }
    f.vuur = vuur; for (const b of L.borden) vast(T.bord(), b.at[0], b.at[1], 0.45);
    // losse stenen, druipstenen en kristallen langs de kanten; nooit in de weg
    const S = T.steen(n), K = n === 2 ? T.kristal(['#6a3c98', '#b070d8', '#f4d0ff']) : T.kristal(), D = T.druip(); let z = 77 + n; const rnd = () => (z = (z * 16807) % 2147483647) / 2147483647;
    const bezet = [L.start, L.ladder, [L.ladder[0], (L.ladder[1] + L.start[1]) / 2], L.deur, L.uit, L.zwaard, L.baas, L.sleutel, ...L.borden.map((b) => b.at), ...L.kisten.map((k) => k.at), ...(L.hendels || L.zwammen || []).map((k) => k.at), ...L.poorten.map((k) => k.at)].filter(Boolean);
    for (const [cx, cy, rx, ry] of L.holen) for (let k = 0; k < 7; k++) {
      const a = rnd() * 6.28, x = cx + Math.cos(a) * rx * 0.86, y = cy + Math.sin(a) * ry * 0.82, sd = f.sd[Math.round(y * PPM) * f.w + Math.round(x * PPM)]; if (sd > -5 || sd < -17 || bezet.some((q) => Math.hypot(q[0] - x, q[1] - y) < 1.8) || L.gangen.some(([, ...p]) => p.some((v, i) => i % 2 === 0 && Math.hypot(v - x, p[i + 1] - y) < 3.2))) continue;
      if (n && k % 3 === 0) { vast(k % 2 ? D : K, x, y, 0.4); if (!(k % 2)) f.lampen.push([x * PPM, y * PPM - 8, 34, n === 2 ? [170, 90, 230] : [70, 150, 230]]); } else vast(S, x, y, 0.4);
    }
  }
  // cellen dichtzetten achter een poort of wortels; geeft terug hoe het weer open kan
  dicht(f, [x0, y0, x1, y1]) {
    const l = []; for (let y = Math.floor(y0 * PPM / CELL); y < y1 * PPM / CELL; y++) for (let x = Math.floor(x0 * PPM / CELL); x < x1 * PPM / CELL; x++) { const k = y * f.gw + x; if (f.cells[k] === C.FLOOR) { f.cells[k] = C.FURN; l.push(k); } }
    return () => { for (const k of l) f.cells[k] = C.FLOOR; };
  }
  vrij(f, x, y, r = 5) { // dichtstbijzijnde plek waar iets kan staan (px)
    for (let d = 0; d < 60; d += 4) for (let a = 0; a < 6.28; a += 0.6) { const u = x * PPM + Math.cos(a) * d, v = y * PPM + Math.sin(a) * d; if (this.past(f, u, v, r)) return [u, v]; } return [x * PPM, y * PPM];
  }
  past(f, x, y, r) { return f.isWalk(x - r, y) && f.isWalk(x + r, y) && f.isWalk(x, y - r * 0.6) && f.isWalk(x, y + 1) && f.isWalk(x, y); }

  // elke keer dat Frans op een laag komt, en na het inladen van een spel
  enter() { // ook na een nederlaag: alle vijanden van deze laag zijn er dan weer, wat open was blijft open
    const g = this.g, el = g.hud && g.hud.el; if (el) el.classList.toggle('grot', this.in); if (!this.in) { this.mobs = []; this.schot = []; this.buit = []; this.poef = []; this.slaat = 0; this.slag.leeg(); return; }
    const f = g.floor, L = this.L, s = this.s, n = this.i; for (const fn of this.los || []) fn(); this.los = [];
    if (n > s.diep) { s.diep = n; g.saver.soon(); }
    this.mobs = []; this.schot = []; this.buit = []; this.poef = []; this.val = []; this.ding = []; this.kwets = 1.2; this.slag.leeg(); this.slaat = this.rust = 0; this.duw = [0, 0]; this.baas = null; this.roep = null; s.hp = Math.max(40, Math.min(this.max, s.hp)); this.toon = s.hp;
    this.weg = new Set(); for (const [k, l] of Object.entries(L.vijanden)) for (const [i, [x, y]] of l.entries()) if (!this.weg.has(k + i)) this.maak(k, ...this.vrij(f, x, y, 7)).nr = k + i;
    if (L.baas && !s.baas) { this.baas = this.maak('barend', L.baas[0] * PPM, L.baas[1] * PPM); if (s.kist.slijpsteen) this.baas.hp = this.baas.max = 365; if (s.kist.hart) this.baas.pijn = 15; } // met een geslepen zwaard en een hartzwam blijft het gevecht spannend
    this.kruik = L.kruiken.map(([x, y]) => { const [a, b] = this.vrij(f, x, y); return { x: a, y: b, hart: !!L.baas && y > 40 && x < 20, img: this.img('kruik' + n, () => T.kruik(n)) }; });
    if (L.wortels && !s.wortels) this.versper('wortels', L.wortels, 3);
    for (const q of L.poorten) { const d = { soort: 'poort', id: q.id, x: q.at[0] * PPM, y: q.at[1] * PPM, eis: q.soort, open: !!s.open[n] }; this.ding.push(d); if (!d.open) this.los.push(d.weg = this.dicht(f, [q.at[0] - q.b, q.at[1] - 0.6, q.at[0] + q.b, q.at[1]])); }
    for (const q of L.hendels || []) this.ding.push({ soort: 'hendel', id: q.id, x: q.at[0] * PPM, y: q.at[1] * PPM });
    for (const q of L.zwammen || []) this.ding.push({ soort: 'licht', id: q.id, x: q.at[0] * PPM, y: q.at[1] * PPM });
    for (const q of L.kisten) this.ding.push({ soort: 'kist', id: q.id, x: q.at[0] * PPM, y: q.at[1] * PPM });
    if (L.sleutel && !s.sleutel && !s.open[n]) this.ding.push({ soort: 'sleutel', x: L.sleutel[0] * PPM, y: L.sleutel[1] * PPM });
    if (L.zwaard) this.ding.push({ soort: 'zwaard', x: L.zwaard[0] * PPM, y: L.zwaard[1] * PPM });
    if (L.deur) { const w = wandBoven(f, L.deur[0], L.deur[1]); this.ding.push({ soort: 'deur', x: L.deur[0] * PPM, y: w + 3 }); }
    if (!this.past(f, g.player.x, g.player.y, 4)) [g.player.x, g.player.y] = this.vrij(f, ...L.start); g._snapCam();
  }
  versper(id, at, hp) { const d = { soort: 'wortels', id, x: at[0] * PPM, y: (at[1] + 1.6) * PPM, hp }; d.weg = this.dicht(this.g.floor, [at[0] - 0.5, at[1] - 2.6, at[0] + 0.5, at[1] + 2.6]); this.los.push(d.weg); this.ding.push(d); return d; }
  maak(k, x, y) { const S = SOORT[k], n = this.i, m = { k, x, y, thuis: [x, y], hp: S.hp[n], max: S.hp[n], pijn: S.pijn[n], r: S.r, t: Math.random() * 2, z: 0, vx: 0, vy: 0, kx: 0, ky: 0, st: 'rust', wacht: 0.5 + Math.random(), kijk: 'left', flits: 0, f: 0 }; if (k === 'barend') Object.assign(m, { st: 'slaap', bl: 0 }); this.mobs.push(m); return m; }

  eet(n) { if (this.in) { const s = this.s; s.hp = Math.min(this.max, s.hp + Math.round(n * 0.6)); } } // eten uit de rugzak helpt ook

  // ---------- de grottenpakken ----------
  // bij de ladder hangen er twee; wat je aanhad ligt klaar als je weer boven komt (s.oud, zie boven())
  omkleden(dan) {
    const g = this.g, s = this.s, K = g.kast, aan = OUTFITS[K.cur].diep, kaart = (k, t) => `<img src="${pakFace(k)}" alt=""><span>${t}</span>`, trek = (k) => () => { if (!aan) s.oud = K.cur; s.pak = 1; K.wear(k); dan(); };
    g.hud.menus.ask(s.pak ? 'De twee grottenpakken hangen klaar. Wat trek je aan?' : 'Naast de ladder hangen twee oude reispakken, met een schild erbij. Ze zijn precies jouw maat. Wat trek je aan?', [
      { label: kaart('grot-wapen', 'Blauw'), fn: trek('grot') }, { label: kaart('groen-wapen', 'Groen'), fn: trek('groen') }, { label: kaart(K.cur, aan ? 'Zo blijven' : 'Eigen kleren'), fn: dan }], null, 'pakken');
  }
  boven() { const s = this.g.state.grot; if (!s || !s.oud || this.g.under) return; const o = s.oud; s.oud = null; if (OUTFITS[this.g.kast.cur].diep) this.g.kast.wear(o); } // weer boven de grond: je eigen kleren aan

  // ---------- wat kan de A-knop ----------
  hatch(via) { // via: 'studio' of 'tuin' (alleen in oude spellen); daar kom je ook weer boven
    const g = this.g, s = this.s; s.via = via; const weg = { label: 'Toch niet' };
    const naar = (n) => () => this.omkleden(() => { s.hp = this.max; this.daal(n); });
    if (s.klaar) { g.hud.menus.ask('Waar wil je heen?', [{ label: 'Naar de kroeg', fn: () => { g.sound.sfx('hoe'); g._goTo(KROEG, 9, 8.9, 'up', true); } }, { label: 'De grotten in', fn: () => { Object.assign(s, { open: {}, sleutel: false, baas: false, aan: {} }); naar(0)(); } }, weg]); return; }
    if (s.diep > 0) { g.hud.menus.ask('Er hangt een touw naast de ladder. Hoe diep ga je?', [...LAGEN.map((L, n) => ({ label: L.naam, fn: naar(n) })).slice(0, s.diep + 1).reverse(), weg]); return; }
    g.hud.menus.ask(g.state.gnome.pub ? 'Het trapje naar de kroeg is ingestort! Onder het luik gaapt een diep gat, met een oude ladder. Beneden beweegt iets.' : 'Een oude ladder verdwijnt in het donker. Heel in de verte hoor je een accordeon. Dichterbij hoor je iets anders.', [{ label: 'Afdalen', fn: naar(0) }, weg]);
  }
  daal(n) { const L = LAGEN[n]; this.s.hp = this.max; /* elke laag begint Frans fris */ this.g.sound.sfx('hoe'); this.g._goTo(GROT + n, L.start[0], L.start[1], 'down', true); }
  // een spel van voor de nieuwe plattegronden: wie midden in een laag stond, begint bij de ladder; sleutels, hendels en kisten blijven
  plek(q) { const s = this.g.state.grot; if (!s || s.kaart === KAART) return q; s.kaart = KAART; const L = q && LAGEN[q.floor - GROT]; return L ? { ...q, x: L.start[0] * PPM, y: L.start[1] * PPM, dir: 'down' } : q; }
  klim() { const g = this.g, n = this.i; if (!n) { g.pub.boven(); return; } const u = LAGEN[n - 1].uit; g._goTo(GROT + n - 1, u[0], u[1] + 0.7, 'down', true); }
  actie() {
    const g = this.g, p = g.player, s = this.s, L = this.L, f = g.floor, slag = s.zwaard ? { label: 'Slaan', fn: () => this.sla() } : null, bij = (x, y, r) => Math.hypot(x - p.x, y - p.y + 2) < r;
    if (this.mobs.some((m) => m.st !== 'slaap' && m.st !== 'klaar' && Math.hypot(m.x - p.x, m.y - p.y) < 44 && this.zicht(p.x, p.y, m.x, m.y))) return slag;
    for (const d of this.ding) {
      if (d.soort === 'zwaard' && !s.zwaard && bij(d.x, d.y, 26)) return { label: 'Zwaard pakken', fn: () => this.pak() };
      if (d.soort === 'kist' && !s.kist[d.id] && bij(d.x, d.y, 24)) return { label: 'Kist openen', fn: () => this.kist(d.id) };
      if (d.soort === 'hendel' && !this.aan(d.id) && bij(d.x, d.y, 24)) return { label: 'Hendel omzetten', fn: () => this.zetAan(d) };
      if (d.soort === 'poort' && !d.open && Math.abs(d.x - p.x) < 26 && p.y - d.y < 30 && d.y - p.y < 34) return { label: d.eis === 'slot' && s.sleutel ? 'Poort openen' : 'Poort bekijken', fn: () => this.poort(d) };
      if (d.soort === 'deur' && Math.abs(d.x - p.x) < 28 && p.y - d.y < 62) return s.baas ? { label: 'Naar de kabouterkroeg', fn: () => this.klaar() } : slag;
    }
    if (bij(L.ladder[0] * PPM, f.ladderY * PPM, 20)) return { label: this.i ? 'Omhoog' : 'Naar boven', fn: () => this.klim() };
    if (L.uit && bij(L.uit[0] * PPM, L.uit[1] * PPM - 6, 24)) return { label: 'Dieper afdalen', fn: () => this.daal(this.i + 1) };
    for (const b of L.borden) if (bij(b.at[0] * PPM, b.at[1] * PPM, 24)) return { label: 'Bordje lezen', fn: () => g.hud.menus.ask(b.t, [{ label: 'Oké' }]) };
    return slag;
  }
  pak() {
    const g = this.g, s = this.s; s.zwaard = true; g.sound.sfx('quest'); g._confetti(); g.saver.soon();
    g.hud.menus.ask('Een zwaard! Het is van een kabouter geweest, dus het is een beetje klein. Maar het is wel scherp. Met de A-knop sla je. Hak de wortels maar eens door.', [{ label: 'En garde!' }]);
  }
  kist(id) { const g = this.g, s = this.s; s.kist[id] = 1; g.sound.sfx('quest'); g._confetti(); g._gain(10); if (id === 'hart') s.hp = this.max; g.saver.soon(); g.hud.menus.ask(KIST[id], [{ label: 'Mooi!' }]); }
  aan(id) { return !!(this.s.aan || {})[id]; }
  zetAan(d) {
    const g = this.g, s = this.s; if (this.aan(d.id)) return; (s.aan ||= {})[d.id] = 1; g.sound.klap(`klap-${d.soort}`); this.los1 = false; this.sterren(d.x, d.y - 14, '#70ffe0'); g.saver.soon(); const l = this.nodig, k = l.filter((q) => this.aan(q.id)).length;
    if (k === l.length) this.gaOpen(this.ding.find((q) => q.soort === 'poort'), 'In de verte ratelt een poort open.'); else g.hud.msg(`${k} van de ${l.length}`, 1.6);
  }
  get nodig() { return this.L.hendels || this.L.zwammen || []; }
  poort(d) { const g = this.g, s = this.s; if (d.eis === 'slot' && s.sleutel) { s.sleutel = false; this.gaOpen(d, ''); return; } g.sound.sfx('klonk'); g.hud.msg(d.eis === 'slot' ? 'Op slot. Er moet ergens een sleutel liggen.' : d.eis === 'hendels' ? 'Zet eerst de twee hendels om.' : 'Tik eerst drie lichtzwammen wakker.', 2); }
  gaOpen(d, t) { const g = this.g; if (!d || d.open) return; d.open = true; this.s.open[this.i] = 1; d.weg(); g.sound.sfx('hek'); g._gain(10); g.saver.soon(); if (t) g.hud.msg(t, 2); }
  klaar() { const g = this.g, s = this.s; if (!s.klaar) { s.klaar = true; s.vertel = true; g._gain(40); g.state.coins += 50; g.sound.sfx('coin'); } g._goTo(KROEG, 9, 8.9, 'up', true); g.saver.soon(); }

  // ---------- vechten ----------
  tik() { if (this.in && !this.pauze && this.s.zwaard) this.sla(); } // tikken op het scherm slaat ook
  sla() {
    if (this.rust > 0 || !this.s.zwaard) return; const g = this.g, p = g.player; let best = null, bd = 46;
    for (const m of this.mobs) { const d = Math.hypot(m.x - p.x, m.y - p.y); if (d < bd && this.raakbaar(m)) { bd = d; best = m; } } // Frans draait zich naar de dichtstbijzijnde vijand
    if (!best) for (const q of this.ding) if (q.soort === 'licht' && !this.aan(q.id) && Math.hypot(q.x - p.x, q.y - p.y) < Math.min(bd, 36)) { best = q; bd = Math.hypot(q.x - p.x, q.y - p.y); } // of naar een slapende lichtzwam
    this.hoek = best ? Math.atan2(best.y - p.y, best.x - p.x) : HOEK[p.dir]; if (best) p.dir = RICHT(best.x - p.x, best.y - p.y);
    this.slaat = SLAG; this.rust = RUST; this.kant = -this.kant; this.geraakt = new Set(); this.slag.begin(this.hoek, this.kant); this.los1 = true; g.sound.klap(this.slag.rond ? 'zwaai-rond' : 'zwaai');
  }
  raakbaar(m) { return m.st !== 'slaap' && m.st !== 'onder' && m.st !== 'op' && m.st !== 'klaar'; }
  binnen(x, y, r) { const p = this.g.player, dx = x - p.x, dy = y - p.y, d = Math.hypot(dx, dy); if (d > BEREIK + r) return false; if (d < 11) return true; let a = Math.atan2(dy, dx) - this.hoek; a = Math.abs(Math.atan2(Math.sin(a), Math.cos(a))); return a < 1.25; }
  raak() {
    const g = this.g, p = g.player, kracht = this.s.kist.slijpsteen ? 15 : 10, een = (o) => (this.geraakt.has(o) ? false : (this.geraakt.add(o), true));
    for (const m of [...this.mobs]) if (this.raakbaar(m) && this.binnen(m.x, m.y - m.z * 0.3, m.r) && een(m)) {
      const hard = m.k === 'kever' && m.st !== 'stun', n = Math.round((hard ? kracht * 0.3 : kracht) * (0.85 + Math.random() * 0.3) * (m.k === 'kever' && !hard ? 1.5 : 1)), d = Math.hypot(m.x - p.x, m.y - p.y) || 1, k = m.k === 'barend' || m.k === 'zwam' ? 0 : hard ? 50 : 150;
      m.hp -= n; m.flits = 0.12; m.kx = (m.x - p.x) / d * k; m.ky = (m.y - p.y) / d * k; m.wakker = true; if (m.k === 'vleermuis') { m.st = 'weg'; m.wacht = 0.8; }
      m.hoog = SOORT[m.k].h; this.slag.klap(m, n, hard, m.hp <= 0); g.sound.klap(m.hp <= 0 ? `einde-${m.k}` : hard ? 'klap-schild' : `klap-${m.k}`, this.slag.rond ? 1.15 : 1, this.slag.rond ? 0.9 : 1); this.los1 = false; if (m.hp <= 0) this.dood(m);
    }
    for (const k of [...this.kruik]) if (this.binnen(k.x, k.y, 6)) { this.kruik.splice(this.kruik.indexOf(k), 1); g.sound.klap('klap-kruik'); this.slag.tegen(k.x, k.y - 7, ['#e09860', '#8c4c28', '#fff0d0'], 12); this.los1 = false; for (let i = 0; i < 9; i++) g.particles.push({ x: k.x, y: k.y - 6, vx: (Math.random() - 0.5) * 90, vy: -20 - Math.random() * 50, t: 0.5, c: i % 2 ? '#c07040' : '#6c3820' }); const r = Math.random(); if (r < 0.4 || k.hart) this.leg('hart', k.x, k.y); else if (r < 0.75) this.leg('munt', k.x, k.y); }
    for (const q of this.schot) if (this.binnen(q.x, q.y, 6)) { q.l = 0; g.sound.klap(`klap-${q.k}`); this.slag.tegen(q.x, q.y - 6, q.k === 'spore' ? ['#a0f0d0', '#ffffff'] : ['#c09870', '#7c5838']); this.los1 = false; }
    for (const d of [...this.ding]) {
      if (d.soort === 'licht' && !this.aan(d.id) && this.binnen(d.x, d.y, 10)) this.zetAan(d);
      if (d.soort === 'wortels' && !d.vast && Math.abs(d.x - p.x) < 36 && Math.abs(d.y - 22 - p.y) < 44 && een(d)) { d.hp--; d.schud = 0.2; g.sound.klap(d.hp <= 0 ? 'einde-wortels' : 'klap-wortels'); this.slag.tegen(d.x - Math.sign(d.x - p.x) * 6, p.y - 12, ['#d0a070', '#7c5434'], 13); this.los1 = false; for (let i = 0; i < 8; i++) g.particles.push({ x: d.x + (Math.random() - 0.5) * 20, y: p.y - 8 + (Math.random() - 0.5) * 20, vx: (Math.random() - 0.5) * 60, vy: -20 - Math.random() * 30, t: 0.5, c: i % 2 ? '#7c5434' : '#4c8c38' }); if (d.hp <= 0) { this.ding.splice(this.ding.indexOf(d), 1); d.weg(); this.s.wortels = true; g.saver.soon(); g.hud.msg('De weg is vrij. Volg de gele pijl.', 2); } }
    }
    if (this.los1) { this.los1 = false; this.ketst(); }
  }
  // niets te verslaan binnen bereik: dan klinkt wat het zwaard wel raakt (poort, kist, hendel, bord, deur of de rots zelf)
  ketst() {
    const g = this.g, p = g.player, d = this.ding.find((d) => ['kist', 'hendel', 'poort', 'deur', 'wortels', 'licht'].includes(d.soort) && !(d.soort === 'poort' && d.open) && (d.soort === 'poort' || d.soort === 'deur' ? Math.abs(d.x - p.x) < 30 && Math.abs(d.y - 8 - p.y) < 34 && Math.sin(this.hoek) * (d.y - 8 - p.y) > 0 : this.binnen(d.x, d.y, 4))), b = !d && this.L.borden.find((b) => this.binnen(b.at[0] * PPM, b.at[1] * PPM, 2));
    const S = { kist: ['#ffe070', '#a86838'], hendel: ['#ffffff', '#ffd860'], poort: ['#ffffff', '#ffd860'], deur: ['#70c060', '#c89060'], bord: ['#d0a070', '#8c5c34'], wortels: ['#d0a070', '#7c5434'], licht: ['#70ffe0', '#ffffff'] };
    if (d || b) { const k = d ? d.soort : 'bord', x = d ? d.x : b.at[0] * PPM, y = d ? d.y : b.at[1] * PPM, r = k === 'poort' || k === 'deur'; g.sound.klap(`klap-${k}`); this.slag.tegen(r ? p.x + Math.cos(this.hoek) * 20 : x, y - 10, S[k]); return; }
    for (const r of [12, 17, 22]) { const x = p.x + Math.cos(this.hoek) * r, y = p.y + Math.sin(this.hoek) * r; if (!g.floor.isWalk(x, y)) { g.sound.klap('klap-muur'); this.slag.tegen(x, y - 9, ['#ffffff', '#ffd860', '#b0a0a8'], 8); return; } }
  }
  getal(x, y, n, c) { this.g.particles.push({ x: x + (Math.random() - 0.5) * 8, y, vx: 0, vy: -22, t: 0.75, text: String(n), c }); }
  sterren(x, y, c, n = 10) { for (let i = 0; i < n; i++) this.g.particles.push({ x, y, vx: (Math.random() - 0.5) * 80, vy: -10 - Math.random() * 50, t: 0.6, c }); }
  leg(k, x, y) { this.buit.push({ k, x, y, t: 0 }); }
  dood(m) {
    const g = this.g, t = g.state.today; if (m.k === 'barend') { this.gewonnen(m); return; } this.mobs.splice(this.mobs.indexOf(m), 1); if (m.nr) this.weg.add(m.nr); this.slag.einde(m, this.plaat(m)); this.poef.push({ x: m.x + Math.cos(this.hoek) * 14, y: m.y - 6 + Math.sin(this.hoek) * 10, t: -0.24 });
    t.grot = (t.grot || 0) + 1; if (t.grot <= TELT) g.prog.xp(g.score.gain(2)); const r = Math.random(); if (r < 0.26) this.leg('hart', m.x, m.y); else if (r < 0.7 && t.grot <= TELT) this.leg('munt', m.x, m.y);
  }
  au(n, x, y) {
    const g = this.g, p = g.player, s = this.s; if (this.kwets > 0 || this.neer) return; s.hp = Math.max(0, s.hp - n); this.kwets = KWETS; const d = Math.hypot(p.x - x, p.y - y) || 1; this.duw = [(p.x - x) / d * 150, (p.y - y) / d * 150]; g.sound.sfx('au'); this.getal(p.x, p.y - 34, n, '#ff6058'); if (s.hp <= 0) this.om();
  }
  // verslagen: de kabouters slepen Frans terug naar de ladder van deze laag
  om() {
    const g = this.g, L = this.L, bij = this.baas && this.baas.st !== 'slaap', plek = L.start; this.neer = true; g._switching = true; g.sound.sfx('sleep'); g.hud.fade(true, pick(['Frans ziet sterretjes. Kleine handjes slepen hem weg...', 'Au. Iemand trekt aan zijn schoenen...', 'Alles wordt zwart. Een stemmetje zegt: poeh, wat is hij zwaar...']));
    setTimeout(() => { this.s.hp = this.max; g.player.x = plek[0] * PPM; g.player.y = plek[1] * PPM; g.player.dir = 'down'; this.enter(); this.neer = false; g.hud.fade(false); g._switching = false; g.saver.soon(); this.keer = (this.keer || 0) + !!bij; g.hud.msg(bij ? TIP[(this.keer - 1) % TIP.length] : 'Terug bij de ladder. De vijanden zijn er ook weer.', 2); }, 2600);
  }
  gewonnen(m) {
    const g = this.g, s = this.s; m.st = 'klaar'; m.hp = 0; this.schot = []; this.val = []; for (const q of [...this.mobs]) if (q !== m) { this.mobs.splice(this.mobs.indexOf(q), 1); this.poef.push({ x: q.x, y: q.y - 6, t: 0 }); }
    s.baas = true; if (this.slot) { this.slot.weg(); this.ding.splice(this.ding.indexOf(this.slot), 1); this.slot = null; } g.sound.sfx('quest'); g._confetti(); s.hp = this.max; g.saver.soon();
    const zeg = (t, o) => g.hud.menus.ask(t, o, portrait('Barend')), door = (t) => () => zeg(t, [{ label: 'Bedankt, Barend', fn: () => g.hud.msg('De groene deur is open.', 2) }]);
    setTimeout(() => zeg('Ho, ho, genoeg! Mijn bril zit scheef. Ik dacht dat je van de gemeente was.', [{ label: 'Ik zoek alleen een biertje', fn: door('Zeg dat dan meteen! De groene deur hierachter is open. Zeg maar tegen Toon dat ik straks ook kom.') }, { label: 'Gaat het met je hoofd?', fn: door('Dat vraagt nou nooit iemand. Het gaat wel, dank je. Loop maar door, de groene deur is open.') }]), 900);
  }

  // ---------- elk beeldje ----------
  zicht(ax, ay, bx, by) { const f = this.g.floor, n = Math.ceil(Math.hypot(bx - ax, by - ay) / 6); for (let i = 1; i < n; i++) if (!f.isWalk(ax + (bx - ax) * i / n, ay + (by - ay) * i / n)) return false; return true; }
  loop(m, dx, dy) { const f = this.g.floor, r = Math.min(m.r, 9); let ok = true; if (this.past(f, m.x + dx, m.y, r)) m.x += dx; else ok = false; if (this.past(f, m.x, m.y + dy, r)) m.y += dy; else ok = false; return ok; }
  update(dt) {
    const g = this.g; g.sound.grot(this.in && !this.neer ? 1 : 0); if (!this.in) return; this.scherm(dt); if (this.pauze || this.slag.update(dt)) return;
    const p = g.player, s = this.s, was = this.slaat; this.rust = Math.max(0, this.rust - dt); this.slaat = Math.max(0, this.slaat - dt); this.kwets = Math.max(0, this.kwets - dt);
    if (was > 0 && was < SLAG - 0.03) this.raak(); if (this.neer) return;
    if (Math.abs(this.duw[0]) + Math.abs(this.duw[1]) > 6) { g._move(this.duw[0] * dt, 0); g._move(0, this.duw[1] * dt); const q = Math.exp(-dt * 11); this.duw[0] *= q; this.duw[1] *= q; }
    for (const m of [...this.mobs]) { m.t += dt; m.flits = Math.max(0, m.flits - dt); if (Math.abs(m.kx) + Math.abs(m.ky) > 5) { this.loop(m, m.kx * dt, m.ky * dt); const q = Math.exp(-dt * 9); m.kx *= q; m.ky *= q; } this[m.k](m, dt, p, Math.hypot(p.x - m.x, p.y - m.y)); if (this.neer || g._switching) return; }
    // vijanden lopen niet door elkaar heen
    for (let i = 0; i < this.mobs.length; i++) for (let j = i + 1; j < this.mobs.length; j++) { const a = this.mobs[i], b = this.mobs[j], d = Math.hypot(a.x - b.x, a.y - b.y); if (d > 0 && d < 14 && a.k !== 'barend' && b.k !== 'barend') { const u = (a.x - b.x) / d * dt * 20, v = (a.y - b.y) / d * dt * 20; if (a.k !== 'zwam') this.loop(a, u, v); if (b.k !== 'zwam') this.loop(b, -u, -v); } }
    for (const q of this.schot) { q.l -= dt; q.x += q.vx * dt; q.y += q.vy * dt; if (!g.floor.isWalk(q.x, q.y)) q.l = 0; if (q.l > 0 && Math.hypot(q.x - p.x, q.y - p.y + 4) < 9) { q.l = 0; this.au(q.pijn, q.x, q.y); } } this.schot = this.schot.filter((q) => q.l > 0); if (this.neer) return; this.vallen(dt, p); if (this.neer) return;
    if (s.hp !== this._hp) { if (s.hp < this._hp) this.laat = 2.5; this._hp = s.hp; } this.laat = Math.max(0, (this.laat || 0) - dt); if (this.toon < s.hp || this.laat < 2) this.toon += (s.hp - this.toon) * Math.min(1, dt * 6); for (const m of this.mobs) { m.na ??= m.max; m.na += (m.hp - m.na) * Math.min(1, dt * 5); }
    for (const b of this.buit) { b.t += dt; const d = Math.hypot(b.x - p.x, b.y - p.y); if (b.t > 0.35 && d < 40) { b.x += (p.x - b.x) / d * dt * 90; b.y += (p.y - b.y) / d * dt * 90; } if (b.t > 0.35 && d < 10) { b.weg = true; if (b.k === 'hart') { s.hp = Math.min(this.max, s.hp + HART); g.sound.sfx('eat'); this.getal(p.x, p.y - 34, `+${HART}`, '#80f088'); } else { const t = g.state.today; t.grotgeld = (t.grotgeld || 0) + 1; if (t.grotgeld <= MUNTEN) { g.state.coins++; g.sound.sfx('coin'); } } } } this.buit = this.buit.filter((b) => !b.weg);
    for (const q of this.poef) q.t += dt; this.poef = this.poef.filter((q) => q.t < 0.45); for (const d of this.ding) if (d.schud) d.schud = Math.max(0, d.schud - dt);
    const sl = this.ding.find((d) => d.soort === 'sleutel'); if (sl && Math.hypot(sl.x - p.x, sl.y - p.y) < 13) { this.ding.splice(this.ding.indexOf(sl), 1); s.sleutel = true; g.sound.sfx('quest'); g.saver.soon(); g.hud.msg('De sleutel! Hij past op de poort. Volg de pijl.', 2); }
    if (!s.zwaard && !this._tip && g.phase === 'play') { this._tip = true; g.hud.msg('Daar glimt iets, tussen de stenen.', 2); }
  }
  // kleislijm: springt met kleine sprongetjes op je af
  slijm(m, dt, p, d) {
    m.wacht -= dt; if (m.st === 'sprong') { m.z = Math.sin(Math.max(0, m.wacht) / 0.42 * Math.PI) * 9; this.loop(m, m.vx * dt, m.vy * dt); if (m.wacht <= 0) { m.st = 'rust'; m.z = 0; m.wacht = (m.wakker ? 0.35 : 0.9) + Math.random() * 0.5; } } else if (m.wacht <= 0) {
      if (d < 112 && this.zicht(m.x, m.y, p.x, p.y)) m.wakker = true; else if (d > 190) m.wakker = false; const a = m.wakker ? Math.atan2(p.y - m.y, p.x - m.x) + (Math.random() - 0.5) * 0.5 : Math.random() * 6.28, v = m.wakker ? 84 + this.i * 12 : 34; m.vx = Math.cos(a) * v; m.vy = Math.sin(a) * v; m.st = 'sprong'; m.wacht = 0.42;
    }
    m.f = m.st === 'sprong' ? 2 : m.wacht < 0.16 || Math.floor(m.t * 2.4) % 2 ? 1 : 0; if (d < 13) this.au(m.pijn, m.x, m.y);
  }
  // vleermuis: fladdert om je heen en duikt dan
  vleermuis(m, dt, p, d) {
    m.wacht -= dt; m.z = 12 + Math.sin(m.t * 5) * 3; m.f = [0, 1, 2, 1][Math.floor(m.t * 12) % 4]; let a = Math.atan2(p.y - m.y, p.x - m.x), v = 0;
    if (m.st === 'rust') { if (d < 104 && this.zicht(m.x, m.y, p.x, p.y)) { m.st = 'rond'; m.wacht = 0.8 + Math.random(); } else { a = m.t; v = 16; } }
    if (m.st === 'rond') { v = 62; a += d > 60 ? 0.3 : d < 38 ? 2.6 : 1.45 * (m.max % 2 ? 1 : -1); if (m.wacht <= 0) { m.st = 'duik'; m.wacht = 0.75; m.a = Math.atan2(p.y - m.y, p.x - m.x); this.g.sound.sfx('piep'); } } else if (m.st === 'duik') { a = m.a; v = 128 + this.i * 8; m.z = 6; if (m.wacht <= 0) { m.st = 'rond'; m.wacht = 1.1 + Math.random() * 0.9; } } else if (m.st === 'weg') { a += Math.PI; v = 80; if (m.wacht <= 0) { m.st = 'rond'; m.wacht = 0.7; } }
    if (!this.loop(m, Math.cos(a) * v * dt, Math.sin(a) * v * dt) && m.st === 'duik') m.wacht = 0; if (d < 12 && m.st !== 'weg') { this.au(m.pijn, m.x, m.y); m.st = 'weg'; m.wacht = 0.8; }
  }
  // steenkever: keihard van voren, maar na een mislukte stormloop ligt hij op zijn rug
  kever(m, dt, p, d) {
    m.wacht -= dt; const zie = d < 116 && this.zicht(m.x, m.y, p.x, p.y);
    if (m.st === 'rust') { m.f = Math.floor(m.t * 5) % 2; if (zie || m.wakker) { const a = Math.atan2(p.y - m.y, p.x - m.x); this.loop(m, Math.cos(a) * 24 * dt, Math.sin(a) * 24 * dt); m.kijk = p.x > m.x ? 'right' : 'left'; if (m.wacht <= 0 && zie && d < 100) { m.st = 'schraap'; m.wacht = 0.6; } } else m.f = 0; } else if (m.st === 'schraap') { m.f = Math.floor(m.t * 18) % 2; m.kijk = p.x > m.x ? 'right' : 'left'; if (m.wacht <= 0) { const a = Math.atan2(p.y - m.y, p.x - m.x); m.vx = Math.cos(a) * 168; m.vy = Math.sin(a) * 168; m.st = 'storm'; m.wacht = 1.1; } } else if (m.st === 'storm') {
      m.f = Math.floor(m.t * 22) % 2; if (Math.random() < dt * 30) this.g.particles.push({ x: m.x, y: m.y, vx: -m.vx * 0.15, vy: -12, t: 0.3, c: '#b0a0a8' }); const x = m.x, y = m.y; this.loop(m, m.vx * dt, m.vy * dt);
      if (Math.hypot(m.x - x, m.y - y) < 168 * dt * 0.55) { m.st = 'stun'; m.wacht = 2.1; this.g.sound.sfx('klonk'); this.sterren(m.x, m.y - 10, '#ffe060', 6); } else if (m.wacht <= 0) { m.st = 'rust'; m.wacht = 0.7; }
    } else if (m.st === 'stun') { m.f = Math.floor(m.t * 9) % 2; if (m.wacht <= 0) { m.st = 'rust'; m.wacht = 0.9; } }
    if (d < 15 && m.st !== 'stun') { this.au(m.st === 'storm' ? m.pijn : Math.round(m.pijn * 0.6), m.x, m.y); if (m.st === 'storm') { m.st = 'rust'; m.wacht = 1; } }
  }
  // giftige zwam: blijft staan en spuugt sporen, die je uit de lucht kunt slaan
  zwam(m, dt, p, d) { m.wacht -= dt; m.f = m.wacht < 0.35 ? 1 : 0; if (d > 128 || !this.zicht(m.x, m.y, p.x, p.y)) { m.wacht = Math.max(m.wacht, 0.7); return; } if (m.wacht <= 0) { m.wacht = 2 + Math.random() * 0.8; this.gooi(m, p, 'spore', 1, 78); this.g.sound.sfx('plop'); } if (d < 13) this.au(m.pijn, m.x, m.y); }
  gooi(m, p, k, n, v, stap = 0.36) { const a0 = Math.atan2(p.y - 4 - m.y, p.x - m.x); for (let i = 0; i < n; i++) { const a = a0 + (i - (n - 1) / 2) * stap; this.schot.push({ k, x: m.x + Math.cos(a) * 10, y: m.y + Math.sin(a) * 6, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: 2.4, pijn: k === 'spore' ? 8 : 9 }); } }
  // Barend graaft onder je door, komt boven en gooit met kluiten. Hij wordt twee keer bozer (bij twee derde en een derde van zijn leven):
  // dan vallen er stenen uit het plafond, spat er een ring van kluiten op en doet hij soms alsof. Wie te lang blijft hakken, krijgt een haal. Alles kondigt hij aan.
  barend(m, dt, p, d) {
    const g = this.g, L = this.L, F = m.fase || 0, stof = (n, b, v) => { if (Math.random() < dt * n) g.particles.push({ x: m.x + (Math.random() - 0.5) * b, y: m.y - 4, vx: (Math.random() - 0.5) * v, vy: -v, t: 0.45, c: '#b08c68' }); }; m.wacht -= dt;
    if (m.st === 'slaap') { m.f = 'blij'; if (p.x > (L.versper[0] + 3.4) * PPM && d < 150) { m.st = 'boven'; m.wacht = 1.4; m.hp0 = m.hp; m.schijn = false; m.gehaald = false; this.zeg(0); this.slot = this.versper('slot', [L.versper[0] - 2, L.versper[1] - 0.5], 99); this.slot.vast = true; g.sound.sfx('hek'); } return; }
    if (m.st === 'klaar') { m.f = 'blij'; return; }
    if (m.st === 'onder') { const a = Math.atan2(p.y - m.y, p.x - m.x), v = Math.min(d * 4, [78, 90, 100][F]); this.loop(m, Math.cos(a) * v * dt, Math.sin(a) * v * dt); stof(22, 26, 30); if (m.wacht <= 0) { m.st = 'op'; m.wacht = [0.58, 0.52, 0.46][F]; } return; }
    if (m.st === 'op') {
      stof(60, 36, 60); if (m.wacht > 0) return; m.st = 'boven'; m.bl++; m.gooide = 0; m.gehaald = false; m.hp0 = m.hp; m.schijn = F === 1 ? m.bl % 3 === 0 : F === 2 && m.bl % 2 === 0; m.wacht = m.schijn ? 0.5 : [2.2, 2.1, 2][F];
      g.sound.sfx('breek'); this.sterren(m.x, m.y - 6, '#a07c5c', 16); if (d < 26) this.au(m.pijn, m.x, m.y - 1); if (m.schijn) return; if (F) this.gooi(m, p, 'kluit', 8, 74, Math.PI / 4); if (m.bl % 3 === 1) this.zeg(1 + (m.bl / 3 | 0) % 4);
      if (F && m.bl % 3 === 1 && this.mobs.filter((q) => q.k === 'slijm' && Math.hypot(q.x - m.x, q.y - m.y) < 170).length < 2) for (const s of [-1, 1]) { const [x, y] = this.vrij(g.floor, m.x / PPM + s * 3, m.y / PPM + 1, 7), q = this.maak('slijm', x, y); q.hp = 20; q.wakker = true; }
      return;
    }
    if (m.st === 'haal') { // de klauw gaat omhoog, en dan komt de haal: een stap achteruit is genoeg
      m.f = 'gooi'; if (m.wacht > 0) return; g.sound.klap('zwaai-rond', 1, 0.75); m.haal = 0.22; if (d < HAAL) this.au(m.pijn, m.x, m.y - 1); m.st = 'boven'; m.wacht = 0.85; m.gooide = 9; m.gehaald = true; return;
    }
    m.haal = Math.max(0, (m.haal || 0) - dt); m.f = m.flits > 0 ? 'au' : m.haal > 0 ? 'gooi' : 'sta';
    const kwaad = m.hp < m.max / 3 ? 2 : m.hp < m.max * 2 / 3 ? 1 : 0; if (kwaad > F) { m.fase = kwaad; this.zeg(4 + kwaad); g.sound.sfx('hek'); this.stenen(p, 4 + kwaad * 2); m.st = 'onder'; m.wacht = 2.2; return; }
    if (!m.schijn && !m.gehaald && m.bl && m.hp0 - m.hp > (this.s.kist.slijpsteen ? 38 : 25) && d < HAAL + 8) { m.st = 'haal'; m.wacht = [0.6, 0.54, 0.48][F]; g.sound.sfx('hoe'); return; }
    const op = [[1.55], [1.4, 0.7], [1.35, 0.7]][F][m.gooide]; if (m.bl && !m.schijn && op) { if (m.wacht < op + 0.3) m.f = 'gooi'; if (m.wacht < op) { m.gooide++; this.gooi(m, p, 'kluit', [3, 5, 5][F], [98, 104, 112][F]); g.sound.sfx('zwiep'); } }
    if (d < 20) this.au(Math.round(m.pijn * 0.7), m.x, m.y - 1); if (m.wacht <= 0) { m.st = 'onder'; m.wacht = m.schijn ? 0.7 : [1.9, 1.7, 1.5][F]; if (F && !m.schijn) this.stenen(p, 2 + F); g.sound.sfx('hoe'); }
  }
  // stenen uit het plafond: eerst een schaduw die groeit, dan pas de klap. De eerste valt waar Frans nu staat
  stenen(p, n) { for (let i = 0, k = 0; i < n && k < 40; k++) { const a = Math.random() * 6.28, r = i ? 24 + Math.random() * 62 : 0, x = p.x + Math.cos(a) * r, y = p.y + Math.sin(a) * r * 0.8; if (this.past(this.g.floor, x, y, 4)) { this.val.push({ x, y, t: -i * 0.16 }); i++; } } }
  vallen(dt, p) {
    for (const q of this.val) { q.t += dt; if (q.t < VAL) continue; q.weg = true; const g = this.g; g.sound.klap('klap-kluit', 1.1, 0.8); for (let i = 0; i < 9; i++) g.particles.push({ x: q.x, y: q.y - 3, vx: (Math.random() - 0.5) * 110, vy: -20 - Math.random() * 60, t: 0.4, c: i % 2 ? '#745c8c' : '#b8a0cc' }); if (Math.hypot(p.x - q.x, (p.y - q.y) * 1.3) < 12) this.au(10, q.x, q.y - 1); if (this.neer) return; }
    this.val = this.val.filter((q) => !q.weg);
  }
  zeg(i) { this.roep = { t: ROEP[i], l: 2.4 }; }

  // ---------- scherm: gezondheid, doel en de balk van Barend ----------
  doel() {
    const s = this.s, L = this.L, n = this.i, open = s.open[n], l = this.nodig; if (!s.zwaard) return 'Pak het zwaard'; if (this.baas && this.baas.st !== 'slaap' && this.baas.st !== 'klaar') return ''; if (s.baas && L.deur) return 'Ga door de groene deur'; if (!open && L.wortels && !s.wortels) return 'Hak de wortels door';
    if (n === 0) return open ? 'Ga door de poort, de ladder af' : s.sleutel ? 'Open de poort' : 'Zoek de sleutel van de poort'; const k = l.filter((q) => this.aan(q.id)).length; if (n === 1) return open ? 'Ga door de poort, de ladder af' : `Zoek de hendels: ${k} van de 2`; return open ? 'De poort is open, op naar beneden' : `Wek de lichtzwammen: ${k} van de 3`;
  }
  // waar je nu heen moet (m); de zijkamers met een kist zijn een extraatje en krijgen geen pijl
  plekNu() {
    const s = this.s, L = this.L, n = this.i, open = s.open[n], poort = L.poorten[0].at; if (!s.zwaard && L.zwaard) return L.zwaard; if (this.baas && this.baas.st !== 'slaap' && this.baas.st !== 'klaar') return null;
    if (s.baas && L.deur) return L.deur; if (L.wortels && !s.wortels) return L.wortels; if (open) return L.uit || L.baas; if (L.sleutel) return s.sleutel ? poort : L.sleutel; const q = this.nodig.find((k) => !this.aan(k.id)); return q ? q.at : poort;
  }
  // afstand tot die plek over de vloer, in vakjes van een halve meter
  spoor(f, at) {
    const ruim = (x, y) => { for (let j = -8; j <= 8; j += 4) for (let i = -8; i <= 8; i += 4) if (!f.isWalk(x + i, y + j)) return false; return true; }; // ook langs losse stenen past Frans er ruim door
    const st = 8, W = Math.ceil(f.w / st), H = Math.ceil(f.h / st), d = new Int16Array(W * H).fill(-1), q = [], x0 = at[0] * PPM, y0 = at[1] * PPM; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (Math.hypot(x * st - x0, y * st - y0) < 24 && this.past(f, x * st, y * st, 4)) { d[y * W + x] = 0; q.push(y * W + x); }
    for (let i = 0; i < q.length; i++) { const k = q[i], x = k % W, y = (k / W) | 0; for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = x + u, b = y + v, m = b * W + a; if (a >= 0 && b >= 0 && a < W && b < H && d[m] < 0 && ruim(a * st, b * st)) { d[m] = d[k] + 1; q.push(m); } } }
    return { d, W, H, st };
  }
  // de gele pijl om Frans heen wijst langs de gangen naar je doel
  wijs(ctx) {
    const g = this.g, at = this.plekNu(), p = g.player, f = g.floor; if (!at || this.neer || g.hud._dlgOpen || Math.hypot(at[0] * PPM - p.x, at[1] * PPM - p.y) < 40) return;
    const key = `${this.i}:${at}:${this.s.open[this.i] || 0}:${!!this.s.wortels}`; if (key !== this._sk) { this._sk = key; this._sp = this.spoor(f, at); this._hoek = null; }
    const { d, W, H, st } = this._sp, val = (x, y) => (x < 0 || y < 0 || x >= W || y >= H || d[y * W + x] < 0 ? 1e6 : d[y * W + x]); let x = Math.round(p.x / st), y = Math.round(p.y / st), v = 1e6;
    for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) { const q = val(Math.round(p.x / st) + i, Math.round(p.y / st) + j) + Math.hypot(i, j) * 1.5; if (q < v) { v = q; x = Math.round(p.x / st) + i; y = Math.round(p.y / st) + j; } } if (v >= 1e6) return;
    let mx = x * st, my = y * st; const recht = (u, w) => { const l = Math.ceil(Math.hypot(u - p.x, w - p.y) / 3); for (let n = 1; n <= l; n++) if (!g._fits(f, p.x + (u - p.x) * n / l, p.y + (w - p.y) * n / l)) return false; return true; }; // het verste punt van de route dat je in een rechte lijn haalt
    for (let n = 0; n < 16; n++) { let b = val(x, y), bx = x, by = y; for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) { const q = val(x + i, y + j); if (q < b) { b = q; bx = x + i; by = y + j; } } x = bx; y = by; if (recht(x * st, y * st)) { mx = x * st; my = y * st; } }
    const a = Math.atan2(my - p.y, mx - p.x); if (this._hoek == null) this._hoek = a; this._hoek += Math.atan2(Math.sin(a - this._hoek), Math.cos(a - this._hoek)) * 0.12; const h = this._hoek, r = 30 + Math.sin(g.t * 5) * 2, X = p.x - Math.floor(g.cam.x) + Math.cos(h) * r, Y = p.y - 12 - Math.floor(g.cam.y) + Math.sin(h) * r, c = Math.cos(h), z = Math.sin(h);
    for (const [rand, kl] of [[1.6, '#100c18'], [0, '#ffd840']]) { ctx.fillStyle = kl; for (let j = -11; j <= 11; j++) for (let i = -11; i <= 11; i++) { const u = i * c + j * z, w = Math.abs(-i * z + j * c); if ((u > -rand && u < 9 + rand && w < (9 - u) * 0.8 + rand * 1.3) || (u > -8 - rand && u <= 1 && w < 2 + rand)) ctx.fillRect(Math.round(X) + i, Math.round(Y) + j, 1, 1); } }
  }
  scherm(dt) {
    const g = this.g, el = g.hud.el; if (!this.ui) { const a = document.createElement('div'), b = document.createElement('div'); a.id = 'l2hp'; a.className = 'wood'; a.innerHTML = '<b>♥</b><span><i></i></span>'; b.id = 'l2doel'; b.className = 'wood'; b.innerHTML = '<span></span><div><i></i></div>'; el.append(a, b); this.ui = { hp: a.querySelector('i'), a, t: b.querySelector('span'), b, balk: b.querySelector('i') }; }
    el.classList.add('grot'); const u = this.ui, s = this.s, v = Math.round(s.hp / this.max * 100); if (v !== this._v) { this._v = v; u.hp.style.height = `${v}%`; u.a.classList.toggle('laag', v < 30); }
    const m = this.baas && this.baas.st !== 'slaap' && this.baas.st !== 'klaar' ? this.baas : null, t = m ? 'Barend, baas van de mollen' : this.doel(); if (t !== this._t) { this._t = t; u.t.textContent = t; u.b.classList.toggle('baas', !!m); } if (m) u.balk.style.width = `${Math.max(0, m.hp / m.max * 100)}%`; if (this.roep && (this.roep.l -= dt) <= 0) this.roep = null;
  }

  // ---------- tekenen ----------
  plaat(m) {
    const n = this.i, I = this.img(m.k + (m.k === 'slijm' ? n : ''), () => (m.k === 'slijm' ? T.slijm(T.SLIJM[n]) : T[m.k]()));
    if (m.k === 'kever') return m.st === 'stun' ? I.stun[m.f] : I[m.kijk][m.f]; if (m.k === 'barend') return m.st === 'onder' || m.st === 'op' ? I.hoop[Math.floor(this.g.t * 9) % 3] : I[m.f || 'sta']; return I[m.f];
  }
  actors() {
    if (!this.in) return []; const g = this.g, p = g.player, s = this.s, t = g.t, out = [], zet = (im, x, y, base = y, op = 1) => out.push({ base, z: 1, drawFn: (c, cx, cy) => { if (op < 1) c.globalAlpha = op; c.drawImage(im, Math.round(x - im.width / 2) - cx, Math.round(y - im.height) - cy); c.globalAlpha = 1; } });
    const f = g.floor; f.vlammen.forEach((e, i) => { e.img = f.vuur[Math.floor(t * (this.i < 2 ? 9 : 2) + i * 1.7) % 4]; });
    for (const m of this.mobs) {
      const im = this.plaat(m), wit = m.flits > 0.085 && m.k !== 'barend' ? this.wit(im) : im, tril = m.st === 'schraap' || m.st === 'op' ? Math.round(Math.sin(t * 60)) : 0; out.push({ base: m.y, z: 1, drawFn: (c, cx, cy) => {
        const x = Math.round(m.x) - cx, y = Math.round(m.y) - cy; if (m.k !== 'barend') { c.fillStyle = 'rgba(8,4,12,0.4)'; const r = m.z > 5 ? 5 : m.r - 1; c.fillRect(x - r, y - 1, r * 2, 3); c.fillRect(x - r + 2, y - 2, r * 2 - 4, 5); }
        { const [vx, vy, vo] = this.slag.vorm(m), w = Math.round(im.width * vx), h = Math.round(im.height * vy); c.drawImage(wit, x - Math.round(w / 2) + tril + vo, y - h + 3 - Math.round(m.z), w, h); } if (m.hp < m.max && m.k !== 'barend') this.balk(c, x, y - im.height - Math.round(m.z) - 3, m.hp / m.max, (m.na ?? m.max) / m.max, '#f04848', '#a01c30');
      } });
    }
    for (const k of this.kruik) zet(k.img, k.x, k.y + 2); for (const b of this.buit) zet(this.img(b.k, b.k === 'hart' ? T.hartje : T.munt), b.x, b.y - Math.abs(Math.sin(b.t * 4)) * 4 - (b.t < 0.35 ? Math.sin(b.t / 0.35 * Math.PI) * 10 : 0), b.y);
    for (const q of this.schot) zet(this.img(q.k, T[q.k]), q.x, q.y - 6, q.y); this.slag.restjes(out); for (const q of this.poef) if (q.t >= 0) out.push({ base: q.y + 10, z: 2, drawFn: (c, cx, cy) => { const k = q.t / 0.45; c.fillStyle = `rgba(240,230,220,${0.8 * (1 - k)})`; for (let i = 0; i < 7; i++) { const a = i * 0.9, r = 3 + k * 13, z = Math.round(4 * (1 - k)) + 1; c.fillRect(Math.round(q.x + Math.cos(a) * r - cx - z / 2), Math.round(q.y + Math.sin(a) * r * 0.7 - cy - z / 2), z, z); } } });
    for (const q of this.val) if (q.t > 0) { // de schaduw waarschuwt, de steen komt pas op het laatst
      const k = q.t / VAL, h = Math.max(0, (VAL - q.t) / 0.3); out.push({ base: -1e4, z: 0, drawFn: (c, cx, cy) => { const x = Math.round(q.x - cx), y = Math.round(q.y - cy), a = 4 + Math.round(k * 9), b = Math.round(a * 0.6); for (let j = -b; j <= b; j++) { const w = Math.round(a * Math.sqrt(1 - (j / (b + 0.5)) ** 2)); c.fillStyle = `rgba(10,4,16,${0.3 + k * 0.4})`; c.fillRect(x - w, y + j, w * 2, 1); c.fillStyle = '#ff7048'; if ((q.t * 9 | 0) % 2 || k > 0.7) { c.fillRect(x - w, y + j, 1, 1); c.fillRect(x + w - 1, y + j, 1, 1); } } } });
      if (h < 1) zet(this.img('valsteen', () => T.valsteen()), q.x, q.y + 2 - h * 90, q.y);
    }
    if (this.baas && (this.baas.st === 'haal' || this.baas.haal > 0)) { const m = this.baas; out.push({ base: -1e4, z: 0, drawFn: (c, cx, cy) => { const x = Math.round(m.x - cx), y = Math.round(m.y - cy), mis = m.st !== 'haal'; for (let i = 0; i < 72; i++) { const a = i / 72 * 6.283; if (!mis && (i + (t * 14 | 0)) % 6 > 3) continue; c.fillStyle = mis ? '#fff0d8' : '#ff7048'; c.fillRect(x + Math.round(Math.cos(a) * HAAL), y + Math.round(Math.sin(a) * HAAL), 2, 2); } } }); }
    for (const d of this.ding) {
      if (d.soort === 'zwaard') zet(s.zwaard ? this.img('leeg', () => T.steen(0)) : this.img('zwaardsteen', T.steenMetZwaard), d.x, d.y + (s.zwaard ? 0 : 4 + 0), d.y);
      else if (d.soort === 'poort') { zet(this.img(`poort${d.eis}${d.open}`, () => T.poort(d.eis, d.open)), d.x, d.y + 2, d.y); const n = this.nodig; if (n.length) { const k = n.filter((q) => this.aan(q.id)).length; zet(this.img(`lampjes${n.length}${k}`, () => T.lampjes(n.length, k)), d.x + 1, d.y - 32, d.y + 0.5); } } else if (d.soort === 'hendel') zet(this.img(`hendel${this.aan(d.id)}`, () => T.hendel(this.aan(d.id))), d.x, d.y); else if (d.soort === 'licht') zet(this.img(`licht${this.aan(d.id)}`, () => T.lichtzwam(this.aan(d.id))), d.x, d.y);
      else if (d.soort === 'kist') zet(this.img(`kist${!!s.kist[d.id]}`, () => T.kist(!!s.kist[d.id])), d.x, d.y); else if (d.soort === 'sleutel') zet(this.img('sleutel', T.sleutel), d.x, d.y - 3 + Math.sin(t * 4) * 2, d.y); else if (d.soort === 'wortels') zet(this.img('wortels', T.wortels), d.x + (d.schud ? Math.sin(t * 70) * 1.5 : 0), d.y, d.y - 18); else if (d.soort === 'deur') zet(this.img(`deur${s.baas}`, () => T.kabouterdeur(s.baas)), d.x, d.y, d.y - 6);
    }
    if (s.zwaard && !this.neer) { // het zwaard: in zijn hand, of met een zwaai
      const S = g.S, ox = -Math.round((g.cam.x - Math.floor(g.cam.x)) * S), oy = -Math.round((g.cam.y - Math.floor(g.cam.y)) * S), px = (Math.round((p.x - g.cam.x) * S + 0.01) - ox) / S, py = (Math.round((p.y - g.cam.y) * S + 0.01) - oy) / S, slaat = this.slag.bezig;
      const boven = slaat ? Math.sin(this.slag.stand(p.dir)[0]) < -0.3 : p.dir === 'up'; this.voet = [px, py];
      if (!this.blink) out.push({ base: p.y + (boven && !this.slag.rond ? -1 : 0.5), z: 1, drawFn: (c) => this.slag.arm(c, px, py, p.dir, !!s.kist.slijpsteen) });
    }
    return out;
  }
  // levensbalkje boven een hoofd: wat er net af ging blijft even licht staan
  balk(c, x, y, v, na, a, b, n = 22) {
    c.fillStyle = '#0c0610'; c.fillRect(x - n / 2 - 1, y, n + 2, 6); c.fillStyle = '#4a2430'; c.fillRect(x - n / 2, y + 1, n, 4); c.fillStyle = '#ffe8b0'; c.fillRect(x - n / 2, y + 1, Math.round(n * na), 4);
    const w = Math.max(1, Math.round(n * v)); c.fillStyle = b; c.fillRect(x - n / 2, y + 1, w, 4); c.fillStyle = a; c.fillRect(x - n / 2, y + 1, w, 2);
  }
  // Frans zijn eigen balkje, een paar tellen na elke klap en zolang hij er slecht aan toe is
  mijnBalk(c) { const s = this.s, v = s.hp / this.max; if (!this.voet || this.neer || this.pauze || (this.baas && this.baas.st === 'klaar') || !(this.laat > 0 || v < 0.3)) return; const [x, y] = this.voet, laag = v < 0.3 && (this.g.time || performance.now() / 1000) * 5 % 2 < 1; this.balk(c, Math.round(x), Math.round(y) - 42, v, Math.max(v, this.toon / this.max), laag ? '#fff0a0' : v < 0.3 ? '#ff9040' : '#70e060', v < 0.3 ? '#c04020' : '#2c9040', 26); }
  wit(im) { const w = this._wit ||= new Map(); if (!w.has(im)) w.set(im, T.wit(im)); return w.get(im); }
  // donker, met licht van Frans zijn lamp, de fakkels en alles wat gloeit
  light(ctx, cx, cy) {
    if (!this.in) return; const g = this.g, W = g.vw + 2, H = g.vh + 2, s = this.s, f = g.floor, p = g.player, lm = this.lm ||= canvas(8, 8); if (lm.width !== W || lm.height !== H) { lm.width = W; lm.height = H; } const x = lm.getContext('2d'), G = this.gl ||= {};
    x.globalCompositeOperation = 'source-over'; x.fillStyle = `rgb(${this.L.licht})`; x.fillRect(0, 0, W, H); x.globalCompositeOperation = 'lighter';
    const L = [[p.x, p.y - 12, s.kist.lantaarn ? 128 : 92, [255, 224, 176]], ...f.lampen]; for (const d of this.ding) { if (d.soort === 'licht') L.push([d.x, d.y - 12, this.aan(d.id) ? 84 : 26, [70, 220, 200]]); else if (d.soort === 'zwaard' && !s.zwaard) L.push([d.x, d.y - 14, 46, [255, 244, 200]]); else if (d.soort === 'sleutel') L.push([d.x, d.y, 34, [255, 220, 110]]); else if (d.soort === 'deur' && s.baas) L.push([d.x, d.y - 8, 74, [255, 190, 100]]); } for (const q of this.schot) L.push([q.x, q.y - 6, 20, q.k === 'spore' ? [70, 210, 160] : [120, 90, 60]]); if (this.baas && this.baas.st !== 'slaap') L.push([this.baas.x, this.baas.y - 16, 90, [150, 120, 130]]); L.push(...this.slag.lichten(p));
    for (const [a, b, r, c, vuur] of L) { const X = a - cx, Y = b - cy; if (X < -r || Y < -r || X > W + r || Y > H + r) continue; const im = G[r + ':' + c] ||= T.gloed(r, c), q = vuur ? 1 + Math.sin(g.t * 11 + a) * 0.03 + Math.sin(g.t * 23 + b) * 0.02 : 1; x.drawImage(im, Math.round(X - r * q), Math.round(Y - r * q), r * 2 * q, r * 2 * q); }
    ctx.fillStyle = 'rgb(8,6,10)'; const l0 = Math.ceil(-cx), t0 = Math.ceil(-cy), r0 = Math.floor(f.w - cx), b0 = Math.floor(f.h - cy); if (l0 > 0) ctx.fillRect(0, 0, l0, H); if (t0 > 0) ctx.fillRect(0, 0, W, t0); if (r0 < W) ctx.fillRect(r0, 0, W - r0, H); if (b0 < H) ctx.fillRect(0, b0, W, H - b0); // buiten de kaart is het net zo donker als de rots
    ctx.globalCompositeOperation = 'multiply'; ctx.drawImage(lm, 0, 0); ctx.globalCompositeOperation = 'source-over';
  }
  bubble(ctx) { if (this.in) { this.wijs(ctx); this.mijnBalk(ctx); if (this.s.zwaard && this.voet) { const cam = this.g.cam; this.slag.boven(ctx, Math.floor(cam.x), Math.floor(cam.y), ...this.voet, !!this.s.kist.slijpsteen); } } if (this.in && this.roep && this.baas) this.g.high.bubble(ctx, this.roep.t, this.g.cam.x + this.g.vw / 2, this.g.cam.y + this.g.vh * 0.3, this.roep.l); }
}
export const grotCss = `
#l2hp, #l2doel { display: none; } #l2ui.grot #l2hot, #l2ui.grot #l2tel, #l2ui.grot #l2quest, #l2ui.grot #l2reg, #l2ui.grot #l2patl, #l2ui.grot #l2afp { display: none !important; }
#l2ui.grot #l2hp { position: absolute; right: calc(1.6vw + var(--u) * 16); bottom: 3vh; width: calc(var(--u) * 14); height: calc(var(--u) * 54); box-sizing: border-box; display: flex; flex-direction: column; align-items: center; border-width: calc(var(--u) * 4); border-image-width: calc(var(--u) * 4); }
#l2hp b { font-weight: 400; font-size: calc(var(--u) * 10); line-height: 0.9; color: #c02030; } #l2hp span { flex: 1; width: 100%; background: #6a3018; display: flex; flex-direction: column; justify-content: flex-end; overflow: hidden; }
#l2hp i { background: linear-gradient(90deg, #98182c 0 22%, #ff6070 22% 60%, #d83048 60%); border-top: 2px solid #ffd0d0; transition: height 0.2s; } #l2hp.laag { animation: soon 0.6s steps(2, jump-none) infinite; }
#l2ui.grot #l2act { right: calc(1.6vw + var(--u) * 40); }
#l2ui.grot #l2doel { position: absolute; left: 50%; top: 1.5vh; transform: translateX(-50%); display: block; text-align: center; white-space: nowrap; font-size: calc(var(--u) * 12); line-height: 1.15; padding: 0 calc(var(--u) * 4); border-width: calc(var(--u) * 4); border-image-width: calc(var(--u) * 4); }
#l2doel div { display: none; } #l2doel.baas div { display: block; width: calc(var(--u) * 130); height: calc(var(--u) * 6); background: #4a1c14; margin: calc(var(--u) * 1) 0 calc(var(--u) * 2); } #l2doel.baas i { display: block; height: 100%; background: linear-gradient(#ff8070, #d83038 50%, #981828); transition: width 0.2s; }
`;
