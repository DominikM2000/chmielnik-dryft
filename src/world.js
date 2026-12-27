// ŚWIAT: teren, droga, bandy śnieżne, las, bloki, latarnie, przeszkody
const T = THREE;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
const sstep = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
function rng(seed) { return () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const hash2 = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
function vnoise(x, y) {
  const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
  return lerp(lerp(hash2(i, j), hash2(i + 1, j), u), lerp(hash2(i, j + 1), hash2(i + 1, j + 1), u), v);
}
function canvasTex(w, h, draw, srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c); if (srgb) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
}

// Mapa: prawdziwy Chmielnik (woj. podkarpackie). Drogi i budynki: (c) OpenStreetMap contributors (ODbL)
const World = {
  circ: new Map(), blds: new Map(), lamps: [], chunks: new Map(), trees: new Map(), C: 48, TT: 96, HW: [3.35, 2.7, 2.05],
  initRoad() {
    const M = window.CHMIELNIK; this.half = M.H; this.st = M.st; this.GN = 2 * M.H / M.st + 1; this.E = Float32Array.from(M.elev, v => v / 10);
    const X = [], Z = [], Y = [], R = [], K = []; this.roads = [];
    M.roads.forEach((r, ri) => { const s0 = X.length, n = r.p.length / 2; for (let i = 0; i < n; i++) { const x = r.p[i * 2] / 10, z = r.p[i * 2 + 1] / 10; X.push(x); Z.push(z); Y.push(this.dem(x, z)); R.push(ri); K.push(i < n - 1 ? 1 : 0); } this.roads.push({ c: r.c, s: s0, n, hw: this.HW[r.c] }); });
    for (let it = 0; it < 6; it++) { const q = Y.slice(); for (const r of this.roads) for (let i = r.s + 1; i < r.s + r.n - 1; i++) Y[i] = (q[i - 1] + 2 * q[i] + q[i + 1]) / 4; }
    this.X = Float32Array.from(X); this.Z = Float32Array.from(Z); this.Y = Float32Array.from(Y); this.R = Uint16Array.from(R);
    this.gc = 24; this.gn = Math.ceil(2 * M.H / this.gc); this.cell = Array.from({ length: this.gn * this.gn }, () => null); this.pcell = new Map();
    const put = (i, x0, x1, z0, z1, m, tgt) => { const g = v => clamp(Math.floor((v + M.H) / this.gc), 0, this.gn - 1); for (let b = g(z0 - m); b <= g(z1 + m); b++) for (let a = g(x0 - m); a <= g(x1 + m); a++) { const k = b * this.gn + a; if (tgt) { tgt.has(k) || tgt.set(k, []); tgt.get(k).push(i); } else (this.cell[k] || (this.cell[k] = [])).push(i); } };
    for (let i = 0; i < X.length; i++) if (K[i]) put(i, Math.min(X[i], X[i + 1]), Math.max(X[i], X[i + 1]), Math.min(Z[i], Z[i + 1]), Math.max(Z[i], Z[i + 1]), 17);
    this.parks = M.park.map(p => { const o = []; for (let i = 0; i < p.length; i += 2) o.push([p[i] / 10, p[i + 1] / 10]); return o; });
    this.parks.forEach((p, i) => { const x = p.map(a => a[0]), z = p.map(a => a[1]); put(i, Math.min(...x), Math.max(...x), Math.min(...z), Math.max(...z), 17, this.pcell); });
    this._w = new Map();
  },
  dem(x, z) { // B-spline na siatce wysokości
    const n = this.GN; let u = clamp((x + this.half) / this.st, 1, n - 3.001), v = clamp((z + this.half) / this.st, 1, n - 3.001); const i = u | 0, j = v | 0; u -= i; v -= j;
    const b = t => { const s = 1 - t; return [s * s * s / 6, (3 * t * t * t - 6 * t * t + 4) / 6, (3 * s * s * s - 6 * s * s + 4) / 6, t * t * t / 6]; }, a = b(u), c = b(v); let r = 0; for (let q = 0; q < 4; q++) { const k = (j + q - 1) * n + i - 1; r += c[q] * (a[0] * this.E[k] + a[1] * this.E[k + 1] + a[2] * this.E[k + 2] + a[3] * this.E[k + 3]); } return r;
  },
  polyD(p, x, z) { let d = 1e9, ins = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const a = p[i], b = p[j], ex = b[0] - a[0], ez = b[1] - a[1], t = clamp(((x - a[0]) * ex + (z - a[1]) * ez) / (ex * ex + ez * ez), 0, 1), dx = x - a[0] - t * ex, dz = z - a[1] - t * ez; d = Math.min(d, dx * dx + dz * dz); if ((a[1] > z) !== (b[1] > z) && x < ex * (z - a[1]) / ez + a[0]) ins = !ins; } d = Math.sqrt(d); return ins ? -d : d; },
  // d: odległość od krawędzi jezdni (ujemna = na jezdni), lat: odległość od osi, y: wysokość gruntu
  info(x, z, o = {}) {
    const g = clamp(Math.floor((z + this.half) / this.gc), 0, this.gn - 1) * this.gn + clamp(Math.floor((x + this.half) / this.gc), 0, this.gn - 1), L = this.cell[g]; let best = 60, sw = 0, sy = 0; o.lat = 99; o.hw = 3; o.c = 9; o.dRoad = 60; o.tx = 1; o.tz = 0;
    if (L) { const X = this.X, Z = this.Z, Y = this.Y; let cr = -1, cd = 1e9, cy = 0, cs = 0, ci = 0; const flush = () => { if (cr < 0) return; const r = this.roads[cr], dl = Math.sqrt(cd), d = dl - r.hw, q = Math.max(d, 0); if (q < 9) { const f = 1 - q / 9, w = f * f * (3 - 2 * f) / (.25 + cd / (r.hw * r.hw)); sw += w; sy += w * cy; } if (d < best) { best = d; o.lat = cs * dl; o.hw = r.hw; o.c = r.c; o.i = ci; o.cx = X[ci]; o.cz = Z[ci]; const ax = X[ci + 1] - X[ci], az = Z[ci + 1] - Z[ci], l = Math.hypot(ax, az) || 1; o.tx = ax / l; o.tz = az / l; } };
      for (let q = 0; q < L.length; q++) { const i = L[q], r = this.R[i]; if (r !== cr) { flush(); cr = r; cd = 1e9; } const ax = X[i], az = Z[i], ex = X[i + 1] - ax, ez = Z[i + 1] - az, px = x - ax, pz = z - az; let t = (px * ex + pz * ez) / (ex * ex + ez * ez); t = t < 0 ? 0 : t > 1 ? 1 : t; const dx = px - t * ex, dz = pz - t * ez, d = dx * dx + dz * dz; if (d < cd) { cd = d; cy = Y[i] + t * (Y[i + 1] - Y[i]); cs = ex * pz - ez * px > 0 ? 1 : -1; ci = i; } } flush(); o.dRoad = best; }
    const P = this.pcell.get(g); let dp = 60; if (P) for (const i of P) dp = Math.min(dp, this.polyD(this.parks[i], x, z)); if (dp < best) { o.c = dp < 0 && best > 0 ? 5 : o.c; }
    const d = o.d = Math.min(best, dp), w0 = sstep(0, 9, Math.max(best, 0)) * 1.2 + 1e-4; let y = (sy + w0 * this.dem(x, z)) / (sw + w0);
    if (d > 0) { const n = vnoise(x * .9, z * .9), big = o.c === 2 ? .45 : 1, m = o.c < 2 && dp > 7 ? sstep(.32, .5, vnoise(x * .013 + 9, z * .013)) : 0;
      y += big * ((d < .9 ? sstep(0, .9, d) * (.30 + .28 * n) : lerp(.30 + .28 * n, .16 + .1 * n, sstep(.9, 2, d))) - m * .85 * sstep(1.2, 2.7, d) * sstep(5.4, 3.5, d)) + sstep(3, 9, d) * ((vnoise(x * .22, z * .22) - .5) * .4 + .2); o.ditch = m && d > 1.4 && d < 5; } else o.ditch = false;
    o.y = y; return o;
  },
  _o: {}, ground(x, z, o) { return this.info(x, z, o || this._o).y; },

  mat(tex) {
    const mat = this.groundMat = new T.MeshStandardMaterial({ map: tex.snowD, normalMap: tex.snowN, roughness: 1 });
    mat.userData.u = { tAs: { value: tex.asD }, tAsN: { value: tex.asN }, tSn: { value: tex.snowD }, tSnN: { value: tex.snowN }, tLamp: { value: this.lampMap() }, uLamp: { value: 1 }, uCond: { value: 0 } };
    mat.onBeforeCompile = s => {
      Object.assign(s.uniforms, mat.userData.u);
      s.vertexShader = 'attribute vec3 aInfo;varying vec3 vI;varying vec3 vWP;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvI=aInfo;vWP=position;');
      s.fragmentShader = `varying vec3 vI;varying vec3 vWP;uniform sampler2D tAs,tAsN,tSn,tSnN,tLamp;uniform float uLamp,uCond;
float gAs,gPk,gD;
float h21(vec2 p){p=mod(p,251.);p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return vn(p)*.5+vn(p*2.1+7.)*.3+vn(p*4.3+3.)*.2;}
` + s.fragmentShader
        .replace('#include <map_fragment>', `
vec2 w=vWP.xz;gD=vI.y;float l=abs(vI.x);
float n1=fb(w*.13),n2=fb(w*1.7),n3=fb(w*vec2(.5)+20.);
float ins=1.-smoothstep(-.9,.15,gD+(n2-.5)*.8);
float rd=1.-smoothstep(vI.z-.5,vI.z+.3,l);float lc=vI.z>3.?vI.z*.5:0.;
float rut=vI.z>3.?max(exp(-pow((l-lc+.74)/.33,2.)),exp(-pow((l-lc-.74)/.33,2.))):exp(-pow((l-.76)/.36,2.));
float base=rut*rd*.62+n1*.42+(n2-.5)*.35;
gAs=ins*(uCond>1.5?smoothstep(.12,.32,base+.1):uCond>.5?smoothstep(.95,1.2,base)*.5:smoothstep(.62,.86,base)*.88);
gPk=ins;
vec3 sn=mix(texture2D(tSn,w*.12).rgb,texture2D(tSn,w.yx*.043+.3).rgb,.5)*1.95;
sn=mix(sn,vec3(dot(sn,vec3(.333))),.4)*vec3(.95,.99,1.05);
vec3 pk=sn*mix(vec3(.60,.64,.70),vec3(.86,.89,.93),smoothstep(.3,.7,n3+(n2-.5)*.4))*(1.-.28*rut*rd);
if(uCond>.5&&uCond<1.5)pk*=vec3(.62,.72,.82);
float slush=smoothstep(2.6,.2,gD)*smoothstep(.45,.75,n2+n1*.3)*(1.-ins);
sn=mix(sn,vec3(.33,.31,.29),slush*.55);
vec3 as=texture2D(tAs,w*.31).rgb*texture2D(tAs,w*.071).rgb*3.2;as=mix(as,vec3(dot(as,vec3(.33))),.6)*.75;
diffuseColor.rgb=mix(mix(sn,pk,gPk),as,gAs);`)
        .replace('#include <roughnessmap_fragment>', `float roughnessFactor=mix(.92,mix(.40,.72,n2),gPk);
if(uCond>.5&&uCond<1.5)roughnessFactor=mix(roughnessFactor,.12+.25*n2,gPk);
roughnessFactor=mix(roughnessFactor,uCond>1.5?.22+.35*n3:.34+.3*n2,gAs);`)
        .replace('#include <normal_fragment_maps>', `
vec3 nm=mix(texture2D(tSnN,w*.12).xyz,texture2D(tSnN,w.yx*.31).xyz,.5)*2.-1.;
vec3 na=texture2D(tAsN,w*.31).xyz*2.-1.;
nm=mix(nm*vec3(vec2(mix(1.1,.75,gPk)),1.),na*vec3(.9,.9,1.),gAs);
float dc=length(cameraPosition-vWP);nm.xy*=1./(1.+dc*.02);
vec3 wn=normalize(vec3(nm.x,0.,-nm.y)*1.+inverseTransformDirection(normal,viewMatrix)*nm.z);
normal=normalize((viewMatrix*vec4(wn,0.)).xyz);`)
        .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
float lm=texture2D(tLamp,vWP.xz/${(2 * this.half).toFixed(1)}+.5).r;
reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(1.,.62,.30)*lm*uLamp*smoothstep(52.,82.,length(cameraPosition-vWP));
float sp=h21(floor(mod(vWP.xz,40.)*90.));vec3 vd=normalize(cameraPosition-vWP);
reflectedLight.directSpecular+=(reflectedLight.directDiffuse)*step(.9965,fract(sp+dot(vd,vec3(3.1,1.7,2.3))))*(1.-gAs)*6.*smoothstep(14.,2.,dc);`);
    };
    return mat;
  },
  chunk(cx, cz, N) {
    const C = this.C, st = C / N, M = N + 3, P = new Float32Array(M * M * 3), I = new Float32Array(M * M * 3), Nn = new Float32Array(M * M * 3), idx = new Uint16Array((M - 1) * (M - 1) * 6), W = N + 3, H = new Float32Array(W * W), o = this._c || (this._c = {}), J = new Float32Array(W * W * 3); let q = 0;
    for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) { const k = j * W + i; H[k] = this.ground(cx + (i - 1) * st, cz + (j - 1) * st, o); J[k * 3] = o.lat; J[k * 3 + 1] = o.d; J[k * 3 + 2] = o.hw; }
    for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) {
      const ii = clamp(i, 1, N + 1), jj = clamp(j, 1, N + 1), k = j * M + i, h = jj * W + ii, sk = ii !== i || jj !== j; P[k * 3] = cx + (ii - 1) * st; P[k * 3 + 1] = H[h] - (sk ? 1.4 : 0); P[k * 3 + 2] = cz + (jj - 1) * st;
      const nx = H[h - 1] - H[h + 1], nz = H[h - W] - H[h + W], L = Math.hypot(nx, 2 * st, nz); Nn[k * 3] = nx / L; Nn[k * 3 + 1] = 2 * st / L; Nn[k * 3 + 2] = nz / L; I[k * 3] = J[h * 3]; I[k * 3 + 1] = J[h * 3 + 1]; I[k * 3 + 2] = J[h * 3 + 2];
      if (i < M - 1 && j < M - 1) { idx[q++] = k; idx[q++] = k + M; idx[q++] = k + 1; idx[q++] = k + 1; idx[q++] = k + M; idx[q++] = k + M + 1; } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(Nn, 3)); g.setAttribute('aInfo', new T.BufferAttribute(I, 3)); const uv = new Float32Array(M * M * 2); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setIndex(new T.BufferAttribute(idx, 1)); const m = new T.Mesh(g, this.groundMat); m.receiveShadow = true; return m;
  },
  // doładowywanie terenu i lasu wokół kamery; budget = ile kawałków na klatkę
  stream(x, z, budget = 1) {
    const C = this.C, R = this.viewR, r = Math.ceil(R / C), ci = Math.floor(x / C), cj = Math.floor(z / C); let todo = [];
    for (let j = cj - r; j <= cj + r; j++) for (let i = ci - r; i <= ci + r; i++) { const mx = (i + .5) * C, mz = (j + .5) * C, d = Math.hypot(mx - x, mz - z); if (d > R || Math.abs(mx) > this.half - 40 || Math.abs(mz) > this.half - 40) continue; const k = i + ',' + j, h = this.chunks.get(k); let road = h ? h.road : null; if (road === null) { const o = {}; road = false; for (let a = 0; a <= 6 && !road; a++) for (let b = 0; b <= 6; b++) if (this.info((i + a / 6) * C, (j + b / 6) * C, o).d < 7) { road = true; break; } } const lod = road ? (d < 125 ? 2 : d < 230 ? 1 : 0) : (d < 125 ? 1 : 0); if (!h || h.lod < lod) todo.push([d + (h ? 60 : 0), i, j, k, lod, road]); }
    todo.sort((a, b) => a[0] - b[0]); for (const [, i, j, k, lod, road] of todo.slice(0, budget)) { const h = this.chunks.get(k), m = this.chunk(i * C, j * C, [10, 32, 80][lod]); this.group.add(m); if (h) { this.group.remove(h.m); h.m.geometry.dispose(); } this.chunks.set(k, { m, lod, road, x: (i + .5) * C, z: (j + .5) * C }); }
    for (const [k, h] of this.chunks) if (Math.hypot(h.x - x, h.z - z) > R + 90) { this.group.remove(h.m); h.m.geometry.dispose(); this.chunks.delete(k); }
    const TT = this.TT, tr = Math.ceil(this.treeR / TT), ti = Math.floor(x / TT), tj = Math.floor(z / TT); let made = 0;
    for (let j = tj - tr; j <= tj + tr; j++) for (let i = ti - tr; i <= ti + tr; i++) { const k = i + ',' + j, d = Math.hypot((i + .5) * TT - x, (j + .5) * TT - z); let t = this.trees.get(k); if (!t) { if (d < this.treeR && made < budget) { made++; t = this.treeTile(i, j, k); this.trees.set(k, t); } else { if (d < this.treeR) todo.push(0); continue; } } const near = d < 120; for (const m of t.near) m.visible = near; for (const m of t.far) m.visible = !near; }
    for (const [k, t] of this.trees) if (Math.hypot(t.x - x, t.z - z) > this.treeR + 150) { for (const m of [...t.near, ...t.far]) { this.group.remove(m); m.dispose(); } this.circ.delete('t' + k); for (const c of t.keys) { const l = this.circ.get(c); if (l) this.circ.set(c, l.filter(q => q.t !== k)); } this.trees.delete(k); }
    if (!this.near0 || Math.hypot(this.near0[0] - x, this.near0[1] - z) > 30) this.nearby(x, z); return Math.max(0, todo.length - budget);
  },
  // włączanie tylko tego, co jest blisko gracza
  nearby(x, z) {
    this.near0 = [x, z]; for (const t of this.btiles) t.g.visible = Math.hypot(t.x - x, t.z - z) < 660; for (const t of this.fars) t.g.visible = Math.hypot(t.x - x, t.z - z) < 1500; this.smokeNear = this.smoke.filter(s => Math.abs(s[0] - x) < 230 && Math.abs(s[2] - z) < 230);
    if (this.lamp0 && Math.hypot(this.lamp0[0] - x, this.lamp0[1] - z) < 120) return; this.lamp0 = [x, z]; const d = l => (l.x - x) ** 2 + (l.z - z) ** 2, L = this.lamps.filter(l => d(l) < 1e6).sort((a, b) => d(a) - d(b)).slice(0, 420), m = new T.Matrix4(), q = new T.Quaternion(), u = new T.Vector3(0, 1, 0), one = new T.Vector3(1, 1, 1), p = new T.Vector3(); L.forEach((l, i) => { m.compose(p.set(l.x, l.y - .1, l.z), q.setFromAxisAngle(u, l.a), one); for (const im of this.lampIM) im.setMatrixAt(i, m); }); for (const im of this.lampIM) { im.count = L.length; im.instanceMatrix.needsUpdate = true; }
  },
  // drobnica (słupy, słupki) łączona w kafle, żeby daleka nie obciążała karty
  tiled(list, mat) { const S = 500, t = new Map(); for (const [ge, x, z] of list) { const k = Math.floor(x / S) + ',' + Math.floor(z / S); t.has(k) || t.set(k, { x: (Math.floor(x / S) + .5) * S, z: (Math.floor(z / S) + .5) * S, l: [] }); t.get(k).l.push(ge); } for (const q of t.values()) { const g = new T.Mesh(T.mergeGeometries(q.l), mat); this.group.add(g); this.btiles.push({ g, x: q.x, z: q.z }); } },
  addCirc(c) { const k = Math.floor(c.x / 16) + ',' + Math.floor(c.z / 16); this.circ.has(k) || this.circ.set(k, []); this.circ.get(k).push(c); return k; },
  mask() { const n = Math.round(this.half / 2), c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#000'; g.fillRect(0, 0, n, n); const s = n / (2 * this.half), P = p => { g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo((p[i] / 10 + this.half) * s, (p[i + 1] / 10 + this.half) * s); g.closePath(); g.fill(); }; g.fillStyle = '#fff'; CHMIELNIK.forest.forEach(P); g.fillStyle = '#000'; CHMIELNIK.park.forEach(P); CHMIELNIK.pitch.forEach(P); const d = g.getImageData(0, 0, n, n).data; this.fm = new Uint8Array(n * n); for (let i = 0; i < n * n; i++) this.fm[i] = d[i * 4] > 128 ? 1 : 0; this.fs = s; this.fn = n; },
  forestAt(x, z) { const i = (x + this.half) * this.fs | 0, j = (z + this.half) * this.fs | 0; return i >= 0 && j >= 0 && i < this.fn && j < this.fn && this.fm[j * this.fn + i]; },
  treeTile(ti, tj, key) {
    const TT = this.TT, r = rng(ti * 7919 + tj * 104729 + 5), F = [[], []], B = [], o = {}, keys = [], n = 190 * this.density | 0;
    for (let i = 0; i < n; i++) { const x = (ti + r()) * TT, z = (tj + r()) * TT, f = this.forestAt(x, z), a = r(), b = r(), c = r(), e = r(); if (!f && a > .035) continue; const inf = this.info(x, z, o); if (inf.d < 2.6 || (inf.d < 6 && inf.c === 0 && a > .5) || this.inBld(x, z, 3)) continue; const s = .8 + b * .95, y = inf.y - .12; (c < (f ? .55 : .3) ? F[e < .5 ? 0 : 1] : B).push([x, y, z, s, e * 6.283, .85 + b * .3]); keys.push(this.addCirc({ x, z, r: .2 * s, t: key })); }
    const A = this.treeA || (this.treeA = this.treeAssets()), near = [], far = [], m = new T.Matrix4(), q = new T.Quaternion(), up = new T.Vector3(0, 1, 0), c = new T.Color();
    const mk = (l, ge, ma, arr, sh) => { if (!l.length) return; const im = new T.InstancedMesh(ge, ma, l.length); l.forEach((a, i) => { m.compose(new T.Vector3(a[0], a[1], a[2]), q.setFromAxisAngle(up, a[4]), new T.Vector3(a[3], a[3] * a[5] * 1.15, a[3])); im.setMatrixAt(i, m); im.setColorAt(i, c.setScalar(a[5])); }); im.castShadow = sh; im.receiveShadow = false; im.computeBoundingSphere(); this.group.add(im); arr.push(im); };
    for (const i of [0, 1]) { mk(F[i], A.fir[i], A.firM, near, true); mk(F[i], A.trunk, A.trunkM, near, false); mk(F[i], A.firL, A.firM, far, false); } mk(B, A.bir, A.birM, near, true); mk(B, A.bir, A.birM, far, false); return { near, far, keys, x: (ti + .5) * TT, z: (tj + .5) * TT };
  },
  treeAssets() {
    const firM = new T.MeshStandardMaterial({ map: this.boughTex(), alphaTest: .4, side: T.DoubleSide, roughness: .95, vertexColors: true }), p1 = new T.PlaneGeometry(5.5, 11).translate(0, 5.5, 0), bir = T.mergeGeometries([p1, p1.clone().rotateY(1.05), p1.clone().rotateY(2.1)]); { const n = bir.attributes.normal; for (let i = 0; i < n.count; i++) n.setXYZ(i, 0, .8, .6); }
    return { fir: [this.firGeo(1, 14, 8), this.firGeo(2, 14, 8)], firL: this.firGeo(3, 11, 5), firM, trunk: new T.CylinderGeometry(.05, .19, 8.5, 6).translate(0, 4.25, 0), trunkM: new T.MeshStandardMaterial({ color: 0x3a2c22, roughness: 1 }), bir, birM: new T.MeshStandardMaterial({ map: this.birchTex(), alphaTest: .3, side: T.DoubleSide, roughness: 1 }) };
  },
  firGeo(seed, lv = 14, nb = 8) {
    const r = rng(seed), P = [], N = [], U = [], Ix = [], C = [];
    const quadStrip = (a, len, wd, y, droop, tilt) => {
      const ca = Math.cos(a), sa = Math.sin(a), b = P.length / 3;
      for (let i = 0; i <= 2; i++) { const t = i / 2, rad = .05 + len * t, yy = y - droop * t * t * len + tilt * t; for (const s of [-1, 1]) { const ww = wd * s * .5; P.push(ca * rad - sa * ww, yy - Math.abs(s) * .06 * len, sa * rad + ca * ww); const nn = new T.Vector3(ca * .55, .8, sa * .55).normalize(); N.push(nn.x, nn.y, nn.z); U.push(s * .5 + .5, t); const v = .55 + .45 * t; C.push(v, v, v); } }
      for (let i = 0; i < 2; i++) { const q = b + i * 2; Ix.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); }
    };
    const H = 9;
    for (let l = 0; l < lv; l++) { const t = l / (lv - 1), y = 1 + t * (H - 1.15), len = lerp(2.35, .3, Math.pow(t, .85)) * (.85 + r() * .3), n = t > .8 ? 5 : nb; for (let k = 0; k < n; k++) quadStrip(k / n * 6.283 + l * .7 + r() * .4, len * (.85 + r() * .3), (len * .85 + .18) * 8 / nb, y + r() * .2, .32, -.05 + t * .3); }
    quadStrip(0, .01, .4, H + .2, 0, -1.2); quadStrip(1.57, .01, .4, H + .2, 0, -1.2);
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setIndex(Ix); return g;
  },
  boughTex() {
    return canvasTex(512, 512, (c, w, h) => {
      const r = rng(5); c.translate(w / 2, h); c.lineCap = 'round';
      const twig = (x, y, a, len, d) => {
        const ex = x + Math.sin(a) * len, ey = y - Math.cos(a) * len;
        c.strokeStyle = '#2a1d14'; c.lineWidth = 5 - d * 1.6; c.beginPath(); c.moveTo(x, y); c.lineTo(ex, ey); c.stroke();
        for (let i = 0; i < len / 1.6; i++) { const t = i / (len / 1.6), px = lerp(x, ex, t), py = lerp(y, ey, t); for (const s of [-1, 1]) { const na = a + s * (.75 + r() * .4), nl = 13 + r() * 9, g = 34 + r() * 34; c.strokeStyle = `rgb(${g * .45 | 0},${g | 0},${g * .62 | 0})`; c.lineWidth = 2.1; c.beginPath(); c.moveTo(px, py); c.lineTo(px + Math.sin(na) * nl, py - Math.cos(na) * nl); c.stroke(); } }
        for (let i = 0; i < len / 7; i++) { const t = r(), px = lerp(x, ex, t) + (r() - .5) * 16, py = lerp(y, ey, t) + (r() - .5) * 16; const v = 205 + r() * 50 | 0; c.fillStyle = `rgba(${v - 12},${v - 4},${v},.9)`; c.beginPath(); c.ellipse(px, py, 5 + r() * 9, 3 + r() * 6, a + r(), 0, 7); c.fill(); }
        if (d < 1) for (let t = .1; t < .95; t += .085) for (const s of [-1, 1]) twig(lerp(x, ex, t), lerp(y, ey, t), a + s * (.95 - t * .25), len * .5 * (1 - t * .8) + 12, d + 1);
      };
      twig(0, 0, 0, h * .94, 0);
    });
  },
  birchTex() {
    return canvasTex(512, 1024, (c, w, h) => {
      const r = rng(11);
      const br = (x, y, a, len, wd) => {
        if (wd < .55) return; const ex = x + Math.sin(a) * len, ey = y - Math.cos(a) * len;
        const v = wd > 5 ? 165 : 52; c.strokeStyle = `rgb(${v},${v - 4},${v - 8})`; c.lineWidth = wd; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(ex, ey); c.stroke();
        if (wd > 5) for (let i = 0; i < 4; i++) { const t = r(); c.fillStyle = '#26221f'; c.fillRect(lerp(x, ex, t) - wd * .5, lerp(y, ey, t), wd * (.3 + r() * .6), 2 + r() * 3); }
        c.strokeStyle = 'rgba(225,235,245,.75)'; c.lineWidth = Math.max(wd * .4, .8); c.beginPath(); c.moveTo(x - wd * .3, y - wd * .3); c.lineTo(ex - wd * .3, ey - wd * .3); c.stroke();
        br(ex, ey, a + (r() - .5) * .3, len * .9, wd * .8); const n = wd > 9 ? 1 : 2; for (let i = 0; i < n; i++) br(ex, ey, a + (r() > .5 ? 1 : -1) * (.35 + r() * .5), len * (.65 + r() * .25), wd * .56);
      };
      br(w / 2, h, 0, 105, 17);
    });
  },

  // ---- latarnie
  placeLamps() {
    const L = this.lamps, o = {};
    const near = new Map(), add = (x, z, a) => { const gi = Math.floor(x / 27), gj = Math.floor(z / 27); for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) for (const l of near.get((gi + i) + ',' + (gj + j)) || []) if ((l.x - x) ** 2 + (l.z - z) ** 2 < 700) return; { const k = gi + ',' + gj; near.has(k) || near.set(k, []); near.get(k).push({ x, z }); } const y = this.ground(x, z); L.push({ x, y, z, a, hx: x + Math.cos(a) * 1.7, hz: z - Math.sin(a) * 1.7, hy: y + 8.2 }); this.addCirc({ x, z, r: .15 }); };
    for (const r of this.roads) { if (r.c === 2) continue; const step = r.c === 0 ? 8 : 14; for (let i = r.s + 3; i < r.s + r.n - 2; i += step) { const x0 = this.X[i], z0 = this.Z[i]; if (!this.nearBld(x0, z0, r.c ? 28 : 42)) continue; let tx = this.X[i + 1] - x0, tz = this.Z[i + 1] - z0; const l = Math.hypot(tx, tz); tx /= l; tz /= l; for (const s of [1, -1]) { const x = x0 - tz * s * (r.hw + 1.3), z = z0 + tx * s * (r.hw + 1.3); if (this.info(x, z, o).d < .9 || this.inBld(x, z, 1)) continue; add(x, z, Math.atan2(-(z0 - z), x0 - x)); break; } } }
    for (const p of this.parks) for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], l = Math.hypot(a[0] - b[0], a[1] - b[1]); if (l < 18) continue; const mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2; let nx = (b[1] - a[1]) / l, nz = -(b[0] - a[0]) / l; if (this.polyD(p, mx + nx * 2, mz + nz * 2) < 0) { nx = -nx; nz = -nz; } if (this.info(mx + nx * 1.3, mz + nz * 1.3, o).d > .6) add(mx + nx * 1.3, mz + nz * 1.3, Math.atan2(nz, -nx)); }
  },
  // mapa światła latarni z daleka (jeden bajt na piksel)
  lampMap() { const w = 4096, S = 2 * this.half, D = new Uint8Array(w * w), r = 19 / S * w; for (const l of this.lamps) { const px = (l.hx / S + .5) * w - .5, py = (l.hz / S + .5) * w - .5; for (let j = Math.max(0, Math.ceil(py - r)); j <= Math.min(w - 1, py + r); j++) for (let i = Math.max(0, Math.ceil(px - r)); i <= Math.min(w - 1, px + r); i++) { const q = 1 - Math.hypot(i - px, j - py) / r; if (q > 0) { const k = j * w + i; D[k] = Math.min(255, D[k] + 200 * q * q); } } } const t = new T.DataTexture(D, w, w, T.RedFormat); t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true; return t; },
  lampAt(x, z) { let s = 0; for (const l of this.lampNear || this.lamps) { const d = (l.hx - x) ** 2 + (l.hz - z) ** 2; if (d < 500) s += 1 / (1 + d * .03); } return Math.min(s, 1.5); },
  buildLamps() {
    const g = new T.Group(), L = this.lamps; this.lampIM = []; const inst = (ge, ma) => { const im = new T.InstancedMesh(ge, ma, Math.min(L.length, 420)); im.count = 0; im.frustumCulled = false; g.add(im); this.lampIM.push(im); return im; };
    const pole = new T.CylinderGeometry(.06, .11, 8.4, 8).translate(0, 4.2, 0), arm = new T.CylinderGeometry(.04, .05, 1.7, 6).rotateZ(-Math.PI / 2 + .06).translate(.85, 8.38, 0), head = new T.BoxGeometry(.62, .12, .26).translate(1.75, 8.42, 0), base = new T.CylinderGeometry(.14, .16, 1, 8).translate(0, .5, 0);
    inst(T.mergeGeometries([pole, arm, head, base]), new T.MeshStandardMaterial({ color: 0x6e7174, roughness: .55, metalness: .6 })); this.bulbM = new T.MeshBasicMaterial({ color: 0xffb060 }); inst(new T.BoxGeometry(.46, .03, .19).translate(1.77, 8.345, 0), this.bulbM); inst(new T.BoxGeometry(.6, .06, .24).translate(1.75, 8.5, 0), new T.MeshStandardMaterial({ color: 0xe8eef5, roughness: 1 }));
    const pg = new T.BufferGeometry(); pg.setAttribute('position', new T.Float32BufferAttribute(L.flatMap(l => [l.x + (l.hx - l.x) * 1.04, l.hy - .05, l.z + (l.hz - l.z) * 1.04]), 3)); this.glowM = new T.PointsMaterial({ map: this.glowTex(), color: 0xff9a45, size: 6.5, blending: T.AdditiveBlending, depthWrite: false, transparent: true, opacity: .55, fog: false }); const pt = new T.Points(pg, this.glowM); pt.frustumCulled = false; g.add(pt); return g;
  },
  glowTex() { return this._gl || (this._gl = canvasTex(128, 128, (c, w) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.08, 'rgba(255,255,255,.55)'); g.addColorStop(.3, 'rgba(255,255,255,.13)'); g.addColorStop(.65, 'rgba(255,255,255,.03)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, w); })); },


  // ---- budynki
  loadBld() {
    this.B = CHMIELNIK.bl.map(b => { const p = []; for (let i = 2; i < b.length; i += 2) p.push([b[i] / 10, b[i + 1] / 10]); let A = 0, cx = 0, cz = 0; p.forEach((a, i) => { const q = p[(i + 1) % p.length]; A += a[0] * q[1] - q[0] * a[1]; cx += a[0] / p.length; cz += a[1] / p.length; }); if (A < 0) p.reverse(); return { t: b[0], l: b[1], p, A: Math.abs(A / 2), cx, cz }; }).filter(b => this.info(b.cx, b.cz).d > 1 && b.p.every(a => this.info(a[0], a[1]).dRoad > .3));
    this.B.forEach(b => { const x = b.p.map(a => a[0]), z = b.p.map(a => a[1]); for (let j = Math.floor((Math.min(...z) - 3) / 16); j <= Math.floor((Math.max(...z) + 3) / 16); j++) for (let i = Math.floor((Math.min(...x) - 3) / 16); i <= Math.floor((Math.max(...x) + 3) / 16); i++) { const k = i + ',' + j; this.blds.has(k) || this.blds.set(k, []); this.blds.get(k).push(b); } });
  },
  inBld(x, z, m) { const l = this.blds.get(Math.floor(x / 16) + ',' + Math.floor(z / 16)); return !!l && l.some(b => this.polyD(b.p, x, z) < m); },
  nearBld(x, z, r) { const n = Math.ceil(r / 16), i = Math.floor(x / 16), j = Math.floor(z / 16); for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (this.blds.has((i + a) + ',' + (j + b))) return true; return false; },
  facadeTex(seed, col, plinth) {
    const r = rng(seed), W = 1024, H = 512, l = document.createElement('canvas'); l.width = W; l.height = H; const e = l.getContext('2d'); e.fillRect(0, 0, W, H);
    const map = canvasTex(W, H, c => { c.fillStyle = col; c.fillRect(0, 0, W, H); for (let i = 0; i < 700; i++) { c.fillStyle = 'rgba(50,48,45,' + r() * .05 + ')'; c.fillRect(r() * W, r() * H, 2 + r() * 8, 20 + r() * 90); }
      for (let j = 0; j < 4; j++) for (let i = 0; i < 8; i++) { const k = r(), x = i * 128 + 32, y = j * 128 + 32, w = 64, h = 62; if (k < .22) continue; c.fillStyle = '#eceae4'; c.fillRect(x - 6, y - 6, w + 12, h + 12); const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#141a21'); g.addColorStop(1, '#343d47'); c.fillStyle = g; c.fillRect(x, y, w, h); c.fillStyle = 'rgba(235,235,232,.35)'; c.fillRect(x, y, 13, h); c.fillRect(x + w - 13, y, 13, h);
        if (r() < .30) { const t = r(), cc = t < .7 ? [255, 178, 92] : t < .9 ? [255, 222, 175] : [105, 150, 255], b = .4 + r() * .6, q = e.createLinearGradient(0, y, 0, y + h); q.addColorStop(0, 'rgb(' + cc.map(v => v * b | 0) + ')'); q.addColorStop(1, 'rgb(' + cc.map(v => v * b * .4 | 0) + ')'); e.fillStyle = q; e.fillRect(x, y, w, h); e.fillStyle = 'rgba(0,0,0,.5)'; e.fillRect(x, y, 13, h); e.fillRect(x + w - 13, y, 13, h); }
        c.fillStyle = '#eceae4'; c.fillRect(x + w / 2 - 2.5, y, 5, h); e.fillStyle = '#000'; e.fillRect(x + w / 2 - 2.5, y, 5, h); c.fillStyle = '#f1f5fa'; c.fillRect(x - 9, y + h + 5, w + 18, 6); } });
    const em = new T.CanvasTexture(l); em.colorSpace = T.SRGBColorSpace; for (const t of [map, em]) t.wrapS = t.wrapT = T.RepeatWrapping; const m = new T.MeshStandardMaterial({ map, emissiveMap: em, emissive: 0xffffff, roughness: .92 }); this.facades.push(m); return m;
  },
  buildCity(tex) {
    this.facades = []; this.churchM = new T.MeshStandardMaterial({ color: 0xe6dcc4, roughness: .9, emissive: 0xffa858, emissiveIntensity: .05 }); const root = new T.Group(), F = [['#d8c9a3'], ['#c9d0cc'], ['#d9b79a'], ['#e2ded2'], ['#b9c4a6']].map((c, i) => this.facadeTex(31 + i * 7, c[0])), plain = new T.MeshStandardMaterial({ color: 0x6b5a4a, roughness: .95 }), plain2 = new T.MeshStandardMaterial({ color: 0x8f8d88, roughness: .95 }), snow = new T.MeshStandardMaterial({ map: tex.snowD, roughness: 1, side: T.DoubleSide }), eave = new T.MeshStandardMaterial({ color: 0x33251d, roughness: .9, side: T.DoubleSide }), S = 300, tiles = new Map(); snow.color.setScalar(1.5);
    this.B.forEach((b, bi) => {
      const r = rng(bi * 31 + 3), key = Math.floor(b.cx / S) + ',' + Math.floor(b.cz / S); let t = tiles.get(key); if (!t) tiles.set(key, t = { x: (Math.floor(b.cx / S) + .5) * S, z: (Math.floor(b.cz / S) + .5) * S, m: new Map() });
      const shed = b.t !== 3 && (b.t === 1 || b.A < 48), big = b.A > 420 || b.t === 2, lv = b.l || (shed ? 1 : big ? (b.A > 900 ? 2 : 3) : b.A < 90 ? 1 : 1 + (r() < .55)), hh = b.t === 3 ? 10.5 : shed ? 2.5 : lv * 2.9 + .5, mat = b.t === 3 ? this.churchM : shed ? (r() < .5 ? plain : plain2) : F[r() * 5 | 0];
      const get = m => { let g = t.m.get(m); if (!g) t.m.set(m, g = { P: [], N: [], U: [] }); return g; }, tri = (g, a, b2, c, ua = [0, 0], ub = [0, 0], uc = [0, 0]) => { const ux = b2[0] - a[0], uy = b2[1] - a[1], uz = b2[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2]; let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz) || 1; for (const q of [a, b2, c]) { g.P.push(...q); g.N.push(nx / l, ny / l, nz / l); } g.U.push(...ua, ...ub, ...uc); };
      const gy = b.p.map(a => this.ground(a[0], a[1])), y0 = Math.min(...gy) - .6, yb = Math.max(...gy) * .5 + (y0 + .6) * .5 + .25, y1 = yb + hh, n = b.p.length, g = get(mat), v0 = (yb - y0) / 2.9, fl = (r() * 3 | 0), off = r() * 8 | 0; b.top = y1;
      let acc = off; for (let i = 0; i < n; i++) { const p = b.p[i], q = b.p[(i + 1) % n], L = Math.hypot(q[0] - p[0], q[1] - p[1]), bays = Math.max(1, Math.round(L / 3)), w = L < 1.6 ? .02 : bays / 8, u0 = acc / 8, u1 = u0 + w; acc += bays; const a = [p[0], y0, p[1]], bb = [q[0], y0, q[1]], c = [q[0], y1, q[1]], d = [p[0], y1, p[1]], vb = fl / 4 - v0 / 4, vt = (fl + (y1 - yb - .5) / 2.9) / 4 + .04; tri(g, a, c, bb, [u0, vb], [u1, vt], [u1, vb]); tri(g, a, d, c, [u0, vb], [u0, vt], [u1, vt]); }
      const sn = get(snow), ev = get(eave), UV = q => [q[0] * .15, q[2] * .15], T3 = (gg, a, bb, c) => tri(gg, a, bb, c, UV(a), UV(bb), UV(c));
      if (n === 4 && !big) { // dach dwuspadowy
        let P = b.p.slice(); if (Math.hypot(P[1][0] - P[0][0], P[1][1] - P[0][1]) < Math.hypot(P[2][0] - P[1][0], P[2][1] - P[1][1])) P = [P[1], P[2], P[3], P[0]]; const ex = shed ? .25 : .55, w = Math.hypot(P[2][0] - P[1][0], P[2][1] - P[1][1]), rise = w * (shed ? .28 : .42), dx = [(P[1][0] - P[0][0]), (P[1][1] - P[0][1])], l = Math.hypot(...dx), ux = dx[0] / l, uz = dx[1] / l, vx = (P[2][0] - P[1][0]) / w, vz = (P[2][1] - P[1][1]) / w; const O = (p, a, c) => [p[0] + ux * a * ex + vx * c * ex, y1 - rise * ex / (w / 2), p[1] + uz * a * ex + vz * c * ex], A = O(P[0], -1, -1), B2 = O(P[1], 1, -1), C2 = O(P[2], 1, 1), D = O(P[3], -1, 1), m1 = [(A[0] + D[0]) / 2, y1 + rise, (A[2] + D[2]) / 2], m2 = [(B2[0] + C2[0]) / 2, y1 + rise, (B2[2] + C2[2]) / 2], up = (q, h) => [q[0], q[1] + h, q[2]]; for (const [h, gg] of [[.02, ev], [.24, sn]]) { const [a, b3, c, d, e, f] = [A, B2, C2, D, m1, m2].map(q => up(q, h)); T3(gg, a, e, f); T3(gg, a, f, b3); T3(gg, d, c, f); T3(gg, d, f, e); } for (const [p, q] of [[A, B2], [D, C2], [A, m1], [m1, D], [B2, m2], [m2, C2]]) { T3(sn, up(p, .02), up(q, .02), up(q, .24)); T3(sn, up(p, .02), up(q, .24), up(p, .24)); }
        for (const [p, q] of [[P[0], P[3]], [P[1], P[2]]]) tri(g, [p[0], y1, p[1]], [q[0], y1, q[1]], [(p[0] + q[0]) / 2, y1 + rise, (p[1] + q[1]) / 2], [.005, .01], [.01, .01], [.007, .02]), tri(g, [q[0], y1, q[1]], [p[0], y1, p[1]], [(p[0] + q[0]) / 2, y1 + rise, (p[1] + q[1]) / 2], [.005, .01], [.01, .01], [.007, .02]);
        if (!shed) { const k = .3, cx = lerp(m1[0], m2[0], k), cz = lerp(m1[2], m2[2], k), y = y1 + rise, h = .8, s = .3, gg = get(plain); const q = [[-s, -s], [s, -s], [s, s], [-s, s]].map(v => [cx + v[0], cz + v[1]]); for (let i = 0; i < 4; i++) { const a = q[i], c = q[(i + 1) % 4]; tri(gg, [a[0], y - .5, a[1]], [c[0], y + h, c[1]], [c[0], y - .5, c[1]]); tri(gg, [a[0], y - .5, a[1]], [a[0], y + h, a[1]], [c[0], y + h, c[1]]); } T3(sn, [q[0][0], y + h, q[0][1]], [q[2][0], y + h, q[2][1]], [q[1][0], y + h, q[1][1]]); T3(sn, [q[0][0], y + h, q[0][1]], [q[3][0], y + h, q[3][1]], [q[2][0], y + h, q[2][1]]); if (r() < .6) this.smoke.push([cx, y + h + .2, cz]); }
      } else { const v = b.p.map(a => new T.Vector2(a[0], a[1])), rise = big ? .3 : Math.sqrt(b.A) * .22; if (b.t === 3) this.buildChurch(b, y1, root, snow, eave); const tr = T.ShapeUtils.triangulateShape(v, []); if (big || n > 6) for (const f of tr) { const q = f.map(i => [b.p[i][0], y1 + .25, b.p[i][1]]); T3(sn, q[0], q[1], q[2]); } else for (let i = 0; i < n; i++) { const p = b.p[i], q = b.p[(i + 1) % n], O = a => [a[0] + (a[0] - b.cx) * .07, y1 - .05, a[1] + (a[1] - b.cz) * .07]; T3(sn, O(p), [b.cx, y1 + rise, b.cz], O(q)); } for (let i = 0; i < n; i++) { const p = b.p[i], q = b.p[(i + 1) % n]; T3(sn, [p[0], y1 - .02, p[1]], [q[0], y1 + .26, q[1]], [q[0], y1 - .02, q[1]]); T3(sn, [p[0], y1 - .02, p[1]], [p[0], y1 + .26, p[1]], [q[0], y1 + .26, q[1]]); } }
    });
    this.btiles = []; for (const t of tiles.values()) { const g = new T.Group(); for (const [m, a] of t.m) { const ge = new T.BufferGeometry(); ge.setAttribute('position', new T.Float32BufferAttribute(a.P, 3)); ge.setAttribute('normal', new T.Float32BufferAttribute(a.N, 3)); ge.setAttribute('uv', new T.Float32BufferAttribute(a.U, 2)); const q = new T.Mesh(ge, m); q.castShadow = q.receiveShadow = true; g.add(q); } root.add(g); this.btiles.push({ g, x: t.x, z: t.z }); }
    // kapliczki i krzyże przydrożne (prawdziwe położenia)
    { const wM = new T.MeshStandardMaterial({ color: 0xe4e0d6, roughness: .9 }), can = new T.MeshBasicMaterial({ color: 0xff7a2a }), wood = new T.MeshStandardMaterial({ color: 0x3a2618, roughness: .9 }); for (const [a, b, c] of CHMIELNIK.shr) { let x = a / 10, z = b / 10; const o = this.info(x, z); if (o.d < 1.2) { x -= o.tz * Math.sign(o.lat || 1) * (1.6 - o.d); z += o.tx * Math.sign(o.lat || 1) * (1.6 - o.d); } const g = new T.Group(), ad = (ge, m, y, zz = 0) => { const q = new T.Mesh(ge, m); q.position.set(0, y, zz); q.castShadow = true; g.add(q); }; g.position.set(x, this.ground(x, z), z); g.rotation.y = Math.atan2(o.cx - x || 0, o.cz - z || 1); if (c) { ad(new T.BoxGeometry(.16, 4, .16), wood, 2); ad(new T.BoxGeometry(1.5, .16, .16), wood, 3.1); } else { ad(new T.BoxGeometry(1.1, 2.5, 1), wM, 1.25); ad(new T.ConeGeometry(.95, .9, 4).rotateY(Math.PI / 4), snow, 2.95); ad(new T.BoxGeometry(.5, .8, .04), eave, 1.7, .5); ad(new T.BoxGeometry(.05, .5, .05), wood, 3.6); } for (const s of [-.2, .15]) { const q = new T.Mesh(new T.CylinderGeometry(.04, .04, .1, 8), can); q.position.set(s, c ? .3 : 1.38, c ? .3 : .55); g.add(q); } root.add(g); this.addCirc({ x, z, r: c ? .2 : .65 }); } }
    // linie energetyczne
    const pl = [], wr = [], seen = new Set(); for (const w of CHMIELNIK.pow) { let pr = null; for (let i = 0; i < w.length; i += 2) { const x = w[i] / 10, z = w[i + 1] / 10; if (Math.abs(x) > this.half - 60 || Math.abs(z) > this.half - 60) { pr = null; continue; } const o = this.info(x, z), y = o.y, k = w[i] + ',' + w[i + 1]; if (!seen.has(k) && o.d > .5) { seen.add(k); pl.push([new T.CylinderGeometry(.11, .17, 9.6, 7).translate(x, y + 4.5, z), x, z], [new T.BoxGeometry(1.7, .1, .1).translate(x, y + 9, z), x, z]); this.addCirc({ x, z, r: .2 }); } if (pr && Math.hypot(pr[0] - x, pr[2] - z) < 160) for (const s of [-.75, 0, .75]) for (let q = 0; q < 8; q++) for (const u of [q / 8, (q + 1) / 8]) wr.push(lerp(pr[0], x, u) + s, lerp(pr[1], y, u) + 9.1 - 4 * u * (1 - u) * 1.1, lerp(pr[2], z, u)); pr = [x, y, z]; } }
    if (pl.length) { this.tiled(pl, new T.MeshStandardMaterial({ color: 0x77736c, roughness: .95 })); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(wr, 3)); root.add(new T.LineSegments(g, new T.LineBasicMaterial({ color: 0x15171a }))); }
    // słupki prowadzące + tablice miejscowości
    const post = [], refl = [], o = {}; for (const r of this.roads) if (r.c === 0) for (let i = r.s + 5; i < r.s + r.n - 2; i += 10) for (const s of [-1, 1]) { const x0 = this.X[i], z0 = this.Z[i], tx = this.X[i + 1] - x0, tz = this.Z[i + 1] - z0, l = Math.hypot(tx, tz), x = x0 - tz / l * s * (r.hw + .9), z = z0 + tx / l * s * (r.hw + .9); this.info(x, z, o); if (o.d < .5) continue; const a = Math.atan2(-tz, tx); post.push([new T.BoxGeometry(.05, 1.1, .12).rotateY(a).translate(x, o.y + .35, z), x, z]); refl.push([new T.BoxGeometry(.06, .16, .07).rotateY(a).translate(x, o.y + .7, z), x, z]); }
    this.tiled(post, new T.MeshStandardMaterial({ color: 0xe6e6e2, roughness: .6 })); this.tiled(refl, new T.MeshStandardMaterial({ color: 0xd22a12, emissive: 0xff2a08, emissiveIntensity: .6, roughness: .3 }));
    // zielone tablice na prawdziwych granicach wsi
    const sms = {}, signM = n => { if (sms[n]) return sms[n]; const w = Math.max(512, n.length * 46 + 80), sg = canvasTex(w, 128, c => { c.fillStyle = '#0b6b3a'; c.fillRect(0, 0, w, 128); c.strokeStyle = '#fff'; c.lineWidth = 6; c.strokeRect(7, 7, w - 14, 114); c.fillStyle = '#fff'; c.font = '700 74px Bahnschrift,Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(n, w / 2, 70, w - 50); }); return sms[n] = { w: w / 213, m: new T.MeshStandardMaterial({ map: sg, emissiveMap: sg, emissive: 0xffffff, emissiveIntensity: .1, roughness: .5 }) }; };
    for (const [sx, sz, tx, tz, n, rc] of CHMIELNIK.sg) { const hw = this.HW[rc], o = {}; let x, z, ok = false; for (let k = 0; k < 9 && !ok; k++) { x = sx / 10 + tx * (4 + k * 5) - tz * (hw + 1.8); z = sz / 10 + tz * (4 + k * 5) + tx * (hw + 1.8); this.info(x, z, o); ok = o.d > 1.3 && o.d < 3 && !this.inBld(x, z, 1.5); } if (!ok) continue; const S2 = signM(n), g = new T.Group(), m = new T.Mesh(new T.PlaneGeometry(S2.w, .6), S2.m); m.position.y = 2.1; g.add(m); { const bk = new T.Mesh(m.geometry, plain2); bk.position.set(0, 2.1, -.02); bk.rotation.y = Math.PI; g.add(bk); } for (const s of [-1, 1]) { const p = new T.Mesh(new T.CylinderGeometry(.035, .035, 2.6, 8), plain2); p.position.set(s * S2.w * .38, 1.2, -.04); g.add(p); } g.position.set(x, o.y, z); g.rotation.y = Math.atan2(-tx, -tz); root.add(g); this.btiles.push({ g, x, z }); }
    return root;
  },
  buildChurch(b, y1, root, snow, eave) { // bryła uproszczona, położenie i obrys prawdziwe
    let L = 0, dx = 1, dz = 0; b.p.forEach((p, i) => { const q = b.p[(i + 1) % b.p.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l > L) { L = l; dx = (q[0] - p[0]) / l; dz = (q[1] - p[1]) / l; } }); let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9; for (const p of b.p) { const u = p[0] * dx + p[1] * dz, v = -p[0] * dz + p[1] * dx; u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); }
    const g = new T.Group(), U = (u0 + u1) / 2, V = (v0 + v1) / 2, l = u1 - u0, w = Math.min(v1 - v0, 17); g.position.set(U * dx - V * dz, y1, U * dz + V * dx); g.rotation.y = Math.atan2(-dz, dx); const add = (ge, m, x, y, z = 0) => { const q = new T.Mesh(ge, m); q.position.set(x, y, z); q.castShadow = q.receiveShadow = true; g.add(q); return q; }; const s = new T.Shape(); s.moveTo(-w / 2 - .4, 0); s.lineTo(0, w * .62); s.lineTo(w / 2 + .4, 0); add(new T.ExtrudeGeometry(s, { depth: l, bevelEnabled: false }).rotateY(Math.PI / 2).translate(-l / 2, 0, 0), snow, 0, .1); const tx = -l / 2 + 3; add(new T.BoxGeometry(6, 17, 6), this.churchM, tx, 6.5); add(new T.BoxGeometry(6.5, .5, 6.5), eave, tx, 15.1); const copper = new T.MeshStandardMaterial({ color: 0x39564a, roughness: .6, metalness: .4 }); add(new T.SphereGeometry(3.4, 24, 14, 0, 6.3, 0, 1.5), copper, tx, 15.3); add(new T.CylinderGeometry(1.1, 1.1, 2, 12), this.churchM, tx, 19.3); add(new T.ConeGeometry(1.3, 5, 16), copper, tx, 22.6); add(new T.BoxGeometry(.12, 1.8, .12), eave, tx, 25.8); add(new T.BoxGeometry(.12, .12, 1), eave, tx, 26); const wm = new T.MeshBasicMaterial({ color: 0xb8702a }); for (const z of [-1, 1]) for (let i = 0; i < 4; i++) { const q = add(new T.CapsuleGeometry(.6, 2.4, 4, 10).scale(1, 1, .15), wm, -l / 2 + 9 + i * (l - 13) / 4, -4.5, z * (w / 2 + .05)); q.castShadow = false; } const ck = add(new T.CircleGeometry(1.1, 28).rotateY(-Math.PI / 2), new T.MeshBasicMaterial({ color: 0xffd9a0 }), tx - 3.03, 12.4); ck.castShadow = false; root.add(g);
  },
  // daleki teren w kaflach po 480 m
  farMesh() { const n = this.GN, B = 24, root = new T.Group(), st = this.st, h = (i, j) => this.E[clamp(j, 0, n - 1) * n + clamp(i, 0, n - 1)]; this.fars = []; for (let bj = 0; bj < n - 1; bj += B) for (let bi = 0; bi < n - 1; bi += B) { const w = Math.min(B, n - 1 - bi) + 1, hh = Math.min(B, n - 1 - bj) + 1, P = new Float32Array(w * hh * 3), N = new Float32Array(w * hh * 3), I = new Float32Array(w * hh * 3), ix = []; for (let j = 0; j < hh; j++) for (let i = 0; i < w; i++) { const k = j * w + i, a = bi + i, b = bj + j, nx = h(a - 1, b) - h(a + 1, b), nz = h(a, b - 1) - h(a, b + 1), L = Math.hypot(nx, 2 * st, nz); P.set([a * st - this.half, h(a, b) - 3, b * st - this.half], k * 3); N.set([nx / L, 2 * st / L, nz / L], k * 3); I.set([99, 40, 3], k * 3); if (i < w - 1 && j < hh - 1) ix.push(k, k + w, k + 1, k + 1, k + w, k + w + 1); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setAttribute('aInfo', new T.BufferAttribute(I, 3)); g.setAttribute('uv', new T.BufferAttribute(new Float32Array(w * hh * 2), 2)); g.setIndex(ix); const m = new T.Mesh(g, this.groundMat); root.add(m); this.fars.push({ g: m, x: (bi + w / 2) * st - this.half, z: (bj + hh / 2) * st - this.half }); } return root; },
  build(tex, q) {
    this.density = q; this.viewR = q < .6 ? 300 : 430; this.treeR = q < .6 ? 210 : 330; this.smoke = []; this.group = new T.Group(); this.loadBld(); this.mask(); this.placeLamps(); this.mat(tex); this.group.add(this.buildLamps(), this.buildCity(tex), this.farMesh()); return this.group;
  },
  hit(x, z, r) {
    let best = null; const put = (nx, nz, dp) => { if (dp > 0 && (!best || dp > best.depth)) best = { nx, nz, depth: dp }; }, ci = Math.floor(x / 16), cj = Math.floor(z / 16);
    for (let j = cj - 1; j <= cj + 1; j++) for (let i = ci - 1; i <= ci + 1; i++) { const l = this.circ.get(i + ',' + j); if (l) for (const c of l) { const dx = x - c.x, dz = z - c.z, R = r + c.r, d2 = dx * dx + dz * dz; if (d2 < R * R) { const d = Math.sqrt(d2) || 1e-3; put(dx / d, dz / d, R - d); } } }
    const l = this.blds.get(ci + ',' + cj); if (l) for (const b of l) { const d = this.polyD(b.p, x, z); if (d < r) { const e = .05, gx = this.polyD(b.p, x + e, z) - this.polyD(b.p, x - e, z), gz = this.polyD(b.p, x, z + e) - this.polyD(b.p, x, z - e), q = Math.hypot(gx, gz) || 1; put(gx / q, gz / q, r - d); } }
    const h = this.half - 70; if (Math.abs(x) > h) put(-Math.sign(x), 0, Math.abs(x) - h); if (Math.abs(z) > h) put(0, -Math.sign(z), Math.abs(z) - h); return best;
  },
  // najbliższy punkt na drodze (restart z rowu)
  nearestRoad(x, z) { let b = 1e12, k = 0; for (let i = 0; i < this.X.length - 1; i++) { if (this.R[i] !== this.R[i + 1]) continue; const d = (this.X[i] - x) ** 2 + (this.Z[i] - z) ** 2; if (d < b) { b = d; k = i; } } return { x: this.X[k], z: this.Z[k], yaw: Math.atan2(-(this.Z[k + 1] - this.Z[k]), this.X[k + 1] - this.X[k]) }; }
};
