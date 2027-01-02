// VOICE: push-to-talk without noise suppression, longer ready microphone, listener's reserve, gap counter for the reports (numbers only).
// Two browsers, a local broker, a generated tone instead of a microphone. Usage: node tests/glos.mjs [touch]
import { broker, client, serve, sleep } from './lib.mjs';
const touch = process.argv.includes('touch'), site = await serve(), br = await broker(); let bad = 0; const ok = (c, t) => { console.log((c ? 'PASS ' : 'FAIL ') + t); if (!c) bad++; }, lim = setTimeout(() => { console.log('FAIL time limit'); process.exit(1); }, 240000);
const open = await Promise.allSettled([client(site.url, { touch }), client(site.url, { touch })]), all = open.filter(r => r.status === 'fulfilled').map(r => r.value);
try {
  if (all.length < 2) throw open.find(r => r.status === 'rejected').reason; const [A, B] = all, both = f => Promise.all([f(A), f(B)]);
  const wait = async (p, c, ms = 8000) => { for (let i = 0; i < ms / 100; i++) { if (await p.run(`return !!(${c})`)) return true; await sleep(100); } return false; };
  await both(p => p.run(`Net.URL=['${br.url}'];cfg.vc='hold';Voice.set()`)); await both(p => p.cmd('Runtime.evaluate', { expression: 'Snd.init();Snd.ac.resume();0', userGesture: true }));
  const code = await A.run(`cfg.nick='TestA';await UI.net(()=>Net.create(),'mk','x');return Net.code`); await B.run(`cfg.nick='TestB';await UI.net(()=>Net.join('${code}'),'jn','x')`);
  ok(await wait(A, 'others.size') && await wait(B, 'others.size') && await wait(A, "Snd.ac.state==='running'") && await wait(B, "Snd.ac.state==='running'"), 'both are in the room with sound on');
  await A.run(`window.ASK=[];navigator.mediaDevices.getUserMedia=async q=>{ASK.push(q.audio);const a=Snd.ac,o=a.createOscillator(),d=a.createMediaStreamDestination();o.frequency.value=300;o.connect(d);o.start();return d.stream}`);

  await A.run('Voice.start()'); ok(await wait(A, 'Voice.on'), 'holding the button starts the microphone'); await sleep(5000); const s = await A.run('Voice.stop();return Voice.raport()'); await sleep(900); const h = await B.run('return Voice.raport()');
  ok(await A.run('return ASK.length===1&&Object.values(ASK[0]).every(v=>v===false)'), 'push to talk asks for a microphone without noise and echo suppression'); ok(s.nadane.s >= 4 && s.nadane.brakMs < 300, 'sent, no sound missing: ' + JSON.stringify(s.nadane));
  const q = h.slyszane[0]; ok(q?.[0] === 'TestA' && q[1] > 20 && q[4] === 0, 'the other player hears it, nothing is lost: ' + JSON.stringify(h.slyszane));
  ok(await A.run('return !!Voice.st'), 'the microphone stays ready after the button is released'); ok(await A.run(`const t=window.setTimeout;let ms=0;window.setTimeout=(f,n)=>{ms=Math.max(ms,n);return 0};Voice.later();window.setTimeout=t;return ms===(TOUCH?(IOS?4000:20000):60000)`), 'a computer keeps it for a minute, a phone as before');
  await A.run('Voice.start()'); ok(await wait(A, 'Voice.on') && await A.run('return ASK.length===1'), 'the next words do not open it again'); await A.run('Voice.stop()');

  const m = await A.run(`const b=Voice.nad.brakMs;Voice.start();await new Promise(r=>setTimeout(r,500));const p=Voice.pr,f=p.onaudioprocess;p.onaudioprocess=null;await new Promise(r=>setTimeout(r,1000));p.onaudioprocess=f;await new Promise(r=>setTimeout(r,600));Voice.stop();return Math.round(Voice.nad.brakMs-b)`); ok(m > 700 && m < 1900, 'a second without microphone sound is counted: ' + m + ' ms');

  // ---------- counter on hand-made packets
  const c = await B.run(`await new Promise(r=>setTimeout(r,1200));const id=[...others.keys()][0],o=others.get(id),x=new Float32Array(Voice.N).map((_,i)=>Math.sin(i*.2)*.3),p=()=>btoa(String.fromCharCode(...Adp.enc(x,{p:0,i:0}))),go=k=>Voice.got({from:id,d:p(),...(k===undefined?{}:{k})}),W=ms=>new Promise(r=>setTimeout(r,ms)),R=()=>Voice.rx.get(o.cfg.nick).slice();const out={};
    Voice.rx.clear();const t=Snd.ac.currentTime;go(0);out.zapas=+(o.vt-t-Voice.N/Voice.SR).toFixed(2);await W(300);go(1);out.late=R();await W(1500);go(2);out.gap=R();go(4);out.lost=R();await W(1500);go(0);out.next=R();await W(1500);go();await W(900);go();out.old=R();
    await W(900);go(0);playing=false;go(1);playing=true;await W(1200);go(5);out.menu=R();return out`);
  ok(c.zapas >= .28 && c.zapas <= .33, 'the listener keeps a 0.3 s reserve: ' + c.zapas); ok(c.late[1] === 0, 'a packet 0.3 s later is not a gap'); ok(c.gap[1] === 1 && c.gap[2] > 300 && c.gap[2] < 2500, 'a late packet is one gap: ' + c.gap.map(Math.round)); ok(c.lost[3] === 1 && c.lost[1] === 1, 'a missing packet is counted'); ok(c.next[1] === 1, 'a pause between two sentences is not a gap'); ok(c.old[1] === 1 && c.old[3] === 1, 'an older game without numbers counts nothing'); ok(c.menu[1] === 1 && c.menu[3] === 1, 'time in the menu is not a loss');
  const r = await B.run('return JSON.stringify(Logi.pack().glosy)'); ok(r.includes('"TestA"') && r.length < 400, 'the report has numbers only: ' + r);

  await A.run(`cfg.vc='open';Voice.set()`); ok(await wait(A, 'ASK.length===2') && await A.run('return Object.values(ASK[1]).every(v=>v===true)'), 'the always-on mode still removes noise and echo');
  ok(!A.errors.length && !B.errors.length, 'no page errors ' + [...A.errors, ...B.errors].join('\n'));
} finally { clearTimeout(lim); await Promise.all(all.map(p => p.close())); site.close(); br.close(); }
process.exitCode = bad ? 1 : 0;
