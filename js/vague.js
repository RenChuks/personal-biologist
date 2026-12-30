/* Vague words, slang and typos: turn them into something the machine can act on, and say what was assumed */
window.PB=window.PB||{};
(function(){
const PB=window.PB;

/* ---------- 1. spelling ---------- */
let VOC=null;
const vocab=()=>{if(VOC)return VOC;const w=new Set();
 const add=s=>String(s).toLowerCase().split(/[^a-z]+/).forEach(x=>{if(x.length>3)w.add(x)});
 Object.values(PB.ANC||{}).forEach(a=>{add(a.n);add(a.noun||"");add(a.desc||"")});
 Object.values(PB.BIO||{}).forEach(b=>add(b.n));
 Object.values(PB.TRAITS||{}).forEach(t=>{add(t.n);(t.ex||[]).forEach(add)});
 (PB.SPECIES||[]).forEach(s=>add(s.n));
 (PB.MYTHS||[]).forEach(m=>add(m.n));
 Object.values(PB.DIET||{}).forEach(d=>add(d.n));
 `dragon wyvern mermaid vampire werewolf griffin unicorn centaur kraken basilisk phoenix
  gravity oxygen atmosphere pressure predator predators prey venom armour armor wings winged
  carnivore herbivore omnivore nocturnal intelligent sapient humanoid upright bipedal
  desert tundra jungle rainforest savanna mountain ocean island cave swamp wetland volcano volcanic
  evolve evolution creature animal monster beast island planet moon star dwarf giant
  camouflage echolocation regeneration bioluminescent hibernate parasite symbiosis
  scary terrifying monstrous beautiful elegant graceful hideous grotesque
  massive enormous gigantic colossal titanic miniature tiny strong powerful muscular
  stealthy invisible immortal poisonous venomous electric lightning telepathy psychic
  prehistoric dinosaur mammoth neanderthal human person people something anything everything someone
  climb crawl swim walk run jump dig bite chew hunt chase catch kill feed drink breathe breath
  glow shine grow live survive sleep hide fight defend attack escape travel migrate build nest
  wants need look looks sounds seems able unable maybe perhaps really quite pretty rather almost
  monster monsters creature creatures beast beasts animal animals thing things body bodies
  friend family people person child children teacher student game table story world worlds
  describe design create imagine suppose explain compare change turn become instead without
  believable realistic possible impossible likely unlikely strange normal usual common rare
  eyes ears teeth tooth claws fangs tail tails wings wing legs arms hands feet skin fur scales
  blood bone bones muscle muscles brain heart lungs stomach guts skull spine ribs
  night day dark light cold heat warm hot wet dry deep high low fast slow strong weak big small
  mated mate mates breed breeds bred cross crossed child young babies eggs`.split(/\s+/).forEach(x=>{if(x.length>3)w.add(x)});
 VOC=[...w];return VOC};
const dist=(a,b,max)=>{if(Math.abs(a.length-b.length)>max)return max+1;let prev=[...Array(b.length+1).keys()];
 for(let i=1;i<=a.length;i++){const cur=[i];let best=i;
  for(let j=1;j<=b.length;j++){const v=a[i-1]===b[j-1]?prev[j-1]:1+Math.min(prev[j-1],prev[j],cur[j-1]);cur[j]=v;if(v<best)best=v}
  if(best>max)return max+1;prev=cur}
 return prev[b.length]};
/* fix obvious misspellings of words the lab knows */
const STOP=new Set("predatory predation flightless grounded winged mammal mammals canary demon devil limbed the and for are but not you all any can had her was one our out day get has him his how man new now old see two way who boy did its let put say she too use that with have this will your from they know want been good much some time very when come here just like long make many over such take than them well were what their there about would could other into only cute live life love call first find give hand high keep last line little most name need next open part play right same seem show side small sound still sure talk team tell thing think those three under water where which while work year young does doing done else even ever every feel full game goes gone half head hear help hold home hope hour idea kind land late less look lose made main mean mind miss move must near once real said says seen self sell send sent sign site size sort stay step stop thus told took tree true turn upon used user very view ways week went whom wide wife wild wish word yeah".split(/\s+/));
PB.fixSpelling=text=>{const V=vocab(),fix=[];
 const stems=l=>{const o=[l,l.replace(/(ies)$/,"y"),l.replace(/(es|s)$/,""),l.replace(/es$/,"e"),l.replace(/(ed|ing)$/,""),l.replace(/(ed|ing)$/,"e"),l.replace(/(ly|er|est)$/,""),l.replace(/([a-z])\1(ed|ing)$/,"$1")];return o};
 const known=l=>stems(l).some(x=>x.length>2&&(V.includes(x)||STOP.has(x)));
 const out=String(text||"").replace(/[A-Za-z]{6,}/g,w=>{const l=w.toLowerCase();
  if(known(l))return w;
  const max=l.length>6?2:1;let best=null,bd=max+1;
  for(const v of V){if(Math.abs(v.length-l.length)>max)continue;const d=dist(l,v,max);if(d<bd){bd=d;best=v;if(d===1)break}}
  if(!best||bd>max)return w;fix.push([w,best]);return best});
 return{text:out,fix}};

/* ---------- 2. vague words ---------- */
/* each: what they wrote, what the lab takes it to mean, and the settings it uses */
const V=(re,say,o)=>Object.assign({re:new RegExp(re,"i"),say},o);
const VAGUE=PB.VAGUE=[
 V("\\b(huge|massive|enormous|gigantic|colossal|titanic|giant|humongous|gargantuan|kaiju|big as a (house|bus|building))\\b","as big as its body can get away with",{traits:["giant"],sh:{size:3}}),
 V("\\b(tiny|minuscule|miniature|teensy|itty|pocket[- ]siz\\w*|micro|thumb[- ]siz\\w*)\\b","shrunk to the smallest size that still works",{traits:["dwarf"],sh:{size:.3}}),
 V("\\b(demons?|devils?|fiends?|hellspawn)\\b","the horned, winged figure of European art, which borrows its horns from goats and its wings from bats",{S:{anc:"bat",size:"40"},traits:["horns","needleteeth","digiclaws","nocturnal"],sh:{size:3,dark:-12}}),
 V("\\b(scary|terrifying|horrifying|nightmar\\w*|monstrous|grotesque|hideous|frightening|creepy|ghastly|fearsome)\\b","pushed toward the monstrous: teeth, armour and a predator's face",{traits:["needleteeth","armor","forwardeyes"],sh:{teeth:1.8,eyes:1.3}}),
 V("\\b(eldritch|lovecraft\\w*|cosmic horror|unspeakable|otherworldly)\\b","an unfamiliar body plan, not a mammal wearing a mask",{S:{anc:"alien6",wild:2}}),
 V("\\b(beautiful|gorgeous|stunning|elegant|graceful|majestic|regal|lovely|pretty)\\b","pushed toward display: colour, symmetry and long clean lines",{traits:["brightcolor","structcolor","gracile"],sh:{asym:0}}),
 V("\\b(cute|adorable|precious|sweet looking)\\b","big eyes, short face, small body: the shape young animals have",{traits:["neoteny","dwarf"],sh:{eyes:1.5,head:.85}}),
 V("\\b(cool|awesome|badass|epic|sick|dope|rad|amazing)\\b","nothing about a body, so the lab left the biology alone and leaned on display",{traits:["crest","brightcolor"]}),
 V("\\b(weird|strange|bizarre|freaky|unnatural|surreal)\\b","more chance in the evolution: rare inventions and odd side effects",{S:{wild:2}}),
 V("\\b(strong|powerful|buff|jacked|muscular|beefy|swole|brawny|mighty)\\b","heavy muscle and thick bone, at the cost of speed and food",{traits:["robust"],sh:{bulk:1.3,thick:1.3}}),
 V("\\b(fast|quick|speedy|swift|rapid|zoom\\w*|fleet|sprinter)\\b","a runner's build: long light legs, deep chest",{traits:["longlegs","gracile"],S:{loco:"cursorial"}}),
 V("\\b(tanky|armou?red|bulletproof|indestructible|tough|armour plated|unbreakable)\\b","plates and hide instead of speed",{traits:["armor","osteoderms","thickhide"]}),
 V("\\b(stealth\\w*|sneaky|ninja|assassin|ambush|invisible|unseen)\\b","hiding rather than fighting: camouflage, night eyes and quiet feet",{traits:["camo","nighteyes","nocturnal"]}),
 V("\\b(deadly|lethal|killer|vicious|savage|brutal|apex|ferocious)\\b","a hunter at the top of its food web",{S:{diet:"hypercarnivore"},traits:["carnassials","packhunt"]}),
 V("\\b(poisonous|venomous|toxic|poison|toxin)\\b","venom, which is injected, or poison, which is in the flesh",{traits:["venom","toxins"]}),
 V("\\b(immortal|undying|ageless|eternal|never (dies|ages)|lives forever)\\b","the closest real biology: constant repair, as in hydra and some jellyfish. Nothing is truly immortal",{traits:["regen","antioxidant","cancerres"]}),
 V("\\b(smart|clever|genius|intelligent|sentient|sapient|wise|brainy|thinking)\\b","a mind: a big brain, a long childhood and something to teach",{S:{mind:"sapient"},traits:["bigbrain","longchild"]}),
 V("\\b(magic\\w*|supernatural|enchanted|mystical|spell)\\b","magic is not on the menu, so the lab looks for a real mechanism that does the same job",{}),
 V("\\b(fire[- ]?breath\\w*|breathes? fire|flame\\w*|fiery|pyro\\w*)\\b","the nearest real thing: a chemical spray, as the bombardier beetle fires at 100 °C",{traits:["bombardier"]}),
 V("\\b(electric\\w*|lightning|shock\\w*|taser)\\b","an electric organ, as in the electric eel at up to 860 volts",{traits:["electricorgan","electro"]}),
 V("\\b(ice|icy|frost\\w*|freezing|cryo\\w*|snow\\w*)\\b","a body built for cold: antifreeze blood, thick coat, short limbs",{traits:["antifreeze","thickcoat","shortlimbs"],S:{biome:"ice"}}),
 V("\\b(psychic|telepath\\w*|mind reading|mind control)\\b","no animal reads minds. The nearest real senses are electric fields and ultrasound",{traits:["electro","echolocation"]}),
 V("\\b(shape ?shift\\w*|morph\\w*|changeling|transform\\w*)\\b","colour and texture change, as in octopus skin. No animal changes its skeleton",{traits:["chromato","mimicry"]}),
 V("\\b(robot\\w*|cyborg|mechanical|machine|android|metal body)\\b","this lab only grows bodies out of cells, so the metal has to become bone, shell or mineral armour",{traits:["mineralarmor"]}),
 V("\\b(alien|extraterrestrial|xeno\\w*|from another planet|not from earth)\\b","a body that did not start from an Earth lineage",{S:{anc:"alien6"}}),
 V("\\b(god\\w*|divine|omnipotent|almighty)\\b","no body is unlimited. The lab shows how far one can be pushed before something gives",{}),
 V("\\b(hairy|furry|shaggy|fluffy|woolly|wooly)\\b","a thick coat",{traits:["thickcoat"]}),
 V("\\b(hairless|bald|naked skin|no fur)\\b","bare skin that sweats",{traits:["bareskin"]}),
 V("\\b(glow\\w*|neon|luminous|glow in the dark)\\b","light made by the body itself",{traits:["glow"]}),
 V("\\b(colou?rful|rainbow|iridescent|shiny|shimmer\\w*|metallic sheen)\\b","colour from structure, as in a beetle's shell or a hummingbird's throat",{traits:["structcolor","brightcolor"]}),
 V("\\b(shadow\\w*|pitch black|void|inky|dark creature)\\b","black pigment and a life at night",{traits:["darkpigment","nocturnal"]}),
 V("\\b(albino|ghostly|pale|colou?rless|white as bone)\\b","no pigment, which is common in caves and the deep sea",{traits:["depigment"]}),
 V("\\b(blind|eyeless|no eyes|sightless)\\b","eyes reduced or gone, with another sense taking over",{traits:["eyeloss","whiskers"]}),
 V("\\b(many eyes|all[- ]seeing|hundred eyes|lots of eyes)\\b","more eyes than two",{sh:{eyeN:6}}),
 V("\\b(tentacl\\w*|many arms|eight arms|octopus[- ]like)\\b","arms without bones, as a cephalopod has",{S:{anc:"cephalopod"}}),
 V("\\b(horned|antler\\w*|horns?)\\b","horns, which are head-to-head weapons and signals",{traits:["horns"]}),
 V("\\b(spiky|spiny|thorny|bristl\\w*|needles all over)\\b","quills",{traits:["quills"]}),
 V("\\b(scaly|scales|reptilian skin)\\b","keratin scales",{traits:["keratinscales"]}),
 V("\\b(slimy|slippery|mucus|gooey)\\b","a slime coat",{traits:["mucus"]}),
 V("\\b(long[- ]neck\\w*|giraffe[- ]like neck)\\b","a long neck, which has to be paid for with blood pressure",{traits:["longneck"],sh:{neck:1.6}}),
 V("\\b(fat|chonky|blubbery|rotund|obese)\\b","fat stores and blubber",{traits:["blubber","fatstore"],sh:{bulk:1.3}}),
 V("\\b(skinny|lanky|gaunt|slender|lean)\\b","a light, slender build",{traits:["gracile"],sh:{bulk:.8}}),
 V("\\b(prehistoric|primeval|ancient|jurassic|dinosaur[- ]like|primordial)\\b","deep time: a hundred million years of change, not an ancient-looking body",{S:{time:100}}),
 V("\\b(far future|post[- ]human|millions of years from now|future earth)\\b","fifty million years from now",{S:{time:50}}),
 V("\\b(hell\\w*|lava|volcano\\w*|brimstone|molten)\\b","volcanic ground: heat, acid and bare rock",{S:{biome:"volcanic"}}),
 V("\\b(arctic|polar|frozen waste|permafrost)\\b","ice",{S:{biome:"ice"}}),
 V("\\b(scorching|blazing|baking|arid|sun[- ]baked)\\b","desert",{S:{biome:"desert"}}),
 V("\\b(swamp\\w*|marsh\\w*|bog|mire|fen)\\b","wetland",{S:{biome:"wetland"}}),
 V("\\b(abyss\\w*|deep sea|trench|midnight zone|bottom of the ocean)\\b","the deep sea: cold, black and under crushing pressure",{S:{biome:"deep"}}),
 V("\\b(outer space|vacuum|zero gravity|in orbit|spacefaring)\\b","nothing with cells lives in vacuum awake. The nearest real thing is a tardigrade dried out and shut down",{traits:["anhydrobiosis","radiotol"],S:{g:.1}}),
 V("\\b(underground|subterranean|tunnel\\w*|burrow\\w*|under the ground)\\b","life below ground",{S:{biome:"cave",loco:"burrower"}}),
 V("\\b(city|cities|urban|town|street)\\b","a life among people",{traits:["urbanadapt","nocturnal"]}),
 V("\\b(pet|domesticat\\w*|tame|farm animal)\\b","the tameness syndrome that comes with domestication",{traits:["domestic"]}),
 V("\\b(pack|herd|flock|social|group living|tribe)\\b","group life",{S:{social:"group"}}),
 V("\\b(lone|loner|solitary|lives alone)\\b","a solitary life",{S:{social:"solitary"}}),
 V("\\b(swarm|hive|colony|colonial|hive mind)\\b","a colony with castes, as in ants, bees and naked mole-rats",{traits:["castes"],S:{social:"eusocial"}}),
 V("\\b(nocturnal|night[- ]?time|in the dark|at night)\\b","active at night",{traits:["nocturnal","nighteyes"]}),
 V("\\b(talk\\w*|speech|speaking|language|conversation)\\b","language, which needs a brain and a throat built for it",{traits:["language","bigbrain"],S:{mind:"sapient"}}),
 V("\\b(tool\\w*|builder|crafts\\w*|makes things)\\b","tool use and built shelters",{traits:["tooluse","nests","hands"]}),
 V("\\b(parasit\\w*|leech\\w*|bloodsuck\\w*)\\b","living off another animal",{traits:["hematophagy"]}),
 V("\\b(undead|zombie|revenant|risen)\\b","nothing dead walks. The nearest real thing is a parasite that drives a living body",{traits:["symbiontmind"]}),
 V("\\b(hybrid|crossbreed|mix of|half.{0,8}half)\\b","a cross between two animals, which the chamber judges by how far apart they are",{}),
 V("\\b(perfect|ultimate|best possible|supreme|optimal)\\b","no body is best at everything. Every gain here is paid for somewhere else",{}),
 V("\\b(realistic|grounded|plausible|believable|scientific\\w*)\\b","the lab works this way already: every claim is checked against a limit",{})
];

/* what vague words are in this text, and what each was taken to mean */
PB.vague=text=>{const q=" "+String(text||"").toLowerCase()+" ",out=[];
 for(const v of VAGUE){const m=q.match(v.re);if(m)out.push({w:m[0].trim(),say:v.say,S:v.S,traits:v.traits,sh:v.sh})}
 return out};

/* apply them to a parse, without overriding anything the words said plainly */
PB.applyVague=(S,read,text,hard)=>{const taken=[],set=new Set((read||[]).map(r=>r.k));
 for(const v of PB.vague(text)){let used=false;
  if(v.S)for(const[k,val]of Object.entries(v.S)){
   const key={anc:"Ancestor",biome:"Habitat",loco:"Movement",diet:"Diet",mind:"Mind",social:"Group life",time:"Time",g:"Gravity"}[k];
   if(key&&set.has(key))continue;
   if(k==="anc"&&(hard&&hard.anc))continue;
   S[k]=val;used=true;if(key)set.add(key)}
  if(v.traits)for(const id of v.traits){if((PB.TRAITS||{})[id]&&!S.traits.includes(id)){S.traits.push(id);used=true}}
  if(v.sh){S.sh=Object.assign({},S.sh);for(const[k,val]of Object.entries(v.sh))if(PB.DIAL[k]&&S.sh[k]==null){S.sh[k]=val;used=true}}
  taken.push({w:v.w,say:v.say,used})}
 if(S.sh&&PB.cleanSh)S.sh=PB.cleanSh(S.sh);
 return taken};
})();
