/* A herd that really evolves. Every animal is an individual with two copies of ten genes for each trait.
   Nothing below says "grow thicker legs". Animals live, die and breed by the physics of their own bodies, and the herd changes, or dies out. */
var PB=self.PB=self.PB||{};
(()=>{"use strict";
const{exp,pow,sqrt,log,imul,cos,sin}=Math,L=10,clamp=(x,a,b)=>x<a?a:x>b?b:x;
/* a table for e^x, right to one part in a hundred million, because a run needs tens of millions of them */
const ET=new Float64Array(1281);for(let k=0;k<1281;k++)ET[k]=exp((k-640)/32);const fexp=x=>{if(!(x>-19.9&&x<19.9))return exp(x);const k=Math.round(x*32),r=x-k/32;return ET[k+640]*(1+r*(1+r*(.5+r*(1/6+r/24))))};PB._fexp=fexp;
/* traits: natural logs of "times the founder", except the preferred temperature, which is in degrees. sd = how much the starting herd varies */
const TR={
 size:{n:"Body weight",sd:.15,f:x=>Math.exp(x),lab:"weight"},
 legs:{n:"Leg length",sd:.05,f:x=>Math.exp(x),lab:"leg length"},
 thick:{n:"Leg thickness",sd:.05,f:x=>Math.exp(x),lab:"leg thickness"},
 coat:{n:"Warmth of the coat",sd:.12,f:x=>Math.exp(x),lab:"warmth of the coat"},
 heat:{n:"Best body temperature",sd:1,lin:1,f:x=>x,lab:"best temperature"}};
PB.HTR=TR;
PB.herdTraits=sp=>{const c=sp.c,wet=c.aquatic||c.loco==="swimmer",leg=!wet&&sp.a.limbs>0&&/quadruped|upright|theropod|hexapod|octopod|centauroid/.test(sp.plan);return["size",...(leg?["legs","thick"]:[]),sp.a.endo?"coat":"heat"]};
PB.HERD0={dT:0,g:1,hunt:1,lean:1,N:400,h2:.4,mut:1,grad:0,split:0,dT2:0,meet:0,gens:1500};
/* founder's numbers that the physics needs */
PB.herdOf=sp=>{const c=sp.c,M=sp.mass,/* adults above about 150 kg have few hunters, above a tonne almost none (Sinclair 2003 and later work) */pr=clamp(1-.85*log(M/150)/log(1000/150),.15,1),wet=c.aquatic||c.loco==="swimmer",AFR=sp.num.matur,lf=sp.num.life;return{M0:M,pr,sz:clamp(-.2*Math.log10(M/2),-.45,.4),T0:c.temp,g0:wet?0:c.g,endo:!!sp.a.endo,tb:sp.a.metab==="bird"?41:37,wet,tr:PB.herdTraits(sp),gen:sp.S.anc==="human"&&sp.mass>30?27:Math.max(.05,AFR+.29*Math.max(0,lf-AFR)),speed:sp.num.top||sp.num.swim||sp.num.fly||null}};

/* what one body can do in one place. x = {size,legs,thick,coat,heat}; E = {T,g,hunt,lean} */
/* one shared result, read at once and never kept: millions of bodies are tested in a run */
const HZ=["other","cold","hot","hunt","bone"],Q={H:new Float64Array(5),B:1,d:0,v:1,sf:99,live:1,need:1,share:1,res:1};PB.HZ=HZ;
PB.herdFit=(F,x,E,quick)=>{const o=Q,h=o.H,s=x.size||0,l=x.legs||0,t=x.thick||0;
 /* heat: what the body makes against what it loses. The gap a mammal can hold without extra effort grows with mass^0.19 (Riek & Geiser 2013) */
 let cold=0,hot=0;if(F.endo){const need=(F.tb-E.T>2?F.tb-E.T:2)/(F.tb-F.T0>2?F.tb-F.T0:2),B=need*fexp(-.19*s-(x.coat||0)+.15*l);o.B=B;if(B>1)cold=B-1;else hot=1/B-1}
 else{const d=E.T-F.T0-(x.heat||0);o.d=d;const w=1.6*(1-fexp(-d*d/50));if(d<0)cold=w;else hot=w}
 /* bones: strength grows with thickness squared, load with weight. 3 = the usual spare strength */
 let pb=0;o.sf=99;if(F.g0&&x.thick!==undefined){const sf=3*F.g0/E.g*fexp(2*t-s/3-.6*l),q=sf/1.1,q2=q*q;o.sf=sf;pb=.9/(1+q2*q2)}o.pb=pb;
 h[0]=.105;h[1]=.55*cold;h[2]=.75*hot;
 /* hunters: faster for its size is safer (longer legs help, heavier legs hinder). Size itself hides small animals and shields big ones, as the island rule suggests */
 const w=fexp(1.5*l-1.05*t);h[3]=.72*F.pr*E.hunt/(1+w*w)*fexp(F.sz*s);
 o.live=fexp(-(h[0]+h[1]+h[2]+h[3]))*(1-pb);if(quick)return o;
 /* food: needs grow with mass^0.75, a mouthful's share with mass^0.6; reserves last longer in big bodies (mass^0.25) */
 h[4]=-log(1-pb);o.need=fexp(.75*s-.1*l+.08*t)*(1+.5*cold);o.share=fexp(.6*s);o.res=fexp(.15*E.lean*s);return o};
/* 65,536 draws from a bell curve, evenly spaced through it, shuffled by picking at random */
const NT=(()=>{const n=65536,o=new Float64Array(n),lo=[-7.784894002430293e-3,-.3223964580411365,-2.400758277161838,-2.549732539343734,4.374664141464968,2.938163982698783],ld=[7.784695709041462e-3,.3224671290700398,2.445134137142996,3.754408661907416],ca=[-39.69683028665376,220.9460984245205,-275.9285104469687,138.357751867269,-30.66479806614716,2.506628277459239],cb=[-54.47609879822406,161.5858368580409,-155.6989798598866,66.80131188771972,-13.28068155288572],tail=p=>{const q=sqrt(-2*log(p));return(((((lo[0]*q+lo[1])*q+lo[2])*q+lo[3])*q+lo[4])*q+lo[5])/((((ld[0]*q+ld[1])*q+ld[2])*q+ld[3])*q+1)};for(let i=0;i<n;i++){const p=(i+.5)/n;if(p<.02425)o[i]=tail(p);else if(p>.97575)o[i]=-tail(1-p);else{const q=p-.5,r=q*q;o[i]=(((((ca[0]*r+ca[1])*r+ca[2])*r+ca[3])*r+ca[4])*r+ca[5])*q/(((((cb[0]*r+cb[1])*r+cb[2])*r+cb[3])*r+cb[4])*r+1)}}return o})();PB._nt=NT;
const FEC=3.2,HALF=1;
PB.Herd=class{
 constructor(F,o,seed){this.F=F;this.o=o=Object.assign({},PB.HERD0,o);this.r=PB.rng("herd"+seed);this.tr=F.tr;this.nt=F.tr.length;this.g=0;this.hist=[];this.out=null;this.spare=null;
  this.home={T:F.T0,g:F.g0||1,hunt:1,lean:1};this.sd=F.tr.map(k=>TR[k].sd);
  const h2=o.h2,va=h2,this_=this;/* start: additive variance h2, the rest is how life shaped each one */
  this.sg=this.sd.map(s=>s*sqrt(va/(2*L)));this.se=this.sd.map(s=>s*sqrt(1-h2));
  /* mutation adds about a thousandth of the non-genetic variance each generation */
  this.mu=.02;this.sm=this.sd.map(s=>s*sqrt(.001*o.mut*(1-Math.min(.9,h2))/(2*L*this.mu)));if(h2<=0)this.sm=this.sm.map(()=>0);
  /* the founder is taken to be well fitted to its home: whatever the model leaves out is assumed to balance the pulls it does include */
  const W=y=>{const x=Object.fromEntries(F.tr.map(k=>[k,y[k]||0])),q=PB.herdFit(F,x,this.home);const r=q.share*q.res/q.need;return log(q.live)+log(r*r/(r*r+HALF))};this.pull=F.tr.map((k,i)=>{const e=this.sd[i]*.5;return(W({[k]:e})-W({[k]:-e}))/(2*e)});this.vs=this.sd.map(s=>200*s*s);
  const q0=PB.herdFit(F,Object.fromEntries(F.tr.map(k=>[k,0])),this.home);this.s0=q0.live;const f=1/q0.live/FEC;this.food=sqrt(HALF*f/(1-f));/* food per founder that keeps the number steady at home */
  this.free=[];this.A=[];for(let i=0;i<o.N;i++){const a=new Float64Array(this.nt*L*2);for(let t=0;t<this.nt;t++)for(let j=0;j<2*L;j++)a[t*L*2+j]=this.n()*this.sg[t];this.A.push(this.body(a,[0,0,0,0],0))}
  this.log()}
 n(){return NT[this.r()*65536|0]}
 body(a,m,p){const x={size:0,legs:undefined,thick:undefined,coat:undefined,heat:undefined},tr=this.tr,se=this.se;let j=0;for(let t=0;t<tr.length;t++){let s=0;const e=j+2*L;for(;j<e;j++)s+=a[j];x[tr[t]]=s+this.n()*se[t]}return{a,m,p,x,f:this.r()<.5,w:0,sh:0,rn:0}}
 envOf(p,g=this.g){const o=this.o,at=AT,on=g<at?0:o.grad?clamp((g-at)/o.grad,0,1):1,dT=p?o.dT2:o.dT,G=(this.F.g0||1);return{T:this.F.T0+dT*on,g:G*(1+(o.g-1)*on),hunt:1+(o.hunt-1)*on,lean:1+(o.lean-1)*on}}
 /* 64 marker genes: two animals can have young only if enough of them match */
 like(a,b){let d=0;for(let i=0;i<4;i++){let v=a.m[i]^b.m[i];v-=v>>>1&0x55555555;v=(v&0x33333333)+(v>>>2&0x33333333);d+=imul(v+(v>>>4)&0x0f0f0f0f,0x01010101)>>>24}return 1-2*d/128}
 step(){if(this.out!=null)return;const o=this.o,g=++this.g,r=this.r,F=this.F,dead={other:0,cold:0,hot:0,hunt:0,bone:0};let born=0;
  const apart=o.split&&g>=AT;if(o.split&&g===AT)this.A.forEach(a=>a.p=r()<.5?1:0);
  const next=[],places=apart?[0,1]:[0];
  for(const p of places){const E=this.envOf(p),A=apart?this.A.filter(a=>a.p===p):this.A;if(!A.length)continue;
   let sh=0;for(const a of A){const q=PB.herdFit(F,a.x,E);a.sh=q.share;a.rn=q.res/q.need;sh+=q.share}const food=this.food*o.N/places.length;
   const dads=[],W=[];let w=0;for(const a of A){const R=food*a.sh/sh*a.rn;let f=R*R/(R*R+HALF),z=0;for(let t=0;t<this.nt;t++){const v=a.x[this.tr[t]];z+=-this.pull[t]*v-v*v/(2*this.vs[t])}f*=fexp(clamp(z,-6,1.2));a.w=Math.min(1,f);if(!a.f){dads.push(a);w+=a.w;W.push(w)}}
   if(!dads.length)continue;const pick=()=>{const u=r()*w;let lo=0,hi=W.length-1;while(lo<hi){const m=lo+hi>>1;W[m]<u?lo=m+1:hi=m}return dads[lo]};
   for(const a of A){if(!a.f)continue;let k=this.pois(2*FEC*a.w);while(k-->0){let d=null;for(let q=0;q<8;q++){const c=pick();if(this.like(a,c)>=QMIN){d=c;break}}if(!d)continue;born++;const y=this.child(a,d,p);
     const q=PB.herdFit(F,y.x,E,1);if(r()<q.live)next.push(y);else{this.free.push(y.a);const h=q.H;h[4]=-log(1-q.pb);let u=r()*(h[0]+h[1]+h[2]+h[3]+h[4]);for(let c=0;c<5;c++){u-=h[c];if(u<=0){dead[HZ[c]]++;break}}}}}}
  /* after the barrier falls, one animal in twenty crosses each generation */
  if(apart&&o.meet&&g>=o.meet)for(const a of next)if(r()<.05)a.p=1-a.p;
  for(const a of this.A)this.free.push(a.a);this.A=next;this.dead=dead;this.born=born;if(next.length<2||!next.some(a=>a.f)||!next.some(a=>!a.f)){this.out=g;this.A=[]}this.log()}
 pois(l){if(l<=0)return 0;const e=fexp(-l);let k=0,p=this.r();while(p>e){k++;p*=this.r()}return k}
 child(a,b,p){const n=this.nt*L*2,F=this.free,c=F.length?F.pop():new Float64Array(n),r=this.r,ga=a.a,gb=b.a;for(let i=0;i<n;){let v=r()*4294967296>>>0;const e=i+30<n?i+30:n;for(;i<e;i+=2){c[i]=ga[i+(v&1)];c[i+1]=gb[i+(v>>1&1)];v>>>=2}}
  if(this.sm[0]>0){let m=this.pois(this.mu*n);while(m-->0){const i=r()*n|0;c[i]+=this.n()*this.sm[i/(L*2)|0]}}
  const am=a.m,bm=b.m,q0=r()*4294967296>>>0,q1=r()*4294967296>>>0,q2=imul(q0^q1>>>7,2246822519)^q1<<9,q3=imul(q1^q0>>>11,3266489917)^q0<<5,m=[(am[0]&q0|bm[0]&~q0)>>>0,(am[1]&q1|bm[1]&~q1)>>>0,(am[2]&q2|bm[2]&~q2)>>>0,(am[3]&q3|bm[3]&~q3)>>>0];if(this.sm[0]>0&&r()<128*MUB){const i=r()*128|0;m[i>>5]=(m[i>>5]^1<<(i&31))>>>0}
  return this.body(c,m,p)}
 log(){const A=this.A,h={g:this.g,n:A.length,p:[0,0],m:[null,null],sd:[null,null],dead:this.dead,born:this.born};
  for(const p of[0,1]){const B=A.filter(a=>a.p===p);h.p[p]=B.length;if(!B.length)continue;h.m[p]=this.tr.map(k=>B.reduce((s,a)=>s+a.x[k],0)/B.length);h.sd[p]=this.tr.map((k,i)=>sqrt(B.reduce((s,a)=>s+(a.x[k]-h.m[p][i])**2,0)/B.length))}
  if(this.g%10===0)h.pts=(h.p[1]?[...A.filter(a=>a.p===0).slice(0,18),...A.filter(a=>a.p===1).slice(0,18)]:A.slice(0,26)).map(a=>[a.p,this.tr.map(k=>+a.x[k].toFixed(3))]);this.hist.push(h)}
 /* how many separate species: groups that can still have young together, directly or through others */
 species(){const S=this.A.slice().sort(()=>this.r()-.5).slice(0,90),id=S.map((_,i)=>i),f=i=>id[i]===i?i:id[i]=f(id[i]);for(let i=0;i<S.length;i++)for(let j=i+1;j<S.length;j++)if(this.like(S[i],S[j])>=QMIN)id[f(i)]=f(j);const c={};S.forEach((_,i)=>c[f(i)]=(c[f(i)]||0)+1);return Object.values(c).filter(n=>n>2).length||(S.length?1:0)}
 /* share of pairs, one from each side, that could still have young */
 cross(){const a=this.A.filter(x=>x.p===0),b=this.A.filter(x=>x.p===1);if(!a.length||!b.length)return null;let k=0;for(let i=0;i<300;i++)if(this.like(a[this.r()*a.length|0],b[this.r()*b.length|0])>=QMIN)k++;return k/300}
};
const QMIN=.45,MUB=2.2e-4,AT=PB.HERDAT=150;
/* how sure: one short label for every kind of claim on this site */
PB.CF={set:["Set by you","This one you chose. Everything below follows from it."],near:["From a relative","No careful measurement exists for this animal, so the figure comes from its nearest measured relative."],law:["Law","Settled science. It holds for every animal we know."],meas:["Measured","Taken from real measurements of this animal or many like it."],rule:["Rule of thumb","A trend fitted across many species. A single animal can sit well above or below it."],guess:["Lab estimate","Our own simplification, built from the science around it. Trust the direction more than the number."],open:["Unknown","Nobody knows yet, or experts disagree."]};
PB.cf=(k,extra)=>`<span class="cf cf-${k}" title="${PB.CF[k][1]}">${PB.CF[k][0]}${extra||""}</span>`;
/* ready-made situations */
PB.HERDS=[
 {id:"ice",n:"An ice age",s:"The whole world turns 12 °C colder, over 300 generations.",o:{dT:-12,grad:300}},
 {id:"hot",n:"Sudden heat",s:"The climate jumps 6 °C in one generation.",o:{dT:6}},
 {id:"heavy",n:"A heavier planet",s:"Gravity doubles. Every step lands twice as hard.",o:{g:2},land:1},
 {id:"fast",n:"More hunters",s:"Hunters become two and a half times as common.",o:{hunt:2.5}},
 {id:"safe",n:"No hunters",s:"Every hunter disappears, as on many islands.",o:{hunt:0}},
 {id:"split",n:"A mountain splits them",s:"Half end up on a side that is 8 °C colder. The two halves never meet again.",o:{split:1,dT2:-8}},
 {id:"few",n:"Only 50 left",s:"Nothing else changes, but the herd is tiny, so luck takes over.",o:{N:50}},
 {id:"none",n:"Nothing changes",s:"The control. Whatever happens here is only chance.",o:{}},
 {id:"copy",n:"No inheritance",s:"Gravity doubles, but young are nothing like their parents.",o:{g:2,h2:0},land:1}];
/* also runs as a background worker, so extra herds never slow the page */
if(typeof document==="undefined"&&typeof importScripts==="function"){PB.rng=s=>{let h=2166136261;for(const c of String(s))h=imul(h^c.charCodeAt(0),16777619);return()=>{h=imul(h^h>>>15,2246822507);h=imul(h^h>>>13,3266489909);return((h^=h>>>16)>>>0)/4294967296}};
 self.onmessage=e=>{const{F,o,seeds,id,live}=e.data;if(live){const h=new PB.Herd(F,o,live);let k=0;const send=()=>{self.postMessage({id,live,hist:h.hist.slice(k),out:h.out,end:h.g>=h.o.gens||h.out!=null,x:h.g>=h.o.gens||h.out!=null?h.cross():null});k=h.hist.length};while(h.g<h.o.gens&&h.out==null){h.step();if(h.g%20===0)send()}send();return}
 for(const s of seeds){const h=new PB.Herd(F,o,s);while(h.g<h.o.gens&&h.out==null)h.step();self.postMessage({id,s,out:h.out,x:h.cross(),hist:h.hist.filter(q=>q.g%20===0||q.g===h.g).map(q=>({g:q.g,n:q.n,m:q.m,p:q.p}))})}}}
})();
