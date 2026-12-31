// De tuinkabouter. Overdag gewoon van steen, maar als Frans stoned is, heet hij Bertus en praat hij terug.
// Kletsen, raadsels, verstoppertje en een stuk spacecake. De ochtend erna is hij weer van steen, maar staat hij wel ergens anders.
import { PPM } from './pix.js';
import { DECOR } from './items.js';
import { gnome, treasureMap } from './gnomeart.js';
import { portrait } from './portraits.js';

const TUIN = 0, HUIS = 2, STUDIO = 3;
const pick = (l) => l[Math.floor(Math.random() * l.length)];
const COINS = 5, RIDDLES = 3, FINDS = 3, PRIZE = 10, TIME = 100; // munten per raadsel, raadsels per dag, keer vinden, munten voor verstoppertje, seconden om te zoeken

const HELLO = ['Bertus: Psst. Hier beneden. Nee, lager. Ja, hallo. Ik ben Bertus.', [['Jij kunt praten!', 'Al jaren. Jij kunt eindelijk luisteren.'], ['Jij bent van steen!', 'En jij bent zo stoned als een garnaal. Dan zijn we allebei van steen.']]];
// wat hij zegt, en per antwoord van Frans wat hij daarop zegt
const TALKS = [
  ['Ik sta hier al jaren, Frans. Jij bent degene die beweegt.', [['Ik heb je net gekocht', 'Dat denk jij. Ik heb jou uitgekozen.'], ['Wauw...', 'Ja hè? Ik had er ook acht jaar voor nodig.']]],
  ['Weet je wat Patricia doet als jij onkruid wiedt? Ze zet een stoel voor het raam. Met een kussentje.', [['Dat wist ik al', 'En toch buk je elke dag wat langer.'], ['Wat voor kussentje?', 'Roze. Met jouw naam erop geborduurd.']]],
  ['Ingrid weet meer dan je denkt. Zij heeft mij laatst gegroet.', [['Ingrid is er nooit!', 'Precies. Knap, hè?'], ['Wat zei ze dan?', 'Dat jij de vuilnis nog moest buitenzetten.']]],
  ['De kippen hebben een plan, Frans. Ik mag er niks over zeggen.', [['Vertel!', 'Het begint met tok. Meer kan ik niet zeggen.'], ['Laat ze maar', 'Dat is precies wat ze willen.']]],
  ['Heb jij wel eens naar een wortel geluisterd?', [['Nee, nooit', 'Geeft niks. Hij is zelf ook vrij stil.'], ['Ja, net nog', 'En? Begon hij weer over vroeger?']]],
  ['Als jij slaapt, wie weet dan of de tuin er nog is?', [['Jij toch?', 'Ik doe dan ook mijn ogen dicht. Spannend, hè?'], ['Daar moet ik van zitten', 'Rustig maar. Het gras vangt je wel op.']]],
  ['Buurman Manny groet mij elke avond. Hij denkt dat ik zijn oom ben.', [['En wat zeg jij dan?', 'Dag jongen. Wat moet ik anders?'], ['Je lijkt er wel op', 'Ik weet het. We hebben altijd allebei trek.']]],
  ['Waarom dragen mensen eigenlijk geen puntmuts? Jullie hoofd houdt zo raar op.', [['Voor in de auto', 'Kijk, daarom heb ik geen auto.'], ['Mag ik de jouwe passen?', 'Nee. Dan zie je wat eronder zit. Dat wil je niet.']]],
  ['Onkruid bestaat niet, Frans. Het zijn plantjes die niemand heeft uitgenodigd.', [['Dat is mooi', 'Toch moet je ze wel wieden. Ik zie straks niks meer.'], ['Dan wied ik niet meer', 'Zeg dat maar tegen Ingrid. Ik kijk wel, van een afstandje.']]],
  ['Ik heb vannacht met de maan gepraat. Hij vindt dat je te laat naar bed gaat.', [['Bemoeial', 'Dat zei de zon ook al over hem.'], ['Hij heeft gelijk', 'Natuurlijk. Hij ziet alles. Ook dat met die pyjama.']]],
  ['Anita gaf mij gisteren een compliment. Ze zei: wat een leuk ding. Een ding, Frans!', [['Jij bent geen ding', 'Dank je. Nu moet ik een beetje huilen. Van steen, dat duurt even.'], ['Je bent wel leuk', 'Dat hoorde ik ook. Maar het deed toch pijn.']]],
];
const RIDDLE = [ // het eerste antwoord is goed
  ['Wat wordt steeds natter als het droogt?', ['Een handdoek', 'De regenton', 'Een eend']],
  ['Wat heeft tanden, maar kan niet bijten?', ['Een kam', 'Een konijn', 'Buurman Manny']],
  ['Hoe meer je ervan weghaalt, hoe groter het wordt. Wat is het?', ['Een gat', 'Een taart', 'De afwas']],
  ['Wat gaat naar boven en naar beneden, maar komt nooit van zijn plek?', ['De trap', 'De zon', 'Een kip']],
  ['Wat heeft een hals, maar geen hoofd?', ['Een fles', 'Een gans', 'Een worm']],
  ['Wat kun je breken zonder het aan te raken?', ['Een belofte', 'Een ei', 'Een raam']],
  ['Wat loopt de hele dag, maar heeft geen benen?', ['De klok', 'Een slak', 'Een stoel']],
  ['Wat is van jou, maar gebruiken anderen veel vaker?', ['Je naam', 'Je tandenborstel', 'Je gieter']],
  ['Het zit één keer in een minuut, twee keer in een moment en nooit in een uur. Wat is het?', ['De letter M', 'Een wolk', 'Patricia']],
  ['Wat heeft vier poten, maar kan niet lopen?', ['Een tafel', 'Een luie kat', 'Twee kippen']],
  ['Ik heb rivieren zonder water en steden zonder huizen. Wat ben ik?', ['Een landkaart', 'Een droom', 'Groningen']],
  ['Hoeveel kabouters passen er in een lege kist?', ['Eén', 'Drie', 'Zeven'], 'Eén! Daarna is hij niet meer leeg.'],
];
const MAP = [
  'Er zit hier ergens een geheim luik. Dat weet niemand, behalve wij en de mollen.',
  'Begin bij het huis en loop de tuin in. Helemaal door, tot je niet verder kunt.',
  'Zoek de zwarte schuur. Je weet wel, waar jij altijd zo hard drumt.',
  'Binnen ligt een kleedje met een bobbel erin. Daar loop jij elke dag overheen.',
  'Til het kleedje op waar het kruis staat. En neem iets stevigs mee, want beneden is het niet pluis.',
];
const WRONG = ['Hahaha! Zelfs de kippen wisten dit.', 'Hihihi! Nee, Frans. Maar je keek er heel slim bij.', 'Haha, fout! Ik val bijna van mijn paddenstoel. En ik heb niet eens een paddenstoel.', 'Hihi! Ik ga dit aan de egel vertellen.'];
const RIGHT = ['Goed! Er zit dus toch iemand in dat hoofd.', 'Goed! Je hersens doen het nog. Een beetje.', 'Verdorie, goed. Wie heeft het je verteld? De egel?'];

