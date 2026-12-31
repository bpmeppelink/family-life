// Tuinieren met uitdaging. Ster 3: laat iets rijps staan en het wordt een reus, maar 's nachts knaagt er iets aan. Ster 6: je eigen ras (ras.js).
// Ster 9: een wedstrijd tegen boer Henk, die vals speelt. Alles gebeurt in de tuin zelf: sporen in de aarde vertellen wie er vannacht komt.
import { canvas, PPM } from './pix.js';
import { CROPS } from './farm.js';
import { ITEMS, amount } from './items.js';
import { GROOT, plaat, klaar } from './eten.js';
import { PLEKKEN, zet, beeld, naam as rasNaam, AARD, kruisbaar } from './ras.js';
import { isWinter } from './kalender.js';
import { MIJL } from './vaardig.js';
import velUrl from '../images/knagers.webp';
import './wacht.js';

const TUIN = 0, MAAT = [0, 3, 6, 10, 15, 22], BREED = [0, 23, 28, 33, 38, 43], KOST = 10, WACHT = 12, RUST = 14, PRIJS = 150; // MAAT = zoveel keer zo groot als normaal
export const PLEK = { 'haas-zit': [0, 0, 26, 21], 'haas-ren': [26, 0, 26, 21], 'haas-eet': [52, 0, 26, 21], 'muis-loop': [78, 0, 18, 12], 'muis-ren': [96, 0, 18, 12], 'muis-eet': [114, 0, 18, 12], 'slak-loop0': [132, 0, 18, 11], 'slak-loop1': [150, 0, 18, 11], 'slak-eet': [168, 0, 18, 11], 'struik-sta': [186, 0, 30, 34], 'struik-loop0': [0, 34, 30, 34], 'struik-loop1': [30, 34, 30, 34], 'struik-betrapt': [60, 34, 30, 34], bier: [90, 34, 18, 12], val: [108, 34, 20, 11], net: [128, 34, 54, 20], beker: [182, 34, 20, 26], vlag0: [0, 68, 32, 42], vlag1: [32, 68, 32, 42], vlag2: [64, 68, 32, 42], 'spoor-slak': [96, 68, 58, 28], 'spoor-muis': [154, 68, 58, 28], 'spoor-haas': [0, 110, 58, 28], 'spoor-henk': [58, 110, 58, 28] }; // scripts/knagers.py
const VEL = typeof Image === 'undefined' ? null : Object.assign(new Image(), { src: velUrl });
export const teken = (x, n, X, Y, om = false) => { const [a, b, w, h] = PLEK[n]; if (!om) { x.drawImage(VEL, a, b, w, h, Math.round(X), Math.round(Y), w, h); return; } x.save(); x.translate(Math.round(X) + w, Math.round(Y)); x.scale(-1, 1); x.drawImage(VEL, a, b, w, h, 0, 0, w, h); x.restore(); };
const BEKER = [14.3, 26.9], VLAG = [15.4, 29.8];

const SPOOR = { slak: 'Er loopt een glimmend spoor door de aarde.', muis: 'Er zit een vers gaatje in de aarde.', haas: 'Er staan pootafdrukken: twee lange en twee korte.', henk: 'Er staan afdrukken van laarzen, maat 46.', '': 'Je ziet geen sporen in de aarde.' };
const RES = { bier: 'een bakje bier', val: 'een val met pindakaas', net: 'een net' }, TEGEN = { slak: 'bier', muis: 'val', haas: 'net', henk: 'bier' };
const pick = (l) => l[Math.floor(Math.random() * l.length)], dagen = (n) => (n === 1 ? 'één nacht' : `${n} nachten`), cap = (t) => t[0].toUpperCase() + t.slice(1);
const HAP = { slak: 'Een dikke naaktslak heeft vannacht van je {r} gegeten.', muis: 'Een muis heeft vannacht een gang in je {r} geknaagd.', haas: 'Een haas heeft vannacht een hap uit je {r} genomen.', henk: 'Er is vannacht een stuk van je {r} afgezaagd. Er ligt zaagsel, en een kauwgompapiertje van de boerenbond.' };
const GOED = { slak: 'In het bakje bier ligt een naaktslak te slapen. Hij snurkt. Je {r} is nog heel!', muis: 'De val is dicht en de pindakaas is op. Je zet de muis bij Henk over de heg. Je {r} is nog heel!', haas: 'Er zit haar in het net. De haas ging met lege maag naar huis. Je {r} is nog heel!' };

