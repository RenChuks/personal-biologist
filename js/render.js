/* The Personal Biologist: procedural specimen renderer.
   Every creature is built from limb chains, so the same geometry drives the exterior,
   the X-ray skeleton, the organ scan, the thermal image and the size comparison. */
window.PB = window.PB || {};
(function(){
const R = x => Math.round(x*10)/10;
const mix = PB.mix;
const esc = s => String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const rng = s => {let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619);return()=>{h=Math.imul(h^h>>>15,2246822507);h=Math.imul(h^h>>>13,3266489909);return((h^=h>>>16)>>>0)/4294967296}};
PB.rng = rng; PB.esc = esc;

let BB=[1e9,1e9,-1e9,-1e9];
const bb=(x,y,r=0)=>{BB[0]=Math.min(BB[0],x-r);BB[1]=Math.min(BB[1],y-r);BB[2]=Math.max(BB[2],x+r);BB[3]=Math.max(BB[3],y+r)};
function cap(x1,y1,x2,y2,w1,w2){bb(x1,y1,w1);bb(x2,y2,w2);const dx=x2-x1,dy=y2-y1,l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l;
 return`<path d="M${R(x1+nx*w1)} ${R(y1+ny*w1)}L${R(x2+nx*w2)} ${R(y2+ny*w2)}A${R(w2)} ${R(w2)} 0 0 0 ${R(x2-nx*w2)} ${R(y2-ny*w2)}L${R(x1-nx*w1)} ${R(y1-ny*w1)}A${R(w1)} ${R(w1)} 0 0 0 ${R(x1+nx*w1)} ${R(y1+ny*w1)}Z"/>`}
function chain(p,w0,w1){let s="";const n=p.length-1;for(let i=0;i<n;i++)s+=cap(p[i][0],p[i][1],p[i+1][0],p[i+1][1],w0+(w1-w0)*i/n,w0+(w1-w0)*(i+1)/n);return s}
function chainW(p,ws){let s="";for(let i=0;i<p.length-1;i++)s+=cap(p[i][0],p[i][1],p[i+1][0],p[i+1][1],ws[i],ws[i+1]);return s}
const ell=(cx,cy,rx,ry,rot=0,extra="")=>{bb(cx,cy,Math.max(rx,ry));return`<ellipse cx="${R(cx)}" cy="${R(cy)}" rx="${R(Math.max(.5,rx))}" ry="${R(Math.max(.5,ry))}"${rot?` transform="rotate(${R(rot)} ${R(cx)} ${R(cy)})"`:""}${extra}/>`};
const pth=(d,extra="")=>`<path d="${d}"${extra}/>`;
function smooth(p,k=4){const o=[];for(let i=0;i<p.length-1;i++){const p0=p[i-1]||p[i],p1=p[i],p2=p[i+1],p3=p[i+2]||p2;for(let j=0;j<k;j++){const t=j/k,t2=t*t,t3=t2*t;o.push([0,1].map(d=>.5*(2*p1[d]+(-p0[d]+p2[d])*t+(2*p0[d]-5*p1[d]+4*p2[d]-p3[d])*t2+(-p0[d]+3*p1[d]-3*p2[d]+p3[d])*t3)))}}o.push(p[p.length-1]);return o}
const lerp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];

/* ---------- scenes ---------- */
function scene(biome,star,u,seed,dimLand){
 const H=PB.BIO[biome]||PB.PBIO[biome]||PB.BIO.forest,r=rng(seed+biome),S=PB.STAR[star]||PB.STAR.G;
 const tint=c=>S.tintS?mix(c,S.tintS,.35):c;
 const sky0=tint(H.s[0]),sky1=tint(H.s[1]);
 let s=`<defs><linearGradient id="${u}sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky0}"/><stop offset="1" stop-color="${sky1}"/></linearGradient><linearGradient id="${u}gr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${H.g[0]}"/><stop offset="1" stop-color="${H.g[1]}"/></linearGradient><radialGradient id="${u}sun"><stop offset="0" stop-color="${H.sun}" stop-opacity="1"/><stop offset=".35" stop-color="${H.sun}" stop-opacity=".6"/><stop offset="1" stop-color="${H.sun}" stop-opacity="0"/></radialGradient></defs><rect width="480" height="360" fill="url(#${u}sky)"/>`;
 const hill=(y,a,c)=>{let d=`M0 ${y}`;for(let x=0;x<=480;x+=80){const yy=y-r()*a;d+=` Q${x+40} ${R(yy)} ${x+80} ${R(y-r()*a*.5)}`}return`<path d="${d} L480 360 L0 360Z" fill="${c}"/>`};
 const k=H.k;
 if(["reef","open","deep"].includes(k)){
  if(k!=="deep")for(let i=0;i<5;i++){const x=R(40+r()*400);s+=`<path d="M${x} 0 L${x-40} 360 L${x+30} 360Z" fill="#e8fbff" opacity=".06"/>`}
  if(k==="reef"){s+=hill(300,40,H.l[2]);for(let i=0;i<9;i++){const x=R(r()*480),h=R(30+r()*60),c=["#e87a5a","#f0b050","#c05a8a","#5ac0a0"][i%4];s+=`<path d="M${x} 300 q-10 -${h*.5} -4 -${h} M${x} 300 q12 -${h*.6} 8 -${h*.9} M${x} 300 q-2 -${h*.4} 14 -${h*.55}" stroke="${c}" stroke-width="7" fill="none" stroke-linecap="round" opacity=".85"/>`};s+=`<rect y="300" width="480" height="60" fill="url(#${u}gr)"/>`}
  if(k==="deep"){for(let i=0;i<70;i++)s+=`<circle cx="${R(r()*480)}" cy="${R(r()*360)}" r="${R(.6+r()*1.2)}" fill="#cfe8ff" opacity="${R(.15+r()*.35)}"/>`;s+=`<rect y="318" width="480" height="42" fill="${H.g[0]}"/>`}
  if(k==="open")for(let i=0;i<30;i++)s+=`<circle cx="${R(r()*480)}" cy="${R(r()*360)}" r="${R(.8+r()*1.5)}" fill="#e8fbff" opacity=".18"/>`;
  return s}
 if(k==="alien"){s+=`<circle cx="360" cy="236" r="120" fill="url(#${u}sun)" opacity=".6"/><circle cx="360" cy="236" r="62" fill="${H.sun}" opacity=".92"/><circle cx="96" cy="60" r="12" fill="#f6d9c4" opacity=".8"/><circle cx="130" cy="44" r="5" fill="#f6d9c4" opacity=".6"/>`}
 else if(k==="cave"){s+=`<ellipse cx="300" cy="150" rx="140" ry="100" fill="${H.sun}" opacity=".14"/>`}
 else{const sx=R(70+r()*120),sy=R(56+r()*30);s+=`<circle cx="${sx}" cy="${sy}" r="70" fill="url(#${u}sun)" opacity=".7"/><circle cx="${sx}" cy="${sy}" r="${star==="M"?34:star==="F"?18:24}" fill="${star==="M"?"#ff7a50":star==="K"?"#ffd090":H.sun}"/>`}
 if(k==="peaks"){[[0,250,120,110,260,250,"#cfdae5"],[150,262,290,96,430,262,H.l[1]],[300,270,420,150,540,270,H.l[2]]].forEach(([a,b,c,d,e,f,col])=>{s+=`<path d="M${a} ${b}L${c} ${d}L${e} ${f}Z" fill="${col}"/><path d="M${c-22} ${d+30}L${c} ${d}L${c+22} ${d+30}L${c+8} ${d+24}L${c-6} ${d+34}Z" fill="#f4f8fb"/>`})}
 else if(k==="volcano"){s+=`<path d="M80 270 L200 120 L230 126 L360 270Z" fill="${H.l[1]}"/><path d="M200 120 q15 -40 4 -80 q18 30 26 86Z" fill="#8a8078" opacity=".55"/><path d="M212 124 L206 200 L222 270" stroke="#ff7a30" stroke-width="5" fill="none" opacity=".85"/>`;s+=hill(268,20,H.l[2])}
 else{s+=hill(240,40,H.l[0]);if(["beach","island","ice"].includes(k)){s+=`<rect y="236" width="480" height="62" fill="${k==="ice"?"#5a7a9a":H.l[1]}"/><path d="M0 252 Q60 246 120 252 T240 252 T360 252 T480 252" stroke="#e4f4fb" stroke-width="2" fill="none" opacity=".6"/><path d="M0 274 Q60 268 120 274 T240 274 T360 274 T480 274" stroke="#e4f4fb" stroke-width="2" fill="none" opacity=".4"/>`;if(k==="ice")for(let i=0;i<4;i++){const x=R(r()*440);s+=`<path d="M${x} 250 l20 -18 l40 0 l16 18Z" fill="#eef4fa"/>`}}
  else if(k==="river"||k==="marsh"){s+=hill(262,24,H.l[1]);s+=`<path d="M0 290 Q120 270 240 288 T480 284 L480 300 L0 300Z" fill="#6aa8c0" opacity=".8"/>`}
  else s+=hill(262,30,H.l[1])}
 if(k==="trees"){for(let i=0;i<7;i++){const x=R(r()*480),y=R(248+r()*22),w=R(24+r()*22);s+=`<rect x="${x-3}" y="${y-10}" width="6" height="60" fill="${H.l[2]}"/><ellipse cx="${x}" cy="${y-24}" rx="${w}" ry="${R(w*1.1)}" fill="${i%2?H.l[2]:mix(H.l[2],"#000",.15)}"/>`}}
 if(k==="conifers"){for(let i=0;i<9;i++){const x=R(r()*480),y=R(262+r()*16),h=R(60+r()*50);s+=`<path d="M${x} ${R(y-h)} L${R(x-h*.28)} ${y} L${R(x+h*.28)} ${y}Z" fill="${i%2?H.l[2]:mix(H.l[2],"#000",.2)}"/>`}}
 if(k==="acacia"){for(let i=0;i<3;i++){const x=R(40+i*170+r()*60),y=R(256+r()*14);s+=`<path d="M${x} ${y+40}L${x+2} ${y}M${x+2} ${y+10}L${x-14} ${y-6}M${x+2} ${y+8}L${x+18} ${y-4}" stroke="${H.l[2]}" stroke-width="4" fill="none"/><ellipse cx="${x}" cy="${y-8}" rx="44" ry="9" fill="${mix(H.l[2],"#3b4a1e",.4)}"/>`}}
 if(k==="island"){for(let i=0;i<2;i++){const x=R(60+i*330+r()*40);s+=`<path d="M${x} 300 q6 -60 -4 -110" stroke="#6a5030" stroke-width="5" fill="none"/>${[0,1,2,3,4].map(j=>`<path d="M${x-4} 190 q${-30+j*15} -14 ${-44+j*22} 8" stroke="#3a7a3a" stroke-width="5" fill="none" stroke-linecap="round"/>`).join("")}`}}
 if(k==="rocks"){for(let i=0;i<4;i++){const x=R(r()*480),w=R(30+r()*50);s+=`<path d="M${x} 296 L${R(x+w*.2)} ${R(296-w*.9)} L${R(x+w*.8)} ${R(296-w*.8)} L${R(x+w)} 296Z" fill="${H.l[2]}"/><path d="M${R(x+w*.2)} ${R(296-w*.9)} L${R(x+w*.8)} ${R(296-w*.8)} L${R(x+w)} 296 L${R(x+w*.6)} 296Z" fill="${mix(H.l[2],"#000",.2)}"/>`}}
 if(k==="cave"){let d="M0 0";for(let x=0;x<=480;x+=30)d+=` L${x+15} ${R(30+r()*70)} L${x+30} ${R(8+r()*10)}`;s+=`<path d="${d} L480 0Z" fill="${H.l[2]}"/>`}
 if(k==="alien"){for(let i=0;i<6;i++){const x=R(r()*480),hh=R(40+r()*80);s+=`<path d="M${x} 290L${R(x+6)} ${R(290-hh)}L${R(x+14)} 290Z" fill="${i%2?"#1b2f3a":"#3d2a52"}"/><circle cx="${R(x+6)}" cy="${R(290-hh)}" r="3" fill="#ffb36b" opacity=".9"/>`}}
 if(k==="marsh"){for(let i=0;i<18;i++){const x=R(r()*480);s+=`<path d="M${x} 300 q-2 -30 3 -46" stroke="${mix(H.l[2],"#000",.2)}" stroke-width="2" fill="none"/><ellipse cx="${R(x+3)}" cy="254" rx="2.4" ry="7" fill="#6a4a2a"/>`}}
 s+=`<rect y="290" width="480" height="70" fill="url(#${u}gr)"/>`;
 if(k==="snow"||k==="ice")for(let i=0;i<40;i++)s+=`<circle cx="${R(r()*480)}" cy="${R(r()*300)}" r="${R(1+r()*1.6)}" fill="#fff" opacity=".8"/>`;
 if(["acacia","trees","grass","peaks","conifers"].includes(k))for(let i=0;i<14;i++){const x=R(r()*480),y=R(300+r()*54);s+=`<path d="M${x} ${y}l-4 -10M${x} ${y}l1 -13M${x} ${y}l5 -9" stroke="${mix(H.g[1],"#000",.25)}" stroke-width="2" stroke-linecap="round"/>`}
 return s}

const scanBg=(u,tone)=>`<defs><radialGradient id="${u}bgx" cx=".5" cy=".45" r=".75"><stop offset="0" stop-color="${tone[0]}"/><stop offset="1" stop-color="${tone[1]}"/></radialGradient><pattern id="${u}grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="${tone[2]}" stroke-width=".6"/></pattern></defs><rect width="480" height="360" fill="url(#${u}bgx)"/><rect width="480" height="360" fill="url(#${u}grid)" opacity=".5"/>`;

