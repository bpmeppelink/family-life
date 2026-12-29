// De speelhoek rechts in de studio: grote aankopen uit het tabblad Mancave, en wat je ermee kunt doen. Kopen en sparen regelt projects.js.
import { canvas, Pen, PPM } from './pix.js';
import { cave } from './winkelart.js';
import { MiniGames } from './minigames.js';

const STUDIO = 3;
export const CAVE = {
  dartbord: { name: 'Dartbord', price: 250, een: 'een dartbord', text: 'Drie pijlen, één roos. Darten is een echt spel met sterren en medailles.', done: 'Het dartbord hangt rechts in de studio. Let een beetje op het behang!' },
  popcorn: { name: 'Popcornkar', price: 400, een: 'een popcornkar', text: 'Elke dag een verse bak. Daar krijg je energie van.', done: 'De popcornkar staat in de studio. Het ruikt er meteen naar bioscoop!' },
  flipperkast: { name: 'Flipperkast', price: 750, een: 'een flipperkast', text: 'Knipperende lampjes en een record om te verbreken.', done: 'De flipperkast staat in de studio. Niet tegen de kast duwen, dan gaat hij op tilt!' },
  jukebox: { name: 'Jukebox', price: 900, een: 'een jukebox', text: 'Gooi er een plaat op en dans mee. Je wordt er elke dag gelukkiger van.', done: 'De jukebox staat in de studio en gloeit in alle kleuren. Dansen maar!' },
  aquarium: { name: 'Aquarium', price: 1100, een: 'een aquarium', text: 'Met Bubbel, Citroen en Kapitein Rood. Voer ze elke dag, daar word je rustig van.', done: 'Het aquarium staat in de studio. Bubbel, Citroen en Kapitein Rood zwemmen al rond.' },
  massagestoel: { name: 'Massagestoel', price: 1300, een: 'een massagestoel', text: 'Trilt alle spierpijn weg. Eén keer per dag krijg je er veel energie van.', done: 'De massagestoel staat in de studio. Je rug zegt nu al dankjewel.' },
  pooltafel: { name: 'Pooltafel', price: 1600, een: 'een pooltafel', text: 'Speel elke dag een potje. Zit de band in de studio, dan speelt Manny mee.', done: 'De pooltafel staat midden in de speelhoek. Krijt je keu!' },
  motor: { name: 'Oude motor', price: 2800, een: 'een oude motor', text: 'Hij doet het nog niet. Sleutel er vijf dagen aan, dan brult hij weer.', done: 'De oude motor staat in de studio. Hij mist nog wat onderdelen, maar wat een schoonheid!' },
};
// plek (midden onder), wat er massief is (breedte, diepte), waar je staat en hoeveel beeldjes hij heeft
const SPOT = {
  dartbord: { at: [18.35, 3.1], base: 3.6, stand: [18.35, 4.6] }, jukebox: { at: [20.75, 4.3], solid: [1.8, 0.7], stand: [20.75, 4.7], n: 5, f: 3 }, flipperkast: { at: [22.6, 4.35], solid: [1.7, 0.8], stand: [22.6, 4.8], n: 2, f: 3 }, popcorn: { at: [24.45, 4.3], solid: [1.6, 0.7], stand: [24.45, 4.7], n: 3, f: 4 },
  pooltafel: { at: [20.2, 7.9], solid: [3.7, 1.7], stand: [20.2, 7.2], r: 2.5 }, massagestoel: { at: [24.2, 7.5], solid: [2.0, 0.9], stand: [24.2, 7.6], r: 1.4 }, motor: { at: [18.9, 9.95], solid: [3.3, 0.6], stand: [18.9, 9.3], r: 1.7 }, aquarium: { at: [23.7, 10.0], solid: [2.8, 0.6], stand: [23.7, 9.4], r: 1.5, n: 4, f: 3 },
};
const BOOGIE = [0, 4, 7, 9, 10, 9, 7, 4, 0, 4, 7, 9, 10, 9, 7, 4, 5, 9, 12, 14, 15, 14, 12, 9, 0, 4, 7, 9, 12, 7, 4, 0]; // eigen loopje
const SLEUTEL = ['Je schroeft het blok los. Er valt een muis uit. Hij bedankt je.', 'Nieuwe bougies erin. Je zit tot je ellebogen onder de olie.', 'De remmen doen het weer. Dat is fijn om te weten voordat hij rijdt.', 'Je hebt twee moeren over. Dat hoort vast zo.'];
const pick = (l) => l[Math.floor(Math.random() * l.length)];

