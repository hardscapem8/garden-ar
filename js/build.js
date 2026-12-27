// Turns the design into 3D. Each item is one mesh so it stays light enough for a phone.
import * as THREE from 'three';
import {OPT} from './catalogue.js';
import {rng,hash,plantPoints} from './design.js';
const V=(x,y,z)=>new THREE.Vector3(x,y,z),C=c=>new THREE.Color(c);
const vmat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85,side:THREE.DoubleSide});
class G{constructor(){this.p=[];this.n=[];this.c=[];}
 tri(a,b,c,col,n){n=n||b.clone().sub(a).cross(c.clone().sub(a)).normalize();for(const v of[a,b,c]){this.p.push(v.x,v.y,v.z);this.n.push(n.x,n.y,n.z);this.c.push(col.r,col.g,col.b);}}
 quad(a,b,c,d,col,n){this.tri(a,b,c,col,n);this.tri(a,c,d,col,n);}
 geo(g,m,col){g=g.index?g.toNonIndexed():g;g.applyMatrix4(m);const p=g.attributes.position.array,n=g.attributes.normal.array;for(let i=0;i<p.length;i+=3){this.p.push(p[i],p[i+1],p[i+2]);this.n.push(n[i],n[i+1],n[i+2]);this.c.push(col.r,col.g,col.b);}}
 at(x,y,z,ry=0,rx=0,rz=0,s){return new THREE.Matrix4().compose(V(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz,'YXZ')),s||V(1,1,1));}
 box(w,h,d,x,y,z,c,ry=0,rx=0,rz=0){this.geo(new THREE.BoxGeometry(w,h,d),this.at(x,y+h/2,z,ry,rx,rz),C(c));}
 cyl(r1,r2,h,x,y,z,c,seg=12,rx=0,rz=0){this.geo(new THREE.CylinderGeometry(r1,r2,h,seg),this.at(x,y+h/2,z,0,rx,rz),C(c));}
 ball(r,x,y,z,c,sx=1,sy=1,sz=1,det=1){this.geo(new THREE.IcosahedronGeometry(r,det),this.at(x,y,z,0,0,0,V(sx,sy,sz)),C(c));}
 mesh(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(this.n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));const m=new THREE.Mesh(g,vmat);m.castShadow=m.receiveShadow=true;return m;}}
const shade=(c,k)=>C(c).multiplyScalar(k);
// Surface textures are drawn here, so there is nothing to download on site.
const cache={};
function texture(pat,c){const key=pat+c;if(cache[key])return cache[key];const S=512,cv=document.createElement('canvas');cv.width=cv.height=S;const x=cv.getContext('2d'),R=rng(hash(key)),col=k=>'#'+shade(c,k).getHexString();
 x.fillStyle=col(pat==='grass'||pat==='gravel'||pat==='agg'?.72:.55);x.fillRect(0,0,S,S);
 const tile=(cols,rows,off,gap,v=.12)=>{const w=S/cols,h=S/rows;for(let j=0;j<rows;j++)for(let i=-1;i<=cols;i++){const k=1-v/2+rng((((i+cols)%cols)*31+j*17+7)*99)()*v;x.fillStyle=col(k);x.fillRect(i*w+(j%2?off*w:0)+gap/2,j*h+gap/2,w-gap,h-gap);}};
 if(pat==='stretcher')tile(2,3,.5,5);if(pat==='grid')tile(2,2,0,4,.08);if(pat==='brick')tile(5,15,.5,5,.4);
 if(pat==='deck'){tile(1,9,0,6,.25);for(let i=0;i<260;i++){x.fillStyle=col(.72+R()*.2);x.globalAlpha=.35;x.fillRect(R()*S,R()*S,40+R()*150,1);}x.globalAlpha=1;}
 if(pat==='grass')for(let i=0;i<17000;i++){x.strokeStyle=col(.4+R()*.75);x.globalAlpha=.7;const a=R()*S,b=R()*S;x.beginPath();x.moveTo(a,b);x.lineTo(a+(R()-.5)*7,b-3-R()*8);x.stroke();}
 if(pat==='gravel'||pat==='agg')for(let i=0;i<9000;i++){x.fillStyle=col(.68+R()*.5);const r=pat==='agg'?1.2+R()*2:1.8+R()*4;x.beginPath();x.ellipse(R()*S,R()*S,r,r*.75,R()*3,0,7);x.fill();}
 x.globalAlpha=.06;for(let i=0;i<5000;i++){x.fillStyle=R()<.5?'#000':'#fff';x.fillRect(R()*S,R()*S,2,2);}
 const t=new THREE.CanvasTexture(cv);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return cache[key]=t;}
