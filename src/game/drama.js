// Grote, onverwachte gebeurtenissen: ongeveer een keer per week gebeurt er iets heftigs dat je niet zag aankomen.
// Je moet meteen kiezen of handelen, en wat je doet werkt dagen later nog door. Je kunt veel verliezen, maar het spel loopt nooit vast.
// Wat dorpsgenoten van je onthouden, staat per persoon in state.mem en is dus niet aan de oprit gebonden.
import { letterPic, PRIJS } from './brief.js';
import { thiefCard } from './inbreker.js';
import { churchNow } from './kerk.js';
import { PPM } from './pix.js';
import { SPOTS } from './garden.js';
import { HATCH, LUIK } from './pub.js';
import { fillWeedBed } from './weed.js';
import { stayAway, away } from './bezoek.js';
import { portrait } from './portraits.js';
import { SHORT as POL } from './politicusart.js';
import { SHORT as KWAME } from './kwameart.js';
import { agent, flame } from './dramaart.js';
import { SMALL, LATER_SMALL } from './klein.js';
import { ROOF_LATER } from './dak.js';
import { NACHT_LATER } from './nacht.js';
import './dramagames.js';

const TUIN = 0, FIRST = 5, GAP = 6, GAP2 = 9; // eerste dag, dagen rust ertussen, en in de tweede ronde
const HEDGE = [9.3, 25.0], COP = [12.9, 43.8], DOOR = SPOTS.shedDoor;
const FIRES = [[8.15, 42.15], [8.9, 42.3], [10.95, 42.25], [11.75, 42.15], [12.6, 42.3]];
export const THINGS = { drums: { name: 'drumstel', the: 'het drumstel', hem: 'het', at: 32 }, gitaar: { name: 'gitaar', the: 'de gitaar', hem: 'hem', at: 50 }, game: { name: 'gamekast', the: 'de gamekast', hem: 'hem', at: 16 } }; // at = bij zoveel seconden over is het verbrand
const REPAIR = 150;
const COPPER = 'Wiersma'; // de dorpsagent; zo heet ook zijn portret
const cap = (t) => t[0].toUpperCase() + t.slice(1), pick = (l) => l[Math.floor(Math.random() * l.length)];
const list = (l) => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} en ${l[l.length - 1]}`);

// wie kan de politie getipt hebben: twee aanwijzingen, en wat diegene zegt als je hem of haar terecht beschuldigt
const TIP = {
  Patricia: { clues: ['Sem: Ik heb agent Wiersma gesproken, Frans! De melder kan vanuit het raam in jouw tuin kijken, zei hij.', 'Sem: De agent liep de hele ochtend met de brief van de melder rond. Hij hield hem steeds onder zijn neus. En hij glimlachte.'],
    yes: 'Jij zei steeds nee tegen mij, schat. En een agent komt tenminste meteen. Hier, voor de schrik. Ik doe het niet meer.' },
  Henk: { clues: ['Sem: De agent zei dat de melder heel hard praatte, Frans. Hij moest de telefoon op zijn knie leggen.', 'Sem: Op het politiebureau ligt overal klei. Van de deur tot aan de balie. En weer terug.'],
    yes: 'Ja, dat was ik! Ik dacht dat het buitenlandse tomaten waren. Hier heb je wat geld, en nu praten we er nooit meer over.' },
  [POL]: { clues: ['Sem: De melder is aan de telefoon in slaap gevallen, zei de agent. Hij heeft een kwartier gewacht.', 'Sem: De melding was in drievoud ingevuld. Met een bijlage. En een bijlage bij de bijlage.'],
    yes: 'Ik wilde alleen melden dat er iets groeide. Groei is verandering, meneer Frans. Neemt u dit alstublieft aan. Ik heb er een formulier bij.' },
};
const KEY = { Henk: 'henk', [POL]: 'politicus', Anita: 'anita', Manny: 'manny', [KWAME]: 'kwame' };

const css = `#l2dr { position: absolute; left: 50%; top: 1.5vh; transform: translateX(-50%); display: none; max-width: min(56vw, calc(96vw - var(--u) * 184)); padding: calc(var(--u) * 1.5) calc(var(--u) * 6) calc(var(--u) * 2.5); background: #3c1420; border: var(--u) solid #f8d060; color: #fff4d8; font-size: calc(var(--u) * 11); line-height: 1.1; text-align: center; pointer-events: none; z-index: 3; }
#l2dr.show { display: block; } #l2dr .tb { height: calc(var(--u) * 3.5); margin-top: calc(var(--u) * 1.5); background: #1c0a12; } #l2dr .tb i { display: block; height: 100%; background: #f8b030; } #l2dr.snel .tb i { background: #ff5040; } #l2dr .tb.uit { display: none; }`;

export class Drama {
  constructor(game) { this.g = game; this.live = null; this.wait = 6; }
  get s() { const s = this.g.state; return (s.drama ||= { next: Math.max(FIRST, s.day + 1), klein: Math.max(3, s.day), done: [], later: [], kl: [] }); }
  get hot() { return !!this.live; } // er is nu iets aan de hand: de rest van het dorp houdt zich stil
  mount(ui) { const st = document.createElement('style'); st.textContent = css; document.head.append(st); this.el = document.createElement('div'); this.el.id = 'l2dr'; this.el.innerHTML = '<span></span><div class="tb"><i></i></div>'; ui.append(this.el); }

  // ---------- gereedschap voor de gebeurtenissen ----------
  ask(who, text, opts) { this.g.hud.menus.ask(text, opts, who && (/[:/]/.test(who) ? who : who === 'Frans' ? this.g.hud.menus.portrait() : portrait(who))); }
  scene(lines, opts, i = 0) { const [who, text] = lines[i]; this.ask(who, text, i < lines.length - 1 ? [{ label: 'Verder', fn: () => this.scene(lines, opts, i + 1) }] : opts); }
  say(text) { this.g.hud.say(text); }
  pay(n) { const s = this.g.state, d = n < 0 ? -Math.min(s.coins, -n) : n; s.coins += d; this.g.sound.sfx(d < 0 ? 'bad' : 'coin'); return Math.abs(d); }
  happy(n) { const s = this.g.state; s.happy = Math.max(0, Math.min(100, s.happy + n)); }
  // iemand onthoudt iets van Frans; je leest het terug in het Dorpsboek
  weet(who, text) { const s = this.g.state; (s.mem ||= {})[who] = [...((s.mem || {})[who] || []), [s.day, text]].slice(-6); }
  knows(id) { return (this.g.state.feit || {})[id]; }
  fact(id, v = 1) { (this.g.state.feit ||= {})[id] = v; }
  later(days, key, data = null) { this.s.later.push({ day: this.g.state.day + days, key, data }); }
  get calm() { const g = this.g; return g.regina._calm() && !g.under && !g.party.in && !g.party.show && !g.bell.waiting && !g.bell.away && !g.regina.offer && !g.pat.offer && !g.secret.busy; }
  ring(sound = 'app') { this.g.sound.sfx(sound); }
  begin(id, live) { this.s.bezig = id; this.live = live || { id }; this.g.regina.offer = null; this.g.pat.offer = null; }
  end(id) { // klaar: weer een paar dagen rust
    const d = this.s; d.done.push(id); d.bezig = null; d.next = this.g.state.day + (d.ronde ? GAP2 : GAP); this.live = null; this.wait = 8; this.g.saver.soon();
  }

