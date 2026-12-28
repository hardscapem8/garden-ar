// Turns what was said into items. Rules only, so it runs on the phone and never invents a size.
import {TYPES,ORDER,REMOVE} from './types.js';
const ONES={zero:0,one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12,thirteen:13,fourteen:14,fifteen:15,sixteen:16,seventeen:17,eighteen:18,nineteen:19},TENS={twenty:20,thirty:30,forty:40,fifty:50,sixty:60,seventy:70,eighty:80,ninety:90};
const o=Object.keys(ONES).join('|'),t=Object.keys(TENS).join('|');
export function numbers(s){s=' '+s.toLowerCase().replace(/[’‘]/g,"'").replace(/(\d),(\d{3})/g,'$1$2')+' ';
 s=s.replace(new RegExp(`\\b(${t})(?:[ -](${o}))?\\b`,'g'),(m,a,b)=>TENS[a]+(b?ONES[b]:0)).replace(new RegExp(`\\b(${o})\\b(?! (?:of|day|thing|that|another))`,'g'),(m,a)=>ONES[a]);
 s=s.replace(/\b(\d+) hundred(?: and (\d+))?/g,(m,a,b)=>a*100+(+b||0)).replace(/\ba hundred\b/g,'100').replace(/(\d+) point (\d+)/g,'$1.$2').replace(/(\d+) and a half/g,'$1.5').replace(/\bhalf a (?=met)/g,'0.5 ').replace(/\ba couple of\b/g,'2').replace(/\ba (?=met(re|er)\b)/g,'1 ');
 return s.replace(/\b(met(re|er)s?|mtrs?)\b/g,'m').replace(/\bmilli ?m\b|\bmillimet(re|er)s?\b|\bmils?\b/g,'mm').replace(/\bcenti ?m\b|\bcentimet(re|er)s?\b/g,'cm').replace(/(\d)(mm|cm|m)\b/g,'$1 $2').replace(/\b(square|sq) m\b|\bm2\b|m²/g,'sqm').replace(/\s+/g,' ').trim();}
const N='(\\d+(?:\\.\\d+)?)',U='(?: ?(mm|cm|m))?',len=(v,u)=>+v*(u==='mm'?.001:u==='cm'?.01:!u&&+v>=100?.001:1);
// Speech tools write "600 high" as "600m high". Nobody builds a 600 m wall, so that is millimetres.
const tall=(v,u)=>{const h=len(v,u);return h>=100?h/1000:h>10?h/100:h;};
export function sizes(s){const z={};let m;
 s=s.replace(new RegExp(N+' ?sqm'),(x,a)=>{z.area=+a;return' ';});
 s=s.replace(new RegExp(N+U+' (?:high|tall|in height|height)'),(x,a,u)=>{z.h=tall(a,u);return' ';}).replace(new RegExp('(?:height of|high as) '+N+U),(x,a,u)=>{z.h=tall(a,u);return' ';});
 if(m=new RegExp(N+U+' ?(?:long|wide|deep)? ?(?:by|x|×) ?'+N+U).exec(s)){const u=m[2]||m[4];z.l=len(m[1],m[2]||u);z.w=len(m[3],m[4]||u);s=s.replace(m[0],' ');}
 s=s.replace(new RegExp(N+U+' (?:wide|deep|across|in width)'),(x,a,u)=>{z.w??=len(a,u);return' ';});
 s=s.replace(new RegExp(N+U+' (?:long|in length)'),(x,a,u)=>{z.l??=len(a,u);return' ';});
 if(z.l==null&&(m=new RegExp(N+' (mm|cm|m)\\b').exec(s))){const v=len(m[1],m[2]);if(m[2]==='m'){z.l=v;s=s.replace(m[0],' ');}}
 z.rest=s;return z;}
