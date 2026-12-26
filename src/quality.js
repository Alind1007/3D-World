// Pixel caps are internal pixels, independent of the size of accessible HTML controls.
const tiers={
 low:{pixels:820000,shadow:1024,mirror:0,period:Infinity,rain:.3,bloom:0,cap:1024},
 balanced:{pixels:1500000,shadow:2048,mirror:.37,period:83,rain:.64,bloom:5,cap:2048},
 high:{pixels:2400000,shadow:3072,mirror:.52,period:33,rain:1,bloom:12,cap:4096}
};
const graphics=$('#graphics');
try{graphics.value=localStorage.getItem('meridian-quality')||'auto'}catch{}
function getTier(){
 return tiers[graphics.value] || (touchy?tiers.low:tiers.balanced)
}
let quality=getTier(), viewDirty=true, lost=false, lastMirror=-Infinity, mirrorYaw=0, mirrorPitch=0;
const metrics={frames:[],trace:[],passes:{},switchMs:0,world:'',selectedMaps:[],errors:[]};
window.meridianMetrics=metrics;
renderer.info.autoReset=false;
function drawPass(name,s,c,destination){
 renderer.info.reset();
 const t0=performance.now();
 renderer.setRenderTarget(destination);
 renderer.render(s,c);
 const {calls,triangles,points,lines}=renderer.info.render;
 metrics.passes[name]={calls,triangles,points,lines,cpuSubmissionMs:performance.now()-t0};
}
function adapt(ms){
 const a=metrics.frames;
 if(ms<=0)return;
 a.push(ms);if(a.length>240)a.shift();
 if($('#diagnostics').checked&&frameCount%20===0){
  let sorted=a.slice().sort((a,b)=>a-b),p=metrics.passes.main;
  $('#stats').textContent=canvas.width+'×'+canvas.height+' · p95 '+sorted[floor(.95*sorted.length)].toFixed(1)+' ms · '+(p?.calls||0)+' main draws · '+Math.round((p?.triangles||0)/1000)+'k tris';
 }
 if(graphics.value!=='auto')return;
 const targetMs=quality===tiers.low?33.34:16.67;
 if(ms>targetMs*1.24){slow++;fast=0}
 else {slow=max(0,slow-1);fast=ms<targetMs*1.11?fast+1:0}
 if(slow>18&&scale>.6){scale=max(.6,scale*.82);slow=fast=0;resize()}
 if(fast>240&&scale<1){scale=min(1,scale+.09);slow=fast=0;resize()}
}
$('#exportTrace').onclick=()=>{
 const data={version:1,quality:graphics.value,dpr:devicePixelRatio,...metrics};
 downloadBlob(new Blob([JSON.stringify(data)],{type:'application/json'}),'Meridian-frames.json')
};
$('#diagnostics').onchange=e=>{$('#stats').hidden=!e.target.checked};
graphics.onchange=()=>{
 try{saveValue('meridian-quality',graphics.value)}catch{}
 quality=getTier();scale=1;slow=fast=0;
 if(!main||busy)return;
 configureTargets();
 resize();
 if(W!==1)shadows();
};
function configureTargets(){
 const lamp=quality===tiers.high?1024:512;
 if(lampBuffer.width!==lamp)lampBuffer.setSize(lamp,lamp);
 const n=min(renderer.capabilities.maxTextureSize,quality.shadow);
 if(target.width!==n)target.setSize(n,n);
 // DepthTexture dimensions are synchronised on first attachment.
 uniforms.shadowSize.value=n;
 uniforms.bloomSteps.value=quality.bloom;
 uniforms.shaftQuality.value=quality===tiers.high?8:quality===tiers.balanced?4:0;
 uniforms.usePlanar.value=Number(!!quality.mirror);
 const samples=quality===tiers.high?2:0;
 if(buffer.samples!==samples){buffer.dispose();buffer.samples=samples}
}
function renderScene(ms){
 metrics.passes={};illuminate(ms);
 const turn=abs(yaw-mirrorYaw)+abs(pitch-mirrorPitch);
 const interval=quality.period*(uniforms.storm.value>.5?1.5:1);
 if(sea&&quality.mirror&&(reflectionDirty||shotPending||turn>.12||ms-lastMirror>=interval)){
  const cam=mirrorCamera.copy(camera);
  cam.position.y=2*sea.position.y-camera.position.y;
  cam.rotation.x=-pitch;
  cam.updateMatrixWorld();
  const held=torch?.visible;
  try{
   uniforms.clipWater.value=sea.position.y;sea.visible=false;if(torch)torch.visible=false;
   skybox.position.copy(cam.position);
   selectTiles(cam);drawPass('mirror',scene,cam,reflectTarget);
   lastMirror=ms;mirrorYaw=yaw;mirrorPitch=pitch
  }finally{
   uniforms.clipWater.value=-9999;sea.visible=true;if(torch)torch.visible=held;
   skybox.position.copy(camera.position)
  }
 }
 reflectionDirty=false;
 selectTiles(camera);
 drawPass('main',scene,camera,buffer);
 if(W===5)uniforms.viewToSun.value.multiplyMatrices(uniforms.shadowMat.value,camera.matrixWorld).multiply(camera.projectionMatrixInverse);
 drawPass('post',post,flatCamera,null);
 if($('#diagnostics').checked){
  const m=metrics.trace;
  m.push({at:ms,scene:W,position:camera.position.toArray(),yaw,pitch,scale,
   size:[canvas.width,canvas.height],storm:uniforms.storm.value,passes:metrics.passes,
   geometries:renderer.info.memory.geometries,textures:renderer.info.memory.textures});
  if(m.length>600)m.shift()
 }
 viewDirty=false;
}
