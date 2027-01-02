"use strict";
// Route and supply options (roadmap P04). A read-only planner over a strategic campaign state:
// it never changes the state, grants rights or invents food. For an actor and destination it
//  - finds several meaningfully different lawful routes (so a poor first corridor does not hide
//    alternatives), each scored for time, territory, forward supply points, the longest stretch on
//    carried rations, finite-transit feasibility for the chosen formations and a staging screen;
//  - when rights block the way, finds the routes needing the fewest foreign permissions and names
//    exactly which factions each would need, without granting anything;
//  - returns structured blockers instead of a single text message.
// Costs use the engine's own movement rules (terrain/road cost, blocked edges, contested hexes),
// so the best lawful candidate equals strategic_campaign.route().
const S=require("./strategic_campaign.cjs");
const ok=(v,m)=>{if(!v)throw Error(m)},sum=(a,f)=>a.reduce((n,x)=>n+f(x),0),DELTAS=[[1,0],[-1,0],[0,1],[0,-1],[1,-1],[-1,1]];
const edgeKey=(a,b)=>a<b?a+"|"+b:b+"|"+a;

function graph(s){
 const ix=new Map(s.hexes.map(h=>[h.id,h])),blocked=new Set(s.blocked.map(([a,b])=>edgeKey(a,b))),roads=new Set(s.roads.map(([a,b])=>edgeKey(a,b)));
 const nbrs=id=>{const h=ix.get(id);return DELTAS.map(([dq,dr])=>ix.get(S.hexId(h.q+dq,h.r+dr))).filter(Boolean)};
 const cost=(a,b)=>{const k=edgeKey(a.id,b.id);if(blocked.has(k)||s.rules.terrainCost[a.terrain]==null||s.rules.terrainCost[b.terrain]==null)return null;return (roads.has(k)?s.rules.roadCost:s.rules.terrainCost[b.terrain])+S.ferry(s,a.id,b.id)};
 return {ix,nbrs,cost};
}
// Dijkstra with an extra per-edge penalty (for diverse alternatives) and an optional price for
// entering territory the actor may not enter (to find the fewest-permission route). The penalty
// for a denied owner is charged once per owner along a path by tracking owners in the label.
function search(s,g,rules,from,to,{penalty=new Map(),deniedPrice=null,banned=new Set()}={}){
 const dist=new Map([[from,0]]),prev=new Map(),heap=[[0,from]],closed=new Set();
 const push=x=>{heap.push(x);let i=heap.length-1;while(i){const p=(i-1)>>1;if(heap[p][0]<=x[0])break;heap[i]=heap[p];heap[p]=x;i=p}};
 const pop=()=>{const top=heap[0],x=heap.pop();if(heap.length){heap[0]=x;let i=0;for(;;){let j=2*i+1;if(j>=heap.length)break;if(j+1<heap.length&&heap[j+1][0]<heap[j][0])j++;if(heap[j][0]>=heap[i][0])break;[heap[i],heap[j]]=[heap[j],heap[i]];i=j}}return top};
 while(heap.length){
  const [d,id]=pop();if(closed.has(id))continue;closed.add(id);
  if(id===to){const path=[id];while(path[0]!==from)path.unshift(prev.get(path[0]));return path}
  if(id!==from&&rules.contested(id))continue;
  const here=g.ix.get(id);
  for(const n of g.nbrs(id)){
   if(closed.has(n.id))continue;const w=g.cost(here,n);if(w===null)continue;
   let extra=penalty.get(edgeKey(id,n.id))??0;
   if(!rules.enter(n)){if(deniedPrice===null||banned.has(n.owner??"(unassigned)"))continue;if((here.owner??"(unassigned)")!==(n.owner??"(unassigned)")||rules.enter(here))extra+=deniedPrice}
   const nd=d+w+extra;if(nd<(dist.get(n.id)??Infinity)){dist.set(n.id,nd);prev.set(n.id,id);push([nd,n.id])}
  }
 }
 return null;
}
const pathCost=(g,p)=>{let c=0;for(let i=1;i<p.length;i++)c+=g.cost(g.ix.get(p[i-1]),g.ix.get(p[i]));return c};
const edgesOf=p=>new Set(p.slice(1).map((x,i)=>edgeKey(p[i],x)));
function overlap(a,b){const A=edgesOf(a),B=edgesOf(b);let n=0;for(const e of A)if(B.has(e))n++;return n/Math.max(1,Math.min(A.size,B.size))}
// Up to k distinct paths by iterative edge penalties. A candidate is kept when it is not mostly
// the same corridor as one already kept and is not absurdly longer than the best.
function diverse(s,g,rules,from,to,{k=3,maxStretch=1.6,maxOverlap=0.7,deniedPrice=null,banned}={}){
 const first=search(s,g,rules,from,to,{deniedPrice,banned});if(!first)return [];
 const out=[first],best=pathCost(g,first),penalty=new Map();
 for(let round=0;round<k*4&&out.length<k;round++){
  for(const e of edgesOf(out[out.length-1]))penalty.set(e,(penalty.get(e)??0)+Math.max(2,best/Math.max(1,first.length-1)));
  const p=search(s,g,rules,from,to,{penalty,deniedPrice,banned});if(!p)break;
  if(pathCost(g,p)>best*maxStretch)break;
  if(out.every(q=>overlap(p,q)<maxOverlap))out.push(p);
 }
 return out;
}

