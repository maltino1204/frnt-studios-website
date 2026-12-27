# Betrieb und Veröffentlichung

**Bauen:** `node tools/bau.mjs` schreibt nach `site/dist`. Mit `--server` läuft die Vorschau auf http://localhost:4700 (anderer Port: `PORT=4720`). Anfragen werden dort verworfen, die Antwort ist die Danke-Seite.

**Aufbau**
- `site/index.html`: Startseite
- `site/seiten/*.html`: Unterseiten. Titel und Beschreibung stehen als JSON im ersten Kommentar.
- `tools/seiten.mjs`: gemeinsamer Kopf, Fuß, Metaangaben, strukturierte Daten und die Sätze zum Ablauf nach einer Anfrage (`SAETZE`). In den Seiten stehen dafür Platzhalter wie `{{PRUEFUNG}}` oder `{{SCHRITTE}}`.
- `tools/formular.mjs`: prüft das Formular im gebauten HTML, sonst bricht der Bau ab
- `tools/konzepte.mjs`: Texte, Reihenfolge und Adressen der fünf Konzeptprojekte
- `marke/paket/`: Schriften und Zeichen, die der Bau übernimmt

**Adresse der Konzeptprojekte:** Die Umgebungsvariable `KONZEPT_BASIS` (z. B. `https://…`, ohne Ordner) nennt, wo die fünf Showcases liegen. Ohne sie bricht der Produktionsbau ab, und Netlify-Vorschauen zeigen keine Links zu den Projekten. Lokal gilt `KONZEPT_PORT` oder der Port je Projekt.
- `netlify.toml`: Baubefehl und Ordner

**Suche:** Jeder Bau außer dem Produktions-Deploy trägt `X-Robots-Tag: noindex`. `robots.txt` und `sitemap.xml` entstehen beim Bau.

**Sperre:** Ein Produktions-Deploy bricht ab, solange in den Rechtstexten `[[MISSING: …]]` steht.

## Anfragen (Netlify Forms)
Das Formular heißt `anfrage` und steht einmal in `site/index.html`. `/kontakt/` bekommt beim Bau dieselbe Fassung.

| Feld | Name | Pflicht |
|---|---|---|
| Worum geht es? | `paket` | vorbelegt mit „Noch offen“ |
| Website | `website` | beim Redesign, sonst Website oder Beschreibung |
| Kurze Beschreibung | `vorhaben` | nur ohne Website |
| Budget, netto | `budget` | nein, vorbelegt mit „Weiß ich noch nicht“ |
| Zeitplan | `zeitplan` | nein, vorbelegt mit „Noch offen“ |
| Name | `name` | ja |
| E-Mail | `email` | ja, Netlify nutzt es als Antwort-Adresse |
| Telefon | `telefon` | nein |

Dazu unsichtbar: `form-name`, `subject` (Betreff der Benachrichtigung) und der Honeypot `firma2`. Neue Felder auch in `tools/formular.mjs` eintragen und in der Datenschutzerklärung nennen. Links können vorbelegen: `/kontakt/?paket=Complete&website=…&vorhaben=…`.

**Einrichten**, im richtigen Netlify-Projekt:
1. Forms > Enable form detection, danach neu deployen.
2. Forms > Submission notifications > E-Mail an info@frnt-studios.de. Eine Adresse außerhalb des Teams muss die Bestätigungsmail annehmen.
3. Im ausgelieferten HTML von `/` und `/kontakt/` nach `data-netlify` suchen: `curl -s <Adresse>/kontakt/ | grep -c data-netlify`. **Es muss 0 herauskommen.** Netlify entfernt das Attribut, wenn es das Formular erkannt hat ([Doku](https://docs.netlify.com/manage/forms/setup/)).
4. Je eine Testanfrage von `/` und `/kontakt/` senden, eine davon ohne JavaScript, mit echter Adresse und ganzen Sätzen. Eingang mit allen Feldern in Netlify und im Postfach prüfen, Antwort-Adresse prüfen, Testanfragen löschen.

**Wann die Website „Angekommen“ sagt:** Die Antwort hat einen Erfolgsstatus, sie enthält die Danke-Seite (Kennzeichen `data-anfrage`), und `data-netlify` fehlt im ausgelieferten HTML. Fehlt eins davon, bleiben alle Angaben stehen, und es erscheint ein Link, der sie fertig ausgefüllt per E-Mail schickt.

**Was die Website nicht erkennen kann:**
- Netlify antwortet auch dann mit Erfolg, wenn der Spamfilter (Akismet) die Anfrage aussortiert. Deshalb **mindestens wöchentlich unter Forms die Liste „Spam submissions“ ansehen**.
- Ist der Honeypot ausgefüllt, verwirft Netlify die Anfrage still. Sie steht in keiner Liste.
- Wird das Formular in Netlify später gelöscht oder scheitert nur die Benachrichtigung, merkt die Seite das nicht sicher. Eine gelöschte Form beantwortet Netlify laut Anleitung mit 404, dann erscheint die Fehlermeldung.
- Ohne JavaScript zeigt der Browser immer `/danke/`, auch bei abgeschalteter Formularerkennung. Die Seite sagt deshalb nicht „Angekommen“ und nennt die E-Mail-Adresse.
- Ohne JavaScript prüft nur der Browser Name und E-Mail. Eine Anfrage kann dann ohne Website und Beschreibung ankommen, und aus Links vorbelegte Angaben fehlen.
- Dass Netlify auf einen Versand per Skript die Danke-Seite zurückgibt, ist nicht dokumentiert. Zeigt die Testanfrage „Wir haben keine Bestätigung“, obwohl sie in Netlify liegt, die Prüfung in `schicken()` (`site/src/anfrage.js`) anpassen. **Vor dem Livegang auf einer Branch-Vorschau klären.**

Weiterer Spam-Schutz ohne Captcha ist nicht eingebaut. Kommt zu viel durch, zuerst Muster in der Spam-Liste ansehen.

Netlify löscht Anfragen nicht von selbst. Die in der Datenschutzerklärung genannte Frist muss jemand einhalten, auch für die Spam-Liste.

## Vor dem Livegang
- [ ] Richtung vom Inhaber bestätigt
- [ ] Offene Angaben in der Datenschutzerklärung ergänzt, Rechtstexte juristisch geprüft
- [ ] Die fünf Konzeptprojekte liegen auf ihrer Adresse (noindex), `KONZEPT_BASIS` ist gesetzt, alle fünf Links öffnen
- [ ] Netlify-Projekt von frnt-studios.de geprüft (Baubefehl und Ordner kommen aus `netlify.toml`)
- [ ] Branch-Vorschau geprüft, Testanfrage angekommen
- [ ] Freigabe, dann Zusammenführen nach `main`
- [ ] Danach: Startseite, alle Unterseiten, `/demo/` und `/angebot/` (404), Linkvorschau, Sitemap in der Search Console

**Wichtig:** Livegang nur über einen Produktionsbau. Eine Vorschau zur Produktion zu befördern, behielte `noindex` und umginge die Sperre. Im Netlify-Projekt prüfen, ob noch `frnt-live` als Basis- oder Ausgabeordner eingetragen ist. Die Testanfrage von `/` und von `/kontakt/` senden.

**Zurück:** In Netlify den letzten guten Deploy erneut veröffentlichen.
