// Ook dorpsgenoten die Frans al kent bellen weleens aan in plaats van achterom te lopen (bezoek(), aangeroepen vanuit bezoeker.js).
// Af en toe gaat de deurbel en staat buurvrouw Patricia voor de deur. Jij kiest: nee zeggen, een smoesje of toch meegaan.
// Alles blijft bij toespelingen: gaat Frans mee, dan wordt het beeld zwart en zie je alleen hoe hij terugkomt.
import { canvas, makeSprite, PPM, rng } from './pix.js';
import { portrait, PASTOOR } from './portraits.js';
import { churchBell, priestAtDoor } from './pastoor.js';

export const DOOR = [10, 3.95];
const APART = 120; // minuten op de klok tussen twee keer de bel: Patricia en de pastoor staan nooit tegelijk of vlak na elkaar op de stoep
const HUIS = 2, pick = (l) => l[Math.floor(Math.random() * l.length)];
const VISITS = [
  { text: 'Hoi Frans. Ik hoorde dat je alleen thuis bent. Zo\'n groot huis, zo\'n groot bed... Laat je me even binnen?', yes: 'Kom binnen', after: 'Patricia: Dag buurman. Ik weet nu precies waar alles zit.' },
  { text: 'Er zit iets verstopt onder mijn wasbak, Frans. Mijn man kijkt er niet meer naar om. Kom jij even onder mijn kastje liggen?', yes: 'Ik kom kijken', after: 'Patricia: Zo, die is weer helemaal ontstopt! Je gereedschapskist ligt nog in de gang.' },
  { text: 'Mijn bed kraakt zo, Frans. Mijn man hoort het nooit, die slaapt overal doorheen. Wil jij eens voelen waar het zit?', yes: 'Even voelen', after: 'Patricia: Hij kraakt nog steeds, hoor. Je moet morgen echt nog een keer komen.' },
  { text: 'Mag ik een kopje suiker lenen? Of nee, laat die suiker maar zitten. Ik zie al iets lekkers staan.', yes: 'Kom maar proeven', after: 'Patricia: Mmm, zoet genoeg. Die suiker haal ik morgen wel.' },
  { text: 'De rits van mijn jurk zit vast en ik kan er zelf niet bij. Nee gekkie, hij hoeft niet omhoog.', yes: 'Ik help wel', after: 'Patricia: Goed gedaan, Frans. Nu moet hij alleen nog wel weer dicht.' },
  { text: 'Ik heb mezelf buitengesloten, in deze dunne jurk! En mijn man komt pas om zes uur thuis. Weet jij hoe ik warm blijf?', yes: 'Ik weet wel iets', after: 'Patricia: Ik gloei helemaal! O kijk, mijn sleutel zat gewoon in mijn tasje.' },
  { text: 'Mijn man zou een plank ophangen. Dat was drie jaar geleden. Heb jij een goede boor bij je, Frans?', yes: 'Altijd bij me', after: 'Patricia: Die plank hangt nog niet. Maar wat kun jij boren, zeg!' },
  { text: 'De stroom is uitgevallen en ik ben zo bang in het donker. Kom je even aan mijn stoppen zitten?', yes: 'Ik kijk wel even', after: 'Patricia: Het licht doet het weer. Ik had het zelf uitgezet, gekkie.' },
  { text: 'Er zit een spin in mijn slaapkamer. Een heel grote! Doe je schoenen maar uit, en de rest ook als het warm is.', yes: 'Ik vang hem wel', after: 'Patricia: Geen spin gevonden. Terwijl we echt overal hebben gezocht!' },
  { text: 'Ik leer masseren en ik zoek nog iemand om op te oefenen. Jij bent zo lekker stevig. Heb je even?', yes: 'Even oefenen', after: 'Patricia: Geslaagd met een tien! Morgen doen we het examen nog een keer.' },
  { text: 'Ik heb een appeltaart gebakken, Frans. Hij is nog warm. En ik trouwens ook.', yes: 'Een klein stukje', after: 'Patricia: Een klein stukje, zei hij! De taart staat er trouwens nog.' },
  { text: 'Mijn matras moet gedraaid worden en dat lukt niet in mijn eentje. Met z\'n tweeën is alles leuker.', yes: 'Ik til wel mee', after: 'Patricia: O jee, helemaal vergeten te draaien! Dan moet je morgen maar weer komen.' },
];
const NO = ['Patricia: Wat braaf, Frans. Sabina boft met jou. Maar mijn achterdeur blijft open!', 'Patricia: Jammer. Dan ga ik maar weer alleen in bad.', 'Patricia: Ik tel tot drie, hoor. Een... twee... Nou, tot morgen dan maar.', 'Patricia: Trouw is zo uit de mode, Frans. Maar het staat je wel.', 'Patricia: Nee? Geeft niks, ik hou wel van mannen die moeilijk doen.'];
const EXCUSE = ['Frans: Ik ben allergisch voor... deuren!\nPatricia: Dan laten we de mijne gewoon openstaan.', 'Frans: Ik moet mijn sokken strijken!\nPatricia: Trek ze maar uit, dan help ik je.', 'Frans: Ik eh... moet de kippen voorlezen!\nPatricia: Ik wacht wel, haantje.', 'Frans: Er staat iets op het vuur!\nPatricia: Bij mij ook, schat. Al jaren.', 'Frans: Ik heb last van mijn rug!\nPatricia: Dan ga jij toch gewoon liggen?', 'Frans: Sabina kan elk moment bellen!\nPatricia: Dan neem je toch gewoon niet op?'];
const PROOF = ['Tien minuten! En toch kun je geen pap meer zeggen. Je haar staat alle kanten op, je overhemd zit scheef dicht en je gereedschapskist is niet eens open geweest.', 'Je hebt de sokken van haar man aan en er zit lippenstift tot achter je oren. Van klussen is weinig gekomen.', 'Je overhemd zit scheef dicht, er zit een kus op je wang en je ruikt naar rozen. Frans, Frans, Frans... je bent vreemdgegaan.'];
const MORNING = ['Sabina belt: Je viel gisteren in slaap aan de telefoon, schat. Wie is die lekkende wasbak?\nFrans: Eh... niemand!', 'Sabina appt: Patricia schreef me dat je gouden handen hebt. Wat lief van haar!\nFrans verslikt zich in zijn koffie.', 'Sabina belt: Goedemorgen! Lekker geslapen, zo alleen?\nFrans: Ja! Alleen! Helemaal alleen!'];

