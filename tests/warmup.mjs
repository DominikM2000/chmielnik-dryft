// Checks that shaders are compiled behind the loading screen, not when the menu opens or another player appears.
// Prints freezes (main thread blocked > 150 ms) and shader programs added per phase. Usage: node tests/warmup.mjs [touch]
import { client, serve, sleep } from './lib.mjs';
const touch = process.argv.includes('touch'), site = await serve();
// ponytail: freezes depend on GPU and shader cache, so only the program count decides pass or fail
const A = await client(site.url, { touch, init: `window.GAPS=[];{let l=performance.now();setInterval(()=>{const n=performance.now();if(n-l>150)GAPS.push(Math.round(n-l));l=n},10);const t=setInterval(()=>{if(window.READY){clearInterval(t);GAPS.length=0;window.P0=R.info.programs.length;window.READY_AT=Math.round(performance.now())}},1)}` });
// Shadow depth shaders are listed but allowed: they are tiny and compileAsync cannot prepare them.
// names late programs: what uses them and which cache key fields differ from the closest known program
const LATE = `window.KEYS||=new Set();const o=[];for(const p of R.info.programs)if(!KEYS.has(p.cacheKey)){const a=p.cacheKey.split(',');let best=null;for(const k of KEYS){const b=k.split(',');if(b[0]!==a[0]||b.length!==a.length)continue;const d=a.flatMap((x,i)=>x!==b[i]?[i+': '+b[i].slice(0,30)+' > '+x.slice(0,30)]:[]);if(!best||d.length<best.length)best=d}const u=new Set();scene.traverse(q=>{for(const m of [].concat(q.material||[])){const s=R.properties.get(m).programs;if(s&&[...s.values()].includes(p))u.add(m.type+' '+m.name+' transparent='+m.transparent+' on '+q.type+' visible='+q.visible+' castShadow='+q.castShadow)}});o.push(p.type+' '+p.name+' | '+JSON.stringify(best)+' | '+[...u].slice(0,3).join('; '))}for(const p of R.info.programs)KEYS.add(p.cacheKey);return o`;
let bad = 0;
try {
  const phase = async (name, code, ms) => { const p = await A.run('const p=window.P1??window.P0;return p'); await A.run(code); await sleep(ms); const r = await A.run('const r={g:[...GAPS],p:R.info.programs.length};GAPS.length=0;window.P1=r.p;return r'); console.log(`${touch ? 'touch' : 'desktop'} ${name}: +${r.p - p} programs, freezes ${JSON.stringify(r.g)} ms`); const late = await A.run(LATE); bad += late.filter(l => !l.startsWith('MeshDepthMaterial')).length; for (const l of late) console.log('  late:', l); };
  console.log(`${touch ? 'touch' : 'desktop'}: ready after ${await A.run('return READY_AT')} ms, TOUCH=${await A.run('return TOUCH')}, quality ${await A.run('return cfg.q')}, ${await A.run('return P0')} programs`);
  await A.run(LATE); await phase('menu', '', 3000); await phase('play', 'UI.play();camMode=1', 3000);
  let i = 0; for (const car of ['e46', 'e36', 'f34', 'micra', 'polo', 'astra', 'a3', 'g80']) { const id = String.fromCharCode(97 + i).repeat(8), dx = [6, -6, 12, -12, 18, -18, 24, -24][i++]; await phase('friend in ' + car, `addOther('${id}',{nick:'${car}',car:'${car}',gruz:${i % 3}});const o=others.get('${id}'),v=[Math.round(performance.now()),me.x+${dx},me.z,0,0,0,0,0,900,0,0,0,0,16,0,0,0,100,0,-1];o.off=0;o.buf.push({t:v[0],v});setTimeout(()=>{o.buf[0].v[13]=0},900)`, 2200); }
  for (const car of ['micra', 'polo', 'astra', 'e36', 'e46', 'g80']) await phase('own car changed to ' + car, `cfg.car='${car}';cfg.eng=CARS[cfg.car].eng;rebuild();ghost=0`, 1200);
  await phase('own character on foot', `ghost=0;me.vx=me.vz=0;Foot.exit()`, 2000); console.log('on foot:', await A.run('return Foot.on')); await phase('friend on foot', `const o=[...others.values()][0];o.ghost=0;const v=[...o.buf[0].v.slice(0,20),0,0,0,1,me.x+4,me.z+3,0,1];o.buf=[{t:v[0],v}]`, 2000); await phase('new look', `Look.set([2,2,0,1,0,0,3,1,2,2,1,3,0,0,5,1,2]);Foot.done()`, 1500); await A.run('Foot.off()');
  await phase('police car', `const u=Cop.units[0];me.place(u.car.x+12,u.car.z+12,0)`, 3000); console.log('police visible:', await A.run('return Cop.units[0].m.root.visible'));
  if (A.errors.length) console.log('page errors:', A.errors); console.log(bad || A.errors.length ? `FAIL: ${bad} late programs` : 'PASS');
} finally { await A.close(); site.close(); }
process.exitCode = bad || A.errors.length ? 1 : 0;
