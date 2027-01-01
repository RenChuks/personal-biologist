/* The Personal Biologist: lessons. Each one is a question a class can answer with the lab: steps, a printable sheet, and teacher notes.
   Every number under "chk" is recomputed by the test suite from the same seed the student link uses, so the notes and the screen always agree. */
window.PB=window.PB||{};
(function(){
const NG={ms:["MS-LS4-4 and MS-LS4-6","https://www.nextgenscience.org/topic-arrangement/msnatural-selection-and-adaptations"],ms6:["MS-LS4-6","https://www.nextgenscience.org/pe/ms-ls4-6-biological-evolution-unity-and-diversity"],hs:["HS-LS4-2 to HS-LS4-5","https://www.nextgenscience.org/topic-arrangement/hsnatural-selection-and-evolution"]};
/* steps: [[A|text]] opens run A below, [[#page|text]] opens a page of the lab */
PB.LESSONS=[
{id:"need",q:"Do animals change because they need to?",idea:"Natural selection works on differences that are already there.",age:"Ages 11 to 16",min:40,std:["ms","hs"],
 wrong:"“The rabbits needed better camouflage, so they grew it.”",
 truth:"Needing something does not make it appear. Some rabbits happen to be born harder to spot. They live longer and have more young, who inherit it. If nobody in the population has it, nobody gets it.",
 runs:{A:{k:"mouse",E:{plague:5},N:5000,gens:300,h:1.8},B:{k:"mouse",E:{plague:5},N:5000,gens:300,h:.2}},chk:{A:128,B:77},
 steps:["A new disease reaches the mice. It is five times as deadly as anything they know. Every one of them needs to resist it. Write down how many futures out of 200 you think they will live on in.",
  "Open [[A|run A]]. In these 200 futures, resistance runs strongly in families. Write down how many futures they live on in.",
  "Open [[B|run B]]. It is the same disease and the same need, but the differences between mice are hardly passed on. Write down the number.",
  "Watch the dots on the map in both runs. In which run do they move further?"],
 head:["Run","Do they need resistance?","Is it passed on?","Live on in (out of 200)","How far did resistance move?"],rows:[["A","Yes","Strongly","",""],["B","Yes","Hardly","",""]],
 write:["Both groups needed the same thing. Why did they not get the same result?","Rewrite this so that it is right: “The mice became resistant because they had to.”"],
 see:"Run A: 128 of 200 live on. Run B: 77 of 200. The need is identical, so need cannot be the cause. What differs is how much parents pass on. In run A the survivors end up with about 5.6 times the starting resistance, in run B about twice.",
 talk:["In run A, 72 futures still end in extinction. What does that say about “nature finds a way”?","Where do new differences come from in the first place? (Mutation, and the shuffling of genes in sexual reproduction.)"],
 real:"DDT came into wide use in the 1940s. Houseflies it could not kill were [[https://stacks.cdc.gov/view/cdc/56252|reported in Italy in 1948]]. The spray did not teach any fly to resist. It removed the ones that could not."},
{id:"mice",q:"Why do mice adapt faster than elephants?",idea:"Evolution counts in generations, not years.",age:"Ages 12 to 18",min:45,std:["ms","hs"],
 wrong:"“Evolution always takes millions of years.”",
 truth:"Selection acts once per generation. A mouse in the wild is replaced by its young in under a year. An elephant takes about 27 years. In the same 300 years, mice get more than four hundred rounds of selection and elephants get eleven.",
 runs:{A:{k:"mouse",E:{poison:10},N:5000,gens:430,over:143},B:{k:"rabbit",E:{poison:10},N:5000,gens:108,over:36},C:{k:"reddeer",E:{poison:10},N:5000,gens:28,over:9},D:{k:"afele",E:{poison:10},N:5000,gens:11,over:4}},chk:{A:176,B:153,C:160,D:195},
 steps:["Poison builds up in the ground over 100 years until it is ten times the harmless dose. We follow four animals for 300 years. Put them in order: who will become the most tolerant?",
  "Open each run and write down the number of generations, then how far “Poison tolerance” moved: [[A|mouse]], [[B|rabbit]], [[C|red deer]], [[D|African elephant]].",
  "Look at the graph of how many are left. Compare the mice with the elephants.",
  "Plot tolerance against number of generations for the four animals."],
 head:["Animal","Generations in 300 years","Poison tolerance at the end","Numbers at the end"],rows:[["Mouse","","",""],["Rabbit","","",""],["Red deer","","",""],["African elephant","","",""]],
 write:["Describe the shape of your graph in one sentence.","Most elephant populations still exist after 300 years. Are they safe? Use the numbers left to answer.","Which animals in your own country would you worry about most if their world changed within a century?"],
 see:"Generations: about 430, 108, 28 and 11. Tolerance of the middle survivor: about ×8 for mice, ×2.6 for rabbits, ×1.4 for deer and ×1.2 for elephants. Elephants live on in 195 of 200 futures, but mostly because 300 years is only eleven elephant lifetimes. The middle population has fallen from 5,000 to about 320 and is still poisoned.",
 talk:["Why are the animals we worry about most, such as elephants, rhinos and whales, almost all slow breeders?","Why do bacteria and insects beat our drugs and sprays so quickly?"],
 real:"Blood-thinning rat poisons such as warfarin came into use in the early 1950s. By 1958 a farm in Scotland had rats that they did not kill, and resistant rats soon turned up in other countries too. That is a few dozen rat generations."},
{id:"twice",q:"Would it happen the same way twice?",idea:"Chance and selection work together.",age:"Ages 14 to 18",min:45,std:["hs"],
 wrong:"“Evolution is random.” Or the opposite: “There is one best answer, and evolution finds it.”",
 truth:"Which differences turn up, and who meets the hunter first, is luck. Which differences last is not luck. So histories differ in detail and agree in direction.",
 runs:{A:{k:"pheasant",E:{hunt:3},N:5000,gens:1500}},chk:{A:189},luck:1,
 steps:["Three times as many hunters arrive, and the pheasants must cope. Before running anything, write down what you think will change in their bodies.",
  "Open [[A|this run]]. In the settings on the left, open “More settings” and pick new luck, so that everyone in the class has a different number. Write your luck number down.",
  "Record how many of your 200 futures end in each way.",
  "Add your numbers to the class table on the board."],
 head:["Ending","My 200 futures","Whole class","Share of all class futures"],rows:[["","","",""],["","","",""],["","","",""],["","","",""],["Died out","","",""]],
 write:["Which endings did nearly everyone find? Which only turned up for some people?","Did any future end with pheasants that were easier to catch? Why not?","Your answers differ from your neighbour's. Does that mean the lab is broken?"],
 see:"With the luck number in the link, 189 of 200 live on. About 96 endings combine a tougher hide with colours that match the ground, 44 are warier and tougher, 26 warier and better hidden, and 23 mostly tougher. Other luck numbers shift these by ten or so either way. The direction never flips: nobody gets worse at all of them.",
 talk:["If you could rewind life on Earth and play it again, would there be eyes? Would there be people?","How many runs do you need before the share of an ending stops jumping about?"],
 real:"Twelve identical populations of the gut bacterium E. coli have been [[https://en.wikipedia.org/wiki/E._coli_long-term_evolution_experiment|evolving side by side since 1988]]. All of them quickly got better at growing in their flasks. Only one evolved the knack of feeding on citrate in air."},
{id:"few",q:"Why are small populations in danger?",idea:"Numbers carry variety, and variety is what saves you.",age:"Ages 14 to 18",min:40,std:["hs"],
 wrong:"“If the strongest two survive, the species is fine.”",
 truth:"A big population holds more rare variants, so the one that helps is more likely to be there already. A small one also loses variants by pure luck, and a bad year can finish it.",
 runs:{A:{k:"salmon",E:{poison:20},N:200,gens:60,over:30},B:{k:"salmon",E:{poison:20},N:2000,gens:60,over:30},C:{k:"salmon",E:{poison:20},N:50000,gens:60,over:30}},chk:{A:27,B:65,C:95},
 steps:["Poison builds up in a river until it is twenty times the safe dose. Only one thing differs between three rivers: how many salmon there are. Predict how many futures out of 200 each river's fish live on in.",
  "Open the three runs: [[A|200 fish]], [[B|2,000 fish]] and [[C|50,000 fish]]. Record the results.",
  "Scroll down to “What would save them?” in each run. Which single change helps most?"],
 head:["Fish at the start","My prediction","Live on in (out of 200)","As a percentage","What would help most"],rows:[["200","","","",""],["2,000","","","",""],["50,000","","","",""]],
 write:["From 200 fish to 50,000 is 250 times as many. Did survival go up 250 times? Describe what it did.","A zoo has room for 50 animals of one kind. What could it do to keep as much variety as possible?"],
 see:"27, 65 and 95 of 200, which is 14%, 33% and 48%. Each step helps, and no number of fish makes them safe from a change this strong and this quick.",
 talk:["Conservationists sometimes bring animals from far away into a small population. What is the good of that, and what could go wrong?","Cheetahs are all unusually alike genetically. What does that mean for them?"],
 real:"Killifish in a few filthy American harbours survive [[https://www.nsf.gov/news/against-tide-fish-quickly-adapt-lethal-levels|up to 8,000 times the poison]] that other killifish can. They began with huge numbers and a great deal of variety. That is a large part of why it could work."},
{id:"trophy",q:"What happens if you only shoot the biggest?",idea:"People are a selection pressure too.",age:"Ages 11 to 18",min:35,std:["ms","hs"],
 wrong:"“Hunting only changes how many animals there are.”",
 truth:"Whoever is left becomes the parent of everyone who comes next. Take the largest every year, and the small ones do the breeding.",
 runs:{A:{k:"sheep",E:{},N:5000,gens:30},B:{k:"sheep",E:{trophy:35},N:5000,gens:30}},chk:{A:200,B:200},
 steps:["Two valleys hold the same wild sheep. In one, hunters take the animals with the biggest bodies and horns every generation. Predict what the sheep look like after 30 generations.",
  "Open the valley with [[A|no hunting]]. This is your control. What changed?",
  "Open the valley with [[B|trophy hunting]]. Record what happened to body weight and horns.",
  "Look under “What changed, and how sure the direction is”. Would every future give the same answer?"],
 head:["Valley","Body weight","Horns","Live on in (out of 200)"],rows:[["No hunting","","",""],["Trophy hunting","","",""]],
 write:["Why do you need the valley with no hunting?","In 30 generations every future survives. Has the hunting done any harm? Explain.","Write one rule for hunters that would avoid this."],
 see:"Without hunting, nothing moves beyond luck. With it, the middle population is about 14% lighter with horns about 13% shorter, and it survives in all 200 futures.",
 talk:["Fishing nets let small fish through. What would you expect to happen to cod?","If hunting stops, do the big horns come straight back? (Selection for them is usually weaker than the hunting was, so it takes longer.)"],
 real:"In one Canadian herd, trophy hunters shot the bighorn rams with the largest horns for about thirty years. [[https://pubmed.ncbi.nlm.nih.gov/14668862/|Horns and bodies both got smaller]]."},
{id:"ants",q:"Why is there no ant the size of an elephant?",idea:"Volume grows faster than area.",age:"Ages 13 to 18",min:50,std:[],math:1,
 wrong:"“An ant can lift 20 times its weight, so a giant ant could lift a house.”",
 truth:"Make an animal twice as long and it weighs eight times as much, while its legs are only four times as thick in cross-section. Strength follows the cross-section. Weight follows the volume.",
 runs:{},chk:{},
 steps:["Fill in the table for a cube. Side 1 is done for you.",
  "An animal is scaled up to ten times its length with nothing else changed. How many times heavier is it? How many times more can its legs carry? How much harder is each leg working?",
  "Open [[#limits/land|the largest land animal]] and push the weight up until something gives way. Write down the weight, and what broke.",
  "Lower the gravity to half and try again.",
  "Open [[#limits/bug|the largest insect]]. Insects have a second problem. What is it?"],
 head:["Side","Surface (side × side × 6)","Volume (side × side × side)","Surface ÷ volume"],rows:[["1","6","1","6"],["2","","",""],["3","","",""],["4","","",""],["10","","",""]],
 write:["As the cube grows, what happens to surface ÷ volume?","A mouse loses heat quickly for its size and an elephant hardly at all. Use your table to say why.","Real elephants have much thicker legs for their length than a mouse. Explain why in terms of weight and area."],
 see:"Surfaces: 6, 24, 54, 96, 600. Volumes: 1, 8, 27, 64, 1,000. Ratios: 6, 3, 2, 1.5, 0.6. Ten times the length means 1,000 times the weight on legs that carry 100 times as much, so every leg works ten times harder. Insects also breathe through tiny tubes, which get worse at moving oxygen the longer they are.",
 talk:["Why can a mouse fall from a roof and walk away?","In the age of giant dragonflies, the air is thought to have held more oxygen than today. Why might that matter?"],
 real:"The heaviest land animals ever were sauropod dinosaurs. They stood on four pillar-like legs with air-filled bones in the neck and back, which is what the sums would tell you to do."},
{id:"design",q:"Design an animal for a world that does not exist",idea:"Every advantage has a price.",age:"Ages 11 to 18",min:60,std:["ms","hs"],
 wrong:"“The best animal would have everything: armour, speed, wings and a big brain.”",
 truth:"Armour is heavy, speed burns food, wings need light bones, and a brain is one of the hungriest organs there is. An animal is a budget.",
 runs:{},chk:{},
 steps:["Roll for a world, or choose one: gravity (half, normal, double), temperature (freezing, mild, hot), food (plants, meat, whatever turns up), and who hunts you.",
  "On paper, sketch your animal and label three features. For each, write what it is for and what it costs.",
  "Open [[#lab|the lab]], start from a real animal and build it. You may only add what you can explain.",
  "Read the verdict and the warnings. Fix the worst one. Write down what you had to give up.",
  "Swap with a partner. Find the one thing most likely to kill your partner's animal."],
 head:["Feature","What it is for","What it costs","A real animal that has it"],rows:[["","","",""],["","","",""],["","","",""]],
 write:["What did the lab object to, and how did you answer it?","Which real animal is yours most like? Is that a coincidence?"],
 see:"There is no single right answer. Mark the reasoning: 0 to 3 points each. (1) Each feature answers a pressure in that world. (2) Each feature has an honest cost. (3) The starting animal could plausibly get there, with no parts from nowhere. (4) The student changed the design in answer to evidence.",
 talk:["Why do sharks, dolphins and the extinct ichthyosaurs look so alike?","Why has nothing ever evolved wheels?"],
 real:"Dolphins and ichthyosaurs came to nearly the same shape from completely different ancestors. Water asks the same question of everyone."},
{id:"model",q:"Can a model be useful and still be wrong?",idea:"How scientists test a simulation.",age:"Ages 16 and up, and university",min:60,std:["hs"],math:1,
 wrong:"“The computer says so.”",
 truth:"A model is a set of stated guesses followed by arithmetic. It earns trust by being compared with things that really happened, including the times it fails.",
 runs:{A:{k:"rabbit",E:{hunt:3},N:5000,gens:1500}},chk:{A:153},
 steps:["Open [[#futures/check|Does it match real life?]] and wait while the lab runs 15 real cases. Sort them: right direction and right amount, right direction only, and wrong.",
  "Pick one it gets wrong. Read what really happened. Suggest what the model leaves out.",
  "Open [[#futures/web|The numbers inside]]. Find one number you would like to see measured better, and say how you would measure it.",
  "Open [[A|this run]] and save the data for all 200 runs as a CSV file. In a spreadsheet, work out the share that survived and its margin of error: 1.96 × √(p × (1 − p) ÷ 200)."],
 head:["Case","Direction right?","Amount right?","What might be missing"],rows:[["","","",""],["","","",""],["","","",""],["","","",""]],
 write:["The run says 153 of 200. What can you honestly claim about rabbits, and what can you not claim?","Would 2,000 runs make the answer more true, or only more precise?"],
 see:"153 of 200 is 76.5%, give or take about 6 points. That margin covers luck inside the model only. It says nothing about whether the model's guesses are right, and that is the point of the lesson. More runs shrink the margin and leave the guesses untouched.",
 talk:["Weather forecasts are checked every day. Why is a model of evolution so much harder to check?","Is a model that fails in a way you understand better than one that succeeds by accident?"],
 real:"The page of tests shows every case the lab fails, with the reason we think it fails. Ask students whether the reasons convince them."}
];
const esc=PB.esc||(s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c])));
const link=r=>"futures/run/"+[r.k,Object.entries(r.E).map(([a,b])=>a+"_"+b).join("."),r.N,r.gens,r.over||1,0,r.h||1,r.seed||7].join("~");
const step=(l,s,plain)=>esc(s).replace(/\[\[([^|\]]+)\|([^\]]+)\]\]/g,(_,a,t)=>/^https:/.test(a)?(plain?t:`<a href="${a}" target="_blank" rel="noopener">${t}</a>`):plain?`<b>${t}</b>`:`<a href="#${a[0]==="#"?a.slice(1):link(l.runs[a])}">${t}</a>`);
const std=l=>l.std.map(k=>`<a href="${NG[k][1]}" target="_blank" rel="noopener">${NG[k][0]}</a>`).join(", ");
const table=l=>`<div class="tblw"><table class="wk lst"><thead><tr>${l.head.map(h=>`<th>${esc(h)}</th>`).join("")}</tr></thead><tbody>${l.rows.map(r=>`<tr>${r.map(c=>`<td>${esc(c)||"&nbsp;"}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
PB.lessonLink=link;PB.lessonStep=step;PB.lessonStd=std;
const list=()=>`<div class="hero"><h2>Lessons</h2><p>Eight questions a class can answer with the lab. Each has steps, a sheet to print, and teacher notes with the numbers your students will see. Nobody needs an account.</p></div><div class="lsg">${PB.LESSONS.map((l,i)=>`<a class="card lsc" href="#learn/lessons/${l.id}"><span class="mono">${i+1}</span><h3>${esc(l.q)}</h3><p>${esc(l.idea)}</p><small>${esc(l.age)} · ${l.min} minutes${l.math?" · some maths":""}</small></a>`).join("")}</div>
 <div class="panel pad" style="margin-top:20px;max-width:80ch"><h3>Using this with a class</h3><ul class="fuli"><li><b>Every link gives the same result to everyone.</b> A run is fixed by its luck number, so students can compare answers, and you can check them in advance.</li><li><b>Or give everyone different luck.</b> Thirty students with thirty luck numbers make a real data set of 6,000 futures.</li><li><b>Say out loud that it is a model.</b> The invented animals are reasoned guesses. <a href="#futures/check">This page</a> shows where the model matches real cases and where it fails.</li></ul></div>`;
const one=l=>{const i=PB.LESSONS.indexOf(l),n=PB.LESSONS[(i+1)%PB.LESSONS.length];return`<p class="small" style="margin:16px 0 8px"><a href="#learn/lessons">All lessons</a></p><div class="hero" style="padding-top:0"><h2>${esc(l.q)}</h2><p>${esc(l.idea)}</p><p class="small muted">${esc(l.age)} · ${l.min} minutes${l.std.length?` · Fits ${std(l)}`:""}</p></div>
 <div class="row" style="margin:0 0 18px"><button class="btn pri" data-lsp="sheet">Print the student sheet</button><button class="btn" data-lsp="notes">Print the teacher notes</button><button class="btn" data-lsl>Copy the class link</button></div>
 <div class="lsd"><div class="panel pad"><h3>What to do</h3><ol class="lso">${l.steps.map(s=>`<li>${step(l,s)}</li>`).join("")}</ol><h3>Write it down</h3>${table(l)}<h3>Explain it</h3><ol class="lso">${l.write.map(s=>`<li>${esc(s)}</li>`).join("")}</ol></div>
 <div><details class="panel pad lst2"><summary>Teacher notes, with the answers</summary><h4>The idea this lesson corrects</h4><p>${esc(l.wrong)}</p><p>${esc(l.truth)}</p><h4>What they should see</h4><p>${esc(l.see)}</p><h4>It really happened</h4><p>${step(l,l.real)}</p><h4>To talk about</h4><ul class="fuli">${l.talk.map(s=>`<li>${esc(s)}</li>`).join("")}</ul></details>
 <div class="panel pad" style="margin-top:14px"><h4>Next lesson</h4><p style="margin:6px 0 0"><a href="#learn/lessons/${n.id}">${esc(n.q)}</a></p></div></div></div>`};
const line=n=>`<div class="ln"></div>`.repeat(n);
const sheet=(l,notes)=>`<div class="sh1"><b>The Personal Biologist</b><span>${notes?"Teacher notes":"Name ____________________ &nbsp; Date ____________"}</span></div><h1>${esc(l.q)}</h1>`+(notes?`<p><b>${esc(l.idea)}</b> ${esc(l.age)}, ${l.min} minutes.</p><h2>The idea this lesson corrects</h2><p>${esc(l.wrong)}</p><p>${esc(l.truth)}</p><h2>What they should see</h2><p>${esc(l.see)}</p><h2>It really happened</h2><p>${step(l,l.real,1)}</p><h2>To talk about</h2><ul>${l.talk.map(s=>`<li>${esc(s)}</li>`).join("")}</ul>`:`<h2>What to do</h2><ol>${l.steps.map(s=>`<li>${step(l,s,1)}</li>`).join("")}</ol><h2>My prediction, before I run anything</h2>${line(2)}<h2>What happened</h2>${table(l)}<h2>Explain it</h2><ol>${l.write.map(s=>`<li>${esc(s)}${line(3)}</li>`).join("")}</ol>`)+`<div class="sh2">${esc(location.origin+location.pathname)}#learn/lessons/${l.id}</div>`;
const print=(l,notes)=>{let d=document.getElementById("sheet");if(!d){d=document.createElement("div");d.id="sheet";document.body.append(d)}d.innerHTML=sheet(l,notes);document.body.classList.add("psheet");const off=()=>{document.body.classList.remove("psheet");removeEventListener("afterprint",off)};addEventListener("afterprint",off);window.print()};
PB.lessonSheet=sheet;
PB.lessonsUI={draw(box,id,toast){const l=PB.LESSONS.find(x=>x.id===id);box.innerHTML=l?one(l):list();box.onclick=e=>{const b=e.target.closest("button");if(!b||!l)return;if(b.dataset.lsp)print(l,b.dataset.lsp==="notes");else if(b.dataset.lsl!=null){const u=location.origin+location.pathname+"#learn/lessons/"+l.id;navigator.clipboard&&navigator.clipboard.writeText(u).then(()=>toast("Link copied"),()=>toast(u))||toast(u)}}}};
})();
