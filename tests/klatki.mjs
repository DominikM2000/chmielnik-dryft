// Phone frame-rate keeper: fed with a fake clock and fake frame rates, because a headless browser says nothing about real phones. Usage: node tests/klatki.mjs
import { client, serve } from './lib.mjs';
const site = await serve(), A = await client(site.url, { touch: true }); let bad = 0; const ok = (c, t) => { console.log((c ? 'PASS ' : 'FAIL ') + t); if (!c) bad++; }, lim = setTimeout(() => { console.log('FAIL time limit'); process.exit(1); }, 80000);
try {
  // rate(level, density) = frame rate of an imaginary phone; the real loop is frozen, resize() is applied by hand like the loop does
  await A.run(`UI.play();window.FREEZE=true;await new Promise(r=>setTimeout(r,200));cap30=false;Touch.probe=()=>{};let clock=performance.now();performance.now=()=>clock;const n0=R.info.programs.length;window.drive=(sec,rate)=>{const L=[];for(let i=0;i<sec*4;i++){clock+=250;fps=rate(Touch.eco,scenePR());Touch.update(i*15+1);if(nextPR)resize();const s=Touch.eco+'/'+scenePR().toFixed(1);if(L.at(-1)!==s)L.push(s)}return L};window.fresh=(e,fl)=>{cfg.eco=e;cfg.fl=fl||0;Touch.sharp();if(nextPR)resize();clock+=5000};window.PN=()=>R.info.programs.length-n0`);
  const go = (sec, rate) => A.run(`return drive(${sec},${rate})`), eco = () => A.run('return Touch.eco');
  await A.run('fresh(0)'); let L = await go(60, '()=>60'); ok(await eco() === 0 && L.length === 1, 'a phone that keeps 60 keeps the full picture: ' + L);
  L = await go(120, '(e,p)=>p<1.35?60:46'); ok(await eco() === 0 && await A.run('return scenePR()<1.45'), 'too many pixels: only sharpness goes down: ' + L.join(' '));
  await A.run('fresh(0)'); L = await go(150, '(e,p)=>[44,48,52,60,60,60][e]'); ok(await eco() === 3, 'too many objects: stops at the first level that gives 60: ' + L.join(' ')); ok(await A.run('return store("cfg").eco===3&&World.treeR<200&&!bloom.enabled&&!R.shadowMap.autoUpdate'), 'level is applied and remembered');
  L = await go(300, '(e,p)=>[44,48,52,60,60,60][e]'); ok(await eco() === 3 && L.length < 7, 'tries a better picture once and stays: ' + L.join(' '));
  await A.run('fresh(3)'); L = await go(300, '()=>60'); ok(await eco() === 0 && await A.run('return R.shadowMap.autoUpdate&&bloom.enabled&&World.treeR>200'), 'an easy place brings the full picture back: ' + L.join(' '));
  await A.run('fresh(0)'); L = await go(300, '(e,p)=>30+e+(2-p)*4'); ok(await eco() === 5, 'a very weak phone ends at the last level: ' + L.join(' ')); await A.run('fresh(0,1)'); ok(await eco() === 3, 'the "Więcej FPS" setting starts at level 3'); ok(await A.run('return PN()===0'), 'no level compiles a shader');
  ok(!A.errors.length, 'no page errors ' + A.errors.join('\n'));
} finally { clearTimeout(lim); await A.close(); site.close(); }
process.exitCode = bad ? 1 : 0;