  // ---------- elke tel ----------
  update(dt) {
    const g = this.g, s = g.state; if (this._st !== s) { this._st = s; this.live = null; this.undo(); this.visuals(); }
    this.bar(); if (g._sleeping || g._switching) return;
    if (this.live) { if (this.live.update && !g.hud._dlgOpen && !g.hud.mini.game) this.live.update(dt); return; }
    if (!this.calm || s.quest.i < 1) return; this.wait -= dt; if (this.wait > 0) return; this.wait = 1.5; g.saver.now(); // sluit je af tijdens wat er nu komt, dan begin je hier weer
    const d = this.s, h = s.time / 60, i = d.later.findIndex((q) => q.day <= s.day);
    if (i >= 0 && h >= 7 && h < 22) { const q = d.later.splice(i, 1)[0], f = LATER[q.key]; this.wait = 14; if (f) f(this, q.data); g.saver.soon(); return; }
    if (g.dak.beat()) { this.wait = 14; return; }
    if (g.handel.inval && !(d.brief && !d.brief.klaar) && EVENTS.inval.can(g, this) && EVENTS.inval.when(g, h)) { this.raid(); return; } // te veel verkocht (handel.js)
    if (s.day >= d.next && !(d.brief && !d.brief.klaar)) { const e = this.choose(); if (e && EVENTS[e].when(g, h)) { EVENTS[e].start(this); return; } }
    if (s.day >= d.klein && s.day !== d.next && h >= 8 && h < 19) this.small();
  }
  // welke komt er nu? Vaste volgorde; wat (nog) niet kan, schuift door
  choose() {
    const d = this.s, can = (id) => !d.done.includes(id) && EVENTS[id].can(this.g, this); let id = ORDER.find(can);
    if (!id && ORDER.filter((q) => EVENTS[q].again).every((q) => d.done.includes(q))) { d.ronde = 1; d.done = d.done.filter((q) => !EVENTS[q].again); id = ORDER.find(can); }
    return id;
  }
  small() {
    const d = this.s, s = this.g.state; let l = SMALL.filter((q) => !d.kl.includes(q.id) && q.can(this.g, this)); if (!l.length) { d.kl = d.kl.filter((id) => SMALL.find((q) => q.id === id && q.once)); l = SMALL.filter((q) => !d.kl.includes(q.id) && q.can(this.g, this)); }
    d.klein = s.day + 2; if (!l.length) return; const q = pick(l); d.kl.push(q.id); this.wait = 14; this.ring(); q.start(this); this.g.saver.soon();
  }
  // het spel werd midden in een gebeurtenis gesloten: zet alles terug, dan begint hij straks opnieuw
  undo() { const d = this.s; d.bezig = null; this.putBack(); if (this.gone('gitaar') === 'kwijt' && !d.later.some((q) => q.key === 'gitaar')) this.later(1, 'gitaar'); }
  night() { this.live = null; const c = this.s.brief; if (c && !c.klaar) this.letterIgnored(); }
  // ’s nachts breekt er iemand in; geeft true terug als het slapen even moet wachten
  sleep(done) {
    const d = this.s, s = this.g.state; if (this.hot || (d.brief && !d.brief.klaar) || s.day < d.next || this.choose() !== 'inbraak' || !EVENTS.inbraak.can(this.g, this)) return false;
    this.burglar(done); return true;
  }
  bar() {
    const l = this.live, txt = l && l.text ? l.text(this) : '', el = this.el; if (!el) return;
    if (txt !== this._txt) { this._txt = txt; el.classList.toggle('show', !!txt); el.firstChild.textContent = txt; }
    const has = !!(l && l.max); if (has !== this._has) { this._has = has; el.lastChild.classList.toggle('uit', !has); } if (has) { el.lastChild.firstChild.style.width = `${Math.max(0, (l.left / l.max) * 100)}%`; el.classList.toggle('snel', l.left < 15); }
  }
  get finds() { // waar de pijlen naar wijzen
    const l = this.live, b = this.s.brief, h = this.g.state.time / 60; return l && l.finds ? l.finds() : b && !b.klaar && (h >= 21.5 || h > 8) ? [/^(Geld onder de perenboom|Op de loer liggen)/] : [];
  }
  actions(add) {
    const g = this.g, s = g.state, l = this.live, b = this.s.brief; if (l && l.actions) l.actions(add);
    if (b && !b.klaar && !l) { const late = s.time >= 21.5 * 60; add(TUIN, SPOTS.pear, 1.3, late ? 'Op de loer liggen' : 'Geld onder de perenboom', () => this.pear(late), 'hand', true); }
  }
  actors() {
    const l = this.live, t = this.g.t, out = []; if (this.g.floorIdx !== TUIN) return out;
    if (l && l.cop) { const I = this.cop ||= { sta: agent(), praat: agent({ talk: true }) }, im = Math.floor(t * 6) % 3 ? I.sta : I.praat, x = Math.round(COP[0] * PPM) - 8, y = Math.round(COP[1] * PPM) - im.height; out.push({ base: COP[1] * PPM, z: 1, sh: { img: im, x, y }, drawFn: (c, cx, cy) => c.drawImage(im, x - cx, y - cy) }); }
    if (l && l.fires) { const F = this.fl ||= [0, 1, 2, 3].map((f) => [flame(f, false), flame(f, true)]); l.fires.forEach((hp, i) => { if (hp <= 0) return; const im = F[(Math.floor(t * 9) + i) % 4][hp > 1 ? 1 : 0], x = Math.round(FIRES[i][0] * PPM) - 9, y = Math.round(FIRES[i][1] * PPM) - 27; out.push({ base: FIRES[i][1] * PPM + 6, z: 1, drawFn: (c, cx, cy) => c.drawImage(im, x - cx, y - cy) }); }); }
    return out;
  }
  get lamps() { const l = this.live; return l && l.fires ? l.fires.map((hp, i) => (hp > 0 ? [FIRES[i][0] * PPM, (FIRES[i][1] - 0.6) * PPM] : null)).filter(Boolean) : []; }

