// De verhalen van het dorp. Iedereen heeft een doorlopend verhaal in hoofdstukken (VERHAAL), iets te zeggen als hij voor het eerst
// zomaar achterom de tuin in loopt (ACHTEROM), en vragen die Hans zelf kan stellen (VRAGEN). Hoe een gesprek werkt staat in vertel.js,
// wanneer welk stuk aan de beurt is in bezoeker.js. Alles moet kloppen met de levensverhalen in dorpsboek.js.
// Houd een tekst onder de 190 tekens en een antwoord onder de 30, dan past het op een telefoon.

const k = (...keuzes) => ({ k: keuzes });
const koos = (naam, wat, dan, anders = []) => ({ als: (m) => (m.keus || {})[naam] === wat, dan, anders });
const zet = (naam, wat, meer = {}) => ({ zet: [naam, wat], ...meer });
const hfst = (wie, n) => (m, g) => ((g.state[wie] || {}).hfst || 0) >= n;

// ---------- de eerste keer achterom ----------
export const ACHTEROM = {
  henk: ['Zo. Ik ben maar achterom gelopen. Dat doen we hier al vier generaties. Een voordeur is voor de post en voor slecht nieuws.', k(
    ['Kom gerust verder', ['Ik stá al verder. Maar het is netjes dat je het zegt.']],
    ['Dit is wel mijn tuin', ['Ja, en die ligt in mijn dorp. Dus zo staan we allebei een beetje op eigen erf.']])],
  kwame: ['Sorry, ik loop zomaar je tuin in. In Utrecht belde ik eerst, dan appte ik, en dan stond ik nog een kwartier op de stoep. Hier riep Anita uit haar raam: joh, achterom!', k(
    ['Zo doen we dat hier', ['Dat dacht ik al. Het hek stond open en de hele straat zwaaide me erdoorheen.']],
    ['Ik moet er ook aan wennen', ['Gelukkig. Dan zijn we met zijn tweeën. Zullen we afspreken dat we altijd eerst even kuchen?']])],
  politicus: ['Ik ben achterom gekomen. Aan de voorkant zit een bel, en van bellen worden mensen wakker. Het is tenslotte een dorp.', k(
    ['Je sliep zelf anders ook', ['Ik lette op je perenboom. Met mijn ogen dicht, dan hoor je beter of hij omvalt.']],
    ['Mag dat zomaar?', ['Er is een regeling voor achterom lopen, uit 1911. Er staat in: ja.']])],
  pastoor: ['Schrik niet, mijn zoon. Ik loop altijd achterom. De deur van de Heer staat ook open, en die heeft niet eens een tuinhek.', k(
    ['U bent welkom, vader', ['Dat hoor ik graag! Ik kom dus ook als je dat níét zegt.']],
    ['En als ik in bad zit?', ['Dan zing ik eerst een psalm. Tegen het derde couplet heeft iedereen wel een handdoek gevonden.']])],
  activist: ['Ik ben even achterom gelopen. Hekken zijn trouwens ook maar een idee. Vooral dat van jou, want het hangt scheef.', k(
    ['Loop gerust binnen', ['Dank je! Een dorp zonder drempels. Daar demonstreer ik al jaren voor, en hier lukt het gewoon.']],
    ['Kloppen mag ook', ['Je hebt gelijk. Klop klop. Zo. Ik hoop dat dit met terugwerkende kracht mag.']])],
  wong: ['Ik loop maar meteen door naar achteren. Een voordeur in Ezinge, daar hangt de verf nog van dicht. Het is een dorp, Hans. Hier komt het eten achterom.', k(
    ['Heerlijk, zo hoort het', ['Precies. In Rotterdam bezorgde ik op de achtste verdieping. Zonder lift. Dit is vakantie.']],
    ['Ik schrok me rot', ['Daarom toeter ik altijd eerst. Twee keer is eten. Drie keer is dat ik de rem niet vind.']])],
  anita: ['Joehoe, ik ben het maar! Ik loop altijd achterom, lieverd. Aan de voorkant sta je maar te wachten, en dan wordt mijn cake koud.', k(
    ['Je bent altijd welkom', ['Dat weet ik toch. Ik had al gekeken of je thuis was. En wat je at. Doe je er morgen wat groente bij?']],
    ['Hoelang sta je daar al?', ['Een minuutje of tien. Je zong zo gezellig tegen de tomaten, daar wou ik niet tussen komen.']])],
  manny: ['Hé man. Sorry, ik zocht mijn eigen tuin. Ik ben achterom gegaan en toen was het opeens jouw achterom.', k(
    ['Blijf maar even staan', ['Relaxed. Dat is het mooie aan een dorp. Als je verdwaalt, ben je gewoon op bezoek.']],
    ['Jij woont hiernaast, Manny', ['Dat dacht ik al, man. Jouw gras is ook veel korter. Bij mij wonen er dingen in.']])],
  sem: ['Hoi! Ik ben door het hek gegaan. Dat mag toch? Bij iedereen mag dat, want het is een dorp. Alleen bij Henk moet je dan op doel... of hij, eigenlijk.', k(
    ['Tuurlijk, kom erin', ['Vet! Jouw tuin is de beste. Er kunnen er wel vier in, en dan nog een keeper.']],
    ['Weet je moeder dit?', ['Zij zei: ga maar bij Hans kijken, die heeft altijd wel iets kapot.']])],
  patricia: ['Dag buurman. Ik ben eens achterom gekomen. Dat doet het hele dorp, en het is veel spannender dan de voorkant.', k(
    ['Kwam je iets lenen?', ['Alleen je aandacht, Hans. Die breng ik vanavond netjes terug. Een beetje gebruikt.']],
    ['De buren kijken mee', ['Laat ze. Anita heeft net een stoel bij het raam gezet. Dan moet het wel de moeite waard zijn.']])],
  joost: ['Goedemiddag! Of goedenacht, voor mij dan. Ik loop altijd achterom, net als met het brood. Er is hier geen mens die zijn voordeur gebruikt.', k(
    ['Kom verder, Joost', ['Graag. Als ik ga zitten, zeg dan om de vijf minuten iets hards. Ik ben al op sinds drie uur.']],
    ['Heb je brood bij je?', ['Nee, maar ik ruik er wel altijd naar. De honden in het dorp lopen in een rij achter me aan.']])],
  marloes: ['Hallo Hans! Ik loop maar gewoon achterom, zoals iedereen hier. In Leeuwarden belde je dan de politie. Hier zetten ze koffie.', k(
    ['Wil je dan ook koffie?', ['Een halfje. Ik heb zes koppen op en een les over drinkwater gegeven. Dat was een lange middag.']],
    ['Moet je niet voor de klas?', ['De school is uit. Dat hoor je aan de stilte. En aan Henk, die weer durft te mopperen.']])],
};

