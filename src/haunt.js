let pulseAt=0,batEvent=false,encounters=0,spectre,nightClock=0,nextScare=0,rush=-10,lastFoot=new V(),wandered=0,sideOfShade=0;
const consent=$('#consent'),scareSetting=$('#haunt');
let parishApproved=false,hauntMode='quiet',watchStart=-100,area=-1,stillFor=0;
const encounterOrigin=new V(),encounterRotation=camera.quaternion.clone(),crossing=new V();
try{
 const mode=localStorage.getItem('meridian-parish-mode');
 if(['quiet','suspense','full'].includes(mode))hauntMode=mode
}catch{}
scareSetting.value=hauntMode;
function setHaunt(mode){
 hauntMode=scareSetting.value=mode;
 try{
  saveValue('meridian-parish-mode',mode);
  saveValue('meridian-scares',mode==='full'?'on':'off')
 }catch{}
 restartHaunt();viewDirty=true
}
scareSetting.onchange=()=>setHaunt(scareSetting.value);
function permitParish(next){
 if(consent.open)return;
 stop();release();consent.returnValue='cancel';
 consent.onclose=()=>{
  const answer=consent.returnValue;
  if(!['quiet','suspense','full'].includes(answer))return;
  setHaunt(answer);parishApproved=true;next()
 };
 consent.showModal();
 consent.querySelector('[value="'+hauntMode+'"]').focus()
}
function endThreat(){
 rush=watchStart=-100;
 if(spectre)spectre.visible=false;
 snd.cancelScares()
}
function restartHaunt(){
 encounters=nightClock=wandered=stillFor=0;area=-1;nextScare=22+Math.random()*9;
 lastFoot.copy(camera.position);endThreat()
}
function hauntAllowed(){
 return W===6&&parishApproved&&hauntMode!=='quiet'&&playing&&!document.hidden&&
 !atlas.open&&!guide.open&&!album.open&&!pausedView()&&!pilot&&settling<=0&&!busy&&!lost
}
function hauntIntensity(){
 if(!hauntAllowed()||$('#calm').checked)return 0;
 return clamp(1-abs(nightClock-watchStart-2)*.5)*.6
}
function hauntStep(dt){
 const p=camera.position,travel=min(.8,p.distanceTo(lastFoot));
 lastFoot.copy(p);
 if(!hauntAllowed()||insideChapel(p.x,p.z)){
  if(rush>-100||watchStart>-100){endThreat();viewDirty=true}
  return
 }
 if(travel>.001)stillFor=0;else stillFor+=dt;
 // Standing still never advances the director toward a new event.
 if(stillFor>1.5){endThreat();nextScare=max(nextScare,nightClock+6);return}
 nightClock+=dt;wandered+=travel;
 if(!travel||nightClock<nextScare||wandered<9||insideChapel(p.x,p.z))return;
 const zone=hypot(p.x,p.z+7)<16?0:hypot(p.x+20,p.z-3)<16?1:hypot(p.x-22,p.z+6)<16?2:3;
 if(zone===area&&wandered<24)return;
 const aim=camera.getWorldDirection(new V());aim.y=0;aim.normalize();
 const side=new V(-aim.z,0,aim.x);
 sideOfShade=Math.random()>.5?1:-1;
 crossing.copy(p).addScaledVector(aim,10);
 // Reserve a clear corridor for a crossing and an approach before scheduling any sound.
 for(let n=1;n<=12;n++){
  const x=p.x+aim.x*n,z=p.z+aim.z*n;
  if(solidAt(x,z)||abs(surfaceY(x,z)-p.y+1.74)>1.6)return
 }
 for(let n=-3;n<=3;n++)if(solidAt(crossing.x+side.x*n,crossing.z+side.z*n))return;
 area=zone;wandered=0;nextScare=nightClock+52+Math.random()*52;
 encounterOrigin.copy(p);encounterRotation.copy(camera.quaternion);
 if($('#subtitles').checked)say(sideOfShade>0?'Footsteps to the right':'Footsteps to the left',2);
 snd.threat('bandpass',540,170,.24,.2,2,sideOfShade*.64);
 if(Math.random()<.25)return; // A footstep with no payoff.
 watchStart=nightClock;
 if(hauntMode==='full'&&(found(0)||found(1)||found(2))&&Math.random()<.68){
  batEvent=Math.random()<(zone===0?.7:.35);rush=nightClock+3.6;encounters++;
  if(batEvent){
   for(let i=0;i<7;i++)snd.threat('bandpass',1510+i*88,480,.26,.22,2,sideOfShade*cos(i)*.7,3.6+i*.115)
  }else{
   snd.threat('lowpass',560,62,.8,.81,2,sideOfShade*.28,3.6);
   snd.threat('bandpass',490,2110,.47,.34,4,0,3.74)
  }
 }
}
function watcher(){
 let silhouette=new Node3();scene.add(silhouette);
 const cloth=0x0b0c12,skin=0x8b8580;
 for(let i=0;i<34;i++){
 let a=i*TAU/34,b=(i+1)*TAU/34;
 function hem(t,y,r){return new V(cos(t)*r,y,sin(t)*r*.62)}
 let l=hem(a,-.07+.1*cos(6*a),.56+.1*sin(5*a)),r=hem(b,-.07+.1*cos(6*b),.56+.1*sin(5*b));
 let h=hem(a,1.78,.251),k=hem(b,1.78,.251);
 sheet(l,r,h,k,cloth);
 if(i%2)limb([...h],[...l],.025,.034,0x15121b,0)
 }
 ball(0,1.78,0,.39,.25,.204,cloth);
 ball(0,2.087,0,.19,.286,.187,cloth);
 ball(-.028,2.072,.097,.132,.198,.115,skin,35);
 let arms=[];
 for(let s of [-1,1]){
 let x=-.024+.057*s;
 ball(x,2.12,.187,.047,.035,.034,cloth);
 ball(x,2.124,.219,.011,.009,.012,0xe9e0b1,21);
 for(let j=0;j<17;j++){
 let a=j*.07,u=.17*cos(a)*s;
 limb([0,2.35,.061],[u,2.09,.182*sin(a)],.066,.034,cloth);
 limb([u,2.09,.182*sin(a)],[u*1.84-.11,1.37+.26*sin(j),.244],.042,.006,cloth)
 }
 }
 ball(-.033,1.999,.197,.031,.061,.026,0x090202);
 flush(silhouette);
 for(let s of [-1,1]){
 limb([0,.03,0],[s*.094,-.68,.06],.128,.061,cloth);
 limb([s*.094,-.68,.06],[s*.086,-1.17,.15],.074,.041,skin,35);
 for(let j=-2;j<=2;j++)limb([s*.086+j*.019,-1.16,.15],[s*.123+j*.04,-1.37+.016*abs(j),.221],.015,.004,skin,35);
 let a=flush(silhouette);a.position.set(s*.276,1.79,0);arms.push(a)
 }
 silhouette.visible=false;
 anim.push(()=>{
  const age=nightClock-watchStart;
  silhouette.visible=hauntAllowed()&&age>=0&&age<3.6;
  if(!silhouette.visible)return;
  const offset=sideOfShade*(3-age*1.65);
  const v=new V(offset,0,0).applyQuaternion(encounterRotation);
  const x=crossing.x+v.x,z=crossing.z+v.z;
  silhouette.position.set(x,surfaceY(x,z)-2.55*(1-clamp(age*2)*clamp((3.6-age)*2)),z);
  silhouette.rotation.y=Math.atan2(camera.position.x-x,camera.position.z-z);
  arms.forEach((arm,i)=>arm.rotation.x=-.24-.17*sin(age*6+i*PI))
 })
}
// Ground-hugging layers of mist drift across the graves and tree line.
function graveMist(){
 let geometry=new T.BufferGeometry(),coords=[],uvs=[];
 for(let i=0;i<116;i++){
 let x=R(-44,44),z=R(-44,44),y=R(.15,1.26);
 for(let j of [0,1,2,2,1,3]){
 coords.push(x,y,z);uvs.push(j&1,j>>1)
 }
 }
 geometry.setAttribute('position',new T.Float32BufferAttribute(coords,3));
 geometry.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));
 let fog=add(geometry,material(`
 varying vec2 q;varying float fade;uniform sampler2D grain;uniform float t;
 void main(){
 vec2 p=q*vec2(.068,.019);
 float g=texture2D(grain,p+vec2(t*.003,.0)).r+.46*texture2D(grain,p*2.-t*.004).r;
 float a=fade*pow(max(0.,1.-dot(q,q)),2.)*(.16+.19*g);
 gl_FragColor=vec4(.31,.424,.476,a);
 }`,`
 uniform float t;varying vec2 q;varying float fade;
 void main(){
 vec2 xz=mod(position.xz-cameraPosition.xz+vec2(44.+t*.39,44.),88.)-44.;
 vec3 p=vec3(xz.x+cameraPosition.x,position.y,xz.y+cameraPosition.z);
 vec4 a=viewMatrix*vec4(p,1.);q=uv*2.-1.;
 a.xy+=q*vec2(10.,1.42);gl_Position=projectionMatrix*a;
 fade=smoothstep(1.5,6.,length(xz))*(1.-smoothstep(26.,43.,length(xz)));
 }`,{transparent:true,depthWrite:false}));
 fog.frustumCulled=false
}
function buildShade(){
 watcher();graveMist();
 flush();let n=spectre=new Node3();scene.add(n);
 let bone=0xbcb6a8,ink=0x07070b;
 ball(0,.04,0,.41,.566,.338,bone,35,31);
 ball(0,-.21,.083,.306,.419,.229,0xaba198,35,21);
 ball(0,-.317,.266,.212,.266,.108,ink,0,24);
 for(let s of [-1,1]){
 ball(s*.169,.084,.272,.156,.112,.091,ink,0,19);
 ball(s*.167,.084,.357,.026,.032,.017,0xf1ab53,21,14);
 for(let k=0;k<5;k++){
 let x=s*(.125+k*.028),l=.094+.087*cos(k*2.6);
 limb([x,.03,.333],[x+s*.017,-l,.301],.015,.002,0x1c1011,0)
 }
 for(let k=0;k<20;k++){
 let a=.17+k*.138;
 limb([s*.168+.154*cos(a),.08+.115*sin(a),.313],[s*.168+.164*cos(a),.096+.122*sin(a),.296],.021,.014,0x544138,35)
 }
 ball(s*.167,.084,.372,.015,.016,.009,0xfff7c2,21,9);
 for(let j=0;j<11;j++){
 let x=(j-5)*.029,y=-.311+s*.173*cos(x*6.2);
 limb([x,y,.363],[x*.92,y-s*R(.054,.134),.382],.017,.006,0xb7a278,35,7)
 }
 limb([0,.03,.335],[s*.042,-.08,.353],.012,.03,ink,0);
 for(let j=0;j<24;j++){
 let a=R(-.2,.86),x=cos(a)*s*.414;
 limb([s*.25,.44,.051],[x,.083,a*.336],.068,.044,ink,0);
 limb([x,.083,a*.336],[x*1.39,R(-1.27,-.5),a*.4],.063,.009,ink,0)
 }
 limb([s*.18,-.69,-.15],[s*.88,-.52,.26],.169,.115,ink,0);
 limb([s*.88,-.52,.26],[s*.66,-.17,.42],.138,.089,bone,35);
 ball(s*.66,-.13,.45,.101,.146,.052,bone,35);
 for(let j=-2;j<=2;j++)limb([s*(.66+j*.037),-.074,.45],[s*(.57+j*.082),.24-abs(j)*.083,.53],.027,.006,bone,35)
 }
 limb([0,-1.89,-.25],[0,-.55,-.2],.84,.38,ink,0,19);
 ball(0,.18,-.11,.469,.541,.39,ink,0,24);
 // Use ordinary depth testing so walls can occlude the figure.
 const nearMat=main;
 flush(n).material=nearMat;n.visible=false;parishBats(nearMat);
 anim.push(()=>{
 let f=nightClock-rush;
 n.visible=!batEvent&&playing&&!framing&&!pausedView()&&!atlas.open&&!guide.open&&hauntAllowed()&&f>=0&&f<1.42;
 if(!n.visible)return;
 let calm=$('#calm').checked;
 let distance=calm?2.45:1.43+6*pow(1-clamp(f/.32),3)+7*pow(clamp((f-.92)/.5),2);
 n.position.set(sideOfShade*(calm?0:.57*(1-clamp(f/.37))),-.05,-distance).applyQuaternion(encounterRotation).add(encounterOrigin);
 n.quaternion.copy(encounterRotation);n.rotateZ(sideOfShade*(.19+.043*sin(f*9)))
 })
}
// The second encounter breaks into separate silhouettes as it passes the viewer.
function parishBats(nearMat){
 const group=new Node3(),ink=0x170f19;
 scene.add(group);group.visible=false;
 let flock=[];
 for(let j=0;j<14;j++){
 let bat=new Node3(),wings=[];group.add(bat);
 ball(0,0,0,.077,.098,.166,ink,0,10);
 ball(0,.02,.123,.091,.073,.066,0x34222b,0,10);
 for(let s of [-1,1]){
 limb([s*.051,.057,.13],[s*.088,.155,.11],.04,.001,ink,0);
 ball(s*.042,.035,.182,.012,.01,.008,0xff7b29,21,6)
 }
 flush(bat);
 for(let s of [-1,1]){
 const rim=[[.03,.035,-.12],[.19,.118,-.045],[.34,.17,-.09],[.53,.085,0],[.69,.016,.016]];
 for(let k=0;k<4;k++){
 let [x,y,l]=rim[k],[u,v,m]=rim[k+1],h=(x+u)/2;
 let mid=new V(s*h,(y+v)/2+.019,.031),dip=new V(s*h,(m+l)/2+.044,-.082);
 sheet(new V(s*x,y,.051),mid,new V(s*x,l,-.14),dip,ink);
 sheet(mid,new V(s*u,v,.046),dip,new V(s*u,m,-.14),ink)
 }
 wings.push([flush(bat),s])
 }
 flock.push([bat,wings,j*2.4])
 }
 group.traverse(o=>{if(o.isMesh)o.material=nearMat});
 anim.push(()=>{
 let f=nightClock-rush;
 group.visible=batEvent&&playing&&hauntAllowed()&&!pausedView()&&!atlas.open&&!guide.open&&f>=0&&f<1.56;
 if(!group.visible)return;
 group.position.copy(encounterOrigin);group.quaternion.copy(encounterRotation);
 let calm=$('#calm').checked;
 flock.forEach(([bat,wings,a],j)=>{
 let u=(f-j*.041)/.97;bat.visible=u>0&&u<1;if(!bat.visible)return;
 let d=1-u;
 bat.position.set(sideOfShade*(cos(a)*(.54+d*3.3)+.31-d*.75),sin(a)*(.34+d*1.9)+.22*sin(u*8+a),-d*(8+j*.18)-(calm?1.75:0));
 bat.rotation.z=.38*sin(a+u*5);
 wings.forEach(([mesh,s])=>mesh.rotation.z=s*sin(a+u*39)*.79)
 })
 })
}