const schaduw = (m) => { const w = Math.round(m * PPM) + 8, c = canvas(w, 13), p = new Pen(c.getContext('2d')); for (let y = 0; y < 13; y++) for (let x = 0; x < w; x++) { const r = Math.hypot((x - w / 2 + 0.5) / (w / 2), (y - 6) / 6.5); if (r < 1) p.px(x, y, `rgba(24,8,10,${r < 0.75 || (x + y) % 2 ? 0.34 : 0.17})`); } return c; }; // zelfde donkere plek op de vloer als onder de andere meubels

export class Mancave {
  constructor(projects) {
    this.p = projects; this.g = projects.g; const f = this.f = this.g.floors[STUDIO]; this.e = {}; this.schaduw = {}; this.solid = {};
    for (const [k, q] of Object.entries(SPOT)) { q.img = q.n ? Array.from({ length: q.n }, (_, i) => cave(k + i)) : [cave(k)]; this.e[k] = f.add(q.img[0], q.at[0], q.at[1], { alpha: 0, base: q.base || q.at[1] }); if (q.solid) this.schaduw[k] = f.add(schaduw(q.solid[0]), q.at[0], Math.min(10.08, q.at[1] + 0.22), { alpha: 0, base: 0.02 }); }
  }
  get s() { return this.g.state; }
  visuals() {
    for (const [k, q] of Object.entries(SPOT)) {
      const on = this.p.has(k); this.e[k].alpha = on ? 1 : 0; if (this.schaduw[k]) this.schaduw[k].alpha = on ? 1 : 0; if (!on || !q.solid || this.solid[k]) continue;
      this.solid[k] = true; const [w, d] = q.solid; this.f.block([q.at[0] - w / 2, q.at[1] - d, q.at[0] + w / 2, q.at[1]]);
    }
  }
  // de eerste keer per dag telt echt, daarna is het alleen nog gezellig
  _fun(k, happy, energy = 0) {
    const g = this.g, s = this.s, first = !s.today[`cave:${k}`]; s.today[`cave:${k}`] = 1;
    if (first) { s.happy = Math.min(100, s.happy + happy); s.energy = Math.min(100, s.energy + energy); g._gain(3); } g._hearts(g.player.x, g.player.y - 34); g.saver.soon(); return first;
  }
  actions(add) {
    const g = this.g, s = this.s, say = (t, n = 3) => g.hud.msg(t, n), on = (k, label, fn) => { if (this.p.has(k)) add(STUDIO, SPOT[k].stand, SPOT[k].r || 1.1, label, fn); };
    on('dartbord', 'Darten', () => g.hud.mini.play('darts', (n) => { this._fun('darts', 4); say(n >= 100 ? `${n} punten! Heel Ezinge kan het horen.` : `${n} punten met drie pijlen.`); }));
    on('popcorn', 'Popcorn maken', () => {
      if (s.today['cave:popcorn']) { say('De mais is op voor vandaag. Je lippen zijn ook al zout genoeg.'); return; }
      g._work(1.8, 'sizzle', 'hand', () => { g.sound.sfx('eat'); this._fun('popcorn', 4, 25); say('Een grote bak warme popcorn. De helft ligt op de grond, maar dat telt niet.'); });
    });
    on('flipperkast', 'Flipperen', () => {
      this.tilt = 3.4; this._doe(3.4, 'coin', () => {
        const n = Math.round((4 + Math.random() * 30 + (Math.random() < 0.12 ? 60 : 0)) * 1000) * 10, best = s.flipper || 0, t = n.toLocaleString('nl-NL'); this._fun('flipper', 5);
        if (n > best) { s.flipper = n; g.sound.sfx('done'); say(best ? `Nieuw record: ${t} punten!` : `${t} punten! Dat is je eerste record.`); } else { g.sound.sfx('bad'); say(`${t} punten. Je record is ${best.toLocaleString('nl-NL')}.`); }
      });
    });
    on('jukebox', 'Plaat opzetten', () => { this.dans = 5.4; this.noot = 0; this.nt = 0; this._doe(5.4, 'pop', () => { this.dans = 0; g.player.dir = 'down'; this._fun('jukebox', 10); say(pick(['Je danst alsof niemand kijkt. Er kijkt ook niemand.', 'Wat een plaat! Je heup kraakt op de maat mee.', 'Nog één keer. En dan echt de laatste.'])); }); });
    on('aquarium', s.today['cave:aquarium'] ? 'Naar de vissen kijken' : 'Vissen voeren', () => g._work(1.2, 'plant', 'hand', () => { say(this._fun('aquarium', 8) ? 'Bubbel, Citroen en Kapitein Rood happen het voer van het water.' : pick(['Kapitein Rood kijkt je aan. Hij weet iets.', 'Blub.', 'Citroen heeft zich weer in de schatkist verstopt.'])); }));
    on('massagestoel', 'In de massagestoel', () => this._sit());
    on('pooltafel', 'Potje poolen', () => {
      const manny = this.g.band.here, win = Math.random() < 0.55; this._doe(3, 'type', () => {
        g.sound.sfx(win ? 'done' : 'bad'); this._fun('pool', 7); if (manny) { s.pool = { ...s.pool, [win ? 'w' : 'v']: ((s.pool || {})[win ? 'w' : 'v'] || 0) + 1 }; say(`${win ? 'Gewonnen van Manny!' : 'Manny wint. Hij doet er een dansje bij.'} De stand is ${s.pool.w || 0} tegen ${s.pool.v || 0}.`); }
        else say(win ? 'Je speelt de tafel in één beurt leeg. En niemand die het ziet.' : 'De witte bal rolt in het gat. En daarna onder de bank.');
      }); this.klik = 0.5;
    });
    const n = s.motor || 0;
    on('motor', n >= 5 ? 'Motor starten' : 'Aan de motor sleutelen', () => {
      if (n >= 5) { this._vroem(); this._doe(2.2, 'pop', () => { this._fun('motor', 10); say(pick(['VROEM! De kippen zijn even van slag.', 'Wat een geluid! In de keuken trillen de kopjes.', 'Hij loopt als een zonnetje. Een heel luid zonnetje.'])); }); return; }
      if (s.today['cave:motor']) { say('Genoeg gesleuteld voor vandaag. Morgen weer verder.'); return; }
      g._work(2.4, 'hoe', 'hand', () => {
        this._fun('motor', 5); s.motor = n + 1; if (s.motor < 5) { say(`${SLEUTEL[n]} Nog ${5 - s.motor} ${s.motor === 4 ? 'dag' : 'dagen'} sleutelen.`, 4); return; }
        this._vroem(); g._confetti(); g._gain(30); s.happy = 100; g.hud.say('Je trapt hem aan. Eén keer. Twee keer. En dan... VROEM!\nDe oude motor doet het weer! Je hebt hem helemaal zelf gemaakt.'); g.hud.say('Sabine appt: Patricia vraagt of ons huis ontploft is. Of heb jij die motor aan de praat gekregen?');
      });
    });
  }
  _doe(sec, snd, fn) { const p = this.g.player; p.sit = true; this.g._work(sec, snd, null, () => { p.sit = false; fn(); }); } // bezig zonder dat er een hand of gereedschap in beeld komt
  _sit() {
    const g = this.g, s = this.s, p = g.player, back = [p.x, p.y, p.dir], [x, y] = SPOT.massagestoel.at; p.x = x * PPM; p.y = y * PPM + 1; p.dir = 'down'; p.sit = true; this.tril = 4.5;
    g._work(4.5, 'wash', null, () => { p.sit = false; this.tril = 0;[p.x, p.y, p.dir] = back; const first = this._fun('massage', 6, 40); g.hud.msg(first ? 'Je hele rug zoemt nog na. Je hebt weer energie voor tien.' : 'Lekker, maar je spieren zijn vandaag al los.', 3); });
  }
  _vroem() { // zelf opgewekt motorgeluid: een paar keer gas geven
    const s = this.g.sound, c = s.ctx, t = c.currentTime, o = c.createOscillator(), f = c.createBiquadFilter(), v = c.createGain(); o.type = 'sawtooth'; f.type = 'lowpass'; f.frequency.value = 520; o.frequency.setValueAtTime(38, t);
    for (const [a, h] of [[0.25, 95], [0.7, 48], [1.0, 130], [1.5, 55], [2.1, 42]]) o.frequency.linearRampToValueAtTime(h, t + a); v.gain.setValueAtTime(0.0001, t); v.gain.linearRampToValueAtTime(0.22, t + 0.15); v.gain.setValueAtTime(0.2, t + 1.7); v.gain.linearRampToValueAtTime(0.0001, t + 2.2);
    o.connect(f).connect(v).connect(s.master); o.start(t); o.stop(t + 2.3); this.rook = 2.2;
  }
  update(dt) {
    const g = this.g, t = g.t, p = g.player; if (g.floorIdx !== STUDIO) return;
    for (const [k, q] of Object.entries(SPOT)) if (q.n && this.p.has(k)) this.e[k].img = q.img[Math.floor(t * (k === 'jukebox' && this.dans > 0 ? 8 : k === 'flipperkast' && this.tilt > 0 ? 12 : q.f * 0.6)) % q.n];
    if (this.tilt > 0) { this.tilt -= dt; if (Math.random() < dt * 7) { g.sound.sfx(Math.random() < 0.3 ? 'coin' : 'plant'); g.particles.push({ x: 22.6 * PPM + (Math.random() - 0.5) * 18, y: 2.6 * PPM, vx: (Math.random() - 0.5) * 30, vy: -20, t: 0.6, c: pick(['#ffd840', '#f05868', '#58c8f8']) }); } }
    if (this.dans > 0) {
      this.dans -= dt; this.nt -= dt; p.dir = ['down', 'left', 'down', 'right'][Math.floor(t * 4) % 4];
      if (this.nt <= 0) { this.nt += 0.165; const n = BOOGIE[this.noot++ % BOOGIE.length], hz = (k) => 130.81 * 2 ** (k / 12); g.sound.note('piano', hz(n + 12), '', 0.7); if (this.noot % 2) g.sound.note('drums', 0, this.noot % 4 === 1 ? 'k' : 's', 0.5); g.particles.push({ x: 20.75 * PPM + (Math.random() - 0.5) * 26, y: 1.9 * PPM, vx: (Math.random() - 0.5) * 16, vy: -14, t: 0.9, c: pick(['#ffa840', '#c468e0', '#f8d038', '#58a0e8']) }); }
    }
    if (this.klik > 0 && g.busy > 0) { this.klik -= dt; if (this.klik <= 0) { this.klik = 0.35 + Math.random() * 0.4; g.sound.sfx('type'); } }
    if (this.tril > 0) { this.tril -= dt; p.x = SPOT.massagestoel.at[0] * PPM + (Math.floor(t * 22) % 2 ? 0.5 : -0.5); }
    if (this.rook > 0) { this.rook -= dt; this.e.motor.x = Math.round(SPOT.motor.at[0] * PPM - 27) + (Math.floor(t * 24) % 2); if (Math.random() < dt * 22) g.particles.push({ x: 17.4 * PPM, y: 9.6 * PPM, vx: -14 - Math.random() * 20, vy: -8 - Math.random() * 10, t: 1, c: pick(['#c8ccd4', '#9ca0ac', '#e8ecf0']) }); }
  }
}

