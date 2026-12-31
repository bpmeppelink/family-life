// Het bandje: Frans op gitaar, buurman Manny op drums en buurvrouw Anita op de piano. Elke middag oefenen ze in de studio.
// Met genoeg sterren zijn ze klaar voor een optreden op het feest van Patricia. Loopt dat goed, dan hangt er een gouden plaat.
import { PPM, makeSprite } from './pix.js';
import { away } from './bezoek.js';
import { LOOKS, person } from './partyart.js';
import { portrait } from './portraits.js';
import { ITEMS, RECIPES } from './items.js';

const STUDIO = 3, MIC = [13.1, 7.4], HOURS = [14 * 60, 20 * 60];
export const NEED = 10; // zoveel sterren heb je samen nodig voor het optreden
const pick = (l) => l[Math.floor(Math.random() * l.length)];
const plus = (o, n) => { o.happy = Math.max(0, Math.min(100, o.happy + n)); };

// ---------- hoe ze eruitzien; na de derde keer kiest de band kleren voor op het podium ----------
const WEAR = {
  gewoon: { anita: ['#2c8c84', '#d8b45c', '#1c5c60'], manny: ['#7c8088', '#a8acb4', '#54585f'] },
  ruit: { anita: ['#34509a', '#4a68b4', '#22346c'], manny: ['#34509a', '#4a68b4', '#22346c'] },
  trui: { anita: ['#f0c850', '#fff0a8', '#b88828'], manny: ['#f0c850', '#fff0a8', '#b88828'] },
  glitter: { anita: ['#c050b8', '#ffc8f8', '#802c80'], manny: ['#c050b8', '#ffc8f8', '#802c80'] },
};
Object.assign(LOOKS, {
  anita: { skin: '#f8c8a8', dark: '#d89c7c', hair: '#dcdce4', hi: '#ffffff', hd: '#a8a8b8', bril: 1, lip: '#c84858', legs: ['#3c4460', '#2c3048'], shoe: '#5c2c38' },
  manny: { skin: '#e8b088', dark: '#c48860', hair: '#7c4428', hi: '#a8623c', hd: '#54301c', long: 1, legs: ['#48689c', '#304a78'], shoe: '#4a3426' },
});
const extra = (p, id, pose, wear) => {
  const x = pose === 1 ? -1 : pose === 2 ? 1 : 0, y = pose ? 0 : 1, R = (a, b, w, h, c) => p.rect(a + x, b + y, w, h, c);
  if (id === 'manny') { // grijze pet en lange dreads
    R(2, 9, 2, 8, '#7c4428'); R(12, 9, 2, 8, '#54301c'); for (const [a, b] of [[2, 10], [3, 13], [2, 16], [12, 11], [13, 14]]) R(a, b, 1, 1, '#a8623c');
    R(3, -1, 10, 3, '#80848c'); R(2, 1, 12, 2, '#686c74'); R(4, -1, 6, 1, '#b4b8c0'); R(1, 2, 7, 1, '#4c5058'); R(6, 10, 4, 2, '#a87050'); R(7, 10, 2, 1, '#b05c48');
  } else { R(3, 0, 10, 2, '#eeeef4'); R(2, 1, 2, 6, '#dcdce4'); R(12, 1, 2, 6, '#b4b4c4'); }
  if (wear === 'ruit') { for (const a of [5, 9]) R(a, 13, 1, 7, '#b8465c'); for (const b of [14, 18]) { R(4, b, 8, 1, '#b8465c'); R(5, b, 1, 1, '#f4dce4'); R(9, b, 1, 1, '#f4dce4'); } } // net zo'n blauwe ruit als Frans
  if (wear === 'trui') { R(4, 15, 8, 1, '#d84838'); R(4, 17, 8, 1, '#3c70b0'); }
  if (wear === 'glitter') for (const [a, b] of [[5, 13], [9, 14], [6, 16], [10, 17], [4, 18], [8, 19]]) R(a, b, 1, 1, '#ffffff');
  if (wear === 'gewoon' && id === 'anita') for (const [a, b] of [[5, 14], [9, 13], [7, 17], [10, 18], [5, 19]]) R(a, b, 1, 1, '#ecc864');
};
const cache = {};
// pose 0 = rustig, 1 en 2 = een arm omhoog, 3 = allebei
export const mate = (id, wear = 'gewoon') => cache[id + wear] ||= [0, 1, 2, 3].map((k) => makeSprite(16, 32, (p, w, h, c) => { c.translate(0, 2); person(p, { ...LOOKS[id], shirt: WEAR[wear][id] }, k); extra(p, id, k, wear); }));

