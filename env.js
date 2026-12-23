// 真實世界的時間與光：太陽／月亮位置（天文近似式）、大氣瑞利／米氏散射與臭氧吸收
import * as THREE from 'three';
const RAD=Math.PI/180,LAT=36.2387*RAD,LON=137.9689;
const nrm=a=>((a%360)+360)%360;
function altaz(ra,dec,jd){const gmst=nrm(280.46061837+360.98564736629*(jd-2451545)),H=(gmst+LON-ra)*RAD,d=dec*RAD,sa=Math.sin(LAT)*Math.sin(d)+Math.cos(LAT)*Math.cos(d)*Math.cos(H),al=Math.asin(sa),az=Math.atan2(-Math.cos(d)*Math.sin(H),Math.sin(d)*Math.cos(LAT)-Math.cos(d)*Math.cos(H)*Math.sin(LAT));return{al,az,v:new THREE.Vector3(Math.sin(az)*Math.cos(al),Math.sin(al),-Math.cos(az)*Math.cos(al))}}
export function sky(ms){const jd=ms/864e5+2440587.5,n=jd-2451545,e=(23.439-4e-7*n)*RAD;
  const g=nrm(357.528+.9856003*n)*RAD,L=nrm(280.460+.9856474*n),ls=(L+1.915*Math.sin(g)+.020*Math.sin(2*g))*RAD;const sun=altaz(Math.atan2(Math.cos(e)*Math.sin(ls),Math.cos(ls))/RAD,Math.asin(Math.sin(e)*Math.sin(ls))/RAD,jd);
  const l0=nrm(218.316+13.176396*n),M=nrm(134.963+13.064993*n)*RAD,F=nrm(93.272+13.229350*n)*RAD,D=nrm(297.850+12.190749*n)*RAD;
  const lm=(l0+6.289*Math.sin(M)-1.274*Math.sin(M-2*D)+.658*Math.sin(2*D)-.186*Math.sin(g)-.114*Math.sin(2*F))*RAD,bm=(5.128*Math.sin(F)+.281*Math.sin(M+F)-.278*Math.sin(F-2*D))*RAD;
  const moon=altaz(Math.atan2(Math.sin(lm)*Math.cos(e)-Math.tan(bm)*Math.sin(e),Math.cos(lm))/RAD,Math.asin(Math.sin(bm)*Math.cos(e)+Math.cos(bm)*Math.sin(e)*Math.sin(lm))/RAD,jd);
  const ph=(1-Math.cos(lm-ls)*Math.cos(bm))/2;return{sun:sun.v,sunAlt:sun.al/RAD,moon:moon.v,moonAlt:moon.al/RAD,phase:ph}}
export function riseSet(ms0){ // ms0：日本當地 0 時；回傳小時
  let r=6,s=18,p=sky(ms0).sunAlt;for(let h=.1;h<=24;h+=.1){const a=sky(ms0+h*36e5).sunAlt;if(p<-.5&&a>=-.5)r=h;if(p>=-.5&&a<-.5)s=h;p=a}return[r,s]}
// ---------- 大氣 ----------
const R=6371e3,RT=6461e3,H0=R+600,bR=[5.8e-6,13.5e-6,33.1e-6],bO=[.65e-6,1.88e-6,.085e-6];
const den=h=>[Math.exp(-h/8000),Math.exp(-h/1200),Math.max(0,1-Math.abs(h-25000)/15000)];
function depth(r,mu,n){ // 往太陽方向的光學厚度；被地球擋住回傳 null
  const b=r*mu,d=b*b-r*r+R*R;if(mu<0&&d>0)return null;const T=-b+Math.sqrt(Math.max(0,b*b-r*r+RT*RT)),o=[0,0,0];let a=0;for(let i=0;i<n;i++){const t1=T*((i+1)/n)**2,t=(a+t1)/2,ds=t1-a;a=t1;const h=Math.sqrt(Math.max(1,r*r+t*t+2*r*t*mu))-R,q=den(Math.max(0,h));o[0]+=q[0]*ds;o[1]+=q[1]*ds;o[2]+=q[2]*ds}return o}
const trans=(o,bm)=>[0,1,2].map(i=>Math.exp(-(bR[i]*o[0]+bm*1.1*o[1]+bO[i]*o[2])));
export const sunTrans=(alt,bm)=>{const o=depth(H0,Math.sin(Math.max(alt,-.8)*RAD),16);return o?trans(o,bm):[0,0,0]};
export function scatter(el,az,sa,bm){ // el 仰角、az 與太陽的方位差、sa 太陽高度（弧度）→ [瑞利rgb, 米氏rgb]
  const ce=Math.cos(el),d=[ce*Math.cos(az),Math.sin(el),ce*Math.sin(az)],s=[Math.cos(sa),Math.sin(sa),0],mu=d[1],b=H0*mu,T=-b+Math.sqrt(b*b-H0*H0+RT*RT),N=16,o=[0,0,0],Ry=[0,0,0],Mi=[0,0,0];let a=0;
  for(let i=0;i<N;i++){const t1=T*((i+1)/N)**2.2,t=(a+t1)/2,ds=t1-a;a=t1;const x=d[0]*t,y=H0+d[1]*t,z=d[2]*t,r=Math.sqrt(x*x+y*y+z*z),q=den(Math.max(0,r-R));o[0]+=q[0]*ds*.5;o[1]+=q[1]*ds*.5;o[2]+=q[2]*ds*.5;const m=(x*s[0]+y*s[1])/r,l=depth(r,m,5),ms=.035*Math.max(0,Math.min(1,(sa/RAD+7)/14));
    const tv=trans(o,bm),tl=l?trans(l,bm):[0,0,0];for(let k=0;k<3;k++){Ry[k]+=(tl[k]+ms*3.2)*tv[k]*bR[k]*q[0]*ds;Mi[k]+=tl[k]*tv[k]*bm*q[1]*ds}o[0]+=q[0]*ds*.5;o[1]+=q[1]*ds*.5;o[2]+=q[2]*ds*.5}
  return[Ry,Mi]}
export const phR=c=>.0597*(1+c*c),phM=c=>{const g=.78;return .0796*(1-g*g)/Math.pow(Math.max(1e-3,1+g*g-2*g*c),1.5)};
const LU=40,LV=36;
export function makeLUT(){const mk=()=>{const t=new THREE.DataTexture(new Uint16Array(LU*LV*4),LU,LV,THREE.RGBAFormat,THREE.HalfFloatType);t.minFilter=t.magFilter=THREE.LinearFilter;t.generateMipmaps=false;return t};return[mk(),mk()]}
export function fillLUT(L,alt,bm,gain){const hf=THREE.DataUtils.toHalfFloat,sa=Math.max(-18,alt)*RAD;for(let j=0;j<LV;j++){const v=j/(LV-1),el=v*v*Math.PI/2+.002;for(let i=0;i<LU;i++){const [r,m]=scatter(el,i/(LU-1)*Math.PI,sa,bm),q=(j*LU+i)*4;for(let k=0;k<3;k++){L[0].image.data[q+k]=hf(Math.min(200,r[k]*gain));L[1].image.data[q+k]=hf(Math.min(200,m[k]*gain))}L[0].image.data[q+3]=L[1].image.data[q+3]=15360}}L[0].needsUpdate=L[1].needsUpdate=true}
