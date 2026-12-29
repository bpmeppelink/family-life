// Alle menu's in warme houtstijl: rugzak, vaardigheden, opdrachten, kookboek, winkel, verkoopkist en prikbord.
import { canvas, makeSprite } from './pix.js';
import { ITEMS, RECIPES, TAKEOUT, VERS, DECOR, crateValue } from './items.js';
import { CROPS, CROP_KEYS } from './farm.js';
import * as I from './icons.js';
import { portrait, faceOf, hansFace, pakFace } from './portraits.js';
import { goldHat } from './gnomeart.js';
import { chatPhone, videoPhone, callPhone } from './telefoon.js';
import { GROOT } from './eten.js';
import { CROSS } from './ui.js';
import { GAMES, MEDALS, secs } from './score.js';
import { PLANS, PLAN_KEYS, CAVE_KEYS, ALL_KEYS } from './projects.js';
import { OUTFITS, OUTFIT_KEYS } from './kleren.js';
import { season, seasonNr, weekDay, year, seasonsOf, SEASONS, FEASTS, WEEK } from './kalender.js';
import { levelTitle, SKILLS, skillLevel } from './quests.js';
import { winkel, zaadje } from './winkelart.js';
import { folkTab } from './dorpsboek.js';
import { Gesprek } from './gesprek.js';

const TABS = [['bag', 'Rugzak'], ['skills', 'Vaardigheden'], ['medals', 'Medailles'], ['quests', 'Opdrachten'], ['folk', 'Dorpsboek'], ['secrets', 'Geheimen'], ['days', 'Kalender'], ['recipes', 'Kookboek'], ['options', 'Opties']];
const url = (c) => c.toDataURL();

export class Menus {
  constructor(hud) {
    this.hud = hud; this.g = hud.g; this.sel = null; this.view = null;
    this.el = document.createElement('div'); this.el.id = 'fmenu'; this.el.className = 'fl'; this.praat = new Gesprek(this);
    this.el.addEventListener('pointerdown', (e) => e.stopPropagation());
    this.el.addEventListener('click', (e) => {
      if (performance.now() - this._opened < 250) return;           // de tik waarmee het menu openging telt niet mee
      if (this.praat.v && !e.target.closest('[data-a]')) { this.praat.tap(); return; }
      if (e.target === this.el) { if (this.view && !this.view.ask) { this.g.klik('dicht'); this.close(); } return; }
      const b = e.target.closest('[data-a]'); if (!b || b.disabled) return;
      const [a, v] = b.dataset.a.split(':'); this.click(a, v, b); this.act(a, v);
    });
    this.ic = { bag: url(I.backpackIcon()), skills: url(I.star()), quests: url(I.bookIcon()), recipes: url(I.potIcon()), options: url(I.gearIcon()), star: url(I.star()), heart: url(I.heartIcon()), hout: url(I.drawIcon('hout')), house: url(I.houseIcon()), hen: url(I.henIcon()), lips: url(I.lipsIcon()), secrets: url(I.lipsIcon()), people: url(I.peopleIcon()), folk: url(I.peopleIcon()) };
    const M = [['#a89878', '#c8b898', '#dcd0b0', '#fff8e0'], ['#6a3414', '#b8682c', '#e09850', '#ffd8a8'], ['#5c6478', '#a4acc0', '#d8dcea', '#ffffff'], undefined].map((c) => url(I.star(c))); this.medal = M; this.ic.medals = url(I.cup()); this.ic.days = url(I.calendarIcon()); this.szn = [0, 1, 2, 3].map((n) => url(I.seasonIcon(n)));
    this.item = hud.produce; this.seed = Object.fromEntries(CROP_KEYS.map((k) => [k, zaadje(k)]));
    this.decor = Object.fromEntries(Object.keys(DECOR).map((k) => [k, winkel(k)]));
    this.pins = [['#7c1420', '#c82430', '#f04838', '#ffb0a0'], ['#1c4c8c', '#3078c4', '#58a8ec', '#d0ecff'], ['#1f5a28', '#348a34', '#5cb840', '#d0f0a0']].map((c) => url(I.pin(c)));
    this.skillIcon = { tuin: this.item.wortel, koken: this.ic.recipes, huis: this.ic.house, dieren: this.ic.hen, buurt: this.ic.people };
  }
  get s() { return this.g.state; }
  coin(n) { return `<span class="row" style="display:inline-flex"><img class="ic" style="height:calc(var(--u)*9)" src="${this.hud.coinUrl}">${n}</span>`; }

