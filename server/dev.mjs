// Local account server: runs worker.js on Node with a SQLite file instead of D1. Usage: node server/dev.mjs [port] [file]. With open = true nobody waits for approval
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import worker from './worker.js';
export async function api(port = 0, file = ':memory:', open = true) {
  const db = new DatabaseSync(file); db.exec(fs.readFileSync(path.join(import.meta.dirname, 'schema.sql'), 'utf8')); if (!db.prepare('PRAGMA table_info(konta)').all().some(c => c.name === 'admin')) db.exec('ALTER TABLE konta ADD COLUMN admin INTEGER NOT NULL DEFAULT 0');
  for (const [t, c, d] of [['konta', 'ok', 'INTEGER NOT NULL DEFAULT 1'], ['konta', 'gra', "TEXT NOT NULL DEFAULT ''"], ['konta', 'grat', 'INTEGER NOT NULL DEFAULT 0'], ['konta', 'gdzie', "TEXT NOT NULL DEFAULT ''"], ['sesje', 'dev', "TEXT NOT NULL DEFAULT ''"]]) if (!db.prepare(`PRAGMA table_info(${t})`).all().some(q => q.name === c)) db.exec(`ALTER TABLE ${t} ADD COLUMN ${c} ${d}`);
  const DB = { prepare: sql => { const st = db.prepare(sql), w = a => ({ bind: (...v) => w(v), first: async () => st.get(...a) ?? null, all: async () => ({ results: st.all(...a) }), run: async () => ({ meta: { changes: st.run(...a).changes } }) }); return w([]); } }, env = { DB, ORIGINS: 'http://127.0.0.1:*,http://localhost:*', OTWARTE: open ? '1' : '' }, o = { db, drop: false };
  const srv = http.createServer(async (q, r) => { const b = []; for await (const c of q) b.push(c); const a = await worker.fetch(new Request('http://x/', { method: q.method, headers: { ...q.headers, 'CF-Connecting-IP': q.headers['x-ip'] || o.ip || '127.0.0.1' }, body: q.method === 'POST' ? Buffer.concat(b) : undefined }), env); if (o.drop) { o.drop = false; q.socket.destroy(); return; } r.writeHead(a.status, Object.fromEntries(a.headers)); r.end(await a.text()); });
  await new Promise(r => srv.listen(port, '127.0.0.1', r)); o.url = 'http://127.0.0.1:' + srv.address().port; o.close = () => { srv.closeAllConnections(); srv.close(); db.close(); }; return o;
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) console.log('Accounts:', (await api(+process.argv[2] || 8787, process.argv[3])).url);
