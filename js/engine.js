/* The Personal Biologist: the evolution engine. Pure functions, no network. */
window.PB = window.PB || {};
(function(){
const T=PB.TRAITS,mix=PB.mix,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),cap1=s=>s?s.charAt(0).toUpperCase()+s.slice(1):s,lc=PB.lc;
PB.DEFAULT={anc:"felid",biome:"savanna",star:"G",g:1,o2:21,atm:1,dt:0,locked:false,diet:"auto",loco:"auto",plan:"auto",mind:"animal",social:"auto",size:"auto",time:20,press:[],traits:[],block:[],wild:0};
const hash=s=>{let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619);return(h>>>0)};
PB.hash=hash;

/* ---------- formatting ---------- */
const r2n=x=>PB.bigN?PB.bigN(x):sig(x,2);
const sig=(x,n=2)=>{if(!isFinite(x))return"–";if(x===0)return"0";const d=Math.max(0,n-1-Math.floor(Math.log10(Math.abs(x))));return(+x.toFixed(Math.min(6,d))).toLocaleString("en-GB")};
const shift=(hex,dh,dl)=>{let[r,g,b]=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255);const mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn;let h=d?mx===r?((g-b)/d+6)%6:mx===g?(b-r)/d+2:(r-g)/d+4:0,l=(mx+mn)/2,s=d?d/(1-Math.abs(2*l-1)):0;h=((h*60+dh)%360+360)%360;l=Math.min(.82,Math.max(.14,l+dl));if(dh)s=Math.min(.75,s+.08);const k=n=>{const a=(n+h/30)%12;return Math.round(255*(l-s*Math.min(l,1-l)*Math.max(-1,Math.min(a-3,9-a,1)))).toString(16).padStart(2,"0")};return"#"+k(0)+k(8)+k(4)};PB.shift=shift;
PB.fmtMass=kg=>kg<.001?sig(kg*1e6)+" mg":kg<1?sig(kg*1000)+" g":kg<1000?sig(kg)+" kg":sig(kg/1000)+" t";
PB.fmtLen=m=>m<.01?sig(m*1000)+" mm":m<1?sig(m*100)+" cm":sig(m)+" m";
PB.fmtArea=km2=>km2<.01?sig(km2*1e6)+" m²":km2<1?sig(km2*100)+" ha":sig(km2)+" km²";
PB.fmtTime=y=>y<1/12?sig(y*365)+" days":y<1?sig(y*12)+" months":sig(y)+" years";
PB.DIMN={tall:"Height",long:"Length",wingspan:"Wingspan","arm span":"Arm span"};
PB.fmtMy=m=>m===0?"The start":m<.001?`After ${sig(m*1e6)} years`:m<1?`After ${sig(m*1000)} thousand years`:`After ${sig(m)} million years`;

/* ---------- compatibility of a trait with a body ---------- */
function ok(id,c){const a=c.a,t=c.trait;switch(id){
 case"hands":case"patagium":case"webbing":case"snowshoes":case"digiclaws":case"longlegs":case"hooves":case"lowstance":case"robust":case"gracile":return a.limbs>0&&!/swimmer|serpent|cephalopod|sessile/.test(c.plan)&&!(c.plan==="naga"&&/snowshoes|longlegs|hooves|lowstance/.test(id));
 case"flippers":return a.limbs>0&&!/flippers|fins/.test(a.form.hands);
 case"hooves2":return a.grp==="Mammals";
 case"thickcoat":case"bareskin":return!!c.endo&&c.a.vert;
 case"blubber":return!!c.endo&&c.a.vert&&(c.aquatic||c.loco==="swimmer"||c.biome==="ice");
 case"quills":return a.vert&&!c.aquatic;
 case"flightless":return a.plan==="flier"||a.metab==="bird"||a.grp==="Arthropods"&&a.limbs===6;
 case"prehtail":return(a.form.tail!=="none"||a.limbs===0)&&a.form.tail!=="prehensile"&&c.plan!=="swimmer";
 case"echolocation":return a.vert&&(c.loco==="flier"||c.loco==="swimmer"||c.light<.1);
 case"electro":return c.aquatic||c.loco==="swimmer"||c.loco==="amphibious";
 case"soaring":case"hover":return c.loco==="flier";
 case"toothless":return a.vert&&!a.lost.includes("teeth");
 case"whiskers":return a.grp==="Mammals";
 case"bigears":return a.grp==="Mammals"&&a.form.ears!=="none";
 case"alarm":return a.vert;
 case"carnassials":case"bunodont":case"hypsodont":return a.grp==="Mammals";
 case"colorvision":return a.vert;
 case"countershade":case"camo":return c.light>.05;
 case"gills":return true;
 case"migration":return c.plan!=="serpent";
 case"venom":return a.grp!=="Mammals"||a.mass<1;
 default:return T[id]&&T[id].ok?!!T[id].ok(c):true}}
PB.okTrait=(id,c)=>!(c.S&&PB.cant(id,c.S.anc,c.a,c.plan,c.S.sl))&&ok(id,c);
/* ---------- parts a group of animals has nothing to build from ---------- */
const GRPOF=(k,a)=>k==="annelid"?"W":{placental:"M",marsupial:"M",monotreme:"M",bird:"B",reptile:"R",amphibian:"A",fish:"F",insect:"I",arachnid:"S",crustacean:"C",mollusc:"O",cnidarian:"N"}[a.metab]||"";
const CANT=[
 ["thickcoat","RAFON","Fur grows only on mammals, and down only on birds and their dinosaur relatives. This animal's skin has no hair or feather roots to start from. Its relatives in cold places get by with a slow body instead."],
 ["bareskin","BRFO","Cooling down by sweating is a mammal trick. This animal has no sweat glands. It would pant, find shade or wait for night."],
 ["carnassials bunodont hypsodont needleteeth tusks","ISCOWN","Teeth of enamel and dentine grow only in animals with a backbone. Others cut and crush with a beak, a shell edge or hardened jaws."],
 ["osteoderms armor hollowbones keel browridge","ISCOWN","Only animals with a backbone make bone. The others get their armour and support from shell, chitin or muscle."],
 ["hooves","FISCOWN","A hoof is a toenail that took over the whole toe. With no toes, there is nothing to start from."],
 ["stingcells","MBRAFISC","Only jellyfish, corals and their relatives build stinging cells. A few sea slugs steal them by eating jellyfish. An animal like this could be venomous in other ways."],
 ["chelae","MBRAFOWN","This kind of claw is the end of a jointed leg with its skeleton on the outside. Crabs and scorpions have them; a body like this one has no such leg."],
 ["bigears","BRAFISCOWN","Ears that stand out from the head are a mammal feature. Other animals hear with an eardrum at the surface, with hairs, or through the body."],
 ["lateralline","MBR","Fish and many amphibians feel water moving along their sides. The animals that left the water for good lost that sense, and none has got it back, not even whales."],
 ["keratinscales","AFISCOWN","Scales of keratin grow on reptiles, on birds' feet and on a few mammals. Fish scales and insect shells are made of other things."],
 ["highhemo","IN","This animal does not carry its oxygen in blood the way we do. Insects pipe air straight to their cells, and a jellyfish has no blood."],
 ["divespleen","ISCOWN","Only animals with a backbone have a spleen."],
 ["bigchest","IOWN","It has no lungs to enlarge."],
 ["wings","SCOWN","Among animals without a backbone, only insects have ever grown wings."],
 ["bigbrain language tooluse culture teaching deception packhunt","N","It has nerves but no brain. Everything clever would have to start from nothing."]].flatMap(([k,g,d])=>k.split(" ").map(id=>[id,g,d]));
PB.cant=(id,k,a,plan,sl)=>{const g=GRPOF(k,a);if(!g)return null;const r=CANT.find(x=>x[0]===id&&x[1].includes(g));if(r)return r[2];if(a.limbs===0&&/swimmer|serpent|cephalopod|sessile/.test(plan)&&/^(longlegs|digiclaws|webbing|snowshoes|robust|gracile|lowstance|patagium|hooves)$/.test(id))return"It has no legs or toes to build this from.";if((a.lost.includes("teeth")||/^(chicken|pheasant|turkey|guineafowl)$/.test(sl))&&k!=="monotreme"&&/^(carnassials|bunodont|hypsodont|needleteeth|tusks)$/.test(id))return"Its ancestors lost their teeth long ago, and the genes for making enamel have decayed. Bony spikes along the jaw are possible: the extinct pelagornithid birds had them.";if(id==="livebirth"&&/^(corvid|raptor|ratite|parrot|theropod|croc|turtle)$/.test(k))return"No bird, crocodile or turtle, living or fossil, is known to have given birth. They have stayed with eggs all along.";return null};
/* what a thinking member of each family would most likely work with */
PB.GRIPS=["hands","trunk","prehtail","beakhand","liptendrils","tongueorgan","mouthhand","chelae","fanfingers"];
PB.MANIP={};[["primate rodent marsupial","hands","It already holds food in its front paws, so those become its hands"],["ursid mustelid","hands","It already turns food over in its paws, as bears and otters do"],["monotreme lizard frog theropod","hands","Its front feet have free fingers to work with"],["corvid parrot raptor ratite","beakhand","The beak does the fine work while a foot holds on, as in crows and parrots"],["ungulate","liptendrils","Hoofs can't hold things, so the lips learn to"],["proboscid","trunk","The trunk already does this"],["snake","prehtail","With no limbs, the tail and the coils do the holding"],["canid felid","mouthhand","Paws built for running or stabbing can't grip well, so the mouth does the careful work"],["cetacean pinniped fish shark croc turtle hippo pangolin salamander bat","mouthhand","Its mouth is the best tool it has"],["beetle ant spider","mouthhand","Jaws and front legs together already cut, carry and build"],["crab stomatopod","chelae","Its claws already hold and crack things"]].forEach(([ks,t,w])=>ks.split(" ").forEach(k=>PB.MANIP[k]=[t,w]));

