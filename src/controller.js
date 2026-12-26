let playing=false,auto=false,turnX=0,turnY=0,steer=0,lift=0,busy=false,zoom=0;
function calm(){
 aimX=aimY=turnX=turnY=0
}
function stop(){
 pilot=false;settling=0;
 calm();keys.clear();pointers.clear();speed=steer=lift=0;auto=false;$('#status').textContent='';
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
 let forward=down('KeyW')-down('KeyS'),side=down('KeyD')-down('KeyA'),up=W<2?down('KeyE')-down('KeyQ'):0;
 if(!forward&&(auto||pointers.size))forward=1;
 const moving=forward||side||up,boost=moving&&(down('ShiftLeft')||down('ShiftRight')||pointers.size>1);
 zoom=mix(zoom,boost?1:0,4);
 let fov=63+zoom*4;
 if(abs(camera.fov-fov)>.005){camera.fov=fov;camera.updateProjectionMatrix()}
 let status=boost?'⇧  Boost':auto?'Auto-glide  ·  Space to stop':'';
 if($('#status').textContent!==status)$('#status').textContent=status;
 const pace=[3.6,13,3.55,3.9,8.2,3.95,3.8][W]*(quest.on?quest.pace:1)*(boost?2.65:1)/max(1,hypot(forward,side,up));
 speed=mix(speed,pace*forward,forward?6:10);steer=mix(steer,pace*side,side?7:10);lift=mix(lift,pace*up,9);
 let q=camera.getWorldDirection(new V());
 if(W>1){q.y=0;q.normalize()}
 let ox=p.x,oz=p.z,oy=p.y;
 p.addScaledVector(q,dt*speed);
 p.x+=cos(yaw)*steer*dt;p.z-=sin(yaw)*steer*dt;p.y+=lift*dt;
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
 if(W===0)p.y=clamp(p.y,ground(p.x,p.z)+.64,11);
 if(W===1)p.y=clamp(p.y,-180,180);
 for(let [x,z,r] of trunks){
 let dx=p.x-x,dz=p.z-z,d2=dx*dx+dz*dz;
 if(d2<r*r&&d2>0){let a=r/sqrt(d2);p.x=x+dx*a;p.z=z+dz*a}
 }
 if(W===3&&hypot(p.x-36,p.z+42)<2.62){p.x=ox;p.z=oz}
 if(W===2&&abs(p.x-6)<3.46&&abs(p.z+2)<2.95){if(abs(ox-6)>=3.46)p.x=ox;else p.z=oz}
 if(W>=2)p.y+=(max(onBoardwalk(p.x,p.z)?.675:W===3&&abs(p.z+11)<1.19&&p.x>7.9&&p.x<25.15?1:W===2&&abs(p.z+15)<1.48&&abs(p.x-3)<6?1.31:0,ground(p.x,p.z))+1.74-p.y)*(1-Math.exp(-7*dt));
}
function render(ms){
 if(consoleBox.open){
 if(W===6)hauntStep(0);
 missionConsole?.tick?.(performance.now());
 if(!reflectionDirty){prev=ms;snd.tick();requestAnimationFrame(render);return}
 }
 if((!playing||framing&&!shotPending)&&!reflectionDirty&&ms-prev<32&&prev){requestAnimationFrame(render);return}
 let dt=clamp((ms-prev)*.001,0,.065);prev=ms;
 if(playing&&!framing){
 if(dt>.033){slow++;fast=0}else if(dt<.021){fast++;slow=0}else{slow=max(0,slow-1);fast=0}
 }
 if(slow>18&&scale>.6){scale=max(.6,scale*.8);slow=0;resize()}
 if(fast>210&&scale<1){scale=min(1,scale+.12);fast=0;resize()}
 if(W===6){
 hauntStep(dt);
 uniforms.storm.value=scareBox.checked&&playing&&!pausedView()&&!atlas.open&&!guide.open?clamp((5.5-(nextScare-nightClock))*.19)*clamp(nextScare-nightClock+.3):0
 }
 if(!framing){time+=dt;questStep(dt);diveStep(dt);move(dt);treasureStep();footsteps(dt);guideHUD()}snd.tick()
 camera.position.y+=bob;
 uniforms.t.value=time;anim.forEach(f=>f(time));
 camera.updateMatrixWorld();skybox.position.copy(camera.position);
 let s=uniforms.sun.value.clone(),v=camera.getWorldDirection(new V()).dot(s);
 s.multiplyScalar(50).add(camera.position).project(camera);uniforms.sunUV.value.set(s.x*.5+.5,s.y*.5+.5,v);
 if(framing){
 let shot=framedSite();
 if(shot!==framed){
 framed=shot;
 $('#lensHint').textContent=framed<0?'Drag to frame your shot':destinations[W][shot][0]+'  ·  Save to journal'
 }
 }
 frameCount++;if(sea&&(reflectionDirty||playing||W!==2)&&(uniforms.storm.value<.5||frameCount%4===0)){
 reflectionDirty=false;
 let cam=mirrorCamera.copy(camera);cam.position.y*=-1;cam.rotation.x=-pitch;sea.visible=false;let held=torch?.visible;if(torch)torch.visible=false;skybox.position.copy(cam.position);
 renderer.setRenderTarget(reflectTarget);renderer.render(scene,cam);sea.visible=true;if(torch)torch.visible=held;skybox.position.copy(camera.position)
 }
 renderer.setRenderTarget(buffer);renderer.render(scene,camera);renderer.setRenderTarget(null);renderer.render(post,flatCamera);if(shotPending)exportPhoto();camera.position.y-=bob;
 loader.style.opacity=0;requestAnimationFrame(render)
}
function wake(){
 document.body.classList.remove('away');clearTimeout(idle);
 if(playing)idle=setTimeout(()=>document.body.classList.add('away'),3900)
}
function enter(free){
 if(busy||!maps||guide.open||album.open)return;
 stop();playing=true;snd.init();if(W===6)restartHaunt();if(W===2&&free!==true)startQuest();if(W===0&&free!==true)startDive();if(!quest.on&&!dive.on)sites[W]=destinations[W].concat(routes);lastStep.copy(camera.position);refreshRoute();reflectionDirty=true;document.body.classList.add('playing');document.activeElement?.blur();wake();grab()
}
function menu(){
 stop();release();leaveJob();if(W===6)restartHaunt();endQuest();endDive();flashEnd=0;$('#notice').textContent='';playing=false;document.body.classList.remove('playing');wake();
 reset();$('#enter').focus({preventScroll:true})
}
function choose(i){
 if(busy||!maps)return;
 if(i===W){enter();return}
 stop();busy=true;loader.style.opacity=1;
 requestAnimationFrame(()=>{build(i);busy=false;wake()})
}
window.addEventListener('pointermove',wake);window.addEventListener('pointerdown',wake);
function point(e){
 if(framing){compose(e);return}if(pausedView())return;
 if(!playing||guide.open||atlas.open||quest.cut)return;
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
 if(dragShot?.[0]===e.pointerId)dragShot=null; pointers.delete(e.pointerId);if(e.pointerType!=='mouse'&&!pointers.size)aimX=aimY=0;
};
window.addEventListener('blur',stop);
document.addEventListener('visibilitychange',stop);
window.addEventListener('keydown',e=>{
 if(atlas.open){if(e.code==="KeyM"&&!e.repeat)atlas.close();return}
 if(board.open||consoleBox.open){
 if(e.code==='KeyJ'&&board.open&&!e.repeat)board.close();
 if(e.code==='KeyF'&&consoleBox.open&&missionConsole?.type==='t'&&!e.repeat)$('#strike')?.click();
 return
 }
 if(album.open||guide.open||results.open||e.ctrlKey||e.metaKey||e.altKey||busy)return;
 let k=e.code;
 if(!k||k==='Unidentified')k=/^[wasdqer]$/i.test(e.key)?'Key'+e.key.toUpperCase():e.key==='Shift'?'ShiftLeft':e.key;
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
