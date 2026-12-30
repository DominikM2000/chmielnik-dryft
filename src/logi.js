// LOGI URZĄDZEŃ: raz na minutę gry krótki raport techniczny na serwer kont, żeby było widać, na czym gra tnie i co się psuje.
// Bez nicku, e-maila, pokoju i pozycji: model, przeglądarka, karta, klatki, ustawienia, czasy ładowania i błędy. Wyłącza się w menu (cfg.nolog)
const Logi = {
  v: +(document.currentScript?.src.split('v=')[1]) || 0, id: '', t: 0, n: 0, slow: 0, bad: 0, sec: 0, L: [], err: [], EV: 60, MAXE: 6,
  // błędy łapane od razu, także te sprzed startu gry
  hook() { const add = t => { t = String(t || '?').replace(/https?:\/\/[^\s)]*\//g, '').slice(0, 220); const e = this.err.find(e => e[0] === t); if (e) e[1]++; else if (this.err.length < this.MAXE) this.err.push([t, 1]); }; addEventListener('error', e => add(`${e.message} @${(e.filename || '').split('/').pop().split('?')[0]}:${e.lineno}`)); addEventListener('unhandledrejection', e => add('obietnica: ' + (e.reason?.message || e.reason))); addEventListener('webglcontextlost', () => add('utrata karty graficznej'), true); },
  get on() { return !!Konto.API && !cfg.nolog; },
  init() {
    const h = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), v => v.toString(16).padStart(2, '0')).join(''); this.id = h(8); if (!(this.dev = store('dev'))) store('dev', this.dev = h(6)); const gl = R.getContext(), x = gl.getExtension('WEBGL_debug_renderer_info'); this.gpu = String(gl.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || '').slice(0, 90); this.load = LOAD.T.map(([n, t]) => [n, Math.round(t)]);
    this.model = ''; navigator.userAgentData?.getHighEntropyValues?.(['model', 'platformVersion']).then(q => { this.model = `${q.model || ''} ${q.platform || ''} ${q.platformVersion || ''}`.trim().slice(0, 60); }, () => {}); for (const n of ['pagehide', 'visibilitychange']) addEventListener(n, () => { if (n === 'pagehide' || document.hidden) this.send(true); }); setTimeout(() => this.send(), 3000);
  },
  // co klatkę: prawdziwy odstęp między klatkami; przerwy ponad sekundę to wyjście z gry, nie cięcie
  frame(ms) { const d = ms - this.last; this.last = ms; if (!playing || !(d > 0) || d > 1000) return; this.n++; this.sec += d / 1000; if (d > 25) this.slow++; if (d > 100) this.bad++; (this.H ||= new Uint32Array(101))[Math.min(d | 0, 100)]++; if (this.sec - this.t >= this.EV) { this.t = this.sec; this.send(); } },
  // klatki w najgorszym 1% czasu gry
  low() { if (!this.n) return 0; let k = this.n * .01; for (let i = 100; i > 0; i--) if ((k -= this.H[i]) <= 0) return Math.round(1000 / (i + .5)); return 0; },
  pack() { const r = v => Math.round(v * 10) / 10; return { v: this.v, ua: navigator.userAgent.slice(0, 200), model: this.model, gpu: this.gpu, ekran: `${innerWidth}x${innerHeight}@${r(devicePixelRatio)}`, dotyk: TOUCH, jakosc: cfg.q, fl: cfg.fl || 0, stopien: Touch.eco || 0, ostrosc: r(scenePR()), format: comp.renderTarget1?.texture.type === T.UnsignedInt101111Type ? 'r11' : 'half', fps: this.sec ? Math.round(this.n / this.sec) : 0, low: this.low(), wolne: this.n ? Math.round(this.slow / this.n * 100) : 0, zaciecia: this.bad, cpu: r(cpuMs), limit30: cap30, gra: Math.round(this.sec), gracze: others.size + 1, auto: cfg.car, pora: cfg.time, ladowanie: this.load, bledy: this.err }; },
  async send(bye = false) { if (!this.on || !this.id || this.busy) return; this.busy = true; try { await Konto.ask({ op: 'log', id: this.id, dev: this.dev, data: this.pack() }, bye); } catch { /* logi nie mogą przeszkadzać w grze */ } this.busy = false; }
};
Logi.hook();
