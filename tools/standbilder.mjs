// Rendert die Standbilder aus der gebauten Seite: hero.webp (Ebene „Gestaltung“ auf der Startseite) , vorschau.jpg (Linkvorschau),
// eigen-neu.webp (Redesign, „nachher“). Die Karten der Preisseite macht konzeptkarten.mjs. eigen-alt.webp ist eine Aufnahme der alten Seite vom 26.12.2026 und bleibt.
// Aufruf bei laufender Vorschau: bash tools/mit-browser.sh node tools/standbilder.mjs, danach neu bauen
import { chromium } from 'playwright'; import sharp from 'sharp';
const O = new URL('../site/public/', import.meta.url).pathname, U = process.env.URL || 'http://localhost:4700/', br = await chromium.launch();
const bild = async (b, h, f, css) => { const p = await (await br.newContext({ viewport: { width: b, height: h }, deviceScaleFactor: f, reducedMotion: 'reduce' })).newPage(); await p.goto(U); await p.addStyleTag({ content: css }); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(600); const x = await p.screenshot(); await p.close(); return x; };
await sharp(await bild(1280, 922, 1.5, '.einstieg>*{visibility:hidden}')).webp({ quality: 84 }).toFile(O + 'hero.webp');
await sharp(await bild(1200, 630, 1, '.kopf nav,.kopf .menue,.einstieg .knopf{display:none!important}.schau{padding-top:20px!important}.band{padding:0!important}.band svg{width:min(92cqw,84cqh*.927)!important}.einstieg{padding-bottom:56px!important}.einstieg h1{font-size:82px!important}')).jpeg({ quality: 88 }).toFile(O + 'vorschau.jpg');
await sharp(await bild(1280, 800, 1.25, 'html{}')).webp({ quality: 84 }).toFile(O + 'eigen-neu.webp');
await br.close();
