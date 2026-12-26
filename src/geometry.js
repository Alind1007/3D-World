function material(fragment=frag,vert=vertex,opt={}){
 return new T.ShaderMaterial({uniforms,defines:{WORLD:W},vertexShader:vert,fragmentShader:fragment,side:T.DoubleSide,...opt})
}
function add(geo,mat,parent=scene){
 let mesh=new T.Mesh(geo,mat);parent.add(mesh);return mesh
}
let pos,nor,col,uvs,ids,indices,idx,ix,main;
const trunks=[];
function alloc(n=180000){
 if(pos){idx=ix=0;return}
 pos=new Float32Array(n*3);nor=new Float32Array(n*3);col=new Float32Array(n*3);uvs=new Float32Array(n*2);ids=new Float32Array(n);indices=new Uint32Array(n*6);idx=ix=0;
}
function flush(parent=scene){
 if(!idx)return;
 if(idx>ids.length||ix>indices.length)throw Error('Mesh exceeds geometry capacity');
 const g=new T.BufferGeometry();
 for(let [name,a,s] of [['position',pos,3],['normal',nor,3],['tint',col,3],['uv',uvs,2],['id',ids,1]])g.setAttribute(name,new T.BufferAttribute(a.slice(0,idx*s),s));
 g.setIndex(new T.BufferAttribute(idx<65535?new Uint16Array(indices.subarray(0,ix)):indices.slice(0,ix),1));idx=ix=0;
 return add(g,main,parent)
}
function room(){if(idx>155000)flush()}
function pt(x,y,z,nx,ny,nz,c,k,s=1,u=0,v=0){
 if(idx>=ids.length)throw Error("Vertex capacity exceeded before write");
 let i=idx++,j=i*3;pos[j]=x;pos[j+1]=y;pos[j+2]=z;nor[j]=nx;nor[j+1]=ny;nor[j+2]=nz;
 col[j]=(c>>16)*s/255;col[j+1]=(c>>8&255)*s/255;col[j+2]=(c&255)*s/255;ids[i]=k;uvs[2*i]=u;uvs[2*i+1]=v
}
function face(i,j,k){if(ix+3>indices.length)throw Error("Index capacity exceeded before write");indices[ix++]=i;indices[ix++]=j;indices[ix++]=k}
function join(i,w){face(i,i+1,i+w);face(i+w,i+1,i+w+1)}
function sheet(a,b,c,d,color,k=0,s=1,v=0,v1=1){
 let n=new V().subVectors(b,a).cross(new V().subVectors(c,a)).normalize();
 if(!n.lengthSq())n.y=1;
 let i=idx;pt(...a,...n,color,k,s,0,v);pt(...b,...n,color,k,s,1,v);pt(...c,...n,color,k,s,0,v1);pt(...d,...n,color,k,s,1,v1);join(i,2)
}
function box(x,y,z,w,h,d,c,k=0){
 let p=i=>new V(x+(i&1?w:-w)*.5,y+(i&2?h:-h)*.5,z+(i&4?d:-d)*.5);
 for(let f of [[0,1,2,3],[4,5,6,7],[0,2,4,6],[1,3,5,7],[0,1,4,5],[2,3,6,7]])sheet(...f.map(p),c,k)
}
function tube(a,b,r,h,c,k=0,m=6,s=1){
 if(quality===tiers.low&&m>5&&r<.28)m=max(5,Math.round(m*.7));
 let axis=b.clone().sub(a).normalize(),u=new V(1,0,0);
 if(abs(axis.x)>.92)u.set(0,0,1);
 u.cross(axis).normalize();let v=u.clone().cross(axis);
 for(let j=0;j<=m;j++){
 let ang=j*TAU/m,n=u.clone().multiplyScalar(cos(ang)).addScaledVector(v,sin(ang));
 if(j<m)join(idx,2);
 pt(...a.clone().addScaledVector(n,r),...n,c,k,s,j/m,0);
 pt(...b.clone().addScaledVector(n,h),...n,c,k,s,j/m,1)
 }}
function ball(x,y,z,w,h,d,c,k=0,m=10,s=1){
 // Preserve silhouettes on the large spheres, spend fewer vertices on small props.
 if(quality===tiers.low&&m>5&&k!==10&&k!==11)m=max(5,Math.round(m*(max(w,h,d)<1.3?.63:.81)));
 let rows=Math.ceil(m*.6);
 for(let j=0;j<=rows;j++)for(let i=0;i<=m;i++){
 let a=i*TAU/m,b=(j/rows-.5)*PI,X=-cos(a)*cos(b),Y=sin(b),Z=sin(a)*cos(b);
 let q=k===2?1+.135*sin(4*X+x)*cos(6*Y+z)+.11*sin(7*Z+y)+.043*cos(14*X+9*Y):1;
 if(i<m&&j<rows)join(idx,m+1);
 pt(x+X*w*q,y+Y*h*q,z+Z*d*q,X/w,Y/h,Z/d,c,k,s*(k===2?.87+.19*Y:1),i/m,j/rows)
 }}
