import{M as D,P as H,n as V,i as Z,c as J,L,T as _,h as N,k as $,S as Q}from"./three.module-0vM8D-20.js";import{K as X,s as Y,g as ee,G as te,T as ae}from"./buehne-Camv5oOS.js";import{F as ie,g as oe}from"./schalter-muMLt1j_.js";import"./preload-helper-Bi-b2971.js";const ne={quer:{b:1800,h:1012,F:1.389,hx:.518,hy:.4444,c:[1.22,2.004,14.34],t:[2.49,1.43,-1.47,.22]},hoch:{b:1100,h:1375,F:4.675,hx:.5,hy:.3127,c:[.27,3.41,27.8],t:[90,1.3,-1.34,.13]}},ce=`
#define TIEF vec3(.035, .075, .15)
#define PROBEN 10
#define WEICH
// Das Glas glüht vom Stab her: je näher der Strahl am Stab vorbeiläuft, desto heller
vec3 nahAmStab(vec3 p, vec3 d) { vec2 q = p.xz - uStab.xy; float a = max(dot(d.xz, d.xz), 1e-4); vec2 n = q + d.xz * max(-dot(q, d.xz) / a, 0.); float r2 = dot(n, n); return vec3(1.18, .98, .74) * (.02 + .74 / (1. + r2 * r2 * 60. + r2 * 6.) + 3. / (1. + r2 * 75.)); }
#define GLUT(p, d, t) nahAmStab(p, d)
#define MATT .15 * (1. - uAn) * vec3(1., .86, .92)
uniform sampler2D uFoto; uniform vec4 uBlick; uniform vec4 uAuge; uniform vec4 uTisch; // F, hx, hy, Seitenverhältnis; Augpunkt; Tisch
float kasten(vec2 p, vec2 b, float w) { vec2 q = abs(p) - b; return smoothstep(w, -w, max(q.x, q.y)); }
vec2 imFoto(vec3 p) { float w = uAuge.z - p.z; return vec2(uBlick.y + (p.x - uAuge.x) * uBlick.x / w, 1. - uBlick.z + (p.y - uAuge.y) * uBlick.x * uBlick.w / w); }
vec3 foto(vec2 u) { return pow(texture(uFoto, clamp(u, .002, .998)).rgb, vec3(2.2)) * mix(.86, .60, uAn); } // Ist die Leuchte an, zieht die Belichtung das Zimmer herunter
vec3 wandlicht(vec3 p) { // Jeder Körper wirft sein Band, das nach außen breiter wird und mit dem Abstand abfällt
  float mitte = (uStab.w + uStabUnten) * .5; vec2 q = p.xy - vec2(uStab.x, mitte); float weit = 1.16 + (sqrt(q.x * q.x + .5) - .7) * .30; vec3 l = vec3(0.);
  for (int j = 0; j < PROBEN; j++) {
    float o = (float(j) + .5) / float(PROBEN) - .5, y = mitte + q.y / weit + o * .34; vec3 A = vec3(0.); float drin = 0.;
    for (int i = 0; i < NK; i++) { if (i >= uAnzahl) break; if (abs(y - uOrt[i].y) > uForm[i].w) continue;
      for (int m = 0; m < 6; m++) { float x = (float(m) + .5) / 6. * uForm[i].y, g = smoothstep(.01, -.01, dKoerper(i, vec3(uOrt[i].x + x, y, uOrt[i].z))); A += uDicht[i] * g * uForm[i].y / 6.; drin = max(drin, g); } }
    l += mix(vec3(.5), exp(-A * 1.7) * 1.25, drin) * smoothstep(uStabUnten - .35, uStabUnten + .15, y) * smoothstep(uStab.w + .3, uStab.w - .15, y); }
  l /= float(PROBEN); float r = length(q); return l * 4.6 / (1. + r * r * .50) + vec3(.34, .22, .14) / (1. + r * r * .3);
}
vec3 wand(vec3 p) { vec3 f = foto(imFoto(p)); return f + uAn * (f * 1.15 + vec3(.03) + f.b * .32) * wandlicht(p); } // Lack auf der Wand streut auch die Farben, die das Blau schluckt
vec3 spiegel(vec3 p, vec3 d) { // Lack: weiches Spiegelbild der Leuchte
  if (p.z < .02) return vec3(0.); float t = p.z / max(-d.z, .05); vec3 q = p + vec3(d.x, -d.y, d.z) * t; q.y *= 3.; float w = .025 + q.y * .22; vec3 c = vec3(0.); // höher gezogen, wie auf leicht gewelltem Lack
  for (int i = 0; i < NK; i++) { if (i >= uAnzahl) break; float s = smoothstep(w, -w, dKoerper(i, vec3(q.xy, uOrt[i].z))); c = mix(c, exp(-uDicht[i] * .62) * (.16 + .9 * uAn * (.45 + .55 * exp(-abs(q.x) * 2.2))), s); }
  c += uAn * vec3(1.6, 1.45, 1.25) * smoothstep(.06 + w, .06 - w, abs(q.x - uStab.x)) * smoothstep(uStabUnten, uStabUnten + .1, q.y) * smoothstep(uStab.w + w, uStab.w - w, q.y) * .5;
  return c;
}
// Weißes Netzkabel: kommt hinten rechts aus dem Fuß und verschwindet im Spalt zwischen Kommode und Wand
#define KABEL .032
float kabelweg(vec2 q) { float a = .42, b = 1.55, s = clamp((q.x - a) / (b - a), 0., 1.), ende = uTisch.z - .1, f = mix(-.40, ende, s * s * (3. - 2. * s)), m = (ende + .40) * 6. * s * (1. - s) / (b - a); return max(abs(q.y - f) / sqrt(1. + m * m), max(a - q.x, q.x - b)); }
vec3 tisch(vec3 p) {
  float r = length(p.xz - uStab.xy) - ${.62.toFixed(3)}, nah = exp(-max(r, 0.) * 7.) * .62 + exp(-max(r, 0.) * 1.5) * .22;
  nah = max(nah, .5 * exp(-max(kabelweg(p.xz) - KABEL * .6, 0.) * 26.));
  return foto(imFoto(p)) * (1. - nah) * (1. + uAn * (stablicht(p, vec3(0., 1., 0.)) * vec3(9.5, 8.6, 7.6) + .2));
}
vec3 raum(vec3 o, vec3 d) {
  vec3 c = mix(vec3(.012, .03, .07), vec3(.05, .11, .22), smoothstep(-.4, .8, d.y));
  if (d.y < -1e-3) { vec3 p = o - d * o.y / d.y; if (p.x < uTisch.x && p.z < uTisch.y && p.z > uTisch.z) return tisch(p); }
  if (d.z < -1e-3) { vec3 p = o + d * (uTisch.z - o.z) / d.z; c = mix(c, wand(p), smoothstep(14., 5., abs(p.x)) * smoothstep(9., 4., abs(p.y - 2.))); }
  float az = atan(d.x, -d.z); c *= mix(1., .12, smoothstep(.42, .8, abs(az)) * smoothstep(2.6, 2., abs(az))); // Seiten des Zimmers liegen im Dunkeln und zeichnen die Glasränder
  vec3 l = normalize(vec3(-.82, .34, .5)), lx = normalize(cross(vec3(0., 1., 0.), l)), ly = cross(l, lx); float k = dot(d, l); // Fenster links
  if (k > 0.) { vec2 q = vec2(dot(d, lx), dot(d, ly)) / k; c += vec3(2.4, 3.2, 4.2) * mix(2.1, 1., uAn) * kasten(q, vec2(.2, .46), .02) * (1. - .7 * kasten(q, vec2(.014, .6), .014)); }
  vec3 s = normalize(vec3(.86, .2, .46)), sx = normalize(cross(vec3(0., 1., 0.), s)), sy = cross(s, sx); k = dot(d, s); // Türspalt rechts
  if (k > 0.) { vec2 q = vec2(dot(d, sx), dot(d, sy)) / k; c += vec3(2.2, 1.9, 1.6) * mix(1.7, 1., uAn) * kasten(q, vec2(.035, .7), .012); }
  return c;
}
vec3 stabfarbe(vec3 n, vec3 v, float y) {
  float li = max(0., dot(n, normalize(vec3(-.8, .1, .55)))); vec3 aus = vec3(.055, .085, .135) + vec3(.20, .27, .36) * li * li + vec3(.5, .62, .75) * smoothstep(.985, 1., dot(n, normalize(vec3(-.62, 0., .78)))) + vec3(.10, .09, .08) * smoothstep(.75, .98, n.x); // satiniertes Rohr ohne Strom: dunkel, mit schmalem Fensterstreif
  vec3 an = mix(vec3(1.5, 1.12, .72), vec3(3.4, 3.1, 2.7), smoothstep(.0, .75, max(0., dot(n, -v))));
  return mix(aus, an, uAn * smoothstep(uStab.w + .02, uStab.w - .02, y));
}
`,se=`in vec2 vU; out vec4 aus;
void main() {
  vec3 o = uAuge.xyz, d = vec3((vU.x - uBlick.y) / uBlick.x, (vU.y - 1. + uBlick.z) / (uBlick.x * uBlick.w), -1.), c, f = foto(vU);
  vec3 k = o + d * (uAuge.z - uTisch.y), t = o - d * o.y / min(d.y, -1e-4), p = o + d * (uAuge.z - uTisch.z);
  float stoff = smoothstep(.16, .42, f.r / max(f.b, 1e-4)); // Kissen und Decke sind weiß, die Wand ist blau
  if (d.y < 0. && t.x < uTisch.x && t.z < uTisch.y && t.z > uTisch.z) { c = tisch(t); vec3 g = spiegel(t, normalize(d)); c += g * .62 * (1. - .45 * smoothstep(.5, 1.6, t.z));
    vec3 q = o + d * (KABEL * 2. - o.y) / d.y; float schritt = length(t - q) / 24.; vec3 e = normalize(t - q); // Kabel als echter Schlauch, von schräg oben gesehen
    for (int i = 0; i < 24; i++) { float w = kabelweg(q.xz), a = length(vec2(w, q.y - KABEL)) - KABEL; if (a < .002 && q.z > uTisch.z) { float hoehe = clamp((q.y - KABEL) / KABEL, -1., 1.); c = foto(imFoto(vec3(q.x, 0., q.z))) * mix(.75, 1.75, smoothstep(-.9, .9, hoehe)) * (1. + uAn * (stablicht(q, vec3(0., 1., 0.)) * vec3(9.5, 8.6, 7.6) + .2)); break; } q += e * schritt; } }
  else if (k.y < 0. && k.x < uTisch.x + .02) { // Vorderkante aus Lack, darunter die Front
    vec3 q = vec3(k.x, 0., uTisch.y); vec3 s = stablicht(q, normalize(vec3(0., .8, -.6))); float kante = smoothstep(-uTisch.w - .015, -uTisch.w + .015, k.y);
    c = f * (1. + uAn * s * mix(1.6, 4.5, kante) * mix(exp(k.y * .8), 1., kante)); // Die gerundete Kante spiegelt die ganze Leuchte auf ein paar Millimetern
    float x = k.x - uStab.x; vec3 g = vec3(0.); for (int i = 0; i < NK; i++) { if (i >= uAnzahl) break; g += 2.6 * exp(-uOrt[i].y * 1.3) * exp(-uDicht[i] * .9) * exp(-x * x / (uForm[i].y * uForm[i].y * .8)); }
    c += uAn * g / float(uAnzahl) * (1.5 * kante * (.3 + .7 * smoothstep(-uTisch.w, 0., k.y)) + .16 * (1. - kante) * exp(k.y * 1.1)) * (1. + .5 * kante * exp(-x * x * 40.)); }
  else { vec3 h = mix(p, vec3(uStab.x + (p.x - uStab.x) * .42, max(p.y, -.1) * .8 + .5, p.z), stoff), l = wandlicht(h); c = f + uAn * (f * mix(1.15, 1.9, stoff) + (.03 + f.b * .32) * (1. - stoff)) * l * mix(smoothstep(-1.4, .1, p.y), 1., stoff); }
  aus = vec4(ton(c), 1.);
}`,re=o=>new Promise((p,b)=>{const d=new Image;d.onload=()=>p(d),d.onerror=b,d.src=o}),I=()=>new Promise(o=>requestAnimationFrame(o));function de(o){let p=null;const b={};async function d(l,z){if(!b[l]){const m=new _(await re(z));m.generateMipmaps=!1,m.minFilter=m.magFilter=L,m.needsUpdate=!0,b[l]=m}p??(p={szene:new Q,cam:new $(20,1,1,80),U:{uFoto:{value:null},uBlick:{value:new N},uAuge:{value:new N},uTisch:{value:new N}}}),p.U.uFoto.value=b[l]}async function P(l,z,m,q=6,S=2){await d(z,m);const e=ne[z],{szene:c,cam:t,U:y}=p,x=o.r;c.children.slice().forEach(i=>c.remove(i));const a=o.leuchte();Object.assign(a.u,y);const F=ce.replace("vec3 tisch(",X+`
vec3 tisch(`),f=Y(l);a.u.uAnzahl.value=l.length,l.forEach(([i,g],n)=>{const s=ie[i];a.u.uForm.value[n].set(s.art,s.r*.1,(s.r2??s.r)*.1,s.h*.05),a.u.uOrt.value[n].set(0,f.mitten[n],0,(s.rund??0)*.1),a.u.uDicht.value[n].fromArray(oe(i,g));const h=new D(ee(i,o.opt.segmente),o.glasMat(a,n,F));h.position.set(0,f.mitten[n],0),h.frustumCulled=!1,c.add(h)}),o.festteile(a,F,c);const[j,G,W]=a.fest,T=.16;a.u.uStab.value.set(0,0,.06,f.oben),a.u.uStabUnten.value=T,j.position.y=(T+f.oben)/2,j.scale.y=f.oben-T,G.position.y=0,W.position.y=f.oben;const B=new D(new H(2,2),o.material("in vec3 position; out vec2 vU; void main() { vU = position.xy * .5 + .5; gl_Position = vec4(position.xy, .99999, 1.); }",te+F+ae+se,a.u,{depthWrite:!1,blending:V}));B.renderOrder=-1,B.frustumCulled=!1,c.add(B);const E=e.b/e.h,M=1,U=80;y.uBlick.value.set(e.F,e.hx,e.hy,E),y.uAuge.value.set(...e.c,0),y.uTisch.value.set(...e.t),t.position.set(...e.c),t.rotation.set(0,0,0),t.updateMatrixWorld(),t.projectionMatrix.copy(new Z().set(2*e.F,0,1-2*e.hx,0,0,2*e.F*E,2*e.hy-1,0,0,0,-81/(U-M),-2*U*M/(U-M),0,0,-1,0)),t.projectionMatrixInverse.copy(t.projectionMatrix).invert(),await x.compileAsync(c,t);const w=new J(e.b,e.h,{samples:4,minFilter:L,magFilter:L}),O={},C=t.projectionMatrix.clone(),K=e.b*e.h*4;for(const i of[0,1]){const g=new Uint16Array(K);for(let r=0;r<S;r++){const v=((r+.5)/S-.5)/e.b,k=(r*.618%1-.5)/e.h;t.projectionMatrix.copy(C),t.projectionMatrix.elements[8]-=2*v,t.projectionMatrix.elements[9]-=2*k,t.projectionMatrixInverse.copy(t.projectionMatrix).invert(),y.uBlick.value.set(e.F,e.hx+v,e.hy-k,E);for(let u=0;u<q;u++){a.u.uAn.value=i,o.guete(!0);const R=Math.floor(e.h*u/q);w.scissorTest=!0,w.scissor.set(0,R,e.b,Math.floor(e.h*(u+1)/q)-R),x.setRenderTarget(w),x.clear(),x.render(c,t),x.setRenderTarget(null),await I()}const A=new Uint8Array(K);await x.readRenderTargetPixelsAsync(w,0,0,e.b,e.h,A);for(let u=0;u<K;u++)g[u]+=A[u];await I()}const n=document.createElement("canvas"),s=new ImageData(e.b,e.h),h=e.b*4;n.width=e.b,n.height=e.h;for(let r=0;r<e.h;r++)for(let v=0,k=(e.h-1-r)*h,A=r*h;v<h;v++)s.data[A+v]=g[k+v]/S;n.getContext("2d").putImageData(s,0,0),O[i?"an":"aus"]=n}return w.dispose(),c.children.slice().forEach(i=>{c.remove(i),i.material.dispose()}),a.fest.forEach(i=>i.geometry.dispose()),O}return{male:P}}export{ne as ANSICHT,de as zimmer};
