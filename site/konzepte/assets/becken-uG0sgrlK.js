const q=`#version 300 es
precision highp float;precision highp sampler2D;`,A=`#version 300 es
out vec2 v;void main(){v=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(v*2.-1.,0,1);}`,N=`${q}
in vec2 v;out vec4 o;uniform sampler2D uW;uniform vec4 uTropf[4];uniform vec2 uZelle;
void main(){vec2 d=uZelle;vec4 c=texture(uW,v);
float m=(texture(uW,v+vec2(d.x,0)).r+texture(uW,v-vec2(d.x,0)).r+texture(uW,v+vec2(0,d.y)).r+texture(uW,v-vec2(0,d.y)).r)*.25;
c.g+=(m-c.r)*1.55;c.g*=.988;c.r+=c.g;c.r*=.999;
for(int i=0;i<4;i++){vec4 t=uTropf[i];float q=length((v-t.xy)*vec2(25.,10.))/t.z;if(q<1.)c.r+=t.w*(.5+.5*cos(q*3.14159));}
o=vec4(clamp(c.rg,-1.,1.),0,1);}`,G=`${q}
in vec2 v;out vec4 o;uniform sampler2D uW;uniform vec2 uZelle;uniform float uT,uKraft;
void main(){vec2 p=v*vec2(25.,10.);float h=0.;vec2 g=vec2(0);float a=.0125,k=1.15,w=.6;
p+=.35*vec2(sin(p.y*.7+uT*.31),cos(p.x*.6-uT*.27));
for(int i=0;i<9;i++){vec2 r=vec2(cos(w),sin(w));float f=dot(p,r)*k+uT*sqrt(k)*1.25+float(i)*1.7;h+=a*sin(f);g+=r*a*k*cos(f);a*=.74;k*=1.33;w+=2.13;}
vec2 d=uZelle;vec2 s=vec2(texture(uW,v+vec2(d.x,0)).r-texture(uW,v-vec2(d.x,0)).r,texture(uW,v+vec2(0,d.y)).r-texture(uW,v-vec2(0,d.y)).r)/(2.*d*vec2(25.,10.));
o=vec4(h*uKraft+texture(uW,v).r,g*uKraft+s,1);}`,w=`${q}
in vec2 v;out vec4 o;uniform sampler2D uF;uniform float uFokus;
vec2 g(vec2 p){return textureLod(uF,p/vec2(25.,10.),0.).gb;}
void main(){vec2 p=v*vec2(25.,10.),a=p;for(int i=0;i<4;i++)a=mix(a,p+uFokus*g(a),.75);
const float d=.06;vec2 x=(g(a+vec2(d,0))-g(a-vec2(d,0)))/(2.*d),y=(g(a+vec2(0,d))-g(a-vec2(0,d)))/(2.*d);
float m=(1.-uFokus*x.x)*(1.-uFokus*y.y)-uFokus*uFokus*x.y*y.x;o=vec4(min(1./max(abs(m),.16),5.)*.2);}`,O=`${q}
in vec2 v;out vec4 o;
uniform sampler2D uF,uK,uS,uFilm;
uniform vec2 uPx,uMitte;uniform float uTinte,uBrenn,uT,uIris,uBlasen,uFilmX,uFilmDa,uLauf,uLicht;uniform int uSchritte;
uniform vec3 uAuge,uRechts,uHoch,uVorn;uniform vec4 uBrett,uSeil,uRuhe;uniform float uRuheK;uniform vec3 uSchrift;
const vec3 KORALLE=vec3(1.,.345,.255),GELB=vec3(1.,.79,.12),WEISS=vec3(.965,1.,.99),TIEF=vec3(0.,.33,.40),TUERKIS=vec3(0.,.70,.72);
const vec3 SONNE=normalize(vec3(-.42,-1.,-.30));const vec3 SOWA=normalize(vec3(-.42*.72,-1.,-.30*.72));
float zuf(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float rausch(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(zuf(i),zuf(i+vec2(1,0)),f.x),mix(zuf(i+vec2(0,1)),zuf(i+vec2(1,1)),f.x),f.y);}
float boden(float x){return -mix(1.25,3.8,smoothstep(0.,1.,clamp((x-7.)/9.,0.,1.)));}
vec4 flaeche(vec2 p){return textureLod(uF,p/vec2(25.,10.),0.);}
// Fliesen mit leicht verschiedenem Brand; fb = Breite eines Bildpunkts in Metern
vec3 fliese(vec2 p,float g,vec3 a,vec3 b,vec3 fuge,float fb){vec2 q=p/g,c=floor(q),f=fract(q);float r=zuf(c+.5);
vec3 k=mix(a,b,r*r);k*=1.+.05*(zuf(c+9.)-.5);vec2 e=min(f,1.-f);float w=fb/g,m=smoothstep(.028,.05+w,min(e.x,e.y));
return mix(mix(fuge,k,m),mix(k,fuge,.12),smoothstep(.35,.9,w));}
// Sonne fällt durch die Sheds: breite Bahnen, die langsam wandern
float bahn(vec2 p){float s=p.x-p.y*.42+uT*.05+1.2;float f=abs(fract(s/6.2)-.5)*2.;return .25+.75*smoothstep(.16,.36,f);}
float brettschatten(vec2 p){vec2 q=p+SONNE.xz/SONNE.y*2.6;vec2 e=min(q-uBrett.xz,uBrett.yw-q);return 1.-.62*smoothstep(-.14,.18,min(e.x,e.y));}
float seilschatten(vec2 p){float q=uSeil.x<.5?p.y:p.x;return 1.-.3*smoothstep(.2,.05,abs(q-uSeil.y));}
vec3 unterlicht(vec3 p,out float spitze){vec2 s=p.xz-SOWA.xz/SOWA.y*p.y;float l=mix(1.,bahn(s),.55)*brettschatten(s);
float t=-p.y;float c=textureLod(uK,s/vec2(25.,10.),max(.7,2.2-t*1.1)).r*5.;c=mix(1.,c,smoothstep(.0,1.3,t)*.8);spitze=min(1.6,max(0.,c-1.5))*l;
return vec3(.66,.74,.76)+l*(vec3(.38,.34,.30)*(.55+.45*min(c,1.6))+vec3(.30,.27,.20)*max(0.,c-1.15));}
// Becken von innen: Strahl trifft Boden oder Wand
vec3 becken(vec3 r,vec3 d,out float t){t=1e4;vec3 n=vec3(0,1,0);int w=0;
float a=(d.x>0.?25.-r.x:-r.x)/d.x;if(a>0.&&a<t){t=a;w=1;}
a=(d.z>0.?10.-r.z:-r.z)/d.z;if(a>0.&&a<t){t=a;w=2;}
if(d.y<0.){float s=(-3.8-r.y)/d.y,q=0.;s=min(s,t);
 // Bodenprofil: Sekantensuche
 float lo=0.,hi=s;for(int i=0;i<9;i++){float m=(lo+hi)*.5;vec3 p=r+d*m;if(p.y>boden(p.x))lo=m;else hi=m;}
 vec3 p=r+d*hi;if(p.y<=boden(p.x)+.02){t=hi;w=3;}}
vec3 p=r+d*t;vec3 k;float fb=(t+length(r-uAuge))/uBrenn;
if(w==3){fb/=max(.2,-d.y);k=fliese(p.xz,.25,vec3(.0,.66,.72),vec3(.08,.80,.82),vec3(.0,.54,.61),fb);
 float s=textureLod(uS,vec2(p.x/25.,p.z/10.),max(0.,log2(fb*102.4))).r;
 vec3 sk=fliese(p.xz,.25,uSchrift,uSchrift*.97,uSchrift*.86,fb);k=mix(k,mix(k*1.12,sk*1.5,uTinte),s);}
else{vec2 q=w==1?p.zy:p.xy;fb/=max(.2,w==1?abs(d.x):abs(d.z));k=fliese(q,.25,vec3(.0,.66,.71),vec3(.10,.78,.79),vec3(.0,.53,.59),fb);
 k=mix(k,fliese(q,.25,vec3(1.,1.12,1.1),vec3(1.,1.1,1.08),vec3(.6,.9,.9),fb),smoothstep(fb,-fb,abs(p.y+.375)-.125));
 if(w==1){float r0=length(vec2(p.z-5.,p.y+2.1));if(d.x>0.){k=mix(k,vec3(1.5,1.32,.92),smoothstep(fb,-fb,r0-.72));k=mix(k,WEISS,smoothstep(fb,-fb,abs(r0-.8)-.09));}}}
float sp;vec3 li=unterlicht(p,sp);return k*li+vec3(.27,.30,.25)*sp;}
bool kasten(vec3 r,vec3 d,vec3 a,vec3 b,inout float t,out vec3 n){vec3 i=1./d,p=(a-r)*i,q=(b-r)*i,l=min(p,q),h=max(p,q);float e=max(max(l.x,l.y),l.z),f=min(min(h.x,h.y),h.z);
if(e>f||e<0.||e>t)return false;t=e;n=-sign(d)*step(l.yzx,l.xyz)*step(l.zxy,l.xyz);return true;}
vec3 himmel(vec2 p){return mix(vec3(.55,.86,1.),vec3(1.,.97,.80),clamp(p.y*.12,0.,1.));}
float krone(vec2 q,float g,float h,float n){float a=0.,i=floor(q.x/g);for(float j=-1.;j<2.;j++){float z=zuf(vec2(i+j,n)),r=g*(.55+.35*z);a=max(a,smoothstep(.03,-.03,length(q-vec2((i+j+.5)*g,h-.6+z*1.1))-r));}return max(a,step(q.y,h-.8));}
// Halle über Wasser: Umgang, Fensterwand, Sheds, Sprungturm
vec3 halle(vec3 r,vec3 d,bool dach,out float t){t=1e4;int w=0;float a;
a=(d.y<0.?.12-r.y:9.-r.y)/d.y;if(a>0.&&(d.y<0.||dach)){t=a;w=d.y<0.?1:2;}
a=(d.x>0.?28.5-r.x:-2.5-r.x)/d.x;if(a>0.&&a<t&&dach){t=a;w=3;}
if(d.z<0.){a=(-3.-r.z)/d.z;if(a>0.&&a<t&&dach){t=a;w=4;}}
vec3 n=vec3(0),c;bool g=false;
if(kasten(r,d,vec3(uBrett.x,.92,uBrett.z),vec3(uBrett.y,1.04,uBrett.w),t,n))w=5;
if(dach){if(kasten(r,d,vec3(23.2,2.85,3.6),vec3(28.5,3.1,6.4),t,n))w=6;if(kasten(r,d,vec3(24.,4.85,3.2),vec3(28.5,5.1,6.8),t,n))w=6;
if(kasten(r,d,vec3(26.6,0.,3.5),vec3(27.1,5.,4.),t,n))w=7;if(kasten(r,d,vec3(26.6,0.,6.),vec3(27.1,5.,6.5),t,n))w=7;}
vec3 p=r+d*t;float fb=(t+length(r-uAuge))/uBrenn;vec3 k;
if(w==1){fb/=max(.08,-d.y);k=fliese(p.xz,.5,KORALLE,vec3(1.,.40,.30),vec3(1.,.50,.40),fb);
 vec2 q=max(-p.xz,p.xz-vec2(25.,10.));float s=max(q.x,q.y);k=mix(k,fliese(p.xz+.125,.25,WEISS,WEISS*.97,vec3(.72,.88,.88),fb),smoothstep(fb,-fb,s-.5));
 k=mix(k,vec3(.05,.45,.5),smoothstep(fb,-fb,abs(s-.62)-.05)*.8);
 float l=mix(1.,bahn(p.xz),.45)*brettschatten(p.xz);k*=mix(vec3(.72,.62,.68),vec3(1.04),l);}
else if(w==2){float s=fract((p.x+1.)/6.2);k=s<.52?himmel(vec2(0,8.*s)):vec3(.86,.96,.95);k=mix(k,vec3(.75,.9,.9),smoothstep(.03,.0,abs(s-.26))*.6);}
else if(w==3){fb/=max(.08,abs(d.x));k=fliese(p.zy,.25,vec3(.80,.95,.93),WEISS,vec3(.62,.86,.86),fb);if(d.x<0.&&p.y<2.3){float s=fract(p.z/1.6);k=mix(k,KORALLE,step(.12,s)*step(s,.88));}}
else if(w==4){vec2 q=vec2(p.x+2.5,p.y);vec2 f=fract(q/vec2(3.1,2.35));bool gl=q.y>1.6&&q.y<8.65;vec2 e=min(f,1.-f)*vec2(3.1,2.35);
 k=fliese(q,.25,vec3(.76,.94,.92),vec3(.9,.99,.97),vec3(.6,.85,.85),fb);
 if(gl){k=himmel(q-1.6);k=mix(k,vec3(.33,.80,.52),krone(q,2.3,3.5,5.));k=mix(k,vec3(.10,.66,.38),krone(q,1.7,2.6,1.));k=mix(vec3(.98,1.,1.),k,smoothstep(.05,.05+fb,min(e.x,e.y)));}
 k*=.97+.1*bahn(vec2(p.x+p.y*.6,0.));}
else if(w>=5){fb/=.6;k=w==7?WEISS:GELB;if(w==5&&n.y>0.){vec2 e=min(p.xz-uBrett.xz,uBrett.yw-p.xz);
  float rl=smoothstep(.055+fb,.055,abs(fract((uSeil.x<.5?p.x:p.x)/.22)-.5)*.22);k=mix(k,vec3(1.,.70,.04),rl*step(.12,min(e.x,e.y))*smoothstep(.12,.05,fb));k=mix(k,WEISS,smoothstep(.34+fb,.34,p.x-uBrett.x));k*=1.-.10*smoothstep(uBrett.x,uBrett.x+4.,p.x);}
 k*=n.y>.5?vec3(1.04):n.y<-.5?vec3(.90,.72,.62):abs(n.z)>.5?vec3(.98,.95,.93):vec3(.93,.80,.70);}
else k=vec3(.9,.98,.97);
return k;}
vec3 nebel(vec3 k,float t){vec3 a=exp(-t*vec3(.085,.020,.014));return k*a+vec3(.02,.62,.69)*(1.-a);}
vec4 seil(vec2 p,float fb){bool q=uSeil.x<.5;float l=q?p.x:p.y,s=(q?p.y:p.x)-uSeil.y-.05*sin(l*.9+uT*.7);if(abs(s)>.16)return vec4(0);
float c=floor(l/.2),f=abs(fract(l/.2)-.5)*2.;float a=smoothstep(.13+fb,.13,abs(s))*smoothstep(.96,.96-fb*8.,f);a=max(a,smoothstep(.02+fb,.02,abs(s)));
vec3 k=mod(floor(c/6.),2.)<.5?KORALLE:WEISS;float z=clamp(s/.13,-1.,1.);k*=.80+.32*sqrt(1.-z*z)-.12*z;return vec4(k,a);}
vec3 vonOben(vec3 r,vec3 d,float t){vec3 p=r+d*t;vec4 f=flaeche(p.xz);p+=d*(-f.r/d.y)*-1.;vec3 n=normalize(vec3(-f.g,1.,-f.b));
vec3 b=refract(d,n,1./1.333);float u;vec3 k=becken(vec3(p.x,-.001,p.z),b,u);k=nebel(k,u);
float fr=.02+.98*pow(1.-max(0.,dot(-d,n)),5.);vec3 s=reflect(d,n);vec2 q=p.xz+s.xz/max(s.y,.1)*9.;
float bl=smoothstep(.55,1.,bahn(q*1.))*.55+.35;k=mix(k,vec3(.86,1.,1.)*bl*1.3,min(fr*2.2,1.));
float gl=smoothstep(.045,.075,f.r)*smoothstep(.12,.2,length(f.gb));k=mix(k,vec3(1.),gl*.35);
float fb=t/uBrenn;vec4 e=seil(p.xz,fb);return mix(k,e.rgb,e.a);}
vec3 unterWasser(vec3 r,vec3 d,float t0){vec3 k;float t;
float h=(0.-r.y)/d.y;vec3 p=r+d*h;bool oben=d.y>0.&&p.x>0.&&p.x<25.&&p.z>0.&&p.z<10.;
if(oben){vec4 f=flaeche(p.xz);vec3 n=normalize(vec3(f.g*1.4,-1.,f.b*1.4));vec3 b=refract(d,n,1.333);float u;
 vec3 s=reflect(d,n);s.y=-abs(s.y);vec3 sp=nebel(becken(vec3(p.x,-.001,p.z),s,u),u);
 if(dot(b,b)<.01)k=sp;else{float c=1.-dot(b,-n);float fr=clamp(.03+pow(c,4.),0.,1.);k=mix(halle(p,b,true,u)*1.08,sp,fr);}
 vec4 e=seil(p.xz,h/uBrenn);k=mix(k,e.rgb*.8,e.a);t=h;}
else k=becken(r,d,t);
k=nebel(k,t+t0);
if(uSchritte>0){float s=0.,m=min(t,14.);float j=zuf(gl_FragCoord.xy);for(int i=0;i<uSchritte;i++){vec3 q=r+d*m*(float(i)+j)/float(uSchritte);vec2 a=q.xz-SOWA.xz/SOWA.y*q.y;s+=(textureLod(uK,a/vec2(25.,10.),1.5).r*5.-.7)*bahn(a)*exp(q.y*.25);}
 k+=vec3(.55,.75,.62)*max(0.,s/float(uSchritte))*m*.020;}
return k;}
// Schwimmerin aus dem Film: freigestellt auf einer Ebene 3,7 m vor der Kamera, 2,3 m lang, im Licht und in der Trübung der Szene
vec3 schwimmerin(vec3 r,vec3 d,vec3 k){if(uFilmDa<=0.||d.z>-.2)return k;const vec2 G=vec2(4.4,1.24);float t=-3.7/d.z;vec3 p=r+d*t;vec2 f=(p.xy-vec2(r.x+uFilmX,-1.12)+G*.5)/G;
if(f.x<0.||f.x>1.||f.y<0.||f.y>1.)return k;float a=texture(uFilm,vec2(f.x,f.y*.5)).r;a=smoothstep(.34,.94,a)*uFilmDa*smoothstep(0.,.03,f.x)*smoothstep(1.,.97,f.x);if(a<=0.)return k;
vec3 c=texture(uFilm,vec2(f.x,.5+f.y*.5)).rgb;vec2 s=p.xz-SOWA.xz/SOWA.y*p.y;float l=textureLod(uK,s/vec2(25.,10.),1.).r*5.;c*=.90+.13*clamp(l-.8,-1.,1.6);return mix(k,nebel(c,t*.7),a);}
float blasen(vec2 q){float a=0.;for(int i=0;i<4;i++){float g=5.+float(i)*4.;vec2 p=q*g;p.y-=uT*(1.6+float(i)*.5)*2.+uLauf*9.;p.x+=.25*sin(p.y*.6+float(i));vec2 c=floor(p);float z=zuf(c+float(i)*17.);if(z<.30+uBlasen*.35){vec2 m=vec2(.5)+.28*(vec2(zuf(c+3.),zuf(c+7.))-.5);float r=.10+.22*zuf(c+5.),l=length(fract(p)-m)/r;
 a+=smoothstep(1.,.82,l)*(.22+.78*smoothstep(.55,.95,l))+.9*smoothstep(.3,.1,length(fract(p)-m+vec2(.3,-.35)*r)/r);}}return a;}
void main(){vec2 q=(gl_FragCoord.xy-uMitte)/uBrenn;vec3 d=normalize(uVorn+uRechts*q.x+uHoch*q.y);vec3 r=uAuge;vec3 k;float t;
// Eintauchen: Das Auge durchstößt die Fläche in der Mitte zuerst, ein Schaumring läuft nach außen
bool nass=r.y<0.;float ring=0.,saum=0.;float mn=uBrenn/min(uPx.x,uPx.y);vec2 qn=q*mn;
if(uIris>0.&&uIris<1.){float l=length(qn);float z=.62*(rausch(qn*2.4+uT*.3)-.5)+.26*(rausch(qn*6.5-uT*.5)-.5);
 float R=uIris*uIris*2.3-.05+z*min(1.,.15+uIris*2.2);nass=l<R;float e=(l-R);saum=smoothstep(.012+.05*min(1.,max(0.,R)),0.,abs(e))*smoothstep(.0,.2,R);ring=(e>0.?smoothstep(.03+.22*min(1.,max(0.,R)*1.6),.0,e):smoothstep(-min(.42,max(.02,R*.7)),.0,e))*(1.-uIris*.35)*mix(.30,1.,smoothstep(.05,.75,R)); // zuerst lockere Gischt, erst der große Ring wird dicht

 vec2 zug=normalize(qn+1e-4)*ring*.20*smoothstep(.08,.5,l);d=normalize(uVorn+uRechts*(q.x-zug.x/mn)+uHoch*(q.y-zug.y/mn));r.y=nass?min(r.y,-.05):max(r.y,.35);}
if(r.z>10.){ // Gebäudeschnitt: Schnittebene z = 10
 t=(10.-r.z)/d.z;vec3 p=r+d*t;float fb=t/uBrenn;float h=p.x>0.&&p.x<25.?flaeche(vec2(p.x,9.9)).r*1.6:0.;
 if(p.x>0.&&p.x<25.&&p.y>boden(p.x)&&p.y<h){vec3 b=normalize(vec3(d.x*.75,d.y*.75,d.z));k=unterWasser(p,b,.6);k=mix(k,WEISS,smoothstep(.05+fb,.05,abs(p.y-h+.03))*.9);}
 else if(p.x>-2.5&&p.x<28.5&&p.y>=0.&&p.y<9.){float u;bool w=d.y<0.;vec3 b=d;k=halle(p,b,true,u);vec3 z=p+b*u;
  if(z.y<.2&&z.x>0.&&z.x<25.&&z.z>0.&&w){vec4 f=flaeche(z.xz);vec3 s=reflect(b,normalize(vec3(-f.g*.8,1.,-f.b*.8)));float u2;k=mix(vec3(.0,.62,.68),halle(vec3(z.x,.2,z.z),s,true,u2),.45);}}
 else k=p.y<0.?KORALLE:GELB;
}else if(nass)k=schwimmerin(r,d,unterWasser(r,d,0.));
else{t=-r.y/d.y;vec3 p=r+d*t;float u;bool im=d.y<0.&&p.x>0.&&p.x<25.&&p.z>0.&&p.z<10.;
 vec3 hk=halle(r,d,r.y<9.&&d.y>-.5,u);k=(im&&u>t-.2/max(.05,-d.y))?vonOben(r,d,t):hk;}
if(uBlasen>0.&&r.z<=10.){float b=nass?blasen(qn):0.;k=mix(k,vec3(.90,1.,1.),clamp(b,0.,1.)*min(1.,uBlasen*1.5)*.8);}
if(ring>0.){float g=0.,m=1.;vec2 s=qn*7.+vec2(0.,uT*.6);for(int i=0;i<4;i++){g+=m*rausch(s);m*=.55;s=s*2.1+3.7;}g/=2.02;g+=.10*(rausch(s*2.3)-.5);k=mix(k,mix(vec3(.66,.95,.95),WEISS,smoothstep(.40,.72,g+ring*.22)),smoothstep(.98-ring*.62,1.14-ring*.55,g+.13)*.95);k=mix(k,WEISS,saum*smoothstep(.25,.7,g)*.8);}
if(uRuheK>0.){vec2 a=abs(gl_FragCoord.xy-uRuhe.xy)/uRuhe.zw;a*=a;a*=a;float w=uRuheK*smoothstep(1.55,.55,sqrt(sqrt(a.x+a.y)));k=mix(k,vec3(.18,.80,.82)*(.94+.12*dot(k,vec3(.2,.6,.2))),.80*w);}
float mx=max(k.r,max(k.g,k.b));if(mx>.97)k=mix(k/mx*.97,vec3(1.),clamp((mx-.97)*1.1,0.,1.));
o=vec4(clamp(k,0.,1.),1);}`,l=r=>Math.round(r*100)/100,$=(r,c,t)=>{const e=r/2,u=e-t,a=c*.54,n=(v,k,b,z=1)=>`A${l(v)} ${l(v)} 0 0 ${z} ${l(k)} ${l(b)}`,m=(v,k)=>`M${l(v)} ${l(k)}`,i=(...v)=>{let k="";for(let b=0;b<v.length;b+=2)k+=`L${l(v[b])} ${l(v[b+1])}`;return k},E=v=>m(t,t)+i(e,t)+n(u,r-t,t+u)+i(r-t,v-t-u)+n(u,e,v-t)+i(t,v-t)+"Z";return{N:m(0,0)+i(t*1.05,0,r-t,c*.6,r-t,0,r,0,r,c,r-t*1.05,c,t,c*.4,t,c,0,c)+"Z",O:m(0,e)+n(e,r,e)+i(r,c-e)+n(e,0,c-e)+"Z"+m(t,e)+i(t,c-e)+n(u,r-t,c-e,0)+i(r-t,e)+n(u,t,e,0)+"Z",R:m(0,0)+i(e,0)+n(e,r,e)+i(r,a-e*1.1)+`Q${l(r)} ${l(a-t*.6)} ${l(r-t*.5)} ${l(a-t*.42)}Q${l(r)} ${l(a)} ${l(r)} ${l(a+e)}`+i(r,c,r-t,c,r-t,a+u)+n(u,e,a,0)+i(t,a,t,c,0,c)+"Z"+E(a),D:m(0,0)+i(e,0)+n(e,r,e)+i(r,c-e)+n(e,e,c)+i(0,c)+"Z"+m(t,t)+i(e,t)+n(u,r-t,e)+i(r-t,c-e)+n(u,e,c-t)+i(t,c-t)+"Z",B:m(0,0)+i(e,0)+n(e,r,e)+i(r,a-e*1.1)+`Q${l(r)} ${l(a-t*.6)} ${l(r-t*.5)} ${l(a-t*.42)}Q${l(r)} ${l(a)} ${l(r)} ${l(a+e)}`+i(r,c-e)+n(e,e,c)+i(0,c)+"Z"+E(a)+m(t,a)+i(e,a)+n(u,r-t,a+u)+i(r-t,c-e)+n(u,e,c-t)+i(t,c-t)+"Z",A:m(0,c)+i(0,e)+n(e,r,e)+i(r,c,r-t,c,r-t,a,t,a,t,c)+"Z"+m(t,a-t)+i(t,e)+n(u,r-t,e)+i(r-t,a-t)+"Z"}};function K(r,c,t,e,u){const a=$(c,t,e);return{breite:r.length*(c+u)-u,teile:[...r].map((n,m)=>[a[n],l(m*(c+u))])}}const g=102.4;function U(r){const c=document.createElement("canvas");c.width=2560,c.height=1024;const t=c.getContext("2d");t.fillStyle="#000",t.fillRect(0,0,2560,1024),t.fillStyle="#fff";for(const e of r.zeilen){const u=K(e.text,e.w,e.h,e.s,e.luft);for(const[a,n]of u.teile)r.gedreht?t.setTransform(0,g,-g,0,e.x*g,(e.z+n)*g):t.setTransform(g,0,0,g,(e.x+n)*g,e.z*g),t.fill(new Path2D(a),"evenodd")}return c}function M(r,c,t){const e=r.getContext("webgl2",{alpha:!1,antialias:!1,powerPreference:"high-performance",preserveDrawingBuffer:!!window.__standbild});if(!e||!e.getExtension("EXT_color_buffer_float")&&!e.getExtension("EXT_color_buffer_half_float"))return null;const u=[],a=(o,x)=>{const s=e.createProgram();for(const[p,h]of[[e.VERTEX_SHADER,o],[e.FRAGMENT_SHADER,x]]){const d=e.createShader(p);e.shaderSource(d,h),e.compileShader(d),e.attachShader(s,d),d.q=h,u.push(()=>e.deleteShader(d))}if(e.linkProgram(s),!e.getProgramParameter(s,e.LINK_STATUS))throw new Error(e.getProgramInfoLog(s)+e.getAttachedShaders(s).map(p=>e.getShaderInfoLog(p)).join());const f={};for(let p=0;p<e.getProgramParameter(s,e.ACTIVE_UNIFORMS);p++){const h=e.getActiveUniform(s,p).name.replace("[0]","");f[h]=e.getUniformLocation(s,h)}return u.push(()=>e.deleteProgram(s)),{p:s,u:f}},n=(o,x,s,f,p,h,d)=>{const D=e.createTexture();return e.bindTexture(e.TEXTURE_2D,D),d?e.texImage2D(e.TEXTURE_2D,0,s,f,p,d):e.texImage2D(e.TEXTURE_2D,0,s,o,x,0,f,p,null),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,h?e.LINEAR_MIPMAP_LINEAR:e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),h&&d&&e.generateMipmap(e.TEXTURE_2D),u.push(()=>e.deleteTexture(D)),D},m=(o,x,s,f=!0)=>{const p=f?n(o,x,e.RGBA16F,e.RGBA,e.HALF_FLOAT,s):n(o,x,e.RGBA8,e.RGBA,e.UNSIGNED_BYTE,s),h=e.createFramebuffer();if(e.bindFramebuffer(e.FRAMEBUFFER,h),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,p,0),e.checkFramebufferStatus(e.FRAMEBUFFER)!==e.FRAMEBUFFER_COMPLETE)throw new Error("Ziel unvollständig");return e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT),u.push(()=>e.deleteFramebuffer(h)),{t:p,f:h,w:o,h:x}},i=e.createVertexArray();e.bindVertexArray(i);const E=a(A,N),v=a(A,G),k=a(A,w),b=a(A,O);let z=m(256,102),F=m(256,102);const B=m(512,205),W=m(t?640:900,t?256:360,!0,!1);let _=n(0,0,e.R8,e.RED,e.UNSIGNED_BYTE,!0,U(c));const P=n(1,1,e.RGBA8,e.RGBA,e.UNSIGNED_BYTE);let S=null,L=0,T=0;const I=[],y=(o,x)=>{e.activeTexture(e.TEXTURE0+o),e.bindTexture(e.TEXTURE_2D,x)},R=o=>{e.bindFramebuffer(e.FRAMEBUFFER,o?o.f:null),e.viewport(0,0,o?o.w:r.width,o?o.h:r.height)};return{g:e,film(o){S=o},anlage(o){c=o;const x=n(0,0,e.R8,e.RED,e.UNSIGNED_BYTE,!0,U(o));e.deleteTexture(_),_=x},tropfen(o,x,s,f){I.length<24&&I.push([o/25,x/10,s,f])},zeichne(o,x){T=Math.min(T+x,.05);let s=0;for(;T>=1/90;)T-=1/90,s++;e.disable(e.BLEND),e.useProgram(E.p),e.uniform2f(E.u.uZelle,1/256,1/102),e.uniform1i(E.u.uW,0);for(let p=0;p<s;p++){const h=new Float32Array(16);for(let d=0;d<4;d++)h.set(I.shift()||[-9,-9,1,0],d*4);e.uniform4fv(E.u.uTropf,h),R(F),y(0,z.t),e.drawArrays(e.TRIANGLES,0,3),[z,F]=[F,z]}e.useProgram(v.p),R(B),y(0,z.t),e.uniform1i(v.u.uW,0),e.uniform2f(v.u.uZelle,1/256,1/102),e.uniform1f(v.u.uT,o.t),e.uniform1f(v.u.uKraft,1),e.drawArrays(e.TRIANGLES,0,3),e.useProgram(k.p),R(W),y(0,B.t),e.uniform1i(k.u.uF,0),e.uniform1f(k.u.uFokus,4.6),e.drawArrays(e.TRIANGLES,0,3),y(1,W.t),e.generateMipmap(e.TEXTURE_2D),y(3,P),S&&S.readyState>2&&o.film>0&&(e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!0),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,S),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),L=Math.min(1,L+x*1.5));const f=b.u;e.useProgram(b.p),R(null),y(0,B.t),y(2,_),e.uniform1i(f.uF,0),e.uniform1i(f.uK,1),e.uniform1i(f.uS,2),e.uniform1i(f.uFilm,3),e.uniform2f(f.uPx,r.width,r.height),e.uniform2f(f.uMitte,o.mx,o.my),e.uniform1f(f.uBrenn,o.f),e.uniform1f(f.uTinte,o.tinte),e.uniform1f(f.uT,o.t),e.uniform1f(f.uIris,o.iris),e.uniform1f(f.uBlasen,o.blasen),e.uniform1f(f.uLauf,o.lauf),e.uniform1f(f.uFilmX,o.filmX||0),e.uniform1f(f.uFilmDa,L*(o.film||0)),e.uniform1i(f.uSchritte,o.unter?t?6:10:0),e.uniform3fv(f.uAuge,o.auge),e.uniform3fv(f.uRechts,o.rechts),e.uniform3fv(f.uHoch,o.hoch),e.uniform3fv(f.uVorn,o.vorn),e.uniform4fv(f.uBrett,o.unter?[21.35,28.5,4.2,5.8]:c.brett),e.uniform4fv(f.uSeil,c.seil),e.uniform3fv(f.uSchrift,c.farbe),e.uniform4fv(f.uRuhe,o.ruhe?o.ruhe.slice(0,4):[0,0,1,1]),e.uniform1f(f.uRuheK,o.ruhe?o.ruhe[4]:0),e.drawArrays(e.TRIANGLES,0,3)},ende(){var o;u.forEach(x=>x()),e.deleteVertexArray(i),(o=e.getExtension("WEBGL_lose_context"))==null||o.loseContext()}}}export{M as starteBecken};
