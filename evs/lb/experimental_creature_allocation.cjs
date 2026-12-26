"use strict";
function allocation(){
 const ok=(v,m)=>{if(!v)throw Error(m)},integer=n=>Number.isSafeInteger(n)&&n>=0;
 // The only stock classes admitted by this prototype. Mounted riders, native EL/CH,
 // crew, artillery, unique characters and conditional stocks are not silently included.
 function stocks(ledger){
  let out=[];for(let f of ledger.factions)for(let r of f.specialAssets){
   let kind=["troll","tchief","tdrum","cave"].includes(r.id)?"giant":["pack","werewolf"].includes(r.id)?"beast":null;
   if(kind)out.push({id:`military:${f.faction}:${r.row}:${r.id}`,faction:f.faction,profile:r.id,sourceRow:r.row,kind,quantity:r.quantity,conditional:false});
  }
  for(let r of ledger.independent){let kind=["Ents","Entwives","Wild Trolls / Stone-troll analogue","Stone Giants"].includes(r.asset)?"giant":r.asset==="Ordinary giant spiders"?"beast":null;
   if(kind)out.push({id:`independent:${r.sourceRow}`,faction:r.region,profile:r.asset,sourceRow:r.sourceRow,kind,quantity:r.quantity,conditional:true});
  }return out
 }
 // Explicit local battle request. A selected stock may be partitioned, but only
 // once and only within its available number. Source eligibility is not evidence of presence.
 function plan(ledger,{M,commitments,units,chargesPerEquivalent=4,commandCost=0,perM={giant:50,beast:250}}){
  ok(Number.isFinite(M)&&M>=1&&Array.isArray(commitments)&&Array.isArray(units)&&[2,4,8].includes(chargesPerEquivalent)&&[0,1].includes(commandCost),"invalid battle parameters");
  ok([25,50,100].includes(perM.giant)&&[125,250,500].includes(perM.beast),"density outside sensitivity set");
  let list=stocks(ledger),seen=new Set(),targets=new Set(),support=[],independent=[],audit=[];
  for(let c of commitments){let r=list.find(x=>x.id===c.stockId);ok(r&&!seen.has(r.id),"unknown or repeated stock");seen.add(r.id);
   ok(integer(c.committed)&&c.committed<=r.quantity&&c.committed>0&&[0,1].includes(c.side)&&typeof c.locationEvidence==="string"&&c.locationEvidence.trim(),"explicit co-location and count required");
   ok(!r.conditional||c.mobilizationConfirmed===true,"conditional stock not mobilized");
   let used=0;for(let a of c.allocations??[]){ok(integer(a.quantity)&&a.quantity>0&&typeof a.target==="string"&&!targets.has(a.target),"invalid allocation or reused host/counter");targets.add(a.target);used+=a.quantity;ok(used<=c.committed,"stock overallocated");
    let host=units.find(u=>u.id===a.target);ok(host&&host.side===c.side,"missing or wrong-side target");
    let nominal=perM[r.kind]*M;
    let entry={stockId:r.id,sourceRow:r.sourceRow,profile:r.profile,faction:r.faction,quantity:a.quantity,kind:r.kind,side:c.side,M,perM:perM[r.kind]};
    if(a.mode==="independent"){ok(a.quantity===nominal&&host.code===(r.kind==="giant"?"AHI":"ALC"),"independent counter must have full nominal packet and analogue code");independent.push({...entry,unitId:a.target,code:host.code})}
    else if(a.mode==="attachment"){ok(a.quantity<=nominal,"attachment exceeds nominal group");ok((r.kind==="giant"?["HI","HO","PH","LE","AR"]:["HI","LI","LC","HC","CA","AR","HO","PH","LE"]).includes(host.code.slice(1)),"ineligible attachment host");support.push({...entry,id:r.id+":"+a.target,host:a.target,chargesPerEquivalent,commandCost})}
    else throw Error("unknown allocation mode");
   }
   audit.push({stockId:r.id,sourceQuantity:r.quantity,committed:c.committed,assigned:used,committedUnrepresented:c.committed-used,notCommitted:r.quantity-c.committed,locationEvidence:c.locationEvidence})
  }
  return {status:"Explicit research manifest; source stocks preserved; no live inventory mutation or inferred co-location. Unrepresented is not casualty or withdrawal.",M,independent,experimentalSupport:support,audit}
 }
 function disposition(manifest,state){
  // No human casualty conversion. Record all assigned creatures in unresolved
  // status until actual separate assessment, even if host is fresh.
  ok(state.ended,"battle incomplete");let groups=[...manifest.independent.map(r=>({...r,host:r.unitId,mode:"independent"})),...manifest.experimentalSupport.map(r=>({...r,mode:"attachment"}))];
  return groups.flatMap(r=>{let u=state.units.find(u=>u.id===r.host);ok(u,"missing host");return (r.members??[r]).map(m=>({stockId:m.stockId,sourceRow:m.sourceRow,profile:m.profile,mode:r.mode,host:r.host,hostStatus:u.status,quantity:m.quantity,creatureFate:"unassessed",supportUsed:state.experimentalSupport?.find(x=>x.id===r.id)?.used??null}))})
 }

 // Combine explicitly co-located source rows into one full or fractional packet.
 // Unlike plan(), this permits a single target to contain several source rows.
 function planCombined(ledger,{M,commitments,allocations,units,chargesPerEquivalent=4,commandCost=0,perM={giant:50,beast:250}}){
  ok(Number.isFinite(M)&&M>=1&&Array.isArray(commitments)&&Array.isArray(allocations)&&Array.isArray(units)&&[2,4,8].includes(chargesPerEquivalent)&&[0,1].includes(commandCost),"invalid pool parameters");
  ok([25,50,100].includes(perM.giant)&&[125,250,500].includes(perM.beast),"density outside sensitivity set");
  let list=stocks(ledger),pool=new Map(),targets=new Set(),independent=[],support=[];
  for(let c of commitments){let r=list.find(x=>x.id===c.stockId);ok(r&&!pool.has(r.id),"unknown or repeated stock");ok(integer(c.committed)&&c.committed>0&&c.committed<=r.quantity&&[0,1].includes(c.side)&&typeof c.locationEvidence==="string"&&c.locationEvidence.trim(),"explicit commitment required");ok(!r.conditional||c.mobilizationConfirmed===true,"conditional stock not mobilized");pool.set(r.id,{...r,...c,assigned:0})}
  for(let a of allocations){ok(typeof a.target==="string"&&!targets.has(a.target)&&Array.isArray(a.parts)&&a.parts.length,"invalid or reused target");targets.add(a.target);let host=units.find(u=>u.id===a.target);ok(host,"missing target");
   let members=a.parts.map(p=>{let r=pool.get(p.stockId);ok(r&&integer(p.quantity)&&p.quantity>0&&r.side===host.side,"invalid stock part");r.assigned+=p.quantity;ok(r.assigned<=r.committed,"stock overallocated");return{stockId:r.id,sourceRow:r.sourceRow,profile:r.profile,faction:r.faction,kind:r.kind,quantity:p.quantity}});
   ok(new Set(members.map(r=>r.stockId)).size===members.length,"duplicate stock part");let kind=members[0].kind;
   ok(members.every(r=>r.kind===kind),"mixed creature categories not supported");
   let quantity=members.reduce((n,r)=>n+r.quantity,0),nominal=perM[kind]*M,entry={stockId:"pool:"+a.target,kind,quantity,members,side:host.side,M,perM:perM[kind]};
   if(a.mode==="independent"){ok(quantity===nominal&&host.code===(kind==="giant"?"AHI":"ALC"),"independent counter must have full nominal packet and analogue code");independent.push({...entry,unitId:a.target,code:host.code})}
   else if(a.mode==="attachment"){ok(quantity<=nominal,"attachment exceeds nominal group");ok((kind==="giant"?["HI","HO","PH","LE","AR"]:["HI","LI","LC","HC","CA","AR","HO","PH","LE"]).includes(host.code.slice(1)),"ineligible attachment host");support.push({...entry,id:"pool:"+a.target,host:a.target,chargesPerEquivalent,commandCost})}
   else throw Error("unknown allocation mode");
  }
  let audit=[...pool.values()].map(r=>({stockId:r.id,sourceQuantity:r.quantity,committed:r.committed,assigned:r.assigned,committedUnrepresented:r.committed-r.assigned,notCommitted:r.quantity-r.committed,locationEvidence:r.locationEvidence}));
  return {status:"Explicit research pool, not actual mobilization; caller must establish co-location and entitlement. Source stocks conserved.",M,independent,experimentalSupport:support,audit}
 }
 // Prepare only an opt-in research game; mark independent creature counters so
 // the human casualty bridges can reject them rather than counting animals as soldiers.
 function prepare(config,manifest,supportSeed){
  let units=config.units.map(u=>{let a=manifest.independent.find(a=>a.unitId===u.id);if(!a)return {...u};ok(u.side===a.side&&u.code===a.code,"independent counter changed after allocation");return {...u,experimentalCreature:{kind:a.kind,quantity:a.quantity,stockId:a.stockId}}});
  ok(manifest.independent.every(a=>units.some(u=>u.id===a.unitId&&u.experimentalCreature)),"independent counter missing");
  ok(manifest.experimentalSupport.every(a=>units.some(u=>u.id===a.host&&u.side===a.side&&!u.experimentalCreature)),"attachment host missing or nonhuman");
  return {...config,units,experimentalSupport:manifest.experimentalSupport,supportSeed}
 }
 return{stocks,plan,planCombined,disposition,prepare}
}
module.exports=allocation();
