// POZIOM KONTA: doświadczenie (XP) tylko rośnie, kasa jest do wydawania. Poziom daje kasę, ubrania, tytuł i punkty umiejętności oraz odblokowuje części do auta.
// Koledzy dostają tylko numer poziomu; umiejętności i części liczą się wyłącznie w moim aucie
const Lvl = {
  MAX: 20, XP: { ucieczka: 150, szklo: 200, jaranie: 40, misja: 500 }, PTS: 100, MAXD: 100, TEAM: 1.25,
  need(l) { l--; return 250 * l + 75 * l * (l + 1); }, // razem XP na poziom l: 400, 950, 1650 ... 33 250
  x: 0, r: 1, u: [0, 0, 0, 0], c: [0, 0, 0, 0], on: 1, last: 0, at: 0, due: 0, WAIT: 5000,
  TYT: [[5, 'Upalacz'], [10, 'Postrach Chmielnika'], [15, 'Legenda gminy'], [20, 'Szejk Chmielnicki']], tyt(l) { let t = ''; for (const [n, s] of this.TYT) if (l >= n) t = s; return t; },
  // ubrania za poziom: [poziom, rzecz, nazwa]
  UB: [[2, 'pN1', 'Nadruk Diamond Wear'], [3, 'pQ1', 'Joggery'], [4, 'pN2', 'Nadruk Polska'], [5, 'pX1', 'Szalik Polska'], [6, 'pN3', 'Nadruk Stal Rzeszów'], [6, 'pN4', 'Nadruk Resovia'], [7, 'pX2', 'Szalik Stal Rzeszów'], [7, 'pX3', 'Szalik Resovia'], [8, 'pN5', 'Nadruk JEBAĆ 60 I SĄD'], [10, 'pN6', 'Nadruk Bóg Honor Ojczyzna'], [12, 'pX4', 'Złoty łańcuch'], [14, 'pN7', 'Nadruk Nie mam wahy'], [16, 'pN8', 'Nadruk Laweta u Bulka'], [18, 'pP5', 'Złote spodnie'], [20, 'pT8', 'Złota góra']],
  // umiejętności, każda do 5: [nazwa, opis, zmiana na punkt]
  UM: [['Król driftu', v => `+${v}% kasy za drift`, .06], ['Gadane', v => `−${v}% mandatu`, .06], ['Lekka noga', v => `−${v}% spalania`, .05], ['Twarda blacha', v => `−${v}% uszkodzeń`, .06]],
  // części: [nazwa, opis, premie stopni, poziomy, ceny]
  CZ: [['Turbo i wydech', v => `+${v}% mocy`, [.03, .06, .10], [3, 8, 14], [4000, 12000, 30000]], ['Lepsza guma', v => `+${v}% przyczepności`, [.02, .04, .06], [4, 9, 15], [3000, 10000, 25000]], ['Hamulce', v => `+${v}% hamowania`, [.10, .20, .30], [2, 7, 12], [2000, 6000, 15000]], ['Chłodnica', v => `+${v}% chłodzenia`, [.15, .30, .50], [2, 6, 11], [1500, 5000, 12000]]],
  // ---------- stan
  clean(d) { const n = (v, m) => Number.isInteger(v) ? clamp(v, 0, m) : 0, l = (a, m) => Array.from({ length: 4 }, (_, i) => n(a?.[i], m)); return { x: Math.round(clamp(Number.isFinite(d?.x) ? d.x : 0, 0, 1e7) * 100) / 100, r: Math.max(n(d?.r, this.MAX), 1), u: l(d?.u, 5), c: l(d?.c, 3), on: d?.on === 0 ? 0 : 1 }; },
  pack() { return { x: this.x, r: this.r, u: [...this.u], c: [...this.c], on: this.on }; }, load() { Object.assign(this, this.clean(store('poziom' + Top.SUF))); this.last = this.lvl; this.trim(); this.apply(); this.draw(); }, save() { store('poziom' + Top.SUF, this.pack()); },
  // XP z dwóch urządzeń się dodaje, jak kasa; konto sprzed poziomów nie zeruje tego, co wpadło tutaj
  mix(b, m, s) { const B = this.clean(b), M = this.clean(m), S = this.clean(s); if (!s) return M; const mx = k => M[k].map((v, i) => Math.max(v, S[k][i])); return this.clean({ x: S.x + M.x - B.x, r: Math.max(M.r, S.r), u: mx('u'), c: mx('c'), on: M.on !== B.on ? M.on : S.on }); },
  // skończone misje liczą się zawsze, także te sprzed poziomów
  get all() { return this.x + this.XP.misja * MISJE.filter(m => Story.st[m.id] >= m.steps.length).length; }, get lvl() { const x = this.all; let l = 1; while (l < this.MAX && x >= this.need(l + 1)) l++; return l; },
  get free() { return this.lvl - 1 - this.u.reduce((a, b) => a + b); }, trim() { for (let i = 3; i >= 0; i--) while (this.free < 0 && this.u[i]) this.u[i]--; },
  um(i) { return this.u[i] * this.UM[i][2]; }, cz(i) { return this.on && this.c[i] ? this.CZ[i][2][this.c[i] - 1] : 0; },
  apply() { me.mod = { tq: 1 + this.cz(0), mu: 1 + this.cz(1), brk: 1 + this.cz(2), cool: 1 + this.cz(3), dmg: 1 - this.um(3) }; },
  // ---------- zdobywanie
  init() { const b = this.box = document.createElement('div'); b.id = 'poz'; b.innerHTML = '<b></b><i><u></u></i><span></span>'; $('purse').append(b); this.load(); },
  gain(n) { if (!(n > 0)) return; if (Net.live && others.size) n *= this.TEAM; this.x = Math.round((this.x + n) * 100) / 100; this.save(); this.pop(n); }, drift(q) { this.gain(Math.min(q / this.PTS, this.MAXD)); },
  pop(n) { if (n < 1) return; const e = this.box.lastChild; e.textContent = '+' + Math.round(n) + ' XP'; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); },
  // co pół sekundy: nowy poziom, nagrody i pasek
  tick(dt) { if ((this.at += dt) < .5 || Story.cut) return; this.at = 0; const l = this.lvl; if (l !== this.last) { this.last = l; this.draw(); if (Net.live) Net.send({ t: 'cfg', c: pubCfg() }); } this.prizes(l); this.bar(l); },
  prizes(l) {
    for (const [n, q] of this.UB) if (n <= l) Szafa.add(q.slice(0, 2), +q.slice(2)); if (l <= this.r) { this.due = 0; return; } const now = performance.now(); this.due ||= now + this.WAIT; if (now < this.due) return; this.due = 0; /* najpierw komunikat o wypłacie, potem o poziomie */ let k = 0; for (let n = this.r + 1; n <= l; n++) k += 200 * n; const got = [zl(k), ...this.UB.filter(q => q[0] > this.r && q[0] <= l).map(q => q[2]), ...this.TYT.filter(q => q[0] > this.r && q[0] <= l).map(q => 'tytuł „' + q[1] + '”')]; this.r = l; this.save(); Story.gain(k); const t = `Poziom ${l}! Nagrody: ${got.join(', ')} i punkt umiejętności.`; UI.toast(t, 9000); UI.log(t, true); if (Snd.ac) Snd.gong(); this.draw();
  },
  part(l) { const a = this.need(l), b = this.need(l + 1); return l >= this.MAX ? 1 : clamp((this.all - a) / (b - a), 0, 1); }, bar(l) { const k = l + '|' + Math.round(this.part(l) * 100); if (this.bk === k) return; this.bk = k; this.box.firstChild.textContent = 'Poziom ' + l; this.box.children[1].firstChild.style.transform = `scaleX(${this.part(l)})`; },
  // ---------- menu
  draw() { if (Foot.sz === 'poziom' || Foot.sz === 'garaz') Szafa.draw(); },
  learn(i) { if (this.free < 1 || this.u[i] >= 5) return false; this.u[i]++; this.save(); this.apply(); this.draw(); return true; },
  buy(i) { const s = this.c[i], [n, , , L, C] = this.CZ[i]; if (s > 2 || this.lvl < L[s] || Story.cash < C[s]) return false; this.c[i]++; this.save(); Story.gain(-C[s]); this.apply(); this.draw(); UI.toast(`${n}, stopień ${s + 1}: zamontowane za ${zl(C[s])}.`, 4000); return true; },
  row(p, name, txt, btn, off, f) { const mk = (t, q, o) => { const e = Object.assign(document.createElement(t), o); q.append(e); return e; }, r = mk('div', p, { className: 'pzr' }), d = mk('div', r, {}); mk('b', d, { textContent: name }); mk('small', d, { textContent: txt }); if (btn) { const b = mk('button', r, { type: 'button', className: 'sec', textContent: btn, disabled: off }); b.setAttribute('aria-label', name + ': ' + btn); b.onclick = f; } return r; },
  menu(p) {
    const l = this.lvl, x = Math.floor(this.all), P = v => Math.round(v * 100), sm = t => { const e = document.createElement('small'); e.className = 'szi'; e.textContent = t; p.append(e); }, h = t => { const e = document.createElement('b'); e.className = 'pzh'; e.textContent = t; p.append(e); }; h(`Poziom ${l}` + (this.tyt(l) ? ', ' + this.tyt(l) : '')); sm(l < this.MAX ? `${x.toLocaleString('pl')} z ${this.need(l + 1).toLocaleString('pl')} XP do poziomu ${l + 1}. ` : `${x.toLocaleString('pl')} XP, wyżej się nie da. `); sm(`XP dostajesz za drift (1 za ${this.PTS} pkt, najwyżej ${this.MAXD} za jeden), zgubienie policji (${this.XP.ucieczka}), paczkę (${this.XP.szklo}), kurs z wiaty (${this.XP.jaranie}) i misję (${this.XP.misja}). Z kolegami w pokoju o 25% więcej, poza misjami.`);
    h('Umiejętności'); sm('Punkty do rozdania: ' + this.free); this.UM.forEach(([n, f, k], i) => this.row(p, `${n} ${this.u[i]}/5`, this.u[i] ? 'Teraz ' + f(P(this.um(i))) : 'Jeden punkt: ' + f(P(k)), this.u[i] < 5 ? 'Dodaj' : '', this.free < 1, () => this.learn(i)));
    h('Nagrody za poziomy'); const R = {}; for (const [n, , t] of this.UB) (R[n] ||= []).push(t); for (const [n, t] of this.TYT) (R[n] ||= []).push('Tytuł „' + t + '”'); this.CZ.forEach(q => q[3].forEach((n, s) => (R[n] ||= []).push(`${q[0]} ${s + 1} w Częściach`))); for (let n = 2; n <= this.MAX; n++) this.row(p, 'Poziom ' + n, [zl(200 * n), ...(R[n] || [])].join(', '), '').classList.toggle('ok', n <= l);
  },
  shop(p) {
    const P = v => Math.round(v * 100), l = this.lvl, e = document.createElement('small'); e.className = 'szi'; e.textContent = `Masz ${zl(Story.cash)}. Części działają w każdym Twoim aucie.`; p.append(e); this.CZ.forEach(([n, f, V, L, C], i) => { const s = this.c[i]; this.row(p, `${n} ${s}/3`, (s ? 'Masz ' + f(P(V[s - 1])) + '. ' : '') + (s < 3 ? 'Następny stopień: ' + f(P(V[s])) + '.' : ''), s > 2 ? '' : l < L[s] ? 'Od poziomu ' + L[s] : zl(C[s]), l < L[s] || Story.cash < C[s], () => this.buy(i)); });
    const f = document.createElement('label'); f.className = 'chk'; f.innerHTML = '<input type="checkbox"><span>Części zamontowane (odznacz, żeby jeździć serią)</span>'; f.firstChild.checked = !!this.on; f.firstChild.onchange = () => { this.on = f.firstChild.checked ? 1 : 0; this.save(); this.apply(); }; p.append(f);
  }
};