const goldRecord = () => makeSprite(13, 17, (p) => { p.rect(0, 0, 13, 17, '#5a3018'); p.rect(1, 1, 11, 15, '#241828'); p.ellipse(6, 6, 5, 5, '#c88818'); p.ellipse(6, 6, 4, 4, '#ffd848'); p.ellipse(6, 6, 1, 1, '#a02828'); p.rect(3, 3, 2, 1, '#fffbd0'); p.rect(3, 13, 7, 2, '#f4ecd8'); p.rect(4, 14, 5, 1, '#8c7c60'); });

// ---------- gesprekken ----------
const NAMES = ['De Schuurdeuren', 'Frans en de Kippen', 'Puur Medicinaal'];
const STYLES = [{ label: 'Rock', say: 'Manny: Yes! Dan mag ik heel hard op dat grote ding slaan.' }, { label: 'Een smartlap', say: 'Anita: Heerlijk! Ik heb vast zakdoeken meegenomen.' }, { label: 'Disco', say: 'Anita: Disco! Daar heb ik mijn eerste man nog mee versierd. En mijn tweede.' }];
const CLOTHES = [{ id: 'ruit', label: 'Ruitjeshemden', say: 'Manny: Nu zijn we net een drieling, man.' }, { id: 'trui', label: 'Gebreide truien', say: 'Anita: Ik heb ze al af! Ze kriebelen alleen een beetje.' }, { id: 'glitter', label: 'Glitters', say: 'Manny: Als ik beweeg, zie ik overal sterretjes. Of komt dat ergens anders van?' }];
const AFTER = [
  ['Manny: Waren we al begonnen? Ik zat nog in mijn hoofd te spelen.', 'Anita: Oei, dat klonk als een la met bestek. Neem een plakje cake.'],
  ['Anita: Ik hoorde heel even muziek, jongens! Heel even!', 'Manny: Dat ging best oké. De kippen zijn blijven staan.'],
  ['Anita: Dat was al bijna een liedje! Wat ben ik trots op ons.', 'Manny: Lekker, man. Ik ben er zelfs wakker van geworden.'],
  ['Anita: Prachtig! Ik heb kippenvel tot in mijn steunkousen.', 'Manny: Wow. Dat waren wij, man. Wij met zijn drieën.'],
];
const CHAT = {
  manny: ['Ik tel altijd tot vier, man. Daarna weet ik het ook niet meer.', 'Sabina zei dat jij voorzichtig moet zijn met het drumstel. Over mij heeft ze niks gezegd.', 'Dit krukje zit zo lekker. Als je niks hoort, slaap ik.', 'Vroeger speelde ik in een band. Denk ik.'],
  anita: ['Ik heb vijftig jaar in het kerkkoor gezongen. Dit is veel leuker!', 'Neem een plakje cake, lieverd. Op een lege maag kun je geen gitaar spelen.', 'Let jij een beetje op Manny? Hij knikte net weg op de maat.', 'Mijn vingers zijn wat stijf, maar ze weten de weg nog.'],
};
const READY = ['Vanavond', 'Morgenavond', 'Overmorgen'], when = (n) => READY[n] || `Over ${n} dagen`;
const INVITE = (n) => `Vanavond treedt ${n} op in mijn woonkamer! Ik zit op de eerste rij, Frans. Of op je schoot, als het vol is.`;
const SHOW = [
  'Oei, Frans. Mijn man is er wakker van geworden, en die slaapt overal doorheen. Oefen nog een keer, dan mag je terugkomen.',
  'Het was een beetje rommelig, maar ik hou van een man die durft. Oefen nog een keer en maak het volgende keer af.',
  'Wat een optreden! Mijn gasten willen allemaal je handtekening. Ik weet al waar ik hem wil.',
  'Ze gillen, ze huilen, ze zwaaien met hun sokken! Frans, ik tril nog helemaal na. Dat heeft mijn man nog nooit voor elkaar gekregen.',
];

