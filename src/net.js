// SIEĆ: wspólny serwer dla wszystkich z linku. Gra łączy się z publicznymi serwerami wiadomości (MQTT przez WebSocket),
// więc nie ma założyciela, którego wyjście kończy grę, i działa też przez internet komórkowy.
// DZIENNIK POŁĄCZENIA: ostatnie 200 zdarzeń, tylko w pamięci tej karty, nigdzie nie wysyłany. Podgląd: NetLog.text() w konsoli,
// a z dopiskiem ?netlog w adresie wypisuje się na bieżąco
const NetLog = {
  L: [], t0: 0, live: /[?&]netlog\b/.test(location.search),
  start() { this.t0 = performance.now(); },
  add(ev, x = '') { const e = [Math.round(performance.now() - this.t0), ev, String(x)]; this.L.push(e); if (this.L.length > 200) this.L.shift(); if (this.live) console.info('[net]', ...e); },
  text() { return this.L.map(e => e[0] + ' ms  ' + e[1] + ' ' + e[2]).join('\n'); }
};
const Mq = {
  te: new TextEncoder(), td: new TextDecoder(),
  str(s) { const b = this.te.encode(s); return [b.length >> 8, b.length & 255, ...b]; },
  pack(h, b) { const l = []; let n = b.length; do { const q = n % 128; n = n / 128 | 0; l.push(n ? q | 128 : q); } while (n); return new Uint8Array([h, ...l, ...b]); },
  // jedno połączenie; samo wraca po zerwaniu
  open(url, o) {
    const host = new URL(url).host, m = { ok: false, want: true, wait: 400, w: null, last: 0 }; const go = () => {
      if (!m.want) return; clearTimeout(m.t); let w; try { w = m.w = new WebSocket(url, 'mqtt'); } catch { m.t = setTimeout(go, 5000); return; } w.binaryType = 'arraybuffer'; let buf = new Uint8Array(0); const dead = setTimeout(() => { if (!m.ok) w.close(); }, 9000);
      w.onopen = () => { NetLog.add('open', host); const id = this.str('cd' + Math.random().toString(36).slice(2, 14)); w.send(this.pack(16, [...this.str('MQTT'), 4, 6, 0, 60, ...id, ...this.str(o.topic), ...this.str(o.will)])); };
      w.onmessage = e => { m.last = performance.now(); const a = new Uint8Array(e.data), b = new Uint8Array(buf.length + a.length); b.set(buf); b.set(a, buf.length); let i = 0; while (i + 2 <= b.length) { let j = i + 1, n = 0, k = 1, q; do { if (j >= b.length) { n = -1; break; } q = b[j++]; n += (q & 127) * k; k *= 128; } while (q & 128); if (n < 0 || j + n > b.length) break; const h = b[i] >> 4; if (h === 2) { if (b[j + 1]) w.close(); else w.send(this.pack(130, [0, 1, ...this.str(o.topic), 0, ...RANKS.flatMap(r => [...this.str(r.TOPIC), 0])])); } else if (h === 9) { m.ok = true; m.wait = 400; NetLog.add('up', host); o.up(m); } else if (h === 3 && n < 6000) { const L = b[j] * 256 + b[j + 1]; { const x = this.td.decode(b.subarray(j + 2 + L, j + n)); const to = this.td.decode(b.subarray(j + 2, j + 2 + L)), r = RANKS.find(q => q.TOPIC === to); if (r) r.got(x); else o.msg(x); } } i = j + n; } buf = b.slice(i); };
      w.onclose = e => { clearTimeout(dead); if (m.w !== w) return; NetLog.add('close', host + ' ' + e.code); m.ok = false; if (m.want) { m.t = setTimeout(go, m.wait); m.wait = Math.min(m.wait * 2, 8000); } }; w.onerror = () => { }; };
    m.pub = s => { if (m.ok && m.w.readyState === 1 && m.w.bufferedAmount < 60000) m.w.send(this.pack(48, [...this.str(o.topic), ...this.te.encode(s)])); };
    // wiadomość, którą serwer pamięta i daje każdemu nowemu
    m.keep = (top, s) => { if (m.ok && m.w.readyState === 1) m.w.send(this.pack(49, [...this.str(top), ...this.te.encode(s)])); };
    m.ping = () => { if (m.ok && m.w.readyState === 1) m.w.send(this.pack(192, [])); };
    // po powrocie do karty: połączenie może być martwe, choć przeglądarka jeszcze o tym nie wie
    m.check = () => { if (!m.want) return; if (!m.w || m.w.readyState > 1) { m.wait = 400; go(); return; } const t = performance.now(); m.ping(); setTimeout(() => { if (m.want && m.last < t) { const w = m.w; m.w = null; m.ok = false; try { w.close(); } catch { } m.wait = 400; go(); } }, 2500); };
    m.close = () => { m.want = false; clearTimeout(m.t); if (m.w) m.w.close(); m.ok = false; }; go(); return m;
  }
};
// TOPKA: najlepsze pojedyncze drifty z całej gry (wszystkie pokoje). Listę pamiętają publiczne serwery i telefon każdego gracza,
// a przy spotkaniu listy się scalają, więc wynik zostaje po wyjściu gracza. Bez kont: to zabawa, nie zabezpieczony ranking
const Top = {
  // ?test: automatyczne testy; gra otwarta z dysku ma własną listę, żeby próby nie mieszały w prawdziwej
  SUF: /[?&]test\b/.test(location.search) ? '-test' : location.protocol === 'file:' || /^(localhost|127\.|192\.168\.)/.test(location.hostname) ? '-lokal' : '', NAME: 'top', TITLE: 'Top 3 pkt za drift', MAX: 1e7, WAIT: 50, UNIT: '', get TOPIC() { return 'chmielnik-dryft/g10/' + this.NAME + this.SUF; }, L: [], uid: '',
  setUid() { this.uid = store('uid') || ''; if (!/^[a-z0-9]{10}$/.test(this.uid)) store('uid', this.uid = Array.from(crypto.getRandomValues(new Uint8Array(10)), v => (v % 36).toString(36)).join('')); },
  init() { this.setUid(); this.L = []; this.merge(store(this.NAME + this.SUF)); if (this.my > 0) this.mine(this.my); }, get my() { return score.best; },
  // ten sam nick na telefonie i komputerze to jedna osoba: zostaje lepszy wynik
  key(n) { return n.trim().toLowerCase(); }, one(l) { const S = new Set(); return l.sort((p, q) => q[2] - p[2] || (p[0] < q[0] ? -1 : 1)).filter(e => { const k = this.key(e[1]); return !S.has(k) && S.add(k); }).slice(0, 10); },
  // zwraca true, gdy lista się zmieniła
  merge(a) {
    if (!Array.isArray(a)) return false; const M = new Map(this.L.map(e => [e[0], e])), old = JSON.stringify(this.L);
    for (const e of a.slice(0, 10)) { if (!Array.isArray(e) || !/^[a-z0-9]{10}$/.test(e[0]) || !Number.isInteger(e[2]) || e[2] < 1 || e[2] > this.MAX) continue; const n = clean(e[1], 16).trim() || 'Gracz', q = M.get(e[0]); if (!q || e[2] > q[2] || e[2] === q[2] && n > q[1]) M.set(e[0], [e[0], n, e[2]]); }
    this.L = this.one([...M.values()]); if (JSON.stringify(this.L) === old) return false; store(this.NAME + this.SUF, this.L); return true;
  },
  got(s) { let a; try { a = JSON.parse(s); } catch { return; } this.merge(a); if (Array.isArray(a) && JSON.stringify(this.one(a.filter(e => Array.isArray(e) && typeof e[1] === 'string'))) !== JSON.stringify(this.L)) this.later(600 + Math.random() * 2000); },
  later(ms) { if (this.t) return; this.t = setTimeout(() => { this.t = 0; if (this.L.length) for (const m of Net.srv) m.keep(this.TOPIC, JSON.stringify(this.L)); }, ms); },
  // mój nowy rekord; zwraca miejsce (1–3) albo 0
  mine(s) { if (this.merge([[this.uid, cfg.nick || 'Gracz', Math.min(this.MAX, Math.round(s))]])) this.later(this.WAIT); const i = this.L.findIndex(e => this.me(e)); return i < 3 ? i + 1 : 0; },
  me(e) { return e[0] === this.uid || !!cfg.nick && this.key(e[1]) === this.key(cfg.nick); },
  draw(el) {
    const R = this.L.filter(e => e[2] > 0).slice(0, 3).map((e, i) => [i + 1, e[1], e[2], this.me(e)]); if (this.my > 0 && !R.some(r => r[3])) R.push(['', cfg.nick || 'Ty', this.my, true]); const k = JSON.stringify(R); if (k === this.k) return; this.k = k;
    const h = document.createElement('small'); h.textContent = this.TITLE; const none = document.createElement('small'); none.textContent = 'Jeszcze nikt. Bądź pierwszy!';
    el.replaceChildren(h, ...(R.length ? R.map(r => { const d = document.createElement('div'); if (r[3]) d.className = 'me'; for (const [t, x] of [['b', r[0]], ['span', r[1]], ['em', r[2].toLocaleString('pl') + this.UNIT]]) { const n = document.createElement(t); n.textContent = x; d.append(n); } return d; }) : [none]));
  }
};
// ranking gotówki pokazuje stan bieżący, bo kasę się też wydaje: wpis ma datę i wygrywa nowszy, a nie wyższy. Ten sam nick na dwóch urządzeniach: też nowszy
const Rich = Object.assign(Object.create(Top), {
  NAME: 'kasa2', TITLE: 'Top 3 gotówki', MAX: 1e9, WAIT: 5000, UNIT: ' zł', N: 40,
  init() { this.L = []; this.merge(store(this.NAME + this.SUF)); const c = Math.round(Story.cash), e = this.L.find(q => q[0] === Top.uid); if (e ? e[2] !== c : c) this.mine(c); },
  merge(a) {
    if (!Array.isArray(a)) return false; const M = new Map(this.L.map(e => [e[0], e])), old = JSON.stringify(this.L), max = Date.now() + 6e5;
    for (const e of a.slice(0, this.N)) { if (!Array.isArray(e) || !/^[a-z0-9]{10}$/.test(e[0]) || !Number.isInteger(e[2]) || Math.abs(e[2]) > this.MAX) continue; const t = Number.isInteger(e[3]) && e[3] > 0 ? Math.min(e[3], max) : 0, n = clean(e[1], 16).trim() || 'Gracz', q = M.get(e[0]); if (!q || t > q[3] || t === q[3] && (e[2] > q[2] || e[2] === q[2] && n > q[1])) M.set(e[0], [e[0], n, e[2], t]); }
    this.L = this.one([...M.values()]); if (JSON.stringify(this.L) === old) return false; store(this.NAME + this.SUF, this.L); return true;
  },
  one(l) { const S = new Set(); return l.sort((p, q) => (q[3] || 0) - (p[3] || 0) || q[2] - p[2] || (p[0] < q[0] ? -1 : 1)).filter(e => { const k = this.key(e[1]); return !S.has(k) && S.add(k); }).slice(0, this.N).sort((p, q) => q[2] - p[2] || (p[0] < q[0] ? -1 : 1)); },
  mine(s) { if (this.merge([[Top.uid, cfg.nick || 'Gracz', Math.round(s), Date.now()]])) this.later(this.WAIT); }, me(e) { return e[0] === Top.uid || !!cfg.nick && this.key(e[1]) === this.key(cfg.nick); }
}); Object.defineProperty(Rich, 'my', { get: () => Math.round(Story.cash) });
// lista z wersji 44 i 45 (bez dat): tylko do odczytu, żeby nikt nie zniknął z rankingu
const RichOld = { get TOPIC() { return 'chmielnik-dryft/g10/kasa' + Top.SUF; }, init() { }, later() { }, got(s) { let a; try { a = JSON.parse(s); } catch { return; } if (Array.isArray(a) && Rich.merge(a.map(e => Array.isArray(e) ? e.slice(0, 3) : e))) Rich.later(Rich.WAIT); } };
const RANKS = [Top, Rich, RichOld];
const Net = {
  id: null, live: false, code: '', on: {}, peers: new Map(), srv: [], t0: 0, seen: new Set(), PUB: 'SERWER', MAX: 12,
  URL: ['wss://broker.hivemq.com:8884/mqtt', 'wss://broker.emqx.io:8084/mqtt'], PRE: 'chmielnik-dryft/g10/', FAST: { s: 1, pg: 1, po: 1, vc: 1, cp: 1 },
  mk() { return Array.from(crypto.getRandomValues(new Uint8Array(5)), v => 'ABCDEFGHJKLMNPRSTUWXYZ23456789'[v % 29]).join(''); },
  get up() { return this.srv.some(m => m.ok); }, get age() { return Math.round((performance.now() - this.t0) / 1000); },
  // porę i nawierzchnię ustawia ten, kto jest najdłużej
  oldest() { let id = this.id, b = this.t0; for (const [k, p] of this.peers) if (p.born < b - 400 || (Math.abs(p.born - b) <= 400 && k < id)) { id = k; b = p.born; } return id; },
  get host() { return this.live && this.oldest() === this.id; },
  // wspólny serwer: pierwszy pokój, w którym jest miejsce
  async lobby() { for (let i = 1; i < 9; i++) { await this.join(this.PUB + (i > 1 ? '-' + i : '')); await new Promise(r => setTimeout(r, 900)); if (this.peers.size < this.MAX) break; this.close(); } return this.code; },
  create() { return this.join(this.mk()); },
  join(code) {
    this.close(); NetLog.start(); NetLog.add('join'); this.id = Array.from(crypto.getRandomValues(new Uint8Array(8)), v => 'abcdefghijklmnopqrstuvwxyz234567'[v & 31]).join(''); this.t0 = performance.now(); const topic = this.PRE + code, will = JSON.stringify({ t: 'bye', from: this.id, w: 1 });
    return new Promise((ok, no) => { const t = setTimeout(() => { this.close(); no(Error('Serwer gry nie odpowiada. Sprawdź internet i spróbuj jeszcze raz.')); }, 14000);
      this.srv = this.URL.map(u => Mq.open(u, { topic, will, msg: s => this.got(s), up: () => { if (!this.live) { clearTimeout(t); this.live = true; this.code = code; ok(code); } else this.hello(); for (const r of RANKS) r.later(4000); } })); });
  },
  hello() { if (typeof pubCfg !== 'function') return; this.send({ t: 'cfg', c: pubCfg(), a: this.age }); this.send({ t: 'who' }); },
  // zdarzenia (czat, uderzenia, lina) idą oboma serwerami, a odbiorca bierze je raz; pozycja i głos jednym,
  // który działa u wszystkich (każdy podaje swoje w sv), a gdy takiego nie ma, też oboma
  get mask() { return this.srv.reduce((a, m, i) => a | (m.ok ? 1 << i : 0), 0); },
  send(d) { if (!this.live) return; d.from = this.id; const my = this.mask; let one = 0; if (this.FAST[d.t]) { one = my; for (const p of this.peers.values()) one &= p.sv ?? 3; } else d.sv = my; if (!one) d.n = Math.random().toString(36).slice(2, 10); const s = JSON.stringify(d); if (one) this.srv[one & 1 ? 0 : 1].pub(s); else for (const m of this.srv) m.pub(s); },
  got(s) {
    let d; try { d = JSON.parse(s); } catch { return; } if (!this.live || !d || typeof d !== 'object' || typeof d.from !== 'string' || !/^[a-z2-7]{8}$/.test(d.from) || d.from === this.id) return; const now = performance.now(); let p = this.peers.get(d.from);
    if (d.t === 'bye') { if (p && (!d.w || now - p.seen > 1200)) { this.peers.delete(d.from); this.on.bye(d); } return; }
    if (!p) { if (this.peers.size > 40) return; this.peers.set(d.from, p = { seen: now, born: now, q: 60 }); NetLog.add('peer', d.from + ' ' + d.t); } p.q = Math.min(60, p.q + (now - p.seen) * .045); if (p.q < 1) return; p.q--; p.seen = now; if (d.t === 'cfg' && Number.isFinite(d.a)) p.born = Math.min(now, now - d.a * 1000);
    if (d.sv > 0 && d.sv < 4) p.sv = d.sv | 0; if (d.n) { const k = d.from + d.n; if (this.seen.has(k)) return; this.seen.add(k); if (this.seen.size > 1500) this.seen.delete(this.seen.values().next().value); } const f = this.on[d.t]; if (f) f(d);
  },
  // co sekundę: kto zamilkł, ten wypada. Gdy to nasza gra się przycięła, wiadomości czekają w kolejce, więc ten czas się nie liczy
  sweep() { const now = performance.now(), gap = now - (this.sw || now); this.sw = now; if (gap > 2500) for (const p of this.peers.values()) p.seen = Math.min(now, p.seen + gap); for (const [id, p] of this.peers) if (now - p.seen > 9000) { this.peers.delete(id); NetLog.add('silent', id); this.on.bye({ from: id }); } },
  close() { if (this.live) this.send({ t: 'bye' }); const s = this.srv; this.srv = []; setTimeout(() => s.forEach(m => m.close()), 60); s.forEach(m => m.want = false); this.live = false; this.peers.clear(); this.code = ''; }
};
setInterval(() => { for (const m of Net.srv) m.ping(); }, 25000); setInterval(() => { if (!Net.live) return; if (Net.mask && Net.mask !== Net.sm) { Net.sm = Net.mask; Net.send({ t: 'sv' }); } if (!document.hidden) Net.sweep(); }, 1000);
document.addEventListener('visibilitychange', () => { if (!document.hidden && Net.live) { const n = performance.now(); for (const p of Net.peers.values()) p.seen = Math.max(p.seen, n - 4000); for (const m of Net.srv) m.check(); Net.hello(); } });
addEventListener('pagehide', () => { if (Net.live) Net.send({ t: 'bye' }); }); addEventListener('pageshow', e => { if (e.persisted && Net.live) for (const m of Net.srv) m.check(); });
// stara wersja z pamięci przeglądarki nie zobaczy graczy z nowej, więc odświeża się sama
if (location.protocol === 'https:') (async () => { try { const my = document.querySelector('script[src*="net.js"]').src.split('v=')[1], h = await (await fetch(location.pathname + '?t=' + Date.now(), { cache: 'no-store' })).text(), v = (h.match(/net\.js\?v=(\d+)/) || [])[1]; if (v && +v > +my && !location.search.includes('u=' + v)) location.replace(location.pathname + '?u=' + v + location.hash); } catch { } })();
