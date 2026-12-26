const album=$('#album'),printsKey='meridian-print-',photos=new Map();
const destinations=sites.map(world=>world.slice());
try{
 for(let i=0;i<23;i++){
 let src=localStorage.getItem(printsKey+i);
 if(src?.startsWith('data:image/jpeg;base64,'))photos.set(i,src)
 }
}catch{}
$('#journal').onclick=()=>{
 if(playing||busy||!maps)return;
 $('#collection').textContent=photos.size+' / 23 prints  ·  '+finds.size+' / 23 found';
 $('#printsGrid').replaceChildren();
 for(let i=0;i<23;i++){
 let w=i>=21?5:floor(i/3),j=i>=21?i-18:i%3,card=document.createElement('button'),have=photos.has(i);
 let label=document.createElement('small'),title=document.createElement('b');
 label.textContent=(have?'✓ ':'' )+['Ocean','Orbit','Valley','Island','City','Jungle','Horror'][w]+(have?' · Saved':' · '+(j+1));
 title.textContent=destinations[w][j][0];
 card.append(label,title);
 const fade=have?'transparent,#031321d9':'#02131c38,#031321ed';
 card.style.backgroundImage='linear-gradient('+fade+'), url("'+(photos.get(i)||landmarkPrints[i])+'")';
 card.onclick=()=>{
 album.close();stop();busy=true;loader.style.opacity=1;snd.init();
 requestAnimationFrame(()=>{
 if(W!==w)build(w);else reset();
 busy=false;enter(true);setDestination(j);startGuide();
 announce(title.textContent+'  ·  '+keyed('P','Photo mode'))
 })
 };
 $('#printsGrid').append(card)
 }
 album.showModal();album.scrollTop=0
};
$('#closeAlbum').onclick=()=>album.close();
function framedSite(){
 let best=-1,score=1.1;
 for(let [i,s] of destinations[W].entries()){
 let p=camera.position;
 if(hypot(p.x-s[1],p.z-s[2],W<2?p.y-s[3]:0)>range()*1.85)continue;
 let focus=new V(s[6],s[8],s[7]).project(camera),offset=hypot(focus.x,focus.y);
 if(abs(focus.z)<1&&abs(focus.x)<.89&&abs(focus.y)<.89&&offset<score){score=offset;best=i}
 }
 return best
}
function keepPrint(index){
 let c=document.createElement('canvas'),ratio=canvas.width/canvas.height;
 c.width=Math.round(min(340,340*ratio));c.height=Math.round(min(340,340/ratio));
 c.getContext('2d').drawImage(canvas,0,0,c.width,c.height);
 let id=siteID(index),preview=c.toDataURL('image/jpeg',.82);
 photos.set(id,preview);
 try{localStorage.setItem(printsKey+id,preview);return photos.size+' / 23 prints'}catch{return 'Preview saved for this session'}
}

// Each brief contains a landmark, its approach, two field stops, three activities and a final objective.
// The landmarks remain in the landscape outside missions.
