/* Where the science ends: every change in an animal, placed from "already in its family" to "against known biology",
   and six separate questions that are never added up into one score. Possible and likely are different things. */
window.PB=window.PB||{};
(()=>{"use strict";
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c])),cap=s=>s?s[0].toUpperCase()+s.slice(1):s,lc=s=>PB.lc(s),T=()=>PB.TRAITS;
PB.ZONES=[null,
 {n:"Established",s:"Already in its own family",c:"#6ff0b0"},
 {n:"Well supported",s:"Found in its close relatives",c:"#a5e887"},
 {n:"Plausible",s:"Evolved in distant animals",c:"#f2c14e"},
 {n:"Speculative",s:"A big assumption",c:"#ffa27f"},
 {n:"Against the evidence",s:"Known biology says no",c:"#ff7a4d"}];
const list=a=>a.length<2?a.join(""):a.slice(0,-1).join(", ")+" and "+a[a.length-1],few=(L,n=3)=>L.length>n?list([...L.slice(0,n),`${L.length-n} more`]):list(L);
/* Growing a hundredfold took land mammals at least 1.6 million generations; shrinking can go more than ten times faster (Evans and colleagues 2012) */
const gensFor=q=>(q>1?1.6e6:1.6e5)*Math.pow(Math.abs(Math.log10(q))/2,2.9),rd=x=>{const p=Math.pow(10,Math.floor(Math.log10(x))-1);x=Math.round(x/p)*p;return x>=1e6?+(x/1e6).toFixed(1)+" million":x>=10?x.toLocaleString("en-GB"):String(+x.toFixed(1))};
PB.lineOf=sp=>{const S=sp.S,a=sp.a,b=PB.evolve(PB.startS(S)),plan0=S.sl?b.plan:a.plan,L=[],same=PB.untouched&&PB.untouched(S);
 if(same)return{real:true,items:[],six:[],edge:null};
 sp.derived.filter(t=>t.src!=="founder"&&t.src!=="inherited"&&t.src!=="born").forEach(t=>L.push({ev:PB.evid(sp,t.id),n:T()[t.id].n,d:T()[t.id].how,ex:(T()[t.id].ex||[]).slice(0,2),id:t.id,src:t.src}));
 const mv=sp.plan!==plan0,ch=PB.CHG&&PB.CHG(S,a,sp.plan,sp.c),st=mv?PB.steps(S):null,xl=+(S.sh||{}).limbN||0;
 if(mv){const ev=ch?ch.lv==="fail"?5:ch.e<.6?2:ch.e<1.6?3:4:st&&st.list.length?3:4;L.push({ev,n:"A new body plan: "+lc((PB.PLANS[sp.plan]||sp.plan)+""),d:ch?ch.d:st&&st.gap||"Other lines have made this change step by step.",ex:[],id:"_plan"})}
 if(xl>0)L.push({ev:a.vert&&a.limbs===4?5:4,n:"Extra limbs",d:a.vert&&a.limbs===4?"No animal with a backbone is known to have evolved a third pair of limbs.":"Its relatives keep a fixed number of limbs.",ex:[],id:"_limb"});
 if(sp.c.mind==="sapient"&&S.anc!=="human")L.push({ev:4,n:"A mind that reasons like ours",d:"It is known to have happened once, in our own family. One case can't tell us how likely it is.",ex:[],id:"_mind"});
 const q=sp.mass/b.mass,have=(+S.time||.01)*1e6/PB.genOf(sp);if(q>3||q<1/3){const need=gensFor(q);L.push({ev:need>have?4:q>200||q<1/200?3:2,n:q>1?`About ${rd(q)} times heavier`:`About ${rd(1/q)} times lighter`,d:need>have?`The fastest-changing mammals on record would need about ${rd(need)} generations for this. It has ${rd(have)}.`:`The fastest-changing mammals on record did this in about ${rd(need)} generations. It has ${rd(have)}.`,ex:[],id:"_size"})}
 L.sort((x,y)=>x.ev-y.ev);
 /* ---------- six questions, six answers ---------- */
 const Q=[],add=(q,v,lv,t)=>Q.push({q,v,lv,t}),G=sp.gauges.filter(g=>g.id!=="time"),g0=G[0],nm=f=>L.filter(f).map(x=>lc(x.n)),pf=sp.audit.find(x=>x.lv==="fail"&&/Too heavy|nowhere to swim|out of water|tubes|Nothing stiff/.test(x.t)),pc=g=>Math.round(100*g.r);
 const pno=pf||g0&&g0.r>1.5;if(g0&&g0.r>1||pf||sp.scores.phys<=2)add("Does physics allow it?",pno?"No":"Doubtful",pno?5:4,g0&&g0.r>1?`${g0.n} would take ${pc(g0)}% of what this body can manage.`:pf?pf.d:"One of its parts is under more strain than living tissue is known to take.");
 else add("Does physics allow it?",g0&&g0.r>.85?"Only just":"Yes",g0&&g0.r>.85?3:1,g0?`Its hardest job is ${lc(g0.n)}, at ${pc(g0)}% of what the body can manage.`:"Nothing here comes close to a physical limit.");
 const v5=nm(x=>x.ev===5),v4=nm(x=>x.ev===4&&!/^_(mind|size)/.test(x.id));
 if(v5.length)add("Can its ancestor's body become this?","No",5,`Nothing in the ancestor could be turned into this: ${few(v5)}.`);else if(mv&&st&&st.gap)add("Can its ancestor's body become this?","Nobody knows",4,st.gap);else if(v4.length)add("Can its ancestor's body become this?","Doubtful",4,`It needs something its family has no clear starting point for: ${few(v4)}.`);else add("Can its ancestor's body become this?",mv?"Probably":"Yes",mv?2:1,mv?ch&&ch.d||"Other lines have gone the same way with the same bones.":"It keeps the same basic layout. Parts change their size, shape or job.");
 const g3=nm(x=>x.ev===3&&x.id[0]!=="_"),g12=nm(x=>x.ev<3&&x.id[0]!=="_"),g4=nm(x=>x.ev>3&&x.id[0]!=="_");
 if(v5.length)add("Could genes and growth build it?","No",5,`No known change in how an embryo grows would give it ${few(v5)}.`);else if(g3.length||g4.length)add("Could genes and growth build it?","Nobody knows",g4.length?4:3,`${cap(few([...g4,...g3]))} evolved in distant animals or not at all, so we can't say whether this family could grow it.`);else add("Could genes and growth build it?",g12.length?"Probably":"Yes",g12.length?2:1,g12.length?`Its own family or close relatives already grow ${few(g12)}.`:"No new parts are needed.");
 if(v5.length)add("Do the in-between stages work?","No",5,"There is no working halfway stage to go through.");else if(mv&&st&&st.gap)add("Do the in-between stages work?","Nobody knows",4,"No living or fossil animal shows the steps.");else if(mv&&st&&st.list.length){const bad=st.list.find(x=>{const s=PB.evolve(x.S);return s.scores.phys<=2||s.gauges.some(g=>g.id!=="time"&&g.r>1)});add("Do the in-between stages work?",bad?"Doubtful":"Probably",bad?4:2,bad?`The stage "${lc(bad.n)}" struggles to stay alive.`:`Each one holds up in our sums: ${list(st.list.map(x=>lc(x.n)))}.`)}else add("Do the in-between stages work?","Probably",2,"There is no big rebuild. Each part can grow a little at a time and still be of use.");
 const tr=L.filter(x=>x.id[0]!=="_"),own=L.filter(x=>x.src==="chosen"||x.id==="_limb"||x.id==="_mind"||x.id==="_plan"&&S.plan&&S.plan!=="auto"||x.id==="_size"&&S.size&&S.size!=="auto"),asked=tr.filter(x=>x.src!=="chosen").length;
 add("Would it leave more young?",!L.length?"Yes":!tr.length&&!own.length?"Nobody knows":own.length>asked?"Doubtful":own.length?"Partly":"Probably",!L.length?1:!tr.length&&!own.length?4:own.length>asked?4:own.length?3:2,!L.length?"Nothing has changed.":!tr.length&&!own.length?"Nothing in its world explains the change.":own.length?`You chose ${few(own.map(x=>x.id==="_size"?"its new size":lc(x.n)))}. Whether its world would reward that is an open question.`:`All ${tr.length===1?"its one change answers":tr.length+" changes answer"} something in the way it lives.`.replace("All its","Its"));
 const kr=sp.num.kcal/(b.num.kcal*Math.pow(q,.734)),kp=Math.round(100*(kr-1)),ft=G.find(g=>g.id==="food"),br=G.find(g=>g.id==="brain"),hv=[ft,br].filter(g=>g&&g.r>.75).map(g=>lc(g.n));
 add("What does it cost?",hv.length||kp>60?"A lot":kp>20?"A fair amount":"Little extra",hv.length||kp>60?4:kp>20?3:1,`It needs about ${PB.sig2(sp.num.kcal)} kcal of food a day, ${Math.abs(kp)<10?"about what its ancestor would at the same size":`${Math.abs(kp)}% ${kp>0?"more":"less"} than its ancestor would at the same size`}.${hv.length?` It is close to its limit on ${list(hv)}.`:""}`);
 return{real:false,items:L,six:Q,edge:L.find(x=>x.ev>=4)||null}};
