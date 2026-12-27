// Ablauf: Die Kugel steht immer an dem Schritt, der gerade gelesen wird. Ohne Skript liegt sie am ersten.
const listen = [...document.querySelectorAll('[data-schritte]')];
function setzen() {
  for (const l of listen) {
    const s = [...l.children], i = Math.max(0, s.findLastIndex((n) => n.getBoundingClientRect().top < innerHeight * .52)), h = s[i].querySelector('h3'), r = h.getBoundingClientRect(), zeile = parseFloat(getComputedStyle(h).lineHeight) || r.height;
    l.style.setProperty('--y', `calc(${(r.top - l.getBoundingClientRect().top + zeile / 2).toFixed(1)}px - var(--k)/2)`);
    l.closest('.weg')?.style.setProperty('--fertig', ['0%', '46%', '46%', '100%', '100%', '100%'][i]);
  }
}
if (listen.length) { let da = false; const an = () => { if (!da) { da = true; requestAnimationFrame(() => { da = false; setzen(); }); } }; addEventListener('scroll', an, { passive: true }); addEventListener('resize', an); document.fonts.ready.then(setzen); setzen(); }
