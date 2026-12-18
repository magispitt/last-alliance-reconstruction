"use strict";
function analyse(sample,tactical,cal){
 let states=["fresh","spent","withdrawn","routed","shattered"];let base=cal.analyse(sample),obs=base.observations,rates=base.fit.rates;
 let advance={cases:sample.cases.map(d=>({...d,runs:tactical.results.filter(r=>r.scenario===d.scenario).flatMap(r=>r.runs)}))};
 let groups=[["original pooled",sample],["original cautious",{cases:sample.cases.map(d=>({...d,runs:d.runs.filter(r=>r.policy==="cautious")}))}],["original aggressive",{cases:sample.cases.map(d=>({...d,runs:d.runs.filter(r=>r.policy==="aggressive")}))}],["advance pooled",advance],["advance cautious",{cases:advance.cases.map(d=>({...d,runs:d.runs.filter(r=>r.policy==="cautious")}))}],["advance aggressive",{cases:advance.cases.map(d=>({...d,runs:d.runs.filter(r=>r.policy==="aggressive")}))}]];
 const fits=groups.map(([label,data])=>{let o=data.cases.flatMap(d=>[0,1].map(i=>cal.observation(d,i)));let fit=cal.fit(o);return{label,rates:fit.rates,score:fit.score,matchingRuns:o.map(r=>[r.scenario,r.side,r.N]),fixed:o.map(r=>({scenario:r.scenario,side:r.side,observed:r.observedRateModel,predicted:cal.pred(r.shares,rates)})),refit:fit.predictions}});
 let grid=[];
 // Duplicate original training score grid deliberately for audit; keep same training-only threshold.
 let train=obs.filter(x=>["Delium","Nemea"].includes(x.scenario));let centers={spent:.015,withdrawn:.005,routed:.10,shattered:.25},scale={spent:.015,withdrawn:.01,routed:.10,shattered:.20};
 for(let i=1;i<=6;i++)for(let j=0;j<=4;j++)for(let k=4;k<=24;k+=2)for(let l=10;l<=50;l+=2){let r={fresh:0,spent:i*.005,withdrawn:j*.0025,routed:k*.01,shattered:l*.01};if(r.withdrawn>r.spent||r.routed<r.spent||r.shattered<r.routed||r.shattered+1e-10<10*r.spent)continue;let mse=train.reduce((s,o)=>s+((cal.pred(o.shares,r)-o.observedRateModel)/.03)**2,0)/train.length;let prior=Object.keys(centers).reduce((s,k)=>s+((r[k]-centers[k])/scale[k])**2,0)*.06;if(mse+prior<=base.fit.score+.15)grid.push(r)}
 if(grid.length!==base.fit.nearFitGridCount)throw Error("grid mismatch");
 let ranges=obs.map(o=>{let vals=grid.map(r=>cal.pred(o.shares,r)),lo=Math.min(...vals),hi=Math.max(...vals);return{scenario:o.scenario,side:o.side,observed:o.observedRateModel,fixed:cal.pred(o.shares,rates),nearTrainingFitRange:[lo,hi],inside:o.observedRateModel>=lo&&o.observedRateModel<=hi}});
 return{status:"Diagnostic uncertainty decomposition, not causal identification. Fixed fit separates some tactical changes; refits show model dependence; ranges only over prior grid, not statistical intervals.",fixedRates:rates,fits,nearTrainingFitGridCount:grid.length,ranges}
}
if(require.main===module)process.stdout.write(JSON.stringify(analyse(require("../reference/v47h_lb_historical_casualty_samples.json"),require("../reference/v47i_tactical_casualty_sensitivity.json"),require("./historical_casualty_calibration.cjs")),null,2)+"\n");
module.exports=analyse;
