// Boer Henk woont ook in het dorp. Hij is tegen alles wat van buiten komt, en dus ook tegen Hans.
// Satire: de grap gaat altijd over Henk zelf. Zijn praatjes kloppen niet, hij spreekt zichzelf tegen,
// en Hans, de buren of de feiten prikken er doorheen. Partij en dokter zijn verzonnen.
// Hij komt een keer per dag de oprit op. Hem laten staan kost niks.
import { makeSprite, PPM, rng } from './pix.js';
import { comes, next } from './bezoek.js';
import { portrait } from './portraits.js';
import { DROOM } from './kroeghenk.js';

const SPOT = [11.75, 43.9], FROM = 46.6, SPEED = 1.5; // waar hij staat, waar hij vandaan komt (m) en hoe snel hij loopt (m per seconde)
const STAY = 240, LAST = 20 * 60;                    // hij blijft vier uur op de klok staan, maar nooit na acht uur
const pick = (l) => l[Math.floor(Math.random() * l.length)];

// wat Henk zegt, per antwoord van Hans wat hij terugzegt, en soms een reactie van iemand anders
const HELLO = ['Zo. Dus jij bent de import. Ik ben Henk. Mijn familie woont hier al vier generaties. Jij net vier minuten.', [
  ['Aangenaam, ik ben Hans', 'Hans? Zo heet mijn haan ook. Grote bek, en nog nooit een ei gelegd.'],
  ['En voor die vier generaties?', 'Toen kwam mijn overgrootvader uit Duitsland. Maar dat was anders. Hij was op de fiets.']],
'Sabine appt: Heb je boer Henk al ontmoet? Trek het je niet aan, schat. Hij vindt zijn eigen broer al een buitenlander.'];
const TALKS = [
  ['Eigen dorp eerst, zeg ik altijd. Van buiten komt niks goeds. Ik eet gewoon Hollandse aardappels.', [
    ['Aardappels komen uit Peru', 'De mijne niet. Die komen uit de schuur.'],
    ['En je koffie dan?', 'Die komt uit de supermarkt in Winsum. Dat is wel ver genoeg.']]],
  ['Die Anita breit sokken voor iedereen. Ook voor mensen van buiten! Zo lok je ze hierheen.', [
    ['Met sokken?', 'Let op mijn woorden, Hans. Straks heeft half Groningen warme voeten.'],
    ['Mooie sokken heb je aan', 'Die eh... die lagen bij mij op de stoep. Van Anita, ja. Ze kriebelen niet eens. Verdacht.']],
  'Buurvrouw Anita: Henk moppert al veertig jaar, lieverd. Elke winter brei ik sokken voor hem, en hij draagt ze allemaal.'],
  ['De nieuwe huisarts heet dokter Yilmaz. Die is niet van hier, dat hoor je zo. Ik ga er niet heen.', [
    ['Waar komt ze dan vandaan?', 'Uit Assen! Dat is Drenthe, Hans. Een totaal andere cultuur.'],
    ['Wat zit er om je duim?', 'Verband. Van dokter Yilmaz. Er zat een hooivork in. Ze was de enige die niet flauwviel, dat moet ik haar nageven.']]],
  ['Bakker Joost verkoopt nu baklava. Baklava! In Ezinge! Zo begint het, Hans.', [
    ['Er zit honing op je kin', 'Dat is onderzoek. Je moet weten waar je tegen bent. Ik heb er voor de zekerheid zes onderzocht.'],
    ['Wat begint er dan?', 'Eerst baklava, dan gezelligheid. En voor je het weet praat iedereen met elkaar.']]],
  ['Manny ligt de hele dag op de bank. Een profiteur is het! En dat van mijn belastinggeld.', [
    ['Jij krijgt toch subsidie?', 'Dat is geen subsidie. Dat is een cadeautje van het Rijk, omdat ik zo zelfstandig ben.'],
    ['Manny doet niemand kwaad', 'Dat bedoel ik! Gisteren zwaaide hij naar me. Zomaar. Wat wil zo\'n man?']],
  'Buurman Manny: Henk? Die schreeuwt alleen een beetje, man. Ik zwaai dan gewoon terug.'],
  ['Er moet een hek om Ezinge, met een slagboom. Eerst je stamboom laten zien, dan pas mag je erin.', [
    ['Waar ben jij geboren, Henk?', 'In het ziekenhuis in Groningen. Hm. Dan kom ik er zelf ook niet in. Laat dat hek maar even zitten.'],
    ['Wie gaat dat betalen?', 'Het dorp! Ik ben al langs de deuren geweest. Ik heb nu twee euro, een knoop en een folder over samenleven.']]],
  ['Die Patricia, met haar badjas en haar discobal. Schandalig! Vroeger hadden vrouwen hier een schort en geen mening.', [
    ['Hoe weet jij van die discobal?', 'Ik stond toevallig in haar heg. Drie uur. Iemand moet het in de gaten houden.'],
    ['Vroeger is voorbij, Henk', 'Dat zei mijn vrouw ook. Ze woont nu in Spanje. Met een mening.']],
  'Patricia: Stond Henk weer in mijn heg? Ik heb de tuinsproeier maar aangezet. Hij is nog een uur blijven staan.'],
  ['Ik heb een eigen partij opgericht: Eigen Erf Eerst. Wij gaan hier eens flink opruimen.', [
    ['Hoeveel leden heb je?', 'Eén. Het waren er twee, maar mijn broer is eruit gezet. Hij had een pizza besteld.'],
    ['Wat wil je dan precies?', 'Alles moet weer zoals vroeger. Behalve mijn trekker, mijn nieuwe heup en de verwarming.']]],
  ['Juf Marloes zingt met de kinderen een Engels liedje. In dit land praat je gewoon Nederlands!', [
    ['Praat jij nooit Engels?', 'Nooit! Sorry, ik moet door. Ik heb een meeting over mijn trailer.'],
    ['En jij thuis dan?', 'Thuis praat ik Gronings. Dat verstaat ook niemand, maar dat is cultuur.']]],
  ['Buurjongen Sem heeft een vriendje dat Samir heet. Ze zaten samen in mijn boom. Ik vertrouw dat niet.', [
    ['Wat deden ze daar?', 'Ze haalden mijn kat eruit. En ze wilden er niet eens iets voor hebben. Zo brutaal zijn ze tegenwoordig.'],
    ['Het zijn kinderen, Henk', 'Ja, en ze vroegen of ik mee wilde voetballen. Ik heb twee uur op doel gestaan. Onder protest.']]],
  ['Ik hou jou in de gaten, Hans. Mensen van buiten pakken alles af. Eerst onze huizen, dan onze peren.', [
    ['Dit huis stond te koop', 'Ja, acht maanden lang! Niemand wilde het hebben. En toen kwam jij het zomaar afpakken.'],
    ['Wil je een peer?', 'Zie je wel, omkoping! Geef er maar twee. Eén is voor het bewijs.']]],
  ['Wij waren hier het eerst. Dit is onze grond, al sinds het begin der tijden. Dat staat vast.', [
    ['De eersten kwamen ook van elders', 'Ja, dat zei de juf ook al. Dan zijn we dus allemaal import. Daar heb ik slecht van geslapen.'],
    ['Waar staat dat dan?', 'Op internet. Op mijn eigen pagina. Ik heb het er zelf op gezet.']]],
  ['Chinees eten, midden in Ezinge! Dat hoort hier niet. Ik eet gewoon Hollandse pot, elke dag van de week.', [
    ['Wat zit er in dat tasje?', 'Babi pangang. Dat is Hollands, Hans! Dat eet ik al veertig jaar, elke vrijdag.'],
    ['Heb je het weleens geprobeerd?', 'Alleen de nummers 1 tot en met 80. Je moet weten waar je tegen bent. Nummer 39 heb ik wat vaker onderzocht.']],
  'Meneer Wong: Henk zit elke vrijdag achter de grote plant, dan ziet niemand hem. We zwaaien allemaal even.'],
  ['Mijn trekker lag vannacht in de sloot. Iedereen kwam helpen. Manny, Anita, dokter Yilmaz, zelfs Patricia in haar badjas. Ik snap er niks van.', [
    ['Dat heet buren, Henk', 'Buren. Hm. Dat staat niet in mijn folder. Ik zal er vanavond iets in doorstrepen. Met potlood.'],
    ['Heb je ze bedankt?', 'Ik heb geknikt. Twee keer. In Groningen is dat bijna een omhelzing.']],
  'Boer Henk: Jij mag voorlopig blijven, Hans. Op proef. Over veertig jaar kijken we verder.'],
];
// na zijn avond in de kabouterkroeg is hij boven nog steeds een brompot, maar een zachte
const NA = [
  ['Mijn partij heet nu Eigen Erf Voor Iedereen. Niet verder vertellen. De folders zijn al gedrukt.', [
    ['Dan weet toch iedereen het?', 'Ja. Dat was de drukker ook al opgevallen.'],
    ['Mag ik ook lid worden?', 'Dat ben je al. Ik heb je zelf ingeschreven. Met potlood, voor als het tegenvalt.']]],
  ['Er zat vannacht weer een linkersok te weinig in mijn la. Ik heb er maar een rechter bij gelegd. Voor het gemak.', [
    ['Voor wie?', 'Voor niemand. En als je het verder vertelt, dan ken ik jou niet.'],
    ['Wat aardig, Henk', 'Ssst. Ik heb een naam op te houden.']]],
  ['Ik zit in de put, Hans. Ik wilde gisteren mopperen, en er kwam alleen een deuntje uit.', [
    ['Welk deuntje?', 'Dat zeg ik niet. Het is Zweeds. Meer kan ik er niet over kwijt.'],
    ['Lekker toch?', 'Dat is het ergste. Het was heerlijk.']]],
  ['Ik heb mijn vrouw een kaart gestuurd. Met een peer erop. Ik heb geschreven dat ik nu weleens lach.', [
    ['Schreef ze terug?', 'Ja. Ze vroeg of het goed met me ging. Ik geloof het eigenlijk wel.'],
    ['Goed gedaan, Henk', 'Hm. Het was een postzegel van niks. Maar ik ben er wel blij om.']]],
];
const SHOUT_NA = ['Eigen erf voor iedereen!', 'Hé! Beste... eh, import!', 'Kijk uit voor het luik! Eh... niks.', 'Ik zie alles, Hans. Gezellig.'];
const SHOUT = ['Hé! Import!', 'Vroeger was alles beter!', 'Ik zie alles, Hans!', 'Hm. Vreemd volk.', 'Eigen erf eerst!'];
const BYE = ['Ik hou je in de gaten.', 'Ik moet door. Mijn folders vouwen zichzelf niet.', 'Hm. Je praat veel, voor import.'];