export class Band {
  constructor(game) {
    this.g = game; this.wait = 12; this.here = false; const f = game.floors[STUDIO];
    this.men = { manny: f.add(mate('manny')[0], 14.4, 5.45, { base: 5.4, alpha: 0 }), anita: f.add(mate('anita')[0], 11.75, 5.1, { base: 5.1, alpha: 0 }) };
    this.record = f.add(goldRecord(), 16.62, 4.25, { base: 4.2, alpha: 0 });
  }
  get s() { return this.g.state; }
  get b() { return this.s.band || null; }
  get name() { return (this.b && this.b.name) || 'Het bandje'; }
  get wear() { return (this.b && this.b.wear) || 'gewoon'; }
  get ready() { return !!this.b && this.b.stars >= NEED; }
  get due() { return this.ready && !this.b.done; } // klaar, maar nog niet opgetreden
  get invite() { return this.due ? INVITE(this.name) : null; }
  // over hoeveel dagen is het feest? Na ruzie met Sabina houdt Patricia zich even stil, dan duurt het langer
  nextParty() { const s = this.s; let n = s.today.been ? 1 : 0; while ((s.day + n) % 3 !== 1 || s.day + n < s.secret.quiet) n++; return n; }
  visuals() { this.record.alpha = this.b && this.b.done ? 1 : 0; }
  update(dt) {
    const g = this.g, s = this.s, b = this.b, t = s.time; if (g.phase !== 'play') return;
    if (this.playing && !g.hud.mini.game) { this.playing = false; g.party.ask('Nu al van het podium? Je bent nog niet eens bezweet.', 'Dansen!'); } // weggetikt voordat het begon
    const here = !!b && !away(s, 'manny') && !away(s, 'anita') && t >= HOURS[0] && t < HOURS[1]; if (here !== this.here) { this.here = here; for (const e of Object.values(this.men)) e.alpha = here ? 1 : 0; }
    if (here && g.floorIdx === STUDIO) for (const [i, k] of ['manny', 'anita'].entries()) this.men[k].img = mate(k, 'gewoon')[Math.floor(g.t * 1.2 + i * 2) % 6 === 0 ? 1 + i : 0];
    if (!g.regina._calm() || g.regina.offer || g.pat.offer || g.bell.waiting || g.bell.away || g.party.in || g.under || g.secret.busy) return;
    if (!b) {
      const played = ['piano', 'gitaar', 'drums'].some((k) => s.stars[k]);
      if (s.day < (s.bandAsk || 2) || (!played && s.day < 3) || t < 10 * 60 || t > 19 * 60) return;
      this.wait -= dt; if (this.wait <= 0) this.propose(played); return;
    }
    if (here && !s.today.band && !b.done && !s.today.bandTip) { s.today.bandTip = true; if (g.floorIdx !== STUDIO) { g.sound.sfx('app'); g.hud.msg('Anita appt: Manny en ik zitten klaar in je studio! Kom je oefenen?', 4); } }
  }
  propose(played) {
    const g = this.g, s = this.s; this.wait = 12; g.sound.sfx('app');
    g.hud.menus.ask(`Manny appt: Hé maat, ${played ? 'ik hoorde muziek uit jouw schuur' : 'er staat een drumstel in jouw schuur'}. Zullen we een bandje beginnen? Ik drum, Anita speelt piano en jij hebt een gitaar.`, [
      { label: 'Goed idee!', fn: () => { s.band = { day: s.day, n: 0, stars: 0, name: '', song: 0, wear: 'gewoon', done: 0 }; g.hud.say('Manny appt: Relaxed! We zijn elke middag van twee tot acht in je studio. Als we goed genoeg zijn, mogen we op het feest van Patricia spelen.'); g.prog.xp(10); g.saver.soon(); } },
      { label: 'Nu even niet', fn: () => { s.bandAsk = s.day + 2; g.hud.say('Manny appt: Geen stress, man. Ik vraag het nog wel een keer.'); } },
    ], portrait('Manny'));
  }
  actions(add) {
    if (!this.here) return; const g = this.g, s = this.s, talk = (id, who) => () => { const b = (s0.buren || {})[id] || {}; if (g.buur.mode === 'weg' && s0.day - (b.laatst || 0) >= 3) { g.buur.wissel(id); g.buur.talk('studio'); } else g.hud.msg(`${who}: ${CHAT[id][(this.say = (this.say || 0) + 1) % 4]}`, 5); }, s0 = g.state;
    add(STUDIO, MIC, 1.5, s.today.band ? 'Nog een keer spelen' : 'Oefenen met de band', () => (s.today.band ? this.play(true) : this.rehearse()));
    add(STUDIO, [14.6, 6.3], 1.1, 'Praten met Manny', talk('manny', 'Manny')); add(STUDIO, [11.75, 5.2], 1, 'Praten met Anita', talk('anita', 'Anita'));
  }
  get arrow() { return this.here && !this.s.today.band && this.g.floorIdx === STUDIO ? MIC : null; }

