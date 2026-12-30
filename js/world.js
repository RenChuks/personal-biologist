/* What a world does: habitat effects, smooth body responses, and what it would feel like to stand there */
window.PB=window.PB||{};
(function(){
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
/* [trait, reason] in order of priority; the engine adds the first ones the body can grow */
PB.HAB={
forest:[["camo","Sun through leaves falls in patches, and a patchy coat vanishes in it"],["keensmell","Trunks block the view, so scent finds food and rivals first"],["caching","Autumn plenty has to last the winter"],["digiclaws","Bark rewards a good grip"]],
rainforest:[["nighteyes","Barely 2% of daylight reaches the forest floor"],["prehtail","Food hangs in branches too thin to stand on"],["camo","Every trunk hides something that hunts by sight"]],
savanna:[["longlegs","Food, water and shade are far apart"],["bigears","Open ground carries sound a long way, and ears shed heat"],["countershade","Hard overhead sun gives a solid body away by its shadow"]],
steppe:[["longlegs","There is nowhere to hide, only distance"],["burrows","The only shelter from wind is underground"],["widefield","Danger can come from any point of the horizon"]],
coast:[["webbing","Half its food is under the surf"],["saltgland","Every meal is salted"],["crushjaw","Shellfish are easy to catch and hard to open"],["countershade","Pale below and dark above hides it from both sides of the water"]],
river:[["webbing","The current rewards a paddle"],["whiskers","Silt hides prey from eyes but not from touch"],["closenose","It hunts with its head under"]],
wetland:[["snowshoes","Wide-spread toes stop it sinking into mud"],["longlegs","Long legs keep the belly out of cold water"],["closenose","It feeds with its head under"]],
island:[["brightcolor","With few hunters, showing off costs little"],["neoteny","Island animals often keep young features into adult life"],["nests","Safe ground makes nesting in the open worthwhile"]],
volcanic:[["darkpigment","Fresh lava is black, and pale animals get eaten first"],["detox","Ash brings fluoride, arsenic and sulphur into every plant"],["snowshoes","Broad pads spread the weight on loose cinder"]],
twilight:[["nighteyes","The sun never climbs above the horizon"],["forwardeyes","Long shadows make distance hard to judge"],["migration","It walks the narrow band between ice and desert"]],
mangrove:[["webbing","It crosses mud and tide every day"],["prehtail","Roots are its roads at high water"],["saltgland","The water is as salty as the sea"]],
cloudforest:[["thickcoat","Drifting cloud soaks and chills it daily"],["throat","Fog hides a face, but a call goes through"],["prehtail","Wet moss makes every branch slippery"]],
reef:[["brightcolor","On a crowded reef it pays to be recognised at once"],["camo","Coral gives cover to anything that matches it"]],
ocean:[["countershade","Dark from above, bright from below: open water offers no other cover"],["migration","Food blooms in one place for a few weeks, then moves"]],
saltflat:[["longlegs","Long legs lift the body away from ground that bakes and burns"],["snowshoes","Salt crust breaks under narrow feet"]],
tundra:[["snowshoes","Snow holds a wide foot and swallows a narrow one"],["fatstore","Summer lasts eight weeks"]],
taiga:[["snowshoes","Deep, soft snow for half the year"],["caching","The larder is full for one month in twelve"]],
mountain:[["bigchest","Each breath holds less oxygen up here"],["digiclaws","Loose rock punishes a weak grip"]],
desert:[["longlegs","The hottest air lies in the first hand's width above the sand"]],
cave:[],ice:[["snowshoes","Snow holds a wide foot and swallows a narrow one"]],deep:[],vents:[],subglacial:[]};
/* Where each founder really lives today: the baseline every world is compared with */
const HOME={canid:"steppe",ursid:"forest",primate:"rainforest",rodent:"steppe",bat:"forest",ungulate:"savanna",proboscid:"savanna",cetacean:"ocean",marsupial:"forest",monotreme:"river",corvid:"forest",raptor:"mountain",ratite:"savanna",theropod:"forest",croc:"river",lizard:"savanna",snake:"rainforest",turtle:"island",frog:"wetland",salamander:"forest",fish:"river",shark:"ocean",cephalopod:"reef",beetle:"forest",ant:"forest",spider:"forest",crab:"coast",alien6:"forest",human:"savanna",hippo:"river",pinniped:"coast",mustelid:"river",parrot:"rainforest",pangolin:"savanna",stomatopod:"reef",cnidarian:"reef",annelid:"forest",felid:"savanna"};
PB.homeOf=anc=>HOME[anc]||"forest";
/* Smooth responses, all as multipliers of the ancestor's proportions.
   Bone strength grows with area, load with weight: thickness follows the square root of gravity.
   Allen's rule: ears and limbs shorten in cold. Bergmann's: bodies round out in cold.
   Lift needs wing area × air density ÷ weight: span follows the square root of gravity over density. */
PB.envOf=c=>{const wet=c.aquatic||c.loco==="swimmer",g=wet?1:c.g,t=c.temp;return{
 legT:clamp(Math.pow(g,.5),.55,1.75),legL:clamp(Math.pow(g,-.26),.75,1.5)*(c.a.endo?clamp(1+(t-15)*.004,.85,1.1):1),
 ear:c.a.endo?clamp(1+(t-12)*.024,.4,1.75):1,shag:c.a.endo&&!wet?clamp((26-t)/48,.06,1):.05,
 eye:clamp(1.5-.55*Math.sqrt(Math.max(0,c.light)),.9,1.5),wing:clamp(Math.sqrt(c.g/Math.max(.2,c.atm)),.5,1.6),
 chest:clamp(Math.pow(.21/Math.max(.05,c.po2),.45),.85,1.45),round:c.a.endo?clamp(1+(10-t)*.0055,.86,1.22):1}};
const sg=x=>+x.toPrecision(2),pct=k=>{const d=Math.round((k-1)*100);return Math.abs(d)<4?null:(d>0?d+"% ":-d+"% ")};
/* Same founder, same time, same habits, left at home on Earth */
PB.homeS=S=>Object.assign(JSON.parse(JSON.stringify(S)),{biome:PB.homeOf(S.anc),star:"G",g:1,o2:21,atm:1,dt:0});
PB.worldDiff=S=>{const A=PB.evolve(PB.homeS(S)),B=PB.evolve(S),a=A.env,b=B.env,R=[],T=PB.TRAITS,add=(n,x,w,z)=>R.push({n,x,w,z:z||0});
 const mr=B.mass/A.mass;if(S.size==="auto"&&Math.abs(Math.log(mr))>.06)add("Weight",`${PB.fmtMass(A.mass)} → ${PB.fmtMass(B.mass)}`,S.g>1.05?"Heavier gravity punishes every spare kilogram":S.g<.95?"Weak gravity lets the same bones carry far more":B.c.temp<10?"Big bodies hold heat longer (Bergmann's rule)":"Small bodies shed heat and need less food",Math.abs(Math.log(mr))*2);
 if(!B.c.aquatic&&B.a.limbs>0&&B.plan!=="swimmer"){const k=b.legT/a.legT,p=pct(k);if(p)add("Leg bones",p+(k>1?"thicker":"thinner"),`Load goes up with gravity; a bone's strength goes up with its cross-section`,Math.abs(k-1)*2);const l=b.legL/a.legL*(B.form.legs/A.form.legs),q=pct(l);if(q)add("Leg length",q+(l>1?"longer":"shorter"),S.g>1.05?"A short leg is a stiff leg, and a fall from less height":S.g<.95?"With little weight to hold up, reach and stride win":B.c.temp<5?"Short limbs lose less heat (Allen's rule)":"Open or flooded ground rewards a long stride",Math.abs(l-1)*2)}
 if(B.form.ears!=="none"&&B.a.endo){const k=b.ear/a.ear,p=pct(k);if(p)add("Ears",p+(k>1?"bigger":"smaller"),k>1?"Thin, blood-filled ears are radiators":"Ears are where heat escapes first",Math.abs(k-1))}
 if(/fur|feathers/.test(B.form.cov)&&B.a.endo&&!B.c.aquatic){const d=b.shag-a.shag;if(Math.abs(d)>.07)add("Coat",d>0?(d>.35?"much thicker":"thicker"):(d<-.35?"much thinner":"thinner"),d>0?"Trapped still air is the insulation":"A thick coat here would cook it",Math.abs(d))}
 if(B.plan==="flier"){const k=b.wing/a.wing,p=pct(k);if(p)add("Wingspan",p+(k>1?"wider":"narrower"),k>1?"Thin air or strong gravity needs more wing":"Thick air or weak gravity: a small wing is enough",Math.abs(k-1)*2)}
 {const k=b.chest/a.chest,p=pct(k);if(p&&/lung/.test(B.a.resp)&&!B.c.aquatic)add("Chest",p+(k>1?"deeper":"shallower"),k>1?"Less oxygen in each breath, so each breath gets bigger":"Oxygen is plentiful, so smaller lungs do",Math.abs(k-1))}
 if(B.form.eyeSize!=="tiny"&&B.form.eyes){const k=b.eye/a.eye,p=pct(k);if(p)add("Eyes",p+(k>1?"larger":"smaller"),k>1?"A wider pupil catches more of the scarce light":"There is light to spare",Math.abs(k-1)*.7)}
 const ha=new Set(A.traits.map(t=>t.id)),hb=new Set(B.traits.map(t=>t.id)),gain=B.derived.filter(t=>!ha.has(t.id)),lost=A.derived.filter(t=>!hb.has(t.id));
 R.sort((x,y)=>y.z-x.z);return{A,B,rows:R,gain:gain.map(t=>({id:t.id,n:T[t.id].n,why:t.why})),lost:lost.map(t=>({id:t.id,n:T[t.id].n}))}};
/* What it would be like to stand there. Simple, standard physics. */
PB.feel=S=>{const b=PB.BIO[S.biome],aq=!!b.aquatic,t=b.temp+(+S.dt||0),g=+S.g,p=+S.atm,po2=p*S.o2/100,pn2=p*(1-S.o2/100),R=[];
 if(!aq){const w=70*g;R.push(["Weight",`A 70 kg person would feel like ${Math.round(w)} kg${g>=2?". Standing up is a workout; fainting is a real risk":g<=.4?". One step carries you for metres":""}.`]);
  const v=Math.sqrt(2*9.81*g*2)*3.6;R.push(["A two-metre fall",`You land at ${Math.round(v)} km/h${Math.abs(g-1)>.05?" instead of 23":""}${v>35?", hard enough to break legs":v<15?", as soft as a hop":""}.`]);}
 R.push(["Breathing",aq?"You would need a tank. Water holds about thirty times less oxygen than air.":po2<.07?"You would black out within a minute or so.":po2<.11?"Like standing on Everest. Without weeks of training you would collapse.":po2<.16?"Like a high mountain town: headaches, bad sleep, slow thoughts.":pn2>3.2?`Oxygen is fine, but nitrogen at this pressure makes you feel drunk. Divers call it narcosis.`:po2>1.4?"This much oxygen is poisonous: it can bring on seizures.":po2>.5?"Pleasant for an hour. After a day or two the oxygen scars your lungs.":"You could breathe here without a mask."]);
 if(!aq&&S.o2>=28)R.push(["Fire",S.o2>=35?"Even damp wood burns. One lightning strike can take a whole forest.":"Fires start easily and burn hot, even in wet forest."]);else if(!aq&&S.o2<=15)R.push(["Fire","Below about 16% oxygen, wood will not stay alight. No campfires, no metal."]);
 if(!aq){const bp=1/(1/373.15-Math.log(p)*8.314/40660)-273.15;if(Math.abs(bp-100)>4)R.push(["Boiling water",`Water boils at ${Math.round(bp)} °C${bp<85?", too cool to cook beans":""}.`]);if(b.water>.3&&t>0){const vr=9*Math.sqrt(g/p)*3.6;if(Math.abs(vr-32)>5)R.push(["Rain",`Large drops fall at ${Math.round(vr)} km/h instead of 32${vr>45?", and they sting":vr<20?", drifting down almost like snow":""}.`])}}
 R.push(["Temperature",`About ${Math.round(aq?Math.max(-1.8,t):t)} °C on an average day${t>45?". Deadly within hours":t<-35?". Bare skin freezes in minutes":""}.`]);
 const st={M:"The sun is deep orange and looks large, because a cool star must be close to keep you warm. Leaves look almost black.",K:"The light is a permanent late afternoon.",F:"The sun is small and fierce. You would burn in minutes, and see your shadow edged in blue."}[S.star];if(st&&b.light>0)R.push(["Light",st]);
 return R};
})();

/* the nearest colour mammal pigments can make */
PB.melanin=hex=>{const n=parseInt(hex.slice(1),16),r=(n>>16)/255,g=(n>>8&255)/255,b=(n&255)/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2,d=mx-mn;let h=0,s=d?d/(1-Math.abs(2*l-1)):0;if(d)h=mx===r?((g-b)/d+6)%6:mx===g?(b-r)/d+2:(r-g)/d+4;h*=60;if(s<.13)return hex;if(h>=14&&h<=46)s=Math.min(s,.64);else if(h<14||h>325){h=16;s=Math.min(s,.52)}else if(h<=70){h=44;s=Math.min(s,.45)}else s=.12;const c=(1-Math.abs(2*l-1))*s,x=c*(1-Math.abs(h/60%2-1)),m=l-c/2,k=h/60|0,q=[[c,x,0],[x,c,0],[0,c,x],[0,x,c],[x,0,c],[c,0,x]][k%6];return"#"+q.map(v=>Math.round((v+m)*255).toString(16).padStart(2,"0")).join("")};
