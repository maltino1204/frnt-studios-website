import './anfrage.js';
import './schritte.mjs';
import { pruefe, raum as weg } from './kugel.mjs';
const $ = (s, w = document) => w.querySelector(s), $$ = (s, w = document) => [...w.querySelectorAll(s)];
const html = document.documentElement, klemm = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const kopf = $('#kopf'), flug = $('.flug'), einstieg = $('#einstieg'), artikel = $$('.arbeiten article'), leiste = $('#leiste'), stapel = $('#stapel');
/* Der Raum braucht Höhe und einen kurzen Einstieg, sonst erscheint dieselbe Seite als Liste */
const buehne = $('.buehne'), gross = () => parseFloat(getComputedStyle(html).fontSize) > 22; // stark vergrößerte Schrift braucht die Liste
const passt = () => !verloren && !gross() && matchMedia('(prefers-reduced-motion:no-preference) and (min-height:600px)').matches && $('#zeichen').getBoundingClientRect().height > 130;
const an = () => raum && html.classList.contains('raum');
/* Merkt sich beim Scrollen, wo man ist, damit Drehen, neue Fenstergrößen und der Wechsel zur Liste dort weitergehen */
let verloren = false, breite = innerWidth, hoehe = innerHeight, warteGroesse, merk = { t: 0, i: -1 };
const anders = () => innerWidth !== breite || Math.abs(innerHeight - hoehe) > 120;
const startZiel = history.state?.i ?? 0; // vor dem ersten merke(), das den Verlauf überschreibt
function merke(t) {
  const m = innerHeight / 2;
  if (an() && t < 1) { const s = raum.stelle(t) - 2, i = Math.round(s); merk = { t, i: Math.abs(s - i) < .5 && i >= 0 && i < artikel.length ? i : -1 }; if (location.hash === '#arbeiten' && history.state?.i !== merk.i) history.replaceState({ i: merk.i }, ''); return; }
  const i = an() ? -1 : artikel.findIndex((a) => { const r = a.getBoundingClientRect(); return r.top < m && r.bottom > m; }); if (i >= 0) { merk = { t: 0, i }; return; }
  const el = $$('main>section:not(.flug)').find((x) => { const r = x.getBoundingClientRect(); return r.top < m && r.bottom > m; }); merk = el ? { i: -1, el, q: (m - el.getBoundingClientRect().top) / el.offsetHeight } : { t: scrollY < innerHeight ? 0 : 1, i: -1 };
}
function hin(m) {
  const y = (v) => scrollTo({ top: v, behavior: 'instant' });
  if (m.el) y(scrollY + m.el.getBoundingClientRect().top + m.q * m.el.offsetHeight - innerHeight / 2);
  else if (m.i >= 0) an() ? zu(m.i, 'instant') : artikel[m.i].scrollIntoView({ behavior: 'instant', block: 'center' });
  else if (an()) y(flug.offsetTop + (flug.offsetHeight - buehne.offsetHeight) * m.t);
  else if (raum.stelle(m.t) < 1.5) y(0); else artikel.at(-1).scrollIntoView({ behavior: 'instant', block: 'center' });
}
function umstellen(ein, m = merk) { if (!raum) return; html.classList.toggle('raum', ein); html.classList.toggle('steht', ein); if (!ein) for (const a of artikel) { a.style.opacity = a.style.transform = ''; a.classList.remove('da'); } weg.flug = ein ? flug : null; pruefe(); deckung.length = 0; einstieg.style.cssText = ''; flugHoehe = flug.offsetHeight; breite = innerWidth; hoehe = innerHeight; if (ein) raum.neu(); hin(m); raum.zeige(ein); lauf(); }
let raum = null; const schmal = matchMedia('(max-width:899px)'), sparsam = !!navigator.connection?.saveData;
/* Die Beschriftung liegt auf derselben Fläche wie die Tafeln: Der Raum meldet in jedem Bild, wie weit sie gewandert ist */
const deckung = [];
function beschriften(i, x, y, d) {
  const a = artikel[i]; if (d > 0) a.style.transform = `translate(${x.toFixed(2)}px,${y.toFixed(2)}px)`; if (deckung[i] === d) return; deckung[i] = d; a.style.opacity = d; a.classList.toggle('da', d > 0);
  if (d > .5) stationen.children[i].setAttribute('aria-current', 'true'); else stationen.children[i].removeAttribute('aria-current');
}
const stationen = $('#stationen'), zu = (i, behavior = 'smooth') => scrollTo({ top: flug.offsetTop + (flug.offsetHeight - buehne.offsetHeight) * raum.anteil(i + 2), behavior });
artikel.forEach((a, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = $('h3', a).textContent; b.addEventListener('click', () => zu(i)); stationen.append(b); });