  open(view) { if (/^(book|shop|crate|board|kitchen|takeout)$/.test(view.id)) this.g.klik('open'); this.hud.hideMsg(); this.view = view; this.hud._dlgOpen = true; this.g.input.enabled = false; this._opened = performance.now(); this.draw(); this.el.classList.add('show'); }
  close() { this.praat.stop(); document.body.classList.remove('inpraat'); this.el.classList.remove('show'); this.view = null; this.hud._dlgOpen = false; this.g.input.enabled = true; }
  // elke knop zijn eigen geluidje (klik.js). Wat zelf al klinkt, zoals kopen, verkopen en eten, krijgt er geen tik bij.
  click(a, v, b) {
    const g = this.g, n = [...b.parentNode.children].filter((q) => q.dataset.a).indexOf(b);
    if (/^(buy|order|sell|back|sellall|eat|give|mute|music)$/.test(a)) return;
    if (a === 'close' || a === 'quit' || (a === 'tel' && this.view.opts[+v].end)) g.klik('dicht');
    else if (a === 'pick') g.klik('kies', n); else if (a === 'tab' || a === 'story') g.klik('blad');
    else if (a === 'gnome') g.klik(v === 'kaart' ? 'blad' : this.s.gnome.op ? 'uit' : 'aan'); else if (a === 'seed') g.klik('pak', 3);
    else if (a !== 'tel') g.klik('tik', b.classList.contains('go') ? 1 : 0);
  }
  draw() { const p = !!this.view.praat; this.el.classList.toggle('praat', p); document.body.classList.toggle('inpraat', p); this.el.innerHTML = this['v_' + this.view.id](this.view); if (p) this.praat.start(); }
  frame(body, { tabs = null, on = '', cls = '' } = {}) {
    const t = tabs ? `<div class="tabs">${tabs.map(([k, n, im]) => `<button class="tab ${k === on ? 'on' : ''}" data-a="tab:${k}"><img src="${im || this.ic[k]}"><span>${n}</span></button>`).join('')}</div>` : '';
    return `<div class="win wood ${cls}">${t}<button class="x" data-a="close">${CROSS}</button>${body}</div>`;
  }
  slot(a, img, n = '', cls = '') { return `<button class="sl ${cls}" data-a="${a}">${img ? `<img src="${img}">` : ''}${n !== '' ? `<i>${n}</i>` : ''}</button>`; }
  empty(n) { return '<div class="sl"></div>'.repeat(Math.max(0, n)); }
  btn(label, a, { go = false, off = false, img = null } = {}) { return `<button class="wbtn ${go ? 'go' : ''}" data-a="${a}" ${off ? 'disabled' : ''}>${img ? `<img src="${img}">` : ''}${label}</button>`; }
  // wat zit er in de rugzak: [soort, sleutel, plaatje, aantal]
  bagList() {
    const s = this.s;
    return [...Object.keys(ITEMS).filter((k) => s.bag[k] > 0).map((k) => ['i', k, this.item[k], s.bag[k]]), ...CROP_KEYS.filter((k) => s.seeds[k] > 0).map((k) => ['z', k, this.seed[k], s.seeds[k]]), ...(s.wood ? [['w', 'hout', this.ic.hout, s.wood]] : []),
      ...(s.gnome.muts ? [['m', 'muts', this.ic.muts ||= url(goldHat()), 1]] : []), ...(s.gnome.map && !s.gnome.open && !s.gnome.luik ? [['m', 'kaart', this.ic.kaart ||= I.mapIcon(), s.gnome.map]] : [])];
  }

