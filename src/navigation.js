const names=['Coral Passage','Earth Orbit','Winter Valley','Palm Lagoon','Neon Bay','Emerald Basin','Hollow Parish'];
['Ocean','Orbit','Valley','Island','City','Jungle','Horror'].forEach((n,i)=>{
 let b=document.createElement('button');b.textContent=n;b.style.backgroundImage='url('+thumbs[i]+')';b.onclick=()=>choose(i);$('nav').append(b)
});
// The map and the guide share a walkable grid in world coordinates.
const atlas=$('#atlas'),mapCanvas=$('#chart'),mini=$('#mini'),N=331;
const zone=()=>region[W],cell=()=>zone()[2]/(N-1);
function gridPoint(i){return [zone()[0]+i%N*cell(),zone()[1]+floor(i/N)*cell()]}
function gridIndex(x,z){return clamp(Math.round((x-zone()[0])/cell()),0,N-1)+N*clamp(Math.round((z-zone()[1])/cell()),0,N-1)}
function allowed(x,z){
 if(chapelWall(x,z))return false;
 if(W===0){
 if(abs(x)>84||abs(z)>84)return false;
 let a=min(abs(x-west),abs(x-east));
 if(z<2.6&&z>-27.5&&a>2.35&&a<8.3)return false;
 if(z< -21&&z> -36&&abs(x-5)<4.5)return false
 }
 if(W===1&& (abs(x)>260||hypot(x-13,z+76)<43||hypot(x-53,z+62)<11))return false;
 if(W===2&&abs(x-6)<4.43&&abs(z+2)<3.8)return false;
 if(W===3&&(hypot(x-36,z+42)<3||hypot(x+30,z+48)<10))return false;
 if(W===4&&(x< -207||x>88||min(abs(x-40*Math.round(x/40)),abs(z-40*Math.round(z/40)))>5.35))return false;
 return true
}
function onBoardwalk(x,z){return W===5&&abs(z+10)<1.05&&x>-.74&&x<6.46}
function navHeight(x,z){
 if(W<2)return W===1?0:max(-1.76,surfaceY(x,z)+1.51);
 return eyeHeight(x,z)
}
function grid(){
 navGrid=new Uint8Array(N*N);
 for(let i=0;i<navGrid.length;i++){
 let [x,z]=gridPoint(i);navGrid[i]=allowed(x,z)?1:0;
 if(W===0&&min(abs(x-west),abs(x-east))<3&&z<2&&z>-27&&navGrid[i])navGrid[i]=2
 }
 const block=(x,z,r)=>{
 let a=gridIndex(x-r,z-r),b=gridIndex(x+r,z+r);
 for(let j=floor(a/N);j<=floor(b/N);j++)for(let i=a%N;i<=b%N;i++){
 let k=j*N+i,[X,Z]=gridPoint(k);if(hypot(X-x,Z-z)<r)navGrid[k]=0
 }};
 for(let [x,y,z,a,b] of rocks){
 if(W===1&&abs(y)>b+5)continue;
 if(W===0&&y+b< -2)continue;
 block(x,z,a+.49)
 }
 for(let [x,z,r] of trunks)block(x,z,r+.46);
 if(W===0)for(let i=0;i<N*N;i++){
 let [x,z]=gridPoint(i);
 if(abs(x+2)<2&&abs(z+18)<3||min(abs(x-west),abs(x-east))<2.19&&z<5&&z>-27)navGrid[i]=1
 }
}
function nearest(x,z){
 let idx=gridIndex(x,z);if(navGrid[idx])return idx;
 let best=Infinity;
 for(let i=0;i<N*N;i++)if(navGrid[i]){
 let [a,b]=gridPoint(i),d=(x-a)**2+(z-b)**2;
 if(d<best){best=d;idx=i}
 }return idx
}
function visible(a,b){
 let [x,z]=gridPoint(a),[u,v]=gridPoint(b),n=Math.ceil(hypot(x-u,z-v)/cell()*2.5);
 for(let j=1;j<n;j++){
 let X=x+(u-x)*j/n,Z=z+(v-z)*j/n;
 if(!allowed(X,Z)||!navGrid[gridIndex(X,Z)])return false
 }
 return true
}
function findPath(site=sites[W][chosen]){
 const [_,x,z,alt]=site,p=camera.position;
 let src=nearest(p.x,p.z),dest=nearest(x,z);
 // Breadth-first search with diagonal corner checks and visibility pruning.
 let q=[src],back=new Int32Array(N*N).fill(-1);back[src]=src;
 for(let j=0;j<q.length&&back[dest]<0;j++){
 let a=q[j];for(let k of [1,-1,N,-N,N-1,N+1,1-N,-N-1]){
 let b=a+k;if(!navGrid[b]||back[b]!==-1||abs(a%N-b%N)>1)continue;
 if(abs(k)!==1&&abs(k)!==N&&(!navGrid[a-a%N+b%N]||!navGrid[b-b%N+a%N]))continue;
 q.push(b);back[b]=a
 }}
 if(back[dest]<0)return [];
 let ids=[dest];while(ids.at(-1)!==src)ids.push(back[ids.at(-1)]);
 ids.reverse();let path=[];
 for(let i=0;i<ids.length;){
 let j=ids.length-1;while(j>i+1&&!visible(ids[i],ids[j]))j--;
 if(i===0&&hypot(gridPoint(src)[0]-p.x,gridPoint(src)[1]-p.z)>cell())path.push(gridPoint(src));
 path.push(gridPoint(ids[j]));if(j>=ids.length-1)break;i=j;
 }
 if(allowed(x,z)&&navGrid[gridIndex(x,z)])path[path.length-1]=[x,z];
 let result=[],a=p.x,b=p.z;
 for(let [X,Z] of path){
 let n=max(1,Math.ceil(hypot(X-a,Z-b)/(W===1?5:1.1)));
 for(let j=1;j<=n;j++){
 let u=a+(X-a)*j/n,v=b+(Z-b)*j/n;
 let y=W===1?alt:navHeight(u,v);
 if(!W)y+=(alt-y)*clamp(1-hypot(u-x,v-z)/7);
 result.push(new V(u,y,v))
 }a=X;b=Z
 }
 if(W===1)result.forEach((u,j)=>u.y=p.y+(alt-p.y)*(j+1)/result.length);
 return result
}
function targetDistance(i=chosen){
 let s=sites[W][i],p=camera.position;
 return hypot(p.x-s[1],p.z-s[2],W<2?p.y-s[3]:0)
}
function refreshRoute(){
 if(!navGrid)return;
 trail=findPath();routeTimer=time+.8;
 if(!trail.length&&pilot){pilot=false;announce('Route blocked · Reset your view with R')}
}
function setDestination(i){
 if(W===2&&quest.on)i=questTarget();
 chosen=i;pilot=false;settling=0;arrived=false;refreshRoute();chartTime=0
}
function startGuide(){
 if(quest.cut)return;
 if(campaign.active&&campaign.win){openBoard(true);return}
 if(quest.on&&!$('#assist').checked){refreshRoute();quest.motes=time+9;return}
 if(pilot){pilot=false;stop();return}
 stop();settling=0;refreshRoute();
 if(trail.length){pilot=true;arrived=false}
 else announce('Route blocked · Reset your view with R')
}
function lookAt(x,y,z,dt){
 let p=camera.position,dx=x-p.x,dy=y-p.y,dz=z-p.z;
 let delta=Math.atan2(-dx,-dz)-yaw;
 yaw+=clamp(Math.atan2(sin(delta),cos(delta))*3.9,-1.45,1.45)*dt;
 pitch+=clamp(Math.atan2(dy,hypot(dx,dz))-pitch,-.52,.52)*dt*2.3;
 camera.rotation.set(pitch,yaw,0,'YXZ')
}
function guideStep(dt){
 let p=camera.position,s=sites[W][chosen];
 if(settling>0){
 settling-=dt;lookAt(s[6],s[8],s[7],dt);return
 }
 if(!trail.length){pilot=false;return}
 let a=trail[0],b=trail[min(3,trail.length-1)],dist=p.distanceTo(a);
 if(trail.length>2)lookAt(b.x,W<2?b.y:p.y-.24,b.z,dt);
 else lookAt(s[6],s[8],s[7],dt);
 let rate=[4.9,19,5.2,6.3,13,5.6,5.3][W],step=rate*dt*(campaign.active&&trail.length>10?1.64:1);
 previousPosition.copy(p);
 travelDelta.subVectors(a,p);
 if(W>=2)travelDelta.y=0;
 let distance=travelDelta.length();
 travelDelta.multiplyScalar(min(1,step/max(.0001,distance)));
 moveBody(p,travelDelta,dt);
 const left=W>=2?hypot(p.x-a.x,p.z-a.z):p.distanceTo(a);
 if(left<.025){trail.shift();stalled=0}
 else if(left>=distance-.0001||p.distanceToSquared(previousPosition)<1e-9){
  stalled+=dt;
  if(stalled>.65){stop();refreshRoute();announce('Path obstructed · Try another approach');return}
 }else stalled=0;
 if(!trail.length){pilot=false;stop();settling=1.7;routeTimer=0}
}
function announce(t){
 $('#notice').textContent=t;flashEnd=time+4.7
}
function act(){
 if(!playing||atlas.open||guide.open||results.open)return;
 if(campaign.active){jobAction();return}
 if(W===2&&quest.on){questAct();return}
 let i=chosen;
 if(targetDistance()>range()){
 i=sites[W].findIndex((s,j)=>targetDistance(j)<=range());if(i<0){announce('Move closer or press G for a guided route');return}
 setDestination(i)
 }
 if(i>=siteCount()){openBoard();showBrief(i-siteCount());return}
 if(dive.on){tune();return}
 stop();pilot=false;settling=1.5;
 finds.add(siteID(i));actionTime[i]=time;
 try{saveValue(storageKey,JSON.stringify([...finds]))}catch{}
 let text=[['Treasure recovered','Distress flare lit','Crystals awakened'],['Solar array online','Plasma core online','Meteor shower started'],['Fire lit','Lanterns lit','Aurora revealed'],['Boat under sail','Lighthouse online','Caldera erupting'],['Neon remixed','Wheel in motion','Fireworks launched'],['The herd is gathering','Butterflies released','Tiger approaching','Crocodile surfacing','The troop replies'],['Candles lit','Spirits awakened','Well sealed']][W][i];
 announce(text+'  ·  '+(finds.size===23?'All 23 discovered':finds.size+' / 23 discovered'));
 chartTime=0;reflectionDirty=true;snd.find();
}
function range(){return [3.1,6.5,2.9,3.5,5,3.6,3.6][W]}
function nextSite(){
 for(let i=1;i<=siteCount();i++)if(!found((chosen+i)%siteCount())){setDestination((chosen+i)%siteCount());return}
 openMap()
}
function positionOnMap(x,z){
 let [u,v,d]=zone();return [(x-u)/d*660+30,(z-v)/d*660+30]
}
function mapBase(){
 relief=document.createElement('canvas');relief.width=relief.height=720;
 const ctx=relief.getContext('2d'),[x,z,d]=zone();
 ctx.fillStyle='#092031';ctx.fillRect(0,0,720,720);
 let image=ctx.getImageData(0,0,720,720),pix=image.data;
 for(let j=0;j<720;j++)for(let i=0;i<720;i++){
 let u=x+(i-30)*d/660,v=z+(j-30)*d/660,h=ground(u,v),col,shade=1;
 if(W===1){
 let r=hypot(u-13,v+76),m=hypot(u-53,v+62);
 col=r<39?[42,103,157]:m<8?[144,152,166]:[13,22,40];
 if(r<39)shade=.86-.42*(u-13)/39-.37*(v+76)/39+.23*cos(v*.86)*sin(u*.36);
 else if((i*391+j*593+i*j)%593===0)shade=5
 }else if(W===4){
 let t=min(abs(u-40*Math.round(u/40)),abs(v-40*Math.round(v/40)));
 col=u>89?[12,70,96]:t<6?[77,84,114]:[32,38,61];
 if(abs(t-6)<.55)col=[120,96,135];
 if(t>6&&u<89&&min(abs(u-20*Math.round(u/20)),abs(v-20*Math.round(v/20)))<.6)shade=.5;
 }else{
 let slope=(h-ground(u-.24,v-.32))/.4;
 shade=clamp(.95+.38*slope,.55,1.35);
 if(abs(h/(W===2?3:1)-Math.round(h/(W===2?3:1)))<.036)shade*=.79;
 col=W===5?(h<0?[27,121,143]:[37+6*h,107+6*h,77]):W===6?[66+7*h,67+6*h,82+7*h]:W===0?[17+3*h,95+11*h,112+10*h]:h<0?[12,74+max(-24,h*5),101]:W===2?[91+h*2,120+h*2,141+h*2]:h<1.3?[181,155,111]:[46,108,88];
 if(W===3&&hypot(u+30,v+48)<16)col=h>9?[221,101,55]:[93,68,70];
 if(W===0&&v<0&&v>-25){
 let a=min(abs(u-west),abs(u-east));if(a<7)col=a<3.5?[31,149,146]:[9,41,58]
 }
 }
 let k=(j*720+i)*4;for(let a=0;a<3;a++)pix[k+a]=col[a]*shade;
 }
 ctx.putImageData(image,0,0);
 ctx.fillStyle='#05152764';
 if(W!==1)for(let [a,b,c,r] of rocks){
 let [i,j]=positionOnMap(a,c);ctx.beginPath();ctx.arc(i,j,r*660/d,0,TAU);ctx.fill()
 }
 for(let [a,b] of trunks){let [i,j]=positionOnMap(a,b);ctx.fillRect(i,j,3,4)}
 ctx.strokeStyle='#ffffff17';ctx.lineWidth=1;
 for(let i=30;i<=690;i+=55){ctx.beginPath();ctx.moveTo(i,0);ctx.lineTo(i,720);ctx.moveTo(0,i);ctx.lineTo(720,i);ctx.stroke()}
 ctx.fillStyle='#d9f9ffbd';ctx.font='600 16px system-ui';ctx.textAlign='center';
 for(let [label,u,v] of [[['ARCH',-3,-15],['REEF',0,24]],[['EARTH',13,-76],['MOON',53,-62]],[['PINE FOREST',-43,17],['SNOWFIELDS',36,-53]],[['LAGOON',27,-25],['BEACH',-10,8]],[['MARINA',76,53],['WEST END',-61,38]],[['MACAQUES',-25,21],['MARSH',-28,-14],['RIVER',7,-39],['SWAMP',17,26]],[['GRAVES',-26,15],['CHAPEL',2,-29]]][W])ctx.fillText(label,...positionOnMap(u,v))
}
function drawMap(el,small=false){
 if(!relief)mapBase();
 const ctx=el.getContext('2d'),p=camera.position,[x,y]=positionOnMap(p.x,p.z),scale=small?(W===1?2.38:W===4?3.5:2.42):1;
 ctx.setTransform(el.width/720,0,0,el.height/720,0,0);
 ctx.fillStyle='#081726';ctx.fillRect(0,0,720,720);
 if(small){let edge=360/scale;ctx.translate(360,360);ctx.scale(scale,scale);ctx.translate(-clamp(x,edge,720-edge),-clamp(y,edge,720-edge))}
 ctx.drawImage(relief,0,0);
 ctx.strokeStyle='#ffd473';ctx.lineWidth=small?7:4;
 ctx.setLineDash(small?[17,11]:[9,8]);ctx.beginPath();ctx.moveTo(x,y);
 for(let u of trail)ctx.lineTo(...positionOnMap(u.x,u.z));ctx.stroke();ctx.setLineDash([]);
 if(quest.on)shardSpots.forEach(([u,v],i)=>{
 if(quest.shards[i])return;
 let [a,b]=positionOnMap(u,v),r=small?12:10;
 ctx.fillStyle='#ffc755';ctx.strokeStyle='#332108';ctx.lineWidth=3;
 ctx.beginPath();ctx.moveTo(a,b-r*1.45);ctx.lineTo(a+r,b);ctx.lineTo(a,b+r*1.45);ctx.lineTo(a-r,b);ctx.closePath();ctx.fill();ctx.stroke()
 });
 for(let i=0;i<sites[W].length;i++){
 let s=sites[W][i],[a,b]=positionOnMap(s[1],s[2]),r=small?11:16;
 ctx.fillStyle=i===chosen?'#ffd473':completedHub(i)?'#acffe2':'#e2edfc';
 ctx.strokeStyle='#061421';ctx.lineWidth=4;ctx.beginPath();ctx.arc(a,b,r,0,TAU);ctx.fill();ctx.stroke();
 ctx.fillStyle='#0a2334';ctx.font=small?'bold 14px system-ui':'bold 20px system-ui';ctx.textAlign='center';ctx.fillText(completedHub(i)&&i!==chosen?'✓':i+1,a,b+(small?5:7))
 }
 drawRelics(ctx,small);ctx.save();ctx.translate(x,y);ctx.rotate(-yaw);ctx.scale(small?1.11:.78,small?1.11:.78);
 ctx.fillStyle='#65eaff';ctx.strokeStyle='#001327';ctx.lineWidth=2.8;
 ctx.beginPath();ctx.moveTo(0,-18);ctx.lineTo(12,13);ctx.lineTo(0,8);ctx.lineTo(-12,13);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
}
function showPlaces(){
 drawMap(mapCanvas);
 $('#area').textContent=names[W];
 $('#key').innerHTML='<em>▲ You</em> &nbsp; · &nbsp; Dashed route &nbsp; · &nbsp; '+(quest.on?'<span style="color:#ffc755">◆ Aurora shard</span>':dive.on?'✓ Tuned':'<span style="color:#ffc755">◆ Nearby treasure</span>');
 $('#visited').textContent=campaign.active?districtNames[W]+'  ·  '+passport()+' / 10 missions':dive.on?'Echoes Below  ·  '+dive.n+' / 3 relays':quest.on?'The Long Night  ·  '+quest.step+' / 5 fires':finds.size+' / 23 discovered';
 $('#places').replaceChildren();$('#places').classList.toggle('many',sites[W].length>5);
 sites[W].forEach((s,i)=>{
 let b=document.createElement('button');b.className='place';b.disabled=quest.on&&i!==chosen;
 b.innerHTML='<b>'+(completedHub(i)?'✓':i+1)+'</b><span>'+s[0]+'</span><small>'+Math.round(targetDistance(i))+' m</small>';
 b.setAttribute('aria-pressed',i===chosen);b.onclick=()=>{if(campaign.active&&i!==chosen){atlas.close();openBoard();showBrief(i);return}setDestination(i);showPlaces()};$('#places').append(b)
 });
 if(sites[W].length>5){let list=$('#places');list.scrollTop=max(0,list.children[chosen].offsetTop-list.firstChild.offsetTop-43)}
 $('#story').textContent=campaign.active?(campaign.win?'Mission complete. Open Missions for your next route.':skillsMap[currentTask().type]+' at '+routes[chosen][0]+'. Pick another pin to view its mission.'):quest.on?'Follow the fires in order. '+story[chosen][5]:dive.on?relayTips[chosen]+' Tune to refill oxygen, or rise to the surface.':sites[W][chosen][5];
 $('#go').textContent=targetDistance()<=range()?'Interact here':quest.on&&!$('#assist').checked?'Show the way  →':'Guide me  →';
 $('#go').disabled=!trail.length&&targetDistance()>range()
}
function openMap(){
 if(busy||!playing||guide.open||quest.cut||pausedView())return;
 if(atlas.open){atlas.close();return}
 stop();pilot=false;settling=0;refreshRoute();release();atlas.showModal();showPlaces()
}
mapCanvas.onclick=e=>{
 let r=mapCanvas.getBoundingClientRect(),x=(e.clientX-r.left)*720/r.width,y=(e.clientY-r.top)*720/r.height;
 let best=Infinity;
 sites[W].forEach((s,i)=>{let [u,v]=positionOnMap(s[1],s[2]),d=hypot(u-x,v-y);if(d<best){best=d;chosen=i}});
 if(campaign.active&&chosen!==(campaign.win?campaign.id:currentTask().place)){let i=chosen;chosen=campaign.win?campaign.id:currentTask().place;atlas.close();openBoard();showBrief(i);return}
 setDestination(chosen);showPlaces()
};
$('#track').onclick=()=>{atlas.close();wake()};
$('#go').onclick=()=>{atlas.close();if(targetDistance()<=range())act();else startGuide()};
$('#mapClose').onclick=()=>atlas.close();atlas.onclose=()=>{document.activeElement?.blur();wake();grab()};
$('#radar').onclick=openMap;$('#travel').onclick=()=>{if(campaign.active&&campaign.win||!pilot&&targetDistance()<=range())act();else startGuide()};
$('#next').onclick=nextSite;
function guideHUD(){
 if(!playing||atlas.open||guide.open||quest.cut||pausedView())return;
 if(!pilot&&time>routeTimer){
 let near=campaign.active?-1:sites[W].findIndex((s,i)=>(i<siteCount()||quest.on)&&!found(i)&&targetDistance(i)<range()*.8);
 if(near>=0&&near!==chosen&&targetDistance()>range())setDestination(near);
 else refreshRoute();
 }
 if(time>flashEnd)$('#notice').textContent='';
 let dist=targetDistance(),near=dist<=range()&&!pilot,s=sites[W][chosen],p=camera.position;
 let b=trail[min(trail.length-1,3)]||new V(s[1],s[3],s[2]);
 let angle=Math.atan2(b.x-p.x,p.z-b.z)+yaw;
 let y=W<2&&abs(b.y-p.y)>1.7?b.y>p.y?' · Rise':' · Dive':'';
 let text=(completedHub(chosen)?'✓ ':'')+s[0]+'  ·  '+Math.round(dist)+' m'+y;
 if($('#bearing').textContent!==text)$('#bearing').textContent=text;
 $('#needle').style.transform='rotate('+angle+'rad)';
 $('#needle').style.visibility=near?'hidden':'visible';
 let label=campaign.active&&campaign.win?keyed('F','Next mission'):pilot?keyed('G','Stop guide'):near?keyed('F',campaign.active?(campaign.win?'Missions':skillsMap[currentTask().type]):chosen>=siteCount()&&!quest.on?'View mission':dive.on?(found(chosen)?'Next relay':'Tune relay'):quest.on&&found(chosen)?'Light your torch':s[4]):keyed('G',quest.on&&!$('#assist').checked?'Show the way':'Guide me');
 if($('#travel').textContent!==label)$('#travel').textContent=label;
 $('#next').hidden=campaign.active||chosen>=siteCount()||dive.on||quest.on||!found(chosen)||pilot;
 if(time>chartTime){
  const compass=$('#compass').checked;
  $('#radar').classList.toggle('compact',compass);
  if(!compass)drawMap(mini,true);chartTime=time+.12
 }
}

// ---------------------------------------------------------------- Sound
