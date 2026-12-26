// These lists include samplers in each compiled world branch and its optional effects.
const dependencies=[
 [0,1,4,5,20,21], [1,2,3,4,5,9,10,11,12,19,22], [2,4,5,6,14,15,16,17],
 [1,2,3,4,5,7,16,18,21,22], [1,2,3,4,5,8,22,23], [2,3,4,18,21,22], [2,3,4,5,21]
];
function textureSettings(m){
 m.wrapS=m.wrapT=T.RepeatWrapping;m.anisotropy=quality===tiers.high?4:2;return m
}
async function decodeMap(id){
 const texture=await new T.TextureLoader().loadAsync(assets[id]);
 const img=texture.image,ratio=quality.cap/Math.max(img.width,img.height);
 if(ratio<1){
  const c=document.createElement('canvas');
  c.width=Math.round(img.width*ratio);c.height=Math.round(img.height*ratio);
  const ctx=c.getContext('2d');
  ctx.imageSmoothingQuality='high';ctx.drawImage(img,0,0,c.width,c.height);
  texture.image=c
 }
 texture.userData.cap=quality.cap;
 return textureSettings(texture)
}
async function prepareWorld(i){
 const keep=new Set([...dependencies[i],13]);
 // Preserve shared handles and release everything else, including decoded image references.
 for(let id=0;id<maps.length;id++){
  if(maps[id]&&id!==13&&(!keep.has(id)||maps[id].userData.cap!==quality.cap)){
   maps[id].dispose();maps[id]=null
  }
 }
 const jobs=dependencies[i].filter(id=>!maps[id]);
 async function decodeNext(){
  while(jobs.length){
   const id=jobs.shift();
   try{maps[id]=await decodeMap(id)}catch{
    metrics.errors.push('Failed map '+id);
    const fallback=new T.DataTexture(new Uint8Array([128,128,128,255]),1,1);
    fallback.needsUpdate=true;maps[id]=fallback
   }
  }
 }
 await Promise.all([decodeNext(),decodeNext()]);
 metrics.selectedMaps=[...keep];
}
async function travelTo(i,ready){
 if(busy||lost)return;
 busy=true;stop();loader.style.opacity=1;loader.textContent='MERIDIAN · '+names[i];
 const start=performance.now();
 try{
  await prepareWorld(i);
  build(i);
  metrics.world=names[i];metrics.frames.length=0;metrics.switchMs=performance.now()-start;
  prev=slow=fast=0;
  busy=false;viewDirty=true;wake();ready?.()
 }catch(e){
  reportError('Could not open '+names[i],e);
  busy=false;
  throw e
 }
}
function reportError(label,e){
 console.error(label,e);
 loader.style.opacity=1;
 loader.textContent=label+' · '+(e?.message||String(e))+' · Reload to retry'
}
canvas.addEventListener('webglcontextlost',e=>{
 e.preventDefault();lost=true;stop();snd.cancelScares();snd.tick();
 loader.textContent='Graphics paused · Restoring the world';loader.style.opacity=1
});
canvas.addEventListener('webglcontextrestored',()=>{
 try{
  if(main){resize();if(W!==1)shadows()}
  lost=false;prev=0;viewDirty=reflectionDirty=true
 }catch(e){reportError('Graphics recovery failed',e)}
});
async function boot(){
 seed=257;maps=Array(24).fill(null);
 const noise=new T.DataTexture(Uint8Array.from({length:65536},()=>R(0,256)),256,256,T.RedFormat);
 noise.magFilter=noise.minFilter=T.LinearFilter;noise.needsUpdate=true;maps[13]=textureSettings(noise);
 await travelTo(2);
 window.onresize=resize;
 requestAnimationFrame(render)
}
boot().catch(e=>reportError('Startup failed',e));
