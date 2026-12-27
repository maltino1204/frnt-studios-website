// Fahrten für konzeptfilme.mjs. s: Sekunden, nach: Ziel [Auswahl, Anteil der Strecke, Versatz], tu: einmal zu Beginn, waehrend: bei jedem Bild mit 0–1.
const klick = (s) => (p) => p.evaluate((s) => document.querySelector(s).click(), s);
const zeiger = (x0, y0, x1, y1) => async (p, e, hand) => { if (hand) return; const { width: b, height: h } = p.viewportSize(); await p.mouse.move((x0 + (x1 - x0) * e) * b, (y0 + (y1 - y0) * e) * h); };
const regler = (s, von, bis) => (p, e) => p.evaluate(([s, w]) => { const r = document.querySelector(s); r.value = w; r.dispatchEvent(new Event('input', { bubbles: true })); }, [s, von + (bis - von) * e]);
export const FAHRTEN = {
  nordbad: { ordner: 'hotel', weit: true, stil: '.ansage{visibility:hidden}' /* im flachen Format am Rand angeschnitten */, fahrt: [
    { s: 1.3, waehrend: zeiger(.35, .6, .62, .45) }, { s: 1.6, nach: ['.marke-unten'] }, { s: .5 }, { s: 1.5, nach: ['.marke-zimmer'] }, { s: .5 }, { s: 4.2, tu: klick('a.knopf[data-waehle=kesselhaus]') }] },
  stilling: { ordner: 'foto', vorher: (p) => p.evaluate(() => { const k = document.querySelector('[data-nochmal]'), t = k.textContent; k.click(); k.textContent = t; }) /* Film von vorn, Knopf wie beim ersten Besuch */, ruhe: 0, fahrt: [
    { s: 3.6 }, { s: 1.7, nach: ['#anfang', 1] }, { s: .6 }, { s: 1.4, nach: ['#serien', .62] }, { s: 1.7 }] },
  holtenau: { ordner: 'shop', fahrt: [
    { s: 1.3, waehrend: zeiger(.45, .5, .7, .4) }, { s: 1.8, nach: ['#teile', .5] }, { s: .5 }, { s: 1.5, nach: ['#stapeln'] }, { s: .5 }, { s: .9, tu: klick('[data-form=kugel]') }, { s: .8, tu: klick('[name=farbe][value=traube]') }, { s: 1.8, waehrend: regler('#tageszeit', 13, 17.5) }] },
  vorderhaus: { ordner: 'kanzlei', vorher: (p) => regler('#stunde', 13, 13)(p, 0), ruhe: 7000 /* bis die Kamera genau steht */, fahrt: [
    { s: 1.7, waehrend: regler('#stunde', 13, 17) }, { s: 1.9, nach: ['#podest'] }, { s: 1 }, { s: 1.7, nach: ['#haus', .7] }, { s: .7 }, { s: 1.4, nach: ['#mangel'] }, { s: 1.2 }] },
  grossmarkt: { ordner: 'studio', fahrt: [
    { s: 1.7 }, { s: 1.6, nach: ['.film', 0, -330] }, { s: 1.5 }, { s: 1.5, nach: ['.theke'] }, { s: .9 }, { s: 2, tu: klick('#tab-eis') }] },
};
