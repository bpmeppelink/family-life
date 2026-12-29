// Kwame Mensah restaureert oude gebouwen en woont sinds kort in Ezinge. Hij knapt de kerktoren op en kocht de oude smederij.
// Toon: Kwame is gevat, stijlvol en goed in zijn vak, en hij redt zichzelf prima. De grap gaat altijd over de anderen: Henk die moppert,
// de pastoor die te vaderlijk doet en Robin die namens hem praat zonder iets te vragen. Geen grappen over accent of afkomst, ook niet van Henk.
// Hij komt om de dag de oprit op, vlak na boer Henk. Staan ze er allebei, dan krijgen ze het aan de stok en kiest Hans een kant.
import { PPM } from './pix.js';
import { portrait, PASTOOR, ACTIVIST } from './portraits.js';
import { henkHour } from './henk.js';
import { comes, next } from './bezoek.js';
import { feast } from './kalender.js';
import { SHORT as POL } from './politicusart.js';
import { FULL, SHORT, kwameMan } from './kwameart.js';

const SPOT = [9.75, 44.9], FROM = 46.7, SPEED = 1.7; // waar hij staat, waar hij vandaan komt (m) en hoe snel hij loopt (m per seconde)
const FIRST_DAY = 3, AFTER = 15, STAY = 240, LAST = 20 * 60; // een kwartier na Henk; hij blijft vier uur op de klok, maar nooit na acht uur
const LOGS = 3;
const pick = (l) => l[Math.floor(Math.random() * l.length)];

