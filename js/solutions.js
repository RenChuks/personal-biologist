/* Ways real bodies get round the limit this creature is closest to. Text is fixed; the numbers come from this body. */
window.PB=window.PB||{};
(function(){
const T=PB.TRAITS&&!Array.isArray(PB.TRAITS)?PB.TRAITS:PB.T,W=(t,how,who,cost,ev,tr,ok)=>({t,how,who,cost,ev,tr,ok});
/* ev: 1 living animals like this do it, 2 living animals do it but none like this, 3 an idea with no animal to point at */
const plant=s=>/graz|brows|herb/.test(s.c.diet),land=s=>!s.c.aquatic&&s.c.loco!=="swimmer",V=s=>s.a.vert;
const WAYS=PB.WAYS={
support:[
 W("Legs like columns","The bones stand straight under the body, so weight squeezes them instead of bending them. Bone is far better at being squeezed.","Elephants and the giant long-necked dinosaurs","No galloping and no jumping.",1,"robust",V),
 W("A cushion behind the toes","A thick pad of fat and springy tissue spreads the load over the whole foot, propped up by an extra toe-like bone.","Elephants","Slower off the mark.",1,null,V),
 W("Bones full of air","Air pockets that grow out of the lungs hollow out the neck and back, saving weight where strength is not needed.","Birds and long-necked dinosaurs","Only the bird and dinosaur line, and the pterosaurs, are known to have done this.",2,"hollowbones",V),
 W("Let water carry it","Floating takes the weight off every leg. The largest animal ever, the blue whale, could not hold itself up on land.","Whales. Hippos do it by day","It is tied to water.",1,null)],
blood:[
 W("A stronger heart and tight legs","The heart wall thickens and runs at about twice our blood pressure. Tight skin on the legs stops blood pooling, and valves in the neck veins control the return.","Giraffes","The heart works hard all day, and drinking with the head down needs special vessels.",1,null,V),
 W("Helper hearts","Extra pumps share the climb. With one halfway up the neck, each pump only has to lift blood half as far.","Octopuses have three hearts and hagfish have several. Frogs have small hearts that move lymph, not blood","No land animal with a backbone is known to pump blood this way. It was once suggested for long-necked dinosaurs and most researchers rejected it.",3,"helperhearts",V),
 W("Keep the head low","A neck held level needs almost no extra pressure. Some researchers think many long-necked dinosaurs fed this way.","Most grazing animals","It gives up the high leaves.",1,null,V)],
breath:[
 W("Bigger lungs, or air that flows one way","A bird's lungs are fed by air sacs, so fresh air passes through on the way in and on the way out.","Birds. Andean people have large chests","More room and more weight in the chest.",1,"bigchest",V),
 W("Blood that grabs harder","A small change in the blood protein lets it load oxygen from thin air.","Bar-headed geese and llamas","It lets go of oxygen less easily in the muscles.",1,"highhemo",V),
 W("Pumping the air tubes","Squeezing the body drives air through the tubes instead of waiting for it to seep in.","Grasshoppers, bees and large beetles","It costs energy, and the tubes take up more of the body as insects get bigger.",1,null,s=>!V(s)),
 W("Breathe through wet skin too","Oxygen soaks straight in through thin, damp skin.","Frogs, and salamanders with no lungs at all","It only works for small or slow animals that stay damp.",1,null,s=>s.a.grp==="Amphibians"||!V(s)&&s.a.skel==="none")],
food:[
 W("Chew it twice","Food goes into a large first stomach full of microbes, comes back up as cud to be chewed again, then passes through three more chambers. Cows get more out of tough plants than other animals their size.","Cows, sheep, deer and giraffes. Camels manage it with three chambers","It is slow and cannot be hurried, which may be why cud-chewers never became as big as elephants.",1,"ferment",plant),
 W("Ferment it at the far end","Microbes work in a huge hind gut instead. Food moves through faster, so the animal takes less from each mouthful and eats far more.","Horses, rhinos and elephants","More of the food is wasted.",1,"ferment",plant),
 W("Stones in the gut","A muscular stomach grinds food against swallowed stones, so the head can stay small and light.","Ostriches, chickens and some dinosaurs","It has to keep finding stones.",1,"gastroliths",s=>plant(s)||/omni|frug/.test(s.c.diet)),
 W("Burn less","A slower body needs fewer meals.","Sloths and pythons","Slow to move, slow to grow and slow to heal.",1,"slowmetab"),
 W("Hunt together","Several hunters bring down prey that one could not.","Wolves, lions, orcas and African wild dogs","The meal is shared.",1,"packhunt",s=>PB.DIET[s.c.diet].tr==="carn"&&s.c.social!=="group"),
 W("Store the good days","Fat, or a hidden larder, carries it through the bad ones.","Bears, squirrels and jays","Fat is heavy and larders get robbed.",1,"fatstore")],
hot:[
 W("Ears as radiators","Warm blood passes close to thin skin and the breeze cools it.","Elephants, fennec foxes and jackrabbits","They lose heat in the cold too.",1,"bigears",V),
 W("Sweat on bare skin","Drying sweat carries heat away faster than anything else a body can do.","Humans. Horses sweat through their hair","Litres of water a day.",1,"bareskin",s=>s.a.grp==="Mammals"),
 W("Come out at night","It avoids the heat altogether.","Most desert mammals","It needs eyes, ears or a nose that work in the dark.",1,"nocturnal"),
 W("Let itself warm up","It lets its body warm by a few degrees in the day and cools off at night, so it wastes no water on sweating.","Camels short of water","Only large bodies warm up slowly enough.",1,null,s=>s.mass>50&&s.c.endo),
 W("Heat-proof proteins","Repair proteins are made before the heat arrives.","Saharan silver ants","It works for minutes at about 50 °C, not in fire.",1,"heattol")],
cold:[
 W("A thicker coat","Still air trapped in fur or feathers holds heat in.","Musk oxen and Arctic foxes","It overheats in summer.",1,"thickcoat",s=>/Mammals|Birds|Dinosaurs/.test(s.a.grp)),
 W("Fat under the skin","Blubber keeps working when wet, which fur mostly does not.","Seals, whales and walruses","Heavy on land.",1,"blubber",s=>s.a.grp==="Mammals"||s.c.endo),
 W("Heat swapped between vessels","Blood going out to the feet warms the blood coming back, so the feet stay cold and the body stays warm.","Penguins, Arctic foxes and dolphins","Cold feet are slower feet.",1,"countercurrent",V),
 W("Sleep through it","The body cools, the heart slows and stored fat lasts for months.","Ground squirrels, dormice and hedgehogs","Months of helplessness.",1,"torpor"),
 W("Stand together","A huddle has far less skin facing the wind.","Emperor penguins","Somebody has to take the outside.",1,null,s=>s.c.endo),
 W("Antifreeze in the blood","Proteins stick to ice crystals and stop them growing.","Antarctic fish. Wood frogs use sugar and survive partly frozen","A slow life.",1,"antifreeze",s=>!s.c.endo)],
water:[
 W("Kidneys that waste nothing","Long loops in the kidney pull water back out of the urine.","Kangaroo rats, which can live without drinking","It needs dry food that still yields water when burned.",1,"waterconserve"),
 W("A nose that catches its own breath","Cool, folded passages take the water back before the breath leaves.","Camels and kangaroo rats","A longer, more delicate nose.",1,"nasalturbinates",s=>s.c.endo),
 W("Spend the day underground","A burrow is cooler and damper than the air above it.","Desert rodents and tortoises","Digging takes energy, and burrows flood.",1,"burrows",s=>s.mass<200)],
flight:[
 W("Hollow, braced bones","Thin walls with struts inside, joined to the air sacs.","Large birds and pterosaurs","They break more easily when hit.",1,"hollowbones",V),
 W("Somewhere to fix the muscles","A deep keel on the breastbone anchors flight muscles that make up a sixth or more of the body.","Pigeons and hummingbirds","Heavy, and expensive to feed.",1,"keel",V),
 W("Glide on rising air","Long wings ride warm air or wind over waves with hardly a flap.","Vultures and albatrosses","It is grounded when the air is still.",1,"soaring"),
 W("Jump up on all four limbs","The wings themselves push off the ground, so the strongest muscles do the launching.","Vampire bats. Many researchers think giant pterosaurs did it","The wings must be strong enough to walk on.",2,null,V)],
brain:[
 W("Pack the cells tighter","Crows and parrots fit about twice as many nerve cells into each gram as the brains of small monkeys the same size.","Crows and parrots","Mammal brains have never done it to this degree.",2,null,s=>V(s)&&s.a.grp!=="Birds"),
 W("Better food","Cooking, pounding and fermenting do part of the gut's work outside the body.","Humans","It needs hands and learning first.",1,"tooluse",V),
 W("Grow the brain slowly","A long childhood spreads the bill over many years.","Humans, great apes and elephants","The young need care for longer.",1,"longchild",V)],
herd:[
 W("Eat lower on the food chain","Plants feed many times more animals than meat does.","Bears and giant pandas come from meat-eating ancestors","It needs a longer gut and flatter teeth.",1,null,s=>PB.DIET[s.c.diet].tr==="carn"),
 W("More young, sooner","Large litters refill the numbers after a bad year.","Rabbits and rats","Each one gets less care.",1,"manyyoung"),
 W("Follow the food","Moving with the seasons lets a much bigger herd live on the same land.","Wildebeest and caribou","Long, dangerous journeys.",1,"migration")]
};
WAYS.climb=[W("A tail that holds on","A fifth grip spreads the weight over several branches.","Spider monkeys and kinkajous","Another limb to feed.",1,"prehtail",V)];
PB.EVW=["","Living animals do this","Real, but not in this kind of body","An idea: no animal like this has done it"];
PB.coping=sp=>{const has=id=>sp.traits.some(t=>t.id===id),out=[];const G=sp.gauges.filter(g=>WAYS[g.id]&&g.r>.3).slice(0,3);if(!G.length&&sp.gauges.find(g=>WAYS[g.id]))G.push(sp.gauges.find(g=>WAYS[g.id]));
 G.forEach(g=>{const L=WAYS[g.id].filter(w=>!w.ok||w.ok(sp)).map(w=>{const have=!!w.tr&&has(w.tr);let to=null,sc=null;if(w.tr&&!have&&T[w.tr]){try{const S=JSON.parse(JSON.stringify(sp.S));S.traits=S.traits.concat(w.tr);S.block=(S.block||[]).filter(x=>x!==w.tr);const q=PB.evolve(S);if(q.traits.some(t=>t.id===w.tr)){const h=q.gauges.find(x=>x.id===g.id);to=h?h.r:0;sc=q.score}}catch(e){}}return Object.assign({have,to,sc,can:to!=null},w)});if(L.length)out.push({g,L})});return out};
})();
