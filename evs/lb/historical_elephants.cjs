"use strict";
function bagradas(){
 let units=[];function add(side,zone,code,n,facing=side===0?2:0){for(let i=1;i<=n;i++)units.push({id:`${side}-${zone}-${code}-${i}`,side,zone,code,facing})}
 add(0,0,"AHC",3,3);add(0,0,"ALC",1,3);add(0,1,"AHI",3);add(0,1,"AEL",1);add(0,2,"AHI",4);add(0,3,"AHI",3);add(0,3,"AEL",2);add(0,4,"AHC",3,1);add(0,4,"ALC",1,1);add(0,6,"ALI",1);add(0,7,"AEL",2);add(0,8,"ALI",1);
 add(1,10,"AHC",1);add(1,11,"ALI",1);add(1,12,"ALI",1);add(1,12,"VLE",2);add(1,16,"ALE",3);add(1,16,"VLE",4);add(1,17,"ALE",2);add(1,17,"VLE",2);add(1,18,"LLI",1);add(1,18,"ALC",1);
 return {name:"Bagradas",figure:29,sourcePage:177,M:2,AL:3,zoneWidth:400,expected:[84,72],historicalWinner:0,source:"Lost Battles pp174–177, Fig29, source PDF zero-based p257. Carthaginians first; key zones central; camps beyond board edges. Turn 2 source-map setup; outward cavalry facings interpreted from rotated symbols. Elephants unescorted; 5 counters of 20 elephants. No invented camp or terrain tags.",reported:{strength:[null,14000],deaths:[800,11500],captured:[null,500],escaped:[null,2000],note:"Roman 11500 inferred from Sabin's account of 13000 foot,1000 horse,2000 escaping and 500 captured; 800 Carthaginian mercenaries reportedly killed in pursuit, not necessarily all Carthaginian deaths. Approximate reports, not calibration data."},config:{startTurn:2,order:[0,1],AL:3,keyZones:[7,12],campZones:[null,null],terrain:{},units,generals:[{id:"Xanthippus",side:0,code:"AC",zone:7},{id:"Hasdrubal",side:0,code:"UC",zone:3},{id:"Regulus",side:1,code:"AC",zone:12}]}}
}
module.exports=[bagradas()];
