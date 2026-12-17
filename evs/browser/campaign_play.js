/* EVS v79a: referee-approved objectives and bounded campaign progression. No new physical rules. */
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
 editable(w);assert(["assemble","attack","defend"].includes(kind),"Choose a concentration, defence or attack objective");
 const available=eligible(w,scope),allowed=new Set(available.map(g=>g.id));assert(Array.isArray(ids)&&ids.length>0&&new Set(ids).size===ids.length&&ids.every(id=>allowed.has(id)),"Select available, unassigned armies; battle-reserved formations cannot be reassigned");
 assert(w.state.hexes.some(h=>h.id===target&&w.state.rules.terrainCost[h.terrain]!=null),"Choose a traversable map objective");
 assert(Number.isSafeInteger(radius)&&radius>=0&&radius<=12,"Staging radius must be 0–12 hexes");
 const name=C.objectives(w.state).find(x=>x.id===target)?.name??target,autoNetwork=!(kind==="attack"&&radius===0);
 let next=C.add(w,{name:C.labels[kind]+" — "+name,kind,ids,target:{type:"hex",id:target},radius,autoLoad:true,autoNetwork});
 const id=C.data(next).operations.at(-1).id;
 // This is an explicit referee preview, never a grant of diplomatic rights,
 // invented construction crews, capacity or permission to split formations.
 next=L.configure(next,{enabled:true,build:true,infrastructureFirst:true,holdDeficit:true,fairRations:true,stagger:true});
 const result=prepareNetwork(next,id);
 return {...result,id,summary:[`${C.labels[kind]} ${ids.length} formation(s) at ${name}${radius?` (within ${radius} hexes)`:''}.`,"Enable automatic provisioning, lawful construction, staged departures and ration protection. No diplomatic rights or reserve mobilisation granted.",result.summary,...(result.issue?["HOLD: "+result.issue,"The objective may be committed, but the operation cannot depart until its supply plan is ready. Retry the survey or review the advanced controls."]:[])].join("\n")};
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
 if(!stopReason){try{next=E.order(next,{kind:"end-month",reason:"Browser month preview after standing operations"})}catch(e){stopReason=e.message;}}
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
root.EVSPlay=Object.freeze({eligible,scopes,contacts,draft,prepareNetwork,status,advance,summary});
})(globalThis);
