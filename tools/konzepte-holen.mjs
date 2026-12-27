// Baut die fünf Showcases (Repo rogue-works, projects/frnt-showcases) und legt sie fertig unter site/konzepte/ ab. Sie liegen später auf /konzepte/<name>/.
// Aufruf: node tools/konzepte-holen.mjs [Pfad zu frnt-showcases]. Danach site/konzepte committen, Netlify hat keinen Zugriff auf das andere Repo.
import { execFileSync } from 'node:child_process'; import { cp, mkdtemp, readdir, readFile, rename, rm, writeFile } from 'node:fs/promises'; import { homedir, tmpdir } from 'node:os'; import { extname, join, resolve } from 'node:path';
import { KONZEPTE } from './konzepte.mjs'; import { DOMAIN } from './seiten.mjs';
const quelle = resolve(process.argv[2] || join(homedir(), 'Developer/rogue-works-showcases/projects/frnt-showcases')), ziel = new URL('../site/konzepte', import.meta.url).pathname, aus = await mkdtemp(join(tmpdir(), 'konzepte-'));
execFileSync('npx', ['vite', 'build', '--outDir', aus, '--emptyOutDir', '--logLevel', 'warn'], { cwd: quelle, stdio: 'inherit', env: { ...process.env, PFAD: '/konzepte/', BASIS: DOMAIN } });
for (const k of KONZEPTE) await rename(join(aus, k.ordner), join(aus, k.kurz));
const alle = async (d) => (await Promise.all((await readdir(d, { withFileTypes: true })).map((e) => e.isDirectory() ? alle(join(d, e.name)) : join(d, e.name)))).flat();
for (const f of await alle(aus)) if (extname(f) === '.html') {
  let t = await readFile(f, 'utf8'); for (const k of KONZEPTE) t = t.replaceAll(`/konzepte/${k.ordner}/`, `/konzepte/${k.kurz}/`);
  t = t.replaceAll(`href="${DOMAIN}"`, 'href="/"'); if (/localhost:\d/.test(t)) throw new Error('localhost in ' + f); await writeFile(f, t); // auf derselben Domain, damit auch Vorschauen bei sich bleiben
}
await rm(ziel, { recursive: true, force: true }); await cp(aus, ziel, { recursive: true }); await rm(aus, { recursive: true, force: true }); console.log('Showcases liegen in site/konzepte');
