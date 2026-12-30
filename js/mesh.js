/* Skin over bones: muscle volumes are merged into one smooth field, then turned into a surface (surface nets).
   Thin parts (horns, claws, fins, feathers, membranes, eyes) are built directly. */
window.PB=window.PB||{};
(function(){const Math=window.Math;
const NF=18,V=PB.V3,{add,sub,mul,cross,norm,lerp}=V;
/* vertex: pos3 normal3 ao1 mat4(horn,bare,plate,ivory) bones2 weight1 fur1 kind1 uv2 */
PB.VF=NF;
PB.primD=(p,x,y,z)=>{if(p.t===0){const bx=p.b[0]-p.a[0],by=p.b[1]-p.a[1],bz=p.b[2]-p.a[2],X=x-p.a[0],Y=y-p.a[1],Z=z-p.a[2];let t=(X*bx+Y*by+Z*bz)/(bx*bx+by*by+bz*bz||1e-9);t=t<0?0:t>1?1:t;return Math.hypot(X-bx*t,Y-by*t,Z-bz*t)-p.ra-(p.rb-p.ra)*t}let u=x-p.c[0],v=y-p.c[1],w=z-p.c[2];const R=p.rot;if(R)[u,v,w]=[R[0][0]*u+R[0][1]*v+R[0][2]*w,R[1][0]*u+R[1][1]*v+R[1][2]*w,R[2][0]*u+R[2][1]*v+R[2][2]*w];const q=Math.hypot(u/p.r[0],v/p.r[1],w/p.r[2]),g=Math.hypot(u/p.r[0]**2,v/p.r[1]**2,w/p.r[2]**2);return g<1e-6?-Math.min(...p.r):q*(q-1)/g};
const matv=m=>m===1?[1,0,0,0]:m===2?[0,1,0,0]:m===3?[0,0,1,0]:m===7?[0,0,0,1]:[0,0,0,0];
PB.mesh=function(rig,o={}){
 const cell0=o.cell||.024,P=rig.P,mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9],BX=[];
 P.forEach(p=>{let lo,hi;if(p.t===0){const r=Math.max(p.ra,p.rb);lo=[0,1,2].map(i=>Math.min(p.a[i],p.b[i])-r);hi=[0,1,2].map(i=>Math.max(p.a[i],p.b[i])+r)}else{const r=p.rot?[Math.max(...p.r),Math.max(...p.r),Math.max(...p.r)]:p.r;lo=sub(p.c,r);hi=add(p.c,r)}BX.push([lo,hi]);for(let i=0;i<3;i++){mn[i]=Math.min(mn[i],lo[i]);mx[i]=Math.max(mx[i],hi[i])}});
 const vol=(mx[0]-mn[0]+.2)*(mx[1]-mn[1]+.2)*(mx[2]-mn[2]+.2),h=Math.max(cell0,Math.cbrt(vol/(o.max||1.5e6))),pad=h*3;for(let i=0;i<3;i++){mn[i]-=pad;mx[i]+=pad}
 const nx=Math.ceil((mx[0]-mn[0])/h)+1,ny=Math.ceil((mx[1]-mn[1])/h)+1,nz=Math.ceil((mx[2]-mn[2])/h)+1,nxy=nx*ny,F=new Float32Array(nxy*nz).fill(1);
 P.forEach((p,pi)=>{const[lo,hi]=BX[pi],k=p.k,m=k+.09,i0=Math.max(0,Math.floor((lo[0]-m-mn[0])/h)),i1=Math.min(nx-1,Math.ceil((hi[0]+m-mn[0])/h)),j0=Math.max(0,Math.floor((lo[1]-m-mn[1])/h)),j1=Math.min(ny-1,Math.ceil((hi[1]+m-mn[1])/h)),k0=Math.max(0,Math.floor((lo[2]-m-mn[2])/h)),k1=Math.min(nz-1,Math.ceil((hi[2]+m-mn[2])/h));
  let ax,ay,az,bx,by,bz,bb,ra,dr,R,ir;if(p.t===0){[ax,ay,az]=p.a;bx=p.b[0]-ax;by=p.b[1]-ay;bz=p.b[2]-az;bb=1/(bx*bx+by*by+bz*bz||1e-9);ra=p.ra;dr=p.rb-p.ra}else{[ax,ay,az]=p.c;R=p.rot;ir=[1/p.r[0],1/p.r[1],1/p.r[2]]}
  for(let kk=k0;kk<=k1;kk++){const z=mn[2]+kk*h-az;for(let j=j0;j<=j1;j++){const y=mn[1]+j*h-ay;let id=i0+j*nx+kk*nxy;for(let i=i0;i<=i1;i++,id++){const x=mn[0]+i*h-ax;let d;
   if(p.t===0){let t=(x*bx+y*by+z*bz)*bb;t=t<0?0:t>1?1:t;const u=x-bx*t,v=y-by*t,w=z-bz*t;d=Math.sqrt(u*u+v*v+w*w)-ra-dr*t}
   else{let u=x,v=y,w=z;if(R){u=R[0][0]*x+R[0][1]*y+R[0][2]*z;v=R[1][0]*x+R[1][1]*y+R[1][2]*z;w=R[2][0]*x+R[2][1]*y+R[2][2]*z}u*=ir[0];v*=ir[1];w*=ir[2];const q=Math.sqrt(u*u+v*v+w*w);u*=ir[0];v*=ir[1];w*=ir[2];const g=Math.sqrt(u*u+v*v+w*w);d=g<1e-6?-Math.min(...p.r):q*(q-1)/g}
   if(p.sub){if(-d>F[id])F[id]=-d;continue}const a=F[id],e=k-Math.abs(a-d);F[id]=e>0?(a<d?a:d)-e*e/(4*k):(a<d?a:d)}}}});
 /* surface nets */
 const vi=new Int32Array(nxy*nz).fill(-1),pos=[],I=[];
 const off=[0,1,nx,nx+1,nxy,nxy+1,nxy+nx,nxy+nx+1],E=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]],cx=[0,1,0,1,0,1,0,1],cy=[0,0,1,1,0,0,1,1],cz=[0,0,0,0,1,1,1,1];
 for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){const id=i+j*nx+k*nxy;let mk=0;for(let c=0;c<8;c++)if(F[id+off[c]]<0)mk|=1<<c;if(mk===0||mk===255)continue;let sx=0,sy=0,sz=0,n=0;for(const[a,b]of E){if(((mk>>a)&1)===((mk>>b)&1))continue;const fa=F[id+off[a]],fb=F[id+off[b]],t=fa/(fa-fb);sx+=cx[a]+(cx[b]-cx[a])*t;sy+=cy[a]+(cy[b]-cy[a])*t;sz+=cz[a]+(cz[b]-cz[a])*t;n++}
  vi[id]=pos.length/3;pos.push(mn[0]+(i+sx/n)*h,mn[1]+(j+sy/n)*h,mn[2]+(k+sz/n)*h)}
 const quad=(a,b,c,d,f)=>{if(a<0||b<0||c<0||d<0)return;f?I.push(a,b,c,a,c,d):I.push(a,c,b,a,d,c)};
 for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const id=i+j*nx+k*nxy,s=F[id]<0;if(s!==F[id+1]<0)quad(vi[id-nx-nxy],vi[id-nxy],vi[id],vi[id-nx],s);if(s!==F[id+nx]<0)quad(vi[id-1-nxy],vi[id-1],vi[id],vi[id-nxy],s);if(s!==F[id+nxy]<0)quad(vi[id-1-nx],vi[id-nx],vi[id],vi[id-1],s)}
 const smp=(x,y,z)=>{const a=(x-mn[0])/h,b=(y-mn[1])/h,c=(z-mn[2])/h;if(a<0||b<0||c<0||a>=nx-1||b>=ny-1||c>=nz-1)return 1;const i=a|0,j=b|0,k=c|0,u=a-i,v=b-j,w=c-k,q=i+j*nx+k*nxy,L=(p0,p1,t)=>p0+(p1-p0)*t;return L(L(L(F[q],F[q+1],u),L(F[q+nx],F[q+nx+1],u),v),L(L(F[q+nxy],F[q+nxy+1],u),L(F[q+nxy+nx],F[q+nxy+nx+1],u),v),w)};
 /* seat each eye on the real skin surface, whatever the face is shaped like */
 rig.EY.forEach(e=>{if(e.comp||e.seat)return;let[x,y,z]=e.p;const d=norm(e.d),st=h*.3;let n=0;if(smp(x,y,z)<0)while(smp(x,y,z)<0&&n++<90){x+=d[0]*st;y+=d[1]*st;z+=d[2]*st}else while(smp(x,y,z)>=0&&n++<60){x-=d[0]*st;y-=d[1]*st;z-=d[2]*st}if(n<59||smp(x,y,z)>=0&&n<90){const k=e.r*(e.sink||.42);e.p=[x-d[0]*k,y-d[1]*k,z-d[2]*k]}e.seat=1});
 const nb=rig.B.length||1,bd=new Float32Array(nb),nv=pos.length/3,out=[];const mane=rig.B.mane;
 const prim=(p,x,y,z)=>{if(p.t===0){const bx=p.b[0]-p.a[0],by=p.b[1]-p.a[1],bz=p.b[2]-p.a[2],X=x-p.a[0],Y=y-p.a[1],Z=z-p.a[2];let t=(X*bx+Y*by+Z*bz)/(bx*bx+by*by+bz*bz||1e-9);t=t<0?0:t>1?1:t;return Math.hypot(X-bx*t,Y-by*t,Z-bz*t)-p.ra-(p.rb-p.ra)*t}let u=x-p.c[0],v=y-p.c[1],w=z-p.c[2];const R=p.rot;if(R)[u,v,w]=[R[0][0]*u+R[0][1]*v+R[0][2]*w,R[1][0]*u+R[1][1]*v+R[1][2]*w,R[2][0]*u+R[2][1]*v+R[2][2]*w];const q=Math.hypot(u/p.r[0],v/p.r[1],w/p.r[2]),g=Math.hypot(u/p.r[0]**2,v/p.r[1]**2,w/p.r[2]**2);return g<1e-6?-1:q*(q-1)/g};
 const VB=new Float32Array(nv*NF),hr=rig.B.headAt,hR=rig.B.headR||.2;
 for(let n=0;n<nv;n++){const x=pos[n*3],y=pos[n*3+1],z=pos[n*3+2];let e=h*.9,gx=smp(x+e,y,z)-smp(x-e,y,z),gy=smp(x,y+e,z)-smp(x,y-e,z),gz=smp(x,y,z+e)-smp(x,y,z-e);const gl=Math.hypot(gx,gy,gz)||1;gx/=gl;gy/=gl;gz/=gl;
  let ao=0;[.04,.09,.16].forEach((r,i)=>{const d=Math.min(r,smp(x+gx*r,y+gy*r,z+gz*r));ao+=(1-Math.max(0,d)/r)*[.45,.33,.22][i]});ao=1-ao*.92;if(!rig.float&&y<.3)ao*=1-.25*(1-y/.3)*Math.max(0,-gy+.3);
  bd.fill(9);let best=9,bm=0,cut=0;for(const p of P){const d=prim(p,x,y,z);if(p.sub){cut=Math.max(cut,1-Math.abs(d)/(h*1.6));continue}if(d<bd[p.bn])bd[p.bn]=d;if(d<best){best=d;bm=p.m}}let b0=0,b1=0;for(let i=1;i<nb;i++)if(bd[i]<bd[b0])b0=i;b1=b0?0:Math.min(1,nb-1);for(let i=0;i<nb;i++)if(i!==b0&&(b1===b0||bd[i]<bd[b1]))b1=i;const df=(bd[b1]-bd[b0])/.07,WW=df>4?1:1/(1+Math.exp(-df*2.2));let w=WW;
  let fur=1;const hd=hr?Math.hypot(x-hr[0],y-hr[1],z-hr[2])/hR:9;if(hd<2)fur=.28+.36*Math.max(0,hd-.9);if(!rig.float&&y<.32)fur*=.35+y*2;if(mane){const ba=sub(mane.b,mane.a),t=Math.max(-.1,Math.min(1.15,V.dot(sub([x,y,z],mane.a),ba)/V.dot(ba,ba))),q=V.len(sub([x,y,z],add(mane.a,mul(ba,t))));if(q<mane.r&&hd>.75)fur=Math.max(fur,Math.min(5.5,2.8*Math.max(1,.8/Math.max(.2,rig.look.shag)))*(1-q/mane.r*.5))}if(bm)fur=0;
  if(o.rigid)w=1;const M=cut>0?[0,cut,0,0]:matv(bm),q=n*NF;VB[q]=x;VB[q+1]=y;VB[q+2]=z;VB[q+3]=gx;VB[q+4]=gy;VB[q+5]=gz;VB[q+6]=ao;VB[q+7]=M[0];VB[q+8]=M[1];VB[q+9]=M[2];VB[q+10]=M[3];VB[q+11]=b0;VB[q+12]=b1;VB[q+13]=w;VB[q+14]=fur;VB[q+15]=0}
 const bodyI=I.length,vb=[],Ix=[];let vc=nv;const put=(p,n,ao,m,b0,b1,w,fur,kind,u,v)=>{vb.push(p[0],p[1],p[2],n[0],n[1],n[2],ao,m[0],m[1],m[2],m[3],b0,b1,w,fur,kind,u,v);return vc++};
 const tubeM=(p,r,bn,m,fl=1,kd=0)=>{const Q=[],Rr=[],n=p.length;for(let i=0;i<n-1;i++){const p0=p[i-1]||p[i],p1=p[i],p2=p[i+1],p3=p[i+2]||p2;for(let j=0;j<(n<3?1:4);j++){const t=j/(n<3?1:4),a=t*t,b=a*t;Q.push([0,1,2].map(k=>.5*(2*p1[k]+(p2[k]-p0[k])*t+(2*p0[k]-5*p1[k]+4*p2[k]-p3[k])*a+(3*p1[k]-p0[k]-3*p2[k]+p3[k])*b)));Rr.push(r[i]+(r[i+1]-r[i])*t)}}Q.push(p[n-1]);Rr.push(r[n-1]);const S=9,rows=[];let up=[0,0,1];Q.forEach((c,i)=>{const d=norm(sub(Q[Math.min(Q.length-1,i+1)],Q[Math.max(0,i-1)]));let a=cross(d,up);if(V.len(a)<.1)a=cross(d,[0,1,0]);a=norm(a);const b=norm(cross(a,d)),row=[];up=b;for(let s=0;s<S;s++){const t=s/S*Math.PI*2,nn=norm(add(mul(a,Math.cos(t)),mul(b,Math.sin(t))));row.push(put(add(c,mul(nn,Rr[i])),nn,i||kd?1:.75,m,bn,bn,1,0,kd,i/(Q.length-1),s/S))}rows.push(row)});for(let i=0;i<rows.length-1;i++)for(let s=0;s<S;s++){const a=rows[i][s],b=rows[i][(s+1)%S],c=rows[i+1][(s+1)%S],d=rows[i+1][s];Ix.push(a,b,c,a,c,d)}};
 rig.TB.forEach(t=>tubeM(t.p,t.r,t.bn,t.vm||matv(t.m),t.fl,t.kd||0));
 if(rig.look.quills&&nv){let sd=7;const rr=()=>(sd=(sd*16807)%2147483647)/2147483647;for(let c=0,g=0;c<230&&g<6000;g++){const n=(rr()*nv)|0,q=n*NF,kn=rig.B[VB[q+11]].k;if(VB[q+4]<.15||VB[q+7]+VB[q+8]+VB[q+9]>0||!/hip|chest|neck|tail|torso|snake|swim|sway/.test(kn))continue;const p=[VB[q],VB[q+1],VB[q+2]],d=norm(add([VB[q+3],VB[q+4],VB[q+5]],[-.9,.1,0])),L=.2+.16*rr();tubeM([p,add(p,mul(d,L*.5)),add(p,mul(d,L))],[.011,.012,.001],VB[q+11],[.35,0,0,.5]);c++}}
 const grid=(nu,nv2,fn)=>{const W=[];for(let i=0;i<=nu;i++){W[i]=[];for(let j=0;j<=nv2;j++)W[i][j]=fn(i/nu,j/nv2)}const id=[];for(let i=0;i<=nu;i++){id[i]=[];for(let j=0;j<=nv2;j++){const a=W[Math.min(nu,i+1)][j].p,b=W[Math.max(0,i-1)][j].p,c=W[i][Math.min(nv2,j+1)].p,d=W[i][Math.max(0,j-1)].p;let n=norm(cross(sub(a,b),sub(c,d)));const q=W[i][j];id[i][j]=put(q.p,n,1,q.m,q.b0,q.b1,q.w,q.f||0,q.k,i/nu,j/nv2)}}for(let i=0;i<nu;i++)for(let j=0;j<nv2;j++)Ix.push(id[i][j],id[i+1][j],id[i+1][j+1],id[i][j],id[i+1][j+1],id[i][j+1])};
 const prof={leaf:t=>Math.pow(Math.sin(Math.PI*Math.min(.98,.12+t*.86)),.8),ear:t=>Math.pow(Math.max(0,1-t),.8)*(1+1.1*t)*(.72+.28*Math.min(1,t*5)),round:t=>Math.sqrt(Math.max(0,1-Math.pow(Math.max(0,t*1.45-.45),2)))*(.7+.3*Math.min(1,t*4)),fin:t=>(1-t*.78)*Math.sqrt(Math.max(0,1-Math.pow(t,6)))*(.85+.15*Math.min(1,t*5)),blade:t=>(.45+.55*Math.min(1,t*5))*Math.sqrt(Math.max(0,1-Math.pow(t,8)))};
 rig.LF.forEach(l=>{const d=sub(l.b,l.a),dn=norm(d);let u=sub(l.u,mul(dn,V.dot(l.u,dn)));if(V.len(u)<.05)u=cross(dn,[0,1,0.1]);u=norm(u);const n=norm(cross(u,dn)),L=V.len(d),pf=prof[l.prof]||prof.leaf,sw=l.prof==="fin"?.5:0,k=l.m===5?5:l.m===6?6:l.m===8?8:l.inner?1:0,mm=l.m===6?[(l.th||0)%7/7,l.tone||0,0,0]:l.m===2?[0,1,0,0]:[0,0,0,0],lo=l.prof==="blade";grid(lo?6:9,lo?2:6,(a,b)=>{const v=(b-.5)*2,w=l.w*pf(a);let p=add(add(l.a,mul(d,a)),mul(u,v*w-sw*L*.55*a*a));p=add(p,mul(n,(l.cup||0)*w*(v*v-.4)+(l.prof==="round"||l.prof==="ear"?0:.03*L*Math.sin(a*3))));return{p,m:mm,b0:l.bn,b1:l.bn,w:1,f:k===0||k===1?.3:0,k}})});
 rig.GR.forEach(g=>grid(g.nu*2,g.nv*2,(u,v)=>{const[p,b0,b1,w]=g.fn(u,v);return{p,m:[0,0,0,0],b0,b1,w,f:0,k:5}}));
 rig.EY.forEach(e=>{const f=norm(e.d),s=norm(cross(f,[0,1,.01])),t=cross(s,f),A=12,Bn=16,id=[];for(let i=0;i<=A;i++){id[i]=[];for(let j=0;j<=Bn;j++){const a=i/A*Math.PI,b=j/Bn*Math.PI*2,n=add(mul(f,Math.cos(a)),mul(add(mul(s,Math.cos(b)),mul(t,Math.sin(b))),Math.sin(a)));id[i][j]=put(add(e.p,mul(n,e.r)),n,1,[Math.sin(a)*Math.cos(b),e.pupil||0,e.milk?1:0,e.comp?1:0],e.bn,e.bn,1,0,9,Math.cos(a),Math.sin(a)*Math.sin(b))}}for(let i=0;i<A;i++)for(let j=0;j<Bn;j++)Ix.push(id[i][j],id[i+1][j],id[i+1][j+1],id[i][j],id[i+1][j+1],id[i][j+1])});
 const all=new Float32Array(VB.length+vb.length);all.set(VB);all.set(vb,VB.length);const idx=new Uint32Array(I.length+Ix.length);idx.set(I);idx.set(Ix,I.length);
 const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(let i=0;i<all.length;i+=NF)for(let k=0;k<3;k++){if(all[i+k]<lo[k])lo[k]=all[i+k];if(all[i+k]>hi[k])hi[k]=all[i+k]}
 return{v:all,i:idx,bodyI,lo,hi,h}};