// verstopplekken in de tuin (m); base = sorteerlijn, zodat hij achter iets kan staan
export const HIDE = [
  [11.0, 24.2], [14.0, 25.6], [16.35, 25.0, 25.3, -8], [19.1, 23.75, 23.9], [18.75, 26.0], [14.0, 28.15], [12.75, 34.9], [18.9, 30.2], [16.75, 35.0], [18.75, 37.6, 37.8, -7], [17.95, 40.5], [13.75, 40.55], [15.5, 42.1], [11.0, 36.4], [12.3, 43.2],
];
// waar hij de ochtend erna staat: verdieping, plek, sorteerlijn, hoogte in pixels, en wat Ingrid bij de foto schrijft
export const PLACES = {
  keuken: { floor: HUIS, at: [6.6, 30.6], q: 'Waarom staat die kabouter in de keuken?', a: 'Hij had trek.' },
  wc: { floor: HUIS, at: [7.0, 17.4], q: 'Waarom staat die kabouter in de wc?', a: 'Ik heb nog geklopt, hoor.' },
  bad: { floor: HUIS, at: [3.4, 22.2], q: 'Waarom staat die kabouter in de badkamer?', a: 'Hij wilde eerst onder de douche.' },
  bed: { floor: HUIS, at: [5.6, 7.3], q: 'Waarom staat die kabouter naast ons bed?', a: 'Hij snurkt tenminste niet.' },
  studio: { floor: STUDIO, at: [12.9, 6.2], q: 'Waarom staat die kabouter bij je drumstel?', a: 'Hij heeft meer ritme dan ik.' },
  kippen: { floor: TUIN, at: [19.6, 33.7], q: 'Waarom staat die kabouter tussen de kippen?', a: 'Hij is nu de haan.' },
};

