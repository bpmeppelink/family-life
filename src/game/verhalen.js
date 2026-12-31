// De verhalen van het dorp. Iedereen heeft een doorlopend verhaal in hoofdstukken (VERHAAL), iets te zeggen als hij voor het eerst
// zomaar achterom de tuin in loopt (ACHTEROM), en vragen die Frans zelf kan stellen (VRAGEN). Hoe een gesprek werkt staat in vertel.js,
// wanneer welk stuk aan de beurt is in bezoeker.js. Alles moet kloppen met de levensverhalen in dorpsboek.js.
// Houd een tekst onder de 190 tekens en een antwoord onder de 30, dan past het op een telefoon.

const k = (...keuzes) => ({ k: keuzes });
const koos = (naam, wat, dan, anders = []) => ({ als: (m) => (m.keus || {})[naam] === wat, dan, anders });
const zet = (naam, wat, meer = {}) => ({ zet: [naam, wat], ...meer });
const hfst = (wie, n) => (m, g) => ((g.state[wie] || {}).hfst || 0) >= n;

// ---------- de eerste keer achterom ----------
export const ACHTEROM = {
  henk: ['Zo. Ik ben maar achterom gelopen. Dat doet iedereen hier, zo lang als ik leef. Een voordeur is voor de post en voor slecht nieuws.', k(
    ['Kom gerust verder', ['Ik stá al verder. Maar het is netjes dat je het zegt.']],
    ['Dit is wel mijn tuin', ['Ja, en die ligt in mijn dorp. Dus zo staan we allebei een beetje op eigen erf.']])],
  kwame: ['Sorry, ik loop zomaar je tuin in. In Utrecht belde ik eerst, dan appte ik, en dan stond ik nog een kwartier op de stoep. Hier riep Anita uit haar raam: joh, achterom!', k(
    ['Zo doen we dat hier', ['Dat dacht ik al. Het hek stond open en de hele straat zwaaide me erdoorheen.']],
    ['Ik moet er ook aan wennen', ['Gelukkig. Dan zijn we met zijn tweeën. Zullen we afspreken dat we altijd eerst even kuchen?']])],
  politicus: ['O, goedemorgen. Neem me niet kwalijk, ik ben achterom gelopen. Dat doet iedereen hier, het is tenslotte een dorp. En toen stond ik hier zo rustig onder je boom.', k(
    ['Je stond te slapen', ['Dat kan kloppen. Ik doe mijn ogen even dicht om na te denken, en dan loopt het weleens uit.']],
    ['Je bent welkom, hoor', ['Dat is vriendelijk van je. Het is een prettige boom, moet ik zeggen. Hij stelt geen vragen.']])],
  pastoor: ['Schrik niet, mijn zoon. Ik loop altijd achterom. De deur van de Heer staat ook open, en die heeft niet eens een tuinhek.', k(
    ['U bent welkom, vader', ['Dat hoor ik graag! Al was ik anders ook wel gekomen, hoor.']],
    ['En als ik in bad zit?', ['Dan zing ik eerst een psalm. Tegen het derde couplet heeft iedereen wel een handdoek gevonden.']])],
  activist: ['Hoi buurman! Ik ben maar gewoon achterom gelopen, dat doet iedereen hier. Zo hoort het ook in een dorp, vind ik. Je hoeft toch niet voor elk praatje een afspraak te maken?', k(
    ['Je bent altijd welkom', ['Fijn om te horen! Dan kom ik vaker langs. En ik beloof dat ik de megafoon thuislaat.']],
    ['Volgende keer graag kloppen', ['Dat is ook wel zo netjes. Volgende keer klop ik eerst op het hek, dan schrik je niet.']])],
  wong: ['Ik loop maar meteen door naar achteren. De voordeuren zitten hier toch allemaal vastgeverfd. Het is een dorp, dus het eten komt gewoon achterom.', k(
    ['Heerlijk, zo hoort het', ['Precies. In Rotterdam bezorgde ik op de achtste verdieping. Zonder lift. Dit is vakantie.']],
    ['Ik schrok me rot', ['Voortaan toeter ik eerst. Twee keer betekent dat je eten er is. Drie keer betekent dat ik de rem niet kan vinden.']])],
  anita: ['Joehoe, ik ben het maar! Ik loop altijd achterom, lieverd. Aan de voorkant sta je maar te wachten, en dan wordt mijn cake koud.', k(
    ['Je bent altijd welkom', ['Dat weet ik toch. Ik had al gekeken of je thuis was. En wat je at. Doe je er morgen wat groente bij?']],
    ['Hoelang sta je daar al?', ['Een minuutje of tien. Je zong zo gezellig tegen de tomaten, daar wou ik niet tussen komen.']])],
  manny: ['Hé man. Sorry, ik zocht mijn eigen tuin. Ik ben achterom gegaan en toen was het opeens jouw achterom.', k(
    ['Blijf maar even staan', ['Relaxed. Dat is het mooie aan een dorp. Als je verdwaalt, ben je gewoon op bezoek.']],
    ['Jij woont hiernaast, Manny', ['Dat dacht ik al, man. Jouw gras is ook veel korter. Bij mij wonen er dingen in.']])],
  sem: ['Hoi! Ik ben door het hek gegaan. Dat mag toch? Bij iedereen mag dat, want het is een dorp. Behalve bij Henk, want die wil dan meteen op doel staan.', k(
    ['Tuurlijk, kom erin', ['Vet! Jouw tuin is de beste. Er kunnen er wel vier in, en dan nog een keeper.']],
    ['Weet je moeder dit?', ['Zij zei: ga maar bij Frans kijken, die heeft altijd wel iets kapot.']])],
  patricia: ['Dag buurman. Ik ben eens achterom gekomen. Dat doet het hele dorp, en het is veel spannender dan de voorkant.', k(
    ['Kwam je iets lenen?', ['Alleen je aandacht, Frans. Die breng ik vanavond netjes terug. Een beetje gebruikt.']],
    ['De buren kijken mee', ['Laat ze. Anita heeft net een stoel bij het raam gezet. Dan moet het wel de moeite waard zijn.']])],
  joost: ['Goedemiddag! Of goedenacht, voor mij dan. Ik loop altijd achterom, net als met het brood. Er is hier geen mens die zijn voordeur gebruikt.', k(
    ['Kom verder, Joost', ['Graag. Als ik ga zitten, zeg dan om de vijf minuten iets hards. Ik ben al op sinds drie uur.']],
    ['Heb je brood bij je?', ['Nee, maar ik ruik er wel altijd naar. De honden in het dorp lopen in een rij achter me aan.']])],
  marloes: ['Hallo Frans! Ik loop maar gewoon achterom, zoals iedereen hier. In Leeuwarden bellen ze dan de politie, maar hier zetten ze koffie.', k(
    ['Wil je dan ook koffie?', ['Een halfje. Ik heb zes koppen op en een les over drinkwater gegeven. Dat was een lange middag.']],
    ['Moet je niet voor de klas?', ['De school is uit. Dat hoor je aan de stilte. En aan Henk, die weer durft te mopperen.']])],
};

