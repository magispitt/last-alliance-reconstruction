"use strict";
// Source-backed physical roster conversion; formation legality remains a tabletop decision.
const B=require("./battle_components.cjs");
const ok=(v,m)=>{if(!v)throw Error(m)},pos=n=>Number.isSafeInteger(n)&&n>0,txt=x=>typeof x==="string"&&x.trim().length>0,copy=x=>JSON.parse(JSON.stringify(x)),sum=(a,f)=>a.reduce((n,x)=>n+f(x),0);
function parse(csv){
 let rows=[],row=[],field="",quoted=false;
 for(let i=0;i<csv.length;i++){let c=csv[i];if(c==='"'){if(quoted&&csv[i+1]==='"'){field+='"';i++}else quoted=!quoted;}else if(c===","&&!quoted){row.push(field);field=""}else if(c==="\n"&&!quoted){row.push(field.replace(/\r$/,""));rows.push(row);row=[];field=""}else field+=c}
 if(field||row.length){row.push(field.replace(/\r$/,""));rows.push(row)}ok(!quoted&&rows.length>1,"invalid CSV");
 let head=rows.shift();return rows.map((r,i)=>{ok(r.length===head.length,"CSV field mismatch "+(i+2));return {line:i+2,...Object.fromEntries(head.map((h,j)=>[h,r[j]]))}})
}
function references(files){
 let out=[];
 for(let [table,csv] of Object.entries(files)){let rows=parse(csv);
  for(let r of rows){let ref={table,line:r.line};
   if(table==="SBG"){
    let n=Number(r.Quantity);if(!pos(n))continue;
    let count={personnel:Number(r["Personnel accounted"])/n,creature:Number(r["Animals accounted"])/n,hardware:(Number(r["Engines accounted"])+Number(r["Vehicles accounted"]))/n};
    out.push({...ref,system:"SBG",faction:r.Faction,pool:r["Original pool ID"],role:r["Model role"],profile:r["SBG profile"],options:r["Purchased options"],unit:r["Valuation unit"],maxItems:n,dimensions:count,points:Number(r["Unit points"]),priced:r.Status==="priced",notes:r.Notes});
   }else if(table==="WotR"){
    let unit=r["Valuation unit"],size=Number(r["Models per company or item"]),maxItems=Number(r["Companies or items"]);if(unit==="premium"||!pos(size)||!pos(maxItems))continue;
    let primaryDomain=["foot","mounted","hero","support personnel"].includes(unit)?"personnel":["engine","chariot"].includes(unit)?"hardware":"creature";
    out.push({...ref,system:"WotR",faction:r.Faction,pool:r["WotR ID"],profile:r["Printed profile or analogue"],host:r.Battlehost,unit,size,maxItems,primaryDomain,points:Number(r["Price each"]),priced:true,notes:r.Notes});
   }else if(table==="SBGIndependent"){
    let n=Number(r.Quantity);if(!pos(n))continue;out.push({...ref,system:"SBG",faction:r.Region,pool:r.Asset,profile:r["SBG profile"],options:r.Options,unit:r.Unit,maxItems:n,dimensions:{personnel:0,creature:1,hardware:0},points:Number(r["Unit points"]),priced:r.Status==="priced",notes:r.Notes,independent:true});
   }else if(table==="WotRIndependent"){
    let size=Number(r["Models per item (0 if no price)"]),maxItems=Number(r["Companies or items"]);if(!pos(size)||!pos(maxItems))continue;
    out.push({...ref,system:"WotR",faction:r.Region,pool:r.Asset,profile:r.Asset,unit:"independent item",size,maxItems,primaryDomain:"creature",points:Number(r["Price each"]),priced:true,notes:r.Notes,independent:true});
   }else throw Error("unknown reference table "+table)
  }
 }
 return out;
}
const match=(r,x)=>r.faction===x.faction&&(r.pool===x.profile||r.pool===x.label||r.system==="SBG"&&x.roleStockId&&r.pool===x.sourceRolePool)&&(!r.independent||x.stockId.startsWith("independent:"));
const roleMatch=(role,refRole)=>role===refRole||role==="Royal Shieldbearers (WotR)"&&refRole==="Separate royal Shieldbearers";
function options(manifest,scope,refs){B.validate(manifest);let system=manifest.scopes.find(s=>s.id===scope)?.system;ok(["SBG","WotR"].includes(system),"tabletop scope required");return manifest.components.filter(x=>x.scope===scope).map(x=>({componentId:x.id,quantity:x.quantity,kind:x.kind,profile:x.profile,choices:refs.filter(r=>r.system===system&&match(r,x)).map(r=>({table:r.table,line:r.line,profile:r.profile,role:r.role??null,options:r.options??null,unit:r.unit,itemsAvailable:r.maxItems,points:r.priced?r.points:null,companySize:r.size??1}))}))}
function pack(manifest,scope,refs,plan){
 B.validate(manifest);let system=manifest.scopes.find(s=>s.id===scope)?.system;ok(["SBG","WotR"].includes(system)&&Array.isArray(plan),"invalid tabletop scope/plan");
 let components=manifest.components.filter(x=>x.scope===scope),index=new Map(components.map(x=>[x.id,x])),remaining=new Map(components.map(x=>[x.id,x.quantity])),refUsage=new Map(),ids=new Set(),lines=[];
 for(let g of plan){
  ok(txt(g.id)&&!ids.has(g.id)&&pos(g.items)&&Array.isArray(g.members)&&g.members.length&&new Set(g.members.map(x=>x.componentId)).size===g.members.length,"invalid roster group");ids.add(g.id);
  let members=g.members.map(p=>{let x=index.get(p.componentId);ok(x&&pos(p.quantity)&&remaining.get(x.id)>=p.quantity,"roster member overdraw or wrong scope");remaining.set(x.id,remaining.get(x.id)-p.quantity);return {...x,quantity:p.quantity,componentId:x.id}});
  let side=members[0].side;ok(members.every(x=>x.side===side),"mixed enemy roster group");
  let dims=Object.fromEntries(["personnel","creature","hardware","nonfield"].map(k=>[k,sum(members.filter(x=>x.domain===k),x=>x.quantity)])),ref;
  if(g.reference){
   ref=refs.find(x=>x.table===g.reference.table&&x.line===g.reference.line&&x.system===system);ok(ref,"unknown reference row");
   let key=ref.table+":"+ref.line,n=(refUsage.get(key)??0)+g.items;ok(n<=ref.maxItems,"reference role/item capacity exceeded");refUsage.set(key,n);
   let primary=members.filter(x=>match(ref,x)&&x.kind!=="pairedMount"&&x.kind!=="draft");
   ok(primary.length>0,"no source-compatible principal component");
   // A role/quality split was not established by the inventory valuation. Selecting
   // a role is explicit; known linked specialists must match that role.
   if(system==="SBG"){
    ok(ref.priced,"unpriced source row requires manual support record");
    ok(primary.every(x=>!x.role||roleMatch(x.role,ref.role)||x.role==="Mûmak escort"&&!/Captain|Banner bearer|Musician|Shaman|Stormcaller/i.test(ref.role)),"known role does not match SBG profile");
    if(primary.some(x=>x.kind==="ordinary"&&!x.role))ok(txt(g.roleEvidence),"explicit ordinary role/equipment selection required");
    ok(Object.entries(ref.dimensions).every(([k,v])=>Number.isSafeInteger(v*g.items)&&dims[k]===v*g.items)&&dims.nonfield===0,"SBG physical package dimensions mismatch");
   }else{
    let main=primary.filter(x=>x.domain===ref.primaryDomain);
    ok(sum(main,x=>x.quantity)===ref.size*g.items,"WotR incomplete company/item");
    if(ref.unit==="mounted")ok(dims.creature===g.items*ref.size&&dims.personnel===g.items*ref.size&&dims.hardware===0,"mounted company must contain matching mounts");
    if(ref.unit==="foot")ok(dims.personnel===g.items*ref.size&&dims.creature===0&&dims.hardware===0,"foot company physical mismatch");
    if(["engine","chariot","animal"].includes(ref.unit)){
     let assignments=new Set(main.filter(x=>x.part==="primary").map(x=>x.assignment));
     for(let id of assignments){let a=manifest.specialAssignments.find(x=>x.id===id);ok(a,"missing special package assignment");
      let selected=main.filter(x=>x.assignment===id&&x.part==="primary"),q=sum(selected,x=>x.quantity),companions=members.filter(x=>x.assignment===id&&x.part==="companion");
      for(let x of selected){let p=a.parts.find(p=>p.id===x.stockId);if(p.crewPer){
       let expected=sum(selected.filter(y=>y.faction===x.faction&&(p.kind==="mumak"||y.sourceRow===x.sourceRow)),y=>y.quantity*p.crewPer);
       let actual=sum(companions.filter(y=>y.kind==="crew"&&y.faction===x.faction&&(p.kind==="mumak"?y.profile==="mumcrew":y.sourceRow===x.sourceRow)),y=>y.quantity);
       ok(actual===expected,"incomplete WotR source-matched crew package");
      }}
      let trolls=sum(selected.filter(x=>a.parts.some(p=>p.id===x.stockId&&p.requiresTroll)),x=>x.quantity);
      if(trolls)ok(sum(companions.filter(x=>x.kind==="giant"),x=>x.quantity)===trolls,"missing WotR catapult Troll operators");
      if(a.draught)ok(sum(members.filter(x=>x.assignment===id&&x.kind==="draft"),x=>x.quantity)===q*a.draught/a.quantity,"missing WotR draft teams");
     }
    }
    if(main.some(x=>x.kind==="embedded"||x.kind==="magic"))ok(txt(g.roleEvidence),"explicit WotR command/role representation required");
    // WotR points are base-company/item only; role upgrades and battlehost legality not inferred.
   }
   let principalAssignments=new Set(primary.map(x=>x.assignment).filter(Boolean));
   for(let x of members.filter(x=>!primary.includes(x))){
    let paired=x.kind==="pairedMount"&&primary.some(y=>y.componentId===x.riderComponent);
    let companion=x.assignment&&principalAssignments.has(x.assignment)&&["crew","draft","giant","marauderCrew","mount"].includes(x.kind);
    let herald=system==="SBG"&&ref.unit==="three-person package"&&x.domain==="personnel"&&x.faction===ref.faction&&/shieldbearer/i.test(x.profile+" "+(x.role??""));
    ok(paired||companion||herald,"unrelated component in source-backed package");
   }
   for(let x of members.filter(x=>x.kind==="pairedMount"))ok(members.some(y=>y.componentId===x.riderComponent&&y.quantity===x.quantity),"mount/rider quantity mismatch in roster group");
  }else{
   ok(txt(g.profile)&&txt(g.reason)&&Array.isArray(g.perItem)&&g.perItem.length&&new Set(g.perItem.map(x=>x.componentId)).size===g.perItem.length,"manual profile requires explicit per-item recipe and provenance");
   ok(g.perItem.length===members.length&&g.perItem.every(x=>pos(x.quantity)&&members.some(y=>y.componentId===x.componentId&&y.quantity===g.items*x.quantity)),"manual recipe mismatch");
  }
  // Manual/unpriced support groups may separately track non-fighting retained mounts; they are not extra riders or priced fighting units.
  lines.push({id:g.id,side,items:g.items,profile:ref?.profile??g.profile,options:ref?.options??g.options??null,reference:g.reference??null,points:ref?ref.points*g.items:null,pointScope:ref?(system==="WotR"?"base only; upgrades/hosts excluded":"reference valuation"):"manual/unpriced",roleEvidence:g.roleEvidence??null,reason:g.reason??null,members:members.map(x=>({componentId:x.componentId,quantity:x.quantity})),dimensions:dims});
 }
 let residuals=components.filter(x=>remaining.get(x.id)>0).map(x=>({componentId:x.id,quantity:remaining.get(x.id)}));
 return {schema:"EVS-tabletop-roster-v1",battleId:manifest.battleId,scope,system,lines,residuals,points: [0,1].map(i=>({side:i,known:sum(lines.filter(x=>x.side===i&&x.points!==null),x=>x.points),unpricedGroups:lines.filter(x=>x.side===i&&x.points===null).length})),notes:["Explicit physical roster, not certified army-list, formation, warband or equipment legality. No extra campaign models created.","Unrepresented residuals retain their identity and need explicit assessment. WotR base values exclude upgrade and battlehost premiums."]};
}
function validate(manifest,roster){
 B.validate(manifest);ok(roster?.schema==="EVS-tabletop-roster-v1"&&roster.battleId===manifest.battleId&&manifest.scopes.some(s=>s.id===roster.scope&&s.system===roster.system)&&["SBG","WotR"].includes(roster.system),"roster scope mismatch");
 let rows=manifest.components.filter(r=>r.scope===roster.scope),used=new Map(),index=new Map(rows.map(x=>[x.id,x])),ids=new Set();
 function take(x,side){let r=index.get(x.componentId);ok(r&&pos(x.quantity)&&(side===undefined||r.side===side),"roster component mismatch");let q=(used.get(r.id)??0)+x.quantity;ok(q<=r.quantity,"roster overdraw");used.set(r.id,q)}
 for(let l of roster.lines){ok(txt(l.id)&&!ids.has(l.id)&&pos(l.items)&&[0,1].includes(l.side)&&l.members.length&&new Set(l.members.map(p=>p.componentId)).size===l.members.length,"invalid roster line");ids.add(l.id);for(let p of l.members)take(p,l.side);let dims=Object.fromEntries(["personnel","creature","hardware","nonfield"].map(k=>[k,sum(l.members.filter(p=>index.get(p.componentId).domain===k),p=>p.quantity)]));ok(JSON.stringify(dims)===JSON.stringify(l.dimensions),"roster physical dimensions changed")}
 ok(new Set(roster.residuals.map(p=>p.componentId)).size===roster.residuals.length,"duplicate roster residual");
 for(let p of roster.residuals)take(p);ok(rows.every(r=>used.get(r.id)===r.quantity),"roster not conserved");return true;
}
module.exports={parse,references,options,pack,validate,roleMatch};
