// Fenna, Trui en Noor: drie kroegdames met een grote mond. Ze lopen rond in De Gouden Puntmuts, drinken hun eigen bier en laten zich door geen kabouter iets vertellen.
// Verzonnen, met eigen tekeningen (scripts/kroeg_gasten.py) en portretten (scripts/kroegdames.py). Net als alles in de kroeg: zonder gevolgen.
import { PPM } from './pix.js';
import { gast, stuk } from './pub.js';

const pick = (l) => l[Math.floor(Math.random() * l.length)];
// plekken waar ze graag staan (m), met de kant die ze dan op kijken
const HOEK = [[7.7, 6.4, 'v'], [6.9, 5.4, 'a'], [10.7, 6.2, 'v'], [3.4, 7.4, 'v'], [4.4, 9.3, 'v'], [7.9, 9.2, 'v'], [12.5, 6.9, 'v'], [14.9, 6.9, 'a'], [10.8, 9.3, 'v'], [14.4, 9.6, 'v'], [3.3, 6.7, 'a']];
export const DAMES = {
  Fenna: { x: 7.7, y: 6.4, v: 1.5, roep: ['Aan de kant, muts!', 'Mijn beurt!', 'Wie durft?', 'Ha! Weer gewonnen!'], praat: [
    ['Kees zei dat dammen niks is voor dames. Ik heb hem elf keer ingemaakt. Hij noemt het nu een kansspel.', [['Leer het mij ook!', 'Regel één: laat Kees nooit tellen. Regel twee: eet zijn stenen op.'], ['Arme Kees', 'Arme Kees? Hij is mij nog elf biertjes schuldig, en hier is alles gratis!']]],
    ['Ze zeiden dat ik niet in de mijn mocht werken, want ik was te luid. Nou, die mijn is ingestort. Van het luisteren.', [['Dat verzin je', 'De helft. Welke helft, dat gaat je niks aan.'], ['En nu?', 'Nu graaf ik voor mezelf. Dit gangetje naar de tap is van mij.']]],
    ['Jij bent groot, Hans. Maar indruk maak je pas als je de bitterballen doorgeeft.', [['Alsjeblieft', 'Kijk, hij is te trainen! Dames, deze houden we.'], ['Pak ze zelf', 'Zo! Eindelijk eentje met een ruggengraat. Proost!']]],
  ] },
  Trui: { x: 4.4, y: 9.3, v: 0.9, roep: ['Rechtop zitten, jij!', 'Ik hoor alles!', 'Praatjes, praatjes.', 'Toon, dit is schuim!'], praat: [
    ['Driehonderdtwaalf ben ik. Drie mannen versleten en nul spijt. Zeg op, wat kom jij hier klagen?', [['Ik klaag niet!', 'Iedereen klaagt, jongen. Maar jij doet het met een leuke baard.'], ['Drie mannen?', 'De eerste snurkte, de tweede zong en de derde wist alles beter. Raad eens wie er het kortst bleef.']]],
    ['Toon zegt dat hij hier de baas is. Dat heb ik hem in 1840 toegestaan. Tijdelijk.', [['Weet Toon dat ook?', 'Hij denkt erover na. Al honderdtachtig jaar. Laat hem maar.'], ['Dus jij bent de baas', 'Eindelijk iemand die oplet. Haal een kussen voor mijn rug.']]],
    ['Knor vroeg of ik wat zachter kon praten. Ik heb het nog nooit van iemand anders gehoord, want ik hoorde ze niet.', [['Wat zeg je?', 'Precies dat! Jij leert snel.'], ['Ik vind het gezellig', 'Natuurlijk vind je dat. Je hebt smaak. Behalve dan die broek.']]],
  ] },
  Noor: { x: 12.5, y: 6.9, v: 1.2, roep: ['Dat zeg je verkeerd.', 'O ja? Bewijs het.', 'Nee.', 'Goed zo, Sjaan!'], praat: [
    ['De tweeling speelt vals. Ik ook, maar bij mij merk je het niet. Dat heet talent.', [['Mag ik meedoen?', 'Graag. Neem je sokken mee, daar spelen we om. Kees heeft er te veel.'], ['Dat is niet eerlijk', 'Klopt. Zeg dat vooral hardop, dan kijken ze naar jou.']]],
    ['Een kabouter vroeg eens of ik niet wat vaker kon lachen. Ik heb gelachen. Om zijn schoenen. Een uur lang.', [['En toen?', 'Toen ging hij op blote voeten naar huis. Gezellige avond.'], ['Wat vind je van de mijne?', 'Ik zeg niks. Je bent te gast.']]],
    ['Iedereen hier heeft een mening over de rest. Ik heb er twee, voor als de eerste opraakt.', [['Wat vind je van mij?', 'Jij luistert. Dat doen er hier twee, en de andere is van steen.'], ['En van Henk?', 'Veel lawaai in een klein hoofd. Geef hem bier, dan valt het mee.']]],
  ] },
};