  // ---------- boek met tabbladen ----------
  book(tab = 'bag') { this.sel = null; this.open({ id: 'book', tab }); }
  v_book({ tab }) { return this.frame(`<div class="body">${this['t_' + tab]()}</div>`, { tabs: TABS, on: tab }); }
  t_bag() {
    const list = this.bagList(), cur = list.find((q) => q[0] + q[1] === this.sel) || list[0];
    let side = '<h3>Je rugzak is leeg</h3><p>Oogst groente, raap eieren of pluk peren. Alles wat je vindt, komt hier terecht.</p>';
    if (cur) {
      const [t, k, im, n] = cur, it = ITEMS[k], food = RECIPES[k] || TAKEOUT[k] || VERS[k]; this.sel = t + k;
      const name = t === 'z' ? CROPS[k].seeds[0].toUpperCase() + CROPS[k].seeds.slice(1) : t === 'w' ? 'Brandhout' : t === 'm' ? (k === 'muts' ? 'Gouden puntmuts' : 'Schatkaart') : it.name;
      const desc = t === 'z' ? `Oogst na ${CROPS[k].days} dagen water. ${this.when(k)}` : t === 'w' ? 'Voor de kachel in de woonkamer.' : t === 'm' ? (k === 'muts' ? 'Draag je hem, dan versta je Bertus ook als je nuchter bent.' : 'Van Bertus. Elke keer dat je stoned bent, vertelt hij je er een stukje bij.') : it.desc;
      side = `<div class="sl pic ${t === 'i' && GROOT[k] ? 'eten' : ''}" ${food ? 'style="height:calc(var(--u)*36);margin-top:calc(var(--u)*-6)"' : ''}><img src="${(t === 'i' && GROOT[k]) || im}"></div><h3>${name}</h3><small>${n === 1 ? '1 stuk' : `${n} stuks`}</small><p class="grow">${desc}</p>`
        + (food ? `<div class="row good">+${food.energy} energie <img class="ic" src="${this.ic.heart}">+${food.happy}</div>` : '') + (t === 'i' && it.price ? `<div class="row">Waarde ${this.coin(it.price)}</div>` : '')
        + (food ? this.btn(k === 'melk' ? 'Opdrinken' : 'Opeten', `eat:${k}`, { go: true }) : t === 'z' ? this.btn('Zaaien', `seed:${k}`, { go: true }) : t === 'm' ? this.btn(k === 'kaart' ? 'Bekijken' : s.gnome.op ? 'Afzetten' : 'Opzetten', `gnome:${k}`, { go: true }) : k === 'wiet' ? this.btn('Joint roken', 'joint', { go: true }) : '');
    }
    return `<div class="grid" style="--n:9">${list.map(([t, k, im, n]) => this.slot(`pick:${t + k}`, im, n, t + k === this.sel ? 'on' : '')).join('')}${this.empty(45 - list.length)}</div><div class="side">${side}</div>`;
  }
  portrait() { return hansFace(this.g.sheet === this.g.messy); }
  t_skills() {
    const s = this.s, pr = this.g.prog, cur = SKILLS.find((q) => q.id === this.sel);
    const rows = SKILLS.map((k) => { const l = skillLevel(s.skills[k.id] || 0); return `<button class="sk ${this.sel === k.id ? 'on' : ''}" data-a="pick:${k.id}"><span class="nm">${k.name}</span><img src="${this.skillIcon[k.id]}">${[...Array(10)].map((_, i) => `<u class="${i % 5 === 4 ? 'big' : ''} ${i < l ? 'f' : ''}"></u>`).join('')}<b>${l}</b></button>`; }).join('');
    const own = Object.keys(DECOR).map((k) => `<div class="sl ${s.decor[k] ? '' : 'dim'}"><img src="${this.decor[k]}"></div>`).join('');
    return `<div class="face"><img class="pf" src="${this.portrait()}"><h3>Hans</h3><small>${levelTitle(s.level)}, dag ${s.day}</small><div class="row" style="justify-content:center">${this.coin(s.coins)}</div></div>
      <div class="skills">${rows}<div class="cut"></div><small style="min-height:calc(var(--u)*11)">${cur ? `${cur.name}: ${cur.perk[0].toLowerCase()}${cur.perk.slice(1)}` : this.g.score.moodText}</small>
      <div class="row" style="margin:calc(var(--u)*2) 0 calc(var(--u)*3)"><img class="ic" style="height:calc(var(--u)*15)" src="${this.ic.house}">Niveau ${s.level}<div class="bar"><i style="width:${pr.xpPart() * 100}%"></i><span>${s.xp} / ${pr.xpNeed()}</span></div></div><div class="row" style="gap:calc(var(--u)*1.5)">${own}</div></div>`;
  }
  t_medals() {
    const sc = this.g.score, keys = Object.keys(GAMES), cur = GAMES[this.sel] ? this.sel : null;
    const cell = (k) => { const r = sc.rec(k), m = sc.medals(k), next = MEDALS[m]; return `<button class="md ${k === cur ? 'on' : ''}" data-a="pick:${k}"><img src="${this.medal[m]}"><span class="nm">${GAMES[k]}</span>${[1, 2, 3].map((i) => `<img class="st ${i <= r.best ? '' : 'no'}" src="${this.ic.star}">`).join('')}<b>${next ? `${r.three}/${next.at}` : 'goud'}</b></button>`; };
    let text = 'Haal drie sterren voor brons, zilver en goud. Tik op een spel voor je record.';
    if (cur) { const r = sc.rec(cur), next = MEDALS[sc.medals(cur)], n = next ? next.at - r.three : 0; text = `${GAMES[cur]}: ${next ? `nog ${n} keer drie sterren voor ${next.name} (${next.coins} munten)` : 'goud gehaald'}.${r.pts !== undefined ? ` Je record: ${r.low ? secs(r.pts) : r.pts}.` : ''}`; }
    return `<div class="medals"><div class="mg">${keys.map(cell).join('')}</div><div class="cut"></div><small>${text}</small></div>`;
  }
  t_quests() {
    const g = this.g, s = this.s, pr = g.prog, q = pr.quest, line = (v, l) => `<div class="ln ${v ? 'v' : ''}"><span class="ck ${v ? 'v' : ''}"></span>${l}</div>`;
    const chores = g.choreList(), done = chores.filter((c) => c.done).length;
    return `<div class="quest scroll">${q ? `<h3>${q.title}</h3>${q.who ? `<small>${q.who}</small>` : ''}<p>${q.text}</p><div class="row" style="margin-top:calc(var(--u)*3)"><div class="bar"><i style="width:${Math.min(100, (s.quest.n / q.n) * 100)}%"></i><span>${Math.min(s.quest.n, q.n)} / ${q.n}</span></div>${q.coins ? this.coin(q.coins) : ''}</div>` : '<h3>Alles gedaan!</h3><p>Je hebt het hele verhaal uitgespeeld. De buurt hangt nog wel steeds nieuwe briefjes op.</p>'}
      <div class="cut"></div><h3>Prikbord</h3>${s.orders.map((o) => `<div class="ln">${pr.ready(o) ? `<img class="ic" src="${this.ic.star}">` : '<span class="ck"></span>'}<span>${o.title} (${pr.have(o)}/${o.n})</span><small style="margin-left:auto">${o.who}</small></div>`).join('') || '<p>Morgen hangen er nieuwe briefjes.</p>'}${g.dak.book()}${g.band.book()}</div>
      <div class="list scroll"><h3>Klusjes van vandaag</h3><div class="row" style="margin:calc(var(--u)*2) 0"><div class="bar"><i style="width:${(done / chores.length) * 100}%"></i><span>${done} / ${chores.length}</span></div>${this.coin(15)}</div>${chores.map((c) => line(c.done, c.label)).join('')}<div class="cut"></div><h3>En verder in huis</h3>${g.rooms.list().map((c) => line(c.done, c.label)).join('')}</div>`;
  }
  t_folk() { return folkTab(this); }
  t_secrets() { return this.g.secret.tab(this); }
  // in welk seizoen groeit het goed?
  when(k) { const l = seasonsOf(k); if (CROPS[k].veld) return `Groeit alleen op gekochte grond, in de ${l.join(' en ')}.`; return l.length === 4 ? 'Groeit het hele jaar.' : `Groeit in de ${l.join(' en ')}.`; }
  // kalender: vier seizoenen van een week, met de feestdagen erin
  t_days() {
    const nr = seasonNr(), wd = weekDay(), cur = FEASTS.find((f) => f.id === this.sel), k = SEASONS[this.sel && !cur ? +this.sel : nr];
    const rows = SEASONS.map((s, n) => `<button class="cs ${!cur && k === s ? 'on' : ''}" data-a="pick:${n}"><img src="${this.szn[n]}">${s.name}</button>${[...Array(WEEK)].map((_, i) => { const f = FEASTS.find((q) => q.season === n && q.at === i + 1), now = n === nr && i + 1 === wd; return `<button class="cd ${now ? 'now' : ''} ${f ? 'f' : ''} ${cur && f === cur ? 'on' : ''}" ${f ? `data-a="pick:${f.id}"` : 'disabled'}>${f ? `<img src="${this.ic.star}">` : i + 1}</button>`; }).join('')}`).join('');
    const side = cur ? `<h3>${cur.name}</h3><small>${SEASONS[cur.season].name}, dag ${cur.at}</small><p class="grow">${cur.text}</p>` : `<h3>${k.name}</h3><small>${k === season() ? `Vandaag is dag ${wd} van 7` : 'Dan groeit het best:'}</small><div class="row">${k.crops.map((c) => `<img class="ic" style="height:calc(var(--u)*17)" src="${this.item[c]}">`).join('')}</div><p class="grow">${k === season() ? 'Deze groente groeit nu het best. Andere groente groeit half zo snel, behalve in de kas.' : 'Andere groente groeit dan half zo snel, behalve in de kas.'}</p>`;
    return `<div><div class="cal">${rows}</div><small style="margin-top:calc(var(--u)*4)">Jaar ${year()}. Tik op een ster voor een feestdag.</small></div><div class="side">${side}</div>`;
  }
  // kookboek: alleen kijken; koken kan bij het fornuis
  t_recipes(cook = false) {
    const s = this.s, keys = Object.keys(RECIPES).filter((k) => !RECIPES[k].oven), known = (k) => RECIPES[k].level <= s.level; if (!keys.includes(this.sel)) this.sel = keys.find((k) => known(k) && this.can(k)) || keys[0];
    const k = this.sel, q = RECIPES[k], ok = known(k);
    const need = Object.entries(q.need).map(([i, n]) => { const h = s.bag[i] || 0; return `<div class="row"><img class="ic" style="height:calc(var(--u)*16)" src="${this.item[i]}"><span class="${h >= n ? 'good' : 'bad'}">${h} / ${n}</span></div>`; }).join('');
    const side = ok ? `<div class="sl pic eten"><img src="${GROOT[k]}"></div><h3>${q.name}</h3><p class="grow">${q.desc}</p><div class="row">${need}</div><div class="row good">+${q.energy} energie <img class="ic" src="${this.ic.heart}">+${q.happy}</div>${cook ? this.btn(this.can(k) ? 'Koken!' : 'Te weinig', `cook:${k}`, { go: true, off: !this.can(k) }) : '<small>Koken doe je bij het fornuis.</small>'}`
      : `<div class="sl pic eten dim"><img src="${GROOT[k]}"></div><h3>Geheim recept</h3><p>Dit leer je op niveau ${q.level}.</p>`;
    return `<div><div class="grid" style="--n:8">${keys.map((r) => this.slot(`pick:${r}`, this.item[r], '', `${r === k ? 'on' : ''} ${!known(r) ? 'dim' : this.can(r) ? '' : 'poor'}`)).join('')}${this.empty(16 - keys.length)}</div><div class="cut"></div><small>In je rugzak</small><div class="grid" style="--n:8">${Object.keys(ITEMS).filter((i) => !RECIPES[i] && !TAKEOUT[i] && s.bag[i]).slice(0, 16).map((i) => `<div class="sl"><img src="${this.item[i]}"><i>${s.bag[i]}</i></div>`).join('') || '<small style="grid-column:1/-1">Nog geen ingrediënten.</small>'}</div></div><div class="side">${side}</div>`;
  }
  can(k) { return Object.entries(RECIPES[k].need).every(([i, n]) => (this.s.bag[i] || 0) >= n); }
  t_options() {
    const mute = this.g.muted;
    return `<div class="side" style="justify-content:center;gap:calc(var(--u)*7)">${this.btn(`Geluid: ${mute ? 'uit' : 'aan'}`, 'mute')}${this.btn(`Muziek: ${this.g.music.on ? 'aan' : 'uit'}`, 'music')}${this.btn('Naar het startscherm', 'quit', { go: true })}<p>Alles wat je doet, wordt vanzelf bewaard.</p></div>`;
  }