  // ================= de inval =================
  weeds() { return [...this.g.farm.tiles.values()].filter((t) => t.crop === 'wiet'); }
  raid() {
    const g = this.g, s = g.state; this.begin('inval', null); this.ring('bel');
    const L = this.live = { id: 'inval', arm: [], bag: 0, left: 60, max: 60, hidden: null, on: false };
    L.text = () => (L.on && !L.cop ? (L.arm.length ? `Verstop de wiet! Nog ${Math.ceil(L.left)} tellen` : this.weeds().length ? `De politie komt! Trek de planten eruit: nog ${this.weeds().length}` : `Hij is er bijna: ${Math.ceil(L.left)} tellen`) : '');
    L.finds = () => (L.cop ? [] : this.weeds().length ? [/^Wietplant eruit trekken/] : L.arm.length ? [/^Wiet verstoppen/] : []);
    L.update = (dt) => {
      if (!L.on) return; if (L.cop) { if ((L.wait -= dt) <= 0) this.cops(); return; }
      L.left -= dt; if (!this.weeds().length && !L.arm.length) L.left = Math.min(L.left, 5); const n = Math.ceil(L.left); if (n !== L.n) { L.n = n; if (n <= 10) g.sound.sfx('type'); } if (L.left <= 0) { L.cop = true; L.wait = 0.8; g._goTo(TUIN, 11.6, 43.8, 'right'); this.ring('bel'); }
    };
    L.actions = (add) => {
      if (!L.on || L.cop) return;
      for (const t of this.weeds()) add(TUIN, [t.tx + 0.5, t.ty + 0.4], 1.5, 'Wietplant eruit trekken', () => g._work(0.55, 'hoe', 'hand', () => { L.arm.push({ ...t }); t.crop = null; t.age = 0; for (let i = 0; i < 8; i++) g.particles.push({ x: t.tx * PPM + 8, y: t.ty * PPM, vx: (Math.random() - 0.5) * 50, vy: -30 - Math.random() * 30, t: 0.6, c: i % 2 ? '#58a838' : '#6c4428' }); }), 'hand', true);
      if (!L.arm.length) return; const hide = (where, line) => () => g._work(0.7, 'dust', 'hand', () => { this.stash(L, where); g.hud.msg(line, 2.5); });
      add(TUIN, DOOR, 1.3, 'Wiet verstoppen in de schuur', hide('schuur', 'Achter het drumstel. Ruikt niemand. Hopelijk.'), 'hand', true);
      if (s.gnome && s.gnome.pub) add(s.gnome.open ? TUIN : 3, s.gnome.open ? HATCH : LUIK, 1.2, 'Wiet verstoppen onder het luik', hide('luik', 'Toon: Geef maar hier. En doe het luik dicht, het tocht.'), 'hand', true);
      add(TUIN, HEDGE, 1.3, 'Wiet verstoppen bij Patricia', hide('patricia', 'Patricia: Gooi maar over de schutting, schat. Ik vraag er later wel iets voor terug.'), 'hand', true);
    };
    this.ask('Sem', 'Frans! De politieauto staat bij de kerk. Agent Wiersma vroeg waar jij woont. En hij vroeg naar je planten!', [
      { label: 'Hoeveel tijd heb ik?', fn: () => this.ask('Sem', 'Eén minuut. Ik heb hem de verkeerde kant op gestuurd. Trek ze eruit en verstop ze! In de schuur zoekt hij vast ook.', [{ label: 'Rennen!', fn: () => { L.on = true; } }]) }]);
  }
  stash(L, where) { const d = this.s, s = this.g.state; (d.stash ||= []).push(...L.arm); if (s.bag.wiet) { d.stashBag = (d.stashBag || 0) + s.bag.wiet; delete s.bag.wiet; } L.arm = []; L.hidden = [...new Set([...(L.hidden || []), where])]; this.g.saver.soon(); }
  putBack() { // de planten gaan terug in de grond, even groot als ze waren
    const d = this.s, s = this.g.state; for (const t of d.stash || []) this.g.farm.tiles.set(this.g.farm.key(t.tx, t.ty), t); if (d.stashBag) s.bag.wiet = (s.bag.wiet || 0) + d.stashBag; d.stash = null; d.stashBag = 0;
  }
  cops() {
    const g = this.g, s = g.state, L = this.live, left = this.weeds(), n = left.length + L.arm.length, H = L.hidden || []; L.wait = 1e9;
    const caught = (k, where) => { const zakjes = (s.bag.wiet || 0) + (where === 'schuur' ? this.s.stashBag || 0 : 0), fine = Math.min(s.coins, Math.min(200, 50 * k)); this.pay(-fine); this.happy(-15); s.kaal = s.day + 4; this.later(4, 'stekjes'); if (where === 'schuur') { this.s.stash = null; this.s.stashBag = 0; } delete s.bag.wiet; for (const t of left) { t.crop = null; t.age = 0; } L.arm = [];
      this.fact('inval', 'betrapt'); this.weet('Ingrid', 'Er stond een politieauto op je oprit.'); this.scene([[COPPER, `${where === 'schuur' ? 'Achter het drumstel. Creatief.' : 'Dit zijn dus geen tomaten.'} ${k === 1 ? 'Deze plant gaat' : `Deze ${k} planten gaan`} mee${zakjes ? `, met ${zakjes === 1 ? 'het zakje' : `de ${zakjes} zakjes`} uit uw rugzak` : ''}. Dat kost u ${fine} munten.`], ['Ingrid', 'Frans, het staat al in de dorpsapp. Met foto. Je kijkt er wel heel zielig op.']], [{ label: 'Dit was verraad', fn: () => this.raidDone(H) }]); };
    const clean = () => { this.fact('inval', 'vrij'); this.happy(12); g._gain(15); this.ask(COPPER, 'Dan was het een valse tip. Goedemiddag, meneer Frans. Mooie tomaten, trouwens.', [{ label: 'Dag, agent', fn: () => { g.sound.sfx('quest'); this.raidDone(H); this.say('Je zet de planten weer terug in de grond. Je handen trillen nog een beetje.'); } }]); };
    const search = () => {
      if (n) return caught(n);
      if (H.includes('schuur')) return this.ask(COPPER, 'Wat ruik ik daar in die schuur? Hij kijkt naar zijn schoenen. Ze zijn splinternieuw en glimmen als een spiegel.', [
        { label: 'Verse kippenmest', fn: () => this.ask(COPPER, 'Kippenmest? Eh... dan geloof ik het wel. Ik kijk hier vandaan. Ziet er goed uit.', [{ label: 'Pfoe', fn: clean }]) }, { label: 'Dat is buurman Manny', fn: () => this.ask(COPPER, 'Die ken ik. Die ruikt precies zo. En dáárom ga ik even kijken.', [{ label: 'O nee', fn: () => caught((this.s.stash || []).length || 1, 'schuur') }]) }, { label: 'Ik ruik niks', fn: () => caught((this.s.stash || []).length || 1, 'schuur') }]);
      if (H.includes('luik')) return this.ask(COPPER, 'Hoorde ik daar iemand lachen? Onder de grond?', [{ label: 'Dat is mijn maag', fn: () => this.ask(COPPER, 'U moet eens wat eten, meneer.', [{ label: 'Doe ik', fn: clean }]) }, { label: 'Dat zijn de kabouters', fn: () => this.ask(COPPER, 'Kabouters. Ik schrijf op: meneer werkt goed mee, maar is moe.', [{ label: 'Klopt', fn: clean }]) }]);
      if (H.includes('patricia')) return this.scene([['Patricia', 'Agent Wiersma! Wat staat die pet je goed. Mag ik hem eens passen? De rest mag ook.'], [COPPER, 'Eh. Mevrouw. Ik ben in functie. Meneer Frans, ik zie dat hier alles in orde is.']], [{ label: 'Bedankt, Patricia', fn: clean }]);
      return clean();
    };
    this.ask(COPPER, 'Meneer Frans? Wiersma, politie. Wij kregen een tip. Er zouden hier bijzondere planten staan.', [{ label: 'Kijkt u gerust rond', fn: search }, { label: 'Koffie, agent?', fn: () => this.ask(COPPER, 'Lekker, zwart graag. Maar ik kijk eerst even rond.', [{ label: 'Natuurlijk', fn: search }]) }]);
  }
  raidDone(H) {
    const g = this.g, s = g.state, who = s.secret.no >= 2 ? 'Patricia' : (s.politicus || {}).met && Math.random() < 0.5 ? POL : (s.henk || {}).met ? 'Henk' : 'Patricia';
    this.putBack(); if ((H || []).includes('patricia')) { this.weet('Patricia', 'Zij verstopte jouw planten. Dat kost je nog iets.'); this.later(2, 'schuld'); g.secret.add(5); }
    this.s.tip = { who, n: 0 }; this.later(1, 'tip'); this.later(2, 'tip'); this.later(3, 'wie'); this.end('inval'); g.handel.naInval(); g._applyVisuals();
  }

