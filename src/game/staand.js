// Rechtop spelen op een telefoon, terwijl de rest van het spel liggend is. Eerst vragen we de telefoon zelf om te draaien; mag dat niet (geen volledig scherm, of een
// browser die het niet kent) en blijft het venster liggend omdat draaien op slot staat, dan draaien we het beeld zelf een kwartslag, zodat het klopt als je je telefoon rechtop houdt.
const slot = (hoe) => { try { return Promise.resolve(screen.orientation.lock(hoe)).catch(() => {}); } catch { return Promise.resolve(); } };
export class Staand {
  constructor(el, maat) { this.el = el; this.w = innerWidth; this.h = innerHeight; this.draai = 0; const doe = () => { if (this.open) { this.meet(); maat(); } }; window.addEventListener('resize', doe); if (screen.orientation && screen.orientation.addEventListener) screen.orientation.addEventListener('change', doe); }
  get telefoon() { return matchMedia('(pointer: coarse)').matches && Math.min(innerWidth, innerHeight) < 600; }
  async aan() { this.open = true; document.body.classList.add('rechtop'); if (this.telefoon) await Promise.race([slot('portrait'), new Promise((ok) => { setTimeout(ok, 700); })]); this.meet(); }
  uit() { const t = this.telefoon; this.open = false; document.body.classList.remove('rechtop'); if (t) slot('landscape'); }
  meet() {
    const w = innerWidth, h = innerHeight, s = this.el.style; this.draai = this.telefoon && w > h ? ((screen.orientation && screen.orientation.angle) === 270 ? 1 : -1) : 0; [this.w, this.h] = this.draai ? [h, w] : [w, h]; // de kant waar de telefoon rechtop uitkomt
    s.inset = 'auto'; s.left = s.top = '0'; s.width = `${this.w}px`; s.height = `${this.h}px`; s.transformOrigin = '0 0'; s.transform = this.draai === 0 ? 'none' : this.draai < 0 ? `translate(0, ${h}px) rotate(-90deg)` : `translate(${w}px, 0) rotate(90deg)`;
  }
  punt(e) { return this.draai === 0 ? [e.clientX, e.clientY] : this.draai < 0 ? [innerHeight - e.clientY, e.clientX] : [e.clientY, innerWidth - e.clientX]; } // aanraking naar een plek in het rechtop getekende beeld
}
