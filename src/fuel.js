// PALIWO: bak, spalanie, rezerwa i stacja w Chmielniku. Tankuje się w zielonym kółku, a płaci z tych samych pieniędzy, co za mandaty
const r2 = v => Math.round(v * 100) / 100, zl = n => r2(n).toLocaleString('pl', { minimumFractionDigits: Number.isInteger(r2(n)) ? 0 : 2, maximumFractionDigits: 2 }) + ' zł', litr = n => n.toLocaleString('pl', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + ' l';
const Fuel = {
  // litry w baku, zł za litr, rezerwa od 1/4 baku, zł za usługę przy restarcie na rezerwie, premia przy pierwszym tankowaniu, bak nowego gracza, litry na sekundę z pistoletu
  TANK: 60, PB: 5.19, RES: 15, SERVICE: 200, BONUS: 1000, FIRST: 20, FLOW: 8, R: 2.7,
  // spalanie: litry na km spokojnie i dodatek na pełnym gazie (razem ok. 12 l na 100 km ostrej jazdy), a na postoju litry na godzinę: wolne obroty i dodatek przy odcince
  KM: [.095, .055], IDLE: [.8, 14],
  f: 0, used: 0, low: false, spots: [], open: false, pour: null, t: 0, gt: 9, sv: 0, len: 0,
  load() { const s = store('waha' + Top.SUF) || {}, v = +s.f; this.used = s.u ? 1 : 0; this.f = s.f !== undefined && Number.isFinite(v) ? clamp(v, 0, this.TANK) : this.FIRST; this.sv = this.f; },
  init() {
    this.load();
    const p = World.sta, cx = (p[0][0] + p[2][0]) / 2, cz = (p[0][1] + p[2][1]) / 2, a = Math.atan2(-(p[1][1] - p[0][1]), p[1][0] - p[0][0]), c = Math.cos(a), q = Math.sin(a), F = (x, z) => [cx + x * c + z * q, cz - x * q + z * c]; this.at = [cx, cz]; this.spots = [F(0, 0), F(7.4, 0)];
    const M = o => new T.MeshBasicMaterial({ color: 0x35e06a, transparent: true, opacity: o, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false }), m1 = M(.035), m2 = M(.3), g1 = new T.CylinderGeometry(this.R, this.R, 1.5, 40, 1, true).translate(0, .65, 0), g2 = new T.TorusGeometry(this.R, .09, 8, 48).rotateX(Math.PI / 2).translate(0, .12, 0);
    this.marks = this.spots.map(([x, z]) => { const g = new T.Group(); g.add(new T.Mesh(g1, m1), new T.Mesh(g2, m2)); g.position.set(x, World.ground(x, z), z); g.visible = false; scene.add(g); return g; }); this.sign(F, a);
    // okienko dystrybutora
    const b = this.box = document.createElement('div'); b.id = 'waha'; b.hidden = true; b.innerHTML = '<b>Stacja Paliw Centrum</b><p></p><div></div>'; $('hud').append(b); this.btn = [0, 1, 2].map(i => { const e = document.createElement('button'); e.type = 'button'; e.innerHTML = '<span></span><em></em>'; e.onpointerdown = v => { v.preventDefault(); v.stopPropagation(); this.pick(i); }; b.lastChild.append(e); return e; });
    addEventListener('keydown', e => { const i = this.KEY.indexOf(e.code); if (!this.open || i < 0 || e.target.tagName === 'INPUT') return; e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) this.pick(i); }, true);
    for (const n of ['pagehide', 'visibilitychange']) addEventListener(n, () => { if (n === 'pagehide' || document.hidden) { this.stop(); this.save(); } }); this.hud();
  },
  KEY: ['KeyF', 'KeyG', 'KeyJ'],
  // cennik przy wjeździe
  sign(F, a) {
    const t = canvasTex(384, 512, (g, w, h) => { g.fillStyle = '#b3171c'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 62px Bahnschrift,Arial'; g.fillText('CENTRUM', w / 2, 62); g.fillStyle = '#10151b'; g.fillRect(22, 116, w - 44, 270); g.fillStyle = '#fff'; g.font = '700 58px Bahnschrift,Arial'; g.fillText('Pb 95', w / 2, 168); g.fillStyle = '#ffb52e'; g.font = '700 132px Bahnschrift,Arial'; g.fillText('5,19', w / 2, 284); g.fillStyle = '#cfd6dc'; g.font = '700 38px Bahnschrift,Arial'; g.fillText('zł za litr', w / 2, 360); g.fillStyle = '#fff'; g.font = '700 46px Bahnschrift,Arial'; g.fillText('bak 60 l: 311,40', w / 2, 448, w - 40); });
    const [x, z] = F(11.5, 8.6), y = World.ground(x, z), g = new T.Group(), m = new T.MeshStandardMaterial({ color: 0xffffff, roughness: .5, map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: .5 }), d = new T.MeshStandardMaterial({ color: 0x24282c, roughness: .7 }), post = new T.Mesh(new T.BoxGeometry(1.95, 3.6, .22).translate(0, 1.6, 0), d); post.castShadow = true; g.add(post);
    for (const s of [0, 1]) { const f = new T.Mesh(new T.PlaneGeometry(1.8, 2.4), m); f.position.set(0, 2.12, s ? -.12 : .12); f.rotation.y = s * Math.PI; g.add(f); } g.position.set(x, y, z); g.rotation.y = a; scene.add(g); for (const k of [-.7, 0, .7]) World.addCirc({ x: x + Math.cos(a) * k, z: z - Math.sin(a) * k, r: .3 }); this.totem = [x, z];
  },
  save() { if (Math.abs(this.f - this.sv) < .004 && this.su === this.used) return; this.sv = this.f; this.su = this.used; store('waha' + Top.SUF, { f: Math.round(this.f * 1000) / 1000, u: this.used }); },
  cost(l) { return r2(l * this.PB); },
  // litry do nalania: za stówkę, do połowy, do pełna
  want(i) { const room = Math.max(this.TANK - this.f, 0); return i === 0 ? Math.min(100 / this.PB, room) : i === 1 ? Math.max(this.TANK / 2 - this.f, 0) : room; },
  tick(dt) {
    if (!playing || Story.cut) { if (this.open) this.close(); return; }
    this.burn(dt); if ((this.t += dt) > 4) { this.t = 0; this.save(); }
    // rezerwa: od razu trasa na stację. Kto potem przyjmie trasę do kolegi, jedzie do kolegi, a stacja wraca po dojechaniu
    const low = this.f <= this.RES; if (low !== this.low) { this.low = low; this.gt = 9; if (low) { if (Gps.to !== null) Gps.stop(); UI.toast('Rezerwa! Fioletowa linia prowadzi na stację paliw.', 5500); if (Snd.ac) Snd.gong(); } else if (Gps.to === null) { Gps.path = null; Story.gt = 9; } }
    if (low && Gps.to === null && (this.gt += dt) > 1) { this.gt = 0; const d = Math.hypot(this.at[0] - me.x, this.at[1] - me.z); Gps.path = d < 30 ? null : Gps.route(me.x, me.z, ...this.spots[0]); this.len = Gps.path ? Gps.path.reduce((s, p, i, l) => i ? s + Math.hypot(p[0] - l[i - 1][0], p[1] - l[i - 1][1]) : 0, 0) : d; }
    this.station(dt);
  },
  burn(dt) {
    if (this.pour || Pan.run) return; if (!me.dead) { const k = clamp(me.thr, 0, 1) * clamp(me.rpm / me.eng.red, 0, 1), v = me.speed; this.f -= (1 - Lvl.um(2)) * (1 - Gar.sp('fuel')) * (v * dt / 1000 * (this.KM[0] + this.KM[1] * clamp(me.thr, 0, 1)) + (v < 3 ? (this.IDLE[0] + this.IDLE[1] * k) * dt / 3600 : 0)); }
    if (this.f > 0) { this.dry = false; return; } this.f = 0; me.dead = true; if (!this.dry) { this.dry = true; me.stalled = false; this.save(); UI.toast('Bak pusty! ' + this.dryText(), 9000); }
  },
  dryText() { return 'Niech ktoś Cię zaciągnie na linie na stację albo zrób restart: ' + keyName(keys.start) + ', ' + zl(this.SERVICE + this.cost(this.TANK - this.f)) + '.'; },
  station(dt) {
    let b = 1e9; const s = 1 + Math.sin(T0 * 3) * .03; this.spots.forEach(([x, z], i) => { const d = Math.hypot(x - me.x, z - me.z), m = this.marks[i]; m.visible = d < 350; if (m.visible) m.scale.set(s, 1, s); b = Math.min(b, d); });
    if (this.pour) { this.flow(dt, b); return; } const near = b < this.R && me.speed < 1.5 && !me.wreck && !me.tum; if (b > this.R + 2) { this.done = false; this.cop = false; }
    if (near && Cop.mine) { if (!this.cop) { this.cop = true; UI.toast('Najpierw pozbądź się policji.', 3000); } if (this.open) this.close(); return; }
    if (near && !this.done && !this.open) { if (this.TANK - this.f < .5) { this.done = true; UI.toast('Bak pełny, nie ma gdzie lać.', 3000); } else this.show(); } else if (this.open && !near) this.close();
  },
  show() { this.open = true; const free = !this.used; this.box.children[1].textContent = `Pb 95: 5,19 zł za litr. W baku masz ${litr(this.f)} z ${this.TANK} l.` + (free ? ' Pierwsze tankowanie gratis!' : ''); ['Lej za stówkę', 'Dej no ino pół', 'Lej Pan pod kurek'].forEach((t, i) => { const l = this.want(i), e = this.btn[i]; e.disabled = l < .05; e.children[0].textContent = t + (TOUCH ? '' : ' (' + keyName(this.KEY[i]) + ')'); e.children[1].textContent = l < .05 ? 'masz już pół baku' : litr(l) + ', ' + (free ? 'gratis' : zl(this.cost(l))); }); this.box.classList.remove('leje'); this.box.hidden = false; },
  close() { this.stop(); this.open = false; this.box.hidden = true; },
  pick(i) { const l = this.want(i); if (!this.open || this.pour || l < .05) return; this.pour = { a: this.f, l, got: 0 }; this.box.classList.add('leje'); if (Snd.ac) Snd.thud(.6); },
  flow(dt, d) { const p = this.pour; p.got = Math.min(p.got + this.FLOW * dt, p.l); this.f = Math.min(p.a + p.got, this.TANK); this.box.children[1].textContent = `Leję: ${litr(p.got)}, ${this.used ? zl(this.cost(p.got)) : 'gratis'}`; if (p.got >= p.l || d > this.R + .6 || me.speed > 2.5 || me.wreck) this.close(); },
  // koniec lania: płaci się dokładnie za to, co wpadło do baku, także gdy ktoś odjedzie w połowie
  stop() {
    const p = this.pour; if (!p) return; this.pour = null; this.done = true; const c = this.cost(p.got), free = !this.used; if (c < .01) return; this.used = 1; if (this.f > 0 && me.dead && this.dry) { this.dry = false; me.start(); } this.save();
    if (free) { Story.gain(this.BONUS); const t = `Na zimowe upierdalania od Chmielnickiego Szejka: +${zl(this.BONUS)}`; UI.toast(t + `. Waha gratis, ${litr(p.got)}.`, 9000); UI.note(t); } else { Story.gain(-c); UI.toast(`Zatankowane ${litr(p.got)}, płacisz ${zl(c)}. Na koncie: ${zl(Story.cash)}.`, 5000); } if (Snd.ac) Snd.gong(); this.hud();
  },
  // restart albo laweta na rezerwie: auto wraca z pełnym bakiem, a rachunek to usługa plus brakujące litry
  service() { if (this.f > this.RES) return; this.pour = null; if (this.open) this.close(); const l = this.TANK - this.f, w = this.cost(l), c = r2(this.SERVICE + w); this.f = this.TANK; this.dry = false; this.save(); Story.gain(-c); const t = `Za usługę należy się ${zl(this.SERVICE)} plus waha: ${litr(l)} po 5,19 to ${zl(w)}. Razem ${zl(c)}.`; UI.toast(t, 9000); UI.note(t); this.hud(); },
  goal() { return this.low && Gps.to === null ? Gps.path ? 'Stacja paliw, ' + Gps.km(this.len) : 'Zielone kółko' : ''; },
  // licznik pod paskami stanu auta i wody
  hud() {
    const e = this.el ||= { bar: $('fb').firstChild, wrap: $('fu'), warn: $('fw') }, v = clamp(this.f / this.TANK, 0, 1), k = Math.round(v * 500); if (this.hk !== k) { this.hk = k; e.bar.style.transform = `scaleX(${v})`; e.wrap.setAttribute('aria-label', 'Paliwo ' + litr(this.f)); } tx('fl', Math.ceil(this.f) + ' l'); const low = this.f <= this.RES; if (this.hl !== low) { this.hl = low; e.wrap.classList.toggle('low', low); e.warn.hidden = !low; }
  },
  dots(f) { f(...this.at); },
  // dystrybutor na mapce
  icon(g, x, y, r, up = 0) { g.save(); g.translate(x, y); g.rotate(-up); g.beginPath(); g.arc(0, 0, r, 0, 7); g.fillStyle = '#12813f'; g.fill(); g.lineWidth = r * .18; g.strokeStyle = '#fff'; g.stroke(); g.fillStyle = '#fff'; g.fillRect(-r * .48, -r * .55, r * .62, r * 1.1); g.fillStyle = '#12813f'; g.fillRect(-r * .34, -r * .4, r * .34, r * .32); g.beginPath(); g.moveTo(r * .14, r * .1); g.lineTo(r * .4, r * .1); g.lineTo(r * .4, -r * .3); g.lineTo(r * .2, -r * .5); g.lineWidth = r * .15; g.stroke(); g.restore(); }
};
