// Prices a list of items. Stock Book retail first, published Australian ranges for the rest.
import {TYPES,SOILS,ACCESS,SLOPES} from './types.js';
import {qty} from './parse.js';
const SB='https://rvutvmmrclvqmqpksiho.supabase.co',KEY='sb_publishable_dJ8Kzhdfs7BQWf8iWG0ZMQ_9AaKf4OO';
// The public online shop list. Holds retail prices only.
export async function shop(){const r=await fetch(SB+'/functions/v1/shop',{method:'POST',headers:{'content-type':'application/json'},body:'{"action":"catalog"}'});if(!r.ok)throw Error('shop '+r.status);const j=await r.json();
 return j.items.map(i=>({id:i.vid,n:i.n.replace(/\s+/g,' ').trim(),v:i.v||'',p:+i.p,u:i.u||'',g:i.g,w:i.w,pm2:i.pm2,lm:i.lm,d:''}));}
// The full Stock Book list, for signed-in owners. The database decides who may see prices.
export async function full(email,password){const h={apikey:KEY,'content-type':'application/json'};
 const a=await fetch(SB+'/auth/v1/token?grant_type=password',{method:'POST',headers:h,body:JSON.stringify({email,password})}),s=await a.json();if(!a.ok)throw Error(a.status===400?'That email and password did not match.':'Stock Book sign-in is not answering. Try again soon.');
 const r=await fetch(SB+'/rest/v1/rpc/lct_job_products',{method:'POST',headers:{...h,authorization:'Bearer '+s.access_token},body:'{}'}),j=await r.json();
 fetch(SB+'/auth/v1/logout?scope=local',{method:'POST',headers:{...h,authorization:'Bearer '+s.access_token}}).catch(()=>{});
 if(!r.ok)throw Error('Stock Book did not return the product list.');if(!Array.isArray(j)||!j.length)throw Error('This login has no Stock Book product access.');if(!j.some(x=>x.price!=null))throw Error('This login can see products but not prices. Use the owner login.');
 return j.filter(x=>+x.price>0).map(x=>({id:x.vid,n:x.name.replace(/\s+/g,' ').trim(),v:'',p:+x.price,u:(x.unit||'').replace('m²','m2').replace('m³','m3'),g:x.grp||'',d:x.description||''}));}
const r2=v=>Math.round(v*100)/100;
// Works out which group a product belongs to and its price per m², metre or each.
export function classify(i){const s=(i.n+' '+i.v).toLowerCase(),g=(i.g||'').toLowerCase(),cl=(k,rate,u)=>({...i,k,rate:r2(rate),ru:u,label:i.n+(i.v&&!/^regular$/i.test(i.v)?', '+i.v:'')});
 if(!(i.p>0)||/sample|hire|service|delivery|raffle|putt putt|nail|adhesive|tape|marker|clearance|promo|full pallet/.test(s))return null;
 if(/^natural/.test(g)&&(!i.u||i.u==='m2'))return cl('natural',i.p,'m²');
 if(/^(turf|artifi\w+ turf|tiger turf range|australian made)$/.test(g)){if(/shock|pad|infill/.test(s))return null;if(i.pm2||i.u==='m2'||/per m²|per m\/?2/.test(s))return i.p<200?cl('synth',i.p,'m²'):null;return null;}
 if(/screen|sunburst panel/.test(s))return cl('screen',i.p,'ea');
 if(/formbox|tiered planter/.test(s))return cl('planter',i.p,'ea');
 if(/garden ring|steel ring|hanging planter/.test(s))return cl('ring',i.p,'ea');
 if(/\bedg/.test(s)&&!/corner|connector|joiner|stake|bracket|spike|kit|circle|square|fishplate|accesor/.test(s)){const m=/x ?(\d(?:\.\d+)?) ?m(?:etre)?\b/.exec(s)||/(\d(?:\.\d+)?) ?met(?:re|er)/.exec(s),mm=/(\d{4})\s?mm(?: length| long)?/.exec(s),L=mm?mm[1]/1000:m?+m[1]:null;if(i.u==='m')return cl('edge',i.p,'m');return L>=1?cl('edge',i.p/L,'m'):null;}
 if(i.u==='m3'){if(/mulch|bark|chip/.test(s))return cl('mulch',i.p,'m³');if(/loam|sand|dust|soil/.test(s))return null;return cl('gravel',i.p,'m³');}
 const d=(s+' '+(i.d||'')).toLowerCase();
 if(/heathstone|modernstone grand|connex/.test(s)&&!/corner|cap/.test(s)){const L=/(\d{3})\s?(?:mm)?l/.exec(d)||/(\d{3}) ?x ?\d{3} ?h/.exec(d),H=/(\d{3})\s?(?:mm)?h/.exec(d);return L&&H?cl('wall',i.p/(L[1]*H[1]/1e6),'m²'):null;}
 if(/clay|austral bricks|brick/.test(g+' '+s)&&i.u==='m2')return cl('clay',i.p,'m²');
 if(/pav|masonry|lutum|urbanstone/.test(g+' '+s)&&!/bullnose|corner|cap\b|coping|wall|block|step|grass paver|mortar|cement|set \d/.test(s)&&!/adbri cement/.test(g)){if(i.u==='m2')return cl('paver',i.p,'m²');const m=/(\d{3})\s?x\s?(\d{2,3})\s?x\s?\d{2}\b/.exec(s);if(m){const q=i.p/(m[1]*m[2]/1e6);return q>15&&q<400?cl('paver',q,'m²'):null;}}
 return null;}