/* ---------- the evolve function ---------- */
PB.evolve=function(S0){
 const S=Object.assign({},PB.DEFAULT,S0);S.press=(S.press||[]).filter(id=>PB.PRESS.some(p=>p.id===id));S.traits=(S.traits||[]).filter(id=>T[id]);S.block=(S.block||[]).filter(id=>T[id]);S.wild=+S.wild||0;if(S.sh)S.sh=PB.cleanSh?PB.cleanSh(S.sh):undefined;if(!S.sh)delete S.sh;let sh=S.sh;const zz=k=>PB.dialVal(sh,k);
 const a=PB.ancFor?PB.ancFor(S):PB.ANC[S.anc]||PB.ANC.felid,bio=PB.BIO[S.biome]||PB.BIO.forest,star=PB.STAR[S.star]||PB.STAR.G;
 const press=S.press.map(id=>PB.PRESS.find(p=>p.id===id));
 const c={a,S,biome:S.biome,bio,star,g:+S.g||1,o2:+S.o2||21,atm:+S.atm||1,temp:bio.temp+(+S.dt||0),water:bio.water,light:bio.light*star.light,aquatic:!!bio.aquatic,island:S.biome==="island",o2x:1};
 let pDiet=null,pLoco=null,pSocial=null;
 press.forEach(p=>{const e=p.e||{},qk=[0,.5,1,1.6][(S.pi&&S.pi[p.id])||2];if(e.dt)c.temp+=e.dt*qk;if(e.dw)c.water=Math.max(0,c.water+e.dw*qk);if(e.light!=null)c.light=Math.min(c.light,e.light);if(e.island)c.island=true;if(e.o2x)c.o2x*=e.o2x;if(e.diet)pDiet=e.diet;if(e.loco)pLoco=e.loco;if(e.social)pSocial=e.social});
 if(c.aquatic)c.temp=Math.max(c.temp,-1.8);
 c.po2=c.o2/100*c.atm*c.o2x;
 c.diet=S.diet!=="auto"?S.diet:pDiet||a.diet;
 c.loco=S.loco!=="auto"?S.loco:S.plan==="flier"?"flier":S.plan==="swimmer"?"swimmer":S.plan==="sessile"?"sessile":pLoco||(a.loco==="sessile"?"sessile":null)||(c.aquatic&&!a.aquatic?(S.time>=8&&!/^(ant|spider|crab)$/.test(S.anc)?"swimmer":"amphibious"):!c.aquatic&&a.aquatic&&a.plan==="swimmer"?"amphibious":a.loco);
 c.social=S.social!=="auto"?S.social:pSocial||a.social;
 c.mind=S.mind;
 c.endo=!!a.endo;
 /* body plan */
 let plan=S.plan;
 if(plan==="auto"){plan=a.plan;
  if(c.loco==="flier"&&a.vert&&a.limbs===4)plan="flier";
  if(c.loco==="swimmer"&&a.vert&&a.limbs===4&&(S.time>=8||a.aquatic))plan="swimmer";
  if(a.plan==="flier"&&c.loco!=="flier")plan=a.metab==="bird"?"theropod":"quadruped";
  if(a.plan==="swimmer"&&c.loco!=="swimmer")plan="quadruped";
  if(c.loco==="sessile")plan="sessile";
  if(S.traits.includes("bipedal")&&!["swimmer","flier","cephalopod","sessile"].includes(plan)){
   if(a.limbs===4&&a.vert)plan=a.plan==="theropod"?"theropod":"upright";
   else if(a.limbs===0)plan="naga";
   else if(a.limbs===6&&a.vert)plan="centauroid"}
  if(c.loco==="burrower"&&a.limbs===0)plan="serpent"}
 c.plan=plan;
 /* trait collection */
 const tr=new Map(),SL=S.sl&&PB.REAL&&PB.REAL[S.sl]&&PB.stockOf(S.sl).look.a===S.anc?S.sl:null,LIVE=!!SL&&S.time<=.01;/* LIVE: a species as it is, with no time to adapt */
 const add=(id,why,src)=>{if(!T[id]||tr.has(id))return;c.trait=id;if(src!=="chosen"&&!PB.okTrait(id,c))return;tr.set(id,{id,why,src})};
 const inh=(id,why)=>{if(T[id]&&!tr.has(id))tr.set(id,{id,why,src:"inherited"})};
 const sameDiet=c.diet===a.diet,sameLoco=c.loco===a.loco;
 (PB.INH[S.anc]||[]).forEach(id=>inh(id,"Inherited from its ancestor"));
 (S.inherit||[]).forEach(id=>{if(T[id]&&!tr.has(id))tr.set(id,{id,why:"Passed down from its founder species and still useful here",src:"founder"})});
 if(S.anc==="human")["bipedal","hands",...(c.mind==="sapient"?["bigbrain","language","tooluse","longchild","culture","bareskin"]:[])].forEach(id=>inh(id,"Humans already have it"));
 // mind
 if(c.mind!=="animal")add("bigbrain",c.mind==="sapient"?"Language, planning and tool-making need a large, energy-hungry brain":"Solving problems and tracking a social group reward a bigger brain","mind");
 if(c.mind==="sapient"){add("language","Cooperation and teaching need a way to share complex ideas","mind");add("tooluse","Tools extend what the body can do","mind");add("longchild","A big brain takes years to grow and fill with skills","mind");add("culture","Knowledge passed between generations outpaces genes","mind")}
 // plan
 const chg=plan!==a.plan;
 if(plan==="upright"){add("bipedal","Standing up frees the forelimbs and lifts the head above cover","plan");if(c.mind!=="animal"||a.form.hands==="hands")add("hands","Free forelimbs become manipulating hands","plan")}
 if(plan==="theropod"&&a.plan!=="theropod")add("bipedal","A level two-legged stance, balanced by the tail, frees the arms","plan");
 if(plan==="theropod"&&c.mind==="sapient"&&a.grp!=="Birds")add("hands","Free forelimbs become manipulating hands","plan");
 if(plan==="centauroid"){add("sixlimbs","The front limb pair lifts off the ground to become arms","plan");add("hands","The raised front limbs become hands","plan")}
 if(plan==="naga"){add("reared","Raising the front body frees it to work and to see","plan");if(a.limbs===0&&c.mind!=="animal")add("prehtail","With no limbs, the tail tip becomes its hand","plan")}
 if(plan==="serpent"&&a.limbs>0)add("serpentine","A long, limbless body slides through burrows and crevices","plan");
 if(plan==="swimmer"&&chg){add("streamline","Open water punishes drag","plan");add("flippers","Limbs become paddles and steering fins","plan")}
 if(plan==="flier"&&chg){add("wings","Gliding leaps become powered flight","plan");if(a.vert){add("hollowbones","Lighter bones make flight cheaper","plan");add("keel","Flight muscles need a deep anchor","plan")}}
 // a thinking species keeps its own body and works with whatever grips best
 if(c.mind==="sapient"&&!["upright","centauroid","naga","sessile"].includes(plan)&&!tr.has("hands")&&!tr.has("trunk")&&!S.traits.some(id=>PB.GRIPS.includes(id))){const M=PB.MANIP[S.anc];if(M&&!tr.has(M[0])){if(ok(M[0],Object.assign({},c,{trait:M[0]})))add(M[0],M[1],"mind");else if(plan!=="cephalopod")add("mouthhand","Its mouth is the best tool it has","mind")}}
 // locomotion
 if(!sameLoco||c.loco!==a.loco){const L=c.loco;
  if(L==="cursorial"){add("longlegs","Open ground rewards speed","loco");if(/herb|grazer|browser/.test(c.diet)&&a.grp==="Mammals")add("hooves","Hard ground and long chases reward running on toe tips","loco")}
  if(L==="climber"){add("hands","Gripping branches rewards grasping digits","loco");add("prehtail","A gripping tail is a fifth limb in the trees","loco");add("forwardeyes","Leaping between branches needs depth perception","loco")}
  if(L==="glider")add("patagium","Gliding between trees is cheaper and safer than climbing down","loco");
  if(L==="burrower"){add("digiclaws","Digging is its way of life","loco");add("eyeloss","Underground, eyes matter little","loco");add("burrows","Tunnels are a home safe from weather and predators","loco")}
  if(L==="swimmer"){add("streamline","Water rewards a smooth, spindle-shaped body","loco");add("flippers","Paddles beat legs in water","loco");if(c.temp<20)add("blubber","Cold water drains heat fast","loco")}
  if(L==="sessile"){add("holdfast","It anchors itself to one spot for life","loco");add("filterfeed","Food must come to it","loco");if(a.vert)add("eyeloss","A rooted animal needs eyes far less","loco")}
  if(L==="amphibious"){add("webbing","It paddles as well as walks","loco");if(a.resp==="gills")add("airbreath","Out of water it must breathe air","loco")}}
 // diet
 {const D=c.diet,why=sameDiet?null:"Its new diet";
  const dd=(id,w)=>sameDiet?inh(id,"Inherited from its ancestor"):add(id,w,"diet");
  if(D==="hypercarnivore"){dd("carnassials","Pure meat needs shearing teeth");dd("forwardeyes","Pouncing needs depth judgement")}
  if(D==="carnivore"){if(a.grp==="Mammals")dd("carnassials","Meat needs shearing teeth");dd("forwardeyes","Hunting needs depth judgement")}
  if(D==="piscivore")dd("needleteeth","Slippery fish need gripping teeth");
  if(D==="insectivore")dd("keensmell","Insects are found by smell as much as sight");
  if(D==="myrmecophage"){dd("longtongue","Termites and ants must be licked out of tunnels");dd("toothless","Insects need no chewing");dd("digiclaws","Mounds must be broken open");dd("slowmetab","Insects are a low-energy food eaten slowly")}
  if(D==="scavenger"){dd("acidstomach","Rotting meat carries dangerous bacteria");dd("keensmell","Carcasses are found by smell");if(c.loco==="flier")dd("soaring","Searching wide areas cheaply")}
  if(D==="omnivore")dd("bunodont","A mixed diet needs all-purpose teeth");
  if(D==="frugivore"){dd("colorvision","Ripe fruit is found by colour");if(c.loco==="climber")dd("hands","Fruit is picked by hand")}
  if(D==="browser")dd("ferment","Leaves need microbial fermentation");
  if(D==="grazer"){dd("hypsodont","Gritty grass wears teeth down");dd("ferment","Grass is mostly cellulose");dd("widefield","Grazing in the open means watching all round")}
  if(D==="herbivore")dd("ferment","Plants need microbial fermentation");
  if(D==="nectarivore"){dd("longtongue","Nectar sits deep in flowers");if(c.loco==="flier")dd("hover","Feeding without landing")}
  if(D==="filter")dd("filterfeed","Plankton is too small to catch one by one")}
 // climate and planet
 if(c.temp<=2&&!c.aquatic){if(c.endo){add("thickcoat",`Average temperatures around ${Math.round(c.temp)} °C drain body heat`,"climate");add("shortlimbs","Short extremities lose less heat (Allen's rule)","climate")}else{add("antifreeze","Freezing would destroy its cells","climate");add("torpor","A cold-blooded body must shut down through winter","climate")}}
 if(c.temp<=10&&(c.aquatic||c.loco==="swimmer")&&c.endo)add("blubber","Cold water drains heat about 25 times faster than air","climate");
 if(c.temp>=28&&!c.aquatic){if(c.endo){add("bigears","Big, thin ears radiate heat","climate");if(c.mind==="sapient"||c.loco==="cursorial")add("bareskin","Sweating bare skin dumps heat during long activity","climate")}if(c.water<.3)add("nocturnal","Days are too hot for activity","climate")}
 if(c.water<.2&&!c.aquatic){add("waterconserve","Water is almost never available","climate");add("nocturnal","Night is cooler and moister","climate");add("burrows","Burrows stay cool and humid","climate")}
 if(c.light<.1){if(S.biome==="cave"||S.press.includes("cavesP")){add("eyeloss","In total darkness eyes are useless and costly","climate");add("depigment","Colour has no use in the dark","climate");add("whiskers","It finds its way by touch","climate");add("keensmell","Smell works without light","climate")}
  else{add(c.aquatic?"glow":"nighteyes","Light is almost absent","climate");add("echolocation","Sound replaces sight in darkness","climate");add("whiskers","It finds its way by touch","climate")}}
 if(S.star==="M"&&!c.aquatic){add("irvision","Its star shines mostly in red and near-infrared","planet");add("darkpigment","Red dwarfs flare often, bathing the surface in radiation","planet");if(c.light<.5)add("nighteyes","Daylight is dim","planet")}
 if(S.star==="F"&&!c.aquatic){add("uvvision","Its star is rich in ultraviolet, and many surfaces show UV patterns","planet");add("darkpigment","Strong ultraviolet damages DNA","planet")}
 if(c.g>=1.6&&!c.aquatic&&a.limbs>0&&!/serpent|naga|cephalopod|sessile/.test(plan)){add("robust",`Gravity of ${c.g} g multiplies the load on every bone`,"planet");if(plan!=="upright")add("lowstance","A fall hurts far more in strong gravity","planet")}
 if(c.g<=.6&&!c.aquatic&&a.limbs>0)add("gracile",`Gravity of only ${c.g} g lets bones be light and long`,"planet");
 if(c.po2<.16&&!c.aquatic&&a.vert){add("bigchest","Thin oxygen needs more lung surface","planet");add("highhemo","Blood must grab oxygen more tightly","planet")}
 // habitat: every place leaves its own mark
 if(S.time>=.5){let n=0;const lim=S.time>=5?3:1;(PB.HAB[S.biome]||[]).forEach(([id,w])=>{if(n>=lim)return;if(tr.has(id)){return}if(id==="longlegs"&&c.g>=1.6||id==="thickcoat"&&c.temp>22||id==="nighteyes"&&tr.has("eyeloss")||id==="bigears"&&c.temp<10||id==="brightcolor"&&tr.has("camo"))return;const k=tr.size;add(id,w,"climate");if(tr.size>k)n++})}
 // social
 if(c.social==="group"&&c.social!==a.social){if(PB.DIET[c.diet].tr==="carn"&&a.vert)add("packhunt","Hunting together brings down bigger prey","social");else add("alarm","Many eyes spot danger first","social")}
 if(c.social==="eusocial"&&a.social!=="eusocial"){add("castes","Close relatives gain by helping one breeder (kin selection)","social");if(a.vert)add("coopbreed","Helpers raise the colony's young","social")}
 // pressures
 press.forEach(p=>{let n=0;const q=(S.pi&&S.pi[p.id])||2,lim=q===1?1:(S.time>=30?3:2)+S.wild+(q===3?2:0);p.t.forEach(id=>{if(n>=lim||tr.has(id))return;if(id==="flightless"&&!(a.plan==="flier"||a.metab==="bird"))return;const k=tr.size;add(id,cap1(p.why),"pressure:"+p.id);if(tr.size>k)n++})});
 if(S.press.includes("nofire")&&c.mind!=="sapient")tr.delete("bigjaws"),tr.delete("fermenting");
 if(S.press.includes("islandP")||c.island){/* island rule handled by size */}
 // environment: traits this world favours (removable)
 {let n=0;const envMax=S.time<.3?0:3+S.wild*2;Object.keys(T).forEach(id=>{const d=T[id];if(!d.env||tr.has(id)||n>=envMax)return;c.trait=id;if(!PB.okTrait(id,c))return;let w=null;try{w=d.env(c)}catch(e){}if(w){const k=tr.size;add(id,w,"env");if(tr.size>k)n++}})}
 // contingency: with wild evolution, history adds chance innovations
 if(S.wild>=2){const ids=Object.keys(T),r=PB.rng?PB.rng("wild:"+JSON.stringify([S.anc,S.biome,S.press,S.time])):Math.random;let n=0,g=0;while(n<3&&g++<60){const id=ids[Math.floor(r()*ids.length)];if(tr.has(id)||/bigbrain|language|culture|tooluse|giant|dwarf|wings|sixlimbs|gills|pelvicgrasp/.test(id))continue;c.trait=id;if(!PB.okTrait(id,c)||T[id].v&&T[id].v(c))continue;const k=tr.size;add(id,"A chance innovation that happened to pay off: evolution is contingent, and history could have gone many ways","wild");if(tr.size>k)n++}}
  // a real species keeps what it really has, not what the lab would predict for it
 if(LIVE){[...tr].forEach(([id,t])=>{if(t.src!=="inherited"&&t.src!=="founder")tr.delete(id)});PB.REAL[SL].has.forEach(id=>inh(id,"This species has it"))}
 if(SL&&PB.NOTS&&PB.NOTS[SL])PB.NOTS[SL].forEach(id=>{const t=tr.get(id);if(t&&/inherited|founder/.test(t.src))tr.delete(id)});
 if(SL&&!LIVE)PB.REAL[SL].has.forEach(id=>{if(/^(venom|electro|echolocation|saltgland|chromato|keensmell|magneto|heatpits|infrasound)$/.test(id))inh(id,"This species has it")});
 // chosen
 S.traits.forEach(id=>add(id,"Added by you","chosen"));
 // removed by you
 const removed=[];S.block.forEach(id=>{const t=tr.get(id);if(t&&t.src!=="chosen"){removed.push(t);tr.delete(id)}});
 // mutually exclusive
 if(tr.has("giant")&&tr.has("dwarf"))tr.get("giant").src==="chosen"?tr.delete("dwarf"):tr.delete("giant");
 /* Two traits that cannot both be true. What you asked for yourself wins; the clash is written down, never swallowed. */
 const YOU=new Set(S.traits||[]),CLASH=[],clash=(a,b,fall,why)=>{if(!tr.has(a)||!tr.has(b))return;const d=YOU.has(a)&&!YOU.has(b)?b:YOU.has(b)&&!YOU.has(a)?a:fall;tr.delete(d);CLASH.push([d,d===a?b:a,why])};
 clash("nighteyes","eyeloss","nighteyes","An eye that has been given up cannot also be rebuilt for the dark.");
 clash("camo","warning","camo","Hiding and shouting are opposite jobs: a pattern cannot do both.");
 clash("bareskin","thickcoat",c.temp<15?"bareskin":"thickcoat","Bare skin and a thick coat are the same skin doing opposite jobs.");
 clash("countershade","depigment","countershade","Countershading needs pigment to work with.");
 if(c.loco==="flier"&&tr.has("flightless"))tr.delete("flightless");
 const has=id=>tr.has(id)&&tr.get(id).src!=="inherited";
 /* ---------- size ---------- */
 const soft=!a.vert&&!/insect|arachnid|crustacean|alien/.test(a.metab),arthMax=soft?1/c.g:.5*Math.pow(c.po2/.21,4),landMax=80000/Math.pow(c.g,3),flyMax=250*c.atm/Math.pow(c.g,1.5)*[["armor",.6],["shell",.25],["osteoderms",.75],["mineralarmor",.6],["blubber",.8],["ferment",.8]].reduce((k,[id,v])=>k*(tr.has(id)?v:1),1);
 let m;
 if(S.size!=="auto")m=+S.size;
 else{m=a.mass;
  if(c.mind==="sapient")m=Math.max(m,a.vert?35:c.aquatic?15:3);else if(c.mind==="clever")m=Math.max(m,a.mass*1.6);
  if(c.endo){if(c.temp<10)m*=1+.025*(10-c.temp);if(c.temp>25)m*=Math.max(.6,1-.02*(c.temp-25))}
  if(c.island){if(m>20)m*=.3;else if(m<2)m*=3}
  const pm={nopred:1.6,extinction:.4,scarce:.6,climbpred:.6,bigprey:1.25,domestic:.85,iceage:1.2,fragment:.7};S.press.forEach(id=>{if(pm[id])m*=pm[id]});
  if(has("giant"))m*=6;if(has("dwarf"))m*=.25;
  if(!S.press.includes("extinction")&&!c.island)m*=1+Math.min(1,S.time/100)*.5;
  if(c.loco==="swimmer"&&c.endo&&!a.aquatic)m*=1.5;
  if(!c.aquatic&&c.loco!=="swimmer")m*=Math.pow(1/c.g,1.5);
  if(c.loco==="flier")m=Math.min(m,flyMax*.2);
  if(!a.vert&&!c.aquatic&&!has("giant")&&!S.press.includes("nopred"))m=Math.min(m,Math.max(a.mass,arthMax*.3));
  if(!c.aquatic)m=Math.min(m,landMax*.6)}
 if(has("sixlimbs")&&a.vert&&!/centauroid|hexapod|serpent|sessile/.test(plan)&&!(sh&&sh.limbN)){sh=Object.assign({},sh,{limbN:1});S.sh=sh}
 const XL=+(sh&&sh.limbN||0);
 if(sh)m*=zz("size")*PB.shapeMass(sh);
 m=Math.max(1e-6,m);c.mass=m;
 /* ---------- dimensions ---------- */
 const cb=Math.cbrt(m);let dim;
 const leg=has("longlegs")||has("gracile")?1.15:has("lowstance")||has("robust")?.85:1;
 if(plan==="upright")dim={h:.42*cb*(has("gracile")?1.08:1),t:"tall"};
 else if(plan==="theropod")dim=a.metab==="bird"?{h:.5*cb*leg,t:"tall",l:.9*cb}:{h:.2*cb*leg,t:"long",l:.62*cb};
 else if(plan==="centauroid")dim={h:.55*cb,t:"tall",l:.5*cb};
 else if(plan==="naga")dim={h:.38*cb,t:"tall",l:1.05*cb};
 else if(plan==="serpent")dim={l:1.1*cb,t:"long"};
 else if(plan==="swimmer")dim={l:.5*cb,t:"long"};
 else if(plan==="flier")dim={l:1.4*cb,t:"wingspan"};
 else if(plan==="cephalopod")dim={l:.9*cb,t:"arm span"};
 else if(plan==="sessile")dim={h:.7*cb,t:"tall"};
 else if(plan==="hexapod"||plan==="octopod")dim={l:(a.vert?.4:.45)*cb,t:"long"};
 else dim={l:.36*cb,t:"long",h:.36*cb*.6*leg};
 const RL=SL&&PB.REAL[SL];
 if(RL&&RL.dm&&plan===(RL.plan||(S.anc==="human"?"upright":a.plan))){const k=RL.dm*Math.cbrt(m/PB.stockOf(SL).kg);if(dim.l&&RL.dt!=="tall")dim.h=dim.h?dim.h*k/dim.l:dim.h;if(RL.dt==="tall"){if(dim.l&&dim.h)dim.l*=k/dim.h;dim.h=k}else dim.l=k;dim.t=RL.dt;dim.real=1}
 /* big bodies on land change shape: legs thicker and shorter, feet padded. k is how many times more weight each leg carries than its ancestor's did */
 let grav=null;if(a.vert&&a.limbs>0&&!c.aquatic&&!/swimmer|flier|serpent|naga|cephalopod|sessile/.test(plan)){const m0=RL&&PB.stockOf(SL)?PB.stockOf(SL).kg:a.mass,n0=/upright|theropod/.test(a.plan)||S.anc==="human"?2:4,n1=/upright|theropod/.test(plan)?2:4,k=m/n1/(m0/n0),per=m/n1,gr=clamp(Math.log10(Math.max(1,per/90))/Math.log10(1000/90),0,1),g0=clamp(Math.log10(Math.max(1,m0/n0/90))/Math.log10(1000/90),0,1);if(k>1.6&&per>60){const T=clamp(Math.pow(k/1.6,1/7)*(1+.25*Math.max(0,gr-g0)),1,2.1),L=1-.2*Math.max(0,gr-g0);grav={k,T,L,gr:Math.max(0,gr-(g0>.5?g0:0)),per,m0};const q=Math.pow(L,.6);if(dim.t==="tall")dim.h*=q}}
 dim.m=dim.t==="tall"?dim.h:dim.l;
 /* ---------- form for drawing ---------- */
 const af=a.form,f={plan,head:af.head,cov:af.cov,pat:af.pat,base:af.base,acc:af.acc,eye:af.eye,eyes:af.eyes!=null?af.eyes:2,eyeSize:"small",ears:af.ears,tail:af.tail,hands:af.hands,ex:[...(af.ex||[])],bulk:1,legs:1,neck:1,endo:c.endo,aquatic:c.aquatic||c.loco==="swimmer"};
 if(SL){const lg=/^(lion|tiger|leopard|jaguar|snowleopard|cat|wildcat|leopardcat|serval|lynx|bobcat|puma|cheetah|wolf|dog|coyote|jackal|fox|pampasfox|polar|brownbear|blackbear|baboon|gelada|macaque|chimp|bonobo|orangutan|gorilla|trex|crocodile|siamcroc|alligator|cobra)$/.test(SL);f.fg=lg?1:0;if(LIVE){f.ex=f.ex.filter(x=>x!=="fangs");if(lg)f.ex.push("fangs")}}/* only animals whose long teeth really show */
 if(SL==="trex"&&LIVE)f.cov="scales";/* the skin patches found are scaly */
 if(plan==="upright"&&f.head==="primate"&&c.mind==="sapient")f.head="hominid";
 if(plan==="swimmer"&&!/fish|shark|cetacean/.test(f.head)){f.head=a.grp==="Mammals"?"cetacean":"fish";f.tail=a.grp==="Mammals"?"fluke":"caudal";f.hands=a.grp==="Mammals"||a.grp==="Reptiles"?"flippers":"fins";f.ears="none"}
 if(plan!=="swimmer"&&/fish|shark|cetacean/.test(f.head)){f.head=a.grp==="Mammals"?"ungulate":"reptile";f.tail="thick";f.hands=a.grp==="Mammals"?"flippers":"claws";if(a.grp==="Fishes")f.cov="scales"}
 if(plan==="serpent"){f.hands="none";f.tail="none"}
 if(plan==="flier"&&f.cov==="feathers")f.tail="fan";
 if(plan==="flier"&&!/avian|raptor|canine|rodent|reptile/.test(f.head))f.head=a.grp==="Mammals"?"canine":"reptile";
 if(plan==="naga"&&f.head!=="reptile"&&a.limbs===0)f.head="reptile";
 if((plan==="upright"||plan==="centauroid"||plan==="naga")&&c.mind==="sapient"&&f.hands!=="pincers"&&f.hands!=="tentacles")f.hands="hands";
 if(plan==="theropod"&&f.hands==="none"&&(has("hands")||c.mind==="sapient"))f.hands="hands";
 if(plan==="centauroid"&&f.head==="insect"&&c.mind==="sapient")f.head="alien";
 if(PB.DIET[c.diet].tr==="carn"&&!f.ex.includes("fangs")&&!(LIVE&&!f.fg)&&!/^(turtle|frog|salamander)$/.test(S.anc)&&/feline|canine|ursine|reptile|croc|alien|hominid|primate/.test(f.head))f.ex.push("fangs");
 if(c.loco==="flier"&&(a.grp==="Arthropods"||S.anc==="alien6"&&plan==="hexapod"))f.ex.push("wings");
 const preL={pat:f.pat,base:f.base,acc:f.acc,show:f.show,cov:f.cov};
 [...tr.values()].forEach(t=>{const d=T[t.id];if(d.f&&t.src!=="inherited")d.f(f,c)});
 /* What a trait you chose did to the colours outranks the real animal's own coat, which is painted on further down. */
 const chose={};["pat","base","acc","show","cov"].forEach(k=>{if(f[k]!==preL[k])chose[k]=f[k]});
 const env=PB.envOf(c);f.env=env;if(grav)f.grav=grav;
 const tinted=["camo","countershade","depigment","darkpigment","warning","mimicry","brightcolor","photosym"].some(id=>tr.has(id));
 if(!tinted&&a.grp!=="Alien")f.base=mix(f.base,bio.tint,.3);
 if(c.temp<-5&&c.endo&&!tinted&&a.vert)f.base=mix(f.base,"#efeae0",.6);
 if(has("giant"))f.bulk*=1.18;if(has("dwarf"))f.bulk*=.85;if(m>2000&&plan==="quadruped")f.bulk*=1.15;
 if(S.look){const lk=S.look;f.base=shift(f.base,lk.h||0,lk.l||0);f.acc=shift(f.acc,(lk.h||0)*1.4,0);if(lk.pat&&!tinted)f.pat=lk.pat;if(lk.k){f.bulk*=lk.k;f.legs*=lk.lg||1;f.neck*=lk.nk||1}}
 /* mammal hair has two pigments: black-brown and red-yellow. Bright red or blue only ever shows on bare skin. */
 /* The coat is decided by where it lives and the traits that touch the skin, nothing else: adding an eye or a gut does not repaint the animal. */
 const PAINT=new Set(["camo","countershade","warning","mimicry","brightcolor","depigment","darkpigment","polyphenism","glow","chromato","structcolor","sunscreen","eyespots","stripes"]),skinK=S.anc+"|"+S.biome+"|"+S.diet+"|"+S.press.join()+"|"+S.time+"|"+(S.traits||[]).filter(t=>PAINT.has(t)).join();
 if(a.grp==="Mammals"&&!SL){if(has("warning")||has("mimicry"))f.acc="#ece6da";else if(tr.has("brightcolor"))f.acc=af.acc;f.base=PB.melanin(f.base);f.acc=PB.melanin(f.acc);if(f.show&&hash(skinK)%3===0)f.show="#4a6fa8";
  if((f.pat==="none"||f.pat==="plain")&&S.anc!=="human"&&!(S.look&&S.look.pat)){const q=hash(skinK)%8;f.pat=q<4?"countershade":q<6?"mottled":q<7?"bands":"none"}}
 else f.show=null;
 f.pf=.72+(hash(skinK)%70)/100;
 if(SL&&PB.spLook)PB.spLook(f,SL);
 /* What you chose wins — but fur can only be made of the pigments a mammal can actually make, so it goes through the same filter as any other coat. */
 Object.assign(f,chose);
 if(tr.has("camo")&&tr.get("camo").src!=="inherited"&&!has("warning")&&!(SL&&c.temp<-5)){const L=PB.lumOf(f.base);f.acc=mix(f.base,L>.45?"#4a3f2c":"#a79a78",L>.45?.42:.34)}
 /* on snow the colours that hide you are white, all over: arctic foxes, hares and ptarmigan */
 if(SL&&tr.has("camo")&&tr.get("camo").src!=="inherited"&&!has("warning")&&c.endo&&a.vert&&c.temp<-5){f.base=mix(f.base,"#f4f1ea",.9);f.acc=mix(f.acc,"#dcd8ce",.85);f.pat="none"}
 if(a.grp==="Mammals"){if(chose.acc!=null)f.acc=(has("warning")||has("mimicry"))?"#ece6da":tr.has("brightcolor")?af.acc:PB.melanin(chose.acc);if(chose.base!=null)f.base=PB.melanin(chose.base)}
 /* Taking a trait away has to take its body part with it, even when the animal was born with that part. */
 const GONE={bipedal:m=>{if(m.plan==="upright")m.plan="quadruped"},hands:m=>{if(m.hands==="hands")m.hands="claws"},
  hooves:m=>{if(m.hands==="hooves")m.hands="claws"},flippers:m=>{if(m.hands==="flippers")m.hands="claws"},chelae:m=>{if(m.hands==="pincers")m.hands="claws"},
  prehtail:m=>{if(m.tail==="prehensile")m.tail="long"},forwardeyes:m=>{m.aim=-1},widefield:m=>{m.aim=0},
  nighteyes:m=>{if(m.eyeSize==="large")m.eyeSize="small"},eyeloss:m=>{if(m.eyeSize==="tiny")m.eyeSize="small"},
  bareskin:m=>{if(m.cov==="skin"&&c.endo)m.cov="fur"},thickcoat:m=>{m.thin=1},
  longneck:m=>{m.neck*=.78},longlegs:m=>{m.legs*=.86},shortlimbs:m=>{m.legs*=1.14},serpentine:m=>{if(m.plan==="serpent")m.plan="quadruped"}};
 if((S.block||[]).length){const probe=c;(S.block||[]).forEach(id=>{const d=T[id];
   if(d&&d.f){const pr={ex:[],cov:f.cov,base:f.base,acc:f.acc,pat:f.pat,bulk:1,legs:1,neck:1,eyeSize:f.eyeSize,hands:f.hands,tail:f.tail,plan:f.plan,show:null};
    try{d.f(pr,probe)}catch(e){}
    pr.ex.forEach(k=>{const i=f.ex.indexOf(k);if(i>=0)f.ex.splice(i,1)})}
   if(GONE[id])GONE[id](f)})}
 f.b0=f.bulk;f.l0=f.legs;f.n0=f.neck;f.bulk=clamp(f.bulk*(sh?zz("bulk"):1),.7,1.42);f.legs=clamp(f.legs*(sh?zz("legs"):1),.7,1.35);if(sh){f.sh=sh;f.neck*=clamp(zz("neck"),.6,1.7);if(zz("eyes")>1.35&&f.eyeSize!=="tiny")f.eyeSize="large";if(sh.hue||sh.dark){f.base=shift(f.base,zz("hue"),zz("dark"));f.acc=shift(f.acc,zz("hue")*1.15,zz("dark")*.7)}if(sh.coat!=null&&sh.coat<.12&&f.cov==="fur")f.cov="skin"}f.ex=[...new Set(f.ex)];
 if(f.cov==="fur"&&!c.endo)f.cov="scales";
 if(S.mid){f.lean=+S.mid.lean||0;f.long=+S.mid.long||0;f.rise=+S.mid.rise||0}
 /* ---------- numbers ---------- */
 const groundBat=S.anc==="bat"&&!/flier|glider/.test(c.loco);
 const M=m,Dg=PB.DIET[c.diet],endo=c.endo,bird=a.metab==="bird";
 /* cold-blooded: one seventh of a mammal's at the same 37 °C (measured range 5 to 10 times less), then 2.5 times less per 10 °C cooler; insects and spiders fitted to the AnimalTraits database, taken as 25 °C */
 const BMR=endo?(bird?3.8:3.4)*Math.pow(M,.75):a.metab==="insect"?.6*Math.pow(M,.855)*Math.pow(2.5,(Math.min(c.temp,37)-25)/10):a.metab==="arachnid"?.2*Math.pow(M,.805)*Math.pow(2.5,(Math.min(c.temp,37)-25)/10):a.metab==="reptile"?/* estuarine crocodiles at 30 °C, 0.19 to 389 kg: 1.01 ml of oxygen a minute x M^0.829 (Seymour and colleagues 2013), at 20.1 J per ml */.338*Math.pow(M,.829)*Math.pow(2.5,(Math.min(c.temp,37)-30)/10):3.4/7*Math.pow(M,.75)*Math.pow(2.5,(Math.min(c.temp,37)-37)/10);
 const FMR=BMR*(endo?3:a.metab==="reptile"?2.5:1.6)*(1+.04*XL),kcal=FMR*86400/4184,food=kcal/Dg.kcal;
 let eq=a.eq;if(c.mind==="clever")eq=a.eq>=5?a.eq*.72:Math.max(Math.min(eq*1.8,5),2.2);if(c.mind==="sapient")eq=Math.max(5.5,Math.min(7.5,eq*3));if(S.press.includes("domestic"))eq*=.85;if(has("bigbrain")&&c.mind==="animal")eq*=1.5;
 const BR=LIVE&&PB.brainOf&&PB.brainOf(SL,M);let brain=a.vert?(BR?BR.g:.12*eq*Math.pow(M*1000,2/3))*(1+.03*XL):null;if(brain>6000)brain=6000*Math.pow(brain/6000,.15);if(brain)eq=brain/(1+.03*XL)/(.12*Math.pow(M*1000,2/3));
 const NR=LIVE&&PB.NEUR&&PB.NEUR[SL],neurons=!a.vert?NR&&c.mind==="animal"?NR[0]:(a.neurons||1e6)*Math.sqrt(M/a.mass)*(c.mind==="sapient"?200:c.mind==="clever"?6:1):null;
 const lifeK={placental:11.8,marsupial:9,monotreme:20,bird:17.6,reptile:15,amphibian:8,fish:10,insect:.6,arachnid:2,crustacean:4,mollusc:1.5,alien:12}[a.metab]||10;
 let life=lifeK*Math.pow(M,a.vert?.2:.1);if(S.anc==="turtle")life*=3;if(S.anc==="bat")life*=3.5;if(c.mind==="sapient")life*=2.5;else if(c.mind==="clever")life*=1.4;if(has("slowmetab"))life*=1.3;if(has("torpor"))life*=1.2;if(S.press.includes("nopred"))life*=1.25;if(c.social==="eusocial"&&!a.vert)life*=10;
 const CAL=SL&&!PB._raw&&PB.calOf?PB.calOf(SL):{life:1,top:1,swim:1},fade=Math.exp(-S.time/10),AG=LIVE&&!PB._raw&&PB.AGE?PB.AGE[SL]||[0,0,0,0]:null,TP=LIVE&&PB.TOPS?PB.TOPS[SL]:null;life*=Math.pow(CAL.life,fade);
 const MD=LIVE&&!PB._raw&&PB.MATD&&PB.MATD[SL],matur=MD?MD/365:AG&&AG[1]?AG[1]/365:life*(endo?.15:.2);
 let gest=null,gestL="";if(a.metab==="placental"){gest=60*Math.pow(M,.25)*(c.mind==="sapient"?1.5:1);gestL="Pregnancy"}else if(a.metab==="marsupial"){gest=12*Math.pow(M,.15);gestL="Pregnancy, then months in the pouch"}else if(bird){gest=16*Math.pow(M,.22);gestL="Egg incubation"}else if(a.metab==="reptile"){gest=60+10*Math.log10(M+1);gestL="Egg incubation"}
 let young=a.vert?8*Math.pow(M,-.33):null;if(young!=null){if(c.mind==="sapient")young*=.12;if(has("longchild"))young*=.5;if(a.metab==="fish")young*=500;if(a.metab==="amphibian")young*=60;if(a.metab==="reptile")young*=2.5;if(bird)young=clamp(young,1,12);young=Math.max(.15,young)}
 if(AG&&AG[2])gest=AG[2];if(AG&&AG[3])young=AG[3];
 const L=c.loco,hirt=25.5*Math.pow(M,.26)*(1-Math.exp(-22*Math.pow(M,-.6)))*(S.anc==="croc"?.3:S.anc==="turtle"?.05:1);
 const sf=(L==="cursorial"?1.25:L==="climber"?.8:L==="burrower"?.5:L==="swimmer"?.1:1)*(plan==="serpent"||plan==="naga"?.3:1)*(has("lowstance")?.75:1)*(tr.has("flippers")&&L!=="swimmer"&&a.limbs>0?.3:1)*(has("gracile")?1.1:1)*(has("robust")?.85:1)*(has("slowmetab")?.6:1)*(!a.vert?.6:1)*(/^(platypus|duck|goose|swan)$/.test(SL)?.4:1)*(plan==="upright"&&a.grp==="Mammals"?.7:1)*Math.pow(.95,XL)*(sh&&L!=="swimmer"&&!/serpent|sessile|flier/.test(plan)&&a.vert&&!XL&&(sh.limbF===0&&!/upright|theropod|centauroid/.test(plan)||sh.limbH===0)?.15:1);
 const top=L==="sessile"?null:L==="swimmer"&&!["walker","cursorial"].includes(a.loco)?null:hirt*sf*Math.pow(CAL.top,fade);
 const swim0=(L==="swimmer"||L==="amphibious"||c.aquatic)&&!(!a.vert&&L==="amphibious"&&/insect|arachnid|crustacean/.test(a.metab))?11*Math.pow(M,.15)*(has("streamline")||a.loco==="swimmer"?1.6:.6)*(1-Math.exp(-71*Math.pow(M,-.45))):null,swim=swim0?Math.min(swim0*Math.pow(CAL.swim,fade),a.vert&&!endo?36*(dim.l||dim.m):1e9):null;/* small cold-blooded swimmers top out near ten body lengths a second */
 const fly=L==="flier"?(SL==="bee"?2.48:1)*(bird?57.2*Math.pow(M,.13):45*Math.pow(M,1/6))/Math.sqrt(c.atm):null;
 const legLen=plan==="upright"?.47*dim.h:plan==="theropod"?.55*dim.h:dim.h?dim.h*.9:dim.l*.3;
 const walk=Math.sqrt(.25*c.g*9.81*legLen)*3.6;
 const trK=Dg.tr==="carn"?.05:Dg.tr==="omni"?.3:1;
 let dens=Math.pow(10,4.23)*Math.pow(M*1000,-.75)*trK*(endo?1:5);if(c.mind==="sapient")dens=Math.min(dens,1);
 const range=Dg.tr==="carn"?.5*Math.pow(M,1.2):Dg.tr==="omni"?.1*Math.pow(M,1.1):.035*M;
 const heart=a.vert?241*Math.pow(M,-.25)*(endo?1:.35):null,breath=a.vert&&!/gill/.test(a.resp)?53.5*Math.pow(M,-.26)*(endo?1:.3):null;
 const bodyT=endo?(bird?"40–42 °C, held steady":a.metab==="monotreme"?"about 32 °C, held steady":a.metab==="marsupial"?"about 35 °C, held steady":"36–38 °C, held steady"):`Tracks its surroundings (about ${Math.round(c.temp)} °C on average)`;
 const phys=[
  {k:"Body mass",v:PB.fmtMass(M),n:S.size==="auto"?"Estimated from its ancestor, climate (Bergmann's rule), gravity, island effects and pressures.":"Set by you."},
  {k:PB.DIMN[dim.t],v:PB.fmtLen(dim.m),c:dim.real?"meas":"law",n:dim.real?"Scaled from a typical adult of the real species.":"From mass, assuming animal tissue about as dense as water."},
  {k:"Resting metabolism",v:sig(BMR,2)+" W",n:endo?"Kleiber's law: about 3.4 × mass^0.75 watts.":a.metab==="reptile"?"Measured in crocodiles from 190 g to 389 kg (Seymour and colleagues 2013), and used here for all reptiles: 0.34 × mass^0.83 watts at 30 °C, less when cool.":"Cold-blooded: about a seventh of a mammal's at the same body temperature, and lower still when cool."},
  {k:"Food per day",v:`${sig(kcal,2)} kcal, about ${PB.fmtMass(food)} of ${Dg.food}`,n:"Field metabolism is roughly "+(endo?"3":a.metab==="reptile"?"2.5":"1.6")+" × resting."+(a.metab==="reptile"?" For reptiles that multiple is our own estimate. It gives a 1 kg mammal about 12 times the energy use of a 1 kg reptile at 30 °C, and field studies found about 12 too (Nagy 2005).":"")},
  {k:a.vert?"Brain":"Neurons",v:a.vert?`${PB.fmtMass(brain/1000)} (EQ ${sig(eq,2)})${NR?", about "+PB.bigN(NR[0])+" nerve cells":""}`:`about ${r2n(neurons)}`,n:a.vert?(NR?(NR[1]?`Nerve cells were counted in ${NR[1]}, a relative. `:"Nerve cells were counted in this species. "):"")+(BR?BR.n+" ":"")+"Jerison's encephalization quotient: brain ≈ EQ × 0.12 × mass(g)^(2/3). Humans are about 7.":"Invertebrate brains are counted in neurons; an octopus has about 500 million, a human about 86 billion."},
  {k:"Lifespan",v:(AG&&AG[0]?"up to ":"")+PB.fmtTime(life),n:AG&&AG[0]?PB.AGEN[SL]||"The longest on record for this species, from the AnAge database. Most live much less.":"An estimate from its size and group, adjusted for brain size, safety and metabolism."},
  ...(!AG||AG[1]||PB.MATN&&PB.MATN[SL]?[{k:"Age at maturity",v:PB.fmtTime(matur),c:PB.MATN&&LIVE&&PB.MATN[SL]?(/relative/.test(PB.MATN[SL])?"near":MD?"meas":"rule"):undefined,n:PB.MATN&&LIVE&&PB.MATN[SL]||(AG&&AG[1]?"Recorded for females of this species (AnAge).":"Roughly a sixth of lifespan in warm-blooded animals.")}]:[]),
  ...(gest?[{k:gestL,v:PB.fmtTime(gest/365),n:AG&&AG[2]?"Recorded for this species (AnAge)."+(a.grp==="Mammals"&&S.anc==="ursid"?" Bears pause the embryo first, and that wait is not counted.":""):"An estimate from its size."}]:[]),
  ...(young!=null&&(!AG||AG[3])?[{k:"Young per year",v:sig(young,2),n:AG?"Litter size times litters a year (AnAge).":"Smaller animals breed faster; big-brained ones much slower."}]:[]),
  ...(heart?[{k:"Resting heart rate",v:sig(heart,2)+" beats/min",n:"About 241 × mass^−0.25 for mammals."}]:[]),
  ...(breath?[{k:"Breathing rate",v:sig(breath,2)+" breaths/min",n:"About 53.5 × mass^−0.26 for mammals."}]:[]),
  {k:"Body temperature",v:bodyT,n:endo?"Warm-blooded.":"Cold-blooded."},
  ...(top!=null&&top>.05?[{k:"Top running speed",v:sig(top,2)+" km/h",n:TP&&TP[1]==="land"?(TP[3]?`Borrowed from ${TP[3]}, a close relative. We found no careful measurement for this species.`:TP[2]?"Recorded for this species.":SL==="trex"?"The most its leg bones could take, by one careful model.":"The figure usually quoted for this species. We found no careful measurement."):"An estimate from size and build (Hirt et al. 2017). Not measured, and often on the high side."}]:[]),
  ...(swim?[{k:"Swimming speed",v:sig(swim,2)+" km/h in a burst",n:TP&&TP[1]==="water"?(TP[3]?`Borrowed from ${TP[3]}, a close relative. We found no careful measurement for this species.`:TP[2]?"Recorded for this species.":"The figure usually quoted for this species."):"An estimate. Everyday swimming is several times slower."}]:[]),
  ...(fly?[{k:"Flight speed",v:sig(fly,2)+" km/h cruise",n:bird?"From a rule fitted to birds tracked by radar on migration (Alerstam 2007). Slower in denser air.":"An estimate from its size. Slower in denser air."}]:[]),
  ...(!c.aquatic&&a.limbs>0&&L!=="sessile"?[{k:"Comfortable walking pace",v:sig(walk,2)+" km/h",n:`Froude number 0.25 at ${c.g} g: stronger gravity allows faster walking.`}]:[]),
  {k:"Population density",v:sig(dens,2)+" per km²",n:"Damuth's law, adjusted for diet: meat-eaters live far more thinly."},
  {k:"Home range",v:PB.fmtArea(range),n:"Rough scaling; predators need far more ground."},
  ...(a.vert&&!c.aquatic&&a.limbs>0&&!/serpent|cephalopod|sessile|swimmer/.test(plan)?[{k:"Leg-bone thickness",v:`${sig(Math.sqrt(c.g),2)} × an Earth animal's`,n:"Bone strength must scale with load."}]:[]),
  {k:"Blood",v:cap1(a.blood),n:"Inherited respiratory pigment."},
  {k:"Eyes tuned to",v:star.peak,n:"Where the light of its sun is strongest."},
  {k:"Largest land animal possible here",v:PB.fmtMass(landMax),n:"Square-cube law: about 80 t on Earth (sauropods), falling with gravity cubed."},
  ...(L==="flier"?[{k:"Largest flier possible here",v:PB.fmtMass(flyMax),n:"Pterosaurs reached about 250 kg on Earth; denser air helps, gravity hurts."}]:[]),
  ...(!a.vert&&!c.aquatic&&!soft?[{k:"Largest arthropod possible here",v:PB.fmtMass(arthMax),n:"Breathing through tracheae limits size; more oxygen raises the cap."}]:[])
 ];
 /* ---------- audit ---------- */
 const au=[],A_=(lv,t,d)=>au.push({lv,t,d});
 removed.forEach(t=>{const d=T[t.id];if(!d)return;A_("ok","Taken away: "+d.n,(t.src==="inherited"?"Its ancestor came with it. ":t.why?"It was there because: "+t.why.charAt(0).toLowerCase()+t.why.slice(1)+". ":"")+"Gone with it: "+d.why.charAt(0).toLowerCase()+d.why.slice(1))});
 if(has("wings")&&a.vert&&c.loco!=="flier"&&plan!=="flier"&&!(sh&&+sh.limbN>=1))A_("warn","Wings with no arm to build them from",'In the backboned world a wing is a rebuilt arm: birds, bats and pterosaurs all gave up a pair of walking limbs to get one. This body still walks on all of its limbs, so the wing has nowhere to grow. Add six limbs and the spare pair becomes the wing, or set how it moves to flying and the front legs do.');
 CLASH.forEach(([d,k,why])=>{const DN=PB.TRAITS[d],KN=PB.TRAITS[k];if(DN&&KN)A_("warn",`${DN.n} had to go`,`${why} It kept ${KN.n.toLowerCase()}. To have ${DN.n.toLowerCase()} instead, remove ${KN.n.toLowerCase()} first.`)});
 if(a.lost.includes("limbs")&&["upright","quadruped","theropod","centauroid","hexapod","octopod"].includes(plan))A_("fail","Regrowing lost legs",`Snakes lost their limbs over 100 million years ago and the genes have decayed (Dollo's law). Choose the coiled-body plan for a realistic route.`);
 if(a.lost.includes("limbs")&&(has("hands")||has("bipedal")))A_("fail","Hands from nothing","With no limbs to work with, hands or legs would have to evolve from scratch. The tail tip or snout is the realistic manipulator.");
 if(c.loco==="flier"&&a.limbs===0)A_("fail","Wings from nothing","Every wing in the backboned world is a rebuilt arm. A limbless line has no arm to rebuild. Some snakes do glide, by flattening their ribs.");
 if(a.lost.includes("flight")&&c.loco==="flier")A_("warn","Re-evolving flight","No flightless bird lineage is known to have regained flight. It would mean rebuilding wings, keel and flight muscles.");
 if(S.anc==="monotreme"&&(has("carnassials")||has("needleteeth")||has("hypsodont")))A_("warn","Teeth from a toothless lineage","Its ancestors lost their teeth. Bony tooth-like spikes are possible (the extinct pelagornithid birds had them), but not true teeth.");
 if(a.lost.includes("hindlimbs")&&plan!=="swimmer")A_("fail","Whales back on land","Whales have lost their hind limbs and their bodies are built around water. A return to land would most likely be a seal-like crawl on flippers.");
 if(plan==="centauroid"&&a.vert&&a.limbs===4)A_("fail","A third pair of limbs","Backboned animals have had exactly four limbs for about 370 million years. Centaurs need a six-limbed ancestor.");
 if(tr.has("flippers")&&!c.aquatic&&!/swimmer|amphibious/.test(c.loco)&&a.limbs>0&&plan!=="theropod")A_("warn","Flippers on dry land","Paddles are superb in water and slow on land. Seals haul themselves along, and a sea turtle crawls. Give it water, or webbed feet, which do both.");
 const RT=!S.made&&PB.CHG&&PB.CHG(S,a,plan,c);if(RT)A_(RT.lv,RT.t,RT.d);
 if(a.vert&&plan==="cephalopod"&&!c.aquatic)A_("fail","Nothing stiff to stand on","Out of water an octopus body slumps. With no bones to hold it up, a land animal this shape could hardly lift itself, let alone walk.");
 if(plan==="hexapod"&&a.vert&&a.limbs===4)A_("fail","Six legs on a vertebrate","Vertebrates are locked to two limb pairs.");
 if(has("gills")&&a.vert&&!/gill/.test(a.resp))A_("fail","Re-evolving gills","Air-breathing vertebrates have never regained gills; even whales breathe air. Keeping larval gills (like an axolotl) needs an amphibian ancestor.");
 if(c.mind==="sapient"){
  if(S.anc!=="human")A_("warn","A mind like ours has evolved once",`Of all the animals that have ever lived, one group is known to have language and technology. ${/^(primate|corvid|parrot|cetacean|proboscid)$/.test(S.anc)?"This family is one of the cleverest, so it starts closer than most.":"Cleverness has evolved many times, in crows, parrots, dolphins, elephants and octopuses, and stopped short of that."}`);
 if(!endo)A_("warn","A cold-blooded mind",`A big brain needs steady fuel and temperature. Reptiles get by on about a seventh of a mammal's energy, so a sapient one would probably need to become partly warm-blooded.`);
  if(M<10&&a.vert)A_("warn","A very small sapient",`At ${PB.fmtMass(M)}, the brain can only be about ${PB.fmtMass(brain/1000)}. Crows show small brains can be clever by packing neurons densely, but language and technology are a stretch.`);
  if(/grazer|browser|herbivore/.test(c.diet))A_("warn","Low-quality diet",`Grass and leaves give little energy per hour of feeding. Big brains have so far evolved with rich foods (meat, fruit, fish) that leave time and energy to spare.`);
  if(c.aquatic||c.loco==="swimmer")A_("warn","No fire underwater","A water-dwelling civilisation cannot smelt metal or cook with fire, which would shape its technology deeply.");
  if(c.loco==="flier")A_("warn","Flying and thinking","Flight puts strict limits on weight, including brain weight.");
  if(c.po2<.16&&!c.aquatic)A_("warn","Fire needs oxygen","Below about 16% oxygen, open fires struggle to burn; metallurgy would be difficult.");
  if(!(f.hands==="hands"||f.hands==="tentacles"||f.hands==="pincers"||PB.GRIPS.some(g=>tr.has(g))||plan==="cephalopod"))A_("warn","Nothing to build with","Technology needs something that can grip and shape objects.");
  else A_("ok","It can handle tools",f.hands==="hands"?(/upright|theropod|centauroid|naga/.test(plan)?"Free, grasping hands.":"Grasping front paws, free whenever it sits down."):"It has a gripping organ that can shape objects.")}
 if(!c.aquatic&&M>landMax)A_("fail","Too heavy for this gravity",`At ${c.g} g, the square-cube law caps land animals near ${PB.fmtMass(landMax)}.`);
 else if(!c.aquatic&&M>landMax*.4)A_("warn","Near the size limit",`It is close to the ${PB.fmtMass(landMax)} ceiling for land animals here.`);
 else A_("ok","Body size fits the gravity",`Well under the ${PB.fmtMass(landMax)} limit for land animals at ${c.g} g.`);
 if(c.loco==="flier"){if(M>flyMax)A_("fail","Too heavy to fly",`Fliers here are limited to about ${PB.fmtMass(flyMax)}.`);else if(M>flyMax*.3)A_("warn","A heavy flier","It would need to launch like a pterosaur, vaulting on all four limbs.");else A_("ok","Light enough to fly",`Below the ${PB.fmtMass(flyMax)} flight ceiling.`)}
 if(groundBat)A_("ok","Wings folded into front legs","New Zealand's short-tailed bat already does this: it tucks its wings under flaps of thick skin and walks on its elbows. Losing the wings completely is argued over, because a bat's wing skin joins its arms, body and legs together.");
 if(soft&&!c.aquatic){A_("warn","Gills do not work in air","Out of water, gills fold together and dry. A boneless animal living on land needs damp skin and a lung. Land snails solved it by turning the space around the gills into one.");if(M>arthMax)A_(M>arthMax*100?"fail":"warn","Heavier than any boneless land animal",`The largest land snails reach nearly 1 kg. With no skeleton, muscle has to do all the holding up. Nobody has measured the true ceiling, so past 1 kg this is a guess, and past 100 times that the lab says no.`)}
 if(!a.vert&&!soft&&!c.aquatic&&M>arthMax)A_(M>arthMax*5?"fail":"warn","Too big to breathe through tubes",`With ${c.o2}% oxygen, an insect-style breathing system supplies only about ${PB.fmtMass(arthMax)} of body. Raise oxygen, or give it lungs.`);
 if(!a.vert&&!c.aquatic&&M>5)A_("warn","Moulting at giant size","An arthropod is soft and helpless after each moult; at this size it would need a safe hiding place.");
 if(a.plan==="swimmer"&&a.resp==="gills"&&!c.aquatic&&!has("airbreath")&&!(c.loco==="swimmer"&&["coast","river","wetland","island"].includes(S.biome)))A_("fail","A fish out of water","It needs an air-breathing organ, as lungfish and mudskippers have, before it can live on land.");
 if(/lung/.test(a.resp)&&S.biome==="deep")A_("warn","Air-breather in the abyss","It must surface to breathe, so it can only visit the deep for short dives, as sperm whales do.");
 if(!endo&&c.temp<-5&&!has("antifreeze"))A_("warn","Frozen solid",`A cold-blooded animal at ${Math.round(c.temp)} °C needs antifreeze or a way to survive freezing.`);
 if(endo&&M<.01&&c.temp<5)A_("warn","Too small to keep warm","Tiny warm-blooded animals lose heat very fast; it would need nightly torpor.");
 if(c.loco==="swimmer"&&!c.aquatic&&!["coast","river","wetland","island"].includes(S.biome))A_("fail","A swimmer with nowhere to swim",`${bio.n} has no open water. Pick a water habitat.`);
 if(c.loco==="burrower"&&c.aquatic)A_("warn","Burrowing in water","It would burrow into the sea floor, as many worms and clams do.");
 if(plan==="upright"&&M>500&&c.g>=1.5)A_("warn","A heavy biped in strong gravity","Two legs carrying this much weight in strong gravity risk crippling falls.");
 if(S.star==="M")A_("ok","Red dwarf life",`Tidal locking and flares are real challenges, but the twilight zone of such planets is considered a plausible home for life.`);
 const derived=[...tr.values()].filter(t=>t.src!=="inherited");
 /* changes that came out of a Futures run were already paced, generation by generation, over there */
 const ran=Array.isArray(S.ft)?S.ft:[],need=derived.reduce((s,t)=>s+(ran.includes(t.id)?0:T[t.id].my),0)*.55+(RT?RT.my*.6:0);
 if(ran.length&&derived.some(t=>ran.includes(t.id)))A_("ok","Paced by a Futures run",`${+S.fg>0?Math.round(+S.fg).toLocaleString("en-GB")+" generations of":"Generations of"} selection got it this far, a little at a time. It is the same kind of animal with more or less of what it had.`);
 if(S.made){A_("ok","Made, not evolved","This body was put together in one generation in the chamber, so the clock that governs evolution does not apply to it. What still applies is everything below: the weight, the blood, the bones and the heat.");if(derived.length>3)A_("warn","Nothing like the whole set has been done",`Each change here is judged on its own. ${derived.length} of them in one animal is far past anything any laboratory has built.`)}
 else if(LIVE&&!derived.length)A_("ok","A real species",`This animal ${/^(neanderthal|mammoth|trex)$/.test(SL)?"lived":"exists"}, so there is nothing to evolve. Its numbers are worked out from its weight and body plan.`);
 else if(need>S.time*2.5)A_("fail","Too much, too fast",`These changes would need about ${sig(need,2)} million years, more than double the ${S.time} available.`);
 else if(need>S.time&&!S.made)A_("warn","A rushed timeline",`These changes would normally take about ${sig(need,2)} million years; ${S.time} is tight but possible with strong selection.`);
 else if(!S.made)A_("ok","Enough time",`About ${sig(Math.max(.01,need),2)} million years of change fits in ${S.time} million.`);
 if(S.time>80&&derived.length<4&&!S.made)A_("warn","Deep time changes more","After this long, a lineage usually changes far beyond a few traits, often into several species.");
 derived.forEach(t=>{const y=PB.cant(t.id,S.anc,a,plan,S.sl);if(y)A_("fail","Nothing to build it from: "+lc(T[t.id].n),y)});
 derived.forEach(t=>{const v=T[t.id].v&&T[t.id].v(c);if(v&&!au.some(x=>x.d===v))A_("warn",T[t.id].n,v)});
 removed.forEach(t=>{const strong=/^pressure|climate|planet|plan|loco|env/.test(t.src);if(strong)A_("warn","Removed: "+T[t.id].n,`You removed this, but ${lc(t.why)}. Without it the species is fighting its environment; expect it to be rarer, slower to spread or more likely to go extinct.`)});
 if(c.loco==="sessile"&&a.vert)A_("warn","A rooted vertebrate","Sea squirts are our chordate relatives that settled down for life, absorbing most of their own nervous system. A rooted backboned animal would follow the same path, losing its brain and limbs.");
 if(endo&&c.temp>-30)A_("ok","Energy budget",`Its ${PB.fmtMass(food)} of ${Dg.food} a day is in line with similar living animals.`);
 const fails=au.filter(x=>x.lv==="fail").length,warns=au.filter(x=>x.lv==="warn").length;
 const score=clamp(Math.round(5-fails*1.5-warns*.6),1,5);
 const verdict=["","A long shot","Unlikely","Possible","Plausible","Very plausible"][score];
 /* ---------- naming ---------- */
 const ranked=derived.slice().sort((x,y)=>rk(x)-rk(y));function rk(t){return t.src==="founder"?6:t.src==="chosen"?0:t.src.startsWith("pressure")?1:t.src==="mind"?2:t.src==="plan"?3:4}
 const BIOPRE=PB.BIOPRE={cave:["Speleo","Gk spelaion, cave"],desert:["Psammo","Gk psammos, sand"],ocean:["Pelago","Gk pelagos, open sea"],deep:["Bathy","Gk bathys, deep"],tundra:["Psychro","Gk psychros, cold"],ice:["Cryo","Gk kryos, frost"],mountain:["Oreo","Gk oros, mountain"],rainforest:["Hylo","Gk hyle, forest"],forest:["Dryo","Gk drys, tree"],taiga:["Pityo","Gk pitys, pine"],savanna:["Pedio","Gk pedion, plain"],steppe:["Pedio","Gk pedion, plain"],reef:["Coralli","Lat corallium, coral"],coast:["Aigialo","Gk aigialos, shore"],river:["Potamo","Gk potamos, river"],wetland:["Helo","Gk helos, marsh"],island:["Neso","Gk nesos, island"],volcanic:["Pyro","Gk pyr, fire"],twilight:["Amydro","Gk amydros, dim"]};
 const root=a.root,mk=q=>cap1(((/[aeiou]$/i.test(q)&&/^[aeiou]/i.test(root)?q.slice(0,-1):q)+root).toLowerCase()),free=q=>!PB.realGenus||!PB.realGenus(mk(q[0]));
 const NEO=["Neo","Gk neos, new"],rt=ranked.find(t=>PB.ROOT[t.id]&&free(PB.ROOT[t.id])),pre=rt?PB.ROOT[rt.id]:[BIOPRE[S.biome]||NEO,NEO,["Allo","Gk allos, other"],["Xeno","Gk xenos, strange"]].find(free)||NEO,gen=mk(pre[0]);
 const et=ranked.find(t=>PB.EPI_T[t.id]&&t!==rt),epi=et?PB.EPI_T[et.id]:PB.EPI[S.biome]||["novus","new"];
 const sci=`${gen} ${epi[0]}`,etym=`${gen}: ${pre[1]} + ${a.rootG}. ${epi[0]}: Latin for "${epi[1]}". Both words are invented, so a real genus may already use the first one.`;
 const ADJ=PB.ADJ={bombardier:"Scalding",spitvenom:"Spitting",regen:"Undying",longneck:"Tall",electricorgan:"Thunder",chromato:"Shifting",transparency:"Glass",structcolor:"Shimmering",osteoderms:"Plated",keratinscales:"Scaled",thickhide:"Leathery",trunk:"Trunked",crushjaw:"Bone-cracking",hematophagy:"Blood-drinking",tailspikes:"Spike-tailed",acidstomach:"Acid-gut",mucus:"Slimy",lure:"Angling",inflate:"Swelling",stingcells:"Stinging",clonal:"Many-headed",webbing:"Web-footed",vocalmimic:"Mimicking",heattol:"Heatproof",antifreeze:"Frost",nictitating:"Three-lidded",polarized:"Glare-eyed",slitpupil:"Slit-eyed",saltgland:"Brine",immunity:"Hardy",keensmell:"Scenting",whiskers:"Whiskered",bigbrain:"Sage",bipedal:"Upright",wings:"Winged",patagium:"Gliding",armor:"Armoured",quills:"Quilled",glow:"Lantern",eyeloss:"Blind",nighteyes:"Night",longtongue:"Long-tongued",digiclaws:"Digging",giant:"Giant",dwarf:"Pygmy",longlegs:"Swift",hooves:"Hoofed",flippers:"Sea",streamline:"Sea",thickcoat:"Woolly",venom:"Venom",horns:"Horned",crest:"Crested",sail:"Sail-backed",castes:"Hive",packhunt:"Pack",camo:"Shadow",warning:"Painted",depigment:"Ghost",darkpigment:"Dusk",echolocation:"Echo",hands:"Handed",tooluse:"Toolmaker",language:"Speaking",serpentine:"Legless",reared:"Hooded",prehtail:"Grip-tailed",bigears:"Fan-eared",bareskin:"Naked",fermenting:"Raw-food",bigjaws:"Grindjaw",mineralarmor:"Iron",irvision:"Ember-eyed",uvvision:"Bright-eyed",flightless:"Grounded",torpor:"Sleeper",domestic:"Tame",urbanadapt:"City",shell:"Shelled",tailclub:"Club-tailed",snowshoes:"Snowshoe",filterfeed:"Sieve-mouthed",soaring:"Soaring",hover:"Hovering",gills:"Gilled",photosym:"Green",robust:"Stout",gracile:"Long-limbed",lowstance:"Crouching",blubber:"Blubbered",tusks:"Tusked",mane:"Maned",nocturnal:"Night",burrows:"Burrow",highhemo:"Highland",bigchest:"Barrel-chested",slowmetab:"Slow",toxins:"Poison",mimicry:"Mimic",heatpits:"Pit",electro:"Spark"};
 const okN=j=>!PB.realName||!PB.realName(j+" "+a.noun),adjT=ranked.find(t=>ADJ[t.id]&&okN(ADJ[t.id]));const adj=adjT?ADJ[adjT.id]:{cave:"Cave",desert:"Sand",ocean:"Ocean",deep:"Abyssal",tundra:"Snow",ice:"Ice",mountain:"Crag",rainforest:"Jungle",forest:"Wood",taiga:"Pine",savanna:"Plains",steppe:"Steppe",reef:"Reef",coast:"Shore",river:"River",wetland:"Marsh",island:"Island",volcanic:"Ember",twilight:"Twilight"}[S.biome]||"New";
 const common=c.mind==="sapient"?`${adj} ${a.noun}-folk`:`${okN(adj)?adj:"New"} ${a.noun}`;
 /* ---------- labels for the drawing ---------- */
 const used=new Set(),labels=[];ranked.forEach(t=>{const d=T[t.id];if(labels.length<9&&!used.has(d.part)){used.add(d.part);labels.push({part:d.part,label:d.n})}});
 /* ---------- organs ---------- */
 const organs={brain:a.vert?clamp(eq/6,.3,1):clamp(Math.log10(neurons||1e6)/11,.25,1),brainL:a.vert?`Brain, ${PB.fmtMass(brain/1000)}`:`Brain, about ${r2n(neurons)} nerve cells`,resp:has("gills")?"gills":a.resp,gut:/grazer|browser|herbivore/.test(c.diet)?"ferment":Dg.tr==="carn"?"short":Dg.tr==="omni"?"medium":"long",gutL:/grazer|browser|herbivore/.test(c.diet)?"Fermentation gut":Dg.tr==="carn"?"Short meat-eater's gut":"Gut",venom:tr.has("venom")&&!/^(ant|monotreme)$/.test(S.anc),bladder:a.metab==="fish"&&a.skel==="bone",heartL:a.metab==="mollusc"?"Three hearts":a.metab==="reptile"&&S.anc!=="croc"?"Three-chambered heart":a.vert?"Four-chambered heart":"Tube heart"};
 /* ---------- evolutionary path ---------- */
 const ord=derived.slice().sort((x,y)=>T[x.id].my-T[y.id].my);
 const groups=[];const per=Math.max(1,Math.ceil(ord.length/5));for(let i=0;i<ord.length;i+=per)groups.push(ord.slice(i,i+per));
 const st0=S.sl&&PB.stockOf&&PB.stockOf(S.sl),stk=st0&&st0.look.a===S.anc?st0:null,gone=stk&&/^(trex|mammoth|neanderthal)$/.test(stk.k),path=[stk?{my:0,title:cap1(stk.n)+(gone?", as it lived":", as it lives today"),text:`The real species, about ${PB.fmtMass(stk.kg)}.`}:{my:0,title:"The ancestor",text:`${cap1(PB.an(a.desc))} living in the ${bio.n.toLowerCase()}${S.star!=="G"?`, under ${PB.an(star.n.toLowerCase())} star`:""}${c.g!==1?`, at ${c.g} g`:""}.`}];
 groups.forEach((g,i)=>{const tt=S.time*.88*(i+1)/groups.length;path.push({my:tt,title:g.map(t=>T[t.id].n).join(", "),text:g.map(t=>`${cap1(t.why)}. ${cap1(T[t.id].how)}`).join(" ")})});
 if(!(stk&&PB.untouched&&PB.untouched(S)))path.push({my:S.time,title:"Now",text:`${common}, ${PB.fmtMass(M)} and ${PB.fmtLen(dim.m)} ${dim.t}.`});
 /* ---------- ecology ---------- */
 const noct=tr.has("nocturnal")||tr.has("eyeloss")||c.light<.1,cre=!noct&&(S.anc==="felid"||tr.has("nighteyes"));
 const comm=[tr.has("language")&&"complex language",tr.has("echolocation")&&"echolocation clicks",tr.has("glow")&&"light signals",(tr.has("brightcolor")||tr.has("crest")||tr.has("mane"))&&"visual displays",tr.has("alarm")&&"alarm calls",tr.has("keensmell")&&"scent marks",tr.has("throat")&&"booming throat-pouch calls",(c.loco==="burrower"||tr.has("burrows"))&&"drumming vibrations through the ground"].filter(Boolean);
 const threats=S.press.includes("nopred")?"Almost nothing hunts it.":M>800?"Adults have few predators; the young are vulnerable.":[S.press.includes("climbpred")&&"climbing predators",S.press.includes("aerialpred")&&"aerial hunters",S.press.includes("aquapred")&&"attacks from the water",S.press.includes("packpred")&&"pack hunters",S.press.includes("humanhunt")&&"intelligent hunters",S.press.includes("parasites")&&"parasites and disease"].filter(Boolean).join(", ")||(M<1?"Birds of prey, snakes and small carnivores.":M<60?"Large carnivores, and birds of prey for the young.":"Only the largest predators, mostly targeting the young.");
 const role=c.mind==="sapient"?"An ecosystem engineer: it reshapes its surroundings with tools and fire (where fire is possible).":{carn:M>40?"An apex predator that keeps herbivore numbers in check.":"A mid-level predator.",omni:"A generalist that links many food webs.",herb:/grazer/.test(c.diet)?"Its grazing keeps grassland open.":/frugivore/.test(c.diet)?"It spreads seeds through the forest.":/nectar/.test(c.diet)?"It pollinates the plants it feeds on.":"A plant-eater that shapes vegetation."}[Dg.tr];
 const eco=[
  {k:"Diet",v:`${Dg.n}. It needs about ${sig(kcal,2)} kcal a day${c.diet==="myrmecophage"?", which means tens of thousands of insects":""}.`},
  {k:"Daily rhythm",v:noct?"Active at night.":cre?"Most active at dusk and dawn.":"Active by day."},
  {k:"Social life",v:{solitary:`Lives alone except to breed, over a home range of about ${PB.fmtArea(range)}.`,pair:"Lives in bonded pairs that share a territory.",group:`Lives in groups${tr.has("packhunt")?" that hunt together":""}; group members warn and defend each other.`,eusocial:"Lives in colonies with one breeding female and sterile workers."}[c.social]},
  {k:"Reproduction",v:`${cap1(a.repro)}${young!=null?`; about ${sig(young,2)} young a year`:""}${tr.has("longchild")?", raised slowly over many years":""}.`},
  {k:"Communication",v:comm.length?cap1(comm.join(", "))+".":"Simple calls, postures and scent."},
  {k:"Threats",v:cap1(threats.replace(/\.$/,""))+"."},
  {k:"Role in its ecosystem",v:role}
 ];
 /* ---------- summary ---------- */
 const pTxt=press.length?` It was shaped above all because ${press.slice(0,2).map(p=>p.why.replace(/ \(.*\)$/,"")).join(", and ")}.`:"";
 const keys=ranked.slice(0,3).map(t=>T[t.id].n.toLowerCase());
 const summary=`${common} (${sci}) is what ${PB.an(a.desc)} could become after ${S.time} million years in the ${bio.n.toLowerCase()}${S.star!=="G"?` of a world circling ${PB.an(star.n.toLowerCase())} star`:""}${c.g!==1?` with ${c.g} g gravity`:""}.${pTxt} ${keys.length?`Its key features are ${keys.length>1?keys.slice(0,-1).join(", ")+" and "+keys[keys.length-1]:keys[0]}.`:"It stays close to its ancestor."} Verdict: ${verdict.toLowerCase()}.`;
 const spec={env,removed,S,c,a,bio,star,plan,mass:M,dim,form:f,traits:[...tr.values()],derived,phys,audit:au,score,verdict,sci,etym,common,labels,organs,path,eco,summary,lim:{landMax,flyMax,arthMax,soft},num:{BMR,FMR,kcal,food,brain,eq,neurons,heart,top,fly,swim,walk,legLen,dens,range,life,young,need,matur},id:"PB-"+(hash(JSON.stringify(S))%9000+1000)};
 if(sh&&PB.shapeFix){PB.shapeFix(spec);spec.shape.rows.forEach(r=>{if(!r.nat&&r.lv)au.push({lv:r.lv>1?"fail":"warn",t:PB.DIAL[r.id].n+(r.lv>1?": past the breaking point":": under strain"),d:r.t})});const w=spec.shape.worst;if(w){spec.score=Math.min(spec.score,w>1?1:3);spec.verdict=["","A long shot","Unlikely","Possible","Plausible","Very plausible"][spec.score]}}
 /* a living species' own name stays only while it still is that species */
 const st1=S.sl&&PB.stockOf&&PB.stockOf(S.sl),own=st1&&S.nm&&String(S.nm).toLowerCase()===st1.n.toLowerCase(),keep=S.nm&&!(own&&(+S.time>=.5||c.mind==="sapient"&&!/^(human|neanderthal)$/.test(S.sl)));
 if(keep){const o=spec.common;spec.kind=o;spec.common=String(S.nm).slice(0,40);spec.summary=spec.summary.replace(o,spec.common);if(own&&PB.SPSCI[S.sl])spec.sci=PB.SPSCI[S.sl]}
 else if(own&&spec.common.toLowerCase()===st1.n.toLowerCase()){const o=spec.common;spec.common=o.replace(/^\w+/,"Shaggy");spec.summary=spec.summary.replace(o,spec.common)}
 if(LIVE&&keep){const gone=/^(neanderthal|mammoth|trex)$/.test(SL),ed=S.traits.length||S.block.length||Object.keys(S.sh||{}).length||Math.abs(m/PB.stockOf(SL).kg-1)>.02;spec.sci=PB.SPSCI[SL];spec.etym="The real scientific name of this species.";spec.summary=`${spec.common} (${spec.sci}) is a real species${gone?", now extinct":""}${ed?", changed here in the lab":""}.${SL==="trex"?" Its fossils come from the very end of the dinosaur age, up to 66 million years ago.":SL==="mammoth"?" Its fossils run through the ice ages and into the last 11,700 years.":SL==="neanderthal"?" The last of them died out about 40,000 years ago.":""} A typical adult weighs about ${PB.fmtMass(PB.stockOf(SL).kg)}. Diet: ${lc(PB.DIET[PB.REAL[SL].diet].n)}. ${ed?"Verdict on the changed animal: "+lc(verdict)+".":"Change anything to see what it costs."}`}
 spec.stats=statBlock(spec,{top,swim,fly,eq});
 return spec};

