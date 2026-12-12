"use strict";
function diagnose(core,pilot,fixtures,mixed,cal,sample,N=20){
 const rates=cal.analyse(sample).fit.rates;
 const states=["fresh","spent","withdrawn","routed","shattered"];
 const n=(u,M)=>u.code.slice(1)==="EL"?null:M*(["HC","LC","CA"].includes(u.code.slice(1))?({V:125,A:250,L:500}[u.code[0]]):({V:250,A:500,L:1000}[u.code[0]]));
 const groups=[{fixture:mixed[0],options:{reinforce:true},label:"mixed-arms reinforcement"},{fixture:mixed[0],options:{reinforce:true,advance:true},label:"mixed-arms reinforcement and advance"}];
 let cor=fixtures.find(f=>f.name==="2nd Coronea");
 groups.push({fixture:cor,options:{},label:"Coronea unchanged"});for(let turn of [4,6,8])groups.push({fixture:cor,options:{withdraw:{side:0,turn}},label:"Coronea exploratory withdrawal turn "+turn});
 let results=[];
 for(let {fixture:f,options,label} of groups){
 let people=Object.fromEntries(f.config.units.map(u=>[u.id,n(u,f.M)])),nominal=[0,1].map(side=>f.config.units.filter(u=>u.side===side).reduce((s,u)=>s+(people[u.id]??0),0));
 let runs=[];for(let policy of ["cautious","aggressive"])for(let seed=1;seed<=N;seed++){try{
 let r=pilot.play(f,Math.imul(seed,2654435761)>>>0,policy,options);
 let sides=r.outcome.sides.map((s,side)=>{
 let counts=Object.fromEntries(states.map(k=>[k,s.states[k].reduce((a,id)=>a+(people[id]??0),0)]));
 if(Object.values(counts).reduce((a,b)=>a+b,0)!==nominal[side])throw Error("population not conserved");
 let departure={};for(let d of s.departures){let k=d.cause;departure[k]=(departure[k]??0)+(people[d.id]??0)}
 let exp={allOutOnlySpent:0,hitSpent:0,otherSpent:0,withdrawnWithoutUnnegatedHit:0,combatShatter:0,voluntaryRouted:0};
 for(let e of s.exposure){let q=people[e.id]??0,unnegated=e.hitsReceived-e.hitsNegated;if(e.status==="spent"){if(unnegated>0)exp.hitSpent+=q;else if(e.allOut>0)exp.allOutOnlySpent+=q;else exp.otherSpent+=q}
 if(["routed","withdrawn"].includes(e.status)&&unnegated===0)exp.withdrawnWithoutUnnegatedHit+=q;if(e.status==="shattered")exp.combatShatter+=q}
 exp.voluntaryRouted=s.departures.filter(d=>d.cause==="voluntary-exit"&&d.status==="routed").reduce((a,d)=>a+(people[d.id]??0),0);
 return {counts,departure,exposure:exp,unmodeledPackageIds:Object.values(s.states).flat().filter(id=>people[id]===null),generals:s.generals,fatalityProxy:states.reduce((a,k)=>a+counts[k]*rates[k],0)}
 });
 runs.push({policy,seed,field:r.outcome.fieldPossession,turns:r.turns,sides})
 }catch(e){runs.push({policy,seed,error:String(e)})}}
 let valid=runs.filter(x=>!x.error),matching=valid.filter(x=>x.field=== (f.name==="Cynoscephalae"?0:1));const mean=(rs,side,fn)=>rs.length?rs.reduce((a,r)=>a+fn(r.sides[side]),0)/rs.length:null;
 let summary={n:valid.length,field:[0,1,null].map(k=>valid.filter(x=>x.field===k).length),matching:matching.length,nominal,conditionalDead:[0,1].map(side=>mean(matching,side,s=>s.fatalityProxy)),allRunDead:[0,1].map(side=>mean(valid,side,s=>s.fatalityProxy)),meanVoluntaryDeparture:[0,1].map(side=>mean(valid,side,s=>s.departure["voluntary-exit"]??0)),meanVoluntaryRouted:[0,1].map(side=>mean(valid,side,s=>s.exposure.voluntaryRouted)),meanAllOutOnlySpent:[0,1].map(side=>mean(valid,side,s=>s.exposure.allOutOnlySpent)),meanHitSpent:[0,1].map(side=>mean(valid,side,s=>s.exposure.hitSpent)),meanFledNoUnnegatedHit:[0,1].map(side=>mean(valid,side,s=>s.exposure.withdrawnWithoutUnnegatedHit))};
 results.push({name:f.name,label,options,summary,runs})
 }
 return {status:"Exploratory tactics and exposure diagnostics only. Fixed v47h rates, no refit, no pursuit/availability estimates. Elephant/escort package excluded from human nominal and predicted casualties. Historical victor conditional subset and all-run stats separate.",rates,N,results}
}
if(require.main===module){const N=Number(process.argv[2]??20);if(!Number.isInteger(N)||N<1)throw Error("positive integer sample size required");process.stdout.write(JSON.stringify(diagnose(require("./native_core.cjs"),require("./historical_pilot.cjs"),[...require("./historical_fixtures.cjs"),...require("./historical_holdouts.cjs")],require("./historical_mixed_arms.cjs"),require("./historical_casualty_calibration.cjs"),require("../reference/v47h_lb_historical_casualty_samples.json"),N),null,2)+"\n");}
module.exports=diagnose;
