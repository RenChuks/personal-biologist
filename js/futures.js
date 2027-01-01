/* Futures: one starting animal, one changed world, two hundred separate populations.
   Nothing here says which body wins. Each population changes by the breeder's equation (response = genetic variation × pull), drifts by luck,
   grows or shrinks by how well its bodies cope, and can die out. What nobody has measured is drawn afresh for every run, so the spread of
   endings shows what we do not know as well as what luck can do. */
var PB=self.PB=self.PB||{};
(()=>{"use strict";
const{exp,log,sqrt,min,max,abs,round}=Math,clamp=(x,a,b)=>x<a?a:x>b?b:x;
const rngOf=s=>{let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619);return()=>{h=Math.imul(h^h>>>15,2246822507);h=Math.imul(h^h>>>13,3266489909);return((h^=h>>>16)>>>0)/4294967296}};
/* how much of the visible difference between parents is passed on, by kind of trait. Order after Mousseau & Roff 1987, values rounded */
const H2={m:.45,p:.33,b:.3,l:.25};
/* what can change. sd = usual spread between neighbours, as a fraction (heat: degrees). food = extra food for each unit of change.
   w = how far it can go before it leaves anything seen in living animals of that kind; our own reading of the extremes, in natural logs */
const A={
 size:{n:"Body weight",c:"m",w:[-3.4,3.4],sd:.13,up:"bigger bodies",dn:"smaller bodies",food:.75,ok:()=>1},
 legs:{n:"Leg length",c:"m",w:[-0.9,0.8],sd:.045,up:"longer legs",dn:"shorter legs",food:-.1,ok:f=>f.leg},
 stout:{n:"Leg bone thickness",c:"m",w:[-0.6,0.9],sd:.05,up:"thicker leg bones",dn:"finer leg bones",food:.08,ok:f=>f.leg},
 coat:{n:"Warmth of the coat",c:"m",w:[-2,1.1],sd:.12,up:"warmer coats",dn:"thinner coats",food:.03,ok:f=>f.endo},
 vent:{n:"Shedding heat",c:"p",w:[-1,1.1],sd:.12,up:"better cooling",dn:"less cooling",food:.03,ok:f=>f.endo},
 heat:{n:"Best body temperature",c:"p",w:[-14,6],sd:.8,lin:1,up:"bodies tuned to more warmth",dn:"bodies tuned to more cold",food:0,ok:f=>!f.endo},
 fat:{n:"Fat stores",c:"p",w:[-1,1.2],sd:.15,up:"bigger fat stores",dn:"leaner bodies",food:.08,ok:()=>1},
 thrift:{n:"Thrift (energy saved at rest)",c:"p",w:[-0.6,0.7],sd:.08,up:"slower, thriftier bodies",dn:"faster-burning bodies",food:-.6,ok:()=>1},
 dry:{n:"Saving water",c:"p",w:[-0.8,1.3],sd:.1,up:"better water saving",dn:"looser water saving",food:.05,ok:f=>!f.wet},
 air:{n:"Grip on oxygen",c:"p",w:[-0.4,0.6],sd:.07,up:"a stronger grip on oxygen",dn:"a weaker grip on oxygen",food:.05,ok:()=>1},
 eyes:{n:"Eyes",c:"m",w:[-3,0.9],sd:.05,up:"bigger eyes",dn:"smaller eyes",food:.06,ok:f=>f.eyes},
 sense:{abs:1,n:"Smell, hearing and touch",c:"p",w:[-1,1.5],sd:.1,up:"sharper smell, hearing and touch",dn:"duller smell, hearing and touch",food:.06,ok:()=>1},
 jaw:{n:"Biting force",c:"m",w:[-1.2,1.4],sd:.1,up:"stronger bites",dn:"weaker bites",food:.05,ok:f=>f.jaw},
 gut:{n:"Gut power",c:"p",w:[-0.8,1],sd:.08,up:"stronger guts",dn:"simpler guts",food:.08,ok:()=>1},
 speed:{n:"Escape speed",c:"p",w:[-0.6,0.5],sd:.05,up:"faster escapes",dn:"slower escapes",food:.15,ok:()=>1},
 guard:{n:"Armour (hide, scales, shell or spines)",c:"m",w:[-2,1.6],sd:.1,up:"tougher armour",dn:"thinner armour",food:.15,ok:()=>1},
 match:{abs:1,n:"Colour match with the ground",c:"m",w:[-1.2,1.2],sd:.15,up:"colours that match the ground",dn:"looser colour match",food:0,ok:()=>1},
 horn:{n:"Horns, antlers or tusks",c:"m",w:[-2.5,1.4],sd:.12,up:"bigger weapons",dn:"smaller weapons",food:.08,ok:f=>f.horn},
 detox:{abs:1,n:"Poison tolerance",c:"p",w:[-1,3.4],sd:.3,up:"poison tolerance",dn:"less poison tolerance",food:.05,ok:()=>1},
 immune:{abs:1,n:"Resistance to disease",c:"p",w:[-1,2.6],sd:.3,up:"disease resistance",dn:"less disease resistance",food:.05,ok:()=>1},
 pace:{n:"Breeding younger",c:"l",w:[-0.6,0.8],sd:.1,up:"younger parents",dn:"older parents",food:.1,ok:()=>1},
 swim:{n:"Swimming",c:"m",w:[-0.8,1.3],sd:.08,up:"better swimming",dn:"poorer swimming",food:.04,ok:f=>!f.wet},
 calm:{abs:1,n:"Calm around people",c:"b",w:[-2,2.4],sd:.3,up:"calmer animals",dn:"warier animals",food:0,ok:()=>1}};
PB.FA=A;
/* what can happen. d = size of the problem in natural logs, use = what each trait does about it, k = deaths for each unit left unsolved */
const P={
 temp:{n:"Climate",u:"°C",lo:-25,hi:15,st:1,z:0,q:"How much warmer or colder the whole range becomes."},
 water:{n:"Water",u:"%",lo:10,hi:100,st:5,z:100,q:"Water to drink, against what they are used to.",d:v=>.8*log(100/v),k:.9,use:{dry:1,size:.2,thrift:.3,vent:-.2},ok:f=>!f.wet},
 air:{n:"Oxygen",u:"%",lo:45,hi:100,st:5,z:100,q:"Oxygen against sea level. 50% is about 5,500 m up a mountain.",d:v=>log(100/v),k:1.6,use:{air:1,thrift:.4,speed:-.15}},
 light:{n:"Light",u:"%",lo:0,hi:100,st:5,z:100,q:"0% is a sealed cave.",d:v=>.35*log(100/(v+2)),k:.7,use:{sense:1,eyes:.6}},
 hunt:{n:"Hunters",u:"×",lo:0,hi:4,st:.25,z:1,q:"How many predators, against today.",d:v=>v>1?log(v):0,k:.8,use:{speed:1,legs:.5,guard:.8,match:.5,sense:.5,pace:.5,calm:-.25},ok:f=>1},
 food:{n:"Food",u:"%",lo:20,hi:100,st:5,z:100,q:"Less food also means room for fewer animals.",d:v=>log(100/v),k:.55,use:{}},
 lean:{n:"Hungry seasons",u:"×",lo:1,hi:4,st:.25,z:1,q:"How long the empty part of each year lasts, against today.",d:v=>log(v),k:.8,use:{fat:1,size:.25,thrift:.6}},
 tough:{n:"Hard food",u:"×",lo:1,hi:4,st:.25,z:1,q:"Seeds, shells or bones this many times harder to break.",d:v=>log(v),k:.8,use:{jaw:1,size:.67},ok:f=>f.jaw&&!f.liq},
 coarse:{n:"Poor food",u:"×",lo:1,hi:3,st:.25,z:1,q:"Food this many times harder to digest.",d:v=>log(v),k:.8,use:{gut:1,size:.25,thrift:.3},ok:f=>!f.liq},
 plague:{n:"Disease",u:"×",lo:1,hi:6,st:.5,z:1,q:"How deadly the usual diseases become.",d:v=>log(v),k:.7,use:{immune:1}},
 poison:{n:"Poison",u:"×",lo:1,hi:20,st:1,z:1,q:"Poison in the food, soil or water, against a harmless dose.",d:v=>log(v),k:.55,use:{detox:1}},
 wade:{n:"Life in water",u:"%",lo:0,hi:100,st:10,z:0,q:"Share of the day they must now spend swimming.",d:v=>1.2*v/100,k:.9,use:{swim:1,air:.3,fat:.2,legs:-.2},ok:f=>!f.wet&&!f.fly},
 ground:{n:"New ground colour",u:"%",lo:0,hi:100,st:10,z:0,q:"How badly their colours now stand out.",d:v=>v/100,k:.8,use:{match:1},hid:1,ok:f=>!f.sap},
 g:{n:"Gravity",u:"g",lo:.3,hi:3,st:.1,z:1,q:"Weight of every step, against Earth."},
 trophy:{ok:f=>!f.sap,n:"People hunting the biggest",u:"%",lo:0,hi:60,st:5,z:0,q:"Share killed each generation, the largest first."},
 town:{ok:f=>!f.sap,n:"People close by",u:"×",lo:0,hi:3,st:.5,z:0,q:"0 is wilderness, 3 is a busy town.",d:v=>.5*v,k:.6,use:{calm:1,gut:.2}}};
PB.FP=P;
const AK=Object.keys(A),PK=Object.keys(P);PB.FAK=AK;PB.FPK=PK;
PB.FUT0={E:{},N:5000,over:1,gens:2000,h:1,runs:200,cyc:0};
/* what this animal already brings to each problem: [problem, does it have it, how much of the problem is left, in words]. The factors are our own estimates */
const HAVE=[
 ["cold","thickcoat",.6,"Thick coat"],["cold","blubber",.45,"Blubber"],["cold","fatstore",.85,"Fat stores"],["cold","torpor",.7,"Sleeps through the worst"],["cold","countercurrent",.85,"Blood vessels that save heat"],["cold",f=>f.sap,.3,"Clothes, fire and shelter"],["cold",f=>f.id.has("bareskin")&&!f.sap&&f.M<500,1.35,"Bare skin"],["cold",f=>f.endo&&pw(f.M/30,-.07,.7,1.6),0,"Small bodies lose heat fast","Big bodies hold heat well"],
 ["hot","bigears",.75,"Big ears that shed heat"],["hot","waterconserve",.85,"Made for dry heat"],["hot","nocturnal",.7,"Active at night"],["hot","thickcoat",1.25,"Thick coat in the wrong place"],["hot","blubber",1.3,"Blubber traps heat"],["hot",f=>f.endo&&f.wet,.5,"Water carries heat away"],["hot",f=>f.sap,.45,"Shade, sweat and water carriers"],["hot",f=>f.endo&&pw(f.M/30,.06,.8,1.4),0,"Big bodies shed heat slowly","Small bodies shed heat fast"],
 ["water",f=>/skin/.test(f.resp),1.9,"Thin wet skin that dries out"],["water",f=>f.cov==="scales",.6,"Scaly skin that holds water in"],["water",f=>f.cov==="chitin",.7,"A waxy outer shell"],["water",f=>f.bird,.75,"Birds waste little water"],["water","waterconserve",.4,"Built to save water"],["water",f=>f.sap,.5,"Wells and water carriers"],["water",f=>pw(f.M/30,-.05,.75,1.3),0,"Small bodies dry out fast","Big bodies dry out slowly"],
 ["air",f=>f.bird,.5,"Bird lungs, which take in fresh air even while breathing out"],["air","highhemo",.5,"Blood that grips oxygen"],["air","divespleen",.75,"A diver's store of red blood"],["air",f=>!f.endo&&f.resp!=="gills",.7,"A slow engine needs little oxygen"],["air",f=>f.resp==="gills",1.2,"Water holds little oxygen to begin with"],
 ["light","echolocation",.15,"Echolocation"],["light","electro",.3,"Feels electric fields"],["light","lateralline",.6,"Feels movement in the water"],["light","keensmell",.65,"A keen nose"],["light","nighteyes",.8,"Night eyes"],["light","eyeshine",.85,"Eyes that work in dim light"],["light","trunk",.75,"A trunk that smells and feels"],["light",f=>f.bird&&!f.id.has("nighteyes"),1.35,"Finds everything by sight"],["light",f=>f.sap,.5,"Fire and lamps"],["light",f=>/herb|graz|brows|nectar|frug|folivore/.test(f.diet)&&!f.sap,1.6,"Nothing green grows in the dark"],
 ["hunt",f=>f.shell,.35,"A shell"],["hunt","osteoderms",.5,"Bony armour"],["hunt","thickhide",.8,"Thick hide"],["hunt","venom",.65,"Venom"],["hunt","quills",.5,"Spines"],["hunt","camo",.75,"Hard to see"],["hunt","chromato",.7,"Changes colour"],["hunt","inkcloud",.7,"Ink cloud"],["hunt",f=>f.weapon,.85,"Horns, antlers or tusks"],["hunt",f=>f.fly,.6,"Can fly away"],["hunt",f=>f.soc==="group",.85,"Many eyes in the group"],["hunt",f=>f.soc==="eusocial",.7,"The colony fights back"],["hunt",f=>f.sap,.1,"Weapons and walls"],["hunt",f=>/carn/.test(f.diet)&&f.M>20&&!f.sap,.7,"A hunter itself"],
 ["lean",f=>!f.endo,.35,"Slow-burning body that can fast for weeks"],["lean","fatstore",.6,"Fat stores"],["lean","blubber",.7,"Blubber"],["lean","torpor",.4,"Sleeps through hungry months"],["lean",f=>f.sap,.35,"Stored food"],["lean",f=>f.diet==="omnivore"&&!f.sap,.85,"Eats almost anything"],["lean",f=>f.endo&&pw(f.M/30,-.12,.5,1.9),0,"Small bodies starve in days","Big bodies can fast for weeks"],
 ["tough","bunodont",.85,"Flat crushing teeth"],["tough","crushjaw",.4,"Crushing jaws"],["tough","hypsodont",.8,"Tall teeth that wear slowly"],["tough","gastroliths",.7,"Stomach stones"],["tough",f=>f.sap,.15,"Tools break the food"],["tough","trunk",.8,"A trunk to pick and pull"],
 ["coarse","ferment",.45,"A gut that ferments plants"],["coarse","hypsodont",.8,"Tall grinding teeth"],["coarse",f=>/carn|pisc/.test(f.diet),1.3,"A gut built for meat"],["coarse",f=>f.sap,.3,"Cooking"],["coarse",f=>f.diet==="omnivore"&&!f.sap,.85,"Eats almost anything"],
 ["food",f=>f.diet==="omnivore"&&!f.sap,.85,"Eats almost anything"],["food",f=>f.sap,.6,"Farming and trade"],
 ["plague",f=>f.soc==="eusocial",1.3,"Crowded colonies"],["plague",f=>f.soc==="group"&&!f.sap,1.1,"Lives in groups, so it spreads"],["plague",f=>f.soc==="solitary",.8,"Lives alone, so it spreads slowly"],["plague",f=>f.sap,.4,"Medicine"],
 ["poison",f=>/skin/.test(f.resp),1.4,"Takes it in through the skin"],["poison",f=>f.resp==="gills",1.15,"Takes it in through the gills"],["poison","ferment",.9,"Gut microbes break some down"],["poison",f=>f.sap,.5,"Clean water and doctors"],
 ["wade",f=>f.loco==="amphibious",.15,"Already half at home in water"],["wade",f=>f.plan==="serpent",.6,"Long bodies swim well"],["wade","trunk",.7,"A built-in snorkel"],["wade",f=>f.loco==="cursorial",1.2,"Built to run, not to swim"],["wade",f=>f.loco==="climber",.75,"Can stay in the trees"],["wade",f=>f.sap,.4,"Boats"],
 ["ground","chromato",.15,"Changes colour at will"],["ground","nocturnal",.8,"Active at night"],
 ["g",f=>f.plan==="serpent",.4,"Lies on the ground already"],["g",f=>f.fly?pw(f.M/.3,.1,.5,1.8):pw(f.M/30,.12,.4,1.9),0,"Heavy bodies are close to the limit already","Light bodies barely feel it"],
 ["town",f=>f.sap,.05,"These are the people"],["town",f=>f.diet==="omnivore"&&!f.sap,.75,"Eats what people leave"],["town",f=>f.M>100&&!f.sap,1.25,"Too big to go unnoticed"],["town",f=>/carn/.test(f.diet)&&f.M>20,1.3,"People fear it"],["town",f=>f.fly,.85,"Can fly out of the way"]];
const pw=(x,p,a,b)=>clamp(Math.pow(x,p),a,b);
const brings=sp=>{const c=sp.c,a=sp.a,ex=sp.form.ex||[],f={id:new Set(sp.traits.map(t=>t.id)),M:sp.mass,endo:!!a.endo,wet:!!(c.aquatic||c.loco==="swimmer"),fly:c.loco==="flier",bird:a.metab==="bird",resp:a.resp||"",cov:sp.form.cov,diet:c.diet,soc:c.social,loco:c.loco,plan:sp.plan,sap:c.mind==="sapient",shell:ex.includes("shell"),weapon:ex.some(x=>/horns|tusks|antler/.test(x))},v={},w={};
 for(const[k,t,fx,n,n2]of HAVE){let q=typeof t==="string"?f.id.has(t):t(f);if(!q)continue;q=fx||q;if(abs(q-1)<.06)continue;v[k]=(v[k]||1)*q;(w[k]=w[k]||[]).push([n2&&q<1?n2:n,+q.toFixed(2)])}
 for(const k in v)v[k]=+clamp(v[k],.1,2.6).toFixed(3);return{v,w}};
/* plain facts about the starting animal */
PB.futOf=sp=>{const c=sp.c,a=sp.a,wet=!!(c.aquatic||c.loco==="swimmer"),plan=sp.plan,ex=(sp.form.ex||[]).join(" ")+" "+sp.traits.map(t=>t.id).join(" "),M=sp.mass,has=id=>sp.traits.some(t=>t.id===id);
 const Q=brings(sp);return{v:Q.v,w:Q.w,sap:c.mind==="sapient",M0:M,bare:!/fur|feathers/.test(sp.form.cov),skin:(sp.form.ex||[]).includes("shell")||sp.form.cov==="chitin"?"Shell":sp.form.cov==="scales"?"Scales":sp.form.cov==="feathers"?"Skin and feathers":sp.form.cov==="fur"?"Hide":"Skin",croc:sp.S.anc==="croc",endo:!!a.endo,floor:a.endo?null:coldOf(sp.S,M),tb:a.metab==="bird"?41:37,T0:!a.endo&&HOME[sp.S.sl]!=null?HOME[sp.S.sl]:c.temp,g0:c.g||1,wet,fly:c.loco==="flier",leg:!wet&&a.limbs>0&&/quadruped|upright|theropod|hexapod|octopod|centauroid/.test(plan)?1:0,
  eyes:!has("eyeloss"),jaw:!/sessile/.test(plan)&&!has("toothless")&&!has("filterfeed")?1:0,horn:/horns|tusks|antler/.test(ex)?1:0,grp:a.grp,
  /* above about 150 kg adults have few hunters, above a tonne almost none (Sinclair 2003) */
  prey:clamp(1-.85*log(M/150)/log(1000/150),.15,1),big:clamp(.2*Math.log10(M/2),-.4,.45),
  /* the island rule: with few hunters and rivals, small land animals tend to grow and large ones to shrink (Benítez-López and colleagues 2021).
     Small bodies starve first in a shortage, so for them being smaller saves little. Where the turn comes is our own estimate */
  isl:clamp(.3*Math.log10(M/2),-.5,.45),sm:clamp(.1+.3*Math.log10(M/.5),.1,1),liq:/nectar|sang|filter|photo/.test(c.diet),ice:sp.S.sl==="polar"?1:0,
  gen:PB.genOf(sp),
  /* most young one parent can replace itself with in good times: r × generation time is close to 1 in birds, mammals and sharks */
  R:/Mammals|Birds/.test(a.grp)?2.7:4}};
PB.futAxes=F=>AK.filter(k=>A[k].ok(F));PB.futPress=F=>PK.filter(k=>!P[k].ok||P[k].ok(F));
/* everything the chosen world asks of this animal: [pressure, size of problem, deaths per unit, what each trait does] */
const vu=(F,k)=>F.v&&F.v[k]||1;
/* warming melts the sea ice polar bears hunt from, so every degree lengthens their hungry season. The amount per degree is our own estimate */
const DEM=(F,E)=>{const o=[],melt=F.ice&&E.temp>0?log(1+.5*E.temp):0;if(melt&&!(E.lean>1))E=Object.assign({},E,{lean:1+1e-9});for(const p of PK){let v=E[p];/* water under ice stays liquid, so it never gets colder than about 0 */if(p==="temp"&&F.wet&&v<0)v=min(0,max(v,1-F.T0));if(v==null||v===P[p].z||P[p].ok&&!P[p].ok(F))continue;const q=P[p];
  if(p==="temp"){if(F.endo){const gap=max(2,F.tb-F.T0),now=max(2,F.tb-F.T0-v),d=log(now/gap);if(v<0)o.push({p,d:d*vu(F,'cold'),k:1.6,use:{coat:1,fat:.35,size:.19,legs:-.15,vent:-.4,thrift:-.3}});else o.push({p,d:-d*vu(F,'hot'),k:1.6,use:{vent:1,coat:-1,size:-.19,legs:.15}})}else o.push({p,d:v*(v<0?vu(F,'cold'):vu(F,'hot')),ecto:1,gone:{a:F.floor-F.T0,v,r:log(F.R)/2},w:F.T0>=24?3.2:F.T0>=16?4:5,use:{heat:1}})}
  else if(p==="g"){if(F.wet)continue;const r=log(v/F.g0)*(v>F.g0?vu(F,'g'):1);if(F.fly)o.push({p,d:1.5*r,k:.8,use:{speed:1,size:-.3}});else o.push({p,d:r,k:.8,use:{stout:2,size:-.33,legs:-.6},pay:r<0})}
  else if(p==="trophy")o.push({p,d:v/100,take:1,use:{size:-1,horn:-1,pace:.5}});
  else if(p==="hunt"){const use=Object.assign({size:F.big},q.use);if(v>1)o.push({p,d:q.d(v)*vu(F,'hunt'),k:q.k*2*F.prey,use});else o.push({p,d:0,idle:(1-v)*F.prey,use:{size:F.isl,guard:.8,speed:.6,legs:.4,sense:.3,calm:-.25}})}
  else if(p==="light"&&v<1)o.push({p,d:q.d(v)*vu(F,p),k:q.k,use:{sense:1},idleOf:{eyes:1}});
  else if(p==="food")o.push({p,d:q.d(v)*vu(F,p),k:q.k,use:{},food:1});
  else{if(q.hid&&F.prey<.2)continue;o.push({p,d:q.d(v)*vu(F,p)+(p==="lean"?melt:0),k:q.k*(q.hid?F.prey:1),use:q.use})}}
 o.sm=F.sm;if(!F.endo)o.hw=[min(-.5,F.floor-F.T0),clamp(31-F.T0,1.5,6)];return o};
PB.futDem=DEM;
/* running costs show up only when something is asked for, so home is a true resting point */
/* cold-blooded animals cannot follow the cold for ever. COLD = the yearly average, in degrees, below which their closest living kin are not found.
   Alligators, the hardiest of the crocodilians: 14.2, Markwick 1998. The others are our own estimates from where relatives live */
const COLD={croc:17,alligator:14.2,lizard:5,snake:4,turtle:10,salamander:-2,frog:-2,fish:1,shark:6,cephalopod:3,spider:0,ant:-2,komodo:13,landiguana:16,marineiguana:16,python:13,cobra:13,anole:13,chameleon:11,greenturtle:16,loggerhead:12,axolotl:8},HOME={frog:8};
const coldOf=(S,M)=>{const c=COLD[S.sl];if(c!=null)return c;const b=COLD[S.anc];return b==null?0:/lizard|snake/.test(S.anc)&&M>5?max(b,12):b};
/* heat tolerance rises far more slowly than it falls: 0.04 degrees a generation in zebrafish bred for it (Morgan 2020) */
const UPH=.25;
const VS=20,RET=.04,NLOC=500,VM=.001,NE=.2;
/* every assumption above can be replaced from the research bench: o.as = {h2:{trait:value}, sd, vs, ret, nloc, vm, ne, kk, eff, beh, R, unc}.
   unc = how much of "nobody has measured this" is drawn afresh for each run: 1 as usual, 0 leaves only luck */
PB.FVER="2.0";
PB.FASSUME={h2:H2,sd:1,vs:VS,ret:RET,nloc:NLOC,vm:VM,ne:NE,kk:1,eff:1,beh:1,unc:1};
const as=(o,k)=>o.as&&o.as[k]!=null?o.as[k]:PB.FASSUME[k],fixR=(F,o)=>o.as&&o.as.R?Object.assign({},F,{R:o.as.R}):F,h2of=(o,k)=>o.as&&o.as.h2&&o.as.h2[k]!=null?o.as.h2[k]:H2[A[k].c]*o.h;
/* how well one average body does: natural log of the share of its possible young that make it. z in natural logs, on = how far the change has come.
   b (if given) receives the exact slope for each trait: how hard selection pulls on it */
const fit=(ax,dem,z,th,on,q,out,b)=>{let L=0;const n=ax.length;let cost=0;for(let i=0;i<n;i++){const a=q.A[i],e=(z[i]-th[i])/a.sd;L-=e*e/(2*q.vs);cost+=a.food*z[i];if(b)b[i]=-e/(q.vs*a.sd)}
 let fd=0;for(let j=0;j<dem.length;j++){const D=dem[j],u=q.use[j],d=D.d*on*(1-q.beh[j]);if(D.food){fd=d;continue}
  let s=0;for(let i=0;i<n;i++)s+=u[i]*z[i];let l=0,ls=0;/* ls = change in deaths for each unit of s */
  if(D.ecto){const e=d-s,w=e>0?D.w:D.w*1.5;l=e*e/(2*w*w);ls=-e/(w*w);/* past the edge where their kin stop, births cannot keep up: two degrees beyond it there is no growth left */l+=D.gone.r*max(0,D.gone.a+(q.ed||0)-D.gone.v*on)}
  else if(D.take){let t=0;for(let i=0;i<n;i++)if(q.tr[i])t+=z[i]/q.A[i].sd;const ex=exp(-.9*t),pc=clamp(2*d/(1+ex),0,.97),pa=q.pi<0?1:exp(-1.2*z[q.pi]);l=-log(1-pc)*pa;if(b){const dl=pa/(1-pc)*pc*ex*.9/(1+ex);for(let i=0;i<n;i++)if(q.tr[i])b[i]-=dl/q.A[i].sd;if(q.pi>=0)b[q.pi]+=1.2*l}}
  else if(D.idle){const e=exp(clamp(s,-4,1.5));l=.3*D.idle*on*(e-1);ls=.3*D.idle*on*e}
  else if(D.pay){const e=exp(clamp(s,-4,1.5));l=.25*-d*(e-1);ls=.25*-d*e}
  else{const m=d-s;if(m>0){const v=m/(m+.12);l=q.k[j]*m*v;ls=-q.k[j]*(2*v-v*v)}}
  if(ls&&b)for(let i=0;i<n;i++)b[i]-=ls*u[i];
  if(D.idleOf&&q.ei>=0){const e=exp(z[q.ei]);l+=.3*on*(e-1);if(b)b[q.ei]-=.3*on*e}
  L-=l;if(out)out[j]=l}
 /* food: need against what is there. Extra need only bites when food is short */
 const w=fd>0?1:.15,m=fd+cost*w;if(m>0){const v=m/(m+.12),l=.55*m*v;L-=l;if(out)out[dem.length]=l;if(b){const g=.55*(2*v-v*v)*w;for(let i=0;i<n;i++)b[i]-=g*q.A[i].food}}else if(out)out[dem.length]=0;
 q.cost=cost;return L};
const idx=(ax,q,sm,hw)=>{q.A=ax.map(k=>k==="heat"&&hw?Object.assign({},A[k],{w:hw}):k==="size"&&sm<1?Object.assign({},A[k],{food:A[k].food*sm}):A[k]);q.pi=ax.indexOf("pace");q.ei=ax.indexOf("eyes");q.tr=ax.map(k=>k==="size"||k==="horn"?1:0);return q};
PB.futFit=fit;
const gauss=r=>{let u;do u=r();while(u<1e-12);return sqrt(-2*log(u))*Math.cos(6.283185307179586*r())};
/* what nobody has measured for this animal, drawn afresh for every run */
const draw=(ax,dem,o,r)=>{const u=as(o,'unc'),q=idx(ax,{h:ax.map(k=>clamp(h2of(o,k)*exp(u*(.5*gauss(r)-.12)),.02,.9)),use:dem.map(D=>ax.map(k=>D.use[k]?D.use[k]*as(o,'eff')*exp(u*(.35*gauss(r)-.06)):0)),k:dem.map(D=>(D.k||1)*as(o,'kk')*exp(u*.3*gauss(r))),beh:dem.map(D=>/^(g|food|poison|plague|trophy)$/.test(D.p)?0:.3*(u<1?u*r()+(1-u)*.5:r())*as(o,'beh')),vs:as(o,'vs')*exp(u*.3*gauss(r)),ed:u*1.5*gauss(r)},dem.sm,dem.hw);const m=as(o,'sd');if(m!==1)q.A=q.A.map(a=>Object.assign({},a,{sd:a.sd*m}));return q};
const plain=(ax,dem)=>idx(ax,{h:ax.map(k=>H2[A[k].c]),use:dem.map(D=>ax.map(k=>D.use[k]||0)),k:dem.map(D=>D.k||1),beh:dem.map(()=>.15),vs:VS},dem.sm,dem.hw);PB.futPlain=plain;
const T=120;
/* one population from start to finish */
const one=(F,ax,dem,o,seed,times)=>{const r=rngOf("fut"+seed),n=ax.length,q=draw(ax,dem,o,r),sd=q.A.map(a=>a.sd),z=new Float64Array(n),th=new Float64Array(n),ms=new Float64Array(n),fl=new Float64Array(n).fill(1),ve=q.h.map(h=>1-h),Z=new Float32Array((T+1)*n),Ns=new Float32Array(T+1),why=new Float64Array(dem.length+1);
 let N=o.N,out=-1,ti=1;Ns[0]=N;const food=dem.find(D=>D.food),lR=log(F.R),b=new Float64Array(n);let g=0;
 const RR=as(o,'nloc')*2,VM=as(o,'vm'),RET=as(o,'ret'),NE=as(o,'ne');
 while(g<o.gens){const slow=g>800&&N>.3*o.N&&o.gens>3000,dt=slow?min(8,o.gens-g):1;g+=dt;
  let on=o.over>1?min(1,g/o.over):1;if(o.cyc>1&&(g/o.cyc|0)%2)on=0;
 
  /* the pull on each trait, in spreads */
  fit(ax,dem,z,th,on,q,why,b);for(let i=0;i<n;i++)b[i]=clamp(b[i]*sd[i],-1.2,1.2);
  /* about a tenth of a wild herd counts genetically once booms and busts are included (Frankham 1995). Those happen inside the run here, so a fifth */
  const Ne=max(2,NE*N);
  for(let i=0;i<n;i++){/* genetic variation: used up by fast change, lost by luck in small herds, refilled slowly by mutation */
   const R2=RR*q.h[i],V=q.h[i]*fl[i]*max(.02,1-ms[i]*ms[i]/R2),d=V*b[i]*(b[i]>0&&q.A[i].lin?UPH:1)*dt+sqrt(V*dt/Ne)*gauss(r)*(V>0?1:0);
   z[i]=clamp(z[i]+d*sd[i],q.A[i].w[0],q.A[i].w[1]);ms[i]=(ms[i]+d)*(1-min(.5,VM*ve[i]/q.h[i]*dt));fl[i]+=dt*(VM*ve[i]/q.h[i]*(1-fl[i])-fl[i]/(2*Ne));if(fl[i]<.001)fl[i]=.001;
   /* the rest of the body slowly retunes around the new shape. The rate is our own estimate. Even so, Jersey's dwarf deer shrank faster than this lets them */
   th[i]+=(z[i]-th[i])*(1-exp(-RET*dt))}
  /* numbers: how many each can leave, against how many the place can feed */
  const L=fit(ax,dem,z,th,on,q,why),K=max(1,o.N*(food?exp(-food.d*on):1)*exp(-q.cost)),mu=N*F.R*exp(min(0,L)+.12*gauss(r))/(1+(F.R-1)*N/K);
  N=mu>60?mu+sqrt(mu)*gauss(r):(()=>{const e=exp(-mu);let k=0,p=r();while(p>e){k++;p*=r()}return k})();
  while(ti<=T&&g>=times[ti]){for(let i=0;i<n;i++)Z[ti*n+i]=z[i];Ns[ti]=max(0,N);ti++}
  if(N<2){out=g;break}}
 for(;ti<=T;ti++){for(let i=0;i<n;i++)Z[ti*n+i]=z[i];Ns[ti]=out<0?N:0}
 return{Z,N:Ns,out,why:Array.from(why),h:q.h,beh:q.beh}};
/* time points: close together early, when most happens */
PB.futTimes=g=>Array.from({length:T+1},(_,i)=>round(g*Math.pow(i/T,1.6)));
PB.futRun=(F,o0,seed,runs)=>{const o=Object.assign({},PB.FUT0,o0);F=fixR(F,o);const ax=PB.futAxes(F),dem=DEM(F,o.E),times=PB.futTimes(o.gens),R=[];for(let i=0;i<(runs||o.runs);i++)R.push(one(F,ax,dem,o,seed+"-"+i,times));return{ax,dem,times,R,o,F}};
/* read the runs: who lived, and how the living solved it */
PB.futRead=X=>{const{ax,dem,R,times,F}=X,n=ax.length,N=R.length,q=plain(ax,dem),alive=R.filter(r=>r.out<0),end=r=>Array.from(r.Z.subarray(T*n,T*n+n));
 const br={};alive.forEach(r=>{const z=end(r);r.z=z;const s=z.map((x,i)=>x/A[ax[i]].sd);let sc=ax.map((k,i)=>0);dem.forEach((D,j)=>{const w=D.food?.6:D.idle||D.pay?.5:1;if(D.food){sc=sc.map((v,i)=>v+max(0,-A[ax[i]].food*z[i])*w);return}
    const sum=ax.reduce((t,k,i)=>t+max(0,(D.idle||D.pay||D.take?-1:1)*(D.take?s[i]*(k==="size"||k==="horn"?.06:k==="pace"?-.06:0):q.use[j][i]*z[i])),0),tot=max(.05,D.d||D.idle||.1);ax.forEach((k,i)=>{const c=(D.idle||D.pay||D.take?-1:1)*(D.take?s[i]*(k==="size"||k==="horn"?.06:k==="pace"?-.06:0):(D.ecto?z[i]*Math.sign(D.d)*(k==="heat"?1:0)/4:q.use[j][i]*z[i]));if(c>0)sc[i]+=c*w/(D.ecto?1:max(.2,sum))*min(1,(D.ecto?abs(z[i]/D.d)*2:sum/tot*2))});if(D.idleOf)ax.forEach((k,i)=>{if(D.idleOf[k]&&z[i]<0)sc[i]+=-z[i]*.8})});
   const o=sc.map((v,i)=>[v,i]).sort((a,b)=>b[0]-a[0]),big=max(...s.map(abs));r.sc=sc;
   const top=o[0],two=o[1];let key;if(!dem.length||big<.8||top[0]<.04)key="same";else{const id=i=>ax[i]+(z[i]>0?"+":"-");key=two&&two[0]>.55*top[0]&&abs(s[two[1]])>1?[id(top[1]),id(two[1])].sort().join("&"):id(top[1])}
   (br[key]=br[key]||[]).push(r)});
 let L=Object.entries(br).map(([k,v])=>({k,v})).sort((a,b)=>b.v.length-a.v.length);
 /* small groups join the bigger group that shares their main answer */
 const keep=L.filter((b,i)=>i<4&&b.v.length>=max(3,.05*N)),rest=L.filter(b=>!keep.includes(b));if(!keep.length&&L.length)keep.push(rest.shift());rest.forEach(b=>{const t=keep.find(k=>b.k.split("&").some(p=>k.k.split("&").includes(p)))||keep.find(k=>k.k!=="same")||keep[0];if(t)t.v.push(...b.v)});
 const med=a=>{a=a.slice().sort((x,y)=>x-y);return a.length?a.length%2?a[a.length>>1]:(a[a.length/2-1]+a[a.length/2])/2:0},qt=(a,p)=>{a=a.slice().sort((x,y)=>x-y);return a[clamp(round(p*(a.length-1)),0,a.length-1)]};
 keep.forEach(b=>{b.n=b.v.length;b.z=ax.map((_,i)=>med(b.v.map(r=>r.z[i])));b.lo=ax.map((_,i)=>qt(b.v.map(r=>r.z[i]),.1));b.hi=ax.map((_,i)=>qt(b.v.map(r=>r.z[i]),.9));b.N=med(b.v.map(r=>r.N[T]))});keep.sort((a,b)=>b.n-a.n);
 const dead=R.filter(r=>r.out>=0),why=dem.map((D,j)=>({p:D.p,v:dead.reduce((s,r)=>s+r.why[j],0)}));if(dead.length)why.push({p:"food",v:dead.reduce((s,r)=>s+r.why[dem.length],0)});
 return{alive:alive.length,dead:dead.length,n:N,br:keep,why:why.sort((a,b)=>b.v-a.v),outMed:med(dead.map(r=>r.out)),med:ax.map((_,i)=>med(alive.map(r=>r.z[i]))),sprd:ax.map((k,i)=>alive.length?sqrt(alive.reduce((s,r)=>s+(r.z[i]/A[k].sd)**2,0)/alive.length):0)}};
/* the same start with one thing changed, to see what decides the ending */
const scaleE=(o,k)=>({E:Object.fromEntries(Object.entries(o.E).map(([p,v])=>[p,clamp(P[p].z+(v-P[p].z)*k,P[p].lo,P[p].hi)]))}),moved=(o,k)=>JSON.stringify(scaleE(o,k).E)!==JSON.stringify(o.E);
PB.FLEV=[
 {id:"more",up:1,n:"Four times as many animals",f:o=>({N:o.N*4})},{id:"slow",up:1,n:"The change comes ten times slower",f:o=>({over:max(10,o.over*10),gens:max(o.gens,o.over*20)}),ok:o=>o.cyc<2},
 {id:"half",up:1,n:"The change goes half as far",f:o=>scaleE(o,.5)},{id:"var",up:1,n:"Half as much more inherited variety",f:o=>({h:o.h*1.5})},
 {id:"few",n:"A tenth as many animals",f:o=>({N:max(20,round(o.N/10))})},{id:"fast",n:"The change comes all at once",f:()=>({over:1}),ok:o=>o.over>=5&&o.cyc<2},
 {id:"far",n:"The change goes half as far again",f:o=>scaleE(o,1.5),ok:o=>moved(o,1.5)},{id:"less",n:"Half the inherited variety",f:o=>({h:o.h*.5})}];
/* where a body could hold its numbers in the new world, for two traits at a time */
PB.futMap=(X,rest,ix,iy,x0,x1,y0,y1,W,H,on)=>{const{ax,dem,F}=X,q=plain(ax,dem),z=rest.slice(),th=z.slice(),g=new Float32Array(W*H),l=log(F.R);for(let j=0;j<H;j++)for(let i=0;i<W;i++){z[ix]=x0+(x1-x0)*(i+.5)/W;z[iy]=y0+(y1-y0)*(j+.5)/H;th[ix]=z[ix]*.75;th[iy]=z[iy]*.75;g[j*W+i]=l+fit(ax,dem,z,th,on,q)}return g};
/* plain breeder's equation with luck, for the track record: start, pull (in spreads), heritability, spread, herd, generations */
PB.futCheck=({m0,S,h2,sd,N,gens=1,runs=2000,seed="t",h2sd=.08})=>{const r=rngOf("chk"+seed),R=[];for(let i=0;i<runs;i++){let m=m0;const h=clamp(h2+h2sd*gauss(r),.02,.98);for(let g=0;g<gens;g++)m+=h*S+sd*sqrt(1/N)*gauss(r);R.push(m)}R.sort((a,b)=>a-b);return{mid:m0+h2*S*gens,lo:R[runs*.05|0],hi:R[runs*.95|0]}};
/* a slice of the runs, so several workers can share them */
PB.futSlice=(F,o0,seed,a,b)=>{const o=Object.assign({},PB.FUT0,o0);F=fixR(F,o);const ax=PB.futAxes(F),dem=DEM(F,o.E),times=PB.futTimes(o.gens),R=[];for(let i=a;i<b;i++)R.push(one(F,ax,dem,o,seed+"-"+i,times));return R};
PB.futPack=(F,o0,R)=>{const o=Object.assign({},PB.FUT0,o0);return{ax:PB.futAxes(F),dem:DEM(F,o.E),times:PB.futTimes(o.gens),R,o,F}};
/* as a background worker */
if(typeof document==="undefined"&&typeof importScripts==="function")self.onmessage=e=>{const{id,job,F,o,seed,a,b}=e.data;for(let i=a;i<b;i+=5){const R=PB.futSlice(F,o,seed,i,Math.min(b,i+5));self.postMessage({id,job,a:i,R})}};
})();
