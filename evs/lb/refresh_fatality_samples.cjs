"use strict";
// Refresh the earlier conditional historical fatality model against v50a tactical behavior.
function sample(A,K,fixtures,old,style,n=16){
 const cases=old.cases.map(({runs:previous,...c})=>{let f=fixtures.find(x=>x.name===c.scenario);if(!f)throw Error("missing fixture "+c.scenario);
  let nominalPeople=[0,1].map(side=>f.config.units.filter(u=>u.side===side).reduce((n,u)=>n+K.nominal(u.code,f.M),0));
  if(nominalPeople.join()!==c.nominalPeople.join())throw Error("nominal denominator changed "+f.name+" "+nominalPeople+" vs "+c.nominalPeople);
  let runs=[];for(let i=1;i<=n;i++){let seed=Math.imul(i,2654435761)>>>0;try{let x=A.play(f,seed,{style}),counts=[0,1].map(side=>Object.fromEntries(["fresh","spent","withdrawn","routed","shattered"].map(k=>[k,x.state.units.filter(u=>u.side===side&&u.status===k).reduce((n,u)=>n+K.nominal(u.code,f.M),0)])));
   if(counts.some((r,i)=>Object.values(r).reduce((n,v)=>n+v,0)!==nominalPeople[i]))throw Error("terminal population mismatch");
   runs.push({policy:style,seed:i,rngSeed:seed,field:x.outcome.fieldPossession,counts});
  }catch(e){runs.push({policy:style,seed:i,error:String(e)})}}
  return {...c,nominalPeople,runs};
 });
 return {status:"New policy-conditioned fatality diagnostics; observations reused from v47h, not newly source-audited.",style,seedFormula:"Math.imul(i,2654435761)>>>0",cases};
}
module.exports=sample;
if(require.main===module){let d=sample(require("./tactical_ai.cjs"),require("./campaign_commitment.cjs"),[...require("./historical_fixtures.cjs"),...require("./historical_holdouts.cjs")],require("../reference/v47h_lb_historical_casualty_samples.json"),process.argv[2]??"balanced",Number(process.argv[3]??16));let result={data:d,analysis:require("./historical_casualty_calibration.cjs").analyse(d)};process.stdout.write(JSON.stringify(result,null,2)+"\n");}
