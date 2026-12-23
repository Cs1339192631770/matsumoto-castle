// 共用著色器片段：積雪、夜間投光、光雕投影、剖面填色
import * as THREE from 'three';
export const U={uWB:{value:new THREE.Color(1,1,1)},uSnow:{value:0},uNoise:{value:null},uFlood:{value:0},uShow:{value:0},uT:{value:0},uSceneA:{value:0},uSceneB:{value:0},uMix:{value:0},uCut:{value:0},uSnowLine:{value:60},uVeg:{value:new THREE.Color(.2,.28,.12)},uWind:{value:0},uGust:{value:.5},uWet:{value:0},uRain:{value:0},uAO:{value:null},uSunV:{value:new THREE.Vector3(0,1,0)},uSunC:{value:new THREE.Color()},uLQ:{value:0},uMelt:{value:0},uCapH:{value:0},uCS:{value:0},uDr:{value:new THREE.Vector2()}};
// 直射光：雲影掃過、背光面不漏光、積雪的冰晶閃光
const LB=THREE.ShaderChunk.lights_fragment_begin,LI=LB.indexOf('#if ( NUM_DIR_LIGHTS > 0 )');
// 陰影：四次取樣加權，邊緣平順又省
THREE.ShaderChunk.shadowmap_pars_fragment=THREE.ShaderChunk.shadowmap_pars_fragment.replace('shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );','{vec2 q=shadowCoord.xy*shadowMapSize-.5,f=fract(q),b=(floor(q)+.5)/shadowMapSize,e=1./shadowMapSize;shadow=mix(mix(texture2DCompare(shadowMap,b,shadowCoord.z),texture2DCompare(shadowMap,b+vec2(e.x,0.),shadowCoord.z),f.x),mix(texture2DCompare(shadowMap,b+vec2(0.,e.y),shadowCoord.z),texture2DCompare(shadowMap,b+e,shadowCoord.z),f.x),f.y);}');
const LM=THREE.ShaderChunk.lights_fragment_maps.replace('radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );','');
// 沒亮的燈、背光面都不計算
const LP=LB.slice(0,LI).replace('RE_Direct( directLight,','directLight.color*=smoothstep(-.02,.13,dot(nonPerturbedNormal,directLight.direction));if(directLight.color.r+directLight.color.b>1e-4)RE_Direct( directLight,');
const lights=o=>LP+LB.slice(LI).replace('( directLight.visible && receiveShadow )',o.leaf||o.far?'( directLight.visible && receiveShadow )':'( directLight.visible && receiveShadow && dot(nonPerturbedNormal,directLight.direction)>-.02 && directLight.color.g>.002 )').replace('RE_Direct( directLight,',`{directLight.color*=${o.leaf||o.far?'1.':'smoothstep(-.02,.13,dot(nonPerturbedNormal,directLight.direction))'}*cloudSh(vWP);
  ${o.snow===0||o.far?'':`if(sn>.25&&uLQ<.5){float gd=length(vWP-cameraPosition);if(gd<70.){float gs=exp2(floor(log2(260./max(gd,1.5))));vec3 gi=floor(vWP*gs);vec3 gr=fract(sin(vec3(dot(gi,vec3(127.1,311.7,74.7)),dot(gi,vec3(269.5,183.3,246.1)),dot(gi,vec3(113.5,271.9,124.6))))*43758.5453)-.5;
    vec3 gh=normalize(directLight.direction+geometryViewDir);float gl=pow(max(dot(normalize(nonPerturbedNormal+gr*1.5),gh),0.),260.);reflectedLight.directSpecular+=directLight.color*gl*sn*2.6*smoothstep(70.,25.,gd);}}`}}
		RE_Direct( directLight,`);
