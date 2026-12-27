// Filmt die fünf Konzept-Websites aus dem fertigen Bau, Bild für Bild: Uhr angehalten, Animationen und eingebettete Videos laufen schrittweise mit,
// dazu Scrollfahrt und echte Bedienung (Klicks, Regler, Zeiger). Die letzten Bilder blenden in das erste über, damit die Schleife nicht springt.
// Aufruf: bash tools/mit-browser.sh node tools/konzeptfilme.mjs <bau-ordner> [hotel stilling-m …] [--probe|--bild]   (--probe: nur Kontrollstreifen mit 5 B/s, keine Dateien in site/quelle; --bild: nur das Standbild, ohne Film)
import { chromium } from 'playwright'; import sharp from 'sharp'; import http from 'node:http'; import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync, existsSync, writeFileSync, statSync, copyFileSync, createReadStream } from 'node:fs'; import { tmpdir } from 'node:os'; import { join, extname } from 'node:path'; import { filmfarbe } from './filmfarbe.mjs';
import { FAHRTEN } from './konzeptfahrten.mjs';
const Q = new URL('../site/quelle/', import.meta.url).pathname, T = tmpdir() + '/frnt-filme/', [bau, ...rest] = process.argv.slice(2), probe = rest.includes('--probe'), nurBild = rest.includes('--bild'), nur = rest.filter((x) => !x.startsWith('--'));
const FPS = probe ? 5 : 25, BLENDE = probe ? 2 : 12, w = (ms) => new Promise((r) => setTimeout(r, ms));
for (const o of [Q + 'filme', Q + 'arbeiten', T]) mkdirSync(o, { recursive: true });
const werkzeug = T + 'film'; if (!existsSync(werkzeug)) execFileSync('swiftc', ['-O', new URL('./film.swift', import.meta.url).pathname, '-o', werkzeug], { stdio: 'inherit' });

const ART = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.avif': 'image/avif', '.mp4': 'video/mp4', '.woff2': 'font/woff2', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png' };
const server = http.createServer((q, r) => {
  let d = join(bau, decodeURIComponent(q.url.split('?')[0])); if (d.endsWith('/')) d += 'index.html';
  if (!existsSync(d) || statSync(d).isDirectory()) { r.writeHead(404); return r.end(); }
  const g = statSync(d).size, t = ART[extname(d)] || 'application/octet-stream', m = /bytes=(\d+)-(\d*)/.exec(q.headers.range || '');
  if (m) { const a = +m[1], e = m[2] ? +m[2] : g - 1; r.writeHead(206, { 'content-type': t, 'content-range': `bytes ${a}-${e}/${g}`, 'accept-ranges': 'bytes', 'content-length': e - a + 1 }); return createReadStream(d, { start: a, end: e }).pipe(r); }
  r.writeHead(200, { 'content-type': t, 'content-length': g, 'accept-ranges': 'bytes' }); createReadStream(d).pipe(r);
}).listen(0); await new Promise((r) => server.on('listening', r)); const U = `http://localhost:${server.address().port}/`;

