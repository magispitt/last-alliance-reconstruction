"use strict";
function compare(pilot,fixtures,N=20){
 let results=[];for(let f of fixtures)for(let policy of ["cautious","aggressive"]){
  let cases=[];for(let sequential of [false,true]){let runs=[];for(let i=1;i<=N;i++)try{let r=pilot.play(f,Math.imul(i,2654435761)>>>0,policy,{reinforce:f.name==="Cynoscephalae",sequential});runs.push({seed:i,field:r.outcome.fieldPossession,initialFV:r.initialFV,turns:r.turns,attacks:r.trace.reduce((n,t)=>n+t.attacks,0),hits:r.trace.reduce((n,t)=>n+t.hits,0),states:r.outcome.sides.map(s=>Object.fromEntries(Object.entries(s.states).map(([k,v])=>[k,v.length])))})}catch(e){runs.push({seed:i,error:String(e)})}
  let valid=runs.filter(r=>!r.error);cases.push({sequential,field:[0,1,null].map(k=>valid.filter(r=>r.field===k).length),meanAttacks:valid.reduce((n,r)=>n+r.attacks,0)/valid.length,errors:runs.filter(r=>r.error),runs})}
  results.push({scenario:f.name,policy,cases})
 }return {status:"Same corrected engine, matched seeds, batch vs sequential heuristic; not historical calibration.",N,results}
}
if(require.main===module){let n=Number(process.argv[2]??20);if(!Number.isInteger(n)||n<1)throw Error("positive integer sample size required");process.stdout.write(JSON.stringify(compare(require("./historical_pilot.cjs"),[...require("./historical_fixtures.cjs"),...require("./historical_holdouts.cjs"),...require("./historical_mixed_arms.cjs")],n),null,2)+"\n");}
module.exports=compare;