export const SH={v:0};
export const NOISE=`
float h11(float p){return fract(sin(p*127.1)*43758.5453);}float h21(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+1.),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+7.1;a*=.5;}return s;}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
vec3 hsv(float h,float s,float v){return v*mix(vec3(1.),clamp(abs(fract(h+vec3(0.,.6667,.3333))*6.-3.)-1.,0.,1.),s);}`;
// 七段原創光雕。p：投影座標（公尺，y 0–29），t：該段經過秒數
export const SHOW=NOISE+`
float petal(vec2 q,float n,float r){float a=atan(q.y,q.x),d=length(q);float k=cos(a*n)*.5+.5;return smoothstep(.03,-.03,(d-r*(.45+.55*sqrt(k)))/max(r,.01));}
vec3 sInk(vec2 p,float t){float y=t*5.2-3.;float ln=smoothstep(.10,.0,abs(fract(p.y/1.05+.12*sin(p.x*.25+t))-.5)*.9)*.55+smoothstep(.09,.0,abs(fract(p.x/2.1)-.5)*1.1)*.35;
  float edge=exp(-abs(p.y-y)*.8)*2.6;float fill=smoothstep(0.,3.,y-p.y);float w=fbm(p*.35+vec2(t*.15,-t*.3));vec3 c=mix(vec3(.05,.16,.42),vec3(.75,.9,1.),pow(w,2.2)*1.7);
  return c*(ln+.22)*fill+vec3(.55,.8,1.)*edge*(.5+w);}
vec3 sSakura(vec2 p,float t){vec3 c=mix(vec3(.32,.02,.14),vec3(.62,.16,.34),clamp(p.y/28.,0.,1.))*.55;
  for(int k=0;k<3;k++){float s=k==0?5.2:k==1?3.3:2.;vec2 q=p+vec2(sin(t*.3+float(k))*1.2,t*(.5+.35*float(k)));q*=rot(.3*float(k));vec2 id=floor(q/s),f=(fract(q/s)-.5)*s;float r=h21(id+float(k)*17.);
    f+=(vec2(h21(id+3.),h21(id+9.))-.5)*s*.35;float g=smoothstep(r*3.,r*3.+1.6,t);float R=s*(.26+.16*r)*g;float a=t*(r-.5)*1.1+r*6.;vec2 z=rot(a)*f;float m=petal(z,5.,R);float ctr=smoothstep(R*.2,R*.08,length(z));
    vec3 pc=mix(vec3(1.,.72,.84),vec3(1.,.93,.95),r)*(.55+.55*length(z)/max(R,.01));c=mix(c,pc,m*.92);c=mix(c,vec3(1.,.35,.45),ctr*m);}return c*1.15;}
vec3 sTemari(vec2 p,float t){float s=6.6;vec2 q=p+vec2(t*.55,0.);float row=floor(q.y/s);q.x+=mod(row,2.)*s*.5;vec2 id=floor(q/s),f=(fract(q/s)-.5)*s;float r=h21(id),R=2.75*smoothstep(r*2.5,r*2.5+1.2,t);float d=length(f);
  vec3 bg=mix(vec3(.10,.015,.03),vec3(.03,.03,.12),.5+.5*sin(p.y*.3+t*.4));if(d>R)return bg+vec3(1.,.8,.4)*.35*exp(-(d-R)*2.2)*step(.1,R);
  float z=sqrt(max(0.,1.-d*d/(R*R)));vec2 b=f/R/(.55+.45*z);b*=rot(t*(r>.5?.45:-.45)+r*6.);float a=atan(b.y,b.x),l=length(b);vec3 A=hsv(r*.18+.93,.85,1.),B=hsv(r*.5+.45,.75,.9),W=vec3(1.,.95,.84);
  float seg=6.+2.*floor(r*2.99);float st=abs(fract(a/6.2832*seg)-.5)*2.;float star=l-.62*(.42+.58*st);vec3 c=mix(A,W,smoothstep(.02,-.02,star));c=mix(c,B,smoothstep(.02,-.02,star+.14));c=mix(c,vec3(1.,.8,.3),smoothstep(.02,-.02,star+.28));
  float th=.78+.22*sin(l*90.+a*seg);c*=th;c=mix(c,W,smoothstep(.03,.0,abs(l-.86))*.8);return c*(.35+.85*z);}
vec3 sWater(vec2 p,float t){vec2 q=p/2.3;q.y-=t*.25;float row=floor(q.y*2.);float best=0.;vec3 c=vec3(.0,.05,.13);
  for(int k=0;k<3;k++){float rr=row-float(k)+1.;vec2 o=vec2((floor(q.x+mod(rr,2.)*.5)+.5-mod(rr,2.)*.5),rr*.5);float d=length((q-o)*vec2(1.,1.));if(d<.52&&best<.5){best=1.;float g=.5+.5*sin(d*48.-t*3.);c=mix(vec3(.0,.16,.36),vec3(.25,.82,.95),smoothstep(.35,.75,g))*(.5+.8*vn(o*.8+t*.5));}}
  float ca=0.;vec2 w=p*.55;for(int i=0;i<3;i++){w+=vec2(sin(w.y*1.7+t*.9),cos(w.x*1.5-t*.8))*.55;ca+=1./abs(sin(w.x+w.y+float(i)))*.035;}c+=vec3(.5,.9,1.)*clamp(ca,0.,1.2)*.55;
  for(int i=0;i<4;i++){float fi=float(i);vec2 k=vec2(mod(t*(1.6+.4*fi)+fi*11.,46.)-23.,5.+fi*5.5+sin(t*.7+fi*2.)*1.6);vec2 z=p-k;z.y+=sin(z.x*1.4+t*5.)*.16;float bd=length(z*vec2(.52,1.5+max(0.,-z.x)*1.1));float m=smoothstep(.95,.85,bd)+smoothstep(.12,.0,abs(abs(z.y)-(-z.x-1.6)*.55)-.12)*step(-2.6,z.x)*step(z.x,-1.6);vec3 kc=mix(vec3(1.,.97,.93),vec3(1.,.22,.06),step(.52,vn(z*1.6+fi*9.)));c=mix(c,kc*1.2,clamp(m,0.,1.));}return c;}
vec3 sGun(vec2 p,float t){float n=fbm(vec2(p.x*.32,p.y*.26-t*1.3)+fbm(p*.5-vec2(0.,t*.7))*.9);float f=pow(clamp(n*1.75-p.y*.030+.05,0.,1.),2.4);vec3 c=vec3(1.7,.55,.10)*f+vec3(1.6,1.2,.4)*pow(f,4.);
  for(int i=0;i<6;i++){float fi=float(i),T=t*.8+fi*.63,id=floor(T),ph=fract(T);vec2 o=vec2(h11(id+fi*7.)*36.-18.,6.+h11(id*3.+fi)*17.);float d=length(p-o);c+=vec3(1.6,1.35,.9)*exp(-d*1.6)*exp(-ph*9.)*3.;c+=vec3(.8,.5,.3)*smoothstep(.55,.0,abs(d-ph*9.))*exp(-ph*4.)*.6;}
  vec2 e=p*1.7+vec2(sin(t+p.y)*.4,-t*3.2);float s=step(.965,h21(floor(e)))*smoothstep(.35,.0,length(fract(e)-.5));return c+vec3(1.8,.8,.2)*s;}
vec3 sAlps(vec2 p,float t){float x=p.x*.09;float m1=10.+9.*fbm(vec2(x*2.+3.,1.))+3.*vn(vec2(x*7.,2.)),m2=4.+9.*fbm(vec2(x*2.6+t*.03,8.));float a=fbm(vec2(p.x*.09+t*.10,p.y*.03+t*.05));float cur=pow(smoothstep(.35,.85,fbm(vec2(p.x*.32+a*5.+t*.12,p.y*.05))),1.4);
  vec3 c=vec3(.012,.02,.07)+mix(vec3(.05,.95,.55),vec3(.55,.2,.95),clamp((p.y-9.)/18.,0.,1.))*cur*1.25;float st=step(.94,h21(floor(p*2.1)))*smoothstep(.4,.0,length(fract(p*2.1)-.5));c+=st*(.5+.5*sin(t*3.+h21(floor(p*2.1))*40.))*1.4;
  float g=smoothstep(.12,-.12,p.y-m1);vec3 mt=mix(vec3(.10,.16,.34),vec3(.92,.96,1.),smoothstep(m1-6.,m1-1.,p.y+3.*vn(p*1.3)));c=mix(c,mt*.8,g);c=mix(c,vec3(.02,.05,.13),smoothstep(.12,-.12,p.y-m2));
  vec2 q=p*.85+vec2(sin(p.y*.4+t*.5)*.6,t*1.4);vec2 f=fract(q)-.5;float r=h21(floor(q));f+=(vec2(r,h21(floor(q)+5.))-.5)*.5;float an=abs(fract(atan(f.y,f.x)/1.0472)-.5);c+=vec3(.9,.97,1.)*step(.6,r)*smoothstep(.17+.10*an,.03,length(f))*(.45+1.4*an);return c;}
vec3 sFin(vec2 p,float t){vec3 c=mix(vec3(.16,.02,.03),vec3(.05,.03,.12),clamp(p.y/26.,0.,1.));for(int i=0;i<7;i++){float fi=float(i),T=t*.42+fi*.37,id=floor(T),ph=fract(T);vec2 o=vec2(h11(id*1.7+fi*5.)*34.-17.,8.+h11(id+fi*3.)*17.);vec2 q=p-o;float d=length(q),a=atan(q.y,q.x);float R=5.6*(1.-exp(-ph*4.5));float sp=pow(.5+.5*cos(a*(18.+4.*fi)),8.);vec3 k=hsv(h11(id+fi*2.),.65,1.);c+=k*sp*smoothstep(.9,.0,abs(d-R))*exp(-ph*2.6)*2.6+k*exp(-d*.9)*exp(-ph*8.)*2.;}
  float g=smoothstep(.0,1.,sin(p.y*1.2-t*3.+sin(p.x*.5)));c+=vec3(1.,.72,.25)*.16*g;vec2 z=p*2.2+vec2(sin(p.y+t)*.3,t*1.8);float e=step(.93,h21(floor(z)))*smoothstep(.42,.05,length(fract(z)-.5))*(.5+.5*sin(t*6.+h21(floor(z))*40.));return c*1.35+vec3(1.,.78,.36)*e*1.3;}
vec3 sceneCol(float s,vec2 p,float t){if(s<.5)return sInk(p,t);if(s<1.5)return sSakura(p,t);if(s<2.5)return sTemari(p,t);if(s<3.5)return sWater(p,t);if(s<4.5)return sGun(p,t);if(s<5.5)return sAlps(p,t);return sFin(p,t);}
vec3 lightShow(vec3 w,vec3 n){vec3 dA=normalize(vec3(-.72,-.05,.70)),dB=normalize(vec3(.92,-.05,-.05));float a=pow(max(dot(n,dA),0.),.65),b=pow(max(dot(n,dB),0.),.65);float y=w.y+1.9;vec2 pa=vec2(dot(w.xz,vec2(.70,.72))-1.,y),pb=vec2(-w.z-4.,y);bool A=a>=b;vec2 p=A?pa:pb;float k=max(a,b);
  vec3 c=sceneCol(uSceneA,p,uT);if(uMix>.001)c=mix(c,sceneCol(uSceneB,p,max(0.,uT-10.5)),uMix);return c*k;}`;