// ---------- darten: eerst links-rechts mikken, dan hoog-laag; elke tik zet een lijn vast ----------
const W = 264, H = 176, CX = 132, CY = 93, R = 58, VAK = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5];
export function dartScore(dx, dy) { // punten op deze plek, met de naam van het vak
  const r = Math.hypot(dx, dy) / R; if (r < 0.09) return [50, 'Roos!']; if (r < 0.19) return [25, 'Buitenste roos']; if (r > 1) return [0, 'Mis!'];
  const n = VAK[Math.floor((((Math.atan2(dx, -dy) * 180) / Math.PI + 369) % 360) / 18) % 20]; return r > 0.9 ? [n * 2, `Dubbel ${n}!`] : r > 0.53 && r < 0.64 ? [n * 3, `Driedubbel ${n}!`] : [n, `${n}`];
}
let doek = null;
const bord = () => doek ||= (() => { // houten muur met het bord, in hele pixels
  const c = canvas(W, H), x = c.getContext('2d'), p = new Pen(x);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const k = i % 22, d = ((i * 7 + j * 3) % 11 === 0 ? 1 : 0) + (Math.sin(j / 5 + Math.floor(i / 22) * 2.1 + k * 0.4) > 0.86 ? 1 : 0); p.px(i, j, k === 0 ? '#2c1610' : k === 1 ? '#8c5834' : ['#6c3f24', '#623820', '#57301a'][d]); }
  for (let r = 100; r > 66; r -= 6) p.ellipse(CX, CY - 6, r, r * 0.86, `rgba(255,214,140,${0.05})`); p.ellipse(CX + 3, CY + 5, R + 15, R + 15, 'rgba(20,8,8,0.45)'); p.ellipse(CX, CY, R + 15, R + 15, '#0c0a10'); p.ellipse(CX, CY, R + 14, R + 14, '#24222c');
  for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
    const r = Math.hypot(i, j) / R; if (r > 1) continue; const a = ((Math.atan2(i, -j) * 180) / Math.PI + 369) % 360, v = Math.floor(a / 18) % 2, ring = r > 0.9 || (r > 0.53 && r < 0.64), licht = (i + j) / R < -0.5 && (i + j) % 2 === 0;
    const draad = Math.min(a % 18, 18 - (a % 18)) * r * R * 0.01745 < 0.5 || [0.09, 0.19, 0.53, 0.64, 0.9].some((q) => Math.abs(r - q) * R < 0.5);
    p.px(CX + i, CY + j, r < 0.09 ? '#e03030' : r < 0.19 ? '#2c9850' : draad ? '#a8a8b4' : ring ? (v ? (licht ? '#48b868' : '#2c9850') : licht ? '#f05850' : '#d42c34') : v ? (licht ? '#fff0cc' : '#ecd8ac') : licht ? '#34303c' : '#201e28');
  }
  x.font = '13px "Jersey 15"'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#f4f0e4'; VAK.forEach((n, i) => { const a = (i * Math.PI) / 10; x.fillText(n, CX + Math.sin(a) * (R + 8), CY - Math.cos(a) * (R + 8)); }); x.textBaseline = 'alphabetic'; return c;
})();
const pijl = (p, x, y, c) => { p.line(x + 1, y + 1, x + 9, y + 9, 'rgba(10,4,8,0.5)'); p.line(x, y, x + 3, y + 2, '#e8ecf4'); p.line(x + 3, y + 2, x + 8, y + 6, '#b8a060'); p.line(x + 3, y + 3, x + 8, y + 7, '#7c6430'); p.poly([[x + 8, y + 5], [x + 15, y + 6], [x + 14, y + 13], [x + 8, y + 9]], c); p.line(x + 9, y + 7, x + 14, y + 10, '#ffffff'); };

