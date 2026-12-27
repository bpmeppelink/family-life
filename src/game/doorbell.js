// Af en toe gaat de deurbel en staat buurvrouw Patricia voor de deur. Jij kiest: nee zeggen, een smoesje of toch meegaan.
// Alles blijft bij toespelingen: gaat Frans mee, dan wordt het beeld zwart en zie je alleen hoe hij terugkomt.
import { makeSprite, PPM, rng } from './pix.js';
import { portrait } from './portraits.js';

export const DOOR = [10, 3.95];
const HUIS = 2, pick = (l) => l[Math.floor(Math.random() * l.length)];
const VISITS = [
  { text: 'Hoi Frans. Ik hoorde dat je alleen thuis bent. Zo\'n groot huis, zo\'n groot bed... Laat je me even binnen?', yes: 'Kom binnen', after: 'Patricia: Dag buurman. Ik weet nu precies waar alles zit.' },
  { text: 'Er zit iets verstopt onder mijn wasbak, Frans. Mijn man kijkt er niet meer naar om. Kom jij even onder mijn kastje liggen?', yes: 'Ik kom kijken', after: 'Patricia: Zo, die is weer helemaal ontstopt! Je gereedschapskist ligt nog in de gang.' },
  { text: 'Mijn bed kraakt zo, Frans. Mijn man hoort het nooit, die slaapt overal doorheen. Wil jij eens voelen waar het zit?', yes: 'Even voelen', after: 'Patricia: Hij kraakt nog steeds, hoor. Je moet morgen echt nog een keer komen.' },
  { text: 'Mag ik een kopje suiker lenen? Of nee, laat die suiker maar zitten. Ik zie al iets lekkers staan.', yes: 'Kom maar proeven', after: 'Patricia: Mmm, zoet genoeg. Die suiker haal ik morgen wel.' },
  { text: 'De rits van mijn jurk zit vast en ik kan er zelf niet bij. Nee gekkie, hij hoeft niet omhoog.', yes: 'Ik help wel', after: 'Patricia: Goed gedaan, Frans. Nu moet hij alleen nog wel weer dicht.' },
  { text: 'Ik heb mezelf buitengesloten, in deze dunne jurk! En mijn man komt pas om zes uur thuis. Weet jij hoe ik warm blijf?', yes: 'Ik weet wel iets', after: 'Patricia: Ik gloei helemaal! O kijk, mijn sleutel zat gewoon in mijn tasje.' },
];
const NO = ['Patricia: Wat braaf, Frans. Regina boft met jou. Maar mijn achterdeur blijft open!', 'Patricia: Jammer. Dan ga ik maar weer alleen in bad.', 'Patricia: Nee? Geeft niks, ik hou wel van mannen die moeilijk doen.'];
const EXCUSE = ['Frans: Ik eh... moet de kippen voorlezen!\nPatricia: Ik wacht wel, haantje.', 'Frans: Er staat iets op het vuur!\nPatricia: Bij mij ook, schat. Al jaren.', 'Frans: Ik heb last van mijn rug!\nPatricia: Dan ga jij toch gewoon liggen?', 'Frans: Volgens mij hoor ik Regina!\nPatricia: Ze is boodschappen doen, dat heb ik gecheckt.'];
const PROOF = ['Tien minuten! En toch kun je geen pap meer zeggen. Je haar staat alle kanten op, je overhemd zit scheef dicht en je gereedschapskist is niet eens open geweest.', 'Je hebt de sokken van haar man aan en er zit lippenstift tot achter je oren. Van klussen is weinig gekomen.', 'Je overhemd zit scheef dicht, er zit een kus op je wang en je ruikt naar rozen. Frans, Frans, Frans... je bent vreemdgegaan.'];
const ASKS = ['Regina: Wat zie jij eruit! Zwaar klusje bij Patricia?\nFrans: Eh... heel hardnekkig, ja.\nRegina: Wat ben je toch een lieve buurman.', 'Regina: Is dat tomatensaus op je wang?\nFrans: Ja! Tomatensaus!\nRegina: Gek, we hebben al weken geen tomaten.', 'Regina: Je bent kapot, schat. Je was maar tien minuten weg!\nFrans: Het waren tien zware minuten.\nRegina: Arme jij. Ik zet thee voor je.'];
const MORNING = ['Regina: Je praatte in je slaap, schat. Wie is die lekkende wasbak?\nFrans: Eh... niemand!', 'Regina: Patricia zei dat je gouden handen hebt. Wat lief van haar!\nFrans verslikt zich in zijn koffie.', 'Regina: Ik vond een oorbel in je gereedschapskist. Zeker van je moeder?\nFrans: Ja. Van mijn moeder.'];

