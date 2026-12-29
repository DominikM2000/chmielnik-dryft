// Checks that shaders are compiled behind the loading screen, not when the menu opens or another player appears.
// Prints freezes (main thread blocked > 150 ms) and shader programs added per phase. Usage: node tests/warmup.mjs [touch]
import { client, serve, sleep } from './lib.mjs';
const touch = process.argv.includes('touch'), site = await serve();
// ponytail: freezes depend on GPU and shader cache, so only the program count decides pass or fail
const A = await client(site.url, { touch, init: `window.GAPS=[];{let l=performance.now();setInterval(()=>{const n=performance.now();if(n-l>150)GAPS.push(Math.round(n-l));l=n},10);const t=setInterval(()=>{if(window.READY){clearInterval(t);GAPS.length=0;window.P0=R.info.programs.length;window.READY_AT=Math.round(performance.now())}},1)}` });
let bad = 0;
try {
  const phase = async (name, code, ms) => { const p = await A.run('const p=window.P1??window.P0;return p'); await A.run(code); await sleep(ms); const r = await A.run('const r={g:[...GAPS],p:R.info.programs.length};GAPS.length=0;window.P1=r.p;return r'); bad += r.p - p; console.log(`${touch ? 'touch' : 'desktop'} ${name}: +${r.p - p} programs, freezes ${JSON.stringify(r.g)} ms`); };
  console.log(`${touch ? 'touch' : 'desktop'}: ready after ${await A.run('return READY_AT')} ms, TOUCH=${await A.run('return TOUCH')}, quality ${await A.run('return cfg.q')}, ${await A.run('return P0')} programs`);
  await phase('menu', '', 3000); await phase('play', 'UI.play();camMode=1', 3000);
  let i = 0; for (const car of ['e46', 'e36', 'f34']) { const id = String.fromCharCode(97 + i).repeat(8), dx = [6, -6, 12][i++]; await phase('friend in ' + car, `addOther('${id}',{nick:'${car}',car:'${car}',gruz:${i % 3}});const o=others.get('${id}'),v=[Math.round(performance.now()),me.x+${dx},me.z,0,0,0,0,0,900,0,0,0,0,16,0,0,0,100,0,-1];o.off=0;o.buf.push({t:v[0],v});setTimeout(()=>{o.buf[0].v[13]=0},900)`, 2200); }
  if (A.errors.length) console.log('page errors:', A.errors); console.log(bad || A.errors.length ? `FAIL: ${bad} late programs` : 'PASS');
} finally { await A.close(); site.close(); }
process.exitCode = bad || A.errors.length ? 1 : 0;