const all=ORDER.map(k=>TYPES[k].re.source).join('|');
const REF=new RegExp(`\\b(along|next to|near|beside|behind|in front of|up to|against|around|over|above|under|beneath|off|from|to|past|between|opposite|by|at|on|into|onto|outside|towards|across|matching|match|under) (the|that|this|our|my|existing|old|your|an existing) ((\\w+ ){0,2}?)(${all})`,'g');
const RM=/\b(remove|removed|removing|rip|ripped|pull(ed)? (out|up|down)|take(n)? (out|away|up|down)|tak(e|ing) .* (out|away|up|down)|get(ting)? rid|dig up|demolish|knock|tear|cut down|chop|replace|grind|clear|goes|gone|got to go)\b/;
const NO=/\b(don't|do not|doesn't|didn't|never) (really )?(want|need|like)\b|\bno (more )?(?!worries|problem|idea|less)|\bwithout\b|\bnot (?!sure|too|that|far|only|much|just|bad)|\binstead of\b/,KEEP=/\b(keep|keeping|leave|leaving|stays?|staying|retain(?!ing))\b/;
export function find(seg,rm){let s=seg;if(!rm)s=s.replace(REF,m=>' '.repeat(m.length));const hits=[];
 for(const k of ORDER){const re=new RegExp(TYPES[k].re.source,'g');let m;while(m=re.exec(s)){if(!m[0].trim()){re.lastIndex++;continue;}hits.push({k,i:m.index,m:m[0].trim()});s=s.slice(0,m.index)+'#'.repeat(m[0].length)+s.slice(m.index+m[0].length);}}
 hits.sort((a,b)=>a.i-b.i);
 const hard=hits.some(h=>['gravel','concrete','deck','roof','turf','synth'].includes(h.k));
 // "gravel path" is gravel, "patio roof" is a roof, "stone wall" is a wall.
 const out=[];for(const h of hits){if(hard&&h.k==='paving'&&TYPES.paving.loose.test(h.m))continue;if(out.some(x=>x.k===h.k))continue;out.push(h);}
 if(out.length>1&&out.some(h=>h.k!=='bed'))return out.filter(h=>!(h.k==='bed'&&/^gardens?$/.test(h.m))&&!(h.k==='gravel'&&/^stones?$/.test(h.m))&&!(h.k==='concrete'&&out.some(q=>['wall','pool','edge','steps','paving','ring'].includes(q.k))));
 return out;}
const countBefore=(rest,m)=>{const x=new RegExp('(\\d+) (?!m\\b|mm\\b|cm\\b|sqm\\b)(?:\\w+ ){0,3}?'+m.replace(/[^a-z0-9 ]/g,'.')).exec(rest);return x&&+x[1]<200?+x[1]:null;};
const PLURAL=new Set(['tree','gate','screen','ring','steps','sail','veg','xtree','xstump']);
export const pickOption=(k,txt)=>{const i=TYPES[k].o.findIndex(q=>q.re&&q.re.test(txt));return i<0?0:i;};
export function blank(k,x={}){const T=TYPES[k];return{id:Math.random().toString(36).slice(2,9),k,opt:0,name:'',l:null,w:null,h:null,area:null,n:T.u==='m²'||T.u==='m'?null:1,p:null,t:null,said:[],note:'',...x};}
// Speech arrives cut at pauses, not at full stops. Join it, split it into sentences, and remember which phrase each part came from.
function sentences(phrases){const out=[];let run=[];const end=()=>{if(!run.length)return;let raw='';const map=run.map(p=>{const s=raw.length;raw+=p.x.trim()+' ';return{s,e:raw.length,p};});
  const at=i=>map.find(m=>i<m.e)||map.at(-1),re=/(?:[^.?!;\n]|(?<=\d)[.](?=\d))+/g;let m;while(m=re.exec(raw)){const from=m.index,n=m[0].length,text=m[0].trim();out.push({x:m[0],at:f=>{const q=at(from+Math.min(n-1,Math.floor(f*n)));return{id:q.p.id,t:q.p.t,x:text};}});}run=[];};
 for(const p of[...phrases].sort((a,b)=>a.t-b.t)){if(p.typed||(run.length&&p.t-run.at(-1).t>30))end();run.push(p);if(p.typed)end();}end();return out;}
// phrases: [{id,t,x}]. Returns {items, no, keep}.
export function itemise(phrases,at=()=>null){const items=[],no=[],keep=[];let last=null,lastT=-1e9;
 for(const sn of sentences(phrases))for(const sent of[numbers(sn.x)]){if(!sent.trim())continue;let held={},prevInSent=null,pos=0;
  for(const seg of sent.split(/,| and (?!a half)| then | plus | also | with | but /)){const w=sent.indexOf(seg,pos);pos=w+seg.length;const ph=sn.at((w+seg.length/2)/sent.length);const rmv=RM.test(seg),neg=NO.test(seg),kp=KEEP.test(seg)&&!rmv,z=sizes(seg),hits=find(seg,rmv||kp);
   const put=it=>{const T=TYPES[it.k];for(const q of['area','l','w','h'])if(z[q]!=null&&it[q]==null)it[q]=z[q];if(T.face&&it.h==null&&z.w!=null&&z.w<=2&&z.l!=null){it.h=z.w;it.w=null;}};
   if(!hits.length){const any=z.area!=null||z.l!=null||z.w!=null||z.h!=null;if(any){const target=prevInSent||(ph.t-lastT<25?last:null);if(target)put(target);else held={...held,...z};}
    if(last&&prevInSent&&seg.trim()){last.words+=' '+seg;last.opt=pickOption(last.k,last.words)||last.opt;}continue;}
   for(const h of hits){let k=h.k;if(neg){no.push({n:TYPES[k].n,t:ph.t,x:ph.x});continue;}if(kp){keep.push({n:TYPES[k].n,t:ph.t,x:ph.x});continue;}
    if(rmv){k=/stump/.test(seg)?'xstump':REMOVE[k]||'xother';}
    const p=at(ph.t),near=!rmv&&items.find(q=>q.k===k&&ph.t-q.t<30&&(!p||!q.p||p.d(q.p)<6)&&!/\b(another|second|other|more|as well)\b/.test(seg));
    let it=near;if(!it){it=blank(k,{t:ph.t,p:p?p.p:null,words:''});if(k==='xother')it.name='Remove '+h.m;items.push(it);}
    if(!it.said.includes(ph.id))it.said.push(ph.id);it.words+=' '+seg;it.opt=pickOption(k,it.words)||it.opt;
    if(Object.keys(held).length){Object.assign(z,{area:z.area??held.area,l:z.l??held.l,w:z.w??held.w,h:z.h??held.h});held={};}
    const many=/s$/.test(h.m)&&(PLURAL.has(k)||['m²','m'].includes(TYPES[k].u)),c=countBefore(z.rest,h.m);if(many||it.n!=null){if(c)it.n=c;else if(PLURAL.has(k)&&many&&!it.counted)it.n=null;if(c)it.counted=1;}
    if(/\b(not sure|maybe|might|thinking about|possibly|one day)\b/.test(seg)&&!it.note)it.note='Customer is not sure about this.';
    if(hits.length===1||h===hits[0])put(it);
    last=prevInSent=it;lastT=ph.t;}
   // "take out the stump" has no planted item to match
   if(rmv&&!hits.length&&/stump/.test(seg))items.push(blank('xstump',{t:ph.t,p:at(ph.t)?.p||null,said:[ph.id],words:seg}));}}
 return{items,no,keep};}
export function qty(it){const T=TYPES[it.k],k=it.n||1,r=v=>Math.round(v*k*100)/100;if(it.area!=null&&T.u==='m²')return r(it.area);
 if(T.face)return it.l!=null&&it.h!=null?r(it.l*it.h):null;if(T.u==='m²')return it.l!=null&&it.w!=null?r(it.l*it.w):null;if(T.u==='m')return it.l!=null?r(it.l):null;return it.n;}
export const missing=it=>{const T=TYPES[it.k];if(qty(it)!=null)return'';if(T.u!=='m²'&&T.u!=='m')return'Needs how many';if(T.face)return it.l==null&&it.h==null?'Needs length and height':it.l==null?'Needs length':'Needs height';if(T.u==='m')return'Needs length';return it.l==null&&it.w==null?'Needs size':'Needs '+(it.l==null?'length':'width');};