/* ---------- body builder ---------- */
function taper(p,w){const n=p.length-1,L=[],Q=[];p.forEach((q,i)=>{const a=p[Math.max(0,i-1)],b=p[Math.min(n,i+1)],d=Math.hypot(b[0]-a[0],b[1]-a[1])||1,k=w*(1-i/n)+.3,nx=-(b[1]-a[1])/d*k,ny=(b[0]-a[0])/d*k;L.push([q[0]+nx,q[1]+ny]);Q.unshift([q[0]-nx,q[1]-ny])});return"M"+[...L,...Q].map(q=>R(q[0])+" "+R(q[1])).join("L")+"Z"}
function build(f){
 BB=[1e9,1e9,-1e9,-1e9];
 const G=300,cx=228,b=f.bulk,L=f.legs,nk=f.neck,far=[],main=[],back=[],top=[],bones=[],A={},X=new Set(f.ex);
 const out=mix(f.base,"#000",.62),bone="#efe6d2";
 const digi=["feline","canine","avian","raptor","reptile","insect"].includes(f.head)||f.hands==="hooves";
 let hx,hy,r=22,shoulder=null;
 const limb=(pts,w0,w1,layer,foot=true)=>{layer.push(chain(pts,w0,w1));bones.push({p:pts,w:(w0+w1)/2,far:layer===far});const e=pts[pts.length-1];
  if(!foot)return;
  if(f.hands==="hooves"&&(f.plan!=="upright"||layer!==main)&&f.plan!=="centauroid"||f.hands==="hooves"&&f.plan==="quadruped"){top.push(`<path d="M${R(e[0]-w1-2)} ${R(e[1]-5)}h${R(w1*2+5)}l2 8h${R(-w1*2-9)}Z" fill="${mix(f.acc,"#000",.4)}" stroke="${out}" stroke-width="1.2"/>`)}
  else layer.push(ell(e[0]+5,e[1]+1,w1+6,w1*.75));
  if(layer===main)A.foot=[e[0]+5,e[1]-2]};
 const tailAt=(x,y,dir=-1)=>{const k=dir;let p;const t=f.tail;
  if(t==="none"||t==="fluke"||t==="caudal")return;
  if(t==="fan"){top.push(`<path d="M${R(x)} ${R(y)} L${R(x+k*58)} ${R(y-14)} Q${R(x+k*70)} ${R(y+6)} ${R(x+k*56)} ${R(y+22)}Z" fill="${mix(f.base,"#000",.15)}" stroke="${out}" stroke-width="2" stroke-linejoin="round"/>`);A.tail=[x+k*40,y+2];return}
  if(t==="thick")p=[[x,y],[x+k*36,y+18],[x+k*72,y+38]];
  else if(t==="prehensile")p=[[x,y],[x+k*30,y+14],[x+k*58,y+8],[x+k*70,y-12],[x+k*60,y-26],[x+k*47,y-18]];
  else p=[[x,y],[x+k*32,y+12],[x+k*62,y+4],[x+k*84,y-16]];
  const sp=smooth(p);main.push(chain(sp,t==="thick"?16*b:9*b,t==="thick"?4:2.6));bones.push({p:sp,w:t==="thick"?8*b:5*b,tail:1});const e=p[p.length-1];A.tail=lerp(p[1],e,.5);A.tailTip=e;
  if(t==="club")main.push(ell(e[0],e[1],13*b,10*b));
  if(X.has("spikes"))top.push([0,1].map(i=>`<path d="M${R(e[0]-k*i*14)} ${R(e[1]-6)} l${k*10} -18 l${k*4} 16Z" fill="${bone}" stroke="${out}" stroke-width="1.4"/>`).join(""))};
 const hand=(wx,wy,dir=1)=>{A.hand=[wx,wy+6];const h=f.hands;
  if(h==="hands"){main.push(ell(wx+3*dir,wy+8,6.5*b,9*b)+cap(wx,wy+3,wx+8*dir,wy+11,2.8,2.4))}
  else if(h==="claws"){main.push(ell(wx+2*dir,wy+6,7*b,7*b));top.push([0,1,2].map(i=>`<path d="M${R(wx+(i*4-2)*dir)} ${R(wy+11)} q${3*dir} 7 ${-2*dir} 11" stroke="${bone}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`).join(""))}
  else if(h==="blades"){top.push(`<path d="M${R(wx)} ${R(wy)} Q${R(wx+30*dir)} ${R(wy+4)} ${R(wx+38*dir)} ${R(wy+42)} Q${R(wx+20*dir)} ${R(wy+16)} ${R(wx-2*dir)} ${R(wy+9)}Z" fill="${bone}" stroke="${out}" stroke-width="2"/>`)}
  else if(h==="pincers"){const k=dir,s=b*1.25;main.push(ell(wx+12*k*s,wy+4,19*s,13*s,-18));top.push(`<path d="M${R(wx+22*k*s)} ${R(wy-6*s)} q${R(18*k*s)} -10 ${R(30*k*s)} 2 q${R(-8*k*s)} 2 ${R(-24*k*s)} 6Z" fill="${mix(f.base,"#000",.12)}" stroke="${out}" stroke-width="2.2" stroke-linejoin="round"/><path d="M${R(wx+22*k*s)} ${R(wy+8*s)} q${R(16*k*s)} 8 ${R(26*k*s)} 0 q${R(-8*k*s)} 0 ${R(-22*k*s)} -2Z" fill="${mix(f.base,"#000",.25)}" stroke="${out}" stroke-width="2.2" stroke-linejoin="round"/>`)}
  else if(h==="hooves"){top.push(`<path d="M${R(wx-7)} ${R(wy+2)}h14l2 9h-18Z" fill="${mix(f.acc,"#000",.4)}" stroke="${out}" stroke-width="1.5"/>`)}
  else if(h==="flippers"){main.push(ell(wx+10*dir,wy+10,20*b,7*b,40))}};
 const arm=(sx,sy,ex,ey,wx,wy,isFar)=>{const h=f.hands;if(h==="none"||h==="fins")return;const Ly=isFar?far:main;
  if(h==="tentacles"){const p=smooth([[sx,sy],[ex,ey],[wx-6,wy+14],[wx+12,wy+30],[wx+24,wy+24]]);Ly.push(chain(p,9*b,2.2));if(!isFar)A.hand=[wx,wy+14];return}
  Ly.push(chain([[sx,sy],[ex,ey],[wx,wy]],10*b,6*b));bones.push({p:[[sx,sy],[ex,ey],[wx,wy]],w:8*b,far:isFar});
  if(!isFar){shoulder=[sx,sy];hand(wx,wy)}else if(h==="hands"||h==="claws")far.push(ell(wx+2,wy+7,6*b,8*b))};
 const P=f.plan;
 if(P==="upright"){const Lg=92*L,T=86,hip=G-Lg,sh=hip-T;r=f.head==="hominid"?24:22;
  const lg=x=>digi?[[x,hip],[x+15,hip+Lg*.42],[x-6,hip+Lg*.8],[x+10,G-4]]:[[x,hip],[x+8,hip+Lg*.5],[x+2,G-8]];
  limb(lg(cx-8),15*b,7*b,far);tailAt(cx-18*b,hip-6);
  main.push(ell(cx,hip-4,26*b,20*b)+ell(cx+3,hip-T*.3,27*b,T*.32)+ell(cx+5,sh+T*.32,31*b,T*.4,6));
  hx=cx+14;hy=sh-r-6-(nk-1)*34;main.push(cap(cx+6,sh+10,hx-2,hy+r*.6,12*b,9.5*b));
  arm(cx-2,sh+16,cx-10,sh+T*.52,cx+2,sh+T*.9,true);limb(lg(cx+4),15*b,7*b,main);arm(cx+12,sh+16,cx+20,sh+T*.52,cx+34,sh+T*.84,false);
  A.spine=[[cx-12*b,hip+2],[cx-18*b,hip-T*.45],[cx-12*b,sh+14],[cx-2,sh-4],[hx-r*.5,hy+r*.4]];
  A.chest=[cx+5,sh+T*.32,24*b,T*.32];A.belly=[cx+3,hip-T*.26,20*b,T*.24];A.pelvis=[cx,hip-4,22*b,15*b];A.neck=[cx+6,sh];A.body=[cx+4,hip-T*.45];
  A.backL=[[cx-26*b,sh+22],[cx-30*b,sh+T*.45],[cx-28*b,hip-24]];
 }else if(P==="theropod"){const Lg=84*L,hip=G-Lg;r=20;
  const lg=x=>[[x,hip],[x+18,hip+Lg*.4],[x-4,hip+Lg*.78],[x+14,G-4]];
  limb(lg(cx-20),16*b,6*b,far);
  if(f.tail!=="fan"&&f.tail!=="none"){const tp=smooth([[cx-36*b,hip-14],[cx-90,hip-18],[cx-140,hip-14],[cx-182,hip-4]]);main.push(chain(tp,16*b,2.4));bones.push({p:tp,w:7*b,tail:1});A.tail=tp[6];A.tailTip=tp[tp.length-1]}else tailAt(cx-40*b,hip-14);
  main.push(ell(cx+4,hip-10,58*b,30*b,-10)+ell(cx-24,hip-6,30*b,27*b));
  hx=cx+82*b+12+(nk-1)*20;hy=hip-66-(nk-1)*44;const np=smooth([[cx+44*b,hip-22],[cx+62*b,hip-36],[cx+70*b,hip-52-(nk-1)*30],[hx-8,hy+6]]);main.push(chain(np,15*b,9*b));
  arm(cx+36*b,hip-6,cx+48*b,hip+14,cx+62*b,hip+6,true);limb(lg(cx-30),16*b,6*b,main);arm(cx+42*b,hip-4,cx+54*b,hip+16,cx+68*b,hip+8,false);
  if(f.cov==="feathers"&&f.hands==="none")top.push(`<path d="M${R(cx+40*b)} ${R(hip-28)} Q${R(cx-10)} ${R(hip-36)} ${R(cx-50)} ${R(hip-6)} Q${R(cx-8)} ${R(hip+14)} ${R(cx+36*b)} ${R(hip+4)}Z" fill="${mix(f.base,"#000",.18)}" stroke="${out}" stroke-width="1.6"/>`);
  A.spine=[...(A.tailTip?[A.tailTip,[cx-120,hip-16],[cx-70,hip-18]]:[]),[cx-30,hip-24],[cx+20,hip-34],...np.slice(4)];
  A.chest=[cx+30*b,hip-10,22*b,20*b];A.belly=[cx-6,hip-4,26*b,18*b];A.pelvis=[cx-24,hip-8,20*b,16*b];A.neck=np[6];A.body=[cx,hip-6];
  A.backL=[[cx-30,hip-34],[cx-6,hip-38],[cx+18,hip-40]];
 }else if(P==="quadruped"||P==="centauroid"){
  const cen=P==="centauroid",frog=f.head==="frog",sprawl=!f.endo&&!frog&&f.plan==="quadruped";
  const Lg=(frog?40:sprawl?40:64)*L,by=G-Lg-(frog?16:24),rx=(cen?62:frog?46:76)*b,ry=(frog?28:30)*b,ox=cen?-10:0,fx=cx+ox+rx*.55,bx=cx+ox-rx*.55;r=22*Math.min(1.3,Math.sqrt(b));
  const fl=x=>sprawl?[[x,by+8],[x+12,by+ry+4],[x+4,G-4]]:f.head==="ursine"||f.head==="primate"?[[x,by+8],[x+3,by+ry+Lg*.4],[x+1,G-6]]:[[x,by+8],[x+4,by+ry+Lg*.42],[x-2,G-5]];
  const bl=x=>frog?[[x,by+4],[x+34,by+ry+2],[x-14,G-6],[x+26,G-3]]:sprawl?[[x,by+6],[x+14,by+ry+4],[x+2,G-4]]:digi?[[x,by+4],[x+16,by+ry+Lg*.18],[x-6,G-Lg*.3],[x+2,G-5]]:[[x,by+4],[x+6,by+ry+Lg*.35],[x+1,G-6]];
  const w0=(frog?12:14)*b,w1=(f.hands==="hooves"?4.5:6.5)*b;
  if(!frog)limb(fl(fx+14),w0,w1,far);limb(bl(bx+14),w0+2,w1,far);tailAt(cx+ox-rx*.92,by-6);
  main.push(ell(cx+ox,by,rx,ry,frog?-14:-3)+ell(fx,by-4,ry*1.08,ry*1.12)+ell(bx,by,ry*1.15,ry*1.08));
  const low=/snout|croc|reptile|frog/.test(f.head);
  if(cen){const tx=cx+ox+rx*.66;main.push(ell(tx,by-34,22*b,30)+ell(tx+6,by-84,26*b,34,6));hx=tx+16;hy=by-146-(nk-1)*30;main.push(cap(tx+8,by-112,hx-2,hy+r*.6,12*b,9.5*b));
   arm(tx-4,by-104,tx-12,by-70,tx,by-40,true);arm(tx+14,by-104,tx+24,by-70,tx+38,by-46,false);
   A.chest=[tx+6,by-84,22*b,26];A.neck=[tx+8,by-114];A.spine=[[bx-30,by-8],[cx+ox,by-ry],[tx-12,by-40],[tx-6,by-100],[hx-r*.5,hy+r*.4]];
  }else{hx=cx+ox+rx+14+(nk-1)*30;hy=frog?by-6:low?by-4:by-36-(nk-1)*56;if(frog){hx=cx+ox+rx*.8;hy=by-14}
   if(!frog)main.push(cap(cx+ox+rx*.7,by-8,hx-r*.4,hy+r*.3,18*b,12*b));
   A.chest=[fx,by,ry*.85,ry*.75];A.neck=[cx+ox+rx*.8,by-12];A.spine=[[bx-rx*.4,by-6],[bx,by-ry*.8],[cx+ox,by-ry*.95],[fx,by-ry*.85],[hx-r*.6,hy]]}
  if(!frog||true)limb(fl(fx),w0,w1,main);limb(bl(bx),w0+2,w1,main);
  if(!cen&&f.hands==="hands")A.hand=[fx+4,G-10];else if(!cen&&f.hands!=="none")A.hand=[fx+2,G-10];
  if(!cen&&f.hands==="claws")top.push([0,1,2].map(i=>`<path d="M${R(fx+4+i*4)} ${G-2} q4 3 7 1" stroke="${bone}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`).join(""));
  A.belly=[cx+ox,by+ry*.25,rx*.5,ry*.55];A.pelvis=[bx,by,ry*.8,ry*.7];A.body=[cx+ox,by+ry*.3];
  A.backL=[];for(let i=0;i<=8;i++){const t=-.8+i*.2,x=cx+ox+rx*t;A.backL.push([x,by-ry*Math.sqrt(1-t*t)-2])}
  A.belly2=[[fx,by+ry*.7],[bx,by+ry*.7]];A.shell=[cx+ox,by,rx,ry];
 }else if(P==="naga"){const sh=G-172;r=22;
  let p=[[cx-150,G-12],[cx-112,G-8],[cx-70,G-12],[cx-30,G-8],[cx+12,G-18],[cx+30,G-56],[cx+26,G-100],[cx+18,G-140],[cx+16,sh+12]];
  if(f.tail==="prehensile")p=[[cx-172,G-36],[cx-182,G-22],[cx-170,G-10],...p];
  const sp=smooth(p),n=sp.length;main.push(chainW(sp,sp.map((_,i)=>{const t=i/(n-1);return t<.6?3+t/.6*25*b:25*b-(t-.6)/.4*7*b})));bones.push({p:sp,w:7*b,spine:1});
  hx=cx+26;hy=sh-r*.4;main.push(cap(cx+16,sh+14,hx,hy+r*.4,15*b,12*b));
  arm(cx+6,sh+28,cx-2,sh+64,cx+8,sh+94,true);arm(cx+20,sh+26,cx+30,sh+60,cx+46,sh+84,false);
  A.tail=sp[f.tail==="prehensile"?4:2];A.body=[cx+28,G-80];A.backL=sp.slice(4,30).filter((_,i)=>i%3===0).map(q=>[q[0],q[1]-12]);
  A.chest=[cx+20,sh+44,17*b,26];A.belly=[cx+26,G-74,18*b,22];A.neck=[cx+18,sh+12];A.spine=null;A.ribsAlong=sp.slice(Math.floor(n*.55),n-2);
 }else if(P==="serpent"){
  const p=[[cx-170,G-10],[cx-128,G-8],[cx-90,G-22],[cx-46,G-10],[cx,G-12],[cx+46,G-26],[cx+76,G-52],[cx+92,G-70]];
  const sp=smooth(p),n=sp.length;main.push(chainW(sp,sp.map((_,i)=>{const t=i/(n-1);return t<.5?3+t/.5*19*b:19*b-(t-.5)*8*b})));bones.push({p:sp,w:6*b,spine:1});r=20;hx=cx+108;hy=G-80;
  A.tail=sp[3];A.body=[cx,G-14];A.backL=sp.slice(3,26).filter((_,i)=>i%3===0).map(q=>[q[0],q[1]-12]);
  A.chest=[cx+60,G-34,12*b,10];A.belly=[cx-10,G-14,30,10*b];A.neck=[cx+90,G-70];A.spine=null;A.ribsAlong=sp.slice(8,n-3);
 }else if(P==="hexapod"){const Lg=60*L,by=G-Lg-26,ins=f.cov==="chitin"||f.head==="insect";r=22;
  const ax=[cx+44*b,cx+8*b,cx-30*b];
  const lp=(x,i,dx)=>{const sg=i===0?1:i===1?.2:-1;return ins?[[x,by+6],[x+sg*24+dx,by-26],[x+sg*42+dx,G-5]]:[[x,by+10],[x+sg*8+dx,by+28+Lg*.35],[x+sg*4+dx,G-5]]};
  const w6=!ins&&X.has("wings");ax.forEach((x,i)=>{if(!(w6&&i===1))limb(lp(x+10,i,6),ins?7*b:13*b,ins?3:6*b,far,!ins)});
  if(w6){const sx=cx+26*b,sy=by-20*b,wing=(ox,oy,c,to,fr)=>{const S=[sx+ox,sy+oy+8],E=[S[0]-20,S[1]-56],W=[S[0]+26,S[1]-108],t=[[S[0]-150,S[1]-116],[S[0]-164,S[1]-62],[S[0]-132,S[1]-18]],e=[S[0]-50*b,S[1]+8];[...t,W].forEach(q=>bb(q[0],q[1],4));const sc=(p,q,k)=>`Q${R((p[0]+q[0])/2+k)} ${R((p[1]+q[1])/2)} ${R(q[0])} ${R(q[1])}`;const m=`M${R(S[0])} ${R(S[1])}L${R(E[0])} ${R(E[1])}L${R(W[0])} ${R(W[1])}L${R(t[0][0])} ${R(t[0][1])}${sc(t[0],t[1],34)}${sc(t[1],t[2],30)}${sc(t[2],e,18)}Z`;to.push(`<path d="${m}" fill="${c}" stroke="${out}" stroke-width="2.4" stroke-linejoin="round"/><g fill="${mix(c,"#ffffff",.14)}" stroke="${out}" stroke-width="1.2">${t.map(q=>chain([W,q],3,1)).join("")}${chain([S,E,W],8*b,4)}</g>`);bones.push({p:[S,E,W],w:8*b,far:fr});t.forEach(q=>bones.push({p:[W,q],w:3,far:fr}));return m};wing(16,-4,mix(f.base,"#000",.42),back,true);wing(0,0,mix(f.base,"#000",.16),top);A.wingL=[sx-90,sy-66]}
  tailAt(cx-118*b,by+4);
  main.push(ell(cx-62*b,by+4,60*b,33*b,-4)+ell(cx+24*b,by-4,44*b,30*b));
  hx=cx+24*b+44*b+16;hy=by-16;main.push(cap(cx+52*b,by-6,hx-r*.3,hy+4,15*b,12*b));
  ax.forEach((x,i)=>limb(lp(x,i,0),ins?7*b:13*b,ins?3:6*b,main,!ins));
  A.body=[cx-20,by+10];A.backL=[];for(let i=0;i<=8;i++){const t=-.8+i*.2;A.backL.push([cx-62*b+60*b*t,by+4-33*b*Math.sqrt(1-t*t)-2])}
  A.chest=[cx+24*b,by-4,30*b,22*b];A.belly=[cx-62*b,by+4,44*b,24*b];A.neck=[cx+52*b,by-8];A.spine=[[cx-110*b,by+4],[cx-60*b,by-26*b],[cx+24*b,by-28*b],[hx-r*.4,hy]];A.pelvis=[cx-30*b,by+8,14*b,12*b];
 }else if(P==="octopod"){const crab=f.head==="crab",Lg=56*L,by=G-Lg-(crab?20:26);r=20;
  const ccx=crab?cx:cx+30,cw=crab?64*b:34*b,ch=crab?30*b:26*b;
  const ax=[0,1,2,3].map(i=>ccx+(crab?(i-1.5)*24:(i-1.5)*12));
  const sg=[1,.5,-.5,-1];
  const lp=(x,i,dx)=>[[x,by+6],[x+sg[i]*(crab?34:30)+dx,by-(crab?18:40)*L],[x+sg[i]*(crab?56:62)+dx,G-4]];
  ax.forEach((x,i)=>limb(lp(x+8,i,10),(crab?8:5.5)*b,2.6,far,false));
  if(!crab)main.push(ell(cx-36,by-6,46*b,38*b,-10));
  main.push(ell(ccx,by,cw,ch,crab?0:-6));
  ax.forEach((x,i)=>limb(lp(x,i,0),(crab?8:5.5)*b,2.6,main,false));
  hx=ccx+cw*.82;hy=by-ch*.35;
  if(crab){arm(ccx+cw*.6,by+4,ccx+cw*.9,by+20,ccx+cw*1.1,by+4,true);arm(ccx+cw*.7,by+8,ccx+cw*1.02,by+26,ccx+cw*1.25,by+10,false)}
  else{top.push(`<path d="M${R(hx+6)} ${R(hy+14)} q8 6 4 16 M${R(hx)} ${R(hy+16)} q8 8 2 18" stroke="${mix(f.base,"#000",.5)}" stroke-width="4" fill="none" stroke-linecap="round"/>`)}
  A.body=[ccx,by];A.backL=crab?[-.6,-.3,0,.3,.6].map(t=>[ccx+cw*t,by-ch*Math.sqrt(1-t*t)-2]):[[cx-50,by-40],[cx-30,by-44],[cx-10,by-36]];
  A.chest=[ccx,by,cw*.5,ch*.5];A.belly=crab?[ccx-cw*.3,by+4,cw*.35,ch*.4]:[cx-36,by-6,34*b,26*b];A.neck=[ccx+cw*.6,by];A.foot=[ax[0]+40,G-4];A.spine=null;
 }else if(P==="cephalopod"){r=26*b;const my=G-110;
  for(let i=0;i<4;i++){const s0=[cx+4+i*6,G-44],p=smooth([s0,[cx-40+i*18,G-22],[cx-70+i*30,G-8],[cx-90+i*40,G-12],[cx-96+i*44,G-24]]);far.push(chain(p,9*b,1.4));}
  main.push(ell(cx-34,my,44*b,74*b,-55));hx=cx+16;hy=G-64;main.push(ell(hx,hy,r,r*.86));
  for(let i=0;i<4;i++){const s0=[cx+14+i*6,G-42],p=smooth([s0,[cx+24+i*16,G-22],[cx+44+i*26,G-8],[cx+70+i*28,G-10],[cx+78+i*30,G-24]]);main.push(chain(p,9*b,1.4));if(i===2)A.hand=p[8]}
  top.push(`<path d="M${R(cx-6)} ${R(G-56)} q-16 6 -18 18" stroke="${mix(f.base,"#000",.4)}" stroke-width="5" fill="none" stroke-linecap="round"/>`);
  A.body=[cx-30,my];A.backL=[[cx-70,my-40],[cx-50,my-58],[cx-30,my-66]];A.chest=[cx-28,my+10,22*b,20*b];A.belly=[cx-40,my-14,26*b,30*b];A.neck=[hx-10,hy];A.foot=[cx+90,G-14];A.spine=null;
 }else if(P==="swimmer"){const y=f.aquatic?186:220,ceta=f.head==="cetacean",shark=f.head==="shark";r=22;
  const p=smooth([[cx+130,y-2],[cx+76,y-10],[cx,y-8],[cx-72,y],[cx-120,y+2],[cx-150,y]]),n=p.length,ws=p.map((_,i)=>{const t=i/(n-1);return t<.25?6+t/.25*34*b:t<.55?40*b:40*b-(t-.55)/.45*(40*b-5)});
  main.push(chainW(p,ws));bones.push({p,w:6,spine:1});
  const dfx=cx-12,dfy=y-38*b;main.push(pth(`M${R(dfx-26)} ${R(y-34*b)} Q${R(dfx+4)} ${R(dfy-30)} ${R(dfx+18)} ${R(dfy-34)} Q${R(dfx+10)} ${R(dfy-6)} ${R(dfx+20)} ${R(y-32*b)}Z`));
  if(f.tail==="fluke"||ceta)main.push(pth(`M${R(cx-146)} ${R(y)} Q${R(cx-170)} ${R(y-20)} ${R(cx-196)} ${R(y-12)} Q${R(cx-178)} ${R(y+2)} ${R(cx-196)} ${R(y+14)} Q${R(cx-170)} ${R(y+18)} ${R(cx-146)} ${R(y+4)}Z`));
  else main.push(pth(`M${R(cx-144)} ${R(y)} L${R(cx-190)} ${R(y-(shark?52:40))} Q${R(cx-176)} ${R(y)} ${R(cx-186)} ${R(y+(shark?26:40))}Z`));
  main.push(pth(`M${R(cx+56)} ${R(y+22*b)} Q${R(cx+30)} ${R(y+56)} ${R(cx+10)} ${R(y+62)} Q${R(cx+30)} ${R(y+36)} ${R(cx+40)} ${R(y+18*b)}Z`));
  if(!ceta)main.push(pth(`M${R(cx-60)} ${R(y+26*b)} q-12 22 -24 24 q6 -14 4 -24Z`));
  hx=cx+108;hy=y-6;A.skull=[cx+110,y-6,22];A.tail=[cx-170,y];A.body=[cx,y];A.backL=[[cx-60,y-34*b],[cx-20,y-38*b],[cx+30,y-34*b]];A.chest=[cx+64,y+4,18*b,16*b];A.belly=[cx+6,y+8,40*b,18*b];A.neck=[cx+86,y];A.hand=[cx+30,y+46];A.spine=null;A.ribsAlong=p.slice(6,14);A.swimY=y;
 }else if(P==="sessile"){const by=G-150*Math.min(1.15,b);r=16;
  far.push(ell(cx-4,G-6,46*b,12*b));
  const st=smooth([[cx-10,G-8],[cx-16,G-50],[cx-6,G-96],[cx+4,by+20]]);main.push(chainW(st,st.map((_,i)=>{const t=i/(st.length-1);return 22*b-t*8*b})));bones.push({p:st,w:6*b,spine:1});
  main.push(ell(cx+4,by+6,30*b,24*b));
  const n=f.hands==="tentacles"||f.head==="none"?11:7;for(let i=0;i<n;i++){const ang=-Math.PI*(.08+.84*i/(n-1)),len=(46+(i%2)*14)*b,x0=cx+4+Math.cos(ang)*20*b,y0=by-4+Math.sin(ang)*12*b,x1=cx+4+Math.cos(ang)*len*1.1,y1=by-8+Math.sin(ang)*len,p=smooth([[x0,y0],[(x0+x1)/2+Math.sin(i)*8,(y0+y1)/2-6],[x1,y1]]);(i%2?far:main).push(chain(p,5.5*b,1.6));if(i===Math.floor(n/2))A.hand=[x1,y1]}
  hx=cx+20*b;hy=by-2;A.body=[cx-8,G-70];A.backL=st.filter((_,i)=>i%3===0).map(q=>[q[0]-10,q[1]]);A.chest=[cx+4,by+8,20*b,16*b];A.belly=[cx-6,G-60,12*b,20];A.neck=[cx,by+20];A.foot=[cx-30,G-6];A.spine=null;A.ribsAlong=null;
 }else if(P==="flier"){const y=168,feath=f.cov==="feathers",ptero=!feath&&!/canine|rodent/.test(f.head);r=18;
  const sx=cx+8,sy=y-10;
  const wing=(dx,dy,sc,layer)=>{const wx=sx+dx*.3-40*sc,wy=sy-70*sc+dy,tip=[sx-150*sc+dx,sy-90*sc+dy],tr=[sx-60*sc+dx*.4,sy+24];
   if(feath){layer.push(pth(`M${R(sx)} ${R(sy)} Q${R(wx+10)} ${R(wy-10)} ${R(wx)} ${R(wy)} L${R(tip[0])} ${R(tip[1])} Q${R(tip[0]+18)} ${R(tip[1]+30)} ${R(tip[0]+30)} ${R(tip[1]+44)} Q${R(tip[0]+50)} ${R(tip[1]+70)} ${R(tr[0]-20)} ${R(tr[1]-30)} Q${R(tr[0])} ${R(tr[1]-4)} ${R(tr[0]+30)} ${R(tr[1]-6)}Z`))}
   else if(!ptero){const f2=[[sx-150*sc+dx,sy-80*sc+dy],[sx-140*sc+dx*.8,sy-20*sc+dy*.5],[sx-110*sc+dx*.6,sy+10],[sx-70*sc+dx*.3,sy+24]];
    layer.push(pth(`M${R(sx)} ${R(sy)} L${R(wx)} ${R(wy)} L${R(f2[0][0])} ${R(f2[0][1])} Q${R(f2[0][0]+6)} ${R((f2[0][1]+f2[1][1])/2)} ${R(f2[1][0])} ${R(f2[1][1])} Q${R(f2[1][0]+18)} ${R(f2[1][1]+8)} ${R(f2[2][0])} ${R(f2[2][1])} Q${R(f2[2][0]+20)} ${R(f2[2][1]+2)} ${R(f2[3][0])} ${R(f2[3][1])} L${R(sx-20)} ${R(y+16)}Z`));
    bones.push({p:[[sx,sy],[wx,wy]],w:4,far:layer===far});f2.forEach(q=>bones.push({p:[[wx,wy],q],w:2,far:layer===far}))}
   else{layer.push(pth(`M${R(sx)} ${R(sy)} L${R(wx)} ${R(wy)} L${R(tip[0])} ${R(tip[1])} Q${R(tip[0]+60)} ${R(tip[1]+70)} ${R(sx-40)} ${R(y+22)}Z`));bones.push({p:[[sx,sy],[wx,wy],tip],w:3,far:layer===far})}
   if(feath)bones.push({p:[[sx,sy],[wx,wy],tip],w:3,far:layer===far})};
  wing(70,20,.75,far);
  limb([[cx-12,y+10],[cx-26,y+28],[cx-40,y+34]],6*b,3,main,true);
  tailAt(cx-30,y+2);
  main.push(ell(cx,y,36*b,21*b,-8));hx=cx+48;hy=y-16;main.push(cap(cx+24,y-8,hx-6,hy+4,12*b,9*b));
  wing(0,0,1,main);
  A.body=[cx,y];A.backL=[[cx-20,y-18],[cx,y-20],[cx+18,y-18]];A.chest=[cx+14,y,16*b,13*b];A.belly=[cx-12,y+4,16*b,10*b];A.neck=[cx+30,y-10];A.wingL=[sx-110,sy-60];A.spine=[[cx-34,y+4],[cx-10,y-10],[cx+20,y-12],[hx-8,hy]];
 }
 /* head */
 const H=f.head;let eye=[hx+r*.4,hy-r*.2],ear=[hx-r*.2,hy-r*.7],mouth=[hx+r,hy+r*.5],skull=[hx,hy,r];
 const dk=(x,y,rx,ry)=>ell(x,y,rx,ry,0,` fill="${out}"`);
 if(H==="feline"){main.push(ell(hx,hy,r,r*.92)+ell(hx+r*.72,hy+r*.3,r*.5,r*.36));top.push(dk(hx+r*1.16,hy+r*.12,4,3));eye=[hx+r*.42,hy-r*.14];ear=[hx-r*.2,hy-r*.72];mouth=[hx+r*.9,hy+r*.52]}
 else if(H==="primate"||H==="hominid"){const hm=H==="hominid";main.push(ell(hx-(hm?r*.1:0),hy-(hm?r*.15:0),r*(hm?1.05:.95),r*(hm?1.08:1))+ell(hx+r*.55,hy+r*.38,r*(hm?.34:.44),r*.36));top.push(`<path d="M${R(hx+r*.1)} ${R(hy-r*.3)} q${R(r*.4)} ${R(-r*.16)} ${R(r*.75)} 0" stroke="${out}" stroke-width="3" fill="none" stroke-linecap="round"/>`);if(hm)top.push(`<path d="M${R(hx+r*.85)} ${R(hy)} q5 6 0 10" stroke="${out}" stroke-width="2" fill="none"/>`);eye=[hx+r*.48,hy-r*.06];ear=[hx-r*.2,hy];mouth=[hx+r*.82,hy+r*.56];skull=[hx-(hm?r*.1:0),hy-(hm?r*.15:0),r*(hm?1.05:.95)]}
 else if(H==="ursine"){main.push(ell(hx,hy,r*1.05,r*.95)+cap(hx,hy+r*.15,hx+r*1.2,hy+r*.35,r*.6,r*.36));top.push(dk(hx+r*1.48,hy+r*.28,5,4));eye=[hx+r*.36,hy-r*.18];ear=[hx-r*.3,hy-r*.72];mouth=[hx+r*1.1,hy+r*.6]}
 else if(H==="rodent"){main.push(ell(hx,hy,r*.9,r*.82)+cap(hx,hy+r*.1,hx+r*1.1,hy+r*.4,r*.55,r*.28));top.push(dk(hx+r*1.32,hy+r*.32,3.5,3)+`<rect x="${R(hx+r*1.05)}" y="${R(hy+r*.6)}" width="4" height="7" fill="#f4e6b0" stroke="${out}" stroke-width="1"/>`);eye=[hx+r*.3,hy-r*.18];ear=[hx-r*.2,hy-r*.66];mouth=[hx+r,hy+r*.6]}
 else if(H==="ungulate"){main.push(ell(hx,hy,r*.85,r*.8)+cap(hx,hy+r*.05,hx+r*1.35,hy+r*.6,r*.55,r*.36));top.push(dk(hx+r*1.6,hy+r*.6,3.5,3));eye=[hx+r*.2,hy-r*.25];ear=[hx-r*.35,hy-r*.6];mouth=[hx+r*1.4,hy+r*.85]}
 else if(H==="proboscid"){main.push(ell(hx,hy,r*1.15,r*1.1));const tp=smooth([[hx+r*.8,hy+r*.2],[hx+r*1.2,hy+r*1.1],[hx+r*1.1,hy+r*2.3],[hx+r*1.4,hy+r*3]]);main.push(chain(tp,r*.38,r*.16));eye=[hx+r*.35,hy-r*.1];ear=[hx-r*.4,hy];mouth=[hx+r*.9,hy+r*.9];A.trunk=tp[6]}
 else if(H==="canine"){main.push(ell(hx,hy,r*.9,r*.85)+cap(hx,hy+r*.15,hx+r*1.4,hy+r*.35,r*.55,r*.28));top.push(dk(hx+r*1.66,hy+r*.3,4.5,3.5));eye=[hx+r*.36,hy-r*.22];ear=[hx-r*.25,hy-r*.7];mouth=[hx+r*1.2,hy+r*.55]}
 else if(H==="reptile"){main.push(ell(hx,hy,r*.9,r*.75)+cap(hx,hy+r*.1,hx+r*1.55,hy+r*.3,r*.62,r*.34));top.push(`<path d="M${R(hx+r*.3)} ${R(hy+r*.42)} L${R(hx+r*1.7)} ${R(hy+r*.42)}" stroke="${out}" stroke-width="2" stroke-linecap="round"/>`);eye=[hx+r*.25,hy-r*.28];ear=[hx-r*.3,hy-r*.6];mouth=[hx+r*1.2,hy+r*.5]}
 else if(H==="croc"){main.push(ell(hx,hy,r*.9,r*.6)+cap(hx,hy+r*.1,hx+r*2.4,hy+r*.25,r*.55,r*.26));top.push(`<path d="M${R(hx+r*.3)} ${R(hy+r*.38)} L${R(hx+r*2.5)} ${R(hy+r*.3)}" stroke="${out}" stroke-width="2"/>`+[0,1,2,3,4].map(i=>`<path d="M${R(hx+r*(.7+i*.36))} ${R(hy+r*.36)} l2 5 l2 -5" fill="#f4ecd0"/>`).join(""));eye=[hx+r*.2,hy-r*.45];ear=[hx-r*.3,hy-r*.4];mouth=[hx+r*1.8,hy+r*.4]}
 else if(H==="snout"){main.push(ell(hx,hy,r*.85,r*.8)+cap(hx,hy+r*.1,hx+r*2.3,hy+r*.7,r*.5,r*.14));top.push(`<path d="M${R(hx+r*2.4)} ${R(hy+r*.72)} q8 4 4 14" stroke="#d9667a" stroke-width="2.4" fill="none" stroke-linecap="round"/>`);eye=[hx+r*.3,hy-r*.2];ear=[hx-r*.3,hy-r*.6];mouth=[hx+r*2.2,hy+r*.8]}
 else if(H==="frog"){main.push(ell(hx,hy,r*1.1,r*.7,-10));top.push(`<path d="M${R(hx-r*.2)} ${R(hy+r*.3)} Q${R(hx+r*.6)} ${R(hy+r*.55)} ${R(hx+r*1.05)} ${R(hy+r*.1)}" stroke="${out}" stroke-width="2" fill="none"/>`);main.push(ell(hx+r*.2,hy-r*.55,r*.38,r*.34));eye=[hx+r*.22,hy-r*.6];ear=[hx-r*.3,hy-r*.2];mouth=[hx+r*.8,hy+r*.3]}
 else if(H==="insect"){main.push(ell(hx,hy,r*.9,r*.8));top.push(`<path d="M${R(hx+r*.7)} ${R(hy+r*.4)} q${R(r*.7)} 0 ${R(r*.75)} ${R(r*.6)} q${R(-r*.3)} ${R(-r*.2)} ${R(-r*.65)} ${R(-r*.15)}Z" fill="${mix(f.acc,"#000",.3)}" stroke="${out}" stroke-width="1.5"/>`);eye=[hx+r*.3,hy-r*.18];ear=[hx,hy-r*.7];mouth=[hx+r*1.2,hy+r*.6]}
 else if(H==="avian"||H==="raptor"){main.push(ell(hx,hy,r*.9,r*.85));const hk=H==="raptor";top.push(`<path d="M${R(hx+r*.6)} ${R(hy-r*.2)} Q${R(hx+r*1.5)} ${R(hy-r*.25)} ${R(hx+r*1.75)} ${R(hy+r*(hk?.6:.35))} Q${R(hx+r*1.3)} ${R(hy+r*.3)} ${R(hx+r*.6)} ${R(hy+r*.42)}Z" fill="${hk?"#e8c050":f.acc}" stroke="${out}" stroke-width="2" stroke-linejoin="round"/>`);eye=[hx+r*.28,hy-r*.2];ear=[hx-r*.1,hy-r*.75];mouth=[hx+r*1.2,hy+r*.2]}
 else if(H==="spider"){eye=[hx-2,hy-4];mouth=[hx+4,hy+16];ear=[hx-10,hy-6];skull=[hx-10,hy,r*.8]}
 else if(H==="crab"){top.push(`<path d="M${R(hx-14)} ${R(hy)} l2 -20 M${R(hx)} ${R(hy)} l4 -22" stroke="${out}" stroke-width="3"/>`);eye=[hx-12,hy-24];mouth=[hx,hy+12];ear=[hx-20,hy-6];skull=[hx-14,hy+6,r*.8]}
 else if(H==="fish"||H==="shark"){eye=[hx+12,hy-6];mouth=[hx+24,hy+8];ear=[hx-10,hy-10];top.push(H==="shark"?[0,1,2,3,4].map(i=>`<path d="M${R(hx-22-i*6)} ${R(hy-6)} q-3 10 0 20" stroke="${out}" stroke-width="1.8" fill="none"/>`).join(""):`<path d="M${R(hx-18)} ${R(hy-20)} q-10 18 0 36" stroke="${out}" stroke-width="2.2" fill="none"/><path d="M${R(hx+18)} ${R(hy+8)} l12 -2" stroke="${out}" stroke-width="2"/>`)}
 else if(H==="cetacean"){top.push(`<path d="M${R(hx+10)} ${R(hy+6)} q14 2 22 -2" stroke="${out}" stroke-width="2" fill="none"/><ellipse cx="${R(hx-26)}" cy="${R(hy-24)}" rx="4" ry="2" fill="${out}"/>`);eye=[hx-2,hy];mouth=[hx+20,hy+6];ear=[hx-26,hy-24]}
 else if(H==="none"){eye=[hx+r*.35,hy-r*.1];ear=[hx-r*.2,hy-r*.5];mouth=[hx+r*.6,hy+r*.5]}
 else{main.push(ell(hx,hy-r*.2,r*.86,r*1.15)+ell(hx+r*.36,hy+r*.55,r*.56,r*.35));top.push(`<path d="M${R(hx+r*.45)} ${R(hy+r*.62)} h${R(r*.4)}" stroke="${out}" stroke-width="2.4" stroke-linecap="round"/>`);eye=[hx+r*.38,hy-r*.28];ear=[hx-r*.3,hy-r*.5];mouth=[hx+r*.7,hy+r*.62];skull=[hx,hy-r*.2,r*.9]}
 A.skull=A.skull||skull;A.head=[hx,hy-r*.55];A.eye=eye;A.ear=ear;A.mouth=mouth;
 if(!A.back)A.back=A.backL&&A.backL.length?A.backL[Math.floor(A.backL.length/2)]:A.body;
 /* ears */
 const[ex_,ey_]=ear;
 if(f.ears==="pointed"||f.ears==="tufted"){main.push(pth(`M${R(ex_-r*.38)} ${R(ey_+r*.22)} L${R(ex_+r*.02)} ${R(ey_-r*.7)} L${R(ex_+r*.4)} ${R(ey_+r*.16)}Z`));top.push(`<path d="M${R(ex_-r*.18)} ${R(ey_+r*.12)} L${R(ex_+r*.02)} ${R(ey_-r*.42)} L${R(ex_+r*.22)} ${R(ey_+r*.1)}Z" fill="${mix(f.base,"#e89a9a",.5)}"/>`);if(f.ears==="tufted")top.push(`<path d="M${R(ex_+r*.02)} ${R(ey_-r*.7)} l-2 -10 M${R(ex_+r*.02)} ${R(ey_-r*.7)} l3 -9" stroke="${out}" stroke-width="2"/>`)}
 else if(f.ears==="long"){if(H==="proboscid")main.push(ell(ex_-r*.2,ey_+r*.2,r*.8,r*1.05,-10));else{main.push(ell(ex_-r*.05,ey_-r*.75,r*.26,r*.75,-12));top.push(ell(ex_-r*.03,ey_-r*.75,r*.12,r*.55,-12,` fill="${mix(f.base,"#e89a9a",.45)}"`))}}
 else if(f.ears==="round"){main.push(ell(ex_,ey_,r*.3,r*.35));top.push(ell(ex_,ey_,r*.16,r*.2,0,` fill="${mix(f.base,"#000",.3)}"`))}
 else if(f.ears==="frills"){back.push(`<path d="M${R(ex_+r*.2)} ${R(ey_+r*.6)} L${R(ex_-r*.9)} ${R(ey_-r*.5)} L${R(ex_-r*.3)} ${R(ey_+r*.1)} L${R(ex_-r*.5)} ${R(ey_-r)} L${R(ex_+r*.05)} ${R(ey_-r*.05)} L${R(ex_+r*.2)} ${R(ey_-r*.9)} L${R(ex_+r*.5)} ${R(ey_+r*.2)}Z" fill="${f.acc}" stroke="${out}" stroke-width="2.5" stroke-linejoin="round"/>`)}
 else if(f.ears==="antennae"){top.push(`<path d="M${R(ex_)} ${R(ey_)} q-6 -28 -26 -40M${R(ex_+8)} ${R(ey_)} q4 -30 22 -42" stroke="${out}" stroke-width="2.6" fill="none" stroke-linecap="round"/><circle cx="${R(ex_-26)}" cy="${R(ey_-40)}" r="4" fill="${f.acc}"/><circle cx="${R(ex_+30)}" cy="${R(ey_-42)}" r="4" fill="${f.acc}"/>`)}
 /* eyes */
 const es=(f.eyeSize==="large"?.25:f.eyeSize==="tiny"?.06:.14)*r*(f.eyes>2?.8:1),slit=["feline","reptile","croc"].includes(H)||P==="serpent"||P==="naga",bar=P==="cephalopod";
 A.eyes=[];
 for(let i=0;i<f.eyes;i++){let x,y,e;if(H==="spider"){const ang=(i/f.eyes)*Math.PI*2;x=eye[0]+Math.cos(ang)*8;y=eye[1]+Math.sin(ang)*5;e=i<2?4:2.6}else{const row=Math.floor(i/2),col=i%2;x=eye[0]-col*r*.36-row*r*.1;y=eye[1]+row*r*.34-col*r*.06;e=es*(1-row*.18)}
  A.eyes.push([x,y,e]);
  if(f.eyeSize==="tiny"){top.push(`<circle cx="${R(x)}" cy="${R(y)}" r="${R(Math.max(1.2,e))}" fill="#120d08"/>`);continue}
  if(H==="insect")top.push(`<ellipse cx="${R(x)}" cy="${R(y)}" rx="${R(e*1.9)}" ry="${R(e*1.6)}" fill="${mix(f.eye,"#000",.45)}" stroke="${out}" stroke-width="1.5"/><ellipse cx="${R(x-e*.6)}" cy="${R(y-e*.6)}" rx="${R(e*.5)}" ry="${R(e*.35)}" fill="#fff" opacity=".7"/>`);
  else if(H==="spider")top.push(`<circle cx="${R(x)}" cy="${R(y)}" r="${R(e)}" fill="#0a0a0a"/><circle cx="${R(x-e*.3)}" cy="${R(y-e*.3)}" r="${R(e*.3)}" fill="#fff" opacity=".8"/>`);
  else top.push(`<circle cx="${R(x)}" cy="${R(y)}" r="${R(e)}" fill="${f.eye}" stroke="${out}" stroke-width="1.6"/><ellipse cx="${R(x+e*.1)}" cy="${R(y)}" rx="${R(bar?e*.6:slit?e*.22:e*.46)}" ry="${R(bar?e*.2:slit?e*.82:e*.46)}" fill="#120d08"/><circle cx="${R(x-e*.32)}" cy="${R(y-e*.34)}" r="${R(Math.max(1.2,e*.24))}" fill="#fff"/>`)}
 /* extras */
 const acc=f.acc,BL=A.backL||[];
 if(X.has("fangs")&&!/avian|raptor|insect|spider|crab|fish|cetacean|none/.test(H))top.push(`<path d="M${R(mouth[0]-2)} ${R(mouth[1]-3)} l2.5 9 l2.5 -9Z" fill="#f6f0dc" stroke="${out}" stroke-width=".8"/>`);
 if(X.has("patagium")&&A.belly2){const[[x1,y1],[x2,y2]]=A.belly2;top.push(`<path d="M${R(x1)} ${R(y1-6)} Q${R((x1+x2)/2)} ${R(y1+46)} ${R(x2)} ${R(y2-6)} Q${R((x1+x2)/2)} ${R(y1+8)} ${R(x1)} ${R(y1-6)}Z" fill="${mix(f.base,"#fff",.22)}" stroke="${out}" stroke-width="2" opacity=".95"/>`)}
 else if(X.has("patagium")&&shoulder){const[sx,sy]=shoulder;back.push(`<path d="M${R(sx)} ${R(sy)} Q${R(sx-60)} ${R(sy+10)} ${R(sx-40)} ${R(sy+90)} Q${R(sx-10)} ${R(sy+60)} ${R(sx+20)} ${R(sy+70)}Z" fill="${mix(f.base,"#fff",.2)}" stroke="${out}" stroke-width="2"/>`)}
 if(X.has("wings")&&P!=="flier"&&!A.wingL){const[x,y]=BL[Math.floor(BL.length/2)]||A.body;back.push(`<ellipse cx="${R(x-30)}" cy="${R(y-26)}" rx="70" ry="22" transform="rotate(-14 ${R(x-30)} ${R(y-26)})" fill="#dff2f0" opacity=".5" stroke="${out}" stroke-width="1.5"/><ellipse cx="${R(x-10)}" cy="${R(y-34)}" rx="62" ry="18" transform="rotate(-24 ${R(x-10)} ${R(y-34)})" fill="#dff2f0" opacity=".42" stroke="${out}" stroke-width="1.5"/>`)}
 if(X.has("mane")){back.push(ell(A.neck[0]+4,A.neck[1]-4,r*1.25,r*1.35,0,` fill="${mix(f.base,"#000",.4)}" stroke="${out}" stroke-width="2.5"`))}
 if(X.has("sail")&&BL.length){back.push(`<path d="M${BL.map(([x,y],i)=>`${i?"L":""}${R(x)} ${R(y+4)}`).join(" ")} ${BL.slice().reverse().map(([x,y],i)=>`L${R(x)} ${R(y-36-Math.sin((i/(BL.length-1))*Math.PI)*26)}`).join(" ")}Z" fill="${acc}" stroke="${out}" stroke-width="2.4" stroke-linejoin="round" opacity=".95"/>`)}
 if(X.has("crest")){top.push(`<path d="M${R(hx-r*.7)} ${R(hy-r*.6)} Q${R(hx-r*.2)} ${R(hy-r*1.75)} ${R(hx+r*.45)} ${R(hy-r*.85)} Q${R(hx-r*.05)} ${R(hy-r*1.1)} ${R(hx-r*.7)} ${R(hy-r*.6)}Z" fill="${acc}" stroke="${out}" stroke-width="2"/>`)}
 if(X.has("horns")){const x=hx-r*.05,y=hy-r*.62,kind=H==="ungulate"?1:H==="reptile"||H==="croc"||H==="alien"?2:0;const hp=kind===1?[[x,y],[x-6,y-r*.9],[x-r*.8,y-r*1.6],[x-r*.5,y-r*2.2]]:kind===2?[[x,y],[x-r*.6,y-r*.5],[x-r*1.3,y-r*.75],[x-r*2.1,y-r*.7]]:[[x,y],[x-r*.5,y-r*.8],[x-r*1.3,y-r*.9],[x-r*1.5,y-r*.2]];top.push(`<path d="${taper(smooth(hp,6),r*.24)}" fill="${bone}" stroke="${out}" stroke-width="1.8" stroke-linejoin="round"/>`);if(kind===2)top.push(`<path d="${taper(smooth(hp.map(([a,c])=>[a-r*.05,c+r*.42]),6).slice(0,9),r*.15)}" fill="${bone}" stroke="${out}" stroke-width="1.5"/>`);A.horn=hp[2]}
 if(X.has("tusks")){const[x,y]=mouth;top.push(`<path d="M${R(x-6)} ${R(y)} Q${R(x+18)} ${R(y+22)} ${R(x+30)} ${R(y+4)} Q${R(x+16)} ${R(y+12)} ${R(x-4)} ${R(y-6)}Z" fill="${bone}" stroke="${out}" stroke-width="1.6"/>`)}
 if(X.has("gills")){const[x,y]=[hx-r*.9,hy+r*.5];top.push([0,1,2].map(i=>`<path d="M${R(x-i*7)} ${R(y-8+i*2)} q-12 -6 -18 -16 M${R(x-i*7)} ${R(y-8+i*2)} q-14 0 -22 -6" stroke="${mix(acc,"#e85a7a",.5)}" stroke-width="3" fill="none" stroke-linecap="round"/>`).join(""))}
 if(X.has("throat")){top.push(ell(hx+r*.1,hy+r*1.05,r*.55,r*.42,0,` fill="${acc}" stroke="${out}" stroke-width="1.8"`))}
 if(X.has("whiskers")){const[x,y]=mouth;top.push([-6,0,6].map(d=>`<path d="M${R(x-4)} ${R(y-4)} q18 ${d-2} 30 ${d*2}" stroke="#f0eadc" stroke-width="1" fill="none" opacity=".85"/>`).join(""))}
 if(X.has("quills")&&BL.length){top.push(BL.map(([x,y],i)=>`<path d="M${R(x)} ${R(y+4)} l${-10-(i%2)*4} -22" stroke="${bone}" stroke-width="2.6" stroke-linecap="round"/><path d="M${R(x-9-(i%2)*4)} ${R(y-14)} l-2 -4" stroke="${out}" stroke-width="2.6" stroke-linecap="round"/>`).join(""))}
 if(X.has("shell")&&A.shell){const[sx,sy,rx,ry]=A.shell;top.push(`<path d="M${R(sx-rx*1.05)} ${R(sy+ry*.5)} Q${R(sx-rx)} ${R(sy-ry*2.3)} ${R(sx+rx*.2)} ${R(sy-ry*2.1)} Q${R(sx+rx*1.1)} ${R(sy-ry*1.8)} ${R(sx+rx*1.05)} ${R(sy+ry*.5)}Z" fill="${mix(f.base,"#000",.2)}" stroke="${out}" stroke-width="2.4"/>`+[-.5,0,.5].map(t=>`<path d="M${R(sx+rx*t-14)} ${R(sy-ry*1.1)} l14 -14 l14 14 l-4 20 h-20Z" fill="none" stroke="${out}" stroke-width="1.6" opacity=".7"/>`).join(""))}
 else if(X.has("armor")&&BL.length){top.push(BL.map(([x,y])=>`<ellipse cx="${R(x)}" cy="${R(y+6)}" rx="${R(11*b)}" ry="7" fill="${mix(f.base,"#000",.22)}" stroke="${out}" stroke-width="1.6"/>`).join(""))}
 if(X.has("glow")){const pts=BL.length?BL:[A.body];top.push(pts.map(([x,y],i)=>`<circle cx="${R(x)}" cy="${R(y+14)}" r="${i%2?3:4.5}" fill="${acc}"/><circle cx="${R(x)}" cy="${R(y+14)}" r="${i%2?7:10}" fill="${acc}" opacity=".25"/>`).join(""))}
 return{far,main,back,top,bones,A,f,out,G,cx,r,BB:BB.slice()};
}

