#!/usr/bin/env node
// Draw a film at any frame number, whole or not, at full size.
//   node film/one_frame.cjs film=s7e18 out=/tmp/try 657 657.06 657.12
// For a broken frame (see film/odd_frames.py): 657.06 is the same moment 2 milliseconds later. Compare it with 656 and 658,
// then copy it over <film>/frames/f_00657.jpg and run <film>/encode.sh again.
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.join(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.ttf': 'font/ttf', '.png': 'image/png' };
const args = process.argv.slice(2);
const opt = Object.fromEntries(args.filter((a) => a.includes('=')).map((a) => a.split('=')));
const wanted = args.filter((a) => !a.includes('=')).map(Number);
const FILM = (opt.film || 'film').replace(/[^a-z0-9_-]/gi, '');
const OUT = path.resolve(opt.out || path.join(ROOT, FILM, 'stills'));

(async () => {
  const server = http.createServer((req, res) => {
    const file = path.normalize(path.join(ROOT, decodeURIComponent(req.url.split('?')[0])));
    if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  });
  await new Promise((done) => server.listen(0, '127.0.0.1', done));
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 400, height: 600 } });
  await page.goto(`http://127.0.0.1:${server.address().port}/${FILM}/index.html`);
  await page.waitForFunction(() => window.__ready === true, null, { timeout: 300000 });
  for (const i of wanted) {
    const r = await page.evaluate((n) => window.__film.frame(n), i);
    const file = path.join(OUT, `x_${i}.jpg`);
    fs.writeFileSync(file, Buffer.from(r.url.split(',')[1], 'base64'));
    console.log(file);
  }
  await browser.close();
  server.close();
})();
