// Kennzeichnet einen fertigen Film als sRGB: im MP4-Kopf (colr) und über marke/film/kennzeichen.mjs im Datenstrom.
// Ohne das hellen Chromium und WebKit dunkle Bilder um etwa zehn Stufen auf und der Film passt nicht zum Standbild. Aufruf: node tools/filmfarbe.mjs <film.mp4 …>
import { readFileSync, writeFileSync } from 'node:fs'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
export function filmfarbe(datei) {
  const d = readFileSync(datei); for (let i = d.indexOf('colrnclx'); i >= 0; i = d.indexOf('colrnclx', i + 8)) d.writeUInt16BE(13, i + 10); writeFileSync(datei, d);
  return execFileSync('node', [fileURLToPath(new URL('../marke/film/kennzeichen.mjs', import.meta.url)), datei]).toString().trim();
}
if (process.argv[1] === fileURLToPath(import.meta.url)) for (const f of process.argv.slice(2)) console.log(f.split('/').pop(), filmfarbe(f));
