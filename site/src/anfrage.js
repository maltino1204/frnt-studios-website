/* Anfrageformular, auf der Startseite und auf /kontakt/ dasselbe. Ohne Skript schickt der Browser es selbst ab und zeigt /danke/. */
const $ = (s, w = document) => w.querySelector(s), $$ = (s, w = document) => [...w.querySelectorAll(s)];
const form = $('#form'), danke = $('#danke'), knopf = $('button[type=submit]', form), lokal = /^(localhost|127\.0\.0\.1)$/.test(location.hostname); $('#lokal').hidden = $('#d-lokal').hidden = !lokal; form.noValidate = true;
const wert = (id) => $('#' + id).value.trim(), paket = () => $('[name=paket]:checked').value, titel = $('.unter .ablauf h1'), vorsatz = $('#vorsatz'), kopfzeile = $('#formkopf'), senden = () => paket() === 'Shop oder Buchung' ? 'Vorhaben schicken' : 'Kostenlose Vorschau anfragen';
/* Budget unter dem Einstieg des gewählten Pakets: ein Hinweis, kein Fehler */
const rahmen = () => { const t = paket() === 'Complete' && $('#budget').value.startsWith('3.490') ? 'Complete beginnt bei 6.990\u00a0€ netto. In euren Rahmen passt das Redesign ohne eigene Verwaltung.' : ''; if ($('#budget-p').textContent !== t) $('#budget-p').textContent = t; };
const webText = () => { $('#web-zusatz').textContent = paket() === 'Redesign' ? '(nötig für ein Redesign)' : '(falls vorhanden)'; if (knopf.getAttribute('aria-disabled') !== 'true') knopf.textContent = senden(); if (titel) titel.textContent = paket() === 'Shop oder Buchung' ? 'Erzählt uns von eurem Vorhaben' : 'Zeigt uns eure Website'; if (vorsatz) vorsatz.textContent = paket() === 'Shop oder Buchung' ? 'Ein paar Sätze genügen.' : 'Oder sagt uns, dass es noch keine gibt.'; kopfzeile.textContent = paket() === 'Shop oder Buchung' ? 'Vorhaben schicken' : 'Kostenlose Vorschau anfragen'; $('#formweg').textContent = paket() === 'Shop oder Buchung' ? 'Wir prüfen euer Vorhaben, stellen Rückfragen und antworten per E\u2060-\u2060Mail. Passt es, seht ihr vor dem Preis eine kostenlose Vorschau.' : 'Wir prüfen euer Projekt und antworten per E\u2060-\u2060Mail. Passt es, seht ihr zuerst einen klickbaren Ausschnitt eurer neuen Website.'; rahmen(); };
let vorgabe = '';
const regeln = {
  web: (v) => !v ? (paket() === 'Redesign' ? 'Für ein Redesign brauchen wir die Adresse eurer Website.' : '') : /^(https?:\/\/)?([a-z0-9äöüß]([a-z0-9äöüß-]*[a-z0-9äöüß])?\.)+[a-zäöü]{2,}(:\d+)?([/?#]\S*)?$/i.test(v) ? '' : 'Das sieht nicht nach einer Webadresse aus. Beispiel: eure-website.de',
  vorhaben: (v) => (v && v !== vorgabe) || wert('web') || paket() === 'Redesign' ? '' : v ? 'Ergänzt in ein, zwei Sätzen, was ihr vorhabt, oder tragt oben eure Website ein.' : 'Beschreibt kurz euer Vorhaben oder tragt oben eure Website ein.', // die Vorgabe aus der Paketwahl zählt nicht als Beschreibung
  name: (v) => v ? '' : 'Bitte tragt euren Namen ein.',
  mail: (v) => !v ? 'Bitte tragt eure E-Mail-Adresse ein.' : /^[^\s@]+@([^\s@.]+\.)+[^\s@.]{2,}$/.test(v) ? '' : 'Bitte prüft die E-Mail-Adresse. Beispiel: name@eure-website.de',
  tel: (v) => !v || (/^[+\d\s()/.-]+$/.test(v) && v.replace(/\D/g, '').length >= 6) ? '' : 'Bitte prüft die Telefonnummer oder lasst das Feld leer. Beispiel: 0211 123456',
}, felder = Object.keys(regeln), falsch = (id) => $('#' + id).getAttribute('aria-invalid') === 'true';
const melde = (id, f) => { $('#' + id + '-f').textContent = f; if (f) $('#' + id).setAttribute('aria-invalid', 'true'); else $('#' + id).removeAttribute('aria-invalid'); return !f; };
const pruefe = (id) => melde(id, regeln[id](wert(id))), nochmals = () => felder.filter(falsch).forEach(pruefe); // ein gemeldeter Fehler verschwindet, sobald er behoben ist
form.addEventListener('input', nochmals); form.addEventListener('change', () => { webText(); nochmals(); }); // neue Fehler erst beim Absenden: Erschienen sie beim Verlassen des Feldes, rutschte der Knopf unter dem Finger weg
$$('[data-paket]').forEach((a) => a.addEventListener('click', () => { $(`[name=paket][value="${a.dataset.paket}"]`).checked = true; webText(); nochmals(); }));

/* Scheitert der Versand, bleiben alle Angaben stehen und lassen sich fertig ausgefüllt per E-Mail schicken */
const ZEILEN = [['Worum geht es', 'paket'], ['Website', 'website'], ['Beschreibung', 'vorhaben'], ['Budget', 'budget'], ['Zeitplan', 'zeitplan'], ['Name', 'name'], ['E-Mail', 'email'], ['Telefon', 'telefon']];
const brief = () => { const d = new FormData(form); return 'mailto:info@frnt-studios.de?subject=' + encodeURIComponent('Anfrage über die Website') + '&body=' + encodeURIComponent(ZEILEN.filter(([, n]) => d.get(n)?.trim()).map(([t, n]) => `${t}: ${d.get(n).trim()}`).join('\r\n')); };
const MELDUNG = { netz: 'Die Verbindung ist abgebrochen, bevor eine Bestätigung kam. Versucht es noch einmal oder schickt uns die Angaben per E\u2060-\u2060Mail.', server: 'Der Server hat die Anfrage nicht angenommen. Versucht es noch einmal oder schickt uns die Angaben per E\u2060-\u2060Mail.', offen: 'Wir haben keine Bestätigung, dass eure Anfrage angekommen ist. Bitte schickt uns die Angaben per E\u2060-\u2060Mail.' };
const ausfall = (art) => { $('#netz-f').textContent = art ? MELDUNG[art] + ' Alles, was ihr eingetragen habt, steht noch hier.' : ''; $('#netz-mail').hidden = !art; if (art) { $('#netz-mail').href = brief(); $('#netz-mail').scrollIntoView({ block: 'nearest', behavior: 'instant' }); } }; // sonst stünde die Meldung unter dem Bildrand
/* Angenommen heißt: Die Antwort ist die Danke-Seite, und Netlify hat das Formular beim Deploy erkannt (dann fehlt data-netlify im
   ausgelieferten HTML). Was das nicht zeigen kann, steht in docs/betrieb.md. */
async function schicken() {
  let a, text; try { a = await fetch('/danke/', { signal: AbortSignal.timeout(20000), method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(new FormData(form)).toString() }); text = await a.text(); } catch { return 'netz'; }
  return !a.ok ? 'server' : !text.includes('data-anfrage="angenommen"') || (!lokal && form.hasAttribute('data-netlify')) ? 'offen' : '';
}
form.addEventListener('submit', async (e) => {
  e.preventDefault(); if (knopf.getAttribute('aria-disabled') === 'true') return;
  const f = felder.filter((id) => !pruefe(id)); if (f.length) return $('#' + f[0]).focus();
  ausfall(''); knopf.setAttribute('aria-disabled', 'true'); knopf.textContent = $('#sende-s').textContent = 'Wird gesendet'; form.setAttribute('aria-busy', 'true');
  const art = await schicken();
  knopf.removeAttribute('aria-disabled'); form.removeAttribute('aria-busy'); $('#sende-s').textContent = ''; knopf.textContent = senden(); if (art) return ausfall(art);
  $('#d-web').textContent = wert('web') || 'eurem Vorhaben'; $('#d-mail').textContent = wert('mail'); form.hidden = true; danke.hidden = false; danke.focus();
});
$('#nochmal').addEventListener('click', () => { form.reset(); felder.forEach((id) => melde(id, '')); webText(); danke.hidden = true; form.hidden = false; $('[name=paket]:checked').focus(); });

/* /kontakt/?paket=Complete&website=… wählt das Paket vor und übernimmt Adresse und Vorhaben */
const q = new URLSearchParams(location.search), dazu = q.get('vorhaben'), mit = q.get('website'), vorwahl = $$('[name=paket]').find((n) => n.value === q.get('paket'));
if (dazu) $('#vorhaben').value = vorgabe = dazu.trim().slice(0, 500); if (mit) $('#web').value = mit.trim().slice(0, 200); if (vorwahl) vorwahl.checked = true;
webText(); addEventListener('pageshow', () => setTimeout(webText)); // nach „Zurück“ stellt der Browser die Auswahl wieder her
