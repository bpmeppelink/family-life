// Dommelstra komt soms 's avonds langs om een potje te darten, zodra er een dartbord in de studio hangt. Hij vraagt netjes of hij zelf een
// biertje mag tappen, loopt naar de tap en gaat daarna bij het bord klaarstaan. Wegsturen kost niks; hij komt een andere keer terug.
import { PPM, canvas } from './pix.js';
import { politician, SHORT } from './politicusart.js';
import { vertel } from './vertel.js';
import { ST } from './studio.js';

const STUDIO = 3, VAN = 20.25 * 60, TOT = 21.7 * 60, OM = 4;                // hoe laat hij kan komen (de band is dan weg), en om de hoeveel dagen
const BIN = [9.3, 9.6], TAP = [3.4, 6.6], BORD = [19.6, 4.9], RS = 4, SPEED = 2.4; // de deur, de biertap, zijn plek bij het bord (m)
const VRAAG = [
  'Goedenavond, Frans. Ik hoorde dat jij een dartbord hebt gekocht. Op het gemeentehuis hing er ook een, tot ik de wethouder in zijn hoed gooide. Heb je zin in een potje?',
  'Goedenavond, Frans. De vergadering was vanavond al na drie uur klaar. Nu heb ik ineens tijd over. Zullen we een potje darten?',
  'Dag Frans. Ik heb thuis geoefend op de deur van de schuur. Mijn vrouw vroeg of ik dat voortaan bij jou wilde doen. Mag dat?',
  'Goedenavond. Ik was op weg naar huis, maar mijn voeten gingen vanzelf naar jouw dartbord. Heb je even?',
  'Dag Frans. Ik heb nieuwe pijlen gekocht. Ze zijn precies hetzelfde als de oude, want die bevielen goed. Zullen we ze proberen?',
];
const JA = ['Kom maar mee', 'Gezellig, kom erin'], NEE = 'Vanavond niet';
const BIER = [
  'Wat een mooie studio heb je hier. En dat is een echte biertap! Zou ik misschien een biertje mogen? Ik tap het zelf wel, dan heb jij er geen werk van.',
  'Ik gooi altijd wat rustiger met een biertje erbij. Mag ik er zelf eentje tappen?',
  'Zou ik weer een biertje mogen tappen? Ik weet nu waar de glazen staan.',
];
const NA = {
  wint: ['Ik heb gewonnen. Dat is me sinds de verkiezingen niet meer gebeurd. Dank je wel voor de gezellige avond, Frans.', 'Gewonnen! Ik vertel het morgen in de raad. Dan luisteren ze misschien eens naar me.'],
  verliest: ['Je was te sterk voor me, Frans. Maar ik ben de hele partij wakker gebleven, en daar ben ik best trots op.', 'Goed gegooid, Frans. Ik ga thuis weer oefenen op de schuurdeur. Tot de volgende keer.'],
  stop: ['Je hebt gelijk, het is mooi geweest. Mijn ogen vielen ook al een beetje dicht. Tot de volgende keer, Frans.'],
};
const KLAAR = ['Ik sta klaar, hoor!', 'Neem de tijd.', 'Zzz... o, mijn beurt?', 'Wat een mooi bord.'];
const om = (l, n) => l[n % l.length];

// kortste weg door de studio, om de meubels heen
function pad(g, van, naar) {
  const f = g.floors[STUDIO], W = Math.ceil(f.w / RS), k = (a, b) => b * W + a, s = van.map((v) => Math.round((v * PPM) / RS)), e = naar.map((v) => Math.round((v * PPM) / RS)), prev = new Map([[k(...s), -1]]), q = [s]; let best = s, bd = 1e9;
  for (let i = 0; i < q.length; i++) { const [a, b] = q[i], d = Math.hypot(a - e[0], b - e[1]); if (d < bd) { bd = d; best = q[i]; if (!d) break; } for (const [u, v] of [[0, -1], [1, 0], [-1, 0], [0, 1]]) { const c = k(a + u, b + v); if (!prev.has(c) && g._fits(f, (a + u) * RS, (b + v) * RS)) { prev.set(c, k(a, b)); q.push([a + u, b + v]); } } }
  const p = []; for (let c = k(...best); c !== -1; c = prev.get(c)) p.unshift([((c % W) * RS) / PPM, (Math.floor(c / W) * RS) / PPM]); return p;
}
const metBier = (im) => { const c = canvas(im.width + 5, im.height), x = c.getContext('2d'); x.drawImage(im, 5, 0); for (const [a, b, w, h, k] of [[0, 15, 7, 9, '#241018'], [1, 17, 4, 6, '#f0a828'], [1, 17, 1, 6, '#ffd878'], [1, 15, 4, 2, '#fff8e8'], [5, 18, 1, 3, '#d8e8f0']]) { x.fillStyle = k; x.fillRect(a, b, w, h); } return c; };

