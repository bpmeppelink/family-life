// Raadslid Douwe Dommelstra van de Partij voor VERANDERING. Hij wil dat alles blijft zoals het is.
// Milde dorpssatire: een saaie, wat behoudende politicus die alles eerst aan Vader Wijwater vraagt en overal in slaap valt.
// Alles is verzonnen: geen echte politici, geen echte standpunten. De grap gaat altijd over hemzelf.
// Hij komt om de dag in de ochtend de oprit op, dommelt staand in en wacht tot Hans hem wakker maakt. Hem laten slapen kost niks.
import { PPM, rng } from './pix.js';
import { agenda, away, next } from './bezoek.js';
import { portrait, PASTOOR } from './portraits.js';
import { FULL, SHORT, TITLE, PARTY, politician, sign } from './politicusart.js';

const SPOT = [9.75, 44.9], FROM = 46.8, SPEED = 0.9, SIGN = [8.2, 45.2]; // waar hij staat, waar hij vandaan komt (m), en hoe langzaam hij loopt (m per seconde)
const STAY = 180;                                                       // drie uur op de klok
const pick = (l) => l[Math.floor(Math.random() * l.length)];
export const WAKE_UP = `${SHORT} wakker maken`;

// wat hij zegt, per antwoord van Hans wat hij terugzegt (en soms de uitslag), en soms een reactie van iemand anders
const HELLO = [`Hè? O. Goedemorgen. ${FULL}, raadslid voor de ${PARTY}. Wij willen dat alles blijft zoals het is.`, [
  ['Wat verandert er dan?', 'De naam. Vroeger heetten we Partij voor Zo Laten. Dat was al een hele stap, hoor.'],
  ['Dus afgekort is dat PVV?', 'Ja, daar kwam ik later ook achter. Toen waren de pennen al gedrukt. Vierhonderd stuks.']],
`Sabine appt: Was dat ${SHORT}? Die viel ooit in slaap tijdens zijn eigen toespraak. Hij werd wakker van het applaus.`];
const TALKS = [
  [`Ik beslis alles zelf, Hans. Ik vraag alleen eerst even wat ${PASTOOR} ervan vindt.`, [
    ['En als jullie het oneens zijn?', 'Dan denk ik nog eens goed na. Net zo lang tot ik het met hem eens ben.'],
    ['Dan beslist hij toch?', 'Dat heb ik hem ook gevraagd. Hij zegt van niet. Dus dan is het zo.']],
  `${PASTOOR}: ${SHORT} is een trouw schaap. Hij slaapt ook als een schaap, meestal tijdens mijn preek.`],
  ['Er zijn veel te veel regels. Daarom heb ik een nieuwe regel bedacht: er mogen geen regels meer bij.', [
    ['Dat is toch ook een regel?', 'Ja, de laatste. Er hoort wel een uitleg bij, van negentig bladzijden.'],
    ['Goed plan', 'Dank je. Het gaat in over vijftien jaar. Als de commissie opschiet.']]],
  [`De zondag moet weer een rustdag worden. Geen lawaai en geen grasmaaiers. ${PASTOOR} is het helemaal met me eens.`, [
    ['Wat doe jij op zondag?', 'Rusten. En de rest van de week oefen ik daar alvast voor.'],
    ['En de kerkklok dan?', 'Dat is geen lawaai. Dat is traditie, met een klepel.']]],
  ['De belasting moet omlaag. En er moet meer geld naar de dorpspomp.', [
    ['Die pomp is toch kapot?', 'Al dertig jaar. Maar hij is van ons, en hij staat er keurig bij.'],
    ['Waar komt dat geld vandaan?', 'Uit de reservepot. Daar zit nu elf euro in, en een briefje van mijzelf.']]],
  ['Orde en netheid, daar begint het mee. Ik wil dat elke heg in Ezinge precies een meter twintig hoog wordt.', [
    ['En als hij hoger is?', 'Dan komt er een brief. En helpt dat niet, dan komt er nog een brief. Met een streep eronder.'],
    ['Hoe hoog is jouw heg?', 'Twee meter tien. Maar die stond er al voordat ik het bedacht.']]],
  ['Zal ik mijn toespraak voorlezen? Hij duurt maar drie uur. Punt een: inleiding op de inleiding.', [
    ['Graag!', 'Dames en heren, het verheugt mij... het verheugt mij... zzz... Hè? Waar was ik?'],
    ['Een andere keer', 'Dat zegt iedereen. Er is al een wachtlijst voor een andere keer.']]],
  [`${PASTOOR} zegt dat bier en wiet van de duivel zijn. Ik heb er meteen een voorstel over geschreven.`, [
    ['Wat zit er in je thermoskan?', 'Kruidenbitter. Dat is van planten gemaakt, Hans. Dat valt onder landbouw.'],
    ['Is het aangenomen?', 'Er was één stem voor. De rest van de raad zat in het café.']]],
  ['Henk is boos op me. Hij vindt mijn partij te slap.', [
    ['Klopt dat?', 'Daar wil ik geen ja op zeggen. En ook geen nee. Ik geloof dat hij dat bedoelt.'],
    ['Werken jullie samen?', 'Dat hebben we geprobeerd. Hij schreeuwde en ik sliep. Na een uur waren we het eens.']],
  `Boer Henk: Die ${SHORT}? Die is zo traag, daar groeit mos op. Aan de noordkant.`],
  ['Vroeger was alles beter. Als het aan mij ligt, wordt het in Ezinge weer 1962.', [
    ['Wat was er in 1962?', 'Geen idee, ik was er nog niet. Maar op de foto\'s ziet het er heerlijk rustig uit.'],
    ['Zonder internet?', 'Nee, met internet. Je moet het ook niet overdrijven.']]],
  ['In twaalf jaar heb ik één ding voor elkaar gekregen. Dat bankje bij de kerk.', [
    ['Een mooi bankje!', 'Dank je. Het staat met de rug naar het uitzicht. Anders kreeg ik er geen meerderheid voor.'],
    ['Alleen een bankje?', 'Er zou ook een prullenbak komen. Maar daar wordt nog over nagedacht. Sinds acht jaar.']]],
  [`${PASTOOR} vindt de badjas van Patricia te kort. Ik moet er een rapport over schrijven.`, [
    ['En, wat staat erin?', 'Dat het onderzoek nog loopt. Ik ben nu vier keer langs geweest. Voor de zekerheid.'],
    ['Laat haar toch', 'Dat zei ze zelf ook. En toen knipoogde ze. Dat staat nu in het verslag.']],
  `Patricia: ${SHORT} viel op mijn bank in slaap, nog voordat ik iets kon uittrekken. Mijn regenjas, bedoel ik.`],
  ['Eerlijk gezegd ben ik bang voor verandering. Vorige week was er andere koffie op het gemeentehuis.', [
    ['Wat heb je toen gedaan?', 'De vergadering stilgelegd. Drie dagen lang. Toen was de oude koffie terug.'],
    ['Waarom heet je partij dan zo?', 'Het bord was in de aanbieding. Het hing eerst bij een kapper.']]],
  ['Het is zover, Hans. Vandaag kiest Ezinge een nieuwe dorpsraad. Er is één stoel, en daar zit ik al twaalf jaar op. Op wie stem jij?', [
    [`Op ${SHORT}`, 'Dank je. Dat is er één. Met die van mijzelf erbij wordt het een grote overwinning.', `De uitslag in Ezinge: ${SHORT} wint met twee stemmen. Hij belooft dat er niets verandert.`],
    ['Op boer Henk', 'Dat mag. Ik schrijf het op met potlood, dan kun je nog terug.', `De uitslag in Ezinge: Henk krijgt twee stemmen en wil een hertelling. Hij denkt dat er één van buiten komt. ${SHORT} blijft gewoon zitten.`],
    ['Op Henny de kip', 'Die staat niet op de lijst. Al is ze in een debat wel sterker dan ik.', `De uitslag in Ezinge: kip Henny wint met 61 stemmen. Toch blijft ${SHORT} zitten. Henny ook, op een ei.`]]],
];
const SNORE = ['Zzz...', 'Zzz... rondvraag...', 'Zzz... bezwaar...', 'Zzz... nog koffie...', 'Zzz... zevende punt...', 'Zzz... amen...'];
const BYE = ['Ik ga eens rustig vertrekken.', 'Ik neem het mee naar de commissie.', 'Zo. Dat was weer een drukke dag.'];