// ---------- de verhalen ----------
export const VERHAAL = {
  // Kwame vindt brieven uit de oorlog in de muur van de toren
  kwame: [
    ['Frans, mag ik je iets vragen? Je moet het wel even voor je houden. Ik heb iets gevonden in de toren.', k(
      ['Een schat?', ['Zoiets. Er zat een losse steen in de muur, met een koektrommel erachter. Helemaal verroest. Ik dacht eerst: de koekjes van de pastoor.']],
      ['Toch geen lijk?', ['Nee, gelukkig niet! Een koektrommel. Al heb ik voor de zekerheid wel eerst geklopt.']]),
      'Er zitten brieven in. Een stuk of twintig, van dun papier. Bovenop de eerste staat: Ezinge, winter 1944.',
      ['Frans', 'Uit de oorlog dus. En wat staat erin?'],
      'Ze zijn aan niemand gericht. Iemand schrijft over twee mensen boven in de toren, die er niet mogen zijn. Hij brengt ze elke nacht soep.',
      'Hij noemt ze "de vreemden". En dan staat er: ze zijn bang voor de klok, want die hangt vlak boven hun bed.', k(
        ['Lees ze allemaal!', ['Dat wil ik ook. Maar het papier breekt bijna. Ik doe er één per avond, met een pincet en mijn adem in.'], zet('brief', 'lezen')],
        ['Zijn ze wel voor jou?', ['Daar lag ik vannacht wakker van. Maar wie iets in een muur metselt, hoopt dat er ooit iemand gaat bouwen.'], zet('brief', 'twijfel')]),
      'Onder elke brief staan twee letters. Geen naam, alleen: H.B. Zegt jou dat iets?', k(
        ['Geen idee', ['Mij ook niet. Ik zoek verder. Tot die tijd weet alleen jij het. En de duiven, maar die zeggen niks.']],
        ['Ik ken wel een H.', ['Ja. Daar dacht ik ook aan. Maar dat kan bijna niet, Frans. Dat zou wel heel mooi zijn.']])],
    [koos('brief', 'twijfel', ['Je vroeg of die brieven wel voor mij waren. In de laatste staat het antwoord: "Wie dit vindt, mag het weten."'], ['Ik heb ze allemaal gelezen, Frans. Tot vier uur vannacht. Mijn koffie staat er nog.']),
      'Het waren een man en een meisje van negen. Ze zaten er elf weken. Boven op die toren, in de vrieskou, met één deken.',
      'En H.B. was een boer. Hij klom elke nacht de ladder op met een pan soep. Overdag mopperde hij op iedereen, zodat niemand iets zou vragen.', k(
        ['Mopperen als dekmantel?', ['Zo schrijft hij het. "Een kwade man laat men met rust." Mooie zin, hè? Ik heb hem drie keer gelezen.']],
        ['Een boer die moppert...', ['Precies. Toen viel bij mij het kwartje ook. En dat was een heel groot kwartje.']]),
      'Ik ben in de kerkboeken gaan kijken. Hendrik Boer. De opa van onze Henk.',
      ['Frans', 'De opa van Henk? Van "vol is vol" en een hek om het dorp?'],
      'Die ja. En Henk weet van niks. Hij vertelde me vorige week nog dat zijn opa een nare, stille man was. Wat moet ik doen, Frans?', k(
        ['Vertel het hem meteen', ['Je hebt gelijk. Zoiets is niet van mij. Ik zoek alleen nog even een goed moment. Eentje zonder schop in zijn hand.'], zet('henk', 'nu', { weet: 'Je zei dat Henk het van zijn opa meteen moest weten.' })],
        ['Zoek eerst dat meisje', ['Zij zou nu ver in de tachtig zijn... Frans, dat is een goed idee. Dan heb ik iets om te geven, en niet alleen oud papier.'], zet('henk', 'later', { weet: 'Je bracht hem op het idee om het meisje uit de toren te zoeken.' })])],
    [koos('henk', 'nu', [
      'Ik heb het hem verteld. Gisteren, bij de koffie op de steiger. Ik heb gewoon de eerste brief in zijn hand gelegd.',
      'Hij las hem. En nog een keer. Toen zei hij: "Dat is zijn handschrift. Zo schreef hij ook op de jampotten."'], [
      'Ik heb haar gevonden, Frans. Ze heet Roza. Ze is negenentachtig en ze woont in Haarlem. Ze begon te huilen toen ik "Ezinge" zei.',
      'Toen ben ik naar Henk gegaan. Ik heb hem de telefoon gegeven. Er klonk een stem die zei: "Uw opa maakte vieze soep. Ik heb nooit iets lekkerders gegeten."']),
      ['Frans', 'En toen? Wat deed Henk?'],
      'Niks. Hij zei niks. Ken je dat, dat het heel hard stil kan zijn? Hij heeft een uur naar die toren zitten kijken.', k(
        ['Wat heb jij gedaan?', ['Koffie bijgeschonken. Soms is dat alles wat je kunt repareren.']],
        ['Was hij boos?', ['Op zichzelf, denk ik. Hij mompelde: "Ik heb hem nooit iets gevraagd." Toen heb ik hem mijn sjaal gegeven. Een van de vier.']]),
      'Toen hij wegging, draaide hij zich om. Hij zei: "Die muur daar. Maak je hem weer netjes dicht?" En daarna: "Of nee. Laat maar een stukje open."', k(
        ['Dat is best mooi, Kwame', ['Ja. En vanochtend stond hij weer te schelden onder aan de ladder. Maar hij had wel soep bij zich.'], { blij: 4 }],
        ['Is hij nu veranderd?', ['Henk? Een beetje. Als een toren. Je ziet er niks van, maar hij staat net iets rechter.'], { blij: 4 }])],
    ['Ik loop met iets rond. Er is gebeld uit Utrecht. De Domtoren. Ze zoeken iemand voor het bovenste stuk. Drie jaar werk.', k(
      ['Dat is geweldig!', ['Ja, hè? Als jongen in Utrecht keek ik er elke dag naar. Ik dacht: ooit mag ik daar een steen aanraken.']],
      ['Ga je dan weg?', ['Dat is dus de vraag. Je bent de eerste die dat vraagt. De anderen zeiden allemaal gefeliciteerd en keken toen naar hun schoenen.']]),
      'Maar ik heb net een smederij gekocht. Er staan negen stoelen op me te wachten. En iemand hier klopt elke ochtend op mijn deur om te zeggen dat ik te vroeg begin.',
      ['Frans', 'Dat is Henk zeker?'],
      'Om vijf voor acht. Je kunt er de klok op gelijkzetten. Toen ik het hem vertelde van Utrecht, zei hij: "Mooi. Opgeruimd staat netjes." En hij vergat zijn hoed.',
      'Dus zeg jij het eens, Frans. Wat zou jij doen?', k(
        ['Volg je droom. Ga', ['Dat is eerlijk van je. En lastig, want je kijkt er zo sip bij. Ik ga er een nacht over slapen. Of drie.'], zet('dom', 'ga', { weet: 'Je zei dat hij zijn droom moest volgen, ook al vond je het jammer.' })],
        ['Blijf. We missen je anders', ['Hm. Weet je dat niemand hier dat gezegd heeft? Ze hebben allemaal sokken gebracht. Ik geloof dat het hetzelfde betekent.'], zet('dom', 'blijf', { weet: 'Je zei als enige hardop dat je hem zou missen.' })],
        ['Kan het niet allebei?', ['Allebei... Een toren daar en een toren hier. Dat is wel erg veel trap, Frans. Maar er zit iets in.'], zet('dom', 'allebei', { weet: 'Je bedacht dat hij ook twee torens tegelijk kon doen.' })])],
    ['Ik heb Utrecht gebeld. Ga even zitten. Nou ja, blijf even staan.',
      koos('dom', 'blijf', ['Ik heb nee gezegd. Ze dachten dat de lijn slecht was. Ik zei: nee, mevrouw, ik heb hier een toren die me nodig heeft. En een boer.'], [
        koos('dom', 'ga', ['Ik heb gezegd dat ik het doe. En toen zei die mevrouw: u kunt ook twee dagen per week komen, dat willen ze allemaal. Dus nu ga ik én blijf ik.'], ['Ik heb jouw idee voorgesteld. Twee dagen daar, de rest hier. Ze zeiden meteen ja. Ze waren vooral blij dat er eens iemand terugbelde.'])]),
      ['Frans', 'Dus je blijft gewoon in Ezinge wonen!'],
      'Ja. De smederij gaat open. Henk heeft het bord opgehangen. Scheef. Hij zei: "Dan heb jij ook eens iets te doen."', k(
        ['Laat je het scheef hangen?', ['Dat kost me elke ochtend moeite. Maar ja. Dat bord blijft scheef.']],
        ['Hij is blij dat je blijft', ['Dat zou hij nooit toegeven. Hij heeft wel voor drie jaar aardappelen bij me neergezet.']]),
      'Er is nog iets. In de nieuwe balk boven in de toren zetten we altijd letters. Van wie heeft meegeholpen. Er staat H.B., van vroeger. K.M., van mij.',
      'En ook een H. Van jou. Omdat jij luisterde toen ik niet wist wat ik moest doen. Die staat er over driehonderd jaar nog.', k(
        ['Daar word ik stil van', ['Goed zo. Hier, een kruiwagen hout erbij. Droog, op maat en geschuurd. Dan heb je iets te doen met je handen.'], { hout: 3, blij: 8, weet: 'Jouw letter staat in de nieuwe balk, boven in de toren.' }],
        ['Is het de H van Henny?', ['Ha! Dat zeg ik over driehonderd jaar wel tegen de mensen. Hier, je krijgt hout van me. Geschuurd, natuurlijk.'], { hout: 3, blij: 8, weet: 'Jouw letter staat in de nieuwe balk, boven in de toren. Of die van Henny.' }])],
  ],
  // Henk: de aardappelen, het land en zijn vrouw in Spanje
  henk: [
    ['Jij hebt toch zo\'n moestuin? Ik vraag het niet voor mezelf. Het is voor een, eh... kennis. Een boer. Je kent hem niet.', k(
      ['Wat is er met die kennis?', ['Zijn aardappels worden zwart. Het hele veld. Hij doet het al veertig jaar op dezelfde manier, dus aan hem ligt het niet.']],
      ['Heet die kennis Henk?', ['Nee! Hij heet... Hendrik. Dat is een heel andere naam. Hoe dan ook: zijn aardappels worden zwart.']]),
      ['Frans', 'Dat klinkt niet goed. Heeft hij al iemand om hulp gevraagd?'],
      'Hulp vragen? Een boer? Dan kan hij net zo goed in zijn onderbroek naar de markt gaan. Nee. Hij loopt er \'s nachts langs, met een zaklamp.', k(
        ['Ander gewas proberen', ['Iets anders dan aardappelen... Mijn hele familie draait zich om in het graf. Maar goed, dan liggen ze meteen weer eens anders.'], zet('veld', 'anders')],
        ['Robin weet veel van grond', ['Die met die vlag? Ik laat me liever door een koe uitlachen. Hm. Weet hij echt veel? Ik vraag het voor die kennis, hè.'], zet('veld', 'robin')],
        ['Kom, ik kijk even mee', ['Jij? Een man uit een flat? Je weet pas sinds kort aan welke kant een wortel zit. Hm. Dinsdag om tien uur. Zeg tegen niemand iets.'], zet('veld', 'hans')]),
      'En nou weer over iets anders. Mooi weer, hè? Schandalig.'],
    [koos('veld', 'robin', ['Die kennis van me heeft Robin laten kijken. Die ging met zijn neus in mijn... in zijn grond liggen. "Hij is moe, Henk," zei hij. De grond, bedoelde hij.'], [
      koos('veld', 'hans', ['Je had gelijk, die dinsdag. De grond was te nat. Van iemand uit een flat had ik dat niet verwacht. Die kennis dus ook niet.'], ['Die kennis heeft een rij bieten geprobeerd. Tussen de aardappels. Hij schaamde zich dood. En nou staan ze er prachtig bij, die krengen.'])]),
      'Maar daar kom ik niet voor. Er stond gisteren een man op mijn erf. Glimmende schoenen. Hij wil mijn land kopen.', k(
        ['Waarvoor dan?', ['Een vakantiepark. Tachtig huisjes, met een zwemparadijs. Er moet een glijbaan komen waar nu mijn trekker staat.']],
        ['Hoeveel biedt hij?', ['Zoveel dat ik eerst dacht dat het zijn telefoonnummer was.']]),
      'Vier generaties, Frans. En ik ben de laatste. Mijn dochter zit bij een bank in Zwolle. Die wil geen koeien, die wil een parkeerplaats.',
      ['Frans', 'Dus na jou is er niemand meer.'],
      'Zo hardop had ik het nog nooit gehoord.', k(
        ['Sorry. Wat wil je zelf?', ['Dat heeft nog nooit iemand gevraagd. Ik wil dat het blijft. Maar er is niks wat blijft, behalve die Dommelstra.'], { weet: 'Je vroeg wat hij zélf wilde met zijn land.' }],
        ['Je hebt nog een dorp', ['Een dorp, ja. Daar loop ik elke dag op te schelden. Je zou bijna denken dat het me iets kan schelen.'], { weet: 'Je zei dat hij het hele dorp nog heeft.' }])],
    [{ als: hfst('kwame', 3), dan: [
      'Kwame heeft het je zeker al verteld. Van mijn opa. En die brieven.',
      ['Frans', 'Ja. Hoe gaat het nu met je?'],
      'Ik dacht altijd dat hij een nare man was. Hij zei nooit iets. Als ik vroeg waar hij \'s nachts heen ging, zei hij: "Naar de duiven."', k(
        ['Hij beschermde je', ['Hij beschermde iedereen. En ik heb een folder gemaakt met een hek erop. Tweehonderd stuks. In kleur!']],
        ['Hij was een held', ['Een held met een pan soep. En ik sta hier al jaren te roepen dat het vol is. Terwijl hij die hele toren vol had.']]),
    ], anders: [
      'Ik heb de spullen van mijn opa opgeruimd. Op zolder. Ik zocht papieren van het land.',
      'Weet je wat ik vond? Een kinderschoentje. Heel klein. Niet van ons, want er staat een naam in: Roza. Wij hebben nooit een Roza gehad.', k(
        ['Heb je het iemand gevraagd?', ['Aan wie dan? Mijn opa zei nooit wat. Hij klom elke nacht de kerktoren in. "Naar de duiven," zei hij dan. In de winter van vierenveertig!']],
        ['Misschien logeerde ze er', ['In de winter van vierenveertig? Wie gaat er dan logeren in Ezinge? Je zou wel heel wanhopig... Hm. Hm!']]),
    ] },
      'Mijn oma vertelde dat hij op zijn sterfbed maar één ding zei. "Zet het hek open." Wij dachten dat het over de koeien ging.',
      ['Frans', 'En nu denk je van niet?'],
      'Ik denk niks! Ik heb iets in mijn oog. Dat komt van jouw rozen. Rotplanten.', k(
        ['Hier, een zakdoek', ['Dank je. Ik was hem en dan krijg je hem terug. Over een jaar of twee.'], { blij: 3, weet: 'Je gaf hem een zakdoek en vroeg verder niks.' }],
        ['Zet jij je hek open?', ['Dat staat al open. Het is kapot. Maar... ik maak het voorlopig maar niet.'], { blij: 3, weet: 'Je vroeg of hij zijn hek open wilde zetten. Het staat nog steeds open.' }])],
    ['Kun jij je mond houden? Goed. Ik wil iemand bellen. In Spanje. En ik weet niet hoe je zoiets begint.', k(
      ['Je vrouw?', ['Ja, mijn vrouw! Wie anders? De koning van Spanje?']],
      ['Met "hallo", meestal', ['Hallo. Ja. En dan? Dan zegt zij ook hallo, en dan sta ik daar!']]),
      'We oefenen het. Jij bent haar. Ze heet Geertje. Tring tring. Neem op, man!',
      ['Frans', 'Eh... met Geertje. Wie is daar?'],
      'Henk. Van... van vroeger. Hoe is het weer daar?', k(
        ['"Warm. Mis je me, Henk?"', ['Ik... Ja. Het bed is zo recht zonder jou. Eh, zegt ze dat echt, denk je? Dan moet ik gaan zitten als ik bel.'], zet('bel', 'mis')],
        ['"Waarom bel je nu pas?"', ['Omdat ik een ezel ben, Geertje. Een ezel met een hoed. Hé. Dat ging vanzelf! Dat schrijf ik op.'], zet('bel', 'ezel')],
        ['"Sorry, verkeerd nummer"', ['Frans! Dit is serieus! Al... al zou ze dat best kunnen zeggen. Ze had altijd humor. Dat was ik vergeten.'], zet('bel', 'grap')]),
      'Toen ze wegging, zei ze: "Je praat alleen nog tégen mensen, Henk." En ik stond in de deur te roepen dat dat niet waar was. Tegen de buren.', k(
        ['Vraag hoe het met háár is', ['Vragen. En dan mijn mond houden tot ze klaar is. Dat moet ik oefenen. Zeg eens iets saais, Frans, dan luister ik.'], { weet: 'Je oefende met hem hoe hij zijn vrouw kon bellen.' }],
        ['Zeg gewoon sorry', ['Dat woord zit vast. Al sinds 1998. Maar ik voel dat er beweging in komt.'], { weet: 'Je oefende met hem hoe hij zijn vrouw kon bellen.' }])],
    [koos('bel', 'ezel', ['Ik heb gebeld. Ik zei: "Met de ezel." Toen was het stil, en toen begon ze zo hard te lachen dat ik het hier zónder telefoon kon horen.'], [
      koos('bel', 'grap', ['Ik heb gebeld. En weet je wat ze zei? "Sorry, verkeerd nummer." En toen: "Grapje, Henk." Frans, jij bent helderziend!'], ['Ik heb gebeld. Ze vroeg of ik haar miste. Ik had het geoefend, dus ik zei meteen: ja. Ze vroeg of ik wel de echte Henk was.'])]),
      ['Frans', 'En? Komt ze terug?'],
      'Doe niet zo gek. Maar ze komt een weekje kijken als de aardappels bloeien. Ik heb een tafelkleed gekocht. Het kriebelt van binnen. Dat zal wel het tafelkleed zijn.',
      'En dan het land. Die man met die schoenen staat vrijdag weer op de stoep. Ik moet kiezen. Wat zou jij doen? Ik beloof niks, hoor.', k(
        ['Niet verkopen', ['Dat wou ik horen. Ik zeg nee. En ik ga bieten telen, met die Robin. Het schijnt dat grond daar vrolijk van wordt. Als hij maar niet gaat zingen.'], zet('land', 'houden', { weet: 'Je zei dat hij zijn land moest houden. Dat heeft hij gedaan.' })],
        ['Geef het dorp een stukje', ['Weggeven? Aan het dorp? Dat vol zit met... met iedereen? Hm. Sem heeft nog geen voetbalveld. En in mijn boomgaard staan ze toch al.'], zet('land', 'dorp', { weet: 'Door jou is er nu een stuk land voor het hele dorp.' })],
        ['Verkoop en ga naar Spanje', ['Daar heb ik ook aan gedacht. Aan een balkon met een stoel erop. Maar weet je, Frans? In Spanje luistert er niemand als ik mopper. Ik blijf.'], zet('land', 'houden', { weet: 'Je gunde hem Spanje. Maar hij kan het dorp niet missen.' })]),
      koos('land', 'dorp', ['Weet je wat ik op het bordje zet? "Verboden toegang." En dan eronder, heel klein: "behalve voor iedereen".'], ['En die man met die schoenen? Die laat ik eerst een rondje over het erf lopen. Na de regen. Dan praten we verder.']),
      'Zo. Hier. Een pan stamppot. Ik had te veel gemaakt. Per ongeluk. Voor twee.', k(
        ['Dank je, Henk', ['Niks te danken. Je bent best te doen, voor iemand van buiten. Dat zeg ik één keer. Heb je het gehoord? Mooi, want het is weer over.'], { geef: ['stamppot', 1], blij: 8 }],
        ['Eet je mee?', ['Hier? Bij jou? Hm. Vijf minuten dan. Je hebt wel een raar tafelkleed. Je hébt geen tafelkleed. Morgen breng ik er een.'], { geef: ['stamppot', 1], blij: 10 }])],
  ],
  // de pastoor: vijfhonderd euro, een raam uit 1987 en een oude liefde
  pastoor: [
    ['Mag ik jou eens iets vragen, mijn zoon, in plaats van andersom? Afgelopen zondag heb ik vanaf de kansel geteld. Zeven mensen. En een hond.', k(
      ['Zeven is niet veel', ['Drie ervan kwamen voor de warmte. En de hond ging halverwege weg. Dat kwam hard aan, want hij komt al jaren.']],
      ['Was het een brave hond?', ['Heel braaf. Hij jankte precies op de goede plek mee met het koor. Anita was er jaloers op.']]),
      'Toen ik hier kwam, stonden ze achterin. Ik weet het nog zo goed. Er was een baby aan het huilen, en Henk riep dat die ook lid moest worden.',
      ['Frans', 'Mist u dat, vader?'],
      'Ik mis de namen. Vroeger wist ik van iedereen waar het pijn deed. Nu weet ik van sommige mensen alleen dat ze een elektrische fiets hebben.', k(
        ['Ga dan naar ze toe', ['Dat probeer ik! Maar ze zien een zwart pak aankomen en dan zijn ze opeens in de schuur. Jij ook, Frans. Ik zag je voeten.'], zet('kerk', 'erop uit')],
        ['Maak het gezelliger', ['Gezellig... met kussentjes? Manny stelde een zitzak voor. Ik heb er een geprobeerd. Ze hebben me er met drie man uit moeten trekken.'], zet('kerk', 'gezellig')]),
      'Dank je, dat je luisterde. Dat is eigenlijk mijn werk, weet je. Het is best prettig aan de andere kant.'],
    ['Frans, er is iets geks gebeurd. In het collectebusje zat vijfhonderd euro. In één envelop! Normaal zit er vier euro in en een knoop.', k(
      ['Wie geeft er zoveel?', ['Dat is het nou juist. Er zat een briefje bij.']],
      ['Wat fijn voor de kerk!', ['Dat dacht ik ook. Ik heb een dansje gemaakt, achter het altaar. Maar toen las ik het briefje.']]),
      'Er staat op: "Sorry van het raam. 1987." Meer niet.',
      ['Frans', '1987? Welk raam was dat?'],
      'Het blauwe raam, boven de deur. Van voor mijn tijd. Er vloog een voetbal door. Ze hebben nooit geweten wie het was, en er zit nog steeds gewoon glas in.', k(
        ['We zoeken de dader!', ['Dader is een groot woord. Laten we zeggen: een schaap met een goed schot. Ik kijk zondag eens wie er rood wordt.'], zet('raam', 'zoeken', { weet: 'Je wilde helpen zoeken wie het raam kapotschoot.' })],
        ['Laat hem met rust', ['Dat is wijs, Frans. Iemand draagt dit al die jaren met zich mee. Als hij wil praten, weet hij me te vinden. Ik zit elke dag wel bij iemand in de tuin.'], zet('raam', 'rust', { weet: 'Je vond dat hij de gever met rust moest laten.' })]),
      'Al die jaren wakker liggen van een ruit. Ik zou hem graag een kop koffie geven. Met twee koekjes. En dan zeg ik eerlijk dat het er twee waren.'],
    ['Weet je waar ik vannacht aan dacht? Aan Truus. Niet verder vertellen. Zeker niet aan Anita, want dan staat het om vijf uur in de krant.', k(
      ['Wie is Truus?', ['Truus uit Oirschot. Ze had een rode fiets en ze lachte als een kerkklok op zondag. Ik was twintig.']],
      ['Vader! Een vriendin?', ['Rustig, mijn zoon. Ik ben niet met een boord om geboren. Ik was twintig, en zij had een rode fiets.']]),
      ['Frans', 'Maar u koos voor de kerk.'],
      'Ja. Zij vroeg: "Weet je het zeker?" Ik zei ja. Toen is ze weggefietst. Ze belde nog één keer, met die fietsbel. Bij de hoek.', k(
        ['Hebt u spijt?', ['Nee. Ik heb van een heel dorp mogen houden. Maar soms, als er een fietsbel gaat, dan kijk ik wel even op.'], zet('truus', 'spijt')],
        ['Schrijf haar een brief', ['Na zo veel jaar? Wat zou ik moeten schrijven? "Het was de goede keuze, maar het was wel een mooie fiets"? Hm. Dat is eigenlijk helemaal geen slechte brief.'], zet('truus', 'brief', { weet: 'Door jou schreef hij een brief aan Truus, van vroeger.' })]),
      'Liefde is niet minder waard als er niks van komt, Frans. Dat staat nergens geschreven. Dat heb ik zelf bedacht, op de fiets.', k(
        ['Dat is een mooie preek', ['Zondag gebruik ik hem. Dan zeg ik wel dat het over een neef ging.'], { blij: 3 }],
        ['Daar denk ik over na', ['Doe dat. En bel Sabina even. Gewoon, om haar te horen lachen. Dat is ook een soort bidden.'], { blij: 3 }])],
    ['Ik weet wie het is. Van het raam. Hij stond gisteren opeens in de sacristie. In een grijs pak.',
      ['Frans', 'Een grijs pak? Toch niet Dommelstra?'],
      'Douwe, ja. Hij was tien. Ze woonden nog in Garnwerd, en hij kwam hier voetballen omdat ze in Garnwerd geen goal hadden. Eén keer in zijn leven schoot hij hard.', k(
        ['En sindsdien nooit meer', ['Precies! Snap je het nu, Frans? Hij heeft daarna besloten om nooit meer iets te doen. Dan kan er ook niks stuk.']],
        ['Die man? Een schot?', ['Een prachtig schot, zegt hij. In de kruising. Hij straalde er even bij. En toen schaamde hij zich weer.']]),
      'Al die jaren zat hij elke zondag op de derde rij te slapen. Ik dacht dat het aan mijn preek lag. Maar hij sliep niet, Frans. Hij durfde niet omhoog te kijken. Naar het raam.', k(
        ['Wat hebt u gezegd?', ['Ik zei: "Douwe, het is een raam. God heeft er nog meer." Toen heeft hij gehuild. En daarna is hij echt in slaap gevallen, met zijn hoofd op het koorboek.']],
        ['Arme kerel', ['Ja. Wees een beetje lief voor hem als hij weer onder je boom staat. Hij heeft een heel leven in te halen.']]),
      'Blijft over: vijfhonderd euro. Hij wil het niet terug. Wat zou jij ermee doen?', k(
        ['Een nieuw blauw raam', ['Zodat hij voortaan omhoog durft te kijken. Mooi. Ik ken een glazenier, en Kwame wil het erin zetten.'], zet('geld', 'raam', { weet: 'Jij koos wat er met de vijfhonderd euro gebeurde: een nieuw blauw raam.' })],
        ['Soep voor iedereen', ['Elke woensdag, met lange tafels in de kerk! Frans, daar komen er meer op af dan op mij. Dat vind ik niet eens erg. Nou ja, een beetje.'], zet('geld', 'soep', { weet: 'Jij koos wat er met de vijfhonderd euro gebeurde: elke woensdag soep.' })])],
    [koos('geld', 'raam', [
      'Het zit erin, Frans! Het blauwe raam. Om half elf valt de zon erdoor, en dan wordt de hele derde rij blauw. Douwe zat er middenin.',
      'Hij keek omhoog. De hele dienst. Hij heeft er een stijve nek van. En onderin het glas zit een heel klein voetballetje. Dat was een idee van Kwame.'], [
      'De eerste soepavond is geweest. Ik had borden voor twintig. Er kwamen er eenenzestig! Meneer Wong is met zijn grootste pan door de sneeuw... nou ja, door de miezer gekomen.',
      'Henk zat naast Robin. Ze hebben de hele avond ruzie gemaakt over wortels en ze gingen als laatsten weg. Douwe schepte op. Niet één keer geslapen!']),
      ['Frans', 'En nu? Zitten er zondag weer meer dan zeven?'],
      'Negen. En de hond is terug. Maar weet je, ik tel niet meer. Dat heb ik van jou geleerd. Ik vraag nu gewoon hoe het gaat, en dan ga ik zitten.', k(
        ['Dat is genoeg, vader', ['Dat is precies genoeg. Dank je, mijn zoon.']],
        ['Kom ik zondag ook?', ['Dan zijn het er tien! Niet dat ik tel.']]),
      koos('truus', 'brief', ['O ja. Er is post uit Oirschot. Truus is zes keer oma en ze heeft een elektrische fiets. Een rode. Ze schreef: "Ik bel nog steeds bij de hoek."'], ['O ja. Ik hoorde vanochtend een fietsbel bij de hoek. Ik keek op. Het was Anita. Maar ik heb toch even gezwaaid, namens vroeger.']),
      'Hier. Vijf en twintig munten uit het koekpotje. Voor jou en je tuin. En nee, dat is geen omkoping. Dat is dankbaarheid.', k(
        ['Dank u wel, vader', ['Ik dank jou. En nu moet ik verder. Er zit vast wel weer iemand in een schuur.'], { munt: 25, blij: 8 }],
        ['Koop er maar koek van', ['Frans! Dat is het mooiste wat iemand ooit tegen me gezegd heeft.'], { blij: 12, weet: 'Je gaf het geld terug, voor koek.' }])],
  ],
  // Dommelstra ligt wakker van een brief over de school
  politicus: [
    ['Goed dat je me wakker maakt, Frans, want ik moet iets met iemand bespreken. Ik slaap de laatste tijd slecht. Overdag val ik om, maar \'s nachts lig ik te piekeren.', k(
      ['Waar pieker je over?', ['Over een brief van de provincie. Hij gaat over onze dorpsschool.']],
      ['Vertel, ik luister', ['Dank je. Het gaat om een brief van de provincie, over onze dorpsschool.']]),
      'Ze willen de school sluiten. Er zitten te weinig kinderen op, schrijven ze. Na de zomer zou het afgelopen zijn.',
      ['Frans', 'De school dicht? Dat zou vreselijk zijn voor het dorp. Weet juf Marloes het al?'],
      'Nee, nog niemand. Die brief ligt al vier weken in mijn la. Ik hoopte dat het vanzelf over zou gaan, maar dat doet het natuurlijk niet.', k(
        ['Vier weken? Dat is lang', ['Ik weet het, en ik schaam me ervoor. Daarom vertel ik het nu aan jou.']],
        ['Ik snap dat je schrok', ['Ja. Normaal kom ik voor rustige dingen, zoals een bankje. Hier weet ik niet goed raad mee.']]),
      'Ik ben al twaalf jaar raadslid, maar zoiets groots heb ik nog nooit gedaan. Waar zou jij beginnen, als je mij was?', k(
        ['Vertel het aan het dorp', ['Je hebt gelijk. De mensen moeten het weten, en Marloes als eerste. Ik ga vanmiddag nog bij haar langs.'], zet('school', 'dorp', { weet: 'Je zei dat hij het dorp over de school moest vertellen.' })],
        ['Bel de provincie op', ['Dat is misschien wel het beste. Als ik ze aan de lijn krijg, kan ik vragen of er nog iets aan te doen is. Ik bel ze vanmiddag.'], zet('school', 'bellen', { weet: 'Je zei dat hij de provincie moest bellen over de school.' })]),
      'Bedankt, Frans. Het lucht op dat iemand het weet. Ik laat je horen hoe het afloopt.'],
    ['Ah, Frans. Je weet nog wel, van de school? Ik heb gedaan wat je zei.',
      koos('school', 'dorp', ['Ik ben naar juf Marloes gegaan. Ze was eerst boos dat ik zo lang had gewacht, en daar had ze gelijk in. Maar daarna heeft ze meteen de provincie gebeld.'], ['Ik heb de provincie gebeld. Ik heb twee uur in de wacht gestaan, maar ik heb niet opgehangen. En ik ben er niet eens bij in slaap gevallen.']),
      'En nu mag ik komen praten, in de grote zaal in Groningen. Ik krijg vijf minuten om te vertellen waarom onze school open moet blijven.', k(
        ['Dat is goed nieuws!', ['Dat is het ook. Maar ik ben er wel zenuwachtig voor. Mijn toespraken duren meestal drie uur, en dan is iedereen weg.']],
        ['Is vijf minuten genoeg?', ['Voor een ander wel. Mijn toespraken duren meestal drie uur, en dan is iedereen weg.']]),
      ['Frans', 'Dan moet je beginnen met iets waardoor iedereen meteen luistert.'],
      'Dat dacht ik ook al. Ik heb drie zinnen opgeschreven om mee te beginnen, maar ik kan niet kiezen. Welke vind jij de beste?', k(
        ['"Als kind schoot ik een raam in"', ['Die is spannend om te vertellen, want het is echt gebeurd. Ik wil ermee zeggen dat je iets zo kapot hebt, maar niet zo weer heel. Goed, die neem ik.'], zet('zin', 'raam')],
        ['"Wie van u fietste naar school?"', ['Ja, dan denken ze allemaal aan vroeger. En dan zeg ik dat onze kinderen dat straks niet meer kunnen. Goed, die neem ik.'], zet('zin', 'fiets')],
        ['"Ik val vaak in slaap. Nu niet"', ['Dat durfde ik bijna niet op te schrijven, maar het is wel eerlijk. Dan weten ze meteen dat het mij menens is. Goed, die neem ik.'], zet('zin', 'wakker')]),
      'Volgende week is het zover. Ik ga nog een paar keer oefenen, gewoon hier onder je boom, als je dat goedvindt.'],
    ['Frans, ik ben in Groningen geweest! Ik heb mijn toespraak gehouden, voor een volle zaal.', k(
      ['En, hoe ging het?', ['In het begin trilde mijn stem. Maar toen ik eenmaal bezig was, ging het vanzelf.']],
      ['Bleef iedereen wakker?', ['Iedereen! Ik heb er speciaal op gelet, want meestal ben ik zelf degene die in slaap valt.']]),
      koos('zin', 'raam', ['Ik begon met dat raam, zoals jij had gekozen. Het werd meteen stil. En ik zei: een school is net zo. Zo weg, en je krijgt hem nooit meer terug.'], [
        koos('zin', 'fiets', ['Ik vroeg wie er vroeger op de fiets naar school ging, zoals jij had gekozen. Alle handen gingen omhoog, ook die van de voorzitter. Toen had ik ze.'], ['Ik zei dat ik vaak in slaap val, maar dat ik hier al weken van wakker lig. Eerst lachten ze. Daarna werd het heel stil, en toen luisterden ze echt.'])]),
      'We krijgen nog een jaar de tijd. Als er in dat jaar vijf kinderen bij komen, blijft de school open.',
      ['Frans', 'Wat goed van je! Dan moeten we dus vijf kinderen vinden.'],
      'Precies, en daar zit ik nu mee. In Ezinge zelf wonen er niet meer. Heb jij een idee?', k(
        ['Er staan hier huizen leeg', ['Daar kunnen gezinnen in gaan wonen, bedoel je. Dat is een heel goed idee! Ik ga uitzoeken van wie die huizen zijn.'], zet('plan', 'huizen', { weet: 'Je bracht hem op het idee: gezinnen in de lege huizen.' })],
        ['Vraag het in Feerwerd', ['Daar is geen school meer, dus die kinderen moeten nu ver weg. Met een busje zijn ze zo hier. Wat een goed idee! Ik ga er morgen heen.'], zet('plan', 'feerwerd', { weet: 'Je bracht hem op het idee om Feerwerd te vragen.' })])],
    [koos('plan', 'huizen', ['Goed nieuws, Frans. De eigenaars van die lege huizen willen ze aan gezinnen verhuren. Alleen moet de gemeenteraad het nog goedkeuren.'], ['Goed nieuws, Frans. De ouders in Feerwerd willen graag dat hun kinderen hier naar school gaan. Alleen moet de gemeenteraad het busje nog goedkeuren.']),
      ['Frans', 'En jij zit in de raad. Dan stem je toch gewoon voor?'],
      'Dat klinkt makkelijk, maar ik heb nog nooit ergens vóór gestemd. Ik zeg al twaalf jaar dat alles moet blijven zoals het is.', k(
        ['Zo blijft de school toch?', ['Verdraaid, daar heb je gelijk in. Als er niets verandert, verdwijnt de school. Dus ik moet iets veranderen om hem te houden.']],
        ['Waar ben je bang voor?', ['Dat het misgaat, en dat het dan mijn schuld is. Als je niets doet, krijg je ook nooit ergens de schuld van.']]),
      koos('plan', 'huizen', ['En Henk is tegen. Hij wil geen nieuwe mensen in het dorp. Ik heb hem gezegd dat het om kinderen gaat, en toen mompelde hij dat hij er nog eens over nadenkt.'], ['En Henk is tegen. Hij vindt dat het busje te hard gaat rijden. Ik heb beloofd dat ik de eerste week zelf meerijd om erop te letten.']),
      'Morgenavond wordt er gestemd. Het wordt spannend, want het zou weleens op mijn stem kunnen aankomen.', k(
        ['Denk aan de kinderen', ['Dat zal ik doen. Ik denk gewoon aan al die fietsen bij het schoolhek. Daar doe ik het voor.'], { weet: 'Je gaf hem moed voor zijn eerste echte stem.' }],
        ['Ik kom kijken', ['Zou je dat willen doen? Er is nog nooit iemand voor mij komen kijken. Dat zou me echt helpen.'], { weet: 'Je zat in de zaal toen hij voor het eerst voor stemde.', blij: 3 }]),
      'Dank je wel, Frans. Duim je voor me?'],
    ['Frans, daar ben je! Het is gelukt! De raad heeft voor ons plan gestemd, met vier tegen drie.',
      ['Frans', 'Gefeliciteerd! Dus jouw stem gaf de doorslag?'],
      'Ja, die van mij. Ik heb mijn hand opgestoken en ik heb hem niet meer laten zakken. De school blijft open.', k(
        ['Je hebt echt iets veranderd', ['Dat is waar. En het mooie is dat daardoor alles bij het oude blijft. Eigenlijk is dat precies wat ik altijd al wilde.']],
        ['Ik ben trots op je', ['Dank je, dat doet me echt goed. Zonder jou had die brief nu nog in mijn la gelegen.']]),
      koos('plan', 'huizen', ['Volgende maand komen er twee gezinnen in het dorp wonen, met samen vijf kinderen. Marloes heeft de stoeltjes al klaargezet.'], ['Sinds maandag rijdt het busje. Er komen elke dag zes kinderen mee uit Feerwerd. Ze zingen de hele weg, dus ik kan er geen oog dichtdoen.']),
      'Nu vragen ze of ik me weer verkiesbaar wil stellen. Ik twijfel nog. Wat vind jij?', k(
        ['Ga door, je kunt het', ['Dan doe ik het. Ik weet zelfs al wat ik daarna wil doen. Dat bankje bij de kerk staat verkeerd om. Ik ga het omdraaien, naar het uitzicht.'], zet('stoel', 'door', { blij: 8, weet: 'Door jou draait hij zijn bankje om, naar het uitzicht.' })],
        ['Je hebt je rust verdiend', ['Dat denk ik eigenlijk ook. Dan ga ik \'s ochtends op mijn bankje zitten en kijk ik hoe de kinderen naar school fietsen.'], zet('stoel', 'rust', { blij: 8, weet: 'Je zei dat hij zijn rust verdiend had.' })]),
      'Van juf Marloes heb ik een gouden sticker gekregen, voor goed werk. Hij zit op mijn map, zodat iedereen in de raad hem kan zien.'],
  ],
  // Robin: het huis wordt verkocht, en blauwe vaten in de sloot
  activist: [
    ['Hoi Frans, heb je even tijd? Ik heb vandaag geen bord bij me, want het gaat deze keer over mezelf.', k(
      ['Natuurlijk. Wat is er?', ['Het huis waar ik woon wordt verkocht. De eigenaar wil er vakantiewoningen van maken.']],
      ['Je kijkt zo ernstig', ['Dat klopt. Het huis waar ik woon wordt verkocht, want de eigenaar wil er vakantiewoningen van maken.']]),
      ['Frans', 'Dat is schrikken! Dus jij en je huisgenoten moeten eruit?'],
      'Ja, over een paar maanden al. We hebben er thuis veel over gepraat, maar we weten nog niet waar we heen moeten. In het dorp is bijna niets te huur.', k(
        ['Wat naar voor je', ['Dank je. Ik woon hier nu vijf jaar, en ik zou het heel erg vinden om weg te moeten.']],
        ['Kunnen jullie het kopen?', ['Dat hebben we uitgerekend. Als we alles bij elkaar leggen, kunnen we de voordeur kopen. Meer niet.']]),
      'Het gekke is dat ik altijd meteen weet wat ik moet doen als het om een ander gaat. Maar nu het mezelf overkomt, weet ik het niet.', k(
        ['Dan helpen wij jou nu', ['Dat is lief van je. Ik vind het best moeilijk om hulp te vragen, maar ik ga het wel proberen.'], zet('huis', 'hulp', { weet: 'Je zei dat het dorp nu eens hem moest helpen.' })],
        ['Kom ook voor jezelf op', ['Daar heb je gelijk in. Voor de bus durf ik het wel, dus waarom niet voor mijn eigen huis? Ik ga er eens goed over nadenken.'], zet('huis', 'demo', { weet: 'Je zei dat hij ook voor zichzelf mocht opkomen.' })]),
      'Bedankt voor het luisteren, Frans. Als je iets hoort over een kamer of een zolder, laat je het me dan weten?'],
    ['Frans, ik moet je iets vertellen. Ik liep vanochtend langs de sloot achter de dijk, en daar liggen vier grote blauwe vaten in het water.', k(
      ['Wat zit erin?', ['Dat weet ik niet, maar het lekt. Er ligt een vettig laagje op het water en ik zag een dode vis.']],
      ['Heb je het gemeld?', ['Ja, agent Wiersma komt morgen kijken. Maar het lekt nu al. Er ligt een vettig laagje op het water.']]),
      ['Frans', 'Dat is niet best. Heb je enig idee wie dat gedaan heeft?'],
      'Ik denk het wel. Die sloot ligt naast het land van Henk. Gisteravond laat zag ik hem daar met zijn trekker, en hij had een touw bij zich.', k(
        ['Dat bewijst nog niets', ['Nee, dat is zo. Maar wat doe je daar midden in de nacht met een touw? Het ziet er niet goed uit.']],
        ['Dat klinkt wel verdacht', ['Dat vind ik ook. Ik wil het eigenlijk niet geloven, maar ik heb het zelf gezien.']]),
      'Ik heb een bord gemaakt met zijn naam erop, en ik wil er morgen mee voor zijn hek gaan staan. Wat vind jij?', k(
        ['Vraag het hem eerst zelf', ['Dat is misschien wel eerlijker. Als ik het mis heb, dan heb ik hem voor het hele dorp zwartgemaakt. Goed, ik ga eerst met hem praten.'], zet('vaten', 'vraag', { weet: 'Je zei dat hij Henk eerst zelf moest vragen hoe het zat.' })],
        ['Goed plan, ik steun je', ['Dank je, Frans. Dan sta ik er tenminste niet helemaal alleen voor. Morgenochtend ga ik erheen.'], zet('vaten', 'bord', { weet: 'Je stond achter zijn bord tegen Henk.' })]),
      'Ik laat je weten hoe het afloopt. Hou jij de kippen zolang bij de sloot vandaan?'],
    [koos('vaten', 'vraag', [
      'Hoi Frans. Ik ben bij Henk langsgegaan, zoals jij zei. Ik heb hem gewoon gevraagd wat hij bij die sloot deed.',
      'Het zat heel anders dan ik dacht. Hij heeft die vaten er niet in gegooid. Hij was ze er juist uit aan het halen, elke avond eentje.'], [
      'Hoi Frans. Ik heb iets doms gedaan. Ik ben met mijn bord voor het hek van Henk gaan staan, en het halve dorp kwam kijken.',
      'Toen kwam Henk naar buiten, onder de modder. Hij had die vaten er niet in gegooid. Hij was ze er juist uit aan het halen, elke avond eentje.']),
      ['Frans', 'Dus Henk was de sloot aan het schoonmaken? Waarom heeft hij dat niet gezegd?'],
      'Dat vroeg ik ook. Hij zei dat het niemand iets aanging. Volgens mij vindt hij het gewoon eng als mensen merken dat hij aardig is.', k(
        ['Heb je sorry gezegd?', ['Ja, meteen. Ik had te snel mijn oordeel klaar, en dat verwijt ik andere mensen nou juist altijd.']],
        ['Dat is echt iets voor Henk', ['Ja, hè? Ik moest er ook om lachen. En daarna heb ik gezegd dat het me speet, want ik had het helemaal mis.']]),
      'Het laatste vat hebben we samen uit het water getrokken. Hij reed de trekker en ik stond in de sloot. Het was koud, maar eigenlijk ook best gezellig.', k(
        ['Van wie waren die vaten?', ['Er zat een sticker op van een bedrijf in de stad. Henk en ik hebben samen een brief geschreven. Zij moeten het opruimen betalen.'], { blij: 5, weet: 'Hij vertelde je dat Henk stiekem de sloot schoonmaakte.' }],
        ['Zijn jullie nu vrienden?', ['Dat zou Henk nooit toegeven. Maar hij heeft wel gevraagd of ik morgen kom helpen met de bieten.'], { blij: 5, weet: 'Hij vertelde je dat hij en Henk het nu goed kunnen vinden.' }]),
      'Vertel maar niet verder dat ik Henk aardig vind, hoor. Dat zou hij mij nooit vergeven.'],
    ['Frans, weet je nog dat ons huis verkocht wordt? Mijn ouders hebben gebeld. Ik kan bij hen in Nijmegen komen wonen, op de kamer boven de garage.', k(
      ['Wil je dat ook?', ['Nee, eigenlijk niet. Het is lief van ze, maar ik hoor hier. En er is nog iets met die garage, dat weet hier niemand.']],
      ['Een eigen garage?', ['Ja, een heel grote. En dat is iets wat hier niemand van mij weet.']]),
      'Mijn ouders hebben een autobedrijf. Ik ben opgegroeid tussen de auto\'s, en ik kan met mijn ogen dicht een uitlaat vervangen.',
      ['Frans', 'Jij? Maar jij demonstreert toch altijd voor de bus?'],
      'Precies! Daarom durf ik het niemand te vertellen. Ik ben bang dat ze me dan niet meer geloven als ik over het klimaat begin.', k(
        ['Juist wel, jij kent auto\'s', ['Zo had ik het nog niet bekeken. Ik weet inderdaad waar ik over praat. Misschien moet ik het gewoon maar vertellen.'], zet('auto', 'handig', { weet: 'Je weet van de garage van zijn ouders, en je vond het juist goed.' })],
        ['Ik vertel het niet verder', ['Dank je, dat vind ik echt fijn. Het lucht al op dat er nu één iemand is die het weet.'], zet('auto', 'geheim', { weet: 'Je bewaart zijn geheim over de garage.' })]),
      'Maar ik moet nog steeds een plek vinden, en ik heb niet veel tijd meer. Weet jij misschien iemand met ruimte over?', k(
        ['Kwame heeft een zolder', ['Boven de smederij? Daar heb ik nog niet aan gedacht! Dan kan ik hem ook helpen in de werkplaats, want lassen kan ik goed.'], zet('woon', 'smederij')],
        ['Henk heeft een leeg huisje', ['Op zijn erf, bedoel je? Een maand geleden had ik je uitgelachen. Maar sinds die vaten kan het best eens goed gaan. Ik ga het hem vragen.'], zet('woon', 'henk')]),
      'Wat goed dat ik het aan jou gevraagd heb. Ik ga er meteen achteraan.'],
    ['Frans! Ik kom je iets moois vertellen. Ik hoef niet weg uit Ezinge. Ik heb een plek gevonden!', k(
      ['Wat fijn! Waar?', [koos('woon', 'henk', ['Bij Henk op het erf, in het lege huisje. Dat was jouw idee! Hij zei eerst nee, maar een uur later stond hij met de sleutel voor mijn deur.'], ['Boven de smederij, bij Kwame. Dat was jouw idee! Hij vond het meteen goed, en hij had de trap al geschuurd voordat ik er was.'])]],
      ['Ik ben blij voor je', [koos('woon', 'henk', ['Dank je! Het is bij Henk op het erf, in het lege huisje. Dat was jouw idee, en hij gaf me een uur later al de sleutel.'], ['Dank je! Het is boven de smederij, bij Kwame. Dat was jouw idee, en hij vond het meteen goed.'])]]),
      koos('woon', 'henk', [
        'We hebben wel een afspraak gemaakt. Onder het eten praten we niet over politiek. Dat is best moeilijk, dus meestal hebben we het over bieten.'], [
        'Op zaterdag help ik hem in de werkplaats. Ik las en hij schuurt. Hij vindt dat ik te veel praat, maar hij zet wel altijd koffie voor twee.']),
      ['Frans', 'En je ouders, wat vonden die ervan?'],
      koos('auto', 'handig', ['Die zijn trots. Ik heb iedereen verteld van de garage, en niemand vond het raar. Ze vroegen alleen of ik ook even naar hun auto kon kijken.'], ['Ze vinden het jammer, maar ze begrijpen het. Mijn vader heeft me zijn oude gereedschap gestuurd. Alleen jij weet waarom ik daar zo blij mee ben.']),
      'Ik dacht altijd dat ik dit dorp moest helpen. Maar toen ik zelf hulp nodig had, stonden jullie allemaal klaar. Dat vergeet ik niet.', k(
        ['Daar is een dorp voor', ['Ja, dat is precies wat het is. Hier, ik heb een pan tomatensoep voor je gemaakt, om je te bedanken. Eet smakelijk!'], { geef: ['tomatensoep', 1], blij: 8, weet: 'Jij hielp mee zoeken naar een plek waar hij kon blijven.' }],
        ['Jij helpt ons ook altijd', ['Dat is lief gezegd. Hier, ik heb een pan tomatensoep voor je gemaakt, om je te bedanken. Eet smakelijk!'], { geef: ['tomatensoep', 1], blij: 8, weet: 'Jij hielp mee zoeken naar een plek waar hij kon blijven.' }])],
  ],
  // meneer Wong: wie neemt de zaak over, en gerecht nummer 57
  wong: [
    ['Je eten blijft wel even warm. Mag ik je iets vragen? Hoe oud schat jij de draak op mijn gevel?', k(
      ['Een jaar of veertig?', ['Goed zo. Ik ben ouder. Alleen hangt hij stil en ik ren.']],
      ['Hij ziet er jong uit', ['Dat komt door het lachen. Ik lach ook, maar mijn knieën doen niet meer mee.']]),
      'Vorige week liet ik een wok vallen. Hij was gewoon te zwaar. Mijn vrouw keek me aan. Veertig jaar getrouwd, dan hoef je daar geen ondertiteling bij.',
      ['Frans', 'Denkt u aan stoppen?'],
      'Ik denk aan niks anders. Maar wie kookt er dan? Mijn dochter werkt met computers. Zij kan een hele winkel op een telefoon zetten, maar ze bakt een ei met een wekker.', k(
        ['Heeft u het haar gevraagd?', ['Nee. Ik heb gezegd: "Jij wilt het zeker niet, hè?" En zij zei: "Nee, pap." Dat is niet hetzelfde als vragen, zie ik aan je gezicht.'], zet('dochter', 'vragen', { weet: 'Je zei dat hij het zijn dochter echt moest vragen.' })],
        ['Stop dan rustig aan', ['En dan? De hele dag naar Burgemeester kijken? Die zwemt in een halfuur alle nieuws af. Nee. Nog niet.'], zet('dochter', 'rust', { weet: 'Je vond dat hij het rustiger aan mocht doen.' })]),
      'Zo. Genoeg. Van praten over stoppen krijg ik altijd zin om te beginnen.'],
    ['Lees dit eens. Op internet. Mijn dochter liet het zien. "De Lachende Draak. Eén ster. De saus smaakt naar vroeger."', k(
      ['Dat is toch een compliment?', ['Dat zei mijn vrouw ook! Maar waarom dan één ster? Ik heb er de hele nacht over liggen roeren.']],
      ['Wat een zeurpiet', ['Hij heet "HB_1954". Hij schrijft ook: "Portie te groot. Moest alles opeten."']]),
      ['Frans', 'HB? Dat is Henk Boer! Die eet toch vaak bij u?'],
      'Elke vrijdag babi pangang, al dertig jaar. Hij komt altijd door de achterdeur, met zijn kraag omhoog. En nu geeft hij me één ster.', k(
        ['Henk snapt de sterren niet', ['Je bedoelt... hij dacht dat één de beste was? Net als op een podium? Frans! Hij heeft me goud gegeven!'], zet('ster', 'goud', { blij: 4, weet: 'Jij snapte als eerste waarom Henk maar één ster gaf.' })],
        ['Vraag het hem vrijdag', ['Dan geef ik hem alleen het deksel. En als hij schrikt, zeg ik: portie te groot. Moest alles opeten.'], zet('ster', 'deksel', { weet: 'Je zei dat hij het Henk gewoon moest vragen.' })]),
      'Mijn dochter wil dat ik iets terugschrijf. Ik heb een uur nagedacht. Er staat nu: "Dank u. Vroeger smaakt ook naar mijn saus."'],
    [koos('ster', 'deksel', ['Het klopte, van die ster. Henk dacht dat één de beste was. "Eerste plaats," zei hij. Hij werd zo rood als mijn gevel. En hij heeft wel gewoon alles opgegeten.'], ['Henk heeft het verbeterd. Er staan nu vijf sterren. En eronder: "Nog steeds te groot."']),
      'Weet je dat er het eerste jaar niemand kwam? Niemand, Frans. Ik stond elke avond met een schone schort voor een lege zaal.', k(
        ['Waarom niet?', ['Ze kenden het niet. Ze liepen wel langs. Dan keken ze naar binnen en dan zwaaide ik. En dan gingen ze harder lopen.']],
        ['Dat lijkt me vreselijk', ['Mijn vrouw dekte toch elke avond alle tafels. "Dan ziet het er bezet uit," zei ze.']]),
      ['Frans', 'En hoe is het toch goed gekomen?'],
      'Anita. Het was februari. Ze kwam binnen met sneeuw op haar muts en zei: "Ik neem alles met een even nummer." Alleen. Ze heeft tot half twaalf zitten eten.',
      'De volgende dag vertelde ze het bij de bakker. En die avond stond er een rij tot aan de kerk. Daarom is zij nummer 24. Mijn eerste gast, op de vierentwintigste.', k(
        ['Eén iemand is genoeg', ['Dat is zo. Eén iemand die binnenkomt. Ik let er altijd op, als er iemand nieuw in het dorp is. Daarom breng ik zelf de kaart.'], { blij: 4, weet: 'Hij vertelde je over zijn eerste, lege jaar.' }],
        ['Dat wist ik niet van Anita', ['Zij vertelt alles over iedereen, maar dit nooit. Dat zijn de mooiste mensen, Frans. Die hun goede daden vergeten.'], { blij: 4, weet: 'Hij vertelde je over zijn eerste, lege jaar.' }])],
    ['Ik heb lang over je nummer nagedacht. Jij wordt nummer 57, met pen! Alleen bestaat dat gerecht nog niet. En ik ken je nog niet goed genoeg.', k(
      ['Wat wilt u weten?', ['Alles wat er in een pan past. Eerste vraag.']],
      ['Moet er bier in?', ['Dat is precies de verkeerde vraag, dus we zijn goed op weg. Eerste echte vraag.']]),
      'Wat komt er uit je tuin, als basis?', k(
        ['Pompoen', ['Zacht vanbinnen en een harde schil. Dat had ik kunnen raden.'], zet('basis', 'pompoen')],
        ['Tomaten', ['Rood, een beetje scheef en altijd vrolijk. Ja. Dat ben jij.'], zet('basis', 'tomaat')],
        ['Een ei van Henny', ['Iets waar je elke ochtend voor moet bukken. Heel eervol. Voor Henny ook.'], zet('basis', 'ei')]),
      ['Frans', 'En de saus?'],
      'Daar gaat het om. De saus is hoe iemand is als er niemand kijkt.', k(
        ['Zoet, met een pepertje', ['Aardig, tot je doorslikt. Ha! Ik zie Sabina al knikken.'], zet('saus', 'zoet')],
        ['Rokerig, van het vuur', ['Iemand die lang buiten zit en dan zegt dat hij aan het werk was. Genoteerd.'], zet('saus', 'rook')],
        ['Wat er toevallig staat', ['Eerlijk antwoord! Dan wordt het elke dag anders. Mijn dochter wordt gek. Prachtig.'], zet('saus', 'toeval')]),
      'Mijn dochter gaat het opschrijven. Ze staat er tegenwoordig vaak bij, in de keuken. "Voor de app," zegt ze. Maar ik zag haar roeren, Frans.'],
    ['Vandaag krijg je er iets bij, Frans. Op de kaart staat het onderaan, met een sterretje. Nummer 57. "De Frans".',
      (m) => `${{ pompoen: 'Pompoen uit de wok', tomaat: 'Tomaten uit de wok', ei: 'Een zachtgebakken ei op rijst' }[(m.keus || {}).basis] || 'Groente uit de wok'}, met een saus die ${{ zoet: 'eerst zoet is en je daarna wakker maakt', rook: 'naar een avond bij het vuur smaakt', toeval: 'elke dag anders is, want niemand schrijft het op' }[(m.keus || {}).saus] || 'naar buiten smaakt'}.`,
      ['Frans', 'Ik weet niet wat ik moet zeggen. Heeft u dat gemaakt?'],
      'Nee. Dat is het nou juist. Mijn dochter. Helemaal zelf. Ik mocht er niet bij, ik moest in de zaal gaan zitten. In mijn eigen restaurant!', k(
        ['En, hoe smaakte het?', ['Ik nam een hap. Zij keek. Mijn vrouw keek. Burgemeester keek. En ik zei: "Er moet nog zout bij." Toen begon ze te huilen, want dat zeg ik alleen tegen echte koks.']],
        ['Neemt ze de zaak over?', [koos('dochter', 'vragen', ['Ik heb het gevraagd. Echt gevraagd, zoals jij zei. Ze zei: "Pap, ik wachtte al vijf jaar op die vraag."'], ['Ze vroeg het zelf! "Pap, mag ik het overnemen? Dan mag jij blijven roeren." Ik deed alsof ik erover na moest denken. Vier tellen.'])]]),
      'Ik ga maandag en dinsdag vrij nemen. Mijn vrouw heeft gevraagd wat we dan gaan doen. Ik zei: uit eten.', k(
        ['Gefeliciteerd, meneer Wong', ['Dank je, nummer 57. En die draak? Nu weet ik weer waarom hij lacht. Hij wist het al die tijd.'], { geef: ['nasi', 1], blij: 10, weet: 'Nummer 57 op de kaart heet "De Frans".' }],
        ['Ik ben een gerecht geworden', ['Een heel goede ook. Manny heeft hem al acht keer besteld. Hij zei: "Doe mij nog een Frans, man."'], { geef: ['nasi', 1], blij: 10, weet: 'Nummer 57 op de kaart heet "De Frans".' }])],
  ],
  // Anita weet wie de perenboom heeft geplant
  anita: [
    ['Ik moest vanochtend weer aan die perenboom van jou denken. Weet jij wie die geplant heeft, lieverd?', k(
      ['Geen idee. Wie?', ['Mevrouw Dijkema. Die woonde hier, lang voor jou. Haar zoon Wim ging naar Canada, en op de dag dat hij vertrok zette ze die boom in de grond.']],
      ['De vorige bewoner?', ['Nee, die kon nog geen plastic plant in leven houden. Zeg ik iets geks? Het was mevrouw Dijkema, van veel langer geleden. Voor haar zoon Wim, toen hij naar Canada ging.']]),
      ['Frans', 'En is Wim ooit teruggekomen?'],
      'Ze zei altijd: "Als er peren aan komen, is hij terug." Elke herfst maakte ze jam. En elke herfst stond er een bord te veel op tafel.',
      'Ik ruimde bij haar op toen ze er niet meer was. Er lag een brief. Dicht. Met een postzegel erop. Nooit verstuurd. Hij ligt al veertig jaar in mijn la.', k(
        ['Maak hem open', ['Dat durf ik niet, lieverd. En dat zeg ik niet vaak, dat weet je. Ik maak zelfs de post van Henk open.'], zet('brief', 'open')],
        ['Stuur hem alsnog op', ['Na veertig jaar? Maar... er staat een adres op. O, Frans. Zou dat kunnen? Ik ga er een nieuwe postzegel op plakken.'], zet('brief', 'stuur', { weet: 'Je zei dat ze de oude brief alsnog moest versturen.' })])],
    [koos('brief', 'open', ['Ik heb hem niet opengemaakt. Ik hield hem boven de fluitketel, en toen schaamde ik me. Dus ik heb hem gewoon verstuurd. Met een briefje van mezelf erbij.'], ['Ik heb hem verstuurd! Met drie postzegels. Voor de zekerheid heb ik er een paar sokken bij gedaan.']),
      'En er is antwoord, Frans! Van een kleindochter. Lily. Opa Wim leeft nog! Hij is eenennegentig. Hij woont in een huis met uitzicht op een meer.',
      ['Frans', 'Echt waar? En de brief van zijn moeder?'],
      'Die heeft ze voorgelezen. Er stond bijna niks in. "Wim, de boom doet het goed. Kleed je warm aan." Hij heeft er een hele middag mee op schoot gezeten.', k(
        ['Zijn moeder dacht aan hem', ['Elke dag. Daarom brei ik ook, lieverd. Je kunt niet altijd zeggen dat je van iemand houdt. Maar warme voeten begrijpt iedereen.']],
        ['Ik moet even slikken', ['Kom hier, jongen. Zo. Snuit maar in mijn mouw. Die moest toch in de was.']]),
      'Lily vraagt of de boom er nog staat. Wat zullen we sturen?', k(
        ['Een foto, met ons erbij', ['Allemaal onder de boom! Ik ga iedereen halen. Henk ook. Die hoeft niet te lachen, dat snappen ze daar wel.'], zet('wim', 'foto', { weet: 'Jullie stuurden een foto van de perenboom naar Canada.' })],
        ['Een pot perenjam', ['Naar het recept van zijn moeder! Dat ken ik nog uit mijn hoofd. Vier ons suiker en niet kijken als het spettert.'], zet('wim', 'jam', { weet: 'Jullie stuurden een pot perenjam naar Canada.' })])],
    ['Ga even zitten, lieverd. Er is een filmpje gekomen uit Canada. Van Lily. Ik heb het al negentien keer gezien.',
      koos('wim', 'jam', ['Je ziet een oude man met een boterham. Hij neemt een hap van de jam. Dan legt hij hem neer. En dan zegt hij, in het Gronings: "Mam."'], ['Je ziet een oude man met onze foto. Hij legt zijn vinger op de boom. En dan zegt hij, in het Gronings: "Kijk eens hoe groot."']),
      ['Frans', 'Anita, je huilt.'],
      'Welnee. Dat zijn de uien. Ik heb geen uien bij me, maar toch.', k(
        ['Kom, een stukje lopen', ['Geef me maar een arm. Even naar de boom. Ze had gelijk, hè? "Als er peren aan komen, is hij terug." Een beetje toch.']],
        ['Zij zou zo blij zijn', ['Ze kijkt mee, dat weet ik zeker. En ze vindt vast dat jij te dun gekleed bent.']]),
      'Lily komt van de zomer kijken. Ze neemt een steentje mee uit zijn tuin, voor onder de boom. Ik heb al sokken voor haar af.', k(
        ['Ze is hier welkom', ['Dat heb ik al geschreven. Ik schreef: kom maar achterom. Hier, perentaart. Van jouw peren. En eet hem niet staand boven het aanrecht op, ik zie het toch.'], { geef: ['perentaart', 1], blij: 8, weet: 'Door jullie weet Wim in Canada dat de boom er nog staat.' }])],
  ],
  // Manny hoort zichzelf op de radio
  manny: [
    ['Frans, man. Er is iets heel geks. Ik was op de radio. Terwijl ik op de bank lag.', k(
      ['Hoe bedoel je?', ['Er kwam een liedje. En ik dacht: die drummer is lui. Maar wel lekker lui. En toen dacht ik: dat ben ik.']],
      ['Had je iets gerookt?', ['Ja. Maar het was al voor het eten. Het kwam echt uit de radio, man. En niet uit de broodrooster, zoals die ene keer.']]),
      ['Frans', 'Dus dat was jouw oude band? En hoe heten jullie?'],
      'Dat zei die meneer dus. En toen ging de magnetron. Ping. Weg naam.', k(
        ['We bellen de radio', ['Bellen... Oké. Maar dan moet jij praten. Als ik bel, vragen ze altijd of ik er nog ben.'], zet('radio', 'bel', { weet: 'Je belde voor hem met de radio.' })],
        ['Zing het eens voor', ['Boem, tss, boem boem, tss. Dat is het liedje. Ja, de rest was van de anderen. Dat weet ik niet, ik zat altijd achteraan.'], zet('radio', 'zing', { weet: 'Je zocht samen met hem naar zijn oude liedje.' })]),
      'Ik was even weer drieëntwintig, man. Mijn rug ook. Tot ik opstond.'],
    [koos('radio', 'bel', ['Die radiomevrouw heeft teruggebeld. We heetten De Lange Pauze. Dat past wel, hè? Ik heb elf jaar pauze.'], ['Anita herkende het! Boem, tss, boem boem. "Dat is De Lange Pauze," zei ze. "Daar heb ik mijn keuken nog op geverfd." Zo heetten we, man.']),
      'En nu komt het. Ze zoeken me al elf jaar. Ze zijn na dat optreden gewoon blijven wachten bij de bus. Tot de volgende ochtend.',
      ['Frans', 'O, Manny. Ze dachten dat je weg wilde.'],
      'Ik stapte gewoon in de verkeerde. En toen was het hier zo stil. Ik dacht: ik bel ze morgen. En toen was het elf jaar morgen.', k(
        ['Bel ze nu, ik blijf erbij', ['Oké. Tuut. Tuut. "Hé, Ronnie. Met Manny." ... Hij zegt niks, man. O. Hij huilt. Hij zegt: "Je hebt mijn jas nog aan."'], zet('band', 'nu', { blij: 4, weet: 'Je bleef naast hem staan toen hij zijn oude band belde.' })],
        ['Schrijf ze een kaartje', ['Een kaartje. Dat is rustig. Dan kan ik schrijven: "Sorry, verkeerde bus." Dat zegt eigenlijk alles, toch?'], zet('band', 'kaart', { weet: 'Je hielp hem om zijn oude band te schrijven.' })])],
    ['Ze zijn geweest, man. Ronnie en die andere. Hij heet ook Ronnie. Ze willen weer gaan spelen. Een heel jaar rondreizen. Met mij erbij.', k(
      ['Dat is toch je droom?', ['Dat dacht ik ook. Maar toen ik ze zag, dacht ik vooral: wat hebben jullie een haast.']],
      ['Ga je ons verlaten?', ['Even serieus, Frans. Ik ben één keer in mijn leven op de goede plek uitgestapt. En dat was per ongeluk.']]),
      ['Frans', 'Dus wat heb je gezegd?'],
      'Ik zei: komen jullie maar hier. Er is een studio in een schuur. Er is een bank. Er zijn loempia\'s. Toen keken ze om zich heen. En toen gingen ze zitten.',
      'Ze zijn drie dagen gebleven. We hebben één liedje gemaakt. Het duurt twintig minuten en er gebeurt bijna niks. Het is het beste wat we ooit gemaakt hebben.', k(
        ['Hoe heet het?', ['"Verkeerde bus". Jij staat op de hoes, man. Nou ja, je tuin. En je linkervoet.'], { blij: 8, weet: 'Hij koos voor Ezinge. Jouw voet staat op zijn plaat.' }],
        ['Ik ben blij dat je blijft', ['Ik ook, man. Ik ging toch nooit weg. Daar moet je voor opstaan. Hier, voor jou. Mijn eerste royalty\'s. Ik weet niet wat dat is, maar er zat geld in.'], { munt: 30, blij: 8, weet: 'Hij koos voor Ezinge. En jij was daar blij om.' }])],
  ],
  // Sem: de hut en de grote school
  sem: [
    ['Kun jij een geheim bewaren? Een echte? Niet zoals grote mensen, die het dan alleen aan één iemand vertellen.', k(
      ['Op mijn erewoord', ['Oké. Samir en ik bouwen een hut. In de bosjes achter de dijk. Er zit al een dak op! Nou ja, een deur. Maar die ligt.']],
      ['Is het gevaarlijk?', ['Nee joh. Een beetje. Het is een hut! Achter de dijk. We hebben al een dak, van een oude deur.']]),
      ['Frans', 'Een hut! Wat hebben jullie nog nodig?'],
      'Dat is het dus. Hij waait steeds om. En Samir zegt dat een hut pas echt is als er iets te eten is.', k(
        ['Bind de balken kruislings', ['Als een X? Ooo. Slim! Heb jij vroeger ook een hut gehad?'], zet('hut', 'stevig', { weet: 'Je weet waar de geheime hut is. En je houdt je mond.' })],
        ['Neem een koektrommel', ['Ja! En dan verstoppen we hem, en dan vindt iemand hem over honderd jaar. Maar dan zonder koekjes, want die zijn van ons.'], zet('hut', 'koek', { weet: 'Je weet waar de geheime hut is. En je houdt je mond.' })]),
      'Je mag een keer komen kijken. Maar je moet wel het wachtwoord weten. Het is "wachtwoord". Dat raadt niemand.'],
    [koos('hut', 'stevig', ['Hij staat nog! Met die X\'en! Het heeft gestormd en hij bleef gewoon staan. Samir ging er bovenop zitten, en toen niet meer.'], ['We hebben een trommel. Er zaten zes koekjes in. Nu nul. Het was een lange vergadering.']),
      'Mag ik iets stoms vragen? Na de zomer moet ik naar de grote school. In de stad. Met de bus. Er zitten daar negenhonderd kinderen.', k(
        ['Vind je dat spannend?', ['Nee! Een beetje. Ik droomde dat ik mijn lokaal niet kon vinden, en toen was ik opeens zestig en ik liep daar nog.']],
        ['Dat is geen stomme vraag', ['Oké. Want Samir gaat naar een andere school. En dan ken ik niemand. Helemaal niemand.']]),
      ['Frans', 'Toen ik hier kwam wonen, kende ik ook helemaal niemand.'],
      'Echt? Maar jij bent groot. Wat deed je dan?', k(
        ['Gewoon hallo zeggen', ['Gewoon hallo... En dan zeggen ze iets terug? Ja, dat doet iedereen hier. Misschien werkt het in de stad ook.'], zet('school', 'hallo', { weet: 'Je vertelde dat jij het ook spannend vond, alleen op een nieuwe plek.' })],
        ['Ik ging met de kippen praten', ['Ha! Daar hebben ze vast geen kippen. Maar ik snap het wel. Eerst oefenen met iemand die niet teruglacht.'], zet('school', 'kip', { weet: 'Je zei dat hij eerst mocht oefenen op de kippen.' })])],
    ['Frans! Ik ben geweest! Op de kijkdag van de grote school! Ik was wel twee keer verdwaald, maar de tweede keer expres.',
      koos('school', 'kip', ['Ik heb eerst geoefend, op Henny. "Hoi, ik ben Sem." Ze pikte in mijn veter. Dus daarna viel het heel erg mee.'], ['Ik zei gewoon hallo, zoals jij zei. Tegen een jongen met een beugel. En hij zei: "Hallo, waar is de wc?" Dat wist ik ook niet, dus toen gingen we samen zoeken.']),
      ['Frans', 'Dus je hebt al een vriend!'],
      'Hij heet Daan. Hij woont op een flat en hij heeft nog nooit een hut gezien. Nooit! Dat is toch zielig?', k(
        ['Neem hem mee hierheen', ['Dat heb ik al gevraagd! Hij mag zaterdag. Samir vindt het ook goed, als hij het wachtwoord raadt. Ik heb het al verteld. Maar hij moet wel doen alsof hij nadenkt.']],
        ['Ik woonde ook op een flat', ['Dat weet ik! Daarom kan het nog goed met hem komen. Zei ik tegen hem. "Frans had ook geen tuin, en kijk nu."']]),
      'Hier, voor jou. Een sleutel. Hij past nergens op, want de hut heeft geen deur. Maar je hoort erbij. Dat betekent hij.', k(
        ['Die bewaar ik altijd', ['Oké, doei! O ja. Henk weet het nu ook, van de hut. Hij riep dat het zijn hout was. En toen bracht hij nog meer hout. Grote mensen zijn raar.'], { hout: 3, blij: 8, weet: 'Je hebt de sleutel van de hut. Hij past nergens op.' }])],
  ],
  // Patricia wil weer dansles geven
  patricia: [
    ['Weet je wat ik mis, Frans? Voeten. Twintig paar voeten op een houten vloer, die allemaal tegelijk de verkeerde kant op gaan.', k(
      ['Van je dansschool?', ['In Zandvoort. Elke avond vol. Ik telde tot vier en dan deed iedereen wat ik zei. Dat is me thuis nog nooit gelukt.']],
      ['Heb je het koud?', ['Aan mijn voeten nooit, buurman. Nee, ik bedoel mijn dansschool. In Zandvoort. Ik was goed, weet je dat? Echt goed.']]),
      ['Frans', 'Waarom ben je gestopt?'],
      'Mijn man wilde rust. En ik dacht: rust is ook een soort dans. Dat is niet zo. Rust is gewoon zitten.', k(
        ['Begin hier een dansschool', ['Hier? In Ezinge? Met Henk op de eerste rij, in zijn klompen? Frans, je maakt me aan het lachen. Zo heb ik in geen jaren gelachen.'], zet('dans', 'school', { weet: 'Je zei dat ze weer dansles moest gaan geven.' })],
        ['Dans dan met je man', ['Die staat alleen op als de vis gaar is. Al... hij kon het vroeger wel. Daar viel ik op, weet je. Op zijn walsje.'], zet('dans', 'man', { weet: 'Je zei dat ze eens met haar man moest dansen.' })]),
      'Kijk mij nou. Kom ik hier om jou zenuwachtig te maken, en dan sta ik een beetje eerlijk te zijn. Niet doorvertellen, hoor. Ik heb een naam.'],
    [koos('dans', 'man', ['Ik heb de discobal aangezet en hem gevraagd. Hij zei: "Ik heb last van mijn knie, Pat." Goed. Dan maar zonder hem. Ik ga lesgeven, Frans.'], ['Je hebt iets losgemaakt, buurman. Er hangt een briefje bij de bakker. "Dansles voor beginners. Donderdag. Schoenen verplicht, de rest in overleg."']),
      'Mijn eerste les was gisteren. Weet je wie er kwamen? Joost, die na tien minuten staand in slaap viel. Manny, die dacht dat het de bushalte was. En Dommelstra.', k(
        ['Kan Dommelstra dansen?', ['Hij doet één pas per kwartier. Maar wat voor een! Ik heb hem de langzame wals gegeven. De héél langzame.']],
        ['En de vrouwen?', ['Anita. Die danste ze er allemaal uit. Ze heeft er twee mannen mee gevangen, zei ze. Ik geloof het meteen.']]),
      ['Frans', 'En hoe was het voor jou?'],
      'Ik heb geteld tot vier. En iedereen ging de verkeerde kant op. Ik moest even naar de gang, Frans. Er zat iets in mijn mascara.', k(
        ['Volgende week kom ik ook', ['Op de eerste rij, waar ik je kan zien. En doe iets aan wat soepel zit. Dat is nu eens gewoon een tip.'], { blij: 4, weet: 'Je beloofde om naar haar dansles te komen.' }],
        ['Je bent een echte juf', ['Zeg dat nog eens. Zonder te knipogen. Dank je, Frans. Dat vind ik nou veel leuker dan die knipoog.'], { blij: 4, weet: 'Je zei dat ze een echte dansjuf is.' }])],
    ['Je raadt nooit wie er gisteren op dansles kwam. Hij stond achteraan. In zijn trouwschoenen.', k(
      ['Henk?', ['Nee, gekkie. Henk stond buiten, in de heg. Die doet nu mee vanaf de stoep. Nee. Mijn man.']],
      ['Toch niet je man?', ['Mijn man! Hij had zich ingeschreven. Onder een andere naam. "J. Janssen." Alsof ik zijn achterhoofd niet ken.']]),
      ['Frans', 'En zijn knie dan?'],
      'Dat vroeg ik ook. Hij zei: "Daar heb ik al negen jaar mee geoefend om hem niet te gebruiken." En toen deed hij dat walsje. Precies zoals toen.', k(
        ['Wat mooi, Patricia', ['Ja. Ik ben vergeten te tellen. De hele klas stond stil. Dat was maar goed ook, want die stonden al op elkaars tenen.']],
        ['Dan hou je op met mij plagen?', ['Met plagen? Frans! Een vrouw moet ook haar conditie bijhouden. Maar ik zal minder vaak bellen. Misschien. Op oneven dagen.']]),
      'Hij heeft gisteren zelfs dat plankje opgehangen. Na drie jaar. Het hangt scheef en ik blijf er maar naar kijken.', k(
        ['Ik ben blij voor je', ['Weet ik, schat. Jij bent een van de weinigen die eerst luistert en dan pas naar beneden kijkt. Hier, van het lesgeld. Omdat jij het zei.'], { munt: 30, blij: 6, weet: 'Door jou geeft ze weer dansles, en haar man danst mee.' }])],
  ],
  // bakker Joost: een kapotte oven en een nieuw brood
  joost: [
    ['Frans. Knijp me eens. Is het nou middag of heb ik vandaag nog niet geslapen? Mijn oven is stuk.', k(
      ['Het is middag, Joost', ['Dank je. Dan heb ik dus al twaalf uur een kapotte oven. Vannacht om vier uur. Pof. Een wolkje, en toen niks meer.']],
      ['En het brood dan?', ['Ik heb honderdtwaalf broden bij meneer Wong gebakken. In zijn wok. Ze zijn rond. En een beetje knapperig.']]),
      'Die oven is van mijn opa. Hij kwam uit Bedum, op een paardenwagen. Ze zeggen dat een nieuwe goedkoper is dan repareren.',
      ['Frans', 'Maar dat wil je niet.'],
      'Er staat een deukje in de deur, op kniehoogte. Dat ben ik. Ik was drie. Zo\'n deukje zit er in een nieuwe niet bij.', k(
        ['Laat Kwame ernaar kijken', ['Die van de toren? Die ook klokken maakt? Als hij een kerk rechtop krijgt, dan lukt een oven misschien ook. Ik ga nu. Welke kant is het op?'], zet('oven', 'kwame', { weet: 'Je stuurde hem naar Kwame met zijn kapotte oven.' })],
        ['Neem een nieuwe, met deuk', ['Zelf een deuk maken... Dat is het treurigste en het liefste idee van de dag. Ik slaap er een nachtje over. Dat is bij mij een uur of vier.'], zet('oven', 'nieuw', { weet: 'Je zei dat hij in een nieuwe oven zelf een deuk kon maken.' })])],
    [koos('oven', 'kwame', ['Hij doet het weer! Kwame lag er drie uur in. Met zijn jas aan. "Alleen een draadje," zei hij. Het was een zwaluwnest, een draadje en een schoentje. Mijn schoentje.'], ['Ik heb een nieuwe besteld. Maar toen kwam Kwame langs, en die schroefde de oude deur op de nieuwe oven. Mét het deukje. Ik heb hem een jaar lang gratis brood beloofd.']),
      'Dus nu wil ik iets vieren. Een nieuw brood, het Ezinger. Er is een wedstrijd in Winsum, en Bedum doet ook mee. Mijn neef.', k(
        ['Dan moet je winnen', ['Mijn neef wint al zes jaar. Met gewoon wit. Er zit niks in, alleen lucht en praatjes.']],
        ['Wat komt erin?', ['Dat is het. Ik weet het niet. Ik ben te moe om iets te proeven, alles smaakt naar maandag.']]),
      ['Frans', 'Er moet iets van hier in. Iets uit de grond.'],
      'Zeg jij het maar. Jij hebt een tuin en je bent wakker.', k(
        ['Pompoen en honing', ['Oranje brood! Dat zie je ook in het donker. Dat is voor mij heel praktisch.'], zet('brood', 'pompoen', { weet: 'Jij bedacht zijn pompoenbrood.' })],
        ['Peren en noten', ['Van die boom daar? Dan heet het "Achterom". Omdat iedereen hier zo binnenkomt.'], zet('brood', 'peer', { weet: 'Jij bedacht zijn perenbrood.' })],
        ['Ui en oude kaas', ['Daar komt Henk op af. En dan ruikt de hele straat dat hij geweest is.'], zet('brood', 'ui', { weet: 'Jij bedacht zijn uienbrood.' })])],
    ['Ik heb het tegen iedereen al gezegd, maar ik weet niet meer tegen wie. Dus ik zeg het gewoon nog een keer. De wedstrijd!',
      (m) => `Er zat een jury van drie. De eerste nam een hap van ${{ pompoen: 'jouw pompoenbrood', peer: 'jouw perenbrood', ui: 'jouw uienbrood' }[(m.keus || {}).brood] || 'het Ezinger'} en zei niks. De tweede ook niet. En de derde vroeg of hij de rest mee naar huis mocht nemen.`,
      ['Frans', 'En je neef uit Bedum?'],
      'Tweede! Hij kwam me feliciteren en vroeg wat het geheim was. Ik zei: "Je moet bij iemand achterom lopen."', k(
        ['Je hebt gewonnen!', ['Eerste prijs! Er was een beker, maar die heb ik in de bus laten liggen. Manny drinkt er nu thee uit.']],
        ['En, heb je gevierd?', ['Ik ben op het podium in slaap gevallen. Ze dachten dat ik ontroerd was. Dat was ik ook.']]),
      'Ik heb iemand aangenomen, voor de nachten. De moeder van Samir. Ze is om drie uur wakkerder dan ik om twaalf uur. Frans, ik heb vannacht zes uur geslapen! Ik heb gedroomd! Van kleuren!', k(
        ['Je ziet er goed uit', ['Dank je. Ik zie jou nu ook voor het eerst scherp. Je hebt een baard! Hier, een deel van het prijzengeld. Het was ook jouw brood.'], { munt: 40, blij: 8, weet: 'Hij won de eerste prijs met jouw brood.' }])],
  ],
  // juf Marloes: het project over vroeger
  marloes: [
    ['Frans, ik heb een probleem en jij hebt een tuin. Mijn klas moet een project doen over vroeger. En ze vinden vroeger saai.', k(
      ['Vroeger wás ook saai', ['Precies wat Sem zei. Hij vroeg of er toen al wifi was. Ik zei nee. Toen vroeg hij hoe ze dan wisten dat het vroeger was.']],
      ['Hoe kan ik helpen?', ['Met modder. Jouw tuin ligt op de wierde. Onder je bonen zit vijfentwintighonderd jaar aan mensen.']]),
      ['Frans', 'Onder mijn bonen? Echt?'],
      'Scherven, botjes, misschien een kam. Mensen gooiden toen alles in de tuin. Dat doen jullie hier nog steeds, zie ik.', k(
        ['Laat ze maar graven', ['Meen je dat? Elf kinderen met schepjes? Je bent moediger dan je eruitziet. Ik zeg dat ze van de wortels af moeten blijven.'], zet('project', 'graven', { weet: 'Haar klas mocht bij jou in de tuin naar scherven zoeken.' })],
        ['Laat Henk vertellen', ['Henk? Voor de klas? Over vroeger? Frans, dat is óf een ramp óf geniaal. Ik zet een glas water klaar en een brandblusser.'], zet('project', 'henk', { weet: 'Jij bedacht dat Henk in de klas moest vertellen.' })])],
    [koos('project', 'henk', [
      'Henk is geweest. Hij kwam binnen en zei: "Vroeger was alles beter." Toen stak Samir zijn vinger op en vroeg: "Ook de tandarts?"',
      'Het was even stil. En toen heeft hij een uur verteld. Over ijs op de sloten, en over zijn opa die nooit iets zei. Je hoorde een speld vallen. Dat was die van Sem.'], [
      'Ze hebben gegraven! Drie scherven, een roestige sleutel en een plastic dinosaurus. Over die laatste hebben we heel lang gediscussieerd.',
      'En toen stond Henk opeens aan de rand van de kuil. Hij wilde gaan mopperen. Maar hij zag een scherf en zei: "Dat is van een melkkan. Zo een had mijn oma." En toen vertelde hij een uur.']),
      ['Frans', 'Henk, voor een groep kinderen?'],
      'Hij kwam de dag erna weer, "omdat hij iets vergeten was te zeggen". Hij heeft nu een eigen stoeltje. Het is te laag, maar hij wil geen ander.', k(
        ['Hij is eenzaam, denk ik', ['Dat denk ik ook. De kinderen niet. Die denken dat hij gewoon bij de school hoort, net als de kapstok.'], { blij: 3 }],
        ['Pas op voor zijn folders', ['Hij had er een meegenomen. De kinderen hebben er vliegtuigjes van gevouwen. Hij heeft gewonnen, met een van zichzelf.'], { blij: 3 }]),
      'We gaan er een toneelstuk van maken, over het dorp. We zoeken nog een boom. En een schaap. Wat wil jij zijn?', k(
        ['De boom', ['Mooi. Je hebt geen tekst. Je moet alleen heel lang stilstaan en doen alsof je ergens over nadenkt. Dat kun je al.'], zet('rol', 'boom')],
        ['Het schaap', ['Dan moet je op het juiste moment "bè" zeggen. Dommelstra wilde die rol ook, maar hij miste steeds zijn beurt.'], zet('rol', 'schaap')])],
    ['Frans! Het toneelstuk! De zaal zat vol. Er stonden zelfs mensen in de gang. En jij was echt een heel goede…',
      koos('rol', 'schaap', ['...schaap! Die "bè" in de stilte! Anita lag dubbel. En er liep een echt schaap mee naar huis.'], ['...boom! Er is een kind in je geklommen en je bleef gewoon staan. Er kwam zelfs een applausje, speciaal voor de boom.']),
      ['Frans', 'Ik was zenuwachtiger dan de kinderen. Hoe vond jij het?'],
      'Bij het einde zeiden ze allemaal één zin. "Mijn familie kwam met de boot." "Mijn familie kwam met het vliegtuig." En Sem zei: "Mijn familie was er al, maar we schoven een stukje op."', k(
        ['Heb jij dat geschreven?', ['Nee! Dat was van de kinderen zelf. Ik zat achter het gordijn en ik kon mijn eigen briefjes niet meer lezen.']],
        ['En wat deed Henk?', ['Henk stond op. Ik hield mijn hart vast. En toen riep hij: "Mijn familie kwam op de fiets!" De zaal ging los, Frans. De pastoor floot op zijn vingers.']]),
      'Ik dacht weleens: wat doe ik hier, met een klas van niks in een dorp van niks. Dat denk ik niet meer.', k(
        ['Je doet hier heel veel', ['Dank je. Hier, van de klas. Een tekening van jou. En dertig munten van de limonade. Je mag kiezen waar je hem ophangt, zolang het op ooghoogte is.'], { munt: 30, blij: 8, weet: 'Je speelde mee in het toneelstuk van de school.' }])],
  ],
};