export class Reus {
  constructor(game) { this.g = game; this.wait = 5; this.kunst = new Map(); game.farm.reus = this; }
  get s() { return (this.g.state.tuin ||= { ras: [null, null, null], wint: 0 }); }
  get ster() { return this.g.prog.skill('tuin'); }
  laad() { PLEKKEN.forEach((k, i) => zet(this.g, k, this.s.ras[i])); }

  // ================= de reuzengroente =================
  get tile() { for (const t of this.g.farm.tiles.values()) if (t.reus && t.crop) return t; return null; }
  kan(t) { const c = CROPS[t.crop]; return !!c && !c.regrow && !c.veld && t.crop !== 'wiet' && !!GROOT[t.crop] && this.g.farm.stage(t) === 4; }
  naam(t) { return `reuzen${CROPS[t.crop].name.toLowerCase()}`; }
  maat(t) { return t ? Math.max(1, Math.round(MAAT[t.reus.n] * (1 - 0.2 * t.reus.hap))) : 0; }
  stuks(t) { return Math.max(1, 1 + t.reus.n - t.reus.hap); }
  // het grote plaatje van de groente, verkleind, met happen eruit en een donkere rand
  plaat(kind, n, hap) {
    const bron = beeld[kind] || (/^ras/.test(kind) ? null : plaat(GROOT[kind])); if (!bron || (bron instanceof Image && !klaar(bron))) return null; const id = `${kind === 'ras1' || kind === 'ras2' || kind === 'ras3' ? CROPS[kind].name : kind}/${n}/${hap}`; if (this.kunst.has(id)) return this.kunst.get(id);
    const W = bron.width, H = bron.height, a = canvas(W, H), q = a.getContext('2d', { willReadFrequently: true }); q.drawImage(bron, 0, 0); const D = q.getImageData(0, 0, W, H).data; let x0 = W, y0 = H, x1 = 0, y1 = 0; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (D[(y * W + x) * 4 + 3] > 99) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    const bw = x1 - x0 + 1, bh = y1 - y0 + 1, z = BREED[n] / Math.max(bw, bh), w = Math.round(bw * z), h = Math.round(bh * z), c = canvas(w + 2, h + 2), x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; x.drawImage(a, x0, y0, bw, bh, 1, 1, w, h);
    for (const [u, v, r] of [[0.95, 0.5, 0.2], [0.08, 0.72, 0.18]].slice(0, hap)) { const X = 1 + u * w, Y = 1 + v * h, R = r * Math.min(w, h) + 2, rond = (e, d, s) => { x.beginPath(); x.arc(X + e, Y + d, s, 0, 7); x.fill(); }; x.globalCompositeOperation = 'source-atop'; x.fillStyle = '#b8803c'; rond(0, 0, R + 2); x.fillStyle = '#fff0c0'; rond(0, 0, R + 1); x.globalCompositeOperation = 'destination-out'; rond(0, -R * 0.6, R * 0.7); rond(0, R * 0.55, R * 0.7); x.globalCompositeOperation = 'source-over'; }
    const im = x.getImageData(0, 0, w + 2, h + 2), P = im.data, vol = new Uint8Array((w + 2) * (h + 2)); for (let i = 0; i < vol.length; i++) { vol[i] = P[i * 4 + 3] > 110 ? 1 : 0; P[i * 4 + 3] = vol[i] * 255; }
    for (let y = 0; y < h + 2; y++) for (let X = 0; X < w + 2; X++) { const i = y * (w + 2) + X; if (!vol[i] && ((X && vol[i - 1]) || (X < w + 1 && vol[i + 1]) || (y && vol[i - w - 2]) || (y < h + 1 && vol[i + w + 2]))) { P[i * 4] = 44; P[i * 4 + 1] = 24; P[i * 4 + 2] = 28; P[i * 4 + 3] = 255; } }
    x.putImageData(im, 0, 0); this.kunst.set(id, c); return c;
  }
  // farm.js vraagt hoe de reus eruitziet; de spullen eromheen staan ervoor
  teken(t, cx, cy) {
    const r = t.reus, im = this.plaat(t.crop, r.n, r.hap); if (!im) return null; const x = t.tx * PPM + 8 - (im.width >> 1), y = t.ty * PPM + 16 - im.height, out = [{ base: t.ty * PPM + 14, sh: { img: im, x, y }, drawFn: (c) => c.drawImage(im, x - cx, y - cy) }];
    if (r.res && r.res !== 'wacht') { const [, , w, h] = PLEK[r.res], X = t.tx * PPM + 8 + (r.res === 'net' ? -w / 2 : r.res === 'bier' ? -(im.width >> 1) - 9 : (im.width >> 1) - 8), Y = t.ty * PPM + 20 - h; out.push({ base: t.ty * PPM + 21, drawFn: (c) => teken(c, r.res, X - cx, Y - cy) }); }
    return out;
  }
  under(x, cx, cy) { const t = this.tile; if (t && t.reus.plan) teken(x, `spoor-${t.reus.plan}`, t.tx * PPM + 8 - 29 - cx, t.ty * PPM - 6 - cy); }
  actors() {
    if (this.g.floorIdx !== TUIN) return []; const out = [], T = this.s, zet = (n, [a, b]) => { const [, , w, h] = PLEK[n], x = a * PPM - (w >> 1), y = b * PPM - h; out.push({ base: b * PPM, drawFn: (c, cx, cy) => teken(c, n, x - cx, y - cy) }); };
    if (T.wint) zet('beker', BEKER); if (T.vlag > this.g.state.day) zet(`vlag${Math.floor(this.g.t * 5) % 3}`, VLAG); return out;
  }