  // ================= de afperser =================
  note(text, opts) { this.g.hud.menus.ask(text, opts, letterPic(this.s.brief), 'brief'); } // de dreigbrief groot in beeld
  letter(n, second) { // weet de afperser van de kroeg, dan gaat de brief daarover, en anders over Patricia
    const g = this.g; this.s.brief = { n, second, pat: second ? second.pat : !(g.state.gnome || {}).pub, day: g.state.day }; this.ring('bel');
    this.note(second ? 'Weer een envelop op de mat.' : 'Er ligt een envelop op de mat. Zonder afzender.', [
      { label: 'O jee', fn: () => { this.say('Je kunt betalen: leg het geld onder de perenboom.\nJe kunt ook na half tien vanavond op de loer gaan liggen. Of je doet niks, en dan zie je wel.'); g.saver.soon(); } }]);
  }
  pear(late) {
    const g = this.g, s = g.state, b = this.s.brief; if (late) { this.ask(null, 'Je kruipt in de struik naast de perenboom. Er ligt een lege envelop klaar als lokaas.', [{ label: 'Wachten...', fn: () => g.hud.mini.play('loer', (r) => (r ? this.unmask() : this.escaped()), { who: 'anita' }) }, { label: 'Toch niet' }]); return; }
    if (s.coins < b.n) { g.sound.sfx('bad'); g.hud.msg(`Je hebt maar ${s.coins} munten. Vanavond op de loer liggen kan ook, vanaf half tien.`, 4); return; }
    this.note(`Leg je echt ${b.n} munten onder de boom?`, [{ label: 'Betalen', fn: () => { this.pay(-b.n); b.klaar = 1; this.s.kwijt = (this.s.kwijt || 0) + b.n; s.dakpot = (s.dakpot || 0) + b.n; g.hud.msg('Je legt de envelop neer en loopt fluitend weg. Niemand gezien.', 3); if (b.second) this.later(2, 'gulleGever'); else this.later(3, 'brief2', { n: Math.round((b.n * 1.5) / 10) * 10, pat: b.pat }); this.end('chantage'); } }, { label: 'Nog niet' }]);
  }
  escaped() {
    const b = this.s.brief, g = this.g; if (!b.weg) { b.weg = 1; b.n = Math.round((b.n * 1.25) / 10) * 10; g.state.time = Math.max(g.state.time, Math.min(25 * 60, g.state.time + 60)); b.day = g.state.day + 1; g.saver.soon(); this.note('De dader is weg. Aan de boom hangen een draadje roze wol en een nieuwe brief.', [{ label: 'Morgenavond weer', fn: () => this.say(`De prijs is nu ${b.n} munten. Betalen kan, en morgenavond weer op de loer liggen ook.`) }]); return; }
    this.say('Weer mis. Aan de overkant van de heg gaat zachtjes een deur dicht.'); this.letterIgnored();
  }
  letterIgnored() { // niet betaald en niet gepakt
    const g = this.g, s = g.state, b = this.s.brief; if (b.day > s.day) return; b.klaar = 1; this.weet('Ingrid', b.pat ? 'Zij kreeg een foto zonder afzender.' : 'Zij hoorde van de kuilen in de tuin.');
    if (b.pat) this.later(1, 'foto'); else this.later(1, 'kuilen'); if (this.s.bezig === 'chantage' || !this.s.done.includes('chantage')) this.end('chantage');
  }
  unmask() {
    const g = this.g, s = g.state, b = this.s.brief, back = this.s.kwijt || 0; b.klaar = 1; g.state.time = Math.min(25.4 * 60, g.state.time + 40); this.fact('anita', 'ontmaskerd');
    const done = () => { this.s.kwijt = 0; if (!this.s.done.includes('chantage')) this.end('chantage'); g.saver.soon(); };
    this.scene([['Anita', 'O hemel, mijn hart! Frans! Niet schijnen, ik heb mijn ochtendjas aan.'], ['Frans', 'Anita?! Was jij dat? Met die krantenletters?'], ['Anita', 'Het is voor het dak van de kerk, lieverd. Het regent op het orgel. Ik vroeg het overal netjes, en ik kreeg vier munten en een knoop.']], [
      { label: 'Ik zwijg als het graf', fn: () => { this.fact('anita', 'vriend'); this.weet('Anita', 'Jij hield haar geheim voor je. Dat vergeet ze nooit.'); g.secret.add(-25); s.coins += back; s.dakpot = Math.max(0, (s.dakpot || 0) - back); this.ask('Anita', `Dank je, lieverd. ${back ? `Hier is je geld terug, ${back} munten. ` : ''}Als Ingrid ooit vraagt waar je was: bij mij, aan de koffie.`, [{ label: 'Afgesproken', fn: done }]); } },
      { label: 'Hou het geld, voor het dak', fn: () => { const gift = back || Math.min(s.coins, 50); if (!back) { this.pay(-gift); s.dakpot = (s.dakpot || 0) + gift; } this.fact('anita', 'vriend'); this.happy(10); this.weet('Anita', 'Jij gaf geld voor het dak, ook na die brief.'); g.secret.add(-25); this.ask('Anita', 'Jij bent een beter mens dan ik, Frans. En ik zing in het koor! Van mij hoort Ingrid nooit iets.', [{ label: 'Slaap lekker, Anita', fn: done }]); } },
      { label: 'Dit hoort het hele dorp', fn: () => { this.fact('anita', 'vijand'); this.weet('Anita', 'Jij vertelde het hele dorp van haar brieven.'); stayAway(s, 'anita', 7); s.coins += back; s.dakpot = Math.max(0, (s.dakpot || 0) - back); if (b.pat) g.secret.add(20); this.ask('Anita', `Dan vertel ik ook alles wat ik gezien heb. En ik zit al dertig jaar bij dat raam, Frans.`, [{ label: 'Eh...', fn: () => { this.say('Anita komt een week niet naar de band. De hele straat fluistert.'); done(); } }]); } }]);
  }

