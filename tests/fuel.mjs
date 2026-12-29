// Fuel, station, reserve, restart service, fines and the cash ranking. Usage: node tests/fuel.mjs [touch]
import { client, serve, sleep } from './lib.mjs';
const touch = process.argv.includes('touch'), site = await serve(), A = await client(site.url, { touch }); let bad = 0;
const ok = (c, t) => { console.log((c ? 'PASS ' : 'FAIL ') + t); if (!c) bad++; }, run = c => A.run(c), until = async (code, ms = 12000) => { for (const e = Date.now() + ms; Date.now() < e; await sleep(100)) if (await run('return !!(' + code + ')')) return true; return false; };
const out = async () => { await run('me.place(Fuel.at[0]+14,Fuel.at[1]-18.6,0)'); await sleep(300); }, fill = async (f, i) => { await out(); await run(`Fuel.f=${f};me.place(...Fuel.spots[0],0)`); if (!await until('Fuel.open', 3000)) return false; await run(`Fuel.pick(${i})`); return until('!Fuel.pour&&!Fuel.open'); };
try {
  await run('UI.play();camMode=1'); await sleep(500); ok(await run('return Fuel.f<=Fuel.FIRST&&Fuel.f>Fuel.RES&&!Fuel.used&&!Fuel.low'), 'new player starts above the reserve, first refuelling not used');
  const l = await run('Fuel.f=60;const o=[me.vx,me.vz,me.thr];me.vx=14;me.vz=0;me.thr=.45;for(let i=0;i<6000;i++)Fuel.burn(1/60);[me.vx,me.vz,me.thr]=o;return (60-Fuel.f)/1.4*100'); ok(Math.abs(l - 12) < .6, 'about 12 l per 100 km: ' + l.toFixed(2));
  await run('Fuel.f=14.99;me.place(1500,1000,0)'); ok(await until('Fuel.low&&!$("fw").hidden&&Gps.path&&Gps.path.length>10', 4000), 'reserve warning and route to the station');
  ok(await fill(10, 0) && await run('return Story.cash===1000&&Fuel.used===1'), 'first refuelling is free and pays 1000 once'); ok(await run('return !Fuel.low&&!Gps.path'), 'warning and route are gone');
  ok(await fill(10, 0) && await run('return Story.cash===900'), 'for a hundred: exactly -100'); ok(await fill(10, 1) && await run('return Math.abs(Fuel.f-30)<.01&&Math.abs(Story.cash-796.2)<.03'), 'half a tank'); ok(await fill(10, 2) && await run('return Fuel.f>59.98&&Math.abs(Story.cash-536.7)<.05'), 'full tank');
  await run('Fuel.f=0.0001;me.vx=5'); ok(await until('Fuel.dry&&me.dead', 3000), 'empty tank stops the engine'); const [c1, f1] = await run('Story.gain(-Story.cash);press("start");return [Story.cash,Fuel.f]'); await sleep(300); ok(c1 === -511.4 && f1 === 60 && !await run('return me.dead'), 'restart on reserve: 200 service plus fuel, debt allowed: ' + c1 + ' zl, ' + f1 + ' l'); await run('press("start")'); ok(await run('return Story.cash===-511.4'), 'restart with fuel is free');
  ok(await run('const c=Story.cash;Cop.fine(Cop.FINE,"x");Cop.fine(Cop.CAUGHT,"x");return r2(c-Story.cash)===2000'), 'ticket 500, caught 1500');
  // the ranking keeps the newest entry, not the highest
  ok(await run('Rich.L=[];const t=Date.now(),e=(n,v,d)=>["aaaaaaaaa"+n,"G"+n,v,d];Rich.merge([e(1,5000,t-5000)]);Rich.merge([e(1,300,t-1000)]);Rich.merge([e(1,5000,t-5000)]);Rich.got?.(JSON.stringify([e(1,9000)]));return Rich.L[0][2]===300'), 'ranking: newer amount wins over a higher old one');
  ok(await run('const n=Cop.units.map(u=>Cop.at(u,Date.now()));return Cop.units.length===6&&Cop.uturns===0&&n.every((a,i)=>n.every((b,j)=>i===j||Math.hypot(a[0]-b[0],a[1]-b[1])>50))'), 'six patrols spread over the main roads'); ok(!A.errors.length, 'no page errors ' + A.errors.join('\n'));
} finally { await A.close(); site.close(); }
process.exitCode = bad ? 1 : 0;
