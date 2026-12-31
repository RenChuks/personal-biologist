/* What an animal is covered in, how it gets about, the special organs its family carries, and counted nerve cells. Text is fixed; the choice comes from the species or its founder. */
window.PB=window.PB||{};
(function(){
const lc=s=>s.charAt(0).toLowerCase()+s.slice(1),each=(o,s,v)=>s.split(" ").forEach(k=>o[k]=v);
const slOf=sp=>{const S=sp.S,s=S.sl&&PB.stockOf(S.sl);return s&&s.look.a===S.anc?S.sl:null},hasT=(sp,id)=>sp.traits.some(t=>t.id===id);

/* ---- how it gets about ---- */
const MV={};
each(MV,"lion tiger","Walking, with short sprints");each(MV,"leopard jaguar snowleopard cat wildcat leopardcat serval lynx bobcat puma","Walking and climbing, with short sprints");
each(MV,"cheetah","Walking, then the fastest sprint on land");each(MV,"wolf dog coyote jackal pampasfox fox","Trotting and running");
each(MV,"polar","Walking and swimming");each(MV,"brownbear","Walking");each(MV,"blackbear","Walking and climbing");
each(MV,"horse donkey zebra","Walking, trotting and galloping");each(MV,"rhino","Walking, and galloping when it charges");each(MV,"camel bactrian llama","Walking, and pacing (both legs on one side together)");
each(MV,"cow bison yak sheep pig boar reddeer sika","Walking and running");each(MV,"goat","Walking and climbing");each(MV,"giraffe","Walking (both legs on one side together) and galloping");
each(MV,"human neanderthal","Walking and running on two legs");each(MV,"chimp bonobo","Knuckle-walking and climbing");each(MV,"gorilla","Knuckle-walking");each(MV,"orangutan","Climbing");each(MV,"baboon gelada","Walking on all fours");each(MV,"macaque","Walking on all fours and climbing");
each(MV,"mouse rat","Running and climbing");each(MV,"rabbit hare","Hopping and bounding");each(MV,"afele asele mammoth","Walking (it never gallops)");
each(MV,"kangaroo","Hopping");each(MV,"platypus","Swimming, and walking on land");
each(MV,"chicken pheasant turkey guineafowl","Walking, with short bursts of flight");each(MV,"duck goose swan","Flying, swimming and walking");each(MV,"trex","Walking on two legs");
each(MV,"crocodile siamcroc alligator","Swimming, and walking on land");each(MV,"cornsnake kingsnake python cobra","Slithering");each(MV,"marineiguana","Walking, and swimming to feed");each(MV,"landiguana","Walking");each(MV,"gecko","Walking and climbing");
each(MV,"greenturtle loggerhead","Swimming with flippers");each(MV,"axolotl","Walking underwater and swimming");each(MV,"tigersal","Walking");each(MV,"frog","Jumping and swimming");
each(MV,"octopus","Crawling on its arms, and jetting");each(MV,"spider ant","Walking");each(MV,"bee","Flying");
PB.wades=sp=>!sp.a.vert&&sp.c.aquatic&&sp.c.loco==="amphibious"&&/hexapod|octopod/.test(sp.plan)&&/insect|arachnid|crustacean/.test(sp.a.metab);
PB.moveOf=sp=>{const k=slOf(sp),R=k&&PB.REAL[k],c=sp.c,wet=b=>!!(PB.BIO[b]||{}).aquatic;
 if(k&&MV[k]&&sp.S.time<=.01&&(sp.S.loco||"auto")===(R.loco||"auto")&&wet(sp.S.biome)===wet(R.biome)&&(sp.S.plan||"auto")===(R.plan||"auto")&&!Object.keys(sp.S.sh||{}).some(q=>/limb/.test(q)))return MV[k];
 if(PB.wades(sp))return"Walking underwater";
 if(sp.plan==="serpent"){if(c.loco==="walker"||c.loco==="cursorial")return"Slithering";if(c.loco==="amphibious")return"Slithering and swimming"}
 if(sp.plan==="cephalopod"&&c.loco==="swimmer")return"Crawling and jetting";
 if(sp.S.anc==="frog"&&c.loco==="amphibious")return"Jumping and swimming";
 return PB.LOCO[c.loco]||c.loco};

/* ---- what covers it ---- */
const FUR="Each hair is a thread of dead keratin, the protein in your nails, pushed up from a living root. Soft underfur traps warm air. Longer guard hairs shed rain.",
 FEA="Feathers are keratin too, grown from pits in the skin and replaced when they wear out. The same animal has scales on its legs and feet.",
 SCA="The scales are folds of thickened skin, not separate plates like a fish's. They keep water in, which is what let reptiles leave wet places.";
const SK={
 felid:["Fur",FUR],canid:["Fur",FUR],ursid:["Fur",FUR],primate:["Fur",FUR+" The palms and soles are bare and ridged for grip."],rodent:["Fur",FUR],marsupial:["Fur",FUR],mustelid:["Thick fur",FUR],
 bat:["Fur, with bare wings",FUR+" The wings are two thin layers of living skin."],ungulate:["Hair",FUR+" Hooves are the same protein, packed solid."],
 monotreme:["Waterproof fur","Dense underfur holds a layer of air, so the skin stays dry on a dive. The bill is soft and rubbery, not hard like a duck's."],
 proboscid:["Thick, wrinkled hide","The skin is a few centimetres thick in places, with only scattered hairs. Its cracks hold water and mud, which cool the animal as they dry."],
 hippo:["Thick, nearly bare hide","Only a few bristles. A hippo's skin dries out fast in air, so it oozes a red fluid that screens the sun and slows germs."],
 cetacean:["Smooth, bare skin over blubber","No fur and no sweat glands. The outer layer is constantly replaced, and the fat beneath it keeps the heat in."],
 pinniped:["Short fur over blubber","The fur wears out and is moulted once a year. In the water most of the warmth comes from the fat underneath."],
 human:["Nearly bare skin","We have about as many hair roots as you would expect for an ape our size. The hairs are just tiny. Two to four million sweat glands do the cooling."],
 pangolin:["Overlapping keratin scales","The only mammals with true scales. They are the same protein as hair and nails."],
 corvid:["Feathers",FEA],raptor:["Feathers",FEA],ratite:["Loose, shaggy feathers",FEA+" These have lost the hooks that zip a flight feather together."],theropod:["Feathers",FEA],parrot:["Bright feathers","The reds and yellows come from pigments that parrots make themselves. Blue is not a pigment at all: it comes from tiny structures that scatter light."],
 croc:["Scales with bone beneath","Bony plates sit in the skin along the back. They armour it and help it soak up heat."],
 lizard:["Scales",SCA+" The old skin peels off in pieces."],snake:["Scales","One continuous folded skin. The wide belly scales grip the ground. The outer layer comes off in one piece, eye covers included."],
 turtle:["Shell and scales","The shell is ribs and backbone fused with bone in the skin, covered by plates of keratin. It cannot climb out of it."],
 frog:["Bare, wet skin","Thin skin kept damp by slime. Oxygen and water pass straight through, so it must not dry out."],salamander:["Bare, wet skin","Thin skin kept damp by slime. It breathes partly, or in some kinds entirely, through it."],
 fish:["Scales under slime","Thin, bony, overlapping scales that grow with the fish and leave rings, like a tree. Slime over the top keeps germs out."],
 shark:["Skin of tiny teeth","Each scale is built like a tooth, with a pulp, dentine and a hard cap. Rub it the wrong way and it feels like sandpaper."],
 cephalopod:["Bare skin full of colour cells","Thousands of tiny colour sacs, each pulled open by its own ring of muscles. That is how it changes colour in under a second."],
 beetle:["Hard shell","Chitin fibres set in hardened protein. The front wings have become two hard lids over the back pair."],ant:["Hard, waxy shell","Chitin fibres set in hardened protein, under a thin film of wax that keeps water in. A growing insect has to shed it."],
 spider:["Hard shell with bristles","Chitin fibres set in hardened protein. Many of the hairs are senses: they feel air moving. To grow, the spider climbs out of its old shell."],
 crab:["Hard, chalky shell","Chitin stiffened with calcium carbonate. It has to be shed to grow, and the crab is soft and hides until the new one sets."],stomatopod:["Hard, chalky shell","Chitin stiffened with minerals. It has to be shed to grow."],
 cnidarian:["Soft skin with stinging cells","Two layers of cells with jelly between. The tentacles carry stinging cells that fire in well under a thousandth of a second."],
 annelid:["Soft skin with bristles","A thin, moist skin it breathes through, with bundles of stiff bristles on each segment for grip."],
 alien6:["Invented hide","This founder is made up, so its skin is our guess and not a fact."]};
const SKS={
 polar:["Thick white fur over black skin","The hairs have no pigment. They scatter light, so the coat looks white. The skin beneath is black."],
 sheep:["Wool","Wool is fine, crimped underfur that never stops growing in most farm breeds. The crimps trap air."],llama:["Woolly coat",FUR],yak:["Shaggy coat",FUR+" A yak's skirt of long hair hangs almost to the ground."],bison:["Woolly coat","Thick, woolly hair over the head and shoulders, where it faces the wind."],
 rhino:["Thick, nearly bare hide","Skin a few centimetres thick in places, made of criss-crossed collagen. The horn is packed keratin with no bone inside."],
 pig:["Thin bristles over fat","Few hairs and almost no working sweat glands, so pigs cool off in mud."],boar:["Coarse bristles over underfur","Stiff outer hairs with softer fur beneath in winter. Males also grow a thick shield of tough tissue over the shoulders."],
 mammoth:["Shaggy fur","Frozen bodies show a dense, woolly undercoat beneath long, coarse guard hairs, with thick fat under the skin."],
 neanderthal:["Skin, hair unknown","Skin and hair do not fossilise. DNA suggests some had pale skin, but how hairy they were is not known."],
 trex:["Scales, as far as we know","The patches of skin found so far, from the neck, hips and tail, show small pebbly scales. Some feathers elsewhere cannot be ruled out."],
 owl:["Soft, quiet feathers","A comb of tiny hooks on the front edge of the wing and a velvety surface hush the air as it flies."],
 duck:["Waterproof feathers",FEA+" It spreads oil over them from a gland above the tail."],goose:["Waterproof feathers",FEA+" It spreads oil over them from a gland above the tail."],swan:["Waterproof feathers",FEA+" It spreads oil over them from a gland above the tail."],
 crocodile:["Scales with bone beneath","Bony plates armour the back. Nearly every scale carries a tiny dome that feels touch and ripples."],siamcroc:["Scales with bone beneath","Bony plates armour the back. Nearly every scale carries a tiny dome that feels touch and ripples."],
 alligator:["Scales with bone beneath","Bony plates armour the back. Tiny domes that feel ripples sit on the head, but not on the body as they do in crocodiles."],
 gecko:["Small, soft scales","Fine, beady skin that peels off in pieces. The toe pads carry huge numbers of tiny hairs that stick by being close enough to a surface."],
 tigersal:["Bare, wet skin","Thin and damp. Glands on its back and tail ooze a milky poison that puts predators off."],
 sturgeon:["Rows of bony plates","Five rows of bony plates called scutes run along the body instead of ordinary scales."],paddlefish:["Smooth, nearly bare skin","Hardly any scales. Slime protects it."],
 bee:["Hard shell with branched hairs","Its hairs are split like tiny feathers, which is why pollen clings to them."]};
const COV={fur:SK.felid,feathers:SK.corvid,scales:["Scales",SCA],skin:["Bare skin","No fur, feathers or scales. It loses heat and water more easily."],chitin:SK.ant,plates:["Bony plates","Bone grown in the skin, covered with keratin."]};
const EX={thickcoat:"You see an extra-thick coat here.",armor:"Bony armour grows in the skin on top of this.",osteoderms:"Bony plates grow in the skin.",shell:"A shell covers the body.",quills:"Some hairs have thickened into quills.",keratinscales:"Extra keratin scales grow over it.",blubber:"A layer of fat lies underneath.",mucus:"A coat of slime covers it.",mineralarmor:"Minerals harden the surface.",thickhide:"The hide is unusually thick."};
PB.skinOf=sp=>{const k=slOf(sp),b=(PB.ANC[sp.S.anc]||{}).form||{},same=!b.cov||sp.form.cov===b.cov||k&&PB.evolve&&SKS[k]&&sp.S.time<=.01,q=same?k&&SKS[k]||SK[sp.S.anc]||COV[sp.form.cov]:COV[sp.form.cov]||SK[sp.S.anc],add=sp.traits.filter(t=>EX[t.id]&&!/inherited|founder/.test(t.src)).map(t=>EX[t.id]);
 return{t:hasT(sp,"bareskin")&&!/human/.test(sp.S.anc)&&same&&/ur|air|ool/.test(q[0])?"Nearly bare skin":q[0],d:q[1]+(add.length?" "+add.join(" "):"")}};

/* ---- special equipment: n name, d what it does, at anchor on the body, o offset, r size of the drawn organ (none = label only), c colour ---- */
const G=[.55,.85,.3,1],W=[.92,.9,.82,1],A=[.9,.65,.25,1],R=[.75,.25,.22,1],P=[.6,.4,.75,1],B=[.35,.6,.8,1];
const I=(n,d,at,o,r,c)=>({n,d,at,o:o||[0,0,0],r,c});
const JAC=I("Scent organ in the roof of the mouth","It tastes smells. A snake's forked tongue carries scent to it, left and right separately, so it knows which side is stronger.","mouth",[-.12,.05,0],.035,A),
 CLAW=I("Hooded claws","Springy ligaments hold the claws back in sheaths while it walks, so they stay sharp and quiet.","limbs"),
 RUM=I("Four-chambered stomach","Microbes ferment plants in the first chamber. It brings the food back up to chew again, then passes it on.","body"),
 HIND=I("Fermenting hind gut","Microbes break plants down in a huge pouch near the end of the gut, after the stomach.","body"),
 GIZ=I("Gizzard","A muscular second stomach. Swallowed grit grinds the food, doing the job of teeth.","body",[-.08,-.1,0],.07,R),
 SYR=I("Voice box deep in the chest","The syrinx sits where the windpipe splits in two. It is a different organ from our voice box.","inside",[.05,.02,0],.035,B),
 CROP=I("Crop","A stretchy pouch in the throat where food waits.","neck",[-.04,-.04,0],.05,A),
 MELON=I("Melon","A lump of fat in the forehead that gathers its clicks into a beam. Echoes come back through the lower jaw.","head",[.06,0,0],.09,[.95,.85,.5,1]),
 BLOW=I("Blowhole","The nostrils have moved to the top of the head.","head"),
 BALEEN=I("Baleen","Fringed plates of keratin hang where teeth would be. They strain krill out of a huge mouthful of water.","mouth"),
 PLEAT=I("Expanding throat","Folds from chin to belly open like an accordion, so one gulp can hold tens of tonnes of water.","neck"),
 GNAW=I("Front teeth that never stop growing","Hard enamel on the front only, so they sharpen themselves as they wear.","mouth"),
 SAC=I("Throat air sacs","Pouches off the voice box. They probably deepen and carry the calls. Humans have lost them.","neck",[0,-.04,0],.05,B),
 POUCH=I("Cheek pouches","It stuffs food in its cheeks and eats it later, somewhere safer.","mouth"),
 PIT=I("Electric sense","Tiny jelly-filled pits feel the weak electricity made by a living animal's muscles.","mouth"),
 LIV=I("Oily liver","A very large liver full of light oil. It helps hold up a fish that has no swim bladder.","body",[.1,-.02,0],.11,[.75,.6,.3,1]),
 TEETH=I("Conveyor belt of teeth","New teeth form in rows behind the old ones and move forward all its life.","mouth"),
 MUSK=I("Musk glands","Glands under the jaw and near the vent make a strong scent, used in courtship.","neck"),
 SALT=I("Salt glands behind the eyes","They drain extra sea salt as thick tears.","eyes",[-.08,.03,0],.04,W),
 WEB=I("Bones linking swim bladder to ear","A chain of tiny bones carries sound from the gas-filled bladder to the inner ear, so it hears well.","inside"),
 PHAR=I("Teeth in the throat","The jaws are toothless. Food is crushed by teeth on a bone in the throat.","neck"),
 GAPE=I("Loose jaws","The two halves of the lower jaw are joined by stretchy tissue, so it can swallow prey wider than its head.","mouth"),
 LAM=I("Combs in the beak","Fine ridges along the bill strain food from water or grip grass.","mouth"),
 PREEN=I("Oil gland","A gland above the tail. The bird wipes the oil over its feathers with its beak.","defence",[.12,.04,0],.035,A),
 NOTCH=I("Notched beak","A tooth-like point on the beak cuts the prey's spine.","mouth"),
 HORN=I("Horns","A core of living bone inside a sheath of keratin. They are never shed.","head"),
 ANT=I("Antlers (males)","Pure bone, dropped and regrown every year. Among the fastest-growing bone known.","head");
const KIT={
 spider:[I("Silk glands","Several glands make liquid silk. It turns into a solid thread as it is pulled out, not squirted.","body",[-.2,-.16,0],.075,W),I("Spinnerets","Small finger-like spouts at the tip of the abdomen where the silk comes out.","defence",[.02,-.1,0],.035,W),I("Venom glands","Venom is squeezed out through hollow fangs. It stops the prey and starts to dissolve it.","mouth",[-.03,.1,0],.045,G),I("Sucking stomach","A spider can only drink. It turns its meal to liquid outside its body, then pumps it in.","head",[-.16,-.1,0],.045,A),I("Book lungs","Thin leaves stacked like pages under the abdomen. Blood flows inside them and air flows between.","body",[.18,-.16,0],.05,B)],
 snake:[JAC,GAPE],
 monotreme:[I("Venom spur (males)","A hollow spur on each hind ankle, fed by a gland in the thigh. It is strongest in the breeding season, when males fight.","limbs",[0,-.06,0],.04,G),I("Electric bill","About 40,000 electricity sensors and 60,000 touch sensors. It hunts with its eyes, ears and nose shut.","mouth"),I("No stomach","The gullet joins straight on to the gut. The genes for stomach acid are gone.","body")],
 ant:[I("Sting or acid sprayer","Many ants sting. Others, such as wood ants, have lost the sting and spray formic acid instead.","defence",[.06,0,0],.045,G),I("Sharing stomach","A second stomach, the crop, holds food it will pass mouth to mouth to its nestmates.","body",[.12,.02,0],.07,A),I("Germ-killing gland","Most ants carry a gland, found in no other animal, that oozes antibiotics over the body.","inside",[-.05,.06,0],.035,P),I("Trail glands","Scent laid on the ground tells the others where the food is.","defence",[.14,-.07,0],.035,B)],
 cephalopod:[I("Venom glands","Glands behind the beak make venom that is bitten into crabs. All octopuses seem to have it, but only blue-ringed octopuses are known to be deadly to people.","mouth",[-.05,.12,-.1],.05,G),I("Beak and rasping tongue","A parrot-like beak of chitin is its only hard part. A toothed tongue drills through shells.","mouth"),I("Ink sac","It squirts dark ink mixed with mucus, and jets away behind the cloud.","body",[.06,-.16,0],.06,[.12,.1,.14,1]),I("Siphon","Water squeezed out of the body through this funnel pushes it along.","inside")],
 felid:[CLAW,I("Scent organ in the roof of the mouth","The odd open-mouthed grimace of a cat draws scent up to it.","mouth",[-.1,.05,0],.03,A)],
 canid:[I("Folded scent lining","The nose holds thin, scrolled bones covered in smell cells, and some of each breath is set aside just for smelling.","mouth",[-.08,.05,0],.035,A)],
 ursid:[I("Large scent chamber","The long snout holds scrolled bones lined with smell cells.","mouth",[-.1,.06,0],.045,A)],
 ungulate:[RUM],proboscid:[I("Trunk","Upper lip and nose joined into one limb with no bones in it, only muscle.","mouth"),I("Gland beside the eye","The temporal gland oozes a scented fluid, most of all in males ready to breed.","eyes",[-.08,.02,0],.035,A),HIND],
 hippo:[I("Fluid that screens the sun","Skin glands make a red and orange fluid.","skin"),I("Three-chambered stomach","It ferments grass but does not chew the cud.","body")],
 cetacean:[MELON,BLOW],pinniped:[I("Touch whiskers","They can follow the trail a fish leaves in the water.","mouth")],
 primate:[POUCH],human:[I("Sweat glands","Two to four million of them. Few mammals can cool themselves this well.","skin"),I("Appendix","A small pouch on the gut that may shelter helpful bacteria.","body",[-.1,-.12,0],.03,P)],
 rodent:[GNAW],bat:[I("Echo voice box","Its throat makes calls mostly too high for us to hear.","neck",[0,0,0],.03,B)],
 marsupial:[I("Pouch (females)","The young is born tiny and finishes growing here, fixed to a teat.","body",[-.1,-.16,0],.06,A)],
 mustelid:[I("Scent glands","A pair beside the vent, used for marking.","defence",[.1,-.03,0],.035,A)],pangolin:[I("Long sticky tongue","It is anchored deep in the chest, not in the mouth.","mouth"),I("Stomach that chews","No teeth. Swallowed stones and spiny folds grind the ants.","body",[0,-.05,0],.06,R)],
 corvid:[SYR,GIZ],raptor:[SYR,CROP],ratite:[GIZ],theropod:[SYR,GIZ,CROP],parrot:[SYR,CROP,I("Muscular tongue","It turns seeds in the beak and helps shape speech sounds.","mouth")],
 croc:[I("Valve in the throat","A flap seals the throat, so it can open its mouth underwater without drowning.","mouth"),I("Heart with a bypass","Four chambers, and a link between the great vessels that lets blood skip the lungs on a dive.","inside"),MUSK],
 lizard:[I("Scent organ in the roof of the mouth","The tongue carries scent to it.","mouth",[-.08,.04,0],.03,A)],turtle:[SALT,I("Beak without teeth","Keratin over bone. Turtles lost their teeth long ago.","mouth")],
 frog:[I("Tongue hinged at the front","It flips out, sticks and pulls prey back.","mouth",[-.06,-.02,0],.04,R),I("Swallows with its eyes","The eyeballs sink into the mouth and help push food down.","eyes")],salamander:[I("Regrowing limbs","It can rebuild a lost leg, bones and nerves included.","limbs")],
 fish:[I("Ear stones","Small stones in the inner ear tell it which way is up and pick up sound.","head",[-.08,-.02,0],.022,W)],shark:[PIT,TEETH,LIV],
 beetle:[I("Wing cases","The hardened front wings.","skin")],crab:[I("Stomach with teeth","Hard ridges inside the stomach grind the food.","body",[.1,0,0],.05,R)],
 stomatopod:[I("Spring-loaded clubs","A saddle-shaped spring stores energy, then lets the club go.","mouth")],cnidarian:[I("Stinging cells","Coiled, venom-filled threads that fire on touch.","mouth")],annelid:[I("Jaws that shoot out","The throat turns inside out with a pair of hooked jaws on it.","mouth")]};
/* X replaces the family list for that species, + adds to it */
const X={cobra:[I("Venom glands","One behind each eye. A muscle squeezes venom down through short, fixed fangs at the front. It mostly attacks the nerves that work the lungs.","eyes",[-.17,-.02,.03],.05,G),I("Hood","Long neck ribs swing forward and spread the skin.","neck"),JAC,GAPE],
 python:[I("Heat pits","Pits along the lips feel the warmth of prey in the dark.","mouth"),I("No venom: it squeezes","The coils stop the prey's blood from circulating.","body"),I("Hip spurs","Tiny claws beside the vent. They are the last trace of back legs.","defence"),JAC],
 kingsnake:[I("No venom: it squeezes","It coils round prey, other snakes included. Its blood blocks the venom of many North American vipers.","body"),JAC,GAPE],cornsnake:[I("No venom: it squeezes","The coils stop the prey's blood from circulating.","body"),JAC,GAPE],
 bee:[I("Sting and venom sac","Workers have a barbed sting. It sticks in thick skin and tears free with the sac still pumping, which kills the bee.","defence",[.06,0,0],.05,G),I("Honey stomach","A crop that carries nectar home. A valve keeps the nectar apart from her own meal.","body",[.12,.04,0],.075,A),I("Wax glands","Four pairs under the abdomen of a young worker sweat out flakes of wax.","body",[-.02,-.17,0],.04,W),I("Pollen baskets","Fringed hollows on the hind legs hold packed pollen.","limbs")],
 cheetah:[I("Claws like running spikes","They are only partly hidden, so they grip at every stride.","limbs"),I("Large nose and lungs","Wide airways feed a sprint that lasts well under a minute.","inside")],
 polar:[KIT.ursid[0],I("Blood that handles fat","Gene changes let it live on seal blubber without clogging its arteries.","inside")],
 rhino:[HIND,I("Horns of pure keratin","No bone inside and not attached to the skull. They grow back if cut.","mouth")],pig:[I("Rooting disc","A tough pad of gristle on the snout, full of touch sensors.","mouth")],boar:[I("Rooting disc","A tough pad of gristle on the snout, full of touch sensors.","mouth"),I("Tusks","Canine teeth that keep growing. The upper pair sharpens the lower pair.","mouth")],
 giraffe:[RUM,I("Valves in the neck veins","They help stop blood rushing back to the brain when it bends to drink.","neck")],
 orca:[MELON,BLOW],narwhal:[MELON,I("Tusk","One tooth, usually a male's left canine, grown out through the lip in a spiral. Nerves inside it can feel the sea.","mouth"),BLOW],bluewhale:[BALEEN,PLEAT,BLOW],finwhale:[BALEEN,PLEAT,BLOW],
 chicken:[GIZ,CROP,SYR,I("Spurs","Keratin over bone, on the legs. Largest in males.","limbs")],trex:[I("Bone-crushing teeth","Thick, serrated and rooted deep. Its fossil dung contains crushed bone.","mouth"),I("Air-filled bones","Air sacs spread into the backbone, as they do in birds.","inside")],
 owl:[SYR,I("Lopsided ears","One ear opening is higher than the other, so it can place a mouse in total darkness by sound alone.","senses")],
 marineiguana:[I("Salt glands in the nose","They pull sea salt out of the blood, and the iguana sneezes it out.","mouth",[-.08,.07,0],.04,W),I("Fermenting hind gut","Microbes digest seaweed.","body")],landiguana:[I("Fermenting hind gut","Microbes digest cactus pads and fruit.","body")],
 gecko:[I("Sticky toe pads","Ridges covered in microscopic hairs. No glue and no suction.","limbs"),I("Tail that comes off","It snaps at a ready-made weak point, keeps twitching, and grows back.","defence")],
 axolotl:[I("Feathery gills","It keeps the gills of a larva all its life.","neck"),KIT.salamander[0],PIT],tigersal:[KIT.salamander[0],I("Poison glands","On the back and tail.","defence",[.1,.03,0],.04,G)],
 neanderthal:[I("Long, low skull","Its brain was about as big as ours, in a longer and lower case.","head")],goldfish:[PHAR,WEB],carp:[PHAR,WEB],sturgeon:[I("Feelers","Four whisker-like barbels taste and touch the river bed.","mouth"),PIT],paddlefish:[I("Electric paddle","The snout is covered in tens of thousands of electricity sensors. It finds clouds of plankton in muddy water.","mouth")]};
each(X,"horse donkey zebra",[HIND]);each(X,"camel bactrian",[I("Hump","Fat, not water. Keeping it in one place lets heat escape from the rest of the body.","skin"),I("Three-chambered stomach","It chews the cud like a cow, but its line worked it out separately.","body")]);each(X,"llama",[I("Three-chambered stomach","It chews the cud like a cow, but its line worked it out separately.","body")]);
each(X,"cow bison yak sheep goat",[RUM,HORN]);each(X,"reddeer sika",[RUM,ANT]);each(X,"chimp bonobo gorilla orangutan",[SAC]);each(X,"rabbit hare",[GNAW,I("Second helping","A large fermenting pouch makes soft droppings. It eats them to digest the food twice.","body")]);
each(X,"duck goose swan",[LAM,PREEN,GIZ]);each(X,"peregrine gyrfalcon",[NOTCH,CROP,SYR]);each(X,"mammoth",[KIT.proboscid[0],HIND]);
const NOTE={platypus:1,spider:1};
PB.kitOf=sp=>{const k=slOf(sp),a=sp.S.anc,L=(k&&X[k]||KIT[a]||[]).slice();
 if(k==="spider"){L.splice(1,1,I("Spinnerets","Finger-like spouts at the tip of the abdomen. Tarantulas line burrows and wrap their eggs with silk. They do not build round hanging webs.","defence",[.02,-.1,0],.035,W));L.push(I("Flicking hairs","Many American tarantulas kick barbed hairs off the abdomen into an attacker's eyes.","skin"))}
 if(hasT(sp,"venom")&&!L.some(q=>/venom|sting/i.test(q.n+q.d)))L.push(I("Venom gland","A salivary gland with a new job. It takes time to refill.","mouth",[-.12,.02,0],.04,G));const sh=sp.S.sh||{};return L.filter(q=>!(sh.claws===0&&/claw/i.test(q.n)))};
PB.kitH=sp=>{const e=PB.esc,s=PB.skinOf(sp),K=PB.kitOf(sp),k=slOf(sp),N=PB.neurOf(sp),dead=/^(neanderthal|mammoth|trex)$/.test(k||"");
 return`<h3 style="margin-top:22px">Its covering and special parts</h3><div class="kv"><dt>Covered in</dt><dd><b>${e(s.t)}</b>. ${e(s.d)}</dd><dt>How it gets about</dt><dd>${e(PB.moveOf(sp))}</dd>${K.map(q=>`<dt>${e(q.n)}</dt><dd>${e(q.d)}</dd>`).join("")}${N?`<dt>Nerve cells</dt><dd>${e(N.t)} ${e(N.n)}</dd>`:""}</div>${sp.S.time>.01&&K.length?`<p class="small muted">These come from its founder. After ${e(PB.fmtTime?PB.fmtTime(sp.S.time*1e6):"")} apart, some could have shrunk or changed.</p>`:""}`};

/* ---- nerve cells that have really been counted. [number, words for the animal that was counted if it is a relative] ---- */
const N=PB.NEUR={human:[86e9],chimp:[28e9],gorilla:[33.4e9],orangutan:[32.6e9],macaque:[6.38e9],baboon:[10.95e9,"the yellow baboon"],lion:[4.67e9],cat:[7.6e8],dog:[2.25e9],jackal:[1.73e9],fox:[2.11e9],brownbear:[9.59e9],giraffe:[10.75e9],pig:[2.22e9],rabbit:[4.94e8],rat:[2e8],mouse:[7.1e7],afele:[2.57e11],
 chicken:[2.21e8,"the red junglefowl, its wild ancestor"],turkey:[4.93e8],pheasant:[3.87e8,"Reeves's pheasant"],duck:[3.67e8],goose:[7.38e8],swan:[1e9],owl:[6.9e8],crow:[1.51e9,"the rook"],hoodedcrow:[1.51e9,"the rook"],eagle:[1.651e9,"the white-tailed eagle"],peregrine:[1.2e9,"the saker falcon"],gyrfalcon:[1.2e9,"the saker falcon"],bluemacaw:[3.14e9],
 crocodile:[8.05e7,"the Nile crocodile"],cornsnake:[1.06e7],cobra:[1.13e7,"a spitting cobra"],python:[1.98e7,"the boa constrictor"],gecko:[8.9e6,"the tokay gecko"],octopus:[5e8],bee:[8e5],ant:[2.5e5],spider:[1e5,"a wandering spider"]};
const big=n=>n>=1e9?+(n/1e9).toPrecision(2)+" billion":n>=1e6?+(n/1e6).toPrecision(2)+" million":(+n.toPrecision(2)).toLocaleString("en-GB");PB.bigN=big;
PB.neurOf=sp=>{const k=slOf(sp);if(!k||sp.S.time>.01)return null;const q=N[k];if(!q)return/^(neanderthal|mammoth|trex)$/.test(k)?{t:"Unknown.",n:"No whole brain has survived to be counted."+(k==="mammoth"?" A few mammoth brains have been found frozen, but nobody has counted their cells.":"")}:{t:"We have no whole-brain count for this species.",n:""};
 return{v:q[0],t:k==="bee"?"Counts run from about 600,000 to 960,000.":"About "+big(q[0])+".",n:(q[1]?`That count is from ${q[1]}, a relative.`:k==="octopus"?"Two thirds of them are in its arms.":k==="human"?"About 16 billion are in the outer layer that does the planning.":k==="afele"?"Nearly all of them sit at the back, in the part that controls movement.":"")+" Counts come from only a few animals each, so treat them as rough."}};
})();
/* ---- is it close to something real? First match wins. Facts are fixed; the weights and changes are this body's own. ---- */
(function(){
const lc=s=>s.charAt(0).toLowerCase()+s.slice(1),z=(sp,k)=>PB.dialVal(sp.S.sh,k),land=s=>!s.c.aquatic&&!/swimmer|amphibious|flier/.test(s.c.loco),wet=s=>s.c.aquatic&&/swimmer/.test(s.c.loco),fly=s=>s.c.loco==="flier",a=(s,re)=>re.test(s.S.anc),t=(s,id)=>s.traits.some(q=>q.id===id);
const L=[
 [s=>a(s,/^felid$/)&&land(s)&&s.mass>=70&&s.mass<600&&z(s,"teeth")>=1.8,"Smilodon, the sabre-toothed cat","Extinct for about 10,000 years. The North American species weighed roughly 160 to 280 kg, with upper canines up to about 28 cm including the root. It was not a tiger, but a separate branch of the cat family.","To get closer, give it thicker front legs and a short tail."],
 [s=>a(s,/^felid$/)&&land(s)&&s.mass<70&&z(s,"teeth")>=1.8,"a small sabre-toothed cat","Sabre teeth evolved several times in cats and in cat-like hunters that were not cats at all.","The famous one, Smilodon, was far heavier: 160 kg and up."],
 [s=>a(s,/^felid$/)&&land(s)&&s.mass>7&&s.mass<40&&z(s,"teeth")>=1.2,"the clouded leopard","Alive today in the forests of South-East Asia. For its size it has the longest canines of any living cat.",""],
 [s=>a(s,/^theropod$/)&&z(s,"claws")>=2.2&&s.mass>300,"Therizinosaurus","A plant-eating dinosaur from Mongolia with hand claws over half a metre long, the longest known.","It also had a long neck, a small head and a big belly for plants."],
 [s=>a(s,/^shark$/)&&s.mass>4000,"Megalodon","The largest hunting shark known, extinct for about 3.6 million years. Its size is worked out from teeth and a few backbones, so estimates vary a lot.",""],
 [s=>a(s,/^snake$/)&&s.mass>250,"Titanoboa","A snake from Colombia about 58 to 60 million years ago. It is thought to have reached around 13 m and over a tonne.","It lived in heat and water, and a snake this big would need both."],
 [s=>a(s,/^(ant|beetle)$/)&&fly(s)&&s.mass>.015,"Meganeura","A griffinfly, a cousin of dragonflies, with wings about 65 cm across. It lived about 300 million years ago.",""],
 [s=>a(s,/^(spider|crab|stomatopod)$/)&&s.c.aquatic&&s.mass>15,"Jaekelopterus","A sea scorpion about two and a half metres long, about 390 million years ago. It is among the largest arthropods known.",""],
 [s=>a(s,/^proboscid$/)&&s.S.sl!=="mammoth"&&t(s,"thickcoat"),"the woolly mammoth","A close cousin of today's Asian elephant. The last ones died out about 4,000 years ago on Wrangel Island.","It also had small ears and a short tail, which lose less heat."],
 [s=>a(s,/^ratite$/)&&s.mass>230,"an elephant bird","Flightless giants from Madagascar, several hundred kilos in weight. They laid the largest eggs known.",""],
 [s=>a(s,/^(raptor|corvid|parrot)$/)&&fly(s)&&s.mass>25,"Argentavis","A bird from Argentina about 6 million years ago, thought to have weighed about 70 kg. It must have soared more than it flapped.",""],
 [s=>s.a.vert&&fly(s)&&s.mass>80,"Quetzalcoatlus","A pterosaur of about 200 to 250 kg with wings 10 to 11 m across. It probably vaulted into the air off all four limbs.",""],
 [s=>a(s,/^(raptor|corvid|parrot|theropod)$/)&&s.a.metab==="bird"&&/swimmer/.test(s.c.loco),"a penguin or a great auk","Two bird lines that swapped flying in air for flying underwater. The great auk was killed off by people in the 1840s.",""],
 [s=>a(s,/^primate$/)&&land(s)&&s.mass>190&&!s.S.sl,"Gigantopithecus","A huge extinct ape from southern China. Only jaws and teeth have been found, so its size and shape are partly guesswork.","Its nearest living relative is the orangutan."],
 [s=>a(s,/^human$/)&&land(s)&&s.mass<38,"Homo floresiensis","The 'hobbit' of Flores, about 1.1 m tall, with a brain a third the size of ours and stone tools.",""],
 [s=>a(s,/^ungulate$/)&&wet(s),"an early whale such as Dorudon","Whales really are hoofed mammals that went back to the sea. Hippos are their closest living relatives.",""],
 [s=>a(s,/^ungulate$/)&&/amphibious/.test(s.c.loco),"Ambulocetus, the walking whale","An early whale of about 48 million years ago that could swim and still get about on land.",""],
 [s=>a(s,/^(canid|ursid|mustelid|felid)$/)&&wet(s),"an early seal","Seals descend from meat-eating land mammals. Their nearest relatives are bears, weasels and their kin.",""],
 [s=>a(s,/^lizard$/)&&wet(s)&&s.mass>50,"a mosasaur","Lizard-family giants that went to sea in the time of the dinosaurs. The biggest passed 10 m.",""],
 [s=>a(s,/^snake$/)&&s.c.aquatic,"a sea snake","Alive today, with a tail flattened into a paddle. It still has to come up to breathe.",""],
 [s=>a(s,/^croc$/)&&wet(s),"a metriorhynchid","Sea crocodiles of the Jurassic with flippers and a tail fluke.",""],
 [s=>a(s,/^turtle$/)&&s.c.aquatic&&s.mass>900,"Archelon","The largest sea turtle known, about 4.5 m long, from about 75 million years ago.",""],
 [s=>a(s,/^canid$/)&&land(s)&&s.mass>=55&&s.mass<200,"the dire wolf","An extinct North American hunter of about 60 to 70 kg. DNA shows it was not a close relative of the grey wolf.",""],
 [s=>a(s,/^ursid$/)&&land(s)&&s.mass>650,"a giant short-faced bear","Extinct bears of the Americas. The largest are thought to have reached about a tonne.",""],
 [s=>a(s,/^frog$/)&&s.mass>3.5,"Beelzebufo","A horned-frog relative from Madagascar in the time of the dinosaurs, perhaps 4.5 kg.",""],
 [s=>a(s,/^frog$/)&&s.mass>1,"the goliath frog","Alive today in Cameroon and Equatorial Guinea, up to about 3.3 kg.",""],
 [s=>a(s,/^rodent$/)&&s.mass>200,"Josephoartigasia","The largest rodent known, from Uruguay. It weighed hundreds of kilos, but estimates differ widely.",""],
 [s=>a(s,/^rodent$/)&&s.mass>25,"the capybara","The largest living rodent, often 35 to 65 kg.",""],
 [s=>a(s,/^rodent$/)&&/burrower/.test(s.c.loco),"a mole-rat","Naked mole-rats dig with their teeth and live in colonies with one breeding queen.",""],
 [s=>a(s,/^rodent$/)&&(/glider/.test(s.c.loco)||t(s,"patagium")),"a flying squirrel","It glides on a sheet of skin stretched from wrist to ankle.",""],
 [s=>a(s,/^lizard$/)&&(/glider/.test(s.c.loco)||t(s,"patagium")),"Draco, the flying lizard","It glides on skin spread over long ribs.",""],
 [s=>a(s,/^marsupial$/)&&(/glider/.test(s.c.loco)||t(s,"patagium")),"a sugar glider","A marsupial that came up with the flying squirrel's trick separately.",""],
 [s=>a(s,/^marsupial$/)&&land(s)&&/carnivore/.test(s.c.diet)&&s.mass>8&&s.mass<70,"the thylacine","The Tasmanian tiger, a marsupial hunter shaped like a dog. The last known one died in 1936.",""],
 [s=>a(s,/^lizard$/)&&land(s)&&s.mass>150,"Megalania","A giant monitor lizard of Ice Age Australia. Its size is uncertain.",""],
 [s=>a(s,/^lizard$/)&&land(s)&&s.mass>35,"the Komodo dragon","The heaviest living lizard, about 70 kg in the wild for a big male.",""],
 [s=>a(s,/^spider$/)&&s.c.aquatic,"the diving bell spider","The only spider that lives almost entirely underwater. It breathes from a bubble held in silk.",""],
 [s=>a(s,/^spider$/)&&s.mass>.1&&s.mass<.4,"the goliath birdeater","The heaviest living spider, up to about 175 g.",""],
 [s=>a(s,/^fish$/)&&(!s.c.aquatic||/amphibious|walker/.test(s.c.loco)),"a mudskipper, or Tiktaalik","Mudskippers walk on mud today. Tiktaalik, about 375 million years ago, had fins with wrist-like bones.",""],
 [s=>a(s,/^cephalopod$/)&&s.mass>150,"the colossal squid","The heaviest animal without a backbone that we know of, close to half a tonne.",""],
 [s=>a(s,/^crab$/)&&!s.c.aquatic&&s.mass>1.5&&s.mass<8,"the coconut crab","The largest arthropod living on land, up to about 4 kg.",""]];
const live=sp=>sp.S.sl&&PB.stockOf(sp.S.sl)&&PB.stockOf(sp.S.sl).look.a===sp.S.anc;
PB.likeOf=sp=>{const S=sp.S,own=live(sp)?S.sl:null,ed=own&&(S.time>.01||S.traits.length||S.block.length||Object.keys(S.sh||{}).length||Math.abs(sp.mass/PB.stockOf(own).kg-1)>.05||S.loco!==PB.stockS(own).loco||S.diet!==PB.stockS(own).diet);if(own&&!ed)return null;
 if(S.anc==="alien6")return{k:null,n:"nothing on Earth",d:"No backboned animal here ever had six limbs, so its whole family tree is invented.",f:"",diff:[]};
 const r=L.find(q=>q[0](sp));let best=null;
 PB.SPECIES.filter(s=>s.look.a===S.anc).forEach(s=>{const R=PB.REAL[s.k],q=Math.abs(Math.log(sp.mass/s.kg))+(R.diet===sp.c.diet?0:.7)+(own===s.k?-3:0);if(!best||q<best.q)best={k:s.k,q,s}});
 const diff=[];if(best){const b=PB.evolve(PB.stockS(best.k)),x=sp.mass/b.mass;if(x>1.3||x<.77)diff.push(x>1?`${+x.toPrecision(2)} times as heavy`:`${Math.round(x*100)}% of its weight`);if(PB.moveOf(sp)!==PB.moveOf(b)&&sp.c.loco!==b.c.loco)diff.push(lc(PB.moveOf(sp)));if(sp.c.diet!==b.c.diet)diff.push("eats "+PB.DIET[sp.c.diet].food);const have=new Set(b.traits.map(q=>q.id));sp.traits.filter(q=>q.src==="chosen"||PB.TRAITS[q.id].f&&!have.has(q.id)).slice(0,4).forEach(q=>{if(!have.has(q.id))diff.push(lc(PB.TRAITS[q.id].n))});Object.keys(S.sh||{}).slice(0,3).forEach(k=>{if(PB.DIAL[k]&&k!=="size")diff.push("changed "+lc(PB.DIAL[k].n))})}
 if(r)return{k:null,n:r[1],d:r[2],f:r[3],diff:[],best:best&&best.k};
 return best?{k:best.k,n:"the real "+best.s.n,d:best.q>2.5?"It is only a distant match: same family, very different animal.":"Same family, and the nearest of our 110 real species in weight and food.",f:"",diff}:null};
PB.likeH=sp=>{const e=PB.esc,q=PB.likeOf(sp);if(!q)return"";const B=q.k||q.best;return`<div class="note1" id="likeB" style="margin-top:14px"><h3>${q.k?"Nearest real animal":"Close to something real"}: ${e(q.n.replace(/^the real /,""))}</h3><p>${e(q.d)} ${e(q.f)}</p>${q.diff.length?`<p>Where yours differs: ${e(q.diff.join(", "))}.</p>`:""}${B?`<button class="btn sm" data-real="${B}">Open the real ${e(PB.stockOf(B).n)}</button>`:""}</div>`};

/* ---- a real animal named in a question ---- */
const GEN=[[/\belephants?\b/,"afele"],[/\bmonkeys?\b/,"macaque"],[/\bapes?\b/,"chimp"],[/\bbears?\b/,"brownbear"],[/\bwhales?\b/,"bluewhale"],[/\bsharks?\b/,"blacktip"],[/\bsnakes?\b/,"cornsnake"],[/\bturtles?\b/,"greenturtle"],[/\bparrots?\b/,"scarletmacaw"],[/\bdeer\b/,"reddeer"],[/\bcrocodiles?\b/,"crocodile"],[/\bfalcons?\b/,"peregrine"],[/\bfox(es)?\b/,"fox"],[/\bcamels?\b/,"camel"],[/\bsalamanders?\b/,"tigersal"],[/\biguanas?\b/,"marineiguana"],[/\bt[. -]*rex\b/,"trex"],[/\brhinos?\b/,"rhino"],[/\bsquirrel monkeys?\b/,null]];
const FILL=/\b(an?|the|real|actual|living|normal|ordinary|show|me|see|open|find|i|want|to|look|at|please|what|is|are|like|about|tell|animals?|x ?ray|skeleton|bones|inside|organs|muscles|of|study|edit|view|my|some|just|lab|in)\b/g;
PB.realIn=text=>{const q=" "+String(text||"").toLowerCase().replace(/[’']/g,"'").replace(/[?!]/g," ")+" ";let b=null;PB.SPECIES.forEach(s=>{const nm=s.n.toLowerCase(),m=q.includes(" "+nm+" ")||q.includes(" "+nm+"s ")?[nm]:s.re&&q.match(s.re);if(m&&(!b||m[0].trim().length>b.w.length))b={k:s.k,w:m[0].trim()}});
 if(!b)for(const[re,k]of GEN){const m=q.match(re);if(m&&k){b={k,w:m[0].trim(),gen:1};break}}
 if(!b)return null;b.exact=!q.replace(b.w,b.w.endsWith("s")?" ":" ").replace(/[^a-z ]/g," ").replace(/\bs\b/g," ").replace(FILL," ").trim();return b};
})();
/* ---- recorded lives: [longest life in years, female maturity in days, pregnancy or incubation in days, young a year]. From AnAge, the animal ageing database, build 15. 0 = not listed. ---- */
PB.AGE={human:[122.5,4745,280,0],chimp:[68,3376,229,.2],bonobo:[55,3194,232,.2],gorilla:[60.1,2829,256,.3],orangutan:[59,2555,249,.2],gelada:[36,1391,168,.5],macaque:[40,1231,165,1],lion:[28,1095,109,3],tiger:[26.3,1268,105,1],leopard:[27.3,937,97,2.5],jaguar:[28,730,99,1],snowleopard:[21.2,730,96,2],puma:[27,912,92,1.1],cheetah:[20.5,456,88,2.1],lynx:[26.8,498,63,3.5],bobcat:[32.3,365,65,2.7],serval:[22.4,821,70,0],cat:[30,289,65,0],wildcat:[19,304,64,8.5],leopardcat:[17,365,62,0],wolf:[20.6,669,62,4.8],dog:[27,510,63,0],coyote:[21.8,274,63,6],jackal:[18.8,334,63,3],fox:[21.3,304,52,5],pampasfox:[13.7,304,57,0],polar:[43.8,1734,65,.8],brownbear:[40,1313,103,.8],blackbear:[34,1278,70,.8],horse:[57,914,337,1],donkey:[47,708,359,0],zebra:[38,900,365,.6],rhino:[45,1643,515,.4],camel:[28.4,1095,405,.7],bactrian:[35.4,1278,395,.5],llama:[28.9,800,330,1],cow:[20,548,277,1],bison:[33.5,912,274,1],yak:[26.3,738,274,.8],sheep:[22.8,548,146,1.6],goat:[20.8,406,155,1.5],reddeer:[31.5,852,245,.9],sika:[26.3,500,210,1],giraffe:[39.5,1278,457,.5],pig:[27,334,115,10.5],boar:[27,334,115,10.5],afele:[65,4018,670,.2],asele:[79.6,3287,644,.2],dolphin:[51.6,2831,365,.5],orca:[90,3780,435,.2],fkw:[62.5,3468,451,.1],narwhal:[50,2191,450,.3],beluga:[40,1644,416,.3],bluewhale:[110,1827,350,.4],finwhale:[114,2701,342,.4],mouse:[4,42,19,38],rat:[3.8,90,21,37],rabbit:[13,0,30,21],hare:[10.7,236,42,7.6],kangaroo:[25,517,33,0],platypus:[22.6,548,17,0],chicken:[30,0,0,0],pheasant:[27,240,24,0],turkey:[13,304,28,0],duck:[29.1,365,26,0],goose:[31,1095,0,0],swan:[40,1095,36,0],peregrine:[25,365,30,0],gyrfalcon:[13.5,730,35,0],eagle:[48,1460,40,0],owl:[34,365,33,0],crow:[19.2,1095,0,0],hoodedcrow:[16.8,911,0,0],canary:[24,0,0,0],goldfinch:[27,365,0,0],bluemacaw:[43,0,0,0],scarletmacaw:[33,0,0,0],crocodile:[57,3652,0,0],siamcroc:[49,0,0,0],alligator:[77,4380,0,0],cornsnake:[32.3,600,0,0],kingsnake:[33.3,1095,61,0],python:[47.5,1825,77,0],cobra:[22.5,0,0,0],gecko:[23.5,0,0,0],greenturtle:[75,3650,59,0],loggerhead:[77,3650,60,0],axolotl:[21,548,18,0],tigersal:[25,1460,28,0],frog:[27,1095,0,0],salmon:[13,0,0,0],trout:[38,0,0,0],goldfish:[41,0,0,0],carp:[47,1095,4,0],sturgeon:[46,5110,0,0],paddlefish:[55,3285,0,0],blacktip:[12,2555,0,0],ausblacktip:[12,0,0,0],spider:[20,0,0,0],bee:[8,0,0,0],ant:[28,0,0,0],trex:[35,0,0,0]};
PB.AGEN={human:"The longest human life on record. Most people live far shorter.",spider:"Females reach about 20 years. Males live three to six.",bee:"That is a queen. A summer worker lives only weeks.",ant:"That is a queen of a related garden ant. Workers live far shorter.",trex:"A rough figure. Growth rings in the bones suggest it took 35 to 40 years to finish growing, so a few may have lived a little longer."};
/* ---- top speeds, km/h: [speed, where, 1 = recorded or clocked, 0 = often quoted but we found no careful measurement] ---- */
PB.TOPS={lion:[59,"land",1],tiger:[64,"land",0],cheetah:[103,"land",1],coyote:[65,"land",0],dog:[70,"land",1],fox:[48,"land",0],hare:[70,"land",0],kangaroo:[71,"land",0],zebra:[70,"land",0],horse:[71,"land",1],giraffe:[60,"land",0],bison:[56,"land",0],brownbear:[48,"land",1],blackbear:[48,"land",0],human:[44.4,"land",1],afele:[24.5,"land",1],asele:[24.5,"land",1],trex:[28,"land",0],cow:[40,"land",0],sheep:[40,"land",0],llama:[45,"land",0],donkey:[50,"land",0],pig:[18,"land",0],gorilla:[40,"land",0],chimp:[40,"land",0],orca:[56,"water",0],bluewhale:[32,"water",0],finwhale:[40,"water",0],dolphin:[35,"water",1],fkw:[27,"water",1],beluga:[22,"water",0],narwhal:[22,"water",0,"the beluga"],bonobo:[40,"land",0,"the chimpanzee"],goat:[40,"land",0,"the sheep"],yak:[40,"land",0,"cattle"]};
/* how far the size rule misses for this species; used for the species and, fading with time, for what evolves from it */
PB.calOf=k=>{const C=PB._cal||(PB._cal={});if(C[k])return C[k];const A=PB.AGE[k],T=PB.TOPS[k],r={life:1,top:1,swim:1};if(A||T){PB._raw=1;try{const n=PB.evolve(PB.stockS(k)).num;if(A)r.life=A[0]/n.life;if(T&&T[1]==="land"&&n.top)r.top=T[0]/n.top;if(T&&T[1]==="water"&&n.swim)r.swim=T[0]/n.swim}finally{PB._raw=0}}return C[k]=r};
/* Real species get facts, never imagined notes. */
(function(){const old=PB.story,A="aeiou";
const SOCT={solitary:"Adults mostly live alone.",pair:"It usually lives in pairs, or in families built round a pair.",group:"It lives with others of its kind, in groups that vary a lot in size.",eusocial:"It lives in a colony where a queen lays the eggs and workers do the rest."};
const SOCX={trex:"Nobody knows whether it lived alone or in groups.",neanderthal:"Its camps suggest small groups, perhaps ten to thirty people.",lion:"Unusually for a cat, it lives in family groups called prides.",cheetah:"Females live alone or with cubs. Males often team up for life, usually brothers.",cat:"It can live alone, but forms colonies where food is plentiful.",bluewhale:"It is usually seen alone or in twos.",rabbit:"It lives in groups that share a burrow system.",orangutan:"Adults mostly live alone, which is rare among monkeys and apes.",chimp:"It lives in communities that split into small parties and join up again.",bonobo:"It lives in communities where females often hold the highest rank.",gorilla:"It usually lives in a family group led by one grown male, a silverback.",orca:"It lives in family pods led by the oldest females.",afele:"Females and calves live in families led by an older female. Grown males roam more widely.",asele:"Females and calves live in families led by an older female. Grown males roam more widely.",mammoth:"It probably lived in families led by older females, as elephants do.",human:"It lives in groups of almost any size, from a family to a city.",frog:"It lives alone for most of the year and gathers in ponds to breed.",greenturtle:"It is mostly alone at sea, and gathers near beaches to breed.",loggerhead:"It is mostly alone at sea, and gathers near beaches to breed.",trout:"Grown fish often hold and defend a feeding spot."};
PB.isLive=sp=>{const S=sp.S;return!!(S.sl&&S.time<=.01&&PB.stockOf(S.sl)&&PB.stockOf(S.sl).look.a===S.anc)};
PB.story=sp=>{if(!PB.isLive(sp))return old(sp);const e=PB.esc,k=sp.S.sl,g=/^(trex|mammoth|neanderthal)$/.test(k),T=PB.TOPS[k],AG=PB.AGE[k],n=PB.stockOf(k).n,ed=PB.likeOf(sp),s=PB.stockOf(k),a=[];
 a.push(`${A.includes(n[0].toLowerCase())?"An":"A"} ${n} ${g?"weighed":"weighs"} about ${PB.fmtMass(s.kg)}, and ${g?"varied":"varies"} a lot.`.replace(/^A cattle/,"A cow or bull").replace(/^A sheep/,"A sheep"));
 a.push(SOCX[k]||SOCT[sp.c.social]);
 const b=[];if(T&&!T[3])b.push(T[2]?`Its top recorded speed is about ${Math.round(T[0])} km/h${T[1]==="water"?" in water":""}.`:k==="trex"?`Its leg bones probably could not have taken much more than ${T[0]} km/h.`:`Its top speed is usually given as about ${T[0]} km/h, but we found no careful measurement.`);
 if(AG&&AG[0])b.push(PB.AGEN[k]?`Longest life: about ${Math.round(AG[0])} years. ${PB.AGEN[k]}`:`The longest life on record is about ${Math.round(AG[0])} years. Most live much less.`);
 return`<div class="note1"><div class="nh"><h2>${e(sp.common)}</h2><span class="small muted">A real species. These are facts, not a story${ed?", and they describe it before your changes":""}.</span></div><p>${e(a.join(" "))}</p>${b.length?`<p>${e(b.join(" "))}</p>`:""}</div>`};
})();