export class Dames {
  constructor(pub) {
    this.p = pub; this.g = pub.g; this.turn = {};
    this.l = Object.entries(DAMES).map(([n, q], i) => ({ n, q, x: q.x * PPM, y: q.y * PPM, dir: 'v', links: false, pad: [], rust: 2 + i * 2.5, u: 0, i, img: gast(n), loop: Object.fromEntries(['v', 'z', 'a'].map((k) => [k, [0, 1, 2].map((s) => stuk(`${n}_${k}${s}`))])) }));
  }
  wie(n) { const m = this.l.find((q) => q.n === n); return m && { at: [m.x / PPM, m.y / PPM], up: 0 }; }
  actions(add) { for (const m of this.l) add(this.p.floor, [m.x / PPM, m.y / PPM], 1.0, `Praten met ${m.n}`, () => this.talk(m), 'hand'); }
  call() { const m = pick(this.l); this.p.say(m.n, pick(m.q.roep)); }
  talk(m) {
    const l = m.q.praat, i = this.turn[m.n] ?? Math.floor(Math.random() * l.length), [text, a] = l[i]; this.turn[m.n] = (i + 1) % l.length; m.pad = []; m.rust = 4; m.dir = 'v';
    this.g.sound.giggle(0.7); this.p.ask(m.n, text, a.map(([label, back]) => ({ label, fn: () => { this.g.sound.giggle(0.7); this.p.ask(m.n, back, [{ label: 'Proost!' }]); } })));
  }
  // de kortste weg over de vrije vloer, in stappen van een halve meter
  weg(m, tx, ty) {
    const f = this.g.floor, st = 8, W = Math.ceil(f.w / st), k = (a, b) => b * W + a, sx = Math.round(m.x / st), sy = Math.round(m.y / st), ex = Math.round(tx / st), ey = Math.round(ty / st), van = new Map([[k(sx, sy), -1]]), q = [[sx, sy]];
    for (let i = 0; i < q.length; i++) {
      const [a, b] = q[i]; if (Math.abs(a - ex) < 2 && Math.abs(b - ey) < 2) { const o = []; let n = k(a, b); while (n !== -1) { o.unshift([(n % W) * st, Math.floor(n / W) * st]); n = van.get(n); } return o.slice(1); }
      for (const [u, w] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = k(a + u, b + w); if (!van.has(n) && this.g._fits(f, (a + u) * st, (b + w) * st)) { van.set(n, k(a, b)); q.push([a + u, b + w]); } }
    }
    return [];
  }
  update(dt) {
    const p = this.g.player, stil = this.g.hud._dlgOpen;
    for (const m of this.l) {
      if (stil || this.p.dance > 0) continue;
      if (!m.pad.length) {
        if (Math.hypot(p.x - m.x, p.y - m.y) < 26) { m.bij = (m.bij || 0) + dt; if (m.bij < 6) { m.rust = Math.max(m.rust, 1.5); continue; } } // staat Hans naast haar, dan blijft ze even staan
        if ((m.rust -= dt) > 0) continue;
        const vrij = HOEK.filter(([x, y]) => this.l.every((o) => { const e = o.pad[o.pad.length - 1] || [o.x, o.y]; return Math.hypot(e[0] - x * PPM, e[1] - y * PPM) > 22; })), h = pick(vrij); m.rust = 4 + Math.random() * 7; if (h) { m.pad = this.weg(m, h[0] * PPM, h[1] * PPM); m.eind = h[2]; m.bij = 0; } continue;
      }
      const [tx, ty] = m.pad[0], dx = tx - m.x, dy = ty - m.y, d = Math.hypot(dx, dy), s = m.q.v * PPM * dt;
      if (Math.hypot(p.x - m.x - dx, p.y - m.y - dy) < 11) { m.wacht = (m.wacht || 0) + dt; if (m.wacht > 1.2) { m.wacht = 0; m.pad = []; m.rust = 1.5; } continue; } // Hans staat in de weg
      m.wacht = 0; if (d <= s) { m.x = tx; m.y = ty; m.pad.shift(); if (!m.pad.length) m.dir = m.eind; } else { m.x += dx / d * s; m.y += dy / d * s; m.u += dt * 6; if (Math.abs(dx) > Math.abs(dy)) { m.dir = 'z'; m.links = dx < 0; } else m.dir = dy < 0 ? 'a' : 'v'; }
    }
  }
  actors() {
    const p = this.p, t = this.g.t, dans = p.dance > 0;
    return this.l.map((m) => {
      const loopt = m.pad.length && !dans && !(m.wacht > 0), on = p.wordT > 0 && p.who === m.n, k = m.i * 1.9, I = m.img;
      const im = loopt ? m.loop[m.dir][[1, 0, 2, 0][Math.floor(m.u) % 4]] : dans ? (Math.floor(t * 5 + m.i) % 2 ? I.wave : I.idle) : m.dir === 'a' && !on ? m.loop.a[0] : on && Math.floor(t * 7) % 2 ? I.talk : (t + k) % 7 < 1 ? I.drink : (t + k) % 3.1 < 0.14 ? I.blink : I.idle;
      const hop = dans ? Math.floor(Math.abs(Math.sin(t * 8 + m.i)) * 4) : 0, x = Math.round(m.x), y = Math.round(m.y), om = loopt && m.dir === 'z' && m.links;
      return { base: m.y, z: 1, drawFn: (c, cx, cy) => { c.fillStyle = 'rgba(24,10,16,0.35)'; c.fillRect(x - 6 - cx, y - 2 - cy, 13, 3); c.fillRect(x - 4 - cx, y - 3 - cy, 9, 5); if (om) { c.save(); c.translate(x + 13 - cx, y - 34 - hop - cy); c.scale(-1, 1); c.drawImage(im, 0, 0); c.restore(); } else c.drawImage(im, x - 13 - cx, y - 34 - hop - cy); } };
    });
  }
}
