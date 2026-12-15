#!/usr/bin/env node
/*
 * Renders the WTFB "What If" 2.5D pages to PNG with the local headless Chromium.
 * Nothing leaves this machine: Three.js draws every image in the browser.
 *
 *   node render.cjs                 # render every job
 *   node render.cjs holmes-sheet    # render one job by name
 *
 * Each page sets window.__result (a PNG data URL) and window.__done = true.
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = __dirname;
const OUT = path.join(ROOT, 'out');

const JOBS = [
  { name: 'holmes-sheet', page: 'pages/sheet.html?char=holmes', file: 'holmes-character-sheet.png' },
  { name: 'you-sheet', page: 'pages/sheet.html?char=you', file: 'you-character-sheet.png' },
  { name: 'backyard', page: 'pages/scene.html?shot=backyard', file: 'scene-backyard-test.png' },
];

const TYPES = {
  '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript',
  '.json': 'application/json', '.png': 'image/png', '.ttf': 'font/ttf', '.css': 'text/css',
};

function serve() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const url = decodeURIComponent(req.url.split('?')[0]);
      const file = path.normalize(path.join(ROOT, url));
      if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
        res.writeHead(404); res.end('not found'); return;
      }
      res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
      fs.createReadStream(file).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => resolve(server));
  });
}

(async () => {
  const only = process.argv.slice(2);
  const jobs = only.length ? JOBS.filter((j) => only.includes(j.name)) : JOBS;
  fs.mkdirSync(OUT, { recursive: true });
  const server = await serve();
  const base = `http://127.0.0.1:${server.address().port}/`;
  const browser = await chromium.launch({
    args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
  });
  try {
    for (const job of jobs) {
      const t0 = Date.now();
      const page = await browser.newPage({ viewport: { width: 800, height: 600 } });
      page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') console.log(`  [${job.name}] ${m.type()}: ${m.text()}`); });
      page.on('pageerror', (e) => console.log(`  [${job.name}] pageerror: ${e.message}`));
      await page.goto(base + job.page);
      await page.waitForFunction(() => window.__done === true, null, { timeout: 600000 });
      const dataUrl = await page.evaluate(() => window.__result);
      const buf = Buffer.from(dataUrl.split(',')[1], 'base64');
      fs.writeFileSync(path.join(OUT, job.file), buf);
      console.log(`${job.name} -> out/${job.file} (${((Date.now() - t0) / 1000).toFixed(1)}s)`);
      await page.close();
    }
  } finally {
    await browser.close();
    server.close();
  }
})().catch((e) => { console.error(e); process.exit(1); });
