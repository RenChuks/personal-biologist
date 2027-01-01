/* The Personal Biologist: the research bench, sums only. An experiment here always has a control: the same animals, the same luck numbers, the world left alone.
   Everything is pure arithmetic, so the test suite can check it without a screen. */
var PB=self.PB=self.PB||{};
(()=>{"use strict";
const{exp,log,sqrt,min,max,abs,round}=Math,clamp=(x,a,b)=>x<a?a:x>b?b:x,Z=1.959964,B=PB.bench={};
/* every number the engine had to assume. lo and hi are the range a sceptic could defend; the sensitivity test swings each one from end to end */
B.PARAMS=[
 {id:"h",n:"How strongly traits are passed on",u:"×",def:1,lo:.5,hi:1.5,st:.05,a:.1,b:2,s:"rule",g:"h2",d:"Multiplies the share passed on for every kind of trait. At ×1 that share is 45% for body shape, 33% for how the body works, 30% for behaviour and 25% for life history."},
 {id:"sd",n:"Differences between neighbours",u:"×",def:1,lo:.6,hi:1.6,st:.05,a:.2,b:3,s:"guess",d:"How much animals of one herd differ. At ×1, body weight differs by about 13% and leg length by 4.5%. Evolution has nothing to work with when everyone is the same."},
 {id:"ne",n:"Share of the herd that counts genetically",u:"%",k:100,def:.2,lo:.05,hi:.5,st:1,a:.01,b:1,s:"rule",g:"ne_ratio",d:"Some animals leave many young and most leave few, so a herd loses variety as if it were smaller than it is."},
 {id:"vm",n:"New variety from mutation",u:"",def:.001,lo:.0001,hi:.01,log:1,a:.00001,b:.05,s:"meas",g:"vm",d:"New inherited variation that appears each generation, as a share of the variation that is not inherited."},
 {id:"nloc",n:"Genes behind each trait",u:"",def:500,lo:50,hi:5000,log:1,a:5,b:20000,s:"guess",d:"With more genes behind a trait, it can go on changing for longer before it runs out."},
 {id:"vs",n:"How forgiving the old way of life is",u:"",def:20,lo:3,hi:60,log:1,a:2,b:400,s:"rule",g:"gamma",d:"How far a body can stray from what suits it before it pays. Measured in squared spreads: 20 is mild, 3 is strict."},
 {id:"ret",n:"How fast the rest of the body adjusts",u:"%",k:100,def:.04,lo:.01,hi:.1,st:.5,a:0,b:.5,s:"guess",d:"After one trait moves, everything around it has to be retuned. This is the share retuned each generation."},
 {id:"kk",n:"Deaths a problem causes",u:"×",def:1,lo:.5,hi:2,log:1,a:.1,b:5,s:"guess",d:"Multiplies the deaths caused by whatever the animals have not solved yet."},
 {id:"eff",n:"How much each trait helps",u:"×",def:1,lo:.6,hi:1.5,st:.05,a:.1,b:3,s:"guess",d:"Multiplies what a thicker coat, a longer leg or a stronger gut does about the problem."},
 {id:"beh",n:"How much behaviour softens the blow",u:"×",def:1,lo:0,hi:2,st:.1,a:0,b:3,s:"guess",d:"Animals move, shelter and change what they eat. At ×1 that takes off up to 30% of most problems."},
 {id:"R",n:"Young that live, per parent, in good times",u:"",def:null,lo:1.5,hi:6,st:.1,a:1.05,b:40,s:"rule",g:"",d:"How fast a herd can bounce back. We use 2.7 for birds and mammals and 4 for the rest."},
 {id:"N",n:"Animals at the start",u:"",def:null,top:1,lo:1/3,hi:3,rel:1,log:1,s:"set",d:"Your own number, tried at a third and at three times as many."}];
B.P=Object.fromEntries(B.PARAMS.map(p=>[p.id,p]));
B.NEW={k:"reddeer",E:{temp:-10},N:5000,gens:1000,over:100,seed:7,runs:200,as:{},y:"alive",q:"",pre:""};
B.opt=c=>{const a=Object.assign({},c.as),h=a.h==null?1:a.h;delete a.h;return{E:c.E,N:c.N,gens:c.gens,over:c.over||1,cyc:0,h,as:a}};
B.ctl=c=>Object.assign({},c,{E:{}});
/* ---------- intervals ---------- */
/* Wilson's interval for a share: honest even at 0 and 100%, where the school formula claims certainty */
B.wilson=(k,n)=>{if(!n)return[0,1];const p=k/n,d=1+Z*Z/n,m=(p+Z*Z/2/n)/d,h=Z/d*sqrt(p*(1-p)/n+Z*Z/4/n/n);return[max(0,m-h),min(1,m+h)]};
/* difference between two shares, Newcombe's method: built from the two Wilson intervals */
B.diffP=(k1,n1,k2,n2)=>{const p1=k1/n1,p2=k2/n2,[l1,u1]=B.wilson(k1,n1),[l2,u2]=B.wilson(k2,n2),d=p1-p2;return{d,lo:d-sqrt((p1-l1)**2+(u2-p2)**2),hi:d+sqrt((u1-p1)**2+(p2-l2)**2)}};
const ms=a=>{const n=a.length,m=a.reduce((s,x)=>s+x,0)/(n||1);return{n,m,v:n>1?a.reduce((s,x)=>s+(x-m)**2,0)/(n-1):0}};
/* Student's t for 95%, close enough from 2 degrees of freedom up (Cornish-Fisher) */
B.t95=f=>{if(f<1.5)return 12.7;if(f<2.5)return 4.303;const z=Z;return z+(z**3+z)/4/f+(5*z**5+16*z**3+3*z)/96/f/f+(3*z**7+19*z**5+17*z**3-15*z)/384/f**3};
/* difference between two averages, Welch's method: the two groups may differ in size and scatter */
B.diffM=(a,b)=>{const x=ms(a),y=ms(b),d=x.m-y.m;if(x.n<2||y.n<2)return{d,lo:NaN,hi:NaN,a:x,b:y};const p=x.v/x.n,q=y.v/y.n,se=sqrt(p+q),f=(p+q)**2/(p*p/(x.n-1)+q*q/(y.n-1)||1),t=B.t95(f);return{d,lo:d-t*se,hi:d+t*se,se,a:x,b:y}};
const T=120,endOf=(X,i)=>X.R.filter(r=>r.out<0).map(r=>r.Z[T*X.ax.length+i]);
/* read an experiment against its control. Traits come from populations that lived, so they describe survivors */
B.read=(X,C)=>{const a=X.R.filter(r=>r.out<0).length,c=C.R.filter(r=>r.out<0).length,n=X.R.length,m=C.R.length,A=PB.FA,tr=X.ax.map((k,i)=>{const D=B.diffM(endOf(X,i),endOf(C,i)),f=x=>A[k].lin?x:100*(exp(x)-1);return{k,D,sd:D.d/A[k].sd,pc:f(D.d),lo:f(D.lo),hi:f(D.hi),lin:A[k].lin?1:0,sig:D.lo>0||D.hi<0,sp:sqrt(D.a.v)}});
 return{n,m,alive:a,ctl:c,wa:B.wilson(a,n),wc:B.wilson(c,m),dP:B.diffP(a,n,c,m),tr:tr.slice().sort((x,y)=>abs(y.sd)-abs(x.sd)),by:Object.fromEntries(tr.map(t=>[t.k,t]))}};
/* one number out of a set of runs: the share alive, or the average change in one trait */
B.score=(X,y)=>{const n=X.R.length,L=X.R.filter(r=>r.out<0);if(y==="alive"){const[lo,hi]=B.wilson(L.length,n);return{v:100*L.length/n,lo:100*lo,hi:100*hi,n}}const i=X.ax.indexOf(y),q=ms(L.map(r=>r.Z[T*X.ax.length+i])),se=sqrt(q.v/(q.n||1)),t=B.t95(q.n-1),f=PB.FA[y].lin?x=>x:x=>100*(exp(x)-1);return q.n<2?{v:NaN,lo:NaN,hi:NaN,n:q.n}:{v:f(q.m),lo:f(q.m-t*se),hi:f(q.m+t*se),n:q.n}};
/* how much of the scatter between runs is luck, and how much is what nobody has measured: run again with every unknown fixed */
B.split=(X,X0,y)=>{const g=X=>y==="alive"?null:ms(X.R.filter(r=>r.out<0).map(r=>r.Z[T*X.ax.length+X.ax.indexOf(y)])).v;if(y==="alive"){const a=X.R.filter(r=>r.out<0).length/X.R.length,b=X0.R.filter(r=>r.out<0).length/X0.R.length;return{a,b}}const v=g(X),w=g(X0);return{luck:v>0?clamp(w/v,0,1):1}};
/* settings for the sensitivity test: each assumption at both ends, everything else left alone */
B.swings=(c,F)=>B.PARAMS.filter(p=>!(p.id==="R"&&F.R==null)).map(p=>{const cur=p.id==="N"?c.N:c.as[p.id]!=null?c.as[p.id]:p.id==="R"?F.R:p.def,at=v=>p.id==="N"?Object.assign({},c,{N:max(4,round(v))}):Object.assign({},c,{as:Object.assign({},c.as,{[p.id]:v})}),lo=p.rel?cur*p.lo:min(p.lo,cur),hi=p.rel?cur*p.hi:max(p.hi,cur);return{p,cur,lo,hi,A:at(lo),B:at(hi)}});
/* levels for "where does it break?": from no change to the far end of one dial */
B.levels=(c,k)=>{const p=PB.FP[k],v=c.E[k],z=p.z,end=v!=null&&v!==z?(v>z?p.hi:p.lo):p.hi!==z?p.hi:p.lo,n=9,L=[];for(let i=0;i<n;i++){const x=z+(end-z)*i/(n-1),r=round(x/p.st)*p.st;L.push(+r.toFixed(3))}return[...new Set(L)]};
/* the level at which half the populations are lost: a straight line between the two nearest points, with the band the intervals allow */
B.half=(xs,S)=>{const cross=f=>{for(let i=1;i<xs.length;i++){const a=f(S[i-1]),b=f(S[i]);if(a>=50&&b<50)return xs[i-1]+(xs[i]-xs[i-1])*(a-50)/(a-b)}return null};return{x:cross(s=>s.v),a:cross(s=>s.lo),b:cross(s=>s.hi)}};
/* was the prediction right? Written down before the run, judged by the interval and not by eye */
B.judge=(pre,y,r)=>{const[lo,hi]=y==="alive"?[100*r.dP.lo,100*r.dP.hi]:r.by[y]?[r.by[y].lo,r.by[y].hi]:[NaN,NaN];if(!isFinite(lo))return"none";const now=lo>0?"up":hi<0?"down":"flat";if(!pre)return now;return pre===now?"yes":pre==="flat"||now!=="flat"?"no":"open"};
/* ---------- a link that holds the whole experiment ---------- */
const KEYS=["k","E","N","gens","over","seed","runs","as","y","pre","q"];
B.enc=c=>{const o={};KEYS.forEach(k=>{if(JSON.stringify(c[k])!==JSON.stringify(B.NEW[k]))o[k]=c[k]});return btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")};
/* links come from strangers, so every value is checked and put back in range */
B.dec=s=>{try{const o=JSON.parse(decodeURIComponent(escape(atob(String(s).replace(/-/g,"+").replace(/_/g,"/")))));return B.clean(o)}catch(e){return null}};
const num=(x,a,b,d)=>{x=+x;return isFinite(x)?clamp(x,a,b):d};
B.clean=o=>{const N=B.NEW;o=o&&typeof o==="object"?o:{};const c={k:PB.SPECIES.some(s=>s.k===o.k)?o.k:N.k,E:{},N:round(num(o.N,10,1e6,N.N)),gens:round(num(o.gens,10,20000,N.gens)),over:round(num(o.over,1,20000,N.over)),seed:round(num(o.seed,0,1e9,N.seed)),runs:round(num(o.runs,50,1000,N.runs)),as:{},y:o.y==="alive"||PB.FA[o.y]?o.y:N.y,q:String(o.q||"").slice(0,240),pre:/^(up|down|flat)$/.test(o.pre)?o.pre:""};const E=o.E&&typeof o.E==="object"?o.E:N.E;for(const k of Object.keys(E).slice(0,4))if(PB.FP[k]){const p=PB.FP[k];c.E[k]=num(E[k],p.lo,p.hi,p.z)}const a=o.as&&typeof o.as==="object"?o.as:{};for(const p of B.PARAMS)if(p.id!=="N"&&a[p.id]!=null)c.as[p.id]=num(a[p.id],p.a,p.b,p.def);if(a.h2&&typeof a.h2==="object"){const h={};for(const k of Object.keys(a.h2))if(PB.FA[k])h[k]=num(a.h2[k],0,1,.33);if(Object.keys(h).length)c.as.h2=h}return c};
/* fields a CSV reader cannot mistake for a formula */
B.csv=(X,C)=>{const A=PB.FA,n=X.ax.length,row=(g,S)=>S.R.map((r,i)=>[g,i+1,r.out<0?1:0,r.out<0?"":r.out,round(r.N[T]),...S.ax.map((_,j)=>r.Z[T*n+j].toFixed(5))].join(","));return["group,run,survived,extinct_at_generation,final_number,"+X.ax.map(k=>k+(A[k].lin?"_degC":"_ln_change")).join(","),...row("changed_world",X),...row("control",C)].join("\n")};
B.rcode=c=>`# Reads the CSV from The Personal Biologist and repeats the main comparison
d <- read.csv("experiment.csv")
d$group <- factor(d$group, levels = c("control", "changed_world"))

# survival: share of populations alive in each group, and the difference
tab <- table(d$group, d$survived); print(tab)
prop.test(x = c(sum(d$survived[d$group == "changed_world"]), sum(d$survived[d$group == "control"])),
          n = c(sum(d$group == "changed_world"), sum(d$group == "control")))

# traits: Welch's t test among the populations that lived
alive <- subset(d, survived == 1)
traits <- names(d)[6:ncol(d)]
res <- t(sapply(traits, function(v) {
  if (min(table(alive$group)) < 2) return(c(NA, NA, NA))
  k <- t.test(alive[[v]] ~ alive$group)
  -c(diff = k$estimate[[1]] - k$estimate[[2]], low = k$conf.int[2], high = k$conf.int[1])
}))
round(res, 4)   # natural logs: exp(x) - 1 gives the change as a share
`;
})();
