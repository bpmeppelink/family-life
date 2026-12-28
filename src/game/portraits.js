// Grote portretten voor bij de tekstvensters. De plaatjes zijn door de maker van het spel aangeleverd.
import { reginaPhone } from './icons.js';
import { gnomeFace, PEOPLE } from './gnomeart.js';
import { henkFace } from './henkart.js';
import { kwameFace, SHORT as KWAME } from './kwameart.js';
import { politicianFace, SHORT } from './politicusart.js';
// Een nieuw portret toevoegen: zet src/images/<naam>.webp neer, dan verschijnt het vanzelf bij de teksten van die persoon.
const files = import.meta.glob('../images/*.webp', { eager: true, import: 'default' });

const FACES = Object.fromEntries(Object.entries(files).map(([f, src]) => { const n = f.split('/').pop().slice(0, -5); return [n[0].toUpperCase() + n.slice(1), src]; }));
FACES.Regina ||= reginaPhone(); FACES.Henk ||= henkFace(); FACES[SHORT] ||= politicianFace(); FACES[KWAME] ||= kwameFace(); for (const [n, c] of Object.entries(PEOPLE)) FACES[n] ||= gnomeFace(c, n !== 'Bertus'); // de kabouters
if (typeof Image !== 'undefined') for (const src of Object.values(FACES)) new Image().src = src; // alvast laden
export const PASTOOR = 'Vader Wijwater'; // zijn naam in het hele spel; zijn plaatje heet pastoor.webp
FACES[PASTOOR] = FACES.Pastoor;
export const ACTIVIST = 'Robin van der Linden'; // de demonstrant; overal hen en hun. Alleen hier aanpassen; het plaatje heet activist.webp
for (const n of [ACTIVIST, ACTIVIST.split(' ')[0], ACTIVIST.split(' ').pop()]) FACES[n] = FACES.Activist; // ook de losse voornaam en achternaam
export const addPortrait = (who, src) => { FACES[who] ||= src; }; // eigen tekening, zolang er geen plaatje in src/images staat
export const portrait = (who) => FACES[who];
export const faceOf = (who) => FACES[String(who).split(' ').pop()] || null; // 'Buurvrouw Anita' geeft het plaatje van Anita
// wie praat er? "Regina appt: ..." telt ook; "Patricia: ..." krijgt haar gezicht naast de tekst
export const speaker = (text) => (text.startsWith(`${PASTOOR}:`) ? FACES[PASTOOR] : null) || FACES[(/^(?:Buur(?:vrouw|man) |Boer |Meneer |Raadslid )?([A-Z][a-z]+)(?: appt| belt)?:/.exec(text) || [])[1]] || null;