export class DartAvond {
  constructor(raadslid) { this.r = raadslid; this.g = raadslid.g; this.st = null; const P = (o) => { const a = politician(o); return [a, metBier(a)]; }; this.img = { sta: P({}), dicht: P({ dicht: true }), praat: P({ talk: true }), heen: [P({ back: true, step: 1 }), P({ back: true, step: 2 })], terug: [P({ step: 1 }), P({ step: 2 })], rug: P({ back: true }) }; }
  get m() { return this.r.s; }
  get hier() { return !!this.st; } // hij is binnen, in de studio
  // staat hij vanavond in de tuin?
  get due() { const g = this.g, s = g.state, m = this.m; return !this.st && !!m.met && g.projects.has('dartbord') && s.time >= VAN && s.time < TOT && s.day - (m.dart ?? -99) >= OM && !g.band.here && !s.today.asked; }
  night() { this.st = null; }
  tip() { const g = this.g, s = g.state; if (s.today.dartTip || !g.regina._calm()) return; s.today.dartTip = true; if (g.floorIdx !== 0) g.hud.msg(`${SHORT} staat in de tuin, met een koker dartpijlen onder zijn arm.`, 4); }
  vraag() {
    const g = this.g, m = this.m, n = m.darts || 0; let mee = false; this.r.kijk(); this.r.wordT = 0;
    vertel(g, SHORT, m, [om(VRAAG, n), { k: [[om(JA, n), ['Fijn. Ik loop achter je aan, dan verdwaal ik niet.']], [NEE, ['Dat geeft niet. Dan ga ik lekker vroeg naar bed. Dat was ik eigenlijk toch al van plan.']]].map(([l, t], i) => [l, t, i ? null : { zet: ['darten', n] }]) }], () => {
      mee = (m.keus || {}).darten === n; return [{ label: mee ? 'Naar de studio' : `Welterusten, ${SHORT}`, fn: () => { m.dart = g.state.day; if (!mee) { g.saver.soon(); return; } m.darts = n + 1; this.binnen(n); } }];
    });
  }
  binnen(n) {
    const g = this.g; this.r.mode = 'weg'; this.st = { doet: 'wacht', at: [...BIN], weg: [], bier: false, w: 0, back: true, zeg: 2 }; g.saver.soon(); g._goTo(STUDIO, 8.2, 9.0, 'up');
    setTimeout(() => { if (!this.st) return; vertel(g, SHORT, this.m, [this.dorst || om(BIER, Math.min(n, 1) + (n > 1 ? 1 : 0)), { k: [['Ga je gang', ['Dank je wel, Frans. Eerst even schuin houden, en dan recht. Dat heb ik in een folder gelezen.'], { zet: ['bier', n + 1], weet: n ? null : 'Je liet hem in je studio zelf een biertje tappen.' }], ['Liever niet', ['Dat begrijp ik heel goed. Dan neem ik een slokje uit mijn thermoskan.']]] }], () => [{ label: 'Tot zo bij het bord', fn: () => { const ja = (this.m.keus || {}).bier === n + 1; this.ga(ja ? TAP : BORD, ja ? 'tap' : 'klaar'); } }]); }, 1500);
  }
  // hoe ver het met zijn drinken is (bierhandel.js)
  get dorst() { const b = this.g.bier; return b.st.minder ? 'Eén biertje per avond, dat heb ik met mezelf afgesproken. Mag dat ene uit jouw tap komen?' : b.fase > 1 ? 'Ik had er thuis al een paar, maar van darten krijg je zo\'n dorst. Mag ik er zelf eentje tappen? Of twee?' : null; }
  ga(naar, doet) { const q = this.st; if (!q) return; q.weg = pad(this.g, q.at, naar); q.doet = 'loopt'; q.dan = doet; }
  spelen() {
    const g = this.g, q = this.st; g.projects.cave.darten({ wie: 'raadslid', bier: q.bier }, (u) => {
      const s = g.state, n = (this.m.darts || 1) - 1, k = !u ? 'stop' : u.won ? 'verliest' : 'wint'; if (u) { s.happy = Math.min(100, s.happy + 3); g._gain(3); }
      vertel(g, SHORT, this.m, [om(NA[k], n), ...(q.bier && !n ? ['En bedankt voor het biertje. Ik heb het glas netjes omgespoeld.'] : [])], () => this.slot(q));
    });
  }
  slot(q) { const g = this.g; return [...g.bier.knop('d', () => vertel(g, SHORT, this.m, ['Dan ga ik nu echt naar huis, Frans.'], () => this.slot(q))), { label: `Welterusten, ${SHORT}`, fn: () => { q.bier = false; this.ga(BIN, 'uit'); g.saver.soon(); } }]; }
  actions(add) { if (this.st && this.st.doet === 'klaar') { const f = () => this.spelen(); add(STUDIO, BORD, 1.5, `Darten met ${SHORT}`, f, 'hand', true); add(STUDIO, [18.35, 4.6], 1.1, `Darten met ${SHORT}`, f, 'hand', true); } }
  update(dt) {
    const q = this.st, g = this.g; if (!q) return; if (g.state.time > 23.5 * 60 && q.doet === 'klaar') { this.st = null; return; } q.w -= dt;
    if (q.doet === 'loopt') { let d = SPEED * dt; while (d > 0 && q.weg.length) { const [a, b] = q.weg[0], dx = a - q.at[0], dy = b - q.at[1], l = Math.hypot(dx, dy); if (l <= d) { q.at = [a, b]; q.weg.shift(); d -= l; } else { q.at = [q.at[0] + (dx / l) * d, q.at[1] + (dy / l) * d]; q.back = Math.abs(dy) > Math.abs(dx) ? dy < 0 : q.back && false; d = 0; } } if (!q.weg.length) { q.doet = q.dan; if (q.doet === 'uit') { this.st = null; return; } if (q.doet === 'tap') { q.tapt = 2.8; q.klok = 0; } } }
    else if (q.doet === 'tap') { q.tapt -= dt; q.klok -= dt; if (q.klok <= 0 && g.floorIdx === STUDIO) { q.klok = 0.5; g.sound.sfx('water'); g.particles.push({ x: TAP[0] * PPM - 6, y: (TAP[1] - 1.2) * PPM, vx: -4, vy: -12, t: 0.5, c: '#ffe8a0' }); } if (q.tapt <= 0) { q.bier = true; if (g.floorIdx === STUDIO) g.sound.sfx('pop'); this.zeg('Proost, Frans!'); this.ga(BORD, 'klaar'); } }
    else if (q.doet === 'klaar' && q.w < -4) this.zeg(om(KLAAR, q.i = (q.i ?? -1) + 1));
  }
  zeg(t) { this.st.word = t; this.st.w = 2.6; }
  actors() {
    const q = this.st, g = this.g; if (!q || g.floorIdx !== STUDIO) return []; const I = this.img, f = Math.floor(g.t * 4) % 2, b = q.bier ? 1 : 0, im = (q.doet === 'loopt' ? (q.back ? I.heen : I.terug)[f] : q.doet === 'tap' ? I.rug : q.w > 0 && Math.floor(g.t * 7) % 2 ? I.praat : q.doet === 'klaar' && g.t % 9 > 6 ? I.dicht : I.sta)[b], x = Math.round(q.at[0] * PPM) - 9 - b * 5, y = Math.round(q.at[1] * PPM) - im.height; return [{ base: q.at[1] * PPM, z: 1, sh: { img: im, x, y }, drawFn: (c, cx, cy) => c.drawImage(im, x - cx, y - cy) }];
  }
  bubble(ctx) { const q = this.st, g = this.g; if (q && q.w > 0 && g.floorIdx === STUDIO && g.phase === 'play') g.high.bubble(ctx, q.word, q.at[0] * PPM, q.at[1] * PPM - 41, q.w); }
}
