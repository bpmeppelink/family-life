// Bewaren gaat altijd vanzelf: na alles wat meetelt, elke paar seconden, en als je van app wisselt of de pagina sluit.
// Zo ga je met "Verder spelen" altijd verder waar je was. Midden in een gesprek, minigame of gebeurtenis wordt niet bewaard:
// sluit je dan af, dan begin je er vlak voor. Zo raak je niets half kwijt en krijg je niets dubbel.
import { heldNaam } from './held.js';
import { OUTFITS } from './kleren.js';
import { TOOLS } from './hud.js';
import { TASKS as REGINA } from './regina.js';
import { TASKS as PATRICIA } from './patricia.js';

export const SAVE_KEY = 'nieuwe-huis-save-v1';
const OLD_KEY = 'family-life-oude-spellen', SPARE_KEY = 'family-life-vorig-spel', OWNER = 'family-life-tabblad', EVERY = 4, RETRY = 0.3; // seconden
const find = (l, id) => l.find((t) => t.id === id) || null;

// waar was je gebleven? voor de knoppen op het startscherm
const parse = (raw) => { try { const s = JSON.parse(raw); return s && s.day ? s : null; } catch { return null; } };
const when = (s) => { const m = Math.floor(s.time / 10) * 10; return `Dag ${s.day}, ${Math.floor(m / 60) % 24}:${String(m % 60).padStart(2, '0')} uur`; };
export function lastSave() { try { const s = parse(localStorage.getItem(SAVE_KEY)); return s ? when(s) : ''; } catch { return ''; } }
export function lastHeld() { try { const s = parse(localStorage.getItem(SAVE_KEY)); return s ? `${s.held || 'frans'}${OUTFITS[s.outfit]?.van && OUTFITS[s.outfit].van === s.held ? `-${s.outfit}` : ''}` : 'kip'; } catch { return 'kip'; } } // wie er op het bankje van het startscherm zit

// Oude spellen: begin je een nieuw spel, dan gaat het vorige hierheen en kun je er later mee verder. Het nieuwste staat vooraan.
export const MAX_OLD = 3;
function readOld() {
  const raw = localStorage.getItem(OLD_KEY); if (raw) { try { return JSON.parse(raw); } catch { /* onleesbaar: begin met een lege lijst */ } }
  const spare = localStorage.getItem(SPARE_KEY); return spare ? [spare] : []; // tot eind december 2026 lag er hooguit één oud spel, onder een eigen naam
}
const writeOld = (l) => localStorage.setItem(OLD_KEY, JSON.stringify(l));
export function oldGames() {
  try { return readOld().map((raw) => ({ raw, s: parse(raw) })).filter((q) => q.s).map(({ raw, s }) => ({ raw, label: when(s), more: `${heldNaam(s.held)}: ${when(s)[0].toLowerCase()}${when(s).slice(1)}, ${s.coins} munten` })); } catch { return []; }
}
export function dropOld(raw) { try { writeOld(readOld().filter((q) => q !== raw)); } catch { /* geen opslag */ } }
// legt het huidige spel bij de oude spellen; false als dat niet lukt, en dan mag er niets overheen
export function keepGame() {
  try { const raw = localStorage.getItem(SAVE_KEY), l = readOld(); if (raw && !l.includes(raw)) writeOld([raw, ...l]); return true; } catch { return false; }
}
// ruilt: het gekozen oude spel wordt het huidige, en het huidige gaat naar de oude spellen. Pas als alles veilig staat, gaat het oude uit de lijst.
export function swapGame(raw) {
  if (!keepGame()) return false; try { localStorage.setItem(SAVE_KEY, raw); } catch { return false; } dropOld(raw); return true;
}