const SK = '#f0aa78', SKD = '#d08858', H = '#e8b858', HL = '#fff0a0', HD = '#a87030', LIP = '#e0184c', GOLD = '#ffd840', DR = '#f4e0a8', DRD = '#c89850', DRL = '#fff8dc';
// de open voordeur met Patricia op de stoep
const lady = (p) => {
  p.ellipse(8, 9, 5, 5, HD); p.ellipse(8, 8, 5, 5, H); p.rect(4, 6, 2, 1, HL); p.rect(3, 9, 2, 6, H); p.rect(11, 9, 2, 6, HD); p.rect(6, 7, 5, 6, SK); p.rect(6, 9, 1, 2, '#2a2030'); p.rect(9, 9, 2, 1, '#2a2030'); p.rect(7, 11, 2, 1, LIP); p.rect(7, 13, 2, 1, SKD);
  p.poly([[4, 14], [12, 14], [11, 20], [13, 29], [3, 29], [5, 20]], DR); p.rect(4, 14, 2, 5, DRL); p.rect(11, 20, 1, 9, DRD); p.rect(3, 15, 1, 6, SK); p.rect(12, 15, 1, 6, SKD); p.rect(6, 14, 4, 1, SK);
  p.rect(5, 29, 2, 5, SK); p.rect(9, 29, 2, 5, SKD); p.rect(5, 34, 2, 2, GOLD); p.rect(9, 34, 2, 2, GOLD);
  p.rect(2, 13, 2, 5, H); p.rect(5, 12, 1, 2, GOLD); p.rect(11, 12, 1, 2, GOLD); p.rect(12, 19, 2, 2, GOLD); for (const [x, y] of [[6, 22], [9, 24], [5, 26], [10, 27], [7, 18]]) p.px(x, y, '#e85878'); // oorringen, armband, bloemetjes
};
const open = () => makeSprite(16, 37, (p) => {
  p.rect(0, 0, 16, 37, '#ffffff'); p.rect(1, 1, 14, 36, '#a8dcf0'); p.rect(1, 15, 14, 22, '#6cb050'); p.rect(4, 26, 8, 11, '#c8b49c'); p.rect(1, 1, 2, 36, '#245244'); lady(p);
}, { outline: false });

