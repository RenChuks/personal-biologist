/* How one body shape becomes another: what living and fossil animals show about each change, and the shapes in between. */
window.PB=window.PB||{};
(function(){
const lc=s=>s?s[0].toLowerCase()+s.slice(1):s;
const SOFT=/^(cephalopod|annelid|cnidarian)$/,ARTH=/^(beetle|ant|spider|crab|stomatopod)$/;
const R=(lv,e,my,t,d)=>({lv,e,my,t,d});
/* lv: how the reviewer takes it. e: taken off the evolution score. my: million years it typically needs. */
const RULE={
 upright(k,a){
  if(SOFT.test(k))return R("fail",2,30,"No skeleton to stand on","Standing upright means stacking weight on stiff legs. This family has no bones and no shell to stack.");
  if(ARTH.test(k))return R("warn",1.4,25,"An upright arthropod","Mantises hold the front of the body up, and that is as close as any of them has come. Every known insect, spider and crab still rests on at least four legs.");
  if(k==="primate")return R("ok",.2,4,"Standing up has happened in this family","One line of apes, ours, went from climbing to walking upright. Early members could do both.");
  if(a.grp==="Mammals"&&a.plan==="quadruped")return R("warn",.7,6,"Upright from four legs","Our own line is the only one known to have become an upright walker. Kangaroos hop on two legs, and ground pangolins walk on two with the body held level. Bears and meerkats stand up to look around, then travel on four.");
  if(a.plan==="theropod"||a.grp==="Birds")return R("warn",.7,5,"A straight-up back","Birds and two-legged dinosaurs balance a level body over the hips. Penguins are the ones that stand upright, because their legs sit so far back.");
  if(a.plan==="swimmer")return R("warn",2.3,40,"Two huge changes in a row","It would first have to become a walker, and only then stand up. Both have happened, but the first took tens of millions of years.");
  if(a.grp==="Alien")return R("ok",.3,6,"Standing up","A six-limbed walker could lift its front end. There is nothing on Earth to compare it with.");
  return R("warn",1.1,8,"Upright from a sprawling body","Some lizards sprint on their hind legs, and crocodile relatives once walked on two. None is known to have held its back straight up.")},
 theropod(k,a){
  if(SOFT.test(k)||ARTH.test(k))return R("fail",2,30,"This shape needs inner bones","A level body balanced on two legs hangs from hips and a backbone. This family has neither.");
  if(a.grp==="Birds")return R("ok",.1,2,"Giving up flight","Birds have done this again and again, above all on islands without hunters.");
  if(/lizard|croc/.test(k))return R("ok",.4,8,"Up onto two legs","Basilisk lizards already sprint this way, and the first dinosaurs came from small reptiles that did it full time.");
  if(a.grp==="Mammals")return R("warn",.7,6,"Two legs, level body","Ground pangolins walk this way, with the tail as a counterweight. Kangaroos hop with the same balance.");
  return R("warn",1.3,15,"Two legs from this start","Nothing in this family is known to have done it.")},
 quadruped(k,a){
  if(k==="snake")return null;
  if(SOFT.test(k)||ARTH.test(k))return R("fail",2,30,"This shape needs inner bones","Four legs under a backbone is a vertebrate body. An insect, spider or crab wears its skeleton outside, and a soft animal has none.");
  if(k==="theropod")return R("ok",.1,6,"Back onto four legs","Dinosaurs did this at least four times. The long-necked, horned, armoured and duck-billed ones all came from two-legged ancestors.");
  if(a.grp==="Birds")return R("warn",1.5,15,"A bird on four legs","No bird is known to have done it. Its front limbs are wings, and most of the fingers are lost or fused.");
  if(k==="human")return R("warn",.6,6,"Back onto all fours","No upright ape is known to have gone back. Dinosaurs did it at least four times, so the change itself is possible.");
  if(a.grp==="Fishes")return R("warn",.8,25,"From fins to legs","It happened once. Every four-legged animal comes from lobe-finned fish that lived about 370 million years ago.");
  return null},
 serpent(k,a){
  if(k==="lizard")return R("ok",0,6,"Losing the legs","Lizards and their kin have become snake-shaped at least 25 times. Among the skinks, close cousins alive today show nearly every step.");
  if(k==="salamander")return R("ok",.2,10,"Losing the legs","Caecilians, relatives of salamanders, have no legs at all. Sirens and amphiumas have only tiny ones.");
  if(a.grp==="Fishes")return R("ok",.2,8,"An eel's shape","Fish have stretched into eels many times.");
  if(k==="annelid")return null;
  if(a.grp==="Mammals")return R("warn",2.5,25,"A mammal without legs","No mammal has ever lost all four legs. Whales and sea cows lost the hind pair, in water. A long, thin, warm body is also expensive: in the cold, weasels burn 50 to 100% more than mammals of the same weight with an ordinary shape.");
  if(a.grp==="Birds")return R("warn",2.4,30,"A bird without legs","No bird has ever lost its legs, or anything close to it.");
  if(SOFT.test(k)||ARTH.test(k))return R("warn",1.6,25,"A legless body","Among insects only larvae such as maggots go without legs. Adults that crawl through soil, such as millipedes, kept theirs.");
  return R("warn",1.3,20,"Losing the legs","Many lizards and some amphibians have done it. This family never has.")},
 naga(k,a){
  if(k==="snake")return R("ok",.2,3,"Holding the front up","Cobras already do it. A king cobra can lift about a third of its body and still move forward.");
  if(/lizard|salamander/.test(k))return R("ok",.6,10,"A long body that keeps its arms","Bipes, a burrowing reptile from Mexico, has lost its hind legs and kept its front ones. Holding the front up all day would be new.");
  if(SOFT.test(k)||ARTH.test(k))return R("fail",2,30,"This shape needs a backbone","A raised coil is held up by a spine with hundreds of joints and the muscles along it.");
  if(a.grp==="Mammals")return R("warn",2.7,28,"A coiled mammal","It would have to lose its hind legs on land and grow a far longer back. No mammal has done either. Whales lost theirs in water, and snakes needed a spine of 200 bones or more.");
  return R("warn",1.6,25,"A coiled body from this start","The front legs would stay and the hind legs would go, as in Bipes, a burrowing reptile. Nothing in this family has done it.")},
 swimmer(k,a){
  if(k==="snake")return R("ok",0,6,"Into the water","Sea snakes did this, with a flattened tail for a paddle.");
  if(k==="cephalopod")return R("ok",.4,8,"A body for open water","Squid are the family's own version.");
  if(ARTH.test(k)||SOFT.test(k))return R("warn",1.2,20,"A fish shape without a backbone","A spindle that swims by bending needs a springy spine. Shrimp and mantis shrimp swim with rows of paddles instead.");
  if(a.grp==="Birds")return R("ok",.4,10,"Wings into flippers","Penguins did this. They fly, in water.");
  if(k==="human"||k==="primate")return R("warn",.6,12,"An ape in the sea","No ape has done it. Whales, seals and sea cows show that land mammals can, given ten million years or so.");
  return R("ok",.2,10,"Back to the water","Whales, seals, sea cows, sea turtles and the extinct ichthyosaurs all came from animals that walked.")},
 flier(k,a){
  if(a.limbs===0||!a.vert)return null;
  if(k==="human"||k==="proboscid"||k==="hippo")return R("warn",0,15,"A long way from flying","Every flier with a backbone started small, light and good at climbing or leaping.");
  if(k==="theropod")return R("ok",0,15,"Feathers first, flight later","Birds are the proof. Small feathered dinosaurs came first.");
  return null},
 cephalopod(k,a,c){
  if(/annelid|cnidarian/.test(k))return R("warn",1.6,60,"Arms from a very different animal","Octopuses are molluscs. Their arms grew from the foot of a snail-like ancestor, over hundreds of millions of years.");
  if(!a.vert)return R("fail",2.4,80,"No route from a hard shell to soft arms","An octopus arm is solid muscle that pushes against itself. This animal's muscles pull on a shell. No arthropod has ever done without one.");
  return R("fail",2.6,80,"No route from bones to boneless arms","An octopus arm has no bones: muscle pushes against muscle, run by its own nerve clusters. Legs have shrunk and vanished many times, but no backboned animal has ever turned them into soft arms. The nearest things we have are trunks and tongues, and those grew from the face.")},
 octopod(k,a){
  if(a.vert)return R("fail",1.6,40,"Eight legs on a backboned animal","Backboned animals have had four limbs at most for about 370 million years.");
  if(k==="beetle"||k==="ant")return R("warn",1.4,30,"Two more legs for an insect","Insects have walked on six legs for about 400 million years, and no line has grown more.");
  if(SOFT.test(k))return R("fail",2,60,"Jointed legs from a soft body","Jointed legs need a hard outer skeleton to bend.");
  return null},
 hexapod(k,a){
  if(a.vert)return null;
  if(/spider|crab|stomatopod/.test(k))return R("ok",.6,8,"Walking on six","Whip spiders walk on six legs and use the front pair as feelers.");
  if(SOFT.test(k))return R("fail",2,60,"Jointed legs from a soft body","Jointed legs need a hard outer skeleton to bend.");
  return null},
 centauroid(k,a){
  if(k==="beetle"||k==="ant")return R("ok",.4,8,"Four legs and two arms","Mantises already have this: four legs to stand on and two for grabbing.");
  if(SOFT.test(k))return R("fail",2,60,"Jointed legs from a soft body","Jointed legs need a hard skeleton to bend.");
  return null}};
const known=S=>S.anc;
PB.CHG=(S,a,plan,c)=>{if(!plan||plan===a.plan||!RULE[plan])return null;if(S.sl&&PB.REAL&&PB.REAL[S.sl]&&PB.REAL[S.sl].plan===plan)return null;return RULE[plan](known(S),a,c)};

/* ---------- the shapes in between ---------- */
/* [name, what it is like, plan, shape dials, extra pose, traits] */
const G=(n,t,plan,sh,mid,tr)=>({n,t,plan,sh:sh||{},mid:mid||null,tr:tr||[]});
const isM=a=>a.grp==="Mammals",isR=a=>a.grp==="Reptiles"||a.grp==="Dinosaurs";
const EDGE={
 "quadruped>upright":a=>[G("Stands up to look",isM(a)?"It rears up to see over grass or to fight, then drops back onto four legs. Bears and meerkats do this today.":"It rears up on its hind legs for a few steps, as basilisk lizards do when they sprint.","quadruped",{legs:.95},{rise:.24}),
  G("Half up","It walks short stretches on two legs, stooped, hands close to the ground. Chimpanzees and gibbons walk like this now and then.","upright",{legs:.72,arms:1.25},{lean:.95}),
  G("Mostly upright","The hips turn into a bowl that carries the gut, and the knees move in under the body. Australopithecus walked like this more than 3 million years ago, and its arms were still long.","upright",{legs:.85,arms:1.12},{lean:.38})],
 "quadruped>theropod":a=>[G("Sprints on its hind legs","The front end lifts when it runs, and the tail balances it. Basilisk lizards do this.","quadruped",{legs:1},{rise:.26}),
  G("Weight moves over the hips",isM(a)?"The front legs do less and shrink. Ground pangolins walk like this, front paws off the ground.":"The front legs do less and shrink. The first dinosaurs were small animals built this way.","theropod",{legs:.8},null)],
 "theropod>upright":()=>[G("The back tips up","The body swings from level toward upright. On land, penguins stand this way because their legs sit so far back.","upright",{legs:.8},{lean:.8}),G("Nearly straight","The tail is no longer needed for balance and shortens.","upright",{legs:.9},{lean:.35})],
 "theropod>quadruped":()=>[G("Leans down to feed","It eats low plants and rests on its hands. Iguanodon could walk on two legs or four.","theropod",{legs:.85},null),G("On four, back legs still longer","Hands turn into front feet. The horned and armoured dinosaurs show this stage in their bones.","quadruped",{legs:.8},null)],
 "upright>quadruped":()=>[G("Stoops","It leans forward more and more, and starts to rest on its hands.","upright",{legs:.85,arms:1.15},{lean:.55}),G("Walks on its hands too","Arms and legs come out about the same length. Gorillas and chimpanzees travel on their knuckles like this.","upright",{legs:.7,arms:1.3},{lean:1.02})],
 "quadruped>serpent":a=>[G("Shorter legs, longer body",isM(a)?"The body stretches and the legs shrink, as in a weasel, which hunts down burrows. Here the back would also need many more bones.":"The spine gains more bones and the legs shrink. Many skinks look like this.","quadruped",{legs:.6},{long:1.28}),
  G("Tiny legs",isM(a)?"Too small to carry it, so it moves by bending its body. No mammal has got this far on land.":"Too small to carry it. It moves by bending its body and folds the legs away when it hurries.","quadruped",{legs:.38},{long:1.65}),
  G("One pair left","Only the hind pair is left, and it does very little. Pythons still carry two small spurs where hind legs used to be.","quadruped",{legs:.35,limbF:0},{long:1.9})],
 "quadruped>naga":a=>[G("Shorter legs, longer body",isM(a)?"The body stretches and the legs shrink, as in a weasel, which hunts down burrows. Here the back would also need many more bones.":"The spine gains more bones and the legs shrink. Many skinks look like this.","quadruped",{legs:.6},{long:1.28}),
  G("Hind legs almost gone",isM(a)?"Basilosaurus, an early whale, had hind legs like this. It lived in water, where nothing had to be carried.":"The back pair is too small to walk on. The front pair still digs and grabs.","quadruped",{legs:.42},{long:1.65}),
  G("Two arms and a long body","Only the front pair is left. Bipes, a burrowing reptile from Mexico, looks like this today.","quadruped",{legs:.5,limbH:0},{long:1.85})],
 "serpent>naga":()=>[G("Lifts its head to look","It raises the front of its body when it needs to see or to threaten. Cobras do this.","serpent",{},{rise:.5})],
 "quadruped>swimmer":a=>isM(a)?[G("Wades and dives","It feeds in the shallows and hides under water. Indohyus, a small hoofed relative of whales, had heavy bones for wading.","quadruped",{legs:.78},null,["webbing"]),
   G("Swims better than it walks","Short legs, big feet, strong back. Ambulocetus, the walking whale, lived like this about 49 million years ago.","quadruped",{legs:.45},{long:1.25},["webbing"]),
   G("Hardly comes ashore","The nostrils move up the snout and the hind legs fade. Seals stopped about here.","swimmer",{size:.9},null,["flippers"])]
  :[G("Feeds in the water","It dives for food and comes out to rest and warm up. Marine iguanas do this.","quadruped",{legs:.8},null,["webbing"]),G("Legs become paddles","The bones of the legs shorten and the toes join into a blade. Early marine reptiles show this step.","quadruped",{legs:.45},{long:1.2},["webbing"])],
 "quadruped>flier":a=>[G("Leaps and glides","Skin stretched between the legs slows each fall. Colugos, flying squirrels and Draco lizards all found this by themselves.","quadruped",{arms:1.2},null,["patagium"]),
  G("First flaps",a.grp==="Mammals"?"The fingers grow long inside the skin. Nobody has found this step for bats: the oldest known, about 52 million years old, could already fly.":"The arm grows into the wing. Nobody has found this step for pterosaurs: the oldest known could already fly.","flier",{wings:.62},null)],
 "theropod>flier":()=>[G("Feathers for warmth and show","Many dinosaurs had feathers and never flew.","theropod",{},null),G("Leaps, glides, flaps a little","Archaeopteryx, about 150 million years ago, had wings, teeth, claws on its fingers and a long bony tail.","flier",{wings:.62},null)],
 "flier>theropod":()=>[G("Flies less and less","With no hunters about, big flight muscles are a waste of food. Rails on islands have lost flight many times.","flier",{wings:.6},null)],
 "flier>quadruped":()=>[G("Hunts on the ground","New Zealand's short-tailed bat folds its wings away and runs on its wrists.","flier",{wings:.7},null)],
 "flier>swimmer":()=>[G("Flies and dives","Puffins and guillemots use the same wings in air and under water.","flier",{wings:.7},null)],
 "swimmer>quadruped":a=>a.grp==="Fishes"?[G("Props itself up","It lies in the shallows and pushes up on its fins to breathe or look. Tiktaalik did this about 375 million years ago.","swimmer",{},null),G("Short legs, still wet","Legs with toes, but a fish's tail. Acanthostega had this body, and eight toes on each front foot.","quadruped",{legs:.48},{long:1.2})]
  :[G("Hauls itself ashore","It drags itself up the beach on its flippers, as seals do.","swimmer",{},null),G("Short, broad legs","The flippers stiffen into feet again.","quadruped",{legs:.5},{long:1.15})],
 "swimmer>serpent":()=>[G("Longer and thinner","Fins shrink and the whole body starts to bend. Eels swim like this.","swimmer",{bulk:.7},null)],
 "serpent>swimmer":()=>[G("Hunts in the shallows","Its tail flattens into a paddle. Sea kraits live like this, half on land.","serpent",{},null)],
 "hexapod>centauroid":()=>[G("The front legs stop walking","They reach out and grab, and only four legs carry it. Mantises live like this.","hexapod",{},null)],
 "upright>swimmer":()=>[G("Wades and dives for food","People already do this for a living. The Bajau of South-east Asia have unusually large spleens, which hold oxygen for a dive.","upright",{legs:.95},null,["webbing"]),G("Short legs, long feet","It spends most of the day in water. This step is imagined: no ape has gone this way.","upright",{legs:.66,bulk:1.15},{lean:.35},["webbing"])],
 "upright>flier":()=>[G("Leaps and glides","A sheet of skin from wrist to ankle. This step is imagined: no ape has ever glided.","upright",{arms:1.3},null,["patagium"]),G("First flaps","The fingers grow long inside the skin, as they did in bats. Imagined here.","flier",{wings:.62},null)],
 "upright>theropod":()=>[G("The back tips forward","The tail would have to grow back to balance it.","upright",{},{lean:.7})],
 "serpent>quadruped":null};
const NONE={cephalopod:"Nobody knows a way there. No living or fossil animal shows a leg turning into a boneless arm, so the lab leaves this gap open instead of drawing steps it would have to make up.",_:"No living or fossil animal shows the steps for this one, so the lab leaves the gap open instead of making them up."};
const path=(p,q)=>{const Q=[[p]],seen={[p]:1};while(Q.length){const w=Q.shift(),e=w[w.length-1];if(e===q)return w;for(const k in EDGE){const[x,y]=k.split(">");if(x===e&&!seen[y]&&EDGE[k]){seen[y]=1;Q.push([...w,y])}}}return null};
/* the stages for a creature, each with a time from 0 to 1 */
PB.steps=S=>{const sp=PB.evolve(S),a=sp.a,b=PB.evolve(PB.startS(S)),p=S.sl?b.plan:a.plan,q=sp.plan;if(p===q||S.made||S.time<.05)return{from:p,to:q,list:[]};
 const none=q==="cephalopod"||/octopod|hexapod|centauroid|sessile/.test(q)&&!(p==="hexapod"&&q==="centauroid"),w=none?null:path(p,q);if(!w)return{from:p,to:q,list:[],gap:NONE[q]||NONE._};
 const L=[];for(let i=1;i<w.length;i++){EDGE[w[i-1]+">"+w[i]](a).forEach(x=>L.push(x));if(i<w.length-1)L.push(G({quadruped:"On four legs",theropod:"On two legs, body level",flier:"In the air",swimmer:"In the water",upright:"On two legs",serpent:"Without legs"}[w[i]]||"Between shapes","It settles into this way of living for a long time before the next change begins.",w[i]))}
 L.forEach((x,i)=>{x.f=.16+.72*i/L.length;x.S=PB.stepS(S,x,x.f)});return{from:p,to:q,list:L,rule:PB.CHG(S,a,q,sp.c)}};
/* the creature as it would stand at one stage */
PB.stepS=(S,x,f)=>{const q=JSON.parse(JSON.stringify(S)),b=PB.startS(S);q.plan=x.plan;q.mind="animal";q.time=Math.max(.02,+S.time*f);q.loco=x.plan==="flier"?"flier":x.plan==="swimmer"?"swimmer":(S.loco==="flier"||S.loco==="swimmer")?"walker":S.loco;
 q.traits=(S.traits||[]).slice(0,Math.round((S.traits||[]).length*f)).concat(x.tr.filter(t=>PB.TRAITS[t]));q.press=(S.press||[]).filter((_,j)=>f>.12+.2*j);
 const sh={};for(const k in S.sh||{}){const v=S.sh[k];if(k==="limbN"){if(f>=.6)sh[k]=v}else if(/^limb/.test(k)){if(f>.6)sh[k]=v}else if(/hue|dark|asym|eyeN/.test(k))sh[k]=k==="eyeN"?(f>.5?v:2):v*f;else sh[k]=v>0?Math.pow(v,f):f>.5?v:1}
 for(const k in x.sh)sh[k]=/^limb/.test(k)?x.sh[k]:(sh[k]||1)*x.sh[k];q.sh=sh;
 const m0=PB.evolve(b).mass,m1=PB.evolve(S).mass;q.size=String(+Math.exp(Math.log(m0)*(1-f)+Math.log(m1)*f).toPrecision(4));if(sh.size)delete sh.size;q.mid=x.mid||undefined;return q};
/* the creature at any moment between its start and today: f from 0 to 1 */
PB.atTime=(S,f,R)=>{R=R||PB.steps(S);if(f>=1)return S;if(f<=0)return PB.startS(S);const L=R.list;if(R.gap||!L.length){const q=PB.stepS(S,{plan:R.gap&&f<.55?R.from:R.to,sh:{},tr:[]},f);if(f>.7)q.mind=S.mind;return q}
 let i=-1;L.forEach((x,j)=>{if(x.f<=f+1e-6)i=j});const a=L[i]||{plan:R.from,sh:{},mid:null,tr:[],f:0},b=L[i+1]||{plan:R.to,sh:{},mid:null,tr:[],f:1},k=(f-a.f)/Math.max(.01,b.f-a.f);let x=a;
 if(a.plan===b.plan){const mix=(p,q,d)=>{const o={};new Set([...Object.keys(p||{}),...Object.keys(q||{})]).forEach(z=>{const u=(p||{})[z],v=(q||{})[z];if(/^limb/.test(z)){if(u!=null)o[z]=u;return}o[z]=(u==null?d(z):u)*(1-k)+(v==null?d(z):v)*k});return o};x={plan:a.plan,sh:mix(a.sh,b.sh,()=>1),mid:mix(a.mid,b.mid,z=>z==="long"?1:0),tr:a.tr}}
 const q=PB.stepS(S,x,f);if(f>.85)q.mind=S.mind;return q};
PB.routeName=p=>lc((PB.PLANS[p]||p).replace(/ \(.*\)/,""));
})();
