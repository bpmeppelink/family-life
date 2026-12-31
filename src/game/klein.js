// Kleinere verrassingen tussen de grote gebeurtenissen door. Elke keuze komt een paar dagen later terug.
import { away, stayAway } from './bezoek.js';
import { SHORT as POL } from './politicusart.js';
import { SHORT as KWAME } from './kwameart.js';
import { ACTIVIST } from './portraits.js';

const met = (g, k) => !!(g.state[k] || {}).met && !away(g.state, k), eat = (g, e, h) => { const s = g.state; s.energy = Math.min(100, s.energy + e); s.happy = Math.min(100, s.happy + h); g.sound.sfx('eat'); };
// can = kan het nu? once = gebeurt maar één keer in een spel
export const SMALL = [
  { id: 'bestelling', can: (g) => met(g, 'wong'), start: (d) => d.scene([['Wong', 'Frans! Nummer 80, extra scherp, voor de vurige dame! Eh... of was dat voor nummer 8? Ik moet door. Dag Frans!'], [null, 'Je hebt een rijsttafel in je handen. Op de bon staat: Patricia. Het ruikt geweldig.']], [
    { label: 'Netjes langsbrengen', fn: () => { d.weet('Patricia', 'Jij bracht haar het eten van Wong. Warm nog.'); d.g.secret.add(6); d.later(3, 'fooi'); d.say('Patricia: Een man die eten komt brengen! Mijn eigen man weet niet eens waar de keuken is. Dit vergeet ik niet, Frans.'); } },
    { label: 'Opeten', fn: () => { eat(d.g, 80, 12); d.weet('Wong', 'Jij at de rijsttafel van iemand anders op.'); d.later(3, 'gegeten'); d.say('Je eet alles op, ook het gelukskoekje. Er staat in: "Iemand heeft honger. En ze weet je te vinden."'); } }]) },
  { id: 'koffer', once: 1, can: (g) => met(g, 'politicus'), start: (d) => d.ask(null, `Er staat een grijze koffer op je oprit. Op het label staat: ${POL}, vertrouwelijk. Het slot is open.`, [
    { label: 'Openmaken', fn: () => d.ask(null, 'Acht boterhammen met kaas, een kussen en een plan. Met een rood potlood is een rotonde getekend. Midden in jouw moestuin.', [
      { label: 'Dit plan is van mij', fn: () => { d.fact('gunst'); d.weet(POL, 'Jij weet van zijn rotonde. Hij doet nu alles wat je vraagt.'); d.ask(POL, 'U heeft het gezien. O jee. De rotonde gaat niet door, meneer Frans. En als u ooit een handtekening nodig heeft: ik slaap op dinsdag en donderdag in uw tuin.', [{ label: 'Dat onthoud ik' }]); } },
      { label: 'Plan verscheuren', fn: () => { d.happy(6); d.later(3, 'rotonde'); d.say('Je scheurt het plan in kleine stukjes. De kippen maken er een nest van.'); } }]) },
    { label: 'Dicht terugbrengen', fn: () => { d.fact('gunst'); d.weet(POL, 'Jij bracht zijn koffer terug zonder erin te kijken.'); d.pay(20); d.say(`${POL}: U heeft er niet in gekeken? Dat is... nog nooit gebeurd. Ik sta bij u in het krijt, meneer Frans. En de rotonde streep ik door.`); } }]) },
  { id: 'tik', once: 1, can: () => true, start: (d) => d.ask(null, 'Er ligt een pakje voor de deur. Het tikt. Er staat geen naam op. Het tikken gaat steeds sneller.', [
    { label: 'In de sloot ermee!', fn: () => { d.weet('Anita', 'Jij gooide haar cadeau in de sloot. Het tikte.'); d.happy(-4); d.say('PLONS! Dan hoor je heel zacht: tring.\nAnita: Heb je mijn cadeautje gevonden, lieverd? Een kookwekker! Met een kippetje erop!'); } },
    { label: 'Openmaken', fn: () => { d.happy(8); eat(d.g, 20, 0); d.weet('Anita', 'Jij kreeg haar kookwekker, met een kippetje erop.'); d.say('TRING! Je ligt achter de bank voor je het weet. Het is een kookwekker met een kippetje erop, en een warme cake.\nAnita: Hij gaat af als de cake lauw is. Slim, hè?'); } }]) },
  { id: 'ruit', can: (g) => g.state.day > 3, start: (d) => d.scene([[null, 'KLETS! Er vliegt een voetbal tegen de gevel. In het keukenraam zit een barst. Achter de heg is het opeens heel stil.'], ['Sem', 'Dat was... de wind. Een ronde wind. Ga je het tegen mijn moeder zeggen?']], [
    { label: 'Nee. Kom, we kitten hem', fn: () => { d.pay(-20); d.weet('Sem', 'Jij verklapte hem niet, toen met die ruit.'); d.later(4, 'semHelpt'); d.g.state.chores.windows.kitchen = false; d.g._applyVisuals(); d.say('Sem: Jij bent de beste, Frans! Als er ooit iets is, dan waarschuw ik je. Altijd. Zelfs onder schooltijd.'); } },
    { label: 'Ja, dat moet', fn: () => { d.pay(30); d.weet('Sem', 'Jij vertelde het van de ruit aan zijn moeder.'); d.happy(-2); d.say('De moeder van Sem betaalt 30 munten.\nSem: Ik mag een week niet voetballen. Een wéék, Frans. Ik ben pas tien. Dat is bijna mijn halve leven.'); } }]) },
  { id: 'kip', can: (g) => met(g, 'henk') && g.state.chickens.some(Boolean), start: (d) => {
    const s = d.g.state, n = s.chickens[0] ? 'Henny' : s.chickens[1] ? 'Kakel' : 'Truus'; d.ask(null, `Boer Henk scheurt voorbij op zijn trekker. Voor hem, op de motorkap, zit ${n}! Ze kijkt heel tevreden.`, [
      { label: 'Erachteraan rennen!', fn: () => { s.energy = Math.max(5, s.energy - 25); d.happy(8); d.later(3, 'wedstrijd'); d.weet('Henk', `Hij bracht ${n} een rondje door het dorp.`); d.say(`Je haalt hem in bij de brug.\nBoer Henk: Ze stapte zelf op! Die kip heeft gevoel voor diesel, Frans. Die hoort op een trekker.`); } },
      { label: 'Ze komt wel terug', fn: () => { s.eggs = 0; d.g._applyVisuals(); d.weet('Henk', `Hij hield ${n} een middag bij zich. Jij kwam niet.`); d.later(1, 'boos'); d.say(`Tegen de avond loopt ${n} de oprit op. Ze kijkt je niet aan. Vandaag krijg je geen eieren meer.`); } }]);
  } },
  { id: 'gelijk', can: (g) => met(g, 'henk') && met(g, 'kwame') && ((g.state.kwame || {}).ruzie || []).length > 0, start: (d) => d.scene([['Henk', 'Ha, daar is hij! Frans, zeg jij het nou eens eerlijk. Wie van ons tweeën heeft er gelijk? Je mag er maar één kiezen.'], [KWAME, 'Dit is geen eerlijke vraag, Frans. Maar ik ben wel benieuwd.']], [
    { label: 'Kwame', fn: () => { stayAway(d.g.state, 'henk', 3); d.pay(60); d.weet(KWAME, 'Jij koos zijn kant, waar Henk bij stond.'); d.weet('Henk', 'Jij koos de kant van Kwame. Hij kwam drie dagen niet.'); d.say('Boer Henk: Dan weet ik genoeg! Drie dagen kom ik niet. Minstens!\nEn hij neemt zijn stoel mee. Jouw stoel.'); d.say('Kwame: Dank je. Hier, 60 munten voor dat oude deurtje uit je schuur. Dat is antiek, Frans.'); } },
    { label: 'Henk', fn: () => { stayAway(d.g.state, 'kwame', 3); d.g.state.wood = 3; d.pay(30); d.weet('Henk', 'Jij koos zijn kant. Hij heeft het ingelijst.'); d.weet(KWAME, 'Jij gaf Henk gelijk. Hij was stil daarna.'); d.say('Boer Henk: HA! Hoor je dat? Hier, hout en 30 munten. En Frans, zeg het nog eens, dan neem ik het op.'); d.say('Kwame knikt, pakt zijn rolmaat en gaat naar huis. Hij komt een paar dagen niet.'); } },
    { label: 'Jullie zijn net een oud stel', fn: () => { d.happy(8); d.weet(KWAME, 'Jij noemde hem en Henk een oud stel.'); d.later(2, 'stel'); d.say('Ze kijken elkaar aan.\nBoer Henk: Hij snurkt vast.\nKwame: Jij praat vast in je slaap, Henk. Over mij.'); } }]) },
  { id: 'poster', once: 1, can: (g) => met(g, 'activist'), start: (d) => d.scene([[ACTIVIST, 'Frans! Ik heb jouw gezicht op driehonderd posters gezet! "Frans zegt: weg met de auto!" Mooi, hè? Ze hangen al.'], ['Frans', 'Maar ik heb dat helemaal niet gezegd.']], [
    { label: 'Laat maar hangen', fn: () => { d.weet(ACTIVIST, 'Jij stond op driehonderd posters. Vrijwillig, vindt hij.'); d.later(2, 'posters'); d.happy(4); d.say('Robin: Yes! Je bent nu het gezicht van de beweging. Draag morgen iets groens. Of niks. Niks is ook een statement.'); } },
    { label: 'Weghalen, nu', fn: () => { const s = d.g.state; s.energy = Math.max(5, s.energy - 20); d.weet(ACTIVIST, 'Jij haalde al je posters weer weg.'); stayAway(s, 'activist', 3); d.say('Je haalt de hele middag posters van bomen, schuren en een koe. Robin komt een paar dagen niet. Uit principe.'); } }]) },
];

