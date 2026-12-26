const $=s=>document.querySelector(s),canvas=$('canvas'),loader=$('#load');
window.onerror=m=>{loader.style.opacity=1;loader.textContent='Scene error · '+m};
if(!window.WebGL2RenderingContext)throw Error('WebGL 2 is unavailable in this browser');
const renderer=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'});
const camera=new T.PerspectiveCamera(63,1,.075,1800),scene=new T.Scene(),V=T.Vector3;
const {cos,sin,abs,PI,floor,sqrt,hypot,max,min,pow}=Math,TAU=2*PI,clamp=(v,a=0,b=1)=>max(a,min(b,v));
let seed,R=(a=0,b=1)=>a+(b-a)*((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),pick=a=>a[floor(R()*a.length)];
let W=0,time=0,yaw=0,pitch=0,speed=0,aimX=0,aimY=0,idle=0,rocks=[],anim=[],sea;
let uniforms={},U=(name,value)=>uniforms[name]={value},maps;
const vertex=`
varying vec3 P,N,C;
varying vec2 st;
varying float k;
attribute vec3 tint;
attribute float id;
uniform float t,wetness;uniform vec2 breeze;uniform vec3 walkerPos;
void main(){
 vec3 p=position;
 #if WORLD==5
 if(id==31.){
  float tip=uv.y*uv.y;
  vec2 away=p.xz-walkerPos.xz;
  float bend=1.-smoothstep(.18,1.3,length(vec3(away,p.y-walkerPos.y+.74)));
  float gust=.16+.19*sin(t*2.5+p.z*.67+p.x*.44);
  p.xz+=tip*(gust*breeze+.34*bend*away/max(.13,length(away)));
  p.y-=tip*(.1*wetness+.21*bend);
 }
 #endif
 if(id==5.)p.x+=uv.y*uv.y*(.23*sin(t*1.4+p.x+p.z*.61)+.16*cos(p.y*1.6+t));
 if(id==6.)p.x+=uv.y*.09*sin(t*2.+p.z*1.7+sin(p.x));
 if(id==8.||id==15.)p.z+=sin(t*6.+p.x*5.)*max(0.,.4-p.x)*.17;
 if(id==9.)p.y+=sin(t*1.55+abs(p.z)*1.6)*p.z*p.z*.26;
 vec3 n=normal;
 #ifdef USE_INSTANCING
 p=(instanceMatrix*vec4(p,1.)).xyz;
 n=mat3(instanceMatrix)*normal;
 #endif
 P=(modelMatrix*vec4(p,1.)).xyz;
 N=normalize(mat3(modelMatrix)*n);C=tint;st=uv;k=id;
 gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
}`;
const lib=`
uniform float t;
uniform vec3 sun,flags;
uniform float storm,dusk,wetness,drySeason;
uniform vec4 fires[3];
uniform sampler2D grain,sky,depthMap;
uniform mat4 shadowMat;
uniform float shadowSize,usePlanar,clipWater;
 #if WORLD==6
 uniform float lampSize,beamPower;
 uniform mat4 lampMatrix;uniform sampler2D lampDepth;
 float lamplight(vec3 eyeRay,vec3 hit){
  if(beamPower<.5)return 0.;
  float radius=length(eyeRay.xy)/max(.01,-eyeRay.z);
  float occ=1.;
  if(lampSize>.5){
   vec4 view=lampMatrix*vec4(hit,1.);
   vec3 clip=.5+.5*view.xyz/max(.01,view.w);
   radius=length(clip.xy-.5)*1.51;
   if(radius<.7&&clip.z<1.&&clip.z>.0){
    vec2 uv=(floor(clip.xy*lampSize-.5)+.5)/lampSize;
    vec2 off=vec2(1./lampSize,0.);
    vec4 sampleZ=vec4(texture2D(lampDepth,uv).x,texture2D(lampDepth,uv+off.xy).x,
       texture2D(lampDepth,uv+off.yx).x,texture2D(lampDepth,uv+off.xx).x);
    vec4 mask=step(vec4(clip.z-.00017),sampleZ);
    vec2 f=fract(clip.xy*lampSize-.5);
    occ=.06+.94*mix(mix(mask.x,mask.y,f.x),mix(mask.z,mask.w,f.x),f.y);
   }
  }
  float cone=1.-smoothstep(.18,.55,radius);
  float ring=.12*exp(-abs(radius-.38)*37.);
  return (.05+.96*cone+ring)*occ;
 }
 #endif
varying vec3 P;
float noise(vec2 p){return texture2D(grain,p/256.).r;}
float fbm(vec2 p){return .56*noise(p)+.27*noise(p*2.12)+.12*noise(p*4.4)+.05*noise(p*9.1);}
float shadow(vec3 point){
 vec3 q=(shadowMat*vec4(point,1.)).xyz*.5+.5;
 if(max(abs(q.x-.5),abs(q.y-.5))>.498)return 1.;
 vec2 f=fract(q.xy*shadowSize-.5);
 vec2 p=(floor(q.xy*shadowSize-.5)+.5)/shadowSize;
 vec2 d=vec2(1./shadowSize,0.);
 vec4 a=step(vec4(q.z-.00018),vec4(texture2D(depthMap,p).r,texture2D(depthMap,p+d.xy).r,texture2D(depthMap,p+d.yx).r,texture2D(depthMap,p+d.xx).r));
 return mix(mix(a.x,a.y,f.x),mix(a.z,a.w,f.x),f.y);
}
vec2 sphereUV(vec3 d){return vec2(.5+atan(d.x,-d.z)*.159155, .5+asin(clamp(d.y,-1.,1.))*.31831);}
vec3 air(vec3 d){
 #if WORLD==0
 float h=smoothstep(-.62,.95,d.y);
 return mix(vec3(.012,.073,.13),vec3(.023,.55,.69),h*h)+vec3(.64,1.,1.)*pow(max(0.,dot(d,sun)),9.)*.6;
 #elif WORLD==1
 return vec3(.002,.004,.012);
 #elif WORLD==5
 float cloudBank=fbm(d.xz*5./max(.1,d.y)+t*.11);
 return mix(vec3(.76,.85,.82),vec3(.27,.43,.51),cloudBank*.75+.22*storm)+.37*pow(max(0.,dot(d,sun)),14.);
 #elif WORLD==6
 float moon=dot(d,normalize(vec3(-.35,.34,-1.)));
 vec3 mist=mix(vec3(.17,.26,.32),vec3(.014,.035,.077),smoothstep(.0,.67,d.y));
 float billow=fbm(d.xz*6./max(.16,d.y)+t*.08);
 return mist*(.65+.52*billow)+vec3(.5,.79,1.)*(.32*pow(max(0.,moon),95.)+.89*smoothstep(.9981,.9986,moon))*(.55+billow);
 #else
 vec2 uv=sphereUV(d);
 #if WORLD==2
 uv.y=max(.532,uv.y+.014);
 uv.x+=.034;
 #elif WORLD==4
 uv.y=max(.499,uv.y);uv.x+=.057;
 #else
 uv.y=max(.515,uv.y);
 #endif
 vec3 col=texture2D(sky,uv).rgb;
 #if WORLD==2
 col=col*vec3(.96,.976,1.)+vec3(1.,.61,.32)*pow(max(0.,dot(d,sun)),40.)*.33;
 #elif WORLD==4
 col=pow(col,vec3(1.4,2.1,1.8))*vec3(1.22,.84,1.12)+vec3(.08,.02,.085);
 col=mix(col,vec3(.027,.045,.104)+.19*col,flags.z);
 #endif
 return col;
 #endif
}
float caustic(vec2 p){
 float a=noise(p*2.+t*.48),b=noise(p*2.6-t*.56);
 return pow(clamp(1.-abs(a+b-1.)*3.3,0.,1.),5.);
}
vec3 fog(vec3 c,vec3 d,float l){
 #if WORLD==0
 vec3 scatter=air(d);
 c=mix(scatter,c,exp(-vec3(.072,.05,.039)*l));
 #elif WORLD==2
 vec3 haze=mix(vec3(.69,.77,.92),vec3(1.,.77,.63),pow(max(0.,dot(d,sun)),5.));
 haze=mix(haze*mix(vec3(1.),vec3(.4,.48,.66),dusk),vec3(.25,.31,.42),min(1.,storm*1.5));
 c=mix(c,haze,1.-exp(-l*(.008+.06*storm*storm+.012*storm)));
 #elif WORLD==3
 c=mix(c,vec3(.69,.87,.98),1.-exp(-l*.0024));
 #elif WORLD==4
 c=mix(c,vec3(.67,.36,.48),1.-exp(-l*.0029));
 #endif
 return c;
}
`;
const frag=lib+`
varying vec3 C,N;
varying vec2 st;
varying float k;
uniform sampler2D signs,snow,snowN,cliff,cliffN,reefN,sandN,wet,sand,stone,bark,grass,road,reef,earth,night,cloud,moon;
void main(){

 #if WORLD>=2
 if(P.y<clipWater)discard;
 #endif
 float kind=floor(k+.5);vec3 v=P-cameraPosition,d=normalize(v),n=normalize(N);
 if(dot(n,d)>0.)n=-n;
 float l=length(v);
 if(kind==14.){float edge=abs(st.x-.5)*2.; if(edge>1.-.32*st.y-.43*noise(st*vec2(5.,26.)))discard;}
 vec3 c=C;
 vec2 uv=P.xz;
 #if WORLD==0 || WORLD==3
 if(kind==1.){
 vec2 bump=texture2D(sandN,uv*.29).xy-.5;
 n=normalize(n+vec3(bump.x,0.,bump.y)*.72);
 }
 #endif
 #if WORLD>=5
 {
 vec2 plane=vec2(P.x+P.z*.73,P.y);
 float grit=noise(plane*95.);
 if(kind==1.){
 vec3 soil=texture2D(grass,uv*.22).rgb*1.36;
 float trail=abs(P.x+2.4*sin(P.z*.27)+.7*noise(P.xz));
 #if WORLD==5
 c=mix(soil*vec3(.83,1.,.65),texture2D(wet,uv*.36).rgb*1.16,1.-smoothstep(.9,2.9,trail)+.28*noise(uv*2.));
 c=mix(c,texture2D(stone,uv*1.3).rgb*vec3(.75,.72,.49),.55*(1.-smoothstep(.0,.29,P.y)));
 c*=.79+.32*noise(uv*36.)+.14*noise(uv*119.);
 #else
 c=mix(soil*vec3(.7,.72,.65),texture2D(road,uv*.25).rgb*1.14,1.-smoothstep(1.32,3.6,trail));
 #endif
 n=normalize(n+vec3(texture2D(sandN,uv*.45).xy-.5,0.).xzy*.85);
 }
 if(kind==2.)c*=texture2D(stone,(abs(n.y)>.67?P.xz:plane)*.28).rgb*1.7;
 if(kind==3.)c*=texture2D(bark,plane*vec2(.71,.33)).rgb*1.54;
 if(kind==31.){
 float veins=abs(sin(plane.x*49.+plane.y*67.+noise(plane*8.)*2.));
 c*=.64+.17*grit+.29*fbm(plane*6.)+.14*veins;
 }
 if(kind==32.)c*=.84+.28*grit+.044*sin(P.y*104.+noise(plane*12.)*7.);
 if(kind==33.)c*=.84+.32*grit;
 if(kind==35.)c*=.51+.56*noise(plane*4.);
 float light=shadow(P+n*.059);
 float nd=max(0.,dot(n,sun));
 #if WORLD==5
 if(kind==31.)c=mix(c,c*vec3(1.71,.91,.62),drySeason*(.29+.71*noise(P.xz*.47)));
 if(kind==1.)c=mix(c,c*vec3(1.36,1.02,.73),drySeason*.64);
 float mottled=fbm((P.xz-P.y*sun.xz/sun.y)*.92+.24*sin(t*.62));
 float sunlit=light*(.21+(1.21-.55*storm)*smoothstep(.24,.61,mottled));
 if(kind==31.)nd=.47+.53*abs(dot(n,sun));
 c*=vec3(.39,.56,.58)*(.82+.18*n.y)+vec3(1.16,1.02,.72)*sunlit*(.23+.94*nd);
 c+=vec3(.81,.91,.78)*pow(max(0.,dot(reflect(d,n),sun)),26.)*.25*sunlit;
 if(kind==1.||kind==31.||kind==2.||kind==3.){
 float wet=clamp(wetness*.64+noise(P.xz*1.7)*.45,.0,1.);
 // GGX distribution, Schlick dielectric Fresnel and Smith visibility for the wet layer.
 vec3 halfway=normalize(sun-d);
 float nv=max(.002,dot(n,-d)),nh=max(0.,dot(n,halfway));
 float a2=pow(mix(.64,.29,wet),4.);
 float den=nh*nh*(a2-1.)+1.;
 float D=a2/(3.14159*den*den);
 float V=.5/max(.001,nv*sqrt(nd*nd*(1.-a2)+a2)+nd*sqrt(nv*nv*(1.-a2)+a2));
 float F=.025+.975*pow(1.-clamp(dot(-d,halfway),0.,1.),5.);
 float gloss=min(1.5,D*V*F*nd)*sunlit;
 c=c*(1.-.15*wet)+wet*vec3(.63,.8,.86)*(gloss+.13*pow(1.-nv,4.));
 if(kind==31.)c+=vec3(.21,.36,.08)*sunlit*pow(max(0.,dot(d,sun)),4.);
 if(kind==1.)c+=vec3(.11,.18,.2)*smoothstep(.52,.79,fbm(P.xz*.9))*wet*max(0.,n.y);
 }
 if(kind==38.)c=C*(.76+.18*n.y+.14*nd);
 if(kind==34.)c=vec3(.69,.87,.89)*(.62+.49*noise(vec2(P.x*15.,P.y*1.63+t*9.))+.21*fbm(P.xy*vec2(3.,1.)+vec2(0.,t*4.)));
 if(kind==21.||kind==13.)c=C*1.35;
 vec3 haze=vec3(.347,.552,.516)+vec3(.42,.395,.29)*pow(max(dot(d,sun),0.),6.);
 float cloud=fbm(P.xz*.21+t*.053);
 c=mix(c,haze,1.-exp(-l*(.024+.009*storm+.035*cloud*exp(-abs(P.y-.52)*1.36))));
 #else
 vec3 ray=normalize((viewMatrix*vec4(v,0.)).xyz);
 float lightCone=lamplight(ray,P+.046*n)*1.42/(1.+l*l*.029);
 c*=vec3(.21,.35,.49)*(.67+.51*n.y+.66*nd*light)+vec3(.94,.91,.77)*lightCone*max(.21,-dot(n,d));
 if(kind==21.||kind==13.)c=C*1.39;
 if(kind==36.)c=C*(.35+flags.x*1.3);
 if(kind==37.)c=C*(1.-flags.z);
 if(kind==35.){
 float scars=smoothstep(.411,.535,fbm(plane*27.)*.64+.38*grit);
 c=mix(c,c*vec3(.58,.42,.32),scars*.74)+vec3(.068,.014,.011)*grit;
 }
 vec3 haze=vec3(.135,.234,.285)*(.72+.35*noise(P.xz*.15+t*.074));
 c=mix(c,haze,1.-exp(-l*(.03+.026*exp(-abs(P.y-.88)*1.4))));
 #endif
 gl_FragColor=vec4(c,1.);return;
 }
 #endif
 #if WORLD==0
 if(kind==2.){
 vec3 w=abs(n);w/=dot(w,vec3(1.));
 vec2 b1=texture2D(reefN,P.yz*.46).xy-.5,b2=texture2D(reefN,P.xz*.46).xy-.5,b3=texture2D(reefN,P.xy*.46).xy-.5;
 n=normalize(n+1.42*(vec3(0.,b1)*w.x+vec3(b2.x,0.,b2.y)*w.y+vec3(b3,0.)*w.z));
 }
 #endif
 if(kind==1.){
 #if WORLD==0
 c*=mix(texture2D(sand,uv*.3).rgb*1.68,texture2D(reef,uv*.22).rgb, smoothstep(.39,.65,fbm(uv*.42)));
 #elif WORLD==2
 float face=1.-n.y;
 float snowpack=smoothstep(.18,.49,face+.19*(fbm(uv*.44)-.5));
 vec2 wall=vec2(P.x+P.z*.61,P.y)*.108;
 vec3 stoneCol=texture2D(cliff,wall).rgb;
 vec3 powder=texture2D(snow,uv*.22).rgb;
 c=mix(.65*vec3(.99,1.,1.)+.43*powder,stoneCol*vec3(.87,.91,.99),snowpack);
 vec2 bump=mix(texture2D(snowN,uv*.22).xy,texture2D(cliffN,wall).xy,snowpack)-.5;
 n=normalize(n+vec3(bump.x,.0,bump.y)*.6);
 #else
 c*=mix(texture2D(sand,uv*.24).rgb*1.72,texture2D(grass,uv*.18).rgb*1.3,smoothstep(1.25,1.95,P.y+.33*noise(uv)));
 c=mix(texture2D(wet,uv*.35).rgb*1.47,c,smoothstep(.02,.26,P.y+.05*sin(t+P.x)));

 #endif
 }
 if(kind==2.){
 vec3 w=pow(abs(n),vec3(4.));w/=dot(w,vec3(1.));
 #if WORLD==0
 c*=1.7*(texture2D(reef,P.yz*.46).rgb*w.x+texture2D(reef,P.xz*.46).rgb*w.y+texture2D(reef,P.xy*.46).rgb*w.z);
 #else
 c*=1.62*(texture2D(stone,P.yz*.31).rgb*w.x+texture2D(stone,P.xz*.31).rgb*w.y+texture2D(stone,P.xy*.31).rgb*w.z);
 #endif
 }
 if(kind==3.)c*=texture2D(bark,vec2(P.x+P.z,P.y)*.5).rgb*1.7;
 if(kind==4.)c*=texture2D(road,uv*.17).rgb;
 if(kind==7.)c*=.85+.5*noise(vec2(P.x+P.z,P.y)*74.);
 if(kind==8.){
 vec2 scale=st*vec2(38.,18.);
 scale.x+=.5*mod(floor(scale.y),2.);
 c*=.91+.12*length(fract(scale)-.5)+.14*noise(st*50.);
 c+=vec3(.32,.34,.32)*pow(max(0.,1.-abs(dot(n,d))),3.);
 }
 if(kind==14.)c*=.8+.41*noise(st*vec2(16.,85.));
 if(kind==15.)c*=.86+.15*noise(st*62.);
 #if WORLD==1
 float nd=dot(n,sun),rim=pow(1.-abs(dot(n,d)),3.);
 if(kind==10.){
 vec2 u=st+vec2(.00065*t,0.);
 vec3 land=texture2D(earth,u).rgb;
 float ocean=smoothstep(.02,.12,land.b-land.r);
 float shade=texture2D(cloud,u+vec2(.0006*t+.002,.001)).r;
 land*=1.-.36*shade;
 float cover=texture2D(cloud,u+vec2(.0006*t,0.)).r;
 c=mix(land*1.2,vec3(1.),min(1.,cover*1.69))*smoothstep(-.16,.56,nd);
 c+=texture2D(night,u).rgb*1.55*(1.-smoothstep(-.24,.1,nd));
 c+=vec3(.16,.52,1.)*rim*1.65*smoothstep(-.42,.4,nd);
 c+=vec3(.56,.49,.35)*pow(max(0.,dot(reflect(d,n),sun)),36.)*ocean*(1.-cover);
 }else if(kind==11.)c=texture2D(moon,st).rgb*(.12+1.6*max(0.,nd));
 else c*=.32+max(0.,nd);
 #else
 float vis=shadow(P+n*.039),nd=max(0.,dot(n,sun));
 #if WORLD==0
 vec2 q=P.xz-P.y*sun.xz/sun.y;
 float ca=caustic(q)+.44*caustic(q*1.7);
 c*=vec3(.58,.65,.7)*(.58+.42*n.y)+vis*(.22+.78*nd)*vec3(1.13,1.13,1.02)*(.66+.87*ca);
 c+=pow(max(0.,dot(reflect(d,n),sun)),22.)*vis*.24;
 #elif WORLD==2
 float cover=0.;
 if(kind==14.)cover=smoothstep(.37,.69,.24+.43*abs(n.y)+.42*noise(st*vec2(5.,10.))-.28*st.y);
 if(kind==2.)cover=smoothstep(.14,.57,n.y+.38*(fbm(P.xz*5.)-.4));
 c=mix(c,vec3(.89,.93,1.)*(.8+.23*noise(P.xz*9.)),cover);
 vec3 albedo=c;
 c*=(vec3(.48,.599,.79)*(.78+.22*n.y)+vec3(1.,.68,.44)*vis*nd*(1.-min(1.,storm*1.3)))*mix(vec3(1.),vec3(.36,.45,.66),dusk);
 if(kind==1.||cover>.3){
 c+=.28*pow(max(0.,dot(reflect(d,n),sun)),33.)*vis*(1.-dusk);
 c+=.38*(1.-.8*dusk)*vis*smoothstep(.947,.99,noise(P.xz*270.));
 }
 vec3 delta=P-vec3(6.,2.2,1.);
 c+=vec3(1.,.42,.09)*.38*exp(-.124*dot(delta,delta));
 #elif WORLD==4
 c*=vec3(.42,.42,.62)+vec3(.83,.38,.2)*nd*vis;
 if(kind==20.)c=texture2D(signs,st).rgb;
 if(kind==12.&&abs(n.y)<.5){
 vec2 w=vec2(abs(n.x)>.5?P.z:P.x,P.y)*vec2(.53,.33);
 vec2 f=fract(w);
 float seed=noise(floor(w)+.5);
 vec3 r=reflect(d,n);
 vec3 glass=air(r)*(.3+seed*.26);
 vec2 inside=f+vec2(dot(d,vec3(n.z,0.,-n.x)),d.y)*.3/max(.15,-dot(d,n));
 float roomShade=.69+.21*texture2D(road,inside*.41).r+.18*sin(inside.y*3.14);
 if(inside.x<.05||inside.x>.95||inside.y>.98)roomShade*=.64;
 if(inside.y<.13)roomShade*=.39;
 if(seed>.64)glass=mix(vec3(1.,.46,.15),vec3(1.,1.,.84),seed*seed)*(.65+.6*noise(floor(w)*3.));
 if(f.y<.71&&f.x>.055&&f.x<.96){
 c=glass*(.64+f.y*.42)*roomShade;
 c+=air(r)*.24*pow(1.-abs(dot(n,d)),3.);
 if(f.y>.62&&seed>.5)c+=vec3(.22,.15,.11);
 }
 if(f.y<.12||abs(f.x-.5)<.018)c*=.34;
 if(P.y<3.2)c*=.42+.41*texture2D(road,vec2(w.x,w.y*.21)).r;

 }
 #else
 c*=vec3(.31,.38,.49)*(.77+.23*n.y)+vec3(.79,.73,.56)*vis*(kind==6.?abs(dot(n,sun))*.78+.25:nd);
 #endif
 if(kind==13.)c=C*1.4;
 #if WORLD==0
 float dx=min(abs(P.x+17.),abs(P.x-18.));
 float zone=(1.-smoothstep(3.,6.,dx))*smoothstep(0.,4.,-P.z)*smoothstep(-25.,-20.,P.z)*(1.-smoothstep(3.,5.,P.y));
 vec3 glow=P.x<0.?vec3(.05,.89,.85):mix(vec3(.52,.19,.91),vec3(.97,.25,.61),flags.z);
 c=mix(c,c*.25+glow*(.12+.21*pow(abs(n.y),3.))*(.67+.33*cos(P.z*1.3+t)),zone);
 c+=.32*zone*glow*pow(max(0.,dot(n,-d)),4.);
 if(kind==22.)c=C*(.65+flags.z*(.81+.57*sin(t*4.+P.y*3.)));
 float gold=exp(-1.38*length(P-vec3(-17.,-2.7,-16.)));
 c+=vec3(.99,.58,.12)*gold*(.6+flags.x);
 if(kind==3.&&abs(P.x+17.)<1.3)c+=C*.26;
 c+=glow*zone*.12*pow(max(0.,dot(-d,n)),5.)*noise(P.xz*4.);
 #elif WORLD==2
 vec3 warm=vec3(0.);
 for(int i=0;i<3;i++){
 float w=fires[i].w;vec3 q=fires[i].xyz-P;float r2=dot(q,q);if(w<.01||r2>240.)continue;
 warm+=vec3(1.,.47,.15)*w*(.28+.72*max(0.,dot(n,q/sqrt(r2+.001))))*max(0.,1.-r2/240.)/(.75+r2*.19);
 }
 c+=albedo*warm*.95/(1.+.85*warm.r);
 #elif WORLD==3
 if(kind==1.&&distance(P.xz,vec2(-30.,-48.))<18.){
 c=texture2D(cliff,P.xz*.16).rgb*vec3(.31,.26,.28)*(.67+.95*nd);
 c+=vec3(.93,.19,.021)*smoothstep(6.,12.,P.y)*(.56+flags.z*.62);
 }
 if(kind==23.)c=C*(.67+flags.z*.41+.33*sin(t*2.+P.y*3.));
 #elif WORLD==4
 if(kind==13.||kind==20.)c=mix(c,c.gbr,flags.x*(.69+.29*sin(t*3.+P.y)));
 #endif
 #if WORLD==2
 if(kind==13.)c*=.87+.08*sin(P.x*11.)+.03*noise(vec2(P.y,t));
 #endif
 #endif
 if(kind==21.)c=C*(1.19+.25*sin(P.y*3.+t))*(.62+.42*abs(n.y)+.32*abs(n.x));
 if(kind==22.)c*=.68+.38*abs(dot(n,d))+.19*noise(P.xy*6.);
 if(kind==24.)c=C*(.33+flags.y*1.28);
 #if WORLD==1
 if(l>0.&&kind==0.&&distance(P,vec3(-15.,-1.,-23.))<10.)c+=vec3(.16,.57,.98)*flags.x*pow(.5+.5*sin(P.y*4.-t*4.),3.);
 #endif
 vec3 color=fog(c,d,l);
 #if WORLD==0
 color=mix(color,color*vec3(.57,.62,.76)+glow*.065,zone);
 #endif
 #if WORLD==2
 color*=mix(vec3(1.),vec3(.36,.57,.81),flags.z*(kind==13.?0.:1.));
 #endif
 gl_FragColor=vec4(color,1.);
}`;
const skyFrag=lib+`
uniform sampler2D stars;
void main(){
 vec3 d=normalize(P-cameraPosition);vec3 c=air(d);
 #if WORLD==0
 vec2 p=d.xz/max(.03,d.y)*12.+cameraPosition.xz*.4;
 float f=fbm(p+vec2(t*.65,0.))+fbm(p*2.-t*.63);
 c+=smoothstep(.22,.9,d.y)*(f-.85)*vec3(.48,.76,.8);
 c+=pow(max(0.,dot(sun,d)),84.)*vec3(.68,1.,1.)*f;
 #elif WORLD==2
 if(flags.z>0.){
 float a=atan(d.x,-d.z);
 vec3 night=mix(vec3(.07,.12,.21),vec3(.014,.032,.09),smoothstep(0.,.95,d.y));
 float band=d.y-.44-.11*sin(a*5.+t*.21)-.08*sin(a*10.+t*.24);
 float ray=.32+.64*fbm(vec2(124.*a+t*2.,t*.44));
 night+=mix(vec3(.02,1.,.53),vec3(.58,.17,1.),smoothstep(-.04,.27,band))*ray*exp(-abs(band)*5.)*smoothstep(-.13,-.01,band);
 night+=smoothstep(.956,1.,noise(floor(sphereUV(d)*vec2(1480.,760.))+.5))*.55;
 c=mix(c,night,flags.z);
 }
 #elif WORLD==1
 vec2 p=sphereUV(d)*vec2(950.,470.);
 vec3 center=vec3(13.,-12.,-76.)-cameraPosition;
 float along=dot(center,d);
 float alt=length(center-d*along)-39.;
 if(along>0.)c+=vec3(.12,.43,1.)*exp(-max(0.,alt)*1.8)*smoothstep(-.41,.33,dot(normalize(d*along-center),sun));
 c+=.83*texture2D(stars,sphereUV(normalize(vec3(-d.z,d.y+.2*d.x,d.x)))).rgb;
 float f=fbm(p*.056+8.);
 float nebula=pow(max(0.,1.-abs(d.y+.52*d.x+.34*f-.29)),9.)*f*f;
 c+=nebula*vec3(.31,.28,.42);
 vec2 cell=floor(p)+.5;
 c+=smoothstep(.94,.999,noise(cell))*exp(-64.*dot(fract(p)-.5,fract(p)-.5))*2.;
 c+=vec3(1.,.86,.69)*(.48*pow(max(0.,dot(sun,d)),38.)+pow(max(0.,dot(sun,d)),490.)+2.*pow(max(0.,dot(sun,d)),3600.));
 #endif
 #if WORLD==2
 c*=mix(vec3(1.),vec3(.34,.42,.6),dusk*(1.-flags.z));
 c=mix(c,vec3(.25,.31,.42),min(1.,storm*2.1));
 #endif
 gl_FragColor=vec4(c,1.);
}`;