/* ---------- 5e-compatible stat block ---------- */
function statBlock(sp,x){const{mass:M,c,a,form:f}=sp,has=id=>sp.traits.some(t=>t.id===id),md=v=>Math.floor((v-10)/2),sg=v=>(v>=0?"+":"")+v;
 const size=M<4?"Tiny":M<35?"Small":M<250?"Medium":M<2500?"Large":M<20000?"Huge":"Gargantuan",die={Tiny:4,Small:6,Medium:8,Large:10,Huge:12,Gargantuan:20}[size];
 const carn=PB.DIET[c.diet].tr==="carn";
 const STR=clamp(Math.round(10+6.5*Math.log10(M/60)+(carn?2:0)),1,30);
 let DEX=12+(["cursorial","climber","flier"].includes(c.loco)?3:0)+(M<5?2:0)-(M>1000?3:0)-(has("slowmetab")||has("lowstance")?2:0);DEX=clamp(DEX,3,22);
 const CON=clamp(Math.round(10+2*Math.log10(M/10)+(has("armor")||has("shell")?2:0)+(c.endo?1:0)),3,26);
 const INT=c.mind==="sapient"?(has("language")&&has("tooluse")?12:10):c.mind==="clever"?6:a.eq>=1?3:2;
 const sensesN=["nighteyes","keensmell","echolocation","electro","heatpits","whiskers","widefield","irvision","uvvision","forwardeyes","magneto"].filter(has).length;
 const WIS=clamp(10+sensesN+(a.eq>1.5?1:0),6,18),CHA=clamp((c.mind==="sapient"?10:5)+(c.social!=="solitary"?1:0)+(has("brightcolor")||has("crest")||has("mane")?2:0),3,18);
 const nat={fur:1,scales:2,feathers:1,skin:0,plates:4,chitin:3}[f.cov]||0,AC=10+md(DEX)+nat+(has("shell")?5:0)+(has("armor")?2:0)+(has("mineralarmor")?2:0);
 const hd=Math.round(clamp(2+Math.log10(Math.max(M,.01))*2.6,1,30)),HP=Math.max(1,Math.round(hd*(die/2+.5)+hd*md(CON)));
 const r5=v=>Math.max(5,Math.round(v/5)*5);
 const sp_=[];if(c.loco==="sessile")sp_.push("0 ft.");else if(x.top!=null)sp_.push(`${r5(Math.min(120,x.top*.9))} ft.`);else sp_.push("5 ft.");
 if(c.loco==="climber"||has("hands")&&c.loco!=="swimmer"&&!a.vert)sp_.push(`climb ${r5(Math.min(60,(x.top||20)*.6))} ft.`);
 if(x.swim)sp_.push(`swim ${r5(Math.min(90,x.swim*1.8))} ft.`);if(x.fly)sp_.push(`fly ${r5(Math.min(150,x.fly*1.4))} ft.`);if(has("digiclaws")||c.loco==="burrower")sp_.push("burrow 10 ft.");if(has("patagium"))sp_.push("glide 40 ft.");
 const prof=2+Math.floor(Math.max(0,Math.log2(hd))/2),atk=prof+Math.max(md(STR),md(DEX));
 const dmg={Tiny:[1,4],Small:[1,6],Medium:[1,8],Large:[2,8],Huge:[3,10],Gargantuan:[4,12]}[size],dstr=(n,d,b)=>`${Math.max(1,Math.round(n*(d+1)/2+b))} (${n}d${d}${b?` ${b>0?"+":"−"} ${Math.abs(b)}`:""})`;
 const acts=[];const hit=(nm,kind,n=dmg[0],d=dmg[1],extra="")=>acts.push({n:nm,t:`Melee attack: ${sg(atk)} to hit, reach ${size==="Huge"||size==="Gargantuan"?10:5} ft., one target. Hit: ${dstr(n,d,md(STR))} ${kind} damage.${extra}`});
 if(c.mind==="sapient"&&has("tooluse"))acts.push({n:"Spear",t:`Melee or ranged attack: ${sg(prof+Math.max(md(STR),md(DEX)))} to hit, reach 5 ft. or range 20/60 ft. Hit: ${dstr(1,6,Math.max(md(STR),md(DEX)))} piercing damage.`});
 if(!/grazer|browser|nectar|filter/.test(c.diet)||carn)hit("Bite","piercing",dmg[0],dmg[1],has("venom")?` The target must succeed on a DC ${8+prof+md(CON)} Constitution saving throw or take ${dstr(Math.max(1,dmg[0]),6,0)} poison damage.`:"");
 if((/claws|blades|pincers/.test(f.hands)&&!(sp.S.sh&&sp.S.sh.claws===0))||has("digiclaws"))hit(f.hands==="pincers"?"Pincer":"Claws","slashing",Math.max(1,dmg[0]-0),Math.max(4,dmg[1]-2),f.hands==="pincers"?" The target is grappled (escape DC "+(10+md(STR))+").":"");
 if(has("horns")||has("tusks")||f.ex.includes("horns"))hit(has("tusks")?"Tusks":"Gore","piercing");
 if(has("tailclub")||has("tailspikes"))hit("Tail","bludgeoning",dmg[0]+1,dmg[1]);
 if(sp.plan==="serpent"||sp.plan==="naga")acts.push({n:"Constrict",t:`Melee attack: ${sg(atk)} to hit, reach 5 ft. Hit: ${dstr(dmg[0],dmg[1],md(STR))} bludgeoning damage, and the target is grappled (escape DC ${10+md(STR)}).`});
 if(!acts.length)hit(/hooves/.test(f.hands)?"Hooves":"Slam","bludgeoning");
 const traits=[];const T_=(n,t)=>traits.push({n,t});
 if(has("keensmell"))T_("Keen Smell","It has advantage on Wisdom (Perception) checks that rely on smell.");
 if(has("packhunt")||c.social==="eusocial")T_("Pack Tactics","It has advantage on an attack roll against a creature if at least one of its allies is within 5 feet of the creature and the ally isn't incapacitated.");
 if(has("echolocation"))T_("Echolocation","It can't use its blindsight while deafened.");
 if(c.loco==="amphibious"||has("gills")||has("airbreath"))T_("Amphibious","It can breathe air and water.");
 else if((x.swim&&a.vert&&/lung/.test(a.resp)))T_("Hold Breath",`It can hold its breath for ${M>100?60:M>10?20:10} minutes.`);
 if(has("camo"))T_("Camouflage",`It has advantage on Dexterity (Stealth) checks made to hide in ${sp.bio.n.toLowerCase()} terrain.`);
 if(has("glow"))T_("Luminous","It sheds dim light in a 10-foot radius and can turn it off as a bonus action.");
 if(has("regen"))T_("Regeneration","It regains 5 hit points at the start of its turn if it has at least 1 hit point.");
 if(has("shell"))T_("Shell Defence","As an action, it withdraws into its shell, gaining +4 AC until it emerges.");
 if(has("quills"))T_("Quills","A creature that touches it or hits it with a melee attack while within 5 feet takes 3 (1d6) piercing damage.");
 if(has("toxins")||has("warning"))T_("Poisonous Flesh","A creature that bites it must succeed on a DC 12 Constitution saving throw or be poisoned for 1 minute.");
 if(S0(c)&&f.hands==="hands")T_("Tool User","It can wield weapons and use tools.");
 if(has("thickcoat")||has("blubber"))T_("Cold-Adapted","It has resistance to cold damage.");
 if(has("heattol")||c.temp>32)T_("Heat-Adapted","It has resistance to fire damage from environmental heat.");
 if(has("chromato"))T_("Colour Shift","It can change colour as a bonus action, gaining advantage on Stealth checks until it moves.");
 const senses=[];if(has("echolocation"))senses.push("blindsight 60 ft.");else if(has("eyeloss"))senses.push("blindsight 30 ft. (blind beyond this radius)");if(has("electro"))senses.push("electric sense 30 ft. (in water)");if(has("nighteyes")||has("irvision")||sp.S.anc==="felid"||sp.S.anc==="canid")senses.push("darkvision 60 ft.");if(sp.plan==="serpent"||has("whiskers")||c.loco==="burrower")senses.push("tremorsense 30 ft.");
 senses.push(`passive Perception ${10+md(WIS)+(has("keensmell")?2:0)}`);
 const off=(acts.length?Math.max(...acts.map(q=>+q.t.match(/Hit: (\d+)/)?.[1]||0)):3),crv=(HP/15+off/6)/2;
 const CR=crv<.25?"0":crv<.5?"1/8":crv<.75?"1/4":crv<1?"1/2":String(Math.round(crv));
 return{size,type:c.mind==="sapient"?"humanoid":a.grp==="Alien"?"aberration":"beast",align:c.mind==="sapient"?"any alignment":"unaligned",AC,HP,hd:`${hd}d${die}${md(CON)?` ${md(CON)>0?"+":"−"} ${Math.abs(hd*md(CON))}`:""}`,speed:sp_.join(", "),ab:{STR,DEX,CON,INT,WIS,CHA},mod:md,senses:senses.join(", "),lang:c.mind==="sapient"?"its own language":"—",CR,traits,acts,prof}}
