// Feedback geven: de speler typt een bericht en verstuurt het zelf via het deelmenu van de telefoon (WhatsApp, mail of wat hij zelf wil).
// Het spel verstuurt dus zelf niets, en er staat bewust geen adres, nummer of naam van de maker in: deze code is openbaar.
import { makeSprite } from './pix.js';

export const envelop = () => makeSprite(16, 13, (p) => { p.rect(1, 2, 14, 10, '#fff6dc'); p.rect(1, 11, 14, 1, '#dcb880'); p.line(1, 2, 7, 7, '#a8703c'); p.line(14, 2, 8, 7, '#a8703c'); p.rect(6, 6, 4, 3, '#e03848'); p.rect(7, 9, 2, 1, '#a81c30'); });
const SLEUTEL = 'family-life-feedback', MAX = 1500;
const lees = () => { try { return localStorage.getItem(SLEUTEL) || ''; } catch { return ''; } };

export class Feedback {
  constructor(menus) {
    this.m = menus; this.tekst = lees(); this.stand = 'typ'; const el = menus.el; // het bericht blijft bewaard, ook als de telefoon het spel sluit tijdens het delen
    el.addEventListener('input', (e) => { if (e.target.id !== 'fbtekst') return; this.zet(e.target.value); this.knop(); });
    for (const n of ['keydown', 'keyup']) el.addEventListener(n, (e) => { if (e.target.id === 'fbtekst') e.stopPropagation(); }); // anders loopt Frans mee met wat je typt
    el.addEventListener('focusin', () => this.maat()); el.addEventListener('focusout', () => this.maat());
    el.addEventListener('mousedown', (e) => { if (e.target.closest('.fbdicht')) e.preventDefault(); }); // eerst de tik, dan pas het toetsenbord weg
    const vv = window.visualViewport; if (vv) for (const n of ['resize', 'scroll']) vv.addEventListener(n, () => this.maat());
  }
  get veld() { return this.m.el.querySelector('#fbtekst'); }
  get leeg() { return !this.tekst.trim(); }
  zet(t) { this.tekst = t; try { if (t) localStorage.setItem(SLEUTEL, t); else localStorage.removeItem(SLEUTEL); } catch { /* dan blijft het alleen bewaard zolang het spel open is */ } }
  knop() { const b = this.m.el.querySelector('[data-a="fbstuur"]'); if (b) b.disabled = this.leeg; }
  // titel = geopend vanaf het startscherm: dan is er nog geen spel geladen en ga je daar ook weer naar terug
  open(titel = false) { this.titel = titel; this.stand = 'typ'; this.hoog = window.innerHeight; this.m.open({ id: 'feedback' }); }
  // Het toetsenbord bedekt op een liggende telefoon de helft van het scherm. Dan vult alleen het tekstvak wat er overblijft.
  maat() {
    const w = this.m.el.querySelector('.win.fb'); if (!w) return; const vv = window.visualViewport, h = vv ? vv.height : window.innerHeight, typt = document.activeElement === this.veld && h < this.hoog * 0.75;
    w.classList.toggle('typt', typt); w.style.cssText = typt ? `top:${vv ? vv.offsetTop : 0}px;height:${h}px` : '';
  }
  uit() { if (this.titel) this.m.close(); else this.m.book('options'); }
  bericht() { const s = this.m.s; return `Feedback over Happy Home Valley:\n\n${this.tekst.trim()}\n\n(${this.titel ? '' : `Speldag ${s.day}, niveau ${s.level}, `}scherm ${window.innerWidth}x${window.innerHeight})`; }
  // tekst na het delen: de telefoon vertelt niet of het bericht echt verstuurd is, dus het blijft staan tot de speler op Klaar tikt
  async stuur() {
    if (this.leeg || this.bezig) return; const text = this.bericht(); this.bezig = true; let stand = '';
    try { if (navigator.share) { await navigator.share({ title: 'Feedback over Happy Home Valley', text }); stand = 'gedeeld'; } } catch (e) { if (e.name === 'AbortError') stand = 'typ'; } // teruggegaan zonder te kiezen
    if (!stand) stand = (await this.kopie(text)) ? 'kopie' : 'mis';
    this.bezig = false; this.stand = stand; if (this.m.view && this.m.view.id === 'feedback') this.m.draw();
  }
  async kopie(t) {
    try { await navigator.clipboard.writeText(t); return true; } catch { /* oude browser: via een tekstvak */ }
    const a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;opacity:0;user-select:text;-webkit-user-select:text'; document.body.append(a); a.select(); let ok = false; try { ok = document.execCommand('copy'); } catch { /* lukt niet */ } a.remove(); return ok;
  }
  act(v) {
    if (v === 'klaar') { this.zet(''); this.uit(); } else if (v === 'terug') this.uit(); else if (v === 'toets') this.veld.blur(); else if (v === 'typ') { this.stand = 'typ'; this.m.draw(); }
  }
  html() {
    const m = this.m, tabs = [['feedback', 'Feedback geven', m.ic.feedback ||= envelop().toDataURL()]], frame = (b) => m.frame(`<div class="body">${b}</div>`, { tabs, on: 'feedback', cls: 'fb' });
    if (this.stand === 'gedeeld' || this.stand === 'kopie') {
      const uitleg = this.stand === 'kopie' ? 'Je bericht is gekopieerd. Open WhatsApp of je mail, plak het in een bericht en stuur het naar de maker van het spel.' : 'Heb je het bericht verstuurd? Dan leest de maker het. Is het niet gelukt, probeer het dan nog een keer.';
      return frame(`<div class="side fbklaar"><img class="harts" src="${m.ic.heart}"><h3>Bedankt!</h3><p>${uitleg}</p><div class="row">${m.btn('Terug naar bericht', 'fb:typ')}${m.btn('Klaar', 'fb:klaar', { go: true })}</div></div>`);
    }
    const t = this.tekst.replace(/&/g, '&amp;').replace(/</g, '&lt;');
    return frame(`<div class="fbk"><p class="fbuit">Wat vind je leuk, wat kan beter, of wat ging er mis?</p><textarea id="fbtekst" maxlength="${MAX}" aria-label="Jouw feedback" placeholder="Tik hier en typ je bericht">\n${t}</textarea>
      <div class="fbo"><small>${this.stand === 'mis' ? '<span class="bad">Delen lukt niet in deze browser. Maak een schermfoto van je bericht en stuur die.</span>' : `Tik op Versturen en stuur het via WhatsApp of mail naar de maker van dit spel. ${this.titel ? 'Je schermmaat gaat' : 'Je speldag, niveau en schermmaat gaan'} mee.`}</small>${m.btn('Terug', 'fb:terug')}${m.btn('Versturen', 'fbstuur', { go: true, off: this.leeg })}</div><button class="wbtn go fbdicht" data-a="fb:toets">Klaar</button></div>`);
  }
}