/* ---------- materials ---------- */
function mats(f,u,A){
 const pc=f.pat==="warning"?f.acc:mix(f.acc,f.base,.15);let pat="";
 if(f.pat==="stripes")pat=`<pattern id="${u}p" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(18)"><rect width="5" height="16" fill="${pc}" opacity=".7"/></pattern>`;
 else if(f.pat==="spots")pat=`<pattern id="${u}p" width="20" height="18" patternUnits="userSpaceOnUse"><circle cx="5" cy="5" r="3.6" fill="${pc}" opacity=".75"/><circle cx="15" cy="13" r="3" fill="${pc}" opacity=".7"/></pattern>`;
 else if(f.pat==="rosettes")pat=`<pattern id="${u}p" width="24" height="22" patternUnits="userSpaceOnUse"><circle cx="7" cy="7" r="4.5" fill="none" stroke="${pc}" stroke-width="2.2" opacity=".8"/><circle cx="18" cy="16" r="4" fill="none" stroke="${pc}" stroke-width="2" opacity=".75"/></pattern>`;
 else if(f.pat==="bands"||f.pat==="warning")pat=`<pattern id="${u}p" width="34" height="34" patternUnits="userSpaceOnUse" patternTransform="rotate(-8)"><rect width="13" height="34" fill="${pc}" opacity="${f.pat==="warning"?.95:.65}"/></pattern>`;
 else if(f.pat==="mottled")pat=`<pattern id="${u}p" width="30" height="26" patternUnits="userSpaceOnUse"><path d="M3 6q6-5 11 0t9 4M14 20q5-6 12-2" stroke="${pc}" stroke-width="4" fill="none" opacity=".55" stroke-linecap="round"/></pattern>`;
 const tx={fur:`<pattern id="${u}t" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><path d="M0 3h4" stroke="#000" stroke-width="1" opacity=".18"/></pattern>`,scales:`<pattern id="${u}t" width="10" height="8" patternUnits="userSpaceOnUse"><path d="M0 8a5 5 0 0 1 10 0" stroke="#000" stroke-width="1" fill="none" opacity=".24"/></pattern>`,feathers:`<pattern id="${u}t" width="14" height="10" patternUnits="userSpaceOnUse"><path d="M0 10q7-12 14 0" stroke="#000" stroke-width="1" fill="none" opacity=".2"/></pattern>`,plates:`<pattern id="${u}t" width="18" height="14" patternUnits="userSpaceOnUse"><path d="M0 14h18M9 0v14" stroke="#000" stroke-width="1.2" opacity=".2"/></pattern>`,chitin:`<pattern id="${u}t" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M0 20h40" stroke="#000" stroke-width="1.4" opacity=".18"/></pattern>`,skin:""}[f.cov]||"";
 const gloss=/chitin|plates|skin/.test(f.cov);
 return{pat,tx,defs:`<linearGradient id="${u}g" gradientUnits="userSpaceOnUse" x1="140" y1="80" x2="360" y2="320"><stop offset="0" stop-color="${mix(f.base,"#fff",.3)}"/><stop offset=".5" stop-color="${f.base}"/><stop offset="1" stop-color="${mix(f.base,"#000",.32)}"/></linearGradient><radialGradient id="${u}r" cx=".36" cy=".28" r=".8"><stop offset="0" stop-color="#fff" stop-opacity="${gloss?.45:.22}"/><stop offset=".4" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".34"/></radialGradient><linearGradient id="${u}c" gradientUnits="userSpaceOnUse" x1="0" y1="${R(A.body[1]-34)}" x2="0" y2="${R(A.body[1]+40)}"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fbf3e0" stop-opacity=".75"/></linearGradient>${pat}${tx}`};
}