  // ---------- oefenen: eerst gebeurt er iets, dan spelen ze ----------
  rehearse() {
    const g = this.g, s = this.s, b = this.b, go = () => this.play(false);
    if (s.energy < 10) { g.sound.sfx('bad'); g.hud.msg('Je bent te moe om te oefenen. Eet iets of ga even in bad.', 3); return; }
    const ask = (who, text, opts) => g.hud.menus.ask(`${who}: ${text}`, opts, portrait(who)), then = (line) => g.hud.menus.ask(line, [{ label: 'Spelen!', fn: go }], portrait(line.split(/[ :]/)[0]));
    if (!b.name) return ask('Anita', 'Joehoe! Ik heb bladmuziek mee, en cake. Maar een band heeft eerst een naam nodig. Hoe heten we?', NAMES.map((n) => ({ label: n, fn: () => { b.name = n; then(`Sabina appt: Een bandje? Met die naam? Ik wil een foto van ${n}! En niet te laat naar bed, hè.`); } })));
    if (b.n === 1) return ask('Anita', 'Wat gaan we eigenlijk spelen op het feest? Manny zegt dat hij alles kent, maar hij weet de titels niet meer.', STYLES.map((q, i) => ({ label: q.label, fn: () => { b.song = i; then(q.say); } })));
    if (b.n === 2) return ask('Anita', 'En wat trekken we aan op het podium? Manny wilde in zijn badjas, maar daar heb ik een stokje voor gestoken.', CLOTHES.map((q) => ({ label: q.label, fn: () => { b.wear = q.id; then(q.say); } })));
    if (b.n === 3 && !this.bonus) {
      const k = Object.keys(RECIPES).find((r) => s.bag[r]) || null, no = { label: 'Eerst spelen', fn: () => { this.sleepy = true; then('Manny: Oké, man. Maar als ik omval, was het de honger.'); } };
      return ask('Manny', 'Ik kan niet drummen met een lege maag, man. Heb je iets te eten voor me?', k ? [{ label: `Geef ${ITEMS[k].name.toLowerCase()}`, fn: () => { s.bag[k]--; if (!s.bag[k]) delete s.bag[k]; this.bonus = 1; plus(s, 3); then('Manny: Man, jij kunt koken! Nu ben ik wakker. Bijna.'); } }, no] : [no]);
    }
    if (b.n === 4) return ask('Anita', 'Ik word een beetje zenuwachtig, Frans. Straks zit de hele buurt naar mijn vingers te kijken!', [{ label: 'Jij bent de beste van ons', fn: () => { plus(s, 3); then('Anita: Ach, lieverd. Dat zei mijn man ook altijd. Kom, we gaan ervoor!'); } }, { label: 'Kijk maar naar Manny', fn: () => then('Anita: Je hebt gelijk. Die merkt niet eens dat er publiek is.') }]);
    return go();
  }
  play(fun) {
    const g = this.g, s = this.s, b = this.b, first = b.n === 0;
    g.hud.mini.play('band', (st) => {
      g.prog.ev('jam'); s.energy = Math.max(0, s.energy - 6); plus(s, fun ? 1 : 3 + st); g._gain(fun ? 2 : 4 + st * 2); if (fun) return;
      const was = this.ready; b.n++; b.stars += Math.max(1, st) + (this.bonus || 0); this.bonus = 0; this.sleepy = false; s.today.band = true; g._hearts(g.player.x, g.player.y - 34);
      g.hud.say(pick(AFTER[st]));
      if (this.ready && !was) { g.sound.sfx('quest'); g._confetti(); g.hud.say(`Anita: We zijn er klaar voor! ${when(this.nextParty())} is het feest bij Patricia. Dan treden we op!`); }
      else if (!this.ready) g.hud.say(`Jullie hebben nu ${b.stars} van de ${NEED} sterren voor het optreden.${first ? '\nMorgenmiddag oefenen jullie weer.' : ''}`);
      g.saver.soon();
    }, { song: b.song, easy: b.n < 1, sleepy: this.sleepy, name: b.name, wear: 'gewoon' });
  }