// wat hij zegt, per antwoord van Hans wat hij terugzegt (en soms wat je krijgt), en soms een reactie van iemand anders
const HELLO = [`Jij bent vast Hans, van het huis met de moestuin. ${FULL}. Ik restaureer oude gebouwen, en jullie kerktoren kan wel wat hulp gebruiken.`, [
  ['Welkom in Ezinge!', 'Dank je! Jij bent de derde die dat zegt. Eerst kwam Anita, met sokken. Toen de pastoor, met nog meer sokken. Ook van Anita.'],
  ['Waar kom je vandaan?', 'Uit Utrecht. Henk vroeg meteen waar ik écht vandaan kwam. Toen zei ik: van de bushalte.']],
'Sabine appt: Is dat die man met dat mooie groene jasje? Vraag eens waar hij zijn kleren koopt. En neem jouw houthakkershemd mee.'];
const TALKS = [
  ['Kwame betekent dat ik op een zaterdag geboren ben. In Ghana krijg je vaak de naam van je dag erbij.', [
    ['En op een maandag?', 'Dan heette ik Kojo. Met die naam had ik vast eerder mijn belasting ingevuld.'],
    ['Dat is makkelijk te onthouden', 'Dat vindt mijn moeder ook. Ze belt elke zaterdag om zeven uur. Uitslapen is voor mensen met een andere naam.']]],
  [`${PASTOOR} noemt me "mijn zoon". Hij smeert elke ochtend boterhammen voor me. Ik ben eenenveertig, Hans.`, [
    ['Heb je dat gezegd?', 'Ja. Toen sneed hij de korstjes eraf.'],
    ['Hij bedoelt het goed', 'Dat weet ik. Daarom eet ik ze ook op. Alleen die met spruitjes gaan naar de meeuwen.']],
  `${PASTOOR}: Kwame staat elke dag op die hoge ladder, Hans! Ik hou hem beneden vast. De ladder ook.`],
  ['Dit hele dorp ligt op een heuvel die mensen zelf hebben gemaakt. Ze wonen hier al zo\'n vijfentwintighonderd jaar.', [
    ['Weet Henk dat?', 'Ik heb het hem verteld. Hij zei dat zijn familie er toen ook al tegen was.'],
    ['Zelf een heuvel gemaakt?', 'Met kluiten, mest en heel veel geduld. Een beetje zoals een raadsvergadering.']]],
  ['Robin heeft een spandoek voor me gemaakt: KWAME MOET BLIJVEN. Heel lief. Alleen was ik helemaal niet van plan om weg te gaan.', [
    ['Heb je dat gezegd?', 'Ik kwam er niet tussen. Robin was net namens mij aan het woord.'],
    ['Waar hangt het nu?', 'Over mijn steiger. Het houdt de regen goed tegen. Zo heb ik er toch nog echt iets aan.']]],
  [`Voor het dak van de kerk heb ik een vergunning nodig. Die lag bij raadslid ${POL}. Hij gebruikte hem als kussen.`, [
    ['En nu?', 'Ik heb hem wakker gemaakt. Hij vond het een prachtig plan. Voor over vijftien jaar.'],
    ['Dus het dak lekt nog?', 'Precies boven het orgel. De organist speelt nu met één hand. In de andere houdt hij een paraplu.']]],
  ['Mensen zeggen soms tegen me: wat spreek jij goed Nederlands!', [
    ['Wat zeg je dan?', 'Dank u wel, u ook. Meestal is het daarna even stil.'],
    ['Dat is toch raar?', 'Een beetje. Henk praat thuis alleen Gronings, en tegen hem zegt nooit iemand het.']]],
  ['Ik heb een koffiepot op de steiger gezet. Sindsdien heeft opeens het hele dorp belangstelling voor de toren.', [
    ['Henk ook?', 'Elke ochtend om tien uur. Om me in de gaten te houden, zegt hij. Hij neemt zijn eigen beker mee.'],
    ['Mag ik ook eens komen?', 'Graag! Wel een helm op. Niet voor de stenen, maar voor de koekjes van de pastoor. Die zijn hard.']]],
  ['Er zijn wat steigerplanken over. Ik heb ze in blokken gezaagd. Kun jij ze gebruiken voor je kachel?', [
    ['Graag!', 'Alsjeblieft. Droog, netjes op maat en geschuurd. Ja, brandhout. Ik kan het niet laten.', 'wood'],
    ['Ik heb genoeg', `Dan maak ik er een bankje van. Eentje dat wél met de voorkant naar het uitzicht staat. Niet tegen ${POL} zeggen.`]]],
  ['Patricia vindt mijn jas zo mooi. Ze vroeg meteen of hij ook uit kan.', [
    ['Wat zei je toen?', 'Dat er een vest onder zit, en een overhemd. Ze zei dat ze de hele middag had.'],
    ['Pas maar op!', 'Ik werk hoog in een toren, zonder hoogtevrees. En toch hield ik me vast aan de deurpost.']],
  'Patricia: Die Kwame repareert alleen oude dingen, Hans. Ik heb nog nooit zo graag oud willen zijn.'],
  ['Ik heb de oude smederij gekocht. Dat wordt mijn werkplaats. En op zaterdag mag iedereen er iets komen repareren.', [
    ['Wat een goed plan!', 'Dank je. Er is al een wachtlijst: negen stoelen, twee klokken en de dorpspomp.'],
    ['Kun jij alles maken?', 'Stoelen, klokken en daken wel. Manny vroeg of ik ook iets aan de maandag kan doen. Daar denk ik nog over na.']]],
  ['Meneer Wong en ik ruilen recepten. Hij krijgt mijn pindasoep, ik krijg de saus van nummer 39.', [
    ['Het echte recept?', 'Bijna. Er ontbreekt één ding, zegt hij. Dat vertelt hij me als ik tachtig word.'],
    ['Wie kookt er beter?', 'Hij. Maar mijn pannen hangen op volgorde.']]],
  ['Weet je wat zo grappig is aan dit dorp? Iedereen wil me helpen, maar niemand vraagt waarmee.', [
    ['Waarmee kan ik je helpen?', 'Kijk, jij bent de eerste! Hou dit meetlint eens vast. Nee, het andere eind.'],
    ['Word je daar niet moe van?', 'Soms. Dan klim ik de toren in. Daar is het uitzicht mooi en het bereik slecht.']],
  'Kwame: Kom zaterdag bij mij eten, Hans. Gewoon gezellig. Jij neemt de tomaten mee.'],
];

