// POSTAĆ GRACZA: kreator (zakładka w menu) i chodzenie pieszo. Ludzik to ten sam Actor co w scenkach, z głową z kurier.js (Face).
// Wygląd to krótka lista liczb, więc mieści się w wiadomości do kolegów i na koncie
const Look = {
  // klucz w cfg: [nazwa, możliwości, klasa przycisków]; możliwość to napis albo [napis, kolor]
  O: {
    pH: ['Wzrost', ['Niski', 'Średni', 'Wysoki']], pW: ['Sylwetka', ['Szczupła', 'Normalna', 'Duża']],
    pS: ['Skóra', [['Blada', 0xe2b99c], ['Jasna', 0xcf9f82], ['Śniada', 0xb98562], ['Oliwkowa', 0xa8774f], ['Brązowa', 0x7d5236], ['Ciemna', 0x553625]], 'sw'], pA: ['Wiek', ['Młody', 'Dojrzały']],
    pF: ['Włosy', ['Łysa głowa', 'Krótkie', 'Irokez', 'Kręcone', 'Długie', 'Kucyk']], pK: ['Kolor włosów', [['Czarne', 0x17130f], ['Ciemny brąz', 0x3a2618], ['Brąz', 0x6a4526], ['Blond', 0xc49a55], ['Rude', 0x9a451c], ['Siwe', 0x9a9a98]], 'sw'],
    pB: ['Zarost', ['Brak', 'Kilkudniowy', 'Wąsy', 'Broda']], pE: ['Oczy', [['Brązowe', 0x5a4630], ['Niebieskie', 0x5f86a8], ['Zielone', 0x4d6b52], ['Szare', 0x7b858c]], 'sw'], pG: ['Okulary', ['Brak', 'Zwykłe', 'Ciemne']],
    pC: ['Na głowie', ['Nic', 'Z daszkiem', 'Zimowa', 'Kaptur']], pJ: ['Góra', ['Bluza', 'Puchówka', 'Dres', 'Koszula z zygami']], pT: ['Kolor góry', [['Czarny', 0x15171c], ['Szary', 0x5a5f68], ['Granat', 0x1c2b4a], ['Czerwony', 0x9c1f22], ['Zielony', 0x1f5a38], ['Żółty', 0xc7952a], ['Fiolet', 0x54307a], ['Biały', 0xd4d6d8], ['Złoty', 0xd9a520]], 'sw'],
    pP: ['Spodnie', [['Czarne', 0x14161b], ['Jeans', 0x2f4468], ['Szare', 0x4a4e55], ['Moro', 0x3f4530], ['Beżowe', 0x8f7a58], ['Złote', 0xd9a520]], 'sw'], pD: ['Buty', [['Czarne', 0x101114], ['Białe', 0xdfe2e5], ['Czerwone', 0xa32024], ['Brązowe', 0x5a3a20]], 'sw'],
    pN: ['Nadruk', ['Brak', 'Diamond Wear', 'Polska', 'Stal Rzeszów', 'Resovia', 'Jebać 60 i sąd', 'Bóg Honor Ojczyzna', 'Nie mam wahy', 'Laweta u Bulka', 'Lepszy trzepacz']], pQ: ['Krój spodni', ['Proste', 'Joggery']], pX: ['Szyja', ['Nic', 'Szalik Polska', 'Szalik Stal', 'Szalik Resovia', 'Złoty łańcuch']]
  },
  HEAD: ['pS', 'pA', 'pF', 'pK', 'pB', 'pE', 'pG', 'pC'], DEF: [1, 1, 1, 0, 1, 1, 0, 0, 0, 0, 0, 2, 1, 1, 0, 0, 0],
  get K() { return Object.keys(this.O); }, pack() { return this.K.map(k => cfg[k]); },
  // z sieci, z konta i z pamięci: tylko znane numery
  vet(a) { return this.K.map((k, i) => { const v = Array.isArray(a) ? a[i] : -1; return Number.isInteger(v) && v >= 0 && v < this.O[k][1].length ? v : this.DEF[i]; }); },
  set(a) { this.vet(a).forEach((v, i) => cfg[this.K[i]] = v); }, dice() { this.set(this.K.map(k => { const l = this.O[k][1].map((v, i) => i).filter(i => Szafa.has(k, i)); return l[Math.random() * l.length | 0]; })); },
  // ---------- ludzik z listy numerów
  make(a, face) {
    const o = {}; this.K.forEach((k, i) => o[k] = this.vet(a)[i]); const c = k => this.O[k][1][o[k]][1], skin = c('pS'), top = c('pT'), hx = v => '#' + v.toString(16).padStart(6, '0'), dim = (v, q) => new T.Color(v).multiplyScalar(q).getHex(), rgba = (v, q) => `rgba(${v >> 16},${v >> 8 & 255},${v & 255},${q})`, hair = c('pK');
    const A = new Actor({ h: [1.66, 1.78, 1.9][o.pH], skin, jacket: top, pants: c('pP') }), H = A.head, B = A.body, wide = [.9, 1, 1.17][o.pW];
    // sylwetka: tułów i ramiona, bez głowy
    for (const q of B.children) if (q.isMesh) { q.scale.x *= wide * (o.pW > 1 ? 1.08 : 1); q.scale.z *= wide; } for (const j of [A.J.l, A.J.r]) { j.a.position.z *= wide * (o.pJ === 1 ? .93 : .88); j.t.position.z *= lerp(1, wide, .7); for (const q of [j.t, j.k, j.a, j.e]) for (const m of q.children) if (m.isMesh) { m.scale.x *= lerp(1, wide, .7); m.scale.z *= lerp(1, wide, .7); } j.k.children[1].material = fmat(c('pD'), .6); }
    part(B, new T.CapsuleGeometry(.082, .29 * wide, 6, 14).rotateX(Math.PI / 2), fmat(top), -.004, .505, 0);
    Face.put(A, { seed: 7 + o.pS * 5 + o.pA, skin: hx(skin), lid: dim(skin, .82), lip: new T.Color(skin).lerp(new T.Color(0x9a4038), .38).getHex(), red: o.pS > 3 ? .06 : .17, bags: o.pA ? .4 : .14, beard: [0, .5, .12, 1.1][o.pB], old: o.pA, brow: rgba(dim(hair, .6), .8), hair: o.pF === 2 ? .3 : o.pF ? .1 : o.pC ? 0 : .02, hcol: rgba(hair, .6), line: .27, eye: hx(c('pE')), teeth: [[4, 4, 4, 4, 4, 4], [4, 4, 4, 4, 4]], ...face });
    const G = new T.Group(); G.position.y = .135; H.add(G); this.hair(G, o, fmat(hair, .92)); this.hat(G, o, top); if (o.pG) this.specs(G, o.pG); flat(G); this.top(A, o, top, wide); this.legs(A, o, c('pP')); this.neck(A, o, wide); if (o.pN) this.print(B, o, top, wide);
    for (const s of [-1, 1]) { const q = { J: { r: { h: s > 0 ? A.J.r.h : A.J.l.h } } }; fist(q, skin); if (s < 0) q.J.r.h.children[1].scale.z = -1; }
    bake(B); bake(H); for (const j of [A.J.l, A.J.r]) for (const q of [j.a, j.e, j.t, j.k]) bake(q); A.g.traverse(q => { if (q.isMesh) q.receiveShadow = true; }); A.lk = o; return A;
  },
  legs(A, o, c) { if (!o.pQ) return; const m = fmat(c), d = fmat(new T.Color(c).multiplyScalar(.6).getHex(), .95); for (const j of [A.J.l, A.J.r]) { for (const q of j.t.children) if (q.isMesh) { q.scale.x *= 1.1; q.scale.z *= 1.1; } part(j.k, new T.CylinderGeometry(.067, .056, .24, 18, 1, true), m, 0, -.16, 0); part(j.k, new T.TorusGeometry(.05, .017, 8, 20).rotateX(Math.PI / 2), m, 0, -.29, 0); part(j.k, new T.CylinderGeometry(.056, .053, .055, 18), d, 0, -.335, 0); } },
  neck(A, o, w) {
    if (!o.pX) return; const B = A.body; if (o.pX === 4) { const go = fmat(0xe0b040, .22, .95); for (let i = 0; i < 26; i++) { const a = i / 25 * Math.PI, z = Math.cos(a) * .1; part(B, new T.TorusGeometry(.0095, .0036, 5, 9), go, .118 * w + .05 * Math.sin(a), .575 - .14 * Math.sin(a), z, i % 2 * 1.2, .5, a); } return; }
    const C = [0, [0xe8eaec, 0xc4161c], [0x1b4fa0, 0xe8eaec], [0xc4161c, 0xe8eaec]][o.pX].map(v => fmat(v, .95)); for (let i = 0; i < 12; i++) part(B, new T.TorusGeometry(.092, .034, 8, 5, Math.PI / 6 + .03).rotateX(Math.PI / 2).rotateY(i * Math.PI / 6).scale(1.12, 1, 1.12), C[i % 2], -.012, .612, 0); for (let i = 0; i < 3; i++) part(B, new T.BoxGeometry(.022, .046, .06), C[i % 2], .118 * w + i * .014, .560 - i * .044, -.088, 0, .45, .34);
  },
  // nadruk z przodu i na plecach: łata w kolorze bluzy, żeby nie potrzebować przezroczystości
  PR: [0, ['DIAMOND', 'WEAR'], ['POLSKA'], ['STAL', 'RZESZÓW'], ['RESOVIA', 'RZESZÓW'], ['JEBAĆ', '60 I SĄD'], ['BÓG HONOR', 'OJCZYZNA'], ['NIE MAM', 'WAHY'], ['LAWETA', 'U BULKA 24H'], ['LEPSZY', 'TRZEPACZ']],
  print(B, o, top, w) {
    const k = o.pN, L = this.PR[k], lite = (top >> 16) * .3 + (top >> 8 & 255) * .59 + (top & 255) * .11 > 120, ink = lite ? '#14161b' : '#f2f3f5', t = canvasTex(512, 320, (g, W, H) => {
      g.fillStyle = '#' + top.toString(16).padStart(6, '0'); g.fillRect(0, 0, W, H); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; let y = 160; const band = (a, b) => { g.fillStyle = a; g.fillRect(56, 34, 400, 32); g.fillStyle = b; g.fillRect(56, 66, 400, 32); y = 205; };
      if (k === 1) { g.strokeStyle = ink; g.lineWidth = 7; g.beginPath(); for (const [i, p] of [[196, 52], [316, 52], [352, 88], [256, 156], [160, 88]].entries()) i ? g.lineTo(...p) : g.moveTo(...p); g.closePath(); g.moveTo(160, 88); g.lineTo(352, 88); g.moveTo(222, 88); g.lineTo(256, 156); g.lineTo(290, 88); g.lineTo(256, 52); g.lineTo(222, 88); g.stroke(); y = 230; }
      if (k === 2 || k === 6) band('#f2f3f5', '#c4161c'); if (k === 3) band('#f2f3f5', '#1b4fa0'); if (k === 4) band('#c4161c', '#f2f3f5'); if (k === 7) { g.fillStyle = '#ffb52e'; g.beginPath(); g.moveTo(256, 24); g.bezierCurveTo(300, 82, 300, 118, 256, 120); g.bezierCurveTo(212, 118, 212, 82, 256, 24); g.fill(); y = 218; }
      const n = L.length, hh = n > 1 ? 84 : 120; L.forEach((s, i) => { let f = n > 1 ? 88 : 120; do g.font = `700 ${f -= 2}px Bahnschrift,Arial`; while (g.measureText(s).width > 460); g.fillStyle = ink; g.fillText(s, 256, y + (i - (n - 1) / 2) * hh); });
    }), m = new T.MeshStandardMaterial({ map: t, roughness: .85 }), puf = o.pJ === 1, rx = (puf ? .168 : .1395) * w * (o.pW > 1 ? 1.06 : 1), rz = (puf ? .222 : .2035) * w; for (const [a, h, y, s] of [[Math.PI / 2, .215, .345, .80], [Math.PI * 1.5, .235, .33, .86]]) part(B, new T.CylinderGeometry(1, 1, h, 26, 1, true, a - s, s * 2).scale(rx, 1, rz), m, 0, y, 0);
  },
  drop(A) { if (!A) return; scene.remove(A.g); A.g.traverse(q => { if (!q.isMesh) return; if (q.geometry !== Face.t0 && q.geometry !== Face.g0) q.geometry.dispose(); const m = q.material; if (m.map && m.map.isCanvasTexture && m !== One.m) { m.map.dispose(); m.dispose(); } }); },
  // włosy, broda i czapki to siatka twarzy odsunięta od skóry tam, gdzie maska f(kąt od przodu, y, x, z) > 0; na brzegu chowa się pod skórę
  grow(f, th, soft = .012) {
    const g0 = Face.geo(), P0 = g0.attributes.position, N = g0.attributes.normal, n = P0.count, P = new Float32Array(n * 3), M = new Float32Array(n), I = []; for (let i = 0; i < n; i++) { const x = P0.getX(i), y = P0.getY(i), z = P0.getZ(i), m = M[i] = sstep(0, soft, f(Math.abs(Math.atan2(z / .081, x / .1)), y, x, z)), t = m ? -.003 + m * ((typeof th === 'function' ? th(x, y, z) : th) + .003) : -.003; P[i * 3] = x + N.getX(i) * t; P[i * 3 + 1] = y + N.getY(i) * t; P[i * 3 + 2] = z + N.getZ(i) * t; }
    const X = g0.index.array; for (let i = 0; i < X.length; i += 3) if (M[X[i]] + M[X[i + 1]] + M[X[i + 2]] > 0) I.push(X[i], X[i + 1], X[i + 2]); const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('uv', g0.attributes.uv.clone()); g.setIndex(I); g.computeVertexNormals(); return g;
  },
  // linia włosów: czoło, skronie, za uchem, kark
  line(a) { const L = [[0, .070], [.55, .074], [.95, .050], [1.3, .012], [1.5, -.012], [1.75, .004], [2.1, -.040], [3.15, -.074]]; let i = 1; while (i < L.length - 1 && a > L[i][0]) i++; const [p, u] = L[i - 1], [q, v] = L[i]; return lerp(u, v, clamp((a - p) / (q - p), 0, 1)); },
  hair(G, o, m) {
    const f = o.pF, hid = o.pC; if (!f || hid === 3) return; const strand = (x, y, z) => .0014 * Math.sin(z * 420 + x * 90) + .0010 * Math.sin(z * 980 + y * 300), H = (a, y) => y - this.line(a);
    if (f === 2) { if (!hid) part(G, this.grow((a, y, x, z) => Math.min(.017 - Math.abs(z), a < 1.5 ? y - .062 : y + .05), (x, y, z) => sstep(.045, .115, y - Math.min(x, 0) * 2) * (.042 + .014 * Math.sin(Math.atan2(y, x) * 17)) * (1 - (z / .019) ** 2 * .55), .006), m, 0, 0, 0); return; }
    part(G, this.grow(H, hid ? .006 : f === 3 ? .014 : (x, y, z) => .009 + .012 * sstep(.02, .12, y) + strand(x, y, z)), m, 0, 0, 0);
    if (f === 3) { const r = rng(5), P = Face.geo().attributes.position; for (let i = 0, k = 0; i < 4000 && k < 120; i++) { const j = r() * P.count | 0, x = P.getX(j), y = P.getY(j), z = P.getZ(j), a = Math.abs(Math.atan2(z / .081, x / .1)), e = H(a, y); if (e < .006 || hid && y > .035 || r() > Math.sqrt(1 - Math.min((y / .1271) ** 2, 1)) + .06) continue; k++; const q = 1.13; part(G, new T.SphereGeometry(.017 + r() * .008, 7, 5), m, x * q, y * q, z * q * 1.02); } }
    if (f === 4) { part(G, this.grow((a, y) => a > 1.62 ? .02 : 0, (x, y) => .016 + .018 * sstep(.05, -.11, y)), m, 0, 0, 0); part(G, new T.CapsuleGeometry(.062, .15, 6, 18).scale(.55, 1, 1.45), m, -.082, -.125, 0, 0, 0, -.10); for (const s of [-1, 1]) part(G, new T.CapsuleGeometry(.021, .17, 5, 12).scale(1.35, 1, .8), m, -.026, -.070, s * .087, s * -.05, 0, 0); }
    if (f === 5) { part(G, new T.TorusGeometry(.018, .008, 6, 14).rotateY(1.3), fmat(0xa32024, .6), -.132, .035, 0); part(G, new T.CapsuleGeometry(.026, .17, 5, 12), m, -.166, -.055, 0, 0, 0, -.22); part(G, new T.SphereGeometry(.026, 10, 8), m, -.144, .032, 0); }
  },
  hat(G, o, top) {
    if (o.pC === 1) { const m = fmat(new T.Color(top).multiplyScalar(.7).getHex(), .85); part(G, this.grow((a, y, x) => y - .042 - x * .10, (x, y) => .013 + .010 * sstep(.04, .11, y), .003), m, 0, 0, 0); part(G, new T.CylinderGeometry(.078, .078, .006, 30, 1, false, 0, Math.PI).scale(1, 1, 1.18).scale(1.05, 1, .92), m, .070, .046, 0, 0, 0, -.20); part(G, new T.SphereGeometry(.009, 8, 6).scale(1, .6, 1), m, .002, .151, 0); }
    if (o.pC === 2) { const m = fmat(new T.Color(top).multiplyScalar(.75).getHex(), .97), w = fmat(0xd9dce0, .97); part(G, this.grow((a, y, x) => y - .034 - x * .19, (x, y, z) => .020 + .0016 * Math.sin(Math.atan2(z, x) * 44) + .012 * sstep(.05, .12, y), .004), m, 0, 0, 0); part(G, this.grow((a, y, x) => { const q = y - .031 - x * .19; return Math.min(q, .036 - q); }, (x, y, z) => .027 + .0016 * Math.sin(Math.atan2(z, x) * 44), .010), w, 0, 0, 0); part(G, new T.SphereGeometry(.033, 14, 12), w, -.006, .182, 0); }
    if (o.pC === 3) { const ja = fmat(top, .92), pr = [[.004, -.170], [.07, -.160], [.122, -.120], [.146, -.06], [.146, 0], [.135, .055], [.122, .085], [.113, .088], [.108, .075], [.118, .03], [.122, -.05], [.09, -.12]]; part(G, new T.LatheGeometry(pr.map(q => new T.Vector2(...q)), 32).rotateZ(-Math.PI / 2).scale(1, 1.16, .92), ja, 0, .002, 0); part(G, new T.TorusGeometry(.088, .034, 12, 26).rotateX(Math.PI / 2).scale(1.05, 1.1, 1.05), ja, -.016, -.135, 0, 0, 0, -.12); }
  },
  specs(G, k) { const m = fmat(0x111215, .35), l = fmat(k > 1 ? 0x08090b : 0x9fb4c0, .08, k > 1 ? .3 : .5), x = Face.x(.012, .031) + .019; for (const s of [-1, 1]) { part(G, new T.TorusGeometry(.023, .0026, 6, 26).rotateY(Math.PI / 2).scale(1, .85, 1), m, x, .012, s * .031); if (k > 1) part(G, new T.CylinderGeometry(.023, .023, .003, 24).rotateZ(Math.PI / 2).scale(1, .85, 1), l, x, .012, s * .031); part(G, new T.BoxGeometry(.115, .004, .003), m, x - .057, .016, s * .070, 0, s * .27, 0); } part(G, new T.BoxGeometry(.003, .003, .018), m, x + .002, .016, 0); },
  top(A, o, c, w) {
    const B = A.body, m = fmat(c), wh = fmat(0xd9dde2, .8), dk = fmat(new T.Color(c).multiplyScalar(.6).getHex(), .92); if (o.pB > 1) { const h = fmat(this.O.pK[1][o.pK][1], .95), nap = (x, y, z) => .0012 * Math.sin(z * 700 + y * 260), F = new T.Group(); F.position.y = .135; A.head.add(F); part(F, this.grow((a, y, x, z) => x < .04 ? 0 : Math.min(.0085 - Math.abs(y + .0385 + Math.abs(z) * .16), .031 - Math.abs(z)), (x, y, z) => .006 + nap(x, y, z), .005), h, 0, 0, 0); if (o.pB === 3) part(F, this.grow((a, y, x, z) => a > 1.5 ? 0 : Math.min(Math.hypot((y + .052) / .017, z / .031) * .02 - .02, a > 1.05 ? .012 - y - (1.5 - a) * .04 : -.030 - y - Math.max(0, .05 - Math.abs(z)) * .1), (x, y, z) => .007 + .012 * sstep(-.06, -.12, y) + nap(x, y, z), .008), h, 0, 0, 0); flat(F); }
    if (o.pJ === 0) { if (!o.pN) part(B, new T.BoxGeometry(.03, .13, .25 * w, 2, 2, 4), dk, .138 * w, .15, 0, 0, 0, -.06); if (!o.pN) for (const z of [-.04, .04]) part(B, new T.CapsuleGeometry(.005, .12, 3, 6), wh, .148 * w, .44, z, 0, 0, -.12); if (o.pC !== 3) part(B, new T.TorusGeometry(.085, .036, 10, 24).rotateX(Math.PI / 2).scale(1.1, 1, 1.15), m, -.03, .585, 0, 0, 0, .25); }
    if (o.pJ === 1) { for (let i = 0; i < 5; i++) part(B, new T.TorusGeometry(.142, .048, 10, 30).rotateX(Math.PI / 2).scale(.84 * w, 1, 1.12 * w), m, 0, .13 + i * .088, 0); part(B, new T.TorusGeometry(.07, .034, 10, 22).rotateX(Math.PI / 2), m, 0, .615, 0); if (!o.pN) part(B, new T.BoxGeometry(.006, .42, .012), dk, .167 * w, .32, 0); for (const j of [A.J.l, A.J.r]) for (const [q, n] of [[j.a, 3], [j.e, 3]]) for (let i = 0; i < n; i++) part(q, new T.TorusGeometry(.044, .029, 8, 18).rotateX(Math.PI / 2), m, 0, -.03 - i * .085, 0); }
    if (o.pJ === 3) { const f = o.pW > 1 ? 1.06 : 1, X = a => .1405 * w * f * Math.cos(a), Z = a => .205 * w * Math.sin(a), li = fmat(new T.Color(c).lerp(new T.Color(0xffffff), .25).getHex(), .9), Y = [0xb08f38, 0x8f7026, 0xc46a2c].map(q => fmat(q, .35)), r = rng(12); for (const s of [-1, 1]) part(B, new T.BoxGeometry(.075, .016, .085), li, .055, .585, s * .052, s * .45, s * -.5, -.75); if (!o.pN) { part(B, new T.BoxGeometry(.006, .44, .03), li, .139 * w * f, .31, 0); for (let i = 0; i < 5; i++) part(B, new T.CylinderGeometry(.007, .007, .006, 10).rotateZ(Math.PI / 2), wh, .144 * w * f, .14 + i * .085, 0); part(B, new T.BoxGeometry(.008, .085, .075), li, X(.5) + .002, .40, Z(-.5), 0, .32, 0); } for (let i = 0; i < 22; i++) { const a = .62 + (r() - .5) * .5, s = .012 + r() * .018; part(B, new T.SphereGeometry(1, 10, 8).scale(.007, s, s * (.7 + r() * .6)), Y[i % 3], X(a) + .002, .12 + (r() - .5) * .10, Z(a), 0, -a, 0); } for (const j of [A.J.l, A.J.r]) part(j.e, new T.CylinderGeometry(.053, .053, .045, 16), li, 0, -.215, 0); }
    if (o.pJ === 2) { part(B, new T.TorusGeometry(.062, .02, 8, 20).rotateX(Math.PI / 2), m, 0, .6, 0); if (!o.pN) part(B, new T.BoxGeometry(.005, .46, .01), wh, .141 * w, .33, 0); for (const j of [A.J.l, A.J.r]) { const s = j === A.J.l ? -1 : 1, q = lerp(1, w, .7); for (const d of [-.018, 0, .018]) for (const [p, h, r, y] of [[j.a, .24, .0585, -.13], [j.e, .2, .0505, -.11], [j.t, .34, .0785, -.2], [j.k, .3, .0625, -.18]]) part(p, new T.BoxGeometry(.009, h, .006), wh, d, y, s * r * q).castShadow = false; } }
  }
};

