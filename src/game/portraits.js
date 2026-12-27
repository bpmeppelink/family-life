// Grote portretten voor bij de tekstvensters. Het portret van Patricia is een door de maker aangeleverd AI-plaatje.
import patricia from '../images/patricia.webp';

const FACES = { Patricia: patricia };
if (typeof Image !== 'undefined') for (const src of Object.values(FACES)) new Image().src = src; // alvast laden
export const portrait = (who) => FACES[who];
// wie praat er? "Patricia: ..." krijgt haar gezicht naast de tekst
export const speaker = (text) => FACES[(/^(?:Buurvrouw )?([A-Z][a-z]+):/.exec(text) || [])[1]] || null;
