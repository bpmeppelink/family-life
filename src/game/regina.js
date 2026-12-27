// Regina: af en toe schuift er een briefje in beeld met iets kleins om te doen, zodat je nooit doelloos rondloopt.
// can = kan het nu, make = klaarzetten als het al gedaan was, undo = dat weer terugdraaien, find = waar het pijltje naar wijst.
const hour = (g) => g.state.time / 60;
export const TASKS = [
  { id: 'vuilnis', q: 'de vuilnis wil legen', tip: 'Pak de vuilniszak in de keuken en gooi hem in de grijze container bij de schuur.', short: 'Vuilnis legen', ev: 'trash', find: /Vuilniszak pakken|grijze container/, can: () => true,
    make: (g, c) => { if (c.trash !== 'none') return false; c.trash = 'full'; return true; }, undo: (g, c) => { if (c.trash === 'full') c.trash = 'none'; } },
  { id: 'onkruid', q: 'onkruid wil wieden', tip: 'Vier plukjes is genoeg. Daarna krijg je koffie.', short: 'Onkruid wieden', ev: 'weed', n: 4, find: /Onkruid wieden/, can: () => true,
    make: (g, c) => { if (c.weeds.length >= 4) return false; c.weeds = c.weeds.concat(g._makeWeeds(4, g.state.day * 31 + Math.floor(g.state.time))); return true; } },
  { id: 'kippen', q: 'de kippen wil voeren', tip: 'Ze staan al te tokken bij de voerbak.', short: 'Kippen voeren', ev: 'feed', find: /Kippen voeren/, can: (g) => g.state.chickens.some(Boolean) && !g.state.fed },
  { id: 'afwas', q: 'de afwas wil doen', tip: 'De borden staan in de keuken. Zij heeft gekookt, dus eerlijk is eerlijk.', short: 'Afwassen', ev: 'dishes', find: /Afwassen/, can: () => true,
    make: (g, c) => { if (c.dishes) return false; c.dishes = true; return true; }, undo: (g, c) => { c.dishes = false; } },
  { id: 'eieren', q: 'de eieren wil rapen', tip: 'Kijk in het kippenhok.', short: 'Eieren rapen', ev: 'egg', find: /Eieren rapen/, can: (g) => g.state.eggs > 0 },
  { id: 'ramen', q: 'een raam wil lappen', tip: 'De vieze ramen zitten aan de tuinkant.', short: 'Raam lappen', ev: 'window', find: /Raam lappen/, can: (g, c) => Object.values(c.windows).some(Boolean) },
  { id: 'was', q: 'de was wil doen', tip: 'Eerst in de machine, daarna op het droogrek.', short: 'De was doen', ev: 'laundry', find: /^Was /, can: (g, c) => c.laundry === 'full' },
  { id: 'planten', q: 'de planten binnen water wil geven', tip: 'Eén plant is genoeg. Neem je gieter mee.', short: 'Planten water geven', ev: 'plant2', find: /[Pp]lant.*water|water.*plant/, can: (g, c) => c.plants.length > 0 },
  { id: 'bed', q: 'het bed wil opmaken', tip: 'Jij lag er het laatst in, zegt ze. De slaapkamer is links bovenin het huis.', short: 'Bed opmaken', ev: 'bed', find: /Bed opmaken/, can: (g, c) => c.bed },
  { id: 'stof', q: 'even wil stofzuigen', tip: 'Pak de stofzuiger en loop in huis over vijf stofwolkjes.', short: 'Stofzuigen', ev: 'dust', n: 5, can: (g, c) => c.dust.length >= 5 },
  { id: 'kachel', q: 'de kachel wil aansteken', tip: 'Ze heeft koude voeten. Er ligt hout in het houthok bij de containers.', short: 'Kachel aansteken', ev: 'stove', find: /Kachel|Hout pakken/, can: (g) => !g.state.stove && hour(g) > 16 },
];
// Regina is de vriendin van Frans: lief, droog, en ze heeft Patricia allang door
const THANKS = ['Dank je, schat! Daarom hou ik van je.', 'Kijk nou, mijn eigen klusheld. Kusje!', 'Wat lief! Vanavond mag jij kiezen wat we kijken. Bijna helemaal zelf.', 'En ik hoefde het maar één keer te vragen! Wie ben jij, en waar is Frans?', 'Heerlijk, lieverd. Ik zou zo weer voor je kiezen.', 'Zag je Patricia ook kijken? Ik wel. Zwaai maar even terug. Van een afstandje.'];
const OWN = { vuilnis: 'Dank je, schat! Het ruikt hier meteen een stuk frisser.', kippen: 'De dames zijn blij. En deze dame ook. Kusje!', afwas: 'Een man met afwashandschoenen... Ik kom zo even naast je staan.', bed: 'Netjes, hoor! Jammer, ik wilde er net weer in kruipen.', kachel: 'Heerlijk warm. Kom je naast me zitten?', ramen: 'Wat een mooi uitzicht! O, en het raam is ook schoon.', planten: 'De planten leven nog. Ik ben trots op je, lieverd.' };
const LATER = ['"Straks" is bij jou een rekbaar begrip, lieverd.', 'Straks. Ja hoor. Net als dat plankje in de gang.', 'Prima. Ik vraag het zo nog een keer. Reken maar.', 'Zucht. Dan zet ik vast een wekker voor je.'];
const NO = ['Nee? O. Oké. Er is niks, hoor.', 'Goed om te weten. De bank slaapt trouwens ook prima.', 'Prima. Dan vraag ik buurman Manny wel.', 'Nee?! Dan ga ik heel hard zuchten in de keuken.'];
const MADE_UP = ['Vooruit, ik vergeef het je. Kom hier, jij!', 'Zie je wel dat je het kunt! Ik was ook niet echt boos. Een beetje maar.', 'Goedgemaakt! Maar dat plankje in de gang, hè...'];
const pick = (l) => l[Math.floor(Math.random() * l.length)];
// na zoveel klusjes voor Regina gaat de studio open, en daarna komt er steeds iets bij
export const STUDIO_AT = 3, UNLOCK = { piano: 5, drums: 7, game: 9, bier: 11 };
const GIFT = { 3: 'Hier is de sleutel van de studio, schat. Je hebt hem verdiend!', 5: 'Ga maar lekker pianospelen, je hebt het verdiend.', 7: 'Je mag nu ook drummen. Denk je wel aan de buren?', 9: 'De gamekast is van het slot. Eén potje, hè?', 11: 'Vooruit, je mag nu ook een biertje tappen. Eentje!' };
export const COST = { later: 10, no: 20 }; // geluk: 20 is een heel hartje
const FIRST = 35, PAUSE = 50, SHOW = 14; // seconden: tot het eerste briefje, tussen twee briefjes, en hoelang het in beeld blijft

