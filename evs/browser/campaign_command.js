/* EVS v67a — campaign command. Planning metadata only; all state changes use EVS.order. */
(function(root){
"use strict";
const E=root.EVS,O=root.EVSOrders,S=()=>E.context().S,D=()=>E.module("./diplomacy.cjs");
const kinds=["assemble","attack","defend","reinforce","withdraw","mobilize"], labels={assemble:"Assemble",attack:"Attack",defend:"Defend",reinforce:"Reinforce",withdraw:"Withdraw",mobilize:"Mobilize reserves"};
const assert=(x,m)=>{if(!x)throw Error(m)},cp=x=>JSON.parse(JSON.stringify(x)),uniq=a=>new Set(a).size===a.length,txt=x=>typeof x==="string"&&x.trim().length>0&&x.length<=200,nat=x=>Number.isSafeInteger(x)&&x>=0,dir=[[1,0],[-1,0],[0,1],[0,-1],[1,-1],[-1,1]],key=(a,b)=>[a,b].sort().join("|");
const by=(a,id)=>a.find(x=>x.id===id),rel=(s,a,b)=>a===b?"allied":s.relations.find(r=>r.a===a&&r.b===b||r.a===b&&r.b===a)?.kind??"neutral";
const supply=(s,a,b)=>rel(s,a,b)==="allied"||rel(s,a,b)!=="hostile"&&s.permissions.some(p=>p.actor===a&&p.owner===b&&p.supply);
// The coordinates in a hex id, read once: distances are asked for millions of times in a long war.
const spots=new Map(),spot=id=>{let v=spots.get(id);if(!v){v=id.split(",").map(Number);if(spots.size>50000)spots.clear();spots.set(id,v)}return v};
const distance=(a,b)=>{const [q,r]=spot(a),[x,y]=spot(b);return (Math.abs(q-x)+Math.abs(r-y)+Math.abs(q+r-x-y))/2};
function defaults(s){const c=(id,name,prefix)=>({id,name,factions:s.factions.filter(f=>D().profile(f).alignment.startsWith(prefix))});return {schema:"EVS-command-plan-v1",coalitions:[c("good","Good (suggested)","Good"),c("evil","Evil (suggested)","Evil")].filter(x=>x.factions.length),operations:[]}}
function data(w){return w.command??defaults(w.state)}
const mapIds=new WeakMap();
function onMap(s,id){if(!S().trustedImmutable(s.hexes))return s.hexes.some(h=>h.id===id);let ids=mapIds.get(s.hexes);if(!ids)mapIds.set(s.hexes,ids=new Set(s.hexes.map(h=>h.id)));return ids.has(id)}
function validate(s,p){
 assert(p?.schema==="EVS-command-plan-v1"&&Array.isArray(p.coalitions)&&Array.isArray(p.operations),"Invalid campaign command plan");
 assert(p.coalitions.length<=100&&p.operations.length<=500,"Too many campaign plans");
 assert(uniq(p.coalitions.map(c=>c.id))&&uniq(p.operations.map(o=>o.id)),"Duplicate command IDs");
 for(let c of p.coalitions)assert(txt(c.id)&&txt(c.name)&&Array.isArray(c.factions)&&c.factions.length&&uniq(c.factions)&&c.factions.every(f=>s.factions.includes(f)),"Invalid coalition");
 const active=new Set();
 for(let o of p.operations){
  assert(txt(o.id)&&txt(o.name)&&kinds.includes(o.kind)&&typeof o.paused==="boolean"&&typeof o.autoLoad==="boolean"&&(o.autoNetwork===undefined||typeof o.autoNetwork==="boolean")&&(o.deployment===undefined||o.kind==="mobilize"&&o.deployment&&typeof o.deployment==="object")&&(o.finiteMarch===undefined||o.finiteMarch===true&&o.kind==="reinforce"&&o.radius===0&&o.target?.type==="hex"&&!o.autoNetwork)&&(o.base===undefined||o.base===true&&o.kind==="reinforce"&&o.radius===0&&o.target?.type==="hex")&&(o.anywhere===undefined||o.anywhere===true&&o.kind==="attack")&&(o.suggested===undefined||o.suggested===true)&&(o.together===undefined||o.together===true&&o.kind==="attack")&&(o.hungry===undefined||o.hungry===true&&(o.kind==="withdraw"||o.kind==="reinforce"))&&nat(o.createdTurn)&&o.createdTurn<=s.turn&&(o.transportEvidence===undefined||txt(o.transportEvidence)),"Invalid operation");
  assert(Array.isArray(o.members)&&o.members.length&&uniq(o.members.map(x=>x.id))&&o.members.every(x=>txt(x.id)&&s.factions.includes(x.owner)),"Invalid operation participants");
  if(!o.paused)for(let x of o.members){const k=(o.kind==="mobilize"?"site:":"army:")+x.id;assert(!active.has(k),"Participant already assigned to an active operation: "+x.id);active.add(k)}
  if(o.kind==="mobilize"){assert(nat(o.recruits)&&o.recruits>0&&Array.isArray(o.completed)&&uniq(o.completed.map(x=>x.id))&&o.completed.every(x=>o.members.some(m=>m.id===x.id)&&nat(x.quantity)&&x.quantity>0&&x.quantity<=o.recruits&&txt(x.group)&&(x.operation===undefined||txt(x.operation))),"Invalid mobilization");if(o.deployment){const d=o.deployment;assert(d.target&&s.hexes.some(h=>h.id===d.target&&s.rules.terrainCost[h.terrain]!=null)&&Array.isArray(d.requests)&&d.requests.length===o.members.length&&uniq(d.requests.map(q=>q.id))&&d.requests.every(q=>o.members.some(m=>m.id===q.id)&&nat(q.quantity)&&q.quantity>0&&q.quantity<=o.recruits)&&(d.existing===undefined||txt(d.existing))&&o.completed.every(c=>c.quantity===d.requests.find(q=>q.id===c.id)?.quantity&&txt(c.operation)),"Invalid reserve expedition");}}
  else {assert(o.target&&["hex","group"].includes(o.target.type)&&txt(o.target.id)&&nat(o.radius)&&o.radius<=12,"Invalid operation objective");assert(o.target.type==="group"||onMap(s,o.target.id),"Objective is not on this map")}
 }
 for(const o of p.operations.filter(o=>o.deployment)){const d=o.deployment,links=[...(d.existing?[d.existing]:[]),...o.completed.map(c=>c.operation)];assert(uniq(links)&&!links.includes(o.id),"Invalid expedition operation links");for(const id of links){const child=by(p.operations,id),c=o.completed.find(c=>c.operation===id);assert(!child||child.finiteMarch&&child.target.id===d.target&&(!c||child.members.length===1&&child.members[0].id===c.group),"Invalid linked expedition march")}}
 if(p.advice!==undefined)assert(p.advice&&Array.isArray(p.advice.factions)&&uniq(p.advice.factions)&&p.advice.factions.every(f=>s.factions.includes(f))&&Array.isArray(p.advice.skipped)&&p.advice.skipped.length<=200&&p.advice.skipped.every(x=>txt(x?.key)&&nat(x.turn)),"Invalid suggested-orders record");
 if(p.endings!==undefined)assert(Array.isArray(p.endings)&&uniq(p.endings.map(x=>x?.kind))&&p.endings.every(x=>txt(x.kind)&&nat(x.turn)&&x.turn<=s.turn&&nat(x.since)&&x.since<=x.turn),"Invalid record of the war's endings");
 return p
}
function edit(w,fn){assert(w.actor===null,"Switch to referee for campaign command");let p=cp(data(w));fn(p);validate(w.state,p);return {...w,command:p}}
function createCoalition(w,name,factions,id){
 assert(txt(name)&&factions.length,"Name and select coalition factions");
 return edit(w,p=>{let n=1;while(p.coalitions.some(x=>x.id==="coalition-"+n))n++;let c={id:id??"coalition-"+n,name:name.trim(),factions:[...new Set(factions)]};let i=p.coalitions.findIndex(x=>x.id===c.id);if(i>=0)p.coalitions[i]=c;else p.coalitions.push(c)})
}
// Suggested orders that are over stay on the list as a record. A long war leaves four or so a month, and the list holds
// 500 in all, so once it is long those over a year old go. Orders given by hand and unfinished ones always
// stay, and so does a last stand, which a people without towns makes only once.
const LONG_LIST=300,OLD_MONTHS=12;
function forgetOld(p,s){
 if(p.operations.length<LONG_LIST)return;const linked=new Set(p.operations.flatMap(o=>o.deployment?[o.id,o.deployment.existing,...o.completed.map(c=>c.operation)]:[]));
 p.operations=p.operations.filter(o=>!(o.paused&&o.suggested)||linked.has(o.id)||o.name.startsWith("Last stand: ")||o.createdTurn>s.turn-OLD_MONTHS);
}
function add(w,input){
 let s=w.state,kind=input.kind,arr=kind==="mobilize"?s.sites:s.groups;
 assert(kinds.includes(kind)&&txt(input.name)&&Array.isArray(input.ids)&&input.ids.length,"Select operation, name and participants");
 assert(uniq(input.ids)&&input.ids.every(id=>by(arr,id)),"Invalid or duplicate selected participant");
 let target=kind==="mobilize"?null:input.target,radius=kind==="mobilize"?0:input.radius;
 if(kind!=="mobilize"){assert(target?.type==="hex"?s.hexes.some(h=>h.id===target.id):target?.type==="group"&&!!by(s.groups,target.id),"Choose a valid objective");assert(!input.ids.includes(target.id)||target.type!=="group","An army cannot reinforce itself");}
 // A number is not used again: an unfinished depot may still refer to the order that had it.
 return edit(w,p=>{forgetOld(p,s);const used=new Set(p.operations.flatMap(o=>[o.id,...(o.deployment?[o.deployment.existing,...o.completed.map(c=>c.operation)]:[])]));let n=Math.max(0,...[...used].map(id=>+(/^op-(\d+)$/.exec(id)?.[1]??0)))+1;while(used.has("op-"+n))n++;let o={id:"op-"+n,name:input.name.trim(),kind,members:input.ids.map(id=>({id,owner:by(arr,id).owner})),paused:false,autoLoad:input.autoLoad!==false,createdTurn:s.turn,...(input.autoNetwork===true?{autoNetwork:true}:{}),...(input.finiteMarch===true?{finiteMarch:true}:{}),...(input.base===true?{base:true}:{}),...(input.anywhere===true?{anywhere:true}:{}),...(input.suggested===true?{suggested:true}:{}),...(input.together===true?{together:true}:{}),...(input.hungry===true?{hungry:true}:{}),...(txt(input.transportEvidence)?{transportEvidence:input.transportEvidence.trim()}:{})};if(kind==="mobilize"){o.recruits=input.recruits;o.completed=[];if(input.deployment)o.deployment=cp(input.deployment)}else{o.target=cp(target);o.radius=radius}p.operations.push(o)})
}
function pause(w,id,value){return edit(w,p=>{let o=by(p.operations,id);assert(o,"Unknown operation");o.paused=!!value;if(o.deployment)for(const child of [o.deployment.existing,...o.completed.map(c=>c.operation)]){const a=by(p.operations,child);if(a&&a.finiteMarch&&(value||a.members.some(m=>by(w.state.groups,m.id)?.hex!==a.target.id)))a.paused=!!value}})}
function remove(w,id){return edit(w,p=>{const o=by(p.operations,id);assert(o,"Unknown operation");const linked=o.deployment?[o.deployment.existing,...o.completed.map(c=>c.operation)]:[];p.operations=p.operations.filter(o=>o.id!==id&&!linked.includes(o.id))})}
// Take formations out of every active operation so they can be given a new one; an operation left empty is removed.
// Returns the operations that changed so the caller can cancel their supply networks.
function release(w,ids){
 const gone=new Set(ids),changed=data(w).operations.filter(o=>!o.paused&&o.kind!=="mobilize"&&o.members.some(m=>gone.has(m.id))).map(o=>o.id);if(!changed.length)return {next:w,changed};
 return {changed,next:edit(w,p=>{for(const o of p.operations)if(changed.includes(o.id))o.members=o.members.filter(m=>!gone.has(m.id));p.operations=p.operations.filter(o=>o.members.length)})}
}
// An army that comes back from a merge takes up its place in the order it had been carrying out.
function rejoin(w,operation,id){return edit(w,p=>{const o=by(p.operations,operation);if(o&&!o.members.some(m=>m.id===id)&&!p.operations.some(x=>!x.paused&&!o.paused&&x.members.some(m=>m.id===id)))o.members.push({id,owner:by(w.state.groups,id).owner})})}
// A shortcut appears once its place bears a name; without the map module every one is offered.
function shown(s,list){const M=root.EVSMapModel,now=M&&new Map(M.placesNow(s).filter(p=>p[3]==="campaign_objective").map(p=>[p[1]+","+p[2],p[0]]));return list.filter(p=>!now||now.has(p.id)).map(p=>({...p,name:now?.get(p.id)??p.name}))}
let named=null;const namedOn=new WeakMap();
function objectives(s){
 const costs=JSON.stringify(s.rules.terrainCost),was=namedOn.get(s.hexes);if(was?.costs===costs)return shown(s,was.list);
 named??=JSON.parse(E.context().source("v63a_recovered_hydrography.json")).points.filter(p=>p[3]==="campaign_objective").map(([name,q,r])=>({name,id:q+","+r}));
 const ids=new Set(named.map(p=>p.id)),hex=new Map(s.hexes.filter(h=>ids.has(h.id)).map(h=>[h.id,h]));
 const list=named.filter(p=>hex.has(p.id)&&s.rules.terrainCost[hex.get(p.id).terrain]!=null);
 if(S().trustedImmutable(s.hexes))namedOn.set(s.hexes,{costs,list});return shown(s,list)
}
function targetHex(s,o){return o.target.type==="group"?by(s.groups,o.target.id)?.hex:o.target.id}
function participants(w,{kind="assemble",factions=[],center=null,radius=null}={}){
 const arr=kind==="mobilize"?w.state.sites:w.state.groups;
 if(center)assert(w.state.hexes.some(h=>h.id===center)&&nat(radius),"Choose a valid region centre and nonnegative whole-number radius");
 return arr.filter(x=>(!factions.length||factions.includes(x.owner))&&(!center||radius===null||distance(x.hex,center)<=radius))
}
function blockedGroup(s,g,z){return s.engagements.some(e=>e.status==="reserved"&&e.groups.includes(g.id))?"Reserved battle":z.contacts.has(g.hex)||z.sieges.has(g.hex)||S().contacts(s).some(c=>c.hex===g.hex)?"Hostile contact / siege":null}
// Hex neighbours and march costs of one map, shared by every route search on it (the hex list is frozen).
let grids=null;
function grid(s,z){
 const trusted=S().trustedImmutable(s.hexes),sig=trusted?JSON.stringify([s.rules.terrainCost,s.rules.roadCost,s.roads,s.blocked,s.rivers??null]):null;grids??=S().recent(S().RECENT_MAPS);let m=trusted?grids.get(s.hexes):null;if(m?.sig===sig&&m)return m;
 const n=s.hexes.length,at=new Map(s.hexes.map((h,i)=>[h.id,i])),near=new Int32Array(n*6).fill(-1),step=new Float64Array(n*6),roads=new Set(s.roads.map(x=>key(...x))),owners=[...new Set(s.hexes.map(h=>h.owner))],own=new Map(owners.map((o,i)=>[o,i])),owner=Int32Array.from(s.hexes,h=>own.get(h.owner));
 for(let i=0;i<n;i++){const h=s.hexes[i];for(let d=0;d<6;d++){const j=at.get((h.q+dir[d][0])+","+(h.r+dir[d][1]));if(j===undefined)continue;const v=s.hexes[j],ed=key(h.id,v.id);if(z.imp(v)||z.blocked.has(ed))continue;near[i*6+d]=j;step[i*6+d]=(roads.has(ed)?s.rules.roadCost:s.rules.terrainCost[v.terrain])+S().ferry(s,h.id,v.id)}}
 m={sig,at,near,step,owner,owners,roads,trees:new Map()};if(trusted)grids.set(s.hexes,m);return m;
}
// Cheapest march from the army's hex to every hex. The search runs only as far as it is asked about, and armies
// that start from one hex under the same rights and enemy positions share it.
function tree(s,g,z){
 const G=grid(s,z),n=G.owner.length,start=G.at.get(g.hex),denied=G.owners.map(o=>z.denied({owner:o})),stop=[...z.contacts,...z.sieges].map(h=>G.at.get(h)).filter(i=>i!==undefined).sort((a,b)=>a-b),k=start+"|"+denied.map(Number).join("")+"|"+stop.join();
 let t=G.trees.get(k);if(t)return t;
 const best=new Float64Array(n).fill(Infinity),prev=new Int32Array(n).fill(-1),closed=new Uint8Array(n),wall=new Uint8Array(n),cs=[0],is=[start];best[start]=0;for(const i of stop)wall[i]=1;
 function push(c,v){let i=cs.length;cs.push(c);is.push(v);while(i){const p=(i-1)>>1;if(cs[p]<=c)break;cs[i]=cs[p];is[i]=is[p];i=p;cs[i]=c;is[i]=v}}
 function pop(){const v=is[0],c=cs.pop(),x=is.pop();if(cs.length){let i=0;cs[0]=c;is[0]=x;while(2*i+1<cs.length){let j=2*i+1;if(j+1<cs.length&&cs[j+1]<cs[j])j++;if(cs[j]>=c)break;cs[i]=cs[j];is[i]=is[j];i=j;cs[i]=c;is[i]=x}}return v}
 function reach(target){while(!closed[target]&&cs.length){const i=pop();if(closed[i])continue;closed[i]=1;if(i!==start&&wall[i])continue;
  for(let e=i*6;e<i*6+6;e++){const j=G.near[e];if(j<0||closed[j]||denied[G.owner[j]])continue;const c=best[i]+G.step[e];if(c<best[j]){best[j]=c;prev[j]=i;push(c,j)}}}return closed[target]===1}
 const has=id=>{const i=G.at.get(id);return i!==undefined&&reach(i)};
 t={ds:{has,get:id=>has(id)?best[G.at.get(id)]:undefined},path:id=>{if(!has(id))return null;const a=[];for(let i=G.at.get(id);i>=0;i=prev[i])a.push(s.hexes[i].id);return a.reverse()},cost:(a,b)=>(G.roads.has(key(a,b))?s.rules.roadCost:s.rules.terrainCost[z.ix.get(b).terrain])+S().ferry(s,a,b)};
 if(G.trees.size>=64)G.trees.delete(G.trees.keys().next().value);G.trees.set(k,t);return t;
}
function timing(s,g,path,cost){let mp=g.spent,md=g.marchDays,days=0,months=0;for(let i=1;i<path.length;i++){let n=cost(path[i-1],path[i]);if(mp+n>s.rules.movement||md+n>s.rules.monthDays){days+=s.rules.monthDays-md;mp=0;md=0;months++}days+=n;mp+=n;md+=n}return {days,months,rest:s.rules.monthDays-md}}
function localDepot(s,g){let d=s.sites.find(d=>d.hex===g.hex&&d.stock>0&&supply(s,g.owner,d.owner)&&!S().contacts(s).some(c=>c.hex===g.hex)&&!s.sieges.some(z=>z.site===d.id&&z.status==="active"&&d.owner!==g.owner));return d}
// How often an army has fallen back this month, and in the month before.
function fellBack(s,id){const n=[0,0];let m=0;for(let i=s.events.length-1;i>=0&&m<2;i--){const e=s.events[i];if(e.kind==="end-month")m++;else if(e.kind==="retreat"&&e.group===id)n[m]++}return n}
// An army is fast when more than half of its fit people ride or drive chariots (gameplay parameter). Riders without a fit mount walk.
function fast(s,g){
 const cs=new Map(s.roster.cohorts.map(c=>[c.id,c]));let people=0,riders=0,mounts=0,crews=0;
 for(const l of s.roster.lots){if(l.place!=="group:"+g.id||l.status!=="ready")continue;const c=cs.get(l.cohortId);if(!c)continue;
  if(c.domain==="creature"&&c.kind==="pairedMount")mounts+=l.quantity;
  if(c.domain!=="personnel"||c.kind==="administrative")continue;people+=l.quantity;
  if(["HC","LC","CA"].includes(c.code?.slice(1)))riders+=l.quantity;else if(c.kind==="crew"&&/^chariot/.test(c.profile))crews+=l.quantity}
 return 2*(Math.min(riders,mounts)+crews)>people;
}
// A fleeing army fights one pursuit battle a month at most (owner decision, 23 December 2026). One that fell back
// this month can be caught again only by a faster army, and only if that first meeting was not itself the pursuit.
function outOfReach(s,g,id){
 const [now,before]=fellBack(s,id);if(!now)return null;const foe=by(s.groups,id);
 if(now>1||before)return "The enemy army has been caught once already and got away this month. The chase goes on next month.";
 return foe&&fast(s,g)&&!fast(s,foe)?null:"The enemy army got away this month, and only a faster army could catch it again. The chase goes on next month.";
}
function fullPath(s,g,o){
 let target=targetHex(s,o),z=O.accessDiagnostic(s,g.owner);if(!target||!z.ix.has(target))return {problem:"Objective or reinforcement army no longer exists"};
 if(o.kind==="attack"&&o.target.type==="group"&&g.hex!==target){const problem=outOfReach(s,g,o.target.id);if(problem)return {problem,target}}
 const block=blockedGroup(s,g,z);if(block&&o.kind!=="withdraw")return {problem:block,contact:true,target};
 // anywhere: a pursuit that goes on when the enemy crosses a third people's land (set by suggested orders).
 // A hostile army may be attacked wherever it stands; entering a third country still needs passage (z.denied).
 if(o.kind==="attack"&&o.radius===0&&g.hex!==target&&(o.target.type!=="hex"&&!o.anywhere||!z.contacts.has(target))){const owner=z.ix.get(target).owner;if(owner&&rel(s,g.owner,owner)!=="hostile")return {problem:"Attack requires an explicit hostile relationship with "+owner+", or an enemy army there. Review diplomacy.",target}}
 if(o.kind!=="attack"&&o.kind!=="withdraw"&&z.contacts.has(target)&&o.radius===0)return {problem:"Objective is a hostile contact. Choose Attack or another staging hex.",target};
 const eligible=h=>!z.imp(h)&&!z.denied(h)&&(o.kind==="attack"&&o.radius===0||!z.contacts.has(h.id)&&!z.sieges.has(h.id)&&(o.base===true||o.finiteMarch===true||rel(s,g.owner,h.owner)!=="hostile")); // a march ordered by hand, or an army sent to build a depot, may stop on open enemy land
 if(!block&&distance(g.hex,target)<=o.radius&&eligible(z.ix.get(g.hex)))return {target,stage:g.hex,arrived:true,cost:0,months:0};
 if(block&&o.kind==="withdraw"){
  if(block==="Reserved battle")return {problem:block,contact:true,target};
  const h=z.ix.get(g.hex),open=x=>!z.imp(x)&&!z.denied(x)&&!z.contacts.has(x.id)&&!z.sieges.has(x.id)&&!s.sites.some(d=>d.hex===x.id),safe=dir.map(([q,r])=>z.ix.get((h.q+q)+","+(h.r+r))).filter(x=>x&&(eligible(x)||open(x))&&!z.blocked.has(key(g.hex,x.id))).sort((a,b)=>(b.id===target)-(a.id===target)||eligible(b)-eligible(a)||distance(a.id,target)-distance(b.id,target)||a.id.localeCompare(b.id));
  return safe.length?{target,retreat:safe[0].id,problem:null}:{target,problem:"No safe retreat hex",contact:true}
 }
 const t=tree(s,g,z),cells=(o.radius?[...z.ix.values()].filter(h=>distance(h.id,target)<=o.radius):[z.ix.get(target)]).filter(eligible);
 const ranked=cells.filter(h=>t.ds.has(h.id)).sort((a,b)=>t.ds.get(a.id)-t.ds.get(b.id)||distance(a.id,target)-distance(b.id,target)||a.id.localeCompare(b.id));
 if(!ranked.length){let nearest=cells.sort((a,b)=>distance(g.hex,a.id)-distance(g.hex,b.id))[0],dest=nearest?.id??target;return {target,problem:O.routeDiagnosis(s,g.owner,g.hex,dest)}}
 let stage=ranked[0].id,path=t.path(stage),eta=timing(s,g,path,t.cost);
 return {target,stage,path,tree:t,z,cost:t.ds.get(stage),months:eta.months,days:eta.days,rest:eta.rest}
}
// Supply trains: an army must not end its month's march on a hex no train can feed unless it still carries
// a full month of food after the march; otherwise it stops at the last fed hex of the march (or holds).
// A hex is train-fed when its depots in range, after haulage loss, plus the food still carried on
// arrival cover a full month's rations (the engine draws trains first, then carried food).
// Train food a depot can still give: its stock less what other formations planning this month have already
// counted on (trainClaims). With haulage the sources include depots reached through the depot network.
let trainClaims=null;
const siteIds=new WeakMap();
function siteOf(s,id){let m=siteIds.get(s.sites);if(!m||m.size!==s.sites.length)siteIds.set(s.sites,m=new Map(s.sites.map(d=>[d.id,d])));return m.get(id)}
function trainBase(s,d,g){return S().spareFood(s,d,g)}
// What all of them count on together is kept beside the list, by depot: it is asked for at every hex of every march.
const claimSums=new WeakMap();
function claimedBy(siteId,except){return trainClaims?(claimSums.get(trainClaims)?.get(siteId)??0)-(trainClaims.get(except)?.get(siteId)??0):0}
function setClaim(id,m){let sums=claimSums.get(trainClaims);if(!sums)claimSums.set(trainClaims,sums=new Map());for(const [k,n] of trainClaims.get(id)??[])sums.set(k,sums.get(k)-n);for(const [k,n] of m)sums.set(k,(sums.get(k)??0)+n);trainClaims.set(id,m)}
function trainKeep(T,hexes){return Math.max(0,1e8-T.lossPermillePer100km*hexes*T.metresPerHex)/1e8}
// A hex is train-fed when its depots in range, after haulage loss and other formations' claims, plus the
// food still carried on arrival cover a full month's rations (the engine draws trains first, then carried food).
function trainFed(s,g,h,leftDays=0){const demand=S().demand(s,g),T=s.trains;let got=Math.max(0,leftDays)*demand;for(const x of S().trainSources(s,{...g,hex:h})){const d=siteOf(s,x.site);if(d)got+=Math.max(0,trainBase(s,d,g)-claimedBy(d.id,g.id))*trainKeep(T,x.hexes)}return got>=demand*s.rules.monthDays}
// Record what a formation at hex h will draw from trains this month (nearest first, as the engine does). Raiders and scouts (light) march on
// what they carry and count on no trains.
function claimTrains(s,g,h){if(!trainClaims||!s.trains?.rangeKm||g.light)return;const T=s.trains,m=new Map();let left=S().demand(s,g)*s.rules.monthDays;
 if(s.sites.some(d=>d.hex===h&&d.owner===g.owner))left=0;
 for(const x of S().trainSources(s,{...g,hex:h})){if(left<=0)break;const d=siteOf(s,x.site),k=trainKeep(T,x.hexes);if(!d||!k)continue;const take=Math.min(Math.max(0,trainBase(s,d,g)-claimedBy(d.id,g.id)),Math.ceil(left/k));if(take>0){m.set(d.id,take);left-=take*k}}
 setClaim(g.id,m)}
function trainTrim(s,g,p,cost){
 if(!s.trains?.rangeKm||g.light||p.problem||p.arrived||p.retreat||!p.segment?.length)return p;const demand=S().demand(s,g);if(!demand)return p;
 const carry=Math.floor(g.stock/demand),at=[g.hex,...p.segment];let spent=0;const steps=[];for(let i=1;i<at.length;i++){spent+=cost(at[i-1],at[i]);steps.push(spent)}
 // A leg that ends at its own staging depot is provisioned there by the logistics service.
 if(carry-steps.at(-1)>=s.rules.monthDays||at.at(-1)===p.waypoint&&s.sites.some(d=>d.hex===p.waypoint&&d.owner===g.owner)||trainFed(s,g,at.at(-1),carry-steps.at(-1)))return p;
 for(let k=p.segment.length-1;k>=1;k--)if(trainFed(s,g,p.segment[k-1],carry-steps[k-1]))return {...p,segment:p.segment.slice(0,k),spent:p.spent!==undefined?steps[k-1]:undefined,waypoint:null,trainHold:true};
 return trainFed(s,g,g.hex,carry)?{...p,segment:[],problem:"Holding where the supply train reaches: the next fed hex is beyond the food carried. A forward depot would let it go on."}:p
}
// An attack that reaches its target this month with the rest of the month's food in hand needs no fed hex to stop on:
// the whole stack goes in together instead of the best-fed army arriving alone.
// So does the army sent to build a supply depot for it (base).
const MUSTER_HEXES=6,MUSTER_SHARE=2/3; // gameplay parameters
const lands=o=>o.kind==="attack"&&o.radius===0||o.base===true;
function landsThisMonth(s,g,o,p){return lands(o)&&!p.problem&&!!p.segment?.length&&p.segment.at(-1)===targetHex(s,o)&&g.stock>=S().demand(s,g)*Math.max(0,s.rules.monthDays-g.marchDays)}
// hungry: an army falling back that nothing can feed where it stands marches on without food, at the engine's price in
// soldiers, instead of starving on the spot.
function plan(s,g,o){
 const p=planFed(s,g,o);if(!o.hungry||!p.path||!/^(Supply gap|Carried food|Movement or carried food)/.test(p.problem??"")||localDepot(s,g)||trainFed(s,g,g.hex,p.foodDays))return p;
 const segment=[],budget=Math.min(s.rules.movement-g.spent,s.rules.monthDays-g.marchDays);let spent=0;
 for(let i=1;i<p.path.length;i++){const c=p.tree.cost(p.path[i-1],p.path[i]);if(c+spent>budget)break;spent+=c;segment.push(p.path[i])}
 return segment.length?{...p,problem:null,segment,spent,waypoint:p.stage,hungry:true}:p;
}
function planFed(s,g,o){
 const f=fullPath(s,g,o),demand=S().demand(s,g),foodDays=demand?Math.floor(g.stock/demand):0;
 if(f.problem||f.arrived||f.retreat)return {...f,foodDays};
 if(!demand)return {...f,problem:"No physical ration-consuming group",foodDays};
 if(!txt(o.transportEvidence)&&S().groupLots(s,g.id).some(l=>!["inactive","dead","destroyed","missing","unassessed"].includes(l.status)&&S().cohort(s,l.cohortId)?.domain==="hardware"))return {...f,problem:"Hardware transport needs explicit evidence in Advanced Orders",foodDays};
 const trained=!!s.trains?.rangeKm,fedMemo=new Map(),fed=(h,left)=>{const k=h+"|"+left;if(!fedMemo.has(k))fedMemo.set(k,trainFed(s,g,h,left));return fedMemo.get(k)};
 const d=s.sites.find(d=>d.hex===f.stage&&supply(s,g.owner,d.owner)&&d.stock>=demand*f.rest),need=f.days+(g.light||d&&o.autoLoad?0:lands(o)&&f.months===0||o.base?f.rest:Math.max(f.rest,15)); // an attack that lands this month needs this month's food, no more; so does an army that builds its own depot there
 let p=f.path,waypoint=f.stage,legDays=f.days,trainHop=false;
 if(need>foodDays){
  if(!o.autoLoad)return {...f,problem:"Carried food insufficient for a provisioned leg; enable local resupply or load in Advanced Orders.",foodDays};
  // Supply trains: hop to the farthest hex on the route, within carried food, that a train can feed.
  // Short of the destination the depots in range must cover the month on their own, so trains can also refill the
  // carried reserve there; carried food alone would only march the army into a dead end.
  const hop=trained?(()=>{for(let j=f.path.length-1;j>0;j--){const q=f.path.slice(0,j+1);{const t=timing(s,g,q,f.tree.cost).days;if(t<=foodDays&&fed(f.path[j],j===f.path.length-1?foodDays-t:0))return q}}return null})():null;
  if(hop){p=hop;waypoint=hop.at(-1);legDays=timing(s,g,p,f.tree.cost).days;trainHop=true}else{
  const candidates=s.sites.filter(d=>d.hex!==g.hex&&d.hex!==f.stage&&d.stock>=demand*10&&supply(s,g.owner,d.owner)&&!f.z.contacts.has(d.hex)&&!f.z.sieges.has(d.hex)&&distance(d.hex,f.stage)<distance(g.hex,f.stage)).map(d=>({d,p:f.tree.path(d.hex)})).filter(x=>x.p&&timing(s,g,x.p,f.tree.cost).days<=foodDays).sort((a,b)=>distance(a.d.hex,f.stage)-distance(b.d.hex,f.stage)||f.tree.ds.get(a.d.hex)-f.tree.ds.get(b.d.hex));
  if(!candidates.length)return {...f,problem:"Supply gap: needs "+need+" ration-days for the destination, carries "+foodDays+"; no nearer stocked eligible depot in range.",foodDays};
  p=candidates[0].p;waypoint=candidates[0].d.hex;legDays=timing(s,g,p,f.tree.cost).days}
 }
 const segment=[];let spent=0,budget=Math.min(s.rules.movement-g.spent,s.rules.monthDays-g.marchDays,foodDays);
 for(let i=1;i<p.length;i++){let c=f.tree.cost(p[i-1],p[i]);if(c+spent>budget)break;spent+=c;segment.push(p[i])}
 return {...f,foodDays,segment,spent,waypoint,legDays,trainHop,problem:segment.length?null:"Movement or carried food exhausted for this month."}
}
// Foot soldiers waiting at home, by settlement. The roster of a campaign is frozen, so its lots are gone through once.
const foot=new WeakMap();
function footAt(s){
 const lots=s.roster.lots,known=foot.get(lots);if(known?.cohorts===s.roster.cohorts)return known.at;
 const cs=new Map(s.roster.cohorts.map(c=>[c.id,c])),at=new Map();
 for(const l of lots){if(l.status!=="inactive"||l.package||!l.place?.startsWith("site:"))continue;const c=cs.get(l.cohortId);if(c?.domain!=="personnel"||c.kind!=="ordinary"||c.roleStockId||!["HI","LI","AR","PH","LE","HO"].includes(c.code?.slice(1)))continue;const a=at.get(l.place);if(a)a.push(l);else at.set(l.place,[l])}
 if(Object.isFrozen(lots))foot.set(lots,{cohorts:s.roster.cohorts,at});return at;
}
function eligibleFoot(s,d){return (footAt(s).get("site:"+d.id)??[]).filter(l=>l.owner===d.owner)}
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
// On the shared calendar, operations of equal priority act in formation-id order within a day,
// so the outcome never depends on which operation was created first.
const firstId=o=>o.members.map(m=>m.id).sort()[0]??o.id;
// Attacks on the same enemy army by peoples not at war with each other are one hunt: whoever can catch it this month fights in one battle.
const hunts=o=>o.kind==="attack"&&o.radius===0&&o.target.type==="group";
// So are suggested attacks by allies on the same place, a relief of a besieged ally above all.
const joint=o=>o.suggested&&o.kind==="attack"&&o.radius===0&&o.target.type==="hex";
const together=(s,a,b)=>a.id===b.id||a.target.id===b.target.id&&(hunts(a)&&hunts(b)&&a.members.every(x=>b.members.every(y=>rel(s,x.owner,y.owner)!=="hostile"))||joint(a)&&joint(b)&&a.members.every(x=>b.members.every(y=>rel(s,x.owner,y.owner)==="allied")));
// An army on the march this month is not waited for: it could slip away while the others come up.
function marching(s,id){for(let i=s.events.length-1;i>=0;i--){const e=s.events[i];if(e.kind==="end-month"||e.kind==="retreat"&&e.group===id)return false;if(e.kind==="march"&&e.group===id)return true}return false}
// enough(state): asked after each army; once it says yes the pass may end, because its result will not be used.
function executeOnce(w,only=null,hooks=null,{stopOnContact=false,capOf=null,since=0,enough=null}={}){
 assert(w.actor===null&&w.state.phase==="orders","Switch to referee in the orders phase");let current=w,results=[],issues=[],commands=0,contact=stopOnContact?S().waiting(w.state)[0]:null;
 // A force under one attack order, or hunting one enemy army, arrives together: when its first army meets the enemy at the objective, the others
 // that can reach the same hex by the same march day still do. Nobody else moves, and no later day is used.
 let joining=null;
 const halt=o=>!!contact&&(!joining||!o||!together(current.state,joining.op,o))||!!hooks?.stop();
 const checkContact=()=>{if(stopOnContact)contact=S().waiting(current.state)[0]??null;return !!contact};
 const push=(o,id,action)=>{results.push(o.name+" · "+id+" — "+action)};
 // Every present formation first claims the train food it would draw where it stands now.
 trainClaims=w.state.trains?.rangeKm?new Map():null;if(trainClaims)for(const g of w.state.groups)if(S().present(w.state,g)&&S().demand(w.state,g))claimTrains(w.state,g,g.hex);
 function apply(o,e){current=E.order(current,{...e,reason:"Campaign command "+o.id+" ("+o.kind+"): "+o.name});commands++}
 function local(o,id){let s=current.state,g=by(s.groups,id);if(!o.autoLoad||!g||g.stock>=g.capacity)return;let d=localDepot(s,g);if(!d)return;let n=Math.min(S().spareFood(s,d,g),g.capacity-g.stock);if(n>0){apply(o,{kind:"load",group:id,site:d.id,quantity:n});push(o,id,"Loaded "+n+" food at "+(d.name??d.id))}}
 // The armies of one attack that can all reach the target this month wait for the last of them one step short of it.
 const strike=new Map();if(capOf){const attacks=data(w).operations.filter(o=>!o.paused&&o.kind==="attack"&&o.radius===0&&(!only||o.id===only)),due=new Map();
  for(const o of attacks)if(o.members.length>1||(hunts(o)||joint(o))&&attacks.some(x=>x!==o&&together(w.state,x,o))){let last=0;
   for(const m of o.members){const g=by(w.state.groups,m.id);if(!g||g.owner!==m.owner||distance(g.hex,targetHex(w.state,o)??g.hex)>w.state.rules.monthDays)continue;const p=plan(w.state,g,o);if(landsThisMonth(w.state,g,o,p))last=Math.max(last,Math.max(g.clock??g.marchDays,since)+p.spent)}if(last)due.set(o,last)}
  for(const o of due.keys()){const alone=hunts(o)&&marching(w.state,o.target.id);strike.set(o.id,Math.max(...[...due].filter(([x])=>x===o||!alone&&together(w.state,x,o)).map(x=>x[1])))}}
 // An offensive of several armies that was suggested, or that armies joined from elsewhere (together), gathers a few days' march from its goal, so that they do not come up one by
 // one and get beaten one by one: nobody goes nearer before most of the force is up.
 const gathers=(o,s)=>{if(!o.suggested&&!o.together||o.kind!=="attack"||o.radius!==0||o.target.type!=="hex")return false;let near=0,all=0;
  const force=joint(o)?data(current).operations.filter(x=>x===o||x.id===o.id||!x.paused&&together(s,x,o)).flatMap(x=>x.members):o.members;if(force.length<2)return false;
  for(const m of force){const g=by(s.groups,m.id);if(!g||g.owner!==m.owner)continue;const n=S().demand(s,g);all+=n;if(distance(g.hex,o.target.id)<=MUSTER_HEXES+2)near+=n}return near<all*MUSTER_SHARE};
 operations: for(let o of data(w).operations.filter(o=>!o.paused&&(!only||o.id===only)).sort((a,b)=>(hooks?.priority(b)??0)-(hooks?.priority(a)??0)||(capOf?firstId(a).localeCompare(firstId(b)):0))){
  for(let m of (hooks?.members?hooks.members(current,o):o.members)){
   if(halt(o)){if(joining)continue operations;break operations}
   if(enough?.(current.state))break operations;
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
    if(!joining&&!blockedGroup(s,a,O.accessDiagnostic(s,a.owner))){if(hooks?.managed(o))current=hooks.before(current,o,m.id);else local(o,m.id)}
    let planned=hooks?.managed(o)?hooks.operation(current,o,m.id):o;if(planned.deploymentHold){issues.push(o.name+" - "+m.id+": "+planned.deploymentHold);continue}let iter=0;while(iter++<12){if(halt(o))break operations;s=current.state;a=by(s.groups,m.id);let p=plan(s,a,planned);if(hooks?.managed(o))p=hooks.adjust(current,planned,a,p);if(!landsThisMonth(s,a,planned,p))p=trainTrim(s,a,p,(x,y)=>S().edge(s,x,y));
     if(!p.arrived&&!p.retreat&&!p.problem&&p.segment?.length&&gathers(o,s)){let k=0;while(k<p.segment.length&&(distance(p.segment[k],o.target.id)>=MUSTER_HEXES||distance(p.segment[k],o.target.id)>distance(k?p.segment[k-1]:a.hex,o.target.id)))k++;
      if(!k)p={...p,problem:"Waiting for the rest of the force before the attack."};else if(k<p.segment.length){const segment=p.segment.slice(0,k);let at=a.hex,spent=0;for(const h of segment){spent+=S().edge(s,at,h);at=h}p={...p,segment,spent,waypoint:null}}}
     claimTrains(s,a,p.segment?.length&&!p.problem?p.segment.at(-1):a.hex);
     // Shared calendar (P06): march only up to today's march day; the rest waits for later days.
     // A formation's calendar clock: it cannot start before the shared elapsed day (time it sat idle is gone).
     const t0=Math.max(a.clock??a.marchDays,since),timed=a.clock!==undefined||t0!==a.marchDays;
     if((capOf||timed)&&!p.arrived&&!p.retreat&&!p.problem&&p.segment?.length){const lim=capOf?capOf(m.id):s.rules.monthDays;let t=t0,at=a.hex,k=0;for(const h of p.segment){const c=S().edge(s,at,h);if(t+c>lim||h===targetHex(s,o)&&lim<(strike.get(o.id)??0))break;t+=c;at=h;k++}
      if(k<p.segment.length){if(!k)break;p={...p,segment:p.segment.slice(0,k),spent:t-t0,waypoint:null}}}
     if(joining&&(p.arrived||p.retreat||p.problem||p.segment?.at(-1)!==joining.hex))break;
     if(p.arrived){push(o,m.id,"At objective "+a.hex);break}
     if(p.retreat){apply(o,{kind:"retreat",group:m.id,to:p.retreat});push(o,m.id,"Retreated to "+p.retreat);if(checkContact())break operations;continue}
     if(p.problem){issues.push(o.name+" · "+m.id+": "+p.problem);break}
     apply(o,{kind:"march",group:m.id,path:p.segment,...(p.hungry?{hungry:true}:{}),...(timed?{depart:t0}:{}),...(o.transportEvidence?{transportEvidence:o.transportEvidence}:{})});if(hooks?.onMarch)current=hooks.onMarch(current,planned,m.id,p);
     let next=by(current.state.groups,m.id);push(o,m.id,"Marched "+p.spent+" MP to "+next.hex+" ("+Math.floor(next.stock/S().demand(current.state,next))+" ration-days remain)");
     if(joining)break;
     if(checkContact()&&capOf&&o.kind==="attack"&&next.hex===targetHex(current.state,o)&&contact.hex===next.hex){joining={op:o,hex:next.hex};issues.push("Hostile contact at "+contact.hex+" - resolve battle before continuing");break}
     if(contact){issues.push("Hostile contact at "+contact.hex+" - resolve battle before continuing");break operations}
     let z=O.accessDiagnostic(current.state,next.owner);if(blockedGroup(current.state,next,z)){issues.push(o.name+" · "+m.id+": hostile contact at "+next.hex+" — resolve battle/siege before continuing");break}
     if(hooks?.managed(o))current=hooks.after(current,o,m.id);else local(o,m.id);
     if(next.hex===p.stage){push(o,m.id,"Reached staging hex "+next.hex);break}
     if(next.hex!==p.waypoint||next.spent>=current.state.rules.movement)break
    }
   }catch(e){issues.push(o.name+" · "+m.id+": "+e.message)}
  }
  if(joining&&!hunts(joining.op)&&!joint(joining.op))break;
 }
 if(joining)contact=S().contacts(current.state).find(c=>c.hex===joining.hex)??contact;
 return {next:current,commands,results,issues,...(contact?{contact}:{})}
}
// One deterministic month for all ordered formations (P06 shared calendar). Operations are
// first worked out in priority order. If no marching formation passed within one hex of a hostile
// one, that single run stands. Otherwise the month is replayed day by day:
// on each march day every formation may march only up to that day (in priority order within the
// day; equal priorities in formation-id order), so armies move side by side and meet where and when their timings bring them together,
// not where the processing order put them. Unused march days stay available after a stop.
function mayMeet(s){
 // Hexes each formation held during the single pass: where it started and every hex it marched
 // through. Hostile formations whose hexes come within one hex of each other may have met at a
 // different time than the processing order suggests, so only then is the day-by-day replay run.
 const held=new Map(s.groups.filter(g=>S().present(s,g)).map(g=>[g.id,new Set([g.hex])])),moved=new Set();
 const owner=new Map(s.groups.map(g=>[g.id,g.owner]));let read=s.events.length,met=false;
 // Hexes are only ever added, so the answer can be asked for during the pass: a yes stays a yes.
 return r=>{if(met)return true;const fresh=new Set();
  for(;read<r.events.length;read++){const e=r.events[read],h=held.get(e.group);if(!h)continue;const xs=e.kind==="march"?e.traversed??[]:e.kind==="retreat"?[e.to]:[];if(xs.length){moved.add(e.group);fresh.add(e.group)}for(const x of xs)h.add(x)}
  for(const a of fresh)for(const [b,hb] of held){if(a===b||rel(s,owner.get(a),owner.get(b))!=="hostile")continue;
   for(const x of held.get(a))for(const y of hb)if(distance(x,y)<=1)return met=true}
  return false};
}
// trail: a Map to be filled with how things stood after each march day, so that the same month cut off at one of
// those days (stopAt) need not be marched again.
function execute(w,only=null,hooks=null,{stopOnContact=false,chronology=true,untilDay=null,trail=null}={}){
 if(!chronology||S().waiting(w.state).length){const md=w.state.rules.monthDays;return executeOnce(w,only,hooks,{stopOnContact,since:Math.max(0,Math.min(md,(w.recon?.cursor??-1)-w.state.turn*md))})}
 // P11: untilDay stops every formation at that march day (an actionable sighting freezes the month there).
 const last=untilDay??w.state.rules.monthDays,md=w.state.rules.monthDays,since=Math.max(0,Math.min(md,(w.recon?.cursor??-1)-w.state.turn*md));
 if(untilDay===null){const meets=mayMeet(w.state),first=executeOnce(w,only,hooks,{stopOnContact,since,enough:meets});if(!meets(first.next.state))return {...first,calendar:{mode:"single pass",days:null,meeting:null}};hooks?.reset?.()}
 let cur=w,commands=0,results=[],issues=[],meeting=null,day=0;const marched=new Map();
 for(day=1;day<=last;day++){
  if(day<=since)continue;const r=executeOnce(cur,only,hooks,{stopOnContact,capOf:()=>day,since});commands+=r.commands;
  for(const e of r.next.state.events.slice(cur.state.events.length))if(e.kind==="march"&&e.traversed?.length){const g=r.next.state.groups.find(x=>x.id===e.group);marched.set(e.group,{hex:g.hex,day:g.marchDays})}
  for(const x of r.results)if(!/ — Marched /.test(x)&&!results.includes(x))results.push(x);{const key=x=>x.split(": ")[0],fresh=new Set(r.issues.map(key));issues=issues.filter(x=>!fresh.has(key(x)));for(const x of r.issues)if(!issues.includes(x))issues.push(x)}
  cur=r.next;const c=S().waiting(cur.state);if(c.length&&!meeting){meeting={day,hex:c[0].hex,groups:c[0].groups};if(stopOnContact)break}
  if(hooks?.stop?.())break;
  trail?.set(day,{next:cur,commands,results:[...results],issues:[...issues],meeting,marched:new Map(marched),trainClaims,hooks:hooks?.save?.()});
 }
 return monthMarched({next:cur,commands,results,issues,meeting,marched},{days:Math.min(day,last),stopOnContact,untilDay});
}
// The month of an earlier run (trail) as it would have been with untilDay set to that day.
function stopAt(trail,day,{stopOnContact=false}={}){
 const at=trail.get(day);trainClaims=at.trainClaims;
 return monthMarched({...at,results:[...at.results],issues:[...at.issues]},{days:day,stopOnContact,untilDay:day});
}
function monthMarched({next,commands,results,issues,meeting,marched},{days,stopOnContact,untilDay}){
 for(const [id,m] of [...marched].sort((a,b)=>a[0].localeCompare(b[0])))results.push(id+" — Marched to "+m.hex+" (march day "+m.day+")");
 if(meeting)results.unshift("Shared calendar: "+meeting.groups.join(" and ")+" meet at "+meeting.hex+" on march day "+meeting.day+(stopOnContact?"; all formations stop at that day":""));
 const out={next,commands,results,issues,calendar:{mode:"day by day",days,meeting,...(untilDay!==null?{untilDay}:{})}};
 if(stopOnContact&&meeting)out.contact={hex:meeting.hex,groups:meeting.groups};return out;
}
function summary(r){return ["Campaign command · "+r.commands+" strategic order(s)",...r.results,...(r.issues.length?["","Requires attention / holds:",...r.issues]:[])].join("\n")}
// Suggested orders (suggest.js): which factions are handed over, and what was skipped this month.
function setAdvice(w,fn){return edit(w,p=>{const a=p.advice??{factions:[],skipped:[]};a.skipped=a.skipped.filter(x=>x.turn===w.state.turn||x.until>w.state.turn);fn(a);if(a.factions.length)p.advice=a;else delete p.advice})}
// The endings of the war already shown (ending.js): {kind, turn, since}.
function addEnding(w,x){return edit(w,p=>{p.endings=[...(p.endings??[]),x]})}
root.EVSCommand=Object.freeze({rejoin,setAdvice,addEnding,kinds,labels,data,validate,createCoalition,add,pause,remove,release,objectives,participants,report,execute,stopAt,summary,plan,distance,reserveCapacity,mobilization});
})(globalThis);
