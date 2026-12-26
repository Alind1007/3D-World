'use strict';
const $ = selector => document.querySelector(selector);
const root=document.documentElement, nav=$('nav'), menu=$('#menu'), hero=$('#home');
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const motionButton=$('#motion'), themeButton=$('#theme');
let paused=motion.matches, night=false;
function buttonState(el,icon,label){
  el.setAttribute('aria-label',label);
  el.title=label;
  el.querySelector('use').setAttribute('href','#'+icon);
}
function setNight(value){
  night=value;
  root.classList.toggle('night',value);
  buttonState(themeButton,value?'sun':'moon',value?'Switch to day':'Switch to night');
  document.querySelector('meta[name="theme-color"]').content=value?'#06192d':'#0b478c';
}
themeButton.onclick=()=>setNight(!night);
function toggleMenu(open){
  menu.setAttribute('aria-expanded',open);
  nav.classList.toggle('open',open);
  if(open)nav.querySelector('a').focus({preventScroll:true});
}
menu.onclick=()=>toggleMenu(!nav.classList.contains('open'));
document.addEventListener('click',e=>{if(!menu.contains(e.target))toggleMenu(false)});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&nav.classList.contains('open')){toggleMenu(false);menu.focus()}
});
document.addEventListener('focusin',e=>{if(!e.target.closest('header'))toggleMenu(false)});
const sections=[...nav.querySelectorAll('a')].map(a=>[a,$(a.hash)]);
function onScroll(){
  $('header').classList.toggle('solid',scrollY>40||nav.classList.contains('open'));
  let current=null;
  for(const [link,section] of sections)if(section.getBoundingClientRect().top<innerHeight*.38)current=link;
  for(const [link] of sections){
    if(link===current)link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  }
}
onScroll();
addEventListener('scroll',onScroll,{passive:true});
for(const link of document.querySelectorAll('.project')){
  const art=link.querySelector('.frame');
  link.onpointermove=e=>{
    if(paused||e.pointerType==='touch')return;
    const r=link.getBoundingClientRect();
    art.style.setProperty('--rx',((.5-(e.clientY-r.y)/r.height)*8)+'deg');
    art.style.setProperty('--ry',(((e.clientX-r.x)/r.width-.5)*10)+'deg');
  };
  link.onpointerleave=()=>art.removeAttribute('style');
}

