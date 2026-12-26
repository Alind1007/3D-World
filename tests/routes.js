() => {
 const failures=[];
 const keep=sites[W];
 playing=true;sites[W]=routes;
 // Travel consecutive legs in actual mission order, including a stop and replanning.
 campaign.active=true;
 for(let i=0;i<10;i++){
  reset();campaign.id=i;
  for(let step=0;step<3;step++){
   campaign.step=step;
   const {place}=currentTask();
   setDestination(place);startGuide();
   let ticks=0;
   while(pilot&&ticks++<18000){
    guideStep(1/60);
    if(ticks===22&&pilot){stop();startGuide()}
   }
   if(targetDistance()>range())failures.push({w:W,id:i,step,place,dist:targetDistance()})
  }
 }
 campaign.active=playing=false;campaign.step=campaign.id=0;
 sites[W]=keep;reset();setDestination(0);
 return failures
}