export class Gnome {
  constructor(game) {
    this.g = game; this.hide = null; this.word = ''; this.wordT = 0; this.psst = 1; this.was = false;
    this.img = { steen: gnome(), blij: gnome({ talk: true }), zwaai: gnome({ wave: true }), dicht: gnome({ look: 'dicht' }), lodder: gnome({ look: 'lodderig' }), lodderPraat: gnome({ look: 'lodderig', talk: true }) };
  }
  get s() { const s = this.g.state; return (s.gnome ||= {}); }
  get owned() { return !!this.g.state.decor.kabouter; }
  // heeft Frans de gouden puntmuts, dan verstaat hij hem ook als hij nuchter is
  get awake() { return this.owned && (this.g.high.on || !!this.s.muts); }
  get spot() { // waar hij nu staat
    if (this.hide) { const [x, y, base = y, up = 0] = HIDE[this.hide.at]; return { floor: TUIN, at: [x, y], base, up }; }
    return PLACES[this.s.place] || { floor: TUIN, at: DECOR.kabouter.at };
  }
  say(t, sec = 1.8) { this.word = t; this.wordT = sec; }
  puff() { const { at } = this.spot; for (let i = 0; i < 14; i++) this.g.particles.push({ x: at[0] * PPM + (Math.random() - 0.5) * 12, y: at[1] * PPM - Math.random() * 14, vx: (Math.random() - 0.5) * 50, vy: -25 - Math.random() * 30, t: 0.6, c: ['#ffffff', '#ffd0f0', '#fff0a0'][i % 3] }); }
  // de knop: priet hij, zoek je hem, of staat hij als steen op een rare plek?
  actions(add) {
    if (!this.owned) return; const { floor, at } = this.spot;
    if (this.hide) { add(floor, at, 1.3, 'Gevonden!', () => this.found(), 'hand', true); return; }
    if (this.awake) add(floor, at, 1.3, this.s.hello ? 'Praten met Bertus' : 'Praten met de kabouter', () => this.talk(), 'hand', true);
    else if (this.s.place) add(floor, at, 1.0, 'Kabouter terugzetten', () => this.g._work(0.6, 'pop', 'hand', () => { this.home(); this.g._gain(3); this.g.state.happy = Math.min(100, this.g.state.happy + 2); this.g.hud.msg('De kabouter staat weer op zijn plek in de tuin. Was dat nou een knipoog?', 3.5); }), 'hand');
  }
  home() { this.puff(); this.s.place = null; this.g.saver.soon(); }
  ask(text, opts) { this.g.hud.menus.ask(text.replace(/^Bertus: /, ''), opts, portrait('Bertus')); }

