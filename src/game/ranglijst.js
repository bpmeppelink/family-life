// De ranglijst van alle spelers samen, zonder account: elk apparaat maakt zelf een sleutel en zet daarmee zijn eigen scores op een paar openbare Nostr-servers.
// Delen staat standaard uit: zolang de speler het niet zelf aanzet (bij het invullen van de naam) wordt er geen verbinding gemaakt.
// Online staan alleen: naam, score, welk spel, tijdstip en de openbare helft van de sleutel. Het opgeslagen spel blijft op het apparaat.
import { MAX, toets } from './flippernaam.js';
const SERVERS = (import.meta.env.VITE_SERVERS || 'wss://nos.lol,wss://relay.primal.net,wss://nostr.mom,wss://offchain.pub,wss://relay.snort.social').split(',');
export const SOORT = 35742, PLEK = 8; // SOORT = ons eigen nummer voor vervangbare berichten: per naam blijft alleen de laatste staan
const MERK = (spel) => `family-life-ezinge-${spel}`, SLEUTEL = 'family-life-speler', EIGEN = 'family-life-scores', DEEL = 'family-life-scores-online', KEUS = 'family-life-online', WACHT = 7000, TOP = 999999999;
const hex = (b) => [...b].map((q) => q.toString(16).padStart(2, '0')).join(''), bytes = (h) => Uint8Array.from(h.match(/../g), (q) => parseInt(q, 16)), nu = () => Math.floor(Date.now() / 1000);
const lees = (k) => { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch { return {}; } }, schrijf = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* vol of dicht: dan alleen deze keer */ } };
const goedeNaam = (n) => typeof n === 'string' && n.length > 0 && n.length <= MAX && n === n.trim() && [...n].reduce((a, c) => toets(a, c), '') === n;

let wis = null; export const wiskunde = () => (wis ||= Promise.all([import('@noble/curves/secp256k1.js'), import('@noble/hashes/sha2.js')]).then(([c, h]) => ({ S: c.schnorr, sha: h.sha256 })).catch((e) => { wis = null; throw e; }));
const nummer = (W, e) => W.sha(new TextEncoder().encode(JSON.stringify([0, e.pubkey, e.created_at, e.kind, e.tags, e.content])));
let ik = null; export function mij(W) { if (ik) return ik; let g = lees(SLEUTEL).g; if (!/^[0-9a-f]{64}$/.test(g || '')) { g = hex(W.S.utils.randomSecretKey()); schrijf(SLEUTEL, { g }); } const s = bytes(g); return (ik = { s, pub: hex(W.S.getPublicKey(s)) }); }
export function maak(W, wie, spel, naam, p, t) { const e = { pubkey: wie.pub, created_at: t, kind: SOORT, tags: [['d', `${MERK(spel)}:${naam}`], ['t', MERK(spel)]], content: JSON.stringify({ naam, score: p }) }, id = nummer(W, e); return { ...e, id: hex(id), sig: hex(W.S.sign(id, wie.s)) }; }
// wat van een server komt is van vreemden: alleen precies onze vorm telt
export function ontleed(e, spel) {
  try { if (e.kind !== SOORT || !/^[0-9a-f]{64}$/.test(e.pubkey) || !/^[0-9a-f]{128}$/.test(e.sig) || !Number.isInteger(e.created_at) || e.created_at > nu() + 86400) return null; const { naam: n, score: p } = JSON.parse(e.content); if (!goedeNaam(n) || !Number.isInteger(p) || p <= 0 || p > TOP) return null; if (!e.tags.some((q) => q[0] === 'd' && q[1] === `${MERK(spel)}:${n}`)) return null; return { n, p, pub: e.pubkey, e }; } catch { return null; }
}
export const echt = (W, e) => { try { const id = nummer(W, e); return hex(id) === e.id && W.S.verify(bytes(e.sig), id, bytes(e.pubkey)); } catch { return false; } };

