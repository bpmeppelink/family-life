// Testpagina: kan dit apparaat zonder account een score op de openbare servers zetten en teruglezen? Bouwen: zie bouw.sh
import { wiskunde, mij, maak, server, echt } from '../../src/game/ranglijst.js';
const LIJST = (import.meta.env.VITE_TESTSERVERS || 'nos.lol,relay.primal.net,relay.damus.io,nostr.mom,offchain.pub,relay.snort.social,nostr.bitcoiner.social,relay.nostr.net').split(',').map((s) => (s.includes('://') ? s : `wss://${s}`));
const $ = (q) => document.querySelector(q), kop = $('h1'), ul = $('ul'), knop = $('button');
knop.onclick = async () => {
  knop.disabled = true; kop.textContent = 'Bezig, dit duurt hooguit 15 seconden...'; ul.textContent = ''; let goed = 0;
  try {
    const W = await wiskunde(), wie = mij(W), e = maak(W, wie, 'test', 'TEST', 1000 + Math.floor(Math.random() * 9000), Math.floor(Date.now() / 1000));
    await Promise.all(LIJST.map(async (u) => {
      const li = document.createElement('li'); li.textContent = `… ${u.replace(/^wss?:\/\//, '')}`; ul.append(li); const a = await server(u, 'test', () => [e]), b = a.goed ? await server(u, 'test', () => []) : null, terug = !!b && b.rijen.some((r) => r.e.id === e.id && echt(W, r.e)); if (terug) goed++;
      li.className = terug ? 'ja' : 'nee'; li.textContent = `${terug ? '✓' : '✗'} ${u.replace(/^wss?:\/\//, '')}${terug ? '' : ` (${a.nee[0] || (a.goed ? 'niet teruggevonden' : a.gelezen ? 'geen antwoord op versturen' : 'geen verbinding')})`}`;
    }));
    kop.textContent = goed >= 2 ? `Het werkt! ${goed} van ${LIJST.length} servers doen mee.` : goed ? 'Maar één server doet mee.' : 'Het werkt niet op dit apparaat.'; document.body.className = goed >= 2 ? 'ja' : 'nee';
  } catch (f) { kop.textContent = `Er ging iets mis: ${f.message}`; }
  $('p').textContent = 'Maak een schermafdruk van deze pagina en stuur die in het gesprek.'; knop.disabled = false; knop.textContent = 'Nog een keer';
};
