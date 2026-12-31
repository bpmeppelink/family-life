// Startscherm: zomeravond bij het huis. De plaat komt uit scripts/startscherm.py, het logo uit scripts/logo.py; hier bewegen alleen de kleine dingen.
// De drie platen zitten in het script zelf (?inline): zo kan het startscherm nooit zonder beeld staan als er net een nieuwe versie online is gezet.
import avond from '../images/start/avond.webp?inline';
import logo from '../images/start/logo.webp?inline';
import wieken from '../images/start/wieken.webp?inline';

// wie er naast Ingrid op het bankje zit: Frans staat op de plaat zelf, de anderen en de kip (nog niet gekozen) zijn een stukje dat eroverheen gaat
const BANK = import.meta.glob('../images/start/bank-*.webp', { eager: true, import: 'default', query: '?inline' }), BX = 440, BY = 316;
const load = (src) => Object.assign(new Image(), { src }), BACK = load(avond), LOGO = load(logo), WIEK = load(wieken);
const BW = 900, BH = 420, VIEW = 360;             // maat van de plaat; zo hoog is het beeld op een liggende telefoon
const MOLEN = [140, 183], WW = 76, WN = 12;         // as van de molen; de wieken staan in WN standen van een kwartslag
const CHIM = [781, 62], LAMPS = [[632, 298], [812, 298]]; // schoorsteen en buitenlampen, op de plaat
const DOTS = [...Array(16).keys()].map((i) => [150 + ((i * 97) % 420), 296 + ((i * 53) % 80), i * 1.7]); // vuurvliegjes

export class Title {
  constructor(cv, wie = 'frans') { this.cv = cv; this.t = 0; const b = BANK[`../images/start/bank-${wie}.webp`]; this.bank = b ? load(b) : null; }
  resize(W, H) {
    this.S = Math.max(1, Math.floor(H / VIEW)); if (H / this.S > BH) this.S = H / BH; if (W / this.S > BW) this.S = W / BW;
    this.w = W / this.S; this.h = H / this.S; this.x = Math.min(0, Math.round(this.w - BW)); this.y = Math.round(this.h - BH); // huis altijd rechts in beeld, hek onderaan
  }
  render() {
    const c = this.cv.getContext('2d'), { S, t, w, x, y } = this; if (!BACK.naturalWidth || !LOGO.naturalWidth || (this.bank && !this.bank.naturalWidth)) return;
    c.setTransform(S, 0, 0, S, 0, 0); c.imageSmoothingEnabled = false; c.globalAlpha = 1; c.drawImage(BACK, x, y); if (this.bank) c.drawImage(this.bank, x + BX, y + BY);
    if (WIEK.naturalWidth) c.drawImage(WIEK, (Math.floor(t * 5) % WN) * WW, 0, WW, WW, x + MOLEN[0] - WW / 2, y + MOLEN[1] - WW / 2, WW, WW);
    for (let i = 0; i < 7; i++) { // rook, roze van de avondzon
      const k = (t * 0.13 + i / 7) % 1, r = 3 + k * 10, a = Math.round(x + CHIM[0] + 4 + k * 34 + Math.sin(k * 7 + i) * 4), b = Math.round(y + CHIM[1] - k * 58);
      c.globalAlpha = 0.6 * (1 - k); for (const [m, q, col] of [[0, 1, '#a86c98'], [-1, 0.75, '#e8a0a8'], [-2, 0.45, '#ffd8c0']]) { c.fillStyle = col; for (let j = -r * q; j < r * q; j++) { const u = Math.sqrt(r * r * q * q - j * j); c.fillRect(Math.round(a + m - u), Math.round(b + m + j), Math.round(u * 2), 1); } }
    }
    c.globalAlpha = 0.1 + 0.05 * Math.sin(t * 5) * Math.sin(t * 3.1); c.fillStyle = '#ffe890'; for (const [a, b] of LAMPS) for (const r of [6, 12, 18]) c.fillRect(x + a - r, y + b - r, r * 2, r * 2);
    for (const [a, b, p] of DOTS) { const k = Math.sin(t * 1.3 + p * 2); if (k < 0) continue; const u = Math.round(x + a + Math.sin(t * 0.4 + p) * 14), v = Math.round(y + b + Math.sin(t * 0.7 + p * 3) * 7); c.globalAlpha = k * 0.35; c.fillStyle = '#e8f870'; c.fillRect(u - 1, v - 1, 4, 4); c.globalAlpha = k; c.fillStyle = '#ffffd0'; c.fillRect(u, v, 2, 2); }
    if (this.wacht) return;
    c.globalAlpha = 1; // het logo valt naar binnen en veert even na
    const z = Math.min(1, (w - 60) / 720), k = Math.min(1, t / 0.9), f = k < 1 ? 1 - Math.abs(Math.cos(k * k * Math.PI * 1.5)) * (1 - k) : 1;
    c.drawImage(LOGO, Math.round(Math.max(4, (w - 276 - LOGO.width * z) / 2)), Math.round(-160 + 164 * f), LOGO.width * z, LOGO.height * z);
  }
}
