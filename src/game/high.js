// Gegeten van iets met wiet erin, of een joint gerookt (joint.js): eerst merkt Hans niks, dan golft de wereld, krijgt hij diepe gedachten en trek, en daarna is hij gaar.
import { canvas } from './pix.js';

const WAIT = 7, LEN = 34, EXTRA = 9; // seconden tot het begint, basisduur, en extra per sterkte
const pick = (l) => l[Math.floor(Math.random() * l.length)];
const THINK = {
  buiten: ['Hebben kippen eigenlijk knieën?', 'Dat gras is zo... groen, man.', 'Ik voel de wortels groeien.', 'Zou een wolk weten dat hij een wolk is?', 'Die kip weet meer dan ze zegt.'],
  binnen: ['Wie heeft bedacht dat dit een stoel heet?', 'De koelkast zingt. Best mooi.', 'Mijn handen zijn echt heel ver weg.', 'Is een trap naar boven ook naar beneden?', 'Waarom ging ik ook alweer hierheen?'],
};
const TEXTS = ['Sabine appt: Waarom stuur jij mij een foto van een wortel?\nHans: Kijk dan hoe oranje hij is.', 'Sabine belt: Je praat zo langzaam. Gaat het wel?\nHans: Ik... heb... een kip geaaid.', 'Sabine appt: Je hebt me net elf hartjes en een pompoen gestuurd.\nHans: Zo voel ik me.', 'Sabine belt: Waar lach je zo om?\nHans: Zeg het woord "lepel" nog eens.'];
const ROOK = ['Sabine appt: Ik zie op je foto alleen maar mist. Is het zo koud daar?\nHans: Nee hoor. Heel... zacht weer.', 'Sabine belt: Je hoest. Word je ziek?\nHans: Nee schat. Ik was de tuin aan het... inademen.', 'Sabine appt: Waarom heb je me een foto van een wolk gestuurd?\nHans: Die heb ik zelf gemaakt.'];
const START = ['Hé... de vloer ademt.', 'O. Daar is het.', 'Wauw. Kleuren.'];
const TINT = ['#ff9ad0', '#ffd070', '#90f0a0', '#80c8ff', '#c8a0ff'];