  // ---------- fornuis ----------
  kitchen(oven = false) { this.sel = null; this.open({ id: 'kitchen', oven }); }
  v_kitchen({ oven }) { if (oven) return this.v_oven(); return this.frame(`<div class="body">${this.t_recipes(true)}</div>`, { tabs: [['kitchen', 'Wat ga je koken?', this.ic.recipes]], on: 'kitchen' }); }

  v_oven() {
    const keys = Object.keys(RECIPES).filter((k) => RECIPES[k].oven); if (!keys.includes(this.sel)) this.sel = keys.find((k) => this.can(k)) || keys[0];
    const k = this.sel, q = RECIPES[k], ok = this.can(k), need = Object.entries(q.need).map(([i, n]) => { const h = this.s.bag[i] || 0; return `<div class="row"><img class="ic" style="height:calc(var(--u)*16)" src="${this.item[i]}"><span class="${h >= n ? 'good' : 'bad'}">${h} / ${n}</span></div>`; }).join('');
    const cards = keys.map((r) => `<button class="sl ${r === k ? 'on' : ''} ${this.can(r) ? '' : 'poor'}" style="width:calc(var(--u)*50);height:calc(var(--u)*62);flex-direction:column;justify-content:space-evenly" data-a="pick:${r}"><img style="width:calc(var(--u)*40);height:calc(var(--u)*40)" src="${this.item[r]}"><span class="row" style="gap:0">${Object.entries(RECIPES[r].need).flatMap(([i, n]) => Array(n).fill(i)).map((i) => `<img style="width:calc(var(--u)*13);height:calc(var(--u)*13)" src="${this.item[i]}">`).join('')}</span></button>`).join('');
    const side = `<div class="sl pic eten" style="height:calc(var(--u)*42)"><img src="${GROOT[k]}"></div><h3>${q.name}</h3><p class="grow">${q.desc}</p><div class="row">${need}</div><div class="row good">+${q.energy} energie <img class="ic" src="${this.ic.heart}">+${q.happy}</div>${this.btn(ok ? 'Bakken!' : 'Te weinig', `cook:${k}`, { go: true, off: !ok })}`;
    return this.frame(`<div class="body"><div class="grid" style="grid-template-columns:repeat(4, calc(var(--u)*50));gap:calc(var(--u)*4)">${cards}</div><div class="side" style="gap:calc(var(--u)*1.5);padding-top:0">${side}</div></div>`, { tabs: [['oven', 'Welke pizza bak je?', this.item.pizza]], on: 'oven' });
  }

