/* The Personal Biologist: deep reports. Rule-based essays on deep time, minds, technology, society and descendants. */
window.PB = window.PB || {};
(function(){
const T=PB.TRAITS,cap=s=>s?s[0].toUpperCase()+s.slice(1):s,lc=s=>s?s[0].toLowerCase()+s.slice(1):s;
const sig=(x,n=2)=>{if(!isFinite(x))return"–";if(x===0)return"0";const d=Math.max(0,n-1-Math.floor(Math.log10(Math.abs(x))));return(+x.toFixed(Math.min(6,d))).toLocaleString("en-GB")};
const years=v=>{const m=String(v||"").match(/([\d.,]+)\s*(days|months|years)/);if(!m)return null;const n=+m[1].replace(/,/g,"");return m[2]==="days"?n/365:m[2]==="months"?n/12:n};
const list=a=>a.length<2?a.join(""):a.slice(0,-1).join(", ")+" and "+a[a.length-1];

/* ---------- workbench status of one trait ---------- */
PB.traitStatus=function(sp,id){const d=T[id];if(!d)return null;const t=sp.traits.find(x=>x.id===id),c=Object.assign({},sp.c,{trait:id});
 let env=null;try{env=d.env?d.env(sp.c):null}catch(e){}let warn=null;try{warn=d.v?d.v(sp.c):null}catch(e){}
 const ok=PB.okTrait?PB.okTrait(id,c):true,blocked=(sp.S.block||[]).includes(id),chosen=(sp.S.traits||[]).includes(id);
 /* A lion's mane and a deer's antlers are part of the animal it was built from, not entries in its trait list. The panel should still show them as something it has, and let you take them away. */
 let born=false;if(!t&&d.f&&!blocked){const pr={ex:[],cov:sp.form.cov,base:sp.form.base,acc:sp.form.acc,pat:sp.form.pat,bulk:1,legs:1,neck:1,eyeSize:sp.form.eyeSize,hands:sp.form.hands,tail:sp.form.tail,plan:sp.form.plan,show:null};
  try{d.f(pr,c)}catch(e){}
  if(pr.ex.length&&pr.ex.every(k=>(sp.form.ex||[]).includes(k)))born=true;
  else if(pr.hands!==sp.form.hands&&pr.hands===sp.form.hands)born=true;
  else if(pr.tail!=="long"&&pr.tail===sp.form.tail&&sp.form.tail!=="long")born=true}
 return{id,d,has:!!t||born,born,src:t?t.src:born?"born":null,why:t?t.why:born?"Its ancestor is built this way":null,env,warn,ok,blocked,chosen}};

/* ---------- what drives the mind ---------- */
function manip(sp){const f=sp.form,has=id=>sp.traits.some(t=>t.id===id);
 if(f.hands==="hands")return["hands","free, grasping hands",3];
 if(sp.plan==="cephalopod"||f.hands==="tentacles")return["arms","flexible, sucker-lined arms",3];
 if(has("trunk")||f.head==="proboscid")return["trunk","a trunk",3];
 if(f.hands==="pincers"||has("chelae"))return["claws","pincer claws",2];
 if(has("fanfingers"))return["fan-fingers","fan-fingered flippers",2];
 if(has("beakhand"))return["beak and foot","a beak and a grasping foot",2];
 if(has("liptendrils"))return["lips","prehensile lips",2];
 if(has("mouthhand"))return["mouth","a careful mouth that works like a hand",2];
 if(has("prehtail"))return["tail","a gripping tail",2];
 if(has("tongueorgan"))return["tongue","a grasping tongue",1];
 if(sp.c.social==="eusocial")return["many jaws","the jaws of many workers",1];
 return["mouth","only its mouth",0]}
function senseKey(sp){const has=id=>sp.traits.some(t=>t.id===id);
 if(has("echolocation"))return"sound";if(has("electro"))return"electric";if(sp.c.social==="eusocial"&&!sp.a.vert)return"chemical";
 if(has("eyeloss"))return has("seismic")?"vibration":"touch";if(has("keensmell")&&sp.c.light<.3)return"smell";
 return(PB.LIN[sp.S.anc]||{}).sense||"vision"}

PB.deep=function(sp){const S=sp.S,c=sp.c,a=sp.a,f=sp.form,L=Object.assign({},PB.LIN[S.anc]||PB.LIN.alien6,PB.famOf&&PB.famOf(S)),has=id=>sp.traits.some(t=>t.id===id),P=id=>S.press.includes(id);
 const W=c.aquatic||c.loco==="swimmer",po2=c.po2,fly=c.loco==="flier",hive=c.social==="eusocial",Dg=PB.DIET[c.diet];
 const fireOK=!W&&po2>=.16&&!P("nofire")&&c.loco!=="sessile",fireEasy=fireOK&&po2>.27,wet=c.water>.85&&!W;
 const [mk,mn,mq]=manip(sp),sk=senseKey(sp),SM=PB.SENSEMIND[sk],B=PB.BRAINS[L.brain]||PB.BRAINS.alien;
 const life=years((sp.phys.find(p=>p.k==="Lifespan")||{}).v),mat=years((sp.phys.find(p=>p.k==="Age at maturity")||{}).v);
 /* --- deep history --- */
 const hist={age:L.age,from:L.from,kin:L.kin,steps:L.steps||[],vest:L.vest||[],exapt:L.exapt||[],hand:L.hand||[],limit:L.limit,
  journey:`Starting from ${PB.an(a.desc)}, the lab ran ${S.time} million years of selection${S.press.length?` under ${list(S.press.map(id=>(PB.PRESS.find(p=>p.id===id)||{n:id}).n.toLowerCase()))}`:""}. ${sp.derived.length} traits changed. The slowest to evolve were ${list(sp.derived.slice().sort((x,y)=>T[y.id].my-T[x.id].my).slice(0,3).map(t=>T[t.id].n.toLowerCase()))||"none"}.`};
 /* --- sapience recipe --- */
 const ing=[];const I=(k,ok,t,fix)=>ing.push({k,ok,t,fix});
 I("A complex social life",c.social==="group"||hive||P("politics"),c.social==="group"?"It lives in groups, where tracking allies and rivals rewards a bigger brain (the social brain hypothesis).":hive?"Its colony is social, though colony intelligence works differently from individual intelligence.":c.social==="pair"?"Pairs give some social pressure, but far less than big groups.":"It lives alone, which removes the strongest known driver of intelligence.",{press:"politics"});
 const extr=["omnivore","frugivore","myrmecophage","piscivore"].includes(c.diet)||["shellfish","ugprey","extractive","pelagiccollapse"].some(P)||has("tooluse");
 I("Food that must be extracted",extr,extr?"Its food takes skill to get: cracking, digging or prying rewards planning and tools.":"Its food is easy to take, so cleverness pays little.",{press:"extractive"});
 const unst=["iceage","drought","seasonal","whiplash","floods","impact","longseasons","extinction"].some(P);
 I("An unstable world",unst,unst?"Its world keeps changing, favouring flexible behaviour over fixed instincts (variability selection).":"Its world is stable, so instincts work well enough.",{press:"whiplash"});
 const rich=Dg.tr!=="herb"||/frugivore/.test(c.diet);
 I("An energy surplus",rich&&(c.endo||c.mind==="sapient"),rich?(c.endo?"Rich food and a steady body temperature can fuel an expensive brain.":"Its food is rich, but a cold-blooded body struggles to run a big brain steadily."):"Leaves and grass give little energy per hour, leaving little to spare for a brain.",{diet:"omnivore"});
 I("Something to build with",mq>=2,mq>=2?`It has ${mn}, enough to shape objects.`:mq===1?`It has only ${String(mn).replace(/^only /,"")}: possible, but clumsy.`:"It has nothing that can grip and shape objects.",{trait:(L.hand&&a.limbs>0&&a.vert?"hands":a.grp==="Birds"?"beakhand":/cetacean|pinniped/.test(S.anc)?"fanfingers":a.grp==="Mammals"?"liptendrils":a.limbs===0?"prehtail":"hands")});
 I("Time to learn",life!=null&&life>=12||has("longchild"),life!=null?`It lives about ${sig(life,2)} years${mat!=null?` and is grown up at about ${mat<1.5?Math.max(1,Math.round(mat*12))+(Math.round(mat*12)<2?" month":" months"):sig(mat,2)}`:""}. ${life>=12?"That leaves time to learn and to teach.":"That is too short to accumulate much learning."}`:"Its lifespan is unknown.",{press:"sapiencepush"});
 I("A body that allows a big brain",!fly&&c.loco!=="sessile",fly?"Flight puts a heavy price on every gram of brain.":c.loco==="sessile"?"A rooted animal has little need of a brain; sea squirts digest most of theirs.":"Nothing in its body plan stops the brain growing.",null);
 const nOK=ing.filter(x=>x.ok).length,sapV=c.mind==="sapient"?(nOK>=6?"Sapience fits this lineage well.":nOK>=4?"Sapience is possible here, though some ingredients are missing.":"Sapience here is a long shot: most of the usual ingredients are absent."):(nOK>=6?"All the ingredients are present. Set its mind to sapient and it is a strong candidate.":nOK>=4?"It has several ingredients; a few more pressures could tip it over.":"It is unlikely to become intelligent without big changes.");
 const sap={ing,n:nOK,v:sapV,note:"There is no 'sapience organ'. Intelligence builds up when social life, hard-to-get food and a changing world all reward thinking, and there is enough energy to pay for it. Past a threshold, culture accumulates faster than genes change."};
 /* --- mind --- */
 const comm=sk==="sound"?"songs, clicks or calls, possibly whole 'sound-pictures' sent from one mind to another":has("chromato")?"rippling skin colour and pattern, as cuttlefish signal":sk==="smell"||sk==="chemical"?"scent and chemical signals, slow but information-rich":sk==="electric"?"pulses of electricity":sk==="vibration"?"drumming and vibration":has("language")?"spoken language and gesture":"gesture, posture and calls";
 const mind={brain:B,sense:SM,sk,comm,
  extra:[c.mind==="sapient"?`Its language would most naturally use ${comm}.`:`It communicates through ${comm}.`,
   /cetacean|pinniped/.test(S.anc)?"It sleeps one brain hemisphere at a time, so it is never fully 'off'; long tasks could carry on through sleep.":null,
   hive?"Much of its thinking happens across the colony: decisions emerge from many simple interactions, like a honeybee swarm voting on a new home.":null,
   L.brain==="distributed"?"Its arms think for themselves: a sapient mind might experience itself as a chorus rather than one voice.":null,
   has("symbiontmind")?"A symbiont shapes its moods and choices, so some of its 'personality' belongs to another species.":null,
   life!=null&&life<5&&c.mind!=="animal"?"A short life means each individual has little time to learn; knowledge must be inborn or passed on very fast.":null,
   life!=null&&life>80?"Very long lives favour patience, deep memory and slow decisions.":null,
   has("nocturnal")||c.light<.1?"Its world is dark, so sight plays a small part in how it imagines things.":null].filter(Boolean)};
 /* --- technology --- */
 const tech=[];const N=(k,v,why)=>tech.push({k,v,why});
 const precise=mq>=3;
 N("Energy and heat",
  W?"No fire. Energy comes from muscle and currents, then from biology: bred electric fish as living batteries, the chemical energy of hot vents, and sunlight focused into air trapped under domes.":
  P("nofire")?"Fire never caught on here, so energy comes from muscle, wind, flowing water and fermentation.":
  c.loco==="sessile"?"A rooted species cannot gather fuel; its 'technology' would be what it grows around itself.":
  po2<.16?`With oxygen equal to only ${sig(po2*100,2)}% of sea-level air, open fires barely burn. Energy comes from muscle, wind, water and fermentation, and metal smelting is very hard.`:
  fireEasy?"Fire is almost too easy: even damp wood burns and wildfires are frequent. Firekeeping is simple, but settlements burn constantly, and furnaces reach smelting heat with little effort.":
  wet?"Fire is possible but hard to keep alight in constant rain. It would arrive late, from dry-season refuges or volcanic sources, and be precious.":
  "Fire, first captured from wildfires, then made by friction or by striking flint on pyrite. Cooking unlocks more energy from food and frees time for other things.",
  W?"Water quenches fire.":po2<.16?"Fire needs about 16% oxygen.":"Its world has the oxygen and dry fuel that fire needs.");
 N("Tools and cutting",
  hive?"Tools are made by many bodies at once: ants link their bodies into bridges, and leafcutters' jaws are blades.":
  W?"Shark teeth, shell edges, stingray spines and volcanic glass from undersea eruptions.":
  mk==="claws"?"Its own claws do most of the cutting; tools extend its reach as levers and hammers.":
  precise?"Knapped stone first (an obsidian flake is sharper than a steel scalpel), then metal.":
  "Tools held in the mouth or beak: short handles and few edges that could cut the user. New Caledonian crows' hooked twigs are the model.",
  `It works with ${mn}.`);
 N("Containers",
  hive?"Chambers of wax, paper or mud secreted by the colony itself (wasps make paper; termites build mud towers).":
  W?"Shells, sponges, fish swim bladders and woven kelp nets.":
  fly?"Light woven baskets: every carried gram costs a flier energy.":
  fireOK?"Baskets, gourds, hides and bark at first, then fired pottery (600 to 900 °C).":"Baskets, gourds, hides and bark.",
  fireOK&&!W?"Pottery needs fire.":"Without fire, containers must be grown, woven or found.");
 N("Cord and fabric",
  S.anc==="spider"?"Silk, which for its weight is stronger than steel.":
  S.anc==="ant"?"Larval silk, as weaver ants use to sew leaves.":
  W?"Kelp fibres and 'sea silk' from mussel byssus threads, once woven into cloth in the ancient Mediterranean.":
  precise?"Plant fibres twisted into string, as humans did at least 50,000 years ago.":
  "Knots tied with the mouth or beak, as weaverbirds do.","String is one of the most important inventions; it makes nets, traps, clothes and boats.");
 N("Building",
  [c.loco==="burrower"||S.biome==="cave"?"Tunnel networks and carved chambers.":
   W?"Grown architecture: coral and shell gardened into shape over decades, anchored with kelp.":
   hive?"Mounds with built-in air conditioning, like termite mounds that hold a steady temperature.":
   fly?"Cliff colonies and woven treetop structures.":
   fireOK?"Timber, mud brick (which needs no fire), stone, and later fired brick and lime mortar.":"Timber, mud brick and stone.",
   c.g>=1.6?`At ${c.g} g, tall buildings are costly: expect low, wide architecture.`:c.g<=.6?`At ${c.g} g, tall slender towers are easy.`:""].filter(Boolean).join(" "),"Materials and gravity decide its architecture.");
 N("Food production",
  hive?"Fungus gardens, as leafcutter ants and their ancestors have kept for tens of millions of years.":
  W?"Fish ranching and kelp farming.":
  c.diet==="myrmecophage"?"Insect farming: tending termite and ant colonies.":
  Dg.tr==="carn"?"Herding its prey animals, as people herd reindeer.":
  "Plant farming: selecting, sowing and protecting seeds and tubers.",`It eats ${Dg.n.toLowerCase()}.`);
 N("Records and memory",`${SM.rec}. ${life!=null&&life>60?"With long lives, memory-keepers can hold centuries of knowledge.":""}`.trim(),`It perceives the world mainly through ${SM.n.toLowerCase()}.`);
 N("Long-distance messages",
  sk==="sound"&&W?"Low sounds sent through the SOFAR channel, a layer of the ocean that carries sound across whole ocean basins.":
  sk==="sound"?"Drums, horns and relayed calls.":sk==="smell"||sk==="chemical"?"Couriers carrying scent packets, slow but rich in meaning.":sk==="vibration"?"Drumming through the ground and along stretched lines, like a spider's web telegraph.":sk==="electric"?"Electric pulses along conductive cables, once it has them.":
  "Smoke, mirrors and signal towers, then electric telegraphs if it can make wire.","");
 N("Metals and industry",
  W?"Slow, cold routes only: hammering native copper, electroplating with living batteries, and minerals from hot vents.":
  hive?"Mostly secreted materials: silk, wax, paper and cement.":
  !fireOK?"Without fire, only native metals (gold, copper, meteoric iron) can be cold-hammered.":
  "Copper (melts at 1,085 °C), then bronze, then iron (worked in charcoal furnaces at about 1,200 °C).",fireOK?"Industry follows fire.":"Without fire, there is no easy road to metal.");
 N("Medicine",sk==="smell"?"Diagnosing illness by smell, as dogs can sniff out some cancers and infections.":hive?"Antibiotics from symbiotic bacteria, as leafcutter ants grow on their bodies.":"Medicinal plants and minerals; even chimpanzees chew bitter plants when they have parasites.","");
 /* rocket equation, assuming the planet has Earth's density so its radius scales with gravity */
 const vesc=11.2*c.g,dv=7.9*c.g+1.5*Math.sqrt(c.atm)*Math.max(.6,c.g),ratio=Math.exp(dv/4.4);
 const rocket={dv,ratio,text:`${W?"First it would have to carry water to land, a 'reverse spacesuit', and launch from islands or floating platforms. ":""}Reaching orbit at ${c.g} g needs about ${sig(dv,2)} km/s of speed change${c.g===1?"":" (Earth needs about 9.4)"}. With the best chemical rockets, each tonne that reaches orbit needs about ${sig(ratio-1,2)} tonnes of fuel${ratio>40?": at this gravity, chemical rockets may never reach orbit":ratio<4?", which makes spaceflight easy":""}.${S.star==="M"?" Its dim red star makes solar power weak, but flares are a hazard in space.":""} (Assumes a planet of Earth's density, whose radius grows with its gravity.)`};
 const bottle=[W&&"No fire underwater",!W&&po2<.16&&"Fire barely burns in thin oxygen",P("nofire")&&"Fire never caught on",mq<2&&`Only ${String(mn).replace(/^only /,"")} to build with`,fly&&"Flight limits brain weight",life!=null&&life<10&&"Short lives limit learning",c.social==="solitary"&&"A solitary life limits cooperation",ratio>40&&"Gravity makes spaceflight close to impossible"].filter(Boolean);
 /* --- society --- */
 const soc=[];const Q=(k,v)=>soc.push({k,v});
 Q("Structure",{solitary:"Individuals keep their own territories. Society is a web of agreements between neighbours, and cities would be rare; space is negotiated by scent, sound or sign.",pair:"Bonded pairs and their families form the basic unit; clans of related families cooperate.",group:"Bands that can grow into tribes and states. Rank, alliances and reputation matter.",eusocial:"Colony-states, where most individuals never breed. Politics happen between colonies, and a 'person' might be the colony itself."}[c.social]);
 const yy=(sp.phys.find(p=>p.k==="Young per year")||{}).v;Q("Raising young",`${cap(a.repro)}${yy?`; about ${yy} young a year`:""}. ${has("longchild")||c.mind==="sapient"?"Childhood is long, so teaching, schooling and elders matter.":"Young grow up fast and learn little from parents."}`);
 Q("Food and wealth",W?"Wealth is access to rich waters and migration routes, which cannot be fenced.":Dg.tr==="carn"?"Hunting brings status; meat would be shared under strict rules, as in human hunter-gatherer bands.":/grazer|browser|herbivore/.test(c.diet)?"Wealth is grazing land and water, so borders and feuds over pasture matter.":"Wealth is good foraging ground and stored food.");
 Q("Borders",W||fly?"Its world is three-dimensional, so borders are fluid and hard to defend; territory might be defined by depth, height or route rather than area.":c.social==="solitary"?"Firm territories, marked and patrolled.":"Shared group ranges, defended at the edges.");
 Q("Conflict",Dg.tr==="carn"?"Predator instincts favour ambush, patience and sudden decisive strikes over pitched battle.":has("armor")||has("shell")||has("osteoderms")?"An armoured heritage favours defence, fortification and endurance.":has("venom")||has("toxins")||has("warning")?"A venomous heritage favours deterrence: displays that warn before anyone is hurt.":"A prey heritage favours vigilance, group defence and escape over attack.");
 Q("Pace of life",life!=null?(life<10?"Lives are short, so everything is urgent: little time for long projects, and great value placed on the present.":life>100?"Lives are very long, so plans span centuries and change comes slowly.":"Lives long enough for several generations to overlap and pass knowledge on."):"Unknown.");
 Q("Art",SM.art+".");
 Q("Rest",/cetacean|pinniped/.test(S.anc)?"Half the brain sleeps at a time, so it never fully rests or fully switches off.":has("torpor")?"It sleeps through hard seasons, so its society may pause for months each year.":has("nocturnal")?"Its day begins at dusk.":"It sleeps through the night, as we do.");
 /* --- descendants --- */
 const fut=[];const base=Object.assign({},S,{time:Math.min(300,S.time*2)});
 const forks=[];
 if(!W){forks.push(["The giants","lost its predators and grew to great size","giant",{press:[...S.press.filter(p=>p!=="extinction"),"nopred"]}]);
  if(c.loco!=="flier")forks.push(["The island dwarfs","reached a remote island and shrank","dwarf",{biome:"island",press:[...S.press,"islandP"]}]);
  forks.push(["Into the dark","retreated into caves","cave",{biome:"cave",press:[...S.press,"cavesP"]}]);
  if(a.limbs>0&&c.loco!=="swimmer")forks.push(["Back to the water","returned to the water","sea",{biome:"coast",loco:"swimmer"}]);
  if(c.loco!=="climber"&&a.limbs>0)forks.push(["Into the trees","took to the forest canopy","canopy",{biome:"rainforest",loco:"climber"}])}
 else{forks.push(["The deep divers","went down into the abyss","abyssal",{biome:"deep",press:[...S.press,"crushdepth"]}]);
  forks.push(["The reef-builders","settled the reefs","reef",{biome:"reef",press:[...S.press,"mazes"]}]);
  if(a.limbs>0||a.plan==="cephalopod")forks.push(["The shore-walkers","crawled back onto land","shore",{biome:"coast",loco:"amphibious"}]);
  forks.push(["The ocean wanderers","took to the open ocean","ocean",{biome:"ocean",loco:"swimmer"}])}
 const h=PB.hash(sp.id);for(let i=0;i<3&&forks.length;i++){const k=(h>>(i*3))%forks.length,[n,how,adj,o]=forks.splice(k,1)[0];const S2=Object.assign({},base,o);
  try{const s2=PB.evolve(S2);if(!s2.common.toLowerCase().includes(adj))s2.common=adj+" "+lc(s2.common);const mine=new Set(sp.traits.map(t=>t.id)),neu=s2.derived.filter(t=>!mine.has(t.id)).slice(0,4).map(t=>T[t.id].n.toLowerCase());
   fut.push({n,S:S2,sp:s2,text:`After another ${S.time} million years, a population that ${how} became the ${lc(s2.common)} (${s2.sci}): ${PB.fmtMass(s2.mass)}, ${PB.fmtLen(s2.dim.m)} ${s2.dim.t}.${neu.length?` New features: ${list(neu)}.`:""}`})}catch(e){}}
 return{hist,sap,mind,tech,rocket,bottle,soc,fut}};

/* ---------- a richer reading of plain-language questions ---------- */
const AW2=[[/\b(humans?|homo sapiens|humanity|mankind|people)\b/,"human",["primate"]],[/\bhippo(potamus|potami|s)?\b/,"hippo",[]],[/\b(seals?|sea lions?|walrus(es)?|pinnipeds?)\b/,"pinniped",[]],[/\b(otters?|weasels?|badgers?|wolverines?|ferrets?|minks?|mustelids?)\b/,"mustelid",[]],[/\b(parrots?|macaws?|cockatoos?|keas?|kakapos?)\b/,"parrot",["corvid"]],[/\bpangolins?\b/,"pangolin",[]],[/\bmantis shrimps?\b/,"stomatopod",["beetle","crab"]],[/\b(sea anemones?|anemones?|corals?|jellyfish|jellies|cnidarians?|polyps?)\b/,"cnidarian",[]],[/\b(worms?|earthworms?|leeches|annelids?)\b/,"annelid",[]]];
const PW2=[[/\b(meteors?|asteroids?|impacts?|comets?)\b/,"impact"],[/\b(can'?t|cannot|unable to|never) move\b|\bimmobile\b|\bsessile\b|\brooted\b|stuck in (one )?place/,"sessileP"],[/\bcamouflag\w*/,"visualpred"],[/speciali[sz]\w* predators?|predators? (that|which) (only )?(hunts?|eats?) (only )?(it|them)/,"specialistpred"],[/speciali[sz]\w* (on|in) (one|a single) prey|only (eats?|hunts?) one|single prey/,"oneprey"],[/\bblood\b/,"bloodmeal"],[/\bradiation|radioactive\b/,"radiation"],[/\b(hothouse|greenhouse world)\b/,"hothouse"],[/\bsnowball\b/,"snowball"],[/\b(toxic air|toxic atmosphere|co2|carbon dioxide)\b/,"toxicair"],[/\b(high uv|ultraviolet|lots of (sun|sunlight)|intense (sun|sunlight)|strong sun)\b/,"highuv"],[/\b(mind.?control|zombie|toxoplasma|cordyceps|brain parasite)\w*/,"mindparasite"],[/\b(dries? (out|up)|dry season|pools dry)\b/,"dryout"],[/\b(deep sea|abyss\w*|crushing pressure|trench)\b/,"crushdepth"],[/\b(hydrothermal|vents?)\b/,"ventlife"],[/\b(acid(ic)? (water|ocean|sea)s?)\b/,"acidwater"],[/\b(murky|muddy) water\b/,"darkwater"],[/\b(kelp|reef maze|coral maze)\b/,"mazes"],[/\bsalt(y)?\b|\bbrine\b/,"saltwater"],[/\b(symbio\w*|partner species|mutualis\w*)\b/,"partner"],[/\b(politics|alliances?|deception)\b/,"politics"],[/\b(food (locked|hidden)|nuts?|crack(ing)? (shells?|nuts?))\b/,"extractive"],[/\b(climate (swings?|change|whiplash)|unstable climate)\b/,"whiplash"],[/\b(extreme heat|scorching|very hot|boiling)\b/,"heat"],[/\b(very cold|freezing|frozen|little heat|no heat)\b/,"iceage"],[/\bpelagic collapse|(fish|fisheries) collapse\b/,"pelagiccollapse"]];
const TW2=[[/\bscales?\b/,"keratinscales"],[/\bbrow ?ridges?\b/,"browridge"],[/\b(melanin|dark skin|dark pigment)\b/,"darkpigment"],[/\btrunks?\b/,"trunk"],[/\bregenerat\w*/,"regen"],[/\bsunscreen\b/,"sunscreen"],[/\bslime|mucus\b/,"mucus"],[/\btransparent|see-?through\b/,"transparency"],[/\bspit\w*/,"spitvenom"],[/\belectric\w*\b/,"electricorgan"],[/\b(ink|smoke screen)\b/,"inkcloud"],[/\btentacles?\b/,"liptendrils"],[/\bclon\w*/,"clonal"]];
const BW2=[[/\b(vents?|black smokers?|hydrothermal)\b/,"vents"],[/\b(ice moon|europa|enceladus|under the ice|subglacial)\b/,"subglacial"],[/\b(salt flats?|soda lakes?|salt lakes?)\b/,"saltflat"],[/\bmangroves?\b/,"mangrove"],[/\bcloud ?forests?\b/,"cloudforest"],[/\bswamp (planet|world|continent)\b/,"wetland"]];
const MW=[["wildman",/\b(wild ?m(a|e)n|woodwose|wodewose|wilder mann|green man of the woods)\b/],["sasquatch",/\b(sasquatch|big ?foot|yowie|almas|skunk ape)\b/],["thunderbird",/\b(thunder ?birds?|rocs?|roc bird|giant eagles?)\b/],["chimera",/\b(chimeras?|chimaeras?)\b/],["selkie",/\b(selkies?|seal ?folk|silkies)\b/],["wendigo",/\b(wendigos?|windigos?)\b/],["chupacabra",/\b(chupacabras?|goat ?suckers?)\b/],["zombie",/\b(zombies?|undead|walking dead|revenants?)\b/],["giantspider",/\b(giant spiders?|shelob|giant tarantulas?)\b/],["minotaur",/\b(minotaurs?|bull ?m(a|e)n)\b/],["dragon",/\bdragons?\b/],["wyvern",/\bwyverns?\b/],["seaserpent",/\bsea ?serpents?\b/],["kraken",/\bkrakens?\b/],["mermaid",/\b(mermaids?|mermen|merman|merfolk)\b/],["vampire",/\bvampires?\b/],["werewolf",/\b(werewol(f|ves)|lycanthrop\w*)\b/],["griffin",/\b(griffins?|gryphons?|griffons?)\b/],["centaur",/\bcentaurs?\b/],["harpy",/\bharp(y|ies)\b/],["unicorn",/\bunicorns?\b/],["basilisk",/\b(basilisks?|cockatrices?)\b/],["gorgon",/\b(gorgons?|medusa)\b/],["hydra",/\bhydras?\b/],["troll",/\btrolls?\b/],["orc",/\b(orcs?|orks?)\b/],["goblin",/\bgoblins?\b/],["elf",/\b(elf|elves|elven)\b/],["dwarf",/\bdwarves\b|\bdwarf (folk|race|people|miners?)\b/],["giant",/\bgiants\b|\bgiant (humans?|people)\b/],["cyclops",/\bcyclop(s|es|ean)\b/],["phoenix",/\bphoenix(es)?\b/],["fairy",/\b(fair(y|ies)|faer(y|ies)|pixies?|sprites?)\b/],["owlbear",/\bowl ?bears?\b/],["mimic",/\bmimics?\b/],["ooze",/\b(oozes?|slimes?|blobs?)\b/],["manticore",/\bmanticores?\b/],["yeti",/\b(yetis?|bigfoot|sasquatch)\b/]];
PB.parseDeep=function(text0){const sp=PB.fixSpelling?PB.fixSpelling(text0):{text:text0,fix:[]},manSize=/\b(size of (a |an )?(man|human|person|people|adult)|(man|human|person)[- ]?sized?)\b/i.test(sp.text),text=sp.text.replace(/\b(size of (a |an )?(man|human|person|people|adult)|(man|human|person)[- ]?sized?)\b/ig," ").replace(/\bhuman[- ]?(level|like|grade)\b/ig," "),R=PB.parse(text),q=" "+String(text||"").toLowerCase().replace(/[’']/g,"'")+" ";
 const out=Object.assign({},R,{myths:[],hybrid:null,assumed:[],fix:sp.fix,took:[]});
 const mating=/\b(mate[sd]?|mating|breed(s|ing)?|bred|cross(ed|es|bred|breed\w*)?|hybrids?|interbreed\w*|offspring|bab(y|ies)|have (kids|young|babies))\b/.test(q);
 if(mating){const found=[];PB.SPECIES.forEach(s=>{const m=q.match(s.re);if(m&&!found.some(f=>f.k===s.k))found.push({k:s.k,i:m.index})});found.sort((x,y)=>x.i-y.i);
  if(found.length>=2){out.hybrid=PB.hybrid(found[0].k,found[1].k);out.mode="hybrid"}}
 MW.forEach(([id,re])=>{if(re.test(q))out.myths.push(PB.MYTHS.find(m=>m.id===id))});out.myths=out.myths.filter(Boolean);
 if(R.mode!=="animal")return out;
 const S=R.S,read=R.read;S.block=[];S.wild=0;
 if(manSize){S.size="65";read.push({k:"Size",v:"65 kg",w:"size of a person"})}
 if(!read.some(x=>x.k==="Ancestor")&&!out.myths.length){const s=PB.SPECIES.find(s=>s.re.test(q));if(s){S.anc=s.look.a;read.unshift({k:"Ancestor",v:PB.ANC[s.look.a].n,w:q.match(s.re)[0].trim()})}}
 if(!read.some(x=>x.k==="Ancestor")&&!out.myths.length&&/\bmammals?\b/.test(q)&&!/(hunt|eat|prey|feed)\w* (on )?(small )?mammals?/.test(q)){S.anc="rodent";read.unshift({k:"Ancestor",v:PB.ANC.rodent.n+" (a small, unspecialised mammal)",w:"mammals"})}
 const anc0=read.find(x=>x.k==="Ancestor");
 for(const[re,id,refines]of AW2){const m=q.match(re);if(!m)continue;if(!anc0||refines.includes(S.anc)){S.anc=id;if(anc0){anc0.v=PB.ANC[id].n;anc0.w=m[0].trim()}else read.unshift({k:"Ancestor",v:PB.ANC[id].n,w:m[0].trim()});break}}
 for(const[re,id]of BW2){const m=q.match(re);if(m){S.biome=id;const h=read.find(x=>x.k==="Habitat");if(h){h.v=PB.BIO[id].n;h.w=m[0].trim()}else read.push({k:"Habitat",v:PB.BIO[id].n,w:m[0].trim()});break}}
 for(const[re,id]of PW2){const m=q.match(re);if(m&&!S.press.includes(id)&&PB.PRESS.some(p=>p.id===id)){if(id==="bloodmeal"&&out.myths.length===0&&!/drink|feed|suck|diet|eat/.test(q))continue;S.press.push(id);read.push({k:"Pressure",v:PB.PRESS.find(p=>p.id===id).n,w:m[0].trim()})}}
 if(S.press.includes("visualpred")&&!S.traits.includes("camo"))S.traits.push("camo");
 if(S.press.includes("sessileP"))S.loco="sessile";if(!read.some(x=>x.k==="Habitat")&&PB.ANC[S.anc].aquatic&&!PB.BIO[S.biome].aquatic)S.biome=S.anc==="cnidarian"?"reef":"ocean";if(S.press.includes("ventlife"))S.press=S.press.filter(p=>p!=="volcanic"),out.read=read.filter(x=>!(x.k==="Pressure"&&x.v===(PB.PRESS.find(p=>p.id==="volcanic")||{}).n));
 if(/swamp (planet|world|continent)/.test(q)){S.dt=6;S.atm=1.2}
 for(const[re,id]of TW2){const m=q.match(re);if(m&&!S.traits.includes(id)&&T[id]){if(id==="keratinscales"&&/scale (of|drawing|model)|to scale/.test(q))continue;if(id==="electricorgan"&&!/(water|sea|river|fish|eel|aquatic)/.test(q))continue;S.traits.push(id);read.push({k:"Trait",v:T[id].n,w:m[0].trim()})}}
 if(out.myths.length&&!read.some(x=>x.k==="Ancestor")){const r0=out.myths[0].routes[0];Object.assign(S,JSON.parse(JSON.stringify(r0.S)));read.push({k:"Myth",v:out.myths[0].n,w:out.myths[0].n.toLowerCase()})}
 const D=PB.DEFAULT,ks=new Set(read.map(x=>x.k));if(S.anc==="human"&&!ks.has("Mind"))S.mind="sapient";
 if(!ks.has("Ancestor")&&!ks.has("Myth"))out.assumed.push(["Ancestor",PB.ANC[S.anc].n]);
 if(!ks.has("Habitat")&&!ks.has("Myth"))out.assumed.push(["Habitat",PB.BIO[S.biome].n]);
 if(!ks.has("Time")&&!ks.has("Myth"))out.assumed.push(["Time",S.time+" million years"]);
 if(!ks.has("Mind")&&!ks.has("Myth"))out.assumed.push(["Mind",PB.MIND[S.mind]]);
if(/\b(flightless|grounded|cannot fly|can't fly|lost (its|their) wings)\b/.test(q)&&S.loco!=="flier"){S.loco="walker";read.push({k:"Movement",v:"Walking",w:"flightless"})}
 if(/\b(on|onto|to) (dry )?land\b/.test(q)&&PB.ANC[S.anc].aquatic&&!read.some(x=>x.k==="Habitat")){S.biome="coast";S.loco="walker";read.push({k:"Habitat",v:PB.BIO.coast.n,w:"on land"})}
 {const NW={five:5,six:6,seven:7,eight:8,ten:10,twelve:12},m=q.match(/\b(five|six|seven|eight|ten|twelve|\d+)[- ](?:\w+ ){0,2}(limb(?:s|ed)?|leg(?:s|ged)?|arm(?:s|ed)?)\b/);if(m&&PB.ANC[S.anc].vert&&S.anc!=="alien6"&&S.plan!=="centauroid"){const n=NW[m[1]]||+m[1],x=Math.round((n-(/^arm/.test(m[2])?2:4))/2);if(x>0){S.sh=Object.assign({},S.sh,{limbN:Math.min(x,4)});read.push({k:"Body plan",v:Math.min(x,4)+" extra pair"+(x>1?"s":"")+" of limbs",w:m[0].trim()})}}}
out.took=PB.applyVague?PB.applyVague(S,read,text,{anc:ks.has("Ancestor")}):[];out.hits=(out.hits||0)+out.took.filter(t=>t.used).length;
 if(!ks.has("Star")&&S.star===D.star)out.assumed.push(["Star","Sun-like"]);
 if(!ks.has("Gravity")&&+S.g===1)out.assumed.push(["Gravity","1 g (Earth)"]);
 return out};
})();