/* joint matrices, 3 rows of 4 per joint */
const mulM=(a,b)=>{const o=new Array(12);for(let r=0;r<3;r++){for(let c=0;c<3;c++)o[r*4+c]=a[r*4]*b[c]+a[r*4+1]*b[4+c]+a[r*4+2]*b[8+c];o[r*4+3]=a[r*4]*b[3]+a[r*4+1]*b[7]+a[r*4+2]*b[11]+a[r*4+3]}return o};
const rotP=(p,x,y,z,ty=0,sc=1)=>{const cx=Math.cos(x),sx=Math.sin(x),cy=Math.cos(y),sy=Math.sin(y),cz=Math.cos(z),sz=Math.sin(z),R=[cy*cz,cz*sx*sy-cx*sz,cx*cz*sy+sx*sz,cy*sz,cx*cz+sx*sy*sz,-cz*sx+cx*sy*sz,-sy,cy*sx,cx*cy].map(v=>v*sc);return[R[0],R[1],R[2],p[0]-R[0]*p[0]-R[1]*p[1]-R[2]*p[2],R[3],R[4],R[5],p[1]-R[3]*p[0]-R[4]*p[1]-R[5]*p[2]+ty,R[6],R[7],R[8],p[2]-R[6]*p[0]-R[7]*p[1]-R[8]*p[2]]};
PB.xf=(m,p)=>[m[0]*p[0]+m[1]*p[1]+m[2]*p[2]+m[3],m[4]*p[0]+m[5]*p[1]+m[6]*p[2]+m[7],m[8]*p[0]+m[9]*p[1]+m[10]*p[2]+m[11]];
PB.pose=(rig,t,w,ph)=>{const S=Math.sin,M=[];rig.B.forEach((b,i)=>{let x=0,y=0,z=0,ty=0,sc=1;const a=ph+b.ph;switch(b.k){
 case"root":ty=rig.float?.035*S(t*1.1)-(rig.flying?.05*S(t*3.2-1.2):0):-.012*w*Math.abs(S(ph))+.004*S(t*1.6);break;
 case"chest":case"mantle":sc=1+.009*S(t*1.7);break;case"abd":sc=1+.013*S(t*2.1);break;
 case"leg":if(b.sp)y=-.42*w*S(a)*(Math.sign(b.p[2])||1);else z=(b.up?.42:.33)*w*S(a);break;
 case"shin":z=-(b.up?.75:.55)*w*Math.max(0,Math.cos(a))*(b.sp?.3:1);break;case"foot":z=(b.up?.3:.35)*w*Math.max(0,Math.cos(a+.4))*(b.sp?.3:1);break;
 case"arm":z=.3*w*S(a)+.03*S(t*.9+b.ph);x=-b.s*.05;break;case"fore":z=.18+.16*w*(1+S(a))*.5+.03*S(t*.8);break;
 case"neck":z=.025*S(t*.8+b.ph)+.03*w*S(ph*2+b.ph);y=.07*S(t*.33+b.ph*.5);break;case"torso":z=.02*S(t*.8);y=.04*S(t*.4);break;
 case"head":y=.16*S(t*.47)*S(t*.21+1);z=.05*S(t*.6+1);break;case"jaw":z=-.03-(b.open||0)*(.55+.45*S(t*.5))-.05*Math.max(0,S(t*.55))**6;break;
 case"tail":y=(.1+.05*w)*S(t*1.2-b.ph);z=.03*S(t*.7-b.ph);break;case"ear":{const e=S(t*.9+b.ph*2.1);z=.05*S(t*.7+b.ph)+(e>.93?(e-.93)*3:0);break}
 case"trunk":z=.09*S(t*.9-b.ph);y=.08*S(t*.7-b.ph);break;case"ant":y=.14*S(t*1.7+b.ph);z=.1*S(t*1.3+b.ph);break;
 case"wing":x=rig.flying?-b.s*(.1+.42*S(t*3.2)):-b.s*.05*S(t*.9);break;case"wingtip":x=rig.flying?-b.s*.34*S(t*3.2-.9):-b.s*.03*S(t*.9-.6);break;
 case"swim":{const q=.085*S(t*2.2-b.ph*1.25)*(.5+b.ph*.35);if(b.vert)z=q;else y=q;break}case"flip":x=-b.s*.14*S(t*1.1);break;
 case"arm8":z=.07*S(t*.9+b.ph);x=.07*S(t*.8+b.ph*1.7);break;case"bug":y=.24*w*S(a)*b.s;x=-b.s*.16*w*Math.max(0,Math.cos(a));break;
 case"claw":y=b.s*.07*S(t*.7+b.ph);break;case"pinch":y=-b.s*.12*Math.max(0,S(t*1.3+b.s));break;case"buzz":x=-b.s*.08*S(t*2+b.ph);break;
 case"snake":case"coil":break;case"sway":z=.04*S(t*.8+b.ph);x=.03*S(t*.63+b.ph);break;case"tent":z=.13*S(t*1.1+b.ph*.7);x=.13*S(t*.9+b.ph*1.3);break}
 const L=rotP(b.p,x,y,z,ty,sc);M[i]=b.par>=0?mulM(M[b.par],L):L});return M};
})();
