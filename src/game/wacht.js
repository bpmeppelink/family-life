// Op wacht bij de reuzengroente: je eigen tuin bij nacht. Met je lamp jaag je weg wat eraan wil knagen. Sluipt er een struik rond, dan is het Henk.
import { MiniGames } from './minigames.js';
import { canvas, PPM } from './pix.js';
import { teken, PLEK } from './reus.js';

const W = 264, H = 176, TIJD = 24, LICHT = 22;
const SOORT = { slak: { v: 17, bang: 0.8, ogen: [13, 2] }, muis: { v: 62, bang: 0.3, ogen: [11, 5] }, haas: { v: 84, bang: 0.22, ogen: [17, 8] }, struik: { v: 13, bang: 2.4, ogen: [13, 14] } };
const WIE = { slak: ['slak', 'slak', 'slak', 'slak', 'slak', 'slak', 'muis', 'muis'], muis: ['muis', 'muis', 'muis', 'muis', 'muis', 'slak', 'slak', 'haas'], haas: ['haas', 'haas', 'haas', 'haas', 'haas', 'muis', 'slak'], henk: ['struik', 'slak', 'slak', 'muis', 'muis', 'haas'], '': ['slak', 'slak', 'muis', 'slak'] };
const woord = (x, t, X, Y, n, c) => { x.font = `${n}px "Jersey 15"`; x.textAlign = 'center'; x.fillStyle = '#100c18'; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1]]) x.fillText(t, X + a, Y + b); x.fillStyle = c; x.fillText(t, X, Y); };

