"use strict";
// Transcribed source maps, see v47f checkpoint for uncertainties.
function historicalFixtures(){
 // Board indices row-major 0..19. Top army faces 2 (south), bottom army 0 (north).
 // Quantities are counters, not individual men. First-turn deployments from figures.
 function make(name,figure,page,M,AL,zoneWidth,terrain,keyZones,campZones,groups,genSpecs){
  let units=[];for(let [side,zone,facing,counts] of groups)for(let [code,n] of Object.entries(counts))for(let i=0;i<n;i++)units.push({id:`${side}-${zone}-${code}-${i+1}`,code,side,zone,facing});
  let generals=genSpecs.map(([id,code,side,zone,guard])=>({id,code,side,zone,...(guard?{guardId:`${side}-${zone}-${guard}-1`}:{})}));
  return{name,figure,sourcePage:page,M,AL,zoneWidth,config:{startTurn:2,order:[0,1],AL,terrain,keyZones,campZones,units,generals}}
 }
 return [
 make("Marathon",8,95,1,5,500,{15:["shoreline"]},[7,12],[null,null],[
 [0,1,2,{AHO:7}],[0,2,2,{AHO:4}],[0,3,2,{AHO:7}],[0,6,2,{AHO:1}],[0,8,2,{AHO:1}],
 [1,15,3,{AHC:1}],[1,16,0,{LAR:6}],[1,17,0,{AAR:5,LAR:3}],[1,18,0,{LAR:4,LHO:2}],[1,19,1,{LHC:1}],[1,12,0,{AAR:1}]
 ],[["Callimachus","UL",0,1,"AHO"],["Datis","UC",1,16],["Artaphernes","UC",1,12]]),
 make("Delium",10,101,1,3,300,{4:["stream"],5:["stream"],6:["hill"],7:["hill"],9:["stream"],10:["stream"],14:["stream"],15:["stream"]},[6,13],[null,null],[
 [0,0,3,{AHC:2}],[0,1,2,{AHO:6}],[0,2,2,{AHO:4}],[0,3,2,{AHO:4,LLI:1}],[0,4,1,{AHC:2}],[0,6,2,{ALI:1}],
 [1,15,3,{AHC:1}],[1,16,0,{AHO:4}],[1,17,0,{AHO:5}],[1,18,0,{AHO:5}],[1,19,1,{AHC:2}]
 ],[["Pagondas","AL",0,1,"AHO"],["Hippocrates","UL",1,17,"AHO"]]),
 make("Nemea",13,114,3,3,600,{0:["stream"],1:["stream"],2:["stream","woods"],3:["stream"],4:["stream"],18:["camp"]},[6,13],[null,18],[
 [0,0,3,{AHC:1,ALI:1}],[0,1,2,{AHO:9}],[0,2,2,{AHO:5}],[0,3,2,{AHO:2,AHC:1}],
 [1,12,0,{AHO:1}],[1,13,0,{VHO:6,AHO:1}],[1,14,0,{AHC:1}],[1,16,0,{AHO:4,ALI:1}],[1,17,0,{AHO:4}]
 ],[["Aristodemus","UL",1,13,"VHO"]])
 ]
}
module.exports=historicalFixtures();
