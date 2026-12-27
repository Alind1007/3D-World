function fieldMeshes(){
 const models={};
 return function(species,phase){
 if(!models[species]){
 let [n,data]=faunaData[species],bytes=Uint8Array.from(atob(data),c=>c.charCodeAt(0));
 let words=new Int16Array(bytes.buffer,0,n*4),g=new T.BufferGeometry(),xyz=new Float32Array(n*3),ao=new Float32Array(n);
 for(let j=0;j<n;j++){
 for(let a=0;a<3;a++)xyz[j*3+a]=words[j*4+a]/5000;
 ao[j]=words[4*j+3]/30000
 }
 g.setIndex(new T.BufferAttribute(new Uint16Array(bytes.buffer,n*8),1));
 g.setAttribute('position',new T.BufferAttribute(xyz,3));g.setAttribute('cavity',new T.BufferAttribute(ao,1));g.computeVertexNormals();
 models[species]=g
 }
 const m=material(skinCoat,skinPose);
 m.defines.ANIMAL=['tiger','elephant','croc','monkey'].indexOf(species);
 m.uniforms={...uniforms,gait:{value:phase},stride:{value:1},pads:{value:channels()},solePlane:{value:channels()},bends:{value:channels()},headDrop:{value:0},lower:{value:0}};
 const root=new Node3();scene.add(root);add(models[species],m,root);
 return [root,m.uniforms]
 }
}
const skinPose=`
attribute float cavity;uniform float t,gait,stride;uniform vec4 pads[4],bends[4],solePlane[4];uniform float headDrop,lower;
varying vec3 Q,P,N;varying float ao;
void main(){
 vec3 p=position,n=normal;Q=p;ao=cavity;
 #if ANIMAL<2
 bool cat=ANIMAL==0;
 float front=step(0.,p.x),side=step(.0,p.z);
 int i=int(front*2.+side);
 vec2 hinge=cat?vec2(mix(-.587,.745,front),mix(-.258,.255,side)):
                vec2(mix(mix(-.986,-.974,side),.9452,front),mix(mix(-.5398,-.5326,front),.5124,side));
 float h=cat?.76:1.46;
 float leg=smoothstep(.014,.095,abs(p.z))*(1.-smoothstep(cat?.95:1.48,cat?1.06:1.76,p.x));
 float foot=leg*(1.-smoothstep(.09,h*.54,p.y));
 float upper=1.-smoothstep(.48*h,h,p.y);
 vec4 pad=pads[i];
 mat2 twist=mat2(cos(pad.w),-sin(pad.w),sin(pad.w),cos(pad.w));
 p.y+=foot*dot(solePlane[i].xy,p.xz-hinge);
 n.xz-=foot*solePlane[i].xy*n.y;
 p.xz+=foot*(twist*(p.xz-hinge)+hinge-p.xz);
 n.xz=mix(n.xz,twist*n.xz,foot);
 p+=foot*pad.xyz+(leg-foot)*upper*bends[i].xyz;
 if(cat){
  float weight=smoothstep(-.49,1.,position.x)*smoothstep(.08,.91,position.y);
  float a=-.70*headDrop*weight;
  mat2 bow=mat2(cos(a),sin(a),-sin(a),cos(a));
  vec2 pivot=vec2(.12,1.02);
  p.xy=bow*(p.xy-pivot)+pivot-vec2(0.,lower*weight);
  n.xy=bow*n.xy;
 }
 p.y+=(1.-upper)*(.013*sin(t*2.2+gait*.17)+stride*.021*sin(gait*2.));
 #if ANIMAL==1
 float trunk=(1.-smoothstep(.23,2.26,p.y))*smoothstep(2.09,2.33,p.x);
 p.z+=trunk*.34*sin(t*1.39+gait*.16+p.y*.68);
 p.x+=trunk*(.23+.27*sin(t*1.24+p.y*.77));
 p.y+=trunk*trunk*(.21+.22*sin(t*1.24));
 p.x+=.21*sin(t*2.16+gait*.1)*smoothstep(.72,1.34,abs(p.z));
 #endif
 #elif ANIMAL==2
 p.z+=sin(gait+p.x*2.32)*(.045+.65*pow(max(-p.x/2.85,0.),2.));
 #else
 p.y+=.013*sin(t*2.6+gait)*smoothstep(.17,.87,p.y);
 #endif
 P=(modelMatrix*vec4(p,1.)).xyz;N=mat3(modelMatrix)*n;
 gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
}`;
const skinCoat=lib+`
varying vec3 Q,N;varying float ao;
float coatMask(vec3 p,vec3 center,vec3 size){return 1.-smoothstep(.68,1.04,length((p-center)/size));}
void main(){
 if(P.y<clipWater)discard;
 vec3 n=normalize(N),v=normalize(cameraPosition-P);
 if(dot(n,v)<0.)n=-n;
 vec3 q=Q;q.z=abs(q.z);
 vec2 uv=vec2(Q.x+Q.z*.73,Q.y+Q.z*.48);
 float fine=noise(uv*534.),grainy=noise(uv*120.),h=fbm(uv*14.);
 float down=noise(vec2(uv.x+uv.y*.53,uv.y)*vec2(168.,580.));
 vec3 c;float sheen=.042;
 #if ANIMAL==0
 vec3 snow=vec3(1.,.94,.79),ink=vec3(.071,.047,.036);
 c=mix(vec3(.66,.261,.068),vec3(1.,.615,.176),.21+h*.77);
 float white=1.-smoothstep(.56,.71,q.y+.082*sin(q.x*6.)+.049*h);
 white*=1.-smoothstep(.32,.63,abs(q.x));
 white+=.51*(1.-smoothstep(.09,.185,q.y));
 white+=coatMask(q,vec3(1.28,.944,.09),vec3(.227,.129,.176))+coatMask(q,vec3(1.012,.957,.208),vec3(.19,.142,.133));
 white+=coatMask(q,vec3(1.199,1.173,.14),vec3(.11,.05,.1));
 c=mix(c,snow,clamp(white,0.,1.));
 float x=q.x,y=q.y,z=q.z;
 float u=x*6.72+y*(.14+1.5*cos(x*3.8))+.32*sin(y*6.6+x*3.)+.34*h+.085*grainy+.048*down;
 float id=floor(u+.5),sw=.104+.07*sin(id*4.5+2.*y)+.056*h;
 float bars=1.-smoothstep(sw,sw+.036,abs(fract(u+.5)-.5));
 bars*=smoothstep(.47,.81,y+.14*cos(id*13.))* (1.-smoothstep(.81,.985,x));
 bars=max(bars,(1.-smoothstep(.073,.135,abs(fract(u+.74+.2*sin(4.*y))-.5)))*smoothstep(.96,1.28,y)*(1.-smoothstep(.81,1.03,x)));
 bars+=smoothstep(.59,.85,sin(47.*y+8.*x+h*5.))*smoothstep(.12,.45,y)*(1.-smoothstep(.56,.79,y))*smoothstep(.35,.53,abs(x));
 bars+=smoothstep(.42,.76,cos(56.*x-36.*y+5.*h))*coatMask(q,vec3(.979,1.075,.201),vec3(.214,.173,.16));
 bars+=smoothstep(.22,.67,cos(69.*x+sin(z*22.)*2.+h*3.))*coatMask(q,vec3(1.105,1.276,.044),vec3(.16,.124,.125));
 bars+=coatMask(q,vec3(1.231,1.105,.132),vec3(.086,.057,.07))+coatMask(q,vec3(1.335,.946,.082),vec3(.104,.014,.115));
 bars+=smoothstep(1.262,1.302,y)*(1.-smoothstep(.994,1.04,x));
 c=mix(c,ink,clamp(bars,0.,1.));c*=.77+.41*down+.1*grainy;
 #elif ANIMAL==1
 float wrinkle=noise(vec2(uv.x*27.,(Q.y+.026*sin(Q.x*16.)+.026*h)*118.));
 float fold=abs(fract(h*4.+.19*grainy)-.5);
 c=mix(vec3(.292,.268,.257),vec3(.583,.541,.49),h);
 c*=.62+.19*grainy+.25*wrinkle+.17*fine+.18*smoothstep(.0,.137,fold);
 c*=.61+.39*smoothstep(.04,.58,q.y+h*.18);
 c=mix(c,vec3(.67,.473,.39),smoothstep(.68,1.24,q.z)*smoothstep(1.6,2.,q.y)*grainy);
 c*=1.-.5*coatMask(q,vec3(2.102,2.412,.449),vec3(.186,.098,.133));
 if(q.y<.16&&abs(q.x+.71)<.1||q.y<.16&&abs(q.x-1.174)<.1)c*=1.42;
 sheen=.08;
 #elif ANIMAL==2
 vec2 sc=vec2(q.x*16.,(q.y+q.z*.81)*24.)+.35*vec2(h,grainy);
 sc.x+=floor(sc.y)*.5;
 float scale=length(fract(sc)-.5);
 c=mix(vec3(.105,.128,.082),vec3(.417,.457,.199),h*.73+grainy*.32);
 c*=1.26-.55*smoothstep(.34,.56,scale);
 c=mix(c,vec3(.697,.628,.409)*(.63+.45*grainy),1.-smoothstep(.19,.29,q.y+.032*h));
 c*=1.-.85*smoothstep(.99,1.21,q.x)*(1.-smoothstep(.003,.021,abs(q.y-.275-.01*sin(17.*q.x))));
 sheen=.25;
 #else
 c=mix(vec3(.212,.097,.037),vec3(.714,.481,.277),h*.88+.2*grainy);
 c=mix(c,vec3(.86,.758,.601),coatMask(q,vec3(.222,.547,.028),vec3(.167,.31,.176)));
 c=mix(c,vec3(.156,.089,.066),coatMask(q,vec3(.268,.882,.035),vec3(.147,.121,.105)));
 c=mix(c,vec3(.674,.353,.255),coatMask(q,vec3(.334,.811,.037),vec3(.089,.078,.086)));
 c*=.66+.52*down+.15*fine;
 #endif
 float rim=pow(1.-max(0.,dot(n,v)),3.);
 float direct=shadow(P+n*.04)*(1.-.5*storm);
 float key=max(0.,dot(n,sun))*direct;
 sheen+=.14*wetness;
 float sky=.76+.24*n.y;
 c=c*ao*(sky*vec3(.91,.97,1.)+vec3(.67,.6,.44)*key);
 c+=sheen*pow(max(0.,dot(normalize(v+sun),n)),31.)*(.6+grainy)*direct;
 c+=rim*(.057+.13*key)*vec3(.93,1.,.88);
 gl_FragColor=vec4(mix(c,vec3(.347,.552,.516),1.-exp(-length(P-cameraPosition)*(.024+.009*storm))),1.);
}`;
function rainAnimals(){
 const spawn=fieldMeshes();
 function eyes(animal,x,y,z,r,color,dx,dy=0){
 for(let s of [-1,1]){
 let dz=s*sqrt(1-dx*dx);
 let detail=(f,size,c,k=0,lift=0)=>ball(x+dx*r*f,y+dy*r*f+lift*r,z*s+dz*r*f,r*size,r*size*.86,r*size,c,k,12);
 detail(0,1.22,0x201510);detail(.58,.72,color,21);detail(.92,.46,0x060405);detail(1.33,.152,0xffffea,21,.185)
 }
 return flush(animal)
 }
 function shadowPatch(parent,w,h){
 let g=new T.PlaneGeometry(w,h,7,5).rotateX(-PI/2);
 let shade=add(g,material(`varying vec2 U;void main(){float f=max(0.,1.-length(U*2.-1.));gl_FragColor=vec4(.012,.015,.011,.62*f*f*(3.-2.*f));}`,
 `varying vec2 U;void main(){U=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,{transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}),parent);
 const attr=g.attributes.position;
 return (x,y,z,rot,scale)=>{
 let c=cos(rot)*scale,s=sin(rot)*scale;
 for(let i=0;i<attr.count;i++){
 let u=attr.getX(i),v=attr.getZ(i);
 attr.setY(i,(surfaceY(x+c*u+s*v,z-s*u+c*v)+.04-y)/scale)
 }
 attr.needsUpdate=true
 }
 }
 function walker(x,z,scale,phase,cat=false,visit=-1){
 let [root,m]=spawn(cat?'tiger':'elephant',phase);
 root.scale.setScalar(scale);
 for(let s of [-1,1]){
 if(cat){
 ball(1.394,1.054,s*.033,.033,.033,.046,0x58312a,0,14);
 ball(1.42,1.06,s*.039,.011,.014,.015,0x201812);
 for(let k=0;k<9;k++){
 let a=[1.352-.016*(k%3),.991+.016*floor(k/3),s*.14];
 limb(a,[1.39+sin(k)*.047,.97+.019*k,s*(.29+.071*cos(k))],.0028,.0006,0xe6d9ae,21,4)
 }
 }else if(scale>.72){
 let p=[2.178,1.964,s*.362];
 for(let j=1;j<=16;j++){
 let f=j/16,b=[2.178+1.13*f,1.964-1.36*f+1.02*f*f,s*(.362+.192*f+.089*sin(f*PI))];
 limb(p,b,.114*(1.02-(f-.0625)**1.55),.114*(1.02-f**1.55),0xe6c797,38,12);p=b
 }
 }
 }
 let face=cat?eyes(root,1.265,1.109,.156,.027,0xe2aa36,.79):eyes(root,2.109,2.418,.469,.045,0x845330,.57);
 let parent=root,tail=[],r=cat?.046:.038;
 for(let i=0;i<14;i++){
 let len=cat?.088:.125;
 limb([0,.017,0],[0,-len,0],r,r*.98,cat?(i%3===1?0x291508:0xbf6b26):0x756b64,0,8);
 if(i===13)ball(0,-len,0,r*1.32,cat?.053:.174,r*1.3,0x221c18);
 let t=flush(parent);t.position.set(...(i===0?(cat?[-.967,1.01,0]:[-1.63,2.21,0]):[0,-len,0]));tail.push(t);parent=t;r*=.986
 }
 let shade=shadowPatch(root,cat?3.4:5.4,cat?1.54:3.2);
 const tick=makeWalker(x,z,scale,phase,cat,visit,root,m);
 anim.push(t=>{
 tick(t);if(!root.visible)return;
 const {x:X,y,z:Z}=root.position,rot=root.rotation.y,g=m.gait.value;
 const a=face.rotation.z=-.70*m.headDrop.value;
 face.position.x=.12*(1-cos(a))+1.02*sin(a);
 face.position.y=1.02*(1-cos(a))-.12*sin(a)-m.lower.value+.013*sin(t*2.2+g*.17)+m.stride.value*.021*sin(g*2);
 tail.forEach((o,i)=>{o.rotation.z=i===0?(cat?-1.15:-.41):(cat?.149*sin(i*.47+t*1.3)-.046:.06*sin(t*1.8+i*.24));o.rotation.x=.054*cos(t*1.73+i*.31)});
 shade(X,y,Z,rot,scale)
 })
 }
 walker(-4.5,-4,1,.19,false,0);walker(-5.46,-1.45,.49,.24,false,0);
 walker(6.25,.66,1.15,2.94,true);walker(21,-6.8,1.16,.43,true,2);
 for(let [x,z,k] of [[-54,4,1],[44,42,0],[48,47,0],[-42,-36,1],[22,-49,0],[-10,43,1]])walker(x,z,1,x,!!k);
 let wakeID=0;
 function croc(cx,cz,phase,size,main){
 let [root,m]=spawn('croc',phase);
 const trail=uniforms.wakes.value[wakeID++];
 root.scale.setScalar(size);
 for(let s of [-1,1]){
 ball(1.955,.454,s*.063,.028,.013,.021,0x171910);
 for(let i=0;i<19;i++){
 let x=1.164+i*.044,z=s*(.182-.04*(x-1.3)+.085*max(0,1-(x-1.12)*3)),h=.28+.01*cos(i);
 limb([x,h,z],[x+.004,h+(i%3===1?.054:-.033),z],.012,.001,0xf3dfaf,0)
 }
 }
 let face=eyes(root,1.229,.521,.232,.033,0xe3bc46,.35);
 anim.push(t=>{
 let u=phase+t*.164,show=main?max(0,1-abs(t-actionTime[3]-3)/3):0;
 root.position.set(cx+4.12*sin(u),-.316*size+.029*cos(u*5)+show*.102,cz+2.4*cos(u)+show*.86);
 root.visible=root.position.distanceToSquared(camera.position)<1500;
 root.rotation.y=Math.atan2(2.4*sin(u),4.12*cos(u));
 const dive=clamp((sin(.25*t+phase)-.64)*3)*(1.-show);
 root.position.y-=dive*.71;
 trail.set(root.position.x,root.position.z,root.rotation.y,(1-dive)*size);
 m.gait.value=t*3.07+phase;face.position.z=.045*sin(m.gait.value+3.07)
 })
 }
 croc(-19,-9,.1,1.18,true);croc(-19,-10.8,3.61,.81,false);croc(17,20,1.7,1.11,false);
 function troop(x,z,y,count){
 for(let j=0;j<count;j++){
 let phase=j*1.82,S=j%3===1?.76:1.11;
 let [root,m]=spawn('monkey',phase);root.scale.setScalar(S);
 ball(.371,.822,0,.014,.016,.033,0x402320);
 for(let s of [-1,1])ball(.382,.825,.014*s,.007,.005,.006,0x160d08);
 let face=eyes(root,.31,.889,.065,.024,0x9d5526,.86);
 let p=[-.186,.176,0];
 for(let i=0;i<22;i++){
 let u=i/21,q=[-.17-.35*sin(u*2.6)-.31*u,.16-.93*u+.177*sin(u*6.28),.119*sin(u*4)];
 limb(p,q,.033-.014*u,.033-.014*u,0x764624,0,8);p=q
 }
 flush(root);
 anim.push(t=>{
 let u=(t*.093+j*.33)%1,leap=clamp((u-.68)*14.3),sign=sin(t*.78+phase);
 let react=clamp((t-actionTime[4]-.22-j*.32)/.68);
 root.position.set(x+(j-(count-1)/2)*1.38+.36*sin(t*.66+phase)*sin(leap*PI),y+.145+2.65*leap*(1-leap)+2.24*react*(1-react),z);
 root.rotation.y=-1.54+sign*.64+(j%2?.3:-.25);root.visible=root.position.distanceToSquared(camera.position)<1040;
 face.position.y=.013*sin(t*2.6+phase)
 })
 }
 }
 troop(-16,11,1.48,4);troop(1,-7,4.85,3);troop(16.5,13,2.25,2)
}
// Leaf litter, wet gravel and vines close to the paths.
function undergrowth(){
 let save=seed;
 for(let j=0;j<2160;j++){
 let x=R(-8,8),z=R(-20,10),y=ground(x,z);
 if(y<-.08||y>.25&&j%3)continue;
 room();
 let a=R(0,TAU),r=R(.028,.167);
 if(j%3===0){
 ball(x,y+.016,z,r,.56*r,r*.77,pick([0x827057,0xb0a589,0x687460]),2,6);
 continue
 }
 let u=x+cos(a)*r,v=z+sin(a)*r;
 let p=new V(x,y+.033,z),q=new V(u,ground(u,v)+.067,v),b=new V(u*2-x,ground(u*2-x,v*2-z)+.033,v*2-z);
 let w=new V(-sin(a)*r*.47,0,cos(a)*r*.47);
 sheet(p,q.clone().add(w),q.clone().sub(w),b,pick([0xc49533,0x96b84b,0x9d6021,0x577f25]),31)
 }
 for(let j=0;j<36;j++){
 let x=R(-7,7),z=-7+R(-.09,.09);if(abs(x)<2.2)continue;
 let h=R(.45,3.26),p=[x,4.99,z];
 for(let k=1;k<=13;k++){
 let q=[x+.18*sin(k*.43+x),4.99-h*k/13,z+.12*cos(k*.43)];
 limb(p,q,.025,.019,0x53722c,3,6);
 let d=.26*(k%2?1:-1);
 frond(new V(...p),new V(q[0]+d,q[1]+.018,z),new V(q[0]+d*1.28,q[1]-.23,z),new V(.046,.061,.12),0x89b438);
 p=q
 }
 }
 flush();seed=save
}
function wetland(){
 undergrowth();
 for(let [x,z,y,r] of [[-16,11,1.48,3.5],[1,-7,4.85,7.56],[16.5,13,2.25,3.2]]){
 limb([x-r,y,z],[x+r,y,z],.215,.124,0x82724a,3,14);
 for(let s of [-1,1]){
 let X=x+r*s;
 limb([X+.34*s,ground(X,z)-.5,z+.19],[X,y+3.8,z],.43,.198,0x827249,3);
 limb([X,y+2,z],[X-s*r*.5,y,z],.146,.053,0xa28a68,3);
 trunks.push([X,z,.47]);
 for(let j=0;j<8;j++){
 let u=X-s*R(.1,1.3);
 limb([u,y,z],[u+.12,y-R(.42,1.6),z],.036,.005,0x8bab41,6)
 }
 }
 }
 for(let [x,z] of [[-19,-9],[17,20]]){
 for(let j=0;j<96;j++){
 let a=j*2.4,u=x+8.88*cos(a),v=z+6.15*sin(a),h=ground(u,v);room();
 if(sin(a)>.85&&abs(cos(a))<.38)continue;
 if(j%7===0&&abs(sin(a))<.83){
 treeCrown(u,h,v,11,true);trunks.push([u,v,.61]);
 for(let k=0;k<9;k++){
 let b=k*.698,A=[u+1.2*cos(b),.69,v+1.2*sin(b)];
 limb([u,1.74,v],A,.194,.092,0x6c6244,3);
 limb(A,[u+1.63*cos(b),-.89,v+1.63*sin(b)],.092,.046,0x655239,3)
 }
 }
 for(let k=0;k<12;k++){
 let b=k*2.4,X=u+.5*cos(b),Z=v+.5*sin(b),Y=max(-.2,h-.25),H=R(.51,1.49);
 limb([X,Y,Z],[X+.29*cos(b),Y+H,Z+.29*sin(b)],.036,.005,0x829431,6,4);
 if(k%6===0)limb([X+.28*cos(b),Y+H*.97,Z+.28*sin(b)],[X+.34*cos(b),Y+H*1.19,Z+.34*sin(b)],.034,.026,0x996329,3)
 }
 }
 for(let j=0;j<200;j++){
 let a=R(0,TAU),r=R(.61,.98),u=x+8*r*cos(a),v=z+5.36*r*sin(a),l=R(.067,.277);room();
 if(ground(u,v)>.01)continue;
 ball(u,.017,v,l,.026,l*.84,pick([0x7c9c40,0x5d9232,0x95ad4b]),31,9);
 if(j%12===0)for(let k=0;k<9;k++)limb([u,.04,v],[u+.122*cos(k*.698),.149+.056*sin(k*2.4),v+.122*sin(k*.698)],.047,.006,0xffbccc,0)
 }
 }
 flush()
}
// Close leaves fold along a central rib and taper towards a drip tip.
function frond(a,b,c,w,color){
 let prev=a,edgeL=a,edgeR=a;
 for(let i=1;i<=6;i++){
 let u=i/6,d=sin(PI*u),mid=a.clone().lerp(b,u).lerp(b.clone().lerp(c,u),u);
 let left=mid.clone().addScaledVector(w,d*.81),right=mid.clone().addScaledVector(w,-d*.76);
 left.y-=d*.097;right.y-=d*.079;
 sheet(prev,edgeL,mid,left,color,31,.94,u-1/6,u);sheet(edgeR,prev,right,mid,color,31,1.06,u-1/6,u);
 prev=mid;edgeL=left;edgeR=right
 }
}
function downpour(){
 let thunder=15;
 anim.push(t=>{
 if(!playing||framing||atlas.open||guide.open||pausedView()||uniforms.storm.value<.64||t<thunder)return;
 if($('#subtitles').checked)say('Thunder over the falls',2.2);
 thunder=t+28+Math.random()*27;
 snd.burst('lowpass',225,41,3.18,.63,1.7,-.52);
 snd.burst('lowpass',153,43,2.44,.53,1.26,.56,.54)
 });
 let g=new T.BufferGeometry(),a=[],data=[];
 for(let j=0;j<11000;j++){
 let x=R(-15,15),z=R(-15,15),y=R(0,19);
 for(let side of [0,1]){a.push(x,y,z);data.push(side,j%81/81)}
 }
 g.setAttribute('position',new T.Float32BufferAttribute(a,3));g.setAttribute('uv',new T.Float32BufferAttribute(data,2));
 let rain=new T.LineSegments(g,material(`varying float A;void main(){gl_FragColor=vec4(.72,.84,.91,A);}`,`
 varying float A;uniform float t,storm;
 void main(){
 float rate=9.+uv.y*6.;
 vec3 p=mod(position-cameraPosition+vec3(15.+1.4*t,-rate*t+9.5,15.),vec3(30.,19.,30.))-vec3(15.,9.5,15.);
 p.y+=uv.x*(.13+.24*uv.y);
 p.x-=p.y*(.099+.047*sin(t*.78));
 A=(.035+.158*storm)*smoothstep(.6,2.,length(p))*(1.-smoothstep(4.,15.,length(p)))*step(uv.y,.48+.52*storm);
 gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition+p,1.);
 }`,{transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
 rain.frustumCulled=false;scene.add(rain);
 anim.push(()=>{
  const count=11000*quality.rain*uniforms.storm.value*(1-.8*weather.cover);
  g.setDrawRange(0,2*floor(count));rain.visible=count>=1
 })
}
function rainforestLife(){
 rainAnimals();downpour();
 for(let j=0;j<14;j++){
 let m=new Node3();scene.add(m);
 let red=pick([0xf34116,0xe23d27,0xffac19]);
 ball(0,0,0,.27,.121,.117,red);ball(.17,.084,0,.116,.12,.122,red);
 ball(.272,.064,0,.08,.084,.081,0xf6c885);limb([-.18,0,0],[-.64,-.052,0],.082,.006,0x166cbe,0);
 let wings=[];
 for(let s of [-1,1]){
 ball(.22,.113,.09*s,.023,.024,.019,0x120e10);flush(m);
 for(let k=0;k<9;k++){
 let v=k/9;
 limb([.18-v*.36,0,0],[.116-.48*v,.07,(.53+.19*cos(v*PI))*s],.061,.024,k<3?red:k<5?0xffbb21:0x196cd3,0)
 }
 wings.push([flush(m),s])
 }
 let a=j*2.4;
 anim.push(t=>{
 let f=a+t*.38;
 m.position.set(10*sin(f),4+j*.34+sin(t+j),-7+7*cos(f));
 m.rotation.y=f;wings.forEach(([w,s])=>w.rotation.x=s*.84*sin(t*9+j))
 })
 }
 for(let j=0;j<28;j++){
 let n=new Node3();scene.add(n);
 for(let s of [-1,1])ball(.083*s,0,0,.082,.018,.11,j%2?0x29cdff:0xffbb24,21,6);
 flush(n);
 anim.push(t=>{n.visible=found(1);n.position.set(4+4*sin(j+t*.41),1.6+1.33*cos(t*.78+j*4),-17+3.7*cos(j*31+t));n.scale.x=.3+.7*abs(sin(t*11+j));n.rotation.z=.44*cos(t+j)})
 }
}
function wildAfter(){
 if(W===5)rainforestLife();else buildShade();
 let geo=new T.BufferGeometry(),a=[];
 for(let i=0;i<820;i++)a.push(R(-28,28),R(-7,10),R(-28,28));
 geo.setAttribute('position',new T.Float32BufferAttribute(a,3));
 let dots=new T.Points(geo,material(`varying float power;void main(){
 float d=length(gl_PointCoord-.5);
 gl_FragColor=vec4(vec3(1.,.86,.38),power*(1.-smoothstep(.04,.5,d)));}`,`
 uniform float t;varying float power;void main(){
 vec3 p=position+vec3(sin(t*.73+position.x),.68*sin(t+position.z),cos(t*.5+position.y));
 p=mod(p-cameraPosition+vec3(28.,8.5,28.),vec3(56.,17.,56.))-vec3(28.,8.5,28.);
 power=(.52+.48*sin(t*2.+position.z*41.))*(1.-smoothstep(6.,24.,length(p)));
 vec4 v=viewMatrix*vec4(p+cameraPosition,1.);gl_Position=projectionMatrix*v;gl_PointSize=clamp(37./max(.4,-v.z),2.,9.);
 }`,{transparent:true,depthWrite:false,blending:T.AdditiveBlending}));dots.frustumCulled=false;scene.add(dots)
}
// Hollow Parish. The lit windows, wandering grave lights and sealed well
