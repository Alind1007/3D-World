// Everything is synthesised with Web Audio, so the game stays a single file.
const {exp}=Math;
const settingsKey='meridian-settings-1';
const snd=(()=>{
 const threats=new Set();
 let ac,master,music,sfx,wet,noiseBuffer,beds,next=0,bar=0,pluckAt=0,chirpAt=0,popAt=0,beatAt=0,finale=false,muted=false,chord;
 const hz=m=>440*pow(2,(m-69)/12),rnd=(a,b)=>a+(b-a)*Math.random();
 const scores=[
 [[41,60,65,67,72],[39,58,63,67,70],[36,55,63,67,70],[34,58,62,65,72]],
 [[33,57,64,71,76],[29,57,60,64,72],[36,55,64,67,74],[31,55,62,66,74]],
 [[38,57,60,64,65],[34,53,58,62,65],[41,57,60,64,67],[36,55,60,62,67]],
 [[36,55,64,67,71],[41,57,60,64,69],[33,57,60,64,67],[43,59,62,65,69]],
 [[37,56,59,63,68],[33,56,61,64,68],[40,56,59,64,66],[35,54,59,63,66]]];
 const dawn=[[38,57,62,66,69],[43,59,62,66,71],[45,57,61,64,69],[38,62,66,69,74]];
 function init(){
 if(ac){ac.resume();return}
 const A=window.AudioContext||window.webkitAudioContext;if(!A)return;
 ac=new A();
 master=ac.createGain();master.gain.value=0;
 let comp=ac.createDynamicsCompressor();comp.threshold.value=-16;comp.ratio.value=5;
 master.connect(comp).connect(ac.destination);
 music=ac.createGain();sfx=ac.createGain();music.connect(master);sfx.connect(master);
 noiseBuffer=ac.createBuffer(1,ac.sampleRate*4,ac.sampleRate);
 let d=noiseBuffer.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 let impulse=ac.createBuffer(2,ac.sampleRate*3,ac.sampleRate);
 for(let c=0;c<2;c++){let b=impulse.getChannelData(c);for(let i=0;i<b.length;i++)b[i]=(Math.random()*2-1)*pow(1-i/b.length,3.2)}
 let hall=ac.createConvolver();hall.buffer=impulse;wet=ac.createGain();wet.gain.value=.55;wet.connect(hall).connect(music);
 const bed=(type,f,q)=>{
 let s=ac.createBufferSource(),filter=ac.createBiquadFilter(),g=ac.createGain(),pan=ac.createStereoPanner();
 s.buffer=noiseBuffer;s.loop=true;s.playbackRate.value=rnd(.9,1.1);filter.type=type;filter.frequency.value=f;filter.Q.value=q;g.gain.value=0;
 s.connect(filter).connect(g).connect(pan).connect(sfx);s.start(0,rnd(0,3));return {f:filter.frequency,g:g.gain,p:pan.pan}
 };
 beds={wind:bed('bandpass',380,.6),howl:bed('bandpass',900,11),river:bed('bandpass',1100,.5),fire:bed('lowpass',420,.6),rain:bed('highpass',3400,.3),deep:bed('lowpass',150,.5)};
 volume()
 }
 const to=(param,v,k=.25)=>param.setTargetAtTime(v,ac.currentTime,k);
 function volume(){
 if(!ac)return;
 to(music.gain,Number($('#music').value)/100*.9,.05);to(sfx.gain,Number($('#effects').value)/100,.05)
 }
 function tone(m,at,len,vol,type='sine',attack=.006,out=music,send=1){
 let o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=hz(m);
 g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(vol,at+attack);g.gain.exponentialRampToValueAtTime(.0001,at+len);
 o.connect(g);g.connect(out);if(send&&out===music)g.connect(wet);o.start(at);o.stop(at+len+.05);return o
 }
 function bell(m,at,vol){tone(m,at,2.6,vol);tone(m+12,at,1.3,vol*.32);tone(m+28,at,.4,vol*.12)}
 function burst(type,f0,f1,len,vol,q=1,pan=0,delay=0,origin=null){
 if(!ac)return;
 let at=ac.currentTime+delay,s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain(),p=origin?ac.createPanner():ac.createStereoPanner();
 s.buffer=noiseBuffer;f.type=type;f.Q.value=q;f.frequency.setValueAtTime(f0,at);f.frequency.exponentialRampToValueAtTime(f1,at+len);
 g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(vol,at+min(.02,len*.2));g.gain.exponentialRampToValueAtTime(.0001,at+len);
 if(origin){
  p.panningModel='HRTF';p.distanceModel='inverse';p.refDistance=3;p.maxDistance=32;p.rolloffFactor=.62;
  p.setPosition(origin.x,origin.y,origin.z)
 }else p.pan.value=pan;
 s.connect(f).connect(g).connect(p).connect(sfx);s.start(at,rnd(0,3));s.stop(at+len+.05);
 return {s,g}
 }
 function threat(type,start,end,length,vol,q,pan,delay=0){
  if(!ac||!hauntAllowed())return;
  const place=new V(pan*4,0,delay?-2.8:-6).applyQuaternion(encounterRotation).add(encounterOrigin);
  const voice=burst(type,start,end,length,vol,q,pan,delay,place);
  if(!voice)return;
  threats.add(voice);voice.s.onended=()=>threats.delete(voice)
 }
 function cancelScares(){
  if(!threats.size)return;
  const t=ac.currentTime;
  for(const {g,s} of threats){
   g.gain.cancelScheduledValues(t);
   g.gain.setTargetAtTime(0,t,.005);
   try{s.stop(t+.025)}catch{}
  }
  threats.clear()
 }
 function pad(notes,at,len,vol){
 notes.forEach((m,i)=>{
 for(let cents of [-7,6]){
 let o=ac.createOscillator(),f=ac.createBiquadFilter(),g=ac.createGain();
 o.type=i?'triangle':'sawtooth';o.frequency.value=hz(m);o.detune.value=cents;
 f.type='lowpass';f.frequency.setValueAtTime(260,at);f.frequency.linearRampToValueAtTime(finale?1700:850,at+len*.5);f.frequency.linearRampToValueAtTime(260,at+len*1.3);
 g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(vol*(i?1:.5),at+len*.36);g.gain.linearRampToValueAtTime(0,at+len*1.35);
 o.connect(f).connect(g);g.connect(music);g.connect(wet);o.start(at);o.stop(at+len*1.4)
 }})
 }
 // Direction of a point relative to the view, for stereo placement.
 function bearing(x,z){let p=camera.position,a=Math.atan2(x-p.x,p.z-z)+yaw;return clamp(sin(a)*.8,-1,1)}
 function tick(){
 if(!ac)return;
 let now=ac.currentTime,p=camera.position,live=playing&&!muted&&!document.hidden&&!lost&&!guide.open&&!atlas.open&&!pausedView();
 to(master.gain,live?.85:0,live?.5:.12);
 if(!live)return;
 if(W===6&&threats.size){
  const dir=camera.getWorldDirection(new V()),up=new V(0,1,0).applyQuaternion(camera.quaternion);
  ac.listener.setPosition(p.x,p.y,p.z);
  ac.listener.setOrientation(dir.x,dir.y,dir.z,up.x,up.y,up.z)
 }
 let storm=uniforms.storm.value,gust=quest.on?quest.wind:0;
 let g={wind:0,howl:0,river:0,fire:0,rain:0,deep:0};
 if(W===0){g.deep=.75;g.wind=.03}
 if(W===1)g.deep=.42;
 if(W===2){
 g.wind=.045+.26*storm+.34*gust;g.howl=.012+.1*storm+.24*gust;
 to(beds.wind.f,340+260*storm+520*gust+60*sin(time*.7));to(beds.howl.f,640+300*sin(time*.43)*storm+620*gust);
 let rx=-3*sin(p.z*.12);g.river=.17*exp(-abs(p.x-rx)*.13)*(1-.6*storm);to(beds.river.p,bearing(rx,p.z-2));
 let best=0,at;
 for(let k=0;k<5;k++)if(k!==1&&fireOn(k)){let f=firePlace(k),v=exp(-hypot(p.x-f.x,p.z-f.z)*.24);if(v>best){best=v;at=f}}
 let torch=quest.on&&quest.lit?.12:0;g.fire=.62*best+torch;if(at)to(beds.fire.p,bearing(at.x,at.z));
 if(best+torch>.06&&now>popAt){popAt=now+rnd(.05,.42);burst('bandpass',rnd(900,3600),rnd(500,900),rnd(.012,.05),rnd(.1,.42)*(best+torch),4,at?bearing(at.x,at.z):.3)}
 if(quest.on&&quest.warm<.34&&!quest.cut&&now>beatAt){
 beatAt=now+.62+quest.warm*1.3;for(let j of [0,.19])tone(31,now+j,.22,.5,'sine',.01,sfx,0)}
 }
 if(W===3||W===5){
 g.river=.1+.14*pow(.5+.5*sin(time*.62),2);g.wind=.03;to(beds.river.f,620+240*sin(time*.62));
 if(now>chirpAt){chirpAt=now+rnd(2,7);let v=rnd(.012,.035);for(let j=0,n=floor(rnd(2,6));j<n;j++){let o=tone(rnd(92,99),now+j*.13,.1,v,'sine',.01,sfx);o.frequency.exponentialRampToValueAtTime(hz(rnd(88,101)),now+j*.13+.09)}}
 }
 if(W===5){g.rain=.185*uniforms.storm.value;g.wind=.08+.073*uniforms.storm.value;g.river+=.26*exp(-abs(p.x-3)*.27)+.47*exp(-hypot(p.x-4,p.z+21)*.12);
 to(beds.river.p,bearing(4,-21));g.rain*=1-.83*weather.cover}
 if(W===6){let inside=insideChapel(p.x,p.z);
 g.deep=inside?.2:.45;g.wind=inside?.055:.23;g.howl=hauntMode==='quiet'||inside?0:.075+.055*sin(time*.74);to(beds.howl.f,220+55*sin(time*.47));g.rain=.032}
 if(W===4){g.rain=.085;g.deep=.3;g.river=.02}
 if(W===0&&now>chirpAt){chirpAt=now+rnd(.6,3);for(let j=0,n=floor(rnd(2,7));j<n;j++){let m=rnd(62,82),o=tone(m,now+j*.07,.09,.03,'sine',.008,sfx);o.frequency.exponentialRampToValueAtTime(hz(m+9),now+j*.07+.08)}}
 for(let k in g)to(beds[k].g,g[k]);
 if(W>=5)return;
 if(now>next){
 let score=finale?dawn:scores[W],len=finale?5.2:9;chord=score[bar++%4];
 next=now+len;pad(chord,now+.05,len,finale?.052:.03)
 }
 if(chord&&now>pluckAt){
 let busy=finale?.33:quest.on?.95-quest.step*.1:1.5;
 pluckAt=now+busy*(finale?1:pick2([1,1,2,3]));
 if(quest.wind<.4||!quest.on)bell(chord[1+floor(rnd(0,4))]+(Math.random()<.4?24:12),now+.02,finale?.075:.042)
 }}
 const pick2=a=>a[floor(Math.random()*a.length)];
 const safe=f=>(...a)=>{if(ac)f(...a)};
 return {init,tick,volume,burst,threat,cancelScares,
 get muted(){return muted},
 mute(){muted=!muted;announce(muted?'Sound off':'Sound on')},
 score(on){finale=on;next=0;pluckAt=0},
 sonar:safe(()=>{
 let at=ac.currentTime;
 for(let delay of [0,.29,.59]){
 let o=tone(84,at+delay,.7,.11*Math.exp(-delay*4),'sine',.009,sfx,0);
 o.frequency.setValueAtTime(1010,at+delay);o.frequency.exponentialRampToValueAtTime(872,at+delay+.14)
 }
 }),
 call:safe(()=>{
 for(let [delay,hz,duration] of [[.3,118,4.3],[4.1,212,2.75],[7.3,106,3.5]]){
 for(let harmonic of [1,2,3,5]){
 let o=ac.createOscillator(),g=ac.createGain(),at=ac.currentTime+delay;
 let shape=Float32Array.from({length:180},(_,i)=>{let f=i/179;return hz*harmonic*(1+.56*sin(f*3.75)+.023*sin(43*f)+.011*sin(f*91))});
 o.frequency.setValueCurveAtTime(shape,at,duration);
 g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(.17/harmonic,at+.64);
 g.gain.exponentialRampToValueAtTime(.0001,at+duration);
 o.connect(g).connect(sfx);o.start(at);o.stop(at+duration+.1)
 }
 }
 }),
 step:safe(kind=>{
 let pan=rnd(-.15,.15);
 if(kind==='snow'){burst('bandpass',rnd(1500,2100),700,.12,.34,.8,pan);burst('highpass',3600,5200,.07,.1,.7,pan,.05)}
 else if(kind==='wood'){burst('lowpass',420,130,.13,.9,3,pan);burst('bandpass',1500,700,.04,.12,1,pan)}
 else if(kind==='water'){burst('bandpass',900,2300,.24,.42,1.1,pan);burst('lowpass',600,240,.18,.3,1,pan,.05)}
 else burst('lowpass',900,300,.09,.3,1,pan)
 }),
 ignite:safe(()=>{burst('lowpass',200,2600,.85,.95,.8);burst('bandpass',900,320,1.4,.4,.8,0,.2);let n=ac.currentTime+.12;[62,69,74,77].forEach((m,i)=>bell(m,n+i*.11,.12))}),
 out:safe(()=>{burst('highpass',5200,1600,.75,.4,.6);tone(50,ac.currentTime,.9,.2,'triangle',.02)}),
 warn:safe(()=>burst('bandpass',380,1500,1.5,.5,7)),
 shard:safe(()=>{let n=ac.currentTime;[74,81,86,90].forEach((m,i)=>bell(m,n+i*.085,.12))}),
 find:safe(()=>{if(W>=5){burst('bandpass',950,2600,.65,.28);return}let n=ac.currentTime;[...(scores[W][0].slice(1)),scores[W][0][1]+24].forEach((m,i)=>bell(m+12,n+i*.1,.1))}),
 fall:safe(()=>{burst('lowpass',700,90,1.6,.8,.7);[50,49,45].forEach((m,i)=>tone(m,ac.currentTime+i*.3,2,.16,'triangle',.05))}),
 }
})();

const Node3=T.Object3D,Turn=T.Quaternion;
