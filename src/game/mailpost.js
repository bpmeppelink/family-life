// De mailtjes van Frans. Hij is huisman en heeft geen baan, maar zijn oude kantoor in Zwolle kan niet zonder hem: de baas vergeet steeds dat hij weg is.
// opts: l = antwoord van Frans, r = reactie terug, m = gezicht erbij (gewoon, blij, boos), p = punten (2 = raak, 1 = kan ermee door, 0 = au)
// Elke lijst loopt op volgorde door, dag na dag: zo zijn de mailtjes van Henk en Ans kleine vervolgverhalen.
const o = (l, m, p, r) => ({ l, m, p, r });
export const WIE = {
  baas: { van: 'Je oude baas', adres: 'debaas@kantoor.nl', weg: 'Mijn mail weggegooid? Dat deed je hier ook altijd al, Frans.' },
  henk: { van: 'Henk van kantoor', adres: 'henk@kantoor.nl', weg: 'Eerst mijn boterham weg, en nu ook nog mijn mail!' },
  ans: { van: 'Ans van kantoor', adres: 'ans@kantoor.nl', weg: 'Je hebt mijn mail weggegooid, Frans! Ik had er nog wel hartjes bij gezet.' },
};
export const POST = {
  baas: [
    { sub: 'Waar blijft je verslag?', t: 'Frans, waar blijft je verslag? Ik wacht er al sinds dinsdag op. Of werk jij hier soms niet meer? Niemand vertelt mij iets.', opts: [
      o('Klopt, ik ben nu huisman. Probeer Ans eens.', 'blij', 2, 'Huisman! Dat verklaart die lege stoel. Dank je, Frans.'),
      o('Je was op mijn afscheid, baas.', 'boos', 0, 'Was dat een afscheid? Ik dacht dat er gewoon taart was!'),
      o('Een kip heeft het opgegeten.', 'gewoon', 1, 'Dat zei je vroeger ook altijd. Toen had je nog niet eens kippen.')] },
    { sub: 'Vergadering', t: 'Morgen vergaderen we van negen tot vijf over minder vergaderen. Jij werkt hier niet meer, maar je stoel staat er nog. Kom je?', opts: [
      o('Kan dit ook in een mailtje?', 'gewoon', 1, 'Dat bespreken we morgen, bij punt veertien.'),
      o('Nee, maar mijn tip is: haal de stoelen weg.', 'blij', 2, 'Staand vergaderen! We waren om tien over negen klaar.'),
      o('Ik heb het druk met de was.', 'boos', 0, 'Van negen tot vijf? Hoeveel sokken heb jij, Frans?')] },
    { sub: 'Rare geluiden', t: 'Ik belde je gisteren even over de printer en hoorde de hele tijd getok. Heb jij een nieuwe baan bij de kippen, Frans?', opts: [
      o('Nee hoor, dat was de verbinding.', 'boos', 0, 'De verbinding legde volgens mij een ei, Frans.'),
      o('Dat was Henny, mijn nieuwe baas.', 'gewoon', 1, 'Is ze streng? Ik zoek nog tips.'),
      o('Klopt! Wil je een doosje verse eieren?', 'blij', 2, 'Doe maar tien. Dan heb ik verder niets gehoord.')] },
    { sub: 'Je oude stropdas', t: 'Je stropdas hangt hier nog aan de kapstok. Kom je hem halen, of kom je gewoon terug?', opts: [
      o('Geef hem aan Henk. Ik draag nu een schort.', 'blij', 2, 'Henk is er blij mee. Een schort... staat dat mij ook?'),
      o('Gooi dat ding maar weg.', 'boos', 0, 'Weggooien? Die kreeg je van mij, Frans!'),
      o('Stuur maar op, voor de vogelverschrikker.', 'gewoon', 1, 'Dan is er in Ezinge tenminste iemand netjes gekleed.')] },
    { sub: 'Een compliment', t: 'Frans, je hebt hier altijd goed gewerkt. Ik zeg dat nu pas, omdat ik op een cursus zit en dit mijn huiswerk is.', opts: [
      o('Krijg ik dan nog wat salaris na?', 'boos', 0, 'Daar ging de cursus niet over.'),
      o('Dank je wel, daar word ik blij van.', 'blij', 2, 'Ik ook, merk ik. Dat stond niet in het lesboek.'),
      o('Jij doet het ook heel goed, baas.', 'gewoon', 1, 'Dat weet ik. Maar ik schrijf het toch even op.')] },
  ],
  henk: [
    { sub: 'Mijn boterham is weg', t: 'Wie heeft mijn boterham uit de koelkast gepakt? Hij was met kaas en mijn naam stond erop. Weet jij hier iets van?', opts: [
      o('Het is maar een boterham, Henk.', 'boos', 0, 'Voor jou misschien. Ik had hem in driehoekjes gesneden!'),
      o('Ik ben er niet meer bij, maar ik leef mee.', 'blij', 2, 'Dank je. Jij bent de eerste die dit serieus neemt.'),
      o('Was het oude of jonge kaas?', 'gewoon', 1, 'Oude. En waarom wil je dat zo graag weten, Frans?')] },
    { sub: 'Het onderzoek', t: 'Er is weer een boterham weg. Ik heb nu meel op de vloer gestrooid, zodat ik de voetstappen van de dader kan zien.', opts: [
      o('Slim! Loop er zelf wel omheen.', 'blij', 2, 'Goed dat je het zegt. Dit waren dus mijn eigen schoenen.'),
      o('Heb je het al aan Ans gevraagd?', 'gewoon', 1, 'Ans zegt dat ze alleen taart eet. Dat klopt wel.'),
      o('Misschien heb je hem zelf opgegeten.', 'boos', 0, 'Dat zei mijn moeder ook al. Het is niet waar!')] },
    { sub: 'Een spoor van kruimels', t: 'Ik heb kaaskruimels gevonden! Ze lopen van de koelkast tot aan de kamer van de baas. Wat moet ik nu doen?', opts: [
      o('Maak er eerst een foto van.', 'gewoon', 1, 'Gelukt. Mijn duim zit ervoor, maar het is bewijs.'),
      o('Niets, straks ben je je baan kwijt.', 'boos', 0, 'Dus jij kiest zijn kant. Dat onthoud ik, Frans.'),
      o('Doe morgen sambal op je boterham.', 'blij', 2, 'Frans, je bent een genie. Ik koop meteen een pot.')] },
    { sub: 'De sambal is op', t: 'Het is gelukt! De boterham met sambal is weg, en de baas drinkt al de hele ochtend water uit de bloemenvaas.', opts: [
      o('Praat nu rustig met hem.', 'blij', 2, 'Gedaan. Hij kreeg tranen in zijn ogen. Van de sambal, denk ik.'),
      o('Breng hem maar een glas melk.', 'gewoon', 1, 'Vooruit. Maar het is wel mijn melk.'),
      o('Ik weet nergens van, hoor.', 'boos', 0, 'Het was jouw idee, Frans! Ik heb je mail nog.')] },
    { sub: 'Zaak opgelost', t: 'De baas heeft sorry gezegd. Ik krijg nu elke vrijdag een boterham van hem. Zonder jou was dit nooit gelukt!', opts: [
      o('Graag gedaan, Henk. Eet smakelijk!', 'blij', 2, 'Dank je. Hij snijdt ze zelfs in driehoekjes.'),
      o('Pas maar op voor sambal.', 'boos', 0, 'Nu durf ik er niet meer in te bijten, Frans!'),
      o('Krijg ik ook een beloning?', 'gewoon', 1, 'Een halve boterham. Hij zit al in de post.')] },
  ],
  ans: [
    { sub: 'Er is taart!', t: 'Er is taart op kantoor, want de plant bij de ingang bestaat vijf jaar. Jij gaf hem altijd water. Kom je ook een stukje eten?', opts: [
      o('Leuk! Bewaar je een punt voor mij?', 'blij', 2, 'Natuurlijk, de grootste. Ik verstop hem achter de plant.'),
      o('Geef mijn stuk maar aan Henk.', 'gewoon', 1, 'Wat lief. Dat kan hij wel gebruiken, met die boterham.'),
      o('Alweer taart? Dat is de derde keer.', 'boos', 0, 'De vierde, Frans. En jij hebt nog nooit afgewassen.')] },
    { sub: 'Een kaart voor Henk', t: 'Henk is zo verdrietig om zijn boterhammen. Ik laat een kaart rondgaan. Wat zal ik er namens jou op zetten?', opts: [
      o('Zet er maar "groeten van Frans" op.', 'gewoon', 1, 'Kort, maar goed. Ik teken er een bloemetje bij.'),
      o('Een kaart voor een boterham?', 'boos', 0, 'Het gaat om het gebaar, Frans!'),
      o('"Sterkte. Er komt weer een boterham."', 'blij', 2, 'Wat mooi. Ik moest zelf ook even slikken.')] },
    { sub: 'Jouw foto', t: 'Ik maak een muur met foto\'s van iedereen die hier ooit werkte. Van jou heb ik er maar een, met een kip voor je gezicht.', opts: [
      o('Neem die maar, dat is mijn beste kant.', 'blij', 2, 'Geregeld! De kip krijgt ook een naambordje.'),
      o('Ik stuur je vandaag een betere.', 'gewoon', 1, 'Graag. Zonder stro in je haar, als dat lukt.'),
      o('Ik hoef niet op die muur.', 'boos', 0, 'Dan hang ik een leeg lijstje op. Dat staat pas zielig.')] },
    { sub: 'Muziek op het feest', t: 'Vrijdag is het kantoorfeest en ik zoek nog muziek. Klopt het dat jij een schuur vol instrumenten hebt?', opts: [
      o('Dat klopt, maar ik ben erg duur.', 'boos', 0, 'Ik wilde je met taart betalen. Laat dan maar.'),
      o('Klopt! Ik kom graag iets spelen.', 'blij', 2, 'Geweldig! De baas vraagt of het ook zachtjes kan.'),
      o('Ik stuur je een lijst met liedjes.', 'gewoon', 1, 'Ook goed, als er maar een polonaise op staat.')] },
    { sub: 'Iets met groente', t: 'Ik wil iets bakken met groente, want ik eet volgens de dokter te veel taart. Heb jij een recept uit je moestuin?', opts: [
      o('Een rauwe wortel. Klaar.', 'boos', 0, 'Dat is geen recept, Frans. Dat is straf.'),
      o('Worteltaart! Gezond, en toch taart.', 'blij', 2, 'Frans, jij begrijpt mij beter dan mijn dokter.'),
      o('Ik heb nog wel een soeprecept.', 'gewoon', 1, 'Soep kan ook. Past daar slagroom op?')] },
  ],
  nep: [
    { pic: 'prins', van: 'Prins van Verweggië', adres: 'prins@echt-goud.biz', sub: 'U krijgt een miljoen', t: 'Geachte heer Frans, ik geef u een miljoen. Stuur mij eerst even 50 euro, want ik kan de postzegel niet betalen.', weg: 'Goed gezien! Een echte prins betaalt zijn eigen postzegels.', opts: [
      o('Wat aardig! Hoe kan ik betalen?', 'nep', 0, 'Oei, daar gaat je geld! De prins koopt er een nieuwe snor van.'),
      o('Stuur eerst een foto van het goud.', 'nep', 0, 'Je krijgt een foto van een aardappel in folie. En nu mailt hij elke dag.')] },
    { pic: 'prijs', van: 'Win Win Win', adres: 'jippie@win-win-win.win', sub: 'U HEBT GEWONNEN!!!', t: 'Gefeliciteerd! U bent onze miljoenste bezoeker. Klik binnen tien seconden en ontvang een verrassing!', weg: 'Goed zo! Je deed nergens aan mee, dus je kunt ook niets winnen.', opts: [
      o('Hoera! Stuur maar op!', 'nep', 0, 'De verrassing is dat je nu honderd mailtjes per dag krijgt.'),
      o('Ben ik echt de miljoenste?', 'nep', 0, 'Volgens hen wel. Net als alle mensen voor jou.')] },
    { pic: 'bank', van: 'Uw bank (echt waar)', adres: 'echtebank@hotmeel.nep', sub: 'Uw pas is stuk', t: 'Uw pas doet het niet meer. Mail ons snel uw pincode, dan maken wij hem weer. Dit is geen oplichterij.', weg: 'Heel verstandig. Een bank vraagt nooit om je pincode.', opts: [
      o('Natuurlijk, mijn pincode is...', 'nep', 0, 'Stop! Een bank vraagt nooit om je pincode. Dit is oplichterij.'),
      o('Welke bank zijn jullie eigenlijk?', 'nep', 0, '"Die met dat logo", schrijven ze terug. Weggooien was slimmer.')] },
    { pic: 'maaier', van: 'Grasmaaier Gigant', adres: 'actie@grasmaaier-gigant.nep', sub: 'DRIE HALEN, TWEE BETALEN', t: 'Alleen vandaag: drie grasmaaiers voor de prijs van twee! Ook handig als u maar een klein grasveld hebt.', weg: 'Goed zo! Je hebt er al een, en die doet het prima.', opts: [
      o('Doe mij er maar drie!', 'nep', 0, 'Oei, waar laat je drie grasmaaiers? Gelukkig kun je nog afzeggen.'),
      o('Hebben jullie ook een halve?', 'nep', 0, 'Nee, maar je krijgt nu wel elke week een folder van negentig bladzijden.')] },
    { pic: 'prins', van: 'Weer uw prins', adres: 'prins2@echt-goud.biz', sub: 'Ik zit vast', t: 'Geachte heer Frans, ik zit vast op een vliegveld en ben mijn kroon kwijt. Kunt u mij 100 euro lenen? U krijgt een kameel terug.', weg: 'Goed zo! Zijn kroon stond gewoon op zijn hoofd.', opts: [
      o('Welke kleur heeft de kameel?', 'nep', 0, 'Alle kleuren, schrijft hij. Dat had je kunnen weten.'),
      o('Ach, arme prins. Ik maak het over.', 'nep', 0, 'Oei! De prins zit niet vast. Hij zit in een restaurant.')] },
  ],
};