// ze belt een keer per dag aan, om en om 's ochtends en 's middags, elke dag op een ander moment. Al vanaf dag 1.
export const bellHours = (day) => { const r = rng(day * 7717 + 3); for (let i = 0; i < 5; i++) r(); const early = 10.8 + r() * 2.2, late = 15.5 + r() * 3; return [day % 2 ? early : late]; };

// de open voordeur met iemand anders op de stoep: zijn eigen poppetje uit de tuin
const opStoep = (im, ox) => {
  const c = makeSprite(16, 37, (p) => { p.rect(0, 0, 16, 37, '#ffffff'); p.rect(1, 1, 14, 36, '#a8dcf0'); p.rect(1, 15, 14, 22, '#6cb050'); p.rect(4, 26, 8, 11, '#c8b49c'); p.rect(1, 1, 2, 36, '#245244'); }, { outline: false }), x = c.getContext('2d');
  x.beginPath(); x.rect(1, 1, 14, 36); x.clip(); x.drawImage(im, 8 - ox, 37 - im.height); return c;
};
const HOI = { politicus: 'Goedendag, Frans. Ik sta hier geloof ik al een tijdje.', henk: 'Ja, doe eens open! Ik heb niet de hele dag!', kwame: 'Goedemiddag! Ik dacht: ik bel netjes aan.', activist: 'Hoi! Ik klop liever, want bellen kost stroom.', anita: 'Joehoe, lieverd! Ik kom even aan de voorkant.', manny: 'Hé man. Is dit een deur?', sem: 'Frans! Ik ben het! Sem! Ik!', patricia: 'Joehoe, buurman! Dit keer kom ik om te praten.', joost: 'Goedemorgen! Middag? Goedendag!', marloes: 'Dag Frans! Ik heb drie keer gebeld. Netjes, hè?' };

