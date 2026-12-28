// Plaatjes van al het eten (gemaakt met scripts/eten/maak.py): KLEIN voor de rugzak en lijsten, GROOT voor het kookboek, de menukaart en het kookspel.
const url = import.meta.glob('../images/eten/*.webp', { eager: true, query: '?url', import: 'default' });
const pak = (v) => Object.fromEntries(Object.entries(url).map(([k, u]) => [k.split('/').pop().slice(0, -5), u]).filter(([k]) => k.startsWith(v)).map(([k, u]) => [k.slice(v.length), u]));
export const KLEIN = pak('k-'), GROOT = pak('g-'), DECOR = pak('s-');
const cache = new Map();
export const plaat = (u) => { if (!cache.has(u)) cache.set(u, Object.assign(new Image(), { src: u })); return cache.get(u); }; // laadt pas als het nodig is
export const klaar = (im) => im && im.complete && im.naturalWidth > 0;
