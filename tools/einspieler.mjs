// Schneidet Filme aus Bildern und Kampagnenfilmen, ohne Oberflächentext. Beim Wechsel schiebt das nächste Bild in 640 ms von rechts.
// start-d: die vier eigenen Projekte im Wechsel, nur noch für den Markenfilm (marke/film). paar-m: Viso und My Statement. buero-d, flur-d: Kampagnenfilme von OBK. <name>-k: kleine Fassung eines fertigen Films für das Handy.
// Aufruf: bash tools/mit-browser.sh node tools/einspieler.mjs <ordner mit den Filmen, bei OBK public/hero> [start-d paar-m buero-d flur-d klein]
import { chromium } from 'playwright'; import sharp from 'sharp'; import { execFileSync } from 'node:child_process'; import http from 'node:http'; import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join } from 'node:path'; import { filmfarbe } from './filmfarbe.mjs';
const Q = new URL('../site/quelle/', import.meta.url).pathname, T = tmpdir() + '/frnt-filme/', K = T + 'quellen/', FPS = 25, ein = process.argv[2], nur = process.argv.slice(3), W = .64; mkdirSync(K + 'orb', { recursive: true });
const werkzeug = T + 'film'; if (!existsSync(werkzeug)) execFileSync('swiftc', ['-O', new URL('./film.swift', import.meta.url).pathname, '-o', werkzeug], { stdio: 'inherit' });
const br = await chromium.launch();

/* Standbilder und Punktkugel kommen von den laufenden Websites der Projekte */
const BILDER = { tshirt: 'https://comy.store/api/media/produkt-766-946d05e09e-9618239b83563ac0.png', pulli: 'https://my-statement.de/bilder/nacht-peaked-1600.jpg', cap: 'https://my-statement.de/bilder/nacht-cap-1600.jpg', shirt: 'https://my-statement.de/bilder/nacht-sorry-1600.jpg' };
if (!nur.length || nur.some((x) => /^(start|paar)/.test(x))) {
  for (const [n, u] of Object.entries(BILDER)) if (!existsSync(K + n)) { const a = await fetch(u); if (!a.ok) throw new Error(u + ' ' + a.status); writeFileSync(K + n, Buffer.from(await a.arrayBuffer())); }
  if (readdirSync(K + 'orb').length < 80) { const p = await (await br.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2.2 })).newPage(); await p.clock.install(); await p.goto('https://viso-app.de/', { waitUntil: 'load' }); await p.waitForTimeout(3500);
    await p.addStyleTag({ content: '*{visibility:hidden!important}.orb canvas{visibility:visible!important}html,body{background:#f3f0e8!important}' }); await p.clock.pauseAt(new Date(Date.now() + 60000)); const r = await p.evaluate(() => { const r = document.querySelector('.orb canvas').getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; });
    for (let i = 0; i < 80; i++) { await p.clock.runFor(1000 / FPS); await p.screenshot({ path: `${K}orb/${String(i).padStart(3, '0')}.png`, clip: r }); } await p.close(); }
}

// Film: [Datei, Dauer in s, Ausschnitt b × h, x am Anfang, x am Ende, y], der Ausschnitt fährt mit
// Ein Foto, das nicht bis oben reicht, setzt sich mit seinem obersten Streifen (Wand, Vorhang) fort: So passt der Kopf ins Bild, links und rechts stehen die Nachbarfotos.
// Bild: { d: Dauer, lagen: [[Bild, Faktor, x, y der linken oberen Ecke im Ziel]], grund, zug: Weg nach links in px }; Kugel: { d, kugel: [Faktor, Mitte x, Mitte y] }
const D = 2.6, L = {
  'start-d': { gross: [1280, 800], rate: 2800000, teile: [
    { d: D, grund: '#fff', zug: 36, lagen: [['tshirt', 1.28, 285, 55]] },
    ['boat', D, 1400, 875, 430, 490, 205],
    { d: D, grund: '#f3f0e8', kugel: [1.08, 640, 400] },
    { d: D, zug: 24, lagen: [['cap', .5, -538, 88], ['pulli', .5, 262, 88], ['shirt', .5, 1062, 88]] }] },
  'paar-m': { gross: [500, 1100], rate: 900000, teile: [{ d: D, grund: '#f3f0e8', kugel: [.72, 250, 550] }, { d: D, zug: 14, lagen: [['pulli', .56, -225, 70]] }] },
  'buero-d': { gross: [1280, 800], rate: 1500000, teile: [['forecourt', 4.2, 1400, 875, 170, 130, 170], ['office', 5.2, 1400, 875, 270, 300, 205]] },
  'flur-d': { gross: [1280, 800], rate: 1500000, teile: [['corridor', 5.4, 1400, 875, 470, 510, 125], ['forecourt', 5.4, 1400, 875, 170, 130, 170]] } };
const KLEIN = (process.env.KLEIN || 'nordbad stilling holtenau vorderhaus grossmarkt').split(' '); // nur einzelne: KLEIN=comy … klein

