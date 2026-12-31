// Twee oordelen over Frans, allebei af te leiden uit wat je doet:
// - het cijfer van Sabina: alleen wat zíj weet of vermoedt (klusjes, te laat, argwaan). Te zien in de rugzak, tabblad Sabina.
// - de bijnaam in het dorp: wat Frans écht doet. Te zien bij Frans in het Dorpsboek, en dorpsgenoten beginnen er zelf over.
// Een goede leugenaar kan dus een acht hebben. Het cijfer is geen aparte meter: het volgt uit de argwaan, het goedmaken en de klusjes.
import { portrait, ACTIVIST, PASTOOR } from './portraits.js';
import { SHORT as POL } from './politicusart.js';
import { SHORT as KWAME } from './kwameart.js';

const WEEK = 7, RUST = 3, OPNIEUW = 2; // dagen die in het cijfer meetellen; dagen tussen twee nieuwe bijnamen; dagen tussen twee opmerkingen erover
const FUN = ['jam', 'game', 'bier', 'tv', 'nap'];
const klem = (n, a, b) => Math.max(a, Math.min(b, n));
const keer = (n) => (n === 1 ? 'één keer' : n === 2 ? 'twee keer' : n === 3 ? 'drie keer' : `${n} keer`);
const klusjes = (n) => (n === 1 ? 'één klusje' : `${n} klusjes`);

// ---------- het cijfer ----------
const WOORD = ['', 'één', 'twee', 'drie', 'vier', 'vijf', 'zes', 'zeven', 'acht', 'negen', 'tien'];
// rapportcijfers, met plus, half en min: 6,2 = 6+, 6,5 = 6½, 6,8 = 7−
export function rapport(n) {
  const k = Math.round(klem(n, 1, 10) * 4), h = Math.floor(k / 4), r = k % 4;
  if (r === 3) return { teken: `${h + 1}−`, woord: `${WOORD[h + 1]} min` };
  return { teken: `${h}${['', '+', '½'][r]}`, woord: `${WOORD[h]}${['', ' plus', ' en een half'][r]}` };
}
const GOED = 8, ONVOLDOENDE = 5.5;
const ZEGT = [ // vanaf dit cijfer
  [9.5, 'Een tien met een griffel, lieverd. Zelfs mijn moeder is om.'], [GOED, 'Ik ben trots op je. Maar dat plankje in de gang hangt er nog steeds niet.'],
  [6.5, 'Het gaat goed met ons. En het kan altijd nog een beetje beter.'], [ONVOLDOENDE, 'Net voldoende. Je doet je best, maar ik moet er wel om vragen.'],
  [3.5, 'Dit is een onvoldoende, Frans. Ik mis je hulp, en ik mis jou.'], [0, 'Ik weet even niet wat ik met jou aan moet.'],
];

// ---------- de bijnaam ----------
// soort: wat Frans het meest is. Het bijvoeglijk naamwoord gaat over de liefde en de eerlijkheid.
const NAMEN = { leugenaar: 'leugenaar', slof: 'sloddervos', klusser: 'klusser', held: 'dorpsheld', flap: 'flapuit', genieter: 'levensgenieter', buur: 'buurman' };
const DREMPEL = 2.5;

