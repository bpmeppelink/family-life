// Geheimen met gevolgen. Regina krijgt argwaan over Patricia: elk bezoekje, elke smoes en elk antwoord telt mee.
// Regina onthoudt je smoezen en vraagt er later naar. Zo loopt het verhaal af op een van de zeven eindes; daarna begint een nieuw hoofdstuk.
import { portrait } from './portraits.js';

const pick = (l) => l[Math.floor(Math.random() * l.length)];
const shuffle = (l) => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// argwaan van 0 tot 100: een goede smoes helpt, een slechte maakt het erger
const SLIP = 12, UNWASHED = 12, CALM_DAY = -5, NO = -6, IGNORED = 6, RIGHT = -4, WRONG = 14;
export const LOYAL = 5, TOO_FAR = 5; // zo vaak nee achter elkaar, of zo vaak ja, tot Patricia er genoeg van heeft
const SHOW = 30, CHECK_AFTER = 5 * 60; // seconden in beeld; minuten op de klok voordat Regina op een smoes terugkomt

// na een bezoekje: elk antwoord met wat Regina terugstuurt en wat het met haar argwaan doet. chk = zo vraagt ze er later naar
const SLIPS = [
  { q: 'Ik heb je net drie keer gebeld! Waarom nam je niet op?', chk: 'Waarom nam je laatst ook alweer niet op?', a: [['Ik stond te stofzuigen', 'Ah, dan hoor je natuurlijk niks. Wat ben je toch lief.', -6], ['Ik lag te slapen', 'Midden op de dag? Nou ja, rust maar lekker uit.', 4], ['Mijn telefoon was leeg', 'Leeg? Hij ging drie keer over, hoor.', 12]] },
  { q: 'Je hijgt zo in dat spraakbericht. Wat was je aan het doen?', chk: 'Waarvan was je laatst ook alweer zo buiten adem?', a: [['Roeien op zolder', 'Goed bezig, schat! Dan mag je vanavond een extra koekje.', -6], ['De trap stofzuigen', 'Zonder dat ik het vroeg? Dat is voor het eerst.', 4], ['Schaken', 'Schaken. Met wie dan?', 12]] },
  { q: 'Anita zag je lopen met je gereedschapskist. Wat heb je gemaakt?', chk: 'Wat had je laatst ook alweer gemaakt met je gereedschap?', a: [['Het kippenhok', 'Fijn! De dames slapen vast weer heerlijk.', -6], ['Een plank bij Patricia', 'Bij Patricia? Zo, zo. In onze gang wacht er ook nog een.', 4], ['Een cake', 'Met een boormachine?', 12]] },
  { q: 'Stuur eens een foto van jezelf, lieverd! Ik mis je.', chk: 'Waarom kreeg ik laatst ook alweer geen foto van je?', a: [['Ik zit onder de modder', 'Haha, zo ken ik je weer. Ga maar gauw in bad.', -6], ['Ik stuur liever een kip', 'Schattig. Maar ik vroeg om jou.', 4], ['Mijn camera is stuk', 'Vanochtend stuurde je nog een foto van je ontbijt.', 12]] },
  { q: 'Patricia appt me dat jij gouden handen hebt. Hoe weet zij dat?', chk: 'Wat had je ook alweer voor Patricia gedaan?', a: [['Haar heg gesnoeid', 'O, op die manier. Wat een lieve buurman ben je.', -6], ['Haar kraan gemaakt', 'Jij? Onze eigen kraan drupt al een jaar.', 4], ['Dat was Manny', 'Manny? Die krijgt nog geen pot augurken open.', 12]] },
  { q: 'Wat heb je voor sokken aan op die foto? Die ken ik helemaal niet.', chk: 'Hoe kwam je ook alweer aan die sokken?', a: [['Gekocht op de markt', 'Leuk! Neem je voor mij ook een paar mee?', -6], ['Gekregen van Anita', 'Wat aardig. Ik zal haar meteen even bedanken.', 4], ['Gevonden in de tuin', 'Je draagt sokken die je in de tuin vindt?', 12]] },
];
// na een briefje van Patricia: er hoeft niks gebeurd te zijn, maar Regina vraagt het toch even
const RUMOURS = [
  { q: 'Patricia stuurde me drie hartjes. Per ongeluk, zei ze. Weet jij daar iets van?', a: [['Dat doet ze bij iedereen', 'Dat is waar. Zelfs bij de postbode.', -4], ['Nee, hoezo?', 'Zomaar. Ik vraag het maar.', 3], ['Maar drie?', 'Frans!', 8]] },
  { q: 'Anita zag Patricia naar je zwaaien. In haar badjas. Om drie uur \'s middags.', a: [['Ik zwaaide niet terug', 'Goed zo. Brave Frans.', -4], ['Het was ook warm', 'Het was twaalf graden.', 3], ['Die roze badjas?', 'Jij weet welke kleur hij heeft?', 8]] },
  { q: 'Je was wel erg lang bij Patricia, hoor ik. Moest ze soms ook gestofzuigd worden?', a: [['Ik bracht alleen iets langs', 'Ja, dat is ook zo. Jij helpt iedereen.', -4], ['Haar man was er ook bij', 'Haar man? Die zou toch gaan vissen?', 3], ['Ze heeft een dik tapijt', 'Daar wil ik niks over horen.', 8]] },
];
const ANITA = { q: 'Dag lieverd. Ik zag Patricia bij je naar binnen gaan. Ze kwam zeker suiker lenen?', a: [['Wil je het stilhouden?', 'Ik zat te breien, ik heb niks gezien. Kom je gauw eens koffie drinken?', -12], ['Ze hielp met een klusje', 'Wat gezellig, samen klussen. Doe haar de groeten.', 0], ['Ja, suiker!', 'O, dan vraag ik Regina wel even waar jullie de suiker hebben staan.', 8]] };
const VIDEO = 'Ik wil je even zien, Frans. Zet je camera eens aan. Nu meteen.';
const CLEAN = 'Daar ben je! En nog fris gewassen ook. Zie je wel, ik maak me druk om niks.', DIRTY = 'Frans... is dat lippenstift? En waarom zit je overhemd scheef dicht?', DARK = 'O. Nou, dan niet.';
const SILENT = ['Je hebt mijn bericht gelezen, hoor. Ik zie twee blauwe vinkjes.', 'Geen antwoord is ook een antwoord, Frans.', 'Hallo? Is daar iemand? Of is daar juist te veel iemand?'];
const RIGHTS = ['Ja, dat was het. Ik geloof je.', 'O ja! Dat had je verteld.'];