/* Videos hören auf unsere Uhr: play() merkt sich nur den Wunsch, weiter() stellt sie Bild für Bild */
const videoUhr = () => {
  const P = HTMLMediaElement.prototype;
  P.play = function () { if (!this.__an) { this.__an = true; this.preload = 'auto'; if (!this.networkState) this.load(); this.dispatchEvent(new Event('play')); this.dispatchEvent(new Event('playing')); } return Promise.resolve(); };
  P.pause = function () { if (this.__an) { this.__an = false; this.dispatchEvent(new Event('pause')); } };
  Object.defineProperty(P, 'paused', { get() { return !this.__an; } });
  window.__weiter = async (dt) => { for (const v of document.querySelectorAll('video')) {
    if (v.autoplay && v.__an === undefined) v.play(); if (!v.__an || v.readyState < 1) continue;
    let t = v.currentTime + dt; if (t >= v.duration - .02) { if (v.loop) t = 0; else { v.__an = false; v.dispatchEvent(new Event('ended')); continue; } }
    await new Promise((r) => { const e = () => { clearTimeout(z); r(); }, z = setTimeout(e, 1500); v.addEventListener('seeked', e, { once: true }); v.currentTime = t; }); } };
};
const weich = (t) => t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
const br = await chromium.launch({ args: ['--use-angle=metal', '--ignore-gpu-blocklist'] });
try { for (const [k, f] of Object.entries(FAHRTEN)) for (const [art, b, h, fak] of f.weit ? [['w', 1728, 713, 1], ['m', 480, 616, 1.5]] : [['d', 1440, 900, 1], ['m', 390, 844, 1.5]]) {
  if (nur.length && !nur.includes(k) && !nur.includes(k + '-' + art)) continue;
  const hand = art === 'm', c = await br.newContext({ viewport: { width: b, height: h }, deviceScaleFactor: fak, hasTouch: hand, isMobile: hand, locale: 'de-DE', timezoneId: 'Europe/Berlin' }), p = await c.newPage(), O = T + k + art + '/', t0 = Date.now();
  p.on('pageerror', (e) => console.log(k, art, 'FEHLER', e.message)); rmSync(O, { recursive: true, force: true }); mkdirSync(O);
  await p.addInitScript(videoUhr); await p.clock.install(); await p.goto(U + f.ordner + '/', { waitUntil: 'load' }); if (f.stil) await p.addStyleTag({ content: f.stil }); await w(2500);
  const H = await p.evaluate(() => document.documentElement.scrollHeight), rolle = (y) => p.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), y);
  for (let y = 0; y <= H; y += h * .7) { await rolle(y); await w(160); } await rolle(0); await w(1500);
  if (f.vorher) await f.vorher(p, hand); await w(f.ruhe ?? 1500); await p.clock.pauseAt(new Date(Date.now() + 60000)); await w(300);
  // Ziel: Zahl (px) oder [Auswahl, Anteil der Strecke im Abschnitt 0–1, Versatz in px]
  const ziel = (z) => typeof z === 'number' ? z : p.evaluate(([s, a = 0, v = 0]) => { const e = document.querySelector(s); if (!e) throw new Error('fehlt: ' + s); const r = e.getBoundingClientRect(); return Math.round(r.top + scrollY + a * Math.max(0, r.height - innerHeight) + v); }, z);
  const plan = []; let vor = 0; for (const s of hand && f.handy || f.fahrt) { const y = s.nach === undefined ? vor : await ziel(s.nach); plan.push({ d: s.s, v: vor, z: y, tu: s.tu, waehrend: s.waehrend }); vor = y; }
  const N = Math.round(plan.reduce((s, x) => s + x.d, 0) * FPS), cdp = await c.newCDPSession(p);
  for (let i = 0; i < N; i++) {
    let t = i / FPS + 1e-6, a = plan[0]; for (a of plan) { if (t < a.d) break; t -= a.d; } const e = Math.min(1, t / a.d);
    if (a.tu && !a.getan) { a.getan = true; await a.tu(p, hand); } if (a.waehrend) await a.waehrend(p, e, hand);
    await p.evaluate(async ([y, dt]) => { scrollTo({ top: y, behavior: 'instant' }); await __weiter(dt / 1000); for (const a of document.getAnimations()) { if (a.timeline !== document.timeline) continue; try { if (a.playState === 'running') { a.pause(); a.__t = +a.currentTime || 0; } if (a.__t === undefined) continue; a.__t += dt; const e = a.effect.getComputedTiming().endTime; if (a.__t >= e) { a.__t = undefined; a.finish(); } else a.currentTime = a.__t; } catch {} } }, [a.v + (a.z - a.v) * weich(e), 1000 / FPS]);
    await p.clock.runFor(1000 / FPS);
    const { data } = await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 93, clip: { x: 0, y: await p.evaluate(() => scrollY), width: b, height: h, scale: hand ? 1 : fak } }), roh = Buffer.from(data, 'base64');
    writeFileSync(O + String(i).padStart(4, '0') + '.jpg', await sharp(roh).resize(hand ? { width: 584, height: f.weit ? 750 : 1266, fit: 'fill' } : { width: 1280, height: f.weit ? 528 : 800, fit: 'fill' }).jpeg({ quality: 94 }).toBuffer());
    if (!i) await sharp(roh).webp({ quality: 86 }).toFile(probe ? T + `${k}-${art}.webp` : Q + `arbeiten/${k}-${art}.webp`);
    if (nurBild) break;
  }
  if (nurBild) { await c.close(); rmSync(O, { recursive: true, force: true }); console.log(k, art, 'Standbild'); continue; }
  const datei = (i) => O + String(i).padStart(4, '0') + '.jpg';
  for (let i = 1; i <= BLENDE; i++) { const n = datei(N - BLENDE - 1 + i), x = await sharp(datei(0)).ensureAlpha(weich(i / (BLENDE + 1))).png().toBuffer(); writeFileSync(n, await sharp(n).composite([{ input: x }]).jpeg({ quality: 94 }).toBuffer()); }
  await c.close(); let meldung = 'Probe';
  if (!probe) { const z = Q + `filme/${k}-${art}.mp4`; meldung = execFileSync(werkzeug, [O, T + 'roh.mp4', FPS, hand ? 900000 : 1700000]).toString().trim(); copyFileSync(T + 'roh.mp4', z); filmfarbe(z); meldung += ' ' + Math.round(statSync(z).size / 1024) + ' KB'; }
  const n = 18, sw = hand ? 180 : 400, sh = hand ? (f.weit ? 231 : 390) : f.weit ? 165 : 250, sp = hand ? 9 : 6;
  await sharp({ create: { width: sw * sp, height: (sh + 4) * Math.ceil(n / sp), channels: 3, background: '#888' } }).composite(await Promise.all([...Array(n)].map(async (_, i) => ({ input: await sharp(datei(Math.floor(i / n * N))).resize(sw - 4, sh, { fit: 'fill' }).toBuffer(), left: i % sp * sw, top: Math.floor(i / sp) * (sh + 4) })))).jpeg({ quality: 86 }).toFile(T + `streifen-${k}-${art}.jpg`);
  rmSync(O, { recursive: true, force: true }); console.log(k, art, N / FPS + ' s Film', meldung, Math.round((Date.now() - t0) / 1000) + ' s', T + `streifen-${k}-${art}.jpg`);
} } finally { await br.close(); server.close(); }
