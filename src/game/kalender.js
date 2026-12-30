// De kalender: elke week een ander seizoen, met eigen groente en feestdagen. Alleen gegevens en rekenwerk, geen tekeningen.
export const WEEK = 7;
export const SEASONS = [
  { id: 'lente', name: 'Lente', crops: ['radijs', 'wortel', 'sla', 'tomaat', 'aardbei', 'spinazie', 'erwt', 'tarwe', 'gerst', 'hop'], dry: 0.6, storm: 0.3, wind: 0.3, mist: 0.34, hot: 0.2, dusk: 0,
    hello: 'Het is lente! De bomen staan in bloei en in de Dorpswinkel op je telefoon vind je radijszaadjes.' },
  { id: 'zomer', name: 'Zomer', crops: ['tomaat', 'aardbei', 'sla', 'wortel', 'boon', 'courgette', 'paprika', 'mais', 'tarwe', 'hop'], dry: 0.75, storm: 0.75, wind: 0.2, mist: 0.12, hot: 0.85, dusk: -1,
    hello: 'Het is zomer! De avonden zijn lang en licht. Tijd voor tomaten, courgettes en paprika\'s.' },
  { id: 'herfst', name: 'Herfst', crops: ['pompoen', 'biet', 'wortel', 'spinazie', 'prei', 'bloemkool', 'gerst'], dry: 0.35, storm: 0.5, wind: 0.65, mist: 0.6, hot: 0, dusk: 1,
    hello: 'Het is herfst! De bladeren kleuren en het waait flink. Nu groeien pompoenen en bieten het best.' },
  { id: 'winter', name: 'Winter', crops: ['boerenkool', 'spruitjes', 'wortel', 'prei'], dry: 0.45, storm: 0, wind: 0.3, mist: 0.3, hot: 0, dusk: 2.6,
    hello: 'Het is winter! De tuin is wit en het is vroeg donker. Boerenkool en spruitjes houden wel van kou.' },
];
// at = dag van de week; eve = berichtje de avond ervoor in het weerbericht
export const FEASTS = [
  { id: 'koningsdag', season: 0, at: 3, name: 'Koningsdag', text: 'Verkoop je oude spullen op het kleedje bij je studio.' },
  { id: 'pasen', season: 0, at: 6, name: 'Pasen', text: 'Anita heeft acht paaseieren in je tuin verstopt.' },
  { id: 'midzomer', season: 1, at: 4, name: 'Midzomerfeest', text: 'Steek vanaf 18:00 uur de vuurkorf bij de loungebank aan.' },
  { id: 'maarten', season: 2, at: 3, name: 'Sint-Maarten', text: 'Vanaf 17:00 uur zingen er kinderen met lampions op je oprit.' },
  { id: 'sinterklaas', season: 2, at: 6, name: 'Sinterklaas', text: 'Zet vanaf 17:00 uur je schoen bij de kachel, met een wortel erin.' },
  { id: 'kerst', season: 3, at: 4, name: 'Kerst', text: 'Versier de kerstboom in het gras.' },
  { id: 'oudjaar', season: 3, at: 7, name: 'Oudjaar', text: 'Steek vanaf 20:00 uur in het gras je vuurpijlen af.' },
];
let first = 1, today = 1; // de dag waarop de eerste lente begon (oude spellen beginnen pas met tellen als je ze weer opent), en de dag van nu
export function setCalendar(start, day) { first = start || 1; today = day; }
const since = (day) => Math.max(0, day - first);
export const seasonNr = (day = today) => Math.floor(since(day) / WEEK) % 4;
export const season = (day = today) => SEASONS[seasonNr(day)];
export const weekDay = (day = today) => (since(day) % WEEK) + 1;
export const year = (day = today) => Math.floor(since(day) / (WEEK * 4)) + 1;
export const feast = (day = today) => FEASTS.find((f) => f.season === seasonNr(day) && f.at === weekDay(day)) || null;
export function nextFeast(day = today) { for (let over = 0; ; over++) { const f = feast(day + over); if (f) return { f, over }; } }
export const isWinter = (day = today) => seasonNr(day) === 3;
export const inSeason = (crop, day = today) => /^ras/.test(crop) || season(day).crops.includes(crop);
export const seasonsOf = (crop) => SEASONS.filter((s) => /^ras/.test(crop) || s.crops.includes(crop)).map((s) => s.name.toLowerCase());
// de klok van de zon: in de winter is het eerder donker en later licht, in de zomer blijft het langer licht
export function sunHour(h) { const d = season().dusk, k = Math.max(0, Math.min(1, (h - 12) / 4)); return h > 12 ? Math.min(24, h + d * k) : h < 10 ? h - Math.max(0, d) * 0.25 * Math.min(1, (10 - h) / 2) : h; }
