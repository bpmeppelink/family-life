// Grote portretten voor bij de tekstvensters. Het portret van Patricia is een door de maker aangeleverd AI-plaatje.
// Een nieuw portret toevoegen: zet src/images/<naam>.webp neer, dan verschijnt het vanzelf bij de teksten van die persoon.
const files = import.meta.glob('../images/*.webp', { eager: true, import: 'default' });

const FACES = Object.fromEntries(Object.entries(files).map(([f, src]) => { const n = f.split('/').pop().slice(0, -5); return [n[0].toUpperCase() + n.slice(1), src]; }));
if (typeof Image !== 'undefined') for (const src of Object.values(FACES)) new Image().src = src; // alvast laden
export const portrait = (who) => FACES[who];
// wie praat er? "Patricia: ..." krijgt haar gezicht naast de tekst
export const speaker = (text) => FACES[(/^(?:Buur(?:vrouw|man) )?([A-Z][a-z]+):/.exec(text) || [])[1]] || null;