const server = http.createServer((q, r) => { if (q.url === '/') { r.writeHead(200, { 'Content-Type': 'text/html' }); return r.end(''); } const n = decodeURIComponent(q.url.slice(1)), f = [join(ein, n), Q + 'filme/' + n, K + n].find((x) => existsSync(x)); r.writeHead(f ? 200 : 404); r.end(f && readFileSync(f)); }).listen(0), port = await new Promise((r) => server.on('listening', () => r(server.address().port)));
const p = await br.newPage(); await p.goto(`http://localhost:${port}/`);
await p.evaluate(() => { window.V = {}; window.B = {};
  const roh = async (n) => (await fetch('/' + n)).blob(); window.film = async (n) => { if (V[n]) return V[n].duration; const v = document.createElement('video'); v.muted = true; v.src = URL.createObjectURL(new Blob([await roh(n + '.mp4')], { type: 'video/mp4' })); await new Promise((r, x) => { v.onloadeddata = r; v.onerror = () => x(new Error(n)); }); V[n] = v; return v.duration; };
  window.bild = async (n) => B[n] ||= await createImageBitmap(await roh(n));
  window.auf = async (n, t) => { const v = V[n]; if (Math.abs(v.currentTime - t) < 1e-3) return; v.currentTime = t; await new Promise((r) => { v.onseeked = r; }); };
  window.male = async (x, teil, z, dx, B0, H0) => { z = Math.max(0, z);
    if (Array.isArray(teil)) { const [n, d, bw, bh, x0, x1, y] = teil; await auf(n, z + .02); x.drawImage(V[n], x0 + (x1 - x0) * Math.min(1, z / d), y, bw, bh, dx, 0, B0, H0); return; }
    x.save(); x.beginPath(); x.rect(dx, 0, B0, H0); x.clip(); x.fillStyle = teil.grund || '#000'; x.fillRect(dx, 0, B0, H0); x.globalCompositeOperation = teil.lagen && teil.grund ? 'multiply' : 'source-over'; const zug = (teil.zug || 0) * Math.min(1, z / teil.d);
    for (const [n, f, lx, ly] of teil.lagen || []) { const b = await bild(n); if (!teil.grund && ly > 0) x.drawImage(b, 0, 0, b.width, 10, dx + lx - zug, 0, b.width * f, ly + 1); x.drawImage(b, dx + lx - zug, ly, b.width * f, b.height * f); }
    if (teil.kugel) { const [f, mx, my] = teil.kugel, b = await bild('orb/' + String(Math.min(79, Math.round(z * 25))).padStart(3, '0') + '.png'); x.drawImage(b, dx + mx - 610 * f, my - 566 * f, b.width * f, b.height * f); }
    x.restore(); };
});
async function schreiben(name, N, B, H, rate, je, poster) {
  const O = T + name + '/'; rmSync(O, { recursive: true, force: true }); mkdirSync(O);
  for (let i = 0; i < N; i++) { const roh = Buffer.from(await je(i / FPS), 'base64'); writeFileSync(O + String(i).padStart(4, '0') + '.jpg', roh); if (!i && poster) await sharp(roh).webp({ quality: 80 }).toFile(Q + `arbeiten/${name}.webp`); }
  console.log(name, execFileSync(werkzeug, [O, T + 'roh.mp4', FPS, rate]).toString().trim()); copyFileSync(T + 'roh.mp4', Q + `filme/${name}.mp4`); filmfarbe(Q + `filme/${name}.mp4`); if (!process.env.BEHALTEN) rmSync(O, { recursive: true, force: true });
}
for (const [art, { gross: [B, H], rate, teile }] of Object.entries(L)) {
  if (nur.length && !nur.includes(art)) continue; const lang = (x) => x.d || x[1]; for (const x of teile) if (Array.isArray(x)) await p.evaluate((n) => film(n), x[0]);
  await schreiben(art, Math.round(teile.reduce((s, x) => s + lang(x), 0) * FPS), B, H, rate, (t) => { let k = 0; while (t >= lang(teile[k]) - 1e-9) t -= lang(teile[k++]);
    return p.evaluate(async ({ B, H, t, a, da, b, W }) => { const c = window.C ||= document.createElement('canvas'); if (c.width !== B || c.height !== H) { c.width = B; c.height = H; } const x = c.getContext('2d'); x.imageSmoothingQuality = 'high';
      const e = Math.max(0, (t - (da - W)) / W), g = e < .5 ? 4 * e ** 3 : 1 - (-2 * e + 2) ** 3 / 2; await male(x, a, t, e ? -B * g : 0, B, H); if (e) await male(x, b, 0, B * (1 - g), B, H); return c.toDataURL('image/jpeg', .94).split(',')[1]; }, { B, H, t, a: teile[k], da: lang(teile[k]), b: teile[(k + 1) % teile.length], W }); }, true);
}
if (!nur.length || nur.includes('klein')) for (const n of KLEIN) { const q = n + (existsSync(Q + `filme/${n}-w.mp4`) ? '-w' : '-d'), hoch = q.endsWith('w') ? 330 : 500, dauer = await p.evaluate((n) => film(n), q);
  await schreiben(n + '-k', Math.floor(dauer * FPS), 800, hoch, 560000, (t) => p.evaluate(async ([n, t, h]) => { const c = Object.assign(window.C2 ||= document.createElement('canvas'), { width: 800, height: h }), x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; await auf(n, t + .001); x.drawImage(V[n], 0, 0, 800, h); return c.toDataURL('image/jpeg', .94).split(',')[1]; }, [q, t, hoch]), false); }
await br.close(); server.close();