// SZAFA: ubrania gracza i cztery zapisane zestawy, trzymane na koncie. Rzecz to klucz i numer z Look.O, np. 'pJ1' = puchówka.
// SKLEP: rzeczy z CENA kupuje się za kasę z gry, reszta z zakresu START jest za darmo, a to, co dalej w Look.O, to nagrody za poziomy i misje.
// Nowy ciuch do sklepu: dopisz NA KOŃCU listy w Look.O (START zostaje) i podaj cenę w CENA
const Szafa = {
  START: { pG: 3, pC: 4, pJ: 3, pT: 8, pP: 5, pD: 4, pN: 1, pQ: 1, pX: 1 }, N: 4, m: [], z: [], get K() { return Object.keys(this.START); },
  CENA: { pC1: 200, pC2: 250, pG1: 150, pG2: 400, pT3: 300, pT4: 300, pT5: 400, pT6: 400, pT7: 300, pP3: 600, pP4: 500, pD2: 800, pD3: 700, pJ2: 1200, pJ1: 2500 },
  has(k, i) { return !(k in this.START) || i < this.START[k] && !this.CENA[k + i] || this.m.includes(k + i); },
  // kto grał przed sklepem, zatrzymuje to, co ma na sobie i w zapisanych zestawach (c = już przeliczone)
  old(look) { if (this.c) return; this.c = 1; const L = this.K.map(k => look === undefined ? cfg[k] : Look.vet(look)[Look.K.indexOf(k)]), N = [L, ...this.z.filter(Boolean)].flatMap(q => this.K.map((k, j) => k + q[j])).filter(q => this.CENA[q]); this.m = [...new Set([...this.m, ...N])].sort(); this.save(); },
  // przymierzanie tylko w menu: postać ma rzecz na sobie, ale nic się nie zapisuje
  tr: '', look() { const a = Look.pack(); if (this.tr) a[Look.K.indexOf(this.tr.slice(0, 2))] = +this.tr.slice(2); return a; }, off() { if (!this.tr) return; this.tr = ''; Foot.redo(); },
  buy(q) { const k = q.slice(0, 2), i = +q.slice(2); if (!this.CENA[q] || this.has(k, i) || !Gar.pay(this.CENA[q])) return false; this.tr = ''; cfg[k] = i; this.add(k, i); Foot.done(); this.draw(); return true; },
  shop(p) {
    const L = Object.keys(this.CENA).filter(q => !this.has(q.slice(0, 2), +q.slice(2))); const b = document.createElement('b'); b.className = 'pzh'; b.textContent = 'Sklep'; const s = document.createElement('small'); s.className = 'szi'; s.textContent = L.length ? `Masz ${zl(Story.cash)}. Dotknij „Przymierz”, żeby zobaczyć rzecz na sobie.` : 'Masz już wszystko ze sklepu.'; p.append(b, s);
    for (const q of L) { const k = q.slice(0, 2), v = Look.O[k][1][+q.slice(2)], c = this.CENA[q], r = Lvl.row(p, Look.O[k][0] + ': ' + (Array.isArray(v) ? v[0] : v).toLowerCase(), Story.cash < c ? 'Brakuje ' + zl(c - Story.cash) : '', 'Kup za ' + zl(c), Story.cash < c, () => { if (this.buy(q)) UI.toast('Kupione i założone.', 2500); }), t = document.createElement('button'); t.type = 'button'; t.className = 'sec'; t.textContent = 'Przymierz'; t.setAttribute('aria-pressed', this.tr === q); t.onclick = () => { this.tr = this.tr === q ? '' : q; Foot.face = this.tr && Look.HEAD.includes(k) ? 1 : 0; Foot.redo(); this.draw(); }; r.lastChild.before(t); }
  },
  add(k, i) { if (this.has(k, i) || !Look.O[k][1][i]) return false; this.m = [...this.m, k + i].sort(); this.save(); this.draw(); return true; },
  // nieznane rzeczy zostają na liście, bo mogły być kupione w nowszej wersji gry
  clean(d) { const m = Array.isArray(d?.m) ? d.m : [], z = Array.isArray(d?.z) ? d.z : []; return { m: [...new Set(m.filter(q => typeof q === 'string' && /^p[A-Z]\d{1,3}$/.test(q)))].sort().slice(0, 400), z: Array.from({ length: this.N }, (_, i) => Array.isArray(z[i]) && z[i].length > 5 && z[i].length <= this.K.length && z[i].every(v => Number.isInteger(v) && v >= 0 && v < 1000) ? this.K.map((k, j) => z[i][j] ?? 0) : null), ...(d?.c ? { c: 1 } : {}) }; },
  pack() { return { m: [...this.m], z: [...this.z], ...(this.c ? { c: 1 } : {}) }; }, load(look) { this.c = 0; this.tr = ''; Object.assign(this, this.clean(store('szafa' + Top.SUF))); this.old(look); this.fit(); }, save() { store('szafa' + Top.SUF, this.pack()); },
  // dwa urządzenia: ubrania się sumują, a w każdym zestawie wygrywa ten zmieniony tutaj
  mix(b, m, s) { [b, m, s] = [b, m, s].map(q => this.clean(q)); return this.clean({ m: [...m.m, ...s.m], z: m.z.map((q, i) => JSON.stringify(q) !== JSON.stringify(b.z[i]) ? q : s.z[i]), c: m.c && s.c }); },
  // zdejmuje to, czego nie ma w szafie, np. po wylogowaniu
  fit() { let c = false; this.K.forEach(k => { if (!this.has(k, cfg[k])) { cfg[k] = Look.DEF[Look.K.indexOf(k)]; c = true; } }); return c; },
  wear(i) { const q = this.z[i]; if (!q) return; this.tr = ''; this.K.forEach((k, j) => { if (Look.O[k][1][q[j]] && this.has(k, q[j])) cfg[k] = q[j]; }); Foot.face = 0; Foot.done(); this.draw(); },
  put(i) { this.z = this.z.map((q, j) => j === i ? this.K.map(k => cfg[k]) : q); this.save(); this.draw(); },
  draw() { const p = $('t4'), y = p.scrollTop; Foot.menu(p); p.scrollTop = y; },
  menu(p) {
    const mk = (t, q, o = {}) => { const e = Object.assign(document.createElement(t), o); q.append(e); return e; }, n = this.K.reduce((s, k) => s + Look.O[k][1].filter((v, i) => this.has(k, i)).length, 0); mk('small', p, { className: 'szi', textContent: `Rzeczy w szafie: ${n}. ` + (Konto.tok ? 'Szafa jest zapisana na Twoim koncie.' : 'Szafa jest tylko na tym urządzeniu. Zaloguj się, żeby mieć ją na koncie.') });
    const f = mk('fieldset', p), now = JSON.stringify(this.K.map(k => cfg[k])); mk('legend', f, { textContent: 'Zestawy' }); const g = mk('div', f, { className: 'szz' }); this.z.forEach((q, i) => { const w = mk('button', g, { type: 'button', className: 'sec', textContent: q ? 'Załóż zestaw ' + (i + 1) : `Zestaw ${i + 1} jest pusty`, disabled: !q }); w.setAttribute('aria-pressed', !!q && JSON.stringify(q) === now); w.onclick = () => this.wear(i); const s = mk('button', g, { type: 'button', className: 'sec', textContent: 'Zapisz' }); s.setAttribute('aria-label', 'Zapisz obecne ubranie jako zestaw ' + (i + 1)); s.onclick = () => { this.put(i); UI.toast('Zapisano zestaw ' + (i + 1) + '.', 2000); }; });
  }
};

