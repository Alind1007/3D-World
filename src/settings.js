// ---------------------------------------------------------------- Mouse look
const touchy=matchMedia('(pointer:coarse)').matches,keyed=(k,text)=>touchy?text:k+'  ·  '+text;
let locked=false,lockedOnce=false,shieldHeld=false;
function grab(){
 if(pausedView()||touchy||locked||!playing||!$('#look').checked||!canvas.requestPointerLock)return;
 try{let r=canvas.requestPointerLock();r?.catch?.(()=>{})}catch{}
}
function release(){if(document.pointerLockElement)document.exitPointerLock()}
document.addEventListener('pointerlockchange',()=>{
 let was=locked;locked=document.pointerLockElement===canvas;if(locked)lockedOnce=true;aimX=aimY=0;
 if(was&&!locked&&playing&&!pausedView()&&!atlas.open&&!guide.open&&!results.open){stop();shieldHeld=false;announce('Click to look around  ·  Esc for worlds');wake()}
});
function lookMove(e){
 let k=.0021*Number($('#sense').value)/80,lim=v=>clamp(v,-140,140);
 if(pilot||settling>0||quest.cut)return;
 yaw-=lim(e.movementX)*k;pitch=clamp(pitch-lim(e.movementY)*k,-1.48,1.48)
}
canvas.addEventListener('mousedown',e=>{if(e.button===2)shieldHeld=true});
window.addEventListener('mouseup',e=>{if(e.button===2)shieldHeld=false});
canvas.addEventListener('contextmenu',e=>e.preventDefault());
$('#shield').onpointerdown=e=>{e.preventDefault();shieldHeld=true};
$('#shield').onpointerup=$('#shield').onpointercancel=$('#shield').onpointerleave=()=>shieldHeld=false;
{
 let saved={};try{saved=JSON.parse(localStorage.getItem(settingsKey))||{}}catch{}
 if(saved.calm===undefined)saved.calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
 for(let id of ['sense','music','effects','look','assist','calm']){
 let el=$('#'+id),box=el.type==='checkbox';
 if(saved[id]!==undefined){if(box)el.checked=!!saved[id];else el.value=saved[id]}
 el.oninput=()=>{saved[id]=box?el.checked:el.value;try{localStorage.setItem(settingsKey,JSON.stringify(saved))}catch{}if(id==='look'&&!el.checked)lockedOnce=false;snd.volume()}
 }
}

// ---------------------------------------------------------------- The Long Night
