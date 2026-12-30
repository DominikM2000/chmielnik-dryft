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
const pidOf = v => typeof v === 'string' ? v.slice(0, 40) : '';
async function session(db, mail, now) { const t = rnd(32); await db.prepare('INSERT INTO sesje (tok, mail, koniec) VALUES (?1, ?2, ?3)').bind(await sha(t), mail, now + LIFE).run(); return t; }
async function who(db, tok, now) { const r = typeof tok === 'string' && await db.prepare('SELECT k.mail, k.data, k.rev, k.pid, k.admin FROM sesje s JOIN konta k ON k.mail = s.mail WHERE s.tok = ?1 AND s.koniec > ?2').bind(await sha(tok), now).first(); if (!r) throw new Err('sesja', 401); return r; }
const state = r => ({ mail: r.mail, rev: r.rev, pid: r.pid, admin: !!r.admin, data: JSON.parse(r.data) });

const OPS = {
  async nowe(db, q, ip, now) {
    const mail = mailOf(q.mail), key = keyOf(q.key), data = dataOf(q.data), pid = pidOf(q.pid), salt = rnd(16); await limit(db, 'nowe|' + ip, 10, now);
    const r = await db.prepare('INSERT INTO konta (mail, salt, hash, data, rev, pid, od) VALUES (?1, ?2, ?3, ?4, 1, ?5, ?6) ON CONFLICT (mail) DO NOTHING RETURNING rev').bind(mail, salt, await sha(salt + key), data, pid, now).first(); if (!r) throw new Err('zajete', 409);
    return { tok: await session(db, mail, now), mail, rev: 1, pid, data: JSON.parse(data) };
  },
  async loguj(db, q, ip, now) {
    const mail = mailOf(q.mail), key = keyOf(q.key), ok = await limit(db, 'ip|' + ip + '|' + mail, 10, now); await limit(db, 'mail|' + mail, 60, now);
    const r = await db.prepare('SELECT * FROM konta WHERE mail = ?1').bind(mail).first(), h = await sha((r ? r.salt : 'brak') + key); if (!r || !same(h, r.hash)) throw new Err('haslo', 401);
    await ok(); await db.prepare('DELETE FROM sesje WHERE koniec < ?1').bind(now).run(); await db.prepare('DELETE FROM proby WHERE t < ?1').bind(now - DAY).run(); return { tok: await session(db, mail, now), ...state(r) };
  },
  async stan(db, q, ip, now) { return state(await who(db, q.tok, now)); },
  // zapis przechodzi tylko na wersję, którą gracz widział; inaczej dostaje świeży stan i sam dolicza swoje zarobki
  async zapisz(db, q, ip, now) {
    const u = await who(db, q.tok, now), r = await db.prepare('UPDATE konta SET data = ?1, pid = ?2, rev = rev + 1 WHERE mail = ?3 AND rev = ?4 RETURNING rev').bind(dataOf(q.data), pidOf(q.pid), u.mail, q.rev | 0).first();
    if (!r) throw new Err('stare', 409, state(await who(db, q.tok, now))); return { rev: r.rev };
  },
  // admin nadaje i zabiera uprawnienia innym kontom; pierwszego ustawia właściciel bazy: UPDATE konta SET admin = 1 WHERE mail = '...'
  async nadaj(db, q, ip, now) {
    const u = await who(db, q.tok, now), mail = mailOf(q.mail); if (!u.admin) throw new Err('admin', 403); if (mail === u.mail) throw new Err('sam', 400);
    const r = await db.prepare('UPDATE konta SET admin = ?1 WHERE mail = ?2 RETURNING mail').bind(q.on === true ? 1 : 0, mail).first(); if (!r) throw new Err('brak', 404); return { mail, admin: q.on === true };
  },
  // raport z urządzenia; e-mail tylko z ważnej sesji, nigdy z treści zapytania: jeden wiersz na uruchomienie gry, nadpisywany co minutę, kasowany po 30 dniach
  async log(db, q, ip, now) {
    const id = String(q.id), dev = String(q.dev); if (!/^[0-9a-f]{16}$/.test(id) || !/^[0-9a-f]{12}$/.test(dev)) throw new Err('dane', 400); const data = dataOf(q.data); await limit(db, 'log|' + ip, 200, now); let mail = ''; if (q.tok) try { mail = (await who(db, q.tok, now)).mail; } catch (e) { if (!(e instanceof Err)) throw e; }
    await db.prepare('INSERT INTO logi (id, dev, od, t, data, mail) VALUES (?1, ?2, ?3, ?3, ?4, ?5) ON CONFLICT (id) DO UPDATE SET t = ?3, data = ?4, mail = ?5 WHERE dev = ?2').bind(id, dev, now, data, mail).run(); await db.prepare('DELETE FROM logi WHERE t < ?1').bind(now - 30 * DAY).run(); return {};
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
      if (!q || !Object.hasOwn(OPS, q.op)) throw new Err('op', 400); return out(await OPS[q.op](env.DB, q, req.headers.get('CF-Connecting-IP') || '', Date.now()));
    } catch (e) { if (e instanceof Err) return out({ e: e.message, ...e.more }, e.status); console.error(e); return out({ e: 'serwer' }, 500); }
  }
};
