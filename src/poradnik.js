// PORADNIK dla nowych: zadania po kolei, które same się odhaczają. Stan kroków wynika z postępu gracza (auto, rekord, bak, ulepszenia),
// więc zapisuje się tylko to, czy poradnik jest włączony. Sam włącza się w nowej grze, a w menu można go włączyć każdemu
const Guide = {
  on: 0, i: -1, at: 9, gt: 9, DR: 100,
  get part() { return Gar.UL[cfg.car].n[0][0]; }, get cost() { return Gar.CO[0][2][0]; }, // pierwsze ulepszenie: moc, bo od razu ją czuć, dostępne od 1. poziomu auta
  get mission() { const L = Story.next.filter(q => !q.re); return L.find(q => q.m.pay) || L[0]; }, poor() { return Story.cash < Guide.cost; },
  S: [
    { t: 'Kup pierwsze auto', ok: () => !Gar.none, d: () => 'Idź za fioletową linią do wulkanizacji, stań przy aucie i wybierz „Kupuję”.' },
    { t: 'Wsiądź', ok: () => !Foot.on || Guide.sat, d: () => (TOUCH ? 'Stań przy swoim aucie i dotknij „Wsiądź”.' : `Stań przy swoim aucie i wciśnij ${keyName(keys.door)}. Tak samo wysiadasz.`) },
    { t: 'Zrób pierwszy drift', ok: () => score.best >= Guide.DR, d: () => `Rozpędź się do 50 km/h, skręć, przytrzymaj ręczny${TOUCH ? '' : ' (' + keyName(keys.hb) + ')'} przez sekundę i od razu wróć na gaz. Gaz trzyma ślizg. Potrzebujesz ${Guide.DR} punktów w jednym drifcie.` },
    { t: 'Zatankuj', ok: () => !!Fuel.used, to: () => Fuel.spots[0], d: () => `Pierwsze tankowanie jest gratis i dostajesz jeszcze ${zl(Fuel.BONUS)}. Stań w zielonym kółku na stacji.` },
    { t: 'Zamontuj pierwsze ulepszenie', ok: () => Object.values(Gar.c).some(c => c.s || c.u.some(v => v)), to: () => Guide.poor() ? Guide.mission?.p.at : Gar.SPOT, d: () => Guide.poor() ? `„${Guide.part}” kosztuje ${zl(Guide.cost)}, a masz ${zl(Story.cash)}. ` + (Guide.mission?.m.pay ? `Zarobisz na misji „${Guide.mission.m.name}”, daje ${zl(Guide.mission.m.pay)}.` : 'Zarobisz driftem i na paczkach.') : `Wjedź do BUŁEK GARAGE, stań w pomarańczowym kółku i kup „${Guide.part}” za ${zl(Guide.cost)}.` },
    { t: 'Zrób pierwszą misję', ok: () => MISJE.some(m => Story.st[m.id] >= m.steps.length), to: () => Guide.mission?.p.at, d: () => Guide.mission ? `Zatrzymaj się w żółtym kole. „${Guide.mission.m.name}” ${Guide.mission.m.pay ? 'daje ' + zl(Guide.mission.m.pay) : 'daje nowe ubranie'}.` : '' },
    { t: 'Rozdaj punkt umiejętności', ok: () => Lvl.u.some(v => v), d: () => Lvl.free ? `${TOUCH ? 'Menu' : 'Esc'}, „Postać”, „Poziom” i „Dodaj” przy umiejętności.` : `Dostaniesz go na poziomie 2. Brakuje ${Math.max(Math.ceil(Lvl.need(2) - Lvl.all), 0)} XP: drifty, paczki i ucieczki przed policją.` }
  ],
  get step() { return this.S.findIndex(s => !s.ok()); },
  init() {
    const s = store('poradnik' + Top.SUF); this.on = s === 1 ? 1 : 0; this.off = s === 0; const b = this.box = document.createElement('div'); b.id = 'porad'; b.hidden = true; b.innerHTML = '<small></small><b></b><p></p><button type="button">Wyłącz poradnik</button>'; b.lastChild.onpointerdown = e => { e.preventDefault(); e.stopPropagation(); this.set(0); UI.toast('Poradnik włączysz znowu w menu, w zakładce Sterowanie.', 4000); }; $('hud').append(b);
    this.m = document.createElement('div'); this.m.className = 'gar'; $('t2').prepend(this.m); this.menu();
  },
  set(v) { this.on = v; this.off = !v; store('poradnik' + Top.SUF, v); this.i = -1; this.free(); this.box.hidden = true; this.menu(); Gar.draw(); },
  // nowa gra: włącza się sam, chyba że ktoś go już wyłączył
  start() { if (!this.on && !this.off) this.set(1); },
  free() { if (this.own) { this.own = false; Gps.path = null; } },
  tick(dt) {
    if (!Foot.on && !Gar.none) this.sat = true; if (Gar.none) this.sat = false; if (!this.on || !playing || Story.cut) { if (!this.on || Story.cut) this.free(); return; }
    if ((this.at += dt) > .4) {
      this.at = 0; const i = this.step; if (i < 0) { this.set(0); UI.toast('Koniec poradnika, dalej radzisz sobie sam. Mocniejsze silniki i kolejne auta czekają w BUŁEK GARAGE.', 9000); if (Snd.ac) Snd.gong(); return; }
      if (i !== this.i) { this.free(); this.gt = 9; if (this.i >= 0 && i > this.i) { this.box.classList.remove('ok'); void this.box.offsetWidth; this.box.classList.add('ok'); if (Snd.ac) Snd.thud(.5); } this.i = i; } const s = this.S[i], k = [`Poradnik, krok ${i + 1} z ${this.S.length}`, s.t, s.d()]; [...this.box.children].slice(0, 3).forEach((e, n) => { if (e.textContent !== k[n]) e.textContent = k[n]; }); this.box.hidden = false;
    }
    // trasa do celu kroku, ale nie wtedy, gdy nawigacja prowadzi już gdzie indziej
    const at = this.i >= 0 && !Foot.on && this.S[this.i].to?.(), busy = !at || Gps.to !== null || Paka.job || Story.now || Fuel.low || Gar.nav; if (busy) { this.own = false; return; } if ((this.gt += dt) > .7) { this.gt = 0; Gps.path = Math.hypot(at[0] - me.x, at[1] - me.z) < 22 ? null : Gps.route(me.x, me.z, ...at); this.own = true; }
  },
  // podpowiedź w warsztacie
  hint() { return this.on && this.step === 4 && !this.poor() ? `Poradnik: kup „${this.part}” za ${zl(this.cost)}. Niżej są mocniejsze silniki, a pod „Kup auto” kolejne auta.` : ''; },
  // lista kroków w menu
  menu() {
    const p = this.m, mk = (t, o) => { const e = Object.assign(document.createElement(t), o); p.append(e); return e; }; if (!p) return; p.replaceChildren(); mk('b', { className: 'pzh', textContent: 'Poradnik dla nowych' }); if (this.on) { const l = mk('ol', { className: 'porl' }); for (const s of this.S) { const e = document.createElement('li'), ok = s.ok(); e.textContent = s.t + (ok ? ', zrobione' : ''); e.className = ok ? 'ok' : ''; l.append(e); } } else mk('small', { className: 'szi', textContent: this.step < 0 ? 'Masz już zrobione wszystkie kroki.' : 'Zadania na ekranie: pierwsze auto, drift, tankowanie, ulepszenie, misja i umiejętności.' });
    if (this.on || this.step >= 0) mk('button', { type: 'button', className: 'sec', textContent: this.on ? 'Wyłącz poradnik' : 'Włącz poradnik' }).onclick = () => this.set(this.on ? 0 : 1);
  }
};