// ---------- de verhalen ----------
export const VERHAAL = {
  // Kwame vindt brieven uit de oorlog in de muur van de toren
  kwame: [
    ['Hans, mag ik je iets vragen? Je moet het wel even voor je houden. Ik heb iets gevonden in de toren.', k(
      ['Een schat?', ['Zoiets. Er zat een losse steen in de muur, met een koektrommel erachter. Helemaal verroest. Ik dacht eerst: de koekjes van de pastoor.']],
      ['Toch geen lijk?', ['Nee, gelukkig niet! Een koektrommel. Al heb ik voor de zekerheid wel eerst geklopt.']]),
      'Er zitten brieven in. Een stuk of twintig, van dun papier. Bovenop de eerste staat: Ezinge, winter 1944.',
      ['Hans', 'Uit de oorlog dus. En wat staat erin?'],
      'Ze zijn aan niemand gericht. Iemand schrijft over twee mensen boven in de toren, die er niet mogen zijn. Hij brengt ze elke nacht soep.',
      'Hij noemt ze "de vreemden". En dan staat er: ze zijn bang voor de klok, want die hangt vlak boven hun bed.', k(
        ['Lees ze allemaal!', ['Dat wil ik ook. Maar het papier breekt bijna. Ik doe er één per avond, met een pincet en mijn adem in.'], zet('brief', 'lezen')],
        ['Zijn ze wel voor jou?', ['Daar lag ik vannacht wakker van. Maar wie iets in een muur metselt, hoopt dat er ooit iemand gaat bouwen.'], zet('brief', 'twijfel')]),
      'Onder elke brief staan twee letters. Geen naam, alleen: H.B. Zegt jou dat iets?', k(
        ['Geen idee', ['Mij ook niet. Ik zoek verder. Tot die tijd weet alleen jij het. En de duiven, maar die zeggen niks.']],
        ['Ik ken wel een H.', ['Ja. Daar dacht ik ook aan. Maar dat kan bijna niet, Hans. Dat zou wel heel mooi zijn.']])],
    [koos('brief', 'twijfel', ['Je vroeg of die brieven wel voor mij waren. In de laatste staat het antwoord: "Wie dit vindt, mag het weten."'], ['Ik heb ze allemaal gelezen, Hans. Tot vier uur vannacht. Mijn koffie staat er nog.']),
      'Het waren een man en een meisje van negen. Ze zaten er elf weken. Boven op die toren, in de vrieskou, met één deken.',
      'En H.B. was een boer. Hij klom elke nacht de ladder op met een pan soep. Overdag mopperde hij op iedereen, zodat niemand iets zou vragen.', k(
        ['Mopperen als dekmantel?', ['Zo schrijft hij het. "Een kwade man laat men met rust." Mooie zin, hè? Ik heb hem drie keer gelezen.']],
        ['Een boer die moppert...', ['Precies. Toen viel bij mij het kwartje ook. En dat was een heel groot kwartje.']]),
      'Ik ben in de kerkboeken gaan kijken. Hendrik Boer. De opa van onze Henk.',
      ['Hans', 'De opa van Henk? Van "vol is vol" en een hek om het dorp?'],
      'Die ja. En Henk weet van niks. Hij vertelde me vorige week nog dat zijn opa een nare, stille man was. Wat moet ik doen, Hans?', k(
        ['Vertel het hem meteen', ['Je hebt gelijk. Zoiets is niet van mij. Ik zoek alleen nog even een goed moment. Eentje zonder schop in zijn hand.'], zet('henk', 'nu', { weet: 'Je zei dat Henk het van zijn opa meteen moest weten.' })],
        ['Zoek eerst dat meisje', ['Zij zou nu ver in de tachtig zijn... Hans, dat is een goed idee. Dan heb ik iets om te geven, en niet alleen oud papier.'], zet('henk', 'later', { weet: 'Je bracht hem op het idee om het meisje uit de toren te zoeken.' })])],
    [koos('henk', 'nu', [
      'Ik heb het hem verteld. Gisteren, bij de koffie op de steiger. Ik heb gewoon de eerste brief in zijn hand gelegd.',
      'Hij las hem. En nog een keer. Toen zei hij: "Dat is zijn handschrift. Zo schreef hij ook op de jampotten."'], [
      'Ik heb haar gevonden, Hans. Ze heet Roza. Ze is negenentachtig en ze woont in Haarlem. Ze begon te huilen toen ik "Ezinge" zei.',
      'Toen ben ik naar Henk gegaan. Ik heb hem de telefoon gegeven. Er klonk een stem die zei: "Uw opa maakte vieze soep. Ik heb nooit iets lekkerders gegeten."']),
      ['Hans', 'En toen? Wat deed Henk?'],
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
      ['Hans', 'Dat is Henk zeker?'],
      'Om vijf voor acht. Je kunt er de klok op gelijkzetten. Toen ik het hem vertelde van Utrecht, zei hij: "Mooi. Opgeruimd staat netjes." En hij vergat zijn hoed.',
      'Dus zeg jij het eens, Hans. Wat zou jij doen?', k(
        ['Volg je droom. Ga', ['Dat is eerlijk van je. En lastig, want je kijkt er zo sip bij. Ik ga er een nacht over slapen. Of drie.'], zet('dom', 'ga', { weet: 'Je zei dat hij zijn droom moest volgen, ook al vond je het jammer.' })],
        ['Blijf. We missen je anders', ['Hm. Weet je dat niemand hier dat gezegd heeft? Ze hebben allemaal sokken gebracht. Ik geloof dat het hetzelfde betekent.'], zet('dom', 'blijf', { weet: 'Je zei als enige hardop dat je hem zou missen.' })],
        ['Kan het niet allebei?', ['Allebei... Een toren daar en een toren hier. Dat is wel erg veel trap, Hans. Maar er zit iets in.'], zet('dom', 'allebei', { weet: 'Je bedacht dat hij ook twee torens tegelijk kon doen.' })])],
    ['Ik heb Utrecht gebeld. Ga even zitten. Nou ja, blijf even staan.',
      koos('dom', 'blijf', ['Ik heb nee gezegd. Ze dachten dat de lijn slecht was. Ik zei: nee, mevrouw, ik heb hier een toren die me nodig heeft. En een boer.'], [
        koos('dom', 'ga', ['Ik heb gezegd dat ik het doe. En toen zei die mevrouw: u kunt ook twee dagen per week komen, dat willen ze allemaal. Dus nu ga ik én blijf ik.'], ['Ik heb jouw idee voorgesteld. Twee dagen daar, de rest hier. Ze zeiden meteen ja. Ze waren vooral blij dat er eens iemand terugbelde.'])]),
      ['Hans', 'Dus je blijft gewoon in Ezinge wonen!'],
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
      ['Hans', 'Dat klinkt niet goed. Heeft hij al iemand om hulp gevraagd?'],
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
      'Vier generaties, Hans. En ik ben de laatste. Mijn dochter zit bij een bank in Zwolle. Die wil geen koeien, die wil een parkeerplaats.',
      ['Hans', 'Dus na jou is er niemand meer.'],
      'Zo hardop had ik het nog nooit gehoord.', k(
        ['Sorry. Wat wil je zelf?', ['Dat heeft nog nooit iemand gevraagd. Ik wil dat het blijft. Maar er is niks wat blijft, behalve die Dommelstra.'], { weet: 'Je vroeg wat hij zélf wilde met zijn land.' }],
        ['Je hebt nog een dorp', ['Een dorp, ja. Daar loop ik elke dag op te schelden. Je zou bijna denken dat het me iets kan schelen.'], { weet: 'Je zei dat hij het hele dorp nog heeft.' }])],
    [{ als: hfst('kwame', 3), dan: [
      'Kwame heeft het je zeker al verteld. Van mijn opa. En die brieven.',
      ['Hans', 'Ja. Hoe gaat het nu met je?'],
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
      ['Hans', 'En nu denk je van niet?'],
      'Ik denk niks! Ik heb iets in mijn oog. Dat komt van jouw rozen. Rotplanten.', k(
        ['Hier, een zakdoek', ['Dank je. Ik was hem en dan krijg je hem terug. Over een jaar of twee.'], { blij: 3, weet: 'Je gaf hem een zakdoek en vroeg verder niks.' }],
        ['Zet jij je hek open?', ['Dat staat al open. Het is kapot. Maar... ik maak het voorlopig maar niet.'], { blij: 3, weet: 'Je vroeg of hij zijn hek open wilde zetten. Het staat nog steeds open.' }])],
    ['Kun jij je mond houden? Goed. Ik wil iemand bellen. In Spanje. En ik weet niet hoe je zoiets begint.', k(
      ['Je vrouw?', ['Ja, mijn vrouw! Wie anders? De koning van Spanje?']],
      ['Met "hallo", meestal', ['Hallo. Ja. En dan? Dan zegt zij ook hallo, en dan sta ik daar!']]),
      'We oefenen het. Jij bent haar. Ze heet Geertje. Tring tring. Neem op, man!',
      ['Hans', 'Eh... met Geertje. Wie is daar?'],
      'Henk. Van... van vroeger. Hoe is het weer daar?', k(
        ['"Warm. Mis je me, Henk?"', ['Ik... Ja. Het bed is zo recht zonder jou. Eh, zegt ze dat echt, denk je? Dan moet ik gaan zitten als ik bel.'], zet('bel', 'mis')],
        ['"Waarom bel je nu pas?"', ['Omdat ik een ezel ben, Geertje. Een ezel met een hoed. Hé. Dat ging vanzelf! Dat schrijf ik op.'], zet('bel', 'ezel')],
        ['"Sorry, verkeerd nummer"', ['Hans! Dit is serieus! Al... al zou ze dat best kunnen zeggen. Ze had altijd humor. Dat was ik vergeten.'], zet('bel', 'grap')]),
      'Toen ze wegging, zei ze: "Je praat alleen nog tégen mensen, Henk." En ik stond in de deur te roepen dat dat niet waar was. Tegen de buren.', k(
        ['Vraag hoe het met háár is', ['Vragen. En dan mijn mond houden tot ze klaar is. Dat moet ik oefenen. Zeg eens iets saais, Hans, dan luister ik.'], { weet: 'Je oefende met hem hoe hij zijn vrouw kon bellen.' }],
        ['Zeg gewoon sorry', ['Dat woord zit vast. Al sinds 1998. Maar ik voel dat er beweging in komt.'], { weet: 'Je oefende met hem hoe hij zijn vrouw kon bellen.' }])],
    [koos('bel', 'ezel', ['Ik heb gebeld. Ik zei: "Met de ezel." Toen was het stil, en toen begon ze zo hard te lachen dat ik het hier zónder telefoon kon horen.'], [
      koos('bel', 'grap', ['Ik heb gebeld. En weet je wat ze zei? "Sorry, verkeerd nummer." En toen: "Grapje, Henk." Hans, jij bent helderziend!'], ['Ik heb gebeld. Ze vroeg of ik haar miste. Ik had het geoefend, dus ik zei meteen: ja. Ze vroeg of ik wel de echte Henk was.'])]),
      ['Hans', 'En? Komt ze terug?'],
      'Doe niet zo gek. Maar ze komt een weekje kijken als de aardappels bloeien. Ik heb een tafelkleed gekocht. Het kriebelt van binnen. Dat zal wel het tafelkleed zijn.',
      'En dan het land. Die man met die schoenen staat vrijdag weer op de stoep. Ik moet kiezen. Wat zou jij doen? Ik beloof niks, hoor.', k(
        ['Niet verkopen', ['Dat wou ik horen. Ik zeg nee. En ik ga bieten telen, met die Robin. Het schijnt dat grond daar vrolijk van wordt. Als hij maar niet gaat zingen.'], zet('land', 'houden', { weet: 'Je zei dat hij zijn land moest houden. Dat heeft hij gedaan.' })],
        ['Geef het dorp een stukje', ['Weggeven? Aan het dorp? Dat vol zit met... met iedereen? Hm. Sem heeft nog geen voetbalveld. En in mijn boomgaard staan ze toch al.'], zet('land', 'dorp', { weet: 'Door jou is er nu een stuk land voor het hele dorp.' })],
        ['Verkoop en ga naar Spanje', ['Daar heb ik ook aan gedacht. Aan een balkon met een stoel erop. Maar weet je, Hans? In Spanje luistert er niemand als ik mopper. Ik blijf.'], zet('land', 'houden', { weet: 'Je gunde hem Spanje. Maar hij kan het dorp niet missen.' })]),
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
      ['Hans', 'Mist u dat, vader?'],
      'Ik mis de namen. Vroeger wist ik van iedereen waar het pijn deed. Nu weet ik van sommige mensen alleen dat ze een elektrische fiets hebben.', k(
        ['Ga dan naar ze toe', ['Dat probeer ik! Maar ze zien een zwart pak aankomen en dan zijn ze opeens in de schuur. Jij ook, Hans. Ik zag je voeten.'], zet('kerk', 'erop uit')],
        ['Maak het gezelliger', ['Gezellig... met kussentjes? Manny stelde een zitzak voor. Ik heb er een geprobeerd. Ze hebben me er met drie man uit moeten trekken.'], zet('kerk', 'gezellig')]),
      'Dank je, dat je luisterde. Dat is eigenlijk mijn werk, weet je. Het is best prettig aan de andere kant.'],
    ['Hans, er is iets geks gebeurd. In het collectebusje zat vijfhonderd euro. In één envelop! Normaal zit er vier euro in en een knoop.', k(
      ['Wie geeft er zoveel?', ['Dat is het nou juist. Er zat een briefje bij.']],
      ['Wat fijn voor de kerk!', ['Dat dacht ik ook. Ik heb een dansje gemaakt, achter het altaar. Maar toen las ik het briefje.']]),
      'Er staat op: "Sorry van het raam. 1987." Meer niet.',
      ['Hans', '1987? Welk raam was dat?'],
      'Het blauwe raam, boven de deur. Van voor mijn tijd. Er vloog een voetbal door. Ze hebben nooit geweten wie het was, en er zit nog steeds gewoon glas in.', k(
        ['We zoeken de dader!', ['Dader is een groot woord. Laten we zeggen: een schaap met een goed schot. Ik kijk zondag eens wie er rood wordt.'], zet('raam', 'zoeken', { weet: 'Je wilde helpen zoeken wie het raam kapotschoot.' })],
        ['Laat hem met rust', ['Dat is wijs, Hans. Iemand draagt dit al die jaren met zich mee. Als hij wil praten, weet hij me te vinden. Ik zit elke dag wel bij iemand in de tuin.'], zet('raam', 'rust', { weet: 'Je vond dat hij de gever met rust moest laten.' })]),
      'Al die jaren wakker liggen van een ruit. Ik zou hem graag een kop koffie geven. Met twee koekjes. En dan zeg ik eerlijk dat het er twee waren.'],
    ['Weet je waar ik vannacht aan dacht? Aan Truus. Niet verder vertellen. Zeker niet aan Anita, want dan staat het om vijf uur in de krant.', k(
      ['Wie is Truus?', ['Truus uit Oirschot. Ze had een rode fiets en ze lachte als een kerkklok op zondag. Ik was twintig.']],
      ['Vader! Een vriendin?', ['Rustig, mijn zoon. Ik ben niet met een boord om geboren. Ik was twintig, en zij had een rode fiets.']]),
      ['Hans', 'Maar u koos voor de kerk.'],
      'Ja. Zij vroeg: "Weet je het zeker?" Ik zei ja. Toen is ze weggefietst. Ze belde nog één keer, met die fietsbel. Bij de hoek.', k(
        ['Hebt u spijt?', ['Nee. Ik heb van een heel dorp mogen houden. Maar soms, als er een fietsbel gaat, dan kijk ik wel even op.'], zet('truus', 'spijt')],
        ['Schrijf haar een brief', ['Na zo veel jaar? Wat zou ik moeten schrijven? "Het was de goede keuze, maar het was wel een mooie fiets"? Hm. Dat is eigenlijk helemaal geen slechte brief.'], zet('truus', 'brief', { weet: 'Door jou schreef hij een brief aan Truus, van vroeger.' })]),
      'Liefde is niet minder waard als er niks van komt, Hans. Dat staat nergens geschreven. Dat heb ik zelf bedacht, op de fiets.', k(
        ['Dat is een mooie preek', ['Zondag gebruik ik hem. Dan zeg ik wel dat het over een neef ging.'], { blij: 3 }],
        ['Daar denk ik over na', ['Doe dat. En bel Sabine even. Gewoon, om haar te horen lachen. Dat is ook een soort bidden.'], { blij: 3 }])],
    ['Ik weet wie het is. Van het raam. Hij stond gisteren opeens in de sacristie. In een grijs pak.',
      ['Hans', 'Een grijs pak? Toch niet Dommelstra?'],
      'Douwe, ja. Hij was tien. Ze woonden nog in Garnwerd, en hij kwam hier voetballen omdat ze in Garnwerd geen goal hadden. Eén keer in zijn leven schoot hij hard.', k(
        ['En sindsdien nooit meer', ['Precies! Snap je het nu, Hans? Hij heeft daarna besloten om nooit meer iets te doen. Dan kan er ook niks stuk.']],
        ['Die man? Een schot?', ['Een prachtig schot, zegt hij. In de kruising. Hij straalde er even bij. En toen schaamde hij zich weer.']]),
      'Al die jaren zat hij elke zondag op de derde rij te slapen. Ik dacht dat het aan mijn preek lag. Maar hij sliep niet, Hans. Hij durfde niet omhoog te kijken. Naar het raam.', k(
        ['Wat hebt u gezegd?', ['Ik zei: "Douwe, het is een raam. God heeft er nog meer." Toen heeft hij gehuild. En daarna is hij echt in slaap gevallen, met zijn hoofd op het koorboek.']],
        ['Arme kerel', ['Ja. Wees een beetje lief voor hem als hij weer onder je boom staat. Hij heeft een heel leven in te halen.']]),
      'Blijft over: vijfhonderd euro. Hij wil het niet terug. Wat zou jij ermee doen?', k(
        ['Een nieuw blauw raam', ['Zodat hij voortaan omhoog durft te kijken. Mooi. Ik ken een glazenier, en Kwame wil het erin zetten.'], zet('geld', 'raam', { weet: 'Jij koos wat er met de vijfhonderd euro gebeurde: een nieuw blauw raam.' })],
        ['Soep voor iedereen', ['Elke woensdag, met lange tafels in de kerk! Hans, daar komen er meer op af dan op mij. Dat vind ik niet eens erg. Nou ja, een beetje.'], zet('geld', 'soep', { weet: 'Jij koos wat er met de vijfhonderd euro gebeurde: elke woensdag soep.' })])],
    [koos('geld', 'raam', [
      'Het zit erin, Hans! Het blauwe raam. Om half elf valt de zon erdoor, en dan wordt de hele derde rij blauw. Douwe zat er middenin.',
      'Hij keek omhoog. De hele dienst. Hij heeft er een stijve nek van. En onderin het glas zit een heel klein voetballetje. Dat was een idee van Kwame.'], [
      'De eerste soepavond is geweest. Ik had borden voor twintig. Er kwamen er eenenzestig! Meneer Wong is met zijn grootste pan door de sneeuw... nou ja, door de miezer gekomen.',
      'Henk zat naast Robin. Ze hebben de hele avond ruzie gemaakt over wortels en ze gingen als laatsten weg. Douwe schepte op. Niet één keer geslapen!']),
      ['Hans', 'En nu? Zitten er zondag weer meer dan zeven?'],
      'Negen. En de hond is terug. Maar weet je, ik tel niet meer. Dat heb ik van jou geleerd. Ik vraag nu gewoon hoe het gaat, en dan ga ik zitten.', k(
        ['Dat is genoeg, vader', ['Dat is precies genoeg. Dank je, mijn zoon.']],
        ['Kom ik zondag ook?', ['Dan zijn het er tien! Niet dat ik tel.']]),
      koos('truus', 'brief', ['O ja. Er is post uit Oirschot. Truus is zes keer oma en ze heeft een elektrische fiets. Een rode. Ze schreef: "Ik bel nog steeds bij de hoek."'], ['O ja. Ik hoorde vanochtend een fietsbel bij de hoek. Ik keek op. Het was Anita. Maar ik heb toch even gezwaaid, namens vroeger.']),
      'Hier. Vijf en twintig munten uit het koekpotje. Voor jou en je tuin. En nee, dat is geen omkoping. Dat is dankbaarheid.', k(
        ['Dank u wel, vader', ['Ik dank jou. En nu moet ik verder. Er zit vast wel weer iemand in een schuur.'], { munt: 25, blij: 8 }],
        ['Koop er maar koek van', ['Hans! Dat is het mooiste wat iemand ooit tegen me gezegd heeft.'], { blij: 12, weet: 'Je gaf het geld terug, voor koek.' }])],
  ],
  // Dommelstra ligt wakker van een brief over de school
  politicus: [
    ['Ik sliep niet, Hans. Dat dacht je. Maar ik heb al drie nachten geen oog dichtgedaan.', k(
      ['Jij? Wakker?', ['Ik schrok er zelf ook van. Weet je hoelang een nacht duurt? Dat heeft nog nooit iemand aan de orde gesteld.']],
      ['Ik hoorde je snurken', ['Dat was zuchten. Op een lage toon. Er is iets, en ik kan er niet onderdoor slapen.']]),
      'Er ligt een brief in mijn la. Van de provincie. Hij ligt er al vier weken. Ik dacht: als ik hem niet openmaak, is hij er niet.',
      ['Hans', 'Maar je hebt hem toch opengemaakt.'],
      'Mijn thee viel erover. Toen kon ik hem lezen. Er staat in dat de school dicht moet. Onze school. Er zitten te weinig kinderen op.', k(
        ['Weet Marloes dit al?', ['Nee. Niemand. Alleen jij en ik. En de thee.']],
        ['Daar moet je iets aan doen!', ['Iets doen. Ja. Dat zei mijn moeder vroeger ook. Ik heb het toen naar een commissie gestuurd.']]),
      'Ik ben al twaalf jaar tegen verandering. En nu komt er een, en die is echt. En ik weet niet hoe je zoiets tegenhoudt. Ik kan alleen vergaderen.', k(
        ['Vertel het eerst het dorp', ['Hardop? Met mensen erbij? Hm. Ik ga erover nadenken. Snel. Nog voor de herfst.'], zet('school', 'dorp', { weet: 'Je zei dat hij het dorp over de school moest vertellen.' })],
        ['Bel de provincie', ['Bellen... Dan nemen ze misschien op. Goed. Ik zal het doen. Mag het met jouw telefoon? Dan weten ze niet dat ik het ben.'], zet('school', 'bellen', { weet: 'Je zei dat hij de provincie moest bellen over de school.' })])],
    [koos('school', 'dorp', ['Ik heb het verteld. Aan Marloes. Ze zei eerst niks. Toen zei ze: "Vier weken, Douwe?" Ik voelde me alsof ik in de hoek stond.'], ['Ik heb gebeld. Ik stond twee uur in de wacht. Dat was het fijnste stuk. Toen kreeg ik een mevrouw die zei: "U mag komen spreken. Vijf minuten."']),
      'Nu moet ik een toespraak houden. In de grote zaal in Groningen. Ik heb een versie van drie uur. Die past er niet in.', k(
        ['Vijf minuten is genoeg', ['Dat is ongeveer mijn "dames en heren". Help me, Hans. Hoe begin ik?']],
        ['Laat eens horen', ['"Geachte voorzitter, geachte ondervoorzitter, geachte notulist, geachte stoel..." Nee, hè? Ik zie het aan je gezicht. Hoe moet het dan?']]),
      ['Hans', 'Je moet beginnen met één zin waar iedereen wakker van wordt.'],
      'Eén zin. Kies jij hem maar. Ik schrijf hem op mijn hand.', k(
        ['"Ik heb een raam ingeschoten"', ['Hoe... wie heeft jou... Nee. Laat maar. Het is waar. En het gaat over kinderen, en over iets kapotmaken. Goed. Die wordt het.'], zet('zin', 'raam')],
        ['"Wie fietste er naar school?"', ['Dan steken ze allemaal hun hand op. En dan zeg ik: straks fietst hier niemand meer. O, dat is goed. Ik krijg er zelf kippenvel van.'], zet('zin', 'fiets')],
        ['"Beste mensen: WAKKER WORDEN!"', ['Dat zeggen ze altijd tegen míj! En nu zeg ik het tegen hen. Dat heeft iets. Mag ik er een lepel bij gebruiken, op een glas?'], zet('zin', 'wakker')]),
      'Ik ga oefenen. Tegen jouw perenboom. Die loopt tenminste niet weg.'],
    ['Het is gebeurd, Hans. Ik heb gesproken. Zesentachtig mensen in die zaal, en ze keken allemaal.', k(
      ['En, hoe ging het?', ['Eerst was mijn stem weg. Toen keek ik op mijn hand.']],
      ['Viel er iemand in slaap?', ['Nee! Niemand! Ik heb het geteld. Ik weet waar ik op moet letten.']]),
      koos('zin', 'raam', ['Ik zei: "Ik heb ooit een raam ingeschoten. Daar heb ik mijn leven lang spijt van. U staat op het punt een school in te schieten." Het was doodstil.'], [
        koos('zin', 'fiets', ['Alle handen gingen omhoog. Ook die van de voorzitter. En toen heb ik gewoon verteld. Van de fietsen tegen het hek, elke ochtend. Tweeëntwintig stuks.'], ['Ik riep: "WAKKER WORDEN!" Er viel een man van zijn stoel. Dat bleek de voorzitter te zijn. Hij zei achteraf dat hij het nodig had.'])]),
      'Ze geven ons een jaar. Een jaar! Als er vijf kinderen bij komen, blijft de school open.',
      ['Hans', 'Waar haal je vijf kinderen vandaan?'],
      'Dat vroeg ik ook aan de pastoor. Hij werd rood en zei dat hij er niet over ging.', k(
        ['Er staan huizen leeg', ['Voor gezinnen... Hans! Dat is het! Ik heb nog nooit zo snel iets gesnapt. Voel eens aan mijn pols, hij doet het!'], zet('plan', 'huizen', { weet: 'Je bracht hem op het idee: gezinnen in de lege huizen.' })],
        ['Vraag Feerwerd erbij', ['De kinderen uit het dorp hiernaast! Daar is ook geen school meer. Dat zijn er zes. Ik ga bellen. Vandaag. Ik! Vandaag!'], zet('plan', 'feerwerd', { weet: 'Je bracht hem op het idee om Feerwerd te vragen.' })])],
    ['Er is een probleem. Voor ons plan moet er iets veranderen. En daar moet de raad over stemmen. En ik moet dan... vóór stemmen.', k(
      ['Heb je dat ooit gedaan?', ['Eén keer. Voor de lunch. Daarna heb ik een week in bed gelegen.']],
      ['Dat kun je best', ['Je zegt dat zo makkelijk. Mijn hand gaat alleen omhoog om te vragen of het raam dicht mag.']]),
      koos('plan', 'huizen', ['Henk is tegen. Hij zegt dat er dan mensen van buiten in die huizen komen. Ik zei: "Dat is de bedoeling, Henk. Kleine mensen. Met broodtrommels."'], ['Ze zijn bang voor een schoolbusje. Dat zou te hard rijden. Ik zei: "Ik ga voorin zitten. Dan durft niemand harder dan dertig."']),
      ['Hans', 'En wat zegt jouw eigen partij?'],
      'Mijn partij, dat ben ik. We hebben er gisteravond over vergaderd, in de keuken. Het werd laat. Ik was verdeeld.', k(
        ['Denk aan die fietsen', ['Aan het hek, elke ochtend. Ja. Als ik dan zenuwachtig word, tel ik gewoon fietsen. In plaats van schapen.'], { weet: 'Je gaf hem moed voor zijn eerste echte stem.' }],
        ['Ik kom op de tribune zitten', ['Zou je dat doen? Op die harde stoeltjes? Er heeft nog nooit iemand voor mij gezeten. Alleen achter me, in de rij.'], { weet: 'Je zat op de tribune toen hij voor het eerst voor stemde.', blij: 3 }]),
      'Morgenavond is het. Als ik omval, moet je me overeind zetten. En dan mijn hand omhoog doen.'],
    ['Hans! Ik ben wakker! Uit mezelf! Al sinds zeven uur!',
      ['Hans', 'Dat is niks voor jou. Wat is er gebeurd?'],
      'We hebben gewonnen. Vier tegen drie. Mijn hand ging omhoog, en hij bléef omhoog. Ze moesten me vertellen dat hij weer naar beneden mocht.', k(
        ['Je hebt iets veranderd!', ['Zeg het niet zo hard. Ja. Ik heb iets veranderd. En weet je wat het gekke is? Nu blijft alles zoals het was. Dat is toch prachtig?']],
        ['Ik ben trots op je', ['Trots... Dat heb ik alleen weleens in een brief gelezen. En die was voor de buren. Dank je, Hans.']]),
      koos('plan', 'huizen', ['Er komen twee gezinnen. Drie kinderen en een tweeling. Dat zijn er vijf! Het ene kind begon meteen te huilen toen het me zag. Dus dat past al goed.'], ['Maandag kwam het busje uit Feerwerd. Zes kinderen. Ik zat voorin. Ze hebben me een liedje geleerd over een krokodil. Het zit er nog steeds in.']),
      'Nu zeggen ze dat ik weer op de lijst moet, bij de volgende verkiezingen. En ik denk: ik heb nu toch alles al gedaan? Eén ding is best veel.', k(
        ['Ga door, je kunt het', ['Nog een ding dan. In de volgende twaalf jaar. Misschien draai ik dat bankje om. Naar het uitzicht. Oei. Ik word er helemaal duizelig van.'], zet('stoel', 'door', { blij: 8, weet: 'Door jou draait hij zijn bankje om, naar het uitzicht.' })],
        ['Je hebt je rust verdiend', ['Dan ga ik elke ochtend op dat bankje zitten, bij het schoolhek. En dan tel ik de fietsen. Als ik in slaap val, dan is het van geluk.'], zet('stoel', 'rust', { blij: 8, weet: 'Je zei dat hij zijn rust verdiend had. Hij telt nu fietsen.' })]),
      'Marloes heeft me een sticker gegeven. Een gouden. "Goed gewerkt." Ik heb hem op mijn pak geplakt. Dat gaat nooit meer in de was.'],
  ],
  // Robin: het huis wordt verkocht, en blauwe vaten in de sloot
  activist: [
    ['Heb je vijf minuten? Zonder dat ik iets roep? Ik heb namelijk geen bord bij me. Voor dit weet ik niet wat erop moet.', k(
      ['Wat is er, Robin?', ['Ons huis wordt verkocht. Waar ik woon, met de anderen. De eigenaar wil er vakantieappartementen van maken.']],
      ['Een leeg bord mag ook', ['Dat heb ik geprobeerd. Toen dacht iedereen dat ik voor wit was. Nee, het is serieus. Ons huis wordt verkocht.']]),
      ['Hans', 'Dat is schrikken. Wanneer moeten jullie eruit?'],
      'Over een paar maanden. We hebben er al zes keer over vergaderd. Iedereen vond het heel erg, en toen was de thee op.',
      'Ik sta altijd vooraan voor een ander, weet je. Voor de bijen, voor de bus. En nu het over mij gaat, sta ik gewoon in de keuken met een theedoek.', k(
        ['Nu helpen wij jou eens', ['Hè? Zo had ik het nog niet bekeken. Dan moet ik zeker ook leren om dank je te zeggen, zonder megafoon. Dank je.'], zet('huis', 'hulp', { weet: 'Je zei dat het dorp nu eens hem moest helpen.' })],
        ['Dan ga je demonstreren', ['Voor mezelf? Dat voelt raar. Alsof je applaudisseert voor je eigen verjaardag. Maar ik ga erover nadenken.'], zet('huis', 'demo', { weet: 'Je zei dat hij ook eens voor zichzelf mocht opkomen.' })])],
    ['Dit is groot, Hans. Heel groot. Er liggen blauwe vaten in de sloot achter de dijk. Vier stuks. Er drijft een vies laagje op het water.', k(
      ['Dat is gevaarlijk!', ['Ja! Ik heb een dode vis gevonden. Ik heb hem een naam gegeven. Bas.']],
      ['Heb je de politie gebeld?', ['Agent Wiersma komt morgen. Vandaag moest hij een fiets zoeken.']]),
      'En weet je van wie dat land is? Van Henk. Ik heb hem er gezien, gisteravond laat. Met zijn trekker. En een touw.',
      ['Hans', 'Denk je dat Henk die vaten heeft gedumpt?'],
      'Wat moet ik anders denken? Ik heb het bord al klaar. "HENK VERGIFTIGT ONS WATER". Morgen sta ik ermee voor zijn hek.', k(
        ['Vraag het hem eerst zelf', ['Vragen? Aan Henk? Dan krijg ik een preek over vroeger. Hm. Maar je hebt gelijk. Als je iemands naam op een bord zet, krijg je hem er niet meer af.'], zet('vaten', 'vraag', { weet: 'Je hield hem tegen toen hij Henk wilde beschuldigen.' })],
        ['Doen! Hij moet stoppen', ['Precies! Ik wist dat ik op jou kon rekenen. Ik schrijf je naam er ook onder. Klein, hoor.'], zet('vaten', 'bord', { weet: 'Je stond achter zijn bord tegen Henk.' })])],
    [koos('vaten', 'vraag', [
      'Ik heb het hem gevraagd. Gewoon, aan de keukentafel. Dat heeft me meer gekost dan vier uur aan een schuifdeur.',
      'Hij heeft die vaten er niet in gegooid, Hans. Hij haalde ze eruit. Elke avond een, met zijn trekker. Hij wilde niet dat iemand het zag.'], [
      'Ik heb iets heel stoms gedaan. Ik stond met dat bord voor zijn hek. Het halve dorp kwam kijken. En toen kwam Henk naar buiten, tot zijn middel in de modder.',
      'Hij gooide die vaten er niet in, Hans. Hij haalde ze eruit. Al een week lang, in het donker. Hij zei niks. Hij keek alleen naar het bord. En jouw naam stond er ook onder.']),
      ['Hans', 'O nee. En waarom vertelde hij dat aan niemand?'],
      'Hij zei: "Dan denken ze nog dat ik aardig ben."', k(
        ['Je moet sorry zeggen', ['Dat heb ik gedaan. Zonder "maar". Weet je hoe moeilijk dat is? Er zitten normaal drie "maren" in elke zin van mij.']],
        ['Typisch Henk', ['Ja! Hij doet stiekem goede dingen en hij schaamt zich ervoor. Ik doe goede dingen en ik neem een megafoon mee. Misschien moeten we eens middelen.']]),
      'We hebben samen het laatste vat eruit getrokken. Hij aan het stuur, ik in de sloot. Er zat een sticker op van een bedrijf uit de stad. Die krijgen nu post.', k(
        ['Van jullie allebei?', ['Van ons allebei! Hij wilde "Hoogachtend". Ik wilde "Schande!" Het is "Hoogachtend, schande!" geworden.'], { blij: 5, weet: 'Hij vertelde je dat Henk stiekem de sloot schoonmaakte.' }],
        ['En hoe is het met Bas?', ['Die ligt onder de wilg. Henk heeft een kruisje gemaakt. Als je dat doorvertelt, zegt hij dat het een hekpaal is.'], { blij: 5, weet: 'Je vroeg nog hoe het met Bas ging. De vis.' }])],
    ['Mijn ouders belden. Uit Nijmegen. Ze vragen of ik terugkom, nu het huis verkocht wordt. Er is een kamer vrij, boven de garage.', k(
      ['Wat doen je ouders?', ['Dat vertel ik nooit aan iemand. Beloof je dat je niet lacht? Ze hebben een autobedrijf. "Van der Linden, altijd een vlotte occasion".']],
      ['Boven de garage?', ['Ja. Ze hebben een autobedrijf. Ik, van de bus en het klimaat, ben opgegroeid tussen de tweedehands diesels. Niemand hier weet dat.']]),
      ['Hans', 'Robin! Jij bent dus een autokind.'],
      'Ik kan met mijn ogen dicht een uitlaat vervangen! Weet je hoe zwaar dat geheim is? Toen de trekker van Henk stilstond, hóórde ik gewoon wat het was. En ik heb niks gezegd.', k(
        ['Dat is toch juist handig?', ['Vind je? Ik dacht altijd: dan geloven ze me niet meer. Maar misschien geloven ze me dan juist wel. Omdat ik weet waar ik over praat.'], zet('auto', 'handig', { weet: 'Je weet van de garage van zijn ouders, en je lachte niet.' })],
        ['Ik zal zwijgen als het graf', ['Dank je. Al is het wel een opluchting. Ik had het al vijf jaar alleen aan een geit verteld.'], zet('auto', 'geheim', { weet: 'Je bewaart zijn geheim over de garage.' })]),
      'Maar ik wil hier niet weg. Hier zwaaien ze naar me. Zelfs als ze het niet met me eens zijn. Júíst als ze het niet met me eens zijn.', k(
        ['Vraag Kwame, bij de smederij', ['Boven de smederij is een zolder! En ik kan lassen. Dat heb ik van mijn vader. O, Hans. Dat zou kunnen.'], zet('woon', 'smederij')],
        ['Vraag Henk, die heeft ruimte', ['Bij Henk op het erf?! In dat oude knechtenhuisje? We zouden elkaar binnen een week... Hm. Het dak is wel perfect voor zonnepanelen.'], zet('woon', 'henk')])],
    ['Ik heb nieuws! En ik ga het níét roepen. IK BLIJF! Sorry. Dat schoot eruit.', k(
      ['Wat goed! Waar dan?', [koos('woon', 'henk', ['Bij Henk! Hij zei: "Het staat toch leeg, en jij eet zeker niks." Ik betaal huur in wortels.'], ['Boven de smederij van Kwame! Hij heeft de trap al geschuurd. Ik help hem op zaterdag met lassen.'])]],
      ['Niet zo hard, de kippen', ['Sorry, Henny! Maar luister. Ik heb een plek! ', koos('woon', 'henk', ['Bij Henk op het erf! In het knechtenhuisje.'], ['Boven de smederij, bij Kwame!'])]]),
      koos('woon', 'henk', [
        'We hebben één regel. Politiek alleen buiten, en niet onder het eten. Dus nu staan we elke avond om zeven uur met ons bord op schoot in de regen te schreeuwen.',
        'En gisteren stond er opeens een zonnepaneel op zijn dak. "Tegen de lekkage," zei hij.'], [
        'Mijn huisgenoten komen elke woensdag eten. We hebben samen besloten dat we samen mogen beslissen dat er een wc-bril is. Er zit er nu een! Een gele.',
        'En Henk bracht een kachel. Hij zette hem neer en zei: "Hij stond in de weg." Hij was nog warm.']),
      ['Hans', 'En je ouders, hoe vinden die het?'],
      koos('auto', 'handig', ['Mijn vader komt een weekend helpen. Ik heb het aan iedereen verteld, van de garage. Weet je wat ze zeiden? "Kun je dan even naar mijn auto kijken?" Ik heb nu een wachtlijst.'], ['Die sturen een pakket. Er zit een sleutelset in. Ik heb gezegd dat hij van een tante is. Alleen jij weet beter.']),
      'Ik dacht altijd dat ik dit dorp moest redden. Maar het is ook een beetje andersom gegaan, hè?', k(
        ['Zo hoort het ook', ['Dat schrijf ik op een bord. Nee. Dat onthoud ik gewoon. Hier, tomatensoep van woensdag. Alles van eigen grond, en de pot moet terug!'], { geef: ['tomatensoep', 1], blij: 8, weet: 'Jij hielp mee zoeken naar een plek waar hij kon blijven.' }],
        ['Je redt nog steeds genoeg', ['Eén boom, één bushokje en één sloot. En een vis bijna. Hier, tomatensoep. De pot moet terug, die doet nog minstens dertig jaar mee.'], { geef: ['tomatensoep', 1], blij: 8, weet: 'Jij hielp mee zoeken naar een plek waar hij kon blijven.' }])],
  ],
  // meneer Wong: wie neemt de zaak over, en gerecht nummer 57
  wong: [
    ['Je eten blijft wel even warm. Mag ik je iets vragen? Hoe oud schat jij de draak op mijn gevel?', k(
      ['Een jaar of veertig?', ['Goed zo. Ik ben ouder. Alleen hangt hij stil en ik ren.']],
      ['Hij ziet er jong uit', ['Dat komt door het lachen. Ik lach ook, maar mijn knieën doen niet meer mee.']]),
      'Vorige week liet ik een wok vallen. Hij was gewoon te zwaar. Mijn vrouw keek me aan. Veertig jaar getrouwd, dan hoef je daar geen ondertiteling bij.',
      ['Hans', 'Denkt u aan stoppen?'],
      'Ik denk aan niks anders. Maar wie kookt er dan? Mijn dochter werkt met computers. Zij kan een hele winkel op een telefoon zetten, maar ze bakt een ei met een wekker.', k(
        ['Heeft u het haar gevraagd?', ['Nee. Ik heb gezegd: "Jij wilt het zeker niet, hè?" En zij zei: "Nee, pap." Dat is niet hetzelfde als vragen, zie ik aan je gezicht.'], zet('dochter', 'vragen', { weet: 'Je zei dat hij het zijn dochter echt moest vragen.' })],
        ['Stop dan rustig aan', ['En dan? De hele dag naar Burgemeester kijken? Die zwemt in een halfuur alle nieuws af. Nee. Nog niet.'], zet('dochter', 'rust', { weet: 'Je vond dat hij het rustiger aan mocht doen.' })]),
      'Zo. Genoeg. Van praten over stoppen krijg ik altijd zin om te beginnen.'],
    ['Lees dit eens. Op internet. Mijn dochter liet het zien. "De Lachende Draak. Eén ster. De saus smaakt naar vroeger."', k(
      ['Dat is toch een compliment?', ['Dat zei mijn vrouw ook! Maar waarom dan één ster? Ik heb er de hele nacht over liggen roeren.']],
      ['Wat een zeurpiet', ['Hij heet "HB_1954". Hij schrijft ook: "Portie te groot. Moest alles opeten."']]),
      ['Hans', 'Wacht eens. Elke vrijdag babi pangang?'],
      'Elke vrijdag. Al dertig jaar. Door de achterdeur, met zijn kraag omhoog. En nu één ster.', k(
        ['Henk snapt de sterren niet', ['Je bedoelt... hij dacht dat één de beste was? Net als op een podium? Hans! Hij heeft me goud gegeven!'], zet('ster', 'goud', { blij: 4, weet: 'Jij snapte als eerste waarom Henk maar één ster gaf.' })],
        ['Vraag het hem vrijdag', ['Dan geef ik hem alleen het deksel. En als hij schrikt, zeg ik: portie te groot. Moest alles opeten.'], zet('ster', 'deksel', { weet: 'Je zei dat hij het Henk gewoon moest vragen.' })]),
      'Mijn dochter wil dat ik iets terugschrijf. Ik heb een uur nagedacht. Er staat nu: "Dank u. Vroeger smaakt ook naar mijn saus."'],
    [koos('ster', 'deksel', ['Het klopte, van die ster. Henk dacht dat één de beste was. "Eerste plaats," zei hij. Hij werd zo rood als mijn gevel. En hij heeft wel gewoon alles opgegeten.'], ['Henk heeft het verbeterd. Er staan nu vijf sterren. En eronder: "Nog steeds te groot."']),
      'Weet je dat er het eerste jaar niemand kwam? Niemand, Hans. Ik stond elke avond met een schone schort voor een lege zaal.', k(
        ['Waarom niet?', ['Ze kenden het niet. Ze liepen wel langs. Dan keken ze naar binnen en dan zwaaide ik. En dan gingen ze harder lopen.']],
        ['Dat lijkt me vreselijk', ['Mijn vrouw dekte toch elke avond alle tafels. "Dan ziet het er bezet uit," zei ze.']]),
      ['Hans', 'En hoe is het toch goed gekomen?'],
      'Anita. Het was februari. Ze kwam binnen met sneeuw op haar muts en zei: "Ik neem alles met een even nummer." Alleen. Ze heeft tot half twaalf zitten eten.',
      'De volgende dag vertelde ze het bij de bakker. En die avond stond er een rij tot aan de kerk. Daarom is zij nummer 24. Mijn eerste gast, op de vierentwintigste.', k(
        ['Eén iemand is genoeg', ['Dat is zo. Eén iemand die binnenkomt. Ik let er altijd op, als er iemand nieuw in het dorp is. Daarom breng ik zelf de kaart.'], { blij: 4, weet: 'Hij vertelde je over zijn eerste, lege jaar.' }],
        ['Dat wist ik niet van Anita', ['Zij vertelt alles over iedereen, maar dit nooit. Dat zijn de mooiste mensen, Hans. Die hun goede daden vergeten.'], { blij: 4, weet: 'Hij vertelde je over zijn eerste, lege jaar.' }])],
    ['Ik heb lang over je nummer nagedacht. Jij wordt nummer 57, met pen! Alleen bestaat dat gerecht nog niet. En ik ken je nog niet goed genoeg.', k(
      ['Wat wilt u weten?', ['Alles wat er in een pan past. Eerste vraag.']],
      ['Moet er bier in?', ['Dat is precies de verkeerde vraag, dus we zijn goed op weg. Eerste echte vraag.']]),
      'Wat komt er uit je tuin, als basis?', k(
        ['Pompoen', ['Zacht vanbinnen en een harde schil. Dat had ik kunnen raden.'], zet('basis', 'pompoen')],
        ['Tomaten', ['Rood, een beetje scheef en altijd vrolijk. Ja. Dat ben jij.'], zet('basis', 'tomaat')],
        ['Een ei van Henny', ['Iets waar je elke ochtend voor moet bukken. Heel eervol. Voor Henny ook.'], zet('basis', 'ei')]),
      ['Hans', 'En de saus?'],
      'Daar gaat het om. De saus is hoe iemand is als er niemand kijkt.', k(
        ['Zoet, met een pepertje', ['Aardig, tot je doorslikt. Ha! Ik zie Sabine al knikken.'], zet('saus', 'zoet')],
        ['Rokerig, van het vuur', ['Iemand die lang buiten zit en dan zegt dat hij aan het werk was. Genoteerd.'], zet('saus', 'rook')],
        ['Wat er toevallig staat', ['Eerlijk antwoord! Dan wordt het elke dag anders. Mijn dochter wordt gek. Prachtig.'], zet('saus', 'toeval')]),
      'Mijn dochter gaat het opschrijven. Ze staat er tegenwoordig vaak bij, in de keuken. "Voor de app," zegt ze. Maar ik zag haar roeren, Hans.'],
    ['Vandaag krijg je er iets bij, Hans. Op de kaart staat het onderaan, met een sterretje. Nummer 57. "De Hans".',
      (m) => `${{ pompoen: 'Pompoen uit de wok', tomaat: 'Tomaten uit de wok', ei: 'Een zachtgebakken ei op rijst' }[(m.keus || {}).basis] || 'Groente uit de wok'}, met een saus die ${{ zoet: 'eerst zoet is en je daarna wakker maakt', rook: 'naar een avond bij het vuur smaakt', toeval: 'elke dag anders is, want niemand schrijft het op' }[(m.keus || {}).saus] || 'naar buiten smaakt'}.`,
      ['Hans', 'Ik weet niet wat ik moet zeggen. Heeft u dat gemaakt?'],
      'Nee. Dat is het nou juist. Mijn dochter. Helemaal zelf. Ik mocht er niet bij, ik moest in de zaal gaan zitten. In mijn eigen restaurant!', k(
        ['En, hoe smaakte het?', ['Ik nam een hap. Zij keek. Mijn vrouw keek. Burgemeester keek. En ik zei: "Er moet nog zout bij." Toen begon ze te huilen, want dat zeg ik alleen tegen echte koks.']],
        ['Neemt ze de zaak over?', [koos('dochter', 'vragen', ['Ik heb het gevraagd. Echt gevraagd, zoals jij zei. Ze zei: "Pap, ik wachtte al vijf jaar op die vraag."'], ['Ze vroeg het zelf! "Pap, mag ik het overnemen? Dan mag jij blijven roeren." Ik deed alsof ik erover na moest denken. Vier tellen.'])]]),
      'Ik ga maandag en dinsdag vrij nemen. Mijn vrouw heeft gevraagd wat we dan gaan doen. Ik zei: uit eten.', k(
        ['Gefeliciteerd, meneer Wong', ['Dank je, nummer 57. En die draak? Nu weet ik weer waarom hij lacht. Hij wist het al die tijd.'], { geef: ['nasi', 1], blij: 10, weet: 'Nummer 57 op de kaart heet "De Hans".' }],
        ['Ik ben een gerecht geworden', ['Een heel goede ook. Manny heeft hem al acht keer besteld. Hij zei: "Doe mij nog een Hans, man."'], { geef: ['nasi', 1], blij: 10, weet: 'Nummer 57 op de kaart heet "De Hans".' }])],
  ],
  // Anita weet wie de perenboom heeft geplant
  anita: [
    ['Ik moest vanochtend weer aan die perenboom van jou denken. Weet jij wie die geplant heeft, lieverd?', k(
      ['Geen idee. Wie?', ['Mevrouw Dijkema. Die woonde hier, lang voor jou. Haar zoon Wim ging naar Canada, en op de dag dat hij vertrok zette ze die boom in de grond.']],
      ['De vorige bewoner?', ['Nee, die kon nog geen plastic plant in leven houden. Zeg ik iets geks? Het was mevrouw Dijkema, van veel langer geleden. Voor haar zoon Wim, toen hij naar Canada ging.']]),
      ['Hans', 'En is Wim ooit teruggekomen?'],
      'Ze zei altijd: "Als er peren aan komen, is hij terug." Elke herfst maakte ze jam. En elke herfst stond er een bord te veel op tafel.',
      'Ik ruimde bij haar op toen ze er niet meer was. Er lag een brief. Dicht. Met een postzegel erop. Nooit verstuurd. Hij ligt al veertig jaar in mijn la.', k(
        ['Maak hem open', ['Dat durf ik niet, lieverd. En dat zeg ik niet vaak, dat weet je. Ik maak zelfs de post van Henk open.'], zet('brief', 'open')],
        ['Stuur hem alsnog op', ['Na veertig jaar? Maar... er staat een adres op. O, Hans. Zou dat kunnen? Ik ga er een nieuwe postzegel op plakken.'], zet('brief', 'stuur', { weet: 'Je zei dat ze de oude brief alsnog moest versturen.' })])],
    [koos('brief', 'open', ['Ik heb hem niet opengemaakt. Ik hield hem boven de fluitketel, en toen schaamde ik me. Dus ik heb hem gewoon verstuurd. Met een briefje van mezelf erbij.'], ['Ik heb hem verstuurd! Met drie postzegels. Voor de zekerheid heb ik er een paar sokken bij gedaan.']),
      'En er is antwoord, Hans! Van een kleindochter. Lily. Opa Wim leeft nog! Hij is eenennegentig. Hij woont in een huis met uitzicht op een meer.',
      ['Hans', 'Echt waar? En de brief van zijn moeder?'],
      'Die heeft ze voorgelezen. Er stond bijna niks in. "Wim, de boom doet het goed. Kleed je warm aan." Hij heeft er een hele middag mee op schoot gezeten.', k(
        ['Zijn moeder dacht aan hem', ['Elke dag. Daarom brei ik ook, lieverd. Je kunt niet altijd zeggen dat je van iemand houdt. Maar warme voeten begrijpt iedereen.']],
        ['Ik moet even slikken', ['Kom hier, jongen. Zo. Snuit maar in mijn mouw. Die moest toch in de was.']]),
      'Lily vraagt of de boom er nog staat. Wat zullen we sturen?', k(
        ['Een foto, met ons erbij', ['Allemaal onder de boom! Ik ga iedereen halen. Henk ook. Die hoeft niet te lachen, dat snappen ze daar wel.'], zet('wim', 'foto', { weet: 'Jullie stuurden een foto van de perenboom naar Canada.' })],
        ['Een pot perenjam', ['Naar het recept van zijn moeder! Dat ken ik nog uit mijn hoofd. Vier ons suiker en niet kijken als het spettert.'], zet('wim', 'jam', { weet: 'Jullie stuurden een pot perenjam naar Canada.' })])],
    ['Ga even zitten, lieverd. Er is een filmpje gekomen uit Canada. Van Lily. Ik heb het al negentien keer gezien.',
      koos('wim', 'jam', ['Je ziet een oude man met een boterham. Hij neemt een hap van de jam. Dan legt hij hem neer. En dan zegt hij, in het Gronings: "Mam."'], ['Je ziet een oude man met onze foto. Hij legt zijn vinger op de boom. En dan zegt hij, in het Gronings: "Kijk eens hoe groot."']),
      ['Hans', 'Anita, je huilt.'],
      'Welnee. Dat zijn de uien. Ik heb geen uien bij me, maar toch.', k(
        ['Kom, een stukje lopen', ['Geef me maar een arm. Even naar de boom. Ze had gelijk, hè? "Als er peren aan komen, is hij terug." Een beetje toch.']],
        ['Zij zou zo blij zijn', ['Ze kijkt mee, dat weet ik zeker. En ze vindt vast dat jij te dun gekleed bent.']]),
      'Lily komt van de zomer kijken. Ze neemt een steentje mee uit zijn tuin, voor onder de boom. Ik heb al sokken voor haar af.', k(
        ['Ze is hier welkom', ['Dat heb ik al geschreven. Ik schreef: kom maar achterom. Hier, perentaart. Van jouw peren. En eet hem niet staand boven het aanrecht op, ik zie het toch.'], { geef: ['perentaart', 1], blij: 8, weet: 'Door jullie weet Wim in Canada dat de boom er nog staat.' }])],
  ],
  // Manny hoort zichzelf op de radio
  manny: [
    ['Hans, man. Er is iets heel geks. Ik was op de radio. Terwijl ik op de bank lag.', k(
      ['Hoe bedoel je?', ['Er kwam een liedje. En ik dacht: die drummer is lui. Maar wel lekker lui. En toen dacht ik: dat ben ik.']],
      ['Had je iets gerookt?', ['Ja. Maar het was al voor het eten. Het kwam echt uit de radio, man. En niet uit de broodrooster, zoals die ene keer.']]),
      ['Hans', 'Dus dat was jouw oude band? En hoe heten jullie?'],
      'Dat zei die meneer dus. En toen ging de magnetron. Ping. Weg naam.', k(
        ['We bellen de radio', ['Bellen... Oké. Maar dan moet jij praten. Als ik bel, vragen ze altijd of ik er nog ben.'], zet('radio', 'bel', { weet: 'Je belde voor hem met de radio.' })],
        ['Zing het eens voor', ['Boem, tss, boem boem, tss. Dat is het liedje. Ja, de rest was van de anderen. Dat weet ik niet, ik zat altijd achteraan.'], zet('radio', 'zing', { weet: 'Je zocht samen met hem naar zijn oude liedje.' })]),
      'Ik was even weer drieëntwintig, man. Mijn rug ook. Tot ik opstond.'],
    [koos('radio', 'bel', ['Die radiomevrouw heeft teruggebeld. We heetten De Lange Pauze. Dat past wel, hè? Ik heb elf jaar pauze.'], ['Anita herkende het! Boem, tss, boem boem. "Dat is De Lange Pauze," zei ze. "Daar heb ik mijn keuken nog op geverfd." Zo heetten we, man.']),
      'En nu komt het. Ze zoeken me al elf jaar. Ze zijn na dat optreden gewoon blijven wachten bij de bus. Tot de volgende ochtend.',
      ['Hans', 'O, Manny. Ze dachten dat je weg wilde.'],
      'Ik stapte gewoon in de verkeerde. En toen was het hier zo stil. Ik dacht: ik bel ze morgen. En toen was het elf jaar morgen.', k(
        ['Bel ze nu, ik blijf erbij', ['Oké. Tuut. Tuut. "Hé, Ronnie. Met Manny." ... Hij zegt niks, man. O. Hij huilt. Hij zegt: "Je hebt mijn jas nog aan."'], zet('band', 'nu', { blij: 4, weet: 'Je bleef naast hem staan toen hij zijn oude band belde.' })],
        ['Schrijf ze een kaartje', ['Een kaartje. Dat is rustig. Dan kan ik schrijven: "Sorry, verkeerde bus." Dat zegt eigenlijk alles, toch?'], zet('band', 'kaart', { weet: 'Je hielp hem om zijn oude band te schrijven.' })])],
    ['Ze zijn geweest, man. Ronnie en die andere. Hij heet ook Ronnie. Ze willen weer gaan spelen. Een heel jaar rondreizen. Met mij erbij.', k(
      ['Dat is toch je droom?', ['Dat dacht ik ook. Maar toen ik ze zag, dacht ik vooral: wat hebben jullie een haast.']],
      ['Ga je ons verlaten?', ['Even serieus, Hans. Ik ben één keer in mijn leven op de goede plek uitgestapt. En dat was per ongeluk.']]),
      ['Hans', 'Dus wat heb je gezegd?'],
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
      ['Hans', 'Een hut! Wat hebben jullie nog nodig?'],
      'Dat is het dus. Hij waait steeds om. En Samir zegt dat een hut pas echt is als er iets te eten is.', k(
        ['Bind de balken kruislings', ['Als een X? Ooo. Slim! Heb jij vroeger ook een hut gehad?'], zet('hut', 'stevig', { weet: 'Je weet waar de geheime hut is. En je houdt je mond.' })],
        ['Neem een koektrommel', ['Ja! En dan verstoppen we hem, en dan vindt iemand hem over honderd jaar. Maar dan zonder koekjes, want die zijn van ons.'], zet('hut', 'koek', { weet: 'Je weet waar de geheime hut is. En je houdt je mond.' })]),
      'Je mag een keer komen kijken. Maar je moet wel het wachtwoord weten. Het is "wachtwoord". Dat raadt niemand.'],
    [koos('hut', 'stevig', ['Hij staat nog! Met die X\'en! Het heeft gestormd en hij bleef gewoon staan. Samir ging er bovenop zitten, en toen niet meer.'], ['We hebben een trommel. Er zaten zes koekjes in. Nu nul. Het was een lange vergadering.']),
      'Mag ik iets stoms vragen? Na de zomer moet ik naar de grote school. In de stad. Met de bus. Er zitten daar negenhonderd kinderen.', k(
        ['Vind je dat spannend?', ['Nee! Een beetje. Ik droomde dat ik mijn lokaal niet kon vinden, en toen was ik opeens zestig en ik liep daar nog.']],
        ['Dat is geen stomme vraag', ['Oké. Want Samir gaat naar een andere school. En dan ken ik niemand. Helemaal niemand.']]),
      ['Hans', 'Toen ik hier kwam wonen, kende ik ook helemaal niemand.'],
      'Echt? Maar jij bent groot. Wat deed je dan?', k(
        ['Gewoon hallo zeggen', ['Gewoon hallo... En dan zeggen ze iets terug? Ja, dat doet iedereen hier. Misschien werkt het in de stad ook.'], zet('school', 'hallo', { weet: 'Je vertelde dat jij het ook spannend vond, alleen op een nieuwe plek.' })],
        ['Ik ging met de kippen praten', ['Ha! Daar hebben ze vast geen kippen. Maar ik snap het wel. Eerst oefenen met iemand die niet teruglacht.'], zet('school', 'kip', { weet: 'Je zei dat hij eerst mocht oefenen op de kippen.' })])],
    ['Hans! Ik ben geweest! Op de kijkdag van de grote school! Ik was wel twee keer verdwaald, maar de tweede keer expres.',
      koos('school', 'kip', ['Ik heb eerst geoefend, op Henny. "Hoi, ik ben Sem." Ze pikte in mijn veter. Dus daarna viel het heel erg mee.'], ['Ik zei gewoon hallo, zoals jij zei. Tegen een jongen met een beugel. En hij zei: "Hallo, waar is de wc?" Dat wist ik ook niet, dus toen gingen we samen zoeken.']),
      ['Hans', 'Dus je hebt al een vriend!'],
      'Hij heet Daan. Hij woont op een flat en hij heeft nog nooit een hut gezien. Nooit! Dat is toch zielig?', k(
        ['Neem hem mee hierheen', ['Dat heb ik al gevraagd! Hij mag zaterdag. Samir vindt het ook goed, als hij het wachtwoord raadt. Ik heb het al verteld. Maar hij moet wel doen alsof hij nadenkt.']],
        ['Ik woonde ook op een flat', ['Dat weet ik! Daarom kan het nog goed met hem komen. Zei ik tegen hem. "Hans had ook geen tuin, en kijk nu."']]),
      'Hier, voor jou. Een sleutel. Hij past nergens op, want de hut heeft geen deur. Maar je hoort erbij. Dat betekent hij.', k(
        ['Die bewaar ik altijd', ['Oké, doei! O ja. Henk weet het nu ook, van de hut. Hij riep dat het zijn hout was. En toen bracht hij nog meer hout. Grote mensen zijn raar.'], { hout: 3, blij: 8, weet: 'Je hebt de sleutel van de hut. Hij past nergens op.' }])],
  ],
  // Patricia wil weer dansles geven
  patricia: [
    ['Weet je wat ik mis, Hans? Voeten. Twintig paar voeten op een houten vloer, die allemaal tegelijk de verkeerde kant op gaan.', k(
      ['Van je dansschool?', ['In Zandvoort. Elke avond vol. Ik telde tot vier en dan deed iedereen wat ik zei. Dat is me thuis nog nooit gelukt.']],
      ['Heb je het koud?', ['Aan mijn voeten nooit, buurman. Nee, ik bedoel mijn dansschool. In Zandvoort. Ik was goed, weet je dat? Echt goed.']]),
      ['Hans', 'Waarom ben je gestopt?'],
      'Mijn man wilde rust. En ik dacht: rust is ook een soort dans. Dat is niet zo. Rust is gewoon zitten.', k(
        ['Begin hier een dansschool', ['Hier? In Ezinge? Met Henk op de eerste rij, in zijn klompen? Hans, je maakt me aan het lachen. Zo heb ik in geen jaren gelachen.'], zet('dans', 'school', { weet: 'Je zei dat ze weer dansles moest gaan geven.' })],
        ['Dans dan met je man', ['Die staat alleen op als de vis gaar is. Al... hij kon het vroeger wel. Daar viel ik op, weet je. Op zijn walsje.'], zet('dans', 'man', { weet: 'Je zei dat ze eens met haar man moest dansen.' })]),
      'Kijk mij nou. Kom ik hier om jou zenuwachtig te maken, en dan sta ik een beetje eerlijk te zijn. Niet doorvertellen, hoor. Ik heb een naam.'],
    [koos('dans', 'man', ['Ik heb de discobal aangezet en hem gevraagd. Hij zei: "Ik heb last van mijn knie, Pat." Goed. Dan maar zonder hem. Ik ga lesgeven, Hans.'], ['Je hebt iets losgemaakt, buurman. Er hangt een briefje bij de bakker. "Dansles voor beginners. Donderdag. Schoenen verplicht, de rest in overleg."']),
      'Mijn eerste les was gisteren. Weet je wie er kwamen? Joost, die na tien minuten staand in slaap viel. Manny, die dacht dat het de bushalte was. En Dommelstra.', k(
        ['Kan Dommelstra dansen?', ['Hij doet één pas per kwartier. Maar wat voor een! Ik heb hem de langzame wals gegeven. De héél langzame.']],
        ['En de vrouwen?', ['Anita. Die danste ze er allemaal uit. Ze heeft er twee mannen mee gevangen, zei ze. Ik geloof het meteen.']]),
      ['Hans', 'En hoe was het voor jou?'],
      'Ik heb geteld tot vier. En iedereen ging de verkeerde kant op. Ik moest even naar de gang, Hans. Er zat iets in mijn mascara.', k(
        ['Volgende week kom ik ook', ['Op de eerste rij, waar ik je kan zien. En doe iets aan wat soepel zit. Dat is nu eens gewoon een tip.'], { blij: 4, weet: 'Je beloofde om naar haar dansles te komen.' }],
        ['Je bent een echte juf', ['Zeg dat nog eens. Zonder te knipogen. Dank je, Hans. Dat vind ik nou veel leuker dan die knipoog.'], { blij: 4, weet: 'Je zei dat ze een echte dansjuf is.' }])],
    ['Je raadt nooit wie er gisteren op dansles kwam. Hij stond achteraan. In zijn trouwschoenen.', k(
      ['Henk?', ['Nee, gekkie. Henk stond buiten, in de heg. Die doet nu mee vanaf de stoep. Nee. Mijn man.']],
      ['Toch niet je man?', ['Mijn man! Hij had zich ingeschreven. Onder een andere naam. "J. Janssen." Alsof ik zijn achterhoofd niet ken.']]),
      ['Hans', 'En zijn knie dan?'],
      'Dat vroeg ik ook. Hij zei: "Daar heb ik al negen jaar mee geoefend om hem niet te gebruiken." En toen deed hij dat walsje. Precies zoals toen.', k(
        ['Wat mooi, Patricia', ['Ja. Ik ben vergeten te tellen. De hele klas stond stil. Dat was maar goed ook, want die stonden al op elkaars tenen.']],
        ['Dan hou je op met mij plagen?', ['Met plagen? Hans! Een vrouw moet ook haar conditie bijhouden. Maar ik zal minder vaak bellen. Misschien. Op oneven dagen.']]),
      'Hij heeft gisteren zelfs dat plankje opgehangen. Na drie jaar. Het hangt scheef en ik blijf er maar naar kijken.', k(
        ['Ik ben blij voor je', ['Weet ik, schat. Jij bent een van de weinigen die eerst luistert en dan pas naar beneden kijkt. Hier, van het lesgeld. Omdat jij het zei.'], { munt: 30, blij: 6, weet: 'Door jou geeft ze weer dansles, en haar man danst mee.' }])],
  ],
  // bakker Joost: een kapotte oven en een nieuw brood
  joost: [
    ['Hans. Knijp me eens. Is het nou middag of heb ik vandaag nog niet geslapen? Mijn oven is stuk.', k(
      ['Het is middag, Joost', ['Dank je. Dan heb ik dus al twaalf uur een kapotte oven. Vannacht om vier uur. Pof. Een wolkje, en toen niks meer.']],
      ['En het brood dan?', ['Ik heb honderdtwaalf broden bij meneer Wong gebakken. In zijn wok. Ze zijn rond. En een beetje knapperig.']]),
      'Die oven is van mijn opa. Hij kwam uit Bedum, op een paardenwagen. Ze zeggen dat een nieuwe goedkoper is dan repareren.',
      ['Hans', 'Maar dat wil je niet.'],
      'Er staat een deukje in de deur, op kniehoogte. Dat ben ik. Ik was drie. Zo\'n deukje zit er in een nieuwe niet bij.', k(
        ['Laat Kwame ernaar kijken', ['Die van de toren? Die ook klokken maakt? Als hij een kerk rechtop krijgt, dan lukt een oven misschien ook. Ik ga nu. Welke kant is het op?'], zet('oven', 'kwame', { weet: 'Je stuurde hem naar Kwame met zijn kapotte oven.' })],
        ['Neem een nieuwe, met deuk', ['Zelf een deuk maken... Dat is het treurigste en het liefste idee van de dag. Ik slaap er een nachtje over. Dat is bij mij een uur of vier.'], zet('oven', 'nieuw', { weet: 'Je zei dat hij in een nieuwe oven zelf een deuk kon maken.' })])],
    [koos('oven', 'kwame', ['Hij doet het weer! Kwame lag er drie uur in. Met zijn jas aan. "Alleen een draadje," zei hij. Het was een zwaluwnest, een draadje en een schoentje. Mijn schoentje.'], ['Ik heb een nieuwe besteld. Maar toen kwam Kwame langs, en die schroefde de oude deur op de nieuwe oven. Mét het deukje. Ik heb hem een jaar lang gratis brood beloofd.']),
      'Dus nu wil ik iets vieren. Een nieuw brood, het Ezinger. Er is een wedstrijd in Winsum, en Bedum doet ook mee. Mijn neef.', k(
        ['Dan moet je winnen', ['Mijn neef wint al zes jaar. Met gewoon wit. Er zit niks in, alleen lucht en praatjes.']],
        ['Wat komt erin?', ['Dat is het. Ik weet het niet. Ik ben te moe om iets te proeven, alles smaakt naar maandag.']]),
      ['Hans', 'Er moet iets van hier in. Iets uit de grond.'],
      'Zeg jij het maar. Jij hebt een tuin en je bent wakker.', k(
        ['Pompoen en honing', ['Oranje brood! Dat zie je ook in het donker. Dat is voor mij heel praktisch.'], zet('brood', 'pompoen', { weet: 'Jij bedacht zijn pompoenbrood.' })],
        ['Peren en noten', ['Van die boom daar? Dan heet het "Achterom". Omdat iedereen hier zo binnenkomt.'], zet('brood', 'peer', { weet: 'Jij bedacht zijn perenbrood.' })],
        ['Ui en oude kaas', ['Daar komt Henk op af. En dan ruikt de hele straat dat hij geweest is.'], zet('brood', 'ui', { weet: 'Jij bedacht zijn uienbrood.' })])],
    ['Ik heb het tegen iedereen al gezegd, maar ik weet niet meer tegen wie. Dus ik zeg het gewoon nog een keer. De wedstrijd!',
      (m) => `Er zat een jury van drie. De eerste nam een hap van ${{ pompoen: 'jouw pompoenbrood', peer: 'jouw perenbrood', ui: 'jouw uienbrood' }[(m.keus || {}).brood] || 'het Ezinger'} en zei niks. De tweede ook niet. En de derde vroeg of hij de rest mee naar huis mocht nemen.`,
      ['Hans', 'En je neef uit Bedum?'],
      'Tweede! Hij kwam me feliciteren en vroeg wat het geheim was. Ik zei: "Je moet bij iemand achterom lopen."', k(
        ['Je hebt gewonnen!', ['Eerste prijs! Er was een beker, maar die heb ik in de bus laten liggen. Manny drinkt er nu thee uit.']],
        ['En, heb je gevierd?', ['Ik ben op het podium in slaap gevallen. Ze dachten dat ik ontroerd was. Dat was ik ook.']]),
      'Ik heb iemand aangenomen, voor de nachten. De moeder van Samir. Ze is om drie uur wakkerder dan ik om twaalf uur. Hans, ik heb vannacht zes uur geslapen! Ik heb gedroomd! Van kleuren!', k(
        ['Je ziet er goed uit', ['Dank je. Ik zie jou nu ook voor het eerst scherp. Je hebt een baard! Hier, een deel van het prijzengeld. Het was ook jouw brood.'], { munt: 40, blij: 8, weet: 'Hij won de eerste prijs met jouw brood.' }])],
  ],
  // juf Marloes: het project over vroeger
  marloes: [
    ['Hans, ik heb een probleem en jij hebt een tuin. Mijn klas moet een project doen over vroeger. En ze vinden vroeger saai.', k(
      ['Vroeger wás ook saai', ['Precies wat Sem zei. Hij vroeg of er toen al wifi was. Ik zei nee. Toen vroeg hij hoe ze dan wisten dat het vroeger was.']],
      ['Hoe kan ik helpen?', ['Met modder. Jouw tuin ligt op de wierde. Onder je bonen zit vijfentwintighonderd jaar aan mensen.']]),
      ['Hans', 'Onder mijn bonen? Echt?'],
      'Scherven, botjes, misschien een kam. Mensen gooiden toen alles in de tuin. Dat doen jullie hier nog steeds, zie ik.', k(
        ['Laat ze maar graven', ['Meen je dat? Elf kinderen met schepjes? Je bent moediger dan je eruitziet. Ik zeg dat ze van de wortels af moeten blijven.'], zet('project', 'graven', { weet: 'Haar klas mocht bij jou in de tuin naar scherven zoeken.' })],
        ['Laat Henk vertellen', ['Henk? Voor de klas? Over vroeger? Hans, dat is óf een ramp óf geniaal. Ik zet een glas water klaar en een brandblusser.'], zet('project', 'henk', { weet: 'Jij bedacht dat Henk in de klas moest vertellen.' })])],
    [koos('project', 'henk', [
      'Henk is geweest. Hij kwam binnen en zei: "Vroeger was alles beter." Toen stak Samir zijn vinger op en vroeg: "Ook de tandarts?"',
      'Het was even stil. En toen heeft hij een uur verteld. Over ijs op de sloten, en over zijn opa die nooit iets zei. Je hoorde een speld vallen. Dat was die van Sem.'], [
      'Ze hebben gegraven! Drie scherven, een roestige sleutel en een plastic dinosaurus. Over die laatste hebben we heel lang gediscussieerd.',
      'En toen stond Henk opeens aan de rand van de kuil. Hij wilde gaan mopperen. Maar hij zag een scherf en zei: "Dat is van een melkkan. Zo een had mijn oma." En toen vertelde hij een uur.']),
      ['Hans', 'Henk, voor een groep kinderen?'],
      'Hij kwam de dag erna weer, "omdat hij iets vergeten was te zeggen". Hij heeft nu een eigen stoeltje. Het is te laag, maar hij wil geen ander.', k(
        ['Hij is eenzaam, denk ik', ['Dat denk ik ook. De kinderen niet. Die denken dat hij gewoon bij de school hoort, net als de kapstok.'], { blij: 3 }],
        ['Pas op voor zijn folders', ['Hij had er een meegenomen. De kinderen hebben er vliegtuigjes van gevouwen. Hij heeft gewonnen, met een van zichzelf.'], { blij: 3 }]),
      'We gaan er een toneelstuk van maken, over het dorp. We zoeken nog een boom. En een schaap. Wat wil jij zijn?', k(
        ['De boom', ['Mooi. Je hebt geen tekst. Je moet alleen heel lang stilstaan en doen alsof je ergens over nadenkt. Dat kun je al.'], zet('rol', 'boom')],
        ['Het schaap', ['Dan moet je op het juiste moment "bè" zeggen. Dommelstra wilde die rol ook, maar hij miste steeds zijn beurt.'], zet('rol', 'schaap')])],
    ['Hans! Het toneelstuk! De zaal zat vol. Er stonden zelfs mensen in de gang. En jij was echt een heel goede…',
      koos('rol', 'schaap', ['...schaap! Die "bè" in de stilte! Anita lag dubbel. En er liep een echt schaap mee naar huis.'], ['...boom! Er is een kind in je geklommen en je bleef gewoon staan. Er kwam zelfs een applausje, speciaal voor de boom.']),
      ['Hans', 'Ik was zenuwachtiger dan de kinderen. Hoe vond jij het?'],
      'Bij het einde zeiden ze allemaal één zin. "Mijn familie kwam met de boot." "Mijn familie kwam met het vliegtuig." En Sem zei: "Mijn familie was er al, maar we schoven een stukje op."', k(
        ['Heb jij dat geschreven?', ['Nee! Dat was van de kinderen zelf. Ik zat achter het gordijn en ik kon mijn eigen briefjes niet meer lezen.']],
        ['En wat deed Henk?', ['Henk stond op. Ik hield mijn hart vast. En toen riep hij: "Mijn familie kwam op de fiets!" De zaal ging los, Hans. De pastoor floot op zijn vingers.']]),
      'Ik dacht weleens: wat doe ik hier, met een klas van niks in een dorp van niks. Dat denk ik niet meer.', k(
        ['Je doet hier heel veel', ['Dank je. Hier, van de klas. Een tekening van jou. En dertig munten van de limonade. Je mag kiezen waar je hem ophangt, zolang het op ooghoogte is.'], { munt: 30, blij: 8, weet: 'Je speelde mee in het toneelstuk van de school.' }])],
  ],
};

// ---------- vragen van Hans; elke vraag kan één keer ----------
export const VRAGEN = {
  kwame: [
    ['Ben je nooit bang, zo hoog?', ['Elke ochtend, de eerste drie treden. Daarna is het alleen nog maar uitzicht. Wie nooit bang is, laat dingen vallen.', ['Hans', 'Ik word al duizelig van een keukentrap.'], 'Kom een keer mee. Ik hou je vast, de pastoor houdt mij vast, en Anita kijkt of we allemaal een sjaal om hebben.']],
    ['Mis je Accra?', ['Ik mis de geluiden. Daar is altijd iemand aan het zingen, verkopen of ruziemaken. Hier hoorde ik de eerste nacht alleen mijn eigen oren.', ['Hans', 'En nu?'], 'Nu hoor ik Henk mopperen, Manny drummen en jouw kippen vergaderen. Het begint ergens op te lijken.']],
    ['Heb je familie hier?', ['Mijn zus woont in Utrecht. Ze heeft drie dochters die me "oom Lijm" noemen. Ik maak namelijk alles wat ze stukmaken.', 'Ze komen binnenkort logeren. Ik heb de smederij al kinderveilig gemaakt. Nu kan ik er zelf bijna niet meer in.']],
    ['Wat is het mooiste wat je maakte?', ['Een wiegje. Uit een kerkbank van driehonderd jaar oud. Voor mijn jongste nichtje. Er sliep dus eerst drie eeuwen lang iemand op, en nu pas ligt er iemand goed.']],
    ['Wat vind je echt van Henk?', ['Eerlijk? Hij is de enige hier die nooit doet alsof. Hij is gewoon elke dag openlijk vervelend.', ['Hans', 'Dat klinkt bijna als een compliment.'], 'Als ik een dag niet kom, staat hij op de dijk te kijken waar ik blijf. Dat doet hij dan zogenaamd voor de schapen.']],
  ],
  henk: [
    ['Hoe heet je kat eigenlijk?', ['Die heeft geen naam. Het is een kat. Als hij binnen moet komen, roep ik: "Prinses."', ['Hans', 'Dus hij heet Prinses.'], 'Dat zeg ik niet! En het is een kater. Daar praten we thuis niet over.']],
    ['Wat zing je op de trekker?', ['Ik zing niet. Dat is de motor. Die zingt toevallig ABBA.', ['Hans', 'De motor zong gisteren "Dancing Queen".'], 'Het is een Zweedse motor.']],
    ['Heb je weleens iemand gemist?', ['Wat is dat nou weer voor een vraag? Nee. Ja. Mijn hond, Bello. Die luisterde tenminste.', 'Hij is zestien geworden. Hij mocht op de trekker, vooraan. En nou ophouden, ik moet nog zaaien.']],
    ['Hoe ziet jouw dag eruit?', ['Vijf uur op, koeien, koffie, mopperen, koffie, land, mopperen, soep. En dan een ommetje om te kijken of iedereen zich gedraagt.', ['Hans', 'En, gedraagt iedereen zich?'], 'Nee. Gelukkig niet. Wat moet ik anders de hele middag?']],
    ['Leer me iets over aardappels', ['Een aardappel moet je niet verwennen. Niet te veel water, niet te veel praten. Je zet hem in het donker en je hebt geduld.', ['Hans', 'Zo ben jij zelf ook opgevoed, hè?'], 'Hm. En er is toch ook iets van gekomen.']],
  ],
  pastoor: [
    ['Twijfelt u weleens?', ['Elke dinsdag. Op maandag ben ik te moe en vanaf woensdag heb ik weer hoop.', ['Hans', 'En wat doet u dan op dinsdag?'], 'Dan ga ik bij Anita koffie drinken. Zij twijfelt nooit, en ze heeft cake. Daar knapt een mens van op.']],
    ['Waarom kleedt u zich zo rood?', ['Dan zien ze me aankomen! Dat vinden mensen prettig. Dan hebben ze de tijd om iets op te ruimen of zich te verstoppen.']],
    ['Wat vindt u van Robin?', ['Niet verder vertellen? Ik ben dol op die jongen. Hij staat in de regen voor iets waar hij in gelooft. Vroeger noemden we dat een heilige.', 'Alleen hadden die geen megafoon. God zij dank.']],
    ['Kunt u iets anders dan bidden?', ['Ik maak een heel goede balkenbrij. En ik kan op mijn handen lopen. Sinds mijn vijftigste doe ik dat alleen nog in de sacristie.', ['Hans', 'Op uw handen? In dat gewaad?'], 'Daarom doe ik dus altijd de deur op slot.']],
    ['Hoe is Brabant?', ['Daar gaat alles vanzelf. Je zegt "hallo" en je zit al aan tafel. Hier duurde het vier jaar voor ik een stoel kreeg.', 'Maar weet je? Van die stoel ben ik nooit meer af gekomen. Groningers nodigen je maar één keer uit, en dan is het voor altijd.']],
  ],
  politicus: [
    ['Wat droom je eigenlijk?', ['Van een vergadering waar iedereen het eens is. En dan word ik wakker van iemand die zegt: "Punt van orde!"', ['Hans', 'Wie was dat dan?'], 'Ik zelf. Dat gebeurt best vaak.']],
    ['Heb je hobby\'s?', ['Ik verzamel paperclips. Ik heb er elfduizend. Allemaal gewone. Er was er een keer een met een kleurtje. Die heb ik teruggegeven.']],
    ['Mis je Garnwerd?', ['Heel erg. Het is vier kilometer, Hans. Op een heldere dag zie ik het liggen. Dan zwaai ik.', ['Hans', 'Je kunt er toch gewoon heen?'], 'Dan is het vast veranderd. Nee. Laten we het zo houden.']],
    ['Ben je weleens verliefd?', ['Eén keer. Op een notuliste. Ze schreef alles op wat ik zei. Dat had nog nooit iemand gedaan.', 'Ze is overgeplaatst naar Delfzijl. In de laatste notulen stond: "De heer Dommelstra zucht." Ik heb ze ingelijst.']],
    ['Hoe word ik raadslid?', ['Je gaat op een stoel zitten en je blijft zitten. Na een jaar of drie denkt iedereen dat het jouw stoel is.', 'Een beetje zoals een kat dat doet. Die zouden trouwens uitstekende raadsleden zijn.']],
  ],
  activist: [
    ['Waarom doe je dit allemaal?', ['Mijn oma stond vroeger ook op een plein. Voor een speeltuin. Ze waren met zijn drieën, en het regende.', ['Hans', 'En is die speeltuin er gekomen?'], 'Ik heb er leren schommelen. Dus als iemand vraagt of het helpt, dan denk ik altijd aan die schommel.']],
    ['Ben je weleens moe?', ['Best vaak. Dan ga ik in het bushokje zitten, het bushokje dat er nog staat. Er komt bijna nooit een bus. Heerlijk.']],
    ['Wat eet je het liefst?', ['Officieel linzen. Oké. En kaassoufflés. Van de snackbar in Winsum. Zeg het tegen niemand, dan krijg jij de volgende keer een hap.']],
    ['Heb je weleens ongelijk gehad?', ['Drie keer. Een keer over een molen, een keer over een geit, en een keer over een meisje dat Femke heette.', ['Hans', 'Wat was er met die geit?'], 'Die wilde helemaal niet bevrijd worden. Hij liep gewoon weer terug, en hij deed het hek achter zich dicht.']],
    ['Hoe schilder je zo\'n bord?', ['Eerst de letters tellen, dan pas verven. Dat heb ik geleerd nadat ik een dag had rondgelopen met "RED DE BIJE".', 'Voor de N was geen plek meer. Er kwamen toch elf mensen helpen. Ze dachten dat het Gronings was.']],
  ],
  wong: [
    ['Hoe hebt u uw vrouw ontmoet?', ['In een lift, in Rotterdam. Hij bleef steken. Ik had een zak loempia\'s bij me. Na twee uur waren ze op en waren wij verliefd.', ['Hans', 'En toen kwam de monteur?'], 'Die hebben we gezegd dat hij rustig aan mocht doen.']],
    ['Wat is het gekste verzoek ooit?', ['Een taart. Van bami. Met kaarsjes. Voor de kat van Henk, maar dat mocht ik niet weten. Er stond "Prinses" op.']],
    ['Mist u Rotterdam?', ['Ik mis de haven. Dat er altijd iets aankomt. Hier komt er niks aan, maar als er iets komt, dan zwaait het hele dorp.', 'Dat is eigenlijk precies hetzelfde gevoel. Alleen met minder containers.']],
    ['Kunt u mij leren koken?', ['Les één. Proeven. Les twee. Nog eens proeven. Les drie. Je vrouw laten proeven en dan haar gezicht goed bekijken.', ['Hans', 'En les vier?'], 'Een goede bezorger zoeken.']],
    ['Wat stond er in uw eigen koekje?', ['Ik kreeg er ooit een van mijn vrouw. Zelf geschreven. "Je hebt je sleutels vergeten." Ik lachte, liep naar buiten en toen viel de deur dicht.']],
  ],
  anita: [
    ['Wat zie je zoal door dat raam?', ['Niks bijzonders, lieverd. Alleen dat jij dinsdag om tien over elf koekjes at en ze daarna weer onder in de kast hebt gelegd.', ['Hans', 'Dat is wel heel precies.'], 'Ik heb nieuwe glazen. En je gordijnen zijn dun.']],
    ['Vertel eens over je mannen', ['Piet kon dansen en niet koken. Jan kon koken en niet dansen. Als ik ze samen had gehad, was ik nooit de deur uit gekomen.', 'Ik was met allebei gelukkig. Dat kan, hoor. Een hart is geen parkeerplaats. Er kan altijd nog iemand bij.']],
    ['Hoeveel sokken heb je gebreid?', ['Drieduizend vierhonderd. Allemaal in paren. Behalve die van Manny, die wilde er drie. Voor als er een moe is.']],
    ['Ben je weleens alleen?', ['Op zondagavond een beetje. Dan bak ik iets te veel, en dan moet ik het wel wegbrengen.', ['Hans', 'Dus daarom krijg ik altijd op maandag cake.'], 'Je bent slimmer dan je haar doet vermoeden, lieverd.']],
  ],
  manny: [
    ['Wat doe je de hele dag?', ['Ik begin met liggen. En dan kijk ik hoe het loopt. Meestal loopt het niet, en dan blijf ik liggen.']],
    ['Heb je weleens haast gehad?', ['Eén keer. Ik dacht dat er iets aanbrandde. Maar het was gewoon een heel mooie zonsondergang.', ['Hans', 'En toen?'], 'Toen ben ik blijven staan. En toen brandde er echt iets aan.']],
    ['Wat vind je van Henk?', ['Henk is oké, man. Die heeft gewoon een heel hard volume en geen knop. Als je ver genoeg weg gaat staan, is het best een mooi liedje.']],
    ['Waarom kijk je naar die vis?', ['Bij Wong? Burgemeester? Hij snapt het, man. Hij gaat de hele dag nergens heen, en toch zwemt hij door.', 'Soms knikt hij naar me. Dan bestel ik nog een loempia. Uit respect.']],
  ],
  sem: [
    ['Wat wil je later worden?', ['Profvoetballer. Of kabouter. Een kabouter die op voetbal zit, dan hoef ik niet te kiezen.', ['Hans', 'Dan kun je wel onder iedereen door.'], 'Precies! Niemand verwacht dat. Bam. Goal.']],
    ['Is Henk een goede keeper?', ['Hij is heel slecht. Maar hij springt wel! Gisteren sprong hij naar links en toen ging de bal naar rechts. Toen riep hij dat de bal buitenspel stond.']],
    ['Heb je een tip voor mijn tuin?', ['Ja. Een waterglijbaan. Van het dak zo in de regenton. Samir heeft het al uitgerekend. Je hebt alleen groene zeep nodig en je moeder mag niet kijken.']],
    ['Wat heb je op school geleerd?', ['Dat de aarde om de zon draait. En dat je niet op je stoel mag draaien. Dat vind ik niet eerlijk tegenover de aarde.']],
  ],
  patricia: [
    ['Wat zie je door je verrekijker?', ['Vogels, Hans. Grote vogels. In een houthakkershemd. Eentje staat er elke ochtend in zijn onderbroek naar de tomaten te kijken.', ['Hans', 'Dat is om te kijken of ze water nodig hebben!'], 'Dat zei ik ook tegen mijn man. "Kijk, hij controleert zijn water."']],
    ['Mis je de zee?', ['Heel erg. Hier heb je alleen wind. Dat is de zee zonder het leuke gedeelte.', 'Soms zet ik een schelp tegen mijn oor. Dan hoor ik golven, en dan hoor ik mijn man vragen wat we eten.']],
    ['Klopt het dat je om films huilt?', ['Wie zegt dat? Alleen als er een hond in zit. Er was er een die op het station bleef wachten. Tien jaar! Ik kreeg mijn wimpers er niet meer op.']],
    ['Kun je mij iets leren?', ['Ik kan jou van alles leren, buurman. Maar we beginnen met staan. Rug recht, borst vooruit. Zo. En nu niet lachen.', ['Hans', 'En wat leer ik hiervan?'], 'Hoe je eruitziet als je wél in de spiegel hebt gekeken.']],
  ],
  joost: [
    ['Hoe is het om drie uur \'s nachts?', ['Heel stil. Alleen ik, de oven en de kat van Henk. We zeggen alle drie niks. Het zijn mijn beste gesprekken.']],
    ['Wat is je best verkochte brood?', ['Bruin, gesneden. Al vijftien jaar. En baklava op zaterdag. Henk koopt er zes "voor een ander" en eet ze op achter de container.', ['Hans', 'Hoe weet je dat?'], 'Er liggen kruimels. En hij zwaait als ik kijk, met zijn mond vol.']],
    ['Val je weleens in slaap?', ['Eén keer in het deeg. Met mijn gezicht. Dat brood is verkocht als "De Denker". Er was veel vraag naar, maar ik kreeg de neus niet nog een keer zo mooi.']],
    ['Heb je een baktip voor me?', ['Niet kijken. Mensen doen de oven steeds open om te kijken. Een brood is net een kind op de wc. Als je steeds klopt, komt er niks.']],
  ],
  marloes: [
    ['Wat was de gekste vraag ooit?', ['Of vissen weleens dorst hebben. Ik heb er drie dagen over gelezen. Ik weet nu te veel over vissen en ik kan er met niemand over praten.', ['Hans', 'En, hebben ze dorst?'], 'In zee wel. Zie je? Nu weet jij het ook. Dat lucht op.']],
    ['Waarom geef je les?', ['Er was vroeger één juf die zei: "Jij stelt te veel vragen, Marloes." Toen dacht ik: dan word ik juf, en dan mag het.']],
    ['Mis je Leeuwarden?', ['Alleen de scheve toren. Verder heb ik hier alles: een school, een dorp, en Henk als oefenmateriaal.']],
    ['Wat voor cijfer krijg ik?', ['Voor je tuin een acht. Voor gezelligheid een negen. En voor je handschrift, op die briefjes op je koelkast, een drie.', ['Hans', 'Hoe weet jij wat er op mijn koelkast hangt?'], 'Je keukenraam is op ooghoogte. Voor een juf op de fiets.']],
  ],
};
