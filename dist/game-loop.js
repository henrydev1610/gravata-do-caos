export const FIXED_DT=1/120;
const mix=(a,b,t)=>a+(b-a)*t;
export function createFixedStepper(step=FIXED_DT,maxFrame=.10){
 let accumulator=0;
 return {
  reset(){accumulator=0},
  advance(dt,simulate){
   accumulator+=Math.min(maxFrame,Math.max(0,Number.isFinite(dt)?dt:0));
   while(accumulator+1e-9>=step){
    accumulator=Math.max(0,accumulator-step);
    if(simulate(step)===false){accumulator=0;return 0}
   }
   return Math.min(1,accumulator/step);
  }
 };
}
export function capturePose(g){
 return {time:g.time,distance:g.distance,runPhase:g.runPhase,y:g.player.y,
  objects:new Map(g.objects.map(o=>[o,{x:o.x,age:o.age,fallAge:o.fallAge,knocked:o.knocked}]))};
}
export function interpolateGame(g,previous,alpha){
 if(!previous)return g;
 const t=Math.max(0,Math.min(1,alpha));
 return {...g,time:mix(previous.time,g.time,t),distance:mix(previous.distance,g.distance,t),
  runPhase:mix(previous.runPhase,g.runPhase,t),player:{...g.player,y:mix(previous.y,g.player.y,t)},
  objects:g.objects.map(o=>{
   const p=previous.objects.get(o);if(!p)return o;
   return {...o,x:mix(p.x,o.x,t),age:mix(p.age||0,o.age||0,t),
    fallAge:o.knocked&&p.knocked?mix(p.fallAge,o.fallAge,t):o.fallAge};
  })};
}