  venster(t) {
    const g = this.g, r = t.reus, T = this.s, n = this.stuks(t), nog = T.wed ? T.wed.day - g.state.day : 0;
    const l = [`${cap(this.naam(t))}, ${this.maat(t)} keer zo groot als normaal.${r.hap ? (r.hap > 1 ? ' Er zijn twee happen uit. Nog één en hij is weg.' : ' Er is een hap uit.') : ''}`, SPOOR[r.plan || ''], r.res === 'wacht' ? 'Vannacht houd je zelf de wacht.' : r.res ? `Er staat ${RES[r.res]} klaar.` : r.n > 4 ? 'Groter wordt hij niet.' : 'Vannacht groeit hij verder.', nog > 0 ? `Nog ${dagen(nog)} tot de wedstrijd tegen Henk.` : ''];
    g.hud.menus.ask(l.filter(Boolean).join('\n'), [...(r.res ? [] : [{ label: 'Beschermen', fn: () => this.bescherm(t) }]), { label: `Oogsten (${n} ${n === 1 ? 'stuk' : 'stuks'})`, fn: () => this.oogstReus(t) }, { label: 'Laten staan' }], GROOT[t.crop]);
  }
  bescherm(t) {
    const g = this.g, s = g.state, koop = (k) => ({ label: `${cap(RES[k].replace(/^een /, ''))} (${KOST})`, fn: () => { if (s.coins < KOST) { g.sound.sfx('bad'); g.hud.msg('Daar heb je geen munten voor.', 2.5); return; } g.drama.pay(-KOST); t.reus.res = k; g.hud.msg(`Je zet ${RES[k]} neer. Nu maar hopen dat het de goede is.`, 3); g.saver.soon(); } });
    g.hud.menus.ask(`${SPOOR[t.reus.plan || '']}\nWat zet je vannacht neer? Kies je verkeerd, dan heb je er niets aan. Zelf de wacht houden werkt tegen alles, maar morgen ben je moe.`, [koop('bier'), koop('val'), koop('net'), { label: 'Zelf op wacht', fn: () => { t.reus.res = 'wacht'; g.hud.msg('Zodra je gaat slapen, begint je wacht.', 3); g.saver.soon(); } }], GROOT[t.crop]);
  }
  oogstReus(t) {
    const g = this.g, s = g.state, k = t.crop, n = this.stuks(t), m = this.maat(t), nm = this.naam(t);
    g._work(0.8, 'pop', 'hand', () => {
      delete t.reus; g.farm.harvest(t.tx, t.ty); s.bag[k] = (s.bag[k] || 0) + n; g.drama.happy(2 + n * 2); for (let i = 0; i < n; i++) g._pop(t.tx, t.ty, k); g._gain(4 + n * 3); g._applyVisuals(); g.prog.ev('harvest', 1, k); this.s.top = Math.max(this.s.top || 0, m);
      g.hud.msg(`Frans tilt met twee armen. De ${nm} was ${m} keer zo groot als normaal!\nJe krijgt ${amount(n, k)}.`, 4); this.oogst(k);
    });
  }
  // na elke oogst: van een eigen ras houd je zaad over, en de eerste keer ontdek je wat het kan
  oogst(k) {
    const i = PLEKKEN.indexOf(k), r = this.s.ras[i]; if (!r) return; const s = this.g.state; s.seeds[k] = (s.seeds[k] || 0) + 1; if (r.ken) return;
    r.ken = 1; zet(this.g, k, r); this.g.hud.say(`Je eerste ${CROPS[k].name.toLowerCase()}! En je ontdekt meteen wat er zo bijzonder aan is.\n${AARD[CROPS[k].aard]}`); this.g.saver.soon();
  }

