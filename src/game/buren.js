// De andere dorpsgenoten die zomaar achterom de tuin in lopen: Anita, Manny, Sem, Patricia, bakker Joost en juf Marloes.
// Er komt er hooguit een per dag, op dagen dat bezoek.js 'buur' op de agenda heeft: steeds degene die het langst niet geweest is.
// Hun verhalen staan in verhalen.js, hun stand in state.buren[naam].
import { makeSprite } from './pix.js';
import { Bezoeker } from './bezoeker.js';
import { comes, away } from './bezoek.js';
import { person, LOOKS } from './partyart.js';
import { mate } from './band.js';

// ---------- hoe ze eruitzien ----------
const LOOK = {
  sem: { skin: '#f4bc94', dark: '#d0906c', hair: '#7c4820', hi: '#a86c34', hd: '#54301c', shirt: ['#d83028', '#f06858', '#9c1c20'], legs: ['#4868a8', '#304878'], shoe: '#f0f0f4' },
  joost: { skin: '#eab088', dark: '#c88460', hair: '#4c3428', hi: '#6c4c38', hd: '#342018', snor: 1, shirt: ['#f0f0f4', '#ffffff', '#c0c4d4'], legs: ['#58606c', '#404854'], shoe: '#342c30' },
  marloes: { skin: '#f8c8a4', dark: '#dc9c78', hair: '#b8501c', hi: '#e08040', hd: '#803010', long: 1, bril: 1, shirt: ['#dca020', '#f4c850', '#a87414'], legs: ['#3c5878', '#2c4058'], shoe: '#6c3c28' },
};
const BLIK = [[5, 6], [9, 6]]; // de ogen, om te knipperen
const teken = (id, { stap = 0, rug = false, dicht = false, praat = false } = {}) => makeSprite(16, 32, (p, w, h, c) => {
  const L = LOOK[id] || LOOKS[id], laag = id === 'sem' ? 5 : 0, R = (x, y, a, b, k) => p.rect(x, y, a, b, k), basis = laag ? 23 : 28; c.translate(0, 2 + laag);
  if (LOOK[id] || id === 'patricia') person(p, L, 0); else c.drawImage(mate(id)[0], -1, -3); // Anita en Manny zien eruit zoals in de band
  if (laag) { c.clearRect(-1, 21, 18, 9); R(4, 21, 4, 3, L.legs[0]); R(8, 21, 4, 3, L.legs[1]); R(3, 23, 5, 2, L.shoe); R(8, 23, 5, 2, L.shoe); }
  if (id === 'joost') { R(3, -2, 10, 4, '#ffffff'); R(2, -2, 12, 2, '#f4f4fa'); R(11, -2, 2, 4, '#c8ccdc'); R(7, 14, 1, 1, '#8088a0'); R(7, 17, 1, 1, '#8088a0'); if (!rug) R(4, 10, 8, 1, L.hd); }
  if (id === 'sem' && !rug) { R(4, 9, 1, 1, L.dark); R(11, 9, 1, 1, L.dark); R(4, 0, 2, 1, L.hi); }
  if (rug) { // het achterhoofd over het gezicht
    const pet = id === 'manny' ? 4 : id === 'joost' ? 3 : 2, d = L.long || id === 'manny' || id === 'patricia' ? 12 : 9; R(3, pet, 10, d - pet, L.hair); R(11, pet, 2, d - pet, L.hd); R(4, pet, 2, d - pet - 2, L.hi); if (d === 9) R(5, 9, 6, 3, L.dark);
  } else { if (dicht) for (const [x, y] of BLIK) { R(x, y + 1, 2, 2, L.skin); R(x, y + 2, 2, 1, L.dark); } if (praat) R(6, 11, 4, 2, '#702830'); }
  if (stap) { // een voet van de grond
    const x = stap === 1 ? 3 : 8, k = L.shoe; c.clearRect(x, basis - 1, 5, 3); R(x, basis - 2, 5, 2, k);
  }
});
const beelden = (id) => ({ sta: teken(id), praat: teken(id, { praat: true }), knip: teken(id, { dicht: true }), heen: [teken(id, { rug: true, stap: 1 }), teken(id, { rug: true, stap: 2 })], terug: [teken(id, { stap: 1 }), teken(id, { stap: 2 })] });

