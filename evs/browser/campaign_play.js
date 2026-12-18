/* EVS v80a: referee-approved objectives and bounded campaign progression. No new physical rules. */
(function(root){
"use strict";
const E=root.EVS,C=root.EVSCommand,L=root.EVSLogistics,S=()=>E.context().S;
const assert=(ok,msg)=>{if(!ok)throw Error(msg)},by=(a,id)=>a.find(x=>x.id===id),sum=(a,f)=>a.reduce((n,x)=>n+f(x),0);
function editable(w){assert(w?.actor===null&&w.state.phase==="orders","Switch to referee in the orders phase");}
function available(w){
 const s=w.state,p=C.data(w);
 const assigned=new Set(p.operations.filter(o=>!o.paused&&o.kind!=="mobilize").flatMap(o=>o.members.map(m=>m.id))),reserved=new Set(s.engagements.filter(e=>e.status==="reserved").flatMap(e=>e.groups));
 return s.groups.filter(g=>!assigned.has(g.id)&&!reserved.has(g.id)&&S().demand(s,g)>0);
}
function eligible(w,scope){
 const [kind,...tail]=String(scope).split(":"),id=tail.join(":"),factions=kind==="coalition"?by(C.data(w).coalitions,id)?.factions:kind==="faction"?[id]:null;
 assert(kind==="army"||((kind==="coalition"||kind==="faction")&&factions?.length),"Choose an army, faction or coalition");
 return available(w).filter(g=>kind==="army"?g.id===id:factions.includes(g.owner));
}
function scopes(w){const groups=available(w),owners=new Set(groups.map(g=>g.owner));return [...C.data(w).coalitions.filter(c=>c.factions.some(f=>owners.has(f))).map(c=>["coalition:"+c.id,c.name]),...w.state.factions.filter(f=>owners.has(f)).map(f=>["faction:"+f,f]),...groups.map(g=>["army:"+g.id,g.owner+" — "+(g.name??g.id)])];}
function contacts(w){return S().contacts(w.state);}
function prepareNetwork(w,id){
 editable(w);const o=by(C.data(w).operations,id);assert(o&&!o.paused,"Choose an active objective");
 if(!o.autoNetwork)return {next:w,issue:null,summary:"Local and route supply will be handled by the existing planner."};
 if(!L.data(w).enabled||!L.data(w).build||L.data(w).infrastructureFirst===false||L.data(w).holdDeficit===false)return {next:w,issue:"Restore automatic logistics, construction, infrastructure-first deployment and ration protection or pause this automated objective.",summary:"Supply network not approved."};
 if(!L.requiresInfrastructure(w,o))return {next:w,issue:null,summary:"Local and route supply will be handled by the existing planner."};
 if((L.data(w).networks??[]).some(n=>n.operation===id))return {next:w,issue:null,summary:"An approved supply network already exists."};
 try{
  const survey=L.planOperationNetwork(w,id);
  if(survey.issue||survey.routed!==survey.operationDemand||survey.assignments?.length!==o.members.length)return {next:w,issue:survey.issue??"Survey could not supply every whole army; leave builders unassigned, widen the staging area, review rights or choose another objective.",summary:"No incomplete network authorized."};
  const next=L.scheduleParallel(w,survey),missing=new Set([...survey.lines,...(survey.marchRoutes??[])].flatMap(l=>l.missing.map(m=>m.hex))).size;
  return {next,issue:null,summary:`Supply plan: ${survey.lines.length} recurring route(s), ${missing} required relay endpoint(s), ${survey.operationDemand.toLocaleString('en-CA')} food/month. Real construction, freight and buffers must precede departure.`};
 }catch(e){return {next:w,issue:e.message,summary:"No incomplete network authorized."};}
}
function draft(w,{scope,ids,target,radius=3,kind="assemble"}){
 editable(w);assert(["march","assemble","attack","defend"].includes(kind),"Choose a march, concentration, defence or attack objective");
 const available=eligible(w,scope),allowed=new Set(available.map(g=>g.id));assert(Array.isArray(ids)&&ids.length>0&&new Set(ids).size===ids.length&&ids.every(id=>allowed.has(id)),"Select available, unassigned armies; battle-reserved formations cannot be reassigned");
 assert(w.state.hexes.some(h=>h.id===target&&w.state.rules.terrainCost[h.terrain]!=null),"Choose a traversable map objective");
 assert(Number.isSafeInteger(radius)&&radius>=0&&radius<=12,"Staging radius must be 0–12 hexes");
 const march=kind==="march";if(march)radius=0;
 const point=JSON.parse(E.context().source("v63a_recovered_hydrography.json")).points.find(p=>p[1]+","+p[2]===target),name=point?`${point[0]} (${target})`:target,autoNetwork=!march&&!(kind==="attack"&&radius===0),label=march?"March":C.labels[kind];
 // A finite move uses the existing exact-hex reinforcement and relay rules;
 // unlike concentration it does not promise a permanent full-army berth.
 let next=C.add(w,{name:label+" - "+name,kind:march?"reinforce":kind,ids,target:{type:"hex",id:target},radius,autoLoad:true,autoNetwork,finiteMarch:march});
 const id=C.data(next).operations.at(-1).id;
 // This is an explicit referee preview, never a grant of diplomatic rights,
 // invented construction crews, capacity or permission to split formations.
 next=L.configure(next,{enabled:true,build:true,infrastructureFirst:true,holdDeficit:true,fairRations:true,stagger:true});
 const result=prepareNetwork(next,id);
 return {...result,id,summary:[`${label} ${ids.length} formation(s) to ${name}${radius?` (within ${radius} hexes)`:''}.`,"Enable automatic provisioning, lawful construction, staged departures and ration protection. No diplomatic rights or reserve mobilisation granted.",result.summary,...(march?["Finite journey: arrival does not guarantee indefinite provisioning at the destination."]:[]),...(result.issue?["HOLD: "+result.issue,"No complete supply plan has been established."]:[])].join("\n")};
}
function status(w,o,{routes=false}={}){
 if(o.kind==="mobilize")return null;
 const s=w.state,n=(L.data(w).networks??[]).find(n=>n.operation===o.id),target=o.target.type==="group"?by(s.groups,o.target.id)?.hex:o.target.id;
 const assigned=new Map((n?.assignments??[]).map(a=>[a.id,a.hex])),rows=[],contactHexes=new Set(contacts(w).map(a=>a.hex));
 for(const m of o.members){const g=by(s.groups,m.id),goal=assigned.get(m.id)??target;if(!g||g.owner!==m.owner||!goal){rows.push({id:m.id,arrived:false,detail:"Missing participant or objective"});continue}
  const arrived=!contactHexes.has(g.hex)&&(assigned.has(m.id)?g.hex===goal:C.distance(g.hex,goal)<=o.radius),entry={id:m.id,arrived,hex:g.hex,goal,detail:contactHexes.has(g.hex)?"Hostile contact — battle required":arrived?"At assigned objective (position only)":"Awaiting movement"};
  if(routes&&!arrived){const plan=C.plan(s,g,assigned.has(m.id)?{...o,kind:"assemble",target:{type:"hex",id:goal},radius:0}:o);entry.earliestMonths=Number.isSafeInteger(plan.months)?plan.months+1:null;entry.detail=plan.problem??(plan.retreat?"Retreat required":"Route available; supply and capacity can delay departure");}
  rows.push(entry);
 }
 const arrived=rows.filter(r=>r.arrived).length,remaining=rows.filter(r=>!r.arrived),eta=routes&&remaining.length&&remaining.every(r=>Number.isSafeInteger(r.earliestMonths))?Math.max(...remaining.map(r=>r.earliestMonths)):null;
 const start=s.genesis.calendarStart,monthIndex=eta===null||!start?null:start.month-1+s.turn+eta-1,etaDate=eta===null?null:monthIndex===null?`turn ${s.turn+eta-1}`:`${["January","February","March","April","May","June","July","August","September","October","November","December"][monthIndex%12]} ${start.era??"S.A."} ${start.year+Math.floor(monthIndex/12)}`;
 return {arrived,total:rows.length,rows,eta,etaDate,network:n?.activated?"Active supply network":n?"Supply construction / commissioning":o.autoNetwork||L.requiresInfrastructure(w,o)?"No approved network":"Local / route supply",pendingNetwork:!o.paused&&o.autoNetwork&&!n};
}
function advance(w,{passes=3,budget=120}={}){
 editable(w);assert(Number.isSafeInteger(passes)&&passes>=1&&passes<=5,"Invalid preview pass limit");
 const initial=contacts(w)[0];if(initial)return {next:w,contact:initial,stop:true,stopReason:`Hostile contact at ${initial.hex}; resolve the battle before advancing`,advanced:false,commands:0,results:[],issues:[],risk:[]};
 let next=w,results=[],issues=[],risk=[],stopReason=null,contact=null,attempts=0;
 // Quick plans explicitly authorize lawful automated surveys. Never expand
 // an incomplete survey or automatically change diplomatic permissions.
 for(const o of C.data(next).operations.filter(o=>!o.paused&&o.autoNetwork)){
  if((L.data(next).networks??[]).some(n=>n.operation===o.id)&&L.data(next).enabled&&L.data(next).build&&L.data(next).infrastructureFirst!==false&&L.data(next).holdDeficit!==false)continue;
  const p=prepareNetwork(next,o.id);next=p.next;if(p.issue){issues.push(o.name+": "+p.issue);stopReason="An objective needs a feasible supply network; review the blocker or pause the objective.";break}results.push(o.name+": "+p.summary);
 }
 if(!stopReason)for(let i=0;i<passes;i++){
  const r=L.run(next,{budget,stopOnContact:true});attempts++;next=r.next;results.push(...r.results);issues.push(...r.issues);risk=r.risk??[];contact=r.contact??contacts(next)[0]??null;
  if(contact){stopReason=`Hostile contact at ${contact.hex}; resolve the battle before advancing`;break;}
  // A physical supply/construction delay can resolve in a paid future month;
  // a missing authorization, target or explicit transport decision cannot.
  if(r.issues.some(i=>/Attack requires an explicit hostile relationship|Objective or reinforcement army no longer exists|Hardware transport needs explicit evidence|participant missing or changed ownership|No safe retreat hex/i.test(i))){stopReason="A strategic decision is required; review blockers, resolve the issue or pause the affected operation.";break;}
  if(!r.stop){stopReason=null;break;}
  stopReason=r.stopReason??"Logistics preview stopped";
  if(!r.commands||!stopReason.startsWith("Logistics preview action limit"))break;
 }
 if(!stopReason){try{next=E.order(next,{kind:"end-month",reason:"Browser month preview after standing operations"});for(const o of C.data(next).operations.filter(o=>o.finiteMarch&&!o.paused)){const p=status(next,o);if(p.arrived===p.total){next=C.pause(next,o.id,true);results.push(o.name+": finite march completed; formations available for a new assignment.");}}}catch(e){stopReason=e.message;}}
 return {next,commands:next.state.events.length-w.state.events.length,results,issues:[...new Set(issues)],risk,contact,stop:!!stopReason,stopReason,advanced:next.state.turn>w.state.turn,attempts};
}
function summary(w,r){
 const lines=[r.advanced?`Advance to turn ${r.next.state.turn}`:r.stopReason??"Campaign preview",`${r.commands} strategic order(s)${r.attempts?` in ${r.attempts} planner pass(es)`:''}.`];
 for(const o of C.data(r.next).operations.filter(o=>!o.paused)){const p=status(r.next,o);if(p)lines.push(`${o.name}: ${p.arrived}/${p.total} formations at objective`);}
 const add=(title,items,limit)=>{if(!items.length)return;lines.push("",title,...items.slice(0,limit));if(items.length>limit)lines.push(`… ${items.length-limit} further entries; inspect detailed campaign records.`)};
 add("Executed / planned",r.results??[],20);add("Blockers",r.issues??[],12);add("Projected ration shortages",(r.risk??[]).map(a=>`${a.id}: ${a.gap} food missing`),12);
 if(r.stopReason?.startsWith("Logistics preview action limit")&&r.commands)lines.push("This is a partial batch, not a calendar advance. Commit it, then preview again. Choose Large in Preview size before the next preview to reduce approvals (longer calculations).");
 if(r.contact)lines.push("Commit to open the battle desk. No additional automated operations or month advance after contact.");
 if(r.advanced)lines.push("",root.EVSOrders.summarize(w,r.next));return lines.join("\n");
}
function date(s,turn){const a=s.genesis.calendarStart;if(!a)return `turn ${turn}`;const i=a.month-1+turn;return `${["January","February","March","April","May","June","July","August","September","October","November","December"][i%12]} ${a.era??"S.A."} ${a.year+Math.floor(i/12)}`;}
// Forecast with exactly the same physical orders as a real campaign advance.
// Never return the simulated workspace as the proposed commit. Time/batch
// bounds are uncertainty, not evidence that an objective is impossible.
function forecast(w,id,{budget=120,months=12,maxPreviews=48,maxMs=10000}={}){
 editable(w);const initial=w.state,o=by(C.data(w).operations,id);assert(o&&!o.paused&&o.kind!=="mobilize","Choose an active movement operation");
 let cur=w,previews=0,reason=null,outcome="limit",last=null,construction=[],freight=0,marches=0;const arrival=new Map(),start=Date.now(),initialSites=new Set(initial.sites.map(d=>d.id));
 function observe(){const p=status(cur,by(C.data(cur).operations,id));for(const r of p.rows){if(r.arrived&&!arrival.has(r.id))arrival.set(r.id,date(cur.state,cur.state.turn));if(!r.arrived)arrival.delete(r.id);}return p;}
 const complete=p=>p.arrived===p.total&&!p.pendingNetwork&&(!L.requiresInfrastructure(cur,o)||p.network==="Active supply network");
 let p=observe();if(complete(p)){outcome="arrived";reason="Already at objective";}
 else while(cur.state.turn-initial.turn<months&&previews<maxPreviews&&Date.now()-start<maxMs){
  const prev=cur;last=advance(cur,{budget});previews++;cur=last.next;
  for(const e of cur.state.events.slice(prev.state.events.length)){if(e.kind==="freight")freight++;if(e.kind==="march")marches++;}
  for(const d of cur.state.sites)if(!initialSites.has(d.id)){initialSites.add(d.id);construction.push({hex:d.hex,owner:d.owner,date:date(initial,prev.state.turn)});}
  if(last.contact){outcome=o.kind==="attack"&&o.members.some(m=>by(cur.state.groups,m.id)?.hex===last.contact.hex)?"contact":"blocked";reason=last.stopReason;break;}
  if(last.advanced){p=observe();if(complete(p)){outcome="arrived";break;}}
  if(last.stop&&!(last.commands&&last.stopReason?.startsWith("Logistics preview action limit"))){outcome="blocked";reason=last.stopReason;break;}
  if(cur===prev){outcome="blocked";reason="The planner made no further progress.";break;}
 }
 if(outcome==="limit")reason=`Forecast limit reached (${months} months, ${maxPreviews} previews or ${Math.round(maxMs/1000)} seconds). No verified arrival date.`;
 if(reason?.includes("or disable the explicit ration hold"))reason="Projected ration shortages remain under protected supply rules; the plan would strand forces.";
 const paidMonths=cur.state.turn-initial.turn,rows=status(cur,by(C.data(cur).operations,id)).rows.map(r=>{const g=by(cur.state.groups,r.id);return {...r,name:g?.name??r.id,paidArrival:arrival.get(r.id)??null,rationDays:g?Math.floor(g.stock/Math.max(1,S().demand(cur.state,g))):null}});
 return {outcome,reason,paidMonths,date:date(cur.state,cur.state.turn),rows,construction,freight,marches,previews,issues:last?.issues??[],risk:last?.risk??[]};
}
function forecastSummary(f){
 const lines=[f.outcome==="arrived"?`Projected arrival: by ${f.date} (${f.paidMonths} paid campaign month(s)).`:f.outcome==="contact"?`Projected first hostile contact: ${f.date} (${f.paidMonths} completed month(s)); battle outcome and final arrival unknown.`:`No confirmed arrival forecast: ${f.reason}`,`Simulated construction: ${f.construction.length} new depot(s); ${f.freight} freight order(s); ${f.marches} march order(s).`,...f.construction.slice(0,16).map(d=>`Build ${d.owner} depot at ${d.hex} in ${d.date}.`),...(f.construction.length>16?[`${f.construction.length-16} additional depots.`]:[]),...f.rows.map(r=>`${r.name} (${r.id}): ${r.paidArrival?"at objective by "+r.paidArrival:"last projected position "+(r.hex??"unknown")}; ${r.rationDays??"?"} carried ration-days.`)];
 if(f.outcome==="blocked"||f.outcome==="limit"){lines.push(...f.risk.slice(0,8).map(r=>`${r.id}: ${r.gap} food missing.`),...f.issues.slice(-8),"No orders committed. Change the destination or selected formations, or review supply and diplomacy. A forecast failure does not prove no alternative route exists.");}
 else lines.push("Forecast assumes no new orders or battle changes. Commit authorizes the plan only; construction, freight and movement occur in subsequent campaign advances.");
 return lines.join("\n");
}
function previewObjective(w,args,options){const d=draft(w,args);if(d.issue)return {...d,canCommit:false};const f=forecast(d.next,d.id,options);return {...d,forecast:f,canCommit:f.outcome==="arrived"||f.outcome==="contact",summary:d.summary+"\n\n"+forecastSummary(f)};}
root.EVSPlay=Object.freeze({eligible,scopes,contacts,draft,prepareNetwork,status,advance,summary,forecast,forecastSummary,previewObjective});
})(globalThis);