function S0(c){return c.mind==="sapient"}

/* ---------- radiation simulator ---------- */
const DIETN={hypercarnivore:["carnivore"],carnivore:["hypercarnivore","piscivore","insectivore","scavenger","omnivore"],piscivore:["carnivore"],insectivore:["myrmecophage","carnivore","omnivore","nectarivore"],myrmecophage:["insectivore"],scavenger:["carnivore"],omnivore:["carnivore","frugivore","herbivore","insectivore"],frugivore:["omnivore","browser","nectarivore"],browser:["grazer","herbivore","frugivore"],grazer:["browser","herbivore"],herbivore:["grazer","browser","omnivore"],nectarivore:["frugivore","insectivore"],filter:["piscivore","omnivore"]};
const LOCON={walker:["cursorial","climber","burrower","amphibious"],cursorial:["walker"],climber:["walker","glider"],glider:["climber","flier"],flier:["walker","climber","amphibious"],burrower:["walker"],swimmer:["amphibious"],amphibious:["walker","swimmer"]};
const BION={forest:["rainforest","taiga","steppe","mountain","river"],rainforest:["forest","wetland","river","savanna"],savanna:["steppe","desert","rainforest","river"],steppe:["savanna","desert","taiga","forest"],desert:["savanna","steppe","mountain","cave"],tundra:["taiga","ice","mountain"],taiga:["tundra","forest","mountain"],mountain:["forest","taiga","tundra","cave"],cave:["mountain","forest","desert"],coast:["reef","ocean","river","island"],reef:["coast","ocean"],ocean:["reef","deep","coast","ice"],deep:["ocean"],river:["wetland","forest","coast"],wetland:["river","rainforest"],island:["coast","forest"],ice:["tundra","ocean"],volcanic:["mountain","island"],twilight:["twilight"],vents:["deep"],subglacial:["deep","vents"],saltflat:["desert","coast"],mangrove:["coast","wetland","river"],cloudforest:["rainforest","mountain","forest"]};
LOCON.sessile=["sessile"];
/* Each split starts from what its PARENT actually was: founder traits are carried on only while the new way of life still uses them. */
const LOCADJ={cursorial:"Running",climber:"Climbing",glider:"Gliding",flier:"Flying",burrower:"Digging",swimmer:"Swimming",amphibious:"Wading",walker:"Striding",sessile:"Rooted"},DIETADJ={hypercarnivore:"Butcher",carnivore:"Hunting",piscivore:"Fishing",insectivore:"Grub-hunting",myrmecophage:"Termite",scavenger:"Carrion",omnivore:"Foraging",frugivore:"Fruit",browser:"Leaf",grazer:"Grazing",herbivore:"Browsing",nectarivore:"Nectar",filter:"Sieving"},BIOADJ={cave:"Cave",desert:"Sand",ocean:"Ocean",deep:"Abyssal",tundra:"Snow",ice:"Ice",mountain:"Crag",rainforest:"Jungle",forest:"Wood",taiga:"Pine",savanna:"Plains",steppe:"Steppe",reef:"Reef",coast:"Shore",river:"River",wetland:"Marsh",island:"Island",volcanic:"Ember",twilight:"Twilight",vents:"Vent",subglacial:"Under-ice",saltflat:"Salt",mangrove:"Mangrove",cloudforest:"Cloud"};
const KEEP={fly:["wings","soaring","hover","keel","hollowbones"],swim:["flippers","streamline","webbing","blubber","divespleen","lateralline","electro","electricorgan","lunar","filterfeed","brooding"],run:["longlegs","hooves","gracile"],climb:["prehtail","forwardeyes","hands","chelae"],glide:["patagium"],dig:["digiclaws","burrows"],meat:["carnassials","crushjaw","venom","spitvenom","needleteeth","acidstomach","hematophagy","packhunt","lure","heatpits","bigjaws"],plant:["ferment","hypsodont","bunodont","gastroliths","detox","trunk","widefield"],nectar:["longtongue"],cold:["thickcoat","antifreeze","shortlimbs","torpor","countercurrent","snowshoes"],hot:["bigears","bareskin","heattol","waterconserve"],dark:["eyeloss","depigment","whiskers","echolocation"],dear:["bombardier","horns","tusks","sail","crest","mane","throat","tailclub","tailspikes","glow","brightcolor","armor","quills","shell","osteoderms","mineralarmor","structcolor","keratinscales"]};
const useful=(id,c,r)=>{const L=c.loco,D=PB.DIET[c.diet].tr,i=k=>KEEP[k].includes(id);
 if(id==="giant"||id==="dwarf"||id==="flightless"||id==="shortlimbs"&&c.temp>10)return false;
 if(i("fly"))return L==="flier";if(i("swim"))return L==="swimmer"||L==="amphibious"||c.aquatic;if(i("glide"))return L==="glider"||L==="climber"||L==="flier";
 if(i("run"))return L==="cursorial"||L==="walker"&&r()<.6;if(i("climb"))return L==="climber"||L==="flier"||r()<.5;if(i("dig"))return L==="burrower"||c.diet==="myrmecophage"||r()<.35;
 if(i("meat"))return D==="carn"||D==="omni"&&r()<.4;if(i("plant"))return D==="herb"||D==="omni"&&r()<.4;if(i("nectar"))return/nectar|myrme/.test(c.diet);
 if(i("cold"))return c.temp<8;if(i("hot"))return c.temp>20||c.water<.3;if(i("dark"))return c.light<.1||id==="eyeloss";
 if(i("dear"))return r()<.62;return r()<.85};
