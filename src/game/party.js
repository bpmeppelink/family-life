// Eens in de drie avonden is het feest bij buurvrouw Patricia: gekleurd licht achter de ramen, slingers buiten en doffe muziek.
import { PPM, Pen } from './pix.js';
import { GLOW, WINDOWS, windowImg, spillImg, lights, flags, lantern, PartyRoom } from './partyart.js';
import { portrait } from './portraits.js';

export const GATE = [9.3, 24.4];              // hier glipt Frans door de schutting
const FROM = 20.5, TILL = 25.5;
const pick = (l) => l[Math.floor(Math.random() * l.length)];
export const isParty = (s) => s.day % 3 === 1 && s.time >= FROM * 60 && s.time < TILL * 60;
const INVITE = ['Hoor je dat, Frans? Feestje! Mijn man slaapt door alles heen. Trek iets aan wat makkelijk weer uit kan.', 'Ik heb een discobal, drie flessen wijn en geen danspartner. Raad eens aan wie ik denk?', 'Het is hier zo warm op de dansvloer dat er van alles uitgaat. Alleen het licht nog niet. Kom je?'];
const HELLO = ['Daar is mijn lekkere buurman! Kom, leg je handen maar op mijn heupen. Dansen, Frans!', 'Je bent er! Niet verlegen zijn, ik doe het voor. Wil je dansen?', 'Eindelijk iemand die langer dan één nummer volhoudt. Dans je met me?'];
const MORE = [['Au, mijn tenen! Geeft niks, ik hou van een man die nog wat moet leren. Nog een keer?', 'Je danst als een tuinhek, Frans. Maar wel een lekker tuinhek. Nog een nummer?'], ['Zo! Jij kunt met je heupen draaien. Ik ben helemaal buiten adem. Nog een dansje?', 'Je hebt ritme in je lijf, Frans. Dat zie ik graag. Nog een nummer, wat langzamer en dichterbij?']];
const LAST = ['Iedereen is naar huis, Frans. Nou ja, bijna iedereen. Help je me nog even met... opruimen?', 'De muziek is uit, maar ik nog lang niet. Blijf je nog even?'];
const BYE = ['Nu al? Ik dans nog wel even voor jouw raam.', 'Welterusten, buurman. Als je niet kunt slapen, weet je waar ik lig.'];
const AFTER = ['Dat was een mooi slotnummer, Frans. Jammer dat het maar tien minuten duurde.', 'Er is niks opgeruimd, maar wat was het gezellig!'];

