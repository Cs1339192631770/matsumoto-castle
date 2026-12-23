// 幾何工具：把面片依材質收集起來，最後合併成少量網格
import * as THREE from 'three';
export const SC={stone:[10.5,10.5],quoin:[1.7,1.7],oni:[1.5,1.5],board:[1.8,1.2],plaster:[4,4],plasterIn:[4,4],tile:[2.4,2.52],floor:[4,4],timber:[1.2,1.2],red:[2,2],dark:[2,2],metal:[1,1],blind:[1,.5],gravel:[3,3],white:[2,2],lamp:[1,1],glass:[1,1],gold:[1,1]};
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const len=a=>Math.hypot(a[0],a[1],a[2]),nor=a=>{const l=len(a)||1;return[a[0]/l,a[1]/l,a[2]/l]};
export {sub,add,cross,dot,len,nor};
let nb=0;/* 每根材料的尺寸差幾公釐，交接處就不會有兩個面疊在同一平面而閃爍 */
let seed=5;export const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
export class Bag{
  constructor(){this.m={}}
  g(k){return this.m[k]||(this.m[k]={p:[],n:[],u:[],c:[],i:[]})}
  // 四邊形，want 為希望的法線方向；col 可為單一明度或四個角的明度（假環境遮蔽）
  quad(k,a,b,c,d,want,col=1,uvo=null){
    const g=this.g(k),s=SC[k]||[1,1];let n=nor(cross(sub(b,a),sub(d,a)));const fl=want&&dot(n,want)<0;if(fl)n=n.map(v=>-v);
    let U=Math.abs(n[1])>.96?[1,0,0]:nor(cross([0,1,0],n)),W=cross(n,U);const o=g.p.length/3,cs=Array.isArray(col)?col:[col,col,col,col];
    [a,b,c,d].forEach((q,j)=>{g.p.push(...q);g.n.push(...n);let uu=dot(q,U)/s[0],vv=dot(q,W)/s[1];if(uvo){uu+=uvo[0];vv+=uvo[1]}g.u.push(uu,vv);g.c.push(cs[j],cs[j],cs[j])});
    fl?g.i.push(o,o+2,o+1,o,o+3,o+2):g.i.push(o,o+1,o+2,o,o+2,o+3);
  }
  // 參數曲面
  grid(k,nu,nv,fn,want,uv,col){
    const g=this.g(k),o=g.p.length/3,s=SC[k]||[1,1],P=[];
    for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)P.push(fn(i/nu,j/nv));
    const at=(i,j)=>P[j*(nu+1)+i];let flip=0;
    for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
      let n=cross(sub(at(Math.min(nu,i+1),j),at(Math.max(0,i-1),j)),sub(at(i,Math.min(nv,j+1)),at(i,Math.max(0,j-1))));
      if(len(n)<1e-9)n=want.slice();n=nor(n);if(dot(n,want)<0)n=n.map(v=>-v);
      const q=at(i,j),t=uv?uv(i/nu,j/nv,q):[0,0],c=col?col(i/nu,j/nv):1;g.p.push(...q);g.n.push(...n);g.u.push(t[0]/s[0],t[1]/s[1]);g.c.push(c,c,c)}
    const m=cross(sub(at(1,0),at(0,0)),sub(at(0,1),at(0,0)));const mm=len(m)<1e-9?cross(sub(at(nu,nv),at(nu-1,nv)),sub(at(nu,nv),at(nu,nv-1))):m;flip=dot(mm,want)<0;
    for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=o+j*(nu+1)+i,b=a+1,c=a+nu+1,d=c+1;flip?g.i.push(a,c,b,b,c,d):g.i.push(a,b,c,b,d,c)}
  }
  // 兩點之間的方料；木紋沿長邊
  beam(k,a,b,w,h,o={}){
    const D=sub(b,a),L=len(D),d=nor(D),jt=(Math.abs(d[1])>.7?1:Math.abs(d[0])>.7?0:2)*.009+((++nb*.6180339)%1)*.003;w+=jt;h+=jt;const je=jt*.35/Math.max(L,.05);let s=Math.abs(d[1])>.99?(o.side||[1,0,0]):nor(cross(d,o.up||[0,1,0]));const t=nor(cross(s,d)),g=this.g(k),sc=SC[k]||[1,1],r=[rnd(),rnd()];
    const c=(e,x,y)=>add(add(add(a,d,(e+(e?je:-je))*L),s,x*w/2),t,y*h/2),cl=o.col??1;
    const f=(p,n,wd,lg)=>{const q=g.p.length/3;p.forEach((v,j)=>{g.p.push(...v);g.n.push(...n);const x=(j==1||j==2)?wd:0,y=j>1?lg:0;g.u.push(x/sc[0]+r[0],y/sc[1]+r[1]);g.c.push(cl,cl,cl)});const m=cross(sub(p[1],p[0]),sub(p[3],p[0]));dot(m,n)<0?g.i.push(q,q+2,q+1,q,q+3,q+2):g.i.push(q,q+1,q+2,q,q+2,q+3)};
    const N=v=>v.map(x=>-x);
    f([c(0,-1,1),c(0,1,1),c(1,1,1),c(1,-1,1)],t,w,L);f([c(0,-1,-1),c(0,1,-1),c(1,1,-1),c(1,-1,-1)],N(t),w,L);
    f([c(0,1,-1),c(0,1,1),c(1,1,1),c(1,1,-1)],s,h,L);f([c(0,-1,-1),c(0,-1,1),c(1,-1,1),c(1,-1,-1)],N(s),h,L);
    if(!o.open){f([c(0,-1,-1),c(0,1,-1),c(0,1,1),c(0,-1,1)],N(d),w,h);f([c(1,-1,-1),c(1,1,-1),c(1,1,1),c(1,-1,1)],d,w,h)}
  }
  box(k,x,y,z,sx,sy,sz,col=1){ // 中心與尺寸
    const m=Math.max(sx,sy,sz);
    if(m===sy)this.beam(k,[x,y-sy/2,z],[x,y+sy/2,z],sx,sz,{col});
    else if(m===sx)this.beam(k,[x-sx/2,y,z],[x+sx/2,y,z],sz,sy,{col});
    else this.beam(k,[x,y,z-sz/2],[x,y,z+sz/2],sx,sy,{col});
  }
  tube(k,pts,rad,seg=6,col=1){ // 沿折線的圓管
    const g=this.g(k),o=g.p.length/3;let L=0;
    pts.forEach((p,i)=>{const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],d=nor(sub(b,a)),s=nor(cross(d,Math.abs(d[1])>.9?[1,0,0]:[0,1,0])),t=cross(s,d),r=typeof rad==='function'?rad(i/(pts.length-1)):rad;if(i)L+=len(sub(p,pts[i-1]));
      for(let j=0;j<=seg;j++){const A=j/seg*6.28318,n=add(s.map(v=>v*Math.cos(A)),t,Math.sin(A));g.p.push(...add(p,n,r));g.n.push(...n);g.u.push(j/seg*2,L);g.c.push(col,col,col)}});
    for(let i=0;i<pts.length-1;i++)for(let j=0;j<seg;j++){const a=o+i*(seg+1)+j,b=a+1,c=a+seg+1,d=c+1;g.i.push(a,c,b,b,c,d)}
  }
  plate(k,c,u,o,pts,th,col=1){ // 平板輪廓（懸魚等），c 中心，u 橫向，o 朝外
    const g=this.g(k),q=g.p.length/3,P=(p,f)=>add(add([c[0],c[1]+p[1],c[2]],u,p[0]),o,f);
    g.p.push(...P([0,0],th));g.n.push(...o);g.u.push(0,0);g.c.push(col,col,col);
    pts.forEach(p=>{g.p.push(...P(p,th));g.n.push(...o);g.u.push(p[0],p[1]);g.c.push(col,col,col)});
    const m=cross(sub(P(pts[0],0),c),sub(P(pts[1],0),c)),fl=dot(m,o)<0,N=pts.length;for(let i=0;i<N;i++){const a=q+1+i,b=q+1+(i+1)%N;fl?g.i.push(q,b,a):g.i.push(q,a,b)}
    {const q2=g.p.length/3;g.p.push(...P([0,0],0));g.n.push(...o.map(v=>-v));g.u.push(0,0);g.c.push(col*.8,col*.8,col*.8);pts.forEach(p=>{g.p.push(...P(p,0));g.n.push(...o.map(v=>-v));g.u.push(p[0],p[1]);g.c.push(col*.8,col*.8,col*.8)});for(let i=0;i<N;i++){const a=q2+1+i,b=q2+1+(i+1)%N;fl?g.i.push(q2,a,b):g.i.push(q2,b,a)}}
    for(let i=0;i<N;i++){const a=pts[i],b=pts[(i+1)%N],mid=[(a[0]+b[0])/2,(a[1]+b[1])/2];this.quad(k,P(a,0),P(b,0),P(b,th),P(a,th),add([0,mid[1],0],u,mid[0]),col*.8)}
  }
  build(mats,o={}){
    const G=new THREE.Group();
    for(const k in this.m){const g=this.m[k];if(!g.i.length)continue;const b=new THREE.BufferGeometry();
      b.setAttribute('position',new THREE.Float32BufferAttribute(g.p,3));b.setAttribute('normal',new THREE.Float32BufferAttribute(g.n,3));b.setAttribute('uv',new THREE.Float32BufferAttribute(g.u,2));b.setAttribute('color',new THREE.Float32BufferAttribute(g.c,3));b.setIndex(g.i);
      const m=new THREE.Mesh(b,mats[k]);m.name=k;m.castShadow=o.cast!==false&&k!=='glass'&&k!=='cap'&&k!=='rib';m.receiveShadow=true;G.add(m)}
    this.m={};return G;
  }
}
