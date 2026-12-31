// Sterren en hartjes tellen echt mee: per minigame een beloning, een record en medailles, en geluk met voor- en nadelen.
export const GAMES = { koken: 'Koken', afwas: 'Afwassen', ramen: 'Ramen lappen', spiegel: 'Spiegel poetsen', vouwen: 'Kleren vouwen', plopper: 'Wc ontstoppen', mail: 'Mailtjes', peren: 'Peren vangen', piano: 'Piano', drums: 'Drums', dans: 'Dansen', band: 'Het bandje', bier: 'Bier tappen', kip: 'Steel Storm', darts: 'Darten', flipper: 'Flipperen', pool: 'Poolen', schaak: 'Schaken', brouwen: 'Bier brouwen' };
export const keyOf = (kind, data) => (kind === 'jam' ? data.kind : kind === 'vingerdrum' ? 'drums' : kind);
// at = zo vaak drie sterren. Met elke medaille wordt het spel ook iets moeilijker.
export const MEDALS = [{ name: 'brons', at: 2, coins: 25 }, { name: 'zilver', at: 6, coins: 50 }, { name: 'goud', at: 12, coins: 100 }];
const COINS = [0, 0, 1, 3], XP = [0, 1, 2, 4], PAID = 3; // de eerste drie potjes van elk spel per dag leveren iets op
export const secs = (n) => `${n.toFixed(1).replace('.', ',')} sec`;

// geluk: vanaf vier hartjes is Frans blij, met een hartje of minder is hij somber. Met wat speling, zodat het niet heen en weer springt.
export const BLIJ = 2, GEWOON = 1, SOMBER = 0;
const MOOD_TEXT = ['Frans is somber: hij is traag, leert minder en verdient minder met briefjes.', 'Met vier hartjes krijg je korting en loop je sneller.', 'Frans is blij: 20% korting, 10% meer voor briefjes en hij loopt sneller.'];
const MOOD_SAY = ['Je hebt bijna geen hartjes meer. Frans sloft, leert minder, krijgt minder voor briefjes en wordt morgen moe wakker.\nDoe iets leuks, eet iets lekkers of help Ingrid.', '', 'Vier hartjes! Frans straalt. Je krijgt 20% korting in de winkel, meer munten voor briefjes en je loopt sneller.'];

export class Score {
  constructor(game) { this.g = game; }
  get s() { return this.g.state; }
  rec(key) { return this.s.stars[key] || { best: 0, three: 0 }; }
  medals(key) { const n = this.rec(key).three; return MEDALS.filter((m) => n >= m.at).length; }
  // wat krijg je voor dit potje? pts = punten of seconden, low = lager is beter
  look(key, stars, pts = null, low = false) {
    const r = this.rec(key), paid = (this.s.today[`potje:${key}`] || 0) < PAID;
    return { coins: paid ? COINS[stars] : 0, xp: paid ? XP[stars] : 0, record: pts !== null && r.pts !== undefined && (low ? pts < r.pts : pts > r.pts) };
  }
  award(key, stars, pts = null, low = false, perfect = false) {
    const s = this.s, w = this.look(key, stars, pts, low), old = this.medals(key), r = { ...this.rec(key) }, k = `potje:${key}`;
    s.today[k] = (s.today[k] || 0) + 1; r.best = Math.max(r.best, stars); if (stars === 3) r.three++; if (perfect) r.perf = (r.perf || 0) + 1; // foutloos: alleen voor de eer, geen munten
    if (pts !== null && (r.pts === undefined || w.record)) { r.pts = pts; r.low = low; }
    s.stars = { ...s.stars, [key]: r }; s.coins += w.coins; if (w.xp) this.g.prog.xp(w.xp);
    const m = this.medals(key); if (m > old) {
      const q = MEDALS[m - 1]; s.coins += q.coins; this.g._confetti(); this.g.sound.sfx('quest');
      this.g.hud.say(`${q.name[0].toUpperCase()}${q.name.slice(1)} voor ${GAMES[key].toLowerCase()}! Je krijgt ${q.coins} munten.\nVanaf nu wordt dit spel iets moeilijker.`);
    }
    this.g.saver.soon();
  }

  // ---------- geluk ----------
  get mood() { const s = this.s, h = s.happy, m = s.mood ?? GEWOON; return h > 70 || (m === BLIJ && h > 60) ? BLIJ : h <= 20 || (m === SOMBER && h <= 30) ? SOMBER : GEWOON; }
  get moodText() { return MOOD_TEXT[this.mood]; }
  price(n) { return this.mood === BLIJ ? Math.max(1, Math.round(n * 0.8)) : n; }
  get pay() { return this.mood === BLIJ ? 1.1 : this.mood === SOMBER ? 0.8 : 1; }
  get speed() { return [0.82, 1, 1.08][this.mood]; }
  gain(n) { return this.mood === SOMBER ? Math.max(1, Math.round(n * 0.5)) : n; }
  update() { // zeg het als Frans blij of somber wordt, hooguit een keer per dag
    const s = this.s, m = this.mood; if (m === s.mood) return; if (!this.g.regina._calm()) return;
    s.mood = m; if (MOOD_SAY[m] && !s.today[`bui:${m}`]) { s.today[`bui:${m}`] = 1; this.g.hud.say(MOOD_SAY[m]); }
  }
}
