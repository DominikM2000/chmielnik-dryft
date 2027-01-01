// Zero-dependency helpers: static server, headless browser over CDP, local MQTT broker.
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';

export const ROOT = path.resolve(import.meta.dirname, '..');
export const sleep = ms => new Promise(r => setTimeout(r, ms));
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const listen = s => new Promise(r => s.listen(0, '127.0.0.1', () => r(s.address().port)));

export async function serve() {
  const srv = http.createServer((req, res) => {
    const file = path.join(ROOT, decodeURIComponent(new URL(req.url, 'http://x').pathname));
    if (!file.startsWith(ROOT + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'content-type': MIME[path.extname(file)] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  });
  const port = await listen(srv);
  return { url: `http://127.0.0.1:${port}/index.html?test`, close: () => { srv.closeAllConnections(); srv.close(); } };
}

function findBrowser() {
  if (process.env.BROWSER_PATH) return process.env.BROWSER_PATH;
  const pf = [process.env['ProgramFiles(x86)'], process.env.ProgramFiles, process.env.LOCALAPPDATA].filter(Boolean), list = [];
  for (const d of pf) {
    list.push(path.join(d, 'Google/Chrome/Application/chrome.exe'), path.join(d, 'Microsoft/Edge/Application/msedge.exe'));
    const core = path.join(d, 'Microsoft/EdgeCore');
    if (fs.existsSync(core)) for (const v of fs.readdirSync(core)) list.push(path.join(core, v, 'msedge.exe'));
  }
  list.push('/usr/bin/google-chrome', '/usr/bin/chromium', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome');
  const hit = list.find(p => fs.existsSync(p));
  if (!hit) throw Error('No Chrome or Edge found. Set BROWSER_PATH.');
  return hit;
}

// Each client is a separate browser process: a background tab stops rendering, so two tabs cannot test multiplayer.
// init = script run before the page's own code; touch = emulate a phone.
export async function client(url, { init = '', touch = false, fresh = false, sezon = true } = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'chmielnik-')), errors = [], wait = new Map();
  const proc = spawn(findBrowser(), ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + dir, '--no-first-run', '--mute-audio', '--window-size=640,360', 'about:blank'], { stdio: 'ignore' });
  const close = async () => {
    const gone = new Promise(r => proc.once('exit', r)); if (proc.exitCode === null) { proc.kill(); await Promise.race([gone, sleep(3000)]); }
    try { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch { }
  };
  try {
    let page; for (let i = 0; i < 60 && !page; i++) {
      await sleep(250);
      try { const port = fs.readFileSync(path.join(dir, 'DevToolsActivePort'), 'utf8').split('\n')[0]; page = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find(t => t.type === 'page'); } catch { }
    }
    if (!page) throw Error('Browser did not start');
    const ws = new WebSocket(page.webSocketDebuggerUrl); await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = no; }); let n = 0;
    ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id) { wait.get(m.id)?.(m); wait.delete(m.id); } else if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text); };
    const cmd = (method, params = {}) => new Promise(r => { wait.set(++n, r); ws.send(JSON.stringify({ id: n, method, params })); });
    const run = async code => {
      const r = (await cmd('Runtime.evaluate', { expression: `(async()=>{${code}})()`, awaitPromise: true, returnByValue: true })).result;
      if (r?.exceptionDetails) throw Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r?.result?.value;
    };
    await cmd('Runtime.enable'); await cmd('Page.enable');
    if (touch) { await cmd('Emulation.setDeviceMetricsOverride', { width: 800, height: 360, deviceScaleFactor: 2, mobile: true }); await cmd('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 }); }
    // saves made by a test belong to the current season; tests/sezon.mjs starts from older ones
    if (sezon) await cmd('Page.addScriptToEvaluateOnNewDocument', { source: "if(!localStorage.getItem('gruz.sezon'))localStorage.setItem('gruz.sezon','99')" });
    // the game normally starts on foot without a car (tests/garaz.mjs); other tests play as someone who already drove an E46
    if (!fresh) await cmd('Page.addScriptToEvaluateOnNewDocument', { source: "if(!localStorage.getItem('gruz.cfg'))localStorage.setItem('gruz.cfg',JSON.stringify({car:'e46',eng:'s54'}))" });
    if (init) await cmd('Page.addScriptToEvaluateOnNewDocument', { source: init });
    await cmd('Page.navigate', { url });
    for (let i = 0; ; i++) { if (await run('return !!window.READY')) break; if (errors.length || i > 200) throw Error('Game did not reach READY: ' + errors.join('\n')); await sleep(250); }
    return { run, cmd, errors, close };
  } catch (e) { await close(); throw e; }
}

