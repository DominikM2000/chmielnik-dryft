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
  // ---------- w ramce konta w menu
  open: false,
  menu(b, mk) {
    if (!this.open) { const q = mk('button', b, { type: 'button', className: 'adm', textContent: 'Uprawnienia admina' }); q.onclick = () => { this.open = true; Konto.draw(); b.querySelector('input').focus(); }; return; }
    const f = mk('form', b), i = mk('input', f, { type: 'text', inputMode: 'email', placeholder: 'E-mail konta', maxLength: 80, autocomplete: 'off' }); i.setAttribute('aria-label', 'E-mail konta'); i.autocapitalize = 'off'; i.spellcheck = false; const Y = mk('button', f, { type: 'submit', textContent: 'Nadaj' }), N = mk('button', f, { type: 'button', textContent: 'Zabierz' }), X = mk('button', f, { type: 'button', textContent: 'Zamknij' }), m = mk('p', f, { role: 'alert' });
    const go = async on => { for (const q of [Y, N, X]) q.disabled = true; m.textContent = 'Chwila…'; m.textContent = await this.give(i.value, on); for (const q of [Y, N, X]) q.disabled = false; }; f.onsubmit = e => { e.preventDefault(); go(true); }; N.onclick = () => go(false); X.onclick = () => { this.open = false; b.replaceChildren(); Konto.draw(); };
  },
  async give(mail, on) { try { const o = await Konto.ask({ op: 'nadaj', tok: Konto.tok, mail, on }); return o.mail + (on ? ' jest adminem. Zadziała po odświeżeniu gry.' : ' nie jest już adminem.'); } catch (e) { return { brak: 'Nie ma konta na ten e-mail.', admin: 'Nie masz uprawnień admina.', sam: 'Sobie nie możesz zabrać uprawnień.' }[e.code] || Konto.KOM[e.code] || 'Serwer kont ma problem. Spróbuj za chwilę.'; } }
};
