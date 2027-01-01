// POJEDYNEK DRIFTOWY: wyzwanie kolegi z telefonu albo tabeli graczy, odliczanie i 60 sekund na punkty, każdy swoim autem i gdzie chce.
// Bez stawek. Wiadomość du: k = ask (wyzwanie), yes, no, pt (wynik w trakcie), end (wynik końcowy), quit; p = punkty
const Duel = {
  TIME: 60, CD: 4, WAIT: 20, LATE: 8, MAX: 5e6, run: null, out: null, inv: null, rt: 0,
  init() {
    const b = this.box = document.createElement('div'); b.id = 'poj'; b.hidden = true; b.innerHTML = '<small></small><b></b><div><span></span><span></span></div><p><button type="button" class="ok">Akceptuj</button><button type="button" class="no">Odrzuć</button></p>'; $('hud').append(b);
    [...b.lastChild.children].forEach((q, i) => { q.tabIndex = -1; q.onpointerdown = e => { e.preventDefault(); e.stopPropagation(); this.answer(!i); }; });
  },
  name(id) { return others.get(id)?.cfg.nick || 'Kolega'; }, send(id, k, p) { Net.send({ t: 'du', b: id, k, p }); },
  // dlaczego teraz nie można; pusty napis = można
  busy() { return this.run ? 'Masz już pojedynek.' : Pan.run ? 'Najpierw skończ przejazd u Pana B.' : Race.run || Story.cut ? 'Najpierw skończ misję.' : Gar.none ? 'Najpierw kup auto.' : Foot.on ? 'Najpierw wsiądź do auta.' : Cop.mine ? 'Najpierw pozbądź się policji.' : me.wreck ? 'Najpierw napraw auto.' : ''; },
  get pts() { const r = this.run; return r ? r.end ?? Math.min(this.MAX, Math.round(r.p + (r.go ? score.cur : 0))) : 0; },
  ask(id) { const no = this.busy() || (this.out ? 'Czekasz już na odpowiedź.' : ''); if (no) { UI.toast(no, 2500); return; } if (!others.has(id)) return; this.out = { id, end: performance.now() + this.WAIT * 1000 }; this.send(id, 'ask'); UI.toast('Wyzwanie wysłane do: ' + this.name(id) + '.', 3000); },
  answer(ok) { const v = this.inv; if (!v) return false; const no = ok ? this.busy() : ''; if (no) { UI.toast(no, 2500); return true; } this.inv = null; this.send(v.id, ok ? 'yes' : 'no'); if (ok) this.begin(v.id); else this.draw(); return true; },
  got(d) {
    if (d.b !== Net.id || !others.has(d.from)) return; const id = d.from, r = this.run, p = Number.isInteger(d.p) ? clamp(d.p, 0, this.MAX) : 0, mine = this.out && this.out.id === id;
    if (d.k === 'ask') { if (r || this.inv && this.inv.id !== id || Story.cut || !playing) { this.send(id, 'no'); return; } if (mine) { this.out = null; this.send(id, 'yes'); this.begin(id); return; } /* wyzwali się nawzajem */ this.inv = { id, end: performance.now() + (this.WAIT - 2) * 1000 }; clearTimeout(this.rt); if (Snd.ac) Snd.gong(); this.draw(); }
    else if (d.k === 'yes') { if (mine) { const no = this.busy(); this.out = null; if (no) this.send(id, 'quit'); else this.begin(id); } else if (!r || r.id !== id) this.send(id, 'quit'); }
    else if (d.k === 'no') { if (mine) { this.out = null; UI.toast(this.name(id) + ' odrzuca pojedynek.', 3000); } }
    else if (r && r.id === id) { if (d.k === 'pt') r.op = p; else if (d.k === 'end') { r.op = p; r.oe = true; this.check(); } else if (d.k === 'quit') this.finish(1, this.name(id) + ' odpada.'); }
  },
  begin(id) { this.inv = this.out = null; clearTimeout(this.rt); if (Gps.open) Gps.show(false); if (Board.open) Board.show(false); bankDrift(); this.run = { id, n: this.name(id), t0: performance.now() + this.CD * 1000, go: false, p: 0, op: 0, oe: false, s: 0, c: this.CD + 1 }; this.draw(); },
  bank(q) { const r = this.run; if (r && r.go && r.end === undefined) r.p += q; },
  // kolega wyszedł z gry albo zerwało mu internet
  gone(id) { if (this.inv?.id === id) { this.inv = null; this.draw(); } if (this.out?.id === id) this.out = null; if (this.run?.id === id) this.finish(1, this.run.n + ' wyszedł z gry.'); },
  quit(why) { const r = this.run; if (!r) return; this.send(r.id, 'quit'); this.finish(-1, why); },
  check() { const r = this.run; if (r.end !== undefined && r.oe) this.finish(Math.sign(r.end - r.op)); },
  // czas liczy zegar, a nie klatki, żeby wolniejszy telefon nie dostawał dłuższego przejazdu
  tick() {
    const n = performance.now(); if (this.out && n > this.out.end) { UI.toast(this.name(this.out.id) + ' nie odpowiada.', 3000); this.out = null; } if (this.inv && n > this.inv.end) { this.inv = null; this.draw(); } const r = this.run; if (!r) return;
    if (Story.cut || Pan.run || Race.run) { this.quit('Przerwany pojedynek.'); return; } const t = (r.t0 - n) / 1000;
    if (!r.go) { const c = Math.ceil(t); if (c < r.c && c > 0) { r.c = c; if (Snd.ac) Snd.thud(1); } if (t <= 0) { r.go = true; Styl.reset(); score.cur = score.hold = 0; score.mult = 1; if (Snd.ac) Snd.gong(); } }
    else if (r.end === undefined && t <= -this.TIME) { r.end = this.pts; this.send(r.id, 'end', r.end); if (Snd.ac) Snd.gong(); this.check(); } else if (r.end !== undefined && t <= -this.TIME - this.LATE) { this.finish(Math.sign(r.end - r.op), 'Liczy się ostatni znany wynik.'); }
    if (this.run && r.go && r.end === undefined && n - r.s > 500) { r.s = n; this.send(r.id, 'pt', this.pts); } if (this.run) this.draw();
  },
  finish(w, why = '') { const r = this.run; if (!r) return; const my = this.pts; this.run = null; this.res = [w, why, my, r.op, r.n]; this.draw(); if (Snd.ac) Snd.hit(w > 0 ? 3 : 1.5); clearTimeout(this.rt); this.rt = setTimeout(() => { this.res = null; this.draw(); }, 8000); },
  draw() {
    const r = this.run, v = this.inv, q = this.res, b = this.box, [h, m, d, p] = b.children, S = (e, t) => { if (e._t !== t) e.textContent = e._t = t; }, f = x => x.toLocaleString('pl'); if (r || v) this.res = null; b.hidden = !r && !v && !q; if (b.hidden) return; p.hidden = !v || !!r; d.hidden = !!v && !r; b.classList.toggle('hot', !!r && r.go && performance.now() - r.t0 > (this.TIME - 10) * 1000);
    if (r) { const t = (r.t0 - performance.now()) / 1000; S(h, r.end !== undefined ? 'Czekam na wynik kolegi' : r.go ? 'Pojedynek' : 'Pojedynek za'); S(m, r.end !== undefined ? 'Koniec' : r.go ? Math.max(0, Math.ceil(t + this.TIME)) + ' s' : String(Math.max(1, Math.ceil(t)))); S(d.firstChild, 'Ty ' + f(this.pts)); S(d.lastChild, r.n + ' ' + f(r.op)); d.firstChild.className = this.pts >= r.op ? 'up' : ''; d.lastChild.className = r.op > this.pts ? 'up' : ''; return; }
    if (v) { S(h, 'Pojedynek driftowy, 60 sekund'); S(m, this.name(v.id) + ' Cię wyzywa'); p.children[0].textContent = 'Akceptuj' + (TOUCH ? '' : ` (${keyName(keys.yes)})`); p.children[1].textContent = 'Odrzuć' + (TOUCH ? '' : ` (${keyName(keys.no)})`); return; }
    S(h, q[1] || 'Koniec pojedynku'); S(m, q[0] > 0 ? 'Wygrywasz!' : q[0] < 0 ? 'Przegrywasz' : 'Remis'); S(d.firstChild, 'Ty ' + f(q[2])); S(d.lastChild, q[4] + ' ' + f(q[3])); d.firstChild.className = q[0] > 0 ? 'up' : ''; d.lastChild.className = q[0] < 0 ? 'up' : '';
  }
};
