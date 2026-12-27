// ---------------------------------------------------------------- Mouse look
const touchy=matchMedia('(pointer:coarse)').matches,keyed=(k,text)=>touchy?text:k+'  ·  '+text;
let locked=false,lockedOnce=false,shieldHeld=false;
function grab(){
 if(pausedView()||touchy||locked||!playing||!$('#look').checked||$('#drag').checked||!canvas.requestPointerLock)return;
 try{let r=canvas.requestPointerLock();r?.catch?.(()=>{})}catch{}
}
function release(){if(document.pointerLockElement)document.exitPointerLock()}
document.addEventListener('pointerlockchange',()=>{
 let was=locked;locked=document.pointerLockElement===canvas;if(locked)lockedOnce=true;aimX=aimY=0;
 if(was&&!locked&&playing&&!pausedView()&&!atlas.open&&!guide.open&&!results.open){stop();shieldHeld=false;announce('Click to look around  ·  Esc for worlds');wake()}
});
function lookMove(e){
 let k=.0021*Number($('#lookGain').value)/80,lim=v=>clamp(v,-350,350);
 if(pilot||settling>0||quest.cut)return;
 yaw-=lim(e.movementX)*k;pitch=clamp(pitch-lim(e.movementY)*k*invertSign(),-1.48,1.48)
}
canvas.addEventListener('mousedown',e=>{if(e.button===2)shieldHeld=true});
window.addEventListener('mouseup',e=>{if(e.button===2)shieldHeld=false});
canvas.addEventListener('contextmenu',e=>e.preventDefault());
$('#shield').onpointerdown=e=>{e.preventDefault();shieldHeld=true};
$('#shield').onpointerup=$('#shield').onpointercancel=$('#shield').onpointerleave=()=>shieldHeld=false;
const preferenceKeys=['sense','music','effects','look','assist','calm','drag','invert','lookGain','compass','subtitles','monsoon','skyTime','lamp','season'];
{
 let saved={};try{saved=JSON.parse(localStorage.getItem(settingsKey))||{}}catch{}
 if(saved.calm===undefined)saved.calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
 for(let id of preferenceKeys){
 let el=$('#'+id),box=el.type==='checkbox';
 if(saved[id]!==undefined){
  if(box)el.checked=!!saved[id];
  else if(el.tagName!=='SELECT'||[...el.options].some(o=>o.value===saved[id]))el.value=saved[id]
 }
 el.oninput=()=>{if(['monsoon','skyTime','lamp','season'].includes(id))viewDirty=reflectionDirty=true;saved[id]=box?el.checked:el.value;try{saveValue(settingsKey,JSON.stringify(saved))}catch{}if(id==='look'&&!el.checked)lockedOnce=false;snd.volume()}
 }
}

// ---------------------------------------------------------------- The Long Night

const stickPad=$('#stickPad');
let stick=null,lookContact=null,boostHeld=false;
function invertSign(){return $('#invert').checked?-1:1}
function clearContact(){
 stick=lookContact=null;boostHeld=false;verticalTouches.clear();stickPad.hidden=true
}
function endContact(e){
 if(stick?.id===e.pointerId){stick=null;stickPad.hidden=true}
 if(lookContact?.id===e.pointerId)lookContact=null
}
function dragMove(e){
 if(e.type==='pointerdown'){
  if(e.button!==0)return;
  pilot=false;settling=0;calm();canvas.setPointerCapture(e.pointerId);
  const contact={id:e.pointerId,u:e.clientX,v:e.clientY,x:0,y:0};
  if(e.pointerType==='touch'&&e.clientX<innerWidth*.5&&!stick){
   stick=contact;auto=false;stickPad.hidden=false;
   stickPad.style.left=e.clientX+'px';stickPad.style.top=e.clientY+'px'
  }else if(!lookContact)lookContact=contact
 }
 if(lookContact?.id===e.pointerId){
  const k=.004*Number($('#lookGain').value)/80;
  yaw-=(e.clientX-lookContact.u)*k;
  pitch=clamp(pitch-(e.clientY-lookContact.v)*k*invertSign(),-1.48,1.48);
  lookContact.u=e.clientX;lookContact.v=e.clientY
 }
 if(stick?.id===e.pointerId){
  const x=e.clientX-stick.u,y=e.clientY-stick.v,h=hypot(x,y),r=clamp((h-6)/39);
  stick.x=x/max(1,h)*r;stick.y=y/max(1,h)*r;
  stickPad.firstElementChild.style.transform='translate('+stick.x*34+'px,'+stick.y*34+'px)'
 }
}
const verticalTouches=new Map();
function verticalIntent(){
 let amount=0;
 for(const v of verticalTouches.values())amount+=v;
 return amount
}
for(const [button,sign] of [[$('#rise'),1],[$('#descend'),-1]]){
 button.onpointerdown=e=>{
  if(W>=2||!playing)return;
  e.preventDefault();button.setPointerCapture(e.pointerId);
  pilot=false;settling=0;verticalTouches.set(e.pointerId,sign)
 };
 button.onpointerup=button.onpointercancel=button.onlostpointercapture=e=>verticalTouches.delete(e.pointerId)
}
$('#halt').onclick=stop;
$('#runFast').onpointerdown=e=>{e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);boostHeld=true};
$('#runFast').onlostpointercapture=$('#runFast').onpointercancel=$('#runFast').onpointerup=()=>boostHeld=false;