  // ================= de inbraak =================
  burglar(done) {
    const g = this.g, s = g.state; this.begin('inbraak'); this.ring('klok'); const go = () => { this.end('inbraak'); g._sleeping = false; done(); };
    const loot = (part) => { const n = Math.min(200, Math.round(s.coins * 0.4 * part)); this.pay(-n); s.inbraak = { n, day: s.day }; return n; }, guitar = () => { if (!(s.kwijt || {}).gitaar && !(s.kapot || {}).gitaar) { (s.kwijt ||= {}).gitaar = 1; this.later(4, 'gitaar'); this.visuals(); return true; } return false; };
    const lost = (part, text, pose = 'zij') => { const n = loot(part), git = part === 1 && guitar(); this.happy(-12); this.ask(thiefCard(pose), `${text}<br>Je bent ${n} munten kwijt${git ? ' en je rode gitaar is weg' : ''}.`, [{ label: 'Terug naar bed', fn: go }]); };
    this.scene([[thiefCard('schuin'), 'Drie uur ’s nachts. In de kamer breekt glas.<br>Er is iemand in huis.'], [thiefCard('achter'), 'Je hoort laatjes opengaan. Onder het bed ligt je koekenpan. Waarom eigenlijk?']], [
      { label: 'Erop af met de pan', fn: () => g.hud.mini.play('sluip', (r) => {
        if (!r) return lost(0.5, 'Hij springt door het raam en laat de helft vallen.');
        this.scene([[thiefCard('uithaal'), 'De koevoet klettert op de vloer. Hij grijpt naar zijn hoofd. Dan trekt hij langzaam zijn capuchon af.'], [null, 'Er zit een jongen onder van een jaar of twintig, van heel ergens anders. Hij huilt. "Ik heb twee dagen niks gegeten, meneer."']], [
          { label: 'Ga zitten, ik maak soep', fn: () => { this.happy(8); this.fact('inbreker', 'soep'); this.later(5, 'pakje'); this.ask(null, 'Hij eet drie borden. Daarna veegt hij het glas op en zet hij alles terug. Zelfs rechter dan het stond.', [{ label: 'Welterusten', fn: go }]); } },
          { label: 'Ik bel de politie', fn: () => { this.pay(75); this.fact('inbreker', 'politie'); this.ask(COPPER, s.feit.inval ? 'Meneer Frans! Nu heeft ú eens iemand gepakt. Goed werk. Hier is een beloning van 75 munten.' : 'Met een koekenpan? Goed werk, meneer. Hier is een beloning van 75 munten.', [{ label: 'Graag gedaan', fn: go }]); } }]);
      }) },
      { label: 'Doen alsof je slaapt', fn: () => lost(1, 'Je knijpt je ogen dicht en snurkt zo echt mogelijk. Een half uur later is het stil.', 'voor') },
      { label: 'De politie bellen', fn: () => (this.knows('inval') === 'betrapt' ? lost(1, '"O, ú weer," zegt agent Wiersma. "Van die tomaten." Als hij eindelijk komt, is de inbreker al lang weg.') : lost(0.4, 'De politie is er na twintig minuten. De inbreker was er na negentien weg.')) }]);
  }

