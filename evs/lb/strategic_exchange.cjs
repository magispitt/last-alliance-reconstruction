"use strict";
function strategicExchange(commitment,bridge){
 const ok=(b,m)=>{if(!b)throw Error(m)},int=x=>Number.isSafeInteger(x)&&x>=0,clone=x=>JSON.parse(JSON.stringify(x));
 const canon=x=>Array.isArray(x)?x.map(canon):x&&typeof x==="object"?Object.fromEntries(Object.keys(x).sort().map(k=>[k,canon(x[k])])):x;
 const equal=(a,b)=>JSON.stringify(canon(a))===JSON.stringify(canon(b));
 function validateSnapshot(pack,s){
  ok(s.schema==="ME1990-LB-contact-v1"&&s.settingId===pack.settingId&&int(s.year)&&s.year>=pack.startYear&&s.year<=pack.endYear&&int(s.month)&&s.month>=1&&s.month<=6,"wrong setting or date");
  ok(typeof s.battleId==="string"&&s.battleId&&typeof s.destination==="string"&&s.destination&&typeof s.actor==="string"&&s.actor&&s.resolver==="LB","invalid contact");
  ok(Array.isArray(s.units)&&s.units.length&&new Set(s.units.map(u=>u.unitId)).size===s.units.length&&[0,1].every(k=>s.units.some(u=>u.side===k)),"invalid participant set");
  ok(s.units.every(u=>typeof u.unitId==="string"&&u.unitId&&typeof u.bannerId==="string"&&u.bannerId&&typeof u.tile==="string"&&u.tile&&typeof u.faction==="string"&&u.faction&&int(u.sp)&&u.sp>0&&[0,1].includes(u.side)&&(u.side!==1||u.tile===s.destination)),"invalid participant");
  return true
 }
 function monthBounds(pack,snapshot){let c=pack.calendar;ok(c?.classification==="GAMEPLAY_ASSUMPTION"&&int(c.yearDays)&&int(c.monthDays)&&c.monthDays>0&&c.yearDays>=6*c.monthDays,"explicit calendar policy required");let start=(snapshot.year-pack.startYear)*c.yearDays+(snapshot.month-1)*c.monthDays;return [start,start+c.monthDays-1]}
 function reserve(state,pack,snapshot,bindings,{day,reason}){
  validateSnapshot(pack,snapshot);
  let bounds=monthBounds(pack,snapshot);ok(int(day)&&day>=state.day&&day>=bounds[0]&&day<=bounds[1]&&typeof reason==="string"&&reason.trim(),"explicit campaign date within reserved month and provenance");
  ok(Array.isArray(bindings)&&bindings.length===snapshot.units.length&&new Set(bindings.map(b=>b.unitId)).size===bindings.length,"bind every strategic unit exactly once");
  let stocks=new Map(state.stocks.map(r=>[r.id,r])),availability=new Map(pack.factions.map(f=>[f.faction,f])),commitments=new Map(),slices=[];
  for(let u of snapshot.units){let b=bindings.find(b=>b.unitId===u.unitId);
   ok(b&&b.tile===u.tile&&typeof b.locationEvidence==="string"&&b.locationEvidence.trim()&&Array.isArray(b.members)&&b.members.length&&new Set(b.members.map(m=>m.stockId)).size===b.members.length,"explicit co-location and unique membership required");
   for(let m of b.members){let r=stocks.get(m.stockId),f=availability.get(r?.faction);
    ok(r&&r.faction===u.faction&&f&&snapshot.year>=f.earliestYear&&int(m.quantity)&&m.quantity>0,"wrong faction, epoch or unavailable stock");
    ok(f.earliestYear===pack.startYear||b.arrivalConfirmed===true,"dated relief requires actual arrival confirmation");
    let c=commitments.get(r.id);if(!c){c={stockId:r.id,side:u.side,quantity:0,mountReadinessConfirmed:true};commitments.set(r.id,c)}
    ok(c.side===u.side,"same stock on both sides unsupported");c.quantity+=m.quantity;
    if(["HC","LC","CA"].includes(r.code.slice(1)))c.mountReadinessConfirmed=c.mountReadinessConfirmed&&m.mountReadinessConfirmed===true;
    slices.push({unitId:u.unitId,bannerId:u.bannerId,stockId:r.id,quantity:m.quantity,side:u.side,tile:u.tile})
   }
  }
  let next=commitment.reserve(state,{id:snapshot.battleId,day,location:snapshot.destination,reason,commitments:[...commitments.values()]});
  let binding={snapshot:clone(snapshot),bindings:clone(bindings),slices,reason,day,settingId:pack.settingId,monthBounds:bounds};next.battles.find(b=>b.id===snapshot.battleId).strategicBinding=clone(binding);return {state:next,binding}
 }
 function prepare(state,binding,scale,placements,board={}){
  ok(equal(state.battles.find(b=>b.id===binding.snapshot.battleId&&b.status==="reserved")?.strategicBinding,binding),"missing or altered strategic binding");
  const prepared=bridge.prepare(state,binding.snapshot.battleId,scale,placements,board),pool=binding.slices.map(r=>({...r,left:r.quantity})),parts=[];
  function split(stockId,quantity,counter,kind){let left=quantity;for(let r of pool.filter(r=>r.stockId===stockId)){let n=Math.min(left,r.left);if(n)parts.push({id:"slice-"+(parts.length+1),unitId:r.unitId,bannerId:r.bannerId,stockId,quantity:n,counter,kind});r.left-=n;left-=n;if(!left)break}ok(left===0,"binding does not cover allocation")}
  for(let [id,c] of Object.entries(prepared.allocation.membership))for(let m of c.members)split(m.stockId,m.quantity,id,"counter");
  for(let r of prepared.allocation.reserves)split(r.stockId,r.quantity,null,"unrepresented");
  ok(pool.every(r=>r.left===0),"binding residual");return {binding:clone(binding),prepared,parts}
 }
 function propose(state,exchange,outcome,{eventId,day,reason,assessments,strategicWinner,spOutcomes,retreats={},spReason,unresolvedReason}){
  let cfg=exchange.prepared.config,rebuilt=prepare(state,exchange.binding,exchange.prepared.scale,Object.fromEntries(cfg.units.map(u=>[u.id,{zone:u.zone,facing:u.facing}])),{AL:cfg.AL,terrain:cfg.terrain,startTurn:cfg.startTurn,order:cfg.order});ok(equal(rebuilt,exchange),"altered exchange");ok(int(day)&&day>=exchange.binding.day&&day<=exchange.binding.monthBounds[1],"settlement outside pending campaign month");
  ok(Array.isArray(assessments)&&assessments.length===exchange.parts.length&&new Set(assessments.map(a=>a.id)).size===assessments.length,"one assessment per strategic slice");
  let byUnit=new Map(),byPart=new Map();
  for(let p of exchange.parts){let a=assessments.find(a=>a.id===p.id);ok(a&&a.counts&&Object.entries(a.counts).every(([k,v])=>commitment.statuses.includes(k)&&!["unassessed","committed"].includes(k)&&int(v))&&Object.values(a.counts).reduce((n,v)=>n+v,0)<=p.quantity,"invalid slice assessment");
   let u=byUnit.get(p.unitId)??{input:0,ready:0,unassessed:0};u.input+=p.quantity;u.ready+=a.counts.ready??0;u.unassessed+=p.quantity-Object.values(a.counts).reduce((n,v)=>n+v,0);byUnit.set(p.unitId,u);
   let key=JSON.stringify([p.counter,p.stockId]),g=byPart.get(key)??{counter:p.counter,stockId:p.stockId,counts:{}};for(let [k,v] of Object.entries(a.counts))g.counts[k]=(g.counts[k]??0)+v;byPart.set(key,g)
  }
  let snapshot=exchange.binding.snapshot;
  ok(["attacker","defender","draw"].includes(strategicWinner)&&typeof spReason==="string"&&spReason.trim(),"explicit SP adjudication required");
  if(outcome.fieldPossession===null)ok(typeof unresolvedReason==="string"&&unresolvedReason.trim(),"unresolved LB field needs separate referee decision");
  else ok(strategicWinner===(outcome.fieldPossession===0?"attacker":"defender"),"strategic winner contradicts resolved LB field");
  ok(spOutcomes&&Object.keys(spOutcomes).length===snapshot.units.length,"exact strategic SP outcome set required");
  for(let u of snapshot.units){let r=spOutcomes[u.unitId];ok(r&&Object.keys(r).sort().join(",")==="permanent,survivors,temporary"&&Object.values(r).every(int)&&Object.values(r).reduce((n,v)=>n+v,0)===u.sp,"SP balance mismatch");
   ok(r.survivors===0||byUnit.get(u.unitId).ready>0,"active SP cannot be supported solely by unassessed or unavailable personnel")
  }
  let all=[...byPart.values()],settled=bridge.settlement(state,exchange.prepared,outcome,{eventId,day,reason,assessments:all.filter(a=>a.counter!==null),reserveAssessments:all.filter(a=>a.counter===null).map(({counter,...r})=>r)});
  return {status:"proposed; do not persist personnel state until strategic apply succeeds",snapshot:clone(snapshot),personnelBase:clone(state),personnelNext: settled.state,personnelRecord:settled.record,strategic:{schema:"ME1990-LB-result-v1",snapshot:clone(snapshot),winner:strategicWinner,outcomes:clone(spOutcomes),retreats:clone(retreats),spReason,unresolvedReason:unresolvedReason??null,readyByUnit:Object.fromEntries([...byUnit].map(([id,r])=>[id,r.ready]))},byUnit:Object.fromEntries(byUnit),notes:["SP outcomes explicitly adjudicated, not inferred from headcount, FV or victory points.","Strategic draw uses existing ME engine retreat rule; referee must choose a disposition for unresolved LB results, not auto-draw.","Global personnel commitments conserve stock, but inter-battle banner muster/transport and a durable two-file transaction remain external."]}
 }
 function finalize(currentState,proposal,receipt){
  ok(equal(currentState,proposal.personnelBase),"stale personnel state; cannot replay or overwrite another transaction");
  ok(receipt?.schema==="ME1990-LB-receipt-v1"&&equal(receipt.snapshot,proposal.snapshot)&&equal(receipt.result,proposal.strategic)&&receipt.applied===true,"matching successful strategic receipt required");return clone(proposal.personnelNext)
 }
 return {validateSnapshot,reserve,prepare,propose,finalize}
}
module.exports=strategicExchange(require("./campaign_commitment.cjs"),require("./campaign_battle_bridge.cjs"));
