"use strict";
function muster(availability){
 const assert=(v,m)=>{if(!v)throw Error(m)},integer=x=>Number.isSafeInteger(x)&&x>=0,clone=x=>JSON.parse(JSON.stringify(x));
 // A reported aggregate is not a counter-level claim. Keep scope and source visible.
 // Each supplied count is disjoint; unspecified people are unassessed, not assumed fit.
 function fromReports(rows,{battleId,day,basis,source}={}){
  assert(["historical-reported","campaign-adjudicated","research-estimate"].includes(basis),"explicit assessment basis required");
  assert(typeof source==="string"&&source.trim(),"source or adjudication rationale required");
  assert(Array.isArray(rows)&&rows.length>0,"reports required");
  let seen=new Set(),cohorts=rows.map((r,i)=>{
   assert(typeof r.id==="string"&&r.id&&!seen.has(r.id),"duplicate/missing cohort");seen.add(r.id);
   assert([0,1].includes(r.side)&&integer(r.input)&&typeof r.faction==="string"&&typeof r.profile==="string","invalid cohort");
   assert(r.counts&&typeof r.counts==="object"&&Object.entries(r.counts).every(([k,v])=>availability.statuses.includes(k)&&k!=="unassessed"&&integer(v)),"invalid reported counts");
   const counts=Object.fromEntries(availability.statuses.map(k=>[k,r.counts[k]??0])),known=Object.values(counts).reduce((a,b)=>a+b,0);
   assert(known<=r.input,"reported categories overlap or exceed strength");counts.unassessed=r.input-known;
   return {id:battleId+":"+r.id,faction:r.faction,side:r.side,counter:r.counter??null,profile:r.profile,terminalStatus:r.terminalStatus??null,input:r.input,counts,reportedCategories:Object.keys(r.counts),source:r.source??source};
  });
  let ledger={schema:"EVS availability research v1",battleId,day,deathBasis:basis,assessmentSource:source,cohorts,events:[],excludedPackages:[],reserves:[]};availability.validate(ledger);return ledger
 }
 // Advance the accounting date without healing or releasing anyone.
 function passageOfTime(ledger,day){
  availability.validate(ledger);assert(integer(day)&&day>=ledger.day,"invalid date");
  let next=clone(ledger);next.day=day;availability.validate(next);return next
 }
 // The same batch can assess many cohorts; no inferred counts or rates.
 function musterReport(ledger,{eventId,day,reason,assessments}){
  assert(Array.isArray(assessments)&&assessments.length,"muster assessments required");
  let moves=[];
  for(let r of assessments){assert(r.counts&&Object.keys(r.counts).length,"counts required");
   for(let [to,count] of Object.entries(r.counts)){assert(integer(count),"invalid count");if(count)moves.push({id:r.id,from:r.from??"unassessed",to,count})}
  }
  return availability.apply(ledger,{eventId,day,reason,moves})
 }
 return {fromReports,passageOfTime,musterReport}
}
module.exports=muster(require("./campaign_availability.cjs"));
