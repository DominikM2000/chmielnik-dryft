// MISJE: silnik. Znacznik na mapie, dojazd z nawigacją, scenka i wypłata. Treść misji (miejsca, dialogi, ujęcia) jest w misje.js
const FMAT = new Map(), fmat = (c, r = .85, m = 0) => { const k = c + '_' + r + '_' + m; if (!FMAT.has(k)) FMAT.set(k, new T.MeshStandardMaterial({ color: c, roughness: r, metalness: m })); return FMAT.get(k); };
// prosty ludzik z przegubami, przodem do +x jak auta. Kąty w radianach: ręka 1.57 = wyciągnięta przed siebie
class Actor {
  constructor(o) {
    const s = (o.h || 1.8) / 1.8, sk = fmat(o.skin || 0xc99a7c, .7), ja = fmat(o.jacket || 0x2b3240), pa = fmat(o.pants || 0x1b1e26), sh = fmat(0x101114), g = this.g = new T.Group(); g.scale.setScalar(s); this.o = o; this.up = 0; this.x = this.z = this.yaw = 0; this.to = null; this.ph = 0;
    const add = (p, geo, m, x = 0, y = 0, z = 0) => { const q = new T.Mesh(geo, m); q.position.set(x, y, z); q.castShadow = true; p.add(q); return q; }, piv = (p, x, y, z) => { const q = new T.Group(); q.position.set(x, y, z); p.add(q); return q; }, cap = (r, l) => new T.CapsuleGeometry(r, l, 4, 10);
    const b = this.body = piv(g, 0, .9, 0); add(b, cap(.17, .3).scale(.8, 1, 1.18), ja, 0, .3, 0); add(b, cap(.15, .08).scale(.85, 1, 1.1), pa, 0, .02, 0);
    const n = this.head = piv(b, 0, .64, 0); add(n, new T.CylinderGeometry(.055, .06, .1, 10), sk, 0, -.01, 0); add(n, new T.SphereGeometry(.115, 18, 14).scale(.98, 1.18, .9), sk, .01, .14, 0); add(n, new T.SphereGeometry(.02, 8, 6), sk, .125, .125, 0); for (const k of [-1, 1]) { add(n, new T.SphereGeometry(.013, 8, 6), sh, .108, .165, k * .042); add(n, new T.SphereGeometry(.024, 8, 6).scale(.6, 1, .5), sk, 0, .14, k * .105); }
    if (o.hair) add(n, new T.SphereGeometry(.122, 16, 10, 0, 6.3, 0, 1.5).scale(1, 1.16, .96), fmat(o.hair, .95), -.012, .155, 0); if (o.cap) { add(n, new T.SphereGeometry(.13, 16, 8, 0, 6.3, 0, 1.45).scale(1, .95, .95), fmat(o.cap), 0, .185, 0); add(n, new T.CylinderGeometry(.1, .1, .014, 14), fmat(o.cap), .1, .2, 0); }
    if (o.hood) { this.hood = new T.Group(); n.add(this.hood); add(this.hood, new T.SphereGeometry(.165, 16, 12), ja, -.035, .15, 0); add(this.hood, new T.SphereGeometry(.112, 14, 10), fmat(0x050506, 1), .045, .14, 0); }
    this.J = {}; for (const [k, z] of [['l', -1], ['r', 1]]) {
      const a = piv(b, 0, .53, z * .235), e = piv(a, 0, -.28, 0); add(a, cap(.058, .22), ja, 0, -.13, 0); add(e, cap(.05, .18), ja, 0, -.11, 0); const h = piv(e, 0, -.27, 0); add(h, new T.SphereGeometry(.05, 10, 8).scale(1, 1.15, .75), sk); this.J[k] = { a, e, h };
      const t = piv(g, 0, .88, z * .095), kn = piv(t, 0, -.42, 0); add(t, cap(.078, .3), pa, 0, -.2, 0); add(kn, cap(.062, .28), pa, 0, -.18, 0); add(kn, cap(.05, .12).rotateZ(1.57), sh, .055, -.42, 0); this.J[k].t = t; this.J[k].k = kn;
    }
    if (o.knife) { const k = this.knife = new T.Group(); this.J.r.h.add(k); add(k, new T.BoxGeometry(.025, .12, .03), sh, 0, -.02, 0); add(k, new T.BoxGeometry(.006, .2, .032), fmat(0xc8d0d8, .2, .9), 0, -.17, 0); k.visible = false; }
    if (o.phone) { const p = add(this.J.r.h, new T.BoxGeometry(.02, .15, .075), sh, .03, -.03, 0); p.rotation.z = .2; }
    if (o.finger) add(this.J.r.h, cap(.013, .075), sk, 0, -.1, 0);
    if (o.bust) for (const j of [this.J.l, this.J.r]) j.t.visible = false; this.pose('stand', true); g.visible = false; scene.add(g);
  }
  // [bark przód, bark bok, łokieć] dla lewej i prawej ręki, pochylenie tułowia, głowy
  static P = { stand: [.05, .08, .12, .05, .08, .12, 0, 0], knife: [.05, .1, .2, 1.15, .1, .5, .06, 0], grab: [1.75, -.12, .25, 1.75, -.12, .25, -.05, .12], held: [.5, .55, .5, .5, .55, .5, -.12, -.2], door: [.1, .1, .2, 1.05, .2, .5, .28, .1], lean: [.5, .2, 1, .3, .2, .7, .22, -.1], call: [.05, .08, .15, .75, .25, 2.3, 0, .05], cuffs: [-.75, -.15, .35, -.75, -.15, .35, .12, .05], finger: [.1, .1, .2, 1.15, .1, 1.75, 0, 0], yell: [1, .5, 1, 1.1, .5, 1, .15, -.2] };
  pose(n, now) { this.t = Actor.P[n]; if (now) this.c = [...this.t]; return this; }
  at(x, z, yaw) { this.x = x; this.z = z; this.yaw = yaw; this.to = null; this.g.visible = true; return this; }
  walk(x, z, yaw, v = 1.5) { this.to = [x, z, yaw, v]; return this; }
  hide() { this.g.visible = false; }
  tick(dt) {
    if (!this.g.visible) return; const q = 1 - Math.exp(-dt * 9), c = this.c, turn = y => { this.yaw += Cop.wrap(y - this.yaw) * (1 - Math.exp(-dt * 10)); }; let w = 0;
    if (this.to) { const [x, z, yaw, v] = this.to, dx = x - this.x, dz = z - this.z, d = Math.hypot(dx, dz); if (d < .05) { turn(yaw); if (Math.abs(Cop.wrap(yaw - this.yaw)) < .02) this.to = null; } else { const s = Math.min(d, v * dt); this.x += dx / d * s; this.z += dz / d * s; turn(Math.atan2(-dz, dx)); w = 1; this.ph += dt * v * 4.2; } } else if (this.v > .05) { w = Math.min(1.5, .45 + this.v * .24); this.ph += dt * (2.6 + this.v * 2); } /* chód gracza, postac.js */
    for (let i = 0; i < 8; i++) c[i] += (this.t[i] - c[i]) * q; this.sw = (this.sw || 0) + (w - (this.sw || 0)) * q; const sw = Math.sin(this.ph) * .55 * this.sw, J = this.J, br = Math.sin(T0 * 2.1 + this.o.h * 9) * .012;
    [J.l, J.r].forEach((j, i) => { const k = i * 3, s = i ? 1 : -1; j.a.rotation.set(-s * c[k + 1], 0, c[k] - s * sw * .7); j.e.rotation.z = c[k + 2]; j.t.rotation.z = this.o.seat || this.sit ? 1.35 : s * sw + (this.kick ? Math.sin(T0 * 11 + i * 3) * .5 : 0); j.k.rotation.z = this.o.seat || this.sit ? -1.2 : -Math.max(0, -Math.cos(this.ph) * s) * .7 * this.sw - (this.kick ? .4 : 0); });
    this.body.rotation.z = -c[6] + br; this.head.rotation.z = -c[7]; this.g.position.set(this.x, (this.y0 ?? World.ground(this.x, this.z)) + this.up, this.z); this.g.rotation.y = this.yaw; if (this.post) this.post(dt);
  }
}

