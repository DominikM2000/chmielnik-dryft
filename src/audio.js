// DŹWIĘK: każdy silnik liczony z kolejności zapłonów → impulsy wydechu → rezonanse rury i tłumika → pętle na różnych obrotach
const FIRE = { 4: [0, 180, 360, 540], 6: [0, 120, 240, 360, 480, 600], 8: [0, 90, 180, 270, 360, 450, 540, 630], 10: [0, 72, 144, 216, 288, 360, 432, 504, 576, 648] };
const BANK8 = [0, 1, 1, 0, 1, 0, 0, 1]; // V8 z krzyżowym wałem: nierówne wydechy na bank = bulgot
// jedna pętla silnika: czyste liczenie bez karty dźwiękowej, żeby mógł je robić osobny wątek
function wave(e, id, rpm, load, sr) {
    const S = e.snd, Tc = 120 / rpm, N = Math.max(4, Math.round(1.1 / Tc)), L = Math.round(N * Tc * sr), x = new Float32Array(L), R = rng(rpm + load * 7 + id.length * 99), F = FIRE[e.cyl], ca = Array.from({ length: e.cyl }, () => 1 + (R() - .5) * 2 * S.uneven), cd = Array.from({ length: e.cyl }, () => R() * .0011);
    const pw = clamp((42 * S.width / 360) * (60 / rpm) + .0009, .001, .009) * sr | 0, amp = load ? 1 : .42; let lp = 0;
    for (let n = 0; n < N; n++) for (let k = 0; k < e.cyl; k++) { const bank = S.bank === 1 ? BANK8[k] : S.bank === 2 ? k % 2 : 0, t0 = Math.round(((n + F[k] / 720) * Tc + cd[k] + bank * .0016) * sr), a = amp * ca[k] * (bank ? .72 : 1) * (1 + (R() - .5) * (load ? .14 : .4)); for (let i = 0; i < pw * 5; i++) { const u = i / pw, p = (u < 1 ? Math.sin(Math.PI * u) * (1 - .35 * u) : -.38 * Math.sin(Math.PI * Math.min((u - 1) / 1.6, 1)) * Math.exp(-(u - 1) * .8)), en = Math.exp(-u * 1.1), nz = (R() * 2 - 1); lp += (nz - lp) * .5; x[(t0 + i) % L] += a * (p + lp * S.noise * en * (load ? 1.5 : 1)); if (e.diesel && i < pw) x[(t0 + i) % L] += a * .55 * Math.sin(i / sr * 6.283 * 2350) * Math.exp(-i / sr * 1100); } }
    let y = x; const comb = (D, g, damp) => { const o = new Float32Array(L), d = Math.max(2, D * sr | 0); let l = 0; for (let ps = 0; ps < 3; ps++) for (let i = 0; i < L; i++) { l += (o[(i - d + L * 9) % L] - l) * damp; o[i] = y[i] - g * l; } y = o; }; comb(S.pipe, S.g, .45); comb(S.pipe * .37, S.g * .6, .6);
    const mix = new Float32Array(L); for (let i = 0; i < L; i++) mix[i] = y[i] * .42; for (const [f, g, Q] of S.f) { const w = 6.2832 * f / sr, al = Math.sin(w) / (2 * Q), c = Math.cos(w), a0 = 1 + al; let x1 = 0, x2 = 0, y1 = 0, y2 = 0; for (let ps = 0; ps < 2; ps++) for (let i = 0; i < L; i++) { const v = (al * y[i] - al * x2 + 2 * c * y1 - (1 - al) * y2) / a0; x2 = x1; x1 = y[i]; y2 = y1; y1 = v; if (ps) mix[i] += v * g * 1.6; } }
    let rms = 0; for (let i = 0; i < L; i++) rms += mix[i] * mix[i]; rms = Math.sqrt(rms / L) || 1; const dr = S.drive * (load ? 1 : .55) / rms * .55; let hx = 0, hy = 0; const o = new Float32Array(L); for (let ps = 0; ps < 2; ps++) for (let i = 0; i < L; i++) { const v = Math.tanh(mix[i] * dr + .12) - .12; hy = .9955 * (hy + v - hx); hx = v; o[i] = hy; } let pk = 0; for (let i = 0; i < L; i++) pk = Math.max(pk, Math.abs(o[i])); for (let i = 0; i < L; i++) o[i] *= .8 / pk; return o;
}
const Snd = {
  loops: {},
  init() { if (this.ac) return; this.session('playback'); const a = this.ac = new (window.AudioContext || webkitAudioContext)(); this.out = a.createDynamicsCompressor(); this.out.threshold.value = -16; this.out.ratio.value = 5; this.master = a.createGain(); this.master.gain.value = this.vol ?? .8; (TOUCH ? this.small(this.out) : this.out).connect(this.master).connect(a.destination);
    if (!this.nz) this.pre(); const b = this.noise = a.createBuffer(1, this.nz.length, this.SR); b.getChannelData(0).set(this.nz); const ir = a.createBuffer(2, this.ir[0].length, a.sampleRate); for (const c of [0, 1]) ir.getChannelData(c).set(this.ir[c]); this.rev = a.createConvolver(); this.rev.buffer = ir; const g = a.createGain(); g.gain.value = .35; this.rev.connect(g).connect(this.out); },
  // iPhone: bez tego boczny przełącznik wyciszenia wycisza też grę (starsze iOS: cicha pętla w <audio>)
  session(t) {
    try { if (navigator.audioSession) { navigator.audioSession.type = t; return; } } catch { }
    if (this.mute || !(/iPhone|iPad|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1))) return;
    const n = 8000, b = new Uint8Array(44 + n).fill(128), d = new DataView(b.buffer), w = (o, s) => { for (let i = 0; i < 4; i++) b[o + i] = s.charCodeAt(i); };
    w(0, 'RIFF'); d.setUint32(4, 36 + n, true); w(8, 'WAVE'); w(12, 'fmt '); d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 1, true); d.setUint32(24, 8000, true); d.setUint32(28, 8000, true); d.setUint16(32, 1, true); d.setUint16(34, 8, true); w(36, 'data'); d.setUint32(40, n, true);
    const m = this.mute = new Audio(URL.createObjectURL(new Blob([b], { type: 'audio/wav' }))); m.loop = true; m.setAttribute('playsinline', ''); m.play().catch(() => { });
  },
  // głośniczek telefonu nie gra basu: z niskich tonów silnika robimy wyższe składowe, które już słychać
  small(x) {
    const a = this.ac, f = (type, fr, g = 0, Q = .7) => { const n = a.createBiquadFilter(); n.type = type; n.frequency.value = fr; n.gain.value = g; n.Q.value = Q; return n; }, G = v => { const n = a.createGain(); n.gain.value = v; return n; };
    const sum = G(1), sh = a.createWaveShaper(), c = new Float32Array(1025); for (let i = 0; i < 1025; i++) { const v = i / 512 - 1; c[i] = Math.tanh(v * 7 + .5) - Math.tanh(.5); } sh.curve = c; sh.oversample = '2x';
    x.connect(f('highpass', 70)).connect(f('peaking', 1100, 4)).connect(sum); x.connect(f('lowpass', 420)).connect(G(1.6)).connect(sh).connect(f('highpass', 380)).connect(f('lowpass', 2600)).connect(G(.42)).connect(sum);
    const l = a.createDynamicsCompressor(); l.threshold.value = -9; l.knee.value = 6; l.ratio.value = 14; l.attack.value = .002; l.release.value = .12; const end = G(.42); sum.connect(l).connect(end); return end;
  },
  // budzenie po Messengerze, rozmowie, blokadzie: iOS zna też stan „interrupted", a czasem zegar stoi mimo „running"
  wake() {
    const a = this.ac; if (!a) return; if (this.mute?.paused) this.mute.play().catch(() => { });
    if (a.state !== 'running') { this.ct = -1; a.resume().catch(() => { }); return; } const n = performance.now();
    if (this.ct === a.currentTime && n - this.cn > 700) { this.ct = -1; a.suspend().then(() => a.resume()).catch(() => { }); } else if (this.ct !== a.currentTime) { this.ct = a.currentTime; this.cn = n; }
  },
  // Liczenie jednego silnika trwa na telefonie pół sekundy, dlatego robi to osobny wątek jeszcze w czasie ładowania, a dla kolegów w tle.
  // Stała częstotliwość: brzmienie nie zależy od urządzenia, a liczyć można, zanim gracz włączy dźwięk
  SR: 44100, raw: {}, wait: {}, base: id => ENGINES[id].like || id, rpms(e) { const p = [e.idle]; while (p[p.length - 1] * 1.42 < e.red) p.push(p[p.length - 1] * 1.42); p.push(e.red); return p; },
  calc(id) { const e = ENGINES[id]; return this.rpms(e).map(r => ({ r, on: wave(e, id, r, 1, this.SR), off: wave(e, id, r, 0, this.SR) })); },
  pre() {
    const n = this.SR * 2, d = this.nz = new Float32Array(n); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; this.ir = [0, 1].map(() => { const q = new Float32Array(this.SR * .9 | 0); let l = 0; for (let i = 0; i < q.length; i++) { l += ((Math.random() * 2 - 1) - l) * .35; q[i] = l * Math.exp(-i / this.SR * 6.5) * (i > 700 ? 1 : 0); } return q; });
    try {
      const src = `const FIRE=${JSON.stringify(FIRE)},BANK8=${JSON.stringify(BANK8)},clamp=${clamp};${rng};${wave};onmessage=({data:q})=>{const P=q.p.map(r=>({r,on:wave(q.e,q.id,r,1,q.sr),off:wave(q.e,q.id,r,0,q.sr)}));postMessage({id:q.id,P},P.flatMap(l=>[l.on.buffer,l.off.buffer]));}`, u = URL.createObjectURL(new Blob([src], { type: 'text/javascript' })), w = this.wk = new Worker(u);
      w.onmessage = ({ data }) => { this.raw[data.id] = data.P; this.done(data.id); }; w.onerror = () => { this.wk = null; for (const id in this.wait) this.done(id); };
    } catch { this.wk = null; }
    this.prep(cfg.eng); this.prep(Pan.BMW.eng);
  },
  done(id) { const F = this.wait[id] || []; delete this.wait[id]; for (const f of F) f(); },
  // f rusza, gdy silnik jest policzony: od razu albo po chwili. Bez wątku (stara przeglądarka) liczy się na miejscu, jak dawniej
  prep(id, f) { id = this.base(id); if (this.loops[id] || this.raw[id] || !this.wk) { if (f) f(); return; } if (!this.wait[id]) { const e = ENGINES[id]; this.wait[id] = []; this.wk.postMessage({ id, e: { cyl: e.cyl, diesel: e.diesel, snd: e.snd }, p: this.rpms(e), sr: this.SR }); } if (f) this.wait[id].push(f); },
  bank(id) { id = this.base(id); if (this.loops[id]) return this.loops[id]; const P = this.raw[id] || this.calc(id), B = x => { const b = this.ac.createBuffer(1, x.length, this.SR); b.getChannelData(0).set(x); return b; }; delete this.raw[id]; return this.loops[id] = P.map(l => ({ r: l.r, on: B(l.on), off: B(l.off) })); },
  // silnik gracza i silnik kolegi; ok = czy dźwięk jest jeszcze potrzebny, gdy już się policzy
  own(id, ok = () => playing) { if (voice) this.kill(voice); voice = null; const n = this.on = {}; this.prep(id, () => { if (this.on === n && ok()) voice = this.voice(id); }); },
  far(o) { this.prep(o.cfg.eng, () => { if (!o.v && playing && this.ac && [...others.values()].includes(o)) o.v = this.voice(o.cfg.eng, true); }); },
  src(buf, loop = true) { const s = this.ac.createBufferSource(); s.buffer = buf; s.loop = loop; return s; },
  voice(id, remote) {
    const a = this.ac, B = this.bank(id), v = { id, remote, n: [], e: ENGINES[id], lt: 0 }, bus = v.bus = a.createGain(), lp = v.lp = a.createBiquadFilter(), bass = v.bass = a.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 9000; bass.type = 'lowshelf'; bass.frequency.value = 160; bass.gain.value = 0; bus.connect(lp).connect(bass);
    if (remote) { const p = v.pan = a.createPanner(); p.panningModel = 'HRTF'; p.distanceModel = 'inverse'; p.refDistance = 8; p.rolloffFactor = 1.15; bass.connect(p).connect(this.out); p.connect(this.rev); } else { bass.connect(this.out); v.rs = a.createGain(); v.rs.gain.value = .3; bass.connect(v.rs).connect(this.rev); }
    const st = a.currentTime + .02; for (const l of B) { const o = {}; for (const k of remote ? ['on'] : ['on', 'off']) { const s = this.src(l[k]), g = a.createGain(); g.gain.value = 0; s.connect(g).connect(bus); s.start(st, Math.random() * l[k].duration); o[k] = { s, g: g.gain }; } v.n.push({ r: l.r, ...o }); }
    const nz = (type, f, Q, to = bass) => { const s = this.src(this.noise), b = a.createBiquadFilter(), g = a.createGain(); b.type = type; b.frequency.value = f; b.Q.value = Q; g.gain.value = 0; s.connect(b).connect(g).connect(to); s.start(st, Math.random()); return { f: b.frequency, g: g.gain, s }; };
    v.snow = nz('bandpass', 700, .7); v.sq = nz('bandpass', 1500, 9); if (!remote) { v.wind = nz('lowpass', 500, .5, this.out); v.road = nz('lowpass', 180, .8, this.out); v.ind = nz('bandpass', 420, 1.6); }
    if (v.e.turbo) { v.tn = nz('bandpass', 5000, 5); const o = a.createOscillator(), g = a.createGain(); g.gain.value = 0; o.connect(g).connect(bus); o.start(); v.tw = { f: o.frequency, g: g.gain, s: o }; }
    { const o = a.createOscillator(), g = a.createGain(); o.type = 'triangle'; g.gain.value = 0; o.connect(g).connect(bass); o.start(); v.gw = { f: o.frequency, g: g.gain, s: o }; } return v;
  },
  kill(v) { for (const n of v.n) for (const k of ['on', 'off']) if (n[k]) n[k].s.stop(); for (const k of ['snow', 'sq', 'wind', 'road', 'ind', 'tn', 'tw', 'gw']) if (v[k]) v[k].s.stop(); v.bass.disconnect(); if (v.pan) v.pan.disconnect(); },
  burst(to, f, Q, g, dur, type = 'bandpass', when = 0) { const a = this.ac, s = this.src(this.noise, false), b = a.createBiquadFilter(), k = a.createGain(), t = a.currentTime + when; b.type = type; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(Math.max(f * .5, 40), t + dur); b.Q.value = Q; k.gain.setValueAtTime(g, t); k.gain.exponentialRampToValueAtTime(.0008, t + dur); s.connect(b).connect(k).connect(to); s.start(t, Math.random() * 1.5, dur + .05); },
  update(v, c, mode, dt, wet) { // mode: 'in' | 'out'
    const T0 = this.ac.currentTime, set = (p, x, k = .03) => { if (Math.abs(x - p.x0) <= Math.abs(x) * .002) return; /* cel się nie zmienił */ p.x0 = x; p.setTargetAtTime(x, T0, k); }, rpm = Math.max(c.rpm, 1), run = !c.dead || rpm > 300, on = clamp(c.cut > 0 ? 0 : c.thr, 0, 1), jit = 1 + (Math.random() - .5) * .006; let tot = 0; const w = v.n.map((n, i) => { const lo = v.n[i - 1], hi = v.n[i + 1]; let g = 0; if (rpm <= n.r) g = lo ? clamp((rpm - lo.r) / (n.r - lo.r), 0, 1) : 1; else g = hi ? clamp(1 - (rpm - n.r) / (hi.r - n.r), 0, 1) : 1; return Math.sin(g * Math.PI / 2); });
    const vol = run ? (.28 + .74 * on + .34 * on * rpm / v.e.red + .16 * rpm / v.e.red) * (rpm < 400 ? rpm / 400 : 1) : 0; v.n.forEach((n, i) => { if (!w[i] && n.cicho) return; /* pętla na inne obroty: milczy i nie trzeba jej stroić */ const wake = n.cicho; n.cicho = !w[i]; const pr = clamp(rpm / n.r * jit, .2, 2.4); if (wake) for (const k of ['on', 'off']) if (n[k]) { n[k].s.playbackRate.cancelScheduledValues(T0); n[k].s.playbackRate.setValueAtTime(pr, T0); n[k].s.playbackRate.x0 = pr; } set(n.on.s.playbackRate, pr, .012); set(n.on.g, w[i] * vol * (v.remote ? .35 + .65 * on : on)); if (n.off) { set(n.off.s.playbackRate, pr, .012); set(n.off.g, w[i] * vol * (1 - on) * .85); } });
    if (!v.remote) set(v.bus.gain, Story.cut?.q.p.cicho ? 0 : 1, .15); /* misja pieszo: auto stoi zgaszone */ const inn = mode === 'in'; set(v.lp.frequency, v.remote ? 7500 : inn ? 1500 + 3000 * on * (.45 + .55 * rpm / v.e.red) : 9000 + 4000 * on, .06); set(v.bass.gain, (inn ? 7 : 3) + 3.5 * on, .1); const sl = (c.slip[2] + c.slip[3]) / 2, sf = (c.slip[0] + c.slip[1]) / 2, S = clamp((sl + sf * .7) / 9, 0, 1); set(v.snow.g, (wet ? .12 : .30) * S * (inn ? .8 : 1), .05); set(v.snow.f, 420 + 90 * Math.min(sl, 14), .06); set(v.sq.g, wet ? .16 * clamp((sl - 2) / 8, 0, 1) : 0, .05); set(v.sq.f, 850 + 40 * Math.min(sl, 12), .08); const sp = c.speed; if (v.wind) { set(v.wind.g, clamp(sp / 45, 0, 1) ** 2 * (inn ? .16 : .3)); set(v.wind.f, 250 + sp * 16); set(v.road.g, clamp(sp / 25, 0, 1) * .3); }
    if (v.ind) { set(v.ind.g, on * on * (inn ? .22 : .12) * (.35 + .65 * rpm / v.e.red), .05); set(v.ind.f, 220 + rpm * .09, .05); }
    if (v.tw) { const b = c.boost || 0; set(v.tw.f, 2600 + b * 5200 + rpm * .25, .05); set(v.tw.g, b * b * .034 * v.e.turbo, .05); set(v.tn.f, 3000 + b * 4000, .05); set(v.tn.g, b * .075 * v.e.turbo, .05); if (v.lt > .6 && c.thr < .35 && b > .35 && T0 - (v.bv || 0) > .5) { v.bv = T0; for (let i = 0; i < 5; i++) this.burst(v.bus, 2600 - i * 260, 1.4, .30 * b / (1 + i * .35), .05, 'bandpass', i * .055); } }
    set(v.gw.f, Math.abs(c.w[2] + c.w[3]) * 5.2, .03); set(v.gw.g, clamp(sp / 20, 0, 1) * (inn ? .010 : .004), .1);
    // strzały z wydechu: przy odcince i po odpuszczeniu gazu
    if (v.e.pops && run) { if (v.lt > .55 && c.thr < .3 && rpm > 3200) v.pop = .9; v.pop = Math.max(0, (v.pop || 0) - dt); const pr = (v.pop > 0 ? 13 : 0) + (c.cut > 0 && c.thr > .5 ? 16 : 0); if (Math.random() < pr * v.e.pops * dt) { this.burst(v.bus, 160 + Math.random() * 420, 1.1, .7 + Math.random() * .9, .05 + Math.random() * .07); if (Math.random() < .35) c.flame = .04; } } v.lt += (c.thr - v.lt) * Math.min(1, dt * 9);
    if (c.shifted) { c.shifted = 0; this.burst(v.bass, 240, 1.5, .35, .07); }
  },
  hit(f) { this.burst(this.out, 260, .6, clamp(f / 9, .1, 1.4), .28, 'lowpass'); if (f > 3) this.burst(this.out, 1900, 1.2, clamp(f / 25, 0, .5), .2); },
  snow(f) { this.burst(this.out, 170, .7, f * .8, .22, 'lowpass'); this.burst(this.out, 2600, .5, f * .16, .3); },
  thud(f) { this.burst(this.out, 110, .8, f, .16, 'lowpass'); },
  horn(on) { if (!this.ac) return; if (on && !this.hn) { const g = this.ac.createGain(); g.gain.value = .10; g.connect(this.out); g.connect(this.rev); this.hn = [415, 498].map(f => { const o = this.ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.connect(g); o.start(); return o; }); } else if (!on && this.hn) { this.hn.forEach(o => o.stop()); this.hn = null; } },
  gong() { [880, 659, 880].forEach((f, i) => { const o = this.ac.createOscillator(), g = this.ac.createGain(), t = this.ac.currentTime + i * .28; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.22, t + .01); g.gain.exponentialRampToValueAtTime(.001, t + .5); o.connect(g).connect(this.out); o.start(t); o.stop(t + .55); }); },
  starter(ok) { for (let i = 0; i < 6; i++) this.burst(this.out, 380, 2.5, .3, .09, 'bandpass', i * .11); },
  listen(p, f) { const l = this.ac.listener; if (l.positionX) { l.positionX.value = p.x; l.positionY.value = p.y; l.positionZ.value = p.z; l.forwardX.value = f.x; l.forwardY.value = f.y; l.forwardZ.value = f.z; } else { l.setPosition(p.x, p.y, p.z); l.setOrientation(f.x, f.y, f.z, 0, 1, 0); } }
};