// CHODZENIE: gracz obok auta. Auto stoi na ręcznym z wyłączonym silnikiem, reszta gry liczy dalej po aucie
Object.assign(Actor.P, { run: [.35, .12, 1.35, .35, .12, 1.35, .16, -.05], wave: Actor.P.wave || [.10, .10, .62, 1.35, .28, .95, .02, .02], hello: [.05, .08, .12, 2.7, .25, .5, 0, 0], down: [1.2, .9, .3, 1.2, .9, .3, 0, 0] });
Actor.P.vape = [.05, .08, .15, 1.06, 0, 1.95, -.04, -.06]; // dłoń przy ustach
const Foot = {
  on: false, x: 0, z: 0, yaw: 0, v: 0, cy: 0, down: 0, vx: 0, vz: 0, hi: 0, tab: false, face: 0, zf: 0, R: .27, WALK: 1.7, RUN: 5.4, a: null,
  init() { Szafa.load(); Look.set(cfg.pH === undefined ? null : Look.pack()); Szafa.fit(); this.redo(); },
  redo() { const v = this.a && this.a.g.visible; Look.drop(this.a); this.a = Look.make(Szafa.look()); this.a.g.visible = !!v; this.at0 = null; },
  // punkt gracza na mapce i dla cieni: pieszy albo auto
  get at() { return this.on ? this : me; },
  // miejsce obok auta: od strony kierowcy, potem pasażera, z tyłu, z przodu
  spot() { const c = Math.cos(me.yaw), s = Math.sin(me.yaw), w = me.spec.w + .5, l = me.spec.wb / 2 + 1.35; for (const [a, b] of [[.15, -w], [.15, w], [-l, 0], [l, 0]]) { const x = me.x + a * c + b * s, z = me.z - a * s + b * c; if (!World.hit(x, z, this.R) && !World.inBld(x, z, .2)) return [x, z, me.yaw - Math.sign(b) * Math.PI / 2]; } return null; },
  toggle() { this.on ? this.board() : this.exit(); },
  exit() {
    if (!playing || Story.cut) return; const no = Cop.mine ? 'Nie teraz, masz policję na karku.' : me.tum || me.speed > 1.2 ? 'Najpierw zatrzymaj auto.' : ''; if (no) { UI.toast(no, 2500); return; } const p = this.spot(); if (!p) { UI.toast('Nie ma jak otworzyć drzwi. Podjedź kawałek.', 3000); return; }
    bankDrift(); dropRope(); Paka.ask?.(false); this.eng = !me.dead; me.dead = true; me.vx = me.vz = me.r = 0; [this.x, this.z, this.yaw] = p; this.on = true; this.v = this.down = this.vx = this.vz = this.hi = 0; this.car = [me.x, me.z]; this.cm = camMode; camMode = 1; mouse.yaw = 0; mouse.pitch = 0; this.cy = me.yaw; this.cd = 0; acts = {}; Touch.free?.(); Touch.end?.(); this.a.pose('stand', true); this.vlk = 0; if (Snd.ac) Snd.thud(.5); this.body();
    UI.toast(TOUCH ? 'Lewy kciuk: kierunek. Po prawej Sprint, Chód i Vape: trzymaj i puść. „Wsiądź” działa przy aucie.' : `${keyName(keys.gas)} ${keyName(keys.left)} ${keyName(keys.brake)} ${keyName(keys.right)}: chodzenie, Shift: bieg, ${keyName(keys.horn)}: machanie, ${keyName(keys.vape)}: vape (trzymaj i puść), ${keyName(keys.door)} przy aucie: wsiadasz.`, 7000);
  },
  near() { const q = this.box(me, this.x, this.z); return Math.hypot(q[0], q[1]) < 1.5; },
  board() { if (this.down > 0) return; if (Gar.none) { UI.toast('To jeszcze nie Twoje auto. Podejdź i kup.', 2500); return; } if (!this.near()) { UI.toast('Podejdź do swojego auta, żeby wsiąść.', 2500); return; } this.off(); },
  // z powrotem za kółkiem, także przy lawecie, powrocie na drogę i scence
  off() { if (!this.on) return; this.on = false; this.v = 0; this.dark(); this.cough(this.a); this.a.hide(); this.a.v = 0; camMode = this.cm; mouse.yaw = mouse.pitch = 0; cs.p.y = 0; cs.y = me.yaw; acts = {}; Touch.free?.(); Touch.end?.(); if (Snd.ac) Snd.thud(.5); if (this.eng && me.dead && !Fuel.dry && me.start()) Snd.ac && Snd.starter(); this.body(); },
  body() { document.body.classList.toggle('foot', this.on); },
  // wektor od brzegu auta do punktu, w układzie auta; [0, 0] = w środku
  box(c, x, z) { const k = Math.cos(c.yaw), n = Math.sin(c.yaw), dx = x - c.x, dz = z - c.z, l = dx * k - dz * n, w = dx * n + dz * k, S = c.spec, f = S.wb / 2 + S.front, r = -S.wb / 2 - S.rear; return [l - clamp(l, r, f), w - clamp(w, -S.w, S.w), l, w, f, r, S.w]; },
  // auto wypycha pieszego, a rozpędzone przewraca
  car1(c) {
    if (Math.abs(c.x - this.x) > 5 || Math.abs(c.z - this.z) > 5 || c.y - World.ground(this.x, this.z) > 1.5) return; let [a, b, l, w, f, r, W] = this.box(c, this.x, this.z), d = Math.hypot(a, b); if (d >= this.R) return; let p = this.R - d; if (d < 1e-4) { const q = [f - l, l - r, W - w, W + w], i = q.indexOf(Math.min(...q)); a = [1, -1, 0, 0][i]; b = [0, 0, 1, -1][i]; p = q[i] + this.R; d = 1; } a /= d; b /= d; const k = Math.cos(c.yaw), n = Math.sin(c.yaw), nx = a * k + b * n, nz = -a * n + b * k; this.x += nx * p; this.z += nz * p;
    const v = c.vx * nx + c.vz * nz; if (v > 2.2 && !(this.down > 0)) { this.down = 2.6; const q = Math.min(1, 9 / Math.hypot(c.vx, c.vz)); this.vx = c.vx * .8 * q + nx; this.vz = c.vz * .8 * q + nz; if (Snd.ac) Snd.thud(clamp(v / 8, .4, 1.2)); }
  },
  // co klatkę, po policzeniu aut
  tick(dt) {
    if (Szafa.tr && !this.pre()) Szafa.off(); const A = this.a, d = $('tb-door'); if (!A || Story.cut?.p.A.ja === A) return; /* gra w scence */ if (this.on && !Gar.none && Math.hypot(me.x - this.car[0], me.z - this.car[1]) > 7) this.off(); if (!this.on) { if (!this.pre()) A.hide(); if (this.pre()) this.show(dt); return; } this.car = [me.x, me.z]; if (this.pre()) { this.at0 ||= [this.x, this.z, this.yaw]; this.show(dt); return; }
    let mx = 0, my = 0; if (playing && !UI.typing) { my = (acts.gas || down.ArrowUp ? 1 : 0) - (acts.brake || down.ArrowDown ? 1 : 0); mx = (acts.right || down.ArrowRight ? 1 : 0) - (acts.left || down.ArrowLeft ? 1 : 0); }
    let run = this.shift && playing; if (TOUCH && playing && (Touch.sx || Touch.sy)) { mx = Touch.sx; my = -Touch.sy; run = Math.hypot(mx, my) > .92; } if (TOUCH && playing && (acts.run || acts.walk)) { /* bez kierownicy pod kciukiem: prosto przed siebie */ if (Math.hypot(mx, my) < .15) { mx = 0; my = 1; } run = !!acts.run; } const g = playing && [...(navigator.getGamepads?.() || [])].find(q => q && q.connected); if (g) { const ax = g.axes[0] || 0, ay = g.axes[1] || 0; if (Math.hypot(ax, ay) > .18) { mx = ax; my = -ay; run = (g.buttons[7]?.value || 0) > .3 || (g.buttons[0]?.value || 0) > .5; } const rx = g.axes[2] || 0; if (Math.abs(rx) > .15) { mouse.yaw = -rx * 2.6 * dt; mouse.idle = 0; } }
    if (!acts.vape) this.vlk = 0; if (acts.vape && playing && !this.vlk && !Epet.f && !(A.w && A.w.in)) { this.vlk = 1; Epet.dry(); } const vap = acts.vape && playing && !UI.typing && !this.vlk && !(this.down > 0); if (vap) run = false;
    // kierunek względem kamery; kamera sama wolno wraca za plecy
    this.cy += mouse.yaw; mouse.yaw = 0; const L = Math.min(1, Math.hypot(mx, my)); let want = 0; if (this.down > 0) { this.down -= dt; const k = Math.exp(-dt * 2.4); this.x += this.vx * dt; this.z += this.vz * dt; this.vx *= k; this.vz *= k; this.v = 0; } else if (L > .12) { want = (run ? this.RUN : this.WALK) * (run ? 1 : L); const a = this.cy + Math.atan2(-mx, my); this.yaw += Cop.wrap(a - this.yaw) * (1 - Math.exp(-dt * 11)); this.hi = 0; if (!mouse.drag && mouse.idle > .8) this.cy += clamp(Cop.wrap(this.yaw - this.cy), -1.2, 1.2) * Math.min(1, dt * (run ? 1.5 : .9)); }
    this.v += (want - this.v) * (1 - Math.exp(-dt * 9)); if (this.v < .03 && !want) this.v = 0; this.x += Math.cos(this.yaw) * this.v * dt; this.z -= Math.sin(this.yaw) * this.v * dt; if (this.hi > 0) this.hi -= dt;
    for (let i = 0; i < 2; i++) { const h = World.hit(this.x, this.z, this.R); if (h) { this.x += h.nx * h.depth; this.z += h.nz * h.depth; } } this.car1(me); for (const o of others.values()) if (o.buf.length && !o.ghost) this.car1(o.car); for (const u of Cop.units) if (u.m.root.visible) this.car1(u.car);
    this.draw(A, this.x, this.z, this.yaw, this.v, (this.hi > 0 ? 2 : 0) | (this.down > 0 ? 4 : 0) | (vap ? 8 : 0) | Apteka.bits(), dt); this.puffs = A.w && (A.w.in || A.w.ex > 0); if (vap && !A.w.in && A.w.t >= this.FULL + .6) this.vlk = 1; /* płuca pełne: wypuszcza sam */ if (d) d.classList.toggle('dim', !this.near());
  },
  // ---------- VAPE: trzymanie = wdech, puszczenie = chmura tym większa, im dłuższy wdech. Kolega wysyła tylko „wciąga”, resztę liczy każdy u siebie
  FULL: 2.8, // sekundy do pełnych płuc
  vape(A, inh, dt) {
    let w = A.w; if (!w) { if (!inh) return ''; w = A.w = { k: 0, t: 0, ex: 0, s: 0, n: 0, m: 0, see: 0, in: false, snd: null }; const g = w.g = new T.Group(), G = this.vg ||= [new T.BoxGeometry(.05, .12, .03).translate(.035, -.02, 0), new T.CylinderGeometry(.011, .009, .05, 8).translate(.035, -.105, 0), new T.SphereGeometry(.0085, 8, 6).translate(.035, .015, .016)]; this.vm ||= Object.assign(fmat(0x101114, .4).clone(), { emissive: new T.Color(0x35ffd8), emissiveIntensity: 2.5 }); g.add(new T.Mesh(G[0], fmat(0x44b0a0, .3, .3)), new T.Mesh(G[1], fmat(0x17181b, .45, .5)), w.led = new T.Mesh(G[2], this.vm)); A.J.r.h.add(g); }
    const near = cam.position.distanceToSquared(A.g.position) < 3600;
    if (inh && !(w.ex > 0) && w.t < this.FULL + .6) { if (!w.in) { w.in = true; w.k = w.t = 0; if (A === this.a) w.snd = this.wdech(); } w.t += dt; w.k = Math.min(1, w.t / this.FULL); w.see = 1.2; }
    else if (w.in) { this.cough(A); { const k = w.k; w.k = Math.max(k, .12); /* samo kliknięcie to mały buch */ if (A === this.a) Epet.use(k); w.s = w.k; w.ex = .3 + 1.15 * w.k; w.n = 0; if (near && Snd.ac?.state === 'running') Snd.burst(Snd.out, 1150, .5, (A === this.a ? .16 : .06) * (.4 + .6 * w.k), .5 + w.k, 'bandpass'); } }
    if (!inh) w.t = 0; if (w.ex > 0) { w.ex -= dt; w.see = 1.2; w.n += dt * (26 + 50 * w.s); const n = Math.min(w.n | 0, 5); w.n -= w.n | 0; if (n && near) this.cloud(A, n, .55 + .95 * w.s); } w.see -= dt; w.g.visible = w.see > 0; w.led.visible = w.in; w.m += ((w.in ? 1 : 0) - w.m) * (1 - Math.exp(-dt * 9)); return w.in ? 'vape' : w.ex > 0 ? 'wydech' : '';
  },
  cough(A) { const w = A && A.w; if (!w) return; w.in = false; if (w.snd) { w.snd(); w.snd = null; } },
  // szum wciąganego powietrza z trzaskaniem grzałki, cichnie po puszczeniu
  wdech() { const a = Snd.ac; if (!a || a.state !== 'running') return null; const s = Snd.src(Snd.noise), b = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime; b.type = 'bandpass'; b.frequency.setValueAtTime(1700, t); b.frequency.linearRampToValueAtTime(3000, t + this.FULL); b.Q.value = .9; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.07, t + .25); s.connect(b).connect(g).connect(Snd.out); s.start(); return () => { const n = a.currentTime; g.gain.cancelScheduledValues(n); g.gain.setTargetAtTime(0, n, .04); s.stop(n + .3); }; },
  cloud(A, n, v) { const m = A.head.localToWorld(V3(.15, .07, 0)), c = Math.cos(A.yaw), s = -Math.sin(A.yaw), r = () => Math.random() - .5; for (let i = 0; i < n; i++) { const w = v * (.4 + Math.random() * 1.5) + A.v, h = Math.max(v, .5) * .8, [a, R, G, B] = TIMES[cfg.time].lamp ? [.17, .8, .85, .88] : [.55, 1.25, 1.3, 1.35], q = Epet.SM[A.sm | 0][2]; FX.puff(m.x, m.y, m.z, c * w + r() * h, .12 + r() * h, s * w + r() * h, .09 + Math.random() * .1, 2 + Math.random() * 1.3, a, R * q[0], G * q[1], B * q[2], 3.4, -.06); } },
  draw(A, x, z, yaw, v, f, dt) {
    A.sm = f >> 5 & 3; Apteka.wear(A, !!(f & 16)); const vp = this.vape(A, !!(f & 8) && !(f & 4), dt); A.y0 = undefined; A.to = null; /* scenka mogła zostawić wysokość swojej podłogi i niedokończony marsz */
    A.x = x; A.z = z; A.yaw = yaw; A.v = f & 4 ? 0 : v; A.g.visible = true; A.pose(f & 4 ? 'down' : vp ? vp : v > 3.2 ? 'run' : f & 2 ? 'hello' : 'stand'); A.tick(dt); if (A.w && A.w.m > .01) A.J.r.a.rotation.y = A.w.m; /* łokieć na zewnątrz, dłoń przy ustach */ if (f & 2 && !vp && !(f & 4)) A.J.r.e.rotation.z = .5 + Math.sin(T0 * 9) * .35; const t = A.lie = (A.lie || 0) + ((f & 4 ? 1 : 0) - (A.lie || 0)) * (1 - Math.exp(-dt * (f & 4 ? 9 : 5))); A.g.rotation.z = t * 1.5; if (t > .01) A.g.position.y += t * .16;
    const b = T0 * .29 + (A.o.h * 7) % 1; A.face.set(f & 2 ? .8 : vp ? 0 : .12, vp === 'wydech' ? .45 : vp ? .12 : b % 1 < .02 ? .05 : 0); A.face.fine.visible = cam.position.distanceToSquared(A.g.position) < 200;
  },
  // ---------- kamera za plecami, nie wchodzi w budynki ani pod ziemię
  camera(dt) {
    const a = this.cy + (acts.back ? Math.PI : 0), el = .20 + mouse.pitch * .9, gy = World.ground(this.x, this.z), y = this.cgy = this.cd ? this.cgy + (gy - this.cgy) * (1 - Math.exp(-dt * 10)) : gy, hy = y + 1.52, sx = Math.sin(a) * .28, sz = Math.cos(a) * .28; let D = clamp(3.1 * mouse.zoom, 1.4, 7), ok = D; const P = q => [this.x + sx - Math.cos(a) * q * Math.cos(el), hy + Math.sin(el) * q, this.z + sz + Math.sin(a) * q * Math.cos(el)];
    for (let q = .4; q <= D; q += .3) { const [x, , z] = P(q); if (World.inBld(x, z, .25)) { ok = Math.max(.5, q - .35); break; } } this.cd = !this.cd || ok < this.cd ? ok : this.cd + (ok - this.cd) * (1 - Math.exp(-dt * 4)); const [x, h, z] = P(this.cd); cam.position.set(x, Math.max(h, World.ground(x, z) + .3), z); cam.lookAt(this.x + sx, hy - .06, this.z + sz); this.fov(56 + this.v);
  },
  fov(f) { if (Math.abs(cam.fov - f) > .02) { cam.fov += (f - cam.fov) * .12; cam.updateProjectionMatrix(); } },
  // ---------- podgląd w menu: postać staje obok auta, kamera od przodu; przy twarzy podjeżdża bliżej
  pre() { return this.tab && !playing && !$('menu').hidden; },
  show(dt) { if (!this.at0) this.at0 = this.spot() || [me.x + 3, me.z + 3, 0]; const [x, z] = this.at0; this.draw(this.a, x, z, this.at0[2] - .25 + mouse.yaw, 0, 0, dt); },
  shoot(dt) {
    if (!this.at0) return; const [x, z, w] = this.at0, y = World.ground(x, z), k = this.zf += ((this.face ? 1 : 0) - this.zf) * (1 - Math.exp(-dt * 5)), h = this.a.o.h, P = $('side').offsetWidth / innerWidth, f = 34, tall = P > .9, d = lerp(3.9, 1.35, k) * (cam.aspect < 1 ? 1.2 : 1), ly = lerp(h * .5, h * .915, k), fx = Math.cos(w), fz = -Math.sin(w), s = tall ? 0 : P * Math.tan(f * Math.PI / 360) * cam.aspect * d, rx = -fz, rz = fx;
    cam.position.set(x + fx * d + rx * s, y + ly + lerp(.25, .04, k), z + fz * d + rz * s); cam.lookAt(x + rx * s, y + ly, z + rz * s); if (cam.fov !== f) { cam.fov = f; cam.updateProjectionMatrix(); }
  },
  // lampka z kabiny doświetla postać w menu, jak twarze w scenkach
  dark() { const l = Lt.cab; if (this.ld) { l.distance = this.ld; l.color.setHex(0xffa468); this.ld = 0; } },
  light() { const l = Lt.cab; if (this.on && playing && !Story.cut && !this.pre() && TIMES[cfg.time].lamp) { /* pieszo po zmroku: to samo światło od strony kamery, żeby postać nie zlewała się z tłem */ this.ld ||= l.distance; const dx = cam.position.x - this.x, dz = cam.position.z - this.z, d = Math.hypot(dx, dz) || 1; l.position.set(this.x + dx / d * 1.5, World.ground(this.x, this.z) + 2.2, this.z + dz / d * 1.5); l.distance = 4.2; l.color.setHex(0xdfe8ff); l.intensity = 2.6; return; }
    if (!this.pre() || !this.at0) { this.dark(); return; } this.ld ||= l.distance; const [x, z, w] = this.at0; l.position.set(x + Math.cos(w) * 1.7, World.ground(x, z) + 2.05, z - Math.sin(w) * 1.7); l.distance = 7; l.color.setHex(0xffe4d0); l.intensity = TIMES[cfg.time].lamp ? 6 : 0; },
  // ---------- koledzy: [pieszo + 2 macha + 4 leży + 8 wciąga bucha + 16 guma na głowie + 32, 64 smak, x, z, kierunek, prędkość] na końcu wiadomości o pozycji
  net() { return this.on ? [1 | (this.hi > 0 ? 2 : 0) | (this.down > 0 ? 4 : 0) | (this.a?.w?.in ? 8 : 0) | Apteka.bits(), rd(this.x), rd(this.z), rd(this.yaw, 100), rd(this.v, 10)] : [0]; },
  other(o, A, B, k, dt) {
    if (!o.ped) return; /* radiowozy i auta ze scenek */ const f = B[23] | 0; if (!(f & 1)) { o.ped.hide(); return; } const q = A[23] & 1 && Math.hypot(A[24] - B[24], A[25] - B[25]) < 12 ? A : B, x = lerp(q[24], B[24], k), z = lerp(q[25], B[25], k); if (Math.hypot(x - cam.position.x, z - cam.position.z) > 220) o.ped.hide(); else this.draw(o.ped, x, z, q[26] + Cop.wrap(B[26] - q[26]) * k, clamp(B[27], 0, 7), f, dt); o.tag.position.set(x, World.ground(x, z) + o.ped.o.h + .32, z);
  },
  // ---------- zakładka w menu
  menu(p) {
    p.replaceChildren(); { const d = document.createElement('div'); d.className = 'opt'; for (const [v, t] of [['', 'Wygląd'], ['szafa', 'Szafa'], ['poziom', 'Poziom']]) { const q = document.createElement('button'); q.type = 'button'; q.textContent = t; q.setAttribute('aria-pressed', (this.sz || '') === v); q.onclick = () => { Szafa.off(); this.sz = v; this.face = 0; this.menu(p); p.scrollTop = 0; }; d.append(q); } p.append(d); }
    if (this.sz === 'poziom') { Lvl.menu(p); return; }
    if (this.sz) Szafa.menu(p); else { const b = document.createElement('button'); b.type = 'button'; b.className = 'sec'; b.textContent = 'Losuj postać'; b.onclick = () => { Look.dice(); this.done(); const y = p.scrollTop; this.menu(p); p.scrollTop = y; }; p.append(b); }
    for (const k of Look.K) { if (k in Szafa.START !== !!this.sz) continue; const [t, l, c] = Look.O[k]; UI.opt(p, t, k, l.map((v, i) => Array.isArray(v) ? [i, v[0], v[1]] : [i, v]).filter(q => Szafa.has(k, q[0])), c || '', () => { Szafa.tr = ''; this.face = Look.HEAD.includes(k) ? 1 : 0; this.done(); if (this.sz) Szafa.draw(); }); } if (this.sz) Szafa.shop(p);
  },
  done() { save(); this.redo(); clearTimeout(this.nt); if (Net.live) this.nt = setTimeout(() => Net.live && Net.send({ t: 'cfg', c: pubCfg() }), 800); }
};
for (const [n, v] of [['keydown', true], ['keyup', false]]) addEventListener(n, e => { if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') Foot.shift = v; }); addEventListener('blur', () => { Foot.shift = false; });
