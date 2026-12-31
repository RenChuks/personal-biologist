/* The page for the evolving herd: pick what happens, watch every animal, then see whether it was selection or luck */
window.PB=window.PB||{};
(()=>{"use strict";
let U,$,esc,st,run=null,W=null,job=0;const lc=s=>s?s[0].toLowerCase()+s.slice(1):s,cap=s=>s?s[0].toUpperCase()+s.slice(1):s,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),TR=PB.HTR,AT=PB.HERDAT;
const COL=["#6ff0b0","#f2c14e"],RAIL=["","A","B"];
const PICK=["human","neanderthal","reddeer","wolf","lion","mouse","rabbit","horse","afele","brownbear","crocodile","komodo","chicken","trex"];
const S0=()=>{const h=st.herd;return h.k&&PB.stockS(h.k)?PB.stockS(h.k):JSON.parse(JSON.stringify(st.S))};
const H=()=>st.herd=Object.assign({k:"reddeer",id:"heavy",o:null,t:null,seed:1},st.herd||{});
/* years, said the way people say them */
const yrs=y=>y>=1e6?(+(y/1e6).toPrecision(2))+" million years":y>=1000?(+(y).toPrecision(2)).toLocaleString("en-GB")+" years":Math.round(y)+" years";
const skinOnly=sp=>!/fur|feathers/.test(sp.form.cov);
const tn=(k,sp)=>k==="coat"&&skinOnly(sp)?"Insulation (fat and hair)":TR[k].n;
const val=(k,x)=>k==="heat"?(x>0?"+":x<0?"−":"")+Math.abs(x).toFixed(1)+" °C":(x=Math.round((Math.exp(x)-1)*100),x>0?"+"+x+"%":x<0?"−"+-x+"%":"no change");
/* the average animal of the herd, as a body the lab can draw */
const bodyS=(S,sp,m)=>{const q=JSON.parse(JSON.stringify(S)),sh=Object.assign({},q.sh),g=k=>{const i=run.F.tr.indexOf(k);return i<0||!m?0:m[i]},mul=(id,v)=>{const D=PB.DIAL[id];if(D.ok(sp))sh[id]=+clamp(PB.dialVal(sh,id)*v,D.a,D.b).toFixed(3)};if(!m)return q;
 mul("legs",Math.exp(g("legs")));mul("thick",Math.exp(g("thick")));if(skinOnly(sp))mul("bulk",clamp(1+.3*(Math.exp(g("coat"))-1),.8,1.35));else mul("coat",Math.exp(g("coat")));
 const a=PB.shapeMass(q.sh||{}),b=PB.shapeMass(sh);sh.size=+clamp(PB.dialVal(q.sh,"size")*Math.exp(g("size"))*a/b,PB.DIAL.size.a,PB.DIAL.size.b).toFixed(3);q.sh=PB.cleanSh(sh);return q};

const RE={
 size:{cold:["a big body loses heat more slowly for its weight","a small body has less to keep warm"],hot:["a big body warms up more slowly","a small body sheds heat faster"],hunt:["bigger animals are harder to bring down","small animals are easier to hide"],bone:["",`a lighter body puts less load on its bones`],food:["big bodies last longer without food","small bodies need less food"]},
 legs:{cold:["","short legs lose less heat"],hot:["long legs shed heat",""],hunt:["long legs run faster",""],bone:["","short legs bend less, so they break less"],food:["long legs walk more cheaply",""]},
 thick:{hunt:["","light legs swing faster"],bone:["thick bones break less often",""],food:["","light legs cost less to carry"],cold:["",""],hot:["",""]},
 coat:{cold:["warmth saves food and lives",""],hot:["","less insulation lets heat out"],hunt:["",""],bone:["",""],food:["warmth saves food",""]},
 heat:{cold:["","bodies that work best when cool stay active in the new climate"],hot:["bodies that work best when hot stay active in the new climate",""],hunt:["",""],bone:["",""],food:["",""]}};
/* which cause pushed a trait: the change in each pull between the old world and the new */
function pulls(F,k,E0,E1){const f=(E,e)=>{const x=Object.fromEntries(F.tr.map(t=>[t,t===k?e:0])),q=PB.herdFit(F,x,E),h=q.H,r=q.share*q.res/q.need;return{cold:-h[1]+0,hot:-h[2],hunt:-h[3],bone:-h[4],food:Math.log(r*r/(r*r+1))}},d=TR[k].sd*.6,a=[E0,E1].map(E=>{const p=f(E,d),m=f(E,-d);return Object.fromEntries(Object.keys(p).map(c=>[c,(p[c]-m[c])/(2*d)]))});return Object.fromEntries(Object.keys(a[0]).map(c=>[c,[a[1][c]-a[0][c],a[1][c]]]))}
function why(k,up,p){const F=run.F,E0=run.h.home,E1=run.h.envOf(p,1e6),P=pulls(F,k,E0,E1),L=Object.entries(P).map(([c,[d,now]])=>[c,up?d:-d,now]).filter(x=>x[1]>.02).sort((a,b)=>b[1]-a[1]);
 for(const[c,,now]of L){const lost=up?now<=.001:now>=-.001,t=RE[k][c]&&RE[k][c][up?0:1];if(t&&!lost)return t;const o=RE[k][c]&&RE[k][c][up?1:0];if(o&&c==="hunt"&&run.o.hunt<1)return`${o}, and with no hunters that stopped paying`}
 return""}

function stop(){if(run){cancelAnimationFrame(run.raf);clearTimeout(run.tm)}if(W){W.forEach(w=>w.terminate());W=null}job++}
function draw(){const h=H(),out=$("#exOut"),lab=PB.evolve(st.S);stop();run=null;const L=[["",`The one in your lab: ${lc(lab.common)}`],...PICK.filter(k=>PB.stockOf(k)).map(k=>[k,cap(PB.stockOf(k).n)])];
 out.innerHTML=`<h3>Evolve a herd</h3><p class="muted" style="max-width:74ch">Here nothing is decided for you. Hundreds of animals live, die and have young, each with its own genes. Change their world and see what the herd becomes, or whether it survives.</p>
 <div class="split hd"><div class="panel pad"><label class="f" for="hdK">1. Who</label><select id="hdK">${L.map(([k,n])=>`<option value="${k}"${k===(h.k||"")?" selected":""}>${esc(n)}</option>`).join("")}</select>
 <div class="f" style="margin-top:14px" id="hdL">2. What happens to them</div><div class="hdq" role="radiogroup" aria-labelledby="hdL" id="hdQ"></div>
 <details class="hdr"${h.id==="own"?" open":""}><summary>Set your own rules</summary><div id="hdO"></div></details>
 <button class="btn pri big" id="hdGo" style="width:100%;margin-top:14px">3. Let them live</button></div>
 <div id="hdR"></div></div>${about()}`;
 rules();idle();
 $("#hdK").onchange=e=>{H().k=e.target.value;st.herd.o=null;if(st.herd.id==="own")st.herd.id="heavy";U.save();rules();idle()};$("#hdGo").onclick=()=>{st.herd.seed=(st.herd.seed||0)+1;start()}}
const SL=[["dT","Climate change",-20,15,1,v=>(v>0?"+":v<0?"−":"")+Math.abs(v)+" °C"],["g","Gravity",.3,3,.1,v=>v+" times"],["hunt","Hunters",0,4,.25,v=>v===0?"none":v===1?"as now":v+" times"],["lean","Hungry seasons",0,3,.25,v=>v===0?"none":v===1?"as now":v+" times as hard"],["N","Animals at the start",20,600,10,v=>v],["h2","How much is inherited",0,.8,.05,v=>Math.round(v*100)+"%"],["mut","New mutations",0,20,1,v=>v===0?"none":v===1?"normal":v+" times"],["grad","Generations the change takes",0,1000,50,v=>v||"at once"],["split","Split by a mountain",0,1,1,v=>v?"yes":"no"],["dT2","Climate on the far side",-20,15,1,v=>(v>0?"+":v<0?"−":"")+Math.abs(v)+" °C"],["meet","They meet again at generation",0,1400,100,v=>v||"never"]];
const optsNow=()=>{const h=H(),b=PB.HERDS.find(x=>x.id===h.id);return Object.assign({},PB.HERD0,b?b.o:{},h.id==="own"?h.o:{})};
function rules(){const h=H(),sp=PB.evolve(S0()),F=PB.herdOf(sp),land=F.tr.includes("thick"),o=optsNow();if(!land&&(PB.HERDS.find(x=>x.id===h.id)||{}).land)h.id="ice";
 $("#hdQ").innerHTML=PB.HERDS.filter(x=>land||!x.land).map(x=>`<button role="radio" aria-checked="${h.id===x.id}" data-hd="${x.id}"><b>${esc(x.n)}</b><span>${esc(x.s)}</span></button>`).join("");
 $("#hdO").innerHTML=SL.filter(([k])=>k!=="g"||land).map(([k,n,a,b,s,f])=>`<label class="f" for="hd-${k}">${n}</label><div class="rng"><input type="range" id="hd-${k}" data-hs="${k}" min="${a}" max="${b}" step="${s}" value="${o[k]}"><output>${f(o[k])}</output></div>`).join("");
 $("#hdQ").onclick=e=>{const b=e.target.closest("[data-hd]");if(!b)return;H().id=b.dataset.hd;st.herd.o=null;st.herd.t=null;U.save();rules();start()};
 $("#hdO").oninput=e=>{const k=e.target.dataset.hs;if(!k)return;const n=optsNow();n[k]=+e.target.value;H().id="own";st.herd.o=n;e.target.nextElementSibling.textContent=SL.find(x=>x[0]===k)[5](n[k]);$$q("[data-hd]").forEach(b=>b.setAttribute("aria-checked","false"));U.save()}}
const $$q=s=>[...document.querySelectorAll(s)];
function idle(){stop();const S=S0(),sp=PB.evolve(S);run=null;$("#hdR").innerHTML=`<div class="hdp">${U.thumb(sp.form,S,sp.id)}<div><h4>${esc(sp.common)}</h4><p>${esc(PB.fmtMass(sp.mass))}. This is the average animal of the starting herd. No two are the same: a few run a little faster, a few hold heat a little better.</p><p class="muted">Pick something to happen to them, or press “Let them live”.</p></div></div>`}

function start(){stop();const h=H(),S=S0(),sp=PB.evolve(S),F=PB.herdOf(sp),o=optsNow();run={S,sp,F,o,h:{F,o,g:0,out:null,hist:[],x:null,home:{T:F.T0,g:F.g0||1,hunt:1,lean:1},envOf(p,g){return PB.Herd.prototype.envOf.call(this,p,g)},cross(){return this.x}},buf:[],end:0,reps:[],done:false,seed:h.seed,id:h.id};run.t=h.t&&F.tr.includes(h.t)?h.t:({ice:"coat",hot:"coat",heavy:"thick",fast:"legs",safe:"size",split:"coat",copy:"thick"})[h.id]||"size";if(!F.tr.includes(run.t))run.t=F.tr.includes("heat")?"heat":"size";U.save();
 $("#hdR").innerHTML=`<div class="hds"><div aria-live="off"><b id="hdG">Generation 0</b><span id="hdN"></span></div><button class="btn sm" id="hdSk">Skip to the end</button></div>
 <div class="seg" id="hdT" role="group" aria-label="What to follow">${F.tr.map(k=>`<button data-ht="${k}" aria-pressed="${k===run.t}">${esc(tn(k,sp))}</button>`).join("")}</div>
 <div class="hdc"><canvas id="hdC" role="img" aria-label="Every dot is one animal. Time runs to the right."></canvas></div>
 <p class="small muted" style="margin:6px 0 0">Every dot is one animal. The line is the average.${o.split?` <span style="color:${COL[0]}">Green</span> stayed, <span style="color:${COL[1]}">amber</span> is beyond the mountain.`:""} The band below shows how many are alive.</p><div id="hdV" aria-live="polite"></div>`;
 $("#hdT").onclick=e=>{const b=e.target.closest("[data-ht]");if(!b)return;run.t=b.dataset.ht;H().t=run.t;$$q("[data-ht]").forEach(x=>x.setAttribute("aria-pressed",x===b));paint();if(run.done)luck()};
 $("#hdSk").onclick=()=>{run.skip=1};
 if(innerWidth<900)$("#hdR").scrollIntoView({block:"start",behavior:"smooth"});
 reps();frame()}
/* four more herds, same world, different luck. In a background thread where the browser allows one */
const SEEDS=()=>[1,2,3,4].map(i=>run.seed*100+i);
function reps(){const j=++job,R=run,add=d=>{if(j!==job||R!==run)return;R.reps.push(d);if(R.done){luck();verdict()}};R.add=add;
 const got=d=>{if(j!==job||R!==run)return;if(!d.live)return add(d);R.buf.push(...d.hist);if(d.end){R.end=1;R.h.x=d.x;R.outAt=d.out}},S=SEEDS(),slow=()=>{if(j!==job||R.slow)return;W&&W.forEach(w=>w.terminate());W=null;R.buf=[];R.reps=[];R.h.hist=[];R.h.g=0;R.end=0;R.live=new PB.Herd(R.F,R.o,R.seed);R.sent=0;R.slow=S.map(s=>new PB.Herd(R.F,R.o,s))};
 try{const F=R.F,o=R.o;W=[{live:R.seed,seeds:[]},{seeds:[S[0],S[1]]},{seeds:[S[2],S[3]]}].map(q=>{const w=new Worker("js/herd.js");w.onmessage=e=>e.data.id===j&&got(e.data);w.onerror=slow;w.postMessage(Object.assign({F,o,id:j},q));return w})}catch(e){slow()}}
/* the picture is drawn as often as the browser allows, and never less than eight times a second */
const next=R=>{let on=1;const f=()=>{if(!on)return;on=0;clearTimeout(R.tm);cancelAnimationFrame(R.raf);if(R===run)frame()};R.raf=requestAnimationFrame(f);R.tm=setTimeout(f,120)};
function frame(){const R=run;if(!R)return;const t0=performance.now(),h=R.h,dt=Math.min(.2,(t0-(R.t0||t0))/1000);R.t0=t0;
 if(R.live&&!R.end){const q=R.live;while(q.g<q.o.gens&&q.out==null&&performance.now()-t0<(R.skip?30:11))q.step();R.buf.push(...q.hist.slice(R.sent));R.sent=q.hist.length;if(q.g>=q.o.gens||q.out!=null){R.end=1;h.x=q.cross();R.outAt=q.out}}
 if(!R.done){/* first slowly, so the start can be seen, then faster */R.want=(R.want||0)+dt*(h.g<240?90:260);const n=R.skip?R.buf.length:Math.min(R.buf.length,Math.max(0,Math.ceil(R.want-h.hist.length)));if(!n&&!R.buf.length)R.want=h.hist.length;if(n){h.hist.push(...R.buf.splice(0,n));h.g=h.hist[h.hist.length-1].g;paint()}if(R.end&&!R.buf.length){h.out=R.outAt==null?null:R.outAt;paint();R.done=true;$("#hdSk").textContent="Run it again";$("#hdSk").onclick=()=>{st.herd.seed++;start()};$("#hdV").innerHTML=`<div id="hdW"></div><div id="hdU"></div>`;verdict();luck()}}
 else if(R.slow&&R.slow.length){const q=R.slow[0];while(q.g<q.o.gens&&q.out==null&&performance.now()-t0<10)q.step();if(q.g>=q.o.gens||q.out!=null){R.slow.shift();R.add({out:q.out,x:q.cross(),hist:q.hist.filter(z=>z.g%20===0||z.g===q.g)})}}
 if(!R.done||R.slow&&R.slow.length)next(R)}

function cv(c,hh){const w=c.parentNode.clientWidth,d=Math.min(2,devicePixelRatio||1);if(c.width!==Math.round(w*d)||c.height!==Math.round(hh*d)){c.width=Math.round(w*d);c.height=Math.round(hh*d);c.style.height=hh+"px"}const g=c.getContext("2d");g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,hh);g.font='13px "IBM Plex Sans",sans-serif';return[g,w,hh]}
const shw=(k,x)=>k==="heat"?x:Math.exp(x);
function axis(R,k,L){let lo=1e9,hi=-1e9;const sd=TR[k].sd*3.4;L.forEach(h=>h.m.forEach((m,p)=>{if(m){const x=m[R.F.tr.indexOf(k)];lo=Math.min(lo,x);hi=Math.max(hi,x)}}));lo=shw(k,Math.min(lo-sd,-sd));hi=shw(k,Math.max(hi+sd,sd));return[lo,hi]}
const tk=N=>{const s=innerWidth<620?500:300,o=[];for(let v=0;v<=N;v+=s)o.push(v);return o};
const tick=(lo,hi)=>{const s=(hi-lo)/4,p=Math.pow(10,Math.floor(Math.log10(s))),q=[1,2,2.5,5,10].map(x=>x*p).find(x=>x>=s*.8),o=[];for(let v=Math.ceil(lo/q)*q;v<=hi;v+=q)o.push(+v.toFixed(6));return o};
function paint(){const R=run,h=R.h,k=R.t,i=R.F.tr.indexOf(k),[g,w,H0]=cv($("#hdC"),w0()),l=54,r=12,b=92,T=14,N=h.o.gens,X=q=>l+q/N*(w-l-r),[lo,hi]=axis(R,k,h.hist),Y=v=>H0-b-(v-lo)/(hi-lo)*(H0-b-T);
 g.fillStyle="#9dbbaa";g.strokeStyle="#163428";g.lineWidth=1;g.textAlign="right";tick(lo,hi).forEach(v=>{g.beginPath();g.moveTo(l,Y(v));g.lineTo(w-r,Y(v));g.stroke();g.fillText(k==="heat"?(v>0?"+":"")+v+"°":Math.round(v*100)+"%",l-7,Y(v)+4)});
 const y1=Y(k==="heat"?0:1);g.strokeStyle="#3a6b54";g.setLineDash([5,5]);g.beginPath();g.moveTo(l,y1);g.lineTo(w-r,y1);g.stroke();g.setLineDash([]);
 if(R.id!=="none"&&R.id!=="few"&&h.g>=AT){g.strokeStyle="#ff9a7a";g.setLineDash([4,4]);g.beginPath();g.moveTo(X(AT),T);g.lineTo(X(AT),H0-22);g.stroke();g.setLineDash([]);g.fillStyle="#ff9a7a";g.textAlign="left";g.fillText(R.o.split?"The mountain rises":R.o.grad?"The change begins":"The change",X(AT)+6,T+10)}
 const step=N/((w-l-r)/3.2);h.hist.forEach(q=>{if(!q.pts||q.g%Math.max(10,Math.round(step/10)*10))return;for(const[p,x]of q.pts){g.fillStyle=p?"rgba(242,193,78,.34)":"rgba(111,240,176,.30)";const y=Y(shw(k,x[i]));if(y<T-4||y>H0-b+4)continue;g.fillRect(X(q.g)-1.1,y-1.1,2.2,2.2)}});
 for(const p of[0,1]){g.strokeStyle=COL[p];g.lineWidth=2.4;g.beginPath();let on=0;h.hist.forEach(q=>{if(!q.m[p])return;const x=X(q.g),y=Y(shw(k,q.m[p][i]));on?g.lineTo(x,y):g.moveTo(x,y);on=1});g.stroke()}
 /* how many are alive */
 const yb=H0-22,mxn=Math.max(...h.hist.map(q=>q.n),10),hN=44;g.fillStyle="#2f8f68";g.beginPath();g.moveTo(X(0),yb);h.hist.forEach(q=>g.lineTo(X(q.g),yb-q.n/mxn*hN));g.lineTo(X(h.g),yb);g.fill();if(R.o.split){g.fillStyle="#a8843a";g.beginPath();g.moveTo(X(0),yb);h.hist.forEach(q=>g.lineTo(X(q.g),yb-q.p[1]/mxn*hN));g.lineTo(X(h.g),yb);g.fill()}
 g.fillStyle="#9dbbaa";g.textAlign="right";g.fillText(mxn,l-7,yb-hN+8);g.fillText("0",l-7,yb+3);g.textAlign="center";tk(N).forEach(q=>g.fillText(q,clamp(X(q),l+8,w-r-14),H0-5));
 if(h.out!=null){g.fillStyle="#ff8a5a";g.textAlign=X(h.out)>w*.6?"right":"left";g.font='600 15px "IBM Plex Sans",sans-serif';g.fillText("Extinct",X(h.out)+(X(h.out)>w*.6?-8:8),H0-b-10)}
 const e=h.hist[h.hist.length-1];$("#hdG").textContent=`Generation ${h.g.toLocaleString("en-GB")}`;$("#hdN").textContent=` · about ${yrs(h.g*R.F.gen)} · ${e.n} alive`}
