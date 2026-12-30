// Patricia appt: klusjes, uitnodigingen en zomaar wat geflirt. Je telefoon trilt en het bericht opent pas als je erop tikt.
// Nee zeggen kost niets, ze probeert het gewoon opnieuw.
// Sabine en Patricia vragen nooit tegelijk iets, en een klusje van Patricia vervalt als je het te lang laat liggen.
import { UNLOCK } from './regina.js';
import { MUZIEK } from './quests.js';
import { rng } from './pix.js';

const dry = (g) => [...g.farm.tiles.values()].filter((t) => t.crop && !t.watered).length;
export const TASKS = [
  { id: 'onkruid', q: 'Buk jij nog eens voor me, Hans? Trek vier plukjes onkruid uit. Ik zit al klaar voor het raam.', doe: 'Onkruid wieden', short: 'Bukken voor Patricia', ev: 'weed', n: 4, find: /Onkruid wieden/, can: (g, c) => c.weeds.length >= 4 },
  { id: 'raam', q: 'Jouw ramen zijn zo vies, ik kan bijna niet naar binnen kijken. Lap er eens eentje. Zonder shirt mag ook.', doe: 'Een raam lappen', short: 'Raam lappen voor Patricia', ev: 'window', find: /Raam lappen/, can: (g, c) => Object.values(c.windows).some(Boolean) },
  { id: 'aaien', q: 'Aai je kippen eens voor me. Dan kan ik vast zien hoe zacht je handen zijn.', doe: 'Kippen aaien', short: 'Kippen aaien voor Patricia', ev: 'pet', n: 2, can: (g) => g.state.chickens.filter(Boolean).length >= 2 && !g.state.petted.some(Boolean) },
  { id: 'vuilnis', q: 'Zet je vuilnis eens buiten. Toevallig sta ik dan ook net buiten. In mijn badjas.', doe: 'Vuilnis buiten zetten', short: 'Vuilnis voor Patricia', ev: 'trash', find: /Vuilniszak pakken|grijze container/, can: (g, c) => c.trash !== 'none' },
  { id: 'bad', q: 'Ga eens lekker in bad, Hans. Vanaf mijn zolder kijk ik zo jouw badkamer in.', doe: 'In bad gaan', short: 'In bad voor Patricia', ev: 'bath', find: /In bad/, can: (g, c) => c.bath !== false },
  { id: 'roeien', q: 'Mijn man is al buiten adem als hij de trap op gaat. Laat jij eens zien hoelang je kunt roeien?', doe: 'Roeien', short: 'Roeien voor Patricia', ev: 'row', find: /Roeien/, can: (g, c) => c.row !== false && g.state.energy > 30 },
  { id: 'sproeien', q: 'Ik hou van een man die goed kan sproeien. Geef eens drie plantjes water. Ik word al nat van het kijken.', doe: 'Plantjes water geven', short: 'Sproeien voor Patricia', ev: 'water', n: 3, can: (g) => dry(g) >= 3 && g.state.water >= 3 },
  { id: 'kachel', q: 'Ik heb het zo koud, Hans. Stook jij je kachel eens flink op? Dan kom ik me zo bij jou opwarmen.', doe: 'De kachel aansteken', short: 'Kachel voor Patricia', ev: 'stove', find: /Kachel|Hout pakken/, can: (g) => !g.state.stove },
  { id: 'bed', q: 'Maak je bed eens netjes op. Je weet nooit wie er vanavond nog in wil.', doe: 'Bed opmaken', short: 'Bed opmaken voor Patricia', ev: 'bed', find: /Bed opmaken/, can: (g, c) => c.bed },
  { id: 'eieren', q: 'Raap je eitjes eens, Hans. Voorzichtig, hè? Niet te hard knijpen.', doe: 'Eieren rapen', short: 'Eieren voor Patricia', ev: 'egg', find: /Eieren rapen/, can: (g) => g.state.eggs > 0 },
  { id: 'zuigen', q: 'Pak je stofzuiger er eens bij en zuig vijf hoopjes vuil op. Ik word altijd zo rustig van dat gebrom.', doe: 'Stofzuigen', short: 'Zuigen voor Patricia', ev: 'dust', n: 5, can: (g, c) => c.dust.length >= 5 },
  { id: 'was', q: 'Hang je was eens buiten. Ik wil al weken weten of je boxers draagt of slips.', doe: 'De was doen', short: 'Was voor Patricia', ev: 'laundry', find: /^Was /, can: (g, c) => c.laundry === 'full' },
  { id: 'muziek', q: 'Speel eens een nummer voor me in je studio. Ik wil zien wat jij met die vingers kunt.', doe: 'Een nummer spelen', short: 'Muziek voor Patricia', ev: 'jam', find: MUZIEK, can: (g) => g.state.helped >= UNLOCK.piano || g.band.here },
];
const THANKS = ['Ik heb alles gezien, Hans. Echt alles. Mijn verrekijker is beslagen.', 'Wat ben jij handig! Mijn man heeft twee linkerhanden en die doen allebei niks.', 'Zo! Daar moet ik even van gaan liggen. Er is nog plek naast me.', 'Als jij zo doorgaat, Hans, verhuis ik mijn man naar de logeerkamer.', 'Heerlijk om een man te zien die iets afmaakt.', 'Tegen Sabine zeg ik dat je geweldig bent in huis. De rest hou ik voor me.', 'Kijk nou, je zweet helemaal. Zal ik je even droog komen wrijven?', 'Ik heb een nat washandje voor je klaargelegd. En mezelf ook.'];
const COMES = ['Zo goed! Ik kom je even persoonlijk bedanken. Doe de deur maar vast van het slot.', 'Daar krijg je een kusje voor. Blijf waar je bent, ik kom eraan!'];
const NO = ['Nee? Ik hou wel van een beetje tegenstand.', 'Jammer. Dan vraag ik het straks nog een keer, maar dan met minder aan.', 'Bang voor Sabine? Dat maakt het juist spannend, schat.', 'Oké. Maar je weet me te vinden. Roze gordijntjes, deur op een kier.'];
const LATE = ['Laat maar, Hans. Ik doe het zelf wel. Zoals altijd.', 'Duurt het zo lang? Dat ben ik niet van je gewend.'];
const YES = ['Mmm, wat gewillig. Zo heb ik ze graag.', 'Ik pak vast mijn verrekijker!', 'Braaf, Hans. Ik kijk mee.', 'Oeh, ik ga er even voor zitten.', 'Daar krijg je van mij iets lekkers voor.', 'Ik doe mijn gordijn alvast open.'];
// zomaar een appje: vraag, en per antwoord wat ze terugstuurt
const CHAT = [
  { id: 'slaap', eve: true, q: 'Slaap je al? Ik lig hier maar te woelen in mijn eentje.', a: [['Ja, bijna', 'Zal ik je een slaapliedje komen zingen? Ik weet dat je alleen ligt.'], ['Tel schaapjes', 'Ik tel liever buurmannen. Ik kom steeds tot één.']] },
  { id: 'lek', q: 'Oeps, deze was voor de loodgieter: kom snel, het lekt hier overal!', a: [['Moet ik helpen?', 'Nou... als jij toch een grote tang hebt.'], ['Succes met hem!', 'Die is allang weer weg. Twee minuten, het stelde niks voor.']] },
  { id: 'spiegel', q: 'Ik sta voor de spiegel en ik weet niet wat ik aan moet. Rood, zwart of niks?', a: [['Een dikke trui', 'Saai! Maar goed, wat ik eronder draag ziet toch niemand. Helaas.'], ['Eh... rood?', 'Goede keuze. Je ziet het vanzelf als ik weer aanbel.']] },
  { id: 'vissen', q: 'Mijn man is een weekend vissen. Weet je wat hij nooit vangt? Mij.', a: [['Wat sneu voor hem', 'Voor hem wel. Ik heb een veel leukere visser op het oog.'], ['Ik hou niet van vis', 'Geeft niks. Ik bijt vanzelf.']] },
  { id: 'kraken', q: 'Ik hoor jouw bed tot hier kraken. Of wens ik dat gewoon?', a: [['Dat is de trap', 'Op de trap kan ook, hoor.'], ['Dat wens je', 'Betrapt. Ik wens wel meer.']] },
  { id: 'geur', q: 'Wat ruikt er toch zo lekker bij jou? Zeg alsjeblieft dat jij het zelf bent.', a: [['Dat is de soep', 'Dan kom ik een keer je lepel aflikken.'], ['Kippenmest', 'Zelfs dat staat jou goed.']] },
  { id: 'gordijn', q: 'Ik heb nieuwe gordijnen. Heel dunne. Kijk vanavond maar eens of je erdoorheen kunt kijken.', a: [['Ik kijk niet, hoor', 'Dat zei je gisteren ook, en toen zwaaide je.'], ['Mooie kleur', 'Zie je wel dat je kijkt!']] },
  { id: 'kast', q: 'Sabine vertelde dat jij zo goed kunt schroeven. Ik heb nog een heel losse kast staan.', a: [['Leen mijn boor maar', 'Ik leen liever de man die eraan vastzit.'], ['Vraag het Manny', 'Manny? Die valt in slaap voordat hij hem vastheeft.']] },
  { id: 'yoga', q: 'Ik doe yoga voor het open raam en mijn benen liggen in mijn nek. Wat doe jij?', a: [['Onkruid wieden', 'Dan bukken we tegelijk. Gezellig!'], ['Afwassen', 'Ik hou wel van een man met natte handen.']] },
  { id: 'kruidig', can: (s) => s.baked, q: 'Wat ruikt het kruidig bij jou, Hans. Bewaar je een stukje voor me? Ik word er altijd zo lekker los van.', a: [['Het is oregano', 'Tuurlijk, schat. En ik ben de tandarts.'], ['Alleen voor Manny', 'Manny valt er alleen maar van in slaap. Ik juist niet.']] },
  { id: 'geheim', q: 'Zeg Hans, kun jij een geheim bewaren?', a: [['Ja, hoor', 'Mooi. Achterdeur, tien uur, en trek je schoenen uit op de mat.'], ['Nee, sorry', 'Jammer. Het was een heel leuk geheim. Met een strikje eromheen.']] },
];
// hooguit drie appjes per dag: ochtend, middag en vroege avond. Op een feestdag twee, want dan komt de uitnodiging er nog bij.
export const appHours = (day) => { const r = rng(day * 4391 + 11); for (let i = 0; i < 5; i++) r(); const l = [8.8 + r() * 1.7, 13.2 + r() * 1.8, 18 + r() * 1.5]; return day % 3 === 1 ? l.slice(0, 2) : l; };
const APART = 180; // minuten op de klok tussen twee appjes
const FIRST = 40, PAUSE = 38, SHOW = 22, LIMIT = 110; // seconden

