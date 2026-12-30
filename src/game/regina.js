// Sabine werkt onregelmatig: 's ochtends is ze al vroeg weg en ze draait nachtdiensten. Ze is er dus nooit als Hans wakker is; ze appt en belt alleen.
// Hans heeft geen baan, hij is huisman. Wat voor werk Sabine doet, staat nergens.
// Af en toe stuurt ze iets kleins om te doen, zodat je nooit doelloos rondloopt.
// can = kan het nu, make = klaarzetten als het al gedaan was, undo = dat weer terugdraaien, find = waar het pijltje naar wijst.
const hour = (g) => g.state.time / 60;
export const TASKS = [
  { id: 'vuilnis', q: 'de vuilnis wil legen', tip: 'Pak de vuilniszak in de keuken en gooi hem in de grijze container bij de schuur.', short: 'Vuilnis legen', ev: 'trash', find: /Vuilniszak pakken|grijze container/, can: () => true,
    make: (g, c) => { if (c.trash !== 'none') return false; c.trash = 'full'; return true; }, undo: (g, c) => { if (c.trash === 'full') c.trash = 'none'; } },
  { id: 'onkruid', q: 'onkruid wil wieden', tip: 'Vier plukjes is genoeg.', short: 'Onkruid wieden', ev: 'weed', n: 4, find: /Onkruid wieden/, can: () => true,
    make: (g, c) => { if (c.weeds.length >= 4) return false; c.weeds = c.weeds.concat(g._makeWeeds(4, g.state.day * 31 + Math.floor(g.state.time), c.weeds)); return true; } },
  { id: 'kippen', q: 'de kippen wil voeren', tip: 'Ze staan al te tokken bij de voerbak.', short: 'Kippen voeren', ev: 'feed', find: /Kippen voeren/, can: (g) => g.state.chickens.some(Boolean) && !g.state.fed },
  { id: 'afwas', q: 'de afwas wil doen', tip: 'De borden van gisteren staan nog in de keuken.', short: 'Afwassen', ev: 'dishes', find: /Afwassen/, can: () => true,
    make: (g, c) => { if (c.dishes) return false; c.dishes = true; return true; }, undo: (g, c) => { c.dishes = false; } },
  { id: 'eieren', q: 'de eieren wil rapen', tip: 'Kijk in het kippenhok.', short: 'Eieren rapen', ev: 'egg', find: /Eieren rapen/, can: (g) => g.state.eggs > 0 },
  { id: 'ramen', q: 'een raam wil lappen', tip: 'De vieze ramen zitten aan de tuinkant.', short: 'Raam lappen', ev: 'window', find: /Raam lappen/, can: (g, c) => Object.values(c.windows).some(Boolean) },
  { id: 'was', q: 'de was wil doen', tip: 'Eerst in de machine, daarna op het droogrek.', short: 'De was doen', ev: 'laundry', find: /^Was /, can: (g, c) => c.laundry === 'full' },
  { id: 'planten', q: 'de planten binnen water wil geven', tip: 'Eén plant is genoeg. Neem je gieter mee.', short: 'Kamerplanten water', ev: 'plant2', find: /[Pp]lant.*water|water.*plant/, can: (g, c) => c.plants.length > 0 },
  { id: 'bed', q: 'het bed wil opmaken', tip: 'De slaapkamer is links bovenin het huis.', short: 'Bed opmaken', ev: 'bed', find: /Bed opmaken/, can: (g, c) => c.bed },
  { id: 'stof', q: 'even wil stofzuigen', tip: 'Pak de stofzuiger en loop in huis over vijf hoopjes vuil.', short: 'Stofzuigen', ev: 'dust', n: 5, can: (g, c) => c.dust.length >= 5 },
  { id: 'bedden', q: 'de andere bedden ook wil opmaken', tip: 'Eén in de logeerkamer en twee op zolder.', short: 'Bedden opmaken', ev: 'bed2', n: 3, find: /Logeerbed|Kinderbed|Zolderbed/, can: (g, c) => c.home && Object.values(c.home.bed).every(Boolean) },
  { id: 'vouwen', q: 'de schone kleren wil opvouwen', tip: 'Ze liggen op de kast in de logeerkamer.', short: 'Kleren opvouwen', ev: 'fold', find: /Kleren opvouwen/, can: (g, c) => c.home && c.home.vouw },
  { id: 'mail', q: 'je mail wil bijwerken', tip: 'De computer staat in de werkkamer. Je oude baas heeft vast al drie keer gemaild. Hij snapt nog steeds niet dat je weg bent.', short: 'Mailtjes lezen', ev: 'mail', find: /Mailtjes lezen/, can: (g, c) => c.home && c.home.mail },
  { id: 'spiegel', q: 'de spiegel wil poetsen', tip: 'Hij hangt in de badkamer.', short: 'Spiegel poetsen', ev: 'mirror', find: /Spiegel poetsen/, can: (g, c) => c.home && c.home.spiegel },
  { id: 'wc', q: 'de wc wil ontstoppen', tip: 'De plopper staat er al naast.', short: 'Wc ontstoppen', ev: 'plunge', find: /Wc ontstoppen/, can: (g, c) => c.home && c.home.wc },
  { id: 'speelgoed', q: 'het speelgoed wil opruimen', tip: 'Het ligt in de kinderkamer op zolder.', short: 'Speelgoed opruimen', ev: 'toy', n: 5, find: /Speelgoed opruimen/, can: (g, c) => c.home && c.home.speel.length === 5 },
  { id: 'boek', q: 'haar boek wil zoeken', tip: 'Bij de boekenkast in de woonkamer krijg je een tip van haar.', short: 'Boek zoeken', ev: 'book', find: /^Boek |Tip van Sabine/, can: (g, c) => c.home && c.home.boek.st !== 'terug' },
  { id: 'kachel', q: 'de kachel wil aansteken', tip: 'Dan blijft het huis lekker warm. Er ligt hout in het houthok bij de containers.', short: 'Kachel aansteken', ev: 'stove', find: /Kachel|Hout pakken/, can: (g) => !g.state.stove && hour(g) > 16 },
];
// Sabine is de vriendin van Hans: lief, droog, en ze heeft Patricia allang door
const THANKS = ['Dank je, schat! Daarom hou ik van je.', 'Mijn eigen klusheld! Kusje!', 'Wat lief! Bel je me vanavond nog even?', 'En ik hoefde het maar één keer te appen! Wie ben jij, en waar is Hans?', 'Heerlijk, lieverd. Ik zou zo weer voor je kiezen.', 'Zit Patricia weer voor het raam? Doe haar de groeten. Van een afstandje.'];
const OWN = { vuilnis: 'Dank je, schat! Ik kon het hier bijna ruiken.', kippen: 'De dames zijn blij. En deze dame ook. Kusje!', afwas: 'Een man met afwashandschoenen... Stuur eens een foto!', bed: 'Netjes, hoor! Nu nog leren om er op tijd in te liggen.', kachel: 'Lekker warm, hè? Ik wou dat ik naast je zat, in plaats van op mijn werk.', bedden: 'Drie bedden! Zoek er vanavond wel eentje uit, hè?', vouwen: 'Op een nette stapel? Ik geloof het pas als ik een foto zie.', mail: 'Goed zo. En nu die laptop dicht, lieverd.', spiegel: 'En, zag je nog iets moois? Ik wel, elke dag.', wc: 'Een badeendje?! Dáár was hij dus gebleven!', speelgoed: 'Fijn! Nu trapt er niemand meer op een blokje.', boek: 'Nu weet ik eindelijk wie het gedaan heeft. De tuinman!', ramen: 'Mooi zo! Dan kun je tenminste weer naar buiten kijken.', planten: 'Leven ze nog? Ik ben trots op je, lieverd.' };
const KORT = ['Oké.', 'Fijn. Tot later.', 'Ja. Dank je.', 'Mooi. Ik ga weer verder.']; // als Sabine Hans een onvoldoende geeft
// 's ochtends een appje over haar dienst: de eerste keer legt ze het uit, daarna om de paar dagen, om en om vroeg en nacht
const DIENST = ['Ik ben al aan het werk, schat. Vandaag vroeg, en later deze week heb ik nachtdienst. Zorg jij voor het huis, lieve huisman van me?',
  'Mijn nachtdienst loopt uit, schat. Wacht maar niet op mij met de koffie. Drink de mijne ook maar op.', 'Ik ben om half zes weggegaan. Je snurkte zo mooi dat ik je maar liet liggen.',
  'De nachtdienst duurt eindeloos. Gelukkig heb ik een detective bij me. Het was weer de tuinman.', 'Ik moest vroeg weg. Mijn boterham is nu al op en het is pas zeven uur.',
  'Weer een nachtdienst. De hele nacht denk ik al aan mijn bed. En aan jou natuurlijk, maar vooral aan mijn bed.', 'Vanochtend trok ik in het donker mijn kleren aan. Ik draag nu dus jouw sokken.'], ELKE = 4;
