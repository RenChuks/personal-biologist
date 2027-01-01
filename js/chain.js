/* What one change causes, step by step: the quantity, the formula, and how sure we are. */
var PB=(typeof self!=="undefined"?self:window).PB=(typeof self!=="undefined"?self:window).PB||{};
(()=>{"use strict";
const sig=(x,n=2)=>{const v=+x.toPrecision(n);return v>=1000?v.toLocaleString("en-GB"):String(v)},pc=k=>{const d=Math.round((k-1)*100);return(d>0?"+":"−")+Math.abs(d)+"%"},X=k=>k>=1.1||k<=.91?(k>=1?"×"+ +k.toPrecision(2):"÷"+ +(1/k).toPrecision(2)):pc(k);
const W=x=>sig(x)+" W",KM=x=>sig(x)+" km/h",KG=x=>PB.fmtMass(x),D=x=>sig(x)+"/km²";
/* every quantity the lab computes, what it is built from, and the rule that links them */
const N=[
 {id:"mass",n:"Weight",g:s=>s.mass,f:KG,root:1},
 {id:"len",n:"Body length",g:s=>s.dim.m,f:x=>PB.fmtLen(x),from:"mass",r:"Length grows as the cube root of weight, if the shape stays the same.",c:"law"},
 {id:"bmr",n:"Resting energy",g:s=>s.num.BMR,f:W,from:"mass",r:s=>s.a.endo?"Resting energy ≈ 3.4 × weight^0.75 (Kleiber's law). Each kilogram of a big animal is cheaper to run than each kilogram of a small one.":s.a.metab==="reptile"?"0.34 × weight^0.83 at 30 °C, measured in crocodiles and used here for all reptiles. It drops as the body cools.":"Cold-blooded: about a seventh of a warm-blooded animal of the same weight and temperature, and lower still when cool.",c:"rule"},
 {id:"food",n:"Food a day",g:s=>s.num.food,f:KG,from:"bmr",r:s=>`Out in the world it burns about ${s.a.endo?"3":s.a.metab==="reptile"?"2.5":"1.6"} times resting, and that is converted into the food it actually eats.`,c:"rule"},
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
/* What you can actually see change on the animal, in plain words. */
const EW={tiny:"all but gone",small:"ordinary",large:"large"},PW={none:"plain",plain:"plain",stripes:"striped",spots:"spotted",bands:"banded",rosettes:"rosetted",countershade:"dark above and pale below",warning:"warning colours",mottled:"mottled"},
 CW={fur:"fur",skin:"bare skin",scales:"scales",feathers:"feathers",shell:"a shell",chitin:"a hard shell",slime:"wet skin"},
 hex=c=>{const m=/^#?([0-9a-f]{6})$/i.exec(String(c||""));if(!m)return null;const v=parseInt(m[1],16);return[v>>16&255,v>>8&255,v&255]},
 lum=c=>{const r=hex(c);return r?(r[0]*.299+r[1]*.587+r[2]*.114)/255:null},
 far=(a,b)=>{const x=hex(a),y=hex(b);return x&&y?Math.abs(x[0]-y[0])+Math.abs(x[1]-y[1])+Math.abs(x[2]-y[2]):0};
/* dials you can see on the body but that move no number */
const DW={eyeN:(a,b)=>[`${b} eyes instead of ${a}`,b>a?"Each new pair needs its own nerve and its own share of the brain.":"Fewer eyes to feed and wire."],
 asym:(a,b)=>[b>a?"One eye grows much larger than the other":"The eyes even up",b>a?"Flatfish and some squid do this: one eye watches the dark, the other the light.":""],
 teeth:(a,b)=>[b>a?"Longer fangs":"Shorter teeth",b>a?"Long teeth need a deeper jaw and a wider gape to clear them.":""],
 horns:(a,b)=>[b>a?"Bigger horns":"Smaller horns",b>a?"Horn is cheap keratin over bone, but the neck must carry it.":""],
 ears:(a,b)=>[b>a?"Bigger ears":"Smaller ears",b>a?"More surface catches more sound and sheds more heat.":"Less surface to lose heat through."],
 claws:(a,b)=>[b>a?"Longer claws":"Shorter claws",""],
 tail:(a,b)=>[b>a?"A longer tail":"A shorter tail",""],
 coat:(a,b)=>[b>a?"A thicker coat":"A thinner coat",""],
 wings:(a,b)=>[b>a?"Longer wings":"Shorter wings",""],
 limbN:(a,b)=>[b>a?`${Math.round(b)} more pairs of limbs`:"Fewer limbs","Adding a limb pair means adding the nerves, muscles and blood to run it."],
 hue:()=>["Its colour is tinted by hand",""],dark:()=>["It is shaded lighter or darker by hand",""]};
/* everything else the body grows, loses or rebuilds */
const XW={wings:["A pair of wings spreads from the spare limbs","A backboned wing is a rebuilt limb, so only a body with a pair to spare can grow one and keep walking."],horns:["Horns grow on its head","Horn is cheap keratin over a bony core, but the neck has to carry it."],tusks:["Tusks push out past the lips",""],fangs:["Fangs show at the front of the mouth",""],mane:["A mane grows round the neck and shoulders",""],crest:["A crest rises on its head",""],armor:["Armour plating covers it",""],shell:["It grows a shell",""],sail:["A tall sail runs along its back","Skin stretched over long spines: a radiator, a signal, or both."],spikes:["Spikes line its tail",""],quills:["Quills stand out of the coat",""],glow:["Patches of it glow in the dark",""],patagium:["A sheet of skin stretches between its limbs","Not a wing: a parachute that turns a fall into a glide."],throat:["A throat pouch hangs below the jaw",""],whiskers:["Long whiskers sweep out from the muzzle",""],gills:["Gills open behind the head",""],comb:["A comb stands on its head",""]},
 HW={hands:"gripping hands",claws:"clawed feet",hooves:"hooves",flippers:"flippers",fins:"fins",none:"no hands at all"},
 TW2={none:"no tail",long:"a long tail",short:"a short tail",fluke:"a swimming fluke",thick:"a thick tail",fan:"a fan of tail feathers",caudal:"a fish's tail fin"},
 LW={upright:"standing upright on two legs",quadruped:"walking on all fours",swimmer:"built for swimming",theropod:"balanced on two legs with the tail as a counterweight",flier:"built to fly",serpent:"long and limbless",cephalopod:"built like a squid",octopod:"eight-armed",hexapod:"six-limbed"};
PB.bodyDiff=(A,B)=>{const a=A.form||{},b=B.form||{},out=[];
 const xa=new Set(a.ex||[]),xb=new Set(b.ex||[]);
 Object.keys(XW).forEach(k=>{if(xb.has(k)&&!xa.has(k))out.push({t:XW[k][0],d:XW[k][1]});else if(xa.has(k)&&!xb.has(k))out.push({t:"It loses its "+k.replace(/s$/,"")+(/s$/.test(k)?"s":""),d:""})});
 if(a.plan!==b.plan&&LW[a.plan]&&LW[b.plan])out.push({t:`Its whole body plan changes: ${LW[b.plan]} instead of ${LW[a.plan]}`,d:"This is the biggest change a body can make, and the slowest."});
 if(a.hands!==b.hands&&HW[a.hands]&&HW[b.hands])out.push({t:`Its front feet become ${HW[b.hands]}, not ${HW[a.hands]}`,d:""});
 if(a.tail!==b.tail&&TW2[a.tail]&&TW2[b.tail])out.push({t:`It has ${TW2[b.tail]} now, not ${TW2[a.tail]}`,d:""});
 const g=(x,y,up,dn,why)=>{if(!x||!y)return;const r=y/x;if(Math.abs(Math.log(r))<.06)return;out.push({t:(r>1?up:dn)+" (about "+Math.round(Math.abs(r-1)*100)+"%)",d:why||""})};
 g(a.bulk,b.bulk,"Heavier through the body","Leaner through the body","");
 g(a.legs,b.legs,"Longer legs","Shorter legs","Leg length sets stride, and stride sets the cost of covering ground.");
 g(a.neck,b.neck,"A longer neck","A shorter neck","");
 const sa=(A.S&&A.S.sh)||{},sb=(B.S&&B.S.sh)||{};
 /* traits whose whole point is something you can see */
 const TW={eyeshine:"The eyes throw light back at night, the way a cat's do in headlights",slitpupil:"The pupils narrow to slits",horizpupil:"The pupils become level bars",glow:"Patches of it glow in the dark",transparency:"Its body turns glassy",structcolor:"Its colours catch the light and shift with the angle",osteoderms:"Bony plates set into the skin",quills:"Quills stand out of the coat",mane:"A mane around the neck and shoulders",crest:"A crest rises on its head",prehtail:"The tail becomes a gripping fifth limb",tailclub:"A heavy club of bone grows on the tail tip",webbing:"Webs stretch between the toes",snowshoes:"The feet spread wide, like snowshoes",chromato:"Colour cells spread through its skin, and the pattern they make shifts",bigchest:"A deeper chest, for bigger lungs and heart",sunscreen:"The skin darkens against the sun",browridge:"A heavy ridge of bone over the eyes",fanfingers:"The fingers spread into a fan",chelae:"The front limbs end in pincers",mucus:"A wet film of mucus covers the skin"},
 ta=new Set((A.traits||[]).map(t=>t.id)),tb=new Set((B.traits||[]).map(t=>t.id));
 Object.keys(TW).forEach(k=>{if(tb.has(k)&&!ta.has(k))out.push({t:TW[k],d:""});else if(ta.has(k)&&!tb.has(k))out.push({t:"It loses what "+(PB.TRAITS[k]?PB.TRAITS[k].n.toLowerCase():k)+" gave it",d:""})});
 if((a.aim||0)!==(b.aim||0))out.push({t:b.aim>0?"The eyes swing round to face forward":b.aim<0?"The eyes move out to the sides of the head":"The eyes return to where they sat",d:b.aim>0?"Both eyes now see the same patch of world, which is what lets it judge distance.":b.aim<0?"It can watch almost all the way round, but has little overlap to judge distance with.":""});
 Object.keys(DW).forEach(k=>{const x=PB.dialVal(sa,k),y=PB.dialVal(sb,k);if(x===y||!isFinite(x)||!isFinite(y))return;if(Math.abs(y-x)<(k==="eyeN"||k==="limbN"?.5:.06))return;const[t,d]=DW[k](x,y);out.push({t,d})});
 if((a.eyes||2)!==(b.eyes||2))out.push({t:`${b.eyes} eyes instead of ${a.eyes}`,d:b.eyes>a.eyes?"Each new pair needs its own nerve and its own share of the brain, so they rarely pay for themselves on a face that already sees well.":"Fewer eyes to feed and wire."});
 if(a.eyeSize!==b.eyeSize&&EW[a.eyeSize]&&EW[b.eyeSize])out.push({t:`The eyes go from ${EW[a.eyeSize]} to ${EW[b.eyeSize]}`,d:b.eyeSize==="large"?"A wider opening gathers more light, at the cost of a heavier head and a more fragile eye.":b.eyeSize==="tiny"?"An eye that is never used is expensive to keep, and the first thing selection lets go.":""});
 if(a.pat!==b.pat&&PW[a.pat]&&PW[b.pat])out.push({t:`The coat turns from ${PW[a.pat]} to ${PW[b.pat]}`,d:"Pattern follows what hides it best where it lives, and what it needs to show others."});
 if(a.cov!==b.cov&&CW[a.cov]&&CW[b.cov])out.push({t:`Covered in ${CW[b.cov]} instead of ${CW[a.cov]}`,d:""});
 if(a.head!==b.head)out.push({t:`The head is rebuilt on a ${b.head} plan`,d:""});
 const dl=lum(a.base),dl2=lum(b.base);
 if(far(a.base,b.base)>40)out.push({t:dl!=null&&dl2!=null&&Math.abs(dl2-dl)>.08?`Its main colour grows ${dl2>dl?"paler":"darker"}`:"Its main colour shifts",d:""});
 else if(far(a.acc,b.acc)>60)out.push({t:"Its markings change colour",d:""});
 return out};
/* a trait the body could not keep alongside another: never swallowed, always said out loud */
PB.clashH=(A,B)=>{const old=new Set(((A&&A.audit)||[]).map(x=>x.t)),now=((B&&B.audit)||[]).filter(x=>/had to go$/.test(x.t)&&!old.has(x.t));
 if(!now.length)return"";const esc=PB.esc;
 return`<div class="clsh">${now.map(x=>`<p><b>${esc(x.t)}.</b> ${esc(x.d)}</p>`).join("")}</div>`};
PB.bodyH=(A,B)=>{const D=PB.bodyDiff(A,B);const esc=PB.esc;
 if(!D.length)return'<div class="bdy"><h4>What you can see</h4><p class="q">Nothing on the outside changes. This one works out of sight: inside the body, in what it can sense, or in what it does.</p></div>';
 return`<div class="bdy"><h4>What you can see</h4><ul>${D.map(x=>`<li><b>${esc(x.t)}.</b>${x.d?" "+esc(x.d):""}</li>`).join("")}</ul></div>`};
PB.chainH=(A,B,what)=>{const C=PB.chain(A,B);if(C.length<2)return"";if(C.length>9)C.length=9;const esc=PB.esc,cf=PB.cf;
 return`<div class="cha"><h4>What that caused</h4><p class="small muted">Each step is worked out from the one above it. Hover or tap a label to see what it means.</p>
 <ol class="chl">${(what?[{head:1,n:what}]:[]).concat(C).map((s,i)=>s.head?`<li class="h"><div class="chb"><b>${esc(s.n)}</b><span class="small muted">your change</span></div></li>`:
  `<li${s.bad?' class="bad"':""}><div class="chb"><div class="cht"><b>${esc(s.n)}</b><em>${esc(s.a)} → ${esc(s.b)}</em><i class="${s.k>1?"up":"dn"}">${esc(s.x)}</i></div>${s.r?`<p>${esc(s.r)}</p>`:""}<div class="chf">${s.root?`<span class="cf cf-law" title="This is the change you made.">Your change</span>`:cf(s.c)}${s.dep?`<span class="small muted">follows from ${esc(s.dep.toLowerCase())}</span>`:""}</div></div></li>`).join("")}</ol></div>`};
})();
