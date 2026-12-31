// Fenna, Trui en Noor: drie kroegdames met een grote mond. Ze lopen rond in De Gouden Puntmuts, drinken hun eigen bier en laten zich door geen kabouter iets vertellen.
// Verzonnen, met eigen tekeningen (scripts/kroeg_gasten.py) en portretten (scripts/kroegdames.py). Ze proberen Frans te versieren, alleen met woorden. Net als alles in de kroeg: zonder gevolgen.
import { PPM } from './pix.js';
import { gast, stuk } from './pub.js';

const pick = (l) => l[Math.floor(Math.random() * l.length)];
// plekken waar ze graag staan (m), met de kant die ze dan op kijken
const HOEK = [[7.7, 6.4, 'v'], [6.9, 5.4, 'a'], [10.7, 6.2, 'v'], [3.4, 7.4, 'v'], [4.4, 9.3, 'v'], [7.9, 9.2, 'v'], [12.5, 6.9, 'v'], [14.9, 6.9, 'a'], [10.8, 9.3, 'v'], [14.4, 9.6, 'v'], [3.3, 6.7, 'a']];
// Elk praatje: wat ze zegt, en drie reacties van Frans: meedoen, netjes afhouden of een smoesje. Alles blijft bij dubbelzinnige woorden (dezelfde toon als Patricia), en er volgt nooit iets op.
export const DAMES = {
  Fenna: { x: 7.7, y: 6.4, v: 1.5, roep: ['Psst, grote jongen!', 'Frans! Mijn gangetje is klaar!', 'Wie durft?', 'Aan de kant, Kees!'], praat: [
    ['Ik graaf al honderdnegentig jaar gangen, Frans. Maar zo\'n grote schep als die van jou zie je hier zelden.', [['Hij is net geslepen', 'Kijk, een man die zijn gereedschap onderhoudt! Kom, dan drinken we op je steel.', 'dans'], ['Die is van Ingrid', 'Dan leen ik hem alleen even. Ze krijgt hem schoon terug.'], ['Ik heb last van mijn rug!', 'Dan ga je toch liggen? Ik doe het graafwerk wel.']]],
    ['Weet je hoe kabouters zich voortplanten? In volle grond, na half mei, en vooral niet te dicht op elkaar.', [['Dat laatste is jammer', 'Zo! Hij is wakker, dames! Noor, pak een gieter!', 'dans'], ['Mijn moestuin is vol', 'Eén plekje, Frans. Ik neem bijna geen ruimte in.'], ['Ik ga even naar de kippen!', 'Haantjes lopen altijd weg als het spannend wordt.']]],
    ['Mijn bed is veel te groot voor mij alleen, Frans. Nou ja, het is een schoenendoos. Maar toch.', [['Ik kom wel even passen', 'Pas op, hij kraakt. Dan weet meteen de hele kroeg het.', 'dans'], ['Daar pas ik nooit in', 'Eén been is ook goed. Ik ben snel tevreden.'], ['Ik snurk heel hard!', 'Mooi. Dan hoort niemand mij.']]],
  ] },
  Trui: { x: 4.4, y: 9.3, v: 1.0, roep: ['Kom eens hier, kanjer.', 'Ik bijt niet. Meestal.', 'Rechtop, Frans! Mooi zo.', 'Toon, kijk de andere kant op!'], praat: [
    ['Driehonderdtwaalf jaar, Frans, en alles doet het nog. Wil je de handleiding zien, of leer je liever in de praktijk?', [['Ik ben een doener', 'Dat dacht ik al, met die handen. Begin maar met inschenken.', 'dans'], ['Ik heb al een vriendin', 'Dat had mijn tweede man ook. Eén avondje met mij, en toen niet meer.'], ['Ik lees nooit handleidingen!', 'Geen enkele man. En dan maar vragen waar alles zit.']]],
    ['Ik heb drie mannen versleten. De laatste ging met een glimlach. Ik zoek nog iemand voor de vierde ronde.', [['Waar moet ik tekenen?', 'Niet zo snel, haantje. Eerst je conditie testen. Sjaan, muziek!', 'dans'], ['Ik wil graag heel blijven', 'Dat zeiden die andere drie ook, de eerste avond.'], ['Ik moet op tijd naar bed!', 'Wat een toeval. Ik ook.']]],
    ['Ik heb zulke koude voeten, Frans. En jij ziet eruit als een lekkere warme kachel.', [['Kom maar tegen me aan', 'Zo, jij gloeit! Straks moet er bij mij nog iets uit.', 'dans'], ['De haard is daar, Trui', 'Die heb ik al geprobeerd. Maar die slaat geen arm om je heen.'], ['Mijn voeten zijn nog kouder!', 'Dan leggen we ze bij elkaar. Onder één deken, dat werkt het best.']]],
  ] },
  Noor: { x: 12.5, y: 6.9, v: 1.2, roep: ['Frans. Hier. Nu.', 'O ja? Bewijs het.', 'Ik zie je wel kijken.', 'Je bloost, Frans.'], praat: [
    ['Ik kaart niet om geld, Frans. Bij mij geldt: wie verliest, trekt iets uit.', [['Deel de kaarten maar', 'Ik heb al gedeeld. Je hebt verloren. Begin maar met je sokken.', 'dans'], ['Ik hou alles aan', 'Jammer. Dan moet ik het met mijn fantasie doen. Die is gelukkig heel goed.'], ['Ik heb maar één sok aan!', 'Dan ben je dus al begonnen. Fijn.']]],
    ['In mijn holle wilg is maar plek voor één. Wij moeten dus heel dicht tegen elkaar aan.', [['Ik maak me wel smal', 'Nee hoor, blijf maar lekker breed. Krap is juist gezellig.', 'dans'], ['Ik pas daar nooit in', 'Dat zei Sjaan ook van haar accordeon in de koffer. Gewoon even duwen.'], ['Ik heb hoogtevrees!', 'Het is op de begane grond, Frans. Verzin eens iets beters.']]],
    ['Ik schrijf een gedicht over jou, Frans. Het begint met je ogen en het eindigt met ontbijt.', [['Lees eens voor', 'Het middenstuk kan ik alleen fluisteren. Kom eens wat dichterbij.', 'dans'], ['Ik ontbijt met Ingrid', 'Dan schrap ik het ontbijt. De rest laat ik gewoon staan.'], ['Ik hou niet van gedichten!', 'Geen probleem. Dan slaan we de woorden over.']]],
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
    this.g.sound.giggle(0.7); this.p.ask(m.n, text, a.map(([label, back, dans]) => ({ label, fn: () => { this.g.sound.giggle(0.7); this.p.ask(m.n, back, [{ label: 'Proost!', fn: () => { if (dans) { this.p.dance = 4; this.g._hearts(m.x, m.y - 34); } } }]); } })));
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
        if (Math.hypot(p.x - m.x, p.y - m.y) < 26) { m.bij = (m.bij || 0) + dt; if (m.bij < 6) { m.rust = Math.max(m.rust, 1.5); continue; } } // staat Frans naast haar, dan blijft ze even staan
        if ((m.rust -= dt) > 0) continue;
        const vrij = HOEK.filter(([x, y]) => this.l.every((o) => { const e = o.pad[o.pad.length - 1] || [o.x, o.y]; return Math.hypot(e[0] - x * PPM, e[1] - y * PPM) > 22; })), naar = Math.random() < 0.35 && !this.l.some((o) => { const e = o.pad[o.pad.length - 1] || [o.x, o.y]; return o !== m && Math.hypot(e[0] - p.x, e[1] - p.y) < 34; }) , kant = p.x > m.x ? -1.4 : 1.4, h = naar ? [p.x / PPM + kant, p.y / PPM, 'v'] : pick(vrij); m.rust = 4 + Math.random() * 7; if (h) { m.pad = this.weg(m, h[0] * PPM, h[1] * PPM); m.eind = h[2]; m.bij = 0; } continue;
      }
      const [tx, ty] = m.pad[0], dx = tx - m.x, dy = ty - m.y, d = Math.hypot(dx, dy), s = m.q.v * PPM * dt;
      if (Math.hypot(p.x - m.x - dx, p.y - m.y - dy) < 11) { m.wacht = (m.wacht || 0) + dt; if (m.wacht > 1.2) { m.wacht = 0; m.pad = []; m.rust = 1.5; } continue; } // Frans staat in de weg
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
