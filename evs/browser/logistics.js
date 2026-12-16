/* EVS v68a — logistics planner. All physical effects are ordinary authorized strategic orders. */
(function(root){
"use strict";
const E=root.EVS,C=root.EVSCommand,O=root.EVSOrders,S=()=>E.context().S;
const cp=x=>JSON.parse(JSON.stringify(x)),ok=(v,m)=>{if(!v)throw Error(m)},nat=n=>Number.isSafeInteger(n)&&n>=0,txt=x=>typeof x==="string"&&x.trim().length>0&&x.length<=160,by=(a,id)=>a.find(x=>x.id===id),sum=(a,f)=>a.reduce((n,x)=>n+f(x),0),uniq=a=>new Set(a).size===a.length;
const dirs=[[1,0],[-1,0],[0,1],[0,-1],[1,-1],[-1,1]],edge=(a,b)=>[a,b].sort().join("|");
function rel(s,a,b){return a===b?"allied":s.relations.find(r=>r.a===a&&r.b===b||r.a===b&&r.b===a)?.kind??"neutral"}
function supply(s,a,b){return rel(s,a,b)==="allied"||rel(s,a,b)!=="hostile"&&s.permissions.some(p=>p.actor===a&&p.owner===b&&p.supply)}
function defaults(s){return {schema:"EVS-logistics-plan-v1",enabled:false,build:false,split:false,holdDeficit:true,targetDays:60,reserveDays:30,relayCapacity:s.rules.edgeFreight,contributors:[],priorities:[],policies:[],nextPolicy:1,projects:[],nextProject:1}}
function data(w){return w.logistics??defaults(w.state)}
function validate(s,p){
 ok(p?.schema==="EVS-logistics-plan-v1"&&typeof p.enabled==="boolean"&&typeof p.build==="boolean"&&(p.split===undefined||typeof p.split==="boolean")&&(p.holdDeficit===undefined||typeof p.holdDeficit==="boolean")&&nat(p.targetDays)&&p.targetDays>=s.rules.monthDays&&p.targetDays<=360&&nat(p.reserveDays)&&p.reserveDays<=360&&nat(p.relayCapacity)&&p.relayCapacity>0&&p.relayCapacity<=100000000,"Invalid logistics settings");
 ok(Array.isArray(p.contributors)&&uniq(p.contributors)&&p.contributors.every(f=>s.factions.includes(f)),"Invalid contributor factions");
 ok(Array.isArray(p.priorities)&&uniq(p.priorities.map(x=>x.id))&&p.priorities.every(x=>txt(x.id)&&nat(x.priority)&&x.priority<=9),"Invalid operation priorities");
 ok(nat(p.nextPolicy)&&p.nextPolicy>0&&Array.isArray(p.policies)&&p.policies.length<=500&&uniq(p.policies.map(x=>x.id)),"Invalid recurring freight policies");
 for(let a of p.policies)ok(/^freight-\d+$/.test(a.id)&&txt(a.from)&&txt(a.to)&&a.from!==a.to&&nat(a.quantity)&&a.quantity>0&&nat(a.priority)&&a.priority<=9&&typeof a.paused==="boolean","Invalid recurring freight policy");
 ok(p.projects===undefined||Array.isArray(p.projects)&&uniq(p.projects.map(x=>x.id))&&p.projects.every(x=>txt(x.id)&&txt(x.operation)&&txt(x.group)&&s.factions.includes(x.owner)&&Array.isArray(x.hexes)&&x.hexes.length&&uniq(x.hexes)&&x.hexes.every(h=>s.hexes.some(q=>q.id===h))&&nat(x.done)&&x.done<=x.hexes.length),"Invalid relay construction project");
 ok(p.nextProject===undefined||nat(p.nextProject)&&p.nextProject>0,"Invalid relay project ID");
 return p
}
function edit(w,fn){ok(w.actor===null,"Switch to referee for logistics planning");let p=cp(data(w));fn(p);validate(w.state,p);return {...w,logistics:p}}
function configure(w,x){return edit(w,p=>{for(let k of ["enabled","build","split","holdDeficit","targetDays","reserveDays","relayCapacity","contributors"])if(Object.hasOwn(x,k))p[k]=cp(x[k])})}
function setPriority(w,id,priority){ok(C.data(w).operations.some(x=>x.id===id),"Unknown operation");return edit(w,p=>{p.priorities=p.priorities.filter(x=>x.id!==id);p.priorities.push({id,priority})})}
function addPolicy(w,x){ok(by(w.state.sites,x.from)&&by(w.state.sites,x.to),"Select existing depots");return edit(w,p=>{let id="freight-"+p.nextPolicy++;p.policies.push({id,from:x.from,to:x.to,quantity:x.quantity,priority:x.priority??5,paused:false})})}
function pausePolicy(w,id,paused){return edit(w,p=>{let a=by(p.policies,id);ok(a,"Unknown freight policy");a.paused=!!paused})}
function removePolicy(w,id){return edit(w,p=>{ok(by(p.policies,id),"Unknown freight policy");p.policies=p.policies.filter(x=>x.id!==id)})}
const priority=(w,id)=>by(data(w).priorities,id)?.priority??5;
const opFor=(w,g)=>C.data(w).operations.find(o=>!o.paused&&o.kind!=="mobilize"&&o.members.some(m=>m.id===g.id&&m.owner===g.owner));
function members(w,g,o=opFor(w,g)){let a=new Set([g.owner,...data(w).contributors]);for(let c of C.data(w).coalitions)if(c.factions.includes(g.owner))for(let f of c.factions)a.add(f);if(o)for(let m of o.members)a.add(m.owner);return a}
function sumDemand(s,lots){const ix=new Map(s.roster.cohorts.map(c=>[c.id,c.domain]));return sum(lots.filter(l=>!["inactive","dead","destroyed","missing","unassessed"].includes(l.status)),l=>l.quantity*({personnel:s.rules.personFood,creature:s.rules.creatureFood,hardware:s.rules.hardwareFood}[ix.get(l.cohortId)]??0))}
function index(s){
 const hex=new Map(s.hexes.map(h=>[h.id,h])),sites=new Map(s.sites.map(d=>[d.hex,d])),byId=new Map(s.sites.map(d=>[d.id,d])),blocked=new Set(s.blocked.map(x=>edge(...x))),sieges=new Set(s.sieges.filter(z=>z.status==="active").map(z=>byId.get(z.site)?.hex));
 const occupied=new Map(),place=new Map(),cohorts=new Map(s.roster.cohorts.map(c=>[c.id,c.domain])),activeGroups=new Set();
 for(let l of s.roster.lots){if(!l.place||["inactive","dead","destroyed","missing","unassessed"].includes(l.status))continue;let domain=cohorts.get(l.cohortId),d=l.quantity*({personnel:s.rules.personFood,creature:s.rules.creatureFood,hardware:s.rules.hardwareFood}[domain]??0);place.set(l.place,(place.get(l.place)??0)+d);if(l.place.startsWith("group:")&&l.status!=="captured")activeGroups.add(l.place.slice(6))}
 for(let g of s.groups)if(activeGroups.has(g.id)){let a=occupied.get(g.hex)??[];a.push(g.owner);occupied.set(g.hex,a)}
 const rels=new Map();for(let r of s.relations){rels.set(r.a+"|"+r.b,r.kind);rels.set(r.b+"|"+r.a,r.kind)}
 const permits=new Set(s.permissions.filter(p=>p.supply).map(p=>p.actor+"|"+p.owner)),relation=(a,b)=>a===b?"allied":rels.get(a+"|"+b)??"neutral";
 const friendly=(a,b)=>b!==null&&b!==undefined&&(relation(a,b)==="allied"||relation(a,b)!=="hostile"&&permits.has(a+"|"+b));
 const clear=(a,k)=>!sieges.has(k)&&!(occupied.get(k)??[]).some(b=>relation(a,b)==="hostile");
 const pass=(a,h)=>h&&s.rules.terrainCost[h.terrain]!=null&&friendly(a,h.owner)&&clear(a,h.id);
 const gDem=g=>place.get("group:"+g.id)??0,dDem=d=>place.get("site:"+d.id)??0;
 return {hex,sites,byId,blocked,sieges,occupied,relation,friendly,clear,pass,gDem,dDem}
}
function bfs(s,z,owner,origin,min=1,range=s.rules.freightRange,fresh=false){
 const prev=new Map(),hops=new Map(),queue=[];if(!z.pass(owner,z.hex.get(origin)))return {hops,path:()=>null};hops.set(origin,0);queue.push(origin);
 for(let i=0;i<queue.length;i++){let h=z.hex.get(queue[i]),n=hops.get(h.id);if(n>=range)continue;for(let [dq,dr] of dirs){let k=(h.q+dq)+","+(h.r+dr),v=z.hex.get(k),ed=edge(h.id,k);if(hops.has(k)||z.blocked.has(ed)||!z.pass(owner,v)||s.rules.edgeFreight-(fresh?0:s.freight[ed]??0)<min)continue;hops.set(k,n+1);prev.set(k,h.id);queue.push(k)}}
 return {hops,path:k=>{if(!hops.has(k))return null;let a=[k];while(a[0]!==origin)a.unshift(prev.get(a[0]));return a}}
}
function pathCapacity(s,path){let n=Infinity;for(let i=1;i<path.length;i++)n=Math.min(n,s.rules.edgeFreight-(s.freight[edge(path[i-1],path[i])]??0));return Number.isFinite(n)?Math.max(0,n):0}
function route(s,from,to,min=1){let z=index(s),a=by(s.sites,from),b=by(s.sites,to);if(!a||!b||a.id===b.id||!z.friendly(a.owner,b.owner)||!z.clear(a.owner,b.hex))return null;let p=bfs(s,z,a.owner,a.hex,min).path(b.hex);return p?.length>1?{path:p,capacity:pathCapacity(s,p),edges:p.length-1}:null}
function reserve(w,z,d,except=null){const days=data(w).reserveDays,s=w.state;let n=z.dDem(d)*Math.max(days,s.rules.monthDays);for(let g of s.groups)if(g.id!==except&&g.hex===d.hex&&z.friendly(g.owner,d.owner)){let demand=z.gDem(g);n+=Math.max(0,demand*Math.max(0,days-g.marchDays)-g.stock)}return n}
function donorStock(w,z,d,except=null){return Math.max(0,d.stock-reserve(w,z,d,except))}
function localReserve(w,z,d,id,minimum){const s=w.state,days=Math.max(data(w).reserveDays,s.rules.monthDays);let n=z.dDem(d)*days;for(let g of s.groups)if(g.id!==id&&g.hex===d.hex&&z.friendly(g.owner,d.owner)){let assigned=opFor(w,g)?.autoLoad;if(assigned&&minimum)continue;let remaining=assigned?Math.max(0,s.rules.monthDays-g.marchDays):Math.max(0,days-g.marchDays);n+=Math.max(0,z.gDem(g)*remaining-g.stock)}return n}
function graph(w,min=1){
 let s=w.state,z=index(s),links=new Map(),trees=new Map();
 for(let a of s.sites){if(a.capacity<=0||!z.clear(a.owner,a.hex))continue;let t=bfs(s,z,a.owner,a.hex,min);trees.set(a.id,t);let es=[];
  for(let b of s.sites)if(a.id!==b.id&&b.capacity>0&&z.friendly(a.owner,b.owner)&&z.clear(a.owner,b.hex)){let path=t.path(b.hex);if(path?.length>1)es.push({from:a.id,to:b.id,path,cap:pathCapacity(s,path)})}links.set(a.id,es)
 }
 return {z,links,trees}
}
function chainCapacity(s,z,chain,available){let q=available,counts=new Map();for(let k=0;k<chain.length;k++){let l=chain[k],target=z.byId.get(l.to);q=Math.min(q,target.capacity-target.stock);for(let i=1;i<l.path.length;i++){let e=edge(l.path[i-1],l.path[i]);counts.set(e,(counts.get(e)??0)+1)}}
 for(let [k,count] of counts)q=Math.min(q,Math.floor((s.rules.edgeFreight-(s.freight[k]??0))/count));return Math.max(0,q)
}
// Find a directed, stocked, legally connected chain. A relay has to exist and have
// enough free storage; every leg gets the source owner's actual permissions.
function findChain(w,target,allowed,quantity,except=null,sourceId=null){
 const s=w.state,{z,links}=graph(w),dest=z.byId.get(target);if(!dest||dest.capacity<=dest.stock)return null;
 const rev=new Map();for(let es of links.values())for(let e of es){let a=rev.get(e.to)??[];a.push(e);rev.set(e.to,a)}
 const next=new Map(),steps=new Map([[target,0]]),q=[target];
 for(let i=0;i<q.length;i++){let k=q[i];for(let l of rev.get(k)??[]){if(steps.has(l.from)||l.cap<=0)continue;let d=z.byId.get(l.from);if(!d||!z.clear(d.owner,d.hex))continue;steps.set(l.from,steps.get(k)+1);next.set(l.from,l);if(d.stock<d.capacity)q.push(l.from)}}
 const candidates=[];
 for(let d of s.sites){if(d.id===target||!steps.has(d.id)||!allowed.has(d.owner)||sourceId&&d.id!==sourceId)continue;let stock=donorStock(w,z,d,except);if(!stock)continue;let chain=[],k=d.id;while(k!==target){let l=next.get(k);if(!l)break;chain.push(l);k=l.to}if(k!==target||!chain.length)continue;let cap=chainCapacity(s,z,chain,Math.min(stock,quantity));if(cap)candidates.push({chain,quantity:cap,donor:d.id,legs:chain.length,distance:sum(chain,l=>l.path.length-1)})}
 candidates.sort((a,b)=>a.legs-b.legs||a.distance-b.distance||b.quantity-a.quantity||a.donor.localeCompare(b.donor));return candidates[0]??null
}
const RECUR="Recurring freight ";
function policySent(s,id){return sum(s.events.filter(e=>e.kind==="freight"&&e.turn===s.turn&&e.reason===RECUR+id),e=>e.quantity)}
function policyStatus(w,p){let s=w.state,a=by(s.sites,p.from),b=by(s.sites,p.to),r=route(s,p.from,p.to),sent=policySent(s,p.id),available=a?donorStock(w,index(s),a):0,room=b?b.capacity-b.stock:0,remaining=Math.max(0,p.quantity-sent);
 const chain=a&&b&&available>0&&room>0&&remaining>0?findChain(w,p.to,new Set([a.owner]),Math.min(available,room,remaining),null,a.id):null;
 return {sent,remaining,route:r,chain,available,room}}
function report(w){
 let s=w.state,z=index(s),p=data(w),rows=s.groups.map(g=>{let demand=z.gDem(g),o=opFor(w,g),d=z.sites.get(g.hex),site=d&&z.friendly(g.owner,d.owner)?d:null,need=demand*Math.max(0,s.rules.monthDays-g.marchDays)+g.shortage,days=demand?g.stock/demand:0;return {id:g.id,owner:g.owner,hex:g.hex,operation:o?.name??null,priority:o?priority(w,o.id):0,demand,days:Math.floor(days*10)/10,stock:g.stock,capacity:g.capacity,monthNeed:need,deficit:Math.max(0,need-g.stock),target:Math.min(g.capacity,demand*p.targetDays),site:site?.id??null,localStock:site?.stock??0}})
 const coalitions=C.data(w).coalitions.map(c=>{let fs=new Set(c.factions),gs=rows.filter(g=>fs.has(g.owner)),ds=s.sites.filter(d=>fs.has(d.owner)),prod=sum(ds,d=>d.production),field=sum(gs,g=>g.demand),garrison=sum(ds,d=>z.dDem(d)),monthly=(field+garrison)*s.rules.monthDays;return {name:c.name,production:prod,demand:monthly,margin:prod-monthly,stock:sum(ds,d=>d.stock)+sum(gs,g=>g.stock),field,garrison,extraPersonnel:Math.max(0,Math.floor((prod-monthly)/(s.rules.monthDays*s.rules.personFood))),peopleCapacity:Math.max(0,Math.floor((prod-garrison*s.rules.monthDays)/(s.rules.monthDays*s.rules.personFood))),groups:gs.length}});
 const projects=(p.projects??[]).map(j=>({...j,status:!C.data(w).operations.some(o=>o.id===j.operation)?"Operation removed":j.done===j.hexes.length?"Complete":"Building "+j.hexes[j.done]}));const operations=C.data(w).operations.filter(o=>!o.paused).map(o=>{let gs=rows.filter(g=>o.members.some(m=>m.id===g.id)),need=sum(gs,g=>g.demand)*s.rules.monthDays;return {id:o.id,name:o.name,monthlyDemand:need,stock:sum(gs,g=>g.stock),targetStock:sum(gs,g=>g.target),priority:priority(w,o.id),carriedGap:sum(gs,g=>g.deficit),groups:gs.length}});const saturated=Object.entries(s.freight).filter(([,n])=>n>=s.rules.edgeFreight).map(([k])=>k);
 return {rows,coalitions,operations,projects,policies:p.policies.map(a=>({...a,...policyStatus(w,a)})),depotStock:sum(s.sites,d=>d.stock),monthlyProduction:sum(s.sites,d=>d.production),monthlyDemand:(sum(rows,r=>r.demand)+sum(s.sites,d=>z.dDem(d)))*s.rules.monthDays,armyDeficit:sum(rows,r=>r.deficit),saturated}
}
function ensureRelay(w,g,x,results,issues){
 let s=w.state,z=index(s),p=data(w);if(z.sites.has(g.hex)||!p.build||z.hex.get(g.hex)?.owner!==g.owner||!z.clear(g.owner,g.hex)||s.engagements.some(e=>e.status==="reserved"&&e.groups.includes(g.id)))return w;
 if(x.remaining<=0){x.stopped=true;return w}
 let gid="relay-"+g.hex.replace(",","-"),n=1;while(by(s.sites,gid))gid="relay-"+g.hex.replace(",","-")+"-"+n++;
 let v=E.order(w,{kind:"depot",group:g.id,site:gid,capacity:p.relayCapacity,stock:0,evidence:"Referee-authorized forward relay at physically occupied controlled hex",reason:"Automated logistics: establish forward depot"});
 x.remaining--;results.push("Established "+gid+" at "+g.hex+" ("+p.relayCapacity+" storage; no food created)");return v
}
function connector(w,g,allowed){
 const s=w.state,{z,links,trees}=graph(w),reached=new Set(),q=[];for(let d of s.sites)if(allowed.has(d.owner)&&donorStock(w,z,d,g.id)>0){reached.add(d.id);q.push(d.id)}
 for(let i=0;i<q.length;i++){const id=q[i];for(let l of links.get(id)??[]){if(!reached.has(l.to)&&l.cap>0){reached.add(l.to);q.push(l.to)}}}
 return hex=>q.find(id=>{let t=trees.get(id);return t?.hops.has(hex)&&t.hops.get(hex)>0&&z.friendly(z.byId.get(id).owner,g.owner)})??null
}
function connected(w,g,hex,allowed){return connector(w,g,allowed)(hex)}
function ship(w,chain,quantity,x,results,policy=null){
 if(chain.length>x.remaining){x.stopped=true;return w}
 let next=w;for(let [i,l] of chain.entries()){next=E.order(next,{kind:"freight",from:l.from,to:l.to,path:l.path,quantity,reason:policy?(i===chain.length-1?RECUR+policy:"Recurring relay "+policy):"Automated logistics: supply relay shipment"})}
 x.remaining-=chain.length;for(let l of chain)results.push("Freight "+quantity+" · "+l.from+" → "+l.to+" ("+(l.path.length-1)+" hexes)");return next
}
function service(w,o,id,x,results,issues,minimum=false){
 const p=data(w);if(!p.enabled||o?.autoLoad===false)return w;let cur=w,g=by(cur.state.groups,id);if(!g)return cur;
 let s=cur.state,z=index(s);if(!z.clear(g.owner,g.hex)||S().contacts(s).some(c=>c.hex===g.hex)||s.engagements.some(e=>e.status==="reserved"&&e.groups.includes(id)))return cur;
 let demand=z.gDem(g);if(!demand)return cur;let goal=Math.min(g.capacity,demand*(minimum?Math.max(0,s.rules.monthDays-g.marchDays):p.targetDays)),allowed=members(cur,g,o);
 if(g.stock>=goal)return cur;let depot=z.sites.get(g.hex);
 if(!depot&&p.build&&z.hex.get(g.hex)?.owner===g.owner&&connected(cur,g,g.hex,allowed)){try{cur=ensureRelay(cur,g,x,results,issues);s=cur.state;z=index(s);depot=z.sites.get(g.hex)}catch(e){issues.push(id+": relay construction failed: "+e.message)}}
 if(!depot||!z.friendly(g.owner,depot.owner)){if(g.stock<demand*Math.max(0,s.rules.monthDays-g.marchDays))issues.push(id+": no eligible co-located supply depot");return cur}
 let rounds=0;while(rounds++<24){
  s=cur.state;z=index(s);g=by(s.groups,id);depot=z.byId.get(depot.id);let need=goal-g.stock;if(need<=0)break;if(x.remaining<=0){x.stopped=true;break}
  // Garrison and other groups keep the configured reserve; requesting unit can
  // draw remaining stock from an actual permitted site.
  let av=Math.max(0,depot.stock-localReserve(cur,z,depot,id,minimum)),load=Math.min(need,av,g.capacity-g.stock);
  if(load>0){try{cur=E.order(cur,{kind:"load",group:id,site:depot.id,quantity:load,reason:"Automated logistics: provision army"});x.remaining--;results.push("Loaded "+load+" · "+id+" @ "+depot.id);continue}catch(e){issues.push(id+": "+e.message);break}}
  let room=depot.capacity-depot.stock,plan=findChain(cur,depot.id,allowed,Math.min(need+Math.max(0,localReserve(cur,z,depot,id,minimum)-depot.stock),room),id);
  if(!plan){issues.push(id+": cannot "+(minimum?"cover remaining monthly rations":"fill reserve")+"; no stocked permitted relay chain / free storage / edge capacity to "+depot.id+" (needs "+need+")");break}
  try{let next=ship(cur,plan.chain,plan.quantity,x,results);if(next===cur)break;cur=next}catch(e){issues.push(id+": freight chain held: "+e.message);break}
 }
 if(rounds>24){issues.push(id+": shipment pass limit reached; preview again this month");x.stopped=true}
 return cur
}
function adjust(w,o,g,p,x){
 // Extend a real depot chain during a march: split the route into physical stops
 // in the army's own territory, at which it may build; never grant access or
 // remotely construct in allied/neutral/enemy land.
 const cfg=data(w);if(!cfg.enabled||!cfg.build||o.autoLoad===false||!p.path||!p.tree||p.arrived||p.retreat||p.contact||p.problem&&!p.problem.startsWith("Supply gap"))return p;
 const s=w.state,z=index(s),allowed=members(w,g,o),demand=z.gDem(g);if(!demand||x.remaining<=0)return p;
 const hasInbound=connector(w,g,allowed),limit=Math.min(s.rules.movement-g.spent,s.rules.monthDays-g.marchDays,Math.floor(g.stock/demand)),seg=[];let cost=0,candidates=[];
 for(let i=1;i<p.path.length;i++){let h=p.path[i],c=p.tree.cost(p.path[i-1],h);if(cost+c>limit)break;cost+=c;seg.push(h);
  const d=z.sites.get(h),friendly=d&&z.friendly(g.owner,d.owner);
  if((friendly||!d&&z.hex.get(h)?.owner===g.owner)&&z.clear(g.owner,h)&&!p.z.contacts.has(h)&&!p.z.sieges.has(h)){
   const inbound=hasInbound(h);if(inbound||friendly&&d.stock>=demand*5){candidates.push({h,segment:[...seg],cost,existing:!!d})}
  }
 }
 // Prefer a legal final position with an existing connected supply source.
 // Otherwise advance on the furthest feasible relay along the intended path.
 const candidate=candidates.at(-1);
 if(!candidate)return p;
 if(!p.problem&&p.segment?.at(-1)===p.stage&&candidate.h===p.stage)return p;
 if(!p.problem&&p.segment?.at(-1)===p.stage&&z.sites.has(p.stage)&&!candidate.existing&&candidate.h!==p.stage){/* erect the missing relay before approaching the isolated objective */}
 else if(!p.problem&&p.segment?.at(-1)===p.stage&&(!z.sites.has(p.stage)||p.z.contacts.has(p.stage)))return p;
 if(candidate.h===g.hex)return p;
 return {...p,problem:null,segment:candidate.segment,spent:candidate.cost,waypoint:candidate.h,relay:true}
}
function stageOperation(w,o,id,x,issues){
 if(!o.radius||o.target.type!=="hex"||o.kind==="withdraw"||o.kind==="mobilize"||o.kind==="reinforce")return o;
 const s=w.state,g=by(s.groups,id),z=index(s),access=O.accessDiagnostic(s,g.owner),cfg=data(w),demand=z.gDem(g)*s.rules.monthDays,centre=o.target.id,allowed=members(w,g,o),connect=connector(w,g,allowed);
 const occupied=new Map();for(let a of s.groups)if(a.id!==id){let h=x.claims.get(a.id)??a.hex;occupied.set(h,(occupied.get(h)??0)+z.gDem(a)*s.rules.monthDays)}
 let candidates=[],projected=sum(o.members,m=>{let a=by(s.groups,m.id);return a?z.gDem(a)*s.rules.monthDays:0}),existingThroughput=0;
 for(let d of s.sites)if(C.distance(d.hex,centre)<=o.radius&&z.friendly(g.owner,d.owner))existingThroughput+=d.production+6*s.rules.edgeFreight;
 for(let h of z.hex.values()){
  if(C.distance(h.id,centre)>o.radius||access.imp(h)||access.denied(h)||access.contacts.has(h.id)||access.sieges.has(h.id)||z.relation(g.owner,h.owner)==="hostile")continue;
  let d=z.sites.get(h.id),existing=d&&z.friendly(g.owner,d.owner),build=!d&&cfg.build&&h.owner===g.owner&&z.clear(g.owner,h.id);if(!existing&&!build)continue;
  let edges=0;for(let [dq,dr] of dirs){let n=z.hex.get((h.q+dq)+","+(h.r+dr));if(n&&n.owner!==null&&s.rules.terrainCost[n.terrain]!=null&&!z.blocked.has(edge(h.id,n.id)))edges++}
  let max=(d?.production??0)+edges*s.rules.edgeFreight,room=max-(occupied.get(h.id)??0);if(room<demand)continue;
  let inbound=connect(h.id),stocked=existing&&d.stock>=Math.min(g.capacity,demand),local=existing&&d.production>=demand;
  // A connected/producing depot is preferable to a speculative future one.
  let rank=(inbound||stocked||local?0:1)+(existing?0:2);
  if(build&&inbound&&projected>existingThroughput)rank=-1;
  candidates.push({id:h.id,rank,dist:C.distance(g.hex,h.id),current:h.id===g.hex,room});
 }
 candidates.sort((a,b)=>a.rank-b.rank||Number(b.current)-Number(a.current)||a.dist-b.dist||C.distance(a.id,centre)-C.distance(b.id,centre)||a.id.localeCompare(b.id));
 if(!candidates.length){issues.push(id+": no eligible staging depot/controlled relay with enough theoretical monthly hex throughput in the objective radius; expand staging area or split very large groups");return o}
 let t=candidates[0];x.claims.set(id,t.id);return {...o,kind:o.kind==="attack"?"assemble":o.kind,target:{type:"hex",id:t.id},radius:0}
}
function splitLarge(w,only,x,results,issues){
 let cur=w;const cfg=data(w);if(!cfg.enabled||!cfg.split)return cur;
 // A storage-only hex has at most six freight edges. Split only an ordinary
 // foot group with an approved regional operation and only when its monthly
 // ration demand alone exceeds that theoretical total. Preserve every lot,
 // movement clock, food and carrying capacity through the canonical split.
 for(let o of C.data(w).operations.filter(o=>!o.paused&&o.radius>0&&o.kind!=="mobilize"&&(!only||o.id===only))){
  for(let m of o.members){let s=cur.state,g=by(s.groups,m.id);if(!g||g.owner!==m.owner)continue;let demand=S().demand(s,g),max=Math.floor(6*s.rules.edgeFreight/(s.rules.monthDays*s.rules.personFood));if(demand*s.rules.monthDays<=6*s.rules.edgeFreight)continue;
   const cs=new Map(s.roster.cohorts.map(c=>[c.id,c])),lots=s.roster.lots.filter(l=>l.place==="group:"+g.id&&!["inactive","dead","destroyed","missing","unassessed"].includes(l.status));
   if(!lots.length||lots.some(l=>{let c=cs.get(l.cohortId);return !["ready","regrouping","wounded","damaged","disabled"].includes(l.status)||c?.domain!=="personnel"||c.kind!=="ordinary"||c.roleStockId||!["HI","LI","AR","PH","LE","HO"].includes(c.code?.slice(1))})){issues.push(g.id+": oversize army includes special, mounted or hardware assets; use explicit Advanced Orders split");continue}
   const total=sum(lots,l=>l.quantity),parts=Math.ceil(total/max);if(parts<=1)continue;
   if(parts-1>x.remaining){x.stopped=true;break}let before=cur,old=x.remaining,created=[];
   try{
    // Repeatedly take equal shares from the remainder; the final parent keeps
    // the remainder. The existing opening's proportional integer partition
    // is reused; no asset or stock is duplicated.
    for(let i=1;i<parts;i++){s=cur.state;g=by(s.groups,m.id);let l=s.roster.lots.filter(l=>l.place==="group:"+g.id&&["ready","regrouping","wounded","damaged","disabled"].includes(l.status)),n=sum(l,l=>l.quantity),take=Math.floor(n/(parts-i+1)),q=E.module("./evs_opening_v55a.cjs").split(take,l.map(a=>a.quantity)),moves=l.map((a,k)=>({lotId:a.id,quantity:q[k]})).filter(a=>a.quantity);
     let capacity=Math.floor(g.capacity*take/n),stock=Math.min(capacity,Math.max(g.stock-(g.capacity-capacity),Math.floor(g.stock*take/n))),gid=g.id+"-supply-"+i,j=1;while(by(s.groups,gid))gid=g.id+"-supply-"+i+"-"+j++;
     cur=E.order(cur,{kind:"split",group:g.id,newGroup:gid,capacity,stock,moves,reason:"Referee-authorized logistics: regional supply detachment"});x.remaining--;created.push({id:gid,owner:g.owner});
    }
    const p=cp(C.data(cur)),op=by(p.operations,o.id);op.members.push(...created);C.validate(cur.state,p);cur={...cur,command:p};results.push(m.id+" split into "+parts+" supply detachments; all remain in "+o.name)
   }catch(e){cur=before;x.remaining=old;issues.push(g.id+": logistics split held: "+e.message)}
  }
 }
 return cur
}
function planLine(w,from,to){
 const s=w.state,z=index(s),a=by(s.sites,from),b=by(s.sites,to);ok(a&&b&&a.id!==b.id,"Select distinct source/destination depots");
 // Survey permissible corridors on fresh monthly capacity; construct nothing
 // from this read-only forecast. Each proposed leg is rechecked from its
 // actual prospective source owner because rights are directional.
 let whole=bfs(s,z,a.owner,a.hex,1,s.hexes.length,true).path(b.hex);
 if(!whole)return {from,to,legs:[],missing:[],issue:"No complete freight corridor under the source faction's existing supply rights; obtain permissions or select a different corridor."};
 let legs=[],missing=[],i=0,owner=a.owner;while(i<whole.length-1){
  let last=Math.min(i+s.rules.freightRange,whole.length-1),t=bfs(s,z,owner,whole[i],1,s.rules.freightRange,true),chosen=-1;
  // Prefer an existing depot, but not if it makes no forward progress.
  for(let j=last;j>i;j--)if(t.hops.has(whole[j])&&z.sites.has(whole[j])&&z.friendly(owner,z.sites.get(whole[j]).owner)){chosen=j;break}
  if(chosen===-1){const free=new Set(s.groups.filter(g=>!opFor(w,g)&&!s.engagements.some(e=>e.status==="reserved"&&e.groups.includes(g.id))).map(g=>g.owner));for(let pass=0;pass<3&&chosen===-1;pass++)for(let j=last;j>i;j--){let b=z.hex.get(whole[j]).owner;if(t.hops.has(whole[j])&&b&&z.friendly(owner,b)&&(pass===0?b===owner&&free.has(b):pass===1?free.has(b):true)){chosen=j;break}}}
  if(chosen===-1)return {from,to,path:whole,legs,missing,issue:"Directional rights break the surveyed line after "+whole[i]+"; source owner "+owner+" needs access."};
  let hex=whole[chosen],d=z.sites.get(hex),nextOwner=d?.owner??z.hex.get(hex).owner,p=t.path(hex);
  legs.push({from:whole[i],to:hex,owner,recipient:nextOwner,path:p,edges:p.length-1});if(!d)missing.push({hex,owner:nextOwner,builders:s.groups.filter(g=>g.owner===nextOwner&&!opFor(w,g)&&!s.engagements.some(e=>e.status==="reserved"&&e.groups.includes(g.id))).map(g=>g.id)});i=chosen;owner=nextOwner
 }
 return {from,to,path:legs.flatMap((l,i)=>i?l.path.slice(1):l.path),legs,missing,issue:null}
}
function suggestLines(w){
 const s=w.state,p=data(w),z=index(s),recs=[],targets=new Map();
 for(let g of s.groups){let o=opFor(w,g);if(!o||!o.autoLoad)continue;let gap=Math.max(0,Math.min(g.capacity,z.gDem(g)*p.targetDays)-g.stock);if(!gap)continue;
  let d=z.sites.get(g.hex);if(!d||!z.friendly(g.owner,d.owner)){recs.push({group:g.id,hex:g.hex,gap,issue:"No eligible co-located depot. Build in controlled territory or select a supplied staging area."});continue}
  let k=targets.get(d.id)??{id:d.id,gap:0,groups:[],allowed:new Set()};k.gap+=gap;k.groups.push(g.id);for(let a of members(w,g,o))k.allowed.add(a);targets.set(d.id,k)
 }
 for(let t of [...targets.values()].sort((a,b)=>b.gap-a.gap).slice(0,12)){
  if(findChain(w,t.id,t.allowed,t.gap))continue;
  let dest=z.byId.get(t.id);if(dest.stock>=t.gap)continue;let sources=s.sites.filter(d=>d.id!==t.id&&t.allowed.has(d.owner)&&donorStock(w,z,d)>0).sort((a,b)=>C.distance(a.hex,dest.hex)-C.distance(b.hex,dest.hex)).slice(0,8),c=[];
  for(let d of sources){let q=planLine(w,d.id,t.id);if(!q.issue&&q.missing.length)c.push({...q,gap:t.gap,groups:t.groups,stock:donorStock(w,z,d),builderCount:q.missing.filter(m=>m.builders.length).length})}
  c.sort((a,b)=>Number(b.builderCount===b.missing.length)-Number(a.builderCount===a.missing.length)||a.missing.length-b.missing.length||a.path.length-b.path.length||b.stock-a.stock);
  if(c.length)recs.push(c[0]);else recs.push({to:t.id,groups:t.groups,gap:t.gap,issue:"No new buildable corridor found from the nearest eligible stocked donors. Review permissions, source production, edge saturation or alternate regional staging."})
 }
 return recs.slice(0,20)
}
function scheduleRelays(w,hexes,group){
 const s=w.state,g=by(s.groups,group),z=index(s),p=data(w);ok(g&&p.enabled&&p.build,"Enable and authorize depot construction; choose an actual available builder army");ok(!opFor(w,g),"Builder already has an active operation; pause it or use another army");
 ok(Array.isArray(hexes)&&hexes.length&&uniq(hexes)&&hexes.every(h=>z.hex.get(h)?.owner===g.owner&&!z.sites.has(h)&&s.rules.terrainCost[z.hex.get(h).terrain]!=null),"Builder can only found missing relays in its own traversable territory");
 let next=C.add(w,{name:"Build logistics relays · "+g.owner,kind:"assemble",ids:[g.id],target:{type:"hex",id:hexes[0]},radius:0,autoLoad:true});const op=C.data(next).operations.at(-1);
 return edit(next,d=>{d.projects??=[];d.nextProject??=1;d.projects.push({id:"build-"+d.nextProject++,operation:op.id,group:g.id,owner:g.owner,hexes:[...hexes],done:0})})
}
function executeProject(w,o,id,x,results,issues){
 const job=data(w).projects?.find(j=>j.operation===o.id&&j.group===id&&j.done<j.hexes.length);
 if(!job)return w;let g=by(w.state.groups,id);if(!g||g.owner!==job.owner||g.hex!==job.hexes[job.done])return w;
 if(!data(w).build){issues.push(job.id+": relay construction disabled");return w}
 let next=w;try{if(!index(next.state).sites.has(g.hex))next=ensureRelay(next,g,x,results,issues);let depot=index(next.state).sites.get(g.hex);if(!depot||depot.owner!==job.owner)return next;
  let p=cp(data(next)),j=by(p.projects,job.id);j.done++;let cmd=cp(C.data(next)),op=by(cmd.operations,o.id);if(j.done<j.hexes.length)op.target={type:"hex",id:j.hexes[j.done]};C.validate(next.state,cmd);validate(next.state,p);results.push(job.id+" completed relay "+j.done+"/"+j.hexes.length+" at "+g.hex);return {...next,command:cmd,logistics:p};
 }catch(e){issues.push(job.id+": "+e.message);return next}
}
function projectedRisk(w,groupIds){
 // Reproduce only the food component of end-month's site production, local
 // garrison upkeep and allied co-located automatic group draws, in engine order.
 // No actual food or readiness is modified by this forecast.
 let s=w.state,z=index(s),stock=new Map(),selected=new Set(groupIds),risks=[],contacts=new Set(S().contacts(s).map(c=>c.hex));
 for(let d of s.sites){let produce=z.clear(d.owner,d.hex)&&!z.sieges.has(d.hex)&&!contacts.has(d.hex)?Math.min(d.production,d.capacity-d.stock):0;stock.set(d.id,Math.max(0,d.stock+produce-z.dDem(d)*s.rules.monthDays))}
 for(let g of s.groups){let need=z.gDem(g)*Math.max(0,s.rules.monthDays-g.marchDays),d=s.sites.find(d=>d.hex===g.hex&&z.relation(g.owner,d.owner)==="allied"&&(!z.sieges.has(d.hex)||g.owner===d.owner)&&(!contacts.has(g.hex)||z.sieges.has(d.hex)));let gap=Math.max(0,need-g.stock);
  if(d){let draw=Math.min(gap,stock.get(d.id)??0);stock.set(d.id,stock.get(d.id)-draw);gap-=draw}
  if(selected.has(g.id)&&gap+g.shortage)risks.push({id:g.id,gap:gap+g.shortage})
 }
 return risks
}
function run(w,{only=null,operations=true,policies=true,budget=120}={}){
 ok(w.actor===null&&w.state.phase==="orders","Switch to referee in the orders phase");let cur=w,results=[],issues=[],x={remaining:Math.max(1,Math.min(1000,budget)),stopped:false,claims:new Map()},start=w.state.events.length;
 if(policies){for(let p of data(cur).policies.filter(p=>!p.paused).sort((a,b)=>b.priority-a.priority||a.id.localeCompare(b.id))){
   let rounds=0;while(rounds++<24){
    if(x.remaining<=0){x.stopped=true;break}let st=policyStatus(cur,p);if(!st.remaining)break;
    if(!st.chain){issues.push("Recurring "+p.id+": "+(!st.available?"donor reserve protected":!st.room?"destination storage full":"no permitted stocked relay chain or shared edge capacity")+" ("+st.remaining+" remaining)");break}
    try{let next=ship(cur,st.chain.chain,st.chain.quantity,x,results,p.id);if(next===cur)break;cur=next;results.push("Recurring "+p.id+" delivered "+st.chain.quantity+" to "+p.to)}catch(e){issues.push(p.id+": "+e.message);break}
   }
   if(rounds>24){x.stopped=true;issues.push(p.id+": shipment pass limit; preview again")}
  }}
 const cfg=data(cur);if(operations&&!x.stopped)cur=splitLarge(cur,only,x,results,issues);
 const assigned=()=>cur.state.groups.filter(g=>opFor(cur,g)?.autoLoad&&(!only||opFor(cur,g)?.id===only)).sort((a,b)=>priority(cur,opFor(cur,b).id)-priority(cur,opFor(cur,a).id)||a.id.localeCompare(b.id));
 const inArea=(w,o,id)=>{let g=by(w.state.groups,id),h=o.target?.type==="group"?by(w.state.groups,o.target.id)?.hex:o.target?.id;return !!g&&!!h&&C.distance(g.hex,h)<=o.radius};
 // First cover actual remaining monthly rations for every participating group,
 // then allow moving armies to fill travel reserves. Refills after movement
 // again prioritize the monthly minimum before optional 60-day stockpiles.
 if(cfg.enabled)for(let g of assigned()){cur=service(cur,opFor(cur,g),g.id,x,results,issues,true);if(x.stopped)break}
 if(operations&&!x.stopped){
  const hooks=cfg.enabled?{priority:o=>priority(cur,o.id),before:(w,o,id)=>service(executeProject(w,o,id,x,results,issues),o,id,x,results,issues,inArea(w,o,id)),after:(w,o,id)=>service(executeProject(w,o,id,x,results,issues),o,id,x,results,issues,inArea(w,o,id)),adjust:(w,o,g,p)=>adjust(w,o,g,p,x),operation:(w,o,id)=>stageOperation(w,o,id,x,issues),stop:()=>x.stopped,managed:o=>o.autoLoad}:null;
  let r=C.execute(cur,only,hooks);cur=r.next;results.push(...r.results);issues.push(...r.issues);
 }
 if(cfg.enabled&&!x.stopped)for(let minimum of [true,false]){for(let g of assigned()){cur=service(cur,opFor(cur,g),g.id,x,results,issues,minimum);if(x.stopped)break}if(x.stopped)break}
 let risk=cfg.enabled?projectedRisk(cur,assigned().map(g=>g.id)):[]
 if(risk.length)issues.push("Projected ration deficits after monthly local production/allied draws: "+risk.map(g=>g.id+" "+g.gap).join(", "));
 if(x.stopped)issues.push("Logistics action limit reached. Commit this preview and run another pass before advancing the month.");
 const stopReason=x.stopped?"Logistics preview action limit; run another pass before advancing":cfg.enabled&&cfg.holdDeficit!==false&&risk.length?"Assigned armies have projected ration deficits even after eligible local draws; resolve supply or disable the explicit ration hold for referee-approved risk":null;
 return {next:cur,commands:cur.state.events.length-start,results,issues:[...new Set(issues)],stop:!!stopReason,stopReason,risk}
}
root.EVSLogistics=Object.freeze({data,validate,configure,setPriority,addPolicy,pausePolicy,removePolicy,route,report,policyStatus,planLine,suggestLines,scheduleRelays,projectedRisk,run,findChain,members,priority});
})(globalThis);