  // ================= de nacht =================
  // wie op wacht staat, gaat eerst de tuin in
  sleep(done) {
    const t = this.tile; if (!t || t.reus.res !== 'wacht' || t.reus.uit !== undefined) return false;
    this.g.hud.mini.play('wacht', (n) => { t.reus.uit = n; done(); }, { plan: t.reus.plan || '', t }); return true;
  }
  night() { // vlak voor de planten groeien; geeft terug wat Frans 's ochtends ziet
    const g = this.g, s = g.state, T = this.s, out = []; if (T.vlag > s.day) g.drama.happy(-3); this.moe = false; let t = this.tile;
    if (!t) {
      if (this.ster < 3) return out; t = [...g.farm.tiles.values()].filter((q) => q.crop && this.kan(q)).sort((a, b) => CROPS[b.crop].price - CROPS[a.crop].price)[0]; if (!t) return out;
      t.reus = { n: 1, hap: 0 }; out.push(`Je liet een rijpe ${CROPS[t.crop].name.toLowerCase()} staan, en die is vannacht doorgegroeid. Hij is al ${MAAT[1]} keer zo groot!${T.reuzen ? '' : '\nGeef hem elke dag water, dan groeit hij verder. Maar kijk goed naar de sporen in de aarde. Er heeft nog iemand trek.'}`); T.reuzen = (T.reuzen || 0) + 1; return out;
    }
    const r = t.reus, k = r.plan, c = CROPS[t.crop], nm = this.naam(t), zeg = (q) => out.push(q.replaceAll('{r}', nm)), op = r.res === 'wacht' && r.uit !== undefined, nat = t.watered || t.wet; let hap = false;
    if (k === 'henk' && T.wed) T.wed.geweest = 1;
    if (op) { this.moe = true; if (r.uit === 3 && T.wed) T.wed.betrapt = 'lamp'; hap = !r.uit; if (hap) zeg(`Je hield de wacht, maar je was te laat. Er is een hap uit je {r}.`); else if (r.uit !== 3) zeg('Je hield de wacht tot de zon opkwam. Je {r} staat er nog, maar je bent wel moe.'); }
    else if (k && c.aard === 'gil') zeg('Vannacht begon je {r} te gillen. Wie het ook was, die is allang het dorp uit.');
    else if (c.aard === 'taai' && (k === 'slak' || k === 'muis')) zeg('Er ligt een half tandje naast je {r}. Veel te taai!');
    else if (k && r.res === TEGEN[k]) { if (k === 'henk') { if (T.wed) T.wed.betrapt = 'bier'; } else zeg(GOED[k]); }
    else if (k) { hap = true; zeg(HAP[k] + (r.res === 'wacht' ? ' Je viel om van de slaap, dus er stond niemand op wacht.' : r.res ? ` Aan ${RES[r.res].replace('een ', r.res === 'val' ? 'de ' : 'het ')} had hij geen boodschap.` : '')); }
    if (hap && ++r.hap > 2) { delete t.reus; t.crop = null; t.age = 0; out.pop(); out.push(`Er is niets meer over van je ${nm}. Alleen een steeltje, en iemand met buikpijn.`); g.drama.happy(-6); return out; }
    if (nat) { const m = Math.min(5, r.n + (c.aard === 'reus' ? 2 : 1)); if (m > r.n && !out.length) zeg(`Je {r} is weer gegroeid. Hij is nu ${Math.round(MAAT[m] * (1 - 0.2 * r.hap))} keer zo groot als normaal.`); r.n = m; } else zeg('Je {r} had geen water gehad en is niet gegroeid.');
    delete r.res; delete r.uit; delete r.plan; return out;
  }
  morning() { // de nieuwe dag: wie laat er vandaag sporen achter?
    const g = this.g, s = g.state, T = this.s, t = this.tile, w = T.wed, out = [], nog = w ? w.day - s.day : 0; if (this.moe) s.energy = Math.min(75, s.energy); this.moe = false;
    if (T.wiedt >= s.day) s.chores.weeds = [];
    if (t && !t.reus.plan) { const p = Math.random(), slak = isWinter() ? 'haas' : 'slak'; t.reus.plan = w && nog > 0 && !w.geweest && (nog < 3 || Math.random() < 0.25) ? 'henk' : p < 0.28 ? slak : p < 0.56 ? 'muis' : p < 0.82 ? 'haas' : ''; }
    if ([...g.farm.tiles.values()].some((q) => q.crop && CROPS[q.crop].aard === 'gil' && g.farm.stage(q) === 4)) { s.energy = Math.min(85, s.energy); const k = T.ras.find((q) => q && !q.ken); if (!k) out.push('Om vier uur begon er iets in de tuin te gillen. Je groente dus.'); }
    if (w && (nog === 5 || nog === 1)) out.push(nog === 1 ? `Morgen is de wedstrijd tegen Henk!${t ? '' : ' En jij hebt nog geen reuzengroente.'}` : `Nog ${dagen(nog)} tot de wedstrijd tegen Henk.${t ? '' : ' Laat snel iets rijps staan, dan wordt het een reus.'}`);
    return out;
  }

