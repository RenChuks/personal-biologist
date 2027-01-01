/* Markings: the patches of colour that make a real animal recognisable at a glance.
   Each one is pinned to a place, so it moves with the body when somebody reshapes it.
   H = on the head, in head lengths from its middle (forward, up, out). B = on the body, as shares of its box (0 tail to 1 nose, 0 ground to 1 top, 0 middle to 1 edge).
   U = the underside. G = from the ground up. hard = beaks, bare legs and claws rather than the coat. */
window.PB=window.PB||{};
(function(){
const H=(c,x,y,z,a,b,d,s=.2,k=1)=>({k:0,c,p:[x,y,z],r:[a,b,d],s,q:k}),B=(c,x,y,z,a,b,d,s=.2,k=1)=>({k:1,c,p:[x,y,z],r:[a,b,d],s,q:k}),
U=(c,t=-.2,x0=0,x1=1,s=.28,bar=0,k=1)=>({k:2,c,p:[t,x0,x1],r:[bar,0,0],s,q:k}),G=(c,y,x0=0,x1=1,s=.05,k=1)=>({k:3,c,p:[y,x0,x1],r:[0,0,0],s,q:k}),hard=m=>Object.assign({},m,{h:1});
const W="#efe8da",K="#15120f",CR="#e6d6b4",YL="#e0a51f",muz=(c=W,k=.9)=>H(c,1.05,-.5,0,.62,.4,.6,.25,k),cheek=(c=W,k=.9)=>H(c,.25,-.62,.5,.5,.36,.45,.3,k),brow=(c=W,k=.8)=>H(c,.55,.42,.34,.26,.14,.2,.35,k),throat=(c=W,k=.9)=>H(c,-.35,-.95,0,.9,.55,.6,.3,k),tip=(c,x=.07,k=1)=>B(c,0,.5,0,x,1.2,1.4,.2,k),legs=(c,y=.3)=>hard(G(c,y,0,y<1?1:.7,.03)),beak=c=>hard(H(c,1.15,-.15,0,.95,.75,.7,.15));
const cat=(u=W)=>[U(u,-.25),muz(u),cheek(u,.75),brow(u,.6),throat(u,.8)];
/* iris colours of birds whose family default (yellow for hunters) would be wrong */
PB.EYES={peregrine:"#2b190d",gyrfalcon:"#2b190d",owl:"#150d08",eagle:"#8f5a22",crow:"#1e130c",hoodedcrow:"#1e130c",duck:"#2b190d",goose:"#3a2314",swan:"#2b1b10"};
PB.MARKS={
 lion:[U(CR,-.3),muz(CR,.8),brow(CR,.5),tip("#2c1c12",.05)],tiger:[...cat("#f4eee2")],leopard:cat("#f2e6cf"),jaguar:cat("#f0e2c4"),snowleopard:cat("#f2f0ec"),cheetah:[...cat("#f3ead6"),tip(W,.03)],
 cat:[muz(W,.7),U(W,-.45)],wildcat:[muz(W,.7),tip(K,.05)],leopardcat:cat("#f2e9d8"),serval:cat("#f4ecd8"),lynx:[...cat("#eee6d8"),tip(K,.05)],bobcat:[...cat("#efe6d6")],puma:[muz("#f0e6d6"),U("#e8d6bb",-.3),H("#4a3626",.8,-.2,.42,.14,.24,.2,.4,.8),tip("#3a2a1e",.04)],
 wolf:[U("#ddd3c2",-.25),muz("#e4dccd",.85),cheek("#e0d7c7",.8),throat("#ddd3c2",.7),brow("#e0d7c7",.5),G("#cbbda5",.42,0,1,.1,.7)],coyote:[U("#e2d6c0",-.25),muz("#e6dbc6",.7),G("#b98a55",.42,0,1,.1,.8),tip(K,.05)],jackal:[U("#e5d8be",-.25),muz("#e8dcc4",.7),tip(K,.05)],dog:[muz("#efe4d2",.45)],
 fox:[U(W,-.3,.1,1),muz("#f6f1e6",1),cheek("#f6f1e6",1),throat("#f6f1e6",1),B("#f3ece0",.74,.5,0,.1,.16,.5,.3),G("#1b1512",.3,.15,1,.06,.95),B("#f6f2ea",0,.5,0,.085,1.2,1.4,.12)],pampasfox:[U("#e2d9c6",-.25),muz("#ece4d4",.8),throat("#ece4d4",.8),tip(K,.04)],
 brownbear:[muz("#a07a50",.6)],blackbear:[muz("#9a7048",.95)],horse:[G("#1a1310",.3,0,1,.07,.9),tip("#14100d",.14)],donkey:[muz("#efe9de",1),U("#e6dfd2",-.3),H("#efe9de",.5,.18,.5,.26,.26,.3,.3,.8)],zebra:[H("#1b1613",1.3,-.4,0,.42,.45,.6,.25,1)],
 bison:[B("#2a1b12",.85,.55,0,.32,.75,1.5,.25,.85)],cow:[muz("#e9d8c4",.5)],reddeer:[B("#e4cfa4",.02,.72,0,.1,.16,.8,.25,.9),U("#d9c4a0",-.35)],sika:[B("#f4efe4",.02,.72,0,.1,.18,.8,.2,1),U("#ece2d0",-.3)],giraffe:[G("#efe0bf",.24,0,1,.06,.95),muz("#e8d9ba",.7),U("#efe2c6",-.4)],boar:[muz("#8d8272",.4)],goat:[],
 dolphin:[U("#eceeee",-.12)],orca:[U("#f6f5f1",-.45,.12,1,.12),H("#f8f7f3",-.25,.42,.62,.5,.2,.42,.14),H("#f6f5f1",.7,-.75,0,1.3,.42,.7,.12),B("#8c949a",.42,.62,0,.1,.24,.6,.35,.85)],narwhal:[U("#eceae2",-.1)],finwhale:[U("#eceeee",-.15)],bluewhale:[U("#b9cbd4",-.3,0,1,.3,0,.6)],
 chimp:[],gorilla:[B("#8f9194",.42,.72,0,.24,.26,1.4,.35,.8)],gelada:[B("#33200f",.7,.74,0,.3,.28,1.4,.3,.8),H("#4a2c1c",-.5,.3,0,.7,.7,.9,.3,.5),B("#e2cdbf",.85,.645,0,.1,.07,.36,.2),B("#e2cdbf",.85,.55,0,.1,.09,.46,.2),B("#c9473c",.855,.645,0,.1,.062,.27,.16),B("#c9473c",.855,.55,0,.1,.076,.35,.16)],
 mouse:[U("#d9d3c8",-.3)],rat:[U("#cfc6b6",-.35)],rabbit:[U("#efe9dd",-.35),B("#f6f3ec",.0,.5,0,.06,.3,1,.25)],hare:[U("#f2ece0",-.3),B("#f6f3ec",.0,.5,0,.05,.3,1,.25)],kangaroo:[U("#e9dcc4",-.25),muz("#e6d9c2",.5)],
 chicken:[legs("#d9a92e"),beak("#c99a4a")],pheasant:[U("#7a3f1c",.1),H("#123c2c",-.3,0,0,1.5,1.4,1.3,.12),H("#c62b25",.35,.05,.55,.5,.5,.45,.12),H("#f4f1e8",-1.35,-1.75,0,.9,.38,1,.12),legs("#7d7466")],turkey:[H("#7f97b8",.1,.1,0,1.3,1.1,1.2,.2,.9),H("#c23028",.1,-1.1,0,.7,.8,.7,.25,.9),legs("#b0695c")],guineafowl:[H("#c9d6e4",.1,-.1,0,1.1,.8,1.1,.15),H("#b22a26",.6,-.75,.3,.3,.35,.4,.15),legs("#4a443c")],
 duck:[U("#cfc8bb",-.05,0,.75),H("#0f5136",-.1,0,0,1.5,1.35,1.3,.1),H("#f2efe6",-.9,-1.5,0,.9,.28,1,.1),B("#5b3424",.74,.48,0,.1,.2,.5,.2),B("#1b1b1a",.03,.5,0,.08,.3,.4,.2),beak("#d9c03a"),legs("#e2782a")],goose:[U("#e4ded3",-.2,0,.55),beak("#e58a38"),legs("#d98b7c")],swan:[beak("#e27a2c"),H("#191715",.55,.12,0,.42,.3,.55,.12),legs("#26231f")],
 peregrine:[U("#e9e0cf",.02,.0,.9,.18,62),H("#232a33",-.1,.35,0,1.2,.62,1.1,.15),H("#232a33",.3,-.35,.55,.2,.6,.3,.16),H("#f1eadb",-.1,-.6,.55,.34,.42,.4,.15),H("#f1eadb",.4,-.95,0,.7,.35,.5,.2),beak("#5b6670"),hard(H("#e5b62c",.8,.0,0,.17,.2,.3,.12)),legs("#e5b62c",1)],gyrfalcon:[legs("#d9b23a",1),beak("#6a747c"),hard(H("#d9b23a",.8,.0,0,.17,.2,.3,.12))],
 eagle:[H("#b9813a",-.75,.1,0,.9,.85,1.1,.25,.85),beak("#4b4f55"),hard(H("#e5b62c",.8,.0,0,.17,.22,.3,.12)),legs("#e5b62c",1)],owl:[H("#fbf7ee",.5,-.05,0,.62,.95,1.05,.12),U("#f6f0e2",-.05)],hoodedcrow:[H("#14151a",-.1,0,0,1.5,1.3,1.4,.15),B("#14151a",.8,.42,0,.07,.2,.3,.25),B("#14151a",.06,.5,0,.12,.5,.4,.25),B("#14151a",.5,.7,.7,.4,.9,.52,.15)],
 canary:[beak("#dba88a"),legs("#c99c84",1)],goldfinch:[H("#1b1917",-.55,.35,0,.6,.9,1,.12),H("#f2ede2",-.25,-.15,.6,.5,.65,.55,.15),H("#c4222a",.6,.0,0,.5,.85,.85,.12),beak("#e6d3bd"),U("#ece2cf",-.1),B("#1b1917",.45,.7,.72,.5,1,.5,.12),B("#f0c62c",.52,.7,.52,.06,1,.12,.12),legs("#b98d78",1)],
 bluemacaw:[U("#eeb325",.12,0,1,.14),H("#eeb325",-.4,-.9,0,.9,.5,1.1,.15),H("#f3f1ea",.45,-.1,.55,.42,.5,.4,.12),H("#3f9a4a",.5,.72,0,.5,.3,.7,.2),H("#1a1a1a",.45,-.95,0,.55,.24,.5,.15),beak("#1b1a19"),legs("#3a3734",1)],
 scarletmacaw:[H("#f4f1ea",.45,-.05,.55,.42,.5,.4,.12),B("#eec02c",.5,.7,.42,.4,1,.14,.12),B("#1f5fb0",.45,.7,.82,.5,1,.28,.12),B("#3a78c0",.16,.5,0,.1,.6,.3,.25),hard(H("#eadcc4",1.1,.1,0,.9,.55,.7,.15)),legs("#3a3734",1)],
 crocodile:[U("#d8cfa6",-.3)],siamcroc:[U("#dcd3ac",-.3)],alligator:[U("#d9d2b4",-.3)],cornsnake:[U("#e9dcc2",-.5)],python:[U("#e6dcc4",-.45)],cobra:[U("#d9cba4",-.45)],
 greenturtle:[U("#e6d9a4",-.3)],loggerhead:[U("#e8d39a",-.3),H("#9a5a30",0,0,0,1.6,1.3,1.4,.3,.8)],anole:[U("#dfe6c6",-.3)],beardeddragon:[U("#e4d6b4",-.4)],marineiguana:[],gecko:[U("#e8dcc8",-.3)],skink:[U("#d9ceb6",-.35)],
 frog:[U("#e9e2c2",-.15),H("#3a2616",-.35,-.05,.62,.5,.24,.4,.2,.9)],salmon:[U("#f0f1ee",.05,0,1,.25)],trout:[U("#ece4cf",-.15)],goldfish:[U("#f6d9a8",-.35)],carp:[U("#e6d3a0",-.2)],sturgeon:[U("#dedacb",-.2)],
 blacktip:[U("#eef0ee",.02,0,1,.08),B("#15171a",.5,1,0,.14,.1,.4,.2)],ausblacktip:[U("#eef0ee",.02,0,1,.08),B("#15171a",.5,1,0,.14,.1,.4,.2)],hammerhead:[U("#e9ebe8",-.02,0,1,.1)],
 bee:[B("#2a1c10",.5,.5,1,2,3,.76,.06,.95),B("#c08a3c",.62,.6,0,.16,.6,.3,.2,.95),H("#2e2012",.2,0,0,1.4,1.4,1.4,.2,.85)],ant:[],
 /* founder lines without a real species get a soft version, so invented animals do not look dipped in one colour */
 "@canid":[U("@p",-.3),muz("@p",.6),throat("@p",.5)],"@felid":[U("@p",-.3),muz("@p",.6)],"@ursid":[muz("@p",.5)]};
/* how fine each coat pattern is: bigger numbers mean smaller spots. Everyone else gets a size from their own name */
const PF={bee:2.5,cheetah:2.3,serval:1.5,leopard:1.45,jaguar:1.05,snowleopard:1.1,leopardcat:1.7,tiger:1.15,zebra:1.35,salmon:2.6,trout:2.4,sika:1.7,guineafowl:2.4,owl:2.4,gyrfalcon:2.2,pheasant:2.2,frog:1.3,cow:.8};
PB.patSize=sp=>PF[sp.S.sl]||sp.form.pf||1;
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),lin=v=>Math.pow(v/255,2.2);
/* which markings a creature still wears: a real animal keeps its own until somebody paints it or evolution recolours it */
PB.marksOf=function(sp){const f=sp.form,S=sp.S,st=S.sl&&PB.stockOf?PB.stockOf(S.sl):null;if(f.nomarks||S.look&&S.look.nomarks)return[];
 if(sp.traits.some(t=>/^(depigment|darkpigment|warning|brightcolor|structcolor|transparency|camo|chromato|mimicry|photosym)$/.test(t.id)&&t.src!=="founder"&&t.src!=="inherited"))return[];
 if(st){if(!PB.MARKS[S.sl])return[];return st.look&&st.look.b&&f.base.toLowerCase()!==st.look.b.toLowerCase()?[]:PB.MARKS[S.sl]}
 return PB.MARKS["@"+S.anc]||[]};
PB.markU=function(sp,rig,m){const L=PB.marksOf(sp),hf=rig.B.hf,n=hf?Math.min(12,L.length):0,a=new Float32Array(48),b=new Float32Array(48),c=new Float32Array(48),pale=()=>{const q=hex(sp.form.base);return q.map(v=>Math.round(v+(238-v)*.62))};
 for(let i=0;i<n;i++){const z=L[i];a.set([z.k+(z.h?10:0),...z.p],i*4);b.set([...z.r,z.s],i*4);c.set([...(z.c==="@p"?pale():hex(z.c)).map(lin),z.q],i*4)}
 return{uZn:n,uZa:a,uZb:b,uZc:c,uHa:hf?[...hf.at,hf.h]:[0,0,0,1],uHb:hf?[hf.c,hf.s,hf.hw,0]:[1,0,1,0],uBl:m.lo,uBh:m.hi}};
})();
