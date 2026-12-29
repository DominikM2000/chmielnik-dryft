// Measures how long two players need to see each other through the real public brokers.
// Uses a random private room and ?test (separate leaderboard topic). Usage: node tests/measure-join.mjs [rounds]
import { client, serve, sleep } from './lib.mjs';
const rounds = +process.argv[2] || 5, site = await serve(), open = await Promise.allSettled([client(site.url), client(site.url)]), all = open.filter(r => r.status === 'fulfilled').map(r => r.value);
try {
  if (all.length < 2) throw open.find(r => r.status === 'rejected').reason; const [A, B] = all;
  for (let i = 1; i <= rounds; i++) {
    const code = await A.run(`cfg.nick='TestA';await UI.net(()=>Net.create(),'mk','x');return Net.code`);
    if (!code) { console.log(`round ${i}: A could not connect`); continue; }
    await B.run(`cfg.nick='TestB';await UI.net(()=>Net.join('${code}'),'jn','x')`); const seen = p => p.run(`const t=performance.now();while(!others.size&&performance.now()-t<9000)await new Promise(r=>setTimeout(r,20));return others.size`);
    const ok = await Promise.all([seen(A), seen(B)]); console.log(`round ${i}: seen A=${ok[0]} B=${ok[1]}`);
    for (const [n, p] of [['A', A], ['B', B]]) console.log(`  ${n}: ` + await p.run(`const r=NetLog.L.slice(NetLog.L.findLastIndex(e=>e[1]==='join')).map(e=>e.join(' ')).join(' | ');return r`));
    await Promise.all([A.run('UI.leave()'), B.run('UI.leave()')]); await sleep(300);
  }
} finally { await Promise.all(all.map(p => p.close())); site.close(); }