  // ================= brand =================
  fire() {
    const g = this.g, s = g.state, friend = this.knows('henk') === 'vriend'; this.begin('brand', null); this.ring('klok'); s.water = Math.min(s.water, 6);
    const L = this.live = { id: 'brand', on: false, left: 80, max: 80, fires: friend ? [2, 0, 2, 0, 2] : [2, 2, 2, 2, 2], saved: {}, burnt: {}, grow: 9, smoke: 0, talked: !friend }; const busy = () => L.fires.some((q) => q > 0), had = (k) => !(s.kwijt || {})[k] && !(s.kapot || {})[k];
    const rest = () => Object.keys(THINGS).filter((k) => had(k) && !L.saved[k] && !L.burnt[k]);
    L.text = () => (L.on ? (s.water < 3 ? 'Water op! Vul de gieter bij de regenton' : `Blus de schuur! Water: ${s.water}`) : '');
    L.finds = () => (!L.on ? [] : s.water < 3 ? [/^Gieter vullen/] : [/^Blussen/]);
    L.update = (dt) => {
      if (!L.on) return; L.left -= dt; L.grow -= dt * (g.weather.raining ? 0.5 : 1); L.smoke -= dt; if (L.smoke <= 0) { L.smoke = 0.12; const f = FIRES[Math.floor(Math.random() * 5)]; g.particles.push({ x: f[0] * PPM + (Math.random() - 0.5) * 12, y: (f[1] - 1.6) * PPM, vx: 6 + Math.random() * 6, vy: -46 - Math.random() * 20, t: 1.3, c: pick(['#58505c', '#78707c', '#3c3444', '#f8a030']) }); }
      if (L.grow <= 0) { L.grow = 9; const i = L.fires.findIndex((q, k) => q === 1 || (q <= 0 && (L.fires[k - 1] > 1 || L.fires[k + 1] > 1))); if (i >= 0) L.fires[i] = Math.min(2, Math.max(0, L.fires[i]) + 1); }
      for (const k of rest()) if (L.left < THINGS[k].at) { L.burnt[k] = 1; g.sound.sfx('hoe'); g.hud.msg(`Binnen kraakt iets. Dat was ${THINGS[k].the}.`, 2); }
      if (!busy()) this.fireDone(true); else if (L.left <= 0) this.fireDone(false);
    };
    L.actions = (add) => {
      if (!L.on) return; L.fires.forEach((hp, i) => { if (hp > 0 && s.water >= 3) add(TUIN, FIRES[i], 1.35, 'Blussen', () => { s.water -= 3; g._work(0.5, 'water', 'can', () => { L.fires[i]--; for (let k = 0; k < 14; k++) g.particles.push({ x: FIRES[i][0] * PPM + (Math.random() - 0.5) * 18, y: FIRES[i][1] * PPM - 10, vx: (Math.random() - 0.5) * 50, vy: -30 - Math.random() * 40, t: 0.7, c: k % 2 ? '#b8e4ff' : '#ffffff' }); g.sound.sfx('sizzle'); }); }, 'can', true); });
      const r = rest(); if (r.length) add(TUIN, DOOR, 1.0, `Naar binnen: ${THINGS[r[0]].name} redden`, () => this.ask(null, 'Er hangt dikke rook. Je kunt één ding tegelijk pakken.', [...r.map((k) => ({ label: `${cap(THINGS[k].name)} redden`, fn: () => g._work(2.6, 'dust', 'hand', () => { if (L.burnt[k]) return; L.saved[k] = 1; g.sound.sfx('done'); g.hud.msg(`Je sleept ${THINGS[k].the} naar buiten!`, 1.8); }) })), { label: 'Snel weer weg' }]), 'hand', s.water < 3 || !L.fires.some((q, i) => q > 0 && Math.hypot(FIRES[i][0] * PPM - g.player.x, FIRES[i][1] * PPM - g.player.y) < 20));
      if (s.water < g.maxWater) add(TUIN, SPOTS.barrel, 1.2, 'Gieter vullen', () => { s.water = g.maxWater; g.sound.sfx('water'); }, 'can', true);
    };
    this.ask('Anita', `Frans! Er komt rook uit je schuur! Er zitten vlammen onder de deur!${friend ? ' Henk rent er al heen met een emmer.' : ''}`, [{ label: 'De studio!', fn: () => { L.on = true; if (g.floorIdx !== TUIN) g._goTo(TUIN, 12.6, 38.9, 'down'); g.hud.msg('Blus de vlammen. Of red eerst je spullen, via de deur van de schuur!', 4); if (friend) this.say('Boer Henk: Ik heb er al twee uit! Pak jij de rest, import!'); } }]);
  }
  fireDone(out) {
    const g = this.g, s = g.state, L = this.live, lost = Object.keys(L.burnt), left = Object.keys(THINGS).filter((k) => !L.saved[k] && !L.burnt[k] && !(s.kwijt || {})[k] && !(s.kapot || {})[k]); if (!out) lost.push(...left); L.on = false; L.fires = [0, 0, 0, 0, 0]; for (const k of lost) (s.kapot ||= {})[k] = 1;
    s.energy = Math.max(5, s.energy - 20); this.happy(lost.length ? -6 * lost.length : 15); if (out) g._gain(20); this.visuals(); const kw = (s.kwame || {}).met && lost.length; this.fact('brand', s.day); if (kw) this.later(2, 'kwameMaakt', pick(lost)); this.later(1, 'oorzaak');
    const text = `${out ? 'Het vuur is uit! Je hele gezicht is zwart, maar de schuur staat er nog.' : 'De brandweer rijdt de oprit op en spuit het laatste vuur uit. En ook jou.'}<br>${lost.length ? `Verbrand: ${list(lost.map((k) => THINGS[k].the))}. In de studio kun je dat laten maken.` : 'En al je spullen zijn gered!'}`;
    this.ask(null, text, [{ label: lost.length ? 'Wat een avond' : 'Gelukt!', fn: () => { if (!lost.length) { g._confetti(); g.sound.sfx('quest'); } this.end('brand'); } }]);
  }
  repair(k) { // in de studio
    const g = this.g, s = g.state; if (s.coins < REPAIR) { g.sound.sfx('bad'); g.hud.msg(`${cap(THINGS[k].the)} is verbrand. Laten maken kost ${REPAIR} munten.`, 3); return; }
    this.ask(null, `${cap(THINGS[k].the)} is verbrand. Wil je ${THINGS[k].hem} laten maken voor ${REPAIR} munten?`, [{ label: 'Laten maken', fn: () => { this.pay(-REPAIR); this.fix(k); g.hud.msg('Zo goed als nieuw!', 2); } }, { label: 'Nog niet' }]);
  }
  fix(k) { const s = this.g.state; if (s.kapot) delete s.kapot[k]; this.visuals(); this.g.saver.soon(); }
  gone(k) { const s = this.g.state; return (s.kapot || {})[k] ? 'kapot' : (s.kwijt || {})[k] ? 'kwijt' : null; }
  visuals() { const E = this.g.studioThings; if (!E) return; for (const k of Object.keys(THINGS)) { const e = E[k]; if (!e) continue; const st = this.gone(k); if (k !== 'game') e.img = st === 'kapot' ? burnt(e) : e.orig ||= e.img; else e.burnt = st === 'kapot'; e.alpha = st === 'kwijt' ? 0 : 1; } }

  burntGame(im) { return burnt({ img: im }); }

  // ================= Henk is weg =================
  missing() {
    const g = this.g, s = g.state; this.begin('henk'); this.ring('bel'); const ally = this.knows('anita') === 'vriend';
    const fail = (text) => { this.fact('henk', 'laten liggen'); this.weet('Henk', 'Jij hebt hem niet gevonden. Hij lag een week in het ziekenhuis.'); stayAway(s, 'henk', 8); for (const k of ['pastoor', 'politicus', 'activist', 'kwame']) stayAway(s, k, 4); this.happy(-15); this.later(1, 'verhoor'); this.later(8, 'henkTerug'); this.ask('Anita', text, [{ label: 'O nee', fn: () => { this.say('In het dorp groet niemand je meer. Ze denken dat jij er iets mee te maken hebt.'); this.end('henk'); } }]); };
    const search = (sec) => g.hud.mini.play('zoek', (r) => {
      s.time = Math.max(s.time, Math.min(25 * 60, s.time + 90)); s.energy = Math.max(5, s.energy - 20); if (!r) return fail('De buren hebben hem gevonden, om vijf uur vanmorgen. Hij ligt in het ziekenhuis, Frans. Hij riep steeds jouw naam.');
      this.fact('henk', 'vriend'); this.weet('Henk', 'Jij haalde hem uit de sloot, midden in de nacht.'); this.happy(15); g._gain(25); this.later(2, 'henkHout');
      this.scene([['Henk', 'Import! Jij! Drie uur lig ik hier al! Ik wilde een zwaan redden, en toen redde die zwaan zichzelf.'], ['Frans', 'Geef me je hand, Henk. Kun je staan?'], ['Henk', 'Ik heb niet gehuild. Dat was slootwater. En als jij ooit iets nodig hebt, Frans... dan sta ik er. Zeg het tegen niemand.']], [{ label: 'Kom, naar huis', fn: () => { g.sound.sfx('quest'); this.end('henk'); } }]);
    }, { sec });
    const where = () => this.ask(null, 'Het waait hard en het is pikdonker. De motor van de trekker loopt nog. In de klei staan sporen van één laars. Waar zoek je?', [{ label: 'Langs de sloot', fn: () => search(50) }, { label: 'Bij de kerk', fn: () => this.ask(churchNow(this.g.state), 'De kerk is leeg. Dat kost je kostbare tijd. Dan drijft er iets door de sloot: zijn hoed!', [{ label: 'Terug naar de sloot!', fn: () => search(36) }]) }, { label: 'Bij hem thuis', fn: () => this.ask(null, 'Alleen de kat is thuis. Die kijkt naar de sloot. Al die tijd al.', [{ label: 'De sloot!', fn: () => search(36) }]) }]);
    this.scene([['Anita', `Frans, ${ally ? 'lieverd, ik bel jou als eerste. De' : 'de'} trekker van Henk ligt in de sloot. De motor loopt nog. Maar Henk zit er niet in!`], ['Anita', 'Jij hebt hem het laatst gesproken, zegt iedereen. Straks wordt het min twee.']], [{ label: 'Ik ga zoeken!', fn: where }, { label: 'Hij duikt wel weer op', fn: () => fail('Ze hebben hem gevonden, Frans. Om vijf uur vanmorgen, met zijn hoofd net boven water. Hij ligt in het ziekenhuis.') }]);
  }
}

