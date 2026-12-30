// Builds the phone copies of the heavy vendor files (vendor/tel-*.js) from the desktop ones. Usage: node tools/telefon.mjs
// Run again after changing vendor/assets.js, assets2.js, trees.js or cars.js, then update the sizes in index.html (tests/ladowanie.mjs checks them).
import fs from 'node:fs'; import path from 'node:path'; import { gzipSync } from 'node:zlib'; import { ROOT, client, serve } from '../tests/lib.mjs';
const site = await serve(), A = await client(site.url.replace('index.html?test', 'tools/telefon.html')), mb = n => (n / 1048576).toFixed(2) + ' MB';
try {
  for (const k of ['assets', 'trees', 'cars']) { const s = (k === 'cars' ? fs.readFileSync(path.join(ROOT, 'vendor/cars.js'), 'utf8').split('\n')[0] + '\n' : '') + await A.run(`return await ${k}()`) + '\n'; fs.writeFileSync(path.join(ROOT, `vendor/tel-${k}.js`), s); console.log(`tel-${k}.js`, Buffer.byteLength(s), 'bytes,', mb(gzipSync(s).length), 'gzipped'); }
} finally { await A.close(); site.close(); }