// hij komt telkens op een ander moment, tussen elf en vier
export const henkHour = (day) => { const r = rng(day * 5231 + 17); for (let i = 0; i < 5; i++) r(); return 11 + r() * 5; };

// ---------- tekenen ----------
const SK = '#f0b490', SKD = '#cc8464', HAT = '#e0c078', HATL = '#f8e4a8', HATD = '#a88040', BAND = '#282c48', SHIRT = '#7c2444', SHIRTD = '#541430', DEN = '#5c88c0', DENL = '#88b0e0', DEND = '#3c5c94', SHOE = '#e8e4d4', SHOED = '#a8a08c';
// 20 x 31, van voren of (als hij wegloopt) van achteren; step = 0 staan, 1 en 2 zijn de pasjes
// in de kroeg: mug = een pul bier in plaats van zijn schop (up = omhoog), red = rode neus, hat = een puntmuts op
export const farmer = ({ back = false, step = 0, talk = false, blink = false, mug = false, up = false, red = false, hat = false } = {}) => makeSprite(20, hat ? 38 : 31, (p, w, h, ctx) => {
  if (hat) ctx.translate(0, 7); // ruimte voor de punt
  const R = (x, y, w, h, c) => p.rect(x, y, w, h, c), l = step === 1 ? 2 : 0, r = step === 2 ? 2 : 0;
  R(3, 21, 5, 7 - l, DEN); R(8, 21, 5, 7 - r, DEND); R(3, 26 - l, 5, 1, DENL); R(8, 26 - r, 5, 1, DENL); R(3, 28 - l, 5, 2, SHOE); R(8, 28 - r, 5, 2, SHOED); // benen met omgeslagen pijpen
  R(1, 13, 2, 4, SHIRT); R(1, 17, 2, 4, SK); R(13, 13, 3, 3, SHIRTD); R(14, 16, 3, 2, SKD); // armen
  R(2, 12, 12, 9, SHIRT); R(12, 13, 2, 8, SHIRTD); R(3, 16, 10, 6, DEN); R(11, 16, 2, 6, DEND);
  if (back) { R(4, 12, 2, 4, DENL); R(10, 12, 2, 4, DEN); R(6, 14, 4, 2, DEN); } else { R(4, 12, 1, 5, DENL); R(11, 12, 1, 5, DENL); R(5, 17, 6, 3, DENL); R(5, 18, 6, 2, DEN); R(4, 16, 1, 1, '#f0e0a0'); R(11, 16, 1, 1, '#f0e0a0'); R(6, 12, 4, 1, SKD); }
  R(3, 5, 10, 7, SK); R(11, 5, 2, 7, SKD); R(2, 7, 1, 2, SK); R(13, 7, 1, 2, SKD);
  if (back) R(3, 9, 10, 1, SKD);
  else {
    if (blink) { R(5, 7, 2, 1, SKD); R(9, 7, 2, 1, SKD); } else { R(5, 7, 2, 2, '#2a2030'); R(9, 7, 2, 2, '#2a2030'); R(5, 7, 1, 1, '#ffffff'); R(9, 7, 1, 1, '#ffffff'); } R(4, 6, 3, 1, '#a8684c'); R(9, 6, 3, 1, '#a8684c'); // strenge blik
    R(7, 8, 2, 1, SKD); if (talk) R(6, 9, 4, 2, '#702830'); else R(6, 10, 4, 1, '#8c4438'); R(5, 11, 6, 1, SKD); // gladgeschoren, met een onderkin
  }
  if (red) { R(7, 8, 2, 2, '#e85848'); R(4, 9, 2, 1, '#f08070'); R(11, 9, 2, 1, '#e07060'); }
  if (hat) { p.poly([[8, -7], [13, 5], [2, 5]], '#d83028'); p.line(7, -4, 4, 4, '#ff7860'); R(2, 5, 12, 1, '#8c1c1c'); }
  else { R(4, 0, 8, 4, HAT); R(4, 0, 6, 1, HATL); R(4, 2, 8, 2, BAND); R(0, 4, 16, 1, HATL); R(0, 5, 16, 1, HATD); } // strohoed
  if (mug) { const y = up ? 5 : 13; if (up) R(14, 9, 3, 7, SHIRTD); R(15, y + 1, 4, 6, '#f0a828'); R(15, y, 4, 2, '#fffdf4'); R(16, y + 3, 1, 3, '#ffd870'); R(14, y + 3, 2, 3, SK); return; }
  R(16, 9, 2, 21, '#a87440'); R(16, 9, 1, 21, '#d0a060'); R(14, 3, 6, 6, '#98a0b0'); R(15, 1, 4, 2, '#98a0b0'); R(15, 3, 2, 5, '#d0d8e4'); R(18, 3, 2, 6, '#687088'); R(15, 16, 4, 2, SK); // schop
});

