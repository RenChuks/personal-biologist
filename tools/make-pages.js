/* Writes the plain-text side of the site from the same data the lab uses, so the two can never disagree.
   Run from the folder that holds index.html:  node tools/make-pages.js
   Makes: read/ (web pages that need no JavaScript), robots.txt, sitemap.xml, llms.txt, llms-full.txt */
const fs=require("fs"),path=require("path"),vm=require("vm"),{execFile}=require("child_process");
(async()=>{
const SITE="https://personal-biologist.pages.dev/",NAME="The Personal Biologist",DAY=process.argv[2]||new Date().toISOString().slice(0,10);
const files=[...fs.readFileSync("index.html","utf8").matchAll(/<script src="(js\/[^"]+)"/g)].map(m=>m[1]).filter(f=>!/\/(app|gl|stage|pov|acts|odd)\.js$/.test(f));
const W={console,Math,JSON,Date,setTimeout,clearTimeout,performance:{now:()=>0}};W.window=W;W.self=W;W.localStorage={getItem:()=>null,setItem(){}};W.addEventListener=()=>{};W.document={createElement:()=>({getContext:()=>null,style:{}}),addEventListener(){},getElementById:()=>null,querySelector:()=>null};
vm.createContext(W);for(const f of files)vm.runInContext(fs.readFileSync(f,"utf8"),W,{filename:f});const PB=W.PB;
const E=s=>String(s==null?"":s).replace(/&(?!amp;|lt;|gt;|quot;)/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"),cap=s=>s?s[0].toUpperCase()+s.slice(1):"",slug=s=>String(s).toLowerCase().replace(/&/g,"and").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
const P=[];/* every page: path, title, description, html, plain text */
const H=(n,t)=>({h:n,t}),T=t=>({p:t}),L=a=>({l:a}),K=(t,u)=>({a:u,t}),TB=(h,r)=>({th:h,tr:r});
const rel=p=>"../".repeat(p.split("/").filter(Boolean).length)||"./";
const html=(b,p)=>b.map(x=>x.h?`<h${x.h}${x.h===2?` id="${slug(x.t)}"`:""}>${E(x.t)}</h${x.h}>`:x.l?`<ul>${x.l.map(q=>`<li>${typeof q==="string"?E(q):!q.a?`<b>${E(q.t)}</b>${q.d?": "+E(q.d):""}`:`<a href="${/^https?:/.test(q.a)?E(q.a):rel(p)+q.a}">${E(q.t)}</a>${q.d?": "+E(q.d):""}`}</li>`).join("")}</ul>`:x.th?`<div class="tw"><table><thead><tr>${x.th.map(q=>`<th scope="col">${E(q)}</th>`).join("")}</tr></thead><tbody>${x.tr.map(r=>`<tr>${r.map((q,i)=>i?`<td>${E(q)}</td>`:`<th scope="row">${E(q)}</th>`).join("")}</tr>`).join("")}</tbody></table></div>`:x.a?`<p><a class="go" href="${/^https?:/.test(x.a)?E(x.a):rel(p)+x.a}">${E(x.t)}</a></p>`:`<p>${E(x.p)}</p>`).join("\n");
const text=b=>b.map(x=>x.h?"\n"+"#".repeat(x.h+1)+" "+x.t:x.l?x.l.map(q=>"- "+(typeof q==="string"?q:q.t+(q.d?": "+q.d:"")+(/^https?:/.test(q.a)?" "+q.a:""))).join("\n"):x.th?"| "+x.th.join(" | ")+" |\n|"+x.th.map(()=>"---").join("|")+"|\n"+x.tr.map(r=>"| "+r.join(" | ")+" |").join("\n"):x.a?"":x.p).filter(Boolean).join("\n");
const add=(p,t,d,b,o)=>P.push(Object.assign({p,t,d,b},o));
const short=(s,n=155)=>{s=String(s).replace(/\s+/g," ");if(s.length<=n)return s;return s.slice(0,n-1).replace(/\s+\S*$/,"")+"…"};

/* about */
add("read/about/","How it works and how sure it is","What The Personal Biologist measures, what it estimates, what it guesses, and where the numbers come from.",[
 T("The Personal Biologist is a free speculative evolution lab. You describe a creature, start from a real animal or bend a world, and it works out what biology allows, what that costs and where it breaks. It runs in the browser from fixed rules and data. No AI writes the answers, there is no account and nothing you make is sent anywhere."),
 H(2,"What is measured"),L(["Body weights, brain weights and resting energy use of real animals, where published measurements exist.","How bone, blood pressure, heat, breathing and speed change with body size, from published scaling rules.","Which animals have which abilities, and which crosses between species have been recorded."]),
 H(2,"What is estimated"),L(["Food needs, top speeds and lifespans of invented animals. On the site each of these numbers carries its own label: measured, a trend fitted across species, or the lab's own estimate. The fitted trends scatter by roughly a factor of two either way; the lab's own estimates are looser than that.","Dates in deep time. They come from fossils and from DNA clocks, and the two often disagree by millions of years. Every date here is approximate.","Skin temperature, blood pressure limits and the body shapes in the drawings."]),
 H(2,"What is a guess"),L(["Extra limbs. No backboned animal has ever grown a working third pair of limbs over generations, so anything with one is marked a long shot.","How invented animals behave. In the seven worlds, each guess is labelled as a guess."]),
 H(2,"What it is not"),T("It is a tool for thinking, teaching and worldbuilding. It is not peer reviewed and it does not predict what will evolve. If you find a mistake, please report it on the project's public page."),K("Report a mistake or read the code","https://github.com/RenChuks/personal-biologist")]);

/* legends */
const legends=PB.MYTHS,ASK={dwarf:"Could fantasy dwarves exist?",sasquatch:"Could Sasquatch or Bigfoot exist?",bigfoot:"Could Sasquatch or Bigfoot exist?",thunderbird:"Could a thunderbird or a roc exist?",roc:"Could a thunderbird or a roc exist?",wildman:"Could a wild man of the woods exist?"};
legends.forEach(m=>{const b=[T(m.leg),H(2,"The short answer"),T(m.verdict),H(2,"What stands in the way"),L(m.prob),H(2,"What nature has really done"),...m.real.flatMap(r=>[H(3,r[0]),T(r[1])]),H(2,"Ways it could work"),...m.routes.flatMap(r=>[H(3,r.t),T(r.d)])];if(m.src)b.push(H(2,"Checked against"),L(m.src.map(s=>({t:s[0],a:s[1]}))));b.push(K("Build it in the lab","#library/myths"));
 add(`read/legends/${slug(m.id)}/`,(Object.keys(ASK).filter(k=>m.n.toLowerCase().replace(/ /g,"").includes(k)&&!/giant/i.test(m.n)).map(k=>ASK[k])[0]||`Could a ${m.n.toLowerCase().replace(/^(the|a|an) /,"")} exist?`)+" The real biology",short(m.verdict),b,{up:["read/legends/","Legends"],k:m.n,art:1})});
legends.forEach((m,i)=>{const q=P[P.length-legends.length+i];if(/^Could a [aeiou]/.test(q.t)&&!/^Could a (uni|eu)/.test(q.t))q.t=q.t.replace("Could a ","Could an ")});
add("read/legends/","Legends and monsters, checked against real biology",`${legends.length} creatures from myth and fiction: what stops them, what real animals come close and what could work.`,[T("For each one: the problems, the real animals that come closest, and the versions that could work."),{l:legends.map(m=>({t:m.n,a:`read/legends/${slug(m.id)}/`,d:m.verdict}))}]);

/* limits */
add("read/limits/","How big, fast and deep can life go?","Ten limits on living bodies: flying, standing, breathing, heat and more. Why each wall is there, what moves it and how sure the number is.",PB.LIMITS.flatMap(l=>[H(2,l.q),T(l.why),H(3,"What moves the limit"),L(l.move),H(3,"The rule used here"),T(cap(l.f)+"."),H(3,"How sure is it?"),T(l.sure)]).concat(K("Try the numbers yourself","#limits")));
/* why */
add("read/why/","Why are animals built the way they are?",`${PB.WHY.length} questions about real animals, with the answers: necks, stripes, giants, eyes and more.`,PB.WHY.flatMap(w=>[H(2,w.q),T(cap(w.o[w.a])+"."),...w.why.map(T),T("The bigger idea: "+w.big)]).concat(K("Play these as puzzles","#why")));
/* questions */
add("read/questions/","Evolution questions, answered",`${PB.QA.length} short answers about evolution, bodies and invented creatures.`,PB.QA.flatMap(q=>[H(2,q.q),...[].concat(q.a).map(T)]),{faq:PB.QA.map(q=>[q.q,[].concat(q.a).join(" ")])});
/* laws */
add("read/laws/","The rules of body size and life",`${PB.RULES.length} rules that connect size, strength, heat, food, speed and life, with who found them.`,PB.RULES.flatMap(r=>[H(2,r.n),r.f?T(r.f):null,T(r.d),r.src?T("Source: "+r.src):null].filter(Boolean)));
/* traits */
{const g={};for(const k in PB.TRAITS){const t=PB.TRAITS[k];(g[t.c]=g[t.c]||[]).push(t)}add("read/traits/","What bodies can do, how it evolves and what it costs",`${Object.keys(PB.TRAITS).length} abilities and body parts: why they evolve, how they form, who has them and the price.`,Object.entries(g).flatMap(([c,a])=>[H(2,c),...a.flatMap(t=>[H(3,t.n),T(t.why),T("How: "+t.how),T("Seen in: "+t.ex.join(", ")+"."),t.cost?T("The price: "+t.cost):null].filter(Boolean))]))}
/* coping */
{const N={};(PB.LIMITS||[]).forEach(l=>N[l.id]=l.n);const nm={support:"Holding up a huge weight",blood:"Getting blood to a high head",heat:"Losing heat",cold:"Keeping warm",breath:"Getting enough air",flight:"Staying in the air",food:"Finding enough food",brain:"Feeding a big brain",neck:"Carrying a long neck",hot:"Shedding heat",water:"Living with little water",herd:"Living in huge numbers",climb:"Climbing when heavy"};add("read/solutions/","How real animals get round their limits","Extra hearts, many stomachs, hollow bones and other ways real bodies cope with size, height, heat and hunger.",Object.entries(PB.WAYS).flatMap(([k,a])=>[H(2,nm[k]||cap(k)),...a.flatMap(w=>[H(3,w.t),T(w.how),T("Seen in: "+w.who+"."),T("The price: "+w.cost),T(PB.EVW[w.ev]+".")])]))}
/* gene edits */
add("read/gene-edits/","Gene edits scientists have really made",`${PB.MODS.length} real experiments that changed an animal's body, with a source for each.`,PB.MODS.flatMap(m=>[H(2,m.n),T(m.what),T("What was really done: "+m.real),m.warn?T("Keep in mind: "+m.warn):null,{l:[{t:m.who,a:m.url}]}].filter(Boolean)).concat(K("Open the Splicing chamber","#splice")));
/* animals */
const wt=k=>k>=1000?+(k/1000).toPrecision(3)+" t":k>=1?+k.toPrecision(3)+" kg":k>=.001?+(k*1000).toPrecision(3)+" g":+(k*1e6).toPrecision(2)+" mg";
add("read/animals/",`The ${PB.SPECIES.length} real animals in the lab`,`Typical adult weight, chromosome count and family group of the ${PB.SPECIES.length} real species the lab can start from.`,[T("Weights are typical adult values; real animals vary a lot, and males and females can differ. The time beside each group is roughly when its living members last shared an ancestor."),TB(["Animal","Typical weight","Chromosomes","Group","Group is about this old"],PB.SPECIES.map(s=>{const q=s.p&&s.p[0]||["",""];return[cap(s.n),wt(s.kg),s.chr||"not listed",cap(q[0]),q[1]?q[1]+" million years":""]}))]);
/* bodies */
add("read/animal-bodies/",`Venom, silk, scales, fur: what ${PB.SPECIES.length} real animals carry`,"How each animal gets about, what covers it, its special organs, and how many nerve cells have been counted.",[T("Nerve cell counts come from only a few animals each. Where a relative was counted, we say which."),...PB.SPECIES.flatMap(s=>{const x=PB.evolve(PB.stockS(s.k)),q=PB.skinOf(x),n=PB.neurOf(x);return[H(2,cap(s.n)),T(`Moves by: ${PB.moveOf(x)}. Covered in: ${q.t}. ${q.d}`),{l:PB.kitOf(x).map(z=>({t:z.n,d:z.d}))},T(`Nerve cells: ${n.t} ${n.n}`.trim())]}),K("Open an animal in the lab","#lab")]);
/* families */
add("read/families/",`${PB.FAMS.length} animal families`,"Families of mammals, birds, reptiles and amphibians, as NCBI groups them, with links to learn more about each.",[T("Family lines follow NCBI Taxonomy. Other experts split or join a few. Fish and animals without backbones are not in this list yet."),...PB.FAMG.flatMap((g,i)=>[H(2,g),{l:PB.FAMS.filter(f=>f.g===i).map(f=>{const k=PB.famLinks(f)[0];return{t:f.c?cap(f.c)+" ("+f.n+")":f.n,a:k[1],d:[f.o,f.b!==f.o?f.b:""].filter(Boolean).join(", ")+(f.lost?". Died out":"")}})}]),K("Look up a family in the lab","#library/families")]);
/* behaviours */
add("read/behaviours/","What a behaviour changes",`Teaching, culture, pack hunting and more: ${Object.keys(PB.HABITS).length} ways of living, what each one gains, what it costs and where it is seen.`,[T("Behaviour leaves few marks on a body. These notes say what would change in daily life, and what it could lead to."),...Object.entries(PB.HABITS).filter(([k])=>PB.TRAITS[k]).flatMap(([k,w])=>[H(2,PB.TRAITS[k].n),T(w.day),{l:[...w.plus.map(x=>({t:"Gains",d:x})),...w.minus.map(x=>({t:"Costs",d:x}))]},T("What it needs: "+w.need),{l:w.real},w.src?{l:[{t:w.src[0],a:w.src[1]}]}:null].filter(Boolean)),K("Give one to an animal in the lab","#lab")]);
/* hybrids */
{const nm=k=>{const s=PB.SPECIES.find(z=>z.k===k);return s?s.n:k};add("read/hybrids/","Which animals can have young together?",`${Object.keys(PB.KNOWNHY).length} crosses between species or breeds that have been recorded or tried, and what happened.`,Object.entries(PB.KNOWNHY).flatMap(([k,v])=>[H(2,k.split("|").map(nm).map(cap).join(" and ")),T(cap(v[0])+"."),T(v[1])]).concat(K("Try another pair in the lab","#splice")))}
/* worlds */
PB.SAGA.worlds.forEach(w=>add(`read/worlds/${slug(w.id)}/`,`${w.n}: ${w.dial}`,short(w.t),[T(w.dial+". "+w.look),T(w.t),...w.sp.flatMap(s=>[H(2,s.n),T(cap(s.k)+"."),T(s.t),T("What is real: "+s.real),T("What is a guess: "+s.guess)]),K("See them in 3D","#worlds")],{up:["read/worlds/","The Long Planting"],k:w.n,art:1}));
{const W=["ant","mouse","gecko","cat","human","cow","afele","bluewhale"];PB.POWERS.forEach(p=>{const c=W.map(k=>PB.caseOf(k,p.id)),m=c[4],q=p.id==="made"?"What if an animal were made of glass?":`What if an animal ${p.n}?`.replace("animal is ","animal were ").replace("animal has ","animal had ");add(`read/what-if/${slug(p.id)}/`,q,short(m.head),[T(m.why[0]),...m.why.slice(1).map(T),H(2,"The same sum for eight animals"),{l:c.map(r=>({t:cap(r.h.n),d:PB.VERD[r.v]+". "+r.head}))},H(2,`The working, for ${m.h.a} of ${PB.wf.kg(m.h.M)}`),{l:m.sum.map(s=>({t:s[0],d:s[1]+(s[2]?" ("+s[2]+")":"")}))},H(2,"How to make it work"),T(m.fix),H(2,"The closest real thing"),{l:m.real.map(([a,t])=>({t:a,d:t}))},...(p.src.length?[H(2,"Sources"),...p.src.map(([n,u])=>T(n+": "+u))]:[]),K("Try it on 250 animals and see it move","#what/human/"+p.id)],{k:cap(p.n),up:["read/what-if/","What if?"]})});
add("read/what-if/","What if animals had ridiculous powers?",`${PB.POWERS.length} ridiculous powers, from exploding to being propelled by farts, worked out with real physics for real animals.`,[T("Each answer uses the animal's own weight, length and energy use. The verdict is one of five: "+PB.VERD.join(", ").toLowerCase()+"."),{l:PB.POWERS.map(p=>({t:cap(p.n),a:`read/what-if/${slug(p.id)}/`,d:PB.caseOf("human",p.id).head}))}])}
add("read/worlds/",PB.SAGA.title+": seven worlds, one story",short(PB.SAGA.intro[1]),[...PB.SAGA.intro.map(T),{l:PB.SAGA.worlds.map(w=>({t:w.n,a:`read/worlds/${slug(w.id)}/`,d:w.dial}))},...PB.SAGA.end.map(T)]);

/* futures: the same runs the lab does, worked out once here */
{const X=s=>String(s).replace(/<[^>]*>/g,""),LK=s=>[...String(s).matchAll(/<a href="([^"]+)"[^>]*>(.*?)<\/a>/g)].map(m=>({t:cap(m[2]),a:m[1]})),AN="human reddeer lion rabbit mouse crow komodo frog salmon".split(" "),WD=PB.FSCN.filter(s=>!/none|trophy|swing|snow|century|city/.test(s.id)),RUN=40;
 const cells=(k,a,b)=>{const sp=PB.evolve(PB.stockS(k)),F=PB.futOf(sp),ok=PB.futPress(F);return[...WD.slice(a,b).map(s=>{const E=Object.fromEntries(Object.entries(s.E).filter(([p])=>ok.includes(p)));if(!Object.keys(E).length||s.land&&F.wet)return"does not apply";const r=PB.futRead(PB.futRun(F,{E,N:s.N||5000,over:s.over||1,gens:Math.min(s.gens,2000)},"page",RUN));return Math.round(20*r.alive/RUN)*5+"%"})]};
 /* the runs take a while, so this file calls itself for small pieces, eight at a time, and remembers them until the code of the model changes */
 if(process.argv[3]==="row"){process.stdout.write(JSON.stringify(cells(process.argv[4],+process.argv[5],+process.argv[6])));process.exit(0)}
 const key=require("crypto").createHash("sha1").update(files.filter(f=>!/lessons|forces|find|ui\.js|marks|rig|mesh|render|inside|anatomy|sheet/.test(f)).map(f=>fs.readFileSync(f,"utf8")).join("")+RUN).digest("hex").slice(0,16),mem=path.join(require("os").tmpdir(),"pb-futures-"+key+".json");let rows;
 try{rows=JSON.parse(fs.readFileSync(mem,"utf8"))}catch(e){const Q=[];AN.forEach((k,i)=>{for(let a=0;a<WD.length;a+=3)Q.push([i,a,k])});Q.sort((x,y)=>(y[2]==="salmon")-(x[2]==="salmon"));rows=AN.map(k=>[cap(PB.SPECIES.find(s=>s.k===k).n)]);
  const work=async()=>{for(let j;j=Q.shift();){const[i,a,k]=j,r=await new Promise((ok,no)=>execFile(process.execPath,[__filename,DAY,"row",k,a,a+3],{maxBuffer:1e7},(e,out)=>e?no(e):ok(JSON.parse(out))));r.forEach((v,n)=>rows[i][1+a+n]=v)}};await Promise.all([...Array(8)].map(work));fs.writeFileSync(mem,JSON.stringify(rows))}
 add("read/futures/","How would animals evolve if their world changed?","An ice age, a cave, a new disease, a heavier planet: how often nine animals live on, how they change, and how the model does against real measured cases.",[
  T("The Futures page of the lab takes a real animal, changes its world and runs its history 200 times. Each run gets its own luck and its own guess at the numbers nobody has measured. What usually happens, what sometimes happens and what never happens are all shown."),
  H(2,"How often they live on"),T("Share of runs in which the population survives, to the nearest 5%. These are model results, not forecasts. Each population starts with 3,000 to 5,000 animals and has up to 2,000 generations."),
  TB(["Animal",...WD.map(s=>s.n)],rows),
  H(2,"The worlds"),{l:PB.FSCN.map(s=>({t:s.n,d:s.d}))},
  H(2,"Checked against real life"),T("Fifteen changes that scientists measured. The lab runs each one with the same code and shows where it is right and where it is wrong."),
  ...PB.FCHECK.flatMap(c=>[H(3,c.n+" ("+c.who+")"),T(X(c.real)),{l:LK(c.real).map(l=>({t:"Source: "+l.t.toLowerCase(),a:l.a}))}]),
  H(2,"How it works"),{l:["Each generation, a trait moves by the inherited part of its variation times how hard selection pulls on it. This is the breeder's equation.","Small populations drift more and lose variation faster.","Numbers rise and fall with births, deaths and how much food the place holds. A population that drops below two animals has died out.","Traits stop at the edge of what living animals of that kind show. New body parts are left to the lab, on a scale of millions of years.","It is weakest where one gene does most of the work, where traits are tied together, and where the real cause of trouble is lost habitat."]},
  H(2,"What different worlds ask for"),{l:Object.entries(PB.FWHY).map(([k,o])=>({t:({"temp-":"Colder","temp+":"Warmer",water:"Less water",air:"Less oxygen",light:"Darkness","hunt+":"More hunters","hunt-":"No hunters",food:"Less food",lean:"Hungry seasons",tough:"Hard food",coarse:"Poor food",plague:"Disease",poison:"Poison",wade:"Life in water",ground:"New ground colour","g+":"More gravity","g-":"Less gravity",trophy:"Hunted for size",town:"People close by"})[k]||k,d:Object.entries(o).map(([q,t])=>(q.endsWith("+")?PB.FA[q.slice(0,-1)].up:PB.FA[q.slice(0,-1)].dn)+" ("+X(t)+")").join("; ")+"."}))},
  K("Run your own futures","#futures")])}

/* the two newest doors: measured numbers, and what it would take */
{const P=PB.PARAMS_SRC||{h2:[],general:[]},B=PB.bench,wh={wild:"in the wild",farm:"on farms",pet:"in pets",lab:"in the lab",human:"in people"},S=x=>({t:"Source: "+x.src,a:x.u});
 if(P.h2.length)add("read/numbers/","Measured heritability and other numbers of evolution","Heritability measured in "+P.h2.length+" cases, plus mutation rates, effective population sizes and selection strength, each with its source.",[
  T("Heritability is the share of the differences between parents that reaches their young. It belongs to one population in one place, so two studies of the same animal can both be right."),
  H(2,"Measured in real animals"),{l:P.h2.map(x=>({t:x.animal+", "+x.trait+": "+x.v,a:x.u,d:wh[x.where]+". "+x.src}))},
  H(2,"General numbers"),{l:P.general.map(x=>({t:x.vs,a:x.u,d:x.says+" "+x.src}))},
  H(2,"What the research bench assumes"),{l:B.PARAMS.filter(p=>!p.top).map(p=>({t:p.n,d:p.d}))},
  K("Open the research bench","#bench")]);
 if((PB.GOALS||[]).length){PB.GOALS.forEach(g=>add("read/goals/"+g.id+"/","What would it take to "+PB.lc(g.n)+"?",short(g.one+" "+g.ends),[T(g.one),H(2,"The steps"),...g.steps.flatMap((s,i)=>[H(3,(i+1)+". "+s.n+" ("+PB.ZONES[s.ev].n.toLowerCase()+")"),T(s.d),...(s.who.length?[T("Seen in: "+s.who.map(w=>w.a+" ("+w.w.replace(/\.$/,"")+")").join("; ")+".")]:[]),{l:s.src.map(x=>({t:"Source: "+x.t,a:x.u}))}].filter(b=>!b.l||b.l.length)),H(2,"Where the science ends"),T(g.ends),H(2,"How often and how long"),T(g.times),T(g.took),H(2,"What helps and what stands in the way"),{l:g.blocks.map(b=>({t:b.for.map(k=>PB.ANC[k].n).join(", ")+": "+{stop:"stops it",hard:"makes it harder",help:"helps"}[b.lv],d:b.t}))},H(2,"Other ways"),{l:g.ways.map(w=>({t:w.n,d:w.d+" "+w.like}))},H(2,"Why most animals never go this way"),T(g.why_not),K("Try it on any of "+PB.SPECIES.length+" animals","#goal/dolphin/"+g.id)],{up:["read/goals/","What would it take?"],k:g.n}));
  add("read/goals/","What would it take? Twelve big changes, step by step","Flight, venom, language, warm blood and more: the steps evolution would need, the animals that show each one, and where the science ends.",[T("Evolution has no goals. These pages ask what each step would need, and which real animals have already taken it."),{l:PB.GOALS.map(g=>({t:g.n,a:"read/goals/"+g.id+"/",d:g.one}))},K("Pick an animal and a goal","#goal")])}}
/* forces and lessons: the same words as on the site */
{const X=s=>String(s).replace(/<[^>]*>/g,""),LK=s=>[...String(s).matchAll(/<a href="(https[^"]+)"[^>]*>(.*?)<\/a>/g)].map(m=>({t:"Source: "+X(m[2]),a:m[1]}));
 add("read/forces/","What makes animals change? The eight forces of evolution","Mutation, natural selection, genetic drift, gene flow, sexual selection, arms races, plasticity and history, each in plain words with a measured example.",[
  T("Eight forces shape every living thing. In the lab each one has its own small experiment with sliders."),
  ...PB.FORCES.flatMap(f=>[H(2,f.n),T(f.one),T("What people get wrong: "+f.wrong),T("Measured: "+X(f.real)),{l:LK(f.real)},T("What the small model shows at its starting settings: "+X(PB.forceRun(f.id).say))].filter(b=>!b.l||b.l.length)),
  H(2,"Which force was it?"),{l:PB.FQUIZ.map(([q,k,w])=>({t:q,d:PB.FORCES.find(f=>f.id===k).n+". "+w}))},
  K("Move the sliders yourself","#learn/forces")]);
 const P0=s=>String(s).replace(/\[\[([^|\]]+)\|([^\]]+)\]\]/g,"$2"),LS=s=>[...String(s).matchAll(/\[\[(https[^|\]]+)\|([^\]]+)\]\]/g)].map(m=>({t:"Source: "+m[2],a:m[1]}));
 PB.LESSONS.forEach(l=>{const R=Object.keys(l.runs||{}).map(k=>({t:"Open run "+k,a:"#"+PB.lessonLink(l.runs[k])}));add(`read/lessons/${l.id}/`,l.q+" A free evolution lesson",short(l.idea+" "+l.truth),[
  T(l.age+". About "+l.min+" minutes."),H(2,"The idea"),T(l.idea),T("What students often think: "+P0(l.wrong)),T(P0(l.truth)),
  H(2,"Steps"),{l:l.steps.map(P0)},...(R.length?[{l:R}]:[]),...(l.head?[H(2,"Table to fill in"),TB(l.head,l.rows.map(r=>r.map(c=>c||"")))]:[]),
  H(2,"Questions to write about"),{l:l.write.map(P0)},H(2,"For teachers: what you will see"),T(P0(l.see)),...(l.talk?[H(2,"For teachers: to talk about"),{l:l.talk.map(P0)}]:[]),
  ...(l.real?[H(2,"In real life"),T(P0(l.real)),{l:LS(l.real)}]:[]).filter(b=>!b.l||b.l.length),K("Open this lesson in the lab, with a sheet to print","#learn/lessons/"+l.id)],{up:["read/lessons/","Lessons"],k:l.q,art:1})});
 add("read/lessons/","Free evolution lessons for the classroom",PB.LESSONS.length+" ready-made lessons on natural selection, drift and adaptation. Each has steps, a live experiment, a sheet to print and notes for the teacher.",[
  T("Each lesson is one question that a class can answer by running an experiment in the lab. Nothing to install, no account, no cost. Every student who opens a run sees exactly the same numbers."),
  {l:PB.LESSONS.map(l=>({t:l.q,a:`read/lessons/${l.id}/`,d:l.idea+" "+l.age+", about "+l.min+" minutes."}))},K("Open the lessons in the lab","#learn/lessons")])}

