// Generated from evs/lb; do not edit. See build_browser.cjs.
globalThis.EVSRegister("evs_tactical_manifest.cjs",function(module,exports,require){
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
module.exports={catalog,effects,budget,prepare,disposition};
if(require.main===module){const fs=require("node:fs"),ledger=require("../reference/v47a_lb_reconstruction.json");if(!process.argv[2])process.stdout.write(JSON.stringify(catalog(ledger),null,2)+"\n");else{let x=JSON.parse(fs.readFileSync(process.argv[2],"utf8"));process.stdout.write(JSON.stringify(prepare(ledger,x.config,x.request),null,2)+"\n")}}

});
globalThis.EVSRegister("manual_session.cjs",function(module,exports,require){
"use strict";
function manualSession(game){
 const clone=x=>JSON.parse(JSON.stringify(x)),ok=(v,m)=>{if(!v)throw Error(m)},same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),alive=u=>["fresh","spent"].includes(u.status);
 function create(config){return{schema:"LB-manual-session-v1",config:clone(config),state:game.create(config),journal:[]}}
 function view(session){let s=session.state;return{turn:s.turn,side:s.side,phase:s.phase,commands:s.commands,ended:s.ended,fieldLoser:s.fieldLoser,nextSide:s.ended?null:s.order[s.orderIndex],blockedAttacks:s.blockedAttacks,pending:s.pending??null,board:Array.from({length:4},(_,r)=>Array.from({length:5},(_,c)=>{let z=r*5+c;return{zone:z,terrain:s.terrain[z]??[],lead:s.leads[z]??null,units:s.units.filter(u=>alive(u)&&u.zone===z).map(u=>({id:u.id,code:u.code,side:u.side,facing:u.facing,status:u.status,activated:u.activated})),generals:s.generals.filter(g=>g.status==="active"&&(g.code[1]==="L"?s.units.find(u=>u.id===g.guardId)?.zone:g.zone)===z).map(g=>({id:g.id,code:g.code,side:g.side,activated:g.activated,activationLeft:g.activationLeft,attackLeft:g.attackLeft}))}})),undeployed:s.units.filter(u=>alive(u)&&u.zone===null),removed:s.units.filter(u=>!alive(u)).map(u=>({id:u.id,status:u.status,departure:u.departure??null})),score:game.score(s),...(s.evsTactical?{specialSupport:s.evsTactical.supports.map(x=>({id:x.id,kind:x.kind,host:x.host,side:x.side,budget:x.budget,remaining:x.remaining,used:x.used})),specialPackets:s.evsTactical.packets.map(x=>({id:x.id,target:x.target,quantity:x.quantity,crew:x.crew})),handoffs:s.evsTactical.assignments.filter(x=>["encounter","siege"].includes(x.mode)).map(x=>({id:x.id,system:x.system,reason:x.reason}))}:{})}}
 function apply(session,command,provider=()=>{throw Error("decision required")}){
  ok(command&&typeof command==="object"&&!Array.isArray(command),"command object required");
  const s=clone(session.state),decisions=[];
  const ask=(kind,context)=>{let prompt={kind,context:clone(context)},answer=provider(clone(prompt),clone(s));ok(answer!==undefined,"missing answer for "+kind);decisions.push({prompt,answer:clone(answer)});return clone(answer)};
  const choose=(kind,us,z)=>us.length===1?us[0].id:ask(kind,{zone:z,eligible:us});
  const boolean=(kind,context)=>{let b=ask(kind,context);ok(typeof b==="boolean","boolean decision required");return b};
  let result;
  switch(command.kind){
   case "begin":result=game.begin(s,command.roll,command.weatherRoll,command.options??{});break;
   case "activate":result=game.activate(s,command.ids,command.actions,command.options??{});break;
   case "commander":result=game.moveCommander(s,command.id,command.zone);break;
   case "finish":result=game.finish(s,{chooseLead:(us,z)=>choose("lead",us,z)});break;
   case "attack":result=game.attack(s,context=>ask("attacker",context),{die:()=>ask("die",{}),chooseDefender:(us,z)=>choose("defender",us,z),chooseAllOut:context=>boolean("allOut",context),chooseRally:context=>boolean("rally",context),chooseSupport:context=>ask("support",context),advance:context=>ask("advance",context)});break;
   default:throw Error("unknown command "+command.kind)
  }
  let entry={command:clone(command),decisions,result:result===undefined?null:clone(result)};
  session.state=s;session.journal.push(entry);return clone(entry)
 }
 function exportSession(session){return{schema:session.schema,config:clone(session.config),journal:clone(session.journal),finalState:clone(session.state)}}
 function replay(document){
  ok(document?.schema==="LB-manual-session-v1"&&Array.isArray(document.journal),"unsupported session format");
  let session=create(document.config);
  for(let event of document.journal){ok(Array.isArray(event.decisions),"missing decision transcript");let i=0;let actual=apply(session,event.command,prompt=>{let item=event.decisions[i++];ok(item&&same(item.prompt,prompt),"transcript prompt mismatch at decision "+i);return item.answer});ok(i===event.decisions.length,"unused decision transcript");ok(same(actual,event),"transcript result mismatch")}
  if(document.finalState!==undefined)ok(same(session.state,document.finalState),"final state mismatch");return session
 }
 function preview(session,command){ok(command.kind==="activate","preview only supports activation");let copy={state:clone(session.state),journal:[]};return apply(copy,command).result}
 return{create,view,apply,exportSession,replay,preview}
}
module.exports=manualSession(require("./native_game.cjs"));

module.exports.withGame=manualSession;

});
globalThis.EVSRegister("native_game.cjs",function(module,exports,require){
"use strict";
// Manual free-manoeuvre prototype; scythed chariot removal integrated, edge cases remain under audit.
function makeGame(core,board,experiment=null){
 const clone=x=>JSON.parse(JSON.stringify(x)),ok=(v,m)=>{if(!v)throw Error(m)},alive=u=>u&&["fresh","spent"].includes(u.status),fresh=u=>u.status==="fresh",levy=u=>u.code[0]==="L",sub=u=>u.code.slice(1),valid=z=>Number.isInteger(z)&&z>=0&&z<20;
 const by=(s,id)=>s.units.find(u=>u.id===id),army=(s,i)=>s.units.filter(u=>u.side===i),at=(s,z,i)=>valid(z)?s.units.filter(u=>alive(u)&&u.zone===z&&(i===undefined||u.side===i)):[];
 const terrain=(s,z,...tags)=>tags.some(t=>(s.terrain[z]??[]).includes(t)),distance=(a,b)=>Math.abs(a%5-b%5)+Math.abs(Math.floor(a/5)-Math.floor(b/5));
 const surrounded=(s,u)=>{let e=[0,1,2,3].map(f=>at(s,board.step(u.zone,f),1-u.side).length>0);return e[0]&&e[2]||e[1]&&e[3]};
 const value=us=>us.filter(alive).reduce((n,u)=>n+core.value(u),0);
 // Record removal cause independently of LB status: voluntary spent exits are also
 // "routed" under native rules. No automatic additional combat or casualty effects.
 function depart(s,u,status,cause){let z=u.zone,nearby=valid(z)?board.near(z).flatMap(w=>at(s,w,1-u.side)):[];u.departure={cause,turn:s.turn,actingSide:s.side,serial:s.serial,zone:z,wasSpent:!fresh(u),encircled:valid(z)?surrounded(s,u):false,adjacentEnemyMounted:nearby.filter(v=>["HC","LC","CH"].includes(core.type(v))).map(v=>v.id)};u.status=status}

 const generals=(s,side)=>s.generals.filter(g=>g.side===side),activeG=g=>g.status==="active",genZone=(s,g)=>g.code[1]==="L"?by(s,g.guardId)?.zone??null:g.zone;
 const supported=(s,g)=>activeG(g)&&!g.shavePending;
 const total=(s,i)=>value(army(s,i))+generals(s,i).filter(activeG).reduce((n,g)=>n+core.generalValue(g),0);
 function lose(s,g,status,reason){if(!activeG(g))return;g.status=status;g.lossReason=reason;s.history.push({event:"generalLoss",id:g.id,status,reason,turn:s.turn,side:s.side})}
 function checkGuards(s){for(let g of s.generals.filter(activeG))if(g.code[1]==="L"&&!alive(by(s,g.guardId)))lose(s,g,"lost","guard removed")}
 function lossAt(s,z,side){checkGuards(s);if(valid(z)&&!at(s,z,side).length)for(let g of generals(s,side).filter(g=>activeG(g)&&g.code[1]==="C"&&g.zone===z))lose(s,g,"lost","all units in zone removed")}
 function pay(s,cost,z){let gs=generals(s,s.side).filter(g=>supported(s,g)&&!g.activated&&g.startZone===z);ok(s.commands+gs.reduce((a,g)=>a+(g.activationLeft??0),0)>=cost,"insufficient commands");for(let g of gs){let x=Math.min(cost,g.activationLeft??0);g.activationLeft-=x;cost-=x}s.commands-=cost}
 function genConflict(s,g,z){return valid(z)&&s.generals.some(v=>v!==g&&v.side===g.side&&activeG(v)&&genZone(s,v)===z)}
 function bonusPlan(s,orders,p,offset=0){let g=s.generals.find(g=>g.id===p.general&&supported(s,g)),remaining=g?.attackLeft??0,paid=0;let plan=orders.map((o,i)=>{let u=by(s,o.id),cost=core.bonusCost(u,i+offset===0),n=0;if(g&&remaining>=cost)n=1;if(i+offset===0&&g?.guardId===u.id&&remaining>=2*cost)n=2;if(o.bonus)n=Math.max(1,n);let use=Math.min(remaining,n*cost);remaining-=use;paid+=n*cost-use;return {n,use,paid:n*cost-use}});ok(paid<=s.commands,"attack bonuses exceed commands");return plan}

 function lead(s,z,chooser){let us=at(s,z);if(!us.length){delete s.leads[z];return null}let chariots=us.filter(u=>sub(u)==="SCH"),forced=us.filter(u=>core.type(u)==="LI"&&!fresh(u)&&at(s,board.step(z,(u.facing+2)%4),1-u.side).some(e=>board.step(e.zone,e.facing)===z));let eligible=chariots.length?chariots:forced.length?forced:us.filter(u=>core.type(u)!=="LI"||fresh(u));if(!eligible.length)eligible=us;let choice=chooser?.(clone(eligible),z);let u=choice?eligible.find(x=>x.id===choice):eligible.find(fresh)??eligible[0];ok(u,"invalid lead");s.leads[z]=u.id;return u}
 const currentLead=(s,z,chooser)=>{let u=by(s,s.leads[z]);return alive(u)&&u.zone===z?u:lead(s,z,chooser)};
 function validate(s){ok(new Set(s.units.map(u=>u.id)).size===s.units.length,"duplicate ids");for(let z=0;z<20;z++){let us=at(s,z);ok(!us.length||us.every(u=>u.side===us[0].side&&u.facing===us[0].facing),"zone side or facing mismatch");ok(us.reduce((n,u)=>n+(levy(u)?2:1),0)<=board.cap(s,z),"stacking");ok(!us.length||!terrain(s,z,"impassable"),"impassable occupation")}for(let g of s.generals){ok(/^(?:[UAIB][LC]|TL)$/.test(g.code)&&[0,1].includes(g.side)&&typeof g.id==="string"&&g.id.length>0&&(g.zone===null||valid(g.zone)),"invalid general");if(g.code[1]==="L")ok(by(s,g.guardId)?.side===g.side,"invalid guard");if(activeG(g)&&valid(genZone(s,g)))ok(!genConflict(s,g,genZone(s,g)),"general stacking conflict")}return true}
 function end(s){checkGuards(s);for(let side=0;side<2;side++)if(core.breakWeight(army(s,side))<3){for(let u of army(s,side).filter(alive))depart(s,u,fresh(u)?"withdrawn":"routed","army-break");for(let g of generals(s,side))lose(s,g,"lost","army broke");s.ended=true;s.fieldLoser=side;return true}return false}
 function create(cfg){let s={turn:cfg.startTurn??1,side:null,order:[...(cfg.order??[0,1])],scenarioOrder:[...(cfg.order??[0,1])],orderIndex:0,serial:0,phase:"ready",commands:0,ended:false,fieldLoser:null,AL:cfg.AL??4,terrain:clone(cfg.terrain??{}),keyZones:clone(cfg.keyZones??[7,12]),campZones:clone(cfg.campZones??[null,null]),campEver:[false,false],fatigued:clone(cfg.fatigued??[false,false]),surprised:clone(cfg.surprised??[false,false]),wet:cfg.wet??false,overcast:cfg.overcast??false,dust:cfg.dust??false,units:clone(cfg.units),generals:clone(cfg.generals??[]),leads:{},history:[],reversed:false,previousAttacks:[],blockedAttacks:[],previousSide:null,startLeads:{}};ok(Number.isInteger(s.turn)&&s.turn>=1&&s.turn<=10&&[3,4,5].includes(s.AL),"invalid scenario turn or attack limit");for(let u of s.units){ok(core.validCode(u.code)&&[0,1].includes(u.side)&&typeof u.id==="string"&&u.id.length>0,"invalid unit");u.status=u.status??"fresh";u.zone=u.zone??null;u.facing=u.facing??null;ok(["fresh","spent","withdrawn","routed","shattered"].includes(u.status)&&(u.zone===null?u.facing===null:valid(u.zone)&&[0,1,2,3].includes(u.facing)),"invalid unit status or placement");u.activated=false;u.entered=-2;u.exposure={attacks:0,allOut:0,hitsReceived:0,hitsNegated:0};}for(let g of s.generals){g.status=g.status??"active";g.zone=g.zone??null;g.closeShave=false;g.shavePending=false;g.activated=false;g.activationLeft=0;g.attackLeft=0}
 ok(s.order.length===2&&new Set(s.order).size===2&&s.order.every(x=>[0,1].includes(x)),"invalid player order");
 ok(s.terrain&&typeof s.terrain==="object"&&!Array.isArray(s.terrain)&&Object.entries(s.terrain).every(([z,t])=>String(Number(z))===z&&valid(Number(z))&&Array.isArray(t)&&new Set(t).size===t.length&&t.every(x=>["clear","river","stream","shoreline","marsh","woods","hill","camp","fortifiedCamp","impassable"].includes(x))),"invalid terrain");
 ok(Array.isArray(s.keyZones)&&s.keyZones.length===2&&s.keyZones.every((z,i)=>valid(z)&&Math.floor(z/5)===i+1&&z%5>=1&&z%5<=3),"invalid key zones");
 // A camp tag and its side-specific location must identify the same zone.
 // When campZones is omitted, derive it from the native terrain map.
 let taggedCamps=[0,1].map(i=>Object.keys(s.terrain).map(Number).filter(z=>Math.floor(z/5)===i*3&&z%5>=1&&z%5<=3&&terrain(s,z,"camp","fortifiedCamp")));
 ok(Object.keys(s.terrain).map(Number).filter(z=>terrain(s,z,"camp","fortifiedCamp")).length===taggedCamps.flat().length&&taggedCamps.every(a=>a.length<=1)&&taggedCamps.flat().every(z=>!terrain(s,z,"impassable")&&!(terrain(s,z,"camp")&&terrain(s,z,"fortifiedCamp"))),"invalid camp terrain");
 if(cfg.campZones===undefined)s.campZones=taggedCamps.map(a=>a[0]??null);
 ok(Array.isArray(s.campZones)&&s.campZones.length===2&&s.campZones.every((z,i)=>z===(taggedCamps[i][0]??null)),"camp location/terrain mismatch");
 ok([s.fatigued,s.surprised].every(a=>Array.isArray(a)&&a.length===2&&a.every(x=>typeof x==="boolean"))&&[s.wet,s.overcast,s.dust].every(x=>typeof x==="boolean"),"invalid scenario conditions");
 ok(s.generals.every(g=>["active","lost","killed"].includes(g.status)),"invalid general status");
 ok(new Set(s.generals.map(g=>g.id)).size===s.generals.length&&generals(s,0).length<=2&&generals(s,1).length<=2,"general count/id");
 s.initialBrilliant=[0,1].map(i=>generals(s,i).some(g=>g.code[0]==="B"));validate(s);s.initial=[total(s,0),total(s,1)];if(experiment)experiment.initialize(s,cfg);else ok(!cfg.evsTactical&&!cfg.experimentalSupport?.length&&!s.units.some(u=>u.experimentalCreature||u.evsAsset),"experimental creatures require opt-in engine");let initialLeads=cfg.initialLeads??{};ok(initialLeads&&typeof initialLeads==="object"&&!Array.isArray(initialLeads)&&Object.entries(initialLeads).every(([z,id])=>String(Number(z))===z&&valid(Number(z))&&typeof id==="string"&&at(s,Number(z)).some(u=>u.id===id)),"invalid initial lead assignment");
 for(let z=0;z<20;z++)if(at(s,z).length)lead(s,z,()=>initialLeads[z]);end(s);return s}
 function begin(s,roll,weatherRoll,opt={}){ok(!s.ended&&s.phase==="ready","not ready");ok(Number.isInteger(roll)&&roll>=1&&roll<=6,"command die");if(opt.reverse){ok(s.orderIndex===0&&s.turn>1&&!s.reversed&&!s.dust&&!s.initialBrilliant.every(Boolean)&&generals(s,s.order[1]).some(g=>activeG(g)&&g.code[0]==="B"),"illegal initiative reversal");s.order.reverse();s.reversed=true}
 if(s.dust&&s.orderIndex===0&&s.turn>1){ok(Number.isInteger(weatherRoll)&&weatherRoll>=1&&weatherRoll<=6,"dust order die required");s.order=weatherRoll>=4?[...s.scenarioOrder].reverse():[...s.scenarioOrder]}
 s.blockedAttacks=s.previousSide===s.order[s.orderIndex]?[...s.previousAttacks]:[];
 if(s.orderIndex===0&&s.turn>1&&(s.overcast||s.wet)&&weatherRoll===6){s.wet=!s.wet;s.overcast=!s.wet}let side=s.order[s.orderIndex];s.side=side;s.startLeads={...s.leads};for(let z=0;z<20;z++)if(at(s,z,side).length)delete s.leads[z];s.serial++;s.phase="acting";s.attackedZones=[];s.deployedWeight=[0,0];for(let u of army(s,side))u.activated=false;let gs=generals(s,side).filter(activeG);for(let g of gs){g.activated=false;g.startZone=genZone(s,g);g.activationLeft=g.attackLeft=0}
 let eligible=gs.filter(g=>supported(s,g));if(eligible.length===2&&valid(eligible[0].startZone)&&valid(eligible[1].startZone)&&distance(eligible[0].startZone,eligible[1].startZone)===1){let chosen=opt.exemptionGeneral??eligible[0].id;ok(eligible.some(g=>g.id===chosen),"invalid adjacent general selection");eligible=eligible.filter(g=>g.id===chosen)}
 for(let g of eligible)g.activationLeft=g.attackLeft=board.generalExemption(g);
 s.commands=core.commandCount(army(s,side),gs.map(g=>({...g,zone:genZone(s,g)})),roll,{surprised:s.surprised[side],wet:s.wet,dust:s.dust});return s.commands}
 function capture(s,z,side){if(!valid(z))return;let opp=1-side;if(z===s.campZones[opp])s.campEver[side]=true;if(z===(opp===0?2:17)||z===s.campZones[opp]){for(let u of army(s,opp).filter(u=>alive(u)&&u.zone===null))depart(s,u,"withdrawn","deployment-blocked");for(let g of generals(s,opp).filter(g=>activeG(g)&&genZone(s,g)===null))lose(s,g,"lost","rear zone or camp captured");checkGuards(s)}}
 function activate(s,ids,actions,opt={}){ok(s.phase==="acting"&&!s.ended&&!s.pending,"cannot activate");let us=ids.map(id=>by(s,id)),start=us[0]?.zone;ok(us.length&&us.every(u=>u?.side===s.side),"wrong side");ok(Array.isArray(actions)&&actions.length>0,"empty activation");let p=board.activationPlan(s,ids,actions,opt);let attached=generals(s,s.side).filter(g=>activeG(g)&&g.code[1]==="L"&&ids.includes(g.guardId));
 if(opt.commander){let g=generals(s,s.side).find(g=>g.id===opt.commander);ok(g&&activeG(g)&&g.code[1]==="C"&&!g.activated&&g.zone===start,"invalid accompanying commander");attached.push(g)}
 ok(attached.length<=1,"two generals in group");let g=attached[0];if(g){ok(!g.activated,"general already activated");for(let z of [...p.visits,p.zone])ok(!genConflict(s,g,z),"general stacking along path")}
 if(p.attack)ok(!s.attackedZones.includes(p.attack.from)&&!s.blockedAttacks.includes(p.attack.from),"already attacked from zone in consecutive turns");pay(s,p.cost,start);for(let u of us){u.activated=true;let removal=p.removals.find(r=>r.id===u.id);if(removal){u.zone=removal.zone;u.facing=removal.facing;depart(s,u,"withdrawn",removal.reason)}else if(p.exit)depart(s,u,fresh(u)?"withdrawn":"routed","voluntary-exit");else{u.zone=p.zone;u.facing=p.facing;if(start!==p.zone)u.entered=s.serial}}if(g){g.activated=true;if(p.exit)lose(s,g,"lost","left battlefield");else if(g.code[1]==="C")g.zone=p.zone}
 if(start===null)s.deployedWeight[s.side]+=us.reduce((n,u)=>n+(s.turn===1&&s.surprised[s.side]&&["HI","EL"].includes(core.type(u))?2:1),0);for(let z of p.visits)capture(s,z,s.side);if(valid(start)&&s.leads[start]&&!at(s,start,s.side).some(u=>u.id===s.leads[start]))delete s.leads[start];if(valid(p.zone)&&s.leads[p.zone]&&!at(s,p.zone,s.side).some(u=>u.id===s.leads[p.zone]))delete s.leads[p.zone];if(p.attack){s.pending={...p.attack,start,ids:[...p.ids],initialLead:s.startLeads[p.zone],general:g?.id??null};s.attackedZones.push(p.attack.from)}end(s);validate(s);return p}
 function moveCommander(s,id,zone){ok(s.phase==="acting"&&!s.ended&&!s.pending,"not acting");let g=generals(s,s.side).find(g=>g.id===id);ok(g&&activeG(g)&&g.code[1]==="C"&&!g.activated,"commander unavailable");ok(zone===null||valid(zone)&&!terrain(s,zone,"impassable")&&!at(s,zone,1-s.side).length&&!genConflict(s,g,zone),"invalid commander destination");g.activated=true;if(zone===null)lose(s,g,"lost","voluntary withdrawal");else g.zone=zone;validate(s)}
 function territory(s,side){let delta=0;for(let z=6;z<=13;z++){if(z%5===0||z%5===4)continue;let owner=z<10?0:1,w=terrain(s,z,"river")?(z===s.keyZones[owner]?1:.5):z===s.keyZones[owner]?2:1;if(at(s,z,1-owner).length)delta+=owner===side?w:-w}return delta>=2||s.campEver[1-side]}
 function morale(s,side,z,broken,dice,chooser){if(!dice.length)return;let us=army(s,side).filter(alive),opp=army(s,1-side).filter(alive);let base=core.moraleBase(dice,{friendlyOnField:us.filter(u=>valid(u.zone)).length,enemyOnField:opp.filter(u=>valid(u.zone)).length,shattered:army(s,side).filter(u=>u.status==="shattered").length,territoryPenalty:territory(s,side),lostUninspired:generals(s,side).filter(g=>!activeG(g)&&["U","T"].includes(g.code[0])).length,lostBetter:generals(s,side).filter(g=>!activeG(g)&&["A","I","B"].includes(g.code[0])).length});let scores=new Map(us.map(u=>[u.id,core.unitMorale(u,base,u.zone===null?{undeployed:true,timidGuard:generals(s,side).some(g=>activeG(g)&&g.code[0]==="T"&&g.guardId===u.id)}:{timidGuard:generals(s,side).some(g=>activeG(g)&&g.code[0]==="T"&&g.guardId===u.id),generalSupport:generals(s,side).some(g=>supported(s,g)&&valid(genZone(s,g))&&(g.code[0]==="I"&&genZone(s,g)===u.zone||g.code[0]==="B"&&distance(genZone(s,g),u.zone)<=1)),distance:distance(u.zone,z),encircled:surrounded(s,u),adjacentEnemyHoplite:sub(u)==="HO"&&board.near(u.zone).some(w=>at(s,w,1-side).some(v=>sub(v)==="HO"))})]));let events=new Map();function mark(u){if(!valid(u.zone))return;let x=events.get(u.zone)??{li:0,other:0};x[core.type(u)==="LI"?"li":"other"]++;events.set(u.zone,x)}for(let u of broken)mark(u);function flee(u){depart(s,u,u.zone===null||fresh(u)?"withdrawn":"routed","morale-flight");mark(u)}for(let u of us)if(scores.get(u.id)<=-1)flee(u);let change=true;while(change){change=false;for(let u of us.filter(alive)){let e=events.get(u.zone);if(scores.get(u.id)===0&&e&&(e.other||e.li>=2||e.li&&core.type(u)==="LI")){flee(u);change=true}}}for(let w of events.keys()){lossAt(s,w,side);currentLead(s,w,chooser)}checkGuards(s);s.history.push({event:"morale",side,base,dice,withdrawals:us.filter(u=>!alive(u)).map(u=>u.id)})}
 function attack(s,orders,{die,chooseDefender,chooseAllOut,chooseRally,chooseSupport,advance=[]}={}){
  ok(s.phase==="acting"&&s.pending&&!s.ended,"no pending attack");ok(typeof die==="function","dice callback required");
  const roll=()=>{let d=die();ok(Number.isInteger(d)&&d>=1&&d<=6,"invalid die");return d};
  let p=s.pending,side=s.side,other=1-side,from=p.from,to=p.to,us=p.ids.map(id=>by(s,id)),sequential=typeof orders==="function",decision=sequential?orders:null;if(sequential)orders=[];if(!sequential){ok(orders.length&&new Set(orders.map(o=>o.id)).size===orders.length&&orders.every(o=>us.some(u=>u.id===o.id)),"invalid attack order");ok(!p.discount||orders.length===1,"one discounted attack");let a0=by(s,orders[0].id);ok(!us.some(u=>sub(u)==="SCH")||sub(a0)==="SCH","scythed chariots must lead attack");ok(!(core.type(a0)==="LI"&&!fresh(a0)&&us.some(u=>core.type(u)!=="LI"||fresh(u))),"spent LI cannot lead");}
  let a0=us[0];let limit=s.AL+(board.near(from).some(w=>w!==to&&at(s,w,other).length)&&!surrounded(s,a0)?1:0);if(terrain(s,from,"stream","river","shoreline")&&terrain(s,to,"stream","river","shoreline"))limit=Math.ceil(limit/2);
  let weight=0,cost=0;if(!sequential)for(let i=0;i<orders.length;i++){let o=orders[i],a=by(s,o.id);ok(!o.halfWeight||i===orders.length-1,"half weight only last");weight+=core.weight(a,i===0&&a.id===p.initialLead)*(o.halfWeight?.5:1);if(o.bonus)cost+=core.bonusCost(a,i===0)}ok(weight<=limit,"attack weight exceeded");let paired=new Set(),helpers=us.filter(u=>!orders.some(o=>o.id===u.id)&&fresh(u)&&u.code[0]==="A");for(let o of orders.slice(1)){let a=by(s,o.id);if(fresh(a)&&["AHO","APH"].includes(a.code)){let h=helpers.findIndex(u=>u.code===a.code);if(h>=0){paired.add(a.id);helpers.splice(h,1)}}}let bonuses=bonusPlan(s,orders,p),ag=s.generals.find(g=>g.id===p.general),performed=[];
  let used=0,helpersUsed=new Set();
  for(let i=0;(sequential||i<orders.length)&&at(s,to,other).length&&!s.ended;i++){
   let d=currentLead(s,to,chooseDefender),leadAttack=i===0;
   if(sequential){
    if(p.discount&&i>0)break;
    let remaining=us.filter(u=>alive(u)&&!orders.some(o=>o.id===u.id)&&!helpersUsed.has(u.id));
    if(leadAttack){if(remaining.some(u=>sub(u)==="SCH"))remaining=remaining.filter(u=>sub(u)==="SCH");else if(remaining.some(u=>core.type(u)!=="LI"||fresh(u)))remaining=remaining.filter(u=>core.type(u)!=="LI"||fresh(u))}
    let choices=[];
    for(let a of remaining){let w=core.weight(a,leadAttack&&a.id===p.initialLead),half=used+w>limit;
     if(half?used+w/2!==limit:used+w>limit)continue;
     let helperIds=!leadAttack&&fresh(a)&&["AHO","APH"].includes(a.code)&&core.type(d)==="HI"?remaining.filter(v=>v.id!==a.id&&v.code===a.code&&fresh(v)).map(v=>v.id):[];
     let normal=bonusPlan(s,[{id:a.id}],p,i)[0],paid=null;try{paid=bonusPlan(s,[{id:a.id,bonus:true}],p,i)[0]}catch{}
     choices.push({id:a.id,code:a.code,status:a.status,halfWeight:half,weight:half?w/2:w,helperIds,mandatoryBonus:normal.n,optionalBonusAffordable:paid!==null,bonusCommands:paid?.paid??null})
    }
    if(!choices.length){ok(i>0,"no eligible first attack");break}
    let chosen=decision(clone({side,from,to,limit,used,commands:s.commands,defender:d,choices,performed}));
    ok(chosen&&choices.some(c=>c.id===chosen.id),"choose an eligible attacker");
    let ch=choices.find(c=>c.id===chosen.id);ok(!chosen.bonus||ch.optionalBonusAffordable,"unaffordable attack bonus");
    if(chosen.helperId!==undefined){ok(ch.helperIds.includes(chosen.helperId),"ineligible supporting unit");helpersUsed.add(chosen.helperId);paired.add(ch.id)}
    let o={id:ch.id,bonus:!!chosen.bonus,halfWeight:ch.halfWeight};orders.push(o);bonuses.push(bonusPlan(s,[o],p,i)[0]);used+=ch.weight;
   }
   let o=orders[i],a=by(s,o.id),def=at(s,to,other),edge=z=>z%5===0||z%5===4||z<5||z>=15;let bp=bonuses[i];s.commands-=bp.paid;if(ag)ag.attackLeft-=bp.use;if(leadAttack)s.leads[from]=a.id;
   if(sub(d)==="SCH"){a.exposure.attacks++;depart(s,d,"routed","scythed-attacked");lossAt(s,to,other);lead(s,to,chooseDefender);performed.push({attacker:a.id,dice:[],delta:null,hits:0,allOut:false,shattered:[],killedGenerals:[],automaticRemoval:d.id,...(experiment?{support:0}:{})});end(s);continue}
   let c={lead:leadAttack,pairedFreshAverage:paired.has(a.id),bonus:bp.n>=1,guardSecondBonus:bp.n===2,surrounded:surrounded(s,a),defenderNotFacing:board.step(to,d.facing)!==from,defenderFacingAway:a.facing===d.facing,defenderHasFreshMobile:def.some(u=>fresh(u)&&["LI","HC","LC","CH"].includes(core.type(u))),enemyHopliteStayed:def.some(u=>sub(u)==="HO"&&u.entered!==s.serial-1),phalanxFlankedOrTerrain:board.near(from).some(w=>w!==board.step(from,a.facing)&&at(s,w,other).length)||terrain(s,from,"camp","fortifiedCamp","woods","marsh","hill","stream","river","shoreline")||terrain(s,to,"camp","fortifiedCamp","woods","marsh","hill","stream","river","shoreline"),edgeBoth:edge(from)&&edge(to),downhill:terrain(s,from,"hill")&&!terrain(s,to,"hill"),intoRiver:!terrain(s,from,"river")&&terrain(s,to,"river"),movedOrTurned:p.movedOrTurned,roughTerrain:terrain(s,p.start,"woods","marsh","hill","fortifiedCamp")||terrain(s,to,"woods","marsh","hill","fortifiedCamp"),ownFortifiedCamp:from===s.campZones[side]&&terrain(s,from,"fortifiedCamp"),halfWeight:!!o.halfWeight,enemyIndianElephant:def.some(u=>u.code==="IEL"),fatigued:s.fatigued[side],wet:s.wet,streamOrRiver:terrain(s,from,"stream","river"),screen:core.type(d)==="LI"&&def.every(fresh)&&def.some(u=>core.type(u)==="HI")};
   let reserved=bonuses.slice(i+1).reduce((n,b)=>n+b.paid,0);
   let support=experiment?.beforeAttack?experiment.beforeAttack(s,a,d,c,reserved,chooseSupport):0;
   ok([-1,0,1].includes(support),"experimental modifier outside cap");
   let dice=[roll(),roll()];if(experiment?.afterRoll){ok(support===0,"cannot combine attack support hooks");support=experiment.afterRoll(s,a,d,c,reserved,dice[0]+dice[1]);ok([-1,0,1].includes(support),"experimental modifier outside cap")}let r=core.attackResult(a,d,dice[0]+dice[1]+support,c);if(chooseAllOut?.({attacker:clone(a),defender:clone(d),dice,result:r}))r=core.attackResult(a,d,dice[0]+dice[1]+support,{...c,allOut:true});a.exposure.attacks++;if(r.allOut){a.exposure.allOut++;a.status="spent";if(leadAttack)delete s.leads[from]}
   let broken=[],killed=[],unnegated=0;for(let h=0;h<r.hits&&alive(d);h++){let wasFresh=fresh(d),negated=false;let g=generals(s,other).find(v=>activeG(v)&&genZone(s,v)===to);if(g){let opt={ownGuard:g.guardId===d.id,leaderHasHopliteGuard:sub(by(s,g.guardId)??{code:"AHI"})==="HO"},test=board.rally(g,d,12,opt);
 if(test.allowed&&(test.mandatory||chooseRally?.({general:clone(g),unit:clone(d)}))){let dice=[roll(),roll()],rr=board.rally(g,d,dice[0]+dice[1],opt);negated=rr.success;if(rr.killed){lose(s,g,"killed","failed rally");killed.push(g.id)}if(rr.closeShave){g.closeShave=true;g.shavePending=true} s.history.push({event:"rally",general:g.id,unit:d.id,dice,...rr})}}
 d.exposure.hitsReceived++;if(negated)d.exposure.hitsNegated++;if(!negated){unnegated++;if(wasFresh)d.status="spent";else{depart(s,d,"shattered","combat-shatter");broken.push(d)}lossAt(s,to,other)}
 if(!negated&&!(h===0&&r.hits===2&&wasFresh&&levy(d)))d=lead(s,to,chooseDefender)}
   morale(s,other,to,broken,[...broken,...killed].map(roll),chooseDefender);performed.push({attacker:a.id,dice,delta:r.delta,hits:r.hits,allOut:r.allOut,shattered:broken.map(u=>u.id),killedGenerals:killed,...(experiment?{support}:{} )});end(s);
  }
  if(typeof advance==="function")advance=!s.ended&&!at(s,to,other).length?(advance(clone({from,to,units:us.filter(alive),performed,discount:p.discount,lead:orders[0]?.id,commander:ag&&activeG(ag)&&ag.code[1]==="C"?ag.id:null}))??[]):[];
  let commanderAdvances=true;if(!Array.isArray(advance)){ok(advance&&Array.isArray(advance.ids)&&typeof advance.commander==="boolean","invalid advance decision");commanderAdvances=advance.commander;advance=advance.ids}
  if(!s.ended&&!at(s,to,other).length&&advance.length){ok(new Set(advance).size===advance.length&&advance.every(id=>us.some(u=>u.id===id&&alive(u))),"bad advance");ok(!p.discount||advance.length===1&&advance[0]===orders[0].id,"discount advance");let priorLead=by(s,s.leads[from]);let adv=advance.map(id=>by(s,id));ok(!adv.some(u=>sub(u)==="HO")||!board.near(from).some(w=>at(s,w,other).some(v=>core.type(v)==="HI")),"hoplite advance restriction");ok(adv.reduce((n,u)=>n+(levy(u)?2:1),0)<=board.cap(s,to),"advance stacking");let leader=generals(s,side).find(g=>activeG(g)&&g.code[1]==="L"&&advance.includes(g.guardId));let commander=commanderAdvances&&ag&&activeG(ag)&&ag.code[1]==="C"?ag:null;ok(!(leader&&commander),"advance cannot combine generals");let g=leader??commander;if(g)ok(!genConflict(s,g,to),"general stacking on advance");for(let u of adv){u.zone=to;u.entered=s.serial}if(commander)commander.zone=to;capture(s,to,side);delete s.leads[from];delete s.leads[to];if(alive(priorLead))s.leads[priorLead.zone]=priorLead.id}
  s.pending=null;s.history.push({event:"attack",from,to,performed});end(s);validate(s);return performed
 }
 function finish(s,{chooseLead}={}){ok(s.phase==="acting"&&!s.pending,"pending action");for(let z=0;z<20;z++)if(at(s,z,s.side).length)currentLead(s,z,chooseLead);for(let g of generals(s,s.side).filter(activeG)){if(g.code[1]==="C"&&(g.zone===null?!army(s,s.side).some(u=>alive(u)&&u.zone===null):!at(s,g.zone,s.side).length))lose(s,g,"lost","ended turn without friendly units");g.shavePending=false}s.previousAttacks=[...s.attackedZones];s.previousSide=s.side;end(s);s.phase="ready";s.orderIndex++;if(s.orderIndex===2){s.orderIndex=0;if(s.turn===10)s.ended=true;else s.turn++}return s.ended}
 function score(s){return [0,1].map(side=>core.victoryPoints(army(s,1-side),generals(s,1-side),s.initial[side],s.initial[1-side],{fatigued:s.fatigued[side],surprised:s.surprised[side],campOccupied:s.campEver[side],enemyRemains:army(s,1-side).some(alive)}))}
 // State rollback on errors; external dice/callback side effects cannot be undone.
 function atomic(fn){return(s,...args)=>{let backup=clone(s);try{return fn(s,...args)}catch(e){for(let k of Object.keys(s))delete s[k];Object.assign(s,backup);throw e}}}
 return{create,begin:atomic(begin),activate:atomic(activate),attack:atomic(attack),finish:atomic(finish),moveCommander:atomic(moveCommander),score,victoryLevel:s=>core.victoryLevel(score(s)),validate};
}
module.exports=makeGame(require("./native_core.cjs"),require("./native_board.cjs"));
module.exports.withExperiment=rules=>makeGame(require("./native_core.cjs"),require("./native_board.cjs"),rules);

});
globalThis.EVSRegister("evs_tactical_rules.cjs",function(module,exports,require){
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

});
globalThis.EVSRegister("native_core.cjs",function(module,exports,require){
"use strict";
// Sabin-first research prototype. See run report for limitations.
function build(){
const BASE={HI:"HI",AR:"HI",HO:"HI",PH:"HI",LE:"HI",LI:"LI",HC:"HC",CA:"HC",LC:"LC",EL:"EL",CH:"CH",SCH:"CH"};
const TYPES=["HI","LI","HC","LC","EL","CH"];
const TABLE=[[9,9,8,9,9,8],[9,9,8,8,8,8],[9,7,7,8,9,8],[10,9,9,9,9,9],[8,8,7,8,8,7],[9,8,7,9,9,8]];
const subtype=u=>u.code.slice(1), quality=u=>u.code[0], type=u=>BASE[subtype(u)], fresh=u=>u.status==="fresh", alive=u=>["fresh","spent"].includes(u.status), levy=u=>quality(u)==="L", veteran=u=>quality(u)==="V", scythed=u=>subtype(u)==="SCH", indian=u=>u.code==="IEL";
function validCode(code){return typeof code==="string"&&(/^[VAL](HI|LI|HC|LC|AR|HO|PH|LE|CA)$/.test(code)||/^(AEL|IEL|ACH|ASCH)$/.test(code))}
function victoryLevel(vp){if(!Array.isArray(vp)||vp.length!==2||vp.some(n=>!Number.isFinite(n)))throw Error("invalid score");let d=Math.abs(vp[0]-vp[1]);return{winner:d===0?null:vp[0]>vp[1]?0:1,difference:d,level:d===0?"draw":d<25?"narrow":d<50?"clear":d<75?"major":d<100?"resounding":"stunning"}}
function value(u,score=false){if(scythed(u))return 1;if(u.code==="ALE"&&!score)return 4;return ({L:2,A:3,V:4,I:4})[quality(u)]}
function generalValue(g){return ({U:3,T:3,A:6,I:12,B:18})[g.code[0]]}
function moveAllowance(u){return ["HC","LC","CH"].includes(type(u))&&subtype(u)!=="CA"?2:1}
function weight(u,leadAtStart=false){if(subtype(u)==="CA")return veteran(u)?.5:1;if(type(u)==="HI")return veteran(u)&&subtype(u)!=="LE"?.5:1;if(veteran(u))return 1;if(leadAtStart&&(type(u)==="EL"||type(u)==="LI"&&fresh(u)))return 1;return 2}
function stacking(u){return levy(u)?2:1}
function groupCost(units,discount=false){return discount||units.length===1||units.length===2&&units.every(veteran)?1:2}
function bonusCost(u,lead){return type(u)==="LC"||lead&&(veteran(u)||indian(u))?1:2}
function threshold(a,d){return TABLE[TYPES.indexOf(type(a))][TYPES.indexOf(type(d))]}
function modifiers(a,d,c={}){let m=0;const add=(yes,n)=>{if(yes)m+=n};
add(c.lead&&!scythed(a)&&!c.surrounded,1);add(c.bonus,1);add(c.guardSecondBonus,1);add(!levy(a)&&levy(d),1);add(type(a)==="HI"&&["HO","PH","AR"].includes(subtype(d))&&c.defenderNotFacing,1);add(subtype(a)==="HO"&&c.enemyHopliteStayed,1);
add(c.lead&&fresh(a)&&["HO","PH"].includes(subtype(a))&&type(d)==="HI"&&(subtype(a)!=="PH"||!c.phalanxFlankedOrTerrain),1);
add(c.pairedFreshAverage&&fresh(a)&&quality(a)==="A"&&["HO","PH"].includes(subtype(a))&&type(d)==="HI"&&!c.lead,1);
add(["HC","LC","CH"].includes(type(a))&&type(d)==="HI"&&(c.edgeBoth||c.defenderHasFreshMobile||c.lead&&c.defenderFacingAway),1);
add(c.lead&&["HI","LI"].includes(type(a))&&c.downhill,1);add(c.lead&&c.intoRiver,1);add(subtype(a)==="AR"&&["LI","LC"].includes(type(d)),1);
add(c.movedOrTurned,-1);add(c.roughTerrain&&(!["HI","LI"].includes(type(a))||type(a)==="HI"&&c.lead&&!c.ownFortifiedCamp),-1);add(c.halfWeight,-1);
add((subtype(d)==="CA"||c.lead&&["HC","LC","CH"].includes(type(a))&&type(d)==="EL"||c.lead&&["HI","LI"].includes(type(a))&&subtype(d)==="LE"&&fresh(d))&&!c.defenderNotFacing,-1);
add(a.code==="AEL"&&c.enemyIndianElephant,-1);add(c.fatigued&&!fresh(a),-1);add(c.wet&&(["CH"].includes(type(a))||subtype(a)==="AR"||["LI","LC"].includes(type(a))&&!fresh(a)||c.lead&&c.streamOrRiver),-1);
return m}
function attackResult(a,d,roll,c={}){let delta=roll+modifiers(a,d,c)-threshold(a,d);
let hits=delta>0?1:0;if(delta>=4||delta>=3&&type(d)==="EL")hits=2;
let eligible=fresh(a)&&!scythed(a)&&(type(d)!=="LC"||["LI","LC"].includes(type(a)))&&(delta===0||delta===3&&hits<2&&!c.screen);
let allOut=eligible&&(subtype(a)==="HO"||c.allOut);if(allOut)hits++;
if(c.screen)hits=Math.min(1,hits);
return {delta,hits,allOut:!!allOut}}
function moraleBase(dice,c={}){if(!dice.length)throw Error("no morale trigger");return Math.ceil(Math.min(...dice)/2)+(c.friendlyOnField>=2*c.enemyOnField&&c.friendlyOnField>0?1:0)-Math.floor((c.shattered??0)/4)-((c.lostUninspired??0)>=2||(c.lostBetter??0)>=1?1:0)-(c.enemyOnField>=2*c.friendlyOnField&&c.enemyOnField>0?1:0)-(c.territoryPenalty?1:0)}
function unitMorale(u,base,c={}){let undeployed=c.undeployed;return base+(veteran(u)||u.code==="ALE"||indian(u)?1:0)+(type(u)==="HI"&&(!c.adjacentEnemyHoplite||undeployed)?1:0)-(levy(u)||scythed(u)||c.timidGuard?1:0)+(undeployed?0:(c.distance>=3?1:0)+(c.generalSupport&&type(u)!=="EL"?1:0)-(!fresh(u)?1:0)-(c.encircled?1:0))}
function commandCount(units,generals,roll,c={}){return Math.floor((units.filter(u=>alive(u)&&!(c.surprised&&u.zone==null)).reduce((s,u)=>s+value(u),0)+generals.filter(g=>g.status==="active"&&!(c.surprised&&g.zone==null)).reduce((s,g)=>s+generalValue(g),0))/10)+(c.dust||c.wet?Math.ceil(roll/2):roll)}
function victoryPoints(enemyUnits,enemyGenerals,initialOwn,initialEnemy,c={}){return enemyUnits.reduce((s,u)=>s+(u.status==="shattered"?2*value(u,true):["spent","withdrawn","routed"].includes(u.status)?value(u,true)+(u.status==="routed"?1:0):0),0)+enemyGenerals.reduce((s,g)=>s+(g.status==="killed"?2*generalValue(g):g.status==="lost"?generalValue(g):0),0)+2*Math.max(0,initialEnemy-initialOwn)+(c.fatigued?20:0)+(c.surprised?30:0)+(c.campOccupied&&c.enemyRemains?5:0)}
function breakWeight(units){return units.filter(alive).reduce((s,u)=>s+(levy(u)||scythed(u)?.5:1),0)}
function rng(seed){let x=seed>>>0;return ()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return 1+Math.floor(x/4294967296*6)}}
function unitsFrom(counts,side){let units=[];for(const [code,n] of Object.entries(counts)){if(!validCode(code)||!Number.isInteger(n)||n<0)throw Error("bad roster");for(let i=0;i<n;i++)units.push({id:side+"-"+code+"-"+i,code,status:"fresh",zone:null,side})}return units}
function validateRoster(roster){return {units:unitsFrom(roster.units,0).length,FV:unitsFrom(roster.units,0).reduce((s,u)=>s+value(u),0)+(roster.generals??[]).reduce((s,code)=>s+generalValue({code}),0)}}
const historical=[
{name:"Marathon",page:95,M:1,AL:5,sides:[{name:"Athenians",units:{AHO:20},generals:["UL"],expectedFV:63},{name:"Persians",units:{AAR:6,LAR:13,LHO:2,AHC:1,LHC:1},generals:["UC","UC"],expectedFV:59}]},
{name:"Delium",page:101,M:1,AL:3,sides:[{name:"Thebans",units:{AHO:14,ALI:1,LLI:1,AHC:4},generals:["AL"],expectedFV:65},{name:"Athenians",units:{AHO:14,AHC:3},generals:["UL"],expectedFV:54}]},
{name:"Nemea",page:114,M:3,AL:3,sides:[{name:"Allies",units:{AHO:16,ALI:1,AHC:2},generals:[],expectedFV:57},{name:"Spartans",units:{VHO:6,AHO:10,ALI:1,AHC:1},generals:["UL"],expectedFV:63}]}
];
// Restricted executable model: fixed facing, five independent front-to-rear lanes,
// no terrain, generals or deployment phase. Never present as full rules engine.
function laneBattle(left,right,config={}){let roll=rng(config.seed??1),AL=config.AL??4;
let U=[unitsFrom(left,0),unitsFrom(right,1)],turn=0,trace=[],lead=new Map();
if(U.flat().some(scythed))throw Error("Scythed chariot automatic removal not implemented in lane model");
for(let side=0;side<2;side++){let i=0;for(let u of U[side]){let col=i++%5;let row=side===0?1:2;let front=row*5+col,back=(side===0?0:3)*5+col;let w=z=>U[side].filter(v=>v.zone===z).reduce((s,v)=>s+stacking(v),0);u.zone=w(front)+stacking(u)<=12?front:back;u.entered=-2;if(w(u.zone)+stacking(u)>12)throw Error("deployment exceeds lane capacity")}}
const all=U.flat(), occupants=(z,s)=>U[s].filter(u=>alive(u)&&u.zone===z),enemy=(z,s)=>occupants(z,1-s), front=(z,s)=>z+(s===0?5:-5),valid=z=>z>=0&&z<20, dist=(a,b)=>Math.abs(a%5-b%5)+Math.abs(Math.floor(a/5)-Math.floor(b/5));
const choose=(z,s)=>{let us=occupants(z,s);if(!us.length){lead.delete(z);return null}let choices=us.filter(u=>!(type(u)==="LI"&&!fresh(u)));if(!choices.length)choices=us;let u=choices.find(scythed)??choices.find(fresh)??choices[0];lead.set(z,u.id);return u};
const current=(z,s)=>occupants(z,s).find(u=>u.id===lead.get(z))??choose(z,s);
for(let u of all)current(u.zone,u.side);
const initial=U.map(us=>us.reduce((s,u)=>s+value(u),0));let ended=null;
function flee(u){u.status=fresh(u)?"withdrawn":"routed"}
function checkEnd(){for(let s=0;s<2;s++)if(breakWeight(U[s])<3){for(let u of U[s].filter(alive))flee(u);ended=s;return true}return false}
function morale(s,z,k,shattered){let own=U[s].filter(alive),opp=U[1-s].filter(alive);
let territory=0;for(let col=1;col<=3;col++){let weight=col===2?2:1;let ownZ=(s===0?1:2)*5+col,oppZ=(s===0?2:1)*5+col;if(enemy(ownZ,s).length)territory+=weight;if(occupants(oppZ,s).length)territory-=weight}
let b=moraleBase(Array.from({length:k},roll),{friendlyOnField:own.length,enemyOnField:opp.length,shattered:U[s].filter(u=>u.status==="shattered").length,territoryPenalty:territory>=2});let vals=new Map(own.map(u=>[u.id,unitMorale(u,b,{distance:dist(u.zone,z),encircled:enemy(u.zone-5,s).length>0&&enemy(u.zone+5,s).length>0,adjacentEnemyHoplite:subtype(u)==="HO"&&[u.zone-5,u.zone+5,u.zone%5?u.zone-1:-1,u.zone%5<4?u.zone+1:-1].some(w=>enemy(w,s).some(v=>subtype(v)==="HO"))})]));
let triggers=new Map();function trigger(u){let t=triggers.get(u.zone)??{li:0,other:0};t[type(u)==="LI"?"li":"other"]++;triggers.set(u.zone,t)}
for(let u of shattered)trigger(u);for(let u of own)if(vals.get(u.id)<=-1){flee(u);trigger(u)}
let changed=true;while(changed){changed=false;for(let u of own)if(alive(u)&&vals.get(u.id)===0){let t=triggers.get(u.zone);if(t&&(t.other||t.li>=2||t.li&&type(u)==="LI")){flee(u);trigger(u);changed=true}}}
}
if(checkEnd())turn=1;else for(turn=1;turn<=10&&ended===null;turn++){for(let s=0;s<2&&ended===null;s++){if(checkEnd())break;let commands=commandCount(U[s],[],roll()),zones=[...new Set(U[s].filter(alive).map(u=>u.zone))].sort((a,b)=>s===0?b-a:a-b);let activated=new Set(),attacks=0;
for(let z of zones){if(commands<1||ended!==null)break;let us=occupants(z,s).filter(u=>!activated.has(u.id));if(!us.length||us.length!==occupants(z,s).length)continue;let dest=front(z,s);if(!valid(dest))continue;
if(!enemy(dest,s).length){let ds=occupants(dest,s),capacity=12-ds.reduce((n,u)=>n+stacking(u),0);if(us.reduce((n,u)=>n+stacking(u),0)>capacity)continue;let cost=groupCost(us);if(cost>commands)continue;commands-=cost;for(let u of us){u.zone=dest;u.entered=(turn-1)*2+s;activated.add(u.id)}choose(z,s);current(dest,s);continue}
let discount=groupCost(us)>commands;commands-=groupCost(us,discount);let oldLead=current(z,s),first=us.find(u=>u.id===oldLead?.id);if(first&&type(first)==="LI"&&!fresh(first)&&us.some(u=>type(u)!=="LI"||fresh(u)))first=null;first=first??us.find(u=>type(u)!=="LI"||fresh(u))??us[0];let ordered=[first,...us.filter(u=>u!==first)],used=0;for(let u of us)activated.add(u.id);
for(let i=0;i<ordered.length&&enemy(dest,s).length&&ended===null;i++){if(discount&&i>0)break;let a=ordered[i],d=current(dest,1-s);let w=weight(a,i===0&&a===oldLead),half=false;if(used+w>AL){if(used+w/2>AL)continue;w/=2;half=true}
let bonus=config.buyBonuses&&commands>=bonusCost(a,i===0);if(bonus)commands-=bonusCost(a,i===0);
let adj=enemy(dest,s),screen=type(d)==="LI"&&adj.every(fresh)&&adj.some(u=>type(u)==="HI");let c={lead:i===0,bonus,halfWeight:half,allOut:config.allOut??false,screen,edgeBoth:z%5===0||z%5===4,enemyHopliteStayed:adj.some(u=>subtype(u)==="HO"&&u.entered!==(turn-1)*2+s-1),defenderHasFreshMobile:adj.some(u=>fresh(u)&&["HC","LC","CH","LI"].includes(type(u))),enemyIndianElephant:adj.some(indian)};
let r=attackResult(a,d,roll()+roll(),c);used+=w;attacks++;if(r.allOut){a.status="spent";lead.delete(z)}else if(i===0)lead.set(z,a.id);
let broken=[];for(let hit=0;hit<r.hits;hit++){if(!d||!alive(d))break;if(fresh(d)){d.status="spent"}else{d.status="shattered";broken.push(d)}if(hit===0&&r.hits===2&&!(levy(d)&&alive(d)))d=choose(dest,1-s)}
if(r.hits>0)choose(dest,1-s);if(broken.length)morale(1-s,dest,broken.length,broken);current(dest,1-s);if(checkEnd())break;
if(half)break;
}
if(ended===null&&!enemy(dest,s).length){let advance=us.filter(alive);let cap=12;for(let u of advance){if(stacking(u)>cap)continue;u.zone=dest;u.entered=(turn-1)*2+s;cap-=stacking(u)}choose(z,s);choose(dest,s)}
}
for(let z of new Set(U[s].filter(alive).map(u=>u.zone)))current(z,s);trace.push({turn,side:s,attacks,commandsRemaining:commands});
}}
let vp=[victoryPoints(U[1],[],initial[0],initial[1]),victoryPoints(U[0],[],initial[1],initial[0])];
return {turns:Math.min(turn-1,10),fieldLoser:ended,vp,initialFV:initial,statuses:U.map(us=>Object.fromEntries(["fresh","spent","shattered","withdrawn","routed"].map(k=>[k,us.filter(u=>u.status===k).length]))),trace}
}
return {validCode,victoryLevel,type,value,generalValue,moveAllowance,weight,groupCost,bonusCost,threshold,modifiers,attackResult,moraleBase,unitMorale,commandCount,victoryPoints,breakWeight,validateRoster,historical,laneBattle,unitsFrom};
}
module.exports=build();

});
globalThis.EVSRegister("native_board.cjs",function(module,exports,require){
"use strict";
// Standalone movement/general rule primitives; not integrated into lane policy.
function buildBoard(core){
 const fail=m=>{throw Error(m)}, valid=z=>Number.isInteger(z)&&z>=0&&z<20;
 const step=(z,f)=>{if(!valid(z))return null;let x=z%5,y=Math.floor(z/5);x+=[0,1,0,-1][f];y+=[-1,0,1,0][f];return x<0||x>4||y<0||y>3?null:y*5+x};
 const near=z=>[0,1,2,3].map(f=>step(z,f)).filter(valid);
 const t=(s,z)=>s.terrain?.[z]??[];
 const has=(s,z,tags)=>tags.some(x=>t(s,z).includes(x));
 const living=u=>["fresh","spent"].includes(u.status);
 const at=(s,z)=>valid(z)?s.units.filter(u=>living(u)&&u.zone===z):[];
 const occupied=(s,z,side)=>at(s,z).some(u=>u.side===side);
 const parent=u=>core.type(u),sub=u=>u.code.slice(1),vet=u=>u.code[0]==="V",levy=u=>u.code[0]==="L";
 const cap=(s,z)=>has(s,z,["river","shoreline","marsh","woods"])?8:12;
 const weight=us=>us.reduce((n,u)=>n+(levy(u)?2:1),0);
 const movementCost=(s,u,z)=>["HC","LC","CH"].includes(parent(u))&&sub(u)!=="CA"&&(has(s,z,["hill","woods","marsh","fortifiedCamp"])||at(s,z).some(v=>v.side!==u.side&&parent(v)==="EL"))?2:1;
 const isCamp=(s,z)=>has(s,z,["camp","fortifiedCamp"]);
 const forward=s=>s===0?2:0;
 const backrow=s=>s===0?0:3;
 const ownHalf=(z,s)=>s===0?z<10:z>=10;
 function activationPlan(s,ids,actions,opt={}){
  if(!ids.length||new Set(ids).size!==ids.length)fail("empty or duplicate group");
  let us=ids.map(id=>s.units.find(u=>u.id===id));
  if(us.some(u=>!u||!living(u)||u.activated))fail("unit missing, removed or already activated");
  let side=us[0].side,start=us[0].zone,facing=us[0].facing;
  if(us.some(u=>u.side!==side||u.zone!==start||start!==null&&u.facing!==facing))fail("group must begin together");
  let mode=opt.mode??"normal",discount=mode==="discount",double=mode==="double",triple=mode==="triple",specialDeploy=mode==="fastDeployment";
  if(!["normal","discount","double","triple","fastDeployment"].includes(mode))fail("invalid activation mode");
  if((double||triple||specialDeploy)&&us.length!==1)fail("special movement must activate one unit");
  if(triple&&!(us[0].code==="VLE"))fail("treble movement only veteran legionaries");
  if(specialDeploy&&(start!==null||!(parent(us[0])==="EL"||parent(us[0])==="LI"&&!vet(us[0]))))fail("ineligible discounted deployment");
  if(discount&&start===null)fail("discount group cannot deploy");
  let cost=double?(vet(us[0])?1:2):triple?2:specialDeploy?1:core.groupCost(us,discount);
  let left=us.map(u=>core.moveAllowance(u)*(double||specialDeploy?2:triple?3:1)),free=us.map(u=>specialDeploy?0:parent(u)==="LI"?1:parent(u)==="LC"?2:0);
  let removals=[],removed=new Set(),remaining=()=>us.filter(u=>!removed.has(u.id)),removeScythed=(z,reason)=>{for(let u of remaining().filter(u=>sub(u)==="SCH")){removed.add(u.id);removals.push({id:u.id,zone:z,facing,reason})}};
  let initialFacing=facing,zone=start, deployed=start===null, enteredOccupied=false, enteredCamp=false, moved=false, turned=false, attack=null, exit=false, visits=[], mustAlign=null;
  const outside=(z)=>at(s,z).filter(u=>!ids.includes(u.id));
  const pay=(charges)=>{for(let i=0;i<us.length;i++){if(removed.has(us[i].id))continue;left[i]-=charges[i];if(left[i]<0)fail("movement allowance exceeded")}};
  const enemy=z=>occupied(s,z,1-side);
  const friendly=z=>outside(z).filter(u=>u.side===side);
  function enter(z){
   if(!valid(z)||has(s,z,["impassable"])||enemy(z))fail("cannot enter destination");
   let friends=friendly(z);if(friends.length)removeScythed(z,"scythed-entered-friendly-zone");if(weight(friends)+weight(remaining())>cap(s,z))fail("stacking exceeded");
   if(friends.length){enteredOccupied=true;mustAlign=friends[0].facing}
   zone=z;visits.push(z);
  }
  for(let i=0;i<actions.length;i++){
   let a=actions[i];if(attack||exit||!remaining().length)fail("activation already ended");if(mustAlign!==null&&facing!==mustAlign&&a.kind!=="turn")fail("must immediately align on entry");
   if(a.kind==="deploy"){
    if(zone!==null||i!==0||discount)fail("deployment must begin activation");
    let row=backrow(side),z=a.zone,col=z%5;let forwardDir=forward(side),allFast=us.every(u=>["HC","LC","CH"].includes(parent(u)));
    if(!valid(z)||Math.floor(z/5)!==row)fail("not deployment row");
    let wide=s.turn===1||s.surprised?.[side];
    if(col===0||col===4||(!wide&&col!==2))fail("invalid rear deployment zone");
    let sideways=wide&&allFast&&(col===1&&a.facing===3||col===3&&a.facing===1);
    if(a.facing!==forwardDir&&!sideways)fail("invalid rear deployment facing");
    facing=a.facing;
    if(s.surprised?.[side]&&((s.deployedWeight?.[side]??0)+us.reduce((n,u)=>n+(s.turn===1&&["HI","EL"].includes(parent(u))?2:1),0)>4))fail("surprise deployment cap");
    enter(z);pay(us.map(()=>has(s,z,["camp"])&&!has(s,z,["fortifiedCamp"])?0:1));moved=true;
   } else if(a.kind==="turn"){
    if(zone===null||specialDeploy&&parent(us[0])==="LI")fail("cannot turn here");
    if(![0,1,2,3].includes(a.facing)||a.facing===facing)fail("bad facing");
    if(enteredOccupied&&mustAlign!==null&&a.facing!==mustAlign)fail("must align with occupied zone");
    let old=facing,newf=a.facing,delta=(newf-old+4)%4;removeScythed(zone,"scythed-facing-change");
    let initial=zone===start&&!moved&&!turned;
    let about=initial&&delta===2&&!enemy(step(zone,(old+1)%4))&&!enemy(step(zone,(old+3)%4));
    if(about){let back=step(zone,newf);if(valid(back)&&(enemy(back)||near(back).some(enemy)))about=false}
    let faceAttack=initial&&!enemy(step(zone,initialFacing))&&enemy(step(zone,newf))&&actions[i+1]?.kind==="attack";
    let charges=us.map((u,k)=>{if(about&&sub(u)!=="HO"||faceAttack)return 0;if(free[k]>0){free[k]--;return 0}return 1});
    pay(charges);facing=newf;turned=true;if(enteredOccupied)mustAlign=null;
    if(remaining().length&&friendly(zone).some(u=>u.facing!==facing)&&actions[i+1]?.kind!=="move")fail("cannot leave incompatible facing in occupied zone");
   } else if(a.kind==="move"){
    if(zone===null||discount||enteredOccupied||enteredCamp)fail("movement prohibited");
    let z=step(zone,facing);if(!valid(z))fail("off board use exit");
    if(deployed&&!ownHalf(z,side))fail("deployment cannot cross midline");
    pay(us.map(u=>movementCost(s,u,z)));enter(z);moved=true;enteredCamp=isCamp(s,z);
   } else if(a.kind==="attack"){
    if(zone===null||double||triple||specialDeploy||deployed||enteredOccupied||enteredCamp)fail("attack prohibited");
    let dest=step(zone,facing);if(!valid(dest)||!enemy(dest))fail("no enemy ahead");
    if(friendly(zone).length)fail("attack must include entire zone");
    let frontrow=side===0?2:1;if(turned&&!ownHalf(zone,side)&&(zone%5===0||zone%5===4||Math.floor(zone/5)!==frontrow)&&Math.floor(dest/5)===frontrow&&dest%5>=1&&dest%5<=3)fail("turning attack into enemy centre prohibited");
    pay(us.map(u=>movementCost(s,u,dest)));attack={from:zone,to:dest,discount,movedOrTurned:moved||turned};
   } else if(a.kind==="exit"){
    if(zone===null||discount||enteredOccupied||enteredCamp||has(s,zone,["shoreline"])||valid(step(zone,facing)))fail("cannot exit");
    pay(us.map(()=>1));exit=true;
   } else fail("unknown action "+a.kind);
  }
  if(zone===null)fail("undeployed group must deploy");
  if(!exit&&remaining().length&&friendly(zone).some(u=>u.facing!==facing))fail("end facing mismatch");
  return{side,ids:remaining().map(u=>u.id),removals,cost,zone,facing,moved,turned,attack,exit,remainingMoves:left,visits,deployed,mode};
 }
 function generalExemption(g){return ({U:1,T:2,A:2,I:4,B:4})[g.code[0]]}
 function rally(g,u,roll,{ownGuard=false,leaderHasHopliteGuard=false,enemyTurn=true,ownAllOut=false,eligible=true}={}){
  let leader=g.code[1]==="L",q=g.code[0],allowed=g.status==="active"&&!g.closeShave&&q!=="T"&&enemyTurn&&!ownAllOut&&eligible&&!levy(u)&&!["LI","EL"].includes(parent(u))&&sub(u)!=="SCH"&&(leader||u.status==="spent");
  if(!allowed)return{allowed:false,success:false,killed:false,closeShave:false,mandatory:false};
  let killed=leader?roll===2||roll===3&&["U","A"].includes(q):roll<=3||roll===4&&["U","A"].includes(q);
  let closeShave=leader&&roll===3&&["I","B"].includes(q);
  let target=({U:10,A:9,I:9,B:8})[q];
  return{allowed:true,success:!killed&&roll>=target,killed,closeShave,mandatory:leader&&(ownGuard||leaderHasHopliteGuard&&sub(u)==="HO")};
 }
 function leaderGuardBonus(g,u){return generalExemption(g)>=2*core.bonusCost(u,true)?2:generalExemption(g)>=core.bonusCost(u,true)?1:0}
 return {step,near,cap,movementCost,activationPlan,generalExemption,rally,leaderGuardBonus};
}
module.exports=buildBoard(require("./native_core.cjs"));

});
globalThis.EVSRegister("campaign_outcome.cjs",function(module,exports,require){
"use strict";
function campaignModule(){
 const alive=u=>["fresh","spent"].includes(u.status);
 const categories=["permanent","wounded","unrecovered","fit"];
 const assert=(v,m)=>{if(!v)throw Error(m)};
 // Illustrative parameter sweeps, not empirically calibrated.
 const policies={low:{fresh:[0,0,0],spent:[.01,.04,0],withdrawn:[0,.01,.005],routed:[.03,.08,.04],shattered:[.08,.15,.10]},medium:{fresh:[0,0,0],spent:[.02,.08,0],withdrawn:[.005,.02,.01],routed:[.08,.14,.08],shattered:[.18,.22,.15]},high:{fresh:[0,0,0],spent:[.04,.12,0],withdrawn:[.01,.04,.025],routed:[.15,.20,.15],shattered:[.30,.25,.25]}};
 function split(n,r){assert(Number.isInteger(n)&&n>=0&&Array.isArray(r)&&r.length===3&&r.every(v=>Number.isFinite(v)&&v>=0)&&r.reduce((a,b)=>a+b,0)<=1,"bad casualty quantities/rates");let qs=[...r,1-r.reduce((a,b)=>a+b,0)].map((v,i)=>({i,x:n*v,whole:Math.floor(n*v)}));let rem=n-qs.reduce((a,b)=>a+b.whole,0);let sorted=[...qs].sort((a,b)=>(b.x-b.whole)-(a.x-a.whole)||a.i-b.i);for(let i=0;i<rem;i++)sorted[i].whole++;return Object.fromEntries(qs.map(q=>[categories[q.i],q.whole]))}
 function metrics(s){assert(s.ended,"battle must end");let sides=[0,1].map(i=>{let us=s.units.filter(u=>u.side===i);let states=Object.fromEntries(["fresh","spent","withdrawn","routed","shattered"].map(k=>[k,us.filter(u=>u.status===k).map(u=>u.id)]));let zones=[...new Set(us.filter(u=>alive(u)&&Number.isInteger(u.zone)).map(u=>u.zone))].sort((a,b)=>a-b);
 return {side:i,states,exposure:us.map(u=>({id:u.id,status:u.status,...(u.exposure??{})})),departures:us.filter(u=>u.departure).map(u=>({id:u.id,status:u.status,...u.departure})),occupiedZones:zones,undeployed:us.filter(u=>alive(u)&&u.zone===null).map(u=>u.id),generals:(s.generals??[]).filter(g=>g.side===i).map(g=>({id:g.id,status:g.status,reason:g.lossReason??null})),armyBroke:s.fieldLoser===i}});
 return {fieldPossession:s.fieldLoser===0?1:s.fieldLoser===1?0:null,fieldStatus:s.fieldLoser===0||s.fieldLoser===1?"one army broke":"contested or unresolved; adjudicate retreat separately",sides,turn:s.turn,...(s.evsTactical?{evsAdapted:true,specialDisposition:require("./evs_tactical_manifest.cjs").disposition(s)}:{})}}
 // Counters have exact profile allocations from v47d. Prefix IDs by side to avoid collisions.
 function fromAllocation(e,placements,generals=[]){let units=[],membership={};for(let side=0;side<2;side++){for(let c of e.sides[side].counters){let id=side+":"+c.id,p=placements[id];assert(p,"missing placement "+id);assert(c.members.reduce((n,m)=>n+m.quantity,0)===c.capacity,"bad counter membership");units.push({id,code:c.code,side,zone:p.zone??null,facing:p.facing??null});membership[id]={faction:e.sides[side].faction,code:c.code,capacity:c.capacity,members:c.members}}}return {units,generals,membership,reserves:e.sides.map(x=>({faction:x.faction,groups:x.reserve}))}}
 function casualties(s,manifest,policy){assert(!s.evsTactical,"adapted battle needs separate campaign fate settlement (Step 4)");assert(!s.units.some(u=>u.experimentalCreature),"independent creature counters require separate fate assessment");assert(policy&&typeof policy==="object","explicit casualty policy required");let report=metrics(s),rows=[],unsupported=[];for(let u of s.units){let c=manifest.membership[u.id];assert(c&&c.code===u.code&&c.members.reduce((n,m)=>n+m.quantity,0)===c.capacity,"membership mismatch "+u.id);assert(policy[u.status],"missing policy for "+u.status);
 for(let m of c.members){if(["EL","CH"].includes(u.code.slice(1))){unsupported.push({id:u.id,profile:m.profile,quantity:m.quantity,kind:u.code.slice(1)==="EL"?"beast and crew package":"chariot and crew package",status:u.status});continue}
 let parts=split(m.quantity,policy[u.status]);rows.push({side:u.side,faction:c.faction,counter:u.id,profile:m.profile,status:u.status,input:m.quantity,...parts,mounted:["HC","LC","CA"].includes(u.code.slice(1))})}}
 assert(Object.keys(manifest.membership).length===s.units.length,"unmatched counters");let totals=[0,1].map(side=>{let list=rows.filter(r=>r.side===side),o={side,input:list.reduce((n,r)=>n+r.input,0)};for(let k of categories)o[k]=list.reduce((n,r)=>n+r[k],0);assert(categories.reduce((n,k)=>n+o[k],0)===o.input,"personnel not conserved");return o});
 return {status:"illustrative only, no inventory mutations; rates are assumptions",outcome:report,totals,rows,unsupported,reserves:manifest.reserves,notes:["Permanent = killed or permanently incapacitated; wounded = recoverable; unrecovered = captured/missing, not assumed permanently lost.","Mounts, chariots, Mûmak crews, siege crews, special creatures and named general fates are not inferred from rider or unit casualties.","Native general killed = killed; lost = removed from battle, fate unresolved. No double counting of guards or attached specialists; independent hero membership still needs campaign link.","Fresh and spent are unit combat states, not medical diagnoses. Rates depend on pursuit/terrain and require calibration."]}}
 return{policies,split,metrics,fromAllocation,casualties}
}
module.exports=campaignModule();

});
globalThis.EVSRegister("native_troop_ratio.cjs",function(module,exports,require){
"use strict";
const C=require("./native_core.cjs");
// Nominal representation, not an exact integer roster. Appendix 1 §§1.2,9.5.
// Outside M=1..8 is an explicitly labelled EVS extrapolation.
function ratio(code,M,options={}){
 if(!C.validCode(code)||!Number.isFinite(M)||M<1||M>8&&!options.allowExtrapolation)throw Error("invalid native ratio or undeclared extrapolation");
 const type=C.type({code}),q=code[0],r={code,M,extrapolated:M>8,foot:0,riders:0,chariots:0,draughtHorses:0,elephants:0,escortFoot:0};
 if(type==="HI"||type==="LI")r.foot=({L:1000,A:500,V:250})[q]*M;
 else if(type==="HC"||type==="LC")r.riders=({L:500,A:250,V:125})[q]*M;
 else if(code==="ASCH"){r.chariots=25*M;r.draughtHorses=4*r.chariots}
 else if(type==="CH"){if(![2,4].includes(options.horsesPerVehicle))throw Error("choose two- or four-horse chariots");r.chariots=200/options.horsesPerVehicle*M;r.draughtHorses=options.horsesPerVehicle*r.chariots}
 else if(type==="EL"){if(typeof options.escorted!=="boolean")throw Error("choose escorted or unaccompanied elephants");r.elephants=(options.escorted?5:10)*M;r.escortFoot=options.escorted?50*r.elephants:0}
 return r;
}
module.exports={ratio};

});
