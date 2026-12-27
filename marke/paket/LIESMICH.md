# FRNT: Zeichen und Schrift

FRNT ohne O. Das O ist die Kugel: Vier Buchstaben stehen als fester Block, dazwischen liegt eine rote Kugel. Verbindlich ist `docs/marke-kugel.md`.

## Welche Datei wofür
Alle Dateien liegen in `zeichen/block/`. „hell“ steht auf hellem Grund (Buchstaben in Ochsenblut), „dunkel“ auf dunklem (Buchstaben in Eisblau).

| Datei | Einsatz |
|---|---|
| `block-hell`, `block-dunkel` (SVG, PNG 1600) | Normalfall, ab 48 px oder 12 mm Höhe |
| `block-zinn.svg` | auf Zinnober |
| `block-flach-hell`, `block-flach-dunkel` | 24 bis 48 px |
| `block-schwarz`, `block-weiss` | einfarbiger Druck, Stempel, Gravur |
| `kurzzeichen-hell`, `-dunkel`, `-zinn` | kleine Flächen ab 32 px |
| `kurzzeichen-flach-hell`, `kurzzeichen-schwarz`, `favicon.svg`, `favicon-32.png` | unter 32 px |
| `app-icon`, `apple-touch-icon.png` | App-Symbol |
| `profilbild` (SVG, PNG 1080) | Profile, auch rund beschnitten |

Alle übrigen Dateien direkt in `zeichen/` (`wortmarke-…`, `frnt-studios-…`, `kurzzeichen-…`, `avatar-1080.png`, `fassung.mjs`, `png/`) gehören zum alten Zeichen und werden nicht mehr verwendet.

## Regeln
- Schutzraum ringsum: Dicke des F-Stamms, 33 von 213 der Blockbreite.
- Der Name steht als Text „FRNT Studios“ daneben, wo er nicht ohnehin vorkommt. Keine einzeilige Wortmarke.
- Nicht umfärben, kein Verlauf außer auf der Kugel.
- Höchstens eine Kugel je Fläche. Arbeitet sie anderswo, steht der Block ohne sie.
- Bilder und Oberflächen liegen auf rechteckigen Tafeln mit Seitenflächen rechts und unten (45°), nie in der Kugel.
- Für Plakat, Karte und Beitrag dürfen die vier Buchstaben in die Ecken des Formats rücken, die Kugel oder das Projekt liegt dazwischen.

## Im Code
```js
import { block, flach, kurz, innen } from './zeichen/block.mjs';
block('dunkel');               // ganzes SVG
innen.block('hell', false);    // Inhalt ohne Hülle, ohne Kugel
```
Tafel, Satzpunkt und Buchstaben in den Ecken: `vorlagen/technik/marke.mjs`.

## Farben
| Farbe | Wert | Einsatz |
|---|---|---|
| Ochsenblut | `#3B0A17` | Bühne, Text, Block auf hell |
| Eisblau, hell, Papier | `#B9D2DC`, `#DBE8ED`, `#F3F8FA` | Leseflächen, Block auf dunkel |
| Zinnober | `#FF4A1C` | Kugel und Hauptaktion, sonst nichts |
| Pflaume | `#867D92` | Schatten auf hellem Grund, feine Linien |
| Seitenflächen unten, rechts | hell `#7A1420`, `#A5231F`; dunkel `#6F8D9A`, `#8FAEBB` | Block und Tafel |

## Schrift
Überschriften ab 22 px: FRNT Display Bold. Text: Special Gothic 400 bis 700. Web: `schrift/schrift.css` und die WOFF2. Büro: beide TTF installieren.
SIL Open Font License 1.1, `OFL.txt` immer mitgeben. Einzelheiten in `HERKUNFT.txt`.

## Offen
Keine Marken- oder Ähnlichkeitsrecherche, keine Druck- oder Stickprobe.
