// Wat Frans denkt als hij stoned is, per plek. Een gedachte komt pas terug als hij alle andere van die plek heeft gehad; dat wordt bewaard in state.gedacht.
// Hou ze kort (tot ongeveer 45 letters), anders past het wolkje niet. Nieuwe altijd achteraan een lijst zetten: de plek in de lijst is de sleutel.
import { isWinter } from './kalender.js';

const L = {
  overal: ['Mijn handen zijn echt heel ver weg.', 'Waarom ging ik ook alweer hierheen?', 'Heb ik dit net gedacht of gezegd?', 'Mijn baard groeit. Ik kan het horen.', 'Hoe laat is het als niemand kijkt?', 'Ik loop. Of schuift de wereld?', 'Mijn schoenen kennen de weg.', 'Lepel. Le-pel. Lééé-pel.', 'Vandaag was gisteren nog morgen.', 'Wie zit er eigenlijk in mijn hoofd?', 'Ik heb zo\'n zin in alles met kaas.', 'Kan je een geur ook horen?', 'Wat een lange minuut is dit.', 'Mijn knieën lachen naar elkaar.', 'Ik moest iets onthouden. Dit was het niet.', 'Als ik stilsta, gaat de rest harder.', 'Heeft links altijd al links gezeten?', 'Een sok is een trui voor je voet.', 'Ik ben mijn eigen buurman.', 'Knipperen doe ik nu met de hand.'],
  buiten: ['Dat gras is zo... groen, man.', 'Ik voel de wortels groeien.', 'Zou een wolk weten dat hij een wolk is?', 'Een boom staat zijn hele leven stil. Respect.', 'De wind heeft vandaag mooie zinnen.', 'Een worm heeft geen rug. Of alleen maar rug.', 'Wie heeft de lucht zo hoog gehangen?', 'Een schutting is een muur met hobby\'s.', 'De tomaten doen alsof ze mij niet zien.', 'Is onkruid boos dat het zo heet?', 'De aarde draait. Even vasthouden.', 'Die struik ademt met me mee.', 'Een steen heeft nergens haast mee.', 'Eigenlijk is de tuin ook een kamer.', 'Een zaadje is een plant die nog slaapt.'],
  kippen: ['Hebben kippen eigenlijk knieën?', 'Die kip weet meer dan ze zegt.', 'Een ei is een kip die nog moet beginnen.', 'Tok. Dat is eigenlijk alles, hè. Tok.', 'Zouden kippen ons ook tellen?'],
  regen: ['Elke druppel komt speciaal voor mij.', 'Regen is de zee, maar dan in stukjes.', 'De tuin krijgt een douche. Netjes.'],
  avond: ['De maan doet het licht van iemand anders.', 'De sterren knipogen. Ik knipoog terug.', 'Het donker is gewoon licht met pauze.', 'Waar gaat mijn schaduw nu slapen?'],
  winter: ['Mijn adem is een klein wolkje van mij.', 'De bomen zijn hun jas kwijt. Omgekeerd, man.'],
  binnen: ['Is een trap naar boven ook naar beneden?', 'Een deur is een muur die ja zegt.', 'De muren staan hier al de hele dag.', 'Woon ik in het huis, of het huis om mij?', 'Een lamp eet donker.', 'De vloer draagt mij. Nooit bedankt.', 'Het behang luistert mee.', 'Wat doet het huis als ik buiten ben?', 'Een raam is tv met één zender.'],
  Gang: ['Een gang is een kamer die ergens heen moet.', 'Was deze gang gisteren ook zo lang?', 'Elke deur hier is een keuze, man.', 'De tegels leggen een puzzel. Hij is af.'],
  Hal: ['De jassen hangen op mij te wachten.', 'Een hal zegt altijd hallo. Of dag.', 'Ik ga weg. Nee, ik kom net thuis.'],
  Keuken: ['De koelkast zingt. Best mooi.', 'Brandt het lampje als de koelkast dicht is?', 'Een vork is een hark voor je mond.', 'Soep is thee van groente.', 'Een ui heeft alleen maar jassen aan.', 'Brood is gewoon heel rustig graan.'],
  Woonkamer: ['Wie heeft bedacht dat dit een stoel heet?', 'De bank heeft armen, maar knuffelt niet.', 'Al die boeken houden hun mond. Netjes.', 'Een kussen is een wolk met een hoes.', 'De kachel eet alleen maar hout. Knap.'],
  Slaapkamer: ['Een bed is een parkeerplaats voor mensen.', 'Waar blijven dromen overdag?', 'Mijn kussen weet alles van mij.', 'Slapen is oefenen voor de zondag.'],
  Werkkamer: ['Een bureau is een tafel met zorgen.', 'Mails zijn brieven zonder jas.', 'Hier werk ik. Zegt het bordje.', 'Die fauteuil heeft meer rust dan ik.'],
  Logeerkamer: ['Wie logeert hier als er niemand is?', 'Dit bed mist mensen. Ik voel het.', 'Ik zou hier best eens bij mij logeren.'],
  Bijkeuken: ['De wasmachine draait een film over sokken.', 'Bij de keuken. Dus niet ín. Diep.', 'Waar gaat die ene sok toch heen?', 'De dweil heeft het mooiste kapsel van ons.'],
  Toilet: ['Dit is het kleinste koninkrijk ter wereld.', 'Waar gaat het heen als je doortrekt?', 'Een wc-rol is een heel lange brief.'],
  Badkamer: ['Die man in de spiegel doet mij na.', 'Zeep wordt schoon van zichzelf. Toch?', 'Een bad is een meer met een stop.', 'Mijn tandenborstel kent mij het best.'],
  'Kleine kamer': ['Vroeger was alles hoger.', 'Voor een kleine kamer is het hier best groot.', 'Ik ben gewoon een jongen met een baard.'],
  Sportkamer: ['Ik word al moe van het kijken. Lekker.', 'Een gewicht wil gewoon blijven liggen.', 'Zweten is huilen met je rug.'],
  Overloop: ['Overloop. Maar wat loopt er dan over?', 'Hier is het niet boven en niet beneden.', 'Een balk is een boom met een baan.'],
  Zolderkamer: ['Ik sta nu op het hoofd van het huis.', 'Dit dak is een hoed voor ons allemaal.', 'De vogels lopen boven mijn gedachten.'],
  Studio: ['De stilte tussen de noten is ook van mij.', 'Een trommel is een tafel die terugpraat.', 'Een piano is een kast vol liedjes.', 'Zes snaren, en ik heb maar tien vingers.', 'Het bier luistert ook mee. Mooi publiek.'],
  start: ['Hé... de vloer ademt.', 'O. Daar is het.', 'Wauw. Kleuren.', 'Zo. Nu ben ik van fluweel.', 'Ho. Wie zette de wereld zachter?', 'Hihi. Ik voel mijn wenkbrauwen.', 'Daar gaan we. Heel... langzaam.', 'Alles heeft ineens een randje.'],
  kroeg: ['Ik ben gewoon... Frans.', 'Een tafel is een vloer voor bier.', 'Wat zijn mijn handen groot hier.', 'Boven bestaat even niet.', 'Kabouters snappen het.', 'Hier ben ik eindelijk lang.', 'Een puntmuts is een hoed met een doel.', 'De klok staat stil. Ik ook. Wij snappen elkaar.', 'De haard vertelt een heel lang verhaal.', 'Onder de grond is ook gewoon ergens.', 'Eén bitterbal bevat alle bitterballen.'],
  gegeten: ['Ingrid appt: Waarom stuur jij mij een foto van een wortel?\nFrans: Kijk dan hoe oranje hij is.', 'Ingrid belt: Je praat zo langzaam. Gaat het wel?\nFrans: Ik... heb... een kip geaaid.', 'Ingrid appt: Je hebt me net elf hartjes en een pompoen gestuurd.\nFrans: Zo voel ik me.', 'Ingrid belt: Waar lach je zo om?\nFrans: Zeg het woord "lepel" nog eens.', 'Ingrid appt: Je stuurde net een spraakbericht van vier minuten. Ik hoor alleen kauwen.\nFrans: Luister het af. Het einde is mooi.', 'Ingrid belt: Waarom fluister je?\nFrans: De kaas slaapt.'],
  gerookt: ['Ingrid appt: Ik zie op je foto alleen maar mist. Is het zo koud daar?\nFrans: Nee hoor. Heel... zacht weer.', 'Ingrid belt: Je hoest. Word je ziek?\nFrans: Nee schat. Ik was de tuin aan het... inademen.', 'Ingrid appt: Waarom heb je me een foto van een wolk gestuurd?\nFrans: Die heb ik zelf gemaakt.', 'Ingrid belt: Wat klink je ontspannen. Heb je gerust?\nFrans: Ik heb heel hard naar een tegel gekeken.', 'Ingrid appt: Je schrijft al een uur "aan het typen".\nFrans: Ik zocht de h.', 'Ingrid belt: Wat ruik ik toch steeds aan je truien?\nFrans: Natuur, schat.'],
};