export const ENDS = {
  trouw: { name: 'Trouwe Frans', hint: 'Zeg vijf keer achter elkaar nee tegen Patricia.', who: 'Regina', text: 'Patricia heeft Regina zelf geappt: "Vijf keer heb ik het geprobeerd en vijf keer zei hij nee. Hou die man goed vast." Regina leest het bericht drie keer voor aan haar zus. Zo trots is ze nog nooit geweest.', happy: 50, quiet: 2 },
  biecht: { name: 'Eerlijk duurt het langst', hint: 'Biecht het op voordat Regina erachter komt.', who: 'Regina', text: 'Frans vertelt alles, ook over de sokken. Het blijft heel lang stil. "Tien minuten?" vraagt Regina dan. "Meer niet?" Ze is boos, maar ze moet ook een beetje lachen. Je krijgt nog een kans.', happy: -30, sorry: 2, quiet: 1, arg: 15 },
  betrapt: { name: 'Op heterdaad betrapt', hint: 'Laat de argwaan helemaal vollopen en geef dan toe.', who: 'Regina', text: 'Regina had alles opgeschreven, met de tijden erbij. "Fijn dat je het toegeeft, Frans. Jammer dat het nu pas is." Patricia mag voorlopig niet meer langskomen en jij hebt heel wat goed te maken.', happy: -40, sorry: 4, quiet: 3, arg: 25 },
  neus: { name: 'De langste neus van Ezinge', hint: 'Laat de argwaan helemaal vollopen en blijf dan liegen.', who: 'Regina', text: '"De kat? Wij hebben geen kat, Frans." Regina belt Patricia en samen nemen ze al je smoezen door. Daar zijn ze een uur mee bezig. Nu zijn ze allebei boos. Alleen de kippen praten nog met je.', happy: -60, sorry: 6, quiet: 4, arg: 35 },
  scheen: { name: 'Een blauwtje', hint: 'Kies voor Patricia als ze je laat kiezen.', who: 'Patricia', text: 'Patricia schrikt zich rot. "Bij mij wonen? Schat, ik heb al een man die op de bank ligt. Ik zocht iemand voor tien minuten!" De deur gaat dicht. Daar sta je, met je koffer en je tandenborstel.', happy: -30, quiet: 3 },
  groepsapp: { name: 'De groepsapp', hint: 'Kies voor allebei als Patricia je laat kiezen.', who: 'Patricia', text: 'Patricia begint hard te lachen en laat haar telefoon zien. Er is een groepsapp: "Wat doet Frans nu weer?" Regina zit erin, en Anita ook. Ze wisten alles al vanaf de eerste keer. Je krijgt strafklusjes.', happy: -10, sorry: 3, quiet: 1 },
  geheim: { name: 'Zwijgen is goud', hint: 'Kies voor Regina als Patricia je laat kiezen.', who: 'Patricia', text: '"Eerlijk is eerlijk, je hebt smaak," zegt Patricia. Ze geeft je een laatste kus op je wang en doet de deur zachtjes dicht. Regina weet van niks. Ze vraagt zich alleen af waarom je ineens zo lief voor haar bent.', happy: 20, quiet: 2 },
};
export const END_KEYS = Object.keys(ENDS);
const FIRST_TIME = 40, ALL = 100; // munten: per nieuw einde, en als je ze alle zeven hebt
const LEVELS = [[1, 'Regina vermoedt niks.'], [35, 'Regina begint zich dingen af te vragen.'], [65, 'Regina vertrouwt het niet meer.'], [90, 'Regina let nu op elk woord.'], [101, 'Regina weet het bijna zeker!']];

