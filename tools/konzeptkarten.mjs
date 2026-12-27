// Karten auf der Preisseite: Handyansichten von Holtenau und Hotel Nordbad aus den laufenden Vorschauservern.
// Aufruf: bash tools/mit-browser.sh node tools/konzeptkarten.mjs, danach neu bauen
import { chromium } from 'playwright'; import sharp from 'sharp'; import { mkdirSync } from 'node:fs'; import { KONZEPTE } from './konzepte.mjs';
const O = new URL('../site/public/karten/', import.meta.url).pathname; mkdirSync(O, { recursive: true });
const oben = (s) => (p) => p.evaluate((s) => scrollTo({ top: document.querySelector(s).getBoundingClientRect().top + scrollY, behavior: 'instant' }), s);
const KARTEN = { 'holtenau-1': null, 'holtenau-2': oben('#stapeln'), 'nordbad-1': null, 'nordbad-2': oben('.marke-zimmer'), 'nordbad-3': async (p) => { await oben('.marke-zimmer')(p); await p.waitForTimeout(1200); await p.evaluate(() => document.querySelector('a.knopf[data-waehle=kesselhaus]').click()); }, 'nordbad-4': oben('#buchen') };
const br = await chromium.launch({ args: ['--use-angle=metal', '--ignore-gpu-blocklist'] });
try { for (const [n, tu] of Object.entries(KARTEN)) {
  const k = KONZEPTE.find((x) => n.startsWith(x.kurz)), c = await br.newContext({ viewport: { width: 390, height: 734 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true, locale: 'de-DE' }), p = await c.newPage();
  await p.goto(`http://localhost:${process.env.KONZEPT_PORT || k.port}/${k.ordner}/`, { waitUntil: 'load' }); await p.waitForTimeout(4500); if (tu) await tu(p); await p.waitForTimeout(4500);
  await sharp(await p.screenshot()).resize(510, 960, { fit: 'cover' }).webp({ quality: 80 }).toFile(O + n + '.webp'); await c.close(); console.log(n);
} } finally { await br.close(); }
