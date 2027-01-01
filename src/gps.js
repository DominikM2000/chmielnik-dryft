// TELEFON + NAWIGACJA: udostępnianie lokalizacji i trasa po prawdziwych drogach gminy
const Gps = {
  to: null, path: null, len: 0, ask: null, t: 0,
  init() { // graf dróg: wspólne węzły + doszycie końców, które kończą się przy innej drodze
    const ids = new Map(), X = this.X = [], Z = this.Z = [], E = this.E = [], S = this.S = []; const nd = (x, z) => { const k = Math.round(x * 2) + '_' + Math.round(z * 2); let i = ids.get(k); if (i === undefined) { ids.set(k, i = X.length); X.push(x); Z.push(z); E.push([]); } return i; };
    const link = (a, b, k = 1) => { if (a === b) return; const l = Math.hypot(X[a] - X[b], Z[a] - Z[b]) * k; E[a].push([b, l]); E[b].push([a, l]); }, ends = [];
    [...CHMIELNIK.roads, { c: 2, p: Gar.WAY }].forEach(r => { /* z podjazdem do BUŁEK GARAGE */ let p = -1; for (let i = 0; i < r.p.length; i += 2) { const n = nd(r.p[i] / 10, r.p[i + 1] / 10); if (p >= 0 && p !== n) { link(p, n, r.c === 3 ? 2.5 : 1); S.push([p, n]); } if (i === 0 || i === r.p.length - 2) ends.push(n); p = n; } });
    // odcinki w pasach co 30 m: każdy koniec drogi sprawdza tylko trzy sąsiednie, w tej samej kolejności co wcześniej
    const bk = new Map(); S.forEach((s, i) => { const k = Math.floor(X[s[0]] / 30); bk.has(k) || bk.set(k, []); bk.get(k).push(i); });
    for (const n of ends) if (E[n].length === 1) { let b = null, bd = 12; const k = Math.floor(X[n] / 30), near = [k - 1, k, k + 1].flatMap(q => bk.get(q) || []).sort((p, q) => p - q); for (const i of near) { const s = S[i]; const dx = X[s[0]] - X[n]; if (dx > 30 || dx < -30 || s[0] === n || s[1] === n) continue; const q = this.proj(s, X[n], Z[n]); if (q.d < bd) { bd = q.d; b = [s, q]; } } if (b) link(n, b[1].k < .5 ? b[0][0] : b[0][1]); }
  },
  proj([a, b], x, z) { const X = this.X, Z = this.Z, dx = X[b] - X[a], dz = Z[b] - Z[a], l2 = dx * dx + dz * dz || 1, k = clamp(((x - X[a]) * dx + (z - Z[a]) * dz) / l2, 0, 1), px = X[a] + dx * k, pz = Z[a] + dz * k; return { d: Math.hypot(px - x, pz - z), k, px, pz, l: Math.sqrt(l2) }; },
  near(x, z) { let b = null, s0 = null; for (const s of this.S) { const X = this.X[s[0]] - x; if (X > 400 || X < -400) continue; const q = this.proj(s, x, z); if (!b || q.d < b.d) { b = q; s0 = s; } } return b && { ...b, s: s0 }; },
  route(x0, z0, x1, z1) {
    const A = this.near(x0, z0), B = this.near(x1, z1); if (!A || !B) return null; if (A.s === B.s) return [[x0, z0], [A.px, A.pz], [B.px, B.pz], [x1, z1]];
    const n = this.X.length, D = new Float64Array(n).fill(1e9), P = new Int32Array(n).fill(-1), H = [], hh = i => Math.hypot(this.X[i] - B.px, this.Z[i] - B.pz) * .999, push = (g, i) => { let c = H.length; H.push([g + hh(i), i, g]); while (c) { const p = c - 1 >> 1; if (H[p][0] <= H[c][0]) break; [H[p], H[c]] = [H[c], H[p]]; c = p; } }, pop = () => { const r = H[0], l = H.pop(); if (H.length) { H[0] = l; let i = 0; for (;;) { let c = 2 * i + 1; if (c >= H.length) break; if (c + 1 < H.length && H[c + 1][0] < H[c][0]) c++; if (H[i][0] <= H[c][0]) break; [H[i], H[c]] = [H[c], H[i]]; i = c; } } return r; };
    D[A.s[0]] = A.k * A.l; D[A.s[1]] = (1 - A.k) * A.l; push(D[A.s[0]], A.s[0]); push(D[A.s[1]], A.s[1]); const e = [[B.s[0], B.k * B.l], [B.s[1], (1 - B.k) * B.l]]; let best = 1e9, bi = -1;
    while (H.length) { const [f, i, d] = pop(); if (f >= best) break; if (d > D[i]) continue; for (const [j, l] of e) if (i === j && d + l < best) { best = d + l; bi = i; } for (const [j, l] of this.E[i]) if (d + l < D[j]) { D[j] = d + l; P[j] = i; push(D[j], j); } }
    if (bi < 0) return [[x0, z0], [x1, z1]]; const R = [[x1, z1], [B.px, B.pz]]; for (let i = bi; i >= 0; i = P[i]) R.push([this.X[i], this.Z[i]]); R.push([A.px, A.pz], [x0, z0]); return R.reverse();
  },
  set(id) { this.to = id; this.path = null; this.t = 9; }, stop() { this.to = this.path = null; this.list(); },
  update(dt) {
    if (this.ask && performance.now() > this.ask.end) { this.ask = null; this.show(this.open); }
    if (this.to === null) return; const o = others.get(this.to); if (!o) { this.stop(); return; } const d = Math.hypot(o.car.x - me.x, o.car.z - me.z);
    if (d < 22) { UI.toast(this.sos ? `Dojechałeś. Podjedź blisko i wciśnij ${keyName(keys.rope)}, żeby zaczepić linę do: ${o.cfg.nick}` : 'Dojechałeś do: ' + o.cfg.nick, this.sos ? 6000 : 2400); this.stop(); return; }
    if ((this.t += dt) > .7) { this.t = 0; this.path = this.route(me.x, me.z, o.car.x, o.car.z); this.len = 0; this.path.forEach((p, i, a) => { if (i) this.len += Math.hypot(p[0] - a[i - 1][0], p[1] - a[i - 1][1]); }); }
  },
  km: d => d < 950 ? Math.round(d / 10) * 10 + ' m' : (d / 1000).toFixed(1).replace('.', ',') + ' km',
  line(g, f, w) { if (!this.path) return; g.lineJoin = g.lineCap = 'round'; for (const [c, k] of [['#3d1263', w + 3], ['#a63df0', w]]) { g.beginPath(); this.path.forEach(p => g.lineTo(...f(p[0], p[1]))); g.strokeStyle = c; g.lineWidth = k; g.stroke(); } },
  // --- telefon
  open: false, sel: null,
  toggle() { this.show(!this.open); }, show(on) { this.open = on; this.sel = null; $('phone').classList.toggle('up', !!(on || this.ask)); this.list(); },
  btn(par, t, cls, f) { const b = document.createElement('button'); b.type = 'button'; b.tabIndex = -1; b.textContent = TOUCH ? t.replace(/ \([^)]*\)$/, '') : t; b.className = cls; b[TOUCH ? 'onpointerdown' : 'onclick'] = e => { e.preventDefault(); e.stopPropagation(); f(); }; par.append(b); return b; },
  list() {
    const p = $('phb'); p.replaceChildren(); if (TOUCH && !$('phx')) { const x = this.btn($('phone'), 'Zamknij', '', () => this.show(false)); x.id = 'phx'; } if (TOUCH) $('phx').hidden = !!this.ask; const el = (t, x, c, q = p) => { const e = document.createElement(t); e.textContent = x; if (c) e.className = c; q.append(e); return e; };
    if (this.ask) { const o = others.get(this.ask.id); if (!o) { this.ask = null; return this.show(this.open); } el('h3', o.cfg.nick); el('p', this.ask.h ? 'siedzi w rowie i prosi o wyciągnięcie na linie. Jedziesz?' : 'udostępnia Ci lokalizację. Jedziesz?'); el('p', this.km(Math.hypot(o.car.x - me.x, o.car.z - me.z)) + ' stąd', 'dim'); this.btn(p, `Akceptuj (${keyName(keys.yes)})`, 'ok', () => this.answer(true)); this.btn(p, `Odrzuć (${keyName(keys.no)})`, 'no', () => this.answer(false)); return; }
    el('h3', 'Ekipa'); if (!others.size) { el('p', 'Nie ma tu jeszcze nikogo. Kliknij Graj online w menu' + (TOUCH ? '' : ' (Esc)') + '.', 'dim'); this.again(p, el); return; }
    for (const [id, o] of others) { const r = document.createElement('div'); r.className = 'row' + (this.sel === id ? ' on' : ''); r.dataset.id = id; el('b', o.cfg.nick, '', r); el('span', this.km(Math.hypot(o.car.x - me.x, o.car.z - me.z)), 'dim', r); r[TOUCH ? 'onpointerdown' : 'onclick'] = r.oncontextmenu = e => { e.preventDefault(); e.stopPropagation(); this.sel = this.sel === id ? null : id; this.list(); }; p.append(r); if (this.sel === id) this.btn(p, 'Pojedynek driftowy', 'sos', () => { this.show(false); Duel.ask(id); }), this.btn(p, 'Udostępnij lokalizację', 'ok', () => this.share(id)), this.btn(p, 'Wyciągnij mnie z rowu', 'sos', () => this.share(id, 1)); }
    if (this.to !== null) this.btn(p, 'Zakończ trasę', 'no', () => this.stop()); else el('p', (TOUCH ? 'Dotknij gracza' : 'Kliknij gracza prawym') + ', żeby wysłać mu lokalizację albo poprosić o wyciągnięcie z rowu.', 'dim'); this.again(p, el);
  },
  // zaliczone misje można przejechać jeszcze raz, bez wypłaty
  again(p, el) {
    const L = MISJE.filter(m => Story.done(m.id)), r = Story.re; if (!L.length) return; el('h3', 'Misje jeszcze raz'); if (r) { el('p', `Trwa powtórka: „${r.m.name}”.`, 'dim'); this.btn(p, 'Przerwij powtórkę', 'no', () => { Story.stop(); this.show(false); }); return; }
    el('p', 'Zaliczone misje bez wypłaty:', 'dim'); for (const m of L) this.btn(p, m.name, 'ok', () => { if (Story.again(m.id)) this.show(false); });
  },
  share(id, h) { Net.send({ t: 'loc', b: id, h: h ? 1 : 0 }); UI.toast((h ? 'Prośba o wyciągnięcie i lokalizacja wysłane do: ' : 'Lokalizacja wysłana do: ') + others.get(id).cfg.nick); this.show(false); },
  got(d) { if (d.b !== Net.id || !others.has(d.from) || (this.ask && this.ask.id !== d.from)) return; this.ask = { id: d.from, h: !!d.h, end: performance.now() + 30000 }; if (Snd.ac) Snd.gong(); this.show(this.open); },
  answer(ok) { const a = this.ask; if (!a) return; this.ask = null; Net.send({ t: 'locr', b: a.id, ok: ok ? 1 : 0 }); if (ok) { this.set(a.id); this.sos = a.h; UI.toast('Trasa do: ' + others.get(a.id)?.cfg.nick + '. Jedź fioletową linią.', 4000); } this.show(false); },
  reply(d) { if (d.b !== Net.id) return; const o = others.get(d.from); if (o) UI.toast(o.cfg.nick + (d.ok ? ' jedzie do Ciebie' : ' odrzuca zaproszenie'), 3500); }
};
