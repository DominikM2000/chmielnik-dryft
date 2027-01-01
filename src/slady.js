// ŚLADY: gdzie na mapie gry, o której i jak ekipa jeździ. Jeden wpis na każdą godzinę gry, osobno od raportów technicznych, tą samą drogą (op log).
// Drugi wpis na godzinę (slady: 2) to trasa i drifty z punktami. Tylko miejsca w grze, nigdy położenie telefonu. Ten sam wyłącznik w menu co raporty (cfg.nolog)
const Slady = {
  CELL: 50, EV: 180, MAX: 7400, id: '', h: '', t: 0, acc: 0, busy: false,
  hour() { const d = new Date(), p = v => String(v).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}`; },
  fresh() { this.C = new Map(); this.A = {}; this.n = this.raz = this.max = this.pkt = this.naj = 0; this.T = ''; this.D = []; this.L = null; this.h = this.hour(); const id = () => Array.from(crypto.getRandomValues(new Uint8Array(8)), v => v.toString(16).padStart(2, '0')).join(''); this.id = id(); this.id2 = id(); },
  sec() { const d = new Date(); return d.getMinutes() * 60 + d.getSeconds(); },
  // co gracze robią: zaczęte i skończone. Brak funkcji po zmianie nazwy ma być błędem od razu, a nie cichym zerem
  init() {
    this.fresh(); const on = (o, f, k) => { const g = o[f]; if (typeof g !== 'function') throw Error('Slady: brak ' + f); o[f] = function (...a) { let n; try { n = typeof k === 'function' ? k.apply(this, a) : k; } catch { } const r = g.apply(this, a); if (n && (n !== 'powtorka' || r)) Slady.hit(n); return r; }; };
    on(Duel, 'begin', 'pojedynek'); on(Duel, 'finish', function () { return this.run && this.run.end !== undefined && 'pojedynek_koniec'; }); on(Pan, 'start', 'pan'); on(Pan, 'finish', function (why) { return this.run && this.run.go && !why && 'pan_koniec'; });
    on(Paka, 'take', 'kurs'); on(Paka, 'paid', 'kurs_koniec'); on(Story, 'finish', 'misja_etap'); on(Story, 'again', 'powtorka'); on(Race, 'begin', 'wyscig'); on(Cop, 'start', () => !Race.run && !Duel.run && 'policja'); on(Chal, 'done', 'wyzwanie');
    on(Duel, 'bank', q => Slady.drift(q)); /* każdy zaliczony drift, nie tylko w pojedynku */
    for (const n of ['pagehide', 'visibilitychange']) addEventListener(n, () => { if (n === 'pagehide' || document.hidden) this.send(true); });
  },
  drift(q) { this.pkt += q; this.naj = Math.max(this.naj, q); if (q < 100) return; this.D.push([this.sec(), q]); if (this.D.length > 150) this.D.splice(this.D.reduce((m, d, i, a) => d[1] < a[m][1] ? i : m, 0), 1); },
  // trasa: co 2 s, gdy auto się ruszyło, 3 znaki: sekundy od poprzedniego punktu i przesunięcie w x, z co 3 m (znak = wartość + 45). Skok dalej niż 135 m: '!', sekundy, pełne x i z po 2 znaki
  c(v) { const k = v + 35; return String.fromCharCode(k >= 92 ? k + 1 : k); },
  step(x, z) {
    const s = this.sec(), X = Math.round(x / 3), Z = Math.round(z / 3), L = this.L; if (L && Math.abs(X - L[1]) + Math.abs(Z - L[2]) < 4 && s - L[0] < 89 || this.T.length > 5700) return;
    const dt = L ? clamp(s - L[0], 0, 89) : 0, dx = L ? X - L[1] : 99, dz = L ? Z - L[2] : 99; if (Math.abs(dx) > 44 || Math.abs(dz) > 44) { const f = v => { v = clamp(v + 4000, 0, 8099); return this.c(v / 90 | 0) + this.c(v % 90); }; this.T += '!' + this.c(dt) + f(X) + f(Z); } else this.T += this.c(dt) + this.c(dx + 45) + this.c(dz + 45); if (!L) this.s0 = s; this.L = [s, X, Z];
  },
  hit(k) { this.A[k] = (this.A[k] || 0) + 1; },
  // co pół sekundy gry: jazda, drift, postój albo pieszo w kwadracie 50 × 50 m
  tick(d) {
    if ((this.acc += d) < 500) return; this.acc %= 500; if (this.hour() !== this.h) { this.send(); this.fresh(); this.t = 0; }
    const f = !!Foot.on, p = f ? Foot : me, v = me.speed, a = Math.abs(me.driftAngle()), q = f ? 3 : v < 1 ? 2 : a > 11 && a < 150 && v > 4.5 ? 1 : 0, k = Math.floor(p.x / this.CELL) + ',' + Math.floor(p.z / this.CELL); let c = this.C.get(k); if (!c) this.C.set(k, c = [0, 0, 0, 0]); c[q]++; this.n++; if (this.n % 4 === 1) this.step(p.x, p.z); if (others.size) this.raz++; this.max = Math.max(this.max, others.size + 1);
    if (++this.t >= this.EV * 2) { this.t = 0; this.send(); }
  },
  // k: "x,z,jazda,drift,postój,pieszo;…" w połówkach sekundy, zera na końcu pominięte; gdy brak miejsca, odpadają najkrótsze pobyty (reszta = ile czasu)
  pack() {
    const o = { slady: 1, v: Logi.v, nick: cfg.nick || '', dotyk: TOUCH, godz: this.h, pol: this.n, razem: this.raz, gracze: this.max, auto: cfg.car, akt: { ...this.A }, pkt: this.pkt, naj: this.naj, reszta: 0, k: '' }, S = c => c[0] + c[1] + c[2] + c[3], L = [...this.C].sort((a, b) => S(b[1]) - S(a[1])); let s = JSON.stringify(o).length + 8; const K = [];
    for (const [k, c] of L) { const t = (k + ',' + c.join()).replace(/(,0)+$/, ''); if (s + t.length + 1 > this.MAX) { o.reszta += S(c); continue; } s += t.length + 1; K.push(t); } o.k = K.join(';'); return o;
  },
  async send(bye = false) { if (!Logi.on || this.n < 20 || this.busy && !bye) return; const ask = (id, data) => Konto.ask({ op: 'log', id, dev: Logi.dev, tok: Konto.tok || undefined, data }, bye); this.busy = true; try { await Promise.all([ask(this.id, this.pack()), ask(this.id2, { slady: 2, v: Logi.v, nick: cfg.nick || '', godz: this.h, od: this.s0 || 0, tr: this.T, dr: this.D.map(d => d.join()).join(';') })]); } catch { /* ślady nie mogą przeszkadzać w grze */ } this.busy = false; }
};
