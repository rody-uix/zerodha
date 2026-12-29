const C={
bg: '#ebebeb',
ink: '#0e3f3d',
deep: '#0e4a48',
tealD: '#299c96',
teal: '#36c3b0',
mid: '#7fd8ca',
paleMid: '#a8e5e0',
pale: '#d8f2ed',
white: '#ffffff',
grey: '#d5d8d8',
greyD: '#b9c0c0',
};
var LW=1.2;
var SHD=[0.78,-0.48];
var FSH=[8.5,7.6];
const deg=Math.PI/180;
const f=n=>+(+n).toFixed(2);
const add=(a,b)=>a.map((v,i)=>v+b[i]);
const sub=(a,b)=>a.map((v,i)=>v-b[i]);
const mul=(a,s)=>a.map(v=>v*s);
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const norm=a=>{const l=Math.hypot(...a);return l?mul(a,1/l):a;};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const poly=pts=>'M'+pts.map(p=>`${f(p[0])},${f(p[1])}`).join('L')+'Z';
const line=pts=>'M'+pts.map(p=>`${f(p[0])},${f(p[1])}`).join('L');
function rrect(cx,cy,w,d,r,n=7){
const pts=[];
r=Math.min(r,w/2,d/2);
const cs=[[cx+w/2-r,cy-d/2+r,-90],[cx+w/2-r,cy+d/2-r,0],[cx-w/2+r,cy+d/2-r,90],[cx-w/2+r,cy-d/2+r,180]];
for (const [x,y,a0] of cs) for (let i=0;i<=n;i++){const a=(a0+90*i/n)*deg;pts.push([x+r*Math.cos(a),y+r*Math.sin(a)]);}
return pts;
}
const circle=(cx,cy,r,n=64)=>Array.from({length: n},(_,i)=>[cx+r*Math.cos(2*Math.PI*i/n),cy+r*Math.sin(2*Math.PI*i/n)]);
function hull(P){
const p=P.map(q=>[q[0],q[1]]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);
const lo=[],up=[];
for (const q of p){while (lo.length>=2&&cr(lo[lo.length-2],lo[lo.length-1],q)<=0) lo.pop();lo.push(q);}
for (const q of p.slice().reverse()){while (up.length>=2&&cr(up[up.length-2],up[up.length-1],q)<=0) up.pop();up.push(q);}
return lo.slice(0,-1).concat(up.slice(0,-1));
}
function rotFrame(rx=0,ry=0,rz=0){
const R=(v)=>{
let [x,y,z]=v;
[y,z]=[y*Math.cos(rx)-z*Math.sin(rx),y*Math.sin(rx)+z*Math.cos(rx)];
[x,z]=[x*Math.cos(ry)+z*Math.sin(ry),-x*Math.sin(ry)+z*Math.cos(ry)];
[x,y]=[x*Math.cos(rz)-y*Math.sin(rz),x*Math.sin(rz)+y*Math.cos(rz)];
return [x,y,z];
};
return [R([1,0,0]),R([0,1,0]),R([0,0,1])];
}
const frame=(o,F=[[1,0,0],[0,1,0],[0,0,1]])=>({o,F,at: ([x,y,z])=>add(add(add(o,mul(F[0],x)),mul(F[1],y)),mul(F[2],z))});
const tiltFrame=(tilt=28)=>{const a=tilt*deg;return [[1,0,0],[0,Math.sin(a),Math.cos(a)],[0,-Math.cos(a),Math.sin(a)]];};
const uprightFrame=[[1,0,0],[0,0,1],[0,-1,0]];
function sideKey(n){
if (n[2]>0.62) return 'up';
if (n[2]<-0.62) return 'down';
const a=Math.atan2(n[1],n[0])/deg;
if (a>=-135&&a<-45) return 'front';
if (a>=-45&&a<45) return 'right';
if (a>=45&&a<135) return 'back';
return 'left';
}
function selfX(pts){
const n=pts.length;let hits=0;
for (let i=0;i<n;i++) for (let j=i+2;j<n;j++){if (i===0&&j===n-1) continue;if (segX(pts[i],pts[(i+1) % n],pts[j],pts[(j+1) % n])) hits++;}
return hits;
}
function segX(p,q,r,s){const d=(q[0]-p[0])*(s[1]-r[1])-(q[1]-p[1])*(s[0]-r[0]);if (Math.abs(d)<1e-12) return null;const t=((r[0]-p[0])*(s[1]-r[1])-(r[1]-p[1])*(s[0]-r[0]))/d;const u=((r[0]-p[0])*(q[1]-p[1])-(r[1]-p[1])*(q[0]-p[0]))/d;return (t>1e-7&&t<1-1e-7&&u>1e-7&&u<1-1e-7)?[p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1])]:null;}
function untangle(pts,closed=true){
let p=pts.slice();
for (let iter=0;iter<80;iter++){
const n=p.length,m=closed?n:n-1;let done=true;
outer: for (let i=0;i<m;i++) for (let j=i+2;j<m;j++){
if (closed&&i===0&&j===n-1) continue;
const X=segX(p[i],p[(i+1) % n],p[j],p[(j+1) % n]);
if (!X) continue;
if (closed&&(j-i)>n/2) p=[X,...p.slice(i+1,j+1)];
else p=[...p.slice(0,i+1),X,...p.slice(j+1)];
done=false;break outer;
}
if (done) break;
}
return p;
}
function baseMakeCam({TH=-25,PH=36,S=1}={}){
const th=TH*deg,ph=PH*deg;
const cT=Math.cos(th),sT=Math.sin(th),cP=Math.cos(ph),sP=Math.sin(ph);
const V=[-sT*cP,-cT*cP,sP];
const pr=([x,y,z])=>{const xr=x*cT-y*sT,yr=x*sT+y*cT;return [S*xr,-S*(yr*sP+z*cP)];};
const J=pr;
const U=[cT,-sT,0],W=[sT,cT,0];
const uw=(u,w,z=0)=>[u*U[0]+w*W[0],u*U[1]+w*W[1],z];
const BOX=[];
const keep=pts=>{for (const q of pts) BOX.push(q);return pts;};
function matrixRaw(fr,z){
const o=pr(fr.at([0,0,z]));const a=J(fr.F[0]),b=J(fr.F[1]);
return [a[0],a[1],-b[0],-b[1],o[0],o[1]];
}
const mat=(fr,z)=>`matrix(${matrixRaw(fr,z).map(f).join(' ')})`;
function solid({fr,r0,z0,r1,z1,col,cap=col.cap,stroke=true,extra='',creases=true,lw=LW,track=true}){
const B=r0.map(p=>fr.at([p[0],p[1],z0]));
const T=r1.map(p=>fr.at([p[0],p[1],z1]));
const N=B.length;
const vis=[],key=[];
let last=null;
for (let i=0;i<N;i++){
const j=(i+1) % N;
let n=cross(sub(B[j],B[i]),sub(T[i],B[i]));
if (Math.hypot(...n)<1e-6) n=cross(sub(T[j],T[i]),sub(T[i],B[i]));
if (Math.hypot(...n)<1e-6){vis.push(last?last.v:false);key.push(last?last.k:'front');continue;}
n=norm(n);
const v=dot(n,V)>0.06;const k=col.keyOf?col.keyOf(n):sideKey(n);
vis.push(v);key.push(k);last={v,k};
}
let out='';
let start=vis.findIndex(v=>!v);if (start<0) start=0;
const runs=[];
let cur=null;
for (let s=1;s<=N;s++){
const i=(start+s) % N;
if (vis[i]){
if (cur&&cur.k===key[i]) cur.end=i;else{if (cur) runs.push(cur);cur={k: key[i],beg: i,end: i};}
} else{if (cur) runs.push(cur);cur=null;}
}
if (cur) runs.push(cur);
const creaseIdx=[];
const allp=[...B,...T].map(pr);
const runFills=[];
for (const rn of runs){
const idx=[];let i=rn.beg;for (;;){idx.push(i);if (i===rn.end) break;i=(i+1) % N;}
const e=(rn.end+1) % N;
const pts=[...idx.map(i=>B[i]),B[e],T[e],...idx.slice().reverse().map(i=>T[i])].map(pr);
runFills.push(`<path d="${poly(pts)}" fill="${col[rn.k]}"/>`);
}
if (runs.length) out += `<path d="${poly(hull(allp))}" fill="${col[runs[0].k]}"/>`;
out += runFills.join('');
for (let a=0;a<runs.length-1;a++) if ((runs[a].end+1) % N===runs[a+1].beg) creaseIdx.push(runs[a+1].beg);
if (runs.length>1&&(runs[runs.length-1].end+1) % N===runs[0].beg) creaseIdx.push(runs[0].beg);
const capN=norm(cross(sub(T[1],T[0]),sub(T[Math.floor(N/3)],T[0])));
const topVis=dot(capN,V)>0;
const topPts=T.map(pr);
if (topVis&&cap) out += `<path d="${poly(topPts)}" fill="${cap}"/>`;
out += extra;
if (track) keep(allp);
if (stroke){
out += `<path d="${poly(hull(allp))}" fill="none" stroke="${C.ink}" stroke-width="${lw}" stroke-linejoin="round"/>`;
if (topVis) out += `<path d="${poly(topPts)}" fill="none" stroke="${C.ink}" stroke-width="${lw}" stroke-linejoin="round"/>`;
if (creases) for (const i of creaseIdx) out += `<path d="${line([pr(B[i]),pr(T[i])])}" fill="none" stroke="${C.ink}" stroke-width="${lw}" stroke-linecap="round"/>`;
}
return{svg: out,hull: hull(allp),topVis,top: topPts};
}
function slab({fr,pts,depth,face,side,lw=LW,extra='',track=true}){
const F=pts.map(p=>pr(fr.at([p[0],p[1],depth])));
const Bk=pts.map(p=>pr(fr.at([p[0],p[1],0])));
const quads=pts.map((_,i)=>{const j=(i+1) % pts.length;return [F[i],F[j],Bk[j],Bk[i]];});
const shapes=[Bk,...quads];
let o='';
o += shapes.map(s=>`<path d="${poly(s)}" fill="${C.ink}" stroke="${C.ink}" stroke-width="${f(2*lw+0.5)}" stroke-linejoin="round"/>`).join('');
o += shapes.map(s=>`<path d="${poly(s)}" fill="${side}" stroke="${side}" stroke-width="0.5" stroke-linejoin="round"/>`).join('');
o += `<path d="${poly(F)}" fill="${face}" stroke="${C.ink}" stroke-width="${lw}" stroke-linejoin="round"/>`;
o += extra;
if (track) keep([...F,...Bk]);
const shadow=(dx=FSH[0],dy=FSH[1],col=C.deep)=>shapes.concat([F]).map(s=>`<path d="${poly(s.map(q=>[q[0]+dx,q[1]+dy]))}" fill="${col}" stroke="${col}" stroke-width="0.6" stroke-linejoin="round"/>`).join('');
return{svg: o,shadow,hull: hull([...F,...Bk])};
}
function tube({cen,frm,r,s0,s1,n=60,top,side,t=0.42,cut0=null,cut1=null,ext0=0,ext1=0,
rim0=false,rim1=false,sil=true,silExt=false,innerTop=false,streak=null,label='tube',track=true}){
const at=s=>{const c=cen(s);const{N,B}=frm(s);return{c,N,B};};
const lo=s0-ext0,hi=s1+ext1;
const Ss=Array.from({length: n+1},(_,i)=>lo+(hi-lo)*i/n);
let prev=null;
const smp=Ss.map(s=>{
const q=at(s);
let psi=Math.atan2(dot(q.B,V),dot(q.N,V))/deg;
if (prev!==null) psi += 360*Math.round((prev-psi)/360);
prev=psi;
const a=psi-90,b=psi+90;
const M=Math.hypot(q.N[2],q.B[2]);
let mu=Math.atan2(q.B[2],q.N[2])/deg;mu += 360*Math.round((psi-mu)/360);
const dl=M>t?Math.acos(t/M)/deg:0;
return{s,...q,a,b,mu,x1: clamp(mu-dl,a,b),x2: innerTop?b:clamp(mu+dl,a,b)};
});
const P3=(s,al)=>{const q=at(s);const A=al*deg;return add(q.c,add(mul(q.N,r*Math.cos(A)),mul(q.B,r*Math.sin(A))));};
const P=(s,al)=>pr(P3(s,al));
const sb=al=>cut0?cut0(al):Ss[0];
const eb=al=>cut1?cut1(al):Ss[n];
const curve=fa=>{
const out=[];
const aS=fa(0),aE=fa(n);
out.push([sb(aS),aS]);
for (let k=0;k<=n;k++){const al=fa(k);if (Ss[k]>sb(al)+1e-6&&Ss[k]<eb(al)-1e-6) out.push([Ss[k],al]);}
out.push([eb(aE),aE]);
return out;
};
const arcAt=(sf,a0,a1,m=18)=>Array.from({length: m+1},(_,j)=>{const al=a0+(a1-a0)*j/m;return [sf(al),al];});
const band=(fl,fh)=>{
const L=curve(fl),H=curve(fh);
const eA=arcAt(eb,L[L.length-1][1],H[H.length-1][1]);
const sA=arcAt(sb,H[0][1],L[0][1]);
return [...L,...eA,...H.slice().reverse(),...sA].map(([s,al])=>P(s,al));
};
const base=untangle(band(k=>smp[k].a,k=>smp[k].b));
const topB=untangle(band(k=>smp[k].x1,k=>smp[k].x2));
const sx=selfX(base);
if (sx) console.warn(`[fold] ${label}: base polygon still self-intersects ${sx}x`);
let fill=`<path d="${poly(base)}" fill="${side}"/>`;
fill += `<path d="${poly(topB)}" fill="${top}"/>`;
if (streak){
const{col,w=1.8,off=0.5,gaps=[[0.25,0.6],[0.68,0.76]]}=streak;
fill += gaps.map(([u0,u1])=>{
const pts=[];
for (let j=0;j<=24;j++){const s=s0+(s1-s0)*(u0+(u1-u0)*j/24);const k=Math.round((s-lo)/(hi-lo)*n);const q=smp[clamp(k,0,n)];pts.push(P(s,q.x1+(q.x2-q.x1)*off));}
return `<path d="${line(pts)}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`;
}).join('');
}
const inR=k=>silExt||(Ss[k]>=s0-1e-9&&Ss[k]<=s1+1e-9);
let lines='';
const silCurve=fa=>{
const pts=[];
const aS=fa(0);if (cut0) pts.push(P(sb(aS),aS));
for (let k=0;k<=n;k++) if (inR(k)){const al=fa(k);const okS=cut0?Ss[k]>sb(al)+1e-6:Ss[k]>=sb(al)-1e-9;const okE=cut1?Ss[k]<eb(al)-1e-6:Ss[k]<=eb(al)+1e-9;if (okS&&okE) pts.push(P(Ss[k],al));}
const aE=fa(n);if (cut1) pts.push(P(eb(aE),aE));
return pts;
};
if (sil){
lines += `<path d="${line(untangle(silCurve(k=>smp[k].a),false))}" fill="none" stroke="${C.ink}" stroke-width="${LW}" stroke-linecap="round" stroke-linejoin="round"/>`;
lines += `<path d="${line(untangle(silCurve(k=>smp[k].b),false))}" fill="none" stroke="${C.ink}" stroke-width="${LW}" stroke-linecap="round" stroke-linejoin="round"/>`;
}
const k0=smp.findIndex((_,k)=>inR(k)),k1=n-smp.slice().reverse().findIndex((_,k)=>inR(n-k));
if (rim0||cut0) lines += `<path d="${line(arcAt(sb,smp[k0].a,smp[k0].b,30).map(([s,al])=>P(cut0?s:s0,al)))}" fill="none" stroke="${C.ink}" stroke-width="${LW}" stroke-linecap="round"/>`;
if (rim1||cut1) lines += `<path d="${line(arcAt(eb,smp[k1].a,smp[k1].b,30).map(([s,al])=>P(cut1?s:s1,al)))}" fill="none" stroke="${C.ink}" stroke-width="${LW}" stroke-linecap="round"/>`;
if (track) keep(base);
return{fill,lines,svg: fill+lines,base,P,P3,smp,at};
}
function torus(){}
const floorShadow=(ring,k,z=0)=>keep(hull([...ring,...ring.map(([x,y])=>[x+SHD[0]*k,y+SHD[1]*k])]).map(([x,y])=>pr([x,y,z]))),castShadow=()=>[],groundEllipse=()=>"",liftShadow=(h,d=FSH)=>`<path d="${poly(h.map(q=>[q[0]+d[0],q[1]+d[1]]))}" fill="${C.deep}"/>`;
function coin(){}
function recess({fr=frame([0,0,0]),ring,z,depth,id,wall=C.tealD,floor=C.mid,lw=LW}){
const op=ring.map(([x,y])=>pr(fr.at([x,y,z])));
const fl=ring.map(([x,y])=>pr(fr.at([x,y,z-depth])));
const onFloor=art=>`<g clip-path="url(#${id})"><g clip-path="url(#${id}-floor)">${art}</g></g>`;
return{op,fl,clip: `url(#${id})`,onFloor,svg: `<clipPath id="${id}"><path d="${poly(op)}"/></clipPath><clipPath id="${id}-floor"><path d="${poly(fl)}"/></clipPath>` +
`<path d="${poly(op)}" fill="${wall}"/>` +
`<path d="${poly(fl)}" fill="${floor}" clip-path="url(#${id})"/>` +
`<path d="${poly(fl)}" fill="none" stroke="${C.ink}" stroke-width="${lw}" clip-path="url(#${id})"/>` +
`<path d="${poly(op)}" fill="none" stroke="${C.ink}" stroke-width="${lw}" stroke-linejoin="round"/>`};
}
function scoop(){}
const streak=()=>"";
return{V,pr,J,U,W,uw,BOX,keep,mat,matrixRaw,solid,slab,tube,torus,recess,scoop,streak,floorShadow,castShadow,groundEllipse,liftShadow,coin};
}
const bbox=pts=>{const xs=pts.map(q=>q[0]),ys=pts.map(q=>q[1]);return [Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)];};

