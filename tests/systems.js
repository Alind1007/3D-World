async () => {
 const assert=(ok,msg)=>{if(!ok)throw Error(names[W]+' · '+msg)};
 const wait=()=>new Promise(r=>setTimeout(r,20));
 const toSite=i=>{
  const [_,x,z,y,verb,about,u,v,h]=destinations[W][i];
  camera.position.set(x,W<2?y:eyeHeight(x,z),z);
  camera.lookAt(u,h,v);camera.updateMatrixWorld()
 };
 const observe=(n=1)=>{for(let i=0;i<n;i++)fieldStep(.05)};
 const report={};
 playing=true;reset();sites[W]=destinations[W].concat(routes);
 fieldStep(.01);
 openFieldBook();assert(fieldBook.open&&pausedView(),'notebook did not pause');fieldBook.close();await wait();
 if(W===2){
  const fixture=snapshot();
  fixture.stamps[43]=3;fixture.treasures=[2,4];fixture.sites=[0,21];fixture.preferences.invert=true;
  importProgress(fixture);
  assert(stamps[43]===3&&trove.has(4)&&finds.has(21)&&$('#invert').checked,'save import');
  fixture.stamps[43]=0;importProgress(fixture);assert(stamps[43]===3,'save regressed');
  fixture.sites=[4];fixture.stamps[60]=90;
  let rejected=false;
  try{importProgress(fixture)}catch{rejected=true}
  assert(rejected&&!finds.has(4),'invalid backup changed data');
  keys.add('KeyC');finds.add(siteID(0));camera.position.set(3,3,-15);observe(42);keys.clear();
  const p=new V(6,2,5);moveBody(p,new V(0,0,-10),1/60);
  assert(p.z>.9,'boost passed through cabin')
 }else if(W===0){
  toSite(0);observe();toSite(1);observe(6);
  const sharks=scene.children.filter(m=>m.userData.state==='patrol');
  const observed=new Set();let largestStep=0;
  const previous=sharks.map(o=>o.position.clone());
  for(let tick=1;tick<=500;tick++){
   time=1.2+.08*tick;anim.forEach(f=>f(time));
   sharks.forEach((o,i)=>{
    observed.add(o.userData.state);
    largestStep=max(largestStep,previous[i].distanceTo(o.position));previous[i].copy(o.position)
   })
  }
  report.sharks={modes:[...observed],largestStep,count:sharks.length};
  assert(sharks.length===4&&observed.has('pursue')&&observed.has('recover')&&largestStep<.65,'shark continuity '+JSON.stringify(report.sharks));
  assert(scene.children.filter(o=>o.isInstancedMesh).length===8,'school batches');
 }else if(W===1){
  toSite(0);finds.add(siteID(0));observe(85)
 }else if(W===3){
  toSite(0);finds.add(siteID(1));camera.lookAt(36,8,-42);observe(42);
  const p=new V(71,.54,67);moveBody(p,new V(.1,0,0),.04);
  assert(swimming,'deep water support')
 }else if(W===4){
  finds.add(siteID(0));finds.add(siteID(1));camera.position.set(0,2,0);observe(7)
 }else if(W===5){
  const tiger=actors.get('river');
  assert(tiger&&actors.has('mother')&&actors.has('calf'),'missing actors');
  reset();yaw=-.55;pitch=-.11;camera.rotation.set(pitch,yaw,0,'YXZ');camera.updateMatrixWorld();
  const track=new Map(),states=new Set();let slide=0,height=0,count=0,muzzle=10;
  for(let i=0;i<=960;i++){
   const t=1.2+i/40;
   for(const name of ['river','mother','calf']){
    const actor=actors.get(name);
    actor.tick(t);
    const root=actor.root,k=root.scale.x;
    for(const leg of actor.rig.legs){
     if(!leg.loaded){track.delete(leg);continue}
     const o=leg.offset,local=new V(leg.x+o.x,o.y-(name==='river'?.002:.024),leg.z+o.z);
     const world=local.multiplyScalar(k).applyQuaternion(root.quaternion).add(root.position);
     if(track.has(leg))slide=max(slide,track.get(leg).distanceTo(world));
     track.set(leg,world);height=max(height,abs(world.y-surfaceY(world.x,world.z)));count++
    }
   }
   states.add(tiger.mode);
   if(tiger.drinking){
    const a=-.70*tiger.m.headDrop.value;
    muzzle=min(muzzle,abs(tiger.root.position.y+(1.02+1.274*sin(a)+.034*cos(a)-tiger.m.lower.value)*1.15));
    fieldStep(.025)
   }
  }
  report.contacts={count,slide,height,muzzle,states:[...states]};
  assert(count>4000&&slide<.0001&&height<.0001,'pad error '+JSON.stringify(report));
  assert(muzzle<.05&&studied(W),'missed river event '+JSON.stringify(report));
  $('#monsoon').value='0';updateWeather(.1);
  assert(uniforms.storm.value===0&&uniforms.wetness.value>0,'wetness decay');
  camera.position.copy(tiger.root.position);tiger.tick(26);
  assert(tiger.mode==='retreat','close approach')
 }else if(W===6){
  const p=camera.position;
  finds.add(siteID(0));p.set(0,2,-8);
  for(let i=0;i<190;i++)moveBody(p,new V(0,0,-.06),1/60);
  assert(insideChapel(p.x,p.z),'chapel blocked');
  camera.lookAt(0,2.6,-23.96);observe(42);
  const w=new V(1.75,2,-12);moveBody(w,new V(0,0,-9),.02);
  assert(w.z> -16,'chapel wall');
  parishApproved=true;setHaunt('full');
  for(let i=0;i<1400;i++)hauntStep(.05);
  assert(!encounters&&watchStart<0&&nightClock<2,'idle threat');
  setHaunt('quiet');assert(!hauntAllowed(),'quiet');
  playing=false;parishApproved=false;
  enter(true);assert(consent.open&&!playing,'direct entry missing consent');
  consent.close('cancel');await wait();
  openBoard();beginJob(1);assert(consent.open&&!campaign.active,'mission entry missing consent');
  consent.close('cancel');await wait();
  $('#journal').click();$('#printsGrid').children[18].click();
  assert(consent.open&&!playing,'journal entry missing consent');
  consent.close('cancel');await wait()
 }
 assert(studied(W),'field study incomplete · '+fieldText);
 playing=false;reset();
 return {ok:true,...report}
}
