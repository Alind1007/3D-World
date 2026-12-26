function coral(p,h,c,level,ang){
 let q=p.clone().add(new V(h*sin(ang),h*R(.65,1.15),h*R(-.47,.47)));
 tube(p,q,h*.135,h*.076,c,7,5,1-level*.071);
 if(level>0){
 coral(q,h*.68,c,level-1,ang*.52+R(.32,1.47));
 coral(q,h*.69,c,level-1,ang*.63-R(.31,1.43));
 if(level>2)coral(q,h*.66,c,level-1,R(-.3,.3))
 }else ball(...q,h*.084,h*.13,h*.084,0xffdfb7,7,4)
}
function ribbon(x,y,z,h,w,c,k){
 let a,b,phi=R(0,6),s=R(.16,.45);
 for(let i=0;i<=10;i++){
 let v=i*.1,u=phi+v*3,r=w*(.35+.65*sin(v*PI))*(i===10?.04:1),p=new V(x+s*sin(v*4)*v,y+v*h,z+.17*v*sin(u)),q=new V(r*cos(u),0,r*sin(u));
 let l=p.clone().sub(q),j=p.clone().add(q);
 if(i)sheet(a,b,l,j,c,k,.55+v*.55,v-.1,v);
 a=l;b=j
 }}
function aquarium(){
 terrain();
 for(let i=0;i<485;i++){
 room();let x=R(-43,43),z=R(-53,38),y=ground(x,z),r=R(.25,4.9);
 if(abs(x+sin(z*.14)*4)<r+1.9)continue;
 if(z<6+r&&z>-32-r&&min(abs(x-west),abs(x-east))<r+8){R();continue}
 if(z>4&&z<14&&abs(x)<25&&abs(z-9)<r+2.6){R();continue}
 rock(x,y-.37,z,r,0x9fa792)
 }
 for(let [x,z,r] of [[-4,3,2.3],[4.6,1,2.4],[-6,-5,3.6],[8,-9,3.6]])rock(x,ground(x,z),z,r);
 for(let [x,y,z,r,h] of rocks){
 if(hypot(x,z)>39)continue;
 for(let j=0;j<4;j++){
 room();let a=R(0,TAU),p=new V(x+.63*r*cos(a),y+.55*h,z+.54*r*sin(a));
 if(j===0||j===3)coral(p,R(.48,1.18),pick([0xf35327,0xff862b,0xff4378,0xf0bc64,0xea2952]),3,R(-.5,.5));
 else if(j===1)for(let n=0;n<10;n++)ribbon(p.x+R(-.4,.4),p.y,p.z+R(-.5,.5),R(1,5.7),R(.064,.18),pick([0x70882d,0x669c45,0x94ae35]),5);
 else for(let n=0;n<14;n++){
 let a=p.clone().add(new V(R(-.55,.55),0,R(-.55,.55))),b=a.clone().add(new V(R(-.25,.25),R(.58,1.35),R(-.25,.25)));
 tube(a,b,.094,.132,0xef7731,7,8);ball(...b,.1,.035,.1,0x6f2517,0,6)
 }
 }}
 for(let i=0;i<2500;i++){
 room();let x=R(-28,28),z=R(-33,23),y=ground(x,z);
 if(sin(x*1.1)+sin(z*.7)<.54)continue;
 for(let j=0;j<9;j++){
 let a=new V(x+R(-.3,.3),y-.1,z+R(-.3,.3)),b=a.clone().add(new V(R(-.25,.25),R(.26,.78),R(-.15,.15)));
 sheet(a,a.clone().add(new V(.04,0,.031)),b,b,0x699e3a,5)
 }}
 for(let [x,y,z] of [[-2.8,-.95,2.4],[3.45,-.8,1.86],[-4.7,.13,-5],[3.2,-1.13,-4],[-2.95,-1.34,2.83],[4.15,-.63,-.37]]){
 room();ball(x,y-1.7,z,1.28,1.2,1.12,0x99ad8a,2,14);for(let j=0;j<5;j++){room();coral(new V(x,y-.69,z+R(-.5,.5)),R(.49,.88),pick([0xff3522,0xff2259,0xff9e11,0xff5144]),4,R(-1.2,1.2))}
 }
 // Wreck beyond the arch
 for(let j=0;j<9;j++){
 room();let w=1.35+.19*j;
 for(let i=0;i<21;i++){
 let z=-35+i*.68,span=w*sin(PI*(i+.5)/22)**.52;
 for(let s of [-1,1]){
 let x=5+s*span;
 if(i<6&&s<0&&j>5)continue;
 box(x,-2.65+j*.38+s*.16*span,z,.26,.34,1.03,0x9f7451,3)
 }}
 }
 for(let i=0;i<13;i++){
 let z=-34+i;
 for(let s of [-1,1])tube(new V(5,-3,z),new V(5+s*2.8*sin((i+1)*PI/14)**.5,1.5+s*.5,z),.24,.15,0x794e2c,3);
 }
 for(let z of [-30,-25]){
 tube(new V(5,-3,z),new V(3,8,z),.24,.12,0x704833,3);
 tube(new V(3.5,5,z-3.2),new V(3.5,5,z+3),.13,.11,0xab8563,3);
 for(let s of [-1,1])tube(new V(3,8,z),new V(5+s*2.4,1,z+2.3),.026,.026,0x4e4c38)
 }
 // Stone bridge with encrusted supports
 for(let i=0;i<29;i++){
 let a=PI*i/28,x=-2+6*cos(a),y=-2+6.8*sin(a),z=-18;
 rock(x,y,z,R(1,1.65));
 if(i%3===0){room();coral(new V(x,y+.6,z+.58),.58,0xff7941,3,0)}
 }
 flush()
}
function shark(){
 const sections=[[-.98,.015,.015,.02],[-.78,.033,.038,0],[-.47,.089,.08,0],[-.12,.14,.133,0],[.18,.152,.145,0],[.46,.131,.124,-.003],[.61,.087,.09,-.012],[.72,.042,.048,-.018],[.77,.005,.002,-.021]];
 sections.forEach(([x,h,r,y],i)=>{
 for(let j=0;j<=24;j++){
 let a=j/24*TAU;
 if(j<24&&i<sections.length-1)join(idx,25);
 pt(x,y+cos(a)*h,sin(a)*r,i<3?-.15:i>5?.45:0,cos(a),sin(a),cos(a)<-.12?0xd1e5db:0x617682,15,1,i/8,j/24)
 }});
 function blade(a,b,c,d){sheet(...[a,b,c,d].map(q=>new V(...q)),0x455d68,15)}
 blade([-.26,.11,0],[.035,.14,0],[-.23,.382,0],[-.207,.38,0]);
 blade([-.98,0,0],[-.86,.012,0],[-1.22,.357,0],[-1.185,.34,0]);
 blade([-.98,0,0],[-.86,0,0],[-1.11,-.214,0],[-1.08,-.216,0]);
 blade([-.64,.05,0],[-.5,.086,0],[-.67,.129,0],[-.67,.129,0]);
 for(let s of [-1,1]){
 blade([.03,-.04,s*.12],[.265,-.042,s*.12],[-.24,-.21,s*.48],[-.22,-.21,s*.48]);
 blade([-.54,-.042,s*.048],[-.36,-.059,s*.053],[-.59,-.11,s*.2],[-.59,-.11,s*.2]);
 ball(.559,.004,.103*s,.014,.014,.01,0x010811,15,8);
 for(let j=0;j<5;j++)ball(.259+j*.027,-.005,s*(.141-j*.002),.004,.062,.006,0x223746,15,6)
 }
 return flush()
}
function fish(){
 let c=pick([0xffbc25,0x9de7fa,0xff8f2a,0x468ffa,0xf3edf4]),h=.235;
 ball(0,0,0,.62,h,.13,c,8,14);
 const fin=(a,b,c1,d,tint)=>sheet(...[a,b,c1,d].map(v=>new V(...v)),tint,8);
 let dark=0x273446;
 fin([-.43,0,0],[-.84,.31,0],[-.43,-.08,0],[-.78,-.24,0],c);
 fin([-.32,h*.7,0],[.06,h,0],[-.19,h*2.45,0],[-.19,h*2.45,0],dark);
 for(let s of [-1,1]){
 let y=h*.23;
 ball(.395,y,.102*s,.039,.039,.02,0x051524,8,7);
 fin([.16,0,s*.1],[0,-.04,s*.12],[-.26,-.13,s*.23],[-.26,-.13,s*.23],dark);
 }
 if(R()<.6)for(let x of [-.24,.09])ball(x,0,0,.05,h*1.02,.14,dark,8,8)
 return flush()
}
function wildlife(){
 // One indexed geometry per shoal. All 32 fish share an upload and a draw.
 const node=new T.Object3D();
 for(let i=0;i<8;i++){
  const prototype=fish();
  const group=new T.InstancedMesh(prototype.geometry,main,32);
  scene.remove(prototype);scene.add(group);
  const x=i?R(-17,17):1,y=i?R(.4,6):.67,z=i?R(-25,9):-3;
  const fishData=Array.from({length:32},()=>[R(.21,.57),x+R(-4,4),y+R(-1,1),z+R(-2,2),R(-.22,.22)]);
  anim.push(t=>{
   for(let j=0;j<fishData.length;j++){
    const [k,u,v,w,a]=fishData[j],b=t*.26+i*1.7+a;
    node.position.set(u+sin(b)*6,v+.5*sin(b*2+u),w+cos(b)*3);
    const flee=node.position.distanceToSquared(camera.position);
    if(flee<5)node.position.addScaledVector(previousPosition.copy(node.position).sub(camera.position),1-flee/5);
    node.scale.setScalar(k);node.rotation.y=Math.atan2(sin(b)*.5,cos(b));
    node.updateMatrix();group.setMatrixAt(j,node.matrix)
   }
   group.instanceMatrix.needsUpdate=true;
   group.computeBoundingSphere()
  })
 }
 for(let i=0;i<4;i++){
 let f=shark();f.scale.setScalar(2.12);
 anim.push(t=>{let a=t*.17+i*1.65+.34;f.position.set(11*sin(a),3.45+i,9*cos(a)-10);f.rotation.y=a})
 }
 // Manta, tapered wings and cephalic fins
 for(let s of [-1,1]){
 for(let i=0;i<=28;i++)for(let j=0;j<=14;j++){
 let a=i/28,b=j/14,w=1-a*.94;
 if(i<28&&j<14)join(idx,15);
 pt((b-.5)*w*2.1-a*.72,.22*sin(b*PI)*w,s*2.14*a,0,1,0,b<.11||b>.91?0x152c43:0x456476,9)
 }
 tube(new V(.6,0,s*.28),new V(1.39,.17,s*.39),.16,.041,0x6f95a2,9);
 }
 tube(new V(-.65,0,0),new V(-3.4,.19,0),.076,.012,0x233648,9);
 ball(0,0,0,1.06,.25,.44,0x345671,9,22);
 let m=flush();anim.push(t=>{let a=.18*t-.7;m.position.set(7*sin(a),2.5+sin(a*2)*.68,7*cos(a)-9);m.rotation.y=a});
 const g=new T.BufferGeometry(),points=[];
 for(let j=0;j<5800;j++)points.push(R(-29,29),R(-4,14),R(-30,24));
 g.setAttribute('position',new T.Float32BufferAttribute(points,3));
 const dust=new T.Points(g,material(`varying float A;void main(){gl_FragColor=vec4(.69,.99,1.,A*(1.-smoothstep(.1,.5,length(gl_PointCoord-.5))));}`,`uniform float t;varying float A;void main(){vec3 p=position;p.y=mod(p.y+t*.17,18.)-4.;p.x+=.45*sin(t+p.y);vec4 v=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=clamp(22./-v.z,1.,6.);A=.54*exp(-length(v.xyz)*.083);}`,{transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
 scene.add(dust)
}
function orbit(){
 ball(13,-12,-76,39,39,39,0xffffff,10,130);
 ball(53,25,-62,8,8,8,0xffffff,11,80);flush();
 rocks.push([13,-12,-76,39,39,39],[53,25,-62,8,8,8]);
 for(let i=0;i<940;i++){
 room();let a=R(0,TAU),r=R(62,84),x=13+sin(a)*r,z=-76+cos(a)*r,y=-17+R(-6,6)+x*.29;
 rock(x,y,z,R(.18,1.8))
 }flush();
 // Solar arrays and pressure vessels in low orbit
 let hub=new V(-15,-1,-23);
 for(let i=-3;i<=3;i++){
 let p=hub.clone().add(new V(i*1.38,0,0));
 tube(p,p.clone().add(new V(1.36,0,0)),.64,.64,0xe4dfcf,0,32);
 ball(...p,.14,.68,.68,0x788794,0,20);
 for(let j=0;j<8;j++)box(p.x+j*.17,p.y+.642,p.z,.04,.02,.34,0x788293)
 }
 for(let s of [-1,1])for(let j=0;j<3;j++){
 let a=hub.clone().add(new V(-2+j*2.3,0,0));
 tube(a,a.clone().add(new V(0,6.1*s,0)),.07,.07,0xdddddd);
 for(let i=0;i<19;i++)for(let k of [-1,1])box(a.x+k*.45,a.y+s*(1.1+i*.26),a.z,.84,.246,.055,0x314997)
 }
 for(let i=-3;i<=3;i++){
 let x=hub.x+i*1.12;
 box(x,-.55,-22.4,.82,.32,.33,0xf8f2ea);
 box(x,-1.25,-22.34,.76,.06,.014,0xb46f2e);
 tube(new V(x,-1,-23),new V(x,-1,-21.89),.23,.18,0xbfcfdb,0,12)
 }
 for(let side of [-1,1]){
 let a=hub.clone().add(new V(side*4.3,0,0));
 tube(a,a.clone().add(new V(0,0,3.12)),.53,.47,0xdddcd4,0,26);
 for(let i=0;i<8;i++)ball(a.x,-1,a.z+i*.41,.58,.58,.04,0xa5acb6,0,16);
 for(let j of [-1,1])tube(a,a.clone().add(new V(0,2.25*j,1.3)),.05,.04,0xcccecc);
 ball(a.x,-1,-19.85,.51,.51,.22,0xe7c298,0,16)
 }
 for(let i=0;i<24;i++){
 let x=-19.1+i*.39;
 tube(new V(x,-1.58,-22.52),new V(x+.39,-.42,-22.52),.027,.027,0xe0dedf,0,5);
 }
 let lab=flush();lab.geometry.translate(15,1,23);lab.rotation.set(.34,-.42,.66);lab.position.copy(hub);
}
function pine(x,y,z,h){
 trunks.push([x,z,h*.024+.16]);
 room();let c=pick([0x29442e,0x253b29,0x35522b,0x45643b]);
 tube(new V(x,y-.6,z),new V(x,y+h,z),h*.023,.015,0xceac82,3,7);
 const far=hypot(x,z)>40,count=far?50:138;
 for(let j=0;j<count;j++){
 let a=j*2.4+R(-.36,.36),v=j/count,w=h*(1-v*.92)*R(.14,.273),u=new V(cos(a),0,sin(a)),p=new V(x,y+h*(.16+v*.84),z),b=p.clone().addScaledVector(u,w);
 b.y-=.49*w;
 let side=new V(-u.z,0,u.x);
 for(let m=0;m<(far?1:4);m++){
 let r=m*.2,o=p.clone().lerp(b,r),tip=b.clone().addScaledVector(u,w*R(.03,.29));tip.y+=w*.12;
 let width=w*(1-r)*.46;
 if(m){o.addScaledVector(side,width*R(-.36,.36));tip.copy(o).addScaledVector(u,w*.31).addScaledVector(side,(m%2?1:-1)*width*1.4);tip.y-=w*R(.07,.21)}
 let left=o.clone().addScaledVector(side,-width),right=o.clone().addScaledVector(side,width);
 left.y-=width*1.22;right.y+=width*.33;
 sheet(left,right,tip.clone().addScaledVector(side,-width*.33),tip.clone().addScaledVector(side,width*.33),c,14,R(.63,1.46))
 }}
}
function tuft(x,y,z,r){
 for(let j=0;j<7;j++){
 let a=R(0,TAU),p=new V(x+R(-r,r),y-.06,z+R(-r,r)),b=p.clone().add(new V(sin(a)*r,r*R(1.1,2.9),cos(a)*r));
 sheet(p,p.clone().add(new V(.025,0,.013)),b,b,pick([0x8ba13a,0xc9b855,0x6d9626]),6)
 }}
function chalet(x,y,z){
 room();
 const wood=0xb7754a,log=0x714531,snow=0xe8f3ff;
 const block=(a,b,c,w,h,d,r,k=0)=>box(x+a,y+b,z+c,w,h,d,r,k);
 block(0,-.29,0,6.81,1.45,5.4,0x816e62,3);
 for(let i=0;i<22;i++){
 let w=i<12?6.2:6.2-(i-11)*.565;
 block(0,.32+i*.245,0,w,.24,5.2,wood,3)
 }
 for(let s of [-1,1]){
 let p=(a,h,b)=>new V(x+s*a,y+h,z+b);
 for(let j=0;j<2;j++){
 let u=.29*j;
 sheet(p(0,5.99+u,-3.15),p(3.72,2.6+u,-3.15),p(0,5.99+u,3.67),p(3.72,2.6+u,3.67),j?snow:log)
 }
 for(let a of [-3.15,3.67]){
 sheet(p(0,5.99,a),p(3.72,2.6,a),p(0,6.28,a),p(3.72,2.89,a),snow);
 tube(p(0,5.92,a),p(3.72,2.54,a),.14,.14,log,3)
 }
 block(s*3.72,2.76,.26,.11,.31,6.82,snow);
 for(let j=0;j<30;j++){
 let u=R(.22,3.53);
 tube(p(u,5.9-u*.915,3.61),p(u,5.9-u*.915-R(.11,.57),3.61),.038,.001,0xa1ccdb,0,5)
 }
 block(s*2.96,1.41,3.3,.2,2.9,.23,log,3);
 block(s*1.75,1.72,2.65,1.36,1.49,.18,log);
 block(s*1.75,1.72,2.756,1.18,1.3,.04,0xff8529,13);
 block(s*1.75,1.72,2.79,.075,1.4,.06,log);
 block(s*1.75,1.72,2.8,1.22,.082,.07,log);
 block(s*1.75,.98,2.85,1.59,.1,.28,snow);
 for(let a of [-1.25,1.25]){
 block(s*3.13,1.72,a,.08,1.3,1.12,0xff872d,13);
 block(s*3.18,1.72,a,.09,1.3,.075,log);
 block(s*3.19,1.72,a,.1,.08,1.18,log)
 }}
 block(0,1.54,2.69,1,2.22,.15,log,3);
 block(0,1.91,2.79,.57,.8,.05,0xff8e35,13);
 block(0,.29,3.32,6.75,.26,1.45,wood,3);
 block(0,.45,3.32,6.75,.09,1.45,snow);
 for(let i=0;i<3;i++)block(0,.3-i*.16,4.15+i*.29,2.65,.16,.34,log,3);
 block(0,4.1,2.69,1.17,1.15,.18,0xff9634,13);
 block(0,4.1,2.81,.095,1.17,.06,log);
 block(0,4.1,2.81,1.17,.079,.06,log);
 block(1.79,4.88,-1.19,.69,3.22,.78,0x775449,3);
 block(1.79,6.47,-1.19,.83,.18,.89,log);
 block(1.79,6.61,-1.19,.91,.135,.94,snow)
}
function valley(){
 terrain();

 const forest=new Map();
 for(let j=0;j<960;j++){
 let x=R(-88,88),z=R(-95,70),y=ground(x,z);
 if(abs(x+sin(z*.12)*3)<R(3.4,7)||y>24||y<.15||x>0&&x<14&&z>-6&&z<17||x>-8&&x<0&&z>5&&z<17)continue;
 let key=floor(x/24)+100*floor(z/24);
 if(!forest.has(key))forest.set(key,[]);
 let height=R(4.5,14);
 forest.get(key).push([x,y,z,height,seed]);
 let n=1+(hypot(x,z)>40?50*3:138*15);
 for(let k=0;k<n;k++)R()
 }
 let endSeed=seed;
 // Keep branch generation deterministic and cull distant trees in patches.
 for(let group of forest.values()){
 for(let [x,y,z,height,r] of group){if(clearing(x,z)||frontiers[2].some(([,u,v])=>abs(x-u)<6&&abs(z-v+4)<12))continue;seed=r;pine(x,y,z,height)}
 flush()
 }
 seed=endSeed;
 for(let i=0;i<475;i++){
 room();let x=R(-49,49),z=R(-61,45);
 if(abs(x)>3&&!(x>0&&x<13&&z>-6&&z<16))rock(x,ground(x,z),z,R(.12,1.67))
 }
 for(let j=0;j<415;j++){
 room();let z=R(-53,48),x=-3*sin(z*.12)+pick([-1,1])*R(1.8,3.27),y=ground(x,z);
 rock(x,y-.13,z,R(.07,.55))
 }
 chalet(6,.48,-2);
 for(let z of [1,4,8,13])pine(12+R(0,2),ground(12,z),z,R(8,14));
 for(let i=0;i<10;i++){
 let z=1+i*1.7,x=3.02+cos(z*.19)*.78,y=max(.25,ground(x,z));
 box(x,y+.32,z,.14,1.46,.14,0x875035,3);ball(x,y+1.06,z,.12,.08,.12,0xe4f4ff,0,7);
 if(i<9)for(let h of [.41,.85]){
 let w=z+1.7,u=3.02+cos(w*.19)*.78;
 tube(new V(x,y+h,z),new V(u,max(.25,ground(u,w))+h,w),.07,.07,0x8c6341,3)
 }}
 // Footbridge over the narrow reach
 for(let j=0;j<39;j++){
 let x=-3+j*.31,h=.94+.32*sin(j/38*PI);
 box(x,h,-15,.302,.18,2.8,0x82543a,3);box(x,h+.12,-15,.302,.084,2.8,0xeffaff);
 if(j%4===0)for(let z of [-16.28,-13.72]){
 box(x,h-.54,z,.16,3.32,.16,0x84593d,3);
 tube(new V(x,h+.93,z),new V(x+1.26,h+.93+.1*cos(j/38*PI),z),.079,.079,0x956440,3)
 }}
 flush()
}
function flakes(){
 let g=new T.BufferGeometry(),a=[];
 for(let j=0;j<9000;j++)a.push(R(-20,20),R(0,24),R(-20,20));
 g.setAttribute('position',new T.Float32BufferAttribute(a,3));
 let snow=new T.Points(g,material(`
 varying float alpha;
 void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(.93,.97,1.,alpha*(1.-smoothstep(.08,.5,r)));}
 `,`
 uniform float t,storm;uniform vec2 drift;varying float alpha;
 void main(){
 vec3 p=position;
 p.x+=drift.x+.47*sin(t+p.z);p.z+=drift.y+.46*cos(p.y+t*.7);p.y-=t*(.63+.3*sin(position.x));
 p=mod(p-cameraPosition+vec3(20.,12.,20.),vec3(40.,24.,40.))-vec3(20.,12.,20.);
 gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition+p,1.);
 float d=length(p);gl_PointSize=clamp((16.+22.*storm)/max(d,.2),1.,9.);
 alpha=(1.-smoothstep(10.,20.,d))*(.55+.34*cos(position.z*34.))*smoothstep(.2,1.,d)*step(fract(position.y*7.31),.54+.46*storm);
 }`,{transparent:true,depthWrite:false}));
 snow.frustumCulled=false;scene.add(snow)
}
function palm(x,y,z,h){
 trunks.push([x,z,h*.03+.2]);
 room();let a=R(0,TAU),u=new V(sin(a),0,cos(a)),p=new V(x,y-.4,z),o=p.clone();
 for(let i=1;i<=23;i++){
 let v=i/23,q=o.clone().addScaledVector(u,sin(v*1.8)*h*.23);q.y+=v*h;
 tube(p,q,h*(.029-.015*v),h*(.026-.014*v),0xffd9a7,3,9,R(.8,1.15));p=q
 }
 for(let i=0;i<17;i++){
 let a=i*2.4,v=new V(cos(a),0,sin(a)),side=new V(-v.z,0,v.x),w=h*R(.32,.58),c=pick([0x428228,0x7d9c27,0x316623,0xabc83a]),dip=.42+i/14;
 let at=t=>{let q=p.clone().addScaledVector(v,t*w);q.y+=w*(t*.87-t*t*dip);return q};
 for(let j=0;j<18;j++){
 let f=j/18,r=at(f),e=at(f+.057);
 tube(r,e,.032,.021,c,6,3);
 for(let s of [-1,1]){
 let tip=at(f+R(.08,.18)),l=w*.19*pow(sin(f*PI),.66);tip.addScaledVector(side,s*l);tip.y-=l*R(.38,1.11);
 sheet(r,e,tip,tip.clone().addScaledVector(v,.024*w),c,6,R(.72,1.25))
 }}
 }
 for(let j=0;j<6;j++)ball(p.x+R(-.23,.23),p.y-.22,p.z+R(-.24,.24),.16,.2,.16,0x958238,0,6)
}
function island(){
 terrain();
 for(let i=0;i<60;i++){
 let x=R(-34,49),z=R(-70,10),y=ground(x,z);if(y>.94&&volcanoHeight(x,z)<0)palm(x,y,z,R(5,12))
 }
 for(let [x,z] of [[5,1],[3,6],[7,-12],[1,-21],[-4,-26]])palm(x,ground(x,z),z,R(7,11));
 for(let i=0;i<2000;i++){
 room();let x=R(-40,51),z=R(-70,14),y=ground(x,z);if(volcanoHeight(x,z)>-.1)continue;
 if(y>1.47)tuft(x,y,z,R(.24,.52));
 if(i%7===0&&y>-.28&&x<6){
 let r=R(.22,2.55);
 if(hypot(x+20,z+30)<6)R();else rock(x,y,z,r)
 }
 }
 for(let i=0;i<26;i++){room();let x=R(29,43),z=R(-64,-47);rock(x,ground(x,z)-1,z,R(.5,2.7));if(i%2===0)palm(x,ground(x,z),z,R(4,9))}
 for(let j=0;j<120;j++){let x=R(-22,33),z=R(-51,21);if(abs(ground(x,z))<.6){room();rock(x,ground(x,z),z,R(.06,.32))}}
}
