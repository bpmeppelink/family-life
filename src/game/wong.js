// Meneer Wong is de eigenaar van De Lachende Draak, het Chinees-Indische restaurant in het dorp.
// Eerst brengt hij zelf de menukaart langs. Daarna bestelt Frans bij de koelkast en komt meneer Wong op zijn scooter.
// Toon: warm en gevat, hij maakt zelf de grappen. Geen grappen over accent of afkomst.
// Balans: een bestelling per dag, duurder dan zelf koken, en je kunt het eten niet verkopen of aan de buren geven.
import { makeSprite, PPM } from './pix.js';
import { Bezoeker } from './bezoeker.js';
import { next } from './bezoek.js';
import { TAKEOUT } from './items.js';
import { GROOT } from './eten.js';

const HUIS = 2, FRIDGE = [6.2, 28.75];
const SPOT = [13.0, 32.6], BIKE = [11.0, 45.1], FROM = 47.4, RIJ = 2.4; // waar hij staat op het pad, waar zijn scooter op de oprit staat, waar hij vandaan komt (m), en hoe hard hij rijdt
const OPEN = 12 * 60, CLOSE = 21 * 60, RIDE = 45;                            // keuken open van 12 tot 21 uur; onderweg: 45 minuten op de klok
const FULL_CARD = 5;                                                         // elke vijfde bestelling: een extra portie
const pick = (l) => l[Math.floor(Math.random() * l.length)];

const HELLO = ['Ik ben Wong, van restaurant De Lachende Draak. Ik breng nieuwe bewoners altijd zelf de menukaart. De vorige at vier jaar lang alleen nummer 39.', [
  ['Waar is die nu?', 'Verhuisd naar Assen. Daar hebben ze andere nummers. Hij belt me nog weleens, helemaal in de war.'],
  ['Wat is nummer 39?', 'Babi pangang. Ik heb er een keer nummer 40 van gemaakt. Toen stond het halve dorp bij me op de stoep.']]];
