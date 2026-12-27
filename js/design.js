// The automatic designer. No screen code here, so it can be tested on its own.
// Yard coordinates in metres: x runs left to right, the house is at z = 0 and the back fence at z = -D.
import {OPTIONS,OPT,TYPES,STYLES,PRODUCTS} from './catalogue.js';
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)), r2=v=>Math.round(v*100)/100;
export function rng(seed){let a=seed>>>0||1;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
export const hash=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0;};
export const DEFAULT_BRIEF={w:9,d:11,style:'n',wants:['dining','roof','fire','light'],lawn:'real',care:'low'};
export function cleanBrief(b={}){const n=(v,f)=>clamp(Number.isFinite(+v)&&+v>0?+v:f,4,30);
 return{w:n(b.w,9),d:n(b.d,11),style:STYLES[b.style]?b.style:'n',wants:Array.isArray(b.wants)?b.wants.filter(x=>TYPES[x]):[],lawn:['real','syn','none'].includes(b.lawn)?b.lawn:'real',care:b.care==='any'?'any':'low'};}

export function layout(b,p){
 const {w:W,d:D}=b,s=p.s<0?-1:1,has=k=>b.wants.includes(k),S=[],skipped=[];
 const add=(k,type,x,z,w,d,e={})=>S.push({k,type,x:r2(x),z:r2(z),w:r2(w),d:r2(d),...e});
 const raised=has('wall'),bb=raised?clamp(D*.16,.8,2):clamp(D*.15,.7,1.9),bs=clamp(W*.09,.45,1.2);
 const pd=clamp(D*.32,2.4,5),pw=Math.max(Math.min(W-.2,3.8),(W-.2)*[1,.72,.6][p.shape%3]),px=s*(W/2-.1-pw/2);
 add('lawn','lawn',0,-D/2,W,D);add('paving','paving',px,-pd/2,pw,pd);
 // Patio: BBQ on the outer side, then the table and roof share what is left.
 const cook=has('cook'),cw=cook?.7:0,ux=px-s*(cw/2+(cook?.05:0)),uw=pw-cw-(cook?.1:0);
 if(cook)add('cook','cook',px+s*(pw/2-.4),-pd/2-.05,.7,clamp(pd-.7,1.6,3),{rot:-s});
 if(has('dining')||has('roof')){const rw=Math.min(uw-.2,4.6),rd=Math.min(pd-.3,3.8);
  if(has('roof'))add('roof','roof',ux,-pd/2,rw,rd);
  if(has('dining'))add('dining','dining',ux,-pd/2,Math.min(rw-.4,2.4),Math.min(rd-.3,2));}
 // Garden beds around the boundary.
 const by=raised?.45:.06,zf=-(D-bb),beds=[{x:0,z:-(D-bb/2),w:W-.1,d:bb-.05,y:by}],sz0=-pd-.35,sl=sz0-zf-.05;
 if(sl>.8)for(const q of[-1,1])beds.push({x:q*(W/2-bs/2),z:sz0-sl/2,w:bs,d:sl,y:.06});
 const n=Math.max(2,Math.round(W/2.3)),dw=(W-.3)/n,two=bb>=1.25;
 for(let i=0;i<n;i++){const x=-(W-.3)/2+dw*(i+.5);
  if(two){add('back-'+i,'shrub',x,-(D-bb*.3),dw-.1,bb*.5,{y:by});add('front-'+i,'plant',x,-(D-bb*.79),dw-.1,bb*.36,{y:by});}
  else add((i%2?'front-':'back-')+i,i%2?'plant':'shrub',x,-(D-bb/2),dw-.1,bb-.15,{y:by});}
 if(sl>.8){const m=Math.max(1,Math.round(sl/2)),l=sl/m;for(const q of[-1,1])for(let i=0;i<m;i++)
  add((q<0?'left-':'right-')+i,(i+(q>0?1:0))%2&&bs>.6?'shrub':'plant',q*(W/2-bs/2),sz0-l*(i+.5),bs-.08,l-.1,{y:.06});}
 const tx=W/2-1.1;add('tree-0','tree',-s*tx,-(D-bb/2),.5,.5,{y:by});if(W>=7)add('tree-1','tree',s*tx,-(D-bb/2),.5,.5,{y:by});
 // Features go in the open area, furthest from the house first, with walking room between them.
 const A={x0:-W/2+bs+.35,x1:W/2-bs-.35,z0:zf+.35,z1:-pd-.7},aw=A.x1-A.x0,ad=A.z1-A.z0,put=[];
 const sizes={pool:[[7,3.2],[3.2,7],[5.5,2.8],[2.8,5.5],[4,2.4],[2.4,4],[3,2]],fire:[[3.2,3.2],[2.6,2.6]],play:[[3,2.6],[2.4,2.2]],veg:[[2.4,2.6],[2.4,1.1],[1.1,2.4]],water:[[1.3,1.3],[1,1]]};
 for(const k of['pool','play','fire','veg','water']){if(!has(k))continue;let best=null;
  for(const[w,d]of sizes[k]){if(w>aw||d>ad||(k==='pool'&&w*d>aw*ad*.45))continue;
   for(let i=0;i<=8;i++)for(let j=0;j<=8;j++){const x=A.x0+w/2+(aw-w)*i/8,z=A.z0+d/2+(ad-d)*j/8;
    if(put.some(f=>Math.abs(f.x-x)<(f.w+w)/2+.6&&Math.abs(f.z-z)<(f.d+d)/2+.6))continue;
    const sc=-z*.8+(put.length%2?s:-s)*x*(k==='fire'?.4:1)-(k==='water'?-z*1.4:0);if(!best||sc>best.sc)best={x,z,w,d,sc};}
   if(best)break;}
  if(best){put.push(best);add(k,k,best.x,best.z,best.w,best.d);}else skipped.push(k);}
 // Path from the patio to the main destination, skipping anything already there.
 const t=put.find(f=>f.z+f.d/2<-pd-1.2);if(t){const ex=clamp(t.x,px-pw/2+.4,px+pw/2-.4),z0=-pd-.4,z1=t.z+t.d/2+.3,N=Math.max(1,Math.round((z0-z1)/.7)),pts=[];
  for(let i=0;i<=N;i++){const x=ex+(t.x-ex)*i/N,z=z0+(z1-z0)*i/N;if(!put.some(f=>Math.abs(f.x-x)<f.w/2+.3&&Math.abs(f.z-z)<f.d/2+.25))pts.push([r2(x),r2(z)]);}
  if(pts.length>1){const m=pts[pts.length>>1];add('path','path',m[0],m[1],.6,.45,{pts});}}
 const segs=[];if(!raised)segs.push([-W/2+(sl>.8?bs:0),zf,W/2-(sl>.8?bs:0),zf]);
 if(sl>.8)for(const q of[-1,1])segs.push([q*(W/2-bs),sz0,q*(W/2-bs),zf],[q*W/2,sz0,q*(W/2-bs),sz0]);
 if(segs.length)add('edge','edge',(segs[0][0]+segs[0][2])/2,(segs[0][1]+segs[0][3])/2,Math.abs(segs[0][2]-segs[0][0])||.1,Math.abs(segs[0][3]-segs[0][1])||.1,{segs});
 if(raised)add('wall','wall',0,zf+.08,W-.1,.2,{h:.5});
 if(has('light')){const pts=[];if(sl>.8)for(const q of[-1,1])for(let z=sz0-.5;z>zf+.4;z-=2.4)pts.push([r2(q*(W/2-bs-.12)),r2(z)]);
  if(!pts.length)pts.push([-W/2+.3,r2(zf+.25)],[W/2-.3,r2(zf+.25)]);add('light','light',pts[0][0],pts[0][1],.15,.15,{pts});}
 add('fence','fence',0,-D+.03,W,.06,{W,D});
 return{slots:S,beds,skipped};}

