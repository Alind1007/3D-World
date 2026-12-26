// Shared support and collision queries. Travel intent may come from Guide or a person.
let fallSpeed=0,stalled=0,swimming=false;
function insideChapel(x,z){return W===6&&abs(x)<5.1&&z< -15.45&&z> -24.2}
function chapelWall(x,z){
 if(W!==6)return false;
 const a=abs(x);
 return a<5.78&&(
  (a>4.93&&z> -24.85&&z< -15.2)||
  abs(z+24.36)<.44||(a>1.13&&abs(z+15.65)<.49)||
  (a>1.12&&a<2&&z< -15.4&&z> -17.35)||
  (a>1.42&&a<4.6&&z> -23.05&&z< -17.6))
}
function solidAt(x,z){
 return chapelWall(x,z)||trunks.some(([a,b,r])=>(x-a)**2+(z-b)**2<r*r)
}
function deckY(x,z){
 if(onBoardwalk(x,z))return .675;
 if(W===2&&abs(z+15)<1.48&&abs(x-3)<6)return 1.31;
 if(W===3&&abs(z+11)<1.19&&x>7.9&&x<25.15)return 1;
 if(insideChapel(x,z))return 1.18;
 if(W===6&&abs(x)<2.5&&z< -12&&z>=-15.46)return 1.18*clamp((-12-z)/3.45);
 return -Infinity
}
function eyeHeight(x,z){
 const h=surfaceY(x,z),deck=deckY(x,z);
 if(W===3||W===5)return max(h+1.74,deck+1.74,.54);
 return max(0,h,deck)+1.74
}
const previousPosition=new V(),travelDelta=new V();
function moveBody(p,delta,dt){
 // Subdivide fast boosts so a single input cannot skip a narrow barrier.
 const steps=max(1,Math.ceil(delta.length()/.14));
 for(let i=0;i<steps;i++){
  const ox=p.x,oy=p.y,oz=p.z;
  p.addScaledVector(delta,1/steps);
  resolveBody(p,ox,oy,oz);
 }
 if(W<2)return;
 const h=eyeHeight(p.x,p.z);
 swimming=(W===3||W===5)&&deckY(p.x,p.z)<0&&h<(swimming?.95:.7);
 if(h<p.y-.22){
  fallSpeed=max(-13,fallSpeed-9.81*dt);p.y=max(h,p.y+fallSpeed*dt)
 }else{
  fallSpeed=0;p.y+=clamp((h-p.y)*(1-Math.exp(-16*dt)),-6*dt,9*dt)
 }
}
function resolveBody(p,ox,oy,oz){
 if(W===4){
 let open=x=>abs(x-40*Math.round(x/40))<7.2;
 if(!open(p.x)&&!open(p.z)){if(open(ox))p.x=ox;else p.z=oz}
 }
 let limit=reach[W];
 p.x=clamp(p.x,-limit,W===4?88:limit);p.z=clamp(p.z,-limit-(W===1?80:0),limit);
 for(let [x,y,z,a,b,c] of rocks){
 let u=(p.x-x)/(a+.26),v=(p.y-y)/(b+.26),w=(p.z-z)/(c+.26),r=hypot(u,v,w);
 if(r<1&&r>.0001){p.x=x+u*(a+.26)/r;p.y=y+v*(b+.26)/r;p.z=z+w*(c+.26)/r}
 }
 if(W===0)tunnelBarrier(p,ox,oy,oz);
 if(W===0)p.y=clamp(p.y,surfaceY(p.x,p.z)+.66,11);
 if(W===1)p.y=clamp(p.y,-180,180);
 for(let [x,z,r] of trunks){
 let dx=p.x-x,dz=p.z-z,d2=dx*dx+dz*dz;
 if(d2<r*r&&d2>0){let a=r/sqrt(d2);p.x=x+dx*a;p.z=z+dz*a}
 }
 if(W===3&&hypot(p.x-36,p.z+42)<2.62){p.x=ox;p.z=oz}
 if(W===2&&abs(p.x-6)<3.46&&abs(p.z+2)<2.95){if(abs(ox-6)>=3.46)p.x=ox;else p.z=oz}
 if(chapelWall(p.x,p.z)){
  if(!chapelWall(ox,p.z))p.x=ox;
  else if(!chapelWall(p.x,oz))p.z=oz;
  else {p.x=ox;p.z=oz}
 }
}
