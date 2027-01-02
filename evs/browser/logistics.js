/* EVS logistics planner (introduced v68a; current through v77a). All physical effects are ordinary authorized strategic orders. */
(function(root){
"use strict";
const E=root.EVS,C=root.EVSCommand,O=root.EVSOrders,S=()=>E.context().S;
const cp=x=>JSON.parse(JSON.stringify(x)),ok=(v,m)=>{if(!v)throw Error(m)},nat=n=>Number.isSafeInteger(n)&&n>=0,txt=x=>typeof x==="string"&&x.trim().length>0&&x.length<=160,by=(a,id)=>a.find(x=>x.id===id),sum=(a,f)=>a.reduce((n,x)=>n+f(x),0),uniq=a=>new Set(a).size===a.length;
const dirs=[[1,0],[-1,0],[0,1],[0,-1],[1,-1],[-1,1]],edge=(a,b)=>[a,b].sort().join("|");
function rel(s,a,b){return a===b?"allied":s.relations.find(r=>r.a===a&&r.b===b||r.a===b&&r.b===a)?.kind??"neutral"}
function buildRight(s,a,b){return S().constructionFriend(s,a,b)}
function supply(s,a,b){return rel(s,a,b)==="allied"||rel(s,a,b)!=="hostile"&&s.permissions.some(p=>p.actor===a&&p.owner===b&&p.supply)}
function defaults(s){return {schema:"EVS-logistics-plan-v1",enabled:false,build:false,split:false,infrastructureFirst:true,repairBuilders:true,stagger:true,fairRations:true,autoReplan:true,holdDeficit:true,targetDays:60,reserveDays:30,relayCapacity:Math.min(s.rules.edgeFreight,100000),stageEdges:3,contributors:[],priorities:[],policies:[],nextPolicy:1,projects:[],nextProject:1}}
// Gameplay parameters, not sourced history: full months a scattered or wounded soldier needs, counting only months in
// which their army or garrison was fed. A campaign without its own setting uses these.
const RECOVERY=Object.freeze({auto:true,scattered:1,wounded:2});
function recovery(w){return {...RECOVERY,...data(w).recovery}}
function data(w){return w.logistics??defaults(w.state)}
function validate(s,p){
 ok(p?.schema==="EVS-logistics-plan-v1"&&typeof p.enabled==="boolean"&&typeof p.build==="boolean"&&(p.split===undefined||typeof p.split==="boolean")&&(p.infrastructureFirst===undefined||typeof p.infrastructureFirst==="boolean")&&["repairBuilders","stagger","fairRations","autoReplan","instantRelays"].every(k=>p[k]===undefined||typeof p[k]==="boolean")&&(p.holdDeficit===undefined||typeof p.holdDeficit==="boolean")&&nat(p.targetDays)&&p.targetDays>=s.rules.monthDays&&p.targetDays<=360&&nat(p.reserveDays)&&p.reserveDays<=360&&(p.stageEdges===undefined||nat(p.stageEdges)&&p.stageEdges>=1&&p.stageEdges<=6)&&nat(p.relayCapacity)&&p.relayCapacity>0&&p.relayCapacity<=100000000,"Invalid logistics settings");
 ok(p.recovery===undefined||typeof p.recovery?.auto==="boolean"&&[p.recovery.scattered,p.recovery.wounded].every(n=>nat(n)&&n>=1&&n<=24)&&p.recovery.wounded>p.recovery.scattered,"Recovery takes 1 to 24 months, and longer for the wounded than for the scattered");
 ok(Array.isArray(p.contributors)&&uniq(p.contributors)&&p.contributors.every(f=>s.factions.includes(f)),"Invalid contributor factions");
 ok(Array.isArray(p.priorities)&&uniq(p.priorities.map(x=>x.id))&&p.priorities.every(x=>txt(x.id)&&nat(x.priority)&&x.priority<=9),"Invalid operation priorities");
 ok(nat(p.nextPolicy)&&p.nextPolicy>0&&Array.isArray(p.policies)&&p.policies.length<=500&&uniq(p.policies.map(x=>x.id)),"Invalid recurring freight policies");
 for(let a of p.policies)ok(/^freight-\d+$/.test(a.id)&&txt(a.from)&&txt(a.to)&&a.from!==a.to&&nat(a.quantity)&&a.quantity>0&&nat(a.priority)&&a.priority<=9&&typeof a.paused==="boolean"&&(a.paths===undefined||Array.isArray(a.paths)&&a.paths.length>0&&a.paths.every(p=>Array.isArray(p)&&p.length>=2&&p.length-1<=s.rules.freightRange&&uniq(p)&&p.every(h=>typeof h==="string"))),"Invalid recurring freight policy");
 ok(p.projects===undefined||Array.isArray(p.projects)&&uniq(p.projects.map(x=>x.id))&&p.projects.every(x=>txt(x.id)&&txt(x.operation)&&txt(x.group)&&s.factions.includes(x.owner)&&Array.isArray(x.hexes)&&uniq(x.hexes)&&x.hexes.every(h=>hexIndex(s).has(h))&&nat(x.done)&&x.done<=x.hexes.length&&(x.batch===undefined||txt(x.batch))&&(x.repairTurn===undefined||nat(x.repairTurn))),"Invalid relay construction project");
 ok(p.traffic===undefined||nat(p.traffic.turn)&&p.traffic.turn<=s.turn&&Array.isArray(p.traffic.arrivals)&&p.traffic.arrivals.length<=2000&&uniq(p.traffic.arrivals.map(a=>a.id+"|"+a.hex))&&p.traffic.arrivals.every(a=>txt(a.id)&&txt(a.hex)&&nat(a.quantity)&&a.quantity>0),"Invalid monthly departure reservations");
 ok(p.nextProject===undefined||nat(p.nextProject)&&p.nextProject>0,"Invalid relay project ID");
 ok(p.building===undefined||Array.isArray(p.building)&&p.building.length<=s.hexes.length&&uniq(p.building.map(b=>b.hex))&&p.building.every(b=>txt(b.hex)&&txt(b.group)&&s.factions.includes(b.owner)&&nat(b.capacity)&&b.capacity>0&&nat(b.need)&&nat(b.days)&&nat(b.startTurn)&&nat(b.lastTurn)&&nat(b.fromDay)&&b.fromDay<=s.rules.monthDays),"Invalid relay construction");
 ok(p.networks===undefined||Array.isArray(p.networks)&&p.networks.length<=100&&uniq(p.networks.map(n=>n.id))&&p.networks.every(n=>txt(n.id)&&typeof n.activated==="boolean"&&(n.operation===undefined||txt(n.operation))&&(n.assignments===undefined||Array.isArray(n.assignments)&&uniq(n.assignments.map(a=>a.id))&&n.assignments.every(a=>txt(a.id)&&txt(a.hex)))&&(n.policyIds===undefined||Array.isArray(n.policyIds)&&n.policyIds.length===n.lines.length&&n.policyIds.every(id=>id===null||txt(id)))&&(n.projects===undefined||Array.isArray(n.projects)&&n.projects.every(txt))&&(n.marchStops===undefined||Array.isArray(n.marchStops)&&uniq(n.marchStops)&&n.marchStops.every(txt))&&(n.replan===undefined||nat(n.replan.turn)&&n.replan.turn<=s.turn&&nat(n.replan.revision)&&typeof n.replan.reason==="string"&&n.replan.reason.length<=1000&&typeof n.replan.changed==="boolean")&&(n.shortage===undefined||nat(n.shortage.turn)&&n.shortage.turn<=s.turn&&nat(n.shortage.count))&&Array.isArray(n.lines)&&n.lines.length<=500&&n.lines.every(l=>txt(l.from)&&nat(l.quantity)&&l.quantity>0&&Array.isArray(l.path)&&l.path.length>=1&&l.path.every(h=>typeof h==="string")&&Array.isArray(l.legs)&&l.legs.every(l=>Array.isArray(l.path)&&l.path.length-1<=s.rules.freightRange&&l.path.length>=2&&l.path[0]===l.from&&l.path.at(-1)===l.to))),"Invalid network blueprint");
 return p
}
function edit(w,fn){ok(w.actor===null,"Switch to referee for logistics planning");let p=cp(data(w));fn(p);validate(w.state,p);return {...w,logistics:p}}
function configure(w,x){return edit(w,p=>{for(let k of ["instantRelays","enabled","build","split","infrastructureFirst","repairBuilders","stagger","fairRations","autoReplan","holdDeficit","targetDays","reserveDays","relayCapacity","stageEdges","contributors","recovery"])if(Object.hasOwn(x,k))p[k]=cp(x[k])})}
function setPriority(w,id,priority){ok(C.data(w).operations.some(x=>x.id===id),"Unknown operation");return edit(w,p=>{p.priorities=p.priorities.filter(x=>x.id!==id);p.priorities.push({id,priority})})}
function addPolicy(w,x){ok(by(w.state.sites,x.from)&&by(w.state.sites,x.to),"Select existing depots");return edit(w,p=>{let id="freight-"+p.nextPolicy++;p.policies.push({id,from:x.from,to:x.to,quantity:x.quantity,priority:x.priority??5,paused:false,...(x.paths?{paths:cp(x.paths)}:{})})})}
function pausePolicy(w,id,paused){return edit(w,p=>{let a=by(p.policies,id);ok(a,"Unknown freight policy");a.paused=!!paused})}
function removePolicy(w,id){return edit(w,p=>{ok(by(p.policies,id),"Unknown freight policy");p.policies=p.policies.filter(x=>x.id!==id)})}
const priority=(w,id)=>by(data(w).priorities,id)?.priority??5;
const opFor=(w,g)=>C.data(w).operations.find(o=>!o.paused&&o.kind!=="mobilize"&&o.members.some(m=>m.id===g.id&&m.owner===g.owner));
function members(w,g,o=opFor(w,g)){let a=new Set([g.owner,...data(w).contributors]);for(let c of C.data(w).coalitions)if(c.factions.includes(g.owner))for(let f of c.factions)a.add(f);if(o)for(let m of o.members)a.add(m.owner);return a}
function sumDemand(s,lots){const ix=new Map(s.roster.cohorts.map(c=>[c.id,c.domain]));return sum(lots.filter(l=>!["inactive","dead","destroyed","missing","unassessed"].includes(l.status)),l=>l.quantity*({personnel:s.rules.personFood,creature:s.rules.creatureFood,hardware:s.rules.hardwareFood}[ix.get(l.cohortId)]??0))}
let indexMemo=null,bfsMemo=null,rosterMemo=null,pendingMemo=null,policyMemo=null;
function withMemo(fn){if(indexMemo)return fn();graphMemo=new WeakMap();indexMemo=new WeakMap();bfsMemo=new WeakMap();rosterMemo=new WeakMap();pendingMemo=new WeakMap();policyMemo=new WeakMap();try{return fn()}finally{graphMemo=indexMemo=bfsMemo=rosterMemo=pendingMemo=policyMemo=null}}
const hexMemo=new WeakMap();
function hexIndex(s){const a=s.hexes;let ix=hexMemo.get(a);if(!ix&&!S().trustedImmutable(a))return new Map(a.map(h=>[h.id,h]));if(!ix){ix=new Map(a.map(h=>[h.id,h]));hexMemo.set(a,ix)}return ix}
function index(s){if(indexMemo?.has(s))return indexMemo.get(s);
 const hex=hexIndex(s),sites=new Map(s.sites.map(d=>[d.hex,d])),byId=new Map(s.sites.map(d=>[d.id,d])),blocked=new Set(s.blocked.map(x=>edge(...x))),sieges=new Set(s.sieges.filter(z=>z.status==="active").map(z=>byId.get(z.site)?.hex));
 const occupied=new Map(),groupsAt=new Map(),groupById=new Map(s.groups.map(g=>[g.id,g])),siteOrder=new Map(s.sites.map((d,i)=>[d.id,i]));
 const rates=JSON.stringify([s.rules.personFood,s.rules.creatureFood,s.rules.hardwareFood]),trusted=S().trustedImmutable(s.roster);
 let dem=trusted&&rosterMemo?.get(s.roster);if(!dem||dem.rates!==rates){
  const place=new Map(),cohorts=new Map(s.roster.cohorts.map(c=>[c.id,c.domain])),activeGroups=new Set();
  for(let l of s.roster.lots){if(!l.place||["inactive","dead","destroyed","missing","unassessed"].includes(l.status))continue;let domain=cohorts.get(l.cohortId),d=l.quantity*({personnel:s.rules.personFood,creature:s.rules.creatureFood,hardware:s.rules.hardwareFood}[domain]??0);place.set(l.place,(place.get(l.place)??0)+d);if(l.place.startsWith("group:")&&l.status!=="captured")activeGroups.add(l.place.slice(6))}
  dem={rates,place,activeGroups};if(trusted&&rosterMemo)rosterMemo.set(s.roster,dem)
 }
 const {place,activeGroups}=dem;
 for(let g of s.groups){let a=groupsAt.get(g.hex)??[];a.push(g);groupsAt.set(g.hex,a);if(activeGroups.has(g.id)){let a=occupied.get(g.hex)??[];a.push(g.owner);occupied.set(g.hex,a)}}
 const rels=new Map();for(let r of s.relations){rels.set(r.a+"|"+r.b,r.kind);rels.set(r.b+"|"+r.a,r.kind)}
 const permits=new Set(s.permissions.filter(p=>p.supply).map(p=>p.actor+"|"+p.owner)),builders=new Set(s.permissions.filter(p=>p.construction&&p.transit&&p.supply).map(p=>p.actor+"|"+p.owner)),relation=(a,b)=>a===b?"allied":rels.get(a+"|"+b)??"neutral";
 const friendly=(a,b)=>b!==null&&b!==undefined&&(relation(a,b)==="allied"||relation(a,b)!=="hostile"&&permits.has(a+"|"+b));
 const enemyLand=(a,b)=>!!s.forwardDepots&&(b==null||relation(a,b)==="hostile");
 const canBuild=(a,b)=>a===b||enemyLand(a,b)||b!=null&&relation(a,b)!=="hostile"&&builders.has(a+"|"+b);
 const clear=(a,k)=>!sieges.has(k)&&!(occupied.get(k)??[]).some(b=>relation(a,b)==="hostile");
 // The land owner's own armies must not stand there either, unless the builder is at war with them (forward depot).
 const landClear=(a,k)=>{const o=hex.get(k)?.owner;return o==null||relation(a,o)==="hostile"||clear(o,k)};
 const passable=(a,h)=>h&&s.rules.terrainCost[h.terrain]!=null&&friendly(a,h.owner),pass=(a,h)=>passable(a,h)&&clear(a,h.id);
 const gDem=g=>place.get("group:"+g.id)??0,dDem=d=>place.get("site:"+d.id)??0;
 let result={hex,sites,byId,blocked,sieges,occupied,groupsAt,groupById,siteOrder,near:new Map(),relation,friendly,canBuild,clear,landClear,pass,passable,gDem,dDem};if(indexMemo)indexMemo.set(s,result);return result
}
// Trees are scoped to one synchronous calculation. Capacity-aware trees are
// tied to a state snapshot; fresh nominal trees may be shared across stock-only
// changes only when the exact access/terrain/occupation/siege signature matches.
// Without a binding freight capacity a tree depends only on the map, the owner's supply rights and the hexes closed
// to it, so months and armies that agree on those share it (freeTrees, newest signatures kept).
const nearHexes=new WeakMap(),FREE_TREES=1200;let freeTrees=null;
function neighbours(s,z,h){let m=nearHexes.get(s.hexes);if(!m)nearHexes.set(s.hexes,m=new Map());let a=m.get(h.id);if(!a)m.set(h.id,a=dirs.map(([dq,dr])=>z.hex.get((h.q+dq)+","+(h.r+dr))).filter(Boolean));return a}
function passKey(s,z,owner){z.passKeys??=new Map();let k=z.passKeys.get(owner);if(k===undefined){const friends=[...new Set([owner,...s.factions])].filter(f=>z.friendly(owner,f)),closed=[...new Set([...z.sieges,...z.occupied.keys()])].filter(h=>h&&!z.clear(owner,h)).sort();z.passKeys.set(owner,k={rights:JSON.stringify([s.rules.terrainCost,s.blocked,friends]),closed})}return k}
function bfs(s,z,owner,origin,min=1,range=s.rules.freightRange,fresh=false){
 if(!bfsMemo)return bfsNow(s,z,owner,origin,min,range,fresh);
 if(S().trustedImmutable(s.hexes)&&s.rules.edgeFreight>=min){
  z.maxFreight??=Object.values(s.freight).reduce((a,b)=>Math.max(a,b),0);
  if(fresh||s.rules.edgeFreight-z.maxFreight>=min){
   freeTrees??=S().recent(S().RECENT_MAPS);let m=freeTrees.get(s.hexes);if(!m)freeTrees.set(s.hexes,m=new Map());const {rights,closed}=passKey(s,z,owner),key=owner+"|"+origin+"|"+range+"|"+rights;
   // Armies move all the time, but a tree depends only on the closed hexes it could have come to: those are looked for in
   // the tree without any, and most often there are none.
   const kept=(k,make)=>{let v=m.get(k);if(v)m.delete(k);else{v=make();while(m.size>=FREE_TREES)m.delete(m.keys().next().value)}m.set(k,v);return v};
   const open=kept(key,()=>bfsNow(s,z,owner,origin,min,range,true,z.passable)),near=closed.filter(h=>open.hops.has(h));
   return near.length?kept(key+"|"+near.join("|"),()=>bfsNow(s,z,owner,origin,min,range,true)):open
  }
 }
 let memo=bfsMemo.get(s);if(!memo){memo=new Map();bfsMemo.set(s,memo)}const key=JSON.stringify([owner,origin,min,range,fresh]);
 if(memo.has(key))return memo.get(key);
 const value=bfsNow(s,z,owner,origin,min,range,fresh);if(memo.size>=48)memo.delete(memo.keys().next().value);memo.set(key,value);return value
}
function bfsNow(s,z,owner,origin,min,range,fresh,pass=z.pass){
 const prev=new Map(),hops=new Map(),queue=[],edges=!fresh||z.blocked.size>0;if(!pass(owner,z.hex.get(origin))||fresh&&s.rules.edgeFreight<min)return {hops:new Map(pass(owner,z.hex.get(origin))?[[origin,0]]:[]),path:k=>k===origin&&pass(owner,z.hex.get(origin))?[origin]:null};hops.set(origin,0);queue.push(origin);
 for(let i=0;i<queue.length;i++){let h=z.hex.get(queue[i]),n=hops.get(h.id);if(n>=range)continue;for(let v of neighbours(s,z,h)){let k=v.id;if(hops.has(k))continue;if(edges){let ed=edge(h.id,k);if(z.blocked.has(ed)||s.rules.edgeFreight-(fresh?0:s.freight[ed]??0)<min)continue}if(!pass(owner,v))continue;hops.set(k,n+1);prev.set(k,h.id);queue.push(k)}}
 return {hops,path:k=>{if(!hops.has(k))return null;let a=[k];while(a[0]!==origin)a.unshift(prev.get(a[0]));return a}}
}
// Enumerate the exact same nearby depots in original site order, without
// repeatedly scanning every world depot at each graph expansion.
function nearbySites(s,z,d){
 let range=s.rules.freightRange,key=d.hex+"|"+range;if(z.near.has(key))return z.near.get(key);
 let h=z.hex.get(d.hex),list=[];
 if(h&&s.sites.length<3*range*range)list=s.sites.filter(a=>{const x=z.hex.get(a.hex);return !!x&&S().dist(x,h)<=range});
 else if(!h||range>40)list=s.sites.filter(a=>C.distance(a.hex,d.hex)<=range);
 else for(let q=-range;q<=range;q++)for(let r=Math.max(-range,-q-range);r<=Math.min(range,-q+range);r++){let a=z.sites.get((h.q+q)+","+(h.r+r));if(a)list.push(a)}
 list.sort((a,b)=>z.siteOrder.get(a.id)-z.siteOrder.get(b.id));z.near.set(key,list);return list
}
function pathCapacity(s,path){let n=Infinity;for(let i=1;i<path.length;i++)n=Math.min(n,s.rules.edgeFreight-(s.freight[edge(path[i-1],path[i])]??0));return Number.isFinite(n)?Math.max(0,n):0}
function route(s,from,to,min=1){let z=index(s),a=by(s.sites,from),b=by(s.sites,to);if(!a||!b||a.id===b.id||!z.friendly(a.owner,b.owner)||!z.clear(a.owner,b.hex))return null;let p=bfs(s,z,a.owner,a.hex,min).path(b.hex);return p?.length>1?{path:p,capacity:pathCapacity(s,p),edges:p.length-1}:null}
// A pending arrival may already carry next-month food after protecting this month.
// This affects physical stock requirements only; all rated berth/edge reservations remain nominal.
function uncoveredBerth(s,z,g){return Math.max(0,z.gDem(g)*s.rules.monthDays-Math.max(0,g.stock-z.gDem(g)*Math.max(0,s.rules.monthDays-g.marchDays)))}
function pendingBerthReserve(w,z,d,except=null,physical=false){
 let memo=pendingMemo?.get(w);if(!memo){memo=new Map();const ops=new Set(C.data(w).operations.map(o=>o.id));for(let a of data(w).networks??[])if(a.operation&&ops.has(a.operation))for(let m of a.assignments??[]){let g=z.groupById.get(m.id);if(g&&g.hex!==m.hex){let list=memo.get(m.hex)??[];list.push(g);memo.set(m.hex,list)}}if(pendingMemo)pendingMemo.set(w,memo)}
 return sum((memo.get(d.hex)??[]).filter(g=>g.id!==except),g=>physical?uncoveredBerth(w.state,z,g):z.gDem(g)*w.state.rules.monthDays)
}
function reserve(w,z,d,except=null,urgent=false){const days=data(w).reserveDays,s=w.state;let n=z.dDem(d)*Math.max(days,s.rules.monthDays)+(urgent?0:pendingBerthReserve(w,z,d,except,true));for(let g of z.groupsAt.get(d.hex)??[])if(g.id!==except&&z.friendly(g.owner,d.owner)){let demand=z.gDem(g);n+=Math.max(0,demand*Math.max(0,days-g.marchDays)-g.stock)}return n}
function donorStock(w,z,d,except=null,urgent=false){return Math.max(0,d.stock-Math.max(S().garrisonFood(w.state,d),reserve(w,z,d,except,urgent)))}
function localReserve(w,z,d,id,minimum,urgent=false){const s=w.state,days=Math.max(data(w).reserveDays,s.rules.monthDays);let n=z.dDem(d)*days+(urgent?0:pendingBerthReserve(w,z,d,id,true));for(let g of z.groupsAt.get(d.hex)??[])if(g.id!==id&&z.friendly(g.owner,d.owner)){let assigned=opFor(w,g)?.autoLoad;if(assigned&&minimum&&!urgent)continue;let remaining=assigned?Math.max(0,s.rules.monthDays-g.marchDays):Math.max(0,days-g.marchDays);n+=Math.max(0,z.gDem(g)*remaining-g.stock)}return n}
let graphMemo=null;
// The depots' links, each worked out when it is first asked for: a search from one army's depots never comes to most of the world.
function graph(w,min=1){if(graphMemo&&min===1&&graphMemo.has(w.state))return graphMemo.get(w.state);
 const s=w.state,z=index(s),known=new Map(),trees=new Map(),able=id=>{const a=z.byId.get(id);return a&&a.capacity>0&&z.clear(a.owner,a.hex)?a:null};
 const tree=id=>{if(!trees.has(id)){const a=able(id);trees.set(id,a?bfs(s,z,a.owner,a.hex,min):undefined)}return trees.get(id)};
 const links=id=>{let es=known.get(id);if(!es){es=[];const a=able(id);if(a){const t=tree(id);
  for(let b of nearbySites(s,z,a))if(a.id!==b.id&&b.capacity>0&&z.friendly(a.owner,b.owner)&&z.clear(a.owner,b.hex)){let path=t.path(b.hex);if(path?.length>1)es.push({from:a.id,to:b.id,path,cap:pathCapacity(s,path)})}}known.set(id,es)}return es};
 const r={z,links,tree};if(graphMemo&&min===1)graphMemo.set(w.state,r);return r
}
// How much can pass through a depot on the way. A full one sends on food it holds before it takes the same quantity in
// (see ship), so its free space is not the limit; at the last depot it is.
const room=d=>d.capacity-d.stock,through=d=>Math.max(room(d),d.stock);
function chainCapacity(s,z,chain,available){let q=available,counts=new Map();for(let k=0;k<chain.length;k++){let l=chain[k],target=z.byId.get(l.to);q=Math.min(q,k<chain.length-1?through(target):room(target));for(let i=1;i<l.path.length;i++){let e=edge(l.path[i-1],l.path[i]);counts.set(e,(counts.get(e)??0)+1)}}
 for(let [k,count] of counts)q=Math.min(q,Math.floor((s.rules.edgeFreight-(s.freight[k]??0))/count));return Math.max(0,q)
}
// Every depot from which at least one unit of food could come to this one, by way of any others. Most searches for a chain
// end with nothing, once for each of four sizes of load: where no donor is among these, there is nothing to search for.
const linkedTo=new WeakMap();
function linked(s,z,target){
 let memo=linkedTo.get(s);if(!memo)linkedTo.set(s,memo=new Map());let found=memo.get(target);if(found)return found;
 found=new Set([target]);for(const id of found){const d=z.byId.get(id),trees=new Map();
  for(const a of nearbySites(s,z,d)){if(found.has(a.id)||through(a)<1||!z.friendly(a.owner,d.owner)||!z.clear(a.owner,d.hex)||!z.clear(a.owner,a.hex)||C.distance(a.hex,d.hex)>s.rules.freightRange)continue;
   let t=trees.get(a.owner);if(!t)trees.set(a.owner,t=bfs(s,z,a.owner,d.hex,1));if(a.hex!==d.hex&&t.hops.has(a.hex))found.add(a.id)}}
 memo.set(target,found);return found}
// Find a directed, stocked, legally connected chain. A relay has to exist and have
// enough free storage; every leg gets the source owner's actual permissions.
function findChain(w,target,allowed,quantity,except=null,sourceId=null,urgent=false){
 const s=w.state,z=index(s),dest=z.byId.get(target);if(!dest||dest.capacity<=dest.stock||quantity<=0)return null;
 const donors=new Map();for(let d of s.sites)if(d.id!==target&&allowed.has(d.owner)&&(!sourceId||d.id===sourceId)){
   let q=donorStock(w,z,d,except,urgent);if(q>0)donors.set(d.id,q);
 }
 if(!donors.size)return null;
 const near=linked(s,z,target);if(![...donors.keys()].some(id=>near.has(id)))return null;
 let top=Math.min(quantity,dest.capacity-dest.stock,s.rules.edgeFreight,Math.max(...donors.values())),levels=[top,Math.floor(top/2),Math.floor(top/8),1].filter((n,i,a)=>n>0&&a.indexOf(n)===i);
 // Reverse search only from the destination/reachable relay nodes. Each reverse tree
 // uses the prospective source owner's rights; paths are reversed before commitment.
 // Capacity thresholds prefer wider paths over tiny residual routes.
 for(let min of levels){
  const next=new Map(),steps=new Map([[target,0]]),queue=[target],candidates=[];
  for(let qi=0;qi<queue.length;qi++){let d=z.byId.get(queue[qi]),depth=steps.get(d.id),trees=new Map();
   if(candidates.some(c=>c.quantity>=top)&&depth>=candidates[0].legs)break;
   for(let a of nearbySites(s,z,d)){if(steps.has(a.id)||!z.friendly(a.owner,d.owner)||!z.clear(a.owner,d.hex)||C.distance(a.hex,d.hex)>s.rules.freightRange||!z.clear(a.owner,a.hex))continue;
    if((donors.get(a.id)??0)<min&&through(a)<min)continue;
    let t=trees.get(a.owner);if(!t){t=bfs(s,z,a.owner,d.hex,min);trees.set(a.owner,t)}
    let path=t.path(a.hex);if(!path||path.length<2)continue;path.reverse();
    next.set(a.id,{from:a.id,to:d.id,path,cap:pathCapacity(s,path)});steps.set(a.id,depth+1);
    if(through(a)>=min)queue.push(a.id);
    if((donors.get(a.id)??0)>=min){let chain=[],k=a.id;while(k!==target){let l=next.get(k);if(!l)break;chain.push(l);k=l.to}if(k===target){let q=chainCapacity(s,z,chain,Math.min(donors.get(a.id),quantity));if(q>=min)candidates.push({chain,quantity:q,donor:a.id,except,urgent,legs:chain.length,distance:sum(chain,l=>l.path.length-1)})}}
   }
  }
  if(candidates.length){candidates.sort((a,b)=>b.quantity-a.quantity||a.legs-b.legs||a.distance-b.distance||a.donor.localeCompare(b.donor));return candidates[0]}
 }
 return null
}
const RECUR="Recurring freight ";
function policySent(s,id){
 let memo=policyMemo?.get(s);if(!memo){memo=new Map();const trusted=S().trustedImmutable(s.events);for(let i=s.events.length-1;i>=0;i--){let e=s.events[i];if(trusted&&e.turn<s.turn)break;if(e.kind==="freight"&&e.turn===s.turn&&typeof e.reason==="string"&&e.reason.startsWith(RECUR)){let k=e.reason.slice(RECUR.length);memo.set(k,(memo.get(k)??0)+e.quantity)}}if(policyMemo)policyMemo.set(s,memo)}return memo.get(id)??0
}
function policyStatus(w,p,includeRoute=true){let s=w.state,a=by(s.sites,p.from),b=by(s.sites,p.to),r=includeRoute?route(s,p.from,p.to):null,sent=policySent(s,p.id),available=a?donorStock(w,index(s),a):0,room=b?b.capacity-b.stock:0,remaining=Math.max(0,p.quantity-sent);
 let chain=null;if(a&&b&&available>0&&room>0&&remaining>0){
 if(p.paths){let z=index(s),legs=[],prev=a,valid=true;for(let path of p.paths){let d=z.sites.get(path.at(-1));if(!d||path[0]!==prev.hex||!z.friendly(prev.owner,d.owner)||path.some((h,i)=>!z.pass(prev.owner,z.hex.get(h))||i&&(!z.hex.has(path[i-1])||C.distance(path[i-1],h)!==1||z.blocked.has(edge(path[i-1],h))))){valid=false;break}legs.push({from:prev.id,to:d.id,path,cap:pathCapacity(s,path)});prev=d}
  if(valid&&prev.id===b.id){let q=chainCapacity(s,z,legs,Math.min(available,room,remaining));if(q>0)chain={chain:legs,quantity:q,donor:a.id,legs:legs.length,distance:sum(legs,l=>l.path.length-1)}}
 }else chain=findChain(w,p.to,new Set([a.owner]),Math.min(available,room,remaining),null,a.id)
 }
 return {sent,remaining,route:r,chain,available,room}}
// Share the hex index and route graph across one report, as run() already does: report()
// otherwise rebuilt the 31k-hex index for every policy. Caches are dropped when it returns.
function report(w){return withMemo(()=>reportNow(w))}
function reportNow(w){
 let s=w.state,z=index(s),p=data(w),rows=s.groups.map(g=>{let demand=z.gDem(g),o=opFor(w,g),d=z.sites.get(g.hex),site=d&&z.friendly(g.owner,d.owner)?d:null,need=demand*Math.max(0,s.rules.monthDays-g.marchDays)+g.shortage,days=demand?g.stock/demand:0;return {id:g.id,owner:g.owner,hex:g.hex,operation:o?.name??null,priority:o?priority(w,o.id):0,demand,days:Math.floor(days*10)/10,stock:g.stock,capacity:g.capacity,monthNeed:need,deficit:Math.max(0,need-g.stock),target:Math.min(g.capacity,demand*p.targetDays),site:site?.id??null,localStock:site?.stock??0}})
 const coalitions=C.data(w).coalitions.map(c=>{let fs=new Set(c.factions),gs=rows.filter(g=>fs.has(g.owner)),ds=s.sites.filter(d=>fs.has(d.owner)),prod=sum(ds,d=>d.production),field=sum(gs,g=>g.demand),garrison=sum(ds,d=>z.dDem(d)),monthly=(field+garrison)*s.rules.monthDays;return {name:c.name,production:prod,demand:monthly,margin:prod-monthly,stock:sum(ds,d=>d.stock)+sum(gs,g=>g.stock),field,garrison,extraPersonnel:Math.max(0,Math.floor((prod-monthly)/(s.rules.monthDays*s.rules.personFood))),peopleCapacity:Math.max(0,Math.floor((prod-garrison*s.rules.monthDays)/(s.rules.monthDays*s.rules.personFood))),groups:gs.length}});
 const deployments=C.data(w).operations.filter(o=>requiresInfrastructure(w,o)).map(o=>({id:o.id,name:o.name,...deploymentStatus(w,o)}));
 const networks=(p.networks??[]).map(n=>({...n,missing:[...new Set([...n.lines.flatMap(l=>l.legs.flatMap(a=>[a.from,a.to])),...(n.marchStops??[])])].filter(h=>!z.sites.has(h)).length}));
 const projects=(p.projects??[]).map(j=>({...j,status:!C.data(w).operations.some(o=>o.id===j.operation)?"Operation removed":j.done===j.hexes.length?"Complete":"Building "+j.hexes[j.done]}));const operations=C.data(w).operations.filter(o=>!o.paused).map(o=>{let gs=rows.filter(g=>o.members.some(m=>m.id===g.id)),need=sum(gs,g=>g.demand)*s.rules.monthDays;return {id:o.id,name:o.name,monthlyDemand:need,stock:sum(gs,g=>g.stock),targetStock:sum(gs,g=>g.target),priority:priority(w,o.id),carriedGap:sum(gs,g=>g.deficit),groups:gs.length}});const saturated=Object.entries(s.freight).filter(([,n])=>n>=s.rules.edgeFreight).map(([k])=>k);
 return {rows,coalitions,operations,projects,networks,deployments,policies:p.policies.map(a=>({...a,...policyStatus(w,a)})),depotStock:sum(s.sites,d=>d.stock),monthlyProduction:sum(s.sites,d=>d.production),monthlyDemand:(sum(rows,r=>r.demand)+sum(s.sites,d=>z.dDem(d)))*s.rules.monthDays,armyDeficit:sum(rows,r=>r.deficit),saturated}
}
// Owner-approved construction time (2026-12-20): 40 effective builders build one 100,000-ration
// depot module in about 30 days (Shirley 1996, Inchtuthil barrack block, 1,120 builder-days,
// rounded; a gameplay assumption, not a granary source). More builders build more modules side
// by side, never one module faster. The building formation must stay on the hex; days it spends
// elsewhere do not count. The depot is founded only when the work is done.
const BUILD=Object.freeze({perModule:40,moduleDays:30,module:100000});
function builders(s,g){let n=0;for(const l of S().groupLots(s,g.id))if(["ready","regrouping"].includes(l.status)&&S().cohort(s,l.cohortId)?.domain==="personnel")n+=l.quantity;return n}
function buildDays(people,capacity){const crews=Math.floor(people/BUILD.perModule),modules=Math.ceil(capacity/BUILD.module);return crews?BUILD.moduleDays*Math.ceil(modules/crews):null}
// End of month: every builder still on its site adds the days it stood there this month.
function finishesThisMonth(s,b){const g=by(s.groups,b.group);if(!g||g.hex!==b.hex||b.lastTurn>s.turn)return b.days>=b.need;const from=b.lastTurn===s.turn?b.fromDay:0;return b.days+Math.max(0,s.rules.monthDays-Math.max(from,g.marchDays))>=b.need}
function monthEnd(w){
 const p=w.logistics;if(!p?.building?.length)return w;const s=w.state;
 // A site where no work was done before its builder marched on is forgotten; otherwise a long war fills up with them.
 const building=p.building.filter(b=>b.days>0||b.lastTurn>s.turn||by(s.groups,b.group)?.hex===b.hex).map(b=>{const g=by(s.groups,b.group);if(!g||g.hex!==b.hex||b.lastTurn>s.turn)return b;const from=b.lastTurn===s.turn?b.fromDay:0;return {...b,days:b.days+Math.max(0,s.rules.monthDays-Math.max(from,g.marchDays)),lastTurn:s.turn+1,fromDay:0}});
 let cur={...w,logistics:{...p,building}};
 // Finished work is founded at month end even if no order is still running (e.g. an expedition
 // that has arrived), as long as the builder is still on the site and it can lawfully be built.
 for(const b of building.filter(b=>b.days>=b.need)){const g=by(cur.state.groups,b.group);if(!g||g.hex!==b.hex||cur.state.sites.some(d=>d.hex===b.hex))continue;
  try{let gid="relay-"+b.hex.replace(",","-"),n=1;while(by(cur.state.sites,gid))gid="relay-"+b.hex.replace(",","-")+"-"+n++;
   const v=E.order(cur,{kind:"depot",group:g.id,site:gid,capacity:b.capacity,stock:0,evidence:"Referee-authorized forward relay at physically occupied controlled hex; construction completed on site",reason:"Automated logistics: relay construction completed"});
   cur={...v,logistics:{...cur.logistics,building:cur.logistics.building.filter(x=>x.hex!==b.hex)}}}catch{/* stays pending; the next logistics pass reports why */}}
 return cur;
}
// Raiding parties, their hunters, depot guards and scouts build no depots on their way.
const BAND=/-(raid|post|hunt|scout)-\d+$/;
function ensureRelay(w,g,x,results,issues){
 if(BAND.test(g.id))return w;
 let s=w.state,z=index(s),p=data(w);if(z.sites.has(g.hex)||!p.build||!z.canBuild(g.owner,z.hex.get(g.hex)?.owner)||!z.clear(g.owner,g.hex)||!z.landClear(g.owner,g.hex)||s.engagements.some(e=>e.status==="reserved"&&e.groups.includes(g.id)))return w;
 if(x.remaining<=0){x.stopped=true;return w}
 const job=(p.building??[]).find(b=>b.hex===g.hex);
 if(!p.instantRelays&&(!job||job.days<job.need)){
  if(job){if(job.group===g.id||by(s.groups,job.group)?.hex===g.hex)return w;
   // The original builder left: a formation now on the site takes over the work done so far.
   return {...w,logistics:{...p,building:p.building.map(b=>b.hex===g.hex?{...b,group:g.id,owner:g.owner,lastTurn:Math.max(b.lastTurn,s.turn),fromDay:b.lastTurn>s.turn?b.fromDay:g.marchDays}:b)}};}
  // With train haulage (no flat edge cap) a relay is sized to hold a month for the owner's formations it can
  // feed: on the hex, or off-depot within train range.
  const reach=s.trains?.haulage?Math.floor(s.trains.rangeKm*1000/s.trains.metresPerHex):0,local=sum(s.groups.filter(a=>a.owner===g.owner&&C.distance(a.hex,g.hex)<=reach),a=>z.gDem(a))*s.rules.monthDays,haul=s.trains?.haulage?1e8/Math.max(1,1e8-s.trains.lossPermillePer100km*reach*s.trains.metresPerHex):1,capacity=s.trains?.haulage?Math.max(p.relayCapacity,Math.min(1e8,Math.ceil(local*haul/BUILD.module)*BUILD.module)):p.relayCapacity;
  const people=builders(s,g),need=buildDays(people,capacity);
  if(need===null){issues.push(g.id+": needs at least "+BUILD.perModule+" people to build a relay at "+g.hex);return w}
  results.push("Started building a relay at "+g.hex+": "+Math.ceil(capacity/BUILD.module)+" module(s), "+people.toLocaleString("en-CA")+" builders from "+g.id+", "+need+" days on site");
  return {...w,logistics:{...p,building:[...(p.building??[]),{hex:g.hex,group:g.id,owner:g.owner,capacity,need,days:0,startTurn:s.turn,lastTurn:s.turn,fromDay:g.marchDays}]}};
 }
 let gid="relay-"+g.hex.replace(",","-"),n=1;while(by(s.sites,gid))gid="relay-"+g.hex.replace(",","-")+"-"+n++;
 if(job)w={...w,logistics:{...p,building:p.building.filter(b=>b.hex!==g.hex)}};
 let v=E.order(w,{kind:"depot",group:g.id,site:gid,capacity:p.relayCapacity,stock:0,evidence:"Referee-authorized forward relay at physically occupied controlled hex",reason:"Automated logistics: establish forward depot"});
 x.remaining--;results.push("Established "+gid+" at "+g.hex+" ("+p.relayCapacity+" storage; no food created)");return v
}
function connector(w,g,allowed){
 const s=w.state,{z,links,tree}=graph(w),reachable=new Map(),q=[];
 for(let d of s.sites)if(allowed.has(d.owner)){let stock=donorStock(w,z,d,g.id);if(stock>0){reachable.set(d.id,stock);q.push(d.id)}}
 for(let i=0;i<q.length;i++){const id=q[i];for(let l of links(id)){let room=z.byId.get(l.to).capacity-z.byId.get(l.to).stock,budget=Math.min(reachable.get(id),l.cap,room);if(budget>(reachable.get(l.to)??0)){reachable.set(l.to,budget);q.push(l.to)}}}
 return hex=>{let cap=new Map(),owner=z.hex.get(hex)?.owner;if(!owner||!z.friendly(g.owner,owner))return null;
  for(let [id,budget] of reachable){let t=tree(id),a=z.byId.get(id);if(!t?.hops.has(hex)||!t.hops.get(hex)||!z.friendly(a.owner,owner))continue;let path=t.path(hex),k=edge(path.at(-2),hex),v=Math.min(budget,pathCapacity(s,path));cap.set(k,Math.max(cap.get(k)??0,v))}
  let capacity=sum([...cap.values()],n=>n);return capacity>0?{capacity}:null
 }
}
function connected(w,g,hex,allowed){return connector(w,g,allowed)(hex)}
// What each leg of a chain carries: the trains eat part of the cargo, and a leg forwards what reached it.
function legLoads(s,chain,quantity){const T=s.trains,loads=[];let q=quantity;for(const l of chain){loads.push(q);if(T?.haulage)q-=Math.floor(q*T.lossPermillePer100km*(l.path.length-1)*T.metresPerHex/1e8)}return {loads,arrives:q}}
// How much to send so that the quantity wanted arrives. Sending only the quantity wanted leaves a gap after every trip,
// and closing it takes dozens of ever smaller shipments. Limited by the donor, the storage on the way and the roads.
function sendFor(w,plan,wanted){
 const s=w.state;if(!s.trains?.haulage)return plan.quantity;const z=index(s),stock=donorStock(w,z,z.byId.get(plan.donor),plan.except,plan.urgent);
 const fits=q=>{const {loads,arrives}=legLoads(s,plan.chain,q),used=new Map();return plan.chain.every((l,i)=>{const d=z.byId.get(l.to);if(i<plan.chain.length-1?loads[i+1]>through(d):arrives>room(d))return false;
  for(let j=1;j<l.path.length;j++){const k=edge(l.path[j-1],l.path[j]),n=(used.get(k)??0)+loads[i];if(n>s.rules.edgeFreight-(s.freight[k]??0))return false;used.set(k,n)}return true})};
 let low=plan.quantity,high=Math.max(low,stock);
 while(low<high){const q=low+Math.ceil((high-low)/2);if(legLoads(s,plan.chain,q-1).arrives<wanted&&fits(q))low=q;else high=q-1}
 return low;
}
function ship(w,chain,quantity,x,results,policy=null){
 if(chain.length>x.remaining){x.stopped=true;return w}
 const qs=legLoads(w.state,chain,quantity).loads;
 if(qs.some(n=>n<=0))return w;
 // Orders run one after another. Where a depot on the way has no space for the cargo, its onward leg goes first.
 const z=index(w.state),turn=[0];for(let i=1,at=0;i<chain.length;i++){at=room(z.byId.get(chain[i].from))<qs[i]?at:turn.length;turn.splice(at,0,i)}
 let next=E.resourceBatch(w,turn.map(i=>({kind:"freight",from:chain[i].from,to:chain[i].to,path:chain[i].path,quantity:qs[i],reason:policy?(i===chain.length-1?RECUR+policy:"Recurring relay "+policy):"Automated logistics: supply relay shipment"})));
 x.remaining-=chain.length;chain.forEach((l,i)=>results.push("Freight "+qs[i]+" · "+l.from+" → "+l.to+" ("+(l.path.length-1)+" hexes)"));return next
}
// Mobilise only exact referee-approved batches, with the entire 60-day
// allocation physically present after protecting existing ration commitments.
function recruitReady(w,o,id){const s=w.state,z=index(s),d=z.byId.get(id);if(!d||d.owner!==o.members.find(m=>m.id===id)?.owner||s.turn<(s.genesis.releaseTurn?.[d.owner]??0)||!z.clear(d.owner,d.hex)||d.owner!==z.hex.get(d.hex)?.owner)return false;const q=C.mobilization(s,o,d);return q.cap===q.requested&&d.stock>=q.requested*q.days+reserve(w,z,d)&&!sharedRisk(w,d.owner).length;}
function prepareRecruitment(w,only,x,results,issues){
 let cur=w;for(const o of C.data(w).operations.filter(o=>!o.paused&&o.deployment&&(!only||o.id===only)))for(const m of o.members){
  if(o.completed.some(c=>c.id===m.id)||x.stopped)continue;let s=cur.state,z=index(s),d=z.byId.get(m.id);if(!d||d.owner!==m.owner)continue;
  const q=C.mobilization(s,o,d),food=q.requested*q.days,tag=o.name+" - "+d.id+": ";
  if(C.reserveCapacity(s,d)<q.requested){issues.push(tag+"Muster blocked: authorised recruits are no longer available.");continue;}
  if(s.turn<(s.genesis.releaseTurn?.[d.owner]??0)){issues.push(tag+"Waiting for faction release turn "+s.genesis.releaseTurn[d.owner]);continue;}
  if(food>d.capacity){issues.push(tag+"Muster blocked: "+food+" food required exceeds physical storage "+d.capacity+"; reduce batch.");continue;}
  if(sharedRisk(cur,d.owner).length){issues.push(tag+"Muster waits until existing ration commitments are covered.");continue;}
  let allowed=members(cur,{owner:d.owner},o),potential=s.sites.filter(a=>a.id!==d.id&&allowed.has(a.owner)&&z.friendly(a.owner,d.owner)&&(a.production>0||donorStock(cur,z,a)>0));
  if(d.stock<food+reserve(cur,z,d)&&d.production===0&&!potential.length){issues.push(tag+"Muster blocked: no permitted food source; local production is zero, stock "+d.stock+", requires "+food+" plus protected reserves.");continue;}
  for(let i=0;i<24&&!recruitReady(cur,o,d.id);i++){
   s=cur.state;z=index(s);d=z.byId.get(m.id);let need=food+reserve(cur,z,d)-d.stock;if(need<=0||x.remaining<=0)break;
   const plan=findChain(cur,d.id,allowed,need);if(plan){try{const next=ship(cur,plan.chain,sendFor(cur,plan,need),x,results);if(next===cur)break;cur=next;continue}catch(e){issues.push(tag+e.message);break;}}
   // Existing production can accumulate in the depot at the next paid month.
   // Where a donor exists but relays are missing, use a real available builder
   // belonging to an expressly selected faction; never claim a neutral army.
   const batch="muster-"+o.id+"-"+d.id,waiting=(data(cur).projects??[]).some(j=>j.batch===batch&&j.done<j.hexes.length);
   if(!waiting&&data(cur).build&&d.production===0){const selectedOwners=new Set(o.members.map(m=>m.owner));const builders=s.groups.filter(g=>selectedOwners.has(g.owner)&&!opFor(cur,g)&&!s.engagements.some(e=>e.status==="reserved"&&e.groups.includes(g.id)));
    if(builders.length)for(const a of potential.sort((a,b)=>C.distance(a.hex,d.hex)-C.distance(b.hex,d.hex)).slice(0,3)){const line=planLine(cur,a.id,d.id),g=builders.find(g=>line.missing?.length&&line.missing.every(h=>h.builders.includes(g.id)));if(line.issue||!g)continue;try{cur=scheduleRelays(cur,line.missing.map(h=>h.hex),g.id,batch);results.push(tag+"Scheduled lawful construction for the muster supply corridor.");}catch(e){issues.push(tag+e.message)}break;}
   }
   issues.push(tag+"Waiting for "+need+" additional food; local production, legal freight and available relay construction only.");break;
  }
 }
 return cur;
}
function smallShipment(s,to,day){
 for(let i=s.events.length-1;i>=0;i--){const e=s.events[i];if(e.kind==="end-month")return false;if(e.kind==="freight"&&e.to===to&&e.quantity<day)return true}
 return false
}
function service(w,o,id,x,results,issues,minimum=false,goalOverride=null,urgent=false){
 const p=data(w);if(!p.enabled||o?.autoLoad===false)return w;let cur=w,g=by(cur.state.groups,id);if(!g)return cur;
 let s=cur.state,z=index(s);if(!z.clear(g.owner,g.hex)||S().contacts(s).some(c=>c.hex===g.hex)||s.engagements.some(e=>e.status==="reserved"&&e.groups.includes(id)))return cur;
 let demand=z.gDem(g);if(!demand)return cur;let berth=(p.networks??[]).find(n=>n.operation===o?.id&&n.assignments?.some(a=>a.id===g.id&&a.hex===g.hex)),goal=Math.min(g.capacity,goalOverride??demand*(minimum||berth?Math.max(0,s.rules.monthDays-g.marchDays):p.targetDays)),allowed=members(cur,g,o);
 let depot=z.sites.get(g.hex);
 if(!depot&&o&&p.build&&z.canBuild(g.owner,z.hex.get(g.hex)?.owner)){try{cur=ensureRelay(cur,g,x,results,issues);s=cur.state;z=index(s);depot=z.sites.get(g.hex)}catch(e){issues.push(id+": relay construction failed: "+e.message)}}
 if(g.stock>=goal)return cur;
 if((!depot||!z.friendly(g.owner,depot.owner))&&s.trains?.rangeKm)return trainRefill(cur,g,Math.max(goal,demand*p.targetDays)-g.stock,x,results,issues);
 if(!depot||!z.friendly(g.owner,depot.owner)){if(g.stock<demand*Math.max(0,s.rules.monthDays-g.marchDays))issues.push(id+": no eligible co-located supply depot");return cur}
 let rounds=0;while(rounds++<24){
  s=cur.state;z=index(s);g=by(s.groups,id);depot=z.byId.get(depot.id);let need=goal-g.stock;if(need<=0)break;if(x.remaining<=0){x.stopped=true;break}
  // Garrison and other groups keep the configured reserve; requesting unit can
  // draw remaining stock from an actual permitted site.
  let av=Math.max(0,depot.stock-Math.max(S().garrisonFood(s,depot,g),localReserve(cur,z,depot,id,minimum,urgent))),load=Math.min(need,av,g.capacity-g.stock);
  if(load>0){try{cur=E.order(cur,{kind:"load",group:id,site:depot.id,quantity:load,reason:"Automated logistics: provision army"});x.remaining--;results.push("Loaded "+load+" · "+id+" @ "+depot.id);continue}catch(e){issues.push(id+": "+e.message);break}}
  let room=depot.capacity-depot.stock,q=Math.min(need+Math.max(0,localReserve(cur,z,depot,id,minimum,urgent)-depot.stock),room),plan=findChain(cur,depot.id,allowed,q,id);if(!plan&&urgent)plan=findChain(cur,depot.id,allowed,q,id,null,true);
  // Nothing can be shipped into the depot here: the supply trains bring food from further off, as they do for an army
  // that has no depot at all.
  if(!plan&&s.trains?.rangeKm){const v=trainRefill(cur,g,Math.max(goal,minimum?0:demand*p.targetDays)-g.stock,x,results,issues);if(v!==cur){cur=v;break}}
  if(!plan){issues.push(id+": cannot "+(minimum?"cover remaining monthly rations":"fill reserve")+"; no stocked permitted relay chain / free storage / edge capacity to "+depot.id+" (needs "+need+")");break}
  // Where only less than a day's food can get through, one shipment a month is sent. Repeating it hundreds of times
  // would only use up the month's orders and stop the campaign. The journal says what was sent, whichever pass sent it.
  const send=sendFor(cur,plan,q);
  if(legLoads(s,plan.chain,send).arrives<Math.min(need,demand)&&smallShipment(s,depot.id,demand)){issues.push(id+": only small shipments get through to "+depot.id+" this month (needs "+need+")");break}
  try{let next=ship(cur,plan.chain,send,x,results);if(next===cur)break;cur=next}catch(e){issues.push(id+": freight chain held: "+e.message);break}
 }
 // Another pass is worth stopping for only while the army lacks food for the rest of the month.
 if(rounds>24&&by(cur.state.groups,id).stock<demand*Math.max(0,s.rules.monthDays-g.marchDays)){issues.push(id+": shipment pass limit reached; preview again this month");x.stopped=true}
 return cur
}
// Supply trains refill the carried reserve (owner 2026-12-21) from depots in train range, but never so far that
// a month-end ration the depots already owe would go short: the refill shrinks until the forecast deficit stays put.
// Raiders and scouts fill their packs only at a depot.
function trainRefill(w,g,want,x,results,issues){
 const s=w.state;want=Math.min(want,g.capacity-g.stock);if(want<=0||g.light||S().contacts(s).some(c=>c.hex===g.hex))return w;if(x.remaining<=0){x.stopped=true;return w}
 const left=new Map(s.sites.map(d=>[d.id,d.stock]));let q=S().trainDraw(s,g,want,id=>left.get(id)??0,(id,n)=>left.set(id,left.get(id)-n)).got;if(q<=0)return w;
 const gap=v=>sum(projectedRisk(v),a=>a.gap),before=gap(w);
 for(let k=0;k<6&&q>0;k++){let v;try{v=E.order(w,{kind:"train-load",group:g.id,quantity:q,reason:"Automated logistics: supply trains refill carried rations"})}catch(e){issues.push(g.id+": "+e.message);return w}
  if(gap(v)<=before){x.remaining--;results.push("Trains refilled "+q.toLocaleString("en-CA")+" · "+g.id);return v}q=Math.floor(q/2)}
 return w;
}
// Carried rations cover the whole remaining march, idle days at month ends included, and the rest
// of the arrival month (P08 finite-march rule), or just the way there for an army that builds a depot at its end.
function finiteCarry(s,g,p,thereOnly=false){
 const cap=Math.min(s.rules.monthDays,s.rules.movement-g.spent+g.marchDays),md=s.rules.monthDays;let used=g.marchDays,t=0;
 for(let i=1;i<p.path.length;i++){const c=p.tree.cost(p.path[i-1],p.path[i]);if(c==null)return false;if(used+c>cap){t+=md-used;used=0}t+=c;used+=c}
 return g.stock>=S().demand(s,g)*(thereOnly?t:t+md-used);
}
function adjust(w,o,g,p,x){
 if(BAND.test(g.id))return p;
 if(o.infrastructureReady)return infrastructureLeg(w,o,g,p,x);if(o.constructionProject)return constructionLeg(w,o,g,p,x);
 const cfg=data(w);if(!cfg.enabled||!cfg.build||o.autoLoad===false||!p.path||!p.tree||p.arrived||p.retreat||p.contact||p.problem&&!p.problem.startsWith("Supply gap"))return p;
 // A supply-train hop already found a fed hex within carried food; relay berths are not needed.
 if((p.trainHop||p.hungry)&&!p.problem)return p;
 // A final, explicitly hostile attack is not a friendly freight berth.
 // Permit the already-validated march only when the whole remaining month's
 // ration is physically carried; never count enemy stock or build in contact.
 // Earlier legs still use the regular relay planner and every march still
 // goes through EVS.order. This also allows the automatic battle handoff.
 if(x.stopOnContact&&o.kind==="attack"&&o.radius===0&&!p.problem&&p.segment?.at(-1)===p.target&&g.stock>=S().demand(w.state,g)*Math.max(0,w.state.rules.monthDays-g.marchDays))return p;

 // P08: a finite march (no promise of indefinite provisioning at the destination) may make its
 // final leg on carried rations when they cover the march and the rest of this month. Holding
 // short of the goal would eat the same rations without reaching it. The same goes for an army on its way to build a
 // depot: nothing can feed it there before it has built one.
 if((o.finiteMarch||o.base)&&!p.problem&&p.path?.length>1&&p.path.at(-1)===o.target?.id&&finiteCarry(w.state,g,p,!!o.base))return p;
 const s=w.state,z=index(s),demand=z.gDem(g),allowed=members(w,g,o),limit=Math.min(s.rules.movement-g.spent,s.rules.monthDays-g.marchDays,Math.floor(g.stock/demand));
 if(!demand||x.remaining<=0||limit<=0)return p;
 const connect=connector(w,g,allowed),startDist=C.distance(g.hex,p.stage),q0=z.hex.get(g.hex),max=Math.floor(limit/Math.min(...Object.values(s.rules.terrainCost).filter(n=>n>0),s.rules.roadCost));
 let options=[];
 // Consider laterally separated relay berths rather than driving every detachment
 // down the same shortest path. Candidate path is still a normal legal march.
 for(let dq=-max;dq<=max;dq++)for(let dr=Math.max(-max,-dq-max);dr<=Math.min(max,-dq+max);dr++){
  let h=z.hex.get((q0.q+dq)+","+(q0.r+dr));if(!h||h.id===g.hex)continue;
  let cost=p.tree.ds.get(h.id),remaining=C.distance(h.id,p.stage);if(!cost||cost>limit||remaining>=startDist||p.z.contacts.has(h.id)||p.z.sieges.has(h.id)||!z.clear(g.owner,h.id))continue;
  let d=z.sites.get(h.id),eligible=d?z.friendly(g.owner,d.owner):z.canBuild(g.owner,h.owner)&&z.landClear(g.owner,h.id);if(!eligible)continue;
  const others=sum((z.groupsAt.get(h.id)??[]).filter(a=>a.id!==g.id),a=>z.gDem(a)*s.rules.monthDays),berth=others?Math.ceil(others/s.rules.edgeFreight):0;
  let path=p.tree.path(h.id);if(!path||path.length<2)continue;
  // The network can use each edge only once up to its remaining shared capacity.
  let local=d?S().spareFood(s,d,g):0;
  let progress=startDist-remaining,score=(h.id===p.stage?10000:0)+progress*12+cost-berth*28+(d?3:0);
  options.push({h:h.id,path:path.slice(1),cost,score,remaining,local,production:d?.production??0});
 }
 options.sort((a,b)=>b.score-a.score||a.remaining-b.remaining||a.h.localeCompare(b.h));let monthly=demand*s.rules.monthDays,remainingStock=Math.max(0,g.stock-demand*(s.rules.monthDays-g.marchDays));// A berth on enemy land (forward depots) has no depot network yet: count what supply trains could bring there.
 const T=s.trains,trainCover=h=>T?.rangeKm&&s.forwardDepots&&z.hex.get(h)?.owner!==g.owner&&z.canBuild(g.owner,z.hex.get(h)?.owner)?sum(S().trainSources(s,{...g,hex:h}),x=>(z.byId.get(x.site)?.stock??0)*Math.max(0,1e8-T.lossPermillePer100km*x.hexes*T.metresPerHex)/1e8):0;
 let best=options.find(a=>{let inbound=connect(a.h)?.capacity??trainCover(a.h);return a.local+a.production+inbound>=Math.min(monthly,Math.max(demand,monthly-remainingStock))});
 // An attack with nowhere to be fed on the way, as on an ally's land where it may not build, goes on when the army
 // carries food for the whole march and the rest of the month it arrives in. So does an army falling back; one sent to a
 // place that can feed it (hungry) needs only enough for the way.
 if(!best&&["attack","withdraw"].includes(o.kind)&&!p.problem&&p.path?.length>1&&finiteCarry(s,g,p,o.kind==="withdraw"&&!!o.hungry))return p;
 if(!best)return {...p,problem:"No forward relay berth with projected ration coverage; hold at current location and reinforce supply capacity."};return {...p,problem:null,segment:best.path,spent:best.cost,waypoint:best.h,relay:true}
}
function stageOperation(w,o,id,x,issues){
 let job=data(w).projects?.find(j=>j.operation===o.id&&j.group===id);if(job){let g=by(w.state.groups,id);return {...o,target:{type:"hex",id:job.hexes[job.done]??g.hex},radius:0,constructionProject:true}}
 if(requiresInfrastructure(w,o)){let readiness=x.deployments?.get(o.id)??deploymentStatus(w,o);if(!readiness.ready)return {...o,deploymentHold:readiness.reason};let target=readiness.assignments.find(a=>a.id===id)?.hex;if(!target)return {...o,deploymentHold:readiness.holds?.find(a=>a.id===id)?.reason??"No commissioned berth for this army"};return {...o,kind:"assemble",target:{type:"hex",id:target},radius:0,infrastructureReady:true,networkDepots:readiness.routes.find(a=>a.id===id)?.stops??[]}}
 if(!o.radius||o.target.type!=="hex"||o.kind==="withdraw"||o.kind==="mobilize"||o.kind==="reinforce")return o;
 const s=w.state,g=by(s.groups,id),z=index(s),access=O.accessDiagnostic(s,g.owner),cfg=data(w),demand=z.gDem(g)*s.rules.monthDays,centre=o.target.id,allowed=members(w,g,o),connect=connector(w,g,allowed);
 const occupied=new Map();for(let a of s.groups)if(a.id!==id){let h=x.claims.get(a.id)??a.hex;occupied.set(h,(occupied.get(h)??0)+z.gDem(a)*s.rules.monthDays)}
 const coal=C.data(w).coalitions.find(c=>c.factions.includes(g.owner)),opposite=new Set(C.data(w).coalitions.filter(c=>coal&&c.id!==coal.id).flatMap(c=>c.factions));
 let candidates=[],projected=sum(o.members,m=>{let a=by(s.groups,m.id);return a?z.gDem(a)*s.rules.monthDays:0}),existingThroughput=0;
 for(let d of s.sites)if(C.distance(d.hex,centre)<=o.radius&&z.friendly(g.owner,d.owner))existingThroughput+=d.production+6*s.rules.edgeFreight;
 const [cq,cr]=centre.split(",").map(Number);let local=[];for(let dq=-o.radius;dq<=o.radius;dq++)for(let dr=Math.max(-o.radius,-dq-o.radius);dr<=Math.min(o.radius,-dq+o.radius);dr++){let h=z.hex.get((cq+dq)+","+(cr+dr));if(h)local.push(h)}
 for(let h of local){
  if(C.distance(h.id,centre)>o.radius||access.imp(h)||access.denied(h)||access.contacts.has(h.id)||access.sieges.has(h.id)||z.relation(g.owner,h.owner)==="hostile")continue;
  if(opposite.has(h.owner)||s.groups.some(a=>a.id!==id&&opposite.has(a.owner)&&(x.claims.get(a.id)??a.hex)===h.id))continue;
  let d=z.sites.get(h.id),existing=d&&z.friendly(g.owner,d.owner),build=!d&&cfg.build&&z.canBuild(g.owner,h.owner)&&z.clear(g.owner,h.id)&&z.landClear(g.owner,h.id);if(!existing&&!build)continue;
  let edges=0;for(let [dq,dr] of dirs){let n=z.hex.get((h.q+dq)+","+(h.r+dr));if(n&&n.owner!==null&&s.rules.terrainCost[n.terrain]!=null&&!z.blocked.has(edge(h.id,n.id))&&z.friendly(n.owner,h.owner)&&z.clear(n.owner,n.id)&&z.clear(n.owner,h.id))edges++}
  let max=(d?.production??0)+edges*s.rules.edgeFreight,room=max-(occupied.get(h.id)??0);if(room<demand)continue;
  let inbound=connect(h.id),stocked=existing&&d.stock>=Math.min(g.capacity,demand),local=existing&&d.production>=demand;
  // A connected/producing depot is preferable to a speculative future one.
  let rank=(inbound||stocked||local?0:1)+(existing?0:2);
  if(build&&inbound&&projected>existingThroughput)rank=-1;
  // Once supplied, preserve a safe staging berth instead of churning already deployed formations.
  if(h.id===g.hex&&existing&&room>=demand&&(inbound||local))rank=-2;
  else if(occupied.get(h.id)>0)rank+=4;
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
 for(let o of C.data(w).operations.filter(o=>!o.paused&&o.radius>0&&o.kind!=="mobilize"&&(!only||o.id===only)&&!(data(w).networks??[]).some(n=>n.operation===o.id))){
  for(let m of o.members){let s=cur.state,g=by(s.groups,m.id);if(!g||g.owner!==m.owner)continue;let demand=S().demand(s,g),max=Math.floor((cfg.stageEdges??6)*s.rules.edgeFreight/(s.rules.monthDays*s.rules.personFood));if(demand*s.rules.monthDays<=(cfg.stageEdges??6)*s.rules.edgeFreight)continue;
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
function planLine(w,from,to){return withMemo(()=>planLineNow(w,from,to))}
function planLineNow(w,from,to){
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
  if(chosen===-1){const free=new Set(s.groups.filter(g=>!opFor(w,g)&&!s.engagements.some(e=>e.status==="reserved"&&e.groups.includes(g.id))).map(g=>g.owner));for(let pass=0;pass<3&&chosen===-1;pass++)for(let j=last;j>i;j--){let b=z.hex.get(whole[j]).owner;if(t.hops.has(whole[j])&&b&&z.friendly(owner,b)&&(pass===0?b===owner&&free.has(b):pass===1?[...free].some(f=>z.canBuild(f,b)):true)){chosen=j;break}}}
  if(chosen===-1)return {from,to,path:whole,legs,missing,issue:"Directional rights break the surveyed line after "+whole[i]+"; source owner "+owner+" needs access."};
  let hex=whole[chosen],d=z.sites.get(hex),nextOwner=d?.owner??z.hex.get(hex).owner,p=t.path(hex);
  legs.push({from:whole[i],to:hex,owner,recipient:nextOwner,path:p,edges:p.length-1});if(!d)missing.push({hex,owner:nextOwner,builders:s.groups.filter(g=>z.canBuild(g.owner,nextOwner)&&!opFor(w,g)&&!s.engagements.some(e=>e.status==="reserved"&&e.groups.includes(g.id))).map(g=>g.id)});i=chosen;owner=nextOwner
 }
 return {from,to,path:legs.flatMap((l,i)=>i?l.path.slice(1):l.path),legs,missing,issue:null}
}
// Read-only alternate-corridor search. Relay endpoints must be existing depots or
// physically buildable by a real eligible unassigned army. Each leg uses the
// prospective host depot owner's directional rights, not the original donor's.
function planParallel(w,from,to,count=2,builderIds=null){return withMemo(()=>planParallelNow(w,from,to,count,builderIds))}
function planParallelNow(w,from,to,count=2,builderIds=null){
 const s=w.state,z0=index(s),a=z0.byId.get(from),b=z0.byId.get(to)??(z0.hex.has(to)?{id:to,hex:to,owner:z0.hex.get(to).owner}:null);ok(a&&b&&a.hex!==b.hex&&nat(count)&&count>=1&&count<=6,"Select two depots and 1–6 independent lines");
 const free=s.groups.filter(g=>(!builderIds||builderIds.includes(g.id))&&!opFor(w,g)&&!s.engagements.some(e=>e.status==="reserved"&&e.groups.includes(g.id)));
 const eligible=h=>h&&h.owner!=null&&(z0.sites.has(h.id)||free.some(g=>z0.canBuild(g.owner,h.owner)&&z0.clear(g.owner,h.id)));
 let used=new Set(),lines=[];
 for(let k=0;k<count;k++){
  const z={...z0,blocked:new Set([...z0.blocked,...used])},queue=[{id:a.hex,n:0,rank:C.distance(a.hex,b.hex)/s.rules.freightRange}],best=new Map([[a.hex,0]]),prev=new Map(),closed=new Set();let found=false,visited=0;
  while(queue.length&&visited<4500){
   queue.sort((x,y)=>y.rank-x.rank||C.distance(y.id,b.hex)-C.distance(x.id,b.hex)||x.id.localeCompare(y.id));let q=queue.pop();if(closed.has(q.id))continue;closed.add(q.id);visited++;if(q.id===b.hex){found=true;break}
   let owner=z.sites.get(q.id)?.owner??z.hex.get(q.id).owner,t=bfs(s,z,owner,q.id,1,s.rules.freightRange,true);
   for(let [h,dist] of t.hops){if(!dist||closed.has(h)||!eligible(z.hex.get(h)))continue;let d=z.sites.get(h),n=q.n+1;if(!z.friendly(owner,d?.owner??z.hex.get(h).owner)||n>=(best.get(h)??Infinity))continue;
    best.set(h,n);prev.set(h,{from:q.id,to:h,owner,recipient:d?.owner??z.hex.get(h).owner,path:t.path(h),edges:dist});queue.push({id:h,n,rank:n+C.distance(h,b.hex)/s.rules.freightRange+(d?0:0.03)})
   }
  }
  if(!found)break;let legs=[],h=b.hex;while(h!==a.hex){let l=prev.get(h);if(!l)throw Error("Broken corridor predecessor");legs.unshift(l);h=l.from}
  const path=legs.flatMap((l,i)=>i?l.path.slice(1):l.path),missing=legs.filter(l=>!z.sites.has(l.to)).map(l=>({hex:l.to,owner:l.recipient,builders:free.filter(g=>z.canBuild(g.owner,l.recipient)).map(g=>g.id)}));
  for(let j=1;j<path.length;j++)used.add(edge(path[j-1],path[j]));lines.push({from,to,path,legs,missing,issue:null})
 }
 return {from,to,count,builderIds,lines,nominalCapacity:lines.length*s.rules.edgeFreight,issue:lines.length<count?"Only "+lines.length+" independent buildable route(s) found; missing legal rights, builders, geography, or search limit.":null}
}
// Multisource capacity survey: net undirected hex-edge flow is bounded by the
// canonical freight cap. Source budgets are real monthly production, and
// prospective relay endpoints must be physically buildable under current grants.
function planNetwork(w,options){return withMemo(()=>planNetworkNow(w,options))}
function planNetworkNow(w,{sources,targets,builderIds=null,excludedOwners=[],reservedEdges={},marchBudget=null}){
 const s=w.state,z=index(s),free=s.groups.filter(g=>(!builderIds||builderIds.includes(g.id))&&!opFor(w,g)&&!s.engagements.some(e=>e.status==="reserved"&&e.groups.includes(g.id))),excluded=new Set(excludedOwners);
 ok(Array.isArray(sources)&&sources.length&&Array.isArray(targets)&&targets.length&&uniq(sources.map(x=>x.id))&&uniq(targets.map(x=>x.hex)),"Select unique producing depots and staging hexes");
 const allow=h=>h&&h.owner!=null&&!excluded.has(h.owner)&&s.rules.terrainCost[h.terrain]!=null&&z.clear(h.owner,h.id),terminal=h=>allow(h)&&(z.sites.has(h.id)||free.some(g=>z.canBuild(g.owner,h.owner)&&z.clear(g.owner,h.id)));
 const roads=new Set(s.roads.map(a=>edge(...a)));ok(marchBudget===null||nat(marchBudget)&&marchBudget>0,"Invalid marching-interval budget");
 const hs=[...z.hex.values()].filter(allow),ix=new Map(hs.map((h,i)=>[h.id,i])),N=hs.length,A=N,B=N+1,adj=Array.from({length:N+2},()=>[]),orig=[];
 function add(a,b,c,label){let f={to:b,rev:adj[b].length,cap:c,initial:c,label},r={to:a,rev:adj[a].length,cap:0,initial:0};adj[a].push(f);adj[b].push(r);orig.push({a,b,f})}
 for(let [i,h] of hs.entries())for(let [dq,dr] of dirs){let k=(h.q+dq)+","+(h.r+dr),j=ix.get(k);if(j===undefined||z.blocked.has(edge(h.id,k))||!z.friendly(h.owner,hs[j].owner)||!z.clear(h.owner,k))continue;let cap=s.rules.edgeFreight-(reservedEdges[edge(h.id,k)]??0);ok(nat(cap),"Invalid prior edge reservation");if(cap)add(i,j,cap,"edge")}
 for(let d of sources){let site=z.byId.get(d.id);ok(site&&nat(d.quantity)&&d.quantity>0&&d.quantity<=site.production&&ix.has(site.hex),"Source budget must be reachable existing monthly production");add(A,ix.get(site.hex),d.quantity,d.id)}
 for(let t of targets){ok(nat(t.quantity)&&t.quantity>0&&ix.has(t.hex)&&terminal(z.hex.get(t.hex)),"Staging target requires legal buildable hex and positive demand");add(ix.get(t.hex),B,t.quantity,t.hex)}
 let routed=0;while(true){let prev=new Int32Array(N+2).fill(-1),pe=new Int32Array(N+2),queue=[A];prev[A]=A;for(let q=0;q<queue.length&&prev[B]<0;q++){let a=queue[q];for(let [k,e] of adj[a].entries()){if(e.cap>0&&prev[e.to]<0){prev[e.to]=a;pe[e.to]=k;queue.push(e.to);if(e.to===B)break}}}if(prev[B]<0)break;let n=Infinity;for(let v=B;v!==A;v=prev[v])n=Math.min(n,adj[prev[v]][pe[v]].cap);for(let v=B;v!==A;v=prev[v]){let e=adj[prev[v]][pe[v]];e.cap-=n;adj[v][e.rev].cap+=n}routed+=n}
 // Cancel simultaneous opposite flows on one shared physical edge before
 // decomposing. No residual direction receives a separate capacity entitlement.
 const flows=Array.from({length:N+2},()=>new Map()),sourceLabels=new Map();
 for(let {a,b,f} of orig){let n=f.initial-f.cap;if(n>0){flows[a].set(b,(flows[a].get(b)??0)+n);if(a===A)sourceLabels.set(b,f.label)}}
 for(let a=0;a<N;a++)for(let [b,n] of flows[a])if(b<N&&a<b){let back=flows[b].get(a)??0,m=Math.min(n,back);if(m){flows[a].set(b,n-m);flows[b].set(a,back-m)}}
 let lines=[],delivered=0;while(true){let prev=new Int32Array(N+2).fill(-1),queue=[A];prev[A]=A;for(let i=0;i<queue.length&&prev[B]<0;i++){let a=queue[i];for(let [b,n] of flows[a])if(n>0&&prev[b]<0){prev[b]=a;queue.push(b);if(b===B)break}}if(prev[B]<0)break;let ids=[B],q=Infinity;while(ids[0]!==A){let p=prev[ids[0]];q=Math.min(q,flows[p].get(ids[0]));ids.unshift(p)}for(let j=1;j<ids.length;j++)flows[ids[j-1]].set(ids[j],flows[ids[j-1]].get(ids[j])-q);
  let path=ids.slice(1,-1).map(j=>hs[j].id),legs=[],missing=[],start=0;while(start<path.length-1){let origin=path[start],owner=z.sites.get(origin)?.owner??z.hex.get(origin).owner,end=start,mp=0;
   for(let k=start+1;k<path.length&&k-start<=s.rules.freightRange;k++){let cost=(roads.has(edge(path[k-1],path[k]))?s.rules.roadCost:s.rules.terrainCost[z.hex.get(path[k]).terrain])+S().ferry(s,path[k-1],path[k]);if(!z.pass(owner,z.hex.get(path[k]))||marchBudget!==null&&mp+cost>marchBudget)break;mp+=cost;if(terminal(z.hex.get(path[k])))end=k;if(z.sites.has(path[k]))break}
   ok(end>start,"Flow lacks a legal existing or authorized buildable relay endpoint within range");let hex=path[end],recipient=z.hex.get(hex).owner;legs.push({from:origin,to:hex,owner,recipient,path:path.slice(start,end+1),edges:end-start});if(!z.sites.has(hex))missing.push({hex,owner:recipient,builders:free.filter(g=>z.canBuild(g.owner,recipient)).map(g=>g.id)});start=end
  }lines.push({from:sourceLabels.get(ids[1]),to:path.at(-1),path,legs,missing,quantity:q});delivered+=q;
 }
 let demand=sum(targets,t=>t.quantity);return {sources,targets,builderIds,excludedOwners,reservedEdges,lines,nominalCapacity:delivered,routed,demand,issue:delivered<demand?"Capacity survey short by "+(demand-delivered)+" food/month; additional legal sources or wider staging required.":null}
}

function surveyMarchStops(w,o,assignments,free,lines){
 const s=w.state,z=index(s),roads=new Set(s.roads.map(a=>edge(...a))),planned=new Set(lines.flatMap(l=>l.legs.map(a=>a.to))),stops=new Set(),routes=[],issues=[];
 for(let m of assignments){let g=by(s.groups,m.id);if(!g||g.hex===m.hex)continue;let target={...o,kind:"assemble",target:{type:"hex",id:m.hex},radius:0},p=C.plan(s,g,target),path=p.path;if(!path?.length){issues.push(g.id+" has no legal march route");continue}
  const limit=Math.min(s.rules.movement,s.rules.monthDays,Math.floor(g.capacity/z.gDem(g))),missing=[],route=[],eligible=h=>{let d=z.sites.get(h),owner=d?.owner??z.hex.get(h)?.owner;return owner&&z.friendly(g.owner,owner)&&z.clear(g.owner,h)&&(d||planned.has(h)||free.some(a=>z.canBuild(a.owner,owner)&&z.clear(a.owner,h)))};
  let i=0;while(i<path.length-1){let mp=0,last=i,existing=-1;for(let j=i+1;j<path.length&&j-i<=s.rules.freightRange;j++){mp+=(roads.has(edge(path[j-1],path[j]))?s.rules.roadCost:s.rules.terrainCost[z.hex.get(path[j]).terrain])+S().ferry(s,path[j-1],path[j]);if(mp>limit)break;if(eligible(path[j])){last=j;if(z.sites.has(path[j])||planned.has(path[j]))existing=j}}
   let j=existing>i?existing:last;if(j<=i){issues.push(g.id+" lacks a legal buildable monthly marching stop after "+path[i]);break}
   let h=path[j],owner=z.sites.get(h)?.owner??z.hex.get(h).owner;stops.add(h);route.push(h);
   if(!z.sites.has(h)&&!planned.has(h)){let builders=free.filter(a=>z.canBuild(a.owner,owner)&&z.clear(a.owner,h)).map(a=>a.id);if(!builders.length){issues.push("No available builder for marching stop "+h);break}missing.push({hex:h,owner,builders});planned.add(h)}i=j
  }
  routes.push({id:g.id,path,stops:route,missing})
 }
 return {routes,stops:[...stops],issue:issues.length?issues.join("; "):null}
}

function planOperationNetwork(w,id,options={}){return withMemo(()=>planOperationNetworkNow(w,id,options))}
function planOperationNetworkNow(w,id,{builderIds=null,fixedAssignments=null,excludeSources=[]}={}){
 const s=w.state,z=index(s),o=by(C.data(w).operations,id);ok(o&&!o.paused&&o.target?.type==="hex"&&["assemble","defend","attack"].includes(o.kind)&&!(o.kind==="attack"&&o.radius===0),"Select an active fixed-region assembly, defence or attack operation");
 ok(!(data(w).networks??[]).some(n=>n.operation===id),"An approved network already exists; cancel it before resurveying");
 const actors=new Set(o.members.map(m=>m.owner)),coal=C.data(w).coalitions.find(c=>c.factions.some(f=>actors.has(f))),allowed=new Set([...actors,...(coal?.factions??[]),...data(w).contributors]),excluded=C.data(w).coalitions.filter(c=>coal&&c.id!==coal.id).flatMap(c=>c.factions),reservedEdges={},used=new Map(),reservedBerths=new Map();
 for(let n of data(w).networks??[])for(let l of n.lines){used.set(l.from,(used.get(l.from)??0)+l.quantity);reservedBerths.set(l.path.at(-1),(reservedBerths.get(l.path.at(-1))??0)+l.quantity);for(let j=1;j<l.path.length;j++){let e=edge(l.path[j-1],l.path[j]);reservedEdges[e]=(reservedEdges[e]??0)+l.quantity}}
 // A stationed formation already assigned to this hex by another rated network
 // is counted in that network's reserved berth/source, not a second time as unplanned demand.
 const ids=new Set(o.members.map(m=>m.id)),funded=new Set((data(w).networks??[]).flatMap(n=>(n.assignments??[]).filter(a=>by(s.groups,a.id)?.hex===a.hex).map(a=>a.id))),otherDemand=h=>sum(s.groups.filter(g=>g.hex===h&&!ids.has(g.id)&&!funded.has(g.id)),g=>z.gDem(g)*s.rules.monthDays);
 const sources=s.sites.filter(d=>allowed.has(d.owner)&&z.clear(d.owner,d.hex)&&!excludeSources.includes(d.id)).map(d=>({id:d.id,quantity:Math.max(0,Math.min(d.production,d.capacity)-z.dDem(d)*s.rules.monthDays-otherDemand(d.hex)-(used.get(d.id)??0))})).filter(d=>d.quantity>0);
 const free=s.groups.filter(g=>(builderIds===null||builderIds.includes(g.id))&&!opFor(w,g)&&!s.engagements.some(e=>e.status==="reserved"&&e.groups.includes(g.id))),gs=o.members.map(m=>by(s.groups,m.id)).filter(Boolean).sort((a,b)=>z.gDem(b)-z.gDem(a)||a.id.localeCompare(b.id)),demand=sum(gs,g=>z.gDem(g)*s.rules.monthDays);
 const cells=[...z.hex.values()].filter(h=>C.distance(h.id,o.target.id)<=o.radius&&h.owner!=null&&!excluded.includes(h.owner)&&s.rules.terrainCost[h.terrain]!=null&&z.clear(h.owner,h.id)&&[...actors].some(a=>z.friendly(a,h.owner))&&(z.sites.has(h.id)||free.some(g=>z.canBuild(g.owner,h.owner)&&z.clear(g.owner,h.id)))).map(h=>{let d=z.sites.get(h.id);return {h,room:Math.max(0,Math.min(d?.capacity??data(w).relayCapacity,6*s.rules.edgeFreight+(d?.production??0))-(d?z.dDem(d)*s.rules.monthDays:0)-otherDemand(h.id)-(reservedBerths.get(h.id)??0)),quantity:0}}).sort((a,b)=>Number(z.sites.has(b.h.id))-Number(z.sites.has(a.h.id))||C.distance(a.h.id,o.target.id)-C.distance(b.h.id,o.target.id)||a.h.id.localeCompare(b.h.id));
 let assignments=[],left=0;for(let g of gs){let n=z.gDem(g)*s.rules.monthDays,eligible=cells.filter(a=>(!fixedAssignments||fixedAssignments.find(m=>m.id===g.id)?.hex===a.h.id)&&a.room>=n&&z.friendly(g.owner,a.h.owner)&&z.clear(g.owner,a.h.id)).sort((a,b)=>Number(b.h.id===g.hex)-Number(a.h.id===g.hex)||Number(z.sites.has(b.h.id))-Number(z.sites.has(a.h.id))||a.quantity-b.quantity||C.distance(a.h.id,o.target.id)-C.distance(b.h.id,o.target.id)||a.h.id.localeCompare(b.h.id));let c=eligible[0];if(!c){left+=n;continue}c.quantity+=n;c.room-=n;assignments.push({id:g.id,hex:c.h.id})}
 let targets=cells.filter(c=>c.quantity>0).map(c=>({hex:c.h.id,quantity:c.quantity}));ok(sources.length&&targets.length,"No eligible production or whole-army staging berths; preview conserved splitting, expand the region, or leave authorized builders unassigned");
 let marchBudget=Math.min(s.rules.movement,s.rules.monthDays,...gs.filter(g=>z.gDem(g)>0).map(g=>Math.floor(g.capacity/z.gDem(g))));let p=planNetwork(w,{sources,targets,builderIds,excludedOwners:excluded,reservedEdges,marchBudget});
 // When the nearest-berth greedy assignment conflicts with reserved lanes,
 // let the capacity survey first discover accessible alternate staging space.
 // Pack whole formations into that actual rated flow, then re-survey exact
 // demands; a flexible upper bound is never accepted as a completed plan.
 if((left||p.issue)&&!fixedAssignments){
  let flexible=cells.map(c=>({hex:c.h.id,quantity:c.room+c.quantity})).filter(c=>c.quantity>0);
  try{
   let upper=planNetwork(w,{sources,targets:flexible,builderIds,excludedOwners:excluded,reservedEdges,marchBudget}),cap=new Map();
   for(let l of upper.lines)cap.set(l.to,(cap.get(l.to)??0)+l.quantity);
   let newAssignments=[],unassigned=0;
   for(let g of gs){let n=z.gDem(g)*s.rules.monthDays,eligible=cells.filter(c=>(cap.get(c.h.id)??0)>=n&&z.friendly(g.owner,c.h.owner)&&z.clear(g.owner,c.h.id)).sort((a,b)=>Number(b.h.id===g.hex)-Number(a.h.id===g.hex)||Number(z.sites.has(b.h.id))-Number(z.sites.has(a.h.id))||(cap.get(a.h.id)-n)-(cap.get(b.h.id)-n)||C.distance(a.h.id,o.target.id)-C.distance(b.h.id,o.target.id)||a.h.id.localeCompare(b.h.id));let c=eligible[0];if(!c){unassigned+=n;continue}cap.set(c.h.id,cap.get(c.h.id)-n);newAssignments.push({id:g.id,hex:c.h.id})}
   if(!unassigned){let exact=new Map();for(let a of newAssignments){let g=by(s.groups,a.id);exact.set(a.hex,(exact.get(a.hex)??0)+z.gDem(g)*s.rules.monthDays)}
    let q=planNetwork(w,{sources,targets:[...exact].map(([hex,quantity])=>({hex,quantity})),builderIds,excludedOwners:excluded,reservedEdges,marchBudget});
    if(!q.issue&&q.routed===demand){p=q;assignments=newAssignments;left=0;p.alternateBerths=true}}
  }catch(e){/* Preserve the original explicit deficiency if fallback is infeasible. */}
 }
 p.operation=o.id;p.assignments=assignments;p.autofreight=true;p.operationDemand=demand;let march=surveyMarchStops(w,o,assignments,free,p.lines);p.marchRoutes=march.routes;p.marchStops=march.stops;if(march.issue)p.issue=(p.issue?p.issue+" ":"")+march.issue;if(left)p.issue="Whole-army staging berths short by "+left+" food/month. "+(p.issue??"");return p
}
function activateNetwork(w,survey){
 let cur=w;for(let l of survey.lines){if(!l.legs.length)continue;let z=index(cur.state),d=z.sites.get(l.path.at(-1));ok(d&&l.legs.every(x=>z.sites.has(x.from)&&z.sites.has(x.to)),"Build all surveyed relay endpoints before activating recurring deliveries");cur=addPolicy(cur,{from:l.from,to:d.id,quantity:l.quantity??cur.state.rules.edgeFreight,priority:9,paths:l.legs.map(x=>x.path)})}return cur
}
function scheduleParallel(w,survey){
 ok(w.actor===null&&data(w).enabled&&data(w).build,"Enable logistics and construction; referee approval required");
 if(survey.operation){const o=by(C.data(w).operations,survey.operation);ok(o&&!o.paused&&survey.autofreight===true&&survey.assignments?.length===o.members.length&&uniq(survey.assignments.map(a=>a.id))&&o.members.every(m=>survey.assignments.some(a=>a.id===m.id))&&survey.routed===survey.operationDemand&&survey.operationDemand===sum(o.members,m=>{let g=by(w.state.groups,m.id);return g?S().demand(w.state,g)*w.state.rules.monthDays:0})&&sum(survey.lines,l=>l.quantity)===survey.operationDemand&&!survey.issue,"Approve only a complete operation network with a whole-army berth for every member");ok(!(data(w).networks??[]).some(n=>n.operation===survey.operation),"Cancel existing operation network first")}
 const z=index(w.state),free=w.state.groups.filter(g=>(!survey.builderIds||survey.builderIds.includes(g.id))&&!opFor(w,g)&&!w.state.engagements.some(e=>e.status==="reserved"&&e.groups.includes(g.id)));let jobs=new Map(),claimed=new Set();
 for(let line of [...survey.lines,...(survey.marchRoutes??[])]){let missing=[...new Set(line.missing.map(m=>m.hex))].filter(h=>!z.sites.has(h)&&!claimed.has(h));if(!missing.length)continue;
  const supports=(g,h)=>z.canBuild(g.owner,z.hex.get(h)?.owner)&&z.clear(g.owner,h);
  let a=free.filter(g=>missing.every(h=>supports(g,h))).sort((a,b)=>(jobs.get(a.id)?.length??0)-(jobs.get(b.id)?.length??0)||C.distance(jobs.get(a.id)?.at(-1)??a.hex,missing[0])-C.distance(jobs.get(b.id)?.at(-1)??b.hex,missing[0])||a.id.localeCompare(b.id))[0];
  if(a){let x=jobs.get(a.id)??[];x.push(...missing);jobs.set(a.id,x);for(let h of missing)claimed.add(h)}
  else for(let h of missing){let g=free.filter(a=>supports(a,h)).sort((a,b)=>C.distance(jobs.get(a.id)?.at(-1)??a.hex,h)-C.distance(jobs.get(b.id)?.at(-1)??b.hex,h)||a.id.localeCompare(b.id))[0];ok(g,"No authorized available construction army for "+h);let x=jobs.get(g.id)??[];x.push(h);jobs.set(g.id,x);claimed.add(h)}
 }
 let next=w,batch="batch-"+(data(w).nextProject??1);for(let [id,hexes] of jobs)next=scheduleRelays(next,hexes,id,batch);if(survey.autofreight){next=edit(next,p=>{p.networks??=[];let i=1;while(p.networks.some(n=>n.id==="network-"+i))i++;let id="network-"+i;p.networks.push({id,activated:false,lines:cp(survey.lines),...(survey.operation?{operation:survey.operation,assignments:cp(survey.assignments),marchStops:cp(survey.marchStops??[]),projects:next.logistics.projects.filter(j=>!(data(w).projects??[]).some(a=>a.id===j.id)).map(j=>j.id)}:{})})})}return next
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
function scheduleRelays(w,hexes,group,batch){
 const s=w.state,g=by(s.groups,group),z=index(s),p=data(w);ok(g&&p.enabled&&p.build,"Enable and authorize depot construction; choose an actual available builder army");ok(!opFor(w,g),"Builder already has an active operation; pause it or use another army");
 ok(Array.isArray(hexes)&&hexes.length&&uniq(hexes)&&hexes.every(h=>z.canBuild(g.owner,z.hex.get(h)?.owner)&&!z.sites.has(h)&&s.rules.terrainCost[z.hex.get(h).terrain]!=null),"Builder requires own traversable land or explicit foreign construction grant");
 let next=C.add(w,{name:"Build logistics relays · "+g.owner,kind:"assemble",ids:[g.id],target:{type:"hex",id:hexes[0]},radius:0,autoLoad:true});const op=C.data(next).operations.at(-1);
 return edit(next,d=>{d.projects??=[];d.nextProject??=1;d.projects.push({id:"build-"+d.nextProject++,operation:op.id,group:g.id,owner:g.owner,hexes:[...hexes],done:0,...(batch?{batch}:{})})})
}

function repairConstruction(w,only=null,results=[],issues=[]){
 if(!data(w).enabled||!data(w).build||data(w).repairBuilders===false)return w;
 let p=cp(data(w)),cmd=cp(C.data(w)),s=w.state,z=index(s),batches=new Map(),changed=false;
 const projects=p.projects??[],networkOf=j=>(p.networks??[]).find(n=>n.projects?.includes(j.id))?.id;
 for(let j of projects){let o=by(cmd.operations,j.operation),g=by(s.groups,j.group);if(!o||o.paused||!g||g.owner!==j.owner||!o.members.some(m=>m.id===j.group)||!z.clear(g.owner,g.hex)||s.engagements.some(e=>e.status==="reserved"&&e.groups.includes(g.id)))continue;
  // Legacy projects lack an approval batch. Their existing builders may be
  // rebalanced only within the same owner; no standing army is reassigned.
  let key=networkOf(j)??j.batch??("legacy:"+j.owner);if(only&&j.operation!==only)continue;if(!batches.has(key))batches.set(key,[]);batches.get(key).push({j,o,g})
 }
 for(let jobs of batches.values()){
  if(!jobs.some(a=>a.j.done<a.j.hexes.length)||jobs.every(a=>a.j.repairTurn===s.turn))continue;
  let pending=new Map(),prefix=new Map();for(let a of jobs){let j=a.j,done=j.hexes.slice(0,j.done);for(let h of j.hexes.slice(j.done)){if(z.sites.has(h)&&z.clear(z.sites.get(h).owner,h)){if(!done.includes(h))done.push(h)}else if(!pending.has(h))pending.set(h,j.id)}prefix.set(j.id,done)}
  for(let a of jobs){let choices=[...pending.keys()].filter(h=>z.canBuild(a.g.owner,z.hex.get(h)?.owner)&&z.clear(a.g.owner,h)).sort((h,k)=>C.distance(a.g.hex,h)-C.distance(a.g.hex,k)||h.localeCompare(k));a.tree=null;for(let h of choices.slice(0,4)){if(h===a.g.hex)continue;let q=C.plan(s,a.g,{...a.o,target:{type:"hex",id:h},radius:0});if(q.tree){a.tree=q.tree;break}}a.queue=[]}
  const remaining=[...pending.keys()];remaining.sort((h,k)=>{let near=v=>Math.min(...jobs.map(a=>a.g.hex===v?0:a.tree?.ds.get(v)??Infinity));return near(h)-near(k)||h.localeCompare(k)});
  for(let h of remaining){let candidates=jobs.filter(a=>z.canBuild(a.g.owner,z.hex.get(h)?.owner)&&z.clear(a.g.owner,h)&&(a.g.hex===h||a.tree?.ds.has(h))).sort((a,b)=>{let score=q=>(q.g.hex===h?0:q.tree.ds.get(h))+q.queue.length*18+C.distance(q.queue.at(-1)??q.g.hex,h)*2;return score(a)-score(b)||a.j.id.localeCompare(b.j.id)});let a=candidates[0]??jobs.find(v=>v.j.id===pending.get(h));if(a)a.queue.push(h)}
  for(let a of jobs){let j=a.j,past=prefix.get(j.id),queue=a.queue,ordered=[],at=a.g.hex;while(queue.length){queue.sort((h,k)=>{let cost=v=>at===a.g.hex?(v===at?0:a.tree?.ds.get(v)??1e9):C.distance(at,v);return cost(h)-cost(k)||h.localeCompare(k)});let h=queue.shift();ordered.push(h);at=h}
   let hexes=[...past,...ordered.filter(h=>!past.includes(h))];if(!hexes.length){ // keep empty reallocated projects out of schema, retain an actual completed task only
    // Do not manufacture a completed depot; allow an authorized idle project.
    j.hexes=[];j.done=0
   }else{j.hexes=hexes;j.done=past.length}
   j.repairTurn=s.turn;let goal=j.hexes[j.done];if(goal)a.o.target={type:"hex",id:goal};else a.o.target={type:"hex",id:a.g.hex};changed=true;
   if(goal&&goal!==w.command?.operations.find(o=>o.id===a.o.id)?.target.id)results.push(j.id+" reassigned to reachable outstanding relay "+goal);
  }
 }
 if(!changed)return w;C.validate(s,cmd);validate(s,p);return {...w,command:cmd,logistics:p}
}
function constructionLeg(w,o,g,p,x){
 if(!p.path||!p.tree||p.arrived||p.retreat||p.contact||p.problem&&!p.problem.startsWith("Supply gap"))return p;
 const s=w.state,z=index(s),need=z.gDem(g),limit=Math.min(s.rules.movement-g.spent,s.rules.monthDays-g.marchDays,Math.floor(g.stock/need));if(!need||limit<=0)return p;
 const monthly=need*s.rules.monthDays,current=Math.max(0,s.rules.monthDays-g.marchDays)*need,protectedCarry=g.stock>=current+monthly,connect=protectedCarry?null:connector(w,g,members(w,g,o)),origin=z.sites.get(g.hex),fresh=origin?bfs(s,z,origin.owner,g.hex,1,s.rules.freightRange,true):null;let options=[];
 // Follow the actual legal route even when it temporarily runs away from
 // the geometric target. Builders can advance using genuinely carried
 // next-month rations or a connected eligible site, never invented supply.
 for(let i=1;i<p.path.length;i++){let h=p.path[i],cost=p.tree.ds.get(h);if(cost>limit)break;let d=z.sites.get(h),host=z.hex.get(h)?.owner;if(!z.clear(g.owner,h)||!(d?z.friendly(g.owner,d.owner):z.canBuild(g.owner,host)&&z.clear(host,h)))continue;
  let path=p.tree.path(h);if(!path?.length)continue;
  // Carried rations alone cannot justify skipping beyond the last legal
  // freight relay. A new endpoint must remain freight-connected under the
  // real range/access constraints (fresh monthly capacity, not a promise of
  // stock). Otherwise even a well-fed builder risks isolation next month.
  if(!fresh?.hops.has(h))continue;
  let actual=(d?S().spareFood(s,d,g):0),inbound=protectedCarry?0:connect(h)?.capacity??0,required=Math.max(0,current+monthly-g.stock);
  if(protectedCarry||actual+inbound>=required)options.push({h,path,cost,i})}
 let best=options.at(-1);
 if(!best&&fresh){
  // A legal army route may cross unfriendly supply territory and strand
  // engineers. On a blocked prefix, find a detour using directional host
  // supply permissions and physically reachable fresh-range relay endpoints.
  const goal=o.target.id,levels=new Map([[goal,0]]),queue=[goal],valid=h=>h&&z.pass(g.owner,h)&&!p.z.contacts.has(h.id)&&!p.z.sieges.has(h.id);
  for(let i=0;i<queue.length;i++){let h=z.hex.get(queue[i]);if(!h)continue;for(let [dq,dr] of dirs){let v=z.hex.get((h.q+dq)+","+(h.r+dr));if(!valid(v)||levels.has(v.id)||z.blocked.has(edge(v.id,h.id))||!z.friendly(v.owner,h.owner))continue;levels.set(v.id,levels.get(h.id)+1);queue.push(v.id)}}
  const here=levels.get(g.hex)??Infinity,alternatives=[];
  for(let [h] of fresh.hops){if(h===g.hex||!(levels.get(h)<here))continue;let cost=p.tree.ds.get(h),d=z.sites.get(h),host=z.hex.get(h)?.owner;if(!cost||cost>limit||!z.clear(g.owner,h)||!(d?z.friendly(g.owner,d.owner):z.canBuild(g.owner,host)&&z.clear(host,h)))continue;
   let path=p.tree.path(h),actual=d?S().spareFood(s,d,g):0,inbound=protectedCarry?0:connect(h)?.capacity??0,required=Math.max(0,current+monthly-g.stock);if(path?.length>1&&(protectedCarry||actual+inbound>=required))alternatives.push({h,path,cost,remaining:levels.get(h)})}
  alternatives.sort((a,b)=>a.remaining-b.remaining||b.cost-a.cost||a.h.localeCompare(b.h));best=alternatives[0]
 }
 if(!best)return {...p,problem:"Builder hold: no physically connected legal forward relay with actual carried reserve or connected next-month rations."};
 return {...p,problem:null,segment:best.path.slice(1),spent:best.cost,waypoint:best.h,relay:true}
}

function executeProject(w,o,id,x,results,issues){
 const job=data(w).projects?.find(j=>j.operation===o.id&&j.group===id&&j.done<j.hexes.length);
 if(!job)return w;let g=by(w.state.groups,id);if(!g||g.owner!==job.owner||g.hex!==job.hexes[job.done])return w;
 if(!data(w).build){issues.push(job.id+": relay construction disabled");return w}
 let next=w;try{if(!index(next.state).sites.has(g.hex))next=ensureRelay(next,g,x,results,issues);let depot=index(next.state).sites.get(g.hex);if(!depot||!index(next.state).canBuild(job.owner,depot.owner))return next;
  let p=cp(data(next)),j=by(p.projects,job.id);j.done++;let cmd=cp(C.data(next)),op=by(cmd.operations,o.id);if(j.done<j.hexes.length)op.target={type:"hex",id:j.hexes[j.done]};C.validate(next.state,cmd);validate(next.state,p);results.push(job.id+" completed relay "+j.done+"/"+j.hexes.length+" at "+g.hex);return {...next,command:cmd,logistics:p};
 }catch(e){issues.push(job.id+": "+e.message);return next}
}
// The campaign with this month's finished depots founded. It is only looked at and thrown away, so it is not checked as a whole. Kept for a state the engine has frozen, since every forecast of the month asks for it.
const foundedMemo=new WeakMap();
// Food moves far more often in a month than anything a depot's founding depends on. So what one founding added is used
// again for a later state in which all of that is the same; foundingKey names it. null: nothing is finished this month.
let lastFounding=null;
function foundingKey(w){
 const s=w.state,at=new Set(s.sites.map(d=>d.hex)),done=w.logistics.building.filter(b=>!at.has(b.hex)&&finishesThisMonth(s,b)&&by(s.groups,b.group)?.hex===b.hex);if(!done.length)return null;
 const near=new Set([...at,...done.map(b=>b.hex)]);
 return JSON.stringify([w.actor,s.turn,done.map(b=>[b.hex,b.group,b.capacity]),s.sites.map(d=>[d.id,d.owner,d.fort]),s.groups.filter(g=>near.has(g.hex)).map(g=>[g.id,g.owner,g.hex]),s.relations.map(r=>[r.a,r.b,r.kind]),s.sieges,s.engagements.filter(x=>x.status==="reserved"),s.military,!!s.forwardDepots,!!s.garrisonFood]);
}
function founded(w){
 const p=w.logistics,s=w.state,keep=S().trustedImmutable(s.events)&&S().trustedImmutable(s.roster),was=keep?foundedMemo.get(s):null;if(was&&was.logistics===p&&was.actor===w.actor&&was.command===w.command)return was.next;
 const key=keep?foundingKey(w):"",l=lastFounding;let next=w;
 if(key!==null){
  if(keep&&l&&l.key===key&&l.roster===s.roster&&l.hexes===s.hexes&&l.permissions===s.permissions&&l.genesis===s.genesis)next={...w,state:{...s,sites:[...s.sites,...l.sites],hexes:l.after.hexes,military:l.after.military}};
  else{try{next=S().lightly(()=>monthEnd(w))}catch{}
   if(keep){const old=new Map(s.sites.map(d=>[d.id,d])),t=next.state;
    lastFounding=t.sites.every(d=>!old.has(d.id)||old.get(d.id).stock===d.stock&&old.get(d.id).owner===d.owner)?{key,roster:s.roster,hexes:s.hexes,permissions:s.permissions,genesis:s.genesis,sites:t.sites.filter(d=>!old.has(d.id)),after:{hexes:t.hexes,military:t.military}}:null}}}
 if(keep)foundedMemo.set(s,{logistics:p,actor:w.actor,command:w.command,next});return next}
// The same campaign is asked for its shortages many times in a month, so the last answer for each state is kept.
const riskMemo=new WeakMap();
function projectedRisk(w,groupIds){
 if(groupIds!==undefined||!S().trustedImmutable(w.state.events)||!S().trustedImmutable(w.state.roster))return shortages(w,groupIds);
 let was=riskMemo.get(w.state);if(!was||was.logistics!==w.logistics||was.command!==w.command||was.actor!==w.actor){was={logistics:w.logistics,command:w.command,actor:w.actor,risks:shortages(w)};riskMemo.set(w.state,was)}
 return was.risks.map(r=>({...r}))}
// The shortages that hold back a people's own extra supply: its own and those of peoples who may eat from the same depots.
// Without this, one starving army anywhere stopped the supply trains of every people, its enemies' included.
function sharedRisk(w,owner){
 const s=w.state,z=index(s);
 return projectedRisk(w).filter(a=>{const f=by(a.site?s.sites:s.groups,a.id)?.owner;return f===owner||z.friendly(f,owner)||z.friendly(owner,f)})}
const operationRisk=(w,o)=>[...new Set(o.members.map(m=>m.owner??by(w.state.groups,m.id)?.owner).filter(Boolean))].some(f=>sharedRisk(w,f).length);
function shortages(w,groupIds){
 // Reproduce only the food component of end-month's site production, local
 // garrison upkeep and allied co-located automatic group draws, in engine order.
 // No actual food or readiness is modified by this forecast. Relays whose construction
 // finishes this month are founded first, as end-month does (and pay for themselves).
 if(w.logistics?.building?.some(b=>finishesThisMonth(w.state,b)))w=founded(w);
 let s=w.state,z=index(s),stock=new Map(),selected=new Set(groupIds??s.groups.map(g=>g.id)),risks=[],met=S().contacts(s),contacts=new Set(met.map(c=>c.hex)),inside=(g,d)=>{const q=s.sieges.find(q=>q.site===d.id&&q.status==="active");return !!q?.groups?.includes(g.id)&&z.relation(g.owner,q.attacker)==="hostile"},issued=S().issueForecast(s);
 for(let d of s.sites){let produce=issued.get(d.id)??0;let need=z.dDem(d)*s.rules.monthDays;if(groupIds===undefined&&need>d.stock+produce)risks.push({id:d.id,gap:need-d.stock-produce,site:true});stock.set(d.id,Math.max(0,d.stock+produce-need))}
 for(let g of s.groups){let need=z.gDem(g)*Math.max(0,s.rules.monthDays-g.marchDays),d=s.sites.find(d=>d.hex===g.hex&&z.relation(g.owner,d.owner)==="allied"&&(!z.sieges.has(d.hex)||g.owner===d.owner||inside(g,d))&&(!contacts.has(g.hex)||z.sieges.has(d.hex)));let gap=Math.max(0,need-g.stock);
  let have=g.stock;if(d){let draw=Math.min(gap,S().spareFood(s,d,g,stock.get(d.id)??0));stock.set(d.id,stock.get(d.id)-draw);gap-=draw;have+=draw}
  // Supply trains (when switched on): the same nearest-first draw with haulage loss as the engine.
  if(s.trains&&S().trainsReach(s,g,met)&&S().trainDraw){const got=S().trainDraw(s,g,need-(have-g.stock),id=>stock.get(id)??0,(id,n)=>stock.set(id,(stock.get(id)??0)-n)).got;gap=Math.max(0,gap-got)}
  if(selected.has(g.id)&&gap+g.shortage)risks.push({id:g.id,gap:gap+g.shortage})
 }
 return risks
}

function requiresInfrastructure(w,o){return data(w).enabled&&data(w).infrastructureFirst!==false&&o.autoLoad&&!o.paused&&o.target?.type==="hex"&&["assemble","defend","attack"].includes(o.kind)&&!(o.kind==="attack"&&o.radius===0)&&!(data(w).projects??[]).some(j=>j.operation===o.id)}
function cancelNetwork(w,id){
 let n=by(data(w).networks??[],id);ok(n,"Unknown approved network");
 let cur=w;for(let j of data(w).projects??[])if(n.projects?.includes(j.id)&&C.data(cur).operations.some(o=>o.id===j.operation))cur=C.pause(cur,j.operation,true);
 return edit(cur,p=>{p.networks=p.networks.filter(a=>a.id!==id);p.policies=p.policies.filter(a=>!n.policyIds?.includes(a.id))})
}
function deploymentStatus(w,o){
 const s=w.state,z=index(s),p=data(w),n=(p.networks??[]).find(a=>a.operation===o.id),ids=new Set(o.members.map(m=>m.id)),groups=o.members.map(m=>by(s.groups,m.id)).filter(Boolean),demand=sum(groups,g=>z.gDem(g)*s.rules.monthDays);
 const status=(reason,extra={})=>({ready:false,reason,demand,...extra});
 if(groups.length!==o.members.length||groups.some(g=>!o.members.some(m=>m.id===g.id&&m.owner===g.owner)))return status("Participant missing or changed ownership; review operation.");
 if(!n)return status("Awaiting approved operation supply network. Survey under Logistics; armies remain at their current bases.");
 let missing=[...new Set([...n.lines.flatMap(l=>l.legs.flatMap(a=>[a.from,a.to]).concat(l.path.at(-1))),...(n.marchStops??[])])].filter(h=>!z.sites.has(h));
 if(missing.length||!n.activated)return status(missing.length?missing.length+" physical relay endpoints remain to be built.":"Awaiting recurring freight activation.",{missing:missing.length,network:n.id});
 const berth=new Map(),from=new Map(),edges=new Map(),commissioning=[],depots=new Set(n.marchStops??[]),otherDemand=h=>sum(s.groups.filter(g=>g.hex===h&&!ids.has(g.id)),g=>z.gDem(g)*s.rules.monthDays),add=(m,k,v)=>m.set(k,(m.get(k)??0)+v);
 for(let [i,l] of n.lines.entries()){
  let a=z.byId.get(l.from),b=z.sites.get(l.path.at(-1));if(!a||!b||!z.clear(a.owner,a.hex)||!z.clear(b.owner,b.hex)||l.path[0]!==a.hex||C.distance(b.hex,o.target.id)>o.radius)return status("A source or staging berth is no longer usable; resurvey.");
  const allowed=new Set(groups.flatMap(g=>[...members(w,g,o)]));if(!allowed.has(a.owner))return status("A source faction is no longer an authorized contributor.");
  let prev=a;depots.add(a.hex);for(let h of l.path)if(z.sites.has(h))depots.add(h);for(let leg of l.legs){let d=z.sites.get(leg.to);if(!d||leg.from!==prev.hex||leg.path[0]!==prev.hex||leg.path.at(-1)!==d.hex||!z.friendly(prev.owner,d.owner)||!z.clear(d.owner,d.hex)||leg.path.some((h,k)=>!z.pass(prev.owner,z.hex.get(h))||k&&(C.distance(leg.path[k-1],h)!==1||z.blocked.has(edge(leg.path[k-1],h)))))return status("A corridor lost legal terrain, supply rights or depot access. Resurvey before marching.");
   for(let k=1;k<leg.path.length;k++)add(edges,edge(leg.path[k-1],leg.path[k]),l.quantity);depots.add(d.hex);prev=d}
  if(prev.id!==b.id)return status("Network leg endpoints no longer match.");
  if(l.legs.length){let policy=by(p.policies,n.policyIds?.[i]);if(!policy||policy.paused||policy.from!==a.id||policy.to!==b.id||policy.quantity!==l.quantity||JSON.stringify(policy.paths)!==JSON.stringify(l.legs.map(a=>a.path)))return status("A required recurring freight policy is missing, paused or changed.");
   let deliveries=new Map();for(let e of s.events)if(e.kind==="freight"&&e.reason===RECUR+policy.id&&e.to===b.id&&e.from===z.sites.get(l.legs.at(-1).from)?.id&&JSON.stringify(e.path)===JSON.stringify(l.legs.at(-1).path)) add(deliveries,e.turn,e.quantity);
   let demonstrated=sum([...deliveries.values()],q=>q);if(demonstrated<l.quantity)commissioning.push({policy:policy.id,demonstrated,monthlyTarget:l.quantity,hex:b.hex})}
  add(berth,b.hex,l.quantity);add(from,a.id,l.quantity)
 }
 // Count all reserved lanes against the same production and physical undirected edge.
 const otherBerths=new Map(),otherAssigned=new Set();for(let other of (p.networks??[]).filter(a=>a.id!==n.id)){for(let a of other.assignments??[])if(by(s.groups,a.id)?.hex===a.hex)otherAssigned.add(a.id);for(let l of other.lines){if(from.has(l.from))add(from,l.from,l.quantity);if(berth.has(l.path.at(-1)))add(otherBerths,l.path.at(-1),l.quantity);for(let j=1;j<l.path.length;j++){let k=edge(l.path[j-1],l.path[j]);if(edges.has(k))add(edges,k,l.quantity)}}}
 if([...edges.values()].some(q=>q>s.rules.edgeFreight))return status("Approved networks overbook a shared freight edge.");
 for(let [id,q] of from){let d=z.byId.get(id);if(!d||q>Math.max(0,Math.min(d.production,d.capacity)-z.dDem(d)*s.rules.monthDays-sum(s.groups.filter(g=>g.hex===d.hex&&!ids.has(g.id)&&!otherAssigned.has(g.id)),g=>z.gDem(g)*s.rules.monthDays)))return status("Recurring source production is insufficient after protecting other stationed forces: "+id);}
 let planned=n.assignments??[],usage=new Map(),held=new Map();if(planned.length!==groups.length||!uniq(planned.map(a=>a.id)))return status("Operation membership changed; cancel and resurvey whole-army berths.");
 for(let g of groups){let h=planned.find(a=>a.id===g.id)?.hex,d=z.sites.get(h);if(!d||!z.friendly(g.owner,d.owner)||!z.clear(g.owner,h)||O.accessDiagnostic(s,g.owner).denied(z.hex.get(h)))return status("A whole-army staging berth is inaccessible: "+g.id);add(usage,h,z.gDem(g)*s.rules.monthDays)}
 for(let [h,need] of usage){let d=z.sites.get(h),protectedFood=z.dDem(d)*s.rules.monthDays+Math.max(otherDemand(h),(otherBerths.get(h)??0)+sum(s.groups.filter(g=>g.hex===h&&!ids.has(g.id)&&!otherAssigned.has(g.id)),g=>z.gDem(g)*s.rules.monthDays));if(need>(berth.get(h)??0)||need+protectedFood>d.capacity)return status("Staging berth capacity is insufficient at "+h);
  // Physical commissioning must leave a real ration buffer for troops still to arrive.
  let deficit=sum(groups.filter(g=>planned.find(a=>a.id===g.id)?.hex===h),g=>g.hex===h?Math.max(0,z.gDem(g)*Math.max(0,s.rules.monthDays-g.marchDays)-g.stock):uncoveredBerth(s,z,g));
  let physicalOther=z.dDem(d)*s.rules.monthDays+sum(s.groups.filter(g=>g.hex===h&&!ids.has(g.id)),g=>Math.max(0,z.gDem(g)*Math.max(0,s.rules.monthDays-g.marchDays)-g.stock));for(let other of (p.networks??[]).filter(a=>a.id!==n.id))for(let a of other.assignments??[]){let g=by(s.groups,a.id);if(a.hex===h&&g&&g.hex!==h)physicalOther+=uncoveredBerth(s,z,g)}
  if(d.stock<Math.max(0,physicalOther+deficit))held.set(h,"Staging depot "+d.id+" has not accumulated its required ration buffer.");}
 let routes=[],approved=[],holds=[];for(let g of groups){let goal=planned.find(a=>a.id===g.id).hex,reason=held.get(goal),stops=reason?null:commissionedRoute(s,z,g,goal,depots,h=>transitAdmission(w,g,h).ready);if(!stops){holds.push({id:g.id,hex:goal,reason:reason??"No complete chain of physically reachable commissioned depots from "+g.id+" to its berth; construct closer movement relays or resurvey."});continue}routes.push({id:g.id,stops});approved.push({id:g.id,hex:goal})}if(!approved.length)return status(holds[0]?.reason??"No commissioned berth",{network:n.id,holds,commissioning});
 return {ready:true,fullyReady:!holds.length,holds,reason:holds.length?approved.length+" of "+groups.length+" formations have real staging buffers and legal marching stops; "+holds.length+" individually held. Sustained throughput remains unverified.":commissioning.length?"Physical ration buffers and rated legal corridors ready; "+commissioning.length+" freight line(s) have not yet demonstrated their full target. Sustained throughput remains unverified.":"Commissioned: physical relays, actual accumulated freight, rated recurring lanes, whole-army buffers and legal monthly marching stops verified.",network:n.id,demand,assignments:approved,depots:[...depots],routes,commissioning}
}

function commissionedRoute(s,z,g,goal,depots,admit=null){
 if(g.hex===goal)return [goal];
 const daily=z.gDem(g),budget=Math.min(s.rules.movement,s.rules.monthDays,Math.floor(g.capacity/daily));if(!daily||budget<=0)return null;
 const a=O.accessDiagnostic(s,g.owner),roads=new Set(s.roads.map(v=>edge(...v))),pass=h=>h&&!a.imp(h)&&!a.denied(h)&&!a.contacts.has(h.id)&&!a.sieges.has(h.id)&&z.clear(g.owner,h.id);
 if(!pass(z.hex.get(g.hex))||!pass(z.hex.get(goal)))return null;
 const nodes=new Set([...depots].filter(h=>z.sites.has(h)&&z.friendly(g.owner,z.sites.get(h).owner)&&pass(z.hex.get(h))));nodes.add(g.hex);if(!nodes.has(goal))return null;
 // Prefer a legal, physically existing first stop with actual unreserved monthly berth room.
 // Preserve the initial route as a bounded fallback so a real capacity hold is still reported.
 let targets=[goal],next=new Map([[goal,null]]),fallback=null,fallbackAt=Infinity;
 for(let t=0;t<targets.length;t++){if(fallback&&t>fallbackAt+64)break;let end=targets[t],dist=new Map([[end,0]]),bucket=Array.from({length:budget+1},()=>[]);bucket[0].push(end);
  for(let d=0;d<=budget;d++)for(let k of bucket[d]){if(dist.get(k)!==d)continue;if(k!==end&&nodes.has(k)&&!next.has(k)){if(k===g.hex){let path=[k,end];while(path.at(-1)!==goal)path.push(next.get(path.at(-1)));if(!admit||admit(end))return path;if(!fallback){fallback=path;fallbackAt=t}continue}next.set(k,end);targets.push(k)}let h=z.hex.get(k);for(let [dq,dr] of dirs){let from=(h.q+dq)+","+(h.r+dr),ed=edge(from,k),x=z.hex.get(from);if(!pass(x)||a.blocked.has(ed))continue;let m=d+(roads.has(ed)?s.rules.roadCost:s.rules.terrainCost[h.terrain])+S().ferry(s,from,k);if(m<=budget&&m<(dist.get(from)??Infinity)){dist.set(from,m);bucket[m].push(from)}}}
 }
 return fallback
}


function urgentPolicyRations(w,only,x,results,issues){
 let cur=w;for(let p of data(cur).policies.filter(a=>!a.paused&&a.paths).sort((a,b)=>b.priority-a.priority||a.id.localeCompare(b.id))){
   if(x.stopped)break;let s=cur.state,z=index(s),d=z.byId.get(p.to);if(!d)continue;
   let risks=projectedRisk(cur).filter(a=>a.site?a.id===d.id:by(s.groups,a.id)?.hex===d.hex&&(!only||opFor(cur,by(s.groups,a.id))?.id===only));let allied=sum(risks.filter(a=>a.site||z.relation(by(s.groups,a.id)?.owner,d.owner)==="allied"),a=>a.gap),foreign=sum(risks.filter(a=>!a.site&&z.relation(by(s.groups,a.id)?.owner,d.owner)!=="allied"),a=>a.gap),protectedLocal=z.dDem(d)*s.rules.monthDays+sum(s.groups.filter(g=>g.hex===d.hex&&z.relation(g.owner,d.owner)==="allied"),g=>Math.max(0,z.gDem(g)*Math.max(0,s.rules.monthDays-g.marchDays)-g.stock));
   // A foreign host requires explicit loading; a covered reserve at its
   // depot is existing physical food, not an additional freight entitlement.
   let gap=allied+Math.max(0,foreign-Math.max(0,d.stock-protectedLocal));if(!gap)continue;
   let a=policyStatus(cur,p,false);if(!a.chain)continue;
   try{let q=Math.min(gap,a.chain.quantity);if(q>0)cur=ship(cur,a.chain.chain,q,x,results,p.id)}catch(e){issues.push(p.id+": priority recurring ration held: "+e.message)}
 }
 return cur
}
function rationAllocation(w,only,x,results,issues){
 let cur=urgentPolicyRations(w,only,x,results,issues);for(let round=0;round<3&&!x.stopped;round++){let s=cur.state,z=index(s),risks=projectedRisk(cur).filter(a=>!only||!a.site&&opFor(cur,by(s.groups,a.id))?.id===only),start=cur.state.events.length;
  if(!risks.length)break;
  // Actual current-month ration deficits outrank provisioning planned arrivals,
  // commercial freight, discretionary travel stock and operation priority.
  const rank=a=>{let g=by(s.groups,a.id),d=by(s.sites,a.id);return a.gap/Math.max(1,(a.site?z.dDem(d):z.gDem(g))*s.rules.monthDays)};
  risks.sort((a,b)=>Number(b.site)-Number(a.site)||rank(b)-rank(a)||b.gap-a.gap||a.id.localeCompare(b.id));let count=risks.length;
  for(let a of risks){if(x.remaining<=0){x.stopped=true;break}let z=index(cur.state),live=projectedRisk(cur).find(b=>b.id===a.id&&!!b.site===!!a.site);if(!live)continue;
   if(a.site){let d=z.byId.get(a.id),q=Math.min(live.gap,d.capacity-d.stock);if(q<=0)continue;let allowed=members(cur,{owner:d.owner},null),plan=findChain(cur,d.id,allowed,q)??findChain(cur,d.id,allowed,q,null,null,true);
    if(plan)try{const send=sendFor(cur,plan,q);cur=ship(cur,plan.chain,send,x,results);results.push("Priority garrison ration freight "+d.id+" "+send)}catch(e){issues.push(d.id+": emergency ration held: "+e.message)}
   }else{let g=by(cur.state.groups,a.id),o=opFor(cur,g);if(o?.autoLoad===false)continue;cur=service(cur,o,g.id,x,results,issues,true,g.stock+live.gap,true)}
  }
  if(cur.state.events.length===start)break;
 }return cur
}
function transitAdmission(w,g,h){
 const s=w.state,z=index(s),d=z.sites.get(h),p=data(w),quantity=z.gDem(g)*s.rules.monthDays;if(!d)return {ready:false,quantity,room:0};
 if(p.stagger===false)return {ready:true,quantity,room:d.capacity};
 // A stop's monthly ration throughput is no more than physical storage or
 // its own recurring production plus legally available incident edges.
 let hex=z.hex.get(h),inbound=0;for(let [dq,dr] of dirs){let from=z.hex.get((hex.q+dq)+","+(hex.r+dr));if(from&&from.owner&&z.pass(from.owner,from)&&z.pass(from.owner,hex)&&!z.blocked.has(edge(from.id,h)))inbound+=s.rules.edgeFreight}
 let others=z.dDem(d)*s.rules.monthDays+pendingBerthReserve(w,z,d,g.id)+sum(s.groups.filter(a=>a.id!==g.id&&a.hex===h),a=>z.gDem(a)*s.rules.monthDays),
  earlier=p.traffic?.turn===s.turn?p.traffic.arrivals:[],past=sum(earlier.filter(a=>a.hex===h&&a.id!==g.id&&by(s.groups,a.id)?.hex!==h),a=>a.quantity),room=Math.max(0,Math.min(d.capacity,d.production+inbound)-others-past);
 return {ready:quantity<=room,quantity,room}
}
function recordAdmission(w,o,id,p){
 if(!o.infrastructureReady||!p.admission||data(w).stagger===false)return w;let g=by(w.state.groups,id);if(!g||g.hex!==p.waypoint)return w;
 return edit(w,d=>{if(d.traffic?.turn!==w.state.turn)d.traffic={turn:w.state.turn,arrivals:[]};let a=d.traffic.arrivals.find(a=>a.id===id&&a.hex===g.hex);if(!a)d.traffic.arrivals.push({id,hex:g.hex,quantity:p.admission.quantity})})
}
function orderedMembers(w,o){
 if(data(w).stagger===false||!requiresInfrastructure(w,o))return o.members;
 const a=o.members.slice(),turn=w.state.turn,rot=turn%a.length,rank=new Map(a.slice(rot).concat(a.slice(0,rot)).map((m,i)=>[m.id,i])),recent=new Set((data(w).traffic?.arrivals??[]).map(a=>a.id));return a.sort((x,y)=>Number(recent.has(y.id))-Number(recent.has(x.id))||rank.get(x.id)-rank.get(y.id))
}

function infrastructureOptions(w,o,g,p){
 if(p.arrived||p.retreat||p.contact||!p.tree||p.problem&&!p.problem.startsWith("Supply gap"))return [];
 const s=w.state,z=index(s),daily=z.gDem(g),limit=Math.min(s.rules.movement-g.spent,s.rules.monthDays-g.marchDays,Math.floor(g.stock/daily)),goal=o.target.id,route=o.networkDepots??[],at=route.indexOf(g.hex),allowed=new Set(at>=0?route.slice(at+1):[]);
 let options=[];for(let h of allowed){if(h===g.hex)continue;let d=z.sites.get(h),cost=p.tree.ds.get(h);if(!d||!cost||cost>limit||!z.friendly(g.owner,d.owner)||!z.clear(g.owner,h))continue;
  // The forward stop must be able to cover the rest of this month AND a
  // full following month's ration from physically carried or stored food.
  // Do not count forecast production or a speculative future shipment.
  let need=Math.max(0,daily*(Math.max(0,s.rules.monthDays-g.marchDays)+s.rules.monthDays)-g.stock+(g.shortage??0)),others=z.dDem(d)*s.rules.monthDays+pendingBerthReserve(w,z,d,g.id,true)+sum(s.groups.filter(a=>a.id!==g.id&&a.hex===h),a=>Math.max(0,z.gDem(a)*Math.max(0,s.rules.monthDays-a.marchDays)-a.stock));
  let room=Math.max(0,d.stock-Math.max(others,S().garrisonFood(s,d,g))),gap=Math.max(0,need-room);
  let path=p.tree.path(h);if(path?.length>1)options.push({h,id:d.id,cost,path,remaining:route.length-route.indexOf(h),gap,admission:transitAdmission(w,g,h)})}
 return options.sort((a,b)=>a.remaining-b.remaining||a.cost-b.cost||a.h.localeCompare(b.h))
}
function infrastructureLeg(w,o,g,p,x){
 if(p.arrived||p.retreat||p.contact||!p.tree||p.problem&&!p.problem.startsWith("Supply gap"))return p;
 let opts=infrastructureOptions(w,o,g,p),best=opts.find(a=>!a.gap&&a.admission.ready);if(!best&&opts.some(a=>!a.gap&&!a.admission.ready))return {...p,problem:"Departure wave held: commissioned stop monthly ration throughput is reserved by other formations; retry next month."};
 if(!best)return {...p,problem:"Infrastructure hold: no reachable commissioned relay with sufficient physical food for this and next month toward the assigned berth."};
 return {...p,problem:null,segment:best.path.slice(1),spent:best.cost,waypoint:best.h,relay:false,admission:best.admission}
}
function prepareInfrastructureLeg(w,o,id,x,results,issues){
 if(!requiresInfrastructure(w,o)||!x.deployments?.get(o.id)?.ready||x.stopped)return w;
 let cur=w,g=by(w.state.groups,id),readiness=x.deployments.get(o.id),goal=readiness.assignments.find(a=>a.id===id)?.hex;if(!g||!goal||g.hex===goal)return w;
 // Optional travel load only after the all-force minimum provisioning pass.
 if(!sharedRisk(cur,g.owner).length)cur=service(cur,o,id,x,results,issues,false);
 if(x.stopped)return cur;
 g=by(cur.state.groups,id);let planned={...o,kind:"assemble",target:{type:"hex",id:goal},radius:0,infrastructureReady:true,networkDepots:readiness.routes.find(a=>a.id===id)?.stops??[]},p=C.plan(cur.state,g,planned);let opts=infrastructureOptions(cur,planned,g,p);
 opts=opts.filter(a=>a.admission.ready);if(opts.some(a=>!a.gap)||!opts.length)return cur;
 // Stage a real shipment to the best legal forward depot BEFORE moving.
 for(let a of opts.slice(0,3)){let plan=findChain(cur,a.id,members(cur,g,o),a.gap,g.id);if(!plan)continue;try{const send=sendFor(cur,plan,a.gap);let next=ship(cur,plan.chain,send,x,results);if(next!==cur){cur=next;results.push("Pre-positioned "+send+" food for "+id+" at "+a.id);break}}catch(e){issues.push(id+": forward provisioning held: "+e.message)}}
 return cur
}

function manualNetworkHold(w,n){
 if(!n.activated)return false;return n.lines.some((l,i)=>{if(!l.legs.length)return false;let p=by(data(w).policies,n.policyIds?.[i]);return !p||p.paused||p.from!==l.from||p.quantity!==l.quantity||JSON.stringify(p.paths)!==JSON.stringify(l.legs.map(a=>a.path))})
}
function corridorProblem(w,n){
 const s=w.state,z=index(s),p=data(w),o=by(C.data(w).operations,n.operation);if(!o||o.paused||!requiresInfrastructure(w,o)||manualNetworkHold(w,n))return null;
 if((n.assignments??[]).length!==o.members.length||o.members.some(m=>!n.assignments?.some(a=>a.id===m.id)))return null;
 const approved=(p.projects??[]).filter(j=>n.projects?.includes(j.id)).map(j=>by(s.groups,j.group)).filter(Boolean);
 for(let l of n.lines){let a=z.byId.get(l.from);if(!a||!z.clear(a.owner,a.hex))return "Original producing depot is unavailable";
  let prev=a.owner;for(let leg of l.legs){let host=z.sites.get(leg.to)?.owner??z.hex.get(leg.to)?.owner;
   if(!host||!z.friendly(prev,host)||leg.path.some((h,i)=>!z.pass(prev,z.hex.get(h))||i&&(C.distance(leg.path[i-1],h)!==1||z.blocked.has(edge(leg.path[i-1],h)))))return "A surveyed freight leg lost legal access";
   if(!z.sites.has(leg.to)&&!approved.some(g=>z.canBuild(g.owner,host)&&z.clear(g.owner,leg.to)))return "A planned relay lost authorized construction access";
   prev=host}
 }
 for(let h of n.marchStops??[]){if(!z.sites.has(h)&&!approved.some(g=>z.canBuild(g.owner,z.hex.get(h)?.owner)&&z.clear(g.owner,h)))return "A planned marching stop lost construction access"}
 if(n.activated){let d=deploymentStatus(w,o);if(!d.ready&&/no longer usable|no longer an authorized|lost legal|overbook|source production is insufficient|staging berth is inaccessible|Staging berth capacity|No complete chain/i.test(d.reason))return d.reason;
  if(!d.ready&&(n.shortage?.count??0)>=2&&/Commissioning freight|ration buffer/i.test(d.reason))return "Two supplied-month previews left an actual commissioning or staging shortfall";
 }
 return null
}
function replanCorridors(w,only=null,results=[],issues=[]){
 if(!data(w).enabled||!data(w).build||data(w).autoReplan===false)return w;let cur=w;
 for(let original of data(w).networks??[]){let n=by(data(cur).networks??[],original.id),o=n&&by(C.data(cur).operations,n.operation);if(!n||!o||only&&o.id!==only||n.replan?.turn===cur.state.turn)continue;let reason=corridorProblem(cur,n);if(!reason)continue;
  let revision=n.replan?.revision??0;
  try{
   // Trial cancellation is immutable. Only approved project builders may
   // receive new construction tasks. Preserve exact whole-army berths and
   // real stock/previous journal; do not change diplomacy or source rates.
   let builderIds=(data(cur).projects??[]).filter(j=>n.projects?.includes(j.id)).map(j=>j.group),trial=cancelNetwork(cur,n.id),sourceIds=[...new Set(n.lines.filter((l,i)=>n.policyIds?.[i]&&policyStatus(cur,by(data(cur).policies,n.policyIds[i]),false).available===0).map(l=>l.from))],survey;
   if(n.shortage?.count>=2&&sourceIds.length)try{let q=planOperationNetwork(trial,o.id,{builderIds,fixedAssignments:n.assignments,excludeSources:sourceIds});if(!q.issue&&q.routed===q.operationDemand)survey=q}catch(e){}
   if(!survey)survey=planOperationNetwork(trial,o.id,{builderIds,fixedAssignments:n.assignments});
   ok(!survey.issue&&survey.routed===survey.operationDemand,"Replacement survey is incomplete: "+(survey.issue??survey.routed+"/"+survey.operationDemand));
   const signature=q=>JSON.stringify([q.lines.map(l=>[l.from,l.quantity,l.path]),(q.marchStops??[]).slice().sort()]);
   ok(signature(survey)!==signature(n),"No better legal corridor under existing rights and approved builders");
   let candidate=scheduleParallel(trial,survey),replacement=candidate.logistics.networks.find(a=>a.operation===o.id);ok(replacement,"Replacement network not recorded");
   cur=edit(candidate,p=>{let a=by(p.networks,replacement.id);a.replan={turn:cur.state.turn,revision:revision+1,changed:true,reason:reason.slice(0,1000)}});results.push("Replanned "+o.name+" within existing rights, same army berths; recommissioning required ("+reason+")")
  }catch(e){let message=(reason+"; "+e.message).slice(0,1000);cur=edit(cur,p=>{by(p.networks,n.id).replan={turn:cur.state.turn,revision,changed:false,reason:message}});issues.push(o.name+": automatic corridor replan held: "+message)}
 }
 return cur
}
function observeCorridors(w,only=null){
 if(!data(w).enabled||data(w).autoReplan===false)return w;let observations=[];
 for(let n of data(w).networks??[]){let o=by(C.data(w).operations,n.operation);if(!o||o.paused||!n.activated||only&&o.id!==only||manualNetworkHold(w,n))continue;let d=deploymentStatus(w,o),short=!d.ready&&/Commissioning freight|ration buffer/i.test(d.reason);if(n.shortage?.turn===w.state.turn){if(!short&&n.shortage.count>0)observations.push({id:n.id,turn:w.state.turn,count:0});continue}
  let count=short?(n.shortage?.turn===w.state.turn-1?n.shortage.count+1:1):0;observations.push({id:n.id,turn:w.state.turn,count})
 }return observations.length?edit(w,p=>{for(let a of observations)by(p.networks,a.id).shortage={turn:a.turn,count:a.count}}):w
}

function run(w,options={}){return withMemo(()=>runNow(w,options))}
// trail: {} given to a whole month's run is filled in; given again with untilDay, for the same campaign and options, the
// month up to that day is taken from it instead of being worked out a second time.
function runNow(w,{only=null,operations=true,policies=true,budget=120,stopOnContact=false,untilDay=null,trail=null}={}){
 ok(w.actor===null&&w.state.phase==="orders","Switch to referee in the orders phase");let cur=w,results=[],issues=[],x={remaining:Math.max(1,Math.min(1000,budget)),stopped:false,claims:new Map(),stopOnContact},start=w.state.events.length;
 const contactResult=(contact)=>({next:cur,commands:cur.state.events.length-start,results,issues:[...new Set(issues)],stop:true,stopReason:"Hostile contact at "+contact.hex+"; resolve battle before continuing",contact,risk:[]});
 if(stopOnContact){const contact=S().waiting(cur.state)[0];if(contact)return contactResult(contact)}
 const assigned=()=>cur.state.groups.filter(g=>opFor(cur,g)?.autoLoad&&(!only||opFor(cur,g)?.id===only)).sort((a,b)=>priority(cur,opFor(cur,b).id)-priority(cur,opFor(cur,a).id)||a.id.localeCompare(b.id));
 let cfg,r=null;const known=untilDay!==null&&trail?.days?.get(untilDay);
 if(known){({x,cfg}=trail);x.remaining=known.hooks.remaining;x.stopped=known.hooks.stopped;x.claims=new Map(known.hooks.claims);results=[...known.hooks.results];issues=[...known.hooks.issues];r=C.stopAt(trail.days,untilDay,{stopOnContact})}
 else{
 if(data(cur).enabled&&data(cur).fairRations!==false)cur=rationAllocation(cur,only,x,results,issues);
 if(policies&&!x.stopped)cur=replanCorridors(cur,only,results,issues);
 if(policies&&!x.stopped){for(let n of data(cur).networks??[]){if(n.activated)continue;let z=index(cur.state);if(n.lines.every(l=>l.legs.every(a=>z.sites.has(a.from)&&z.sites.has(a.to)))&&(n.marchStops??[]).every(h=>z.sites.has(h))){try{let old=new Set(data(cur).policies.map(a=>a.id));cur=activateNetwork(cur,n);let added=data(cur).policies.filter(a=>!old.has(a.id)),i=0;cur=edit(cur,p=>{let q=by(p.networks,n.id);q.activated=true;q.policyIds=n.lines.map(l=>l.legs.length?added[i++].id:null)});results.push("Activated recurring deliveries for "+n.id)}catch(e){issues.push(n.id+": "+e.message)}}}
 let urgent= data(cur).enabled&&data(cur).fairRations!==false?projectedRisk(cur):[],urgentDest=new Set(urgent.map(a=>a.site?a.id:cur.state.sites.find(d=>d.hex===by(cur.state.groups,a.id)?.hex)?.id).filter(Boolean));
 const freightHeld=p=>{const d=by(cur.state.sites,p.to);return !urgentDest.has(p.to)&&(!d||sharedRisk(cur,d.owner).length>0)};
 if(urgent.length&&data(cur).policies.some(p=>!p.paused&&freightHeld(p)))issues.push("Discretionary recurring freight held while actual ration deficits remain.");
 let policiesOrdered=data(cur).policies.filter(p=>!p.paused&&(!urgent.length||!freightHeld(p))).sort((a,b)=>b.priority-a.priority||a.id.localeCompare(b.id));let policyRank=new Map(policiesOrdered.map((p,i)=>[p.id,(i+cur.state.turn)%Math.max(1,policiesOrdered.length)]));if(data(cur).fairRations!==false)policiesOrdered.sort((a,b)=>b.priority-a.priority||policyRank.get(a.id)-policyRank.get(b.id));
 for(let tier of [...new Set(policiesOrdered.map(p=>p.priority))])for(let pass=0;pass<(data(cur).fairRations!==false?2:1);pass++)for(let p of policiesOrdered.filter(a=>a.priority===tier)){
   let initial=policyStatus(cur,p,false),other=policiesOrdered.filter(a=>a.id!==p.id&&a.priority===p.priority&&a.from===p.from).reduce((n,a)=>n+Math.max(0,a.quantity-policySent(cur.state,a.id)),0),quota=pass===0&&data(cur).fairRations!==false&&other?Math.min(initial.remaining,Math.ceil(initial.available*initial.remaining/(initial.remaining+other))):initial.remaining;
   let rounds=0;while(rounds++<24){
    if(x.remaining<=0){x.stopped=true;break}let st=policyStatus(cur,p,false);if(!st.remaining||quota<=0)break;
    if(!st.chain){issues.push("Recurring "+p.id+": "+(!st.available?"donor reserve protected":!st.room?"destination storage full":"no permitted stocked relay chain or shared edge capacity")+" ("+st.remaining+" remaining)");break}
    try{let q=Math.min(st.chain.quantity,quota),next=ship(cur,st.chain.chain,q,x,results,p.id);if(next===cur)break;cur=next;quota-=q;results.push("Recurring "+p.id+" delivered "+q+" to "+p.to)}catch(e){issues.push(p.id+": "+e.message);break}
   }
   if(rounds>24){x.stopped=true;issues.push(p.id+": shipment pass limit; preview again")}
  }}
 cfg=data(cur);if(operations&&!x.stopped)cur=repairConstruction(cur,only,results,issues);if(operations&&!x.stopped)cur=splitLarge(cur,only,x,results,issues);
 const inArea=(w,o,id)=>{let g=by(w.state.groups,id),h=o.target?.type==="group"?by(w.state.groups,o.target.id)?.hex:o.target?.id;return !!g&&!!h&&C.distance(g.hex,h)<=o.radius};
 // First cover actual remaining monthly rations for every participating group,
 // then allow moving armies to fill travel reserves. Refills after movement
 // again prioritize the monthly minimum before optional 60-day stockpiles.
 if(cfg.enabled&&cfg.fairRations===false){for(let g of [...assigned(),...(!only?cur.state.groups.filter(g=>!opFor(cur,g)):[])]){cur=service(cur,opFor(cur,g),g.id,x,results,issues,true);if(x.stopped)break}}
 if(operations&&!x.stopped){
  if(cfg.enabled&&cfg.fairRations!==false&&projectedRisk(cur).length)cur=rationAllocation(cur,only,x,results,issues);
  const rationHold=o=>cfg.fairRations!==false&&operationRisk(cur,o);
  x.deployments=new Map(C.data(cur).operations.filter(o=>requiresInfrastructure(cur,o)).map(o=>[o.id,rationHold(o)?{ready:false,reason:"Infrastructure hold: resolve actual current-month ration deficits before dispatching new field forces."}:deploymentStatus(cur,o)]));
  if(cfg.enabled&&!x.stopped)cur=prepareRecruitment(cur,only,x,results,issues);
  const hooks=cfg.enabled?{priority:o=>priority(cur,o.id),members:(w,o)=>orderedMembers(w,o),recruitReady,onMarch:(w,o,id,p)=>recordAdmission(w,o,id,p),before:(w,o,id)=>{if(requiresInfrastructure(w,o)&&!x.deployments.get(o.id)?.ready)return w;let v=service(executeProject(w,o,id,x,results,issues),o,id,x,results,issues,true);if(data(v).projects?.some(j=>j.operation===o.id&&j.done<j.hexes.length)&&!operationRisk(v,o))v=service(v,o,id,x,results,issues,false);return prepareInfrastructureLeg(v,o,id,x,results,issues)},after:(w,o,id)=>service(executeProject(w,o,id,x,results,issues),o,id,x,results,issues,true),adjust:(w,o,g,p)=>adjust(w,o,g,p,x),operation:(w,o,id)=>stageOperation(w,o,id,x,issues),stop:()=>x.stopped,managed:o=>o.autoLoad}:null;
  // A shared-calendar re-run starts from the same state: restore the run's counters and messages.
  if(hooks){const snap={remaining:x.remaining,stopped:x.stopped,claims:new Map(x.claims)},r0=results.length,i0=issues.length;hooks.save=()=>({remaining:x.remaining,stopped:x.stopped,claims:new Map(x.claims),results:[...results],issues:[...issues]});hooks.reset=()=>{x.remaining=snap.remaining;x.stopped=snap.stopped;x.claims=new Map(snap.claims);results.length=r0;issues.length=i0}}
  if(trail&&hooks&&untilDay===null)Object.assign(trail,{x,cfg,days:new Map()});
  r=C.execute(cur,only,hooks,{stopOnContact,untilDay,trail:untilDay===null?trail?.days:null});
 }}
 if(r){cur=r.next;results.push(...r.results);issues.push(...r.issues);if(r.contact)return contactResult(r.contact)}
 if(cfg.enabled&&!x.stopped&&cfg.fairRations!==false)cur=rationAllocation(cur,only,x,results,issues);
 if(cfg.enabled&&!x.stopped)for(let minimum of (cfg.fairRations===false?[true,false]:[false])){for(let g of [...assigned(),...(minimum&&!only?cur.state.groups.filter(g=>!opFor(cur,g)):[])]){let o=opFor(cur,g);if(!minimum&&sharedRisk(cur,g.owner).length)continue;if(!minimum&&cfg.fairRations!==false&&(o&&requiresInfrastructure(cur,o)&&!x.deployments?.get(o.id)?.ready||(cfg.projects??[]).some(j=>j.group===g.id&&j.operation===o?.id&&j.done===j.hexes.length)))continue;cur=service(cur,o,g.id,x,results,issues,minimum);if(x.stopped)break}if(x.stopped)break}
 if(policies&&!x.stopped)cur=observeCorridors(cur,only);
 let risk=cfg.holdDeficit!==false?projectedRisk(cur):[]
 if(risk.length)issues.push("Projected ration deficits after monthly local production/allied draws: "+risk.map(g=>g.id+" "+g.gap).join(", "));
 if(x.stopped)issues.push("Logistics action limit reached. Commit this preview and run another pass before advancing the month.");
 const short=[...risk].sort((a,b)=>b.gap-a.gap||a.id.localeCompare(b.id)),named=short.slice(0,3).map(a=>(a.site?"site ":"")+a.id+" ("+Math.round(a.gap).toLocaleString("en-US")+" short)").join(", ")+(short.length>3?" and "+(short.length-3)+" more":"");
 const stopReason=x.stopped?"Logistics preview action limit; run another pass before advancing":cfg.holdDeficit!==false&&risk.length?"Ration deficit blocks the month: "+named+". Resolve supply (see Alerts) or disable the explicit ration hold for referee-approved risk":null;
 return {next:cur,commands:cur.state.events.length-start,results,issues:[...new Set(issues)],stop:!!stopReason,stopReason,risk}
}
// Who would hold a depot built there: the land's owner, or the builder on enemy or unclaimed land (forward depots).
// Not beside an enemy town, nor where the caller knows of an enemy army (avoid). null where none can be built.
function depotGround(s,faction,avoid=[]){
 const foes=s.factions.filter(f=>rel(s,faction,f)==="hostile"),towns=s.sites.filter(d=>foes.includes(d.owner)&&((d.production??0)>0||d.fort>0)).map(d=>d.hex),friendsOfFoes=o=>rel(s,faction,o)!=="allied"&&foes.some(f=>rel(s,f,o)==="allied"),beside=(hex,list)=>list.some(h=>C.distance(h,hex)<=2);
 return h=>beside(h.id,avoid)?null:h.owner===null||foes.includes(h.owner)?s.forwardDepots&&!beside(h.id,towns)?faction:null:friendsOfFoes(h.owner)?null:h.owner}
// How long these armies could be fed at a hex once they are there, by supply train and any depot on the spot.
// rights: owners whose depots they would be allowed to draw on besides today's; site: a depot not built yet.
// Food the depots' owners need for their own armies is left to them. Uses no enemy position: hostile armies are
// left out, so the answer tells nothing the caller does not know. months is capped at OUTLOOK_MONTHS.
const OUTLOOK_MONTHS=24;
// Finished campaigns are never changed in place, so a list of theirs is filed by id once.
const filed=new WeakMap(),byId=(a,id)=>{let m=filed.get(a);if(!m){m=new Map(a.map(x=>[x.id,x]));filed.set(a,m)}return m.get(id)};
function outlook(w,ids,hex,{rights=[],site=null,sites=site?[site]:[]}={}){
 const s=w.state,gs=ids.map(id=>byId(s.groups,id)).filter(Boolean),g=gs[0];if(!g)return null;const T=s.trains,mine=new Set(ids),hostile=o=>rel(s,g.owner,o)==="hostile",md=s.rules.monthDays;
 const permissions=[...s.permissions.filter(p=>!(p.actor===g.owner&&rights.includes(p.owner))),...rights.map(owner=>({actor:g.owner,owner,transit:true,supply:true}))];
 const view={...s,permissions,groups:s.groups.filter(a=>!hostile(a.owner)),sites:sites.length?[...s.sites,...sites.map((hex,i)=>({id:"planned-depot"+(i||""),hex,owner:(o=>o===null||hostile(o)?g.owner:o)(byId(s.hexes,hex).owner),stock:0,capacity:1,production:0,fort:0}))]:s.sites};
 const need=sum(gs,a=>S().demand(s,a))*md,sources=T?.rangeKm?S().trainSources(view,{...g,hex}):s.sites.filter(d=>d.hex===hex&&supply(view,g.owner,d.owner)).map(d=>({site:d.id,hexes:0})),own=new Map(),from=new Map();
 for(const x of sources){const d=byId(s.sites,x.site),keep=T?Math.max(0,1e8-T.lossPermillePer100km*x.hexes*T.metresPerHex)/1e8:1;if(!d||!keep)continue;const o=own.get(d.owner)??{stock:0,production:0,got:0,gotStock:0};const spare=S().spareFood(s,d,g);o.stock+=spare;o.production+=d.production??0;o.got+=(d.production??0)*keep;o.gotStock+=spare*keep;own.set(d.owner,o)}
 let monthly=0,stock=0;for(const [owner,o] of own){const eat=sum(s.groups.filter(a=>a.owner===owner&&!mine.has(a.id)),a=>S().demand(s,a))*md,left=o.production?Math.max(0,1-eat/o.production):0;const m=o.got*left;monthly+=m;stock+=o.gotStock;if(m||o.gotStock)from.set(owner,m)}
 const months=!need?OUTLOOK_MONTHS:monthly>=need?OUTLOOK_MONTHS:Math.min(OUTLOOK_MONTHS,Math.floor(stock/(need-monthly)));
 return {need,monthly:Math.floor(monthly),stock:Math.floor(stock),months,from:[...from].sort((a,b)=>b[1]-a[1]).map(x=>x[0])}
}
// Where one army could build a depot so that supply trains reach the others at a target: within train range of it,
// close to the way there, on land whose owner allows it or, with forward depots, on enemy land. Asks for food only from neighbours not allied with an
// enemy, and only from those it takes. Returns {hex,owner,cost,rights,outlook} or null.
function supplyBase(w,ids,to,{path=[],rights=[],from=null,minMonths=3,avoid=[]}={}){
 const s=w.state,T=s.trains;if(!T?.haulage)return null;const g=by(s.groups,ids[0]),ground=depotGround(s,g.owner,avoid),reach=Math.floor(T.rangeKm*1000/T.metresPerHex),start=from??g.hex,foes=s.factions.filter(f=>rel(s,g.owner,f)==="hostile"),shy=o=>o===null||foes.includes(o)||rel(s,g.owner,o)!=="allied"&&foes.some(f=>rel(s,f,o)==="allied");
 const ix=new Map(s.hexes.map(h=>[h.id,h])),sites=new Set(s.sites.map(d=>d.hex)),near=h=>path.length?Math.min(...path.map(p=>C.distance(p,h))):0;
 const cells=s.hexes.filter(h=>h.id!==to&&C.distance(h.id,to)<=reach&&s.rules.terrainCost[h.terrain]!=null&&!sites.has(h.id)&&ground(h)!==null).map(h=>({h,keeper:ground(h),off:near(h.id),d:C.distance(h.id,to)})).sort((a,b)=>a.off-b.off||b.d-a.d||a.h.id.localeCompare(b.h.id)).slice(0,10);if(!cells.length)return null;
 let best=null;
 for(const c of cells){
  const around=[...new Set(s.sites.filter(d=>!shy(d.owner)&&d.owner!==g.owner&&rel(s,g.owner,d.owner)!=="allied"&&C.distance(d.hex,c.h.id)<=s.rules.freightRange&&(d.production??0)>0).map(d=>d.owner))],base=[...new Set([...rights,...(c.keeper===g.owner?[]:[c.keeper])])];
  let give=base,o=outlook(w,ids,to,{rights:give,site:c.h.id});
  for(let k=0;k<3&&o.months<OUTLOOK_MONTHS;k++){let pick=null;for(const f of around.filter(f=>!give.includes(f)&&!supply(s,g.owner,f))){const v=outlook(w,ids,to,{rights:[...give,f],site:c.h.id});if(v.months>(pick?.v??o).months)pick={f,v}}if(!pick)break;give=[...give,pick.f];o=pick.v}
  if(o.months<minMonths)continue;const open=[...new Set([...give,...O.passageOwners(s,g.owner,start,c.h.id)])],granted={...s,permissions:[...s.permissions.filter(p=>!(p.actor===g.owner&&open.includes(p.owner))),...open.map(owner=>({actor:g.owner,owner,transit:true,supply:true}))]},r=S().route(granted,g.owner,start,c.h.id);if(!r?.edges)continue;
  const x={hex:c.h.id,owner:c.keeper,cost:r.cost,rights:open,outlook:o};if(!best||o.months>best.outlook.months||o.months===best.outlook.months&&open.length<best.rights.length)best=x;if(best.outlook.months>=OUTLOOK_MONTHS&&best===x)break
 }
 return best
}
// A chain of depots that lets supply trains carry food from further and further off to a force at a target. The first
// is as in supplyBase; each next one lies within a train's leg of the one before, back along the march. At every step it
// takes the place, and the neighbours asked for food, that feed the most. It stops once the force is fed, or when
// another depot adds nothing. planned: places where depots are being
// built already. Returns {depots:[{hex,owner}],rights,outlook,short}; short is the share of a month still gone hungry.
function supplyRoad(w,ids,to,{path=[],rights=[],from=null,way=null,most=5,planned=[],avoid=[]}={}){
 const s=w.state,T=s.trains;path=way?.path??path;if(!T?.haulage||!path.length)return null;const g=by(s.groups,ids[0]),reach=Math.floor(T.rangeKm*1000/T.metresPerHex),leg=s.rules.freightRange,foes=s.factions.filter(f=>rel(s,g.owner,f)==="hostile"),shy=o=>o===null||foes.includes(o)||rel(s,g.owner,o)!=="allied"&&foes.some(f=>rel(s,f,o)==="allied");
 const ground=depotGround(s,g.owner,avoid),keepers=new Map(),keeper=h=>{if(!keepers.has(h.id))keepers.set(h.id,ground(h));return keepers.get(h.id)};
 const start=from??g.hex,ix=new Map(s.hexes.map(h=>[h.id,h])),taken=new Set(s.sites.map(d=>d.hex)),fit=h=>h.id!==to&&!planned.includes(h.id)&&s.rules.terrainCost[h.terrain]!=null&&!taken.has(h.id)&&keeper(h)!==null,line=path.map(id=>ix.get(id)),good=(a,b)=>!b||a.monthly>b.monthly||a.monthly===b.monthly&&a.stock>b.stock;
 // Neighbours with food to spare close to a set of places.
 const givers=hexes=>[...new Set(s.sites.filter(d=>(d.production??0)>0&&d.owner!==g.owner&&!shy(d.owner)&&rel(s,g.owner,d.owner)!=="allied"&&!supply(s,g.owner,d.owner)&&hexes.some(h=>C.distance(h,d.hex)<=leg)).map(d=>d.owner))];
 const ask=(sites,give)=>{let o=outlook(w,ids,to,{rights:give,sites});for(let k=0;k<4&&o.months<OUTLOOK_MONTHS;k++){let pick=null;for(const f of givers(sites).filter(f=>!give.includes(f))){const v=outlook(w,ids,to,{rights:[...give,f],sites});if(good(v,pick?.v??o))pick={f,v}}if(!pick)break;give=[...give,pick.f];o=pick.v}return {o,give}};
 let depots=planned.slice(),give=rights.slice(),o=outlook(w,ids,to,{rights:give,sites:depots}),best={depots,give,o};
 for(let k=0;k<most&&o.months<OUTLOOK_MONTHS;k++){
  const back=depots.slice(planned.length).at(-1)??to,far=k?leg:reach,cells=[];
  // Places on or beside the way back: the ones that gain the most ground.
  for(const h of s.hexes){const d=C.distance(h.id,back);if(d>far||d<2||!fit(h)||k&&C.distance(h.id,to)<=C.distance(back,to))continue;const off=Math.min(...line.map(p=>C.distance(p.id,h.id)));if(off<=(k?3:reach))cells.push({h,score:C.distance(h.id,start)+off})}
  cells.sort((a,b)=>a.score-b.score||a.h.id.localeCompare(b.h.id));let pick=null;
  for(const c of cells.slice(0,6)){const x=ask([...depots,c.h.id],[...new Set([...give,...(keeper(c.h)===g.owner?[]:[keeper(c.h)])])]);if(good(x.o,pick?.o))pick={...x,hex:c.h.id}}
  if(!pick)break;depots=[...depots,pick.hex];give=pick.give;o=pick.o;if(good(o,best.o))best={depots,give,o};
 }
 // Then the way there. The force starts with what it can carry and refills at each month's end from what trains bring;
 // where it would run out, a depot goes up in the stretch before, wherever it helps the most.
 const days=way?.cost??line.length*2,stops=[];for(let d=s.rules.monthDays;d<days;d+=s.rules.monthDays)stops.push(line[Math.min(line.length-1,Math.round(d/days*(line.length-1)))].id);
 const march=(sites,give)=>{let food=2,short=0,low=2,hungry=-1;for(const [i,h] of stops.entries()){const x=outlook(w,ids,h,{rights:give,sites}),got=x.need?(x.monthly+x.stock)/x.need:9;food-=1;if(food+Math.min(got,1)<0||food<=0&&got<1){short+=Math.min(1,1-got);if(hungry<0)hungry=i}food=Math.min(2,Math.max(0,food)+got);low=Math.min(low,food)}return {short,low,hungry}};
 let all=best.depots,rightsNow=best.give,m=march(all,rightsNow);
 while(m.short>0.05&&all.length<planned.length+most+1){
  const before=stops.slice(Math.max(0,m.hungry-2),m.hungry+1),cells=[];
  for(const h of s.hexes){if(!fit(h)||all.includes(h.id))continue;const d=Math.min(...before.map(b=>C.distance(b,h.id)));if(d<=reach-1)cells.push({h,score:Math.min(...line.map(p=>C.distance(p.id,h.id)))*2+d})}
  cells.sort((a,b)=>a.score-b.score||a.h.id.localeCompare(b.h.id));let pick=null;const tried=new Set();
  for(const c of cells){const spot=before.findIndex(b=>C.distance(b,c.h.id)<=reach-1)+"|"+c.h.owner+"|"+Math.floor(c.score/4);if(tried.has(spot)||tried.size>=8)continue;tried.add(spot);
   let give=[...new Set([...rightsNow,...(keeper(c.h)===g.owner?[]:[keeper(c.h)])])],sites=[...all,c.h.id],v=march(sites,give);
   for(let k=0;k<2&&v.short>0.05;k++){let add=null;for(const f of givers([c.h.id]).filter(f=>!give.includes(f))){const z=march(sites,[...give,f]);if(z.short<(add?.z??v).short-1e-9)add={f,z}}if(!add)break;give=[...give,add.f];v=add.z}
   if(!pick||v.short<pick.v.short-1e-9)pick={v,give,sites}}
  if(!pick||pick.v.short>=m.short-1e-9)break;all=pick.sites;rightsNow=pick.give;m=pick.v;
 }
 best={depots:all,give:rightsNow,o:outlook(w,ids,to,{rights:rightsNow,sites:all}),short:m.short};
 // A depot without which the force is fed just as well, because another within the reach of a supply train does the same, is
 // left out. Those further apart stay even so: the road is built from one to the next.
 const own=s.sites.filter(d=>rel(s,g.owner,d.owner)==="allied"||supply(s,g.owner,d.owner)).map(d=>d.hex),legs=best.depots.length-planned.length;
 for(const h of all.slice(planned.length).reverse()){const sites=best.depots.filter(x=>x!==h);if(![...own,...sites].some(x=>C.distance(x,h)<=reach))continue;const o=outlook(w,ids,to,{rights:rightsNow,sites});
  if(o.months<best.o.months||o.months<OUTLOOK_MONTHS&&o.monthly<best.o.monthly)continue;const v=march(sites,rightsNow);if(v.short<=best.short+1e-9)best={...best,depots:sites,o,short:v.short}}
 return {short:best.short,legs,depots:best.depots.filter(h=>!planned.includes(h)).map(hex=>({hex,owner:keeper(ix.get(hex))??ix.get(hex).owner})),rights:best.give,outlook:best.o}
}
// Send an army, or a few, to build that depot: the rights it needs (a referee ruling the caller has shown) and its order.
// The planner starts the work when the army gets there; the army then stays and is fed from it.
function sendBuilder(w,{id,ids=[id],hex,rights=[],name,transportEvidence,evidence,suggested}){
 let cur=w;const faction=by(w.state.groups,ids[0]).owner,owner=by(w.state.hexes,hex).owner;
 for(const o of new Set([...rights,owner])){if(o===faction||o===null||rel(w.state,faction,o)==="hostile")continue;const p=cur.state.permissions.find(p=>p.actor===faction&&p.owner===o),construction=o===owner||!!p?.construction;if(p?.transit&&p.supply&&!!p.construction===construction)continue;
  cur=E.order(cur,{kind:"permission",reason:"Supply depot at "+hex,actor:faction,owner:o,transit:true,supply:true,...(construction?{construction:true}:{}),evidence})}
 return C.add(cur,{name,kind:"reinforce",ids,target:{type:"hex",id:hex},radius:0,autoLoad:true,base:true,suggested,transportEvidence})
}
// P03 M1 gate fixes. Live obligations a donor depot already owes: active recurring freight policies sent
// from it (when logistics runs) plus pending relay-berth reserves there. Used to protect aid.
function obligations(w,siteId){const p=data(w),s=w.state,d=by(s.sites,siteId);if(!d)return 0;const z=index(s);return (p.enabled?sum(p.policies.filter(a=>!a.paused&&a.from===siteId),a=>a.quantity):0)+pendingBerthReserve(w,z,d,null,true)}
// Workspace-level guard for orders that would break live plans; the strategic engine does not see them.
function orderConflicts(w,e){
 if(e?.kind==="demobilize"){const ops=C.data(w).operations.filter(o=>!o.paused&&o.kind!=="mobilize"&&o.members.some(m=>m.id===e.group)),jobs=(data(w).projects??[]).filter(j=>j.group===e.group&&j.done<j.hexes.length&&C.data(w).operations.some(o=>o.id===j.operation));
  if(ops.length||jobs.length)return "Pause or remove "+[...ops.map(o=>o.name),...jobs.map(j=>"construction "+j.id)].join(", ")+" first: "+e.group+" is assigned to it"}
 if(e?.kind==="aid"){const owed=obligations(w,e.from);if((e.committedSP??0)<owed)return "Aid must protect "+owed+" SP the donor depot already owes (active freight and relay berths); pause or reduce those first"}
 return null
}
root.EVSLogistics=Object.freeze({founded,recovery,outlook,supplyBase,supplyRoad,sendBuilder,OUTLOOK_MONTHS,obligations,orderConflicts,BUILD,buildDays,monthEnd,data,validate,buildRight,configure,setPriority,addPolicy,pausePolicy,removePolicy,route,report,policyStatus,planLine,planParallel,planNetwork,planOperationNetwork,requiresInfrastructure,deploymentStatus,cancelNetwork,activateNetwork,scheduleParallel,suggestLines,scheduleRelays,repairConstruction,transitAdmission,replanCorridors,projectedRisk,run,findChain,members,priority});
})(globalThis);
