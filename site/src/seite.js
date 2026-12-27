// Unterseiten: Filme im Sichtfeld, Probe der Verwaltung, Anfrage
const $$ = (s, w = document) => [...w.querySelectorAll(s)], $ = (s) => document.querySelector(s);
if ($('#form')) import('./anfrage.js');
if ($('[data-schritte]')) import('./schritte.mjs');
if ($('[data-schritte],.zeichen-block,.neu-seite')) import('./kugel.mjs');

/* Filme laufen nur im Sichtfeld, lassen sich anhalten und starten bei reduzierter Bewegung nicht von selbst */
const wenig = matchMedia('(prefers-reduced-motion:reduce)'); let ruhig = wenig.matches || !!navigator.connection?.saveData;
const filme = $$('video[data-film]'), sicht = new Set(), knoepfe = $$('[data-halt]');
const stelle = () => { for (const v of filme) { if (sicht.has(v) && !ruhig) { if (!v.src) v.src = (matchMedia('(max-width:640px)').matches && v.dataset.hand) || (matchMedia('(max-width:899px)').matches && v.dataset.klein) || v.dataset.film; v.play().catch(() => {}); } else v.pause(); } for (const k of knoepfe) { k.hidden = false; k.textContent = ruhig ? 'Film abspielen' : 'Film anhalten'; } };
for (const v of filme) v.addEventListener('playing', () => { const b = v.previousElementSibling; (b.querySelector('img') || b).style.opacity = 0; }, { once: true }); // sonst schaut das Standbild am Rand hervor
if (filme.length) { const io = new IntersectionObserver((e) => { for (const x of e) x.isIntersecting ? sicht.add(x.target) : sicht.delete(x.target); stelle(); }, { threshold: .25 }); filme.forEach((v) => io.observe(v)); for (const k of knoepfe) k.addEventListener('click', () => { ruhig = !ruhig; stelle(); }); }

wenig.addEventListener('change', () => { ruhig = wenig.matches; stelle(); ziehen(); });

/* Ein räumlicher Moment je Seite: die alte Seite folgt dem Scrollen (--a von 0 bis 1). Ohne Skript und bei reduzierter Bewegung steht das Ende. */
const zuege = $$('[data-zug]'), ziehen = () => { for (const z of zuege) { const r = z.getBoundingClientRect(), a = wenig.matches ? 1 : Math.min(1, Math.max(0, (innerHeight * .85 - r.top) / (innerHeight * .5))); z.style.setProperty('--a', a.toFixed(4)); } };
if (zuege.length) { let da = false; const an = () => { if (!da) { da = true; requestAnimationFrame(() => { da = false; ziehen(); }); } }; addEventListener('scroll', an, { passive: true }); addEventListener('resize', an); ziehen(); }

/* Bedienbare Proben: das Ergebnis erscheint sofort, wie auf der fertigen Website */
const zeige = (n, text) => { n.textContent = text; n.classList.remove('neu'); void n.offsetWidth; n.classList.add('neu'); };
const kurz = (t) => t.replace('.00', '');
$('#probe form')?.addEventListener('submit', (e) => { e.preventDefault(); zeige($('#p-text'), $('#p-zu').checked ? 'Heute geschlossen' : `Mo\u2060–\u2060Fr ${kurz($('#p-von').value)}\u2060–\u2060${kurz($('#p-bis').value)}\u00a0Uhr`); });
$('#buchen form')?.addEventListener('submit', (e) => { e.preventDefault(); const d = new FormData(e.target); zeige($('#b-text'), `${d.get('tag')}, ${d.get('zeit')} Uhr gebucht`); });
/* Paketwahl; nach „Zurück“ stellt der Browser die Haken wieder her, dann wird neu gerechnet */
const wahl = $('#paketwahl form'), rechne = () => { const d = new FormData(wahl), gross = d.has('neu') || d.has('selbst') || d.has('mehr');
  const name = gross ? 'Complete' : 'Redesign', k = $('#w-knopf'), shop = d.has('shop'); $('#w-name').textContent = gross ? 'Dann passt Complete' : 'Eure bestehende Website, neu gestaltet: Redesign'; k.textContent = shop ? 'Vorhaben besprechen' : name + ' anfragen'; k.href = '/kontakt/?' + new URLSearchParams(shop ? { paket: 'Shop oder Buchung', vorhaben: name + ', dazu Shop, Buchung oder eigene Funktionen' } : { paket: name }); $('#w-dazu').textContent = d.has('shop') ? 'Dazu ein eigener Festpreis für die Funktionen.' : ''; const t = gross ? 'ab 6.990\u00a0€ netto' : 'ab 3.490\u00a0€ netto'; if ($('#w-preis').textContent !== t) zeige($('#w-preis'), t); };
if (wahl) { wahl.addEventListener('change', rechne); addEventListener('pageshow', () => setTimeout(rechne)); }
/* Menü schließt mit Escape und bei Klick daneben */
const menue = $('.menue'); addEventListener('keydown', (e) => { if (e.key === 'Escape' && menue?.open) { menue.open = false; $('.menue summary').focus(); } }); addEventListener('pointerdown', (e) => { if (menue?.open && !menue.contains(e.target)) menue.open = false; }); menue?.addEventListener('focusout', (e) => { if (e.relatedTarget && !menue.contains(e.relatedTarget)) menue.open = false; });
