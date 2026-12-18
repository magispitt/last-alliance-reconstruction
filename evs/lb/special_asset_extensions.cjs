"use strict";
function extensions(scale){
 const ok=(v,m)=>{if(!v)throw Error(m)},sum=(xs,k)=>xs.reduce((n,r)=>n+r[k],0);
 function escort(ledger,assignedAnimals){
  let far=ledger.factions.find(f=>f.faction==="Far Harad"),animals=far.nativeAssets.filter(r=>r.id==="mum"),total=sum(animals,"quantity");
  ok(Number.isSafeInteger(assignedAnimals)&&assignedAnimals>=0&&assignedAnimals<=total,"invalid escorted animal count");
  let req=50*assignedAnimals,groups=Object.values(far.sourceGroups).filter(g=>g.role==="LI"&&g.quality.A).map(g=>({id:g.id,quantity:g.quality.A,sourceRows:g.sourceRows})),available=sum(groups,"quantity");
  ok(req<=available,"insufficient eligible Average LI");
  let left=req,allocation=[];for(let g of groups){let n=Math.min(left,g.quantity);if(n)allocation.push({profile:g.id,quantity:n});left-=n}ok(left===0,"escort allocation");
  let rows=[1,4,8,12,16,24].map(M=>{
   let base=scale.scale(total,10,M,4),unescorted=scale.scale(total-assignedAnimals,10,M,4),escorted=scale.scale(assignedAnimals,5,M,4);
   let infantryDeduction=req/(500*M)*3;
   return{M,unescorted,escorted,infantryDeduction,netFVChange:escorted.equivalentFV+unescorted.equivalentFV-base.equivalentFV-infantryDeduction,baseElephantFV:base.equivalentFV,combinedElephantFV:escorted.equivalentFV+unescorted.equivalentFV}
  });return{status:"Counterfactual allocation only; no escort assignments established historically or in EVS. Uses existing Average LI instead of new manpower. Fractional estimates only; reallocate all counters jointly for actual engagement.",totalMumak:total,escortedAnimals:assignedAnimals,unescortedAnimals:total-assignedAnimals,crew:total*13,escortRequired:req,availableAverageLI:available,remainingAverageLI:available-req,allocation,rows};
 }
 // Crew and beasts/vehicles require separate reports; no animal or human fates inferred from LB state.
 function packageReadiness(packet,{assets,crew,pairedReady}={}){
  const count=(x,keys,total)=>{ok(x&&Object.keys(x).every(k=>keys.includes(k))&&Object.values(x).every(v=>Number.isSafeInteger(v)&&v>=0),"invalid disposition");let n=Object.values(x).reduce((a,b)=>a+b,0);ok(n<=total,"disposition overcount");return{...Object.fromEntries(keys.map(k=>[k,x[k]??0])),unassessed:total-n}};
  ok(Number.isSafeInteger(packet.assets)&&packet.assets>0&&Number.isSafeInteger(packet.crew)&&packet.crew%packet.assets===0,"invalid packet");
  let per=packet.crew/packet.assets;ok(per>0,"no crew requirement");
  let a=count(assets,["ready","damagedOrInjured","captured","missing","destroyedOrDead"],packet.assets),c=count(crew,["ready","regrouping","wounded","captured","missing","disabled","dead"],packet.crew);
  let maximum=Math.min(a.ready,Math.floor(c.ready/per));
  ok(pairedReady===undefined||Number.isSafeInteger(pairedReady)&&pairedReady>=0&&pairedReady<=maximum,"paired ready exceeds known capacity");
  return{packetId:packet.id,code:packet.code,assets:a,crew:c,crewPerAsset:per,upperBoundFromKnownReady:maximum,pairedReady:pairedReady??null,note:"Paired-ready count requires explicit assessment of complete teams and equipment. Unknown assets/personnel not cleared. Chariot draft animals and tack separately unresolved in EVS; no implied horse availability."}
 }
 // Chariot team sizes are Sabin's alternative historical analogues, not EVS facts.
 function chariotAlternatives(ledger){let k=ledger.factions.find(f=>f.faction==="Khand"),n=sum(k.nativeAssets.filter(x=>x.type==="ACH"),"quantity");return [1,4,8,12,16,24].map(M=>({M,twoHorseAnalogue:scale.scale(n,100,M,3),fourHorseAnalogue:scale.scale(n,50,M,3)}))}
 return{escort,packageReadiness,chariotAlternatives}
}
module.exports=extensions(require("./special_asset_scale.cjs"));
