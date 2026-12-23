// 城外環境：地形、護城河、樹木、群山、天空、天鵝、粒子
import * as THREE from 'three';
import {Reflector} from 'three/addons/objects/Reflector.js';
import {Bag,rnd} from './geo.js';
import {U,NOISE,patch} from './shaders.js';
import {YB,YW} from './castle.js';
const ISLE=[[-27,-66],[-27,-28],[-10,-27],[-9,9],[23,9.5],[36,27],[62,27],[62,38],[96,38],[96,-66]];
const MOAT=[[-44,-84],[-54,-60],[-55,-20],[-53,8],[-45,30],[-28,46],[0,53],[40,55],[110,55],[110,-84]];
const inP=(p,x,z)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if((a[1]>z)!=(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
export const onLand=(x,z)=>inP(ISLE,x,z)||!inP(MOAT,x,z);
function smooth(p,n=5){const c=new THREE.CatmullRomCurve3(p.map(q=>new THREE.Vector3(q[0],0,q[1])),true,'catmullrom',.35);return c.getPoints(p.length*n).slice(0,-1).map(v=>[v.x,v.z])}
export function buildGround(mats){
  const G=new THREE.Group(),mo=smooth(MOAT),b=new Bag();
  const flat=(pts,holes,y,mat,s)=>{const sh=new THREE.Shape(pts.map(p=>new THREE.Vector2(p[0],-p[1])));for(const h of holes)sh.holes.push(new THREE.Path(h.map(p=>new THREE.Vector2(p[0],-p[1]))));const g=new THREE.ShapeGeometry(sh);g.rotateX(-Math.PI/2);g.translate(0,y,0);const uv=g.attributes.uv,p=g.attributes.position;for(let i=0;i<uv.count;i++)uv.setXY(i,p.getX(i)/s,p.getZ(i)/s);g.setAttribute('color',new THREE.Float32BufferAttribute(new Float32Array(p.count*3).fill(1),3));const m=new THREE.Mesh(g,mat);m.receiveShadow=true;G.add(m);return m};
  const R=900,out=[...Array(48)].map((_,i)=>[R*Math.cos(i/48*6.2832),R*Math.sin(i/48*6.2832)]);
  flat(out,[mo],-.75,mats.grass,5);flat(ISLE,[],0,mats.gravel,4);
  flat([[-24,-62],[-24,-31],[14,-26],[16,-4],[30,8],[58,10],[60,-60]],[],.02,mats.grass,5);flat([[66,-60],[66,30],[92,30],[92,-60]],[],.02,mats.grass,5);
  const off=(p,d)=>p.map((q,i)=>{const a=p[(i+p.length-1)%p.length],c=p[(i+1)%p.length],tx=c[0]-a[0],tz=c[1]-a[1],l=Math.hypot(tx,tz);return[q[0]+tz/l*d,q[1]-tx/l*d]});
  const sg=inP(mo,off(mo,1)[0][0],off(mo,1)[0][1])?-1:1;flat(off(mo,sg*7),[off(mo,sg*2.6)],-.72,mats.gravel,4);
  const curb=(p,top,bot,inw)=>{let L=0;for(let i=0;i<p.length;i++){const a=p[i],c=p[(i+1)%p.length],l=Math.hypot(c[0]-a[0],c[1]-a[1]),n=[(c[1]-a[1])/l,0,-(c[0]-a[0])/l];const mid=[(a[0]+c[0])/2,(a[1]+c[1])/2];let s=inP(MOAT,mid[0]+n[0],mid[1]+n[2])&&!inP(ISLE,mid[0]+n[0],mid[1]+n[2])?1:-1;const N=[n[0]*s,.25,n[2]*s],d=.5;b.quad('stone',[a[0]+N[0]*d,bot,a[1]+N[2]*d],[c[0]+N[0]*d,bot,c[1]+N[2]*d],[c[0],top,c[1]],[a[0],top,a[1]],N,[.6,.6,1,1]);b.quad('stone',[a[0],top,a[1]],[c[0],top,c[1]],[c[0]-N[0]*.5,top+.01,c[1]-N[2]*.5],[a[0]-N[0]*.5,top+.01,a[1]-N[2]*.5],[0,1,0],1.1);L+=l}};
  curb(ISLE,.03,YW-1.2);curb(mo,-.72,YW-1.2);
  // 埋橋：朱紅木橋
  const x0=-55.5,x1=-26,z=-37,n=16,Y=t=>-.55+.62*t+1.1*Math.sin(t*3.1416);for(let i=0;i<n;i++){const a=i/n,c=(i+1)/n,A=x0+(x1-x0)*a,C=x0+(x1-x0)*c;for(const s of[-1,1]){b.beam('red',[A,Y(a)-.28,z+s*1.5],[C,Y(c)-.28,z+s*1.5],.24,.4);b.beam('red',[A,Y(a)+1.0,z+s*1.7],[C,Y(c)+1.0,z+s*1.7],.13,.13);b.beam('red',[A,Y(a)+.55,z+s*1.7],[C,Y(c)+.55,z+s*1.7],.08,.1);if(i%2==0){b.beam('red',[A,Y(a)-.3,z+s*1.7],[A,Y(a)+1.12,z+s*1.7],.16,.16);b.box('metal',A,Y(a)+1.18,z+s*1.7,.2,.12,.2)}if(i%3==1)b.beam('red',[A,YW-1,z+s*1.35],[A,Y(a)-.3,z+s*1.35],.26,.26)}for(let k=0;k<4;k++){const t=(i+(k+.5)/4)/n;b.beam('timber',[x0+(x1-x0)*t,Y(t)-.04,z-1.75],[x0+(x1-x0)*t,Y(t)-.04,z+1.75],.42,.08,{col:.8+.3*rnd()})}}
  G.add(b.build(mats));return G}
export function buildGate(c,mats){ // 黑門（簡化的櫓門）與白塀
  const b=c.ext,cx=78,cz=34;for(const s of'SNEW'){const F=c.fr(s,cx,cz),ns=s=='S'||s=='N';c.wall(F,ns?7:2.6,ns?2.6:7,4.0,5.6,6.9,ns?[-4,0,4].map(e=>({a:e-.8,b:e+.8,c:4.6,d:5.4,k:'win'})):[],{solid:1})}
  for(const s of[-1,1]){for(const q of'SNEW'){const F=c.fr(q,cx+s*4.7,cz),ns=q=='S'||q=='N';c.wall(F,ns?2.2:2.3,ns?2.3:2.2,0,2.6,4,[],{solid:1})}}
  for(const x of[-2.5,2.5])b.beam('timber',[cx+x,0,cz+1.9],[cx+x,4,cz+1.9],.5,.5,{col:.6});b.beam('timber',[cx-7,3.7,cz+2.2],[cx+7,3.7,cz+2.2],.4,.5,{col:.6});for(const s of[-1,1])b.quad('dark',[cx+s*2.3,0,cz+1.6],[cx+s*2.3,0,cz-.6],[cx+s*2.3,3.6,cz-.6],[cx+s*2.3,3.6,cz+1.6],[-s,0,0]);
  c.irimoya(cx,cz,8.4,4.0,6.6,2.7,1.4,'x',{ov:1.4,gs:.6});
  for(const [a,d,e,f] of[[62.4,37.4,71,37.4],[85,37.4,95.4,37.4],[95.4,37.4,95.4,-20],[36.5,26.4,62,26.4]]){const l=Math.hypot(e-a,f-d),u=[(e-a)/l,0,(f-d)/l],o=[-u[2],0,u[0]];b.beam('plaster',[a,1.0,d],[e,1.0,f],.35,1.9);b.beam('board',[a,.45,d],[e,.45,f],.42,.8);for(const s of[-1,1]){const p=(x,z,k,y)=>[x+o[0]*k*s,y,z+o[2]*k*s];b.quad('tile',p(a,d,0,2.4),p(e,f,0,2.4),p(e,f,.62,1.95),p(a,d,.62,1.95),[o[0]*s,1,o[2]*s],.9)}b.beam('tile',[a,2.45,d],[e,2.45,f],.24,.22,{col:.6})}}
// ---------- 樹 ----------
function tree(seed,o){let s=seed;const r=()=>{s=(s*16807)%2147483647;return s/2147483647},b=new Bag(),tips=[];
  const grow=(p,d,L,R,dep)=>{const pts=[p.slice()];let q=p.slice(),v=d.slice();const n=dep?3:4;for(let i=0;i<n;i++){v=[v[0]+(r()-.5)*o.kink,v[1]+(r()-.5)*o.kink*.6+(dep?o.lift:.0),v[2]+(r()-.5)*o.kink];const l=Math.hypot(...v);v=v.map(k=>k/l);q=[q[0]+v[0]*L/n,q[1]+v[1]*L/n,q[2]+v[2]*L/n];pts.push(q.slice());if(dep>=o.leafDep)tips.push([...q,dep])}
    b.tube('bark',pts,t=>R*(1-.42*t),dep<2?7:4);if(dep<o.dep){const k=dep?2+(r()>.55?1:0):o.fork,a0=r()*6.28;for(let i=0;i<k;i++){const a=a0+i*6.283/k+(r()-.5)*.6,t=o.tilt*(.75+.5*r()),c=Math.cos(t),S=Math.sin(t),ux=Math.cos(a),uz=Math.sin(a);const nv=[v[0]*c+ux*S,v[1]*c+(dep?0:.12),v[2]*c+uz*S];const st=dep?pts[pts.length-1]:pts[Math.max(2,pts.length-1-(i%2))];grow(st,nv,L*o.dec*(.85+.3*r()),R*.56,dep+1)}}};
  grow([0,0,0],[(r()-.5)*.25,1,(r()-.5)*.25],o.h,o.r,0);
  const C=[0,0,0];tips.forEach(t=>{C[0]+=t[0];C[1]+=t[1];C[2]+=t[2]});C.forEach((_,i)=>C[i]/=tips.length);C[1]-=1.2;
  const P=[],N=[],Q=[],I=[],Cc=[];for(let i=0;i<o.leaves;i++){const t=tips[Math.floor(r()*tips.length)],j=o.jit,c=[t[0]+(r()-.5)*j,t[1]+(r()-.5)*j*.7,t[2]+(r()-.5)*j],z=o.size*(.7+.6*r()),a=r()*6.28,e=(r()-.5)*(o.flat?1.0:2.4)+(o.flat?1.57:0),x=[Math.cos(a),0,Math.sin(a)],y=[-Math.sin(a)*Math.sin(e),Math.cos(e),Math.cos(a)*Math.sin(e)],k=P.length/3;let nn=[c[0]-C[0],(c[1]-C[1])*1.25+.4,c[2]-C[2]];const l=Math.hypot(...nn)||1;nn=nn.map(v=>v/l);const dk=Math.min(1.1,.60+.55*Math.min(1,l/(o.crown||4)));
    for(const [u,v] of[[-1,-1],[1,-1],[1,1],[-1,1]]){P.push(c[0]+(x[0]*u+y[0]*v)*z,c[1]+(x[1]*u+y[1]*v)*z,c[2]+(x[2]*u+y[2]*v)*z);N.push(...nn);Q.push((u+1)/2,(v+1)/2);const h=dk*(.88+.24*r());Cc.push(h,h,h)}I.push(k,k+1,k+2,k,k+2,k+3)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(Q,2));g.setAttribute('color',new THREE.Float32BufferAttribute(Cc,3));g.setIndex(I);
  const w=b.m.bark,t=new THREE.BufferGeometry();t.setAttribute('position',new THREE.Float32BufferAttribute(w.p,3));t.setAttribute('normal',new THREE.Float32BufferAttribute(w.n,3));t.setAttribute('uv',new THREE.Float32BufferAttribute(w.u,2));t.setAttribute('color',new THREE.Float32BufferAttribute(w.c,3));t.setIndex(w.i);return{t,g}}
export function buildTrees(mats,low){
  const G=new THREE.Group(),mx=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler();const L={cherry:[],pine:[],wood:[]};
  const ch={h:2.0,r:.26,kink:.5,lift:.10,leafDep:2,dep:4,fork:4,tilt:.85,dec:.86,leaves:low?760:1300,jit:1.6,size:.54,crown:3.6},wd={h:5.2,r:.36,kink:.3,lift:.16,leafDep:2,dep:4,fork:4,tilt:.6,dec:.72,leaves:low?800:1400,jit:2.4,size:.74,crown:5},pn={h:4.6,r:.24,kink:.55,lift:-.02,leafDep:1,dep:3,fork:5,tilt:1.15,dec:.52,leaves:low?300:480,jit:1.1,size:.85,flat:1,crown:3};
  const put=(k,o,sd,list,mat)=>{sd.forEach((s,i)=>{const {t,g}=tree(s,o),sel=list.filter((_,j)=>j%sd.length==i);if(!sel.length)return;for(const [geo,m,sh] of[[t,mats.bark,1],[g,mat,1]]){const im=new THREE.InstancedMesh(geo,m,sel.length);sel.forEach((p,j)=>{e.set(0,p[3]*6.28,0);q.setFromEuler(e);mx.compose(new THREE.Vector3(p[0],p[1],p[2]),q,new THREE.Vector3(p[4],p[4]*(.92+.16*p[3]),p[4]));im.setMatrixAt(j,mx)});im.castShadow=!!sh;im.receiveShadow=m===mats.bark;im.frustumCulled=false;if(m!==mats.bark)L[k].push(im);G.add(im)}})};
  const C=[],P=[],W=[];const mo=smooth(MOAT,8);
  for(let i=0;i<mo.length;i+=2){const a=mo[i],c=mo[(i+1)%mo.length],l=Math.hypot(c[0]-a[0],c[1]-a[1])||1;let n=[(c[1]-a[1])/l,-(c[0]-a[0])/l];if(inP(MOAT,a[0]+n[0]*2,a[1]+n[1]*2))n=[-n[0],-n[1]];const d=9+rnd()*3,x=a[0]+n[0]*d,z=a[1]+n[1]*d;const view=(x<-38&&z>14&&z<62)||(x>-38&&x<12&&z>46);if(view&&rnd()<.62)continue;(rnd()<.74?C:P).push([x,-.75,z,rnd(),.95+.5*rnd()])}
  for(const p of[[-22,-56],[-20,-44],[-8,-60],[8,-56],[24,-58],[40,-57],[54,-54],[46,20],[56,16],[88,-50],[88,-30],[88,-8],[88,14],[70,-48],[70,-14],[30,20]])(rnd()<.6?C:P).push([p[0],0,p[1],rnd(),.85+.35*rnd()]);
  for(let i=0;i<(low?150:260);i++){const a=rnd()*6.283,d=112+Math.pow(rnd(),.7)*165,x=20+Math.cos(a)*d*1.1,z=-14+Math.sin(a)*d;if(inP(MOAT,x,z))continue;W.push([x,-.75,z,rnd(),1.0+.75*rnd()])}
  put('cherry',ch,[11,23,47],C,mats.cherry);put('pine',pn,[5,61],P,mats.pine);put('wood',wd,[31,77],W,mats.wood);
  // 本丸庭園灌木
  const sg=new THREE.IcosahedronGeometry(1,3),sp=sg.attributes.position;for(let i=0;i<sp.count;i++){const x=sp.getX(i),y=sp.getY(i),z=sp.getZ(i),k=1+.10*Math.sin(x*9)*Math.cos(z*8+y*5);sp.setXYZ(i,x*k,Math.max(-.1,y*k*.72),z*k)}sg.computeVertexNormals();sg.setAttribute('color',new THREE.Float32BufferAttribute(new Float32Array(sp.count*3).fill(.9),3));
  const S=[];for(let i=0;i<46;i++){const x=20+rnd()*42,z=-22+rnd()*34;if(x<28&&z>2)continue;S.push([x,0,z,rnd(),.5+.75*rnd()])}const im=new THREE.InstancedMesh(sg,mats.shrub,S.length);S.forEach((p,j)=>{mx.compose(new THREE.Vector3(p[0],p[1]+.05,p[2]),q.setFromEuler(e.set(0,p[3]*6,0)),new THREE.Vector3(p[4]*1.2,p[4],p[4]*1.2));im.setMatrixAt(j,mx)});im.castShadow=im.receiveShadow=true;G.add(im);
  return{group:G,L}}
// ---------- 遠景 ----------
export function buildFar(mats){const G=new THREE.Group();
  const h=(x,y)=>{const f=(a,b)=>{const i=Math.floor(a),j=Math.floor(b),u=a-i,v=b-j,H=(p,q)=>{const k=Math.sin(p*127.1+q*311.7)*43758.5453;return k-Math.floor(k)},s=u*u*(3-2*u),t=v*v*(3-2*v);return(H(i,j)*(1-s)+H(i+1,j)*s)*(1-t)+(H(i,j+1)*(1-s)+H(i+1,j+1)*s)*t};return f(x,y)};
  const rg=(x,y)=>{let a=.5,s=0;for(let i=0;i<5;i++){s+=a*(1-Math.abs(h(x,y)*2-1));x=x*2.07+3.1;y=y*2.07+1.7;a*=.5}return s};
  const nu=220,nv=26,P=[],I=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const a=i/nu*6.28318,t=j/nv,r=700+1150*t,ca=Math.cos(a),sa=Math.sin(a),west=Math.pow(Math.max(0,-ca),1.2),am=26+168*west+34*Math.pow(Math.max(0,ca),2);const q=i==nu?0:a,m=rg(Math.cos(q)*3.4+9+t*1.2,Math.sin(q)*3.4+5+t*.6),pr=Math.sin(Math.min(1,t*1.25)*1.5708)**1.5*(t<.12?t/.12:1);const foot=20*Math.exp(-(((t-.14)/.1)**2))*(.4+h(ca*9+4,sa*9));P.push(ca*r,-4+foot+am*pr*(.25+1.05*Math.pow(m,1.7)*1.35),sa*r)}
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+1,c=a+nu+1,d=c+1;I.push(a,b,c,b,d,c)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();const nn=g.attributes.normal;if(nn.getY(nu*8)<0)for(let i=0;i<nn.count;i++)nn.setXYZ(i,-nn.getX(i),-nn.getY(i),-nn.getZ(i));const m=new THREE.Mesh(g,mats.mtn);G.add(m);
  // 城下町屋頂
  const hb=new Bag();for(const [a,b,c,d,n] of[[-.5,-.5,.5,-.5,[0,0,-1]],[-.5,.5,.5,.5,[0,0,1]]])hb.quad('town',[a,-.5,b],[c,-.5,d],[c,.22,d],[a,.22,b],n,1);for(const q of[-1,1]){hb.quad('town',[q*.5,-.5,-.5],[q*.5,-.5,.5],[q*.5,.22,.5],[q*.5,.22,-.5],[q,0,0],1);hb.quad('town',[q*.5,.22,-.5],[q*.5,.22,.5],[q*.5,.5,0],[q*.5,.5,0],[q,0,0],1);hb.quad('town',[-.56,.17,q*.6],[.56,.17,q*.6],[.56,.52,0],[-.56,.52,0],[0,1,q*.6],.26)}
  const bx=hb.build({town:mats.town}).children[0].geometry;const N=900,im=new THREE.InstancedMesh(bx,mats.town,N),q=new THREE.Quaternion(),mx=new THREE.Matrix4(),e=new THREE.Euler(),c=new THREE.Color();for(let i=0;i<N;i++){const a=rnd()*6.283,d=240+Math.pow(rnd(),.8)*430,s=8+rnd()*8,t=5+rnd()*3.4;mx.compose(new THREE.Vector3(20+Math.cos(a)*d,-.75+t/2,-14+Math.sin(a)*d),q.setFromEuler(e.set(0,.2+(rnd()>.5?1.57:0)+rnd()*.1,0)),new THREE.Vector3(s,t,s*(.7+.6*rnd())));im.setMatrixAt(i,mx);const v=.45+.45*rnd();im.setColorAt(i,c.setRGB(v,v*.97,v*.92))}G.add(im);return G}
// ---------- 天空 ----------
export function makeSky(){const u={uSun:{value:new THREE.Vector3(0,1,0)},uMoon:{value:new THREE.Vector3(0,1,0)},uZen:{value:new THREE.Color()},uHor:{value:new THREE.Color()},uGlow:{value:new THREE.Color()},uCloudC:{value:new THREE.Color()},uCloudD:{value:new THREE.Color()},uNight:{value:0},uCov:{value:.5},uTime:{value:0},uNoise:U.uNoise,uDisc:{value:1}};
  const m=new THREE.ShaderMaterial({uniforms:u,side:THREE.BackSide,depthWrite:false,fog:false,vertexShader:`varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}`,
    fragmentShader:`varying vec3 vD;uniform vec3 uSun,uMoon,uZen,uHor,uGlow,uCloudC,uCloudD;uniform float uNight,uCov,uTime,uDisc;uniform sampler2D uNoise;float h3(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
    float cl(vec2 p){return texture2D(uNoise,p).r*.52+texture2D(uNoise,p*2.3+.3).g*.27+texture2D(uNoise,p*5.1+.7).b*.14+texture2D(uNoise,p*11.+.1).g*.07;}
    void main(){vec3 d=normalize(vD);float y=max(d.y,0.);vec3 c=mix(uHor,uZen,1.-pow(1.-y,3.6));float s=max(dot(d,uSun),0.);c+=uGlow*(pow(s,5.)*.30*(1.-y)+pow(s,42.)*.5);
    float gr=smoothstep(.0,-.12,d.y);c=mix(c,uHor*vec3(.34,.33,.30),gr);
    if(uNight>.01&&d.y>0.){vec3 g=d*210.;vec3 id=floor(g);float r=h3(id);float st=step(.9965,r)*smoothstep(.55,.05,length(fract(g)-.5));c+=uDisc*uNight*st*(.6+1.6*h3(id+3.))*mix(vec3(.8,.88,1.),vec3(1.,.9,.75),h3(id+9.))*smoothstep(.02,.25,d.y);float mw=exp(-pow(dot(d,normalize(vec3(.5,.45,-.6)))*3.6,2.));c+=uNight*mw*vec3(.018,.022,.036)*(.4+texture2D(uNoise,d.xz*1.4).r*1.4);
      float mo=dot(d,uMoon);float disc=smoothstep(.99972,.99984,mo);float cr=texture2D(uNoise,d.xy*22.).r;c+=uNight*(disc*uDisc*vec3(2.6,2.45,2.1)*(.62+.5*cr)+pow(max(mo,0.),900.)*.35+pow(max(mo,0.),40.)*.035);}
    c+=uDisc*uGlow*smoothstep(.99955,.99985,dot(d,uSun))*9.;
    if(d.y>.015){vec2 p=d.xz/(d.y+.16)*.075+vec2(uTime*.0009,uTime*.0003);float n=cl(p);float k=smoothstep(1.-uCov,1.-uCov+.26,n)*smoothstep(.015,.16,d.y);float li=clamp((n-cl(p+uSun.xz*.018))*5.+.55,0.,1.);vec3 cc=mix(uCloudD,uCloudC,li)+uGlow*pow(s,8.)*.35;c=mix(c,cc,k*.88);}
    gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }`});const g=new THREE.SphereGeometry(100,48,32);const mesh=new THREE.Mesh(g,m);mesh.frustumCulled=false;mesh.renderOrder=-10;return{mesh,u}}
// ---------- 水面（平面反射＋波紋） ----------
export function makeWater(nm,size,w,h){const sh={name:'Moat',uniforms:{color:{value:null},tDiffuse:{value:null},textureMatrix:{value:null},tN:{value:nm},uTime:{value:0},uDeep:{value:new THREE.Color(.03,.05,.035)},uSun:{value:new THREE.Vector3(0,1,0)},uSunC:{value:new THREE.Color()},uHor:{value:new THREE.Color()},uFog:{value:.0006},uAmp:{value:1}},
    vertexShader:`uniform mat4 textureMatrix;varying vec4 vU;varying vec3 vW;void main(){vU=textureMatrix*vec4(position,1.);vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader:`uniform sampler2D tDiffuse,tN;uniform vec3 uDeep,uSun,uSunC,uHor;uniform float uTime,uFog,uAmp;varying vec4 vU;varying vec3 vW;void main(){vec2 p=vW.xz;float t=uTime;vec3 a=texture2D(tN,p*.055+vec2(t*.010,t*.006)).xyz*2.-1.,b=texture2D(tN,p*.021-vec2(t*.004,-t*.007)).xyz*2.-1.,c=texture2D(tN,p*.19+vec2(-t*.02,t*.016)).xyz*2.-1.;
      vec3 V=cameraPosition-vW;float D=length(V);V/=D;float k=uAmp/(1.+D*.012);vec3 n=normalize(vec3((a.x+b.x*.8+c.x*.5)*.075*k,1.,(a.y+b.y*.8+c.y*.5)*.075*k));vec2 uv=vU.xy/vU.w;uv+=vec2(n.x*.32,n.z*.85)*(.35+.65*clamp(V.y*3.,0.,1.));vec3 r=texture2D(tDiffuse,uv).rgb*.62+texture2D(tDiffuse,uv+vec2(0.,.004)).rgb*.19+texture2D(tDiffuse,uv-vec2(0.,.004)).rgb*.19;
      float F=.045+.955*pow(1.-max(dot(n,V),0.),4.2);F=clamp(F*1.25+.06,0.,1.);vec3 c0=mix(uDeep*(.8+.4*a.z),r,F);vec3 H=normalize(V+uSun);c0+=uSunC*pow(max(dot(n,H),0.),420.)*1.6;float f=1.-exp(-uFog*uFog*D*D);gl_FragColor=vec4(mix(c0,uHor,f),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }`};
  const m=new Reflector(new THREE.PlaneGeometry(size,size),{textureWidth:w,textureHeight:h,shader:sh,clipBias:.002,multisample:0});m.rotation.x=-Math.PI/2;m.position.set(26,YW,-14);return m}
export function buildSwans(mats){const G=new THREE.Group();for(const [x,z,r,s] of[[-30,20,.4,1],[-33,22.5,.9,.95],[-8,36,2.2,1.05]]){const b=new Bag();b.tube('white',[...Array(9)].map((_,i)=>{const t=i/8;return[-.62+1.25*t,.12+.10*Math.sin(t*3)+.16*(t<.2?1-t*5:0),0]}),t=>.02+.27*Math.sin(Math.pow(t,.8)*3.14),10);b.tube('white',[[.5,.15,0],[.68,.42,0],[.60,.70,0],[.62,.92,0],[.76,1.0,0],[.88,.94,0]],t=>.075-.02*t,8);b.beam('gold',[.87,.945,0],[1.03,.89,0],.05,.045);for(const q of[-1,1])b.tube('white',[[-.55,.34,q*.10],[-.1,.34,q*.2],[.34,.24,q*.17]],t=>.03+.11*Math.sin(t*3.14),7);const g=b.build(mats);g.position.set(x,YW+.02,z);g.rotation.y=r;g.scale.setScalar(s);g.userData={x,z,r,p:rnd()*6};G.add(g)}return G}
// ---------- 花瓣／螢火／落葉／雪 ----------
export function makeParticles(n){const g=new THREE.BufferGeometry(),p=new Float32Array(n*3),s=new Float32Array(n);for(let i=0;i<n;i++){p[i*3]=rnd()*80;p[i*3+1]=rnd()*44;p[i*3+2]=rnd()*80;s[i]=rnd()}g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('s',new THREE.BufferAttribute(s,1));
  const u={uTime:{value:0},uKind:{value:0},uC:{value:new THREE.Color(1,1,1)},uC2:{value:new THREE.Color(1,1,1)},uP:{value:900},uA:{value:1},uIn:{value:0}};
  const m=new THREE.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,vertexShader:`attribute float s;uniform float uTime,uKind,uP;varying float vS,vR,vF;void main(){vec3 q=position;float t=uTime;float sp=uKind<.5?1.1:uKind<1.5?0.:uKind<2.5?1.4:1.7;q.y-=t*sp*(.7+.6*s);q.x+=t*(uKind<1.5?.7:.9)*(uKind>.5&&uKind<1.5?.1:1.)+sin(t*.9+s*40.)*1.1;q.z+=cos(t*.7+s*60.)*1.0;vec3 B=vec3(80.,44.,80.);if(uKind>.5&&uKind<1.5)B.y=7.;vec3 o=cameraPosition-vec3(40.,uKind>.5&&uKind<1.5?cameraPosition.y+1.6:16.,40.);q=mod(q-o,B)+o;vS=s;vR=t*(1.+2.*s)+s*20.;vec4 mv=viewMatrix*vec4(q,1.);gl_Position=projectionMatrix*mv;float z=uKind<.5?.13:uKind<1.5?.16:uKind<2.5?.19:.085;gl_PointSize=clamp(uP*z*(.7+.6*s)/-mv.z,1.,uP*.013);vF=smoothstep(4.,11.,-mv.z)*smoothstep(70.,35.,-mv.z);
    if(abs(q.x-5.)<18.&&abs(q.z+4.)<14.&&q.y>2.&&q.y<33.)vF=0.;if(q.y<-1.9)vF=0.;}`,
    fragmentShader:`uniform vec3 uC,uC2;uniform float uKind,uA,uTime;varying float vS,vR,vF;void main(){vec2 p=gl_PointCoord-.5;float c=cos(vR),s=sin(vR);vec2 q=mat2(c,-s,s,c)*p;float a;vec3 col=mix(uC,uC2,vS);if(uKind<.5||(uKind>1.5&&uKind<2.5)){q.y*=1.5+.9*sin(vR*1.7);a=smoothstep(.45,.38,length(q));}else if(uKind<1.5){float g=.5+.5*sin(uTime*1.6+vS*50.);a=exp(-dot(p,p)*26.)*g*g;col*=3.;}else a=smoothstep(.5,.12,length(p))*.9;a*=vF*uA;if(a<.02)discard;gl_FragColor=vec4(col,a);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }`});const o=new THREE.Points(g,m);o.frustumCulled=false;return{o,u}}
