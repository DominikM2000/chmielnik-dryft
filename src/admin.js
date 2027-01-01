// ADMIN: teleport kliknięciem na dużej mapie i nadawanie uprawnień innym kontom. O tym, kto jest adminem, decyduje serwer kont (kolumna admin).
// Pozycję auta liczy przeglądarka gracza, więc to wygoda dla ekipy, a nie zabezpieczenie przed kimś, kto grzebie w kodzie gry
const Admin = {
  get on() { return !!Konto.tok && Konto.admin; },
  // klik w kolegę: za jego auto; blisko drogi: na drogę; gdzie indziej: dokładnie w to miejsce, byle nie w dom ani drzewo
  tap(x, z, k) {
    if (!this.on || !playing || Story.cut || Gar.none) return false; const near = [...others.values()].filter(o => o.buf.length).map(o => [Math.hypot(o.car.x - x, o.car.z - z), o]).sort((a, b) => a[0] - b[0])[0], o = near && near[0] < 16 * k ? near[1] : null; let yaw = me.yaw; if (o) { const c = o.car; yaw = c.yaw; x = c.x - Math.cos(yaw) * 9; z = c.z + Math.sin(yaw) * 9; }
    const r = World.nearestRoad(x, z), d = Math.hypot(r.x - x, r.z - z), free = (a, b) => !World.hit(a, b, 1.8) && !World.inBld(a, b, 1.8); if (!free(x, z) || !o && d < Math.max(20, 10 * k)) { x = r.x; z = r.z; yaw = r.yaw; }
    Foot.off(); dropRope(); breakDrift(); me.place(x, z, yaw); me.tr = null; ghost = 3; const job = !!Paka.job; if (job) { Paka.job.tp = 1; Paka.save(); } /* paczka po teleporcie nie daje kasy ani XP */ if (!$('map').hidden) UI.map(); UI.toast((o ? 'Teleport do gracza ' + o.cfg.nick + '.' : 'Teleport.') + (job ? ' Za tę paczkę nie będzie kasy.' : ''), job ? 4500 : 2000); return true;
  },
  hint() { $('maph').hidden = !this.on; },
  // ---------- kto czeka na akceptację: konta, nowe urządzenia i ostrzeżenia o graniu naraz z dwóch sieci
  L: null, ile: 0,
  async check() { if (!Konto.tok || !Konto.admin) return; try { const o = await Konto.ask({ op: 'lista', tok: Konto.tok }), n = o.konta.length + o.telefony.length, s = JSON.stringify(o); if (n > this.ile) UI.toast(n === 1 ? 'Ktoś czeka na Twoją akceptację. Zajrzyj do menu.' : `Na akceptację czeka: ${n}. Zajrzyj do menu.`, 6000); this.ile = n; if (s !== JSON.stringify(this.L)) { this.L = o; Konto.draw(); } } catch { /* starszy serwer albo brak sieci: lista przyjdzie za minutę */ } },
  async zgoda(r, co, on, zamiast) { try { await Konto.ask({ op: 'akceptuj', tok: Konto.tok, mail: r.mail, co, cel: r.dev, on, zamiast }); } catch (e) { if (e.code !== 'brak') UI.toast(e.code === 'komplet' ? 'To konto ma już komplet urządzeń.' : Konto.KOM[e.code] || 'Nie udało się. Spróbuj za chwilę.'); } await this.check(); },
  czekaja(b, mk) {
    const o = this.L; if (!o || !(o.konta.length + o.telefony.length + o.razem.length)) return; const d = mk('div', b, { className: 'cz' }), kto = r => (r.nick ? r.nick + ', ' : '') + r.mail;
    const row = (r, co, t) => { const q = mk('div', d); mk('b', q, { textContent: kto(r) }); mk('small', q, { textContent: t }); const ma = co === 'telefon' ? (o.ma || []).filter(m => m.mail === r.mail) : [], pelne = ma.length >= (o.max || 2), Y = mk('button', q, { type: 'button', textContent: pelne ? 'Zamień' : 'Akceptuj' }), N = mk('button', q, { type: 'button', textContent: 'Odrzuć' }); let pewny = false; Y.onclick = () => { if (pelne) { if (q.querySelector('.zam')) return; /* komplet: admin wskazuje, które urządzenie wypada */ const z = mk('div', q, { className: 'zam' }); mk('small', z, { textContent: 'Komplet urządzeń. Które usunąć?' }); for (const m of ma) mk('button', z, { type: 'button', textContent: (m.opis || 'Urządzenie') + (m.t ? ', ostatnio ' + new Date(m.t).toLocaleDateString('pl-PL') : '') }).onclick = () => { for (const b of q.querySelectorAll('button')) b.disabled = true; this.zgoda(r, co, true, m.dev); }; return; } Y.disabled = N.disabled = true; this.zgoda(r, co, true); }; N.onclick = () => { if (!pewny) { pewny = true; N.textContent = 'Na pewno?'; return; } Y.disabled = N.disabled = true; this.zgoda(r, co, false); }; };
    for (const r of o.konta) row(r, 'konto', 'Nowe konto' + (r.opis ? ', ' + r.opis : '')); for (const r of o.telefony) row(r, 'telefon', `Nowe urządzenie${r.opis ? ': ' + r.opis : ''}, ${r.znana ? 'sieć znana z tego konta' : 'inna sieć niż zwykle'}`);
    for (const r of o.razem) { const q = mk('div', d); mk('b', q, { textContent: kto(r) }); mk('small', q, { textContent: `Możliwe pożyczanie konta: grano naraz z dwóch sieci (${r.n}×)` }); }
  },
  // ---------- w ramce konta w menu
  open: false,
  menu(b, mk) {
    this.czekaja(b, mk);
    if (!this.open) { const q = mk('button', b, { type: 'button', className: 'adm', textContent: 'Uprawnienia admina' }); q.onclick = () => { this.open = true; Konto.draw(); b.querySelector('input').focus(); }; return; }
    const f = mk('form', b), i = mk('input', f, { type: 'text', inputMode: 'email', placeholder: 'E-mail konta', maxLength: 80, autocomplete: 'off' }); i.setAttribute('aria-label', 'E-mail konta'); i.autocapitalize = 'off'; i.spellcheck = false; const Y = mk('button', f, { type: 'submit', textContent: 'Nadaj' }), N = mk('button', f, { type: 'button', textContent: 'Zabierz' }), h = mk('input', f, { type: 'text', placeholder: 'Nowe hasło dla gracza', maxLength: 100, autocomplete: 'off' }), H = mk('button', f, { type: 'button', textContent: 'Ustaw hasło' }), X = mk('button', f, { type: 'button', textContent: 'Zamknij' }), m = mk('p', f, { role: 'alert' }); h.setAttribute('aria-label', 'Nowe hasło dla gracza'); h.autocapitalize = 'off'; h.spellcheck = false;
    const go = async on => { for (const q of [Y, N, H, X]) q.disabled = true; m.textContent = 'Chwila…'; m.textContent = on === 'haslo' ? await this.pass(i.value, h.value) : await this.give(i.value, on); for (const q of [Y, N, H, X]) q.disabled = false; }; H.onclick = () => go('haslo'); f.onsubmit = e => { e.preventDefault(); go(true); }; N.onclick = () => go(false); X.onclick = () => { this.open = false; b.replaceChildren(); Konto.draw(); };
  },
  // nowe hasło dla kogoś, kto zapomniał starego: na serwer leci tylko klucz wyliczony z hasła, jak przy logowaniu
  async pass(mail, pass) {
    mail = mail.trim().toLowerCase(); if (!/^[^\s@]+@[^\s@]+$/.test(mail)) return Konto.KOM.mail; if (pass.length < 4) return 'Hasło musi mieć co najmniej 4 znaki.'; if (!crypto.subtle) return 'To działa tylko na stronie z https.';
    try { const o = await Konto.ask({ op: 'haslo', tok: Konto.tok, mail, key: await Konto.key(mail, pass) }); return 'Nowe hasło dla ' + o.mail + ' ustawione. Podaj je graczowi, wszędzie musi zalogować się od nowa.'; } catch (e) { return { brak: 'Nie ma konta na ten e-mail.', admin: 'Nie masz uprawnień admina.', chroniony: 'To konto admina. Najpierw zabierz mu uprawnienia.', op: 'Serwer kont nie zna jeszcze tej funkcji.' }[e.code] || Konto.KOM[e.code] || 'Serwer kont ma problem. Spróbuj za chwilę.'; }
  },
  async give(mail, on) { try { const o = await Konto.ask({ op: 'nadaj', tok: Konto.tok, mail, on }); return o.mail + (on ? ' jest adminem. Zadziała po odświeżeniu gry.' : ' nie jest już adminem.'); } catch (e) { return { brak: 'Nie ma konta na ten e-mail.', admin: 'Nie masz uprawnień admina.', sam: 'Sobie nie możesz zabrać uprawnień.' }[e.code] || Konto.KOM[e.code] || 'Serwer kont ma problem. Spróbuj za chwilę.'; } }
};