// kies uit deze lijsten iets wat Frans nog niet heeft gedacht, met de eerste lijsten vaker; is alles geweest, dan wat het langst geleden is
export function denk(s, lijsten) {
  const al = (s.gedacht ||= []), sleutels = (n) => (L[n] || []).map((_, i) => `${n}:${i}`), nieuw = lijsten.map((n) => sleutels(n).filter((k) => !al.includes(k))).filter((l) => l.length);
  let k; if (nieuw.length) { let i = 0; while (i < nieuw.length - 1 && Math.random() > 0.6) i++; k = nieuw[i][Math.floor(Math.random() * nieuw[i].length)]; }
  else { const oud = lijsten.flatMap(sleutels).sort((a, b) => al.indexOf(a) - al.indexOf(b)).slice(0, 3); k = oud[Math.floor(Math.random() * oud.length)]; al.splice(al.indexOf(k), 1); }
  al.push(k); const [n, i] = k.split(':'); return L[n][+i];
}
// de lijsten die passen bij waar Frans nu is, de meest eigen plek voorop
export function plek(g) {
  const s = g.state, h = s.time / 60;
  if (g.floorIdx === 0) return [...(g.weather.raining ? ['regen'] : []), ...(h >= 21 || h < 6 ? ['avond'] : []), 'buiten', ...(s.chickens.some(Boolean) ? ['kippen'] : []), ...(isWinter() ? ['winter'] : []), 'overal'];
  const f = g.floor, id = f.roomAt(g.player.x, g.player.y), z = (f.zones || []).find((q) => q.id === id);
  return [...(z && L[z.name] ? [z.name] : []), 'binnen', 'overal'];
}
