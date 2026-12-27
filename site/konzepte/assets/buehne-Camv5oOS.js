var W=d=>{throw TypeError(d)};var ae=(d,t,e)=>t.has(d)||W("Cannot "+e);var I=(d,t,e)=>t.has(d)?W("Cannot add the same private member more than once"):t instanceof WeakSet?t.add(d):t.set(d,e);var y=(d,t,e)=>(ae(d,t,"access private method"),e);import{e as ne,o as re,S as K,k as ie,g as z,h as T,p as se,G as oe,M as S,C as ue,q as L,P as N,i as j,O as ce,r as k,s as E,A as le,j as he,B as fe,V as g,t as ve,n as H,c as $,L as P,u as _,U as de,N as V,H as me}from"./three.module-0vM8D-20.js";import{h as x,S as M,F as D,g as pe,i as be,K as Z}from"./schalter-muMLt1j_.js";const U=.1,R=7,Y=4,A=`
#define NK ${R}
#define NL ${Y}
#define IOR 1.5
const float PI = 3.14159265;
const float WAND = -7.5;
uniform vec4 uForm[NK];   // art, r, r2, halbe Höhe
uniform vec4 uOrt[NK];    // Mitte xyz, Rundung
uniform vec3 uDicht[NK];  // Absorption je dm
uniform int uAnzahl;
uniform vec4 uStab;       // x, z, Radius, Oberkante
uniform float uStabUnten;
uniform float uAn;        // Licht 0..1
uniform vec3 uSonne;      // Richtung zum Hauptlicht

float form(vec4 f, float k, vec2 p) {
  int art = int(f.x);
  if (art == 1) return max(length(p) - f.y, abs(p.y) - f.w);
  if (art == 2) return length(p - vec2(f.y - f.w, 0.)) - f.w;
  if (art == 3) {
    float R = (f.y * f.y + f.w * f.w) / (2. * f.w);
    vec2 q = vec2(p.x, abs(p.y) + R - f.w);
    float d = length(q) - R, e = p.x - (f.y - .06), h = max(.05 - abs(d - e), 0.);
    return max(d, e) + h * h * 5.;
  }
  float s = clamp((p.y + f.w) / (2. * f.w), 0., 1.);
  float r = mix(f.y, f.z, s);
  float g = 1.;
  if (art == 4) { r += .036 * (cos((p.y / (2. * f.w)) * PI * 6.) - 1.); g = .85; }
  float n = (f.y - f.z) / (2. * f.w);
  float c = inversesqrt(1. + n * n);
  vec2 q = vec2((p.x - r) * c + k, abs(p.y) - f.w + k);
  return (length(max(q, 0.)) + min(max(q.x, q.y), 0.) - k) * g;
}
float dKoerper(int i, vec3 p) { vec3 q = p - uOrt[i].xyz; return form(uForm[i], uOrt[i].w, vec2(length(q.xz), q.y)); }
vec3 nKoerper(int i, vec3 p) {
  vec3 q = p - uOrt[i].xyz; float r = length(q.xz); vec2 a = vec2(r, q.y); const vec2 e = vec2(.004, 0.);
  vec4 f = uForm[i]; float k = uOrt[i].w;
  vec2 g = vec2(form(f, k, a + e.xy) - form(f, k, a - e.xy), form(f, k, a + e.yx) - form(f, k, a - e.yx));
  g = normalize(g + 1e-6);
  vec2 rad = r > 1e-4 ? q.xz / r : vec2(1., 0.);
  return vec3(rad.x * g.x, g.y, rad.y * g.x);
}
// Senkrechter Zylinder, liefert Eintritt oder -1
float stab(vec3 o, vec3 d, float r, float unten, float oben) {
  vec2 q = o.xz - uStab.xy; float a = dot(d.xz, d.xz), b = dot(q, d.xz), c = dot(q, q) - r * r, h = b * b - a * c;
  if (h < 0. || a < 1e-7) return -1.;
  float t = (-b - sqrt(h)) / a; float y = o.y + t * d.y;
  return (t > 0. && y > unten && y < oben) ? t : -1.;
}
float map(vec3 p, int ausser, out int wer) {
  float m = 1e3; wer = -1;
  for (int i = 0; i < NK; i++) { if (i >= uAnzahl) break; if (i == ausser || abs(p.y - uOrt[i].y) - uForm[i].w > m) continue; float d = dKoerper(i, p); if (d < m) { m = d; wer = i; } }
  return m;
}
// Austritt aus einem gewölbten Körper (Taler, Klotz, Kegel, Kugel, Linse): Newton von außen, jede Näherung rückt sicher heran.
// Schneller als Schritte und ohne Punktreihen dort, wo der Strahl fast an der Fläche entlangläuft.
bool gewoelbt(int k) { int a = int(uForm[k].x); return a != 2 && a != 4; }
float austritt(int k, vec3 p, vec3 d, int n) {
  vec3 q = p - uOrt[k].xyz; vec4 f = uForm[k]; float R = max(f.y, f.z) + .01, a = dot(d.xz, d.xz), b = dot(q.xz, d.xz), c = dot(q.xz, q.xz) - R * R, t = 60.;
  if (a > 1e-7) t = (-b + sqrt(max(b * b - a * c, 0.))) / a;
  if (abs(d.y) > 1e-5) t = min(t, ((d.y > 0. ? f.w : -f.w) - q.y) / d.y);
  for (int i = 0; i < 8; i++) { if (i >= n) break; float s = dKoerper(k, p + d * t); if (s < 2e-4) break; float g = (dKoerper(k, p + d * (t + .003)) - dKoerper(k, p + d * (t - .003))) / .006; t -= s / max(g, .06); }
  return max(t, 0.);
}
float fresnel(float c, float n) { float r = (1. - n) / (1. + n); r *= r; return r + (1. - r) * pow(clamp(1. - c, 0., 1.), 5.); }
`,B=`
#define TIEF vec3(.8, .82, .85)
uniform sampler2D uBoden;
uniform sampler2D uWandkarte;
uniform vec4 uKarte;      // Mitte x, Mitte z, halbe Breite, halbe Tiefe
uniform vec4 uWandfeld;   // Mitte x, Mitte y, halbe Breite, halbe Höhe
uniform vec3 uGrund;
float kasten(vec2 p, vec2 b, float w) { vec2 q = abs(p) - b; return smoothstep(w, -w, max(q.x, q.y)); }
vec3 bodenfarbe(vec3 p) {
  vec2 u = (p.xz - uKarte.xy) / uKarte.zw * .5 + .5;
  vec2 r = min(u, 1. - u); float m = smoothstep(0., .08, min(r.x, r.y));
  vec4 k = texture(uBoden, clamp(u, 0., 1.));
  return mix(vec3(1.), k.rgb, m);
}
vec3 wandfarbe(vec3 p) {
  vec2 u = (p.xy - uWandfeld.xy) / uWandfeld.zw * .5 + .5;
  vec2 r = min(u, 1. - u); float m = smoothstep(0., .25, min(r.x, r.y));
  return texture(uWandkarte, clamp(u, 0., 1.)).rgb * m;
}
vec3 flaeche(vec3 o, vec3 d) {  // Boden und Wand, nahtlos
  float tw = (WAND - o.z) / min(d.z, -1e-4), tb = -o.y / min(d.y, -1e-4);
  float t = d.y < 0. ? min(tw, tb) : tw; vec3 p = o + d * t;
  vec3 b = bodenfarbe(p), w = wandfarbe(vec3(p.xy, WAND));
  float naht = smoothstep(WAND, WAND + 3.5, p.z);
  vec3 c = uGrund * mix(vec3(1.), b, naht);
  c += w * mix(1., .35, naht) ;
  return c;
}
vec3 raum(vec3 o, vec3 d) {
  vec3 c;
  float hoch = max(o.y - 2., 0.); // der Raum wächst mit, wenn die Körper schweben
  float tw = d.z < -1e-3 ? (WAND - o.z) / d.z : 1e4;
  vec3 pw = o + d * tw;
  // Boden und Wand laufen weich in den Raum aus, sonst steht eine Kante im Glas
  float m = d.z < -1e-3 ? smoothstep(12., 8., abs(pw.x)) * smoothstep(11., 7., pw.y - hoch) : 0.;
  if (d.y < -1e-3) m = max(m, smoothstep(44., 16., -o.y / d.y));
  c = mix(vec3(.26, .28, .31), vec3(1., 1.02, 1.04), smoothstep(.3, .85, d.y * .5 + .5));
  if (m > 0.) c = mix(c, flaeche(o, d), m);
  // Fahnen: Seiten dunkel, damit die Glasränder zeichnen
  float az = atan(d.x, -d.z);
  float fahne = smoothstep(.56, .7, abs(az)) * smoothstep(2.35, 1.95, abs(az)) * smoothstep(-.35, -.05, d.y) * smoothstep(.72, .4, d.y);
  c = mix(c, vec3(.16, .17, .2), fahne * .92);
  // Große Lichtwanne links vorn, Streifen rechts, Decke
  vec3 l = normalize(vec3(-.78, .42, .55)); vec3 lx = normalize(cross(vec3(0., 1., 0.), l)); vec3 ly = cross(l, lx);
  float k = dot(d, l);
  if (k > 0.) { vec2 q = vec2(dot(d, lx), dot(d, ly)) / k; c += vec3(6.6, 6.8, 7.) * kasten(q, vec2(.24, .52), .012) * (1. - .7 * kasten(q, vec2(.012, .6), .014)) ; }
  vec3 s = normalize(vec3(.92, .22, .28)); vec3 sx = normalize(cross(vec3(0., 1., 0.), s)); vec3 sy = cross(s, sx);
  k = dot(d, s); if (k > 0.) { vec2 q = vec2(dot(d, sx), dot(d, sy)) / k; c += 5. * kasten(q, vec2(.07, .75), .012); }
  c += 1.5 * smoothstep(.93, .955, d.y);
  // Hauptlicht als kleine Scheibe
  c += 7. * smoothstep(.9965, .9985, dot(d, uSonne));
  return c;
}
vec3 stabfarbe(vec3 n, vec3 v, float y) {
  vec3 aus = vec3(1.06, 1.07, 1.08) * (.74 + .34 * n.y * .5 + .22 * max(0., dot(n, normalize(vec3(-.7, .5, .5)))));
  float kante = max(0., dot(n, -v)); vec3 an = mix(vec3(1.02, .80, .52), vec3(1.75, 1.6, 1.38), smoothstep(.0, .75, kante));
  return mix(aus, an, uAn * smoothstep(uStab.w + .02, uStab.w - .02, y));
}
`,xe=`
// Strahl startet im Körper k an p. Gibt gesehene Farbe zurück.
#ifndef GLUT
#define GLUT(p, d, t) .30
#endif
#ifndef MATT
#define MATT 0.
#endif
uniform vec3 uGuete;   // Stufen, Schritte, Suche: in Bewegung weniger als im Stand
vec3 verfolge(vec3 p, vec3 d, int k) {
  vec3 T = vec3(1.), L = vec3(0.); bool drin = true; float wirr = 0., rille = 0.; int gast = -1;
  for (int e = 0; e < STUFEN; e++) {
    if (float(e) >= uGuete.x || (e > 2 && uForm[k].x > 3.5)) break; // in den Rillen des Riffels entscheidet nach drei Stufen der Zufall: dunkle Punkte
    if (drin) {
      if (uForm[k].x > 3.5) rille = 1.;
      float ts = stab(p, d, uStab.z, -1., 99.);
      float t = .006, innen = 0.; bool rund = gewoelbt(k);
      if (rund) t = austritt(k, p, d, uGuete.x < 2.9 ? 4 : 8);
      else for (int i = 0; i < SCHRITTE; i++) {
        if (float(i) >= uGuete.y) break;
        float s = -dKoerper(k, p + d * t);
        if (s < 0.) { float a = innen, b = t; for (int h = 0; h < 5; h++) { float m = (a + b) * .5; if (dKoerper(k, p + d * m) < 0.) a = m; else b = m; } t = a; break; } // nur ein echter Durchtritt zählt, Streifen an einer Rille nicht
        innen = t; t += max(s, uGuete.x > 2.9 ? .012 : .024); if (ts > 0. && t > ts) break;
      }
      bool amStab = ts > 0. && t >= ts;
      if (amStab) t = ts;
      else if (!rund) { float grob = t; for (int i = 0; i < 2; i++) { vec3 q = p + d * t; t += -dKoerper(k, q) / max(dot(d, nKoerper(k, q)), .12); } t = clamp(t, max(grob - .05, 0.), grob + .25); } // Newton: ohne genaue Treffer rauscht das Glas
      vec3 a = exp(-uDicht[k] * t);
      vec3 ton = exp(-uDicht[k] * 1.1);
      L += T * ton * (1. - exp(-t * .55)) * (uAn * GLUT(p, d, t) + MATT) * smoothstep(uStab.w + .1, uStab.w - .1, p.y);
      T *= a;
      p += d * t;
      if (amStab) { vec3 n = vec3((p.xz - uStab.xy) / uStab.z, 0.).xzy; return L + T * mix(stabfarbe(n, d, p.y), TIEF, .8 * smoothstep(.9, 3.4, wirr)); }
      vec3 n = nKoerper(k, p); vec3 r = refract(d, -n, IOR);
      if (dot(r, r) < .01) { d = reflect(d, -n); p -= n * .004; wirr += 1.; if (wirr > 3.5) return L + T * TIEF; } // länger verfolgt entscheidet der Zufall über die Farbe: Rauschen in den Rändern
      else {
        float F = fresnel(dot(d, n), IOR); T *= 1. - F * .5;
        // Farbzerlegung an der letzten Kante
        gast = k; drin = false; p += n * .003;
        float ts2 = stab(p, r, uStab.z, uStabUnten, uStab.w);
        float t2 = .004; int w = -1; bool traf = false; float oben = uStab.w + 1.2;
        for (int i = 0; i < SUCHE; i++) {
          if (float(i) >= uGuete.z) break;
          vec3 q = p + r * t2; int wer; float s = map(q, k, wer);
          if (s < .003) { traf = true; w = wer; break; }
          t2 += max(s, .006); if (t2 > 4. || q.y < 0. || q.y > oben) break;
        }
        if (ts2 > 0. && (!traf || t2 > ts2)) { vec3 h = p + r * ts2; vec3 m = vec3((h.xz - uStab.xy) / uStab.z, 0.).xzy; return L + T * stabfarbe(m, r, h.y); }
        if (traf) {
          p += r * t2; k = w; vec3 m = nKoerper(k, p); p += r * dKoerper(k, p) / max(-dot(r, m), .12); m = nKoerper(k, p); d = refract(r, m, 1. / IOR); p -= m * .004; drin = true;
        } else {
          vec3 rr = refract(d, -n, IOR - .012), rb = refract(d, -n, IOR + .016);
          if (dot(rr, rr) < .01) rr = r; if (dot(rb, rb) < .01) rb = r;
          float tf = (uStabUnten - p.y) / min(r.y, -1e-4); vec2 pf = p.xz + r.xz * tf - uStab.xy;
          if (r.y < 0. && p.y > uStabUnten - .01 && dot(pf, pf) < .38) return L + T * mix(vec3(.62, .64, .67), vec3(.95, .9, .84), uAn * .6) * TIEF / .82;
          vec3 m = raum(p, r), c = m; if (uGuete.x > 2.9) { c = vec3(raum(p, rr).r, m.g, raum(p, rb).b); c = clamp(c, m * .72 - .04, m * 1.3 + .05); } // Farbsäume ja, einzelne rote oder blaue Punkte nein
          c = mix(c, TIEF, max(smoothstep(.9, 3.4, wirr), rille * smoothstep(.0, 1., wirr) * .8)); if (rille > .5) c = max(c, TIEF * (wirr > .5 ? .8 : .5)); // aus den Rillen trifft ein Strahl zufällig die dunklen Fahnen: einzelne dunkle Punkte
          // nach vielen Spiegelungen ist die Richtung Zufall: Mittelwert statt Rauschen
          return L + T * c;
        }
      }
    }
  }
  return L + T * TIEF;
}
`,G=`
vec3 ton(vec3 c) { // linear bis .9, darüber weich gegen 1
#ifdef WEICH
  vec3 x = max(c - .42, 0.); c = min(c, .42) + .58 * (1. - exp(-x / .72)); // Nachtaufnahme: lange Schulter, damit helles Glas Zeichnung behält
#else
  vec3 x = max(c - .9, 0.); c = min(c, .9) + .1 * (1. - exp(-x / .1));
#endif
  return pow(clamp(c, 0., 1.), vec3(1. / 2.2));
}
`,J=`
  vec3 stablicht(vec3 p, vec3 n) {
    vec3 S = vec3(0.); float len = uStab.w - uStabUnten;
    for (int j = 0; j < PROBEN; j++) {
      vec3 q = vec3(uStab.x, uStabUnten + (float(j) + .5) / float(PROBEN) * len, uStab.y);
      vec3 d = q - p; float D = length(d); d /= D; vec3 A = vec3(0.);
      for (int i = 0; i < NK; i++) { if (i >= uAnzahl) break;
        // Weglänge im Körper: vier Proben zwischen Stab und Außenradius
        float R = uForm[i].y; float hz = max(length(d.xz), .05); float s = R / hz; float w = 0.;
        for (int m = 0; m < 5; m++) { vec3 x = q - d * s * (float(m) + .5) / 5.; w += smoothstep(.012, -.012, dKoerper(i, x)); }
        A += uDicht[i] * w / 5. * s; }
      float sperr = 1.; { float hz = max(length(d.xz), .02); float s = ${(x.r*U).toFixed(3)} / hz; float yb = q.y - d.y * s; sperr = smoothstep(${(x.h*U-.06).toFixed(3)}, ${(x.h*U+.1).toFixed(3)}, yb); }
      S += exp(-A * 1.15) * max(0., dot(n, d)) / (D * D) * sperr * length(d.xz);
    }
    return S / float(PROBEN) * len;
  }`,v=.1,Q=`precision highp float; precision highp int;
`,F=new Map;function X(d,t,e=28){const a=`${d}-${t}-${e}`;if(F.has(a))return F.get(a);const n=D[d],s=n.art===4?e*2.5:e,r=[new g(0,-n.h/2*v)],o=n.h/2;for(let c=0;c<=s;c++){const u=-Math.cos(c/s*Math.PI)*o*.99999;r.push(new g(Math.max(1e-4,be(n,u))*v,u*v))}r.push(new g(0,o*v));const i=new L(r,t);return F.set(a,i),i}var p,ee,te,O,C;class ze{constructor(t,e={}){I(this,p);this.opt={stufen:9,schritte:34,suche:14,photonen:256,karte:640,segmente:128,...e};const a=this.r=new ne({canvas:t,antialias:!1,alpha:!1,powerPreference:"high-performance",preserveDrawingBuffer:!!e.standbild});a.outputColorSpace=re,a.autoClear=!1,this.def=`#define STUFEN ${this.opt.stufen}
#define SCHRITTE ${this.opt.schritte}
#define SUCHE ${this.opt.suche}
`,this.szene=new K,this.cam=new ie(18,1,.5,80),this.gueteU={value:new z},this.sonne={value:new z(-.5,.62,-.6).normalize()};const n=(o,i)=>new $(o,i,{type:me,format:_,minFilter:P,magFilter:P,depthBuffer:!1}),s=this.opt.karte,r=(o,i)=>({a:n(o,o>>1),b:n(o,o>>1),w:n(i,i*3>>2)});this.fein=r(s,160),this.karteGrob=r(Math.round(s*.55),72),this.boden=this.fein.a,this.wand=this.fein.w,this.karte={value:new T(.9,1.4,5,3.2)},this.eng={value:.02},this.wandfeld={value:new T(0,3,10,6)},this.grund={value:new z(.95,.965,.97)},this.raumU={uBoden:{value:this.boden.texture},uWandkarte:{value:this.wand.texture},uKarte:{value:this.karte.value.clone()},uWandfeld:{value:this.wandfeld.value.clone()},uGrund:this.grund},this.leuchten=Array.from({length:Y},()=>this.leuchte()),y(this,p,ee).call(this),y(this,p,te).call(this),this.blick={ziel:new z(0,1.75,0),abstand:17,hoehe:.2,seite:0,x:.5,y:.5,zoom:1},this.abfall=[],this.guete(!0)}guete(t){const e=this.opt;for(const a of this.leuchten)for(const n of a.meshes)n.geometry=n.userData.netz[t?0:1];t?this.gueteU.value.set(e.stufen,e.schritte,e.suche):this.gueteU.value.set(this.leuchten.filter(a=>{var n;return(n=a.meshes[0])==null?void 0:n.visible}).length>2?1.5:2.5,14,6)}leuchte(){return{u:{uForm:{value:Array.from({length:R},()=>new T)},uOrt:{value:Array.from({length:R},()=>new T)},uDicht:{value:Array.from({length:R},()=>new z)},uAnzahl:{value:0},uStab:{value:new T(0,0,M.r*v,1)},uStabUnten:{value:0},uAn:{value:0},uSonne:this.sonne,...this.raumU},meshes:[],fest:null,sichtbar:!1}}material(t,e,a,n={}){return new se({glslVersion:oe,vertexShader:Q+t,fragmentShader:Q+this.def+e,uniforms:a,...n})}setze(t,e){const a=this.leuchten[t];this.abfall.push(...a.meshes),a.meshes.forEach(n=>this.szene.remove(n)),a.meshes=[],a.stapel=e,a.sichtbar=e.length>0,a.u.uAnzahl.value=e.length,e.forEach(([n,s],r)=>{const o=D[n];a.u.uForm.value[r].set(o.art,o.r*v,(o.r2??o.r)*v,o.h/2*v),a.u.uOrt.value[r].w=(o.rund??0)*v,a.u.uDicht.value[r].fromArray(pe(n,s));const i=new S(X(n,this.opt.segmente),this.glasMat(a,r));i.userData.netz=[i.geometry,X(n,48,16)],i.frustumCulled=!1,a.meshes.push(i),this.szene.add(i)}),e.length&&!a.fest&&this.festteile(a)}leere(t){var a;const e=this.leuchten[t];e.meshes.forEach(n=>{this.szene.remove(n),n.material.dispose()}),e.meshes=[],(a=e.fest)==null||a.forEach(n=>{this.szene.remove(n),n.geometry.dispose(),n.material.dispose()}),e.fest=null,e.sichtbar=!1,e.u.uAnzahl.value=0}glasMat(t,e,a=B,n=xe){return this.material(`
      in vec3 position; uniform mat4 modelMatrix, viewMatrix, projectionMatrix; out vec3 vP;
      void main() { vec4 w = modelMatrix * vec4(position, 1.); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,A+a+n+G+`
      in vec3 vP; uniform vec3 cameraPosition; uniform int uSelbst; out vec4 aus;
      void main() {
        vec3 mittel = vec3(0.); float decke = 0.; float breit = fwidth(dot(normalize(vP - cameraPosition), nKoerper(uSelbst, vP))); vec3 qx = dFdx(vP), qy = dFdy(vP); int proben = 1; if (uGuete.x > 2.9) for (int i = 0; i < NK; i++) if (i < uAnzahl && abs(i - uSelbst) < 2 && uForm[i].x > 3.5) proben = 4; // Riffel bricht so eng, dass ein Strahl je Bildpunkt rauscht, auch durch den Nachbarn gesehen
        for (int z = 0; z < 4; z++) { if (z >= proben) break;
        vec3 p = vP; if (proben > 1) p += qx * (float(z & 1) - .5) * .5 + qy * ((float(z >> 1) - .5) * .5 + (float(z & 1) - .5) * .25); vec3 v = normalize(p - cameraPosition);
        vec3 n = nKoerper(uSelbst, p); p -= n * dKoerper(uSelbst, p);
        n = nKoerper(uSelbst, p);
        float c = -dot(v, n), deck = clamp(c / max(breit, 1e-4), 0., 1.); if (c < .02) { n = normalize(n - v * (.02 + c)); c = max(.02, -dot(v, n)); }
        float F = fresnel(c, IOR);
        vec3 rr = refract(v, n, 1. / IOR);
        vec3 innen = verfolge(p - n * .004, rr, uSelbst);
        vec3 rl = reflect(v, n); vec3 sp = raum(p + n * .01, rl);
        // Nachbarkörper verdecken die Spiegelung
        int w; float s = map(p + rl * .25, uSelbst, w); s = min(s, map(p + rl * .09, uSelbst, w) * 2.2);
        sp *= mix(.35, 1., smoothstep(0., .12, s));
        mittel += ton(mix(innen, sp, F)); decke += deck; }
        aus = vec4(mittel, decke) / float(proben);
      }`,{...t.u,uSelbst:{value:e},uGuete:this.gueteU},{transparent:!0})}festteile(t,e=B,a=this.szene){const n=`in vec3 position, normal; uniform mat4 modelMatrix, viewMatrix, projectionMatrix; out vec3 vP, vN;
      void main() { vec4 w = modelMatrix * vec4(position, 1.); vP = w.xyz; vN = normal; gl_Position = projectionMatrix * viewMatrix * w; }`,s=A+e+G+`in vec3 vP, vN; uniform vec3 cameraPosition; out vec4 aus;
`,r=new S(new ue(M.r*v,M.r*v,1,48,1,!1),this.material(n,s+"void main() { vec3 v = normalize(vP - cameraPosition), n = normalize(vN); aus = vec4(ton(stabfarbe(n, v, vP.y - .03)), 1.); }",t.u)),o=s+`uniform vec3 uTon; void main() { vec3 v = normalize(vP - cameraPosition), n = normalize(vN); vec3 r = reflect(v, n); vec3 c = vec3(0.); for (int i = 0; i < 9; i++) c += min(raum(vP, normalize(r + vec3(float(i) - 4., 0., 0.) * .15)), 1.15) / 9.; c *= vec3(.86, .87, .885); c = mix(c, vec3(.72, .73, .75), .25);
      float nah = 0.; if (uAnzahl > 0) { int w; nah = smoothstep(.5, .0, map(vP + n * .02, -1, w)); c *= mix(vec3(1.), mix(vec3(.55), exp(-uDicht[w] * .8), .8), nah * .8); c += uAn * nah * .22 * exp(-uDicht[w] * .9); }
      aus = vec4(ton(c), 1.); }`,i=(l,b,h)=>{const w=[new g(0,0)];for(let m=0;m<=10;m++){const q=-Math.PI/2+m/10*Math.PI/2;w.push(new g(l-h*.4+Math.cos(q)*h*.4,h*.4+Math.sin(q)*h*.4))}for(let m=0;m<=14;m++){const q=m/14*Math.PI/2;w.push(new g(l-h+Math.cos(q)*h,b-h+Math.sin(q)*h))}return w.push(new g(0,b)),w.map(m=>m.multiplyScalar(v))},c=()=>this.material(n,o,{...t.u,uTon:{value:new z}}),u=new S(new L(i(x.r,x.h,.3),this.opt.segmente),c()),f=new S(new L(i(Z.r,Z.h,.25),64),c());t.fest=[r,u,f],t.fest.forEach(l=>{l.frustumCulled=!1,a.add(l)})}rechneKarten(t=!0){const e=t?this.fein:this.karteGrob,a=this.photMat.uniforms,n=this.opt.photonen,s=t?n:n>>1;this.boden=e.a,this.boden2=e.b,this.wand=e.w,this.raumU.uBoden.value=e.a.texture,this.raumU.uWandkarte.value=e.w.texture,this.raumU.uKarte.value.copy(this.karte.value),this.raumU.uWandfeld.value.copy(this.wandfeld.value),a.uKartePx.value.set(e.a.width,e.a.height),a.uN.value=s,a.uTeil.value=t?1:2,this.photGeo.setDrawRange(0,s*s),this.wEins.m.material.uniforms.uPx.value.set(1/e.a.width,1/e.a.height);const r=this.r,o=this.leuchten.filter(i=>i.sichtbar);r.setRenderTarget(this.boden2),r.setClearColor(16777215,1),r.clear();for(const i of o)y(this,p,O).call(this,i),r.render(this.qSchatten.s,this.flach),r.render(this.phot,this.flach);if(r.setRenderTarget(this.boden),this.wEins.m.material.uniforms.uT.value=this.boden2.texture,r.render(this.wEins.s,this.flach),r.setRenderTarget(this.wand),r.setClearColor(0,0),r.clear(),o.some(i=>i.u.uAn.value>0))for(const i of o)y(this,p,O).call(this,i),r.render(this.qWand.s,this.flach);r.setRenderTarget(null)}lage(t,e,{x:a=0,z:n=0,fussY:s=0,stabOben:r,kappeY:o,an:i=0}){const c=this.leuchten[t];if(!c.fest)return;e.forEach((h,w)=>{const m=c.u.uOrt.value[w];m.x=h.x,m.y=h.y,m.z=h.z,c.meshes[w].position.set(h.x,h.y,h.z)});const u=x.h*v+s;c.u.uStab.value.set(a,n,M.r*v,r),c.u.uStabUnten.value=u,c.u.uAn.value=i;const[f,l,b]=c.fest;f.position.set(a,(u+r)/2,n),f.scale.y=Math.max(.001,r-u),l.position.set(a,s,n),b.position.set(a,o,n)}groesse(t,e,a){this.w=t,this.h=e,this.r.setPixelRatio(a),this.r.setSize(t,e,!1)}flaechen(t,e,a,n){var c;this.groesse(t,e,n),this.grobMax=a;const s=(u,f)=>new $(Math.ceil(t*u),Math.ceil(e*u),{type:de,format:_,minFilter:P,magFilter:P,depthBuffer:!1,...f});(c=this.ziele)==null||c.forEach(u=>u.dispose());const r={depthBuffer:!0,minFilter:V,magFilter:V};this.ziele=[s(a,{depthBuffer:!0}),s(a),s(n,r)],this.stand=null,this.zeigU??(this.zeigU={uA:{value:null},uB:{value:null},uK:{value:0},uTeil:{value:new g(1,1)}});const o=`vec3 sauber(sampler2D t, ivec2 p, ivec2 g) { vec3 c = texelFetch(t, p, 0).rgb, a = vec3(1.), b = vec3(0.), a2 = vec3(1.), b2 = vec3(0.); for (int i = 0; i < 9; i++) { if (i == 4) continue; vec3 q = texelFetch(t, clamp(p + ivec2(i % 3 - 1, i / 3 - 1), ivec2(0), g - 1), 0).rgb; a2 = min(a2, max(a, q)); a = min(a, q); b2 = max(b2, min(b, q)); b = max(b, q); } return clamp(c, a2, b2); }
`,i=u=>{const f=new K,l=new S(new N(2,2),this.material("in vec3 position; out vec2 vU; void main() { vU = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }",o+u,this.zeigU,{depthTest:!1,depthWrite:!1,blending:H}));return l.frustumCulled=!1,f.add(l),f};this.qSauber??(this.qSauber=i(`uniform sampler2D uA; uniform vec2 uTeil; out vec4 aus; const vec3 HELL = vec3(.3, .59, .11);
      void main() { vec2 G = vec2(textureSize(uA, 0)); ivec2 g = ivec2(G * uTeil), p = ivec2(gl_FragCoord.xy); vec3 c = sauber(uA, p, g); aus = vec4(c, 1.);
        #define H(x, y) dot(texelFetch(uA, clamp(p + ivec2(x, y), ivec2(0), g - 1), 0).rgb, HELL)
        float a = H(-1, -1), b = H(1, -1), d = H(-1, 1), e = H(1, 1), m = dot(c, HELL), lo = min(m, min(min(a, b), min(d, e))), hi = max(m, max(max(a, b), max(d, e)));
        if (hi - lo < max(.035, hi * .09)) return;
        vec2 r = vec2((d + e) - (a + b), (a + d) - (b + e)); r = clamp(r / (min(abs(r.x), abs(r.y)) + max((a + b + d + e) * .03, .008)), -8., 8.) / G;
        vec2 u = gl_FragCoord.xy / G, z = uTeil - .5 / G;
        #define B(k) texture(uA, clamp(u + r * (k), .5 / G, z)).rgb
        vec3 A = .5 * (B(-.1667) + B(.1667)), C = A * .5 + .25 * (B(-.5) + B(.5)); float l = dot(C, HELL); aus.rgb = l < lo || l > hi ? A : C; }`)),this.qZeig??(this.qZeig=i("in vec2 vU; uniform sampler2D uA, uB; uniform float uK; uniform vec2 uTeil; out vec4 aus; void main() { vec2 h = .5 / vec2(textureSize(uA, 0)); vec3 c = uK < 1. ? texture(uA, min(vU * uTeil, uTeil - h)).rgb : vec3(0.); if (uK > 0.) c = mix(c, sauber(uB, ivec2(gl_FragCoord.xy), textureSize(uB, 0)), uK); aus = vec4(c, 1.); }"))}geaendert(){var i;const t=this.blick,e=[this.sonne.value.x,this.sonne.value.y,this.sonne.value.z],a=[t.ziel.x,t.ziel.y,t.x,t.y,t.zoom,t.seite,t.hoehe,...this.grund.value.toArray()];for(const c of this.leuchten){if(e.push(+c.sichtbar),a.push(+!!((i=c.meshes[0])!=null&&i.visible)),!c.sichtbar)continue;const u=c.u;e.push(u.uAnzahl.value,u.uAn.value,...u.uStab.value.toArray());for(let f=0;f<u.uAnzahl.value;f++){const l=u.uOrt.value[f],b=u.uForm.value[f],h=u.uDicht.value[f];e.push(l.x,l.y,l.z,l.w,b.x,b.y,b.w,h.x,h.y,h.z)}a.push(c.fest[2].position.y)}const n=(c,u)=>!u||c.length!==u.length||c.some((f,l)=>Math.abs(f-u[l])>2e-4),s=this.stand??{},r=(c,u)=>Math.abs(c.x-u.x)>u.z*.3||Math.abs(c.z/u.z-1)>.3,o={karten:n(e,s.k)||r(this.karte.value,this.raumU.uKarte.value)||r(this.wandfeld.value,this.raumU.uWandfeld.value),bild:n(a,s.g)};return this.stand={k:e,g:a},o.bild||(o.bild=o.karten),o}grob(t){const[e,a]=this.ziele,n=this.r,s=Math.min(1,t/this.grobMax),r=Math.round(e.width*s),o=Math.round(e.height*s);this.kamera(),this.guete(!1),[e,a].forEach(i=>{i.viewport.set(0,0,r,o),i.scissor.set(0,0,r,o),i.scissorTest=!0}),n.setRenderTarget(e),n.clear(),n.render(this.szene,this.cam),y(this,p,C).call(this),this.zeigU.uTeil.value.set(r/e.width,o/e.height),this.zeigU.uA.value=e.texture,n.setRenderTarget(a),n.render(this.qSauber,this.flach),n.setRenderTarget(null)}streifen(t,e){const a=this.ziele[2],n=this.r,s=Math.floor(a.height*t/e),r=Math.floor(a.height*(t+1)/e);t||this.kamera(),this.guete(!0),a.scissorTest=!0,a.scissor.set(0,s,a.width,r-s),n.setRenderTarget(a),n.clear(),n.render(this.szene,this.cam),n.setRenderTarget(null),y(this,p,C).call(this)}zeig(t){const e=this.zeigU;e.uA.value=this.ziele[1].texture,e.uB.value=this.ziele[2].texture,e.uK.value=t,this.r.setRenderTarget(null),this.r.render(this.qZeig,this.flach)}kamera(){const t=this.blick,e=this.cam;e.aspect=this.w/this.h,e.updateProjectionMatrix();const a=new j().set(t.zoom,0,0,t.x*2-1,0,t.zoom,0,1-t.y*2,0,0,1,0,0,0,0,1);e.projectionMatrix.premultiply(a),e.projectionMatrixInverse.copy(e.projectionMatrix).invert(),e.position.set(Math.sin(t.seite)*Math.cos(t.hoehe),Math.sin(t.hoehe),Math.cos(t.seite)*Math.cos(t.hoehe)).multiplyScalar(t.abstand).add(t.ziel),e.lookAt(t.ziel),e.updateMatrixWorld(),this.invPV.value.copy(e.matrixWorld).multiply(e.projectionMatrixInverse)}aufBild(t){const e=new z(t.x,t.y,t.z).project(this.cam);return{x:(e.x*.5+.5)*this.w,y:(.5-e.y*.5)*this.h}}weg(){var t;this.leuchten.forEach((e,a)=>this.leere(a)),F.forEach(e=>e.dispose()),F.clear(),[this.fein,this.karteGrob].forEach(e=>Object.values(e).forEach(a=>a.dispose())),(t=this.ziele)==null||t.forEach(e=>e.dispose()),this.r.dispose()}}p=new WeakSet,ee=function(){const t=new N(2,2);this.invPV={value:new j};const e=this.leuchten[0];this.bg=new S(t,this.material("in vec3 position; uniform mat4 uInv; out vec3 vN, vF; void main() { vec4 a = uInv * vec4(position.xy, -1., 1.), b = uInv * vec4(position.xy, 1., 1.); vN = a.xyz / a.w; vF = b.xyz / b.w; gl_Position = vec4(position.xy, .99999, 1.); }",A+B+G+`in vec3 vN, vF; out vec4 aus;
      float korn(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
      void main() { vec3 c = ton(flaeche(vN, normalize(vF - vN))); aus = vec4(c + (korn(gl_FragCoord.xy) - .5) / 255., 1.); }`,{...e.u,uInv:this.invPV},{depthWrite:!1})),this.bg.frustumCulled=!1,this.bg.renderOrder=-1,this.szene.add(this.bg)},te=function(){const t=new ce(-1,1,1,-1,0,1);this.flach=t;const e="in vec3 position; out vec2 vU; void main() { vU = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }",a=l=>{const b=new K,h=new S(new N(2,2),l);return h.frustumCulled=!1,b.add(h),{s:b,m:h}},n=this.leuchten[0],s={};for(const l of["uForm","uOrt","uDicht","uAnzahl","uStab","uStabUnten","uAn"])s[l]={value:n.u[l].value};this.wahl=s;const r={blending:le,depthTest:!1,depthWrite:!1,transparent:!0,premultipliedAlpha:!0},o={blending:H,depthTest:!1,depthWrite:!1};this.qSchatten=a(this.material(e,`#define PROBEN 6
`+A+J+`
      in vec2 vU; uniform vec4 uKarte; out vec4 aus;
      void main() {
        vec3 p = vec3(uKarte.x + (vU.x * 2. - 1.) * uKarte.z, .0, uKarte.y + (vU.y * 2. - 1.) * uKarte.w);
        vec3 a = p - vec3(uStab.x, 0., uStab.y); if (dot(a, a) > 40.) { aus = vec4(0.); return; }
        const float fussR = ${(x.r*v).toFixed(3)}, fussH = ${(x.h*v).toFixed(3)};
        // Gerader Durchgang zum Hauptlicht: Fuß, Stab und Kappe sperren, Glas färbt nach Weglänge
        float sicht = 1., H = uStab.w + .12, dt = H / uSonne.y / 44.; vec3 A = vec3(0.);
        float ruhe = fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(.0671, .00584))));
        for (int i = 0; i < 44; i++) { float t = (float(i) + ruhe) * dt; vec3 q = p + uSonne * t, f = q - vec3(uStab.x, 0., uStab.y); float w = .012 + t * .03, rr = length(f.xz);
          vec2 e = vec2(rr - fussR, q.y - fussH); float s = min(length(max(e, 0.)) + min(max(e.x, e.y), 0.), max(rr - uStab.z, q.y - H));
          sicht = min(sicht, smoothstep(-w, w, s));
          for (int j = 0; j < NK; j++) { if (j >= uAnzahl) break; if (abs(q.y - uOrt[j].y) > uForm[j].w + w || rr > uForm[j].y + w) continue; A += uDicht[j] * smoothstep(w, -w, dKoerper(j, q)) * dt; } }
        vec3 durch = exp(-A * 1.1); durch *= mix(.62, 1., smoothstep(.25, 0., max(A.r, max(A.g, A.b)))); durch *= sicht;
        float r = length(a.xz) - fussR; float nah = exp(-max(r, 0.) * 5.5) * .42 + exp(-max(r, 0.) * 1.3) * .13;
        vec3 c = -vec3(.52) * (1. - durch) - nah * vec3(1., .98, .95) * (1. - .5 * uAn);
        c += uAn * stablicht(p, vec3(0., 1., 0.)) * .95 * vec3(1., .94, .86);
        aus = vec4(c, 1.);
      }`,{...s,uKarte:this.karte,uSonne:this.sonne},{...r,blending:E,blendSrc:k,blendDst:k})),this.qWand=a(this.material(e,`#define PROBEN 8
`+A+J+`
      in vec2 vU; uniform vec4 uWandfeld; uniform float uEng; out vec4 aus;
      void main() { vec3 p = vec3(uWandfeld.xy + (vU * 2. - 1.) * uWandfeld.zw, WAND);
        // Fächer: Jeder Körper wirft sein Band, das nach außen breiter wird
        float mitte = (uStab.w + uStabUnten) * .5; vec2 q = p.xy - vec2(uStab.x, mitte); float weit = 1.95 + (sqrt(q.x * q.x + 4.) - 2.) * .12; vec3 l = vec3(0.);
        for (int j = 0; j < PROBEN; j++) {
          float o = (float(j) + .5) / float(PROBEN) - .5; float y = mitte + q.y / weit + o * .30; vec3 A = vec3(0.); float drin = 0.;
          for (int i = 0; i < NK; i++) { if (i >= uAnzahl) break; if (abs(y - uOrt[i].y) > uForm[i].w || uOrt[i].y > uStab.w) continue;
            for (int m = 0; m < 6; m++) { float x = (float(m) + .5) / 6. * uForm[i].y; float g = smoothstep(.01, -.01, dKoerper(i, vec3(uOrt[i].x + x, y, uOrt[i].z))); A += uDicht[i] * g * uForm[i].y / 6.; drin = max(drin, g); } }
          float rand = smoothstep(uStabUnten - .25, uStabUnten + .1, y) * smoothstep(uStab.w + .25, uStab.w - .1, y);
          l += (exp(-A * 1.5) - 1.) * drin * rand; }
        l /= float(PROBEN);
        aus = vec4(l * uAn * .42 / (1. + q.x * q.x * uEng), 1.); }`,{...s,uWandfeld:this.wandfeld,uSonne:this.sonne,uEng:this.eng},{...r,blending:E,blendSrc:k,blendDst:k}));const i=this.opt.photonen,c=new Float32Array(i*i*3);for(let l=0;l<i*i;l++)c[l*3+2]=l;const u=this.photGeo=new he;u.setAttribute("position",new fe(c,3)),this.photMat=this.material(`#define STUFEN 7
#define SCHRITTE 22
#define SUCHE 12
`+A+`
      in vec3 position; uniform vec4 uKarte; uniform float uPunkt, uN, uTeil; uniform vec2 uKartePx; out vec3 vC;
      vec2 zuf(float n) { return fract(sin(vec2(n * 12.9898, n * 78.233) + 1.7) * vec2(43758.5453, 22578.1459)); }
      void main() {
        gl_Position = vec4(9., 9., 0., 1.); gl_PointSize = uPunkt; vC = vec3(0.);
        vec2 z = zuf(mod(position.z, 7919.) + 1.), z2 = zuf(mod(position.z, 6101.) + 77.);
        vec3 L = -normalize(uSonne + (vec3(z2.x, z2.y, fract(z2.x * 7.3 + z2.y)) - .5) * .035);
        // Aussendefläche: liegende Ebene über der Leuchte, entlang L zurückgeschoben
        float H = uStab.w + .3, B = 1.0; vec3 mitte = vec3(uStab.x, H * .5, uStab.y);
        vec3 ax = normalize(cross(vec3(0., 1., 0.), L)), ay = cross(L, ax);
        float hy = H * .5 * length(L.xz) + B * abs(L.y);
        vec2 g = (vec2(mod(position.z, uN), floor(position.z / uN)) + z) / uN * 2. - 1.;
        vec3 p = mitte + ax * g.x * B + ay * g.y * hy - L * 6.; vec3 d = L, T = vec3(1.);
        int k = -1; bool drin = false; bool beruehrt = false; float t = 3.5;
        for (int e = 0; e < STUFEN; e++) {
          if (!drin) {
            bool traf = false; int w = -1; float te = -p.y / d.y; float ts = stab(p, d, uStab.z, uStabUnten, uStab.w);
            for (int i = 0; i < SUCHE + 8; i++) { float s = map(p + d * t, k, w); if (s < .004) { traf = true; break; } t += max(s, .008); if (t > te) break; }
            if (ts > 0. && (!traf || ts < t)) return;
            if (!traf || t > te) {
              if (!beruehrt || d.y > -.02) return;
              vec3 q = p + d * te; vec2 f = q.xz - uStab.xy;
              float tf = (${(x.h*v).toFixed(3)} - p.y) / d.y; vec3 qf = p + d * tf; if (length(qf.xz - uStab.xy) < ${(x.r*v).toFixed(3)}) return;
              vec2 u = (q.xz - uKarte.xy) / uKarte.zw; if (abs(u.x) > 1. || abs(u.y) > 1.) return;
              gl_Position = vec4(u, 0., 1.);
              // Energie: Strahlquerschnitt je Photon durch Fleckfläche am Boden
              float Ap = (2. * B / uN) * (2. * hy / uN) / abs(uSonne.y); vec2 px = 2. * uKarte.zw / uKartePx; float As = uPunkt * uPunkt * px.x * px.y * .5;
              vC = T * Ap / As; return;
            }
            p += d * t; k = w; vec3 n = nKoerper(k, p); d = refract(d, n, 1. / IOR); p -= n * .005; drin = true; beruehrt = true; t = .01;
          } else {
            float ts = stab(p, d, uStab.z, uStabUnten, uStab.w); t = .01;
            for (int i = 0; i < SCHRITTE; i++) { float s = -dKoerper(k, p + d * t); if (s < .002) break; t += max(s, .006); }
            if (ts > 0. && ts < t) return;
            T *= exp(-uDicht[k] * t) * .96; p += d * t; vec3 n = nKoerper(k, p); vec3 r = refract(d, -n, IOR);
            if (dot(r, r) < .01) { d = reflect(d, -n); p -= n * .005; t = .01; } else { d = r; p += n * .004; drin = false; t = .004; }
          }
        }
      }`,"in vec3 vC; out vec4 aus; void main() { vec2 q = gl_PointCoord * 2. - 1.; float a = max(0., 1. - dot(q, q)); aus = vec4(vC * a, 1.) * .34; }",{...s,uKarte:this.karte,uSonne:this.sonne,uPunkt:{value:this.opt.punkt??3.5},uN:{value:i},uTeil:{value:1},uKartePx:{value:new g(this.boden.width,this.boden.height)}},{...r,blending:E,blendSrc:k,blendDst:k}),this.phot=new K;const f=new ve(u,this.photMat);f.frustumCulled=!1,this.phot.add(f),this.wEins=a(this.material(e,"uniform sampler2D uT; uniform vec2 uPx; in vec2 vU; out vec4 aus; void main() { vec4 c = texture(uT, vU) * .25; for (int i = 0; i < 4; i++) { vec2 o = vec2(i < 2 ? -1. : 1., i % 2 == 0 ? -1. : 1.) * uPx * .9; c += texture(uT, vU + o) * .125; o = i < 2 ? vec2(float(i) * 2. - 1., 0.) : vec2(0., float(i) * 2. - 5.); c += texture(uT, vU + o * uPx * 1.3) * .0625; } aus = c; }",{uT:{value:this.boden.texture},uPx:{value:new g(1/this.boden.width,1/this.boden.height)}},o))},O=function(t){for(const e in this.wahl)this.wahl[e].value=t.u[e].value},C=function(){this.abfall.forEach(t=>t.material.dispose()),this.abfall.length=0};function Se(d){let t=x.h;return{mitten:d.map(([a])=>{const n=D[a].h,s=t+n/2;return t+=n,s*v}),oben:t*v}}export{ze as B,A as G,J as K,G as T,X as g,Se as s};
