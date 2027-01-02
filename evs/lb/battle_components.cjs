"use strict";
// Battle-scoped physical accounting. Campaign-wide availability/ownership is Step 5.
const K=require("./campaign_commitment.cjs"),C=require("./native_core.cjs"),T=require("./evs_tactical_manifest.cjs");
const copy=x=>JSON.parse(JSON.stringify(x)),ok=(v,m)=>{if(!v)throw Error(m)},nat=n=>Number.isSafeInteger(n)&&n>=0,positive=n=>nat(n)&&n>0,txt=x=>typeof x==="string"&&x.trim().length>0,sum=(a,f)=>a.reduce((n,x)=>n+f(x),0),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),mounted=c=>["HC","LC","CA"].includes(c.slice(1));
const statuses=["ready","regrouping","wounded","captured","missing","disabled","dead","damaged","destroyed","unassessed"];
const personKinds=["ordinary","hero","crew","administrative","marauderCrew","embedded","magic"];
const hardwareKinds=["artillery","ram","chariot"];
const domain=p=>personKinds.includes(p.kind)?"personnel":hardwareKinds.includes(p.kind)?"hardware":p.kind==="nonfield"?"nonfield":"creature";
const allowed=d=>d==="hardware"?["ready","damaged","captured","missing","destroyed","unassessed"]:d==="nonfield"?["ready","unassessed"]:["ready","regrouping","wounded","captured","missing","disabled","dead","unassessed"];
function build(ledger,campaign,battleId,scale,config,opt={}){
 K.validate(campaign);
 let reservation=campaign.battles.find(b=>b.id===battleId);ok(reservation?.status==="reserved","active ordinary reservation required");
 let tabletopOnly=opt.tabletopOnly===true;
 let a=tabletopOnly?{battleId,M:null,units:[],membership:{},reserves:reservation.commitments.map(x=>({...x}))}:K.allocate(campaign,battleId,scale),rows=[],ids=new Set(),catalog=new Map(T.catalog(ledger).map(p=>[p.id,p])),assignments=config.evsTactical?.assignments??[],packetIds=new Set(assignments.filter(x=>x.mode==="counter").map(x=>x.target)),generalIds=new Set(assignments.filter(x=>x.mode==="general").map(x=>x.target)),ordinary=new Map(campaign.stocks.map(x=>[x.id,x]));
 const mainSystem=opt.mainSystem??"LB";ok(["LB","SBG","WotR"].includes(mainSystem)&&(!tabletopOnly||mainSystem!=="LB"),"unknown main system");
 // Ensure that the campaign stock definitions still agree with the source ledger.
 let source=K.create(ledger,{assumption:"Source identity check"}),si=new Map(source.stocks.map(x=>[x.id,x]));
 for(let c of reservation.commitments){let p=ordinary.get(c.stockId),q=si.get(c.stockId);ok(q&&p.input===q.input&&p.code===q.code&&p.faction===q.faction&&p.profile===q.profile,"ordinary source mismatch")}
 ok(config.units.length===a.units.length+packetIds.size&&new Set(config.units.map(u=>u.id)).size===config.units.length&&a.units.every(u=>config.units.some(v=>v.id===u.id&&v.side===u.side&&v.code===u.code&&!v.evsAsset))&&config.units.every(u=>a.membership[u.id]||packetIds.has(u.id)),"ordinary counter membership mismatch");
 ok((config.generals??[]).every(g=>generalIds.has(g.id))&&generalIds.size===(config.generals??[]).length,"every general needs a separate source identity");
 if(tabletopOnly){ok(!config.units.length&&!(config.generals??[]).length&&assignments.every(x=>["encounter","siege","reserve"].includes(x.mode)&&(!x.system||x.system===mainSystem)),"tabletop-only special assignments must be encounter/reserve");}
 else if(config.evsTactical){
  ok(config.evsTactical.M===scale.M,"special and ordinary scale mismatch");
  require("./native_game.cjs").withExperiment(require("./evs_tactical_rules.cjs")).create(config);
 }else require("./native_game.cjs").create(config);
 function add(x){ok(positive(x.quantity)&&[0,1].includes(x.side)&&!ids.has(x.id),"invalid/duplicate component "+x.id);ids.add(x.id);rows.push(x);return x}
 function ordinaryRow(m,side,scope,target,seq){
  let p=ordinary.get(m.stockId);ok(p&&positive(m.quantity),"invalid ordinary membership");
  return add({id:JSON.stringify(["ordinary",target,m.stockId,seq]),stockId:m.stockId,side,scope,target,quantity:m.quantity,faction:p.faction,profile:p.profile,code:p.code,kind:"ordinary",domain:"personnel",origin:"ordinary",sourceRows:copy(p.sourceRows)});
 }
 for(let u of a.units)for(let [i,m] of a.membership[u.id].members.entries())ordinaryRow(m,u.side,"main",u.id,i);
 for(let [i,m] of a.reserves.entries())ordinaryRow(m,m.side,tabletopOnly?"main":"reserve",null,i);
 const baseOrdinary=()=>rows.filter(x=>x.origin==="ordinary");
 const roleUsage=new Map(),usedSpecial=new Map(),usedMounts=new Map();
 function partCheck(p,side){
  let ref=catalog.get(p.id);ok(ref&&positive(p.quantity)&&p.quantity<=ref.quantity&&Object.keys(ref).filter(k=>k!=="quantity").every(k=>same(p[k],ref[k])),"special source metadata mismatch "+p.id);
  let n=(usedSpecial.get(p.id)??0)+p.quantity;usedSpecial.set(p.id,n);ok(n<=ref.quantity,"source overallocated "+p.id);return ref
 }
 function split(row,n,metadata){ok(row&&row.kind==="ordinary"&&positive(n)&&row.quantity>=n,"ordinary link overdraw");row.quantity-=n;return add({...copy(row),...metadata,quantity:n})}
 // Embedded personnel must be allocated out of the correct ordinary membership;
 // role-to-quality partition is explicit, never inferred from the source.
 const links=opt.embeddedLinks??{},escorts=opt.escortLinks??{},draft=opt.draftTeams??{};
 let seenLinks=new Set(),seenEscort=new Set(),seenDraft=new Set(),mountDeclarations=[];
 for(let x of assignments){
  let scope=x.mode==="reserve"?"reserve":tabletopOnly?"main":["encounter","siege"].includes(x.mode)?"handoff:"+x.id:"main",target=x.target??null;
  for(let [i,p] of [...x.parts,...(x.packageParts??[])].entries()){
   let ref=partCheck(p,x.side),key=JSON.stringify([x.id,p.id]);
   if(ref.includedInOrdinary){
    let ls=links[key];ok(Array.isArray(ls)&&sum(ls,l=>l.quantity)===p.quantity,"explicit embedded membership required "+key);seenLinks.add(key);
    for(let [j,l] of ls.entries()){let row=rows.find(r=>r.id===l.componentId);ok(row&&row.side===x.side&&row.faction===ref.faction&&row.profile===ref.profile&&((scope==="main"&&row.target===target&&row.scope==="main")||(scope.startsWith("handoff:")&&row.scope==="reserve")),"embedded role must link matching ordinary host/reserve");
     let source=ledger.factions.find(f=>f.faction===ref.faction)?.attachments.find(a=>("personnel:"+ref.faction+":"+(a.source??"main")+":"+a.row)===p.id);
     ok(source,"embedded source row missing");
     split(row,l.quantity,{id:JSON.stringify(["embedded",x.id,p.id,j]),kind:ref.kind,role:ref.label,roleStockId:p.id,sourceRolePool:source.pool??source.id,assignment:x.id,scope,target});
    }
    roleUsage.set(p.id,(roleUsage.get(p.id)??0)+p.quantity);
   }else if(ref.kind==="pairedMount"){
    ok(x.mode==="embedded","paired mount must be embedded");mountDeclarations.push({target,side:x.side,faction:p.faction,quantity:p.quantity,id:p.id});
   }else add({id:JSON.stringify(["special",x.id,p.id,i]),stockId:p.id,side:x.side,scope,target,assignment:x.id,quantity:p.quantity,kind:ref.kind,domain:domain(ref),faction:ref.faction,profile:ref.profile??ref.label,label:ref.label,sourceRow:ref.sourceRow,origin:"special",part:i<x.parts.length?"primary":"companion"});
  }
  if(x.escort){let ls=escorts[x.id];ok(Array.isArray(ls)&&sum(ls,l=>l.quantity)===x.escort,"explicit detached escort membership required");seenEscort.add(x.id);
   for(let [j,l] of ls.entries()){let row=rows.find(r=>r.id===l.componentId);ok(row&&row.side===x.side&&row.scope==="reserve"&&row.code==="ALI","escort must come from reserved average LI");split(row,l.quantity,{id:JSON.stringify(["escort",x.id,j]),assignment:x.id,target,scope,role:"Mûmak escort"});}
  }
  if(x.draught){let d=draft[x.id];ok(d&&txt(d.stockId)&&positive(d.quantity)&&d.quantity===x.draught&&txt(d.evidence)&&!catalog.has(d.stockId)&&!ordinary.has(d.stockId),"explicit separate draft stock required");seenDraft.add(x.id);
   add({id:JSON.stringify(["draft",x.id]),stockId:d.stockId,side:x.side,scope,target,assignment:x.id,quantity:d.quantity,domain:"creature",kind:"draft",origin:"external",faction:d.faction??x.parts[0].faction,profile:"draft horse",evidence:d.evidence});
  }
 }
 ok(Object.keys(links).every(k=>seenLinks.has(k))&&Object.keys(escorts).every(k=>seenEscort.has(k))&&Object.keys(draft).every(k=>seenDraft.has(k)),"unused membership or draft link");
 // Any unallocated special commitment remains a distinct reserve, except ordinary
 // embedded roles (already included) and mounts (paired below).
 for(let p of config.evsTactical?.audit??[]){
  let ref=catalog.get(p.stockId);ok(ref&&p.sourceQuantity===ref.quantity&&p.assigned===(usedSpecial.get(p.stockId)??0)&&p.committed<=ref.quantity&&p.unrepresented===p.committed-p.assigned,"special commitment mismatch");
  if(p.unrepresented){ok(!ref.includedInOrdinary&&ref.kind!=="pairedMount","unallocated embedded/mount commitment must be released or assigned");
   add({id:JSON.stringify(["specialReserve",ref.id]),stockId:ref.id,side:p.side,scope:"reserve",target:null,quantity:p.unrepresented,kind:ref.kind,domain:domain(ref),faction:ref.faction,profile:ref.profile??ref.label,label:ref.label,origin:"special"});}
 }
 // A secondary tabletop encounter may combine several package assignments and
 // detached ordinary participants. Detached ordinary membership must come from
 // unrepresented reserves, never an LB counter that also fights in the main battle.
 let declaredHandoffs=assignments.filter(x=>["encounter","siege"].includes(x.mode)),groups=opt.handoffGroups??{},handoffLinks=opt.handoffLinks??{};
 for(let [id,leader] of Object.entries(groups)){let x=declaredHandoffs.find(a=>a.id===id),y=declaredHandoffs.find(a=>a.id===leader);ok(!tabletopOnly&&x&&y&&x.system===y.system&&!x.parentEncounter&&!y.parentEncounter&&!groups[leader]&&id!==leader,"invalid handoff grouping");for(let row of rows.filter(r=>r.scope==="handoff:"+id))row.scope="handoff:"+leader;}
 for(let [id,ls] of Object.entries(handoffLinks)){let x=declaredHandoffs.find(a=>a.id===id);ok(!tabletopOnly&&x&&!x.parentEncounter&&!groups[id]&&Array.isArray(ls)&&ls.length,"invalid detached encounter links");
  for(let [j,l] of ls.entries()){let row=rows.find(r=>r.id===l.componentId);ok(row&&row.scope==="reserve","secondary engagement requires detached reserve membership");split(row,l.quantity,{id:JSON.stringify(["handoffOrdinary",id,j]),scope:"handoff:"+id,target:null});}
 }
 // Mounts are a separate physical row per ordinary rider component, including
 // reserves. Existing reservation explicitly confirmed readiness. Declared v50a
 // mount allocations must match rider faction and host exactly when supplied.
 let mountGroups=new Map();
 for(let r of baseOrdinary().filter(r=>r.quantity&&mounted(r.code))){
  let stockId="mounts:"+r.faction,ref=catalog.get(stockId),key=JSON.stringify([r.target,r.side,r.faction]);
  ok(ref&&reservation.commitments.find(c=>c.stockId===r.stockId)?.mountReadinessConfirmed===true,"mount readiness missing");
  let q=(usedMounts.get(stockId)??0)+r.quantity;usedMounts.set(stockId,q);ok(q<=ref.quantity,"mount stock overdraw");
  mountGroups.set(key,(mountGroups.get(key)??0)+r.quantity);
  add({id:JSON.stringify(["mount",r.id]),stockId,side:r.side,scope:r.scope,target:r.target,assignment:r.assignment??null,quantity:r.quantity,kind:"pairedMount",domain:"creature",origin:"paired",faction:r.faction,profile:r.profile,riderComponent:r.id});
 }
 for(let d of mountDeclarations)ok(mountGroups.get(JSON.stringify([d.target,d.side,d.faction]))===d.quantity,"declared mount count does not equal exact riders");
 for(let c of reservation.commitments)ok(sum(baseOrdinary().filter(r=>r.stockId===c.stockId),r=>r.quantity)===c.quantity,"ordinary commitment not conserved");
 let components=rows.filter(r=>r.quantity);
 // An external draft stock may pull several chariot counters of one side, never both sides;
 // persistent draft availability is not established by this check.
 for(let r of components.filter(r=>r.origin==="external"))ok(components.every(x=>x.stockId!==r.stockId||x.origin==="external"&&x.side===r.side&&x.faction===r.faction),"duplicate external draft stock ID");
 let scopes=[{id:"main",system:mainSystem},...assignments.filter(x=>!tabletopOnly&&["encounter","siege"].includes(x.mode)).map(x=>({id:"handoff:"+x.id,system:x.system,reason:x.reason,parent:x.parentEncounter?"handoff:"+(groups[x.parentEncounter]??x.parentEncounter):groups[x.id]?"handoff:"+groups[x.id]:null}))];
 // A broodling encounter is part of its parent engagement, not a second battle.
 for(let h of scopes.filter(x=>x.parent)){ok(scopes.some(x=>x.id===h.parent&&!x.parent&&x.system===h.system),"invalid parent scope");for(let r of components.filter(r=>r.scope===h.id))r.scope=h.parent}
 scopes=scopes.filter(x=>!x.parent);
 ok([0,1].every(side=>components.some(r=>r.side===side&&r.scope==="main")),"both sides need main-battle components");
 return {schema:"EVS-battle-components-v1",battleId,day:reservation.day,location:reservation.location,scopes,components,config:tabletopOnly?null:copy(config),specialAssignments:copy(assignments),ordinaryAllocation:copy(a),notes:["Battle-local only: draft pools are caller supplied, ordinary quality/role identity and paired mount readiness explicitly linked.","No combat state is a medical diagnosis. Other-system encounters require separate results."]};
}
// Small tabletop engagements do not need to meet LB's minimum counter count.
// Build a local, source-checked reservation without claiming campaign availability.
function buildTabletop(ledger,request,opt={}){
 ok(["SBG","WotR"].includes(request.system)&&txt(request.id)&&nat(request.day)&&txt(request.location)&&Array.isArray(request.ordinary),"invalid tabletop request");
 let s=K.create(ledger,{day:request.day,assumption:"Local tabletop scenario, no persistent availability claim"}),seen=new Set();
 for(let c of request.ordinary){let p=s.stocks.find(x=>x.id===c.stockId);ok(p&&!seen.has(c.stockId)&&positive(c.quantity)&&c.quantity<=p.counts.ready&&[0,1].includes(c.side)&&(!mounted(p.code)||c.mountReadinessConfirmed===true),"invalid local ordinary commitment");seen.add(c.stockId);p.counts.ready-=c.quantity;p.counts.committed+=c.quantity}
 s.battles.push({id:request.id,day:request.day,location:request.location,reason:"Local tabletop engagement",status:"reserved",commitments:copy(request.ordinary)});K.validate(s);
 const cfg=T.prepare(ledger,{units:[],generals:[]},{M:1,commitments:request.specialCommitments??[],allocations:request.specialAllocations??[]});
 return build(ledger,s,request.id,{M:1},cfg,{...opt,mainSystem:request.system,tabletopOnly:true});
}
function validate(m){
 ok(m?.schema==="EVS-battle-components-v1"&&txt(m.battleId)&&nat(m.day)&&Array.isArray(m.components)&&m.components.length&&Array.isArray(m.scopes)&&m.scopes.some(s=>s.id==="main"),"invalid battle manifest");
 ok(new Set(m.scopes.map(s=>s.id)).size===m.scopes.length&&m.scopes.every(s=>txt(s.id)&&["LB","WotR","SBG"].includes(s.system)),"invalid battle scopes");
 ok(new Set(m.components.map(r=>r.id)).size===m.components.length&&m.components.every(r=>txt(r.id)&&txt(r.stockId)&&positive(r.quantity)&&[0,1].includes(r.side)&&["personnel","creature","hardware","nonfield"].includes(r.domain)&&(r.scope==="reserve"||m.scopes.some(s=>s.id===r.scope))),"invalid battle components");return true;
}
function physicalTotals(m){validate(m);return Object.fromEntries(["personnel","creature","hardware","nonfield"].map(k=>[k,sum(m.components.filter(r=>r.domain===k),r=>r.quantity)]))}
module.exports={build,buildTabletop,validate,physicalTotals,allowed,statuses};
