function water(){
 sea=add(new T.PlaneGeometry(980,980).rotateX(-PI/2),material(lib+`
 uniform sampler2D reflection,road,waveN,tarN;
 vec3 reflected(vec2 uv){
  if(usePlanar<.5)return air(reflect(normalize(P-cameraPosition),vec3(0.,1.,0.)));
  return texture2D(reflection,clamp(uv,.001,.999)).rgb;
 }uniform vec2 cays[10];
 uniform vec2 screen;
 uniform vec4 wakes[4];uniform vec3 muzzle;
 vec2 wakeSlope(vec2 p,vec4 origin){
  vec2 q=p-origin.xy;
  vec2 f=vec2(cos(origin.z),-sin(origin.z));
  float trail=-dot(f,q);
  float side=dot(vec2(-f.y,f.x),q);
  float ridge=abs(side)-.3-.29*trail;
  float fall=smoothstep(0.,.48,trail)*(1.-smoothstep(1.,4.,trail));
  return vec2(-f.y,f.x)*sign(side)*sin(ridge*22.)*exp(-abs(ridge)*5.)*fall*origin.w;
 }
 void main(){
 vec3 d=normalize(P-cameraPosition);float l=length(P-cameraPosition);
 vec2 uv=gl_FragCoord.xy/screen;
 vec2 p=P.xz;
 #if WORLD==5
 float swamp=1.-smoothstep(7.,11.,min(distance(p,vec2(-19.,-9.)),distance(p,vec2(17.,20.))));
 vec2 flow=normalize(vec2(.357*cos(p.y*.21),1.));
 vec2 q=p*.26;
 float a=fract(t*.16),b=fract(t*.16+.5),speed=mix(1.72,.13,swamp);
 vec2 wave=mix(texture2D(waveN,q-a*flow*speed).xy,texture2D(waveN,q-b*flow*speed).xy,abs(2.*a-1.))-.5;
 vec2 delta=vec2(0.);float glitter=0.;
 for(int j=0;j<2;j++){
 vec2 cell=p*(1.94+float(j)*.54)+float(j)*12.63;
 float age=fract(t*(1.61+.34*float(j))+noise(floor(cell)+.5)*13.);
 vec2 pos=fract(cell)-.5;
 float k=length(pos)-age*.45;
 float ripple=exp(-abs(k)*33.)*(1.-age)*storm;
 delta+=pos*ripple;glitter+=ripple;
 }
 for(int i=0;i<4;i++)delta+=wakeSlope(p,wakes[i])*.33;
 vec2 lip=p-muzzle.xy;
 float r=length(lip),pulse=sin(r*28.-t*9.)*exp(-2.1*r)*muzzle.z;
 delta+=lip*pulse;glitter+=max(0.,pulse);
 vec2 bend=wave*mix(.067,.013,swamp)+delta*.19;
 vec3 reflectionColor=reflected(vec2(uv.x,1.-uv.y)+bend);
 vec3 c=mix(vec3(.041,.219,.192),vec3(.094,.147,.069),swamp);
 c=mix(c,reflectionColor,.29+.59*pow(1.-abs(d.y),2.));
 c+=.27*glitter+.033*noise(p*20.);
 c+=vec3(.6,.715,.68)*exp(-.25*distance(p,vec2(4.,-21.)))*fbm(p*3.+t*1.45);
 c=mix(c,vec3(.35,.56,.52),1.-exp(-l*.033));
 #elif WORLD==3
 float a=fbm(p*1.48+vec2(.66*t,t)),b=fbm(p*4.5-vec2(t*.47,t*.5));
 vec2 ripple=vec2(a-.5,b-.5)*.046+(texture2D(waveN,p*.13+t*.012).xy+texture2D(waveN,p*.27-t*.017).xy-1.)*.088;
 ripple+=.058*wakeSlope(p,wakes[3]);
 vec3 skyColor=reflected(vec2(uv.x,1.-uv.y)+ripple);
 float m=sin(.26*p.x+.5*sin(p.y*.44))*cos(.31*p.y)+.49*sin(.63*p.x+.61*p.y)+.17*cos(p.x*1.45-p.y*1.58);
 float depth=min(length(p+vec2(12.))-26.,(length(p-vec2(36.,-55.))-19.)*1.83)-(.19*m+.35*sin(p.y*.23+p.x*.21))/.23;
 for(int j=0;j<10;j++){
 vec2 center=cays[j];float rim=16.+2.*cos(float(j)+p.y*.42)+1.6*sin(p.x*.5);
 depth=min(depth,(length(p-center)-rim)*1.48-.83*sin(p.x*.81+p.y*.5)-.48*cos(p.y*.7));
 }
 vec3 water=mix(vec3(.31,.96,.82),vec3(.015,.36,.56),smoothstep(-2.,21.,depth));
 float edge=sin(depth*2.-t*1.75+4.*a);
 vec3 c=mix(water*(.81+a*.38),skyColor,.09+.81*pow(1.-abs(d.y),5.));
 c+=vec3(.39,.56,.42)*caustic(p*2.)*(1.-smoothstep(0.,8.,depth));
 c*=.65+.35*shadow(P+vec3(0.,.16,0.));
 c+=.46*(1.-smoothstep(0.,.3+b*.96+.31*sin(t*1.6+p.y*.5),depth))*(.3+noise(p*12.)+b*.55);c+=.53*smoothstep(.8,1.,edge)*smoothstep(.45,.71,b)*(1.-smoothstep(0.,6.,depth));
 c+=.82*pow(max(0.,dot(reflect(d,normalize(vec3(ripple.x*6.,1.,ripple.y*6.))),sun)),130.);
 #elif WORLD==2
 float a=fbm(p*vec2(6.,2.)-vec2(0.,t*2.));
 float b=fbm(p*vec2(5.,12.)-vec2(.3*t,t*3.));
 vec3 rr=reflected(vec2(uv.x,1.-uv.y)+vec2((a-.5)*.031,(b-.5)*.14));
 vec3 c=mix(vec3(.025,.22,.26)*(.72+b),rr,.33+.61*pow(1.-abs(d.y),4.));
 float bank=abs(p.x+3.*sin(p.y*.12));
 c=mix(c,vec3(.61,.79,.87)*(.72+.37*b),smoothstep(1.48,2.7,bank+.72*a));
 c+=.49*smoothstep(.64,.79,b)*smoothstep(.6,.78,a);
 #else
 vec2 r=mod(p+20.,40.)-20.;
 vec3 tar=texture2D(road,p*.16).rgb;
 float rain=fbm(p*.8)+tar.r;
 vec3 c=tar*.6*vec3(.72,.64,1.);
 if(min(abs(r.x),abs(r.y))<.15&&max(abs(r.x),abs(r.y))>6.)c=vec3(1.,.6,.22);
 if(abs(min(abs(r.x),abs(r.y))-3.)<.064&&fract((p.x+p.y)*.19)<.51)c=vec3(.86);
 if(min(abs(r.x),abs(r.y))<5.&&abs(max(abs(r.x),abs(r.y))-8.)<1.4&&fract((r.x+r.y)*1.2)<.54)c=vec3(.82);
 vec2 nrm=texture2D(tarN,p*.16).xy-.5;
 vec2 rainUV=p*2.;vec2 tile=floor(rainUV);
 float phase=fract(t*1.74+noise(tile+.5)*9.);
 vec2 off=fract(rainUV)-.5;
 vec2 rings=off*exp(-abs(length(off)-phase*.42)*29.)*(1.-phase);
 vec2 lookup=vec2(uv.x,1.-uv.y)+vec2(.025,.18)*(nrm*.42+rings*.36+tar.r-.23);
 vec3 skyColor=reflected(lookup);
 vec2 lamp=vec2(abs(r.x)-4.,abs(r.y)-8.);
 c+=vec3(1.,.64,.34)*.18*exp(-.14*dot(lamp,lamp));
 c=mix(c,skyColor,clamp(.2+rain*.68,0.,.84)*pow(1.-abs(d.y),2.));
 c+=.13*smoothstep(.36,.67,rain)*vec3(.12,.03,.13);
 if(p.x>89.){
 float wave=fbm(p*vec2(1.2,3.)+vec2(t*.68,t*.45));
 c=mix(vec3(.06,.085,.19),reflected(vec2(uv.x,1.-uv.y)+vec2(.05,.18)*(wave-.5)),.38+wave*.34);
 }
 #endif
  #if WORLD==2
 c*=mix(vec3(1.),vec3(.5,.58,.75),dusk);
 #endif
 gl_FragColor=vec4(fog(c,d,l*(.42+.58*min(1.,storm*2.))),1.);
 }`));
}
