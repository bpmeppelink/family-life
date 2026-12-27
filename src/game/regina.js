// Regina: af en toe schuift er een briefje in beeld met iets kleins om te doen, zodat je nooit doelloos rondloopt.
// can = kan het nu, make = klaarzetten als het al gedaan was, undo = dat weer terugdraaien, find = waar het pijltje naar wijst.
const hour = (g) => g.state.time / 60;
export const TASKS = [
  { id: 'vuilnis', q: 'de vuilnis wil legen', tip: 'Pak de zak in de keuken en gooi hem in de grijze container bij de schuur.', short: 'Vuilnis legen', ev: 'trash', find: /Vuilniszak pakken|grijze container/, can: () => true,
    make: (g, c) => { if (c.trash !== 'none') return false; c.trash = 'full'; return true; }, undo: (g, c) => { if (c.trash === 'full') c.trash = 'none'; } },
  { id: 'onkruid', q: 'onkruid wil wieden', tip: 'Drie plukjes is genoeg, daarna krijg je koffie.', short: 'Onkruid wieden', ev: 'weed', n: 3, find: /Onkruid wieden/, can: () => true,
    make: (g, c) => { if (c.weeds.length >= 3) return false; c.weeds = c.weeds.concat(g._makeWeeds(3, g.state.day * 31 + Math.floor(g.state.time))); return true; } },
  { id: 'kippen', q: 'de kippen wil voeren', tip: 'Ze staan al te tokken bij de voerbak.', short: 'Kippen voeren', ev: 'feed', find: /Kippen voeren/, can: (g) => g.state.chickens.some(Boolean) && !g.state.fed },
  { id: 'afwas', q: 'de afwas wil doen', tip: 'De borden staan in de keuken. Zij kookte, dus eerlijk is eerlijk.', short: 'Afwassen', ev: 'dishes', find: /Afwassen/, can: () => true,
    make: (g, c) => { if (c.dishes) return false; c.dishes = true; return true; }, undo: (g, c) => { c.dishes = false; } },
  { id: 'eieren', q: 'de eieren wil rapen', tip: 'Kijk in het kippenhok.', short: 'Eieren rapen', ev: 'egg', find: /Eieren rapen/, can: (g) => g.state.eggs > 0 },
  { id: 'ramen', q: 'een raam wil lappen', tip: 'De vieze ramen zitten aan de tuinkant.', short: 'Raam lappen', ev: 'window', find: /Raam lappen/, can: (g, c) => Object.values(c.windows).some(Boolean) },
  { id: 'was', q: 'de was wil doen', tip: 'Eerst in de machine, daarna op het droogrek.', short: 'Was doen', ev: 'laundry', find: /^Was /, can: (g, c) => c.laundry === 'full' },
  { id: 'planten', q: 'de planten binnen water wil geven', tip: 'Eentje is al fijn. Pak je gieter.', short: 'Plant water geven', ev: 'plant2', find: /[Pp]lant.*water|water.*plant/, can: (g, c) => c.plants.length > 0 },
  { id: 'bed', q: 'het bed wil opmaken', tip: 'Jij lag er het laatst in, zegt ze. In de slaapkamer, links bovenin het huis.', short: 'Bed opmaken', ev: 'bed', find: /Bed opmaken/, can: (g, c) => c.bed },
  { id: 'stof', q: 'even wil stofzuigen', tip: 'Kies de stofzuiger en loop over vijf stofwolken.', short: 'Stofzuigen', ev: 'dust', n: 5, can: (g, c) => c.dust.length >= 5 },
  { id: 'kachel', q: 'de kachel wil aansteken', tip: 'Ze heeft koude voeten. Hout ligt in het houthok bij de containers.', short: 'Kachel aansteken', ev: 'stove', find: /Kachel|Hout pakken/, can: (g) => !g.state.stove && hour(g) > 16 },
];
// Regina is de vriendin van Frans: lief, droog, en ze heeft Patricia allang door
const THANKS = ['Dank je, schat! Daarom hou ik van je. Daarom ook.', 'Kijk nou, mijn eigen klusheld. Kusje!', 'Lief van je! Vanavond mag jij kiezen wat we kijken. Bijna helemaal zelf.', 'Zonder dat ik het twee keer hoefde te vragen. Wie ben jij en waar is Frans?', 'Heerlijk, lieverd. Ik zou je zo weer uitkiezen.', 'Zag je Patricia ook kijken? Ik wel. Zwaai maar even terug, van een afstandje.'];
const OWN = { vuilnis: 'Dank je, schat! Nu ruikt het hier weer naar ons.', kippen: 'De dames zijn blij. Deze dame ook. Kusje!', afwas: 'Een man met afwashandschoenen... Ik kom zo even bij je staan.', bed: 'Netjes opgemaakt! Zonde, want ik wilde er net weer in kruipen.', kachel: 'Heerlijk warm. Kom je naast me zitten?', ramen: 'Wat een uitzicht! O, en het raam is ook schoon.', planten: 'De planten leven nog, lieverd. Ik ben trots op je.' };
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
    if (this.cur || hour(g) >= 22) return;
    this.wait -= dt; if (this.wait > 0) return;
    const c = g.state.chores, list = TASKS.filter((t) => t.id !== this.last && t.can(g, c)); if (!list.length) { this.wait = PAUSE; return; }
    this.offer = list[Math.floor(Math.random() * list.length)]; this.last = this.offer.id; this.show = SHOW; g.sound.sfx('quest');
  }
  accept() { // ook als je het briefje laat hangen: dan staat het gewoon onder je opdracht
    const t = this.offer, g = this.g; if (!t) return; this.offer = null;
    if (!t.can(g, g.state.chores)) { this.wait = 10; return; }
    const made = t.make ? t.make(g, g.state.chores) : false; g.state.regina = { id: t.id, have: 0, made }; g._applyVisuals();
  }
  dismiss() { this.offer = null; this.wait = PAUSE * 1.5; }
  drop() { // toch maar niet: wat Regina extra klaarzette verdwijnt weer
    const t = this.cur, r = this.g.state.regina; if (!t) return;
    if (r.made && t.undo) t.undo(this.g, this.g.state.chores); this.g.state.regina = null; this.wait = PAUSE; this.g._applyVisuals();
  }
  ev(kind, n) {
    const g = this.g, s = g.state, t = this.cur;
    if (this.offer && this.offer.ev === kind) { this.offer = null; this.wait = 20; } // al gedaan voordat ze het vroeg
    if (!t || t.ev !== kind) return;
    s.regina.have += n; if (s.regina.have < this.need(t)) return;
    s.regina = null; s.coins += 10; s.happy = Math.min(100, s.happy + 3); this.wait = PAUSE;
    g.hud.say(`Regina: ${OWN[t.id] && Math.random() < 0.5 ? OWN[t.id] : THANKS[Math.floor(Math.random() * THANKS.length)]}\nJe krijgt 10 munten.`); g._hearts(g.player.x, g.player.y - 34); g.prog.xp(8);
  }
}
