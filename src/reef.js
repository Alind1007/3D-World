function reefSignals(){
 flush();
 for(let [i,s] of sites[0].entries()){
 let x=s[1]+(s[6]-s[1])*.5,z=s[2]-2.3,y=s[3]+.16;
 let node=new Node3();scene.add(node);node.position.set(x,y,z);
 for(let side of [-1,1]){
 let stick=h=>new V(0,h*side,0);
 tube(stick(.16),stick(.32),.17,.13,0xf79729,0,24);
 tube(stick(.32),stick(.38),.13,.09,0x50626a,0,24);
 tube(stick(.38),stick(.49),.04,.024,0x27374d);
 if(side===1)for(let k=0;k<6;k++){
 let a=k*PI/3,u=.137*cos(a),v=.137*sin(a);
 tube(new V(u,-.17,v),new V(u,.17,v),.011,.011,0x223544)
 }
 }
 ball(0,0,0,.14,.17,.14,0xcdffff,0,16);
 let buoy=flush(node);
 buoy.material=material(lib+`
 varying vec3 N,C;
 void main(){
 vec3 v=P-cameraPosition;
 vec3 col=C*(.55+.55*max(0.,dot(normalize(N),sun)));
 if(C.b>.96)col=vec3(.36,1.,1.)*(.92+.08*sin(t*5.));
 gl_FragColor=vec4(fog(col,normalize(v),length(v)),1.);
 }`);
 halo(0,0,0,1.5,0x68ffff,()=>dive.done?.[i] ? .14 : .82+.16*cos(4*time),node);
 anim.push(t=>{node.visible=dive.on&&!dive.cut;node.position.y=y+.09*sin(t*1.4+i);node.rotation.z=.09*sin(t+i)})
 }
 let g=new T.BufferGeometry();
 g.setAttribute('position',new T.BufferAttribute(new Float32Array(300),3));
 let mat=material(`varying float power;void main(){float d=length(gl_PointCoord-.5);
 gl_FragColor=vec4(.28,.96,1.,power*(1.-smoothstep(.22,.49,d)));}`,`
 uniform float echo;varying float power;
 void main(){
 vec4 p=viewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;
 gl_PointSize=clamp(72./max(.1,-p.z),4.,19.);
 power=smoothstep(0.,.7,echo*13.-length(p.xyz))*(1.-smoothstep(2.7,4.,echo))*(.55+.45*sin(11.*echo-float(gl_VertexID)));
 }`,{transparent:true,depthWrite:false,blending:T.AdditiveBlending});
 let glints=new T.Points(g,mat);glints.frustumCulled=false;scene.add(glints);
 anim.push(()=>{
 glints.visible=uniforms.echo.value>=0;if(!glints.visible)return;
 let n=min(100,trail.length);g.setDrawRange(0,n);
 for(let j=0;j<n;j++){let p=trail[j];g.attributes.position.setXYZ(j,p.x,p.y-.18,p.z)}
 g.attributes.position.needsUpdate=true
 });
 humpback(false);humpback(true)
}
function humpback(calf){
 // Elliptical cross sections, narrowing to a laterally compressed tail stock.
 let profile=[[-5,.02,.04,.04],[-4.65,.05,.23,.13],[-4,.07,.3,.18],[-3,.09,.48,.34],[-2,.11,.7,.58],[-1,0,.98,.8],[0,-.04,1.13,.97],[1,-.03,1.17,1.06],[2,.02,1.08,1.04],[2.8,.01,.91,.94],[3.5,.01,.72,.81],[4.1,.03,.53,.66],[4.55,.08,.35,.5],[4.82,.14,.2,.3],[4.94,.18,.01,.01]];
 for(let [j,[x,y,h,w]] of profile.entries()){
 for(let i=0;i<=64;i++){
 let a=TAU*i/64,n=cos(a),m=sin(a);
 if(j<profile.length-1&&i<64)join(idx,65);
 let tilt=(profile[max(0,j-1)][2]-profile[min(profile.length-1,j+1)][2])/(profile[min(profile.length-1,j+1)][0]-profile[max(0,j-1)][0]);
 pt(x,y+h*n,w*m,tilt,n,m,0x35485a,0,1,x,n)
 }
 }
 for(let side of [-1,1]){
 // Swept flukes with a central notch, scalloped leading edges on the long fins.
 for(let j=0;j<=24;j++){
 let f=j/24,z=side*2.18*f,y=.04+.24*f*f;
 if(j<24)join(idx,2);
 pt(-4.82-.9*f+.14*sin(f*PI),y,z,0,1,0,0x314253,1);
 pt(-4.14-1.58*f+.31*sin(PI*f),y+.03,z,0,1,0,0x3c5367,1);
 }
 for(let j=0;j<=32;j++){
 let f=j/32,z=side*(.76+2.46*f),y=-.19-1.09*f-.31*sin(PI*f),x=1.71-2.58*f;
 if(j<32)join(idx,2);
 pt(x-.68*(1-f),y,z,0,.96,.3*side,0x748b95,2);
 pt(x+.33*sin(PI*f)+.055*sin(18*PI*f),y+.045,z,0,.96,.3*side,0xc4d5d1,2)
 }
 ball(2.72,.045,side*.953,.102,.09,.048,0x101926,1,14);
 ball(2.75,.076,side*.99,.018,.015,.012,0xe8ffff,1);
 for(let j=8;j<14;j++){
 let [x,y,h,w]=profile[j],[u,v,r,b]=profile[j+1];
 tube(new V(x,y,w*side),new V(u,v,b*side),.021,.018,0x0d1f2a,1)
 }
 for(let j=0;j<11;j++){
 let [x,y,h,w]=profile[10+floor(j/3)],a=(j%3)*.36+.22;
 ball(x,y+h*cos(a),w*sin(a)*side,.063,.042,.046,0x607780,1,7)
 }
 }
 sheet(new V(-2.47,.7,0),new V(-1.26,.84,0),new V(-2.27,1.2,0),new V(-2.14,1.18,0),0x314557,1);
 let whale=flush();
 whale.material=material(lib+`
 varying vec3 N,C,B;varying vec2 skin;varying float part;
 void main(){
 vec3 n=normalize(N),d=P-cameraPosition;float l=length(d);d/=l;
 float spots=fbm(B.xz*9.+B.y*13.);
 vec3 c=C*(.56+.7*spots);
 if(part<.5){
 float pale=(1.-smoothstep(-.57,-.32,skin.y+.38*(spots-.5)))*smoothstep(-2.2,.55,B.x);
 float folds=pow(.5+.5*cos(58.*atan(B.z,-B.y)),6.);
 c=mix(c,vec3(.66,.76,.78)*(.81+.31*spots-.32*folds),pale);
 }
 float rim=pow(1.-abs(dot(n,d)),3.);
 c*=vec3(.44,.81,.91)*(.55+.74*max(0.,dot(n,sun))+.21*n.y);
 c+=vec3(.16,.55,.64)*(rim*.54+.52*caustic(P.xz*.72+P.y*.23)*max(n.y,0.));
 gl_FragColor=vec4(fog(c,d,l*.78),1.);
 }`,`
 attribute vec3 tint;attribute float id;uniform float t;varying vec3 N,C,B,P;varying vec2 skin;varying float part;
 void main(){
 vec3 p=position;B=p;part=id;C=tint;skin=uv;
 float a=t*`+(calf?'2.38':'1.72')+`+p.x*.5;
 p.y+=sin(a)*pow(max(0.,-p.x)*.21,2.)*.97;
 if(id>1.5)p.y+=.31*sin(t*1.35)*max(0.,abs(p.z)-.9);
 P=(modelMatrix*vec4(p,1.)).xyz;N=normalize(mat3(modelMatrix)*normal);
 gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
 }`);
 whale.scale.setScalar(calf?.61:1.25);whale.frustumCulled=false;
 anim.push(t=>{
 whale.visible=dive.whales||(!dive.on&&studied(0));if(!whale.visible)return;
 let a=(t-(dive.whales?dive.start:0)-5)*.087-(calf?.135:0),r=calf?17:14;
 whale.position.set(r*sin(a),(calf?4.72:7.15)+.28*sin(1.16*t+(calf?2:0)),r*cos(a)-15);
 whale.rotation.set(.075*sin(t),a,.06*sin(t*1.16+.4),'YXZ')
 })
}

