// Die fünf Konzeptprojekte: Texte, Reihenfolge und Adressen an einer Stelle. Startseite und /arbeiten/ entstehen daraus.
// KONZEPT_BASIS (z. B. https://…) + /<ordner>/ ist die spätere Adresse. Ohne sie zeigt der lokale Bau auf die Vorschauserver,
// (KONZEPT_PORT nimmt für alle fünf einen gemeinsamen Server),
// eine Netlify-Vorschau lässt die Links weg und der Produktionsbau bricht ab, damit nie localhost veröffentlicht wird.
export const KONZEPTE = [
  { name: 'Hotel Nordbad', kurz: 'nordbad', ordner: 'hotel', port: 4812, weit: true, rubrik: 'Hotel im alten Hallenbad', text: 'Der Einstieg ist ein Sprung ins Becken. Danach wählt man sein Zimmer im Schnitt des Hauses und spielt die Buchung durch.', bild: 'Startseite von Hotel Nordbad: ein türkises Schwimmbecken in einer hellen Halle' },
  { name: 'Studio Stilling', kurz: 'stilling', ordner: 'foto', port: 4815, rubrik: 'Fotostudio für Stillleben, Essen und Objekte', text: 'Ein Ballon trifft einen Tellerstapel, der Blitz hält den Moment fest. Auf dem Kontaktbogen streicht man an, was einem gefällt.', bild: 'Startseite von Studio Stilling: roter Ballon über weißen Tellern auf kobaltblauem Grund' },
  { name: 'Holtenau', kurz: 'holtenau', ordner: 'shop', port: 4811, rubrik: 'Shop für Leuchten aus Farbglas', text: 'Man stapelt seine Leuchte im Browser. Preis, Höhe und Gewicht rechnen mit, bis in den Warenkorb.', bild: 'Startseite von Holtenau mit einer Leuchte aus gelben, türkisen und rosa Glaskörpern' },
  { name: 'Vorderhaus', kurz: 'vorderhaus', ordner: 'kanzlei', port: 4814, rubrik: 'Kanzlei für Bau- und Nachbarrecht', text: 'Die gemalte Schrift im Treppenhaus fügt sich nur von einem Punkt aus zusammen. Wenige Fragen führen zum passenden Thema und zu den Unterlagen fürs erste Gespräch.', bild: 'Startseite von Vorderhaus: Wir klären das, gemalt über Wand und Stufen eines Treppenhauses' },
  { name: 'Studio Großmarkt', kurz: 'grossmarkt', ordner: 'studio', port: 4813, rubrik: 'Verpackungsstudio für Essen und Trinken', text: 'Die Schrift läuft wie Senf und landet in der Tube. An der Theke wechselt man zwischen fünf Entwürfen, ein Bon rechnet den Beispielpreis mit.', bild: 'Startseite von Studio Großmarkt mit großer, zerlaufender Schrift' },
];
const basis = (process.env.KONZEPT_BASIS || '').replace(/\/+$/, ''), netz = !!(process.env.NETLIFY || process.env.CONTEXT);
if (basis && !/^https:\/\/[^/]+/.test(basis)) throw new Error('KONZEPT_BASIS braucht eine Adresse mit https://');
if (!basis && process.env.CONTEXT === 'production') throw new Error('KONZEPT_BASIS fehlt: Adresse der Konzeptprojekte setzen');
const adresse = (k) => basis ? `${basis}/${k.ordner}/` : netz ? '' : `http://localhost:${process.env.KONZEPT_PORT || k.port}/${k.ordner}/`;
const link = (k) => { const a = adresse(k); return a ? `<a class="text" href="${a}">${k.name} öffnen</a>` : ''; };
/* Startseite: eine Station der Strecke. Die weite Tafel steht einmal vorn. */
const station = (k) => { const art = k.weit ? 'w' : 'd', b = `/arbeiten/${k.kurz}-`;
  return `<article data-art="${k.kurz}"${k.weit ? ' data-weit' : ''}><div class="bild tafel${k.weit ? ' b-weit' : ''}"><picture><source media="(max-width:640px)" srcset="${b}m-585.webp"><img class="film${k.weit ? ' f-weit' : ''}" src="${b}${art}-800.webp" srcset="${b}${art}-800.webp 800w, ${b}${art}-1600.webp 1280w" sizes="(min-width:900px) 60vw, 94vw" width="800" height="${k.weit ? 330 : 500}" loading="lazy" alt="${k.bild}"></picture></div><i class="ort"></i><div class="wort"><h3>${k.name}</h3><p>${k.rubrik}. ${k.text}</p>${link(k)}</div></article>`; };
export const stationen = KONZEPTE.map(station).join('\n      ');
/* /arbeiten/: abwechselnd über die ganze Breite und neben dem Text */
export const werke = KONZEPTE.map((k, i) => `<article class="${i % 2 ? 'neben' : 'ganz'}">{{FILM ${i % 2 ? 'breit' : 'weit'} ${k.kurz}-${k.weit ? 'w' : 'd'} | Die Website von ${k.name} in Bewegung | ${k.name}, Konzeptprojekt}}<div><h2>${k.name}</h2><h3>${k.rubrik}</h3><p>${k.text}</p>${link(k)}</div></article>`).join('');
