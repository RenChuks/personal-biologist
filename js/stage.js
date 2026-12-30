/* The live stage: turn the creature, watch it move, and pull its parts */
window.PB=window.PB||{};
(function(){
const still=matchMedia("(prefers-reduced-motion:reduce)").matches,clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
/* which dial a pull on each pin turns */
PB.PINS=[["eyes","Eyes",["eyes"]],["mouth","Teeth",["teeth"]],["senses","Ears",["ears"]],["head","Head",["head"]],["neck","Neck",["neck"]],["wing","Wings",["wings"]],["skin","Coat and colour",["coat","dark"]],["body","Body",["bulk"]],["limbs","Limbs",["legs","bulk"]],["defence","Tail and horns",["tail","horns"]]];
PB.Stage=class{
 constructor(root,o){this.root=root;this.o=o;this.cv=document.createElement("canvas");this.cv.setAttribute("role","img");this.cv.tabIndex=0;root.append(this.cv);this.pins=document.createElement("div");this.pins.className="pins";root.append(this.pins);this.v=new PB.View3(this.cv,{shadow:1024});this.walkOn=false;this.spin=0;this.ok=false;this.ms=16;this.show=true;this.on=false;
  root.classList.add("wait");this.v.ready.then(()=>{this.ok=true;root.classList.remove("wait");if(this.sp)this.set(this.sp);this.kick()},e=>{this.dead=true;PB.err3d=String(e.message||e);o.fail&&o.fail()});
  this.cv.addEventListener("webglcontextlost",e=>{e.preventDefault();this.dead=true;o.fail&&o.fail()});this.bind();
  new ResizeObserver(()=>this.kick()).observe(root);document.addEventListener("visibilitychange",()=>this.kick())}
 bind(){const P=new Map();let pin=null,mv=0,pd=0;const cv=this.cv,R=this.root;
  R.addEventListener("pointerdown",e=>{const b=e.target.closest("[data-pk]");if(e.target.closest(".st-ui")||e.target.closest("[data-li]"))return;P.set(e.pointerId,[e.clientX,e.clientY]);mv=0;if(b){pin={k:b.dataset.pk,y:e.clientY,x:e.clientX,b};this.o.grab&&this.o.grab(pin.k)}try{R.setPointerCapture(e.pointerId)}catch(_){}});
  R.addEventListener("pointermove",e=>{const l=P.get(e.pointerId);if(!l)return;const dx=e.clientX-l[0],dy=e.clientY-l[1];mv+=Math.abs(dx)+Math.abs(dy);
   if(pin){if(mv>5){e.preventDefault();R.classList.add("pull");this.o.pull(pin.k,((pin.y-e.clientY)+(e.clientX-pin.x)*.35)/150)}return}
   P.set(e.pointerId,[e.clientX,e.clientY]);if(P.size===2){const a=[...P.values()],d=Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]);if(pd)this.zoom(d/pd);pd=d;return}
   if(e.pointerType==="touch"&&Math.abs(dy)>Math.abs(dx)*1.6&&!this.turning)return;this.turning=1;this.v.yaw+=dx*.008;this.v.pitch=clamp(this.v.pitch+dy*.005,-.05,1.15);this.kick()});
  const up=e=>{if(!P.has(e.pointerId))return;P.delete(e.pointerId);pd=0;this.turning=0;R.classList.remove("pull");if(pin){const k=pin.k;pin=null;if(mv>5)this.o.drop(k);else this.o.pick(k)}else if(mv<5&&e.type==="pointerup"&&e.target===cv)this.o.pick(null)};
  R.addEventListener("pointerup",up);R.addEventListener("pointercancel",up);
  R.addEventListener("wheel",e=>{if(!e.ctrlKey&&!e.shiftKey)return;e.preventDefault();this.zoom(Math.exp(-e.deltaY*.0015))},{passive:false});
  cv.addEventListener("keydown",e=>{const k={ArrowLeft:[-.16,0],ArrowRight:[.16,0],ArrowUp:[0,.1],ArrowDown:[0,-.1]}[e.key];if(k){e.preventDefault();this.v.yaw+=k[0];this.v.pitch=clamp(this.v.pitch+k[1],-.05,1.15);this.kick()}else if(e.key==="+"||e.key==="=")this.zoom(1.15);else if(e.key==="-")this.zoom(.87)});
  this.pins.addEventListener("click",e=>{const li=e.target.closest("[data-li]");if(li){this.o.lab&&this.o.lab(+li.dataset.li);return}if(e.detail===0){const b=e.target.closest("[data-pk]");if(b)this.o.pick(b.dataset.pk)}})}
 zoom(f){this.v.zoom=clamp(this.v.zoom*f,.6,5);this.kick()}
 look(view,mode){this.v.view=view;this.mode=mode||"names";const inn=view!=="specimen";this.root.classList.toggle("in",inn);if(inn!==this.inn){this.inn=inn;this.mk=null}}
 set(sp,o={}){this.sp=sp;this.cv.setAttribute("aria-label","3D model of "+sp.common+". Arrow keys turn it.");if(!this.ok)return;this.v.load(sp,Object.assign({ease:true},o));this.marks();this.kick()}
 marks(){if(this.inn){const L=this.v.labels||[],w=this.root.clientWidth,m=this.mode==="names"&&w<620?"numbers":this.mode;this.mm=m;this.labs=L;this.mk=null;this.pins.innerHTML=m==="off"?"":`<svg class="lead" aria-hidden="true">${L.map(()=>"<path/>").join("")}</svg>`+L.map(l=>`<button class="lb-${m}" data-li="${l.i}" aria-label="${l.t.replace(/"/g,"")}"><b>${m==="numbers"?l.i+1:l.t.replace(/</g,"&lt;")}</b></button>`).join("");this.el=[...this.pins.querySelectorAll("button")];this.ld=[...this.pins.querySelectorAll("path")];this.v.hi=this.cl!=null&&L[this.cl]?{p:L[this.cl].p,r:.16}:null;this.el.forEach((b,i)=>{b.setAttribute("aria-pressed",i===this.cl);b._w=0});return}
  this.v.hi=null;const sp=this.sp,AN=this.v.rig.AN,L=PB.PINS.filter(([k,,d])=>AN[k]&&d.some(x=>PB.DIAL[x].ok(sp)));const key=L.map(x=>x[0]).join();if(key!==this.mk){this.mk=key;this.pins.innerHTML=L.map(([k,n])=>`<button data-pk="${k}" aria-label="${n}: select or drag up and down to reshape"><i></i><span>${n}</span></button>`).join("");this.el=[...this.pins.children]}this.sel(this.cur)}
 sel(k){this.cur=k;(this.el||[]).forEach(b=>b.dataset.pk&&b.setAttribute("aria-pressed",b.dataset.pk===k))}
 placeIn(){const w=this.root.clientWidth,h=this.root.clientHeight,L=this.labs||[];if(!this.el||!this.el.length)return;const q=L.map((l,i)=>{const p=this.v.proj(l.p,l.bn);return{i,x:clamp(p[0]*w,6,w-6),y:clamp(p[1]*h,6,h-60)}});const nm=this.mm==="names";
  if(!nm){const used=[];q.forEach(a=>{let x=clamp(a.x,16,w-16),y=clamp(a.y,16,h-66);for(let k=0;k<9;k++){const c=used.find(u=>Math.hypot(u[0]-x,u[1]-y)<30);if(!c)break;const dx=x-c[0]||.7,dy=y-c[1]||-.7,d=Math.hypot(dx,dy);x=clamp(c[0]+dx/d*31,16,w-16);y=clamp(c[1]+dy/d*31,16,h-66)}used.push([x,y]);this.el[a.i].style.transform=`translate(${(x-14).toFixed(1)}px,${(y-14).toFixed(1)}px)`;this.ld[a.i].setAttribute("d",`M${x.toFixed(1)} ${y.toFixed(1)}L${a.x.toFixed(1)} ${a.y.toFixed(1)}`)});return}
  const s=[...q].sort((a,b)=>a.x-b.x),n=Math.ceil(s.length/2);[s.slice(0,n),s.slice(n)].forEach((G,side)=>{G.sort((a,b)=>a.y-b.y);const H=31,top=12,bot=h-64,sp=Math.min(H,(bot-top)/Math.max(1,G.length));let y=top;const Y=G.map((a,i)=>{y=Math.max(y,Math.min(a.y-13,bot-sp*(G.length-i)));const r=y;y+=sp;return r});G.forEach((a,i)=>{const b=this.el[a.i];if(!b._w)b._w=b.offsetWidth;const x=side?w-10-b._w:10,e=side?x:x+b._w;b.style.transform=`translate(${x.toFixed(1)}px,${Y[i].toFixed(1)}px)`;const yy=Y[i]+13;this.ld[a.i].setAttribute("d",`M${e.toFixed(1)} ${yy.toFixed(1)}h${side?-14:14}L${a.x.toFixed(1)} ${a.y.toFixed(1)}`)})})}
 place(){if(this.inn)return this.placeIn();const w=this.root.clientWidth,h=this.root.clientHeight,AN=this.v.rig.AN,used=[];(this.el||[]).forEach(b=>{const a=AN[b.dataset.pk];if(!a)return;const p=this.v.proj(a.p,a.bn);let x=clamp(p[0]*w,18,w-18),y=clamp(p[1]*h,18,h-54);for(let i=0;i<8;i++){const c=used.find(u=>Math.hypot(u[0]-x,u[1]-y)<30);if(!c)break;const dx=x-c[0]||.7,dy=y-c[1]||-.7,d=Math.hypot(dx,dy);x=clamp(c[0]+dx/d*31,18,w-18);y=clamp(c[1]+dy/d*31,18,h-54)}used.push([x,y]);b.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;b.classList.toggle("lf",x>w*.72)})}
 live(on){this.on=on;if(on){this.last=0;this.kick()}}
 kick(){if(this.raf||!this.on||!this.ok||this.dead||document.hidden)return;this.raf=requestAnimationFrame(t=>this.frame(t))}
 frame(t){this.raf=0;if(!this.on||!this.sp||!this.v.body)return;const v=this.v,dt=Math.min(.05,this.last?(t-this.last)/1000:.016);if(this.last&&t-this.last<200)this.ms+=(t-this.last-this.ms)*.06;this.last=t;
  if(!still){v.t+=dt;v.walk+=((this.walkOn?1:0)-v.walk)*Math.min(1,dt*4);const g=+this.sp.S.g||1;v.ph+=dt*4.4*Math.sqrt(g)*Math.min(1.6,Math.max(.55,1/Math.sqrt(Math.max(.4,v.rig.B[1]?v.rig.B[1].p[1]:1))))*(this.walkOn?1:.4);if(this.spin)v.yaw+=dt*.35;v.ease(Math.min(1,dt*7))}else{v.snap();v.walk=this.walkOn?1:0}
  if(this.n=(this.n||0)+1,this.n%50===0){if(this.ms>30&&v.q>.55){v.q=Math.max(.55,v.q-.15);v.shells=Math.max(8,(v.shells||16)-3)}else if(this.ms<17.5&&v.q<1&&this.n%300===0)v.q=Math.min(1,v.q+.1)}
  v.size(this.root.clientWidth,this.root.clientHeight);v.draw();this.place();if(!still)this.kick()}
 shot(w,h){const v=this.v,q=v.q;v.q=1;v.size(w,h,1);v.draw({shells:20});const u=this.cv.toDataURL("image/jpeg",.93);v.q=q;this.kick();return u}
};
})();
