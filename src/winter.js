// Winter Valley's level: carry fire up the valley through a blizzard.
const explore=sites[2],story=[
 ['Hearth cabin',5,4,0,'Light the fire pit','Start a fire by the cabin porch, then light your torch from it.',6,2,1.1],
 ['Frost bridge',7.6,-14.9,0,'Light the lanterns','Bring the flame to the timber bridge. The river below is deadly cold.',2,-15,2.2],
 ['Woodcutter brazier',-14.6,-27.4,0,'Light the brazier','Cross the bridge and climb the west bank to the old iron brazier.',-16,-29,6.4],
 ['Pinewood brazier',12.8,-46,0,'Light the brazier','The second brazier stands east of the river. Wade across, or go back over the bridge.',14,-47.5,3.6],
 ['Aurora ridge',-8,-59.4,0,'Light the Meridian beacon','Carry the flame to the great cairn at the head of the valley.',-8,-62,3]];
const shardSpots=[[-13,9],[14,-9],[-15,-37],[14.5,-29],[3.6,-59]];
const quest={on:false,step:0,done:[],shards:[],warm:1,flame:0,lit:false,wind:0,cut:null,cutTime:0,clock:0,falls:0,gustAt:0,gust:0,blow:0,pace:1,motes:0,told:{},shield:0};
const results=$('#results');
const fireOn=k=>quest.on?!!quest.done[k]:finds.has(6+(k<2?k:2));
const firePlace=k=>fireSpots[k];
let fireSpots=[],torch,torchFlame,shardMeshes=[],prints,printAt=0,motes,stride=0,strideSide=1,lastStep=new V(),bob=0,drift=new V();

