// Muziek op het startscherm: twee stukken die elkaar afwisselen. Tijdens het spelen is het stil.
const TRACKS = [new URL('../music/deel1.m4a', import.meta.url).href, new URL('../music/deel2.m4a', import.meta.url).href];
const KEY = 'family-life-muziek', VOLUME = 0.5, PAUSE = 1.5; // PAUSE: seconden stilte tussen twee stukken

export class Music {
  constructor() {
    this.n = 0; this.el = new Audio(TRACKS[0]); this.el.preload = 'auto'; this.el.volume = VOLUME; this.done = false;
    this.el.addEventListener('ended', () => { this.n = (this.n + 1) % TRACKS.length; this.el.src = TRACKS[this.n]; setTimeout(() => this.sync(), PAUSE * 1000); });
    document.addEventListener('visibilitychange', () => this.sync());
  }
  get on() { return localStorage.getItem(KEY) !== 'uit'; }
  set on(v) { localStorage.setItem(KEY, v ? 'aan' : 'uit'); this.sync(); }
  // speelt als het mag; geeft false als de browser eerst een tik wil
  sync() {
    if (this.done || !this.on || document.hidden || localStorage.getItem('family-life-stil') === '1') { this.el.pause(); return Promise.resolve(true); }
    return this.el.play().then(() => true, () => false);
  }
  // rustig wegdraaien als het spel begint
  end() {
    if (this.done) return; this.done = true;
    const v = this.el.volume, t0 = performance.now(), id = setInterval(() => { const k = 1 - (performance.now() - t0) / 1500; if (k <= 0) { clearInterval(id); this.el.pause(); this.el.removeAttribute('src'); } else this.el.volume = v * k; }, 40);
  }
}
