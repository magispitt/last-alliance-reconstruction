/* EVS v67a — campaign command. Planning metadata only; all state changes use EVS.order. */
(function(root){
"use strict";
const E=root.EVS,O=root.EVSOrders,S=()=>E.context().S,D=()=>E.module("./diplomacy.cjs");
const kinds=["assemble","attack","defend","reinforce","withdraw","mobilize"], labels={assemble:"Assemble",attack:"Attack",defend:"Defend",reinforce:"Reinforce",withdraw:"Withdraw",mobilize:"Mobilize reserves"};
const assert=(x,m)=>{if(!x)throw Error(m)},cp=x=>JSON.parse(JSON.stringify(x)),uniq=a=>new Set(a).size===a.length,txt=x=>typeof x==="string"&&x.trim().length>0&&x.length<=200,nat=x=>Number.isSafeInteger(x)&&x>=0,dir=[[1,0],[-1,0],[0,1],[0,-1],[1,-1],[-1,1]],key=(a,b)=>[a,b].sort().join("|");
const by=(a,id)=>a.find(x=>x.id===id),rel=(s,a,b)=>a===b?"allied":s.relations.find(r=>r.a===a&&r.b===b||r.a===b&&r.b===a)?.kind??"neutral";
const supply=(s,a,b)=>rel(s,a,b)==="allied"||rel(s,a,b)!=="hostile"&&s.permissions.some(p=>p.actor===a&&p.owner===b&&p.supply);
const distance=(a,b)=>{let [q,r]=a.split(",").map(Number),[x,y]=b.split(",").map(Number);return (Math.abs(q-x)+Math.abs(r-y)+Math.abs(q+r-x-y))/2};
function defaults(s){const c=(id,name,prefix)=>({id,name,factions:s.factions.filter(f=>D().profile(f).alignment.startsWith(prefix))});return {schema:"EVS-command-plan-v1",coalitions:[c("good","Good (suggested)","Good"),c("evil","Evil (suggested)","Evil")].filter(x=>x.factions.length),operations:[]}}
function data(w){return w.command??defaults(w.state)}
function validate(s,p){
 assert(p?.schema==="EVS-command-plan-v1"&&Array.isArray(p.coalitions)&&Array.isArray(p.operations),"Invalid campaign command plan");
 assert(p.coalitions.length<=100&&p.operations.length<=500,"Too many campaign plans");
 assert(uniq(p.coalitions.map(c=>c.id))&&uniq(p.operations.map(o=>o.id)),"Duplicate command IDs");
 for(let c of p.coalitions)assert(txt(c.id)&&txt(c.name)&&Array.isArray(c.factions)&&c.factions.length&&uniq(c.factions)&&c.factions.every(f=>s.factions.includes(f)),"Invalid coalition");
 const active=new Set();
 for(let o of p.operations){
  assert(txt(o.id)&&txt(o.name)&&kinds.includes(o.kind)&&typeof o.paused==="boolean"&&typeof o.autoLoad==="boolean"&&(o.autoNetwork===undefined||typeof o.autoNetwork==="boolean")&&(o.deployment===undefined||o.kind==="mobilize"&&o.deployment&&typeof o.deployment==="object")&&(o.finiteMarch===undefined||o.finiteMarch===true&&o.kind==="reinforce"&&o.radius===0&&o.target?.type==="hex"&&!o.autoNetwork)&&nat(o.createdTurn)&&o.createdTurn<=s.turn,"Invalid operation");
  assert(Array.isArray(o.members)&&o.members.length&&uniq(o.members.map(x=>x.id))&&o.members.every(x=>txt(x.id)&&s.factions.includes(x.owner)),"Invalid operation participants");
  if(!o.paused)for(let x of o.members){const k=(o.kind==="mobilize"?"site:":"army:")+x.id;assert(!active.has(k),"Participant already assigned to an active operation: "+x.id);active.add(k)}
  if(o.kind==="mobilize"){assert(nat(o.recruits)&&o.recruits>0&&Array.isArray(o.completed)&&uniq(o.completed.map(x=>x.id))&&o.completed.every(x=>o.members.some(m=>m.id===x.id)&&nat(x.quantity)&&x.quantity>0&&x.quantity<=o.recruits&&txt(x.group)&&(x.operation===undefined||txt(x.operation))),"Invalid mobilization");if(o.deployment){const d=o.deployment;assert(d.target&&s.hexes.some(h=>h.id===d.target&&s.rules.terrainCost[h.terrain]!=null)&&Array.isArray(d.requests)&&d.requests.length===o.members.length&&uniq(d.requests.map(q=>q.id))&&d.requests.every(q=>o.members.some(m=>m.id===q.id)&&nat(q.quantity)&&q.quantity>0&&q.quantity<=o.recruits)&&(d.existing===undefined||txt(d.existing))&&o.completed.every(c=>c.quantity===d.requests.find(q=>q.id===c.id)?.quantity&&txt(c.operation)),"Invalid reserve expedition");}}
  else {assert(o.target&&["hex","group"].includes(o.target.type)&&txt(o.target.id)&&nat(o.radius)&&o.radius<=12,"Invalid operation objective");assert(o.target.type==="group"||s.hexes.some(h=>h.id===o.target.id),"Objective is not on this map")}
 }
 for(const o of p.operations.filter(o=>o.deployment)){const d=o.deployment,links=[...(d.existing?[d.existing]:[]),...o.completed.map(c=>c.operation)];assert(uniq(links)&&!links.includes(o.id),"Invalid expedition operation links");for(const id of links){const child=by(p.operations,id),c=o.completed.find(c=>c.operation===id);assert(!child||child.finiteMarch&&child.target.id===d.target&&(!c||child.members.length===1&&child.members[0].id===c.group),"Invalid linked expedition march")}}
 return p
}
function edit(w,fn){assert(w.actor===null,"Switch to referee for campaign command");let p=cp(data(w));fn(p);validate(w.state,p);return {...w,command:p}}
function createCoalition(w,name,factions,id){
 assert(txt(name)&&factions.length,"Name and select coalition factions");
 return edit(w,p=>{let n=1;while(p.coalitions.some(x=>x.id==="coalition-"+n))n++;let c={id:id??"coalition-"+n,name:name.trim(),factions:[...new Set(factions)]};let i=p.coalitions.findIndex(x=>x.id===c.id);if(i>=0)p.coalitions[i]=c;else p.coalitions.push(c)})
}
function add(w,input){
 let s=w.state,kind=input.kind,arr=kind==="mobilize"?s.sites:s.groups;
 assert(kinds.includes(kind)&&txt(input.name)&&Array.isArray(input.ids)&&input.ids.length,"Select operation, name and participants");
 assert(uniq(input.ids)&&input.ids.every(id=>by(arr,id)),"Invalid or duplicate selected participant");
 let target=kind==="mobilize"?null:input.target,radius=kind==="mobilize"?0:input.radius;
 if(kind!=="mobilize"){assert(target?.type==="hex"?s.hexes.some(h=>h.id===target.id):target?.type==="group"&&!!by(s.groups,target.id),"Choose a valid objective");assert(!input.ids.includes(target.id)||target.type!=="group","An army cannot reinforce itself");}
 return edit(w,p=>{const used=new Set(p.operations.flatMap(o=>[o.id,...(o.deployment?[o.deployment.existing,...o.completed.map(c=>c.operation)]:[])]));let n=1;while(used.has("op-"+n))n++;let o={id:"op-"+n,name:input.name.trim(),kind,members:input.ids.map(id=>({id,owner:by(arr,id).owner})),paused:false,autoLoad:input.autoLoad!==false,createdTurn:s.turn,...(input.autoNetwork===true?{autoNetwork:true}:{}),...(input.finiteMarch===true?{finiteMarch:true}:{})};if(kind==="mobilize"){o.recruits=input.recruits;o.completed=[];if(input.deployment)o.deployment=cp(input.deployment)}else{o.target=cp(target);o.radius=radius}p.operations.push(o)})
}
function pause(w,id,value){return edit(w,p=>{let o=by(p.operations,id);assert(o,"Unknown operation");o.paused=!!value;if(o.deployment)for(const child of [o.deployment.existing,...o.completed.map(c=>c.operation)]){const a=by(p.operations,child);if(a&&a.finiteMarch&&(value||a.members.some(m=>by(w.state.groups,m.id)?.hex!==a.target.id)))a.paused=!!value}})}
function remove(w,id){return edit(w,p=>{const o=by(p.operations,id);assert(o,"Unknown operation");const linked=o.deployment?[o.deployment.existing,...o.completed.map(c=>c.operation)]:[];p.operations=p.operations.filter(o=>o.id!==id&&!linked.includes(o.id))})}
function objectives(s){
 const points=JSON.parse(E.context().source("v63a_recovered_hydrography.json")).points,hex=new Map(s.hexes.map(h=>[h.id,h]));
 return points.filter(p=>p[3]==="campaign_objective").map(([name,q,r])=>({name,id:q+","+r})).filter(p=>hex.has(p.id)&&s.rules.terrainCost[hex.get(p.id).terrain]!=null)
}
function targetHex(s,o){return o.target.type==="group"?by(s.groups,o.target.id)?.hex:o.target.id}
function participants(w,{kind="assemble",factions=[],center=null,radius=null}={}){
 const arr=kind==="mobilize"?w.state.sites:w.state.groups;
 if(center)assert(w.state.hexes.some(h=>h.id===center)&&nat(radius),"Choose a valid region centre and nonnegative whole-number radius");
 return arr.filter(x=>(!factions.length||factions.includes(x.owner))&&(!center||radius===null||distance(x.hex,center)<=radius))
}
function blockedGroup(s,g,z){return s.engagements.some(e=>e.status==="reserved"&&e.groups.includes(g.id))?"Reserved battle":z.contacts.has(g.hex)||z.sieges.has(g.hex)||S().contacts(s).some(c=>c.hex===g.hex)?"Hostile contact / siege":null}
function tree(s,g,z,ignoreAccess=false){
 const roads=new Set(s.roads.map(x=>key(...x))),ds=new Map([[g.hex,0]]),prev=new Map(),heap=[[0,g.hex]],closed=new Set();
 function push(x){heap.push(x);let i=heap.length-1;while(i){let p=(i-1)>>1;if(heap[p][0]<=x[0])break;heap[i]=heap[p];i=p;heap[i]=x}}
 function pop(){let a=heap[0],x=heap.pop();if(heap.length){let i=0;heap[0]=x;while(2*i+1<heap.length){let j=2*i+1;if(j+1<heap.length&&heap[j+1][0]<heap[j][0])j++;if(heap[j][0]>=x[0])break;heap[i]=heap[j];i=j;heap[i]=x}}return a}
 while(heap.length){let [cost,id]=pop();if(closed.has(id))continue;closed.add(id);if(id!==g.hex&&(z.contacts.has(id)||z.sieges.has(id)))continue;let h=z.ix.get(id);
  for(let [dq,dr] of dir){let k=(h.q+dq)+","+(h.r+dr),n=z.ix.get(k),ed=key(id,k);if(z.imp(n)||closed.has(k)||z.blocked.has(ed)||!ignoreAccess&&z.denied(n))continue;
   let c=cost+(roads.has(ed)?s.rules.roadCost:s.rules.terrainCost[n.terrain]);if(c<(ds.get(k)??Infinity)){ds.set(k,c);prev.set(k,id);push([c,k])}}
 }
 const path=k=>{if(!ds.has(k))return null;let a=[k];while(a[0]!==g.hex)a.unshift(prev.get(a[0]));return a};
 return {ds,path,cost:(a,b)=>roads.has(key(a,b))?s.rules.roadCost:s.rules.terrainCost[z.ix.get(b).terrain]}
}
function timing(s,g,path,cost){let mp=g.spent,md=g.marchDays,days=0,months=0;for(let i=1;i<path.length;i++){let n=cost(path[i-1],path[i]);if(mp+n>s.rules.movement||md+n>s.rules.monthDays){days+=s.rules.monthDays-md;mp=0;md=0;months++}days+=n;mp+=n;md+=n}return {days,months,rest:s.rules.monthDays-md}}
function localDepot(s,g){let d=s.sites.find(d=>d.hex===g.hex&&d.stock>0&&supply(s,g.owner,d.owner)&&!S().contacts(s).some(c=>c.hex===g.hex)&&!s.sieges.some(z=>z.site===d.id&&z.status==="active"&&d.owner!==g.owner));return d}
function fullPath(s,g,o){
 let target=targetHex(s,o),z=O.accessDiagnostic(s,g.owner);if(!target||!z.ix.has(target))return {problem:"Objective or reinforcement army no longer exists"};
 const block=blockedGroup(s,g,z);if(block&&o.kind!=="withdraw")return {problem:block,contact:true,target};
 if(o.kind==="attack"&&o.radius===0){const owner=z.ix.get(target).owner;if(owner&&rel(s,g.owner,owner)!=="hostile")return {problem:"Attack requires an explicit hostile relationship with "+owner+". Review diplomacy.",target}}
 if(o.kind!=="attack"&&o.kind!=="withdraw"&&z.contacts.has(target)&&o.radius===0)return {problem:"Objective is a hostile contact. Choose Attack or another staging hex.",target};
 const eligible=h=>!z.imp(h)&&!z.denied(h)&&(o.kind==="attack"&&o.radius===0||!z.contacts.has(h.id)&&!z.sieges.has(h.id)&&rel(s,g.owner,h.owner)!=="hostile");
 if(!block&&distance(g.hex,target)<=o.radius&&eligible(z.ix.get(g.hex)))return {target,stage:g.hex,arrived:true,cost:0,months:0};
 if(block&&o.kind==="withdraw"){
  if(block==="Reserved battle")return {problem:block,contact:true,target};
  const h=z.ix.get(g.hex),safe=dir.map(([q,r])=>z.ix.get((h.q+q)+","+(h.r+r))).filter(x=>x&&eligible(x)&&!z.blocked.has(key(g.hex,x.id))).sort((a,b)=>distance(a.id,target)-distance(b.id,target)||a.id.localeCompare(b.id));
  return safe.length?{target,retreat:safe[0].id,problem:null}:{target,problem:"No safe retreat hex",contact:true}
 }
 const t=tree(s,g,z),cells=[...z.ix.values()].filter(h=>distance(h.id,target)<=o.radius&&eligible(h));
 const ranked=cells.filter(h=>t.ds.has(h.id)).sort((a,b)=>t.ds.get(a.id)-t.ds.get(b.id)||distance(a.id,target)-distance(b.id,target)||a.id.localeCompare(b.id));
 if(!ranked.length){let nearest=cells.sort((a,b)=>distance(g.hex,a.id)-distance(g.hex,b.id))[0],dest=nearest?.id??target;return {target,problem:O.routeDiagnosis(s,g.owner,g.hex,dest)}}
 let stage=ranked[0].id,path=t.path(stage),eta=timing(s,g,path,t.cost);
 return {target,stage,path,tree:t,z,cost:t.ds.get(stage),months:eta.months,days:eta.days,rest:eta.rest}
}
function plan(s,g,o){
 const f=fullPath(s,g,o),demand=S().demand(s,g),foodDays=demand?Math.floor(g.stock/demand):0;
 if(f.problem||f.arrived||f.retreat)return {...f,foodDays};
 if(!demand)return {...f,problem:"No physical ration-consuming group",foodDays};
 if(s.roster.lots.some(l=>l.place==="group:"+g.id&&!["inactive","dead","destroyed","missing","unassessed"].includes(l.status)&&s.roster.cohorts.find(c=>c.id===l.cohortId)?.domain==="hardware"))return {...f,problem:"Hardware transport needs explicit evidence in Advanced Orders",foodDays};
 const d=s.sites.find(d=>d.hex===f.stage&&supply(s,g.owner,d.owner)&&d.stock>=demand*f.rest),need=f.days+(d&&o.autoLoad?0:Math.max(f.rest,15));
 let p=f.path,waypoint=f.stage,legDays=f.days;
 if(need>foodDays){
  if(!o.autoLoad)return {...f,problem:"Carried food insufficient for a provisioned leg; enable local resupply or load in Advanced Orders.",foodDays};
  const candidates=s.sites.filter(d=>d.hex!==g.hex&&d.hex!==f.stage&&d.stock>=demand*10&&supply(s,g.owner,d.owner)&&!f.z.contacts.has(d.hex)&&!f.z.sieges.has(d.hex)&&distance(d.hex,f.stage)<distance(g.hex,f.stage)).map(d=>({d,p:f.tree.path(d.hex)})).filter(x=>x.p&&timing(s,g,x.p,f.tree.cost).days<=foodDays).sort((a,b)=>distance(a.d.hex,f.stage)-distance(b.d.hex,f.stage)||f.tree.ds.get(a.d.hex)-f.tree.ds.get(b.d.hex));
  if(!candidates.length)return {...f,problem:"Supply gap: needs "+need+" ration-days for the destination, carries "+foodDays+"; no nearer stocked eligible depot in range.",foodDays};
  p=candidates[0].p;waypoint=candidates[0].d.hex;legDays=timing(s,g,p,f.tree.cost).days
 }
 const segment=[];let spent=0,budget=Math.min(s.rules.movement-g.spent,s.rules.monthDays-g.marchDays,foodDays);
 for(let i=1;i<p.length;i++){let c=f.tree.cost(p[i-1],p[i]);if(c+spent>budget)break;spent+=c;segment.push(p[i])}
 return {...f,foodDays,segment,spent,waypoint,legDays,problem:segment.length?null:"Movement or carried food exhausted for this month."}
}
function eligibleFoot(s,d){let cs=new Map(s.roster.cohorts.map(c=>[c.id,c]));return s.roster.lots.filter(l=>{let c=cs.get(l.cohortId);return l.place==="site:"+d.id&&l.owner===d.owner&&l.status==="inactive"&&c?.domain==="personnel"&&c.kind==="ordinary"&&!c.roleStockId&&["HI","LI","AR","PH","LE","HO"].includes(c.code?.slice(1))})}
function reserveCapacity(s,d){return Math.max(0,Math.min(d.recruitCap-d.recruited,eligibleFoot(s,d).reduce((n,l)=>n+l.quantity,0)))}
function mobilization(s,o,d){const lots=eligibleFoot(s,d),days=60*(o.deployment?s.rules.personFood:1),requested=o.deployment?.requests.find(q=>q.id===d.id)?.quantity??o.recruits,cap=Math.max(0,Math.min(requested,d.recruitCap-d.recruited,Math.floor(d.stock/days),lots.reduce((n,l)=>n+l.quantity,0)));return {lots,cap,days,requested}}
function report(w,id=null){
 const s=w.state,rows=[];for(let o of data(w).operations.filter(o=>!id||o.id===id)){
  for(let m of o.members){let a=by(o.kind==="mobilize"?s.sites:s.groups,m.id),base={op:o.id,id:m.id,owner:m.owner,hex:a?.hex,status:o.paused?"Paused":"Pending",detail:""};
   if(!a||a.owner!==m.owner){rows.push({...base,status:"Held",detail:"Participant missing or ownership changed"});continue}
   if(o.paused){rows.push(base);continue}
   if(o.kind==="mobilize"){let c=by(o.completed,m.id),p=mobilization(s,o,a);rows.push({...base,status:c?"Complete":p.cap?"Ready":"Held",detail:c?c.quantity+" recruited into "+c.group:p.cap+" ordinary foot personnel can be recruited with 60 days of food (requested up to "+o.recruits+")."});continue}
   const p=plan(s,a,o);let detail=p.problem??(p.arrived?"At assigned staging position":p.retreat?"Safe retreat via "+p.retreat:"Route "+p.cost+" MP · earliest "+(p.months+1)+" campaign month(s) · next stop "+p.waypoint);
   rows.push({...base,status:p.arrived?"Arrived":p.problem?"Held":"Ready",detail,target:p.stage??p.target,foodDays:p.foodDays,cost:p.cost,months:p.months})
  }
 }
 return rows
}
function execute(w,only=null,hooks=null,{stopOnContact=false}={}){
 assert(w.actor===null&&w.state.phase==="orders","Switch to referee in the orders phase");let current=w,results=[],issues=[],commands=0,contact=stopOnContact?S().contacts(w.state)[0]:null;
 const halt=()=>!!contact||!!hooks?.stop();
 const checkContact=()=>{if(stopOnContact)contact=S().contacts(current.state)[0]??null;return !!contact};
 const push=(o,id,action)=>{results.push(o.name+" · "+id+" — "+action)};
 function apply(o,e){current=E.order(current,{...e,reason:"Campaign command "+o.id+" ("+o.kind+"): "+o.name});commands++}
 function local(o,id){let s=current.state,g=by(s.groups,id);if(!o.autoLoad||!g||g.stock>=g.capacity)return;let d=localDepot(s,g);if(!d)return;let n=Math.min(d.stock,g.capacity-g.stock);if(n>0){apply(o,{kind:"load",group:id,site:d.id,quantity:n});push(o,id,"Loaded "+n+" food at "+(d.name??d.id))}}
 operations: for(let o of data(w).operations.filter(o=>!o.paused&&(!only||o.id===only)).sort((a,b)=>(hooks?.priority(b)??0)-(hooks?.priority(a)??0))){
  for(let m of (hooks?.members?hooks.members(current,o):o.members)){
   if(halt())break operations;
   let s=current.state,a=by(o.kind==="mobilize"?s.sites:s.groups,m.id);if(!a||a.owner!==m.owner){issues.push(o.name+" · "+m.id+": participant missing or changed ownership");continue}
   if(o.kind==="mobilize"){
    if(by(o.completed,m.id))continue;
    let q=mobilization(s,o,a);if(o.deployment&&(q.cap<q.requested||!hooks?.recruitReady?.(current,o,m.id))){issues.push(o.name+" - "+m.id+": waiting for all "+q.requested+" authorised foot recruits and 60 days of protected food");continue}if(!q.cap){issues.push(o.name+" · "+m.id+": no eligible foot recruits with opening food and recruitment capacity");continue}
    let moves=[],left=q.cap;for(let l of q.lots){let n=Math.min(left,l.quantity);if(n)moves.push({lotId:l.id,quantity:n});left-=n;if(!left)break}
    // Both orders are atomic in the preview. Activate only explicitly selected ordinary foot.
    let before=current,oldCommands=commands;
    try{let ready=new Set(s.roster.lots.filter(l=>l.status==="ready").map(l=>l.id)),gid="cmd-"+o.id+"-"+m.id;let n=1;while(by(s.groups,gid))gid="cmd-"+o.id+"-"+m.id+"-"+n++;
     apply(o,{kind:"recruit",site:m.id,moves,evidence:"Referee-authorized campaign command; ordinary foot only"});
     let formed=current.state.roster.lots.filter(l=>l.place==="site:"+m.id&&l.status==="ready"&&!ready.has(l.id));assert(formed.reduce((n,l)=>n+l.quantity,0)===q.cap,"Recruited lots did not reconcile");
     apply(o,{kind:"form",site:m.id,group:gid,capacity:q.cap*q.days,stock:q.cap*q.days,moves:formed.map(l=>({lotId:l.id,quantity:l.quantity}))});
     let operation;if(o.deployment){current=add(current,{kind:"reinforce",name:"Expedition march - "+m.id,ids:[gid],target:{type:"hex",id:o.deployment.target},radius:0,autoLoad:true,finiteMarch:true});operation=data(current).operations.at(-1).id;}
     current=edit(current,p=>by(p.operations,o.id).completed.push({id:m.id,quantity:q.cap,group:gid,...(operation?{operation}:{})}));push(o,m.id,"Mobilized "+q.cap+" into "+gid+" (60 ration-days)"+(operation?"; assigned automatic march":""));
    }catch(e){current=before;commands=oldCommands;issues.push(o.name+" · "+m.id+": "+e.message)}
    continue
   }
   try{
    // Local refills only; no automatic freighting, treaties or fictional stocks.
    if(!blockedGroup(s,a,O.accessDiagnostic(s,a.owner))){if(hooks?.managed(o))current=hooks.before(current,o,m.id);else local(o,m.id)}
    let planned=hooks?.managed(o)?hooks.operation(current,o,m.id):o;if(planned.deploymentHold){issues.push(o.name+" - "+m.id+": "+planned.deploymentHold);continue}let iter=0;while(iter++<12){if(halt())break operations;s=current.state;a=by(s.groups,m.id);let p=plan(s,a,planned);if(hooks?.managed(o))p=hooks.adjust(current,planned,a,p);
     if(p.arrived){push(o,m.id,"At objective "+a.hex);break}
     if(p.retreat){apply(o,{kind:"retreat",group:m.id,to:p.retreat});push(o,m.id,"Retreated to "+p.retreat);if(checkContact())break operations;continue}
     if(p.problem){issues.push(o.name+" · "+m.id+": "+p.problem);break}
     apply(o,{kind:"march",group:m.id,path:p.segment});if(hooks?.onMarch)current=hooks.onMarch(current,planned,m.id,p);
     let next=by(current.state.groups,m.id);push(o,m.id,"Marched "+p.spent+" MP to "+next.hex+" ("+Math.floor(next.stock/S().demand(current.state,next))+" ration-days remain)");
     if(checkContact()){issues.push("Hostile contact at "+contact.hex+" - resolve battle before continuing");break operations}
     let z=O.accessDiagnostic(current.state,next.owner);if(blockedGroup(current.state,next,z)){issues.push(o.name+" · "+m.id+": hostile contact at "+next.hex+" — resolve battle/siege before continuing");break}
     if(hooks?.managed(o))current=hooks.after(current,o,m.id);else local(o,m.id);
     if(next.hex===p.stage){push(o,m.id,"Reached staging hex "+next.hex);break}
     if(next.hex!==p.waypoint||next.spent>=current.state.rules.movement)break
    }
   }catch(e){issues.push(o.name+" · "+m.id+": "+e.message)}
  }
 }
 return {next:current,commands,results,issues,...(contact?{contact}:{})}
}
function summary(r){return ["Campaign command · "+r.commands+" strategic order(s)",...r.results,...(r.issues.length?["","Requires attention / holds:",...r.issues]:[])].join("\n")}
root.EVSCommand=Object.freeze({kinds,labels,data,validate,createCoalition,add,pause,remove,objectives,participants,report,execute,summary,plan,distance,reserveCapacity,mobilization});
})(globalThis);