function slab(w,h,d,pat,c,scale=1.2){const g=new THREE.BoxGeometry(w,h,d).translate(0,h/2,0),p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv;
 for(let i=0;i<p.count;i++){const X=Math.abs(n.getX(i))>.5?p.getZ(i):p.getX(i),Y=Math.abs(n.getY(i))>.5?p.getZ(i):p.getY(i);u.setXY(i,X/scale,Y/scale);}
 const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:texture(pat,c),roughness:.92}));m.receiveShadow=true;return m;}

// Plants
function strap(g,x,y,z,k,o,R){const n=o.id==='mondo'?22:o.id==='lavender'?34:38,H=o.h*k,r=o.r*k,fl=o.f&&C(o.f);
 for(let i=0;i<n;i++){const a=R()*6.283,l=.65+R()*.45,out=r*(.35+R()*.75),h=(fl?.6:.95)*H*l,w=.012+.012*R()+(o.id==='dianella'?.012:0),c=shade(o.c,.65+R()*.6),dx=Math.cos(a),dz=Math.sin(a),q=V(-dz*w,0,dx*w),N=V(dx*.4,.9,dz*.4).normalize(),b=V(x+dx*.04,y,z+dz*.04),m=V(x+dx*out*.45,y+h*.8,z+dz*out*.45),t=V(x+dx*out,y+h*(.75+R()*.3),z+dz*out);
  g.quad(b.clone().sub(q),b.clone().add(q),m.clone().add(q),m.clone().sub(q),c,N);g.tri(m.clone().sub(q),m.clone().add(q),t,c,N);}
 if(fl)for(let i=0;i<(o.id==='lavender'?20:7);i++){const a=R()*6.283,d=r*R()*.7,X=x+Math.cos(a)*d,Z=z+Math.sin(a)*d,h=H*(.8+R()*.25),s=V(.006,0,0);g.quad(V(X,y,Z).sub(s),V(X,y,Z).add(s),V(X,y+h,Z).add(s),V(X,y+h,Z).sub(s),shade(o.c,.7),V(0,1,0));g.ball(.028,X,y+h,Z,o.f,1,o.id==='dianella'?1:2.6,1,0);}}
function leaves(g,x,y,z,rx,ry,rz,n,size,col,f,ff,R,fs){const cc=C(col);for(let i=0;i<n;i++){const u=R()*2-1,a=R()*6.283,q=Math.sqrt(1-u*u),N=V(q*Math.cos(a),u,q*Math.sin(a)),k=.84+R()*.18,P=V(x+N.x*rx*k,y+N.y*ry*k,z+N.z*rz*k),fl=f&&R()<ff&&N.y>-.3,s=fl?(fs||size*.8):size*(.7+R()*.6);
  const T=V(R()-.5,R()-.5,R()-.5).cross(N).normalize(),B=N.clone().cross(T).addScaledVector(N,.5*(R()-.3)).normalize(),c=fl?shade(f,.85+R()*.3):cc.clone().multiplyScalar(.62+R()*.4+N.y*.22),L=N.clone().add(V(0,.35,0)).normalize();
  g.quad(P.clone().addScaledVector(B,-s),P.clone().addScaledVector(T,s*.5),P.clone().addScaledVector(B,s),P.clone().addScaledVector(T,-s*.5),c,L);}}
function shrub(g,x,y,z,k,o,R){const H=o.h*k,r=o.r*k,tight=o.g==='ball';g.ball(1,x,y+H*.5,z,shade(o.c,.58),r*.84,H*.46,r*.84,1);
 const n=Math.round((tight?300:230)*Math.min(1.5,.5+r));if(tight)leaves(g,x,y+H*.5,z,r,H*.52,r,n,o.leaf*.75,o.c,o.f,.05,R);
 else for(let i=0;i<4;i++){const a=i*1.57+R(),d=r*.32;leaves(g,x+Math.cos(a)*d,y+H*(.42+R()*.2),z+Math.sin(a)*d,r*.72,H*.42,r*.72,n/3.2,o.leaf,o.c,o.f,.13,R,o.fs);}}
