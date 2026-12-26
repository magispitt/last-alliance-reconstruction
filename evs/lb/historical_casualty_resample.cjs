"use strict";
function resample(pilot,fixtures,input,N=40){
 const nominal=(c,M)=>M*(["HC","LC","CA"].includes(c.slice(1))?({V:125,A:250,L:500}[c[0]]):({V:250,A:500,L:1000}[c[0]]));
 let cases=input.cases.map(meta=>{let f=fixtures.find(f=>f.name===meta.scenario);if(!f)throw Error("missing scenario "+meta.scenario);
 let index=Object.fromEntries(f.config.units.map(u=>[u.id,nominal(u.code,f.M)])),n=[0,1].map(i=>f.config.units.filter(u=>u.side===i).reduce((a,u)=>a+index[u.id],0)),runs=[];
 for(let policy of ["cautious","aggressive"])for(let i=1;i<=N;i++){try{let r=pilot.play(f,Math.imul(i,2654435761)>>>0,policy),counts=r.outcome.sides.map(s=>Object.fromEntries(Object.entries(s.states).map(([k,ids])=>[k,ids.reduce((a,id)=>a+index[id],0)])));if(counts.some((c,k)=>Object.values(c).reduce((a,b)=>a+b,0)!==n[k]))throw Error("population mismatch");runs.push({policy,seed:i,field:r.outcome.fieldPossession,counts})}catch(e){runs.push({policy,seed:i,error:String(e)})}}
 return {...meta,nominalPeople:n,runs}});
 return {...input,seedFormula:`Math.imul(i,2654435761)>>>0, i 1..${N} per policy`,cases}
}
if(require.main===module){let n=Number(process.argv[2]??40);if(!Number.isInteger(n)||n<1)throw Error("positive integer sample count required");process.stdout.write(JSON.stringify(resample(require("./historical_pilot.cjs"),[...require("./historical_fixtures.cjs"),...require("./historical_holdouts.cjs")],require("../reference/v47h_lb_historical_casualty_samples.json"),n),null,2)+"\n");}
module.exports=resample;
