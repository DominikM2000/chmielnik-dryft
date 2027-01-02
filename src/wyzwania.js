// DZIENNE WYZWANIA: trzy zadania na dobę, te same dla całej ekipy (losowane z daty, bez konta), reset o północy jak paczki.
// Postęp liczy się z tych samych zdarzeń co reszta gry (hooki Chal.hit w main/story/cop/kurier), nagroda to kasa i XP od razu po zrobieniu.
const Chal = {
  busy: false, km: 0, at: 0,
  // pula zadań: k = klucz zdarzenia, G = progi [łatwy, średni, trudny], t = opis(cel), u = jednostka, max = bierze najlepszy wynik zamiast sumy
  POOL: [
    { k: 'drift1', G: [5000, 25000, 80000], t: n => `Jeden drift za ${n.toLocaleString('pl')} pkt`, u: 'pkt', max: 1 },
    { k: 'driftsum', G: [25000, 80000, 250000], t: n => `Uzbieraj ${n.toLocaleString('pl')} pkt driftu`, u: 'pkt' },
    { k: 'esc', G: [2, 4, 6], t: n => `Zgub policję ${n} razy`, u: '' },
    { k: 'paka', G: [2, 3, 5], t: n => `Dowieź ${n} ${n < 5 ? 'paczki' : 'paczek'}`, u: '' },
    { k: 'km', G: [8, 16, 28], t: n => `Przejedź ${n} km`, u: 'km' },
    { k: 'arc', G: [3, 8, 20], t: n => `Zrób ${n} ${n < 5 ? 'długie łuki' : 'długich łuków'} w drifcie`, u: '' },
    { k: 'flick', G: [10, 30, 70], t: n => `Zrób ${n} przerzutek w drifcie`, u: '' },
    { k: 'kased', G: [6000, 14000, 28000], t: n => `Zarób ${zl(n)}`, u: '' }
  ],
  R: [[1500, 150], [3000, 300], [6000, 600]], // nagroda [kasa, XP] dla progu łatwy/średni/trudny
  today() { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); },
  // z napisu daty robi liczbę na ziarno, żeby każdy dzień miał swój stały zestaw u wszystkich
  seed(day) { let h = 2166136261; for (let i = 0; i < day.length; i++) { h ^= day.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; },
  // zestaw dnia: trzy różne zadania z puli, każde z wylosowanym progiem (0-2)
  pick(day) { const r = rng(this.seed(day)), idx = this.POOL.map((_, i) => i); for (let i = idx.length - 1; i > 0; i--) { const j = r() * (i + 1) | 0;[idx[i], idx[j]] = [idx[j], idx[i]]; } return idx.slice(0, 3).map(i => { const tier = r() * 3 | 0, def = this.POOL[i]; return { k: def.k, def, tier, goal: def.G[tier] }; }); },
  cur() { return this.pick(this.day); },
  clean(d) { const day = typeof d?.d === 'string' ? d.d : '', p = Array.isArray(d?.p) ? d.p : [], g = Array.isArray(d?.g) ? d.g : []; return { d: day, p: [0, 1, 2].map(i => clamp(+p[i] || 0, 0, 1e9)), g: [0, 1, 2].map(i => g[i] === true) }; },
  pack() { return { d: this.day, p: [...this.p], g: [...this.g] }; },
  load() { const s = this.clean(store('wyz' + Top.SUF)); this.day = s.d; this.p = s.p; this.g = s.g; this.roll(); this.draw(); },
  save() { store('wyz' + Top.SUF, this.pack()); },
  // nowy dzień: świeży zestaw i zerowy postęp
  roll() { const t = this.today(); if (this.day !== t) { this.day = t; this.p = [0, 0, 0]; this.g = [false, false, false]; this.save(); } },
  init() { this.load(); const b = this.box = document.createElement('div'); b.id = 'wyh'; b.hidden = true; (TOUCH ? $('hud') : $('purse')).append(b); },
  // postęp podczas jazdy: na komputerze niezrobione wyzwania, na telefonie jedno, to ostatnio ruszone albo najbliższe końca. Trwający drift liczy się na żywo
  hud() {
    const b = this.box, cur = Math.round(score.cur), L = this.cur().map((c, i) => ({ i, t: c.def.t(c.goal), v: Math.min(1, (c.k === 'drift1' ? Math.max(this.p[i], cur) : c.k === 'driftsum' ? this.p[i] + cur : this.p[i]) / c.goal) })).filter(q => !this.g[q.i]), off = !L.length || !!Pan.run || !!Duel.run || TOUCH && !$('porad')?.hidden; if (b.hidden !== off) b.hidden = off; if (off) return;
    const one = L.find(q => q.i === this.hot) || L.reduce((a, q) => q.v > a.v ? q : a), S = (TOUCH ? [one] : L).map(q => [q.t, Math.floor(q.v * 100)]), k = JSON.stringify(S); if (k === this.hk) return; this.hk = k;
    b.replaceChildren(...S.map(([t, v]) => { const d = document.createElement('div'); for (const [n, x] of [['span', t], ['em', v + '%'], ['i', '']]) { const e = document.createElement(n); e.textContent = x; d.append(e); } const u = document.createElement('u'); u.style.transform = `scaleX(${v / 100})`; d.lastChild.append(u); return d; }));
  },
  // zdarzenie z gry; max-zadania biorą najlepszy wynik, reszta sumuje
  hit(k, n) {
    if (this.busy || !(n > 0)) return; this.roll(); const C = this.cur(); let any = false;
    C.forEach((c, i) => { if (c.k !== k || this.g[i]) return; this.p[i] = c.def.max ? Math.max(this.p[i], n) : this.p[i] + n; if (k !== 'km') this.hot = i; /* kilometry rosną same, więc nie zasłaniają reszty */ if (this.p[i] >= c.goal) this.done(i, c); any = true; });
    if (any) { this.save(); this.draw(); }
  },
  done(i, c) {
    this.g[i] = true; const x = this.R[c.tier][1], k = Lvl.cash(this.R[c.tier][0]); this.busy = true; Story.gain(k); Lvl.gain(x); this.busy = false; if (Snd.ac) Snd.gong();
    UI.toast(`Wyzwanie zrobione: ${c.def.t(c.goal)}. +${zl(k)} i ${x} XP.`, 6000); if (this.g.every(Boolean)) setTimeout(() => UI.toast('Wszystkie dzisiejsze wyzwania zrobione! Nowe po północy.', 6000), 1500);
  },
  tick(dt) {
    if (playing && (this.ha = (this.ha || 0) + dt) > .5) { this.ha = 0; this.hud(); }
    if ((this.at += dt) > 20) { this.at = 0; this.roll(); } // pilnuje północy nawet, gdy gra stoi włączona
    if (playing && !Story.cut && !Foot.on && !me.dead && me.speed > 2) { this.km += me.speed * dt / 1000; if (this.km >= .5) /* rzadko, bo każda zmiana postępu zapisuje konto */ { this.hit('km', this.km); this.km = 0; } }
  },
  // panel w menu, w zakładce Poziom
  menu(p) {
    const mk = (t, q, o = {}) => { const e = Object.assign(document.createElement(t), o); q.append(e); return e; }; mk('b', p, { className: 'pzh', textContent: 'Dzisiejsze wyzwania' }); mk('small', p, { className: 'szi', textContent: 'Nowe codziennie o północy. Te same dla całej ekipy. Nagroda wpada od razu.' });
    this.cur().forEach((c, i) => {
      const done = this.g[i], prog = Math.min(Math.floor(this.p[i]), c.goal), [k, x] = this.R[c.tier], r = mk('div', p, { className: 'wyr' + (done ? ' ok' : '') }), d = mk('div', r, {});
      mk('b', d, { textContent: c.def.t(c.goal) }); mk('small', d, { textContent: done ? 'Zrobione' : `${prog.toLocaleString('pl')} / ${c.goal.toLocaleString('pl')}${c.def.u ? ' ' + c.def.u : ''} • nagroda ${zl(k)} i ${x} XP` });
      const bar = mk('i', r, {}); mk('s', bar, {}).style.transform = `scaleX(${done ? 1 : prog / c.goal})`;
    });
  },
  draw() { if (typeof Foot !== 'undefined' && Foot.sz === 'poziom' && !playing) Lvl.draw(); }
};