  // ---------- het optreden ----------
  // de knop erbij in het gesprek met Patricia; een keer per feest
  option() { return this.ready && !this.s.today.gig ? [{ label: 'Optreden!', fn: () => this.perform() }] : []; }
  perform() {
    const g = this.g, s = this.s, b = this.b; this.playing = true;
    g.hud.mini.play('band', (st) => {
      this.playing = false; s.today.gig = true; s.time += 30; s.energy = Math.max(4, s.energy - 10); g.prog.ev('jam'); const good = st >= 2, first = good && !b.done; let coins = 0;
      if (first) { b.done = s.day; coins = st === 3 ? 100 : 70; plus(s, 20); this.visuals(); g.sound.sfx('quest'); g.prog.xp(40); } else if (good) { coins = 15; plus(s, 6); g.prog.xp(10); } else if (!b.done) b.stars = NEED - 1; // nog een middag oefenen
      s.coins += coins; g.saver.soon();
      const more = () => (s.time >= 24.5 * 60 ? g.party.leave('Patricia: Ga maar slapen, rockster. Ik droom vannacht van je gitaar.') : g.party.ask('En nu wil ik dansen met de gitarist. Kom je?', 'Dansen!'));
      g.hud.menus.ask(`Patricia: ${SHOW[st]}${coins ? `\nJe krijgt ${coins} munten.` : ''}`, [{ label: good ? 'Dank je wel!' : 'Volgende keer beter', fn: () => (first ? this.thanks(more) : more()) }], portrait('Patricia'));
    }, { song: b.song, gig: true, name: b.name, wear: b.wear });
  }
  thanks(more) {
    const m = this.g.hud.menus;
    m.ask('Anita: Ik heb een gouden plaat voor ons laten maken! Nou ja, het is een oude plaat met goudverf. Hij staat in je studio.', [{ label: 'Wat lief!', fn: () => m.ask(`Manny: Mooi, man. ${this.name}, wereldberoemd in Ezinge. Wanneer is ons optreden eigenlijk?`, [{ label: 'Dat was net, Manny', fn: more }], portrait('Manny')) }], portrait('Anita'));
  }
  // op het feest staan Manny en Anita achter de dansvloer
  onStage(ctx) {
    if (!this.ready) return; const b = Math.floor(this.g.t / 0.535);
    for (const [id, x, k] of [['anita', 152, 0], ['manny', 184, 3]]) { const im = mate(id, this.wear)[[0, 1, 0, 2][(b + k) % 4]]; ctx.fillStyle = 'rgba(28,14,28,0.4)'; ctx.fillRect(x - 5, 87, 11, 2); ctx.drawImage(im, x - (im.width >> 1), 90 - im.height); }
  }
  // regel in het opdrachtenboek
  book() {
    const b = this.b; if (!b) return ''; const part = Math.min(1, b.stars / NEED), at = when(this.nextParty()).toLowerCase();
    const text = b.done ? 'Wereldberoemd in Ezinge! Op elk feest van Patricia mogen jullie weer spelen.' : this.ready ? `Klaar voor het optreden! Het volgende feest bij Patricia is ${at}.` : 'Oefen elke middag tussen twee en acht uur met Manny en Anita in de studio.';
    return `<div class="cut"></div><h3>${this.name}</h3><p>${text}</p>${b.done ? '' : `<div class="bar"><i style="width:${part * 100}%"></i><span>${Math.min(b.stars, NEED)} / ${NEED} sterren</span></div>`}`;
  }
}
