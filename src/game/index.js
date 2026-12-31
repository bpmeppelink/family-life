// Happy Home Valley. 16-bit pixel-art van bovenaf: tuinieren, kippen en klusjes in huis.
// Begint met verblindend zonlicht dat wegtrekt; je wordt wakker op het gras in de tuin van je nieuwe huis.
import { KommandoKip } from './kommandokip.js';
import { Brouwen } from './brouwen.js';
import { BierHandel } from './bierhandel.js';
import { ster, vonk } from './ster.js';
import { makeSprite, PPM, canvas, rng } from './pix.js';
import { Floor } from './world.js';
import { buildGarden, makeHouseExterior, HX, HY, HW, HD, WORLD_W, WORLD_H, KITCHEN_DOOR, LIVING_DOOR, KITCHEN_WIN, LIVING_WIN, SPOTS, BEDS, PLOT, inPlot, inBed } from './garden.js';
import { buildStudio, studioSign, ST, STUDIO_SIZE, CAVE_W, PROGS } from './studio.js';
import './studiogames.js';
import './vingerdrum.js';
import { smaak } from './koken.js';
import { GROOT } from './eten.js';
import './dance.js';
import './bandgame.js';
import { Band } from './band.js';
import { RoomWork } from './roomwork.js';
import { Ingrid, STUDIO_AT, UNLOCK } from './regina.js';
import { Weather, forecast } from './weather.js';
import { Sky } from './sky.js';
import { High } from './high.js';
import { Joint } from './joint.js';
import { Handel, isWiet } from './handel.js';
import { Gnome } from './gnome.js';
import { Henk } from './henk.js';
import { Politicus } from './politicus.js';
import { Pastoor } from './pastoor.js';
import { Activist } from './activist.js';
import { Kwame } from './kwame.js';
import { Wong } from './wong.js';
import { Buur } from './buren.js';
import { Pub, buildPub, KROEG, joint } from './pub.js';
import { goldHat } from './gnomeart.js';
import { Caves } from './grotten.js';
import { Doorbell, DOOR } from './doorbell.js';
import { Patricia } from './patricia.js';
import { Secrets, newSecret } from './secrets.js';
import { Karakter } from './karakter.js';
import { Drama } from './drama.js';
import { Nacht } from './nacht.js';
import { Reus } from './reus.js';
import { Dak } from './dak.js';
import { Vuil, vuil } from './vuil.js';
import { Party, GATE as PARTY_GATE } from './party.js';
import { weedPlant, fillWeedBed } from './weed.js';
import { buildGround, buildAttic, IN, GROUND, LOFT } from './house.js';
import { Outfits } from './outfit.js';
import { umbrella, canLayers, vacuumLayers, VAC, rowFrames, ROW_FRAMES, ROW_TOP, bathFrames, BATH_FRAMES, BATH_X, BATH_TOP } from './sprites.js';
import { WALK_CYCLE, WALK_FRAMES, butterflyFrames, birdFrames, toolIcon, dryingRack, trashBag, laundryBasket, CARRY } from './sprites.js';
import { Sound } from './sound.js';
import './klik.js';
import { Farm, CROPS, CROP_KEYS } from './farm.js';
import { ITEMS, RECIPES, TAKEOUT, VERS, DECOR, crateValue, itemIcon, decorImg, weedSprite, amount } from './items.js';
import { Progress } from './quests.js';
import { Chickens, RUN, COOP } from './chickens.js';
import { Hud, TOOLS } from './hud.js';
import { Saver, SAVE_KEY, keepGame } from './save.js';
import { Score, SOMBER } from './score.js';
import { Projects } from './projects.js';
import { Kledingkast } from './kledingkast.js';
import { setHeld } from './held.js';
import { Season } from './seizoen.js';
import { Land, nieuwLand } from './land.js';
import { setCalendar, isWinter } from './kalender.js';

const SPEED = 3.6 * PPM;         // px per seconde
const MIN_PER_SEC = 10 / 7;        // 10 spelminuten per 7 seconden
const TUIN = 0, ZOLDER = 1, HUIS = 2, STUDIO = 3;  // verdiepingen
const LAYOUT = 4;                  // indeling van tuin en huis; oudere opgeslagen spellen verhuizen mee
const STEP_MAT = { grass: 'grass', gravel: 'gravel', oak: 'wood', oakPale: 'wood', pine: 'wood', other: 'wood', terracotta: 'tile', whiteTile: 'tile', greyTile: 'tile', soil: 'grass', wei: 'grass', zand: 'gravel', border: 'grass', darkwood: 'wood', bathWood: 'wood' };
const DIRV = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };

const vak = (t) => (TOOLS.some((q) => q.id === t) ? t : 'hand'); // een spons of doek heeft geen vakje bij het gereedschap: dan staat de hand voor
const VAAT = 5; // zoveel borden voordat er weer een afwas staat
function newState() {
  return {
    day: 1, time: 9 * 60, coins: 50, energy: 100, happy: 60, water: 20,
    seeds: { wortel: 6, sla: 6, tomaat: 3, aardbei: 0, pompoen: 0 },
    bag: {}, crate: {}, farm: [], chickens: [true, true], fed: false, eggs: 2, layAt: null, petted: [false, false],
    chores: null, layout: LAYOUT,
    xp: 0, level: 1, quest: { i: 0, n: 0 }, orders: [], today: {}, decor: {}, wood: 0, stove: false, skills: {}, regina: null, pat: null, sulk: 0, helped: 0, stars: {}, high: null, baked: false, plan: {}, held: 'frans', outfit: 'blauw', outfits: {}, gnome: {}, band: null, secret: newSecret(), lente: 1, land: nieuwLand(), sproeiLand: 1,
  };
}

// de stem waarmee een nieuw spel begint
const WAKE = [
  'Word wakker, Frans...\nFrans? Word wákker!',
  'Nee, je droomt niet. Je bent in Ezinge, het mooiste dorpje van Groningen.',
  'En dit is echt je eigen tuin, Frans. Prachtig, hè?\nMaar het onkruid wiedt zichzelf niet.',
  'Sta op, luiwammes! Ingrid is al uren aan het werk, en jij bent de huisman.\nDe kippen kijken je al een kwartier aan.',
];

const LOCKED = { piano: 'Piano (op slot)', drums: 'Drumstel (op slot)', game: 'Gamekast (op slot)', bier: 'Biertap (op slot)' };
const DOING = { piano: 'pianospelen', drums: 'drummen', game: 'gamen', bier: 'een biertje tappen' };
const padlock = () => makeSprite(11, 13, (p) => { p.rect(2, 0, 7, 2, '#c8ccd8'); p.rect(1, 1, 2, 5, '#c8ccd8'); p.rect(8, 1, 2, 5, '#8890a4'); p.rect(0, 5, 11, 8, '#e8a828'); p.rect(0, 5, 11, 1, '#ffe888'); p.rect(0, 11, 11, 2, '#a86c18'); p.rect(5, 7, 2, 2, '#4a2c10'); p.rect(5, 9, 1, 2, '#4a2c10'); });
const beerMug = () => makeSprite(10, 11, (p) => { p.rect(0, 2, 7, 9, '#f0a828'); p.rect(1, 3, 1, 7, '#ffe080'); p.rect(0, 0, 7, 3, '#fffdf4'); p.rect(7, 4, 2, 1, '#d8e8f0'); p.rect(8, 4, 1, 5, '#d8e8f0'); p.rect(7, 8, 2, 1, '#d8e8f0'); });
// druppel boven een plant die water nodig heeft
const druppel = () => makeSprite(7, 9, (p) => {
  ['...#...', '..#w#..', '..#b#..', '.#wbb#.', '#wbbbb#', '#wbbbd#', '#bbbdd#', '.#bdd#.', '..###..'].forEach((r, y) => [...r].forEach((k, x) => { if (k !== '.') p.px(x, y, { '#': '#0c2048', w: '#ffffff', b: '#48bcff', d: '#1c74d8' }[k]); }));
}, { outline: false });
const cap = (t) => t[0].toUpperCase() + t.slice(1);

export class Game {
  constructor(input) {
    this.input = input;
    this.t = 0; this.floorIdx = TUIN;
    this.phase = 'white'; this.phaseT = 0; this.tvOn = -1;
    this.tool = 'hand'; this.seedKind = 'wortel';
    this.busy = 0; this.particles = [];
    this.state = newState();
    this.score = new Score(this); this.prog = new Progress(this); this.regina = new Ingrid(this); this.weather = new Weather(this); this.bell = new Doorbell(this); this.pat = new Patricia(this); this.party = new Party(this); this.secret = new Secrets(this); this.karakter = new Karakter(this); this.saver = new Saver(this);
  }
  get maxWater() { return this.state.level >= 3 ? 40 : 20; }

  build() {
    const f0 = new Floor(WORLD_W, WORLD_H, { bg: [64, 120, 52] });
    buildGarden(f0);
    this.chickens = new Chickens(f0);
    this.decor = {};
    for (const [k, d] of Object.entries(DECOR)) this.decor[k] = f0.add(decorImg(k), d.at[0], d.at[1], { base: d.base || d.at[1], alpha: 0 });
    f0.add(studioSign(), SPOTS.shedDoor[0] + 0.1, 40.0, { base: 41.76, group: 'shed' });
    this.lock = f0.add(padlock(), SPOTS.shedDoor[0] + 0.1, 41.5, { base: 41.78, group: 'shed' });
    f0.bake();
    const dark = { bg: [24, 18, 24] };
    const f1 = new Floor(LOFT.w, LOFT.h, dark), f2 = new Floor(GROUND.w, GROUND.h, dark);
    buildAttic(f1); f1.bake();
    buildGround(f2); this.bell.build(f2); f2.bake();
    const f3 = new Floor(CAVE_W, STUDIO_SIZE.h, dark); buildStudio(f3); f3.bake();
    const f4 = new Floor(STUDIO_SIZE.w, STUDIO_SIZE.h, dark); buildPub(f4); f4.bake();
    this.floors = [f0, f1, f2, f3, f4]; this.rooms = new RoomWork(this); this.projects = new Projects(this); this.brouw = new Brouwen(this); this.bier = new BierHandel(this); this.band = new Band(this); this.sky = new Sky(this); this.drama = new Drama(this); this.handel = new Handel(this); this.nacht = new Nacht(this); this.dak = new Dak(this); { const q = f3.props; this.studioThings = { drums: q.drums, gitaar: q.gitaar, game: q.arcade.e }; } this.high = new High(this); this.joint = new Joint(this); this.gnome = new Gnome(this); this.henk = new Henk(this); this.politicus = new Politicus(this); this.pastoor = new Pastoor(this); this.activist = new Activist(this); this.kwame = new Kwame(this); this.wong = new Wong(this); this.buur = new Buur(this); this.pub = new Pub(this); this.caves = new Caves(this);
    this.farm = new Farm(f0); this.farm.sheltered = (t) => this.projects.glass(t); this.land = new Land(this); this.reus = new Reus(this); this.season = new Season(this);
    f0.drawUnder = (ctx, cx, cy) => { this.land.under(ctx, cx, cy); this.farm.drawSoil(ctx, cx, cy); this.reus.under(ctx, cx, cy); };
    this.vuil = new Vuil(this); f2.drawUnder = (ctx, cx, cy) => this.vuil.draw(ctx, cx, cy);
    this.kast = new Kledingkast(this); this.loads = { trash: trashBag(), laundry: laundryBasket(), side: laundryBasket(true) };
    this.toolImgs = {}; for (const k of ['hoe', 'can', 'seeds', 'vacuum', 'sponge', 'hand']) this.toolImgs[k] = toolIcon(k);
    this.prodImgs = {}; for (const k of Object.keys(ITEMS)) this.prodImgs[k] = itemIcon(k);
    this.weedImg = weedSprite(); this.farm.sprites.wiet = [0, 1, 2, 3, 4, 5, 6].map(weedPlant); this.lockImg = padlock(); this.toolImgs.beer = beerMug(); this.toolImgs.joint = joint(); this.goldHat = goldHat();
    this.rackImgs = [dryingRack(false), dryingRack(true)];
    this.player = { x: SPOTS.start[0] * PPM, y: SPOTS.start[1] * PPM, dir: 'down', u: 0.25, wx: 0, moving: false, carry: null };
    this.cam = { x: 0, y: 0 };
    const bf = butterflyFrames(), bf2 = butterflyFrames('#f8d860', '#8a5a20');
    this.critters = [];
    for (let i = 0; i < 3; i++) this.critters.push({ kind: 'fly', frames: i % 2 ? bf2 : bf, x: (11 + i * 3) * PPM, y: (27 + i * 3) * PPM, tx: 0, ty: 0, t: Math.random() * 5 });
    const bd = birdFrames();
    for (let i = 0; i < 2; i++) this.critters.push({ kind: 'bird', frames: bd, x: (15 + i * 1.6) * PPM, y: 32.5 * PPM, hop: 0, flee: 0, t: Math.random() * 3, home: [(15 + i * 1.6) * PPM, 32.5 * PPM] });

    this.cv = canvas(10, 10); this.cv.id = 'pix';
    Object.assign(this.cv.style, { position: 'fixed', left: '0', top: '0', zIndex: '2', imageRendering: 'pixelated', touchAction: 'none' });
    this.ctx = this.cv.getContext('2d');
    this.hud = new Hud(this);
    this.resize = this.resize.bind(this);
    window.addEventListener('resize', this.resize);
  }

