import { Input } from './input.js';
import { Game } from './game/index.js';
import { Title } from './game/title.js';
import { Music } from './game/music.js';
import { setCalendar } from './game/kalender.js';
import { lastSave, lastHeld, oldGames, dropOld, keepGame, swapGame, MAX_OLD } from './game/save.js';
import hart from './images/start/hart.webp';
import { kiesHeld, volgNamen } from './game/held.js';
import { envelop } from './game/feedback.js';
import { homeHeart, seedIcon, bookIcon } from './game/icons.js';

const sprout = () => seedIcon('wortel').toDataURL();

let starting = false, running = false;
const container = document.getElementById('game');
const startEl = document.getElementById('fstart');

volgNamen();
const game = new Game(new Input(container));
game.build();
game.mount(container);
game.phase = 'title';

// startscherm: getekend op een eigen canvas, met houten knoppen eronder
const hasSave = Game.hasSave(), cv = document.createElement('canvas');
Object.assign(cv.style, { position: 'absolute', inset: '0', width: '100%', height: '100%', imageRendering: 'pixelated' });
const title = new Title(cv, lastHeld()), btns = document.createElement('div'); btns.className = 'btns';
startEl.append(cv, btns);
const size = () => { const d = Math.min(window.devicePixelRatio || 1, 3), W = Math.round(innerWidth * d), H = Math.round(innerHeight * d); cv.width = W; cv.height = H; title.resize(W, H); };
size(); window.addEventListener('resize', () => { if (!running) size(); });
const button = (label, go, fn, sub = '', old = false) => { const b = document.createElement('button'); b.className = `wbtn ${go ? 'go' : ''} ${old ? 'oud' : ''}`; const im = new Image(), tx = document.createElement('span'); im.src = old ? bookIcon().toDataURL() : go && hasSave ? homeHeart() : sprout(); tx.textContent = label; if (sub) { const i = document.createElement('small'); i.textContent = sub; tx.append(i); } b.append(im, tx); b.addEventListener('click', () => { game.klik('tik', go ? 1 : 0); fn(); }); btns.append(b); };
if (hasSave) button('Verder spelen', true, () => begin(false), lastSave());
button('Nieuw spel', !hasSave, () => (hasSave ? newGame() : kies()));
const olds = oldGames(), menus = game.hud.menus;
if (olds.length) button(olds.length > 1 ? 'Oude spellen' : 'Oud spel', false, pickOld, olds.length > 1 ? `${olds.length} bewaard` : olds[0].label, true);

// een nieuw spel wist niets: het huidige gaat naar de oude spellen. Is het daar vol, dan kies je zelf wat er weg mag.
function newGame() {
  if (olds.length < MAX_OLD) { menus.ask(`Een nieuw spel beginnen? Je huidige spel (${lastSave()}) blijft bewaard. Je vindt het terug op het startscherm.`, [{ label: 'Ja, nieuw spel', fn: () => kies() }, { label: 'Terug' }]); return; }
  menus.ask(`Er zijn al ${olds.length} oude spellen bewaard. Welk spel mag weg? Je huidige spel blijft bewaard.`, [{ label: 'Terug' }, ...olds.map((q) => ({ label: q.more, fn: () => menus.ask(`Dit spel voorgoed wissen?\n${q.more}`, [{ label: 'Terug', fn: newGame }, { label: 'Wissen en nieuw spel beginnen', fn: () => kies(q.raw) }]) }))], null, 'stapel');
}
// eerst kiezen wie je bent; pas daarna gaat er iets weg of naar de oude spellen
function kies(drop = null) { kiesHeld(startEl, game, (held, outfit) => begin(true, null, drop, held, outfit)); }
function pickOld() {
  menus.ask(`Met welk spel wil je verder?${hasSave ? ` Je huidige spel (${lastSave()}) blijft bewaard.` : ''}`, [...olds.map((q) => ({ label: q.more, fn: () => begin(false, q.raw) })), { label: 'Terug' }], null, 'stapel');
}

// Het startscherm verschijnt samen met de muziek. Een browser speelt pas geluid na een tik: mag het meteen, dan is het startscherm er
// direct; anders staat er eerst een klein openingsscherm waar je op tikt.
const music = game.music = new Music(), cover = document.createElement('div'); cover.className = 'cover'; cover.innerHTML = `<img src="${hart}" alt=""><p>Even laden...</p>`; startEl.append(cover);
const note = document.createElement('button'); note.className = 'wbtn musicbtn'; const label = () => { note.textContent = `Muziek ${music.on ? 'aan' : 'uit'}`; }; label();
note.addEventListener('click', (e) => { e.stopPropagation(); music.on = !music.on; label(); game.klik(music.on ? 'aan' : 'uit'); }); startEl.append(note);
const fb = document.createElement('button'), fbi = new Image(); fbi.src = envelop().toDataURL(); fb.className = 'wbtn musicbtn fbstart'; fb.append(fbi, 'Feedback geven'); // feedback.js
fb.addEventListener('click', (e) => { e.stopPropagation(); if (starting) return; game.klik('tik'); menus.fb.open(true); }); startEl.append(fb);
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

// old = met dit oude spel verder; drop = dit oude spel mag weg
async function begin(fresh, old = null, drop = null, held = 'frans', outfit = 'blauw') {
  if (starting) return;
  starting = true;
  await goFullscreenLandscape();
  if (old ? !swapGame(old) : fresh && !keepGame() && hasSave) { starting = false; menus.ask('Je huidige spel kon niet bewaard worden. Er is niets veranderd.', [{ label: 'Terug' }]); return; }
  if (drop) dropOld(drop);
  game.start({ fresh, held, outfit }); if (fresh) game._save();
  running = true;
  startEl.classList.add('hidden');
}

// Een browser bewaart de pagina een tijdje. Staat er intussen een nieuwe versie online, dan zijn de plaatjes van de oude versie weg.
// Daarom kijkt het startscherm even of dit nog de nieuwste is, en ververst het zichzelf als dat niet zo is. Eén keer per versie.
async function nieuwste() {
  const naam = (t) => (/assets\/index-[\w-]+\.js/.exec(t) || [''])[0], hier = naam([...document.scripts].map((q) => q.src).join(' ')); if (!hier) return;
  try {
    const r = await fetch(location.pathname + location.search, { cache: 'reload' }), daar = r.ok ? naam(await r.text()) : '';
    if (!daar || daar === hier || starting || running || sessionStorage.getItem('family-life-ververst') === daar) return;
    sessionStorage.setItem('family-life-ververst', daar); location.reload();
  } catch { /* geen verbinding: speel gewoon verder met deze versie */ }
}
nieuwste();

let last = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!running) { title.t += Math.max(0, dt); title.render(); return; }
  game.update(dt); music.play(game.wantsMusic, dt);
  if (!(game.flipper && game.flipper.open && game.flipper.S) && !(game.poolspel && game.poolspel.open && game.poolspel.fond) && !(game.schaakspel && game.schaakspel.open && game.schaakspel.klaar) && !(game.kommando && game.kommando.open && game.kommando.W)) game.render(); // de flipperkast, de pooltafel, het schaakbord en de shooter vullen het hele scherm
}
requestAnimationFrame(frame);

// Handig om te testen
window.__game = game; window.__cal = setCalendar;