function rosette(g,x,y,z,k,o,R){for(let ring=0;ring<3;ring++)for(let i=0;i<9;i++){const a=i*.698+ring*.35,l=o.r*k*(1.1-ring*.22),up=.25+ring*.42,dx=Math.cos(a),dz=Math.sin(a),w=.055*k*1.4,b=V(x+dx*.03,y+.03,z+dz*.03),m=V(x+dx*l*.5,y+l*up*.6,z+dz*l*.5),t=V(x+dx*l,y+l*up*1.35,z+dz*l),q=V(-dz*w,0,dx*w),c=shade(o.c,.75+R()*.35),N=V(dx*.3,1,dz*.3).normalize();
 g.quad(b.clone().sub(q),b.clone().add(q),m.clone().add(q),m.clone().sub(q),c,N);g.tri(m.clone().sub(q),m.clone().add(q),t,c,N);}}
function paddle(g,x,y,z,k,o,R){for(let i=0;i<15;i++){const a=R()*6.283,d=o.r*k*(.3+R()*.6),h=o.h*k*(.6+R()*.45),dx=Math.cos(a),dz=Math.sin(a),s=.01,b=V(x,y,z),m=V(x+dx*d*.6,y+h*.6,z+dz*d*.6),t=V(x+dx*d,y+h,z+dz*d),q=V(-dz,0,dx),c=shade(o.c,.7+R()*.5),N=V(dx*.5,.8,dz*.5).normalize();
 g.quad(b.clone().addScaledVector(q,-s),b.clone().addScaledVector(q,s),m.clone().addScaledVector(q,s),m.clone().addScaledVector(q,-s),shade(o.c,.8),N);const mid=m.clone().lerp(t,.45);g.quad(m,mid.clone().addScaledVector(q,.1*k),t,mid.clone().addScaledVector(q,-.1*k),c,N);if(i<3)g.ball(.05,x+dx*d*.5,y+h*.95,z+dz*d*.5,o.f,2.2,.8,.8,0);}}
function tree(g,x,y,z,k,o,R){const H=o.h*k,r=o.r*k;
 if(o.g==='palm'){for(let i=0;i<8;i++)g.cyl(.075-.002*i,.085-.002*i,H*.75/8+.01,x,y+H*.75*i/8,z,shade(o.bark,i%2?.9:1.05),9);g.cyl(.05,.085,H*.13,x,y+H*.75,z,'#6f9a55',9);
  for(let i=0;i<13;i++){const a=i*.483+R()*.2,dx=Math.cos(a),dz=Math.sin(a),up=.25+R()*.7,q=V(-dz,0,dx);let pr=V(x,y+H*.86,z);for(let j=1;j<=9;j++){const t=j/9,p=V(x+dx*r*t,y+H*.86+up*Math.sin(t*2.6)*.75-t*t*.75,z+dz*r*t),w=.34*Math.sin(Math.min(1,t+.15)*3)+.04;for(const s of[-1,1])g.tri(pr,p,p.clone().lerp(pr,.2).addScaledVector(q,s*w).add(V(0,-.12,0)),shade(o.c,.7+R()*.5),V(dx*.2,1,dz*.2).normalize());pr=p;}}return;}
 g.cyl(r*.05,r*.085,H*.5,x,y,z,o.bark,8);const N=6;for(let i=0;i<N;i++){const a=i*6.283/N+R(),d=r*(.3+R()*.28),h=H*(.6+R()*.2),X=x+Math.cos(a)*d,Z=z+Math.sin(a)*d,A=V(x,y+H*.38,z),B=V(X,y+h,Z),dir=B.clone().sub(A),L=dir.length();
  g.geo(new THREE.CylinderGeometry(r*.02,r*.04,L,6),new THREE.Matrix4().compose(A.clone().addScaledVector(dir,.5),new THREE.Quaternion().setFromUnitVectors(V(0,1,0),dir.normalize()),V(1,1,1)),C(o.bark));
  g.ball(1,X,y+h,Z,shade(o.c,.58),r*.36,r*.3,r*.36,1);leaves(g,X,y+h,Z,r*.52,r*.44,r*.52,250,o.id==='lemon'?.085:.075,o.c,o.f,o.id==='lemon'?.03:.12,R);}
 g.ball(1,x,y+H*.84,z,shade(o.c,.58),r*.38,r*.32,r*.38,1);leaves(g,x,y+H*.84,z,r*.55,r*.48,r*.55,280,.075,o.c,o.f,.1,R);}