PB.radiate=function(S0,seed,T=60){const r=PB.rng(seed),pick=a=>a[Math.floor(r()*a.length)],base=PB.evolve(S0),TR=PB.TRAITS,noun=base.a.noun,t00=+base.S.time||0;
 const sel=base.derived.map(t=>t.id),NAMES=new Set([base.common]),SCI=new Set([base.sci]);
 const fS=Object.assign({},JSON.parse(JSON.stringify(base.S)),{plan:"auto",traits:[],inherit:sel,wild:0,size:String(base.mass),diet:base.c.diet,loco:base.c.loco,biome:base.S.biome});
 const nodes=[{id:0,par:-1,t0:0,t1:T,S:fS,alive:true,mass:base.mass,spec:base,name:base.common,sci:base.sci,gain:[],lose:[],why:"The founder: the creature in the lab."}],steps=12,dt=T/steps,events=[];
 let mass=-1;if(r()<.4)mass=2+Math.floor(r()*(steps-4));
 const niche=S=>PB.DIET[S.diet].tr+"/"+S.loco+"/"+S.biome,look0=()=>({h:0,l:0,k:1,lg:1,nk:1});
 const fix=S=>{const aq=!!PB.BIO[S.biome].aquatic;if(S.loco==="swimmer"&&!aq&&!["coast","river","wetland","island","mangrove"].includes(S.biome))S.biome=pick(["coast","river","reef"]);
  if(aq&&!["swimmer","amphibious","sessile"].includes(S.loco)&&S.loco!=="flier"&&!base.a.aquatic)S.loco=S.biome==="reef"?"amphibious":"swimmer";if(S.loco==="amphibious"&&!aq&&["desert","saltflat","steppe","savanna","cave","volcanic"].includes(S.biome))S.biome="wetland";return S};
 const split=(n,t,boom)=>{const p=n.S,cs=[];
  for(let q=0;q<9;q++){const S=JSON.parse(JSON.stringify(p));let k=1+(r()<(boom?.8:.55)?1:0);const dims=["diet","loco","biome"].sort(()=>r()-.5);
   while(k--){const d=dims.pop();if(d==="diet")S.diet=pick(DIETN[S.diet]||[S.diet]);else if(d==="loco")S.loco=pick(LOCON[S.loco]||[S.loco]);else S.biome=pick(BION[S.biome]||[S.biome])}
   fix(S);const nn=niche(S),dup=nodes.filter(m=>m.alive&&niche(m.S)===nn).length+nodes.filter(m=>niche(m.S)===nn).length*.5+(nn===niche(p)?2:0);cs.push([dup+r()*.4,S])}
  cs.sort((a,b)=>a[0]-b[0]);const S=cs[0][1];S.press=(S.press||[]).slice(-2);let np=null;
  if(r()<.45){const pp=pick(PB.PRESS);if(!S.press.includes(pp.id)&&!/^(sapiencepush|domestic|urban|humanhunt|sessileP|islandP|cavesP|opensea|cohabit|ventlife|crushdepth|extinction)$/.test(pp.id)&&!(pp.e&&(pp.e.loco||pp.e.diet))){S.press=[...S.press.slice(-1),pp.id];np=pp}}
  /* body size always drifts, harder when the niche changes */
  const pull={flier:-.35,climber:-.35,glider:-.45,burrower:-.4,swimmer:.25,cursorial:.05}[S.loco]||0,toG=S.loco!==p.loco?pull:0,dG={grazer:.25,browser:.25,insectivore:-.35,myrmecophage:-.15,nectarivore:-.7,hypercarnivore:.1,filter:.4}[S.diet]||0;
  let m=n.mass*Math.pow(10,toG+(S.diet!==p.diet?dG:0)+(r()+r()-1)*.55+.03);
  const cp=k=>{if(m>k)m=k*(.25+.75*r())};if(S.loco==="glider")cp(base.a.endo?8:12);if(S.loco==="climber")cp(120);if(S.loco==="burrower")cp(150);if(S.diet==="insectivore")cp(60);if(S.diet==="nectarivore")cp(2);if(S.biome==="island")m=m>20?m*.35:m*2;
  const L=PB.evolve(Object.assign({},S,{size:"auto",time:t00+T})).lim;if(!PB.BIO[S.biome].aquatic)m=Math.min(m,L.landMax*.5);if(S.loco==="flier")cp(L.flyMax*.7);if(!base.a.vert&&!PB.BIO[S.biome].aquatic)m=Math.min(m,Math.max(L.arthMax*.8,base.mass));
  S.size=String(+m.toPrecision(3));
  const lk=Object.assign(look0(),p.look||{});lk.h+=(r()-.5)*70;lk.l=clamp(lk.l+(r()-.5)*.24,-.22,.22);lk.k=clamp(lk.k*(1+(r()-.5)*.3),.78,1.25);lk.lg=clamp(lk.lg*(1+(r()-.5)*.36),.7,1.35);lk.nk=clamp(lk.nk*(1+(r()-.5)*.5),.75,1.6);if(r()<.55)lk.pat=pick(["plain","stripes","spots","bands","mottled","rosettes","countershade"]);S.look=lk;
  S.time=Math.round((t00+t)*10)/10;S.traits=[];
  S.inherit=[];const c1=PB.evolve(Object.assign({},S,{time:t00+T})).c;S.inherit=n.spec.derived.map(t=>t.id).filter(id=>useful(id,c1,r)).slice(0,13);
  const spec=PB.evolve(Object.assign({},S,{time:t00+T})),was=new Set(n.spec.traits.map(x=>x.id)),now=new Set(spec.traits.map(x=>x.id));
  const gain=spec.derived.map(x=>x.id).filter(id=>!was.has(id)),lose=[...was].filter(id=>!now.has(id));
  /* name it by what is new about it */
  const rat=spec.mass/n.mass,adj=[];if(S.loco!==p.loco)adj.push(p.loco==="flier"?"Grounded":LOCADJ[S.loco]);const fg=gain.filter(id=>TR[id].f||["venom","bombardier","echolocation","longtongue"].includes(id)).map(id=>PB.ADJ[id]).filter(Boolean);
  if(S.diet!==p.diet)adj.push(DIETADJ[S.diet]);adj.push(...fg);if(S.biome!==p.biome)adj.push(BIOADJ[S.biome]);if(spec.mass>base.mass*6)adj.push("Giant");if(spec.mass<base.mass/12)adj.push("Pygmy");adj.push(rat>1.6?"Great":rat<.6?"Lesser":null,DIETADJ[S.diet],LOCADJ[S.loco],BIOADJ[S.biome],...gain.map(id=>PB.ADJ[id]));
  const A=[...new Set(adj.filter(Boolean))];let nm=A.map(x=>x+" "+noun).find(x=>!NAMES.has(x)&&!PB.realName(x));if(!nm)for(const x of A)for(const y of A)if(x!==y&&!nm&&!NAMES.has(x+" "+y.toLowerCase()+" "+noun))nm=x+" "+y.toLowerCase()+" "+noun;nm=nm||"New "+noun+" "+nodes.length;NAMES.add(nm);
  const big=S.loco!==p.loco||PB.DIET[S.diet].tr!==PB.DIET[p.diet].tr,gen0=n.sci.split(" ")[0];let g=gen0;if(big){const rt=gain.map(id=>PB.ROOT[id]).find(Boolean)||PB.BIOPRE[S.biome]||["Neo"];let pr=rt[0];const ro=base.a.root;if(/[aeiou]$/i.test(pr)&&/^[aeiou]/i.test(ro))pr=pr.slice(0,-1);g=(pr+ro).toLowerCase();g=g[0].toUpperCase()+g.slice(1);if(PB.realGenus(g))g=gen0}
  const eps=[...gain.map(id=>PB.EPI_T[id]),PB.EPI[S.biome],rat>1.4?["major","greater"]:["minor","lesser"],...spec.derived.map(t=>PB.EPI_T[t.id]),["novus","new"],["alter","other"],["tardus","late"]].filter(Boolean);let sc=eps.map(q=>g+" "+q[0]).find(x=>!SCI.has(x))||g+" "+["secundus","tertius","quartus","quintus"][nodes.length%4];SCI.add(sc);
  spec.common=nm;spec.sci=sc;
  const bits=[];if(S.biome!==p.biome)bits.push("moved into the "+PB.BIO[S.biome].n.toLowerCase());if(S.diet!==p.diet)bits.push("began living on "+PB.DIET[S.diet].food);if(S.loco!==p.loco)bits.push((p.loco==="flier"?"gave up flight for ":"took up ")+(S.loco==="amphibious"?"a life between land and water":PB.LOCO[S.loco].toLowerCase()));
  if(!bits.length)bits.push(rat>1.2?"grew larger than its parent, so the two stopped competing for the same food":rat<.83?"shrank, so it could use food and shelter its parent could not":"was cut off from the rest and drifted apart");
  const why="A population "+bits.join(", then ")+"."+(np?" There, "+np.why+".":"");
  nodes.push({id:nodes.length,par:n.id,t0:t,t1:T,S,alive:true,mass:spec.mass,spec,name:nm,sci:sc,gain,lose,why})};
 for(let st=1;st<=steps;st++){const t=st*dt,live=nodes.filter(n=>n.alive);
  if(st===mass){events.push({t,n:"Mass extinction"});live.forEach(n=>{if(nodes.filter(q=>q.alive).length>1&&r()<(n.mass>50?.85:.55)){n.alive=false;n.t1=t-dt*.3;n.end="Died in the mass extinction"+(n.mass>50?": large animals need the most food and breed slowly.":".")}})}
  nodes.filter(n=>n.alive).forEach(n=>{const boom=mass>0&&st>mass&&st<=mass+2,cnt=nodes.filter(q=>q.alive).length;
   if(st<steps&&cnt<11&&(cnt<3&&st>2||r()<(boom?.55:.26))){split(n,t,boom);if(r()<.35&&nodes.filter(q=>q.alive).length>2){n.alive=false;n.t1=t+dt*.6;n.end=pick(["Replaced by its own descendants, which did the same job better.","Its last populations merged into a daughter species.","A newer relative took over its food."])}}
   else if(st>2&&n.alive&&r()<.05+(n.mass>1000?.06:0)&&nodes.filter(q=>q.alive).length>3){n.alive=false;n.t1=t;n.end=n.mass>1000?"Faded out: big, slow breeders recover poorly from bad years.":"Lost its habitat to a changing climate."}})}
 nodes.forEach(n=>{n.S.time=t00+T;if(n.alive)n.t1=T});
 const tips=nodes.filter(n=>n.alive),key=n=>PB.DIET[n.S.diet].tr+"/"+n.S.loco,combos={};tips.forEach(n=>{(combos[key(n)]=combos[key(n)]||[]).push(n)});
 const conv=Object.values(combos).filter(g=>g.length>1&&new Set(g.map(n=>n.par)).size>1).length;
 return{nodes,events,T,base,stats:{ever:nodes.length,extant:tips.length,extinct:nodes.length-tips.length,niches:new Set(tips.map(n=>n.S.diet+n.S.loco+n.S.biome)).size,conv,mass:mass>0?mass*dt:null}}};

