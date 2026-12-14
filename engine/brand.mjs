import { chromium } from 'playwright-core'; import http from 'http'; import fs from 'fs'; import path from 'path';
const root = process.cwd(); const types = { '.js': 'text/javascript', '.html': 'text/html', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }).listen(0);
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage(); page.on('pageerror', e => console.log('ERR', e.message));
await page.goto(`http://127.0.0.1:${srv.address().port}/index.html`); await page.waitForFunction(() => window.READY === true);
fs.mkdirSync('brand', { recursive: true });
if (process.argv[2] === 'thumb') { const d = await page.evaluate(() => window.renderThumb()); fs.writeFileSync('brand/thumb.jpg', Buffer.from(d.split(',')[1], 'base64')); console.log('thumb'); } else for (const k of process.argv.slice(2)) { const d = await page.evaluate(k => window.renderBrand(k), k); fs.writeFileSync(`brand/${k}.png`, Buffer.from(d.split(',')[1], 'base64')); console.log(k); }
await browser.close(); srv.close();