// Paper airplanes are folded fans of triangular faces. Apply roll, pitch, yaw
// in model space, then sort by depth and project through a pinhole camera.
const canvas=$('#flight'), ctx=canvas.getContext('2d');
const {sin,cos,PI,abs,pow,max,min}=Math;
const tau=2*PI;
let w,h,compact,clock=0,frame=0,prev=0,visible=true,letters=[],launches=[];
const mouse={x:-500,y:-500,x0:-500,y0:-500};
const verts=[
  [.76,0,0],[-.53,-.1,-.55],[-.38,-.07,-.035],[-.34,.23,0],
  [-.38,-.07,.035],[-.53,-.1,.55]
];
const warm=['#ff7333','#b33f1d','#e45124','#ffbb61'];
const paper=['#f5d5a2','#bd7548','#ddaa71','#fff9df'];
function plane(x,y,size,heading,yaw,roll,colors,dir=1){
  const vertices=verts.map(([X,Y,Z])=>{
    const z=Z*cos(roll)-Y*sin(roll),v=Z*sin(roll)+Y*cos(roll);
    const u=X*cos(yaw)+z*sin(yaw),d=z*cos(yaw)-X*sin(yaw);
    const zoom=size*3/(3-d);
    return [x+dir*zoom*(u*cos(heading)-v*sin(heading)),y+zoom*(u*sin(heading)+v*cos(heading)),d];
  });
  const faces=[1,2,3,4].map(i=>({i,depth:vertices[i][2]+vertices[i+1][2]})).sort((a,b)=>a.depth-b.depth);
  for(const {i} of faces){
    ctx.fillStyle=colors[i-1];
    ctx.beginPath();
    for(const k of [0,i,i+1])ctx.lineTo(vertices[k][0],vertices[k][1]);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle='rgba(255,239,202,.44)';
    ctx.lineWidth=.6;
    ctx.stroke();
  }
}
function sparkle(x,y,size,alpha){
  if(alpha<.04)return;
  ctx.globalAlpha=min(alpha,1);
  ctx.fillStyle='#fff7d4';
  ctx.beginPath();
  ctx.moveTo(x-size,y);
  ctx.quadraticCurveTo(x,y,x,y-size*1.45);
  ctx.quadraticCurveTo(x,y,x+size,y);
  ctx.quadraticCurveTo(x,y,x,y+size*1.45);
  ctx.quadraticCurveTo(x,y,x-size,y);
  ctx.fill();
  ctx.globalAlpha=1;
}
let waterfallBounds;
function fit(){
  w=hero.clientWidth;h=hero.clientHeight;
  compact=matchMedia('(max-aspect-ratio: 4/5)').matches;
  const aspect=compact?941/1672:1672/941;
  const skyHeight=$('#sky').clientHeight;
  const W=max(w,skyHeight*aspect),H=W/aspect;
  const anchor=parseFloat(getComputedStyle($('#sky img')).objectPosition.split(' ')[1])/100;
  waterfallBounds={W,H,offsetY:(skyHeight-H)*(anchor||0)};
  const dpr=min(2,devicePixelRatio||1);
  canvas.width=w*dpr;canvas.height=h*dpr;
  ctx.setTransform(dpr,0,0,dpr,0,0);
  const top=hero.getBoundingClientRect().top;
  letters=[...document.querySelectorAll('.name i')].map((el,i)=>{
    el.style.transform='';
    const r=el.getBoundingClientRect();
    return {el,x:r.left+r.width/2,y:r.top-top+r.height/2,size:r.height,i};
  });
  onScroll();requestPaint();
}
function wingMotion(){
  const scroll=min(1,max(0,scrollY/h));
  const retreat=pow(scroll,1.5);
  for(const {el,x,y,size,i} of letters){
    const dx=(x-mouse.x)/size,dy=(y-mouse.y)/size;
    const lift=paused?0:Math.exp(-2.8*(dx*dx+dy*dy));
    const distance=paused?0:retreat;
    el.style.transform='translate3d('+((i-5)*distance*size*.19)+'px,'+
       (size*(distance*(.5+.42*sin(i*2))-.155*lift))+'px,'+lift*size*.26+
       'px) rotateY('+(distance*72+lift*dx*44)+'deg) rotateZ('+(distance*(i-5)*4+lift*dx*14)+'deg)';
  }
}
// The waterfall particles follow the two cliffs in the art at any crop.
function falls(t){
  const {W,H,offsetY}=waterfallBounds;
  const count=compact?84:148;
  ctx.lineWidth=1;
  for(let i=0;i<count;i++){
    const left=i%2;
    const center=compact?(left?.108:.923):(left?.225:.771);
    const u=(t*(.37+(i*1.129%1)*.44)+i*.618)%1;
    const v=u*(.18+.82*u);
    const x=(w-W)/2+W*(center+((i*.723%1)-.5)*(compact?.037:.014)*(1+v*.7)+sin(t*2+i)*.0008);
    const y=offsetY+H*((compact?.38:.37)+v*(compact?.19:.28));
    ctx.strokeStyle='rgba(245,253,255,'+(.48*sin(u*PI))+')';
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x,y+H*(.001+.014*v));ctx.stroke();
  }
}
function air(t){
  const spread=min(w,h*1.58);
  const glide=mouse.x<0?0:mouse.x/w-.5;
  const tilt=mouse.y<0?0:mouse.y/h-.5;
  for(let i=0;i<85;i++){
    let u=(i*.61803+.008*t)%1, v=(i*.317+.91-t*.012+10000)%1;
    let light=sin(t*1.55+i*97);
    const s=(i%7===0?3.6:1.35)*max(.7,spread/1550);
    sparkle(w*u+sin(t+i)*8,h*v,s,(night?.48:.22)+light*.42);
  }
  // A small flock, receding away from the viewer.
  for(let i=0;i<7;i++){
    const phase=(t*.017+i*.026+.74)%1;
    const X=w*(phase*1.18-.09),Y=h*((compact?.18:.205)+.035*sin(t*.45+i*.8)+.025*cos(i*4));
    const s=spread*(.007+.004*cos(i)),beat=.15+.36*sin(3.8*t+i*1.4);
    ctx.strokeStyle=night?'#d9deff9c':'#0b284baf';ctx.lineWidth=max(1,1.6*s/12);
    ctx.beginPath();ctx.moveTo(X-s,Y-s*beat);ctx.quadraticCurveTo(X-s*.53,Y-s*.34,X,Y);
    ctx.quadraticCurveTo(X+s*.45,Y-s*.42,X+s,Y-s*beat);ctx.stroke();
  }
  const spots=compact?[[.105,.689,.106,-.39,1],[.826,.24,.081,-.23,-1]]:
    [[.107,.653,.085,-.4,1],[.882,.299,.055,-.25,-1],[.866,.727,.033,.12,-1]];
  for(const [i,[x,y,length,angle,direction]] of spots.entries()){
    const a=t*.54+i*1.74;
    const cx=w*(x+.024*sin(a)-glide*.063)+scrollY*.22*direction;
    const cy=h*(y+.036*cos(a*1.17)-tilt*.07)-scrollY*(i+1)*.13;
    const size=length*spread;
    const heading=angle+.125*sin(a*1.17);
    ctx.save();
    ctx.translate(cx,cy);ctx.scale(direction,1);ctx.rotate(heading);
    ctx.beginPath();
    ctx.moveTo(-size*.48,0);
    ctx.bezierCurveTo(-size*1.32,0,-size*1.8,-size*.54,-size*2.8,size*.1);
    ctx.strokeStyle='rgba(255,250,225,.85)';ctx.lineWidth=1.5;ctx.setLineDash([5,7]);ctx.lineDashOffset=-t*15;ctx.stroke();
    ctx.restore();
    plane(cx,cy,size,heading,-.32+.22*cos(a),.66+.23*sin(a*1.75),i===2?paper:warm,direction);
  }
}
function launch(x,y){
  if(paused)return;
  launches.push({x,y,t:clock,dir:x<w*.5?1:-1});
  if(launches.length>8)launches.shift();
}
function flight(t){
  launches=launches.filter(o=>t-o.t<3.3);
  for(const o of launches){
    const p=(t-o.t)/3.3, u=p*p*(3-2*p);
    const dx=o.dir>0?w*1.23-o.x:-w*.23-o.x;
    const ypos=k=>o.y*(1-.78*k)-h*.17*sin(k*2*PI);
    for(let i=1;i<24;i++){
      const k=u-i*.011;
      if(k>0)sparkle(o.x+dx*k,ypos(k),1+2*(i%3===0),.8-i/30);
    }
    plane(o.x+dx*u,ypos(u),min(w,h)*(.02+.15*sin(PI*p)),Math.atan2(ypos(u+.01)-ypos(u),abs(dx)*.01),.25*sin(t),.65+tau*u,paper,o.dir);
  }
}
function render(now){
  frame=0;
  if(!visible||document.hidden)return;
  if(!paused)clock+=min(.045,(now-prev)/1000);
  prev=now;
  mouse.x+=(mouse.x0-mouse.x)*.15;mouse.y+=(mouse.y0-mouse.y)*.15;
  ctx.clearRect(0,0,w,h);
  falls(clock);air(clock);flight(clock);wingMotion();
  if(!paused)requestPaint();
}
function requestPaint(){
  if(!frame&&visible&&!document.hidden)frame=requestAnimationFrame(render);
}
function setPaused(value){
  paused=value;
  root.classList.toggle('paused',value);
  buttonState(motionButton,value?'play':'pause',value?'Play motion':'Pause motion');
  requestPaint();
}
themeButton.addEventListener('click',requestPaint);
motionButton.onclick=()=>setPaused(!paused);
motion.addEventListener('change',e=>setPaused(e.matches));
hero.addEventListener('pointermove',e=>{
  if(paused||e.pointerType==='touch')return;
  mouse.x0=e.clientX;mouse.y0=e.clientY-hero.getBoundingClientRect().top;
});
hero.addEventListener('pointerleave',()=>{mouse.x0=mouse.y0=-500});
hero.addEventListener('click',e=>{
  if(!e.target.closest('a,button,.footbar'))launch(e.clientX,e.clientY-hero.getBoundingClientRect().top);
});
$('.brand').addEventListener('click',()=>{if(scrollY<100)launch(w*.06,h*.08)});
document.addEventListener('visibilitychange',requestPaint);
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;requestPaint()}).observe(hero);
new ResizeObserver(fit).observe(hero);
document.fonts.ready.then(fit);
setPaused(paused);fit();