const TALKS = [
  ['Iedereen vraagt waarom de draak op mijn gevel lacht. Dat is al veertig jaar een geheim.', [
    ['Waarom lacht hij dan?', 'Vooruit dan. Het had een boze draak moeten worden. Maar de schilder had die dag zo\'n goed humeur.'],
    ['Ik hoef het niet te weten', 'Verstandig. De schilder heeft het er ook liever niet over.']]],
  ['Namen vergeet ik, nummers nooit. Anita is nummer 24. Manny is nummer 12, keer acht.', [
    ['En welk nummer ben ik?', 'Dat moet je verdienen, zoals iedereen. Je naam weet ik alleen omdat hij op de brievenbus staat. Je staat nu nog met potlood in mijn boekje.'],
    ['En Patricia?', 'Die belt en zegt: verras me maar. Dan stuur ik mijn vrouw.']]],
  ['Weet je wat het moeilijkste is van dit vak? Een zak kroepoek heel over de klinkers van Ezinge krijgen.', [
    ['Hoe doet u dat?', 'Heel langzaam rijden. Vorige week werd ik ingehaald door een schaap. Het keek nog om ook.'],
    ['De mijne was gebroken', 'Dan had je dus meer stukken dan een ander. En dat voor dezelfde prijs!']]],
  ['Mijn dochter wil dat klanten met een app bestellen. Ik zei: ik heb al een apparaat. Dat heet een telefoon.', [
    ['Een app is wel handig', 'Dat zegt zij ook. Maar een app vraagt nooit hoe het met je rug gaat. Hoe gaat het met je rug?'],
    ['Ik bel liever', 'Zie je wel! Ik ga haar meteen bellen om dat te vertellen. Ze neemt alleen nooit op.']]],
  ['De spreuken in de gelukskoekjes schrijf ik zelf. Elke zondagavond, aan de keukentafel.', [
    ['Komen ze altijd uit?', 'Altijd. Je moet ze alleen vaag genoeg opschrijven. Dat doen ze bij het weerbericht ook.'],
    ['Hebt u er een voor mij?', 'Wie te lang in de tuin praat, eet koude nasi. Die verzin ik nu ter plekke.']]],
  ['Elke avond kook ik voor het hele dorp. En weet je wat ik zelf eet als ik thuiskom?', [
    ['Een rijsttafel?', 'Een boterham met pindakaas. Staand bij het aanrecht. Heerlijk! Vertel het niet verder.'],
    ['Stamppot?', 'Alleen op woensdag. Met sambal. Mijn vrouw doet dan alsof ze het niet ziet.']]],
  ['In mijn aquarium zwemt een grote, deftige vis. Hij heet Burgemeester.', [
    ['Waarom heet hij zo?', 'Hij zwemt de hele dag rondjes en doet steeds zijn mond open. Maar er komt nooit iets uit.'],
    ['Kan ik hem bestellen?', 'Frans! Hij heeft een naam. En wie een naam heeft, krijgt bij mij geen nummer.']]],
  ['Manny belde me vannacht om half twaalf wakker. Hij wilde weten of loempia\'s kunnen dromen.', [
    ['Wat heb je gezegd?', 'Alleen als ze goed zijn ingestopt. Toen was het heel lang stil. Daarna bestelde hij er acht.'],
    ['Wat een vraag!', 'Ach, van diepe vragen krijgen mensen trek. Daar leef ik van.']]],
  ['Vandaag ben ik veertig jaar getrouwd. Mijn vrouw wilde uit eten, in een ánder restaurant.', [
    ['En, was het lekker?', 'Heel lekker. Ik heb het ze niet verteld. Ik heb alleen streng naar de saus gekeken.'],
    ['Gefeliciteerd!', 'Dank je! Ons geheim? Zij telt de kassa, en ik zeg dat het klopt.']]],
  ['Ik heb het uitgerekend, Frans. Ik heb meer saus geroerd dan er water in het Reitdiep zit.', [
    ['Klopt dat wel?', 'Nee. Maar je keek heel even onder de indruk. Daar doe ik het voor.'],
    ['Wat zit er in die saus?', 'Dat recept ligt in een kluis. Nou ja, in een koektrommel. Maar dat weten de dieven niet.']]],
];
// zelfgeschreven spreuken; de helft is stiekem een tip
const LUCK = [
  'Een volle gieter is beter dan twee keer lopen.', 'Sabina weet het al.', 'Vandaag komt er geluk. Of een loempia. Vaak is dat hetzelfde.',
  'Van drie dezelfde krijg je het volle geld. Van de vierde nog maar de helft.', 'Wie zijn kippen voert, krijgt twee uur later een ei.', 'Wie met regen de kachel aansteekt, slaapt met een glimlach.',
  'Een man met vier hartjes betaalt minder in de winkel.', 'Zeg nooit nee tegen Sabina. Zeg ook niet te vaak ja tegen Patricia.', 'Een ander koekje had meer geluk gebracht. Maar dit is het geworden.',
  'Bier geeft moed. De volgende ochtend neemt hij hem weer mee.', 'Wie zelf kookt, spaart sneller voor een hottub. Wie bestelt, heeft geen afwas.', 'Je hebt sla tussen je tanden.',
];
const SHOUT = ['Eten!', 'Het is nog warm, Frans!', 'De kroepoek is nog heel!', 'Toet toet!'];
const BYE = ['Eet smakelijk!', 'Tot het volgende nummer!', 'Niet te veel sambal, Frans!'];