const cache = new Map();
function burnt(e) { // zwartgeblakerd
  const im = e.orig ||= e.img; if (im.leeg) return im; if (cache.has(im)) return cache.get(im); const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d'); x.drawImage(im, 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(20,16,20,0.78)'; x.fillRect(0, 0, c.width, c.height);
  x.fillStyle = '#c85020'; for (let i = 0; i < 9; i++) x.fillRect((i * 17) % c.width, (i * 11) % c.height, 1, 1); cache.set(im, c); return c;
}

const ORDER = ['inval', 'chantage', 'brand', 'inbraak', 'henk'];
const EVENTS = {
  inval: { again: 1, can: (g, d) => d.weeds().length > 0, when: (g, h) => h >= 9.5 && h < 17 && g.floorIdx <= 2 && !g.weather.now?.storm, start: (d) => d.raid() },
  chantage: { can: (g) => g.state.coins >= 150 && (g.secret.s.slips > 0 || Object.keys(g.secret.s.ends).length > 0 || !!(g.state.gnome || {}).pub), when: (g, h) => h >= 7.5 && h < 16, start: (d) => d.letter(PRIJS) },
  brand: { again: 1, can: () => true, when: (g, h) => h >= 18.5 && h < 22 && g.floorIdx <= 2, start: (d) => d.fire() },
  inbraak: { again: 1, can: (g) => g.state.coins >= 40, when: () => false }, // begint vanzelf als Frans gaat slapen
  henk: { can: (g) => !!(g.state.henk || {}).met && !away(g.state, 'henk'), when: (g, h) => h >= 19 && h < 23 && g.floorIdx <= 2, start: (d) => d.missing() },
};