// Each chapter has a flight path in the margin. The plane follows scroll
// position in either direction, with its heading derived from the tangent.
const paths=[...document.querySelectorAll('.chapter h2')].map((title,index)=>{
  const scene=document.createElementNS('http://www.w3.org/2000/svg','svg');
  const reverse=index%2===1;
  scene.setAttribute('viewBox','0 0 350 135');
  scene.setAttribute('aria-hidden','true');
  scene.setAttribute('class','pathArt');
  const curves=[
    'M0 105 C72 125 164 25 122 24 C69 22 151 151 322 27',
    'M5 82 C59 4 121 125 202 77 C300 21 201 -12 204 40 C206 92 280 110 321 62',
    'M5 98 Q54 47 121 77 C212 117 225 22 181 24 C127 26 204 145 320 46',
    'M5 86 C86 -38 93 160 210 77 S215 10 220 53 Q232 102 322 64'
  ];
  scene.innerHTML='<g'+(reverse?' transform="translate(350 0) scale(-1 1)"':'')+'><path d="'+curves[index]+'" fill="none" stroke="currentColor" stroke-width="1.8" stroke-dasharray="4 8" stroke-linecap="round"/><g class="paper"><path d="M39 0 -25 -20 -15 -2Z" fill="#ff8246"/><path d="M39 0 -15 -2 -22 14Z" fill="#bd4c27"/><path d="M39 0 -22 14 -5 5Z" fill="#ed6d35"/><path d="M39 0 -29 22 -11 1Z" fill="#ffac60"/></g></g>';
  title.parentNode.insertBefore(scene,title);
  const line=scene.querySelector('path'), length=line.getTotalLength();
  const craft=scene.querySelector('.paper');
  return {scene,craft,line,length};
});
let pathFrame;
function movePaper(){
  pathFrame=0;
  for(const {scene,craft,line,length} of paths){
    const box=scene.getBoundingClientRect();
    if(!box.width||box.bottom<0||box.top>innerHeight)continue;
    const distance=length*(paused?.91:min(.98,max(.03,1.13-box.top/innerHeight)));
    const p=line.getPointAtLength(distance),q=line.getPointAtLength(distance+1);
    const angle=Math.atan2(q.y-p.y,q.x-p.x)*180/PI;
    craft.setAttribute('transform','translate('+p.x+' '+p.y+') rotate('+angle+')');
    line.style.strokeDashoffset=-distance*.19;
  }
}
function requestPaths(){if(!pathFrame)pathFrame=requestAnimationFrame(movePaper)}
addEventListener('scroll',requestPaths,{passive:true});
addEventListener('resize',requestPaths);
motionButton.addEventListener('click',requestPaths);
document.fonts.ready.then(requestPaths);
const entries=new IntersectionObserver((items,observer)=>{
  for(const {target,isIntersecting} of items){
    if(!isIntersecting)continue;
    observer.unobserve(target);
    if(!paused)target.animate([
      {opacity:.18,transform:'translateY(22px)',clipPath:'inset(0 0 48% 0)'},
      {opacity:1,transform:'translateY(0)',clipPath:'inset(-20% -5% -20% -5%)'}
    ],{duration:640,easing:'cubic-bezier(.2,.8,.3,1)'});
  }
},{threshold:.12});
document.querySelectorAll('.chapter h2,.metrics strong,.frame').forEach(el=>entries.observe(el));