// dorpsgenoten beginnen er zelf over, één keer per bijnaam. n = "de trouwe sloddervos"
const PRAAT = {
  henk: [(n) => `Weet je hoe ze jou in het dorp noemen? ${hoofd(n)}. Ik heb het niet bedacht, maar ik heb het ook niet tegengesproken.`, [['Wie zegt dat dan?', 'Iedereen. Bij de bakker, bij de kerk en op de brug. Ik sta daar toevallig vaak.'], ['Daar kan ik mee leven', 'Mooi. Mij noemen ze al dertig jaar een mopperkont, en dat went ook.']]],
  kwame: [(n) => `Vanaf de toren hoor je alles, Frans. Ze noemen je beneden ${n}. Ik vond dat je dat moest weten.`, [['Vind jij dat ook?', 'Ik kijk liever zelf. En ik zie iemand die er is als ik met hem wil praten.'], ['Dank je dat je het zegt', 'Graag gedaan. Een vriend zegt het tegen je, een ander zegt het over je.']]],
  politicus: [(n) => `Ik hoorde in de raadszaal dat men u ${n} noemt. Het stond niet op de agenda, maar iedereen had er een mening over.`, [['Wat vond u ervan?', 'Ik heb mij onthouden van stemming. Dat doe ik eigenlijk altijd.'], ['Kunt u dat verbieden?', 'Een bijnaam verbieden duurt vier jaar. Tegen die tijd heeft u alweer een andere.']]],
  pastoor: [(n) => `Na de dienst hoorde ik jouw naam, mijn zoon. Ze noemen je ${n}. Wat vind je daar zelf van?`, [['Er zit wel wat in', 'Dat is een eerlijk antwoord. Wie zichzelf kent, kan altijd nog veranderen.'], ['Het klopt niet', 'Laat het ze dan zien. Mensen onthouden wat je doet, niet wat je zegt.']]],
  activist: [(n) => `Hé Frans, wist je dat iedereen je ${n} noemt? Ik hoorde het vandaag al drie keer.`, [['Vind je dat erg?', 'Nee hoor. Ze praten tenminste over je. Over mijn vorige actie zei niemand iets.'], ['Hoe noemen ze jou?', 'Die met de vlag. Terwijl ik er elf heb.']]],
  anita: [(n) => `Lieverd, bij de bakker noemen ze je tegenwoordig ${n}. Ik dacht, dat hoor je liever van mij.`, [['Heb jij dat verteld?', 'Ik? Ik vertel nooit iets door. Ik vertel het alleen aan mensen die ik vertrouw, en dat zijn er veel.'], ['Lief dat je het zegt', 'Natuurlijk. En wat ze ook zeggen, voor jou staat er altijd koffie.']]],
  manny: [(n) => `Ze noemen jou ${n}, man. Ik moest er even over nadenken, en toen was het alweer avond.`, [['En, klopt het?', 'Ik ken je vooral als Frans. Dat vind ik ook een prima naam.'], ['Heb jij een bijnaam?', 'Vast wel. Maar niemand heeft hem mij ooit verteld, en dat zegt genoeg.']]],
  sem: [(n) => `Frans, mijn moeder noemt jou ${n}! Ik mocht het eigenlijk niet zeggen.`, [['Dan zeg ik niks', 'Oké! Dan heb jij het ook niet van mij gehoord.'], ['Wat vind jij?', 'Ik vind je gewoon Frans. En je hebt de beste boom van het dorp.']]],
  patricia: [(n) => `Weet je dat het hele dorp jou ${n} noemt, buurman? Ik heb ook een naam voor je, maar die hou ik voor mezelf.`, [['Hou die maar voor je', 'Dat zeg ik toch? Maar je wordt wel rood, en dat staat je goed.'], ['Wie begon ermee?', 'Anita. Of ik. Na het tweede glas weet ik dat nooit meer precies.']]],
  joost: [(n) => `Wie brood koopt, praat over jou, Frans. Ze noemen je ${n}. Ik hoor het vanaf zes uur 's ochtends.`, [['Zo vroeg al?', 'Dan zijn de mensen het eerlijkst. Ze zijn nog te moe om te liegen.'], ['Koop jij het?', 'Ik verkoop alleen brood. Maar ik luister wel mee, want dat is gratis.']]],
  marloes: [(n) => `De kinderen hebben het in de klas over jou, Frans. Je heet daar ${n}. Ze weten het van hun ouders.`, [['Is dat een goed teken?', 'Ze hebben je in elk geval onthouden. Dat lukt mij met de tafel van zeven niet.'], ['Zeg maar dat het meevalt', 'Dat laat ik ze liever zelf ontdekken. Kom gerust eens langs in de klas.']]],
};
const hoofd = (t) => t[0].toUpperCase() + t.slice(1);