export class Patricia {
  constructor(game) { this.g = game; this.wait = FIRST; this.show = 0; this.offer = null; this.done = []; this.said = null; this.held = 0; }
  get cur() { const r = this.g.state.pat; return r ? TASKS.find((t) => t.id === r.id) : null; }
  get busy() { return !!(this.offer || this.cur); }
  pick(l) { const m = l.filter((x) => x !== this.said); this.said = m[Math.floor(Math.random() * m.length)]; return this.said; }
  update(dt) {
    const g = this.g, s = g.state, r = g.regina, calm = r._calm(); g.hud.patricia(this.offer && calm ? this.offer : null, this.cur);
    if (!calm) return;
    if (this.offer) { this.show -= dt; if (this.show <= 0) this.refuse(); return; }
    if (this.cur) { s.pat.t -= dt; if (s.pat.t <= 0) { s.pat = null; this.wait = PAUSE; g.hud.say(`Patricia: ${this.pick(LATE)}`); } return; }
    this.held = r.cur ? this.held + dt : 0; this.wait -= dt;
    const n = s.today.app || 0, at = appHours(s.day)[n]; if (at === undefined || s.time < Math.max(at * 60, (s.today.appAt || 0) + APART)) return;
    if (this.wait > 0 || g.secret.busy || g.secret.quiet || r.offer || (r.cur && this.held < 60) || g.bell.waiting || g.bell.away || s.time >= 22 * 60) return;
    const eve = s.time > 19 * 60, chats = CHAT.filter((c) => (!c.eve || eve) && (!c.can || c.can(s)) && !this.done.includes(c.id)); // twee klusjes, en 's avonds een kletspraatje
    const count = (ok) => { if (ok) { s.today.app = n + 1; s.today.appAt = s.time; } };
    if (n === 2 && chats.length) { count(this.send({ kind: 'chat', ...chats[Math.floor(Math.random() * chats.length)] })); return; }
    const fits = (t) => t.can(g, s.chores) && !(r.cur && r.cur.ev === t.ev); let list = TASKS.filter((t) => fits(t) && !this.done.includes(t.id));
    if (!list.length) { this.done = []; list = TASKS.filter(fits); } if (!list.length) { this.wait = 20; return; }
    count(this.send(list[Math.floor(Math.random() * list.length)]));
  }
  // een appje versturen: de telefoon trilt en links verschijnt een melding
  send(m) { const g = this.g; if (this.offer || g.regina.offer || g.secret.busy || g.secret.quiet || !g.regina._calm()) return false; this.offer = m; if (m.id) this.done.push(m.id); this.show = SHOW; g.sound.sfx('app'); return true; }
  read() { // melding aangetikt: de telefoon gaat open
    const g = this.g, m = this.offer; if (!m) return; const done = () => { this.offer = null; this.wait = PAUSE; };
    const opts = m.kind === 'chat' ? m.a.map(([label, reply]) => ({ label, reply, fn: done })) : m.kind === 'party' ? [{ label: m.yes, reply: m.ok, fn: done }, { label: m.no, reply: m.nope, fn: done }]
      : [{ label: 'Vooruit dan', reply: this.pick(YES), fn: () => this.accept() }, { label: 'Nee, Patricia', reply: this.pick(NO), fn: done }];
    g.hud.menus.phone(m.q, opts);
  }
  accept() { const t = this.offer, g = this.g; if (!t) return; this.offer = null; if (!t.can(g, g.state.chores)) { this.wait = 10; return; } g.state.pat = { id: t.id, have: 0, t: LIMIT }; }
  refuse() { this.offer = null; this.wait = PAUSE; }
  drop() { if (!this.cur) return; this.g.state.pat = null; this.wait = PAUSE; this.g.hud.msg(`Patricia: ${this.pick(NO)}`, 4); }
  night() { this.offer = null; this.g.state.pat = null; this.wait = FIRST; }
  ev(kind, n) {
    const g = this.g, s = g.state, t = this.cur; if (this.offer && this.offer.ev && this.offer.ev === kind) { this.offer = null; this.wait = 20; }
    if (!t || t.ev !== kind) return;
    s.pat.have += n; if (s.pat.have < (t.n || 1)) return;
    s.pat = null; this.wait = PAUSE; s.coins += 5; s.happy = Math.min(100, s.happy + 3);
    const comes = Math.random() < 0.2 && g.bell.thanks(); // soms komt ze zelf langs om je te bedanken
    g.hud.say(`Patricia: ${this.pick(comes ? COMES : THANKS)}\nJe krijgt 5 munten.`); g._hearts(g.player.x, g.player.y - 34); g.prog.xp(8);
  }
}