const GROW={strap,shrub,ball:shrub,rosette,paddle,tree,palm:tree};
export function plant(id,k=1){const g=new G(),o=OPT[id];(GROW[o.g]||tree)(g,0,0,0,k,o,rng(hash(id)));return g.mesh();}

const water=c=>new THREE.MeshStandardMaterial({color:c,roughness:.08,metalness:.35});
const B={
 lawn(s){const m=slab(s.w,.03,s.d,s.opt.kind==='none'?'gravel':'grass',s.opt.c,s.opt.kind==='none'?1:1.1);m.position.y=-.03;return m;},
 paving:s=>slab(s.w,s.opt.id==='pv-deck'?.09:.05,s.d,s.opt.pat,s.opt.c),
 roof(s){const g=new G(),{w,d}=s,h=2.5,id=s.opt.id;const post=(c,t,H=h)=>[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([a,b],i)=>g.box(t,Array.isArray(H)?H[i]:H,t,a*(w/2-t/2),0,b*(d/2-t/2),c));
  if(id==='rf-perg'){const c='#8a5f3c';post(c,.12);for(const q of[-1,1])g.box(w+.3,.18,.06,0,h,q*(d/2-.06),c);const n=Math.round(w/.45);for(let i=0;i<=n;i++)g.box(.05,.14,d+.4,-w/2+w*i/n,h+.18,0,i%2?'#94683f':c);}
  if(id==='rf-alum'){post('#2b2e31',.09);g.box(w+.3,.1,d+.3,0,h,0,'#34383b');g.box(w+.2,.01,d+.2,0,h-.012,0,'#e6e4de');}
  if(id==='rf-sail'){const H=[2.9,2.4,2.9,2.4];post('#8f969a',.08,H);const cs=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b],i)=>V(a*(w/2-.08),H[i]-.06,b*(d/2-.08))),n=8,P=(u,v)=>{const p=cs[0].clone().lerp(cs[1],u).lerp(cs[3].clone().lerp(cs[2],u),v),k=.14;p.x*=1-k*Math.sin(v*Math.PI);p.z*=1-k*Math.sin(u*Math.PI);return p;};for(let i=0;i<n;i++)for(let j=0;j<n;j++)g.quad(P(i/n,j/n),P(i/n,(j+1)/n),P((i+1)/n,(j+1)/n),P((i+1)/n,j/n),C('#f1e8d6'));}
  return g.mesh();},
 dining(s){const g=new G(),k=Math.min(s.w/2.4,s.d/2),id=s.opt.id,m=(...a)=>g.box(...a);
  if(id==='dn-lounge'){const c='#d9d2c4',b='#6b5139';m(2.2,.22,.8,0,.05,.55,b);m(.8,.22,1,-.7,.05,-.35,b);m(2.2,.16,.8,0,.27,.55,c);m(.8,.16,1,-.7,.27,-.35,c);m(2.2,.4,.16,0,.4,.87,c);m(.16,.4,1.8,-1.02,.4,.05,c);for(const x of[-.55,.15,.8])m(.42,.36,.12,x,.44,.72,x>0?'#0F4D5C':'#E07B2E',0,-.25);m(.9,.06,.6,.45,.32,-.35,'#8a6240');m(.7,.28,.4,.45,.04,-.35,'#4b3a2a');}
  else{const t=id==='dn-timb';m(1.9,.06,.9,0,.72,0,t?'#9b6b42':'#e4e1da');for(const x of[-.8,.8])for(const z of[-.33,.33])m(.08,.72,.08,x,0,z,t?'#80563a':'#26282a');
   if(t)for(const z of[-.75,.75]){m(1.8,.05,.34,0,.43,z,'#a6744a');for(const x of[-.7,.7])m(.07,.43,.28,x,0,z,'#80563a');}
   else for(const z of[-.78,.78])for(const x of[-.6,0,.6]){m(.42,.04,.42,x,.44,z,'#26282a');m(.42,.42,.03,x,.48,z+Math.sign(z)*.2,'#303336');for(const a of[-.17,.17])for(const b of[-.17,.17])m(.025,.44,.025,x+a,0,z+b,'#26282a');}
   g.cyl(.09,.07,.16,0,.78,0,'#0F4D5C',10);leaves(g,0,1.02,0,.15,.12,.15,50,.05,'#6d8f55','#E07B2E',.15,rng(3));}
  const r=g.mesh();r.scale.set(k,1,k);r.position.y=.05;return r;},
 cook(s){const g=new G(),L=s.d,st=s.opt.id==='ck-stone';g.box(.62,.86,L,0,0,0,st?'#b89a72':'#2c2f32');if(st){const R=rng(8);for(let y=0;y<4;y++)for(let z=-L/2+.14;z<L/2-.1;z+=.3)g.box(.02,.18,.26,.315,.03+y*.21,z+(y%2?.06:0),shade('#c9ab82',.8+R()*.35));}else for(let z=-L/2+.3;z<L/2;z+=.6){g.box(.01,.74,.56,.315,.06,z,'#383c40');g.box(.02,.02,.3,.33,.72,z,'#c7c9ca');}
  g.box(.7,.05,L+.06,0,.86,0,st?'#ded4c0':'#e8e6e0');g.box(.5,.1,.8,0,.91,-L*.18,'#1c1e20');g.cyl(.25,.25,.78,0,.62,-L*.18,'#8e9396',14,Math.PI/2);g.box(.03,.03,.6,.27,1.04,-L*.18,'#d8dadb');g.box(.36,.012,.44,0,.912,L*.27,'#9ba0a3');g.cyl(.012,.012,.26,-.2,.91,L*.27,'#c9cccd',8);const m=g.mesh();m.rotation.y=s.rot>0?0:Math.PI;return m;},
 fire(s){const g=new G(),k=Math.min(s.w,s.d)/3.2,st=s.opt.id==='fr-stone',R=rng(4);if(st){for(let y=0;y<2;y++)for(let i=0;i<12;i++){const a=(i+y*.5)*.5236;g.box(.27,.17,.18,Math.cos(a)*.5,y*.18,Math.sin(a)*.5,shade('#c4a173',.82+R()*.3),-a+Math.PI/2);}}else{g.cyl(.55,.28,.3,0,.14,0,'#8a4524',20);g.cyl(.2,.26,.14,0,0,0,'#6d351b',14);}
  const y0=st?.18:.42;for(let i=0;i<5;i++)g.box(.09,.09,.55,Math.cos(i)*.06,y0+.02*i,Math.sin(i)*.06,'#3b2a1f',i*1.26);for(let i=0;i<9;i++){const a=R()*6.28,d=R()*.18,h=.25+R()*.32,q=V(.07,0,0).applyAxisAngle(V(0,1,0),a),P=V(Math.cos(a)*d,y0+.08,Math.sin(a)*d);g.tri(P.clone().sub(q),P.clone().add(q),P.clone().add(V(0,h,0)),C(i%2?'#ff9a2e':'#ffcf5a'),V(0,1,0));}
  if(st)for(let i=0;i<14;i++){const a=Math.PI*.1+i*.262;if(i>5&&i<8)continue;g.box(.36,.42,.42,Math.cos(a)*1.32,0,Math.sin(a)*1.32,shade('#a5754b',.9+(i%2)*.12),-a+Math.PI/2);}
  else for(let i=0;i<4;i++){const a=.8+i*1.57,c=Math.cos(a)*1.22,z=Math.sin(a)*1.22,ry=-a-Math.PI/2+Math.PI;g.box(.6,.07,.56,c,.3,z,'#3a3f42',ry);g.box(.6,.5,.07,Math.cos(a)*1.48,.34,Math.sin(a)*1.48,'#444a4e',ry);g.box(.5,.3,.45,c,0,z,'#6b4c33',ry);}
  const m=g.mesh();m.scale.set(k,1,k);return m;},
 pool(s){const grp=new THREE.Group(),g=new G(),{w,d}=s,id=s.opt.id,h=id==='pl-plunge'?.55:.08,c=id==='pl-ground'?'#dccfb5':id==='pl-dark'?'#55585b':'#9a6a43',e=.35;
  g.box(w,h,e,0,0,d/2-e/2,c);g.box(w,h,e,0,0,-d/2+e/2,c);g.box(e,h,d-2*e,w/2-e/2,0,0,c);g.box(e,h,d-2*e,-w/2+e/2,0,0,c);if(id==='pl-plunge')for(let y=.05;y<.44;y+=.11){g.box(w+.02,.012,d+.02,0,y,0,'#6c4629');}
  if(w>2.6)for(let i=0;i<3;i++)g.box(e*.9,.012,.5-i*.02,w/2-e-.18-i*.3,h-.055-i*.001,0,shade(id==='pl-dark'?'#3a7a80':'#8fdbe0',1-i*.12));
  const ww=new THREE.Mesh(new THREE.BoxGeometry(w-2*e,h-.05,d-2*e).translate(0,(h-.05)/2,0),water(id==='pl-dark'?'#1f6f78':'#3fb6c6'));ww.receiveShadow=true;grp.add(g.mesh(),ww);return grp;},
 play(s){const g=new G(),k=Math.min(s.w/3,s.d/2.6),id=s.opt.id;
  if(id==='py-cubby'){const c='#a9774c';g.box(2.2,.3,2,0,0,0,'#6e4e35');g.box(1.6,1.3,.06,-.2,.3,-.7,c);g.box(.06,1.3,1.4,-1,.3,0,c);g.box(.06,1.3,1.4,.6,.3,0,c);g.box(.5,1.3,.06,-.75,.3,.7,c);g.box(.5,1.3,.06,.35,.3,.7,c);g.box(.6,.35,.06,-.2,1.25,.7,c);for(const q of[-1,1])g.box(1.2,.06,1.8,-.2+q*.44,1.86,0,'#0F4D5C',0,0,-q*.62);g.box(.7,.05,1.4,1.15,.55,.1,'#E07B2E',0,0,-.75);g.box(.4,.12,.4,-.2,0,1.12,'#8a6240');}
  if(id==='py-swing'){const c='#8d6340';for(const x of[-1.2,1.2])for(const q of[-1,1])g.box(.1,2.35,.1,x,0,q*.5,c,0,-q*.42);g.box(2.7,.12,.12,0,2.1,0,c);for(const x of[-.55,.55]){for(const a of[-.22,.22])g.box(.015,1.6,.015,x+a,.5,0,'#555');g.box(.5,.05,.2,x,.46,0,x<0?'#E07B2E':'#0F4D5C');}g.box(2.9,.03,2.4,0,0,0,'#a67c52');}
  if(id==='py-sand'){g.box(1.8,.12,1.8,-.5,.02,0,'#e3cfa0');for(const q of[-1,1]){g.box(2,.24,.14,-.5,0,q*.95,'#80573a');g.box(.14,.24,2,-.5+q*.95,0,0,'#80573a');}for(let i=0;i<5;i++)g.cyl(.17,.18,.15+i*.09,.85+(i%2)*.35,0,-.95+i*.48,'#a2754c',12);g.cyl(.12,.09,.18,-.7,.14,.2,'#E07B2E',12);}
  const m=g.mesh();m.scale.set(k,Math.max(.85,k),k);return m;},
 veg(s){const g=new G(),R=rng(6),steel=s.opt.id==='vg-steel',n=s.d>2?2:1,hz=s.d<s.w||n===2;for(let i=0;i<n;i++){const z=n===2?(i?.72:-.72)*s.d/2.6:0,W=hz?s.w:Math.min(s.w,1.1),D=n===2?.95:s.d,h=steel?.6:.45,c=steel?'#9fb0a8':'#8a603d';g.box(W,h-.06,D,0,0,z,'#4b3626');for(const q of[-1,1]){g.box(W,h,.06,0,0,z+q*(D/2-.03),c);g.box(.06,h,D,q*(W/2-.03),0,z,c);}
   if(steel)for(let x=-W/2;x<=W/2;x+=.12)for(const q of[-1,1])g.box(.04,h-.04,.02,x,.02,z+q*(D/2+.005),'#8a9c94');else for(const q of[-1,1])g.box(W+.01,.012,.075,0,h*.48,z+q*(D/2-.03),'#5d3f27');
   const a=Math.max(1,Math.round(W/.42)),b=Math.max(1,Math.round(D/.42));for(let p=0;p<a;p++)for(let r=0;r<b;r++){const X=((p+.5)/a-.5)*(W-.2),Z=z+((r+.5)/b-.5)*(D-.2),t=p%3;leaves(g,X,h+.12+(t===1?.14:0),Z,.16,t===1?.3:.14,.16,t===1?70:45,t===2?.08:.055,['#6fa043','#4d7f3a','#8bb35a'][t],t===1?'#d8402f':null,.12,R);}}
  return g.mesh();},
 water(s){const grp=new THREE.Group(),g=new G(),k=Math.min(s.w,s.d)/1.3;if(s.opt.id==='wt-bowl'){g.cyl(.6,.6,.05,0,0,0,'#83888a',24);g.cyl(.52,.24,.42,0,.05,0,'#4c5154',28);const w=new THREE.Mesh(new THREE.CylinderGeometry(.48,.48,.02,28).translate(0,.47,0),water('#7fb9c2'));grp.add(w);}
  else{const R=rng(9);g.cyl(.62,.62,.06,0,0,0,'#b9ad98',20);for(let i=0;i<9;i++){const a=i*.7;g.ball(.13+R()*.07,Math.cos(a)*.5,.09,Math.sin(a)*.5,shade('#9d9486',.8+R()*.4),1.2,.7,1,1);}g.ball(.34,0,.32,0,'#8d8375',1,1.15,.9,1);g.ball(.2,.24,.18,.12,'#a2978a',1,1,1,1);const w=new THREE.Mesh(new THREE.CylinderGeometry(.16,.3,.05,16).translate(0,.7,0),water('#a9dbe2'));grp.add(w);}
  grp.add(g.mesh());grp.scale.set(k,1,k);return grp;},
 path(s){const g=new G(),R=rng(5);s.pts.forEach(([x,z],i)=>s.opt.id==='pt-sleep'?g.box(.85,.05,.24,x-s.x,0,z-s.z,shade(s.opt.c,.85+R()*.3)):g.box(.5,.045,.5,x-s.x+(i%2?.07:-.07),0,z-s.z,shade(s.opt.c,.9+R()*.18)));return g.mesh();},
 wall(s){const g=new G(),R=rng(2),h=s.h,W=s.w,id=s.opt.id;if(id==='wl-rend'){g.box(W,h-.05,.18,0,0,0,s.opt.c);g.box(W,.05,.24,0,h-.05,0,'#f0ede6');}
  if(id==='wl-sand')for(let r=0;r<2;r++){const n=Math.round(W/.6),l=W/n;for(let i=0;i<n;i++)g.box(l-.012,h/2-.01,.2+R()*.04,-W/2+l*(i+.5),r*h/2,0,shade(s.opt.c,.82+R()*.3));}
  if(id==='wl-sleep'){for(let r=0;r<2;r++)g.box(W,h/2-.012,.1,0,r*h/2,0,shade(s.opt.c,r?1.05:.95));const n=Math.max(1,Math.round(W/2));for(let i=0;i<=n;i++)g.box(.08,h+.01,.14,-W/2+.04+(W-.08)*i/n,0,0,'#8f9699');}return g.mesh();},
 edge(s){const g=new G(),o=s.opt;s.segs.forEach(([a,b,c,d])=>{const l=Math.hypot(c-a,d-b);g.box(l,o.h,o.t,(a+c)/2-s.x,0,(b+d)/2-s.z,o.c,-Math.atan2(d-b,c-a));});return g.mesh();},
 light(s){const g=new G(),o=s.opt;s.pts.forEach(([x,z])=>{const X=x-s.x,Z=z-s.z;if(o.id==='lt-boll'){g.cyl(.045,.045,o.h,X,0,Z,o.c,10);g.cyl(.047,.047,.09,X,o.h-.13,Z,'#ffe9b0',10);}else{g.box(.11,o.h,.11,X,0,Z,o.c);g.box(.115,.1,.115,X,o.h-.17,Z,'#ffdf9a');}});return g.mesh();},
 fence(s){const g=new G(),{W,D}=s,o=s.opt,h=1.8,run=(l,x,z,ry)=>{const put=(w,H,d,a,y,b,c)=>{const p=V(a,0,b).applyAxisAngle(V(0,1,0),ry);g.box(w,H,d,x+p.x,y,z+p.z,c,ry);};
   if(o.id==='fn-col'){put(l,h-.06,.02,0,.03,0,o.c);put(l,.05,.06,0,h-.05,0,'#3a3e40');put(l,.05,.06,0,0,0,'#3a3e40');const n=Math.round(l/.2);for(let i=0;i<=n;i++)put(.05,h-.1,.035,-l/2+l*i/n,.05,0,'#545a5c');}
   if(o.id==='fn-slat'){for(let y=.06,i=0;y<h-.05;y+=.1,i++)put(l,.082,.025,0,y,0,shade(o.c,.88+(i*7%5)*.06));}
   if(o.id==='fn-pick'){const n=Math.round(l/.13);for(let i=0;i<n;i++)put(.1,h-.1,.02,-l/2+l*(i+.5)/n,.05,0,o.c);put(l,.08,.04,0,.35,-.03,'#ddd8cb');put(l,.08,.04,0,1.4,-.03,'#ddd8cb');}
   const n=Math.max(1,Math.round(l/2.4));for(let i=0;i<=n;i++)put(.07,h,.07,-l/2+l*i/n,0,-.04,o.id==='fn-pick'?'#ddd8cb':'#3f4446');};
  run(W,0,0,0);run(D,-W/2,D/2,Math.PI/2);run(D,W/2,D/2,-Math.PI/2);return g.mesh();},
 plant(s){const g=new G(),o=s.opt,R=rng(hash(s.k));plantPoints(s).forEach(([x,z,k])=>GROW[o.g](g,x,0,z,k,o,R));return g.mesh();},
 tree(s){const g=new G();tree(g,0,0,0,1,s.opt,rng(hash(s.k+s.opt.id)));return g.mesh();}};
