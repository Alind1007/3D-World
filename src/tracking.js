// Procedural control rig for the supplied meshes. Coordinates are in each animal's bind pose.
// Each pad has its own support anchor. Bend and body motion never drive a loaded pad.
const actors=new Map();
function resetActors(){actors.clear()}
const channels=()=>Array.from({length:4},()=>new T.Vector4());
function rigWalker(root,m,cat,k){
 const pads=m.pads.value,bends=m.bends.value;
 // Local order: rear -Z, rear +Z, front -Z, front +Z.
 const refs=cat?[[-.587,-.258],[-.587,.255],[.745,-.258],[.745,.255]]:
  [[-.986,-.5398],[-.974,.5124],[.9452,-.5326],[.9452,.5124]];
 const legs=refs.map(([x,z],i)=>({x,z,phase:[0,.5,.26,.76][i],anchor:new V(),toe:new V(),
  offset:pads[i],slope:m.solePlane.value[i],slopeDirty:true,lastSwing:false,loaded:false,ready:false,angle:0}));
 let cycle=0;
 function solve(distance,turn,moving,dt){
  const rot=root.rotation.y,c=cos(rot),s=sin(rot),base=root.position;
  cycle+=(distance+abs(turn)*k*(cat?.76:1.08))/(k*(cat?.98:1.48));
  const center=surfaceY(base.x,base.z);
  let average=0;
  for(const leg of legs){
   const x=base.x+k*(c*leg.x+s*leg.z),z=base.z+k*(-s*leg.x+c*leg.z);
   const ph=(cycle+leg.phase)%1;
   const swing=ph>.59&&moving;
   if(!leg.ready||leg.lastSwing&&!swing){
    if(!leg.ready)leg.anchor.set(x,0,z);
    else leg.anchor.copy(leg.toe);
    leg.anchor.y=surfaceY(leg.anchor.x,leg.anchor.z);
    leg.angle=rot;leg.ready=true;leg.slopeDirty=true
   }
   leg.lastSwing=swing;
   if(swing){
    const f=(ph-.59)/.41,u=f*f*(3-2*f);
    const reach=min(k*(cat?.24:.32),distance/max(.001,dt)*.34);
    const X=leg.anchor.x+(x+c*reach-leg.anchor.x)*u;
    const Z=leg.anchor.z+(z-s*reach-leg.anchor.z)*u;
    leg.toe.set(X,surfaceY(X,Z)+k*(cat?.15:.18)*sin(PI*f),Z);
    leg.angle+=Math.atan2(sin(rot-leg.angle),cos(rot-leg.angle))*u
   }else leg.toe.copy(leg.anchor);
   // Fit the support plane in the planted foot's axes, so turning the torso cannot
   // drag the inside toes. Hold that plane until lift-off. Sample in world metres.
   if(swing||leg.slopeDirty){
    const r=k*(cat?.115:.19);
    const u=cos(leg.angle)*r,w=sin(leg.angle)*r;
    const X=leg.toe.x,Z=leg.toe.z;
    const dx=(surfaceY(X+u,Z-w)-surfaceY(X-u,Z+w))/(2*r);
    const dz=(surfaceY(X+w,Z+u)-surfaceY(X-w,Z-u))/(2*r);
    leg.slope.set(clamp(dx,-.84,.84),clamp(dz,-.84,.84),0,0);
    leg.slopeDirty=false
   }
   leg.loaded=!swing;
   average+=leg.toe.y*.25
  }
  const body=center+clamp(average-center,-.16*k,.16*k);
  base.y=body;
  for(let i=0;i<4;i++){
   const leg=legs[i],dx=(leg.toe.x-base.x)/k,dz=(leg.toe.z-base.z)/k;
   const x=dx*c-dz*s-leg.x,z=dx*s+dz*c-leg.z;
   const y=(leg.toe.y-body)/k+(cat?.002:.024);
   pads[i].set(x,y,z,leg.angle-rot);
   // Two equal-length links with opposite fore and rear pole directions.
   const h=cat?.76:1.46,link=h*.535;
   const bend=sqrt(max(0,link*link-.25*(x*x+(h-y)**2+z*z)));
   const rest=sqrt(link*link-h*h*.25);
   bends[i].set(.5*x+(i<2?1:-1)*clamp(bend-rest,-.14,.18),y*.5,z*.5,0)
  }
  m.gait.value=cycle*TAU
 }
 return {solve,legs}
}
function makeWalker(x,z,k,phase,cat,visit,root,m){
 const river=cat&&x===6.25,calf=k<.7;
 const id=river?'river':visit===2?'clearing':calf?'calf':visit===0?'mother':'roamer-'+x+'-'+z;
 const rig=rigWalker(root,m,cat,k);
 const actor={id,root,rig,mode:'walk',m};
 actors.set(id,actor);
 let state=(Math.round((phase+90)*34511)>>>0);
 const random=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
 let last=0,wait=0,v=0,call=-100,rethink=0,stopAt=0,drink=0;
 const p=root.position,goal=new V();
 p.set(x,surfaceY(x,z),z);root.rotation.y=river?PI:phase;
 function aim(a,b,mode){
  goal.set(a,0,b);actor.mode=mode;wait=0;stopAt=last+12
 }
 function roam(){
  for(let n=0;n<9;n++){
   const angle=random()*TAU,r=1.6+random()*3.8;
   const X=x+cos(angle)*r,Z=z+sin(angle)*r;
   if(surfaceY(X,Z)>-.06&&!solidAt(X,Z)&&hypot(p.x-X,p.z-Z)>1){
    aim(X,Z,'walk');return
   }
  }
  aim(x,z,'return')
 }
 if(river){p.x=8.7;aim(5.44,.1,'approach')}else roam();
 function tick(t){
  const dt=clamp(t-last,0,.085);last=t;
  const player=camera.position,dist=hypot(p.x-player.x,p.z-player.z);
  root.visible=dist<(root.visible?44:40);
  if(!dt&&t>0&&rig.legs[0].ready)return;
  if(visit>=0&&actionTime[visit]>call&&t-actionTime[visit]<8){
   call=actionTime[visit];aim(x+(calf?-1:0),z+(cat?3.7:2.4),'answer')
  }
  if(t>=rethink){
   rethink=t+.22;
   if(playing&&dist<(cat?3.4:2.4)&&actor.mode!=='retreat'){
    const a=Math.atan2(p.z-player.z,p.x-player.x);
    aim(x+4*cos(a),z+4*sin(a),'retreat')
   }else if(calf&&actors.has('mother')&&p.distanceTo(actors.get('mother').root.position)>3.4){
    const mom=actors.get('mother').root;
    aim(mom.position.x-2.55*cos(mom.rotation.y),mom.position.z+2.55*sin(mom.rotation.y),'follow')
   }else if(wait>0&&t>=wait){
    if(river&&actor.mode!=='drink'&&random()<.58)aim(5.44,.1,'approach');
    else roam()
   }else if(!wait&&t>stopAt)roam()
  }
  const dx=goal.x-p.x,dz=goal.z-p.z,d=hypot(dx,dz);
  if(d<.17&&!wait){
   const atWater=actor.mode==='approach';
   actor.mode=atWater?'drink':random()>.55?'rest':'listen';
   wait=t+(atWater?6:2+random()*4)
  }
  const heading=actor.mode==='drink'?PI:wait?root.rotation.y:Math.atan2(-dz,dx);
  const error=Math.atan2(sin(heading-root.rotation.y),cos(heading-root.rotation.y));
  const turn=clamp(error,-dt*(cat?1.3:.76),dt*(cat?1.3:.76));
  root.rotation.y+=turn;
  const desired=wait?0:min(d*1.75,(cat?.87:.57)*(actor.mode==='retreat'?1.8:1))*max(0,cos(error));
  v+=(desired-v)*(1-exp(-dt*6));
  if(v<.01)v=0;
  const step=v*dt,X=p.x+cos(root.rotation.y)*step,Z=p.z-sin(root.rotation.y)*step;
  let moved=0;
  if(step>0){
   const blocked=solidAt(X,Z)||surfaceY(X,Z)<-.18||abs(surfaceY(X,Z)-surfaceY(p.x,p.z))>step*1.1+.015;
   if(!blocked){p.x=X;p.z=Z;moved=step}
   else {v=0;roam()}
  }
  // Keep the route live while out of sight. Reacquire support on re-entry.
  if(!root.visible){for(const leg of rig.legs)leg.ready=false;return}
  rig.solve(moved,turn,moved>.00005||abs(turn)>.0001,dt);
  m.stride.value=clamp(v);
  drink+=((actor.mode==='drink'?1:0)-drink)*(1-exp(-dt*2.4));
  m.headDrop.value=drink;
  if(river&&!actor.drinking&&drink>.82&&dist<14&&freeRoam()&&$('#subtitles').checked)say('Lapping water across the river',2);
  actor.drinking=drink>.82;
  // Match the nose marker in the animated mesh to the water plane at the end of the bow.
  const angle=-.70*drink;
  const reach=(.12+1.274*cos(angle)-.034*sin(angle))*k;
  m.lower.value=drink*clamp(1.02+1.274*sin(-.70)+.034*cos(.70)+(p.y-.027)/k,.18,.8);
  if(river&&actor.drinking)uniforms.muzzle.value.set(p.x+cos(root.rotation.y)*reach,p.z-sin(root.rotation.y)*reach,drink)
 }
 actor.returnToBank=()=>aim(5.44,.1,'approach');
 actor.tick=tick;return tick
}
