"use strict";
// Held-out historical maps (source pp104–105,116–117, Figures 11,14). Not used for casualty fitting.
function holdouts(){
 function make(name,figure,page,M,AL,zoneWidth,terrain,keyZones,campZones,groups,generals,expected){
 let units=[];for(let [side,zone,facing,counts] of groups)for(let [code,n] of Object.entries(counts))for(let i=1;i<=n;i++)units.push({id:`${side}-${zone}-${code}-${i}`,code,side,zone,facing});
 return{name,figure,sourcePage:page,M,AL,zoneWidth,expected,config:{startTurn:2,order:[0,1],AL,terrain,keyZones,campZones,units,generals:generals.map(([id,code,side,zone,guard])=>({id,code,side,zone,...(guard?{guardId:`${side}-${zone}-${guard}-1`}:{})}))}}
 }
 return [
 make("1st Mantinea",11,105,1.5,4,500,{},[6,13],[null,null],[
 [0,1,2,{AHO:4,VHO:1}],[0,2,2,{AHO:6}],[0,3,2,{AHO:2,AHC:1}],[0,6,2,{VHO:2}],
 [1,12,0,{VHO:2}],[1,13,0,{VHO:1}],[1,16,0,{AHI:1,AHO:2}],[1,17,0,{VHO:5,AHO:1}],[1,18,0,{AHO:5}],[1,19,1,{LHC:1}]
 ],[["Agis","UL",1,12,"VHO"]],[{units:{VHO:3,AHO:12,AHC:1},FV:51},{units:{VHO:8,AHO:8,AHI:1,LHC:1},FV:64}]),
 make("2nd Coronea",14,117,2.5,3,500,{4:["hill"],17:["camp"]},[6,13],[null,17],[
 [0,0,3,{AHC:2}],[0,1,2,{AHO:6}],[0,2,2,{AHO:5}],[0,3,2,{AHO:3,ALI:1}],
 [1,12,0,{VHO:2,AHO:5}],[1,13,0,{VHO:2,AHO:1,ALI:1}],[1,16,0,{AHO:2,AHI:1,AHC:1}],[1,18,0,{AHO:2}],[1,19,1,{AHC:1}]
 ],[["Agesilaus","AL",1,13,"VHO"]],[{units:{AHO:14,ALI:1,AHC:2},FV:51},{units:{VHO:4,AHO:10,AHI:1,ALI:1,AHC:2},FV:64}])
 ]
}
module.exports=holdouts();
