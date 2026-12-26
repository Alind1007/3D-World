async () => {
 // Replay a closer river view and the restored chapel. Capture pixels before the browser clears the framebuffer.
 playing=true;reset();camera.fov=51;
 if(W===5){
  const tiger=actors.get('river');
  camera.position.set(5.25,1.6,5.1);tiger.returnToBank();
  for(let j=0;j<1400;j++){
   time=26+j*.025;updateWeather(.025);tiger.tick(time);
   if(tiger.m.headDrop.value>.999)break
  }
  if(!tiger.drinking)throw Error('River return did not reach the water');
  camera.lookAt(tiger.root.position.clone().add(new V(0,.42,0)))
 }else{
  camera.position.set(0,2.92,-16.85);camera.lookAt(0,3.06,-23.94)
 }
 camera.rotation.reorder('YXZ');pitch=camera.rotation.x;yaw=camera.rotation.y;
 resize();prev=0;render(102);
 const pixels=canvas.toDataURL();
 if(W===5){
  if(!riverInFrame())throw Error('Tiger evidence rejected');
  toggleCamera();archiveChoice.checked=true;
  const old=downloadBlob;
  let saved;
  downloadBlob=blob=>{saved=blob};
  shotPending=true;render(120);
  for(let j=0;j<500&&!saved;j++)await new Promise(r=>setTimeout(r,20));
  if(!saved||saved.size<500||!fieldPhoto)throw Error('Photo failed');
  const original=await photoStore("readonly",s=>s.get(23));
  if(original?.blob.size!==saved.size)throw Error("Archive did not round-trip");
  importProgress(snapshot());downloadBlob=old;
  toggleCamera()
 }
 playing=false;return pixels
}
