// WKURW PANA B.: boisko w Chmielniku, na którym każdy dostaje to samo BMW i 60 sekund na drift. Im więcej punktów, tym bardziej wściekły Pan B.
// Wynik dnia trzyma serwer kont (op: pan): najlepszy przejazd każdego gracza, zerowany o północy; pierwsze trzy miejsca dostają kasę.
// BMW jest tylko nakładką (Pan.car) na ustawienia gracza: cfg, garaż i konto przez cały przejazd zostają nietknięte
const Pan = {
  // boisko [x od, z od, x do, z do], środek z oponami, kółko startu, kierunek startu
  A: [-1728, -934, -1665, -834], MID: [-1696, -885], AT: [-1684, -853], YAW: Math.PI / 2, R: 3.4, ISLE: 2.6, TIME: 60, CD: 3, OUT: 3,
  LV: [0, 10000, 35000, 80000], PAY: [5000, 2500, 1000], TITLE: 'POSTRACH PANA B.', BMW: { car: 'e46', eng: 's54', paint: 'titan', rims: 'org', gruz: 1, plate: 'PAN B', diff: 'weld', tyre: 'win', angle: 55 },
  // trzeci tekst jest Sebastiana
  SAY: ['Co to za hałasy?', 'Ej, gówniarze! Wypierdalać mi z boiska!', 'Kurwa, wam nogi z dupy pourywam! Daruję tylko temu, kto najmocniej przepali tę kurwę!', 'TRZYMAJCIE MNIE, BO ZARAZ WYJDĘ!'], POSE: ['stand', 'finger', 'yell', 'yell'],
  run: null, top: [], day: '', me: 0, boss: false, lvl: 0, near: 0, at: 0,
  get POLY() { const [a, b, c, d] = this.A; return [1, a, b, c, b, c, d, a, d].map((v, i) => i ? v * 10 : v); },
  inside(x, z, m = 0) { const [a, b, c, d] = this.A; return x > a - m && x < c + m && z > b - m && z < d + m; },
  // ustawienia auta, którym się teraz jeździ
  get cfg() { return this.run ? this.car : cfg; },
  init() {
    this.car = Object.assign(Object.create(cfg), this.BMW); const g = this.g = new T.Group(), [x, z] = this.MID; scene.add(g);
    // namalowane koła: wierzchołki leżą na ziemi, więc nic nie wystaje ani nie znika
    const paint = (cx, cz, r0, r1, m, n = 72) => { const q = new T.RingGeometry(r0, r1, n, 1).rotateX(-Math.PI / 2), p = q.attributes.position; for (let i = 0; i < p.count; i++) { const wx = cx + p.getX(i), wz = cz + p.getZ(i); p.setXYZ(i, wx, World.ground(wx, wz) + .035, wz); } q.computeVertexNormals(); const o = new T.Mesh(q, m); o.receiveShadow = true; g.add(o); }, red = new T.MeshStandardMaterial({ color: 0xc4271c, roughness: .8, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }), wh = red.clone(); wh.color.setHex(0xe8ecf0); paint(x, z, 9.6, 10, wh); paint(x, z, 20.5, 21.1, red, 112);
    // wyspa z opon; Pan B. stoi na skrzynce w środku i nikt go nie potrąci
    { const r = new T.TorusGeometry(.3, .125, 7, 14).rotateX(Math.PI / 2), L = [], n = 18; for (let k = 0; k < 2; k++) for (let i = 0; i < n; i++) { const a = (i + k * .5) / n * 6.283, tx = x + Math.cos(a) * this.ISLE, tz = z + Math.sin(a) * this.ISLE; L.push(r.clone().translate(tx, World.ground(tx, tz) + .13 + k * .24, tz)); if (!k) World.addCirc({ x: tx, z: tz, r: .42 }); } const o = new T.Mesh(T.mergeGeometries(L), fmat(0x15171a, .95)); o.castShadow = o.receiveShadow = true; g.add(o); const y = World.ground(x, z), b = new T.Mesh(new T.BoxGeometry(1.1, .5, 1.1).translate(x, y + .2, z), fmat(0x7a5a36, .9)); b.castShadow = true; g.add(b); this.y = y + .45; }
    const a = this.a = new Actor({ h: 1.74, jacket: 0x6b4a2a, pants: 0x3a3f4a, cap: 0x2d3b2a, skin: 0xd39a80 }); a.y0 = this.y; a.at(x, z, -Math.PI / 2); a.tick(.016); a.hide();
    const lab = this.lab = new T.Sprite(tagMat(canvasTex(512, 96, (c, w) => { c.font = '700 50px Bahnschrift,Arial'; c.fillStyle = 'rgba(150,20,14,.85)'; c.beginPath(); c.roundRect(150, 8, w - 300, 78, 14); c.fill(); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Pan B.', w / 2, 50); }))); lab.scale.set(.17, .032, 1); lab.renderOrder = 9; lab.position.set(x, this.y + 2.3, z); lab.visible = false; scene.add(lab);
    // kółko startu
    { const M = o => new T.MeshBasicMaterial({ color: 0xff4a2e, transparent: true, opacity: o, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false }), q = this.ring = new T.Group(); q.add(new T.Mesh(new T.CylinderGeometry(this.R, this.R, 4, 40, 1, true).translate(0, 1.8, 0), M(.12)), new T.Mesh(new T.TorusGeometry(this.R, .1, 8, 48).rotateX(Math.PI / 2).translate(0, .15, 0), M(.85))); q.position.set(this.AT[0], World.ground(...this.AT), this.AT[1]); q.visible = false; scene.add(q); }
    // tablica z rankingiem dnia
    { const bx = -1698, bz = -833.2, y = World.ground(bx, bz), q = new T.Group(), t = this.tab = canvasTex(768, 512, () => { }), m = new T.MeshStandardMaterial({ color: 0xffffff, roughness: .5, map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: .5 }), d = fmat(0x24282c, .7), f = new T.Mesh(new T.PlaneGeometry(6, 4), m); f.position.set(0, 3.4, -.12); f.rotation.y = Math.PI; const back = new T.Mesh(new T.BoxGeometry(6.2, 4.2, .2).translate(0, 3.4, 0), d); back.castShadow = true; q.add(back, f); for (const s of [-2.4, 2.4]) { q.add(new T.Mesh(new T.BoxGeometry(.2, 2.6, .2).translate(s, .5, 0), d)); World.addCirc({ x: bx + s, z: bz, r: .3 }); } q.position.set(bx, y, bz); scene.add(q); this.draw(); }
    const h = this.box = document.createElement('div'); h.id = 'pan'; h.hidden = true; h.innerHTML = '<small></small><b></b><u><s></s></u><span></span>'; const s = this.bub = document.createElement('div'); s.id = 'pans'; s.hidden = true; s.innerHTML = '<b>Pan B.</b><span></span>'; const e = this.res = document.createElement('div'); e.id = 'panr'; e.hidden = true; $('hud').append(h, s, e);
  },
  say(i) { this.bub.lastChild.textContent = this.SAY[i]; this.bub.hidden = false; clearTimeout(this.bt); this.bt = setTimeout(() => { this.bub.hidden = true; }, i > 1 ? 6000 : 3500); if (Snd.ac) Snd.thud(.6 + i * .3); },
  anger(p) { let i = 0; while (i < 3 && p >= this.LV[i + 1]) i++; return i; }, get pts() { return this.run ? Math.round(this.run.p + score.cur) : 0; },
  mood(i) { this.lvl = i; this.a.pose(this.POSE[i]); this.a.kick = i > 2; },
  // ---------- przejazd
  start() {
    dropRope(); bankDrift(); if (Board.open) Board.show(false); if (Gps.open) Gps.show(false); const K = ['hp', 'pull', 'rad', 'temp'], own = {}; for (const k of K) own[k] = me[k]; this.res.hidden = true; clearTimeout(this.rt); this.run = { t: this.CD, go: false, p: 0, own, out: 0 }; this.swap(); Object.assign(me, { hp: 100, pull: 0, rad: 0, temp: 82, wreck: false }); me.place(...this.AT, this.YAW); me.dead = false; ghost = this.CD + 2; this.mood(0); this.say(0); this.box.hidden = false; this.hud();
  },
  // ZAMIANA AUT BEZ PRZYCIĘCIA: BMW powstaje raz, gdy gracz zbliża się do boiska, i po kilka części na klatkę trafia do karty graficznej.
  // Potem BMW i auto gracza tylko się wymieniają. Budowanie przy każdym wjeździe zatrzymywało telefony na 0,3–0,7 s i zostawiało w pamięci stare bryły
  m: null, own: null, drip: null,
  prep() {
    if (!this.m) { const m = this.m = CarModel.build(this.car, { tex }); this.clean0(); Snd.prep?.(this.car.eng); this.drip = []; m.root.traverse(q => { if (q.isMesh || q.isSprite) { this.drip.push([q, q.visible, q.frustumCulled]); q.visible = false; } }); this.dr = 0; fade(m, true); m.root.visible = true; m.root.scale.setScalar(1e-4); scene.add(m.root); return; }
    const L = this.drip; if (!L) return; for (let i = Math.max(0, this.dr - 5); i < this.dr; i++) L[i][0].visible = false; if (this.dr >= L.length) { this.ready(); return; } this.m.root.position.set(me.x, me.y + 1, me.z); for (const e = Math.min(L.length, this.dr + 5); this.dr < e; this.dr++) { L[this.dr][0].visible = true; L[this.dr][0].frustumCulled = false; }
  },
  ready() { if (!this.drip) return; for (const [q, v, f] of this.drip) { q.visible = v; q.frustumCulled = f; } this.drip = null; this.m.root.scale.setScalar(1); scene.remove(this.m.root); },
  // zapamiętane całe blachy: wgniecenia robią własne kopie, więc następny przejazd zaczyna się prostym autem
  clean0() { const m = this.m; for (const q of m.bonnet || []) q.own = 0; this.pg = [m.panels.map(q => q.geometry), m.pl.position.clone()]; },
  flatten() { const m = this.m; if (!m.dents) return; m.dents = 0; m.panels.forEach((q, i) => { if (q.geometry !== this.pg[0][i]) { q.geometry.dispose(); q.geometry = this.pg[0][i]; } q.own = 0; }); m.pl.position.copy(this.pg[1]); },
  // ktoś zmienił ustawienia auta w menu w trakcie przejazdu: nowe BMW już jest, a własne auto trzeba zbudować po powrocie
  built() { if (this.run && this.own) { this.m = model; this.clean0(); this.old = true; } },
  swap() {
    if (this.run) { if (!this.m) { this.m = CarModel.build(this.car, { tex }); this.clean0(); } this.ready(); this.flatten(); this.own = model; this.old = false; scene.remove(model.root); putModel(this.m); }
    else { const o = this.own; this.own = null; scene.remove(this.m.root); if (this.old) { disposeModel(o); model = null; rebuild(); } else putModel(o); }
    if (Net.live) Net.send({ t: 'cfg', c: pubCfg() });
  },
  bank(q) { const r = this.run; if (r && r.go) r.p += q; },
  // koniec: własne auto wraca w to samo miejsce, w takim stanie, w jakim było
  finish(why = '') {
    const r = this.run; if (!r) return; bankDrift(); const p = Math.round(r.p), go = r.go; this.run = null; me.wreck = false; this.swap(); Object.assign(me, r.own); const x = me.x, z = me.z; me.place(x, z, me.yaw); me.dead = false; if (this.inside(x, z)) ghost = 3; this.near = -1; this.box.hidden = true; if (why) UI.toast(why, 3500); if (!go) return;
    if (Snd.ac) Snd.gong(); this.last = p; this.best = Math.max(p, this.bd === this.today() ? this.best : 0); this.bd = this.today(); this.show(p); if (p > 0 && Konto.tok) { this.due = Math.max(p, this.due && this.dd === this.bd ? this.due : 0); this.dd = this.bd; this.sync(); }
  },
  today() { return new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Warsaw' }); },
  // ---------- ranking dnia
  async sync() {
    if (!Konto.API || this.busy) return; this.busy = true; this.at = 0; const pkt = this.due && this.dd === this.today() ? this.due : 0;
    try { const o = await Konto.ask({ op: 'pan', tok: Konto.tok || undefined, pkt, nick: cfg.nick || 'Gracz', pay: !!Konto.tok && !Konto.busy && !Konto.sent }); if (this.due === pkt || !pkt) this.due = 0; this.got(o); } catch { /* bez serwera boisko działa dalej, tylko bez rankingu */ } this.busy = false; if (this.due) this.at = this.EVERY - 5;
  },
  EVERY: 180,
  got(o) {
    if (!Array.isArray(o.top)) return; this.day = String(o.dzien || ''); this.top = o.top.slice(0, 10).map(e => [clean(e[0], 16) || 'Gracz', Math.max(0, e[1] | 0), !!e[2]]); this.me = o.ja | 0; const b = this.me === 1; if (b !== this.boss) { this.boss = b; if (Net.live) { Net.send({ t: 'cfg', c: pubCfg() }); if (b) Net.send({ t: 'pb', p: this.top[0]?.[1] | 0 }); } if (b) UI.toast('Jesteś ' + this.TITLE, 5000); }
    this.draw(); if (!this.res.hidden) this.show(this.last); if (Array.isArray(o.nagrody) && o.nagrody.length) { const n = o.nagrody.reduce((s, q) => s + (q.kwota | 0), 0); UI.toast(`Pan B. pamięta: miejsce ${o.nagrody.map(q => q.miejsce | 0).join(', ')} w rankingu dnia. +${zl(n)}`, 8000); Konto.lost = true; Konto.pull(); }
  },
  // ktoś został nowym postrachem
  heard(d) { const o = others.get(d.from); if (!o) return; UI.log(`${o.cfg.nick}: ${this.TITLE} (${(d.p | 0).toLocaleString('pl')} pkt)`, true); this.at = this.EVERY - 1 - Math.random() * 3; },
  show(p) {
    const e = this.res, mk = (t, x, c) => { const q = document.createElement(t); q.textContent = x; if (c) q.className = c; e.append(q); return q; }; e.replaceChildren(); mk('small', 'Koniec czasu'); mk('b', p.toLocaleString('pl') + ' pkt'); mk('p', !Konto.tok ? 'Zaloguj się w menu, żeby wejść do rankingu i zgarnąć nagrodę.' : this.me === 1 ? this.TITLE : this.me ? `Dziś jesteś na miejscu ${this.me}.` : 'Zapisuję wynik…'); this.top.slice(0, 3).forEach((q, i) => mk('div', `${i + 1}. ${q[0]}  ${q[1].toLocaleString('pl')}`, q[2] ? 'me' : '')); if (e.hidden) { this.bub.hidden = true; e.hidden = false; clearTimeout(this.rt); this.rt = setTimeout(() => { e.hidden = true; }, 10000); }
  },
  draw() {
    const t = this.tab, c = t.image, g = c.getContext('2d'), w = c.width, h = c.height; g.fillStyle = '#7d120c'; g.fillRect(0, 0, w, h); g.fillStyle = '#10151b'; g.fillRect(20, 112, w - 40, h - 132); g.textBaseline = 'middle'; g.textAlign = 'center'; g.fillStyle = '#fff'; g.font = '700 66px Bahnschrift,Arial'; g.fillText('WKURW PANA B.', w / 2, 60); g.font = '600 32px Bahnschrift,Arial'; const L = this.top.slice(0, 5); if (!L.length) { g.fillStyle = '#cfd6dc'; g.fillText('Dzisiaj jeszcze nikt go nie wkurwił.', w / 2, 250); }
    g.font = '700 44px Bahnschrift,Arial'; L.forEach((q, i) => { const y = 154 + i * 58; g.fillStyle = i ? '#fff' : '#ffc23a'; g.textAlign = 'left'; g.fillText(`${i + 1}. ${q[0]}`, 44, y, 440); g.textAlign = 'right'; g.fillText(q[1].toLocaleString('pl'), w - 44, y); }); g.textAlign = 'center'; g.font = '600 26px Bahnschrift,Arial'; g.fillStyle = '#ffc23a'; g.fillText('Nagrody o północy: ' + this.PAY.map(v => v.toLocaleString('pl')).join(', ') + ' zł', w / 2, h - 44); t.needsUpdate = true;
  },
  // ---------- co klatkę
  tick(dt) {
    const [x, z] = this.MID, d = Math.hypot(me.x - x, me.z - z), f = Foot.on ? Foot : me, on = d < 220; if ((this.at += dt) > this.EVERY && !this.run && playing && !document.hidden) this.sync();
    { const c = d < (TOUCH ? 95 : 190); if (this.sh !== c) { this.sh = c; this.sc ||= this.g.children.flatMap(o => { const L = []; o.traverse(q => { if (q.castShadow) L.push(q); }); return L; }); for (const q of this.sc) q.castShadow = c; } } /* dalej niż zasięg cieni nie ma czego liczyć */ this.g.visible = d < 500; this.a.g.visible = on; this.lab.visible = on && d < 90; if (on) { const y = Math.atan2(-(f.z - z), f.x - x); this.a.yaw += Cop.wrap(y - this.a.yaw) * (1 - Math.exp(-dt * 5)); this.a.up = this.lvl > 2 ? Math.abs(Math.sin(T0 * 7)) * .22 : 0; this.a.tick(dt); if (!this.run && this.lvl && (this.calm = (this.calm || 0) + dt) > 12) { this.calm = 0; this.mood(0); } }
    const r = this.run, a = Math.hypot(me.x - this.AT[0], me.z - this.AT[1]); this.ring.visible = !r && d < 400; if (this.ring.visible) { const k = 1 + Math.sin(T0 * 3) * .04; this.ring.scale.set(k, 1, k); }
    if (r) { this.drive(r, dt); return; } if (d < 220 && playing && !Story.cut && (!this.m || this.drip)) this.prep();
    if (!playing || Story.cut || Race.run || Foot.on || Gar.none) { this.near = Math.min(this.near, 0); return; } if (d < 75 && !this.hint) { this.hint = true; UI.toast('WKURW PANA B. Stań w czerwonym kółku: dostajesz BMW i 60 sekund na drift.', 6000); } else if (d > 250) this.hint = false;
    if (a > this.R + 2) this.near = 0; if (this.near < 0 || a > this.R || me.speed > 1.5 || me.tum || me.wreck) { this.near = Math.min(this.near, 0); return; } this.near += dt; if (this.near < .5) return; this.near = -1;
    const no = Cop.mine ? 'Najpierw pozbądź się policji.' : Paka.job ? 'Najpierw dowieź to, co masz w aucie.' : Duel.run ? 'Najpierw skończ pojedynek.' : ''; if (no) UI.toast(no, 3000); else this.start();
  },
  drive(r, dt) {
    if (Story.cut || Foot.on) { this.finish(); return; } if (!playing) return; r.t -= dt; if (!r.go) { if (r.t <= 0) { r.go = true; r.t = this.TIME; score.cur = 0; if (Snd.ac) Snd.gong(); } this.hud(); return; }
    r.out = this.inside(me.x, me.z, 4) ? 0 : r.out + dt; const l = this.anger(this.pts); if (l > (r.l || 0)) { r.l = l; this.mood(l); this.calm = 0; this.say(l); } this.hud(); if (me.wreck) this.finish('BMW skasowane. Pan B. bije brawo.'); else if (r.out > this.OUT) this.finish('Uciekłeś z boiska.'); else if (r.t <= 0) this.finish();
  },
  hud() {
    const r = this.run, b = this.box.children; if (!r) return; const p = this.pts, i = this.anger(p), lo = this.LV[i], hi = this.LV[i + 1], k = i > 2 ? 1 : (i + (p - lo) / (hi - lo)) / 3, S = (e, t) => { if (e._t !== t) e.textContent = e._t = t; };
    S(b[0], r.out ? 'Wracaj na boisko!' : r.go ? 'Wkurw Pana B.' : 'BMW jest Twoje na 60 sekund'); S(b[1], r.go ? Math.ceil(r.t) + ' s' : String(Math.max(1, Math.ceil(r.t)))); b[2].firstChild.style.transform = `scaleX(${k.toFixed(3)})`; S(b[3], p.toLocaleString('pl') + ' pkt'); const c = this.box.classList; c.toggle('hot', r.go && r.t < 10); c.toggle('go', r.go); c.toggle('out', !!r.out);
  },
  dots(f) { f(...this.AT, 'WKURW PANA B.'); },
  icon(g, x, y, r, up = 0) { g.save(); g.translate(x, y); g.rotate(-up); g.beginPath(); g.arc(0, 0, r, 0, 7); g.fillStyle = '#c4271c'; g.fill(); g.lineWidth = r * .18; g.strokeStyle = '#fff'; g.stroke(); g.fillStyle = '#fff'; g.font = `700 ${r * 1.3}px Bahnschrift,Arial`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('W', 0, r * .08); g.restore(); }
};
