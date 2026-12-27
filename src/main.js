import { Input } from './input.js';
import { Game } from './game/index.js';

const container = document.getElementById('game');
const startEl = document.getElementById('start');
const startText = document.getElementById('start-text');

const game = new Game(new Input(container));
game.build();
game.mount(container);
game.phase = 'title'; // de tuin is al te zien achter het startscherm
startText.textContent = 'Tik om te beginnen';

async function goFullscreenLandscape() {
  try {
    if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
      await document.documentElement.requestFullscreen({ navigationUI: 'hide' });
    }
    if (screen.orientation && screen.orientation.lock) await screen.orientation.lock('landscape');
  } catch { /* niet elke browser ondersteunt dit; dan speelt het gewoon in het venster */ }
}

let starting = false, running = false;
startEl.addEventListener('click', async () => {
  if (starting) return;
  starting = true;
  await goFullscreenLandscape();
  game.start({ fresh: false }); // verder met het opgeslagen spel, of een nieuw spel als dat er niet is
  running = true;
  startEl.classList.add('hidden');
});

let last = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (running) game.update(dt);
  else { game.t += dt; game._snapCam(); }
  game.render();
}
requestAnimationFrame(frame);

// Handig om te testen
window.__game = game;