  mount(container) { container.appendChild(this.cv); this.hud.mount(); this.resize(); }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    const W = Math.round(window.innerWidth * dpr), H = Math.round(window.innerHeight * dpr);
    // ongeveer 13 m hoog in beeld (gevel, terras en gazon tegelijk), maar nooit breder dan de wereld; binnen een stap dichterbij
    this.S = Math.max(2, Math.round(H / 215), Math.ceil(W / ((WORLD_W - 1) * PPM))) + (this.indoors && !this.caves.in ? 1 : 0); // in de grotten net als buiten iets verder weg, dan zie je vijanden aankomen
    // het canvas heeft de volle schermresolutie: de tekening blijft pixel-art, maar schuiven gaat per schermpixel en dus vloeiend
    if (this.cv.width !== W || this.cv.height !== H) { this.cv.width = W; this.cv.height = H; }
    this.cv.style.width = `${W / dpr}px`; this.cv.style.height = `${H / dpr}px`;
    this.ctx.imageSmoothingEnabled = false;
    this.vw = Math.ceil(W / this.S) + 1; this.vh = Math.ceil(H / this.S) + 1;
  }

  // fresh = nieuw spel ; anders verder met een opgeslagen spel als dat er is
  start({ fresh = true, held = 'frans', outfit = 'blauw' } = {}) {
    this._sound();
    const saved = !fresh && this._load(); if (saved) setHeld(this.state.held); else setHeld(held);
    if (saved) {
      this.phase = 'play'; this.hud.setPlaying(true);
      const m = Math.floor(this.state.time / 10) * 10, at = `${Math.floor(m / 60) % 24}:${String(m % 60).padStart(2, '0')}`;
      if (this.saver.restore()) this.hud.msg(`Welkom terug, Frans! Het is dag ${this.state.day}, ${at} uur.`, 3);
      else { this._placeInBed(); this.hud.msg(`Goedemorgen! Dag ${this.state.day}.`, 3); }
    } else {
      if (!fresh) keepGame(); this.state = newState(); Object.assign(this.state, { held, outfit }); // een spel dat niet te openen is, wordt niet overschreven setCalendar(1, 1);
      this._newDayChores(true);
      this.sound.ring(7.5);
      this.phase = 'white'; this.phaseT = 0;
    }
    this.reus.laad(); this.saver.claim(); this.sound.startWind();
    this.input.onTap = () => { this._wakeTap(); this.caves.tik(); };
    if (!(this.state.kaal > this.state.day)) fillWeedBed(this); if (!this.state.moes) { this.state.moes = true; this.farm.starter(BEDS); } // eenmalig
    this._applyVisuals(); this.season.hello(); if (this._sproeierTerug) { this._sproeierTerug = false; this.hud.say('De tuinsproeier hoort voortaan bij een moestuin op gekochte grond. Die heb je nog niet, dus je krijgt je 150 munten terug.'); } if (this._newCalendar) { this._newCalendar = false; this.hud.say('Het is lente in Ezinge! Vanaf nu is het elke week een ander seizoen, met eigen groente, weer en feestdagen. In je rugzak, bij Opdrachten, zie je welke feestdag eraan komt.'); }
    this._snapCam();
  }

  get tidy() { return this.kast.sheet(false); } // Frans in de kleren die hij nu draagt, netjes of net bij Patricia vandaan
  get messy() { return this.kast.sheet(true); }
  // het geluid begint bij de eerste tik, ook als dat een knop op het startscherm is
  _sound() { this.sound ||= new Sound(); this.sound.master.gain.value = this.muted ? 0 : 0.9; this.sound.resume(); return this.sound; }
  klik(soort, n) { this._sound().klik(soort, n); }

  get floor() { return this.floors[this.floorIdx]; }
  get under() { return this.pub.in || this.caves.in; } // onder de grond: de klok staat stil en er is geen bereik

  // ================= opslaan =================
  _save() { // ook als het nog niet rustig is: bij een nieuw spel en in de nacht
    if (!this.saver.now()) this.saver.write();
  }
  _load() {
    try {
      const raw = localStorage.getItem(SAVE_KEY); if (!raw) return false;
      const s = JSON.parse(raw.replaceAll('Hans', 'Frans').replace(/Regina|Sabin[ea]/g, 'Ingrid').replace(/SABIN[EA]/g, 'INGRID')); if (!s || !s.day) return false; // eerst heetten ze Frans en Regina, daarna even Hans en Sabine, en nu Frans en Ingrid: ook bewaarde namen en berichten gaan mee
      this.state = Object.assign(newState(), s); if (!s.moes && s.eggs === 0 && !s.bag.ei) this.state.eggs = 2; if (s.helped === undefined) this.state.helped = s.quest.i >= 13 ? UNLOCK.game : s.quest.i >= 6 ? UNLOCK.piano : 0;
      this.kast.load();
      if (!s.sproeiLand) { this.state.sproeiLand = 1; const p = this.state.plan; if (p && p.sproeier && !this.land.akker) { delete p.sproeier; this.state.coins += 150; this._sproeierTerug = true; } } // eerst stond de sproeier in het gras; hij hoort alleen bij een moestuin op gekochte grond, dus zonder zo'n moestuin krijg je je geld terug
      this.farm.load(s.farm); this.land.sync(); // de gekochte grond moet er liggen voor Frans zijn plek terugkrijgt
      if (!s.lente) { this.state.lente = s.day; for (const t of this.farm.tiles.values()) if (t.crop) t.free = true; this._newCalendar = true; } // oud spel: de eerste lente begint vandaag, en wat er al staat groeit gewoon door
      setCalendar(this.state.lente, s.day);
      if (s.layout !== LAYOUT) this._moveIn(s.layout);
      if (this.state.chores && !this.state.chores.weeds) this.state.chores.weeds = this._makeWeeds(4, this.state.day);
      { const h = this.state.chores; if (h && h.dust) { const n = h.dust.length; h.dust = h.dust.filter((q) => this._dustSpot(q.x, q.y)); h.dust.push(...this._makeDust(n - h.dust.length, s.day + 700, h.dust)); h.dust0 -= n - h.dust.length; } } // vuil dat onder een meubel ligt, komt ergens anders
      this.prog.renameNeighbours();
      if (!this.state.orders.length) this.prog.fillBoard(rng(this.state.day * 313 + 7));
      return true;
    } catch { return false; }
  }
  // opgeslagen spel van voor de nieuwe indeling: gewassen naar vrije plekken in de bakken en het gazon, stof opnieuw verdeeld
  _moveIn(from) {
    const old = this.farm.save(), spots = [];
    for (const [x, y] of BEDS) for (let j = 0; j < 2; j++) for (let k = 0; k < 2; k++) spots.push([x + k, y + j]);
    const [x0, y0, x1, y1] = SPOTS.lawn;
    for (let y = Math.ceil(y0); y < y1; y++) for (let x = Math.ceil(x0); x < x1; x++) if (this.farm.farmable(x, y)) spots.push([x, y]);
    if (from !== 3) this.farm.load([...old].sort((a, b) => (b.crop ? 1 : 0) - (a.crop ? 1 : 0)).slice(0, spots.length).map((t, i) => ({ ...t, tx: spots[i][0], ty: spots[i][1] })));
    const c = this.state.chores;
    if (c && c.dust) { c.dust = this._makeDust(c.dust.length, this.state.day); c.dust0 = c.dust.length; } // zelfde hoeveelheid stof, nieuwe plekken
    if (c && c.plants) c.plants = c.plants.filter((i) => i < this.floors[HUIS].props.plants.length + this.floors[ZOLDER].props.plants.length);
    this.state.layout = LAYOUT;
  }
  static hasSave() { try { return !!JSON.parse(localStorage.getItem(SAVE_KEY) || 'null')?.day; } catch { return false; } }

  // ================= dag / klusjes =================
  // ligt vuil hier in het zicht? Bereikbaar, vrij van de muren, en niet half onder of achter een meubel (het ligt plat op de vloer, dus alles staat ervoor)
  _dustSpot(x, y) { const f = this.floors[HUIS]; return this._reachable(x, y) && [[-13, -8], [13, -8], [-13, 9], [13, 9]].every(([a, b]) => f.isWalk(x + a, y + b)) && this._zicht(f, vuil('pluis').los, x - 15, y - 11, -1) >= 0.9; }
  _makeDust(n, day, near = []) { // plekken voor vuil op vrije vloer, verdeeld over de kamers
    const r = rng(day * 911 + 5), f = this.floors[HUIS], dust = [];
    for (let tries = 0; dust.length < n && tries < 400; tries++) {
      const z = f.zones[Math.floor(r() * f.zones.length)].r;
      const x = Math.round((z[0] + r() * (z[2] - z[0])) * PPM), y = Math.round((z[1] + r() * (z[3] - z[1])) * PPM);
      if (![...near, ...dust].some((q) => Math.hypot(q.x - x, q.y - y) < 40) && this._dustSpot(x, y)) dust.push({ x, y, seed: Math.floor(r() * 1000) });
    }
    return dust;
  }
  _makeWeeds(n, day, near = []) { // onkruid op vrije plekken van het gazon en het pad, waar je het ook ziet staan
    const r = rng(day * 577 + 9), out = [];
    for (let tries = 0; out.length < n && tries < 400; tries++) {
      const x = Math.round((11.6 + r() * 6.4) * PPM), y = Math.round((27.4 + r() * 7) * PPM);
      if (!this._weedSpot(x, y) || [...near, ...out].some((q) => Math.hypot(q[0] - x, q[1] - y) < 26)) continue;
      out.push([x, y]);
    }
    return out;
  }
  // kan hier onkruid staan? Niet in of vlak achter een moestuin (daar groeien planten overheen), en niet achter de pergola, een struik of iets wat je kocht
  _weedSpot(x, y) {
    const f = this.floors[TUIN], tile = (v) => Math.floor(v / PPM); if (!this._fits(f, x, y)) return false;
    for (const a of [x - 7, x, x + 7]) for (const b of [y - 2, y + 11]) if (inPlot(tile(a), tile(b)) || this.farm.get(tile(a), tile(b))) return false;
    return this._zicht(f, this.weedImg, x - 6, y - 10, y, this.projects.e.maaier) >= 0.85;
  }
  // welk deel van een plaatje op deze plek blijft zichtbaar, met alles ervoor wat dichterbij staat?
  _zicht(f, img, x0, y0, base, skip = []) {
    const w = img.width, h = img.height, c = canvas(w, h), g = c.getContext('2d', { willReadFrequently: true });
    const seen = () => { const d = g.getImageData(0, 0, w, h).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 100) n++; return n; };
    g.drawImage(img, 0, 0); const all = seen();
    g.globalCompositeOperation = 'destination-out'; // alles wat ervoor staat gaat eraf: wat overblijft, zie je
    for (const e of [...f.entities.filter((q) => q.base > base), ...(f.strips || []).filter((q) => q.base > base), ...f.overhead]) if (e.alpha > 0 && !skip.includes(e) && e.x < x0 + w && e.y < y0 + h && e.x + e.img.width > x0 && e.y + e.img.height > y0) g.drawImage(e.img, e.x - x0, e.y - y0);
    return seen() / all;
  }
  // onkruid dat achter iets verstopt zit komt ergens anders te staan, en voor een klusje staat er altijd genoeg
  _fixWeeds() {
    const s = this.state, c = s.chores; if (!c.weeds) return;
    const ok = c.weeds.filter(([x, y]) => this._weedSpot(x, y)), left = (t, r) => (t && t.ev === 'weed' ? (t.n || 1) - r.have : 0);
    const n = Math.max(c.weeds.length, left(this.regina.cur, s.regina), left(this.pat.cur, s.pat)) - ok.length;
    if (n > 0) c.weeds = ok.concat(this._makeWeeds(n, s.day * 17 + ok.length, ok));
  }
  // de afwas staat er alleen 's ochtends, en pas als er genoeg borden zijn: elke dag telt voor één en elk gekookt gerecht ook.
  // Nooit twee ochtenden achter elkaar. Wat je laat staan, blijft staan.
  _dirtyDishes(first) {
    const s = this.state, q = this.prog.quest; if (first || (s.chores && s.chores.dishes) || (q && q.ev === 'dishes')) return true;
    s.vaat = (s.vaat || 0) + 1; return s.vaat >= VAAT && s.day - (s.vaatDag || 0) >= 2;
  }
  _newDayChores(first = false) {
    const s = this.state, d = s.day, r = rng(d * 7919 + 3);
    const dust = this._makeDust(7, d);
    const n = first ? 4 : 1 + Math.floor(r() * 3);
    const wins = ['kitchen', 'kdoor', 'ldoor', 'living'].sort(() => r() - 0.5).slice(0, n);
    s.chores = {
      dust, dust0: dust.length,
      windows: { kitchen: wins.includes('kitchen'), kdoor: wins.includes('kdoor'), ldoor: wins.includes('ldoor'), living: wins.includes('living') },
      dishes: this._dirtyDishes(first), bed: true, weeds: this._makeWeeds(4, d), pears: true, bath: true, row: true,
      laundry: (d % 2 === 1) ? 'full' : 'none', washT: 0, rack: false,
      trash: (d % 2 === 1) ? 'full' : 'none',
      plants: (d % 2 === 1) ? [...Array(this.floors[HUIS].props.plants.length + this.floors[ZOLDER].props.plants.length).keys()] : [],
    };
    s.chores.home = this.rooms.fresh(d, first); s.petted = [false, false]; s.today = {}; s.stove = false;
    this.prog.fillBoard(rng(d * 313 + 7));
  }
  // kan de speler hier echt komen? (vlek vullen vanaf het bed, met de maat van het poppetje)
  _reachable(x, y) {
    const f = this.floors[HUIS], w = f.w >> 1;
    if (!this._reach) {
      const seen = this._reach = new Uint8Array(w * (f.h >> 1)), q = [[(IN.bed[0] * PPM) >> 1, (IN.bed[1] * PPM) >> 1]];
      while (q.length) {
        const [a, b] = q.pop(), k = b * w + a;
        if (seen[k] || !this._fits(f, a * 2, b * 2)) continue;
        seen[k] = 1; q.push([a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]);
      }
    }
    return this._reach[(y >> 1) * w + (x >> 1)] === 1;
  }
  choreList() {
    const c = this.state.chores, s = this.state; if (!c) return [];
    const out = [];
    out.push({ label: `Stofzuigen (${c.dust0 - c.dust.length}/${c.dust0})`, done: c.dust.length === 0 });
    const nw = Object.values(c.windows).filter(Boolean).length;
    out.push({ label: nw ? `Ramen lappen (nog ${nw}, buiten)` : 'Ramen lappen', done: nw === 0 });
    if (c.dishes || c.dishesDone) out.push({ label: 'Afwassen', done: !c.dishes });
    out.push({ label: 'Bed opmaken', done: !c.bed });
    if (c.laundry !== 'none' || c.rack) out.push({ label: c.laundry === 'washing' ? 'De was draait' : c.laundry === 'wet' ? 'Was uit de machine halen' : c.laundry === 'carry' ? 'Was ophangen (droogrek op het terras)' : 'Was in de machine doen (bijkeuken)', done: c.rack && c.laundry === 'none' });
    if (c.trash !== 'none' || c.trashDone) out.push({ label: c.trash === 'carry' ? 'Vuilniszak in de grijze container gooien' : 'Vuilnis buiten zetten', done: c.trash === 'none' });
    if (c.plants.length || c.plantsDone) out.push({ label: `Planten water geven${c.plants.length ? ` (nog ${c.plants.length})` : ''}`, done: c.plants.length === 0 });
    if (c.weeds) out.push({ label: `Onkruid wieden${c.weeds.length ? ` (nog ${c.weeds.length})` : ''}`, done: c.weeds.length === 0 });
    if (s.chickens.some(Boolean)) out.push({ label: 'Kippen voeren', done: s.fed });
    out.push(...this.land.chores());
    if (s.eggs > 0) out.push({ label: `Eieren rapen (${s.eggs})`, done: false });
    return out;
  }
  // klusje klaar: geluk, ervaring en een tel voor de opdrachten (ev)
  _choreDone(text, ev = null) {
    const s = this.state;
    s.happy = Math.min(100, s.happy + 3);
    if (this.prog.skill('huis') < 3) s.energy = Math.max(0, s.energy - 2);
    this.sound.sfx('done'); this._gain(6);
    const left = this.choreList().filter((c) => !c.done).length;
    if (left === 0 && !s.allDoneBonus) { s.allDoneBonus = true; s.happy = Math.min(100, s.happy + 10); s.coins += 15; this.hud.say('Alle klusjes zijn gedaan! Wat voelt dat goed. ♥\nJe krijgt 15 munten.'); this._gain(20); this.prog.ev('alldone'); }
    else this.hud.msg(text, 2);
    if (ev) this.prog.ev(ev);
  }

  // ervaring verdienen, met een klein '+5' dat boven je hoofd opstijgt
  _gain(xp) { const p = this.player; this.particles.push({ x: p.x, y: p.y - 36, vx: 0, vy: -14, t: 1.1, text: `+${this.score.gain(xp)}` }); this.prog.xp(xp); }
  _ster() { const p = this.player; this.particles.push({ x: p.x, y: p.y - 38, vx: 0, vy: -9, t: 2.2, ster: true }); this._sound().ster(1, true, 0.85); } // een vaardigheid krijgt er een ster bij
  _confetti() { const p = this.player, c = ['#f85878', '#f8d040', '#58c048', '#48a8e8', '#ffffff']; for (let i = 0; i < 26; i++) this.particles.push({ x: p.x + (Math.random() - 0.5) * 20, y: p.y - 34, vx: (Math.random() - 0.5) * 90, vy: -40 - Math.random() * 50, t: 1 + Math.random() * 0.5, c: c[i % 5] }); }

  // slapen kan in elk bed: je wordt wakker naast het bed waar je in stapte
  _askSleep(more = [], away = true) {
    if (this.drama.hot) { this.hud.msg('Slapen? Nu? Er is geen tijd!', 2); return; }
    const t = this.state.time, half = t < 25 * 60 && !this.state.today.nacht;
    this.hud.menus.ask(!half ? 'Het is midden in de nacht. Wil je verder slapen?' : t < 18 * 60 ? 'Het is nog lang geen avond. Tot hoe laat wil je slapen?' : 'Je ligt lekker. Tot hoe laat wil je slapen?', [
      ...(half ? [{ label: 'Tot 02.00 uur, de nacht in', fn: () => this._sleepTillNight() }] : []), { label: 'Tot 07.00 uur, een nieuwe dag', fn: () => this._sleep(false, away) }, ...more, { label: 'Nog niet' }], null, 'stapel');
  }
  // wakker worden om twee uur 's nachts: het is nog dezelfde dag, en buiten kan van alles gebeuren
  _sleepTillNight() {
    if (this._sleeping || this._switching) return; const s = this.state; this._switching = true; this.hud.fade(true, 'Midden in de nacht...'); this.sound.sfx('sleep');
    setTimeout(() => {
      const min = 26 * 60 - s.time, c = s.chores; s.today.nacht = 1; s.time = 26 * 60; s.energy = Math.min(100, s.energy + Math.max(25, Math.round(min / 6))); if (c.laundry === 'washing') c.washT = Math.max(0.1, c.washT - min / MIN_PER_SEC);
      this.bell.ring = 0; this.regina.offer = this.pat.offer = null; this.hud._queue = this.hud._queue.filter((q) => !/^Ding dong/.test(q)); // wie voor de deur stond, is allang naar huis
      this.nacht.wakker(); this._switching = false; this._applyVisuals(); this.hud.fade(false); this.hud.msg('Je wordt wakker. Het is 02.00 uur en doodstil in huis.', 3); this.prog.ev('sleep'); this.saver.soon();
    }, 2200);
  }
  _sleep(passedOut = false, away = false) {
    if (this._sleeping) return; this.saver.now();
    if (!passedOut && !this.state.today.wakker) { this.state.today.wakker = 1; if (this.drama.sleep(() => this._sleep(false, away))) return; } // soms word je ’s nachts wakker van iets anders
    if (!passedOut && this.reus.sleep(() => this._sleep(false, away))) return; // op wacht bij de reuzengroente
    this._sleeping = true;
    this.hud.fade(true); this.sound.sfx('sleep');
    setTimeout(() => {
      const s = this.state;
      let earned = 0;
      for (const [k, n] of Object.entries(s.crate)) earned += crateValue(k, n);
      s.crate = {}; s.coins += earned;
      const klus = this.choreList(), undone = klus.filter((c) => !c.done).length, lol = (s.today.lol || 0) + (s.today.joint || 0);
      const low = this.score.mood === SOMBER; s.happy = Math.max(0, s.happy - undone * 3 - 10); // elke nacht zakt je geluk wat; versiering in de tuin vangt dat op
      const alive = s.chickens.filter(Boolean).length;
      if (s.fed && s.layAt !== -1) for (let i = 0; i < alive; i++) s.eggs += Math.random() < 0.05 * this.prog.skill('dieren') ? 2 : 1;
      s.layAt = null; s.fed = false; s.allDoneBonus = false;
      s.happy = Math.min(100, s.happy + 2 * Object.keys(s.decor).length);
      this.drama.night(); this.dak.night(); const reus = this.reus.night(); this.farm.newDay(); this.projects.night(); this.land.night(); this.brouw.night(); const slip = s.today.slip, secret = this.secret.night(slip);
      s.day += 1; s.time = 7 * 60; setCalendar(s.lente, s.day);
      const geur = this.handel.night(); this.pat.night(); this.high.night(); const prank = this.gnome.night(s.day - 1); this.henk.night(); this.politicus.night(); this.pastoor.night(); this.activist.night(); this.kwame.night(); this.buur.night(); prank.push(...this.wong.night()); const couch = this.regina.night(); s.energy = Math.min(passedOut ? 60 : 100, couch ? 80 : 100, s.late ? 60 : 100, low ? 70 : 100); const late = s.late; s.late = false;
      s.water = this.maxWater;
      this._newDayChores(); prank.push(...this.nacht.night()); if (!couch && !slip) prank.push(...this.regina.dienst()); prank.unshift(...reus, ...this.reus.morning()); prank.unshift(...geur, ...this.pub.night()); this.bell.morning(slip); this.season.morning();
      if (away) { this.player.dir = 'down'; this._enterFloor(); } else this._placeInBed();
      this._applyVisuals();
      this._save();
      this.hud.fade(false);
      const lines = [passedOut ? 'Je viel om van de slaap…' : 'Goedemorgen!', `Dag ${s.day}.`];
      if (couch) lines.push('Ingrid was nog boos en nam niet op tijdens haar dienst. Je hebt de halve nacht liggen piekeren.');
      if (low) lines.push('Je bent somber en moe wakker geworden. Vandaag iets leuks doen?');
      if (late) { lines.push('Je hoofd bonkt nog na van het feest.'); if (!slip) this.hud.say(`Ingrid belt: Waar was je gisteravond? Je nam niet op.\nFrans: Ik heb Patricia nog geholpen met opruimen.\nIngrid: ${s.secret.arg >= 35 || s.secret.sorry > 0 ? 'Tot half vier. Met een bezem zeker? We hebben het er nog over.' : 'Wat attent van je!'}`); }
      lines.push(...secret);
      if (earned) { lines.push(`De verkoopkist bracht ${earned} munten op.`); setTimeout(() => this.sound.sfx('coin'), 500); }
      if (s.eggs) lines.push(s.eggs === 1 ? 'Er ligt een ei in het kippenhok.' : 'De kippen hebben eieren gelegd.');
      lines.push(forecast(s.day)); this.hud.msg(lines.join('\n'), 4.5);
      for (const q of [...prank, ...this.karakter.night(1 - undone / Math.max(1, klus.length), lol)]) this.hud.say(q);
      this._sleeping = false;
      if (!passedOut) this.prog.ev('sleep');
      this._save();
    }, 1400);
  }
  _placeInBed() {
    this.floorIdx = HUIS;
    this.player.x = IN.bed[0] * PPM; this.player.y = IN.bed[1] * PPM; this.player.dir = 'down';
    this._enterFloor();
  }

  // ================= gereedschap / actie =================
  selectTool(id, fromHud) {
    if (fromHud) this.klik('pak', ['hand', 'hoe', 'can', 'seeds', 'vacuum'].indexOf(id));
    if (id === 'seeds' && this.tool === 'seeds' && fromHud) {
      const owned = CROP_KEYS.filter((k) => this.state.seeds[k] > 0);
      const list = owned.length ? owned : CROP_KEYS;
      this.seedKind = list[(list.indexOf(this.seedKind) + 1) % list.length];
      this.hud.msg(`${cap(CROPS[this.seedKind].seeds)} (${this.state.seeds[this.seedKind] || 0})`, 1.5);
      return;
    }
    this.tool = id;
    if (id === 'seeds' && !(this.state.seeds[this.seedKind] > 0)) { const k = CROP_KEYS.find((q) => this.state.seeds[q] > 0); if (k) this.seedKind = k; }
    const names = { hand: 'Hand: oogsten, kippen aaien, dingen pakken', hoe: 'Schoffel: maak de grond los om in te zaaien', can: 'Gieter: water geven (vul hem bij de regenton)', seeds: `${cap(CROPS[this.seedKind].seeds)}\n(tik nog eens voor andere zaadjes)`, vacuum: 'Stofzuiger: loop in huis over de hoopjes vuil' };
    this.hud.msg(names[id], 2);
  }

  _front(dist = 11) { const p = this.player, v = DIRV[p.dir]; return [p.x + v[0] * dist, p.y - 4 + v[1] * dist]; }
  _tile() { const [x, y] = this._front(12); return [Math.floor(x / PPM), Math.floor(y / PPM)]; }
  _inRun(tx, ty) { return tx + 1 > RUN[0] && tx < RUN[2] && ty + 1 > RUN[1] && ty < RUN[3]; }

  // dingen waar je iets mee kunt (wereld-meters)
  _interactables() {
    const s = this.state, c = s.chores, out = [];
    const add = (floor, [x, y], r, label, fn, tool = 'sponge', first = false) => out.push({ floor, x, y, r, label, fn, tool, first }); // first = gaat voor als er meer kan
    if (!c) return out;
    const p0 = this.floors[HUIS].props, p1 = this.floors[ZOLDER].props;
    if (c.dishes) add(HUIS, [p0.sink.x, p0.sink.y], 0.9, 'Afwassen', () => this.hud.mini.play('afwas', () => { c.dishes = false; c.dishesDone = true; this.state.vaat = 0; this.state.vaatDag = this.state.day; this._applyVisuals(); this._choreDone('De afwas is gedaan.', 'dishes'); }));
    if (c.trash === 'full') add(HUIS, [p0.trash.x, p0.trash.y], 0.8, 'Vuilniszak pakken', () => { c.trash = 'carry'; this._applyVisuals(); this.hud.msg('Breng de vuilniszak naar de grijze container bij de schuur.', 2.5); });
    if (c.trash === 'carry') add(0, SPOTS.bins, 1.1, 'Zak in de grijze container', () => { c.trash = 'none'; c.trashDone = true; this._applyVisuals(); this.sound.sfx('hoe'); this._choreDone('Opgeruimd staat netjes!', 'trash'); });
    if (c.bed) add(HUIS, [p0.bed.x, p0.bed.y], 1.1, 'Bed opmaken', () => this._work(0.9, 'scrub', 'hand', () => { c.bed = false; this._applyVisuals(); this._choreDone('Het bed is opgemaakt.', 'bed'); }));
    else add(HUIS, [p0.bed.x, p0.bed.y], 1.1, 'Slapen', () => this._askSleep([], false));
    if (c.laundry === 'full') add(HUIS, [p0.basket.x, p0.basket.y], 0.9, 'Was in de machine', () => { c.laundry = 'washing'; c.washT = 40; this.sound.sfx('wash'); this._applyVisuals(); this.hud.msg('De wasmachine draait. Kom straks terug.', 2.5); });
    if (c.laundry === 'wet') add(HUIS, [p0.washer.x, p0.washer.y], 0.9, 'Was eruit halen', () => { c.laundry = 'carry'; this._applyVisuals(); this.hud.msg('Hang de was op aan het droogrek op het terras.', 2.5); });
    if (c.laundry === 'carry') add(0, SPOTS.rack, 1.1, 'Was ophangen', () => this._work(1.0, 'scrub', 'hand', () => { c.laundry = 'none'; c.rack = true; c.dry = 0; c.soaked = this.weather.raining; this._applyVisuals(); this._choreDone(this.weather.raining ? 'De was hangt, maar in de regen droogt er niks.' : 'De was hangt te drogen. Haal hem binnen als hij droog is.', 'laundry'); }));
    const plants = [...p0.plants.map((q, i) => ({ ...q, i })), ...p1.plants.map((q, i) => ({ ...q, i: p0.plants.length + i }))];
    for (const q of plants) if (c.plants.includes(q.i)) add(q.floor, [q.x, q.y - 0.2], 0.8, 'Plant water geven', () => {
      if (s.water <= 0) { this.sound.sfx('bad'); this.hud.msg('De gieter is leeg. Vul hem bij de regenton.', 2.5); return; }
      s.water--; this._work(0.6, 'water', 'can', () => { c.plants = c.plants.filter((i) => i !== q.i); c.plantsDone = true; this._choreDone('De plant heeft weer water.', 'plant2'); });
    });
    const wy = HY + HD + 0.45;
    for (const [k, rr] of [['kitchen', KITCHEN_WIN], ['kdoor', KITCHEN_DOOR], ['ldoor', LIVING_DOOR], ['living', LIVING_WIN]]) if (c.windows[k]) add(0, [HX + (rr[0] + rr[1]) / 2, wy], 1.0, 'Raam lappen', () => this.hud.mini.play('ramen', () => { c.windows[k] = false; this._applyVisuals(); this._choreDone('Het raam glimt weer.', 'window'); }));
    if (s.water < this.maxWater) add(0, SPOTS.barrel, 0.9, 'Gieter vullen', () => { s.water = this.maxWater; this.sound.sfx('water'); this.hud.msg('De gieter is vol.', 1.5); });
    const sellable = Object.entries(s.bag).reduce((a, [k, n]) => a + (ITEMS[k].price && !isWiet(k) ? n : 0), 0);
    add(0, SPOTS.crate, 1.0, sellable ? `Verkoopkist (${sellable})` : 'Verkoopkist', () => this.hud.menus.crate());
    add(HUIS, IN.board, 1.2, 'Prikbord', () => this.prog.openBoard());
    if (c.pears && !isWinter()) add(0, SPOTS.pear, 1.1, 'Peren plukken', () => this.hud.mini.play('peren', (n) => { c.pears = false; s.bag.peer = (s.bag.peer || 0) + n; this.hud.msg(n === 1 ? 'Je hebt een peer geplukt.' : `Je hebt ${n} peren geplukt!`, 2); this._gain(3); this.prog.ev('pear'); }));
    for (const w of c.weeds || []) add(0, [w[0] / PPM, w[1] / PPM - 0.2], 0.65, 'Onkruid wieden', () => this._work(0.4, 'hoe', 'hand', () => {
      c.weeds = c.weeds.filter((q) => q !== w); for (let k = 0; k < 6; k++) this.particles.push({ x: w[0], y: w[1] - 3, vx: (Math.random() - 0.5) * 40, vy: -20 - Math.random() * 30, t: 0.5, c: k % 2 ? '#7a9a28' : '#8a5a34' });
      s.energy = Math.max(0, s.energy - 1); this.prog.ev('weed'); if (c.weeds.length) this._gain(2); else this._choreDone('Geen onkruid meer te zien.');
    }));
    // een keer hout halen is een keer stoken; alleen wie hout krijgt heeft een voorraadje
    if (!s.wood) add(0, SPOTS.wood, 1.2, 'Hout pakken', () => { s.wood = 1; this.sound.sfx('hoe'); this.hud.msg('Je hebt hout voor één keer stoken.', 2); });
    // zonder hout met een kleine letter, zodat de pijltjes van opdrachten (/Kachel|Hout pakken/) dan naar het houthok wijzen
    if (!s.stove) add(HUIS, IN.stove, 1.2, s.wood ? `Kachel aansteken (${s.wood} hout)` : 'Geen hout voor de kachel', () => {
      if (!s.wood) { this.houtTip = true; this.sound.sfx('bad'); this.hud.msg('Je hebt geen hout. Haal het buiten uit het houthok, naast de schuur bij de containers.', 3.5); return; }
      this._work(1.0, 'dust', 'hand', () => { s.wood--; s.stove = true; this.houtTip = false; const rain = this.weather.raining; s.happy = Math.min(100, s.happy + (rain ? 15 : 5)); this._applyVisuals(); if (rain) { s.energy = Math.min(100, s.energy + 10); this._hearts(this.player.x, this.player.y - 34); } this.hud.msg(rain ? 'Buiten tikt de regen, binnen knettert het vuur. Heerlijk! Je krijgt er geluk en energie van.' : 'Het vuur knettert. Wat gezellig!', rain ? 3.5 : 2); this._gain(5); this.prog.ev('stove'); });
    });
    if (c.bath !== false || s.today.slip) add(HUIS, IN.bath, 1.2, 'In bad gaan', () => this._bathe(() => { c.bath = false; s.energy = Math.min(100, s.energy + 30); s.happy = Math.min(100, s.happy + 4); this.sound.sfx('done'); this.hud.msg(this.bell.washed() ? 'Alle sporen zijn weg. Nu nog een goede smoes voor Ingrid.' : 'Heerlijk! Je hebt weer energie.', 2); this._gain(3); this.prog.ev('bath'); }));
    if (c.row !== false) add(ZOLDER, IN.rower, 1.4, 'Roeien', () => {
      if (s.energy < 15) { this.sound.sfx('bad'); this.hud.msg('Daar ben je nu te moe voor.', 2); return; }
      this._row(() => { c.row = false; s.energy -= 10; s.happy = Math.min(100, s.happy + 6); this.hud.msg('Lekker gesport!', 2); this._gain(8); this.prog.ev('row'); });
    });
    this.drama.actions(add); this.dak.actions(add); this.rooms.actions(add); this.weather.actions(add); this.projects.actions(add); this.land.actions(add); this.brouw.actions(add); this.kast.actions(add); this.gnome.actions(add); this.band.actions(add); this.henk.actions(add); this.politicus.actions(add); this.pastoor.actions(add); this.activist.actions(add); this.kwame.actions(add); this.wong.actions(add); this.buur.actions(add); this.season.actions(add); this.pub.actions(add);
    add(HUIS, IN.cooker, 1.0, 'Koken', () => this.hud.menus.kitchen());
    add(0, SPOTS.seedStand, 1.3, 'Zaadjes bestellen', () => this.hud.menus.shop());
    if (this.party.open) add(0, PARTY_GATE, 1.1, 'Naar het feestje', () => this.party.enter());
    if (this.bell.waiting) add(HUIS, DOOR, 1.3, 'Opendoen', () => this.bell.open());
    // de studio in de schuur
    add(0, SPOTS.shedDoor, 1.2, s.helped < STUDIO_AT ? 'Studio (op slot)' : 'Naar de studio', () => this._studio());
    const fun = (k, happy, xp) => { const n = s.today['fun:' + k] = (s.today['fun:' + k] || 0) + 1; if (n <= 3) { s.happy = Math.min(100, s.happy + happy); this._gain(xp); } this._hearts(this.player.x, this.player.y - 34); };
    // in de studio speel je alles stap voor stap vrij door Ingrid te helpen
    const play = (key, at, rad, label, fn) => { const weg = this.drama.gone(key); if (weg) { add(STUDIO, at, rad, weg === 'kwijt' ? 'Lege standaard' : 'Laten maken', () => (weg === 'kwijt' ? this.hud.msg('Hier stond je rode gitaar. Iemand heeft hem meegenomen.', 3) : this.drama.repair(key))); return; } const left = (UNLOCK[key] || 0) - s.helped; if (left > 0) add(STUDIO, at, rad, LOCKED[key], () => { this.sound.sfx('bad'); this.hud.msg(`Dat heb je met Ingrid afgesproken: eerst nog ${left === 1 ? 'één klusje' : `${left} klusjes`} voor haar, dan mag je ${DOING[key]}.`, 3.5); this.regina.soon(); }); else add(STUDIO, at, rad, label, fn); };
    play('bier', ST.bar, 1.5, 'Biertje tappen', () => this.hud.mini.play('bier', (st) => { this._gain(1 + st); this.prog.ev('bier'); this.hud.menus.ask('Een vers getapt biertje. Wat doe je ermee?', [{ label: 'Opdrinken', fn: () => this._drink() }, { label: 'Laten staan', fn: () => this.hud.msg('Je laat het biertje staan. Ingrid zou trots zijn.', 2.5) }]); }));
    play('tv', ST.tv, 1.6, 'Tv kijken', () => this._watch(() => { s.energy = Math.min(100, s.energy + 8); fun('tv', 4, 2); this.prog.ev('tv'); }));
    play('game', ST.arcade, 1.2, 'Gamen', () => this.startKommando((u) => { if (!u) return; s.record = Math.max(s.record || 0, u.score); fun('game', 3 + u.st, 2 + u.st * 2); this.prog.ev('game'); this.hud.msg(u.win ? `Missie volbracht! ${u.score.toLocaleString('nl-NL')} punten in Staalstorm.` : `${u.score.toLocaleString('nl-NL')} punten in Staalstorm. Volgende keer haal je de missie.`, 3); }));
    for (const [k, at, rad, l] of [['piano', ST.piano, 1.2, 'Piano spelen'], ['drums', ST.drums, 1.6, 'Drummen']]) if (!this.band.here) play(k, at, rad, l, () => { const mini = this.hud.mini, nr = (s.songs || {})[k] || 0, klaar = (st) => { s.songs = { ...s.songs, [k]: ((s.songs || {})[k] || 0) + 1 }; fun(k, (1 + st) * (this.projects.has('disco') ? 2 : 1), 1 + st * 2); this.prog.ev('jam', 1, k); };
      if (k !== 'drums') { // geen ster: hetzelfde liedje nog eens, en het telt niet voor opdrachten, geluk of de volgende in de rij
        const speel = () => mini.play('jam', (st) => (st ? klaar(st) : this.hud.menus.ask('Dat was nog geen liedje. Zonder ster telt het niet mee.\nTik op de gekleurde knop als de noot er precies op ligt.', [{ label: 'Opnieuw proberen', fn: speel }, { label: 'Stoppen' }])), { kind: k, nr }); speel(); return;
      }
      this.hud.menus.ask('Je kruipt achter het drumstel. Je mag met meerdere vingers tegelijk slaan.', [{ label: 'Nummer spelen', fn: () => mini.play('vingerdrum', klaar, { nr }) }, { label: 'Vrij drummen', fn: () => mini.play('vingerdrum', () => {}, { vrij: true }) }]); });
    if (this.drama.gone('gitaar')) play('gitaar', ST.guitar, 1.5); // solo spelen kan niet meer; wel laten maken na brand, of zien dat hij gestolen is
    // voeren kan overal in de tuin (zie _action); dit wijst alleen de weg voor de gele pijl
    const kip = !s.fed && this.chickens.list.find((h) => h.alive); if (kip) add(0, [kip.x / PPM, kip.y / PPM], 0, 'Kippen voeren', () => this._voer());
    if (s.eggs > 0) add(0, [COOP.x, COOP.y + 0.15], 1.0, `Eieren rapen (${s.eggs})`, () => { s.bag.ei = (s.bag.ei || 0) + s.eggs; this.hud.msg(`${s.eggs} ${s.eggs === 1 ? 'ei' : 'eieren'} geraapt!`, 2); const n = s.eggs; s.eggs = 0; this.sound.sfx('pop'); s.happy = Math.min(100, s.happy + 3); this._applyVisuals(); this._gain(2 * n); this.prog.ev('egg', n); });
    else if (!kip) add(0, [COOP.x, COOP.y + 0.15], 0.9, 'Kippenhok (leeg)', () => this.hud.msg(!s.chickens.some(Boolean) ? 'Het is stil in het hok. Er wonen geen kippen meer.' : s.layAt > 0 ? 'Nog geen eieren. De kippen hebben gegeten, dus het duurt niet lang meer.' : 'De eieren van vandaag heb je al. Voer de kippen morgen weer.', 4));
    return out;
  }

  buyDecor(k) {
    const s = this.state, d = DECOR[k], price = this.score.price(d.price); if (s.decor[k] || s.coins < price) return;
    s.coins -= price; s.decor[k] = true; this.sound.sfx('coin'); this._applyVisuals();
    this.hud.say(`${d.name} gekocht! Kijk maar eens in je tuin. Daar word je elke dag een beetje gelukkiger van.`); this._gain(10); this.prog.ev('decor');
  }
  buySeed(k) { const s = this.state; if (CROPS[k].veld && !this.land.akker) return; const price = this.score.price(CROPS[k].seed); if (s.coins < price) return; s.coins -= price; s.seeds[k] = (s.seeds[k] || 0) + 1; this.sound.sfx('coin'); this.seedKind = k; }
  // n > 0: van rugzak naar verkoopkist, n < 0: terug
  moveCrate(k, n) {
    const s = this.state, [from, to] = n > 0 ? [s.bag, s.crate] : [s.crate, s.bag], m = Math.min(Math.abs(n), from[k] || 0); if (!m || !ITEMS[k].price || (n > 0 && isWiet(k))) return; // eten van de Chinees verkoop je niet door
    from[k] -= m; if (!from[k]) delete from[k]; to[k] = (to[k] || 0) + m; this.sound.sfx(n > 0 ? 'coin' : 'pop'); if (n > 0 && !s.today['kist:' + k]) { s.today['kist:' + k] = 1; this.prog.ev('sell', m); }
  }
  get muted() { return localStorage.getItem('family-life-stil') === '1'; }
  setMuted(on) { localStorage.setItem('family-life-stil', on ? '1' : '0'); if (this.sound) this.sound.master.gain.value = on ? 0 : 0.9; if (this.music) this.music.sync(); }
  // binnen en buiten hebben elk hun eigen muziek; niet door de feestmuziek van de buren, de radio, de tv of je eigen instrument heen
  startKommando(cb) { return (this.kommando ||= new KommandoKip(this)).start(cb); }
  get wantsMusic() { return !(this.flipper && this.flipper.open) && !(this.kommando && this.kommando.open) && !(this.poolspel && this.poolspel.open) && !this.nacht.stil && !(this.floorIdx === TUIN && (this.party.in || this.party.k > 0.05)) && !this.under && !this.rooms.radio && !(this.tvOn >= 0) && !(this.hud.mini.game && /^(piano|drums|dans|band)$/.test(this.hud.mini.key || '')) ? (this.floorIdx === TUIN ? 'buiten' : 'binnen') : ''; }
  // ---------- koken ----------
  _cook(k) {
    const s = this.state, q = RECIPES[k];
    this.hud.mini.play('koken', (score) => {
      for (const [i, n] of Object.entries(q.need)) { s.bag[i] -= n; if (!s.bag[i]) delete s.bag[i]; }
      const n = score === 2 ? (this.projects.has('keuken') ? 3 : 2) : 1; s.bag[k] = (s.bag[k] || 0) + n; if (q.high) s.baked = true; s.vaat = (s.vaat || 0) + 1;
      const done = () => { this._gain(score === 2 ? 14 : 8); this.prog.ev('cook', 1, k); };
      const txt = smaak(k, score, n);
      this.hud.menus.ask(`${txt}\nWil je ${n > 1 ? 'er nu een ' : 'het nu '}opeten of ${n > 1 ? 'alles ' : 'het '}bewaren?`, [{ label: 'Opeten', fn: () => { this._eat(k); done(); } }, { label: 'Bewaren', fn: done }], GROOT[k]);
    }, { recipe: k, skill: this.prog.skill('koken') });
  }
  _eat(k) {
    const s = this.state, q = RECIPES[k] || TAKEOUT[k] || VERS[k]; if (!s.bag[k]) return;
    s.bag[k]--; if (!s.bag[k]) delete s.bag[k];
    const more = q.high ? 1 : this.high.munchies, energy = Math.round(q.energy * more);
    s.energy = Math.min(100, s.energy + energy); s.happy = Math.min(100, s.happy + Math.round(q.happy * more)); this.caves.eet(energy);
    this.sound.sfx('eat'); this._hearts(this.player.x, this.player.y - 34);
    if (q.high) this.high.eat(q.high); else { this.high.snack(); this.hud.msg(more > 1 ? `Dit is het lekkerste wat Frans ooit heeft gegeten! Je krijgt er ${energy} energie van.` : `Smullen! Je krijgt er ${energy} energie van.`, more > 1 ? 3 : 2); }
    this.prog.ev('eat');
  }

  // wat doet de A-knop nu?
  // sta je bij een plantje of een moestuin, dan pakt Frans vanzelf wat hij daar nodig heeft
  _magHier(k, tx, ty) { return !CROPS[k].veld || this.land.bed(tx, ty); } // mais, hop, tarwe en gerst: alleen op gekochte grond
  // heeft deze plant nu wat aan water? Zelfde regels als de gieter hieronder; rijpe groente niet, die mag je oogsten
  _dorst(t) {
    if (!t.crop || t.watered) return false;
    if (t.crop === 'wiet') return this._toolFor(t, t.tx, t.ty) === 'can' && !this.farm.ready(t.tx, t.ty);
    return !t.wet && (t.reus ? t.reus.n < 5 : !this.farm.ready(t.tx, t.ty));
  }
  // de druppels zelf, na het avondlicht getekend zodat je ze ook in het donker ziet
  _druppels(ctx, cx, cy) {
    if (this.phase !== 'play' || this._sleeping || this._switching || this.under || this.caves.in || this.nacht.wolk > 0 || this.drama.hot || this.hud.menus.praat.v) return;
    const img = this.druppelImg ||= druppel(), wip = Math.round(Math.sin(this.t * 3)), zet = (x, y) => ctx.drawImage(img, Math.round(x - cx) - 3, Math.round(y - cy) - 9 + wip);
    if (this.floorIdx === TUIN) { for (const t of this.farm.tiles.values()) if (this._dorst(t)) zet(t.tx * PPM + 8, this.farm.top(t)); return; }
    if (this.floorIdx !== HUIS && this.floorIdx !== ZOLDER) return;
    const a = this.floors[HUIS].props.plants, b = this.floors[ZOLDER].props.plants, f = this.floor, hier = (q) => { const z = f.zones.find((k) => k.id === f.roomAt(q.x * PPM, q.y * PPM)); return !z || z.group === this._zone; };
    for (const i of this.state.chores.plants) { const q = a[i] || b[i - a.length]; if (q && q.floor === this.floorIdx && hier(q)) zet(q.e.x + q.e.img.width / 2, q.e.y - 1); }
  }
  _toolFor(t, tx, ty) {
    const s = this.state, cur = this.tool, seed = CROP_KEYS.some((k) => s.seeds[k] > 0);
    if (!t) return cur !== 'hoe' && (inBed(tx, ty) || this.land.bed(tx, ty)) && this.farm.farmable(tx, ty) ? 'hoe' : cur;
    if (!t.crop) return cur === 'can' && !t.watered ? cur : seed ? 'seeds' : cur;
    // wiet: een kleine plant kan na een bui nog een keer water hebben, en als Manny vraagt om alle planten water te geven, mag het bij elke plant
    if (t.crop === 'wiet') return !t.watered && (t.age < 3 || s.orders.some((o) => o.ev === 'water:wiet' && o.have < o.n)) ? 'can' : cur === 'can' ? 'hand' : cur;
    return !t.watered && !t.wet ? 'can' : cur;
  }
  currentAction() {
    const keep = this.tool, a = this._action(); if (!a || !a.tool || a.tool === keep) return a;
    return { ...a, fn: () => { this.tool = vak(a.tool); a.fn(); } };
  }
  _action() {
    if (this.phase !== 'play' || this.busy > 0 || this._switching || this._sleeping) return null;
    if (this.caves.in) return this.caves.actie();
    const [fx, fy] = this._front(10);
    let best = null, bd = 1e9;
    for (const it of this._interactables()) {
      if (it.floor !== this.floorIdx) continue;
      const d = Math.hypot(it.x * PPM - fx, it.y * PPM - fy) / PPM, rank = it.first ? d - 9 : d;
      if (d < it.r && rank < bd) { bd = rank; best = it; }
    }
    if (best) return best;
    if (this.floorIdx !== TUIN) return null;
    const s = this.state;
    const [tx, ty] = this._tile(), t = this.farm.get(tx, ty), tool = this._toolFor(t, tx, ty);
    if (tool === 'seeds' && t && !t.crop && !(s.seeds[this.seedKind] > 0 && this._magHier(this.seedKind, tx, ty))) this.seedKind = CROP_KEYS.find((k) => s.seeds[k] > 0 && this._magHier(k, tx, ty)) || CROP_KEYS.find((k) => s.seeds[k] > 0) || this.seedKind;
    if (t && t.reus && (t.watered || t.wet || tool !== 'can')) return { label: cap(this.reus.naam(t)), tile: true, fn: () => this.reus.venster(t) };
    if (!(t && t.reus) && this.farm.ready(tx, ty)) return { label: t.crop === 'wiet' ? 'Wiet oogsten' : 'Oogsten', tile: true, fn: () => this._work(0.35, 'pop', 'hand', () => { const big = t.big, k = this.farm.harvest(tx, ty); this._applyVisuals(); s.bag[k] = (s.bag[k] || 0) + (big ? 1 : 0) + (Math.random() < 0.04 * this.prog.skill('tuin') ? 2 : 1); s.happy = Math.min(100, s.happy + 2); this._pop(tx, ty, k); this._gain(4); this.prog.ev('harvest', 1, k); this.reus.oogst(k); if (k === 'wiet' && !s.sniff) { s.sniff = true; this.hud.say('Ingrid appt: Wat staan er voor tomatenplanten op je foto, Frans? Zulke bladeren heb ik nog nooit gezien.\nFrans: Eh... een oud ras.'); } if (k === 'wiet' && !s.jointTip) { s.jointTip = 1; this.hud.say('Van je eigen wiet kun je een joint draaien. En Manny koopt er elke dag hooguit drie zakjes van. Tik in je rugzak op Wiet.'); } }) };
    if (t && t.crop === 'wiet' && !(tool === 'can' && !t.watered)) return { label: 'Wiet bekijken', tile: true, fn: () => this.hud.msg(t.age === 3 ? 'Wat is deze plant gegroeid! Maar plukken kan pas als de zon er een paar uur op heeft geschenen.' : 'Deze plant is nog klein en heeft vandaag al water gehad. Morgen kun je hem weer water geven, daarna moet de zon erop schijnen.', 5) };
    if (tool === 'hoe' && !t && !this._inRun(tx, ty) && this.farm.farmable(tx, ty)) return { tool, label: 'Schoffelen', tile: true, fn: () => this._work(0.4, 'hoe', 'hoe', () => { this.farm.till(tx, ty); if (s.level < 6) s.energy = Math.max(0, s.energy - 2); this._dirt(tx, ty); this._gain(1); this.prog.ev('hoe'); }) };
    if (tool === 'can' && t && !t.watered) return { tool, label: s.water > 0 ? (t.crop === 'wiet' ? 'Wiet water geven' : 'Water geven') : 'De gieter is leeg', tile: true, fn: () => {
      if (s.water <= 0) { this.sound.sfx('bad'); this.hud.msg('De gieter is leeg. Vul hem bij de regenton naast de keukendeur.', 2.5); return; }
      this._work(0.45, 'water', 'can', () => { this.farm.water(tx, ty); s.water--; s.energy = Math.max(0, s.energy - 1); this._splash(tx, ty); this._gain(1); this.prog.ev('water', 1, t.crop); });
    } };
    if (tool === 'seeds' && t && !t.crop) return { tool, label: (s.seeds[this.seedKind] || 0) > 0 ? `${CROPS[this.seedKind].sow} zaaien` : `Geen ${CROPS[this.seedKind].seeds}`, tile: true, fn: () => {
      if (!(s.seeds[this.seedKind] > 0)) { this.sound.sfx('bad'); this.hud.menus.shop('seeds', this.seedKind); return; } // op? Dan pakt Frans zijn telefoon
      if (!this._magHier(this.seedKind, tx, ty)) { this.sound.sfx('bad'); this.hud.msg(`${CROPS[this.seedKind].name} groeit alleen in een moestuin op de grond naast je tuin.`, 3.5); return; }
      this._work(0.3, 'plant', 'seeds', () => { this.farm.plant(tx, ty, this.seedKind); s.seeds[this.seedKind]--; this._gain(1); this._applyVisuals(); this.prog.ev('plant'); });
    } };
    if (t && t.crop && !this.chickens.near(fx, fy + 4, 13)) return { label: `${CROPS[t.crop].name} bekijken`, tile: true, fn: () => { const n = this.farm.nights(t), slow = this.farm.slow(t); this.hud.msg(`${slow ? 'Dit is niet het goede seizoen, dus dit groeit maar half zo snel.' : 'Dit groeit \'s nachts, als het water heeft gehad.'} ${n === 1 ? 'Morgen kun je oogsten!' : `Nog ${n} nachtjes slapen, dan kun je oogsten.`}`, 4); } };
    if (!s.fed && s.chickens.some(Boolean)) return { label: 'Kippen voeren', fn: () => this._voer() };
    // pas daarna de kippen, zodat een kip die in de weg loopt het tuinieren niet stopt
    const hen = this.chickens.near(fx, fy + 4, 13);
    if (hen) {
      const idx = this.chickens.list.indexOf(hen);
      if (this.tool === 'hoe') return { label: `${hen.name} slachten`, fn: () => this.hud.menus.ask(`Wil je ${hen.name} echt slachten? Daar word je niet gelukkig van…`, [{ label: 'Ja, slachten', fn: () => this._slaughter(hen, idx) }, { label: 'Nee!' }]) };
      if (!s.petted[idx]) return { label: `${hen.name} aaien`, fn: () => { s.petted[idx] = true; this.chickens.pet(hen, this.player); s.happy = Math.min(100, s.happy + 3); this.sound.sfx('cluck'); this._hearts(hen.x, hen.y - 12); this.hud.msg(`${hen.name} kakelt tevreden.`, 1.8); this._gain(2); this.prog.ev('pet'); } };
    }
    return null;
  }
  action() {
    if (this.phase === 'awake') { this._getUp(); return; }
    const a = this.currentAction(); if (!a) return;
    // een bed opmaken mag altijd, anders kun je niet gaan slapen als je moe bent
    if (this.state.energy <= 0 && /Schoffel|Water geven|Afwas|lappen|ophangen/.test(a.label)) { this.sound.sfx('bad'); this.hud.msg('Je bent te moe. Ga eerst slapen.', 2.5); return; }
    a.fn();
  }
  // de deur van de schuur: pas open als je genoeg voor Ingrid hebt gedaan
  _studio() {
    const left = STUDIO_AT - this.state.helped; if (left <= 0) { this._goTo(STUDIO, 9, 9.8, 'up'); return; }
    if (this.t < (this._knock || 0)) return; this._knock = this.t + 5; this.sound.sfx('bad'); this.regina.soon();
    this.hud.msg(`De studio zit op slot. Alleen Ingrid weet waar de sleutel ligt.\nDoe nog ${left === 1 ? 'één klusje' : `${left} klusjes`} voor haar, dan mag je naar binnen.`, 5);
  }
  // bier is lekker, maar elk glas is slechter voor je dan het vorige
  _drink() {
    const s = this.state, n = s.today.glas = (s.today.glas || 0) + 1;
    this._work(1.6, 'eat', 'beer', () => {
      const lost = Math.min(s.happy, 10 * Math.min(3, n)); s.happy -= lost; s.energy = Math.max(0, s.energy - 10 - 8 * n); this.hud.ouch(); this.sound.sfx('burp');
      this.particles.push({ x: this.player.x, y: this.player.y - 36, vx: 0, vy: -12, t: 1.6, text: `-${(lost / 20).toLocaleString('nl')} ♥`, c: '#ff7088' }); this.tipsy = n > 1 ? 6 + n * 5 : 0;
      this.hud.say(['Dat smaakt! Maar gezond is het niet.', 'Nog eentje dan. Hé, wie draait er aan de schuur?', 'Je begint tegen de gitaar te praten.', 'Je ligt bijna onder de bar, Frans.'][Math.min(3, n - 1)]);
      this.hud.say(`Ingrid appt: ${['Leuke foto, schat, maar bier is slecht voor je. En er liggen nog klusjes!', 'Je typt zo raar. Alweer een biertje? Denk aan je lijf, Frans. En aan de klusjes!', 'Drie hartjes en een tractor? Frans! Zo word je geen tachtig. Hup, naar buiten, er is werk te doen.', 'Nu is het klaar, Frans! Water drinken, en dan aan de slag.'][Math.min(3, n - 1)]}`); this.regina.soon();
    });
  }
  // op de bank ploffen; elke keer is er iets anders op tv
  _watch(done) {
    const p = this.player, s = this.state, back = [p.x, p.y, p.dir], k = (s.today['fun:tv'] || 0) + s.day;
    this.tvOn = k % PROGS; p.x = ST.seat[0] * PPM; p.y = ST.seat[1] * PPM; p.dir = 'up'; p.sit = true;
    this.hud.msg(['Voetbal! Oranje staat voor.', 'Een natuurfilm over een dolfijn. Mooi, hoor.', 'Een kookprogramma. Dat kun jij ook.', `Het weerbericht voor morgen: ${forecast(s.day + 1)}`][k % PROGS], 5);
    this.sound.sfx('pop'); this.busy = 4.5; this.busyTool = null; this._busyDone = () => { this.tvOn = -1; p.sit = false; [p.x, p.y, p.dir] = back; done(); };
  }
  _work(sec, snd, tool, done) { this.state.energy = Math.max(0, this.state.energy - this.weather.toil()); this.busy = this.busyAll = sec; this.busyTool = tool; this.sound.sfx(snd); this._busyDone = done; }
  // in bad: Frans ligt in het water met schuim en damp; daarna staat hij weer naast het bad
  _bathe(done) {
    const e = this.floors[HUIS].props.bath, { img, x, y } = e, F = bathFrames(this.sheet, img); this._work(4.5, 'water', null, () => { this.player.row = null; e.img = img; e.x = x; e.y = y; done(); });
    e.x = x - BATH_X; e.y = y - BATH_TOP; this.player.row = () => { e.img = F[Math.floor((4.5 - this.busy) * 5) % BATH_FRAMES]; }; this.player.row();
  }
  // op de roeitrainer: Frans zit op het bankje en roeit vier slagen
  _row(done) {
    const e = this.floors[ZOLDER].props.rower.e, idle = e.img, y = e.y, F = rowFrames(this.sheet === this.messy, this.kast.cur); let was = -1;
    this.busy = 5.6; this.busyTool = null; this.player.row = () => {
      const u = ((5.6 - this.busy) / 1.4) % 1, k = u < 0.36 ? u / 0.36 : 1 - (u - 0.36) / 0.64, n = Math.floor((5.6 - this.busy) / 1.4); if (n !== was) { was = n; this.sound.sfx('scrub'); } // vlot trekken, rustig terug
      e.img = F[Math.round(k * (ROW_FRAMES - 1))]; e.y = y - ROW_TOP;
    };
    this._busyDone = () => { this.player.row = null; e.img = idle; e.y = y; done(); };
  }
  _voer() {
    const s = this.state, [x, y] = this._front(16);
    this._work(0.8, 'cluck', 'hand', () => { s.fed = true; s.layAt = s.time + 120; this.chickens.strew(x, y + 4); this._applyVisuals(); this._choreDone('De kippen pikken tevreden het voer op. Over twee uur ligt er een vers ei.', 'feed'); });
  }
  _slaughter(hen, idx) {
    hen.alive = false; this.state.chickens[idx] = false;
    this.state.bag.vlees = (this.state.bag.vlees || 0) + 1;
    this.state.happy = Math.max(0, this.state.happy - 30);
    this.sound.sfx('bad');
    for (let i = 0; i < 14; i++) this.particles.push({ x: hen.x, y: hen.y - 6, vx: (Math.random() - 0.5) * 50, vy: -Math.random() * 40, t: 1.2, c: hen.color === 'wit' ? '#f4f0e6' : '#b86a30' });
    this.hud.msg(`${hen.name} is er niet meer. Je voelt je schuldig.`, 3.5);
  }

  _dirt(tx, ty) { for (let i = 0; i < 6; i++) this.particles.push({ x: tx * PPM + 8, y: ty * PPM + 8, vx: (Math.random() - 0.5) * 40, vy: -20 - Math.random() * 30, t: 0.5, c: '#8a5a34' }); }
  // waterstralen uit de broes van de gieter, met spatjes waar ze neerkomen
  _straal(g, x, y, dir) {
    const t = this.busyAll - this.busy - 0.08; if (t < 0) return; const zij = dir === 'left' ? -1 : dir === 'right' ? 1 : 0, op = dir === 'up', val = op ? 9 : dir === 'down' ? 10 : 6;
    for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) {
      const k = (t * 4 + j / 4 + i * 0.13) % 1; if (k > t * 5) continue; const X = Math.round(x + (zij ? zij * (i * 0.7 + k * 3) - zij * 2 : (i - 2) * (1 + k * 0.6))), Y = Math.round(y + (op ? -8 * k + 14 * k * k : val * k * (0.5 + 0.5 * k)) + (zij ? -(i % 2) : 0));
      g.fillStyle = (i + j) % 3 ? '#8ac8ff' : '#e0f4ff'; g.fillRect(X, Y, 1, 2); if (k > 0.86 && !op) { g.fillStyle = '#e0f4ff'; g.fillRect(X + (j % 2 ? 2 : -2), Y, 1, 1); }
    }
  }
  _splash(tx, ty) { for (let i = 0; i < 8; i++) this.particles.push({ x: tx * PPM + 4 + Math.random() * 8, y: ty * PPM + 2, vx: (Math.random() - 0.5) * 10, vy: 30 + Math.random() * 20, t: 0.4, c: '#8ac8ff' }); }
  _pop(tx, ty, k) { this.particles.push({ x: tx * PPM + 2, y: ty * PPM - 4, vx: 0, vy: -24, t: 0.8, img: this.prodImgs[k] }); }
  _drawSter(ctx, x, y, t) { ctx.globalAlpha = Math.min(1, (2.2 - t) * 3); ster(ctx, 'klein', t < 0.9 ? Math.floor(t * 18) % 8 : 0, x, y, Math.min(1, t * 6)); if (t > 0.9) for (let i = 0; i < 4; i++) { const a = i * 1.571 + 0.785, d = 8 + (t - 0.9) * 12; if (t < 1.6) vonk(ctx, x + Math.cos(a) * d, y + Math.sin(a) * d, t < 1.25 ? 2 : 1, '#ffe868'); } ctx.globalAlpha = 1; }
  _hearts(x, y) { for (let i = 0; i < 3; i++) this.particles.push({ x: x + (i - 1) * 5, y, vx: (i - 1) * 6, vy: -18, t: 1.0, heart: true }); }

  // kopen kan overal, dus er kan iets groots precies op Frans terechtkomen: dan stapt hij naar de dichtstbijzijnde vrije plek
  _opzij() {
    const p = this.player, f = this.floors[this.floorIdx]; if (p.sit || this._fits(f, p.x, p.y)) return;
    for (let r = 2; r < 90; r += 2) for (let i = 0; i < 24; i++) { const a = Math.PI / 2 + (i / 24) * Math.PI * 2, x = p.x + Math.cos(a) * r, y = p.y + Math.sin(a) * r; if (this._fits(f, x, y)) { p.x = x; p.y = y; return; } }
  }

  _applyVisuals() {
    this.lock.alpha = this.state.helped < STUDIO_AT ? 1 : 0;
    const s = this.state, c = s.chores, f0 = this.floors[TUIN], p = this.floors[HUIS].props;
    if (!c) return;
    this.rooms.visuals(); this.projects.visuals(); this.land.visuals(); this.brouw.visuals(); this.band.visuals(); this.season.visuals();
    f0.houseEntity.img = this.season.house(makeHouseExterior(c.windows));
    p.sink.e.img = c.dishes ? p.sink.dirty : p.sink.clean;
    p.bed.e.img = c.bed ? p.bed.messy : p.bed.made;
    p.trash.e.img = c.trash === 'full' ? p.trash.full : p.trash.empty;
    p.basket.e.img = c.laundry === 'full' ? p.basket.full : p.basket.empty;
    f0.rackEntity.img = this.rackImgs[c.rack === true ? 1 : 0];
    this.chickens.setState(s.fed, s.eggs);
    this.chickens.list.forEach((h, i) => { h.alive = s.chickens[i]; });
    for (const k of Object.keys(DECOR)) this.decor[k].alpha = s.decor[k] && k !== 'kabouter' ? 1 : 0; // de kabouter kan lopen en wordt apart getekend (gnome.js)
    p.stove.e.img = s.stove ? p.stove.lit[0] : p.stove.cold; p.stove.glow.alpha = s.stove ? 1 : 0;
    this._fixWeeds();
    this.player.carry = c.trash === 'carry' ? 'trash' : c.laundry === 'carry' ? 'laundry' : null;
  }

  // tik tijdens het wakker worden: eerst de zin afmaken, dan de volgende, na de laatste sta je op
  _wakeTap() {
    if (this.phase !== 'awake' || this.hud.finishTyping()) return;
    if (this._line < WAKE.length - 1) { this.phaseT = 0; this.hud.msg(WAKE[++this._line]); } else this._getUp();
  }
  _getUp() { if (this.phase !== 'awake') return; this.phase = 'getup'; this.phaseT = 0; this.hud.hideMsg(); }

  // ================= update =================
  update(dt) {
    this.t += dt; this.phaseT += dt;
    const p = this.player, inp = this.input.read(), s = this.state;
    if (this.phase === 'white' && this.phaseT > 7.5) { this.phase = 'waking'; this.phaseT = 0; }
    if (this.phase === 'waking' && this.phaseT > 1.2) { this.phase = 'awake'; this.phaseT = 0; this._line = 0; this.hud.msg(WAKE[0]); }
    if (this.phase === 'awake' && this._line === WAKE.length - 1 && this.phaseT > 9 && !this._hint1) { this._hint1 = true; this.hud.msg('Beweeg om op te staan.'); }
    if (this.phase === 'awake' && (Math.abs(inp.mx) > 0.3 || Math.abs(inp.my) > 0.3) && this.phaseT > 1) this._getUp();
    if (this.phase === 'getup' && this.phaseT > 0.6) {
      this.phase = 'play'; this.phaseT = 0; this.hud.setPlaying(true);
      this.hud.msg('Kijk maar eens rond. Je opdrachten staan in je rugzak, linksboven.\nMet de A-knop doe je iets. Naast je telefoon kies je je gereedschap.', 5);
      this.prog.announce();
    }

    if (this.phase === 'play' && !this._sleeping && !this.hud._dlgOpen && !this.under && !this.nacht.bevroren) { // in de kabouterkroeg staat de klok stil
      const before = s.time;
      s.time += dt * MIN_PER_SEC;
      if (s.layAt > 0 && s.time >= s.layAt) { s.layAt = -1; const n = s.chickens.filter(Boolean).length; for (let i = 0; i < n; i++) s.eggs += Math.random() < 0.05 * this.prog.skill('dieren') ? 2 : 1; if (n) { this._applyVisuals(); this.sound.sfx('cluck'); this.hud.say(s.eggs === 1 ? 'Tok tok! Er ligt een vers ei in het kippenhok.' : 'Tok tok! Er liggen verse eieren in het kippenhok.'); } }
      if (Math.floor(before / 60) !== Math.floor(s.time / 60)) s.happy = Math.max(0, s.happy - 0.5);
      const op = s.today.nacht ? 30 : 26; if (s.time >= op * 60) this._sleep(true); // wie 's nachts wakker werd, houdt het langer vol
      else if (op === 30 && before < 29 * 60 && s.time >= 29 * 60) this.hud.msg('Het is vijf uur en je ogen vallen bijna dicht. Ga maar naar bed.', 3);
      else if (before < 24 * 60 && s.time >= 24 * 60) this.hud.msg('Het is middernacht en je wordt moe. Ga maar naar bed.', 3);
      const c = s.chores;
      if (c && c.laundry === 'washing') { c.washT -= dt; if (c.washT <= 0) { c.laundry = 'wet'; this.hud.msg('De was is klaar.', 2); this.sound.sfx('done'); } }
    }

    if (this.busy > 0) { this.busy -= dt; if (this.busy <= 0 && this._busyDone) { const fn = this._busyDone; this._busyDone = null; fn(); } }

    p.moving = false; this._pushing = false;
    if (this.phase === 'play' && !this._switching && this.busy <= 0 && !this._sleeping) {
      let mx = inp.mx, my = -inp.my;
      const len = Math.hypot(mx, my);
      if (len > 0.2) {
        this._pushing = true;
        // vrij sturen, maar bijna recht wordt helemaal recht: dan loop je makkelijk over een pad of door een deur
        let a = Math.atan2(my, mx); const quart = Math.PI / 2, axis = Math.round(a / quart) * quart;
        if (Math.abs(a - axis) < 0.26) a = axis;
        if (this.tipsy > 0) a += Math.sin(this.t * 2.3) * 0.5; // een biertje te veel: Frans slingert
        mx = Math.cos(a); my = Math.sin(a); if (Math.abs(mx) < 0.01) mx = 0; if (Math.abs(my) < 0.01) my = 0;
        const sp = SPEED * (len < 0.42 ? 0.55 : 1) * (this.caves.in ? this.caves.speed : s.energy <= 0 ? 0.6 : 1) * (s.level >= 4 ? 1.15 : 1) * this.score.speed * this.high.speed;
        const x0 = p.x, y0 = p.y;
        if (this.caves.in && mx && my) { // schuin langs grillige rots: zit Frans klem, dan even maar één kant op tot hij los is
          this._wil = [mx, my]; const zij = (k) => { this._wil = null; if (k) this._move(0, Math.sign(my) * sp * dt); else this._move(Math.sign(mx) * sp * dt, 0); };
          if (this._los > 0) { this._los -= dt; zij(this._as); } else { this._move(mx * sp * dt, 0); this._move(0, my * sp * dt); if (p.x === x0 && p.y === y0) for (const k of [1, 0]) { zij(k); if (p.x !== x0 || p.y !== y0) { this._as = k; this._los = 0.25; break; } } }
        } else { this._wil = null; if (mx) this._move(mx * sp * dt, 0); if (my) this._move(0, my * sp * dt); }
        const moved = Math.hypot(p.x - x0, p.y - y0);
        // kijk naar de kant waar je het meest heen stuurt; schuin wisselt dat niet steeds
        const hor = mx > 0 ? 'right' : 'left', ver = my > 0 ? 'down' : 'up', ax = Math.abs(mx), ay = Math.abs(my);
        if (ax > ay + 0.15 || !my) p.dir = hor; else if (ay > ax + 0.15 || !mx) p.dir = ver; else if (p.dir !== hor && p.dir !== ver) p.dir = hor;
        p.moving = true; // ook tegen een muur blijft Frans stappen, dan zie je dat je stuurt
        if (!p.walking) p.u = 0.25;              // begin meteen met een opgetilde knie
        const half = Math.floor(p.u * 2);
        p.u += Math.max(moved, sp * dt * 0.5) / WALK_CYCLE;
        if (Math.floor(p.u * 2) !== half) this.sound.step(STEP_MAT[this.floor.matAt(p.x, p.y)] || 'stone'); // geluid zodra een voet neerkomt
      }
      this._triggers();
      const c = s.chores;
      const vac = this.tool === 'vacuum' && this.floorIdx === HUIS;
      this.sound.vacuum(vac && p.moving);
      if (vac && c) {
        const [fx, fy] = this._front(8), [nx, ny] = this._front(17);
        const before = c.dust.length;
        c.dust = c.dust.filter((d) => { const ver = Math.hypot(d.x - fx, d.y - (fy + 4)) > 11 && Math.hypot(d.x - nx, d.y - (ny + 4)) > 11; if (!ver) this.vuil.zuig(d); return ver; }); // vlak voor je voeten of onder de zuigmond
        if (c.dust.length < before) { this._gain(1); this.prog.ev('dust', before - c.dust.length); this.sound.sfx('dust'); s.energy = Math.max(0, s.energy - 0.5); if (c.dust.length === 0) this._choreDone('Het hele huis is gestofzuigd!', 'vacuumed'); }
      }
    } else if (this.sound) this.sound.vacuum(false);

    p.walking = p.moving;
    const inHouse = this.floorIdx !== TUIN;
    const room = this.floor.rooms[this.floor.roomAt(p.x, p.y)];
    const rname = inHouse && room ? room.name : (this.phase === 'play' ? 'Tuin' : '');
    if (this._markT > 0) this._markT -= dt;
    if (rname !== this._room) { this._room = rname; this._markT = 2.5; if (this.phase === 'play' && rname) { this.hud.room(this._named || this.under ? rname : 'Ezinge'); this._named = true; } }
    this.sound.update(dt, inHouse ? 1 : 0); this.sound.attic = this.floorIdx === ZOLDER; this.sound.diep = this.caves.in;

    const hour = s.time / 60;
    this.vuil.update(dt); this.projects.update(dt); this.land.update(dt); this.brouw.update(); this.season.update(dt); this.chickens.update(dt, p, hour >= 20.5 || hour < 6 || (this.weather.k > 0.6 && !!this.weather.now && this.weather.now.storm), s.fed);
    if (this.phase === 'play' && !inHouse && Math.random() < dt * 0.06) this.sound.sfx('cluck');
    for (const cr of this.critters) {
      cr.t += dt;
      if (cr.kind === 'fly') {
        if (!cr.tx || Math.hypot(cr.tx - cr.x, cr.ty - cr.y) < 3) { cr.tx = (9 + Math.random() * 12) * PPM; cr.ty = (25 + Math.random() * 13) * PPM; }
        const a = Math.atan2(cr.ty - cr.y, cr.tx - cr.x);
        cr.x += Math.cos(a) * 9 * dt + Math.sin(cr.t * 7) * 0.2; cr.y += Math.sin(a) * 9 * dt + Math.cos(cr.t * 9) * 0.25;
      } else {
        const d = Math.hypot(p.x - cr.x, p.y - cr.y);
        if (d < 1.6 * PPM && this.phase === 'play' && cr.flee <= 0) { cr.flee = 4 + Math.random() * 3; cr.vx = (cr.x - p.x) / d * 45; cr.vy = -30 - Math.random() * 15; }
        if (cr.flee > 0) { cr.flee -= dt; cr.x += cr.vx * dt; cr.y += cr.vy * dt; if (cr.flee <= 0) { cr.x = cr.home[0] + (Math.random() - 0.5) * 30; cr.y = cr.home[1]; } }
        else if (Math.sin(cr.t * 2.3 + cr.home[0]) > 0.96) { cr.hop = 0.15; cr.x += (Math.random() - 0.5) * 3; }
        if (cr.hop > 0) cr.hop -= dt;
      }
    }
    this.sky.update(dt); this.high.update(dt); this.joint.update(dt); if (this.phase === 'play') { this.gnome.update(dt); this.henk.update(dt); this.politicus.update(dt); this.pastoor.update(dt); this.activist.update(dt); this.kwame.update(dt); this.wong.update(dt); this.buur.update(dt); }
    for (const q of this.particles) { q.t -= dt; q.x += q.vx * dt; q.y += q.vy * dt; if (!q.img && !q.heart && !q.text && !q.ster) q.vy += 120 * dt; }
    this.particles = this.particles.filter((q) => q.t > 0);

    // tijdens het wakker worden ligt het poppetje wat hoger in beeld, boven het tekstvenster
    this._low = this.phase === 'play' ? Math.max(0, (this._low || 0) - dt * 1.2) : 1;
    this._gesprek = Math.max(0, Math.min(1, (this._gesprek || 0) + (this.hud.menus.praat.v ? dt * 5 : -dt * 7))); // tijdens een gesprek staat Frans boven het venster
    this._snapCam();
    if (s.tel === undefined && s.day > 1 && !this.under && this.phase === 'play' && this.regina._calm()) { s.tel = 0; this.sound.sfx('app'); this.hud.say('Ingrid appt: De Dorpswinkel zit nu op je telefoon! De knop zit linksboven, naast je rugzak. Bestel je iets, dan brengt Sem het meteen langs.'); }
    if (this.phase === 'play' && s.chores) { this.weather.update(dt); if (!this.under) this.bell.update(dt); } this.tipsy = Math.max(0, (this.tipsy || 0) - dt);
    this.rooms.update(dt); if (this.phase === 'play') { this.score.update(); this.pub.update(dt); this.caves.update(dt); }
    if (this.under) { this.hud.regina(null, this.regina.cur); this.hud.patricia(null, this.pat.cur); } else { this.regina.update(dt); if (this.state.chores) this.pat.update(dt); } // onder de grond is geen bereik
    if (this.state.chores) { this.drama.update(dt); this.reus.update(dt); this.nacht.update(dt); this.party.update(dt); this.band.update(dt); this.secret.update(dt); }
    this.hud.update(); if (this.phase === 'play') this.saver.update(dt);
  }

  // De camera zit vast aan de speler: geen naloop, dus het poppetje trilt niet ten opzichte van het beeld.
  // vast op Frans: geen naloop en geen meekijken, anders lijkt hij over het scherm te glijden
  _snapCam() { const p = this.player; this.cam.x = p.x - this.vw / 2; this.cam.y = p.y - 16 - this.vh / 2 - (this.floorIdx === TUIN ? 8 : this.floorIdx >= STUDIO ? 26 : 0) + 34 * (this._low || 0) + Math.round(this.vh * 0.2) * (this._gesprek || 0); if (this.caves.in) { this.cam.y = p.y - 12 - this.vh / 2; return; } this._clampCam(this._gesprek); }
  _clampCam(k = 0) { // k = hoe ver een gesprek open is: dan mag het beeld onderaan verder door, want daar staat het venster
    const f = this.floor, fit = (v, view, size, pad) => (view > size + pad * 2 ? (size - view) / 2 : Math.max(-pad, Math.min(size + pad - view, v)));
    this.cam.x = this.floorIdx >= STUDIO ? Math.max(-8, Math.min(f.w + 56 - this.vw, this.cam.x)) : fit(this.cam.x, this.vw, f.w, 0); // rechts ruimte voor de klok
    this.cam.y = this.floorIdx === TUIN ? Math.max(-30, Math.min(f.h - this.vh + this.vh * 0.45 * k, this.cam.y)) : Math.max(-34, Math.min(f.h + 24 - this.vh + this.vh * 0.45 * k, this.cam.y)); // bovenaan ruimte voor de gereedschapsbalk
  }
  _enterFloor() {
    const inn = this.floorIdx !== TUIN;
    if (inn !== !!this.indoors || this.caves.in !== !!this._diep) { this.indoors = inn; this._diep = this.caves.in; this.resize(); }
    this._zone = null; this._snapCam(); this.caves.enter(); this.caves.boven();
  }

  _fits(f, x, y) { return f.isWalk(x - 4, y - 3) && f.isWalk(x + 4, y - 3) && f.isWalk(x - 4, y) && f.isWalk(x + 4, y) && f.isWalk(x, y - 3) && f.isWalk(x, y); }
  _move(dx, dy) {
    const p = this.player, f = this.floor;
    const nx = p.x + dx, ny = p.y + dy;
    const ok = (x, y) => this._fits(f, x, y);
    if (ok(nx, ny)) { p.x = nx; p.y = ny; return; }
    // om hoekjes heen stappen, nooit sneller dan de loopsnelheid (anders schokt het beeld)
    const st = Math.abs(dx + dy);
    for (let n = 1; n <= 7; n++) for (const sg of [-1, 1]) {
      if (this.caves.in && this._wil && this._wil[dy !== 0 ? 0 : 1] * sg < 0) continue; // schuin tegen een rotshoek: niet terugduwen, anders blijft Frans hangen
      const gx = dy !== 0 ? sg : 0, gy = dx !== 0 ? sg : 0;
      if (ok(nx + gx * n, ny + gy * n) && ok(p.x + gx * st, p.y + gy * st)) { p.x += gx * st; p.y += gy * st; return; }
    }
  }

  _triggers() {
    const p = this.player, x = p.x / PPM, y = p.y / PPM, within = (a, b) => x > a && x < b;
    if (!this._pushing) return;
    // elk vak heeft een boven- en ondergrens, anders werkt een trap ook in de kamers die erachter liggen
    if (this.floorIdx === TUIN && p.dir === 'up' && y > HY + HD - 0.6 && y < HY + HD + 0.35) {
      if (within(HX + KITCHEN_DOOR[0], HX + KITCHEN_DOOR[1])) this._goTo(HUIS, (IN.kitchenDoor[0] + IN.kitchenDoor[1]) / 2, 31.7, 'up');
      else if (within(HX + LIVING_DOOR[0], HX + LIVING_DOOR[1])) this._goTo(HUIS, (IN.livingDoor[0] + IN.livingDoor[1]) / 2, 31.7, 'up');
    } else if (this.floorIdx === TUIN && p.dir === 'up' && within(SPOTS.shedDoor[0] - 0.9, SPOTS.shedDoor[0] + 0.9) && y > 41.5 && y < 42.1) {
      this._studio();
    } else if (this.floorIdx === STUDIO && p.dir === 'down' && y > ST.exitY) {
      this._goTo(TUIN, SPOTS.shedDoor[0], 42.5, 'down');
    } else if (this.floorIdx === KROEG && p.dir === 'down' && y > ST.exitY) {
      this.pub.leave();
    } else if (this.floorIdx === HUIS && p.dir === 'down' && y > IN.exitY) {
      const d = x < 9 ? KITCHEN_DOOR : LIVING_DOOR;
      this._goTo(TUIN, HX + (d[0] + d[1]) / 2, HY + HD + 0.75, 'down');
    } else if (this.floorIdx === HUIS && p.dir === 'up' && within(IN.stairs[0], IN.stairs[1]) && y > 21.25 && y < IN.stairs[2]) this._goTo(ZOLDER, ...IN.wellTop, 'up', true);
    else if (this.floorIdx === ZOLDER && p.dir === 'down' && within(IN.well[0], IN.well[1]) && y > IN.well[2] && y < IN.well[2] + 1.2) this._goTo(HUIS, ...IN.stairsFoot, 'down', true);
  }
  _goTo(idx, x, y, dir, stairs = false) {
    this._switching = true;
    this.hud.fade(true);
    if (!stairs) this.klik('deur');
    for (let i = 0; i < (stairs ? 5 : 2); i++) setTimeout(() => this.sound.step('wood'), i * 110);
    setTimeout(() => {
      this.caves.ensure(idx); this.floorIdx = idx;
      this.player.x = x * PPM; this.player.y = y * PPM; this.player.dir = dir;
      this._room = null; this._enterFloor(); this.hud.fade(false);
      setTimeout(() => { this._switching = false; }, 200);
    }, 420);
  }

  // ================= tekenen =================
  render() {
    this.sheet = (this.state.today || {}).slip ? this.messy : this.tidy;
    const ctx = this.ctx, f = this.floor, p = this.player, ph0 = this.phase;
    const S = this.S, cx = Math.floor(this.cam.x), cy = Math.floor(this.cam.y), garden = this.floorIdx === TUIN;
    // hele wereldpixels in de tekening, de rest van de camerastand als verschuiving in schermpixels
    const offX = -Math.round((this.cam.x - cx) * S), offY = -Math.round((this.cam.y - cy) * S);
    if (this.party.show) { ctx.setTransform(S, 0, 0, S, 0, 0); this.party.inside(ctx, this.vw, this.vh); return; }
    ctx.setTransform(S, 0, 0, S, offX, offY);
    // het poppetje staat op een vaste schermpixel zolang de camera meebeweegt (0,01 vangt afrondingsruis op)
    const sx = (v) => (Math.round((v - this.cam.x) * S + 0.01) - offX) / S, sy = (v) => (Math.round((v - this.cam.y) * S + 0.01) - offY) / S;
    ctx.fillStyle = garden ? '#40783a' : '#181218';
    ctx.fillRect(0, 0, this.vw, this.vh);
    const under = (z) => p.x > z[0] * PPM && p.x < z[2] * PPM && p.y > z[1] * PPM && p.y < z[3] * PPM;
    const ease = (e, to) => { e.alpha += (to - e.alpha) * 0.15; };
    for (const e of f.overhead) if (e.zone) ease(e, under(e.zone) ? 0.45 : 1);
    if (garden) {
      ease(f.shedEntity, under(f.shedEntity.zone) ? 0.4 : 1);
      const lx = p.x / PPM - HX, near = p.y < (HY + HD + 1.3) * PPM && ph0 === 'play';
      [KITCHEN_DOOR, LIVING_DOOR].forEach((d, i) => ease(f.doors[i], near && lx > d[0] - 0.2 && lx < d[1] + 0.2 ? 1 : 0));
    }
    const hr = this.state.time / 60;
    f.sunK = garden || hr < 7 ? 0 : hr < 9 ? (hr - 7) / 2 : hr < 16 ? 1 : Math.max(0, 1 - (hr - 16) / 3);
    const c = this.state.chores;
    if (c && this.floorIdx === HUIS) { const w = f.props.washer; w.e.img = c.laundry === 'washing' ? w.run[Math.floor(this.t * 12) % 2] : w.idle; const k = f.props.stove; if (this.state.stove) { k.e.img = k.lit[Math.floor(this.t * 11) % k.lit.length]; k.glow.img = k.glows[Math.round(1 + Math.sin(this.t * 5) * 0.7 + Math.sin(this.t * 13) * 0.6)] || k.glows[1]; } }

    if (p.row) p.row();
    if (this.floorIdx === HUIS) f.props.vacuumSpot.e.alpha = this.tool === 'vacuum' ? 0 : 1; // de stofzuiger staat er niet als Frans hem vast heeft
    if (this.floorIdx === STUDIO) {
      const a = f.props, on = this.tvOn >= 0; a.leef(this.t); a.tv.e.img = on ? a.tv.on[this.tvOn][Math.floor(this.t * 8) % 24] : a.tv.off; a.arcade.e.img = a.arcade.frames[Math.floor(this.t * 6) % 13]; if (a.arcade.e.burnt) a.arcade.e.img = this.drama.burntGame(a.arcade.frames[0]);
    }
    const actors = [];
    const ph = this.phase;
    let img, ox = 9, oy = 31;
    if (ph === 'white' || ph === 'waking') { img = this.sheet.lie; ox = 16; oy = 14; }
    else if (ph === 'awake') { img = this.sheet.lieOpen; ox = 16; oy = 14; }
    else if (ph === 'getup') { const up = this.phaseT >= 0.3; img = up ? this.sheet.downIdle : this.sheet.lieOpen; ox = up ? 9 : 16; oy = up ? 31 : 14 + Math.round(this.phaseT * 20); }
    else if (this.busy > 0) img = this.sheet[p.dir + (p.sit ? 'Idle' : 'Use')]; else if (this.caves.in && this.caves.slag.bezig) { const q = this.caves.slag, [a, b] = q.stap; img = this.sheet[q.kijk(p.dir) + 'Use']; ox -= a; oy -= b; }
    else if (p.carry) { const h = p.carry === 'trash' ? 1 : 2; img = p.moving ? this.sheet[p.dir + 'Hold' + h][Math.floor((p.u - Math.floor(p.u)) * WALK_FRAMES)] : this.sheet[p.dir + 'HoldIdle' + h]; }
    else if (p.moving) img = this.sheet[p.dir][Math.floor((p.u - Math.floor(p.u)) * WALK_FRAMES)];
    else img = this.sheet[p.dir + (this.t % 3.7 < 0.13 ? 'Blink' : 'Idle')];
    if (p.bath) img = this.projects.bather(this.sheet);
    const vacOn = this.tool === 'vacuum' && ph === 'play' && this.floorIdx === HUIS && !(this.busy > 0) && !p.carry;
    const wetOn = garden && ph === 'play' && this.weather.k > 0.3 && !(this.busy > 0) && !p.carry;
    if (vacOn || wetOn) { const h = vacOn ? 4 : 3; img = p.moving ? this.sheet[p.dir + 'Hold' + h][Math.floor((p.u - Math.floor(p.u)) * WALK_FRAMES)] : this.sheet[p.dir + 'HoldIdle' + h]; }
    // de gieter: aan zijn arm als hij ermee loopt, schuin naar voren als hij giet
    const giet = ph === 'play' && this.busy > 0 && this.busyTool === 'can' && !p.sit, canOn = giet || (this.tool === 'can' && ph === 'play' && (garden || this.floorIdx === HUIS) && !(this.busy > 0) && !p.carry && !p.row && !p.sit && !p.bath);
    if (garden) f.canEntity.alpha = canOn ? 0 : 1; // dan staat hij niet ook nog naast de regenton
    if (giet) img = this.sheet[p.dir + 'Giet']; else if (canOn && !wetOn) img = p.moving ? this.sheet[p.dir + 'Hold1'][Math.floor((p.u - Math.floor(p.u)) * WALK_FRAMES)] : this.sheet[p.dir + (this.t % 3.7 < 0.13 ? 'HoldBlink1' : 'HoldIdle1')];
    const toolImg = this.busy > 0 && !p.sit && !giet ? this.toolImgs[this.busyTool || 'hand'] : null;
    if (!p.row && !this.caves.blink) actors.push({ base: p.y, sh: ph === 'play' && !this.nacht.losseSchaduw ? { img, x: p.x - ox, y: p.y - oy } : null, drawFn: (g) => {
      if (!garden) for (const [w, h] of [[26, 8], [20, 12]]) { g.fillStyle = 'rgba(255,240,190,0.16)'; g.fillRect(sx(p.x - w / 2), sy(p.y - h / 2 - 1), w, h); }
      g.fillStyle = 'rgba(20,30,10,0.3)'; g.fillRect(sx(p.x - 5), sy(p.y - 1), 10, 2); g.fillRect(sx(p.x - 4), sy(p.y - 2), 8, 4);
      const px = sx(p.x - ox), py = sy(p.y - oy);
      if (!garden && ph === 'play' && this._markT > 0) { // pijltje boven je hoofd als je een kamer binnenkomt
        const ay = py - (this.pub.mutsOp ? 19 : 9) + Math.round(Math.sin(this.t * 7) * 1.5);
        g.fillStyle = '#3c2014'; g.fillRect(px + 3, ay - 1, 11, 4); g.fillRect(px + 5, ay + 3, 7, 2); g.fillRect(px + 7, ay + 5, 3, 2);
        g.fillStyle = '#ffd840'; g.fillRect(px + 4, ay, 9, 2); g.fillRect(px + 6, ay + 2, 5, 2); g.fillRect(px + 8, ay + 4, 1, 2);
      }
      const vac = vacOn && (this.vacImgs ||= vacuumLayers())[p.dir], buzz = p.moving ? Math.floor(this.t * 14) % 2 : 0;
      if (vac) g.drawImage(vac.back, px - VAC, py - VAC);
      const pole = p.dir === 'left' ? 1 : 15, sway = p.moving ? Math.floor(p.u * WALK_FRAMES) % 2 : 0;
      if (wetOn) { g.fillStyle = '#3a2418'; g.fillRect(px + pole, py - 2 + sway, 2, 19); g.fillStyle = '#c89858'; g.fillRect(px + pole, py - 2 + sway, 1, 18); }
      if (toolImg && p.dir === 'up') g.drawImage(toolImg, px, py + 4);
      const can = canOn && (this.canImgs ||= canLayers())[p.dir], stap = p.moving ? Math.floor((p.u - Math.floor(p.u)) * WALK_FRAMES) : 1, zijw = p.dir === 'left' || p.dir === 'right';
      const drawCan = () => { // met de paraplu op houdt hij de gieter in zijn andere hand, en die arm zwaait mee
        const los = wetOn && !giet, dx = !los ? 0 : p.dir === 'left' ? -4 : p.dir === 'right' ? 4 : p.dir === 'up' ? -12 : 0, dy = giet ? Math.floor(this.busy * 10) % 2 : p.moving ? 1 - stap % 2 + (los && !zijw ? [-2, 0, 2, 0][stap] : 0) : 0;
        g.drawImage(giet ? can.giet : can.loop, px - VAC + dx + (giet && p.dir === 'up' ? 2 : 0), py - VAC + dy); if (giet) this._straal(g, px + can.tuit[0] + (p.dir === 'up' ? 3 : 1), py + can.tuit[1], p.dir);
      };
      if (can && ((giet && p.dir === 'up') || (wetOn && zijw))) drawCan();
      const load = p.carry && !(this.busy > 0) ? CARRY[p.carry][p.dir] : null, bob = p.moving ? 1 - Math.floor(p.u * WALK_FRAMES) % 2 : 0;
      const loadImg = p.carry === 'trash' ? this.loads.trash : p.dir === 'left' || p.dir === 'right' ? this.loads.side : this.loads.laundry;
      if (load && load[2]) g.drawImage(loadImg, px + load[0], py + load[1] + bob);
      g.drawImage(img, px, py);
      const gold = this.pub.mutsOp && ph === 'play', hat = ph === 'play' && !gold && !p.bath && this.kast.hat(p.dir); // de hoed zakt mee met het hoofd
      if (hat) g.drawImage(hat.img, px + hat.x, py + hat.y + (p.moving && !(this.busy > 0) ? 1 - Math.floor((p.u - Math.floor(p.u)) * WALK_FRAMES) % 2 : 0));
      if (gold && !wetOn) g.drawImage(this.goldHat, px + 1, py - 9 + (p.moving ? Math.floor(p.u * WALK_FRAMES) % 2 : 0));
      if (toolImg && p.dir !== 'up') g.drawImage(toolImg, px + DIRV[p.dir][0] * 9, py + 11 + DIRV[p.dir][1] * 5 - (Math.floor(this.busy * 10) % 2));
      if (can && !((giet && p.dir === 'up') || (wetOn && zijw))) drawCan();
      this.joint.hand(g, px, py);
      if (vac) g.drawImage(vac.front, px - VAC + (p.dir === 'left' || p.dir === 'right' ? buzz : 0), py - VAC + (p.dir === 'down' ? buzz : 0));
      if (load && !load[2]) g.drawImage(loadImg, px + load[0], py + load[1] + bob);
      if (wetOn) g.drawImage(this.umbrella ||= umbrella(), px + (p.dir === 'left' ? -10 : -1), py - 12 + sway);
    } });
    if (garden) {
      const a = ph === 'play' && this.busy <= 0 ? this.currentAction() : null, blink = Math.floor(this.t * 3) % 2 ? '#ffffff' : '#ffe060';
      actors.push(...this.farm.actors(cx, cy, this.vw, this.vh, a && a.tile ? this._tile() : null, blink, p.dir === 'up', (t) => this._dorst(t), 0.7 + Math.sin(this.t * 3) * 0.3));
      actors.push(...this.chickens.actors(cx, cy), ...this.weather.actors(), ...this.season.actors(cx, cy), ...this.land.actors(cx, cy));
      for (const [wx, wy] of (c && c.weeds) || []) actors.push({ base: wy, drawFn: (g) => g.drawImage(this.weedImg, wx - 6 - cx, wy - 10 - cy) });
      for (const cr of this.critters) {
        if (cr.kind === 'fly') { if (!isWinter()) actors.push({ base: cr.y + 20, drawFn: (g) => g.drawImage(cr.frames[Math.floor(cr.t * 10) % 2], Math.round(cr.x - cx), Math.round(cr.y - cy - 8)) }); }
        else actors.push({ base: cr.y, drawFn: (g) => g.drawImage(cr.frames[cr.flee > 0 ? 1 + (Math.floor(cr.t * 14) % 2) : 0], Math.round(cr.x - cx - 3), Math.round(cr.y - cy - 5 - (cr.hop > 0 ? 1 : 0))) });
      }
    }
    const outfits = this.outfits ||= new Outfits(this); outfits.start(); actors.push(...this.gnome.actors(), ...this.pub.actors(), ...this.caves.actors(), ...this.drama.actors(), ...this.nacht.actors(), ...this.reus.actors(), ...this.dak.actors()); for (const k of ['henk', 'politicus', 'pastoor', 'activist', 'kwame', 'wong', 'buur']) actors.push(...outfits.wear(k, this[k].actors()));
    f.draw(ctx, cx, cy, this.vw, this.vh, actors);
    if (f.glow) { ctx.globalCompositeOperation = 'screen'; ctx.drawImage(f.glow, -cx, -cy); ctx.globalCompositeOperation = 'source-over'; }
    this.projects.light(ctx, cx, cy); this.pub.light(ctx, cx, cy); this.joint.draw(ctx, cx, cy); this.caves.light(ctx, cx, cy); if (!garden) this._zones(ctx, cx, cy);
    this.sky.over(ctx); this.weather.draw(ctx, this.vw, this.vh); this.nacht.draw(ctx, cx, cy, this.vw, this.vh);
    if (ph === 'play') this._target(ctx, cx, cy);
    if (this.floorIdx === STUDIO) for (const [k, x, y] of [['piano', 11.75, 2.9], ['drums', 14.4, 5.6], ['game', 9.55, 3.4], ['bier', 2.7, 5.2]]) if (this.state.helped < UNLOCK[k] && !(/piano|drums/.test(k) && this.band.here)) ctx.drawImage(this.lockImg, Math.round(x * PPM - cx) - 6, Math.round(y * PPM - cy) - 7);
    // doel-tegel aangeven
    if (ph === 'play' && garden && this.busy <= 0) {
      const a = this.currentAction();
      if (a && a.tile) {
        const [tx, ty] = this._tile(), t = this.farm.get(tx, ty);
        if (!t || !t.crop || this.farm.stage(t) === 0) { // een gewas krijgt zelf een rand (farm.js)
          ctx.strokeStyle = Math.floor(this.t * 3) % 2 ? '#ffffff' : '#ffe060'; ctx.lineWidth = 1;
          ctx.strokeRect(tx * PPM - cx + 0.5, ty * PPM - cy + 0.5, 15, 15);
        }
      }
    }
    for (const q of this.particles) {
      const x = Math.round(q.x - cx), y = Math.round(q.y - cy);
      if (q.img) { ctx.globalAlpha = Math.min(1, q.t * 2); ctx.drawImage(q.img, x, y); ctx.globalAlpha = 1; }
      else if (q.ster) this._drawSter(ctx, x, y, 2.2 - q.t);
      else if (q.text) { ctx.font = '10px "Jersey 15", monospace'; ctx.textAlign = 'center'; ctx.globalAlpha = Math.min(1, q.t * 2); ctx.fillStyle = '#100c18'; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) ctx.fillText(q.text, x + a, y + b); ctx.fillStyle = q.c || '#ffe860'; ctx.fillText(q.text, x, y); ctx.globalAlpha = 1; }
      else if (q.heart) { ctx.fillStyle = '#ff5a8a'; ctx.fillRect(x, y, 2, 2); ctx.fillRect(x + 3, y, 2, 2); ctx.fillRect(x, y + 1, 5, 2); ctx.fillRect(x + 1, y + 3, 3, 1); ctx.fillRect(x + 2, y + 4, 1, 1); }
      else { ctx.fillStyle = q.c; ctx.fillRect(x, y, 2, 2); }
    }
    this.party.decor(ctx, cx, cy); this._light(ctx); this._druppels(ctx, cx, cy); this.party.draw(ctx, cx, cy); this.season.draw(ctx, cx, cy); this.high.draw(ctx); this.henk.bubble(ctx); this.politicus.bubble(ctx); this.pastoor.bubble(ctx); this.activist.bubble(ctx); this.kwame.bubble(ctx); this.wong.bubble(ctx); this.buur.bubble(ctx); this.caves.bubble(ctx);
  }

  // wippend pijltje boven de plek van je opdracht; op een andere verdieping wijst het naar de deur of de trap
  // plek van een actie op deze kaart, of anders de deur of trap ernaartoe
  // dichtstbijzijnde plek om te schoffelen, te zaaien of water te geven
  _soil(ev) {
    const p = this.player, near = (l) => l.sort((a, b) => Math.hypot(a[0] * PPM + 8 - p.x, a[1] * PPM + 8 - p.y) - Math.hypot(b[0] * PPM + 8 - p.x, b[1] * PPM + 8 - p.y))[0], T = [...this.farm.tiles.values()], xy = (t) => [t.tx, t.ty];
    const free = () => { const l = []; for (let x = 0; x < PLOT[2]; x++) for (let y = 0; y < PLOT[3]; y++) if (!this.farm.get(PLOT[0] + x, PLOT[1] + y)) l.push([PLOT[0] + x, PLOT[1] + y]); return l; };
    const t = near(ev === 'water' ? (T.some((q) => this._dorst(q)) ? T.filter((q) => this._dorst(q)) : T.filter((q) => q.crop && !q.watered)).map(xy) : ev === 'plant' ? T.filter((q) => !q.crop).map(xy) : free()) || (ev === 'plant' ? near(free()) : null);
    return t ? [t[0] + 0.5, t[1] + 1.2] : null;
  }
  _where(find) {
      let at = null; const p = this.player, it = this._interactables().filter((i) => find.test(i.label)), here = it.filter((i) => i.floor === this.floorIdx).sort((a, b) => Math.hypot(a.x * PPM - p.x, a.y * PPM - p.y) - Math.hypot(b.x * PPM - p.x, b.y * PPM - p.y))[0];
      if (here) at = [here.x, here.y];
      else if (it.length) at = this.floorIdx >= STUDIO ? [9, 10] : this.floorIdx === TUIN && it[0].floor === STUDIO ? [SPOTS.shedDoor[0], 42] : this.floorIdx === TUIN ? [HX + (KITCHEN_DOOR[0] + KITCHEN_DOOR[1]) / 2, HY + HD + 0.6] : this.floorIdx === ZOLDER ? [4.95, 16.4] : it[0].floor === ZOLDER ? [6.4, 22.6] : [(IN.kitchenDoor[0] + IN.kitchenDoor[1]) / 2, 32.4];
      return at;
  }
  _target(ctx, cx, cy) {
    const q = this.prog.quest, reg = this.regina.cur; let ready = false;
    if (this._sleeping || this._switching || this.under || this.hud.menus.praat.v) return; // in de kroeg hoeft er niks
    const soil = (ev) => { const w = this.floorIdx === TUIN ? this._soil(ev) : this._where(/^Verkoopkist/); return w; };
    const at = q ? (q.find ? this._where(q.find) : /^(hoe|plant|water)$/.test(q.ev) ? soil(q.ev) : null) : null;
    const arrow = (x, y, col) => {
      const ax = Math.round(x * PPM - cx), ay = Math.round(y * PPM - cy + Math.sin(this.t * 6) * 2);
      ctx.fillStyle = '#100c18'; ctx.fillRect(ax - 5, ay - 9, 11, 6); ctx.fillRect(ax - 4, ay - 3, 9, 2); ctx.fillRect(ax - 3, ay - 1, 7, 2); ctx.fillRect(ax - 2, ay + 1, 5, 2);
      ctx.fillStyle = col; ctx.fillRect(ax - 4, ay - 8, 9, 4); ctx.fillRect(ax - 3, ay - 4, 7, 2); ctx.fillRect(ax - 2, ay - 2, 5, 2); ctx.fillRect(ax - 1, ay, 3, 2);
      ctx.fillStyle = '#ffffff'; ctx.fillRect(ax - 4, ay - 8, 9, 1);
    };
    if (this.party.open && this.state.today.asked) { const d = this._where(/^Naar het feestje/); if (d) arrow(d[0], d[1] - 1.9, '#ff3c7c'); }
    if (this.bell.waiting) { const d = this._where(/^Opendoen/); if (d) arrow(d[0], d[1] - 2, '#ff3c7c'); }
    if (this.high.on && this.gnome.owned && !this.gnome.hide && !this.state.high.gnome) { const d = this._where(/^Praten met (Bertus|de kabouter)/); if (d) arrow(d[0], d[1] - 1.5, '#c888ff'); }
    { const n = this.state.gnome, d = (n.luik || n.open || n.map >= 5) && !(this.state.grot && this.state.grot.klaar) && this._where(/^Geheim luik|^Onder het kleedje/); if (d && (this.floorIdx === TUIN || this.floorIdx === STUDIO || !n.pub)) arrow(d[0], d[1] - 1.2, '#c888ff'); }
    const brolly = this.weather.k > 0.3 && !this.weather.snowing ? 0.5 : 0; // boven de paraplu
    if (this.henk.here && !(this.henk.wordT > 0) && this.floorIdx === TUIN) { const d = this._where(/^Praten met boer Henk/); if (d) arrow(d[0], d[1] - 2.1 - brolly, '#e0c078'); }
    if (this.politicus.here && !(this.politicus.wordT > 0) && this.floorIdx === TUIN) { const d = this._where(/wakker maken$/); if (d) arrow(d[0], d[1] - 2.3 - brolly, '#5c88e0'); }
    if (this.band.arrow) arrow(this.band.arrow[0], this.band.arrow[1] - 2.2, '#68c8ff');
    if (this.wong.here && !(this.wong.wordT > 0)) { const d = this._where(/^(Praten met meneer Wong|Eten aannemen)/); if (d) arrow(d[0], d[1] - 2.1 - brolly, '#ff6048'); }
    if (this.pastoor.here && !(this.pastoor.wordT > 0) && this.floorIdx === TUIN) { const d = this._where(this.pastoor.find); if (d) arrow(d[0], d[1] - 2.5 - brolly, '#ff5468'); }
    if (this.activist.here && !(this.activist.wordT > 0) && this.floorIdx === TUIN) { const d = this._where(this.activist.find); if (d) arrow(d[0], d[1] - 2.1 - brolly, '#74c850'); }
    if (this.kwame.here && !(this.kwame.wordT > 0) && this.floorIdx === TUIN) { const d = this._where(/Kwame/); if (d) arrow(d[0], d[1] - 2.3 - brolly, '#f0c050'); }
    if (this.buur.here && !(this.buur.wordT > 0) && this.floorIdx === TUIN && !this.state.today.buurklaar) arrow(this.buur.plaats[0], this.buur.plaats[1] - 2.1 - brolly, '#f0a0c8');
    for (const f of this.drama.finds) { const d = Array.isArray(f) ? (this.floorIdx === 0 ? f : null) : this._where(f); if (d) arrow(d[0], d[1] - 1.7, '#ff4838'); }
    if (this.drama.hot) return;
    if (this.nacht.pijl) { const d = this._where(this.state.chores.bed ? /^Bed opmaken/ : /^Slapen/); if (d) arrow(d[0], d[1] - 1.9, '#a8c4ff'); }
    if (at) arrow(at[0], at[1] - 1.7, '#ffd840');
    if ((this.weather.cosy || this.houtTip) && !(q && /Kachel/.test(q.find))) { const d = this._where(this.state.wood ? /^Kachel aansteken/ : /^Hout pakken/); if (d) arrow(d[0], d[1] - 1.9, '#ff7838'); }
    ready = this.floorIdx === HUIS && this.state.orders.some((o) => this.prog.ready(o));
    if (reg && reg.find) { const w = this._where(reg.find); if (w && !(at && Math.hypot(at[0] - w[0], at[1] - w[1]) < 0.5)) arrow(w[0], w[1] - 1.9, '#ff80b8'); }
    const pat = this.pat.cur, pw = pat ? (pat.find ? this._where(pat.find) : pat.ev === 'water' ? soil('water') : null) : null; if (pw) arrow(pw[0], pw[1] - 1.9, '#ffa030');
    if (this.floorIdx === TUIN && this.state.eggs > 0 && !this.nacht.haan) ctx.drawImage(this.chickens.egg(), Math.round(COOP.x * PPM - cx) - 9, Math.round(COOP.y * PPM - cy - 50 + Math.sin(this.t * 3) * 1.5));
    if (ready && !(q && q.find && q.find.test('Prikbord'))) arrow(IN.board[0], IN.board[1] - 2.6, '#68e070');
  }

  // kamers waar je niet bent zijn donkerder en dragen hun naam; trap en tuindeuren hebben een bordje
  _zones(ctx, cx, cy) {
    const f = this.floor, p = this.player, id = f.roomAt(p.x, p.y), z0 = f.zones.find((z) => z.id === id);
    if (z0 && z0.group !== this._zone) { if (!this._zone) for (const z of f.zones) z.a = z.group === z0.group ? 0 : 1; this._zone = z0.group; }
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '10px "Jersey 15", monospace';
    for (const z of f.zones) {
      z.a += ((z.group === this._zone ? 0 : 1) - z.a) * 0.14;
      if (z.a < 0.02) continue;
      const x = z.r[0] * PPM - cx, y = z.r[1] * PPM - cy, w = (z.r[2] - z.r[0]) * PPM, h = (z.r[3] - z.r[1]) * PPM;
      ctx.fillStyle = `rgba(22,14,30,${0.68 * z.a})`; ctx.fillRect(x, y, w, h);
      if (z.name) this._plate(ctx, z.name, x + w / 2, y + 42 + (h - 42) / 2, z.a);
    }
    for (const l of f.labels) this._plate(ctx, l.text, l.x - cx, l.y - cy, 1, true);
  }
  _plate(ctx, text, x, y, a, exit = false) {
    const w = 2 * Math.ceil(ctx.measureText(text).width / 2) + 6; x = Math.round(x); y = Math.round(y);
    ctx.globalAlpha = a * 0.92;
    ctx.fillStyle = '#1a1008'; ctx.fillRect(x - w / 2 - 2, y - 7, w + 4, 14);
    ctx.fillStyle = exit ? '#f8d868' : '#8890b8'; ctx.fillRect(x - w / 2 - 1, y - 6, w + 2, 12);
    ctx.fillStyle = '#141848'; ctx.fillRect(x - w / 2, y - 5, w, 10);
    ctx.fillStyle = exit ? '#ffe890' : '#ffffff'; ctx.fillText(text, x, y + 0.5);
    ctx.globalAlpha = 1;
  }

  _light(ctx) {
    const W = this.vw, H = this.vh;
    const ph = this.phase, t = this.phaseT;
    let white = 0, lid = 0;
    if (ph === 'white') {
      white = t < 2.5 ? 1 : Math.max(0, 1 - (t - 2.5) / 5) ** 1.5;
      for (const [st, d] of [[3.2, 0.5], [5.0, 0.35], [6.6, 0.25]]) { const u = (t - st) / d; if (u > 0 && u < 1) lid = Math.max(lid, Math.sin(u * Math.PI)); }
    }
    if (white > 0) {
      ctx.globalCompositeOperation = 'screen';
      const g = ctx.createRadialGradient(W * 0.5, H * 0.45, 0, W * 0.5, H * 0.45, W * 0.75);
      g.addColorStop(0, `rgba(255,255,250,${white})`); g.addColorStop(1, `rgba(255,248,220,${white * 0.85})`);
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = `rgba(255,255,252,${Math.min(1, white * 1.1)})`; ctx.fillRect(0, 0, W, H);
    }
    if (lid > 0) { const h = Math.round(lid * H * 0.52); ctx.fillStyle = '#1a0c08'; ctx.fillRect(0, 0, W, h); ctx.fillRect(0, H - h, W, h); }
  }
}
