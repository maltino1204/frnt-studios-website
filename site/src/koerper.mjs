// Der Körper aus Block und Kugel: Umrisse, Blick und Licht der freigegebenen Vorlage (marke/logo/tiefe/raum.js, Fassung „kugel“).
// Läuft im Browser für den Raum (raum.js) und beim Bauen für das erste Bild (tools/ansicht.mjs), deshalb decken sich beide.
import { DATEN } from '../../marke/paket/zeichen/block-daten.mjs';
export { DATEN };
export const TEILE = DATEN.teile, M = DATEN.m, R = DATEN.loch - 3.5; // F, R, N, T, Mitte und Kugelradius in Einheiten des Zeichens
export const DICK = 34, KUGEL_Z = -8, WAND_Z = -48, LICHT = [-150, 230, 330];
export const RUHE = [.4, -.27], ABSTAND = 201 / .56 / (2 * Math.tan(Math.PI * 12 / 180)), ZIEL = [0, -4, -20];
export const FARBEN = { front: '#B9D2DC', seite: '#7F9FAC', kugel: '#FF4A1C' };
/** Standort der Kamera: a nach rechts, b nach oben, um den Punkt o herum */
export const auge = (a, b, d = ABSTAND, o = [0, 0]) => [o[0] + Math.sin(a) * d, o[1] + Math.sin(b) * d, Math.cos(a) * Math.cos(b) * d];
/** Pfad aus M, L, C, Z als Punktlisten, Mitte des Zeichens im Ursprung, y nach oben */
export function umrisse(d, fein = 40) {
  const alle = []; let c, x = 0, y = 0;
  for (const [, b, z] of d.matchAll(/([MLCZ])([^MLCZ]*)/g)) {
    const w = (z.match(/-?\d*\.?\d+/g) || []).map(Number);
    if (b === 'M') { c = []; alle.push(c); }
    if (b === 'M' || b === 'L') for (let i = 0; i < w.length; i += 2) { [x, y] = [w[i], w[i + 1]]; c.push([x, y]); }
    if (b === 'C') for (let i = 0; i < w.length; i += 6) { const [a1, b1, a2, b2, ex, ey] = w.slice(i, i + 6); for (let n = 1; n <= fein; n++) { const t = n / fein, u = 1 - t; c.push([u * u * u * x + 3 * u * u * t * a1 + 3 * u * t * t * a2 + t * t * t * ex, u * u * u * y + 3 * u * u * t * b1 + 3 * u * t * t * b2 + t * t * t * ey]); } x = ex; y = ey; }
  }
  return alle.map((u) => { const [a, z] = [u[0], u.at(-1)]; if (Math.hypot(a[0] - z[0], a[1] - z[1]) < .01) u.pop(); return u.map(([px, py]) => [px - M, M - py]); });
}

/* Die Bühne: Blöcke, jeder so groß wie ein Buchstabe des Zeichens. Drückt die Kugel, geben sie nach, und die Bewegung läuft nach außen.
   Tiefste Lage TIEF unter der Fläche, höher als die Fläche steht nie einer: Dort rollt die Kugel. */
export const RASTER = 100.5, TIEF = 78, FELD = [-8, 3, -5, 3]; // Spalten und Zeilen, die das erste Bild zeigt
const TAKT = 7.6, LAUF = .19, glatt = (t) => t * t * (3 - 2 * t), eng = (t) => Math.min(1, Math.max(0, t));
/** Lage im Takt: zügig nachgeben, kurz liegen, langsam wieder hoch. 0 oben, 1 unten */
export const druck = (sek, weg = 0) => { const f = ((sek / TAKT - weg * LAUF) % 1 + 1) % 1; return glatt(eng(f / .3)) * (1 - glatt(eng((f - .42) / .5))); };
export const abstand = (x, y) => Math.hypot(x, y) / RASTER;
/** Wie tief der Block mit Mitte x, y zur Zeit sek liegt */
export const tiefe = (x, y, sek) => { const r = abstand(x, y); return TIEF * (1 - .4 * eng(r / 7)) * druck(sek, r); };
export const BUEHNE = { oben: [59, 10, 23], rechts: '#5C121D', unten: '#460C17', links: '#66141F', kopf: '#66141F', dunkler: .42 }; // je tiefer, desto dunkler
