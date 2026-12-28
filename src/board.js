// TABELA GRACZY (Tab): kto jest na serwerze. Krótkie wciśnięcie otwiera i zostawia, przytrzymanie pokazuje na chwilę
const Board = {
  open: false, sel: null, t: 0,
  toggle() { this.show(!this.open); this.t = performance.now(); }, up() { if (this.open && performance.now() - this.t > 400 && this.sel === null) this.show(false); },
  show(on) { this.open = on; this.sel = null; $('board').hidden = !on; if (on) this.draw(); },
  draw() {
    const el = (p, t, x, c) => { const e = document.createElement(t); if (x !== undefined) e.textContent = x; if (c) e.className = c; p.append(e); return e; }, b = $('board'); b.replaceChildren();
    if (this.sel !== null && !others.has(this.sel)) this.sel = null; const n = others.size + 1, h = el(b, 'header'); el(h, 'b', 'Gracze na serwerze: ' + n); el(h, 'span', Net.live ? (Net.code.startsWith(Net.PUB) ? 'Serwer wspólny' : 'Pokój ' + Net.code) + (Net.up ? '' : ', łączę ponownie') : 'Grasz solo'); if (TOUCH) { const x = el(h, 'button', 'Zamknij', 'cl'); x.type = 'button'; x.onpointerdown = e => { e.preventDefault(); e.stopPropagation(); this.show(false); }; }
    const t = el(b, 'table'), hr = el(el(t, 'thead'), 'tr'); for (const x of ['Nick', 'Auto', 'Stan', 'Najdłuższy drift', 'Odległość', 'Ping']) el(hr, 'th', x); const tb = el(t, 'tbody'), ping = p => !Net.live ? '' : p ? p + ' ms' : '…';
    const L = [{ n: cfg.nick || 'Ty', c: cfg.car, e: cfg.eng, hp: me.hp, s: score.far, d: '', p: '', me: 1 }, ...[...others].map(([id, o]) => ({ id, n: o.cfg.nick, c: o.cfg.car, e: o.cfg.eng, hp: o.car.hp ?? 100, s: o.far || 0, d: Gps.km(Math.hypot(o.car.x - me.x, o.car.z - me.z)), p: ping(o.ping) }))].sort((a, q) => q.s - a.s);
    for (const l of L) { const r = el(tb, 'tr', undefined, (l.me ? 'me' : 'pl') + (this.sel !== null && this.sel === l.id ? ' on' : '')); el(r, 'td', l.n); el(r, 'td', CARS[l.c].name + ', ' + ENGINES[l.e].short); el(r, 'td', l.hp <= 0 ? 'rozbite' : Math.round(l.hp) + '%', l.hp < 25 ? 'bad' : ''); el(r, 'td', Math.round(l.s).toLocaleString('pl') + ' m'); el(r, 'td', l.d); el(r, 'td', l.p); if (l.me) continue; r.dataset.id = l.id;
      r.onpointerdown = e => { e.preventDefault(); this.sel = this.sel === l.id ? null : l.id; this.draw(); }; if (this.sel === l.id) { const c = el(el(tb, 'tr', undefined, 'act'), 'td'); c.colSpan = 6; for (const [x, k, s] of [['Udostępnij lokalizację', 'ok', 0], ['Wyciągnij mnie z rowu', 'sos', 1]]) { const q = el(c, 'button', x, k); q.type = 'button'; q.tabIndex = -1; q.onpointerdown = e => { e.preventDefault(); e.stopPropagation(); Gps.share(l.id, s); this.show(false); }; } } }
    el(b, 'p', others.size ? (TOUCH ? 'Dotknij gracza' : 'Kliknij gracza prawym') + ': lokalizacja albo wyciąganie z rowu.' : Net.live ? Net.code.startsWith(Net.PUB) ? 'Nikogo jeszcze nie ma. Wyślij kolegom link do gry.' : 'Nikogo jeszcze nie ma. Podaj kolegom kod pokoju ' + Net.code + '.' : 'W menu' + (TOUCH ? '' : ' (Esc)') + ' kliknij Graj online, żeby zagrać z ekipą.', 'dim');
  }
};
