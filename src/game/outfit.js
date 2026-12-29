// Wat bezoekers aan en bij zich hebben: een paraplu in de regen, een sjaal en sneeuw in de winter, en een lantaarn als het donker wordt.
import { makeSprite } from './pix.js';
import { isWinter } from './kalender.js';

// c = midden van het hoofd, top = bovenkant van het hoofd, neck = hoogte van de hals, hand = linkerhand (pixels in het poppetje)
const LOOK = {
  henk: { c: 8, top: 0, neck: 12, hand: [1, 19], scarf: ['#e8782c', '#a84c18', '#ffb060'], hoed: true },
  kwame: { c: 9, top: 1, neck: 14, hand: [1, 22], scarf: ['#e8b03c', '#a87820', '#fce08c'], umb: ['#2c6c58', '#1c4c40', '#d8a838', '#a87820'] },
  politicus: { c: 9, top: 1, neck: 14, hand: [1, 22], scarf: ['#3c68c0', '#284888', '#f0f4fc'], umb: ['#4c5870', '#343c50', '#64708c', '#444c64'] },
  pastoor: { c: 9, top: 0, neck: 12, hand: [2, 19], scarf: ['#6c3c8c', '#482460', '#a070c4'], umb: ['#38303c', '#201c28', '#54485c', '#302838'] },
  activist: { c: 8, top: 13, neck: 25, hand: [1, 34], scarf: ['#349c48', '#206c30', '#78d080'], umb: ['#f0c83c', '#c08c20', '#349c48', '#206c30'] },
  buur: { c: 9, top: 2, neck: 14, hand: [3, 20], scarf: ['#d8506c', '#983048', '#f8a0b0'], umb: ['#e07c98', '#b0506c', '#f4ecdc', '#c0b4a4'] },
  wong: { c: 8, top: 1, neck: 12, hand: [1, 20], scarf: ['#d83028', '#981c20', '#f8c840'], umb: ['#d83028', '#981c20', '#f0b838', '#b87c20'] },
};
const umbrella = ([a, ad, b, bd]) => makeSprite(26, 12, (p) => {
  for (let y = 0; y < 9; y++) { const w = Math.round(12 * Math.sqrt(1 - ((8 - y) / 9) ** 2)); for (let x = -w; x < w; x++) { const s = Math.floor((x / Math.max(1, w) + 1) * 2.5) % 2; p.px(13 + x, 1 + y, x > 4 ? (s ? ad : bd) : s ? a : b); } if (y < 4 && w > 4) p.rect(13 - w + 3, 1 + y, 2, 1, '#ffffff'); }
  for (const x of [2, 7, 13, 18, 22]) p.rect(x - 1, 10, 2, 1, ad); p.rect(12, 0, 2, 1, '#f8d878');
});
// boer Henk heeft geen paraplu nodig: hij doet een voerzak over zijn hoed
const sack = () => makeSprite(18, 13, (p) => { p.poly([[4, 1], [13, 0], [15, 5], [17, 12], [14, 9], [2, 9], [0, 12], [2, 5]], '#e4e8ec'); p.rect(4, 1, 2, 7, '#ffffff'); p.rect(13, 3, 2, 6, '#a8b4c0'); p.rect(3, 5, 12, 2, '#d84838'); p.rect(6, 3, 5, 1, '#3c8c48'); });
const scarf = ([a, d, l]) => makeSprite(12, 10, (p) => { p.rect(0, 0, 11, 3, a); p.rect(0, 0, 11, 1, l); p.rect(9, 0, 2, 3, d); p.rect(7, 3, 3, 6, a); p.rect(9, 3, 1, 6, d); p.rect(7, 5, 3, 1, l); p.rect(7, 9, 1, 1, l); p.rect(9, 9, 1, 1, l); });
const lantern = () => makeSprite(8, 11, (p) => { p.rect(2, 0, 4, 1, '#8c94a4'); p.rect(1, 1, 1, 2, '#8c94a4'); p.rect(6, 1, 1, 2, '#8c94a4'); p.rect(1, 3, 6, 2, '#404858'); p.rect(2, 5, 4, 4, '#ffcc60'); p.rect(3, 5, 2, 3, '#fff8d0'); p.rect(1, 5, 1, 4, '#5c6478'); p.rect(6, 5, 1, 4, '#303848'); p.rect(1, 9, 6, 2, '#404858'); });

export class Outfits {
  constructor(game) { this.g = game; this.lamps = []; this.img = Object.fromEntries(Object.entries(LOOK).map(([k, q]) => [k, { umb: q.umb ? umbrella(q.umb) : sack(), scarf: scarf(q.scarf) }])); this.lantern = lantern(); }
  // list = wat iemand tekent; alleen het poppetje zelf krijgt iets aan
  wear(who, list) {
    const g = this.g, q = LOOK[who], v = g[who], I = this.img[who], w = g.weather, snow = isWinter(g.state.day), wet = w.k > 0.3 && !(w.now && w.now.snow), dark = g.sky.dark > 0.3;
    if (!v || !/^(komt|staat|gaat)$/.test(v.mode) || g.floorIdx !== 0 || !(wet || snow || dark)) return list;
    const a = list[list.length - 1]; if (!a || !a.sh ) return list;
    const { x } = a.sh, y = a.sh.y + (v.key === 'sem' ? 5 : 0), old = a.drawFn, back = v.back, t = g.t; if (dark) this.lamps.push([x - 3, y + a.sh.img.height - 5]);
    a.drawFn = (c, cx, cy) => {
      const X = x - cx, Y = y - cy;
      if (wet && q.umb) { c.fillStyle = '#3a2418'; c.fillRect(X + q.hand[0], Y + q.top - 3, 2, q.hand[1] - q.top + 5); c.fillStyle = '#c89858'; c.fillRect(X + q.hand[0], Y + q.top - 3, 1, q.hand[1] - q.top + 4); }
      old(c, cx, cy);
      if (snow) {
        if (!back) c.drawImage(I.scarf, X + q.c - 5, Y + q.neck - 1);
        c.fillStyle = '#ffffff'; if (q.hoed) { c.fillRect(X + 5, Y, 7, 1); c.fillRect(X + 1, Y + 4, 4, 1); c.fillRect(X + 12, Y + 4, 4, 1); } else { c.fillRect(X + q.c - 3, Y + q.top, 6, 1); c.fillRect(X + q.c - 4, Y + q.top + 1, 4, 1); }
        c.fillRect(X + 2, Y + q.neck + 2, 2, 1); c.fillRect(X + q.c + 5, Y + q.neck + 2, 2, 1);
        const u = (t + x * 0.13) % 3.4; if (u < 1.2 && !back) { const k = Math.floor(u * 5); c.fillStyle = `rgba(255,255,255,${0.75 - u * 0.5})`; c.fillRect(X + q.c + 3 + k, Y + q.neck - 4 - (k >> 1), 3 + (k >> 1), 2); c.fillRect(X + q.c + 4 + k, Y + q.neck - 5 - (k >> 1), 2, 1); } // ademwolkje
      }
      if (wet) c.drawImage(I.umb, X + (q.umb ? q.hand[0] - 9 : -1), Y + q.top - (q.umb ? 11 : 3));
      if (dark) c.drawImage(this.lantern, X - 7, Y + a.sh.img.height - 12);
    };
    return list;
  }
  start() { this.lamps = []; }
}
