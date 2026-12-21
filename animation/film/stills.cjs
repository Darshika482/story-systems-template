#!/usr/bin/env node
// Draft stills of the film at chosen times: node film/stills.cjs [film=ep2] [s=scale] [n=samples] t1 t2 ...  -> <film>/stills/t_XX.jpg
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.join(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.ttf': 'font/ttf', '.png': 'image/png' };

function serve() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const file = path.normalize(path.join(ROOT, decodeURIComponent(req.url.split('?')[0])));
      if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end(); return; }
      res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
      fs.createReadStream(file).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => resolve(server));
  });
}

(async () => {
  const args = process.argv.slice(2);
  const film = args[0] && args[0].startsWith('film=') ? args.shift().slice(5).replace(/[^a-z0-9_-]/gi, '') : 'film';
  const OUT = path.join(ROOT, film, 'stills');
  const scale = args[0] && args[0].startsWith('s=') ? args.shift().slice(2) : '0.4';
  const samples = args[0] && args[0].startsWith('n=') ? +args.shift().slice(2) : 1;
  const times = args.map(Number);
  fs.mkdirSync(OUT, { recursive: true });
  const server = await serve();
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 600, height: 900 } });
  page.on('console', (m) => { if (['error', 'warning'].includes(m.type())) console.log(`  ${m.type()}: ${m.text()}`); });
  page.on('pageerror', (e) => console.log(`  pageerror: ${e.message}\n${e.stack}`));
  const t0 = Date.now();
  await page.goto(`http://127.0.0.1:${server.address().port}/${film}/index.html?scale=${scale}${process.env.QX || ''}`);
  await page.waitForFunction(() => window.__ready === true, null, { timeout: 300000 });
  console.log(`loaded in ${((Date.now() - t0) / 1000).toFixed(1)}s`);
  for (const t of times) {
    const t1 = Date.now();
    const url = await page.evaluate(([tt, n]) => window.__film.still(tt, n), [t, samples]);
    const name = `t_${t.toFixed(2).padStart(6, '0')}.jpg`;
    fs.writeFileSync(path.join(OUT, name), Buffer.from(url.split(',')[1], 'base64'));
    console.log(`${name} ${((Date.now() - t1) / 1000).toFixed(2)}s`);
  }
  await browser.close();
  server.close();
})().catch((e) => { console.error(e); process.exit(1); });
