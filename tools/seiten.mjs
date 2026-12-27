// Rahmen für alle Unterseiten: Kopf, Fuß, Metaangaben und strukturierte Daten. Inhalte stehen in site/seiten/*.html,
// die Angaben je Seite im ersten Kommentar als JSON.
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises'; import { join } from 'node:path'; import { ansicht } from './ansicht.mjs'; import { ersetze } from './tafel.mjs'; import { werke } from './konzepte.mjs'; import { innen } from '../marke/paket/zeichen/block.mjs';
export const DOMAIN = 'https://frnt-studios.de';
const TITEL = { 'website-redesign': 'Redesign', 'website-erstellen-lassen': 'Complete', 'shop-buchung-webapp': 'Shops, Buchung, Web-Apps', arbeiten: 'Arbeiten', preise: 'Preise', prozess: 'Ablauf', kontakt: 'Kontakt' };
const link = (weg, hier) => `<a href="/${weg}/"${weg === hier ? ' aria-current="page"' : ''}>${TITEL[weg]}</a>`;
export const menue = (hier) => `<details class="menue"><summary>Menü</summary><nav aria-label="Menü">${Object.keys(TITEL).map((w) => link(w, hier)).join('')}</nav></details>`;
/* Zeichen im Kopf: flacher Block (24 bis 48 px), daneben der Name als Text. Die Buchstaben nehmen die Farbe der Schrift an. */
const zeichen = `<svg viewBox="0 0 201 201" width="36" height="36" aria-hidden="true">${innen.flach('currentColor').replace('<circle', '<circle class="punkt"')}</svg>`;
export const marke = zeichen + '<span class="name">FRNT Studios</span>';
export const kopflinks = '<link rel="icon" href="/favicon.svg" type="image/svg+xml">\n<link rel="icon" href="/favicon-32.png" sizes="32x32" type="image/png">\n<link rel="apple-touch-icon" href="/apple-touch-icon.png">\n<link rel="preload" href="/fonts/frnt-display.woff2" as="font" type="font/woff2" crossorigin>\n<link rel="preload" href="/fonts/special-gothic.woff2" as="font" type="font/woff2" crossorigin>';
/* Das erste Bild der Startseite: der 3D-Körper als SVG, der Raum zeichnet an derselben Stelle weiter */
export const einstieg = ansicht('id="zeichen"');
export const fuss = (hier) => `<footer class="fuss"><p>FRNT Studios, Düsseldorf</p><nav aria-label="Seiten">${['website-redesign', 'website-erstellen-lassen', 'preise', 'kontakt'].map((w) => link(w, hier)).join('')}</nav><nav aria-label="Kontakt und Rechtliches"><a href="mailto:info@frnt-studios.de">info@frnt-studios.de</a><a href="/impressum/">Impressum</a><a href="/datenschutz/">Datenschutz</a></nav></footer>`;
/* Was nach einer Anfrage passiert, steht nur hier. Alle Seiten setzen dieselben Sätze ein. Keine Frist nennen: Den Termin gibt es erst mit der Bestätigung. */
const SAETZE = {
  PRUEFUNG: 'Wir prüfen jede Anfrage. Passt das Projekt, nennen wir euch mit der Bestätigung den Termin für die Vorschau.',
  UMFANG: 'Sie zeigt den Einstieg und einen weiteren Abschnitt, privat und klickbar, und kostet nichts.',
  S_ANFRAGE: 'Ihr schickt uns den Link zu eurer Website oder beschreibt euer Vorhaben. Wir prüfen, ob das Projekt zu uns passt, und antworten per E-Mail, auch wenn es nicht passt.',
  S_VORSCHAU: 'Passt es, nennen wir euch mit der Bestätigung den Termin. Ihr bekommt den Einstieg und einen weiteren Abschnitt eurer neuen Website, privat und klickbar, für Handy und Computer. Das ist noch keine fertige Website und kostet nichts.',
  S_FESTPREIS: 'Gefällt euch die Richtung, bekommt ihr ein verbindliches Angebot. Wenn nicht, endet es hier ohne Kosten.',
};
SAETZE.SCHRITTE = `<ol class="schritte" data-schritte>
      <li><h3>Anfrage schicken</h3><p>${SAETZE.S_ANFRAGE}</p></li>
      <li><h3>Vorschau ansehen</h3><p>${SAETZE.S_VORSCHAU}</p></li>
      <li><h3>Festpreis erhalten</h3><p>${SAETZE.S_FESTPREIS}</p></li>
    </ol>`;