function supplySites(s,actor){
 const rules=S.routeRules(s,actor,true);
 return new Map(s.sites.filter(d=>{const r=rules.relation(d.owner);return (r==="self"||r==="allied")&&!rules.besieged(d.hex)&&!rules.contested(d.hex)}).map(d=>[d.hex,d]));
}
function formations(s,ids){
 return (ids??[]).map(id=>{const g=s.groups.find(x=>x.id===id);ok(g,"unknown formation "+id);return {id,hex:g.hex,owner:g.owner,demandPerDay:S.demand(s,g),stock:g.stock??0,capacity:g.capacity??g.stock??0}});
}
function describe(s,g,actor,path,forms,sites,rules){
 const cost=pathCost(g,path),move=s.rules.movement,monthDays=s.rules.monthDays;
 const owners=[];for(const id of path.slice(1)){const o=g.ix.get(id).owner??"(unassigned)";if(owners.at(-1)?.owner!==o)owners.push({owner:o,hexes:0});owners.at(-1).hexes++}
 const terrain={};for(const id of path.slice(1)){const t=g.ix.get(id).terrain;terrain[t]=(terrain[t]??0)+1}
 // Supply points: friendly/allied unbesieged sites on the path (origin included).
 let run=0,longest=0,acc=0;const stops=[];
 for(let i=0;i<path.length;i++){if(i)acc+=g.cost(g.ix.get(path[i-1]),g.ix.get(path[i]));const d=sites.get(path[i]);
  if(d){stops.push({site:d.id,hex:d.hex,owner:d.owner,atDay:acc,stock:d.stock,capacity:d.capacity,production:d.production});longest=Math.max(longest,acc-run);run=acc}}
 longest=Math.max(longest,acc-run);
 const demand=sum(forms,f=>f.demandPerDay);
 // Finite transit: each formation must carry the longest unsupported stretch; sites on the way
 // must hold enough to top everyone up. A screen, not a schedule: no freight or construction.
 const transit=forms.map(f=>{const need=f.demandPerDay*longest;return {id:f.id,need,canCarry:f.capacity,carried:f.stock,ok:f.capacity>=need}});
 // Each stop past the origin must replace what was eaten since the previous one (capped by what
 // the formations can hold); the final hex is the destination, not a stop on the way.
 const refill=[];for(let i=0;i<stops.length;i++){const st=stops[i];if(st.atDay===0||st.hex===path.at(-1))continue;const since=st.atDay-(i?stops[i-1].atDay:0);refill.push({site:st.site,stock:st.stock,need:Math.min(demand*since,sum(forms,f=>f.capacity))})}
 // Staging at the destination: sustained monthly need vs local production plus one freight
 // corridor (engine edge cap) from the nearest producing friendly site within freight range.
 const end=path.at(-1),local=sites.get(end)?.production??0,need=demand*monthDays;
 let feed=null;if(need>local){const fr=S.routeRules(s,actor,true),gf=g;let bestF=null;
  for(const d of sites.values()){if(d.hex===end||!(d.production>0))continue;if(S.dist(gf.ix.get(d.hex),gf.ix.get(end))>s.rules.freightRange)continue;
   const p=search(s,gf,fr,d.hex,end);if(p&&p.length-1<=s.rules.freightRange&&(!bestF||p.length<bestF.path.length))bestF={site:d.id,path:p}}
  feed=bestF?{site:bestF.site,edges:bestF.path.length-1,monthlyCap:s.rules.edgeFreight}:null}
 const sustained=local+(feed?Math.min(feed.monthlyCap,Infinity):0);
 const blockers=[];
 for(const t of transit)if(!t.ok)blockers.push({kind:"supply-gap",formation:t.id,days:longest,need:t.need,capacity:t.canCarry,text:t.id+" cannot carry "+longest+" days of rations ("+t.need.toLocaleString("en-US")+" needed, carries at most "+t.canCarry.toLocaleString("en-US")+")"});
 for(const r of refill)if(r.stock<r.need)blockers.push({kind:"thin-stop",site:r.site,stock:r.stock,need:r.need,text:"Supply stop "+r.site+" holds "+r.stock.toLocaleString("en-US")+" of the "+r.need.toLocaleString("en-US")+" needed to refill"});
 const staging={monthlyNeed:need,localProduction:local,freightFeed:feed,sustainedSupply:sustained,shortfall:Math.max(0,need-sustained)};
 return {path,mp:cost,days:cost,months:Math.ceil(cost/move),edges:path.length-1,miles:(path.length-1)*12,territory:owners,terrain,forwardStops:stops,longestUnsupportedDays:longest,demandPerDay:demand,transit:{ok:transit.every(t=>t.ok)&&refill.every(r=>r.stock>=r.need),formations:transit,refills:refill},staging,blockers};
}

