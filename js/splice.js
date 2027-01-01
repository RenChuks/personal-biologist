/* The splicing chamber: real species as stock, real laboratory edits as modules, parts added and taken away */
window.PB=window.PB||{};
(function(){
const PB=window.PB,clone=x=>JSON.parse(JSON.stringify(x));

/* ---------- stock: every real species the lab holds, in shelves ---------- */
const SHELF=[
 ["People and apes",["human","neanderthal","chimp","bonobo","gorilla","orangutan","baboon","gelada","macaque"]],
 ["Cats",["lion","tiger","leopard","jaguar","snowleopard","puma","cheetah","lynx","bobcat","serval","cat","wildcat","leopardcat"]],
 ["Dogs and bears",["wolf","dog","coyote","jackal","fox","pampasfox","polar","brownbear","blackbear"]],
 ["Hoofed animals",["horse","donkey","zebra","rhino","camel","bactrian","llama","cow","bison","yak","sheep","goat","reddeer","sika","giraffe","pig","boar"]],
 ["Elephants and kin",["afele","asele","mammoth"]],
 ["Whales and dolphins",["dolphin","orca","fkw","narwhal","beluga","bluewhale","finwhale"]],
 ["Small mammals",["mouse","rat","rabbit","hare","kangaroo","platypus"]],
 ["Birds",["chicken","pheasant","turkey","guineafowl","duck","goose","swan","peregrine","gyrfalcon","eagle","owl","crow","hoodedcrow","canary","goldfinch","bluemacaw","scarletmacaw"]],
 ["Lizards and the tuatara",["komodo","marineiguana","landiguana","anole","chameleon","beardeddragon","skink","gecko","slowworm","tuatara"]],
 ["Snakes, turtles, crocodiles and a dinosaur",["trex","crocodile","siamcroc","alligator","cornsnake","kingsnake","python","cobra","greenturtle","loggerhead"]],
 ["Amphibians and fish",["axolotl","tigersal","frog","salmon","trout","goldfish","carp","sturgeon","paddlefish","blacktip","ausblacktip","hammerhead"]],
 ["Without backbones",["octopus","spider","bee","ant"]]
];
PB.SHELF=SHELF;
PB.SPSCI={"komodo":"Varanus komodoensis","anole":"Anolis carolinensis","beardeddragon":"Pogona vitticeps","chameleon":"Chamaeleo calyptratus","skink":"Tiliqua scincoides","slowworm":"Anguis fragilis","tuatara":"Sphenodon punctatus","human":"Homo sapiens","neanderthal":"Homo neanderthalensis","chimp":"Pan troglodytes","bonobo":"Pan paniscus","gorilla":"Gorilla gorilla","orangutan":"Pongo pygmaeus","baboon":"Papio anubis","gelada":"Theropithecus gelada","macaque":"Macaca mulatta","lion":"Panthera leo","tiger":"Panthera tigris","leopard":"Panthera pardus","jaguar":"Panthera onca","snowleopard":"Panthera uncia","puma":"Puma concolor","cheetah":"Acinonyx jubatus","lynx":"Lynx canadensis","bobcat":"Lynx rufus","serval":"Leptailurus serval","cat":"Felis catus","wildcat":"Felis silvestris","leopardcat":"Prionailurus bengalensis","wolf":"Canis lupus","dog":"Canis familiaris","coyote":"Canis latrans","jackal":"Canis aureus","fox":"Vulpes vulpes","pampasfox":"Lycalopex gymnocercus","polar":"Ursus maritimus","brownbear":"Ursus arctos","blackbear":"Ursus americanus","horse":"Equus caballus","donkey":"Equus asinus","zebra":"Equus quagga","rhino":"Ceratotherium simum","camel":"Camelus dromedarius","bactrian":"Camelus bactrianus","llama":"Lama glama","cow":"Bos taurus","bison":"Bison bison","yak":"Bos grunniens","sheep":"Ovis aries","goat":"Capra hircus","reddeer":"Cervus elaphus","sika":"Cervus nippon","giraffe":"Giraffa camelopardalis","pig":"Sus domesticus","boar":"Sus scrofa","afele":"Loxodonta africana","asele":"Elephas maximus","mammoth":"Mammuthus primigenius","dolphin":"Tursiops truncatus","orca":"Orcinus orca","fkw":"Pseudorca crassidens","narwhal":"Monodon monoceros","beluga":"Delphinapterus leucas","bluewhale":"Balaenoptera musculus","finwhale":"Balaenoptera physalus","mouse":"Mus musculus","rat":"Rattus norvegicus","rabbit":"Oryctolagus cuniculus","hare":"Lepus europaeus","kangaroo":"Osphranter rufus","platypus":"Ornithorhynchus anatinus","chicken":"Gallus gallus domesticus","pheasant":"Phasianus colchicus","turkey":"Meleagris gallopavo","guineafowl":"Numida meleagris","duck":"Anas platyrhynchos","goose":"Anser anser","swan":"Cygnus olor","peregrine":"Falco peregrinus","gyrfalcon":"Falco rusticolus","eagle":"Aquila chrysaetos","owl":"Tyto alba","crow":"Corvus corone","hoodedcrow":"Corvus cornix","canary":"Serinus canaria","goldfinch":"Carduelis carduelis","bluemacaw":"Ara ararauna","scarletmacaw":"Ara macao","trex":"Tyrannosaurus rex","crocodile":"Crocodylus porosus","siamcroc":"Crocodylus siamensis","alligator":"Alligator mississippiensis","cornsnake":"Pantherophis guttatus","kingsnake":"Lampropeltis getula","python":"Python regius","cobra":"Ophiophagus hannah","marineiguana":"Amblyrhynchus cristatus","landiguana":"Conolophus subcristatus","gecko":"Gekko gecko","greenturtle":"Chelonia mydas","loggerhead":"Caretta caretta","axolotl":"Ambystoma mexicanum","tigersal":"Ambystoma tigrinum","frog":"Rana temporaria","salmon":"Salmo salar","trout":"Salmo trutta","goldfish":"Carassius auratus","carp":"Cyprinus carpio","sturgeon":"Acipenser gueldenstaedtii","paddlefish":"Polyodon spathula","blacktip":"Carcharhinus limbatus","ausblacktip":"Carcharhinus tilstoni","hammerhead":"Sphyrna mokarran","octopus":"Octopus vulgaris","spider":"Theraphosa blondi","bee":"Apis mellifera","ant":"Formica rufa"};
PB.stockOf=k=>PB.SPECIES.find(s=>s.k===k);

/* a real species as a starting state for the engine: its own lineage, its own weight, its own home */
/* What each species really eats, where it lives, and a typical adult size: head and body for most mammals, total length for reptiles and fish, shell length for turtles. Rounded. */
PB.REAL={};const HAS={};
/* features of the wider family that this species does not have */
const NOT=PB.NOTS={};"lion slitpupil;tiger slitpupil;leopard slitpupil;jaguar slitpupil;snowleopard slitpupil;puma slitpupil;cheetah slitpupil;lynx slitpupil;serval slitpupil;rhino sunscreen,closenose;pig sunscreen,closenose,infrasound,thickhide;boar sunscreen,closenose,infrasound;narwhal needleteeth;beluga needleteeth;orangutan browridge;duck beakhand,deception,bunodont;goose beakhand,deception;swan beakhand,deception;canary beakhand,deception,bunodont;goldfinch beakhand,deception,bunodont;crow bunodont;hoodedcrow bunodont;crocodile forwardeyes;siamcroc forwardeyes;alligator forwardeyes;cornsnake slitpupil,forwardeyes;kingsnake slitpupil,forwardeyes;python forwardeyes;cobra slitpupil,forwardeyes;marineiguana autotomy;landiguana autotomy;gecko parietal,keensmell;komodo autotomy;beardeddragon autotomy;chameleon autotomy;skink autotomy;axolotl forwardeyes;tigersal neoteny,forwardeyes;frog keensmell;goldfish bunodont;carp bunodont;octopus forwardeyes;spider forwardeyes;bee farming;ant bunodont;hammerhead forwardeyes".split(";").forEach(x=>{const[k,v]=x.split(" ");NOT[k]=v.split(",")});"chimp bigbrain;bonobo bigbrain;gorilla bigbrain,ferment,hands,colorvision;orangutan bigbrain;baboon bunodont,hands,colorvision;gelada hypsodont,hands,colorvision;macaque bunodont,hands,colorvision;snowleopard thickcoat;lynx thickcoat;wolf thickcoat;polar thickcoat,keensmell;brownbear fatstore,torpor;blackbear torpor;camel ferment,waterconserve,fatstore;bactrian ferment,waterconserve,fatstore,thickcoat;donkey waterconserve,bigears;llama ferment,thickcoat;bison thickcoat;yak thickcoat;goat ferment;reddeer ferment;sika ferment;giraffe ferment;pig bunodont;boar bunodont;afele ferment;asele ferment;mammoth thickcoat,hypsodont,ferment;bluewhale filterfeed,blubber;finwhale filterfeed,blubber;rabbit ferment;hare ferment;kangaroo ferment;paddlefish filterfeed,electro;greenturtle flippers,ferment,saltgland;gecko nocturnal;owl nighteyes;cobra venom;spider venom;bee venom,longtongue;platypus venom,electro;octopus venom,chromato,camo;dolphin echolocation,blubber,needleteeth;fkw echolocation,blubber,needleteeth;orca echolocation,blubber;narwhal echolocation,blubber;beluga echolocation,blubber;blacktip electro;ausblacktip electro;hammerhead electro;sturgeon electro;axolotl electro;fox slitpupil;loggerhead flippers,saltgland;marineiguana ferment,saltgland;landiguana ferment;komodo keensmell;chameleon prehtail,longtongue,chromato,colorvision;anole chromato,colorvision;skink livebirth;slowworm livebirth;tuatara nocturnal".split(";").forEach(x=>{const[k,v]=x.split(" ");HAS[k]=v.split(",")});
/* textbook features a species has beyond what its family line already gives it: feature | species */
`widefield|rabbit hare reddeer sika giraffe goat duck
eyeshine|horse donkey zebra cow bison yak sheep goat reddeer sika giraffe brownbear blackbear polar crocodile siamcroc alligator
keensmell|wolf dog coyote jackal fox pampasfox brownbear blackbear pig boar afele asele mouse rat blacktip ausblacktip hammerhead salmon cornsnake kingsnake python cobra
whiskers|lion tiger leopard jaguar snowleopard puma cheetah lynx bobcat serval cat wildcat leopardcat mouse rat
colorvision|human neanderthal bee chicken pheasant turkey guineafowl duck goose swan peregrine gyrfalcon eagle crow hoodedcrow canary goldfinch goldfish marineiguana landiguana
uvvision|bee goldfinch canary bluemacaw scarletmacaw goldfish
polarized|bee
magneto|greenturtle loggerhead salmon
heatpits|python
infrasound|bluewhale finwhale alligator
nocturnal|mouse rat owl hare
burrows|rabbit platypus rat tuatara
nests|chimp bonobo gorilla orangutan bee ant
tooluse|chimp orangutan dolphin
culture|chimp orangutan dolphin orca
packhunt|wolf lion orca
alarm|chicken baboon
migration|greenturtle loggerhead salmon bluewhale narwhal beluga goose
longchild|chimp bonobo gorilla orangutan afele asele orca
regen|axolotl tigersal octopus
highhemo|llama yak
hypoxiatol|goldfish
castes|bee ant
webbing|duck goose swan platypus frog
grooming|chimp bonobo gorilla baboon gelada macaque`.split("\n").forEach(l=>{const[id,ks]=l.split("|");ks.split(" ").forEach(k=>{const h=HAS[k]=HAS[k]||[];if(!h.includes(id))h.push(id)})});
/* parts that are simply how this body is built. The engine draws them as its shape, so they are not listed as extras, but nothing may call them still to come */
PB.BUILT={};`hooves|horse donkey zebra rhino cow bison yak sheep goat reddeer sika giraffe pig boar
longlegs|horse donkey zebra camel bactrian llama giraffe reddeer sika cheetah serval hare
longneck|giraffe camel bactrian llama goose swan
bigears|afele rabbit hare serval
horns|rhino cow bison yak sheep goat reddeer sika giraffe
tusks|afele asele mammoth boar narwhal
wings|duck goose swan peregrine gyrfalcon eagle owl crow hoodedcrow canary goldfinch bluemacaw scarletmacaw chicken pheasant turkey guineafowl bee
keel|duck goose swan peregrine gyrfalcon eagle owl crow hoodedcrow canary goldfinch bluemacaw scarletmacaw chicken pheasant turkey guineafowl
hollowbones|duck goose swan peregrine gyrfalcon eagle owl crow hoodedcrow canary goldfinch bluemacaw scarletmacaw chicken pheasant turkey guineafowl trex
soaring|eagle
flippers|dolphin fkw orca narwhal beluga bluewhale finwhale
streamline|dolphin fkw orca narwhal beluga bluewhale finwhale salmon trout blacktip ausblacktip hammerhead
countershade|dolphin orca salmon trout blacktip ausblacktip hammerhead
shell|greenturtle loggerhead
armor|crocodile siamcroc alligator sturgeon
mane|lion bison gelada
camo|tiger leopard jaguar snowleopard leopardcat serval cheetah lynx bobcat python frog owl hare
warning|bee
snowshoes|lynx snowleopard
bigjaws|gorilla
giant|afele asele mammoth rhino giraffe bluewhale finwhale
manyyoung|mouse rat rabbit frog salmon trout goldfish carp sturgeon paddlefish octopus
coopbreed|wolf jackal human bee ant
caching|fox wolf crow hoodedcrow brownbear`.split("\n").forEach(l=>{const[id,ks]=l.split("|");ks.split(" ").forEach(k=>(PB.BUILT[k]=PB.BUILT[k]||[]).push(id))});
`human|omnivore|savanna|tall 1.7
neanderthal|carnivore|steppe|tall 1.65
chimp|frugivore|rainforest|
bonobo|frugivore|rainforest|
gorilla|herbivore|rainforest||walker
orangutan|frugivore|rainforest|
baboon|omnivore|savanna|long .75|walker
gelada|grazer|mountain|long .65|walker
macaque|omnivore|forest|long .55
lion|hypercarnivore|savanna|long 1.9
tiger|hypercarnivore|forest|long 2
leopard|hypercarnivore|savanna|long 1.4
jaguar|hypercarnivore|rainforest|long 1.5
snowleopard|hypercarnivore|mountain|long 1.1
puma|hypercarnivore|mountain|long 1.3
cheetah|hypercarnivore|savanna|long 1.3
lynx|hypercarnivore|taiga|long .9
bobcat|hypercarnivore|forest|long .8
serval|hypercarnivore|savanna|long .8
cat|hypercarnivore|steppe|long .46
wildcat|hypercarnivore|forest|long .55
leopardcat|hypercarnivore|forest|long .5
wolf|carnivore|taiga|long 1.3
dog|omnivore|steppe|
coyote|omnivore|steppe|long .9
jackal|omnivore|savanna|long .8
fox|omnivore|forest|long .65
pampasfox|omnivore|steppe|long .65
polar|carnivore|ice|long 2.3
brownbear|omnivore|taiga|long 2
blackbear|omnivore|forest|long 1.6
horse|grazer|steppe|long 2.4
donkey|grazer|desert|long 2
zebra|grazer|savanna|long 2.3
rhino|grazer|savanna|long 3.7|walker
camel|browser|desert|long 3
bactrian|browser|steppe|long 3
llama|grazer|mountain|long 1.8
cow|grazer|steppe|long 2.4
bison|grazer|steppe|long 3
yak|grazer|mountain|
sheep|grazer|steppe|
goat|browser|mountain|
reddeer|herbivore|forest|long 2
sika|herbivore|forest|
giraffe|browser|savanna|tall 5
pig|omnivore|forest|long 1.5|walker
boar|omnivore|forest|long 1.4|walker
afele|herbivore|savanna|tall 3.2
asele|herbivore|rainforest|tall 2.7
mammoth|grazer|tundra|tall 3.2
dolphin|piscivore|ocean|long 3
orca|carnivore|ocean|long 7
fkw|piscivore|ocean|long 5
narwhal|piscivore|ocean|long 4.5
beluga|piscivore|ocean|long 4.5
bluewhale|filter|ocean|long 25
finwhale|filter|ocean|long 20
mouse|omnivore|forest|long .09
rat|omnivore|steppe|long .23
rabbit|herbivore|steppe|long .4
hare|herbivore|steppe|long .6
kangaroo|grazer|savanna|tall 1.5|cursorial
platypus|insectivore|river|long .45|amphibious
chicken|omnivore|forest|tall .45
pheasant|omnivore|forest|
turkey|omnivore|forest|tall 1
guineafowl|omnivore|savanna|
duck|omnivore|wetland|wingspan .9
goose|herbivore|wetland|wingspan 1.6
swan|herbivore|wetland|wingspan 2.3
peregrine|carnivore|mountain|wingspan 1.05
gyrfalcon|carnivore|tundra|wingspan 1.35
eagle|carnivore|mountain|wingspan 2.1
owl|carnivore|forest|wingspan .95
crow|omnivore|forest|wingspan .95
hoodedcrow|omnivore|steppe|wingspan .95
canary|omnivore|island|wingspan .22
goldfinch|omnivore|forest|wingspan .23
bluemacaw|frugivore|rainforest|wingspan 1.1
scarletmacaw|frugivore|rainforest|wingspan 1
trex|carnivore|forest|long 12.3
crocodile|carnivore|river|long 4.3
siamcroc|carnivore|river|long 2.6
alligator|carnivore|wetland|long 3.6
cornsnake|carnivore|forest|long 1.2
kingsnake|carnivore|forest|long 1.3
python|carnivore|savanna|long 1.3
cobra|carnivore|rainforest|long 3.5
marineiguana|herbivore|coast|long 1
landiguana|herbivore|island|long 1.1
gecko|insectivore|desert|long .2
komodo|carnivore|savanna|long 2.6
anole|insectivore|forest|long .15
beardeddragon|omnivore|desert|long .5
chameleon|insectivore|savanna|long .45|climber
skink|omnivore|forest|long .5
slowworm|insectivore|forest|long .4
tuatara|insectivore|island|long .5
greenturtle|herbivore|reef|long 1.1|swimmer
loggerhead|carnivore|reef|long 1|swimmer
axolotl|carnivore|wetland|long .23|swimmer
tigersal|carnivore|forest|long .2
frog|insectivore|wetland|long .08
salmon|carnivore|river|long .75|swimmer
trout|carnivore|river|long .55|swimmer
goldfish|omnivore|river|long .2|swimmer
carp|omnivore|river|long .6|swimmer
sturgeon|carnivore|river|long 1.6|swimmer
paddlefish|filter|river|long 1.4|swimmer
blacktip|piscivore|reef|long 1.7
ausblacktip|piscivore|reef|long 1.5
hammerhead|carnivore|ocean|long 3.2
octopus|carnivore|reef|
spider|carnivore|rainforest|
bee|nectarivore|forest|long .013|flier
ant|omnivore|forest|long .005`.split("\n").forEach(l=>{const[k,diet,biome,d,loco]=l.split("|"),m=d&&d.split(" ");PB.REAL[k]={has:HAS[k]||[],plan:k==="kangaroo"?"theropod":k==="slowworm"?"serpent":null,diet,biome,dt:m&&m[0],dm:m?+m[1]:0,loco:loco||"auto"}});
/* measured brains: grams, at body weight kg. Source: AnimalTraits database (Herberstein and others, 2022), medians; giraffe, orca and dolphin from published tables */
const BRN={human:[1310,61],chimp:[430,56.7],gorilla:[455,121],orangutan:[342,54.2],baboon:[175,16.1],macaque:[91,5.21],lion:[260,84],tiger:[270,195],leopard:[135,48],jaguar:[147,34.5],puma:[107,28.8],serval:[66.7,9.96],wildcat:[28.5,3.48],wolf:[119,22.7],dog:[87.6,23.7],coyote:[84.2,8.51],fox:[50.5,2.91],polar:[507,317],brownbear:[336,143],rabbit:[10.6,2.22],kangaroo:[64.6,44.8],pheasant:[3.29,.625],guineafowl:[4.2,1.62],peregrine:[6.41,.715],canary:[.848,.0171],alligator:[11.2,173],marineiguana:[1.44,4.19],giraffe:[680,965],orca:[5600,5630],dolphin:[1500,281]},
 BEQ={trex:.085,gelada:2.76,snowleopard:.975,cheetah:.975,lynx:.975,bobcat:.975,cat:.975,leopardcat:.975,jackal:1.26,pampasfox:1.26,blackbear:1.09,bison:.96,yak:.96,sheep:.96,goat:.96,cow:.96,reddeer:1.34,sika:1.34,hare:.57,rat:.76,mouse:.76,chicken:.3,turkey:.3,duck:.45,goose:.45,swan:.45,gyrfalcon:.8,eagle:.71,owl:1.04,goldfinch:.94,bluemacaw:1.23,scarletmacaw:1.23,crocodile:.034,siamcroc:.034,cornsnake:.048,kingsnake:.048,python:.05,cobra:.05,landiguana:.12,komodo:.12,anole:.12,beardeddragon:.12,chameleon:.12,skink:.12,slowworm:.12,tuatara:.12,gecko:.13,greenturtle:.053,loggerhead:.053,frog:.087};
PB.brainOf=(k,M)=>BRN[k]?{g:BRN[k][0]*Math.pow(M/BRN[k][1],k==="human"?.33:.5),n:"From brains weighed in this species."}:BEQ[k]?{g:.12*BEQ[k]*Math.pow(M*1000,2/3),n:k==="trex"?"Estimated from casts of the skull, where a crocodile's brain fills only part of the space. Experts still argue about this one.":"Typical of measured relatives."}:null;
/* how far the place it really lives is from the average for that habitat, in °C (approximate) */
const HOMEDT={komodo:2,anole:9,skink:7,tuatara:-8,crocodile:12,siamcroc:13,narwhal:-15,beluga:-12,bluewhale:-6,hammerhead:7,marineiguana:8,gelada:10,goat:8,peregrine:10,eagle:6,puma:8,chicken:14,macaque:12,axolotl:-4,salmon:-4,trout:-4,python:2,cornsnake:7,kingsnake:7};
/* how each species really lives, where it differs from its family */
const SOC={};each2("lion kangaroo marineiguana blacktip ausblacktip","group");each2("orangutan hare bluewhale trout sturgeon trex","solitary");each2("fox pampasfox coyote jackal crow hoodedcrow swan bluemacaw scarletmacaw","pair");function each2(l,v){l.split(" ").forEach(k=>SOC[k]=v)}
PB.stockS=k=>{const s=PB.stockOf(k);if(!s)return null;const a=PB.ANC[s.look.a],q=PB.REAL[k];
 return Object.assign(clone(PB.DEFAULT),{anc:s.look.a,size:String(s.kg),time:.01,biome:q.biome,social:SOC[k]||"auto",diet:q.diet,loco:q.loco,plan:q.plan||"auto",mind:k==="human"||k==="neanderthal"?"sapient":PB.ANC[s.look.a].social==="group"&&/chimp|bonobo|gorilla|orangutan/.test(k)?"clever":"animal",nm:cap(s.n),sl:k,dt:HOMEDT[k]||0,traits:[],block:[],press:[],sh:{}})};
const cap=x=>x.charAt(0).toUpperCase()+x.slice(1);

/* the species' own look, applied to the drawing (engine calls this) */
PB.spLook=(f,k)=>{const s=PB.stockOf(k);if(!s)return;const L=s.look;
 f.base=L.b;f.acc=L.c;f.pat=L.p==="plain"?"none":L.p==="rosettes"?"spots":L.p;
 if(L.e)f.ears=L.e;if(/^(lion|tiger|leopard|jaguar|snowleopard|puma|cheetah|camel|bactrian)$/.test(k))f.ears="round";if(k==="rhino")f.ears="pointed";if(L.t)f.tail=L.t==="stub"?"short":L.t;if(L.l)f.legs*=L.l;if(L.n)f.neck*=L.n;
 f.ex=[...new Set([...f.ex,...(L.x||[])])];
 const b=BODY[k];if(b){f.pr=b.pr||null;if(b.no)f.ex=f.ex.filter(x=>!b.no.includes(x));if(b.f)Object.assign(f,b.f)}};
/* body proportions of each real species, as shares of its shoulder height, set by eye from the living animal */
const ape=(o,skin,lip)=>({pr:Object.assign({len:.86,hip:.19,mid:.23,sh:.28,leg:.68,lr:.08,nl:.14,nu:.12,nr:.15,hs:.24,rise:.2,fl:1.1},o),f:{tail:"none",skin,lip}}),
 big={len:1.6,hip:.24,mid:.23,sh:.29,leg:.78,lr:.105,nl:.34,nu:.18,nr:.19,hs:.225},cow={len:1.65,hip:.33,mid:.38,sh:.35,leg:.82,lr:.08,nl:.46,nu:.14,nr:.21,hs:.22,tl:.75},eq={len:1.45,hip:.29,mid:.28,sh:.3,leg:1.06,lr:.066,nl:.52,nu:.55,nr:.17,hs:.21,tl:.75,tr:.06},
 fowl=(o,f)=>({pr:Object.assign({bird:1,tleg:.66,tneck:.3,thead:.13},o),f:Object.assign({head:"avian",tail:"fan"},f)});
const BODY={chimp:ape({rise:.13,face:{ear:1.2,out:.7,brow:1.3,muz:1.25,dome:.84,bareF:1}},"#43352f"),bonobo:ape({sh:.25,mid:.2,hs:.22,rise:.1,face:{ear:.8,out:.45,muz:1.15,dome:.86,bareF:1}},"#2b2321","#9a655c"),gorilla:ape({hip:.27,mid:.34,sh:.4,lr:.115,nr:.23,hs:.29,rise:.19,leg:.62,face:{ear:.55,out:.12,brow:1.7,nose:1.7,muz:1.15,dome:.95,bareF:1}},"#272220"),orangutan:ape({mid:.28,sh:.31,leg:.58,rise:.32,face:{ear:.45,out:.2,brow:.4,muz:1.3,dome:.92,bareF:1}},"#4a3d37"),baboon:{pr:{rise:.06,leg:.86,sh:.27,hs:.23,tl:1,face:{ear:.75,out:.4,muz:1.95,brow:1.2,dome:.78}},f:{skin:"#332e2c"}},gelada:{pr:{sh:.29,hs:.23,face:{ear:.7,out:.3,muz:1.3,brow:1.2,dome:.8}},f:{skin:"#432f26"}},macaque:{pr:{face:{ear:.9,out:.45,muz:1.15,dome:.86}},f:{skin:"#c9978a",lip:"#a96f66"}},
 lion:{pr:{...big,sh:.31}},tiger:{pr:big},jaguar:{pr:{...big,leg:.68}},leopard:{pr:{...big,sh:.25,mid:.2,hip:.21,lr:.09,hs:.2}},snowleopard:{pr:{leg:.68,tl:1.6,tr:.075}},cheetah:{pr:{leg:.98,hip:.18,mid:.165,sh:.23,lr:.066,hs:.155,nr:.13}},serval:{pr:{leg:1,hs:.16,lr:.062,tl:.6}},lynx:{pr:{leg:.92,tl:.2}},bobcat:{pr:{leg:.86,tl:.22}},
 wolf:{pr:{leg:.94,sh:.27,hs:.2}},fox:{pr:{leg:.7,tl:1.1,tr:.11,hs:.18}},pampasfox:{pr:{leg:.72,tl:1,tr:.1}},jackal:{pr:{leg:.95}},
 horse:{pr:eq,no:["horns"]},zebra:{pr:{...eq,leg:.95},no:["horns"]},donkey:{pr:{...eq,leg:.9,nu:.42},no:["horns"],f:{ears:"long"}},
 cow:{pr:cow},bison:{pr:{...cow,rise:.16,sh:.47,nu:-.12,nr:.29,hs:.25,tl:.4}},yak:{pr:{...cow,rise:.1,sh:.43,nu:-.02,nr:.25,leg:.7}},sheep:{pr:{len:1.2,hip:.32,mid:.36,sh:.33,leg:.64,lr:.056,nl:.34,nu:.24,nr:.16,hs:.18,tl:.25}},goat:{pr:{len:1.2,hip:.26,mid:.29,sh:.27,leg:.74,nl:.34,nu:.38,nr:.13,hs:.175,tl:.15}},
 camel:{pr:{len:1.4,hip:.26,mid:.33,sh:.31,leg:1.2,lr:.068,nl:.72,nu:.6,nr:.14,hs:.2,hump:[[.45,.34,.27]],tl:.5},no:["horns"]},bactrian:{pr:{len:1.5,hip:.28,mid:.35,sh:.33,leg:1.05,lr:.075,nl:.68,nu:.5,nr:.16,hs:.2,hump:[[.22,.3,.2],[.72,.3,.2]],tl:.5},no:["horns"]},llama:{pr:{len:1.2,hip:.27,mid:.31,sh:.28,leg:.86,nl:.3,nu:.86,nr:.12,hs:.16},no:["horns"]},
 giraffe:{pr:{len:1.15,hip:.24,mid:.29,sh:.32,leg:1.05,rise:.2,nl:.62,nu:1.05,nr:.14,hs:.18,tl:.6}},reddeer:{pr:{nu:.6,sh:.29}},
 rhino:{pr:{len:1.95,hip:.45,mid:.5,sh:.48,leg:.62,nl:.42,nu:-.05,nr:.3,hs:.3,nhorn:[[1.75,-.3,1.5],[1.05,.05,.8]]},no:["horns","tusks"]},hammerhead:{pr:{ham:1.62}},pig:{pr:{st:"u",len:1.4,hip:.33,mid:.35,sh:.34,leg:.62,lr:.1,nl:.32,nu:0,nr:.3,hs:.27,tl:.2,tr:.03},no:["tusks"],f:{head:"ursine",ears:"pointed"}},boar:{pr:{st:"u",len:1.35,hip:.28,mid:.32,sh:.37,leg:.68,lr:.09,nl:.34,nu:-.02,nr:.29,hs:.29,rise:.06,tl:.3,tr:.03},f:{head:"ursine",ears:"pointed",cov:"fur"}},
 dolphin:{f:{bulk:.85}},mammoth:{f:{cov:"fur"}},narwhal:{pr:{ntusk:1}},bluewhale:{f:{bulk:.72}},finwhale:{f:{bulk:.68}},
 rabbit:{pr:{len:.8,hip:.3,mid:.27,sh:.19,leg:.36,nl:.14,nu:.18,hs:.2,tl:.1,tr:.06},f:{tail:"short"}},hare:{pr:{len:.95,hip:.26,mid:.22,sh:.18,leg:.56,nl:.16,nu:.24,hs:.18,tl:.1,tr:.05},f:{tail:"short"}},mouse:{pr:{len:.8,hs:.2}},
 kangaroo:{pr:{tneck:.3,thead:.13,tnr:.075},f:{tail:"long",ears:"long",cov:"fur"}},platypus:{pr:{len:1.2,hip:.24,mid:.25,sh:.22,leg:.26,tl:.55,tr:.13},no:["quills"],f:{tail:"thick",cov:"fur"}},
 chicken:fowl({}),pheasant:fowl({tneck:.32}),turkey:fowl({tneck:.42,thead:.11},{bulk:1.15}),guineafowl:fowl({tneck:.26,thead:.11},{bulk:1.1}),
 trex:{pr:{thead:.38,tneck:.24,tnr:.17,tlr:.125,tleg:.95,tarm:.26,eyek:.5},f:{bulk:1.4}},
 komodo:{pr:{len:1.5,hip:.215,mid:.26,sh:.235,leg:.6,lr:.085,nl:.46,nu:.1,nr:.17,hs:.175,tl:1.9,tr:.155}},marineiguana:{pr:{len:1.3,hip:.2,mid:.25,sh:.22,leg:.5,lr:.07,nl:.24,nu:.12,nr:.17,hs:.18,tl:1.9,tr:.12,back:[.16,18]}},landiguana:{pr:{len:1.3,hip:.21,mid:.28,sh:.235,leg:.5,lr:.078,nl:.24,nu:.12,nr:.19,hs:.2,tl:1.5,tr:.11,back:[.15,16]}},
 anole:{pr:{len:1.15,hip:.13,mid:.145,sh:.145,leg:.5,lr:.044,nl:.24,nu:.12,nr:.1,hs:.18,hw:.82,tl:2.6,tr:.07,fan:1}},beardeddragon:{pr:{len:1.15,hip:.18,mid:.19,sh:.165,leg:.46,lr:.062,nl:.18,nu:.1,nr:.17,hs:.21,hw:1.25,tl:1.5,tr:.09,wide:1.55,beard:1}},
 chameleon:{pr:{len:.95,hip:.18,mid:.27,sh:.21,hunch:.07,leg:.72,lr:.045,nl:.12,nu:.05,nr:.16,hs:.22,tl:1.75,tr:.075,wide:.55,casque:1,turret:1,eyek:.62,curl:.95,back:[.12,18]},f:{hands:"hands"}},skink:{pr:{len:1.6,hip:.2,mid:.225,sh:.21,leg:.3,lr:.05,nl:.2,nu:.02,nr:.18,hs:.21,hw:1.12,tl:.95,tr:.13,wide:1.15}},
 gecko:{pr:{len:1.1,hip:.16,mid:.18,sh:.165,leg:.44,lr:.055,nl:.17,nu:.05,nr:.13,hs:.21,hw:1.2,tl:1.2,tr:.1,wide:1.2,eyek:1.35}},tuatara:{pr:{len:1.2,hip:.19,mid:.23,sh:.21,leg:.46,lr:.068,nl:.2,nu:.1,nr:.18,hs:.225,tl:1.35,tr:.14,back:[.2,14]}},slowworm:{f:{bulk:.9}},
 greenturtle:{f:{hands:"flippers"}},loggerhead:{f:{hands:"flippers"}},goldfish:{f:{bulk:1.2}},carp:{f:{bulk:1.1}},sturgeon:{f:{bulk:.75}},paddlefish:{pr:{rost:1},f:{cov:"skin",bulk:.8}},python:{f:{bulk:1.35}}};

/* ---------- modules: edits people have really made to living animals ---------- */
/* ev 1 = done and published in a laboratory. Every one names the work it comes from. */
const M=(id,n,from,what,real,who,url,o)=>Object.assign({id,n,from,what,real,who,url,cat:o.cat||"Body"},o);
const MODS=PB.MODS=[
 M("snakezrs","Snake limb switch","the python and the cobra","Takes the legs away. The switch that tells a limb bud to keep growing is broken, so the limb stops early.",
  "Mice were given the python or cobra version of this one switch (the ZRS, which controls Shh in the limb bud). Their legs came out severely shortened. Putting 17 missing letters back into the python version gave the mice normal legs again.",
  "Kvon and others, 2016, Cell",'https://www.cell.com/cell/fulltext/S0092-8674(16)31310-1',{cat:"Limbs",sh:{limbF:0,limbH:0},warn:"In snakes this took tens of millions of years and came with a hundred other changes."}),
 M("fgfbud","Extra limb bud","a chick embryo","Grows a whole extra pair of limbs from the flank.",
  "Beads soaked in FGF protein were placed on the side of a chick embryo. Complete extra limbs grew from the flank: wings when the bead sat forward, legs when it sat back. The new limbs even pulled nerves out of the flank to work them.",
  "Cohn and others, 1995, Cell",'https://pubmed.ncbi.nlm.nih.gov/7889567/',{cat:"Limbs",sh:{limbN:1},warn:"The extra limbs were made in the egg, one animal at a time. Nothing about it is inherited."}),
 M("ribeiroia","Parasite limb scrambler","the Ribeiroia fluke","Scrambles the back legs: extra ones, missing ones, legs that point the wrong way.",
  "Field frogs with extra legs turned out to be carrying a fluke that burrows into the tadpole's limb buds. In the laboratory the deformities rose step by step with the number of parasites.",
  "Johnson and others, 1999, Science",'https://www.science.org/doi/10.1126/science.284.5415.802',{cat:"Limbs",sh:{limbN:1},warn:"This is damage, not heredity. The frog's young are normal."}),
 M("batprx1","Bat arm switch","the fruit bat","Lengthens the front limbs a little.",
  "The mouse version of a switch next to the Prx1 gene was swapped for the bat's. The knock-in mice grew measurably longer forelimbs. It is a small, real step: one switch does not make a wing.",
  "Cretekos and others, 2008, Genes & Development",'https://genesdev.cshlp.org/content/22/2/141',{cat:"Limbs",sh:{arms:1.18}}),
 M("myostatin","Double muscle","Belgian Blue cattle","Much more muscle for the same frame.",
  "Belgian Blue and Piedmontese cattle carry a broken myostatin gene, the brake on muscle growth, and carry 20 to 25% more muscle. Mice with the gene knocked out grow about twice the muscle.",
  "McPherron and Lee, 1997, PNAS",'https://pubmed.ncbi.nlm.nih.gov/9356471/',{cat:"Body",sh:{bulk:1.14},warn:"Calves are so big that many are born by caesarean."}),
 M("woolly","Woolly coat","the woolly mammoth","A long, thick coat.",
  "Seven genes linked to hair and fat were edited at once in mouse embryos. The mice were born with long woolly hair. Whether they stand the cold better had not been tested when they were announced.",
  "Colossal Biosciences, 2025",'https://en.wikipedia.org/wiki/Woolly_mouse',{cat:"Body",add:["thickcoat"]}),
 M("dsup","Tardigrade shield","the tardigrade","Protects the DNA from radiation.",
  "A protein the tardigrade wraps around its own DNA, Dsup, was put into human cells grown in a dish. X-ray damage to their DNA fell by about 40%.",
  "Hashimoto and others, 2016, Nature Communications",'https://www.nature.com/articles/ncomms12808',{cat:"Inside",add:["radiotol"]}),
 M("has2","Mole-rat hyaluronan","the naked mole-rat","Longer life and less cancer.",
  "Mice were given the naked mole-rat's version of HAS2, which floods the body with very long hyaluronan. Median lifespan rose 4.4%, the oldest lived 12% longer, and cancer among mice over 27 months fell from 83% to 49%.",
  "Zhang and others, 2023, University of Rochester",'https://pmc.ncbi.nlm.nih.gov/articles/PMC10666664/',{cat:"Inside",add:["cancerres","antioxidant"]}),
 M("iafgp","Tick antifreeze","the deer tick","Stops ice forming in the flesh.",
  "Mice were made to carry the tick's antifreeze glycoprotein. After a freezing test, 60% of them had no frostbite, against 11% of ordinary mice.",
  "Heisig and others, 2015, PLOS ONE",'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC4340617/',{cat:"Inside",add:["antifreeze"]}),
 M("arhgap11b","Human brain gene","people","A bigger, folded brain surface.",
  "ARHGAP11B is a gene only humans have. Marmoset fetuses given it grew more brain stem cells, more upper-layer neurons, a larger neocortex, and folds a marmoset brain does not normally have.",
  "Heide and others, 2020, Science",'https://www.science.org/doi/10.1126/science.abb2401',{cat:"Mind",add:["bigbrain"],warn:"The work stopped at the fetal stage on purpose. No animal was born with it."}),
 M("lopsin","Red cone","people","Adds a colour the eye could not see.",
  "Mice given the human red-sensitive pigment in place of one of their own gained a new colour dimension in tests. Later, adult squirrel monkeys born red-green blind were given the same gene in the eye and began passing colour tests within weeks.",
  "Jacobs and others 2007, Science; Mancuso and others 2009, Nature",'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC2782927/',{cat:"Senses",add:["colorvision"]}),
 M("pax6","Eye master switch","the fruit fly and the mouse","Grows extra eyes wherever it is switched on.",
  "Switching the eyeless gene on in the wrong part of a fly larva grew whole extra eyes there: on legs, on wings, on antennae, with proper light-catching cells. The mouse and human versions of the gene are so alike that they can start the same thing.",
  "Halder, Callaerts and Gehring, 1995, Science",'https://pubmed.ncbi.nlm.nih.gov/7892602/',{cat:"Senses",sh:{eyeN:4},warn:"The extra eyes were wired to nothing useful. Seeing needs a brain to match."}),
 M("talpid","Hen's teeth","a mutant chicken","Brings teeth back to a toothless beak.",
  "A mutant chicken, talpid2, forms teeth in the egg: not mammal teeth, but the conical first teeth of a crocodile. The same start was then triggered in ordinary chicken embryos.",
  "Harris and others, 2006, Current Biology",'https://pubmed.ncbi.nlm.nih.gov/16488870/',{cat:"Body",add:["needleteeth"],drop:["toothless"],warn:"Birds have gone without teeth for about 100 million years and the plans are still there."}),
 M("gfp","Jellyfish glow","the crystal jellyfish","The whole animal glows green under blue light.",
  "Kittens were born carrying the jellyfish's green fluorescent protein alongside a monkey antiviral gene, so researchers could see which cells had taken the gene. Their cells glowed, and resisted the cat version of HIV.",
  "Wongsrikeao and others, 2011, Nature Methods",'https://www.nature.com/articles/nmeth.1703',{cat:"Body",add:["glow","immunity"]})
];
PB.MODOF=Object.fromEntries(MODS.map(m=>[m.id,m]));

/* ---------- parts you can add or take away ---------- */
PB.DIALPARTS=["limbF","limbH","limbN","arms","wings","tail","horns","claws","teeth","eyeN","eyes","ears","neck","head","bulk","size","legs","coat"];

/* ---------- build the specimen ---------- */
PB.spliceS=X=>{const S=PB.stockS(X.k);if(!S)return null;
 const sh=Object.assign({},S.sh);
 (X.mods||[]).forEach(id=>{const m=PB.MODOF[id];if(!m)return;
  (m.add||[]).forEach(t=>{if(!S.traits.includes(t))S.traits.push(t)});
  (m.drop||[]).forEach(t=>{S.traits=S.traits.filter(x=>x!==t);if(!S.block.includes(t))S.block.push(t)});
  Object.entries(m.sh||{}).forEach(([k,v])=>{sh[k]=k==="limbN"?Math.min(3,(sh[k]||0)+v):v})});
 (X.traits||[]).forEach(t=>{if(!S.traits.includes(t))S.traits.push(t)});
 (X.block||[]).forEach(t=>{S.traits=S.traits.filter(x=>x!==t);if(!S.block.includes(t))S.block.push(t)});
 Object.assign(sh,X.sh||{});
 S.sh=PB.cleanSh(sh);S.made=1;
 if(X.nm)S.nm=X.nm;
 if(X.cross){const H=PB.hybrid(X.k,X.cross);if(H&&!H.same){const B=PB.stockOf(X.cross);
  S.size=String(/lion\|tiger/.test([X.k,X.cross].sort().join("|"))?320:Math.sqrt(PB.stockOf(X.k).kg*B.kg));
  S.cross=X.cross;S.nm=X.nm||mixName(PB.stockOf(X.k).n,B.n)}}
 return S};
const mixName=(a,b)=>cap(a.split(" ").pop().slice(0,Math.ceil(a.split(" ").pop().length/2))+b.split(" ").pop().slice(Math.floor(b.split(" ").pop().length/2)));
PB.mixName=mixName;

/* what the chamber reports: the base, the result, and every number that moved */
PB.spliceRead=X=>{const S=PB.spliceS(X);if(!S)return null;
 const base=PB.evolve(PB.stockS(X.k)),now=PB.evolve(S),chg=PB.changes(base,now);
 const used=(X.mods||[]).map(id=>PB.MODOF[id]).filter(Boolean);
 const breaks=PB.gauges(now).filter(g=>g.r>.75).sort((a,b)=>b.r-a.r),fails=now.audit.filter(a=>a.lv!=="ok");
 const s=PB.stockOf(X.k),cr=X.cross?PB.hybrid(X.k,X.cross):null,touched=used.length||(X.traits||[]).length||(X.block||[]).length||Object.keys(X.sh||{}).length;
 if(cr&&!cr.same){const b=PB.stockOf(X.cross);now.common=X.nm||cap(cr.known&&cr.known[0]&&!/none/.test(cr.known[0])?cr.known[0].split(" (")[0].split(" and ")[0]:mixName(s.n,b.n));now.sci=PB.SPSCI[X.k]+" × "+PB.SPSCI[X.cross];now.tag=touched?"A cross, then edited":"A cross"}
 else if(touched){now.common=X.nm||cap(s.n);now.sci=PB.SPSCI[X.k];now.tag="Edited specimen"}
 else{now.common=X.nm||cap(s.n);now.sci=PB.SPSCI[X.k];now.tag="Unchanged stock"}
 return{S,base,now,chg,used,breaks,fails,cross:cr,touched}};
})();
