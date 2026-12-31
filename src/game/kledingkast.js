// Wat Frans draagt: kopen in de winkel, omkleden in de winkel of bij de kledingkast in de werkkamer.
import { canvas } from './pix.js';
import { charSheet } from './sprites.js';
import { OUTFITS, hatOf, mag } from './kleren.js';
import { held, setHeld, eigenPak } from './held.js';
import { setPak } from './portraits.js';

const HUIS = 2, KAST = [12.8, 8.5];

export class Kledingkast {
  constructor(game) { this.g = game; this.sheets = {}; }
  get s() { return this.g.state; }
  load() { // de zwembroek bestaat niet meer als outfit: wie hem had, draagt weer zijn eigen overhemd en krijgt de munten terug
    const s = this.s, o = s.outfits || {}; if (s.outfit && !OUTFITS[s.outfit]) s.outfit = 'blauw';
    if (o.zwembroek) { const { zwembroek, ...rest } = o; s.outfits = rest; s.coins += 80; }
  }
  has(k) { return k === 'blauw' || mag(k, held.id) && (!OUTFITS[k].price || !!((this.s && this.s.outfits) || {})[k]); }
  zie(k) { return !OUTFITS[k].diep || !!(this.s.gnome && this.s.gnome.pub); }
  get cur() { const k = this.s && this.s.outfit; return k && OUTFITS[k] && this.has(k) ? k : 'blauw'; }
  sheet(messy) { const k = this.cur; if (k !== this.on) { this.on = k; setPak(k); } const w = OUTFITS[k].diep && this.g.caves && this.g.caves.in ? `${k}W` : k; return this.sheets[held.id + w + messy] ||= charSheet(messy, w); }
  hat(dir) { return hatOf(this.cur, dir); }
  doll(k, id = held.id) { // poppetje van dit karakter met hoed, voor op het kaartje in de winkel
    const nu = held.id; if (id !== nu) setHeld(id);
    const c = canvas(28, 42), x = c.getContext('2d'), h = hatOf(k, 'down'); x.drawImage((this.sheets[`${id}${k}false`] ||= charSheet(false, k)).downIdle, 5, 9); if (id !== nu) setHeld(nu); if (h) x.drawImage(h.img, 5 + h.x, 9 + h.y); return c;
  }
  buy(k) {
    const g = this.g, s = this.s, o = eigenPak(k), price = g.score.price(o.price); if (!mag(k, held.id) || this.has(k) || s.level < (o.level || 1) || s.coins < price) return;
    s.coins -= price; s.outfits = { ...s.outfits, [k]: s.day }; s.outfit = k; g.sound.sfx('quest'); g.hud.menus.close(); g._confetti(); g._gain(10);
    g.hud.say(`${o.name} gekocht! Je hebt het meteen aangetrokken.\nOmkleden kan in de Dorpswinkel op je telefoon, of thuis bij de kledingkast in de werkkamer.`); if (o.sabine) g.hud.say(`Ingrid appt: ${o.sabine}`); g.saver.soon();
  }
  wear(k) {
    const g = this.g; if (!this.has(k) || k === this.cur) return; this.s.outfit = k; g.sound.sfx('dust'); g.saver.soon();
  }
  actions(add) { add(HUIS, KAST, 1.1, 'Omkleden', () => this.g.hud.menus.wardrobe()); }
}
