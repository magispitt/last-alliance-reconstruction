"use strict";
function experiment(core,pilot,N=30){
 const unit=(code,status="fresh")=>({code,status});
 function attack(a,b,context={}){let sum=0,hits=0,doubles=0,allOut=0;for(let i=1;i<=6;i++)for(let j=1;j<=6;j++){let r=core.attackResult(unit(a),unit(b),i+j,{lead:true,...context});sum+=r.hits;hits+=r.hits>0;doubles+=r.hits===2;allOut+=r.allOut}return {expectedHits:sum/36,anyHit:hits/36,twoHits:doubles/36,allOut:allOut/36}}
 let exact=["IEL","AEL","VHI","AHI","AHC","ACH","ALC"].flatMap(a=>["AHI","AHC","ALC","IEL"].map(b=>({a,b,ordinary:attack(a,b),allOut:attack(a,b,{allOut:true}),rough:attack(a,b,{roughTerrain:true}),wet:attack(a,b,{wet:true})})));
 function fixture(code,opponent,terrain,order){
 let units=[];const add=(side,z,cs)=>cs.forEach((code,i)=>units.push({id:`${side}-${z}-${i}`,side,zone:z,code,facing:side===0?2:0}));
 add(0,6,["AHI","AHI","AHI"]);add(0,7,[code,"AHI","AHI","AHI"]);add(0,8,["AHI","AHI","AHC"]);add(0,2,["ALI","AHI"]);
 let enemy=opponent==="infantry"?["AHI","AHI","AHI","AHI"]:["AHC","AHC","AHI","AHI"];
 add(1,11,["AHI","AHI","AHI"]);add(1,12,enemy);add(1,13,["AHI","AHI","AHC"]);add(1,17,["ALI","AHI"]);
 return {name:code+" vs "+opponent,config:{startTurn:2,order,AL:4,terrain:terrain==="rough"?{7:["woods"],12:["hill"]}:{},units,generals:[]}}
 }
 let comparisons=[];
 for(let spec of [{label:"Mûmak IEL vs equal-FV veteran infantry",test:"IEL",base:"VHI"},{label:"African elephant vs equal-FV average infantry",test:"AEL",base:"AHI"},{label:"Khand chariot vs equal-FV heavy cavalry",test:"ACH",base:"AHC"}]){
 for(let opponent of ["infantry","mounted"])for(let terrain of ["clear","rough"]){
 let cases=[];for(let code of [spec.base,spec.test]){let rs=[];for(let order of [[0,1],[1,0]])for(let seed=1;seed<=N;seed++){try{
 let r=pilot.play(fixture(code,opponent,terrain,order),Math.imul(seed,2654435761)>>>0,"aggressive",{advance:false}),special=r.outcome.sides[0].exposure.find(e=>e.id==="0-7-0");
 rs.push({order,seed,field:r.outcome.fieldPossession,special,shattered:r.outcome.sides.map(s=>s.states.shattered.length),hits:r.outcome.sides.map(s=>s.exposure.reduce((n,e)=>n+e.hitsReceived-e.hitsNegated,0)),initialFV:r.initialFV});
 }catch(e){rs.push({order,seed,error:String(e)})}}
 let good=rs.filter(r=>!r.error),n=good.length,mean=fn=>n?good.reduce((a,r)=>a+fn(r),0)/n:null;
 cases.push({code,N:n,errors:rs.filter(r=>r.error),initialFV:good[0]?.initialFV,field:[0,1,null].map(k=>good.filter(r=>r.field===k).length),meanShattered:[0,1].map(i=>mean(r=>r.shattered[i])),meanHitsReceived:[0,1].map(i=>mean(r=>r.hits[i])),specialMeanAttacks:mean(r=>r.special.attacks),specialShattered:good.filter(r=>r.special.status==="shattered").length,byOrder:[[0,1],[1,0]].map(order=>({order,field:[0,1,null].map(k=>good.filter(r=>r.order[0]===order[0]&&r.field===k).length)})),runs:rs});
 }
 if(JSON.stringify(cases[0].initialFV)!==JSON.stringify(cases[1].initialFV))throw Error("not equal FV");comparisons.push({...spec,opponent,terrain,cases});
 }}
 return {status:"Controlled native analogue tests only, artificial scenario, equal FV replacement not reinforcement. Aggressive greedy pilot, no generals, same seeds and both initiative orders. No fantasy modifiers, real deployments or casualty predictions.",NPerOrder:N,exact,comparisons}
}
if(require.main===module){let n=Number(process.argv[2]??20);if(!Number.isInteger(n)||n<1)throw Error("positive integer sample count required");process.stdout.write(JSON.stringify(experiment(require("./native_core.cjs"),require("./historical_pilot.cjs"),n),null,2)+"\n");}
module.exports=experiment;