function clearing(x,z){
 for(let s of story)if(hypot(x-s[1],z-s[2])<4.6||hypot(x-s[6],z-s[7])<4)return true;
 for(let [a,b] of shardSpots)if(hypot(x-a,z-b)<2.6)return true;
 return x>-13&&x<-3&&z<-60&&z>-84
}
// Camera-facing flames. "power" fades them and "s" is their height in metres.
function flame(x,y,z,s,power,parent=scene){
 let u={...uniforms,power:{value:0},shift:{value:R(0,50)}};
 let m=add(new T.PlaneGeometry(1.1,1).translate(0,.5,0),material(`
 uniform sampler2D grain;uniform float t,power,shift;varying vec2 st;varying float far;
 float n(vec2 p){return texture2D(grain,p/256.).r;}
 void main(){
 float x=st.x*2.-1.,y=st.y,T=t*2.6+shift;
 float w=n(vec2(x*1.6+shift,y*2.6-T))*.62+n(vec2(x*4.+9.,y*5.4-T*1.9))*.38;
 x+=(w-.5)*(.2+1.1*y);
 float body=.62*pow(max(0.,1.-y),.72)*smoothstep(-.06,.13,y)+.02;
 float f=1.-abs(x)/body;f-=y*y*w*1.25;
 float a=smoothstep(0.,.42,f)*power*smoothstep(1.,.7,abs(st.x*2.-1.));
 vec3 c=mix(vec3(.95,.16,.02),vec3(1.,.56,.1),smoothstep(.08,.5,f));
 c=mix(c,vec3(1.,.93,.6),smoothstep(.42,.92,f-y*.42));
 gl_FragColor=vec4(c,a*far);
 }`,`
 uniform float storm;varying vec2 st;varying float far;
 void main(){
 vec3 o=modelMatrix[3].xyz,d=cameraPosition-o;float s=length(modelMatrix[0].xyz);
 vec3 side=normalize(cross(vec3(0.,1.,0.),d)+vec3(1e-5,0.,0.));
 st=uv;far=exp(-length(d)*.03*storm);
 gl_Position=projectionMatrix*viewMatrix*vec4(o+side*position.x*s+vec3(0.,position.y*s,0.),1.);
 }`,{uniforms:u,transparent:true,depthWrite:false,blending:T.AdditiveBlending}),parent);
 m.position.set(x,y,z);m.scale.setScalar(s);m.frustumCulled=false;
 anim.push(()=>{let v=power();u.power.value=v;m.visible=v>.01});return m
}
// Soft halo. It stays visible through the snow, so a lit fire guides you home.
function halo(x,y,z,s,color,power,parent=scene){
 let u={...uniforms,power:{value:0},tone:{value:new V(color>>16&255,color>>8&255,color&255).multiplyScalar(1/255)}};
 let m=add(new T.PlaneGeometry(1,1),material(`uniform vec3 tone;uniform float power;varying vec2 st;
 void main(){float r=length(st-.5)*2.;gl_FragColor=vec4(tone,power*pow(max(0.,1.-r),2.4));}`,`
 varying vec2 st;void main(){st=uv;vec4 v=viewMatrix*vec4(modelMatrix[3].xyz,1.);v.xy+=position.xy*length(modelMatrix[0].xyz);gl_Position=projectionMatrix*v;}`,
 {uniforms:u,transparent:true,depthWrite:false,blending:T.AdditiveBlending}),parent);
 m.position.set(x,y,z);m.scale.setScalar(s);m.frustumCulled=false;
 anim.push(()=>{let v=power();u.power.value=v;m.visible=v>.003});return m
}
function brazier(x,z){
 let y=ground(x,z);
 for(let i=0;i<9;i++){let a=i*TAU/9;ball(x+.52*cos(a),y+.05,z+.52*sin(a),.25,.2,.22,0x77787c,2,9)}
 for(let i=0;i<3;i++){let a=i*TAU/3+.4;tube(new V(x+.46*cos(a),y,z+.46*sin(a)),new V(x+.2*cos(a),y+.95,z+.2*sin(a)),.045,.035,0x2b2c31,0,7)}
 tube(new V(x,y+.82,z),new V(x,y+1.14,z),.2,.47,0x303138,0,18);
 for(let i=0;i<18;i++){let a=i*TAU/18,b=(i+1)*TAU/18;tube(new V(x+.47*cos(a),y+1.14,z+.47*sin(a)),new V(x+.47*cos(b),y+1.14,z+.47*sin(b)),.035,.035,0x44454d,0,6)}
 for(let i=0;i<5;i++){let a=i*1.3;tube(new V(x+.3*cos(a),y+1.1,z+.3*sin(a)),new V(x-.24*cos(a+.4),y+1.3,z-.24*sin(a+.4)),.06,.05,0x7a5136,3,7)}
 trunks.push([x,z,.78]);return y+1.16
}
function winterLevel(){
 let level=k=>()=>fireOn(k)?clamp((time-actionTime[k])*1.3)*(.93+.07*sin(time*17+k)):0;
 let a=brazier(-16,-29),b=brazier(14,-47.5),h=ground(6,2)+.42,c=ground(-8,-62)+2.12;
 trunks.push([-8,-62,1.15]);
 for(let i=0;i<4;i++)tube(new V(-8+.2*cos(i*1.6),c-.12,-62+.2*sin(i*1.6)),new V(-8-.16*cos(i*1.6),c+.24,-62-.16*sin(i*1.6)),.06,.05,0x7a5136,3,7);
 flush();
 fireSpots=[new V(6,h+.35,2),new V(3,2.3,-15),new V(-16,a+.4,-29),new V(14,b+.4,-47.5),new V(-8,c+.7,-62)];
 flame(6,h-.12,2,1.25,level(0));flame(-16,a-.06,-29,1.35,level(2));flame(14,b-.06,-47.5,1.35,level(3));flame(-8,c-.1,-62,2.7,level(4));
 fireSpots.forEach((p,k)=>halo(p.x,p.y+(k===4?.5:0),p.z,k===4?11:k===1?5:6.5,0xff8a35,()=>.34*level(k)()));
 // The player's torch and mittens live in camera space.
 torch=new Node3();scene.add(torch);
 tube(new V(.05,-.36,.1),new V(0,.02,0),.0125,.015,0x5b3b28,0,12);for(let i=0;i<5;i++)ball(.0012*(i%2),-.012+i*.017,-.001*i,.0225+.002*sin(i*2),.0125,.0225+.002*sin(i*2),i%2?0x3a2a22:0x4a372b,0,16);
 ball(.032,-.235,.062,.052,.062,.052,0x74302a,0,14);ball(-.014,-.215,.05,.021,.036,.024,0x74302a,0,10);
 tube(new V(.04,-.27,.085),new V(.09,-.5,.26),.05,.075,0x26384e,0,14);tube(new V(.037,-.262,.08),new V(.048,-.3,.105),.058,.058,0xe6e2da,0,14);
 flush(torch);
 let hand=new Node3();torch.add(hand);
 ball(0,0,0,.05,.068,.034,0x74302a,0,14);ball(.036,-.02,-.004,.022,.036,.02,0x74302a,0,9);
 tube(new V(-.008,-.05,.01),new V(-.12,-.34,.2),.046,.072,0x26384e,0,14);flush(hand);
 torchFlame=flame(0,.045,-.004,.27,()=>quest.on&&quest.lit?(.35+.65*quest.flame):0,torch);
 let glow=halo(0,.14,0,.95,0xff8a35,()=>quest.on&&quest.lit?.3*(.3+.7*quest.flame):0,torch);
 torch.traverse(o=>o.frustumCulled=false);
 anim.push(()=>{
 torch.visible=!framing&&quest.on&&quest.step>0&&!quest.cut;if(!torch.visible)return;
 let s=quest.shield;torch.quaternion.copy(camera.quaternion);
 let sway=$('#calm').checked?0:1,o=new V(.31-.14*s+sway*.006*cos(stride*3.9),-.115-.035*s+sway*.009*sin(stride*7.8),-.6+.05*s);
 torch.position.copy(camera.position).add(o.applyQuaternion(camera.quaternion));
 torchFlame.scale.setScalar(.11+.13*quest.flame);
 hand.position.set(-.16+.075*s,-.34+.42*s,.05);hand.visible=s>.02
 });
 // Aurora shards reward detours from the shortest route.
 shardMeshes=shardSpots.map(([x,z],i)=>{
 for(let [dx,dz,l] of [[0,0,.42],[.1,.05,.25],[-.08,.07,.21]]){let w=l*.24;tube(new V(dx,0,dz),new V(dx*1.4,l*.62,dz*1.4),w,.003,0x5dffd2,21,6);tube(new V(dx,0,dz),new V(dx*.7,-l*.3,dz*.7),w,.003,0x8d7bff,21,6)}
 let m=flush(),y=max(0,ground(x,z))+1.15;m.position.set(x,y,z);
 let show=()=>quest.on&&!quest.shards[i];
 let ring=halo(x,y,z,3,0x3dffc4,()=>show()?.3+.07*sin(time*2+i):0);
 anim.push(t=>{m.visible=show();m.rotation.y=t*.9+i;m.position.y=ring.position.y=y+.09*sin(t*1.7+i)});return m
 });
 // Footprints reuse a fixed ring of instances.
 let pg=new T.BufferGeometry(),puv=[],pin=[];
 for(let i=0;i<220;i++){puv.push(0,0,1,0,0,1,1,1);let j=i*4;pin.push(j,j+1,j+2,j+2,j+1,j+3)}
 pg.setAttribute('position',new T.BufferAttribute(new Float32Array(220*12),3));pg.setAttribute('uv',new T.Float32BufferAttribute(puv,2));pg.setIndex(pin);
 prints=add(pg,material(`
 varying vec2 st;varying float far;void main(){vec2 q=(st-.5)*2.;q.x*=1.+.25*q.y;float r=length(q);
 float heel=smoothstep(.09,.0,abs(q.y+.22))*.35;gl_FragColor=vec4(.13,.2,.34,(1.-smoothstep(.55,1.,r))*(.5-heel*.5)*far);}`,`
 uniform float storm;varying vec2 st;varying float far;void main(){st=uv;vec4 p=viewMatrix*vec4(position,1.);far=exp(p.z*(.04+.09*storm));gl_Position=projectionMatrix*p;}`,
 {transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));
 prints.frustumCulled=false;printAt=0;
 // Motes that show the way when the player asks.
 let g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(80*3),3));
 let mat=material(`uniform float show;varying float a;void main(){gl_FragColor=vec4(1.,.8,.4,show*a*(1.-smoothstep(.05,.5,length(gl_PointCoord-.5))));}`,`
 uniform float t;varying float a;void main(){vec3 p=position;p.y+=.13*sin(t*2.+p.x*3.);vec4 v=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;a=.4+.6*pow(.5+.5*sin(t*4.-float(gl_VertexID)*.55),3.);gl_PointSize=clamp(120./max(.5,-v.z),4.,26.);}`,
 {uniforms:{...uniforms,show:{value:0}},transparent:true,depthWrite:false,blending:T.AdditiveBlending});
 motes=new T.Points(g,mat);motes.frustumCulled=false;scene.add(motes);
 anim.push(()=>{
 let v=quest.on?clamp(quest.motes-time):0;mat.uniforms.show.value=v;motes.visible=v>0;if(!v)return;
 let q=g.attributes.position,n=min(80,trail.length);for(let i=0;i<n;i++)q.setXYZ(i,trail[i].x,trail[i].y-1.05,trail[i].z);q.needsUpdate=true;g.setDrawRange(0,n)
 });
 // Fires cast light on the snow, trees and cabin.
 anim.push(t=>{
 // Only the two nearest fires and the torch are passed to the shader.
 let eye=camera.position,lit=[0,1,2,3,4].filter(fireOn).sort((a,b)=>fireSpots[a].distanceToSquared(eye)-fireSpots[b].distanceToSquared(eye));
 for(let j=0;j<2;j++){let k=lit[j],p=fireSpots[k];if(p)uniforms.fires.value[j].set(p.x,p.y,p.z,level(k)()*(k===4?4.6:k===1?1.7:2.7));else uniforms.fires.value[j].w=0}
 let w=quest.on&&quest.lit&&!quest.cut?(.3+.7*quest.flame)*(1.25+.13*sin(t*13)+.1*sin(t*23.7)):0;
 uniforms.fires.value[2].set(torch.position.x,torch.position.y+.16,torch.position.z,w)
 })
}
let captionTimer=0;
function say(text,seconds=5.5){let c=$('#caption');clearTimeout(captionTimer);c.textContent=text;c.classList.add('on');captionTimer=setTimeout(()=>c.classList.remove('on'),seconds*1000)}
function tell(key,text,seconds){if(quest.told[key])return;quest.told[key]=true;say(text,seconds)}
function questTarget(){
 if(quest.step===0||quest.lit||quest.step>4)return min(quest.step,4);
 let p=camera.position,best=0,d=Infinity;
 for(let k=0;k<quest.step;k++){let e=hypot(p.x-story[k][1],p.z-story[k][2]);if(e<d){d=e;best=k}}
 return best
}
function startQuest(){
 Object.assign(quest,{on:true,step:0,done:[],shards:[],warm:1,flame:0,lit:false,wind:0,cut:null,clock:0,falls:0,gustAt:0,gust:0,blow:0,pace:1,motes:0,told:{},shield:0});
 sites[2]=story;actionTime.fill(-100);snd.score(false);reset();lastStep.copy(camera.position);
 uniforms.storm.value=.1;uniforms.dusk.value=.62;relief=null;
 document.body.classList.add('quest');document.body.classList.remove('cinema');setDestination(0);
 say('The Meridian beacon has gone dark. Carry fire up the valley before the storm takes you.',7.5)
}
function endQuest(){
 let was=quest.on;quest.on=false;quest.cut=null;quest.wind=0;quest.shield=0;quest.warm=1;sites[2]=explore;
 document.body.classList.remove('quest','cinema');$('#white').style.opacity=0;$('#caption').classList.remove('on');$('#gust').textContent='';
 if(uniforms.storm){uniforms.storm.value=uniforms.dusk.value=uniforms.cold.value=0}
 snd.score(false);if(was&&W===2){relief=null;setDestination(0)}
}
function lightTorch(){quest.lit=true;quest.flame=1;snd.ignite();announce('Torch lit');setDestination()}
function questAct(){
 if(quest.cut)return;
 let i=questTarget();
 if(targetDistance(i)>range()){announce('Move closer to '+story[i][0]);return}
 stop();
 if(quest.done[i]){lightTorch();if(quest.step===1)say('Sprinting fans the flame out. When a gust comes, '+(touchy?'hold Shield':'hold C')+' to protect it.',7);return}
 quest.done[i]=true;actionTime[i]=time;quest.step=i+1;quest.warm=min(1,quest.warm+.3);settling=.9;reflectionDirty=true;
 finds.add([6,7,-1,-1,8][i]);finds.delete(-1);try{saveValue(storageKey,JSON.stringify([...finds]))}catch{}
 snd.ignite();
 if(i===4){finish();return}
 announce(['Fire lit','Lanterns lit','Brazier lit','Brazier lit'][i]+'  ·  '+quest.step+' / 5');
 say(['Now light your torch from the fire.','The storm is rising. Cross the bridge and climb the west bank.','Halfway there. The next brazier is across the river, to the north-east.','One flame left. Take it to the great cairn at the head of the valley.'][i],7);
 quest.gustAt=quest.clock+5;setDestination()
}
function finish(){
 quest.cut='finale';quest.cutTime=0;quest.from=camera.position.clone();quest.yaw=yaw;quest.pitch=pitch;settling=0;
 document.body.classList.add('cinema');snd.score(true);$('#gust').textContent='';$('#caption').classList.remove('on')
}
function collapse(){
 quest.cut='whiteout';quest.cutTime=0;quest.falls++;quest.lit=false;stop();snd.fall();$('#white').style.opacity=1;say('The cold takes you…',2.4)
}
function recover(){
 let k=quest.step-1;
 if(k<0)reset();else{
 let s=story[k],n=story[quest.step];camera.position.set(s[1],navHeight(s[1],s[2]),s[2]);yaw=Math.atan2(s[1]-n[1],s[2]-n[2]);pitch=-.04;quest.lit=true;quest.flame=1
 }
 quest.warm=.8;quest.cut=null;quest.gust=quest.blow=quest.wind=0;quest.gustAt=quest.clock+7;lastStep.copy(camera.position);
 $('#white').style.opacity=0;setDestination();say('You wake beside the last fire.',4)
}
function showResults(){
 let t=quest.clock,n=quest.shards.filter(Boolean).length,best=Infinity;
 try{best=Number(localStorage.getItem('meridian-long-night'))||Infinity;if(t<best)saveValue('meridian-long-night',t)}catch{}
 let fmt=s=>floor(s/60)+':'+String(floor(s%60)).padStart(2,'0'),stars=1+(n===5)+(quest.falls===0);
 $('#stars').textContent='★'.repeat(stars)+'☆'.repeat(3-stars);$('#stars').setAttribute('aria-label',stars+' of 3 stars');
 $('#rTime').textContent=fmt(t)+(t<best?'  ·  best':'  ·  best '+fmt(best));$('#rShards').textContent=n+' / 5';$('#rFalls').textContent=quest.falls;
 $('#rHint').textContent=stars===3?'A perfect crossing.':n<5?'Earn a star by finding all five aurora shards.':'Earn a star by never collapsing.';
 release();results.showModal()
}
function ease(x){x=clamp(x);return x*x*(3-2*x)}
function questStep(dt){
 let u=uniforms,p=camera.position,approach=(v,to,rate)=>v+(to-v)*(1-Math.exp(-dt*rate));
 if(W===2){
 let s=u.storm.value,w=quest.on?quest.wind:0;
 drift.x+=dt*(.36+5.5*s+11*w);drift.z+=dt*(1.6*s+3*w);u.drift.value.set(drift.x,drift.z)
 }
 if(!quest.on||W!==2||!playing||guide.open||atlas.open||results.open)return;
 if(quest.cut){
 quest.cutTime+=dt;let c=quest.cutTime;quest.wind=approach(quest.wind,0,1);
 if(quest.cut==='whiteout'){if(c>2.3)recover()}
 else{
 u.storm.value=approach(u.storm.value,0,.75);u.dusk.value=approach(u.dusk.value,0,.2);u.cold.value=approach(u.cold.value,0,1.5);
 let k=ease(c/9),turn=Math.atan2(sin(-quest.yaw),cos(-quest.yaw));
 p.copy(quest.from).add(new V(1.2*k,1.5*k,3.4*k));p.y=max(p.y,ground(p.x,p.z)+1.5);
 yaw=quest.yaw+turn*ease(c/4)+.16*sin(max(0,c-4)*.2);pitch=quest.pitch*(1-ease(c/3))+.4*ease((c-2.5)/6);
 if(c>5.5)tell('end','The Meridian burns again, and the valley remembers the light.',7);
 if(c>15&&!results.open)showResults()
 }
 return
 }
 quest.clock+=dt;
 let easy=$('#assist').checked,level=[.1,.32,.55,.76,1][min(quest.step,4)];
 u.storm.value=approach(u.storm.value,level,.22);
 // Gusts announce themselves, then blow for about three seconds.
 if(quest.step>0&&quest.lit&&!quest.gust&&!quest.blow&&quest.clock>quest.gustAt){quest.gust=1.7;snd.warn()}
 if(quest.gust>0){quest.gust-=dt;if(quest.gust<=0){quest.gust=0;quest.blow=2.9}}
 else if(quest.blow>0){quest.blow-=dt;if(quest.blow<=0){quest.blow=0;quest.gustAt=quest.clock+6.5-3*u.storm.value+Math.random()*2.5}}
 quest.wind=approach(quest.wind,quest.blow>0?1:quest.gust>0?.25:0,quest.blow>0?5:4);
 let shield=quest.lit&&(keys.has('KeyC')||shieldHeld);quest.shield=approach(quest.shield,shield?1:0,9);
 let warning=quest.lit&&(quest.gust>0||quest.blow>0),label=warning?(shield?'Shielding the flame':touchy?'Gust!  Hold Shield':'Gust!  Hold C'):'';
 if($('#gust').textContent!==label)$('#gust').textContent=label;$('#gust').classList.toggle('safe',shield);
 let near=99;for(let k=0;k<4;k++)if(quest.done[k])near=min(near,hypot(p.x-fireSpots[k].x,p.z-fireSpots[k].z));
 if(studied(2)&&hypot(p.x-5,p.z+16)<3.25)near=min(near,2);
 if(quest.done[1]&&abs(p.x-3)<7&&abs(p.z+15)<2.5)near=min(near,2);
 let bridge=abs(p.z+15)<1.48&&abs(p.x-3)<6,wading=!bridge&&ground(p.x,p.z)<-.22;
 let moving=hypot(speed,steer)>.5,running=moving&&(keys.has('ShiftLeft')||keys.has('ShiftRight')||pointers.size>1);
 quest.wading=wading;quest.pace=.86*(1-.16*u.storm.value)*(shield?.62:1)*(wading?.75:1)*(1-.25*quest.wind);
 if(quest.lit){
 let burn=.007+(running?.055:0)+(wading?.02:0)+quest.wind*(shield?.02:.12+.4*u.storm.value);
 quest.flame=clamp(quest.flame+dt*(near<3.6?.5:-burn*(easy?.35:1)));
 if(quest.flame<=0){quest.lit=false;snd.out();announce('Your torch went out');tell('out','Go back to the last fire and light it again. '+(touchy?'Hold Shield':'Hold C')+' when the wind rises.',7);setDestination()}
 }
 let loss=.01+.028*u.storm.value+.015*quest.wind+(wading?.05:0);
 if(quest.lit)loss*=.5;if(running)loss*=.8;if(quest.step===0&&quest.clock<25)loss=0;
 if(near<4)quest.warm=min(1,quest.warm+dt*.24);else quest.warm-=dt*loss*(easy?.3:1);
 if(wading)tell('river','The water is freezing. Get out quickly.',4);
 if(quest.warm<.34)tell('cold','You are freezing. Find a fire or an aurora shard.',5);
 u.cold.value=approach(u.cold.value,pow(clamp(1-quest.warm*1.25),1.2),2);
 shardSpots.forEach(([x,z],i)=>{
 if(quest.shards[i]||hypot(p.x-x,p.z-z)>1.7)return;
 quest.shards[i]=true;quest.warm=min(1,quest.warm+.35);snd.shard();announce('Aurora shard  ·  '+quest.shards.filter(Boolean).length+' / 5  ·  Warmth restored')
 });
 $('#warmBar').style.transform='scaleX('+max(0,quest.warm).toFixed(3)+')';$('#warmBar').classList.toggle('low',quest.warm<.34);
 $('#flameBar').style.transform='scaleX('+quest.flame.toFixed(3)+')';$('#flameRow').style.opacity=quest.step?1:.35;
 let head='Fires '+quest.step+' / 5   ·   Shards '+quest.shards.filter(Boolean).length+' / 5';if($('#tally').textContent!==head)$('#tally').textContent=head;
 if(quest.warm<=0)collapse()
}
// Footsteps, prints and a light head bob on the walkable worlds.
const spin=new Turn(),tilt=new Turn();
function footsteps(dt){
 let p=camera.position,d=hypot(p.x-lastStep.x,p.z-lastStep.z);lastStep.copy(p);
 if(!playing||W<2||d>1.5){bob=0;return}
 stride+=d;let calmed=$('#calm').checked,rate=clamp(d/max(dt,.001)/3);
 bob=calmed?0:bob+(sin(stride*7.8)*.03*rate-bob)*min(1,dt*14);
 if(calmed||!dt)bob=0;
 let phase=floor(stride/.805);if(phase===strideSide)return;strideSide=phase;
 let g=ground(p.x,p.z),bridge=onBoardwalk(p.x,p.z)||W===2&&abs(p.z+15)<1.48&&abs(p.x-3)<6||W===3&&abs(p.z+11)<1.19&&p.x>7.9&&p.x<25.15;
 let wet=!bridge&&(W===2?g<-.18:(W===3||W===5)&&g<.05);
 snd.step(bridge?'wood':wet?'water':W===2?'snow':'soft');
 if(W!==2||bridge||wet)return;
 let side=phase%2?.13:-.13,x=p.x+cos(yaw)*side,z=p.z-sin(yaw)*side;
 let n=new V(ground(x-.2,z)-ground(x+.2,z),.4,ground(x,z-.2)-ground(x,z+.2)).normalize();
 tilt.setFromUnitVectors(new V(0,1,0),n);spin.setFromAxisAngle(new V(0,1,0),yaw).premultiply(tilt);
 let at=new V(x,ground(x,z)+.03,z),q=prints.geometry.attributes.position,i=printAt++%220*4;
 for(let j=0;j<4;j++){let c=new V(j&1?.08:-.08,0,j&2?-.17:.17).applyQuaternion(spin).add(at);q.setXYZ(i+j,c.x,c.y,c.z)}
 q.needsUpdate=true
}
$('#again').onclick=()=>{results.returnValue='again';results.close('again')};
$('#stay').onclick=()=>results.close('stay');$('#leave').onclick=()=>results.close('leave');
results.onclose=()=>{
 let v=results.returnValue;results.returnValue='';
 if(v==='leave'){menu();return}
 if(v==='again'){startQuest();grab();return}
 endQuest();sites[2]=destinations[2].concat(routes);stop();grab();wake()
};
$('#free').onclick=()=>enter(true);