export class Karakter {
  constructor(game) { this.g = game; }
  // log = [dag, wat] van de laatste week. Alles krijgt vanzelf een beginwaarde, ook in een spel van voor deze versie
  get s() {
    const s = this.g.state; if (s.karakter) return s.karakter; const q = s.secret, had = q.ends || {};
    return (s.karakter = { log: [], werk: 0.6, fun: 0, nee: Math.max(q.no || 0, had.trouw ? 5 : 0), naam: null, sinds: 0, genoemd: {}, laatst: 0 });
  }
  noteer(wat) { this.s.log = [...this.s.log.filter(([d]) => this.g.state.day - d < WEEK), [this.g.state.day, wat]].slice(-120); }
  tel(wat) { return this.s.log.filter(([d, w]) => w === wat && this.g.state.day - d < WEEK).length; }
  ev(kind) { if (FUN.includes(kind)) { const t = this.g.state.today; t.lol = (t.lol || 0) + 1; } }

  // hoe betrouwbaar was je deze week? Aandelen van 0 tot 1, zodat wie veel doet niet slechter uitkomt; bij minder dan vier klusjes telt het minder zwaar
  get week() { const [tijd, laat, straks, nee] = ['tijd', 'laat', 'straks', 'nee'].map((w) => this.tel(w)), d = Math.max(4, tijd + laat + straks + nee); return { tijd: tijd / d, laat: laat / d, straks: straks / d, nee: nee / d }; }

  // ---------- Sabina ----------
  get cijfer() {
    const s = this.g.state, q = s.secret, w = this.week;
    const n = klem(7 + w.tijd * 1.5 + Math.min(1.5, (s.helped || 0) * 0.1) - w.laat * 2.8 - w.straks * 1.4 - w.nee * 5.2 - q.arg * 0.045 - (q.sorry > 0 ? 1.5 + q.sorry * 0.2 : 0), 1, 10);
    return Math.round(n * 4) / 4; // in kwarten, zodat het cijfer en de woorden altijd bij elkaar passen
  }
  get kortaf() { return this.cijfer < ONVOLDOENDE; }
  get zegt() {
    const q = this.g.state.secret; if (q.sorry > 0) return 'Ik ben nog boos. En je weet heel goed waarom.'; if (q.arg >= 65) return 'Er klopt iets niet, Frans. En ik lees veel detectives.';
    const c = this.cijfer; if (q.arg >= 35 && c < GOED) return 'Je bent lief, Frans. Maar er klopt iets niet.'; return ZEGT.find(([n]) => c >= n)[1];
  }
  // waarom dit cijfer: [goed of niet, tekst], het zwaarste eerst, hooguit vier
  get redenen() {
    const s = this.g.state, q = s.secret, l = [], t = this.tel('tijd'), laat = this.tel('laat'), nee = this.tel('nee'), straks = this.tel('straks');
    if (q.sorry > 0) l.push([9, 0, `Ze is boos. Doe nog ${klusjes(q.sorry)} voor haar.`]);
    if (q.arg >= 90) l.push([8, 0, 'Ze weet het bijna zeker van Patricia!']); else if (q.arg >= 65) l.push([7, 0, 'Ze vertrouwt het niet meer met Patricia.']); else if (q.arg >= 20) l.push([5, 0, 'Ze vraagt zich af wat er met Patricia is.']); else l.push([1, 1, 'Ze maakt zich geen zorgen over Patricia.']);
    if (nee) l.push([nee * 1.6, 0, `Je zei deze week ${keer(nee)} nee tegen haar.`]); if (laat) l.push([laat * 1.2, 0, `Je was deze week ${keer(laat)} te laat.`]); if (straks) l.push([straks * 0.6, 0, `Je zei deze week ${keer(straks)} "straks".`]);
    if (t) l.push([1.5 + t * 0.6, 1, `Je deed deze week ${klusjes(t)} op tijd.`]); else if (s.helped) l.push([1.5, 1, `Je deed al ${klusjes(s.helped)} voor haar.`]); else l.push([1.2, 1, 'Doe een klusje voor haar, dan stijgt je cijfer.']);
    l.sort((a, b) => b[0] - a[0]); const top = l.slice(0, 3), plus = l.find((r) => r[1]); if (!top.some((r) => r[1]) && plus) top[2] = plus; // er is altijd iets goeds te zeggen
    return top.sort((a, b) => b[1] - a[1]).map(([, goed, tekst]) => [goed, tekst]);
  }
  html(knop) {
    const r = rapport(this.cijfer);
    return `<div class="cijf"><div class="rap"><div class="rond">${r.teken}</div><div><h3>Sabina geeft je een ${r.woord}</h3><p>"${this.zegt}"</p></div></div><div class="cut"></div>${this.redenen.map(([goed, t]) => `<div class="pm ${goed ? '' : 'min'}"><b>${goed ? '+' : '−'}</b><span>${t}</span></div>`).join('')}<p class="grow"></p>${knop}</div>`;
  }

