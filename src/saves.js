// Keep the original keys readable by older editions. The portable format has its own schema.
const saveStatus=$('#saveStatus');
let sessionOnly=false;
function saveValue(key,value){
 try{localStorage.setItem(key,value);return true}
 catch{
  saveStatus.textContent='Storage unavailable or full. Export a backup before closing the game.';
  if(!sessionOnly)$('#help').classList.add('storageWarning');
  sessionOnly=true;return false
 }
}
try{
 const probe='meridian-test-'+Date.now();
 if(saveValue(probe,'1'))localStorage.removeItem(probe)
}catch{}
function downloadBlob(blob,name){
 const a=document.createElement('a');
 a.download=name;a.href=URL.createObjectURL(blob);a.click();
 setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
const records=['meridian-dive','meridian-long-night'];
function bestRecord(key){
 try{return Number(localStorage.getItem(key))||null}catch{return null}
}
function snapshot(){
 const preferences={};
 for(const id of preferenceKeys){
  const el=$('#'+id);
  preferences[id]=el.type==='checkbox'?el.checked:el.value
 }
 return {format:'meridian',version:1,stamps:[...stamps],remember:[...remember],lastHub:[...lastHub],
  sites:[...finds],treasures:[...trove],field:[...studiesDone],records:records.map(bestRecord),
  pictures:[...photos],fieldPhoto,preferences}
}
function importProgress(data){
 function valid(ok){if(!ok)throw Error('Incompatible or damaged backup')}
 function ints(a,size,low,high){
  valid(Array.isArray(a)&&a.length===size&&a.every(n=>Number.isInteger(n)&&n>=low&&n<=high))
 }
 const image=s=>typeof s==='string'&&s.length<280000&&/^data:image\/jpeg;base64,\/9j\/[a-z0-9+/]+=*$/i.test(s);
 valid(data?.format==='meridian'&&data.version===1);
 ints(data.stamps,70,0,3);ints(data.remember,7,0,9);ints(data.lastHub,7,-1,9);
 ints(data.sites,data.sites?.length,0,22);ints(data.treasures,data.treasures?.length,0,69);
 valid(data.sites.length<=23&&data.treasures.length<=70);
 valid(Array.isArray(data.field)&&data.field.length<=7&&data.field.every(k=>studies.some(s=>s[0]===k)));
 valid(Array.isArray(data.pictures)&&data.pictures.length<=23&&data.pictures.every(a=>
  Array.isArray(a)&&a.length===2&&Number.isInteger(a[0])&&a[0]>=0&&a[0]<23&&image(a[1])));
 valid(data.fieldPhoto===''||image(data.fieldPhoto));
 valid(Array.isArray(data.records)&&data.records.length===2&&data.records.every(n=>n===null||Number.isFinite(n)&&n>0));
 for(const id of preferenceKeys){
  const el=$('#'+id),v=data.preferences?.[id];
  valid(el.type==='checkbox'?typeof v==='boolean':typeof v==='string'&&(el.tagName==='SELECT'?
   [...el.options].some(o=>o.value===v):Number.isFinite(+v)&&+v>=+el.min&&+v<=+el.max))
 }
 // Validate the entire record before the first mutation. Keep local photographs on conflict.
 data.sites.forEach(i=>finds.add(i));data.treasures.forEach(i=>trove.add(i));
 data.field.forEach(k=>studiesDone.add(k));
 for(let i=0;i<7;i++){
  if(lastHub[i]===-1){remember[i]=data.remember[i];lastHub[i]=data.lastHub[i]}
 }
 stamps=stamps.map((s,j)=>max(s,data.stamps[j]));
 saveMissions();missionLabel();chartTime=0;viewDirty=reflectionDirty=true;
 saveValue(storageKey,JSON.stringify([...finds]));
 saveValue('meridian-trove-1',JSON.stringify([...trove]));
 saveValue(studyKey,JSON.stringify([...studiesDone]));
 records.forEach((k,i)=>{const n=data.records[i];if(n&&n<(bestRecord(k)||Infinity))saveValue(k,String(n))});
 for(const id of preferenceKeys){
  const el=$('#'+id);
  el[el.type==='checkbox'?'checked':'value']=data.preferences[id];
  el.dispatchEvent(new Event('input'))
 }
 for(const [i,img] of data.pictures)if(!photos.has(i)){
  photos.set(i,img);saveValue(printsKey+i,img)
 }
 if(!fieldPhoto&&data.fieldPhoto){
  fieldPhoto=data.fieldPhoto;saveValue('meridian-river-photo',fieldPhoto)
 }
 saveStatus.textContent=sessionOnly?'Merged in memory. Export before leaving.':'Progress merged. Local photographs were kept.'
}
$('#backup').onclick=()=>downloadBlob(new Blob([JSON.stringify(snapshot())],{type:'application/json'}),'Meridian-'+new Date().toISOString().slice(0,10)+'.json');
$('#restore').onclick=()=>$('#restoreFile').click();
$('#restoreFile').onchange=async e=>{
 const file=e.target.files[0];e.target.value='';
 if(!file)return;
 try{
  if(file.size>8*1024*1024)throw Error('File exceeds 8 MB');
  importProgress(JSON.parse(await file.text()))
 }catch{saveStatus.textContent='Could not import. Choose a valid Meridian progress file under 8 MB.'}
};

// Optional local negative archive. A replacement is committed only after the encoder succeeds.
// 23 location slots plus one species slot. No URL or user-controlled HTML is loaded from a record.
const archiveChoice=$('#archiveChoice'),archiveStatus=$('#archiveStatus');
try{archiveChoice.checked=localStorage.getItem('meridian-archive')==='yes'}catch{}
archiveChoice.onchange=()=>saveValue('meridian-archive',archiveChoice.checked?'yes':'no');
function photoStore(mode,operation){
 return new Promise((resolve,reject)=>{
  const req=indexedDB.open('meridian-negatives-v1',1);
  req.onupgradeneeded=()=>req.result.createObjectStore('photos');
  req.onblocked=req.onerror=()=>reject(Error('Local photo storage unavailable'));
  req.onsuccess=()=>{
   const db=req.result;
   try{
    const txn=db.transaction('photos',mode);
    const action=operation(txn.objectStore('photos'));
    txn.oncomplete=()=>resolve(action.result);
    txn.onerror=txn.onabort=()=>reject(Error('Could not access photo archive'))
   }catch(e){reject(e)}
   finally{db.close()}
  }
 })
}
async function storeOriginal(slot,blob,metadata){
 try{
  await photoStore('readwrite',s=>s.put({blob,metadata},slot));
  archiveStatus.textContent='Original saved on this device.'
 }catch{
  archiveStatus.textContent='Local archive unavailable or full. Keep the downloaded PNG.';
  if(framing)$('#lensHint').textContent='Archive unavailable · Keep the PNG'
 }
}
$('#listOriginals').onclick=async()=>{
 const list=$('#originals');list.replaceChildren();
 try{
  const ids=await photoStore('readonly',s=>s.getAllKeys());
  archiveStatus.textContent=ids.length?'Select a subject to download the latest PNG.':'No archived photographs yet.';
  for(const id of ids){
   if(!Number.isInteger(id)||id<0||id>23)continue;
   const w=id>=21?5:floor(id/3),j=id>=21?id-18:id%3;
   const b=document.createElement('button');b.className='action';
   b.textContent=id===23?'River tiger':destinations[w][j][0];
   b.onclick=async()=>{
    try{
     const {blob}=await photoStore('readonly',s=>s.get(id));
     if(!(blob instanceof Blob)||blob.type!=='image/png')throw Error();
     downloadBlob(blob,'Meridian-'+id+'.png')
    }catch{archiveStatus.textContent='Unable to read this print.'}
   };
   list.append(b)
  }
 }catch{archiveStatus.textContent='This browser cannot open the local photo archive.'}
};
