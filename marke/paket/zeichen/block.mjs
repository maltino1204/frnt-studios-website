// Einzige Quelle des Zeichens „Block und Kugel“ (seit 26.12.2026). Läuft in Node und im Browser, liefert SVG-Text oder reine Pfade.
// Neu erzeugen: node marke/paket/zeichen/block-bauen.mjs (liest marke/logo/tiefe/tiefe.json)
import { DATEN } from './block-daten.mjs';
export { DATEN };
export const FARBE = { eis: '#B9D2DC', hell: '#DBE8ED', papier: '#F3F8FA', blut: '#3B0A17', zinn: '#FF4A1C', pflaume: '#867D92' };
// front, Seite unten, Seite rechts. „hell“ steht auf hellem Grund, „dunkel“ auf Ochsenblut, „zinn“ auf Zinnober.
export const TON = { hell: ['#3B0A17', '#7A1420', '#A5231F'], dunkel: ['#B9D2DC', '#6F8D9A', '#8FAEBB'], zinn: ['#3B0A17', '#7A1420', '#8F1A1C'] };
const mix = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
const seiten = (s, a, b) => { const o = []; for (const [t, d] of s) { const c = mix(a, b, t), l = o[o.length - 1]; if (l && l[0] === c) l[1] += d; else o.push([c, d]); } return o.map(([c, d]) => `<path fill="${c}" stroke="${c}" stroke-width=".35" stroke-linejoin="round" d="${d}"/>`).join(''); };
let nr = 0;
/** Kugel mit Licht von links oben. farbe überschreibbar, aber im Zeichen immer Zinnober. */
export function kugel(x, y, r, farbe = FARBE.zinn, kennung = 'kugel' + ++nr) { return `<radialGradient id="${kennung}" cx=".36" cy=".3" r=".78"><stop offset="0" stop-color="${mix(farbe, '#FFFFFF', .42)}"/><stop offset=".32" stop-color="${farbe}"/><stop offset="1" stop-color="${mix(farbe, FARBE.blut, .62)}"/></radialGradient><circle cx="${x}" cy="${y}" r="${r}" fill="url(#${kennung})"/>`; }
const D = DATEN, huelle = (w, inhalt, attr) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${w}" ${attr}>${inhalt}</svg>`;
export const MASS = { block: 213, flach: 201, kurz: 213, kurzFlach: 200, tiefe: 12, mitte: D.m, kugelR: D.loch - 4, schutz: 33 };
/** Inhalt ohne <svg>-Hülle, zum Einsetzen in eigene Flächen. */
export const innen = {
  block: (ton = 'hell', mitKugel = true) => { const [v, u, r] = TON[ton]; return D.kugel.map(s => seiten(s, u, r)).join('') + D.teile.map(t => `<path fill="${v}" d="${t}"/>`).join('') + (mitKugel ? kugel(D.m, D.m, D.loch - 4) : ''); },
  flach: (front = FARBE.blut, punkt = FARBE.zinn) => D.teile.map(t => `<path fill="${front}" d="${t}"/>`).join('') + `<circle cx="${D.m}" cy="${D.m}" r="${D.r}" fill="${punkt}"/>`,
  kurz: (ton = 'hell') => { const [v, u, r] = TON[ton]; return seiten(D.pkug, u, r) + `<path fill="${v}" d="${D.platten}"/>` + kugel(100, 100, 62); },
  kurzFlach: (front = FARBE.blut, punkt = FARBE.zinn) => `<path fill="${front}" d="${D.platten}"/><circle cx="${D.pk[0]}" cy="${D.pk[1]}" r="${D.pk[2]}" fill="${punkt}"/>`,
};
/** Block mit Kanten und Kugel, ab 48 px Höhe. */
export const block = (ton, attr = 'aria-hidden="true"') => huelle(213, innen.block(ton), attr);
/** Flacher Block: 24 bis 48 px und einfarbiger Druck. */
export const flach = (front, punkt, attr = 'aria-hidden="true"') => huelle(201, innen.flach(front, punkt), attr);
/** Kurzzeichen: App-Icon, Profilbild. */
export const kurz = (ton, attr = 'aria-hidden="true"') => huelle(213, innen.kurz(ton), attr);
/** Kurzzeichen flach: unter 32 px. */
export const kurzFlach = (front, punkt, attr = 'aria-hidden="true"') => huelle(200, innen.kurzFlach(front, punkt), attr);