export class Henk {
  constructor(game) {
    this.g = game; this.y = FROM; this.mode = 'weg'; this.word = ''; this.wordT = 0; this.shout = 2;
    this.img = { sta: farmer(), praat: farmer({ talk: true }), knip: farmer({ blink: true }), heen: [farmer({ back: true, step: 1 }), farmer({ back: true, step: 2 })], terug: [farmer({ step: 1 }), farmer({ step: 2 })] };
  }
  get s() { return (this.g.state.henk ||= {}); }
  get here() { return this.mode === 'staat'; }
  // hoort hij er nu te zijn? Hij gaat weg als Hans met hem gepraat heeft
  get due() { const s = this.g.state, at = henkHour(s.day) * 60; return comes(s, 'henk') && !s.today.henk && s.time >= at && s.time < Math.min(at + STAY, LAST); }
  say(t, sec = 2.4) { this.word = t; this.wordT = sec; }
  actions(add) { if (this.here && !this.g.state.today.henk) add(0, SPOT, 1.5, 'Praten met boer Henk', () => this.talk(), 'hand', true); }

  update(dt) {
    const g = this.g, garden = g.floorIdx === 0; this.wordT = Math.max(0, this.wordT - dt);
    const busy = g.hud._dlgOpen || g.hud.mini.game; if (busy) return; // tijdens het gesprek blijft hij staan
    if (this.due) {
      if (this.mode === 'weg') { this.y = garden ? FROM : SPOT[1]; this.mode = 'komt'; if (garden && g.regina._calm()) g.hud.msg('Boer Henk komt de oprit op.', 2); }
      if (this.mode !== 'staat') { this.y = Math.max(SPOT[1], this.y - SPEED * dt); this.mode = this.y > SPOT[1] ? 'komt' : 'staat'; }
    } else if (this.mode !== 'weg') { this.y += SPEED * dt; this.mode = this.y >= FROM || !garden ? 'weg' : 'gaat'; }
    if (!this.here || !garden || !g.regina._calm()) return;
    this.shout -= dt; if (this.shout <= 0) { this.shout = 8 + Math.random() * 4; this.say(this.s.met ? pick(this.s.kroeg && this.s.kroeg.klaar ? SHOUT_NA : SHOUT) : SHOUT[0]); }
  }
  night() { this.mode = 'weg'; this.y = FROM; this.wordT = 0; }

