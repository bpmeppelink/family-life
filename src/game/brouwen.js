// Zelf bier brouwen in de studio: gerst en hop in de ketel, een paar nachten laten gisten en dan de flesjes eruit halen.
// Het brouwspel: houd vast om te stoken en laat los om af te koelen. De klok loopt alleen als de wijzer in het groene vlak staat.
import { MiniGames } from './minigames.js';
import { canvas, Pen, PPM } from './pix.js';
import { plaat, klaar, KLEIN, GROOT, DECOR } from './eten.js';
import { amount } from './items.js';
import ketel from '../images/spel/brouwketel.webp';

const W = 264, H = 176, STUDIO = 3, AT = [1.9, 9.95], STAND = [2.9, 9.1], PLANT = [1.75, 7.0];
export const NODIG = { gerst: 2, hop: 1 }, NACHTEN = 2, FLESJES = [2, 2, 3, 4]; // flesjes per aantal sterren
const BEELD = [0, 1, 2, 3].map(() => canvas(30, 38)); // scripts/brouwen.py
if (typeof Image !== 'undefined') { const v = new Image(); v.onload = () => BEELD.forEach((c, i) => c.getContext('2d').drawImage(v, -i * 30, 0)); v.src = ketel; }
const nachten = (n) => (n === 1 ? 'nog één nacht' : `nog ${n} nachten`);

export class Brouwen {
  constructor(game) { this.g = game; const f = this.f = game.floors[STUDIO]; this.e = f.add(BEELD[0], AT[0], AT[1], { alpha: 0, base: AT[1] }); }
  get b() { return this.g.state.brouw; } // er is pas een ketel als je een akker hebt: { n: nachten te gaan, fles: flesjes in de ketel }
  visuals() { const b = this.b; this.e.alpha = b ? 1 : 0; if (b && !this.vast) { this.vast = true; this.f.block([1, AT[1] - 0.75, AT[0] + 0.7, AT[1]]); this.f.props.plant.x += (PLANT[1] - PLANT[0]) * PPM; this.f.block([PLANT[1] - 0.3, 9.6, PLANT[1] + 0.3, 9.95]); } if (b) this.e.img = BEELD[b.n ? 1 : b.fles ? 3 : 0]; }
  night() { const b = this.b; if (!b || !b.n) return; b.n--; if (!b.n) b.meld = true; }
  update() {
    const g = this.g, b = this.b; if (b && b.n && g.floorIdx === STUDIO) this.e.img = BEELD[1 + (Math.floor(g.t * 2.2) % 2)];
    if ((b && !b.meld) || (!b && !g.land.akker) || !g.regina._calm()) return;
    if (b) { delete b.meld; g.hud.msg('Je bier is klaar! De flesjes staan bij de ketel in de studio.', 4); return; }
    g.state.brouw = { n: 0, fles: 0 }; this.visuals(); g.saver.soon(); g.hud.say('Manny: Nu jij een echte akker hebt, Frans, heb ik iets voor je. Mijn oude brouwketel! Hij staat in je studio.\nMet gerst en hop brouw je er je eigen bier in. Het eerste flesje is voor mij, toch?');
  }
  actions(add) {
    const b = this.b, g = this.g, s = g.state; if (!b) return;
    add(STUDIO, STAND, 1.0, b.n ? 'Brouwketel (gist)' : b.fles ? `Flesjes pakken (${b.fles})` : 'Bier brouwen', () => {
      if (b.n) { g.hud.msg(`Blub. Blub. Het bier gist ${nachten(b.n)}.`, 3); return; }
      if (b.fles) { const n = b.fles; b.fles = 0; s.bag.schuurbier = (s.bag.schuurbier || 0) + n; g.sound.sfx('pop'); g._gain(4); this.visuals(); g.saver.soon(); g.hud.menus.ask(`${n} flesjes Ezinger Goud, met je eigen etiket erop!\nZe zitten in je rugzak. Daar kun je ze verkopen aan vaste klanten.`, [{ label: 'Proost!' }], GROOT.etiket); return; }
      const mist = Object.entries(NODIG).some(([k, n]) => (s.bag[k] || 0) < n);
      if (mist) { g.hud.msg(`Voor bier heb je ${amount(2, 'gerst')} en ${amount(1, 'hop')} nodig. Je hebt ${s.bag.gerst || 0} gerst en ${s.bag.hop || 0} hop.`, 4); return; }
      g.hud.menus.ask(`Wil je bier brouwen met ${amount(2, 'gerst')} en ${amount(1, 'hop')}?\nDaarna moet het twee nachten gisten.`, [{ label: 'Brouwen!', fn: () => this.brouw() }, { label: 'Nu niet' }], GROOT.schuurbier);
    });
  }
  brouw() {
    const g = this.g, s = g.state, b = this.b; g.hud.mini.play('brouwen', (st) => {
      for (const [k, n] of Object.entries(NODIG)) { s.bag[k] -= n; if (!s.bag[k]) delete s.bag[k]; }
      b.n = NACHTEN; b.fles = FLESJES[st]; this.visuals(); g._gain(8 + st * 2); g.prog.ev('brouw'); g.saver.soon();
      g.hud.msg(`Dat worden ${b.fles} flesjes. Over twee nachten is je bier klaar.`, 4);
    });
  }
  drink() { const g = this.g, s = g.state; if (!s.bag.schuurbier || g.busy > 0) return; s.bag.schuurbier--; if (!s.bag.schuurbier) delete s.bag.schuurbier; g.prog.ev('bier'); g._drink(); }
}