// Kwame en Henk krijgen het aan de stok: [wie, wat]. met = wie Hans daarvoor al moet kennen. Per antwoord hoe het afloopt
const H = 'Henk', K = SHORT, R = ACTIVIST, P = PASTOOR;
const FIGHTS = [
  { lines: [[H, 'Hé, jij daar! Van onze toren afblijven! Die staat er al zevenhonderd jaar, zonder hulp van buiten.'], [K, 'Hij begint wel te zakken, Henk. Nog twee winters en hij ligt tussen jouw aardappelen.']], opts: [
    ['Kwame heeft gelijk', [[H, 'Tussen mijn aardappelen?! Eh... hoe snel kun je beginnen?'], [K, 'Ik ben al drie weken bezig. Je stond onder aan de ladder te mopperen.']]],
    ['Duw hem dan terug, Henk', [[H, 'Dat doe ik al! Elke avond een kwartiertje.'], [K, 'Dus jij bent dat! Ik vroeg me al af waarom er een hoed in de muur staat afgedrukt.']]]] },
  { lines: [[H, 'Waar kom jij nou eigenlijk vandaan? En niet weer "van de bushalte" zeggen.'], [K, 'Geboren in Accra, daarna twintig jaar Utrecht. En jij?'], [H, 'Van hier! Al vier generaties.']], opts: [
    ['En daarvoor, Henk?', [[H, 'Duitsland. Maar dat was op de fiets! Dat telt niet.'], [K, 'Ik kwam met bus 35 en ik heb netjes ingecheckt. Wie is hier nou netter binnengekomen?']]],
    ['Vier, dat is knap', [[H, 'Zie je wel! Hans snapt het.'], [K, 'Heel knap. De toren zit al op achtentwintig. Maar die hoor je er nooit over.']]]] },
  { met: 'pastoor', lines: [[H, 'Die pastoor loopt de hele dag achter jou aan. Jij krijgt zeker ook het grootste stuk koek!'], [P, 'Daar ben je, Kwame! Heb je je das wel om, mijn zoon? Het waait.'], [K, 'Ik heb er al twee om, vader.']], opts: [
    ['Ben je jaloers, Henk?', [[H, 'Ik? Op een das? Doe niet zo gek. Is er... is er nog een over?'], [P, 'Kom maar hier, Henk. Er is genoeg das voor iedereen.']]],
    ['Hij is toch geen kind, vader?', [[P, 'Je hebt gelijk, Hans. Kwame kan het zelf. Ik laat hem los.'], [K, 'U houdt mijn mouw nog vast, vader.'], [P, 'Morgen. Morgen laat ik los.']]]] },
  { lines: [[H, 'Mijn trekker start niet meer. Dat is begonnen toen jij hier kwam wonen. Toeval? Ik dacht het niet.'], [K, 'Zit er wel diesel in?'], [H, 'Daar gaat het nu niet om!']], opts: [
    ['Kijk er eens naar, Kwame', [[K, 'Er zat een zwaluwnest in de uitlaat. Ik heb het netjes onder je dakgoot gehangen.'], [H, 'Vogels van buiten, zeker?'], [K, 'Ze zijn elke winter in Afrika, Henk, en elke lente weer bij jou. Al veel langer dan vier generaties.'], [H, 'Hm. Nou ja. Die mogen blijven. Die zijn van mij.']]],
    ['Zit er nou diesel in of niet?', [[H, 'Nee! Maar dat is een detail.'], [K, 'Ik haal wel een jerrycan. Mopper jij intussen rustig door, dan schiet het op.']]]] },
  { met: 'activist', lines: [[H, 'Ezinge zit vol! Er kan niemand meer bij.'], [R, 'Schande! Kwame is hier heel verdrietig over! Dat zeg ik namens Kwame!'], [K, 'Ik stond eigenlijk aan mijn lunch te denken.']], opts: [
    ['Laat Kwame zelf eens praten', [[R, 'Precies! Laat Kwame praten! Wat Kwame namelijk wil zeggen...'], [K, 'Robin.'], [R, 'Sorry. Ik luister. Ik luister nu heel hard.'], [K, 'Dank je. Wie wil er een broodje?'], [H, 'Met kaas?']]],
    ['Er staan drie huizen leeg', [[H, 'Ja, en die zitten vol met... leegte!'], [K, 'Dan heb ik er alvast een voor je leeggemaakt, Henk. Ik woon er nu in.'], [R, 'Daar maak ik een spandoek van!']]]] },
  { kip: true, lines: [[H, 'Ik heb een lijst met handtekeningen tegen jouw werkplaats. Het hele dorp staat achter me!'], [K, 'Mag ik eens kijken? Henk, H. Boer, Hendrik en... Henny.'], [H, 'Henny woont hier ook!']], opts: [
    ['Henny is mijn kip!', [[H, 'Ze heeft zelf gekrabbeld! Dat is haar goed recht.'], [K, 'Dan vraag ik Kakel om voor mij te krabbelen. En volgens mij is Kakel sneller.']]],
    ['Geef mij die pen eens', [[H, 'Zie je, Hans tekent ook! Wat staat daar? "Werkplaats? Ja, graag!" Dat is de verkeerde kolom! Er ís helemaal geen kolom voor!'], [K, 'Nu wel. Ik had een liniaal bij me.']]]] },
  { lines: [[H, 'Niet lachen. Mijn schuurdeur is eruit gewaaid. En nu zoek ik iemand die, eh... verstand heeft van deuren.'], [K, 'Zeg het maar, Henk. Het is maar één woordje.'], [H, 'Al... alsj... Het zit vast.']], opts: [
    ['Alsjeblieft, Kwame', [[K, 'Dank je, Hans. Hij hangt er al weer in, Henk. Ik kwam er vanmorgen langs.'], [H, 'Hij piept niet eens meer! Dertig jaar lang piepte hij. Dat was gezelschap.'], [K, 'Kom dan zaterdag naar de smederij. Daar piept genoeg.']]],
    ['Kom op Henk, je kunt het!', [[H, 'Alsjeblieft! Zo. En nu praat ik een week niet meer.'], [K, 'Twee cadeaus op één dag! Morgen hangt je deur er weer in.']]]],
  after: 'Boer Henk: Hij mag aan mijn deur komen. Maar van die toren blijf ik iets vinden, Hans!' },
];

