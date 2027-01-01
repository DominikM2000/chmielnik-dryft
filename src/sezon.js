// SEZON: jednorazowy reset postępu u wszystkich. Podbicie N zeruje kasę, rekordy, misje, auta, ulepszenia, ciuchy, poziomy i mandaty.
// Zostaje konto, hasło, nick, wygląd (bez kupionych ciuchów), sterowanie i ustawienia. Serwer (SEZ w server/worker.js) odrzuca zapisy starszych
// wersji gry, a topki mają w nazwie numer sezonu (net.js, trasa.js), bo inaczej stare wyniki wróciłyby z otwartych kart i telefonów kolegów
const Sezon = {
  N: 2, nowy: false,
  KEYS: ['best', 'misje', 'pol', 'gosc', 'top', 'kasa', 'kasa2', 'trasy', 'waha', 'paka', 'wyz', 'poziom', 'epet'],
  // dane konta z poprzedniego sezonu: zostaje tylko to, kim jest gracz
  data(d) { return !d || d.sez >= this.N ? d : { sez: this.N, uid: d.uid || '', nick: d.nick || '', look: d.look || null, szafa: { m: [], z: [], c: 1 }, poz: {}, gar: { k: [], c: {} }, best: 0, kasa: 0, st: {}, waha: {}, paka: {}, wyz: {}, pol: {}, epet: {} }; },
  // postęp w pamięci przeglądarki; raz na urządzenie, zanim cokolwiek go wczyta
  local() {
    if (store('sezon') >= this.N) return; const old = !!store('cfg'); if (old) {
      for (const k of this.KEYS) for (const s of new Set(['', Top.SUF])) try { localStorage.removeItem('gruz.' + k + s); } catch { }
      try { sessionStorage.removeItem('back'); } catch { } store('garaz' + Top.SUF, { k: [], c: {} }); store('szafa' + Top.SUF, { m: [], z: [], c: 1 }); const q = store('konto'); if (q && q.mail) store('konto', { ...q, rev: -1, base: null, sent: null }); /* stan konta przyjdzie z serwera od zera */ this.nowy = true;
    } store('sezon', this.N);
  },
  hello() { if (this.nowy) setTimeout(() => UI.toast('Nowy sezon! Wszyscy zaczynają od zera: kasa, punkty, auta, ciuchy, poziomy i misje. Konto i nick zostają.', 9000), 1200); }
};
