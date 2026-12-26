let pulseAt=0,batEvent=false,encounters=0,spectre,nightClock=0,nextScare=0,rush=-10,lastFoot=new V(),wandered=0,sideOfShade=0;
const scareBox=$('#scares'),scareSetting=$('#haunt');
try{scareSetting.checked=scareBox.checked=localStorage.getItem('meridian-scares')!=='off'}catch{}
for(let control of [scareBox,scareSetting])control.onchange=()=>{
 scareBox.checked=scareSetting.checked=control.checked;
 try{localStorage.setItem('meridian-scares',control.checked?'on':'off')}catch{}
 restartHaunt()
};
function restartHaunt(){
 pulseAt=encounters=nightClock=wandered=0;nextScare=5.7;rush=-10;lastFoot.copy(camera.position);
 if(spectre)spectre.visible=false
}
function hauntStep(dt){
 if(!playing||!scareBox.checked||document.hidden||atlas.open||guide.open||pausedView()||album.open){
 if(spectre)spectre.visible=false;rush=-10;lastFoot.copy(camera.position);return
 }
 let dist=min(.8,lastFoot.distanceTo(camera.position));
 lastFoot.copy(camera.position);nightClock+=dt;wandered+=dist;
 if(nextScare-nightClock<5&&nightClock>pulseAt&&nightClock<nextScare){
 pulseAt=nightClock+.53+(nextScare-nightClock)*.09;
 snd.burst('bandpass',335,140,.34,.33,1.3,sideOfShade*.77);
 snd.burst('highpass',1650,490,.235,.064,1,sideOfShade*.63,.032);
 snd.burst('lowpass',119,39,.31,.72,4,0);
 snd.burst('lowpass',109,48,.27,.51,3,0,.19)
 }
 if(nightClock>=nextScare&&(wandered>5||nightClock>nextScare+18)){
 rush=nightClock;sideOfShade=Math.random()>.5?1:-1;
 nextScare=nightClock+17+Math.random()*22;wandered=0;
 batEvent=++encounters%2===0;
 if(batEvent){
 for(let i=0;i<9;i++)snd.burst('bandpass',1550+i*80,460,.24,.28,2,sideOfShade*cos(i*1.6)*.73,i*.119);
 return
 }
 snd.burst('lowpass',580,65,.76,1.18,2,sideOfShade*.29);
 snd.burst('bandpass',490,2160,.47,.59,5,0,.14);
 snd.burst('highpass',2860,590,.4,.24,1,0,.23)
 }
}
// A distant figure appears between encounters. It walks towards the viewer,
// melting back into the ground fog when the light catches its face.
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
 let seen=-1,origin=new V(),direction=0;
 silhouette.visible=false;
 anim.push(t=>{
 let left=nextScare-nightClock;
 let active=playing&&scareBox.checked&&!atlas.open&&!guide.open&&!pausedView()&&rush<nightClock-2&&left<5.2&&left>.64&&!document.hidden;
 silhouette.visible=active;
 if(!active){seen=-1;return}
 if(seen<0){
 seen=nightClock;origin.copy(camera.position);direction=yaw+.21*sideOfShade;
 snd.burst('bandpass',1170,412,1.83,.151,2,-.73*sideOfShade)
 }
 let f=nightClock-seen,d=4.3+1.48*left;
 let x=origin.x-d*sin(direction),z=origin.z-d*cos(direction);
 silhouette.position.set(x,ground(x,z)-2.55*(1-clamp(f*1.6)*clamp((left-.64)*2.1))+.05*sin(f*6.),z);
 silhouette.rotation.set(.09,Math.atan2(camera.position.x-x,camera.position.z-z),.064*sin(f*2.6));
 arms.forEach((arm,i)=>arm.rotation.x=-.24-.17*sin(f*3+i*PI)-.78*clamp(f-2))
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
 // Keep both encounters in front of nearby walls, preserving depth within the models.
 const nearMat=material(frag,vertex.replace(/}\s*$/, 'gl_Position.z=mix(-gl_Position.w,gl_Position.z,.08);}'));
 flush(n).material=nearMat;n.visible=false;parishBats(nearMat);
 anim.push(()=>{
 let f=nightClock-rush;
 n.visible=!batEvent&&playing&&!framing&&!pausedView()&&!atlas.open&&!guide.open&&scareBox.checked&&f>=0&&f<1.42;
 if(!n.visible)return;
 let calm=$('#calm').checked;
 let distance=calm?2.45:1.43+6*pow(1-clamp(f/.32),3)+7*pow(clamp((f-.92)/.5),2);
 n.position.set(sideOfShade*(calm?0:.57*(1-clamp(f/.37))),-.05,-distance).applyQuaternion(camera.quaternion).add(camera.position);
 n.quaternion.copy(camera.quaternion);n.rotateZ(sideOfShade*(.19+.043*sin(f*9)))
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
 group.visible=batEvent&&playing&&scareBox.checked&&!pausedView()&&!atlas.open&&!guide.open&&f>=0&&f<1.56;
 if(!group.visible)return;
 group.position.copy(camera.position);group.quaternion.copy(camera.quaternion);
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
