// Wat elke vaardigheid je op ster 3, 6 en 9 oplevert, zoals het scherm Vaardigheden het laat zien.
// img = plaatje: een ding uit de rugzak (item:), iemand uit het dorp (wie:) of een pictogram (ic:).
// werk = wat het meest telt voor de volgende ster: [handeling, enkelvoud, meervoud]
export const MIJL = {
  tuin: { werk: ['harvest', 'keer oogsten'], ook: 'Schoffelen, zaaien, water geven en wieden tellen ook mee.', stap: [
    { naam: 'Reuzengroente', tekst: 'Laat iets rijps staan en het groeit elke nacht door. Maar er knaagt iets aan.', img: 'item:pompoen' },
    { naam: 'Je eigen ras', tekst: 'Kruis twee planten tot een nieuwe groente.', img: 'item:mais' },
    { naam: 'De grootste van Ezinge', tekst: 'Een wedstrijd tegen boer Henk. Hij speelt vals.', img: 'wie:Henk' }] },
  koken: { werk: ['cook', 'keer koken'], ook: 'Eten telt ook een beetje mee.', stap: [
    { naam: 'Een kruid erbij', tekst: 'Kies zelf een kruid. Het wordt briljant of vies.', img: 'item:spinazie' },
    { naam: 'Eters aan tafel', tekst: 'Twee pannen tegelijk op het vuur.', img: 'ic:recipes' },
    { naam: 'Duel met meneer Wong', tekst: 'Win je, dan komt jouw gerecht op zijn kaart.', img: 'wie:Wong' }] },
  huis: { werk: ['laundry', 'keer de was doen'], ook: 'Afwassen, stofzuigen en alle andere klusjes in huis tellen ook mee.', stap: [
    { naam: 'Sporen wissen', tekst: 'Sabine videobelt. Je hebt één minuut om alles weg te werken.', img: 'wie:Sabine' },
    { naam: 'Sporen lezen', tekst: 'Zoek uit wie er in je huis is geweest.', img: 'ic:loep' },
    { naam: 'Een vals spoor', tekst: 'Leg zelf een spoor, zodat iemand anders de schuld krijgt.', img: 'ic:secrets' }] },
  dieren: { werk: ['feed', 'keer de kippen voeren'], ook: 'Aaien en eieren rapen tellen ook mee.', stap: [
    { naam: 'De vos', tekst: 'Hij komt elke nacht dichterbij. Zet je een val, of maak je hem tam?', img: 'wie:Kippen' },
    { naam: 'Kuikens fokken', tekst: 'Ze lijken op hun ouders: dapper, snel of goud.', img: 'item:ei' },
    { naam: 'Een dier dat je vertrouwt', tekst: 'Het grijpt de inbreker voor je.', img: 'ic:hen' }] },
  buurt: { werk: ['order', 'briefjes van het prikbord'], ook: 'Spullen verkopen telt ook een beetje mee.', stap: [
    { naam: 'Kies een kant', tekst: 'Buren vragen je iets geheims. Help je de een, dan onthoudt de ander dat.', img: 'wie:Henk' },
    { naam: 'Ze staan bij je in het krijt', tekst: 'Bij brand of een inval komen de buren je helpen.', img: 'ic:people' },
    { naam: 'Jij beslist', tekst: 'Jij maakt een einde aan een ruzie in het dorp.', img: 'wie:Kwame' }] },
};