const SK = '#f0aa78', SKD = '#d08858', H = '#e8b858', HL = '#fff0a0', HD = '#a87030', LIP = '#e0184c', GOLD = '#ffd840', DR = '#f4e0a8', DRD = '#c89850', DRL = '#fff8dc';
// de open voordeur met Patricia op de stoep
const open = () => makeSprite(16, 37, (p) => {
  p.rect(0, 0, 16, 37, '#ffffff'); p.rect(1, 1, 14, 36, '#a8dcf0'); p.rect(1, 15, 14, 22, '#6cb050'); p.rect(4, 26, 8, 11, '#c8b49c'); p.rect(1, 1, 2, 36, '#245244');
  p.ellipse(8, 9, 5, 5, HD); p.ellipse(8, 8, 5, 5, H); p.rect(4, 6, 2, 1, HL); p.rect(3, 9, 2, 6, H); p.rect(11, 9, 2, 6, HD); p.rect(6, 7, 5, 6, SK); p.rect(6, 9, 1, 2, '#2a2030'); p.rect(9, 9, 2, 1, '#2a2030'); p.rect(7, 11, 2, 1, LIP); p.rect(7, 13, 2, 1, SKD);
  p.poly([[4, 14], [12, 14], [11, 20], [13, 29], [3, 29], [5, 20]], DR); p.rect(4, 14, 2, 5, DRL); p.rect(11, 20, 1, 9, DRD); p.rect(3, 15, 1, 6, SK); p.rect(12, 15, 1, 6, SKD); p.rect(6, 14, 4, 1, SK);
  p.rect(5, 29, 2, 5, SK); p.rect(9, 29, 2, 5, SKD); p.rect(5, 34, 2, 2, GOLD); p.rect(9, 34, 2, 2, GOLD);
  p.rect(2, 13, 2, 5, H); p.rect(5, 12, 1, 2, GOLD); p.rect(11, 12, 1, 2, GOLD); p.rect(12, 19, 2, 2, GOLD); for (const [x, y] of [[6, 22], [9, 24], [5, 26], [10, 27], [7, 18]]) p.px(x, y, '#e85878'); // oorringen, armband, bloemetjes
}, { outline: false });

// op welk uur belt ze vandaag aan? ongeveer drie van de vijf dagen
export const bellHour = (day) => { if (day < 2) return 0; const r = rng(day * 7717 + 3); for (let i = 0; i < 5; i++) r(); return day === 2 || r() < 0.6 ? 10 + r() * 7.5 : 0; };

export class Doorbell {
  constructor(game) { this.g = game; this.ring = 0; this.again = 0; this.ask = 0; this.img = null; }
  build(floor) { this.prop = floor.add(open(), DOOR[0], 3.5, { base: 3.55, group: 'in' }); this.prop.alpha = 0; }
  get waiting() { return this.ring > 0; }
  update(dt) {
    const g = this.g, s = g.state, h = s.time / 60, at = bellHour(s.day);
    if (this.away) return;
    if (this.prop.alpha && !g._switching && !g.hud.menus.view && !g.hud._queue.length && !/^(Patricia|Frans)/.test(g.hud.msgOpen() ? g.hud.$('#l2msg').textContent : '')) this.prop.alpha = 0; // de deur gaat pas dicht als ze is uitgepraat
    if (s.today.slip && this.ask > 0 && g.regina._calm()) { this.ask -= dt; if (this.ask <= 0) g.hud.say(pick(ASKS)); }
    if (this.ring > 0) {
      this.ring -= dt; this.again -= dt; if (this.again <= 0 && !g.hud.mini.game) { this.again = 14; g.sound.sfx('bel'); }
      if (this.ring <= 0 && !g.hud.mini.game) g.hud.say('Patricia: Niemand thuis? Dan kom ik een andere keer wel... klaar staan.');
      return;
    }
    if (!at || s.bel === s.day || h < at || h > 19 || g.floorIdx === 3 || !g.regina._calm() || g.regina.offer) return;
    s.bel = s.day; this.ring = 80; this.again = 14; g.sound.sfx('bel'); g.hud.say('Ding dong! Er staat iemand voor de deur. Loop naar de voordeur, achter in de gang.');
  }
  open() {
    const g = this.g, s = g.state, v = VISITS[(s.visits || 0) % VISITS.length]; s.visits = (s.visits || 0) + 1; this.ring = 0; this.prop.alpha = 1; g.sound.sfx('pop');
    g._switching = true; g.player.x = DOOR[0] * PPM; g.player.y = 5 * PPM; g.player.dir = 'up'; g.hud.msg('Patricia: Joehoe, buurman!', 3); // eerst zie je haar in de deuropening staan
    setTimeout(() => { g.hud.hideMsg(); g._switching = false; g.hud.menus.ask(`Patricia: ${v.text}`, [
      { label: 'Nee, dank je', fn: () => { s.happy = Math.min(100, s.happy + 4); g._hearts(g.player.x, g.player.y - 34); g.hud.say(pick(NO)); } },
      { label: 'Smoesje', fn: () => g.hud.say(pick(EXCUSE)) },
      { label: v.yes, fn: () => this.go(v) },
    ], portrait('Patricia')); }, 2300);
  }
  go(v) { // het beeld wordt zwart; tien minuten later staat Frans weer in de gang, bekaf en verfomfaaid
    const g = this.g, s = g.state; this.away = true; g._switching = true; g.hud.fade(true, 'Tien minuten later...'); g.sound.sfx('sleep');
    setTimeout(() => {
      s.time += 10; s.energy = Math.min(s.energy, 6); s.today.slip = true; s.slips = (s.slips || 0) + 1; this.ask = 14;
      g.player.x = DOOR[0] * PPM; g.player.y = 5 * PPM; g.player.dir = 'down'; g._applyVisuals(); g._snapCam(); g.hud.fade(false);
      setTimeout(() => { this.away = false; g._switching = false; g.hud.say(v.after); g.hud.say(pick(PROOF)); g.hud.say('Frans: Dit mag Regina nooit weten! Ik kan niet meer op mijn benen staan. Snel in bad, voor ze iets ruikt.'); }, 500);
    }, 3200);
  }
  washed() { const s = this.g.state; if (!s.today.slip) return false; s.today.slip = false; this.ask = 0; return true; }
  morning(slip) { if (slip) this.g.hud.say(pick(MORNING)); }
}
