"use strict";
function trials(native,experimental,N=20,{includePaid=true}={}){
 const assert=(b,m)=>{if(!b)throw Error(m)};
 const variants=[{id:"baseline"},{id:"independent"},{id:"full-2",fraction:1,charges:2},{id:"full-4",fraction:1,charges:4},{id:"full-8",fraction:1,charges:8},{id:"half-4",fraction:.5,charges:4},{id:"fifth-4",fraction:.2,charges:4},{id:"full-paid-4",fraction:1,charges:4,cost:1}].filter(v=>includePaid||!v.cost);
 function fixture(kind,opponent,variant,order,seed){
  let units=[];function add(side,z,cs){cs.forEach((code,i)=>units.push({id:`${side}-${z}-${i}`,side,zone:z,code,facing:side===0?2:0}))}
  // Fixed host is ordinary heavy infantry. Beasts can support infantry skirmishing
  // here or form an independent ALC counter. Independent counter is extra, not a replacement.
  add(0,6,["AHI","AHI","AHI"]);add(0,7,["AHI","AHI","AHI"]);add(0,8,["AHI","AHI","AHC"]);add(0,2,["ALI","AHI","AHI"]);
  add(1,11,["AHI","AHI","AHI"]);add(1,12,opponent==="infantry"?["AHI","AHI","AHI"]:["AHC","AHC","AHI"]);add(1,13,["AHI","AHI","AHC"]);add(1,17,["ALI","AHI","AHI"]);
  let perM=kind==="giant"?50:250,M=4,nominal=perM*M;
  if(variant.id==="independent")units.push({id:"special-unit",side:0,zone:7,code:kind==="giant"?"AHI":"ALC",facing:2});
  let experimentalSupport=variant.fraction?[{id:"test-"+kind,host:"0-7-0",kind,M,perM,quantity:Math.round(nominal*variant.fraction),chargesPerEquivalent:variant.charges,commandCost:variant.cost??0}]:[];
  return {name:kind+" "+opponent+" "+variant.id,config:{startTurn:2,order,AL:4,terrain:{},units,generals:[],experimentalSupport,supportSeed:(seed^0x9e3779b9)>>>0}}
 }
 let results=[];
 for(let kind of ["giant","beast"])for(let opponent of ["infantry","mounted"]){
  let cases=[];
  for(let variant of variants){let runs=[];
   for(let order of [[0,1],[1,0]])for(let i=1;i<=N;i++){
    let seed=Math.imul(i,2654435761)>>>0,fx=fixture(kind,opponent,variant,order,seed);
    try{let r=experimental.play(fx,seed,"aggressive"),support=r.experimentalSupport[0]??null;
     assert(!support||support.used<=support.budget&&support.used+support.remaining===support.budget,"support accounting");
     assert(!support||new Set(support.events.map(e=>e.serial+":"+e.zone)).size===support.events.length,"support cap");
     if(variant.id==="baseline"){let n=native.play(fx,seed,"aggressive");assert(JSON.stringify(n.outcome)===JSON.stringify(r.outcome)&&JSON.stringify(n.trace)===JSON.stringify(r.trace)&&JSON.stringify(n.score)===JSON.stringify(r.score),"empty experiment changed native result")}
     let host=r.outcome.sides[0].exposure.find(x=>x.id==="0-7-0"),special=r.outcome.sides[0].exposure.find(x=>x.id==="special-unit");
     runs.push({order,seed:i,field:r.outcome.fieldPossession,initialFV:r.initialFV,hits:r.outcome.sides.map(s=>s.exposure.reduce((n,e)=>n+e.hitsReceived-e.hitsNegated,0)),shattered:r.outcome.sides.map(s=>s.states.shattered.length),hostStatus:host.status,hostAttacks:host.attacks,independentStatus:special?.status??null,independentAttacks:special?.attacks??null,supportBudget:support?.budget??0,supportUsed:support?.used??0,events:support?.events??[]});
    }catch(e){runs.push({order,seed:i,error:String(e)})}
   }
   let good=runs.filter(r=>!r.error),mean=fn=>good.length?good.reduce((n,r)=>n+fn(r),0)/good.length:null;
   cases.push({variant,N:good.length,errors:runs.filter(r=>r.error),initialFV:good[0]?.initialFV,field:[0,1,null].map(k=>good.filter(r=>r.field===k).length),meanHits:[0,1].map(i=>mean(r=>r.hits[i])),meanShattered:[0,1].map(i=>mean(r=>r.shattered[i])),meanHostAttacks:mean(r=>r.hostAttacks),meanIndependentAttacks:mean(r=>r.independentAttacks??0),meanBudget:mean(r=>r.supportBudget),meanUsed:mean(r=>r.supportUsed),anySupport:good.filter(r=>r.supportUsed>0).length,runs});
  }
  let base=cases[0];for(let c of cases.slice(1)){let pairs=base.runs.flatMap(b=>{let a=c.runs.find(r=>r.seed===b.seed&&r.order[0]===b.order[0]);return !b.error&&a&&!a.error?[[b,a]]:[]});let points=r=>r.field===0?1:r.field===1?-1:0;c.paired={better:pairs.filter(([b,a])=>points(a)>points(b)).length,worse:pairs.filter(([b,a])=>points(a)<points(b)).length,same:pairs.filter(([b,a])=>points(a)===points(b)).length,enemyHitChange:pairs.reduce((n,[b,a])=>n+a.hits[1]-b.hits[1],0)/pairs.length}}
  results.push({kind,opponent,cases})
 }
 return {status:"Artificial controlled experiments, not historical or lore calibration. Independent nominal creature counter adds FV and break weight; attachments add neither. No real stock mobilization; quantity assumptions provisional. Same dice seeds and both orders; separate seed for fractional support budgets. Conditional local lead bonus only; no terror, movement or casualty effects.",NPerOrder:N,results}
}
if(require.main===module){let n=Number(process.argv[2]??20);if(!Number.isInteger(n)||n<1)throw Error("positive integer sample required");let native=require("./historical_pilot.cjs"),exp=native.withGame(require("./native_game.cjs").withExperiment(require("./experimental_support.cjs")));process.stdout.write(JSON.stringify(trials(native,exp,n),null,2)+"\n");}
module.exports=trials;