export class Doorbell {
  constructor(game) { this.g = game; this.ring = 0; this.again = 0; this.img = null; this.who = 'patricia'; }
  build(floor) { this.imgs = { patricia: open(), pastoor: priestAtDoor() }; this.prop = floor.add(this.imgs.patricia, DOOR[0], 3.5, { base: 3.55, group: 'in' }); this.prop.alpha = 0; }
  get name() { return this.who === 'pastoor' ? PASTOOR : this.wie ? this.wie.naam : 'Patricia'; }
  get waiting() { return this.ring > 0; }
  update(dt) {
    const g = this.g, s = g.state, h = s.time / 60, n = s.today.bell || 0, at = this.extra ? 0 : bellHours(s.day)[n];
    if (this.away) return;
    if (this.prop.alpha && !g._switching && !g.hud.menus.view && !g.hud._queue.length && !(g.hud.msgOpen() && [this.name, 'Frans'].includes(g.hud.wie))) this.prop.alpha = 0; // de deur gaat pas dicht als ze is uitgepraat
    if (this.ring > 0) {
      this.ring -= dt; this.again -= dt; if (this.again <= 0 && !g.hud.mini.game) { this.again = 14; g.sound.sfx('bel'); }
      if (this.ring <= 0 && !g.hud.mini.game) g.hud.say(this.wie ? `${this.wie.naam}: Niemand thuis? Dan loop ik wel achterom!` : this.who === 'pastoor' ? `${PASTOOR}: Niemand thuis? Dan schuif ik een foldertje door de brievenbus. Of twaalf.` : 'Patricia: Niemand thuis? Dan kom ik een andere keer wel... klaar staan.');
      return;
    }
    this.gap = Math.max(0, (this.gap || 0) - dt); if (s.time - (s.today.bellAt ?? -999) < APART) return;
    const c = churchBell(s.day); if (c && h >= c && h < 20 && !this.extra && !s.today.kerkbel && g.state.pastoor && g.state.pastoor.met && g.floorIdx !== 3 && !this.gap && g.regina._calm() && !g.regina.offer && !g.pat.offer && !g.secret.busy && !g.party.in) { s.today.kerkbel = 1; this.chime('pastoor'); return; }
    if (at === undefined || h < at || h > 21 || this.gap || g.floorIdx === 3 || !g.regina._calm() || g.regina.offer || g.pat.offer || g.secret.busy || g.secret.quiet) return;
    if (this.extra) this.extra = false; else s.today.bell = n + 1; this.chime('patricia');
  }
  // iemand uit het dorp belt aan in plaats van achterom te lopen; false = het komt nu niet uit
  bezoek(v) {
    const g = this.g, s = g.state; if (this.ring > 0 || this.away || this.gap || s.time - (s.today.bellAt ?? -999) < APART || s.time > 21 * 60 || !g.regina._calm() || g.regina.offer || g.pat.offer || g.secret.busy || g.party.in || g.under) return false;
    const im = v.img.sta; this.imgs[v.key] = opStoep(Array.isArray(im) ? im[0] : im, v.ox); this.chime(v.key, v); return true;
  }
  chime(who, wie = null) { const g = this.g; this.who = who; this.wie = wie; this.prop.img = this.imgs[who]; g.state.today.bellAt = g.state.time; this.gap = 60; this.ring = 80; this.again = 14; g.sound.sfx('bel'); g.hud.say('Ding dong! Er staat iemand voor de deur. Loop naar de voordeur, achter in de gang.'); }
  // na een klusje komt ze soms zelf even bedanken, hooguit een keer per dag
  thanks() { const s = this.g.state; if (this.g.secret.quiet || s.today.thanked || this.waiting || s.time > 20 * 60 || this.g.floorIdx === 3) return false; s.today.thanked = true; this.extra = true; this.gap = 4; return true; }
  open() {
    if (this.wie) { this.laatBinnen(this.wie); return; }
    if (this.who === 'pastoor') { this.church(); return; }
    const g = this.g, s = g.state, v = VISITS[(s.visits || 0) % VISITS.length]; s.visits = (s.visits || 0) + 1; this.ring = 0; this.prop.alpha = 1; g.sound.sfx('pop');
    g._switching = true; g.player.x = DOOR[0] * PPM; g.player.y = 5 * PPM; g.player.dir = 'up'; g.hud.msg('Patricia: Joehoe, buurman!', 3); // eerst zie je haar in de deuropening staan
    setTimeout(() => { g.hud.hideMsg(); g._switching = false; if (g.secret.ultimatum) { g.secret.choose(); return; } g.hud.menus.ask(`Patricia: ${v.text}`, [
      { label: 'Nee, dank je', fn: () => { s.happy = Math.min(100, s.happy + 4); g._hearts(g.player.x, g.player.y - 34); g.hud.say(pick(NO)); g.secret.no(); } },
      { label: 'Smoesje', fn: () => g.hud.say(pick(EXCUSE)) },
      { label: v.yes, fn: () => this.go(v) },
    ], portrait('Patricia')); }, 2300);
  }
  laatBinnen(v) {
    const g = this.g; this.ring = 0; v.mode = 'binnen'; this.prop.alpha = 1; g.sound.sfx('pop'); g._switching = true; g.player.x = DOOR[0] * PPM; g.player.y = 5 * PPM; g.player.dir = 'up'; g.hud.msg(`${v.naam}: ${HOI[v.key] || 'Goedemiddag!'}`, 3);
    setTimeout(() => { g.hud.hideMsg(); g._switching = false; v.talk(); }, 2300);
  }
  church() {
    const g = this.g; this.ring = 0; this.prop.alpha = 1; g.sound.sfx('pop'); g._switching = true; g.player.x = DOOR[0] * PPM; g.player.y = 5 * PPM; g.player.dir = 'up'; g.hud.msg(g.pastoor.greet(), 3);
    setTimeout(() => { g.hud.hideMsg(); g._switching = false; g.pastoor.door(); }, 2300);
  }
  go(v) { // het beeld wordt zwart; tien minuten later staat Frans weer in de gang, bekaf en verfomfaaid
    const g = this.g, s = g.state; this.away = true; g._switching = true; g.hud.fade(true, 'Tien minuten later...'); g.sound.sfx('sleep');
    setTimeout(() => {
      this.cheat();
      g.player.x = DOOR[0] * PPM; g.player.y = 5 * PPM; g.player.dir = 'down'; g._applyVisuals(); g._snapCam(); g.hud.fade(false);
      setTimeout(() => { this.away = false; g._switching = false; g.hud.say(v.after); this.proof(); }, 500);
    }, 3200);
  }
  cheat() { const s = this.g.state; s.time += 10; s.energy = Math.min(s.energy, 6); s.today.slip = true; s.slips = (s.slips || 0) + 1; this.g.secret.slip(); }
  proof() { const h = this.g.hud; h.say(pick(PROOF)); h.say('Frans: Dit mag Sabina nooit weten! Ik kan niet meer op mijn benen staan. Snel in bad, voor ze gaat videobellen.'); }
  washed() { const s = this.g.state; if (!s.today.slip) return false; s.today.slip = false; return true; }
  morning(slip) { if (slip) this.g.hud.say(pick(MORNING)); }
}