// kort gekibbel in wolkjes, als Hans in de tuin is: Henk begint, Kwame maakt het af
const SPAT = [['Die steiger staat scheef!', 'Dat is je hoed, Henk.'], ['Ik hou jou in de gaten!', 'Gezellig. Wil je koffie?'], ['Vroeger hadden we geen steiger!', 'Nee, toen vielen ze gewoon.'], ['Raar jasje heb jij aan!', 'Dat heet passen, Henk.'], ['Van buiten komt niks goeds!', 'Je hoed komt uit Italië.'], ['Dat kan ik ook, zo\'n toren!', 'Mooi. Morgen om zeven uur?']];
const SHOUT = ['Mooi huis heb jij, Hans.', 'Even koffiepauze.', 'Die gevel is recht. Heerlijk.', 'Wie heeft mijn potlood gezien?', 'Vanaf de toren zie ik je kippen.'];
const BYE = ['Zo. De toren roept.', 'Tot gauw, Hans!', 'Ik ga weer naar boven.', 'Zwaai maar, ik zie alles daar.'];
const END = { [H]: 'Hm. Ik ga nergens heen.', [K]: 'Altijd een feest met jou, Henk.' };

export class Kwame {
  constructor(game) {
    this.g = game; this.y = FROM; this.mode = 'weg'; this.word = ''; this.wordT = 0; this.shout = 1.5; this.reply = null;
    this.img = { sta: kwameMan(), praat: kwameMan({ talk: true }), knip: kwameMan({ blink: true }), heen: [kwameMan({ back: true, step: 1 }), kwameMan({ back: true, step: 2 })], terug: [kwameMan({ step: 1 }), kwameMan({ step: 2 })] };
  }
  // met = kennisgemaakt, n = volgende gesprek, ruzie = welke ruzies met Henk er al geweest zijn
  get s() { return (this.g.state.kwame ||= {}); }
  get here() { return this.mode === 'staat'; }
  get due() { const s = this.g.state, at = henkHour(s.day) * 60 + AFTER; return s.day >= FIRST_DAY && !!comes(s, 'kwame') && (feast() || {}).id !== 'koningsdag' && !s.today.kwame && s.time >= at && s.time < Math.min(at + STAY, LAST); }
  get fighting() { return !!this.s.met && this.g.henk.here && !!this.g.state.henk.met; } // eerst moet Hans ze allebei kennen
  say(t, sec = 2.6) { this.word = t; this.wordT = sec; }
  actions(add) { if (this.here && !this.g.state.today.kwame) add(0, SPOT, 1.4, this.fighting ? 'Naar Kwame en Henk luisteren' : 'Praten met Kwame', () => this.talk(), 'hand', true); }