export function prefs(st){const t={},bump=(id,v)=>OPT[id]?.tags.forEach(g=>t[g]=(t[g]||0)+v);st.like.forEach(k=>bump(st.opt[k],1));st.no.forEach(id=>bump(id,-.7));return t;}
export function pick(type,st,rand,count={},avoid){
 let c=OPTIONS.filter(x=>x.type===type&&!st.no.includes(x.id));
 if(type==='lawn'){const f=c.filter(x=>x.kind===st.b.lawn);if(f.length)c=f;}
 if(!c.length)return null;const pf=prefs(st);
 const w=c.map(x=>Math.exp((x.st.includes(st.b.style)?2.6:0)+(st.b.care==='low'?(2-x.care)*.6:0)+x.tags.reduce((a,g)=>a+clamp(pf[g]||0,-3,3)*.7,0)-(count[x.id]||0)*.7-(avoid===x.id?2:0)));
 let r=rand()*w.reduce((a,v)=>a+v,0);for(let i=0;i<c.length;i++)if((r-=w[i])<=0)return c[i].id;return c[c.length-1].id;}

const LOOSE=['plant','shrub','tree','lawn','fence','light'];
// Makes a design. Anything already liked keeps its product; disliked products never come back.
export function design(brief,prev,seed){const b=cleanBrief(brief),rand=rng(seed),old=prev||{opt:{},like:[],no:[],gone:[],x:[]};
 const oldType={};if(prev)layout(prev.b,prev.p).slots.forEach(s=>oldType[s.k]=s.type);
 const keep=prev&&old.like.some(k=>oldType[k]&&!LOOSE.includes(oldType[k]));
 const p=keep?prev.p:{s:rand()<.5?-1:1,shape:Math.floor(rand()*3)};
 const L=layout(b,p),st={v:2,b,p,opt:{},like:[],no:[...old.no],gone:[...old.gone],x:old.x||[]},count={};
 const liked=L.slots.filter(s=>old.like.includes(s.k)&&oldType[s.k]===s.type&&old.opt[s.k]&&!old.no.includes(old.opt[s.k]));
 liked.forEach(s=>{st.opt[s.k]=old.opt[s.k];st.like.push(s.k);count[old.opt[s.k]]=1;});
 L.slots.forEach(s=>{if(st.opt[s.k]||st.gone.includes(s.k))return;const id=pick(s.type,st,rand,count,old.opt[s.k]);if(id){st.opt[s.k]=id;count[id]=(count[id]||0)+1;}});
 return st;}