const Z={
ink: '#0A2463',
shadow: '#D4E4FF',
shadowDeep: '#0D348C',
white: '#FFFFFF',
ice: '#EAF3FF',
skyLight: '#C5DEFF',
sky: '#7AB2FF',
blue: '#1E64F0',
blueMid: '#134CC4',
blueDeep: '#0B2F82',
emLight: '#D8F5E5',
em: '#22B56B',
emDark: '#127A46',
goldLight: '#FFF2C6',
gold: '#F5B52E',
goldDark: '#C4810E',
coralLight: '#FFE3E1',
coral: '#E54D47',
coralDark: '#B32824',
slateLight: '#E8EEF5',
slate: '#9EB0C7',
slateDark: '#5D728F',
};
var MAT={
white:{up: Z.white,cap: Z.white,front: Z.ice,left: Z.ice,right: Z.blue,back: Z.blueMid,down: Z.blueDeep},
ice:{up: Z.white,cap: Z.ice,front: Z.skyLight,left: Z.skyLight,right: Z.blue,back: Z.blueMid,down: Z.blueDeep},
blue:{up: Z.sky,cap: Z.blue,front: Z.blueMid,left: Z.blueMid,right: Z.blueDeep,back: Z.ink,down: Z.ink},
navy:{up: Z.blueMid,cap: Z.blueDeep,front: Z.blueDeep,left: Z.blueDeep,right: Z.ink,back: Z.ink,down: Z.ink},
gold:{up: Z.goldLight,cap: Z.gold,front: Z.gold,left: Z.gold,right: Z.goldDark,back: Z.goldDark,down: Z.ink},
emerald:{up: Z.emLight,cap: Z.em,front: Z.em,left: Z.em,right: Z.emDark,back: Z.emDark,down: Z.ink},
coral:{up: Z.coralLight,cap: Z.coral,front: Z.coral,left: Z.coral,right: Z.coralDark,back: Z.coralDark,down: Z.ink},
slate:{up: Z.white,cap: Z.slateLight,front: Z.slate,left: Z.slate,right: Z.slateDark,back: Z.slateDark,down: Z.ink},
};
var LW=1.25;
var SHD=[0.72,-0.44];
var FSH=[7.5,6.8];
function makeArtistCam(opts={}){
const cam=baseMakeCam({TH: -26,PH: 35,S: 1,...opts});
const{pr,mat,solid: baseSolid,slab: baseSlab,tube: baseTube,torus: baseTorus,recess: baseRecess,BOX,keep,V}=cam;
const reInk=s=>s
.replaceAll('#0e3f3d',Z.ink)
.replaceAll('#0e4a48',Z.shadowDeep);
function solid(o){
const res=baseSolid({lw: LW,...o});
return{...res,svg: reInk(res.svg)};
}
function slab(o){
const res=baseSlab({lw: LW,...o});
return{
...res,
svg: reInk(res.svg),
shadow: (dx=FSH[0],dy=FSH[1],col=Z.shadow)=>reInk(res.shadow(dx,dy,col)),
};
}
function tube(o){
const res=baseTube(o);
return{...res,svg: reInk(res.svg),fill: reInk(res.fill),lines: reInk(res.lines)};
}
function torus(){}
function recess(o){
const res=baseRecess({wall: Z.blueDeep,floor: Z.skyLight,lw: LW,...o});
return{...res,svg: reInk(res.svg)};
}
function floorShadow(ring,h,z=0,col=Z.shadow){
const pts=hull([...ring,...ring.map(([x,y])=>[x+SHD[0]*h,y+SHD[1]*h])]).map(([x,y])=>pr([x,y,z]));
keep(pts);
return `<path d="${poly(pts)}" fill="${col}"/>`;
}
function liftShadow(hPts,d=FSH,col=Z.shadow){
return `<path d="${poly(hPts.map(q=>[q[0]+d[0],q[1]+d[1]]))}" fill="${col}"/>`;
}
function faceStripes(){return"";}
function faceDots(fr,z,x0,x1,y0,y1,{step=5.5,r=1.15,col=Z.ink,opacity=0.28}={}){
let circles='';
for (let x=x0;x<=x1+1e-6;x += step){
for (let y=y0;y<=y1+1e-6;y += step){
const p=pr(fr.at([x,y,z]));
circles += `M${f(p[0])},${f(p[1])}h0.01`;
}
}
return `<path d="${circles}" stroke="${col}" stroke-width="${f(r*2)}" stroke-linecap="round" stroke-opacity="${opacity}"/>`;
}
function wallFlutes(fr,x0,x1,y,z0,z1,{step=4.5,col=Z.ink,opacity=0.28,w=0.85}={}){
let d='';
for (let x=x0+step;x<x1-1;x += step){
const a=pr(fr.at([x,y,z0])),b=pr(fr.at([x,y,z1]));
d += line([a,b]);
}
return `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-opacity="${opacity}" stroke-linecap="round"/>`;
}
function milledCoin({
pos=[0,0,0],
rot=[58,-22,0],
R=32,
depth=9,
mat: m=MAT.blue,
face=Z.blue,
rim=Z.white,
glyph='₹',
glyphColor=Z.white,
teeth=32,
id='coin',
}={}){
const fr=frame(pos,rotFrame(rot[0]*deg,rot[1]*deg,rot[2]*deg));
const ring=circle(0,0,R,36);
let ticks='';
for (let i=0;i<teeth;i++){
const a=(2*Math.PI*i)/teeth;
const nLocal=[Math.cos(a),Math.sin(a),0];
const nWorld=add(mul(fr.F[0],nLocal[0]),mul(fr.F[1],nLocal[1]));
if (dot(nWorld,V)>0.08){
const p0=pr(fr.at([R*Math.cos(a),R*Math.sin(a),0.7]));
const p1=pr(fr.at([R*Math.cos(a),R*Math.sin(a),depth-0.7]));
ticks += line([p0,p1]);
}
}
const glyphPaths={
'₹': `M-8,-10 H9 M-8,-4 H9 M-5,-10 C2,-10 5,-6 5,-2 C5,2 1,4 -6,4 L6,13`,
'✓': `M-8,1 L-2,7 L9,-6`,
'↗': `M-7,7 L7,-7 M-1,-7 H7 V1`,
};
const gScale=R/28;
const renderGlyph=(gKey,col)=>{
const gp=glyphPaths[gKey];
if (!gp) return '';
return `<g transform="scale(${f(gScale)})">` +
`<path d="${gp}" transform="translate(1.8 2.0)" fill="none" stroke="${Z.ink}" stroke-opacity="0.58" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>` +
`<path d="${gp}" fill="none" stroke="${col}" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>` +
`</g>`;
};
const innerR=R*0.8;
const faceArt=`<g transform="${mat(fr,depth)}">` +
`<clipPath id="${id}-clip"><circle cx="0" cy="0" r="${f(innerR)}"/></clipPath>` +
`<g clip-path="url(#${id}-clip)">` +
`<path d="M${f(-R*1.4)},${f(R*0.4)} L${f(R*0.4)},${f(-R*1.4)} L${f(R*0.95)},${f(-R*0.85)} L${f(-R*0.85)},${f(R*0.95)} Z" fill="${Z.white}" fill-opacity="0.16"/>` +
`<path d="M${f(-R*0.5)},${f(R*1.3)} L${f(R*1.3)},${f(-R*0.5)} L${f(R*1.55)},${f(-R*0.25)} L${f(-R*0.25)},${f(R*1.55)} Z" fill="${Z.white}" fill-opacity="0.11"/>` +
`</g>` +
`<circle r="${f(R-3.2)}" fill="none" stroke="${rim}" stroke-width="1.6" stroke-opacity="0.88"/>` +
`<circle r="${f(R-5.2)}" fill="none" stroke="${Z.ink}" stroke-width="0.9" stroke-opacity="0.45"/>` +
(glyph?renderGlyph(glyph,glyphColor):'') +
`</g>`;
const s=solid({
fr,r0: ring,z0: 0,r1: ring,z1: depth,
col:{...m,cap: face},
creases: false,
extra: `<path d="${ticks}" fill="none" stroke="${Z.ink}" stroke-width="0.85" stroke-opacity="0.52" stroke-linecap="round"/>`+faceArt,
});
return{svg: s.svg,hull: s.hull,shadow: liftShadow(s.hull),fr,at: pr(fr.at([0,0,depth]))};
}
function streak(a,b,col=Z.white,w=2.0,cuts=[[0.06,0.72],[0.80,0.92]]){
return `<path d="${cuts.map(([u0,u1])=>line([pr(add(a,mul(sub(b,a),u0))),pr(add(a,mul(sub(b,a),u1)))])).join('')}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`;
}
function spark(x,y,s,c=Z.blue){
const q=0.26;
return `<path d="M${f(x)},${f(y-s)}Q${f(x+s*q)},${f(y-s*q)} ${f(x+s)},${f(y)}Q${f(x+s*q)},${f(y+s*q)} ${f(x)},${f(y+s)}Q${f(x-s*q)},${f(y+s*q)} ${f(x-s)},${f(y)}Q${f(x-s*q)},${f(y-s*q)} ${f(x)},${f(y-s)}Z" fill="${c}"/>`;
}
function wrap({prefix,label='',scene,decor=()=>[],width=240,height=240,fillRatio=0.78}){
const b=bbox(BOX);
const bw=Math.max(1,b[2]-b[0]);
const bh=Math.max(1,b[3]-b[1]);
const sc=Math.min((width*fillRatio)/bw,(height*fillRatio)/bh);
const cx=(b[0]+b[2])/2;
const cy=(b[1]+b[3])/2;
const tx=width/2-cx*sc;
const ty=height/2-cy*sc;
const shift=p=>[p[0]*sc+tx,p[1]*sc+ty];
return `<svg role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">\n` +
`<g id="${prefix}scene" transform="translate(${f(tx)} ${f(ty)}) scale(${f(sc)})">\n${scene}\n</g>\n` +
`<g id="${prefix}decor">\n${decor(shift).join('\n')}\n</g>\n` +
`</svg>\n`;
}
return{...cam,solid,slab,tube,torus,recess,floorShadow,liftShadow,faceStripes,faceDots,wallFlutes,milledCoin,streak,spark,wrap};
}
const GPATH={
'₹': 'M-7,-9 H8 M-7,-3.5 H8 M-4.5,-9 C1.5,-9 4.5,-5.5 4.5,-2 C4.5,1.5 1,3.5 -5.5,3.5 L5.5,12',
'✓': 'M-7.5,0.5 L-2,6.5 L8.5,-5.5',
'✕': 'M-6,-6 L6,6 M6,-6 L-6,6',
'!': 'M0,-8 V2.5 M0,7.5 V8',
'?': 'M-4.5,-5.5 C-4.5,-9 4.5,-9 4.5,-4.5 C4.5,-1.5 0,-1 0,2.5 M0,7.5 V8',
'+': 'M0,-7 V7 M-7,0 H7',
'-': 'M-7,0 H7',
'↗': 'M-6.5,6.5 L6.5,-6.5 M-1,-6.5 H6.5 V1',
'↘': 'M-6.5,-6.5 L6.5,6.5 M-1,6.5 H6.5 V-1',
'↑': 'M0,7 V-7 M-5.5,-1.5 L0,-7 L5.5,-1.5',
'↓': 'M0,-7 V7 M-5.5,1.5 L0,7 L5.5,1.5',
'%': 'M-6,6 L6,-6 M-5,-5 A2.2,2.2 0 1,0 -5.01,-5 Z M5,5 A2.2,2.2 0 1,0 4.99,5 Z',
'★': 'M0,-8 L2.4,-2.6 L8,-2 L3.8,1.8 L5,7.4 L0,4.5 L-5,7.4 L-3.8,1.8 L-8,-2 L-2.4,-2.6 Z',
'clock': 'M0,-6.5 V0 L4.5,3',
'pause': 'M-3.5,-6 V6 M3.5,-6 V6',
'play': 'M-4,-6.5 L6,0 L-4,6.5 Z',
'loop': 'M-6,-2 A6.5,6.5 0 0,1 5,-4 M6,2 A6.5,6.5 0 0,1 -5,4 M4,-7 L6,-3.5 L2,-3 M-4,7 L-6,3.5 L-2,3',
'lock': 'M-4.5,-1 V-4.5 A4.5,4.5 0 0,1 4.5,-4.5 V-1 M-6,-1 H6 V7 H-6 Z',
'wifi': 'M-7,-2 A10,10 0 0,1 7,-2 M-4.5,1.5 A6.5,6.5 0 0,1 4.5,1.5 M0,5.5 V6',
'eye': 'M-8,0 C-4,-5.5 4,-5.5 8,0 C4,5.5 -4,5.5 -8,0 Z M0,-2 A2,2 0 1,0 0.01,-2 Z',
'pin': 'M0,8 C-5.5,2 -6.5,-2 -6.5,-4.5 A6.5,6.5 0 1,1 6.5,-4.5 C6.5,-2 5.5,2 0,8 Z M0,-4.5 A2,2 0 1,0 0.01,-4.5 Z',
'user': 'M0,-7.5 A3.5,3.5 0 1,0 0.01,-7.5 Z M-7,7 C-7,2 7,2 7,7',
'bolt': 'M1,-8 L-6,1 H0 L-1,8 L6,-1 H0 Z',
'heart': 'M0,6.5 C-7,1 -8,-4 -4.5,-6.5 C-2,-8 0,-5.5 0,-4 C0,-5.5 2,-8 4.5,-6.5 C8,-4 7,1 0,6.5 Z',
'flag': 'M-5,8 V-8 H6 L3,-4 L6,0 H-5',
'bell': 'M-6,4 H6 M-4.5,4 V-1 A4.5,4.5 0 0,1 4.5,-1 V4 M-1.5,6.5 A1.5,1.5 0 0,0 1.5,6.5',
'crown': 'M-7,5 L-7,-3 L-3,1 L0,-5 L3,1 L7,-3 L7,5 Z',
'key': 'M-3,-2 A4,4 0 1,1 1,2 L7,8 M4,5 L6.5,2.5',
'bull': 'M-7,-5 C-5,-1 -2,0 0,-1 C2,0 5,-1 7,-5 M-4,-1 L-2,6 L0,7 L2,6 L4,-1',
'bear': 'M-6,-5 A2.5,2.5 0 1,1 -3,-3 M6,-5 A2.5,2.5 0 1,0 3,-3 M-5,0 C-5,-5 5,-5 5,0 C5,5 2,7 0,7 C-2,7 -5,5 -5,0 Z',
'target': 'M0,-7 A7,7 0 1,0 0.01,-7 Z M0,-3.5 A3.5,3.5 0 1,0 0.01,-3.5 Z',
};
function drawGlyph(g,col=Z.white,sc=1){
const d=GPATH[g];
if (!d) return '';
return '<g transform="scale('+f(sc)+')">' +
'<path d="'+d+'" transform="translate(1.2 1.4)" fill="none" stroke="'+Z.ink+'" stroke-opacity="0.48" stroke-width="3.0" stroke-linecap="round" stroke-linejoin="round"/>' +
'<path d="'+d+'" fill="none" stroke="'+col+'" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>' +
'</g>';
}
function uFrame(p){return frame(p,uprightFrame);}
function pipe(cam,sp,r,top=Z.skyLight,side=Z.blueMid){
const m=sp.length-1;
const cen=s=>{
const u=Math.max(0,Math.min(m-1e-6,s));
const i=Math.floor(u),t=u-i;
return add(sp[i],mul(sub(sp[i+1],sp[i]),t));
};
const frm=s=>{
const i=Math.max(0,Math.min(m-1,Math.floor(s)));
const T=norm(sub(sp[i+1],sp[i]));
const ref=Math.abs(T[2])<0.9?[0,0,1]:[1,0,0];
const N=norm(cross(ref,T));
const B=cross(T,N);
return{N,B};
};
return cam.tube({cen,frm,r,s0: 0,s1: m,n: Math.max(20,m*3),top,side}).svg;
}
function deck(cam,w=122,d=78,h=14,mat=MAT.white,well=false,wellFloor=Z.ice){
const pw=Math.min(w,128),pd=Math.min(d,82),ph=Math.max(h,13);
const fr=frame([0,0,0]);
const r=rrect(0,0,pw,pd,10,5);
let s=cam.floorShadow(r,ph*0.9,0,Z.shadow);
s += cam.solid({fr,r0: r,z0: 0,r1: r,z1: ph,col: mat}).svg;
s += cam.wallFlutes(fr,-pw*0.36,pw*0.36,-pd/2,2.5,ph-2.5,{step: 7.5,col: mat===MAT.blue||mat===MAT.navy?Z.white:Z.ink,opacity: 0.24,w: 0.9});
s += cam.streak(fr.at([-pw*0.38,-pd*0.44,ph]),fr.at([pw*0.32,-pd*0.44,ph]),Z.white,1.9);
if (well){
const rw=rrect(0,0,pw-20,pd-18,6,5);
s += cam.recess({fr,ring: rw,z: ph,depth: 5.5,wall: mat===MAT.blue?Z.blueDeep:Z.sky,floor: wellFloor,id: 'w'+Math.round(pw*pd)}).svg;
} else{
s += cam.faceDots(fr,ph+0.3,-pw*0.38,-pw*0.14,pd*0.14,pd*0.34,{step: 6.5,r: 1.05,col: mat===MAT.blue||mat===MAT.navy?Z.white:Z.blue,opacity: 0.28});
}
return s;
}
function post(cam,x,y,z0,z1,r=2.6,mat=MAT.navy){
const fr=frame([x,y,0]);
const b=circle(0,0,r*1.6,14),p=circle(0,0,r,12);
let s=cam.solid({fr,r0: b,z0,r1: b,z1: z0+2.8,col: mat,creases: false,lw: 0.9}).svg;
if (z1>z0+2.2) s += cam.solid({fr,r0: p,z0: z0+2,r1: p,z1,col: mat,creases: false,lw: 0.9}).svg;
return s;
}
function postBadge(cam,x,y,zBase,postH,glyph,mat=MAT.emerald,R=15,id='pb'){
let s=post(cam,x,y,zBase,zBase+postH,2.5,MAT.navy);
const fr=frame([x,y,zBase+postH+R-2],rotFrame(78*deg,-14*deg,0));
const ring=circle(0,0,R,28);
const face=mat.cap;
const gCol=(mat===MAT.white||mat===MAT.ice||mat===MAT.slate)?Z.blue:Z.white;
const art='<g transform="'+cam.mat(fr,5.5)+'">' +
'<path d="M'+f(-R*0.8)+','+f(R*0.3)+' L'+f(R*0.3)+','+f(-R*0.8)+' L'+f(R*0.7)+','+f(-R*0.4)+' L'+f(-R*0.4)+','+f(R*0.7)+' Z" fill="'+Z.white+'" fill-opacity="0.16"/>' +
'<circle r="'+f(R-2.6)+'" fill="none" stroke="'+(gCol===Z.white?Z.white:Z.blue)+'" stroke-width="1.4" stroke-opacity="0.85"/>' +
drawGlyph(glyph,gCol,R/18)+'</g>';
s += cam.solid({fr,r0: ring,z0: 0,r1: ring,z1: 5.5,col:{...mat,cap: face},creases: false,extra: art}).svg;
return s;
}
function candle(cam,x,y,z0,b0,b1,wTop,rBody,mat){
const fr=frame([x,y,0]);
const sr=circle(0,0,3.4,14),wr=circle(0,0,1.6,10),br=rrect(0,0,rBody*2,rBody*2,1.5,4);
let s=cam.solid({fr,r0: sr,z0,r1: sr,z1: z0+2.4,col: MAT.navy,creases: false,lw: 0.9}).svg;
if (b0>z0+2) s += cam.solid({fr,r0: wr,z0: z0+1.8,r1: wr,z1: b0+1,col: MAT.navy,creases: false,lw: 0.9}).svg;
s += cam.solid({fr,r0: br,z0: b0,r1: br,z1: b1,col: mat,creases: true,lw: 1.05}).svg;
if (wTop>b1+1) s += cam.solid({fr,r0: wr,z0: b1-0.5,r1: wr,z1: wTop,col: MAT.navy,creases: false,lw: 0.9}).svg;
return s;
}
function docCard(cam,x,y,zBase,w=68,h=50,mat=MAT.white,barCol=Z.blue,seal=null,sealMat=MAT.emerald,lines=3){
let s='';
const frSlot=frame([x,y,0]);
const slotR=rrect(0,0,w+8,10,3,4);
s += cam.solid({fr: frSlot,r0: slotR,z0: zBase,r1: slotR,z1: zBase+2.5,col: MAT.navy,creases: false,lw: 0.9}).svg;
const frD=uFrame([x,y,zBase+h/2+1]);
const dRing=rrect(0,0,w,h,5,4);
const edgeCol=mat===MAT.white?Z.skyLight:mat.front;
const faceCol=mat===MAT.white?Z.white:mat.cap;
s += cam.slab({fr: frD,pts: dRing,depth: 4.5,face: faceCol,side: edgeCol}).svg;
let art='';
const topY=-h/2+10;
for (let i=0;i<lines;i++){
const lw2=i===0?w*0.52:(i===1?w*0.72:w*0.58);
const col=i===0?barCol:Z.skyLight;
art += '<rect x="'+f(-w/2+8)+'" y="'+f(topY+i*10)+'" width="'+f(lw2)+'" height="'+(i===0?5.5:4)+'" rx="2" fill="'+col+'"/>';
}
s += '<g transform="'+cam.mat(frD,0)+'">'+art+'</g>';
if (seal){
const frS=frame([x+w*0.38,y-3,zBase+h-4],rotFrame(90*deg,0,0));
const sRing=circle(0,0,12.5,24);
const gCol=(sealMat===MAT.white||sealMat===MAT.ice||sealMat===MAT.slate)?Z.blue:Z.white;
const sArt='<g transform="'+cam.mat(frS,4.5)+'"><circle r="10.2" fill="none" stroke="'+(gCol===Z.white?Z.white:Z.blue)+'" stroke-width="1.3" stroke-opacity="0.85"/>'+drawGlyph(seal,gCol,0.72)+'</g>';
s += cam.solid({fr: frS,r0: sRing,z0: 0,r1: sRing,z1: 4.5,col:{...sealMat,cap: sealMat.cap},creases: false,extra: sArt}).svg;
}
return s;
}
function shieldObj(cam,x,y,zBase=0,sc=1,mat=MAT.emerald,glyph='✓'){
let s='';
const frP=frame([x,y,zBase]);
const rP=rrect(0,0,32*sc,16*sc,4*sc,4);
if (zBase===0) s += cam.floorShadow(rrect(x,y,32*sc,16*sc,4*sc,4),16*sc,0,Z.shadow);
s += cam.solid({fr: frP,r0: rP,z0: 0,r1: rrect(0,0,26*sc,12*sc,3*sc,4),z1: 6*sc,col: MAT.navy}).svg;
const frS=uFrame([x,y,zBase+26*sc]);
const pts=[[0,-21],[17,-14],[15,4],[0,20],[-15,4],[-17,-14]].map(([px,py])=>[px*sc,py*sc]);
s += cam.slab({fr: frS,pts,depth: 6.5*sc,face: mat.cap,side: mat.right}).svg;
if (glyph){
s += '<g transform="'+cam.mat(frS,0)+'">'+drawGlyph(glyph,mat===MAT.white?Z.blue:Z.white,0.95*sc)+'</g>';
}
return s;
}
function padlockObj(cam,x,y,zBase=0,sc=1,mat=MAT.blue){
let s='';
const fr=frame([x,y,zBase]);
const w=66*sc,d=28*sc,h=50*sc;
if (zBase===0) s += cam.floorShadow(rrect(x,y,w,d,9*sc,5),h*0.65,0,Z.shadow);
const ring=rrect(0,0,w,d,9*sc,5);
s += cam.solid({fr,r0: ring,z0: 0,r1: ring,z1: h,col: mat}).svg;
s += cam.streak(fr.at([-w*0.4,-d*0.44,h]),fr.at([w*0.3,-d*0.44,h]),Z.white,1.9);
const frF=uFrame([x,y-d/2-0.5,zBase+h*0.48]);
s += '<g transform="'+cam.mat(frF,0)+'"><circle cx="0" cy="'+f(-4.5*sc)+'" r="'+f(6.5*sc)+'" fill="'+Z.ink+'"/><polygon points="'+f(-3.5*sc)+','+f(-1.5*sc)+' '+f(3.5*sc)+','+f(-1.5*sc)+' '+f(5.8*sc)+','+f(11*sc)+' '+f(-5.8*sc)+','+f(11*sc)+'" fill="'+Z.ink+'"/></g>';
const sockR=circle(0,0,8.2*sc,18);
for (const sx of [-18*sc,18*sc]){
s += cam.solid({fr: frame([x+sx,y,zBase]),r0: sockR,z0: h-0.5,r1: sockR,z1: h+4*sc,col: MAT.navy,creases: false}).svg;
}
const sp=[];
for (let i=0;i<=8;i++) sp.push([x-18*sc,y,zBase+h+(2+12*(i/8))*sc]);
for (let i=1;i<=20;i++){
const a=Math.PI-(Math.PI*i)/20;
sp.push([x+18*sc*Math.cos(a),y,zBase+h+(14+18*Math.sin(a))*sc]);
}
for (let i=1;i<=8;i++) sp.push([x+18*sc,y,zBase+h+(14-12*(i/8))*sc]);
s += pipe(cam,sp,5.5*sc,Z.skyLight,Z.blueMid);
return s;
}
function coinStack(cam,x,y,zBase=0,count=2,R=16,mat=MAT.blue,glyph='₹',id='cs',ringBase=true){
let s='';
const fr=frame([x,y,zBase]);
if (zBase===0) s += cam.floorShadow(circle(x,y,R+3,20),10+count*6,0,Z.shadow);
if (ringBase){
s += cam.solid({fr,r0: circle(0,0,R+3.2,20),z0: 0,r1: circle(0,0,R+1.5,20),z1: 4.5,col: MAT.navy,creases: false}).svg;
}
const startZ=ringBase?4.5:0;
for (let i=0;i<count;i++){
s += cam.milledCoin({
pos: [x,y,zBase+startZ+i*6.5],
rot: [0,0,0],
R,depth: 5.8,
mat,face: mat.cap,
glyph: i===count-1?glyph:'',
teeth: 16,
id: id+'_'+i,
}).svg;
}
return s;
}
function donutWedge(cam,cx,cy,z0,z1,rIn,rOut,a0Deg,a1Deg,mat,seg=16){
const fr=frame([cx,cy,0]);
const pts=[];
for (let i=0;i<=seg;i++){
const a=(a0Deg+(a1Deg-a0Deg)*(i/seg))*deg;
pts.push([rOut*Math.cos(a),rOut*Math.sin(a)]);
}
for (let i=seg;i>=0;i--){
const a=(a0Deg+(a1Deg-a0Deg)*(i/seg))*deg;
pts.push([rIn*Math.cos(a),rIn*Math.sin(a)]);
}
const B=pts.map(p=>fr.at([p[0],p[1],z0]));
const T=pts.map(p=>fr.at([p[0],p[1],z1]));
const N=pts.length;
let o='';
const walls=[];
for (let i=0;i<N;i++){
const j=(i+1) % N;
const mid=mul(add(B[i],T[j]),0.5);
const depth=-(mid[0]*cam.V[0]+mid[1]*cam.V[1]+mid[2]*cam.V[2]);
const e1=sub(B[j],B[i]),e2=[0,0,z1-z0];
const nx=e1[1]*e2[2],ny=-e1[0]*e2[2];
const col=nx>0?mat.right:(ny<0?mat.front:mat.left);
walls.push({q: [B[i],B[j],T[j],T[i]].map(cam.pr),depth,col});
}
walls.sort((a,b)=>b.depth-a.depth);
for (const w of walls) o += '<path d="'+poly(w.q)+'" fill="'+w.col+'" stroke="'+w.col+'" stroke-width="0.4" stroke-linejoin="round"/>';
cam.keep([...B,...T].map(cam.pr));
o += '<path d="'+poly(T.map(cam.pr))+'" fill="'+mat.cap+'" stroke="'+Z.ink+'" stroke-width="'+LW+'" stroke-linejoin="round"/>';
const botOut=[];
for (let i=0;i<=seg;i++) botOut.push(cam.pr(B[i]));
o += '<path d="'+line(botOut)+'" fill="none" stroke="'+Z.ink+'" stroke-width="'+LW+'" stroke-linecap="round"/>';
for (const idx of [0,seg,seg+1,N-1]) o += '<path d="'+line([cam.pr(B[idx]),cam.pr(T[idx])])+'" fill="none" stroke="'+Z.ink+'" stroke-width="'+LW+'" stroke-linecap="round"/>';
return o;
}
function phoneObj(cam,x,y,zBase=0,sc=1,mode='chart',accent=Z.blue){
let s='';
const frDock=frame([x,y,zBase]);
const dRing=rrect(0,0,56*sc,24*sc,6*sc,4);
if (zBase===0) s += cam.floorShadow(rrect(x,y,56*sc,24*sc,6*sc,4),20*sc,0,Z.shadow);
s += cam.solid({fr: frDock,r0: dRing,z0: 0,r1: rrect(0,0,50*sc,18*sc,4*sc,4),z1: 7*sc,col: MAT.navy}).svg;
const frP=uFrame([x,y,zBase+46*sc]);
const pRing=rrect(0,0,48*sc,80*sc,8*sc,5);
s += cam.slab({fr: frP,pts: pRing,depth: 7*sc,face: Z.white,side: Z.blue}).svg;
let art='<rect x="'+f(-20*sc)+'" y="'+f(-33*sc)+'" width="'+f(40*sc)+'" height="'+f(62*sc)+'" rx="'+f(4*sc)+'" fill="'+Z.ice+'" stroke="'+Z.ink+'" stroke-width="1"/>';
if (mode==='chart'){
art += '<path d="M-15,12 L-5,2 L4,7 L15,-12" transform="scale('+f(sc)+')" fill="none" stroke="'+accent+'" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>';
art += '<rect x="'+f(-14*sc)+'" y="'+f(-24*sc)+'" width="'+f(22*sc)+'" height="'+f(4.5*sc)+'" rx="2" fill="'+accent+'"/>';
} else if (mode==='otp'){
for (let i=0;i<4;i++){
const bx=(-15+i*8.2)*sc;
art += '<rect x="'+f(bx)+'" y="'+f(-8*sc)+'" width="'+f(6.5*sc)+'" height="'+f(10*sc)+'" rx="1.8" fill="'+(i===3&&accent===Z.coral?Z.coral:Z.white)+'" stroke="'+accent+'" stroke-width="1.2"/>';
}
art += '<rect x="'+f(-12*sc)+'" y="'+f(10*sc)+'" width="'+f(24*sc)+'" height="'+f(6*sc)+'" rx="3" fill="'+accent+'"/>';
} else if (mode==='glyph'){
art += drawGlyph(accent,Z.blue,1.15*sc);
} else if (mode==='mpin'){
for (let i=0;i<4;i++) art += '<circle cx="'+f((-12+i*8)*sc)+'" cy="'+f(-4*sc)+'" r="'+f(2.6*sc)+'" fill="'+accent+'"/>';
art += '<rect x="'+f(-13*sc)+'" y="'+f(8*sc)+'" width="'+f(26*sc)+'" height="'+f(6*sc)+'" rx="3" fill="'+accent+'"/>';
}
s += '<g transform="'+cam.mat(frP,0)+'">'+art+'</g>';
return s;
}
function loupeObj(cam,x,y,zBase=12,glyph='₹',accent=Z.blue){
let s='';
const frH=frame([x-30,y-24,zBase],rotFrame(0,0,32*deg));
s += cam.solid({fr: frH,r0: rrect(0,0,36,9,4,4),z0: 0,r1: rrect(0,0,36,9,4,4),z1: 7.5,col: MAT.navy}).svg;
const frF=frame([x-16,y-14,zBase],rotFrame(0,0,32*deg));
s += cam.solid({fr: frF,r0: rrect(0,0,9,10,2,4),z0: 0,r1: rrect(0,0,9,10,2,4),z1: 7.5,col: MAT.ice}).svg;
const frL=frame([x+6,y+6,zBase+3],rotFrame(16*deg,-14*deg,0));
const lensArt='<g transform="'+cam.mat(frL,8)+'"><circle r="21" fill="'+Z.white+'" fill-opacity="0.94" stroke="'+Z.ink+'" stroke-width="1.3"/>' +
'<path d="M-13,-8 L8,-15 L12,-10 L-9,-3 Z" fill="'+Z.skyLight+'" fill-opacity="0.55"/>' +
(glyph?drawGlyph(glyph,accent,0.95):'')+'</g>';
s += cam.solid({fr: frL,r0: circle(0,0,26,32),z0: 0,r1: circle(0,0,26,32),z1: 8,col: MAT.blue,creases: false,extra: lensArt}).svg;
return s;
}
function walletObj(cam,x,y,zBase=0,mat=MAT.blue,hasCoin=true,coinMat=MAT.gold,badge=null,badgeMat=MAT.emerald){
let s='';
const fr=frame([x,y,zBase]);
const r=rrect(0,0,82,54,10,5);
if (zBase===0) s += cam.floorShadow(rrect(x,y,82,54,10,5),26,0,Z.shadow);
s += cam.solid({fr,r0: r,z0: 0,r1: r,z1: 30,col: mat}).svg;
s += cam.wallFlutes(fr,-32,16,-27,4,26,{step: 7,col: Z.white,opacity: 0.22});
s += cam.streak(fr.at([-34,-24,30]),fr.at([22,-24,30]),Z.white,1.8);
const frC=frame([x+28,y-22,zBase]);
s += cam.solid({fr: frC,r0: rrect(0,0,22,14,4,4),z0: 10,r1: rrect(0,0,22,14,4,4),z1: 22,col: MAT.navy}).svg;
s += cam.recess({fr,ring: rrect(0,2,66,30,5,4),z: 30,depth: 6,wall: Z.blueDeep,floor: Z.ink,id: 'wal'+Math.round(x+y)}).svg;
if (hasCoin){
s += cam.milledCoin({pos: [x-8,y+2,zBase+36],rot: [76,-14,0],R: 17,depth: 5.5,mat: coinMat,face: coinMat.cap,glyph: '₹',teeth: 20,id: 'wc'+Math.round(x)}).svg;
}
if (badge) s += postBadge(cam,x+30,y+18,zBase+30,10,badge,badgeMat,14,'wb');
return s;
}
function buildingObj(cam,x,y,zBase=0,sc=1,mat=MAT.white,cols=3,roofMat=MAT.blue){
let s='';
const fr=frame([x,y,zBase]);
const bw=76*sc,bd=52*sc;
if (zBase===0) s += cam.floorShadow(rrect(x,y,bw,bd,5*sc,4),40*sc,0,Z.shadow);
s += cam.solid({fr,r0: rrect(0,0,bw,bd,5*sc,4),z0: 0,r1: rrect(0,0,bw-6*sc,bd-6*sc,4*sc,4),z1: 9*sc,col: MAT.navy}).svg;
s += cam.solid({fr,r0: rrect(0,4*sc,bw-14*sc,bd-18*sc,3*sc,4),z0: 9*sc,r1: rrect(0,4*sc,bw-14*sc,bd-18*sc,3*sc,4),z1: 42*sc,col: mat}).svg;
for (let i=0;i<cols;i++){
const cx=(-bw*0.34+(bw*0.68*i)/Math.max(1,cols-1));
s += cam.solid({fr: frame([x+cx,y-bd*0.32,zBase]),r0: circle(0,0,4.5*sc,12),z0: 9*sc,r1: circle(0,0,4.2*sc,12),z1: 42*sc,col: MAT.ice,creases: false}).svg;
}
s += cam.solid({fr,r0: rrect(0,0,bw+4*sc,bd+2*sc,4*sc,4),z0: 42*sc,r1: rrect(0,0,bw-14*sc,bd-12*sc,3*sc,4),z1: 54*sc,col: roofMat}).svg;
return s;
}
function calendarObj(cam,x,y,zBase=0,mat=MAT.white,headMat=MAT.blue,badge=null,badgeMat=MAT.emerald){
let s='';
const fr=frame([x,y,zBase]);
const r=rrect(0,0,86,74,9,5);
if (zBase===0) s += cam.floorShadow(rrect(x,y,86,74,9,5),18,0,Z.shadow);
s += cam.solid({fr,r0: r,z0: 0,r1: r,z1: 16,col: mat}).svg;
s += cam.wallFlutes(fr,-34,34,-37,3,13,{step: 7.5,col: Z.ink,opacity: 0.22});
s += cam.streak(fr.at([-34,-33,16]),fr.at([30,-33,16]),Z.white,1.8);
const frH=frame([x,y+24,zBase]);
s += cam.solid({fr: frH,r0: rrect(0,0,86,22,6,4),z0: 15.5,r1: rrect(0,0,86,22,6,4),z1: 21,col: headMat}).svg;
for (const bx of [-22,22]){
s += cam.solid({fr: frame([x+bx,y+32,zBase]),r0: circle(0,0,4.2,12),z0: 20,r1: circle(0,0,4.2,12),z1: 27,col: MAT.navy,creases: false}).svg;
}
s += cam.faceDots(fr,16.5,-28,28,-22,6,{step: 14,r: 3.2,col: headMat===MAT.slate?Z.slate:Z.blue,opacity: 0.72});
if (badge) s += postBadge(cam,x+32,y-24,zBase+16,12,badge,badgeMat,14,'calb');
return s;
}
function conduit(cam,p0,p1,z=4.5,r=3.2){
const sp=[];
for (let i=0;i<=8;i++){
const t=i/8;
sp.push([p0[0]+(p1[0]-p0[0])*t,p0[1]+(p1[1]-p0[1])*t,z]);
}
return pipe(cam,sp,r,Z.sky,Z.blueMid);
}
function barsScene(cam,heights,mats,badgeGlyph=null,badgeMat=MAT.emerald){
let s=deck(cam,144,88,10,MAT.white,false);
const n=heights.length;
for (let i=n-1;i>=0;i--){
const x=-42+(84*i)/Math.max(1,n-1);
const fr=frame([x,0,10]);
const r=rrect(0,0,22,22,3.5,4);
s += cam.solid({fr,r0: r,z0: 0,r1: r,z1: heights[i],col: mats[i]}).svg;
s += cam.streak(fr.at([-7,-9,heights[i]]),fr.at([7,-9,heights[i]]),Z.white,1.5);
}
if (badgeGlyph) s += postBadge(cam,46,-24,10,16,badgeGlyph,badgeMat,15,'bb');
return s;
}
function bullBearScene(cam,isBull){
let s=deck(cam,148,92,10,MAT.white,false);
const emMat=isBull?MAT.emerald:MAT.coral;
const frP=frame([-34,4,10]);
s += cam.solid({fr: frP,r0: rrect(0,0,44,44,7,5),z0: 0,r1: rrect(0,0,40,40,6,5),z1: 12,col: MAT.navy}).svg;
const frE=uFrame([-34,4,42]);
s += cam.slab({fr: frE,pts: circle(0,0,22,24),depth: 6,face: emMat.cap,side: emMat.right}).svg;
s += '<g transform="'+cam.mat(frE,0)+'">'+drawGlyph(isBull?'bull':'bear',Z.white,1.45)+'</g>';
if (isBull){
s += candle(cam,10,4,10,18,36,44,6.5,MAT.ice);
s += candle(cam,30,4,10,24,52,62,6.5,MAT.blue);
s += candle(cam,50,4,10,32,68,78,6.5,MAT.emerald);
} else{
s += candle(cam,10,4,10,32,68,78,6.5,MAT.blue);
s += candle(cam,30,4,10,22,50,60,6.5,MAT.coral);
s += candle(cam,50,4,10,15,34,42,6.5,MAT.coral);
}
return s;
}
function railScene(cam,railZ,railMat,badgeGlyph,cMats){
let s=deck(cam,148,92,10,MAT.white,false);
s += candle(cam,-32,8,10,22,54,64,6.5,cMats[0]);
s += candle(cam,-6,8,10,18,46,56,6.5,cMats[1]);
s += candle(cam,20,8,10,26,62,72,6.5,cMats[2]);
s += post(cam,-54,-20,10,railZ,2.8,MAT.navy);
s += post(cam,42,-20,10,railZ,2.8,MAT.navy);
const frR=frame([-6,-20,railZ]);
s += cam.solid({fr: frR,r0: rrect(0,0,106,7,2.5,4),z0: 0,r1: rrect(0,0,106,7,2.5,4),z1: 6,col: railMat}).svg;
s += postBadge(cam,42,-20,railZ+6,4,badgeGlyph,railMat,15,'rb');
return s;
}
function donutScene(cam,slices,badgeGlyph=null,badgeMat=MAT.emerald,exploded=false){
let s=cam.floorShadow(circle(0,0,56,28),16,0,Z.shadow);
for (const sl of slices){
const dx=exploded&&sl.pop?8:0,dy=exploded&&sl.pop?-4:0;
s += donutWedge(cam,dx,dy,0,sl.h||18,22,52,sl.a0,sl.a1,sl.mat,16);
}
s += cam.streak([ -24,-46,18 ],[ 14,-48,18 ],Z.white,1.8);
s += cam.faceDots(frame([0,0,0]),0.3,-12,12,-12,12,{step: 6,r: 1.1,col: Z.blue,opacity: 0.25});
if (badgeGlyph) s += postBadge(cam,38,-18,18,14,badgeGlyph,badgeMat,15,'db');
return s;
}
function bubblesScene(cam,mat1=MAT.blue,mat2=MAT.white,glyph1='?',glyph2=null){
let s=deck(cam,140,86,10,MAT.ice,false);
const fr1=uFrame([-18,8,44]);
s += cam.slab({fr: fr1,pts: rrect(0,0,62,44,10,5),depth: 6,face: mat1.cap,side: mat1.front}).svg;
s += post(cam,-18,8,10,22,2.6,MAT.navy);
if (glyph1) s += '<g transform="'+cam.mat(fr1,0)+'">'+drawGlyph(glyph1,mat1===MAT.white?Z.blue:Z.white,1.25)+'</g>';
const fr2=uFrame([28,-12,34]);
s += post(cam,28,-12,10,18,2.4,MAT.navy);
s += cam.slab({fr: fr2,pts: rrect(0,0,48,34,8,5),depth: 5,face: mat2.cap,side: mat2.front}).svg;
if (glyph2) s += '<g transform="'+cam.mat(fr2,0)+'">'+drawGlyph(glyph2,mat2===MAT.white?Z.blue:Z.white,1.0)+'</g>';
else s += '<g transform="'+cam.mat(fr2,0)+'"><circle cx="-10" cy="0" r="3" fill="'+Z.blue+'"/><circle cx="0" cy="0" r="3" fill="'+Z.blue+'"/><circle cx="10" cy="0" r="3" fill="'+Z.blue+'"/></g>';
return s;
}
function bookScene(cam,badgeGlyph='₹',badgeMat=MAT.blue){
let s=cam.floorShadow(rrect(0,0,126,84,8,4),14,0,Z.shadow);
const frL=frame([-30,0,0],rotFrame(0,-10*deg,0));
const frR=frame([30,0,0],rotFrame(0,10*deg,0));
s += cam.solid({fr: frame([0,0,0]),r0: rrect(0,0,16,80,3,4),z0: 0,r1: rrect(0,0,16,80,3,4),z1: 12,col: MAT.navy}).svg;
s += cam.solid({fr: frL,r0: rrect(0,0,58,76,4,4),z0: 2,r1: rrect(0,0,58,76,4,4),z1: 14,col: MAT.white}).svg;
s += cam.solid({fr: frR,r0: rrect(0,0,58,76,4,4),z0: 2,r1: rrect(0,0,58,76,4,4),z1: 14,col: MAT.ice}).svg;
s += cam.faceDots(frL,14.4,-20,18,-24,24,{step: 8,r: 1.15,col: Z.blue,opacity: 0.28});
s += cam.streak(frL.at([-22,-34,14]),frL.at([20,-34,14]),Z.white,1.8);
s += postBadge(cam,0,0,12,16,badgeGlyph,badgeMat,18,'bkb');
return s;
}
function giftScene(cam,mat=MAT.blue,open=false,coinMat=MAT.gold){
let s='';
const fr=frame([0,0,0]);
const r=rrect(0,0,74,74,8,5);
s += cam.floorShadow(r,34,0,Z.shadow);
s += cam.solid({fr,r0: r,z0: 0,r1: r,z1: 38,col: mat}).svg;
s += cam.wallFlutes(fr,-30,30,-37,4,34,{step: 7,col: Z.white,opacity: 0.24});
s += cam.streak(fr.at([-30,-34,38]),fr.at([26,-34,38]),Z.white,1.8);
s += cam.solid({fr,r0: rrect(0,0,16,76,2,4),z0: 0,r1: rrect(0,0,16,76,2,4),z1: 39,col: MAT.gold}).svg;
s += cam.solid({fr,r0: rrect(0,0,76,16,2,4),z0: 0,r1: rrect(0,0,76,16,2,4),z1: 39,col: MAT.gold}).svg;
if (!open){
s += cam.solid({fr,r0: rrect(0,0,82,82,8,5),z0: 38,r1: rrect(0,0,82,82,8,5),z1: 50,col: mat===MAT.slate?MAT.white:MAT.ice}).svg;
} else{
s += postBadge(cam,0,0,38,12,'₹',coinMat,18,'gb');
}
return s;
}
function hubScene(cam,centerMat=MAT.blue,centerGlyph='₹',nodes=[]){
let s='';
s += cam.floorShadow(circle(0,14,30,24),16,0,Z.shadow);
for (const nd of nodes) s += cam.floorShadow(circle(nd.x,nd.y,18,20),12,0,Z.shadow);
for (const nd of nodes) s += conduit(cam,[0,14],[nd.x,nd.y],4.5,nd.broken?2.2:3.2);
const frC=frame([0,14,0]);
s += cam.solid({fr: frC,r0: circle(0,0,28,24),z0: 0,r1: circle(0,0,24,24),z1: 12,col: MAT.navy,creases: false}).svg;
s += cam.milledCoin({pos: [0,14,12],rot: [0,0,0],R: 22,depth: 7,mat: centerMat,face: centerMat.cap,glyph: centerGlyph,teeth: 24,id: 'hc'}).svg;
for (let i=0;i<nodes.length;i++){
const nd=nodes[i];
s += coinStack(cam,nd.x,nd.y,0,nd.cnt||2,14,nd.mat||MAT.emerald,nd.g||'₹','hn'+i,true);
}
return s;
}
function stepsScene(cam,mats=[MAT.white,MAT.ice,MAT.white,MAT.blue],badgeGlyph='↗',badgeMat=MAT.emerald,frontCoin=true){
let s='';
const hs=[18,38,60,82];
for (let i=0;i<4;i++) s += cam.floorShadow(rrect(-42+i*32,14-i*8,30,38,4,4),hs[i]*0.45,0,Z.shadow);
for (let i=3;i>=0;i--){
const fr=frame([-42+i*32,14-i*8,0]);
const r=rrect(0,0,30,38,4,4);
s += cam.solid({fr,r0: r,z0: 0,r1: r,z1: hs[i],col: mats[i]}).svg;
s += cam.wallFlutes(fr,-11,11,-19,4,hs[i]-4,{step: 5,col: i===3?Z.white:Z.blue,opacity: 0.22});
}
s += postBadge(cam,54,-10,82,12,badgeGlyph,badgeMat,15,'stb');
if (frontCoin){
s += cam.floorShadow(rrect(-56,-16,30,20,4,4),10,0,Z.shadow);
s += cam.solid({fr: frame([-56,-16,0]),r0: rrect(0,0,30,20,4,4),z0: 0,r1: rrect(0,0,30,20,4,4),z1: 7,col: MAT.navy}).svg;
s += cam.milledCoin({pos: [-56,-16,28],rot: [76,-12,0],R: 22,depth: 7,mat: MAT.blue,face: Z.blue,glyph: '₹',id: 'stc'}).svg;
}
return s;
}
function goldScene(cam){
let s='';
const ingot=(cx,cy,z0,h,ang)=>{
const fr=frame([cx,cy,z0],rotFrame(0,0,ang*deg));
const bR=rrect(0,0,68,34,4.5,4),tR=rrect(0,0,52,22,3,4);
let o=z0===0?cam.floorShadow(bR.map(([px,py])=>{const p=fr.at([px,py,0]);return [p[0],p[1]];}),h*0.85,0,Z.shadow):'';
o += cam.solid({fr,r0: bR,z0: 0,r1: tR,z1: h,col: MAT.gold}).svg;
return o;
};
s += ingot(10,12,0,20,-8);
s += ingot(-12,-10,0,20,6);
s += ingot(-2,2,20,20,-12);
s += cam.floorShadow(circle(38,-22,18,20),16,0,Z.shadow);
s += cam.milledCoin({pos: [38,-22,22],rot: [78,-22,6],R: 22,depth: 7,mat: MAT.gold,face: Z.gold,rim: Z.goldLight,glyph: '₹',id: 'gc'}).svg;
return s;
}
function commoditiesScene(cam){
let s=deck(cam,144,92,10,MAT.white,false);
const frB=frame([-34,8,10]);
s += cam.solid({fr: frB,r0: circle(0,0,20,24),z0: 0,r1: circle(0,0,20,24),z1: 52,col: MAT.blue,creases: false}).svg;
for (const rz of [14,34]) s += cam.solid({fr: frB,r0: circle(0,0,22,24),z0: rz,r1: circle(0,0,22,24),z1: rz+4,col: MAT.navy,creases: false}).svg;
const frI=frame([14,18,10]);
s += cam.solid({fr: frI,r0: rrect(0,0,44,24,3.5,4),z0: 0,r1: rrect(0,0,34,16,2.5,4),z1: 16,col: MAT.gold}).svg;
const frE=frame([32,-16,10]);
s += cam.solid({fr: frE,r0: rrect(0,0,30,30,5,4),z0: 0,r1: rrect(0,0,30,30,5,4),z1: 36,col: MAT.navy}).svg;
s += cam.solid({fr: frE,r0: circle(0,0,8,14),z0: 36,r1: circle(0,0,8,14),z1: 42,col: MAT.emerald,creases: false}).svg;
s += postBadge(cam,32,-16,42,4,'bolt',MAT.gold,13,'cmeb');
return s;
}
const page = await figma.getNodeByIdAsync("149:2");
await figma.setCurrentPageAsync(page);
const sec = await figma.getNodeByIdAsync("155:713");
if (!sec) return { error: "secNotFound", secId: "155:713" };
const recipes = [[141,"Something Went Wrong",(cam)=>deck(cam,144,90,10,MAT.coral,false)+cam.solid({fr:frame([-22,6,10]),r0:rrect(0,0,40,36,5,4),z0:0,r1:rrect(0,0,40,36,5,4),z1:26,col:MAT.white}).svg+cam.solid({fr:frame([24,-10,10],rotFrame(0,0,14*deg)),r0:rrect(0,0,28,28,4,4),z0:0,r1:rrect(0,0,28,28,4,4),z1:20,col:MAT.ice}).svg+postBadge(cam,36,16,10,18,'!',MAT.coral,16,'e141')],[142,"No Internet Connection",(cam)=>deck(cam,142,88,10,MAT.slate,false)+phoneObj(cam,-12,6,10,0.9,'glyph',Z.slateDark)+postBadge(cam,38,-14,10,16,'wifi',MAT.coral,15,'e142')],[143,"Server Unavailable",(cam)=>deck(cam,144,90,10,MAT.slate,false)+barsScene(cam,[48,38,24],[MAT.navy,MAT.blue,MAT.coral],'!',MAT.coral)],[144,"Under Maintenance",(cam)=>deck(cam,144,90,10,MAT.ice,false)+donutScene(cam,[{a0:0,a1:115,mat:MAT.blue,h:18},{a0:120,a1:235,mat:MAT.navy,h:18},{a0:240,a1:355,mat:MAT.gold,h:18}],'!',MAT.gold,false)],[145,"Page Not Found",(cam)=>deck(cam,148,90,10,MAT.slate,false)+docCard(cam,-32,6,10,48,44,MAT.white,Z.slate)+docCard(cam,32,-6,10,48,44,MAT.white,Z.slate,'?',MAT.gold,2)],[146,"Session Expired",(cam)=>deck(cam,144,90,10,MAT.ice,false)+padlockObj(cam,-14,4,10,0.78,MAT.blue)+postBadge(cam,40,-14,10,16,'clock',MAT.coral,15,'e146')],[147,"Order Rejected",(cam)=>deck(cam,144,90,10,MAT.coral,true,Z.white)+docCard(cam,0,4,10,74,50,MAT.white,Z.coral,'✕',MAT.coral,3)],[148,"Order Expired",(cam)=>deck(cam,144,90,10,MAT.slate,true,Z.white)+docCard(cam,0,4,10,74,50,MAT.white,Z.gold,'clock',MAT.gold,3)],[149,"Price Has Changed",(cam)=>deck(cam,146,90,10,MAT.white,false)+docCard(cam,-10,4,10,70,48,MAT.white,Z.gold,'loop',MAT.gold,3)],[150,"Market Closed",(cam)=>deck(cam,146,90,10,MAT.slate,false)+candle(cam,-34,6,10,16,42,50,6.5,MAT.slate)+candle(cam,-10,6,10,20,48,56,6.5,MAT.white)+candle(cam,14,6,10,16,38,46,6.5,MAT.slate)+postBadge(cam,44,-14,10,16,'clock',MAT.navy,15,'e150')],[151,"Trading Temporarily Unavailable",(cam)=>deck(cam,146,90,10,MAT.ice,false)+candle(cam,-32,6,10,16,44,52,6.5,MAT.blue)+candle(cam,-8,6,10,20,52,60,6.5,MAT.ice)+postBadge(cam,36,-12,10,18,'pause',MAT.gold,16,'e151')],[152,"Exchange Unavailable",(cam)=>deck(cam,148,90,10,MAT.slate,false)+buildingObj(cam,-24,8,10,0.76,MAT.white,3,MAT.slate)+postBadge(cam,36,-12,10,16,'!',MAT.coral,15,'e152')],[153,"Invalid OTP",(cam)=>deck(cam,144,88,10,MAT.white,false)+phoneObj(cam,-14,6,10,0.92,'otp',Z.coral)+postBadge(cam,38,-14,10,16,'✕',MAT.coral,15,'e153')],[154,"Too Many Attempts",(cam)=>deck(cam,144,90,10,MAT.white,false)+padlockObj(cam,-14,4,10,0.78,MAT.coral)+postBadge(cam,40,-14,10,16,'!',MAT.coral,15,'e154')],[155,"Account Locked",(cam)=>deck(cam,144,90,10,MAT.ice,false)+docCard(cam,-22,12,10,58,44,MAT.white,Z.slate)+padlockObj(cam,24,-10,10,0.68,MAT.coral)],[156,"Account Restricted",(cam)=>deck(cam,144,90,10,MAT.white,false)+docCard(cam,-20,12,10,60,44,MAT.white,Z.coral)+shieldObj(cam,28,-12,10,0.9,MAT.coral,'!')],[157,"Document Upload Failed",(cam)=>deck(cam,144,90,10,MAT.ice,true)+docCard(cam,-6,4,10,72,48,MAT.white,Z.coral,'✕',MAT.coral,3)],[158,"Unsupported Document",(cam)=>deck(cam,144,90,10,MAT.slate,true,Z.white)+docCard(cam,0,4,10,72,48,MAT.white,Z.gold,'?',MAT.gold,3)],[159,"Document Expired",(cam)=>deck(cam,144,90,10,MAT.white,false)+docCard(cam,0,4,10,74,50,MAT.white,Z.coral,'clock',MAT.coral,3)],[160,"Bank Server Unavailable",(cam)=>deck(cam,148,90,10,MAT.slate,false)+buildingObj(cam,-22,8,10,0.76,MAT.white,3,MAT.coral)+postBadge(cam,36,-12,10,16,'!',MAT.coral,15,'e160')],[161,"Risk Disclosure",(cam)=>deck(cam,146,90,10,MAT.white,false)+candle(cam,-34,10,10,16,44,52,6.5,MAT.coral)+candle(cam,-12,10,10,20,52,60,6.5,MAT.gold)+shieldObj(cam,26,-10,10,1.0,MAT.gold,'!')],[162,"Investment Limit Reached",(cam)=>railScene(cam,54,MAT.gold,'!',[MAT.blue,MAT.blue,MAT.gold])],[163,"Margin Shortfall",(cam)=>barsScene(cam,[58,24],[MAT.blue,MAT.coral],'!',MAT.coral)],[164,"Data Temporarily Unavailable",(cam)=>railScene(cam,32,MAT.slate,'?',[MAT.slate,MAT.white,MAT.slate])],[165,"Feature Coming Soon",(cam)=>deck(cam,144,90,10,MAT.ice,false)+cam.solid({fr:frame([-18,6,10]),r0:rrect(0,0,46,40,6,4),z0:0,r1:rrect(0,0,46,40,6,4),z1:28,col:MAT.blue}).svg+postBadge(cam,36,-12,10,18,'★',MAT.gold,16,'e165')]];
const comps = sec.findAllWithCriteria({ types: ['COMPONENT'] });
const compByNum = new Map();
for (const c of comps) {
  const m = c.name.match(/(\d{2,3})/);
  if (m) compByNum.set(parseInt(m[1], 10), c);
}
const updated = [];
for (const [num, title, build] of recipes) {
  const comp = compByNum.get(num);
  if (!comp) { updated.push({ num, error: "notFound" }); continue; }
  const cam = makeArtistCam();
  const svg = cam.wrap({ prefix: 'i' + num + '-', label: title, scene: build(cam), width: 240, height: 240, fillRatio: 0.84, decor: () => [cam.spark(212, 34, 6.5, Z.blue), cam.spark(30, 206, 4.5, Z.sky)] });
  const w = comp.width, h = comp.height;
  comp.clipsContent = false;
  for (const ch of [...comp.children]) ch.remove();
  const node = figma.createNodeFromSvg(svg);
  const pad = Math.round(Math.min(w, h) * 0.04);
  const sz = Math.min(w, h) - pad * 2;
  node.resize(sz, sz);
  node.x = Math.round((w - sz) / 2);
  node.y = Math.round((h - sz) / 2);
  node.constraints = { horizontal: 'SCALE', vertical: 'SCALE' };
  node.name = "Artist 3D Vector";
  comp.appendChild(node);
  updated.push({ num, compId: comp.id, newNodeId: node.id });
}
return { category: "08", count: updated.length, secId: sec.id, updated };