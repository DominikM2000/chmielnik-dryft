// Drift duel and record routes between two players on local brokers; nothing leaves this computer. Usage: node tests/pojedynek.mjs [touch]
import { broker, client, serve, sleep } from './lib.mjs';
const touch = process.argv.includes('touch'), site = await serve(), brokers = [await broker(), await broker()], open = await Promise.allSettled([client(site.url, { touch }), client(site.url, {})]), all = open.filter(r => r.value).map(r => r.value); let bad = 0; const ok = (c, t) => { console.log((c ? 'PASS ' : 'FAIL ') + t); if (!c) bad++; };
const until = async (p, c, ms = 4000) => { for (const e = Date.now() + ms; Date.now() < e; await sleep(60)) if (await p.run(`return !!(${c})`)) return true; return false; };
try {
  if (all.length < 2) throw open.find(r => r.status === 'rejected').reason; const [A, B] = all, both = f => Promise.all([f(A), f(B)]);
  await both(p => p.run(`Net.URL=${JSON.stringify(brokers.map(b => b.url))};if(Gar.none){Gar.k.push('e36');Gar.save()}window.CS=Cop.start;Cop.start=()=>{};Fuel.f=60;for(const m of MISJE)Story.st[m.id]=m.steps.length`));
  const code = await A.run(`cfg.nick='TestA';await UI.net(()=>Net.create(),'mk','x');camMode=1;return Net.code`); await B.run(`cfg.nick='TestB';await UI.net(()=>Net.join('${code}'),'jn','x');camMode=1`);
  ok((await both(p => until(p, 'others.size===1', 6000))).every(Boolean), 'both players are in'); await both(p => p.run('Foot.off();window.ID=[...others.keys()][0];Duel.TIME=4;Duel.CD=2;Duel.WAIT=6;me.vx=me.vz=0;me.dead=false'));
  // refused, then ignored
  ok(await A.run(`Gps.show(true);const k=TOUCH?'onpointerdown':'onclick';document.querySelector('#phb .row')[k](new Event('x'));const b=[...$('phb').querySelectorAll('button')].find(q=>q.textContent==='Pojedynek driftowy');b[k](new Event('x'));return !!Duel.out&&!Gps.open`), 'the phone sends a challenge');
  ok(await until(B, 'Duel.inv') && await B.run(`const r=$('poj').lastChild.getBoundingClientRect();return r.width>100&&r.bottom<=innerHeight&&/TestA/.test($('poj').textContent)`), 'the friend sees who challenges'); await B.run("press('no')"); ok(await until(A, '!Duel.out') && await B.run("return $('poj').hidden"), 'refusing ends it on both sides');
  await A.run('Duel.WAIT=1;Duel.ask(ID);Duel.WAIT=6'); await until(B, 'Duel.inv'); ok(await until(A, '!Duel.out', 3000), 'no answer: the challenge expires'); await B.run("if(Duel.inv)Duel.answer(false)"); await sleep(200);
  // a full duel: A earns more
  await A.run('Duel.ask(ID)'); await until(B, 'Duel.inv'); await B.run("$('poj').querySelector('.ok').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true}))");
  ok((await both(p => until(p, 'Duel.run&&Duel.run.go', 5000))).every(Boolean), 'accepted: both start after the countdown'); await A.run('score.cur=3000;score.hold=9;bankDrift();score.cur=500;score.hold=9'); await B.run('score.cur=900;score.hold=9;bankDrift()');
  ok(await A.run('CS.call(Cop,Cop.units[0],"test");return !Cop.mine'), 'police leave a duel alone'); ok(await until(B, 'Duel.run&&Duel.run.op>=3400', 2500), 'the other score is shown live'); ok((await both(p => until(p, 'Duel.res', 9000))).every(Boolean), 'the duel ends for both');
  const [a, b] = await both(p => p.run('return Duel.res')); ok(a[0] === 1 && b[0] === -1 && a[2] === b[3] && b[2] === a[3] && a[2] >= 3400 && b[2] === 900, 'both agree on the winner and the points ' + JSON.stringify([a, b]));
  // leaving
  await A.run('Duel.ask(ID)'); await until(B, 'Duel.inv'); await B.run('Duel.answer(true)'); await until(A, 'Duel.run&&Duel.run.go', 5000); await B.run("Duel.quit('test')"); ok(await until(A, 'Duel.res&&Duel.res[0]===1') && await B.run('return Duel.res[0]===-1'), 'whoever gives up loses');
  ok(await B.run(`for(const d of [{},{b:Net.id,k:'pt',p:1e99},{b:Net.id,k:'yes'},{b:Net.id,k:'end',p:'x'}])Duel.got({...d,from:ID});return !Duel.run`), 'junk messages start nothing');
  // record routes
  ok(await A.run(`score.cur=0;Trasa.tick();score.cur=10;const o=[me.x,me.z];for(let i=0;i<300;i++){me.x+=5;me.z+=Math.sin(i/9)*6;Trasa.tick()}const n=Trasa.B.length;record(score.best+5000);[me.x,me.z]=o;const e=Trasa.L.find(q=>q[0]===Top.uid),P=Trasa.path(e);score.cur=0;return n<=Trasa.PTS&&e[1]===score.best&&Math.abs(P[P.length-1][0]-o[0]-1500)<4&&JSON.stringify(Array(10).fill(e)).length<5500`), 'a new record keeps its route, short enough to send');
  ok(await until(B, 'Trasa.L.length===1', 5000) && await B.run(`UI.map();const q=[...$('trasy').querySelectorAll('button')];q[0].dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true}));await new Promise(r=>setTimeout(r,300));const r=q.length===1&&q[0].textContent.startsWith('TestA')&&!!Trasa.cur()&&UI.view.w<11000;UI.map();return r`), 'the friend sees the route on the map');
  ok(await B.run(`const o=JSON.stringify(Trasa.L);Trasa.got('x');Trasa.merge([[1],['aaaaaaaaaa',5,[1,2]],['aaaaaaaaaa',5,['x',1,1,1,1,1]],['aaaaaaaaaa',1e12,[1,1,1,1,1,1]]]);return JSON.stringify(Trasa.L)===o`), 'junk routes are dropped');
  ok(!A.errors.length && !B.errors.length, 'no page errors ' + [...A.errors, ...B.errors].join('\n'));
} finally { await Promise.all(all.map(p => p.close())); site.close(); brokers.forEach(b => b.close()); }
process.exitCode = bad ? 1 : 0;