// ---------- tekenen ----------
const SK = '#eca880', SKD = '#c87c58', SKL = '#fccca8', HAIR = '#34343c', HAIRL = '#74747e', JAS = '#6c5c50', JASL = '#8c7a6a', JASD = '#483c36', VEST = '#24405c', RED = '#d83028', REDL = '#ff7058', REDD = '#941c20', GOLD = '#f8c840', JEANS = '#3c4458', JEANSD = '#2a3044', SHOE = '#28242c', TIRE = '#24222c', STEEL = '#b0b8c8';
const dragon = (p, x, y) => { p.rect(x, y + 1, 7, 4, GOLD); p.px(x, y, GOLD); p.px(x + 6, y, GOLD); p.px(x + 1, y + 2, REDD); p.px(x + 5, y + 2, REDD); p.rect(x + 2, y + 4, 3, 1, '#ffffff'); }; // lachend drakenkopje, 7 x 5
// staand, van voren, met een tasje eten in zijn hand
const man = ({ talk = false, blink = false, bag = true, step = 0, back = false } = {}) => makeSprite(20, 30, (p) => {
  const R = (x, y, w, h, c) => p.rect(x, y, w, h, c);
  const l = step === 1 ? 2 : 0, r = step === 2 ? 2 : 0; R(4, 21, 4, 7 - l, JEANS); R(8, 21, 4, 7 - r, JEANSD); R(3, 28 - l, 5, 2, SHOE); R(8, 28 - r, 5, 2, SHOE);
  R(2, 12, 12, 10, JAS); R(2, 12, 2, 9, JASL); R(12, 13, 2, 9, JASD); R(5, 12, 6, 9, VEST); R(6, 12, 4, 2, RED); R(7, 14, 2, 1, RED); R(7, 12, 2, 1, SKD); p.px(8, 17, STEEL);
  R(1, 13, 2, 6, JASL); R(1, 19, 2, 2, SK); R(13, 13, 2, 6, JASD); R(13, 19, 2, 2, SKD);
  R(3, 2, 10, 10, SK); R(4, 1, 8, 2, SK); R(5, 2, 5, 2, SKL); R(11, 4, 2, 8, SKD); R(2, 6, 1, 3, SK); R(13, 6, 1, 3, SKD);
  R(4, 1, 8, 2, SK); R(5, 1, 5, 2, SKL); R(3, 2, 1, 4, HAIR); R(12, 2, 1, 4, HAIR); R(3, 1, 2, 1, HAIR); R(11, 1, 2, 1, HAIR); R(2, 3, 1, 3, HAIRL); R(13, 3, 1, 3, HAIRL); // kaal van boven, donkergrijs haar opzij
  R(5, 4, 2, 1, HAIR); R(9, 4, 2, 1, HAIR); if (blink) { R(5, 6, 2, 1, SKD); R(9, 6, 2, 1, SKD); } else { R(5, 6, 2, 1, '#2a2030'); R(9, 6, 2, 1, '#2a2030'); } R(7, 7, 2, 1, SKD); // lachogen
  R(5, 9, 6, 1, '#ffffff'); if (talk) R(6, 10, 4, 1, '#702830'); else R(6, 10, 4, 1, '#b05840'); // brede lach
  if (back) { R(5, 12, 6, 9, JAS); R(5, 12, 1, 8, JASL); R(3, 4, 10, 6, SK); R(11, 4, 2, 6, SKD); R(3, 6, 10, 4, HAIR); R(4, 6, 4, 1, HAIRL); R(5, 10, 6, 2, SKD); } // zijn rug
  if (bag) { R(13, 21, 1, 2, '#e8e8f0'); R(16, 21, 1, 2, '#e8e8f0'); R(12, 23, 7, 6, '#ffffff'); R(17, 23, 2, 6, '#c8ccd8'); R(14, 25, 3, 2, RED); }
});
// geparkeerde scooter, van opzij, met de bezorgdoos achterop
const scooter = () => makeSprite(30, 24, (p) => {
  const wheel = (x) => { p.ellipse(x, 20, 3, 3, TIRE); p.ellipse(x, 20, 1, 1, STEEL); };
  wheel(6); wheel(24); p.rect(4, 14, 12, 5, RED); p.rect(4, 14, 12, 1, REDL); p.rect(10, 18, 12, 2, REDD); p.poly([[20, 19], [23, 8], [26, 8], [25, 19]], RED); p.rect(22, 9, 1, 8, REDL); p.rect(21, 16, 7, 2, RED);
  p.rect(9, 12, 9, 2, '#3a3440'); p.rect(20, 5, 5, 2, '#3a3440'); p.rect(25, 7, 2, 3, '#fff0a0'); p.rect(22, 2, 1, 4, STEEL); p.rect(20, 0, 4, 3, '#a8dcf0');
  p.rect(0, 1, 13, 11, RED); p.rect(0, 1, 13, 1, REDL); p.rect(0, 1, 1, 11, REDL); p.rect(0, 11, 13, 1, REDD); dragon(p, 3, 4);
});
// rijdend: heen zie je zijn rug met de doos, terug zie je zijn gezicht onder de helm
const ride = (back, f) => makeSprite(18, 32, (p) => {
  const R = (x, y, w, h, c) => p.rect(x, y, w, h, c); R(7, 24, 4, 8, TIRE); R(8, 25 + f, 2, 1, STEEL); R(8, 29 + f, 2, 1, STEEL);
  R(3, 9, 12, 11, JAS); R(3, 9, 2, 10, JASL); R(13, 10, 2, 10, JASD); R(1, 13, 3, 4, JASL); R(14, 13, 3, 4, JASD); R(0, 16, 18, 1, '#3a3440'); R(0, 16, 2, 2, SK); R(16, 16, 2, 2, SK);
  R(4, 0, 10, 8, RED); R(5, 0, 6, 1, REDL); R(4, 6, 10, 2, REDD);
  if (back) { R(3, 11, 12, 12, RED); R(3, 11, 12, 1, REDL); R(3, 22, 12, 1, REDD); dragon(p, 5, 14); R(6, 23, 6, 2, '#ff9080'); }
  else { R(5, 3, 8, 7, SK); R(5, 3, 8, 1, '#a8dcf0'); R(6, 5, 1, 2, '#2a2030'); R(11, 5, 1, 2, '#2a2030'); R(7, 8, 4, 1, '#ffffff'); R(7, 10, 4, 5, VEST); R(8, 10, 2, 1, RED); R(4, 17, 10, 8, RED); R(5, 17, 8, 1, REDL); R(7, 18, 4, 3, '#fff0a0'); R(4, 24, 10, 1, REDD); }
});
const LETTER = { D: [6, 5, 5, 5, 6], E: [7, 4, 6, 4, 7], L: [4, 4, 4, 4, 7], A: [2, 5, 7, 5, 5], C: [3, 4, 4, 4, 3], H: [5, 5, 7, 5, 5], N: [6, 5, 5, 5, 5], R: [6, 5, 6, 5, 5], K: [5, 5, 6, 5, 5] }; // 3 x 5 pixels
// de gevel van het restaurant, boven de menukaart
const front = () => makeSprite(150, 38, (p) => {
  p.rect(0, 0, 150, 38, '#28304c'); for (const [x, y] of [[8, 3], [30, 2], [118, 3], [141, 5]]) p.px(x, y, '#fff8d0');
  p.poly([[14, 12], [22, 4], [128, 4], [136, 12]], '#a83824'); p.rect(20, 5, 110, 1, '#e07050'); for (let x = 18; x < 134; x += 5) p.line(x, 11, x < 75 ? x + 3 : x - 3, 6, '#7c2418');
  p.rect(18, 12, 114, 26, '#a85c3c'); for (let y = 13; y < 38; y += 3) for (let x = 18 + (y % 2) * 3; x < 132; x += 6) p.px(x, y, '#c87c54');
  p.rect(22, 12, 106, 9, REDD); p.rect(23, 13, 104, 7, RED); dragon(p, 26, 14); dragon(p, 117, 14); [...'DE LACHENDE DRAAK'].forEach((q, n) => (LETTER[q] || []).forEach((row, y) => { for (let x = 0; x < 3; x++) if (row & (4 >> x)) p.px(41 + n * 4 + x, 14 + y, '#ffe888'); }));
  for (const x of [24, 90]) { p.rect(x, 23, 36, 11, '#5c2c1c'); p.rect(x + 1, 24, 34, 9, '#ffd878'); p.rect(x + 1, 24, 34, 2, '#fff0b8'); p.rect(x + 17, 24, 1, 9, '#5c2c1c'); }
  p.rect(28, 29, 9, 4, '#58b0e0'); p.rect(30, 30, 3, 2, '#f88030'); p.px(33, 31, '#f88030'); p.ellipse(100, 30, 2, 2, '#7c4830'); p.rect(97, 32, 7, 1, '#7c4830'); p.ellipse(116, 30, 2, 2, '#3c3440'); p.rect(113, 32, 7, 1, '#7c2448'); // aquarium en gasten
  p.rect(67, 22, 16, 16, '#5c2c1c'); p.rect(68, 23, 14, 15, '#c03028'); p.rect(74, 23, 2, 15, '#7c1c1c'); p.px(73, 30, GOLD); p.px(76, 30, GOLD);
  for (const x of [63, 87]) { p.rect(x, 21, 1, 2, '#3a2a20'); p.ellipse(x, 26, 3, 3, '#f04830'); p.rect(x - 1, 24, 1, 4, '#ffb080'); p.rect(x - 1, 30, 3, 1, GOLD); }
  p.rect(0, 36, 150, 2, '#787080');
}, { outline: false }).toDataURL();

