"use strict";
// Persistent physical roster. Source faction/profile is immutable; owner and custody
// are campaign state. Role cohorts partition ordinary people, not extra people.
const K=require("./campaign_commitment.cjs"),T=require("./evs_tactical_manifest.cjs"),B=require("./battle_components.cjs"),F=require("./battle_fates.cjs"),P=require("./tabletop_roster.cjs"),G=require("./troop_grades.cjs");
const cp=x=>JSON.parse(JSON.stringify(x)),ok=(v,m)=>{if(!v)throw Error(m)},nat=n=>Number.isSafeInteger(n)&&n>=0,pos=n=>nat(n)&&n>0,txt=x=>typeof x==="string"&&x.trim().length>0,sum=(a,f)=>a.reduce((n,x)=>n+f(x),0),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),key=(...a)=>JSON.stringify(a);
const person=["hero","crew","administrative","marauderCrew"],hardware=["artillery","ram","chariot"],domain=p=>person.includes(p.kind)?"personnel":hardware.includes(p.kind)?"hardware":p.kind==="nonfield"?"nonfield":"creature";
const cid=(stockId,roleStockId=null)=>key(stockId,roleStockId);
const componentCohort=c=>cid(c.stockId,c.kind==="pairedMount"?"mount-profile:"+c.profile:c.roleStockId??null);
function partition(ledger,options){
 ledger=G.forRoster(ledger,options);
 let s=K.create(ledger,{assumption:options.assumption}),cat=T.catalog(ledger),ordinary=s.stocks,roles=cat.filter(x=>x.includedInOrdinary),left=new Map(ordinary.map(x=>[x.id,x.input])),out=[],overrides=options.roleQuality??{},seen=new Set();
 // Reserve explicitly specified partitions before assigning unspecified roles.
 for(let role of [...roles.filter(x=>Object.hasOwn(overrides,x.id)),...roles.filter(x=>!Object.hasOwn(overrides,x.id))]){
  let candidates=ordinary.filter(x=>x.faction===role.faction&&x.profile===role.profile),n=sum(candidates,x=>left.get(x.id));ok(n>=role.quantity,"role exceeds parent pool "+role.id);
  let allocation=overrides[role.id];
  if(allocation!==undefined){ok(Array.isArray(allocation)&&new Set(allocation.map(x=>x.stockId)).size===allocation.length&&sum(allocation,x=>x.quantity)===role.quantity&&allocation.every(x=>candidates.some(c=>c.id===x.stockId)&&pos(x.quantity)&&x.quantity<=left.get(x.stockId)),"invalid explicit role/quality partition "+role.id);seen.add(role.id)}
  else{
   // Deterministic proportional partition across remaining quality buckets.
   // A gameplay assumption, not a historical row-level quality inference.
   let a=candidates.map(c=>{let exact=role.quantity*left.get(c.id)/n;return {stockId:c.id,quantity:Math.floor(exact),frac:exact-Math.floor(exact)}});
   let rem=role.quantity-sum(a,x=>x.quantity);a.sort((a,b)=>b.frac-a.frac||a.stockId.localeCompare(b.stockId));for(let i=0;i<rem;i++)a[i].quantity++;allocation=a.filter(x=>x.quantity);
  }
  for(let a of allocation){let p=ordinary.find(x=>x.id===a.stockId);left.set(p.id,left.get(p.id)-a.quantity);out.push({id:cid(p.id,role.id),stockId:p.id,roleStockId:role.id,faction:p.faction,profile:p.profile,code:p.code,label:role.label,kind:role.kind,domain:"personnel",quantity:a.quantity,conditional:false,sourceRows:cp(p.sourceRows),roleSourceRow:role.sourceRow,sourceRolePool:ledger.factions.find(f=>f.faction===role.faction)?.attachments.find(a=>("personnel:"+role.faction+":"+(a.source??"main")+":"+a.row)===role.id)?.pool??(role.faction==="Dunlending ancestors"&&role.id.endsWith(":remainder:8")?"rider":role.profile)})}
 }
 ok(Object.keys(overrides).every(k=>seen.has(k)),"unknown role override");
 for(let p of ordinary)if(left.get(p.id))out.push({id:cid(p.id),stockId:p.id,roleStockId:null,faction:p.faction,profile:p.profile,code:p.code,label:"ordinary remainder",kind:"ordinary",domain:"personnel",quantity:left.get(p.id),conditional:false,sourceRows:cp(p.sourceRows)});
 for(let p of cat.filter(x=>!x.includedInOrdinary)){
  if(p.kind==="pairedMount"){
   let groups=new Map();for(let x of ordinary.filter(x=>x.faction===p.faction&&["HC","LC","CA"].includes(x.code.slice(1))))groups.set(x.profile,(groups.get(x.profile)??0)+x.input);
   ok(sum([...groups.values()],x=>x)===p.quantity,"paired mount profile partition mismatch");
   for(let [profile,quantity] of groups)out.push({id:cid(p.id,"mount-profile:"+profile),stockId:p.id,roleStockId:null,faction:p.faction,profile,label:"mount pool for "+profile,kind:p.kind,domain:"creature",quantity,conditional:false,sourceRow:null,mountProfile:profile});
  }else out.push({id:cid(p.id),stockId:p.id,roleStockId:null,faction:p.faction,profile:p.profile??p.label,label:p.label,kind:p.kind,domain:domain(p),quantity:p.quantity,conditional:p.conditional,sourceRow:p.sourceRow??null});
 }
 ok(sum(out.filter(x=>x.domain==="personnel"&&!x.conditional),x=>x.quantity)===ledger.auditSum.grossPeople,"gross personnel changed");
 ok(sum(out.filter(x=>x.domain==="creature"&&!x.conditional),x=>x.quantity)===ledger.auditSum.grossAnimals,"gross animal stock changed");
 ok(sum(out.filter(x=>x.domain==="hardware"&&!x.conditional),x=>x.quantity)===ledger.auditSum.grossEngines+ledger.auditSum.grossVehicles,"gross hardware changed");
 return out;
}
function create(ledger,options){
 ok(txt(options?.assumption)&&["inactive","ready"].includes(options.baseline)&&nat(options.day??0),"explicit baseline readiness assumption required");
 let cohorts=partition(ledger,options),s={schema:"EVS-unified-roster-v1",day:options.day??0,genesis:cp(options),cohorts,lots:cohorts.map(c=>({id:key("baseline",c.id),cohortId:c.id,owner:c.faction,custodian:c.faction,status:c.conditional||c.kind==="administrative"||options.baseline==="inactive"?"inactive":"ready",quantity:c.quantity,origin:"baseline"})),battles:[],plans:[],events:[]};
 if(options.openingDeployment)deployOpening(s,options.openingDeployment);
 validate(s);return s
}
// P02E projection: preserve every baseline cohort, and audit every source-lot
// allocation independently. No existing ordinary mount funds the draught purchase.
function deployOpening(s,d){
 const x=d.draft; // an opening without a purchase of draught animals names none
 if(x){
  ok(x.owner==="Khand"&&x.quantity===2348&&x.priceSP===720&&txt(x.evidence),"unapproved external team");
  const c={id:cid(x.stockId),stockId:x.stockId,roleStockId:null,faction:x.owner,profile:"draft horse",label:"external draft team",kind:"draft",domain:"creature",quantity:x.quantity,conditional:false,external:true,evidence:x.evidence};
  ok(!s.cohorts.some(y=>y.id===c.id),"draft already exists");s.cohorts.push(c);
 }
 const by=new Map(s.cohorts.map(c=>[c.id,c])),used=d.refs.map(()=>0);
 s.lots=[];
 function add(rows,location,status){
  for(const r of rows){ok(txt(r.owner)&&txt(r[location]),"bad P02E deployment");for(const [i,n] of r.parts){
   const ref=d.refs[i];ok(ref&&pos(n)&&r.owner===ref[1],"bad source deployment");
   const id=ref[0]===x?.stockId?cid(ref[0]):ref[0],co=by.get(id);ok(co&&co.faction===r.owner,"unknown source cohort");
   ok(status!=="ready"||(!co.conditional&&co.domain!=="nonfield"&&co.kind!=="administrative"),"conditional/nonfield stock activated");
   used[i]+=n;s.lots.push({id:key("p02e",i,s.lots.length),cohortId:id,owner:r.owner,custodian:r.owner,status,quantity:n,origin:"p02e-source:"+i,place:(location==="id"?"group:":"site:")+r[location]});
  }}
 }
 add(d.groups,"id","ready");add(d.fixed,"site","ready");add(d.reserves,"site","inactive");
 ok(used.every((n,i)=>n===d.refs[i][2]),"source lot not conserved");
}
const cohort=(s,id)=>s.cohorts.find(c=>c.id===id);
function validate(s){
 ok(s?.schema==="EVS-unified-roster-v1"&&nat(s.day)&&txt(s.genesis?.assumption),"invalid persistent state");
 for(let a of [s.cohorts,s.lots,s.battles,s.plans,s.events])ok(Array.isArray(a)&&new Set(a.map(x=>x.id)).size===a.length&&a.every(x=>txt(x.id)),"invalid or duplicate identities");
 let totals=new Map(),reserved=new Set(),cohortIx=new Map(s.cohorts.map(c=>[c.id,c])),lotIx=new Map(s.lots.map(l=>[l.id,l]));
 for(let b of s.battles){B.validate(b.manifest);ok(b.id===b.manifest.battleId&&["reserved","settled","cancelled"].includes(b.status),"bad battle reservation");if(b.status==="reserved"){ok(b.allocations.length===b.manifest.components.length&&new Set(b.allocations.map(a=>a.componentId)).size===b.allocations.length,"bad reservation components");for(let a of b.allocations){let c=b.manifest.components.find(c=>c.id===a.componentId),l=lotIx.get(a.lotId);ok(c&&l&&l.status==="committed"&&l.quantity===c.quantity&&l.cohortId===componentCohort(c)&&l.battleId===b.id&&!reserved.has(l.id),"reservation mismatch");reserved.add(l.id)}}}
 for(let l of s.lots){let c=cohortIx.get(l.cohortId);ok(c&&pos(l.quantity)&&txt(l.owner)&&txt(l.custodian)&&(["inactive","committed"].includes(l.status)||B.allowed(c.domain).includes(l.status)),"invalid physical lot");ok((l.status==="committed")===reserved.has(l.id),"orphan commitment");ok(l.status==="captured"||l.owner===l.custodian,"noncaptured custody mismatch");totals.set(c.id,(totals.get(c.id)??0)+l.quantity)}
 for(let c of s.cohorts)ok(pos(c.quantity)&&totals.get(c.id)===c.quantity,"cohort not conserved "+c.id);
 let pending=new Map();for(let p of s.plans){ok(["pending","applied","cancelled"].includes(p.status)&&pos(p.quantity)&&nat(p.due),"bad recovery plan");if(p.status==="pending"){let l=lotIx.get(p.lotId);ok(l&&["wounded","regrouping","damaged"].includes(l.status)&&l.status===p.from&&p.due>=s.day,"invalid pending recovery");pending.set(l.id,(pending.get(l.id)??0)+p.quantity);ok(pending.get(l.id)<=l.quantity,"scheduled cohort overdraw")}}
 ok(s.events.every((e,i)=>nat(e.day)&&e.day<=s.day&&(!i||e.day>=s.events[i-1].day)&&txt(e.reason)),"invalid journal");return true
}
// Only entries copied or created by this module can be reused. Caller-supplied frozen
// arrays or shallow-frozen events are not proof of recursive immutability.
const trustedJournalEntries=new WeakSet();
function freezeJournalEntry(x){function freeze(v){if(v&&typeof v==="object"){for(const child of Object.values(v))freeze(child);Object.freeze(v)}}freeze(x);trustedJournalEntries.add(x);return x}
function safeJournalEntry(x){return trustedJournalEntries.has(x)?x:freezeJournalEntry(cp(x))}
function deepFrozen(o){if(!o||typeof o!=="object")return true;if(!Object.isFrozen(o))return false;for(const k in o)if(!deepFrozen(o[k]))return false;return true}
// A battle that is over never changes again: it is copied and frozen once, then shared. An open one is always copied.
const closedBattles=new WeakSet();
function ownBattle(b){if(closedBattles.has(b))return b;const y=cp(b);if(y.status==="reserved")return y;freezeJournalEntry(y);closedBattles.add(y);return y}
// Replaying a saved journal, or trying a march out, goes through thousands of steps whose results nobody keeps. Within
// lightly(f) the whole-roster checks and copies around each step are left out; every step's own checks stay, the input is
// still never changed, and the caller validates what it keeps.
let light=false;function lightly(f){const was=light;light=true;try{return f()}finally{light=was}}
const FIGHTS=new Set(["reserve","settle","cancel"]);
function begin(s,e,kind){
 if(!light)validate(s);ok(txt(e.id)&&!s.events.some(x=>x.id===e.id)&&nat(e.day)&&e.day>=s.day&&txt(e.reason),"invalid event identity/date/reason");
 ok(kind==="advance"||!s.plans.some(p=>p.status==="pending"&&p.due<e.day),"advance due recoveries first");
 // Keep fresh arrays and privately trusted, recursively frozen entries. Copy external
 // entries before freezing, so an input snapshot is never mutated or aliased.
 // P17: cohorts are never mutated here; a recursively frozen cohort (strategic snapshots) is shared, any other is copied.
 if(light){const t={...s,cohorts:s.cohorts.slice(),lots:s.lots.map(l=>({...l})),plans:s.plans.map(p=>({...p})),battles:FIGHTS.has(kind)?s.battles.map(b=>b.status==="reserved"?cp(b):b):s.battles.slice(),events:s.events.slice(),day:e.day};t.events.push(freezeJournalEntry({id:e.id,day:e.day,reason:e.reason,kind,input:cp(e)}));return t}
 let t=cp({...s,events:[],cohorts:[],battles:[]});t.battles=s.battles.map(ownBattle);t.cohorts=s.cohorts.map(c=>deepFrozen(c)?c:cp(c));t.events=s.events.map(safeJournalEntry);t.day=e.day;t.events.push(freezeJournalEntry({id:e.id,day:e.day,reason:e.reason,kind,input:cp(e)}));return t
}
function finish(t){working.delete(t);t.lots=t.lots.filter(l=>l.quantity);if(!light)validate(t);return t}
// The working copy of one step, by lot id and by what its pending recoveries hold. Late in a long war there are thousands
// of both, and looking through them all for every lot moved made each month, and opening a save, slower and slower.
// Only the steps below change a working copy: lots are added through add() alone, and plans through plan() and close().
const working=new WeakMap();
function index(t){let x=working.get(t);if(!x){x={lots:new Map(),held:new Map(),plans:new Map()};for(const l of t.lots)if(!x.lots.has(l.id))x.lots.set(l.id,l);for(const p of t.plans){if(!x.plans.has(p.id))x.plans.set(p.id,p);if(p.status==="pending")x.held.set(p.lotId,(x.held.get(p.lotId)??0)+p.quantity)}working.set(t,x)}return x}
const lot=(t,id)=>index(t).lots.get(id),held=(t,id)=>index(t).held.get(id)??0;
function add(t,l){const x=index(t);ok(pos(l.quantity)&&!x.lots.has(l.id),"invalid/new lot identity");t.lots.push(l);x.lots.set(l.id,l);return l}
function plan(t,p){const x=index(t);t.plans.push(p);x.plans.set(p.id,p);x.held.set(p.lotId,(x.held.get(p.lotId)??0)+p.quantity)}
function close(t,p,status){const x=index(t);p.status=status;x.held.set(p.lotId,x.held.get(p.lotId)-p.quantity)}
function debit(t,l,n){ok(pos(n)&&n<=l.quantity-held(t,l.id),"lot unavailable or scheduled");l.quantity-=n}
// Physical location is optional for the standalone roster. Strategic mode
// uses this same property on every lot, not a parallel inventory.
function place(s,e){
 let t=begin(s,e,"place");ok(Array.isArray(e.moves)&&e.moves.length,"placement moves required");
 for(let [i,m] of e.moves.entries()){
  let l=lot(t,m.lotId);ok(l&&l.status!=="committed"&&txt(m.place)&&m.place!==l.place,"invalid placement");
  // Whole-lot relocation preserves pending recovery identity.
  if(m.quantity===l.quantity){l.place=m.place;continue}
  debit(t,l,m.quantity);add(t,{...l,id:key(e.id,i),place:m.place,quantity:m.quantity,origin:e.id});
 }return finish(t)
}
function surrender(s,e){
 let t=begin(s,e,"surrender");ok(Array.isArray(e.moves)&&e.moves.length&&new Set(e.moves.map(m=>m.lotId)).size===e.moves.length&&txt(e.evidence),"explicit surrender evidence required");
 for(let [i,m] of e.moves.entries()){let l=lot(t,m.lotId),c=l&&cohort(t,l.cohortId);ok(l&&["ready","inactive","regrouping","wounded","damaged","disabled"].includes(l.status)&&B.allowed(c.domain).includes("captured")&&c.kind!=="administrative"&&txt(m.custodian)&&m.custodian!==l.owner,"invalid surrender lot");
  debit(t,l,m.quantity);add(t,{...l,id:key(e.id,i),status:"captured",custodian:m.custodian,quantity:m.quantity,origin:e.id})}return finish(t)
}
function registerDraft(s,e){
 let t=begin(s,e,"draft");ok(txt(e.stockId)&&!t.cohorts.some(c=>c.stockId===e.stockId)&&txt(e.faction)&&pos(e.quantity)&&txt(e.evidence),"explicit external draft stock required");
 let c={id:cid(e.stockId),stockId:e.stockId,roleStockId:null,faction:e.faction,profile:"draft horse",label:"external draft team",kind:"draft",domain:"creature",quantity:e.quantity,conditional:false,external:true,evidence:e.evidence};t.cohorts.push(c);add(t,{id:key(e.id,c.id),cohortId:c.id,owner:c.faction,custodian:c.faction,status:"inactive",quantity:c.quantity,origin:e.id});return finish(t)
}
function activate(s,e){
 let t=begin(s,e,"activate");ok(Array.isArray(e.moves)&&e.moves.length&&txt(e.evidence),"explicit mobilisation evidence required");
 for(let [i,m] of e.moves.entries()){let l=lot(t,m.lotId),c=l&&cohort(t,l.cohortId);ok(l?.status==="inactive"&&c.domain!=="nonfield"&&c.kind!=="administrative","nonfield/administrative or unavailable lot");debit(t,l,m.quantity);add(t,{...l,id:key(e.id,i),status:"ready",quantity:m.quantity,origin:e.id})}return finish(t)
}
// Build the exact Step 4 manifest from source inputs, never trust arbitrary
// external component claims. A local builder's source availability is superseded
// by the persistent lot reservation below.
function buildManifest(ledger,request){
 if(["SBG","WotR"].includes(request.system))return B.buildTabletop(ledger,request,request.options??{});
 ok(request.system==="LB"&&request.reservation&&request.config&&request.scale,"invalid LB request");
 let s=K.create(ledger,{day:request.reservation.day,assumption:"Local source allocation only"});s=K.reserve(s,request.reservation);
 let cfg=request.specialRequest?T.prepare(ledger,request.config,request.specialRequest):request.config;
 ok(!request.config.evsTactical,"supply original config and specialRequest, not precompiled manifest");
 return B.build(ledger,s,request.reservation.id,request.scale,cfg,request.options??{})
}
function reserve(s,ledger,e){
 let t=begin(s,e,"reserve"),m=buildManifest(G.forRoster(ledger,s.genesis),e.request);ok(m.day===e.day&&!t.battles.some(b=>b.id===m.battleId),"duplicate or misdated battle");
 ok(Array.isArray(e.sides)&&e.sides.length===2&&e.sides.every(a=>Array.isArray(a)&&a.length&&a.every(txt))&&new Set(e.sides.flat()).size===e.sides.flat().length,"explicit disjoint side owners required");
 ok(e.lotPicks==null||Array.isArray(e.lotPicks)&&e.lotPicks.every(p=>txt(p?.lotId)&&pos(p.quantity)),"invalid designated lots");
 let picks=e.lotPicks?new Map():null;if(picks)e.lotPicks.forEach((p,i)=>{const x=picks.get(p.lotId);if(x){x.left+=p.quantity}else picks.set(p.lotId,{left:p.quantity,order:i})});
 // Canonical designation is strict: every named lot must exist, be ready in its owner's custody and hold
 // the whole named quantity; afterwards every named quantity must have been debited exactly.
 if(picks)for(const [id,p] of picks){const l=lot(t,id);ok(l&&l.status==="ready"&&l.owner===l.custodian&&p.left<=l.quantity-held(t,id),"designated lot "+id+" is missing, not ready or smaller than the named quantity")}
 let overrides=e.owners??{},locations=e.locations??{},usedLocations=new Set(),usedOwners=new Set(),allocations=[];
 // A current muster attests exact selected physical package and rider pairing;
 // no stale per-battle readiness certificate is reusable.
 let packages=(m.specialAssignments??[]).filter(a=>a.parts.some(p=>p.crewPer||p.kind==="marauder")||a.packageParts?.length||a.escort||a.draught).map(a=>a.id);
 ok((!m.components.some(c=>c.riderComponent)&&!packages.length)||txt(e.musterEvidence),"current rider/package muster required");
 for(let c of m.components){
  let id=componentCohort(c),p=cohort(t,id);ok(p&&p.domain===c.domain&&p.faction===c.faction&&p.profile===c.profile,"unknown or incompatible physical cohort "+c.stockId);
  let owner=overrides[c.id]??p.faction;if(Object.hasOwn(overrides,c.id))usedOwners.add(c.id);
  ok(e.sides[c.side].includes(owner)&&p.kind!=="nonfield"&&p.kind!=="administrative","owner/side or nonfield commitment mismatch");
  let location=locations[c.id];if(Object.hasOwn(locations,c.id)){ok(txt(location),"invalid commitment location");usedLocations.add(c.id)}
  let eligible=t.lots.filter(l=>(location===undefined||l.place===location)&&l.cohortId===id&&l.owner===owner&&l.custodian===owner&&l.status==="ready"),left=c.quantity,sources=[];
  // Designated lots (guided picks) are debited first, exactly as picked; other ready lots of the same
  // source only make up a part the picks do not cover. Old requests carry no picks and are unchanged.
  if(picks){const mine=eligible.filter(l=>picks.has(l.id)).sort((a,b)=>picks.get(a.id).order-picks.get(b.id).order);
   for(let l of mine){let p=picks.get(l.id),n=Math.min(left,p.left,l.quantity-held(t,l.id));if(n){debit(t,l,n);sources.push({lotId:l.id,quantity:n,prior:cp(l)});left-=n;p.left-=n}if(!left)break}
   // A source with designated lots is never made up from unselected lots of that source.
   // With a designation, every ordinary personnel component must be designated; only implicit companions
   // (paired mounts with their riders, creatures and hardware of packages) are still allocated by source.
   ok(mine.length||c.riderComponent||c.domain!=="personnel","no designated lots for "+c.stockId+": designate its troops or use a source-only request");
   if(mine.length){ok(left===0,"designated lots do not cover "+c.stockId+": "+left+" more needed; designate them or use a source-only request");eligible=[]}else eligible=eligible.filter(l=>!picks.has(l.id))}
  for(let l of eligible){let n=Math.min(left,l.quantity-held(t,l.id));if(n){debit(t,l,n);sources.push({lotId:l.id,quantity:n,prior:cp(l)});left-=n}if(!left)break}
  ok(left===0,"insufficient ready stock "+c.stockId+(c.roleStockId?" / "+c.roleStockId:""));
  let lid=key("commitment",m.battleId,c.id);add(t,{id:lid,cohortId:id,owner,custodian:owner,status:"committed",quantity:c.quantity,origin:e.id,battleId:m.battleId,...(location!==undefined?{place:location}:{})});allocations.push({componentId:c.id,lotId:lid,owner,sources});
 }
 if(picks)ok([...picks.values()].every(p=>p.left===0),"designated lots not used exactly: a named lot quantity matches no component of this battle");
 ok(Object.keys(locations).every(k=>usedLocations.has(k)),"unused commitment location");
 ok(Object.keys(overrides).every(k=>usedOwners.has(k)),"unused ownership override");
 t.battles.push({id:m.battleId,status:"reserved",manifest:m,sides:cp(e.sides),allocations,musterEvidence:e.musterEvidence??null});return finish(t)
}
function cancel(s,e){
 let t=begin(s,e,"cancel"),b=t.battles.find(b=>b.id===e.battleId);ok(b?.status==="reserved","active reservation required");
 for(let a of b.allocations){let l=lot(t,a.lotId);l.status="ready";delete l.battleId}b.status="cancelled";b.closedDay=e.day;return finish(t)
}
function validateRosterRoles(s,m,roster,refs){
 
 for(let line of roster.lines){
  let ref=line.reference&&refs.find(r=>r.table===line.reference.table&&r.line===line.reference.line&&r.system===roster.system);
  if(!ref||roster.system!=="SBG")continue;
  let known=s.cohorts.filter(c=>c.roleStockId&&c.faction===ref.faction&&(c.profile===ref.pool||c.sourceRolePool===ref.pool)&&P.roleMatch(c.label,ref.role));
  if(known.length)for(let part of line.members){let c=m.components.find(c=>c.id===part.componentId);if(c.origin==="ordinary"&&c.faction===ref.faction&&(c.profile===ref.pool||c.sourceRolePool===ref.pool))ok(c.roleStockId&&known.some(x=>x.roleStockId===c.roleStockId),"ordinary remainder cannot replace scarce command/specialist role")}
 }
}
function replayFates(s,b,doc,refs){
 ok(doc?.schema==="EVS-settlement-v1"&&doc.battleId===b.id&&same(doc.components.map(({counts,...x})=>x),b.manifest.components),"settlement differs from reserved physical manifest");
 let f=F.start(b.manifest);
 for(let e of doc.events){
  switch(e.kind){
   case "LB-result":f=F.recordLB(f,e.transcript,{...e,...(e.estimate?{estimatePolicy:e.estimate.policy,acceptEstimatedFates:true}:{} )});break;
   case "tabletop-result":{
    let roster=e.roster,plan=roster.lines.map(l=>({id:l.id,items:l.items,members:l.members,reference:l.reference??undefined,profile:l.profile,options:l.options,roleEvidence:l.roleEvidence,reason:l.reason,perItem:l.members.map(x=>({componentId:x.componentId,quantity:x.quantity/l.items}))}));
    let actual=P.pack(b.manifest,roster.scope,refs,plan);ok(same(actual,roster),"tabletop roster no longer matches source/recipe");validateRosterRoles(s,b.manifest,roster,refs);f=F.recordTabletop(f,roster,e);break;
   }
   case "cancelled-scope":f=F.cancel(f,e.scope,e);break;
   case "reserve-assessment":f=F.assessReserves(f,e);break;
   case "finalize":f=F.finalize(f,e);break;
   case "transfer":f=F.transfer(f,e);break;
   case "schedule":f=F.schedule(f,e);break;
   case "cancel-plan":f=F.cancelPlan(f,e);break;
   case "advance":f=F.advance(f,e);break;
   case "muster":f=F.muster(f,e);break;
   default:throw Error("unknown battle fate event");
  }
 }
 let verified=F.exportSettlement(f);
 // Replay uses journalled explicit reports (including any estimated rows).
 ok(same(verified,doc),"settlement journal/result mismatch");return verified
}
function settle(s,e,refs){
 let t=begin(s,e,"settle"),b=t.battles.find(b=>b.id===e.battleId);ok(b?.status==="reserved","battle already closed or missing");
 let doc=replayFates(t,b,e.settlement,refs);ok(doc.day===e.day,"settlement date mismatch");
 let custody=e.custody??{},used=new Set(),lotsByComponent=new Map();
 for(let c of doc.components){
  let a=b.allocations.find(a=>a.componentId===c.id),l=lot(t,a.lotId);l.quantity=0;
  let out={};for(let [status,n] of Object.entries(c.counts)){if(!n)continue;
   let custodian=l.owner;if(status==="captured"){custodian=custody[c.id];ok(txt(custodian)&&custodian!==l.owner&&(custodian==="unknown"||b.sides[1-c.side].includes(custodian)),"captured stock needs explicit opposing custody or unknown");used.add(c.id)}
   let lid=key("fate",b.id,c.id,status);add(t,{id:lid,cohortId:l.cohortId,owner:l.owner,custodian,status,quantity:n,origin:e.id,battleId:b.id,componentId:c.id,...(l.place!==undefined?{place:l.place}:{})});out[status]=lid;
  }lotsByComponent.set(c.id,out)
 }
 ok(Object.keys(custody).every(k=>used.has(k)),"unused capture custody");
 for(let p of doc.recoveryPlans.filter(p=>p.status==="pending")){let lid=lotsByComponent.get(p.componentId)?.[p.from];ok(lid&&p.due>=t.day,"invalid imported recovery");plan(t,{id:key(b.id,p.id),lotId:lid,from:p.from,to:p.to,quantity:p.quantity,due:p.due,status:"pending",evidence:p.evidence,origin:b.id})}
 b.status="settled";b.closedDay=e.day;b.settlement=cp(doc);return finish(t)
}
const transitions={ready:["inactive","regrouping","wounded","captured","missing","disabled","dead","damaged","destroyed"],inactive:["dead","destroyed","damaged","missing"],regrouping:["ready","wounded","captured","missing","disabled","dead"],wounded:["regrouping","missing","disabled","dead"],captured:["regrouping","wounded","damaged","ready","disabled","dead","destroyed"],missing:["regrouping","wounded","captured","damaged","ready","disabled","dead","destroyed"],unassessed:["ready","regrouping","wounded","captured","missing","disabled","dead","damaged","destroyed"],disabled:["dead"],damaged:["ready","destroyed","captured","missing"],dead:[],destroyed:[]};
function move(s,e){
 let t=begin(s,e,"move");ok(Array.isArray(e.moves)&&e.moves.length&&txt(e.evidence),"explicit disposition evidence required");
 for(let [i,m] of e.moves.entries()){
  let l=lot(t,m.lotId),c=l&&cohort(t,l.cohortId);ok(l&&transitions[l.status]?.includes(m.to)&&(m.to==="inactive"||B.allowed(c.domain).includes(m.to)),"invalid disposition transition");
  ok(!(c.domain!=="hardware"&&["captured","missing"].includes(l.status)&&m.to==="ready"),"living returned through regrouping");
  let owner=l.owner,custodian=owner;
  if(m.to==="captured"){ok(txt(m.custodian)&&m.custodian!==owner,"explicit capture custody");custodian=m.custodian}
  if(m.newOwner!==undefined){ok(l.status==="captured"&&l.custodian!=="unknown"&&m.newOwner===l.custodian&&c.domain==="hardware"&&["ready","damaged"].includes(m.to),"only explicit captured hardware appropriation supported");owner=m.newOwner;custodian=owner}
  debit(t,l,m.quantity);add(t,{...l,id:key(e.id,i),owner,custodian,status:m.to,quantity:m.quantity,origin:e.id})
 }return finish(t)
}
function schedule(s,e){
 let t=begin(s,e,"schedule");ok(Array.isArray(e.plans)&&e.plans.length,"recovery plans required");
 for(let p of e.plans){let l=lot(t,p.lotId);ok(l&&txt(p.id)&&!index(t).plans.has(p.id)&&pos(p.quantity)&&p.quantity<=l.quantity-held(t,l.id)&&nat(p.due)&&p.due>=t.day&&txt(p.evidence)&&({wounded:"regrouping",regrouping:"ready",damaged:"ready"})[l.status]===p.to,"invalid recovery plan");plan(t,{...cp(p),from:l.status,status:"pending",origin:e.id})}return finish(t)
}
function cancelPlan(s,e){let t=begin(s,e,"cancel-plan"),p=t.plans.find(p=>p.id===e.planId);ok(p?.status==="pending","pending plan required");close(t,p,"cancelled");return finish(t)}
function advance(s,e){
 let t=begin(s,e,"advance");
 for(let p of t.plans.filter(p=>p.status==="pending"&&p.due<=t.day).sort((a,b)=>a.due-b.due||a.id.localeCompare(b.id))){let l=lot(t,p.lotId);ok(l&&l.status===p.from,"recovery cohort unavailable");close(t,p,"applied");p.appliedDay=p.due;debit(t,l,p.quantity);add(t,{...l,id:key("recovery",p.id),status:p.to,quantity:p.quantity,origin:e.id})}return finish(t)
}
// Battles and recoveries leave people of one kind, in one place and in the same state, spread over many small lots. This
// joins them into one lot, so that a long war does not grow slower and its save larger for nothing. Only people and things
// ready to use are joined, and scattered or wounded ones that will recover at the same time; losses keep the battle they
// belong to. Recoveries already carried out are dropped from the list.
function alike(s){
 const at=new Map(s.events.map(e=>[e.id,e.day+"|"+(e.kind==="advance")])),kept=new Set(s.plans.filter(p=>p.status==="pending").map(p=>p.lotId)),by=new Map();
 for(const l of s.lots){if(!["ready","regrouping","wounded"].includes(l.status)||kept.has(l.id))continue;
  const k=key(l.cohortId,l.owner,l.custodian,l.status,l.place??null,l.package??null,l.status==="ready"?null:at.get(l.origin)??null),a=by.get(k);if(a)a.push(l);else by.set(k,[l])}
 return [...by.values()].filter(a=>a.length>1)
}
const spare=s=>sum(alike(s),a=>a.length-1);
// New soldiers take the places of the dead and missing (trial, 2026-12-28; strategic_campaign.cjs says how many). The
// cohort grows by them and remembers how many joined it, so that its opening strength stays known.
const opened=c=>c.quantity-(c.raised??0);
function raise(s,e){
 let t=begin(s,e,"raise");ok(Array.isArray(e.moves)&&e.moves.length&&new Set(e.moves.map(m=>m.cohortId)).size===e.moves.length&&txt(e.evidence),"explicit new soldiers required");
 for(let [i,m] of e.moves.entries()){const at=t.cohorts.findIndex(c=>c.id===m.cohortId),c=t.cohorts[at];ok(c?.domain==="personnel"&&c.kind==="ordinary"&&!c.conditional&&pos(m.quantity)&&txt(m.place)&&serving(t,c.id)+m.quantity<=opened(c),"new soldiers can only fill places the dead and missing left");
  t.cohorts[at]={...c,quantity:c.quantity+m.quantity,raised:(c.raised??0)+m.quantity};add(t,{id:key(e.id,i),cohortId:c.id,owner:c.faction,custodian:c.faction,status:"ready",quantity:m.quantity,origin:e.id,place:m.place,raised:true})}
 return finish(t)
}
const LOST=["dead","missing"],serving=(s,id)=>sum(s.lots.filter(l=>l.cohortId===id&&!LOST.includes(l.status)),l=>l.quantity);
function tidy(s,e){
 let t=begin(s,e,"tidy");for(const [first,...rest] of alike({...t,events:s.events}))for(const l of rest){first.quantity+=l.quantity;l.quantity=0}
 t.plans=t.plans.filter(p=>p.status==="pending");return finish(t)
}
function availability(s){validate(s);return s.cohorts.map(c=>({...cp(c),owners:[...new Set(s.lots.filter(l=>l.cohortId===c.id).map(l=>l.owner))].map(owner=>({owner,counts:Object.fromEntries(["inactive","committed",...B.statuses].map(k=>[k,sum(s.lots.filter(l=>l.cohortId===c.id&&l.owner===owner&&l.status===k),l=>l.quantity)]))}))}))}
function inspect(s){validate(s);let out=new Map();for(let l of s.lots){let c=cohort(s,l.cohortId),k=key(l.owner,c.domain,l.status),x=out.get(k)??{owner:l.owner,domain:c.domain,status:l.status,quantity:0};x.quantity+=l.quantity;out.set(k,x)}return [...out.values()]}
// P03 (owner-approved 2026-12-20): stand a reserve package down or recall it. Whole lots keep their
// identity; a partial lot becomes a deterministic child with this event as origin. The package tag is a
// reference to physical lots, not a second inventory. Only ready<->inactive (personnel/hardware) or
// ready->ready (package animals, which stay fed on the military ledger) is allowed.
function packageLots(s,e){
 let t=begin(s,e,"package");ok(Array.isArray(e.moves)&&e.moves.length&&new Set(e.moves.map(m=>m.lotId)).size===e.moves.length&&txt(e.package)&&["stand-down","recall"].includes(e.mode),"explicit package moves required");
 for(let [i,m] of e.moves.entries()){
  let l=lot(t,m.lotId),c=l&&cohort(t,l.cohortId),down=e.mode==="stand-down";
  ok(l&&txt(m.place)&&pos(m.quantity)&&m.quantity<=l.quantity-held(t,l.id)&&!c.conditional&&c.domain!=="nonfield"&&c.kind!=="administrative","package lot unavailable");
  ok(down?l.status==="ready"&&!l.package:l.package===e.package&&l.status===(c.domain==="creature"?"ready":"inactive"),"invalid package transition");
  let status=c.domain==="creature"?"ready":down?"inactive":"ready",apply=x=>{x.status=status;x.place=m.place;if(down)x.package=e.package;else delete x.package};
  if(m.quantity===l.quantity){apply(l);continue}
  debit(t,l,m.quantity);let n={...l,id:key(e.id,i),quantity:m.quantity,origin:e.id};apply(n);add(t,n);
 }return finish(t)
}
function apply(s,ledger,refs,kind,e){switch(kind){case "tidy":return tidy(s,e);case "raise":return raise(s,e);case "package":return packageLots(s,e);case "place":return place(s,e);case "surrender":return surrender(s,e);case "draft":return registerDraft(s,e);case "activate":return activate(s,e);case "reserve":return reserve(s,ledger,e);case "cancel":return cancel(s,e);case "settle":return settle(s,e,refs);case "move":return move(s,e);case "schedule":return schedule(s,e);case "cancel-plan":return cancelPlan(s,e);case "advance":return advance(s,e);default:throw Error("unknown campaign event "+kind)}}
function replay(ledger,refs,document){let s=create(ledger,document.genesis);for(let event of document.events)s=apply(s,ledger,refs,event.kind,event.input);ok(same(s,document),"campaign snapshot/journal mismatch");return s}
module.exports={spare,lightly,create,validate,partition,place,surrender,registerDraft,activate,buildManifest,reserve,cancel,settle,move,schedule,cancelPlan,advance,inspect,availability,apply,replay,cid,componentCohort,validateRosterRoles};
