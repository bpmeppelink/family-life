// Dingen om te doen in de overige kamers: bedden, mailtjes, was opvouwen, speelgoed, spiegel, wc, een zoek boek, de post en nog wat pleziertjes.
import { makeSprite, PPM, rng } from './pix.js';
import './homegames.js';
import './mailbox.js';

const ZOLDER = 1, HUIS = 2;
const pick = (l) => l[Math.floor(Math.random() * l.length)];

// ---------- bedden ----------
const BEDS = {
  gast: { floor: HUIS, at: [16.3, 15.3], r: 1.2, label: 'Logeerbed opmaken', text: 'Het logeerbed ligt er weer netjes bij.' },
  kind: { floor: ZOLDER, at: [2.0, 5.7], r: 1.2, label: 'Kinderbed opmaken', text: 'Het kinderbed is opgemaakt.' },
  zolder: { floor: ZOLDER, at: [10.2, 24.9], r: 1.3, label: 'Zolderbed opmaken', text: 'Het zolderbed is opgemaakt.' },
};

// ---------- het boek van Sabina: elke dag ergens anders ----------
const BOOK = [
  { floor: HUIS, at: [16.4, 24.4], hint: 'Ik las het languit, met mijn voeten op een kussen.', found: 'Het zat tussen de kussens van de bank.', miss: 'Tussen de kussens van de bank liggen alleen kruimels. En een sok.' },
  { floor: HUIS, at: [12.3, 23.8], hint: 'Ik zat heerlijk in de luie stoel in de woonkamer.', found: 'Het lag op de luie stoel. Je hebt er zelf gisteren nog op gezeten.', miss: 'Op de luie stoel ligt alleen de afstandsbediening.' },
  { floor: HUIS, at: [6.2, 28.6], hint: 'Ik had midden in de nacht opeens zin in ijs.', found: 'Het lag in de koelkast, tussen de kaas en de melk. Lekker fris.', miss: 'In de koelkast ligt geen boek. Wel een halve komkommer.' },
  { floor: HUIS, at: [15.6, 9.2], hint: 'Ik zat onder een zachte vacht, in de kamer met de computer.', found: 'Het lag onder de schapenvacht in de werkkamer.', miss: 'Onder de schapenvacht ligt niks. Wel lekker zacht.' },
  { floor: HUIS, at: [1.95, 24.2], hint: 'Ik las een stukje tijdens het tandenpoetsen.', found: 'Het lag naast de wastafel. Er zit tandpasta op de kaft.', miss: 'Bij de wastafel liggen drie lege tubes tandpasta.' },
  { floor: HUIS, at: [7.4, 17.0], hint: 'Ik zat ergens waar niemand me kwam storen, met de deur op slot.', found: 'Het lag op het plankje in de wc. Natuurlijk.', miss: 'Op het plankje in de wc ligt alleen een extra rol papier.' },
  { floor: ZOLDER, at: [6.4, 4.9], hint: 'Ik zat aan een heel klein bureautje, met mijn knieën tegen mijn kin.', found: 'Het lag op het kleine bureau in de kinderkamer.', miss: 'Op het kleine bureau ligt een tekening van een kip. Best goed.' },
];
const CASE = [14.0, 21.6];
const CHAIR = [12.3, 23.8]; // de luie stoel in de woonkamer

const POST = ['Een folder: twee broden halen, één betalen. Bakker Joost pakt uit!', 'Een briefje van Sabina: "Ik moest al vroeg weg en jij snurkte nog. Vergeet de vuilnis niet. Kus!"', 'Een brief van de gemeente. Zeven bladzijden, en je snapt er niks van.', 'De buurtkrant. Op de voorpagina: "Kip steekt over in Ezinge".', 'Een rekening voor de buren. Die gooi je straks daar in de bus.', 'Een briefje zonder naam, met een kus van lippenstift. Van wie zou dat nou zijn?', 'Een kaart uit Spanje. Je hebt geen idee wie Gerda is.', 'Een folder over trapliften. Zo oud ben je toch nog niet?'];
const SNACK = ['Een kroket uit de muur. Je brandt je tong, maar het is het waard.', 'Een frikandel! Sabina hoeft dit niet te weten.', 'Een kaassoufflé. De kaas is heter dan de zon.'];