  // ---------- menukaart op de koelkast (wong.js) ----------
  takeout() { this.sel = null; this.open({ id: 'takeout' }); }
  v_takeout() { return this.g.wong.card(this); }

  // ---------- winkel ----------
  shop(tab = 'seeds') { this.sel = null; this.open({ id: 'shop', tab }); }
  v_shop({ tab }) {
    if (tab === 'plans' || tab === 'cave') return this.v_plans(tab);
    if (tab === 'outfits') return this.v_outfits();
    if (tab === 'land') return this.g.land.card(this);
    const s = this.s, seeds = tab === 'seeds', keys = seeds ? season().crops : Object.keys(DECOR); if (!keys.includes(this.sel)) this.sel = keys[0];
    const k = this.sel, cost = (q) => this.g.score.price(seeds ? CROPS[q].seed : DECOR[q].price), price = cost(k), own = !seeds && s.decor[k], dicht = (q) => seeds && CROPS[q].veld && !this.g.land.akker, im = seeds ? this.seed : this.decor;
    const cards = keys.map((q) => `<button class="sl ${q === k ? 'on' : ''} ${dicht(q) ? 'poor' : ''}" style="width:calc(var(--u)*50);height:calc(var(--u)*50);flex-direction:column;justify-content:space-evenly" data-a="pick:${q}"><img style="width:calc(var(--u)*34);height:calc(var(--u)*34)" src="${im[q]}">${!seeds && s.decor[q] ? '<span class="good">In je tuin</span>' : this.coin(cost(q))}${seeds && s.seeds[q] ? `<i style="top:0;bottom:auto">${s.seeds[q]}</i>` : ''}</button>`).join('');
    const side = `<div class="sl pic"><img src="${im[k]}"></div><h3>${seeds ? CROPS[k].seeds[0].toUpperCase() + CROPS[k].seeds.slice(1) : DECOR[k].name}</h3><p class="grow">${seeds ? `Oogst na ${CROPS[k].days} dagen water. Brengt ${CROPS[k].price} munten op.${CROPS[k].regrow ? ' Blijft groeien.' : ''} ${this.when(k)}` : `Hier word je elke ochtend een beetje gelukkiger van.${DECOR[k].extra || ''}`}</p>${own ? '<p class="good">Staat al in je tuin</p>' : dicht(k) ? '<small>Koop eerst bij Grond een stukje land en leg er een moestuin aan.</small>' : this.btn(`Kopen ${this.coin(price)}`, `buy:${k}`, { go: true, off: s.coins < price })}<div class="row">Je hebt ${this.coin(s.coins)}</div>${this.g.score.price(100) < 100 ? '<small class="good">20% korting, want je bent blij</small>' : ''}`;
    return this.frame(`<div class="body"><div class="grid" style="grid-template-columns:repeat(4, calc(var(--u)*50));gap:calc(var(--u)*4)">${cards}</div><div class="side">${side}</div></div>`, { tabs: this.shopTabs(), on: tab });
  }
  shopTabs() { return [['seeds', 'Zaadjes', this.seed.wortel], ['decor', 'Voor de tuin', this.decor.kabouter], ['plans', 'Grote plannen', this.plans().hottub], ['cave', 'Mancave', this.plans().pooltafel], ['outfits', 'Outfits', this.pop('rood')], ['land', 'Grond', winkel('koe')]]; }
  plans() { return this._plans ||= Object.fromEntries(ALL_KEYS.map((k) => [k, winkel(k)])); }
  pop(k) { return (this._pop ||= {})[k] ||= url(this.g.kast.doll(k)); } // Hans zoals hij er in dit pak bij loopt
  v_plans(tab) { // grote dingen om voor te sparen, met een balk die laat zien hoe ver je bent
    const KEYS = tab === 'cave' ? CAVE_KEYS : PLAN_KEYS, s = this.s, im = this.plans(), has = (k) => this.g.projects.has(k), cost = (k) => this.g.score.price(PLANS[k].price); if (!KEYS.includes(this.sel)) this.sel = KEYS.find((k) => !has(k)) || KEYS[0];
    const k = this.sel, q = PLANS[k], price = cost(k), own = has(k), left = price - s.coins;
    const cards = KEYS.map((q) => `<button class="sl ${q === k ? 'on' : ''}" style="width:calc(var(--u)*50);height:calc(var(--u)*50);flex-direction:column;justify-content:space-evenly" data-a="pick:${q}"><img style="width:calc(var(--u)*34);height:calc(var(--u)*34)" src="${im[q]}">${has(q) ? '<span class="good">Van jou</span>' : this.coin(cost(q))}</button>`).join('');
    const side = `<div class="sl pic"><img src="${im[k]}"></div><h3>${q.name}</h3><p class="grow">${q.text}</p>${own ? '<p class="good">Dit heb je al</p>' : `<div class="row" style="align-self:stretch"><div class="bar"><i style="width:${Math.min(100, (s.coins / price) * 100)}%"></i><span>${s.coins} / ${price}</span></div></div>${this.btn(left > 0 ? `Nog ${left} sparen` : `Kopen ${this.coin(price)}`, `buy:${k}`, { go: true, off: left > 0 })}`}${this.g.score.price(100) < 100 ? '<small class="good">20% korting, want je bent blij</small>' : ''}`;
    return this.frame(`<div class="body"><div class="grid" style="grid-template-columns:repeat(4, calc(var(--u)*50));gap:calc(var(--u)*4)">${cards}</div><div class="side">${side}</div></div>`, { tabs: this.shopTabs(), on: tab });
  }
  // kleren: kopen, en daarna altijd weer aantrekken. In de kledingkast thuis (home) hangt alleen wat van jou is
  v_outfits(home = false) {
    const s = this.s, K = this.g.kast, keys = home ? OUTFIT_KEYS.filter((q) => K.has(q)) : OUTFIT_KEYS, cost = (q) => this.g.score.price(OUTFITS[q].price); if (!keys.includes(this.sel)) this.sel = K.cur;
    const k = this.sel, o = OUTFITS[k], own = K.has(k), low = !own && s.level < (o.level || 1), left = cost(k) - s.coins;
    const cards = keys.map((q) => `<button class="sl ${q === k ? 'on' : ''}" style="width:calc(var(--u)*49.5);height:calc(var(--u)*60);flex-direction:column;justify-content:space-evenly" data-a="pick:${q}"><img style="width:calc(var(--u)*28);height:calc(var(--u)*42);${K.has(q) || s.level >= (OUTFITS[q].level || 1) ? '' : 'filter:grayscale(1) opacity(0.5)'}" src="${this.pop(q)}">${K.cur === q ? '<span class="good">Aan</span>' : K.has(q) ? '<span class="good">Van jou</span>' : s.level < (OUTFITS[q].level || 1) ? `<span style="white-space:nowrap">Niv. ${OUTFITS[q].level}</span>` : this.coin(cost(q))}</button>`).join('');
    const knop = K.cur === k ? '<p class="good">Dit heb je nu aan</p>' : own ? this.btn('Aantrekken', `wear:${k}`, { go: true }) : low ? `<p>Te koop vanaf niveau ${o.level}. Jij bent nu niveau ${s.level}.</p>` : this.btn(left > 0 ? `Nog ${left} sparen` : `Kopen ${this.coin(cost(k))}`, `buy:${k}`, { go: true, off: left > 0 });
    const side = `<img style="width:calc(var(--u)*52);height:calc(var(--u)*56);object-fit:cover;object-position:top;flex:none;border:calc(var(--u)*1.5) solid #6a3a1c" src="${pakFace(k)}"><h3>${o.name}</h3><p class="grow">${o.text}</p>${knop}${own ? '' : `<div class="row">Je hebt ${this.coin(s.coins)}</div>`}`;
    return this.frame(`<div class="body"><div class="grid" style="grid-template-columns:repeat(4, calc(var(--u)*49.5));gap:calc(var(--u)*3)">${cards}</div><div class="side" style="padding-top:0">${side}</div></div>`, home ? {} : { tabs: this.shopTabs(), on: 'outfits' });
  }
  wardrobe() { this.sel = null; this.open({ id: 'kast' }); }
  v_kast() { return this.v_outfits(true); }

