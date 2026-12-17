// Built Like That low-poly renderer: node render.js <episode lowpoly dir (repo-relative)> video|stills [keys or key:t ...] [--scale 0.75]
// Serves built-like-that/ over a local HTTP port, drives page.html in headless Chromium (SwiftShader WebGL), and pipes
// JPEG frames into ffmpeg (scenes/<key>.mp4 next to the episode) or writes PNG stills (stills/<key>_<t>.png).
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os'), { spawn } = require('child_process');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '../..');                     // built-like-that/
const FONTS = path.join(os.homedir(), '.fonts');
const args = process.argv.slice(2); const ep = args[0], mode = args[1];
let scale = 1.0; const rest = [];
for (let i = 2; i < args.length; i++) { if (args[i] === '--scale') scale = parseFloat(args[++i]); else rest.push(args[i]); }
const TYPES = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.ttf': 'font/ttf' };
const srv = http.createServer((req, res) => {
  const u = decodeURIComponent(req.url.split('?')[0]);
  const f = u.startsWith('/fonts/') ? path.join(FONTS, u.slice(7)) : path.join(ROOT, u);
  fs.readFile(f, (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); res.end(d); });
});
srv.listen(0, async () => {
  const port = srv.address().port; const FPS = 30;
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 400, height: 400 } });
  p.on('console', (m) => { if (m.type() === 'error') console.error('page:', m.text()); });
  p.on('pageerror', (e) => console.error('pageerror:', e.message));
  await p.goto(`http://127.0.0.1:${port}/engine/lowpoly/page.html?ep=${ep}&scale=${scale}`);
  await p.waitForFunction(() => window.READY === true, null, { timeout: 120000 });
  const T = await p.evaluate(() => window.BLT.T), order = await p.evaluate(() => window.BLT.order);
  const epDir = path.join(ROOT, ep, '..');
  // (ep04) timing.json = exact scene lengths (frame-rounded) + scene-relative SFX cues, so mix_lowpoly.py needs no 2D render.py
  const sfx = await p.evaluate(() => window.BLT.sfx), lead = await p.evaluate(() => window.BLT.lead), music = await p.evaluate(() => window.BLT.music);
  fs.writeFileSync(path.join(epDir, 'timing.json'), JSON.stringify({ order, lead, fps: FPS, T: Object.fromEntries(order.map((k) => [k, Math.round(T[k] * FPS) / FPS])), sfx, music }, null, 1));
  if (mode === 'stills') {
    fs.mkdirSync(path.join(epDir, 'stills'), { recursive: true });
    for (const kt of rest) {
      const [k, ts] = kt.split(':'); const t = Math.min(parseFloat(ts), T[k] - 0.05);
      const url = await p.evaluate(([k, t]) => window.BLT.frame(k, t, 'image/png'), [k, t]);
      fs.writeFileSync(path.join(epDir, 'stills', `${k}_${t.toFixed(2).padStart(5, '0')}.png`), Buffer.from(url.split(',')[1], 'base64'));
    }
  } else {
    fs.mkdirSync(path.join(epDir, 'scenes'), { recursive: true });
    for (const k of (rest.length ? rest : order)) {
      const n = Math.round(T[k] * FPS); const out = path.join(epDir, 'scenes', `${k}.mp4`); const t0 = Date.now();
      const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
        '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', '-r', String(FPS), out + '.tmp.mp4'], { stdio: ['pipe', 'inherit', 'inherit'] });
      for (let i = 0; i < n; i++) {
        const url = await p.evaluate(([k, t]) => window.BLT.frame(k, t), [k, i / FPS]);
        if (!ff.stdin.write(Buffer.from(url.split(',')[1], 'base64'))) await new Promise((r) => ff.stdin.once('drain', r));
      }
      ff.stdin.end(); await new Promise((r) => ff.on('close', r)); fs.renameSync(out + '.tmp.mp4', out);
      console.log(k, n, 'frames', ((Date.now() - t0) / n).toFixed(0), 'ms/frame');
    }
  }
  console.log(JSON.stringify(T)); await b.close(); srv.close();
});
