// KONTO: e-mail i hasło (mogą być zmyślone), a na nim kasa, misje, rekord, paliwo, paczki, mandaty i rangi. Bez konta się nie gra: nowe konto i każde następne
// urządzenie czeka na zgodę admina (czeka = 'konto' | 'telefon'). Bez adresu serwera kont (lokalnie, w testach) gra działa bez konta.
// Gra zawsze czyta i zapisuje localStorage; konto tylko dosyła zmiany na serwer i dolicza to, co wpadło na innym urządzeniu
const Konto = {
  // adres serwera; pusty = menu nie wspomina o kontach. Lokalnie i w testach adres z gruz.api
  URL: 'https://chmielnik-konta.chmielnik-dryft.workers.dev', API: '', mail: '', tok: '', rev: 0, base: null, sent: null, busy: false, form: false, admin: false, czeka: '',
  KOM: { zajete: 'Na ten e-mail jest już konto. Zaloguj się albo wpisz inny.', haslo: 'Zły e-mail albo hasło.', mail: 'E-mail musi mieć małpę, np. 1@test.pl.', limit: 'Za dużo prób. Spróbuj za 15 minut.', siec: 'Nie ma połączenia z serwerem kont. Spróbuj za chwilę.', sesja: 'Zaloguj się jeszcze raz.', wersja: 'Wyszła nowa wersja gry. Odśwież stronę.' },
  init() {
    if (!(this.API = Top.SUF ? store('api') || '' : this.URL)) return; const s = store('konto') || {}; if (typeof s.mail === 'string') Object.assign(this, { mail: s.mail, tok: s.tok || '', rev: s.rev | 0, base: s.base || null, sent: s.sent || null, admin: s.admin === true });
    this.czeka = s.czeka || ''; const b = this.box = document.createElement('div'); b.id = 'konto'; $('side').querySelector('h1').after(b); this.draw(); if (this.tok) this.pull();
    setInterval(() => this.tick(), 5000); for (const n of ['pagehide', 'visibilitychange']) addEventListener(n, () => { if (n === 'pagehide' || document.hidden) this.push(true); }); addEventListener('online', () => this.pull());
  },
  keep() { store('konto', { mail: this.mail, tok: this.tok, rev: this.rev, base: this.base, sent: this.sent, admin: this.admin, czeka: this.czeka }); },
  // ---------- bez konta i zgody admina nie ma jazdy
  get need() { return !!this.API && (!this.tok || !!this.czeka); },
  stop() { if (!this.need) return false; if (this.tok) { this.pull(); $('err').textContent = this.CZ[this.czeka]; } else { this.form = true; this.draw(); $('err').textContent = 'Zaloguj się albo załóż konto, żeby grać.'; this.box.querySelector('input')?.focus(); } this.box.scrollIntoView?.({ block: 'nearest' }); return true; },
  CZ: { konto: 'Konto czeka na akceptację admina. Gra sama sprawdza, czy już można grać.', telefon: 'To nowe urządzenie na Twoim koncie. Czeka na akceptację admina.' },
  // Jedno konto jeździ w jednym miejscu: przy wjeździe do gry i potem co 10 s. Gdy na konto wjechał ktoś inny, tutaj jest pauza. Brak sieci niczego nie przerywa
  async gram(start = false) { if (!this.tok || this.czeka) return; this.g = 0; try { await this.ask({ op: 'gram', tok: this.tok, start, gdzie: !Net.live ? 'solo' : Net.code.startsWith(Net.PUB) ? 'online' : 'pokoj' }); } catch (e) { if (e.code === 'naraz') this.zajete = true; } this.pauza(); },
  pauza() { if (!this.zajete || !playing || Story.cut) return; this.zajete = false; bankDrift(); UI.escape(); if (playing) UI.escape(); /* pierwsze mogło zamknąć tylko mapę */ if (Net.live) UI.leave(); this.push(); const t = 'Ktoś gra teraz na Twoim koncie na innym urządzeniu, więc tu masz pauzę.'; $('err').textContent = t; UI.toast(t, 8000); }, g: 0, zajete: false,
  // kto teraz gra: nad przyciskiem „Graj online”, odświeżane co 15 s, tylko gdy menu jest na ekranie. Bez odpowiedzi serwera linijka znika
  async kto() {
    if (!this.tok || this.czeka || playing || document.hidden) { if (!this.tok || this.czeka) $('kto').hidden = true; return; } this.ka = 0; let L; try { L = (await this.ask({ op: 'graja', tok: this.tok })).L; } catch { L = null; } const e = $('kto'); e.hidden = !Array.isArray(L); if (e.hidden) return;
    const G = (w, t) => { const n = L.filter(q => w.includes(q[1])).map(q => clean(q[0], 16).trim() || 'Gracz'); return n.length ? t + n.join(', ') : ''; }; e.textContent = [G(['online', ''], 'Online: '), G(['pokoj'], 'W pokoju: '), G(['solo'], 'Solo: ')].filter(Boolean).join(' • ') || 'Teraz nikt inny nie gra.';
  }, ka: 2,
  // ten sam numer urządzenia co w raportach (logi.js)
  get dev() { let d = store('dev'); if (!/^[0-9a-f]{12}$/.test(d || '')) store('dev', d = this.pid().slice(0, 12)); return d; },
  get opis() { const u = navigator.userAgent, m = /Android[^;)]*; ([^;)]+)/.exec(u)?.[1]; return (/iPhone/.test(u) ? 'iPhone' : /iPad/.test(u) || /Mac/.test(u) && navigator.maxTouchPoints > 1 ? 'iPad' : /Android/.test(u) ? 'Android ' + (m && m !== 'K' ? m : '') : /Windows/.test(u) ? 'Komputer Windows' : /Mac/.test(u) ? 'Mac' : 'Inne urządzenie').trim().slice(0, 40); },
  // ---------- postęp gracza
  now() { return { sez: Sezon.N, uid: Top.uid, nick: cfg.nick || '', look: Look.pack(), szafa: Szafa.pack(), poz: Lvl.pack(), gar: Gar.pack(), best: score.best, kasa: Story.cash, st: { ...Story.st }, waha: { f: Math.round(Fuel.f * 1000) / 1000, u: Fuel.used }, paka: { d: Paka.day, n: Paka.n, j: Paka.job }, wyz: Chal.pack(), pol: { ...Cop.pol }, epet: Epet.pack() }; },
  fresh() { return { sez: Sezon.N, uid: '', nick: '', best: 0, kasa: 0, st: {}, waha: null, paka: null, wyz: null, pol: {}, epet: {} }; },
  put(d) {
    d = d || {}; store('uid', d.uid || ''); Top.setUid(); store('best', score.best = clamp(Math.round(+d.best) || 0, 0, Top.MAX)); store('misje', { kasa: d.kasa, st: d.st }); store('waha' + Top.SUF, d.waha || {}); store('paka' + Top.SUF, d.paka || {}); store('wyz' + Top.SUF, d.wyz || {}); Story.load(); store('poziom' + Top.SUF, d.poz || {}); Lvl.load(); store('garaz' + Top.SUF, d.gar || {}); Gar.load(!!d.uid); Fuel.load(); Paka.load(); Chal.load(); Fuel.hud(); if (d.epet) Epet.set(d.epet); if (d.pol) Cop.setPol(d.pol); /* konto sprzed v55 nie zna mandatów: zostają te z urządzenia */
    store('szafa' + Top.SUF, d.szafa || {}); Szafa.load(d.look || null); if (d.look) { const o = JSON.stringify(Look.pack()); Look.set(d.look); Szafa.fit(); if (o !== JSON.stringify(Look.pack())) Foot.done(); } else Foot.done(); Szafa.draw();
    const n = clean(d.nick || '', 16); if (n !== cfg.nick) { cfg.nick = n; $('in-nick').value = n; save(); rebuild(); if (Net.live) Net.send({ t: 'cfg', c: pubCfg() }); } if (score.best) Top.mine(score.best); Rich.mine(Story.cash);
  },
  // to samo konto na dwóch urządzeniach: kasa z serwera plus to, co wpadło albo ubyło tutaj od ostatniego zapisu
  mix(b, m, s) {
    const pick = k => JSON.stringify(m[k]) !== JSON.stringify(b[k]) ? m[k] : s[k], st = { ...s.st }; for (const k in m.st) st[k] = Math.max(st[k] | 0, m.st[k] | 0); const p = { ...pick('paka') }; if (s.paka && b.paka && m.paka && m.paka.d === s.paka.d) p.n = b.paka.d === m.paka.d ? s.paka.n + m.paka.n - b.paka.n : s.paka.n + m.paka.n;
    return { uid: s.uid, nick: pick('nick'), look: pick('look'), szafa: Szafa.mix(b.szafa, m.szafa, s.szafa), poz: Lvl.mix(b.poz, m.poz, s.poz), gar: Gar.mix(b.gar, m.gar, s.gar), best: Math.max(s.best || 0, m.best), kasa: r2((s.kasa || 0) + m.kasa - (b.kasa || 0)), st, waha: { ...pick('waha'), u: s.waha?.u || m.waha.u ? 1 : 0 }, paka: p, wyz: this.mixWyz(b, m, s), pol: Cop.mix(b.pol, m.pol, s.pol), epet: Epet.mix(b.epet, m.epet, s.epet) };
  },
  // wyzwania dwóch urządzeń tego samego dnia: większy postęp i zrobione, jeśli gdziekolwiek zrobione
  mixWyz(b, m, s) { const t = Chal.today(), M = Chal.clean(m.wyz), S = Chal.clean(s.wyz); return M.d !== t ? S : S.d !== t ? M : { d: t, p: M.p.map((v, i) => Math.max(v, S.p[i])), g: M.g.map((v, i) => v || S.g[i]) }; },
  // stan z serwera po przerwie albo konflikcie
  meet(s) {
    s = { ...s, data: Sezon.data(s.data) }; if (this.sent && s.pid === this.sent.pid) this.base = this.sent.data; // mój poprzedni zapis doszedł, tylko odpowiedź zginęła
    else if (s.rev !== this.rev) { const d = this.base ? this.mix(this.base, this.now(), s.data) : s.data; this.put(d); this.base = s.data; }
    if (this.czeka) { this.czeka = ''; $('err').textContent = ''; UI.toast('Masz akceptację. Możesz jechać!', 5000); } this.rev = s.rev; this.sent = null; if ('admin' in s) this.admin = s.admin === true; this.keep();
  },
  // ---------- serwer
  async ask(q, keepalive = false) {
    const nl = cfg.nolog ? 1 : 0; q = { ...q, dev: this.dev, opis: this.opis, nolog: nl }; let r, o; try { r = await fetch(this.API, { method: 'POST', body: JSON.stringify(q), keepalive, signal: keepalive ? undefined : AbortSignal.timeout(12000) }); o = await r.json(); } catch { throw Object.assign(Error('siec'), { code: 'siec' }); }
    if (!r.ok) { if (o.e === 'sesja') { this.tok = this.czeka = ''; this.keep(); this.draw(); } if (o.e === 'czeka' && this.czeka !== o.czeka) { this.czeka = o.czeka; this.keep(); this.draw(); } throw Object.assign(Error(o.e), { code: o.e, o }); } if (q.op === 'stan' || q.op === 'gram') this.nl = nl; return o;
  },
  async key(mail, pass) { const E = new TextEncoder(), k = await crypto.subtle.importKey('raw', E.encode(pass), 'PBKDF2', false, ['deriveBits']), b = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: E.encode('chmielnik-dryft|' + mail), iterations: 300000 }, k, 256); return Array.from(new Uint8Array(b), v => v.toString(16).padStart(2, '0')).join(''); },
  pid() { return Array.from(crypto.getRandomValues(new Uint8Array(8)), v => v.toString(16).padStart(2, '0')).join(''); },
  get dirty() { return !!this.tok && !this.czeka && JSON.stringify(this.now()) !== JSON.stringify(this.base); },
  // paliwo ubywa cały czas, więc samo paliwo leci najwyżej raz na minutę
  tick() { this.pauza(); if (!this.tok || this.busy || Story.cut) return; if (!this.czeka && !this.lost && this.nl !== undefined && this.nl !== (cfg.nolog ? 1 : 0)) { this.pull(); return; } /* włączone albo wyłączone raporty: serwer dowiaduje się od razu */ if ((playing || Net.live) && !this.czeka && ++this.g > 1) this.gram(); if (!playing && ++this.ka > 2) this.kto(); if (this.admin && ++this.a > 11) { this.a = 0; Admin.check(); } if (this.czeka) { if (++this.w > 1) { this.w = 0; this.pull(); } return; } if (this.lost) { this.pull(); return; } const n = this.now(), b = this.base || {}; if (JSON.stringify({ ...n, waha: 0 }) !== JSON.stringify({ ...b, waha: 0 }) || ++this.w > 11 && this.dirty) this.push(); }, w: 0, a: 10,
  async pull() { if (!this.tok || this.busy || Story.cut) return; this.busy = true; try { this.meet(await this.ask({ op: 'stan', tok: this.tok })); this.lost = false; } catch (e) { this.lost = e.code !== 'sesja' && e.code !== 'czeka'; } this.busy = false; this.draw(); if (!this.lost) await this.push(); },
  async push(bye) {
    if (!this.dirty || (bye ? this.sent : this.busy || Story.cut)) return; this.busy = true; this.w = 0;
    for (let i = 0; i < 4; i++) {
      const data = this.now(), pid = this.pid(), rev = this.rev; if (this.sent && !bye) { try { this.meet(await this.ask({ op: 'stan', tok: this.tok })); } catch { this.lost = true; break; } if (!this.dirty) { this.lost = false; break; } continue; }
      if (this.sent) break; this.sent = { pid, data }; this.keep();
      try { const o = await this.ask({ op: 'zapisz', tok: this.tok, rev, pid, data }, bye); this.rev = o.rev; this.base = data; this.sent = null; this.keep(); this.lost = false; break; }
      catch (e) { if (e.code === 'stare') { this.meet(e.o); continue; } /* także własny zapis powtórzony przez przeglądarkę: meet pozna go po pid */ if (e.code !== 'siec') { this.sent = null; this.keep(); } this.lost = e.code !== 'sesja'; break; }
    }
    this.busy = false; this.draw();
  },
  // ---------- logowanie
  async enter(op, mail, pass) {
    mail = mail.trim().toLowerCase(); if (!/^[^\s@]+@[^\s@]+$/.test(mail) || mail.length > 80) return this.KOM.mail; if (pass.length < 4) return 'Hasło musi mieć co najmniej 4 znaki.'; if (!crypto.subtle) return 'Logowanie działa tylko na stronie z https.'; if (this.busy) return 'Chwila, trwa zapis. Spróbuj jeszcze raz.';
    this.busy = true; try {
      const key = await this.key(mail, pass), pid = this.pid(), data = this.now(), o = await this.ask(op === 'nowe' ? { op, mail, key, data, pid } : { op, mail, key }), back = this.mail === mail && this.base;
      this.czeka = ''; if (o.czeka === 'telefon') { if (!this.mail) store('gosc', data); if (!back) { this.base = this.sent = null; this.rev = 0; } } // dane konta przyjdą dopiero po zgodzie
      else if (op === 'nowe') { store('gosc', null); this.base = data; this.rev = o.rev; this.sent = null; } // postęp gościa przechodzi na nowe konto
      else if (back) { this.tok = o.tok; this.meet(o); } else { if (!this.mail) store('gosc', data); this.put(o.data = Sezon.data(o.data)); this.base = o.data; this.rev = o.rev; this.sent = null; }
      this.mail = mail; this.tok = o.tok; this.admin = o.admin === true; this.czeka = o.czeka || ''; this.a = 10; this.lost = this.form = false; $('err').textContent = ''; this.keep(); Szafa.draw(); return '';
    } catch (e) { return this.KOM[e.code] || 'Serwer kont ma problem. Spróbuj za chwilę.'; } finally { this.busy = false; this.draw(); }
  },
  async leave() {
    if (this.busy) return 'Chwila, trwa zapis. Spróbuj jeszcze raz.'; if (this.tok) { bankDrift(); await this.push(); if (this.dirty) return 'Nie mogę zapisać wyników na koncie, więc nie wylogowuję. Sprawdź internet.'; this.ask({ op: 'wyloguj', tok: this.tok }).catch(() => { }); }
    this.mail = this.tok = this.czeka = ''; this.admin = Admin.open = false; this.base = this.sent = null; this.rev = 0; this.lost = this.form = false; store('konto', null); this.put({ ...this.fresh(), ...store('gosc') }); store('gosc', null); this.draw(); return '';
  },
  // ---------- menu
  draw() {
    const b = this.box; if (!b) return; if (!this.tok || this.czeka) { $('kto').hidden = true; this.ka = 2; } const old = b.querySelector('form'); if ((this.form || this.tok && Admin.open && this.admin) && old) return; b.replaceChildren(); const mk = (t, p, o = {}) => { const e = Object.assign(document.createElement(t), o); p.append(e); return e; };
    if (this.tok) { mk('span', b, { textContent: this.mail + (this.admin ? ' (admin)' : '') }); mk('small', b, { textContent: this.czeka ? this.CZ[this.czeka] : this.lost ? 'Brak połączenia, wyniki czekają na zapis' : 'Wyniki zapisane na koncie' }); const q = mk('button', b, { type: 'button', textContent: 'Wyloguj' }); q.onclick = async () => { q.disabled = true; $('err').textContent = await this.leave(); q.disabled = false; }; if (this.admin) Admin.menu(b, mk); return; }
    if (!this.form) { mk('span', b, { textContent: this.mail ? 'Zaloguj się jeszcze raz' : 'Załóż konto, żeby grać' }); mk('small', b, { textContent: this.mail || 'Nowe konto akceptuje admin' }); mk('button', b, { type: 'button', textContent: 'Zaloguj się' }).onclick = () => { this.form = true; this.draw(); b.querySelector('input').focus(); }; return; }
    const f = mk('form', b), i = mk('input', f, { type: 'text', inputMode: 'email', name: 'username', autocomplete: 'username', placeholder: 'E-mail, np. 1@test.pl', maxLength: 80, value: this.mail }), p = mk('input', f, { type: 'password', name: 'password', autocomplete: 'current-password', placeholder: 'Hasło', maxLength: 100 }); i.setAttribute('aria-label', 'E-mail'); i.autocapitalize = 'off'; i.spellcheck = false; p.setAttribute('aria-label', 'Hasło');
    const L = mk('button', f, { type: 'submit', textContent: 'Zaloguj' }), N = mk('button', f, { type: 'button', textContent: 'Załóż konto' }), x = mk('button', f, { type: 'button', textContent: 'Anuluj' }), m = mk('p', f, { role: 'alert' }); mk('small', f, { textContent: 'E-mail może być zmyślony. Zapamiętaj hasło, bo nikt go nie podejrzy (admin może tylko ustawić nowe), i nie podawaj hasła do prawdziwej poczty.' });
    const go = async op => { for (const q of [L, N, x]) q.disabled = true; m.textContent = 'Chwila…'; const t = await this.enter(op, i.value, p.value); m.textContent = t; for (const q of [L, N, x]) q.disabled = false; if (!t) UI.toast(this.czeka ? this.CZ[this.czeka] : op === 'nowe' ? 'Konto założone. Wyniki będą się na nim zapisywać.' : 'Zalogowano. Wczytałem Twoje wyniki.', 4000); }; f.onsubmit = e => { e.preventDefault(); go('loguj'); }; N.onclick = () => go('nowe'); x.onclick = () => { this.form = false; b.replaceChildren(); this.draw(); };
  }
};