  // ================= elke tel =================
  update(dt) {
    const g = this.g, s = g.state; this.wait -= dt; if (this.wait > 0) return; this.wait = 1.5; const h = s.time / 60, T = this.s, l = this.ster; if (g.floorIdx !== TUIN || g.drama.hot || !g.drama.calm || s.quest.i < 1 || h < 8 || h >= 20) return;
    const nieuw = MIJL.tuin.stap.find((q) => q.at < 9 && q.at <= l && q.at > (T.verteld || 0)); if (nieuw) { T.verteld = nieuw.at; g.hud.say(`Je bent zo goed in tuinieren dat je iets nieuws kunt: ${nieuw.naam.toLowerCase()}!\n${nieuw.uitleg}`); g.saver.soon(); this.wait = 10; return; }
    if (T.wed && T.wed.betrapt) this.betrapt(); else if (T.wed && s.day >= T.wed.day) { if (h >= 9) this.keuring(); } else if (!T.wed && l >= 9 && s.day >= (T.vraag || 0)) this.uitdaging();
  }

  // ================= de wedstrijd tegen boer Henk =================
  uitdaging() {
    const g = this.g, T = this.s, s = g.state, keer = T.keer || 0, d = g.drama; g.sound.sfx('bel');
    d.scene(keer ? [['Henk', T.wint ? 'Zo, Frans. Die beker staat nog steeds in de verkeerde tuin. Ik wil hem terug.' : 'Zo, Frans. Durf je nog een keer tegen mij? Ik heb nieuwe mest. Je ruikt het vast al.'], ['Henk', `Over ${WACHT} dagen, bij jou in de tuin. De grootste groente wint.`]]
      : [['Henk', 'Frans! Jij denkt dat je kunt tuinieren, hè? Ik win al elf jaar de prijs voor de grootste groente van Ezinge.'], ['Henk', 'Weet je hoe dat komt? Er doet nooit iemand anders mee. Dat noem ik respect.'], ['Henk', `Over ${WACHT} dagen komt Juf Marloes meten. Mijn pompoen tegen jouw grootste reus. Of durf je niet?`]],
    [{ label: 'Kom maar op!', fn: () => { T.keer = keer + 1; T.wed = { day: s.day + WACHT, henk: Math.min(20, 12 + 3 * (T.wint || 0)), vals: Math.random() < 0.6 ? 1 : 0 }; g.hud.say(`De wedstrijd is over ${WACHT} dagen. Zorg dat er dan een reuzengroente in je tuin staat.\nEn kijk uit voor laarzen, maat 46.`); g.saver.soon(); } }, { label: 'Nu even niet', fn: () => { T.vraag = s.day + 7; g.hud.say('Henk loopt lachend weg. Je hoort hem drie straten verder nog.'); g.saver.soon(); } }]);
  }
  betrapt() {
    const g = this.g, T = this.s, w = T.wed, d = g.drama, r = this.tile ? this.naam(this.tile) : 'reuzengroente', bier = w.betrapt === 'bier', klaar = (tekst) => { delete w.betrapt; g.hud.say(tekst); g.saver.soon(); };
    d.scene([[bier ? 'Frans' : 'Henk', bier ? `Hé! Naast mijn ${r} ligt boer Henk te slapen, met takken in zijn haar en een zaag in zijn hand. Het bakje bier is leeg.` : 'Zet die lamp uit! Ik ben een struik. Ik sta hier al jaren.'], ['Henk', bier ? 'Hè? Waar ben ik? Dit is... slaapwandelen. Met een zaag. Dat komt voor in de familie.' : 'Goed. Ik ben geen struik. Dit is een zaag, ja. Zeg het alsjeblieft tegen niemand, Frans.']], [
      { label: 'Ik houd mijn mond', fn: () => { w.schuld = 1; d.weet('Henk', 'Frans betrapte me met een zaag in zijn tuin. Hij zei niets. Ik sta bij hem in het krijt.'); klaar('Henk knikt en kijkt naar zijn laarzen.\nHenk: Dat vergeet ik niet. En dat komt van iemand die alles vergeet.'); } },
      { label: 'Ik vertel het iedereen', fn: () => { w.vals = 0; w.henk -= 3; d.weet('Henk', 'Frans vertelde het hele dorp dat ik een struik was.'); klaar('Binnen een uur weet heel Ezinge het. Anita heeft er al een lied over.\nHenk durft nu niet meer vals te spelen.'); } },
      { label: 'Ik pak hem terug', fn: () => { w.terug = 1; w.henk -= 6; klaar(`Je sluipt naar de boerderij en neemt een flinke hap uit de pompoen van Henk. Hij smaakt naar mest.\nAls dat maar niet uitkomt.`); } }]);
  }
  keuring() {
    const g = this.g, T = this.s, w = T.wed, d = g.drama, t = this.tile, M = 'Marloes', zaagt = w.terug && Math.random() < 0.4, ik = t ? Math.max(1, this.maat(t) - (zaagt ? 3 : 0)) : 0, hij = Math.max(4, w.henk) + (w.vals ? 6 : 0);
    if (!t) { d.scene([[M, 'Goedemiddag, Frans! Ik kom meten voor de wedstrijd. Waar staat jouw reus?'], [M, 'O. Je hebt er geen. Dan heeft Henk gewonnen, en dat ligt niet aan zijn pompoen.']], [{ label: 'Volgende keer beter', fn: () => this.verloren(w) }]); return; }
    const raar = w.vals ? pick(['Gek. De pompoen van Henk piept zachtjes als de wind erlangs waait.', 'Gek. Ik tilde de pompoen van Henk met één hand op. Hij woog bijna niets.', 'Gek. Toen een kip tegen de pompoen van Henk aan liep, stuiterde ze terug.']) : pick(['Gek. De pompoen van Henk kraakt als je hem optilt. En Henk ook.', 'Gek. Er woont een worm in de pompoen van Henk. Ze groetten elkaar.', 'Gek. De pompoen van Henk ruikt naar scheerschuim. Henk zegt dat dat mest is.']);
    const eind = (win, extra) => { g.hud.menus.ask(`${extra ? `${extra}\n` : ''}${win ? 'De beker voor de grootste groente van Ezinge gaat naar Frans!' : 'De winnaar is boer Henk. Hij huilt een beetje, maar dat is hooikoorts, zegt hij.'}`, [{ label: win ? 'Ja!' : 'Gefeliciteerd dan', fn: () => (win ? this.gewonnen(w) : this.verloren(w)) }], d.g.hud.menus.plaatje(`wie:${M}`)); };
    d.scene([[M, 'Goedemiddag, Frans! Ik heb het meetlint van school bij me. Iedereen is er. Zelfs de burgemeester belde af.'], ...(zaagt ? [[M, 'Eerst iets vervelends. In de pompoen van Henk zit een hap, en ernaast lag jouw klomp. Dat kost je drie punten.']] : []), [M, `Jouw ${this.naam(t)} is ${ik} keer zo groot als normaal. De pompoen van Henk ${hij} keer.`], [M, raar]], [
      { label: 'Henk speelt vals!', fn: () => { if (w.vals) { d.weet('Henk', 'Mijn pompoen was een skippybal. Frans zag het als enige.'); eind(true, 'Juf Marloes prikt met haar speld. PANG! De pompoen van Henk was een oranje geverfde skippybal.'); } else { d.weet('Henk', 'Frans noemde me een valsspeler, en deze keer was het eerlijk. Dat deed zeer.'); eind(ik - 3 >= hij, 'Juf Marloes prikt met haar speld. Er komt sap uit. De pompoen is echt! Voor die beschuldiging gaan er drie punten van jou af.'); } } },
      { label: 'Geef de uitslag maar', fn: () => eind(ik >= hij, w.vals && ik < hij ? 'Achter de rug van juf Marloes stopt Henk snel een fietspomp in zijn broekzak.' : '') }]);
  }
  slot() { const T = this.s; T.wed = null; T.vraag = this.g.state.day + RUST; this.g.saver.soon(); }
  gewonnen(w) {
    const g = this.g, T = this.s; T.wint = (T.wint || 0) + 1; T.vlag = 0; T.wiedt = g.state.day + 7; this.slot(); g.drama.pay(PRIJS); g.drama.happy(20); g._confetti(); g.sound.sfx('quest'); g.drama.weet('Marloes', 'Frans had de grootste groente van Ezinge. De kinderen willen er nu ook een.');
    g.hud.say(`Je wint ${PRIJS} munten en de beker. Hij staat op je terras te blinken.\nHenk: Een man een man, een woord een woord. Ik wied een week lang jouw onkruid.${w.schuld ? ' En over die zaag hebben we het nooit meer.' : ''}`);
  }
  verloren(w) {
    const g = this.g, T = this.s; this.slot(); if (w.schuld) { g.hud.say('Henk: Ik had een vlag bij me voor in jouw gras. Maar jij hield je mond over die zaag. Dus ik houd mijn vlag in mijn broek.\nHenk staat niet meer bij je in het krijt.'); return; }
    T.vlag = g.state.day + 7; g.drama.happy(-8); g.sound.sfx('bad'); g.hud.say('Henk plant de vlag van zijn partij midden in jouw gras. Hij blijft een week staan. Elke ochtend als je hem ziet, zakt je humeur een beetje.');
  }