/* ---------- botany ---------- */
PB.PDEFAULT={biome:"forest",star:"G",g:1,dt:0,water:"auto",co2:"earth",soil:"average",herb:"insects",fire:"none",wind:"calm",shade:"open",poll:"auto",disp:"auto",form:"auto",time:20};
PB.evolvePlant=function(P0){const P=Object.assign({},PB.PDEFAULT,P0),B=PB.PBIO[P.biome]||PB.PBIO.forest,star=PB.STAR[P.star]||PB.STAR.G,PT=PB.PTRAITS;
 const temp=B.temp+(+P.dt||0),g=+P.g||1,aquatic=!!B.aquatic;
 let water=P.water!=="auto"?P.water:P.biome==="wetland"?"flooded":B.water<.2?"dry":B.water<.5?"seasonal":"wet";
 const light=B.light*star.light*(P.shade==="under"?.3:1);
 let form=P.form;
 if(form==="auto"){
  if(aquatic)form="kelp";else if(P.biome==="twilight")form="sail";
  else if(water==="flooded")form=temp>18&&P.biome!=="wetland"||P.biome==="coast"?"mangrove":"tree";
  else if(temp<-4||P.biome==="mountain"&&P.wind!=="calm")form="cushion";
  else if(P.biome==="taiga"||temp<4)form="conifer";
  else if(water==="dry")form=temp>18?"succulent":"shrub";
  else if(P.soil==="poor"&&water!=="dry"&&light>.7&&P.biome!=="savanna")form="carnivorous";
  else if(P.biome==="steppe"||(P.herb==="grazers"&&P.fire==="frequent"))form="grass";
  else if(P.shade==="under")form=P.biome==="rainforest"?"vine":"shrub";
  else form="tree"}
 const tr=new Map(),add=(id,why)=>{if(PT[id]&&!tr.has(id))tr.set(id,{id,why})};
 const cold=temp<5,hot=temp>24,seasonalCold=temp<14&&!aquatic;
 // leaves
 if(form==="sail")add("sunsail","The star never moves in the sky");
 if(P.star==="M")add("darkleaf","Its red dwarf star gives dim, mostly infrared light");
 if(form==="succulent"){add("noleaf","Leaves would lose too much water");add("succulence","Rain is rare");add("cam","Days are hot and dry")}
 else if(form==="conifer")add("needles","Freezing winters and snow");
 else if(form==="cushion")add("cushion","Cold, wind and a short growing season");
 else if(water==="dry"||P.wind==="gales")add("smallleaf",water==="dry"?"Water is scarce":"Constant gales tear big leaves");
 else if(P.biome==="rainforest"||light<.4)add("broad","Light is the limiting resource");
 if(P.biome==="rainforest"&&form!=="succulent"){add("driptip","Constant rain");add("evergreen","No cold or dry season")}
 else if(!aquatic&&!["succulent","cushion","kelp","sail"].includes(form)){if(form==="conifer")add("evergreen","Short summers make regrowing leaves costly");else if(seasonalCold||water==="seasonal")add("deciduous",seasonalCold?"Frost would kill leaves in winter":"Leaves would be lost in the dry season")}
 if(temp<0||P.biome==="mountain")add("hairs","Frost, wind and strong UV");
 // water and chemistry
 if(form==="grass"&&(hot||P.co2==="low"))add("c4",P.co2==="low"?"Low CO₂ starves ordinary photosynthesis":"Heat and bright sun");
 if(water==="dry"&&form!=="succulent")add("cam","Water is scarce");
 if(P.biome==="coast"||form==="mangrove")add("salt","Seawater soaks the soil");
 // roots
 if(form==="mangrove")add("proproots","Soft mud and tides");
 if(water==="flooded"&&form!=="mangrove")add("pneumato","Waterlogged mud has no oxygen");
 if(water==="dry"&&form!=="succulent")add("taproot","Groundwater lies far below");
 if(form==="succulent"||temp<-4)add("shallowroots",form==="succulent"?"Rain must be caught before it evaporates":"Permafrost lies below");
 if(P.biome==="rainforest"&&form==="tree")add("buttress","Tall trunks in thin soil");
 if(form==="carnivorous")add("carnivory","Bog soil has almost no nitrogen");
 else if(P.soil==="poor"){add("mycorrhiza","Nutrients are scarce");if(!aquatic)add("nfix","Nitrogen is scarce")}
 else if(!aquatic&&form!=="carnivorous")add("mycorrhiza","Almost all land plants trade with fungi");
 // defence
 if(P.herb==="insects")add("chem","Insects are too many to stop with spines");
 if(P.herb==="grazers"){if(form==="grass")add("silica","Grazers crop it to the ground");else add("spines","Grazers bite whatever they reach")}
 if(P.herb==="browsers"){add("spines","Browsers strip leaves and shoots");add("tall","Growing past the browse line")}
 if(P.herb==="giants"){add("spines","Giant herbivores can eat almost anything");add("chem","Toxins make it a poor meal");if(form==="tree")add("thickbark","Giants strip bark")}
 if(P.herb==="none"&&P.biome==="island"&&["shrub","tree"].includes(form))add("islandwood","No large herbivores and a mild climate");
 // fire
 if(P.fire==="occasional"&&!aquatic)add("thickbark","Fire passes through every few decades");
 if(P.fire==="frequent"&&!aquatic){if(form==="grass")add("resprout","Fire burns the leaves every few years");else{add("serotiny","Fire clears the ground every few years");add("resprout","Fire burns the stems")}}
 // pollination
 let poll=P.poll;if(poll==="auto")poll=aquatic?"none":["grass","conifer"].includes(form)||P.wind!=="calm"?"wind":P.biome==="island"?"self":form==="succulent"&&hot?"bats":P.biome==="rainforest"?"birds":cold?"self":"insects";
 if(poll==="wind")add("windpoll","Wind is reliable here");else if(poll==="insects")add("beeflower","Insects visit reliably");else if(poll==="birds")add("birdflower","Birds visit in all weather");else if(poll==="bats")add("batflower","Bats fly far at night when it is cool");else if(poll==="self")add("selfing","Pollinators are scarce");
 // dispersal
 let disp=P.disp;if(disp==="auto")disp=aquatic?"water":form==="mangrove"||P.biome==="coast"?"water":form==="conifer"||form==="grass"||P.wind!=="calm"||form==="cushion"?"wind":P.fire==="frequent"&&form==="shrub"?"ants":water==="dry"?"ballistic":"fruit";
 ({wind:"plumes",fruit:"fleshy",burrs:"burrs",water:"floater",ballistic:"ballistic",ants:"elaiosome"})[disp]&&add({wind:"plumes",fruit:"fleshy",burrs:"burrs",water:"floater",ballistic:"ballistic",ants:"elaiosome"}[disp],{wind:"Open, windy country",fruit:"Fruit-eating animals are common",burrs:"Furred animals brush past",water:"Water connects its habitats",ballistic:"Few helpers are available",ants:"Ants bury seeds safely below fire"}[disp]);
 if(form==="vine")add("climbing","Light lies far above");
 if(form==="kelp")add("kelpfloat","The blades must reach the light");
 // numbers
 const wf={dry:.12,seasonal:.35,wet:1,flooded:.45}[water],tf=temp<0?.25:temp<8?.6:1,cf={low:.85,earth:1,high:1.05}[P.co2],wnd={calm:1,windy:.8,gales:.4}[P.wind];
 const ceil=aquatic?45/g:120/g*wf*tf*cf*wnd;
 const capH={tree:ceil,conifer:ceil,mangrove:Math.min(ceil,40),shrub:Math.min(ceil,6),grass:Math.min(ceil,2.5),succulent:Math.min(ceil,18),cushion:.15,vine:Math.min(ceil*1.3,60),carnivorous:1.2,kelp:ceil,sail:Math.min(ceil,12)}[form];
 const typ=capH*.45;
 const path=P.star==="M"?"Hypothetical red-dwarf photosynthesis using far-red and near-infrared light":tr.has("cam")?"CAM (night-opening pores)":tr.has("c4")?"C4 (CO₂-concentrating)":aquatic?"Algal photosynthesis":"C3 (the standard pathway)";
 const wue=tr.has("cam")?"3–6 × a C3 plant":tr.has("c4")?"1.5–2 × a C3 plant":"baseline";
 const life={tree:temp<5?"centuries":P.biome==="rainforest"?"centuries":"200–500 years",conifer:water==="dry"?"thousands of years (bristlecone pines pass 4,800)":"centuries",mangrove:"about a century",shrub:"20–100 years",grass:"decades as a clump",succulent:"up to about 150 years",cushion:"centuries",vine:"decades",carnivorous:"decades",kelp:"5–7 years",sail:"unknown"}[form];
 const rootD=tr.has("taproot")?"tens of metres (a record 68 m)":tr.has("shallowroots")?"under 30 cm, spreading wide":tr.has("pneumato")||tr.has("proproots")?"shallow, with air-breathing roots":form==="grass"?"1–3 m of fine roots":"1–5 m";
 const phys=[
  {k:"Typical height",v:PB.fmtLen(typ),n:"For mature plants of this form here."},
  {k:"Height ceiling",v:PB.fmtLen(capH),n:aquatic?"Giant kelp reaches about 45 m on Earth.":"Water must be lifted against gravity; Earth's tallest trees stop near 120–130 m."},
  {k:"Leaf colour",v:cap1(star.plant),n:P.star==="G"?"Chlorophyll reflects green.":"Astrobiology hypothesis (Kiang et al., 2007)."},
  {k:"Light it uses most",v:star.peak,n:"Pigments should match the star's spectrum."},
  {k:"Photosynthesis",v:path,n:""},
  {k:"Water-use efficiency",v:wue,n:"Carbon fixed per litre of water lost."},
  {k:"Root depth",v:rootD,n:""},
  {k:"Lifespan",v:cap1(life),n:""},
  {k:"Growth rate",v:form==="kelp"?"up to about 50 cm a day":form==="grass"?"fast; some bamboos grow nearly 1 m a day":form==="cushion"?"a few millimetres a year":form==="succulent"?"a few centimetres a year":"tens of centimetres a year",n:""}
 ];
 const au=[],A_=(lv,t,d)=>au.push({lv,t,d});
 if(capH>ceil*1.01)A_("fail","Too tall","It cannot lift water that high here.");else A_("ok","Height fits gravity and water",`Under the ${PB.fmtLen(ceil)} ceiling.`);
 if(form==="carnivorous"&&light<.5)A_("warn","Carnivory needs light","Carnivorous plants are almost always found in sunny, wet, poor soils, because traps are expensive and pay only when light is plentiful.");
 if(form==="succulent"&&water==="wet")A_("warn","A cactus in the rain","Succulents rot in constantly wet soil.");
 if(tr.has("c4")&&cold)A_("warn","C4 in the cold","C4 photosynthesis loses its advantage in cool climates.");
 if(P.fire==="frequent"&&!tr.has("resprout")&&!tr.has("serotiny")&&!aquatic)A_("fail","No answer to fire","Frequent fires would wipe it out.");
 if(P.herb!=="none"&&!["chem","spines","silica","tall"].some(id=>tr.has(id)))A_("warn","Defenceless","Plant-eaters would strip it.");
 if(P.star==="M")A_("warn","Dim light",`Red dwarf light is weak in the wavelengths Earth plants use; growth would be slow unless pigments use near-infrared.`);
 if(P.wind==="gales"&&capH>20)A_("warn","Tall in a gale","Trees in constant gales grow short and twisted (krummholz).");
 if(!au.some(x=>x.lv!=="ok"))A_("ok","A coherent plant","All of its traits work together in this setting.");
 const fails=au.filter(x=>x.lv==="fail").length,warns=au.filter(x=>x.lv==="warn").length,score=clamp(Math.round(5-fails*1.5-warns*.6),1,5);
 const pigment=star.pig,leafColor=P.biome==="twilight"?"#2a1e2c":P.star==="G"?(water==="dry"?"#6a8a4a":form==="conifer"?"#2e5a3a":"#3e7a34"):pigment;
 const flowerColor=poll==="wind"||poll==="none"?null:{insects:temp>15?"#8a6ad8":"#f0c830",birds:"#e83a2a",bats:"#f4f0e0",self:"#f0f0f0"}[poll];
 const fruitColor=disp==="fruit"?"#c83030":null;
 const ROOTP={darkleaf:["Melano","Gk melas, black"],succulence:["Sarco","Gk sarx, flesh"],cam:["Xero","Gk xeros, dry"],spines:["Acantho","Gk akantha, thorn"],serotiny:["Pyro","Gk pyr, fire"],carnivory:["Sarraco","after pitcher plants"],needles:["Belono","Gk belone, needle"],cushion:["Tylo","Gk tylos, knob"],salt:["Halo","Gk hals, salt"],sunsail:["Histio","Gk histion, sail"],kelpfloat:["Physo","Gk physa, bladder"],driptip:["Hyeto","Gk hyetos, rain"],hairs:["Lasio","Gk lasios, woolly"]};
 const SUF={tree:["dendron","Gk dendron, tree"],conifer:["pitys","Gk pitys, pine"],shrub:["thamnus","Gk thamnos, bush"],grass:["chloa","Gk chloe, young grass"],succulent:["phyton","Gk phyton, plant"],cushion:["phyllum","Gk phyllon, leaf"],vine:["clema","Gk klema, vine shoot"],carnivorous:["phagon","Gk phagein, to eat"],mangrove:["rhiza","Gk rhiza, root"],kelp:["phycus","Gk phykos, seaweed"],sail:["phyllum","Gk phyllon, leaf"]}[form];
 const ft=[...tr.keys()].find(id=>ROOTP[id]),pr=ft?ROOTP[ft]:P.star==="F"?["Cyano","Gk kyanos, blue"]:["Neo","Gk neos, new"];
 let gen=pr[0];if(/[aeiou]$/i.test(gen)&&/^[aeiou]/i.test(SUF[0]))gen=gen.slice(0,-1);gen=cap1((gen+SUF[0]).toLowerCase());
 const ep=(PB.EPI[P.biome]||["novus","new"]);
 const NAMEF={tree:"tree",conifer:"pine",shrub:"bush",grass:"grass",succulent:"cactus",cushion:"cushion",vine:"vine",carnivorous:"pitcher",mangrove:"mangrove",kelp:"kelp",sail:"sailleaf"}[form];
 const ADJP=P.star==="M"?"Blackleaf":P.star==="F"?"Blueleaf":P.star==="K"?"Amberleaf":tr.has("serotiny")?"Fire":tr.has("spines")?"Thorn":tr.has("cam")?"Desert":tr.has("needles")?"Frost":tr.has("salt")?"Salt":tr.has("driptip")?"Rain":tr.has("islandwood")?"Island":B.n.split(" ")[0];
 const labels=[];const lab=(id,part)=>{if(tr.has(id)&&labels.length<5)labels.push({part,label:PT[id].n})};
 ["darkleaf","sunsail","needles","driptip","smallleaf","broad","noleaf","hairs"].forEach(id=>lab(id,"leaf"));["beeflower","birdflower","batflower","windpoll","fleshy"].forEach(id=>lab(id,"flower"));["thickbark","spines","succulence","silica"].forEach(id=>lab(id,"stem"));["buttress","proproots","pneumato"].forEach(id=>lab(id,"base"));
 const draw={form,seed:JSON.stringify(P),hpx:clamp(60+Math.log10(Math.max(.1,typ)+1)*120,40,215),leaf:tr.has("needles")?"needle":tr.has("smallleaf")||tr.has("hairs")?"small":tr.has("broad")||tr.has("darkleaf")?"broad":P.biome==="savanna"?"compound":"broad",leafColor,flowerColor,fruitColor,bark:tr.has("thickbark")?"thick":"smooth",roots:tr.has("taproot")?"tap":tr.has("shallowroots")?"shallow":tr.has("pneumato")?"pneumato":"fibrous",spines:tr.has("spines")||form==="succulent",flat:P.biome==="savanna"&&form==="tree",rosette:form==="succulent"&&temp<=24,myco:tr.has("mycorrhiza"),nodules:tr.has("nfix"),mono:form==="grass",rings:clamp(Math.round(4+Math.log10(Math.max(1,typ))*6),3,14),aer:water==="flooded",rootL:tr.has("taproot")?"Deep taproot":tr.has("shallowroots")?"Shallow, wide roots":tr.has("pneumato")?"Breathing roots":"Root system"};
 const traits=[...tr.values()];
 const summary=`${ADJP} ${NAMEF} (${gen} ${ep[0]}) is the plant this ${B.n.toLowerCase()} would favour${P.star!=="G"?` under ${PB.an(star.n.toLowerCase())} star`:""}${g!==1?` at ${g} g`:""}: ${PB.an(PB.PFORM[form].toLowerCase())} about ${PB.fmtLen(typ)} tall with ${star.plant} foliage. ${traits.slice(0,3).map(t=>PT[t.id].n).join(", ")} answer its main challenges.`;
 return{P,B,star,form,traits,phys,audit:au,score,verdict:["","A long shot","Unlikely","Possible","Plausible","Very plausible"][score],common:`${ADJP} ${NAMEF}`,sci:`${gen} ${ep[0]}`,etym:`${gen}: ${pr[1]} + ${SUF[1]}. ${ep[0]}: Latin for "${ep[1]}".`,draw,labels,summary,id:"PB-P"+(hash(JSON.stringify(P))%900+100),temp,water,poll,disp}};

