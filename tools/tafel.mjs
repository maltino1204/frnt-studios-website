// Bausteine der Unterseiten: Filme auf Tafeln (stil.css, „Tafel“) und das Zeichen mit Kanten.
import { innen, kugel } from '../marke/paket/zeichen/block.mjs';
/* {{FILM form name | Beschreibung | Bildunterschrift}}, form: breit 16:10, weit flacher, hoch hochkant.
   Das Standbild ist ein eigenes Bild unter dem Film: es kann kleiner und früher laden und bleibt ohne JavaScript stehen. */
function film(form, name, alt, unterschrift, erster) {
  const m = name.endsWith('-m'), masse = m ? 'width="585" height="1266"' : name.endsWith('-w') ? 'width="1280" height="528"' : 'width="1280" height="800"', b = `/arbeiten/${name}-`;
  // Auf dem Handy läuft die Handyfassung der Website auf einer hohen Tafel, sonst wäre darauf nichts zu erkennen
  const hand = /^(stilling|holtenau|vorderhaus|grossmarkt)-d$|^nordbad-w$/.test(name) && form !== 'hoch' ? name.slice(0, -1) + 'm' : '';
  const v = `${hand && `<picture><source media="(max-width:640px)" srcset="/arbeiten/${hand}-585.webp">`}<img class="film f-${name}" src="${b}${m ? 585 : 1600}.webp"${m ? '' : ` srcset="${b}800.webp 800w, ${b}1600.webp 1280w" sizes="(min-width:900px) 70vw, 88vw"`} ${masse} alt="${alt}" ${erster ? 'fetchpriority="high"' : 'loading="lazy"'}>${hand && '</picture>'}<video class="film f-${name}" muted loop playsinline preload="none" ${masse} data-film="/filme/${name}.mp4"${m ? '' : ` data-klein="/filme/${name.slice(0, -2)}-k.mp4"`}${hand && ` data-hand="/filme/${hand}.mp4"`} aria-hidden="true" tabindex="-1"></video>`;
  return `<figure class="schau-film"><div class="tafel t-${form}${hand && ' t-hand'}">${v}</div><figcaption><span>${unterschrift}</span><button class="filmhalt" type="button" data-halt hidden>Film anhalten</button></figcaption></figure>`;
}
/* {{ZEICHEN da}}: die Kugel liegt an ihrem Platz. {{ZEICHEN weg}}: sie ist davongerollt (Fehlerseite). */
const zeichen = (z) => `<div class="zeichen-block"><svg viewBox="0 0 ${z === 'weg' ? '310' : '213'} 213" aria-hidden="true">${innen.block('hell', z === 'da')}${z === 'weg' ? kugel(268, 175, 34) : ''}</svg></div>`;
export const ersetze = (t) => { let n = 0; return t.replace(/\{\{FILM (\w+) ([\w-]+) \| (.*?) \| (.*?)\}\}/g, (_, f, name, alt, u) => film(f, name, alt, u, !n++)).replace(/\{\{ZEICHEN (\w+)\}\}/g, (_, z) => zeichen(z)); };