  // ---------- verkoopkist: boven wat erin ligt, onder je rugzak ----------
  crate() { this.open({ id: 'crate' }); }
  v_crate() {
    const s = this.s, grid = (o, a) => { const l = Object.keys(o).filter((k) => o[k] > 0 && ITEMS[k].price); return `<div class="grid" style="--n:11">${l.map((k) => this.slot(`${a}:${k}`, this.item[k], o[k])).join('')}${this.empty(22 - l.length)}</div>`; };
    const total = Object.entries(s.crate).reduce((a, [k, n]) => a + crateValue(k, n), 0);
    return this.frame(`<div class="body"><div><small>Verkoopkist: tik om iets terug te pakken</small>${grid(s.crate, 'back')}<div class="cut"></div><small>Rugzak: tik om iets te verkopen</small>${grid(s.bag, 'sell')}</div><div class="side"><h3>Opbrengst</h3><h3>${this.coin(total)}</h3><p class="grow">Het geld komt morgen. Meer dan drie van een soort? Dan de halve prijs.</p>${this.btn('Alles erin', 'sellall', { off: !Object.keys(s.bag).length })}${this.btn('Klaar', 'close', { go: true })}</div></div>`, { tabs: [['crate', 'Verkoopkist', this.item.ei]], on: 'crate' });
  }

