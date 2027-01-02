// Dzienne wyzwania: zestaw z daty, postęp z hooków, nagroda raz, reset o północy, zapis. Usage: node tests/wyzwania.mjs [touch]
import { client, serve, sleep } from './lib.mjs';
const touch = process.argv.includes('touch'), site = await serve(), A = await client(site.url, { touch }); let bad = 0; const lim = setTimeout(() => { console.log('FAIL time limit'); process.exit(1); }, 70000);
const run = c => A.run(c), ok = (c, t) => { console.log((c ? 'PASS ' : 'FAIL ') + t); if (!c) bad++; };
try {
  await run('UI.play();ghost=0;Cop.start=()=>{};window.P0=R.info.programs.length');
  ok(await run('return JSON.stringify(Chal.pick("2026-12-30"))===JSON.stringify(Chal.pick("2026-12-30"))&&JSON.stringify(Chal.pick("2026-12-30"))!==JSON.stringify(Chal.pick("2026-12-31"))'), 'the set is fixed per day, differs across days');
  ok(await run('const c=Chal.pick("2026-12-30");return c.length===3&&new Set(c.map(x=>x.k)).size===3&&c.every(x=>x.goal>0)'), 'three different tasks a day, each with a goal');
  // ustaw znany dzień i zestaw z każdym typem, policz postęp z hooków
  await run('Chal.today=()=>"T1";Chal.pick=d=>d==="T1"?[{k:"drift1",def:Chal.POOL[0],tier:0,goal:Chal.POOL[0].G[0]},{k:"paka",def:Chal.POOL[3],tier:2,goal:3},{k:"km",def:Chal.POOL[4],tier:1,goal:Chal.POOL[4].G[1]}]:[];Chal.day="";Chal.roll();window.cash0=Story.cash;window.xp0=Lvl.x');
  await run('Story.total=0;window.paid=0;Chal.done=(o=>function(i,c){paid++;return o.call(this,i,c)})(Chal.done);window.bank=q=>{score.cur=q;bankDrift()}'); await run('bank(1200);bank(900)'); ok(await run('return Math.floor(Chal.p[0])===1200'), 'single-drift task takes the best, not the sum');
  await run('bank(Chal.POOL[0].G[0]+1)'); ok(await run('return Chal.g[0]===true'), 'one drift over the goal completes it');
  const r0 = await run('return Chal.R[0]'); ok(await run(`return Story.cash-cash0>=${r0[0]}&&Lvl.x-xp0>=${r0[1]}`), 'completing pays cash and XP'); const c1 = await run('return Story.cash');
  ok(await run('const u=Lvl.u[2],r=[Lvl.cash(5000)];Lvl.u[2]=5;r.push(Lvl.cash(5000));Lvl.u[2]=u;return r.join()') === '5000,5750', 'the "Obrotny" skill pays up to 15% more for parcels and challenges');
  void c1; await run('bank(9999)'); ok(await run('return paid') === 1, 'a finished task does not pay again');
  await run('Paka.paid=(o=>function(){Chal.hit("paka",1)})(0);Paka.paid();Paka.paid()'); ok(await run('return Math.floor(Chal.p[1])===2&&!Chal.g[1]'), 'two of three parcels, not done');
  await run('Paka.paid()'); ok(await run('return Chal.g[1]===true'), 'the third parcel completes the parcel task');
  await run('Chal.hit("km",Chal.POOL[4].G[1]+1)'); ok(await run('return Chal.g[2]===true'), 'km task completes');
  ok(await run('return Chal.g.every(Boolean)'), 'everything is done'); let allMsg = false; for (let i = 0; i < 20 && !allMsg; i++) { await sleep(150); allMsg = await run('return /Wszystkie dzisiejsze wyzwania/.test($("toast").textContent)'); } ok(allMsg, 'all done shows a message');
  ok(await run('const c=Story.cash;Chal.hit("km",50);Chal.hit("drift1",9e9);return Story.cash===c'), 'hits after everything is done pay nothing');
  // zapis i północ
  ok(await run('const s=store("wyz"+Top.SUF);return s.d==="T1"&&s.g.every(Boolean)'), 'progress is saved');
  await run('Chal.today=()=>"T2";Chal.at=99;Chal.tick(0)'); ok(await run('return Chal.day==="T2"&&Chal.p.every(v=>v===0)&&Chal.g.every(v=>!v)'), 'midnight brings a fresh set with zero progress');
  // kased hook: zarobek liczy sie, mandat nie
  await run('Chal.pick=d=>[{k:"kased",def:Chal.POOL[7],tier:0,goal:Chal.POOL[7].G[0]},{k:"esc",def:Chal.POOL[2],tier:0,goal:2},{k:"driftsum",def:Chal.POOL[1],tier:0,goal:Chal.POOL[1].G[0]}];Chal.day="";Chal.roll()');
  await run('Story.gain(1000)'); const km = await run('return Chal.p[0]'); await run('Story.gain(-500)'); ok(await run('return Chal.p[0]')===km && km>=1000, 'earning counts for "earn", a fine does not');
  ok(await run('const t="T2",r=Konto.mixWyz(null,{wyz:{d:t,p:[5,1,0],g:[true,false,false]}},{wyz:{d:t,p:[2,9,0],g:[false,false,true]}});return JSON.stringify(r)===JSON.stringify({d:t,p:[5,9,0],g:[true,false,true]})&&Konto.mixWyz(null,{wyz:{d:t,p:[1,0,0],g:[]}},{}).p[0]===1'), 'two devices: better progress wins, done stays done');
  // on screen while driving: progress with the running drift, the bonus for driving together
  await run('Object.defineProperty(Pan,"run",{value:null,writable:true});window.G=Guide;$("porad").hidden=true;score.cur=Chal.POOL[1].G[0]/2;Chal.hot=2;Chal.hk="";Chal.hud()'); ok(await run(`const b=$('wyh'),r=b.getBoundingClientRect(),n=b.children.length;return !b.hidden&&n===${touch ? 1 : 3}&&/Uzbieraj 25/.test(b.textContent)&&/50%/.test(b.textContent)&&r.width>60&&r.left>=0&&r.right<=innerWidth&&r.bottom<innerHeight`), 'progress is visible while driving and counts the running drift'); await run('score.cur=0');
  ok(await run('const f=()=>{me.vx=8;me.vz=6;me.yaw=0;me.hitForce=0;score.cur=100;drift(1/60);UI.hud(1/60);return [score.near,/razem ×1,6/.test($("da").textContent)].join()};const a=f();others.set("zzz",{car:Object.assign(Object.create(me),{x:me.x+4,z:me.z}),buf:[],cfg:{nick:"Z"}});let b;try{b=f()}finally{others.delete("zzz")}score.cur=0;me.vx=me.vz=0;return a+"|"+b') === '1,false|1.6,true', 'the bonus for driving together is shown only next to another player');
  await run('window.g0=Chal.g;Chal.g=[true,true,true];Chal.hud()'); ok(await run('const h=$("wyh").hidden;Chal.g=g0;return h'), 'nothing to show when everything is done');
  // panel w menu
  await run('UI.escape();[...$("nav").children].find(b=>/Postać/.test(b.textContent)).click();Foot.sz="poziom";Lvl.draw()'); await sleep(200);
  ok(await run('return /Dzisiejsze wyzwania/.test($("t4").textContent)&&$("t4").querySelectorAll(".wyr").length===3'), 'the Poziom tab shows three challenges');
  const late = await run('return R.info.programs.slice(P0).filter(p=>!/depth/i.test(p.name)).map(p=>p.name)'); ok(!late.length, 'no shaders compiled ' + late);
  ok(!A.errors.length, 'no page errors ' + A.errors.join('\n'));
} finally { clearTimeout(lim); await A.close(); site.close(); }
process.exitCode = bad ? 1 : 0;
