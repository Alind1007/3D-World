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