  // ---------- prikbord ----------
  board() { this.open({ id: 'board' }); }
  v_board() {
    const s = this.s, pr = this.g.prog;
    const notes = s.orders.map((o, i) => { const ok = pr.ready(o); return `<div class="note${/Patricia/.test(o.who) ? ' kiss' : ''}"><img class="pn" src="${this.pins[i % 3]}"><div class="kop">${faceOf(o.who) ? `<img class="wie" src="${faceOf(o.who)}">` : ''}<h3>${o.who.replace(' ', '<br>')}</h3></div><p class="grow">${o.text}</p>${/Patricia/.test(o.who) ? `<img class="lips" src="${this.ic.lips}">` : ''}<div class="row">${o.item ? `<img class="ic" style="height:calc(var(--u)*17)" src="${this.item[o.item]}">` : ''}<span class="${ok ? 'good' : ''}">${pr.have(o)} / ${o.n}</span></div><div class="row">${this.coin(o.coins)} <img class="ic" src="${this.ic.star}">15</div>${this.btn(ok ? (o.item ? 'Geven' : 'Ophalen') : 'Nog niet klaar', `give:${i}`, { go: ok, off: !ok })}</div>`; }).join('');
    return this.frame(`<div class="body board">${notes || '<h3 style="color:#fff3d0;text-shadow:0 1px 0 #5a2410">Morgen hangen er nieuwe briefjes.</h3>'}</div>`, { tabs: [['board', 'Briefjes van de buurt', this.ic.people]], on: 'board' });
  }