/* ---------- labels ---------- */
function callouts(list,A,cx){let s="";const side={l:[],r:[]};
 list.slice(0,10).forEach(c=>{const p=c.at||A[c.part]||A.body;if(!p)return;(p[0]<cx+10?side.l:side.r).push({p,t:String(c.label||"").slice(0,30),col:c.col})});
 for(const k of["l","r"]){let last=-99;side[k].sort((a,b)=>a.p[1]-b.p[1]).forEach(o=>{const y=Math.max(last+30,Math.min(338,Math.max(26,o.p[1]-18)));last=y;const w=o.t.length*7.2+20,x=k==="l"?10:470-w;
  s+=`<path d="M${R(o.p[0])} ${R(o.p[1])} L${R(k==="l"?x+w:x)} ${R(y)}" stroke="${o.col||"#bff7da"}" stroke-width="1.4" opacity=".9"/><circle cx="${R(o.p[0])}" cy="${R(o.p[1])}" r="3.6" fill="${o.col||"#bff7da"}" stroke="#04140c" stroke-width="2"/><rect x="${R(x)}" y="${R(y-12)}" width="${R(w)}" height="24" rx="5" fill="#04140c" opacity=".86" stroke="${o.col||"#6ff0b0"}" stroke-width=".8"/><text x="${R(x+w/2)}" y="${R(y+4.5)}" text-anchor="middle" font-family="IBM Plex Sans,Arial,sans-serif" font-size="13" font-weight="600" fill="#eafff3">${esc(o.t)}</text>`})}
 return s}
