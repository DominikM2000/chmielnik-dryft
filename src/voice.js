// GŁOS: przytrzymaj i mów (jak krótkofalówka). Dźwięk 12 kHz ściśnięty do 4 bitów na próbkę leci tym samym serwerem co gra,
// dzięki czemu działa w każdej sieci, także komórkowej
const Adp = {
  S: Int16Array.from([7, 8, 9, 10, 11, 12, 13, 14, 16, 17, 19, 21, 23, 25, 28, 31, 34, 37, 41, 45, 50, 55, 60, 66, 73, 80, 88, 97, 107, 118, 130, 143, 157, 173, 190, 209, 230, 253, 279, 307, 337, 371, 408, 449, 494, 544, 598, 658, 724, 796, 876, 963, 1060, 1166, 1282, 1411, 1552, 1707, 1878, 2066, 2272, 2499, 2749, 3024, 3327, 3660, 4026, 4428, 4871, 5358, 5894, 6484, 7132, 7845, 8630, 9493, 10442, 11487, 12635, 13899, 15289, 16818, 18500, 20350, 22385, 24623, 27086, 29794, 32767]),
  I: [-1, -1, -1, -1, 2, 4, 6, 8],
  step(s, c) { const st = this.S[s.i]; let d = st >> 3; if (c & 4) d += st; if (c & 2) d += st >> 1; if (c & 1) d += st >> 2; s.p = clamp(s.p + (c & 8 ? -d : d), -32768, 32767); s.i = clamp(s.i + this.I[c & 7], 0, 88); return s.p; },
  // każda paczka niesie stan początkowy, więc zgubiona paczka nie psuje następnych
  enc(x, s) { const n = x.length & ~1, o = new Uint8Array(3 + n / 2), p = s.p & 65535; o[0] = p >> 8; o[1] = p & 255; o[2] = s.i; for (let k = 0; k < n; k++) { const st = this.S[s.i]; let d = Math.round(clamp(x[k], -1, 1) * 32767) - s.p, c = 0; if (d < 0) { c = 8; d = -d; } if (d >= st) { c |= 4; d -= st; } if (d >= st >> 1) { c |= 2; d -= st >> 1; } if (d >= st >> 2) c |= 1; this.step(s, c); o[3 + (k >> 1)] |= k & 1 ? c : c << 4; } return o; },
  dec(o) { const s = { p: (o[0] << 8 | o[1]) << 16 >> 16, i: Math.min(o[2], 88) }, n = (o.length - 3) * 2, x = new Float32Array(n); for (let k = 0; k < n; k++) { const b = o[3 + (k >> 1)]; x[k] = this.step(s, k & 1 ? b & 15 : b >> 4) / 32768; } return x; }
};
const Voice = {
  SR: 12000, N: 2040, want: false, on: false, st: null, buf: [], s: { p: 0, i: 0 }, quiet: 0, duck: false,
  init() {
    const b = this.b = document.createElement('button'); b.type = 'button'; b.id = 'vb'; b.tabIndex = -1; b.setAttribute('aria-label', 'Przytrzymaj i mów'); b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3.2M8.5 21.2h7"/></svg>'; const t = this.t = document.createElement('div'); t.id = 'vt'; $('hud').append(t, b);
    b.onpointerdown = e => { e.preventDefault(); e.stopPropagation(); try { b.setPointerCapture(e.pointerId); } catch { } this.start(); }; b.onpointerup = b.onpointercancel = b.onlostpointercapture = () => this.stop(); b.oncontextmenu = e => e.preventDefault(); addEventListener('blur', () => this.stop()); document.addEventListener('visibilitychange', () => { if (document.hidden) { this.stop(); this.release(); } });
  },
  async start() {
    if (this.want) return; if (!Net.live) { UI.toast('Głos działa online. Kliknij w menu Graj online.'); return; } if (!navigator.mediaDevices?.getUserMedia) { UI.toast('Ta przeglądarka nie daje dostępu do mikrofonu. Otwórz grę w ' + (/iPhone|iPad/.test(navigator.userAgent) ? 'Safari.' : 'Chrome.'), 5000); return; }
    this.want = true; clearTimeout(this.idle); this.b.classList.add('on'); if (!this.st) { if (this.ask) return; this.ask = true; Snd.session('play-and-record'); try { this.wire(await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } })); } catch (e) { this.want = false; this.b.classList.remove('on'); this.release(); UI.toast(e.name === 'NotAllowedError' ? 'Brak zgody na mikrofon. Zezwól w ustawieniach tej strony i spróbuj jeszcze raz.' : 'Nie udało się włączyć mikrofonu.', 5000); return; } finally { this.ask = false; } Snd.ac.resume(); if (!store('vn')) { store('vn', 1); UI.toast('Mikrofon gotowy. Przytrzymaj i mów. Słyszą Cię wszyscy w pokoju, a głos idzie przez publiczny serwer.', 7000); } if (!this.want) { this.later(); return; } }
    this.buf = []; this.s = { p: 0, i: 0 }; this.quiet = 0; this.t0 = performance.now(); this.on = true; navigator.vibrate?.(12);
  },
  stop() { this.want = false; this.b.classList.remove('on'); if (!this.on) return; this.on = false; if (this.buf.length > 200) this.push(this.buf); this.buf = []; this.later(); },
  // mikrofon gaśnie po chwili ciszy: na iPhonie włączony mikrofon psuje dźwięk gry
  later() { clearTimeout(this.idle); this.idle = setTimeout(() => this.release(), 12000); },
  release() { clearTimeout(this.idle); if (this.st) for (const t of this.st.getTracks()) t.stop(); try { this.src?.disconnect(); this.pr?.disconnect(); } catch { } this.st = this.src = this.pr = null; if (Snd.ac) Snd.session('playback'); setTimeout(() => Snd.wake(), 200); },
  wire(st) {
    this.st = st; const a = Snd.ac, src = this.src = a.createMediaStreamSource(st), hp = a.createBiquadFilter(), lp = a.createBiquadFilter(), p = this.pr = a.createScriptProcessor(2048, 1, 1), z = a.createGain(); hp.type = 'highpass'; hp.frequency.value = 110; lp.type = 'lowpass'; lp.frequency.value = 5200; z.gain.value = 0; src.connect(hp).connect(lp).connect(p).connect(z).connect(a.destination); const r = a.sampleRate / this.SR; let acc = 0, n = 0, pos = 0;
    p.onaudioprocess = e => { if (!this.on) { acc = n = pos = 0; return; } const x = e.inputBuffer.getChannelData(0); for (let i = 0; i < x.length; i++) { acc += x[i]; n++; pos++; if (pos >= r) { this.buf.push(acc / n); acc = n = 0; pos -= r; } } while (this.buf.length >= this.N) this.push(this.buf.splice(0, this.N)); if (performance.now() - this.t0 > 30000) { this.stop(); UI.toast('Puść i przytrzymaj jeszcze raz, żeby mówić dalej.'); } };
  },
  push(x) { let e = 0; for (const v of x) e += v * v; e = Math.sqrt(e / x.length); this.lev = e; this.quiet = e < .004 ? this.quiet + 1 : 0; if (this.quiet > 2) return; const o = Adp.enc(x, this.s); let s = ''; for (const b of o) s += String.fromCharCode(b); Net.send({ t: 'vc', d: btoa(s) }); },
  got(d) {
    const o = others.get(d.from), a = Snd.ac; if (!o || !a || a.state !== 'running' || !playing || !(cfg.vv > 0) || typeof d.d !== 'string' || d.d.length > 1600) return; let b; try { b = Uint8Array.from(atob(d.d), c => c.charCodeAt(0)); } catch { return; } if (b.length < 40) return; const x = Adp.dec(b), f = a.createBuffer(1, x.length, this.SR); f.copyToChannel(x, 0);
    if (!this.bus) { const c = a.createDynamicsCompressor(); c.threshold.value = -20; c.ratio.value = 4; this.bus = a.createGain(); this.bus.connect(c).connect(a.destination); } this.bus.gain.value = cfg.vv * 2; const now = a.currentTime; if (!(o.vt > now + .01)) o.vt = now + .18; if (o.vt > now + 1.5) return; const s = a.createBufferSource(); s.buffer = f; s.connect(this.bus); s.start(o.vt); o.vt += f.duration; o.talk = performance.now() + (o.vt - now) * 1000 + 150;
  },
  // kto mówi + przyciszenie silników, żeby było słychać ludzi
  tick() { const n = performance.now(), L = [...others.values()].filter(o => o.talk > n).map(o => o.cfg.nick), t = this.on ? 'Mówisz' : L.length > 2 ? 'Mówi ' + L.length + ' graczy' : L.length ? L.join(', ') + (L.length > 1 ? ' mówią' : ' mówi') : ''; if (this.t.textContent !== t) this.t.textContent = t; this.b.classList.toggle('in', !this.on && L.length > 0); const d = this.on || L.length > 0; if (d !== this.duck && Snd.ac) { this.duck = d; Snd.master.gain.setTargetAtTime(cfg.vol * (d ? .4 : 1), Snd.ac.currentTime, .1); } }
};
