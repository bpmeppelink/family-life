// Wat Frans draagt: kopen in de winkel, omkleden in de winkel of bij de kledingkast in de werkkamer.
import { canvas, PPM } from './pix.js';
import { charSheet } from './sprites.js';
import { OUTFITS, hatOf, mag } from './kleren.js';
import { held, setHeld, eigenPak, kiesHeld, hernoem, nietWisselen } from './held.js';
import { setPak } from './portraits.js';

const GEZIEN = ['Je zag er vanochtend anders uit. Of lag dat aan mij?', 'Ben je naar de kapper geweest? Er is iets.', 'Anita vraagt wie er bij ons woont. Ik zei: gewoon Frans.', 'Leuk, weer eens wat anders. Eet je wel gewoon mee?'];
const HUIS = 2, KAST = [12.87, 4.75]; // staat in house.js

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
    g.hud.say(`${o.name} gekocht! Je hebt het meteen aangetrokken.\nOmkleden kan in de Dorpswinkel op je telefoon, of thuis bij de grote kledingkast in de werkkamer.`); if (o.sabine) g.hud.say(`Ingrid appt: ${o.sabine}`); g.saver.soon();
  }
  wear(k) {
    const g = this.g; if (!this.has(k) || k === this.cur) return; this.s.outfit = k; g.sound.sfx('dust'); g.saver.soon();
  }
  // iemand anders worden: alleen uiterlijk en naam. Kleren die van één karakter zijn, blijven bij dat karakter; pakken en overhemden blijven gekocht
  wissel() {
    const g = this.g, s = this.s, nee = nietWisselen(s); if (nee) { g.hud.menus.close(); g.hud.say(nee); return; }
    kiesHeld(g.hud.menus.el, g, (id, kleren) => {
      g.hud.menus.close(); if (id === held.id) { if (mag(kleren, id)) this.wear(kleren); return; }
      const oud = held.name; setHeld(id); s.held = id; s.outfit = kleren; s.gewisseld = s.day; this.on = null; this.sheet(false); hernoem(oud);
      g.sound.sfx('quest'); g._confetti(); g.saver.soon(); s.keer = (s.keer || 0) + 1; g.hud.say(`Ingrid appt: ${GEZIEN[(s.keer - 1) % GEZIEN.length]}`);
    }, true);
  }
  actions(add) { add(HUIS, KAST, 1.2, 'Omkleden of karakter wisselen', () => { this.s.kastOpen = 1; this.g.hud.menus.wardrobe(); }); }
  // één keer vertellen waar de kast staat; tot je hem voor het eerst opent, wijst er een pijl naar
  tip() {
    const g = this.g, s = this.s; if (s.kastTip || s.kastOpen) return; s.kastTip = 1; g.sound.sfx('app');
    g.hud.say('Ingrid appt: De grote kledingkast staat nu in de werkkamer, meteen links als je binnenkomt. Daar kun je je omkleden, en ook van karakter wisselen!');
  }
  get wijs() { return this.g.floorIdx === HUIS && this.g._zone !== 'werk' && this.s.kastTip && !this.s.kastOpen ? KAST : null; }
  // het bordje boven de kast, zodra je in de werkkamer bent; nooit achter de knoppen bovenin
  bord(ctx, cx, cy) { this.g._plate(ctx, 'Kleren en karakter', KAST[0] * PPM - cx, Math.max(1.05 * PPM - cy, 37), 1, true); }
}