// de overgangen in een gesprek: [van achterom lopen naar waar hij echt voor kwam, vóór de keuzes aan het eind, na een vraag]
export const BRUG = {
  henk: ['Maar goed, daar kom ik niet voor.', 'Zo, dat was het. Of wou jij nog wat weten?', 'Had je nog meer vragen?'],
  kwame: ['Maar ik kwam eigenlijk ergens anders voor.', 'Zo, nu heb ik wel genoeg over mezelf gepraat. Wilde jij nog iets weten?', 'Is er nog iets wat je wilt weten?'],
  politicus: [null, 'Ik heb nog een paar minuten voordat ik verder moet. Wilde jij nog iets weten?', 'Wilde je nog iets weten?'],
  pastoor: ['Maar ik kwam eigenlijk ergens anders voor, mijn zoon.', 'Zo, nu ben jij aan de beurt. Kan ik nog iets voor je doen?', 'Kan ik verder nog iets voor je doen?'],
  activist: ['Maar ik kwam eigenlijk ergens anders voor.', 'Zo, dat wilde ik even kwijt. Wilde jij nog iets weten?', 'Wilde je verder nog iets weten?'],
  wong: ['Maar nu ik hier toch sta...', 'Zo, nu heb ik lang genoeg gepraat. Wilde jij nog iets weten, of wil je nu je eten?', 'Wilde je nog iets weten, of wil je nu je eten?'],
  anita: ['Maar daar kwam ik niet voor, lieverd.', 'Zo, nu heb ik weer genoeg gekletst. Wilde jij nog iets weten, lieverd?', 'Wilde je nog iets weten, lieverd?'],
  manny: ['O ja, ik wilde je nog iets vertellen, man.', 'Dat was het wel zo\'n beetje, man. Wilde jij nog iets weten?', 'Wilde je nog iets weten, man?'],
  sem: ['Maar ik kwam eigenlijk om iets te vertellen!', 'Zo, nu mag jij. Wil je nog iets weten?', 'Wil je nog iets weten?'],
  patricia: ['Maar ik kwam eigenlijk ergens anders voor, buurman.', 'Zo, nu weet je weer genoeg over mij. Of wilde je nog iets weten, buurman?', 'Wilde je nog iets weten, buurman?'],
  joost: ['Maar ik wilde je eigenlijk iets vertellen, nu ik nog wakker ben.', 'Ik kan nog heel even wakker blijven. Wilde jij nog iets weten?', 'Wilde je nog iets weten?'],
  marloes: ['Maar ik kwam eigenlijk ergens anders voor.', 'Zo, dat was mijn verhaal. Zijn er nog vragen?', 'Zijn er nog meer vragen?'],
};