const w0=()=>innerWidth<620?330:400;

const last=(hist,p)=>{for(let i=hist.length-1;i>=0;i--)if(hist[i].m[p])return hist[i].m[p];return null};
/* mean over the last tenth, so one odd generation does not decide */
const settle=(hist,p)=>{const L=hist.filter(q=>q.m[p]&&q.g>=hist[hist.length-1].g*.9);if(!L.length)return last(hist,p);return L[0].m[p].map((_,i)=>L.reduce((a,q)=>a+q.m[p][i],0)/L.length)};
function all(p){const R=run,o=[];[{out:R.h.out,hist:R.h.hist},...R.reps].forEach(q=>{const alive=q.hist[q.hist.length-1].p[p]>0;if(q.out==null&&alive){const m=settle(q.hist,p);if(m)o.push(m)}});return o}
function verdict(){const R=run,h=R.h,F=R.F,sp=R.sp,E=$("#hdW");if(!E)return;const ps=R.o.split?[0,1]:[0],n=R.reps.length+1,dead=[h.out,...R.reps.map(q=>q.out)].filter(x=>x!=null).length,x=h.cross();
 const lines=p=>{const m=settle(h.hist,p),A=all(p);if(!m)return"";return F.tr.map((k,i)=>{const v=m[i],vs=A.map(a=>a[i]),M=vs.reduce((a,b)=>a+b,0)/vs.length,s=Math.sqrt(vs.reduce((a,b)=>a+(b-M)**2,0)/Math.max(1,vs.length-1)),real=vs.length>=3&&Math.abs(M)>2.2*s/Math.sqrt(vs.length)&&Math.abs(M)>TR[k].sd*.5&&vs.every(q=>q*M>0),w=real?why(k,M>0,p):"";
  return`<tr><th scope="row">${esc(tn(k,sp))}</th><td><b>${val(k,v)}</b></td><td>${vs.length<3?`<span class="muted">Waiting for the other herds…</span>`:real?`<b class="dn">Selection.</b> ${w?esc(cap(w))+".":"Every herd moved the same way."}`:Math.abs(v)<TR[k].sd*.4?`<span class="muted">Hardly moved.</span>`:`<b style="color:var(--amber)">Mostly luck.</b> Other herds ended up elsewhere.`}</td></tr>`}).join("")};
 let head,body="";
 if(h.out!=null){const y=yrs((h.out-(R.id==="few"||R.id==="none"?0:AT))*F.gen);head=`They died out at generation ${h.out}.`;body=R.id==="few"?`Nothing was wrong with them. In a herd this small a few unlucky years are enough.`:h.out<AT+60?`The change came faster than they could adapt. Selection needs time, and it needs animals left to select from.`:`They were adapting, but their numbers ran out first, ${y} after the change.`}
 else if(ps.length===2){const a=h.hist[h.hist.length-1].p;head=a[0]&&a[1]?(x<.02?"One herd has become two species.":x<.5?"They are well on the way to being two species.":"Still one species, but they are drifting apart."):`Only the side ${a[0]?"that stayed":"beyond the mountain"} survived.`;body=a[0]&&a[1]?`If the two sides met, about ${Math.round(x*100)} of every 100 pairs could still have young.`:`The new climate was too much for the others.`}
 else{const A=F.tr.map((k,i)=>[k,settle(h.hist,0)[i]]).filter(q=>Math.abs(q[1])>TR[q[0]].sd).sort((a,b)=>Math.abs(b[1])/TR[b[0]].sd-Math.abs(a[1])/TR[a[0]].sd);head=A.length?"They survived, and they are not the same animals.":"They survived, and they barely changed.";body=R.o.h2<=0?"Selection worked just as hard as before. But with nothing inherited, every generation starts again from the same place.":R.id==="none"?"With no push, the average only wanders. This is genetic drift.":""}
 const D=(a,b)=>{const L=h.hist.filter(q=>q.g>a&&q.g<=b&&q.dead),B=L.reduce((s,q)=>s+q.born,0);if(!B)return null;const c={};PB.HZ.forEach(k=>c[k]=L.reduce((s,q)=>s+q.dead[k],0)/B*100);c.live=100-PB.HZ.reduce((s,k)=>s+c[k],0);return c},g1=h.g,early=R.id==="none"||R.id==="few",cols=[["Before",D(0,Math.min(AT,g1))],early?null:[R.o.grad?"During the change":"Just after",D(AT,Math.min(g1,AT+(R.o.grad||60)))],["At the end",D(Math.max(AT,g1-150),g1)]].filter(c=>c&&c[1]),nm={live:"Grew up",hunt:"Killed by hunters",cold:"Died of cold",hot:"Died of heat",bone:"Died of broken bones",other:"Illness and accidents"},f1=v=>v<.5&&v>0?"under 1":Math.round(v);
 E.innerHTML=`<h3 class="hdh">${head}</h3>${body?`<p>${body}</p>`:""}
 <div class="hdb">${[["Generation 0",R.S,null,0],...ps.map(p=>{const m=settle(h.hist,p);return m&&h.out==null&&h.hist[h.hist.length-1].p[p]?[ps.length>1?(p?"Beyond the mountain":"The side that stayed"):`Generation ${h.g.toLocaleString("en-GB")}`,bodyS(R.S,sp,m),m,p]:null}).filter(Boolean)].map(([n2,S,m,p],i)=>{const s=PB.evolve(S);return`<figure>${U.thumb(s.form,S,"hd"+R.seed+i)}<figcaption><b>${esc(n2)}</b><span>${esc(PB.fmtMass(sp.mass*(m?Math.exp(m[0]):1)))} on average</span>${m?`<button class="btn xs" data-hl="${p}">Open in the lab</button>`:""}</figcaption></figure>`}).join("")}</div>
 ${bill(D(0,Math.min(AT,g1)),D(Math.max(AT,g1-150),g1),ps.length>1?null:settle(h.hist,0))}
 ${h.out==null?ps.map(p=>{const t=lines(p);return t?`<h4 style="margin-top:18px">${ps.length>1?(p?"What changed beyond the mountain":"What changed on the side that stayed"):"What changed"}, and why</h4><div class="scroll"><table class="hdt"><tbody>${t}</tbody></table></div>`:""}).join("")+`<p class="small muted">${n<5?`Checking against four more herds with the same start: ${n-1} finished.`:`We ran five herds in the same world. A change counts as selection only if every surviving herd changed the same way.${dead?` ${dead} of the 5 died out.`:""}`}</p>`:n>=5?`<p class="small muted">${dead} of 5 herds in the same world died out.</p>`:""}
 ${cols.length?`<h4 style="margin-top:18px">What happened to every 100 young</h4><div class="scroll"><table class="hdt n"><thead><tr><th></th>${cols.map(c=>`<th scope="col">${c[0]}</th>`).join("")}</tr></thead><tbody>${Object.entries(nm).filter(([k])=>k==="live"||cols.some(c=>c[1][k]>=.5)).map(([k,t])=>`<tr><th scope="row">${t}</th>${cols.map(c=>`<td>${f1(c[1][k])}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`:""}`;
 E.onclick=e=>{const b=e.target.closest("[data-hl]");if(b)U.openS(bodyS(R.S,sp,settle(h.hist,+b.dataset.hl)),"The average animal after "+h.g+" generations. The lab shows it back in its old world.")}}
/* a gain in one place is usually paid for in another: find the bill in the herd's own deaths */
function bill(a,b,m){const R=run,h=R.h;if(!a||!b||!m||h.out!=null||g0(R.o)<=0)return"";const at=k=>{const i=R.F.tr.indexOf(k);return i<0?0:m[i]},n=x=>Math.round(x);
 if(R.o.hunt===1&&b.hunt-a.hunt>=3&&(at("thick")>.04||at("legs")<-.04))return`<p class="note"><b>The price they paid.</b> Hunters now take ${n(b.hunt)} of every 100 young instead of ${n(a.hunt)}. ${at("thick")>.04?"Heavier":"Shorter"}${at("thick")>.04&&at("legs")<-.04?", shorter":""} legs are slower. Nobody wrote that into the model: it comes from the same legs doing two jobs.</p>`;
 if(b.bone-a.bone>=2&&R.o.g===1)return`<p class="note"><b>The price they paid.</b> Broken bones now kill ${n(b.bone)} of every 100 young instead of ${n(a.bone)<1?"fewer than 1":n(a.bone)}. Long, light legs are fast, but they snap more easily.</p>`;
 return""}
const g0=o=>o.h2;
/* five herds, one line each */
function luck(){const R=run,E=$("#hdU");if(!E)return;const k=R.t,i=R.F.tr.indexOf(k),L=[{hist:R.h.hist.filter(q=>q.g%20===0||q.g===R.h.g),me:1},...R.reps];if(L.length<2){E.innerHTML="";return}
 E.innerHTML=`<h4 style="margin-top:20px">Was it luck? Five herds, same world: ${esc(lc(tn(k,R.sp)))}</h4><div class="hdc"><canvas id="hdC2" role="img" aria-label="Average ${esc(lc(tn(k,R.sp)))} in five separate herds"></canvas></div><p class="small muted" style="margin:6px 0 0">Lines that travel together were pushed. Lines that spread apart only drifted. The bright line is the herd you watched.</p>`;
 const[g,w,H0]=cv($("#hdC2"),230),l=54,r=12,b=24,T=12,N=R.o.gens,X=q=>l+q/N*(w-l-r);let lo=1e9,hi=-1e9;L.forEach(q=>q.hist.forEach(h=>h.m.forEach(m=>{if(m){lo=Math.min(lo,m[i]);hi=Math.max(hi,m[i])}})));const sd=TR[k].sd*1.2;lo=shw(k,Math.min(-sd,lo-sd*.4));hi=shw(k,Math.max(sd,hi+sd*.4));const Y=v=>H0-b-(v-lo)/(hi-lo)*(H0-b-T);
 g.fillStyle="#9dbbaa";g.textAlign="right";tick(lo,hi).forEach(v=>{g.strokeStyle="#163428";g.beginPath();g.moveTo(l,Y(v));g.lineTo(w-r,Y(v));g.stroke();g.fillText(k==="heat"?(v>0?"+":"")+v+"°":Math.round(v*100)+"%",l-7,Y(v)+4)});g.textAlign="center";tk(N).forEach(q=>g.fillText(q,clamp(X(q),l+8,w-r-14),H0-6));
 [...L].reverse().forEach(q=>{for(const p of[0,1]){g.strokeStyle=COL[p];g.globalAlpha=q.me?1:.42;g.lineWidth=q.me?2.6:1.6;g.beginPath();let on=0;q.hist.forEach(h=>{if(!h.m[p])return;on?g.lineTo(X(h.g),Y(shw(k,h.m[p][i]))):g.moveTo(X(h.g),Y(shw(k,h.m[p][i])));on=1});g.stroke()}});g.globalAlpha=1}

const about=()=>`<details class="how hda"><summary>How it works, and what it leaves out</summary><div class="in"><p>Every animal carries two copies of ten genes for each trait and gets one copy of each from each parent. Its body then has to survive: the lab works out how fast it runs, how well it holds heat, how close its legs are to breaking and how much food it needs. Chance decides the rest.</p>
 <ul class="cfl"><li>${PB.cf("law")}<span>Inheritance, mutation, drift and selection work as in any genetics textbook. We checked the model against the breeder's equation: how much a herd changes matches heritability times selection.</span></li>
 <li>${PB.cf("meas")}<span>About 40% of the difference between animals is inherited, <a href="https://www.doi.org/10.1038/HDY.1987.113" target="_blank" rel="noopener">typical for body shape in wild animals</a>. How body size holds heat comes from <a href="https://rune.une.edu.au/web/handle/1959.11/14378" target="_blank" rel="noopener">204 species of mammal</a>.</span></li>
 <li>${PB.cf("rule")}<span>Mutation adds about a thousandth of the ordinary variation each generation. <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC1207413" target="_blank" rel="noopener">Measured values</a> run from ten times less to fifty times more. Hunting works on size as the <a href="https://www.nature.com/articles/s41559-021-01426-y" target="_blank" rel="noopener">island rule</a> suggests: without hunters small animals tend to grow and big ones to shrink.</span></li>
 <li>${PB.cf("guess")}<span>How deadly hunters, cold and falls are. We chose these so that the herd is steady at home. Trust the direction of a change more than its exact size.</span></li>
 <li>${PB.cf("guess")}<span>Everything not modelled here (disease, mates, rivals, plants) is assumed to hold the animal where it started, gently.</span></li>
 <li>${PB.cf("guess")}<span>Splitting into species is sped up. Two groups count as separate once 27.5% of 128 marker genes differ, which takes about 900 generations here. In fruit flies it takes <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC8247902/" target="_blank" rel="noopener">something like a million years</a>.</span></li></ul>
 <p class="small muted">Real herds are far larger than a few hundred. In small ones luck counts for more, so real evolution is usually steadier than this.</p></div></details>`;
PB.herdUI={setup(u){U=u;$=u.$;esc=u.esc;st=u.st;addEventListener("resize",()=>{if(run&&$("#hdC")&&$("#hdC").offsetParent){paint();if(run.done)luck()}})},draw,stop,go(k,id){H();st.herd.k=k;if(id){st.herd.id=id;st.herd.o=null}st.herd.t=null},get run(){return run}};
})();
