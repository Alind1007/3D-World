let playing=false,auto=false,turnX=0,turnY=0,steer=0,lift=0,busy=false,zoom=0;
function calm(){
 aimX=aimY=turnX=turnY=0
}
function stop(){
 pilot=false;settling=fallSpeed=stalled=0;shieldHeld=swimming=false;clearContact();
 calm();travelDelta.set(0,0,0);keys.clear();pointers.clear();speed=steer=lift=0;auto=false;$('#status').textContent='';
}
function move(dt){
 let p=camera.position;
 if(!playing||guide.open||atlas.open||results.open||quest.cut||pausedView()){camera.rotation.set(pitch,yaw,0,'YXZ');return}
 if(pilot||settling>0){guideStep(dt);return}
 let down=k=>Number(keys.has(k));
 const mix=(a,b,h)=>a+(b-a)*(1-Math.exp(-dt*h));
 const curve=x=>Math.sign(x)*pow(clamp((abs(x)-.092)/.908),1.6);
 let sensitivity=Number($('#sense').value)/100;
 let dx=down('ArrowRight')-down('ArrowLeft'),dy=down('ArrowUp')-down('ArrowDown');
 turnX=mix(turnX,dx?dx*.91:curve(aimX)*1.21*sensitivity,dx||abs(aimX)>.09?5.4:10);
 turnY=mix(turnY,dy?dy*.68:curve(aimY)*.81*sensitivity,dy||abs(aimY)>.09?5.4:10);
 yaw-=dt*turnX;pitch=clamp(pitch+dt*turnY,-1.48,1.48);
 camera.rotation.set(pitch,yaw,0,'YXZ');
 let forward=down('KeyW')-down('KeyS'),side=down('KeyD')-down('KeyA'),up=W<2?clamp(down('KeyE')-down('KeyQ')+verticalIntent(),-1,1):0;
 if(!forward&&(auto||pointers.size))forward=1;
 if(stick){forward=-stick.y;side=stick.x}
 const moving=forward||side||up,boost=moving&&(down('ShiftLeft')||down('ShiftRight')||boostHeld||pointers.size>1);
 zoom=mix(zoom,boost?1:0,4);
 let fov=63+($('#calm').checked?0:zoom*4);
 if(abs(camera.fov-fov)>.005){camera.fov=fov;camera.updateProjectionMatrix()}
 let status=boost?'⇧  Boost':auto?'Auto-glide  ·  Space to stop':'';
 if($('#status').textContent!==status)$('#status').textContent=status;
 const pace=[3.6,13,3.55,3.9,8.2,3.95,3.8][W]*(quest.on?quest.pace:1)*(boost?2.65:1)/max(1,hypot(forward,side,up));
 speed=mix(speed,pace*forward,forward?6:10);steer=mix(steer,pace*side,side?7:10);lift=mix(lift,pace*up,9);
 let q=camera.getWorldDirection(new V());
 if(W>1){q.y=0;q.normalize()}
 travelDelta.copy(q).multiplyScalar(dt*speed);
 travelDelta.x+=cos(yaw)*steer*dt;travelDelta.z-=sin(yaw)*steer*dt;
 travelDelta.y+=lift*dt;
 if(swimming)travelDelta.multiplyScalar(.56);
 moveBody(p,travelDelta,dt);
}
function render(ms){
 if(document.hidden||busy||lost){prev=0;requestAnimationFrame(render);return}
 const frozen=results.open||debrief.open||fieldBook.open||consoleBox.open||guide.open||atlas.open||board.open||album.open||$('#consent').open;
 if((frozen||framing)&&W===6)hauntStep(0);
 if(consoleBox.open)missionConsole?.tick?.(performance.now());
 if((frozen||framing)&&!viewDirty&&!shotPending){
  prev=ms;snd.tick();requestAnimationFrame(render);return
 }
 if(!playing&&!viewDirty&&prev&&ms-prev<50){requestAnimationFrame(render);return}
 const elapsed=prev?ms-prev:0;
 let dt=frozen||framing?0:clamp(elapsed*.001,0,.08);prev=ms;
 if(playing&&dt)adapt(elapsed);
 if(W===6){
  hauntStep(dt);
  uniforms.storm.value=hauntIntensity()
 }
 if(!framing&&!frozen){
  time+=dt;questStep(dt);diveStep(dt);
  let remaining=dt;
  while(remaining>1e-7){
   const step=min(1/60,remaining);move(step);remaining-=step
  }
  treasureStep();footsteps(dt);guideHUD();updateWeather(dt)
 }
 snd.tick()
 camera.position.y+=bob;
 uniforms.t.value=time;anim.forEach(f=>f(time));
 camera.updateMatrixWorld();if(!frozen&&!framing)fieldStep(dt);skybox.position.copy(camera.position);
 let s=uniforms.sun.value.clone(),v=camera.getWorldDirection(new V()).dot(s);
 s.multiplyScalar(50).add(camera.position).project(camera);uniforms.sunUV.value.set(s.x*.5+.5,s.y*.5+.5,v);
 if(framing){
 let shot=framedSite();
 const animal=freeRoam()&&riverInFrame();
 if(shot!==framed||animal!==animalFramed){
 animalFramed=animal;
 framed=shot;
 $('#lensHint').textContent=animal?'River tiger · Save a field photograph':framed<0?'Drag to frame your shot':destinations[W][shot][0]+'  ·  Save to journal'
 }
 }
 frameCount++;
 renderScene(ms);
 if(shotPending)exportPhoto();
 camera.position.y-=bob;
 loader.style.opacity=0;requestAnimationFrame(render)
}
function wake(){
 document.body.classList.remove('away');clearTimeout(idle);
 if(playing)idle=setTimeout(()=>document.body.classList.add('away'),3900)
}
function enter(free){
 if(busy||!main||!maps||guide.open||album.open||lost)return;
 if(W===6&&!parishApproved)return permitParish(()=>enter(free));
 stop();playing=true;snd.init();if(W===6)restartHaunt();if(W===2&&free!==true)startQuest();if(W===0&&free!==true)startDive();if(!quest.on&&!dive.on)sites[W]=destinations[W].concat(routes);lastStep.copy(camera.position);refreshRoute();reflectionDirty=true;document.body.classList.add('playing');document.activeElement?.blur();wake();grab()
}
function menu(){
 parishApproved=false;
 stop();release();leaveJob();if(W===6)restartHaunt();endQuest();endDive();flashEnd=0;$('#notice').textContent='';playing=false;document.body.classList.remove('playing');wake();
 reset();$('#enter').focus({preventScroll:true})
}
function choose(i){
 parishApproved=false;
 if(busy||!maps)return;
 if(i===W){enter();return}
 travelTo(i)
}
window.addEventListener('pointermove',wake);window.addEventListener('pointerdown',wake);
function point(e){
 if(framing){compose(e);return}if(pausedView())return;
 if(!playing||guide.open||atlas.open||quest.cut)return;
 if(e.pointerType==='touch'||($('#drag').checked&&!locked)){
  dragMove(e);return
 }
 if(locked&&e.type==='pointermove'){lookMove(e);return}
 if(e.type==='pointerdown'){
 if(e.pointerType==='mouse'&&e.button!==0)return;
 pilot=false;settling=0;if(e.pointerType==='mouse')grab();
 if(!locked)try{canvas.setPointerCapture(e.pointerId)}catch{}pointers.set(e.pointerId,true);
 }
 if(pointers.size&&pointers.keys().next().value!==e.pointerId)return;
 if(e.pointerType==='touch'&&!pointers.has(e.pointerId))return;
 if(locked||lockedOnce&&e.pointerType==='mouse')return;
 aimX=clamp(2*e.clientX/innerWidth-1,-1,1);
 aimY=clamp(1-2*e.clientY/innerHeight,-1,1);
}
canvas.onpointermove=canvas.onpointerdown=point;
canvas.onpointerleave=()=>{if(!pointers.size)aimX=aimY=0};
canvas.onpointerup=canvas.onlostpointercapture=canvas.onpointercancel=e=>{
 endContact(e);if(dragShot?.[0]===e.pointerId)dragShot=null; pointers.delete(e.pointerId);if(e.pointerType!=='mouse'&&!pointers.size)aimX=aimY=0;
};
window.addEventListener('blur',stop);
document.addEventListener('visibilitychange',()=>{stop();prev=0;snd.cancelScares();snd.tick()});
window.addEventListener('keydown',e=>{
 if(fieldBook.open&&e.code==='KeyB'&&!e.repeat){fieldBook.close();return}
 if($('#consent').open||fieldBook.open||e.target.tagName==='SELECT')return;
 if(atlas.open){if(e.code==="KeyM"&&!e.repeat)atlas.close();return}
 if(board.open||consoleBox.open){
 if(e.code==='KeyJ'&&board.open&&!e.repeat)board.close();
 if(e.code==='KeyF'&&consoleBox.open&&missionConsole?.type==='t'&&!e.repeat)$('#strike')?.click();
 return
 }
 if(album.open||guide.open||results.open||e.ctrlKey||e.metaKey||e.altKey||busy)return;
 let k=e.code;
 if(!k||k==='Unidentified')k=/^[wasdqer]$/i.test(e.key)?'Key'+e.key.toUpperCase():e.key==='Shift'?'ShiftLeft':e.key;
 if(k==='KeyB'&&!e.repeat){openFieldBook();return}
 if(k==='KeyJ'&&!e.repeat){openBoard(campaign.active&&campaign.win);return}
 if(debrief.open)return;
 if(receiver.open){if(k==='KeyF'){e.preventDefault();if(!e.repeat)lockSignal()}return}
 if(framing){if(k==='KeyN'&&!e.repeat)snd.mute();if((k==='Escape'||k==='KeyP')&&!e.repeat)toggleCamera();return}
 if(playing&&!quest.cut&&!dive.cut&&k==='KeyP'){if(!e.repeat)toggleCamera();return}
 if(dive.on&&k==='KeyC'){if(!e.repeat)pingReef();return}
 if(k==='Escape'&&playing){menu();return}
 if(!playing){
 if(k==='KeyW'||k==='KeyA'||k==='KeyS'||k==='KeyD'){enter();keys.add(k);return}
 if(k==='Enter'&&document.activeElement.tagName!=='BUTTON')enter();
 if(/^Digit[1-7]$/.test(k))choose(Number(k.at(-1))-1);
 return
 }
 if(k==='KeyL'&&W===6&&!e.repeat){$('#lamp').click();return}
 if(k==='KeyN'){if(!e.repeat)snd.mute();return}
 if(dive.cut)return;
 if(quest.cut){e.preventDefault();if(quest.cut==='finale'&&quest.cutTime>6&&!e.repeat)quest.cutTime=99;return}
 if(['KeyM','KeyG','KeyF'].includes(k)){
 e.preventDefault();if(e.repeat)return;
 if(k==='KeyM')openMap();else if(k==='KeyG')startGuide();else act();return
 }
 if(!/^(Key[WASDQERC]|Arrow(Up|Down|Left|Right)|Shift(Left|Right)|Space)$/.test(k))return;
 if(k==='Space'&&e.target.tagName==='BUTTON')return;
 e.preventDefault();
 if(k==='KeyR'){unstick();refreshRoute();return}
 if(!k.startsWith('Shift')&&k!=='KeyC'){pilot=false;settling=0}
 if(k==='Space'){if(!e.repeat)auto=!auto;return}
 if(k==='KeyS'||k==='KeyW')auto=false;
 if(k.startsWith('Arrow'))aimX=aimY=0;
 keys.add(k)
});
window.addEventListener('keyup',e=>{
 keys.delete(e.code);
 if(!e.code||e.code==='Unidentified')keys.delete(e.key==='Shift'?'ShiftLeft':'Key'+e.key.toUpperCase())
});
$('#enter').onclick=()=>enter();$('#menu').onclick=menu;$('#home').onclick=()=>{unstick();refreshRoute();$('#home').blur()};
$('#help').onclick=()=>{stop();release();guide.showModal()};
$('#close').onclick=()=>guide.close();
guide.onclose=()=>{document.activeElement?.blur();wake();grab()};
const root=document.documentElement;
const full=root.requestFullscreen||root.webkitRequestFullscreen;
if(!full)$('#full').style.display='none';
$('#full').onclick=async()=>{
 try{
 if(document.fullscreenElement||document.webkitFullscreenElement)await(document.exitFullscreen||document.webkitExitFullscreen).call(document);
 else await full.call(root)
 }catch{ $('#full').title='Use the browser full screen command' }
 $('#full').blur()
};