// ================= wat er dagen later nog gebeurt =================
const LATER = {
  tip: (d) => { const t = d.s.tip; if (t) d.say(TIP[t.who].clues[Math.min(1, t.n++)]); },
  wie: (d) => {
    const t = d.s.tip, s = d.g.state; if (!t) return; const names = ['Patricia', ...((s.henk || {}).met || t.who === 'Henk' ? ['Henk'] : []), ...((s.politicus || {}).met || t.who === POL ? [POL] : [])];
    d.ask('Sem', 'En, Frans? Weet je al wie jou heeft verraden? Je mag er maar één beschuldigen, anders is het gemeen.', [...names.map((n) => ({ label: n === 'Henk' ? 'Boer Henk' : n, fn: () => {
      d.s.tip = null; if (n === t.who) { const c = 60; d.weet(n, 'Jij kwam erachter wie de politie had gebeld.'); d.ask(n, TIP[n].yes, [{ label: `Zand erover (+${c} munten)`, fn: () => { d.pay(c); d.happy(8); } }]); return; }
      if (KEY[n]) stayAway(s, KEY[n], 4); else d.g.secret.add(8); d.happy(-6); d.weet(n, `Jij gaf ${n === 'Patricia' ? 'haar' : 'hem'} de schuld van de inval. Ten onrechte.`); d.ask(n, n === 'Patricia' ? 'Ik? Schat, als ik je wilde laten oppakken, had ik zelf handboeien. Dit ga ik Ingrid eens vertellen.' : n === 'Henk' ? 'Ik?! Ik praat niet eens met de politie. Die komt uit Winsum! Je ziet mij hier voorlopig niet meer.' : 'Ik ben gekwetst, meneer Frans. Daar ga ik een paar dagen van bijkomen. Liggend.', [{ label: 'Sorry', fn: () => d.say('Dat was niet eerlijk. De echte verrader lacht zich ergens slap.') }]);
    } })), { label: 'Laat maar zitten', fn: () => { d.s.tip = null; d.happy(4); d.say('Sem: Oké. Maar ik weet het wel, hoor. Voor een ijsje zeg ik het ook niet.'); } }]);
  },
  stekjes: (d) => { fillWeedBed(d.g); d.g._applyVisuals(); d.say('Manny: Ik hoorde het van je planten, man. Er staan weer stekjes in je bak. Familie van familie.'); d.weet('Manny', 'Hij bracht je stekjes na de inval.'); },
  schuld: (d) => {
    const g = d.g, s = g.state; d.ask('Patricia', 'Dag Frans. Ik heb jouw plantjes nog gered, weet je nog? Nu mag jij iets voor mij doen. Mijn rug moet worden ingesmeerd.', [
      { label: 'Eerlijk is eerlijk', fn: () => { g.secret.slip(); d.happy(6); d.weet('Patricia', 'Je loste je schuld in. Heel netjes, zegt ze.'); d.say('Patricia: Zo, dat noem ik nou service. We staan weer quitte, schat.'); } },
      { label: 'Hier is 100 munten', fn: () => { d.pay(-100); d.weet('Patricia', 'Je kocht je schuld af.'); d.say('Patricia: Geld? Jij weet ook alles kapot te maken. Nou ja, ik koop er wel olie van.'); } },
      { label: 'Nee, Patricia', fn: () => { g.secret.add(15); d.weet('Patricia', 'Zij redde je planten en jij liet haar zitten.'); d.say('Ingrid appt: Patricia zegt dat ze laatst iets van jou in haar badkamer had verstopt. Wat was dat, Frans?'); } }]);
  },
  brief2: (d, q) => { d.s.next = Math.max(d.s.next, d.g.state.day + 3); d.letter(q.n, q); },
  gulleGever: (d) => { d.s.kwijt = 0; d.happy(5); d.fact('anita', 'geheim'); d.scene([['Vader Wijwater', 'Een wonder, Frans! Iemand stopte een dikke envelop in de collectebus. Voor het dak. Zonder naam erop.'], ['Frans', 'Een envelop? Met... krantenletters?'], ['Vader Wijwater', 'Er zat een draadje roze wol aan. Verder tast ik in het duister. Net als jij, zie ik.']], [{ label: 'Dus daar is mijn geld' }]); },
  foto: (d) => {
    const g = d.g; g.secret.add(20); g.hud.menus.phone('Er zat een foto in de bus. Geen afzender. Jij, bij Patricia voor de deur. Je kleren zitten binnenstebuiten.', [
      ...(d.knows('anita') === 'vriend' ? [{ label: 'Ik was bij Anita', reply: 'Dat zegt Anita ook. Precies hetzelfde. Woord voor woord zelfs.', fn: () => g.secret.add(-20) }] : []),
      { label: 'Ik kan het uitleggen', reply: 'Dat dacht ik al. Ik luister. Ik schrijf ook mee.', fn: () => g.secret.add(5) }, { label: 'Dat is een oude foto', reply: 'Er hangt een kalender naast, Frans.', fn: () => g.secret.add(15) }, { label: 'Dat was dom van me', reply: 'Ja. Maar je liegt tenminste niet. Dat scheelt.', fn: () => g.secret.add(-5) }], 'Ingrid');
  },
  kuilen: (d) => { const c = d.g.state.chores; c.pears = false; d.happy(-10); d.say('Rond de perenboom zitten zes diepe kuilen. Alle peren liggen op de grond en er steekt een roze breinaald uit de modder.'); d.say('Toon: Frans! Er zat een schop in ons plafond! Wie doet zoiets? We hebben de hele nacht gefluisterd.'); },
  gitaar: (d) => {
    const g = d.g, s = g.state; if (!(s.kwijt || {}).gitaar) return; const back = () => { delete s.kwijt.gitaar; d.visuals(); g.saver.soon(); }, inBand = !!(s.band && s.band.n > 1);
    d.scene([['Sem', 'Frans! Buurman Manny zit in zijn tuin te spelen op een rode gitaar. Er staat FRANS achterop. Hoort dat zo?'], ['Manny', 'Hé man. Mooi ding, hè? Gekocht op de markt in Winsum. Zestig munten. Van een jongen met een grijze capuchon.']], [
      { label: 'Ik koop hem terug (60)', fn: () => { if (s.coins < 60) { d.say('Manny: Je hebt het niet, zie ik. Neem hem maar mee, man. Betaal me in loempia\'s.'); } else d.pay(-60); d.weet('Manny', 'Je kocht je eigen gitaar van hem terug.'); back(); d.say('Je rode gitaar staat weer in de studio.'); } },
      { label: 'Hij is van mij, Manny', fn: () => { back(); if (inBand) { d.happy(8); d.weet('Manny', 'Hij gaf je gitaar terug, van bandmaat tot bandmaat.'); d.say('Manny: O man. Van jou? Dan heb ik hem voor je teruggevonden. Bandmaten, toch?'); } else { d.weet('Manny', 'Hij gaf je gitaar terug en was 60 munten armer.'); d.say('Manny: Oké, man. Dan was ik zestig munten lang gitarist. Mooie tijd.'); } } },
      { label: 'Dief!', fn: () => { back(); stayAway(s, 'manny', 6); d.happy(-6); d.weet('Manny', 'Je noemde hem een dief.'); d.say('Manny: Wow. Dat komt binnen, man. Hier is je gitaar. Zoek voorlopig maar een andere drummer.'); } }]);
  },
  pakje: (d) => { d.pay(120); d.happy(10); d.say('Er staat een pakje op de stoep. Er zitten 120 munten in en een briefje:\n"Voor de soep. Ik heb nu een baan, bij een glaszetter. Uw ruit was mijn proefwerk."'); },
  oorzaak: (d) => d.say(pick(['Agent Wiersma: We weten de oorzaak van de brand, meneer Frans. Er lag een tosti in de studio. In een sok. Op een versterker.', 'Agent Wiersma: De brand begon bij een stekkerdoos met daarin nog een stekkerdoos. Met daarin nog een stekkerdoos.'])),
  kwameMaakt: (d, k) => { if (d.gone(k) !== 'kapot') return; d.fix(k); d.happy(6); d.weet(KWAME, `Hij knapte ${THINGS[k].the} voor je op. Voor niks.`); d.say(`Kwame: Ik zag ${THINGS[k].the} in het gras staan, Frans. Zwart, maar nog recht. ${k === 'drums' ? 'Het' : 'Hij'} staat weer binnen. Dingen verdienen een tweede kans.`); },
  verhoor: (d) => {
    const g = d.g, ally = d.knows('anita') === 'vriend'; const bad = () => { const n = d.pay(-50); d.say(`Agent Wiersma: Ik schrijf dit allemaal op. Dit gesprek kost u ${n} munten. Voor het papier.`); };
    d.ask(COPPER, 'Meneer Frans. Boer Henk ligt in het ziekenhuis en u sprak hem het laatst. Waar was u gisteravond?', [...(ally ? [{ label: 'Bij Anita aan de koffie', fn: () => d.say('Anita: Dat klopt, agent. Tot half twaalf. Drie koppen, en hij heeft de hele cake op.\nAgent Wiersma klapt zijn boekje dicht.') }] : []),
      { label: 'Thuis. Ik had moeten zoeken', fn: () => { d.happy(4); d.say('Agent Wiersma: Dat is het eerste eerlijke antwoord van vandaag. Breng hem eens een fruitmand.'); d.later(1, 'fruit'); } }, { label: 'Dat gaat u niks aan', fn: bad }]);
  },
  fruit: (d) => { const s = d.g.state; d.ask(null, 'Henk ligt in het ziekenhuis in Groningen. Breng je hem een fruitmand van 40 munten?', [{ label: 'Natuurlijk', fn: () => { d.pay(-40); s.time = Math.min(20 * 60, s.time + 120); d.fact('henk', 'fruit'); d.weet('Henk', 'Jij kwam op bezoek met een fruitmand. Hij at alleen de appels.'); d.say('Boer Henk: Een banaan? Die komt niet van hier. ...Laat maar liggen. En ga zitten, het is hier zo stil.'); } }, { label: 'Geen tijd' }]); },
  henkTerug: (d) => d.say(d.knows('henk') === 'fruit' ? 'Boer Henk: Ik ben er weer. Jij kwam als enige op bezoek. Nou ja, jij en de pastoor. Maar die komt bij iedereen.' : 'Boer Henk: Ik ben er weer. Een week pap gegeten. En ik weet nog precies wie er níet kwam zoeken.'),
  henkHout: (d) => { const s = d.g.state; s.wood = 3; d.pay(80); d.say('Er ligt een stapel hout voor je deur, met een envelop met 80 munten.\n"Niet van mij. Groeten, H. Boer."'); },
  ...LATER_SMALL, ...ROOF_LATER, ...NACHT_LATER,
};
