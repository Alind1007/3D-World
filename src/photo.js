// Freeze the simulation. Frame with the actual scene camera, save the post-processed canvas.
let framing=false,shotPending=false,pose,dragShot,framed=-2;
function toggleCamera(){
 if(!framing){
 if(!playing||quest.cut||pausedView()||guide.open||atlas.open)return;
 pose={yaw,pitch,fov:camera.fov,scale,pilot,auto,settling};
 stop();framing=true;release();scale=1;resize();
 framed=-2;$('#lens').value=1;$('#film').selectedIndex=0;$('#lensHint').textContent='Drag to frame your shot';
 }else{
 framing=false;dragShot=null;shotPending=false;
 ({yaw,pitch,scale,pilot,auto,settling}=pose);camera.fov=pose.fov;camera.rotation.set(pitch,yaw,0,'YXZ');
 uniforms.filmMode.value=0;resize();wake();grab()
 }
 document.body.classList.toggle('framing',framing);$('#studio').hidden=!framing
}
function compose(e){
 if(e.type==='pointerdown'){
 dragShot=[e.pointerId,e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId);return
 }
 if(!dragShot||dragShot[0]!==e.pointerId)return;
 let f=.018*camera.fov/innerHeight;
 yaw+=(e.clientX-dragShot[1])*f;pitch=clamp(pitch+(e.clientY-dragShot[2])*f,-1.52,1.52);
 dragShot[1]=e.clientX;dragShot[2]=e.clientY;
 camera.rotation.set(pitch,yaw,0,'YXZ');reflectionDirty=true
}
$('#cameraBtn').onclick=$('#closeCam').onclick=toggleCamera;
$('#lens').oninput=e=>{camera.fov=360/PI*Math.atan(Math.tan(pose.fov*PI/360)/+e.target.value);camera.updateProjectionMatrix();reflectionDirty=true};
$('#film').onchange=e=>uniforms.filmMode.value=e.target.selectedIndex;
$('#thirds').onclick=()=>$('#thirds').setAttribute('aria-pressed',$('#frameLines').classList.toggle('active'));
$('#capture').onclick=()=>{shotPending=true};
function exportPhoto(){
 shotPending=false;
 let note=framed>=0?keepPrint(framed):'PNG  ·  '+canvas.width+' × '+canvas.height;
 let place=names[W];
 canvas.toBlob(blob=>{
 if(!blob){$('#lensHint').textContent='Capture failed. Try again.';return}
 let a=document.createElement('a');a.download='Meridian-'+place.replaceAll(' ','-')+'-'+Date.now()+'.png';
 a.href=URL.createObjectURL(blob);a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
 $('#lensHint').textContent=note
 })
}

// Acoustic buoys, sonar return trail and a migrating pair of humpbacks.
