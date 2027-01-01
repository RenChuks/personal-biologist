/* Words for Futures: the ready-made worlds, why each answer works, what it costs, and a real animal that did it */
window.PB=window.PB||{};
(()=>{"use strict";
const L=(u,t)=>`<a href="${u}" target="_blank" rel="noopener">${t}</a>`;
PB.FSCN=[
 {id:"iceage",n:"An ice age",d:"12 °C colder, with longer hungry winters.",E:{temp:-12,lean:1.75},over:200,gens:3000},
 {id:"century",n:"A century of warming",d:"4 °C hotter and drier within 100 years.",E:{temp:4,water:75,lean:1.5},overY:100,Y:300},
 {id:"heavy",n:"A heavier planet",d:"Everything weighs 1.8 times as much.",E:{g:1.8},gens:3000},
 {id:"small",n:"A small cold planet",d:"Light gravity, thin air, bitter cold.",E:{g:.5,air:65,temp:-15},over:50,gens:3000},
 {id:"cave",n:"Life in the dark",d:"Sealed in a cave with half the food and no hunters.",E:{light:0,food:50,hunt:0},over:20,gens:5000},
 {id:"island",n:"A small island",d:"No hunters, and food for a third as many.",land:1,E:{hunt:0,food:35},N:3000,over:100,gens:3000},
 {id:"drought",n:"A drought that never ends",d:"A third of the water, and tougher plants.",land:1,E:{water:35,coarse:1.5},over:50,gens:2000},
 {id:"peak",n:"Up the mountain",d:"Air at 4,500 m, and 15 °C colder.",E:{air:57,temp:-15},over:20,gens:2000},
 {id:"poison",n:"Poisoned ground",d:"Poison at ten times the harmless dose.",E:{poison:10},gens:1000},
 {id:"plague",n:"A new disease",d:"Five times as deadly as anything they know.",E:{plague:5},gens:1000},
 {id:"hunters",n:"New hunters arrive",d:"Three times as many, all at once.",E:{hunt:3},gens:1500},
 {id:"trophy",n:"Hunted for the biggest",d:"People shoot 30% of each generation, largest first.",E:{trophy:30},gens:100},
 {id:"flood",n:"The land floods",d:"Most of the day is spent swimming.",E:{wade:60},over:50,gens:3000},
 {id:"seeds",n:"Only hard food left",d:"What is left is two and a half times harder to break.",E:{tough:2.5},over:5,gens:800},
 {id:"city",n:"The city moves in",d:"People everywhere, and strange food.",E:{town:2.5,coarse:1.25},over:20,gens:500},
 {id:"snow",n:"The ground turns white",d:"Their colours now stand out.",E:{ground:80},gens:1000,tone:"pale"},
 {id:"swing",n:"A climate that keeps swinging",d:"12 °C colder, then back, every 40 generations.",E:{temp:-12},cyc:40,gens:2000},
 {id:"none",n:"Nothing changes",d:"The control. Only luck is at work.",E:{},gens:2000}];
/* why an answer works, by pressure: temp- is colder, temp+ warmer and so on */
PB.FWHY={
 "temp-":{"coat+":"a thicker coat keeps heat in","fat+":"fat keeps heat in and feeds them when nothing else does","size+":"big bodies lose heat more slowly for their weight","legs-":"short legs lose less heat","vent-":"keeping blood away from the skin saves heat","thrift-":"burning more fuel makes more heat","heat-":"their chemistry now works best in the cold"},
 "temp+":{"vent+":"sweat, panting and bare skin carry heat away","coat-":"less insulation lets heat out","size-":"small bodies shed heat faster","legs+":"long legs shed heat","heat+":"their chemistry now works best in the heat"},
 water:{"dry+":"kidneys and skin hold on to more water","size+":"big bodies dry out more slowly","thrift+":"slower breathing loses less water","vent-":"less sweating saves water"},
 air:{"air+":"blood and muscle pull more oxygen from thin air","thrift+":"slower bodies need less oxygen","speed-":"less sprinting needs less oxygen"},
 light:{"sense+":"smell, hearing and touch still work in the dark","eyes+":"bigger eyes gather more of the light that is left","eyes-":"eyes cost energy and do nothing in the dark"},
 "hunt+":{"speed+":"they get away more often","legs+":"longer legs run faster","guard+":"they are harder to bite through","match+":"they are harder to spot","sense+":"they notice hunters sooner","pace+":"they breed before they are caught","calm-":"they run sooner","size+":"they are too big to bring down","size-":"they are small enough to hide"},
 "hunt-":{"guard-":"armour costs food and has nothing left to stop","speed-":"escape muscles cost food and are no longer used","legs-":"running legs no longer pay","calm+":"running from nothing wastes time","size+":"small animals no longer need to hide","size-":"being big no longer keeps them safe","sense-":"watching for hunters no longer pays"},
 food:{"size-":"small bodies need less food","thrift+":"they burn less at rest","guard-":"thin armour costs less to grow","speed-":"smaller muscles cost less to feed","immune-":"a cheaper defence saves food","pace-":"breeding later costs less each year","gut-":"a simple gut costs less to run","fat-":"a lean body costs less to carry"},
 lean:{"fat+":"stored fat carries them through","thrift+":"they burn their stores more slowly","size+":"big bodies starve more slowly"},
 tough:{"jaw+":"stronger bites break the food","size+":"bigger animals bite harder"},
 coarse:{"gut+":"a stronger gut gets more from poor food","size+":"bigger guts hold food for longer","thrift+":"they can live on less"},
 plague:{"immune+":"more of them survive the infection"},poison:{"detox+":"they break the poison down, or stop it reaching its target"},
 wade:{"swim+":"webbing, paddles and better strokes save energy","air+":"they can stay under for longer","fat+":"fat floats and keeps them warm","legs-":"short legs drag less"},
 ground:{"match+":"hunters stop seeing them"},
 "g+":{"stout+":"thicker bones carry the extra weight","size-":"small bodies put less load on each bone","legs-":"short legs bend less, so they break less","speed+":"stronger flight muscle keeps them in the air"},
 "g-":{"stout-":"bones no longer need to be so heavy","size+":"the ground can carry bigger bodies","legs+":"long legs are safe when falls are soft","speed-":"flying takes less muscle"},
 trophy:{"size-":"small ones are not worth shooting","horn-":"people leave the ones without trophies","pace+":"they breed before they are big enough to shoot"},
 town:{"calm+":"calm animals eat while nervous ones hide","gut+":"a tough gut copes with strange food"}};
PB.FCOST={
 "size+":"Each one eats more, so the same land feeds fewer of them.","size-":"Cold nights, long fasts and hunters all get more dangerous.","legs+":"Long legs lose heat and break more easily.","legs-":"Walking far costs more, and running gets slower.",
 "stout+":"Heavier legs take more work to swing.","stout-":"Those legs would snap under the old weight.","coat+":"It overheats on warm days.","coat-":"Cold nights cost more food.","vent+":"It loses water and warmth all the time.","vent-":"It overheats when it runs.",
 "heat+":"It is slow and weak in the old climate.","heat-":"A heatwave can now kill it.","fat+":"More to carry, so easier to catch.","fat-":"It starves sooner.","thrift+":"Slower growth and less stamina.","thrift-":"It needs more food every day.",
 "dry+":"Kidneys that work harder use energy.","dry-":"It needs to drink more often.","air+":"Thicker blood or bigger lungs cost energy and can strain the heart.","air-":"It tires sooner.","eyes+":"Eyes are some of the most expensive tissue a body has.","eyes-":"If the light comes back, its sight does not.",
 "sense+":"More brain and nerve to feed.","sense-":"It notices danger later.","jaw+":"A heavier head to carry.","jaw-":"Hard food is out of reach.","gut+":"A big gut is heavy and hungry.","gut-":"It can only live on good food.","speed+":"Big muscles cost food every day.","speed-":"Helpless if fast hunters come back.",
 "guard+":"Heavy, slow and costly to grow.","guard-":"Helpless if hunters come back.","match+":"It stands out everywhere else.","match-":"It is easier to spot.","horn+":"Costly to grow and heavy to carry.","horn-":"It loses fights over mates.","detox+":"The defence costs energy even where there is no poison.","detox-":"A small dose is now dangerous.",
 "immune+":"A strong defence costs food and can turn on its owner.","immune-":"The next disease hits harder.","pace+":"Young parents are smaller and raise weaker young.","pace-":"Numbers recover slowly after a bad year.","swim+":"It is clumsier on land.","swim-":"Rivers become walls.","calm+":"Easy to kill if hunters come back.","calm-":"It runs from harmless things and loses feeding time."};
/* how sure: 1 watched in living populations, 2 written in fossils or genes, 3 worked out from physics and bodies, 4 unknown */
PB.FLV=[null,["Seen happening","People have watched living populations do this."],["In fossils or genes","The change is recorded, but nobody watched it."],["Reasoned","It follows from physics and how bodies work. No animal has shown it."],["Unknown","Nobody knows."]];
PB.FREAL={
 "size+":[2,`The earliest horses shrank by about 30% as the world warmed 56 million years ago, then ${L("https://repository.si.edu/items/f19712d9-fd2c-4628-9586-c7eb26e7d810","grew by 76%")} as it cooled again.`],
 "hunt-|size+":[2,`On islands with few hunters, small mammals, birds and reptiles ${L("https://www.nature.com/articles/s41559-021-01426-y","tend to grow")}, while large ones shrink.`],
 "size-":[2,`Red deer cut off on the island of Jersey shrank to ${L("https://www.nature.com/articles/342539a0.pdf","a sixth of their weight")} in under 6,000 years.`],
 "legs+":[1,`When people put a hunting lizard on small islands, the brown anoles that lived through the first six months had ${L("https://dash.harvard.edu/entities/publication/73120378-7ff5-6bd4-e053-0100007fdf3b","longer legs")}.`],
 "legs-":[1,`Brown anoles hunted off the ground moved up onto thin twigs. Six months later the survivors had ${L("https://dash.harvard.edu/entities/publication/73120378-7ff5-6bd4-e053-0100007fdf3b","shorter legs")}.`],
 "stout+":[3,"Nothing has ever lived under a different gravity. The nearest clue is that heavy land animals have thicker leg bones for their length than light ones."],
 "stout-":[3,"Nothing has ever lived under a different gravity. Astronauts lose bone in orbit, but that is one body adjusting, not evolution."],
 "coat+":[2,`Woolly mammoths carried ${L("https://pure.psu.edu/en/publications/elephantid-genomes-reveal-the-molecular-bases-of-woolly-mammoth-a/","changed genes")} for hair, skin, fat and feeling temperature that living elephants lack.`],
 "coat-":[1,`Some tropical cattle carry ${L("https://pmc.ncbi.nlm.nih.gov/articles/PMC4284646","one changed gene")} that gives them a short, slick coat and keeps them cooler.`],
 "vent+":[1,`The beaks of several Australian parrots have ${L("https://openresearch-repository.anu.edu.au/items/7f9dfa8b-6e80-49c9-938b-85e5c0b45623","grown by 4 to 10%")} since 1871. Beaks shed heat, though nobody has proved that warming is the cause.`],
 "heat+":[1,`Water fleas hatched from 1960s lake mud were ${L("https://nora.nerc.ac.uk/id/eprint/510730/","less heat-proof")} than ones hatched from mud laid down in the 2000s. The difference is in their genes.`],
 "heat-":[1,`After the freezing winter of 2013 to 2014, green anoles in the far south of Texas could ${L("https://collaborate.princeton.edu/en/publications/winter-storms-drive-rapid-phenotypic-regulatory-and-genomic-shift/","stand more cold")} than before it.`],
 "fat+":[2,`Polar bears split from brown bears under 500,000 years ago. The strongest mark of selection in their genes is on one that ${L("https://pmc.ncbi.nlm.nih.gov/articles/PMC4089990","handles fat in the blood")}.`],
 "thrift+":[2,`Most cave animals ${L("https://legacy.caves.org/pub/journal/PDF/V47/v47n2-Huppop.htm","burn less energy")} than their relatives above ground.`],
 "dry+":[2,"Kangaroo rats can live without drinking. They use the water their own bodies make from dry seeds, and lose very little of it."],
 "air+":[2,`Deer mice from high mountains have blood that ${L("https://ui.adsabs.harvard.edu/abs/2009PNAS..10614450S","holds oxygen more tightly")} than lowland mice of the same species.`],
 "eyes+":[2,"Tarsiers hunt at night with eyes that each weigh about as much as their brain."],
 "eyes-":[2,`Blind cavefish came from fish that could see. In a one-gram fish, sight uses about ${L("https://pmc.ncbi.nlm.nih.gov/articles/PMC4643782","15% of the energy it burns at rest")}.`],
 "sense+":[2,`Blind cavefish have more and bigger ${L("https://pmc.ncbi.nlm.nih.gov/articles/PMC2946428","motion sensors in the skin")}, which find food in the dark.`],
 "jaw+":[1,`In the drought of 1977, only big hard seeds were left on one Galápagos island. The finches hatched afterwards had ${L("https://www.open.edu/openlearn/science-maths-technology/migration/content-section-3.4","deeper beaks")}.`],
 "gut+":[1,`Wall lizards moved to a new island in 1971 took to eating plants. Within 36 years they had bigger heads and ${L("https://scholarworks.umass.edu/server/api/core/bitstreams/65badadf-9e4e-48d1-8a7d-4268537bcc64/content","new folds in the gut")}. Nobody has shown yet how much of that is inherited.`],
 "speed+":[1,`Guppies living with dangerous fish evolved ${L("https://researchworks.creighton.edu/esploro/outputs/journalArticle/RAPID-EVOLUTION-OF-ESCAPE-ABILITY-IN/991006029363602656","better escapes")} within 26 to 36 generations. Their lab-born young had them too.`],
 "speed-":[2,`Birds on small islands with few hunters have ${L("https://pmc.ncbi.nlm.nih.gov/articles/PMC4855539","smaller flight muscles")}, even though they still fly.`],
 "guard+":[1,`When Lake Washington was cleaned up, trout could see again. Its sticklebacks ${L("https://www.usgs.gov/publications/reverse-evolution-armor-plates-threespine-stickleback","grew back full armour")} within 40 years.`],
 "guard-":[1,`Sea sticklebacks that settled in an Alaskan lake went from ${L("https://facetsjournal.com/doi/10.1139/facets-2023-0045","96% fully armoured to 11%")} between 1990 and 2001.`],
 "match+":[1,`Dark peppered moths took over in sooty cities, then lost ground once the air was cleaned. Birds ${L("https://pmc.ncbi.nlm.nih.gov/articles/PMC3668657","ate more of the dark ones")} on clean trees.`],
 "horn-":[1,`Ivory poaching in Mozambique raised the share of tuskless female elephants from ${L("https://collaborate.princeton.edu/en/publications/ivory-poaching-and-the-rapid-evolution-of-tusklessness-in-african/","18.5% to 50.9%")}.`],
 "horn+":[2,"Irish elk carried antlers up to 3.6 m across. Choosy mates and rivals can push a weapon that far."],
 "detox+":[1,`Killifish in polluted American harbours survive ${L("https://www.nsf.gov/news/against-tide-fish-quickly-adapt-lethal-levels","up to 8,000 times")} more poison than their neighbours. The useful gene variants were already there.`],
 "immune+":[1,`After people released myxoma virus, rabbits in Australia, France and Britain evolved resistance through ${L("https://pmc.ncbi.nlm.nih.gov/articles/PMC6433279","the same gene variants")}.`],
 "pace+":[1,`Before their numbers collapsed, northern cod were ${L("https://ideas.repec.org/a/nat/nature/v428y2004i6986d10.1038_nature02430.html","breeding younger and smaller")}. Tasmanian devils also ${L("https://pmc.ncbi.nlm.nih.gov/articles/PMC2481324","breed earlier")} since a cancer began killing the adults.`],
 "swim+":[2,`Whales came from land animals. Among people, the sea-going Bajau have ${L("https://www.nationalgeographic.com/science/article/bajau-sea-nomads-free-diving-spleen-science","spleens about 50% larger")} than their neighbours, which helps them hold their breath.`],
 "calm+":[1,`Foxes on a Russian farm were bred only for calmness from 1959. They became ${L("https://link.springer.com/10.1186/s12052-018-0090-x","friendly within a few generations")}. Island lizards also ${L("https://pmc.ncbi.nlm.nih.gov/articles/PMC4083782","let people come closer")} than mainland ones.`]};
/* the matching pressures in the lab, for the long run */
PB.FLAB={"temp-":["iceage","snow"],"temp+":["heat"],water:["drought"],air:["altitude"],light:["cavesP"],"hunt+":["ambushpred","packpred"],"hunt-":["nopred"],food:["scarce"],lean:["seasonal"],tough:["shellfish"],coarse:["grass"],plague:["parasites"],poison:["toxicplants"],wade:["floods","opensea"],ground:["visualpred"],"g+":[],"g-":[],trophy:["humanhunt"],town:["urban"]};
/* which of its strengths and weak points matter for each pressure */
PB.fhk=(p,v)=>p==="temp"?v<0?"cold":"hot":p==="g"&&v<1||p==="hunt"&&v<1?null:p;
PB.fkey=(p,v)=>p==="temp"?v<0?"temp-":"temp+":p==="hunt"?v>1?"hunt+":"hunt-":p==="g"?v>1?"g+":"g-":p;
})();
