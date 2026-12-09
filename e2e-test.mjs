// End-to-end browser test: load the real game, click through it with the mouse,
// read the live dialogue line from #status after each step.
import puppeteer from 'puppeteer';
import { createServer } from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
import { extname, join, resolve, normalize, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';

// Paths are relative to this file, so the test runs from any checkout.
const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, 'game');
const shotPath = join(tmpdir(), 'pac-e2e.jpg');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8' };
const server = createServer((req, res) => {
  const path = normalize(join(root, decodeURIComponent(req.url.split('?')[0]).replace(/^\/+/, '')));
  if (!path.startsWith(root) || !existsSync(path)) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': MIME[extname(path)] ?? 'application/octet-stream' });
  res.end(readFileSync(path));
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const port = server.address().port;
const browser = await puppeteer.launch({ args: ['--no-sandbox', '--force-color-profile=srgb'] });
const page = await browser.newPage();
await page.setViewport({ width: 1280, height: 720 });
page.on('pageerror', (e) => console.log('PAGE ERROR:', e.message));
await page.goto(`http://127.0.0.1:${port}/index.html?seed=20261207`, { waitUntil: 'networkidle0' });
await new Promise((r) => setTimeout(r, 500));
const status = () => page.$eval('#status', (el) => el.textContent);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

console.log('status at title:', JSON.stringify(await status()));
await page.mouse.click(640, 360); // begin
await sleep(1200);
console.log('after begin:', JSON.stringify(await status()));
await page.mouse.click(235, 470); // desk: logbook + oilcan + matches
await sleep(3500);
console.log('after desk:', JSON.stringify(await status()));
await page.mouse.click(480, 600); // rug: key
await sleep(2500);
console.log('after rug:', JSON.stringify(await status()));
await page.mouse.move(905, 470); // hover Tomas
await sleep(300);
const cursor = await page.$eval('#game', (el) => el.style.cursor);
console.log('cursor over Tomas:', cursor);
await page.screenshot({ path: shotPath, type: 'jpeg', quality: 88 });
console.log('e2e screenshot saved');
await browser.close();
server.close();