export class High {
  constructor(game) { this.g = game; this.k = 0; this.word = ''; this.wordT = 0; this.next = 0; }
  get on() { const h = this.g.state.high; return !!h && h.wait <= 0; }
  get speed() { return this.on ? 0.72 : 1; }
  // extra energie en hartjes uit gewoon eten zolang hij trek heeft
  get munchies() { return this.on ? 1.5 : 1; }
  eat(n) {
    const g = this.g, s = g.state;
    if (s.high) { s.high.t = Math.min(90, s.high.t + 15); s.high.n = Math.min(3, s.high.n + 1); s.energy = Math.max(5, s.energy - 12); g.hud.msg('Nog eentje? Hans wordt ineens heel stil. Dat was er misschien een te veel.', 4); return; }
    s.high = { n, wait: WAIT, t: LEN + EXTRA * n, food: 0 }; g.hud.msg('Best lekker! Hans merkt er alleen niks van...', 3.5);
  }
  // een joint werkt sneller dan eten
  smoke(n) {
    const g = this.g, s = g.state;
    if (s.high) { s.high.t = Math.min(90, s.high.t + 15); s.high.n = Math.min(3, s.high.n + 1); s.high.rook = 1; s.energy = Math.max(5, s.energy - 12); g.hud.msg('Nog een joint? Hans kijkt heel lang naar zijn schoenen. Mooie schoenen.', 4); return; }
    s.high = { n, wait: 2.5, t: LEN + EXTRA * n, food: 0, rook: 1 }; g.hud.msg('Lekker, van eigen bodem. Hans blaast de laatste wolk uit...', 2.5);
  }
  snack() { const h = this.g.state.high; if (h) h.food++; }
  night() { this.g.state.high = null; this.k = 0; this.wordT = 0; }
  say(t, sec = 3.6) { this.word = t; this.wordT = sec; }
  update(dt) {
    const g = this.g, s = g.state, h = s.high, calm = g.phase === 'play' && !g._sleeping && !g._switching && !g.hud._dlgOpen;
    const to = Math.max(this.on ? Math.min(1, 0.45 + h.n * 0.18) * Math.min(1, h.t / 5) : 0, g.pub.haze > 0 ? 0.6 * Math.min(1, g.pub.haze / 5) : 0); this.k += Math.max(-dt * 0.4, Math.min(dt * 0.25, to - this.k)); this.wordT = Math.max(0, this.wordT - dt);
    if (!h || !calm || g.under) return; // in de kroeg staat de klok stil
    if (h.wait > 0) { h.wait -= dt; if (h.wait <= 0) { this.say(pick(START)); this.next = 7; this.hint = 3.5; g.sound.sfx('app'); } return; }
    if (!g.gnome.hide) { h.t -= dt; this.next -= dt; } // tijdens verstoppertje raakt het niet uitgewerkt
    if (this.hint > 0) { this.hint -= dt; if (this.hint <= 0) g.hud.say('Hans is zo stoned als een garnaal. Hij loopt traag, maar heeft enorme trek. Gewoon eten geeft nu veel meer energie en hartjes.'); if (this.hint <= 0 && g.gnome.owned) g.hud.say('Hoorde je dat? Er fluisterde iemand. Het leek wel... de tuinkabouter?'); }
    if (this.next <= 0 && h.t > 5 && !(g.gnome.wordT > 0)) { this.next = 9 + Math.random() * 4; const l = THINK[g.floorIdx === 0 ? 'buiten' : 'binnen'].filter((q) => q !== this.word); this.say(pick(l)); }
    if (h.t <= 0) {
      const hungry = !h.food, l = h.rook ? ROOK : TEXTS; s.high = null; if (hungry) s.energy = Math.max(5, s.energy - 10);
      g.hud.say(hungry ? 'Het is uitgewerkt. Hans rammelt van de honger en is gaar.' : 'Het is uitgewerkt. Gelukkig heeft Hans goed gegeten!'); if (s.today.high !== s.day && !g.under) { s.today.high = s.day; g.hud.say(pick(l)); }
    }
  }
  // over het beeld: golvende stroken, zachte wisselende kleuren en een denkwolkje
  draw(ctx) {
    const g = this.g, k = this.k, t = g.t, W = g.vw, H = g.vh, S = g.S; if (k > 0.02) {
      const c = ctx.canvas;
      if (!g.sky.low) {
        const b = this.buf ||= canvas(8, 8); if (b.width !== c.width || b.height !== c.height) { b.width = c.width; b.height = c.height; } b.getContext('2d').drawImage(c, 0, 0);
        ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); const h = 3 * S; for (let y = 0; y < c.height; y += h) { const d = Math.round(Math.sin(y / S / 17 + t * 1.5) * 2.6 * k + Math.sin(y / S / 41 - t * 0.8) * 1.6 * k) * S; if (d) { const n = Math.min(h, c.height - y); ctx.drawImage(b, 0, y, c.width, n, d, y, c.width, n); } } ctx.restore();
      }
      const u = t / 2.6, i = Math.floor(u) % 5, f = u % 1; ctx.globalCompositeOperation = 'soft-light'; for (const [q, a] of [[i, 1 - f], [(i + 1) % 5, f]]) { ctx.globalAlpha = 0.7 * k * a; ctx.fillStyle = TINT[q]; ctx.fillRect(0, 0, W, H); } ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
      for (let q = 0; q < 12; q++) { // bloemetjes en sterretjes die langzaam omhoog drijven
        if (q / 12 > k) break; const x = Math.round((q * 83 + Math.sin(t * 0.7 + q) * 12) % W), y = Math.round(H + 10 - ((t * (9 + (q % 4) * 3) + q * 47) % (H + 20))), col = TINT[q % 5]; ctx.fillStyle = col;
        if (q % 3) { ctx.fillRect(x - 2, y, 2, 2); ctx.fillRect(x + 2, y, 2, 2); ctx.fillRect(x, y - 2, 2, 2); ctx.fillRect(x, y + 2, 2, 2); ctx.fillStyle = '#fff4b0'; ctx.fillRect(x, y, 2, 2); } else { ctx.fillRect(x - 2, y, 5, 1); ctx.fillRect(x, y - 2, 1, 5); }
      }
    }
    if (g.phase !== 'play') return; g.gnome.bubble(ctx); g.pub.bubble(ctx); if (this.wordT > 0 && !(g.nacht.wolk > 0 && !g.nacht.live)) this.bubble(ctx, this.word, g.player.x, g.player.y - 40, this.wordT, 6);
  }
  // wolkje met tekst boven een punt in de wereld
  bubble(ctx, text, wx, wy, left, dx = 0) {
    const g = this.g, W = g.vw;
      ctx.font = '10px "Jersey 15", monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const w = 2 * Math.ceil(ctx.measureText(text).width / 2) + 12, px = Math.round(wx - g.cam.x), py = Math.round(wy - g.cam.y), x = Math.max(4 + w / 2, Math.min(W - 4 - w / 2, px + dx)), over = g.hud.bezet(x - w / 2, py - 24, w, 20), v = over ? -1 : 1, y = over ? py + 60 : py - 14; // geen plek boven het hoofd: dan eronder
      const box = (o, c) => { ctx.fillStyle = c; ctx.fillRect(x - w / 2 - o + 2, y - 8 - o, w - 4 + o * 2, 16 + o * 2); ctx.fillRect(x - w / 2 - o, y - 6 - o, w + o * 2, 12 + o * 2); const p1 = v > 0 ? py - 2 : py + 45, p2 = v > 0 ? py + 4 : py + 40; ctx.fillRect(px + 2 - o, p1 - o, 5 + o * 2, 3 + o * 2); ctx.fillRect(px - 1 - o, p2 - o, 3 + o * 2, 2 + o * 2); };
      ctx.globalAlpha = Math.min(1, left * 3); box(1, '#3c2850'); box(0, '#fffaf0'); ctx.fillStyle = '#3c2850'; ctx.fillText(text, x, y + 0.5); ctx.globalAlpha = 1;
  }
}
