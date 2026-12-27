// Muziek: twee stukken die elkaar afwisselen, op het startscherm en als Frans binnen is (huis, zolder, studio). Buiten is het stil.
// Toch geen muziek meer tijdens het spelen? Zet BINNEN op false.
export const BINNEN = true;
const TRACKS = [new URL('../music/deel1.m4a', import.meta.url).href, new URL('../music/deel2.m4a', import.meta.url).href];
const KEY = 'family-life-muziek', MUTE = 'family-life-stil', VOLUME = 0.5, ZACHT = 0.3, PAUSE = 1.5; // ZACHT: volume tijdens het spelen; PAUSE: seconden stilte tussen twee stukken

export class Music {
  constructor() {
    this.n = 0; this.el = new Audio(); this.el.preload = 'auto'; this.el.volume = VOLUME; this.want = true; this.quiet = false; this.src = [...TRACKS];
    this.el.addEventListener('ended', () => { this.n = (this.n + 1) % TRACKS.length; this.el.src = this.src[this.n]; setTimeout(() => this.sync(), PAUSE * 1000); });
    // terug van een andere app: gewoon verder spelen
    document.addEventListener('visibilitychange', () => this.sync()); window.addEventListener('pageshow', () => this.sync());
    // het eerste stuk wordt helemaal binnengehaald, zodat het zonder haperen begint; na zes seconden wachten we niet langer
    const get = async (i) => { const a = await fetch(TRACKS[i]); if (!a.ok) throw new Error('muziek'); this.src[i] = URL.createObjectURL(new Blob([await a.arrayBuffer()], { type: 'audio/mp4' })); };
    this.ready = Promise.race([get(0).catch(() => {}), new Promise((ok) => { setTimeout(ok, 6000); })]).then(() => { this.el.src = this.src[0]; get(1).catch(() => {}); });
  }
  get on() { return localStorage.getItem(KEY) !== 'uit' && localStorage.getItem(MUTE) !== '1'; }
  set on(v) { localStorage.setItem(KEY, v ? 'aan' : 'uit'); if (v) localStorage.setItem(MUTE, '0'); this.sync(); }
  // speelt als het mag; geeft false als de browser eerst een tik wil
  sync() {
    if (this.quiet || !this.on || document.hidden || !this.el.src) { this.el.pause(); return Promise.resolve(true); }
    return this.el.play().then(() => true, () => false);
  }
  // elk beeldje tijdens het spelen: rustig opkomen of wegdraaien, en verdergaan waar het stuk gebleven was
  play(want, dt) {
    want = want && BINNEN;
    if (want !== this.want) { this.want = want; if (want) { if (this.quiet) this.el.volume = 0; this.quiet = false; this.sync(); } }
    const v = this.el.volume, to = want ? ZACHT : 0; if (v === to || this.quiet) return;
    const n = v < to ? Math.min(to, v + dt * 0.3) : Math.max(0, v - dt * 0.35); this.el.volume = n;
    if (!want && (n < 0.01 || this.el.volume === v)) { this.quiet = true; this.el.volume = 0; this.el.pause(); } // op een iPhone ligt het volume vast: dan meteen stil
  }
}