function hud(o){if(!o)return"";const c="#6ff0b0",idW=String(o.id||"").length*7+14,mW=String(o.mode||"").length*7+14;return`<g fill="#04140c" opacity=".78"><rect x="12" y="12" width="${idW}" height="18" rx="4"/><rect x="${468-mW}" y="12" width="${mW}" height="18" rx="4"/>${o.bar?`<rect x="10" y="332" width="${R(o.bar.px+16+String(o.bar.t).length*7.2+8)}" height="20" rx="4"/>`:""}</g><g fill="none" stroke="${c}" stroke-width="1.6" opacity=".8"><path d="M8 26V8H26M454 8H472V26M472 334V352H454M26 352H8V334"/></g><text x="19" y="25" font-family="IBM Plex Mono,monospace" font-size="11.5" fill="${c}">${esc(o.id||"")}</text><text x="461" y="25" text-anchor="end" font-family="IBM Plex Mono,monospace" font-size="11.5" fill="${c}">${esc(o.mode||"")}</text>${o.bar?`<path d="M16 342 h${R(o.bar.px)} M16 337 v10 M${R(16+o.bar.px)} 337 v10" stroke="${c}" stroke-width="1.6"/><text x="${R(22+o.bar.px)}" y="346" font-family="IBM Plex Mono,monospace" font-size="11.5" fill="${c}">${esc(o.bar.t)}</text>`:""}`}

