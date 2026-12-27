// Patricia: net als Regina schuift ze af en toe met een klusje in beeld. Nee zeggen kost niets, ze probeert het gewoon opnieuw.
// Regina en Patricia vragen nooit tegelijk iets, en een klusje van Patricia vervalt als je het te lang laat liggen.
import { STUDIO_AT } from './regina.js';

const dry = (g) => [...g.farm.tiles.values()].filter((t) => t.crop && !t.watered).length;
export const TASKS = [
  { id: 'onkruid', q: 'Buk jij nog eens voor me, Frans? Trek vier plukjes onkruid uit. Ik zit al klaar voor het raam.', short: 'Bukken voor Patricia', ev: 'weed', n: 4, find: /Onkruid wieden/, can: (g, c) => c.weeds.length >= 4 },
  { id: 'raam', q: 'Jouw ramen zijn zo vies, ik kan bijna niet naar binnen kijken. Lap er eens eentje. Zonder shirt mag ook.', short: 'Raam lappen voor Patricia', ev: 'window', find: /Raam lappen/, can: (g, c) => Object.values(c.windows).some(Boolean) },
  { id: 'aaien', q: 'Aai je kippen eens voor me. Dan kan ik vast zien hoe zacht je handen zijn.', short: 'Kippen aaien voor Patricia', ev: 'pet', n: 2, can: (g) => g.state.chickens.filter(Boolean).length >= 2 && !g.state.petted.some(Boolean) },
  { id: 'vuilnis', q: 'Zet je vuilnis eens buiten. Toevallig sta ik dan ook net buiten. In mijn badjas.', short: 'Vuilnis voor Patricia', ev: 'trash', find: /Vuilniszak pakken|grijze container/, can: (g, c) => c.trash !== 'none' },
  { id: 'bad', q: 'Ga eens lekker in bad, Frans. Vanaf mijn zolder kijk ik zo jouw badkamer in.', short: 'In bad voor Patricia', ev: 'bath', find: /In bad/, can: (g, c) => c.bath !== false },
  { id: 'roeien', q: 'Mijn man is al buiten adem als hij de trap op gaat. Laat jij eens zien hoelang je kunt roeien?', short: 'Roeien voor Patricia', ev: 'row', find: /Roeien/, can: (g, c) => c.row !== false && g.state.energy > 30 },
  { id: 'sproeien', q: 'Ik hou van een man die goed kan sproeien. Geef eens drie plantjes water. Ik word al nat van het kijken.', short: 'Sproeien voor Patricia', ev: 'water', n: 3, can: (g) => dry(g) >= 3 && g.state.water >= 3 },
  { id: 'kachel', q: 'Ik heb het zo koud, Frans. Stook jij je kachel eens flink op? Dan kom ik me zo bij jou opwarmen.', short: 'Kachel voor Patricia', ev: 'stove', find: /Kachel|Hout pakken/, can: (g) => !g.state.stove },
  { id: 'bed', q: 'Maak je bed eens netjes op. Je weet nooit wie er vanavond nog in wil.', short: 'Bed opmaken voor Patricia', ev: 'bed', find: /Bed opmaken/, can: (g, c) => c.bed },
  { id: 'eieren', q: 'Raap je eitjes eens, Frans. Voorzichtig, hè? Niet te hard knijpen.', short: 'Eieren voor Patricia', ev: 'egg', find: /Eieren rapen/, can: (g) => g.state.eggs > 0 },
  { id: 'zuigen', q: 'Pak je stofzuiger er eens bij en zuig vijf stofwolkjes op. Ik word altijd zo rustig van dat gebrom.', short: 'Zuigen voor Patricia', ev: 'dust', n: 5, can: (g, c) => c.dust.length >= 5 },
  { id: 'was', q: 'Hang je was eens buiten. Ik wil al weken weten of je boxers draagt of slips.', short: 'Was voor Patricia', ev: 'laundry', find: /^Was /, can: (g, c) => c.laundry === 'full' },
  { id: 'muziek', q: 'Speel eens een nummer voor me in je studio. Ik wil zien wat jij met die vingers kunt.', short: 'Muziek voor Patricia', ev: 'jam', find: /spelen$|^Drummen/, can: (g) => g.state.helped >= STUDIO_AT },
];
const THANKS = ['Ik heb alles gezien, Frans. Echt alles. Mijn verrekijker is beslagen.', 'Wat ben jij handig! Mijn man heeft twee linkerhanden en die doen allebei niks.', 'Zo! Daar moet ik even van gaan liggen. Er is nog plek naast me.', 'Als jij zo doorgaat, Frans, verhuis ik mijn man naar de logeerkamer.', 'Heerlijk om een man te zien die iets afmaakt.', 'Tegen Regina zeg ik dat je geweldig bent in huis. De rest hou ik voor me.', 'Kijk nou, je zweet helemaal. Zal ik je even droog komen wrijven?', 'Ik heb een nat washandje voor je klaargelegd. En mezelf ook.'];
const COMES = ['Zo goed! Ik kom je even persoonlijk bedanken. Doe de deur maar vast van het slot.', 'Daar krijg je een kusje voor. Blijf waar je bent, ik kom eraan!'];
const NO = ['Nee? Ik hou wel van een beetje tegenstand.', 'Jammer. Dan vraag ik het straks nog een keer, maar dan met minder aan.', 'Bang voor Regina? Dat maakt het juist spannend, schat.', 'Oké. Maar je weet me te vinden. Roze gordijntjes, deur op een kier.'];
const LATE = ['Laat maar, Frans. Ik doe het zelf wel. Zoals altijd.', 'Duurt het zo lang? Dat ben ik niet van je gewend.'];
const FIRST = 75, PAUSE = 70, SHOW = 16, LIMIT = 110; // seconden