// een server: lijst ophalen, en daarna opsturen wat daar van ons nog mist
export function server(url, spel, mist) {
  return new Promise((ok) => {
    let ws, klaar = false, gelezen = false; const uit = { url, rijen: [], gelezen: false, stuur: 0, goed: 0, nee: [] }, open = new Set(), stop = () => { if (klaar) return; klaar = true; clearTimeout(t); uit.gelezen = gelezen; try { ws.close(); } catch { /* al dicht */ } ok(uit); }, t = setTimeout(stop, WACHT);
    try { ws = new WebSocket(url); } catch { stop(); return; }
    ws.onopen = () => ws.send(JSON.stringify(['REQ', 'rang', { kinds: [SOORT], '#t': [MERK(spel)], limit: 500 }])); ws.onerror = ws.onclose = stop;
    const na = () => { const l = mist(gelezen ? uit.rijen : []); for (const e of l) { open.add(e.id); uit.stuur++; ws.send(JSON.stringify(['EVENT', e])); } if (!l.length) stop(); };
    ws.onmessage = (m) => {
      let d; try { d = JSON.parse(m.data); } catch { return; } if (!Array.isArray(d)) return;
      if (d[0] === 'EVENT' && d[1] === 'rang' && uit.rijen.length < 1000) { const r = d[2] && ontleed(d[2], spel); if (r) uit.rijen.push(r); } else if (d[0] === 'EOSE' && !gelezen) { gelezen = true; try { ws.send(JSON.stringify(['CLOSE', 'rang'])); } catch { /* */ } na(); } else if (d[0] === 'CLOSED' && !gelezen) { uit.nee.push(String(d[2])); na(); } else if (d[0] === 'OK' && open.delete(d[1])) { if (d[2]) uit.goed++; else uit.nee.push(String(d[3])); if (!open.size) stop(); }
    };
  });
}