export class Regina {
  constructor(game) { this.g = game; this.wait = FIRST; this.show = 0; }
  get cur() { const r = this.g.state.regina; return r ? TASKS.find((t) => t.id === r.id) : null; }
  need(t) { return t.n || 1; }
  // rustig moment: geen menu, tekstvenster, minigame of klusje bezig
  _calm() { const g = this.g, h = g.hud; return g.phase === 'play' && !h._dlgOpen && !h.mini.game && !h._queue.length && !h.msgOpen() && g.busy <= 0 && !g._sleeping && !g._switching; }
  update(dt) {
    const g = this.g, calm = this._calm(); g.hud.regina(this.offer && calm ? this.offer : null, this.cur);
    if (!calm) return;
    if (this.offer) { this.show -= dt; if (this.show <= 0) this.accept(); return; }
    if (this.cur || hour(g) >= 22 || g.pat.busy) return; // Patricia is net aan de beurt
    this.wait -= dt; if (this.wait > 0) return;
    if (this.again && this.again.can(g, g.state.chores)) { this.offer = this.again; this.again = null; this.show = SHOW; g.sound.sfx('quest'); return; } // straks is nu
    const c = g.state.chores, list = TASKS.filter((t) => t.id !== this.last && t.can(g, c)); if (!list.length) { this.wait = PAUSE; return; }
    this.offer = list[Math.floor(Math.random() * list.length)]; this.last = this.offer.id; this.show = SHOW; g.sound.sfx('quest');
  }
  accept() { // ook als je het briefje laat hangen: dan staat het gewoon onder je opdracht
    const t = this.offer, g = this.g; if (!t) return; this.offer = null;
    if (!t.can(g, g.state.chores)) { this.wait = 10; return; }
    const made = t.make ? t.make(g, g.state.chores) : false; g.state.regina = { id: t.id, have: 0, made }; g._applyVisuals();
  }
  // uitstellen of weigeren kost geluk. Wat je verliest staat in state.sulk en krijg je terug als je daarna iets voor haar doet.
  _sulk(n, lines) {
    const g = this.g, s = g.state, lost = Math.min(s.happy, n); s.happy -= lost; s.sulk = (s.sulk || 0) + lost;
    g.sound.sfx('bad'); g.hud.ouch(); g.particles.push({ x: g.player.x, y: g.player.y - 36, vx: 0, vy: -12, t: 1.6, text: n > 10 ? '-1 ♥' : '-0,5 ♥', c: '#ff7088' });
    g.hud.msg(`Regina: ${pick(lines)}`, 3.5);
  }
  dismiss() { if (!this.offer) return; this.again = this.offer; this.offer = null; this.wait = PAUSE * 0.8; this._sulk(COST.later, LATER); }
  refuse() { if (!this.offer) return; this.offer = null; this.wait = PAUSE * 0.7; this._sulk(COST.no, NO); }
  drop() { // toch maar niet: wat Regina extra klaarzette verdwijnt weer
    const t = this.cur, r = this.g.state.regina; if (!t) return;
    if (r.made && t.undo) t.undo(this.g, this.g.state.chores); this.g.state.regina = null; this.wait = PAUSE * 0.7; this.g._applyVisuals(); this._sulk(COST.no, NO);
  }
  // ging je slapen terwijl ze nog boos was? Dan werd het de bank
  night() { const s = this.g.state, mad = s.sulk > 0; this.offer = this.again = null; s.regina = null; s.sulk = 0; return mad; }
  soon() { if (!this.cur && !this.offer) this.wait = Math.min(this.wait, 1.5); } // ze heeft meteen iets voor je
  weedy() { if (!this.offer && !this.cur) { this.again = TASKS.find((t) => t.id === 'onkruid'); this.wait = Math.min(this.wait, 6); } }
  ev(kind, n) {
    const g = this.g, s = g.state, t = this.cur;
    if (this.offer && this.offer.ev === kind) { this.offer = null; this.wait = 20; } // al gedaan voordat ze het vroeg
    if (this.again && this.again.ev === kind) this.again = null;
    if (!t || t.ev !== kind) return;
    s.regina.have += n; if (s.regina.have < this.need(t)) return;
    s.regina = null; s.coins += 10; const back = s.sulk || 0; s.happy = Math.min(100, s.happy + 3 + back); s.sulk = 0; this.wait = PAUSE; s.helped = (s.helped || 0) + 1; g._applyVisuals();
    const gift = GIFT[s.helped], next = Object.keys(GIFT).map(Number).find((n) => n > s.helped), what = { 3: 'mag je de studio in', 5: 'mag je pianospelen', 7: 'mag je drummen', 9: 'mag je gamen', 11: 'mag je een biertje tappen' }[next];
    g.hud.say(`Regina: ${back ? pick(MADE_UP) : OWN[t.id] && Math.random() < 0.5 ? OWN[t.id] : pick(THANKS)}\nJe krijgt ${back ? 'je hartjes terug en ' : ''}10 munten.${next && !gift ? `\nNog ${next - s.helped === 1 ? 'één klusje' : `${next - s.helped} klusjes`} en je mag ${what.replace('mag je ', '')}.` : ''}`); if (gift) { g.hud.say(`Regina: ${gift}`); g.sound.sfx('quest'); g._confetti(); } g._hearts(g.player.x, g.player.y - 34); g.prog.xp(8);
  }
}