export const newSecret = () => ({ arg: 0, slips: 0, no: 0, ask: 0, q: null, told: null, seen: {}, next: null, sorry: 0, quiet: 0, ends: {}, nr: 0 });

const css = `
#l2rq { position: absolute; left: 1.6vw; top: calc(1.5vh + var(--u) * 44); width: calc(var(--u) * 152); box-sizing: border-box; display: flex; align-items: center; gap: calc(var(--u) * 4); padding: calc(var(--u) * 4); background: #f2fffa; border: var(--u) solid #2a2038; border-radius: calc(var(--u) * 7); box-shadow: 0 var(--u) 0 #0006; color: #2a2038; font-size: calc(var(--u) * 12); line-height: 1.05; transform: translateX(-130%); visibility: hidden; transition: transform 0.35s cubic-bezier(0.2, 1.3, 0.5, 1), visibility 0.35s; }
#l2rq.show { transform: none; visibility: visible; pointer-events: auto; }
#l2rq img { width: calc(var(--u) * 24); height: calc(var(--u) * 24); object-fit: cover; object-position: 50% 30%; border-radius: 50%; flex: none; }
#l2rq div { min-width: 0; flex: 1; } #l2rq b { font-weight: normal; color: #1c7c70; } #l2rq p { margin: 0; font-size: calc(var(--u) * 10); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
#fmenu .sec { flex: 1; display: flex; gap: calc(var(--u) * 8); min-width: 0; } #fmenu .sec > div { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: calc(var(--u) * 3); }
#fmenu .sec .bar i.arg { background: linear-gradient(#e878b8, #b02878); }
#fmenu .sec .en { display: flex; align-items: baseline; gap: calc(var(--u) * 4); line-height: 1.05; } #fmenu .sec .en.no { opacity: 0.6; } #fmenu .sec .en b { font-weight: normal; flex: none; width: calc(var(--u) * 8); }
#fmenu .sec .bar { flex: none; }
#fmenu .win.talk.end { max-width: calc(var(--u) * 340); } #fmenu .talk.end img { height: min(52vh, calc(var(--u) * 105)); } #fmenu .talk.end p { margin: 0 0 calc(var(--u) * 4); line-height: 1.05; } #fmenu .talk.end .wbtn { margin: 0; }
#fmenu .phone .ans.many { flex-direction: column; gap: calc(var(--u) * 2); } #fmenu .phone .ans.many .wbtn { flex: none; padding-top: calc(var(--u) * 1); padding-bottom: calc(var(--u) * 1); }
#fmenu .phone.r { background: #eefaf6; } #fmenu .phone.r .top { background: #2c9488; } #fmenu .phone.r .me { background: #bfeadc; }
`;

