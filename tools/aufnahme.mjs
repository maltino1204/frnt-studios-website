// Bildfolge einer Seite, um Bewegung zu beurteilen.
// node tools/aufnahme.mjs <url> --out <ordner> [--breite 1440] [--hoehe 900] [--zeiten 0,200,600,1200,2500]
//      [--scroll 0,0.5,1,2]  (in Bildschirmhöhen)  [--reduziert] [--ohnejs] [--webkit]
import { chromium, webkit, devices } from 'playwright';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
const a = process.argv.slice(2);
const o = (n, d) => { const i = a.indexOf('--' + n); return i < 0 ? d : a[i + 1]; };
const f = (n) => a.includes('--' + n);
const url = a[0], out = o('out', 'shots'), w = +o('breite', 1440), h = +o('hoehe', w < 600 ? 844 : 900);
mkdirSync(out, { recursive: true });
const b = await (f('webkit') ? webkit : chromium).launch();
const mobil = w < 700;
const ctx = await b.newContext({ ...(mobil ? { userAgent: devices['iPhone 14'].userAgent, isMobile: true, hasTouch: true } : {}), viewport: { width: w, height: h }, deviceScaleFactor: mobil ? 2 : 1, reducedMotion: f('reduziert') ? 'reduce' : 'no-preference', javaScriptEnabled: !f('ohnejs') });
const p = await ctx.newPage();
p.on('console', (m) => m.type() === 'error' && console.log('KONSOLE', m.text()));
p.on('pageerror', (e) => console.log('FEHLER', e.message));
p.on('requestfailed', (r) => console.log('FEHLT', r.url()));
const s = `${w}${f('reduziert') ? '-red' : ''}${f('ohnejs') ? '-nojs' : ''}${f('webkit') ? '-wk' : ''}`;
await p.goto(url, { waitUntil: 'load' });
let t = 0;
for (const z of o('zeiten', '0,300,1000,2500').split(',').map(Number)) { await p.waitForTimeout(Math.max(0, z - t)); t = z; await p.screenshot({ path: join(out, `${s}-t${z}.png`) }); }
for (const v of o('scroll', '').split(',').filter(Boolean).map(Number)) {
  if (f('ohnejs')) break;
  const ziel = v * h; let y = await p.evaluate(() => scrollY);
  while (Math.abs(ziel - y) > 2) { y += Math.max(-140, Math.min(140, ziel - y)); await p.evaluate((n) => scrollTo({ top: n, behavior: 'instant' }), y); await p.waitForTimeout(24); }
  await p.waitForTimeout(700); await p.screenshot({ path: join(out, `${s}-s${v}.png`) });
}
if (!f('ohnejs')) console.log(await p.evaluate(() => JSON.stringify({ hoehe: document.documentElement.scrollHeight, ueberlauf: document.documentElement.scrollWidth - innerWidth })));
if (f('voll')) await p.screenshot({ path: join(out, `${s}-voll.png`), fullPage: true });
await b.close();
