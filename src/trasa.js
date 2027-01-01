// TRASY REKORDÓW: ślad driftu, którym gracz pobił swój rekord. Lista krąży tak jak Topka: publiczne serwery pamiętają ją i dają nowym graczom,
// więc nie potrzebuje kont. Rekordy sprzed tej wersji nie mają śladu. Podgląd na dużej mapie: wybór gracza rysuje jego drift
const Trasa = Object.assign(Object.create(Top), {
  NAME: 'trasy-s2', WAIT: 400, N: 10, PTS: 56, B: [], step: 6, sel: '',
  // ---------- zapis w trakcie driftu: punkt co kilka metrów; gdy robi się ich za dużo, zostaje co drugi, a odstęp rośnie dwa razy
  tick() {
    if (!score.cur) { if (this.B.length) this.B = []; this.step = 6; return; } const B = this.B, l = B[B.length - 1]; if (l && Math.hypot(me.x - l[0], me.z - l[1]) < this.step) return;
    B.push([Math.round(me.x), Math.round(me.z)]); if (B.length > this.PTS) { this.B = B.filter((p, i) => i % 2 === 0); this.step *= 2; }
  },
  // nowy rekord: pierwszy punkt, a potem same różnice, żeby cała lista zmieściła się w jednej wiadomości
  rec(q) { const B = [...this.B, [Math.round(me.x), Math.round(me.z)]]; if (B.length < 3) return; const P = B.flatMap((p, i) => i ? [p[0] - B[i - 1][0], p[1] - B[i - 1][1]] : p); if (this.merge([[Top.uid, Math.min(Top.MAX, Math.round(q)), P]])) this.later(this.WAIT); },
  path(e) { let x = 0, z = 0; const R = []; for (let i = 0; i < e[2].length; i += 2) R.push([x += e[2][i], z += e[2][i + 1]]); return R; },
  // ---------- lista: najlepszy ślad każdego gracza
  init() { this.L = []; this.merge(store(this.NAME + this.SUF)); },
  ok(e) { return Array.isArray(e) && /^[a-z0-9]{10}$/.test(e[0]) && Number.isInteger(e[1]) && e[1] > 0 && e[1] <= Top.MAX && Array.isArray(e[2]) && e[2].length >= 6 && e[2].length <= this.PTS * 2 + 4 && e[2].length % 2 === 0 && e[2].every(v => Number.isInteger(v) && Math.abs(v) < 9000); },
  one(l) { return l.sort((p, q) => q[1] - p[1] || (p[0] < q[0] ? -1 : 1)).slice(0, this.N); },
  merge(a) { if (!Array.isArray(a)) return false; const M = new Map(this.L.map(e => [e[0], e])), old = JSON.stringify(this.L); for (const e of a.slice(0, this.N)) { if (!this.ok(e)) continue; const q = M.get(e[0]); if (!q || e[1] > q[1]) M.set(e[0], [e[0], e[1], e[2]]); } this.L = this.one([...M.values()]); if (JSON.stringify(this.L) === old) return false; store(this.NAME + this.SUF, this.L); if (!$('map').hidden) this.list(); return true; },
  got(s) { let a; try { a = JSON.parse(s); } catch { return; } this.merge(a); if (Array.isArray(a) && JSON.stringify(this.one(a.filter(e => this.ok(e)))) !== JSON.stringify(this.L)) this.later(600 + Math.random() * 2000); },
  // ---------- mapa
  cur() { return this.L.find(e => e[0] === this.sel); },
  name(id) { return Top.L.find(e => e[0] === id)?.[1] || (id === Top.uid ? cfg.nick || 'Ty' : 'Gracz'); },
  list() {
    let b = $('trasy'); if (!b) { b = document.createElement('div'); b.id = 'trasy'; $('map').append(b); } b.replaceChildren(); if (!this.cur()) this.sel = ''; const mk = (t, x, c) => { const e = document.createElement(t); e.textContent = x; if (c) e.className = c; b.append(e); return e; }; mk('b', 'Trasy rekordów');
    if (!this.L.length) { mk('small', 'Pobij swój rekord driftu, a pojawi się tu jego trasa.'); return; }
    for (const e of this.L) { const q = mk('button', ''), n = document.createElement('span'), s = document.createElement('em'); n.textContent = this.name(e[0]); s.textContent = e[1].toLocaleString('pl'); q.append(n, s); q.type = 'button'; q.setAttribute('aria-pressed', this.sel === e[0]); q.onpointerdown = v => { v.preventDefault(); v.stopPropagation(); this.pick(e[0]); }; q.onclick = v => { if (!v.detail) this.pick(e[0]); }; }
  },
  // wybór przybliża mapę do śladu, drugi raz go chowa
  pick(id) { this.sel = this.sel === id ? '' : id; const e = this.cur(); if (e) { const P = this.path(e), X = P.map(p => p[0]), Z = P.map(p => p[1]), x0 = Math.min(...X), x1 = Math.max(...X), z0 = Math.min(...Z), z1 = Math.max(...Z); UI.view = { x: (x0 + x1) / 2, z: (z0 + z1) / 2, w: clamp(Math.max(x1 - x0, (z1 - z0) * 1.34) * 1.8, 400, 11700) }; UI.vd = true; } this.list(); },
  line(g, f) {
    const e = this.cur(); if (!e) return; const P = this.path(e).map(p => f(p[0], p[1])); g.lineJoin = g.lineCap = 'round'; for (const [c, w] of [['#3a1c00', 8], ['#ffb020', 4.5]]) { g.beginPath(); P.forEach(p => g.lineTo(...p)); g.strokeStyle = c; g.lineWidth = w; g.stroke(); }
    for (const [p, c] of [[P[0], '#4fd06a'], [P[P.length - 1], '#e0392b']]) { g.beginPath(); g.arc(p[0], p[1], 6, 0, 7); g.fillStyle = c; g.fill(); g.lineWidth = 2; g.strokeStyle = '#fff'; g.stroke(); }
  }
});
RANKS.push(Trasa);