export const active=st=>layout(st.b,st.p).slots.filter(s=>st.opt[s.k]&&!st.gone.includes(s.k)).map(s=>({...s,opt:OPT[st.opt[s.k]],liked:st.like.includes(s.k)}));
export function like(st,k){return{...st,like:st.like.includes(k)?st.like.filter(x=>x!==k):[...st.like,k]};}
// Dislike removes that product everywhere and puts the next best match in its place.
export function dislike(st,k,seed){const id=st.opt[k],n={...st,no:[...new Set([...st.no,id])],like:st.like.filter(x=>st.opt[x]!==id),opt:{...st.opt}},rand=rng(seed),count={};
 const same=layout(n.b,n.p).slots.filter(s=>n.opt[s.k]===id),fresh=pick(OPT[id].type,n,rand,count);
 same.forEach(s=>{if(fresh)n.opt[s.k]=fresh;else delete n.opt[s.k];});return n;}
export const leaveOut=(st,k)=>({...st,gone:[...new Set([...st.gone,k])],like:st.like.filter(x=>x!==k)});
export function allow(st,id,seed){const n={...st,no:st.no.filter(x=>x!==id),opt:{...st.opt}};layout(n.b,n.p).slots.forEach(s=>{if(!n.opt[s.k]&&!n.gone.includes(s.k)&&s.type===OPT[id].type)n.opt[s.k]=id;});return n;}
export function restore(d){if(!d||typeof d!=='object')return null;
 const x=(Array.isArray(d.items||d.x)?(d.items||d.x):[]).filter(i=>i&&PRODUCTS.some(p=>p.id===i.id)&&[i.x,i.y,i.z].every(Number.isFinite)).map(i=>({id:i.id,x:i.x,y:i.y,z:i.z,rot:+i.rot||0}));
 if(d.v!==2){if(!Array.isArray(d.items))return null;
  // Old designs had no yard, so centre them and bring them in front of the back door.
  const X=x.map(i=>i.x),cx=x.length?(Math.min(...X)+Math.max(...X))/2:0,mz=Math.max(-2,...x.map(i=>i.z))+2;x.forEach(i=>{i.x-=cx;if(mz>0)i.z-=mz;});return{v:1,x};}
 const b=cleanBrief(d.b),p={s:d.p?.s<0?-1:1,shape:clamp(Math.floor(+d.p?.shape||0),0,2)},opt={},no=(d.no||[]).filter(i=>OPT[i]),gone=[];
 layout(b,p).slots.forEach(s=>{const i=d.opt?.[s.k];if(OPT[i]?.type===s.type&&!no.includes(i))opt[s.k]=i;if(d.gone?.includes(s.k))gone.push(s.k);});
 return{v:2,b,p,opt,like:(d.like||[]).filter(k=>opt[k]&&!gone.includes(k)),no,gone,x};}
export function plantPoints(s){const o=s.opt,R=rng(hash(s.k+o.id)),nx=Math.max(1,Math.floor(s.w/o.sp)),nz=Math.max(1,Math.floor(s.d/o.sp)),k=Math.min(1,(Math.min(s.w,s.d)/2+.12)/o.r),P=[];
 for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)P.push([r2(((i+.5)/nx-.5)*s.w+(R()-.5)*o.sp*.2),r2(((j+.5)/nz-.5)*s.d+(R()-.5)*o.sp*.15),k*(.85+R()*.25)]);return P;}
export function quantity(s,all){const m=v=>Math.round(v*10)/10;
 if(s.type==='lawn'){let a=s.w*s.d;const L=layoutBeds(all);a-=L;all.forEach(q=>{if(['paving','pool','fire','play','veg','water'].includes(q.type))a-=q.w*q.d;});return m(Math.max(0,a))+' m²';}
 if(s.type==='paving')return m(s.w*s.d)+' m²';if(s.type==='wall')return m(s.w)+' m';if(s.type==='fence')return m(s.W+2*s.D)+' m';
 if(s.type==='edge')return m(s.segs.reduce((a,g)=>a+Math.hypot(g[2]-g[0],g[3]-g[1]),0))+' m';
 if(s.type==='plant'||s.type==='shrub')return String(plantPoints(s).length);if(s.pts)return String(s.pts.length);return'1';}
let bedArea=0;export const setBeds=b=>bedArea=b.reduce((a,x)=>a+x.w*x.d,0);const layoutBeds=()=>bedArea;
