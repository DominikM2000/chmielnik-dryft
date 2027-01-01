// APTEKA W PRZYCHODNI: wejście pod szyldem, kółko dla auta, drzwi dla pieszego, scenka z wyborem i dwa towary: liquid do vape'a i kondomy.
// Silnik scenek jest w story.js, wnętrze stoi 40 m nad ziemią i widać je tylko w ujęciach room (jak hala w trzepanie.js)
Object.assign(Actor.P, { rwie: [.23, 0, 1.76, .23, 0, 1.76, .05, .24], guma: [2.10, .34, 2.02, 2.10, .34, 2.02, -.03, .06], wypad: [.35, .35, 1.1, 1.50, .22, .12, .14, -.10], lada: [.62, .10, .75, .62, .10, .75, .04, .04], podaj: [.10, .10, .30, 1.12, -.02, .30, .10, .04] });

// ZBIORNIK W VAPIE: pełny starcza na 15 krótkich kliknięć albo 10 najdłuższych buchów. Smak barwi chmurę i widzą go też koledzy
const Epet = {
  // [nazwa, kolor paska, barwa chmury]; 0 = liquid, z którym gracz zaczyna
  SM: [['Liquid', 0x4fe0c8, [1, 1, 1]], ['Wafel', 0xe0b56a, [1.06, 1, .86]], ['Wiśnia', 0xd8324f, [1.12, .86, .92]], ['Kubański migdoł', 0xb07a45, [1.06, .96, .86]]],
  CLICK: 1 / 15, LONG: 1 / 10, f: 1, s: 0,
  clean(d) { const f = d && Number.isFinite(d.f) ? clamp(d.f, 0, 1) : 1, s = d && this.SM[d.s] ? d.s : 0; return { f, s }; },
  load() { Object.assign(this, this.clean(store('epet' + Top.SUF))); this.hk = ''; }, pack() { return { f: Math.round(this.f * 1e4) / 1e4, s: this.s }; }, save() { store('epet' + Top.SUF, this.pack()); }, set(d) { store('epet' + Top.SUF, d || {}); this.load(); },
  // dwa urządzenia tego samego konta: ubytki i dolewki się sumują
  mix(b, m, s) { if (!s) return m; [b, m, s] = [b || s, m, s].map(q => this.clean(q)); return { f: Math.round(clamp(s.f + m.f - b.f, 0, 1) * 1e4) / 1e4, s: m.s !== b.s ? m.s : s.s }; },
  // k = napełnienie płuc od 0 do 1
  cost(k) { return lerp(this.CLICK, this.LONG, clamp((k - .2) / .8, 0, 1)); },
  use(k) { this.f = Math.max(this.f - this.cost(k), 0); if (this.f < .004) this.f = 0; this.save(); if (!this.f) this.dry(); },
  dry() { UI.toast('Zbiornik pusty! Liquid kupisz w aptece w Chmielniku, zielony krzyż na mapie.', 5000); },
  fill(s) { this.f = 1; this.s = s; this.save(); },
  init() { this.load(); const e = this.el = document.createElement('div'); e.id = 'lq'; e.setAttribute('role', 'img'); e.innerHTML = '<span></span><div><i></i></div>'; $('fu').after(e); },
  // pasek pod mapką, tylko pieszo; w trakcie wdechu ubywa na oczach
  hud(w) { const v = Math.max(this.f - (w && w.in ? this.cost(w.k) : 0), 0), k = Math.round(v * 200) + '|' + this.s; if (this.hk === k) return; this.hk = k; const [n, c] = this.SM[this.s], e = this.el, low = v < .134; e.classList.toggle('low', low); e.firstChild.textContent = v < .004 ? 'Pusty zbiornik' : n; const i = e.lastChild.firstChild; i.style.transform = `scaleX(${v < .004 ? 0 : v})`; i.style.background = '#' + c.toString(16).padStart(6, '0'); e.setAttribute('aria-label', `Zbiornik w vapie: ${Math.round(v * 100)}%, ${n}`); }
};

