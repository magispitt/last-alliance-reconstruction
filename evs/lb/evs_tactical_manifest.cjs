"use strict";
// Explicit tactical policy for the v47a EVS reconstruction. Not a new historical roster.
const C=require("./native_core.cjs"),R=require("./native_troop_ratio.cjs");
const clone=x=>JSON.parse(JSON.stringify(x)),ok=(v,m)=>{if(!v)throw Error(m)},integer=n=>Number.isSafeInteger(n)&&n>=0;
const effects={
 giant:{perM:50,offense:true,defense:false,cost:1,range:0},
 beast:{perM:250,offense:true,defense:false,cost:1,range:0},
 flyer:{perM:10,offense:true,defense:false,cost:1,range:1},
 mountedFlight:{perM:null,offense:true,defense:false,cost:1,range:1,chargesPerAsset:1},
 swarm:{perM:10,offense:false,defense:true,cost:0,range:0},
 artillery:{perM:10,offense:true,defense:false,cost:1,range:0,stationary:true},
 magic:{perM:10,offense:true,defense:true,cost:1,range:0},
 eliteBeast:{perM:10,offense:true,defense:false,cost:1,range:0},
 unique:{perM:null,offense:true,defense:false,cost:1,range:0,chargesPerAsset:1},
 dragon:{perM:null,offense:true,defense:false,cost:1,range:1,chargesPerAsset:1},
 magicDragon:{perM:null,offense:true,defense:true,cost:1,range:1,chargesPerAsset:2},
 heroMagic:{perM:null,offense:true,defense:true,cost:1,range:0,chargesPerAsset:1},
 heroCombat:{perM:null,offense:true,defense:false,cost:1,range:0,chargesPerAsset:1}
};
const codeOf={giant:"AHI",beast:"ALC"};
const crewPer={dball:10,avenger:10,treb:3,siege:10,cat:3,ram:3,mum:13,chariot:2,chariotking:2};
function special(r){
 if(["troll","tchief","tdrum","cave"].includes(r.id))return{kind:"giant",modes:["counter","support","encounter"]};
 if(["pack","werewolf"].includes(r.id))return{kind:"beast",modes:["counter","support","encounter"]};
 if(r.id==="marauder")return{kind:"marauder",modes:["encounter"]};
 if(r.id==="mumcrew")return{kind:"crew",modes:["package"]};
 if(r.unit==="engine")return r.id==="ram"?{kind:"ram",modes:["siege","encounter"],crewPer:crewPer[r.id]}:{kind:"artillery",modes:["support","siege","encounter"],crewPer:crewPer[r.id],requiresTroll:r.id==="cat"};
 throw Error("unclassified special asset "+r.id);
}
function independent(r){
 let a=r.asset;
 if(r.status==="not committed to field combat")return{kind:"nonfield",modes:["reserve"]};
 if(["Ents","Entwives","Wild Trolls / Stone-troll analogue","Stone Giants"].includes(a))return{kind:"giant",modes:["counter","support","encounter"]};
 if(a==="Ordinary giant spiders")return{kind:"beast",modes:["counter","support","encounter"]};
 if(a==="Great Eagles")return{kind:"flyer",modes:["support","encounter"]};
 if(a==="Fell Beasts")return{kind:"mount",modes:["package","encounter"]};
 if(a==="Bat Swarm")return{kind:"swarm",modes:["support","encounter"]};
 if(a==="Great Dragons — ordinary profile")return{kind:"dragon",modes:["support","encounter"]};
 if(a==="Great Dragons — magic upgrade")return{kind:"magicDragon",modes:["support","encounter"]};
 if(["Spider Queen candidates","Lesser Drakes / Cave Drake analogue"].includes(a))return{kind:"eliteBeast",modes:["support","encounter"]};
 if(a==="Spider Broodlings")return{kind:"broodling",modes:["encounter"],note:"No separately purchased field profile; require parent encounter."};
 if(["Treebeard","Shelob","Durin's Bane","Unnamed Balrog"].includes(a))return{kind:"unique",modes:["support","encounter"]};
 if(["Watcher-type creature","Watcher in the Water","Nameless Things / Dweller in Dark","Vampire agents","Castellan-like guardians","Shades"].includes(a))return{kind:"local",modes:["encounter"],note:"No field mobilisation presumed; SBG/WotR local engagement."};
 throw Error("unclassified independent asset "+a);
}
function catalog(ledger){
 let out=[],add=(row)=>{ok(integer(row.quantity)&&row.quantity>0,"invalid source quantity");out.push(row)};
 for(let f of ledger.factions){
  for(let r of f.nativeAssets)add({id:"native:"+f.faction+":"+r.row,sourceRow:r.row,faction:f.faction,profile:r.id,label:r.role,quantity:r.quantity,kind:r.type==="IEL"?"mumak":"chariot",code:r.type,crewPer:crewPer[r.id],modes:["counter","encounter"],conditional:false});
  for(let r of f.specialAssets)add({id:"special:"+f.faction+":"+(r.source??"main")+":"+r.row,sourceRow:r.row,faction:f.faction,profile:r.id,label:r.role,quantity:r.quantity,conditional:false,...special(r)});
  // These companion rows are derived from the already conserved personnel pools;
  // they are not added to ordinary combat manpower or new gross inventory.
  for(let r of [...f.nativeAssets.filter(r=>r.type==="ACH"),...f.specialAssets.filter(r=>r.unit==="engine")]){
   add({id:"crew:"+f.faction+":"+r.row,sourceRow:r.row,faction:f.faction,profile:r.id,label:r.role+" existing support crew",quantity:r.quantity*crewPer[r.id],kind:"crew",modes:["package"],conditional:false,derived:true});
  }
  for(let r of f.heroes){
   let name=r.role.split(" (")[0],g=ledger.generals.find(g=>g[0]===name),magic=["Sauron","Galadriel","Elrond","Celebrimbor"].includes(name);
   add({id:"hero:"+f.faction+":"+r.row,sourceRow:r.row,faction:f.faction,profile:r.id,label:r.role,quantity:r.quantity,kind:"hero",generalCode:g?.[1]??null,generalNote:g?.[3]??null,magic,modes:[...(g?["general"]:[]),"support","encounter"],conditional:false});
  }
  for(let r of f.attachments){
   let administrative=/Scribe/i.test(r.role),marauder=/Marauder/i.test(r.role),magic=/Stormcaller|Shaman|War Priest/i.test(r.role);
   add({id:"personnel:"+f.faction+":"+(r.source??"main")+":"+r.row,sourceRow:r.row,faction:f.faction,profile:f.faction==="Dunlending ancestors"&&r.source==="remainder"&&r.row===8&&r.id==="rider"?"dunhorse":r.id,label:r.role,quantity:r.quantity,conditional:false,kind:administrative?"administrative":marauder?"marauderCrew":magic?"magic":"embedded",includedInOrdinary:!administrative&&!marauder,modes:administrative?["reserve"]:marauder?["package"]:magic?["embedded","support","encounter"]:["embedded","encounter"]});
  }
  if(f.audit.mountedRiderSlots)add({id:"mounts:"+f.faction,faction:f.faction,label:"Conventional mounted rider slots (not additional creatures)",quantity:f.audit.mountedRiderSlots,kind:"pairedMount",modes:["embedded"],conditional:false});
 }
 for(let r of ledger.independent)add({id:"independent:"+r.sourceRow,sourceRow:r.sourceRow,faction:r.region,label:r.asset,quantity:r.quantity,conditional:true,...independent(r)});
 ok(new Set(out.map(r=>r.id)).size===out.length,"duplicate tactical catalog ID");
 return out;
}
function budget(kind,quantity,M){let e=effects[kind];ok(e&&integer(quantity)&&quantity>0&&Number.isFinite(M)&&M>=1,"invalid support budget");return Math.min(4,e.perM===null?quantity*e.chargesPerAsset:Math.floor(4*quantity/(e.perM*M)))}
function prepare(ledger,config,request){
 let M=request.M,rows=catalog(ledger),index=new Map(rows.map(r=>[r.id,r])),committed=new Map(),used=new Map(),units=clone(config.units),generals=clone(config.generals??[]),supports=[],packets=[],assignments=[],targets=new Set();
 ok(Number.isFinite(M)&&M>=1&&Array.isArray(request.commitments)&&Array.isArray(request.allocations)&&Number.isFinite(request.maxDistortion??0)&&(request.maxDistortion??0)>=0&&(request.maxDistortion??0)<=.25,"invalid tactical request");
 ok(!config.evsTactical&&!config.experimentalSupport?.length&&!units.some(u=>u.experimentalCreature||u.evsAsset),"scenario already adapted");
 for(let c of request.commitments){
  let r=index.get(c.stockId);ok(r&&!committed.has(r.id)&&integer(c.quantity)&&c.quantity>0&&c.quantity<=r.quantity&&[0,1].includes(c.side)&&typeof c.locationEvidence==="string"&&c.locationEvidence.trim(),"invalid or duplicate commitment");
  ok(!r.conditional||c.mobilizationConfirmed===true,"conditional stock needs explicit mobilization");
  committed.set(r.id,{...c});
 }
 function take(parts,side,mode){
  ok(Array.isArray(parts)&&parts.length&&new Set(parts.map(p=>p.stockId)).size===parts.length,"missing or duplicate packet parts");
  return parts.map(p=>{let c=committed.get(p.stockId),r=index.get(p.stockId);
   ok(c&&r&&c.side===side&&integer(p.quantity)&&p.quantity>0&&r.modes.includes(mode),"invalid or wrong-side allocation "+p.stockId+" "+mode);
   let n=(used.get(r.id)??0)+p.quantity;ok(n<=c.quantity,"stock overallocated "+r.id);used.set(r.id,n);return{...r,quantity:p.quantity};
  });
 }
 function takeCrew(a,p,crew){
  const t=take(a.crewParts,a.side,"package");
  ok(t.every(x=>x.kind==="crew")&&t.reduce((n,x)=>n+x.quantity,0)===crew,"crew quantity mismatch");
  for(let r of p){let matched=t.filter(x=>x.faction===r.faction&&(r.kind==="mumak"?x.profile==="mumcrew":x.profile===r.profile&&x.sourceRow===r.sourceRow));
   let expected=p.filter(x=>x.faction===r.faction&&(r.kind==="mumak"||x.sourceRow===r.sourceRow)).reduce((n,x)=>n+x.quantity*x.crewPer,0);
   ok(matched.reduce((n,x)=>n+x.quantity,0)===expected,"crew not from matching source pool");
  }
  return t;
 }
 function target(id,side){let u=units.find(u=>u.id===id);ok(u&&u.side===side,"missing/wrong-side host");return u}
 function support(id,kind,host,parts,q,boundGeneral=null,allocationId=id){
  ok(!supports.some(s=>s.id===id)&&host&&!host.evsAsset,"invalid support host");let charges=budget(kind,q,M);
  ok(charges>0,"below whole support charge at this scale; use smaller encounter or retain reserve");
  supports.push({id,allocationId,kind,host:host.id,side:host.side,parts:clone(parts),quantity:q,budget:charges,boundGeneral});
 }
 for(let a of request.allocations){
  ok(typeof a.id==="string"&&a.id&&!targets.has(a.id)&&[0,1].includes(a.side),"duplicate allocation or invalid side");targets.add(a.id);
  let p=take(a.parts,a.side,a.mode),q=p.reduce((n,r)=>n+r.quantity,0),kind=p[0].kind;ok(p.every(r=>r.kind===kind),"mixed incompatible packet");
  let record={id:a.id,mode:a.mode,side:a.side,parts:p,quantity:q};
  if(a.mode==="counter"){
   let u=target(a.target,a.side);ok(!u.evsAsset&&!supports.some(s=>s.host===u.id),"counter reused or already a support host");
   let nominal,crew=0,escort=0,draught=null,packageParts=[];
   if(kind==="giant"||kind==="beast"){ok(u.code===codeOf[kind],"wrong creature analogue");nominal=effects[kind].perM*M;}
   else{
    ok((kind==="mumak"&&u.code==="IEL")||(kind==="chariot"&&u.code==="ACH"),"wrong native asset analogue");
    let ratio=R.ratio(u.code,M,{allowExtrapolation:true,escorted:!!a.escorted,horsesPerVehicle:a.horsesPerVehicle});
    nominal=kind==="mumak"?ratio.elephants:ratio.chariots;crew=q*p[0].crewPer;
    ok(a.crewConfirmed===crew&&typeof a.crewEvidence==="string"&&a.crewEvidence.trim(),"exact crew confirmation required");
    packageParts=takeCrew(a,p,crew);
    if(kind==="chariot"){draught=q*a.horsesPerVehicle;ok(a.draughtConfirmed===draught&&typeof a.draughtEvidence==="string"&&a.draughtEvidence.trim(),"explicit draft team confirmation required")}
    if(a.escorted){ok(kind==="mumak","only elephants escorted");escort=q*50;ok(a.escortConfirmed===escort&&a.escortsDeducted===true&&typeof a.escortEvidence==="string"&&a.escortEvidence.trim(),"escort deduction must be explicit")}
   }
   let distortion=q/nominal-1,tolerance=request.maxDistortion??0;ok(Number.isFinite(tolerance)&&tolerance>=0&&tolerance<=.25&&Math.abs(distortion)<=tolerance+1e-9,"packet outside explicit scale tolerance");
   record={...record,target:u.id,nominal,distortion,crew,draught,escort,packageParts,crewEvidence:a.crewEvidence??null,draughtEvidence:a.draughtEvidence??null,escortEvidence:a.escortEvidence??null};
   u.evsAsset={id:a.id,kind,quantity:q};u.experimentalCreature={kind,quantity:q,stockId:a.id};packets.push(record);
  }else if(a.mode==="support"){
   let u=target(a.target,a.side),effect=kind;
   if(kind==="hero"){ok(p.length===1&&q===1,"one named hero/champion per support");effect=p[0].magic?"heroMagic":"heroCombat"}
   if(["giant","artillery"].includes(kind))ok(C.type(u)==="HI","giants and artillery support require a heavy-infantry host");
   if(kind==="magic"){ok(a.includedInHost===true&&p.every(x=>x.includedInOrdinary),"embedded specialists must already belong to host manpower")}
   if(kind==="artillery"){
    let crew=p.reduce((n,x)=>n+x.quantity*x.crewPer,0);ok(a.crewConfirmed===crew&&typeof a.crewEvidence==="string"&&a.crewEvidence.trim(),"artillery crew confirmation required");record.crew=crew;record.crewEvidence=a.crewEvidence;record.packageParts=takeCrew(a,p,crew);
    let trolls=p.filter(x=>x.requiresTroll).reduce((n,x)=>n+x.quantity,0);
    if(trolls){let t=take(a.trollParts,a.side,"support");ok(t.every(x=>x.kind==="giant"&&x.profile==="troll")&&t.reduce((n,x)=>n+x.quantity,0)===trolls,"one existing Mordor Troll per catapult");record.packageParts.push(...t);}
   }
   if(kind==="marauder"){
    let t=take(a.riderParts,a.side,"package");ok(t.every(x=>x.kind==="marauderCrew")&&t.reduce((n,x)=>n+x.quantity,0)===q*3,"three existing riders per Marauder");record.packageParts=t;effect="eliteBeast";
   }
   support(a.id,effect,u,p,q);record.target=u.id;
  }else if(a.mode==="general"){
   ok(kind==="hero"&&q===1&&p[0].generalCode,"invalid named general");
   let g=generals.find(g=>g.id===a.target);ok(g&&g.side===a.side&&!assignments.some(x=>x.mode==="general"&&x.target===g.id),"invalid/reused general");
   ok(g.code===p[0].generalCode||p[0].label==="Sauron"&&g.code==="IC","general grade not in prior proposal");record.target=g.id;
   if(a.magicHost!==undefined){ok(p[0].magic,"hero has no magic proposal");let u=target(a.magicHost,a.side);support(a.id+":magic","heroMagic",u,p,1,g.id,a.id);record.magicHost=u.id}
   if(a.heroicHost!==undefined){ok(!p[0].magic&&a.magicHost===undefined,"heroic rather than magical intervention");let u=target(a.heroicHost,a.side);support(a.id+":heroic","heroCombat",u,p,1,g.id,a.id);record.heroicHost=u.id}
   if(a.mountParts){let t=take(a.mountParts,a.side,"package");ok(t.length===1&&t[0].kind==="mount"&&t[0].quantity===1&&a.riderEligibleConfirmed===true&&typeof a.mountEvidence==="string"&&a.mountEvidence.trim(),"conditional mount requires explicit eligible rider evidence");record.packageParts=t;ok(a.magicHost===undefined&&a.heroicHost===undefined,"one exceptional support mode per general");let u=target(a.flightHost,a.side);support(a.id+":flight","mountedFlight",u,t,1,g.id,a.id);record.flightHost=u.id;record.mountEvidence=a.mountEvidence;}
  }else if(a.mode==="embedded"){ok(a.includedInHost===true,"embedded asset already included, not a second unit");let u=target(a.target,a.side);if(kind==="pairedMount"){ok(["HC","LC"].includes(C.type(u)),"mounts require mounted counter");ok(!assignments.some(x=>x.mode==="embedded"&&x.target===u.id&&x.parts[0].kind==="pairedMount"),"duplicate mount allocation to counter");let nominal=R.ratio(u.code,M,{allowExtrapolation:true}).riders;ok(q<=nominal*(1+(request.maxDistortion??0)),"too many mounts for counter");}record.target=u.id;}
  else if(a.mode==="encounter"||a.mode==="siege"){ok(["SBG","WotR"].includes(a.system)&&typeof a.reason==="string"&&a.reason.trim(),"explicit encounter/siege handoff");record.system=a.system;record.reason=a.reason;
   if(kind==="broodling"){ok(typeof a.parentEncounter==="string"&&a.parentEncounter,"broodlings require parent encounter");record.parentEncounter=a.parentEncounter;}
   if(kind==="ram"||kind==="artillery"||kind==="mumak"||kind==="chariot"){
    let crew=p.reduce((n,x)=>n+x.quantity*x.crewPer,0);ok(a.crewConfirmed===crew&&typeof a.crewEvidence==="string"&&a.crewEvidence.trim(),"explicit encounter crew required");record.crew=crew;record.crewEvidence=a.crewEvidence;record.packageParts=takeCrew(a,p,crew);
    let trolls=p.filter(x=>x.requiresTroll).reduce((n,x)=>n+x.quantity,0);if(trolls){let t=take(a.trollParts,a.side,"support");ok(t.every(x=>x.kind==="giant"&&x.profile==="troll")&&t.reduce((n,x)=>n+x.quantity,0)===trolls,"one existing Troll per catapult");record.packageParts.push(...t);}
    if(kind==="chariot"){ok([2,4].includes(a.horsesPerVehicle)&&a.draughtConfirmed===q*a.horsesPerVehicle&&typeof a.draughtEvidence==="string"&&a.draughtEvidence.trim(),"explicit encounter draft team required");record.draught=a.draughtConfirmed;record.draughtEvidence=a.draughtEvidence}
   }
   if(kind==="marauder"){let t=take(a.riderParts,a.side,"package");ok(t.every(x=>x.kind==="marauderCrew")&&t.reduce((n,x)=>n+x.quantity,0)===q*3,"three existing riders per Marauder");record.packageParts=t;}
  }
  else if(a.mode==="reserve"){record.reason=a.reason??"not field deployed";}
  else throw Error("package source must be assigned through its consuming asset");
  assignments.push(record);
 }
 for(let a of assignments.filter(a=>a.parts[0].kind==="broodling")){
  let parent=assignments.find(x=>x.id===a.parentEncounter);
  ok(parent&&parent.mode==="encounter"&&parent.side===a.side&&parent.system===a.system&&parent.parts.every(p=>["Shelob","Spider Queen candidates"].includes(p.label)&&a.parts.every(x=>x.faction===p.faction)),"broodling parent must be a same-region queen or Shelob encounter");
 }
 // All native special counters must be explicitly allocated; no accidental anonymous elephants/chariots.
 ok(units.every(u=>!["EL","CH"].includes(C.type(u))||u.evsAsset),"unmanifested native special counter");
 // No independent packet may also host an attachment (regardless of allocation order).
 ok(supports.every(s=>!units.find(u=>u.id===s.host).evsAsset),"independent creature cannot host support");
 let audit=[...committed].map(([id,c])=>({stockId:id,sourceQuantity:index.get(id).quantity,committed:c.quantity,assigned:used.get(id)??0,unrepresented:c.quantity-(used.get(id)??0),side:c.side,locationEvidence:c.locationEvidence}));
 return {...clone(config),units,generals,evsTactical:{schema:"EVS-tactical-v1",M,extrapolated:M>8,assignments,supports,packets,audit,policy:"Provisional explicit LB adaptation; no inventory mutation or inferred fates."}};
}
function disposition(state){
 ok(state.ended&&state.evsTactical,"completed adapted battle required");let m=state.evsTactical;
 return {assignments:m.assignments.map(a=>({...clone(a),tacticalStatus:a.target?(a.mode==="general"?state.generals.find(g=>g.id===a.target)?.status:state.units.find(u=>u.id===a.target)?.status)??null:null,assetFate:"unassessed",supportUsed:m.supports.filter(s=>s.allocationId===a.id).reduce((n,s)=>n+s.used,0)})),audit:clone(m.audit),pendingHandoffs:m.assignments.filter(a=>["encounter","siege"].includes(a.mode)).map(a=>clone(a)),note:"No deaths, injuries, crew losses, mount losses or campaign availability inferred."};
}
module.exports={crewPer,catalog,effects,budget,prepare,disposition};
if(require.main===module){const fs=require("node:fs"),ledger=require("../reference/v47a_lb_reconstruction.json");if(!process.argv[2])process.stdout.write(JSON.stringify(catalog(ledger),null,2)+"\n");else{let x=JSON.parse(fs.readFileSync(process.argv[2],"utf8"));process.stdout.write(JSON.stringify(prepare(ledger,x.config,x.request),null,2)+"\n")}}
