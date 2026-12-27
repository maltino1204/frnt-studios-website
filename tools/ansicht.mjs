// Das erste Bild der Startseite: der 3D-Körper aus Block und Kugel in Ruhestellung, als SVG gerechnet statt gerendert.
// Gleiche Umrisse, gleicher Blick, gleiches Licht wie site/src/raum.js. Der Ursprung der viewBox ist der Blickpunkt, danach richtet sich der Raum aus.
import { PerspectiveCamera, Vector3 } from 'three';
import { TEILE, R, DICK, KUGEL_Z, WAND_Z, LICHT, RUHE, ZIEL, auge, umrisse, RASTER, TIEF, FELD, BUEHNE, tiefe } from '../site/src/koerper.mjs';
const FLAECHE = { front: '#BAD1DC', seite: '#6B858F', schatten: '#1D050B' }; // so rechnet das Licht der Vorlage die Farben aus
export function ansicht(attr = '') {
  const kam = new PerspectiveCamera(30, 1, 1, 5000), P = new Vector3(...auge(...RUHE)), Z = new Vector3(...ZIEL); kam.position.copy(P); kam.lookAt(Z); kam.updateMatrixWorld();
  const mass = Math.tan(Math.PI / 12) * P.distanceTo(Z), v = new Vector3(), box = [1e9, 1e9, -1e9, -1e9];
  const ort = (x, y, z) => { v.set(x, y, z).project(kam); return [v.x * mass, -v.y * mass]; }, dazu = (p) => { box[0] = Math.min(box[0], p[0]); box[1] = Math.min(box[1], p[1]); box[2] = Math.max(box[2], p[0]); box[3] = Math.max(box[3], p[1]); return p; };
  const zug = (l) => 'M' + l.map((p) => p.map((n) => +n.toFixed(2)).join(' ')).join('L') + 'Z', flaeche = (l) => l.reduce((s, a, i) => { const b = l[(i + 1) % l.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0), rechts = (l) => flaeche(l) < 0 ? l.reverse() : l;
  const schatten = (x, y, z) => { const t = (z - WAND_Z) / LICHT[2]; return ort(x - LICHT[0] * t, y - LICHT[1] * t, WAND_Z); };
  let S = '', K = '', F = '';
  for (const d of TEILE) { const u = umrisse(d, 14);
    F += u.map((c) => zug(c.map(([x, y]) => dazu(ort(x, y, 0))))).join('');
    u.forEach((c, n) => { if (!n) for (const z of [0, -DICK]) S += zug(rechts(c.map(([x, y]) => schatten(x, y, z))));
      const innen = flaeche(c) > 0; c.forEach(([x, y], i) => { const [x2, y2] = c[(i + 1) % c.length], nx = (y2 - y) * (innen ? 1 : -1), ny = (x - x2) * (innen ? 1 : -1);
        if (!n) S += zug(rechts([schatten(x, y, 0), schatten(x2, y2, 0), schatten(x2, y2, -DICK), schatten(x, y, -DICK)]));
        if ((nx * (P.x - x) + ny * (P.y - y)) * (n ? -1 : 1) > 0) K += zug(rechts([[x, y, 0], [x2, y2, 0], [x2, y2, -DICK], [x, y, -DICK]].map((p) => dazu(ort(...p))))); }); });
  }
  // Schatten der Kugel auf der Wand: ein Kegelschnitt, als Umriss der verschobenen Kugelpunkte
  const l = new Vector3(...LICHT).normalize(), q1 = new Vector3(0, 0, 1).cross(l).normalize(), q2 = l.clone().cross(q1); S += zug(rechts(Array.from({ length: 40 }, (_, i) => { const w = i / 20 * Math.PI, p = q1.clone().multiplyScalar(R * Math.cos(w)).addScaledVector(q2, R * Math.sin(w)); return schatten(p.x, p.y, p.z + KUGEL_Z); })));
  const buehne = relief(ort, zug, P, S);
  // Kugel: Was vor der Vorderseite liegt, verdeckt die Buchstaben, der Rest liegt dahinter
  const [mx, my] = ort(0, 0, KUGEL_Z), r = R * mass / Math.tan(Math.PI / 12) / P.distanceTo(new Vector3(0, 0, KUGEL_Z)) * 1.001, kuppe = [];
  for (let i = 0; i <= 24; i++) for (let k = 0; k < 90; k++) { const h = -KUGEL_Z + (R + KUGEL_Z) * i / 24, q = Math.sqrt(Math.max(0, R * R - h * h)), w = k / 90 * 2 * Math.PI; kuppe.push(ort(q * Math.cos(w), q * Math.sin(w), KUGEL_Z + h)); }
  kuppe.sort((a, b) => a[0] - b[0] || a[1] - b[1]); const halb = (l) => { const o = []; for (const p of l) { while (o.length > 1 && (o.at(-1)[0] - o.at(-2)[0]) * (p[1] - o.at(-2)[1]) - (o.at(-1)[1] - o.at(-2)[1]) * (p[0] - o.at(-2)[0]) <= 0) o.pop(); o.push(p); } o.pop(); return o; }, huelle = [...halb(kuppe), ...halb([...kuppe].reverse())];
  // Verlauf an der Vorlage gemessen: hell bis zur Mitte, dann ein klarer Übergang in den Schatten, dazu ein kleiner Glanzpunkt
  const n2 = (n) => +n.toFixed(2), rund = `cx="${n2(mx)}" cy="${n2(my)}" r="${n2(r)}"`, [x, y, x2, y2] = box.map((n) => +n.toFixed(1)), gx = mx - r * .374, gy = my - r * .4;
  const stoffe = `<linearGradient id="k0" gradientUnits="userSpaceOnUse" x1="${n2(mx - r * .68)}" y1="${n2(my - r * .73)}" x2="${n2(mx + r * .68)}" y2="${n2(my + r * .73)}">${[[0, 'FF5A3A'], [.3, 'FF5838'], [.5, 'DE482B'], [.62, 'C1402A'], [.75, 'A63723'], [1, 'A63C2A']].map(([t, c]) => `<stop offset="${t}" stop-color="#${c}"/>`).join('')}</linearGradient><radialGradient id="k1"><stop offset=".2" stop-color="#fff"/><stop offset=".45" stop-color="#ffb3a0" stop-opacity=".7"/><stop offset="1" stop-color="#ff7a5c" stop-opacity="0"/></radialGradient>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${(x2 - x).toFixed(1)} ${(y2 - y).toFixed(1)}" aria-hidden="true" ${attr}>${buehne}<path fill="${FLAECHE.seite}" stroke="${FLAECHE.seite}" stroke-width=".4" stroke-linejoin="round" d="${K}"/>${stoffe}<circle ${rund} fill="url(#k0)"/><path fill="${FLAECHE.front}" fill-rule="evenodd" d="${F}"/><clipPath id="kp"><path d="${zug(huelle)}"/></clipPath><circle clip-path="url(#kp)" ${rund} fill="url(#k0)"/><circle cx="${n2(gx)}" cy="${n2(gy)}" r="${n2(r * .15)}" fill="url(#k1)"/></svg>`;
}

/** Die Bühne in Ruhe: jeder Block mit Vorderseite, sichtbaren Flanken und den Schatten, die auf ihn fallen. Von hinten nach vorn gemalt. */
function relief(ort, zug, P, zeichenSchatten) {
  const [x0, x1, y0, y1] = FELD, hoch = new Map(), kurz = (l) => 'M' + l.map((p) => p.map((n) => +n.toFixed(1)).join(' ')).join('L') + 'Z', z = (i, j) => hoch.get(i + '/' + j) ?? WAND_Z, ton = (t, f = 1) => '#' + BUEHNE.oben.map((c) => Math.round(c * (1 - BUEHNE.dunkler * t / TIEF) * f).toString(16).padStart(2, '0')).join('');
  for (let i = x0; i <= x1; i++) for (let j = y0; j <= y1; j++) hoch.set(i + '/' + j, WAND_Z - tiefe((i + .5) * RASTER, (j + .5) * RASTER, 0));
  const grenze = zeichenSchatten.match(/-?[\d.]+/g).map(Number).reduce((b, n, i) => (i % 2 ? [b[0], Math.min(b[1], n), b[2], Math.max(b[3], n)] : [Math.min(b[0], n), b[1], Math.max(b[2], n), b[3]]), [1e9, 1e9, -1e9, -1e9]);
  let aus = '', nr = 0; const viereck = (a, b, c, d, h) => [[a, c, h], [b, c, h], [b, d, h], [a, d, h]].map((p) => ort(...p));
  for (const [k, h] of [...hoch].sort((a, b) => a[1] - b[1])) {
    const [i, j] = k.split('/').map(Number), a = i * RASTER, b = a + RASTER, c = j * RASTER, d = c + RASTER, t = WAND_Z - h, form = viereck(a, b, c, d, h);
    aus += `<path fill="${ton(t)}" d="${kurz(form)}"/>`; let dunkel = '';
    // Schatten höherer Nachbarn: ihr Rechteck, um den Höhenunterschied verschoben und auf diesen Block beschnitten
    for (const [m, n] of [[-1, 0], [0, 1], [-1, 1], [1, 1], [-1, -1], [1, 0], [0, -1]]) { const q = z(i + m, j + n) - h; if (q < .5) continue; const vx = -LICHT[0] / LICHT[2] * q, vy = -LICHT[1] / LICHT[2] * q, r = [Math.max(a, a + m * RASTER + vx), Math.min(b, b + m * RASTER + vx), Math.max(c, c + n * RASTER + vy), Math.min(d, d + n * RASTER + vy)]; if (r[1] - r[0] > .2 && r[3] - r[2] > .2) dunkel += kurz(viereck(...r, h)); if (!m || !n) { /* Schräge zwischen Kante und verschobener Kante */ const e = m ? (m < 0 ? [[a, c], [a, d]] : 0) : (n > 0 ? [[a, d], [b, d]] : 0); if (e) { const v = e.map(([x, y]) => [Math.min(b, Math.max(a, x + vx)), Math.min(d, Math.max(c, y + vy))]); dunkel += kurz([e[0], v[0], v[1], e[1]].map((p) => ort(...p, h))); } } }
    // Schatten des Zeichens: derselbe Umriss, für die tiefere Fläche verschoben und mit ihr kleiner
    const xs = form.map((p) => p[0]), ys = form.map((p) => p[1]), o = ort(0, 0, WAND_Z), e = ort(1, 0, WAND_Z), g = ort(-LICHT[0] / LICHT[2] * t, -LICHT[1] / LICHT[2] * t, h), g2 = ort(1 - LICHT[0] / LICHT[2] * t, -LICHT[1] / LICHT[2] * t, h), f = Math.hypot(g2[0] - g[0], g2[1] - g[1]) / Math.hypot(e[0] - o[0], e[1] - o[1]);
    const trifft = Math.max(...xs) > grenze[0] && Math.min(...xs) < grenze[2] + 30 && Math.max(...ys) > grenze[1] && Math.min(...ys) < grenze[3] + 30;
    if (dunkel || trifft) { nr++; aus += `<g fill="${ton(t, .5)}"${trifft ? ` clip-path="url(#b${nr})"` : ''}>${trifft ? `<clipPath id="b${nr}"><path d="${kurz(form)}"/></clipPath><use href="#zs" transform="translate(${(g[0] - o[0] * f).toFixed(1)} ${(g[1] - o[1] * f).toFixed(1)}) scale(${f.toFixed(4)})"/>` : ''}${dunkel ? `<path d="${dunkel}"/>` : ''}</g>`; }
    // Flanken: von dieser Höhe hinunter bis zum Nachbarn, wenn die Kamera sie sieht
    for (const [m, n, farbe, x, y, x2, y2] of [[1, 0, BUEHNE.rechts, b, c, b, d], [-1, 0, BUEHNE.links, a, c, a, d], [0, -1, BUEHNE.unten, a, c, b, c], [0, 1, BUEHNE.kopf, a, d, b, d]]) { const u = z(i + m, j + n); if (h - u > .3 && m * (P.x - x) + n * (P.y - y) > 0) aus += `<path fill="${farbe}" d="${kurz([ort(x, y, h), ort(x2, y2, h), ort(x2, y2, u), ort(x, y, u)])}"/>`; }
  }
  return `<defs><path id="zs" d="${zeichenSchatten}"/></defs>${aus}`;
}