const LATER = ['"Straks" is bij jou een rekbaar begrip, lieverd.', 'Straks. Ja hoor. Net als dat plankje in de gang.', 'Prima. Ik vraag het zo nog een keer. Reken maar.', 'Zucht. Dan zet ik vast een wekker voor je.'];
const NO = ['Nee? O. Oké. Er is niks, hoor.', 'Goed om te weten. Dan bel ik vanavond mijn zus wel, in plaats van jou.', 'Prima. Dan vraag ik buurman Manny wel.', 'Nee?! Ik zit hier nu heel hard te zuchten, hoor.'];
const MADE_UP = ['Vooruit, ik vergeef het je. Dikke kus!', 'Zie je wel dat je het kunt! Ik was ook niet echt boos. Een beetje maar.', 'Goedgemaakt! Maar dat plankje in de gang, hè...'];
// hoeveel tijd je krijgt, in minuten op de klok van het spel (een uur duurt ongeveer 42 seconden)
const LIMIT = { was: 240, boek: 300, bedden: 210, speelgoed: 180, vuilnis: 150, onkruid: 150, stof: 180, kachel: 180, planten: 150 }, NORMAL = 120, WARN = 30, AGAIN = 90;
const REMIND = ['Ik wil niet zeuren, maar denk je nog aan mijn klusje?', 'Tik, tak, lieverd. Je was het toch niet vergeten?', 'Hoe ver ben je? Ik vraag het voor een vriendin.', 'Je hebt nog een half uurtje. Je kunt het!'];
const LATE = ['Is het al klaar? Nee? Dat dacht ik al.', '"Ik ga al", zei je. Waarheen precies?', 'Mijn moeder had je hiervoor gewaarschuwd, Hans.', 'De klok doet het toch nog wel, daar in Ezinge?', 'Ik had er een tientje op gezet dat je het zou vergeten. Gewonnen!', 'Laat me raden: je stond weer met de kippen te praten.', 'Zelfs een slak was nu klaar geweest, schat.'];
const STILL = ['Ik zeg niks. Ik zucht alleen.', 'Het klusje is er nog steeds, hè? Klusjes lopen niet weg.', 'Zal ik er een liedje over schrijven? "Hij zou het nog doen..."'];
const LATE_DONE = ['Beter laat dan nooit. Kom hier, dikke kus.', 'Kijk, het kan dus wel! Volgende keer op tijd, hè?', 'Eindelijk! Ik wilde net een zoekactie starten.'];
export const clock = (m) => `${Math.floor(m / 60) % 24}:${String(Math.floor(m % 60)).padStart(2, '0')}`;
const pick = (l) => l[Math.floor(Math.random() * l.length)];
// de studio en de biertap zijn meteen open; na zoveel klusjes voor Sabine komt er steeds iets bij
export const STUDIO_AT = 0, UNLOCK = { bier: 0, piano: 3, drums: 5, game: 7 };
const GIFT = { 3: 'Ga maar lekker pianospelen, je hebt het verdiend.', 5: 'Je mag nu ook drummen. Denk je wel aan de buren?', 7: 'Je mag op de gamekast. Eén potje, hè?' };
export const COST = { later: 10, no: 20 }; // geluk: 20 is een heel hartje
const FIRST = 35, PAUSE = 50, SHOW = 14; // seconden: tot het eerste appje, tussen twee appjes, en hoelang het in beeld blijft

