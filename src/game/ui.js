// Bouwstenen voor de menu's: houten lijsten, vakjes en knoppen als pixel-art, plus de opmaak.
import bordVerder from '../images/start/verder.webp';
import bordTik from '../images/start/tik.webp';
import bordNieuw from '../images/start/nieuw.webp';
import bordMuziek from '../images/start/muziek.webp';
import { canvas } from './pix.js';
import { folkCss } from './dorpsboek.js';
import { karakterCss } from './karakter.js';
import { phoneCss, winkelCss } from './telefoon.js';
import { gesprekCss } from './gesprek.js';
import { heldCss } from './held.js';
import { mailCss } from './mailcss.js';
import { feedbackCss } from './feedback.js';

const K = 4; // elk pixeltje vier keer vergroot, zodat de browser scherp schaalt
function nine(n, draw) { const c = canvas(n * K, n * K), g = c.getContext('2d'); draw((x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x * K, y * K, w * K, h * K); }, n); return c.toDataURL(); }
const ring = (R, n, d, tl, br = tl) => { R(d, d, n - 2 * d, 1, tl); R(d, d, 1, n - 2 * d, tl); R(d, n - 1 - d, n - 2 * d, 1, br); R(n - 1 - d, d, 1, n - 2 * d, br); };
// lijst: donkere rand, oranje hout met nerf, lichte binnenbies en koperen spijkers op de hoeken
const FRAME = () => nine(24, (R, n) => {
  ring(R, n, 0, '#4a1c10'); ring(R, n, 1, '#ffc070', '#b85c1c'); ring(R, n, 2, '#e88c34', '#d07428'); ring(R, n, 3, '#d07428', '#b85c1c'); ring(R, n, 4, '#8c3c14', '#ffd48c'); ring(R, n, 5, '#c88848', '#f8dca0');
  for (const [a, b] of [[0, 0], [n - 6, 0], [0, n - 6], [n - 6, n - 6]]) { R(a, b, 6, 6, '#4a1c10'); R(a + 1, b + 1, 4, 4, '#e88c34'); R(a + 1, b + 1, 4, 1, '#ffd090'); R(a + 1, b + 1, 1, 4, '#ffc070'); R(a + 1, b + 4, 4, 1, '#a04c18'); R(a + 4, b + 1, 1, 4, '#a04c18'); R(a + 2, b + 2, 2, 2, '#ffe8a0'); R(a + 3, b + 3, 1, 1, '#8c3c14'); }
});
const BUTTON = (on) => nine(16, (R, n) => { ring(R, n, 0, '#4a1c10'); ring(R, n, 1, on ? '#fff4b8' : '#ffd898', on ? '#c8781c' : '#a85820'); ring(R, n, 2, on ? '#ffd860' : '#eca458', on ? '#e8a030' : '#c87830'); });
const SLOT = (on) => nine(16, (R, n) => { ring(R, n, 0, on ? '#c82c1c' : '#c48450', on ? '#c82c1c' : '#ffe4ac'); ring(R, n, 1, on ? '#ff8060' : '#d89c64', on ? '#ff8060' : '#fcd89c'); });