  // voorzichtig lokken: zonder wiet blijft hij van steen en komt de schatkaart nooit af. Hooguit een keer per dag, en na de eerste drie om de dag
  lok() {
    const g = this.g, s = g.state, m = this.s, n = m.tip || 0, map = m.map || 0;
    if (!this.owned || m.place || m.luik || m.open || map >= MAP.length || s.high || s.today.joint || s.today.high || g.floorIdx !== TUIN || g.party.in) return;
    if (m.tipDag && s.day < m.tipDag + (n > 2 ? 2 : 1)) return;
    const manny = !map && n % 3 === 2, { at } = this.spot; if (!manny && Math.hypot(at[0] - g.player.x / PPM, at[1] - g.player.y / PPM) > 3.5) return;
    m.tip = n + 1; m.tipDag = s.day; g.saver.soon(); if (!manny) { this.puff(); g.sound.giggle(0.5); }
    const over = MAP.length - map, wiet = s.bag.wiet ? 'Er zit nog wiet in je rugzak.' : 'Hoe zou het met de wiet in je bak gaan?';
    g.hud.say(map ? `De kabouter staat stokstijf en zwijgt. Er ${over === 1 ? 'mist nog één stuk' : `missen nog ${over} stukken`} van je schatkaart.\nFrans: Vorige keer keek ik een stuk waziger. ${wiet}`
      : manny ? 'Buurman Manny: Praat jouw kabouter ook, man? De mijne wel. Hij weet iets van een schat! Maar ik versta hem alleen na een jointje van eigen wiet.'
        : n % 3 ? `De lippen van de kabouter bewegen, maar je verstaat er niks van. Je bent er te nuchter voor.\nFrans: ${wiet}`
          : 'Knipoogde die tuinkabouter nou naar je? Nee, dat kan niet. Daarvoor ben je veel te nuchter.');
  }

