import { Input } from './input.js';
import { Game } from './game/index.js';
import { Title } from './game/title.js';
import { Music } from './game/music.js';
import { setCalendar } from './game/kalender.js';
import { lastSave } from './game/save.js';
import hart from './images/start/hart.webp';
import { homeHeart, seedIcon } from './game/icons.js';

const sprout = () => seedIcon('wortel').toDataURL();

let starting = false, running = false;
const container = document.getElementById('game');
const startEl = document.getElementById('fstart');

const game = new Game(new Input(container));
game.build();
game.mount(container);
game.phase = 'title';

// startscherm: getekend op een eigen canvas, met houten knoppen eronder
const hasSave = Game.hasSave(), cv = document.createElement('canvas');
Object.assign(cv.style, { position: 'absolute', inset: '0', width: '100%', height: '100%', imageRendering: 'pixelated' });
const title = new Title(cv), btns = document.createElement('div'); btns.className = 'btns';
startEl.append(cv, btns);
const size = () => { const d = Math.min(window.devicePixelRatio || 1, 3), W = Math.round(innerWidth * d), H = Math.round(innerHeight * d); cv.width = W; cv.height = H; title.resize(W, H); };
size(); window.addEventListener('resize', () => { if (!running) size(); });
const button = (label, go, fn, sub = '') => { const b = document.createElement('button'); b.className = `wbtn ${go ? 'go' : ''}`; const im = new Image(), tx = document.createElement('span'); im.src = go && hasSave ? homeHeart() : sprout(); tx.textContent = label; if (sub) { const i = document.createElement('small'); i.textContent = sub; tx.append(i); } b.append(im, tx); b.addEventListener('click', () => { game.klik('tik', go ? 1 : 0); fn(); }); btns.append(b); };
if (hasSave) button('Verder spelen', true, () => begin(false), lastSave());
button('Nieuw spel', !hasSave, () => (hasSave ? game.hud.menus.ask('Opnieuw beginnen? Je huidige spel wordt dan gewist.', [{ label: 'Verder spelen', fn: () => begin(false) }, { label: 'Ja, opnieuw', fn: () => begin(true) }, { label: 'Terug' }]) : begin(true)));

// Het startscherm verschijnt samen met de muziek. Een browser speelt pas geluid na een tik: mag het meteen, dan is het startscherm er
// direct; anders staat er eerst een klein openingsscherm waar je op tikt.
const music = game.music = new Music(), cover = document.createElement('div'); cover.className = 'cover'; cover.innerHTML = `<img src="${hart}" alt=""><p>Even laden...</p>`; startEl.append(cover);
const note = document.createElement('button'); note.className = 'wbtn musicbtn'; const label = () => { note.textContent = `Muziek ${music.on ? 'aan' : 'uit'}`; }; label();
note.addEventListener('click', (e) => { e.stopPropagation(); music.on = !music.on; label(); game.klik(music.on ? 'aan' : 'uit'); }); startEl.append(note);
const open = () => { if (!startEl.classList.contains('wait')) { music.sync(); return; } startEl.classList.remove('wait'); title.t = 0; title.wacht = false; };
startEl.classList.add('wait'); title.wacht = true; // zolang je nog moet tikken, blijft het logo weg
music.ready.then(() => music.sync()).then((ok) => {
  if (ok) { open(); return; }
  cover.lastChild.textContent = 'Tik om te beginnen'; cover.classList.add('tik');
});
startEl.addEventListener('click', () => {
  if (cover.classList.contains('tik') && startEl.classList.contains('wait')) { music.sync(); open(); if (matchMedia('(pointer: coarse)').matches) goFullscreenLandscape(); } else if (!startEl.classList.contains('wait')) music.sync();
});

async function goFullscreenLandscape() {
  try {
    if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
      await document.documentElement.requestFullscreen({ navigationUI: 'hide' });
    }
    if (screen.orientation && screen.orientation.lock) await screen.orientation.lock('landscape');
  } catch { /* niet elke browser ondersteunt dit; dan speelt het gewoon in het venster */ }
}

async function begin(fresh) {
  if (starting) return;
  starting = true;
  await goFullscreenLandscape();
  game.start({ fresh }); if (fresh) game._save();
  running = true;
  startEl.classList.add('hidden');
}

let last = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!running) { title.t += Math.max(0, dt); title.render(); return; }
  game.update(dt); music.play(game.wantsMusic, dt);
  game.render();
}
requestAnimationFrame(frame);

// Handig om te testen
window.__game = game; window.__cal = setCalendar;