export const feedbackCss = `
#fmenu .fbgroot { min-height: calc(var(--u) * 33); padding: 0 calc(var(--u) * 13); font-size: calc(var(--u) * 16) !important; gap: calc(var(--u) * 6); } #fmenu .fbgroot img { height: calc(var(--u) * 19); image-rendering: pixelated; }
#fstart .musicbtn.fbstart { top: auto; bottom: calc(var(--u) * 5); width: calc(var(--u) * 110); height: calc(var(--u) * 32); font-size: calc(var(--u) * 12) !important; gap: calc(var(--u) * 3); } #fstart .fbstart img { margin: 0; height: calc(var(--u) * 14); image-rendering: pixelated; }
#fmenu .fbk { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: calc(var(--u) * 4); padding-top: calc(var(--u) * 3); }
#fmenu .fbk textarea { flex: 1; min-height: 0; box-sizing: border-box; width: 100%; resize: none; padding: calc(var(--u) * 4) calc(var(--u) * 5); border: calc(var(--u) * 1.5) solid #8c4c20; border-radius: 0; outline: none; background: #fff6dc; color: #4a3020; font: inherit; line-height: 1.15; -webkit-user-select: text; user-select: text; touch-action: pan-y; }
#fmenu .fbk textarea:focus { border-color: #d07818; background: #fffaec; } #fmenu .fbk textarea::placeholder { color: #94683f; opacity: 1; }
#fmenu .fbo { display: flex; align-items: center; gap: calc(var(--u) * 4); } #fmenu .fbo small { flex: 1; line-height: 1.05; } #fmenu .fbo .wbtn { flex: none; } #fmenu .fbdicht { display: none; }
#fmenu .fbklaar { justify-content: center; gap: calc(var(--u) * 7); } #fmenu .fbklaar p { max-width: calc(var(--u) * 260); } #fmenu .fbklaar .harts { height: calc(var(--u) * 26); image-rendering: pixelated; }
#fmenu .win.fb.typt { position: fixed; left: 0; width: 100%; margin: 0; z-index: 3; } #fmenu .typt .tabs, #fmenu .typt .x, #fmenu .typt .fbuit, #fmenu .typt .fbo { display: none; }
#fmenu .typt .body { padding: calc(var(--u) * 2); } #fmenu .typt .fbk { flex-direction: row; align-items: center; padding: 0; } #fmenu .typt textarea { align-self: stretch; } #fmenu .typt .fbdicht { display: block; flex: none; }
`;
