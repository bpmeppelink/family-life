// Muziek: het rustige stuk op het startscherm en als Frans binnen is (huis, zolder, studio), het vrolijke stuk buiten.
// Beide stukken zijn voor dit spel geschreven. Ergens toch geen muziek? Zet BINNEN of BUITEN op false.
export const BINNEN = true, BUITEN = true;
const TRACKS = { binnen: new URL('../music/binnen.m4a', import.meta.url).href, buiten: new URL('../music/buiten.m4a', import.meta.url).href };
const KEY = 'family-life-muziek', MUTE = 'family-life-stil', VOLUME = 0.5, ZACHT = 0.3, PAUSE = 1.5; // ZACHT: volume tijdens het spelen; PAUSE: seconden stilte voor een stuk opnieuw begint

export class Music {
  constructor() {
    this.k = 'binnen'; this.at = { binnen: 0, buiten: 0 }; this.el = new Audio(); this.el.preload = 'auto'; this.el.volume = VOLUME; this.want = 'binnen'; this.quiet = false; this.src = { ...TRACKS };
    this.el.addEventListener('ended', () => { this.rest = true; setTimeout(() => { this.rest = false; this.sync(); }, PAUSE * 1000); });
    // terug van een andere app: gewoon verder spelen
    document.addEventListener('visibilitychange', () => this.sync()); window.addEventListener('pageshow', () => this.sync());
    // het eerste stuk wordt helemaal binnengehaald, zodat het zonder haperen begint; na zes seconden wachten we niet langer
    const get = async (k) => { const a = await fetch(TRACKS[k]); if (!a.ok) throw new Error('muziek'); this.src[k] = URL.createObjectURL(new Blob([await a.arrayBuffer()], { type: 'audio/mp4' })); };
    this.ready = Promise.race([get('binnen').catch(() => {}), new Promise((ok) => { setTimeout(ok, 6000); })]).then(() => { this.el.src = this.src.binnen; get('buiten').catch(() => {}); });
  }
  // het andere stuk opzetten, verder waar het gebleven was
  swap(k) {
    this.at[this.k] = this.el.ended ? 0 : this.el.currentTime; this.k = k; this.el.src = this.src[k];
    const at = this.at[k]; if (at) this.el.addEventListener('loadedmetadata', () => { if (this.k === k) this.el.currentTime = at; }, { once: true });
  }
  get on() { return localStorage.getItem(KEY) !== 'uit' && localStorage.getItem(MUTE) !== '1'; }
  set on(v) { localStorage.setItem(KEY, v ? 'aan' : 'uit'); if (v) localStorage.setItem(MUTE, '0'); this.sync(); }
  // speelt als het mag; geeft false als de browser eerst een tik wil
  sync() {
    if (this.rest) return Promise.resolve(true);
    if (this.quiet || !this.on || document.hidden || !this.el.src) { this.el.pause(); return Promise.resolve(true); }
    return this.el.play().then(() => true, () => false);
  }
  // elk beeldje tijdens het spelen: want is 'binnen', 'buiten' of leeg. Rustig wegdraaien, zo nodig wisselen, en weer opkomen
  play(want, dt) {
    if ((want === 'binnen' && !BINNEN) || (want === 'buiten' && !BUITEN)) want = '';
    this.want = want; const el = this.el, v = el.volume;
    if (want === this.k) {
      if (this.quiet) { el.volume = 0; this.quiet = false; this.sync(); return; }
      if (v !== ZACHT) el.volume = v < ZACHT ? Math.min(ZACHT, v + dt * 0.3) : Math.max(ZACHT, v - dt * 0.35);
      return;
    }
    if (!this.quiet) {
      const n = Math.max(0, v - dt * 0.35); el.volume = n;
      if (n >= 0.01 && el.volume !== v) return; // op een iPhone ligt het volume vast: dan meteen stil
      this.quiet = true; el.volume = 0; el.pause();
    }
    if (want) this.swap(want);
  }
}