  // ---------- het dorp ----------
  // punten per soort; de hoogste wint
  get punten() {
    const s = this.g.state, k = this.s, q = s.secret, w = this.week, f = s.feit || {}, weet = (wie, re) => ((s.mem || {})[wie] || []).some(([, t]) => re.test(t)), buurt = (s.skills.buurt || 0) / 12;
    const goed = Math.min(2.5, buurt * 0.2) + ((s.pastoor || {}).lid ? 0.7 : 0) + ((s.activist || {}).lid ? 0.7 : 0) + (f.anita === 'vriend' ? 1 : 0) + (/^(vriend|fruit)$/.test(f.henk) ? 1.2 : 0) + (f.inbreker === 'soep' ? 0.8 : 0) + ((s.dak || {}).klaar ? 1.5 : 0) + (weet('Sem', /verklapte hem niet/) ? 0.5 : 0);
    const flap = (weet('Sem', /aan zijn moeder/) ? 1.5 : 0) + (f.anita === 'vijand' ? 2 : 0) + (weet('Manny', /een dief/) ? 1.5 : 0) + (['Patricia', 'Henk', POL].some((wie) => weet(wie, /Ten onrechte/)) ? 1.5 : 0);
    return { leugenaar: q.slips >= 2 ? 3 + q.slips * 0.5 : k.eind === 'neus' ? 3.5 : 0, slof: (0.55 - k.werk) * 7 + w.laat * 3.5 + w.straks * 2 + w.nee * 2, klusser: (k.werk - 0.5) * 8 + w.tijd, held: goed - flap * 0.7, flap, genieter: k.fun * 0.9 - 0.5 };
  }
  bepaal() {
    const s = this.g.state, k = this.s, q = s.secret; if (s.day < 4) return null; // het dorp moet je eerst leren kennen
    const [soort, n] = Object.entries(this.punten).sort((a, b) => b[1] - a[1])[0], wat = n >= DREMPEL ? soort : 'buur';
    const hoe = q.slips > 0 ? 'charmante' : k.eind === 'neus' ? 'brutale' : k.eind === 'biecht' || k.eind === 'betrapt' ? 'eerlijke' : k.nee >= 3 ? 'trouwe' : (s.slips || 0) > 0 ? 'geheimzinnige' : wat === 'flap' ? 'beruchte' : wat === 'genieter' ? 'gezellige' : wat === 'held' ? 'onverwachte' : this.punten.held >= 1 ? 'behulpzame' : 'rustige';
    return `${hoe} ${NAMEN[wat]}`;
  }
  get naam() { return this.s.naam ? `De ${this.s.naam}` : 'De nieuwe buurman'; }
  // wat het dorp over je zegt: hooguit drie mensen, en wie bij de bijnaam past komt eerst
  get stemmen() {
    const s = this.g.state, k = this.s, q = s.secret, f = s.feit || {}, n = k.naam || '', l = [], weet = (wie, re) => ((s.mem || {})[wie] || []).some(([, t]) => re.test(t)), zeg = (past, wie, t, zwaar = 1) => l.push({ wie, t, p: zwaar + (past.test(n) ? 5 : 0) });
    if (q.slips > 0) zeg(/charmante|leugenaar/, 'Patricia', q.slips === 1 ? 'Eén keer langs geweest. Tien minuten maar.' : `Al ${keer(q.slips)} langs geweest. Steeds tien minuten.`, 3);
    else if (k.nee >= 3) zeg(/trouwe/, 'Patricia', 'Hij zegt steeds nee. Zonde van die man.', 3);
    else if ((s.slips || 0) > 0) zeg(/geheimzinnige|brutale|eerlijke/, 'Patricia', 'Wat er was, blijft tussen ons. Het was wel leuk.', 2);
    if (k.eind === 'biecht' || k.eind === 'betrapt') zeg(/eerlijke/, 'Sabina', 'Hij heeft het toegegeven. Dat telt ook.', 3); else if (k.eind === 'neus') zeg(/brutale|leugenaar/, 'Sabina', 'Wij hebben geen kat. Dat weet hij best.', 3);
    if (this.tel('laat') + this.tel('straks') >= 2) zeg(/sloddervos/, 'Sabina', '"Straks" is bij hem een rekbaar begrip.', 2);
    if (k.werk < 0.45) zeg(/sloddervos/, 'Marloes', 'Zijn huiswerk is zelden af. Zijn afwas ook niet.', 2); if (k.werk > 0.75) zeg(/klusser/, 'Joost', 'Die man zit nooit stil. Alles is altijd gedaan.', 2);
    if (k.fun >= 2.5) zeg(/levensgenieter/, 'Manny', 'Frans weet hoe je een dag rustig doorkomt, man.', 2);
    if (f.henk === 'vriend') zeg(/dorpsheld|behulpzame/, 'Henk', 'Hij haalde me uit de sloot. Midden in de nacht.', 3); else if (f.henk === 'fruit') zeg(/dorpsheld|behulpzame/, 'Henk', 'Hij kwam op bezoek. Met een banaan, maar toch.', 2); else if (f.henk === 'laten liggen') zeg(/sloddervos|levensgenieter/, 'Henk', 'Ik lag in de sloot en hij heeft me niet gevonden.', 2);
    if (f.anita === 'vriend') zeg(/dorpsheld|leugenaar|behulpzame/, 'Anita', 'Hij hield mijn geheim voor zich. Zo lief.', 2); else if (f.anita === 'vijand') zeg(/flapuit/, 'Anita', 'Hij vertelde het hele dorp van mijn brieven.', 3);
    if (weet('Sem', /verklapte hem niet/)) zeg(/dorpsheld|leugenaar|behulpzame/, 'Sem', 'Hij heeft mij nooit verklapt van die ruit.', 1.5); else if (weet('Sem', /aan zijn moeder/)) zeg(/flapuit/, 'Sem', 'Hij vertelde mijn moeder van de ruit!', 2.5);
    if (weet('Manny', /een dief/)) zeg(/flapuit/, 'Manny', 'Hij noemde me een dief, man. Dat kwam binnen.', 2.5);
    if ((s.dak || {}).klaar) zeg(/dorpsheld|behulpzame/, KWAME, 'Zonder hem was het dak er nooit gekomen.', 2.5);
    if ((s.pastoor || {}).lid) zeg(/dorpsheld|behulpzame/, PASTOOR, 'Hij schenkt de koffie na de dienst. Heel trouw.', 1.6); if ((s.activist || {}).lid) zeg(/dorpsheld|behulpzame/, ACTIVIST, 'Onze penningmeester! Hij bewaakt de knoop.', 1.6);
    if ((s.skills.buurt || 0) >= 24) zeg(/dorpsheld|behulpzame/, 'Anita', 'Hij doet wat er op de briefjes staat. Een schat.', 1.4);
    zeg(/^$/, 'Kippen', 'Tok. Hij praat de hele dag tegen ons.', 0.3); zeg(/^$/, 'Marloes', 'Hij groet altijd netjes. Dat zie je niet veel.', 0.2); zeg(/^$/, 'Joost', 'Hij komt uit Zwolle. Meer weet ik nog niet.', 0.1);
    const al = new Set(); return l.sort((a, b) => b.p - a.p).filter((r) => !al.has(r.wie) && al.add(r.wie)).slice(0, 3);
  }
  dorp() { return `<p class="kop2">Zo kent Ezinge jou</p>${this.stemmen.map((r) => `<div class="zegt"><img src="${portrait(r.wie)}"><span><b>${r.wie === 'Kippen' ? 'Henny en Kakel' : r.wie === ACTIVIST ? 'Robin' : r.wie}</b>${r.t}</span></div>`).join('')}`; }
  // iemand die op bezoek is begint erover: [tekst, antwoorden], of niets
  opmerking(key) {
    const s = this.g.state, k = this.s, p = PRAAT[key]; if (!k.naam || !p || k.genoemd[key] === k.naam || s.day - k.laatst < OPNIEUW) return null;
    k.genoemd[key] = k.naam; k.laatst = s.day; return [p[0](`de ${k.naam}`), p[1]];
  }

