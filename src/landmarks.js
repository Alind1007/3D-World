function city(){
 for(let i=-3;i<=2;i++)for(let j=-3;j<=2;j++){
 room();let x=i*40,z=j*40;
 if(i===2){
 box(x+7,.14,z+20,4,.28,40,0xc6aba5);
 for(let a=0;a<40;a+=4)box(x+9,.61,z+a,.09,1.03,.09,0xe5cebd);
 box(x+9,1.12,z+20,.14,.1,40,0xffba8b,13);
 palm(x+6,.19,z+12,8);
 let u=x+R(18,28),v=z+R(3,30);
 ball(u,.25,v,1.5,.82,4,0xded6cf,0,20);box(u,6,v,.077,12,.077,0xbfae99);
 sheet(new V(u,1.8,v),new V(u,1.8,v-3.5),new V(u,11.7,v),new V(u,11.7,v),0xfff5dc);
 sheet(new V(u,2.2,v+.36),new V(u,2.2,v+3),new V(u,10,v+.36),new V(u,10,v+.36),0xffc69a);
 continue
 }
 box(x+20,.11,z+20,28,.22,28,0xa6a2a1);
 for(let u of [13.7,26.3])for(let v of [13.7,26.3]){
 let h=R(13,78);if(i===0&&j===0)h=R(7,18);
 let b=x+u,a=z+v,c=pick([0x594862,0x849094,0x545c68,0x454461]),neon=pick([0x12ecff,0xff3174,0xffbd63]);
 box(b,h*.5,a,12,h,12,c,12);
 box(b,h,a,12.18,.23,12.18,neon,13);
 box(b,h+.9,a,7,1.9,7,c);
 for(let m of (j%2===0?[3.3,3.7,4.1]:[5.8]))box(b,m,a,12.5,.068,12.5,neon,13);
 for(let s of [-1,1]){
 box(b+5.99*s,h/2,a, .24,h,12.05,c,12);
 box(b+6.12*s,h/2,a+5.8,.14,h,.26,c)
 }
 }
 for(let s of [8,31]){
 let p=new V(x+6,.1,z+s),q=p.clone();q.y=6;tube(p,q,.088,.06,0x1b1e23);
 tube(q,q.clone().add(new V(-2,.62,0)),.08,.06,0x333044);
 box(x+4,6.55,z+s,1,.16,.43,0xffe7a5,13)
 }
 if(abs(x)<78&&abs(z)<85)palm(x+6.55,.22,z+21,R(7,12))
 }

 flush();
 for(let lane of [-1,1])for(let i=0;i<12;i++){
 let x=0,z=0,c=pick([0xae1831,0xe8dcb9,0x335cae,0x474355]);
 box(0,.52,0,1.86,.55,4.12,c);
 box(0,.84,-.22,1.78,.18,3.97,c);
 for(let s of [-1,1]){
 box(s*.64,.66,2.075,.46,.13,.06,0xff1422,13);
 box(s*.62,.67,-2.09,.53,.15,.05,0xffefaf,13);
 for(let a of [-1,1]){
 tube(new V(.77*s,.355,1.27*a),new V(1*s,.355,1.27*a),.355,.355,0x18151d,0,18);
 ball(1*s,.355,1.27*a,.033,.23,.23,0x787681,0,12)
 }
 sheet(new V(s*.86,.9,-1.5),new V(s*.86,.9,1.52),new V(s*.73,1.4,-.68),new V(s*.73,1.4,.86),0x15192a);
 sheet(new V(-.86,.9,s*1.52),new V(.86,.9,s*1.52),new V(-.73,1.4,s*.78),new V(.73,1.4,s*.78),0x21203b);
 }
 box(0,1.41,.064,1.49,.11,1.64,c);
 box(0,.44,2.08,.49,.14,.04,0xedeada);
 let car=flush();car.rotation.y=lane===1?0:PI;
 anim.push(t=>car.position.set(3.87*lane+(i%3-1)*40,0,lane*(100-(i*51+88+t*5)%200)))
 }
}
function harbor(){
 // Boardwalk, mooring posts and ropes
 for(let j=0;j<51;j++){
 let x=8+j*.34;
 box(x,.94,-11,.326,.13,2.41,0xffdfa1,3);
 if(j%5===0){
 for(let s of [-1,1]){
 let z=-11+1.08*s; tube(new V(x,-4,z),new V(x,1.78,z),.146,.122,0xa77e54,3,10);
 ball(x,1.78,z,.124,.031,.124,0x886947,0,8);
 if(j<50)for(let k=0;k<9;k++){
 let point=k=>new V(x+1.7*k/9,1.58-.25*sin(PI*k/9),z);
 tube(point(k),point(k+1),.021,.021,0xeedca6,0,4)
 }}
 }}
 for(let a=0;a<8;a++){
 let x=23+a*10;
 rock(x,-1,-93+5*sin(a),R(4,10))
 }
 flush()
}
function lagoon(){
 for(let j=0;j<3;j++){
 let h=R(7,11);
 for(let i=0;i<11;i++)box(0,.12*i,0,1.15+.16*i,.138,4.4+.3*i,i<4?0x244968:0xffffea);
 box(0,1.58,1,1.65,.62,1.97,0xfffdf7);box(0,1.78,1,1.69,.2,1.99,0x273e51);
 tube(new V(0,1,0),new V(0,h,0),.069,.045,0xbac1bd);
 for(let s of [-1,1])for(let k=0;k<12;k++){
 let sail=(i,t)=>new V(sin(t*PI)*.39*(1-i/12),2.13+(h-2.48)*i/12,s*(.12+t*(1-i/12)*3.38));
 sheet(sail(k,0),sail(k,.51),sail(k+1,0),sail(k+1,.51),k===2?0x2b638a:0xfffbea);
 sheet(sail(k,.51),sail(k,1),sail(k+1,.51),sail(k+1,1),k===2?0x2b638a:0xfffbea)
 }
 let ship=flush(),x=[31,52,-40][j],z=[-17,-35,-9][j];
 anim.push(t=>{ship.position.set(x+(j===0&&found(0)?10*sin((t-actionTime[0])*.16):0),-.54+.12*sin(t+j),z);ship.rotation.set(.031*cos(t*1.33+j),.94+j+.083*sin(.31*t),.062*sin(t*.8+j))})
 }
 for(let j=0;j<19;j++){
 for(let s of [-1,1]){
 const a=new V(0,0,0),b=new V(-.29,-.07,0),c=new V(.12,.23,.46*s),d=new V(-.36,.04,1.06*s);
 sheet(a,b,c,c,0xe6ded0,9);sheet(c,new V(-.09,.16,.46*s),d,d,0x4e5358,9)
 }
 let bird=flush();bird.scale.setScalar(R(.48,.85));
 anim.push(t=>{let a=t*.19+j*.37;bird.position.set(23+18*sin(a),10+5*sin(j)+sin(a*3),-14+16*cos(a));bird.rotation.y=a})
 }
}
function medusae(){
 const skin=material(lib+`
 varying vec3 N;
 varying vec2 st;
 void main(){
 vec3 v=P-cameraPosition;
 float rim=pow(1.-abs(dot(normalize(N),normalize(v))),2.);
 float rib=pow(abs(sin(st.x*37.699)),17.);
 float glow=.13+.65*rim+.2*rib;
 vec3 rgb=mix(vec3(.51,.34,1.),vec3(.54,1.,1.),st.y);
 gl_FragColor=vec4(rgb,glow*exp(-length(v)*.054));
 }`,`
 varying vec3 P,N;varying vec2 st;uniform float t;
 void main(){
 vec3 p=position;
 float beat=sin(2.6*t+modelMatrix[3].z);
 if(p.y<0.)p.xz+=vec2(.09*sin(p.y*4.+t*1.64),.086*cos(p.y*3.+t))*p.y;
 else p.xz*=1.+.13*beat;
 p.y+=.06*beat;
 P=(modelMatrix*vec4(p,1.)).xyz;N=normalize(mat3(modelMatrix)*normal);st=uv;
 gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
 }`,{transparent:true,depthWrite:false,blending:T.AdditiveBlending});
 for(let j=0;j<=22;j++)for(let i=0;i<=64;i++){
 let a=i*TAU/64,b=j*1.75/22,r=.46*sin(b)*(1+.035*sin(a*12));
 if(j<22&&i<64)join(idx,65);
 pt(r*cos(a),.1+.44*cos(b),r*sin(a),cos(a)*sin(b),cos(b),sin(a)*sin(b),0xffffff,0,1,i/64,j/22)
 }
 for(let i=0;i<20;i++){
 let a=i*TAU/20,r=R(.08,.39),y=-R(.64,1.56);
 tube(new V(r*cos(a),.1,r*sin(a)),new V(r*cos(a),y,r*sin(a)),.011,.002,0xffffff,0,4)
 }
 let jelly=flush();jelly.material=skin;
 for(let j=0;j<26;j++){
 let f=j?jelly.clone():jelly;scene.add(f);
 let x=j<3?R(-6,-2.1):R(-21,22),y=R(1.4,6),z=j<3?R(-7,-2):R(-36,19);
 f.scale.setScalar(R(.53,1.48));
 anim.push(t=>f.position.set(x+.79*sin(.39*t+j),y+.63*sin(.68*t+j),z+.46*cos(.31*t+j)))
 }
 const g=new T.BufferGeometry(),b=[];
 for(let j=0;j<450;j++)b.push(R(-.24,.24)+[-2.6,3.6,5.2][j%3],R(0,18),R(-.23,.23)+[1,-7,-31][j%3]);
 g.setAttribute('position',new T.Float32BufferAttribute(b,3));
 let air=new T.Points(g,material(`varying float alpha;void main(){
 vec2 p=gl_PointCoord-.5;float r=length(p);
 float light=exp(-pow((r-.38)*13.,2.))*.61+exp(-80.*dot(p+.19,p+.19));
 gl_FragColor=vec4(.64,.88,1.,light*alpha);}`,`
 uniform float t;varying float alpha;
 void main(){
 vec3 p=position;
 p.y=mod(p.y+t*(1.23+fract(p.x)),18.)-4.;
 p.x+=.14*sin(p.y*1.57+t+p.z);p.z+=.21*sin(t+p.y);
 vec4 v=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;
 gl_PointSize=clamp((17.+42.*fract(position.y))/max(.1,-v.z),1.,32.);
 alpha=.69*exp(-length(v.xyz)*.055);
 }`,{transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
 scene.add(air)
}

function storefronts(){
 const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=2048;
 const ctx=canvas.getContext('2d');
 let labels=['SOLANA','MIDNIGHT','OCEAN  CLUB','CINEMA','VISTA','SUNDOWN','PALMS','BAY MOTEL'];
 for(let j=0;j<8;j++){
 let shade=['#ef337c','#00eaff','#ffbd42','#6befff'][j%4],y=j*256;
 ctx.fillStyle='#14101e';ctx.fillRect(0,y,1024,256);
 ctx.lineWidth=6;ctx.strokeStyle=shade;ctx.shadowBlur=24;ctx.shadowColor=shade;
 ctx.strokeRect(16,y+16,992,224);
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fff3ec';
 ctx.font=j%2?'bold 132px sans-serif':'italic bold 158px serif';
 for(let n=0;n<3;n++)ctx.fillText(labels[j],512,y+143,920)
 }
 const map=new T.CanvasTexture(canvas);map.anisotropy=4;
 U('signs',map);
 for(let i=-2;i<=1;i++)for(let j=-2;j<=1;j++){
 room();let x=i*40,z=j*40;
 for(let s of [-1,1]){
 let pole=new V(x+5.48*s,.1,z-6.5*s),top=pole.clone();top.y=5.4;
 tube(pole,top,.115,.083,0x263249,0,8);
 tube(top,top.clone().add(new V(-3.46*s,0,0)),.086,.056,0x263249);
 let X=x+2.32*s,Z=z-6.5*s;
 box(X,4.78,Z,.57,1.52,.49,0x1c1823);
 for(let k=0;k<3;k++)for(let d of [-1,1])ball(X,5.25-k*.46,Z+d*.254,.166,.166,.05,[0xff2012,0x22140b,0x093526][k],k?0:13,12);
 for(let n=0;n<2;n++){
 let y=4.36+n*.16,a=x+s*6.66,b=z+12.45+n*14;
 let label=((i*3+j+n*2+16)+(s>0?2:1))%8;
 box(a,y,b,.16,1.33,4.85,0x1f1022);
 sheet(new V(a-s*.09,y-.6,b-2.4*s),new V(a-s*.09,y-.6,b+2.4*s),new V(a-s*.09,y+.6,b-2.4*s),new V(a-s*.09,y+.6,b+2.4*s),0xffffff,20,1,1-(label+1)/8,1-label/8);
 for(let k=-2;k<=2;k++){
 let q=b+2.15*k;
 box(a+s*.45,1.63,q,.16,2.84,.19,0x51445c);
 box(a+s*.3,3.11,q,.82,.2,2.18,0x282234);
 box(a+s*.33,2.98,q,.47,.037,1.62,0xffb56a,13)
 }
 }
 for(let m=0;m<2;m++){
 let a=x+5.88*s,b=z+10+17*m;
 box(a,.53,b,.69,1.04,.8,0x1d2637);
 box(a,.92,b,.72,.07,.84,0x897a78);
 box(a,.22,b,.79,.12,.94,0x777481)
 }
 }
 }
 flush();
}
function rain(){
 let geo=new T.BufferGeometry(),a=[];
 for(let i=0;i<2600;i++){
 let x=R(-19,19),y=R(0,15),z=R(-19,19);
 a.push(x,y,z,x,y+.23,z)
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(a,3));
 let m=material(`varying float alpha;void main(){gl_FragColor=vec4(.83,.88,1.,alpha);}`,`
 uniform float t;varying float alpha;
 void main(){
 vec3 p=mod(position-cameraPosition+vec3(19.,-t*10.,19.),vec3(38.,15.,38.))-vec3(19.,2.,19.);
 p.x+=p.y*.11;
 alpha=.13*(1.-smoothstep(6.,18.,length(p)))*step(-1.5,p.y)*step(p.y,12.5);
 gl_Position=projectionMatrix*viewMatrix*vec4(p+cameraPosition,1.);
 }`,{transparent:true,depthWrite:false,blending:T.AdditiveBlending});
 let rain=new T.LineSegments(geo,m);rain.frustumCulled=false;scene.add(rain)
}
// Each entry has an approach point, a focus point and a field action.
const sites=[
 [['Pearl Grotto',-17,-12,-1.8,'Open the sunken chest','Swim through the turquoise passage. Follow the golden vents to a chest on the sand.',-17,-16,-2.7],
 ['Driftwood wreck',3,-19,2.7,'Signal the rescue flare','Find the broken masts beyond the stone arch and launch a distress flare.',5,-28,3.4],
 ['Violet Hollow',18,-11,-1.6,'Wake the crystal garden','Enter the eastern tunnel. Its mineral spires pulse when you touch the largest cluster.',18,-15,-1.6]],
 [['Helios laboratory',-12,-16,1,'Power the array','Approach the silver station and bring its solar panels online.',-15,-23,-1],
 ['Orbital gate',32,-19,8,'Ignite the gate','Find the suspended rings and energize their plasma core.',36,-26,8],
 ['Perseid lookout',-55,-46,17,'Call a meteor shower','Fly beyond the station and face the dark sky above the Moon.',-46,-72,36]],
 [['Hearth cabin',5,4,0,'Light the fire pit','Find the lanterns beside the porch. Light a fire to warm the bank.',6,2,1.3],
 ['Frost bridge',1,-10,0,'Light the crossing','Follow the river to the timber bridge and turn on its lanterns.',3,-16,2.25],
 ['Aurora ridge',-8,-59.4,0,'Reveal the northern lights','Travel upstream to the stone cairn. Look above the pines for a ribbon of light.',-8,-90,16]],
 [['Lagoon jetty',21,-11,0,'Launch the sailboat','Walk out to the mooring posts and set the nearest sailboat in motion.',31,-17,3],
 ['North light',34,-29,0,'Start the lighthouse','Cross the lagoon to the striped tower and turn on its rotating lamp.',36,-42,8],
 ['Ember caldera',-20,-30,0,'Trigger an eruption','Reach the black sand below the crater and watch the lava fountains.',-30,-48,14]],
 [['Midnight arcade',1,19,0,'Remix the neon','Find the projecting signs on the east side of the first boulevard. Change the city lights.',7,13,3.5],
 ['Skywheel pier',80,0,0,'Start the wheel','Take the eastbound road to the waterfront and start the observation wheel.',93,-7,11],
 ['Sunset junction',-40,-40,0,'Launch the fireworks','Reach the western intersection and light up the skyline.',-40,-65,23]]
,[
 ['Elephant Ford',-3,3,0,'Call the herd','Watch the riverbank. Call the elephants and wait for their reply.',-4,-3,2.2],
 ['Mist Falls',5,-15,0,'Release the butterflies','Look for the spray beneath the cascade and release a cloud of butterflies.',4,-23,4.2],
 ['Tiger Clearing',21,1,0,'Summon the tiger','Follow the tracks east and call the striped hunter to the clearing.',21,-5,1.43],
 ['Crocodile Marsh',-19,-1.65,0,'Disturb the water','Watch the ripples beside the lily pads. Tap the water to draw a crocodile to the surface.',-19,-8,.27],
 ['Macaque Grove',-16,15,0,'Call the troop','Look for the troop on the fallen tree. Call once and watch them jump in reply.',-16,11,2.21]
],[
 ['Hollow Chapel',0,-7,0,'Light the windows','Approach the pointed windows and light the old sanctuary.',0,-17,5],
 ['Raven Cemetery',-20,3,0,'Wake the graves','Follow the stones west. Raise the lights of the lost.',-20,-3,2],
 ['Witch’s Well',22,-6,0,'Seal the well','Find the roofed well beyond the eastern trees and seal its red glow.',22,-12,2]
]
];
const storageKey='meridian-discoveries-1';
let finds=new Set();
try{let a=JSON.parse(localStorage.getItem(storageKey));if(Array.isArray(a))finds=new Set(a.filter(i=>Number.isInteger(i)&&i>=0&&i<23))}catch{}
let chosen=0,trail=[],pilot=false,routeTimer=0,flashEnd=0,chartTime=0,navGrid,relief,arrived=false,settling=0;
// Preserve original photo and discovery keys when extending a region.
const siteID=i=>W===5&&i>=3?21+i-3:3*W+i;
const siteCount=()=>destinations[W].length;
const actionTime=[-100,-100,-100,-100,-100],found=i=>dive.on?!!dive.done[i]:W===2&&quest.on?!!quest.done[i]:finds.has(siteID(i));
const region=[[-84,-84,168],[-300,-340,600],[-126,-126,252],[-121,-121,242],[-246,-207,414],[-80,-80,160],[-80,-80,160]];
const west=-17,east=18;
function tunnelFloor(x,z,base){
 let dx=min(abs(x-west),abs(x-east)),k=clamp((8-dx)*.33)*clamp((7-z)*.25)*clamp((z+30)*.25);
 return base*(1-k)+(-3.85+.13*sin(x*1.5+z*.7)+.06*cos(z*3))*k
}
function tunnelBarrier(p,ox,oy,oz){
 for(let center of [west,east]){
 let x=abs(p.x-center),old=abs(ox-center);
 if(p.z>0||p.z< -25||x>=6.4)continue;
 let inside=old<3.42&&oy<2.85;
 if(inside){
 p.x=clamp(p.x,center-3.36,center+3.36);
 p.y=min(p.y,2.7-.28*(p.x-center)**2);
 }else if(old>=6.4&&p.y<4.9){p.x=center+Math.sign(ox-center)*6.41}
 else if((oz>=0||oz<=-25)&&p.y<4.9){p.z=oz}
 else p.y=max(p.y,4.9)
 }}
function grotto(x,c){
 // Two irregular concentric vaults, joined by a rocky lip at both ends.
 for(let k=0;k<2;k++){
 room();
 for(let i=0;i<=100;i++)for(let j=0;j<=48;j++){
 let a=j/48*PI,z=-i*.25;
 let ridge=.26*sin(7*a+z)*cos(z*.57-5*a)+.15*cos(16*a-2*z)+.07*sin(33*a+z*4);
 let r=4.42+k*1.92+ridge;
 if(i<100&&j<48)join(idx,49);
 pt(x+r*cos(a),-4.46+(7.93+k*1.59+ridge)*sin(a),z,cos(a),.7*sin(a),ridge,0x648390,2,1)
 }}
 for(let z of [0,-25])for(let i=0;i<=25;i++){
 let a=i/25*PI;
 ball(x+5.38*cos(a),-4.36+8.71*sin(a),z,1.17,1.16,1.24,0x81a1a8,2,12)
 }
 for(let i=0;i<134;i++){
 room();let z=R(-24,-.5),s=pick([-1,1]),a=R(-2.64,2.64);
 let top=3.54-.226*a*a;
 tube(new V(x+a,top+.64,z),new V(x+a+.16,top-R(.15,1.28),z+.21),R(.16,.46),.018,0x7796a0,2,7);
 ball(x+s*3.9,-3.47,z,R(.58,1.14),R(.6,2.1),1.06,0x648690,2,8);
 let p=new V(x+s*R(2.94,3.7),-3.44,z);
 tube(p,p.clone().add(new V(-s*.38,R(.48,1.68),.09)),.14,.012,c,21,5);
 if(i%4===0)ball(x+s*3.57,R(-1.74,.48),z,.19,.09,.15,c,21,8)
 }
 for(let s of [-1,1])for(let j=0;j<11;j++){
 room();ball(x+s*6.2,-2.75,-j*2.37,2.07,R(2,4),2.12,0x738994,2,14)
 }
 flush()
}
function treasure(){
 let y=ground(west,-16)+.04;
 box(west,y+.4,-16,1.82,.79,1.06,0xce6d21,3);
 for(let y1 of [.08,.77])box(west,y+y1,-16,1.94,.082,1.14,0xffca54,21);
 for(let j=0;j<5;j++)box(west,y+.15+.13*j,-15.46,1.72,.111,.053,0xc68e56,3);
 for(let a of [-.78,.78])box(west+a,y+.43,-16,.11,.9,1.12,0xf4b543,21);
 for(let j=0;j<97;j++)ball(west+R(-.76,.76),y+R(.79,.93),-16+R(-.44,.44),.1,.048,.1,pick([0xffad23,0xffef85]),21,7);
 flush();
 box(0,.17,.52,1.87,.4,1.12,0xcd7124,3);box(0,-.035,.52,1.82,.025,1.06,0x4a2326);
 for(let a of [-.78,0,.78])box(a,.16,.52,.11,.47,1.15,0xffc151,21);
 box(0,.02,1.12,.25,.3,.06,0xffdf6d,21);
 const lid=flush();lid.position.set(west,y+.93,-16.52);
 anim.push(t=>lid.rotation.x=found(0)?-1.97*clamp((t-actionTime[0])*1.3):0);
 for(let j=0;j<33;j++){
 let p=new V(east+R(-1.6,1.6),-3.93,-15+R(-1,1));
 tube(p,p.clone().add(new V(R(-.6,.6),R(1.3,3.9),.13)),R(.12,.34),.012,pick([0xe26aff,0x9f61ff,0xb533d6]),22,6)
 }flush()
}
function volcanoHeight(x,z){
 let r=hypot(x+30,z+48);
 return max(-4,min(15-r*.84,7+r*1.7)+.48*sin(.87*x+.43*z)*cos(z*.61)+.15*sin(x*2-z))
}
function coast(){
 // A caldera with a recessed lake and incandescent seams.
 for(let i=0;i<7;i++){
 let a=i*.92;
 for(let j=0;j<44;j++){
 let r=3+j*.26;
 const v=(d,u)=>{let b=a+.049*sin(d*1.5+i)+u/d,x=-30+d*cos(b),z=-48+d*sin(b);return new V(x,volcanoHeight(x,z)+.11,z)};
 sheet(v(r,-.095),v(r,.09),v(r+.26,-.095),v(r+.26,.09),0xff5021,23)
 }}
 ball(-30,10.72,-48,2.61,.31,2.61,0xff8623,23,44);
 let y=ground(36,-42);
 for(let j=0;j<8;j++){
 let p=new V(36,y+j*1.3,-42);
 tube(p,p.clone().add(new V(0,1.31,0)),2.48-j*.135,2.35-j*.135,j%2?0xc53523:0xfaf2d5,0,36)
 }
 ball(36,y+10.48,-42,1.95,.22,1.95,0x27384a,0,24);
 for(let j=0;j<10;j++){
 let a=j*TAU/10;
 box(36+1.14*cos(a),y+11.35,-42+1.14*sin(a),.11,1.72,.11,0x263447)
 }
 ball(36,y+11.38,-42,.79,.83,.79,0xffcd59,24,22);
 tube(new V(36,y+12.13,-42),new V(36,y+13.83,-42),1.57,0,0xc1362d,0,32);
 flush();
 let beam=add(new T.ConeGeometry(2.4,32,24,1,true).translate(0,-16,0).rotateZ(PI/2),material(`varying vec2 st;void main(){gl_FragColor=vec4(1.,.84,.39,.29*pow(st.y,2.));}`,vertex,{transparent:true,blending:T.AdditiveBlending,depthWrite:false}));
 beam.position.set(36,y+11.38,-42);
 anim.push(t=>{beam.visible=found(1);beam.rotation.y=t*1.5})
}
function ridge(){
 let x=6,z=2,y=ground(x,z)+.23;
 for(let i=0;i<13;i++){
 let a=i*TAU/13;
 ball(x+.56*cos(a),y,z+.56*sin(a),.23,.25,.22,0x58433c,0,9);
 tube(new V(x+.46*cos(a),y,z+.46*sin(a)),new V(x,y+.55,z),.089,.04,0x875335,3)
 }
 for(let j=0;j<7;j++)for(let z of [-16.25,-13.75]){
 let x=-3+j*1.91;
 box(x,2.37,z,.23,.42,.23,0xffad3c,24);
 box(x,2.62,z,.31,.12,.31,0x64462b)
 }
 let base=ground(-8,-62);
 for(let i=0;i<6;i++)ball(-8,base+i*.36,-62,1.15-i*.13,.29,1.02-i*.11,0x8d99a3,2,15);flush()
}
function ringParts(x,y,z,r,color,k,count){
 for(let i=0;i<count;i++){
 let point=a=>new V(x+r*cos(a),y+r*sin(a),z);
 tube(point(i*TAU/count),point((i+1)*TAU/count),.12,.12,color,k,7)
 }}
function station(){
 for(let z of [-26,-27,-28]){
 ringParts(36,8,z,4.8,0x8797a3,0,52);ringParts(36,8,z,4.56,0x3de6ff,24,52);
 }
 for(let j=0;j<12;j++)box(36+4.91*sin(j*TAU/12),8+4.91*cos(j*TAU/12),-27,.64,.64,2.74,0x8b9bae);
 ball(-55,17,-50,2.6,1.1,2.1,0x758399,2,18);
 ringParts(-55,18,-50,1.24,0xffb447,21,23);
 flush()
}
function wheel(){
 for(let s of [-1,1])tube(new V(93+s*6,0,-7),new V(93,12,-7),.49,.36,0x9298ac);
 flush();
 for(let z of [-.66,.66])ringParts(0,0,z,10,0xff4395,21,72);
 for(let i=0;i<24;i++){
 let a=TAU*i/24,x=10*cos(a),y=10*sin(a);
 tube(new V(0,0,0),new V(x,y,0),.07,.04,0x62fcfa,21,5);
 ball(x,y,0,.76,.65,.74,0x17233e,0,10);
 ball(x,y,0,.78,.34,.77,0xffbf62,21,10)
 }
 let f=flush();f.position.set(93,12,-7);f.rotation.order='YXZ';f.rotation.y=-.91;
 anim.push(t=>f.rotation.z=found(1)?t*.244:0)
}
// Particle emitters are evaluated on the GPU. Local time restarts on replay.
function sparks(index,x,y,z,type,n){
 const geo=new T.BufferGeometry(),seeds=[];
 for(let i=0;i<n;i++)seeds.push(R(),R(),R());
 geo.setAttribute('position',new T.Float32BufferAttribute(seeds,3));
 let mat=material(`
 varying vec3 rgb; varying float A;
 void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(rgb,A*(1.-smoothstep(.04,.51,r)));}`,`
 uniform float age;
 varying float A;varying vec3 rgb;
 void main(){
 float u=fract(age*rate+position.y);
 float a=position.x*6.28318;
 vec3 d=vec3(cos(a),0.,sin(a));
 vec3 p=vec3(0.);
 A=1.-u;rgb=mix(vec3(1.,.16,.025),vec3(1.,.93,.24),position.z);
 float size=100.;
 #if FX==0
 p=d*position.z*.72+vec3(0.,u*2.3,0.);size=39.;
 #elif FX==1
 p=d*(1.+u*4.)*position.z+vec3(0.,13.*u,0.);
 rgb=vec3(.19,1.,.95);size=96.;
 #elif FX==2
 p=vec3(4.5*sin(a),4.5*cos(a),u*8.);p.xy*=.58+.42*cos(u*6.28);
 rgb=vec3(.21,.83,1.);size=82.;
 #elif FX==3
 float group=floor(position.x*26.);
 float tail=fract(position.x*26.);
 u=fract(age*.35+fract(group*.561)-tail*.082);
 p=vec3(37.*sin(group*28.)+u*26.,22.+sin(group*3.)*9.-u*18.,-6.+cos(group*3.)*6.);
 A=(1.-tail)*sin(3.14159*u);
 rgb=vec3(.72,.89,1.);size=97.;
 #elif FX==4
 p=d*(.11+.36*position.z)*(1.-u)+vec3(.06*sin(8.*u+age),1.38*u,0.);
 size=42.;rgb=mix(vec3(1.,.55,.08),vec3(.91,.05,.0),u);
 #elif FX==5
 p=d*position.z*(1.+u*17.)+vec3(0.,(54.+position.z*24.)*u-78.*u*u,0.);
 size=218.;
 #elif FX==6
 float h=floor(position.y*6.);
 u=fract(age*.45+h/6.);
 float b=position.z*2.-1.;
 p=vec3(sin(h*17.)*4.,2.+cos(h*36.)*6.,-h)+vec3(d.x*sqrt(1.-b*b),b,d.z*sqrt(1.-b*b))*sqrt(u)*9.;
 p.y-=u*u*7.;
 rgb=.56+.44*cos(h*11.+vec3(.3,2.5,4.6));A=1.-u;size=181.;
 #endif
 vec4 v=modelViewMatrix*vec4(p,1.);
 gl_Position=projectionMatrix*v;gl_PointSize=clamp(size/max(1.,-v.z),1.,23.);
 }`,{defines:{FX:type,rate:['.42','.4','.6','.6','1.2','.34','.45'][type]},uniforms:{age:{value:0}},transparent:true,depthWrite:false,blending:T.AdditiveBlending});
 let dust=new T.Points(geo,mat);scene.add(dust);dust.frustumCulled=false;dust.position.set(x,y,z);
 anim.push(t=>{dust.visible=found(index);mat.uniforms.age.value=t-actionTime[index]})
}
function landmarks(){
 U('flags',new V());actionTime.fill(-100);
 if(W===0){
 grotto(west,0x26f9dd);grotto(east,0xb867ff);treasure();
 sparks(0,west,-2.89,-16,0,122);sparks(1,5,1,-27,1,490)
 }
 if(W===1){
 station();sparks(1,36,8,-28,2,1900);sparks(2,-49,19,-64,3,2300)
 }
 if(W===2){ridge();winterLevel();sparks(0,6,ground(6,2)+.5,2,4,90)}
 if(W===3){coast();sparks(2,-30,10.8,-48,5,1240)}
 if(W===4){wheel();sparks(2,-40,22,-65,6,3900)}
 anim.push(t=>uniforms.flags.value.set(...[0,1,2].map(i=>{
 let j=W===2&&quest.on&&i===2?4:i;return found(j)?clamp((t-actionTime[j])*(j===4?.19:1.45)):0
 })))
}