  // ================= je eigen ras =================
  kruisbaar(k) { return this.ster >= 6 && kruisbaar(k); }
  kruis(a, b) {
    const g = this.g, T = this.s, s = g.state; if (!(s.bag[a] > 0 && s.bag[b] > 0) || a === b) return; const oud = T.ras.findIndex((r) => r && r.a === a && r.b === b), vrij = T.ras.indexOf(null);
    if (oud >= 0 || vrij >= 0) { this.maak(a, b, oud >= 0 ? oud : vrij); return; }
    g.hud.menus.ask('Er passen maar drie eigen rassen in je zaadkistje. Welke doe je weg? De planten en de zaadjes ervan verdwijnen dan ook.', [...T.ras.map((r, i) => ({ label: rasNaam(r.a, r.b), fn: () => this.maak(a, b, i, true) })), { label: 'Toch niet kruisen' }], null, 'stapel');
  }
  async maak(a, b, i, weg = false) {
    const g = this.g, T = this.s, s = g.state, k = PLEKKEN[i]; for (const q of [a, b]) if (!--s.bag[q]) delete s.bag[q]; const n = rasNaam(a, b);
    if (Math.random() < 0.25) { g.sound.sfx('bad'); g.hud.menus.ask(pick(['Het werd een bruine drab die naar natte sokken ruikt. Dit wordt geen nieuwe groente.', 'Er kwam even een plantje op. Het keek om zich heen en ging weer terug de grond in.', 'Het ontplofte zachtjes. Je hebt nog dagen groente in je oren.']) + '\nJe bent beide groenten kwijt.', [{ label: 'Nog eens proberen', fn: () => g.hud.menus.book('bag') }, { label: 'Laat maar' }]); g.saver.soon(); return; }
    const nieuw = !T.ras[i] || weg; if (weg) { for (const t of g.farm.tiles.values()) if (t.crop === k) { t.crop = null; t.age = 0; delete t.reus; } for (const q of [s.bag, s.seeds, s.crate]) delete q[k]; }
    if (nieuw) T.ras[i] = { a, b }; s.seeds[k] = (s.seeds[k] || 0) + 3; g._gain(nieuw ? 15 : 5); g.saver.soon(); if (nieuw) await zet(g, k, T.ras[i]); g.sound.sfx('quest'); g._confetti();
    g.hud.menus.ask(`${nieuw ? `Het is gelukt! Dit is de ${n.toLowerCase()}. Hij bestaat nergens anders op de wereld.` : `Het is weer gelukt: meer zaad voor de ${n.toLowerCase()}!`}\nJe krijgt 3 zaadjes. Hij groeit in elk seizoen.${T.ras[i].ken ? '' : ' Wat hij kan, ontdek je bij de eerste oogst.'}`, [{ label: 'Meteen zaaien', fn: () => { g.seedKind = k; g.tool = 'seeds'; } }, { label: 'Bewaren' }], GROOT[k]);
  }
}
