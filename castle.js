// 松本城天守群：依照片比例與公開尺寸重建（單位：公尺；x 東、z 南、y 上；石垣頂為 0）
import {Bag,add,nor,cross,sub,rnd} from './geo.js?v=10';
export const YB=4.6,YW=-1.9;                       // 石垣頂、水面（相對本丸地面）
const prof=q=>.62*q+.38*q*q;
const SIDE={S:{u:[1,0,0],o:[0,0,1]},N:{u:[-1,0,0],o:[0,0,-1]},E:{u:[0,0,-1],o:[1,0,0]},W:{u:[0,0,1],o:[-1,0,0]}};
const fr=(s,cx,cz)=>({...SIDE[s],s,c:[cx,0,cz],P(e,m,y){return[this.c[0]+this.u[0]*e+this.o[0]*m,y,this.c[2]+this.u[2]*e+this.o[2]*m]}});
export const FL=[{y:.35,x:8,z:8.9},{y:4.55,x:7.6,z:8.5},{y:7.95,x:5.9,z:6.8},{y:10.25,x:5.9,z:6.8},{y:13.95,x:4.8,z:5.7},{y:17.95,x:3.9,z:4.8}];
export const ST=[[-5.1,-3.2],[3.5,2.6],[-3.3,-2.6],[2.4,-1.4],[-1.5,1.3]]; // 各層往上的樓梯洞中心
const HX=.75,HZ=1.55;
const GEGYO=[[0,.42],[.13,.36],[.17,.2],[.33,.22],[.42,.08],[.36,-.08],[.22,-.1],[.24,-.24],[.12,-.34],[0,-.5]];const GG=[...GEGYO,...GEGYO.slice(1,-1).reverse().map(p=>[-p[0],p[1]])];