  // ---------- elke nacht ----------
  // deel = hoeveel van de klusjes van die dag gedaan zijn (0 tot 1). Wordt geroepen op de nieuwe dag; geeft berichten voor de ochtend terug
  night(deel, lol) {
    const g = this.g, s = g.state, k = this.s, out = []; k.werk += (deel - k.werk) * 0.3; k.fun += (Math.min(5, lol) - k.fun) * 0.3;
    if (s.day % WEEK === 1 && !(s.secret.next || s.secret.arg >= 100)) {
      const c = this.cijfer, blij = c >= GOED; if (blij) s.happy = Math.min(100, s.happy + 20);
      out.push(`Sabina appt: Tijd voor je weekrapport! Je krijgt van mij een ${rapport(c).woord}. ${this.zegt}${blij ? '\nJe krijgt een hartje.' : c < ONVOLDOENDE ? '\nIn je rugzak, bij Sabina, lees je waarom.' : ''}`);
    }
    const nieuw = this.bepaal(); if (nieuw && nieuw !== k.naam && (!k.naam || s.day - k.sinds >= RUST)) {
      const eerst = !k.naam; k.naam = nieuw; k.sinds = s.day; out.push(`${eerst ? 'Het dorp heeft een bijnaam voor je bedacht' : 'Het dorp heeft een nieuwe bijnaam voor je'}: de ${nieuw}.\nIn je rugzak, in het Dorpsboek, lees je wie dat vindt.`);
    }
    return out;
  }
}

