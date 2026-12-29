// Nummers voor de piano in de studio. Elke noot is "toon:tellen:akkoord"; r = rust, * = alleen het akkoord.
// Een raak getikte noot speelt de melodie en, als het erbij staat, het akkoord. Klassiek en volksliedjes zijn rechtenvrij, de rocknummers zijn van onszelf.
const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
export const midi = (s) => PC[s[0]] + (s[1] === '#' ? 1 : 0) + 12 * (+s[s.length - 1] + 1);
// De veertien akkoorden uit de voorbeeldvideo, in dezelfde ligging (gemeten in de opname)
export const CHORDS = Object.fromEntries(Object.entries({
  C: 'C4 E4 G4', Cm: 'C4 D#4 G4', D: 'A3 D4 F#4 A4', Dm: 'A3 D4 F4 A4', E: 'B3 E4 G#4 B4', Em: 'B3 E4 G4 B4', F: 'C4 F4 A4 C5', Fm: 'C4 F4 G#4 C5',
  G: 'B3 D4 G4 B4', Gm: 'A#3 D4 G4 A#4', A: 'C#4 E4 A4 C#5', Am: 'C4 E4 A4 C5', B: 'B3 D#4 F#4 B4', Bm: 'B3 D4 F#4 B4',
}).map(([k, v]) => [k, v.split(' ').map(midi)]));

