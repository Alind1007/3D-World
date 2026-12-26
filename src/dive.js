// Echoes Below. Progress in a dive is independent of previously opened sites.
const dive={on:false,cut:false,whales:false},receiver=$('#receiver'),debrief=$('#debrief');
const pausedView=()=>board.open||consoleBox.open||framing||receiver.open||debrief.open||dive.cut;
const relayTips=[
 'Follow the vents through the western tunnel to the relay above the chest.',
 'Look for the mast beyond the arch. A hydrophone hangs off its bow.',
 'Swim through the eastern tunnel. A pulse from the violet spires marks a hydrophone.'
];
function startDive(){
 Object.assign(dive,{on:true,done:[false,false,false],n:0,clock:0,miss:0,rescues:0,air:1,cut:false,whales:false,ping:-100,alarm:false});
 actionTime.fill(-100);reset();setDestination(0);document.body.classList.add('diving');
 say('The whales have fallen silent. Tune three relays to bring their calls back to the reef.',7);
 $('#ping').disabled=false;airGauge();pingReef()
}
function endDive(swim=false){
 dive.on=dive.cut=false;dive.whales=swim;document.body.classList.remove('diving','cinema');
 $('#caption').classList.remove('on');uniforms.echo.value=-1;
 if(W===0)setDestination([0,1,2].find(i=>!found(i))??0)
}
function pingReef(){
 if(!dive.on||pausedView()||time-dive.ping<5)return;
 dive.ping=time;refreshRoute();snd.sonar();$('#ping').blur()
}
$('#ping').onclick=pingReef;
function airGauge(){
 let a=dive.air;
 $('#relayCount').textContent=dive.n+' / 3 relays';
 $('#litres').textContent='O₂ '+Math.ceil(a*100)+'%';
 $('#airBar').style.transform='scaleX('+a+')';$('#airBar').classList.toggle('low',a<.25);
 let n=Math.ceil(5-time+dive.ping);
 $('#ping').disabled=n>0;$('#ping').textContent=n>0?'Sonar '+n+'s':keyed('C','Sonar')
}
function tune(){
 if(dive.done[chosen]){nextSite();return}
 stop();release();dive.locks=0;dive.phase=0;dive.failures=0;dive.ready=0;
 $('#station').textContent=sites[0][chosen][0];$('#sync').textContent=keyed('F','Lock signal');
 $('#caption').classList.remove('on');receiver.showModal();$('#sync').focus();signalBand()
}
function signalBand(){
 dive.center=[.5,.7,.32][dive.locks];
 dive.radius=$('#assist').checked?.25:.16-.02*dive.n+min(.09,dive.failures*.03);
 $('#band').style.left=100*(dive.center-dive.radius)+'%';$('#band').style.width=200*dive.radius+'%';
 $('#feedback').textContent='Signal '+(1+dive.locks)+' of '+(1+dive.n);sweep(0)
}
function sweep(dt){
 dive.phase+=dt*($('#assist').checked?1.15:1.75+.24*dive.n);
 dive.needle=.5-.48*cos(dive.phase);
 $('#cursor').style.left=100*dive.needle+'%'
}
function lockSignal(){
 if(!receiver.open||time<dive.ready)return;
 dive.ready=time+.19;
 if(abs(dive.needle-dive.center)>dive.radius){
 dive.miss++;dive.failures++;signalBand();$('#feedback').textContent='Off frequency · Try the next pass';snd.out();return
 }
 dive.failures=0;
 if(++dive.locks<=dive.n){snd.shard();signalBand();return}
 receiver.close();dive.done[chosen]=true;dive.n++;dive.air=1;airGauge();
 actionTime[chosen]=time;finds.add(chosen);chartTime=0;snd.find();
 try{localStorage.setItem(storageKey,JSON.stringify([...finds]))}catch{}
 if(dive.n===3){
 stop();dive.cut=dive.whales=true;snd.call();dive.start=time;uniforms.echo.value=-1;
 document.body.classList.add('cinema');say('Listen. Two voices, just beyond the reef.',4.6);
 camera.position.set(0,5.2,12+max(0,10/camera.aspect-12));pitch=.093;yaw=$('#calm').checked?0:.19;camera.rotation.set(pitch,yaw,0,'YXZ');
 return
 }
 announce('Relay online  ·  Oxygen restored');nextSite()
}
$('#sync').onclick=lockSignal;$('#abort').onclick=()=>receiver.close();
receiver.onclose=()=>{wake();grab()};
function diveStep(dt){
 if(!dive.on||atlas.open||guide.open||debrief.open||framing)return;
 if(dive.cut){
 let t=time-dive.start;
 if(!$('#calm').checked){yaw=(.19-.035*t)*min(1,camera.aspect);camera.position.z=12+max(0,10/camera.aspect-12)-.17*t}
 camera.rotation.set(pitch,yaw,0,'YXZ');
 if(t>=11)finishDive();return
 }
 if(receiver.open){sweep(dt);dive.clock+=dt;return}
 dive.clock+=dt;
 let pulse=time-dive.ping;uniforms.echo.value=pulse<4?pulse:-1;
 let high=camera.position.y>=9;
 dive.air=clamp(dive.air+dt*(high ? .24 : -($('#assist').checked?.006:.013)*(1+.7*zoom)));
 if(dive.air<.25&&!dive.alarm){dive.alarm=true;snd.warn();say('Low oxygen. Tune a relay or rise to the surface to refill.',6)}
 if(dive.air>.3)dive.alarm=false;
 if(!dive.air){
 dive.rescues++;reset();camera.position.y=10;dive.air=1;refreshRoute();snd.fall();say('Emergency ascent. Your repaired relays are still online.')
 }
 airGauge()
}
function finishDive(){
 let stars=1+Number(!dive.miss)+Number(!dive.rescues),secs=Math.ceil(dive.clock);
 let best=secs;
 try{best=min(secs,Number(localStorage.getItem('meridian-dive'))||secs);localStorage.setItem('meridian-dive',best)}catch{}
 $('#dStars').textContent='★'.repeat(stars)+'☆'.repeat(3-stars);
 $('#dTime').textContent=secs+' s';$('#dMiss').textContent=dive.miss;$('#dRescue').textContent=dive.rescues;
 $('#dRecord').textContent='Best time '+best+' s  ·  '+(stars===3?'Perfect dive':'Earn a star for perfect tuning and one for avoiding rescues.');
 debrief.showModal();release()
}
$('#dHome').onclick=()=>debrief.close('home');$('#retry').onclick=()=>debrief.close('retry');$('#linger').onclick=()=>debrief.close('stay');
debrief.onclose=()=>{
 let v=debrief.returnValue;debrief.returnValue='';
 if(v==='home'){menu();return}
 endDive(v!=='retry');stop();if(v==='retry')startDive();else {sites[0]=destinations[0].concat(routes);dive.start=time-7;announce(keyed('P','Photo mode')+'  ·  Follow the whales')}
 wake();grab()
};
