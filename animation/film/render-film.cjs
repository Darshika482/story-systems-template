#!/usr/bin/env node
// Render the film to numbered JPEG frames, in parallel headless browsers.
//   node film/render-film.cjs [film=film] [scale=1] [workers=3] [from=0] [to=end] [out=<film>/frames] [only=i,j,k]
// film names the episode folder (film = episode 1, ep2 = episode 2).
// Each worker takes every Nth frame. Frames already on disk are skipped, so a stopped render resumes.
// Encode afterwards with <film>/encode.sh.
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.join(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.ttf': 'font/ttf', '.png': 'image/png' };
const opt = Object.fromEntries(process.argv.slice(2).map((a) => a.split('=')));
const SCALE = opt.scale || '1';
const WORKERS = +(opt.workers || 3);
const FILM = (opt.film || 'film').replace(/[^a-z0-9_-]/gi, '');
const OUT = path.resolve(ROOT, opt.out || `${FILM}/frames`);
const ONLY = opt.only ? opt.only.split(',').map(Number) : null;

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

const name = (i) => path.join(OUT, `f_${String(i).padStart(5, '0')}.jpg`);

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const server = await serve();
  const url = `http://127.0.0.1:${server.address().port}/${FILM}/index.html?scale=${SCALE}`;
  const t0 = Date.now();
  let done = 0, samples = 0, total = 0;

  async function worker(k) {
    const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
    const page = await browser.newPage({ viewport: { width: 540, height: 960 } });
    page.on('pageerror', (e) => console.log(`[w${k}] pageerror: ${e.message}`));
    await page.goto(url);
    await page.waitForFunction(() => window.__ready === true, null, { timeout: 600000 });
    const frames = await page.evaluate(() => window.__film.frames);
    const from = +(opt.from || 0), to = Math.min(+(opt.to || frames), frames);
    const mine = (ONLY || Array.from({ length: to - from }, (_, j) => from + j)).filter((i) => i % WORKERS === k && !fs.existsSync(name(i)));
    total += mine.length;
    for (const i of mine) {
      const t1 = Date.now();
      const r = await page.evaluate((n) => window.__film.frame(n), i);
      fs.writeFileSync(name(i), Buffer.from(r.url.split(',')[1], 'base64'));
      done++; samples += r.samples;
      const el = (Date.now() - t0) / 1000;
      console.log(`[w${k}] frame ${i} n=${r.samples} ${((Date.now() - t1) / 1000).toFixed(2)}s | ${done}/${total} done, ${el.toFixed(0)}s elapsed, ~${((total - done) * el / done / 60).toFixed(1)} min left`);
    }
    await browser.close();
  }

  await Promise.all(Array.from({ length: WORKERS }, (_, k) => worker(k)));
  console.log(`finished ${done} frames (${samples} samples) in ${((Date.now() - t0) / 60000).toFixed(1)} min`);
  server.close();
})();