// Minimal MQTT 3.1.1 broker over WebSocket: QoS 0, exact topics, retained messages. delay = ms before CONNACK.
export async function broker({ delay = 0 } = {}) {
  const conns = new Set(), kept = new Map(), srv = http.createServer();
  const frame = d => { const h = d.length < 126 ? Buffer.from([130, d.length]) : Buffer.from([130, 126, d.length >> 8, d.length & 255]); return Buffer.concat([h, d]); };
  const publish = (topic, data) => { const t = Buffer.from(topic), b = Buffer.concat([Buffer.from([t.length >> 8, t.length & 255]), t, data]), l = []; let n = b.length; do { const q = n % 128; n = n >> 7; l.push(n ? q | 128 : q); } while (n); return frame(Buffer.concat([Buffer.from([48, ...l]), b])); };
  srv.on('upgrade', (req, sock) => {
    const key = createHash('sha1').update(req.headers['sec-websocket-key'] + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64');
    sock.write(`HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ${key}\r\nSec-WebSocket-Protocol: mqtt\r\n\r\n`);
    const c = { sock, topics: new Set() }; let raw = Buffer.alloc(0), mq = Buffer.alloc(0); conns.add(c); sock.on('close', () => conns.delete(c)); sock.on('error', () => { });
    const packet = (type, flags, b) => {
      const str = i => b.subarray(i + 2, i + 2 + b.readUInt16BE(i)).toString();
      if (type === 1) setTimeout(() => { if (!sock.destroyed) sock.write(frame(Buffer.from([32, 2, 0, 0]))); }, delay);
      if (type === 8) { for (let i = 2; i < b.length;) { const t = str(i); c.topics.add(t); i += 3 + Buffer.byteLength(t); } sock.write(frame(Buffer.from([144, 3, b[0], b[1], 0]))); for (const t of c.topics) if (kept.has(t)) sock.write(publish(t, kept.get(t))); }
      if (type === 3) { const t = str(0), data = Buffer.from(b.subarray(2 + b.readUInt16BE(0))); if (flags & 1) kept.set(t, data); for (const o of conns) if (o.topics.has(t)) o.sock.write(publish(t, data)); }
      if (type === 12) sock.write(frame(Buffer.from([208, 0])));
    };
    sock.on('data', d => {
      raw = Buffer.concat([raw, d]);
      while (raw.length >= 6) {
        let n = raw[1] & 127, i = 2; if (n === 126) { n = raw.readUInt16BE(2); i = 4; } if (raw.length < i + 4 + n) break;
        const op = raw[0] & 15, mask = raw.subarray(i, i + 4), p = Buffer.from(raw.subarray(i + 4, i + 4 + n)); for (let k = 0; k < n; k++) p[k] ^= mask[k & 3]; raw = raw.subarray(i + 4 + n);
        if (op === 8) { sock.end(Buffer.from([136, 0])); return; } if (op === 2 || op === 0) mq = Buffer.concat([mq, p]);
      }
      while (mq.length >= 2) { let i = 1, n = 0, k = 1, q; do { if (i >= mq.length) return; q = mq[i++]; n += (q & 127) * k; k *= 128; } while (q & 128); if (mq.length < i + n) break; const b = mq.subarray(i, i + n), h = mq[0]; mq = mq.subarray(i + n); packet(h >> 4, h & 15, b); }
    });
  });
  const port = await listen(srv);
  return { url: `ws://127.0.0.1:${port}/mqtt`, close: () => { for (const c of conns) c.sock.destroy(); srv.close(); } };
}
