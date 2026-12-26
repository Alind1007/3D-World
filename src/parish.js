// respond to the three journal discoveries, even after a return visit.
function parish(){
 const gray=0x948779,dark=0x494044;
 function cross(x,y,z,r){
 box(x,y+r,z,.21*r,2.5*r,.24*r,gray,2);box(x,y+1.59*r,z,1.4*r,.24*r,.26*r,gray,2)
 }
 function gothic(x,y,z,h,w){
 box(x,y+h*.5,z,w+.32,h+.26,.36,0x222335,2);
 for(let j=0;j<6;j++){
 let u=x+w*((j+.5)/6-.5),ht=h+.86*w*(1-abs(j-2.5)/3);
 box(u,y+ht*.5,z+.2,w*.14,ht,.09,j%2?0xff8023:0xd24411,36)
 }
 for(let j=0;j<4;j++)box(x,y+h*j*.252,z+.29,w+.25,.092,.065,0x15141a);
 for(let s of [-1,1])limb([x+s*w*.59,y+h,z+.21],[x,y+h+w*.94,z+.21],.12,.12,dark,2)
 }
 // A real doorway and a continuous aisle, with collision in motor.js.
 box(0,1.04,-20,11,.2,9,0x5e5649,3);
 box(0,8.38,-20,11,.26,9,dark,3);
 box(0,4.5,-24.36,11,8.9,.28,gray,2);
 box(0,6.8,-15.65,11,3.6,.3,gray,2);
 box(0,2.23,-23.97,.15,1.85,.13,0xffb343,36);
 box(0,2.6,-23.96,1.14,.14,.13,0xffb343,36);
 box(0,1.16,-19.4,2.35,.035,7.7,0x672836,3);
 for(const s of [-1,1]){
  box(5.35*s,4,-20,.3,9,9,gray,2);
  box(3.47*s,2.5,-15.65,4.06,5,.3,gray,2);
  for(const z of [-18.5,-20.4,-22.3]){
   box(s*3,1.55,z,2.5,.22,.58,0x513825,3);
   box(s*3,1.71,z+.33,2.5,1.1,.13,0x3e2b1b,3);
   box(s*4.71,3.25,z,.17,.63,.21,0xffad65,36);
   halo(s*4.71,3.25,z,3,0xff8836,()=>found(0)?.76:.22)
  }
 }
 for(let s of [-1,1]){
 for(let j=0;j<17;j++){
 let u=j*.37;box(s*u,12.55-u*.68,-20,.39,.41,10,dark,3);
 box(s*u,10.41-u*.34,-16,.39,max(.15,4.2-u*.68),1,gray,2)
 }
 let x=s*5.18;
 box(x,6,-16,2.83,13,3.14,gray,2);
 for(let h of [1,5.8,9,12.47])box(x,h,-16,3.21,.31,3.52,dark,2);
 limb([x,12.61,-16],[x,18,-16],2.06,.045,dark,2,8);cross(x,17.65,-16,.77);
 for(let h of [2,7,10])gothic(x,h,-14.43,1.48,.84);
 gothic(s*2.73,2,-15.5,4.3,1.12);
 for(let j=0;j<6;j++)box(0,.15*j,-13-j*.46,5,.38,3,gray,2);
 box(s*1.58,3,-16.33,.22,4.18,1.54,0x44261e,3);
 ball(1.43*s,2.47,-16.88,.094,.094,.094,0xffb431,21);
 }
 cross(0,12.16,-20,1.46);
 for(let j=0;j<32;j++){
 let a=j*PI/16;
 ball(1.51*sin(a),8.24+1.51*cos(a),-15.41,.21,.21,.16,gray,2,7);
 limb([0,8.24,-15.44],[1.34*cos(a),8.24+1.34*sin(a),-15.44],.072,.096,j%2?0xff4914:0xffaa46,36)
 }
 cross(0,7.31,-15.12,.86);trunks.push([-5,-16,1.72],[5,-16,1.72]);
 for(let s of [-1,1])for(let j=0;j<33;j++){
 let x=s*(4+floor(j/7)*2.92),z=13-j%7*3.44,y=ground(x,z);
 let h=R(.93,1.74);
 box(x,y+.21,z,1.27,.42,.79,gray,2);
 if(j%3===0)cross(x,y+.35,z,h*.63);
 else{
 box(x,y+h*.5,z,.94,h,.31,gray,2);ball(x,y+h,z,.475,.33,.16,gray,2,11);
 for(let l=0;l<4;l++)box(x,y+h-.12*l,z+.161,.45+.1*sin(l),.032,.021,dark)
 }
 trunks.push([x,z,.43])
 }
 for(let s of [-1,1])for(let z of [5.3,-4.7,-10]){
 let x=s*3.26,y=ground(x,z);
 limb([x,y-.1,z],[x,y+3.5,z],.104,.078,dark,0);
 box(x,y+3.42,z,.39,.59,.39,0xff8839,21);
 for(let h of [3.07,3.74])box(x,y+h,z,.55,.12,.55,dark);
 halo(x,y+3.4,z,4.8,0xff7d23,()=>.65+.06*sin(time*5+z));
 for(let j=0;j<8;j++)box(x,y+.53,z+j*.49,.071,1.82,.071,dark);
 for(let h of [.48,1.11])box(x,y+h,z+1.8,.095,.098,3.7,dark)
 }
 for(let j=0;j<13;j++){
 let a=j*2.4,x=-20+cos(a)*3.81,z=-4+sin(a)*3.5,y=ground(x,z);
 cross(x,y,z,R(.68,1.37));
 halo(x,y+1.6,z,3.18,0x91fff3,()=>found(1)?.86+.14*cos(time*3+j):0)
 }
 for(let j=0;j<21;j++)for(let k=0;k<4;k++){
 let a=(j+k*.5)*TAU/21;
 ball(22+1.5*cos(a),.27+.36*k,-12+1.5*sin(a),.34,.28,.34,gray,2,7)
 }
 for(let s of [-1,1]){
 box(22+s*1.66,2,-12,.22,4.62,.22,0x603c2d,3);
 for(let j=0;j<9;j++)box(22,5-j*.11,-12+s*j*.23,4.46,.18,.24,dark,3)
 }
 ball(22,1.31,-12,1.3,.1,1.3,0xff2108,37);
 halo(22,1.83,-12,7,0xff2307,()=>found(2)?0:.82+.16*sin(time*4));
 trunks.push([22,-12,1.9]);flush()
}
