// Eens in de drie avonden is het feest bij buurvrouw Patricia: gekleurd licht achter de ramen, dansende schimmen in de tuin en doffe muziek.
import { PPM, Pen } from './pix.js';
import { neon } from './studio.js';
import { portrait } from './portraits.js';

export const GATE = [9.3, 24.4];              // hier glipt Frans door de schutting
const FROM = 20.5, TILL = 25.5, HOUSE = [0, 21.3, 7.4, 22.9]; // gevel van het buurhuis (meters)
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
  get open() { const s = this.g.state; return this.on && !s.today.been && !this.in; }
  update(dt) {
    const g = this.g, s = g.state, p = g.player, on = this.on && g.phase === 'play'; this.k += Math.max(-dt * 0.5, Math.min(dt * 0.5, (on ? 1 : 0) - this.k));
    if (this.dancing && !g.hud.mini.game) { this.dancing = false; this.leave(`Patricia: ${pick(BYE)}`); } // op het kruisje getikt
    const far = Math.hypot(p.x / PPM - 4, p.y / PPM - 23); // hoe dichterbij, hoe harder; binnen hoor je alleen de bas
    g.sound.party(this.in ? 0 : this.k * (g.floorIdx === 0 ? Math.max(0.22, 1 - far / 22) : g.floorIdx === 3 ? 0 : 0.16), g.floorIdx !== 0);
    if (on && !s.today.asked && s.time > FROM * 60 + 6 && !this.in) { if (g.pat.send({ kind: 'party', q: pick(INVITE), yes: 'Ik kom eraan!', no: 'Ik blijf thuis', ok: 'Mooi. Naast de regenton zit een plank los in de schutting. Glip er maar door!', nope: pick(BYE) })) s.today.asked = true; }
  }
  enter() {
    const g = this.g; this.in = true; this.round = 0; g._switching = true; g.hud.fade(true); g.sound.sfx('pop'); setTimeout(() => this.ask(pick(HELLO), 'Dansen!'), 700);
  }
  ask(q, yes) { this.g.hud.menus.ask(`Patricia: ${q}`, [{ label: yes, fn: () => this.dance() }, { label: 'Naar huis', fn: () => this.leave(`Patricia: ${pick(BYE)}`) }], portrait('Patricia')); }
  dance() {
    const g = this.g, s = g.state; this.dancing = true; g.hud.mini.play('jam', (st) => {
      this.dancing = false;      this.round++; s.energy = Math.max(4, s.energy - 12); s.happy = Math.min(100, s.happy + 2 + st * 2); s.time += 40; g.prog.xp(3 + st * 2);
      if (this.round >= 3 || s.time >= 24.5 * 60) g.hud.menus.ask(`Patricia: ${pick(LAST)}`, [{ label: 'Nee, naar huis', fn: () => this.leave(`Patricia: ${pick(BYE)}`) }, { label: 'Nog even blijven', fn: () => this.stay() }], portrait('Patricia'));
      else this.ask(pick(MORE[st > 1 ? 1 : 0]), 'Nog een dansje');
    }, { kind: 'dans', nr: this.round });
  }
  stay() { const g = this.g; g.hud.fade(true, 'Tien minuten later...'); g.sound.sfx('sleep'); setTimeout(() => { g.bell.cheat(); this.leave(`Patricia: ${pick(AFTER)}`, true); }, 2800); }
  leave(line, slip = false) {
    const g = this.g, s = g.state; this.in = false; s.today.been = true; if (s.time >= 23 * 60) s.late = true;
    g.floorIdx = 0; g._enterFloor(); g.player.x = GATE[0] * PPM; g.player.y = GATE[1] * PPM; g.player.dir = 'down'; g._snapCam(); g.hud.fade(false);
    setTimeout(() => { g._switching = false; g.hud.say(line); if (slip) g.bell.proof(); else if (s.late) g.hud.say('Het is laat geworden. Dat ga je morgen voelen, Frans.'); }, 500);
  }
  // alles hieronder wordt over het donker heen getekend, zodat het licht geeft. De kleuren lopen langzaam in elkaar over.
  draw(ctx, cx, cy) {
    const k = this.k, t = this.g.t; if (k <= 0 || this.g.floorIdx !== 0) return;
    const X = (m) => Math.round(m * PPM - cx), Y = (m) => Math.round(m * PPM - cy), hue = (i) => (t * 22 + i * 75) % 360; const see = !(X(HOUSE[2] + 4) < 0 || Y(27) < 0);
    // ook verderop in de tuin zie je de gloed en de muzieknoten overwaaien
    ctx.save(); ctx.globalCompositeOperation = 'screen'; const wash = ctx.createLinearGradient(0, 0, 230, 0); wash.addColorStop(0, `hsl(${hue(1)} 90% 50% / ${0.34 * k})`); wash.addColorStop(1, 'hsl(0 0% 0% / 0)'); ctx.fillStyle = wash; ctx.fillRect(0, 0, 230, this.g.vh); ctx.restore();
    for (let i = 0; i < 6; i++) { const u = (t * 0.09 + i / 6) % 1, x = X(6 + u * 11 + (i % 3)), y = Y(23.5 + (i % 2) * 5) - Math.round(u * 40 + Math.sin(t * 2 + i) * 4); ctx.globalAlpha = k * Math.sin(u * Math.PI); for (const [o, c] of [[1, '#1c1230'], [0, `hsl(${i * 60} 95% 75%)`]]) { ctx.fillStyle = c; ctx.fillRect(x + o, y + o, 1, 8); ctx.fillRect(x + o, y + o, 5, 2); ctx.fillRect(x + 4 + o, y + o, 1, 6); ctx.fillRect(x - 2 + o, y + 7 + o, 3, 2); ctx.fillRect(x + 2 + o, y + 5 + o, 3, 2); } } ctx.globalAlpha = 1;
    if (!see) return;
    ctx.save(); ctx.globalAlpha = k; neon(new Pen(ctx), 'FEEST', X(2.0), Y(19.4), `hsl(${hue(0)} 80% 42%)`, `hsl(${hue(0)} 100% 88%)`, 3);
    for (let i = 0; i < 16; i++) for (let j = 0; j < 3; j++) { ctx.fillStyle = `hsl(${hue(i + j * 2)} 75% ${(i + j) % 2 ? 56 : 42}% / 0.75)`; ctx.fillRect(X(0.1) + i * 7, Y(23.35) + j * 7, 7, 7); } // dansvloer van gekleurde tegels
    const guest = (x, y, i, s = 1, c = '#120a1e') => { const b = Math.round(Math.abs(Math.sin(t * 3.1 + i * 1.7)) * 2), a = Math.sin(t * 3.1 + i * 2.3) > 0 ? 1 : 0; ctx.fillStyle = c; ctx.fillRect(x - 2 * s, y - 13 * s - b, 4 * s, 4 * s); ctx.fillRect(x - 3 * s, y - 9 * s - b, 6 * s, 6 * s); ctx.fillRect(x - 2 * s, y - 3 * s - b, 1.5 * s, 3 * s + b); ctx.fillRect(x + 1 * s, y - 3 * s - b, 1.5 * s, 3 * s + b); ctx.fillRect(x + (a ? 3 : -5) * s, y - 12 * s - b, 2 * s, 4 * s); ctx.fillRect(x + (a ? -5 : 3) * s, y - 8 * s - b, 2 * s, 4 * s); };
    // ramen en tuindeur
    [[0.5, 21, 15], [2.4, 21, 15], [4.05, 20, 23]].forEach(([mx, w, h], i) => {
      const x = X(mx), y = Y(HOUSE[1]) + 1; ctx.fillStyle = '#f4ecdc'; ctx.fillRect(x - 1, y - 1, w + 2, h + 2); ctx.fillStyle = `hsl(${hue(i)} 90% 62%)`; ctx.fillRect(x, y, w, h); ctx.fillStyle = `hsl(${hue(i) + 40} 95% 78%)`; ctx.fillRect(x, y, w, 4);
      ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); guest(x + 6, y + h + 3, i); guest(x + 15, y + h + 2, i + 4); if (i === 1) { ctx.fillStyle = '#e8e8f8'; ctx.fillRect(x + 9, y, 1, 3); ctx.fillRect(x + 7, y + 3, 5, 5); ctx.fillStyle = '#8890b8'; for (let a = 0; a < 5; a++) ctx.fillRect(x + 7 + ((a + Math.floor(t * 3)) % 5), y + 3 + a, 1, 1); } ctx.restore();
      ctx.fillStyle = '#f4ecdc'; ctx.fillRect(x + (w >> 1), y, 1, h);
    });
    // lichtvlekken op het gras en over de schutting heen
    ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < 6; i++) { const x = X(1 + i * 1.75 + Math.sin(t * 0.5 + i * 2) * 1.2), y = Y(23.7 + (i % 2) * 1.6 + Math.cos(t * 0.4 + i) * 0.5); for (const [q, a] of [[26, 0.16], [17, 0.2], [9, 0.24]]) { ctx.fillStyle = `hsl(${hue(i)} 90% 55% / ${a})`; ctx.beginPath(); ctx.ellipse(x, y, q * 1.3, q * 0.6, 0, 0, 7); ctx.fill(); } }
    for (let i = 0; i < 3; i++) { const a = -1.15 + Math.sin(t * 0.45 + i * 2.1) * 0.5, x = X(6.2), y = Y(22.4); ctx.fillStyle = `hsl(${hue(i + 2)} 90% 60% / 0.24)`; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * 230, y + Math.sin(a) * 230); ctx.lineTo(x + Math.cos(a + 0.16) * 230, y + Math.sin(a + 0.16) * 230); ctx.fill(); }
    ctx.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 14; i++) { const x = X(0.2 + i * 0.58), y = Y(23.05) + Math.round(Math.sin((i % 7) / 6 * Math.PI) * 4); ctx.fillStyle = `hsl(${(i * 67) % 360} 90% ${Math.sin(t * 1.5 + i) > 0 ? 72 : 58}%)`; ctx.fillRect(x, y, 2, 3); } // slinger met lampjes
    for (const [x, y, i] of [[0.9, 24.2, 1], [2.3, 24.55, 2], [3.7, 24.15, 3], [5.0, 24.55, 5], [6.3, 24.2, 7]]) guest(X(x), Y(y), i, 1, '#1c1230');
    // ballonnen aan de losse plank: hier kun je erdoor
    for (const [a, b, c] of [[8.35, 23.55, '#f04870'], [8.75, 23.3, '#ffc840'], [9.1, 23.6, '#58b0f8']]) { const x = X(a), y = Y(b) + Math.round(Math.sin(t * 2 + a * 9) * 1.5); ctx.fillStyle = '#e8e0f0'; ctx.fillRect(x, y + 5, 1, 9); ctx.fillStyle = '#1c1230'; ctx.beginPath(); ctx.ellipse(x, y, 5, 6, 0, 0, 7); ctx.fill(); ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, 4, 5, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#ffffff'; ctx.fillRect(x - 2, y - 3, 1, 2); }
    ctx.restore();
  }
}
