function limb(a,b,r,q,c,k=3,n=7){tube(new V(...a),new V(...b),r,q,c,k,n)}
function forestSite(i,node){
 let jungle=W===5,rockColor=jungle?0x93a173:0xa9a498,timber=0xb38b62;
 function pillar(x,z,h,r=.25){
 limb([x,-.75,z],[x,h,z],r,r*.82,rockColor,2,9);
 box(x,h,z,2.48*r,.24,2.48*r,rockColor,2)
 }
 function spire(x,y,z,h,r){
 limb([x,y,z],[x,y+h,z],r,.04,0x3a3741,2,8);
 if(!jungle){box(x,y+h,z,.13,1.61,.13,0x413435);box(x,y+h+.21,z,1.13,.13,.12,0x413435)}
 }
 function roof(y,w,d){
 for(let sign of [-1,1]){
 let a=new V(0,y+w*.37,-d),b=new V(sign*w*.54,y,-d);
 sheet(a,b,a.clone().setZ(d),b.clone().setZ(d),jungle?0x935334:0x49434e,3);
 for(let j=0;j<12;j++)limb([0,y+w*.37,-d+2*d*j/11],[sign*w*.54,y,-d+2*d*j/11],.058,.058,0x392f23)
 }
 }
 if(jungle){
 if([3,7,9].includes(i)){
 for(let j=0;j<(i===9?12:4);j++){let w=10-j*.59;box(0,j*.41-.3,0,w,.62,w,rockColor,2)}
 for(let s of [-1,1]){pillar(s*2.6,0,6,.76);ball(s*2.6,5.7,0,1,.94,1,rockColor,2)}
 box(0,6.2,0,7.8,.87,1.9,rockColor,2);
 for(let j=-4;j<=4;j++)box(j*.71,6.26,1,.38,.37,.24,0xe09236,i===9?21:0);
 for(let j=0;j<23;j++){let x=R(-3.7,3.7);limb([x,6.62,1.05],[x+.13,R(2,6),1.16],.046,.014,0x58883e,6)}
 }else{
 let h=[.42,2.6,1,0,6,1.51,.4,0,4,0][i];
 for(let a of [-1,1])for(let b of [-1,1]){
 pillar(a*2.64,b*2,h+2.74,.19);
 limb([a*2.64,-.3,b*2],[-a*2.64,h,b*2],.11,.11,timber)
 }
 for(let j=-11;j<=11;j++)box(j*.268,h,0,.25,.21,4.85,timber,3);
 if(i===6){
 box(0,1,1.51,5.7,.84,1.66,0x89482c,3);limb([0,1,1.6],[0,6,1.6],.1,.082,0xaa7a46);
 sheet(new V(0,5.9,1.6),new V(0,1.6,1.6),new V(0,5.9,1.6),new V(2.81,1.6,1.6),0xffcc88);
 }else{
 roof(h+2.67,7,2.83);
 for(let j=0;j<3;j++)box(0,h+j*.36+.25,-1.95,5.31,.3,.14,timber,3);
 for(let s of [-1,1]){box(2*s,h+.61,2.13,1.28,1,.16,timber,3);box(2*s,h+1.73,1.94,.21,.46,.21,0xffad52,21)}
 for(let j=0;j<h/.34;j++)box(0,j*.34,2.48,1.42,.12,.33,0xb57b4a,3);
 if(i===2)for(let s of [-1,1])ball(s*2.35,1.4,3,1,1.51,1,0x558ab2,0,18);
 if(i===5)for(let j=0;j<43;j++)ball(R(-2.8,2.8),h+R(.3,1.24),1,.17,.16,.22,pick([0xff529d,0xffbb43,0xce57e3]))
 }
 }
 }else if(i===2||i===9){
 for(let s of [-1,1]){
 pillar(3.9*s,0,6,.68);spire(3.9*s,6,0,2,1);
 for(let j=0;j<9;j++){let x=s*(1.1+j*.31);limb([x,-.6,0],[x,3.4+.16*j,0],.064,.034,0x222532,0)}
 for(let j of [1,3])box(2.46*s,j,0,2.93,.11,.14,0x272322);
 ball(s*3.9,5.48,.71,.23,.4,.23,0xff6f21,21)
 }
 }else if(i===4||i===6){
 for(let j=0;j<10;j++){let a=TAU*j/10;pillar(4*cos(a),4*sin(a),R(2,4.9),.46);ball(4*cos(a),1,4*sin(a)+.48,.19,.32,.19,0xff3619,21)}
 if(i===6){box(0,3,0,.43,7,.4,timber,3);box(1.42,6.2,0,3.6,.37,.4,timber,3);limb([2.56,6,0],[2.56,3.63,0],.05,.05,timber)}
 }else{
 let h=i===0||i===3?9:i===5?7:4.4;
 box(0,h*.5-.45,0,6,h+1,5,rockColor,2);roof(h,7,3);
 for(let s of [-1,1]){
 pillar(3.15*s,2.52,h+.57,.57);spire(3.15*s,h+.65,2.52,3,.91);
 for(let j=1;j<h-1;j+=2.1)box(1.84*s,j+.43,2.52,.62,1.62,.06,0xe66323,13)
 }
 box(0,1.41,2.53,1.7,3.28,.2,0x463027,3);box(0,h+1.93,0,.19,3.56,.19,0x302d28);box(0,h+2.7,0,1.73,.16,.19,0x302d28)
 }
 flush(node)
}
function treeCrown(x,y,z,h,close){
 let jungle=W===5,c=jungle?0x967448:0x6d6059,r=h*.038,p=[x,y-.52,z],a=R(0,TAU);
 for(let j=0;j<4;j++){
 let q=[x+sin(j+a)*h*.059,y+(j+1)*h*.244,z+cos(j+a)*h*.054];
 limb(p,q,r*(1.2-j*.23),r*(.98-j*.23),c,3,9);p=q;
 if(j===0&&close)for(let n=0;n<6;n++){
 let u=n*1.047+a;limb([x,y+h*.15,z],[x+2*cos(u),y-.47,z+2*sin(u)],r*.64,.12,c)
 }
 if(j<1)continue;
 for(let k=0;k<3;k++){
 let u=a+j*2.4+k*2.1,b=[p[0]+h*.21*cos(u),p[1]+R(.6,2.36),p[2]+h*.21*sin(u)];
 limb(p,b,r*.38,.099,c);
 if(jungle){
 for(let m=0;m<(close?6:2);m++){
 let v=u+m*2.4,f=R(1.5,3.48),l=new V(...b),end=l.clone().add(new V(f*cos(v),.47+sin(v),f*sin(v))),w=new V(-sin(v),0,cos(v)).multiplyScalar(.88);
 let mid=l.clone().lerp(end,.54);mid.y+=.39;
 let green=pick([0x609337,0x39723b,0x2e682b,0x729238]);
 if(close&&m<3)frond(l,mid,end,w,green);else sheet(l,mid.clone().add(w),mid.clone().sub(w),end,green,31)
 }
 if(close&&k===0)limb(b,[b[0]+.23,b[1]-R(2,6),b[2]+.12],.051,.018,0x7b8933,6)
 }else for(let side of [-1,1]){
 let e=[b[0]+side*.76,b[1]+R(.65,2.4),b[2]+cos(u)];
 limb(b,e,.13,.026,c);
 limb(e,[e[0]+cos(a),e[1]+1,e[2]+sin(a)],.037,.006,c)
 }
 }
 }
}
function fernPatch(x,y,z,h){
 for(let j=0;j<9;j++){
 let a=j*2.4+x,t=R(.55,1.3)*h,w=new V(-sin(a),0,cos(a)).multiplyScalar(t*.145);
 let p=new V(x,y-.08,z),m=new V(x+.44*t*cos(a),y+.67*t,z+.44*t*sin(a)),b=new V(x+t*cos(a),y+R(.17,.75)*t,z+t*sin(a)),c=pick([0x548c2c,0x82b82e,0x247c44,0x336e22]);
 if(hypot(x,z)<28&&h>.74)frond(p,m,b,w,c);else sheet(p,m.clone().add(w),m.clone().sub(w),b,c,31);
 if(h>1)tube(p,m,.012,.007,0x95c457,6,4)
 }
}
function woodlands(){
 terrain();let jungle=W===5;
 const open=(x,z)=>abs(x)<(jungle?8:5)&&z<15&&z>-26||sites[W].some(s=>hypot(x-s[1],z-s[2])<7)||frontiers[W].some(s=>abs(x-s[1])<6&&abs(z-s[2]+5)<12);
 for(let i=-5;i<5;i++)for(let j=-5;j<5;j++){
 for(let k=0;k<(jungle?11:6);k++){
 let x=(i+R())*17,z=(j+R())*17,y=ground(x,z);if(open(x,z)||y<0||jungle&&(hypot(x-21,z+6)<5||hypot(x+16,z-11)<4))continue;
 room();let h=R(7,18);treeCrown(x,y,z,h,hypot(x,z)<34);trunks.push([x,z,h*.044+.12])
 }
 for(let k=0;k<(jungle?92:24);k++){
 let x=(i+R())*17,z=(j+R())*17,y=ground(x,z);
 if(y<-.2||abs(x+2.4*sin(z*.27))<1.43||abs(x)<8&&z>-14&&z<12)continue;
 room();if(jungle&&k%3===0)fernPatch(x,y,z,R(.43,1.38));
 else if(jungle)tuft(x,y,z,R(.34,.69));
 else ball(x,y-.21,z,R(.1,.71),R(.21,.58),.55,0x666565,2,6);
 }
 let chunk=flush();
 if(chunk&&hypot(i,j)>1.4)anim.push(()=>chunk.visible=hypot(camera.position.x-17*i-8,camera.position.z-17*j-8)<(jungle?52:64))
 }
 if(jungle){
 wetland();
 for(let x of [-8.4,8.7,-10,10])for(let z of [6,-5,-15]){room();let y=ground(x,z);treeCrown(x,y,z,18,true);trunks.push([x,z,.8])}
 for(let j=0;j<270;j++){
 let side=j%2?1:-1,x=side*R(5.7,11.7),z=R(-19,11);
 // The regularly used drinking path has close-cropped foliage.
 const height=R(.66,2.11);
 if(x>0&&x<8.2&&z>-1.5&&z<6.6)x+=3.5;
 room();fernPatch(x,ground(x,z),z,height)
 }
 for(let j=0;j<38;j++){
 let x=R(-6,14),z=R(-28,-25),y=R(3,11);
 room();ball(x,y*.35,z,2.69,y*.68,2.3,0x78835e,2,12)
 }
 for(let j=0;j<33;j++){
 let x=2+j*.145,z= -22+.3*sin(j),h=9+.2*cos(j*3);
 sheet(new V(x,-.24,z+.67),new V(x+.16,-.24,z+.67),new V(x,h,z-.2),new V(x+.16,h,z-.2),0x9adfea,34);
 ball(x,.28,z+1,.46,R(.22,.78),.68,0xb0efff,34)
 }
 for(let j=0;j<68;j++){
 let x=3+R(-2.5,2.5),z=R(-21,11);if(ground(x,z)>.13)ball(x,ground(x,z),z,.45,.39,.51,0x90946f,2,8)
 }
 for(let j=0;j<15;j++)box(-.5+j*.48,.58,-10,.456,.19,2.1,0xac7644,3)
 }else parish();
 flush()
}
// Each field sculpture stores signed 16-bit local coordinates, baked cavity
// shading and a shared triangle index. The skinCoat follows the undeformed skin.