const Apteka = {
  LIQ: 100, GUM: 20, SEC: 300, R: 3.2, H: 40, t: 0, near: 0, aw: [false, false], out: null, on: null,
  // ściana z szyldem: środek i kierunek na zewnątrz; kółko 8,4 m przed nią
  WALL: [-1828.85, -918.45, .9951, .0986], get spot() { const [x, z, a, b] = this.WALL; return [x + a * 8.4, z + b * 8.4]; }, get yaw() { return Math.atan2(this.WALL[3], -this.WALL[2]); }, get F() { return this.f0 ||= Story.frame({ o: this.spot, yaw: this.yaw }); },
  // podjazd od drogi do drzwi, w dm jak dane mapy
  get POLY() { return [1, ...[[-5.4, -4.6], [-5.4, 4.6], [8.1, 4.6], [8.1, -4.6]].flatMap(q => this.F(...q)).map(v => v * 10)]; }, get door() { return this.F(6.5, 0); },
  init() {
    Epet.init(); const M = o => new T.MeshBasicMaterial({ color: 0x2fe07a, transparent: true, opacity: o, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false }), r = this.ring = new T.Group(); r.add(new T.Mesh(new T.CylinderGeometry(this.R, this.R, 4, 40, 1, true).translate(0, 1.8, 0), M(.07)), new T.Mesh(new T.TorusGeometry(this.R, .09, 8, 48).rotateX(Math.PI / 2).translate(0, .15, 0), M(.6))); r.visible = false; r.position.set(this.spot[0], World.ground(...this.spot), this.spot[1]); scene.add(r);
    // jeden obrazek na wszystkie napisy: drzwi, krzyż, szyld, kartka
    const at = this.tex = canvasTex(512, 512, g => {
      g.fillStyle = '#0c2a1c'; g.fillRect(0, 0, 512, 512); const q = g.createLinearGradient(0, 0, 0, 512); q.addColorStop(0, '#f4f1dd'); q.addColorStop(.6, '#cfd8c8'); q.addColorStop(1, '#7f8c84'); g.fillStyle = q; g.fillRect(0, 0, 256, 512); const R = rng(4), K = ['#c8503f', '#3f78b8', '#e2b23c', '#5aa86a', '#f4f4f0', '#8a5aa8']; for (let y = 70; y < 330; y += 62) { g.fillStyle = '#8d968f'; g.fillRect(20, y + 40, 216, 5); for (let x = 24; x < 226;) { const w = 9 + R() * 17, h = 16 + R() * 22; g.fillStyle = K[R() * 6 | 0]; g.globalAlpha = .75; g.fillRect(x, y + 40 - h, w, h); g.globalAlpha = 1; x += w + 3; } }
      g.fillStyle = '#0f7a43'; g.fillRect(0, 0, 256, 54); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 38px Bahnschrift,Arial'; g.fillText('APTEKA', 128, 29); g.strokeStyle = '#e8ecea'; g.lineWidth = 16; g.strokeRect(8, 54, 240, 452); g.fillStyle = '#e8ecea'; g.fillRect(120, 54, 16, 458); g.fillStyle = '#4c5552'; g.fillRect(104, 270, 8, 74); g.fillRect(144, 270, 8, 74); g.fillStyle = '#fff'; g.fillRect(26, 372, 82, 96); g.fillStyle = '#1b2a22'; g.font = '700 15px Arial'; g.fillText('OTWARTE', 67, 392); g.font = '700 13px Arial'; g.fillText('całą dobę', 67, 412); g.fillStyle = '#0f7a43'; g.fillRect(57, 424, 20, 36); g.fillRect(49, 432, 36, 20);
      g.fillStyle = '#06341d'; g.fillRect(256, 0, 256, 256); g.fillStyle = '#25e277'; g.fillRect(352, 24, 64, 208); g.fillRect(280, 96, 208, 64); g.fillStyle = '#06341d'; g.fillRect(364, 36, 40, 184); g.fillRect(292, 108, 184, 40); g.fillStyle = '#9dffc6'; g.fillRect(374, 46, 20, 164); g.fillRect(302, 118, 164, 20);
      g.fillStyle = '#0f7a43'; g.fillRect(256, 256, 256, 128); g.fillStyle = '#fff'; g.font = '700 56px Bahnschrift,Arial'; g.fillText('APTEKA', 384, 322); g.fillStyle = '#fbf6d8'; g.fillRect(256, 384, 256, 128); g.fillStyle = '#b3171c'; g.font = '700 31px Bahnschrift,Arial'; g.fillText('NA ZESZYT', 384, 428); g.fillText('NIE SPRZEDAJĘ', 384, 468, 236);
    }), lit = this.lit = new T.MeshStandardMaterial({ color: 0xffffff, roughness: .5, map: at, emissiveMap: at, emissive: 0xffffff, emissiveIntensity: .45 });
    const pic = (g, w, h, [a, b, c, d], x, y, z, ry) => { const q = new T.PlaneGeometry(w, h), U = q.attributes.uv; for (let i = 0; i < 4; i++) U.setXY(i, (a + U.getX(i) * c) / 512, 1 - (b + (1 - U.getY(i)) * d) / 512); return part(g, q, lit, x, y, z, 0, ry, 0); }, P = Math.PI, H2 = P / 2;
    this.GM = new T.MeshStandardMaterial({ color: 0xf6dcb4, roughness: .22, transparent: true, opacity: .55 }); { const pr = []; for (let i = 0; i <= 8; i++) { const a = -1.2 + i * .62; pr.push([.121 + .0075 * Math.cos(a), .0075 * Math.sin(a)]); } pr.push([.121, .012], [.124, .035], [.123, .065], [.116, .098], [.101, .127], [.078, .149], [.050, .163], [.030, .170], [.022, .177], [.020, .185], [.024, .196], [.025, .206], [.020, .217], [.011, .224], [.0005, .226]); this.GG = new T.LatheGeometry(pr.map(q => new T.Vector2(...q)), 40); }
    this.front(pic); this.shop(pic); for (const q of [this.set, this.ext]) q.traverse(o => { if (o.isMesh && !o.material.transparent) o.renderOrder = -1; });
  },
  // ---------- wejście: wiatrołap z daszkiem, krzyż z boku i lampka z szyldu
  front(pic) {
    const [x, z, a, b] = this.WALL, g = this.ext = new T.Group(), wh = fmat(0xe4e8e6, .6), dk = fmat(0x3c4442, .6), sn = fmat(0xf2f5f8, .95), gr = fmat(0x0f7a43, .5), P = Math.PI, B = (w, h, l, m, X, Y, Z) => part(g, new T.BoxGeometry(w, h, l), m, X, Y, Z), y = World.ground(x + a * 1.2, z + b * 1.2); g.position.set(x, y, z); g.rotation.y = -Math.atan2(b, a);
    for (const s of [-1, 1]) B(1.25, 3, .14, wh, .58, 1.1, s * 1.08); B(1.5, .16, 2.6, dk, .7, 2.66, 0); B(1.44, .10, 2.54, sn, .69, 2.78, 0); B(.05, .34, 2.6, gr, 1.46, 2.68, 0); B(1.5, .5, 2.7, dk, .7, -.2, 0); B(.7, .06, 1.9, dk, 1.75, .045, 0); pic(g, 2.04, 2.5, [0, 0, 256, 512], 1.14, 1.32, 0, P / 2);
    // krzyż prostopadle do ściany, widać go z drogi z obu stron
    B(.62, .06, .06, dk, .3, 2.45, 1.75); B(.8, .8, .12, dk, .85, 2.45, 1.75); for (const s of [0, 1]) pic(g, .76, .76, [256, 0, 256, 256], .85, 2.45, 1.75 + (s ? -.066 : .066), s * P);
    bake(g); scene.add(g); const W = (u, v) => [x + a * u - b * v, z + b * u + a * v]; for (const v of [-.8, 0, .8]) { const [X, Z] = W(.85, v); World.addCirc({ x: X, z: Z, r: .42 }); }
  },
  // ---------- wnętrze: 7 na 6 m, lada, półki i pani w fartuchu
  Y() { return World.ground(...this.spot) + this.H; },
  shop(pic) {
    const g = this.set = new T.Group(), q0 = this.F(30, 0), R = this.room = new T.Group(), P = Math.PI, h = 2.9, B = (w, y, l, m, X, Y, Z, ry = 0) => part(R, new T.BoxGeometry(w, y, l), m, X, Y, Z, 0, ry, 0); R.position.set(q0[0], this.Y(), q0[1]); R.rotation.y = this.yaw; g.add(R); g.visible = R.visible = false; scene.add(g);
    const wall = fmat(0xdfe6dd, .9), low = fmat(0x6fae88, .8), wh = fmat(0xf0f2f0, .5), dk = fmat(0x1a1d20, .4), sh = fmat(0xd8dcd9, .6), gr = fmat(0x0f7a43, .5), gl = fmat(0x9fc4cc, .1, .3), lamp = new T.MeshBasicMaterial({ color: 0xf2f7f4 });
    // podłoga w szachownicę z dwóch kolorów, bez obrazka
    B(7.2, .2, 6.2, fmat(0xc9cdc6, .45), 3.5, -.1, 0); for (let i = 0; i < 12; i++) for (let j = i % 2; j < 10; j += 2) B(.6, .01, .6, fmat(0xa9b3ab, .45), .3 + i * .6, .002, -2.7 + j * .6).castShadow = false; B(7.2, .1, 6.2, wall, 3.5, h + .05, 0);
    for (const z of [-3.1, 3.1]) { B(7.2, h, .2, wall, 3.5, h / 2, z); B(7.2, .9, .22, low, 3.5, .45, z); } for (const x of [-.1, 7.1]) { B(.2, h, 6, wall, x, h / 2, 0); B(.22, .9, 6, low, x, .45, 0); } for (const x of [1.8, 5]) for (const z of [-1.4, 1.4]) B(1.3, .05, .3, lamp, x, h - .03, z).castShadow = false;
    B(.06, 2.3, 1.36, sh, .03, 1.15, 0); pic(R, 1.2, 2.2, [0, 0, 256, 512], .065, 1.1, 0, P / 2);
    // półki z lekami: za ladą i na bocznej ścianie
    const K = [0xc8503f, 0x3f78b8, 0xe2b23c, 0x5aa86a, 0xf4f4f0, 0x8a5aa8, 0xe58a3c, 0x6cc0c8].map(c => fmat(c, .6)), r = rng(17), row = (n, d, put) => { for (let v = 0; v < n;) { const w = .09 + r() * .13, y = .12 + r() * .20; put(v + w / 2, y, w * .92, K[r() * 8 | 0]); v += w + .012 + (r() < .12 ? .12 : 0); } };
    for (const y of [.35, .86, 1.37, 1.88, 2.39]) { B(.34, .03, 5, sh, 6.8, y, 0); if (y < 2.3) row(4.8, 0, (v, a, w, m) => B(.2, a, w, m, 6.78, y + .015 + a / 2, -2.4 + v)); } for (const z of [-2.5, -.85, .85, 2.5]) B(.36, 2.42, .04, sh, 6.8, 1.21, z);
    for (const y of [.35, .86, 1.37, 1.88]) { B(2.6, .03, .32, sh, 2.3, y, -2.82); if (y < 1.8) row(2.5, 0, (v, a, w, m) => B(w, a, .18, m, 1.05 + v, y + .015 + a / 2, -2.82)); } for (const x of [1, 3.6]) B(.04, 1.9, .34, sh, x, .95, -2.82);
    pic(R, 1.7, .5, [256, 256, 256, 128], 6.99, 2.68, 0, -P / 2); pic(R, .95, .95, [256, 0, 256, 256], 2.3, 2.2, 2.985, P); pic(R, .72, .36, [256, 384, 256, 128], 3.96, .62, 1.05, -P / 2);
    // lada: blat, szybka, kasa, stojak z kondomami i trzy butelki
    B(.6, .94, 4.4, wh, 4.28, .47, .6); B(.02, .12, 4.4, gr, 3.975, .82, .6); B(.72, .05, 4.5, sh, 4.28, .965, .6); B(.3, .16, .34, dk, 4.4, 1.07, 1.35); B(.04, .24, .30, dk, 4.46, 1.26, 1.35, .15); B(.01, .18, .24, gl, 4.43, 1.27, 1.35, .15);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) B(.05, .07, .10, K[[0, 1, 5][j]], 4.1 + i * .06, 1.03 + i * .05, -1.05 + j * .115); B(.24, .03, .38, dk, 4.16, 1.0, -.935);
    const but = c => { const b = new T.Group(); part(b, new T.CylinderGeometry(.019, .019, .062, 14), fmat(c, .25), 0, .031, 0); part(b, new T.CylinderGeometry(.007, .014, .03, 12), dk, 0, .077, 0); return bake(b); }; Epet.SM.slice(1).forEach(([, c], i) => { for (let j = 0; j < 2; j++) { const b = but(c); b.position.set(4.12 + j * .06, .99, -.42 + i * .075); flatTo(b, R); } });
    bake(R);
    // rekwizyty w rękach: butelka, vape, paczuszka i zwinięta guma
    const pr = this.pr = { but: Epet.SM.map(([, c]) => but(c)), vape: new T.Group(), pak: new T.Group(), kol: new T.Mesh(new T.TorusGeometry(.026, .0065, 8, 26), this.GM), pol: new T.Group() }; part(pr.vape, new T.BoxGeometry(.05, .12, .03), fmat(0x44b0a0, .3, .3), .035, -.02, 0); part(pr.vape, new T.CylinderGeometry(.011, .009, .05, 8), dk, .035, .055, 0); part(pr.pak, new T.BoxGeometry(.008, .078, .078), fmat(0xc0283a, .25, .5), .03, -.115, 0); part(pr.pak, new T.BoxGeometry(.0095, .016, .078), fmat(0xe8d9a0, .25, .6), .03, -.115, 0); part(pr.pol, new T.BoxGeometry(.008, .078, .036), fmat(0xc0283a, .25, .5), .03, -.115, .01); bake(pr.vape); bake(pr.pak); bake(pr.pol); pr.kol.position.set(.03, -.11, 0); pr.kol.rotation.y = 1.3;
    for (const b of pr.but) { b.position.set(.03, -.075, 0); b.rotation.z = Math.PI; g.add(b); } g.add(pr.vape, pr.pak, pr.pol, pr.kol); this.hold();
    // pani magister: figurka z kreatora w białym fartuchu
    const p = this.pani = Look.make([0, 1, 1, 1, 4, 4, 0, 1, 1, 0, 2, 7, 0, 1, 0, 0, 0], { lip: 0xb23a4c, bags: .08, red: .12 }), o = new T.Group(), w2 = fmat(0xe9ecec, .85), li = fmat(0xcfd6d4, .85); part(o, new T.BoxGeometry(.008, .17, .075), fmat(0x2f7f86, .8), .1365, .475, 0, 0, 0, -.05); part(o, new T.CylinderGeometry(.165, .215, .46, 26, 1, true).scale(.92, 1, 1.12), w2, 0, -.16, 0); for (const s of [-1, 1]) part(o, new T.BoxGeometry(.008, .20, .045), li, .139, .44, s * .042, 0, s * .1, 0).rotation.x = s * .28; part(o, new T.BoxGeometry(.006, .045, .075), gr, .146, .345, .085, 0, -.35, 0); part(o, new T.BoxGeometry(.007, .012, .055), wh, .149, .345, .086, 0, -.35, 0); for (let i = 0; i < 3; i++) part(o, new T.SphereGeometry(.008, 8, 6), li, .148, .28 - i * .11, 0); bake(o); p.body.add(o); p.hide();
  },
  // co kto trzyma: [rekwizyt, postać, ręka]; reszta wraca do szuflady
  hold(...L) { const p = this.pr; for (const q of [...p.but, p.vape, p.pak, p.pol, p.kol]) { q.visible = false; this.set.add(q); } for (const [q, a, h] of L) { if (!a) continue; a.J[h].h.add(q); q.visible = true; } },
  // ---------- guma na głowie: k = rozmiar zależny od włosów i czapki, p = naciąganie od 0 do 1
  wear(A, on, p = 1) {
    if (!on) { if (A.gum) A.gum.visible = false; return; } let g = A.gum; if (!g) { const o = A.lk || {}; g = A.gum = new T.Mesh(this.GG, this.GM); g.k = o.pC === 3 ? 1.36 : o.pC === 2 ? 1.17 : o.pC === 1 ? 1.08 : o.pF === 3 ? 1.1 : o.pF === 2 ? 1.08 : o.pF ? .96 : .90; g.rotation.z = .17; A.head.add(g); }
    g.visible = true; g.position.set(-.012, .135 + lerp(.150, .046, p), 0); g.scale.set(g.k, g.k * lerp(.16, 1, p), g.k * .92);
  },
  // bity do wiadomości o pieszym: 16 = guma na głowie, 32 i 64 = smak
  bits() { return (this.t > 0 ? 16 : 0) | Epet.s << 5; },
  // ---------- scenka
  mk(p) {
    const me0 = this, P = Math.PI, rc = (u, y, v) => [30 + u, this.H + y, v], W = { room: 1, far: 16, noc: .16 }, N = 'Pani magister', A = 'pani', st = (s, k, u, v, yaw, poza, now = true) => { const q = s.A[k]; q.a.y0 = this.Y(); q.at(30 + u, v, yaw); q.a.pose(poza, now); return q; };
    const pani = (s, poza = 'lada') => st(s, 'pani', 5.12, 0, P, poza), ja = (s, poza = 'stand') => { const q = st(s, 'ja', 3.45, 0, 0, poza); return q; }, din = (q, w = 0) => { q.burst(q.out, 2350, 45, .7, .5, 'bandpass', w); q.burst(q.out, 1850, 45, .7, .7, 'bandpass', w + .16); }, kasa = q => { q.burst(q.out, 3100, 40, .6, .35); q.burst(q.out, 900, 2, .2, .1, 'bandpass', .12); };
    const face = { ...W, talk: A, who: N, cam: [rc(3.72, 1.56, .62), rc(3.86, 1.56, .52)], look: rc(5.12, 1.44, 0), fov: 36 }, dwoje = { ...W, cam: [rc(4.7, 1.75, 2.1), rc(4.55, 1.7, 1.9)], look: rc(4.25, 1.25, 0), fov: 48 }, mord = { ...W, cam: [rc(4.82, 1.66, -.62), rc(4.6, 1.64, -.5)], look: rc(3.45, 1.5, 0), fov: 40 };
    const wyjscie = t => ({ t, cap: '', cam: [[1.5, 2.1, 4.6], [.8, 2, 4.2]], look: [[7, 1.2, 0], [4.4, 1.1, .2]], fov: 48, do: s => { s.A.pani.a.hide(); const q = s.A.ja; q.a.y0 = undefined; q.at(6.9, 0, P); q.a.pose('stand', true); } });
    const bieda = [{ ...face, say: 'Na zeszyt nie sprzedaję. Wróć pan z kasą.', t: 3.4, do: s => { pani(s); s.A.pani.a.face.sm = 0; } }, { ...wyjscie(2.6), ev: [[.05, s => s.A.ja.go(2.6, .4, P, 1.6)]] }], stac = c => Story.cash >= c;
    // KONDOMY: rozrywa paczkę, naciąga na łeb i wylatuje
    const guma = [
      { ...face, say: 'Kondomy? Proszę bardzo, dwadzieścia złotych.', t: 3.6, do: s => { pani(s, 'podaj'); this.hold([this.pr.pak, this.pani, 'r']); s.A.pani.a.face.sm = .25; ja(s); }, ev: [[2.4, s => s.snd(kasa)]] },
      { ...mord, t: 2.6, do: s => { pani(s); ja(s, 'rwie'); this.hold([this.pr.pak, s.A.ja.a, 'r']); }, ev: [[1.3, s => { this.hold([this.pr.pol, s.A.ja.a, 'l'], [this.pr.kol, s.A.ja.a, 'r']); s.snd(q => { q.burst(q.out, 4600, 2, .5, .22); q.burst(q.out, 2600, 3, .3, .12, 'bandpass', .08); }); }]] },
      { ...mord, t: 3.4, cam: [rc(4.55, 1.72, -.5), rc(4.35, 1.7, -.36)], look: rc(3.45, 1.62, 0), do: s => { ja(s, 'guma', false); this.hold(); this.on = -.25; s.snd(q => q.burst(q.out, 760, 14, .5, 1.1)); }, ev: [[1.85, s => { s.snd(q => { q.burst(q.out, 1900, 1.4, .9, .07); q.thud(.5); }); }], [2.1, s => { s.A.ja.a.pose('stand'); s.A.ja.a.face.sm = 1; }]] },
      { ...face, say: 'Ty pojebusie, wykurwiaj mi stąd!', t: 3.6, cam: [rc(3.9, 1.54, .5), rc(4.2, 1.52, .3)], look: rc(5.12, 1.46, 0), fov: 38, do: s => { pani(s, 'yell'); s.A.pani.a.face.sm = 0; }, ev: [[1.1, s => s.A.pani.a.pose('wypad')], [1.15, s => s.snd(q => q.thud(1))]] },
      { ...W, t: 2.5, cam: [rc(5.6, 1.95, 1.5), rc(5.5, 1.9, 1.3)], look: [rc(3.4, 1.2, 0), rc(.6, 1.1, 0)], fov: 52, do: s => { pani(s, 'wypad'); ja(s).go(30.5, 0, P, 3.4); s.A.ja.a.face.sm = .8; }, ev: [[1.1, s => s.snd(din)]] },
      { ...wyjscie(3.2), ev: [[.05, s => { s.A.ja.go(2.2, .5, P, 2.9); s.snd(q => q.snow(.5)); }]] }
    ];
    // LIQUID: smak, butelka, dolewka
    const lej = i => { const n = Epet.SM[i][0], b = this.pr.but[i]; return [
      { ...face, say: `${n}, proszę bardzo. Sto złotych.`, t: 3.8, do: s => { pani(s, 'podaj'); this.hold([b, this.pani, 'r']); s.A.pani.a.face.sm = .4; ja(s); }, ev: [[2.6, s => s.snd(kasa)]] },
      { ...mord, t: 3.4, look: rc(3.5, 1.42, 0), do: s => { pani(s); ja(s, 'rwie'); this.hold([b, s.A.ja.a, 'r'], [this.pr.vape, s.A.ja.a, 'l']); }, ev: [.6, 1.1, 1.6, 2.1].map(w => [w, s => s.snd(q => q.burst(q.out, 520 + w * 160, 16, .5, .12))]) },
      { ...face, say: 'Do widzenia. I nie w przychodni, bo czujka wyje!', t: 3.4, do: s => { pani(s); this.hold(); ja(s); s.A.pani.a.face.sm = .3; } },
      { ...wyjscie(2.6), ev: [[.05, s => s.A.ja.go(2.6, .4, P, 1.6)]] }
    ]; };
    const smak = [{ ...face, say: 'A jaki pan chce?', t: 2.4, do: s => { pani(s); s.A.pani.a.face.sm = .3; }, ask: Epet.SM.slice(1).map(([n], i) => [n, () => { if (!stac(this.LIQ)) { Story.go(bieda); return; } this.out = i + 1; Story.go(lej(i + 1)); }]) }];
    Object.assign(p, { cast: { pani: {} }, A: { pani: this.pani }, set: this.set, room: this.room, lum: 2.2,
      reset: () => { this.ja = gracz(p); if (this.ja) this.wear(this.ja, this.t > 0); this.pani.face.sm = 0; this.on = null; this.yr = 0; this.hold(); }, tick: (dt, c) => { twarze(p.A, c, dt); if (this.on !== null && this.ja) { this.on = Math.min(this.on + dt / 1.65, 1); this.wear(this.ja, this.on > 0, clamp(this.on, 0, 1)); } const J = this.ja; if (J) { const y = J.t === Actor.P.rwie ? .62 : J.t === Actor.P.guma ? -.85 : 0; this.yr += (y - this.yr) * (1 - Math.exp(-dt * 9)); J.J.r.a.rotation.y = this.yr; J.J.l.a.rotation.y = -this.yr; } },
      off: () => { this.hold(); this.on = null; if (this.ja) { this.ja.y0 = undefined; this.ja.face.sm = 0; } this.pani.y0 = undefined; this.ja = null; delete p.A.ja; }, done: () => this.done(),
      beats: [
        { t: 3.6, cap: 'Apteka w Chmielniku', cam: [[-3.4, 2.7, 5.2], [-1.6, 2.2, 3.8]], look: [[5, 1.4, .3], [7.6, 1.5, 0]], fov: 50, do: s => { const q = s.A.ja; q.at(this.back ? 4.6 : 1.9, .3, 0); q.go(6.85, 0, 0, 1.5); s.snd(e => e.snow(.4)); } },
        { ...W, t: 3.2, cam: [rc(6.1, 2.25, -2.2), rc(5.9, 2.1, -2)], look: [rc(1.4, 1.1, 0), rc(3.2, 1.2, 0)], fov: 56, do: s => { pani(s); st(s, 'ja', .5, 0, 0, 'stand').go(33.45, 0, 0, 1.35); s.snd(din); } },
        { ...face, say: 'Dzień dobry. Co podać, młody człowieku?', t: 3.4, do: s => { pani(s); ja(s); s.A.pani.a.face.sm = .5; }, ask: [[`Kondomy, ${this.GUM} zł`, () => { if (!stac(this.GUM)) { Story.go(bieda); return; } this.out = 'gum'; Story.go(guma); }], [`Liquid do epeta, ${this.LIQ} zł`, () => Story.go(smak)], ['Nic, do widzenia', () => Story.end()]] }
      ] }); return p;
  },
  start() {
    this.out = null; this.aw = [false, false]; this.ring.visible = false; this.back = null; let m = [0, 0, Math.cos(me.yaw - this.yaw - Math.PI / 2) > 0 ? Math.PI / 2 : -Math.PI / 2];
    // pieszo: auto zostaje, gdzie stało, a po wyjściu gracz dalej jest pieszo
    if (Foot.on) { this.back = { x: me.x, z: me.z, yaw: me.yaw, eng: Foot.eng, cm: Foot.cm }; Foot.eng = false; const [x, z] = this.spot, c = Math.cos(this.yaw), s = Math.sin(this.yaw), dx = me.x - x, dz = me.z - z; m = Math.hypot(dx, dz) < 150 ? [dx * c - dz * s, dx * s + dz * c, me.yaw - this.yaw] : [-3, 9, 0]; }
    const p = this.mk({ o: this.spot, yaw: this.yaw, me: m }); Story.start({ p });
  },
  done() {
    const o = this.out, b = this.back; this.out = this.back = null;
    if (b) { me.place(b.x, b.z, b.yaw); me.dead = true; me.we = 0; Foot.car = [me.x, me.z]; const [x, z] = this.F(4.6, 0), w = this.yaw + Math.PI; Object.assign(Foot, { on: true, x, z, yaw: w, cy: w, v: 0, down: 0, vx: 0, vz: 0, hi: 0, cd: 0, vlk: 1, cm: b.cm, eng: b.eng }); camMode = 1; mouse.yaw = mouse.pitch = 0; Foot.a.pose('stand', true); Foot.body(); }
    if (o === 'gum') { Story.gain(-this.GUM); this.t = this.SEC; UI.toast('Kondom zostaje na łbie przez 5 minut. Wysiądź z auta, niech inni zobaczą.', 6000); } else if (o) { Story.gain(-this.LIQ); Epet.fill(o); UI.toast(`Zbiornik pełny, smak: ${Epet.SM[o][0]}. Starczy na 10 ultra długich buchów albo 15 krótkich.`, 6000); }
  },
  // ---------- co klatkę
  tick(dt) {
    if (this.t > 0 && playing && (this.t -= dt) <= 0) { this.t = 0; if (Foot.on) UI.toast('Kondom spadł z łba.', 3000); } if (Foot.on) Epet.hud(Foot.a.w); const [x, z] = this.spot; this.ext.visible = Math.hypot(cam.position.x - x, cam.position.z - z) < 320; if (Story.cut) return;
    const d = Math.hypot(me.x - x, me.z - z), r = this.ring, q = this.door, f = Foot.on ? Math.hypot(Foot.x - q[0], Foot.z - q[1]) : 99; if (d > this.R + 3) this.aw[0] = true; if (f > 2.6) this.aw[1] = true; r.visible = d < 350 && !Foot.on && this.aw[0]; if (r.visible) { const k = 1 + Math.sin(T0 * 3) * .04; r.scale.set(k, 1, k); }
    if (!playing || Pan.run || Race.run) return; const h = Math.min(d, Foot.on ? f : 1e9); if (h < 30 && !this.hint) { this.hint = true; UI.toast(Foot.on ? 'Apteka: wejdź w drzwi pod zielonym krzyżem.' : 'Apteka. Zatrzymaj się w zielonym kółku.', 4000); } else if (h > 60) this.hint = false;
    if (Foot.on ? f < 1 && this.aw[1] && !(Foot.down > 0) : d < this.R && this.aw[0] && me.speed < 1.5 && !me.wreck && !me.tum) { if ((this.near += dt) > (Foot.on ? .1 : .5)) { this.near = 0; if (Cop.mine) { UI.toast('Najpierw pozbądź się policji.', 3000); this.near = -4; } else this.start(); } } else this.near = Math.min(this.near, 0);
  },
  dots(f) { f(...this.spot, `Apteka: liquid ${this.LIQ} zł, kondomy ${this.GUM} zł`); },
  icon(g, x, y, r, up = 0) { g.save(); g.translate(x, y); g.rotate(-up); g.beginPath(); g.arc(0, 0, r, 0, 7); g.fillStyle = '#0f8a4a'; g.fill(); g.lineWidth = r * .18; g.strokeStyle = '#fff'; g.stroke(); g.fillStyle = '#fff'; g.fillRect(-r * .2, -r * .62, r * .4, r * 1.24); g.fillRect(-r * .62, -r * .2, r * 1.24, r * .4); g.restore(); }
};
// przenosi siatki grupy do innej grupy bez zmiany miejsca, żeby dało się je skleić
function flatTo(b, R) { R.add(b); flat(b); }