// hij komt als hij op de agenda staat (bezoek.js), ergens tussen half negen en tien
export const politicianHour = (day) => { if (!agenda(day).politicus) return null; const r = rng(day * 4391 + 29); for (let i = 0; i < 5; i++) r(); return 8.5 + r() * 1.5; };

export class Politicus {
  constructor(game) {
    this.g = game; this.y = FROM; this.mode = 'weg'; this.word = ''; this.wordT = 0; this.snore = 1; this.awake = false; this.teased = false;
    this.img = { slaap: [politician({ dicht: true }), politician({ dicht: true, zak: 1 })], sta: politician(), praat: politician({ talk: true }), heen: [politician({ back: true, step: 1 }), politician({ back: true, step: 2 })], terug: [politician({ step: 1 }), politician({ step: 2 })], bord: sign() };
  }
  // met = kennisgemaakt, n = volgende gesprek
  get s() { return (this.g.state.politicus ||= {}); }
  get here() { return this.mode === 'staat'; }
  get due() { const s = this.g.state, h = politicianHour(s.day); return h !== null && !away(s, 'politicus') && !s.today.politicus && s.time >= h * 60 && s.time < h * 60 + STAY; }
  say(t, sec = 2.6) { this.word = t; this.wordT = sec; }
  actions(add) { if (this.here && this.due) add(0, SPOT, 1.5, WAKE_UP, () => this.talk(), 'hand', true); }