const TOP=P.filter(p=>!p.up);
add("read/","Everything in the lab, as plain pages","The whole library of The Personal Biologist as plain pages: legends, limits, animals, gene edits, worlds and the rules behind them.",[T("The lab itself is interactive. These pages hold the same facts and stories as plain text, for reading, searching and quoting."),{l:TOP.map(p=>({t:p.t,a:p.p,d:p.d}))},K("Open the lab","")]);

const css=`:root{color-scheme:dark}*{box-sizing:border-box}body{margin:0;background:#06110c;color:#e2efe6;font:17px/1.6 "IBM Plex Sans",system-ui,sans-serif}main,header,footer{max-width:760px;margin:0 auto;padding:0 20px}header{padding-top:22px;font-size:15px}a{color:#6ff0b0}h1{font:600 clamp(28px,5vw,40px)/1.12 "Chakra Petch","IBM Plex Sans",system-ui,sans-serif;margin:26px 0 12px}h2{font:600 23px/1.2 "Chakra Petch","IBM Plex Sans",system-ui,sans-serif;margin:38px 0 8px}h3{font-size:18px;line-height:1.3;margin:22px 0 4px}p{margin:.4em 0 .8em}li{margin:.35em 0}.go{display:inline-block;margin:18px 0;padding:11px 18px;border-radius:10px;background:#6ff0b0;color:#06110c;font-weight:600;text-decoration:none}:focus-visible{outline:2px solid #6ff0b0;outline-offset:3px}.tw{overflow-x:auto}table{border-collapse:collapse;width:100%;font-size:15px}th,td{text-align:left;padding:7px 12px 7px 0;border-bottom:1px solid #1d3d2e;font-weight:400;vertical-align:top}thead th{color:#9dbbaa;font-weight:600}footer{color:#9dbbaa;font-size:15px;padding:40px 20px 60px}`;
fs.rmSync("read",{recursive:true,force:true});
for(const q of P){const url=SITE+q.p,r=rel(q.p),crumbs=[[NAME,SITE]];if(q.p!=="read/")crumbs.push(["Library",SITE+"read/"]);if(q.up)crumbs.push([q.up[1],SITE+q.up[0]]);crumbs.push([q.k||q.t,url]);
 const ld=[{"@context":"https://schema.org","@type":q.art?"Article":"CollectionPage",[q.art?"headline":"name"]:q.t,description:q.d,url,inLanguage:"en",isAccessibleForFree:true,dateModified:DAY,isPartOf:{"@type":"WebSite",name:NAME,url:SITE}},{"@context":"https://schema.org","@type":"BreadcrumbList",itemListElement:crumbs.map((c,i)=>({"@type":"ListItem",position:i+1,name:c[0],item:c[1]}))}];if(q.faq)ld[0]={"@context":"https://schema.org","@type":"FAQPage",url,inLanguage:"en",mainEntity:q.faq.map(f=>({"@type":"Question",name:f[0],acceptedAnswer:{"@type":"Answer",text:f[1]}}))};
 fs.mkdirSync(q.p,{recursive:true});fs.writeFileSync(q.p+"index.html",`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${E(q.t)} | ${NAME}</title>
<meta name="description" content="${E(q.d)}">
<link rel="canonical" href="${url}">
<meta property="og:title" content="${E(q.t)}"><meta property="og:description" content="${E(q.d)}"><meta property="og:type" content="${q.art?"article":"website"}"><meta property="og:url" content="${url}"><meta property="og:site_name" content="${NAME}"><meta property="og:image" content="https://personal-biologist.pages.dev/preview.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="A shaggy invented animal standing in a dusk landscape, with the name The Personal Biologist"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#06110c">
<style>${css}</style>
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g,"\\u003c")}</script>
</head>
<body>
<header><a href="${r}">${NAME}</a>${q.p!=="read/"?` / <a href="${r}read/">Library</a>`:""}${q.up?` / <a href="${r}${q.up[0]}">${E(q.up[1])}</a>`:""}</header>
<main>
<h1>${E(q.t)}</h1>
${html(q.b,q.p)}
</main>
<footer><p>Numbers and dates are approximate. <a href="${r}read/about/">How sure is this?</a></p></footer>
</body>
</html>
`)}
fs.writeFileSync("robots.txt",`# Everyone is welcome here, search engines and AI tools included.
User-agent: *
Allow: /

Sitemap: ${SITE}sitemap.xml
`);
fs.writeFileSync("sitemap.xml",`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${["",...P.map(p=>p.p)].map(p=>`<url><loc>${SITE+p}</loc><lastmod>${DAY}</lastmod></url>`).join("\n")}\n</urlset>\n`);
const intro=`# ${NAME}\n\n> A free speculative evolution lab that runs in the browser. Describe a creature, start from one of ${PB.SPECIES.length} real animals or bend a world, and it works out what biology allows, what that costs and where it breaks. Its Futures page runs one animal's history 200 times in a changed world and is checked against 15 real measured cases.\n\nAnswers come from fixed rules and data, not from an AI. Real animals use published measurements where they exist. Invented animals are estimates, usually good to within a factor of two. Dates in deep time are approximate. It is not peer reviewed.\n`;
fs.writeFileSync("llms.txt",intro+`\n## Pages\n\n- [The lab](${SITE}): the interactive site; it needs JavaScript\n${TOP.map(p=>`- [${p.t}](${SITE+p.p}): ${p.d}`).join("\n")}\n\n## Legends\n\n${P.filter(p=>/^read\/legends\/./.test(p.p)).map(p=>`- [${p.k}](${SITE+p.p}): ${p.d}`).join("\n")}\n\n## Everything in one file\n\n- [Full text](${SITE}llms-full.txt)\n`);
fs.writeFileSync("llms-full.txt",intro+P.filter(p=>p.p!=="read/"&&p.p!=="read/legends/").map(p=>`\n\n---\n\n## ${p.t}\n\nPage: ${SITE+p.p}\n\n${text(p.b)}`).join("")+"\n");
const all=P.map(p=>p.t+p.d+html(p.b,p.p)).join(" "),bad=all.match(/.{30}(undefined|NaN|\[object|&lt;[a-z]).{30}/g);
console.log(P.length,"pages;",fs.statSync("llms-full.txt").size,"bytes of text; suspicious:",bad?bad.slice(0,8):"none");

})().catch(e=>{console.error(e);process.exit(1)});
