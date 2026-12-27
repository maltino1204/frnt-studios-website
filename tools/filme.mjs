// Filmt die eigenen Projekte Bild für Bild: Uhr der Seite angehalten, Animationen schrittweise, dazu eine ruhige Scrollfahrt.
// Aufruf: node tools/filme.mjs [name …]   Ergebnis: site/quelle/filme/<name>-<d|m>.mp4 und das passende erste Bild als WebP
import { chromium } from 'playwright'; import sharp from 'sharp'; import { execFileSync } from 'node:child_process'; import { mkdirSync, rmSync, existsSync, writeFileSync, statSync, copyFileSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { filmfarbe } from './filmfarbe.mjs';
const Q = new URL('../site/quelle/', import.meta.url).pathname, T = tmpdir() + '/frnt-filme/', FPS = 25, w = (ms) => new Promise((r) => setTimeout(r, ms));
mkdirSync(Q + 'filme', { recursive: true }); mkdirSync(Q + 'arbeiten', { recursive: true }); mkdirSync(T, { recursive: true });
const werkzeug = T + 'film'; if (!existsSync(werkzeug)) execFileSync('swiftc', ['-O', new URL('./film.swift', import.meta.url).pathname, '-o', werkzeug], { stdio: 'inherit' });
// Haltepunkte [Computer], [Handy] als [Anfang der Überschrift, ihr Abstand vom oberen Schirmrand in px]: So steht in Ruhe nie eine halbe Überschrift am Rand. Zuletzt: Sekunden Ruhe am Anfang
const L = {
  obk: ['https://onlybadkids.org/', [['Good families', 170], ['No Comment', 250]], [['Good families', 200], ['No Comment', 18]], 2.3, 'w'] /* w: flaches Fenster, passend zur weiten Öffnung */,
  statement: ['https://my-statement.de/', [['14 Statements', 170], ['Emotionally absent', 466]], [['14 Statements', 150], ['Out of office', 475]], 1.4],
  comy: ['https://comy.store/', [['So könnte', 200], ['Du gestaltest', 290]], [['So könnte', 170], ['Du gestaltest', 170]], 1.4],
  viso: ['https://viso-app.de/', [['Hängt bei', 190], ['Gleiches Prinzip', 240]], [['Hängt bei', 300], ['Gleiches Prinzip', 285]], 2.4] };
const nur = process.argv.slice(2), weich = (t) => t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
const br = await chromium.launch({ args: ['--use-angle=metal', '--ignore-gpu-blocklist'] });
for (const [k, [url, dh, mh, start, flach]] of Object.entries(L)) for (const [art, b, h, f] of flach ? [['w', 1440, 594, 1], ['m', 390, 500, 1.5]] : [['d', 1440, 900, 1], ['m', 390, 844, 1.5]]) {
  if (nur.length && !nur.includes(k) && !nur.includes(k + '-' + art)) continue;
  const c = await br.newContext({ viewport: { width: b, height: h }, deviceScaleFactor: f, locale: 'de-DE' }), p = await c.newPage(), O = T + k + art + '/'; rmSync(O, { recursive: true, force: true }); mkdirSync(O);
  await p.clock.install(); await p.goto(url, { waitUntil: 'load', timeout: 60000 }); await w(4500);
  for (const t of ['Alle ablehnen', 'Ablehnen', 'Nur notwendige', 'Decline']) { const n = p.getByRole('button', { name: t, exact: true }).first(); if (await n.isVisible().catch(() => false)) { await n.click().catch(() => {}); await w(800); break; } }
  // einmal durchrollen, damit verzögert geladene Bilder da sind
  for (let y = 0; y <= h * 3.2; y += h * .5) { await p.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), y); await w(350); } await p.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await w(1800);
  await p.clock.pauseAt(new Date(Date.now() + 60000)); await w(300);
  const [y1, y2] = await p.evaluate((l) => l.map(([t, ab]) => { const e = [...document.querySelectorAll('h1,h2,h3'), ...document.querySelectorAll('p,b,strong,span')].find((e) => e.getBoundingClientRect().height > 2 && e.textContent.trim().toLowerCase().startsWith(t.toLowerCase())); if (!e) throw new Error('Überschrift fehlt: ' + t); return Math.round(e.getBoundingClientRect().top + scrollY - ab); }), art === 'm' ? mh : dh), plan = [[start, 0, 0], [1.5, 0, y1], [.9, y1, y1], [1.5, y1, y2], [.9, y2, y2], [1.5, y2, 0]], dauer = plan.reduce((s, x) => s + x[0], 0), N = Math.round(dauer * FPS), cdp = await c.newCDPSession(p); const t0 = Date.now();
  for (let i = 0; i < N; i++) {
    let t = i / FPS, y = 0; for (const [d, v, z] of plan) { if (t < d) { y = v + (z - v) * weich(t / d); break; } t -= d; }
    await p.evaluate(([y, dt]) => { scrollTo({ top: y, behavior: 'instant' }); for (const a of document.getAnimations()) { if (a.timeline !== document.timeline) continue; try { if (a.playState === 'running') { a.pause(); a.__t = +a.currentTime || 0; } if (a.__t === undefined) continue; a.__t += dt; const e = a.effect.getComputedTiming().endTime; if (a.__t >= e) { a.__t = undefined; a.finish(); } else a.currentTime = a.__t; } catch {} } }, [y, 1000 / FPS]);
    await p.clock.runFor(1000 / FPS);
    const { data } = await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 93, clip: { x: 0, y: await p.evaluate(() => scrollY), width: b, height: h, scale: f } }); const roh = Buffer.from(data, 'base64');
    writeFileSync(O + String(i).padStart(4, '0') + '.jpg', art !== 'm' ? await sharp(roh).resize({ width: 1280 }).jpeg({ quality: 94 }).toBuffer() : roh);
    if (!i) await sharp(roh).webp({ quality: 86 }).toFile(Q + `arbeiten/${k}-${art}.webp`);
  }
  await c.close(); const ziel = Q + `filme/${k}-${art}.mp4`; const meldung = execFileSync(werkzeug, [O, T + 'roh.mp4', FPS, art === 'm' ? 900000 : 1700000]).toString().trim(); copyFileSync(T + 'roh.mp4', ziel); filmfarbe(ziel); console.log(k, art, meldung, Math.round(statSync(ziel).size / 1024) + ' KB', Math.round((Date.now() - t0) / 1000) + ' s');
  // Kontrollstreifen
  const s = [0, .15, .35, .5, .65, .8, .95].map((x) => O + String(Math.floor(x * N)).padStart(4, '0') + '.jpg'), sw = art === 'm' ? 180 : 384;
  await sharp({ create: { width: sw * 7, height: 240, channels: 3, background: '#888' } }).composite(await Promise.all(s.map(async (x, i) => ({ input: await sharp(x).resize(sw - 4, 240).toBuffer(), left: i * sw, top: 0 })))).jpeg().toFile(T + `streifen-${k}-${art}.jpg`);
  rmSync(O, { recursive: true, force: true });
}
await br.close();