/* Jede Tafel lässt sich anwählen, auch unterwegs: Über ihr liegt ein echter Link in genau der Form, die der Raum gerade zeichnet.
   Tastatur und Vorlesen nutzen den Link in der Beschriftung, deshalb ist dieser hier aus beidem heraus. */
const griffe = document.createElement('div'); griffe.className = 'griffe'; griffe.setAttribute('aria-hidden', 'true'); $('.arbeiten').before(griffe);
const griff = artikel.map((a, i) => { const g = document.createElement('a'); g.href = $('.text', a).href; g.tabIndex = -1; g.draggable = false; g.hidden = true; griffe.append(g);
  const hebe = (ja) => { raum?.heb(ja ? i : -1); a.classList.toggle('gemeint', ja); }; g.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && hebe(true)); g.addEventListener('pointerleave', () => hebe(false)); return g; });
const greifen = (i, ecken) => { const g = griff[i]; g.hidden = !ecken; if (ecken) g.style.clipPath = `polygon(${ecken.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(',')})`; else artikel[i].classList.remove('gemeint'); };

/* Der Raum lädt nach dem ersten Bild. Ohne WebGL bleibt das Standbild und darunter die normale Liste. */
const zurArbeit = (i) => { if (an() && location.hash === '#arbeiten' && i >= 0) zu(i, 'instant'); };
async function raumStarten() {
  if (!html.classList.contains('raum')) return; await document.fonts.ready; if (!passt()) return html.classList.remove('raum');
  try {
    const m = await import('./raum.js');
    raum = await m.raum($('#raum'), artikel.map((a) => ({ art: a.dataset.art, weit: 'weit' in a.dataset, bild: $('.bild', a), ort: $('.ort', a) })), { zeichen: $('#zeichen'), kopf: $('.marke svg', kopf), heim: (ja) => { if (ja !== weg.heim) { weg.heim = ja; pruefe(); } }, grund: getComputedStyle(html).getPropertyValue('--nacht').trim(), lage: beschriften, flaeche: greifen });
    weg.flug = flug; if (sparsam) anhalten(true); lauf(); if (scrollY > 4) raum.sofort(anteil()); requestAnimationFrame(() => requestAnimationFrame(() => { html.classList.add('steht'); if (scrollY < innerHeight * .3) raum.anfangen(); lauf(); })); window.frntRaum = raum;
    $('#raum').addEventListener('webglcontextlost', (e) => { e.preventDefault(); verloren = true; umstellen(false); }); $('#raum').addEventListener('webglcontextrestored', () => { verloren = false; raum.wieder(); });
    zurArbeit(startZiel);
    // zweimal, weil der Browser seine eigene Scrollposition erst danach wiederherstellt
    addEventListener('popstate', (e) => { const i = Math.max(0, e.state?.i ?? 0); for (const ms of [60, 260]) setTimeout(() => zurArbeit(i), ms); });
    new IntersectionObserver((e) => raum.zeige(e[0].isIntersecting && an())).observe(flug);
    if (matchMedia('(hover:hover) and (pointer:fine)').matches) { buehne.addEventListener('pointermove', (e) => raum.zeiger(e.clientX / innerWidth, e.clientY / innerHeight), { passive: true }); buehne.addEventListener('pointerleave', () => raum.zeiger(null, null)); }
  } catch (e) { console.warn('Raum nicht verfügbar, zeige Liste', e); html.classList.remove('raum', 'steht'); lauf(); }
}

