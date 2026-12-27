// Replay the shipped geometry and locomotion without a DOM. Run from the repository root.
// Reconstruct the lower part of skinPose on CPU using the actual embedded sole vertices.
const fs = require('node:fs');
const vm = require('node:vm');
const read = p => fs.readFileSync(p,'utf8');
const context = vm.createContext({console});
vm.runInContext(read('vendor/three-r175.js'),context);
vm.runInContext(`
 const W=5,V=T.Vector3,scene=new T.Scene(),camera=new T.PerspectiveCamera();
 const {cos,sin,abs,PI,floor,sqrt,hypot,max,min,exp}=Math,TAU=2*PI,clamp=(v,a=0,b=1)=>max(a,min(b,v));
 const actionTime=Array(5).fill(-100),playing=true,freeRoam=()=>false,uniforms={muzzle:{value:new V()}};
`,context);
for(const source of ['src/geometry.js','src/motor.js','src/tracking.js']){
 vm.runInContext(read(source),context,{filename:source})
}
const animals=JSON.parse(read('assets/index.json')).faunaData;
function vertices(species){
 const [n,file]=animals[species],buf=fs.readFileSync('assets/'+file);
 const feet=[[],[],[],[]];
 for(let i=0;i<n;i++){
  const [x,y,z]=[0,2,4].map(offset=>buf.readInt16LE(i*8+offset)/5000);
  if(y<=(species==='tiger'?.014:-.011))feet[Number(x>0)*2+Number(z>0)].push([x,y,z])
 }
 return feet
}
function replay(){
 camera.position.set(0,2,9);
 alloc();terrain();
 function sample(x,z,k,phase,cat){
  const m={};
  for(const name of ['pads','bends','solePlane'])m[name]={value:channels()};
  for(const name of ['gait','stride','headDrop','lower'])m[name]={value:0};
  const root=new T.Object3D();root.scale.setScalar(k);
  const tick=makeWalker(x,z,k,phase,cat,cat?-1:0,root,m);
  const rig=Array.from(actors.values()).at(-1).rig;
  const points=cat?tiger:elephant;
  let worst=0,highest=0,slide=0,count=0,deep=0;
  const last=points.map(a=>a.map(()=>null));
  function smooth(a,b,v){const f=clamp((v-a)/(b-a));return f*f*(3-2*f)}
  for(let j=0;j<=1600;j++){
   tick(j/40);
   const r=root.rotation.y,c=cos(r),s=sin(r),base=root.position;
   for(const [i,leg] of rig.legs.entries()){
    if(!leg.loaded){last[i].fill(null);continue}
    const offset=m.pads.value[i],tilt=m.solePlane.value[i],ca=cos(offset.w),sa=sin(offset.w);
    for(let v=0;v<points[i].length;v++){
     const [x,y,z]=points[i][v],a=x-leg.x,b=z-leg.z;
     // All sampled vertices are below the bend, trunk, breathing and head masks.
     const weight=smooth(.014,legMask,abs(z));
     const u=x+weight*(ca*a+sa*b-a+offset.x),w=z+weight*(-sa*a+ca*b-b+offset.z);
     const X=base.x+k*(c*u+s*w),Z=base.z+k*(-s*u+c*w),Y=base.y+k*(y+weight*(offset.y+a*tilt.x+b*tilt.y));
     const h=Y-surfaceY(X,Z);
     if(h<-.03)deep++;
     worst=min(worst,h);highest=max(highest,h);
     const prev=last[i][v];
     if(prev)slide=max(slide,hypot(X-prev[0],Z-prev[1])*40);
     last[i][v]=[X,Z];count++
    }
   }
  }
  return {samples:count,below3cm:deep,minM:worst,maxM:highest,worstSlipMps:slide}
 }
 return {tiger:sample(6.25,.66,1.15,2.94,true),elephant:sample(-4.5,-4,1,.19,false),calf:sample(-5.46,-1.45,.49,.24,false)}
}
const mask=read('src/wildlife.js').match(/float leg=smoothstep\(\.014,([.\d]+),abs\(p.z\)\)/);
Object.assign(context,{tiger:vertices('tiger'),elephant:vertices('elephant'),legMask:Number(mask[1])});
const result=vm.runInContext('('+replay.toString()+')()',context);
console.log(JSON.stringify(result,null,2));
for(const data of Object.values(result)){
 if(!data.samples||!(data.worstSlipMps<.001)||!(data.minM>-.03))process.exitCode=1;
}