const cache=new WeakMap();let hits=0,misses=0;
function options(s,{actor,from,to,groups=[],k=3,permissions=true}={}){
 ok(s&&s.factions.includes(actor),"unknown actor");const g0=graph(s);ok(g0.ix.has(from)&&g0.ix.has(to),"unknown route endpoints");
 const key=JSON.stringify([actor,from,to,groups,k,permissions]);let per=cache.get(s);if(!per){per=new Map();cache.set(s,per)}
 if(per.has(key)){hits++;return per.get(key)}misses++;
 const t0=Date.now(),g=g0,rules=S.routeRules(s,actor,false),forms=formations(s,groups),sites=supplySites(s,actor),dest=g.ix.get(to),blockers=[];
 let result;
 if(from===to)blockers.push({kind:"same-hex",text:"Already at "+to});
 else if(s.rules.terrainCost[dest.terrain]==null)blockers.push({kind:"impassable",hex:to,terrain:dest.terrain,text:"Destination "+to+" is impassable ("+dest.terrain+")"});
 const lawful=blockers.length?[]:diverse(s,g,rules,from,to,{k});
 const candidates=lawful.map((p,i)=>({id:"route-"+(i+1),lawful:true,...describe(s,g,actor,p,forms,sites,rules)}));
 // Fewest-permission alternatives: price entering forbidden territory very high, then ban each
 // required owner in turn to show other ways round. Reported, never granted.
 let permissionRoutes=[];
 if(permissions&&!blockers.length&&candidates.length){
  // A lawful but long way round: show a much shorter route that would need permissions.
  const p=search(s,g,rules,from,to,{deniedPrice:0}),need=p?[...new Set(p.slice(1).filter(id=>!rules.enter(g.ix.get(id))).map(id=>g.ix.get(id).owner??"(unassigned)"))].sort():[];
  if(p&&need.length&&pathCost(g,p)<=0.75*candidates[0].mp)permissionRoutes.push({id:"needs-1",lawful:false,needs:need,shortcut:true,...describe(s,g,actor,p,forms,sites,rules)});
 }
 if(permissions&&!blockers.length&&!candidates.length){
  const price=100000,seen=new Set(),queue=[new Set()];
  while(queue.length&&permissionRoutes.length<k){const banned=queue.shift(),p=search(s,g,rules,from,to,{deniedPrice:price,banned});if(!p)continue;
   const need=[...new Set(p.slice(1).filter(id=>!rules.enter(g.ix.get(id))).map(id=>g.ix.get(id).owner??"(unassigned)"))].sort(),sig=need.join("|");
   if(!seen.has(sig)){seen.add(sig);const d=describe(s,g,actor,p,forms,sites,rules);permissionRoutes.push({id:"needs-"+(permissionRoutes.length+1),lawful:false,needs:need,...d})}
   for(const o of need)queue.push(new Set([...banned,o]))}
  permissionRoutes.sort((a,b)=>a.needs.length-b.needs.length||a.mp-b.mp);
  if(permissionRoutes.length)blockers.push({kind:"passage",options:permissionRoutes.map(r=>r.needs),text:"No lawful route. Passage needed from "+permissionRoutes.map(r=>r.needs.join(" + ")).join(", or ")});
  else blockers.push({kind:"no-connection",text:"No traversable land connection from "+from+" to "+to})
 }
 const contestedEnd=rules.contested(to);
 result={schema:"EVS-route-options-v1",actor,from,to,groups:forms.map(f=>f.id),candidates,permissionRoutes,blockers,destination:{hex:to,owner:dest.owner,terrain:dest.terrain,hostileHeld:contestedEnd},
  best:candidates[0]?.id??null,ms:Date.now()-t0,notes:["Read-only screen: no orders, rights, food or construction are created. Days assume the engine's 1 movement point per march day.","Transit checks carried rations over the longest stretch between friendly supply sites; staging compares monthly need with local production plus one freight corridor at the engine's edge cap. Detailed freight and construction schedules are P05."]};
 per.set(key,result);return result;
}
const stats=()=>({hits,misses});
module.exports={options,search,diverse,graph,stats};
