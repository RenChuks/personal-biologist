/* Hybrid lab: species, family splits (millions of years) and every well-documented hybrid the lab knows about */
{
const V=["Vertebrata",520],AM=["Amniota",312],MM=["Mammalia",180],TH=["live-bearing mammal",160],PL=["placental mammal",100],BO=["Boreoeutheria",90];
const MA=[BO,PL,TH,MM,AM,V],CAR=[["Carnivora",55],...MA],FE=[["Felidae",11],...CAR],SC=[["caracal, lynx, puma and house cat",8.5],...FE],LY=[["lynx, puma and house cat",7.2],...SC],PU=[["puma and house cat",6.7],...LY],LC=[["leopard cat and house cat",6.2],...PU];
const CN=[["Canidae",9],...CAR],CI=[["wolf and South American fox",6.7],...CN],CA=[["Canis",3],...CI],UR=[["Ursus",5],...CAR];
const AR=[["Artiodactyla",62],...MA],RU=[["ruminant",25],...AR],BV=[["Bovidae",20],...RU],BB=[["Bos and Bison",2],...BV],CP=[["Caprini",6],...BV],CE=[["Cervus",2],...RU],WH=[["whale",36],...AR],TW=[["toothed whale",34],...WH],DE=[["dolphin and narwhal",19],...TW];
const PR=[["Primates",66],...MA],CT=[["ape and Old World monkey",28],...PR],GA=[["great ape",15],...CT],AF=[["African ape",8.5],...GA],HP=[["human and chimpanzee",6.5],...AF],GL=[["rodent and rabbit",75],...MA],EL=[["Elephantidae",7.5],["Afrotheria",80],PL,TH,MM,AM,V];
const REP=["reptile and bird",280],DI=[["archosaur",250],REP,AM,V],BI=[["bird",95],["coelurosaur dinosaur",165],...DI],GF=[["landfowl and waterfowl",80],...BI],LF=[["landfowl",47],...GF],PH=[["pheasant family",35],...LF],WF=[["duck, goose and swan",28],...GF],GS=[["goose and swan",20],...WF];
const SQ=[["Squamata",200],["lizard and tuatara",242],REP,AM,V],IG=[["iguana and chameleon",136],["iguana and gecko",190],...SQ],IA=[["iguana and anole",76],...IG],AC=[["chameleon and dragon lizard",96],...IG],AG=[["monitor lizard and slow worm",130],...SQ],SN=[["snake",100],...SQ],CO=[["colubrid snake",13],...SN],CR=[["Crocodylia",90],...DI],CY=[["Crocodylus",10],...CR],TU=[["sea turtle",60],["archosaur and turtle",260],REP,AM,V],FI=["ray-finned fish",380],BF=["bony vertebrate",430],JV=["jawed vertebrate",450],TE=[["teleost fish",250],FI,BF,JV,V];
const ANCF=(a,o)=>Object.assign({a},o);
/* key, pattern of words, name, kg, chromosomes, family splits, drawing {a: lineage, b: colour, c: accent, p: pattern, x: extras} */
const R=[
["lion","lions?|lioness(es)?","lion",159,38,[["Panthera",4],...FE],{a:"felid",b:"#c79a55",c:"#7a5228",p:"plain",x:["mane"]}],
["tiger","tig(er|ers|ress)","tiger",162,38,[["Panthera",4],...FE],{a:"felid",b:"#d9822e",c:"#1d1410",p:"stripes"}],
["leopard","leopards?","leopard",52,38,[["Panthera",4],...FE],{a:"felid",b:"#d0a35a",c:"#2a1c10",p:"rosettes"}],
["jaguar","jaguars?","jaguar",84,38,[["Panthera",4],...FE],{a:"felid",b:"#cf9a45",c:"#241609",p:"rosettes"}],
["snowleopard","snow leopards?","snow leopard",32.5,38,[["Panthera",4],...FE],{a:"felid",b:"#c9c7bd",c:"#4a4a48",p:"rosettes"}],
["cat","cats?|house ?cats?|kittens?|domestic cats?","house cat",4,38,[["Felis",3],...LC],{a:"felid",b:"#8a8478",c:"#3b372f",p:"stripes"}],
["wildcat","wild ?cats?","wildcat",5,38,[["domestic and wild cat",.13],["Felis",3],...LC],{a:"felid",b:"#8d7f62",c:"#2f2a20",p:"stripes"}],
["leopardcat","leopard cats?","leopard cat",2.8,38,LC,{a:"felid",b:"#c9a767",c:"#33241a",p:"spots"}],
["serval","servals?","serval",12,36,SC,{a:"felid",b:"#d2ad66",c:"#2a1d10",p:"spots",l:1.25}],
["lynx","lynx(es)?","Canada lynx",10,38,[["Lynx",3.2],...LY],{a:"felid",b:"#a89a82",c:"#4a4236",p:"plain",e:"tufted",t:"stub"}],
["bobcat","bobcats?","bobcat",6.4,38,[["Lynx",3.2],...LY],{a:"felid",b:"#a88a62",c:"#3c2f20",p:"spots",e:"tufted",t:"stub"}],
["puma","pumas?|cougars?|mountain lions?","puma",54,38,[["puma and cheetah",4.9],...PU],{a:"felid",b:"#b08a62",c:"#6a5038",p:"plain"}],
["cheetah","cheetahs?","cheetah",50,38,[["puma and cheetah",4.9],...PU],{a:"felid",b:"#d6ae63",c:"#1f1710",p:"spots",l:1.28}],
["wolf","wol(f|ves)","wolf",32,78,[["wolf and dog",.03],...CA],{a:"canid",b:"#8d8a84",c:"#4a4844",p:"countershade"}],
["dog","dogs?|pupp(y|ies)","dog",25,78,[["wolf and dog",.03],...CA],{a:"canid",b:"#a87a48",c:"#5a3c20",p:"plain"}],
["coyote","coyotes?","coyote",13,78,CA,{a:"canid",b:"#a3937a",c:"#5c4d3a",p:"countershade"}],
["jackal","jackals?","golden jackal",10,78,CA,{a:"canid",b:"#b8935a",c:"#5a4426",p:"countershade"}],
["pampasfox","pampas fox(es)?","pampas fox",4.5,74,CI,{a:"canid",b:"#9a9184",c:"#4a4238",p:"countershade"}],
["fox","(red )?fox(es)?","red fox",4.8,34,CN,{a:"canid",b:"#c8642c",c:"#f0e6d6",p:"countershade"}],
["polar","polar bears?","polar bear",372,74,[["brown and polar bear",.5],...UR],{a:"ursid",b:"#eee9da",c:"#cfc7b0",p:"plain"}],
["brownbear","brown bears?|grizzl(y|ies)( bears?)?|bears?","brown bear",196,74,[["brown and polar bear",.5],...UR],{a:"ursid",b:"#6f4a2c",c:"#3f2816",p:"plain"}],
["blackbear","black bears?","black bear",120,74,UR,{a:"ursid",b:"#2b2622",c:"#7a5a3c",p:"plain"}],
["horse","horses?|mares?|stallions?|pon(y|ies)","horse",500,64,[["Equus",4.5],["Perissodactyla",58],...MA],{a:"ungulate",b:"#7a4a2a",c:"#2a1a10",p:"plain"}],
["donkey","donkeys?","donkey",165,62,[["Equus",4.5],["Perissodactyla",58],...MA],{a:"ungulate",b:"#8c867e",c:"#4a4540",p:"countershade",e:"long"}],
["zebra","zebras?","zebra",280,44,[["Equus",4.5],["Perissodactyla",58],...MA],{a:"ungulate",b:"#e8e4da",c:"#141414",p:"stripes"}],
["rhino","rhino(s|ceros(es)?)?","white rhino",2290,82,[["Perissodactyla",58],...MA],{a:"hippo",b:"#8f8c86",c:"#5c5a55",p:"plain",x:["horns"]}],
["camel","camels?|dromedar(y|ies)","dromedary camel",500,74,[["Camelus",4.4],["Camelidae",11],...AR],{a:"ungulate",b:"#c09a62",c:"#7a5c34",p:"plain",n:1.4}],
["bactrian","bactrian camels?","Bactrian camel",600,74,[["Camelus",4.4],["Camelidae",11],...AR],{a:"ungulate",b:"#9a6f42",c:"#5a3d22",p:"plain",n:1.4}],
["llama","llamas?","llama",150,74,[["Camelidae",11],...AR],{a:"ungulate",b:"#d8cbb0",c:"#8a7350",p:"plain",n:1.5}],
["cow","cows?|cattle|bulls?","cattle",700,60,BB,{a:"ungulate",b:"#8a4b2c",c:"#efe6d8",p:"mottled",x:["horns"]}],
["bison","bisons?|buffalos?|buffaloes","bison",700,60,BB,{a:"ungulate",b:"#5a3b22",c:"#2c1c10",p:"plain",x:["horns","mane"]}],
["yak","yaks?","yak",500,60,BB,{a:"ungulate",b:"#2f2622",c:"#cfc3b2",p:"plain",x:["horns"]}],
["sheep","sheep|rams?|ewes?|lambs?","sheep",70,54,CP,{a:"ungulate",b:"#e6dfcf",c:"#4a4038",p:"plain",x:["horns"]}],
["goat","goats?","goat",60,60,CP,{a:"ungulate",b:"#b9a68a",c:"#4a3c2c",p:"mottled",x:["horns"]}],
["reddeer","red deer|deer|elks?","red deer",241,68,CE,{a:"ungulate",b:"#9a5f38",c:"#d8bf98",p:"countershade",x:["horns"]}],
["sika","sika( deer)?","sika deer",50,64,CE,{a:"ungulate",b:"#a5683a",c:"#f0e4cc",p:"spots",x:["horns"]}],
["giraffe","giraffes?","giraffe",1000,30,RU,{a:"ungulate",b:"#d9b272",c:"#8a5426",p:"mottled",n:1.6,l:1.35}],
["pig","pigs?|hogs?","domestic pig",150,38,[["Sus",.5],...AR],{a:"hippo",b:"#e0a898",c:"#b87868",p:"plain"}],
["boar","(wild )?boars?","wild boar",90,38,[["Sus",.5],...AR],{a:"hippo",b:"#5a4a3c",c:"#2e251e",p:"plain",x:["tusks"]}],
["dolphin","(bottlenose )?dolphins?","bottlenose dolphin",300,44,[["dolphin",10],...DE],{a:"cetacean",b:"#8195a3",c:"#d6dde0",p:"countershade"}],
["fkw","false killer whales?","false killer whale",1500,44,[["dolphin",10],...DE],{a:"cetacean",b:"#33383d",c:"#5a6268",p:"plain"}],
["orca","orcas?|killer whales?","orca",5630,44,[["dolphin",10],...DE],{a:"cetacean",b:"#15181b",c:"#f2f2ee",p:"countershade"}],
["narwhal","narwhals?","narwhal",940,44,[["narwhal and beluga",5],...DE],{a:"cetacean",b:"#8f9691",c:"#3a3f3d",p:"spots"}],
["beluga","belugas?","beluga",1300,44,[["narwhal and beluga",5],...DE],{a:"cetacean",b:"#eef0ea",c:"#cfd6d2",p:"plain"}],
["bluewhale","blue whales?|whales?","blue whale",154000,44,[["rorqual",8],...WH],{a:"cetacean",b:"#5f7f95",c:"#9ab2c0",p:"mottled"}],
["finwhale","fin whales?","fin whale",47500,44,[["rorqual",8],...WH],{a:"cetacean",b:"#4a545c",c:"#dfe4e4",p:"countershade"}],
["human","humans?|person|people|man|woman|homo sapiens","human",65,46,[["Homo",.6],...HP],{a:"human",b:"#a9764f",c:"#3a2618",p:"plain"}],
["neanderthal","neanderthals?|denisovans?","Neanderthal",75,46,[["Homo",.6],...HP],{a:"human",b:"#c69a78",c:"#7a4a2a",p:"plain"}],
["chimp","chimp(s|anzees?)?","chimpanzee",45,48,[["chimpanzee and bonobo",1.8],...HP],{a:"primate",b:"#2c2622",c:"#8a6a54",p:"plain"}],
["bonobo","bonobos?","bonobo",35,48,[["chimpanzee and bonobo",1.8],...HP],{a:"primate",b:"#1f1b19",c:"#7a5c4a",p:"plain"}],
["gorilla","gorillas?","gorilla",113,48,AF,{a:"primate",b:"#26262a",c:"#6a6a70",p:"plain"}],
["orangutan","orang-?utans?","orangutan",53,48,GA,{a:"primate",b:"#a8552a",c:"#5c2e16",p:"plain"}],
["baboon","baboons?","olive baboon",20,42,[["baboon and gelada",4.5],["baboon and macaque",9],...CT],{a:"primate",b:"#8a7d5c",c:"#4a4230",p:"plain"}],
["gelada","geladas?","gelada",15,42,[["baboon and gelada",4.5],["baboon and macaque",9],...CT],{a:"primate",b:"#6a4a32",c:"#6b4a30",p:"plain",x:["mane"]}],
["macaque","macaques?|monkeys?","rhesus macaque",7,42,[["baboon and macaque",9],...CT],{a:"primate",b:"#a08a66",c:"#c89a86",p:"plain"}],
["mouse","mouse|mice","mouse",0.019,40,[["mouse and rat",12],["Rodentia",60],...GL],{a:"rodent",b:"#8a7a68",c:"#d8cbb8",p:"countershade"}],
["rat","rats?","rat",.3,42,[["mouse and rat",12],["Rodentia",60],...GL],{a:"rodent",b:"#6a5c4e",c:"#b8a890",p:"countershade"}],
["rabbit","rabbits?|bunn(y|ies)","rabbit",1.6,44,[["rabbit and hare",12],...GL],{a:"rodent",b:"#a08c72",c:"#efe6d6",p:"countershade",e:"long",t:"stub"}],
["hare","hares?","hare",4,48,[["rabbit and hare",12],...GL],{a:"rodent",b:"#9a7a52",c:"#efe2ca",p:"countershade",e:"long",t:"stub",l:1.25}],
["afele","african elephants?|elephants?","African elephant",3825,56,EL,{a:"proboscid",b:"#8a8580",c:"#5c5854",p:"plain"}],
["asele","asian elephants?","Asian elephant",3270,56,[["Asian elephant and mammoth",6.5],...EL],{a:"proboscid",b:"#77726e",c:"#c89a8a",p:"plain"}],
["mammoth","mammoths?","woolly mammoth",6000,58,[["Asian elephant and mammoth",6.5],...EL],{a:"proboscid",b:"#6a4026",c:"#3a2214",p:"plain",x:["tusks"]}],
["kangaroo","kangaroos?|wallab(y|ies)","red kangaroo",39,20,[TH,MM,AM,V],{a:"marsupial",b:"#b0703f",c:"#e8d3b8",p:"countershade"}],
["platypus","platypus(es)?","platypus",1.5,52,[MM,AM,V],{a:"monotreme",b:"#5a4230",c:"#9a7a58",p:"countershade"}],
["chicken","chickens?|hens?|roosters?","chicken",2,78,PH,{a:"theropod",b:"#b5622e",c:"#d8322a",p:"plain",x:["crest"]}],
["pheasant","pheasants?","pheasant",1.2,82,PH,{a:"theropod",b:"#a8662c",c:"#1f6a4a",p:"spots"}],
["turkey","turkeys?","turkey",8,80,PH,{a:"theropod",b:"#4a3a2e",c:"#c0402e",p:"bands"}],
["guineafowl","guinea ?fowls?","guinea fowl",1.5,78,LF,{a:"theropod",b:"#4a4c55",c:"#e8e8ee",p:"spots",x:["crest"]}],
["duck","ducks?|mallards?","mallard duck",1.2,80,WF,{a:"corvid",b:"#8a7a66",c:"#1f7a4e",p:"plain"}],
["goose","goose|geese","greylag goose",3.5,80,GS,{a:"corvid",b:"#9a9086",c:"#e08a3a",p:"plain"}],
["swan","swans?","mute swan",10,80,GS,{a:"corvid",b:"#f4f2ec",c:"#e8803a",p:"plain"}],
["peregrine","peregrines?|falcons?","peregrine falcon",.9,50,[["Falco",2.1],["falcon and parrot",60],...BI],{a:"raptor",b:"#5a6675",c:"#e8dcc4",p:"bands"}],
["gyrfalcon","gyrfalcons?","gyrfalcon",1.5,52,[["Falco",2.1],["falcon and parrot",60],...BI],{a:"raptor",b:"#e6e4de",c:"#4a4a4a",p:"spots"}],
["eagle","eagles?","golden eagle",5,62,[["land bird",65],...BI],{a:"raptor",b:"#5a3d24",c:"#c8963a",p:"plain"}],
["owl","owls?","barn owl",.5,92,[["land bird",65],...BI],{a:"raptor",b:"#d8b070",c:"#f4ecdc",p:"spots"}],
["crow","crows?|ravens?","carrion crow",.5,80,[["Corvus crow",.1],["songbird",40],["falcon and parrot",60],...BI],{a:"corvid",b:"#1c1d22",c:"#3a3c48",p:"plain"}],
["hoodedcrow","hooded crows?","hooded crow",.5,80,[["Corvus crow",.1],["songbird",40],["falcon and parrot",60],...BI],{a:"corvid",b:"#8e8e8a",c:"#1c1d22",p:"countershade"}],
["canary","canar(y|ies)","canary",.02,80,[["finch",9],["songbird",40],["falcon and parrot",60],...BI],{a:"corvid",b:"#f0cf3a",c:"#d8a020",p:"plain"}],
["goldfinch","goldfinch(es)?|finch(es)?","goldfinch",.016,80,[["finch",9],["songbird",40],["falcon and parrot",60],...BI],{a:"corvid",b:"#b08a58",c:"#c8282a",p:"bands"}],
["bluemacaw","(blue )?macaws?|parrots?","blue-and-yellow macaw",1,70,[["Ara macaw",5],["falcon and parrot",60],...BI],{a:"parrot",b:"#2a78c8",c:"#f0b82a",p:"plain"}],
["scarletmacaw","scarlet macaws?","scarlet macaw",1,70,[["Ara macaw",5],["falcon and parrot",60],...BI],{a:"parrot",b:"#c8282e",c:"#f0c22a",p:"plain"}],
["trex","t\\.? ?rex|tyrannosaur(us|s)?( rex)?","Tyrannosaurus rex",8000,null,[["coelurosaur dinosaur",165],...DI],{a:"theropod",b:"#6a5a3a",c:"#3a2f1e",p:"bands"}],
["crocodile","crocodiles?|crocs?","saltwater crocodile",400,34,CY,{a:"croc",b:"#6c6a42",c:"#33321e",p:"mottled"}],
["siamcroc","siamese crocodiles?","Siamese crocodile",60,30,CY,{a:"croc",b:"#86804a",c:"#3a3820",p:"bands"}],
["alligator","alligators?|gators?","American alligator",250,32,CR,{a:"croc",b:"#3c3f36",c:"#1d1f1a",p:"plain"}],
["cornsnake","corn ?snakes?|snakes?","corn snake",.7,36,CO,{a:"snake",b:"#d0713a",c:"#7a2418",p:"mottled"}],
["kingsnake","king ?snakes?","kingsnake",1,36,CO,{a:"snake",b:"#1f1d1c",c:"#efe6cc",p:"bands"}],
["python","pythons?","ball python",1.5,36,SN,{a:"snake",b:"#8a6a3a",c:"#2a1d10",p:"mottled"}],
["cobra","cobras?","king cobra",6,36,SN,{a:"snake",b:"#6a6440",c:"#d8cfa0",p:"bands"}],
["marineiguana","marine iguanas?","marine iguana",3,36,[["Galápagos iguana",4.5],...IA],{a:"lizard",b:"#3a3a3c",c:"#9a4a3a",p:"mottled"}],
["landiguana","land iguanas?|iguanas?|lizards?","Galápagos land iguana",8,36,[["Galápagos iguana",4.5],...IA],{a:"lizard",b:"#c89a3a",c:"#7a4a24",p:"plain"}],
["gecko","geckos?","gecko",.05,38,[["iguana and gecko",190],...SQ],{a:"lizard",b:"#8ab06a",c:"#d0603a",p:"spots"}],
["komodo","komodo dragons?|komodos?|monitor lizards?","Komodo dragon",70,40,AG,{a:"lizard",b:"#6b6250",c:"#3d372c",p:"plain"}],
["anole","anoles?","green anole",.004,36,IA,{a:"lizard",b:"#5fae3f",c:"#d8587a",p:"plain"}],
["beardeddragon","bearded dragons?","bearded dragon",.4,32,AC,{a:"lizard",b:"#b8935a",c:"#6e4f2c",p:"mottled"}],
["chameleon","chameleons?","veiled chameleon",.12,24,AC,{a:"lizard",b:"#4f9a4a",c:"#d9b83a",p:"bands"}],
["skink","(blue-?tongued? )?skinks?","blue-tongued skink",.49,32,SQ,{a:"lizard",b:"#a88a5a",c:"#4a3420",p:"bands"}],
["slowworm","slow-? ?worms?|glass lizards?|legless lizards?","slow worm",.02,44,AG,{a:"lizard",b:"#a8794a",c:"#5a3c24",p:"plain"}],
["tuatara","tuataras?","tuatara",.5,36,SQ.slice(1),{a:"lizard",b:"#7a7a5a",c:"#c9c39a",p:"spots"}],
["greenturtle","(green )?(sea )?turtles?|tortoises?","green sea turtle",160,56,TU,{a:"turtle",b:"#6a7a4a",c:"#3a4426",p:"plain"}],
["loggerhead","loggerheads?","loggerhead turtle",120,56,TU,{a:"turtle",b:"#a0643a",c:"#5a3620",p:"plain"}],
["axolotl","axolotls?","axolotl",.15,28,[["mole salamander",5],["amphibian",290],["land vertebrate",350],BF,JV,V],{a:"salamander",b:"#e8b8b8",c:"#d0586a",p:"plain",x:["gills"]}],
["tigersal","tiger salamanders?|salamanders?","tiger salamander",.12,28,[["mole salamander",5],["amphibian",290],["land vertebrate",350],BF,JV,V],{a:"salamander",b:"#26241c",c:"#e8c23a",p:"spots"}],
["frog","frogs?|toads?","common frog",.03,26,[["amphibian",290],["land vertebrate",350],BF,JV,V],{a:"frog",b:"#7a8a3a",c:"#3a4418",p:"spots"}],
["salmon","salmons?","Atlantic salmon",5,58,[["Salmo",10],...TE],{a:"fish",b:"#8a9aa5",c:"#4a5560",p:"spots"}],
["trout","trouts?","brown trout",2,80,[["Salmo",10],...TE],{a:"fish",b:"#a08a4a",c:"#8a3a24",p:"spots"}],
["goldfish","gold ?fish(es)?","goldfish",.2,100,[["carp family",10],...TE],{a:"fish",b:"#f08a2a",c:"#f8d8a0",p:"plain"}],
["carp","carps?|koi","common carp",4,100,[["carp family",10],...TE],{a:"fish",b:"#8a7a42",c:"#4a4220",p:"plain"}],
["sturgeon","sturgeons?","Russian sturgeon",30,250,[["sturgeon and paddlefish",184],FI,BF,JV,V],{a:"fish",b:"#5c5f5a",c:"#d8d4c4",p:"countershade"}],
["paddlefish","paddle ?fish","American paddlefish",25,120,[["sturgeon and paddlefish",184],FI,BF,JV,V],{a:"fish",b:"#6a7580",c:"#aeb8c0",p:"plain"}],
["blacktip","(blacktip )?sharks?","common blacktip shark",60,86,[["Carcharhinus",4],["shark",170],JV,V],{a:"shark",b:"#7c8890",c:"#1f2428",p:"countershade"}],
["ausblacktip","australian blacktips?","Australian blacktip shark",40,86,[["Carcharhinus",4],["shark",170],JV,V],{a:"shark",b:"#8c8a76",c:"#2a2820",p:"countershade"}],
["hammerhead","hammerheads?","hammerhead shark",200,86,[["shark",170],JV,V],{a:"shark",b:"#8a8468",c:"#d8d4c0",p:"countershade"}],
["octopus","octop(us|uses|i)","octopus",3,60,[["mollusc",540],["animals with two-sided bodies",570]],{a:"cephalopod",b:"#b05a3a",c:"#e8b890",p:"spots"}],
["spider","spiders?|tarantulas?","tarantula",.05,40,[["arthropod",540],["animals with two-sided bodies",570]],{a:"spider",b:"#3a2a20",c:"#c06a2a",p:"bands"}],
["bee","bees?|honeybees?","honeybee",.0001,32,[["insect",400],["arthropod",540],["animals with two-sided bodies",570]],{a:"ant",b:"#c8922a",c:"#1f1810",p:"bands"}],
["ant","ants?","ant",.000005,28,[["insect",400],["arthropod",540],["animals with two-sided bodies",570]],{a:"ant",b:"#4a1f14",c:"#a04a2a",p:"plain"}]
];
R.forEach(r=>{const has=r[5].some(p=>p[0]==="Vertebrata");if(has)r[5]=[...r[5],["animals with two-sided bodies",570]]});
PB.SPECIES=R.map(([k,w,n,kg,chr,p,look])=>({k,re:new RegExp("\\b("+w+")\\b"),n,kg,chr,p,look}));
const K=PB.KNOWNHY=PB.KNOWNHY||{},add=(a,b,n,t,f)=>{K[[a,b].sort().join("|")]=[n,t,f]};
Object.keys(K).forEach(k=>{if(k==="chicken|duck"||k==="coyote|dog"||k==="dolphin|fkw")delete K[k]});
[["dog","coyote","coydog","Fertile, though breeding seasons rarely match.",1],["dolphin","fkw","wholphin","Born in Hawaii in 1985, and fertile. The two look very different but have matching chromosome numbers.",1],["wildcat","cat","domestic × wildcat","So common that Scottish wildcats are now nearly all part house cat.",1],["cat","leopardcat","Bengal cat","The first few generations of males are sterile; later ones breed normally.",1],["cat","serval","Savannah cat","Males are usually sterile for the first four generations or so. The parents split about 8.5 million years ago, one of the widest gaps among cats.",0],["lynx","bobcat","blynx","Found in the wild in Maine, Minnesota and New Brunswick.",1],["leopard","puma","pumapard","Bred at a German zoo around 1900. The cubs were dwarfed and died young.",0],["jackal","dog","jackal-dog","Bred in Russia as airport sniffer dogs (the Sulimov dog).",1],["jackal","wolf","jackal × wolf","Rare; gene traces show it has happened in the wild.",1],["dog","pampasfox","dogxim","One animal, found in Brazil in 2021 after a road accident and confirmed by its DNA.",0],["blackbear","brownbear","black × brown bear","Reported in zoos; very rare.",0],["camel","bactrian","tulu","Bigger and stronger than either parent, and used as a pack animal for over 2,000 years.",1],["yak","cow","dzo","Males are sterile, females fertile. A mainstay of Himalayan farming.",0],["reddeer","sika","red × sika hybrid","Common in parts of Scotland and Ireland, where it blurs both species.",1],["pig","boar","boar-pig","The same species (Sus scrofa), so fully fertile.",1],["bluewhale","finwhale","flue whale","Several found in the wild. At least one was pregnant.",1],["narwhal","beluga","narluga","One skull from Greenland, confirmed by DNA in 2019. Its teeth were halfway between the parents'.",0],["human","neanderthal","early modern human × Neanderthal","People outside Africa carry about 1–2% Neanderthal DNA, and a bone from Denisova Cave belonged to a girl with a Neanderthal mother and a Denisovan father.",1],["chimp","bonobo","chimpanzee × bonobo","Born in captivity; their genomes show old mixing in the wild.",1],["baboon","gelada","baboon × gelada","Recorded in captivity and in the wild in Ethiopia.",0],["baboon","macaque","rheboon","Born in research colonies; sterile.",0],["afele","asele","Motty","A single calf born at Chester Zoo in 1978. He lived 10 days.",0],["chicken","pheasant","chicken × pheasant","Occurs, and is sterile.",0],["chicken","turkey","turkey × chicken (by insemination)","Very few hatch and they rarely survive.",0],["chicken","guineafowl","guin-hen","Sterile, and hatched despite about 47 million years apart.",0],["goose","swan","swoose","Rare, usually sterile.",0],["duck","goose","duck × goose","Reported a few times; most eggs fail.",0],["peregrine","gyrfalcon","gyr-peregrine","Fertile, and popular in falconry.",1],["crow","hoodedcrow","carrion × hooded crow","They interbreed along a narrow strip across Europe where their ranges meet.",1],["canary","goldfinch","goldfinch mule","Kept for its song; almost always sterile.",0],["bluemacaw","scarletmacaw","Catalina macaw","Fertile.",1],["crocodile","siamcroc","saltwater × Siamese crocodile","Fertile and widely farmed, which threatens pure Siamese crocodiles.",1],["cornsnake","kingsnake","jungle corn snake","Fertile, although the two look nothing alike and kingsnakes eat other snakes.",1],["marineiguana","landiguana","pink-and-black hybrid iguana","Found on South Plaza island. Sterile, it seems, and it has claws that let it climb cacti.",0],["greenturtle","loggerhead","green × loggerhead turtle","Found on beaches in Brazil and elsewhere, across a gap of tens of millions of years. Reptile genomes change slowly.",1],["axolotl","tigersal","axolotl × tiger salamander","Fertile. Lab axolotls carry some tiger salamander DNA from a 1960s cross.",1],["salmon","trout","salmon × trout","Happens in rivers and on farms; mostly sterile.",0],["goldfish","carp","goldfish × carp","Common in ponds, usually sterile.",0],["sturgeon","paddlefish","sturddlefish","Made by accident in Hungary in 2020. The parents' lines split about 184 million years ago, probably the widest gap of any known backboned hybrid.",0],["blacktip","ausblacktip","hybrid blacktip shark","Dozens found off Australia in 2012, many generations deep.",1]].forEach(x=>add(...x));
const sig=(x,n=2)=>Number(x.toPrecision(n)).toLocaleString("en-GB"),ago=d=>d<1?sig(d*1000)+" thousand":sig(d)+" million",An=n=>/^[aeiou]/i.test(n)?"an "+n:"a "+n;
const cls=s=>{const h=n=>s.p.some(x=>x[0]===n);return h("Mammalia")?"mammal":h("bird")?"bird":s.k==="trex"?"dino":h("Squamata")||h("archosaur")||h("sea turtle")?"reptile":h("amphibian")?"amphibian":h("bony vertebrate")||h("shark")?"fish":"invert"};
/* rough limits in million years: [often fertile, possible, very unlikely] */
const LIM={mammal:[2,6.6,11],bird:[8,22,50],reptile:[12,30,65],amphibian:[8,20,40],fish:[8,25,60],invert:[2,6,12],dino:[8,22,50]};
PB.hybrid=(k1,k2)=>{const A=PB.SPECIES.find(s=>s.k===k1),B=PB.SPECIES.find(s=>s.k===k2);if(!A||!B)return null;
 if(A.k===B.k)return{a:A,b:B,same:true,div:0,clade:"the same species",lines:[`Two ${A.n}s are the same species, so they can breed.`],verdict:"Yes",level:4,fertile:true};
 let div=600,clade="animals";for(const[n,t]of A.p)if(B.p.some(q=>q[0]===n)){div=t;clade=n;break}
 const kn=K[[A.k,B.k].sort().join("|")],yes=kn&&kn[0]!=="none",ca=cls(A),cb=cls(B),same=ca===cb,L=LIM[ca],ratio=Math.max(A.kg,B.kg)/Math.min(A.kg,B.kg),lines=[];
 lines.push(`Their family lines split about ${ago(div)} years ago.`);
 let level;if(yes){level=kn[2]?4:3;lines.push(`This one is real: the ${kn[0].replace(/^the /,"")}. ${kn[1]}`)}
 else if(kn){level=0;lines.push(kn[1])}
 else level=!same?0:div<=L[0]?3:div<=L[1]?2:div<=L[2]?1:0;
 if(A.chr&&B.chr&&level>0)lines.push(A.chr===B.chr?`Both have ${A.chr} chromosomes, so they can at least pair up. The genes on them still have to work together.`:`They have ${A.chr} and ${B.chr} chromosomes. When a hybrid makes its own eggs or sperm, the sets cannot pair neatly, which is a common cause of sterility${yes&&kn[2]?" (though not here)":""}.`);
 if(!yes){if(level===0)lines.push(same?`${ca==="mammal"?"Mammal embryos depend on a placenta, where the two parents' genes must agree. Beyond roughly 10 million years apart they don't.":"Nothing this far apart has ever been known to hybridise in this group."}`:`${An(A.n)[0].toUpperCase()+An(A.n).slice(1)} is ${ca==="invert"||ca==="fish"||ca==="amphibian"||ca==="dino"?"built on a different plan":An(ca)}${ca==="invert"||ca==="fish"||ca==="amphibian"||ca==="dino"?" from":" and"} the ${B.n}${ca==="invert"||ca==="fish"||ca==="amphibian"||ca==="dino"?"":cb==="invert"?" is not even a backboned animal":" is "+An(cb==="dino"?"dinosaur":cb)}. The egg would not recognise the sperm, and the two sets of instructions for building a body would clash.`);
  else if(level===1)lines.push("There is no confirmed case. A few hybrids at this distance exist in related animals, usually weak and sterile.");
  else if(level===2)lines.push(ca==="mammal"?"No confirmed case, but other mammals this far apart have managed it. Expect sterile males (Haldane's rule: the sex with two different sex chromosomes suffers first).":"No confirmed case in the lab's records, but this group often stays compatible at such distances.");
  else lines.push("No record in the lab, but relatives this close usually can, often with fertile young.")}
 if(ratio>8&&level>0)lines.push(`Size is a problem too: one weighs about ${sig(ratio)} times as much as the other${ratio<100?", so it would probably take artificial insemination":""}.`);
 if(A.k==="trex"||B.k==="trex"||A.k==="mammoth"||B.k==="mammoth"){level=Math.min(level,div<8?1:0);lines.push("One parent is extinct"+(/mammoth/.test(A.k+B.k)?". Projects to 'bring back' mammoths would edit mammoth genes into Asian elephant cells, which is not a hybrid in the usual sense.":", and no usable DNA survives from the age of dinosaurs."))}
 const verdict=yes?(kn[2]?"Yes, and the young can breed":"Yes, but the young are usually sterile or weak"):["No","Very unlikely","Possibly, but probably sterile","Probably"][level];
 return{a:A,b:B,div,clade,known:kn,real:!!yes,verdict,level,fertile:!!(yes&&kn[2])||!yes&&level===3,lines}};
/* a drawing of a species, and of a blend of two */
const form1=s=>{const L=s.look,sp=PB.evolve(Object.assign({},PB.DEFAULT,{anc:L.a,biome:PB.ANC[L.a].aquatic?"ocean":"savanna",size:String(s.kg),time:.01})),f=JSON.parse(JSON.stringify(sp.form));f.base=L.b;f.acc=L.c;f.pat=L.p;f.ex=[...new Set([...(L.x||[]),...f.ex.filter(x=>x==="fangs"||x==="whiskers")])];if(L.e)f.ears=L.e;if(L.t)f.tail=L.t==="stub"?"short":L.t;if(L.l)f.legs=L.l;if(L.n)f.neck=L.n;return{f,sp}};
PB.speciesForm=s=>form1(s);
PB.hybridForm=(A,B)=>{const[p,q]=A.kg>=B.kg?[A,B]:[B,A],P=form1(p),Q=form1(q),f=P.f,g=Q.f;f.base=PB.rk.mix(f.base,g.base,.5);f.acc=PB.rk.mix(f.acc,g.acc,.5);if(f.pat==="plain"||g.pat!=="plain"&&g.pat!=="countershade")f.pat=g.pat;f.legs=(f.legs+g.legs)/2;f.neck=(f.neck+g.neck)/2;f.bulk=(f.bulk+g.bulk)/2;if(g.ears!=="none"&&f.ears!=="none")f.ears=g.ears;f.ex=[...new Set([...f.ex,...g.ex])];if(P.sp.plan!==Q.sp.plan&&!/swimmer/.test(P.sp.plan+Q.sp.plan)&&g.cov!==f.cov)f.cov=g.cov;
 const kg=/lion\|tiger/.test([A.k,B.k].sort().join("|"))?320:Math.sqrt(A.kg*B.kg);return{f,kg,from:p,with:q}};
}