  update(dt) {
    const g = this.g, garden = g.floorIdx === 0; this.wordT = Math.max(0, this.wordT - dt);
    if (g.hud._dlgOpen || g.hud.mini.game) return;
    if (this.due) {
      if (this.mode === 'weg') { this.y = garden ? FROM : SPOT[1]; this.mode = 'komt'; this.awake = false; if (garden && g.regina._calm()) g.hud.msg(this.s.met ? `${TITLE} sjokt de oprit op.` : 'Er sjokt een man in een grijs pak de oprit op.', 2.5); }
      if (this.mode !== 'staat') { this.y = Math.max(SPOT[1], this.y - SPEED * dt); this.mode = this.y > SPOT[1] ? 'komt' : 'staat'; }
    } else if (this.mode !== 'weg') { this.y += SPEED * dt; this.mode = this.y >= FROM || !garden ? 'weg' : 'gaat'; }
    if (!this.here || !garden || !g.regina._calm()) return;
    this.snore -= dt; if (this.snore > 0 || g.henk.wordT > 0) return; this.snore = 5 + Math.random() * 3;
    if (g.henk.here && !this.teased) { this.teased = true; g.henk.say('Wakker worden, slapjanus!', 3); } else this.say(pick(SNORE));
  }
  night() { this.mode = 'weg'; this.y = FROM; this.wordT = 0; this.teased = false; }

  talk() {
    const g = this.g, m = this.s, n = m.n || 0, [text, answers, after] = m.met ? TALKS[n % TALKS.length] : HELLO; this.wordT = 0; this.awake = true;
    this.ask(text, answers.filter(([l]) => !/Henny/.test(l) || g.state.chickens[0]).map(([label, back, result]) => ({ label, fn: () => this.ask(back, [{ label: `Dag, ${SHORT}`, fn: () => {
      const s = g.state; if (m.met) next(m, n, TALKS.length, [TALKS.length - 1]); m.met = true; s.today.politicus = 1; s.happy = Math.min(100, s.happy + 3); g._gain(4); g.saver.soon();
      this.say(s.today.pastoor ? 'Eerst nog even langs de pastoor.' : pick(BYE), 3); for (const t of [result, after]) if (t) g.hud.say(t);
    } }]) })));
  }
  ask(text, opts) { this.g.hud.menus.ask(text, opts, portrait(SHORT)); }

  actors() {
    if (this.g.floorIdx !== 0) return [];
    const t = this.g.t, I = this.img, f = Math.floor(t * 3) % 2, out = [], at = (im, x, y) => { const px = Math.round(x * PPM) - 9, py = Math.round(y * PPM) - im.height; out.push({ base: y * PPM, z: 1, sh: { img: im, x: px, y: py }, drawFn: (c, cx, cy) => c.drawImage(im, px - cx, py - cy) }); };
    if (this.s.met) at(I.bord, ...SIGN); // zijn verkiezingsbord staat voortaan naast de oprit
    if (this.mode !== 'weg') at(this.mode === 'komt' ? I.heen[f] : this.mode === 'gaat' ? I.terug[f] : !this.awake ? I.slaap[Math.floor(t * 0.8) % 2] : this.wordT > 0 && Math.floor(t * 5) % 2 ? I.praat : I.sta, SPOT[0], this.y);
    return out;
  }
  bubble(ctx) { if (this.wordT > 0 && this.mode !== 'weg' && this.g.floorIdx === 0 && this.g.phase === 'play') this.g.high.bubble(ctx, this.word, SPOT[0] * PPM, this.y * PPM - 41, this.wordT); }
}