export class Patricia {
  constructor(game) { this.g = game; this.wait = FIRST; this.show = 0; this.offer = null; this.done = []; this.said = null; this.held = 0; }
  get cur() { const r = this.g.state.pat; return r ? TASKS.find((t) => t.id === r.id) : null; }
  get busy() { return !!(this.offer || this.cur); }
  pick(l) { const m = l.filter((x) => x !== this.said); this.said = m[Math.floor(Math.random() * m.length)]; return this.said; }
  update(dt) {
    const g = this.g, s = g.state, r = g.regina, calm = r._calm(); g.hud.patricia(this.offer && calm ? this.offer : null, this.cur);
    if (!calm) return;
    if (this.offer) { this.show -= dt; if (this.show <= 0) this.refuse(true); return; }
    if (this.cur) { s.pat.t -= dt; if (s.pat.t <= 0) { s.pat = null; this.wait = PAUSE; g.hud.say(`Patricia: ${this.pick(LATE)}`); } return; }
    this.held = r.cur ? this.held + dt : 0; this.wait -= dt;
    if (this.wait > 0 || r.offer || (r.cur && this.held < 60) || g.bell.waiting || g.bell.away || s.time >= 22 * 60) return;
    const fits = (t) => t.can(g, s.chores) && !(r.cur && r.cur.ev === t.ev); let list = TASKS.filter((t) => fits(t) && !this.done.includes(t.id));
    if (!list.length) { this.done = []; list = TASKS.filter(fits); } if (!list.length) { this.wait = 20; return; }
    this.offer = list[Math.floor(Math.random() * list.length)]; this.done.push(this.offer.id); this.show = SHOW; g.sound.sfx('quest');
  }
  accept() { const t = this.offer, g = this.g; if (!t) return; this.offer = null; if (!t.can(g, g.state.chores)) { this.wait = 10; return; } g.state.pat = { id: t.id, have: 0, t: LIMIT }; }
  refuse(silent = false) { if (!this.offer) return; this.offer = null; this.wait = PAUSE; if (!silent) this.g.hud.msg(`Patricia: ${this.pick(NO)}`, 4); }
  drop() { if (!this.cur) return; this.g.state.pat = null; this.wait = PAUSE; this.g.hud.msg(`Patricia: ${this.pick(NO)}`, 4); }
  night() { this.offer = null; this.g.state.pat = null; this.wait = FIRST; }
  ev(kind, n) {
    const g = this.g, s = g.state, t = this.cur; if (this.offer && this.offer.ev === kind) { this.offer = null; this.wait = 20; }
    if (!t || t.ev !== kind) return;
    s.pat.have += n; if (s.pat.have < (t.n || 1)) return;
    s.pat = null; this.wait = PAUSE; s.coins += 10; s.happy = Math.min(100, s.happy + 3);
    const comes = Math.random() < 0.35 && g.bell.thanks(); // soms komt ze zelf langs om je te bedanken
    g.hud.say(`Patricia: ${this.pick(comes ? COMES : THANKS)}\nJe krijgt 10 munten.`); g._hearts(g.player.x, g.player.y - 34); g.prog.xp(8);
  }
}