/* ---------- main draw ---------- */
let UID=0;
PB.build=build;PB.rk={chain,chainW,smooth,ell,pth,taper,mix,esc,R,scanBg,hud,scene,mats};
PB.draw=function(form,o={}){
 const f=form,u="s"+(UID++),B=build(f);PB.last=B;const{A,far,main,back,top,bones,out,G,cx}=B,view=o.view||"specimen",M=mats(f,u,A);
 const fur=f.cov==="fur"||f.cov==="feathers";
 const defsBody=`<g id="${u}m">${main.join("")}</g><g id="${u}f">${far.join("")}</g>`;
 let s=`<svg viewBox="0 0 480 360" xmlns="http://www.w3.org/2000/svg" role="img">`;
 const pxPerM=o.real&&o.real.m?((/upright|naga|theropod|centauroid/.test(f.plan)?(B.BB[3]-B.BB[1]):(B.BB[2]-B.BB[0]))/o.real.m):null;
 const bar=pxPerM?(()=>{const opts=[.01,.02,.05,.1,.2,.5,1,2,5,10,20,50];let m=opts[0];for(const v of opts)if(v*pxPerM<=110)m=v;return{px:m*pxPerM,t:m<1?`${Math.round(m*100)} cm`:`${m} m`}})():null;
 const swimmer=f.plan==="swimmer"||f.plan==="flier";
 if(view==="specimen"){
  s+=scene(o.biome||"forest",o.star||"G",u,o.seed||"x");
  s+=`<defs>${M.defs}${defsBody}</defs>`;
  if(!swimmer)s+=`<ellipse cx="${R((B.BB[0]+B.BB[2])/2)}" cy="${G+3}" rx="${R(Math.min(200,(B.BB[2]-B.BB[0])*.42))}" ry="9" fill="#000" opacity=".24"/>`;
  else if(f.plan==="flier")s+=`<ellipse cx="${cx}" cy="${G+8}" rx="60" ry="6" fill="#000" opacity=".12"/>`;
  s+=back.join("");
  s+=`<use href="#${u}f" fill="${out}" stroke="${out}" stroke-width="5" stroke-linejoin="round"/><use href="#${u}f" fill="${mix(f.base,"#000",.36)}"/>`;
  if(fur)s+=`<use href="#${u}m" fill="none" stroke="${mix(f.base,"#000",.45)}" stroke-width="8" stroke-dasharray="1.6 2.6" stroke-linecap="round"/>`;
  s+=`<use href="#${u}m" fill="${out}" stroke="${out}" stroke-width="4.5" stroke-linejoin="round"/><use href="#${u}m" fill="url(#${u}g)"/>`;
  if(M.pat)s+=`<use href="#${u}m" fill="url(#${u}p)"/>`;
  if(M.tx)s+=`<use href="#${u}m" fill="url(#${u}t)"/>`;
  if(f.pat==="countershade")s+=`<use href="#${u}m" fill="url(#${u}c)"/>`;
  s+=`<use href="#${u}m" fill="url(#${u}r)"/>`+top.join("");
  if(o.labels&&o.labels.length&&!o.thumb)s+=callouts(o.labels,A,cx);
  if(!o.thumb)s+=hud({id:o.id,mode:"Exterior",bar});
 }else if(view==="xray"||view==="organs"){
  s+=scanBg(u,view==="xray"?["#0b2a2a","#020a0a","#1a5a50"]:["#1a1a2e","#05050c","#3a3a6a"]);
  const glow=view==="xray"?"#8ff6ff":"#b0b8ff";
  s+=`<defs>${defsBody}</defs><use href="#${u}f" fill="${glow}" opacity=".06"/><use href="#${u}f" fill="none" stroke="${glow}" stroke-width="1" opacity=".3"/><use href="#${u}m" fill="${glow}" opacity=".08"/><use href="#${u}m" fill="none" stroke="${glow}" stroke-width="1.2" opacity=".45"/>`;
  const exo=o.skel==="exoskeleton",soft=o.skel==="none",cart=o.skel==="cartilage";
  const labels=[];
  if(view==="xray"){
   const bc=cart?"#9fe8ff":"#eefcff";
   if(exo){s+=`<use href="#${u}m" fill="none" stroke="#dffcff" stroke-width="2.6" opacity=".85"/>`;labels.push({part:"back",label:"Exoskeleton (chitin)"})}
   else if(soft){const[sx,sy]=A.skull;s+=`<path d="M${R(sx+8)} ${R(sy+10)} q8 6 2 14 q-8 -2 -10 -10Z" fill="${bc}" opacity=".9"/>`;labels.push({at:[sx+10,sy+16],label:"Beak: the only hard part"})}
   else{
    bones.forEach(bn=>{const w=Math.max(1.4,bn.w*.32),op=bn.far?.45:.92;s+=`<g fill="${bc}" opacity="${op}">${chain(bn.p,w,w*.85)}${bn.p.map(q=>`<circle cx="${R(q[0])}" cy="${R(q[1])}" r="${R(w*1.35)}"/>`).join("")}</g>`});
    if(A.spine){const sp=smooth(A.spine,6);s+=sp.map((q,i)=>i%2?"":`<rect x="${R(q[0]-3)}" y="${R(q[1]-3)}" width="6" height="6" rx="2" fill="${bc}" opacity=".9"/>`).join("")}
    if(A.ribsAlong)s+=A.ribsAlong.map((q,i)=>i%2?"":`<path d="M${R(q[0])} ${R(q[1]-8)} q4 8 0 16" stroke="${bc}" stroke-width="1.6" fill="none" opacity=".7"/>`).join("");
    if(A.chest&&!A.ribsAlong){const[x,y,rx,ry]=A.chest;s+=[0,1,2,3,4].map(i=>`<path d="M${R(x-rx*.8+i*rx*.36)} ${R(y-ry*.9)} q${R(rx*.35)} ${R(ry*.9)} 0 ${R(ry*1.8)}" stroke="${bc}" stroke-width="2" fill="none" opacity=".75"/>`).join("")}
    if(A.pelvis){const[x,y,rx,ry]=A.pelvis;s+=`<ellipse cx="${R(x)}" cy="${R(y)}" rx="${R(rx)}" ry="${R(ry)}" fill="none" stroke="${bc}" stroke-width="2.6" opacity=".85"/>`}
    const[sx,sy,sr]=A.skull;s+=`<ellipse cx="${R(sx)}" cy="${R(sy)}" rx="${R(sr*.9)}" ry="${R(sr*.8)}" fill="${bc}" opacity=".22" stroke="${bc}" stroke-width="2"/>`+(A.eye?`<circle cx="${R(A.eye[0])}" cy="${R(A.eye[1])}" r="${R(sr*.22)}" fill="none" stroke="${bc}" stroke-width="1.6"/>`:"")+`<path d="M${R(sx-sr*.5)} ${R(sy+sr*.6)} L${R(A.mouth[0])} ${R(A.mouth[1])}" stroke="${bc}" stroke-width="2.4"/>`;
    labels.push({part:"head",label:cart?"Cartilage skull":"Skull"});if(A.spine||A.ribsAlong)labels.push({at:(A.spine||A.ribsAlong)[1],label:"Spine"});if(A.chest&&!A.ribsAlong)labels.push({at:[A.chest[0],A.chest[1]],label:"Ribcage"});if(A.foot)labels.push({part:"foot",label:"Limb bones"});
   }
   (o.xlabels||[]).forEach(l=>labels.push(l));
  }else{
   const O=o.organs||{},ch=A.chest||[A.body[0],A.body[1],14,12],be=A.belly||[A.body[0],A.body[1],20,12],[sx,sy,sr]=A.skull;
   const br=Math.max(.25,Math.min(1,O.brain||.4));s+=`<ellipse cx="${R(sx-sr*.1)}" cy="${R(sy-sr*.15)}" rx="${R(sr*.75*br)}" ry="${R(sr*.6*br)}" fill="#ff8fb0" opacity=".85"/><path d="M${R(sx-sr*.6*br)} ${R(sy-sr*.15)} q${R(sr*.3*br)} ${R(-sr*.3*br)} ${R(sr*.6*br)} 0 t${R(sr*.6*br)} 0" stroke="#7a2a4a" stroke-width="1" fill="none"/>`;labels.push({at:[sx-sr*.1,sy-sr*.15],label:O.brainL||"Brain",col:"#ff9fc0"});
   const resp=O.resp||"lungs";
   if(/gill/.test(resp)){const nx=A.neck?A.neck[0]:sx-sr,ny=A.neck?A.neck[1]:sy;s+=[0,1,2,3].map(i=>`<path d="M${R(nx-i*5)} ${R(ny-10)} q-6 10 0 20" stroke="#ff6a8a" stroke-width="3.2" fill="none" opacity=".9"/>`).join("");labels.push({at:[nx,ny],label:"Gills",col:"#ff8aa0"})}
   if(/lung/.test(resp)||resp==="book lungs"){s+=`<ellipse cx="${R(ch[0]-ch[2]*.35)}" cy="${R(ch[1]-ch[3]*.1)}" rx="${R(ch[2]*.42)}" ry="${R(ch[3]*.62)}" fill="#ffb0a0" opacity=".55"/><ellipse cx="${R(ch[0]+ch[2]*.3)}" cy="${R(ch[1]-ch[3]*.1)}" rx="${R(ch[2]*.4)}" ry="${R(ch[3]*.6)}" fill="#ffb0a0" opacity=".5"/>`;labels.push({at:[ch[0]-ch[2]*.35,ch[1]-ch[3]*.3],label:resp==="book lungs"?"Book lungs":/air-sac/.test(resp)?"Lungs and air sacs":"Lungs",col:"#ffc0b0"});
    if(/air-sac/.test(resp))s+=`<ellipse cx="${R(be[0])}" cy="${R(be[1]-be[3]*.3)}" rx="${R(be[2]*.7)}" ry="${R(be[3]*.5)}" fill="#cfe8ff" opacity=".3"/>`}
   if(resp==="tracheae"){const[x,y]=A.body;s+=[0,1,2,3,4,5].map(i=>`<path d="M${R(x)} ${R(y)} q${R(-40+i*16)} ${R(-20+i*3)} ${R(-60+i*26)} ${R(-10+i*6)}" stroke="#9ff0c0" stroke-width="1.4" fill="none" opacity=".8"/>`).join("");labels.push({at:[x,y],label:"Air tubes (tracheae)",col:"#9ff0c0"})}
   s+=`<path d="M${R(ch[0]+ch[2]*.05)} ${R(ch[1]+ch[3]*.15)} c-6 -8 -16 -2 -10 8 l10 10 l10 -10 c6 -10 -4 -16 -10 -8Z" fill="#ff3a4a" opacity=".92"/>`;labels.push({at:[ch[0]+ch[2]*.05,ch[1]+ch[3]*.3],label:O.heartL||"Heart",col:"#ff6a6a"});
   const g=O.gut||"medium",gx=be[0],gy=be[1],gw=be[2],gh=be[3];
   if(g==="ferment")s+=`<ellipse cx="${R(gx+gw*.2)}" cy="${R(gy)}" rx="${R(gw*.55)}" ry="${R(gh*.6)}" fill="#c8a04a" opacity=".7"/>`;
   const loops=g==="short"?1:g==="medium"?2:3;let d=`M${R(gx+gw*.6)} ${R(gy-gh*.4)}`;for(let i=0;i<loops;i++){const yy=gy-gh*.4+(i+1)*gh*.8/(loops+.5);d+=` C${R(gx+gw*.9)} ${R(yy-6)} ${R(gx-gw*.9)} ${R(yy-6)} ${R(gx-gw*.6)} ${R(yy)} C${R(gx-gw)} ${R(yy+8)} ${R(gx+gw*.8)} ${R(yy+10)} ${R(gx+gw*.5)} ${R(yy+gh*.2)}`}
   s+=`<path d="${d}" stroke="#f0b860" stroke-width="${g==="short"?4:5}" fill="none" stroke-linecap="round" opacity=".9"/>`;labels.push({at:[gx,gy],label:O.gutL||"Gut",col:"#f0c070"});
   s+=`<ellipse cx="${R(ch[0])}" cy="${R(ch[1]+ch[3]*.75)}" rx="${R(ch[2]*.5)}" ry="${R(ch[3]*.25)}" fill="#a0402a" opacity=".7"/>`;
   if(O.venom){const[mx,my]=A.mouth;s+=`<ellipse cx="${R(mx-sr*.8)}" cy="${R(my-2)}" rx="7" ry="5" fill="#a8f040" opacity=".9"/>`;labels.push({at:[mx-sr*.8,my-2],label:"Venom gland",col:"#b8f060"})}
   if(O.bladder){s+=`<ellipse cx="${R(be[0]+be[2]*.1)}" cy="${R(be[1]-be[3]*.55)}" rx="${R(be[2]*.6)}" ry="${R(be[3]*.25)}" fill="#cfe8ff" opacity=".55"/>`;labels.push({at:[be[0],be[1]-be[3]*.55],label:"Swim bladder",col:"#cfe8ff"})}
   if(O.extra)O.extra.forEach(l=>labels.push(l));
  }
  if(!o.thumb)s+=(o.nolab?"":callouts(labels,A,cx))+hud({id:o.id,mode:view==="xray"?"X-ray":"Organ scan",bar});
 }else if(view==="thermal"){
  s+=`<defs><linearGradient id="${u}tb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a0a30"/><stop offset="1" stop-color="#140a40"/></linearGradient>`;
  const[c0,c1]=A.chest?[A.chest[0],A.chest[1]]:A.body,rad=Math.max(80,(B.BB[2]-B.BB[0])*.55);
  const amb=o.ambient??15,warm=f.endo;
  const st=warm?["#fff7b0","#ffb02a","#f04a3a","#a02a8a","#3a2a9a"]:amb>28?["#ffb02a","#f0703a","#c03a6a","#6a2a9a","#3a2a9a"]:["#3ab0e0","#2a70d0","#2a40a0","#1a2a7a","#14206a"];
  s+=`<radialGradient id="${u}th" gradientUnits="userSpaceOnUse" cx="${R(c0)}" cy="${R(c1)}" r="${R(rad)}">${st.map((c,i)=>`<stop offset="${i/4}" stop-color="${c}"/>`).join("")}</radialGradient>${defsBody}</defs><rect width="480" height="360" fill="url(#${u}tb)"/>`;
  s+=`<use href="#${u}f" fill="url(#${u}th)" opacity=".7"/><use href="#${u}m" fill="url(#${u}th)"/>`;
  if(A.eyes)s+=A.eyes.map(([x,y,e])=>`<circle cx="${R(x)}" cy="${R(y)}" r="${R(Math.max(2,e))}" fill="${warm?"#ffffe0":"#7ad0ff"}"/>`).join("");
  s+=`<g font-family="IBM Plex Mono,monospace" font-size="11" fill="#e0e4ff"><text x="16" y="340">cool</text><text x="430" y="340">warm</text></g><rect x="56" y="331" width="368" height="10" rx="3" fill="url(#${u}lg)"/><defs><linearGradient id="${u}lg">${["#14206a","#2a40a0","#3ab0e0","#a02a8a","#f04a3a","#ffb02a","#fff7b0"].map((c,i)=>`<stop offset="${i/6}" stop-color="${c}"/>`).join("")}</linearGradient></defs>`;
  if(!o.thumb)s+=(o.nolab?"":callouts(o.tlabels||[],A,cx))+hud({id:o.id,mode:"Thermal"});
 }else if(view==="scale"){
  const m=o.real&&o.real.m||1,bw=B.BB[2]-B.BB[0],bh=B.BB[3]-B.BB[1],up=/upright|naga|theropod|centauroid/.test(f.plan),k=m/(up?bh:bw);
  const cw=bw*k,chh=bh*k;let ref,refW,refH;
  if(Math.max(cw,chh)<.06){ref="coin";refW=.024;refH=.024}else if(Math.max(cw,chh)<.4){ref="phone";refW=.075;refH=.15}else{ref="human";refW=.5;refH=1.75}
  const totW=refW+Math.max(refW*.4,cw*.12)+cw,totH=Math.max(refH,chh),S=Math.min(400/totW,250/totH);
  const grid=[.01,.1,1,10,100].find(g=>g*S>=18)||100;
  s+=`<defs><pattern id="${u}gr" width="${R(grid*S)}" height="${R(grid*S)}" patternUnits="userSpaceOnUse" x="40" y="${R(318-grid*S*Math.ceil(300/(grid*S)))}"><path d="M${R(grid*S)} 0H0V${R(grid*S)}" fill="none" stroke="#1f5a40" stroke-width="1"/></pattern>${defsBody}</defs><rect width="480" height="360" fill="#04120c"/><rect x="40" width="440" height="318" fill="url(#${u}gr)"/><path d="M0 318H480" stroke="#6ff0b0" stroke-width="1.6"/>`;
  const rx=46;
  if(ref==="human"){const hs=S*refH/175;s+=`<g transform="translate(${R(rx)} ${R(318-refH*S)}) scale(${R(hs*100)/100})" fill="#bfe8d4" opacity=".9"><circle cx="25" cy="12" r="11"/><path d="M12 28h26l6 58h-8l-4-44v126h-10v-70h-2v70h-10v-126l-4 44h-8z"/></g>`}
  else if(ref==="phone")s+=`<rect x="${rx}" y="${R(318-refH*S)}" width="${R(refW*S)}" height="${R(refH*S)}" rx="${R(refW*S*.12)}" fill="#bfe8d4" opacity=".9"/>`;
  else s+=`<circle cx="${R(rx+refW*S/2)}" cy="${R(318-refH*S/2)}" r="${R(refW*S/2)}" fill="#e8d090" opacity=".9"/>`;
  const refLab=ref==="human"?"Human, 1.75 m":ref==="phone"?"Phone, 15 cm":"Coin, 2.4 cm";
  const tx=rx+refW*S+Math.max(refW*.4,cw*.12)*S,sc=S*k;
  s+=`<g transform="translate(${R(tx)} ${R(318-chh*S)}) scale(${(sc).toFixed(4)}) translate(${R(-B.BB[0])} ${R(-B.BB[1])})"><use href="#${u}f" fill="${mix(f.base,"#000",.3)}"/><use href="#${u}m" fill="${f.base}"/></g>`;
  s+=`<g font-family="IBM Plex Mono,monospace" font-size="12" fill="#bff7da"><text x="${rx}" y="336">${refLab}</text><text x="${R(Math.max(rx+150,Math.min(300,tx)))}" y="336">${esc(o.real.t||"")}</text><text x="470" y="352" text-anchor="end" opacity=".7">grid ${grid<1?grid*100+" cm":grid+" m"}</text></g>`;
  if(!o.thumb)s+=hud({id:o.id,mode:"Scale"});
 }
 return s+"</svg>"};

