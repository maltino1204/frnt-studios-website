// Es arbeitet immer nur eine Kugel. Solange auf der Seite eine größere zu sehen ist, steht das Zeichen im Kopf ohne seine.
const kopf = document.querySelector('#kopf'), andere = [...document.querySelectorAll('.zeichen-block, .e1, .neu-seite, [data-schritte]')], bild = document.querySelector('#zeichen');
/** Startseite: Den Weg der Kugel kennt der Raum. heim heißt, sie liegt wieder im Kopf. */
export const raum = { flug: null, heim: false };
export function pruefe() {
  const oben = kopf.offsetHeight, h = innerHeight, sieht = (n) => { const r = n.getBoundingClientRect(), l = n.matches('[data-schritte]') ? n.lastElementChild.querySelector('h3').getBoundingClientRect().bottom : r.bottom; return r.top < h - 24 && l > oben; };
  const start = raum.flug ? !raum.heim && raum.flug.getBoundingClientRect().bottom > oben : bild && sieht(bild);
  kopf.classList.toggle('ohne', !!start || andere.some(sieht));
}
let da = false; const an = () => { if (!da) { da = true; requestAnimationFrame(() => { da = false; pruefe(); }); } };
addEventListener('scroll', an, { passive: true }); addEventListener('resize', an); pruefe();
