// KONTA GRACZY: jeden adres, zapytania POST z JSON-em { op, ... }. Działa na Cloudflare Workers z bazą D1 (env.DB), a lokalnie przez dev.mjs.
// Hasło nigdy tu nie dociera: przeglądarka wysyła klucz wyliczony z hasła (PBKDF2), a w bazie leży dopiero jego skrót z losową solą
const hex = b => Array.from(new Uint8Array(b), v => v.toString(16).padStart(2, '0')).join(''), rnd = n => hex(crypto.getRandomValues(new Uint8Array(n)));
const sha = async s => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
const same = (a, b) => { let d = a.length ^ b.length; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return !d; };
const DAY = 864e5, WIN = 9e5, LIFE = 180 * DAY, MAXDATA = 8000;
class Err extends Error { constructor(code, status, more) { super(code); this.status = status; this.more = more; } }

// licznik prób w oknie 15 minut; liczy przed sprawdzeniem hasła, więc nie da się go obejść wieloma zapytaniami naraz
async function limit(db, key, max, now) {
  const k = await sha(key), r = await db.prepare('INSERT INTO proby (k, n, t) VALUES (?1, 1, ?2) ON CONFLICT (k) DO UPDATE SET n = CASE WHEN t < ?3 THEN 1 ELSE n + 1 END, t = CASE WHEN t < ?3 THEN ?2 ELSE t END RETURNING n').bind(k, now, now - WIN).first();
  if (r.n > max) throw new Err('limit', 429); return () => db.prepare('DELETE FROM proby WHERE k = ?1').bind(k).run();
}
const mailOf = v => { const m = String(v || '').trim().toLowerCase(); if (m.length > 80 || !/^[^\s@]+@[^\s@]+$/.test(m)) throw new Err('mail', 400); return m; };
const keyOf = v => { if (typeof v !== 'string' || !/^[0-9a-f]{64}$/.test(v)) throw new Err('klucz', 400); return v; };
const dataOf = v => { if (!v || typeof v !== 'object' || Array.isArray(v)) throw new Err('dane', 400); const s = JSON.stringify(v); if (s.length > MAXDATA) throw new Err('dane', 413); return s; };
// numer sezonu (src/sezon.js): po resecie postępu stara, jeszcze otwarta wersja gry nie może zapisać poprzednich pieniędzy
const SEZ = 2, sezOf = v => { if (!(v?.sez >= SEZ)) throw new Err('wersja', 426); return dataOf(v); };
const pidOf = v => typeof v === 'string' ? v.slice(0, 40) : '';
async function session(db, mail, now, dev) { const t = rnd(32); await db.prepare('INSERT INTO sesje (tok, mail, koniec, dev) VALUES (?1, ?2, ?3, ?4)').bind(await sha(t), mail, now + LIFE, dev).run(); return t; }
// stara wersja gry nie podaje urządzenia, więc musi się odświeżyć
const devOf = v => { if (!/^[0-9a-f]{12}$/.test(String(v || ''))) throw new Err('wersja', 426); return v; };
// Sieć gracza: skrót adresu IP liczony osobno dla każdego konta, samego adresu baza nie zna. IPv6 zmienia końcówkę co chwilę, więc liczy się pierwsza połowa.
// Telefon na LTE dostaje co chwilę inny adres, dlatego inna sieć niczego nie blokuje: konta pilnuje akceptacja urządzeń, a sieć jest podpowiedzią dla admina
const netOf = async (salt, ip) => (await sha(salt + '|siec|' + (ip.includes(':') ? ip.split(':').slice(0, 4).join(':') : ip))).slice(0, 12);
const RAZEM = 18e4, MAXDEV = 2, ILE = '(SELECT COUNT(*) FROM urzadzenia w WHERE w.mail = ?1 AND w.ok = 1)'; // konto gracza ma najwyżej tyle urządzeń; konto admina bez limitu
// nolog = od kiedy na tym urządzeniu raporty są wyłączone (0 = włączone). Sam fakt, bez żadnych danych z raportu
// Urządzenie na koncie: pierwsze wchodzi samo, każde następne czeka na admina. Admin wchodzi z każdego. Zwraca, na co czeka gracz: '' | 'konto' | 'telefon'
async function device(db, k, q, ip, now) {
  const dev = devOf(q.dev), net = await netOf(k.salt, ip), opis = String(q.opis || '').replace(/[<>&"'`]/g, '').slice(0, 40), zna = await db.prepare('SELECT ok, t, siec FROM urzadzenia WHERE mail = ?1 AND dev = ?2').bind(k.mail, dev).first();
  if (!zna) await limit(db, 'dev|' + k.mail, 10, now);
  // dwa urządzenia tego samego konta grają w tej samej chwili z dwóch różnych sieci: prawie na pewno to dwie osoby. Liczy raz na przerwę w grze, nie przy każdym zapisie
  const obok = await db.prepare("SELECT dev FROM urzadzenia WHERE mail = ?1 AND dev <> ?2 AND ok = 1 AND t > ?3 AND siec <> ?4").bind(k.mail, dev, now - RAZEM, net).first(), nowa = obok && (!zna || zna.t < now - RAZEM) ? 1 : 0;
  const r = await db.prepare('INSERT INTO urzadzenia (mail, dev, ok, opis, od, t, siec, nolog) SELECT ?1, ?2, CASE WHEN ?3 = 1 OR NOT EXISTS (SELECT 1 FROM urzadzenia WHERE mail = ?1) THEN 1 ELSE 0 END, ?4, ?5, ?5, ?6, CASE WHEN ?8 = 1 THEN ?5 ELSE 0 END WHERE true ON CONFLICT (mail, dev) DO UPDATE SET t = ?5, siec = ?6, opis = CASE WHEN ?4 = \'\' THEN opis ELSE ?4 END, ok = MAX(ok, ?3), razem = razem + ?7, nolog = CASE WHEN ?8 = 1 THEN CASE WHEN nolog > 0 THEN nolog ELSE ?5 END WHEN ?8 = 0 THEN 0 ELSE nolog END RETURNING ok').bind(k.mail, dev, k.admin || q.wolne ? 1 : 0, opis, now, net, nowa, q.nolog === 1 ? 1 : q.nolog === 0 ? 0 : -1).first();
  return q.wolne ? '' : !k.ok ? 'konto' : r.ok ? '' : 'telefon';
}
async function who(db, tok, now) { const r = typeof tok === 'string' && await db.prepare('SELECT k.mail, k.data, k.rev, k.pid, k.admin, k.salt, k.ok, s.dev FROM sesje s JOIN konta k ON k.mail = s.mail WHERE s.tok = ?1 AND s.koniec > ?2').bind(await sha(tok), now).first(); if (!r) throw new Err('sesja', 401); return r; }
// wejście do gry: ważna sesja z tego samego urządzenia i zgoda admina. Sesje sprzed akceptacji nie znają urządzenia, więc przypisują się do pierwszego, które się zgłosi
async function player(db, q, ip, now) {
  const u = await who(db, q.tok, now), dev = devOf(q.dev); if (!u.dev) { await db.prepare("UPDATE sesje SET dev = ?1 WHERE tok = ?2 AND dev = ''").bind(dev, await sha(q.tok)).run(); await db.prepare(`INSERT INTO urzadzenia (mail, dev, ok, od, t) SELECT ?1, ?2, ${ILE} < ${MAXDEV}, ?3, 0 WHERE true ON CONFLICT (mail, dev) DO NOTHING`).bind(u.mail, dev, now).run(); } else if (u.dev !== dev && !q.wolne) throw new Err('sesja', 401);
  const czeka = await device(db, u, q, ip, now); if (czeka) throw new Err('czeka', 403, { czeka }); return u;
}
const boss = async (db, q, now) => { const u = await who(db, q.tok, now); if (!u.admin) throw new Err('admin', 403); return u; };
const state = r => ({ mail: r.mail, rev: r.rev, pid: r.pid, admin: !!r.admin, data: JSON.parse(r.data) });

const OPS = {
  async nowe(db, q, ip, now) {
    const mail = mailOf(q.mail), key = keyOf(q.key), dev = devOf(q.dev), data = sezOf(q.data), pid = pidOf(q.pid), salt = rnd(16); await limit(db, 'nowe|' + ip, 10, now);
    const r = await db.prepare('INSERT INTO konta (mail, salt, hash, data, rev, pid, od, ok) VALUES (?1, ?2, ?3, ?4, 1, ?5, ?6, ?7) ON CONFLICT (mail) DO NOTHING RETURNING rev').bind(mail, salt, await sha(salt + key), data, pid, now, q.wolne ? 1 : 0).first(); if (!r) throw new Err('zajete', 409);
    await db.prepare('DELETE FROM urzadzenia WHERE mail = ?1').bind(mail).run(); const czeka = await device(db, { mail, salt, ok: 0 }, q, ip, now); return { tok: await session(db, mail, now, dev), mail, rev: 1, pid, data: JSON.parse(data), czeka };
  },
  async loguj(db, q, ip, now) {
    const mail = mailOf(q.mail), key = keyOf(q.key), dev = devOf(q.dev), ok = await limit(db, 'ip|' + ip + '|' + mail, 10, now); await limit(db, 'mail|' + mail, 60, now);
    const r = await db.prepare('SELECT * FROM konta WHERE mail = ?1').bind(mail).first(), h = await sha((r ? r.salt : 'brak') + key); if (!r || !same(h, r.hash)) throw new Err('haslo', 401);
    await ok(); await db.prepare('DELETE FROM sesje WHERE koniec < ?1').bind(now).run(); await db.prepare('DELETE FROM proby WHERE t < ?1').bind(now - DAY).run(); const czeka = await device(db, r, q, ip, now), tok = await session(db, mail, now, dev); return czeka ? { tok, mail, czeka } : { tok, ...state(r) };
  },
  async stan(db, q, ip, now) { return state(await player(db, q, ip, now)); },
  // zapis przechodzi tylko na wersję, którą gracz widział; inaczej dostaje świeży stan i sam dolicza swoje zarobki
  async zapisz(db, q, ip, now) {
    const u = await player(db, q, ip, now), r = await db.prepare('UPDATE konta SET data = ?1, pid = ?2, rev = rev + 1 WHERE mail = ?3 AND rev = ?4 RETURNING rev').bind(sezOf(q.data), pidOf(q.pid), u.mail, q.rev | 0).first();
    if (!r) throw new Err('stare', 409, state(await who(db, q.tok, now))); return { rev: r.rev };
  },
  // Jedno konto gra w jednym miejscu: wjazd do gry (start) zabiera jazdę poprzedniemu urządzeniu, a ono dowiaduje się o tym przy najbliższym zgłoszeniu
  async gram(db, q, ip, now) {
    const u = await player(db, q, ip, now), r = await db.prepare("UPDATE konta SET gra = ?1, grat = ?4, gdzie = ?5 WHERE mail = ?2 AND (?3 = 1 OR gra = '' OR gra = ?1) RETURNING gra").bind(q.dev, u.mail, q.start === true ? 1 : 0, now, ['online', 'solo', 'pokoj'].includes(q.gdzie) ? q.gdzie : '').first(); if (!r) throw new Err('naraz', 409); return {};
  },
  // kto teraz gra (zgłoszenie z ostatnich 30 s), bez pytającego. Same nicki, tylko dla zaakceptowanych kont
  async graja(db, q, ip, now) {
    const u = await who(db, q.tok, now); if (!u.ok) throw new Err('czeka', 403, { czeka: 'konto' });
    return { L: (await db.prepare("SELECT COALESCE(json_extract(data, '$.nick'), '') AS nick, gdzie FROM konta WHERE grat > ?1 AND mail <> ?2 AND ok = 1 ORDER BY nick LIMIT 30").bind(now - 3e4, u.mail).all()).results.map(r => [r.nick, r.gdzie]) };
  },
  // akceptacja przez admina: lista czekających kont i urządzeń oraz konta, na których ktoś grał naraz z dwóch sieci
  async lista(db, q, ip, now) {
    await boss(db, q, now); const nick = "COALESCE(json_extract(k.data, '$.nick'), '') AS nick", A = async s => (await db.prepare(s).all()).results;
    const ma = await A("SELECT u.mail, u.dev, u.opis, u.t FROM urzadzenia u WHERE u.ok = 1 AND EXISTS (SELECT 1 FROM urzadzenia w WHERE w.mail = u.mail AND w.ok = 0) ORDER BY u.t");
    return { max: MAXDEV, ma, konta: await A(`SELECT k.mail, ${nick}, k.od, COALESCE((SELECT opis FROM urzadzenia u WHERE u.mail = k.mail ORDER BY u.od LIMIT 1), '') AS opis FROM konta k WHERE k.ok = 0 ORDER BY k.od LIMIT 30`),
      telefony: await A(`SELECT u.mail, ${nick}, u.dev, u.opis, u.od, EXISTS (SELECT 1 FROM urzadzenia w WHERE w.mail = u.mail AND w.ok = 1 AND w.siec = u.siec) AS znana FROM urzadzenia u JOIN konta k ON k.mail = u.mail WHERE k.ok = 1 AND u.ok = 0 ORDER BY u.od LIMIT 30`),
      razem: await A(`SELECT u.mail, ${nick}, SUM(u.razem) AS n FROM urzadzenia u JOIN konta k ON k.mail = u.mail GROUP BY u.mail HAVING n > 0 ORDER BY n DESC LIMIT 10`),
      cisza: await A(`SELECT u.mail, ${nick}, u.opis, u.nolog AS od FROM urzadzenia u JOIN konta k ON k.mail = u.mail WHERE u.ok = 1 AND u.nolog > 0 ORDER BY u.nolog DESC LIMIT 30`) };
  },
  // zgoda albo odmowa. Odmowa kasuje tylko konto, które nigdy nie miało zgody; przy urządzeniu znika samo urządzenie i jego sesje
  async akceptuj(db, q, ip, now) {
    await boss(db, q, now); const mail = mailOf(q.mail), del = async (t, w = '', ...v) => db.prepare(`DELETE FROM ${t} WHERE mail = ?1${w}`).bind(mail, ...v).run();
    if (q.co === 'telefon') {
      // zamiast: urządzenie, które ustępuje miejsca nowemu, gdy konto ma już komplet
      const dev = devOf(q.cel), jest = await db.prepare('SELECT 1 AS n FROM urzadzenia WHERE mail = ?1 AND dev = ?2 AND ok = 0').bind(mail, dev).first(); if (!jest) throw new Err('brak', 404); if (q.on === true && q.zamiast) { const z = devOf(q.zamiast); await del('urzadzenia', ' AND dev = ?2 AND ok = 1', z); await del('sesje', ' AND dev = ?2', z); }
      const r = await db.prepare(q.on === true ? `UPDATE urzadzenia SET ok = 1 WHERE mail = ?1 AND dev = ?2 AND ok = 0 AND ${ILE} < ${MAXDEV} RETURNING dev` : 'DELETE FROM urzadzenia WHERE mail = ?1 AND dev = ?2 AND ok = 0 RETURNING dev').bind(mail, dev).first(); if (!r) throw new Err('komplet', 409); if (q.on !== true) await del('sesje', ' AND dev = ?2', dev); return { mail }; }
    const r = await db.prepare(q.on === true ? 'UPDATE konta SET ok = 1 WHERE mail = ?1 AND ok = 0 RETURNING mail' : 'DELETE FROM konta WHERE mail = ?1 AND ok = 0 RETURNING mail').bind(mail).first(); if (!r) throw new Err('brak', 404); if (q.on !== true) { await del('sesje'); await del('urzadzenia'); } return { mail };
  },
  // admin nadaje i zabiera uprawnienia innym kontom; pierwszego ustawia właściciel bazy: UPDATE konta SET admin = 1 WHERE mail = '...'
  async nadaj(db, q, ip, now) {
    const u = await who(db, q.tok, now), mail = mailOf(q.mail); if (!u.admin) throw new Err('admin', 403); if (mail === u.mail) throw new Err('sam', 400);
    const r = await db.prepare('UPDATE konta SET admin = ?1 WHERE mail = ?2 RETURNING mail').bind(q.on === true ? 1 : 0, mail).first(); if (!r) throw new Err('brak', 404); return { mail, admin: q.on === true };
  },
  // zapomniane hasło: admin ustawia nowe, starego nikt nie widzi. Stare sesje znikają, więc wejdzie tylko ten, kto zna nowe. Konta innego admina nie da się tak przejąć
  async haslo(db, q, ip, now) {
    const u = await who(db, q.tok, now), mail = mailOf(q.mail), key = keyOf(q.key); if (!u.admin) throw new Err('admin', 403); await limit(db, 'haslo|' + u.mail, 20, now); const k = await db.prepare('SELECT admin FROM konta WHERE mail = ?1').bind(mail).first(); if (!k) throw new Err('brak', 404); if (k.admin) throw new Err('chroniony', 403);
    const salt = rnd(16), r = await db.prepare('UPDATE konta SET salt = ?1, hash = ?2 WHERE mail = ?3 AND admin = 0 RETURNING mail').bind(salt, await sha(salt + key), mail).first(); if (!r) throw new Err('chroniony', 403); await db.prepare('DELETE FROM sesje WHERE mail = ?1').bind(mail).run(); await db.prepare('DELETE FROM proby WHERE k = ?1').bind(await sha('mail|' + mail)).run(); return { mail };
  },
  // raport z urządzenia; e-mail tylko z ważnej sesji, nigdy z treści zapytania: jeden wiersz na uruchomienie gry, nadpisywany co minutę, kasowany po 30 dniach
  async log(db, q, ip, now) {
    const id = String(q.id), dev = String(q.dev); if (!/^[0-9a-f]{16}$/.test(id) || !/^[0-9a-f]{12}$/.test(dev)) throw new Err('dane', 400); const data = dataOf(q.data); await limit(db, 'log|' + ip, 200, now); let mail = ''; if (q.tok) try { mail = (await who(db, q.tok, now)).mail; } catch (e) { if (!(e instanceof Err)) throw e; }
    await db.prepare('INSERT INTO logi (id, dev, od, t, data, mail) VALUES (?1, ?2, ?3, ?3, ?4, ?5) ON CONFLICT (id) DO UPDATE SET t = ?3, data = ?4, mail = ?5 WHERE dev = ?2').bind(id, dev, now, data, mail).run(); await db.prepare('DELETE FROM logi WHERE t < ?1').bind(now - 30 * DAY).run(); return {};
  },
  // WKURW PANA B.: ranking dnia (czas polski), najlepszy przejazd każdego konta. Nagrody za poprzednie dni odbiera się raz: najpierw wiersz
  // dostaje znacznik, potem kasa trafia na konto, a gra dostaje nową wersję konta przy następnym zapisie. E-maile nigdy stąd nie wychodzą
  async pan(db, q, ip, now) {
    const day = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Warsaw' }).format(now), rank = 'SELECT COUNT(*) AS n FROM pan WHERE dzien = ?1 AND (pkt > ?2 OR pkt = ?2 AND t < ?3)'; let u = null; if (q.tok) try { u = await player(db, q, ip, now); } catch (e) { if (!(e instanceof Err)) throw e; }
    if (u && Number.isInteger(q.pkt) && q.pkt > 0 && q.pkt <= 5e6) { await limit(db, 'pan|' + u.mail, 60, now); const nick = String(q.nick || 'Gracz').replace(/[<>&"'`]/g, '').trim().slice(0, 16) || 'Gracz'; await db.prepare('INSERT INTO pan (dzien, mail, nick, pkt, t) VALUES (?1, ?2, ?3, ?4, ?5) ON CONFLICT (dzien, mail) DO UPDATE SET nick = ?3, t = CASE WHEN ?4 > pkt THEN ?5 ELSE t END, pkt = MAX(pkt, ?4)').bind(day, u.mail, nick, q.pkt, now).run(); }
    const nagrody = []; if (u && q.pay === true) for (const r of (await db.prepare('SELECT dzien, pkt, t FROM pan WHERE mail = ?1 AND dzien < ?2 AND wziete = 0').bind(u.mail, day).all()).results) {
      const m = (await db.prepare(rank).bind(r.dzien, r.pkt, r.t).first()).n + 1, kwota = [5000, 2500, 1000][m - 1] || 0; if (!await db.prepare('UPDATE pan SET wziete = 1 WHERE dzien = ?1 AND mail = ?2 AND wziete = 0 RETURNING mail').bind(r.dzien, u.mail).first() || !kwota) continue;
      await db.prepare("UPDATE konta SET data = json_set(data, '$.kasa', ROUND(COALESCE(json_extract(data, '$.kasa'), 0) + ?1, 2)), rev = rev + 1 WHERE mail = ?2").bind(kwota, u.mail).run(); nagrody.push({ dzien: r.dzien, miejsce: m, kwota });
    }
    const L = (await db.prepare('SELECT nick, pkt, t, mail FROM pan WHERE dzien = ?1 ORDER BY pkt DESC, t LIMIT 10').bind(day).all()).results, my = u && await db.prepare('SELECT pkt, t FROM pan WHERE dzien = ?1 AND mail = ?2').bind(day, u.mail).first();
    return { dzien: day, top: L.map(r => [r.nick, r.pkt, u && r.mail === u.mail ? 1 : 0]), ja: my ? (await db.prepare(rank).bind(day, my.pkt, my.t).first()).n + 1 : 0, nagrody };
  },
  async wyloguj(db, q) { await db.prepare('DELETE FROM sesje WHERE tok = ?1').bind(await sha(String(q.tok))).run(); return {}; }
};

export default {
  async fetch(req, env) {
    const from = req.headers.get('Origin') || '', ok = (env.ORIGINS || '').split(',').some(o => o && (o === from || o.endsWith(':*') && from.startsWith(o.slice(0, -1))));
    const out = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', Vary: 'Origin', ...(ok ? { 'Access-Control-Allow-Origin': from } : {}) } });
    if (!ok) return out({ e: 'skad' }, 403); if (req.method !== 'POST') return out({ e: 'metoda' }, 405);
    try {
      const s = await req.text(); if (s.length > MAXDATA + 1000) throw new Err('dane', 413); let q; try { q = JSON.parse(s); } catch { throw new Err('dane', 400); }
      if (!q || !Object.hasOwn(OPS, q.op)) throw new Err('op', 400); q.wolne = env.OTWARTE === '1'; if (q.wolne && !q.dev) q.dev = '0'.repeat(12); /* awaryjnie i w testach: bez akceptacji i bez pilnowania urządzeń */ return out(await OPS[q.op](env.DB, q, req.headers.get('CF-Connecting-IP') || '', Date.now()));
    } catch (e) { if (e instanceof Err) return out({ e: e.message, ...e.more }, e.status); console.error(e); return out({ e: 'serwer' }, 500); }
  }
};