// ---------- speelgoed ----------
const TOYS = [
  [2.9, 5.6, (p) => { p.ellipse(3, 2, 2, 2, '#a86830'); p.ellipse(9, 2, 2, 2, '#a86830'); p.ellipse(6, 4, 4, 3, '#c88848'); p.ellipse(6, 9, 5, 4, '#c88848'); p.ellipse(6, 9, 3, 3, '#ecc890'); p.ellipse(6, 5, 2, 1, '#ecc890'); p.px(4, 3, '#201820'); p.px(8, 3, '#201820'); p.px(6, 5, '#201820'); }],
  [4.6, 7.3, (p) => { p.rect(1, 3, 11, 5, '#d83830'); p.rect(3, 0, 6, 4, '#f07058'); p.rect(4, 1, 4, 2, '#b8e4f4'); p.rect(1, 3, 11, 1, '#ff9880'); p.ellipse(3, 8, 2, 2, '#26262e'); p.ellipse(9, 8, 2, 2, '#26262e'); }],
  [2.5, 7.9, (p) => { p.rect(0, 5, 6, 6, '#4888e0'); p.rect(0, 5, 6, 1, '#a0c8ff'); p.rect(7, 5, 6, 6, '#48a848'); p.rect(7, 5, 6, 1, '#a0e890'); p.rect(3, 0, 6, 5, '#f0c030'); p.rect(3, 0, 6, 1, '#fff0a0'); }],
  [3.8, 6.4, (p) => { p.ellipse(5, 5, 5, 5, '#f4f0e8'); p.rect(0, 4, 11, 3, '#e84870'); p.rect(3, 1, 3, 2, '#ffffff'); }],
  [5.1, 6.1, (p) => { p.poly([[0, 9], [3, 5], [8, 4], [10, 0], [14, 0], [14, 4], [11, 5], [10, 10], [3, 10]], '#48a868'); p.rect(3, 9, 2, 3, '#2c7848'); p.rect(8, 9, 2, 3, '#2c7848'); p.px(12, 1, '#201820'); p.rect(4, 6, 5, 1, '#90e098'); }],
];

const NOTE = ['#ffe058', '#78d8f8', '#ff90b8'].map((c) => makeSprite(6, 8, (p) => { p.rect(3, 0, 1, 6, c); p.rect(3, 0, 3, 2, c); p.rect(1, 5, 3, 2, c); }));
const LOOP = [261.6, 329.6, 392, 440, 392, 329.6, 293.7, 349.2, 440, 523.3, 440, 349.2, 392, 493.9, 392, 293.7], LOW = [130.8, 146.8, 174.6, 98]; // eigen loopje