export class Ranglijst {
  constructor() { this.net = {}; this.bezig = {}; this.laatst = {}; this.oud = {}; }
  get aan() { return lees(KEUS).aan === true; }
  zet(aan) { schrijf(KEUS, { aan }); this.net = {}; this.oud = {}; this.laatst = {}; }
  // k = EIGEN: alles van dit apparaat, k = DEEL: alleen wat behaald is terwijl delen aanstond
  eigen(spel, k = EIGEN) { return Object.entries(lees(k)[spel] || {}).filter(([n, r]) => goedeNaam(n) && r && r.p > 0).map(([n, r]) => ({ n, p: r.p, t: r.t, ik: true })); }
  // een score van dit apparaat; per naam telt de beste. Zonder internet blijft hij staan en gaat hij de volgende keer mee
  meld(spel, naam, p) { p = Math.min(TOP, Math.round(p)); if (!goedeNaam(naam) || !(p > 0)) return; for (const k of this.aan ? [EIGEN, DEEL] : [EIGEN]) { const a = lees(k), l = (a[spel] ||= {}), o = l[naam]; if (!o || p > o.p) { l[naam] = { p, t: Math.max(nu(), o ? o.t + 1 : 0) }; a[spel] = Object.fromEntries(Object.entries(l).sort((x, y) => y[1].p - x[1].p).slice(0, 20)); schrijf(k, a); this.oud = {}; } } this.haal(spel, true); }
  // de lijst voor op het bord, of null zolang er niets van internet is gekomen
  lijst(spel) { return (this.oud[spel] ||= this.reken(spel)); }
  reken(spel) { const net = this.aan && this.net[spel]; if (!net) return null; const m = new Map(net.map((r) => [`${r.pub}|${r.n}`, r])), pub = ik && ik.pub; for (const r of this.eigen(spel, DEEL)) { const k = `${pub}|${r.n}`, o = m.get(k); if (!o || o.p <= r.p) m.set(k, r); } return [...m.values()].map((r) => ({ n: r.n, p: r.p, ik: r.ik || r.pub === pub })).sort((a, b) => b.p - a.p).slice(0, PLEK); }
  plek(spel, naam, p) { const l = this.lijst(spel); return l ? l.findIndex((r) => r.ik && r.n === naam && r.p === p) : -1; }
  async haal(spel, nieuw = false) {
    if (!this.aan) return undefined;
    if (this.bezig[spel]) { if (nieuw) this.bezig[spel].nog = true; return this.bezig[spel].p; } if (!nieuw && Date.now() - (this.laatst[spel] || 0) < 20000) return undefined;
    const b = (this.bezig[spel] = {}); b.p = this.ronde(spel).catch(() => {}).then(() => { this.laatst[spel] = Date.now(); delete this.bezig[spel]; if (b.nog) this.haal(spel, true); }); return b.p;
  }
  async ronde(spel) {
    const W = await wiskunde(); if (!this.aan) return; const wie = mij(W), alles = new Map(), klaar = new Map(), mist = (rijen) => (this.aan ? this.eigen(spel, DEEL) : []).filter((r) => !rijen.some((q) => q.pub === wie.pub && q.n === r.n && q.p >= r.p)).map((r) => { const k = `${r.n}|${r.p}`; if (!klaar.has(k)) klaar.set(k, maak(W, wie, spel, r.n, r.p, r.t)); return klaar.get(k); });
    const toon = () => { const uit = []; for (const r of [...alles.values()].sort((a, c) => c.p - a.p)) { r.ok ??= echt(W, r.e); if (r.ok) uit.push(r); if (uit.length >= PLEK) break; } this.net[spel] = uit; this.oud = {}; }; // het dure nakijken alleen voor wie op het bord komt
    this.verslag = await Promise.all(SERVERS.map((u) => server(u, spel, mist).then((s) => { if (s.gelezen) { for (const r of s.rijen) { const o = alles.get(r.e.id); if (!o) alles.set(r.e.id, r); } this.ontdubbel(alles); toon(); } return s; })));
  }
  ontdubbel(m) { const best = new Map(); for (const r of m.values()) { const k = `${r.pub}|${r.n}`, o = best.get(k); if (!o || r.p > o.p) best.set(k, r); } for (const [id, r] of m) if (best.get(`${r.pub}|${r.n}`) !== r) m.delete(id); }
}
export const RANG = new Ranglijst();
const VRAAG = {
  nl: `<div><b>Meedoen met het leaderboard?</b><p>Je naam en score komen op het leaderboard in dit spel. Jij ziet daar ook de scores van anderen die dit spel spelen.</p><p>De lijst is openbaar en weghalen lukt later misschien niet. Kies bij voorkeur een bijnaam.</p><p>De servers (Nostr) zien je internetadres, net als elke website die je bezoekt. Daaraan kunnen ze bijvoorbeeld ongeveer zien uit welke regio je komt en welke provider je hebt. Ze zien niet je echte naam, je huisadres of wat er op je telefoon staat.</p><p>Je opgeslagen spel blijft op dit apparaat. Stoppen kan altijd: zet het schuifje bij je naam op UIT. Scores die al online staan, blijven misschien zichtbaar.</p><div class="kn"><button class="wbtn nee">Nee, alleen hier</button><button class="wbtn go ja">Ja, doe mee</button></div></div>`,
  en: `<div><b>Join the leaderboard?</b><p>Your name and score will appear on the leaderboard in this game. You will also see the scores of other players there.</p><p>The list is public, and removing a score later may not be possible. A nickname is a good idea.</p><p>The servers (Nostr) see your internet address, just like every website you visit. From it they can tell, for example, roughly which region you are in and which provider you use. They do not see your real name, your home address or what is on your phone.</p><p>Your saved game stays on this device. You can stop at any time: set the switch next to your name to OFF. Scores that are already online may stay visible.</p><div class="kn"><button class="wbtn nee">No, just here</button><button class="wbtn go ja">Yes, join</button></div></div>`,
};
// uitleg en keuze; el = het scherm van het spelletje, dan draait de vraag vanzelf mee
export function vraagDeel(el, klik, taal = 'nl') {
  if (el.querySelector('.deelvraag')) return; const d = document.createElement('div'); d.className = 'deelvraag';
  d.innerHTML = `<style>.deelvraag{position:absolute;inset:0;z-index:5;display:flex;align-items:center;justify-content:center;background:rgba(6,8,10,.8)}.deelvraag>div{box-sizing:border-box;width:min(96%,calc(var(--u)*375));padding:calc(var(--u)*6) calc(var(--u)*9);background:#1c2126;border:calc(var(--u)*1) solid #6c5c38;color:#fff;font:calc(var(--u)*10)/1.12 "Jersey 15",sans-serif}.deelvraag b{display:block;font-weight:400;font-size:calc(var(--u)*17);color:#ffe058}.deelvraag p{margin:calc(var(--u)*3) 0}.deelvraag .kn{display:flex;flex-wrap:wrap;gap:calc(var(--u)*6);justify-content:center;margin-top:calc(var(--u)*5)}</style>${VRAAG[taal]}`;
  d.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); const q = e.target.closest('button'); if (!q) return; klik(); RANG.zet(q.classList.contains('ja')); d.remove(); }); el.append(d);
}
// de knop bij de naam: uit kan meteen, aan alleen na de uitleg
export function wisselDeel(el, klik, taal) { klik(); if (RANG.aan) RANG.zet(false); else vraagDeel(el, klik, taal); }
export const vraagWeg = (el) => { const d = el.querySelector('.deelvraag'); if (d) d.remove(); return !!d; };
