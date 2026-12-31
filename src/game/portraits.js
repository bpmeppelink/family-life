// Grote portretten voor bij de tekstvensters. De plaatjes zijn door de maker van het spel aangeleverd.
import { reginaPhone } from './icons.js';
import { henkFace } from './henkart.js';
import hansKus from '../images/hans/portret-kus.webp';
import hansLos from '../images/hans/los.webp';
import hansLosKus from '../images/hans/los-kus.webp';
import { SHORT } from './politicusart.js';
// Een nieuw portret toevoegen: zet src/images/<naam>.webp neer, dan verschijnt het vanzelf bij de teksten van die persoon.
const files = import.meta.glob('../images/*.webp', { eager: true, import: 'default' });

const FACES = Object.fromEntries(Object.entries(files).map(([f, src]) => { const n = f.split('/').pop().slice(0, -5); return [n[0].toUpperCase() + n.slice(1), src]; }));
FACES.Ingrid ||= reginaPhone(); FACES.Henk ||= henkFace(); FACES[SHORT] = FACES.Raadslid;
if (typeof Image !== 'undefined') for (const src of Object.values(FACES)) new Image().src = src; // alvast laden
export const PASTOOR = 'Vader Wijwater'; // zijn naam in het hele spel; zijn plaatje heet pastoor.webp
FACES[PASTOOR] = FACES.Pastoor;
export const ACTIVIST = 'Robin van der Linden'; // de demonstrant; hij en zijn. Alleen hier aanpassen; het plaatje heet activist.webp
for (const n of [ACTIVIST, ACTIVIST.split(' ')[0], ACTIVIST.split(' ').pop()]) FACES[n] = FACES.Activist; // ook de losse voornaam en achternaam
export const addPortrait = (who, src) => { FACES[who] ||= src; }; // eigen tekening, zolang er geen plaatje in src/images staat
// Frans zelf (scripts/hans.py): gewoon, of met wild haar en een kus op zijn wang; 'los' is zonder achtergrond, voor in de spiegel
// Draagt hij iets anders (scripts/outfits.py), dan geldt dat meteen overal: setPak() wordt aangeroepen door kledingkast.js.
const PAK = import.meta.glob('../images/hans/pak/*.webp', { eager: true, import: 'default' }); let pak = 'blauw';
const HELD = import.meta.glob('../images/held/*/*.webp', { eager: true, import: 'default' }), FRANS = FACES.Frans; let wie = 'frans'; // de andere karakters (scripts/helden.py)
const vanHeld = (id, k) => HELD[`../images/held/${id}/${k === 'blauw' ? 'eigen' : k}.webp`];
export const heldFace = (id, k = 'blauw') => vanHeld(id, k) || FRANS;
export function setHeldFace(id) { wie = id; FACES.Frans = heldFace(id); }
export const heldBeeld = (naam) => vanHeld(wie, `${naam}-${pak}`) || vanHeld(wie, naam) || null; // figuren.webp en band.webp (met de pet: figuren-pet.webp), null = Frans
const inPak = (messy, los) => wie !== 'frans' ? vanHeld(wie, `${pak === 'blauw' ? 'eigen' : pak}${messy ? '-kus' : ''}${los ? '-los' : ''}`) : PAK[`../images/hans/pak/${pak}${messy ? '-kus' : ''}${los ? '-los' : ''}.webp`];
export const pakFace = (k) => (wie !== 'frans' && vanHeld(wie, k)) || PAK[`../images/hans/pak/${k}.webp`] || FACES.Frans;
export const setPak = (k) => { pak = k; };
export const hansFace = (messy) => inPak(messy) || (messy ? hansKus : FACES.Frans);
const load = (src) => (typeof Image === 'undefined' ? null : Object.assign(new Image(), { src })), LOS = [load(hansLos), load(hansLosKus)]; load(hansKus);
const los = {};
export const hansLoose = (messy) => { const src = inPak(messy, true); return src ? los[src] ||= load(src) : LOS[messy ? 1 : 0]; };
export const portrait = (who) => FACES[who];
export const faceOf = (who) => FACES[String(who).split(' ').pop()] || null; // 'Buurvrouw Anita' geeft het plaatje van Anita
// wie praat er? "Ingrid appt: ..." telt ook; "Patricia: ..." krijgt haar gezicht naast de tekst
export const speaker = (text) => (text.startsWith(`${PASTOOR}:`) ? FACES[PASTOOR] : text.startsWith(`${ACTIVIST}:`) ? FACES[ACTIVIST] : null) || FACES[(/^(?:Buur(?:vrouw|man|jongen) |Bakker |Juf |Boer |Meneer |Raadslid |Agent )?([A-Z][a-z]+)(?: appt| belt)?:/.exec(text) || [])[1]] || null;