  // ---------- praten ----------
  talk() {
    const g = this.g, s = g.state, m = this.s, h = s.high; this._al = {}; if (h) m.met = s.day; g.sound.giggle();
    if (h && !h.gnome) { h.gnome = true; h.t = Math.min(90, h.t + 20); } // van een goed gesprek blijf je wat langer weg
    if (!m.hello) { m.hello = true; this.reply(HELLO); return; }
    this.vraag(pick(['Daar ben je weer. Of ben ik daar weer?', 'Ha, grote vriend.', 'Kom erbij staan. Zitten kan ik niet.', 'Ik dacht net aan je. Toen was je er.']), 'Waar heb je zin in?');
  }
  // Bertus vraagt, Frans antwoordt. Heeft Bertus zelf iets op zijn hart (het geheim, een rare plek, spacecake), dan begint hij daar eerst over, hooguit een keer per gesprek.
  // Daarna vraagt hij wat Frans wil. Nooit meer dan drie antwoorden tegelijk, en elk antwoord is een zin van Frans
  vraag(voor, wat) {
    const g = this.g, s = g.state, m = this.s, al = this.al, zeg = (t) => (voor ? `${voor}\n${t}` : t), later = (t) => () => this.vraag(t, 'Waar heb je dan zin in?');
    if (this.canTell && !al.geheim) { al.geheim = true; this.ask(zeg(m.map ? 'Ik weet weer een stukje van het geheim. Wil je het horen?' : 'Zeg Frans, kun jij een geheim bewaren?'), [{ label: m.map ? 'Ja, vertel verder!' : 'Ja, vertel!', fn: () => this.secret() }, { label: 'Straks misschien', fn: later('Goed. Ik loop niet weg. Meestal niet.') }]); return; }
    if (m.place && !al.plek) { al.plek = true; this.ask(zeg('Ik sta hier trouwens op een rare plek. Zal ik teruggaan naar de tuin?'), [{ label: 'Ja, ga maar naar de tuin', fn: () => { this.home(); g.hud.msg('Bertus: Ik loop zelf wel. Niet kijken!', 3); } }, { label: 'Nee, blijf maar hier', fn: later('Fijn. Ik begon er net aan te wennen.') }]); return; }
    if (s.bag.spacecake && !s.today.cake && !al.cake) { al.cake = true; this.ask(zeg('Wacht eens. Ruik ik nou spacecake in je rugzak?'), [{ label: 'Ja, een stuk voor jou', fn: () => this.cake() }, { label: 'Nee, dat zijn mijn sokken', fn: later('Dan heb jij heerlijke sokken.') }]); return; }
    const o = [{ label: al.klets ? 'Vertel nog eens iets' : 'Vertel eens iets, Bertus', fn: () => this.chat() }]; if (this.kanRaden || this.kanZoeken) o.push({ label: 'Zullen we een spelletje doen?', fn: () => this.spel() });
    this.ask(zeg(wat), [...o, this.dag]);
  }
  get al() { return (this._al ||= {}); } // wat er in dit gesprek al langskwam
  get kanRaden() { return (this.g.state.today.raadsel || 0) < RIDDLES; }
  get kanZoeken() { return !this.s.place && this.g.floorIdx === TUIN; }
  get dag() { return { label: 'Ik ga weer verder', fn: () => this.weg() }; }
  weg() { // wie nog geen spacecake gaf, hoort een keer per dag dat Bertus daar trek in heeft
    const t = this.g.state.today; if (t.cake || t.trek || this.g.state.bag.spacecake) { this.ask('Dag, Frans. Ik blijf hier nog even staan.', [{ label: 'Verder' }]); return; }
    t.trek = 1; this.ask('Dag, Frans! En heb je ooit een stuk spacecake over, denk dan aan mij. Dan geef ik je plantjes water als jij slaapt.', [{ label: 'Verder' }]);
  }
  spel() {
    const nee = { label: 'Toch maar niet', fn: () => this.vraag('Ook goed. Van spelletjes krijg ik altijd trek.', 'Waar heb je dan zin in?') }, raad = { label: 'Geef me maar een raadsel', fn: () => this.riddle() }, zoek = { label: 'Verstop je maar, ik zoek je', fn: () => this.start() };
    if (this.kanRaden && this.kanZoeken) this.ask('Leuk! Wil je een raadsel oplossen, of zal ik me verstoppen in de tuin?', [raad, zoek, nee]);
    else if (this.kanRaden) this.ask('Leuk! Verstoppen kan ik me alleen in de tuin, maar ik weet wel een raadsel. Wil je het horen?', [raad, nee]);
    else this.ask('Leuk! Mijn raadsels zijn op voor vandaag, maar verstoppen kan altijd. Zal ik me verstoppen in de tuin?', [zoek, nee]);
  }
  // Bertus is uitgepraat: eerst doortikken, dan pas de volgende vraag
  more(text, daarna = () => this.vraag('', 'Zo, nu jij weer. Wat zullen we doen?')) { this.ask(text, [{ label: 'Verder', fn: daarna }]); }
  nogEen() { // na een raadsel
    if (!this.kanRaden) { this.vraag('Mijn raadsels zijn nu op. Ze moeten eerst weer groeien.', 'Waar heb je nog zin in?'); return; }
    this.ask('Ik heb nog een raadsel. Wil je het proberen?', [{ label: 'Ja, kom maar op', fn: () => this.riddle() }, { label: 'Nee, vertel liever iets', fn: () => this.chat() }, this.dag]);
  }
  reply([text, a]) { this.ask(text, a.map(([label, back]) => ({ label, fn: () => { this.g.sound.giggle(); this.more(back); } }))); }
  chat() { // steeds het volgende gesprek, zodat je alles een keer hoort
    const g = this.g, s = g.state, m = this.s, n = m.n || 0; m.n = (n + 1) % TALKS.length; this.al.klets = true; s.today.kletsen = (s.today.kletsen || 0) + 1;
    if (s.today.kletsen <= 3) { s.happy = Math.min(100, s.happy + 2); g._gain(2); } this.reply(TALKS[n]);
  }
  riddle() {
    const g = this.g, s = g.state, m = this.s, n = s.today.raadsel || 0; if (n >= RIDDLES) { this.nogEen(); return; }
    const i = m.r || 0, [q, a, extra] = RIDDLE[i % RIDDLE.length]; m.r = (i + 1) % RIDDLE.length; s.today.raadsel = n + 1;
    const opts = a.map((label, k) => ({ label, fn: () => {
      if (k) { g.sound.giggle(); this.more(`${pick(WRONG)}\nHet was: ${a[0][0].toLowerCase()}${a[0].slice(1)}.`, () => this.nogEen()); return; }
      s.coins += COINS; g.sound.sfx('coin'); g._gain(4); this.more(`${extra || pick(RIGHT)}\nJe krijgt ${COINS} munten.`, () => this.nogEen());
    } })); for (let k = opts.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [opts[k], opts[j]] = [opts[j], opts[k]]; }
    this.ask(q, opts);
  }
  // ---------- het geheim: elke keer dat Frans stoned is een stukje van de schatkaart ----------
  get canTell() { const h = this.g.state.high; return !!h && !h.map && (this.s.map || 0) < MAP.length && !this.s.open && !this.s.luik; }
  secret() {
    const g = this.g, m = this.s; m.map = (m.map || 0) + 1; g.state.high.map = true; g.sound.sfx('quest'); g._gain(5); g.saver.soon(); const all = m.map >= MAP.length;
    // eerst vertelt Bertus, daarna zie je het nieuwe stuk op zijn plek liggen
    this.more(MAP[m.map - 1], () => g.hud.menus.ask(`Bertus geeft je ${all ? 'het laatste stuk van de' : 'een stuk van een oude'} schatkaart.\n${all ? 'Je kaart is compleet!' : `Je hebt nu ${m.map} van de ${MAP.length} stukken.`}`, [{ label: 'In je rugzak stoppen', fn: () => this.more(all ? 'Klop drie keer op het luik. En zeg dat je van mij komt.' : 'De rest weet ik even niet meer. Vraag het de volgende keer dat je zo wazig kijkt.') }], treasureMap(m.map)));
  }
  showMap() { const n = this.s.map || 0; this.g.hud.menus.ask(MAP.slice(0, n).map((q) => q.split('. ')[0].replace(/\.$/, '')).slice(-3).join('.\n') + '.', [{ label: 'Oprollen' }], treasureMap(n)); }
  cake() {
    const g = this.g, s = g.state; if (s.today.cake || !s.bag.spacecake) return;
    s.bag.spacecake--; if (!s.bag.spacecake) delete s.bag.spacecake; s.today.cake = 1; this.s.cake = s.day; s.happy = Math.min(100, s.happy + 4); g.sound.sfx('eat'); g._hearts(this.spot.at[0] * PPM, this.spot.at[1] * PPM - 18); g._gain(6); g.saver.soon();
    this.more('O. Ooooh. Mijn buik gloeit ervan. Jij bent een goed mens, Frans. Vannacht zorg ik voor je plantjes.');
  }