// ---------- wie ze zijn ----------
// tot = hoe hij in de knop heet, uur = van, tot; plek = waar hij staat, praatjes = als zijn verhaal uit is
export const BUREN = {
  anita: { naam: 'Anita', tot: 'Anita', uur: [11.5, 13.75], plek: [13.0, 28.4], wolk: ['Joehoe, lieverd!', 'Eet jij wel genoeg?', 'Wat staat alles mooi!'], dag: ['Dag lieverd! Sjaal om!', 'Ik zwaai wel door het raam!'], komt: 'Buurvrouw Anita loopt achterom je tuin in.', praatjes: [
    ['Ik kom alleen even kijken of je nog leeft, lieverd. Je gordijn ging tien minuten later open dan anders.', [['Ik had uitgeslapen', 'Dat dacht ik al. Ik heb de ambulance maar weer afgebeld.'], ['Je let goed op', 'Iemand moet het doen. De televisie herhaalt alles, maar de straat nooit.']]],
    ['Ik heb een cake gebakken en hij is ingezakt. Nu noem ik het een schaal.', [['Lekker, een schaal', 'Met slagroom erin merkt niemand het. Zo heb ik mijn tweede man ook versierd.'], ['Dat kan de beste gebeuren', 'Ach, wat ben jij toch lief. Niet waar hoor, maar wel lief.']]]] },
  manny: { naam: 'Manny', tot: 'Manny', uur: [11.75, 13.75], plek: [13.0, 31.6], wolk: ['Hé man.', 'Lekker gras heb jij.', 'Waar was ik?'], dag: ['Later, man. Of eerder.', 'Rustig aan, Frans.'], komt: 'Buurman Manny wandelt heel rustig je tuin in.', praatjes: [
    ['Ik wilde je iets vragen, man. Maar ik ben zo lang onderweg geweest dat ik het antwoord al weet.', [['Wat was het antwoord?', 'Donderdag.'], ['Jij woont hiernaast', 'Ja. Ik heb ergens een bocht te veel genomen.']]],
    ['Ik heb vandaag iets gedaan. Ik ben opgestaan en toen heb ik het raam opengezet. Nu ben ik kapot.', [['Neem een dag vrij', 'Morgen. En overmorgen ook, om van morgen bij te komen.'], ['Knap van je!', 'Dank je, man. Het gaat straks ook weer dicht. Een mens moet doelen hebben.']]]] },
  sem: { naam: 'Sem', tot: 'Sem', uur: [15.5, 17.75], plek: [15.4, 31.0], speed: 2.8, hoog: 30, wolk: ['Frans! Frans! Frans!', 'Doe je mee?', 'Mag ik in de boom?'], dag: ['Doei! Ik moet eten!', 'Later, Frans!'], komt: 'Buurjongen Sem rent door het hek je tuin in.', praatjes: [
    ['Weet je hoeveel keer ik de bal hoog kan houden? Raad eens. Meer dan jij denkt en minder dan ik zei.', [['Honderd?', 'Elf. Maar de elfde was met mijn hoofd en dat telt voor tien.'], ['Laat eens zien', 'Nu niet, want ik heb de verkeerde schoenen aan. En geen bal.']]],
    ['Als jij mocht kiezen: vliegen of onzichtbaar zijn?', [['Vliegen', 'Ik ook! Dan kan ik ballen van daken halen. Er liggen er zes op de school.'], ['Onzichtbaar', 'Dat ben je al als je moet afwassen, zegt Ingrid. Die belt met mijn moeder.']]]] },
  patricia: { naam: 'Patricia', tot: 'Patricia', uur: [12, 13.75], plek: [13.0, 28.4], wolk: ['Joehoe, buurman!', 'Wat een weer, hè?', 'Mooie wortels, Frans.'], dag: ['Dag Frans. Denk aan me.', 'Mijn achterdeur weet je.'], komt: 'Buurvrouw Patricia wandelt achterom je tuin in.', praatjes: [
    ['Wat ben je weer lekker bezig, buurman. Met die handen in de grond. Ik word er helemaal bloemig van.', [['Het zijn maar radijsjes', 'Radijsjes, Frans? Van dichtbij valt alles mee, zei mijn oma altijd.'], ['Wil je helpen?', 'Ik help liever met kijken. Daar heb ik een diploma in. Zelf gemaakt.']]],
    ['Mijn man heeft gisteren gestofzuigd. Uit zichzelf! Ik heb hem de temperatuur opgenomen.', [['En, had hij koorts?', 'Nee, visite. Zijn moeder kwam. Maar het was een mooi gezicht, zolang het duurde.'], ['Wat romantisch', 'Zeker. Ik heb er een stoel bij gepakt. En een glaasje.']]]] },
  joost: { naam: 'Joost', tot: 'bakker Joost', uur: [11.75, 13.75], plek: [15.0, 29.6], hoog: 38, wolk: ['*gaap*', 'Vers van vannacht!', 'Welke dag is het?'], dag: ['Ik ga naar bed. Goedenacht!', 'Tot morgenvroeg. Heel vroeg.'], komt: 'Bakker Joost loopt gapend achterom je tuin in.', praatjes: [
    ['Ik heb vannacht tweehonderd broodjes geteld. En toen werd ik wakker en moest ik ze nog bakken.', [['Wat een nachtmerrie', 'Ja. In mijn droom waren ze ook nog mislukt. In het echt gelukkig pas de helft.'], ['Tel eens schapen', 'Heb ik geprobeerd. Na veertig schapen vroeg er een of het gesneden mocht.']]],
    ['Kwame wil brood zonder korst. De pastoor snijdt ze er toch af, zegt hij. Nu zit ik met zestig korsten.', [['Voer ze aan de kippen', 'Goed idee! Dan maken die er eieren van, en die gaan weer in de cake. Zo kom ik er ook vanaf.'], ['Noem het iets Frans', 'Croûtes! Vier euro per zakje. Frans, jij had bakker moeten worden.']]]] },
  marloes: { naam: 'Marloes', tot: 'juf Marloes', uur: [15.75, 17.75], plek: [13.0, 31.6], wolk: ['Goedemiddag, Frans!', 'Mooi, al die kleuren!', 'Vinger omhoog!'], dag: ['Dag Frans! Netjes je naam erop!', 'Ik moet nog nakijken. Dag!'], komt: 'Juf Marloes loopt achterom je tuin in.', praatjes: [
    ['Ik heb vandaag veertien keer "stil" gezegd. Hard. Dat werkt dus niet.', [['Probeer eens fluisteren', 'Slim! Dan denken ze dat het geheim is. Heb jij voor de klas gestaan?'], ['Ik ben ook stil', 'Dat waardeer ik. Hier, een denkbeeldige sticker.']]],
    ['Een leerling schreef in zijn opstel over jou. "Frans is een boer die nog moet opstarten."', [['Dat klopt wel', 'Ik heb hem een acht gegeven. Voor de spelling een zes.'], ['Wie was dat?!', 'Dat mag ik niet zeggen. Maar hij rent, hij heeft sproeten en hij stond net nog in jouw boom.']]]] },
};
const IDS = Object.keys(BUREN), pick = (l) => l[Math.floor(Math.random() * l.length)];