export const index=list=>list.map(classify).filter(Boolean);
const STOP=new Set('and the for with want here some area about over that this from have garden steel range paving landscape natural artificial turf synthetic edging metre premium want would like will need metal'.split(' '));
const words=s=>(s.toLowerCase().replace(/\bcorten|\brust(ed|y)?\b|\bredcor\b/g,'corten').match(/[a-z]{3,}|\d{2,4}/g)||[]).filter(w=>!STOP.has(w));
export function candidates(it,cat){const o=TYPES[it.k].o[it.opt];if(!o?.sb||!cat)return[];const said=new Set(words((it.words||'')+' '+(it.note||'')));
 return cat.filter(c=>c.k===o.sb).map(c=>({...c,hit:words(c.label).filter(w=>said.has(w)).length})).sort((a,b)=>b.hit-a.hit||a.rate-b.rate);}
export function product(it,cat){const c=candidates(it,cat);if(it.sb==='avg'||!c.length)return null;const f=it.sb&&c.find(x=>x.id===it.sb);if(f)return{...f,why:'chosen'};
 if(c[0].hit){const top=c.filter(x=>x.hit===c[0].hit);return{...top[Math.floor((top.length-1)/2)],why:'said'};}const s=[...c].sort((a,b)=>a.rate-b.rate);return{...s[Math.floor((s.length-1)/2)],why:'mid'};}
const mul=(a,k)=>a.map(v=>v*k),add=(a,b)=>a.map((v,i)=>v+b[i]),Z=[0,0,0];
export const soilExtra=k=>{const s=SOILS[k],l=SOILS.loam;if(!s?.dig)return Z;const c=q=>q.dig.map((d,i)=>(d+q.sw*q.tip[i])*1.1),a=c(s),b=c(l);return a.map((v,i)=>v-b[i]);};
export function line(it,site,cat,trade){const T=TYPES[it.k],o=T.o[it.opt]||T.o[0],q=qty(it),pr=product(it,cat),L={q,u:T.u,pr,sup:null,inst:null,site:Z,src:[],flags:[],avg:false};
 const deep=o.deep||1,cut=pr&&['synth','natural','paver','clay'].includes(pr.k)?1.05:1;
 let sup=null,inst=null,both=null;
 if(it.ovS!=null)sup=[it.ovS,it.ovS,it.ovS];else if(pr){sup=mul([pr.rate,pr.rate,pr.rate],deep*cut*(trade?.9:1));}
 else if(o.sup){sup=o.sup;L.avg=true;}
 if(it.ovI!=null)inst=[it.ovI,it.ovI,it.ovI];else if(sup&&!o.sup&&o.alt)inst=o.alt;else if(o.inst)inst=o.inst;
 if(o.all&&!sup){if(it.ovI!=null){sup=Z;}else{both=o.all;L.avg=true;}}
 if(o.s&&(both||(inst&&it.ovI==null)||(L.avg&&o.sup)))L.src.push(o.s);
 if(both){L.both=true;sup=Z;inst=both;}
 if(!sup&&inst&&o.sb&&!cat)L.flags.push('Product price needed');
 if(!sup&&!inst){L.flags.push('Price needed');L.none=true;return L;}
 sup??=(L.flags.includes('Product price needed')||L.flags.push('Product price needed'),Z);if(!inst){inst=Z;if(it.ovI==null)L.flags.push('Installation price needed');}
 L.rate={sup,inst};if(q==null)return L;
 L.sup=mul(sup,q);L.inst=mul(inst,q);
 let s=Z;const vol=(T.dig||0)*q;L.vol=vol;if(vol)s=add(s,mul(soilExtra(site.soil),vol));
 if(ACCESS[site.access]?.add&&T.u==='m²'&&['paving','concrete','deck','synth','turf','gravel'].includes(it.k))s=add(s,mul(ACCESS[site.access].add,q));
 const pct=+(site.slopePct??SLOPES[site.slope]?.pct??0);if(pct&&!T.big)s=add(s,mul(L.inst,pct/100));if(pct&&T.big)L.flags.push('Slope not priced');
 L.site=s.map(v=>Math.max(0,v));L.total=add(add(L.sup,L.inst),L.site);return L;}
export function estimate(items,site,cat,trade){const rows=items.map(it=>({it,...line(it,site,cat,trade)}));
 // The new lawn's ground preparation rate already covers taking out the old one.
 if(items.some(i=>i.k==='turf'))rows.forEach(r=>{if(r.it.k==='xlawn'&&r.none)Object.assign(r,{q:r.q??1,u:r.q==null?'job':r.u,none:false,flags:['Included in new lawn preparation'],sup:Z,inst:Z,total:Z});});
 const T={sup:Z,inst:Z,both:Z,site:Z,total:Z,open:0};
 rows.forEach(r=>{if(!r.total){T.open++;return;}if(r.both)T.both=add(T.both,r.inst);else{T.sup=add(T.sup,r.sup);T.inst=add(T.inst,r.inst);}T.site=add(T.site,r.site);T.total=add(T.total,r.total);if(r.flags.some(f=>/needed/.test(f)))T.open++;});
 return{rows,...T};}