  // ---------- verstoppertje ----------
  start() { if (this.g.floorIdx !== TUIN) return; this.puff(); this.hide = { n: 0, t: TIME, at: -1, hint: 3 }; this.next(); this.g.sound.giggle(); this.g.hud.msg(`Bertus: Ogen dicht! Vind me ${FINDS} keer. Als je warm bent, hoor je me giechelen.`, 4); }
  next() { // een andere plek, niet vlak naast Frans
    const p = this.g.player, l = HIDE.map((q, i) => i).filter((i) => i !== this.hide.at && Math.hypot(HIDE[i][0] - p.x / PPM, HIDE[i][1] - p.y / PPM) > 4); this.hide.at = pick(l); this.hide.hint = 2.5;
  }
  found() {
    const g = this.g, s = g.state, h = this.hide; h.n++; this.puff(); g.sound.sfx('pop'); g.sound.giggle();
    if (h.n < FINDS) { this.next(); g.hud.msg(`Gevonden! Nog ${FINDS - h.n === 1 ? 'één keer' : `${FINDS - h.n} keer`}.`, 2); return; }
    this.hide = null; const first = !s.today.verstopt; s.today.verstopt = 1; g.sound.sfx('done'); g._confetti(); this.puff();
    if (first) { s.coins += PRIZE; s.happy = Math.min(100, s.happy + 8); g._gain(10); } g.saver.soon();
    g.hud.say(`Bertus: Drie keer! Niemand heeft mij ooit drie keer gevonden. Jij bent ook de eerste die meedoet.${first ? `\nJe krijgt ${PRIZE} munten.` : ''}`);
  }
  stop(text) { this.hide = null; this.puff(); this.g.hud.say(text); }

