import { Input } from './input.js';
import { Game } from './game/index.js';
import { Title } from './game/title.js';
import { Music } from './game/music.js';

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
const size = () => { const d = Math.min(window.devicePixelRatio || 1, 3), W = Math.round(innerWidth * d), H = Math.round(innerHeight * d); cv.width = W; cv.height = H; title.resize(W, H, Math.max(1, Math.round(H / 270))); };
size(); window.addEventListener('resize', () => { if (!running) size(); });
const button = (label, go, fn) => { const b = document.createElement('button'); b.className = `wbtn ${go ? 'go' : ''}`; b.textContent = label; b.addEventListener('click', fn); btns.append(b); };
if (hasSave) button('Verder spelen', true, () => begin(false));
button('Nieuw spel', !hasSave, () => (hasSave ? game.hud.menus.ask('Opnieuw beginnen? Je huidige spel wordt dan gewist.', [{ label: 'Verder spelen', fn: () => begin(false) }, { label: 'Ja, opnieuw', fn: () => begin(true) }, { label: 'Terug' }]) : begin(true)));

// Een browser speelt pas muziek na een tik. Mag het meteen, dan staan de knoppen er direct; anders eerst even tikken.
const music = new Music(), hint = document.createElement('div'); hint.className = 'taphint'; hint.textContent = 'Tik op het scherm'; startEl.append(hint);
const note = document.createElement('button'); note.className = 'wbtn musicbtn'; const label = () => { note.textContent = `Muziek ${music.on ? 'aan' : 'uit'}`; }; label();
note.addEventListener('click', (e) => { e.stopPropagation(); music.on = !music.on; label(); }); startEl.append(note);
const wake = () => { startEl.classList.remove('wait'); music.sync(); };
startEl.classList.add('wait'); music.sync().then((ok) => { if (ok) wake(); });
startEl.addEventListener('click', wake);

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
  running = true; music.end();
  startEl.classList.add('hidden');
}

let last = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!running) { title.t += Math.max(0, dt); title.render(); return; }
  game.update(dt);
  game.render();
}
requestAnimationFrame(frame);

// Handig om te testen
window.__game = game;