const ONI=[[-.55,-.66],[-1.12,-.62],[-1.3,-.3],[-1.02,-.1],[-.92,.32],[-.66,.72],[-.3,.94],[0,1.04],[.3,.94],[.66,.72],[.92,.32],[1.02,-.1],[1.3,-.3],[1.12,-.62],[.55,-.66],[.3,-.42],[-.3,-.42]],CIR=[...Array(14)].map((_,i)=>[Math.cos(i/14*6.2832),Math.sin(i/14*6.2832)]);
export function buildCastle(){
  const ext=new Bag(),base=new Bag(),base2=new Bag(),found=new Bag(),inn=[0,1,2,3,4,5].map(()=>new Bag()),oth=new Bag(),tsu=new Bag(),eaves=[];
  // ---------- 屋頂 ----------
  function ribs(F,M,yAt,list,r=.1){ // 丸瓦
    for(const [key,S] of[['rib',7],['ribL',4]]){const g=ext.g(key),Z=S+1;for(const [e,k0,k1] of list){if(k1-k0<.18)continue;const n=Math.max(2,Math.round((k1-k0)/.75)),o=g.p.length/3,sh=.62+.3*(Math.abs(Math.sin(e*91.7+k1*37.3+M*5.1)*4375.85)%1);
      for(let i=0;i<=n;i++){const k=k0+(k1-k0)*i/n,y=yAt(e,k),y2=yAt(e,k+.05),sl=(y2-y)/.05,c=1/Math.hypot(1,sl),N=[F.o[0]*sl*c,c,F.o[2]*sl*c],p=F.P(e,M-k,y);
        for(let j=0;j<=S;j++){const A=j/S*Math.PI,a=Math.cos(A),b=Math.sin(A),d=[F.u[0]*a+N[0]*b,N[1]*b,F.u[2]*a+N[2]*b];g.p.push(p[0]+d[0]*r,p[1]+d[1]*r,p[2]+d[2]*r);g.n.push(...d);g.u.push(j*.08/S,k/c/2.52);g.c.push(sh,sh,sh)}}
      for(let i=0;i<n;i++)for(let j=0;j<S;j++){const a=o+i*Z+j,b=a+1,c=a+Z,d=c+1;const t=cross(sub(g.p.slice(b*3,b*3+3),g.p.slice(a*3,a*3+3)),sub(g.p.slice(c*3,c*3+3),g.p.slice(a*3,a*3+3))),nn=g.n.slice(a*3,a*3+3);(t[0]*nn[0]+t[1]*nn[1]+t[2]*nn[2])<0?g.i.push(a,c,b,b,c,d):g.i.push(a,b,c,b,d,c)}
      if(k0===0&&S==7){const g=ext.g('tile'),q=g.p.length/3,p=F.P(e,M+.03,yAt(e,0)-.005);g.p.push(...p);g.n.push(...F.o);g.u.push(0,0);g.c.push(.95,.95,.95);for(let j=0;j<=12;j++){const A=j/12*6.2832;g.p.push(p[0]+F.u[0]*Math.cos(A)*.098,p[1]+Math.sin(A)*.098,p[2]+F.u[2]*Math.cos(A)*.098);g.n.push(...F.o);g.u.push(.1,.1);g.c.push(.55,.55,.55)}
        for(let j=0;j<12;j++)g.i.push(q,q+1+j,q+2+j)}}}}
  function ridge(pts,w=.22,h=.24,oni=1,k='tile'){const nl=Math.max(3,Math.round(h/.07)),lh=h/nl; // 熨斗瓦一層層疊起，最上面蓋圓瓦
    for(let i=0;i<pts.length-1;i++)for(let j=0;j<nl;j++){const y=-h/2+lh*(j+.5),f=.94-.16*(j/(nl-1));ext.beam(k,add(pts[i],[0,y-lh*.18,0]),add(pts[i+1],[0,y-lh*.18,0]),w*f*.84,lh*.5,{col:.34,open:i>0});ext.beam(k,add(pts[i],[0,y+lh*.2,0]),add(pts[i+1],[0,y+lh*.2,0]),w*f*1.06,lh*.5,{col:.66+.1*rnd(),open:i>0})}
    ext.tube(k,pts.map(p=>add(p,[0,h/2+.02,0])),w*.34,8,.8);
    if(oni){const a=pts[0],d=nor(sub(a,pts[1])),o=nor([d[0],0,d[2]]),u=[-o[2],0,o[0]],q=w*.92,v=h*.62+.11,e=add(a,o,.03),c=[e[0],e[1]+h*.18,e[2]],sc=p=>[p[0]*q,p[1]*v];
      ext.plate('oni',c,u,o,ONI.map(sc),.09);ext.plate('oni',add(c,o,.09),u,o,ONI.map(p=>[p[0]*q*.74,p[1]*v*.74]),.035,.86);ext.plate('oni',add(c,o,.125),u,o,CIR.map(p=>[p[0]*q*.40,p[1]*q*.40+v*.1]),.035,1.25);
      const t0=[c[0],c[1]+v*.92,c[2]],t1=add(add(t0,o,.16),[0,.03,0]),t2=add(add(t0,o,.34),[0,.12,0]),r=w*.27;ext.tube('oni',[add(t0,o,-.12),t1,t2],r,10,.9);ext.plate('oni',add(t2,o,-.01),u,o,CIR.map(p=>[p[0]*r*1.18,p[1]*r*1.18]),.03,1.15)}}
  // 一面屋坡：L 半長、M 中心到簷口、K 坡深、half(k) 坡面在深度 k 的半長
  function slope(F,L,M,K,yf,o){
    const lf=o.lift??.42,dl=o.dl??K,ov=o.ov??1.5,yAt=(e,k)=>yf(k)+(o.flat&&e*o.flat>0?0:lf)*Math.exp(-Math.max(0,L-Math.abs(e))/1.15)*Math.max(0,1-k/dl)**1.2;
    const E=(t,h)=>{const s=Math.sign(t),a=Math.abs(t);return s*h*(1-(1-a)**1.7)};
    for(const [k0,k1,hf] of o.seg){const f=(u,v)=>{const k=k0+(k1-k0)*v,e=E(u*2-1,hf(k));return F.P(e,M-k,yAt(e,k))};
      ext.grid('tile',22,Math.max(3,Math.round((k1-k0)/.5)),f,[F.o[0]*.4,1,F.o[2]*.4],(u,v,q)=>{const k=k0+(k1-k0)*v,e=E(u*2-1,hf(k));return[e,k*1.18]},(u,v)=>.58+.14*v);
      const n=Math.max(4,Math.round((k1-k0)/.4)),uv=(u,v)=>{const k=k0+(k1-k0)*v;return[(E(u*2-1,hf(k))+L-.12)/.3,k]};ext.grid('cap',36,n,(u,v)=>{const k=k0+(k1-k0)*v,e=E(u*2-1,hf(k));return F.P(e,M-k+(k0==0&&v==0?.05:0),yAt(e,k))},[F.o[0]*.4,1,F.o[2]*.4],uv,()=>1);
      if(k0==0)ext.grid('cap',36,1,(u,v)=>{const e=E(u*2-1,hf(0));return F.P(e,M+.05,yAt(e,0)-.04*(1-v))},F.o,uv,(u,v)=>v)}
    for(let e=-L+.12;e<L-.05;e+=.3)eaves.push(F.P(e,M+.05,yAt(e,0)-.1));
    const li=[];for(let e=-L+.12;e<L-.05;e+=.3){const r=o.rib(e);if(r)li.push([e,...r])}ribs(F,M,yAt,li);
    // 簷口：瓦唇、白灰泥封簷、天花與椽
    const band=(k,m,y0,y1,c)=>ext.grid(k,22,1,(u,v)=>{const e=E(u*2-1,L-(M-m)*.98);return F.P(e,m,yAt(e,0)+y0+(y1-y0)*v)},F.o,(u,v)=>[u*L*2,v],()=>c);
    band('tile',M,0,-.09,.6);band('plaster',M-.07,-.08,-.27,.92);
    ext.grid('plaster',22,2,(u,v)=>{const k=.07+(ov-.07)*v,e=E(u*2-1,L-k);return F.P(e,M-k,yAt(e,0)*(1-v)+yf(0)*v-.26+k*.27)},[F.o[0]*-.1,-1,F.o[2]*-.1],(u,v)=>[u*L*2,v*ov],(u,v)=>.80-.38*v);
    for(let e=-L+.35;e<L-.3;e+=.44){const k1=Math.min(ov,L-Math.abs(e));if(k1<.3)continue;const y=yAt(e,0);ext.beam('plaster',F.P(e,M-.1,y-.33+.03),F.P(e,M-k1,y*(1-k1/ov)+yf(0)*k1/ov-.33+k1*.27),.13,.15,{col:.78})}
    return yAt}
  const hipPts=(cx,cz,A,B,sx,sz,yf,K,lf=.42)=>[...Array(7)].map((_,i)=>{const k=K*i/6;return[cx+sx*(A-k),yf(k)+lf*Math.exp(-k/1.15)*Math.max(0,1-k/K)**1.2+.12,cz+sz*(B-k)]});
  // 腰簷：ax,az 外簷半寬；d 深；H 升高
  function skirt(cx,cz,ax,az,d,y0,H,o={}){const yf=k=>y0+H*prof(Math.min(1,k/d));
    for(const s of o.sides||'SNEW'){const F=fr(s,cx,cz),ns=s=='S'||s=='N',L=ns?ax:az,M=ns?az:ax;slope(F,L,M,d,yf,{ov:o.ov,flat:o.flatW&&{S:-1,N:1}[s],seg:[[0,d,k=>L-k]],rib:e=>[0,Math.min(d,L-Math.abs(e))]});ext.beam('plaster',F.P(-(L-d),M-d+.05,y0+H+.05),F.P(L-d,M-d+.05,y0+H+.05),.14,.2)}
    for(const sx of[-1,1])for(const sz of[-1,1])if(!o.skip?.includes((sz>0?'S':'N')+(sx>0?'E':'W')))ridge(hipPts(cx,cz,ax,az,sx,sz,yf,d))}
  function gableFace(F,m,W,yAtS,opt){ // 破風：博風板、木連格子、懸魚。yAtS(e) 為屋面高度
    const hp=opt.th||.34,n=26;
    for(const [dm,y0,y1,c] of[[.1,-.03,-.03-hp,1],[.03,-.03-hp,-.03-hp*1.45,.82]])ext.grid('white',n,1,(u,v)=>{const e=(u*2-1)*W;return F.P(e,m+dm,yAtS(e)+y0+(y1-y0)*v*(.72+.42*Math.abs(e)/W))},F.o,(u,v)=>[u*W*2,v],()=>c);
    ext.grid('white',n,1,(u,v)=>{const e=(u*2-1)*W;return F.P(e,m+.1-v*(opt.dep||.5),yAtS(e)-.03-hp*1.3)},[0,-1,0],(u,v)=>[u*W*2,v],(u,v)=>.75-.4*v);
    const w=W-.3,b=opt.yb,gm=m-(opt.dep||.5)+.12;
    ext.grid('board',n,1,(u,v)=>{const e=(u*2-1)*w;return F.P(e,gm,b+(Math.max(b,yAtS(e)-.2)-b)*v)},F.o,(u,v,q)=>[(u*2-1)*w,q[1]],()=>.55);
    if(!opt.nobars)for(let e=-w+.16;e<w;e+=.17){const t=yAtS(e)-.3;if(t-b>.15)ext.beam('dark',F.P(e,gm+.07,b),F.P(e,gm+.07,t),.075,.07,{side:F.u,open:1})}
    if(opt.sill!==0)ext.beam('dark',F.P(-w,gm+.08,b+.05),F.P(w,gm+.08,b+.05),.16,.16);
    const gs=opt.gs||1,q=F.P(0,m+.13,yAtS(0)-hp-.42*gs);ext.plate('white',q,F.u,F.o,GG.map(p=>[p[0]*gs,p[1]*gs]),.09);ext.plate('dark',add(q,F.o,.09),F.u,F.o,[...Array(6)].map((_,i)=>[.07*gs*Math.cos(i*1.047),.12*gs+.07*gs*Math.sin(i*1.047)]),.05)}
  function shachi(F,m,y){const p=[];for(let i=0;i<=9;i++){const t=i/9;p.push(F.P(0,m-.05-.42*Math.sin(t*2.4)+.36*t*t*1.5,y+.05+.98*t))}ext.tube('metal',p,t=>.27*(1-t*.80)*(t<.12?.8:1),8);
    const b=p[9];for(const s of[-1,1])ext.plate('metal',add(b,F.o,.0),F.o,F.u.map(v=>v*s),[[0,-.12],[.34,.12],[.44,.46],[.2,.3],[.06,.52],[-.06,.24]],.035);for(let i=2;i<8;i++)ext.beam('metal',p[i],add(add(p[i],F.o,-.26*(1-i*.08)),[0,.14,0]),.03,.12);ext.beam('metal',add(p[9],[0,.3,0]),add(p[9],[0,1.0,0]),.02,.02)}
  // 入母屋：ridge 沿 ax 軸（'z' 或 'x'）
  function irimoya(cx,cz,ax,az,y0,H,dh,axis,o={}){
    const A=axis=='z'?ax:az,B=axis=='z'?az:ax,yf=k=>y0+H*prof(Math.min(1,k/A)),g=.55,m=B-dh,ov=o.ov??1.5;
    for(const s of axis=='z'?'EW':'SN')slope(fr(s,cx,cz),B,A,A,yf,{ov,flat:o.noSide&&{S:-1,N:1}[s],dl:dh,seg:[[0,dh,k=>B-k],[dh,A,()=>m+g]],rib:e=>{const a=Math.abs(e);return a>m+g?[0,B-a]:a>m?(B-a<.3?null:[a>m+.1?0:0,A]):[0,A]}});
    for(const s of axis=='z'?'SN':'EW'){const F=fr(s,cx,cz);slope(F,A,B,dh,yf,{ov,dl:dh,seg:[[0,dh+.5,k=>A-Math.min(k,dh)]],rib:e=>[0,Math.min(dh+.4,A-Math.abs(e))]});
      const W=A-dh+.12;gableFace(F,m+g,W,e=>yf(A-Math.abs(e)),{yb:yf(dh)-.05,dep:.6,gs:o.gs||.9});
      for(const t of[-1,1])ridge([...Array(6)].map((_,i)=>{const k=dh*.92+(A-dh*.92)*i/5;return F.P(t*(A-k),m+g-.32,yf(k)+.15)}),.2,.22);
      const yr=yf(A);ridge([F.P(0,m+g+.06,yr+.3),F.P(0,0,yr+.24)],.34,.62);if(o.shachi)shachi(F,m+g-.25,yr+.6)}
    for(const sx of[-1,1])if(sx!=o.noSide)for(const sz of[-1,1])ridge(hipPts(cx,cz,ax,az,sx,sz,yf,dh));return yf}
  // 千鳥破風
  function chidori(F,e0,m,W,yb,H,back){const Y=e=>yb+H*prof(Math.max(0,1-Math.abs(e)/W)),G={...F,c:add(F.c,F.u,e0)},D=m-back;
    for(const s of[-1,1]){ext.grid('tile',10,3,(u,v)=>{const e=s*W*u;return G.P(e,m-D*v,Y(e))},[F.u[0]*s*.5,1,F.u[2]*s*.5],(u,v)=>[v*D,u*W*1.3],()=>.85);ext.grid('cap',12,4,(u,v)=>{const e=s*W*u;return G.P(e,m-D*v,Y(e))},[F.u[0]*s*.5,1,F.u[2]*s*.5],()=>[0,0],()=>1);
      const f={...G,u:F.o.map(v=>v),o:F.u.map(v=>v*s),P(e,mm,y){return G.P(s*mm,m-e,y)}};f.u=F.o.map(v=>-v);const li=[];for(let e=.42;e<D;e+=.3)li.push([e,0,W-.05]);
      ribs(f,W,(e,k)=>Y(W-k),li);ridge([...Array(6)].map((_,i)=>{const e=s*W*(.98-.96*i/5);return G.P(e,m-.14,Y(e)+.12)}),.2,.2)}
    gableFace(G,m,W,Y,{yb:yb+.06,dep:.55,gs:1.0,th:.36});ridge([G.P(0,m+.1,yb+H+.22),G.P(0,back,yb+H+.2)],.28,.42)}
  // 唐破風出格子
  function karahafu(F,e0,wall,dep,w,y0,yb,y1){const G={...F,c:add(F.c,F.u,e0)},W=w+.75,H=1.05,Y=e=>{const q=Math.min(1,Math.abs(e)/W);return y1+H*(.5+.5*Math.cos(Math.PI*Math.min(1,q*1.12)))+.16*q**5},m=wall+dep+.62;
    ext.grid('tile',28,3,(u,v)=>{const e=(u*2-1)*W;return G.P(e,m-(dep+.62)*v,Y(e))},[0,1,0],(u,v)=>[u*W*2,v*dep],()=>.85);ext.grid('cap',28,3,(u,v)=>{const e=(u*2-1)*W;return G.P(e,m-(dep+.62)*v,Y(e))},[0,1,0],()=>[0,0],()=>.8);
    ribs(G,m,(e)=>Y(e)+.0,[...Array(Math.floor(W*2/.3))].map((_,i)=>[-W+.15+i*.3,0,dep+.6]));
    gableFace(G,m,W,Y,{yb:y1-.35,dep:.62,gs:.62,th:.3,nobars:1,sill:0});ext.grid('plaster',28,1,(u,v)=>{const e=(u*2-1)*w;return G.P(e,wall+dep+.02,y1-.5+(Y(e)-.3-y1+.5)*v)},F.o,(u,v)=>[u*w*2,v],()=>.86);
    for(let e=-.8;e<=.81;e+=.2)ext.beam('dark',G.P(e,wall+dep+.05,y1-.2),G.P(e,wall+dep+.05,y1+.38),.08,.05,{side:F.u});
    const b=(k,ya,yc,c)=>{ext.quad(k,G.P(-w,wall+dep,ya),G.P(w,wall+dep,ya),G.P(w,wall+dep,yc),G.P(-w,wall+dep,yc),F.o,c);for(const s of[-1,1])ext.quad(k,G.P(s*w,wall,ya),G.P(s*w,wall+dep,ya),G.P(s*w,wall+dep,yc),G.P(s*w,wall,yc),F.u.map(v=>v*s),c)};
    b('board',y0,yb,1);b('plaster',yb,y1+.1,.85);ridge([G.P(0,m+.06,y1+H+.16),G.P(0,wall,y1+H+.16)],.24,.3)}
  // ---------- 牆 ----------
  function wall(F,L,m,y0,yb,y1,ops=[],o={}){const t=.29,B=o.in||oth;
    const us=[...new Set([-L,L,...ops.flatMap(p=>[p.a,p.b])])].sort((a,b)=>a-b),ys=[...new Set([y0,yb,o.top||y1,...ops.flatMap(p=>[p.c,p.d])])].sort((a,b)=>a-b);
    const yt=y1;y1=o.top||y1;const ao=y=>1-.5*Math.max(0,Math.min(1,(y-(yt-1.15))/1.15))**1.4;
    for(let i=0;i<us.length-1;i++)for(let j=0;j<ys.length-1;j++){const a=us[i],b=us[i+1],c=ys[j],d=ys[j+1];if(b-a<1e-4||d-c<1e-4)continue;const mu=(a+b)/2,my=(c+d)/2;if(ops.some(p=>mu>p.a&&mu<p.b&&my>p.c&&my<p.d))continue;
      const bl=my<yb,mm=m+(bl?.07:0),a2=bl&&a<=-L+1e-6?a-.07:a,b2=bl&&b>=L-1e-6?b+.07:b;ext.quad(bl?'board':'plaster',F.P(a2,mm,c),F.P(b2,mm,c),F.P(b2,mm,d),F.P(a2,mm,d),F.o,[ao(c),ao(c),ao(d),ao(d)]);
      if(!o.solid)B.quad('plasterIn',F.P(a,m-t,c),F.P(b,m-t,c),F.P(b,m-t,d),F.P(a,m-t,d),F.o.map(v=>-v),.95)}
    if(yb-y0>.5)ext.beam('dark',F.P(L+.055,m+.055,y0),F.P(L+.055,m+.055,yb),.11,.11,{side:F.u,open:1});
    if(yb<y1){ext.beam('board',F.P(-L-.07,m+.05,yb+.05),F.P(L+.07,m+.05,yb+.05),.16,.12,{col:.9})}
    for(const p of ops){const k=p.c<yb?'dark':'plaster',e=m+(p.c<yb?.07:0),n=[[p.a,p.c,p.a,p.d,F.u],[p.b,p.c,p.b,p.d,F.u.map(v=>-v)],[p.a,p.c,p.b,p.c,[0,1,0]],[p.a,p.d,p.b,p.d,[0,-1,0]]];
      for(const [u0,v0,u1,v1,w] of n)ext.quad(k,F.P(u0,e,v0),F.P(u1,e,v1),F.P(u1,m-t,v1),F.P(u0,m-t,v0),w,.8);
      if(o.solid)ext.quad('dark',F.P(p.a,m-t,p.c),F.P(p.b,m-t,p.c),F.P(p.b,m-t,p.d),F.P(p.a,m-t,p.d),F.o,.12);
      if(p.k=='win'){const w=p.b-p.a,q=Math.max(3,Math.round(w/.21));for(let i=1;i<q;i++){const u=p.a+w*i/q;ext.beam(p.br?'timber':'dark',F.P(u,m-.1,p.c),F.P(u,m-.1,p.d),.1,.1,{side:F.u,open:1,col:p.br?.9:1})}
        if(p.aw){const l=Math.min(1.05,p.d-p.c);const T=F.P(0,0,0),f=(u,s)=>F.P(u,m+.1+l*.8*s,p.d+.04-l*.52*s);ext.quad('board',f(p.a,0),f(p.b,0),f(p.b,1),f(p.a,1),[0,1,0],.95);ext.quad('dark',f(p.a,0),f(p.b,0),f(p.b,1),f(p.a,1),[0,-1,0],.7);ext.beam('dark',f(p.a,1),f(p.b,1),.09,.09);const nb=Math.round(w/.28);for(let i=0;i<=nb;i++){const u=p.a+w*i/nb;ext.beam('dark',add(f(u,0),[0,.03,0]),add(f(u,1),[0,.03,0]),.05,.05,{open:1})}
          for(let u=p.a+.25;u<p.b;u+=1.15)ext.beam('timber',f(u,.92),F.P(u,m+.08,p.c+.04),.045,.045,{open:1})}}
      if(p.c<yb){const h=.045;for(const [a,b,c,d] of[[p.a-h,p.c-h,p.b+h,p.c-h],[p.a-h,p.d+h,p.b+h,p.d+h]])ext.beam('dark',F.P(a,m+.09,b),F.P(c,m+.09,d),.07,.09);for(const u of[p.a-h,p.b+h])ext.beam('dark',F.P(u,m+.09,p.c-h),F.P(u,m+.09,p.d+h),.09,.07,{side:F.u})}}}
  const loops=(L,y,wins,sp=1.18)=>{const r=[];let i=0;for(let e=-L+.75;e<L-.5;e+=sp,i++){const sq=i%3==1,w=sq?.12:.085,h=sq?.13:.27;if(!wins.some(p=>e+w>p.a-.25&&e-w<p.b+.25))r.push({a:e-w,b:e+w,c:y-h,d:y+h,k:'loop'})}return r};
  const win=(e,w,c,d,o={})=>({a:e-w/2,b:e+w/2,c,d,k:'win',...o});
  function ishi(F,m,e,w){const T=2.05,b=.12,f=(u,s)=>F.P(u,m+.12+.62*s,T-(T-b)*s);ext.quad('board',f(e-w/2,0),f(e+w/2,0),f(e+w/2,1),f(e-w/2,1),add(F.o,[0,.4,0]),1);for(const s of[-1,1]){const u=e+s*w/2,g=ext.g('dark'),q=g.p.length/3,n=F.u.map(v=>v*s);[f(u,0),f(u,1),F.P(u,m,b),F.P(u,m,T)].forEach(p=>{g.p.push(...p);g.n.push(...n);g.u.push(0,0);g.c.push(.8,.8,.8)});g.i.push(q,q+1,q+2,q,q+2,q+3,q,q+2,q+1,q,q+3,q+2)}
    for(let i=0;i<=6;i++){const u=e-w/2+w*i/6;ext.beam('dark',f(u,0),f(u,1),.06,.05,{open:1})}ext.beam('dark',f(e-w/2,1),f(e+w/2,1),.09,.09)}

  // ===== 大天守 =====
  const M=0,A=[8,7.6,0,5.9,4.8,3.9],Z=[8.9,8.5,0,6.8,5.7,4.8];
  const W1=[[0,0,2.2,4.2],[1,4.45,6.5,7.65],[3,9.1,11.35,12.55],[4,13.6,15.55,16.75],[5,17.6,19.5,20.65]];
  const WIN={1:{S:[win(-5.4,.95,2.6,3.35),win(-.6,.95,2.6,3.35),win(4.4,.95,2.6,3.35)],W:[win(-6,.95,2.6,3.35),win(0,.95,2.6,3.35),win(6,.95,2.6,3.35)],E:[win(-1.5,.95,2.6,3.35),win(4.6,.95,2.6,3.35)],N:[win(-5,.95,2.6,3.35)]},
    2:{S:[win(-.8,6.2,5.25,6.35,{aw:1,br:1})],W:[win(-2.8,2.6,5.25,6.35,{aw:1,br:1}),win(4.4,2.6,5.25,6.35,{aw:1,br:1})],E:[win(2,4.4,5.25,6.35,{aw:1,br:1})],N:[win(1.8,2.6,5.25,6.35,{aw:1,br:1})]},
    4:{S:[win(-4,1.6,10.75,11.95,{br:1})],W:[win(1.2,2.5,10.65,11.95,{br:1,aw:1})],E:[win(-1.2,2.5,10.65,11.95,{br:1,aw:1})],N:[win(4,1.6,10.75,11.95,{br:1})]},
    5:{S:[win(-3.7,.9,14.55,15.35),win(3.7,.9,14.55,15.35)],W:[win(-4.3,1,14.55,15.35),win(4.3,1,14.55,15.35)],E:[win(-4.3,1,14.55,15.35),win(4.3,1,14.55,15.35)],N:[win(-3.7,.9,14.55,15.35),win(3.7,.9,14.55,15.35)]},
    6:{S:[win(-.55,.8,18.5,19.35),win(.55,.8,18.5,19.35)],W:[win(-.55,.8,18.5,19.35),win(.55,.8,18.5,19.35)],E:[win(-.55,.8,18.5,19.35),win(.55,.8,18.5,19.35)],N:[win(-.55,.8,18.5,19.35),win(.55,.8,18.5,19.35)]}};
  for(const [i,y0,yb,y1] of W1)for(const s of'SNEW'){const F=fr(s,0,0),ns=s=='S'||s=='N',L=ns?A[i]:Z[i],m=ns?Z[i]:A[i],w=WIN[i+1][s];let lp=loops(L,{0:1.35,1:5.72,3:10.95,4:14.95,5:18.9}[i],w);if(i==0)lp=lp.filter(p=>!((s=='E'&&p.a<-1.5)||(s=='N'&&Math.abs(p.a-2.5)<3.2)));wall(F,L,m,y0,yb,y1,[...w,...lp],{in:inn[i],top:[4.58,7.97,0,12.9,17.1,21][i]})}
  // 三樓：藏在屋簷裡，沒有窗
  for(const s of'SNEW'){const F=fr(s,0,0),ns=s=='S'||s=='N',L=ns?5.9:6.8,m=ns?6.8:5.9;inn[2].quad('timber',F.P(-L,m-.28,7.9),F.P(L,m-.28,7.9),F.P(L,m-.28,10.1),F.P(-L,m-.28,10.1),F.o.map(v=>-v),.5);if(ns){inn[2].quad('lamp',F.P(-1.1,m-.31,8.6),F.P(1.1,m-.31,8.6),F.P(1.1,m-.31,9.5),F.P(-1.1,m-.31,9.5),F.o.map(v=>-v));for(let e=-1.1;e<=1.11;e+=.11)inn[2].beam('dark',F.P(e,m-.36,8.55),F.P(e,m-.36,9.55),.05,.05,{side:F.u})}}
  const ov=1.5;
  skirt(0,0,8+ov,8.9+ov,1.9,3.9,1.05);skirt(0,0,7.6+ov,8.5+ov,3.2,7.3,2.0);skirt(0,0,5.9+ov,6.8+ov,2.6,12.2,1.6);skirt(0,0,4.8+ov,5.7+ov,2.4,16.4,1.45);
  irimoya(0,0,3.9+ov,4.8+ov,20.3,4.0,1.95,'z',{shachi:1,gs:.85});
  for(const s of'SN')chidori(fr(s,0,0),s=='S'?.6:-.6,8.5+ov-.75,3.55,7.75,3.35,6.7);
  for(const s of'EW')chidori(fr(s,0,0),0,5.9+ov-.6,2.75,12.6,2.6,4.7);
  for(const s of'SN')karahafu(fr(s,0,0),0,5.7,1.15,1.9,13.0,14.7,15.35);
  for(const [s,L,m] of[['S',8,8.9],['W',8.9,8]]){const F=fr(s,0,0);for(const e of[-L+1.05,0,L-1.05])ishi(F,m,e,2)}
  ishi(fr('N',0,0),8.9,6.9,2);ishi(fr('E',0,0),8,7.6,2);
  // ===== 內部 =====
  FL.forEach((f,i)=>{const B=inn[i],x=f.x-.29,z=f.z-.29,top=[4.55,7.95,10.25,12.8,16.95,21.2][i],nf=i<5?FL[i+1].y:0,hole=(h,y,up,k,c)=>{ // 樓板留樓梯口
      const X=h?[-x,h[0]-HX,h[0]+HX,x]:[-x,x],Q=h?[-z,h[1]-HZ,h[1]+HZ,z]:[-z,z];for(let a=0;a<X.length-1;a++)for(let b=0;b<Q.length-1;b++)if(!(h&&a==1&&b==1))B.quad(k,[X[a],y,Q[b]],[X[a+1],y,Q[b]],[X[a+1],y,Q[b+1]],[X[a],y,Q[b+1]],[0,up,0],c)};
    hole(i?ST[i-1]:null,f.y,1,'floor',1);if(i<5){hole(ST[i],top-.16,-1,'timber',.42);if(nf>top+.1){const h=ST[i];for(const [a,b,c,d] of[[-HX,-HZ,HX,-HZ],[-HX,HZ,HX,HZ],[-HX,-HZ,-HX,HZ],[HX,-HZ,HX,HZ]])B.quad('timber',[h[0]+a,top-.16,h[1]+b],[h[0]+c,top-.16,h[1]+d],[h[0]+c,nf-.2,h[1]+d],[h[0]+a,nf-.2,h[1]+b],[-(a+c),0,-(b+d)],.6)}}
    if(i){const h=ST[i-1];for(const [a,b,c,d] of[[-HX,-HZ,HX,-HZ],[-HX,HZ,HX,HZ],[-HX,-HZ,-HX,HZ],[HX,-HZ,HX,HZ]]){B.quad('timber',[h[0]+a,f.y,h[1]+b],[h[0]+c,f.y,h[1]+d],[h[0]+c,f.y-.2,h[1]+d],[h[0]+a,f.y-.2,h[1]+b],[-(a+c),0,-(b+d)],.7);
        if(!(b==HZ&&d==HZ)){B.beam('timber',[h[0]+a,f.y+.82,h[1]+b],[h[0]+c,f.y+.82,h[1]+d],.07,.07);B.beam('timber',[h[0]+a,f.y+.42,h[1]+b],[h[0]+c,f.y+.42,h[1]+d],.05,.05)}}
      for(const a of[-HX,HX])for(const b of[-HZ,HZ])B.beam('timber',[h[0]+a,f.y,h[1]+b],[h[0]+a,f.y+.95,h[1]+b],.09,.09)}
    // 柱與梁
    const nx=Math.round(x*2/2.0),nz=Math.round(z*2/2.05),px=[...Array(nx+1)].map((_,a)=>-x+.12+(2*x-.24)*a/nx),pz=[...Array(nz+1)].map((_,a)=>-z+.12+(2*z-.24)*a/nz),bh=i==2?.3:.4,yb=top-.3-bh;f.p=[];
    const hs=[i<5&&ST[i],i&&ST[i-1]].filter(Boolean);
    px.forEach((X,a)=>pz.forEach((Y,b)=>{const ed=a==0||b==0||a==nx||b==nz;if(!ed&&(hs.some(h=>Math.abs(X-h[0])<HX+.2&&Math.abs(Y-h[1])<HZ+.2)||(i>=3&&a>1&&a<nx-1&&b>1&&b<nz-1)||(i==5)))return;const w=ed?.24:.30+.05*rnd();B.beam('timber',[X,f.y,Y],[X,yb+.05,Y],w,w,{open:1,col:.72+.3*rnd()});if(!ed)f.p.push([X,Y])}));
    if(i<5){pz.forEach(Y=>B.beam('timber',[-x,yb+bh/2,Y],[x,yb+bh/2,Y],.27,bh,{col:.55+.2*rnd()}));px.forEach(X=>{B.beam('timber',[X,yb+bh/2-.12,-z],[X,yb+bh/2-.12,z],.24,bh*.8,{col:.55})});
      for(let q=-z+.4;q<z;q+=.62){const h=ST[i],cutx=Math.abs(q-h[1])<HZ+.1;for(const [a,b] of cutx?[[-x,h[0]-HX],[h[0]+HX,x]]:[[-x,x]])B.beam('timber',[a,top-.24,q],[b,top-.24,q],.1,.15,{open:1,col:.5})}
      // 陡梯
      const h=ST[i],zt=h[1]-HZ+.12,zb=h[1]+HZ-.15,n=Math.round((nf-f.y)/.31);for(const s of[-1,1])B.beam('timber',[h[0]+s*.48,f.y,zb],[h[0]+s*.48,nf+.02,zt],.08,.24,{col:.95});for(let k=1;k<=n;k++){const t=k/n;B.box('timber',h[0],f.y+(nf-f.y)*t-.03,zb+(zt-zb)*t,.9,.05,.27,1)}for(const s of[-1,1])B.beam('timber',[h[0]+s*.52,f.y+.8,zb+.1],[h[0]+s*.52,nf+.8,zt+.1],.05,.05)}
    for(const [X,Y] of[[-x*.52,z*.5],[x*.52,-z*.5]])if(i!=5){B.box('lamp',X,f.y+.32,Y,.2,.36,.2);B.box('dark',X,f.y+.07,Y,.26,.14,.26);B.box('dark',X,f.y+.53,Y,.24,.05,.24)}});
  { // 一樓：母屋比武者走高一階
    const B=inn[0];B.quad('floor',[-4.9,.62,-6],[5.4,.62,-6],[5.4,.62,6],[-4.9,.62,6],[0,1,0]);for(const [a,b,c,d,n] of[[-4.9,-6,5.4,-6,[0,0,-1]],[-4.9,6,5.4,6,[0,0,1]],[-4.9,-6,-4.9,6,[-1,0,0]],[5.4,-6,5.4,6,[1,0,0]]])B.quad('timber',[a,.35,b],[c,.35,d],[c,.62,d],[a,.62,b],n,.7);
    // 二樓：火繩槍展示櫃
    const C=inn[1];for(const [x,z,r] of[[-2.6,-3,0],[-2.6,1.2,0],[1.0,-3.9,0],[-2.6,5,0]]){C.box('timber',x,4.95,z,2.6,.8,.75,.7);C.box('white',x,5.37,z,2.5,.05,.66,.9);C.box('glass',x,5.66,z,2.55,.55,.7);
      for(let k=0;k<3;k++){const zz=z-.2+k*.2;C.beam('metal',[x-.95,5.47,zz],[x+.55,5.47,zz],.035,.035);C.beam('timber',[x-.35,5.445,zz],[x+.6,5.445,zz],.05,.05);C.beam('timber',[x+.55,5.45,zz],[x+.98,5.42,zz+.03],.06,.1);C.box('gold',x+.3,5.48,zz,.12,.05,.04)}}
    for(let k=0;k<7;k++){const z=-6.4+k*.34,x=7.05;C.beam('timber',[x,4.6,z],[x-.12,6.05,z],.06,.05);C.beam('metal',[x-.08,5.2,z],[x-.17,6.35,z],.032,.032)}C.box('timber',7.12,5.55,-5.4,.08,.08,2.5);
    // 四樓：城主起居處，垂掛御簾
    const D=inn[3],y=10.25;for(const [a,b,c,d,n] of[[-2,-2.6,2,-2.6,[0,0,-1]],[-2,-2.6,-2,2.4,[-1,0,0]],[2,-.0,2,2.4,[1,0,0]]]){D.quad('blind',[a,y+1.15,b],[c,y+1.15,d],[c,y+2.75,d],[a,y+2.75,b],n);D.quad('blind',[a,y+1.15,b],[c,y+1.15,d],[c,y+2.75,d],[a,y+2.75,b],n.map(v=>-v));D.beam('gold',[a,y+2.78,b],[c,y+2.78,d],.08,.1);D.beam('red',[a,y+1.14,b],[c,y+1.14,d],.05,.08);for(const t of[.2,.5,.8]){const X=a+(c-a)*t,Q=b+(d-b)*t;D.beam('red',[X,y+1.1,Q],[X,y+1.9,Q],.06,.06)}}
    // 六樓：井桁梁、桔木、二十六夜神
    const E=inn[5],t=20.75;for(const q of[-2.4,-.8,.8,2.4]){E.beam('timber',[-3.7,t,q],[3.7,t,q],.26,.36,{col:.8})}for(const q of[-1.3,1.3])E.beam('timber',[q,t+.34,-4.6],[q,t+.34,4.6],.26,.34,{col:.75});
    for(let k=0;k<28;k++){const a=k/28*6.283,cx=Math.cos(a),sz=Math.sin(a),r=Math.min(3.9/Math.abs(cx||1e-6),4.8/Math.abs(sz||1e-6));E.beam('timber',[cx*r,20.35,sz*r],[cx*.7,22.6,sz*.9],.15,.19,{open:1,col:.7})}
    for(const s of[-1,1]){E.grid('timber',12,1,(u,v)=>{const x=4.75*(1-u);return[s*x,20.3+4*prof((5.4-x)/5.4)-.2,-4.55+9.1*v]},[-s,-1,0],(u,v)=>[v*9.1,u*6],()=>.33);}
    for(const s of[-1,1]){E.quad('timber',[s*3.62,20.4,-4.6],[s*3.62,20.4,4.6],[s*3.62,20.9,4.6],[s*3.62,20.9,-4.6],[-s,0,0],.4);E.grid('timber',16,1,(u,v)=>{const x=-3.62+7.24*u,t=20.3+4*prof((5.4-Math.abs(x))/5.4)-.2;return[x,20.4+(t-20.4)*v,s*4.32]},[0,0,-s],(u,v,q)=>[q[0],q[1]],()=>.4)}E.box('timber',0,21.15,0,1.25,.1,.8,1.1);E.box('white',0,21.55,0,.62,.62,.42);E.box('timber',0,21.92,0,1.0,.08,.66,1.2);E.beam('timber',[-.5,21.95,0],[0,22.2,0],.6,.05);E.beam('timber',[.5,21.95,0],[0,22.2,0],.6,.05);E.tube('gold',[...Array(9)].map((_,k)=>[-.7+k*.175,21.12-.1*Math.sin(k/8*3.14),.46]),.035,6);for(const q of[-.4,0,.4])E.plate('white',[q,20.86,.47],[1,0,0],[0,0,1],[[-.05,.14],[.05,.14],[.09,0],[.02,-.02],[.08,-.16],[-.06,-.14]],.01)}
  // ===== 基礎：16 根鐵杉木柱 =====
  {const p=[-5.1,-1.7,1.7,5.1];for(const x of p)for(const z of p){found.tube('timber',[[x,-5.1,z],[x,-2.5,z],[x,-.1,z]],.23,10,2.6)}for(const y of[-.45,-2.6])for(const q of p){found.beam('timber',[-5.6,y,q],[5.6,y,q],.2,.24,{col:2.0});found.beam('timber',[q,y-.24,-5.6],[q,y-.24,5.6],.2,.24,{col:2.0})}}
  // ===== 辰巳附櫓 =====
  const box4=(cx,cz,a,b,y0,yb,y1,sp,o={})=>{for(const s of o.s||'SNEW'){const F=fr(s,cx,cz),ns=s=='S'||s=='N',L=ns?a:b,m=ns?b:a,w=(sp&&sp[s])||[];wall(F,L,m,y0,yb,y1,[...w,...(o.lp?loops(L,o.lp,w):[])],{solid:1,top:o.top})}};
  box4(11.6,5.7,3.7,3.2,0,2.2,4.1,{S:[win(-1.4,.95,2.6,3.35),win(1.6,.95,2.6,3.35)]},{lp:1.35,s:'SNE',top:4.46});box4(11.6,5.7,3.2,2.75,4.4,6.4,7.4,{S:[win(.2,.9,5.4,6.2)]},{lp:5.6,s:'SNE',top:7.64});
  skirt(11.6,5.7,3.7+1.4,3.2+1.33,1.8,3.85,1.05,{sides:'SNE',ov:1.4,skip:['SW','NW'],flatW:1});irimoya(11.6,5.7,3.2+1.4,2.75+1.4,7.05,2.7,1.5,'x',{ov:1.4,gs:.6,noSide:-1});ishi(fr('S',11.6,5.7),3.2,2.6,1.9);
  for(const [z,o] of[[8.2,1],[3.2,-1]])for(const [k,y0,y1] of[['board',4.3,6.4],['plaster',6.4,7.7]])ext.quad(k,[7.45,y0,z],[8.5,y0,z],[8.5,y1,z],[7.45,y1,z],[0,0,o],.8); // 與大天守相接處
  // ===== 月見櫓：三面開敞、朱漆迴廊 =====
  {const cx=18.7,cz=5.9,a=3.35,b=2.7,y=-.05;for(const s of'SNE'){const F=fr(s,cx,cz),ns=s!='E',L=ns?a:b,m=ns?b:a;wall(F,L,m-.02,-2,-2,y-.15,s=='S'?[win(.3,.9,-1.2,-.55)]:[],{solid:1});
      ext.beam('timber',F.P(-L-.9,m+.45,y-.1),F.P(L+.9,m+.45,y-.1),.95,.12,{col:.9});
      for(const h of[.28,.52,.8])ext.beam('red',F.P(-L-.95,m+.86,y+h),F.P(L+.95,m+.86,y+h),h>.7?.09:.06,h>.7?.09:.06);for(let e=-L-.85;e<=L+.86;e+=(2*L+1.7)/5)ext.beam('red',F.P(e,m+.86,y-.1),F.P(e,m+.86,y+.92),.09,.09,{side:F.u});
      for(let e=-L;e<=L+.01;e+=2*L/3)ext.beam('timber',F.P(e,m-.1,y),F.P(e,m-.1,y+3.3),.2,.2,{side:F.u,col:.8});ext.beam('timber',F.P(-L,m-.13,y+2.05),F.P(L,m-.13,y+2.05),.25,.2,{col:.75});
      ext.quad('plaster',F.P(-L,m-.02,y+2.14),F.P(L,m-.02,y+2.14),F.P(L,m-.02,y+3.5),F.P(-L,m-.02,y+3.5),F.o,[1,1,.5,.5]);tsu.quad('plasterIn',F.P(-L,m-.24,y+2.14),F.P(L,m-.24,y+2.14),F.P(L,m-.24,y+3.5),F.P(-L,m-.24,y+3.5),F.o.map(v=>-v));
      for(let k=0;k<3;k++)if(k!=1){const u0=-L+2*L/3*k+.1,u1=u0+2*L/3-.2;ext.quad('timber',F.P(u0,m-.12,y),F.P(u0+(u1-u0)*.42,m-.12,y),F.P(u0+(u1-u0)*.42,m-.12,y+1.98),F.P(u0,m-.12,y+1.98),F.o,.8);tsu.quad('timber',F.P(u0,m-.15,y),F.P(u0+(u1-u0)*.42,m-.15,y),F.P(u0+(u1-u0)*.42,m-.15,y+1.98),F.P(u0,m-.15,y+1.98),F.o.map(v=>-v),.8);for(let h=.1;h<1.95;h+=.13)ext.beam('timber',F.P(u0,m-.1,y+h),F.P(u0+(u1-u0)*.42,m-.1,y+h),.03,.03,{open:1,col:.6})}}
    tsu.quad('floor',[cx-a,y,cz-b],[cx+a,y,cz-b],[cx+a,y,cz+b],[cx-a,y,cz+b],[0,1,0],1.5);ext.quad('timber',[cx-a-1,y-.2,cz-b-1],[cx+a+1,y-.2,cz-b-1],[cx+a+1,y-.2,cz+b+1],[cx-a-1,y-.2,cz+b+1],[0,-1,0],.5);
    const rise=x=>Math.min(.95,3+2.25*prof(Math.min(1,(a+1.45-x)/(b+1.45)))-.2-(y+2.95));for(const s of[-1,1])tsu.grid('timber',14,8,(u,v)=>[cx-a+2*a*u,y+2.95+rise(-a+2*a*u)*Math.sin(v*1.57),cz+s*b*(1-v)],[0,-1,0],(u,v)=>[v*2.8,u*6.6],()=>1);for(let q=-a;q<=a;q+=.95)for(const s of[-1,1])for(let k=0;k<6;k++){const f=v=>[cx+q,y+2.9+rise(q)*Math.sin(v*1.57),cz+s*b*(1-v)];tsu.beam('timber',f(k/6),f((k+1)/6),.07,.09,{open:1,col:.7})}
    tsu.quad('plasterIn',[cx-a-.02,y,cz-b],[cx-a-.02,y,cz+b],[cx-a-.02,y+3.9,cz+b],[cx-a-.02,y+3.9,cz-b],[1,0,0],.95);
    // 寄棟屋根
    const A2=a+1.45,B2=b+1.45,H=2.25,y0=3.0,yf=k=>y0+H*prof(Math.min(1,k/B2));for(const s of'SN'){const F=fr(s,cx,cz),w=s=='S'?-1:1;slope(F,A2,B2,B2,yf,{ov:1.4,seg:[[0,B2,k=>A2-k]],rib:e=>[0,e*w>0?B2:Math.min(B2,A2-Math.abs(e))]});
      // 西側不是斜脊，屋面一路接到辰巳附櫓
      const f=(u,v)=>{const k=B2*v,e=A2-k*u;return F.P(w*e,B2-k,yf(k)+.42*Math.exp(-Math.max(0,A2-e)/1.15)*Math.max(0,1-k/B2)**1.2)};ext.grid('tile',8,10,f,[F.o[0]*.4,1,F.o[2]*.4],(u,v)=>[w*(A2-B2*v*u),B2*v*1.18],(u,v)=>.58+.14*v);ext.grid('cap',8,10,f,[F.o[0]*.4,1,F.o[2]*.4],(u,v)=>[(w*(A2-B2*v*u)+A2-.12)/.3,B2*v],()=>1)}slope(fr('E',cx,cz),B2,A2,B2,yf,{ov:1.4,seg:[[0,B2,k=>B2-k]],rib:e=>[0,B2-Math.abs(e)]});
    for(const sz of[-1,1])ridge(hipPts(cx,cz,A2,B2,1,sz,yf,B2));ridge([[cx+A2-B2+.1,yf(B2)+.22,cz],[cx-a-1.2,yf(B2)+.22,cz]],.28,.4)}
  // ===== 渡櫓 =====
  {const cx=-2.6,cz=-11.5;for(const s of'EW'){const F=fr(s,cx,cz);wall(F,2.7,3.3,-.2,1.9,3.6,[...loops(2.7,1.2,[]),win(0,.9,2.35,3.05)],{solid:1,top:3.88});wall(F,2.7,3.0,3.9,5.5,6.5,loops(2.7,4.8,[]),{solid:1});
      const y1=k=>3.2+1.0*prof(Math.min(1,k/1.7)),H=2.4,y2=k=>6.0+H*prof(Math.min(1,k/4.4));slope(F,2.7,4.7,1.7,y1,{lift:0,ov:1.4,seg:[[0,1.7,()=>2.7]],rib:()=>[0,1.7]});slope(F,2.9,4.4,4.4,y2,{lift:0,ov:1.4,seg:[[0,4.4,()=>2.9]],rib:()=>[0,4.4]})}ridge([[cx,8.62,cz+2.8],[cx,8.62,cz-2.8]],.3,.46,0)}
  // ===== 乾小天守 =====
  {const cx=-3,cz=-18.6;box4(cx,cz,4.9,4.6,-.4,1.8,3.5,{W:[win(-1.6,.9,2.25,2.95),win(2,.9,2.25,2.95)],N:[win(0,.9,2.25,2.95)]},{lp:1.1,top:3.84});box4(cx,cz,4.6,4.3,3.8,5.7,6.9,{W:[win(0,1.6,4.7,5.6,{aw:1,br:1})],N:[win(-1,1.6,4.7,5.6,{aw:1,br:1})],E:[win(1,1.6,4.7,5.6,{aw:1,br:1})]},{lp:4.9,top:7.0});box4(cx,cz,3.2,2.9,7.9,9.3,10.4,{W:[win(0,.9,8.4,9.1)],S:[win(0,.9,8.4,9.1)],N:[win(0,.9,8.4,9.1)],E:[win(0,.9,8.4,9.1)]},{lp:8.75,top:10.6});
    skirt(cx,cz,6.3,6.0,1.7,3.2,.95,{ov:1.4});skirt(cx,cz,6.0,5.7,2.8,6.4,1.7,{ov:1.4});irimoya(cx,cz,4.6,4.3,10.0,2.9,1.5,'x',{ov:1.4,shachi:1,gs:.62});for(const [s,e,w] of[['W',-3.6,4.9],['W',3.6,4.9],['N',3.9,4.6],['N',-3.9,4.6]])ishi(fr(s,cx,cz),w,e,1.9);
    for(const [y,a,b] of[[.03,4.6,4.3],[3.8,4.3,4],[7.9,2.95,2.65]])oth.quad('floor',[cx-a,y,cz-b],[cx+a,y,cz-b],[cx+a,y,cz+b],[cx-a,y,cz+b],[0,1,0]);for(const x of[-2.7,-.9,.9,2.7])for(const z of[-2.4,0,2.4])oth.tube('timber',[[cx+x,0,cz+z],[cx+x,4,cz+z],[cx+x,7.8,cz+z]],.17,8)}
  for(const [cx,cz,a,b,ys] of[[11.6,5.7,3.4,2.9,[.2]],[11.6,5.7,2.95,2.5,[4.4]],[-2.6,-11.5,2.75,2.6,[.04,3.9]]])for(const y of ys){oth.quad('floor',[cx-a,y,cz-b],[cx+a,y,cz-b],[cx+a,y,cz+b],[cx-a,y,cz+b],[0,1,0]);oth.quad('timber',[cx-a,y-.15,cz-b],[cx+a,y-.15,cz-b],[cx+a,y-.15,cz+b],[cx-a,y-.15,cz+b],[0,-1,0],.5)}
  // ===== 石垣（野面積，坡度約 57°，角落算木積） =====
  const baseM=base;const bat=h=>.42*h+.034*h*h;
  function stone(x0,x1,z0,z1,yt,yb,crn='1111',base=baseM){const H=yt-yb,cx=(x0+x1)/2,cz=(z0+z1)/2;for(const s of'SNEW'){const F=fr(s,cx,cz),ns=s=='S'||s=='N',L=(ns?x1-x0:z1-z0)/2,m=(ns?z1-z0:x1-x0)/2;base.grid('stone',14,9,(u,v)=>{const h=H*(1-v),d=bat(h),e=(u*2-1)*(L+d);return F.P(e,m+d,yb+H*v)},[F.o[0],.45,F.o[2]],(u,v,q)=>[(u*2-1)*(L+bat(H*(1-v)))+cx*3+m,q[1]*1.16],(u,v)=>.55+.45*Math.min(1,v*3.2))}
    base.quad('stone',[x0,yt,z0],[x1,yt,z0],[x1,yt,z1],[x0,yt,z1],[0,1,0],.8);let q=0;for(const sx of[-1,1])for(const sz of[-1,1]){if(crn[q++]=='0')continue;const X=sx<0?x0:x1,Zc=sz<0?z0:z1;for(let h=0,i=0;h<H;i++){const st=.42+.2*rnd(),h2=Math.min(H,h+st),lx=i%2?1.25+.5*rnd():.6+.15*rnd(),lz=i%2?.6+.15*rnd():1.25+.5*rnd(),c=.42+.5*rnd(),p=.045+.04*rnd(),g=.014,P=(hh,ax,az)=>[X+sx*(bat(hh)+p)-sx*ax,yt-hh,Zc+sz*(bat(hh)+p)-sz*az],a=h+g,b=h2-g;
          base.quad('quoin',P(a,0,0),P(a,lx,0),P(b,lx,0),P(b,0,0),[0,.4,sz],c);base.quad('quoin',P(a,0,0),P(a,0,lz),P(b,0,lz),P(b,0,0),[sx,.4,0],c*.96);base.quad('quoin',P(a,0,0),P(a,lx,0),P(a,lx,.4),P(a,0,.4),[0,1,0],c);base.quad('quoin',P(a,0,.4),P(a,0,lz),P(a,.4,lz),P(a,.4,.4),[0,1,0],c);h=h2}}}
  const yb=-YB+YW-1.2;stone(-8.3,8.3,-9.2,9.2,0,yb);stone(7.6,15.6,2.2,9.15,-.04,yb,'0001',base2);stone(14.8,22.3,2.9,8.9,-1.95,yb,'0011',base2);stone(-6.2,1,-14.6,-8,-.2,yb,'0000');stone(-8.2,2.2,-23.5,-13.7,-.4,yb,'1010');
  return{eaves,ext,base,base2,found,inn,oth,tsu,fr,skirt,irimoya,wall,slope}
}
