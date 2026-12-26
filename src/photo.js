// Freeze the simulation. Frame with the actual scene camera, save the post-processed canvas.
let framing=false,shotPending=false,pose,dragShot,framed=-2,animalFramed=false;
function toggleCamera(){
 if(!framing){
 if(!playing||quest.cut||pausedView()||guide.open||atlas.open)return;
 pose={yaw,pitch,fov:camera.fov,scale,pilot,auto,settling};
 stop();framing=true;release();resize();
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
 camera.rotation.set(pitch,yaw,0,'YXZ');viewDirty=reflectionDirty=true
}
$('#cameraBtn').onclick=$('#closeCam').onclick=toggleCamera;
$('#lens').oninput=e=>{camera.fov=360/PI*Math.atan(Math.tan(pose.fov*PI/360)/+e.target.value);camera.updateProjectionMatrix();viewDirty=reflectionDirty=true};
$('#film').onchange=e=>{uniforms.filmMode.value=e.target.selectedIndex;viewDirty=true};
$('#thirds').onclick=()=>$('#thirds').setAttribute('aria-pressed',$('#frameLines').classList.toggle('active'));
$('#capture').onclick=()=>{shotPending=true};
function exportPhoto(){
 shotPending=false;
 // Snapshot the rendered frame and IDs before the asynchronous encoder can race a world switch.
 const world=W,printID=framed<0?-1:siteID(framed),tiger=freeRoam()&&riverInFrame();
 const preview=printID>=0||tiger?photoPreview():null;
 const slot=tiger?23:printID,retain=archiveChoice.checked;
 const metadata={world,slot,position:camera.position.toArray(),yaw,pitch,fov:camera.fov,
  time,filter:uniforms.filmMode.value,rain:uniforms.storm.value,created:Date.now()};
 const basename='Meridian-'+names[world].replaceAll(' ','-')+'-'+Date.now()+'.png';
 const size='PNG · '+canvas.width+' × '+canvas.height;
 canvas.toBlob(blob=>{
  if(!blob){if(framing&&W===world)$('#lensHint').textContent='Capture failed. Try again.';return}
  let note=printID>=0?keepPrint(printID,preview):size;
  if(tiger){
   fieldPhoto=preview;saveValue('meridian-river-photo',preview);earnStudy(world);
   note='River tiger · Photograph saved in Field notes'
  }
  if(retain&&slot>=0)storeOriginal(slot,blob,metadata);
  downloadBlob(blob,basename);
  if(framing&&W===world)$('#lensHint').textContent=note
 },'image/png')
}

// Acoustic buoys, sonar return trail and a migrating pair of humpbacks.
