// Wat Frans draagt: kopen in de winkel, omkleden in de winkel of bij de kledingkast in de werkkamer.
import { canvas } from './pix.js';
import { charSheet } from './sprites.js';
import { OUTFITS, hatOf } from './kleren.js';
import { setPak } from './portraits.js';

const HUIS = 2, KAST = [12.8, 8.5];

export class Kledingkast {
  constructor(game) { this.g = game; this.sheets = {}; }
  get s() { return this.g.state; }
  load() { // de zwembroek bestaat niet meer als outfit: wie hem had, draagt weer zijn eigen overhemd en krijgt de munten terug
    const s = this.s, o = s.outfits || {}; if (s.outfit && !OUTFITS[s.outfit]) s.outfit = 'blauw';
    if (o.zwembroek) { const { zwembroek, ...rest } = o; s.outfits = rest; s.coins += 80; }
  }
  has(k) { return k === 'blauw' || !!((this.s && this.s.outfits) || {})[k]; }
  get cur() { const k = this.s && this.s.outfit; return k && OUTFITS[k] && this.has(k) ? k : 'blauw'; }
  sheet(messy) { const k = this.cur; if (k !== this.on) { this.on = k; setPak(k); } return this.sheets[k + messy] ||= charSheet(messy, k); }
  hat(dir) { return hatOf(this.cur, dir); }
  doll(k) { // poppetje met hoed, voor op het kaartje in de winkel
    const c = canvas(28, 42), x = c.getContext('2d'), h = hatOf(k, 'down'); x.drawImage((this.sheets[`${k}false`] ||= charSheet(false, k)).downIdle, 5, 9); if (h) x.drawImage(h.img, 5 + h.x, 9 + h.y); return c;
  }
  buy(k) {
    const g = this.g, s = this.s, o = OUTFITS[k], price = g.score.price(o.price); if (this.has(k) || s.level < (o.level || 1) || s.coins < price) return;
    s.coins -= price; s.outfits = { ...s.outfits, [k]: s.day }; s.outfit = k; g.sound.sfx('quest'); g.hud.menus.close(); g._confetti(); g._gain(10);
    g.hud.say(`${o.name} gekocht! Je hebt het meteen aangetrokken.\nOmkleden kan in de Dorpswinkel op je telefoon, of thuis bij de kledingkast in de werkkamer.`); if (o.sabine) g.hud.say(`Sabina appt: ${o.sabine}`); g.saver.soon();
  }
  wear(k) {
    const g = this.g; if (!this.has(k) || k === this.cur) return; this.s.outfit = k; g.sound.sfx('dust'); g.saver.soon();
  }
  actions(add) { add(HUIS, KAST, 1.1, 'Omkleden', () => this.g.hud.menus.wardrobe()); }
}
