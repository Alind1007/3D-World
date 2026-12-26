// Optional field studies run alongside free exploration. Stable IDs are independent of mission positions.
const fieldBook=$('#fieldBook'),studyKey='meridian-field-1';
const studies=[
 ['soundings','Two depths','Swim down to Pearl Grotto or Violet Hollow, then rise to the wreck. The two echoes locate a whale pair.','Humpbacks return during free dives.'],
 ['formation','In formation','Power the array at Helios laboratory. Hold the station in view for four seconds without thrust.','Blue approach lights guide the way to Helios.'],
 ['warm-path','The warm path','Light the cabin fire. Carry its ember onto Frost bridge and shield it for two seconds.','An extra brazier warms the bridge during The Long Night.'],
 ['bearing','The keeper’s bearing','Start the lighthouse, then return to Lagoon jetty. Look north-east at the lighthouse for two seconds.','Marker buoys now illuminate the channel.'],
 ['night-line','The last tram','Power the arcade and the Skywheel, then stand at the interchange where the two main streets meet.','The elevated tram runs between the interchange and the pier.'],
 ['river','A photograph earned','Observe the river tiger from across the water. Save a photo while it drinks, or watch it drink for two seconds.','A trail camera marks the bank. Return to the notebook to see your photo.'],
 ['pane','The missing name','Light the chapel windows. Walk up the central aisle and look at the cross behind the altar.','The missing amber pane and the keeper’s name have been restored.']
];
let studiesDone=new Set(),fieldTime=0,deepSignal=false,studyWorld=-1,fieldText='',fieldPhoto='';
try{
 const saved=JSON.parse(localStorage.getItem(studyKey));
 if(Array.isArray(saved))studiesDone=new Set(saved.filter(k=>studies.some(s=>s[0]===k)));
 const img=localStorage.getItem('meridian-river-photo');
 if(img?.startsWith('data:image/jpeg;base64,'))fieldPhoto=img
}catch{}
function freeRoam(){return playing&&!campaign.active&&!quest.on&&!dive.on}
const studied=i=>studiesDone.has(studies[i][0]);
function earnStudy(w){
 if(studied(w))return;
 studiesDone.add(studies[w][0]);saveValue(studyKey,JSON.stringify([...studiesDone]));
 if(W===w){
  reflectionDirty=true;fieldTime=0;
  announce('✓ '+studies[w][1]+' · '+studies[w][3]);
  if(w===0)snd.call()
 }
}
function aimScore(x,y,z){
 return camera.getWorldDirection(new V()).dot(new V(x,y,z).sub(camera.position).normalize())
}
function riverInFrame(){
 const animal=actors.get('river');
 if(W!==5||!animal?.root.visible||!animal.drinking)return false;
 const a=animal.root.position.clone();a.y+=.72;
 const p=camera.position,range=a.distanceTo(p);
 if(range<3.35||range>19)return false;
 const focus=a.clone().project(camera);
 if(abs(focus.z)>=1||abs(focus.x)>.77||abs(focus.y)>.78)return false;
 // Reject blocked lines of sight on the terrain and against the trunk colliders.
 for(let i=1;i<20;i++){
  const q=p.clone().lerp(a,i/20);
  if(surfaceY(q.x,q.z)>q.y||solidAt(q.x,q.z))return false
 }
 return true
}
function nextFieldStop(){
 return [deepSignal?1:0,0,found(0)?1:0,found(1)?0:1,!found(0)?0:!found(1)?1:-1,-1,0][W]
}
function fieldStep(dt){
 const enabled=freeRoam();
 document.body.classList.toggle('fieldwork',enabled);
 if(!enabled||!dt)return;
 const p=camera.position;
 if(studyWorld!==W){studyWorld=W;fieldTime=0;deepSignal=false;fieldText=''}
 if(studied(W)){
  $('#field').classList.add('done');return
 }
 $('#field').classList.remove('done');
 let observe=false,need=2;
 const near=i=>targetDistance(i)<range();
 const still=abs(speed)+abs(steer)+abs(lift)<.23&&!pilot;
 switch(W){
  case 0:
   if(!deepSignal&&(near(0)||near(2))&&p.y<-.8){
    deepSignal=true;snd.sonar();announce('Deep echo recorded · Return to Driftwood wreck')
   }
   observe=deepSignal&&near(1)&&p.y>1.4;need=.25;
   fieldText=deepSignal?'Rise to Driftwood wreck':'Dive below the western or eastern tunnel entrance';break;
  case 1:
   observe=found(0)&&near(0)&&still&&aimScore(-15,-1,-23)>.91;need=4;
   fieldText=found(0)?'Face the solar array and stop thrusting':'Power Helios laboratory';break;
  case 2:
   observe=found(0)&&abs(p.z+15)<1.55&&abs(p.x-3)<6&&(keys.has('KeyC')||shieldHeld||touchy||$('#assist').checked);
   fieldText=found(0)?'Step onto the bridge and '+(touchy||$('#assist').checked?'wait':'hold C'):'Light Hearth cabin';break;
  case 3:
   observe=found(1)&&near(0)&&aimScore(36,8,-42)>.955;
   fieldText=found(1)?'From the jetty face the lighthouse · NNE':'Switch on North light';break;
  case 4:
   observe=found(0)&&found(1)&&hypot(p.x,p.z)<6;need=.3;
   fieldText=!found(0)?'Remix the neon at Midnight arcade':!found(1)?'Start the Skywheel':'Stand beneath the rail at the central junction · 0, 0';break;
  case 5:
   observe=riverInFrame();
   fieldText=observe?'Keep watching or take a photograph':'Watch the far bank from the starting path · face north-east';break;
  case 6:
   observe=found(0)&&insideChapel(p.x,p.z)&&p.z< -17&&aimScore(0,2.6,-23.96)>.84;
   fieldText=found(0)?'Walk between the pews and look at the altar':'Light the chapel windows';break
 }
 fieldTime=observe?fieldTime+dt:0;
 const f=clamp(fieldTime/need);
 $('#field').style.setProperty('--progress',Math.round(f*100)+'%');
 if(f===1)earnStudy(W)
}
function openFieldBook(){
 if(!freeRoam()||pausedView()||atlas.open||guide.open)return;
 stop();release();
 const [,title,task,reward]=studies[W];
 $('#fieldHeading').textContent=title;
 $('#studyCount').textContent=names[W]+' · '+studiesDone.size+' of 7';
 $('#studyTask').textContent=task;
 $('#studyNow').textContent=studied(W)?'✓ '+reward:fieldText;
 $('#fieldImage').hidden=W!==5||!fieldPhoto;
 if(fieldPhoto)$('#fieldImage').src=fieldPhoto;
 $('#studyList').replaceChildren();
 studies.forEach(([id,label],i)=>{
  const row=document.createElement('article');
  row.textContent=(studiesDone.has(id)?'✓  ':'○  ')+label;
  const small=document.createElement('small');small.textContent=names[i];row.append(small);
  $('#studyList').append(row)
 });
 const j=nextFieldStop();
 $('#studyGo').hidden=studied(W);
 $('#studyGo').textContent=j>=0?'Guide to '+destinations[W][j][0]:W===5?'Watch the river':'Guide to the interchange';
 fieldBook.showModal()
}
$('#field').onclick=openFieldBook;
$('#studyClose').onclick=()=>fieldBook.close();
fieldBook.onclose=()=>{document.activeElement?.blur();wake();grab()};
$('#studyGo').onclick=()=>{
 fieldBook.close();
 const index=nextFieldStop();
 if(index>=0){
  setDestination(index);startGuide()
 }else if(W===5){
  reset();yaw=-.55;pitch=-.11;camera.rotation.set(pitch,yaw,0,'YXZ');
  actors.get('river')?.returnToBank();announce('Stay here · Watch for a drink across the river')
 }else if(W===4){
  // Reuse normal street routing to the central junction.
  setDestination(0);
  trail=findPath(["Interchange",0,0,0]);pilot=!!trail.length
 }
};
function buildStudyRewards(){
 const done=()=>studied(W);
 if(W===1){
  for(let j=0;j<6;j++)for(const s of [-1,1])halo(-12+s*2,0,-16-j,2,0x44dfff,()=>done()?.5+.4*sin(2*time-j):0)
 }
 if(W===2){
  const y=1.44;
  for(let j=0;j<8;j++)ball(5+.39*cos(j*PI/4),y,-16+.39*sin(j*PI/4),.22,.18,.22,0x635d54,2,7);
  ball(5,y+.23,-16,.32,.24,.32,0xff9233,21);
  const bowl=flush();anim.push(()=>bowl.visible=done());
  halo(5,y+.47,-16,4.8,0xff8633,()=>done()?.78+.16*sin(time*12):0)
 }
 if(W===3){
  for(let j=0;j<6;j++){
   const x=23+1.7*j,z=-13-j*2.35;
   ball(x,.17,z,.24,.32,.24,0xbd4731,0,8);ball(x,.48,z,.12,.17,.12,0xffc349,21,8);
   halo(x,.52,z,2,0xffb943,()=>done()?.63+.21*sin(j+time):0)
  }
  const line=flush();anim.push(t=>{line.visible=done();line.position.y=.08*sin(t*1.5)})
 }
 if(W===4){
  for(const s of [-1,1])box(40,7.2,s*.84,92,.19,.15,0x677884);
  for(let x=0;x<=80;x+=20)box(x,3.6,4.9,.35,7.2,.35,0x697687);
  for(let x=0;x<=80;x+=20)box(x,7.08,2, .4,.27,6.4,0x697687);
  flush();
  box(0,1.47,0,10.2,2.65,2.53,0x214355);
  box(0,2.94,0,10.38,.28,2.7,0x99d6e3);
  for(const s of [-1,1]){
   box(0,.76,s*1.28,10,.11,.075,0x55fff7,13);
   for(let i=-3;i<=3;i++)box(i*1.36,1.84,s*1.28,1.16,1.34,.08,i%2?0xffdca7:0xffaf77,13);
   for(const a of [-1,1])box(5.12*a,.68,.86*s,.09,.27,.3,0xffcc81,13)
  }
  const tram=flush();
  anim.push(t=>{tram.visible=done();tram.position.set(40-40*cos(t*.18),7.32,0)})
 }
 if(W===5){
  const h=surfaceY(1.3,5);
  box(1.3,h+.65,5,.065,1.4,.065,0x62473a,3);
  box(1.3,h+1.4,5,.23,.21,.15,0x354741);
  ball(1.32,h+1.46,5.08,.017,.017,.017,0xaaffa4,21,6);
  const cam=flush();anim.push(()=>cam.visible=done())
 }
 if(W===6){
  for(let j=0;j<18;j++){
   const a=j*TAU/18;
   ball(1.09*cos(a),4.64+1.09*sin(a),-24.06,.17,.17,.045,j%2?0xf9b658:0x6ab8df,36,10)
  }
  const pane=flush();anim.push(()=>pane.visible=done());
  halo(0,4.64,-23.8,6,0xffbe68,()=>done()?.73:0);
  const label=document.createElement('canvas');label.width=512;label.height=96;
  const ctx=label.getContext('2d');ctx.fillStyle='#432c1b';ctx.fillRect(0,0,512,96);
  ctx.textAlign='center';ctx.font='38px Georgia';ctx.fillStyle='#ffde99';ctx.fillText('Elin · Keeper of the Bell',256,60);
  const sign=add(new T.PlaneGeometry(2.85,.54),new T.MeshBasicMaterial({map:new T.CanvasTexture(label)}));
  sign.position.set(0,1.66,-23.76);anim.push(()=>sign.visible=done())
 }
}