  // ---------- kleine vraag ----------
  clock() { const m = Math.floor(this.s.time); return `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; }
  // telefoon: het bericht, jouw antwoord en wat ze terugstuurt
  phone(q, opts, who = 'Patricia', video = false) { const at = this.clock(), all = this.chats ||= {}; this.chat = video ? [] : all[who] = (all[who] || []).slice(-2); this.chat.push({ t: q, at }); this.open({ id: 'phone', ask: true, opts, at, who, video }); }
  v_phone({ opts, who, at, video }) { const btn = this.btn.bind(this); return video ? videoPhone(who, this.chat, opts, at, this.g.state.today.slip, btn) : chatPhone(who, this.chat, opts, at, btn); }
  answer(o) {
    const v = this.view; if (o.end) { this.close(); o.fn && o.fn(); return; } this.chat.push({ t: o.label, at: v.at, me: true, label: v.opts.indexOf(o) && v.video ? 'nee' : '' }); v.opts = null; this.draw(); if (this.g.sound) this.g.sound.sfx('pop');
    setTimeout(() => { if (this.view !== v) return; this.chat.push({ t: o.reply, at: v.at }); v.opts = [{ label: 'Telefoon weg', end: true, fn: o.fn }]; if (this.g.sound) this.g.sound.sfx('app'); this.draw(); }, 1300);
  }
  ask(text, opts, img = null, cls = '') { this.open((!cls && !/^\w+ belt:/.test(text) && Gesprek.view(text, opts, img)) || { id: 'ask', ask: true, text, opts, img, cls }); } // cls 'brief' = groot liggend plaatje, 'stapel' = knoppen onder elkaar
  v_ask({ text, opts, img, cls = '', praat }) { // met plaatje: groot links, tekst en keuzes rechts
    if (praat) return this.praat.html(this.view); // een dorpsgenoot aan het woord
    const btns = opts.map((o, i) => this.btn(o.label, `opt:${i}`, { go: !i })).join('');
    const bel = /^(\w+) belt:/.exec(text); // belt er iemand, dan zie je de telefoon
    if (img) return `<div class="win wood small talk ${cls}"><div class="body">${bel ? callPhone(bel[1], this.clock()) : `<img src="${img}">`}<div><p>${bel ? text.slice(bel[0].length) : text}</p><div class="${opts.length > 3 ? 'duo' : ''}">${btns}</div></div></div></div>`;
    return `<div class="win wood small ${cls}"><div class="body">${text}<div class="row" style="justify-content:center;margin-top:calc(var(--u)*6)">${btns}</div></div></div>`;
  }

  v_ending({ img, title, nr, text, after, opts }) { return `<div class="win wood small talk end"><div class="body"><img src="${img}"><div><small>${nr}</small><h3>${title}</h3><p>${text}</p>${after ? `<p class="good">${after}</p>` : ''}${opts.map((o, i) => this.btn(o.label, `opt:${i}`, { go: true })).join('')}</div></div></div>`; }

  act(a, v) {
    const g = this.g, s = this.s, view = this.view;
    if (a === 'close') return this.close();
    if (a === 'tab') { this.sel = null; if ('tab' in view) view.tab = v; return this.draw(); }
    if (a === 'pick') { this.sel = v; return this.draw(); }
    if (a === 'story') { view.story = !view.story; return this.draw(); }
    if (a === 'tel') return this.answer(view.opts[+v]);
    if (a === 'opt') { const o = view.opts[+v]; this.close(); if (o.fn) o.fn(); return undefined; }
    if (a === 'dak') { this.close(); return g.dak.give(); }
    if (a === 'eat') { g._eat(v); return this.draw(); }
    if (a === 'joint') { this.close(); return g.joint.start(); }
    if (a === 'gnome') { if (v === 'kaart') return g.gnome.showMap(); s.gnome.op = !s.gnome.op; return this.draw(); }
    if (a === 'seed') { g.seedKind = v; g.tool = 'seeds'; return this.close(); }
    if (a === 'buy') { if (view.tab === 'plans' || view.tab === 'cave') g.projects.buy(v); else if (view.tab === 'outfits') g.kast.buy(v); else if (view.tab === 'seeds') g.buySeed(v); else g.buyDecor(v); return this.view && this.draw(); }
    if (a === 'wear') { g.kast.wear(v); return this.draw(); }
    if (a === 'land') return g.land.klik(v, this);
    if (a === 'order') return this.g.wong.order(v);
    if (a === 'cook') { this.close(); return g._cook(v); }
    if (a === 'sell' || a === 'back') { g.moveCrate(v, a === 'sell' ? 1 : -1); return this.draw(); }
    if (a === 'sellall') { for (const k of Object.keys(s.bag)) g.moveCrate(k, s.bag[k]); return this.draw(); }
    if (a === 'give') { this.close(); return g.prog.give(s.orders[+v]); }
    if (a === 'confess') { this.close(); return g.secret.confess(); }
    if (a === 'mute') { g.setMuted(!g.muted); g.klik('aan'); return this.draw(); }
    if (a === 'music') { g.music.on = !g.music.on; g.setMuted(g.muted); g.klik(g.music.on ? 'aan' : 'uit'); return this.draw(); }
    if (a === 'quit') { g.saver.now(); setTimeout(() => location.reload(), 180); }
    return undefined;
  }
}