const STAP = [
  { doel: 0.58, item: 'gerst', zin: 'Vasthouden is stoken. Blijf in het groen!' },
  { doel: 0.88, item: 'hop', zin: 'De hop erin! Nu moet het flink koken.' },
  { doel: 0.24, item: 'schuurbier', zin: 'Laat los, het bier moet afkoelen.' },
];
const DUUR = 4, BREED = 0.085; // zo lang (seconden) moet elke stap goed staan, en hoe breed het groene vlak is
const lijst = (P, x, y, w, h) => { P.rect(x - 3, y - 3, w + 6, h + 6, '#2a1008'); P.rect(x - 2, y - 2, w + 4, h + 4, '#c47434'); P.rect(x - 2, y - 2, w + 4, 1, '#f8c070'); P.rect(x - 2, y + h + 1, w + 4, 1, '#7c3c18'); P.rect(x - 1, y - 1, w + 2, h + 2, '#2a1008'); };

Object.assign(MiniGames.prototype, {
  brouwen() {
    const im = [0, 1, 2, 3, 4, 5].map((n) => plaat(DECOR[`ketel-${n}`])), ic = STAP.map((q) => plaat(KLEIN[q.item]));
    const G = { text: STAP[0].zin, par: [24, 33, 19], n: 0, T: 0.12, vuur: 0, tijd: 0, vol: 0, nieuw: 1 };
    G.key = (c) => { if (c === 'Space') { G.kb = !G.kb; this.began = true; } }; G.auto = () => { this.began = true; G.n = 2; G.tijd = DUUR; };
    G.draw = (x, dt) => {
      const P = new Pen(x), t = this.time, aan = (this.down || G.kb) && t > 0.35 && !this.over, q = STAP[G.n], w = BREED * (1 - this.lvl * 0.1), doel = q.doel + Math.sin(t * 0.9) * 0.03;
      G.vuur += ((aan ? 1 : 0) - G.vuur) * Math.min(1, dt * 6); if (!this.over) G.T = Math.max(0.03, G.T + (G.vuur * 0.55 - 0.15 - 0.16 * G.T) * dt);
      const goed = Math.abs(G.T - doel) < w; G.vol = Math.max(0, G.vol - dt); G.nieuw = Math.min(1, G.nieuw + dt * 1.6);
      if (G.T > 1 && !this.over) { G.T = 0.97; G.vuur = 0; G.kb = false; if (!G.vol) { G.vol = 1.2; G.tijd = Math.max(0, G.tijd - 1); this.sfx('sizzle'); this.puff(132, 48, ['#ffffff', '#f8e8c0', '#f0c060'], 34, 170, 220, 3, 1); this.cap.textContent = 'Overgekookt! Rustig stoken.'; } }
      else if (!G.vol && !this.over && this.cap.textContent !== q.zin) this.cap.textContent = q.zin;
      if (goed && !this.over && this.began) {
        G.tijd += dt; if (G.tijd >= DUUR) {
          if (G.n < 2) { G.n++; G.tijd = 0; G.nieuw = 0; this.sfx('pop'); this.puff(132, 88, G.n === 1 ? ['#b8dc60', '#78a830', '#fff8d0'] : ['#ffffff', '#ffe89c', '#f0b838'], 26, 120, 90, 3, 0.9); }
          else { const s = this.parStars(); this.finish(s, ['', 'Het is bier. Dat is al heel wat!', 'Dat wordt een lekker biertje!', 'Perfect gebrouwen!'][s], s); }
        }
      }
      // de ketel: twee beeldjes per stap, sneller als het heter is
      const f = G.n * 2 + (Math.floor(t * (1.2 + G.T * 4)) % 2), schud = G.T > 0.93 ? Math.round(Math.sin(t * 46)) : 0; if (klaar(im[0])) x.drawImage(im[0], schud, 0); if (f && klaar(im[f])) x.drawImage(im[f], schud, 0);
      if (G.nieuw < 1 && klaar(ic[G.n]) && G.n < 2) for (let i = 0; i < 3; i++) { const u = Math.min(1, G.nieuw * 1.3 - i * 0.12); if (u > 0 && u < 1) x.drawImage(ic[G.n], Math.round(250 - 134 * u), Math.round(60 + 16 * u - Math.sin(u * Math.PI) * 46)); }
      // vlammen onder de ketel, zo hoog als je stookt
      if (G.vuur > 0.04) { x.fillStyle = `rgba(255,130,30,${0.16 * G.vuur})`; x.beginPath(); x.ellipse(132, 172, 104, 34, 0, 0, 7); x.fill(); const kleur = [[1, '#b83418'], [0.8, '#f07820'], [0.55, '#ffc038'], [0.28, '#fff4b0']]; for (const [k, c] of kleur) for (let X = 68; X < 196; X += 2) { const u = (X - 68) / 128, bol = Math.sin(u * Math.PI), tong = 0.35 + 0.65 * Math.abs(Math.sin(X * 0.21 + Math.sin(t * 5 + X * 0.05) * 0.9)), h = Math.round((6 + 14 * tong + 4 * Math.sin(t * 13 + X)) * G.vuur * (0.35 + 0.65 * bol) * k), y0 = 164 + Math.round(bol * 11); if (k > 0.6 || tong > 0.72) P.rect(X, y0 - h - (k < 0.6 ? 2 : 0), 2, k < 0.6 ? Math.round(h * 0.8) : h + 1, c); } }
      if (!this.over && Math.random() < dt * (4 + 30 * G.T)) this.fx.push({ x: 78 + Math.random() * 104, y: 70 + Math.random() * 30, vx: (Math.random() - 0.5) * 10, vy: -16 - G.T * 26, g: 0, t: 0.7 + Math.random() * 0.7, c: 'rgba(255,255,255,0.42)', s: 2 + (Math.random() * 3 | 0) });
      // de thermometer
      const tx = 16, ty = 24, th = 112, py = (v) => Math.round(ty + th - v * th); lijst(P, tx - 6, ty - 6, 22, th + 14); P.rect(tx - 6, ty - 6, 22, th + 14, '#fff4d8'); P.rect(tx - 6, ty - 6, 22, 1, '#ffffff');
      for (let i = 0; i <= 10; i++) P.rect(tx + 8, py(i / 10), i % 5 ? 3 : 6, 1, '#8c6844');
      const a = py(doel + w), b = py(doel - w); P.rect(tx - 5, a, 20, b - a, goed ? '#54c848' : '#9cd888'); P.rect(tx - 5, a, 20, 1, '#1c6c2c'); P.rect(tx - 5, b - 1, 20, 1, '#1c6c2c');
      P.rect(tx - 2, ty - 3, 9, th + 7, '#2a1008'); P.rect(tx - 1, ty - 2, 7, th + 5, '#dcecf4'); const y = py(Math.min(1, G.T)); P.rect(tx - 1, y, 7, ty + th + 3 - y, '#d02c28'); P.rect(tx, y, 2, ty + th + 3 - y, '#ff8070'); P.rect(tx - 1, ty - 2, 1, th + 5, '#ffffff');
      P.poly([[tx + 17, y - 5], [tx + 17, y + 6], [tx + 7, y + 0.5]], '#2a1008'); P.poly([[tx + 15, y - 2], [tx + 15, y + 3], [tx + 10, y + 0.5]], goed ? '#ffe858' : '#f04038');
      // rechts de drie stappen, met een balkje voor hoe ver je bent
      STAP.forEach((k, i) => { const X = 216, Y = 32 + i * 46, u = i < G.n ? 1 : i > G.n ? 0 : Math.min(1, G.tijd / DUUR), nu = i === G.n; lijst(P, X, Y, 40, 38); P.rect(X, Y, 40, 38, nu ? '#fff4d8' : '#d8b888'); if (klaar(ic[i])) { x.globalAlpha = i > G.n ? 0.45 : 1; const m = ic[i], z = Math.min(28 / m.width, 28 / m.height, 1); x.drawImage(m, Math.round(X + 20 - (m.width * z) / 2), Math.round(Y + 15 - (m.height * z) / 2), Math.round(m.width * z), Math.round(m.height * z)); x.globalAlpha = 1; } P.rect(X + 2, Y + 30, 36, 6, '#2a1008'); P.rect(X + 3, Y + 31, 34, 4, '#8c5c38'); P.rect(X + 3, Y + 31, Math.round(34 * u), 4, u >= 1 ? '#ffd038' : '#54c848'); P.rect(X + 3, Y + 31, Math.round(34 * u), 1, '#ffffff'); });
    };
    return G;
  },
});