// ---------- vragen van Frans; elke vraag kan één keer ----------
export const VRAGEN = {
  kwame: [
    ['Ben je nooit bang, zo hoog?', ['Elke ochtend, de eerste drie treden. Daarna is het alleen nog maar uitzicht. Wie nooit bang is, laat dingen vallen.', ['Frans', 'Ik word al duizelig van een keukentrap.'], 'Kom een keer mee. Ik hou je vast, de pastoor houdt mij vast, en Anita kijkt of we allemaal een sjaal om hebben.']],
    ['Mis je Accra?', ['Ik mis de geluiden. Daar is altijd iemand aan het zingen, verkopen of ruziemaken. Hier hoorde ik de eerste nacht alleen mijn eigen oren.', ['Frans', 'En nu?'], 'Nu hoor ik Henk mopperen, Manny drummen en jouw kippen vergaderen. Het begint ergens op te lijken.']],
    ['Heb je familie hier?', ['Mijn zus woont in Utrecht. Ze heeft drie dochters die me "oom Lijm" noemen. Ik maak namelijk alles wat ze stukmaken.', 'Ze komen binnenkort logeren. Ik heb de smederij al kinderveilig gemaakt. Nu kan ik er zelf bijna niet meer in.']],
    ['Wat is het mooiste wat je maakte?', ['Een wiegje. Uit een kerkbank van driehonderd jaar oud. Voor mijn jongste nichtje. Er sliep dus eerst drie eeuwen lang iemand op, en nu pas ligt er iemand goed.']],
    ['Wat vind je echt van Henk?', ['Eerlijk? Hij is de enige hier die nooit doet alsof. Hij is gewoon elke dag openlijk vervelend.', ['Frans', 'Dat klinkt bijna als een compliment.'], 'Als ik een dag niet kom, staat hij op de dijk te kijken waar ik blijf. Dat doet hij dan zogenaamd voor de schapen.']],
  ],
  henk: [
    ['Hoe heet je kat eigenlijk?', ['Die heeft geen naam. Het is een kat. Als hij binnen moet komen, roep ik: "Prinses."', ['Frans', 'Dus hij heet Prinses.'], 'Dat zeg ik niet! En het is een kater. Daar praten we thuis niet over.']],
    ['Wat zing je op de trekker?', ['Ik zing niet. Dat is de motor. Die zingt toevallig ABBA.', ['Frans', 'De motor zong gisteren "Dancing Queen".'], 'Het is een Zweedse motor.']],
    ['Heb je weleens iemand gemist?', ['Wat is dat nou weer voor een vraag? Nee. Ja. Mijn hond, Bello. Die luisterde tenminste.', 'Hij is zestien geworden. Hij mocht op de trekker, vooraan. En nou ophouden, ik moet nog zaaien.']],
    ['Hoe ziet jouw dag eruit?', ['Vijf uur op, koeien, koffie, mopperen, koffie, land, mopperen, soep. En dan een ommetje om te kijken of iedereen zich gedraagt.', ['Frans', 'En, gedraagt iedereen zich?'], 'Nee. Gelukkig niet. Wat moet ik anders de hele middag?']],
    ['Leer me iets over aardappels', ['Een aardappel moet je niet verwennen. Niet te veel water, niet te veel praten. Je zet hem in het donker en je hebt geduld.', ['Frans', 'Zo ben jij zelf ook opgevoed, hè?'], 'Hm. En er is toch ook iets van gekomen.']],
  ],
  pastoor: [
    ['Twijfelt u weleens?', ['Elke dinsdag. Op maandag ben ik te moe en vanaf woensdag heb ik weer hoop.', ['Frans', 'En wat doet u dan op dinsdag?'], 'Dan ga ik bij Anita koffie drinken. Zij twijfelt nooit, en ze heeft cake. Daar knapt een mens van op.']],
    ['Waarom kleedt u zich zo rood?', ['Dan zien ze me aankomen! Dat vinden mensen prettig. Dan hebben ze de tijd om iets op te ruimen of zich te verstoppen.']],
    ['Wat vindt u van Robin?', ['Niet verder vertellen? Ik ben dol op die jongen. Hij staat in de regen voor iets waar hij in gelooft. Vroeger noemden we dat een heilige.', 'Alleen hadden die geen megafoon. God zij dank.']],
    ['Kunt u iets anders dan bidden?', ['Ik maak een heel goede balkenbrij. En ik kan op mijn handen lopen. Sinds mijn vijftigste doe ik dat alleen nog in de sacristie.', ['Frans', 'Op uw handen? In dat gewaad?'], 'Daarom doe ik dus altijd de deur op slot.']],
    ['Hoe is Brabant?', ['Daar gaat alles vanzelf. Je zegt "hallo" en je zit al aan tafel. Hier duurde het vier jaar voor ik een stoel kreeg.', 'Maar weet je? Van die stoel ben ik nooit meer af gekomen. Groningers nodigen je maar één keer uit, en dan is het voor altijd.']],
  ],
  politicus: [
    ['Droom je weleens iets leuks?', ['Vannacht droomde ik van een vergadering waar iedereen het met elkaar eens was. Na tien minuten konden we naar huis.', ['Frans', 'Dat klinkt als een mooie droom.'], 'Dat was het ook. Daarom vond ik het zo jammer dat ik wakker werd. Ik zat namelijk in een vergadering.']],
    ['Heb je hobby\'s?', ['Ik meet graag heggen op. Dat is rustig werk, je bent buiten en een heg loopt niet weg.', ['Frans', 'Heb je die van mij ook gemeten?'], 'Eén meter vijfendertig. Hij is iets te hoog, maar ik heb het niet opgeschreven.']],
    ['Mis je Garnwerd?', ['Soms wel. Het is maar een paar kilometer hiervandaan, maar het voelt toch anders.', ['Frans', 'Dan kun je er toch gewoon heen fietsen?'], 'Dat doe ik elk jaar op mijn verjaardag. Dan drink ik koffie bij het water en ga ik weer naar huis.']],
    ['Ben je weleens verliefd?', ['Eén keer. Ze schreef de verslagen van onze vergaderingen. Ze was de enige die echt naar mij luisterde.', ['Frans', 'Heb je het haar ooit verteld?'], 'Nee, dat heb ik te lang uitgesteld. Ze werkt nu in Delfzijl. Dat is misschien wel het enige waar ik echt spijt van heb.']],
    ['Hoe word je raadslid?', ['Je zet je naam op een lijst en dan hoop je dat mensen op je stemmen. Bij mij stond er maar één naam op de lijst.', ['Frans', 'Dus je won vanzelf?'], 'Met groot verschil, ja. Maar sinds kort wil ik het ook graag goed doen.']],
  ],
  activist: [
    ['Waarom demonstreer je zo veel?', ['Dat heb ik van mijn oma. Zij heeft vroeger actie gevoerd voor een speeltuin in haar buurt.', ['Frans', 'En is die speeltuin er gekomen?'], 'Ja, en ik heb er zelf nog leren schommelen. Daarom geloof ik dat het zin heeft, ook als je maar met een paar mensen bent.']],
    ['Word je er nooit moe van?', ['Soms wel. Als het regent en er komt niemand opdagen, dan ga ik weleens verdrietig naar huis.', ['Frans', 'En hoe hou je het dan vol?'], 'Dan ga ik in het bushokje zitten dat ik heb gered. Er zit altijd wel iemand te wachten, en dan weet ik weer waarom ik het doe.']],
    ['Wat eet je het liefst?', ['Linzensoep, die maak ik zelf. Maar als ik heel eerlijk ben, vind ik een kaassoufflé nog lekkerder.', ['Frans', 'Daar hoef je je toch niet voor te schamen?'], 'Nee, maar hij komt wel uit een plastic bakje. Dus eet ik hem op waar niemand het ziet.']],
    ['Heb je weleens ongelijk gehad?', ['Zeker. Ik heb een keer een geit bevrijd die alleen in een wei stond. Ik vond dat zielig.', ['Frans', 'En hoe liep dat af?'], 'De geit liep zelf weer terug naar de wei. Hij stond daar gewoon graag. Sindsdien vraag ik eerst hoe het zit.']],
    ['Hoe maak je zo\'n mooi bord?', ['Eerst schets je de letters met potlood, en dan pas ga je verven. Dat heb ik geleerd van mijn eerste bord.', ['Frans', 'Wat ging daar mis?'], 'Er moest "Red de bijen" op, maar ik had geen plek meer voor de laatste letter. Dus ik heb de hele dag met "Red de bije" gelopen.']],
  ],
  wong: [
    ['Hoe hebt u uw vrouw ontmoet?', ['In een lift, in Rotterdam. Hij bleef steken. Ik had een zak loempia\'s bij me. Na twee uur waren ze op en waren wij verliefd.', ['Frans', 'En toen kwam de monteur?'], 'Ja, na twee uur. We hebben tegen hem gezegd dat hij best nog even weg mocht blijven.']],
    ['Wat is het gekste verzoek ooit?', ['Een taart. Van bami. Met kaarsjes. Voor de kat van Henk, maar dat mocht ik niet weten. Er stond "Prinses" op.']],
    ['Mist u Rotterdam?', ['Ik mis de haven. Dat er altijd iets aankomt. Hier komt er niks aan, maar als er iets komt, dan zwaait het hele dorp.', 'Dat is eigenlijk precies hetzelfde gevoel. Alleen met minder containers.']],
    ['Kunt u mij leren koken?', ['Les één. Proeven. Les twee. Nog eens proeven. Les drie. Je vrouw laten proeven en dan haar gezicht goed bekijken.', ['Frans', 'En les vier?'], 'Een goede bezorger zoeken.']],
    ['Wat stond er in uw eigen koekje?', ['Ik kreeg er ooit een van mijn vrouw. Zelf geschreven. "Je hebt je sleutels vergeten." Ik lachte, liep naar buiten en toen viel de deur dicht.']],
  ],
  anita: [
    ['Wat zie je zoal door dat raam?', ['Niks bijzonders, lieverd. Alleen dat jij dinsdag om tien over elf koekjes at en ze daarna weer onder in de kast hebt gelegd.', ['Frans', 'Dat is wel heel precies.'], 'Ik heb nieuwe glazen. En je gordijnen zijn dun.']],
    ['Vertel eens over je mannen', ['Piet kon dansen en niet koken. Jan kon koken en niet dansen. Als ik ze samen had gehad, was ik nooit de deur uit gekomen.', 'Ik was met allebei gelukkig. Dat kan, hoor. Een hart is geen parkeerplaats. Er kan altijd nog iemand bij.']],
    ['Hoeveel sokken heb je gebreid?', ['Drieduizend vierhonderd. Allemaal in paren. Behalve die van Manny, die wilde er drie. Voor als er een moe is.']],
    ['Ben je weleens alleen?', ['Op zondagavond een beetje. Dan bak ik iets te veel, en dan moet ik het wel wegbrengen.', ['Frans', 'Dus daarom krijg ik altijd op maandag cake.'], 'Je bent slimmer dan je haar doet vermoeden, lieverd.']],
  ],
  manny: [
    ['Wat doe je de hele dag?', ['Ik begin met liggen. En dan kijk ik hoe het loopt. Meestal loopt het niet, en dan blijf ik liggen.']],
    ['Heb je weleens haast gehad?', ['Eén keer. Ik dacht dat er iets aanbrandde. Maar het was gewoon een heel mooie zonsondergang.', ['Frans', 'En toen?'], 'Toen ben ik blijven staan. En toen brandde er echt iets aan.']],
    ['Wat vind je van Henk?', ['Henk is oké, man. Die heeft gewoon een heel hard volume en geen knop. Als je ver genoeg weg gaat staan, is het best een mooi liedje.']],
    ['Waarom kijk je naar die vis?', ['Bij Wong? Burgemeester? Hij snapt het, man. Hij gaat de hele dag nergens heen, en toch zwemt hij door.', 'Soms knikt hij naar me. Dan bestel ik nog een loempia. Uit respect.']],
  ],
  sem: [
    ['Wat wil je later worden?', ['Profvoetballer. Of kabouter. Een kabouter die op voetbal zit, dan hoef ik niet te kiezen.', ['Frans', 'Dan kun je wel onder iedereen door.'], 'Precies! Niemand verwacht dat. Bam. Goal.']],
    ['Is Henk een goede keeper?', ['Hij is heel slecht. Maar hij springt wel! Gisteren sprong hij naar links en toen ging de bal naar rechts. Toen riep hij dat de bal buitenspel stond.']],
    ['Heb je een tip voor mijn tuin?', ['Ja. Een waterglijbaan. Van het dak zo in de regenton. Samir heeft het al uitgerekend. Je hebt alleen groene zeep nodig en je moeder mag niet kijken.']],
    ['Wat heb je op school geleerd?', ['Dat de aarde om de zon draait. En dat je niet op je stoel mag draaien. Dat vind ik niet eerlijk tegenover de aarde.']],
  ],
  patricia: [
    ['Wat zie je door je verrekijker?', ['Vogels, Frans. Grote vogels. In een houthakkershemd. Eentje staat er elke ochtend in zijn onderbroek naar de tomaten te kijken.', ['Frans', 'Dat is om te kijken of ze water nodig hebben!'], 'Dat zei ik ook tegen mijn man. "Kijk, hij controleert zijn water."']],
    ['Mis je de zee?', ['Heel erg. Hier heb je alleen wind. Dat is de zee zonder het leuke gedeelte.', 'Soms zet ik een schelp tegen mijn oor. Dan hoor ik golven, en dan hoor ik mijn man vragen wat we eten.']],
    ['Klopt het dat je om films huilt?', ['Wie zegt dat? Alleen als er een hond in zit. Er was er een die op het station bleef wachten. Tien jaar! Ik kreeg mijn wimpers er niet meer op.']],
    ['Kun je mij iets leren?', ['Ik kan jou van alles leren, buurman. Maar we beginnen met staan. Rug recht, borst vooruit. Zo. En nu niet lachen.', ['Frans', 'En wat leer ik hiervan?'], 'Hoe je eruitziet als je wél in de spiegel hebt gekeken.']],
  ],
  joost: [
    ['Hoe is het om drie uur \'s nachts?', ['Heel stil. Alleen ik, de oven en de kat van Henk. We zeggen alle drie niks. Het zijn mijn beste gesprekken.']],
    ['Wat is je best verkochte brood?', ['Bruin, gesneden. Al vijftien jaar. En baklava op zaterdag. Henk koopt er zes "voor een ander" en eet ze op achter de container.', ['Frans', 'Hoe weet je dat?'], 'Er liggen kruimels. En hij zwaait als ik kijk, met zijn mond vol.']],
    ['Val je weleens in slaap?', ['Eén keer in het deeg. Met mijn gezicht. Dat brood is verkocht als "De Denker". Er was veel vraag naar, maar ik kreeg de neus niet nog een keer zo mooi.']],
    ['Heb je een baktip voor me?', ['Niet kijken. Mensen doen de oven steeds open om te kijken. Een brood is net een kind op de wc. Als je steeds klopt, komt er niks.']],
  ],
  marloes: [
    ['Wat was de gekste vraag ooit?', ['Of vissen weleens dorst hebben. Ik heb er drie dagen over gelezen. Ik weet nu te veel over vissen en ik kan er met niemand over praten.', ['Frans', 'En, hebben ze dorst?'], 'In zee wel. Zie je? Nu weet jij het ook. Dat lucht op.']],
    ['Waarom geef je les?', ['Er was vroeger één juf die zei: "Jij stelt te veel vragen, Marloes." Toen dacht ik: dan word ik juf, en dan mag het.']],
    ['Mis je Leeuwarden?', ['Alleen de scheve toren. Verder heb ik hier alles: een school, een dorp, en Henk als oefenmateriaal.']],
    ['Wat voor cijfer krijg ik?', ['Voor je tuin een acht. Voor gezelligheid een negen. En voor je handschrift, op die briefjes op je koelkast, een drie.', ['Frans', 'Hoe weet jij wat er op mijn koelkast hangt?'], 'Je keukenraam is op ooghoogte. Voor een juf op de fiets.']],
  ],
};