const lerp3 = ([a, b], k) => a.map((v, i) => lerp(v, b[i], k));
const Story = {
  cut: null, cars: [], re: null, st: {}, cash: 0, near: 0, gt: 9,
  load() { const s = store('misje') || {}; this.cash = clamp(r2(+s.kasa) || 0, -1e9, 1e9); /* można mieć minus */ for (const m of MISJE) this.st[m.id] = clamp(s.st?.[m.id] | 0, 0, m.steps.length); },
  init() {
    this.load();
    const g = this.mark = new T.Group(), M = o => new T.MeshBasicMaterial({ color: 0xffc23a, transparent: true, opacity: o, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false }); g.add(new T.Mesh(new T.CylinderGeometry(3.4, 3.4, 5, 40, 1, true).translate(0, 2.2, 0), M(.10)), new T.Mesh(new T.TorusGeometry(3.4, .09, 8, 48).rotateX(Math.PI / 2).translate(0, .15, 0), M(.8))); g.visible = false; scene.add(g);
    // ludziki i rekwizyty powstają od razu, żeby ich shadery policzyły się za ekranem ładowania
    this.A = {}; for (const m of MISJE) for (const p of m.steps) { p.A = {}; for (const k in p.cast) p.A[k] = this.who(p.cast[k]); for (const k in p.cars || {}) { const r = p.cars[k]; r.u = r.of ? MISJE.find(q => q.id === r.of).steps[0].cars[k].u : this.car(r.cfg, r.police); } if (p.build) { p.set = new T.Group(); p.build(p.set, this.frame(p)); p.set.visible = false; scene.add(p.set); } }
    const el = (id, h = '') => { const e = document.createElement('div'); e.id = id; e.innerHTML = h; document.body.append(e); return e; }; this.box = el('cut', '<i></i><i></i><h2></h2><p><b></b><span></span></p><div hidden><button type="button"></button><button type="button"></button><button type="button"></button></div><section hidden><u><s></s></u><button type="button">Trzymaj gaz</button></section><button type="button">Pomiń</button>'); this.box.hidden = true; { const b = this.box.children[5].lastChild; b.onpointerdown = e => { e.preventDefault(); e.stopPropagation(); if (this.cut?.b.tap) { this.tap(); return; } this.held = 1; b.setPointerCapture(e.pointerId); }; b.onpointerup = b.onpointercancel = () => { this.held = 0; }; b.oncontextmenu = e => e.preventDefault(); } this.box.lastChild.onpointerdown = e => { e.preventDefault(); e.stopPropagation(); if (this.cut?.kl && !this.cut.b.tap && performance.now() - this.cut.kl < 1200) return; this.skip(); }; [...this.box.children[4].children].forEach((b, i) => b.onpointerdown = e => { e.preventDefault(); e.stopPropagation(); this.pick(i); });
    addEventListener('keydown', e => { if (!this.cut || this.cut.b.gaz && e.code !== 'Escape') return; e.preventDefault(); e.stopImmediatePropagation(); if (e.repeat) return; if (this.cut.b.tap && ['Space', keys.gas].includes(e.code)) { this.tap(); return; } if (this.cut.b.ask) { const i = this.cut.b.ask.length > 2 ? -1 : [keys.yes, keys.no].indexOf(e.code); this.pick(i < 0 ? ['Digit1', 'Digit2', 'Digit3'].indexOf(e.code) : i); } else if (e.code === 'Space' && this.cut.kl) return; /* rozpędzone klikanie nie pomija końcówki; zostają Esc, Enter i przycisk */ else if (['Enter', 'Space', 'Escape'].includes(e.code)) this.skip(); }, true);
    this.kh = $('kasa'); this.sh = this.cash; if (!TOUCH) $('gta').prepend($('log'), $('chatin')); /* czat zawsze nad mapką, ile by wierszy nie miały rankingi */ this.show();
  },
  // ten sam ludzik w kilku misjach (share) powstaje raz
  SH: {}, who(r) { const mk = () => r.look ? Look.make(r.look) : new Actor(r); return r.share ? this.SH[r.share] ||= mk() : mk(); },
  save() { store('misje', { kasa: this.cash, st: this.st }); }, show() { this.kh.firstChild.textContent = zl(this.sh === this.cash ? this.sh : Math.round(this.sh)); this.kh.classList.toggle('minus', this.cash < 0); },
  // licznik dolicza kwotę na oczach gracza, a pod spodem wyskakuje, ile wpadło albo ubyło (mandat, waha)
  gain(n) { n = r2(n); this.cash = clamp(r2(this.cash + n), -1e9, 1e9); this.save(); Rich.mine(this.cash); if (n > 0) Chal.hit('kased', n); const e = this.kh.lastChild; e.textContent = (n < 0 ? '−' : '+') + zl(Math.abs(n)); e.classList.toggle('minus', n < 0); e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); },
  // stawki: 1 zł za PTS punktów driftu do progu LONG, dalej 1 zł za FAR, najwięcej MAXD zł za jeden drift (tyle co misja); ESC = zł za zgubienie policji
  PTS: 50, LONG: 50000, FAR: 200, MAXD: 5000, ESC: 500, za(q) { return Math.floor(Math.min(this.MAXD, Math.min(q, this.LONG) / this.PTS + Math.max(q - this.LONG, 0) / this.FAR)); },
  drift(q) { Lvl.drift(q); this.earn(Math.floor(this.za(q) * (1 + Lvl.um(0) + Gar.sp('drift')))); },
  earn(n) { if (n > 0) this.gain(n); },
  pay(n, t) { this.gain(n); UI.toast(`${t} +${n.toLocaleString('pl')} zł`, 6000); },
  // układ scenki: środek i kierunek z misje.js; [w przód, w prawo] → świat
  frame(p) { const c = Math.cos(p.yaw), s = Math.sin(p.yaw); return (x, z) => [p.o[0] + x * c + z * s, p.o[1] - x * s + z * c]; },
  done(id) { return this.st[id] >= MISJE.find(m => m.id === id).steps.length; }, /* after = misja, którą trzeba skończyć wcześniej */
  get next() { return MISJE.flatMap(m => m.steps[this.st[m.id]] && (!m.after || this.done(m.after)) ? [{ m, p: m.steps[this.st[m.id]], i: this.st[m.id] }] : []).concat(this.re ? [{ m: this.re.m, p: this.re.m.steps[this.re.i], i: this.re.i, re: 1 }] : []); },
  // MISJA JESZCZE RAZ (re): zaliczona misja od pierwszego kroku, bez kasy, punktów i prezentu. Postęp na koncie się nie zmienia, więc powtórki nie ma po odświeżeniu gry
  at(m) { return this.re && this.re.m === m ? this.re.i : this.st[m.id]; }, mark1(m, i) { if (this.re?.m === m) this.re.i = i; else { this.st[m.id] = i; this.save(); } },
  again(id) { const m = MISJE.find(q => q.id === id); if (!m || !this.done(id) || this.cut || Race.run) return false; this.re = { m, i: 0 }; this.gt = 9; Gps.path = null; UI.toast(`Misja „${m.name}” jeszcze raz, bez wypłaty. Jedź fioletową linią.`, 5000); return true; },
  stop() { if (!this.re || this.cut || Race.run) return; this.re = null; Gps.path = null; this.hint = null; },
  get now() { return this.next.find(q => q.re) || this.next.find(q => q.i > 0); }, // misja w toku: do niej prowadzi nawigacja
  goal() { const q = this.now; return q && !Race.run && !Paka.job && Gps.path ? (q.p.goal || q.m.name) + ', ' + Gps.km(Gps.len) : ''; },
  dots(f) { if (Race.run) { f(...Race.FIN, 'meta'); return; } for (const q of this.next) f(q.p.at[0], q.p.at[1], q.p.goal || q.m.name); },
  tick(dt) {
    if (this.sh !== this.cash) { const d = this.cash - this.sh, k = Math.ceil(Math.abs(d) * Math.min(1, dt * 5)); this.sh = Math.abs(d) <= k ? this.cash : this.sh + Math.sign(d) * k; this.show(); }
    this.live(dt); if (this.cut) { this.play(dt); return; } if (Race.run) { Race.tick(dt); return; } let b = null, bd = 1e9; for (const q of this.next) { const d = Math.hypot(q.p.at[0] - me.x, q.p.at[1] - me.z); if (d < bd) { bd = d; b = q; } } const M = this.mark; M.visible = !!b && bd < 500; if (M.visible) { M.position.set(b.p.at[0], World.ground(...b.p.at), b.p.at[1]); const k = 1 + Math.sin(T0 * 3) * .04; M.scale.set(k, 1, k); }
    const w = this.now; if (w && !Fuel.low && !Paka.job && Gps.to === null && (this.gt += dt) > .7) { this.gt = 0; Gps.path = Gps.route(me.x, me.z, ...w.p.at); Gps.len = Gps.path ? Gps.path.reduce((a, p, i, l) => i ? a + Math.hypot(p[0] - l[i - 1][0], p[1] - l[i - 1][1]) : 0, 0) : 0; }
    if (!playing || !b || bd > 45) { this.hint = null; this.near = 0; return; } if (this.hint !== b.p) { this.hint = b.p; UI.toast('Misja: ' + b.m.name + '. Zatrzymaj się w żółtym kole.', 5000); }
    if (bd < 5 && me.speed < 1.5 && !me.wreck && !me.tum) { this.near += dt; if (this.near > .5) { this.near = 0; if (Cop.mine || Duel.run) { UI.toast(Duel.run ? 'Najpierw skończ pojedynek.' : 'Najpierw pozbądź się policji.', 3000); this.near = -4; } else this.start(b); } } else this.near = Math.min(this.near, 0);
  },
  // ---------- scenka
  car(cfgc, police) { const D = police && CopCar.SP[police]; const c = { nick: '', diff: 'weld', tyre: 'win', paint: 'titan', rims: 'org', gruz: 1, plate: 'RZE 0GRUZ', ...cfgc }, u = { cfg: c, car: D ? Cop.mkCar(c, D.geo) : new Car(c), buf: [], own: null, net: 0, ph: 0, m: D ? CopCar.build(police, c, tex) : CarModel.build(c, { tex, simple: true }), tag: new T.Sprite(new T.SpriteMaterial()) }; u.car.sinfo = [{}, {}, {}, {}]; u.m.root.visible = false; scene.add(u.m.root); return u; },
  start(q) {
    Foot.off();
    const p = q.p, F = this.frame(p), c = this.cut = { q, p, F, i: -1, t: 0, cam: camMode, S: null, ld: Lt.cab.distance }; dropRope(); bankDrift(); acts = {}; down = {}; Gps.show(false); if (Board.open) Board.show(false); if (UI.typing) UI.chat(false); if (!$('map').hidden) UI.map(); camMode = 1; mouse.yaw = mouse.pitch = 0; const [x, z] = F(p.me[0], p.me[1]); me.place(x, z, p.yaw + p.me[2]); me.tr = null; this.mark.visible = false; document.body.classList.add('cut'); this.box.hidden = false;
    const S = c.S = { A: {}, C: {}, set: p.set, snd: f => { if (Snd.ac && Snd.ac.state === 'running') f(Snd); } }; for (const k in p.A) { const a = p.A[k], r = p.cast[k]; a.up = r.sit ? this.SIT : 0; a.sit = !!r.sit; a.kick = false; a.pose(r.pose || 'stand', true); a.y0 = r.y ? World.ground(...p.o) + r.y : undefined; if (r.seat) { const e = model.eye, w = Math.abs(e.z); a.at(...F(p.me[0] + e.x + .12 + r.seat[0], p.me[1] + w * r.seat[1]), p.yaw + p.me[2]); a.y0 = me.y + e.y - 1.66 * r.h / 1.8; } else if (r.p) a.at(...F(r.p[0], r.p[1]), p.yaw + r.p[2]); else a.hide(); if (a.hood) a.hood.visible = true; if (a.knife) a.knife.visible = false; S.A[k] = { a, go: (x, z, yaw, v) => a.walk(...F(x, z), p.yaw + yaw, v), at: (x, z, yaw) => a.at(...F(x, z), p.yaw + yaw) }; }
    for (const k in p.cars || {}) { const r = p.cars[k], u = r.u; u.ph = r.police ? 1 : 0; u.mv = null; u.hold = null; u.car.tr = null; this.cars.push(u); S.C[k] = { u, go: (a, b, t) => { u.mv = { a: F(...a), b: F(...b), T: t, t: 0 }; }, at: (x, z, yaw) => { u.mv = null; u.hold = [...F(x, z), p.yaw + yaw]; }, hide: () => { u.mv = u.hold = null; } }; }
    if (p.reset) p.reset(); p.on = false; this.held = 0; if (p.set) p.set.visible = true; this.step();
  },
  // pytanie w scence: gracz wybiera jedną z dwóch albo trzech odpowiedzi, a odpowiedź może puścić dalszy ciąg przez go()
  pick(i) { const c = this.cut; if (!c || !c.b.ask || c.t < .35 || !c.b.ask[i]) return; c.b.ask[i][1](c.S); },
  go(beats) { const c = this.cut; c.bs = beats; c.i = -1; this.step(); },
  // SZYBKIE KLIKANIE (tap w ujęciu): każde kliknięcie dodaje UP, a pasek sam spada o DN na sekundę. Pełny = wygrana, pusty = od nowa.
  // Dwa kliknięcia na sekundę wystarczą, bez klikania nie da się wygrać
  UP: .07, DN: .1, M0: .35, tap() { const c = this.cut; if (!c || !c.b.tap || c.t < .4) return; c.kl = performance.now(); c.m = Math.min(1, c.m + this.UP); c.b.tap(c.S, c.m); },
  bar(c, dt) { const g = this.thr > .5; if (g && !c.g0) this.tap(); /* spust pada; klawiatura idzie przez keydown */ c.g0 = g; if (c.m >= 1 && c.t > 2.5) { this.step(); return; } if (c.t > 1 && c.m < 1) c.m -= dt * this.DN; if (c.m <= 0) { c.m = this.M0; c.t = 0; if (c.b.lose) c.b.lose(c.S); UI.toast('Jeszcze raz! Klikaj szybciej.', 2500); } this.box.children[5].firstChild.firstChild.style.transform = `scaleX(${clamp(c.m, 0, 1)})`; },
  // Pomiń: do najbliższego pytania, a jak go nie ma, to do końca scenki
  skip() { const c = this.cut; if (!c || c.b.ask) return; const j = (c.bs || c.p.beats).findIndex((b, k) => k > c.i && (b.ask || b.gaz || b.tap)); if (j < 0) this.end(); else { c.i = j - 1; this.step(); } },
  step() {
    const c = this.cut, b = (c.bs || c.p.beats)[++c.i]; if (!b) { this.end(); return; } c.t = 0; c.b = b; c.ev = 0; if (c.p.room) c.p.room.visible = !!b.room; { const q = this.box.children[5]; q.hidden = !b.gaz && !b.tap; q.classList.toggle('tap', !!b.tap); c.m = this.M0; c.g0 = true; if (b.tap) q.lastChild.textContent = (b.btn || 'KLIKAJ!') + (TOUCH ? '' : ' (Spacja)'); if (b.gaz) q.lastChild.textContent = (b.btn || 'Trzymaj gaz') + (TOUCH ? '' : ' (' + keyName(keys.gas) + ')'); this.held = 0; } { const q = this.box.children[4]; q.hidden = !b.ask; this.box.lastChild.hidden = !!b.ask; if (b.ask) [...q.children].forEach((e, i) => { const a = b.ask[i]; e.hidden = !a; if (a) e.textContent = a[0] + (TOUCH ? '' : ' (' + (b.ask.length > 2 ? i + 1 : keyName(keys[i ? 'no' : 'yes'])) + ')'); }); } if (b.do) b.do(c.S); const e = this.box, say = b.say || ''; e.children[2].textContent = b.cap || ''; e.children[3].hidden = !say; e.children[3].children[0].textContent = b.who ? b.who + ': ' : ''; e.children[3].children[1].textContent = say; e.classList.toggle('dark', !!b.dark); c.d = b.t || 1.2 + say.length * .07; c.td = Math.min(c.d, .4 + say.length * .055);
  },
  play(dt) {
    const c = this.cut; me.vx = me.vz = me.r = 0; for (const k in c.p.A) c.p.A[k].tick(dt); if (c.p.tick) c.p.tick(dt, c); const now = performance.now();
    for (const u of this.cars) { let v = 0; if (u.mv) { const m = u.mv; m.t = Math.min(m.t + dt, m.T); const k = m.t / m.T, e = k * k * (3 - 2 * k), dx = m.b[0] - m.a[0], dz = m.b[1] - m.a[1]; v = Math.hypot(dx, dz) * 6 * k * (1 - k) / m.T; u.hold = [m.a[0] + dx * e, m.a[1] + dz * e, Math.atan2(-dz, dx)]; } if (!u.hold) { u.m.root.visible = false; continue; } Cop.put(u, ...u.hold, v, 0, 0, u.mv && u.mv.t > u.mv.T * .55 ? 1 : 0); updOther(u, dt, 0); if (u.ph) Cop.flash(u, now, true, Math.hypot(u.car.x - cam.position.x, u.car.z - cam.position.z)); }
    if (c.b.gaz) { c.gas = this.held || this.thr > .3 ? 1 : 0; this.box.children[5].firstChild.firstChild.style.transform = `scaleX(${clamp(c.t / c.d, 0, 1)})`; } c.t += c.b.gaz && !c.gas ? 0 : dt; const E = c.b.ev; while (E && E[c.ev] && c.t >= E[c.ev][0]) E[c.ev++][1](c.S); if (c.b.tap) { this.bar(c, dt); return; } if (c.t >= c.d && !c.b.ask) this.step();
  },
  // od jakiej wysokości liczy się ujęcie: ziemia w środku scenki albo pod postacią (on)
  floor(c) { const a = c.b.on && c.p.A[c.b.on]; return a ? World.ground(a.x, a.z) : World.ground(...c.p.o); },
  // kamera ujęcia: cam = [skąd, dokąd], look = na co (też może jechać); wysokość liczona od ziemi w środku scenki
  shoot() { const c = this.cut, b = c.b, k = sstep(0, 1, clamp(c.t / c.d, 0, 1)), y0 = this.floor(c), at = l => { const [a, z] = Array.isArray(l[0]) ? l : [l, l], x = i => lerp(a[i], z[i], k), q = c.F(x(0), x(2)); return V3(q[0], y0 + x(1), q[1]); }; if (b.cam) { const p = at(b.cam); p.y = Math.max(p.y, World.ground(p.x, p.z) + .25); cam.position.copy(p); cam.lookAt(at(b.look)); cam.fov = b.fov || 45; cam.updateProjectionMatrix(); } },
  // doświetlenie twarzy: lampka z kabiny, bo i tak jest w grze (nowe światło = nowe shadery i przycinka)
  light() { const l = Lt.cab, b = this.cut.b; if (!b.cam) return; const a = Array.isArray(b.look[0]) ? lerp3(b.look, sstep(0, 1, clamp(this.cut.t / this.cut.d, 0, 1))) : b.look, q = this.cut.F(a[0], a[2]), y0 = this.floor(this.cut), p = V3(q[0], y0 + a[1] + .7, q[1]), d = cam.position.distanceTo(p); p.lerp(cam.position, Math.min(.9, 1.7 / d)); l.position.copy(p); l.distance = b.far || 7; l.color.setHex(0xffe4d0); l.intensity = TIMES[cfg.time].lamp ? (b.far ? 26 : 5) * (b.noc ?? 1) : b.lum ?? this.cut.p.lum ?? 0; },
  // ludzie siedzą na miejscu, zanim gracz ruszy misję (live w misje.js); blask ogniska bierze lampkę płomienia, bo nowe światło = nowe shadery
  SIT: -.38, live(dt) {
    for (const m of MISJE) { const p = m.steps[0]; if (!p.live) continue; const on = !this.cut && !this.at(m) && Math.hypot(cam.position.x - p.o[0], cam.position.z - p.o[1]) < 130; if (on !== !!p.on && !(this.cut && this.cut.p === p)) { p.on = on; p.set.visible = on; const F = this.frame(p); if (on && p.reset) p.reset(); for (const k in p.A) { const a = p.A[k], r = p.cast[k]; a.y0 = undefined; if (on && r.sit) { a.sit = true; a.up = this.SIT; a.pose(r.pose, true).at(...F(r.p[0], r.p[1]), p.yaw + r.p[2]); } else a.hide(); } } if (p.on) { for (const k in p.A) p.A[k].tick(dt); p.fire(dt); } }
  },
  glow() { let p = null; for (const m of MISJE) if (m.steps[0].live && (m.steps[0].on || this.cut?.p === m.steps[0] && !this.cut.b.room)) p = m.steps[0]; const L = Lt.flame; if (!p || me.flame > 0 || Story.cars.some(u => u.lit)) return; if (L.blue) { L.blue = 0; L.color.setHex(0xffa040); L.distance = 8; } if (Cop.units.some(u => u.lit)) return; L.position.set(p.o[0], World.ground(...p.o) + .8, p.o[1]); L.intensity = (TIMES[cfg.time].lamp ? 16 : 5) * (1 + .18 * Math.sin(T0 * 13) + .12 * Math.sin(T0 * 31)); },
  end() {
    const c = this.cut; if (!c) return; this.cut = null; Lt.cab.distance = c.ld; Lt.cab.color.setHex(0xffa468); for (const k in c.p.A) c.p.A[k].hide(); for (const u of this.cars) { u.m.root.visible = false; u.ph = 0; u.lit = 0; } this.cars = []; if (c.p.off) c.p.off(); if (c.p.set) c.p.set.visible = false; document.body.classList.remove('cut'); this.box.hidden = true; this.box.classList.remove('dark'); camMode = c.cam; Cine.p = null; cs.p.y = 0; acts = {}; if (c.p.done) { c.p.done(); return; } this.finish(c.q.m, c.q.i);
  },
  // krok misji zaliczony: następny cel albo nagroda
  finish(m, i) {
    const re = this.re?.m === m; this.gt = 9; Gps.path = null; if (re && !m.steps[i + 1]) { this.re = null; UI.toast(`Misja „${m.name}” przejechana jeszcze raz. Kasa była za pierwszym razem.`, 6000); if (Snd.ac) Snd.gong(); return; } this.mark1(m, i + 1); if (m.steps[i + 1]) { UI.toast('Nowy cel: ' + m.steps[i + 1].goal + '. Jedź fioletową linią.', 6000); } else { Gar.gain(Lvl.XP.misja); if (m.gift) { this.save(); Szafa.add(m.gift[0], m.gift[1]); if (m.pay) this.gain(m.pay); UI.toast(`Misja „${m.name}” zaliczona! ${m.pay ? `+${m.pay.toLocaleString('pl')} zł. ` : ''}W szafie masz nową rzecz: ${m.gift[2]}.`, 7000); } else this.pay(m.pay, 'Misja „' + m.name + '” zaliczona!'); if (Snd.ac) Snd.gong(); }
  }
};