const anteil = () => { const r = flug.getBoundingClientRect(); return klemm(-r.top / Math.max(1, r.height - buehne.offsetHeight)); };
function lauf() {
  if (html.classList.contains('steht') && anders()) return; // erst die neue Größe abwarten
  const y = scrollY, h = innerHeight, r = flug.getBoundingClientRect(), t = anteil();
  merke(t);
  if (an()) {
    raum.fahre(t); const s = raum.stelle(t);
    einstieg.style.transform = `translateY(${-klemm(s / .5) * 16}svh)`; einstieg.style.pointerEvents = s > .3 ? 'none' : ''; einstieg.style.opacity = 1 - klemm((s - .05) / .19); // wandert mit der Fläche nach oben und macht der Kugel Platz
    $('.fussleiste').classList.toggle('da', s > 1.7); $('.fussleiste').classList.toggle('start', s < .35);
    // Was den Fokus trägt, ist zu sehen: Scrollt man davon weg, gibt es ihn ab
    const f = document.activeElement, i = artikel.findIndex((a) => a.contains(f)); if (i >= 0 ? Math.round(klemm(s - 2, -1, artikel.length - 1)) !== i : s > .3 && einstieg.contains(f)) f.blur();
    // Auf schmalen Fenstern steht der Pausenknopf oben. Schiebt der nächste Abschnitt ihn hinaus, hält der Film an.
    raum.pause(schmal.matches && r.bottom < h - 8);
  }
  kopf.classList.toggle('frei', !!an() && raum.stelle(t) > artikel.length + 1.04 && r.bottom > h - 1); // die Kugel rollt unter dem Kopf hindurch an ihren Platz
  const dunkel = r.bottom > 40;
  kopf.classList.toggle('oben', y < h * .26); kopf.classList.toggle('dunkel', dunkel); kopf.classList.toggle('flaeche', !dunkel || (an() ? raum.stelle(t) > .5 : y > 80)); farbe.content = dunkel ? '#3B0A17' : '#B9D2DC';
  leiste.classList.toggle('da', (an() && h < 720 ? r.bottom < h * .6 : y > h * (an() ? 1.3 : .7)) && /* auf kleinen Handys gehört die Höhe den Filmen */ $('#anfrage').getBoundingClientRect().top > h * .8);
  const q = stapel.getBoundingClientRect(); stapel.style.setProperty('--a', html.classList.contains('raum') ? klemm((h * .92 - q.top) / (h * .62)).toFixed(3) : 1);
}
const farbe = $('meta[name=theme-color]'); let flugHoehe = flug.offsetHeight, wartet = false; addEventListener('scroll', () => { if (!wartet) { wartet = true; requestAnimationFrame(() => { wartet = false; lauf(); }); } }, { passive: true }); addEventListener('resize', () => { if (!anders() || !raum) { if (an() && flug.offsetHeight !== flugHoehe) { flugHoehe = flug.offsetHeight; hin(merk); } return lauf(); } clearTimeout(warteGroesse); warteGroesse = setTimeout(() => { const m = merk; if (!html.classList.contains('raum')) html.classList.add('raum'); umstellen(passt(), m); }, 150); });
/* Tastatur: Wer in ein Projekt springt, wird zu seiner Station gebracht */
artikel.forEach((a, i) => a.addEventListener('focusin', () => { if (an() && !a.classList.contains('da')) { zu(i, 'instant'); raum.sofort(raum.anteil(i + 2)); } }));
$('.fussleiste').addEventListener('focusin', (e) => { if (an() && e.target.matches(':focus-visible') && (!$('.fussleiste').classList.contains('da') || flug.getBoundingClientRect().bottom < innerHeight - 8)) setTimeout(() => zu(artikel.length - 1, 'instant'), 30); }); // nach dem eigenen Scrollen des Browsers
/* Bühne und Filme lassen sich mit einem Knopf anhalten (WCAG 2.2.2) */
const halt = $('#halt');
function anhalten(steht) { halt.textContent = steht ? 'Bewegung abspielen' : 'Bewegung anhalten'; halt.dataset.steht = steht ? 1 : ''; raum?.bewege(!steht); }
halt.addEventListener('click', () => anhalten(!halt.dataset.steht));
/* Ankerlinks auf die Arbeiten führen zur ersten Station im Raum */
$$('a[href="#arbeiten"]').forEach((a) => a.addEventListener('click', (e) => { if (!an()) return; e.preventDefault(); if (location.hash !== '#arbeiten') history.pushState({ i: 0 }, '', '#arbeiten'); zu(0); if (a.classList.contains('sprung')) $('#arbeiten').focus({ preventScroll: true }); }));
einstieg.addEventListener('focusin', (e) => { if (an() && e.target.matches(':focus-visible') && scrollY > innerHeight * .2) scrollTo({ top: 0, behavior: 'instant' }); });

