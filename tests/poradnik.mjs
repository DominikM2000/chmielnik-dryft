// The tutorial from an empty profile: every step completes by itself, in order. Usage: node tests/poradnik.mjs [touch]
import { client, serve, sleep } from './lib.mjs';
const touch = process.argv.includes('touch'), site = await serve(), A = await client(site.url, { touch, fresh: true }); let bad = 0; const lim = setTimeout(() => { console.log('FAIL time limit'); process.exit(1); }, 90000);
const run = c => A.run(c), ok = (c, t) => { console.log((c ? 'PASS ' : 'FAIL ') + t); if (!c) bad++; };
const step = async (n, t) => { for (let i = 0; i < 25; i++) { if (await run(`return Guide.i===${n - 1}&&!Guide.box.hidden&&Guide.box.textContent.includes('krok ${n} z 7')`)) break; await sleep(200); } const x = await run('return Guide.box.textContent'); ok(x.includes(`krok ${n} z 7`) && t.test(x), `step ${n}: ${x.slice(0, 190)}`); };
const route = async (e, t) => { await sleep(1100); ok(await run(`const p=Gps.path,q=${e};return !!p&&Math.hypot(p.at(-1)[0]-q[0],p.at(-1)[1]-q[1])<40`), t); };
try {
  await run('Lvl.WAIT=Gar.WAIT=0;Chal.pick=()=>[];Cop.start=()=>{};UI.play()'); await step(1, /wulkanizacji/); await run('Gar.buyCar("a3")'); await step(2, /Wsiądź/); await run('[Foot.x,Foot.z]=Foot.spot();Foot.toggle()'); await step(3, /ręczny.*wróć na gaz.*100 punktów/);
  await run('score.cur=60;bankDrift()'); await sleep(900); ok(await run('return Guide.i===2'), '60 points are not enough'); await run('score.cur=150;bankDrift()'); await step(4, /gratis.*1000 zł/); await route('Fuel.spots[0]', 'route to the petrol station');
  await run('Fuel.used=1;Story.gain(1000)'); await step(5, /3000 zł, a masz 1004.*Pod klubem.*5000 zł/); await route('Story.next[0].p.at', 'too poor for the upgrade: route to the mission');
  await run('Story.gain(4000)'); await sleep(900); ok(await run('return /BUŁEK GARAGE.*Chip z Allegro/.test(Guide.box.textContent)'), 'enough money: sends to the garage'); await route('Gar.SPOT', 'route to the garage');
  await run('me.place(...Gar.SPOT,0)'); await sleep(1200); await run('Gar.ans(true)'); ok(await run('return Gar.in&&/Poradnik: kup „Chip z Allegro”/.test(Gar.shop.textContent)'), 'hint inside the workshop'); await run('Gar.buy(0);UI.play()'); await step(6, /Pod klubem/);
  await run('for(const m of MISJE)Story.st[m.id]=m.steps.length;Lvl.r=1'); await step(7, /Poziom|poziomie 2/); await sleep(500); await run('Lvl.learn(0)'); await sleep(1200); ok(await run('return !Guide.on&&Guide.box.hidden&&/Koniec poradnika/.test($("toast").textContent)&&JSON.parse(localStorage.getItem("gruz.poradnik"+Top.SUF))===0'), 'finished and switched off');
  await run('Lvl.u=[0,0,0,0];UI.escape();Guide.menu();[...$("t2").querySelectorAll("button")].find(b=>b.textContent==="Włącz poradnik").click()'); ok(await run('return Guide.on===1&&$("t2").querySelectorAll(".porl li").length===7&&$("t2").querySelectorAll(".porl .ok").length===6'), 'can be switched on again in the menu, with a checklist');
  await run('UI.play()'); await sleep(900); await run('Guide.box.lastChild.onpointerdown(new Event("x"))'); ok(await run('return !Guide.on&&Guide.box.hidden'), 'can be switched off on the screen');
  const B = await client(site.url, {}); try { await B.run('UI.play()'); await sleep(900); ok(await B.run('return !Guide.on&&Guide.box.hidden'), 'an existing player does not get it'); } finally { await B.close(); }
  ok(!A.errors.length, 'no page errors ' + A.errors.join('\n'));
} finally { clearTimeout(lim); await A.close(); site.close(); }
process.exitCode = bad ? 1 : 0;