export const uiCss = () => {
  const f = FRAME(), b = BUTTON(false), bo = BUTTON(true), s = SLOT(false), so = SLOT(true);
  return `
.fl { --u: clamp(1.6px, 0.485vh, 3.2px); font-family: 'Jersey 15', 'Courier New', monospace; font-weight: 400; color: #5a2410; -webkit-user-select: none; user-select: none; }
.fl button { font: inherit; color: inherit; cursor: pointer; touch-action: manipulation; }
.fl img { image-rendering: pixelated; } .fl img[src$="#fijn"] { image-rendering: auto; }
.wood { border: calc(var(--u) * 6) solid transparent; border-image: url(${f}) ${6 * K} / calc(var(--u) * 6) stretch; background: linear-gradient(#fcd494, #f0bc78 70%, #e8ac68); background-clip: padding-box; color: #5a2410; text-shadow: 0 1px 0 #ffe8bc; box-shadow: 0 calc(var(--u) * 3) 0 rgba(20, 8, 16, 0.35); }
.wbtn { border: calc(var(--u) * 3) solid transparent; border-image: url(${b}) ${3 * K} fill / calc(var(--u) * 3) stretch; background: none; padding: 0 calc(var(--u) * 6); min-height: calc(var(--u) * 21); font-size: calc(var(--u) * 11.5) !important; line-height: 1; display: inline-flex; align-items: center; justify-content: center; gap: calc(var(--u) * 3); white-space: nowrap; }
.wbtn { background: #e09848; background-clip: padding-box; } .wbtn.go { border-image-source: url(${bo}); background-color: #f8c040; }
.wbtn:active { transform: translateY(var(--u)); filter: brightness(0.93); } .wbtn:disabled { filter: grayscale(0.6) opacity(0.55); }
.wbtn img { height: calc(var(--u) * 13); }
.sl { position: relative; box-sizing: border-box; width: calc(var(--u) * 26); height: calc(var(--u) * 26); padding: 0; border: calc(var(--u) * 2) solid transparent; border-image: url(${s}) ${2 * K} / calc(var(--u) * 2) stretch; background: #ecb878; background-clip: padding-box; display: flex; align-items: center; justify-content: center; }
.sl.on { border-image-source: url(${so}); background-color: #ffe0a0; } .sl img { width: calc(var(--u) * 18); height: calc(var(--u) * 18); }
.sl .slotje { position: absolute; right: calc(var(--u) * 1); top: calc(var(--u) * 1); width: calc(var(--u) * 11) !important; height: calc(var(--u) * 13) !important; filter: none !important; }
.sl.dim img { filter: brightness(0) opacity(0.28); } .sl.poor img { filter: saturate(0.35) opacity(0.7); }
.sl i { position: absolute; right: calc(var(--u) * 0.5); bottom: calc(var(--u) * -1.5); font-style: normal; font-size: calc(var(--u) * 10); color: #fff; text-shadow: 1px 0 0 #3a1410, -1px 0 0 #3a1410, 0 1px 0 #3a1410, 0 -1px 0 #3a1410, 1.5px 1.5px 0 #3a1410; }

#fmenu { --u: clamp(1.3px, 0.485vh, 3.2px); position: fixed; inset: 0; z-index: 14; display: none; align-items: center; justify-content: center; background: rgba(18, 8, 28, 0.62); pointer-events: auto; font-size: calc(var(--u) * 11.5); line-height: 1.08; }
#fmenu.show { display: flex; animation: fpop 0.16s ease-out; } @keyframes fpop { from { opacity: 0; } }
#fmenu .win { position: relative; display: flex; flex-direction: column; box-sizing: border-box; width: min(97vw, calc(var(--u) * 400)); height: calc(var(--u) * 172); margin-top: calc(var(--u) * 21); }
#fmenu .talk .body { display: flex !important; gap: calc(var(--u) * 9); align-items: center; padding: calc(var(--u) * 6) !important; } #fmenu .talk img { height: min(76vh, calc(var(--u) * 150)); flex: none; border: calc(var(--u) * 1.5) solid #6a3a1c; } #fmenu .talk p { margin: 0 0 calc(var(--u) * 7); } #fmenu .win.small:has(.duo) { max-width: calc(var(--u) * 350); } #fmenu .talk .duo { display: grid; grid-template-columns: 1fr 1fr; column-gap: calc(var(--u) * 4); } #fmenu .talk .wbtn { display: block; width: 100%; box-sizing: border-box; white-space: normal; margin: 0 0 calc(var(--u) * 4); } #fmenu .talk .body > div { min-width: 0; flex: 1; }
#fmenu .win.small { width: auto; min-width: calc(var(--u) * 190); max-width: calc(var(--u) * 300); height: auto; margin: 0; } #fmenu .win.small .body { padding: calc(var(--u) * 7) calc(var(--u) * 10); white-space: pre-line; display: block; }
#fmenu .win.brief { max-width: 98vw; } #fmenu .talk.brief .body { gap: calc(var(--u) * 6); padding: calc(var(--u) * 4) !important; } #fmenu .talk.brief img { height: auto; width: min(68vw, 118vh); aspect-ratio: 4 / 3; } #fmenu .talk.brief .body > div { flex: 0 1 calc(var(--u) * 84); }
#fmenu .win.bare { margin-top: 0; }
#fmenu .tabs { position: absolute; left: calc(var(--u) * 6); top: calc(var(--u) * -27); display: flex; gap: calc(var(--u) * 1.5); }
#fmenu .tab { height: calc(var(--u) * 24); min-width: calc(var(--u) * 26); padding: 0 calc(var(--u) * 4); border: calc(var(--u) * 3) solid transparent; border-bottom: 0; border-image: url(${b}) ${3 * K} / calc(var(--u) * 3) stretch; background: #d08c48; background-clip: padding-box; display: flex; align-items: center; gap: calc(var(--u) * 2.5); }
#fmenu .tab img { height: calc(var(--u) * 15); } #fmenu .tab.on { background-color: #fcd494; border-image-source: url(${bo}); } #fmenu .tab span { display: none; } #fmenu .tab.on span { display: inline; }
#fmenu .x { position: absolute; right: calc(var(--u) * -5); top: calc(var(--u) * -11); width: calc(var(--u) * 24); height: calc(var(--u) * 24); padding: 0; z-index: 2; color: #d02818; font-size: calc(var(--u) * 20) !important; border: calc(var(--u) * 3) solid transparent; border-image: url(${b}) ${3 * K} fill / calc(var(--u) * 3) stretch; background: #fff0c8; background-clip: padding-box; line-height: 0.7; text-shadow: none; }
#fmenu .x svg { width: 72%; display: block; margin: auto; }
#fmenu .body { flex: 1; min-height: 0; display: flex; gap: calc(var(--u) * 7); padding: calc(var(--u) * 5) calc(var(--u) * 7); box-sizing: border-box; }
#fmenu .grid { display: grid; grid-template-columns: repeat(var(--n, 9), calc(var(--u) * 26)); gap: calc(var(--u) * 1.5); align-content: start; }
.sl .ic { width: auto !important; }
/* koken: past ook op een smal scherm, en is de uitleg rechts te lang, dan wordt die een slagje kleiner (passend() in menus.js) */
#fmenu.kook .body { --uk: min(clamp(1.3px, 0.485vh, 3.2px), 0.218vw); --u: var(--uk); } #fmenu.kook .side { --u: calc(var(--uk) * var(--k, 1)); font-size: calc(var(--u) * 11.5); } #fmenu.kook .side > * { flex-shrink: 0; max-width: 100%; } #fmenu.kook .side .grow { flex: 1 0 auto; }
#fmenu .voorraad { grid-template-columns: repeat(12, calc(var(--u) * 19)); } #fmenu .voorraad .sl { width: calc(var(--u) * 19); height: calc(var(--u) * 19); } #fmenu .voorraad .sl img { width: calc(var(--u) * 14); height: calc(var(--u) * 14); }
#fmenu .side { flex: 1; padding-top: calc(var(--u) * 6); min-width: 0; display: flex; flex-direction: column; align-items: center; text-align: center; gap: calc(var(--u) * 3); }
#fmenu .side .pic { width: calc(var(--u) * 36); height: calc(var(--u) * 36); } #fmenu .side .pic img { width: calc(var(--u) * 27); height: calc(var(--u) * 27); } #fmenu .side .pic img[src$="#fijn"] { width: calc(var(--u) * 32); height: calc(var(--u) * 32); } #fmenu .side .pic.eten { width: calc(var(--u) * 58); height: calc(var(--u) * 48); flex: none; overflow: hidden; } #fmenu .side .pic.eten img { width: calc(var(--u) * 54); height: calc(var(--u) * 54); }
#fmenu h3 { margin: 0; font-weight: 400; font-size: calc(var(--u) * 15); line-height: 1; } #fmenu p { margin: 0; } #fmenu small { font-size: calc(var(--u) * 10); color: #8a4c24; display: block; }
#fmenu .row { display: flex; align-items: center; gap: calc(var(--u) * 3); } #fmenu .ic { height: calc(var(--u) * 12); vertical-align: middle; }
#fmenu .side .row { flex-wrap: wrap; justify-content: center; } #fmenu .grow { flex: 1; min-height: 0; } #fmenu .scroll { overflow-y: auto; touch-action: pan-y; scrollbar-width: none; }
#fmenu .good { color: #2c7020; } #fmenu .bad { color: #b82818; }
#fmenu .cut { height: calc(var(--u) * 3); background: linear-gradient(#b87038 34%, #ffe8b4 34% 67%, transparent 67%); margin: calc(var(--u) * 3) 0; flex: none; align-self: stretch; }

#fmenu .boek .tabs { right: calc(var(--u) * 22); } #fmenu .boek .tab { flex: 1 1 auto; min-width: 0; padding: 0; flex-direction: column; justify-content: center; gap: 0; line-height: 0.9; } #fmenu .boek .tab img { height: calc(var(--u) * 12); } #fmenu .boek .tab span { display: block; font-size: calc(var(--u) * 9); white-space: nowrap; }
#fmenu .medals { flex: 1; display: flex; flex-direction: column; min-width: 0; } #fmenu .mg { display: grid; grid-template-columns: 1fr 1fr; gap: 0 calc(var(--u) * 7); margin-top: calc(var(--u) * 2); }
#fmenu .md { box-sizing: border-box; width: 100%; display: flex; align-items: center; gap: calc(var(--u) * 2); height: calc(var(--u) * 12.5); background: none; border: 0; padding: 0 calc(var(--u) * 2); text-align: left; text-shadow: inherit; font-size: calc(var(--u) * 10.5); line-height: 0.85; } #fmenu .md.on { background: #fff0c4; box-shadow: 0 0 0 var(--u) #c82c1c; } #fmenu .md .nm { flex: 1; min-width: 0; white-space: nowrap; } #fmenu .md em { display: block; height: calc(var(--u) * 2.5); margin-top: calc(var(--u) * 0.5); background: #c08448; } #fmenu .md em i { display: block; height: 100%; background: #58b030; } #fmenu .md > img { height: calc(var(--u) * 11.6); } #fmenu .md > img.bs { height: calc(var(--u) * 8); flex: none; } #fmenu .md .row { flex: none; width: calc(var(--u) * 26); gap: calc(var(--u) * 1.5); }
#fmenu .mt { display: flex; align-items: center; gap: calc(var(--u) * 5); height: calc(var(--u) * 25); padding: 0 calc(var(--u) * 11) 0 calc(var(--u) * 2); line-height: 1; } #fmenu .mt img { height: calc(var(--u) * 23); flex: none; }
#fmenu .vks { flex: none; width: calc(var(--u) * 104); display: flex; flex-direction: column; gap: calc(var(--u) * 2); } #fmenu .vk { height: calc(var(--u) * 22); display: flex; align-items: center; gap: calc(var(--u) * 3); padding: 0 calc(var(--u) * 4); border: var(--u) solid #c48450; background: #ecb878; text-align: left; text-shadow: inherit; } #fmenu .vk.on { background: #ffe8b0; border-color: #c82c1c; } #fmenu .vk img { width: calc(var(--u) * 14); height: calc(var(--u) * 14); object-fit: contain; } #fmenu .vk .st { width: calc(var(--u) * 10); height: calc(var(--u) * 10); } #fmenu .vk span { flex: 1; } #fmenu .vk b { font-weight: 400; } #fmenu .vk.med { margin-top: auto; }
#fmenu .vr { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: calc(var(--u) * 3); } #fmenu .kts { flex: 1; min-height: 0; display: flex; gap: calc(var(--u) * 5); padding-right: calc(var(--u) * 7); } #fmenu .kt { flex: 1; min-width: 0; box-sizing: border-box; padding: calc(var(--u) * 3) calc(var(--u) * 5); text-align: center; display: flex; flex-direction: column; align-items: center; background: #ffe4ac; border: var(--u) solid #c48450; } #fmenu .kt.leeg { justify-content: center; background: none; } #fmenu .kt.straks { border-color: #e8a018; background: #fff0c4; } #fmenu .kt > small { font-size: calc(var(--u) * 11); } #fmenu .kt.nu > small { color: #2c7020; } #fmenu .kt.straks > small { color: #b05008; } #fmenu .kt h3 { font-size: calc(var(--u) * 13); margin: calc(var(--u) * 2) 0; } #fmenu .kt p { font-size: calc(var(--u) * 10); line-height: 1; }
#fmenu .kp { width: calc(var(--u) * 44); height: calc(var(--u) * 40); flex: none; display: flex; align-items: center; justify-content: center; margin-top: calc(var(--u) * 2); } #fmenu .kp img { width: calc(var(--u) * 36); height: calc(var(--u) * 36); object-fit: contain; } #fmenu .kp img.wie { width: calc(var(--u) * 38); height: calc(var(--u) * 40); object-fit: cover; object-position: 50% 25%; border: var(--u) solid #6a3a1c; box-sizing: border-box; }
#fmenu .bar { position: relative; flex: 1; height: calc(var(--u) * 11); background: #b87840; border: var(--u) solid #8c4c20; box-sizing: border-box; min-width: calc(var(--u) * 60); } #fmenu .bar i { position: absolute; left: 0; top: 0; bottom: 0; background: linear-gradient(#a8e060 35%, #58b030 35%); } #fmenu .bar span { position: absolute; inset: 0; text-align: center; font-size: calc(var(--u) * 9.5); line-height: calc(var(--u) * 9); color: #fff; text-shadow: 1px 1px 0 #3a1410, -1px 0 0 #3a1410, 0 -1px 0 #3a1410; }

${folkCss}
${karakterCss}
${phoneCss}
${winkelCss}
${gesprekCss()}
${heldCss()}
${mailCss}
${feedbackCss}
#fmenu .qs .vk { height: calc(var(--u) * 25); } #fmenu .qs .vk span { line-height: 1; } #fmenu .qs .vk small { display: block; font-size: calc(var(--u) * 9); } #fmenu .qr { flex: 1; min-width: 0; padding-right: calc(var(--u) * 7); } #fmenu .qr .doe { color: #b01830; margin-top: calc(var(--u) * 2); } #fmenu .qr .vt { margin-top: calc(var(--u) * 4); } #fmenu .qr > .bar { margin-top: calc(var(--u) * 3); } #fmenu .qr .qb { margin: calc(var(--u) * 3) 0; }
#fmenu .br { display: flex; align-items: center; gap: calc(var(--u) * 4); padding: calc(var(--u) * 2) calc(var(--u) * 4); margin-top: calc(var(--u) * 3); background: #ffe4ac; border: var(--u) solid #c48450; } #fmenu .br.klaar { border-color: #58b030; background: #f0f4b8; } #fmenu .br > img { width: calc(var(--u) * 18); height: calc(var(--u) * 18); object-fit: contain; } #fmenu .br > span:not(.row) { flex: 1; min-width: 0; line-height: 1; } #fmenu .br small { display: block; } #fmenu .br b { font-weight: 400; }
#fmenu .quest { flex: 1.25; min-width: 0; } #fmenu .list { flex: 1; min-width: 0; }
#fmenu .ln { display: flex; gap: calc(var(--u) * 3); align-items: center; min-height: calc(var(--u) * 13.5); } #fmenu .ck { width: calc(var(--u) * 9); height: calc(var(--u) * 9); flex: none; box-sizing: border-box; border: var(--u) solid #8c4c20; background: #ffe8bc; } #fmenu .ck.v { background: #58b030; box-shadow: inset 0 0 0 var(--u) #b8f080; } #fmenu .ln.v { color: #8a5c34; }
#fmenu .note .kop { display: flex; align-items: center; justify-content: center; gap: calc(var(--u) * 6); text-align: left; line-height: 1; } #fmenu .note .kop h3 { margin: 0; }
#fmenu .note .wie { width: calc(var(--u) * 33); height: calc(var(--u) * 33); object-fit: cover; object-position: 50% 22%; border: calc(var(--u) * 1.5) solid #fff; box-shadow: 0 var(--u) calc(var(--u) * 2) rgba(70, 30, 10, 0.45); flex: none; }
#fmenu .note.kiss { background: #ffd4e4 !important; }
#fmenu .note .lips { position: absolute; right: calc(var(--u) * 5); bottom: calc(var(--u) * 38); height: calc(var(--u) * 15); transform: rotate(-14deg); image-rendering: pixelated; }
#fmenu .board { position: relative; background: repeating-conic-gradient(#c88c50 0 25%, #c08448 0 50%) 0 0 / calc(var(--u) * 6) calc(var(--u) * 6); box-shadow: inset 0 0 0 var(--u) #7c4420; align-items: center; justify-content: space-evenly; }
#fmenu .note { position: relative; width: calc(var(--u) * 122); min-height: calc(var(--u) * 126); box-sizing: border-box; padding: calc(var(--u) * 8) calc(var(--u) * 6) calc(var(--u) * 5); line-height: 1.02; background: #fff6dc; color: #4a3428; text-shadow: none; box-shadow: calc(var(--u) * 2) calc(var(--u) * 2) 0 rgba(70, 30, 10, 0.4); display: flex; flex-direction: column; align-items: center; text-align: center; gap: calc(var(--u) * 2); font-size: calc(var(--u) * 10.5); }
#fmenu .note:nth-child(2) { background: #fff098; transform: rotate(1deg); } #fmenu .note:nth-child(3) { background: #d4f0ff; transform: rotate(-0.8deg); } #fmenu .note:nth-child(1) { transform: rotate(-1deg); }
#fmenu .note .pn { position: absolute; top: calc(var(--u) * -4); left: 50%; width: calc(var(--u) * 10); margin-left: calc(var(--u) * -5); } #fmenu .note h3 { font-size: calc(var(--u) * 12.5); color: #a83018; }

#fstart { position: fixed; inset: 0; z-index: 13; transition: opacity 0.7s; } #fstart.hidden { opacity: 0; pointer-events: none; }
#fstart .btns { position: absolute; left: 1.8vw; bottom: calc(var(--u) * 5); display: flex; gap: calc(var(--u) * 3); animation: fbtn 0.5s 0.9s both; } @keyframes fbtn { from { opacity: 0; transform: translateY(40px); } }
#fstart.wait .btns, #fstart.wait .musicbtn { visibility: hidden; }
#fstart .cover { position: absolute; inset: 0; z-index: 5; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: calc(var(--u) * 3); background: radial-gradient(ellipse at 50% 42%, #2c1c5890 0, #1c1244c0 45%, #0c0828ec 100%); opacity: 0; visibility: hidden; pointer-events: none; transition: opacity 0.9s, visibility 0.9s; } #fstart.wait .cover { opacity: 1; visibility: visible; pointer-events: auto; transition: none; }
#fstart .cover::before { content: ''; position: absolute; left: 50%; top: 42%; width: calc(var(--u) * 330); height: calc(var(--u) * 330); transform: translate(-50%, -50%); background: radial-gradient(circle, #ffb87870 0, #f0709048 32%, #f0709000 68%); }
#fstart .cover img { position: relative; height: calc(var(--u) * 133); image-rendering: pixelated; } #fstart .cover p { position: relative; margin: 0; box-sizing: border-box; width: calc(var(--u) * 170); height: calc(var(--u) * 35.3); padding-bottom: calc(var(--u) * 3); display: grid; place-items: center; line-height: 1; font-size: calc(var(--u) * 18); color: #4a1c10; text-shadow: 0 1px 0 #fff4b8; background: url(${bordTik}) 0 0 / 100% 100% no-repeat; image-rendering: pixelated; }
#fstart .cover.tik img { animation: klop 1.3s ease-in-out infinite; } @keyframes klop { 0%, 40%, 100% { transform: scale(1); } 12% { transform: scale(1.05); } 22% { transform: scale(1.01); } 30% { transform: scale(1.035); } }
#fstart .btns .wbtn { box-sizing: border-box; width: calc(var(--u) * 77); height: calc(var(--u) * 36); padding: 0 calc(var(--u) * 5) calc(var(--u) * 2); font-size: calc(var(--u) * 12) !important; color: #fff2d0; text-shadow: 0 calc(var(--u) * 1) 0 #3c1410, 1px 0 0 #3c1410, -1px 0 0 #3c1410; border: 0; background: url(${bordNieuw}) 0 0 / 100% 100% no-repeat; image-rendering: pixelated; justify-content: center; gap: calc(var(--u) * 3); text-align: left; line-height: 0.95; white-space: nowrap; }
#fstart .btns .wbtn.go { width: calc(var(--u) * 111); font-size: calc(var(--u) * 14.5) !important; color: #4a1c10; text-shadow: 0 1px 0 #fff4b8; background-image: url(${bordVerder}); } #fstart .btns .wbtn img { height: calc(var(--u) * 17); flex: none; } #fstart .btns .wbtn:not(.go) img { margin: 0 calc(var(--u) * -4) 0 calc(var(--u) * -3); } #fstart .btns .wbtn:active { transform: translateY(var(--u)); filter: brightness(0.92); }
@media (max-aspect-ratio: 19/10) { #fstart .btns { flex-direction: column; } #fstart .btns .wbtn:not(.go) { width: calc(var(--u) * 111); } } /* smal scherm: onder elkaar, zodat Frans en Ingrid vrij blijven */
#fstart .btns .wbtn.oud { width: calc(var(--u) * 92); position: absolute; left: 0; bottom: calc(100% + var(--u) * 2); justify-content: flex-start; } #fstart .btns .wbtn.oud img { height: calc(var(--u) * 14); margin: 0; }
#fmenu .pakken .row { gap: calc(var(--u) * 6); } #fmenu .pakken .wbtn { flex-direction: column; padding: calc(var(--u) * 4); gap: calc(var(--u) * 2); min-width: calc(var(--u) * 72); } #fmenu .pakken .wbtn img { width: calc(var(--u) * 62); height: calc(var(--u) * 72); object-fit: cover; object-position: top; image-rendering: auto; }
#fmenu .sproei .row { display: grid; grid-template-columns: 1fr 1fr; } #fmenu .stapel .row { flex-direction: column; align-items: stretch; }
#fstart .btns small { display: block; font-size: 0.62em; opacity: 0.85; margin-top: calc(var(--u) * 1.5); }
#fstart .musicbtn { box-sizing: border-box; width: calc(var(--u) * 66); height: calc(var(--u) * 20.3); min-height: 0; color: #fff2d0; text-shadow: 0 1px 0 #3c1410; border: 0; background: url(${bordMuziek}) 0 0 / 100% 100% no-repeat; image-rendering: pixelated; position: absolute; right: 1.6vw; top: 1.5vh; padding: 0 0 calc(var(--u) * 2); justify-content: center; font-size: calc(var(--u) * 9.5) !important; }

#fmini { position: fixed; inset: 0; z-index: 15; display: none; align-items: center; justify-content: center; background: rgba(18, 8, 28, 0.7); pointer-events: auto; touch-action: none; }
#fmini.show { display: flex; animation: fpop 0.16s ease-out; } #fmini .win { position: relative; padding: 0; line-height: 0; background: #2a1810; } #fmini canvas { display: block; height: calc(var(--u) * 176); image-rendering: pixelated; touch-action: none; }
#fmini .cap { position: absolute; left: calc(50% - var(--u) * 6); top: calc(var(--u) * -10); transform: translateX(-50%); white-space: nowrap; line-height: 1; padding: calc(var(--u) * 1) calc(var(--u) * 7) calc(var(--u) * 2); font-size: calc(var(--u) * 13); pointer-events: none; }
#fmini .x { position: absolute; right: calc(var(--u) * -10); top: calc(var(--u) * -10); }
`;
};
export const CROSS = '<svg viewBox="0 0 9 9" shape-rendering="crispEdges"><path fill="#7c1410" d="M0 1h2v1h1v1h1v1h1V3h1V2h1V1h2v2H8v1H7v1H6v1h1v1h1v1h1v1H7V8H6V7H5V6H4v1H3v1H2v1H0V7h1V6h1V5h1V4H2V3H1V2H0z"/><path fill="#e83820" d="M0 0h2v1h1v1h1v1h1V2h1V1h1V0h2v2H8v1H7v1H6v1h1v1h1v1h1v1H7V7H6V6H5V5H4v1H3v1H2v1H0V6h1V5h1V4h1V3H2V2H1V1H0z"/></svg>';