// Hij parkeert zijn scooter op de oprit (rit) en loopt met het eten achterom de tuin in, net als iedereen
export class Wong extends Bezoeker {
  constructor(game) {
    super(game, { key: 'wong', naam: 'Wong', plek: SPOT, speed: 2.1, hoog: 41 }); this.rit = 'weg'; this.y = FROM; this.shout = 1;
    this.img = { sta: man(), praat: man({ talk: true }), knip: man({ blink: true }), heenL: [man({ back: true, step: 1 }), man({ back: true, step: 2 })], terugL: [man({ step: 1, bag: false }), man({ step: 2, bag: false })], scooter: scooter(), heen: [ride(true, 0), ride(true, 1)], terug: [ride(false, 0), ride(false, 1)] };
  }
  // met = kennisgemaakt, n = volgende gesprek, count = aantal bestellingen, due = wat er onderweg is
  get due() {
    const g = this.g.state, d = this.s.due; if (d) return g.time >= d.at;
    return !this.s.met && g.day > 1 && g.time >= OPEN + 30 && g.time < 20 * 60;
  }
  get bezig() { return this.rit !== 'weg' || this.mode !== 'weg'; }
  get spoed() { return !!this.s.due && this.due; } // het eten wordt koud
  actions(add) {
    if (this.here && this.due) add(0, this.plaats, 1.5, this.s.due ? 'Eten aannemen' : 'Praten met meneer Wong', () => this.talk(), 'hand', true);
    if (this.s.met) add(HUIS, FRIDGE, 0.9, 'Eten bestellen', () => this.g.hud.menus.takeout());
  }
  update(dt) {
    const g = this.g, garden = g.floorIdx === 0; this.wordT = Math.max(0, this.wordT - dt);
    if (g.hud._dlgOpen || g.hud.mini.game) return;
    if (this.hush > 0) { this.hush -= dt; if (this.hush <= 0 && g.henk.here) { this.wordT = 0; g.henk.say('Ssst! Niet hier!', 3); } }
    const mag = this.mag; if (mag && this.rit === 'weg') { this.rit = 'komt'; this.y = garden ? FROM : BIKE[1]; g.sound.sfx('toet'); g.hud.say(this.s.due ? 'Toet toet! Meneer Wong parkeert zijn scooter en komt met je eten de tuin in.' : 'Toet toet! Er stopt een rode scooter op je oprit. De bestuurder loopt zomaar de tuin in.'); }
    if (this.rit === 'komt') { this.y = Math.max(BIKE[1], this.y - RIJ * dt); if (this.y <= BIKE[1]) this.rit = 'staat'; }
    else if (this.rit === 'staat') { const was = this.mode; this.loop(dt, this.due && !(this.wait > 0), ''); if (this.here && was !== 'staat') this.shout = 1; this.wait = Math.max(0, (this.wait || 0) - dt); if (this.mode === 'weg' && !this.due) this.rit = 'gaat'; }
    else if (this.rit === 'gaat') { this.y += RIJ * dt; if (this.y >= FROM || !garden) this.rit = 'weg'; }
    if (!this.here || !this.due || !garden || !g.regina._calm()) return;
    this.shout -= dt; if (this.shout > 0 || g.henk.wordT > 0) return; this.shout = 8 + Math.random() * 4;
    if (g.henk.here && !this.teased) { this.teased = true; this.say('Dag Henk! Vrijdag weer babi pangang?', 3); this.hush = 2.6; } else this.say(this.s.due ? pick(SHOUT) : 'Goedemiddag!');
  }
  // ging Frans slapen voordat hij het eten aannam? Dan hangt het aan de deur
  night() {
    const d = this.s.due; super.night(); this.rit = 'weg'; this.y = FROM; this.teased = false; if (!d) return [];
    this.s.due = null; this._give(d.k); return [`Je ${TAKEOUT[d.k].name.toLowerCase()} hing vanochtend aan de deurklink. Koud, maar nog prima te eten.`, ...this._stamp()];
  }

