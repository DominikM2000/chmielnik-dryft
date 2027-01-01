// ŚLADY: gdzie na mapie gry, o której i jak ekipa jeździ. Jeden wpis na każdą godzinę gry, osobno od raportów technicznych, tą samą drogą (op log).
// Tylko miejsca w grze, nigdy położenie telefonu. Ten sam wyłącznik w menu co raporty (cfg.nolog)
const Slady = {
  CELL: 50, EV: 120, MAX: 7400, id: '', h: '', t: 0, acc: 0, busy: false,
  hour() { const d = new Date(), p = v => String(v).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}`; },
  fresh() { this.C = new Map(); this.A = {}; this.n = this.raz = this.max = 0; this.h = this.hour(); this.id = Array.from(crypto.getRandomValues(new Uint8Array(8)), v => v.toString(16).padStart(2, '0')).join(''); },
  // co gracze robią: zaczęte i skończone. Brak funkcji po zmianie nazwy ma być błędem od razu, a nie cichym zerem
  init() {
    this.fresh(); const on = (o, f, k) => { const g = o[f]; if (typeof g !== 'function') throw Error('Slady: brak ' + f); o[f] = function (...a) { let n; try { n = typeof k === 'function' ? k.apply(this, a) : k; } catch { } const r = g.apply(this, a); if (n && (n !== 'powtorka' || r)) Slady.hit(n); return r; }; };
    on(Duel, 'begin', 'pojedynek'); on(Duel, 'finish', function () { return this.run && this.run.end !== undefined && 'pojedynek_koniec'; }); on(Pan, 'start', 'pan'); on(Pan, 'finish', function (why) { return this.run && this.run.go && !why && 'pan_koniec'; });
    on(Paka, 'take', 'kurs'); on(Paka, 'paid', 'kurs_koniec'); on(Story, 'finish', 'misja_etap'); on(Story, 'again', 'powtorka'); on(Race, 'begin', 'wyscig'); on(Cop, 'start', () => !Race.run && !Duel.run && 'policja'); on(Chal, 'done', 'wyzwanie');
    for (const n of ['pagehide', 'visibilitychange']) addEventListener(n, () => { if (n === 'pagehide' || document.hidden) this.send(true); });
  },
  hit(k) { this.A[k] = (this.A[k] || 0) + 1; },
  // co pół sekundy gry: jazda, drift, postój albo pieszo w kwadracie 50 × 50 m
  tick(d) {
    if ((this.acc += d) < 500) return; this.acc %= 500; if (this.hour() !== this.h) { this.send(); this.fresh(); this.t = 0; }
    const f = !!Foot.on, p = f ? Foot : me, v = me.speed, a = Math.abs(me.driftAngle()), q = f ? 3 : v < 1 ? 2 : a > 11 && a < 150 && v > 4.5 ? 1 : 0, k = Math.floor(p.x / this.CELL) + ',' + Math.floor(p.z / this.CELL); let c = this.C.get(k); if (!c) this.C.set(k, c = [0, 0, 0, 0]); c[q]++; this.n++; if (others.size) this.raz++; this.max = Math.max(this.max, others.size + 1);
    if (++this.t >= this.EV * 2) { this.t = 0; this.send(); }
  },
  // k: "x,z,jazda,drift,postój,pieszo;…" w połówkach sekundy, zera na końcu pominięte; gdy brak miejsca, odpadają najkrótsze pobyty (reszta = ile czasu)
  pack() {
    const o = { slady: 1, v: Logi.v, nick: cfg.nick || '', dotyk: TOUCH, godz: this.h, pol: this.n, razem: this.raz, gracze: this.max, auto: cfg.car, akt: { ...this.A }, reszta: 0, k: '' }, S = c => c[0] + c[1] + c[2] + c[3], L = [...this.C].sort((a, b) => S(b[1]) - S(a[1])); let s = JSON.stringify(o).length + 8; const K = [];
    for (const [k, c] of L) { const t = (k + ',' + c.join()).replace(/(,0)+$/, ''); if (s + t.length + 1 > this.MAX) { o.reszta += S(c); continue; } s += t.length + 1; K.push(t); } o.k = K.join(';'); return o;
  },
  async send(bye = false) { if (!Logi.on || this.n < 20 || this.busy && !bye) return; const id = this.id, data = this.pack(); this.busy = true; try { await Konto.ask({ op: 'log', id, dev: Logi.dev, tok: Konto.tok || undefined, data }, bye); } catch { /* ślady nie mogą przeszkadzać w grze */ } this.busy = false; }
};
