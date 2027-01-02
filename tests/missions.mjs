// Missions: stop in the marker -> cutscene -> next goal -> payout -> money survives a reload. Usage: node tests/missions.mjs [touch]
import { client, serve, sleep } from './lib.mjs';
const touch = process.argv.includes('touch'), site = await serve(), A = await client(site.url, { touch }); let bad = 0;
const ok = (c, t) => { console.log((c ? 'PASS ' : 'FAIL ') + t); if (!c) bad++; }, until = async (code, ms = 8000) => { for (const e = Date.now() + ms; Date.now() < e; await sleep(100)) if (await A.run('return !!(' + code + ')')) return true; return false; };
const key = async code => { for (const type of ['keyDown', 'keyUp']) await A.cmd('Input.dispatchKeyEvent', { type, code, key: code }); };
try {
  await A.run('UI.play();camMode=0;Chal.pick=()=>[]'); ok(await A.run('return Story.cash===0&&!Story.now&&Story.next.length===MISJE.filter(m=>!m.after).length'), 'new player: no money, no active mission');
  // the cutscene clock runs 6x faster and every beat records unknown programs, NaN cameras and hidden actors
  await A.run('window.LOG=[];Story.play=(o=>function(d){for(let i=0;i<6&&this.cut;i++)o.call(this,d)})(Story.play);Story.step=(o=>function(){o.call(this);if(this.cut)LOG.push(this.cut.b.say||"")})(Story.step);window.P0=R.info.programs.length');
  await A.run('const p=MISJE[0].steps[0].at;me.place(p[0]+20,p[1],0);me.vx=0'); await sleep(1200); ok(!await A.run('return !!Story.cut'), 'parking 20 m away does not start it');
  await A.run('const p=MISJE[0].steps[0].at;me.place(p[0],p[1],0)'); ok(await until('Story.cut'), 'stopping in the marker starts the cutscene');
  const p0 = await A.run('return [me.x,me.z]'); if (!touch) { for (const c of ['KeyW', 'KeyM', 'KeyV', 'Tab']) await key(c); await A.run('acts.gas=true'); }
  await sleep(700); const p1 = await A.run('return [me.x,me.z]'); ok(Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) < .3, 'car stays still during the cutscene'); ok(await A.run('return $("map").hidden&&!Gps.open'), 'keys do not open the map or phone');
  ok(await until('!Story.cut', 40000), 'cutscene 1 ends by itself'); const said = await A.run('return LOG.filter(Boolean)'); ok(said.length === await A.run('return MISJE[0].steps[0].beats.filter(b=>b.say).length'), 'every line shown: ' + said.join(' | '));
  ok(await A.run('return camMode===0&&!document.body.classList.contains("cut")&&Story.cash===0&&Story.st.klub===1'), 'camera and HUD restored, no payout yet');
  ok(await until('Gps.path&&Gps.path.length>5&&Gps.len>1500'), 'navigation leads to the next goal'); ok(await A.run('acts={};const x=me.x,z=me.z;acts.gas=true;me.gear=1;await new Promise(r=>setTimeout(r,2500));acts={};return Math.hypot(me.x-x,me.z-z)>1.5'), 'car drives again after the cutscene');
  const prog = await A.run('return R.info.programs.length'); await A.run('const p=MISJE[0].steps[1].at;me.place(p[0],p[1],0)'); ok(await until('Story.cut'), 'cutscene 2 starts'); await sleep(500);
  if (touch) await A.run('Story.box.lastChild.dispatchEvent(new PointerEvent("pointerdown",{bubbles:true,cancelable:true}))'); else await key('Escape'); ok(await until('!Story.cut', 1500), 'cutscene can be skipped'); ok(await A.run('return playing&&$("menu").hidden'), 'skipping does not open the menu');
  ok(await A.run('return Story.cash===MISJE[0].pay&&!Story.next.some(q=>q.m===MISJE[0])'), 'payout once, mission done'); await sleep(1500); ok(!await A.run('return !!Story.cut'), 'finished mission does not restart'); ok(await A.run('Lvl.WAIT=0;Lvl.due=0;await new Promise(r=>setTimeout(r,1300));return Lvl.lvl===2&&Story.cash===MISJE[0].pay+400'), 'the mission gives 500 XP: level 2 and 400 zl on top');
  const late = await A.run('return R.info.programs.slice(P0).filter(p=>!/^depth/.test(p.name)&&!/Depth/.test(p.name)).map(p=>p.name)'); console.log('INFO new shader programs since start of play:', JSON.stringify(late), 'during first scene', prog - await A.run('return P0'));
  await A.cmd('Page.reload'); await sleep(500); let r = false; for (let i = 0; i < 120 && !r; i++) { await sleep(250); try { r = await A.run('return !!window.READY'); } catch { } } ok(r && await A.run('return Story.cash===5400&&Story.kh.firstChild.textContent.replace(/\\s/g,"")==="5400zł"&&Story.st.klub===2'), 'money and progress survive a reload');
  // earnings: 100 points = 1 zl, at most 500 zl per drift, 500 zl per escape, nothing for a lost drift; fines take money, below zero if needed
  await A.run('Chal.pick=()=>[]');
  const gain = code => A.run(`const c=Story.cash;${code};return Story.cash-c`);
  ok(await gain('score.cur=2250;bankDrift()') === 45 && await gain('score.cur=49;bankDrift()') === 0 && await gain('score.cur=70000;bankDrift()') === 1100 && await gain('score.cur=9e6;bankDrift()') === 5000, 'drift pays 1 zl per 50 points, above 50 000 points 1 per 200, capped at 5000');
  ok(await gain('score.cur=5000;score.hold=1.4;breakDrift()') === 0, 'lost drift pays nothing');
  ok(await gain('const u=Cop.units[0];Cop.start(u,"x");Cop.flee(u,"x");Cop.gone(u,u.own);Cop.free(u)') === 500 && await A.run('return $("toast").textContent.startsWith("+500 zł. Policja zgubiona")'), 'escaping the police pays 500');
  ok(await gain('const u=Cop.units[0];Cop.start(u,"x");Cop.leave(u);Cop.free(u);Cop.fine(Cop.CAUGHT,"x")') === -1500, 'no escape, no pay; being caught costs 1500'); ok(await A.run('return store("misje").kasa===Story.cash'), 'earnings are saved at once');
  ok(!A.errors.length, 'no page errors ' + A.errors.join('\n'));
} finally { await A.close(); site.close(); }
process.exitCode = bad ? 1 : 0;
