/* What one change causes, step by step: the quantity, the formula, and how sure we are. */
var PB=(typeof self!=="undefined"?self:window).PB=(typeof self!=="undefined"?self:window).PB||{};
(()=>{"use strict";
const sig=(x,n=2)=>{const v=+x.toPrecision(n);return v>=1000?v.toLocaleString("en-GB"):String(v)},pc=k=>{const d=Math.round((k-1)*100);return(d>0?"+":"−")+Math.abs(d)+"%"},X=k=>k>=1.1||k<=.91?(k>=1?"×"+ +k.toPrecision(2):"÷"+ +(1/k).toPrecision(2)):pc(k);
const W=x=>sig(x)+" W",KM=x=>sig(x)+" km/h",KG=x=>PB.fmtMass(x),D=x=>sig(x)+"/km²";
/* every quantity the lab computes, what it is built from, and the rule that links them */
const N=[
 {id:"mass",n:"Weight",g:s=>s.mass,f:KG,root:1},
 {id:"len",n:"Body length",g:s=>s.dim.m,f:x=>PB.fmtLen(x),from:"mass",r:"Length grows as the cube root of weight, if the shape stays the same.",c:"law"},
 {id:"bmr",n:"Resting energy",g:s=>s.num.BMR,f:W,from:"mass",r:s=>s.a.endo?"Resting energy ≈ 3.4 × weight^0.75 (Kleiber's law). Each kilogram of a big animal is cheaper to run than each kilogram of a small one.":"Cold-blooded: about a seventh of a warm-blooded animal of the same weight and temperature, and lower still when cool.",c:"rule"},
 {id:"food",n:"Food a day",g:s=>s.num.food,f:KG,from:"bmr",r:s=>`Out in the world it burns about ${s.a.endo?"3":"1.6"} times resting, and that is converted into the food it actually eats.`,c:"rule"},
 {id:"range",n:"Home range",g:s=>s.num.range,f:x=>sig(x)+" km²",from:"food",r:"More food means more ground to find it on, and meat-eaters need the most for each kilogram.",c:"rule"},
 {id:"dens",n:"How many fit in an area",g:s=>s.num.dens,f:D,from:"food",r:"A patch of land only grows so much food, so heavier animals are thinner on the ground (Damuth's rule).",c:"rule"},
 {id:"heart",n:"Resting heart rate",g:s=>s.num.heart,f:x=>sig(x)+" bpm",from:"mass",r:"Heart rate ≈ 241 × weight^−0.25 in mammals. Big hearts beat slowly.",c:"rule"},
 {id:"life",n:"Lifespan",g:s=>s.num.life,f:x=>PB.fmtTime(x),from:"heart",r:"Slower bodies live longer. Most mammals get a broadly similar number of heartbeats.",c:"rule"},
 {id:"top",n:"Top speed",g:s=>s.num.top,f:KM,from:"mass",r:"Speed peaks in the middle: muscle grows with weight, but a big body runs out of fuel before it reaches its top speed (Hirt and others, 2017).",c:"rule"},
 {id:"walk",n:"Walking speed",g:s=>s.num.walk,f:KM,from:"len",r:"A leg swings like a pendulum, so comfortable speed goes with the square root of leg length.",c:"law"},
 {id:"brain",n:"Brain",g:s=>s.num.brain&&s.num.brain/1000,f:KG,from:"mass",r:"Brain size tracks body size with an exponent near two thirds, and the lab moves it from there.",c:"rule"},
 {id:"fly",n:"Flight speed",g:s=>s.num.fly,f:KM,from:"mass",r:"Heavier fliers must fly faster to stay up, and thicker air lets them fly slower.",c:"rule"},
 {id:"swim",n:"Swimming speed",g:s=>s.num.swim,f:KM,from:"mass",r:"Bigger swimmers are faster, up to a limit set by how fast their own body length can pass through water.",c:"rule"}];
const byId=Object.fromEntries(N.map(x=>[x.id,x]));
/* limits the body runs into: these come from the lab's own strength and flight checks */
const lim=s=>{const o={};(s.gauges||[]).forEach(g=>o[g.id]=g);return o};
/* where a single number comes from, read off the note the engine already writes */
PB.cfOf=n=>{n=String(n||"");
 if(/^Set by you/.test(n))return"set";
 if(/Borrowed from .*relative|a close relative/.test(n))return"near";
 if(/Recorded for|AnAge|were counted|usually quoted|Scaled from a typical adult|The longest on record|Taken from|measured in/.test(n))return"meas";
 if(/cube root|Chlorophyll|density of water|as dense as water|Square-cube/.test(n))return"law";
 if(/Warm-blooded\.|Cold-blooded\.|Inherited /.test(n))return"meas";
 if(/Rough scaling|Where the light|strongest|hypothesis|one careful model/.test(n))return"guess";
 if(/Kleiber|241 ×|53\.5 ×|Damuth|Alerstam|Hirt|rule fitted|fitted to|roughly|about a sixth|trend|Smaller animals breed faster|Field metabolism|Bergmann|law:/.test(n))return"rule";
 if(/hypothesis|one careful model|could take/.test(n))return"guess";
 if(/estimate|Estimated|An estimate/i.test(n))return"guess";
 return n?"rule":"guess"};
PB.chain=(A,B)=>{const out=[],seen={};
 const val=(q,s)=>{try{const v=q.g(s);return v==null||!isFinite(v)||v<=0?null:v}catch(e){return null}};
 for(const q of N){const a=val(q,A),b=val(q,B);if(a==null||b==null)continue;const k=b/a;if(Math.abs(Math.log(k))<.02)continue;seen[q.id]={q,a,b,k}}
 const ord=[];const push=id=>{const e=seen[id];if(!e||e.done)return;e.done=1;if(e.q.from&&seen[e.q.from]&&!seen[e.q.from].done)push(e.q.from);ord.push(e)};N.forEach(q=>push(q.id));
 ord.forEach(e=>{const q=e.q,par=q.from&&seen[q.from];out.push({root:q.root,id:q.id,n:q.n,a:q.f(e.a),b:q.f(e.b),k:e.k,x:X(e.k),r:typeof q.r==="function"?q.r(B):q.r,c:q.c,dep:par?byId[q.from].n:null,root:!!q.root})});
 /* then what it costs the body */
 const LA=lim(A),LB=lim(B);Object.keys(LB).forEach(id=>{const g=LB[id],p=LA[id];if(!p||Math.abs(g.r-p.r)<.04)return;out.push({id:"lim"+id,n:g.n,a:Math.round(p.r*100)+"% of the limit",b:Math.round(g.r*100)+"% of the limit",k:g.r/p.r,x:X(g.r/p.r),r:g.why||"",c:"guess",lim:1,bad:g.r>1})});
 const SA=(A.shape&&A.shape.rows)||[],SB=(B.shape&&B.shape.rows)||[];SB.forEach(r=>{const p=SA.find(z=>z.id===r.id);if(r.v==null||!p||p.v==null||Math.abs(Math.log(Math.max(1e-9,r.v)/Math.max(1e-9,p.v)))<.05)return;if(seen[r.id])return;out.push({id:"sh"+r.id,n:PB.DIAL[r.id]?PB.DIAL[r.id].n:r.id,a:sig(p.v),b:sig(r.v),k:r.v/p.v,x:X(r.v/p.v),r:r.t,c:"guess",bad:r.lv>1})});
 return out};
PB.chainH=(A,B,what)=>{const C=PB.chain(A,B);if(C.length<2)return"";if(C.length>9)C.length=9;const esc=PB.esc,cf=PB.cf;
 return`<div class="cha"><h4>What that caused</h4><p class="small muted">Each step is worked out from the one above it. Hover or tap a label to see what it means.</p>
 <ol class="chl">${(what?[{head:1,n:what}]:[]).concat(C).map((s,i)=>s.head?`<li class="h"><div class="chb"><b>${esc(s.n)}</b><span class="small muted">your change</span></div></li>`:
  `<li${s.bad?' class="bad"':""}><div class="chb"><div class="cht"><b>${esc(s.n)}</b><em>${esc(s.a)} → ${esc(s.b)}</em><i class="${s.k>1?"up":"dn"}">${esc(s.x)}</i></div>${s.r?`<p>${esc(s.r)}</p>`:""}<div class="chf">${s.root?`<span class="cf cf-law" title="This is the change you made.">Your change</span>`:cf(s.c)}${s.dep?`<span class="small muted">follows from ${esc(s.dep.toLowerCase())}</span>`:""}</div></div></li>`).join("")}</ol></div>`};
})();
