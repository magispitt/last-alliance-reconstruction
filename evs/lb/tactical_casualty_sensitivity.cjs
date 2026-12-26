"use strict";
function experiment(pilot,fixtures,data,cal,N=40){
 const states=["fresh","spent","withdrawn","routed","shattered"],rates=cal.analyse(data).fit.rates;
 const nominal=(c,M)=>M*(["HC","LC","CA"].includes(c.slice(1))?({V:125,A:250,L:500}[c[0]]):({V:250,A:500,L:1000}[c[0]]));
 let all=[];
 for(let d of data.cases){let f=fixtures.find(f=>f.name===d.scenario),idx=Object.fromEntries(f.config.units.map(u=>[u.id,nominal(u.code,f.M)]));
 for(let policy of ["cautious","aggressive"]){let baseline=d.runs.filter(r=>r.policy===policy&&r.seed<=N),runs=[];
 for(let i=1;i<=N;i++){try{let r=pilot.play(f,Math.imul(i,2654435761)>>>0,policy,{advance:true});let counts=r.outcome.sides.map(s=>Object.fromEntries(states.map(k=>[k,s.states[k].reduce((n,id)=>n+idx[id],0)])));if(counts.some((c,i)=>Object.values(c).reduce((a,b)=>a+b,0)!==d.nominalPeople[i]))throw Error("population not conserved");runs.push({seed:i,policy,field:r.outcome.fieldPossession,counts,departures:r.outcome.sides.map(s=>{let g={};for(let u of s.departures){let k=u.cause;g[k]=(g[k]??0)+idx[u.id]}return g})})}catch(e){runs.push({seed:i,policy,error:String(e)})}}
 const stats=rs=>{let valid=rs.filter(r=>!r.error),matching=valid.filter(r=>r.field===d.winner);return{N:rs.length,errors:rs.filter(r=>r.error),field:[0,1,null].map(k=>valid.filter(r=>r.field===k).length),matching:matching.length,conditionalFatality:matching.length?[0,1].map(side=>{let vals=matching.map(r=>states.reduce((n,k)=>n+r.counts[side][k]*rates[k],0)/d.nominalPeople[side]);return {mean:vals.reduce((a,b)=>a+b,0)/vals.length,min:Math.min(...vals),max:Math.max(...vals)}}):null}};
 let B=stats(baseline),A=stats(runs);let paired=baseline.filter(b=>!b.error&&b.field===d.winner&&runs.find(a=>a.seed===b.seed&&!a.error&&a.field===d.winner));let matched=paired.length?[0,1].map(side=>paired.reduce((n,b)=>{let a=runs.find(x=>x.seed===b.seed);return n+states.reduce((n,k)=>n+(a.counts[side][k]-b.counts[side][k])*rates[k],0)/d.nominalPeople[side]},0)/paired.length):null;
 all.push({scenario:d.scenario,policy,observedRate:d.dead.map((n,i)=>n/d.nominalPeople[i]),baseline:B,advance:A,pairedHistoricalWinnerN:paired.length,pairedFatalityRateChange:matched,runs});
 }}
 return {status:"Diagnostic tactical sensitivity, unchanged historical candidate fatality rates; no refit. Matching subsets can differ; paired subset also reported. No actual campaign outcomes.",rates,results:all}
}
if(require.main===module)process.stdout.write(JSON.stringify(experiment(require("./historical_pilot.cjs"),[...require("./historical_fixtures.cjs"),...require("./historical_holdouts.cjs")],require("../reference/v47h_lb_historical_casualty_samples.json"),require("./historical_casualty_calibration.cjs"),40),null,2)+"\n");
module.exports=experiment;