export class Saver {
  constructor(game) {
    this.g = game; this.t = EVERY; this.me = null;
    // op een telefoon is dit het laatste moment waarop een pagina nog iets mag doen
    document.addEventListener('visibilitychange', () => { if (document.hidden) this.now(); });
    window.addEventListener('pagehide', () => this.now());
  }
  // dit tabblad speelt nu; een ouder tabblad dat nog openstaat, mag er niet meer overheen schrijven
  claim() { this.me = `${Date.now()}-${Math.random()}`; try { localStorage.setItem(OWNER, this.me); } catch { /* geen opslag */ } if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); }
  soon() { this.t = Math.min(this.t, 0.15); this.show = true; }
  // het bordje "Opgeslagen" komt na iets wat je deed, en hooguit eens per kwart minuut
  update(dt) {
    this.quiet = Math.max(0, (this.quiet || 0) - dt); this.t -= dt; if (this.t > 0) return;
    if (!this.ok) { this.t = RETRY; return; } // meteen als het weer rustig is
    if (this.now() && this.show && !this.quiet) { this.show = false; this.quiet = 15; this.g.hud.saved(); }
  }
  // niet halverwege een nacht, een bezoekje, het feest, een klusje, een minigame, een gesprek of een grote gebeurtenis
  get ok() {
    const g = this.g, v = g.hud.menus.view;
    return !!this.me && !!g.state.chores && !g._sleeping && !g._switching && !g.bell.away && !g.party.in && !g.drama.hot && !g.hud.mini.game && g.busy <= 0 && !(v && v.ask);
  }
  now() {
    this.t = EVERY; if (!this.ok) return false; const g = this.g, s = g.state, p = g.player;
    if (g.phase === 'play' && !p.sit) s.pos = { floor: g.floorIdx, x: Math.round(p.x), y: Math.round(p.y), dir: p.dir, tool: g.tool, seed: g.seedKind };
    const R = g.regina, P = g.pat, id = (t) => (t ? t.id : null);
    s.live = { regina: { offer: id(R.offer), again: id(R.again), last: R.last || null, wait: R.wait }, pat: { offer: P.offer ? (P.offer.kind ? P.offer : { id: P.offer.id }) : null, done: P.done, wait: P.wait }, bell: { gap: g.bell.gap || 0, extra: !!g.bell.extra } };
    return this.write();
  }
  write() {
    const g = this.g, s = g.state; s.farm = g.farm.save();
    try { if (this.me && localStorage.getItem(OWNER) !== this.me) return false; localStorage.setItem(SAVE_KEY, JSON.stringify(s)); return true; } catch {
      if (!this.told) { this.told = true; g.hud.say('Let op: deze browser kan je spel niet bewaren. Speel liever niet in een privévenster.'); } return false;
    }
  }
  // zet terug wat er tijdens het spelen liep; geeft false als er geen plek bekend is (oud spel)
  restore() {
    const g = this.g, s = g.state, l = s.live, q = g.caves.plek(s.pos), p = g.player;
    if (s.regina && !g.regina.cur) { s.regina = null; s.happy = Math.min(100, s.happy + (s.sulk || 0)); s.sulk = 0; } // een klusje dat niet meer bestaat (speelgoed): weg ermee, zonder straf
    if (l) {
      Object.assign(g.regina, { offer: find(REGINA, l.regina.offer), again: find(REGINA, l.regina.again), last: l.regina.last, wait: Math.max(5, l.regina.wait), show: 14 });
      const o = l.pat.offer; Object.assign(g.pat, { offer: o ? (o.kind ? o : find(PATRICIA, o.id)) : null, done: l.pat.done || [], wait: Math.max(5, l.pat.wait), show: 22 });
      if (g.regina.offer) g.pat.offer = null; Object.assign(g.bell, l.bell);
    }
    if (q) g.caves.ensure(q.floor); if (!q || !g.floors[q.floor] || !g._fits(g.floors[q.floor], q.x, q.y)) return false;
    g.floorIdx = q.floor; p.x = q.x; p.y = q.y; p.dir = q.dir || 'down'; g.tool = TOOLS.some((t) => t.id === q.tool) ? q.tool : 'hand'; g.seedKind = q.seed || 'wortel'; g._enterFloor(); return true;
  }
}
