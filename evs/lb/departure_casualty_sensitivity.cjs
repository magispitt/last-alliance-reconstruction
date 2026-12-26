"use strict";
function causeSensitivity(diagnostics){
 // These are contrasts, not calibrated rates. Never add to the already total-death fit.
 const rates=diagnostics.rates,alternatives={baseline:{},voluntaryExitOnly:{voluntaryRouted:rates.spent+rates.withdrawn},exhaustionOnly:{allOutOnlySpent:rates.withdrawn},combined:{voluntaryRouted:rates.spent+rates.withdrawn,allOutOnlySpent:rates.withdrawn,blockedDeployment:0}};
 let cases=diagnostics.results.map(c=>{
 let historicalWinner=c.name==="Cynoscephalae"?0:1;
 let matching=c.runs.filter(r=>!r.error&&r.field===historicalWinner);
 let predictions=Object.entries(alternatives).map(([label,alt])=>({label,expectedDeaths:[0,1].map(side=>matching.length?matching.reduce((n,r)=>{let s=r.sides[side],d=s.fatalityProxy;
 if(alt.voluntaryRouted!==undefined)d+=s.exposure.voluntaryRouted*(alt.voluntaryRouted-rates.routed);
 if(alt.allOutOnlySpent!==undefined)d+=s.exposure.allOutOnlySpent*(alt.allOutOnlySpent-rates.spent);
 if(alt.blockedDeployment!==undefined)d+=(s.departure["deployment-blocked"]??0)*(alt.blockedDeployment-rates.withdrawn);
 if(d<0||d>c.summary.nominal[side])throw Error("invalid revised death estimate");return n+d},0)/matching.length:null)}));
 return {label:c.label,matching:matching.length,predictions}
 });
 return {status:"Illustrative conditional alternatives, no refit, no historically calibrated replacement rates; default remains v47h research candidate, no pursuit surcharge",rates,alternatives,cases,notes:["Voluntary spent exit treated as spent plus fresh withdrawal rather than panic rout. This 2.5% alternative is arithmetic, not observed retreat risk.","All-out-only spent means no unnegated recorded hit, not absence of injury. 0.5% alternative illustrative.","Deployment-blocked ordinary units assumed not exposed to fighting; offboard losses, captivity and supplies unknown.","Alternatives replace disjoint portions of total fatality estimate, never add pursuit on top of it."]};
}
if(require.main===module)process.stdout.write(JSON.stringify(causeSensitivity(require("../reference/v47j_withdrawal_exposure_diagnostics.json")),null,2)+"\n");
module.exports=causeSensitivity;
