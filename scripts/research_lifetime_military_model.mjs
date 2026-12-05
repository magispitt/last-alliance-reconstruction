// Conditional research model, not historical or gameplay adoption.
// Run: node scripts/research_lifetime_military_model.mjs --self-test
// Run: node scripts/research_lifetime_military_model.mjs [optional-overrides.json]
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
export function calculate(input,options={}){
 const p=input.institutions.parameters,egypt=input.terrain.egypt;
 const presets=["Minimal","Central","Maximal"],good=["Gondor","Arnor","Lindon","Imladris","Greenwood","Lorinand","Khazad-dum"],evil=["Mordor","Umbar","Harad","Khand","Rhun"],men=["Gondor","Arnor","Umbar"],elves=["Lindon","Imladris","Greenwood","Lorinand","Khazad-dum"];
 const finite=(v,n)=>{if(typeof v!=="number"||!Number.isFinite(v)||v<0)throw Error(n+" must be finite nonnegative");return v};
 const fraction=(v,n)=>{finite(v,n);if(v>1)throw Error(n+" must be <=1");return v};
 const optional=(v,n)=>v===undefined||v===null?null:finite(v,n);
 const result=[];
 for(const f of input.institutions.rows){
  const key=f.preset+"/"+f.faction,o={...(options.defaults??{}),...(options.rows?.[key]??{})};
  const P=finite(o.population??f.population_proxy,"population"),Q=finite(o.netCereal??f.net_seed_cereal_t_year,"netCereal");
  let training=optional(o.trainedPool,"trainedPool");
  if(o.trainingCohorts!==undefined){
   if(training!==null)throw Error("provide trainedPool or trainingCohorts, not both");
   if(!Array.isArray(o.trainingCohorts))throw Error("trainingCohorts must be array");
   let n=0;training=0;
   for(const c of o.trainingCohorts){
    const count=finite(c.eligibleCount,"eligibleCount"),years=finite(c.eligibleYears,"eligibleYears"),initial=fraction(c.initialTrainingFraction??o.initialTrainingFraction,"initialTrainingFraction"),hazard=finite(c.annualTrainingHazard??o.annualTrainingHazard,"annualTrainingHazard");
    n+=count;training+=count*(1-(1-initial)*Math.exp(-hazard*years));
   }
   if(n>P+1e-8)throw Error("eligible cohorts exceed population");
  }
  const ready=optional(o.readyPool,"readyPool");
  if(ready!==null&&ready>P)throw Error("readyPool > population");
  if(ready!==null&&training!==null&&ready>training+1e-8)throw Error("readyPool exceeds training");
  const readiness=o.readinessFraction===undefined?null:fraction(o.readinessFraction,"readinessFraction");
  if(readiness!==null&&training===null)throw Error("readinessFraction requires training");
  if(readiness!==null&&ready!==null)throw Error("provide readyPool or readinessFraction, not both");
  const available=Math.min(P,training??P,ready??P,readiness===null?P:training*readiness);
  const domestic=optional(o.domesticLand,"domesticLand"),delivered=optional(o.deliveredGrainTonnes,"deliveredGrainTonnes"),days=finite(o.days??365,"days");
  if(!days)throw Error("days >0");if(training!==null&&training>P)throw Error("trainedPool > population");
  let institution=null,land=null,naval=null,pre=null,horse=null,finance=null,method="unassigned",coreExcluded=null;
  const unresolved=["equipment/readiness","complete domestic commitments","political attendance","validated supply routes","lifetime training inputs"];
  if(men.includes(f.faction)){
   method="Byzantine 959";land=P*p.land_personnel/p.byzantine_959_population_reference;naval=P*p.naval_personnel/p.byzantine_959_population_reference;institution=land+naval;
   const budget=fraction(o.budget??p.total_wartime_budget_ASSUMED,"budget"),base=p.routine_expenditure_nomismata/(p.byzantine_959_population_reference*p.annual_income_per_resident_ASSUMED),cost=finite(o.incrementalCost??p.incremental_cost_per_person_ASSUMED,"incrementalCost");
   if(!cost)throw Error("incrementalCost >0");
   finance=Math.max(0,(budget-base)*P/cost);const readyLand=Math.min(land,available);pre=Math.min(readyLand*fraction(o.commitment??p.land_commitment_ASSUMED,"commitment"),finance,Math.max(0,readyLand-(domestic??0)));
  }else if(elves.includes(f.faction)){
   method=f.faction==="Khazad-dum"?"Swiss clan analogy":"Swiss communal analogy";institution=P*p.swiss_register/p.swiss_denominator_OLD_ESTIMATE;land=institution;const readyLand=Math.min(land,available);pre=Math.min(readyLand*fraction(o.commitment??p.swiss_commitment,"commitment"),Math.max(0,readyLand-(domestic??0)));
  }else if(["Khand","Rhun"].includes(f.faction)){
   method="Mixed military households";const coverage=fraction(o.householdCoverage??p.household_coverage_ASSUMED,"coverage"),commit=fraction(o.commitment??p.east_commitment_ASSUMED,"commitment"),settled=fraction(o.settledShare??p.settled,"settledShare");
   const h1=finite(o.settledHouseholdSize??p.settled_household_size_ASSUMED,"settledHouseholdSize"),h2=finite(o.pastoralHouseholdSize??p.pastoral_household_size_ASSUMED,"pastoralHouseholdSize"),k1=finite(o.settledSupport??p.settled_households_per_obligation_CASE,"settledSupport"),k2=finite(o.pastoralSupport??p.pastoral_households_per_obligation_CASE,"pastoralSupport");if(!h1||!h2||!k1||!k2)throw Error("positive household divisors required");
   const settledArmy=P*settled*coverage/h1/k1,pastoralArmy=P*(1-settled)*coverage/h2/k2;
   institution=settledArmy+pastoralArmy;land=institution;const readyLand=Math.min(land,available);pre=Math.min(readyLand*commit,Math.max(0,readyLand-(domestic??0)));
   const mounted=land===0?0:pastoralArmy/land,mounts=finite(o.mountsPerRider??5,"mountsPerRider");if(!mounts)throw Error("mountsPerRider >0");
   const gross=input.evil.horse_reference_counts.map(n=>n/input.evil.mongolia_reference_area_km2*f.area_km2);
   const pool=optional(o.horsePool,"horsePool");let riders=pre*mounted,infantry=pre-riders;horse={intendedRiders:riders,intendedInfantry:infantry,grossHorseTransfers:gross,mountsPerRider:mounts,requiredHorses:riders*mounts,adultClassOnlyCases:gross.map(n=>{const adults=n*.333,cap=Math.min(riders,adults/mounts);return {adultClass:adults,riderCap:cap,expedition:infantry+cap}}),explicitHorsePool:pool};
   if(pool!==null)pre=infantry+Math.min(riders,pool/mounts);
  }else if(f.faction==="Mordor"){
   method="Military establishment sensitivity";institution=o.establishment===undefined?null:finite(o.establishment,"establishment");if(institution!==null&&institution>P)throw Error("establishment > population");land=institution;if(land!==null&&o.commitment!==undefined)pre=Math.min(Math.min(land,available)*fraction(o.commitment,"commitment"),Math.max(0,Math.min(land,available)-(domestic??0)));
   coreExcluded=input.evil.mordor.find(x=>x.preset===f.preset)?.core_cereal_removed_t??null;
   unresolved.push("Orc/non-Orc population composition and replacement","field commitment vs total establishment","core crop production");
  }else if(f.faction==="Harad"){
   method="Egypt 1315 nominal quota sensitivity";institution=o.establishment===undefined?null:finite(o.establishment,"establishment");if(institution!==null&&institution>P)throw Error("establishment > population");land=institution;if(land!==null&&o.commitment!==undefined)pre=Math.min(Math.min(land,available)*fraction(o.commitment,"commitment"),Math.max(0,Math.min(land,available)-(domestic??0)));
   unresolved.push("regional levies and allegiance");
  }
  const institutionPreSupply=pre;
  if(pre!==null){pre=Math.min(pre,P);if(training!==null)pre=Math.min(pre,training);}
  const beforeDelivery=pre;
  const ration=p.transport_grain_t_soldier_year/365,deliveryCap=delivered===null?null:delivered/(ration*days);
  if(pre!==null&&deliveryCap!==null)pre=Math.min(pre,deliveryCap);
  const q=Q-(o.excludeCoreCereal===true?(coreExcluded??0):0);if(q<0)throw Error("negative adjusted cereal");
  const calorieNeed=(P-(pre??0))*p.edible_cereal_t_person_year+(pre??0)*p.edible_cereal_t_soldier_year;
  const food=[.55,.8].map(e=>({conversion:e,balance:q*e-calorieNeed}));
  result.push({preset:f.preset,faction:f.faction,alignment:good.includes(f.faction)?"Good":evil.includes(f.faction)?"Evil":"Independent",method,population:P,netCereal:q,institution,land,naval,finance,institutionPreSupply,preDelivery:beforeDelivery,conditionalExpedition:pre,explicitTrainingPool:training,explicitReadyPool:ready,explicitReadinessFraction:readiness,explicitDomesticLand:domestic,deliveryCap,horse,nominalInstitutionCases:f.faction==="Mordor"?[P/15,P*.1]:f.faction==="Harad"?[...egypt.population_estimates.map(n=>P*egypt.quota/n).sort((a,b)=>a-b),Q/.4*egypt.quota/(egypt.feddans*egypt.ha_per_feddan_later_medieval)]:null,foodDiagnostic:{basis:pre===null?"civilian_only":"conditional_expedition",edibleCerealDemand:calorieNeed,requiredConversion:q===0?null:calorieNeed/q,cases:food},transportGrainDemand:pre===null?null:pre*ration*days,actualDeployment:null,unresolved});
 }
 const aggregates=presets.map(preset=>({preset,alignments:Object.fromEntries(["Good","Evil","Independent"].map(a=>{const rr=result.filter(x=>x.preset===preset&&x.alignment===a);const known=rr.filter(x=>x.conditionalExpedition!==null);return [a,{completeConditionalSum:known.length===rr.length?known.reduce((s,x)=>s+x.conditionalExpedition,0):null,knownConditionalSubtotal:known.reduce((s,x)=>s+x.conditionalExpedition,0),unknownFactions:rr.filter(x=>x.conditionalExpedition===null).map(x=>x.faction),actualDeployment:null}]}))}));
 return {classification:"CONDITIONAL_CASE",scope:"Not a historical deployment or adopted gameplay rule; no assumption that positive food balance is accessible grain. Training/domestic/delivery inputs absent = unresolved, not verified unlimited. Defaults reproduce prior cases. Horse adult-only case is an optional diagnostic, not actual serviceability. No automatic substitution of unmounted cavalry.",rows:result,aggregates};
}
export function selfTest(input){
 const model=calculate(input),assert=(b,m)=>{if(!b)throw Error(m)},eq=(a,b)=>Math.abs(a-b)<1e-6;
 assert(model.rows.length===39,"39 rows");
 for(const x of model.rows){const old=input.institutions.rows.find(f=>f.preset===x.preset&&f.faction===x.faction);assert(old.conditional_expedition_pre_supply===null?x.conditionalExpedition===null:eq(x.conditionalExpedition,old.conditional_expedition_pre_supply),"replay "+x.preset+"/"+x.faction);assert(x.actualDeployment===null,"deployment unknown");}
 for(const a of model.aggregates){assert(eq(a.alignments.Good.completeConditionalSum,input.institutions.aggregate.find(x=>x.preset===a.preset).good_conditional_expedition_pre_supply),"Good total");assert(a.alignments.Evil.completeConditionalSum===null&&a.alignments.Independent.completeConditionalSum===null,"unknown totals");}
 const cases=calculate(input,{rows:{"Central/Khand":{horsePool:0},"Central/Rhun":{horsePool:100000},"Central/Gondor":{deliveredGrainTonnes:1000,days:100,trainedPool:20000},"Central/Mordor":{establishment:233410,commitment:.5,excludeCoreCereal:true},"Central/Harad":{establishment:21000,commitment:.5}}});
 const get=n=>cases.rows.find(x=>x.preset==="Central"&&x.faction===n);
 assert(eq(get("Khand").conditionalExpedition,get("Khand").horse.intendedInfantry),"horse shortage no automatic conversion");
 assert(eq(get("Rhun").conditionalExpedition,get("Rhun").horse.intendedInfantry+20000),"horse pool");
 assert(eq(get("Gondor").conditionalExpedition,10000),"trained institution capped before commitment");
 const delivery=calculate(input,{rows:{"Central/Gondor":{deliveredGrainTonnes:1000,days:100}}}).rows.find(x=>x.preset==="Central"&&x.faction==="Gondor");assert(eq(delivery.conditionalExpedition,1000/(.00085*100)),"delivery cap");
 const cohort=calculate(input,{rows:{"Central/Lindon":{trainingCohorts:[{eligibleCount:12000,eligibleYears:50,initialTrainingFraction:.5,annualTrainingHazard:0}],readinessFraction:.5}}}).rows.find(x=>x.preset==="Central"&&x.faction==="Lindon");assert(eq(cohort.explicitTrainingPool,6000)&&eq(cohort.conditionalExpedition,1000),"lifetime cohort then readiness then commitment");
 assert(eq(get("Mordor").conditionalExpedition,116705)&&eq(get("Mordor").netCereal,815290.8),"explicit commitment/core");
 assert(eq(get("Harad").conditionalExpedition,10500),"explicit Harad");
 let rejected=false;try{calculate(input,{rows:{"Central/Gondor":{commitment:1.2}}})}catch(e){rejected=true}assert(rejected,"invalid commitment");
 rejected=false;try{calculate(input,{rows:{"Central/Lindon":{trainingCohorts:[{eligibleCount:12000,eligibleYears:50}]}}})}catch(e){rejected=true}assert(rejected,"unspecified training rates rejected");
 return {result:"PASS",replayRows:39,aggregateCases:3,explicitConstraintCases:7,invalidInputRejected:true};
}
const paths={
  "institutions": "research/proposals/SA3429_lifetime_institutions_demographic_audit_20261204.json",
  "evil": "research/proposals/SA3429_evil_mobilisation_supply_20261205.json",
  "terrain": "research/proposals/SA3429_terrain_crop_harad_20261205.json"
};
function load(){return Object.fromEntries(Object.entries(paths).map(([k,p])=>[k,JSON.parse(readFileSync(new URL('../'+p,import.meta.url),'utf8'))]));}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){const input=load();const arg=process.argv[2];console.log(JSON.stringify(arg==='--self-test'?selfTest(input):calculate(input,arg?JSON.parse(readFileSync(arg,'utf8')):{}),null,2));}
