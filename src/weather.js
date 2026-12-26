// Wet surfaces retain water after a shower. Contact rings and animal wakes share river coordinates.
const weather={cover:0,elapsed:0};
function initWeather(){
 weather.cover=weather.elapsed=0;
 U('breeze',new T.Vector2());U('walkerPos',new V());
 U('muzzle',new V());U('wakes',channels());U('wetness',W===5?.72:0);
 U('nightMix',0);U('drySeason',0)
}
function updateWeather(dt){
 const p=camera.position;
 uniforms.walkerPos.value.copy(p);
 if(W===3||W===5){
  const dir=Math.atan2(travelDelta.z*-1,travelDelta.x);
  const strength=playing&&p.y<1.68?clamp(travelDelta.length()*18):0;
  const wake=uniforms.wakes.value[3];
  wake.set(p.x,p.z,dir,wake.w+(strength-wake.w)*(1-exp(-dt*6)));
  const phase=$('#skyTime').value;
  uniforms.nightMix.value=phase==='cycle'?.5-.5*cos(time*TAU/420):Number(phase)
 }
 if(W!==5)return;
 const mode=$('#monsoon').value;
 const dry=uniforms.drySeason.value=Number($('#season').value);
 const rain=mode==='variable'?clamp(.5+.41*sin(time*.096+.41)+.13*cos(time*.39))*(1-.89*dry):Number(mode);
 const wet=uniforms.wetness;
 wet.value+=(rain-wet.value)*(1-exp(-dt*(rain>wet.value?.64:.037)));
 uniforms.storm.value=rain;
 uniforms.muzzle.value.z=0;
 uniforms.breeze.value.set(.22+.8*rain+.21*cos(time*.51),.26*sin(time*.77));
 weather.elapsed-=dt;
 if(weather.elapsed<=0){
  weather.elapsed=.16;
  let cover=0;
  for(const [x,z,r] of trunks)cover=max(cover,1-hypot(x-p.x,z-p.z)/(r*5+.65));
  weather.cover=cover
 }
}
