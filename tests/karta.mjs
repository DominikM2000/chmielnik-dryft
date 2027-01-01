// Graphics context taken away: message, return to the same place, no reload in the background, no reload loop, report. Usage: node tests/karta.mjs [touch]
import fs from 'node:fs'; import { client, serve, sleep } from './lib.mjs';
const touch = process.argv.includes('touch'), shot = process.argv.find(a => a.endsWith('.jpg')), site = await serve(), A = await client(site.url, { touch }); let bad = 0; const lim = setTimeout(() => { console.log('FAIL time limit'); process.exit(1); }, 110000);
const run = c => A.run(c), ok = (c, t) => { console.log((c ? 'PASS ' : 'FAIL ') + t); if (!c) bad++; }, until = async (code, ms = 8000) => { for (const e = Date.now() + ms; Date.now() < e; await sleep(100)) try { if (await run('return !!(' + code + ')')) return true; } catch { /* the page is just reloading */ } return false; };
const back = () => until('!window.OLD&&window.READY', 40000), lose = () => run('window.OLD=1;const x=R.getContext().getExtension("WEBGL_lose_context");window.LX=x;x.loseContext()');
try {
  await run('UI.play();ghost=0;me.place(-1700,-700,1);me.vx=me.vz=0'); await sleep(800); await run('score.total=1234'); const p = await run('return [me.x,me.z]');
  await lose(); ok(await until('$("lost")&&$("lost").offsetWidth>0', 1400) && await run('const b=$("lost").querySelector("button").getBoundingClientRect();return /wyłączył grafikę/.test($("lost").textContent)&&b.height>=50&&b.bottom<=innerHeight&&b.right<=innerWidth&&document.elementFromPoint(b.x+b.width/2,b.y+b.height/2).tagName==="BUTTON"'), 'message with a button on top of everything');
  if (shot) { const r = await A.cmd('Page.captureScreenshot', { format: 'jpeg', quality: 60 }); fs.writeFileSync(shot, Buffer.from(r.result.data, 'base64')); }
  ok(await back(), 'the game loads again by itself'); await until('playing', 5000); ok(await run(`return playing&&Math.hypot(me.x-(${p[0]}),me.z-(${p[1]}))<3&&score.total===1234&&!$('lost')`), 'same place, same points'); ok(await run('return !Logi.err.some(e=>/zamknął system/.test(e[0]))'), 'this is not reported as killed by the system');
  // second loss within 3 minutes: no loop
  await lose(); await sleep(3000); ok(await run('return window.OLD===1&&/znowu wyłączył/.test($("lost").textContent)'), 'the second loss in a row waits for the player'); await run('setTimeout(()=>$("lost").querySelector("button").click(),50)'); ok(await back(), 'the button loads the game'); await until('playing', 5000);
  // loss in the background, the phone gives the card back before the player returns; the page then vanishes without saying goodbye
  await run('sessionStorage.removeItem("karta");window.HID=true;Object.defineProperty(document,"hidden",{get:()=>HID,configurable:true})'); await lose(); await sleep(600); await run('LX.restoreContext()'); await sleep(2200); ok(await run('return window.OLD===1') && !A.errors.length, 'no reload in the background, a returned card breaks nothing ' + A.errors.join(' '));
  await run('addEventListener("pagehide",()=>sessionStorage.setItem("zyje","[77,0]"));HID=false;document.dispatchEvent(new Event("visibilitychange"))'); ok(await back(), 'reloads when the player comes back'); ok(await run('return Logi.err.some(e=>e[0]==="grę zamknął system w czasie jazdy po 77 s")&&!Logi.err.some(e=>/TypeError/.test(e[0]))'), 'a page killed by the system is reported ' + await run('return JSON.stringify(Logi.err)'));
  ok(!A.errors.length, 'no page errors ' + A.errors.join('\n'));
} catch (e) { ok(false, e.stack || e); } finally { clearTimeout(lim); await A.close(); site.close(); }
process.exitCode = bad ? 1 : 0;
