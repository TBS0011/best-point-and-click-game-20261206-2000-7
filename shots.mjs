// Screenshot the game three ways: title, mid-play, and the lit ending.
// Serves game/ on a local port (like serve.ts), loads each ?shot= scene,
// waits for window.__shotReady, and saves a JPEG.
import puppeteer from 'puppeteer';
import { createServer } from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
import { extname, join, resolve, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('./game', import.meta.url)));
const destDir = fileURLToPath(new URL('./screenshots', import.meta.url));

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
};

const server = createServer((req, res) => {
  const path = normalize(join(root, decodeURIComponent(req.url.split('?')[0]).replace(/^\/+/, '')));
  if (!path.startsWith(root) || !existsSync(path)) {
    res.writeHead(404);
    res.end('not found');
    return;
  }
  res.writeHead(200, { 'Content-Type': MIME[extname(path)] ?? 'application/octet-stream' });
  res.end(readFileSync(path));
});

await new Promise((r) => server.listen(0, '127.0.0.1', r));
const port = server.address().port;
console.log('serving on', port);

const browser = await puppeteer.launch({ args: ['--no-sandbox', '--force-color-profile=srgb'] });
const page = await browser.newPage();
await page.setViewport({ width: 1280, height: 720, deviceScaleFactor: 1 });
page.on('pageerror', (err) => console.log('PAGE ERROR:', err.message));
page.on('console', (msg) => {
  if (msg.type() === 'error') console.log('CONSOLE ERROR:', msg.text());
});

async function shot(query, file) {
  await page.goto(`http://127.0.0.1:${port}/index.html${query}`, { waitUntil: 'networkidle0' });
  await page.waitForFunction('window.__shotReady === true', { timeout: 15000 });
  await new Promise((r) => setTimeout(r, 200));
  await page.screenshot({ path: `${destDir}/${file}`, type: 'jpeg', quality: 90 });
  console.log('wrote', file);
}

await shot('?shot=start&seed=20261207', '1-start.jpg');
await shot('?shot=play&seed=20261207', '2-play.jpg');
await shot('?shot=end&seed=20261207', '3-end.jpg');
await browser.close();
server.close();
