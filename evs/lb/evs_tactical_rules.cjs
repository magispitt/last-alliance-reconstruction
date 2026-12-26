"use strict";
// Pre-roll, opt-in local support. Each side may spend at most one charge per zone per half-turn.
const T=require("./evs_tactical_manifest.cjs"),C=require("./native_core.cjs");
const clone=x=>JSON.parse(JSON.stringify(x)),ok=(v,m)=>{if(!v)throw Error(m)},alive=u=>u&&["fresh","spent"].includes(u.status),valid=z=>Number.isInteger(z)&&z>=0&&z<20,dist=(a,b)=>Math.abs(a%5-b%5)+Math.abs((a/5|0)-(b/5|0));
function initialize(s,cfg){
 let m=cfg.evsTactical;ok(m&&m.schema==="EVS-tactical-v1"&&Number.isFinite(m.M)&&m.M>=1&&Array.isArray(m.supports)&&Array.isArray(m.assignments)&&Array.isArray(m.packets)&&Array.isArray(m.audit),"adapted manifest required");
 ok(new Set(m.supports.map(r=>r.id)).size===m.supports.length&&new Set(m.assignments.map(r=>r.id)).size===m.assignments.length,"duplicate adaptation ID");
 // Audit all primary and companion source parts at load time; a saved manifest
 // cannot silently introduce an extra allocation or another support budget.
 let counted=new Map(),aids=new Map(m.assignments.map(a=>[a.id,a]));
 for(let a of m.assignments){
  ok([0,1].includes(a.side)&&Array.isArray(a.parts)&&a.parts.length&&a.quantity===a.parts.reduce((n,p)=>n+p.quantity,0),"invalid assignment");
  for(let p of [...a.parts,...(a.packageParts??[])]){ok(typeof p.id==="string"&&Number.isSafeInteger(p.quantity)&&p.quantity>0,"invalid source part");let k=p.id;let n=counted.get(k)??{q:0,side:a.side};ok(n.side===a.side,"source assigned to both sides");counted.set(k,{q:n.q+p.quantity,side:a.side})}
 }
 ok(new Set(m.audit.map(x=>x.stockId)).size===m.audit.length&&m.audit.every(x=>Number.isSafeInteger(x.committed)&&x.committed>0&&x.committed<=x.sourceQuantity&&x.assigned===(counted.get(x.stockId)?.q??0)&&x.unrepresented===x.committed-x.assigned&&x.unrepresented>=0&&(!counted.has(x.stockId)||counted.get(x.stockId).side===x.side))&&[...counted.keys()].every(k=>m.audit.some(a=>a.stockId===k)),"adapted source accounting mismatch");
 let seen=new Set();
 for(let x of m.supports){let a=aids.get(x.allocationId);ok(a&&!seen.has(a.id)&&x.side===a.side,"support has no unique assignment");seen.add(a.id);
  let part=a.parts[0],expected=a.mode==="support"?(part.kind==="hero"?(part.magic?"heroMagic":"heroCombat"):part.kind==="marauder"?"eliteBeast":part.kind):a.mode==="general"?(a.magicHost?"heroMagic":a.heroicHost?"heroCombat":a.flightHost?"mountedFlight":null):null;
  let source=x.kind==="mountedFlight"?a.packageParts:a.parts,host=a.mode==="support"?a.target:a.magicHost??a.heroicHost??a.flightHost;
  ok(expected===x.kind&&host===x.host&&JSON.stringify(source)===JSON.stringify(x.parts)&&x.quantity===source.reduce((n,p)=>n+p.quantity,0)&&x.boundGeneral===(a.mode==="general"?a.target:null),"support/assignment mismatch");
 }
 ok(m.assignments.every(a=>!(a.mode==="support"||a.magicHost||a.heroicHost||a.flightHost)||seen.has(a.id)),"missing support record");
 s.evsTactical=clone(m);
 for(let x of s.evsTactical.supports){let u=s.units.find(u=>u.id===x.host),e=T.effects[x.kind];ok(e&&u&&u.side===x.side&&!u.evsAsset&&x.budget===T.budget(x.kind,x.quantity,m.M)&&x.budget>0,"invalid adapted support");if(x.boundGeneral)ok(s.generals.some(g=>g.id===x.boundGeneral&&g.side===x.side),"missing support general");x.remaining=x.budget;x.used=0;x.events=[];}
 let packets=m.packets;ok(new Set(packets.map(p=>p.target)).size===packets.length&&packets.every(p=>aids.get(p.id)?.mode==="counter"&&JSON.stringify(aids.get(p.id))===JSON.stringify(p)&&s.units.some(u=>u.id===p.target&&u.evsAsset?.id===p.id&&u.evsAsset.quantity===p.quantity))&&m.assignments.filter(a=>a.mode==="counter").length===packets.length&&s.units.every(u=>u.evsAsset?packets.some(p=>p.target===u.id&&p.id===u.evsAsset.id):!["EL","CH"].includes(C.type(u))&&!u.experimentalCreature),"packet/counter mismatch");
}
function candidates(s,a,d,c,reserved,side){
 let offensive=side===a.side,z=offensive?a.zone:d.zone,used=s.evsTactical.supports.some(x=>x.side===side&&x.events.some(e=>e.serial===s.serial&&e.zone===z));
 if(used||offensive&&!c.lead)return [];
 return s.evsTactical.supports.filter(x=>{
  let e=T.effects[x.kind],u=s.units.find(u=>u.id===x.host);
  if(x.side!==side||x.remaining<1||x.events.some(e=>e.serial===s.serial)||!alive(u)||!valid(u.zone)||dist(u.zone,z)>e.range||!(offensive?e.offense:e.defense))return false;
  if(x.boundGeneral){let g=s.generals.find(g=>g.id===x.boundGeneral);if(g?.status!=="active")return false;let gz=g.code[1]==="L"?s.units.find(v=>v.id===g.guardId)?.zone:g.zone;if(gz!==u.zone)return false}
  if(e.stationary&&(u.entered===s.serial||c.movedOrTurned))return false;
  return !offensive||s.commands-reserved>=e.cost;
 }).map(x=>({id:x.id,kind:x.kind,host:x.host,remaining:x.remaining,cost:offensive?T.effects[x.kind].cost:0}));
}
function beforeAttack(s,a,d,c,reserved,choose){
 let net=0;
 for(let side of [a.side,d.side]){
  let eligible=candidates(s,a,d,c,reserved,side);if(!eligible.length)continue;
  let offensive=side===a.side,choice=choose?.(clone({side,offensive,attacker:a,defender:d,context:c,eligible,net}))??null;
  if(choice===null)continue;
  let e=eligible.find(e=>e.id===choice);ok(e,"illegal special support decision");let x=s.evsTactical.supports.find(x=>x.id===choice);
  s.commands-=e.cost;x.remaining--;x.used++;x.events.push({serial:s.serial,turn:s.turn,zone:offensive?a.zone:d.zone,side,offensive,attacker:a.id,defender:d.id,commandCost:e.cost});net+=offensive?1:-1;
 }
 return net;
}
module.exports={initialize,beforeAttack,candidates};
