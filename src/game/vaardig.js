// Wat het scherm Vaardigheden per vaardigheid vertelt. nu(l) = wat je er met l sterren aan hebt (null = nog niets).
// werk = wat het meest telt voor de volgende ster: [handeling, tekst]. img = item: uit de rugzak, wie: uit het dorp, ic: pictogram.
// stap = nieuwe dingen die je op een ster vrijspeelt: { at: 3, naam, tekst, img }. Zet er alleen iets in wat al in het spel zit;
// zolang er niets in staat, tonen de kaarten het gewone voordeel.
export const MIJL = {
  tuin: { werk: ['harvest', 'keer oogsten'], ook: 'Schoffelen, zaaien, water geven en wieden tellen ook mee.', naam: 'Dubbele oogst', img: 'item:wortel', stap: [
    { at: 3, naam: 'Reuzengroente', tekst: 'Laat iets rijps staan en het groeit elke nacht door. Maar er knaagt iets aan.', uitleg: 'Laat een rijpe groente een nacht staan, dan groeit hij door. Aan de sporen in de aarde zie je wie eraan wil knagen.', img: 'item:pompoen' },
    { at: 6, naam: 'Je eigen ras', tekst: 'Kruis in je rugzak twee groenten tot een nieuwe. Niemand weet wat eruit komt.', uitleg: 'Kies een groente in je rugzak en tik op Kruisen. De eerste groente geeft de vorm, de tweede de kleur.', img: 'item:radijs' },
    { at: 9, naam: 'De grootste van Ezinge', tekst: 'Een wedstrijd tegen boer Henk. Hij speelt vals.', img: 'wie:Henk' }],
    nu: (l) => (l ? `Van de 100 keer oogsten krijg je ${l * 4} keer dubbel.` : null) },
  koken: { werk: ['cook', 'keer koken'], ook: 'Eten telt ook een beetje mee.', naam: 'Makkelijker koken', img: 'ic:recipes', stap: [],
    nu: (l) => (l ? `Het groene vlak bij het koken is ${Math.round(l * 4.7)}% breder. Je tikt dus sneller goed.` : null) },
  huis: { werk: ['laundry', 'keer de was doen'], ook: 'Afwassen, stofzuigen en alle andere klusjes in huis tellen ook mee.', naam: 'Klusjes zonder moeite', img: 'ic:house', vanaf: 3, stap: [],
    nu: (l) => (l >= 3 ? 'Klusjes kosten je geen energie meer.' : null) },
  dieren: { werk: ['feed', 'keer de kippen voeren'], ook: 'Aaien en eieren rapen tellen ook mee.', naam: 'Extra eieren', img: 'item:ei', stap: [],
    nu: (l) => (l ? `Van de 100 eieren krijg je er ${l * 5} dubbel.` : null) },
  buurt: { werk: ['order', 'briefjes van het prikbord'], ook: 'Spullen verkopen telt ook een beetje mee.', naam: 'Betere beloning', img: 'ic:people', stap: [],
    nu: (l) => (l ? `Voor een briefje van 100 munten krijg je er ${100 + l * 3}.` : null) },
};
// de twee kaarten: wat kun je nu, en wat komt er bij welke ster
export function kaarten(m, l) {
  const gewoon = (n) => { const tekst = m.nu(n); return tekst && { naam: m.naam, img: m.img, tekst }; }, stap = m.stap.find((q) => q.at > l), next = Math.max(l + 1, m.vanaf || 0), q = l < 10 ? gewoon(next) : null;
  return { nu: m.stap.findLast((x) => x.at <= l) || gewoon(l), straks: stap || (q && q.tekst !== m.nu(l) ? { ...q, at: next } : null) };
}
