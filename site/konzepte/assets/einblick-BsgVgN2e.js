import{f as o,R as f}from"./hotel-index-U96AP137.js";import"./modulepreload-polyfill-B5Qt9EMX.js";/* empty css             */import"./preload-helper-Bi-b2971.js";const a=`#version 300 es
precision highp float;out vec4 o;uniform sampler2D uZ,uF;uniform vec4 uR,uWand;uniform vec3 uAb,uKam;uniform vec2 uGr,uFl,uLw;uniform float uT,uTief,uPegel,uHub,uD;
${f}
vec2 raum(vec2 q){vec3 d=vec3(q-uFl,1.),c=uKam;vec4 w=uWand-uFl.xyxy;float t=1.-c.z;
t=min(t,(d.x>0.?w.z-c.x:c.x-w.x)/max(abs(d.x),1e-3));t=min(t,(d.y>0.?w.w-c.y:c.y-w.y)/max(abs(d.y),1e-3));vec3 p=c+d*t;return (uFl+p.xy/p.z)/uGr;}
// Unschärfestufe aus dem glatten Bildmaß statt aus Nachbarpixeln: An Raumkanten und Fluchtlinien springen die Ableitungen, sonst entstehen dort feine Linien
vec3 bildpunkt(sampler2D b,vec2 v){float s=1./uAb.z;return textureGrad(b,v,vec2(s/uGr.x,0.),vec2(0.,s/uGr.y)).rgb;}
void main(){vec2 p=vec2(gl_FragCoord.x,uLw.y-gl_FragCoord.y);if(p.x<uR.x||p.y<uR.y||p.x>uR.x+uR.z||p.y>uR.y+uR.w){o=vec4(0);return;}
vec2 c=p/uD;float l=uPegel+uHub*(welle(c.x,uT)*13.+(rausch(vec2(c.x*.03,uT*1.4))-.5)*16.),d=c.y-l;
vec2 q=(p-uAb.xy)/uAb.z;vec3 k;
if(d>0.){vec2 v=uTief*vec2(sin(c.y*.028+uT*2.1)+.6*sin(c.y*.061-uT*2.9),.6*sin(c.x*.024+uT*1.7))*5.*uD/uAb.z;v.x+=uTief*uHub*15.*uD/uAb.z;
 k=bildpunkt(uZ,raum(q+v));float n=netz(c*.0105,uT);k=nass(k,uTief*.84);k+=vec3(.40,.44,.40)*n*uTief*(1.-.62*k.g);k+=vec3(.25,.35,.33)*uTief*exp(-d*.03);}
else{float e=exp(d*.02)*uHub;vec2 v=vec2(sin(c.y*.10-uT*5.),cos(c.x*.05+uT*3.))*e*5.*uD/uAb.z;k=bildpunkt(uF,raum(q+v));k+=vec3(.20,.27,.25)*netz(c*.012+3.,uT)*uHub*exp(d*.004);}
float s=smoothstep(3.2+3.*rausch(vec2(c.x*.05+uT,3.)),0.,abs(d-1.))*uHub;k=mix(k,vec3(.97,1.,1.),s);
float g=smoothstep(26.,0.,d)*step(0.,d)*uHub;k=mix(k,vec3(.88,1.,.99),g*.28);
o=vec4(clamp(k,0.,1.),1.);}`;function x(r){const t=o(r,a);if(!t)return null;const{g:e,ort:n}=t;return e.uniform1i(n("uZ"),0),e.uniform1i(n("uF"),1),{zeichnung:u=>t.textur(0,u),foto:u=>t.textur(1,u),male(u,c){const{bild:i}=u;e.uniform4f(n("uR"),u.R[0]*c,u.R[1]*c,u.R[2]*c,u.R[3]*c),e.uniform3f(n("uAb"),u.ab[0]*c,u.ab[1]*c,u.ab[2]*c),e.uniform2f(n("uLw"),r.width,r.height),e.uniform4fv(n("uWand"),i.wand),e.uniform2fv(n("uFl"),i.flucht),e.uniform2f(n("uGr"),i.w,i.h),e.uniform3f(n("uKam"),u.kam[0]*i.w,u.kam[1]*i.h,u.kam[2]),e.uniform1f(n("uT"),u.t),e.uniform1f(n("uTief"),u.tief),e.uniform1f(n("uPegel"),u.pegel),e.uniform1f(n("uHub"),u.hub),e.uniform1f(n("uD"),c),t.male()},leere(){e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT)},ende:t.ende}}export{x as starteEinblick};
