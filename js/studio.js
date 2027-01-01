/* The studio, sums only: fills a planet with animals, links them into one food web, and follows one line as its history branches.
   Same seed, same planet: same animals, on any computer. */
window.PB=window.PB||{};
(()=>{"use strict";
const ST=PB.studio={},clone=o=>JSON.parse(JSON.stringify(o)),clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const rngOf=s=>{let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619);return()=>{h=Math.imul(h^h>>>15,2246822507);h=Math.imul(h^h>>>13,3266489909);return((h^=h>>>16)>>>0)/4294967296}};
/* how far past the evidence the builder may go. lv = the weakest evidence allowed for any one change (see line.js) */
ST.TRUTH=[
 {id:"strict",n:"Strict",lv:2,evo:4,d:"Only changes already known from the animal's own family or its close relatives."},
 {id:"stretch",n:"Stretch",lv:3,evo:3,d:"Also changes that evolved in more distant animals. Most good speculative creatures live here."},
 {id:"wild",n:"Wild",lv:4,evo:2,d:"One big assumption each, clearly marked. Physics still has to allow it."}];
const PLANTS=/graz|brows|herbivore|foliv/,MEAT=/carn|pisc|insectiv|myrmec|sangu/;
/* jobs in a community. fam = families whose living members already do something like it */
ST.JOBS={land:[
 {id:"graze",n:"The plant eater",q:"Turns plants into meat. Everything above it depends on this one.",diet:["grazer","browser","herbivore"],kg:[40,900],fam:"ungulate proboscid rodent marsupial hippo turtle lizard ratite primate theropod",ok:s=>PLANTS.test(s.c.diet)&&s.c.loco!=="climber"},
 {id:"small",n:"The small one",q:"Lives fast, breeds fast, and feeds half the neighbourhood.",diet:["auto","omnivore","frugivore"],kg:[.02,2],fam:"rodent primate lizard frog marsupial corvid monotreme salamander crab beetle",ok:s=>s.mass<4},
 {id:"hunter",n:"The hunter",q:"Lives on whatever is smaller than itself.",diet:["carnivore"],kg:[3,35],fam:"felid canid mustelid lizard snake marsupial raptor theropod croc",ok:s=>MEAT.test(s.c.diet)},
 {id:"top",n:"The top hunter",q:"Big enough to take the plant eaters. There are never many of them.",diet:["hypercarnivore","carnivore"],kg:[60,420],fam:"felid canid ursid croc theropod lizard marsupial",ok:s=>MEAT.test(s.c.diet)&&s.mass>30},
 {id:"air",n:"The flier",q:"Goes where nobody on foot can follow.",diet:["auto"],kg:[.01,4],fam:"bat corvid raptor parrot",ok:s=>s.c.loco==="flier"},
 {id:"odd",n:"The odd one",q:"Found a way of living that nobody else here thought of.",diet:["auto"],kg:[.05,60],fam:"monotreme pangolin primate crab spider snake frog salamander turtle mustelid cephalopod rodent marsupial ant beetle",odd:1,ok:s=>!s.c.aquatic||s.plan!=="sessile"}],
 sea:[
 {id:"graze",n:"The plant eater",q:"Grazes the weed or strains the plankton.",diet:["herbivore","filter","omnivore"],kg:[1,900],fam:"fish turtle crab cetacean pinniped hippo proboscid",ok:s=>!/^(carnivore|hypercarnivore|piscivore)$/.test(s.c.diet)},
 {id:"small",n:"The small one",q:"Lives in shoals, and feeds everything bigger.",diet:["auto","omnivore"],kg:[.01,1.5],fam:"fish cephalopod crab stomatopod",ok:s=>s.mass<3},
 {id:"hunter",n:"The hunter",q:"Lives on whatever is smaller than itself.",diet:["carnivore","piscivore"],kg:[3,60],fam:"fish shark cephalopod pinniped croc mustelid",ok:s=>MEAT.test(s.c.diet)},
 {id:"top",n:"The top hunter",q:"Nothing here hunts it. There are never many of them.",diet:["hypercarnivore","carnivore","piscivore"],kg:[150,3000],fam:"shark cetacean pinniped croc",ok:s=>MEAT.test(s.c.diet)&&s.mass>80},
 {id:"floor",n:"The one on the bottom",q:"Cleans up whatever sinks.",diet:["auto","omnivore"],kg:[.02,12],fam:"crab stomatopod cephalopod annelid fish shark",ok:s=>s.mass<40},
 {id:"odd",n:"The odd one",q:"Found a way of living that nobody else here thought of.",diet:["auto"],kg:[.05,80],fam:"cephalopod fish stomatopod crab shark turtle salamander",odd:1,ok:()=>true}]};
ST.NEW={nm:"",biome:"savanna",star:"G",g:1,o2:21,atm:1,dt:0,time:20,truth:"stretch",seed:1,lock:{}};
const SYL=["ka","ve","lo","ri","tam","os","el","mir","ne","thu","sa","dor","ya","quin","ba","len","or","isk","mu","ra"];
ST.nameOf=(seed)=>{const r=rngOf("nm"+seed),n=2+(r()>.55?1:0);let s="";for(let i=0;i<n;i++)s+=SYL[Math.floor(r()*SYL.length)];return s[0].toUpperCase()+s.slice(1)};
const num=(x,a,b,d)=>{x=+x;return isFinite(x)?clamp(x,a,b):d};
/* links come from strangers: every value is checked */
ST.label=w=>w.nm||ST.nameOf(w.seed);
ST.clean=w=>{const N=ST.NEW;w=w&&typeof w==="object"?w:{};const o={nm:String(w.nm||"").slice(0,40),biome:PB.BIO[w.biome]?w.biome:N.biome,star:(PB.STARS||PB.STAR)[w.star]?w.star:N.star,g:num(w.g,.2,3,1),o2:num(w.o2,5,40,21),atm:num(w.atm,.2,10,1),dt:num(w.dt,-40,40,0),time:num(w.time,1,60,20),truth:ST.TRUTH.some(t=>t.id===w.truth)?w.truth:N.truth,seed:Math.round(num(w.seed,0,1e9,1)),lock:{},roll:{}};
 const J=ST.JOBS[PB.BIO[o.biome].aquatic?"sea":"land"];J.forEach(j=>{const l=w.lock&&w.lock[j.id],r=w.roll&&w.roll[j.id];if(l&&PB.ANC[l.anc])o.lock[j.id]=l;if(r)o.roll[j.id]=Math.round(num(r,0,1e6,0))});return o};
ST.jobs=w=>ST.JOBS[PB.BIO[w.biome].aquatic?"sea":"land"];
/* take away whatever lies past the allowed evidence and let the rest stand */
const trim=(S,lv)=>{let sp=PB.evolve(S);for(let i=0;i<4;i++){const bad=sp.derived.filter(t=>PB.evid(sp,t.id)>lv&&t.src!=="founder").map(t=>t.id);if(!bad.length)break;S.block=[...new Set([...(S.block||[]),...bad])];S.traits=(S.traits||[]).filter(t=>!bad.includes(t));sp=PB.evolve(S)}return sp};
const fails=sp=>sp.audit.filter(a=>a.lv==="fail").length,worst=sp=>Math.max(0,...sp.gauges.filter(g=>g.id!=="time").map(g=>g.r));
ST.cast=w0=>{const w=ST.clean(w0),tr=ST.TRUTH.find(t=>t.id===w.truth),J=ST.jobs(w),used=new Set(),seen=new Set(),out=[];
 J.forEach(j=>{const l=w.lock[j.id];if(l)used.add(l.anc)});
 J.forEach(j=>{const l=w.lock[j.id];if(l){const S=Object.assign(clone(l),{biome:w.biome,star:w.star,g:w.g,o2:w.o2,atm:w.atm,dt:w.dt}),sp=PB.evolve(S);out.push({j,S:sp.S||S,sp,lock:true,R:PB.lineOf(sp)});return}
  const r=rngOf([w.seed,j.id,w.roll[j.id]||0,w.biome].join("~")),F=j.fam.split(" ").filter(k=>PB.ANC[k]),L=[];
  for(let n=0;n<34;n++){const anc=F[Math.floor(r()*F.length)],kg=j.kg[0]*Math.pow(j.kg[1]/j.kg[0],r()),diet=j.diet[Math.floor(r()*j.diet.length)],q=r(),wd=r();if(used.has(anc))continue;
   const own=PB.ANC[anc].mass,size=Math.pow(own,.35)*Math.pow(kg,.65),S={anc,biome:w.biome,star:w.star,g:w.g,o2:w.o2,atm:w.atm,dt:w.dt,locked:false,diet,loco:"auto",plan:"auto",mind:"animal",social:"auto",size:String(+clamp(size,j.kg[0]*.6,j.kg[1]*1.3).toPrecision(2)),time:w.time,press:[],traits:[],block:[],wild:0};
   let sp=trim(S,tr.lv);
   if(j.odd||tr.id==="wild"){/* one extra idea, as strange as the setting allows */const c=Object.assign({},sp.c,{S}),own=new Set(sp.traits.map(t=>t.id)),P=Object.keys(PB.TRAITS).filter(id=>!own.has(id)&&!(S.block||[]).includes(id)&&!/language|culture|bigbrain|symbiontmind|clonal|castes|hematophagy/.test(id)&&PB.okTrait(id,c));for(let k=0;k<6&&P.length;k++){const id=P[Math.floor(r()*P.length)],S2=Object.assign(clone(S),{traits:[id]}),s2=trim(S2,tr.lv);if(s2.traits.some(t=>t.id===id)&&!fails(s2)&&worst(s2)<1){sp=s2;Object.assign(S,S2);break}}}
   if(!j.ok(sp)||sp.c.loco==="amphibious"&&!PB.BIO[w.biome].aquatic&&PB.BIO[w.biome].water<.4||fails(sp)||sp.scores.phys<4||sp.scores.evo<tr.evo||worst(sp)>=1)continue;
   const lv=sp.derived.map(t=>PB.evid(sp,t.id)),nd=sp.derived.filter(t=>t.src!=="founder").length;if(lv.some(e=>e>tr.lv))continue;
   const sig=sp.derived.map(t=>t.id).sort().join();if(seen.has(sig)&&sig)continue;
   L.push({v:sp.scores.phys+sp.scores.evo+Math.min(nd,6)*.35+(j.odd?lv.filter(e=>e===3).length*.3:0)-Math.abs(Math.log10(sp.mass/Math.sqrt(j.kg[0]*j.kg[1])))*.4+q*1.6+wd*.01,S,sp,sig})}
  if(!L.length){out.push({j,S:null,sp:null});return}
  L.sort((a,b)=>b.v-a.v);const b=L[0];used.add(b.S.anc);seen.add(b.sig);out.push({j,S:b.S,sp:b.sp,R:PB.lineOf(b.sp)})});
 names(out);return{w,cast:out,web:ST.web(out.filter(x=>x.sp))}};
/* the engine names animals after their world, so a whole cast would share one name. Here each is named after what sets it apart */
const ADJ={venom:"Venomous",chromato:"Shifting",burrows:"Burrowing",deception:"Trickster",toxins:"Poison",glow:"Lantern",quills:"Quilled",horns:"Horned",armor:"Plated",osteoderms:"Plated",patagium:"Gliding",echolocation:"Echo",electro:"Electric",prehtail:"Hook-tailed",depigment:"Ghost",antifreeze:"Frost",torpor:"Sleeping",tooluse:"Clever",mimicry:"Masked",lure:"Angling",crest:"Crested",regen:"Mending",eyeloss:"Blind",heatpits:"Heat-seeking",shell:"Shelled",serpentine:"Ribbon",trunk:"Long-nosed",crushjaw:"Bone-cracking",semelparity:"One-summer",packhunt:"Pack",transparency:"Glass",divespleen:"Diving",flippers:"Paddle",hypsodont:"Grinding",ferment:"Heavy-bellied",bigears:"Long-eared",snowshoes:"Snowshoe",thickcoat:"Woolly",fatstore:"Fat-tailed",longlegs:"Long-legged",gracile:"Slender",nighteyes:"Night",slitpupil:"Slit-eyed",brightcolor:"Painted",countershade:"Two-tone",camo:"Shadow",mucus:"Slick",streamline:"Sleek",needleteeth:"Needle-toothed",keensmell:"Keen-nosed",caching:"Hoarding",migration:"Wandering",waterconserve:"Dry-country",blubber:"Barrel",webbing:"Web-footed",climbclaws:"Climbing",digiclaws:"Digging"},AK=Object.keys(ADJ);
const names=L=>{const N=L.filter(x=>x.sp),cnt={},used=new Set(N.filter(x=>x.lock).map(x=>x.sp.common));N.forEach(x=>x.sp.derived.forEach(t=>cnt[t.id]=(cnt[t.id]||0)+1));N.forEach(x=>{if(x.lock)return;const noun=x.sp.common.replace(/^(?:\S+-)?\S+ /,""),ids=x.sp.derived.map(t=>t.id).filter(t=>ADJ[t]).sort((a,b)=>cnt[a]-cnt[b]||AK.indexOf(a)-AK.indexOf(b)),a=ids.map(t=>ADJ[t]).find(t=>![...used].some(u=>u.startsWith(t+" ")));if(a){x.S.nm=a+" "+noun;x.sp=PB.evolve(x.S);x.R=PB.lineOf(x.sp)}used.add(x.sp.common)})};
/* who eats whom. Hunters above about 21 kg mostly take prey near their own size or larger, smaller ones take much smaller prey (Carbone and colleagues 1999) */
ST.web=L=>{const E=[];L.forEach(a=>{const d=a.sp.c.diet,m=a.sp.mass;a.eats=[];if(!MEAT.test(d)&&d!=="omnivore")return;const big=m>=21.5&&/carn|pisc/.test(d),hi=big?(a.sp.c.social==="group"?6:2.2):.5,lo=big?.05:.0005;L.forEach(b=>{if(a===b||d==="omnivore"&&b.sp.mass>m*.1||/insect|myrmec/.test(d)&&!/beetle|ant|spider|crab|annelid/.test(b.S.anc))return;const q=b.sp.mass/m;if(q<=hi&&q>=lo&&!(b.sp.c.loco==="flier"&&a.sp.c.loco!=="flier"&&q<.02)){E.push([a,b]);a.eats.push(b)}})});return E};
/* ---------- a history that branches ---------- */
ST.EVENTS=[
 {id:"ice",n:"An ice age",d:"12 °C colder, with deep snow.",f:S=>({dt:clamp((+S.dt||0)-12,-40,40),press:["iceage","snow"]})},
 {id:"dry",n:"The rains stop",d:"Their home turns to desert.",land:1,f:()=>({biome:"desert",press:["drought"]})},
 {id:"island",n:"Cut off on an island",d:"No big hunters, and not much room.",land:1,f:()=>({press:["islandP","nopred"]})},
 {id:"trees",n:"The forest closes in",d:"Rainforest spreads over their home.",land:1,f:()=>({biome:"rainforest",press:["climbpred","fruit"]})},
 {id:"sea",n:"The sea rises",d:"All that is left is the shore.",land:1,f:()=>({biome:"coast",press:["opensea","aquapred"]})},
 {id:"cave",n:"Trapped in the dark",d:"Part of the herd is sealed in a cave.",land:1,f:()=>({biome:"cave",press:["darkness","scarce"]})},
 {id:"hunters",n:"New hunters arrive",d:"Faster than anything here before.",f:S=>({press:PB.BIO[S.biome].aquatic?["aquapred"]:["packpred"]})},
 {id:"peaks",n:"The land is pushed up",d:"Thin air and steep rock.",land:1,f:()=>({biome:"mountain",press:["altitude"]})},
 {id:"deep",n:"Food sinks away",d:"They follow it down into the dark.",sea:1,f:()=>({biome:"deep",press:["crushdepth","darkness"]})},
 {id:"reef",n:"Reefs grow up",d:"Open water turns into a maze.",sea:1,f:()=>({biome:"reef",press:["mazes"]})},
 {id:"years",n:"Nothing much happens",d:"The same world, and more time.",f:()=>({press:[]})}];
ST.canEvent=(S,e)=>{const sp=PB.evolve(S),q=!!(PB.BIO[S.biome].aquatic||sp.c.aquatic||sp.c.loco==="swimmer");return!(e.land&&q||e.sea&&!q)};
ST.branch=(S,evId,my,lv)=>{const e=ST.EVENTS.find(x=>x.id===evId),sp=PB.evolve(S),N=clone(S),have=sp.traits.filter(t=>t.src!=="inherited").map(t=>t.id);Object.assign(N,e.f(S));N.inherit=[...new Set([...(S.inherit||[]),...have])].filter(id=>!(S.block||[]).includes(id));N.time=+clamp((+S.time||.01)+my,.01,200).toFixed(2);N.sl=undefined;delete N.sl;delete N.nm;N.traits=[];if(e.id==="years")N.press=clone(S.press||[]);if(lv)trim(N,lv);return N};
/* what the living ends of the tree share, and what only one of them has */
ST.compare=L=>{const sp=L.map(n=>PB.evolve(n.S)),set=sp.map(s=>new Set(s.derived.filter(t=>t.src!=="founder").map(t=>t.id))),all=[...new Set(set.flatMap(s=>[...s]))],cnt=id=>set.filter(s=>s.has(id)).length;return{sp,both:all.filter(id=>cnt(id)>1).sort((a,b)=>cnt(b)-cnt(a)).map(id=>({id,n:cnt(id)})),only:set.map(s=>[...s].filter(id=>cnt(id)===1))}};
})();
