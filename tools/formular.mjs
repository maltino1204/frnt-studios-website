// Prüft im gebauten HTML, was Netlify beim Deploy lesen muss: Formular, Honeypot, Ziel und alle Feldnamen. Der Bau bricht ab, wenn etwas fehlt.
import { readFile } from 'node:fs/promises'; import { join } from 'node:path';
export const FELDER = ['form-name', 'subject', 'firma2', 'paket', 'website', 'vorhaben', 'budget', 'zeitplan', 'name', 'email', 'telefon'];
export async function formularPruefen(D) {
  const fehler = [], fassungen = [];
  for (const s of ['index.html', 'kontakt/index.html']) {
    const f = /<form id="form"[\s\S]*?<\/form>/.exec(await readFile(join(D, s), 'utf8'))?.[0]; if (!f) { fehler.push(`${s}: Formular fehlt`); continue; } fassungen.push(f);
    for (const a of ['name="anfrage"', 'method="post"', 'action="/danke/"', 'data-netlify="true"', 'netlify-honeypot="firma2"']) if (!f.slice(0, f.indexOf('>')).includes(a)) fehler.push(`${s}: ${a} fehlt am Formular`);
    const da = new Set([...f.matchAll(/<(?:input|select|textarea)\b[^>]*?\sname="([^"]+)"/g)].map((m) => m[1]));
    for (const n of FELDER) if (!da.has(n)) fehler.push(`${s}: Feld ${n} fehlt`);
    for (const n of da) if (!FELDER.includes(n)) fehler.push(`${s}: Feld ${n} steht nicht in tools/formular.mjs`);
  }
  if (fassungen.length === 2 && fassungen[0] !== fassungen[1]) fehler.push('Formular auf / und /kontakt/ unterscheidet sich');
  if (!(await readFile(join(D, 'danke/index.html'), 'utf8')).includes('data-anfrage="angenommen"')) fehler.push('danke/index.html: Kennzeichen data-anfrage fehlt');
  if (fehler.length) throw new Error('Formular:\n' + fehler.join('\n'));
}