export const saetze = (t) => t.replace(/\{\{(PRUEFUNG|UMFANG|S_ANFRAGE|S_VORSCHAU|S_FESTPREIS|SCHRITTE)\}\}/g, (_, n) => SAETZE[n]).replace(/>[^<]*E-Mail[^<]*</g, (s) => s.replace(/E-Mail/g, 'E\u2060-\u2060Mail')); // „E-Mail“ bricht nicht um
const ORG = { '@type': 'Organization', '@id': DOMAIN + '/#organisation', name: 'FRNT Studios', url: DOMAIN + '/', logo: DOMAIN + '/logo.png', email: 'info@frnt-studios.de', address: { '@type': 'PostalAddress', streetAddress: 'Wildenbruchstraße 46', postalCode: '40545', addressLocality: 'Düsseldorf', addressCountry: 'DE' } };
const jsonld = (graph) => `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')}</script>`;
export const startDaten = jsonld([ORG, { '@type': 'WebSite', '@id': DOMAIN + '/#website', url: DOMAIN + '/', name: 'FRNT Studios', inLanguage: 'de', publisher: { '@id': ORG['@id'] } }]);

export async function seitenBauen(S, D, { form }) {
  const fertig = [];
  for (const datei of (await readdir(join(S, 'seiten'))).filter((f) => f.endsWith('.html'))) {
    const roh = await readFile(join(S, 'seiten', datei), 'utf8'), [, kopf, inhalt] = /^<!--(\{[\s\S]*?\})-->\s*([\s\S]*)$/.exec(roh), a = JSON.parse(kopf), weg = datei.replace('.html', ''), url = `${DOMAIN}/${weg}/`, fehlt = weg === '404';
    const daten = a.noindex ? '' : jsonld([ORG, { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'FRNT Studios', item: DOMAIN + '/' }, { '@type': 'ListItem', position: 2, name: TITEL[weg], item: url }] },
      ...(a.leistung ? [{ '@type': 'Service', name: a.leistung, description: a.beschreibung, provider: { '@id': ORG['@id'] }, areaServed: 'DE', url }] : [])]);
    const html = `<!DOCTYPE html>
<html lang="de" class="unter">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${a.titel}</title>
<meta name="description" content="${a.beschreibung}">
${a.noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url}">`}
<meta property="og:type" content="website"><meta property="og:locale" content="de_DE">${fehlt ? '' : `<meta property="og:url" content="${url}">`}
<meta property="og:title" content="${a.titel}"><meta property="og:description" content="${a.beschreibung}">
<meta property="og:image" content="${DOMAIN}/vorschau.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#B9D2DC">
${kopflinks}
<link rel="stylesheet" href="/stil.css">
${daten}
</head>
<body>
<a class="sprung" href="#inhalt">Zum Inhalt springen</a>
<header class="kopf flaeche" id="kopf"><a class="marke" href="/" aria-label="FRNT Studios, zur Startseite">${marke}</a>
<nav class="weit" aria-label="Hauptnavigation">${['arbeiten', 'website-redesign', 'website-erstellen-lassen', 'shop-buchung-webapp', 'preise', 'prozess'].map((w) => link(w, weg).replace('Shops, Buchung, Web-Apps', 'Shop und Buchung')).join('')}</nav>
${weg === 'kontakt' ? '' : '<a class="knopf klein" href="/kontakt/"><span class="lang">Vorschau anfragen</span><span class="kurz">Anfragen</span></a>'}${menue(weg)}</header>
<main id="inhalt">
${saetze(ersetze(inhalt.replace('{{WERKE}}', werke)).replace('{{FORMULAR}}', () => form)).trim()}
</main>
${fuss(weg)}
<script type="module" src="/seite.js"></script>
</body>
</html>
`;
    if (fehlt) await writeFile(join(D, '404.html'), html); else { await mkdir(join(D, weg), { recursive: true }); await writeFile(join(D, weg, 'index.html'), html); }
    if (!a.noindex) fertig.push(url);
  }
  return fertig;
}