export class Buur extends Bezoeker {
  constructor(game) { super(game, { key: 'anita', naam: 'Anita', plek: BUREN.anita.plek, ox: 9 }); this.bellen = true; this.shout = 1.5; this.beeld_ = {}; }
  get s() { return ((this.g.state.buren ||= {})[this.key] ||= { met: 1 }); } // Frans kent de buren al
  get q() { return BUREN[this.key]; }
  // wie er vandaag komt: 's ochtends gekozen. Patricia niet als ze zich even koest houdt
  kiesBuur() {
    const s = this.g.state, b = s.buren || {}, mag = IDS.filter((id) => !away(s, id) && (id !== 'patricia' || (!this.g.secret.quiet && !s.today.bell)));
    return mag.sort((a, c) => ((b[a] || {}).laatst || 0) - ((b[c] || {}).laatst || 0))[0] || null;
  }
  get due() {
    const s = this.g.state; if (!comes(s, 'buur') || s.today.buurklaar) return false; const id = s.today.buur ||= this.kiesBuur(); if (!id) return false;
    const [a, b] = BUREN[id].uur, h = s.time / 60; return h >= a && h < b;
  }
  actions(add) { if (this.here && !this.g.state.today.buurklaar) add(0, this.plaats, 1.4, `Praten met ${this.q.tot}`, () => this.talk(), 'hand', true); }
  update(dt) {
    const g = this.g; this.wordT = Math.max(0, this.wordT - dt); if (g.hud._dlgOpen || g.hud.mini.game) return;
    const due = this.mag;
    if (due && this.mode === 'weg') { this.wissel(g.state.today.buur); if (this.key === 'patricia') g.state.today.bell = Math.max(1, g.state.today.bell || 0); }
    this.loop(dt, due, this.q.komt);
    if (!this.here || g.floorIdx !== 0 || !g.regina._calm()) return;
    this.shout -= dt; if (this.shout <= 0) { this.shout = 8 + Math.random() * 4; this.say(pick(this.q.wolk)); }
  }
  wissel(id) { const q = BUREN[id]; this.key = id; this.naam = q.naam; this.plaats = q.plek; this.speed = q.speed || (id === 'manny' ? 1.3 : 1.8); this.hoog = q.hoog || 34; this.img = this.beeld_[id] ||= beelden(id); }
  // gesprek: eerst het verhaal, en als dat uit is een praatje. In de studio kan het ook (band.js)
  talk(waar = null) {
    const g = this.g, m = this.s, n = m.n || 0, klaar = (m.hfst || 0) >= this.verhaal.length; m.beurt = klaar ? 1 : 0;
    this.bezoek({ praatje: this.q.praatjes[n % this.q.praatjes.length], dag: `Dag, ${this.naam}`, klaar: (soort) => {
      const s = g.state; if (soort === 'praatje') m.n = n + 1; m.laatst = s.day; if (!waar) s.today.buurklaar = 1; s.happy = Math.min(100, s.happy + 3); g._gain(4); g.saver.soon();
    } });
  }
  dag() { this.say(pick(this.q.dag), 3); }
  actors() { return this.zichtbaar ? [this.teken(this.beeld(this.img), 9)] : []; }
}