Object.assign(MiniGames.prototype, {
  wacht({ plan = '', t }) {
    const g = this.g, f = g.floors[0], gx = W / 2, gy = 108, X = t.tx * PPM + 8 - gx, Y = t.ty * PPM + 14 - gy, dag = canvas(W, H), oud = [g.vw, g.vh], groot = () => g.reus.plaat(t.crop, t.reus.n, t.reus.hap); let reus = groot(); // de reus staat altijd vooraan, ook als er in de tuin iets voor staat
    { const x = dag.getContext('2d'); [g.vw, g.vh] = [W, H]; try { x.fillStyle = '#4c8c38'; x.fillRect(0, 0, W, H); const { crop } = t; t.crop = null; try { f.draw(x, X, Y, W, H, g.farm.actors(X, Y, W, H)); } finally { t.crop = crop; } } finally { [g.vw, g.vh] = oud; } }
    const nacht = canvas(W, H), n = nacht.getContext('2d'); n.drawImage(dag, 0, 0); n.globalCompositeOperation = 'multiply'; n.fillStyle = '#2c3c78'; n.fillRect(0, 0, W, H); n.globalCompositeOperation = 'source-over';
    const laag = canvas(W, H), l = laag.getContext('2d'), lijst = [...WIE[plan], ...['muis', 'haas', 'slak', 'haas', 'muis', 'haas'].slice(0, t.reus.n + 1)].map((k, i) => ({ k, i })) /* hoe groter de reus, hoe meer trek */, wissel = lijst.sort((a, b) => (a.k === 'struik' ? 0.45 : Math.random()) - (b.k === 'struik' ? 0.45 : Math.random()));
    const D = wissel.map(({ k }, i) => { const kant = Math.random() < 0.5 ? -1 : 1, hoek = (Math.random() - 0.35) * 1.5; return { k, st: 'wacht', op: 0.8 + i * (13 / wissel.length) + Math.random() * 0.8, x: gx + kant * (k === 'slak' ? 104 : k === 'struik' ? 128 : 146), y: Math.max(40, Math.min(H - 6, gy + Math.sin(hoek) * 62)), kant, bang: 0, t: Math.random() * 2, stil: 0 }; });
    const G = { vrij: true, text: 'Schijn op alles wat eraan wil knagen!', left: TIJD, hap: 0, lx: gx, ly: gy - 10 }; G.quit = () => { this.finish(0, 'Je viel in slaap op je krukje.', 0); return true; };
    G.auto = () => { G.left = 0; for (const d of D) if (d.k !== 'struik') d.st = 'weg'; else if (d.st !== 'weg') { G.left = 5; d.st = 'komt'; d.bang = 9; } };
    G.draw = (x, dt) => {
      const loopt = !this.over; if (loopt && this.time > 0.6) G.left -= dt; const [px, py] = this.ptr, a = px - G.lx, b = py - G.ly, ver = Math.hypot(a, b), stap = Math.min(ver, 250 * dt); if (ver > 0.5) { G.lx += (a / ver) * stap; G.ly += (b / ver) * stap; }
      for (const d of D) {
        const S = SOORT[d.k]; if (d.st === 'weg') continue; if (d.st === 'wacht') { if (loopt && TIJD - G.left >= d.op) d.st = 'komt'; else continue; } if (!loopt && d.st !== 'vlucht') continue; d.t += dt; const [, , w, h] = PLEK[`${d.k}-${{ slak: 'eet', muis: 'eet', haas: 'eet', struik: 'sta' }[d.k]}`], licht = Math.hypot(d.x - G.lx, d.y - h / 2 - G.ly) < LICHT + 2 && Math.abs(d.x - gx) < 124; d.licht = licht;
        if (d.st === 'vlucht') { d.x += d.kant * (d.k === 'slak' ? 60 : 150) * dt; if (Math.abs(d.x - gx) > 160) d.st = 'weg'; continue; }
        d.bang = Math.max(0, d.bang + (licht ? dt : -dt * 0.5));
        if (d.bang > S.bang) { if (d.k === 'struik') { d.st = 'betrapt'; G.henk = 1; this.finish(3, 'Betrapt! Die struik is Henk!', 0); continue; } d.st = 'vlucht'; this.sfx('dust'); this.puff(d.x, d.y - 4, ['#c8a468', '#8a5a34'], 5, 40, 60); continue; }
        if (d.st === 'eet') { if ((d.eet -= dt) <= 0) { G.hap++; this.sfx('eat'); this.puff(gx + d.kant * 14, gy - 12, ['#fff0c0', '#f0a030'], 9, 70, 120); d.st = 'vlucht'; if (d.k === 'struik' || G.hap > 1) this.finish(0, d.k === 'struik' ? 'De struik zaagde er een stuk af!' : 'Twee happen, en weg is een stuk!', 0); } continue; }
        if (licht && (d.k === 'struik' || d.k === 'haas')) continue; // in het licht staat hij stokstijf
        const rust = d.k === 'muis' ? d.t % 1.5 > 0.9 : d.k === 'haas' ? d.t % 1.7 > 0.75 : false; d.stil = rust; if (rust) continue; const u = gx + d.kant * 28 - d.x, v = gy + 3 - d.y, q = Math.hypot(u, v); if (q < 4) { d.st = 'eet'; d.eet = d.k === 'slak' ? 1.6 : 1.1; continue; } d.x += (u / q) * S.v * dt; d.y += (v / q) * S.v * dt;
      }
      if (loopt && G.left <= 0) this.finish(1, G.hap ? 'Eén hapje, maar hij staat er nog!' : 'De zon komt op. Er mist geen hap!', 0);
      const beest = (c, d) => { if (d.k === 'reus') { if (reus ||= groot()) c.drawImage(reus, gx - (reus.width >> 1), gy - reus.height + 2); return; } const st = d.k === 'struik' ? (d.st === 'betrapt' ? 'betrapt' : d.licht ? 'sta' : `loop${Math.floor(d.t * 4) % 2}`) : d.k === 'slak' ? (d.st === 'eet' ? 'eet' : `loop${Math.floor(d.t * 3) % 2}`) : d.st === 'eet' ? 'eet' : d.k === 'haas' ? (d.stil || (d.licht && d.st !== 'vlucht') ? 'zit' : 'ren') : d.stil ? 'loop' : 'ren', nm = `${d.k}-${st}`, [, , w, h] = PLEK[nm]; teken(c, nm, d.x - w / 2, d.y - h - (st === 'ren' && d.k === 'haas' ? Math.abs(Math.sin(d.t * 9)) * 5 : 0), (d.st === 'vlucht' ? -d.kant : d.kant) > 0); };
      const leeft = D.filter((d) => d.st !== 'wacht' && d.st !== 'weg').sort((p, q) => p.y - q.y), alles = [...leeft, { k: 'reus', y: gy }].sort((p, q) => p.y - q.y);
      // eerst alles bij nacht, daarna de lichtkring met dezelfde tuin bij lamplicht
      x.drawImage(nacht, 0, 0); l.globalCompositeOperation = 'source-over'; l.clearRect(0, 0, W, H); for (const d of alles) beest(l, d); l.globalCompositeOperation = 'source-atop'; l.fillStyle = 'rgba(20,28,72,0.72)'; l.fillRect(0, 0, W, H); x.drawImage(laag, 0, 0);
      l.globalCompositeOperation = 'source-over'; l.clearRect(0, 0, W, H); l.drawImage(dag, 0, 0); for (const d of alles) beest(l, d); l.globalCompositeOperation = 'multiply'; l.fillStyle = '#ffe8b0'; l.fillRect(0, 0, W, H); l.globalCompositeOperation = 'destination-in'; l.fillStyle = '#fff';
      { const r = LICHT + (Math.sin(this.time * 7) > 0.9 ? -1 : 0), cx = Math.round(G.lx), cy = Math.round(G.ly), ring = (k, al) => { x.save(); x.beginPath(); for (let j = -Math.round(r * k); j <= r * k; j++) { const w = Math.round(Math.sqrt(Math.max(0, r * r * k * k - j * j))); x.rect(cx - w, cy + j, w * 2, 1); } x.clip(); x.globalAlpha = al; x.drawImage(laag, 0, 0); x.restore(); }; ring(1.3, 0.3); ring(1.12, 0.5); ring(1, 1); }
      for (const d of leeft) if (!d.licht && d.st !== 'vlucht' && (d.t % 3.1 > 0.15)) { const S = SOORT[d.k], [, , w, h] = PLEK[`${d.k}-${{ slak: 'eet', muis: 'eet', haas: 'eet', struik: 'sta' }[d.k]}`], o = d.kant > 0 ? w - S.ogen[0] - 1 : S.ogen[0], ex = Math.round(d.x - w / 2 + o), ey = Math.round(d.y - h + S.ogen[1]); x.fillStyle = '#fff088'; x.fillRect(ex, ey, 2, 2); if (d.k === 'struik') x.fillRect(ex + 6, ey, 2, 2); }
      for (const d of leeft) if (d.k === 'struik' && d.bang > 0.15 && loopt) { const X2 = Math.round(d.x) - 15; x.fillStyle = '#100c18'; x.fillRect(X2 - 1, Math.round(d.y) - 44, 32, 6); x.fillStyle = '#ffd848'; x.fillRect(X2, Math.round(d.y) - 43, Math.round(30 * Math.min(1, d.bang / SOORT.struik.bang)), 4); if (d.bang < 1.2) woord(x, 'Hé, die struik loopt!', Math.max(56, Math.min(W - 56, d.x)), d.y - 48, 14, '#ffe860'); }
      if (G.henk) woord(x, '!!!', D.find((d) => d.k === 'struik').x, D.find((d) => d.k === 'struik').y - 40, 28, '#ffe860');
      if (loopt) { x.fillStyle = '#100c18'; x.fillRect(W / 2 - 41, 5, 82, 7); x.fillStyle = '#28305c'; x.fillRect(W / 2 - 40, 6, 80, 5); x.fillStyle = '#f8b030'; x.fillRect(W / 2 - 40, 6, Math.round(80 * (1 - Math.max(0, G.left) / TIJD)), 5); if (G.hap) woord(x, 'Nog één hap en het is mis!', W / 2, 170, 14, '#ffb0a0'); }
    };
    return G;
  },
});