export class RoomWork {
  constructor(game) {
    this.g = game; this.radio = false; this.t = 0; this.beat = 0;
    const H = game.floors[HUIS], Z = game.floors[ZOLDER], add = (f, img, x, y, base) => f.add(img, x, y, { group: 'in', base });
    const cloth = (p, l) => l.forEach(([x, y, rx, ry, a, b]) => { p.ellipse(x, y, rx, ry, a); p.ellipse(x - 1, y - 1, rx - 1, ry - 1, b); });
    this.e = {
      vouwHoop: add(H, makeSprite(18, 13, (p) => { cloth(p, [[5, 9, 5, 3, '#2c4478', '#5878b8'], [12, 9, 5, 3, '#a02828', '#d84840'], [9, 5, 5, 4, '#2868a8', '#58a0e0'], [6, 4, 3, 2, '#c8b898', '#f4ecd8']]); p.rect(12, 10, 5, 2, '#d84840'); }), 13.1, 12.95, 13.77),
      vouwStapel: add(H, makeSprite(14, 10, (p) => [['#4c6cac', '#88a8e0'], ['#4890d8', '#98d0ff'], ['#c83830', '#ff8870']].forEach(([a, b], i) => { p.rect(0, 7 - i * 3, 14, 3, a); p.rect(0, 7 - i * 3, 14, 1, b); p.rect(13, 7 - i * 3, 1, 3, a); })), 13.1, 12.9, 13.77),
      mail: add(H, makeSprite(10, 7, (p) => { p.rect(0, 0, 10, 7, '#fffaf0'); p.line(0, 0, 4, 4, '#b89878'); p.line(9, 0, 5, 4, '#b89878'); p.rect(7, 0, 3, 3, '#f03838'); }), 15.2, 3.4, 4.76),
      spiegel: add(H, makeSprite(9, 19, (p) => { p.ellipse(4, 9, 4, 9, '#8c9c90'); for (const [x, y] of [[2, 4], [5, 7], [3, 12], [5, 14]]) { p.rect(x, y, 2, 2, '#5c6c60'); p.rect(x, y + 2, 1, 2, '#c4d0c4'); } }, { outline: false }), 4.02, 18.5, 19.6),
      plas: add(H, makeSprite(27, 9, (p) => { p.ellipse(13, 4, 13, 4, '#5c98b0'); p.ellipse(12, 4, 10, 3, '#8cc4d8'); p.rect(5, 3, 5, 1, '#d4f0f8'); p.rect(15, 5, 4, 1, '#d4f0f8'); }, { outline: false }), 6.95, 18.05, 16.7),
      water: add(H, makeSprite(7, 5, (p) => { p.ellipse(3, 2, 3, 2, '#7c9874'); p.rect(2, 1, 3, 1, '#a8bc90'); }, { outline: false }), 6.6, 17.15, 17.46),
      plopper: add(H, makeSprite(7, 15, (p) => { p.rect(3, 0, 2, 11, '#c07838'); p.rect(3, 0, 1, 11, '#f0b878'); p.poly([[2, 10], [6, 10], [8, 14], [0, 14]], '#c83828'); p.rect(1, 13, 6, 1, '#902018'); }), 7.45, 17.5, 17.5),
      post: add(H, makeSprite(14, 9, (p) => { p.rect(4, 0, 10, 7, '#f0d890'); p.rect(0, 2, 10, 7, '#fffaf0'); p.line(0, 2, 4, 6, '#b89878'); p.line(9, 2, 5, 6, '#b89878'); p.rect(7, 7, 2, 1, '#e84848'); }), 9.55, 4.25, 3.6),
      gat: add(H, makeSprite(4, 6, (p) => p.rect(0, 0, 4, 6, '#1c1420'), { outline: false }), 14.3, 20.42, 21.3),
      boek: add(H, makeSprite(4, 6, (p) => { p.rect(0, 0, 4, 6, '#e83870'); p.rect(0, 0, 1, 6, '#ff98b8'); p.rect(1, 1, 3, 1, '#ffe070'); p.rect(1, 4, 3, 1, '#ffe070'); }, { outline: false }), 14.3, 20.42, 21.3),
    };
    this.toys = TOYS.map(([x, y, d]) => add(Z, makeSprite(15, 13, d), x, y, y));
  }
  // elke dag alle bedden, en van de rest een wisselend deel (de eerste keer alles)
  fresh(day, first = false) {
    const r = rng(day * 4057 + 11), on = () => first || r() < 0.65;
    return { bed: { gast: true, kind: true, zolder: true }, vouw: on(), mail: on(), spiegel: on(), wc: on(), speel: on() ? [0, 1, 2, 3, 4] : [], post: Math.floor(r() * POST.length), boek: { at: Math.floor(r() * BOOK.length), st: on() ? 'weg' : 'terug', seen: [] }, snack: 0, dutje: true, douche: true };
  }
  get s() { const c = this.g.state.chores; if (!c) return null; return (c.home ||= this.fresh(this.g.state.day, true)); }
  visuals() {
    const h = this.s, e = this.e, on = (q, v) => { q.alpha = v ? 1 : 0; }; if (!h) return;
    const p = { gast: this.g.floors[HUIS].props.gast, kind: this.g.floors[ZOLDER].props.kind, zolder: this.g.floors[ZOLDER].props.zolder };
    for (const k of Object.keys(BEDS)) p[k].e.img = h.bed[k] ? p[k].messy : p[k].made;
    on(e.vouwHoop, h.vouw); on(e.vouwStapel, !h.vouw); on(e.mail, h.mail); on(e.spiegel, h.spiegel); on(e.plas, h.wc); on(e.water, h.wc); on(e.post, h.post >= 0); on(e.gat, h.boek.st !== 'terug'); on(e.boek, h.boek.st === 'terug');
    this.toys.forEach((t, i) => on(t, h.speel.includes(i)));
  }
  list() {
    const h = this.s; if (!h) return []; const b = Object.values(h.bed).filter(Boolean).length;
    return [
      { label: `Andere bedden opmaken${b ? ` (nog ${b})` : ''}`, done: !b }, { label: 'Kleren opvouwen (logeerkamer)', done: !h.vouw }, { label: 'Mailtjes van kantoor (werkkamer)', done: !h.mail },
      { label: 'Spiegel poetsen (badkamer)', done: !h.spiegel }, { label: 'Wc ontstoppen', done: !h.wc }, { label: `Speelgoed opruimen${h.speel.length ? ` (nog ${h.speel.length}, zolder)` : ''}`, done: !h.speel.length }, { label: 'Boek van Sabina zoeken', done: h.boek.st === 'terug' },
    ];
  }
  // dezelfde lijst acties als in index.js: add(verdieping, plek, straal, tekst op de knop, wat er gebeurt)
  actions(add) {
    const g = this.g, s = g.state, h = this.s, hud = g.hud; if (!h) return;
    const ok = (text, ev) => { this.visuals(); g._choreDone(text, ev); };
    for (const [k, b] of Object.entries(BEDS)) if (h.bed[k]) add(b.floor, b.at, b.r, b.label, () => g._work(0.9, 'scrub', 'hand', () => { h.bed[k] = false; ok(b.text, 'bed2'); })); else add(b.floor, b.at, b.r, 'Slapen', () => g._askSleep());
    if (h.vouw) add(HUIS, [13.1, 13.9], 1.1, 'Kleren opvouwen', () => hud.mini.play('vouwen', () => { h.vouw = false; ok('De kleren liggen netjes op een stapel.', 'fold'); }));
    if (h.mail) add(HUIS, [14.9, 5.5], 1.2, 'Mailtjes lezen', () => hud.mini.play('mail', (st) => { h.mail = false; s.coins += st * 2; g.sound.sfx('coin'); ok(st ? `Je inbox is leeg! Je oude baas maakt ${st * 2} munten over, voor de moeite.` : 'Je inbox is leeg, maar je oude baas betaalt niks.', 'mail'); }));
    if (h.spiegel) add(HUIS, [3.7, 19.8], 0.9, 'Spiegel poetsen', () => hud.mini.play('spiegel', () => { h.spiegel = false; ok('De spiegel glimt weer.', 'mirror'); }));
    if (h.douche !== false || s.today.slip) add(HUIS, [1.8, 21.1], 1.0, 'Douchen', () => g._work(1.8, 'water', 'sponge', () => { h.douche = false; s.energy = Math.min(100, s.energy + 12); s.happy = Math.min(100, s.happy + 3); g.sound.sfx('done'); hud.msg(g.bell.washed() ? 'Alle sporen zijn weg. Sabina heeft niks gemerkt.' : 'Lekker fris! Je zong het hele liedje, en best goed ook.', 2.5); g._gain(3); g.prog.ev('shower'); }));
    if (h.wc) add(HUIS, [6.6, 17.6], 1.0, 'Wc ontstoppen', () => hud.mini.play('plopper', () => { h.wc = false; ok('De wc spoelt weer door. Het badeendje mag weg.', 'plunge'); }));
    for (const i of h.speel) add(ZOLDER, [TOYS[i][0], TOYS[i][1] - 0.2], 0.75, 'Speelgoed opruimen', () => g._work(0.3, 'pop', 'hand', () => { h.speel = h.speel.filter((q) => q !== i); this.visuals(); if (h.speel.length) { g._gain(2); g.prog.ev('toy'); } else ok('Al het speelgoed is opgeruimd.', 'toy'); }));
    if (h.post >= 0 && !g.bell.waiting) add(HUIS, [9.5, 4.1], 0.9, 'Post oprapen', () => { const t = POST[h.post]; h.post = -1; this.visuals(); g.sound.sfx('pop'); s.happy = Math.min(100, s.happy + 2); if (g.dak.vraagt('post')) g.dak.post(); else hud.msg(t, 4); g._gain(2); g.prog.ev('post'); });
    this._book(add, h, ok);
    // even iets voor jezelf
    add(ZOLDER, [11.0, 13.0], 1.1, 'Snack kopen (3 munten)', () => {
      if (h.snack >= 2) { g.sound.sfx('bad'); hud.msg('Twee snacks op een dag is wel genoeg. Je broek knelt al.', 2.5); return; } if (s.coins < 3) { g.sound.sfx('bad'); hud.msg('Je hebt niet genoeg munten.', 2); return; }
      s.coins -= 3; g.sound.sfx('coin'); g._work(0.7, 'eat', 'hand', () => { h.snack++; s.energy = Math.min(100, s.energy + 15); g._hearts(g.player.x, g.player.y - 34); hud.msg(pick(SNACK), 3); g.prog.ev('snack'); });
    });
    // één dutje per dag, tot acht uur 's avonds: in de bedstee (daar kan ook een hele nacht) of in de luie stoel
    const nap = h.dutje !== false && s.time <= 20 * 60, doze = { label: 'Dutje van een uur', fn: () => this._nap() };
    add(ZOLDER, [8.9, 5.3], 1.1, nap ? 'Dutje doen of slapen' : 'Slapen', () => g._askSleep(nap ? [doze] : []));
    add(HUIS, CHAIR, 1.0, 'Dutje doen', () => {
      if (g.drama.hot) { hud.msg('Een dutje? Nu? Er is geen tijd!', 2); return; }
      if (!nap) { hud.msg(h.dutje === false ? 'Je hebt vandaag al een dutje gedaan. Nu ben je klaarwakker.' : 'Het is te laat voor een dutje. Ga maar lekker naar bed.', 2.5); return; }
      hud.menus.ask('De luie stoel zit heerlijk. Wil je even een dutje doen?', [doze, { label: 'Nog niet' }]);
    });
    add(ZOLDER, [5.1, 25.3], 1.1, this.radio ? 'Muziek uitzetten' : 'Muziek aanzetten', () => { this.radio = !this.radio; this.t = 0; g.sound.sfx('pop'); if (this.radio) { hud.msg('Lekker nummer! Niemand kijkt, dus dans maar mee.', 2.5); if (!s.today.radio) { s.happy = Math.min(100, s.happy + 4); g._gain(2); } g.prog.ev('radio'); } });
  }
  _nap() {
    const g = this.g, s = g.state, hud = g.hud;
    this.s.dutje = false; g._switching = true; hud.fade(true, 'Een uurtje later...'); g.sound.sfx('sleep');
    setTimeout(() => { s.time += 60; s.energy = Math.min(100, s.energy + 25); g._switching = false; hud.fade(false); hud.msg('Dat was een heerlijk dutje. Je hebt weer energie.', 2.5); g.prog.ev('nap'); g.saver.soon(); }, 2200);
  }
  _book(add, h, ok) {
    const g = this.g, b = h.boek, spot = BOOK[b.at], hint = `Sabina appt: Mijn boek is kwijt! ${spot.hint}`;
    if (b.st === 'weg' || b.st === 'zoek') add(HUIS, CASE, 1.2, b.st === 'weg' ? 'Boek van Sabina zoeken' : 'Tip van Sabina lezen', () => { b.st = 'zoek'; g.sound.sfx('app'); g.hud.msg(hint, 6); g.saver.soon(); });
    if (b.st === 'mee') add(HUIS, CASE, 1.2, 'Boek terugzetten', () => { b.st = 'terug'; ok('Sabina appt: Mijn boek! Je bent een schat. Nu weet ik eindelijk hoe het afloopt.', 'book'); });
    if (b.st === 'zoek') BOOK.forEach((q, i) => { if (!b.seen.includes(i)) add(q.floor, q.at, 1.0, 'Hier zoeken', () => g._work(0.6, 'dust', 'hand', () => {
      b.seen.push(i); if (i === b.at) { b.st = 'mee'; g.sound.sfx('done'); g._gain(4); g.hud.msg(`Gevonden! ${q.found} Zet het terug in de boekenkast in de woonkamer.`, 5); } else { g.sound.sfx('bad'); g.hud.msg(q.miss, 3); } g.saver.soon();
    })); });
  }
  update(dt) { // de radio op zolder
    const g = this.g; if (!this.radio) return; if (g.phase !== 'play' || g.floorIdx !== ZOLDER) { if (g.floorIdx !== ZOLDER) this.radio = false; return; }
    this.t -= dt; if (this.t > 0 || g.hud.mini.game) return; this.t += 0.24; if (this.t < 0) this.t = 0.24;
    const n = this.beat++, far = Math.hypot(g.player.x / PPM - 5.1, g.player.y / PPM - 25.3), v = Math.max(0.08, 0.3 - far * 0.015);
    if (g.sound) { g.sound.note('piano', LOOP[n % 16] * (n % 64 >= 32 ? 1.5 : 1), 'C', v); if (n % 4 === 0) g.sound.note('gitaar', LOW[(n >> 2) % 4], 'C', v); g.sound.note('drums', 0, n % 4 === 2 ? 's' : n % 4 === 0 ? 'k' : 'h', v * 0.7); }
    if (n % 3 === 0) g.particles.push({ x: (5.1 + (Math.random() - 0.5) * 1.6) * PPM, y: 24.6 * PPM, vx: (Math.random() - 0.5) * 12, vy: -16, t: 1.4, img: NOTE[n % 3 ? 1 : (n / 3) % 3] });
  }
}