  update(dt) {
    const g = this.g, garden = g.floorIdx === 0; this.wordT = Math.max(0, this.wordT - dt);
    if (g.hud._dlgOpen || g.hud.mini.game) return; // tijdens het gesprek blijft hij staan
    if (this.due) {
      if (this.mode === 'weg') { this.y = garden ? FROM : SPOT[1]; this.mode = 'komt'; if (garden && g.regina._calm()) g.hud.msg(this.s.met ? 'Kwame komt de oprit op.' : 'Er komt een man in een groene ruitjesjas de oprit op.', 2.5); }
      if (this.mode !== 'staat') { this.y = Math.max(SPOT[1], this.y - SPEED * dt); this.mode = this.y > SPOT[1] ? 'komt' : 'staat'; }
    } else if (this.mode !== 'weg') { this.y += SPEED * dt; this.mode = this.y >= FROM || !garden ? 'weg' : 'gaat'; }
    if (!this.here || !garden || !g.regina._calm()) return;
    if (this.reply) { this.reply.t -= dt; if (this.reply.t <= 0) { g.henk.wordT = 0; this.say(this.reply.text, 2.8); this.reply = null; } return; }
    this.shout -= dt; if (this.shout > 0 || g.henk.wordT > 0) return; this.shout = 8 + Math.random() * 4;
    if (this.fighting) { const [a, b] = pick(SPAT); g.henk.say(a, 2.6); this.reply = { t: 2.4, text: b }; } else this.say(this.s.met ? pick(SHOUT) : 'Goedemiddag!');
  }
  night() { this.mode = 'weg'; this.y = FROM; this.wordT = 0; this.reply = null; }

  // ---------- praten ----------
  ask(text, opts, who = SHORT) { this.g.hud.menus.ask(text, opts, portrait(who)); }
  done(after) {
    const g = this.g, s = g.state; this.s.met = true; s.today.kwame = 1; s.happy = Math.min(100, s.happy + 3); g._gain(4); g.saver.soon(); if (after) g.hud.say(after);
  }
  talk() {
    this.wordT = 0; this.reply = null; this.g.henk.wordT = 0; if (this.fighting) { this.fight(); return; }
    const g = this.g, m = this.s, n = m.n || 0, [text, answers, after] = m.met ? TALKS[n % TALKS.length] : HELLO;
    this.ask(text, answers.map(([label, back, gift]) => ({ label, fn: () => this.ask(back, [{ label: 'Tot ziens, Kwame', fn: () => {
      if (m.met) next(m, n, TALKS.length, [9]); if (gift) this.wood(); this.done(after); this.say(pick(BYE), 3);
    } }]) })));
  }
  wood() { const g = this.g; g.state.wood = Math.max(g.state.wood, LOGS); g.sound.sfx('hoe'); g.hud.say('Je krijgt drie mooie blokken hout voor de kachel.'); }

  // de volgende ruzie die Hans nog niet zag, en waarvan hij iedereen al kent; daarna begint het gewoon opnieuw
  fight() {
    const s = this.g.state, m = this.s, can = FIGHTS.map((_, i) => i).filter((i) => !FIGHTS[i].met || (s[FIGHTS[i].met] || {}).met).filter((i) => !FIGHTS[i].kip || s.chickens[0]); let l = m.ruzie || [];
    if (can.every((i) => l.includes(i))) l = []; const i = can.find((q) => !l.includes(q)), f = FIGHTS[i];
    this.play(f.lines, 0, f.opts.map(([label, lines]) => ({ label, fn: () => this.play(lines, 0, [{ label: 'Tot ziens, mannen', fn: () => { m.ruzie = [...l, i]; this.done(f.after); this.say(END[K], 3); this.g.henk.say(END[H], 3); } }]) })));
  }
  // een rijtje zinnen, elk met het gezicht van wie er praat; bij de laatste staan de keuzes
  play(lines, i, opts) { const [who, text] = lines[i]; this.ask(text, i < lines.length - 1 ? [{ label: 'Verder', fn: () => this.play(lines, i + 1, opts) }] : opts, who); }

  actors() {
    if (this.mode === 'weg' || this.g.floorIdx !== 0) return [];
    const t = this.g.t, I = this.img, f = Math.floor(t * 5) % 2, im = this.mode === 'komt' ? I.heen[f] : this.mode === 'gaat' ? I.terug[f] : this.wordT > 0 && Math.floor(t * 7) % 2 ? I.praat : t % 3.9 < 0.15 ? I.knip : I.sta;
    const x = Math.round(SPOT[0] * PPM) - 10, y = Math.round(this.y * PPM) - im.height;
    return [{ base: this.y * PPM, z: 1, sh: { img: im, x, y }, drawFn: (c, cx, cy) => c.drawImage(im, x - cx, y - cy) }];
  }
  bubble(ctx) { if (this.wordT > 0 && this.mode !== 'weg' && this.g.floorIdx === 0 && this.g.phase === 'play') this.g.high.bubble(ctx, this.word, SPOT[0] * PPM, this.y * PPM - 38, this.wordT); }
}
