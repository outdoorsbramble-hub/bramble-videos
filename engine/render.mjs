import { chromium } from 'playwright-core';
import http from 'http'; import fs from 'fs'; import path from 'path'; import { spawn } from 'child_process';
const root = process.cwd();
const types = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.html': 'text/html', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }).listen(0);
const port = srv.address().port;
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-gpu-sandbox'] });
const page = await browser.newPage();
page.on('console', m => console.log('PAGE:', m.text())); page.on('pageerror', e => console.log('PAGEERR:', e.message));
await page.goto(`http://127.0.0.1:${port}/index.html`);
await page.waitForFunction(() => window.READY === true, null, { timeout: 60000 });
const mode = process.argv[2];
const dec = d => Buffer.from(d.split(',')[1], 'base64');
if (mode === 'stills') {
  fs.mkdirSync('stills', { recursive: true });
  for (const t of process.argv.slice(3).map(Number)) { const t0 = Date.now(); const d = await page.evaluate(t => window.renderAt(t), t); fs.writeFileSync(`stills/s_${t}.jpg`, dec(d));
    const warn = await page.evaluate(() => window.staging ? window.staging() : []); console.log(t, Date.now() - t0, 'ms', warn.length ? 'STAGING: ' + warn.join('; ') : ''); }
} else {
  const { SCENES } = await page.evaluate(() => window.TIMELINE);
  const only = process.argv.slice(3); fs.mkdirSync('parts', { recursive: true });
  for (const [name, a, b] of SCENES) {
    if (only.length && !only.includes(name)) continue;
    const n = Math.round((b - a) * 30); const tmp = `parts/${name}.tmp.mp4`;
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', '-r', '30', tmp], { stdio: ['pipe', 'inherit', 'inherit'] });
    const done = new Promise(r => ff.on('close', r)); const t0 = Date.now();
    for (let i = 0; i < n; i++) { const d = await page.evaluate(t => window.renderAt(t), a + i / 30); if (!ff.stdin.write(dec(d))) await new Promise(r => ff.stdin.once('drain', r)); }
    ff.stdin.end(); const code = await done;
    if (code === 0) fs.renameSync(tmp, `parts/${name}.mp4`);
    console.log(name, n, 'frames', ((Date.now() - t0) / 1000).toFixed(1) + 's', 'exit', code);
  }
}
await browser.close(); srv.close();