Object.assign(MiniGames.prototype, {
  darts() {
    const G = { text: 'Tik om te mikken: eerst opzij, dan omhoog', darts: [], som: 0, mik: 0, u: Math.random() * 2, x: CX, y: CY, wacht: 0, kop: '' }, snel = 1 + this.lvl * 0.14;
    const heen = (u) => 1 - Math.abs((u % 2) - 1) * 2; // van -1 naar 1 en terug
    G.tap = () => {
      if (G.wacht > 0 || G.darts.length >= 3) return; if (!G.mik) { G.mik = 1; G.u = Math.random() * 2; this.sfx('type'); return; }
      const [n, naam] = dartScore(G.x - CX, G.y - CY); G.darts.push([Math.round(G.x), Math.round(G.y)]); G.som += n; G.kop = naam; G.wacht = 0.9; G.mik = 0; G.u = Math.random() * 2; this.sfx('hoe'); if (n >= 25) this.sfx('coin'); this.puff(G.x, G.y, n >= 25 ? ['#ffe860', '#ffffff'] : ['#e8d0a0', '#a87848'], n >= 25 ? 16 : 6, 70, 120, 2);
    };
    G.key = (c) => c === 'Space' && G.tap(); G.auto = () => { G.x = CX; G.y = CY; G.mik = 1; G.wacht = 0; G.tap(); };
    G.draw = (x, dt) => {
      const P = new Pen(x), klaar = G.darts.length >= 3; x.drawImage(bord(), 0, 0);
      if (G.wacht > 0) { G.wacht -= dt; if (G.wacht <= 0 && klaar && !this.over) this.finish(G.som, `${G.som} punten!`, G.som >= 90 ? 3 : G.som >= 50 ? 2 : G.som >= 20 ? 1 : 0, G.som); }
      else if (!klaar && !this.over) { G.u += dt * 0.92 * snel; const v = heen(G.u) * (R + 8); if (G.mik) G.y = CY + v; else { G.x = CX + v; G.y = CY; } }
      G.darts.forEach(([a, b], i) => pijl(P, a, b, ['#e83840', '#3890e8', '#f8c030'][i]));
      if (G.wacht <= 0 && !klaar && !this.over) {
        const a = Math.round(G.x), b = Math.round(G.y); P.rect(a - 1, 4, 3, H - 30, 'rgba(20,8,8,0.5)'); P.rect(a, 4, 1, H - 30, G.mik ? '#ffe860' : '#ffffff'); if (G.mik) { P.rect(52, b - 1, 160, 3, 'rgba(20,8,8,0.5)'); P.rect(52, b, 160, 1, '#ffffff'); P.rect(a - 3, b, 7, 1, '#ff5040'); P.rect(a, b - 3, 1, 7, '#ff5040'); }
      }
      const txt = (s, a, b, z, c) => { x.font = `${z}px "Jersey 15"`; x.textAlign = 'left'; x.fillStyle = '#1c1020'; for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1]]) x.fillText(s, a + i, b + j); x.fillStyle = c; x.fillText(s, a, b); };
      txt(`${G.som}`, 10, 150, 28, '#ffffff'); txt('punten', 10, 162, 12, '#ffe0a0'); for (let i = 0; i < 3 - G.darts.length; i++) pijl(P, 212 + i * 15, 142, ['#e83840', '#3890e8', '#f8c030'][G.darts.length + i]); if (G.wacht > 0 && !this.over) txt(G.kop, 10, 124, 16, '#ffe860');
    };
    return G;
  },
});