/* ---------- plants ---------- */
PB.drawPlant=function(p,o={}){
 const u="p"+(UID++),r=rng(p.seed||"plant"),view=o.view||"specimen",G=262,X0=240,lc=p.leafColor,dk=mix(lc,"#000",.35),wood=p.bark==="thick"?"#6a4a32":"#7a5a3e",out="#2a1c12";
 const wsegs=[],leaves=[],flowers=[],roots=[],extra=[];
 const seg=(x1,y1,x2,y2,w1,w2)=>wsegs.push([x1,y1,x2,y2,w1,w2]);
 const leafAt=(x,y,s=1)=>{if(p.leaf==="needle"){leaves.push(`<path d="M${R(x-10*s)} ${R(y)} L${R(x)} ${R(y-14*s)} L${R(x+10*s)} ${R(y)}Z" fill="${lc}"/>`)}else if(p.leaf==="small"){for(let i=0;i<5;i++)leaves.push(`<ellipse cx="${R(x+(r()-.5)*22*s)}" cy="${R(y+(r()-.5)*16*s)}" rx="${R(4*s)}" ry="${R(3*s)}" fill="${i%2?lc:dk}"/>`)}else if(p.leaf==="compound"){for(let i=0;i<6;i++)leaves.push(`<ellipse cx="${R(x+(i-2.5)*6*s)}" cy="${R(y+Math.abs(i-2.5)*3*s)}" rx="${R(3*s)}" ry="${R(7*s)}" transform="rotate(${(i-2.5)*14} ${R(x+(i-2.5)*6*s)} ${R(y)})" fill="${lc}"/>`)}else{const w=(p.leaf==="broad"?30:20)*s;leaves.push(`<ellipse cx="${R(x)}" cy="${R(y)}" rx="${R(w)}" ry="${R(w*.75)}" fill="${dk}"/><ellipse cx="${R(x-w*.15)}" cy="${R(y-w*.15)}" rx="${R(w*.8)}" ry="${R(w*.58)}" fill="${lc}"/>`)}
  if(p.flowerColor&&r()<.45)flowers.push(`<circle cx="${R(x+(r()-.5)*20*s)}" cy="${R(y+(r()-.5)*12*s)}" r="${R(3.4*s)}" fill="${p.flowerColor}" stroke="#fff" stroke-width=".6"/>`);
  if(p.fruitColor&&r()<.3)flowers.push(`<circle cx="${R(x+(r()-.5)*18*s)}" cy="${R(y+6*s)}" r="${R(3.2*s)}" fill="${p.fruitColor}"/>`)};
 const branch=(x,y,len,ang,d,w,spread=.5,flat=false)=>{const x2=x+Math.cos(ang)*len,y2=y-Math.sin(ang)*len;seg(x,y,x2,y2,w,w*.68);
  if(d===0){leafAt(x2,y2,p.leaf==="broad"?1.1:1);return}
  const n=d>2?2:2+(r()<.35?1:0);for(let i=0;i<n;i++){const a=ang+(i-(n-1)/2)*spread*(flat?1.5:1)+(r()-.5)*.25;branch(x2,y2,len*(flat?.78:.72),flat?Math.max(.2,Math.min(Math.PI-.2,a*.8+Math.PI/2*.2)):a,d-1,w*.68,spread,flat)}};
 const Hpx=Math.min(220,Math.max(30,p.hpx||150)),F=p.form;
 let bg="";
 if(view==="section"){
  const cX=300,cY=180,Rr=120,lab=[];let s=`<svg viewBox="0 0 480 360" xmlns="http://www.w3.org/2000/svg" role="img">${scanBg(u,["#0b2a1e","#02100a","#1a5a3a"])}`;
  const ring=(rr,fill,st)=>`<circle cx="${cX}" cy="${cY}" r="${R(rr)}" fill="${fill}"${st?` stroke="${st}" stroke-width="1.4"`:""}/>`;
  if(F==="kelp"){s+=ring(Rr,"#6a5a2a")+ring(Rr*.82,"#8a7a3a")+ring(Rr*.5,"#a89a5a");lab.push({at:[cX,cY-Rr*.9],label:"Outer skin (meristoderm)"},{at:[cX,cY-Rr*.65],label:"Cortex"},{at:[cX,cY],label:"Medulla: no true xylem"})}
  else if(F==="grass"||p.mono){s+=ring(Rr,"#5a8a3a")+ring(Rr*.94,"#d8e4b0");for(let i=0;i<46;i++){const a=r()*Math.PI*2,d=Math.sqrt(r())*Rr*.86;s+=`<circle cx="${R(cX+Math.cos(a)*d)}" cy="${R(cY+Math.sin(a)*d)}" r="${R(4+(1-d/Rr)*3)}" fill="#3a6ab0" stroke="#e89a40" stroke-width="2"/>`}lab.push({at:[cX+Rr*.97,cY],label:"Epidermis"},{at:[cX-30,cY-20],label:"Scattered vascular bundles"},{at:[cX,cY+60],label:"Ground tissue"})}
  else if(F==="succulent"){s+=ring(Rr,"#3a7a3a")+ring(Rr*.9,"#d8ecc0");for(let i=0;i<18;i++){const a=i/18*Math.PI*2;s+=`<circle cx="${R(cX+Math.cos(a)*Rr*.78)}" cy="${R(cY+Math.sin(a)*Rr*.78)}" r="4" fill="#3a6ab0"/>`}s+=ring(Rr*.25,"#e8f0d8");lab.push({at:[cX+Rr*.95,cY],label:"Green photosynthetic rind"},{at:[cX,cY+40],label:"Water-storing tissue"},{at:[cX+Rr*.78,cY-30],label:"Ring of vascular bundles"})}
  else{const rings=p.rings||8;s+=ring(Rr,p.bark==="thick"?"#5a3a22":"#7a5a3e");const bt=p.bark==="thick"?.82:.92;s+=ring(Rr*bt,"#e89a40")+ring(Rr*(bt-.03),"#5a9a4a")+ring(Rr*(bt-.05),"#e8d0a0");for(let i=1;i<=rings;i++)s+=`<circle cx="${cX}" cy="${cY}" r="${R(Rr*(bt-.05)*i/rings)}" fill="none" stroke="#b89a68" stroke-width="1.2"/>`;if(p.aer)for(let i=0;i<14;i++){const a=r()*Math.PI*2,d=r()*Rr*.6;s+=`<circle cx="${R(cX+Math.cos(a)*d)}" cy="${R(cY+Math.sin(a)*d)}" r="7" fill="#02100a"/>`}s+=ring(Rr*.06,"#c8b088");
   lab.push({at:[cX+Rr*.97,cY-10],label:p.bark==="thick"?"Thick fire-proof bark":"Bark"},{at:[cX+Rr*(bt-.01),cY+30],label:"Phloem (sugar)"},{at:[cX+Rr*(bt-.04),cY+60],label:"Cambium (growth layer)"},{at:[cX+Rr*.5,cY-40],label:`Xylem: ${rings} growth rings`},{at:[cX,cY],label:"Pith"});if(p.aer)lab.push({at:[cX-40,cY+30],label:"Air channels (aerenchyma)"})}
  return s+callouts(lab,{body:[cX,cY]},cX+130)+hud({id:o.id,mode:"Stem section"})+"</svg>"}
 // build plant geometry
 if(F==="tree"||F==="mangrove"){const base=F==="mangrove"?G-30:G,trunkH=Hpx*.42,flat=p.flat;
  if(F==="mangrove"){for(let i=0;i<7;i++){const dx=(i-3)*18;extra.push(`<path d="M${X0+dx*.2} ${base} Q${X0+dx} ${base-6} ${X0+dx*1.6} ${G+6}" stroke="${wood}" stroke-width="4" fill="none"/>`)}}
  if(p.roots==="buttress")extra.push(`<path d="M${X0-40} ${G} Q${X0-8} ${G-10} ${X0-6} ${G-50} L${X0+6} ${G-50} Q${X0+8} ${G-10} ${X0+40} ${G}Z" fill="${wood}" stroke="${out}" stroke-width="1.5"/>`);
  const tw=4+Hpx*.03;seg(X0,base,X0,base-trunkH,tw,tw*.75);
  const d=Hpx>150?5:4;if(flat){for(let i=0;i<3;i++)branch(X0,base-trunkH,Hpx*.24,Math.PI/2+(i-1)*.7,d-1,tw*.6,.55,true)}else{branch(X0,base-trunkH,Hpx*.2,Math.PI/2,d,tw*.7,.62);branch(X0,base-trunkH*.8,Hpx*.2,Math.PI/2+.75,d-1,tw*.5,.6);branch(X0,base-trunkH*.85,Hpx*.2,Math.PI/2-.75,d-1,tw*.5,.6)}}
 else if(F==="conifer"){const tiers=7;seg(X0,G,X0,G-Hpx,9,2);for(let i=0;i<tiers;i++){const y=G-Hpx*.22-i*(Hpx*.72/tiers),w=(tiers-i)*Hpx*.05+8;leaves.push(`<path d="M${R(X0-w)} ${R(y+8)} Q${R(X0)} ${R(y-Hpx*.1)} ${R(X0+w)} ${R(y+8)} Q${R(X0)} ${R(y)} ${R(X0-w)} ${R(y+8)}Z" fill="${i%2?lc:dk}"/>`)}leaves.push(`<path d="M${X0-8} ${R(G-Hpx*.9)} L${X0} ${R(G-Hpx-8)} L${X0+8} ${R(G-Hpx*.9)}Z" fill="${lc}"/>`)}
 else if(F==="shrub"){for(let i=0;i<4;i++)branch(X0+(i-1.5)*10,G,Hpx*.28,Math.PI/2+(i-1.5)*.35,3,5,.6)}
 else if(F==="grass"){for(let i=0;i<34;i++){const x=X0+(r()-.5)*90,h=Hpx*(.6+r()*.5),bend=(r()-.5)*50;leaves.push(`<path d="M${R(x)} ${G} Q${R(x+bend*.3)} ${R(G-h*.6)} ${R(x+bend)} ${R(G-h)}" stroke="${i%3?lc:dk}" stroke-width="${R(2+r()*2)}" fill="none" stroke-linecap="round"/>`);if(i%5===0)flowers.push(`<ellipse cx="${R(x+bend)}" cy="${R(G-h)}" rx="3" ry="9" fill="${p.flowerColor||"#d8c890"}" transform="rotate(${R(bend*.6)} ${R(x+bend)} ${R(G-h)})"/>`)}}
 else if(F==="succulent"){if(p.rosette){for(let i=0;i<13;i++){const a=Math.PI*(.08+.84*i/12),l=Hpx*.5*(.7+.3*Math.sin(i));leaves.push(`<path d="M${X0} ${G} Q${R(X0+Math.cos(a)*l*.5-8)} ${R(G-Math.sin(a)*l*.5)} ${R(X0+Math.cos(a)*l)} ${R(G-Math.sin(a)*l)} Q${R(X0+Math.cos(a)*l*.5+8)} ${R(G-Math.sin(a)*l*.5)} ${X0} ${G}Z" fill="${i%2?lc:dk}" stroke="${out}" stroke-width="1"/>`)}if(p.flowerColor)extra.push(`<path d="M${X0} ${G-20} L${X0+4} ${R(G-Hpx*1.2)}" stroke="#7a6a3a" stroke-width="4"/><circle cx="${X0+4}" cy="${R(G-Hpx*1.2)}" r="10" fill="${p.flowerColor}"/>`)}
  else{const col=(x,y,w,h)=>{leaves.push(`<rect x="${R(x-w/2)}" y="${R(y-h)}" width="${R(w)}" height="${R(h)}" rx="${R(w/2)}" fill="${lc}" stroke="${out}" stroke-width="1.5"/>`+[-.25,0,.25].map(t=>`<path d="M${R(x+w*t)} ${R(y-h+w*.4)} V${R(y)}" stroke="${dk}" stroke-width="2"/>`).join("")+(p.spines?Array.from({length:Math.floor(h/10)},(_,i)=>`<path d="M${R(x-w/2)} ${R(y-h+10+i*10)} l-5 -2 M${R(x+w/2)} ${R(y-h+10+i*10)} l5 -2" stroke="#f0e8d0" stroke-width="1.2"/>`).join(""):""))};
   const w=Math.max(18,Hpx*.14);col(X0,G,w,Hpx);col(X0-w*1.3,G-Hpx*.3,w*.8,Hpx*.38);leaves.push(`<rect x="${R(X0-w*1.3)}" y="${R(G-Hpx*.34)}" width="${R(w*1.3)}" height="${R(w*.7)}" fill="${lc}"/>`);col(X0+w*1.25,G-Hpx*.45,w*.8,Hpx*.3);leaves.push(`<rect x="${X0}" y="${R(G-Hpx*.48)}" width="${R(w*1.25)}" height="${R(w*.7)}" fill="${lc}"/>`);if(p.flowerColor)[0,1,2].forEach(i=>flowers.push(`<circle cx="${R(X0+(i-1)*7)}" cy="${R(G-Hpx-3)}" r="5" fill="${p.flowerColor}"/>`))}}
 else if(F==="cushion"){leaves.push(`<ellipse cx="${X0}" cy="${G}" rx="${R(Hpx*.9)}" ry="${R(Hpx*.45)}" fill="${dk}"/><ellipse cx="${X0-6}" cy="${G-4}" rx="${R(Hpx*.82)}" ry="${R(Hpx*.38)}" fill="${lc}"/>`);for(let i=0;i<30;i++){const a=r()*Math.PI,d=r()*.8;flowers.push(`<circle cx="${R(X0+Math.cos(a)*Hpx*.8*d)}" cy="${R(G-Math.sin(a)*Hpx*.36*d-2)}" r="2.6" fill="${p.flowerColor||"#f0a0c0"}"/>`)}}
 else if(F==="vine"){extra.push(`<path d="M${X0-20} ${G} L${X0-14} ${G-200} L${X0-4} ${G-206} L${X0-2} ${G}" fill="#5a4a3a" stroke="${out}" stroke-width="1.5"/>`);let d=`M${X0} ${G}`;for(let i=0;i<10;i++){const y=G-i*20;d+=` Q${R(X0+(i%2?-34:22))} ${R(y-10)} ${X0-8} ${R(y-20)}`;leafAt(X0+(i%2?-26:20),y-10,.7)}extra.push(`<path d="${d}" stroke="#4a6a2a" stroke-width="3" fill="none"/>`)}
 else if(F==="carnivorous"){for(let i=0;i<5;i++){const x=X0+(i-2)*30,h=Hpx*(.5+r()*.4);leaves.push(`<path d="M${R(x-10)} ${G} Q${R(x-14)} ${R(G-h*.6)} ${R(x-12)} ${R(G-h)} L${R(x+12)} ${R(G-h)} Q${R(x+14)} ${R(G-h*.6)} ${R(x+10)} ${G}Z" fill="${lc}" stroke="${out}" stroke-width="1.5"/><ellipse cx="${R(x)}" cy="${R(G-h)}" rx="13" ry="4" fill="#5a1a1a"/><path d="M${R(x-12)} ${R(G-h)} q12 -16 26 -8" stroke="${p.flowerColor||"#c84040"}" stroke-width="5" fill="none"/>`)}}
 else if(F==="kelp"){for(let i=0;i<4;i++){const x=X0+(i-1.5)*34;let d=`M${R(x)} ${G}`;for(let j=1;j<=8;j++){const y=G-j*Hpx/8;d+=` Q${R(x+(j%2?14:-14))} ${R(y+Hpx/16)} ${R(x)} ${R(y)}`;leaves.push(`<path d="M${R(x)} ${R(y)} q${j%2?26:-26} -6 ${j%2?34:-34} 10 q${j%2?-14:14} 2 ${j%2?-34:34} -10Z" fill="${lc}" opacity=".9"/><circle cx="${R(x)}" cy="${R(y)}" r="4" fill="#c8a840"/>`)}extra.push(`<path d="${d}" stroke="${dk}" stroke-width="3" fill="none"/>`)}}
 else if(F==="sail"){seg(X0,G,X0+6,G-Hpx*.6,8,5);for(let i=0;i<4;i++){const y=G-Hpx*(.3+i*.12),x=X0+(i%2?-30:34);extra.push(`<path d="M${X0+4} ${R(y)} L${R(x)} ${R(y-6)}" stroke="#3a2a3a" stroke-width="3"/>`);leaves.push(`<ellipse cx="${R(x+(i%2?-18:18))}" cy="${R(y-14)}" rx="34" ry="12" transform="rotate(${i%2?28:-28} ${R(x)} ${R(y-14)})" fill="${lc}" stroke="#ff9a6a" stroke-width="1" opacity=".95"/>`)}}
 // roots
 const rt=p.roots||"fibrous",rc=view==="xray"?"#f0e8c8":"#8a6a4a";
 if(rt==="tap"){roots.push(`<path d="M${X0} ${G} Q${X0+6} ${G+50} ${X0-2} 356" stroke="${rc}" stroke-width="6" fill="none"/>`);for(let i=0;i<7;i++){const y=G+12+i*12,sd=i%2?1:-1;roots.push(`<path d="M${X0+2} ${y} q${sd*20} 4 ${sd*36} 14" stroke="${rc}" stroke-width="2" fill="none"/>`)}}
 else if(rt==="shallow"){for(let i=0;i<10;i++){const sd=i%2?1:-1,l=60+r()*120;roots.push(`<path d="M${X0} ${G+2} q${R(sd*l*.5)} 8 ${R(sd*l)} ${R(10+r()*16)}" stroke="${rc}" stroke-width="${R(1.5+r()*2)}" fill="none"/>`)}}
 else if(rt==="pneumato"){for(let i=0;i<8;i++){const sd=i%2?1:-1,l=40+i*12;roots.push(`<path d="M${X0} ${G+4} q${sd*l*.5} 14 ${sd*l} 10" stroke="${rc}" stroke-width="3" fill="none"/>`);extra.push(`<path d="M${X0+sd*l} ${G+2} v-16" stroke="#7a5a3e" stroke-width="3"/>`)}}
 else{for(let i=0;i<22;i++){const a=Math.PI*(.15+.7*r()),l=30+r()*70;roots.push(`<path d="M${R(X0+(r()-.5)*16)} ${G} q${R(Math.cos(a)*l*.4)} ${R(l*.5)} ${R(Math.cos(a)*l)} ${R(Math.sin(a)*l)}" stroke="${rc}" stroke-width="${R(1+r()*1.6)}" fill="none"/>`)}}
 if(p.myco&&view==="xray")for(let i=0;i<60;i++)roots.push(`<circle cx="${R(X0+(r()-.5)*240)}" cy="${R(G+8+r()*90)}" r=".9" fill="#ffffff" opacity=".7"/>`);
 if(p.nodules&&view==="xray")for(let i=0;i<10;i++)roots.push(`<circle cx="${R(X0+(r()-.5)*90)}" cy="${R(G+10+r()*60)}" r="3" fill="#f0a0a0"/>`);
 let s=`<svg viewBox="0 0 480 360" xmlns="http://www.w3.org/2000/svg" role="img">`;
 const woodSvg=wsegs.map(([a,b2,c,d,w1,w2])=>cap(a,b2,c,d,w1,w2)).join("");
 if(view==="xray"){s+=scanBg(u,["#0b2a1e","#02100a","#1a5a3a"])+`<rect y="${G}" width="480" height="${360-G}" fill="#3a2a1a" opacity=".35"/><path d="M0 ${G}H480" stroke="#6ff0b0" stroke-width="1.2" opacity=".7"/>`;
  s+=roots.join("")+`<g fill="#8ff6c0" opacity=".1">${woodSvg}</g><g fill="none" stroke="#8ff6c0" stroke-width="1" opacity=".5">${woodSvg}</g>`;
  s+=wsegs.map(([a,b2,c,d,w1])=>`<path d="M${R(a-w1*.25)} ${R(b2)} L${R(c-w1*.18)} ${R(d)}" stroke="#4a9aff" stroke-width="${R(Math.max(.8,w1*.18))}"/><path d="M${R(a+w1*.25)} ${R(b2)} L${R(c+w1*.18)} ${R(d)}" stroke="#ffa040" stroke-width="${R(Math.max(.7,w1*.12))}"/>`).join("");
  s+=`<g opacity=".35">${leaves.join("")}</g>`+callouts([{at:[X0,G+50],label:p.rootL||"Roots"},...(wsegs.length?[{at:[X0-3,G-30],label:"Xylem: water up",col:"#7ab8ff"},{at:[X0+4,G-60],label:"Phloem: sugar down",col:"#ffb060"}]:[]),...(p.myco?[{at:[X0+90,G+50],label:"Fungal threads",col:"#ffffff"}]:[]),...(p.nodules?[{at:[X0-40,G+40],label:"Nitrogen nodules",col:"#f0a0a0"}]:[])],{body:[X0,G]},X0)+hud({id:o.id,mode:"X-ray"})}
 else{s+=scene(o.biome||"forest",o.star||"G",u,p.seed||"p");s+=`<rect y="${G+8}" width="480" height="${360-G}" fill="#3a2a1a"/><path d="M0 ${G+8}H480" stroke="#2a1c12" stroke-width="3"/>`;
  s+=`<ellipse cx="${X0}" cy="${G+6}" rx="${R(Math.min(180,Hpx*.6))}" ry="8" fill="#000" opacity=".22"/>`+extra.join("")+`<g fill="${wood}" stroke="${out}" stroke-width="1.4">${woodSvg}</g>`+leaves.join("")+flowers.join("");
  if(o.labels&&o.labels.length)s+=callouts(o.labels,{body:[X0,G-Hpx*.5],top:[X0,G-Hpx*.9],leaf:[X0+30,G-Hpx*.75],flower:[X0-20,G-Hpx*.8],root:[X0,G+20],stem:[X0,G-Hpx*.25],base:[X0,G-6]},X0);
  s+=hud({id:o.id,mode:"Exterior"})}
 return s+"</svg>"};
})();