  update(dt) {
    const g = this.g, on = this.awake, calm = g.regina._calm(); this.wordT = Math.max(0, this.wordT - dt);
    if (this.was && !on && this.owned) { this.wordT = 0; if (this.spot.floor === g.floorIdx) this.puff(); } this.was = on; if (!on) { this.hide = null; if (calm) this.lok(); return; }
    if (!calm) return;
    const { floor, at } = this.spot, d = floor === g.floorIdx ? Math.hypot(at[0] - g.player.x / PPM, at[1] - g.player.y / PPM) : 99, h = this.hide;
    if (h) {
      h.t -= dt; h.hint -= dt; if (g.floorIdx !== TUIN) { this.stop('Bertus is het zoeken zat. Hij staat weer op zijn eigen plek.'); return; }
      if (h.t <= 0) { this.stop('Bertus: Hier ben ik! Ik kreeg kramp in mijn muts. Volgende keer beter, Frans.'); return; }
      if (h.hint <= 0) { h.hint = d < 5 ? 2.2 : 3; h.hihi = d < 3; g.high.say(d < 2.5 ? 'Heet! Heet!' : d < 5 ? 'Warm...' : d < 9 ? 'Lauw.' : 'Koud. Brr.', d < 3 ? 1 : 1.5); if (d < 7) g.sound.giggle(Math.max(0.25, 1 - d / 8)); }
      if (h.hihi && h.hint < 1.1) { h.hihi = false; this.say('Hihi!', 1); }
      return;
    }
    if (g.high.wordT > 0) return; // eerst Frans, dan Bertus
    const h2 = g.state.high, call = !!h2 && !h2.gnome; this.psst -= dt; if (this.psst <= 0) { this.psst = (g.high.on ? 6 : 16) + Math.random() * 3; if (d < 12) { this.say(!call ? pick(['Hihi.', 'Mooi weertje.', 'La la la...', 'Hé, een mier.']) : 'Psst! Frans!', 2.4); if (call) g.sound.giggle(0.5); } }
  }
  // de ochtend erna: de moestuin is nat als hij iets lekkers kreeg, en hij staat ergens waar hij niet hoort
  night(day) { // day = de dag die net voorbij is
    const g = this.g, m = this.s, out = []; this.hide = null; if (!this.owned) return out;
    if (m.cake === day) { let n = 0; for (const t of g.farm.tiles.values()) if (t.crop && g.farm.water(t.tx, t.ty)) n++; if (n) out.push('Je plantjes hebben al water gehad! In de modder staan heel kleine laarsafdrukken.'); }
    if (m.met === day) { m.place = pick(Object.keys(PLACES).filter((k) => k !== m.place)); const q = PLACES[m.place]; out.push(`Ingrid appt: Leuke foto, schat, zo midden in de nacht. ${q.q}\nFrans: ${q.a}`); }
    return out;
  }

  // ---------- tekenen ----------
  actors() {
    if (!this.owned) return []; const g = this.g, { floor, at, base = at[1], up = 0 } = this.spot; if (floor !== g.floorIdx) return [];
    const I = this.img, t = g.t, on = this.awake, high = !!g.state.today.cake, talk = this.wordT > 0 && Math.floor(t * 7) % 2;
    const im = !on ? I.steen : talk ? (high ? I.lodderPraat : I.blij) : high ? I.lodder : t % 3.1 < 0.14 ? I.dicht : !this.hide && t % 5 < 1.6 && Math.floor(t * 5) % 2 ? I.zwaai : I.steen;
    const x = Math.round(at[0] * PPM - 6), y = Math.round(at[1] * PPM) - im.height + up - (on && Math.floor(t * 2.4) % 2 ? 1 : 0);
    return [{ base: base * PPM, z: 1, sh: { img: im, x, y }, drawFn: (c, cx, cy) => c.drawImage(im, x - cx, y - cy) }];
  }
  bubble(ctx) { if (!(this.wordT > 0) || !this.awake || this.spot.floor !== this.g.floorIdx) return; const { at, up = 0 } = this.spot; this.g.high.bubble(ctx, this.word, at[0] * PPM, at[1] * PPM + up - 18, this.wordT); }
}
