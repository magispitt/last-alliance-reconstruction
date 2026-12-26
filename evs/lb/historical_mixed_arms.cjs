"use strict";
function cynoscephalae(){
 let units=[];let add=(side,zone,code,n)=>{for(let i=1;i<=n;i++)units.push({id:`${side}-${zone??"reserve"}-${code}-${i}`,side,zone,code,facing:zone===null?null:side===0?2:0})};
 add(0,7,"ALI",2);add(0,8,"ALI",1);add(0,9,"VHC",1);add(0,null,"VLE",5);add(0,null,"ALE",3);add(0,null,"LHI",1);add(0,null,"ALI",1);add(0,null,"AHC",2);add(0,null,"AEL",1);
 add(1,13,"AHC",1);add(1,13,"ALI",1);add(1,17,"ALI",1);add(1,19,"AHC",1);add(1,null,"VPH",2);add(1,null,"APH",8);add(1,null,"AHI",1);
 return {name:"Cynoscephalae",figure:36,sourcePage:196,M:4,AL:3,zoneWidth:600,expected:[65,53],source:"Lost Battles pp193–196 and Figure 36; map skirmishers on board, remaining roster undeployed. Hill boundaries inferred per zone. Roman key zone is centre 7 immediately below fortified camp 2, per Fig36. Start turn 2 inferred in line with prior fixtures; test turn 1 separately. AEL escort package separately tracked.",reported:{deaths:[700,8000],captured:[null,5000],strength:[26000,25500]},config:{startTurn:2,order:[0,1],AL:3,terrain:{2:["fortifiedCamp"],10:["hill"],13:["hill"],15:["hill"],16:["hill"],17:["hill"],18:["hill"],19:["hill"]},keyZones:[7,13],campZones:[2,null],surprised:[true,true],overcast:true,units,generals:[{id:"Flamininus",side:0,code:"AC",zone:null},{id:"Philip",side:1,code:"AC",zone:null}]}}
}
module.exports=[cynoscephalae()];