function rock(x,y,z,r,c=0xb0a9a1){
 let h=R(.52,1.32)*r;ball(x,y,z,r,h,r*.85,c,2,r>2?21:9);
 if(r>1.4)rocks.push([x,y,z,r,h,r*.85])
}
function ground(x,z){
 let m=sin(.26*x+.5*sin(z*.44))*cos(.31*z)+.49*sin(.63*x+.61*z)+.17*cos(x*1.45-z*1.58);
 if(W===5){
 let bog=min(hypot((x+19)/9,(z+9)/6.44),hypot((x-17)/9,(z-20)/6.44));
 let basin=clamp((1.23-bog)*2.41+.07*m);
 return .33+.24*m+.22*sin(x*.16+z*.17)-1.02*clamp(1.56-abs(x-3-1.7*sin(z*.21))*.49)+max(0,hypot(x,z)-42)*.067-1.54*basin
 }
 if(W===6)return .52+.17*m+.23*cos(x*.19)*sin(z*.22)+max(0,hypot(x,z)-32)*.046;
 if(W===0)return outland(x,z,tunnelFloor(x,z,-3.9+.49*m+(.6+.46*sin(z*.25+x*.13))*min(6,abs(x+4*sin(z*.14))*.43)));
 if(W===2){
 let f=max(0,abs(x+sin(z*.07)*7)-7)*.42+max(0,abs(z+18)-46)*.53;
 let level=.18*m+.27*sin(.17*z)+min(1.5,abs(x+3*sin(z*.12))*.46)-1.07+f*(.86+.19*sin(x*.077+z*.056)+.1*cos(z*.13-x*.11)+m*.019);
 let flat=clamp(max(abs(x-6)-3.8,abs(z+2)-3)/2.5);
 return outland(x,z,level*flat+(.54+.06*m)*(1-flat))
 }
 if(W===3){
 let a=hypot(x+12,z+12),b=hypot(x-36,z+55);
 return outland(x,z,max(volcanoHeight(x,z),max(min(5,(26-a)*.23),min(7,(19-b)*.42))+.19*m+.35*sin(z*.23+x*.21)))
 }
 return 0
}
function terrain(){
 let m=376,l=W===2?157:W===3?144:102;
 for(let j=0;j<=m;j++)for(let i=0;i<=m;i++){
 let coord=a=>l*(a*.46+a*a*a*.54),x=coord(i*2/m-1),z=coord(j*2/m-1),y=ground(x,z);
 if(i<m&&j<m)join(idx,m+1);
 pt(x,y,z,ground(x-.2,z)-ground(x+.2,z),.4,ground(x,z-.2)-ground(x,z+.2),W===0?0xcdfaf5:0xffffff,1)
 }partitionTerrain(flush())
}

// Each band has contiguous immutable tile indices and shares the terrain vertex attributes.
// At most eight draws, no per-frame index uploads. The surface sampler retains the same grid.
let surfaceGrid=null;
const bands=[], clipMatrix=new T.Matrix4(), planes=new Float64Array(24);
function partitionTerrain(mesh){
 const g=mesh.geometry,attr=g.attributes.position;
 const axis=Float32Array.from({length:377},(_,i)=>attr.getX(i));
 surfaceGrid={axis,attr};
 scene.remove(mesh);
 for(let z=0;z<376;z+=47){
  const cells=[],index=new Uint32Array(376*47*6),band=new T.BufferGeometry();
  let offset=0;
  for(let x=0;x<376;x+=47){
   let lo=Infinity,hi=-Infinity;
   for(let j=z;j<=z+47;j++)for(let i=x;i<=x+47;i++){
    const y=attr.getY(j*377+i);lo=min(lo,y);hi=max(hi,y)
   }
   cells.push([axis[x],lo,axis[z],axis[x+47],hi,axis[z+47]]);
   for(let j=z;j<z+47;j++){
    const start=(j*376+x)*6;
    index.set(g.index.array.subarray(start,start+47*6),offset);offset+=47*6
   }
  }
  for(const key in g.attributes)band.setAttribute(key,g.attributes[key]);
  band.setIndex(new T.BufferAttribute(index,1));
  const obj=add(band,main);obj.frustumCulled=false;
  bands.push({obj,cells})
 }
}
function selectTiles(cam){
 if(!bands.length)return;
 const m=clipMatrix.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse).elements;
 let n=0;
 for(let row=0;row<3;row++)for(let s=-1;s<=1;s+=2)
  for(let k=0;k<16;k+=4)planes[n++]=m[3+k]+s*m[row+k];
 for(const {obj,cells} of bands){
  let first=8,last=-1;
  outer:for(let i=0;i<8;i++){
   const b=cells[i];
   for(let j=0;j<24;j+=4){
    const x=planes[j],y=planes[j+1],z=planes[j+2];
    if(planes[j+3]+x*b[x>=0?3:0]+y*b[y>=0?4:1]+z*b[z>=0?5:2]<-.001)continue outer
   }
   first=min(first,i);last=i
  }
  obj.visible=last>=first;
  if(obj.visible)obj.geometry.setDrawRange(first*13254,(last-first+1)*13254)
 }
}
function gridCell(a,v){
 let l=0,h=a.length-1;
 while(l+1<h){const m=(l+h)>>1;if(a[m]>v)h=m;else l=m}
 return l
}
function surfaceY(x,z){
 if(!surfaceGrid)return ground(x,z);
 const {axis:a,attr:p}=surfaceGrid;
 if(x<a[0]||x>a[376]||z<a[0]||z>a[376])return ground(x,z);
 const i=gridCell(a,x),j=gridCell(a,z),k=j*377+i;
 const u=(x-a[i])/(a[i+1]-a[i]),v=(z-a[j])/(a[j+1]-a[j]);
 const b=p.getY(k+1),c=p.getY(k+377);
 return u+v<=1?(1-u-v)*p.getY(k)+u*b+v*c:(u+v-1)*p.getY(k+378)+(1-u)*c+(1-v)*b
}
