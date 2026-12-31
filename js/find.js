/* The way round the site: one search box that reaches everything, and the animal families library. */
(function(){const PB=window.PB,esc=PB.esc,cap=x=>x.charAt(0).toUpperCase()+x.slice(1),lc=x=>/^[A-Z][A-Z]/.test(x)?x:x.charAt(0).toLowerCase()+x.slice(1);
let U=null,IX=null,dlg=null,L=[],at=0,back=null;
const EX=[["tree","Family tree","See what its descendants could become"],["hyb","Hybrids","Could these two have young?"],["cmp","Same animal, four worlds","One founder, four places"],["one","Change one thing","Move a single dial and watch the body follow"],["pop","How a gene spreads","Luck against selection"],["web","Food web","Remove one player and see who falls"]],
 GM=[["wouldit","Would it work?"],["race","Races"],["chal","Challenges"],["gaunt","Last one standing"],["draw","World draw"],["guess","Which pressure?"],["quiz","Quiz"]];
PB.NAVX={EX,GM};
/* everything there is. [kind, title, small line, extra words, what to do] */
function index(){if(IX)return IX;IX=[];const go=h=>()=>U.go(h),add=(k,t,s,w,f)=>IX.push({k,t,s:s||"",w:((w||"")+" "+(s||"")).toLowerCase(),l:t.toLowerCase(),f});
 [["Lab","Build and change an animal","lab","creature editor body shape make"],["What if","Give an animal a ridiculous power","what","odd strange explode fart"],["Worlds","Seven worlds, one story","worlds","story saga planting"],["Learn","Every tool and page in one place","learn","map index"],["Play","Games for one or for the table","play","game quiz"],["Saved","Creatures you kept","saved","bestiary codes"],["Animal families",PB.FAMS.length+" families to look up","library/families","taxonomy classification phylogeny"],["Codex","Every trait, law, habitat and question","library/codex","encyclopedia glossary"],["Real monsters","Legends taken apart","library/myths","myth legend"],["Splicing chamber","Real gene edits and swapped parts","splice","dna gene crispr"],["Why is it like that?","Puzzles with real answers","why","questions"],["How far can life go?","The limits, with sliders","limits","maximum"]].forEach(([n,s,h,w])=>add("Page",n,s,w,go(h)));
 EX.forEach(([k,n,s])=>add("Experiment",n,s,"experiment simulation chart",go("experiments/"+k)));
 GM.forEach(([k,n])=>add("Game",n,"","play game",go("play/"+k)));
 PB.SPECIES.forEach(s=>add("Animal",cap(s.n),PB.SPSCI[s.k]||"",s.k+" "+(s.p&&s.p[0]?s.p[0][0]:""),()=>U.openS(PB.stockS(s.k),"This is a real "+s.n+". Change anything you like.")));
 Object.entries(PB.ANC).forEach(([k,a])=>add("Start from",a.n,"An ancestor line for the lab","animal lineage "+a.desc+" "+a.grp,()=>U.openS({anc:k})));
 Object.entries(PB.TRAITS).forEach(([id,t])=>add("Trait",t.n,t.c,t.ex.join(" "),()=>U.trait(t.n)));
 PB.POWERS.forEach(p=>add("What if",cap(p.n),"Tried on a person first","power "+p.id,go("what/human/"+p.id)));
 (PB.MICRO||[]).forEach(x=>add("How it is made",x.n,x.one,"microscope molecules zoom how made built structure "+x.L.map(l=>l.t).join(" "),()=>{U.st.made=x.id;U.st.lib="made";U.go("library/made")}));
 (PB.HERDS||[]).forEach(s=>add("Herd",s.n,s.s,"evolve population generations selection drift herd",()=>{U.st.ex="herd";U.go("experiments/herd")}));
 PB.MYTHS.forEach(m=>add("Monster",m.n,m.kind,m.leg,()=>{U.st.myth=m.id;U.go("library/myths")}));
 PB.WHY.forEach(w=>add("Puzzle",w.q,"",w.big,go("why/"+w.id)));
 PB.LIMITS.forEach(l=>add("Limit",l.n,l.q,"",go("limits/"+l.id)));
 PB.SAGA.worlds.forEach(w=>add("World",w.n,w.dial,w.sp.map(s=>s.n).join(" "),go("worlds/"+w.id)));
 PB.SCEN.forEach(s=>add("Ready-made",s.t,s.tag||"","scenario",()=>U.openS(s)));
 PB.MODS.forEach(m=>add("Gene edit",m.n,"From "+m.from,m.what,go("splice")));
 PB.RULES.forEach(r=>add("Rule",r.n,"","law principle "+r.d,()=>U.codex(r.n)));
 PB.QA.forEach(q=>add("Question",q.q,"",q.k,()=>U.codex(q.q)));
 PB.FAMS.forEach(f=>add("Family",cap(f.c),f.n,f.o+" "+f.b+" "+PB.FAMG[f.g],()=>{U.st.fq=f.n;U.st.fg=-1;U.go("library/families")}));
 const have=new Set(PB.SPECIES.map(s=>s.n.toLowerCase()));PB.hostNames&&[...new Set(PB.hostNames().filter(([n,k])=>!PB.stockOf(k)&&n===k).map(x=>x[0]))].forEach(n=>{if(!have.has(n))add("What if",cap(PB.host(n).a),"In What if only, no 3D body yet","animal",go("what/"+n+"/strong"))});
 return IX}
const PR={Page:9,Animal:8,"Start from":7.5,Experiment:7,"What if":6,Trait:6,Monster:6,Limit:5,World:5,Game:5,Family:4,Puzzle:4,"Gene edit":4,"Ready-made":3,Rule:3,Question:3};
const one=w=>w.length>3&&w.endsWith("s")&&!w.endsWith("ss")?w.slice(0,-1):w;
PB.search=(q,n=24)=>{q=String(q||"").toLowerCase().replace(/[?!.,]/g," ").trim();if(!q)return[];const W=q.split(/\s+/).map(one).filter(w=>!/^(a|an|the|of|what|if|is|do|does|why|how|to|it|can|could)$/.test(w)||q.split(/\s+/).length===1);if(!W.length)return[];
 const R=[];index().forEach(x=>{let s=0;for(const w of W){const i=x.l.indexOf(w);if(i===0)s+=x.l.length===w.length?14:9;else if(i>0)s+=/[^a-z]/.test(x.l[i-1])?7:3;else if(x.w.includes(w))s+=1.4;else return}if(one(x.l)===one(q))s+=20;R.push([s+PR[x.k]*.35-x.l.length*.012,x])});
 return R.sort((a,b)=>b[0]-a[0]).slice(0,n).map(r=>r[1])};
const START=()=>["Lab","What if","Food web","Hybrids","Animal families","Splicing chamber","Races","How far can life go?"].map(t=>index().find(x=>x.t===t)).filter(Boolean);
function draw(){const i=dlg.querySelector("input"),q=i.value.trim();L=q?PB.search(q):START();const head=q?"":`<p class="fdh">Places to start</p>`;
 if(q){let c=null;try{c=PB.readCase(q)}catch(e){}if(c&&c.host&&c.power)L.unshift({k:"What if",t:`What if: ${q}`,s:"Work out the physics",f:()=>U.go(`what/${c.host}/${c.power}`)});L.push({k:"Ask",t:`Ask the lab: “${q}”`,s:"Describe a creature in your own words",f:()=>{U.st.ask=q;U.st.pick={};U.go("start")}})}
 at=Math.min(at,L.length-1);dlg.querySelector("ul").innerHTML=L.map((x,j)=>`<li id="fd${j}" role="option" aria-selected="${j===at}" data-j="${j}"><span class="fk">${esc(x.k)}</span><span class="ft"><b>${esc(x.t)}</b>${x.s?`<small>${esc(x.s)}</small>`:""}</span></li>`).join("");dlg.querySelector(".fdhh").innerHTML=head;i.setAttribute("aria-activedescendant","fd"+at);
 dlg.querySelector(".fdn").textContent=q?`${L.length-1} found`:""}
const pickAt=j=>{const x=L[j];if(!x)return;dlg.close();x.f()};
function make(){dlg=document.createElement("dialog");dlg.className="find";dlg.setAttribute("aria-label","Search everything");
 dlg.innerHTML=`<div class="fdt"><input type="search" placeholder="An animal, a body part, a monster, a question…" aria-label="Search everything" role="combobox" aria-expanded="true" aria-controls="fdl" autocomplete="off" spellcheck="false"><button class="btn sm" data-x>Close</button></div><div class="fdhh"></div><ul id="fdl" role="listbox" aria-label="Results"></ul><p class="small muted fdf"><span class="fdn"></span><span class="fdk">Arrow keys to move, Enter to open</span></p>`;document.body.append(dlg);
 const i=dlg.querySelector("input"),mv=d=>{at=(at+d+L.length)%L.length;dlg.querySelectorAll("li").forEach((l,j)=>l.setAttribute("aria-selected",j===at));i.setAttribute("aria-activedescendant","fd"+at);dlg.querySelectorAll("li")[at]?.scrollIntoView({block:"nearest"})};
 i.addEventListener("input",()=>{at=0;draw()});i.addEventListener("keydown",e=>{if(e.key==="ArrowDown"){e.preventDefault();mv(1)}else if(e.key==="ArrowUp"){e.preventDefault();mv(-1)}else if(e.key==="Enter"){e.preventDefault();pickAt(at)}});
 dlg.addEventListener("click",e=>{if(e.target===dlg||e.target.closest("[data-x]")){dlg.close();return}const l=e.target.closest("li");if(l)pickAt(+l.dataset.j)});dlg.addEventListener("close",()=>{back&&back.focus&&back.isConnected&&back.focus({preventScroll:true})})}
PB.openFind=q=>{if(!dlg)make();if(dlg.open)return;back=document.activeElement;at=0;dlg.showModal();const i=dlg.querySelector("input");i.value=q||"";draw();i.focus();i.select()};
PB.findSetup=u=>{U=u;document.addEventListener("click",e=>{if(e.target.closest("[data-find]"))PB.openFind()});
 document.addEventListener("keydown",e=>{const t=e.target,ty=/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)||t.isContentEditable;if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k"||e.key==="/"&&!ty&&!e.ctrlKey&&!e.metaKey&&!e.altKey){e.preventDefault();PB.openFind()}})};

/* ---------- animal families ---------- */
const N0=40;let more=0;
PB.famH=()=>{const st=U.st,q=(st.fq||"").trim(),g=st.fg==null?-1:st.fg,A=PB.FAMS.filter(f=>(g<0||f.g===g)&&(!q||PB.famHit(f,q))),S=more||A.length<=N0+8?A:A.slice(0,N0);
 return{n:A.length,h:(A.length?`<div class="fams">${S.map(f=>{const nm=PB.famNear(f),i=PB.FAMS.indexOf(f);return`<article class="fam"><h3>${esc(cap(f.c))}${f.lost?` <span class="tag">died out</span>`:""}</h3><p class="small"><i class="sci" style="font-size:15px">${esc(f.n)}</i> · ${esc(f.o)}${f.b&&f.b!==f.o?", "+esc(f.b):""}</p>${f.lab.length?`<div class="chips">${f.lab.map(k=>`<button class="chip" data-real="${k}">${esc(cap(PB.stockOf(k).n))}</button>`).join("")}</div>`:`<p class="small muted">${f.kin?"Closest body in the lab":"No close relative in the lab. The most similar build"}: ${esc(nm)}. <button class="btn xs" data-fam="${i}">Start from it</button></p>`}<p class="small">${PB.famLinks(f).map(([t,u])=>`<a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a>`).join(" · ")}</p></article>`}).join("")}</div>${S.length<A.length?`<button class="btn" data-fmore style="margin:16px 0">Show all ${A.length}</button>`:""}`:`<p>No family matches “${esc(q)}”. Try an everyday name such as “otters”, or a Latin one such as “Mustelidae”.</p>`)}};
PB.famDraw=()=>{const st=U.st,$=U.$,F=PB.famH();$("#fmN").textContent=`${F.n} ${F.n===1?"family":"families"}`;$("#fmList").innerHTML=F.h;document.querySelectorAll("[data-fg]").forEach(b=>b.setAttribute("aria-pressed",+b.dataset.fg===(st.fg==null?-1:st.fg)));if($("#fmQ").value!==(st.fq||""))$("#fmQ").value=st.fq||""};
PB.famSetup=()=>{const $=U.$,st=U.st;$("#fmCats").innerHTML=[["All",-1],...PB.FAMG.map((n,i)=>[n,i])].map(([n,i])=>`<button class="chip" data-fg="${i}">${esc(n)}</button>`).join("");
 $("#fmCats").onclick=e=>{const b=e.target.closest("[data-fg]");if(b){st.fg=+b.dataset.fg;more=0;PB.famDraw();U.save()}};$("#fmQ").oninput=e=>{st.fq=e.target.value;more=0;PB.famDraw()};
 $("#fmList").onclick=e=>{const m=e.target.closest("[data-fmore]");if(m){more=1;PB.famDraw();more=0;return}const b=e.target.closest("[data-fam]");if(b){const f=PB.FAMS[+b.dataset.fam];U.openS(PB.famS(f),`Starting from ${f.kin?"the closest body":"the most similar build"}: ${PB.famNear(f)}`)}}};

/* ---------- the map of everything under Learn ---------- */
PB.learnH=()=>{const c=(t,d,h,links)=>`<section class="lt2"><h3><a href="#${h}">${esc(t)}</a></h3><p>${esc(d)}</p><div class="lks">${links.map(([n,u,m])=>u?`<a href="#${u}">${esc(n)}</a>`:`<a href="#library/myths" data-mopen2="${m}">${esc(n)}</a>`).join("")}</div></section>`,G=(t,a)=>`<h2 class="lgh">${t}</h2><div class="lg2">${a.join("")}</div>`;
 return G("Try something",[c("Experiments","Run it, change it, and see what happens.","experiments",EX.map(([k,n])=>[n,"experiments/"+k])),c("How far can life go?","Ten walls every body runs into. Push until something breaks.","limits",PB.LIMITS.map(l=>[l.n,"limits/"+l.id])),c("Splicing chamber","Start from a real animal, make an edit that has really been made, or swap parts.","splice",[["Open the chamber","splice"]])])+
 G("Look something up",[c("Animal families",`${PB.FAMS.length} families: every living family of mammals, birds, reptiles and amphibians, and some lost ones.`,"library/families",PB.FAMG.map((n,i)=>[n,"library/families/"+i])),c("Codex","Every trait, law, habitat and common question.","library/codex",["Questions","Principles","Traits","Pressures","Lineages","Habitats"].map(n=>[n,"library/codex/"+n])),c("Real monsters","What physics forbids, and what comes close.","library/myths",PB.MYTHS.slice(0,14).map(m=>[m.n,null,m.id]))])+
 G("Guess first",[c("Why is it like that?","Real puzzles with real answers.","why",PB.WHY.slice(0,7).map(w=>[w.q,"why/"+w.id]).concat([[`All ${PB.WHY.length} puzzles`,"why"]]))])}
})();