/* ---------- text parser ---------- */
const AW=[[/\b(cats?|feline|felid|lions?|tigers?|leopards?|cheetahs?|lynx|jaguars?)\b/,"felid"],[/\b(dogs?|wolf|wolves|fox|foxes|canine|canid|jackals?|coyotes?|hyenas?)\b/,"canid"],[/\b(bears?|ursid|panda)\b/,"ursid"],[/\b(monkeys?|apes?|primates?|lemurs?|chimps?|chimpanzees?|gorillas?|baboons?|humans?|hominins?|people)\b/,"primate"],[/\b(rats?|mice|mouse|rodents?|squirrels?|beavers?|capybaras?|hamsters?)\b/,"rodent"],[/\bbats?\b/,"bat"],[/\b(antelopes?|deer|horses?|cows?|goats?|sheep|gazelles?|ungulates?|cattle|bison|giraffes?)\b/,"ungulate"],[/\b(elephants?|mammoths?)\b/,"proboscid"],[/\b(whales?|dolphins?|orcas?|porpoises?)\b/,"cetacean"],[/\b(kangaroos?|marsupials?|opossums?|possums?|koalas?|wombats?)\b/,"marsupial"],[/\b(platypus|echidnas?|monotremes?)\b/,"monotreme"],[/\b(crows?|ravens?|parrots?|corvids?|magpies?|songbirds?)\b/,"corvid"],[/\b(eagles?|hawks?|owls?|falcons?|birds? of prey)\b/,"raptor"],[/\b(ostrich(es)?|emus?|moas?|ratites?)\b/,"ratite"],[/\b(dinosaurs?|velociraptors?|raptors?|t\.? ?rex|theropods?)\b/,"theropod"],[/\bbirds?\b/,"corvid"],[/\b(crocodiles?|alligators?|crocs?)\b/,"croc"],[/\b(lizards?|geckos?|iguanas?|chameleons?|komodo)\b/,"lizard"],[/\b(snakes?|serpents?|pythons?|cobras?|vipers?|nagas?)\b/,"snake"],[/\b(turtles?|tortoises?)\b/,"turtle"],[/\b(frogs?|toads?)\b/,"frog"],[/\b(salamanders?|axolotls?|newts?)\b/,"salamander"],[/\bsharks?\b/,"shark"],[/\b(fish|fishes|salmon|carp|tuna|goldfish)\b/,"fish"],[/\b(octopus(es)?|octopi|squids?|cuttlefish|cephalopods?)\b/,"cephalopod"],[/\b(ants?|termites?|bees?|wasps?)\b/,"ant"],[/\b(beetles?|insects?|bugs?|cockroach(es)?|mantis)\b/,"beetle"],[/\b(spiders?|scorpions?|arachnids?|tarantulas?)\b/,"spider"],[/\b(crabs?|lobsters?|shrimps?|crustaceans?)\b/,"crab"],[/\b(aliens?|extraterrestrials?|xeno\w*)\b/,"alien6"]];
const PW=[[/\b(no|without|never|lack of|absence of)\b.{0,25}\bfire\b/,"nofire"],[/climbing predators?|predators? (that|which|who) climbs?|tree.?climbing predators?/,"climbpred"],[/(aerial|flying|sky) (predators?|hunters?)/,"aerialpred"],[/ambush/,"ambushpred"],[/pack (hunters?|predators?)/,"packpred"],[/(predators?|attacks?) from (below|the water)/,"aquapred"],[/\b(hunted|poach\w*|trophy hunt\w*)\b/,"humanhunt"],[/\b(no predators|predator.?free|without predators|no natural enemies)\b/,"nopred"],[/\b(parasit\w*|disease|plague|pandemic)\b/,"parasites"],[/((prey|food|insects?|grubs?|termites?).{0,40}(underground|in the soil|in the ground|burrow))|termite|eats? ants/,"ugprey"],[/\bfruits?\b/,"fruit"],[/\bgrass(es|lands?)?\b/,"grass"],[/(toxic|poisonous) plants?/,"toxicplants"],[/\b(scarce|famine|little food|starv\w*|food shortage)\b/,"scarce"],[/\b(carcass\w*|carrion|scaveng\w*)\b/,"carrion"],[/\b(shellfish|shells?|nuts|clams?|snails?)\b/,"shellfish"],[/\b(fast|quick) prey\b/,"fastprey"],[/(prey|meals?) (bigger|larger) than/,"bigprey"],[/\b(nectar|flowers)\b/,"nectar"],[/\b(ice age|glacia\w*|frozen|freezing|snowball)\b/,"iceage"],[/\b(drought|droughts|arid)\b/,"drought"],[/\b(extreme heat|heatwave|global warming|hothouse)\b/,"heat"],[/\bseason(s|al)?\b/,"seasonal"],[/\b(uv|ultraviolet|ozone)\b/,"highuv"],[/\b(darkness|perpetual night|no light|lightless|sunless|eternal night)\b/,"darkness"],[/\b(wildfires?|forest fires?|bush ?fires?|frequent fires?)\b/,"wildfire"],[/\bfloods?\b/,"floods"],[/\b(winds?|storms?|gales?|hurricanes?)\b/,"wind"],[/\bsnow\b/,"snow"],[/\bisland\b/,"islandP"],[/\b(high altitude|high elevation|thin air)\b/,"altitude"],[/\bcaves?\b/,"cavesP"],[/\b(tidal|tides?)\b/,"tidal"],[/\b(volcan\w*|hydrothermal|vents?)\b/,"volcanic"],[/\b(fragment\w*|patches)\b/,"fragment"],[/\b(rival|competitor|competition)\b/,"competitor"],[/(mate choice|sexual selection|peacock|choosy mates)/,"sexsel"],[/\b(domesticat\w*|tame|pets?|selective breeding)\b/,"domestic"],[/\b(city|cities|urban)\b/,"urban"],[/(mass extinction|asteroid|apocalypse|after (the )?extinction|humans? (go|went|are|were|became) extinct|after humans|humans disappear\w*)/,"extinction"],[/\bmimic\w*/,"toxicmodel"]];
const BW=[[/\b(desert|sahara|dunes?)\b/,"desert"],[/\b(rainforest|jungle|tropical forest|amazon)\b/,"rainforest"],[/\b(savannas?|savannahs?|plains)\b/,"savanna"],[/\b(steppe|grasslands?|prairie)\b/,"steppe"],[/\b(tundra|arctic)\b/,"tundra"],[/\b(taiga|boreal)\b/,"taiga"],[/\b(mountains?|alpine|highlands?)\b/,"mountain"],[/\bcaves?\b/,"cave"],[/\b(coast|beach|shore)\b/,"coast"],[/\b(reefs?|coral)\b/,"reef"],[/\b(deep sea|abyss\w*|ocean floor|deep ocean|trench)\b/,"deep"],[/\b(oceans?|seas?|marine|water world|ocean planet)\b/,"ocean"],[/\b(rivers?|lakes?|freshwater)\b/,"river"],[/\b(swamps?|marsh\w*|wetlands?|bogs?)\b/,"wetland"],[/\bislands?\b/,"island"],[/\b(antarctic\w*|polar|ice sheet|sea ice)\b/,"ice"],[/\b(volcan\w*)\b/,"volcanic"],[/\b(forests?|woodlands?|woods)\b/,"forest"]];
const TW=[[/\bvenom\w*/,"venom"],[/\bhorns?\b/,"horns"],[/\barmou?r\w*/,"armor"],[/\b(quills?|spikes|spiny)\b/,"quills"],[/\b(glow\w*|biolumin\w*)/,"glow"],[/\becholocat\w*/,"echolocation"],[/\bgills?\b/,"gills"],[/\bshells?\b(?!fish)/,"shell"],[/\btusks?\b/,"tusks"],[/\bcamou?flag\w*/,"camo"],[/\bprehensile\b/,"prehtail"],[/\bcrests?\b/,"crest"],[/\bsails?\b/,"sail"],[/\b(fur|thick coat|woolly)\b/,"thickcoat"],[/\b(big|bigger|large) brains?\b/,"bigbrain"],[/\b(giant|huge|enormous|massive|colossal|gigantic)\b/,"giant"],[/(?<!(red|orange|white|brown|m-) )\b(tiny|miniature|dwarf(ism|ed|s)?|pygmy)\b(?! (star|planet|sun))/,"dwarf"],[/\b(blind|eyeless)\b/,"eyeloss"],[/\b(long necks?)\b/,"longneck"],[/\b(gliding|glide)\b/,"patagium"],[/\bmanes?\b/,"mane"],[/\bphotosynth\w*/,"photosym"],[/\bregenerat\w*/,"regen"],[/\b(colou?r.?chang\w*|chameleon-like)\b/,"chromato"]];
PB.parse=function(text){const q=" "+String(text||"").toLowerCase().replace(/[’']/g,"'")+" ",S=Object.assign({},PB.DEFAULT,{press:[],traits:[]}),read=[];let hits=0;
 const plantish=/\b(plants?|trees?|flowers?|botan\w*|vegetation|leaves|leaf|grass(es)? evolve|crops?|forests? (look|grow)|mosses?|ferns?)\b/.test(q);
 let anc=null;for(const[re,id]of AW){const m=q.match(re);if(m){anc=id;read.push({k:"Ancestor",v:PB.ANC[id].n,w:m[0].trim()});break}}
 if(anc){S.anc=anc;hits++}
 const isQ=/^\s*(why|how|what is|what are|what's|are|is|do|does|did|can|could|would|will|which|who|when)\b/.test(q)&&!/what if|imagine|suppose|evolve(d)? (from|into)|design|create|make/.test(q);
 for(const[re,id]of BW){const m=q.match(re);if(m){S.biome=id;read.push({k:"Habitat",v:PB.BIO[id].n,w:m[0].trim()});hits++;break}}
 const P=new Set();for(const[re,id]of PW){if(id==="wildfire"&&P.has("nofire"))continue;if(id==="fruit"&&/fruit fl/.test(q))continue;if(id==="cavesP"&&S.biome==="cave")continue;if(id==="islandP"&&S.biome!=="island"&&/\bisland\b/.test(q))S.biome="island";const m=q.match(re);if(m&&!P.has(id)){P.add(id);read.push({k:"Pressure",v:PB.PRESS.find(p=>p.id===id).n,w:m[0].trim()});hits++}}
 if(P.has("ugprey")&&P.has("grass"))P.delete("grass");
 S.press=[...P];
 if(/\b(humanoids?|sapient|intelligent|intelligence|civili[sz]\w*|people|persons?|folk|sentient|technolog\w*|smart|thinking|society|species of people)\b/.test(q)&&!isQ){S.mind="sapient";read.push({k:"Mind",v:/\bsentient\b/.test(q)?"Sapient: it reasons and speaks (sentient only means it can feel, which most animals probably can)":"Sapient",w:/\bsentient\b/.test(q)?"sentient":"intelligent"});hits++}
 else if(/\b(clever|smarter|cunning)\b/.test(q)){S.mind="clever";read.push({k:"Mind",v:"Clever",w:"clever"});hits++}
 if(/\bcentaurs?\b/.test(q)){S.plan="centauroid";if(!anc)S.anc="alien6";read.push({k:"Body plan",v:"Four legs and two arms",w:"centaur"});hits++}
 else if(/\b(humanoids?|upright|bipedal|walks? on two legs|two-legged)\b/.test(q)){S.plan=S.anc==="snake"?"naga":S.anc==="theropod"?"theropod":"upright";read.push({k:"Body plan",v:PB.PLANS[S.plan],w:"humanoid / upright"});hits++}
 else if(/\b(nagas?|lamias?)\b/.test(q)){S.plan="naga";read.push({k:"Body plan",v:PB.PLANS.naga,w:"naga"});hits++}
 if(/\b(fly|flying|flight|winged|wings|soar)\b/.test(q)&&!/(aerial|flying|sky) (predators?|hunters?)/.test(q)){S.loco="flier";read.push({k:"Movement",v:"Flying",w:"fly / wings"});hits++}
 else if(/\bglid\w*/.test(q)){S.loco="glider";read.push({k:"Movement",v:"Gliding",w:"glide"});hits++}
 else if(/\b(swim\w*|aquatic|underwater|marine|return(ed|s)? to the (sea|ocean|water))\b/.test(q)){S.loco="swimmer";if(!PB.BIO[S.biome].aquatic&&!/coast|river|wetland|island/.test(S.biome))S.biome="ocean";read.push({k:"Movement",v:"Swimming",w:"swim / aquatic"});hits++}
 else if(/\b(burrow\w*|subterranean|live underground|living underground|lives underground)\b/.test(q)&&!P.has("ugprey")){S.loco="burrower";read.push({k:"Movement",v:"Burrowing",w:"burrow"});hits++}
 else if(/\b(climb\w*|arboreal|tree-dwelling|in the trees)\b/.test(q)&&!P.has("climbpred")){S.loco="climber";read.push({k:"Movement",v:"Climbing",w:"climb"});hits++}
 else if(/\b(back on|return to|returns? to) land\b/.test(q)){S.loco="amphibious";S.biome="coast";read.push({k:"Movement",v:"Land and water",w:"return to land"});hits++}
 if(/\b(red dwarf|tidally locked|m-?dwarf|proxima|trappist)\b/.test(q)){S.star="M";S.locked=/tidally/.test(q)||true;if(!/biome/.test(q)&&S.biome==="savanna")S.biome="twilight";read.push({k:"Star",v:PB.STAR.M.n,w:"red dwarf"});hits++}
 else if(/\b(orange (dwarf|star)|k-?type)\b/.test(q)){S.star="K";read.push({k:"Star",v:PB.STAR.K.n,w:"orange star"});hits++}
 else if(/\b(white star|f-?type|hot star|blue star|bright star)\b/.test(q)){S.star="F";read.push({k:"Star",v:PB.STAR.F.n,w:"hot star"});hits++}
 if(/\b(high|heavy|strong|double|twice|2x|triple)\b.{0,10}\bgravity\b|super-?earth/.test(q)){S.g=/triple/.test(q)?3:2;read.push({k:"Gravity",v:S.g+" g",w:"high gravity"});hits++}
 else if(/\b(low|weak|half|light)\b.{0,10}\bgravity\b|\bmoon\b|\bmars\b/.test(q)){S.g=/mars/.test(q)?.38:.4;read.push({k:"Gravity",v:S.g+" g",w:"low gravity"});hits++}
 if(/\b(more|high|rich|extra)\b.{0,10}\boxygen\b|oxygen.?rich|carboniferous/.test(q)){S.o2=32;read.push({k:"Oxygen",v:"32%",w:"high oxygen"});hits++}
 else if(/\b(low|less|little)\b.{0,10}\boxygen\b/.test(q)){S.o2=14;read.push({k:"Oxygen",v:"14%",w:"low oxygen"});hits++}
 if(/\b(thick|dense) (atmosphere|air)\b/.test(q)){S.atm=3;read.push({k:"Air pressure",v:"3 atm",w:"thick atmosphere"});hits++}
 const DW=[[/\b(carnivor\w*|meat.?eat\w*|predatory)\b/,"carnivore"],[/\b(herbivor\w*|plant.?eat\w*|vegetarian|vegan)\b/,"herbivore"],[/\bomnivor\w*/,"omnivore"],[/\b(graz\w*)\b/,"grazer"],[/\bfilter.?feed\w*/,"filter"],[/\b(fish.?eat\w*|piscivor\w*)\b/,"piscivore"]];
 for(const[re,id]of DW){const m=q.match(re);if(m){S.diet=id;read.push({k:"Diet",v:PB.DIET[id].n,w:m[0].trim()});hits++;break}}
 if(/\b(colony|colonies|hive|eusocial|queen)\b/.test(q)){S.social="eusocial";read.push({k:"Social life",v:"Colony with castes",w:"hive / colony"});hits++}
 else if(/\b(pack|herd|group|tribe|social)\b/.test(q)){S.social="group";read.push({k:"Social life",v:"Groups",w:"pack / herd"});hits++}
 const tm=q.match(/(\d+(?:[.,]\d+)?)\s*(million|m)\s*(years|yrs|y)\b/),tk=q.match(/(\d+(?:[.,]\d+)?)\s*(thousand|k)\s*(years|yrs)\b/),tb=/billion years/.test(q);
 if(tm){S.time=Math.min(300,+tm[1].replace(",","."));read.push({k:"Time",v:S.time+" million years",w:tm[0]});hits++}else if(tk){S.time=Math.max(.01,+tk[1].replace(",",".")/1000);read.push({k:"Time",v:S.time+" million years",w:tk[0]});hits++}else if(tb){S.time=300;read.push({k:"Time",v:"300 million years (the lab's maximum)",w:"billion years"});hits++}
 else if(S.mind==="sapient")S.time=Math.max(S.time,25);
 for(const[re,id]of TW){const m=q.match(re);if(m&&!S.traits.includes(id)){if(id==="shell"&&P.has("shellfish"))continue;S.traits.push(id);read.push({k:"Trait",v:T[id].n,w:m[0].trim()});hits++}}
 if(S.anc==="snake"&&S.plan==="upright")S.plan="naga";
 const stop=new Set("what why how does do did the and for are with from that this have has into could would will which when where there their them they then than your our its more most such some very also just like make made into evolve evolved evolution animal animals species".split(" "));
 const words=q.replace(/[^a-z\s-]/g," ").split(/\s+/).filter(w=>w.length>3&&!stop.has(w));
 const qa=PB.QA.map(e=>{const k=(e.k+" "+e.q).toLowerCase();let s=0;words.forEach(w=>{if(k.includes(w.replace(/s$/,"")))s++});return{e,s}}).filter(x=>x.s>0).sort((a,b)=>b.s-a.s).slice(0,3);
 let mode=plantish&&!anc?"plant":"animal";
 const PP=Object.assign({},PB.PDEFAULT);
 if(mode==="plant"){const pr=[];
  PP.star=S.star;PP.g=S.g;
  const pb=Object.keys(PB.PBIO).find(id=>id===S.biome);if(pb)PP.biome=pb;else if(S.biome==="ocean"||S.biome==="deep")PP.biome="reef";
  if(/\b(grazers?|herbivores?|eaten|grazing)\b/.test(q))PP.herb="grazers";if(/\b(giant herbivores?|sauropods?|mammoths?|megafauna)\b/.test(q))PP.herb="giants";if(/\b(browsers?|giraffes?|deer)\b/.test(q))PP.herb="browsers";if(/no (herbivores|animals|grazers)/.test(q))PP.herb="none";
  if(/\b(no|without|never)\b.{0,15}\bfire/.test(q))PP.fire="none";else if(/\bfires?\b/.test(q))PP.fire="frequent";
  if(/\b(dry|drought|arid|desert)\b/.test(q))PP.water="dry";if(/\b(flood\w*|swamp\w*|waterlogged)\b/.test(q))PP.water="flooded";
  if(/high co2|more co2|carbon dioxide/.test(q))PP.co2="high";if(/low co2|less co2/.test(q))PP.co2="low";
  if(/\b(winds?|gales?|storms?)\b/.test(q))PP.wind="gales";if(/poor soil|no nutrients|nutrient.?poor/.test(q))PP.soil="poor";
  if(/no (bees|insects|pollinators)/.test(q))PP.poll="wind";else if(/\bbirds?\b/.test(q))PP.poll="birds";else if(/\bbats?\b/.test(q))PP.poll="bats";
  if(/\b(cactus|cacti|succulents?)\b/.test(q))PP.form="succulent";if(/carnivorous|meat.?eating plant|flytrap/.test(q))PP.form="carnivorous";if(/\bvines?\b/.test(q))PP.form="vine";
  if(S.dt)PP.dt=S.dt;if(P.has("iceage"))PP.dt=-14;if(P.has("heat"))PP.dt=10;
  return{mode,P:PP,read,qa,isQ,hits}}
 return{mode,S,read,qa,isQ,hits}};

/* ---------- random worlds (game night and dice) ---------- */
PB.randomS=function(r){r=r||Math.random;const pick=a=>a[Math.floor(r()*a.length)],ks=Object.keys(PB.ANC),bs=Object.keys(PB.BIO);
 const S=Object.assign({},PB.DEFAULT,{anc:pick(ks),biome:pick(bs),star:r()<.7?"G":pick(["M","K","F"]),g:r()<.7?1:pick([.4,.6,1.4,1.8,2.2]),o2:r()<.8?21:pick([15,28,32]),time:pick([2,5,10,20,40,80]),mind:r()<.75?"animal":pick(["clever","sapient"]),press:[],traits:[]});
 if(S.biome==="twilight")S.star="M";
 const n=1+Math.floor(r()*3);for(let i=0;i<n;i++){const p=pick(PB.PRESS).id;if(!S.press.includes(p))S.press.push(p)}
 return S};
})();

PB.lumOf=h=>{const n=parseInt(String(h).slice(1),16);return((n>>16&255)*.299+(n>>8&255)*.587+(n&255)*.114)/255};
/* built-in notes may carry a source link. Everything else stays escaped */
PB.linky=t=>PB.esc(t).replace(/&lt;a href=&quot;(https:\/\/[^&\s]+(?:&amp;[^&\s]+)*)&quot; target=&quot;_blank&quot; rel=&quot;noopener&quot;&gt;(.*?)&lt;\/a&gt;/g,'<a href="$1" target="_blank" rel="noopener">$2</a>');PB.unlink=t=>String(t).replace(/<[^>]*>/g,"");
/* years from one generation to the next: breeding age plus part of the breeding life. Mammals after Pacifici and colleagues 2013; for the rest, where most adults die young, a smaller part (our own estimate). Small mammals die young too */
/* average age of parents, in years, as used in studies of the animal itself: Langergraber 2012, Mattle-Greminger 2018, Zhang 2023, Armstrong 2022, Louis 2021, Yen 2025, Mech 2016, Regehr 2016, Bergeron 2021, Bukhman 2024, Nigenda-Morales 2023, Skovrind 2024, Coimbra 2023,
   Pecnerova 2026, Kappelhof 2025, Ceballos 2021, Gauzere 2022, Fabbri 2023, Gemmell 2020; farm animals: Santana 2015, Wilson 2026, Mandal 2021, Rahim 2023, Ishige 2026 */
const GEN={chimp:24.6,gorilla:19.3,orangutan:25,tiger:7.3,brownbear:10,dolphin:21.1,loggerhead:45,wolf:4.3,polar:11.5,macaque:11,bluewhale:30.8,finwhale:25.9,beluga:32,giraffe:10,afele:25,asele:25,jaguar:6.8,reddeer:8,boar:5,tuatara:30,donkey:10.7,sheep:2.8,goat:3.33,rabbit:1.51,horse:11},GK={};PB.GENYR=GEN;
PB.genOf=sp=>{const k=sp.S.sl;if(GEN[k]&&sp.S.anc!=="human"){if(!GK[k])GK[k]=GEN[k]/gen0(PB.evolve(PB.stockS(k)));return gen0(sp)*GK[k]}return gen0(sp)};
/* everyone else: maturity plus a share of adult life. The share for mammals is set so that 11 wild species with published figures come out right on average, within about 15%. On five species held back from that fit it was typically 30% off, and short for the longest-lived */
const gen0=sp=>{const m=sp.num.matur,l=Math.max(sp.num.life,m),B=sp.a.metab,mam=/placental|marsupial|monotreme/.test(B);if(sp.S.anc==="human"&&sp.mass>30)return 27;if(sp.traits.some(t=>t.id==="semelparity")||sp.S.sl==="salmon")return m*1.15;return Math.max(.05,m+(mam?.65*Math.min(.29,Math.max(.15,.15+.108*Math.log10(sp.mass))):B==="bird"?.12:l>45?.25:.1)*(l-m))};