// A local contact sheet for the fifteen landmarks. Only small prints are retained.

// Shoals publish their centres and velocity. Sharks can only pursue fish in open water.
// The swimmer is an avoidance stimulus and never a target.
function reefHunt(){
 const schools=[],hunters=[],delta=new V(),desired=new V(),away=new V(),test=new V();
 let last=0;
 function register(group){
  const school={group,center:new V(),velocity:new V(),last:-1,scatter:0,pursuer:null};
  schools.push(school);
  return (t,x,y,z)=>{
   if(t!==school.last){
    if(school.last>=0)school.velocity.set(x,y,z).sub(school.center).multiplyScalar(1/max(.001,t-school.last));
    school.last=t;school.center.set(x,y,z)
   }
   return school
  }
 }
 function evade(pos,school,j){
  const src=school.pursuer;
  if(src&&school.scatter>.001){
   away.subVectors(pos,src);
   // A school splits around the attack, then gradually reforms.
   away.y+=sin(7*j)*.72;
   pos.addScaledVector(away,school.scatter*2.7/max(1,away.length()));
   pos.z+=school.scatter*.97*cos(j*2.4);
   pos.y=clamp(pos.y,surfaceY(pos.x,pos.z)+.52,10)
  }
  const d=pos.distanceToSquared(camera.position);
  if(d<5)pos.addScaledVector(away.subVectors(pos,camera.position),1-d/5)
 }
 function patrol(mesh,i){
  const angle=i*1.65+.34;
  mesh.position.set(10*sin(angle),4.25+i,8*cos(angle)-10);
  const shark={mesh,i,heading:angle,pace:1.6,prey:null,until:0,next:1.5+i*3,energy:1};
  hunters.push(shark);mesh.userData.state='patrol'
 }
 function clearWater(a,b){
  if(abs(b.x)>12||b.y<1||b.z< -22)return false;
  for(let n=1;n<=6;n++){
   test.copy(a).lerp(b,n/6);
   if(test.y<surfaceY(test.x,test.z)+.7)return false;
   for(const [x,y,z,r,h,w] of rocks){
    if(((test.x-x)/(r+.45))**2+((test.y-y)/(h+.45))**2+((test.z-z)/(w+.45))**2<1)return false
   }
  }
  return true
 }
 function step(t){
  const dt=clamp(t-last,0,.08);last=t;
  if(!dt)return;
  for(const school of schools)school.scatter*=exp(-dt*1.7);
  for(const h of hunters){
   const p=h.mesh.position;
   if(!h.prey&&t>=h.next&&h.energy>.72){
    h.next=t+.65;
    let distance=11;
    for(const school of schools){
     const a=delta.subVectors(school.center,p),d=a.length();
     if(d>distance||d<1.4||hunters.some(other=>other.prey===school))continue;
     if(a.x*cos(h.heading)-a.z*sin(h.heading)<.18*d||!clearWater(p,school.center))continue;
     h.prey=school;distance=d;h.until=t+3.1
    }
   }
   const prey=h.prey;
   if(prey){
    const dist=p.distanceTo(prey.center);
    h.energy=max(0,h.energy-dt*.32);
    if(dist<6){prey.scatter=max(prey.scatter,clamp((6-dist)/4));prey.pursuer=p}
    if(dist<1.9||t>h.until||dist>13||h.energy<.12){
     h.prey=null;h.next=t+7+h.i*1.45
    }
   }else h.energy=min(1,h.energy+dt*.09);
   const phase=t*.17+h.i*1.65+.34;
   if(h.prey)desired.copy(prey.center).addScaledVector(prey.velocity,.57);
   else desired.set(10*sin(phase+.72),4.25+h.i+.55*sin(t*.34+h.i),8*cos(phase+.72)-10);
   h.mesh.userData.state=h.prey?'pursue':h.energy<.72?'recover':'patrol';
   delta.subVectors(desired,p);
   if(p.distanceToSquared(camera.position)<13)delta.addScaledVector(away.subVectors(p,camera.position),2.7);
   for(const other of hunters)if(h!==other&&p.distanceToSquared(other.mesh.position)<6)
    delta.addScaledVector(away.subVectors(p,other.mesh.position),2);
   const diff=Math.atan2(-delta.z,delta.x)-h.heading;
   const turn=clamp(Math.atan2(sin(diff),cos(diff)),-1.2,1.2);
   h.heading+=turn*dt;
   h.pace+=((h.prey?4.7:1.75)-h.pace)*(1-exp(-dt*2.6));
   const dx=cos(h.heading),dz=-sin(h.heading);
   const ahead=surfaceY(p.x+dx*1.9,p.z+dz*1.9);
   let up=clamp(delta.y*.65,-.94,1.18);
   if(ahead+1.2>p.y||abs(p.x+dx*2)>12.8||abs(p.z+dz*2+10)>12.5)up=1.45;
   // Ascend before the arch and keep the patrol inside the two tunnel ridges.
   if(abs(p.x+dx*2+2)<8&&abs(p.z+dz*2+18)<4&&p.y<7.35)up=1.5;
   const distance=dt*h.pace*(abs(p.x)>12.6||abs(p.z+10)>12.4?.36:1);
   p.x+=dx*distance;p.z+=dz*distance;p.y=clamp(p.y+dt*up,surfaceY(p.x,p.z)+.92,9.4);
   h.mesh.rotation.set(turn*-.16,h.heading,Math.atan2(up,h.pace)*.47,'YXZ')
  }
 }
 return {register,evade,patrol,step}
}