  // ---------- bestellen ----------
  why() { // waarom kan het nu niet? null = het kan
    const s = this.g.state; if (this.s.due) return 'Je eten is al onderweg.';
    if (s.today.wong) return 'Je hebt vandaag al besteld.';
    return s.time < OPEN ? 'De keuken gaat om 12 uur open.' : s.time >= CLOSE ? 'De keuken is dicht. Morgen weer!' : null;
  }
  order(k) {
    const g = this.g, s = g.state, q = TAKEOUT[k]; if (!q || this.why() || s.coins < q.cost) return;
    s.coins -= q.cost; s.today.wong = k; this.s.due = { k, at: s.time + RIDE }; g.sound.sfx('coin'); g.hud.menus.close(); g.saver.soon();
    g.hud.say(`Meneer Wong: Nummer ${q.nr}, komt eraan! ${pick(['Over drie kwartier sta ik in je tuin.', 'Zet de borden maar klaar. Drie kwartier!', 'Drie kwartier, Frans. Met de kroepoek op schoot.'])}`);
    const re = { rijsttafel: 'Sabina appt: Een rijsttafel voor twee? Met wie eet jij, Frans?\nFrans: Met mezelf. Twee keer.' }[k] || (this.s.count ? null : 'Sabina appt: Eten van De Lachende Draak, zonder mij? Bewaar een loempia voor me, schat.');
    if (re && !this.s[`re_${k}`]) { this.s[`re_${k}`] = 1; g.hud.say(re); }
  }
  // de menukaart (menus.js tekent de lijst eromheen)
  card(m) {
    const s = this.g.state, keys = Object.keys(TAKEOUT); if (!keys.includes(m.sel)) m.sel = keys[0]; const k = m.sel, q = TAKEOUT[k], why = this.why(), have = (this.s.count || 0) % FULL_CARD;
    const rows = keys.map((r) => `<button style="width:100%" class="md ${r === k ? 'on' : ''}" data-a="pick:${r}"><span style="min-width:calc(var(--u)*14)">${TAKEOUT[r].nr}</span><img src="${m.item[r]}"><span class="nm">${TAKEOUT[r].name}</span><img style="width:calc(var(--u)*9);height:calc(var(--u)*9)" src="${m.hud.coinUrl}"><b>${TAKEOUT[r].cost}</b></button>`).join('');
    const stamps = `<div class="row"><small>Spaarkaart</small>${[...Array(FULL_CARD)].map((_, i) => `<img class="ic" style="${i < have ? '' : 'filter:grayscale(1);opacity:0.35'}" src="${m.ic.star}">`).join('')}</div>`;
    return m.frame(`<div class="body"><div style="width:calc(var(--u)*205);flex:none"><img style="display:block;width:100%;height:calc(var(--u)*48)" src="${this.front ||= front()}">${rows}</div><div class="side" style="padding-top:0"><div class="sl pic eten"><img src="${GROOT[k]}"></div><h3>${q.name}</h3><p class="grow">${q.desc}</p><div class="row good">+${q.energy} energie <img class="ic" src="${m.ic.heart}">+${q.happy}</div>${stamps}${why ? `<p class="bad">${why}</p>` : m.btn(s.coins < q.cost ? 'Te weinig munten' : `Bestellen ${m.coin(q.cost)}`, `order:${k}`, { go: true, off: s.coins < q.cost })}</div></div>`, { tabs: [['takeout', 'De Lachende Draak', m.item.nasi]], on: 'takeout' });
  }

