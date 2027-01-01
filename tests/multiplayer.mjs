// Two players in two browsers on two local MQTT brokers; nothing leaves this computer. Usage: node tests/multiplayer.mjs
import { broker, client, serve, sleep } from './lib.mjs';
const site = await serve(), slow = 1200, brokers = [await broker(), await broker({ delay: slow })];
const open = await Promise.allSettled([client(site.url), client(site.url)]), all = open.filter(r => r.status === 'fulfilled').map(r => r.value);
let failed = 0; const check = (name, ok, info = '') => { if (!ok) failed++; console.log(`${ok ? 'PASS' : 'FAIL'} ${name} ${info}`); };
try {
  if (all.length < 2) throw open.find(r => r.status === 'rejected').reason; const [A, B] = all, both = f => Promise.all([f(A), f(B)]);
  await both(p => p.run(`Net.URL=${JSON.stringify(brokers.map(b => b.url))}`));
  const code = await A.run(`cfg.nick='TestA';await UI.net(()=>Net.create(),'mk','x');camMode=1;return Net.code`); await B.run(`cfg.nick='TestB';await UI.net(()=>Net.join('${code}'),'jn','x');camMode=1`);
  const seen = await both(p => p.run(`const t=performance.now();while(!others.size&&performance.now()-t<5000)await new Promise(r=>setTimeout(r,20));return others.size?Math.round(performance.now()-t):-1`));
  check('players see each other within 1.5 s', seen.every(t => t >= 0 && t < 1500), `A ${seen[0]} ms, B ${seen[1]} ms`);
  await sleep(slow + 500); check('both brokers connected', (await both(p => p.run('return Net.mask'))).every(m => m === 3));
  const gap = async () => { const [a, b] = await Promise.all([A.run('return [me.x,me.z]'), B.run('const o=[...others.values()][0];return o?[o.car.x,o.car.z]:[1e9,0]')]); return Math.hypot(a[0] - b[0], a[1] - b[1]); };
  const from = await A.run('return [me.x,me.z]'); await A.run('acts.gas=true'); await sleep(1500); await A.run('acts.gas=false;acts.brake=true'); await sleep(1800); await A.run('acts.brake=false'); await sleep(600);
  const to = await A.run('return [me.x,me.z]'), moved = Math.hypot(to[0] - from[0], to[1] - from[1]), g = await gap(); check('B sees where A drove', moved > .5 && g < .3, `drove ${moved.toFixed(1)} m, error ${g.toFixed(2)} m`);
  const b0 = await B.run('ghost=0;return [me.x,me.z,me.yaw]'); await A.run(`ghost=0;me.place(${b0[0]}-9*Math.cos(${b0[2]}),${b0[1]}+9*Math.sin(${b0[2]}),${b0[2]});await new Promise(r=>setTimeout(r,600));me.vx=9*Math.cos(me.yaw);me.vz=-9*Math.sin(me.yaw)`); await sleep(1800);
  const b1 = await B.run('return [me.x,me.z]'), push = Math.hypot(b1[0] - b0[0], b1[1] - b0[1]); check('collision pushes B', push > 1, `${push.toFixed(1)} m`);
  await A.run(`Net.send({t:'chat',m:'hello-test'})`); await sleep(500); check('chat arrives once', await B.run(`return document.getElementById('log').textContent.split('hello-test').length===2`));
  await A.run('ghost=0;me.vx=me.vz=0;Look.set([2,2,4,1,4,4,0,2,1,0,1,3,2,3,0,0,0]);Foot.done()'); await sleep(1300); const see = await A.run('Foot.exit();return Foot.on'); await A.run('acts.gas=true'); await sleep(1500); await A.run('acts.gas=false'); await sleep(900);
  const w = await A.run('return [Foot.x,Foot.z,Math.hypot(Foot.x-me.x,Foot.z-me.z)]'), p = await B.run('const o=[...others.values()][0];return [o.ped.x,o.ped.z,o.ped.g.visible,o.cfg.po.join()]'), off = Math.hypot(w[0] - p[0], w[1] - p[1]);
  check('B sees A walking, with the chosen look', see && w[2] > 2 && p[2] && off < .2 && p[3] === '2,2,4,1,4,4,0,2,1,0,1,3,2,3,0,0,0', `error ${off.toFixed(2)} m`); await A.run('acts.vape=true'); await sleep(1300); const v1 = await B.run('const o=[...others.values()][0];return !!o.ped.w?.in'); await A.run('acts.vape=false'); await sleep(700); check('B sees A vaping and the cloud', v1 && await B.run('const o=[...others.values()][0];return !o.ped.w.in&&o.ped.w.s>.2')); await A.run('Apteka.t=60;Epet.fill(2)'); await sleep(900); check('B sees the condom on the head and the flavour', await B.run('const p=[...others.values()][0].ped;return !!p.gum&&p.gum.visible&&p.sm===2')); await A.run('Apteka.t=0'); await sleep(700); check('and sees it gone', await B.run('return ![...others.values()][0].ped.gum.visible')); await A.run('Foot.off()'); await sleep(700); check('B sees A back in the car', await B.run('return ![...others.values()][0].ped.g.visible'));
  await B.run('for(const m of Net.srv)m.w.close()'); await sleep(slow + 1500); check('reconnects after a dropped connection', await B.run('return Net.mask===3&&others.size===1'));
  await A.run('score.total=4321;score.best=900'); await B.run('score.total=150;score.best=2000'); await sleep(1500); const tab = await B.run(`Board.show(true);const r=[...document.querySelectorAll('#board tbody tr')].map(q=>[...q.children].map(c=>c.textContent.replace(/\\s/g,'')));Board.show(false);return [r.length,r[0][0].startsWith('TestA'),r[0][1],r[1][1],r[1][4]]`); check('Tab shows current points, the leader on top', JSON.stringify(tab) === '[2,true,"4321","150","2000"]', JSON.stringify(tab)); await A.run('score.best=0'); await B.run('score.best=0');
  await A.run('Story.gain(1234);Top.mine(777)');
  // a frozen page must not report its friends as gone: their messages are waiting in the queue
  const freeze = '{const n=NetLog.L.length,e=performance.now()+9800;while(performance.now()<e);await new Promise(r=>setTimeout(r,1500));return NetLog.L.slice(n).filter(x=>x[1]==="silent").length}';
  check('own freeze does not drop friends', await B.run(freeze) === 0);
  check('rankings reach the other player', await B.run(`const h=(r,n)=>r.L.some(e=>e[1]==='TestA'&&e[2]===n);return h(Rich,1234)&&h(Top,777)&&!h(Top,1234)`), JSON.stringify(await B.run('return Rich.L')));
  if (process.argv.includes('control')) console.log('control without the fix, friends dropped:', await B.run(`Object.defineProperty(Net,'sw',{get:()=>0,set(){}});` + freeze));
  await sleep(1200); await B.run('UI.leave()'); await sleep(600); check('A sees B leave', await A.run('return others.size===0'));
  check('no page errors', !A.errors.length && !B.errors.length, [...A.errors, ...B.errors].join('\n'));
} finally { await Promise.all(all.map(p => p.close())); site.close(); brokers.forEach(b => b.close()); }
process.exitCode = failed ? 1 : 0;
