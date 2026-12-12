"use strict";
const B=require("./battle_components.cjs"),P=require("./tabletop_roster.cjs"),O=require("./campaign_outcome.cjs");
const copy=x=>JSON.parse(JSON.stringify(x)),ok=(v,m)=>{if(!v)throw Error(m)},nat=n=>Number.isSafeInteger(n)&&n>=0,pos=n=>nat(n)&&n>0,txt=x=>typeof x==="string"&&x.trim().length>0,sum=(a,f)=>a.reduce((n,x)=>n+f(x),0),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const states=["fresh","spent","withdrawn","routed","shattered"];
const empty=()=>Object.fromEntries(B.statuses.map(k=>[k,0]));
const split=(n,rates)=>{
 let parts=Object.entries(rates).map(([k,p])=>({k,p,n:Math.floor(n*p),fraction:n*p-Math.floor(n*p)}));
 let left=n-sum(parts,x=>x.n);ok(left>=0&&left<=parts.length,"invalid rounded total");
 let ranked=[...parts].sort((a,b)=>b.fraction-a.fraction||a.k.localeCompare(b.k));for(let i=0;i<left;i++)ranked[i].n++;
 return Object.fromEntries(parts.map(x=>[x.k,x.n]));
};
// Discretionary play presets, NOT empirical calibration. Explicit opt-in, editable.
// Split only ordinary personnel; survivors of a disrupted formation regroup.
const presets=Object.fromEntries(Object.entries(O.policies).map(([name,policy])=>[name,Object.fromEntries(states.map(k=>{
 let [dead,wounded,missing]=policy[k],remain=1-dead-wounded-missing;
 return [k,{dead,wounded,missing,[k==="fresh"?"ready":"regrouping"]:remain}];
}))]));
function policy(name){ok(presets[name],"unknown provisional policy");return {id:"illustrative-"+name,provenance:"Uncalibrated gameplay assumption, derived from old illustrative LB policy; not historical casualty evidence.",rates:copy(presets[name])}}
function forecast(manifest,state,policy){
 B.validate(manifest);ok(state.ended&&manifest.scopes.find(s=>s.id==="main").system==="LB"&&txt(policy?.id)&&txt(policy.provenance),"terminal LB and explicit estimate policy required");
 for(let k of states){let r=policy.rates?.[k];ok(r&&Object.entries(r).every(([s,p])=>B.allowed("personnel").includes(s)&&Number.isFinite(p)&&p>=0&&p<=1)&&Math.abs(Object.values(r).reduce((n,p)=>n+p,0)-1)<1e-9,"invalid explicit policy "+k)}
 let status=new Map(state.units.map(u=>[u.id,u.status])),rows=[],eligible=manifest.components.filter(r=>r.scope==="main"&&r.origin==="ordinary"&&r.kind==="ordinary"&&!r.assignment&&status.has(r.target));
 // Round once per side/status then distribute to exact source components with
 // largest remainder, avoiding independent rounding of tiny stock fragments.
 for(let side of [0,1])for(let k of states){
  let a=eligible.filter(r=>r.side===side&&status.get(r.target)===k);if(!a.length)continue;
  let total=sum(a,r=>r.quantity),counts=split(total,policy.rates[k]),left=a.map(r=>({r,n:r.quantity,counts:{}}));
  // Sequential proportional allocation, stable largest remainder by ID.
  for(let [fate,n] of Object.entries(counts)){if(!n)continue;let avail=sum(left,x=>x.n),r=left.map(x=>({x,n:Math.floor(n*x.n/avail),frac:n*x.n/avail-Math.floor(n*x.n/avail)})),delta=n-sum(r,x=>x.n);r.sort((a,b)=>b.frac-a.frac||a.x.r.id.localeCompare(b.x.r.id));for(let i=0;i<delta;i++)r[i].n++;
   for(let {x,n} of r){ok(n<=x.n,"estimate distribution overdraw");x.n-=n;if(n)x.counts[fate]=n}
  }
  for(let x of left){ok(x.n===0,"estimate not conserved");rows.push({componentId:x.r.id,counts:x.counts,tacticalStatus:k,evidence:"Estimate "+policy.id})}
 }
 return {status:"estimate only; not posted without explicit approval",policy:copy(policy),rows,excluded:manifest.components.filter(x=>!eligible.includes(x)).map(x=>x.id)};
}
function start(manifest){
 B.validate(manifest);let s={schema:"EVS-battle-fates-v1",manifest:copy(manifest),day:manifest.day,scopes:manifest.scopes.map(x=>({...x,status:"open"})),rows:manifest.components.map(r=>({componentId:r.id,counts:{...empty(),unassessed:r.quantity}})),events:[],plans:[],reserveAssessed:false,finalized:false};validate(s);return s
}
function validate(s){
 B.validate(s.manifest);ok(s.schema==="EVS-battle-fates-v1"&&nat(s.day)&&s.day>=s.manifest.day&&s.rows.length===s.manifest.components.length&&new Set(s.rows.map(r=>r.componentId)).size===s.rows.length,"invalid fate state");
 let index=new Map(s.manifest.components.map(r=>[r.id,r]));
 for(let row of s.rows){let r=index.get(row.componentId);ok(r&&Object.keys(row.counts).length===B.statuses.length&&B.statuses.every(k=>nat(row.counts[k])&&(B.allowed(r.domain).includes(k)||row.counts[k]===0))&&sum(B.statuses,k=>row.counts[k])===r.quantity,"nonconserved fate row")}
 ok(s.scopes.length===s.manifest.scopes.length&&new Set(s.scopes.map(x=>x.id)).size===s.scopes.length&&s.scopes.every(x=>s.manifest.scopes.some(y=>x.id===y.id&&x.system===y.system)&&["open","recorded","cancelled"].includes(x.status)),"bad scope state");
 ok(new Set(s.events.map(e=>e.id)).size===s.events.length&&s.events.every((e,i)=>txt(e.id)&&nat(e.day)&&e.day<=s.day&&(!i||e.day>=s.events[i-1].day)),"invalid event journal");
 ok(new Set(s.plans.map(p=>p.id)).size===s.plans.length&&s.plans.every(p=>txt(p.id)&&nat(p.due)&&["pending","applied","cancelled"].includes(p.status)&&index.has(p.componentId)&&pos(p.quantity)),"invalid recovery plan");
 let reserved=new Map();for(let p of s.plans.filter(p=>p.status==="pending")){let key=JSON.stringify([p.componentId,p.from]),q=(reserved.get(key)??0)+p.quantity;reserved.set(key,q);ok(p.due>=s.day&&q<=s.rows.find(r=>r.componentId===p.componentId).counts[p.from],"recovery plan overdraw or overdue")}
 ok(!s.finalized||s.reserveAssessed&&s.scopes.every(x=>x.status!=="open"),"unfinished battle finalized");return true
}
function event(s,e,kind){validate(s);ok(txt(e.id)&&!s.events.some(x=>x.id===e.id)&&nat(e.day)&&e.day>=s.day&&txt(e.reason),"invalid event identity/date/reason");let t=copy(s);t.day=e.day;t.events.push({id:e.id,day:e.day,kind,reason:e.reason});return t}
function assessment(r,a){
 ok(a&&a.counts&&txt(a.evidence)&&Object.entries(a.counts).every(([k,n])=>B.allowed(r.domain).includes(k)&&nat(n))&&sum(Object.values(a.counts),x=>x)<=r.quantity,"invalid disposition "+r.id);
 let counts={...empty(),...a.counts};counts.unassessed+=r.quantity-sum(Object.values(counts),x=>x);return counts
}
function setRows(s,rows,reports){
 let seen=new Set(),ix=new Map(rows.map(r=>[r.id,r]));ok(Array.isArray(reports),"reports must be an array");
 for(let a of reports){let r=ix.get(a.componentId);ok(r&&!seen.has(r.id),"duplicate or wrong-scope disposition");seen.add(r.id);let x=s.rows.find(x=>x.componentId===r.id);x.counts=assessment(r,a)}
}
function replayLB(m,document){
 ok(m.config&&same(m.config,document?.config),"LB transcript must match battle config");
 let G=require("./native_game.cjs");if(m.config.evsTactical)G=G.withExperiment(require("./evs_tactical_rules.cjs"));
 let S=require("./manual_session.cjs").withGame(G),s=S.replay(document).state;ok(s.ended,"LB transcript is not terminal");return s
}
function recordLB(s,document,e){
 let m=s.manifest,scope=s.scopes.find(x=>x.id==="main");ok(scope?.system==="LB"&&scope.status==="open","LB main scope not open");
 let terminal=replayLB(m,document),t=event(s,e,"LB-result"),rows=m.components.filter(x=>x.scope==="main"),reports=copy(e.reports??[]),est=null;
 if(e.estimatePolicy){ok(e.acceptEstimatedFates===true,"explicit approval required to post estimated fates");est=forecast(m,terminal,e.estimatePolicy);let explicit=new Set(reports.map(r=>r.componentId));reports.push(...est.rows.filter(r=>!explicit.has(r.componentId)))}
 // Native killed is literal for ordinary mortal heroes, but Sauron's bodily
 // destruction is not permanent spiritual death. Keep it explicitly unresolved.
 for(let r of rows.filter(r=>r.kind==="hero"&&r.assignment)){
  let a=m.config.evsTactical?.assignments.find(a=>a.id===r.assignment);
  if(a?.mode==="general"&&terminal.generals.find(g=>g.id===a.target)?.status==="killed"&&r.label!=="Sauron"){
   let explicit=reports.find(x=>x.componentId===r.id);ok(!explicit||explicit.counts.dead===r.quantity,"confirmed native general death cannot be reversed by report");
   if(!explicit)reports.push({componentId:r.id,counts:{dead:r.quantity},evidence:"Native general killed; linked mortal hero."})
  }
 }
 setRows(t,rows,reports);let out=O.metrics(terminal);Object.assign(t.scopes.find(x=>x.id==="main"),{status:"recorded",fieldPossession:out.fieldPossession,fieldStatus:out.fieldStatus,turn:out.turn,resultEvent:e.id});
 Object.assign(t.events.at(-1),{scope:"main",reports,estimate:est,terminal:out,transcript:copy(document)});validate(t);return t
}
function recordTabletop(s,roster,e){
 P.validate(s.manifest,roster);let scope=s.scopes.find(x=>x.id===roster.scope);ok(scope?.status==="open"&&[0,1,null].includes(e.fieldPossession)&&txt(e.fieldStatus),"tabletop scope not open or missing field adjudication");
 let t=event(s,e,"tabletop-result"),rows=s.manifest.components.filter(x=>x.scope===scope.id),index=new Map(rows.map(r=>[r.id,r])),aggregate=new Map(),seen=new Set(),removals=e.removals??[];
 ok(Array.isArray(removals)&&new Set(removals.map(r=>r.lineId)).size===removals.length&&removals.every(r=>roster.lines.some(l=>l.id===r.lineId&&nat(r.removed)&&r.removed<=l.items)),"invalid tabletop removal counts");
 function take(slot,part,a){let r=index.get(part.componentId),key=JSON.stringify([slot,r.id]);ok(!seen.has(key),"duplicate tabletop component assessment");seen.add(key);let counts=assessment({...r,quantity:part.quantity},a),x=aggregate.get(r.id)??empty();for(let k of B.statuses)x[k]+=counts[k];aggregate.set(r.id,x)}
 for(let a of e.reports??[]){let l=roster.lines.find(l=>l.id===a.lineId),p=l?.members.find(p=>p.componentId===a.componentId);ok(p,"invalid tabletop member report");take(l.id,p,a)}
 for(let a of e.residualReports??[]){let p=roster.residuals.find(p=>p.componentId===a.componentId);ok(p,"invalid residual report");take(null,p,a)}
 // Unreported components and unused roster remainder stay unassessed; a
 // removed multi-part model is not automatically a dead rider and dead mount.
 for(let [id,c] of aggregate){let r=index.get(id),n=sum(Object.values(c),x=>x);c.unassessed+=r.quantity-n;t.rows.find(x=>x.componentId===id).counts=c}
 Object.assign(t.scopes.find(x=>x.id===scope.id),{status:"recorded",fieldPossession:e.fieldPossession,fieldStatus:e.fieldStatus,resultEvent:e.id});
 Object.assign(t.events.at(-1),{scope:scope.id,roster:copy(roster),removals:copy(removals),reports:copy(e.reports??[]),residualReports:copy(e.residualReports??[]),fieldPossession:e.fieldPossession,fieldStatus:e.fieldStatus});validate(t);return t
}
function cancel(s,scopeId,e){let scope=s.scopes.find(x=>x.id===scopeId);ok(scope?.status==="open","only open scope may be cancelled");let t=event(s,e,"cancelled-scope");Object.assign(t.scopes.find(x=>x.id===scopeId),{status:"cancelled",resultEvent:e.id});setRows(t,s.manifest.components.filter(r=>r.scope===scopeId),e.reports??[]);t.events.at(-1).scope=scopeId;t.events.at(-1).reports=copy(e.reports??[]);validate(t);return t}
function assessReserves(s,e){ok(!s.reserveAssessed&&!s.finalized,"reserve assessment already recorded");let t=event(s,e,"reserve-assessment");setRows(t,s.manifest.components.filter(r=>r.scope==="reserve"),e.reports??[]);t.reserveAssessed=true;t.events.at(-1).reports=copy(e.reports??[]);validate(t);return t}
function finalize(s,e){ok(!s.finalized&&s.reserveAssessed&&s.scopes.every(x=>x.status!=="open"),"all scopes and reserves need adjudication");let t=event(s,e,"finalize");t.finalized=true;validate(t);return t}
const transitions={
 ready:["regrouping","wounded","captured","missing","disabled","dead","damaged","destroyed"],regrouping:["ready","wounded","captured","missing","disabled","dead"],
 wounded:["regrouping","disabled","dead"],captured:["regrouping","wounded","damaged","ready","disabled","dead","destroyed"],
 missing:["regrouping","wounded","captured","damaged","ready","disabled","dead","destroyed"],unassessed:["ready","regrouping","wounded","captured","missing","disabled","dead","damaged","destroyed"],
 disabled:["dead"],damaged:["ready","destroyed","captured","missing"],dead:[],destroyed:[]
};
function checkMove(s,m){let r=s.manifest.components.find(r=>r.id===m.componentId);ok(r&&pos(m.quantity)&&B.allowed(r.domain).includes(m.from)&&B.allowed(r.domain).includes(m.to)&&transitions[m.from]?.includes(m.to),"invalid recovery transition");ok(!(["captured","missing"].includes(m.from)&&m.to==="ready"&&r.domain!=="hardware"),"living prisoners/missing return through regrouping");return r}
function transfer(s,e){ok(s.finalized&&Array.isArray(e.moves)&&e.moves.length,"finalized battle and explicit moves required");let t=event(s,e,"transfer"),debits=new Map();
 for(let m of e.moves){checkMove(s,m);let key=JSON.stringify([m.componentId,m.from]),n=(debits.get(key)??0)+m.quantity;debits.set(key,n);let held=sum(s.plans.filter(p=>p.status==="pending"&&p.componentId===m.componentId&&p.from===m.from),p=>p.quantity);ok(n+held<=s.rows.find(r=>r.componentId===m.componentId).counts[m.from],"recovery overdraw")}
 for(let m of e.moves){let r=t.rows.find(r=>r.componentId===m.componentId);r.counts[m.from]-=m.quantity;r.counts[m.to]+=m.quantity}t.events.at(-1).moves=copy(e.moves);validate(t);return t
}
function schedule(s,e){ok(s.finalized&&Array.isArray(e.plans)&&e.plans.length,"finalized battle and recovery plan required");let t=event(s,e,"schedule");
 for(let p of e.plans){checkMove(s,p);ok(txt(p.id)&&!t.plans.some(x=>x.id===p.id)&&nat(p.due)&&p.due>=e.day&&txt(p.evidence)&&[["wounded","regrouping"],["regrouping","ready"],["damaged","ready"]].some(x=>x[0]===p.from&&x[1]===p.to),"invalid dated recovery plan");t.plans.push({...copy(p),status:"pending"})}
 t.events.at(-1).plans=copy(e.plans);validate(t);return t
}
function cancelPlan(s,e){let p=s.plans.find(p=>p.id===e.planId);ok(p?.status==="pending","pending plan required");let t=event(s,e,"cancel-plan");t.plans.find(p=>p.id===e.planId).status="cancelled";t.events.at(-1).planId=e.planId;validate(t);return t}
function advance(s,e){ok(s.finalized,"finalized battle required");validate(s);ok(nat(e.day)&&e.day>=s.day&&txt(e.id)&&txt(e.reason)&&!s.events.some(x=>x.id===e.id),"invalid time advance");let t=copy(s);
 let due=t.plans.filter(p=>p.status==="pending"&&p.due<=e.day).sort((a,b)=>a.due-b.due||a.id.localeCompare(b.id));
 for(let p of due){let r=t.rows.find(r=>r.componentId===p.componentId);ok(r.counts[p.from]>=p.quantity,"scheduled recovery unavailable");r.counts[p.from]-=p.quantity;r.counts[p.to]+=p.quantity;p.status="applied";p.appliedDay=p.due;}
 t.day=e.day;t.events.push({id:e.id,day:e.day,kind:"advance",reason:e.reason,appliedPlans:due.map(p=>p.id)});validate(t);return t
}
function exportSettlement(s){
 validate(s);ok(s.finalized,"finalize before settlement export");let by=new Map();
 for(let r of s.manifest.components){let x=by.get(r.stockId)??{stockId:r.stockId,domain:r.domain,side:r.side,quantity:0,counts:empty()};ok(x.domain===r.domain&&x.side===r.side,"source identity conflict");x.quantity+=r.quantity;let c=s.rows.find(x=>x.componentId===r.id).counts;for(let k of B.statuses)x.counts[k]+=c[k];by.set(r.stockId,x)}
 let packageReadiness=[];
 // Conservative upper bound only: exact crew/beast/draft pairing must be mustered.
 for(let a of s.manifest.config?.evsTactical?.assignments??[]){
  let rs=s.manifest.components.filter(r=>r.assignment===a.id);if(!rs.length)continue;
  let primary=rs.filter(r=>r.part==="primary"),companions=rs.filter(r=>r.part==="companion"||r.kind==="draft"||r.role==="Mûmak escort");
  if(primary.length&&companions.length){let q=sum(primary,r=>r.quantity),available=r=>s.rows.find(x=>x.componentId===r.id).counts.ready,groups=new Map();for(let r of companions){let k=r.role==="Mûmak escort"?"escort":r.kind;let z=groups.get(k)??{quantity:0,ready:0};z.quantity+=r.quantity;z.ready+=available(r);groups.set(k,z)}
   let bound=Math.min(sum(primary,available),...[...groups.values()].map(x=>Math.floor(x.ready*q/x.quantity)));packageReadiness.push({assignment:a.id,primaryQuantity:q,readyUpperBound:bound,pairedReady:null,requiresMuster:true});}
 }
 return {schema:"EVS-settlement-v1",battleId:s.manifest.battleId,day:s.day,location:s.manifest.location,scopes:copy(s.scopes),stocks:[...by.values()],components:s.manifest.components.map(r=>({...r,counts:copy(s.rows.find(x=>x.componentId===r.id).counts)})),packageReadiness,recoveryPlans:copy(s.plans),events:copy(s.events),note:"Battle-local report; apply once to the persistent campaign ledger in Step 5. No territory change or captured ownership transfer inferred."}
}
module.exports={start,validate,policy,forecast,recordLB,recordTabletop,cancel,assessReserves,finalize,transfer,schedule,cancelPlan,advance,exportSettlement};