export const LATER_SMALL = {
  fooi: (d) => { d.pay(40); d.say('Patricia: Ik zat nog met jouw rijsttafel in mijn hoofd. Hier, 40 munten fooi. In mijn badjas zat ook nog iets, maar dat bewaar ik.'); },
  gegeten: (d) => { d.happy(-5); d.pay(-40); d.say('Het hele dorp heeft het erover. Patricia zat twee uur met een vork in haar hand voor het raam.\nMeneer Wong: Jij krijgt de rekening, Frans. Veertig munten. En de volgende keer extra extra scherp.'); },
  rotonde: (d) => { d.pay(-30); d.say(`${POL}: Er is een plan verdwenen, meneer Frans. Dat kost 30 munten. En ik vond een snipper. In een ei.`); },
  semHelpt: (d) => { d.pay(25); d.g.state.eggs += 2; d.g._applyVisuals(); d.say('Sem: Ik heb je oude flessen weggebracht, Frans! Hier is het statiegeld, 25 munten. En de kippen heb ik gevoerd. Met patat.'); },
  boos: (d) => d.say('De kippen staan met zijn allen met hun kont naar je toe. Er is over je vergaderd.'),
  wedstrijd: (d) => { d.pay(45); d.say('Boer Henk: Die kip van jou heeft de trekkerwedstrijd in Garnwerd gewonnen! Ik reed, zij stuurde. Hier is haar deel. 45 munten. In klein geld, dat wilde ze.'); },
  stel: (d) => { d.happy(5); d.say('Anita appt: Henk en Kwame zitten samen op een bankje, lieverd. Ze zeggen niks. Al twee uur. Ik heb er een kaars bij gezet.'); },
  posters: (d) => { d.pay(35); d.say('Robin: Je bent beroemd, Frans! In Winsum hebben ze je een snor gegeven. En hier is 35 munten, van de verkoop van jouw T-shirts.'); },
};
