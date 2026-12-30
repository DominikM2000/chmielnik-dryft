// RADIOWOZY: Kia cee'd kombi i stary bus T4. Kształt i malowanie powstają tutaj, bez cudzych modeli. Układ jak w innych autach:
// x do przodu, y w górę, z w prawo; koła w ±wb/2
const CopCar = {
  SP: {
    kia: {
      geo: { wb: 2.65, tr: 1.53, front: .90, rear: .93, w: .895 }, len: 4.48, base: .19, arch: [.352, .325], col: 0x8f959a, metal: .5, plate: 'HPD 997',
      // obrys z boku od zderzaka po klapę: [x, y]
      top: [[2.225, .24], [2.235, .40], [2.225, .56], [2.17, .70], [2.06, .80], [1.80, .885], [1.45, .955], [1.12, 1.015], [.98, 1.06], [.62, 1.255], [.26, 1.415], [.02, 1.468], [-.40, 1.492], [-1.0, 1.480], [-1.55, 1.435], [-1.80, 1.395], [-1.89, 1.33], [-2.02, 1.10], [-2.10, .93], [-2.13, .80], [-2.215, .72], [-2.245, .56], [-2.235, .36], [-2.19, .22]],
      // połowa szerokości na danej wysokości
      wid: [[.19, .835], [.34, .872], [.55, .888], [.74, .893], [.88, .878], [.98, .845], [1.15, .762], [1.30, .682], [1.42, .612], [1.52, .57]],
      tuck: [.13, 1.60, .11, 1.62], rise: .07, bow: [.30, 1.62, .20, -1.75], crown: x => x > 1.1 ? .035 : x > .3 ? .012 : .022, rad: x => x > 1.15 ? .10 : x > .2 ? .05 : x > -1.8 ? .075 : .06,
      H: [[2.03, .715, .66], [2.09, .70, .52]], TL: [-2.10, .98, .74], EX: [[-2.2, .24, .5]], roofY: 1.49
    },
    t4: {
      geo: { wb: 2.92, tr: 1.58, front: .92, rear: .95, w: .92 }, len: 4.79, base: .25, arch: [.365, .325], col: 0x152e66, metal: 0, plate: 'HPG 112',
      top: [[2.32, .30], [2.335, .50], [2.325, .72], [2.29, .93], [2.20, 1.03], [1.95, 1.125], [1.70, 1.215], [1.585, 1.265], [1.50, 1.33], [1.22, 1.60], [.98, 1.80], [.84, 1.875], [.55, 1.915], [-.4, 1.935], [-1.6, 1.930], [-2.20, 1.905], [-2.32, 1.83], [-2.365, 1.55], [-2.395, 1.10], [-2.405, .70], [-2.40, .42], [-2.38, .30]],
      wid: [[.25, .862], [.45, .895], [.80, .915], [1.05, .915], [1.20, .900], [1.50, .850], [1.75, .795], [1.95, .74]],
      tuck: [.10, 1.80, .05, 2.0], rise: .10, bow: [.20, 1.86, .07, -2.0], crown: x => x > 1.6 ? .03 : x > .9 ? .012 : .035, rad: x => x > 1.6 ? .11 : x > .9 ? .05 : .11,
      H: [[2.27, .845, .63], [2.28, .845, .55]], TL: [-2.40, .98, .84], EX: [[-2.4, .25, -.5]], roofY: 1.93
    }
  },
  // gładka krzywa przez punkty [t, v]
  crv(P, t) { const n = P.length - 1; if (t <= P[0][0]) return P[0][1]; if (t >= P[n][0]) return P[n][1]; let i = 0; while (P[i + 1][0] < t) i++; const m = k => k > 0 && k < n ? (P[k + 1][1] - P[k - 1][1]) / (P[k + 1][0] - P[k - 1][0]) : k ? (P[n][1] - P[n - 1][1]) / (P[n][0] - P[n - 1][0]) : (P[1][1] - P[0][1]) / (P[1][0] - P[0][0]), h = P[i + 1][0] - P[i][0], u = (t - P[i][0]) / h, a = u * u, b = a * u; return (2 * b - 3 * a + 1) * P[i][1] + (b - 2 * a + u) * h * m(i) + (3 * a - 2 * b) * P[i + 1][1] + (b - a) * h * m(i + 1); },
  // zaokrąglenie łamanej
  soft(P, n) { for (; n--;) { const Q = [P[0]]; for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1]; if (i) Q.push(a.map((v, k) => v * .8 + b[k] * .2)); if (i < P.length - 2) Q.push(a.map((v, k) => v * .2 + b[k] * .8)); } Q.push(P[P.length - 1]); P = Q; } return P; },
  // ---------- blachy
  // radiowozów jest kilka, ale kształt, obrazek i koła powstają raz na rodzaj
  memo: {}, once(k, f) { return this.memo[k] ||= f(); },
  shell(D) {
    const [ar, ay] = D.arch, wb = D.geo.wb / 2, L = this.soft(D.top, 2), st = [];
    for (let i = 0; i < L.length - 1; i++) { const [x0, y0] = L[i], [x1, y1] = L[i + 1], n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / .06)); for (let k = 0; k < n; k++) st.push([x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n]); } st.push(L[L.length - 1]);
    const at = x => { for (let i = 0; i < st.length - 1; i++) if (st[i][0] >= x && st[i + 1][0] < x) { const k = (st[i][0] - x) / (st[i][0] - st[i + 1][0]); return [i + 1, st[i][1] + (st[i + 1][1] - st[i][1]) * k]; } };
    const rb = Math.sqrt(ar * ar - (ay - D.base) ** 2); for (const c of [wb, -wb]) for (let a = 0; a <= 14; a++) { const x = c + rb * Math.cos(a / 14 * Math.PI) * (a % 14 ? 1 : 1.004), q = at(x); st.splice(q[0], 0, [x, q[1]]); }
    const xe = [D.top[0][0], -Math.min(...D.top.map(p => p[0]))], end = x => { const f = x > 0, u = clamp((Math.abs(x) - D.tuck[f ? 1 : 3]) / (xe[f ? 0 : 1] - D.tuck[f ? 1 : 3]), 0, 1); return [u * u * u * D.tuck[f ? 0 : 2], u * u]; }, low = x => { let y = D.base + D.rise * end(x)[1]; for (const c of [wb, -wb]) { const d = Math.abs(x - c); if (d < rb) y = Math.max(y, ay + Math.sqrt(ar * ar - d * d)); } return y; }, NS = 11, NF = 5, NT = 5, H = NS + NF + NT, P = [], I = [], edge = [];
    const [bf, xf, br, xr] = D.bow, bend = (x, z) => { const k = Math.min(1, Math.abs(z) / D.geo.w), s = k * k * Math.sqrt(k); return x > xf ? x - bf * s * sstep(xf, D.top[0][0], x) : x < xr ? x + br * s * sstep(-xr, 2.2, -x) : x; };
    for (const [x, yt] of st) {
      const yb = Math.min(low(x), yt - .004), ye = Math.max(yt - D.crown(x), yb + .003), r = Math.min(D.rad(x), (ye - yb) * .45), ys = ye - r, row = [], fl = [wb, -wb].reduce((m, c) => Math.max(m, 1 - Math.abs(Math.hypot(x - c, 0) - 0) / (ar + .12)), 0), W = y => this.crv(D.wid, y) * (1 - end(x)[0]) + .016 * Math.max(0, fl) * sstep(.95, .45, y);
      for (let i = 0; i < NS; i++) { const y = yb + (ys - yb) * i / (NS - 1); row.push([W(y), y]); } const w = row[NS - 1][0]; for (let i = 1; i <= NF; i++) { const a = i / NF * Math.PI / 2; row.push([w - r * (1 - Math.cos(a)), ys + r * Math.sin(a)]); } const zt = w - r; for (let i = 1; i <= NT; i++) { const z = zt * (1 - i / NT); row.push([z, ye + (yt - ye) * (1 - (z / zt) ** 2)]); }
      edge.push([bend(x, row[0][0]), yb, row[0][0], Math.abs(Math.abs(x) - wb) <= rb]); for (const s of [1, -1]) for (const [z, y] of row) P.push(bend(x, z), y, z * s);
    }
    const n = st.length; for (let i = 0; i < n - 1; i++) for (const s of [0, 1]) for (let j = 0; j < H - 1; j++) { const a = (i * 2 + s) * H + j, b = a + 1, c = a + 2 * H, d = c + 1; s ? I.push(a, c, b, b, c, d) : I.push(a, b, c, b, d, c); }
    let g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals();
    // środek dachu jest wspólny dla obu połówek: jedna normalna, bez szwu
    { const N = g.attributes.normal.array; for (let i = 0; i < n; i++) { const a = (i * 2 * H + H - 1) * 3, b = a + H * 3, x = N[a] + N[b], y = N[a + 1] + N[b + 1], l = Math.hypot(x, y) || 1; N[a] = N[b] = x / l; N[a + 1] = N[b + 1] = y / l; N[a + 2] = N[b + 2] = 0; } }
    g = g.toNonIndexed(); this.unwrap(g); return { g, edge };
  },
  // ---------- obrazek 2048×2048: prawy bok, lewy bok, a na dole przód, tył, maska i goły lakier
  S: 420, F: 300,
  unwrap(g) {
    const P = g.attributes.position.array, U = new Float32Array(P.length / 3 * 2), { S, F } = this;
    for (let t = 0; t < P.length; t += 9) {
      const ax = P[t + 3] - P[t], ay = P[t + 4] - P[t + 1], az = P[t + 5] - P[t + 2], bx = P[t + 6] - P[t], by = P[t + 7] - P[t + 1], bz = P[t + 8] - P[t + 2], nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx, l = Math.hypot(nx, ny, nz) || 1, X = nx / l, Y = ny / l, Z = Math.abs(nz / l), mx = (P[t] + P[t + 3] + P[t + 6]) / 3, side = Z > .62 || Z > .42 && Math.abs(X) < Z;
      const f = side ? P[t + 2] > 0 ? (x, y) => [1024 + x * S, (2 - y) * S] : (x, y) => [1024 - x * S, 760 + (2 - y) * S] : X > .42 ? (x, y, z) => [285 - z * F, 1520 + (1.96 - y) * F] : X < -.42 ? (x, y, z) => [855 + z * F, 1520 + (1.96 - y) * F] : mx > 1 ? (x, y, z) => [1425 - z * F, 1530 + (x - .85) * F] : () => [1880, 1800];
      for (let k = 0; k < 3; k++) { const q = f(P[t + k * 3], P[t + k * 3 + 1], P[t + k * 3 + 2]); U[(t / 9 * 3 + k) * 2] = q[0] / 2048; U[(t / 9 * 3 + k) * 2 + 1] = 1 - q[1] / 2048; }
    }
    g.setAttribute('uv', new T.BufferAttribute(U, 2));
  },
  star(a, x, y, r, c, c2) { a.poly([...Array(16)].map((_, i) => { const q = i / 16 * 6.2832, k = i % 2 ? r * .52 : r; return [x + Math.sin(q) * k, y + Math.cos(q) * k]; }), c); a.disc(x, y, r * .36, c2); a.disc(x, y, r * .2, c); },
  // rysowanie w metrach; napisy zawsze czytelne, z której strony by nie patrzeć
  skin(kind) {
    const { S, F } = this, N = TOUCH ? 1024 : 2048; return canvasTex(N, N, g => {
      const k = N / 2048, D = this.SP[kind], hex = '#' + D.col.toString(16).padStart(6, '0'); g.fillStyle = hex; g.fillRect(0, 0, N, N); g.lineJoin = 'round';
      const region = (x, y, w, h, ox, oy, sx, sy, f) => { g.save(); g.beginPath(); g.rect(x * k, y * k, w * k, h * k); g.clip(); g.setTransform(sx * k, 0, 0, -sy * k, ox * k, oy * k); f({
        g, dir: Math.sign(sx), poly: (P, c, lw) => { g.beginPath(); P.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); if (lw) { g.strokeStyle = c; g.lineWidth = lw; g.stroke(); } else { g.fillStyle = c; g.fill(); } },
        line: (P, c, w) => { g.beginPath(); P.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.strokeStyle = c; g.lineWidth = w; g.stroke(); }, box: (x0, y0, x1, y1, c, r = 0) => { g.fillStyle = c; g.beginPath(); g.roundRect(Math.min(x0, x1), Math.min(y0, y1), Math.abs(x1 - x0), Math.abs(y1 - y0), r); g.fill(); }, disc: (x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); },
        text: (t, x, y, h, c, sq = 1, rot = 0) => { g.save(); g.translate(x, y); g.scale(Math.sign(sx) * h / 100 * sq, -h / 100); g.rotate(rot); g.fillStyle = c; g.font = '700 132px Bahnschrift,Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, 0, 6); g.restore(); }
      }); g.restore(); };
      const A = this[kind + 'Art']; region(0, 0, 2048, 760, 1024, 2 * S, S, S, A.side); region(0, 760, 2048, 760, 1024, 760 + 2 * S, -S, S, A.side);
      region(0, 1520, 570, 528, 285, 1520 + 1.96 * F, -F, F, A.front); region(570, 1520, 570, 528, 855, 1520 + 1.96 * F, F, F, A.rear); region(1140, 1520, 570, 528, 1425, 1530 - .85 * F, -F, -F, A.hood);
    });
  },
  GL: '#05080a', PL: '#1b1c1e', // szyba i czarny plastik: po jasności rozpoznaje je lakier
  kiaArt: {
    side(a) {
      const B = '#12357f', W = '#eef1f4', ln = '#565c61', G = CopCar.GL, PL = CopCar.PL;
      // pas z białą szachownicą na brzegach, przy masce podjeżdża do góry
      a.poly([[-2.3, .60], [1.0, .60], [1.0, .855], [-2.3, .885]], B); a.poly([[1.0, .60], [1.20, .72], [1.86, .80], [2.02, .86], [1.4, 1.03], [1.0, 1.03]], B); for (let x = -2.28; x < .98; x += .11) { a.box(x, .612, x + .055, .634, W); a.box(x, .835, x + .055, .857, W); }
      a.text('POLICJA', .50, .733, .165, W, 1.12); CopCar.star(a, -.52, .733, .088, W, B); a.text('997', -1.62, .735, .10, W, 1.1);
      // szyby
      a.poly([[1.10, .965], [.98, 1.035], [.36, 1.372], [.02, 1.412], [-.6, 1.428], [-1.35, 1.392], [-1.74, 1.33], [-1.95, 1.09], [-1.90, .995], [-.4, .975]], PL); a.poly([[.93, .995], [.83, 1.085], [.345, 1.345], [.05, 1.388], [.05, .985]], G); a.poly([[-.04, .985], [-.04, 1.39], [-.62, 1.405], [-.93, 1.392], [-1.0, 1.0]], G); a.poly([[-1.09, 1.005], [-1.02, 1.387], [-1.40, 1.362], [-1.70, 1.305], [-1.875, 1.09], [-1.85, 1.02]], G); a.line([[.80, .99], [.80, 1.10]], PL, .03);
      // drzwi, klamki, listwy
      a.line([[1.04, .96], [1.09, .72], [1.03, .34], [.9, .27], [-.02, .27], [0, .98]], ln, .009); a.line([[-.02, .27], [-.78, .27], [-.98, .55], [-1.06, .80], [-1.04, .99]], ln, .009); for (const x of [.13, -.90]) { a.box(x, .885, x + .17, .915, '#d6dadd', .012); a.line([[x, .883], [x + .17, .883]], ln, .006); }
      a.box(-1.0, .19, 1.0, .245, PL); a.line([[-.95, .43], [.98, .43]], '#7e8488', .012); a.line([[1.70, .40], [2.3, .44]], ln, .007); a.line([[-1.72, .47], [-2.3, .47]], ln, .007); a.box(-1.60, .92, -1.46, 1.0, ln, .02); a.box(-1.595, .925, -1.465, .995, '#aeb3b7', .02); a.box(1.18, .70, 1.25, .73, '#e8942a', .01);
      // lampy zachodzące na bok
      a.poly([[1.72, .77], [2.0, .80], [2.3, .74], [2.3, .64], [2.0, .66]], '#d8dee2'); a.poly([[1.76, .765], [1.90, .775], [1.94, .70]], '#e39a3c'); a.poly([[-1.93, .90], [-2.02, 1.17], [-2.3, 1.17], [-2.3, .80], [-2.0, .80]], '#8c1013');
    },
    front(a) {
      const B = '#12357f', G = CopCar.GL, PL = CopCar.PL;
      a.poly([[-.80, 1.0], [-.585, 1.455], [.585, 1.455], [.80, 1.0]], PL); a.poly([[-.745, 1.04], [-.555, 1.425], [.555, 1.425], [.745, 1.04]], G); for (const s of [-1, 1]) { a.g.globalAlpha = .5; a.disc(s * .34, 1.19, .085, '#15191c'); a.box(s * .34 - .19, 1.02, s * .34 + .19, 1.12, '#15191c', .05); a.g.globalAlpha = 1; } a.line([[.62, 1.035], [.02, 1.075]], '#101112', .016); a.line([[-.06, 1.035], [-.62, 1.075]], '#101112', .016);
      a.poly([[-.86, .84], [-.78, 1.02], [.78, 1.02], [.86, .84], [.40, .79], [-.40, .79]], B);
      for (const s of [-1, 1]) { const m = P => P.map(p => [p[0] * s, p[1]]); a.poly(m([[.385, .705], [.50, .775], [.72, .825], [.93, .80], [.93, .66], [.72, .625], [.46, .645]]), '#2a2d30'); a.poly(m([[.41, .705], [.51, .762], [.72, .808], [.91, .785], [.91, .67], [.72, .64], [.47, .658]]), '#c9d0d5'); a.disc(s * .54, .708, .058, '#8d959b'); a.disc(s * .54, .708, .046, '#f4f7f9'); a.disc(s * .69, .722, .070, '#8d959b'); a.disc(s * .69, .722, .057, '#f4f7f9'); a.poly(m([[.79, .78], [.90, .775], [.90, .69], [.80, .69]]), '#e39a3c'); a.disc(s * .66, .375, .062, PL); a.disc(s * .66, .375, .045, '#dfe5e9'); a.line(m([[.36, .62], [.60, .58], [.93, .58]]), '#6b7075', .007); }
      a.box(-.345, .625, .345, .745, '#cfd4d8', .05); a.box(-.325, .64, .325, .728, PL, .04); for (const y of [.662, .684, .706]) a.box(-.31, y - .004, .31, y + .004, '#4b4f53'); a.g.save(); a.g.scale(1.75, 1); a.disc(0, .684, .037, '#e6eaed'); a.disc(0, .684, .031, '#23262a'); a.g.restore(); a.text('KIA', 0, .684, .034, '#eef1f4', 1.1);
      a.poly([[-.50, .30], [-.44, .455], [.44, .455], [.50, .30]], PL); for (const y of [.335, .375, .415]) a.box(-.45, y - .004, .45, y + .004, '#3b3e42'); a.box(-.95, .19, .95, .245, PL);
    },
    hood(a) { const B = '#12357f'; a.poly([[-.72, .9], [-.76, 1.35], [-.70, 1.75], [-.44, 2.03], [.44, 2.03], [.70, 1.75], [.76, 1.35], [.72, .9]], B); for (const s of [-1, 1]) a.line([[s * .78, .95], [s * .83, 1.4], [s * .74, 1.85], [s * .5, 2.06]], '#565c61', .008); a.g.save(); a.g.translate(0, 1.72); a.g.scale(a.dir * .175 / 100 * 1.25, .175 / 100); a.g.fillStyle = '#f2f5f8'; a.g.font = '700 132px Bahnschrift,Arial'; a.g.textAlign = 'center'; a.g.textBaseline = 'middle'; a.g.fillText('POLICJA', 0, 0); a.g.restore(); a.box(-.72, .85, .72, 1.10, CopCar.PL); },
    rear(a) {
      const G = CopCar.GL, PL = CopCar.PL, ln = '#565c61'; a.poly([[-.70, 1.02], [-.58, 1.40], [.58, 1.40], [.70, 1.02]], PL); a.poly([[-.665, 1.045], [-.555, 1.375], [.555, 1.375], [.665, 1.045]], G); a.line([[.02, 1.05], [.40, 1.10]], '#101112', .016);
      a.box(-.66, .915, .66, 1.005, '#12357f'); a.text('POLICJA', 0, .96, .072, '#eef1f4', 1.2); for (const s of [-1, 1]) { a.poly([[s * .68, .80], [s * .66, .98], [s * .72, 1.19], [s * .95, 1.19], [s * .95, .80]], '#8c1013'); a.box(s * .73, .90, s * .93, .97, '#e7e2dc', .02); a.box(s * .50, .30, s * .80, .35, '#8c1013', .015); a.line([[s * .66, .72], [s * .67, 1.02]], ln, .008); }
      a.box(-.33, .755, .33, .895, '#8b9094', .02); a.line([[-.95, .725], [.95, .725]], ln, .008); a.box(-.95, .19, .95, .34, PL);
    }
  },
  t4Art: {
    side(a) {
      const W = '#eceae2', D = '#0f2450', G = CopCar.GL, PL = CopCar.PL, win = P => { a.poly(P, PL, .05); a.poly(P, G); };
      a.poly([[2.5, .945], [2.5, 1.12], [-2.5, 1.165], [-2.5, .965]], W);
      // szyby, na tylnych kraty
      win([[1.36, 1.225], [1.33, 1.30], [.94, 1.70], [.86, 1.735], [.36, 1.745], [.36, 1.215]]); a.line([[1.02, 1.22], [1.02, 1.62]], PL, .028);
      for (const [x0, x1] of [[.20, -.93], [-1.08, -2.14]]) { win([[x0, 1.215], [x0, 1.755], [x1, 1.755], [x1, 1.215]]); for (let x = x1 + .03; x < x0; x += .036) a.line([[x, 1.225], [x, 1.745]], '#4a5058', .006); for (let y = 1.27; y < 1.75; y += .095) a.line([[x1 + .01, y], [x0 - .01, y]], '#4a5058', .007); }
      a.line([[1.50, 1.26], [1.43, .95], [1.42, .55], [1.30, .36], [.27, .36], [.27, 1.80], [.90, 1.80]], D, .011); a.line([[.27, .36], [-1.0, .36], [-1.0, 1.80], [.27, 1.80]], D, .011); a.line([[-1.0, .925], [-2.3, .925]], D, .02); a.line([[-2.4, .60], [-1.84, .60]], D, .008); for (const x of [.40, .08]) { a.box(x - .05, 1.085, x + .06, 1.125, PL, .012); }
      a.box(-1.02, .25, 1.06, .33, PL); a.line([[1.0, .60], [-1.05, .60]], '#16326a', .02); a.text('POLICJA', -.36, 1.055, .165, '#142c60', .92); a.text('G112', -1.98, 1.065, .125, '#142c60', 1.0);
      a.disc(-1.42, 1.10, .078, '#e9ecee'); CopCar.star(a, -1.42, 1.10, .066, '#142c60', '#e9ecee');
      a.poly([[1.95, .775], [2.45, .775], [2.45, .925], [1.95, .925]], '#e08a2c'); a.box(-2.5, .80, -2.31, 1.17, '#8c1013'); a.box(-2.5, .93, -2.31, 1.0, '#e08a2c'); a.box(1.72, .66, 1.79, .69, '#e8942a', .008);
      for (let i = 0; i < 24; i++) { a.g.globalAlpha = .10; a.box(-2.3 + i * .19, .33, -2.22 + i * .19, .36 + (i * 37 % 11) * .008, '#5b5145', .01); } a.g.globalAlpha = 1;
    },
    front(a) {
      const G = CopCar.GL, PL = CopCar.PL; a.poly([[-.835, 1.27], [-.70, 1.86], [.70, 1.86], [.835, 1.27]], PL); a.poly([[-.79, 1.305], [-.665, 1.825], [.665, 1.825], [.79, 1.305]], G); for (const s of [-1, 1]) { a.g.globalAlpha = .55; a.disc(s * .42, 1.53, .09, '#171c20'); a.box(s * .42 - .22, 1.30, s * .42 + .22, 1.45, '#171c20', .06); a.g.globalAlpha = 1; a.line([[s * .70, 1.30], [s * .08, 1.345]], '#101112', .02); }
      a.box(-.95, .765, .95, .935, PL); for (const y of [.80, .832, .864, .896]) a.box(-.42, y - .005, .42, y + .005, '#3c4045'); a.disc(0, .85, .075, '#cfd4d8'); a.disc(0, .85, .064, '#17191b'); a.line([[-.036, .895], [0, .855], [.036, .895]], '#cfd4d8', .010); a.line([[-.054, .868], [-.026, .802], [0, .845], [.026, .802], [.054, .868]], '#cfd4d8', .010);
      for (const s of [-1, 1]) { a.box(s * .435, .775, s * .725, .925, '#cfd6da', .015); a.disc(s * .59, .85, .062, '#f5f8fa'); a.box(s * .735, .775, s * .95, .925, '#e08a2c', .01); for (let x = .45; x < .92; x += .048) a.line([[s * x, .77], [s * x, .93]], '#24272a', .007); for (const y of [.80, .85, .90]) a.line([[s * .435, y], [s * .93, y]], '#24272a', .006); }
      a.box(-.95, .30, .95, .74, '#152e66'); a.box(-.62, .655, .62, .735, PL, .01); for (const y of [.68, .705]) a.box(-.60, y - .003, .60, y + .003, '#3c4045'); a.line([[-.95, .75], [.95, .75]], '#0f2450', .012);
    },
    hood(a) { a.box(-.36, 1.60, .36, 1.665, CopCar.PL, .02); for (const s of [-1, 1]) a.line([[s * .80, 1.55], [s * .80, 2.1], [s * .72, 2.24]], '#0f2450', .010); a.line([[-.72, 2.24], [.72, 2.24]], '#0f2450', .010); a.g.save(); a.g.translate(0, 1.93); a.g.scale(a.dir * .21 / 100 * 1.12, .21 / 100); a.g.fillStyle = '#f0f1ee'; a.g.font = '700 132px Bahnschrift,Arial'; a.g.textAlign = 'center'; a.g.textBaseline = 'middle'; a.g.fillText('POLICJA', 0, 0); a.g.restore(); },
    rear(a) {
      const G = CopCar.GL, PL = CopCar.PL, D = '#0f2450'; a.poly([[-.73, 1.22], [-.68, 1.80], [.68, 1.80], [.73, 1.22]], PL); a.poly([[-.70, 1.245], [-.65, 1.775], [.65, 1.775], [.70, 1.245]], G); for (let x = -.64; x < .66; x += .04) a.line([[x, 1.25], [x, 1.77]], '#4a5058', .006); a.box(-.95, .965, .95, 1.165, '#eceae2'); a.text('POLICJA', 0, 1.065, .15, '#142c60', 1.1);
      a.line([[-.80, .52], [-.80, 1.86], [.80, 1.86], [.80, .52], [-.80, .52]], D, .011); for (const s of [-1, 1]) { a.box(s * .795, .80, s * .95, 1.17, '#8c1013', .01); a.box(s * .82, .93, s * .95, 1.0, '#e08a2c'); a.box(s * .82, .87, s * .95, .925, '#e7e2dc'); } a.box(-.34, .70, .34, .86, '#16326a', .01); a.box(-.18, .90, .18, .935, PL, .01);
    }
  },
  // lakier jak w innych autach (brud, śnieg, odbicia), kolor z obrazka; ciemne pola to szyby albo plastik
  mat(kind, tex) {
    const D = this.SP[kind], m = CarModel.paint(D.col, 0, D.geo.wb, tex.rustD), old = m.onBeforeCompile; m.map = this.once('s' + kind, () => this.skin(kind)); m.metalness = D.metal; m.clearcoat = .55; m.envMapIntensity = .8; m.userData.u.uDirt.value = kind === 't4' ? .34 : .16;
    m.onBeforeCompile = s => {
      old.call(m, s); s.fragmentShader = s.fragmentShader.replace('float gMt;', 'float gMt,gGl;').replace('vec3 op=vO+20.;', 'diffuseColor.rgb=texture2D(map,vMapUv).rgb;float lm=max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b));gGl=1.-smoothstep(.0032,.0065,lm);float pz=(1.-gGl)*(1.-smoothstep(.022,.040,lm));vec3 op=vO+20.;')
        .replace('gMt=max(dt,max(rs,sw));', 'gMt=max(max(dt*(1.-gGl*.8),pz*.75),max(rs,sw));').replace('float roughnessFactor=mix(roughness,.92,gMt);', 'float roughnessFactor=mix(mix(roughness,.05,gGl),.92,gMt);').replace('float metalnessFactor=metalness*(1.-gMt);', 'float metalnessFactor=metalness*(1.-gMt)*(1.-gGl);');
    }; m.customProgramCacheKey = () => 'cop'; return m;
  },
  // kawałek siatki leżący dokładnie na blasze: rzut z przodu albo z tyłu; f(u, v) → [z, y]
  hug(g, f, nu, nv, front, off = .006) {
    const P = g.attributes.position.array, V = [], I = [], s = front ? 1 : -1, T3 = []; for (let t = 0; t < P.length; t += 9) if ((P[t] + P[t + 3] + P[t + 6]) * s > 4.2) T3.push(t);
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const [z, y] = f(i / nu, j / nv); let b = -9; for (const t of T3) { const y0 = P[t + 1], z0 = P[t + 2], a1 = P[t + 4] - y0, b1 = P[t + 5] - z0, a2 = P[t + 7] - y0, b2 = P[t + 8] - z0, D = a1 * b2 - a2 * b1; if (Math.abs(D) < 1e-10) continue; const u = ((y - y0) * b2 - a2 * (z - z0)) / D, v = (a1 * (z - z0) - (y - y0) * b1) / D; if (u < -.01 || v < -.01 || u + v > 1.01) continue; b = Math.max(b, s * (P[t] + (P[t + 3] - P[t]) * u + (P[t + 6] - P[t]) * v)); } V.push(s * ((b < 0 ? 2 : b) + off), y, z); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; I.push(a, b, c, b, d, c); } const o = new T.BufferGeometry(); o.setAttribute('position', new T.Float32BufferAttribute(V, 3)); o.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(V.length / 3 * 2), 2)); o.setIndex(I); o.computeVertexNormals(); if (o.attributes.normal.array[0] * s < 0) { const N = o.attributes.normal.array; for (let i = 0; i < N.length; i++) N[i] *= -1; for (let i = 0; i < I.length; i += 3) { const q = I[i + 1]; I[i + 1] = I[i + 2]; I[i + 2] = q; } o.setIndex(I); } return o;
  },
  // zderzak: listwa o przekroju zaokrąglonego prostokąta wzdłuż obrysu z góry
  bar(path, y0, y1, th) {
    const L = this.soft(path, 3), pr = [[-.02, y0], [th * .8, y0 + .01], [th, y0 + .04], [th, y1 - .04], [th * .8, y1 - .008], [-.02, y1]], V = [], I = [], n = pr.length;
    L.forEach((p, i) => { const a = L[Math.max(i - 1, 0)], b = L[Math.min(i + 1, L.length - 1)], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1; for (const [o, y] of pr) V.push(p[0] - dz / l * o, y, p[1] + dx / l * o); if (i) for (let j = 0; j < n - 1; j++) { const q = (i - 1) * n + j; I.push(q, q + n, q + 1, q + 1, q + n, q + n + 1); } }); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(V, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(V.length / 3 * 2), 2)); g.setIndex(I); g.computeVertexNormals(); return g;
  },
  // nadkola i spód, żeby nic nie prześwitywało
  under(D, edge) {
    const V = [], I = [], q = (a, b, c, d) => { const n = V.length / 3; V.push(...a, ...b, ...c, ...d); I.push(n, n + 1, n + 2, n + 1, n + 3, n + 2); }; for (let i = 0; i < edge.length - 1; i++) { const [x0, y0, z0, a0] = edge[i], [x1, y1, z1, a1] = edge[i + 1]; for (const s of [1, -1]) { if (a0 && a1) { q([x0, y0, z0 * s], [x1, y1, z1 * s], [x0, y0, .48 * s], [x1, y1, .48 * s]); q([x0, y0, .48 * s], [x1, y1, .48 * s], [x0, D.base, .48 * s], [x1, D.base, .48 * s]); } q([x0, D.base + .01, a0 ? .48 * s : z0 * s], [x1, D.base + .01, a1 ? .48 * s : z1 * s], [x0, D.base + .01, 0], [x1, D.base + .01, 0]); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(V, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(V.length / 3 * 2), 2)); g.setIndex(I); g.computeVertexNormals(); return g;
  },
  // koło: opona z rantem i felga (alufelga pięcioramienna albo stalówka)
  wheel(kind) {
    const R = .322, w = .105, r = kind === 't4' ? .205 : .218, ty = new T.LatheGeometry([[r, -w * .82], [r + .03, -w], [R - .03, -w * .98], [R - .006, -w * .80], [R, -w * .5], [R, w * .5], [R - .006, w * .80], [R - .03, w * .98], [r + .03, w], [r, w * .82]].map(p => new T.Vector2(...p)), 30).rotateX(Math.PI / 2);
    const art = canvasTex(256, 256, g => { g.translate(128, 128); g.scale(128, 128); const d = (r, c) => { g.fillStyle = c; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); }; if (kind === 't4') { d(1, '#2b2d2f'); d(.95, '#8d9295'); d(.86, '#5d6265'); d(.72, '#94999c'); for (let i = 0; i < 10; i++) { const a = i * .6283; g.fillStyle = '#141516'; g.beginPath(); g.ellipse(Math.cos(a) * .74, Math.sin(a) * .74, .10, .055, a + 1.57, 0, 7); g.fill(); } d(.44, '#7b8083'); d(.36, '#a4a9ac'); d(.20, '#33363a'); for (let i = 0; i < 5; i++) { const a = i * 1.2566; g.fillStyle = '#3c3f42'; g.beginPath(); g.arc(Math.cos(a) * .33, Math.sin(a) * .33, .045, 0, 7); g.fill(); } } else { d(1, '#b9bec2'); d(.93, '#17181a'); for (let i = 0; i < 5; i++) { g.save(); g.rotate(i * 1.2566); g.fillStyle = '#c3c8cc'; g.beginPath(); g.moveTo(-.10, 0); g.lineTo(-.21, .95); g.lineTo(-.05, .95); g.lineTo(0, .35); g.lineTo(.05, .95); g.lineTo(.21, .95); g.lineTo(.10, 0); g.fill(); g.restore(); } d(.27, '#c3c8cc'); d(.15, '#5b6064'); } });
    const rim = new T.LatheGeometry([[r, w * .80], [r * .93, w * .62], [r * .55, w * .50], [r * .3, w * .66], [.0005, w * .70]].map(p => new T.Vector2(...p)), 30).rotateX(Math.PI / 2); { const P = rim.attributes.position.array, U = rim.attributes.uv.array; for (let i = 0; i < P.length / 3; i++) { U[i * 2] = .5 + P[i * 3] / r / 2; U[i * 2 + 1] = .5 + P[i * 3 + 1] / r / 2; } } return { ty, rim, rm: new T.MeshStandardMaterial({ map: art, roughness: .42, metalness: .45, side: T.DoubleSide }) };
  },
  // ---------- całe auto, z tymi samymi polami co auta graczy
  build(kind, cfg, tex) {
    const D = this.SP[kind], root = new T.Group(), body = new T.Group(), S = p => V3(p[0], p[1], p[2]), R = { H: D.H, mid: 0 }; root.add(body); const { g, edge } = this.once('g' + kind, () => this.shell(D)), paint = this.mat(kind, tex), pl = new T.MeshStandardMaterial({ color: 0x141517, roughness: .72, side: T.DoubleSide }), hole = new T.MeshStandardMaterial({ color: 0x060607, roughness: 1, side: T.DoubleSide });
    const m = { root, body, wheels: [], glass: [], tail: [], head: [], paint, cfg, panels: [], copcar: 1 }, add = (ge, mt, sh = true) => { const q = new T.Mesh(ge, mt); q.castShadow = sh; q.receiveShadow = true; body.add(q); return q; }, dark = [], put = (ge, x, y, z) => { ge.translate(x, y, z); dark.push(ge.index ? ge.toNonIndexed() : ge); };
    m.panels.push(add(g, paint)); add(this.under(D, edge), hole);
    // lampy: świecą same żarówki, klosze są narysowane
    const hm = new T.MeshStandardMaterial({ color: 0xdfe5ea, emissive: 0xfff1d8, emissiveIntensity: 0, roughness: .15 }), tm = new T.MeshStandardMaterial({ color: 0x7a0406, emissive: 0xff0a04, emissiveIntensity: 0, roughness: .25 }); m.head.push(hm); m.tail.push(tm); const hz = kind === 't4' ? [.59, .85, .052] : [.69, .722, .048], tz = kind === 't4' ? [.825, .905, 1.01, 1.155] : [.72, .85, .985, 1.17], ds = (z, y, r) => (u, v) => { const a = u * 6.2832, q = .02 + v * .98; return [z + Math.cos(a) * r * q, y + Math.sin(a) * r * q]; };
    add(T.mergeGeometries([-1, 1].map(s => this.hug(g, ds(hz[0] * s, hz[1], hz[2]), 14, 2, true))), hm, false); add(T.mergeGeometries([-1, 1].map(s => this.hug(g, (u, v) => { const y = lerp(tz[2], tz[3], v), o = Math.min(tz[1], this.crv(D.wid, y) * (1 - D.tuck[2]) - .035); return [s * lerp(Math.min(tz[0], o - .07), o, u), y]; }, 4, 6, false))), tm, false);
    if (kind === 't4') {
      dark.push(this.bar([[1.90, .925], [2.12, .915], [2.30, .84], [2.375, .55], [2.385, 0], [2.375, -.55], [2.30, -.84], [2.12, -.915], [1.90, -.925]], .33, .60, .045).toNonIndexed(), this.bar([[-1.88, -.925], [-2.25, -.915], [-2.41, -.84], [-2.42, 0], [-2.41, .84], [-2.25, .915], [-1.88, .925]], .36, .58, .05).toNonIndexed());
      for (const s of [-1, 1]) { put(new T.CapsuleGeometry(.075, .10, 3, 10).scale(.62, 1, 1.05), 1.36, 1.26, s * 1.03); put(new T.BoxGeometry(.03, .03, .12), 1.36, 1.20, s * .95); put(new T.BoxGeometry(2.9, .022, .025), -.75, 1.845, s * .785); }
    } else {
      for (const s of [-1, 1]) { put(new T.BoxGeometry(.05, .03, .12), .90, 1.02, s * .87); for (const x of [.05, -.78, -1.6]) put(new T.BoxGeometry(.06, .05, .024), x, 1.475, s * .565); } put(new T.CylinderGeometry(.004, .006, .30, 5).rotateZ(.5), -1.55, 1.58, 0);
      const mir = T.mergeGeometries([-1, 1].map(s => new T.SphereGeometry(1, 14, 10).scale(.075, .062, .105).translate(.885, 1.06, s * .985)).concat([-1, 1].map(s => new T.CapsuleGeometry(.016, 1.72, 3, 8).rotateZ(Math.PI / 2).translate(-.78, 1.51, s * .565)))); add(mir, new T.MeshPhysicalMaterial({ color: 0x8f959a, roughness: .3, metalness: .5, clearcoat: 1, clearcoatRoughness: .05 }));
    }
    // tablice z przodu i z tyłu
    const pt = new T.MeshStandardMaterial({ map: CarModel.plateTex(D.plate), roughness: .5 }), ph = new T.PlaneGeometry(.52, .114), fx = kind === 't4' ? [2.436, .475] : [2.246, .535], rx = kind === 't4' ? [-2.418, .785, -.03] : [-2.155, .825, -.10]; { const f = new T.Mesh(ph.clone().rotateY(Math.PI / 2), pt); f.position.set(fx[0], fx[1], 0); body.add(f); const q = m.pl = new T.Mesh(ph.clone().rotateY(-Math.PI / 2), pt); q.position.set(rx[0], rx[1], 0); q.rotation.z = rx[2]; body.add(q); }
    this.lamps(kind, D, m, dark); add(T.mergeGeometries(dark.map(q => { const o = new T.BufferGeometry(); o.setAttribute('position', q.attributes.position); o.setAttribute('normal', q.attributes.normal); return o; })), pl);
    const W = this.once('w' + kind, () => this.wheel(kind)), tyre = new T.MeshStandardMaterial({ color: 0x131314, roughness: .92 }); for (const [x, z] of [[1, -1], [1, 1], [-1, -1], [-1, 1]]) { const st = new T.Group(), sp = new T.Group(), fl = new T.Group(); st.position.set(x * D.geo.wb / 2, .322, z * D.geo.tr / 2); if (z < 0) fl.rotation.y = Math.PI; for (const [ge, mt] of [[W.ty, tyre], [W.rim, W.rm]]) { const q = new T.Mesh(ge, mt); q.castShadow = true; fl.add(q); } sp.add(fl); st.add(sp); root.add(st); st.userData = { sp, y: .322 }; m.wheels.push(st); }
    const sh = m.sh = new T.Mesh(new T.PlaneGeometry(5.3, 2.7, 15, 8).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: CarModel.blob(), transparent: true, depthWrite: false, opacity: .8, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); sh.frustumCulled = false; root.add(sh);
    const gl = World.glowTex(), spr = (p, c, s) => [-1, 1].map(z => { const q = new T.Sprite(Gfx.flare(gl, c)); q.position.set(p[0] + .03, p[1], p[2] * z); q.scale.setScalar(s); q.userData.s = s; body.add(q); return q; }); m.gHead = D.H.flatMap((h, i) => [...spr(h, 0xffffff, i ? .20 : .26), ...spr(h, 0xffeccc, i ? .7 : 1.1)]); m.gTail = spr([D.TL[0] - .06, D.TL[1], D.TL[2]], 0xff1a08, .7); m.beams = Gfx.beams(R, S); body.add(m.beams); m.exhaust = D.EX.map(S); m.eye = S([0, 1.2, -.37]); m.headPos = S([D.H[0][0], D.H[0][1], 0]); return m;
  },
  // koguty: na Kii belka (niebieski, biały napis, czerwony, niebieski), na T4 trzy stare „garnki” i szczekaczka
  lamps(kind, D, m, dark) {
    const fl = (p, c, s) => { const mf = Gfx.flare(World.glowTex(), c).clone(); mf.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('gl_Position = projectionMatrix * mvPosition;', 'mvPosition.xyz *= 1. - 1.6 / max(3.2, -mvPosition.z); gl_Position = projectionMatrix * mvPosition;'); }; mf.customProgramCacheKey = () => 'copflare'; const f = new T.Sprite(mf); f.position.set(...p); f.scale.setScalar(s); f.visible = false; m.body.add(f); return f; };
    if (kind === 't4') { m.lb = [[.62, -.50], [.62, .50], [-2.0, .30]].map(([x, z]) => { const y = D.roofY - .035, mt = new T.MeshStandardMaterial({ color: 0x1236b0, roughness: .2, emissive: 0x000000 }); mt.color.setHex(0x0f2f9e); const q = new T.Mesh(new T.LatheGeometry([[.001, .20], [.045, .197], [.066, .18], [.072, .05], [.074, 0]].map(p => new T.Vector2(...p)), 18), mt); q.position.set(x, y + .06, z); q.castShadow = true; m.body.add(q); dark.push(new T.CylinderGeometry(.082, .09, .07, 16).translate(x, y + .03, z).toNonIndexed()); return { mt, f: fl([x, y + .17, z], 0x2a62ff, 2.6), on: 0x7fa8ff, off: 0x0f2f9e }; }); dark.push(new T.BoxGeometry(.05, .03, 1.2).translate(.62, D.roofY + .02, 0).toNonIndexed()); const h = new T.Mesh(new T.CylinderGeometry(.075, .075, .46, 14).rotateX(Math.PI / 2).translate(.60, D.roofY + .10, 0), new T.MeshStandardMaterial({ color: 0x9a9c98, roughness: .55 })); h.castShadow = true; m.body.add(h); return; }
    const x = -.02, y = D.roofY + .055; dark.push(new T.BoxGeometry(.22, .04, 1.16).translate(x, y, 0).toNonIndexed()); for (const z of [-.42, .42]) dark.push(new T.BoxGeometry(.07, .08, .05).translate(x, y - .04, z).toNonIndexed());
    const sg = canvasTex(256, 64, (g, w, h) => { g.fillStyle = '#eef2f5'; g.fillRect(0, 0, w, h); g.fillStyle = '#123f9c'; g.font = '700 50px Bahnschrift,Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('POLICJA', w / 2, h / 2 + 3, w - 16); }), q = new T.Mesh(new T.BoxGeometry(.205, .105, .38), new T.MeshStandardMaterial({ map: sg, roughness: .4, emissive: 0x303234 })); q.position.set(x, y + .07, .13); m.body.add(q);
    m.lb = [[.455, .27, 0x0d2c86, 0x6fa0ff, 0x2a62ff], [-.455, .27, 0x0d2c86, 0x6fa0ff, 0x2a62ff], [-.19, .24, 0x6a0c0c, 0xff5a48, 0]].map(([z, l, off, on, gl]) => { const mt = new T.MeshBasicMaterial({ color: off }), b = new T.Mesh(new T.CapsuleGeometry(.055, l - .11, 4, 10).rotateX(Math.PI / 2).scale(1.9, 1, 1), mt); b.position.set(x, y + .07, z); b.castShadow = true; m.body.add(b); return { mt, f: gl ? fl([x, y + .09, z], gl, 2.6) : null, on, off }; });
  }
};