/* Verwaltung: ändert die echte Überschrift dieser Seite */
const feld = $('#v-titel'), info = $('#v-info'), titel = $('#titel'), standard = titel.textContent, entwurf = $('.e3 [data-titel]'), vorne = $('.e1 [data-titel]');
const passe = () => { feld.style.height = 'auto'; feld.style.height = feld.scrollHeight + 2 + 'px'; }; new ResizeObserver(passe).observe(feld.parentElement); // auch mit großer Schrift ist alles zu lesen
const setzen = (t) => { entwurf.textContent = vorne.textContent = titel.textContent = t; titel.classList.toggle('lang', t.length > 38); raum?.neu(); };
feld.addEventListener('input', () => { passe(); entwurf.textContent = feld.value.trim() || 'Überschrift fehlt'; stapel.classList.remove('geht'); info.textContent = 'Entwurf, noch nicht veröffentlicht.'; });
let erscheint = 0;
$('#verwaltung').addEventListener('submit', (e) => { e.preventDefault(); const t = feld.value.trim(); if (!t) { info.textContent = 'Ohne Überschrift lässt sich die Seite nicht veröffentlichen.'; return feld.focus(); } stapel.classList.remove('geht'); void stapel.offsetWidth; stapel.classList.add('geht'); clearTimeout(erscheint); erscheint = setTimeout(() => setzen(t), 620); info.textContent = 'Veröffentlicht. Scrollt nach oben, eure Überschrift steht jetzt dort.'; });
$('#verwaltung').addEventListener('reset', (e) => { e.preventDefault(); clearTimeout(erscheint); stapel.classList.remove('geht'); feld.value = standard; setzen(standard); passe(); info.textContent = 'Wieder im Original.'; });

matchMedia('(prefers-reduced-motion:reduce)').addEventListener('change', () => { if (raum) { if (passt() !== an()) umstellen(passt()); } else if (passt()) { html.classList.add('raum'); raumStarten(); } else html.classList.remove('raum'); lauf(); });
/* Schriftgröße im laufenden Betrieb geändert: zwischen Raum und Liste wechseln */
new ResizeObserver(() => { if (raum) { if (passt() !== an()) umstellen(passt()); } else if (gross()) html.classList.remove('raum'); }).observe($('#mass'));
lauf(); requestAnimationFrame(() => setTimeout(raumStarten, 0));
const menue = $('.menue'); addEventListener('keydown', (e) => { if (e.key === 'Escape' && menue.open) { menue.open = false; $('.menue summary').focus(); } }); addEventListener('pointerdown', (e) => { if (menue?.open && !menue.contains(e.target)) menue.open = false; }); menue?.addEventListener('focusout', (e) => { if (e.relatedTarget && !menue.contains(e.relatedTarget)) menue.open = false; });
