// Draait bij het publiceren (workflow in bpmeppelink/Game): node bewaar-oud.mjs <map met de nieuwe versie> <adres van het spel>
// Zet de bestanden van versies die kort geleden online stonden erbij. Zo werkt een pagina die een telefoon nog bewaard heeft, of
// een spel dat nog openstaat, na een update gewoon door. Wat DAGEN niet meer bij de nieuwste versie hoort, gaat weg.
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const [map, adres] = process.argv.slice(2), DAGEN = 2, nu = Date.now(), LIJST = 'bestanden.json';
const NAAM = /^[\w.-]+-[\w-]{8}\.\w+$/, assets = join(map, 'assets');
const haal = async (p) => { const r = await fetch(new URL(p, adres), { signal: AbortSignal.timeout(20000) }); if (!r.ok) throw new Error(`${r.status} ${p}`); return Buffer.from(await r.arrayBuffer()); };
const nieuw = readdirSync(assets), lijst = Object.fromEntries(nieuw.map((n) => [n, nu]));

let oud = {};
try { oud = JSON.parse(await haal(`${LIJST}?t=${nu}`)); } catch {
  // nog geen lijst online: zoek de namen op in de pagina en het script dat er nu staat
  try {
    const eerst = String(await haal(`?t=${nu}`)).match(/index-[\w-]+\.(?:js|css)/g) || [], namen = new Set(eerst);
    for (const n of eerst) for (const m of String(await haal(`assets/${n}`)).match(/[\w.-]+-[\w-]{8}\.(?:webp|png|jpe?g|m4a|mp3|woff2?|js|css)\b/g) || []) namen.add(m);
    oud = Object.fromEntries([...namen].map((n) => [n, nu]));
  } catch (e) { console.log('vorige versie niet gevonden:', e.message); }
}
// t = wanneer het bestand voor het laatst bij de nieuwste versie hoorde (op een dag nauwkeurig genoeg)
const mee = Object.entries(oud).filter(([n, t]) => NAAM.test(n) && !lijst[n] && nu - t < DAGEN * 864e5);
let ok = 0;
for (let i = 0; i < mee.length; i += 8) await Promise.all(mee.slice(i, i + 8).map(async ([n, t]) => { try { writeFileSync(join(assets, n), await haal(`assets/${n}`)); lijst[n] = t; ok++; } catch (e) { console.log('overgeslagen:', e.message); } }));
writeFileSync(join(map, LIJST), JSON.stringify(lijst));
console.log(`${nieuw.length} bestanden van de nieuwe versie, ${ok} van eerdere versies erbij`);