B.shrub=B.plant;
export function build(s){const m=B[s.type](s),g=new THREE.Group();g.add(m);g.position.set(s.x,s.y||0,s.z);g.name=s.k+' '+s.opt.name;return g;}
export function soil(beds){const g=new THREE.Group();beds.forEach((b,i)=>{const m=slab(b.w,b.y,b.d,'gravel','#6b4a35',.8);m.position.set(b.x+(i?0:0),0,b.z);g.add(m);});return g;}
export function house(W){const g=new G(),f=W+3;g.box(f,2.7,.2,0,0,.12,'#e9e4d8');g.box(3.4,2.2,.05,0,.05,.01,'#2d3135');for(const x of[-.8,.8])g.box(1.5,2.05,.04,x,.12,0,'#7fa0ab');if(W>7)for(const q of[-1,1]){g.box(1.3,1.1,.04,q*(W/2-1),1,.01,'#2d3135');g.box(1.16,.96,.04,q*(W/2-1),1.07,0,'#86a5ae');}g.box(f+.4,.18,.5,0,2.7,0,'#3a3f42');return g.mesh();}
export function manual(p){if(p.kind!=='box'){const k=p.h/OPT[p.id].h;const m=plant(p.id,1);m.scale.setScalar(k);return m;}
 const g=new G();if(p.id==='paver')return slab(2,.05,2,'grid','#adb5bd');if(p.id==='wall'){const R=rng(1);for(let r=0;r<3;r++)for(let i=0;i<5;i++)g.box(.388,.19,.3,-.8+i*.4,r*.2,0,shade('#a5886a',.85+R()*.3));return g.mesh();}
 return B.roof({w:3,d:3,opt:OPT['rf-perg']});}