/* the picture: five zones, with a line after the third */
PB.lineH=(sp,o={})=>{const R=sp.items?sp:PB.lineOf(sp),Z=PB.ZONES;if(R.real)return`<div class="sl real"><p><b>This is a real animal.</b> Nothing about its body is speculation. Some of its numbers are still estimates, and those say so.</p></div>`;
 if(!R.items.length)return`<div class="sl real"><p>Nothing has changed enough to need evidence yet.</p></div>`;
 const n=[1,2,3,4,5].map(e=>R.items.filter(x=>x.ev===e)),last=R.edge?`The science ends at <b>${esc(lc(R.edge.n))}</b>. ${esc(R.edge.d)}`:"Nothing here goes beyond what real animals are known to do. That makes it plausible. It doesn't make it likely.";
 if(o.mini)return`<div class="slm" role="img" aria-label="${esc([1,2,3,4,5].filter(e=>n[e-1].length).map(e=>`${n[e-1].length} ${Z[e].n.toLowerCase()}`).join(", "))}">${[1,2,3,4,5].map(e=>`<i>${n[e-1].map(()=>`<b style="background:${Z[e].c}"></b>`).join("")}</i>${e===3?"<u></u>":""}`).join("")}</div>`;
 return`<div class="sl">${[1,2,3,4,5].map(e=>`${e===4?`<div class="sle"><span>The science ends here</span></div>`:""}<div class="slz${n[e-1].length?"":" nil"}" style="--z:${Z[e].c}"><h4>${Z[e].n}</h4><small>${Z[e].s}</small>${n[e-1].map(x=>`<details><summary>${esc(x.n)}</summary><p>${esc(x.d)}${x.ex.length?` Seen in: ${esc(x.ex.map(lc).join(", "))}.`:""}</p></details>`).join("")}</div>`).join("")}</div><p class="sln">${last}</p>`};
PB.sixH=sp=>{const R=sp.six?sp:PB.lineOf(sp);return R.real||!R.six.length?"":`<div class="six">${R.six.map(x=>`<div style="--z:${PB.ZONES[x.lv].c}"><h4>${x.q}</h4><b>${x.v}</b><p>${esc(x.t)}</p></div>`).join("")}</div>`};
})();
