// POLICJA: radiowozy objeżdżają wszystkie główne drogi gminy. Trasa zależy tylko od zegara, więc wszyscy widzą je w tym samym
// miejscu bez wysyłania czegokolwiek. Gdy radiowóz zobaczy drift, prowadzi go gra kierowcy, którego goni, a reszta dostaje pozycję z sieci
const Cop = {
  UNITS: ['kia', 't4', 'kia'], SEED: [0, 8, 40], // każdy krąży po wszystkich głównych drogach własną trasą; ta trójka jest sprawdzona: jedzie gładko i nigdy jeden w drugim
  SEE: 140, LOST: 14, FAR: 1000, FINE: [500, 3], CAUGHT: [1500, 5], units: [], pol: { m: 0, k: 0, z: 0, p: 0, r: 0, l: 0, w: 0 },
  // punkty karne: co KMAX wchodzi kolejny stopień cwela (jedna duża litera więcej, cały drukowany jest różowy), a licznik idzie od zera. Ucieczki: po 25, 30 i 40 wchodzi kolejna ranga i licznik też wraca do zera
  KMAX: 25, UP: [25, 30, 40], RANG: ['', 'szybki', 'boluś', 'przechuj'], CW: ['', 'cwel', 'Cwel', 'CWel', 'CWEl', 'CWEL'], PINK: '#ff62b8', cd: 0, dr: 0, px: 0, pz: 0, sendT: 0,
  // ---------- mandaty, punkty karne i rangi: na urządzeniu, a po zalogowaniu także na koncie
  clean(s) { const p = {}; for (const k in this.pol) p[k] = clamp(Math.round(+(s || {})[k]) || 0, 0, 1e7); if (!p.w) { p.w = 1; p.p = Math.min(24, Math.floor(p.p / 10)); } /* dawniej jedna ucieczka dawała 10–50 pkt */ if (p.k >= this.KMAX) p.k = 0; p.r = Math.min(p.r, 5); p.l = p.r ? 0 : Math.min(p.l, 3); return p; },
  load() { Object.assign(this.pol, this.clean(store('pol'))); },
  setPol(s) { const p = this.pol, was = p.r + '.' + p.l; Object.assign(p, this.clean(s)); this.save(); if (Net.live && was !== p.r + '.' + p.l) Net.send({ t: 'cfg', c: pubCfg() }); },
  // dwa urządzenia: b = ostatni wspólny stan, m = tutaj, s = na serwerze. Mandaty się sumują, a rangę daje urządzenie, które ją zmieniło
  mix(b, m, s) {
    if (!s || !m) return m || s; const J = JSON.stringify; m = this.clean(m); s = this.clean(s); const old = b; b = this.clean(b); if (old && J(m) === J(b)) return s; if (old && J(s) === J(b)) return m;
    const sum = k => Math.max(0, s[k] + m[k] - b[k]), rk = q => q.r + '.' + q.l, all = q => q.r * this.KMAX + q.k + q.p + this.UP.slice(0, q.l).reduce((a, n) => a + n, 0); let o;
    if (old && rk(m) === rk(b) && rk(s) === rk(b)) o = { ...s, k: Math.min(sum('k'), this.KMAX - 1), p: s.r || s.l < 3 ? Math.min(sum('p'), (s.r ? this.UP[0] : this.UP[s.l]) - 1) : sum('p') };
    else o = old ? rk(s) !== rk(b) ? s : m : all(m) > all(s) ? m : s; /* bez wspólnego stanu: to, na którym więcej się działo */
    return { ...o, m: sum('m'), z: sum('z') };
  },
  init() {
    this.load();
    const c = { nick: 'Policja', car: 'f34', eng: 'n54', diff: 'weld', tyre: 'win', paint: 'titan', rims: 'org', gruz: 0, plate: 'HPD 997' };
    const paths = this.SEED.map(s => this.loop(this.tour(s))); this.path = paths[0]; this.lap = Math.max(...paths.map(P => P.A[P.n])); this.units = this.UNITS.map((kind, i) => { const D = CopCar.SP[kind], u = { i, cfg: c, kind, len: D.len, car: this.mkCar(c, D.geo), buf: [], own: null, net: 0, off: 0, sh: 0, path: paths[i] }; u.car.place(...this.at(u, Date.now()).slice(0, 2), 0); u.car.sinfo = [{}, {}, {}, {}]; u.m = CopCar.build(kind, c, tex); u.m.root.visible = false; scene.add(u.m.root); u.tag = this.label(); scene.add(u.tag); return u; });
    const b = this.box = document.createElement('div'); b.id = 'cop'; b.hidden = true; b.innerHTML = '<b>Policja</b><p></p><div><button type="button" id="copy"></button><button type="button" id="copn"></button></div>'; $('hud').append(b);
    for (const [id, ok] of [['copy', true], ['copn', false]]) $(id).onpointerdown = e => { e.preventDefault(); e.stopPropagation(); this.ans(ok); }; const h = this.hud = document.createElement('div'); h.id = 'cops'; $('hud').append(h); const n = this.cnt = document.createElement('div'); n.id = 'polc'; $('gta').append(n); this.count();
  },
  // sieć głównych dróg: punkty X, Z i sąsiedzi E
  roads0() {
    const X = [], Z = [], E = [], ids = new Map(), nd = (x, z) => { const k = Math.round(x * 2) + '_' + Math.round(z * 2); let i = ids.get(k); if (i === undefined) { ids.set(k, i = X.length); X.push(x); Z.push(z); E.push([]); } return i; }, link = (a, b) => { if (a !== b && !E[a].includes(b)) { E[a].push(b); E[b].push(a); } };
    const A = []; for (const r of CHMIELNIK.roads) if (r.c < 3) { let p = -1; for (let k = 0; k < r.p.length; k += 2) { const n = nd(r.p[k] / 10, r.p[k + 1] / 10); if (p >= 0 && p !== n) { if (r.c === 0) link(p, n); const l = Math.hypot(X[p] - X[n], Z[p] - Z[n]) * [1, 1, 1.8][r.c]; (A[p] ||= []).push([n, l]); (A[n] ||= []).push([p, l]); } p = n; } }
    // kawałki głównych dróg, które się nie stykają, łączy najkrótszy zwykły asfalt (bez polnych)
    const main = E.flatMap((e, i) => e.length ? [i] : []); let C; for (let g = 0; g < 20; g++) {
      C = new Set([main[0]]); const q = [main[0]]; while (q.length) for (const j of E[q.pop()]) if (!C.has(j)) { C.add(j); q.push(j); } const rest = main.filter(i => !C.has(i)); if (!rest.length) break;
      let b = null, bd = 36; for (const i of C) for (const j of rest) { const d = (X[i] - X[j]) ** 2 + (Z[i] - Z[j]) ** 2; if (d < bd) { bd = d; b = [i, j]; } } if (b) { link(...b); continue; }
      const D = new Map([...C].map(i => [i, 0])), F = new Map(), Q = [[...C]], w = 25; let hit = -1; for (let k = 0; k < Q.length && hit < 0; k++) { const l = Q[k] || []; for (let m = 0; m < l.length; m++) { const i = l[m]; if ((D.get(i) / w | 0) !== k) continue; if (E[i].length && !C.has(i)) { hit = i; break; } for (const [j, d] of A[i] || []) { const t = D.get(i) + d; if (t < (D.get(j) ?? 1e9)) { D.set(j, t); F.set(j, i); (Q[t / w | 0] ||= []).push(j); } } } }
      if (hit < 0) break; for (let i = hit; F.has(i); i = F.get(i)) link(i, F.get(i));
    }
    E.forEach((e, i) => { if (!C.has(i)) e.length = 0; });
    return { X, Z, E };
  },
  // ---------- trasa patrolu: jedna pętla po wszystkich głównych drogach gminy, każdą w obie strony. Zawraca tylko tam, gdzie droga się kończy.
  // seed miesza kolejność skrętów na skrzyżowaniach, więc każdy radiowóz ma inną trasę
  tour(seed = 0) {
    const { X, Z, E } = this.net0 ||= this.roads0();
    // na każdym skrzyżowaniu: skąd wjechał → dokąd jedzie. Szukamy układu, z którego wychodzi jedna pętla
    let rs = seed * 7919; const mix = e => { e = [...e]; if (seed && e.length > 2) for (let i = e.length - 1; i > 0; i--) { rs = (rs * 48271 + 11) % 2147483647; const j = rs % (i + 1); [e[i], e[j]] = [e[j], e[i]]; } return e; };
    const N = E.map(o => { const e = mix(o); return new Map(e.map((a, i) => [a, e[(i + 1) % e.length]])); }), J = E.flatMap((e, i) => e.length > 2 ? [i] : []);
    const loops = () => { const id = new Map(); let n = 0; for (let a = 0; a < X.length; a++) for (const b of E[a]) { if (id.has(a * 1e5 + b)) continue; let p = a, q = b; do { id.set(p * 1e5 + q, n); const w = N[q].get(p); p = q; q = w; } while (p !== a || q !== b); n++; } return { n, id }; }, back = () => J.reduce((s, i) => s + E[i].filter(a => N[i].get(a) === a).length, 0);
    for (let g = 0; g < 40; g++) { const L = loops(); if (L.n < 2) break; let best = null; for (const i of J) for (const a of E[i]) for (const b of E[i]) if (a < b && L.id.get(a * 1e5 + i) !== L.id.get(b * 1e5 + i)) { const u = N[i].get(a), v = N[i].get(b), c = (v === a) + (u === b) - (u === a) - (v === b); if (!best || c < best[0]) best = [c, i, a, b, u, v]; } if (!best) break; const [, i, a, b, u, v] = best; N[i].set(a, v); N[i].set(b, u); }
    const T1 = []; let p = E.findIndex(e => e.length === 1), q = E[p][0]; const a0 = p, b0 = q; do { T1.push([X[p], Z[p]]); const w = N[q].get(p); p = q; q = w; } while (p !== a0 || q !== b0); this.uturns = back(); return T1;
  },
  loop(p) {
    // środek drogi co 5 m, pas po prawej; ostre skrzyżowania zaokrągla łuk
    const D = 5, W = 2.05, n0 = p.length, dir = i => { const a = p[i], b = p[(i + 1) % n0], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l, l]; }, G = p.map((_, i) => dir(i)); let L = [], c = 0;
    const turn = i => { const a = G[(i + n0 - 1) % n0], b = G[i]; return Math.atan2(a[0] * b[1] - a[1] * b[0], a[0] * b[0] + a[1] * b[1]); }, cut = p.map((_, i) => { const t = Math.abs(turn(i)); return t > .6 && t < 2.7 ? Math.min(7, G[i][2] * .45, G[(i + n0 - 1) % n0][2] * .45) : 0; });
    for (let i = 0; i < n0; i++) {
      const [ux, uz, l] = G[i], k = cut[i], e = l - cut[(i + 1) % n0], at = s => [p[i][0] + ux * s - uz * W, p[i][1] + uz * s + ux * W];
      if (k) { const h = G[(i + n0 - 1) % n0], A = [p[i][0] - h[0] * k - h[1] * W, p[i][1] - h[1] * k + h[0] * W], B = at(k), d = h[0] * uz - h[1] * ux, s = d ? ((B[0] - A[0]) * uz - (B[1] - A[1]) * ux) / d : 0, M = [A[0] + h[0] * s, A[1] + h[1] * s]; for (const t of [0, .25, .5, .75]) L.push([0, 1].map(j => A[j] * (1 - t) ** 2 + 2 * M[j] * t * (1 - t) + B[j] * t * t)); c = 0; }
      else if (Math.abs(turn(i)) >= 2.7) { /* koniec drogi: zawraca łukiem */ const h = G[(i + n0 - 1) % n0]; for (let j = 0; j < 7; j++) { const t = j / 7 * Math.PI, u = Math.cos(t) * W, v = Math.sin(t) * W * 1.3; L.push([p[i][0] - h[1] * u + h[0] * v, p[i][1] + h[0] * u + h[1] * v]); } c = 0; }
      for (c = Math.max(c, 0); c + k < e; c += D) L.push(at(k + c)); c -= e - k;
    }
    L = L.filter((q, i) => { const a = L[(i + 1) % L.length]; return Math.hypot(a[0] - q[0], a[1] - q[1]) > .6; }); const n = L.length; for (let k = 0; k < 3; k++) L = L.map((q, i) => { const a = L[(i + n - 1) % n], b = L[(i + 1) % n]; return [(a[0] + 2 * q[0] + b[0]) / 4, (a[1] + 2 * q[1] + b[1]) / 4]; });
    const Y = L.map((_, i) => { const a = L[(i + n - 1) % n], b = L[(i + 1) % n]; return Math.atan2(-(b[1] - a[1]), b[0] - a[0]); }), S = L.map((q, i) => { const b = L[(i + 1) % n]; return Math.max(Math.hypot(b[0] - q[0], b[1] - q[1]), .2); });
    const V = L.map((_, i) => clamp(Math.sqrt(2.6 / (Math.abs(this.wrap(Y[(i + 1) % n] - Y[i])) / S[i] + 1e-4)), 2.2, 15)); for (let k = 0; k < 2 * n; k++) { const i = k % n, j = (i + 1) % n; V[j] = Math.min(V[j], Math.sqrt(V[i] ** 2 + 3.6 * S[i])); } for (let k = 2 * n; k > 0; k--) { const j = k % n, i = (j + n - 1) % n; V[i] = Math.min(V[i], Math.sqrt(V[j] ** 2 + 4.4 * S[i])); }
    const A = [0]; for (let i = 0; i < n; i++) A.push(A[i] + 2 * S[i] / (V[i] + V[(i + 1) % n])); return { L, Y, V, A, n };
  },
  wrap: a => Math.atan2(Math.sin(a), Math.cos(a)),
  at(u, ms) { const P = u.path, q = P.A[P.n] / this.lap, t = (ms / 1000 / this.lap + u.i / this.UNITS.length) % 1 * P.A[P.n]; let a = 0, b = P.n; while (b - a > 1) { const m = a + b >> 1; if (P.A[m] <= t) a = m; else b = m; } const k = (t - P.A[a]) / (P.A[a + 1] - P.A[a]), j = (a + 1) % P.n, dy = this.wrap(P.Y[j] - P.Y[a]); return [lerp(P.L[a][0], P.L[j][0], k), lerp(P.L[a][1], P.L[j][1], k), P.Y[a] + dy * k, lerp(P.V[a], P.V[j], k) * q, dy / (P.A[a + 1] - P.A[a]) * q]; },
  // jeździ jak dotąd, ale wymiary do zderzeń i rozstaw kół są od Kii albo T4 (osobny plik: cop-model.js)
  mkCar(c, geo) { const old = CARS.f34; CARS.f34 = { ...old, ...geo }; try { return new Car(c); } finally { CARS.f34 = old; } },
  label() { const t = canvasTex(512, 96, (g, w) => { g.font = '700 50px Bahnschrift,Arial'; g.fillStyle = 'rgba(11,63,158,.85)'; g.beginPath(); g.roundRect(120, 8, w - 240, 78, 14); g.fill(); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('Bagiety', w / 2, 50); }), s = new T.Sprite(new T.SpriteMaterial({ map: t, depthTest: false, transparent: true, fog: false, sizeAttenuation: false, toneMapped: false })); s.scale.set(.19, .0356, 1); s.renderOrder = 9; s.visible = false; return s; },
  // na mapkach: niebieska strzałka, w pościgu miga
  dots(f) { for (const u of this.units) f(u.car.x, u.car.z, u.car.yaw, u.ph > 0 && u.ph < 4); },
  // znaczek radiowozu na mapie: zawsze prosto (up = obrót mapy), strzałka pokazuje, dokąd jedzie, a w pościgu mruga
  icon(g, x, y, a, on, r, up = 0) {
    const t = performance.now() % 500 < 250; g.save(); g.translate(x, y); g.save(); g.rotate(-a); g.beginPath(); g.moveTo(r * 1.75, 0); g.lineTo(r * .75, -r * .72); g.lineTo(r * .75, r * .72); g.closePath(); g.fillStyle = '#0b3f9e'; g.strokeStyle = '#fff'; g.lineWidth = r * .3; g.lineJoin = 'round'; g.stroke(); g.fill(); g.restore(); g.rotate(-up);
    g.beginPath(); g.arc(0, 0, r, 0, 7); g.fillStyle = on && t ? '#c3161c' : '#0b3f9e'; g.fill(); g.lineWidth = r * .17; g.strokeStyle = '#fff'; g.stroke();
    g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-r * .38, -r * .22); g.lineTo(r * .38, -r * .22); g.lineTo(r * .62, r * .16); g.lineTo(r * .62, r * .5); g.lineTo(-r * .62, r * .5); g.lineTo(-r * .62, r * .16); g.closePath(); g.fill();
    g.fillStyle = on && t ? '#fff' : '#ff4a4a'; g.fillRect(-r * .36, -r * .52, r * .34, r * .22); g.fillStyle = on && !t ? '#fff' : '#5cc3ff'; g.fillRect(r * .02, -r * .52, r * .34, r * .22); g.restore();
  },
  // odliczanie 3, 2, 1 nad autem, które właśnie łapią; widzą je wszyscy
  num(u) {
    const n = u.own ? u.own.ph === 'flee' && u.own.low > 0 ? Math.max(1, Math.ceil(3 - u.own.low)) : 0 : u.net ? u.cn || 0 : 0, c = u.own ? me : others.get(u.by)?.car, on = !!(n && c); u.cn = n; if (!u.ns) { if (!on) return; u.ns = new T.Sprite(new T.SpriteMaterial({ map: this.dig()[n], depthTest: false, transparent: true, fog: false, sizeAttenuation: false, toneMapped: false })); u.ns.scale.set(.11, .11, 1); u.ns.renderOrder = 10; scene.add(u.ns); }
    u.ns.visible = on; if (on) { u.ns.material.map = this.dig()[n]; u.ns.position.set(c.x, c.y + 2.35, c.z); }
  },
  dig() { return this.dg ||= [0, 1, 2, 3].map(n => canvasTex(128, 128, g => { g.fillStyle = '#b3171c'; g.beginPath(); g.arc(64, 64, 58, 0, 7); g.fill(); g.lineWidth = 7; g.strokeStyle = '#fff'; g.stroke(); g.fillStyle = '#fff'; g.font = '700 88px Bahnschrift,Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(n, 64, 70); })); },
  // ---------- co klatkę
  get mine() { return this.units.find(u => u.own && u.own.ph !== 'leave'); },
  tick(dt) {
    const now = performance.now(); if (this.jump()) { const u = this.mine; if (u) this.leave(u, 'Radiowóz odpuszcza, bo auto zniknęło z drogi.'); }
    for (const u of this.units) {
      if (u.own) this.ai(u, u.own, dt); else if (!u.net || now - u.net > 2500) { if (u.net) { u.net = 0; u.ph = 0; } this.patrol(u, dt); }
      const d = Math.hypot(u.car.x - cam.position.x, u.car.z - cam.position.z), vis = d < 520 || u.own && d < 700;
      if (vis) { updOther(u, dt, 0); u.tag.visible = false; /* bez napisu nad autem: za łatwo było je wypatrzyć */ if (d < 200) FX.smash(u.car, World.plow(u.car)); this.bump(u); } else { const b = u.buf[u.buf.length - 1]; if (b) { u.car.x = b.v[1]; u.car.z = b.v[2]; u.car.yaw = b.v[3]; } u.car.cx = undefined; u.m.root.visible = u.tag.visible = false; }
      this.flash(u, now, vis, d); this.num(u);
    }
    this.spot(dt, now); if ((this.sendT += dt) > .1) { this.sendT = 0; if (Net.live) for (const u of this.units) if (u.own) this.post(u); } this.show();
  },
  jump() { const j = Math.hypot(me.x - this.px, me.z - this.pz) > 30; this.px = me.x; this.pz = me.z; return j; },
  put(u, x, z, yaw, v, r, steer, brk, kx = 0, kz = 0) { const c = Math.cos(yaw), s = Math.sin(yaw), G = (a, b) => World.ground(x + a * c + b * s, z - a * s + b * c), now = performance.now(); u.off = -135; u.loc = true; const near = Math.abs(x - cam.position.x) + Math.abs(z - cam.position.z) < 740; u.buf = [{ t: now, v: [now, x, z, yaw, v * c + kx, -v * s + kz, r, steer, 1300 + (v * 95) % 2600, brk ? 0 : .35, v / TR, near ? Math.atan((G(1.4, 0) - G(-1.4, 0)) / 2.8) : 0, near ? -Math.atan((G(0, .77) - G(0, -.77)) / 1.54) : 0, (brk ? 1 : 0) | (now < (u.horn || 0) ? 128 : 0)] }]; },
  patrol(u, dt) {
    let [x, z, yaw, v, r] = this.at(u, Date.now()), t = 0; const c = Math.cos(yaw), s = Math.sin(yaw); if (Math.abs(x - me.x) + Math.abs(z - me.z) < 700 || others.size) for (const q of [me, ...[...others.values()].map(o => o.car)]) { const dx = q.x - x, dz = q.z - z, f = dx * c - dz * s, w = dx * s + dz * c; if (f > -5 && f < 38 && Math.abs(w) < 2.7) t = w > -.4 ? w - 2.9 : w + 2.9; }
    u.sh += (t - u.sh) * Math.min(1, dt * 2.2); u.last = yaw; this.put(u, x + s * u.sh, z + c * u.sh, yaw, v, r, clamp(r * 2.8 / Math.max(v, 2), -.6, .6), 0); u.ph = 0;
  },
  // zderzenie z radiowozem: przepycha moje auto, a jego odrzut liczy ten, kto go prowadzi
  bump(u) { if (ghost > 0 || !playing) { u.car.cx = undefined; return; } const vx = u.car.vx, vz = u.car.vz, j = me.collideCar(u.car, false); u.car.vx = vx; u.car.vz = vz;
    // blachy się nie przenikają: radiowóz odsuwa się bardziej, ja mniej
    if (u.own) {
      const o = u.own, q = o.lean ? .45 : .2, off = (nx, nz, p) => { me.x += nx * p * q; me.z += nz * p * q; u.car.x -= nx * p * (1 - q); u.car.z -= nz * p * (1 - q); };
      if (Math.cos(u.car.yaw - me.yaw) > .8) { const c = Math.cos(me.yaw), s = Math.sin(me.yaw), dx = u.car.x - me.x, dz = u.car.z - me.z, f = dx * c - dz * s, l = dx * s + dz * c, pl = .92 + u.car.spec.w - Math.abs(l), pf = 2.22 + u.len / 2 - Math.abs(f); if (pl > 0 && pf > 0) { if (pl < pf) { const g = -(Math.sign(l) || 1); off(s * g, c * g, pl); } else { const g = -(Math.sign(f) || 1); off(c * g, -s * g, pf); } } }
      else for (let k = 0; k < 3; k++) { const h = me.touchCar(u.car); if (!h) break; off(h.nx, h.nz, h.R - h.d); }
      o.x = u.car.x; o.z = u.car.z;
    }
    if (!j) return; if (u.own) { u.own.kx += clamp(j.x / u.car.m, -6, 6); u.own.kz += clamp(j.z / u.car.m, -6, 6); u.own.v *= u.own.ram ? .985 : .8; } else if (!u.net && j.f > 2 && !this.mine) this.start(u, 'Uderzenie w radiowóz! Zatrzymaj się.'); },
  // widzi, jeśli blisko i nie zasłania dom ani górka
  sight(x, z, max) { const d = Math.hypot(me.x - x, me.z - z); if (d > max) return false; const n = Math.ceil(d / 5), y0 = World.ground(x, z) + 1.3, y1 = me.y + 1.1; for (let i = 1; i < n; i++) { const k = i / n, X = lerp(x, me.x, k), Z = lerp(z, me.z, k); if (World.inBld(X, Z, 0) || i % 4 === 0 && World.ground(X, Z) > lerp(y0, y1, k) + .5) return false; } return true; },
  spot(dt, now) {
    const a = Math.abs(me.driftAngle()), on = playing && !Pan.run && ghost <= 0 && !me.wreck && !me.tum && a > 12 && a < 150 && me.speed > 3.5; this.dr = on ? Math.min(this.dr + dt, 1.4) : Math.max(0, this.dr - dt * .5); if (this.dr < .5 || now < this.cd || this.mine) return; // przerzut z boku na bok nie kasuje driftu
    for (const u of this.units) { if (u.own && u.own.ph !== 'leave' || u.net && u.ph !== 4) continue; /* wracający na trasę też patrzy */ if (Math.hypot(u.car.x - me.x, u.car.z - me.z) < this.SEE && this.sight(u.car.x, u.car.z, this.SEE)) { this.start(u, 'Policja widzi drift! Zatrzymaj się.'); return; } }
  },
  start(u, t) { if (Race.run || Duel.run) return; /* w wyścigu z misji i w pojedynku policja nie przeszkadza */ const c = u.car; u.net = 0; u.own = { k: Date.now(), ph: 'stop', t: 0, x: c.x, z: c.z, yaw: c.yaw, v: Math.max(c.local().u, 0), kx: 0, kz: 0, see: true, un: 0, sT: 0, at: [me.x, me.z], low: 0, rT: 9, st: 0, ch: 0, hk: 0, hT: 0 }; u.horn = performance.now() + 380; UI.toast(t, 4000); this.tell('stop'); this.post(u); },
  // ---------- prowadzenie radiowozu w pościgu
  ai(u, o, dt) {
    o.t += dt; const d = Math.hypot(me.x - o.x, me.z - o.z); if ((o.sT -= dt) <= 0) { o.sT = .25; o.see = this.sight(o.x, o.z, 320); } if (o.see) o.un = 0; else if (o.ph !== 'flee' || o.t > 6) o.un += dt; if (o.see || o.un < 7) o.at = [me.x, me.z]; /* przez chwilę wie jeszcze, gdzie skręciłeś */ if (!playing) o.idle = (o.idle || 0) + dt; else o.idle = 0; const slow = me.speed < 1.6;
    if (o.ph !== 'leave' && o.idle > 20) { this.leave(u); }
    if (o.ph === 'stop') { o.low = d < 13 && slow && o.v < 3 ? o.low + dt : 0; if (o.low > .5) this.talk(u); else if (o.t > 4.5 && me.speed > 8 || o.t > 9 && me.speed > 2.5 || d > 260 || o.un > 7) this.flee(u, 'Nie zatrzymujesz się? No to pościg!'); else if (o.t > 60) this.leave(u); }
    else if (o.ph === 'talk') { if (d > 24 || me.speed > 9) this.flee(u, 'Uciekasz! Zgub policję.'); else if (o.t > 60) this.ans(true); }
    else if (o.ph === 'flee') { o.ch += dt; o.low = d < 11 && me.speed < (o.low > 0 ? 3.6 : 2.2) ? o.low + dt : 0; if (o.low > 3) { this.leave(u); fix(); toStart(); this.fine(this.CAUGHT, 'Złapali Cię! Wracasz na start.'); } else if (d > this.FAR || o.un > this.LOST && d > 30) this.gone(u, o); }
    else { const p = this.at(u, Date.now()); if (Math.hypot(p[0] - o.x, p[1] - o.z) < 9 || o.t > 25 && d > 420 || o.t > 150) { this.free(u); return this.patrol(u, dt); } }
    if (o.ph === 'talk' || o.ph === 'flee' && o.t < 1.2) this.drive(o, dt, me.x, me.z, 0); else if (o.ph === 'leave') { const p = this.at(u, Date.now()); this.go(o, dt, p[0], p[1], 21, 0); }
    // sygnał: koguty, syrena, klakson i postój na swoim pasie; do kierowcy podjeżdża spokojnie dopiero, gdy ten stanie
    else if (o.ph === 'stop' && !slow) { const p = this.at(u, Date.now() + 1500); this.drive(o, dt, p[0], p[1], 0, 4.5); }
    else {
      // tyle, żeby zawsze zdążyć wyhamować za autem: jego prędkość w moją stronę plus zapas z odległości
      const near = o.see && d < 45, va = (me.vx * (me.x - o.x) + me.vz * (me.z - o.z)) / Math.max(d, 1), safe = Math.max(0, d > 8 ? va + Math.sqrt(6 * (d - 8)) : va - 2), vm = o.ph === 'stop' ? 9 : 35;
      const ram = o.ph === 'flee' && o.t > 4 && near && this.horns(u, o, d, dt); o.ram = ram; if (ram) this.shove(o, dt); else if (near) { const w = va < -3 ? 3.8 : 0; /* z naprzeciwka: hamuje i trzyma się swojej prawej */ this.drive(o, dt, me.x + Math.sin(o.yaw) * w, me.z + Math.cos(o.yaw) * w, Math.min(vm, safe)); } else this.go(o, dt, o.at[0], o.at[1], o.see ? Math.min(vm, safe) : vm, 6);
    }
    this.put(u, o.x, o.z, o.yaw, o.v, o.r, o.steer, o.brk, o.kx, o.kz); u.ph = { stop: 1, talk: 2, flee: 3, leave: 4 }[o.ph];
  },
  // wolny albo wygłupiający się kierowca: trzy klaksony co sekundę, po trzecim spychanie stałą prędkością, coraz odrobinę wolniej
  horns(u, o, d, dt) {
    if (d > (o.push ? 18 : 15) || me.speed > 15 || o.low > 0) { o.push = o.lean = false; o.sd = 0; o.hk = 0; o.hT = 0; return false; } if (o.push) { o.pv = Math.max(o.pv - dt * .25, 3); return true; }
    if ((o.hT -= dt) <= 0) { o.hT = 1; u.horn = performance.now() + 380; if (++o.hk >= 3) { o.push = true; o.pv = Math.max(me.speed + 2.5, 5); UI.toast('Policja spycha Cię z drogi!', 2500); } } return !!o.push;
  },
  // spychanie: podjeżdża od środka drogi do tylnego boku, a potem opiera się o auto i kładzie je w stronę rowu
  shove(o, dt) {
    const e = 1, D = (x, z) => World.info(x, z, this.io ||= {}).dRoad, c = Math.cos(me.yaw), s = Math.sin(me.yaw), out = (D(me.x + s * e, me.z + c * e) - D(me.x - s * e, me.z - c * e)); if (!o.sd || Math.abs(out) > .6 && !o.lean) o.sd = Math.sign(out) || 1;
    const w = o.sd, dx = o.x - me.x, dz = o.z - me.z, f = dx * c - dz * s, l = (dx * s + dz * c) * w, at = (a, b) => [me.x + a * c + b * w * s + me.vx * .3, me.z - a * s + b * w * c + me.vz * .3]; if (f > -4 && l < -1.5) o.lean = true; if (f < -5.4 || l > 0) o.lean = false;
    const [x, z] = o.lean ? at(3, -.5) : at(f < -5 ? -2 : 1, -2.15); this.drive(o, dt, x, z, Math.max(o.pv, f < -3.2 ? Math.min(me.speed + 1.8, o.pv + 1.5) : 0));
    if (o.lean && l > -2.4 && Math.abs(f) < 4.4 && me.speed > 1) { const a = 5.2 * dt * w; me.vx += s * a; me.vz += c * a; me.r += w * dt * .5 * Math.sign(f || -1); o.v *= 1 - dt * .12;
      // tarcie blacha o blachę: co sekundę kilka procent stanu auta i małe wgniecenie od strony radiowozu
      if ((o.dm = (o.dm || 0) + dt) > 1) { o.dm = 0; const p = [rd(clamp(f * .5, -1.9, 1.9)), rd(-w * .86), 2]; me.hp = Math.max(0, me.hp - 3); me.ruin(); CarModel.dent(model, ...p); Net.send({ t: 'dent', p }); if (Snd.ac) Snd.hit(1.6); }
    }
  },
  // po drogach, tą samą nawigacją co telefon
  go(o, dt, x, z, vm, stop) {
    if ((o.rT += dt) > 1.6 || !o.path) { o.rT = 0; o.path = Gps.route(o.x, o.z, x, z) || [[o.x, o.z], [x, z]]; o.pi = 0; } const P = o.path, L = clamp(o.v * .75, 7, 24); while (o.pi < P.length - 1 && Math.hypot(P[o.pi][0] - o.x, P[o.pi][1] - o.z) < L) o.pi++; const e = Math.hypot(x - o.x, z - o.z), p = P[o.pi], a = P[Math.max(o.pi - 1, 0)], dx = p[0] - a[0], dz = p[1] - a[1], l = Math.hypot(dx, dz) || 1, D = Math.hypot(p[0] - o.x, p[1] - o.z), b = clamp((D - L) / l, 0, 1);
    this.drive(o, dt, p[0] - dx * b, p[1] - dz * b, stop && e < stop + 40 ? Math.min(vm, Math.sqrt(9 * Math.max(e - stop, 0))) : vm);
  },
  TOP: 110 / 3.6, // szybciej policja nie jedzie
  // rozpędza się jak zwykły radiowóz na śniegu: do 60 km/h ok. 7 s, do 110 km/h ok. 18 s
  drive(o, dt, x, z, want, br = 8) {
    want = Math.min(want, this.TOP);
    const dx = x - o.x, dz = z - o.z, L = Math.max(Math.hypot(dx, dz), 3), a = this.wrap(Math.atan2(-dz, dx) - o.yaw), k = clamp(Math.abs(a) > 1.57 ? Math.sign(a) * .2 : 2 * Math.sin(a) / L, -.2, .2), v0 = o.v, vt = Math.min(want, Math.sqrt(6.8 / (Math.abs(k) + .002)));
    o.v += clamp(vt - o.v, -br * dt, (o.ram ? 4.8 : 2.8 * Math.max(1 - o.v / 45, .1)) * dt); o.brk = vt < v0 - .4 || want < .5; if (want < .1 && o.v < .2) o.v = 0; o.r = o.v * k; o.yaw += o.r * dt; o.steer = Math.atan(k * 2.8); const c = Math.cos(o.yaw), s = Math.sin(o.yaw), q = Math.exp(-dt * 3.5); o.kx *= q; o.kz *= q; o.x += (o.v * c + o.kx) * dt; o.z += (-o.v * s + o.kz) * dt;
    for (const f of [1.3, -1.2]) { const h = World.hit(o.x + f * c, o.z - f * s, .95); if (h) { o.x += h.nx * h.depth; o.z += h.nz * h.depth; const n = o.v * (c * h.nx - s * h.nz); if (n < 0) o.v *= Math.max(0, 1 + n / Math.max(o.v, 1) * .7); } }
    if (want > 4 && o.v < 2) { if ((o.st += dt) > 2.5) { o.st = 0; const p = World.nearestRoad(o.x, o.z); o.x = p.x; o.z = p.z; o.yaw += this.wrap(p.yaw + (Math.cos(p.yaw - Math.atan2(-dz, dx)) < 0 ? Math.PI : 0) - o.yaw); o.v = 2; } } else o.st = 0;
  },
  // ---------- rozmowa, mandat, ucieczka
  SAY: ['Dobry wieczór, kontrola drogowa. Ładnie to szło bokiem, ale to nie tor.', 'Dokumenty poproszę. To auto w ogóle ma przegląd?', 'Kontrola drogowa. Tak się po Chmielniku nie jeździ.', 'Dzień dobry. Pośpiech czy tylny napęd?'],
  talk(u) { const o = u.own; o.ph = 'talk'; o.t = 0; bankDrift(); this.box.children[1].textContent = this.SAY[Math.random() * this.SAY.length | 0] + ` Mandat ${Math.round(this.FINE[0] * (1 - Lvl.um(1)))} zł, pkt karne: ${this.FINE[1]}.`; const k = a => TOUCH ? '' : ' (' + keyName(keys[a]) + ')'; $('copy').textContent = 'Przyjmuję mandat' + k('yes'); $('copn').textContent = 'Wypierdalaj kurwa' + k('no'); this.box.hidden = false; if (Snd.ac) Snd.gong(); },
  ans(ok) { const u = this.mine; if (!u || u.own.ph !== 'talk') return false; if (ok) { this.fine(this.FINE, 'Mandat przyjęty.'); this.leave(u); } else this.flee(u, 'Uciekasz! Zgub policję: 1 km przewagi albo schowaj się.'); return true; },
  flee(u, t) { const o = u.own; o.ph = 'flee'; o.t = o.ch = o.low = o.un = 0; this.box.hidden = true; UI.toast(t, 4500); this.tell('flee'); },
  fine([z, k], t) { z = Math.round(z * (1 - Lvl.um(1))); const p = this.pol, px = Paka.bust(); if (px !== null) { t = t.replace('Wracasz na start.', '').trim() + (px ? ` Znaleźli paczkę i ją zabrali: ${z} zł mandatu i ${px} zł za dilerkę, razem` : ' Znaleźli pakę i ją zabrali. Mandat:'); z += px; } Story.gain(-z); p.m++; p.k += k; p.z += z; const full = p.k >= this.KMAX, was = p.r; if (full) { p.k = 0; p.r = Math.min(p.r + 1, 5); if (!was) p.l = p.p = 0; } this.save(); UI.toast(`${t} ${z} zł i ${k} pkt karnych. ` + (full ? `Uzbierałeś ${this.KMAX}: ` + (was < 5 ? `Twoja ranga: ${this.CW[p.r]}` : 'CWEL już masz, wyżej się nie da.') : `Razem masz ${p.k} z ${this.KMAX}.`), 5500); this.tell('fine', k); if (p.r > was) { this.tell('rank', p.r); if (Net.live) Net.send({ t: 'cfg', c: pubCfg() }); } },
  gone(u, o) { const p = this.pol, need = this.need(); p.p++; const up = need && p.p >= need, was = p.r; if (up) { p.p = 0; if (was) p.r = 0; else p.l++; } this.save(); Story.earn(Story.ESC); Lvl.gain(Lvl.XP.ucieczka); UI.toast(`+${Story.ESC} zł. ` + (up ? was ? `Policja zgubiona ${need} razy! Koniec z rangą ${this.CW[was]}.` : `Policja zgubiona ${need} razy! Nowa ranga: ${this.RANG[p.l].toUpperCase()}` : `Policja zgubiona! +1 pkt przechuja, masz ${p.p}${need ? ' z ' + need : ''}.`), up ? 7000 : 5500); this.tell('esc', 1); Chal.hit('esc', 1); if (up) { this.tell('rang', p.l); /* 0: koniec cwela */ if (Net.live) Net.send({ t: 'cfg', c: pubCfg() }); } this.leave(u); },
  // cwel to stopień poniżej zera: 25 ucieczek go zdejmuje, a dopiero następne dają „szybki”
  need() { return this.pol.r ? this.UP[0] : this.UP[this.pol.l]; },
  // dopisek przy nicku
  mark(r, l) { const t = r ? this.CW[r] : this.RANG[l]; return t ? ` [${t}]` : ''; },
  leave(u, t) { const o = u.own; o.ph = 'leave'; o.t = 0; o.path = null; this.box.hidden = true; this.cd = performance.now() + 8000; this.dr = 0; if (t) UI.toast(t, 4000); },
  free(u) { if (Net.live) Net.send({ t: 'cpe', e: 'free', u: u.i }); u.own = null; u.ph = 0; u.sh = 0; },
  save() { store('pol', this.pol); this.count(); }, count() { const p = this.pol, e = this.cnt; const g = p.r ? this.CW[p.r] : this.RANG[p.l], nd = this.need(); e.hidden = !(p.m || p.p || p.l); e.textContent = `Mandaty ${p.m}, karne ${p.k}/${this.KMAX}, przechuja ${p.p}` + (nd ? '/' + nd : '') + (g ? ', ranga ' : ''); if (g) { const q = document.createElement('span'); q.textContent = g; if (p.r > 4) q.style.color = this.PINK; e.append(q); } },
  show() { const u = this.mine, o = u && u.own; let t = ''; if (o && playing) { const d = Gps.km(Math.hypot(me.x - o.x, me.z - o.z)); t = o.ph === 'stop' ? `Policja każe się zatrzymać, ${d}` : o.ph === 'flee' ? o.low > 0 ? camMode ? '' : `Łapią Cię! ${Math.max(1, Math.ceil(3 - o.low))}` : o.un > .6 ? `Nie widzą Cię! Schowaj się jeszcze ${Math.ceil(this.LOST - o.un)} s, ${d}` : `Pościg! Policja ${d} za Tobą` : ''; } if (this.ht !== t) { this.ht = t; this.hud.textContent = t; this.hud.className = t.startsWith('Nie') ? 'ok' : ''; } },
  // ---------- sieć
  post(u) { const b = u.buf[0]; if (b) Net.send({ t: 'cp', u: u.i, k: u.own.k, p: u.ph || 1, c: u.cn || 0, v: b.v.map((v, i) => i ? rd(v, i === 3 ? 1e4 : 1000) : Math.round(v)) }); },
  got(d) {
    const u = this.units[d.u], v = d.v; if (!u || !Array.isArray(v) || v.length !== 14 || !v.every(Number.isFinite) || Math.abs(v[1]) > 6000 || Math.abs(v[2]) > 6000 || !Number.isFinite(d.k)) return; const now = performance.now(), first = (k, id) => d.k < k || d.k === k && d.from < id;
    const away = d.p === 4; /* nowa kontrola ma pierwszeństwo przed powrotem na trasę */ if (u.own) { const mine = u.own.ph === 'leave'; if (mine === away ? !first(u.own.k, Net.id) : away) return; const p = u.own.ph; u.own = null; this.box.hidden = true; if (p !== 'leave') UI.toast('Radiowóz goni kogoś innego.', 3000); u.net = 0; } if (u.net && u.by !== d.from && ((u.ph === 4) === away ? !first(u.nk, u.by) : away)) return;
    if (!u.net || u.by !== d.from) { u.buf = []; u.off = undefined; u.lastT = -1e9; u.loc = false; u.ld = null; } u.ping = others.get(d.from)?.ping; u.net = now; u.by = d.from; u.nk = d.k; u.ph = clamp(d.p | 0, 1, 4); u.cn = clamp(d.c | 0, 0, 3); if (v[0] < u.lastT) return; u.lastT = v[0]; const off = now - v[0]; u.off = u.off === undefined ? off : off < u.off ? Math.max(off, u.off - 30) : u.off + (off - u.off) * .04; u.buf.push({ t: v[0], v }); if (u.buf.length > 30) u.buf.shift();
  },
  tell(e, n) { if (Net.live) Net.send({ t: 'cpe', e, q: n }); },
  heard(d) { if (d.e === 'free') { const u = this.units[d.u]; if (u && u.net && u.by === d.from) u.net = 1; return; } const o = others.get(d.from), n = clamp(d.q | 0, 0, 99), t = { stop: 'ma policję na ogonie', flee: 'ucieka policji!', esc: 'gubi policję, +1 pkt przechuja', fine: `dostaje mandat, ${n} pkt karnych`, rank: 'dostaje rangę ' + (this.CW[n] || 'cwel'), rang: this.RANG[n] ? 'ma nową rangę: ' + this.RANG[n].toUpperCase() : 'nie jest już cwelem' }[d.e]; if (o && t && Object.hasOwn({ stop: 1, flee: 1, esc: 1, fine: 1, rank: 1, rang: 1 }, d.e)) UI.log(o.cfg.nick + ' ' + t, true); },
  // ---------- koguty i syrena
  flash(u, now, vis, d) {
    const on = u.ph > 0 && u.ph < 4, q = Math.floor(now / 75) % 8; u.lit = on && vis ? (q === 0 || q === 2 ? 1 : q === 4 || q === 6 ? 2 : 0) : 0; if (vis) u.m.lb.forEach((l, i) => { const h = u.lit === i % 2 + 1; if (l.h !== h) { l.h = h; l.mt.color.setHex(h ? l.on : l.off); if (l.f) l.f.visible = h; } });
    if (!Snd.ac) return; const ear = playing && d < 160; if (ear && !u.v) u.v = Snd.voice(cfg.eng, true); /* dźwięk już policzony, bez przycinki */ else if (u.v && (!playing || d > 220)) { Snd.kill(u.v); u.v = null; }
    const hn = !!((u.buf[u.buf.length - 1]?.v[13] || 0) & 128); if (hn && !u.hn && playing && d < 250) this.honk(u); u.hn = hn; const wail = playing && on && u.ph !== 2 && d < 700; if (wail && !u.s) { const a = Snd.ac, o = a.createOscillator(), f = a.createBiquadFilter(), g = a.createGain(), p = a.createPanner(); o.type = 'sawtooth'; f.type = 'lowpass'; f.frequency.value = 2600; g.gain.value = 0; p.distanceModel = 'inverse'; p.refDistance = 22; p.rolloffFactor = 1.1; o.connect(f).connect(g).connect(p).connect(Snd.out); o.start(); u.s = { o, g, p }; }
    if (u.s) { const s = u.s, t = Snd.ac.currentTime; if (!wail) { s.g.gain.setTargetAtTime(0, t, .08); s.o.stop(t + .5); s.o.onended = () => s.p.disconnect(); u.s = null; return; } s.g.gain.setTargetAtTime(.07, t, .1); const w = now / 1000 * .32 % 1; s.o.frequency.setTargetAtTime(620 + 760 * (w < .4 ? w / .4 : (1 - w) / .6), t, .03); s.p.positionX.value = u.car.x; s.p.positionY.value = u.car.y + 1.4; s.p.positionZ.value = u.car.z; }
  },
  // klakson radiowozu: dwa tony, z kierunku auta, głośność z suwaka „Auto i otoczenie”
  honk(u) { const a = Snd.ac, t = a.currentTime, g = a.createGain(), p = a.createPanner(); p.distanceModel = 'inverse'; p.refDistance = 12; p.positionX.value = u.car.x; p.positionY.value = u.car.y + .6; p.positionZ.value = u.car.z; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.085, t + .02); g.gain.setValueAtTime(.085, t + .3); g.gain.linearRampToValueAtTime(0, t + .38); g.connect(p).connect(Snd.out); [392, 494].forEach((f, i) => { const o = a.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.connect(g); o.start(t); o.stop(t + .4); if (!i) o.onended = () => p.disconnect(); }); },
  // niebieski błysk na śniegu: światło, które i tak jest w grze (płomień z wydechu), więc nic więcej nie kosztuje
  light() { const L = Lt.flame; if (me.flame > 0) { if (L.blue) { L.blue = 0; L.color.setHex(0xffa040); L.distance = 8; } return; } let b = null, bd = 70; for (const u of [...this.units, ...Story.cars]) if (u.lit) { const d = Math.hypot(u.car.x - cam.position.x, u.car.z - cam.position.z); if (d < bd) { bd = d; b = u; } } if (!b) return; if (!L.blue) { L.blue = 1; L.color.setHex(0x2f63ff); L.distance = 26; } const s = b.lit === 1 ? 1 : -1, y = b.car.yaw; L.position.set(b.car.x + s * Math.sin(y) * .5, b.car.y + 2.1, b.car.z + s * Math.cos(y) * .5); L.intensity = TIMES[cfg.time].lamp ? 60 : 12; }
};