const song = (name, bpm, s) => {
  let t = 0; const notes = [];
  for (const q of s.trim().split(/[\s|]+/)) { const [k, len, c] = q.split(':'); if (k !== 'r') notes.push({ k: 'p', t, m: k === '*' ? null : midi(k), c: c ? CHORDS[c] : null }); t += +len || 1; }
  // vier banen van laag naar hoog
  const all = [...new Set(notes.filter((n) => n.m).map((n) => n.m))].sort((a, b) => a - b);
  for (const n of notes) n.lane = n.m ? Math.floor((all.indexOf(n.m) * 4) / all.length) : 0;
  return { name, bpm, notes };
};
const ELISE = 'E5:.5 D#5:.5 | E5:.5 D#5:.5 E5:.5 B4:.5 D5:.5 C5:.5 | A4:1:Am r:.5 C4:.5 E4:.5 A4:.5 | B4:1:E r:.5 E4:.5';
const CAN = 'C5:2:C | D5:.5:G F5:.5 E5:.5 D5:.5 | G5:1:C G5:1 | G5:.5:C A5:.5 E5:.5 F5:.5 | D5:1:G D5:1 | D5:.5:G F5:.5 E5:.5 D5:.5 |';
const BERG = 'B4:.5:Bm C#5:.5 D5:.5 E5:.5 | F#5:.5:Bm D5:.5 F#5:1 |';
export const PIANO = [
  song('Vader Jacob', 126, 'C5:1:C D5 E5 C5 | C5:1:C D5 E5 C5 | E5:1:C F5 G5:2:C | E5:1:C F5 G5:2:C | G5:.5:C A5:.5 G5:.5 F5:.5 E5:1:C C5 | G5:.5:C A5:.5 G5:.5 F5:.5 E5:1:C C5 | C5:1:C G4:1:G C5:2:C | C5:1:C G4:1:G C5:2:C'),
  song('Schuurrock', 126, `C5:1:C E5:.5 G5:.5 A5:1:C G5 | E5:1:C G5:.5 E5:.5 C5:2:C | C5:1:C E5:.5 G5:.5 A5:1:C G5 | C6:1:C A5:.5 G5:.5 E5:2:C
    | F5:1:F A5:.5 C6:.5 D6:1:F C6 | A5:1:F F5 A5:2:F | C5:1:C E5:.5 G5:.5 A5:1:C G5 | E5:1:C G5:.5 E5:.5 C5:2:C
    | B5:1:G G5:.5 B5:.5 D6:1:G B5 | A5:1:F F5:.5 A5:.5 C6:1:F A5 | G5:.5:C E5:.5 G5:.5 A5:.5 G5:1:C E5 | C5:1:C *:.5:C *:.5:C C6:2:C`),
  song('Ode aan de vreugde', 126, 'E5:1:C E5 F5 G5 | G5:1:G F5 E5 D5 | C5:1:C C5 D5 E5 | E5:1.5:C D5:.5 D5:2:G | E5:1:C E5 F5 G5 | G5:1:G F5 E5 D5 | C5:1:C C5 D5 E5 | D5:1.5:G C5:.5 C5:2:C'),
  song('When the Saints', 138, `r:1 C5 E5 F5 | G5:1.5:C *:.5:C *:2:C | r:1 C5 E5 F5 | G5:1.5:C *:.5:C *:2:C | r:1 C5 E5 F5 | G5:2:C E5:2:C | C5:2:C E5:2:C | D5:1.5:G *:.5:G *:2:G
    | r:1 E5 E5 D5 | C5:2:C *:1:C C5 | E5:2:C G5:2:C | F5:1.5:F *:.5:F *:2:F | r:1 r:1 E5 F5 | G5:2:C E5:2:C | C5:2:Am D5:2:G | C5:1:C *:.5:C *:.5:C *:2:C`),
  song('Für Elise', 100, `${ELISE} G#4:.5 B4:.5 | C5:1:Am r:.5 E4:.5 ${ELISE} C5:.5 B4:.5 | A4:1.5:Am B4:.5 C5:.5 D5:.5 | E5:1.5:C G4:.5 F5:.5 E5:.5 | D5:1.5:G F4:.5 E5:.5 D5:.5 | C5:1.5:Am E4:.5 D5:.5 C5:.5 | B4:2:E ${ELISE} C5:.5 B4:.5 | A4:3:Am`),
  song('Storm boven Ezinge', 116, `A5:1.5:Am C6:.5 B5:1:Am A5 | A5:1.5:F G5:.5 F5:1:F C5 | E5:1.5:C G5:.5 C6:1:C G5 | B5:1:G A5 G5:2:G | E5:.5:Am A5:.5 C6 E6:1:Am C6 | D6:1.5:Dm C6:.5 A5:2:Dm | B5:1:E G#5 E5:1:E G#5 | A5:1:Am *:.5:Am *:.5:Am *:2:Am
    | C6:1:F C6:.5 A5:.5 F5:1:F A5 | D6:1:G D6:.5 B5:.5 G5:1:G B5 | E6:1.5:Am D6:.5 C6:1:Am A5 | B5:1.5:Em A5:.5 G5:2:Em | C6:1:F C6:.5 A5:.5 F5:1:F A5 | G#5:1:E B5 E6:2:E | A5:1:Am *:.5:Am *:.5:Am *:2:Am`),
  song('Canon van Pachelbel', 100, 'E5:2:C D5:2:G | C5:2:Am B4:2:Em | A4:2:F G4:2:C | A4:2:F B4:2:G | C5:1:C E5 G5:1:G F5 | E5:1:Am C5 E5:1:Em D5 | C5:1:F A4 C5:1:C G5 | F5:1:F A5 G5:1:G F5 | E5:4:C'),
  song('Cancan', 112, `${CAN} C5:1:C G5:1:G | ${CAN} C5:.5:C C6:.5 B5:.5 A5:.5 | G5:.5:G F5:.5 E5:.5 D5:.5 | C5:1:C C5:1:C`),
  song('De bergkoning', 108, `${BERG} F5:.5 C#5:.5 F5:1 | E5:.5:C C5:.5 E5:1 | ${BERG.replace('F#5:1 |', 'F#5:.5 B5:.5 |')} A5:.5:D F#5:.5 D5:.5 F#5:.5 | A5:2:D | ${BERG} F5:.5 C#5:.5 F5:1 | E5:.5:C C5:.5 E5:1 | ${BERG.replace('F#5:1 |', 'F#5:.5 B5:.5 |')} A5:.5:D F#5:.5 D5:.5 F#5:.5 | B5:1:Bm *:1:Bm`),
];