export class Sabine {
  constructor(game) { this.g = game; this.wait = FIRST; this.show = 0; }
  get cur() { const r = this.g.state.regina; return r ? TASKS.find((t) => t.id === r.id) : null; }
  need(t) { return t.n || 1; }
  by(t) { return Math.ceil((this.g.state.time + (LIMIT[t.id] || NORMAL)) / 10) * 10; } // voor hoe laat het klaar moet zijn
  _other(list) { let l; do l = pick(list); while (l === this._said && list.length > 1); this._said = l; return l; } // niet twee keer achter elkaar hetzelfde
  // de klok bij een aangenomen klusje: eerst een seintje, dan commentaar. Bij Patricia aan de deur en op het feest staat hij stil.
  _deadline(calm) {
    const g = this.g, s = g.state, r = s.regina, t = this.cur, gone = Math.max(0, s.time - (this._t ?? s.time)); this._t = s.time; if (!t || !r.by) return;
    if (g.bell.away || g.party.in) { r.by += gone; return; }
    if (!calm) return;
    if (!r.late && s.time >= r.by) { r.late = true; r.nag = s.time + AGAIN; g.karakter.noteer('laat'); this._sulk(COST.later, [`${this._other(LATE)}\nDoe het alsnog, dan maak je het goed.`], 5); g.saver.soon(); }
    else if (!r.late && !r.told && r.by - s.time <= WARN) { r.told = true; g.sound.sfx('app'); g.hud.msg(`Sabine appt: ${this._other(REMIND)}\n${t.short} voor ${clock(r.by)} uur.`, 4); }
    else if (r.late && r.nag && s.time >= r.nag) { r.nag = 0; g.sound.sfx('app'); g.hud.msg(`Sabine appt: ${this._other(STILL)}`, 3.5); }
  }
  // rustig moment: geen menu, tekstvenster, minigame of klusje bezig
  _calm() { const g = this.g, h = g.hud; return g.phase === 'play' && !h._dlgOpen && !h.mini.game && !h._queue.length && !h.msgOpen() && g.busy <= 0 && !g._sleeping && !g._switching && !g.drama.hot; }
  update(dt) {
    const g = this.g, calm = this._calm(); g.hud.regina(this.offer && calm ? this.offer : null, this.cur);
    this._deadline(calm); if (!calm) return;
    if (this.offer) { this.show -= dt; if (this.show <= 0) this.accept(false); return; }
    if (this.cur || hour(g) >= 22 || g.pat.busy || g.secret.busy) return; // Patricia is net aan de beurt
    this.wait -= dt; if (this.wait > 0) return;
    if (this.again && this.again.can(g, g.state.chores)) { this.offer = this.again; this.again = null; this.show = SHOW; g.sound.sfx('app'); return; } // straks is nu
    const c = g.state.chores, list = TASKS.filter((t) => t.id !== this.last && t.can(g, c)); if (!list.length) { this.wait = PAUSE; return; }
    this.offer = list[Math.floor(Math.random() * list.length)]; this.last = this.offer.id; this.show = SHOW; g.sound.sfx('app');
  }
  accept(promised = true) { // laat je het appje staan, dan komt het ook onder je opdracht, maar zonder tijd: je hebt niks beloofd
    const t = this.offer, g = this.g; if (!t) return; this.offer = null;
    if (!t.can(g, g.state.chores)) { this.wait = 10; return; }
    const made = t.make ? t.make(g, g.state.chores) : false; g.state.regina = { id: t.id, have: 0, made, by: promised ? this.by(t) : 0 }; g._applyVisuals();
  }
  // uitstellen of weigeren kost geluk. Wat je verliest staat in state.sulk en krijg je terug als je daarna iets voor haar doet.
  _sulk(n, lines, sec = 3.5) {
    const g = this.g, s = g.state, lost = Math.min(s.happy, n); s.happy -= lost; s.sulk = (s.sulk || 0) + lost;
    g.sound.sfx('bad'); g.hud.ouch(); g.particles.push({ x: g.player.x, y: g.player.y - 36, vx: 0, vy: -12, t: 1.6, text: n > 10 ? '-1 ♥' : '-0,5 ♥', c: '#ff7088' });
    g.hud.msg(`Sabine appt: ${pick(lines)}`, sec);
  }
  dismiss() { if (!this.offer) return; this.again = this.offer; this.offer = null; this.wait = PAUSE * 0.8; this.g.karakter.noteer('straks'); this._sulk(COST.later, LATER); }
  refuse() { if (!this.offer) return; this.offer = null; this.wait = PAUSE * 0.7; this.g.karakter.noteer('nee'); this._sulk(COST.no, NO); }
  drop() { // toch maar niet: wat Sabine extra klaarzette verdwijnt weer
    const t = this.cur, r = this.g.state.regina; if (!t) return;
    if (r.made && t.undo) t.undo(this.g, this.g.state.chores); this.g.state.regina = null; this.wait = PAUSE * 0.7; this.g._applyVisuals(); this.g.karakter.noteer('nee'); this._sulk(COST.no, NO);
  }
  // ging je slapen terwijl ze nog boos was? Dan slaap je slecht
  night() { const s = this.g.state, mad = s.sulk > 0; this.offer = this.again = null; s.regina = null; s.sulk = 0; return mad; }
  dienst() { // dag 2 of, in een ouder spel, de eerstvolgende ochtend: dan de uitleg
    const s = this.g.state, d = (s.dienst ||= { n: 0, day: 0 }); if (d.n && (s.day - d.day < ELKE || this.g.secret.cross || this.g.karakter.kortaf)) return [];
    const t = DIENST[d.n ? 1 + ((d.n - 1) % (DIENST.length - 1)) : 0]; d.n++; d.day = s.day; return [`Sabine appt: ${t}`];
  }
  soon() { if (!this.cur && !this.offer) this.wait = Math.min(this.wait, 1.5); } // ze heeft meteen iets voor je
  weedy() { if (!this.offer && !this.cur) { this.again = TASKS.find((t) => t.id === 'onkruid'); this.wait = Math.min(this.wait, 6); } }
  ev(kind, n) {
    const g = this.g, s = g.state, t = this.cur;
    if (this.offer && this.offer.ev === kind) { this.offer = null; this.wait = 20; } // al gedaan voordat ze het vroeg
    if (this.again && this.again.ev === kind) this.again = null;
    if (!t || t.ev !== kind) return;
    s.regina.have += n; if (s.regina.have < this.need(t)) return;
    const late = !!s.regina.late, pay = late ? 2 : 5, kort = g.karakter.kortaf; s.regina = null; if (!late) g.karakter.noteer('tijd'); s.coins += pay; const back = s.sulk || 0; s.happy = Math.min(100, s.happy + 3 + back); s.sulk = 0; this.wait = PAUSE; s.helped = (s.helped || 0) + 1; g._applyVisuals();
    const gift = GIFT[s.helped], next = Object.keys(GIFT).map(Number).find((n) => n > s.helped), what = { 3: 'mag je pianospelen', 5: 'mag je drummen', 7: 'mag je gamen' }[next];
    g.hud.say(`Sabine appt: ${late ? pick(LATE_DONE) : kort || g.secret.cross ? pick(KORT) : back ? pick(MADE_UP) : OWN[t.id] && Math.random() < 0.5 ? OWN[t.id] : pick(THANKS)}\nJe krijgt ${back ? 'je geluk terug en ' : ''}${pay} munten${late ? ', want je was te laat' : ''}.${next && !gift ? `\nNog ${next - s.helped === 1 ? 'één klusje' : `${next - s.helped} klusjes`} en je mag ${what.replace('mag je ', '')}.` : ''}`); if (gift) { g.hud.say(`Sabine appt: ${gift}`); g.sound.sfx('quest'); g._confetti(); } g._hearts(g.player.x, g.player.y - 34); g.prog.xp(8); g.secret.made();
  }
}