export class Secrets {
  constructor(game) { this.g = game; this.el = null; }
  get s() { return this.g.state.secret; }
  get busy() { return !!(this.s.q || this.s.next || this.s.arg >= 100); }
  get quiet() { return this.g.state.day < this.s.quiet; } // Patricia houdt zich even gedeisd
  get cross() { return this.s.sorry > 0; }                 // Regina is boos tot je genoeg voor haar hebt gedaan
  get ultimatum() { return this.s.slips >= TOO_FAR && !this.s.next; }
  mount(ui) {
    const st = document.createElement('style'); st.textContent = css; document.head.append(st);
    const el = this.el = document.createElement('div'); el.id = 'l2rq'; el.innerHTML = '<img alt=""><div><b></b><p></p></div>'; ui.append(el);
    el.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); this.read(); });
  }

  // ---------- argwaan ----------
  add(n) {
    const g = this.g, s = this.s, old = s.arg; s.arg = Math.max(0, Math.min(100, s.arg + n)); if (s.arg === old) return;
    g.particles.push({ x: g.player.x, y: g.player.y - 44, vx: 0, vy: -11, t: 1.8, text: n > 0 ? 'Argwaan omhoog' : 'Argwaan omlaag', c: n > 0 ? '#ff8ad0' : '#90f0a0' }); g.saver.soon();
  }
  slip() { const s = this.s; s.slips++; s.no = 0; s.ask = 14; this.g.state.today.did = true; this.add(SLIP); }
  no() { const s = this.s; s.no++; this.add(NO); if (s.no >= LOYAL && !this.busy) s.next = 'trouw'; }
  rumour() { const t = this.g.state.today; if (t.rumour || this.busy || this.s.ask > 0) return; t.rumour = true; this.send('rumour', this.s.nr++ % RUMOURS.length); }
  send(kind, i = 0) { this.s.q = { kind, i, t: SHOW }; this.g.sound.sfx('app'); }

  // ---------- berichten ----------
  message(q) { // wie, wat, en per antwoord: tekst, reactie en gevolg
    const d = q.kind === 'slip' ? SLIPS[q.i] : q.kind === 'rumour' ? RUMOURS[q.i] : ANITA;
    if (q.kind === 'check') {
      const e = SLIPS[q.i], told = this.s.told ? this.s.told.a : 0;
      return { who: 'Regina', q: e.chk, a: e.a.map(([l], k) => [l, k === told ? pick(RIGHTS) : `Dat is gek. Toen zei je nog: "${e.a[told][0]}".`, k === told ? RIGHT : WRONG, k]) };
    }
    if (q.kind === 'video') { const bad = !!this.g.state.today.slip; return { who: 'Regina', q: VIDEO, a: [['Camera aan', bad ? DIRTY : CLEAN, bad ? 20 : -15], ['Nu even niet', DARK, 6]] }; }
    return { who: q.kind === 'anita' ? 'Anita' : 'Regina', q: d.q, a: d.a.map((x, k) => [...x, k]) };
  }
  read() {
    const q = this.s.q; if (!q || !this.g.regina._calm()) return; const m = this.message(q), list = q.kind === 'video' ? m.a : shuffle(m.a);
    this.g.hud.menus.phone(m.q, list.map(([label, reply, n, k]) => ({ label, reply, fn: () => this.answered(q, n, k) })), m.who);
  }
  answered(q, n, k) {
    const s = this.s, g = this.g; s.q = null; if (q.kind === 'check') s.told = null;
    if (q.kind === 'slip') { s.told = { i: q.i, a: k, at: g.state.day * 1440 + g.state.time }; if (!s.tip) { s.tip = true; g.hud.say('Onthoud goed wat je hebt gezegd. Regina vergeet niks.\nIn je rugzak, bij Geheimen, zie je hoeveel argwaan ze heeft.'); } }
    this.add(n);
  }
  update(dt) {
    const g = this.g, s = this.s, st = g.state, calm = g.regina._calm() && !g.pub.in && !g.bell.away && !g.party.in && !g.regina.offer && !g.pat.offer; // nooit twee berichten tegelijk
    const m = s.q && calm ? s.q : null; if (m !== this._shown) { this._shown = m; if (m) { const { who, q } = this.message(m); this.el.querySelector('img').src = portrait(who); this.el.querySelector('b').textContent = who; this.el.querySelector('p').textContent = q; } this.el.classList.toggle('show', !!m); }
    if (!calm) return;
    if (s.next) { this.end(s.next); return; }
    if (s.arg >= 100) { this.caught(); return; }
    if (s.q) { s.q.t -= dt; if (s.q.t <= 0) { const k = s.q.kind; s.q = null; if (k === 'check') s.told = null; if (k !== 'anita') { g.hud.say(`Regina appt: ${pick(SILENT)}`); this.add(IGNORED); } } return; }
    if (g.bell.waiting) return;
    if (s.ask > 0) { s.ask -= dt; if (s.ask <= 0) this.send('slip', s.nr++ % SLIPS.length); return; }
    if (st.time > 23 * 60) return;
    if (s.told && st.day * 1440 + st.time - s.told.at > CHECK_AFTER && !st.today.check && st.time > 8 * 60) { st.today.check = true; this.send('check', s.told.i); return; }
    if (s.slips && s.arg >= 35 && !s.seen.anita) { s.seen.anita = true; this.send('anita'); return; }
    if (s.slips && s.arg >= 65 && !s.seen.video && !st.today.check) { s.seen.video = true; this.send('video'); }
  }
  // na een nacht: sporen die je niet hebt weggewassen verraden je, en een rustige dag stelt Regina gerust
  night(slip) {
    const s = this.s, st = this.g.state, lines = []; if (slip) { this.add(UNWASHED); } else if (!st.today.did) this.add(CALM_DAY);
    if (s.q) { if (s.q.kind === 'check') s.told = null; s.q = null; } if (this.cross) { st.happy = Math.max(0, st.happy - 10); lines.push(`Regina is nog boos. Doe nog ${s.sorry === 1 ? 'één klusje' : `${s.sorry} klusjes`} voor haar.`); }
    return lines;
  }
  // een klusje voor Regina is klaar: zo maak je het weer goed
  made() {
    const s = this.s, g = this.g; if (!s.sorry) return; s.sorry--;
    if (s.sorry) { g.hud.say(`Regina is nog steeds boos. Nog ${s.sorry === 1 ? 'één klusje' : `${s.sorry} klusjes`} en je hebt het goedgemaakt.`); return; }
    g.state.happy = Math.min(100, g.state.happy + 40); g.sound.sfx('quest'); g._confetti(); g.hud.say('Regina belt: Goed, Frans. Zand erover. Maar ik hou je in de gaten, hoor!\nJe hebt het goedgemaakt en krijgt twee hartjes.');
  }

  // ---------- beslissende momenten ----------
  caught() {
    const g = this.g; g.sound.sfx('app'); const end = (id) => () => { this.s.next = id; };
    g.hud.menus.ask('Regina belt: Frans, we moeten praten. Ik heb al je smoezen naast elkaar gelegd en er klopt niks van. Is er iets tussen jou en Patricia?', [{ label: 'Ja. Het spijt me.', fn: end('betrapt') }, { label: 'Nee! Dat was de kat!', fn: end('neus') }], portrait('Regina'));
    this.s.q = null;
  }
  choose() { // Patricia staat voor de deur en wil weten waar ze aan toe is
    const end = (id) => () => { this.s.next = id; };
    this.g.hud.menus.ask('Patricia: Steeds maar tien minuten, Frans, en dan ren je weer naar huis. Ik wil het nu weten. Wordt het Regina of ik?', [{ label: 'Ik kies Regina', fn: end('geheim') }, { label: 'Ik kies jou', fn: end('scheen') }, { label: 'Jullie allebei?', fn: end('groepsapp') }], portrait('Patricia'));
  }
  confess() { this.g.hud.menus.ask('Wil je Regina bellen en alles vertellen? Ze wordt vast boos, maar je hoeft dan niet meer te liegen.', [{ label: 'Ja, ik vertel alles', fn: () => { this.s.next = 'biecht'; } }, { label: 'Nog niet' }], portrait('Regina')); }
  end(id) {
    const g = this.g, st = g.state, e = ENDS[id], old = this.s, fresh = !old.ends[id], ends = { ...old.ends, [id]: true }, n = Object.keys(ends).length, all = fresh && n === END_KEYS.length, coins = (fresh ? FIRST_TIME : 0) + (all ? ALL : 0);
    // het verhaal begint opnieuw, met wat er is blijven hangen
    st.secret = { ...newSecret(), ends, nr: old.nr, tip: old.tip, arg: e.arg || 0, sorry: id === 'trouw' ? 0 : Math.max(old.sorry, e.sorry || 0), quiet: st.day + (e.quiet || 0) };
    if (g.pat.offer) g.pat.refuse(); st.pat = null; g.bell.extra = false;
    st.happy = Math.max(0, Math.min(100, st.happy + e.happy)); st.coins += coins; g.sound.sfx(e.happy > 0 ? 'quest' : 'bad'); if (e.happy > 0) g._confetti(); g.saver.soon();
    const after = [e.sorry ? `Doe ${e.sorry} klusjes voor Regina om het goed te maken.` : '', coins ? `${all ? 'Je hebt alle eindes gevonden!' : 'Nieuw einde gevonden!'} Je krijgt ${coins} munten.` : ''].filter(Boolean).join(' ');
    g.hud.menus.open({ id: 'ending', ask: true, img: portrait(e.who), title: `${e.name}`, nr: `Einde ${END_KEYS.indexOf(id) + 1} van ${END_KEYS.length}`, text: e.text, after, opts: [{ label: 'Verder' }] });
  }

  // ---------- tabblad in het boek ----------
  tab(menus) {
    const s = this.s, n = Object.keys(s.ends).length, mood = this.cross ? `Regina is boos. Nog ${s.sorry === 1 ? 'één klusje' : `${s.sorry} klusjes`} voor haar en het is weer goed.` : LEVELS.find(([v]) => s.arg < v)[1];
    const open = END_KEYS.find((k) => !s.ends[k]); // na je eerste einde krijg je steeds een tip voor het volgende
    const tip = n && open ? `Tip voor een nieuw einde: ${ENDS[open].hint[0].toLowerCase()}${ENDS[open].hint.slice(1)}` : s.slips ? 'Ga na een bezoekje in bad en onthoud je smoezen.' : s.no ? `Je zei ${s.no} keer achter elkaar nee tegen Patricia.` : 'Wat je tegen Patricia en Regina zegt, heeft gevolgen.';
    const list = END_KEYS.map((k, i) => `<div class="en ${s.ends[k] ? '' : 'no'}"><b>${i + 1}</b><span>${s.ends[k] ? ENDS[k].name : '???'}</span></div>`).join('');
    return `<div class="sec"><div><h3>Argwaan van Regina</h3><div class="bar"><i class="arg" style="width:${s.arg}%"></i><span>${Math.round(s.arg)} / 100</span></div><p>${mood}</p><p class="grow">${tip}</p>${s.slips ? menus.btn('Alles opbiechten', 'confess') : ''}</div><div><h3>Eindes (${n} / ${END_KEYS.length})</h3>${list}</div></div>`;
  }
}