  // elke dag het volgende gesprek, zodat je alles een keer hoort
  talk() {
    const g = this.g, m = this.s, n = m.n || 0, droom = m.met && m.kroeg && m.kroeg.droom && g.state.day >= m.kroeg.droom, zacht = m.met && m.kroeg && m.kroeg.klaar, list = zacht && ((m.na || 0) < NA.length || g.state.day % 2) ? NA : TALKS, [text, answers, after] = droom ? DROOM : !m.met ? HELLO : list === NA ? NA[(m.na || 0) % NA.length] : TALKS[n % TALKS.length]; this.wordT = 0;
    this.ask(text, answers.map(([label, back]) => ({ label, fn: () => this.ask(back, [{ label: 'Dag, Henk', fn: () => {
      const s = g.state; if (droom) m.kroeg.droom = 0; else if (list === NA) m.na = (m.na || 0) + 1; else if (m.met) next(m, n, TALKS.length, [TALKS.length - 1]); m.met = true; s.today.henk = 1; s.happy = Math.min(100, s.happy + 3); g._gain(4); g.saver.soon();
      this.say(pick(BYE), 3); if (after) g.hud.say(after);
    } }]) })));
  }
  ask(text, opts) { this.g.hud.menus.ask(text, opts, portrait('Henk')); }

  actors() {
    if (this.mode === 'weg' || this.g.floorIdx !== 0) return [];
    const t = this.g.t, I = this.img, f = Math.floor(t * 5) % 2, im = this.mode === 'komt' ? I.heen[f] : this.mode === 'gaat' ? I.terug[f] : this.wordT > 0 && Math.floor(t * 7) % 2 ? I.praat : t % 3.7 < 0.15 ? I.knip : I.sta;
    const x = Math.round(SPOT[0] * PPM) - 9, y = Math.round(this.y * PPM) - im.height;
    return [{ base: this.y * PPM, z: 1, sh: { img: im, x, y }, drawFn: (c, cx, cy) => c.drawImage(im, x - cx, y - cy) }];
  }
  bubble(ctx) { if (this.wordT > 0 && this.mode !== 'weg' && this.g.floorIdx === 0 && this.g.phase === 'play') this.g.high.bubble(ctx, this.word, SPOT[0] * PPM, this.y * PPM - 34, this.wordT); }
}
