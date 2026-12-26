"use strict";
function auditTrials(pilot,fixtures,old,N=20){
 let results=[];for(let f of fixtures)for(let policy of ["cautious","aggressive"]){let runs=[];for(let i=1;i<=N;i++)try{let r=pilot.play(f,Math.imul(i,2654435761)>>>0,policy,f.name==="Cynoscephalae"?{reinforce:true}:{});runs.push({seed:i,field:r.outcome.fieldPossession,initialFV:r.initialFV,states:r.outcome.sides.map(s=>Object.fromEntries(Object.entries(s.states).map(([k,v])=>[k,v.length])))})}catch(e){runs.push({seed:i,error:String(e)})}
 let previous=old.cases.find(d=>d.scenario===f.name)?.runs.filter(r=>r.policy===policy&&r.seed<=N)??[];
 let valid=runs.filter(r=>!r.error),field=[0,1,null].map(k=>valid.filter(r=>r.field===k).length),baseline=[0,1,null].map(k=>previous.filter(r=>!r.error&&r.field===k).length);
 results.push({scenario:f.name,policy,initialFV:valid[0]?.initialFV,field,previous:previous.length?baseline:null,changedOutcome:previous.length?valid.filter(r=>previous.some(p=>p.seed===r.seed&&p.field!==r.field)).length:null,errors:runs.filter(r=>r.error),runs})
 }
 return {status:"Post-audit diagnostics only, not historical validation or casualty calibration. Earlier saved outputs refer to pre-audit source.",N,results}
}
if(require.main===module){const n=Number(process.argv[2]??20);if(!Number.isInteger(n)||n<1)throw Error("positive integer sample size required");process.stdout.write(JSON.stringify(auditTrials(require("./historical_pilot.cjs"),[...require("./historical_fixtures.cjs"),...require("./historical_holdouts.cjs"),...require("./historical_mixed_arms.cjs")],require("../reference/v47h_lb_historical_casualty_samples.json"),n),null,2)+"\n");}
module.exports=auditTrials;
