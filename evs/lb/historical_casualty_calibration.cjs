"use strict";
function model(){
 const S=["fresh","spent","withdrawn","routed","shattered"];
 const check=(v,m)=>{if(!v)throw Error(m)};
 // Historical dead, not total casualties. Scope mismatches explicitly retained.
 function observation(d,side){let runs=d.runs.filter(r=>!r.error&&r.field===d.winner);check(runs.length>0,"no matching historical winner");let total=d.nominalPeople[side];let shares=Object.fromEntries(S.map(k=>[k,runs.reduce((s,r)=>s+r.counts[side][k],0)/(total*runs.length)]));return {scenario:d.scenario,side,winner:side===d.winner,N:runs.length,shares,modelPeople:total,observedDeaths:d.dead[side],observedRateModel:d.dead[side]/total,observedRateReference:d.dead[side]/d.referencePeople[side],denominatorScope:d.denominatorScope[side]}}
 function pred(shares,rates){return S.reduce((s,k)=>s+shares[k]*rates[k],0)}
 function fit(obs,{reference=false,exclude=null,ratio=10}={}){
 let rows=obs.filter(x=>["Delium","Nemea"].includes(x.scenario)&&x.scenario!==exclude),best=null,near=[];
 // Grid range and weak regularization are judgments, not historically measured unit rates.
 // Prior centers and scales deliberately broad; constrain shattered/spent fatality ratio as
 // a working approximation to Sabin's statement about all casualties (not fatalities alone).
 const centers={spent:.015,withdrawn:.005,routed:.10,shattered:.25},scale={spent:.015,withdrawn:.01,routed:.10,shattered:.20};
 const target=x=>reference?x.observedRateReference:x.observedRateModel;
 for(let i=1;i<=6;i++)for(let j=0;j<=4;j++)for(let k=4;k<=24;k+=2)for(let l=10;l<=50;l+=2){let rates={fresh:0,spent:i*.005,withdrawn:j*.0025,routed:k*.01,shattered:l*.01};if(rates.withdrawn>rates.spent||rates.routed<rates.spent||rates.shattered<rates.routed||rates.shattered+1e-10<ratio*rates.spent)continue;
 let mse=rows.reduce((s,r)=>s+((pred(r.shares,rates)-target(r))/.03)**2,0)/rows.length;
 let prior=Object.keys(centers).reduce((s,k)=>s+((rates[k]-centers[k])/scale[k])**2,0)*.06;
 let score=mse+prior;if(!best||score<best.score)best={rates,score,mse,prior};near.push({rates,score})}
 const acceptable=near.filter(x=>x.score<=best.score+.15);
 return{...best,nearFitGridCount:acceptable.length,nearFitRange:Object.fromEntries(S.map(k=>[k,[Math.min(...acceptable.map(x=>x.rates[k])),Math.max(...acceptable.map(x=>x.rates[k]))]])),excluded:exclude,reference,ratio,predictions:obs.map(r=>({scenario:r.scenario,side:r.side,observedRate:target(r),predictedRate:pred(r.shares,best.rates),predictedDeaths:pred(r.shares,best.rates)*r.modelPeople}))}
 }
 function policy(rates,{pursuit=1,woundPerFatal,missingPerFatal}={}){
 check(Number.isFinite(pursuit)&&pursuit>=0&&pursuit<=3,"pursuit outside tested range");check(Number.isFinite(woundPerFatal)&&woundPerFatal>=0&&Number.isFinite(missingPerFatal)&&missingPerFatal>=0,"bad assumptions");
 // Pursuit multiplies only routed/shattered fatality and missing burden. A fresh retreat
 // is not a rout. Wounds reflect baseline exposure, not extra pursuit; no empirically fitted split.
 return Object.fromEntries(S.map(k=>{let base=rates[k],exposed=["routed","shattered"].includes(k),dead=base*(exposed?pursuit:1),wounds=base*woundPerFatal,missing=exposed?dead*missingPerFatal:0;check(dead+wounds+missing<=1+1e-10,"casualty assumptions exceed unit");return[k,[dead,wounds,missing]]}))
 }
 function analyse(data){let obs=data.cases.flatMap(d=>[0,1].map(i=>observation(d,i)));let full=fit(obs),ref=fit(obs,{reference:true}),loo=["Delium","Nemea"].map(exclude=>fit(obs,{exclude})),relaxed=fit(obs,{ratio:0});
 let sensitivity=obs.map(r=>{let base=full.rates;return {scenario:r.scenario,side:r.side,pursuit:[.5,1,1.5,2].map(p=>({p,rate:pred(r.shares,Object.fromEntries(S.map(k=>[k,base[k]*(["routed","shattered"].includes(k)?p:1)])))}))}});
 return {observations:obs,fit:full,referenceDenominatorSensitivity:ref,leaveOneBattleOut:loo,withoutRatioConstraint:relaxed,pursuitSensitivity:sensitivity,oldPolicyComparison:obs.map(r=>({scenario:r.scenario,side:r.side,oldMediumFatalityRate:pred(r.shares,{fresh:0,spent:.02,withdrawn:.005,routed:.08,shattered:.18})})),notes:["Marathon, First Mantinea and Second Coronea held entirely out of fitting. Marathon is out-of-domain with asymmetric fatalities, denominator uncertain; Coronea is an atypical low-loss battle.","Two battles/four rows do not identify status-specific rates; grid ranges, prior and fatality-ratio constraint are subjective. Near-fit grid is sensitivity, not confidence interval.","Reference denominators sensitivity changes target rates but simulator denominators remain nominal whole armies; neither is exact exposure matching.","The historical observations are deaths, not permanent disability, wounded or missing. Policy first component is historical fatality proxy only; do not relabel disability estimates as observed.","Pursuit is external scenario input, not inferred from victor or cavalry count. No automatic pursuit penalty on uncommitted reserves. Terminal-state model cannot measure combat exposure or distinguish exhaustion from injury."]}}
 return {observation,fit,analyse,policy,pred}
}
const modelApi=model();
if(require.main===module)process.stdout.write(JSON.stringify(modelApi.analyse(require("../reference/v47h_lb_historical_casualty_samples.json")),null,2)+"\n");
module.exports=modelApi;
