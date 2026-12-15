#!/usr/bin/env node
// Evaluate an expression in a loaded film page (window.__dbg / window.__film in scope): node film/probe.cjs [film=ep2] 'expr'
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.ttf': 'font/ttf', '.png': 'image/png' };
const serve = () => new Promise((resolve) => {
  const server = http.createServer((req, res) => {
    const file = path.normalize(path.join(ROOT, decodeURIComponent(req.url.split('?')[0])));
    if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  });
  server.listen(0, '127.0.0.1', () => resolve(server));
});
(async () => {
  const args = process.argv.slice(2);
  const film = args[0] && args[0].startsWith('film=') ? args.shift().slice(5).replace(/[^a-z0-9_-]/gi, '') : 'film';
  const server = await serve();
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 400, height: 600 } });
  page.on('pageerror', (e) => console.log(`pageerror: ${e.message}`));
  await page.goto(`http://127.0.0.1:${server.address().port}/${film}/index.html?scale=0.2`);
  await page.waitForFunction(() => window.__ready === true, null, { timeout: 300000 });
  for (const expr of args) {
    const r = await page.evaluate(`(() => { const D = window.__dbg, F = window.__film; return (${expr}); })()`);
    console.log(typeof r === 'string' ? r : JSON.stringify(r));
  }
  await browser.close(); server.close();
})();