export class Party {
  constructor(game) { this.g = game; this.k = 0; this.in = false; }
  get on() { return isParty(this.g.state); }
  get open() { const s = this.g.state; return this.on && !s.today.been && !this.in && !this.g.secret.quiet; }
  update(dt) {
    const g = this.g, s = g.state, p = g.player, on = this.on && g.phase === 'play'; this.k += Math.max(-dt * 0.5, Math.min(dt * 0.5, (on ? 1 : 0) - this.k));
    if (this.dancing && !g.hud.mini.game) { this.dancing = false; this.leave(`Patricia: ${pick(BYE)}`); } // op het kruisje getikt
    const far = Math.hypot(p.x / PPM - 4, p.y / PPM - 23); // hoe dichterbij, hoe harder; binnen hoor je alleen de bas
    g.sound.party(this.in ? 0 : this.k * (g.floorIdx === 0 ? Math.max(0.22, 1 - far / 22) : g.floorIdx >= 3 ? 0 : 0.16), g.floorIdx !== 0);
    if (on && !s.today.asked && s.time > FROM * 60 + 6 && !this.in) { if (g.pat.send({ kind: 'party', q: g.band.invite || pick(INVITE), yes: 'Ik kom eraan!', no: 'Ik blijf thuis', ok: 'Mooi. Naast de regenton zit een plank los in de schutting, bij het lampionnetje. Glip er maar door!', nope: pick(BYE) })) s.today.asked = true; }
  }
  enter() {
    const g = this.g; this.in = true; this.round = 0; g._switching = true; g.hud.fade(true); g.sound.sfx('pop'); setTimeout(() => { this.show = true; g.hud.fade(false); }, 500); setTimeout(() => this.ask(pick(HELLO), 'Dansen!'), 2300);
  }
  ask(q, yes) { this.g.hud.menus.ask(`Patricia: ${q}`, [...this.g.band.option(), { label: yes, fn: () => this.dance() }, { label: 'Naar huis', fn: () => this.leave(`Patricia: ${pick(BYE)}`) }], portrait('Patricia')); }
  dance() {
    const g = this.g, s = g.state; this.dancing = true; g.hud.mini.play('dans', (st) => {
      this.dancing = false; this.round++; s.energy = Math.max(4, s.energy - 12); s.happy = Math.min(100, s.happy + 2 + st * 2); s.time += 40; g.prog.xp(3 + st * 2);
      if (this.round >= 3 || s.time >= 24.5 * 60) g.hud.menus.ask(`Patricia: ${pick(LAST)}`, [{ label: 'Nee, naar huis', fn: () => { g.secret.no(); this.leave(`Patricia: ${pick(BYE)}`); } }, { label: 'Nog even blijven', fn: () => this.stay() }], portrait('Patricia'));
      else this.ask(pick(MORE[st > 1 ? 1 : 0]), 'Nog een dansje');
    }, { nr: this.round });
  }
  stay() { const g = this.g; g.hud.fade(true, 'Tien minuten later...'); g.sound.sfx('sleep'); setTimeout(() => { g.bell.cheat(); this.leave(`Patricia: ${pick(AFTER)}`, true); }, 2800); }
  leave(line, slip = false) {
    const g = this.g; g.hud.fade(true, slip ? 'Tien minuten later...' : ''); setTimeout(() => this._home(line, slip), 450);
  }
  _home(line, slip) {
    const g = this.g, s = g.state; this.in = this.show = false; s.today.been = true; if (s.time >= 23 * 60) s.late = true;
    g.floorIdx = 0; g._enterFloor(); g.player.x = GATE[0] * PPM; g.player.y = GATE[1] * PPM; g.player.dir = 'down'; g._snapCam(); g.hud.fade(false);
    setTimeout(() => { g._switching = false; g.hud.say(line); if (slip) g.bell.proof(); else if (s.late) g.hud.say('Het is laat geworden. Dat ga je morgen voelen, Frans.'); }, 500);
  }
  // Vanuit de tuin zie je alleen de ramen en de slingers. decor() hoort bij de tuin en wordt 's avonds mee donker, draw() geeft licht.
  _art() { return this.art ||= { win: WINDOWS.map((w) => GLOW.map((g) => windowImg(w, g))), off: WINDOWS.map((w) => windowImg(w)), spill: WINDOWS.map((w) => GLOW.map((g) => spillImg(w, g))), lamp: [lantern(false), lantern(true)] }; }
  // slingers: langs de dakgoot, naar de schutting, en vlaggetjes aan het hek
  _lights(p, X, Y, on, lit) { let n = 0; for (let i = 0; i < 4; i++) n = lights(p, X(i * 29), Y(337), X(i * 29 + 29), Y(337), 5, on, lit, n); lights(p, X(116), Y(337), X(134), Y(352), 4, on, lit, n); }
  decor(ctx, cx, cy) {
    if (this.g.floorIdx !== 0 || cx > 150 || cy > 440) return; const A = this._art(), X = (x) => x - cx, Y = (y) => y - cy, p = new Pen(ctx);
    WINDOWS.forEach(([x, y], i) => ctx.drawImage(A.off[i], X(x) - 1, Y(y) - 1));
    if (this.g.state.day % 3 !== 1) return; // op feestdagen hangen de slingers er al vanaf de ochtend
    this._lights(p, X, Y, 0, false); let n = 0; for (let i = 0; i < 3; i++) n = flags(p, X(10 + i * 32), Y(384), X(42 + i * 32), Y(384), 4, n); ctx.drawImage(A.lamp[0], X(131), Y(353));
  }
  draw(ctx, cx, cy) {
    const k = this.k, t = this.g.t; if (k <= 0 || this.g.floorIdx !== 0 || cx > 150 || cy > 440) return; const A = this._art(), X = (x) => x - cx, Y = (y) => y - cy;
    WINDOWS.forEach(([x, y, w, h], i) => {
      if (k < 0.2 + i * 0.25) return; // de ramen gaan een voor een aan
      const u = t / 3.6 + i * 1.37, n = Math.floor(u) % 5, f = u - Math.floor(u), step = f > 0.8 ? Math.ceil((f - 0.8) * 20) / 4 : 0; // elke paar seconden een andere kleur
      ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = 0.5; ctx.drawImage(A.spill[i][step > 0.5 ? (n + 1) % 5 : n], X(x) - 10, Y(y)); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
      ctx.drawImage(A.win[i][n], X(x) - 1, Y(y) - 1); if (step) { ctx.globalAlpha = step; ctx.drawImage(A.win[i][(n + 1) % 5], X(x) - 1, Y(y) - 1); ctx.globalAlpha = 1; }
    });
    if (k > 0.1) { this._lights(new Pen(ctx), X, Y, Math.floor(t / 1.3), true); ctx.drawImage(A.lamp[1], X(131), Y(353)); }
  }
  // binnen: de feestkamer, met Frans en Patricia op de dansvloer
  inside(ctx, vw, vh) { const S = this.g.sheet; (this.room ||= new PartyRoom()).draw(ctx, vw, vh, this.g.t, (b) => S[['left', 'down', 'right', 'down'][(b >> 1) % 4] + (b % 2 ? 'Use' : 'Idle')], (c) => this.g.band.onStage(c)); }
}