export function patch(m,o={}){
  m.onBeforeCompile=s=>{const sho=o.show&&SH.v;Object.assign(s.uniforms,U);
    s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>\nvarying vec3 vWP;varying vec3 vWN;uniform float uWind,uGust;${o.cap?'attribute vec3 color;uniform float uCapH;varying vec2 vUv2;':''}`).replace('#include <project_vertex>',`
      ${o.wind?`{vec3 q=transformed;float ph=q.x*.6+q.z*.5;
      #ifdef USE_INSTANCING
      ph+=instanceMatrix[3].x*.3;
      #endif
      float amp=${o.wind.toFixed(3)}*smoothstep(1.,8.,q.y);amp*=uGust;transformed.x+=(sin(uWind*1.3+ph)+.45*sin(uWind*2.9+ph*2.7))*amp;transformed.z+=(cos(uWind*1.1+ph*1.3)+.4*sin(uWind*3.3+ph*3.1))*amp*.7;}`:''}
      ${o.cap?'vUv2=uv;transformed.y+=color.r*uCapH*(.72+.30*sin(position.x*1.3+position.z*.7)*sin(position.z*1.1-position.x*.4))-(1.-step(.001,uCapH))*.2;':''}
      #include <project_vertex>
      vec4 wp4=vec4(transformed,1.);vec3 wn3=objectNormal;
      #ifdef USE_INSTANCING
      wp4=instanceMatrix*wp4;wn3=mat3(instanceMatrix)*wn3;
      #endif
      vWP=(modelMatrix*wp4).xyz;vWN=normalize(mat3(modelMatrix)*wn3);`);
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>\nvarying vec3 vWP;varying vec3 vWN;${o.cap?'varying vec2 vUv2;':''}uniform float uSnow,uFlood,uShow,uT,uSceneA,uSceneB,uMix,uCut,uSnowLine;uniform vec3 uVeg,uSunV,uSunC;uniform float uWet;uniform sampler2D uNoise;uniform highp sampler3D uAO;uniform float uLQ,uMelt,uCS,uWind,uRain;uniform vec2 uDr;float wm=0.,sn=0.,ao3=1.,wt3=0.,pud=0.;
      float cloudSh(vec3 w){if(uCS<.01)return 1.;vec2 p=(w.xz-uSunV.xz/max(uSunV.y,.18)*w.y)*.0042+uDr;float n=texture2D(uNoise,p).r*.66+texture2D(uNoise,p*2.7+.3).g*.34;return 1.-uCS*smoothstep(.45,.60,n);}
      float aoAt(vec3 w,vec3 n){vec3 q=(w+n*.62-vec3(-17.,-2.5,-31.))/vec3(44.,38.,46.);vec3 e=min(q,1.-q);float k=smoothstep(0.,.06,min(e.x,min(e.y,e.z)));if(k<=0.)return 1.;float v=texture(uAO,clamp(q,0.,1.)).r/(.50+.24*n.y);return mix(1.,clamp(v,0.,1.),k);}${sho?SHOW:''}`)
    .replace('#include <color_fragment>',`#include <color_fragment>
      ${o.far?'':`ao3=aoAt(vWP,normalize(vWN));`}
      ${o.macro?`{float mc=texture2D(uNoise,vWP.xz*.013+vWP.y*.021).r;diffuseColor.rgb*=.80+.42*mc;}`:''}
      ${o.det?`{float dd=smoothstep(11.,2.,length(vWP-cameraPosition));if(dd>0.&&uLQ<.5){vec3 aw=abs(vWN);vec2 dq=aw.y>.7?vWP.xz:aw.x>aw.z?vWP.zy:vWP.xy;float a1=texture2D(uNoise,dq*2.3).g-.5,a2=texture2D(uNoise,dq*vec2(9.,8.3)).b-.5;diffuseColor.rgb*=1.+dd*(a1*.34+a2*.38);}}`:''}
      ${o.wet?`diffuseColor.rgb*=mix(.42,1.,smoothstep(-1.75,-.9,vWP.y+texture2D(uNoise,vWP.xz*.08).g*.5));`:''}
      ${o.mtn?`{float nn=texture2D(uNoise,vWP.xz*.004).r-.5+(texture2D(uNoise,vWP.xz*.021).g-.5)*.6;float rk=smoothstep(.80,.55,vWN.y);diffuseColor.rgb=mix(uVeg*(.7+.7*nn+.3),vec3(.30,.31,.33),clamp(rk*.7+smoothstep(70.,120.,vWP.y)*.6,0.,1.));float sl=smoothstep(uSnowLine-14.,uSnowLine+18.,vWP.y+nn*46.)*smoothstep(.38,.62,vWN.y+nn*.22);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.88,.92,.98),sl);}`:''}
      ${o.snow!==0?`{float nn=texture2D(uNoise,vWP.xz*.11).r+texture2D(uNoise,vWP.xz*.43).g*.5-.75;sn=uSnow*smoothstep(${(o.st??.5).toFixed(2)},${((o.st??.5)+.28).toFixed(2)},vWN.y+nn*.35)*${(o.snow??1).toFixed(2)}*smoothstep(.22,.50,ao3);float ml=uMelt*smoothstep(-.05,.45,vWN.z+nn*.45)*step(.05,vWN.y);sn*=1.-smoothstep(.30,.62,ml);wm=ml*uSnow*(1.-sn)*smoothstep(.35,.6,ao3);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.90,.925,.96),sn);}`:''}
      ${o.cap?`{float nn=texture2D(uNoise,vWP.xz*.11).r+texture2D(uNoise,vWP.xz*.43).g*.5-.75;float ml=uMelt*smoothstep(-.05,.45,vWN.z+nn*.45);float cv=uSnow*1.25-.22-nn*.55-ml*1.5;if(cv<.12+.05*texture2D(uNoise,vWP.xz*2.1).b)discard;sn=1.;diffuseColor.rgb=vec3(.90,.925,.96)*mix(.80,1.,smoothstep(.12,.30,cv));}`:''}
      ${o.wetk?`{wt3=max(uWet*smoothstep(.30,.62,ao3),smoothstep(.25,.6,wm))*(1.-sn);${o.pud?`pud=wt3*smoothstep(.52,.66,texture2D(uNoise,vWP.xz*.045).r)*step(.9,vWN.y);`:''}diffuseColor.rgb*=mix(1.,${(1-o.wetk).toFixed(2)},wt3);}`:''}`)
    .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.82,sn);if(wt3>.01){float rv=abs(vWN.y)<.35?texture2D(uNoise,vec2((vWP.x+vWP.z)*.55,vWP.y*.05+uWind*.05*uRain)).g:texture2D(uNoise,vWP.xz*vec2(.6)+uWind*.03*uRain).g;roughnessFactor=mix(roughnessFactor,clamp(roughnessFactor*(.12+.75*smoothstep(.30,.68,rv)),.10,1.),wt3);}roughnessFactor=mix(roughnessFactor,.04,pud);`)
    .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
      normal=normalize(mix(normal,nonPerturbedNormal,max(pud,sn*.55)));
      ${o.far||o.snow===0&&!o.cap?'':`if(sn>.05&&uLQ<.5&&length(vWP-cameraPosition)<90.){vec2 q=vWP.xz;float n0=texture2D(uNoise,q*.31).r+texture2D(uNoise,q*1.7).g*.22;vec2 g=vec2(texture2D(uNoise,(q+vec2(.12,0.))*.31).r+texture2D(uNoise,(q+vec2(.12,0.))*1.7).g*.22,texture2D(uNoise,(q+vec2(0.,.12))*.31).r+texture2D(uNoise,(q+vec2(0.,.12))*1.7).g*.22)-n0;normal=normalize(normal-(viewMatrix*vec4(g.x,0.,g.y,0.)).xyz*.55*sn);}`}
      ${o.cap?`{float w=smoothstep(60.,12.,length(vWP-cameraPosition))*step(.02,abs(vUv2.x)+abs(vUv2.y));vec3 tg=normalize(cross(vec3(0.,1.,.001),vWN));normal=normalize(normal-(viewMatrix*vec4(tg,0.)).xyz*sin(vUv2.x*6.28318)*(.16+.10*(1.-uSnow))*w);}`:''}
      ${o.pud?`if(pud>.05&&uRain>.01){vec2 rp=vec2(0.);float rd=length(vWP-cameraPosition);if(rd<45.)for(int k=0;k<2;k++){vec2 q=vWP.xz*(k==0?1.6:2.7)+float(k)*3.7,id=floor(q),f=fract(q)-.5;float r=fract(sin(dot(id,vec2(127.1,311.7)))*43758.5453),T=fract(uWind*(.8+.5*r)+r*7.);float d=length(f)+1e-4;rp+=f/d*sin((d-T*.45)*55.)*smoothstep(.09,0.,abs(d-T*.45))*(1.-T);}normal=normalize(normal+(viewMatrix*vec4(rp.x,0.,rp.y,0.)).xyz*.16*uRain*pud*smoothstep(45.,15.,rd));}`:''}vec3 wn2=inverseTransformDirection(normal,viewMatrix);
      ${o.leaf?`{vec3 vd=normalize(vWP-cameraPosition);float bk=pow(clamp(dot(vd,uSunV),0.,1.),3.);totalEmissiveRadiance+=diffuseColor.rgb*uSunC*(.030+.20*bk);}`:''}
      ${o.flood?`if(uFlood>.001){float hh=clamp((vWP.y+2.)/31.,0.,1.);float f=max(dot(wn2,normalize(vec3(-.8,-.38,.42))),0.)*1.1+max(dot(wn2,normalize(vec3(.12,-.38,.9))),0.)+max(dot(wn2,normalize(vec3(.92,-.36,-.1))),0.)*.9+max(dot(wn2,normalize(vec3(-.3,-.36,-.9))),0.)*.6+.035;totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.80,.56)*f*mix(1.35,.75,hh)*uFlood;}`:''}
      ${sho?`if(uShow>.001){vec3 L=lightShow(vWP,normalize(mix(vWN,wn2,.6)));float al=dot(diffuseColor.rgb,vec3(.33));totalEmissiveRadiance+=L*uShow*(.16+1.05*pow(al,.55)*mix(vec3(1.),diffuseColor.rgb/max(al,.02),.25));}`:''}`)
    .replace('#include <lights_fragment_begin>',lights(o))
    .replace('#include <lights_fragment_maps>',o.leaf||o.far||o.ls?LM:'#include <lights_fragment_maps>')
    .replace('#include <aomap_fragment>',`#include <aomap_fragment>
      ${o.far?'':o.inn?`{float k=.30+.70*sqrt(clamp(ao3*1.6,0.,1.));reflectedLight.indirectDiffuse*=k;reflectedLight.indirectSpecular*=k*k;}`:`{float k=mix(ao3*ao3,ao3,.45);reflectedLight.indirectDiffuse*=k;reflectedLight.indirectSpecular*=smoothstep(.12,.85,ao3);}`}`)
    .replace('#include <opaque_fragment>',`#include <opaque_fragment>\ngl_FragColor.rgb=clamp(gl_FragColor.rgb,0.,60.);\n${o.cut?`if(uCut>.5&&!gl_FrontFacing)gl_FragColor=vec4(.085,.026,.017,1.);`:''}`)};
  m.customProgramCacheKey=()=>JSON.stringify(o)+(o.show?SH.v:'');return m}