export const karakterCss = `
#fmenu .cijf { flex: 1.45 !important; } #fmenu .rap { display: flex; gap: calc(var(--u) * 7); align-items: center; min-height: calc(var(--u) * 46); } #fmenu .rap p { margin-top: calc(var(--u) * 2); line-height: 1.02; }
#fmenu .rond { position: relative; flex: none; width: calc(var(--u) * 52); height: calc(var(--u) * 44); display: flex; align-items: center; justify-content: center; color: #d02020; font-size: calc(var(--u) * 36); line-height: 1; transform: rotate(-6deg); } #fmenu .rond::before { content: ''; position: absolute; inset: 0; border: calc(var(--u) * 2) solid #d02020; border-radius: 52% 48% 46% 54% / 56% 50% 50% 44%; }
#fmenu .pm { display: flex; gap: calc(var(--u) * 4); line-height: 1.05; } #fmenu .pm b { font-weight: normal; width: calc(var(--u) * 7); flex: none; color: #2c7c20; } #fmenu .pm.min b { color: #c02818; }
#fmenu .pas small.titel { color: #a83018; font-size: calc(var(--u) * 13); } #fmenu .pas .txt .kop2 { margin: 0 0 calc(var(--u) * 3); color: #8a5c34; }
#fmenu .zegt { display: flex; gap: calc(var(--u) * 4); align-items: center; margin-bottom: calc(var(--u) * 3); line-height: 1; } #fmenu .zegt img { width: calc(var(--u) * 20); height: calc(var(--u) * 20); object-fit: cover; object-position: 50% 25%; border: var(--u) solid #6a3a1c; flex: none; }
`;