  // ---------- aan de deur ----------
  _give(k) { const b = this.g.state.bag; b[k] = (b[k] || 0) + 1; }
  _stamp() { // volle spaarkaart: een portie extra
    this.s.count = (this.s.count || 0) + 1; if (this.s.count % FULL_CARD) return [];
    this._give('babipangang'); return ['Meneer Wong: Je spaarkaart is vol! Je krijgt een babi pangang van het huis. Die zit al in je rugzak.'];
  }
  talk() {
    const m = this.s, n = m.n || 0; let soort = 'nieuw';
    this.bezoek({ praatje: m.met ? TALKS[n % TALKS.length] : HELLO, dag: 'Dank u wel, meneer Wong', klaar: (k) => { soort = k; }, extra: () => { this.geven = () => this.hand(n, soort); return m.met ? this.g.bier.knop('w', () => this.rond(2)) : []; } });
  }
  dag() { this.geven(); }
  hand(n, soort) {
    const g = this.g, m = this.s, s = g.state, first = !m.met, k = first ? 'loempia' : m.due.k, more = first ? [] : this._stamp();
    this._give(k); if (first) m.met = true; else { if (soort === 'praatje') next(m, n, TALKS.length, [1, 8]); m.due = null; }
    s.happy = Math.min(100, s.happy + 2); g.sound.sfx('done'); g._gain(3); g.saver.soon(); this.say(pick(BYE), 3); this.wait = 1.5;
    if (first) more.push('De menukaart van De Lachende Draak hangt nu op je koelkast. Daar kun je elke dag eten bestellen, van 12 tot 9 uur.');
    else more.push(`In je gelukskoekje zit een briefje:\n"${LUCK[(m.count - 1) % LUCK.length]}"`);
    const end = () => { for (const t of more) g.hud.say(t); };
    g.hud.menus.ask(first ? 'Je krijgt een loempia van het huis!\nWil je hem nu opeten of bewaren?' : `${TAKEOUT[k].name}, nog lekker warm, met gratis kroepoek.\nWil je het nu opeten of bewaren?`, [{ label: 'Opeten', fn: () => { g._eat(k); end(); } }, { label: 'Bewaren', fn: end }], GROOT[k]);
  }

  actors() {
    if (this.rit === 'weg' || this.g.floorIdx !== 0) return [];
    const t = this.g.t, I = this.img, at = (im, [x, y]) => { const px = Math.round(x * PPM) - (im.width >> 1), py = Math.round(y * PPM) - im.height; return { base: y * PPM, z: 1, sh: { img: im, x: px, y: py }, drawFn: (c, cx, cy) => c.drawImage(im, px - cx, py - cy) }; };
    if (this.rit !== 'staat') return [at((this.rit === 'komt' ? I.heen : I.terug)[Math.floor(t * 10) % 2], [BIKE[0], this.y])];
    return [at(I.scooter, BIKE), ...(this.zichtbaar ? [this.teken(this.beeld({ ...I, heen: I.heenL, terug: I.terugL }), 10)] : [])];
  }
}
