const target=new T.WebGLRenderTarget(3072,3072,{depthTexture:new T.DepthTexture(3072,3072)});
const buffer=new T.WebGLRenderTarget(1,1,{depthTexture:new T.DepthTexture(1,1),samples:2});
const reflectTarget=new T.WebGLRenderTarget(640,360);
let mirrorCamera=camera.clone(),reflectionDirty=true;
let post=new T.Scene(),flatCamera=new T.Camera(),quad,skybox;
function shadows(){
 let cam=new T.OrthographicCamera(-56,56,56,-56,.5,240);
 cam.position.copy(uniforms.sun.value).multiplyScalar(120);cam.lookAt(0,0,0);cam.updateMatrixWorld();
 uniforms.shadowMat.value.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
 scene.overrideMaterial=new T.MeshBasicMaterial({side:T.DoubleSide});
 renderer.setRenderTarget(target);renderer.render(scene,cam);renderer.setRenderTarget(null);
 scene.overrideMaterial.dispose();scene.overrideMaterial=null;
}
function clear(){
spectre=null;navGrid=null;relief=null;trunks.length=0;reflectionDirty=true;
 uniforms.signs?.value.dispose();
 if(main)for(let texture of maps)texture.dispose();
 let gs=new Set(),ms=new Set();
 scene.traverse(o=>{if(o.geometry)gs.add(o.geometry);if(o.material)ms.add(o.material)});
 gs.forEach(g=>g.dispose());ms.forEach(m=>m.dispose());scene.clear();if(quad){quad.geometry.dispose();quad.material.dispose()}
 post.clear();anim=[];rocks=[];sea=null;time=0
}
function reset(){
 reflectionDirty=true;zoom=0;camera.fov=63;camera.updateProjectionMatrix();
 yaw=[0,0,0,-.14,0,0,0][W];pitch=[.065,.01,-.04,-.08,.11,.07,.145][W];
 camera.position.set(...[[0,.15,7],[0,0,2],[0,1.84,14],[9,2.25,6],[0,1.85,28],[0,ground(0,9)+1.74,9],[0,ground(0,10)+1.74,10]][W]);
 stop()
}
// In the level, R returns to the last fire instead of the start.
function unstick(){if(quest.on&&!quest.cut&&quest.step>0){stop();let s=story[quest.step-1];camera.position.set(s[1],navHeight(s[1],s[2]),s[2])}else reset()}
function build(i){
 clear();W=i;
 $('h1').textContent=names[i];$('#index').textContent='World 0'+(i+1)+' / 07'+(i===2?'  ·  The Long Night':i===0?'  ·  Echoes Below':i===5?'  ·  Monsoon season':'');seed=45678;reset();
 uniforms={};
 let sun=new V(...[[.32,.69,-.59],[-.77,.41,.58],[.59,.37,-.76],[.56,.74,-.41],[.37,.24,-.78],[.28,.68,-.62],[-.33,.53,-.82]][W]).normalize();
 U('filmMode',0);U('echo',-1);U('storm',0);U('dusk',0);U('cold',0);U('drift',new T.Vector2());U('fires',Array.from({length:3},()=>new target.viewport.constructor(0,0,0,0)));
 $('#warning').hidden=i!==6;$('#enter').firstChild.data=i===2?'Begin the crossing ':i===0?'Begin the dive ':'Enter world ';$('#free').hidden=i!==2&&i!==0;
 U('sun',sun);U('t',0);U('shadowMat',new T.Matrix4());U('depthMap',target.depthTexture);
 U('sky',maps[[6,6,6,7,8,7,6][i]]);
 for(let [n,j] of Object.entries({reef:0,sand:1,stone:2,grass:3,bark:4,road:5,earth:9,night:10,cloud:11,moon:12,grain:13,snow:14,snowN:15,cliff:16,cliffN:17,waveN:18,stars:19,reefN:20,sandN:21,wet:22,tarN:23}))U(n,maps[j]);
 U('cays',frontiers[3].map(([,x,z])=>new T.Vector2(x,z-7)));U('reflection',reflectTarget.texture);U('screen',new T.Vector2());
 main=material();alloc();
 [aquarium,orbit,valley,island,city,woodlands,woodlands][i]();flush();
 if(i===4)storefronts();if(i===3)harbor();landmarks();scenery();missionLabel();if(i!==1)shadows();
 if(!i){wildlife();medusae();reefSignals()}if(i===3)lagoon();if(i===2)flakes();if(i===4)rain();
 if(i>=2&&i!==6)water();if(i>=5)wildAfter();
 skybox=add(new T.SphereGeometry(940,48,24),material(skyFrag,vertex,{depthWrite:false,side:T.BackSide}));
 skybox.renderOrder=10;
 U('frame',buffer.texture);U('depth',buffer.depthTexture);U('sunUV',new T.Vector3());
 quad=add(new T.PlaneGeometry(2,2),material(`
 varying vec2 v;uniform sampler2D frame,depth,grain;uniform vec3 sunUV;uniform float t,cold,filmMode,echo,storm;uniform vec2 screen;
 void main(){
 vec3 c=texture2D(frame,v).rgb;
 #if WORLD==0
 float l=.075/max(.00001,1.-texture2D(depth,v).r);
 if(echo>=0.){
 float dst=l*length(vec3((v-.5)*vec2(screen.x/screen.y,1.)*1.22,1.));
 float wave=abs(dst-13.*echo);
 c+=vec3(.11,.7,.77)*(.46*exp(-wave*4.)+.17*exp(-wave*.65))*(1.-smoothstep(2.6,4.,echo));
 }
 vec2 delta=v-sunUV.xy;
 float angle=atan(delta.y,delta.x);
 float s=texture2D(grain,vec2(angle*.21,t*.008)).r;
 s=.55*s+.3*texture2D(grain,vec2(angle*.68,-t*.005)).r+.15*texture2D(grain,vec2(angle*1.4,t*.007)).r;
 c+=vec3(.48,.94,1.)*pow(s,2.7)*.4*(1.-exp(-l*.053))*max(0.,sunUV.z)*max(0.,1.35-length(delta)*.92);
 #endif
 // Paired depth samples darken contact edges while rejecting distant silhouettes.
 float center=.075/max(.00005,1.-texture2D(depth,v).r);
 float ao=0.;
 if(center<36.){
 for(int n=0;n<4;n++){
 float phi=float(n)*.7854;
 vec2 offset=vec2(cos(phi)*.58,sin(phi))*clamp(.094/center,.003,.015);
 float da=.075/max(.00005,1.-texture2D(depth,v+offset).r);
 float db=.075/max(.00005,1.-texture2D(depth,v-offset).r);
 ao+=smoothstep(.018,.14,center-(da+db)*.5)*(1.-smoothstep(.48,1.6,abs(da-db)));
 }
 c*=1.-.049*ao;
 }
 vec3 bloom=vec3(0.);
 for(int j=0;j<12;j++){
 float a=float(j)*2.4;vec2 p=v+vec2(cos(a),sin(a))*.0017*(float(j)+1.);
 vec3 b=texture2D(frame,p).rgb;bloom+=b*max(0.,max(max(b.r,b.g),b.b)-.72);
 }
 c+=bloom*.078;
 #if WORLD==2
 vec2 e=abs(v-.5)*2.;
 float rime=texture2D(grain,v*vec2(.09,.06)).r*.4+texture2D(grain,v*vec2(.05,.24)+.3).r*.3+abs(texture2D(grain,v*vec2(.5,.38)+.6).r-.5)*.45+(texture2D(grain,v*1.7).r-.5)*.22;
 float ice=smoothstep(1.2-.72*cold,1.56-.68*cold,max(e.x,e.y)*.6+length(e)*.35+.42*(rime-.4));
 c=mix(c,vec3(.7,.83,.96)*(.5+.62*rime),ice*min(1.,cold*1.7)*.85);
 #endif
 #if WORLD==5
 vec2 ray=v-sunUV.xy;
 float shafts=pow(texture2D(grain,vec2(atan(ray.y,ray.x)*.22,t*.009)).r,3.)*.2;
 c+=vec3(.83,.92,.87)*shafts*(1.-exp(-center*.105))*max(0.,sunUV.z);
 #elif WORLD==6
 c*=1.-.87*dot(v-.5,v-.5);
 c+=vec3(.079,.004,.0)*storm*dot(v-.5,v-.5)*3.;
 c*=1.-.14*storm;
 #endif
 c=clamp((c-.42)*1.085+.426,0.,1.);
 if(filmMode>.5){
 float gray=dot(c,vec3(.299,.587,.114));
 if(filmMode<1.5)c=mix(c,vec3(gray),.15)*vec3(1.16,1.02,.84)+vec3(.043,.009,.01);
 else if(filmMode<2.5)c=(c-.4)*vec3(1.03,1.1,1.07)+vec3(.34,.44,.49);
 else c=vec3((gray-.45)*1.21+.47)*vec3(.96,.99,1.);
 }
 c*=1.-.47*dot(v-.5,v-.5);
 c+=(fract(sin(dot(v,vec2(321.,945.)))*4321.)-.5)*.016;
 gl_FragColor=vec4(c,1.);
 }`,`varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`),post);
 quad.frustumCulled=false;camera.rotation.set(pitch,yaw,0,"YXZ");camera.updateMatrixWorld();
 document.querySelectorAll('nav button').forEach((b,n)=>b.setAttribute('aria-pressed',i===n));
 resize();grid();hideRelics();let first=destinations[W].findIndex((s,j)=>!found(j));if(first<0)first=0;setDestination(first??0)
}
let frameCount=0,scale=1,prev=0,slow=0,fast=0;
function resize(){
 reflectionDirty=true;
 let w=innerWidth,h=innerHeight,r=min(devicePixelRatio,1.6,sqrt(2400000/(w*h)))*scale;
 renderer.setSize(w*r,h*r,false);camera.aspect=w/h;camera.updateProjectionMatrix();buffer.setSize(floor(w*r),floor(h*r));
 reflectTarget.setSize(floor(w*r*.52),floor(h*r*.52));uniforms.screen.value.set(buffer.width,buffer.height)
}
const keys=new Set(),pointers=new Map(),guide=$('#controls');
