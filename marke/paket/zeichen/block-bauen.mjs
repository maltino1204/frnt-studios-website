// Schreibt block-daten.mjs und alle Dateien in marke/paket/zeichen/block/.
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
const hier = path.dirname(new URL(import.meta.url).pathname), sharp = createRequire(import.meta.url)('sharp');
const t = JSON.parse(fs.readFileSync(path.join(hier, '../../logo/tiefe/tiefe.json'))), { teile, m, r, loch, kugel, platten, pk, pkug } = t;
fs.writeFileSync(path.join(hier, 'block-daten.mjs'), '// Erzeugt von block-bauen.mjs, nicht von Hand ändern.\nexport const DATEN = ' + JSON.stringify({ teile, m, r, loch, kugel, platten, pk, pkug }) + ';\n');
const B = await import('./block.mjs'), F = B.FARBE, aus = path.join(hier, 'block'), w = (n, s) => fs.writeFileSync(path.join(aus, n), s);
for (const ton of ['hell', 'dunkel', 'zinn']) { w(`block-${ton}.svg`, B.block(ton, '')); w(`kurzzeichen-${ton}.svg`, B.kurz(ton, '')); }
w('block-flach-hell.svg', B.flach(F.blut, F.zinn, '')); w('block-flach-dunkel.svg', B.flach(F.eis, F.zinn, '')); w('block-schwarz.svg', B.flach('#000', '#000', '')); w('block-weiss.svg', B.flach('#fff', '#fff', ''));
w('kurzzeichen-flach-hell.svg', B.kurzFlach(F.blut, F.zinn, '')); w('kurzzeichen-schwarz.svg', B.kurzFlach('#000', '#000', ''));
// Flächen: Favicon flach, App-Icon und Profilbild mit Kugel
const flaeche = (g, inhalt, mass, anteil) => { const k = 100 * anteil / mass, o = 50 - 50 * anteil; return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="${g}"/><g transform="translate(${o} ${o}) scale(${k})">${inhalt}</g></svg>`; };
const app = flaeche(F.blut, B.innen.kurz('dunkel'), 213, .62), bild = flaeche(F.blut, B.innen.block('dunkel'), 213, .6), fav = B.kurzFlach(F.blut, F.zinn, '');
w('favicon.svg', fav); w('app-icon.svg', app); w('profilbild.svg', bild);
const png = (s, g, n) => sharp(Buffer.from(s), { density: 72 * Math.max(1, g / 100) * 1.5 }).resize(g, g).png().toFile(path.join(aus, n));
await png(fav, 32, 'favicon-32.png'); await png(app, 180, 'apple-touch-icon.png'); await png(app, 512, 'app-icon-512.png'); await png(bild, 1080, 'profilbild-1080.png');
for (const ton of ['hell', 'dunkel']) await png(B.block(ton, ''), 1600, `block-${ton}-1600.png`);
console.log(fs.readdirSync(aus).join(' '));
