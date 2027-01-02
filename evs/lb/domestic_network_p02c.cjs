"use strict";
// Pure opening topology: no mutation, stock, production or construction events.
const assert=require("node:assert/strict");
const cmp=(a,b)=>a<b?-1:a>b?1:0;
const sorted=a=>[...a].sort(cmp), sum=(a,f)=>a.reduce((n,x)=>n+f(x),0);
const deltas=[[1,0],[-1,0],[0,1],[0,-1],[1,-1],[-1,1]];
const key=(a,b)=>sorted([a,b]).join("|");
function csvParse(t){let rows=[],row=[],v="",quoted=false;for(let i=0;i<t.length;i++){let c=t[i];if(quoted){if(c==='"'&&t[i+1]==='"'){v+='"';i++}else if(c==='"')quoted=false;else v+=c}else if(c==='"')quoted=true;else if(c===','){row.push(v);v=""}else if(c==="\n"){row.push(v.replace(/\r$/,""));rows.push(row);row=[];v=""}else v+=c}if(v||row.length){row.push(v.replace(/\r$/,""));rows.push(row)}assert(!quoted);let h=rows.shift();h[0]=h[0].replace(/^\uFEFF/,"");return rows.map((r,i)=>{assert.equal(r.length,h.length,"CSV row "+(i+2));return {row:i+2,...Object.fromEntries(h.map((k,j)=>[k,r[j]]))}})}
function graph(s){
 const hex=new Map(s.hexes.map(h=>[h.id,h])), source=new Map(s.hexes.map(h=>[h.sourceId,h])),blocked=new Set(s.blocked.map(p=>key(...p))),roads=new Set(s.roads.map(p=>key(...p))),pass=h=>h&&Number.isFinite(s.rules.terrainCost[h.terrain]),sitesAt=new Map();
 for(const d of s.sites){if(!sitesAt.has(d.hex))sitesAt.set(d.hex,[]);sitesAt.get(d.hex).push(d);}
 const adj=new Map();
 for(const h of s.hexes)if(pass(h)){const a=[];for(const [q,r] of deltas){const n=hex.get((h.q+q)+","+(h.r+r)),k=n&&key(h.id,n.id);if(pass(n)&&!blocked.has(k)){const road=roads.has(k);a.push({to:n.id,out:road?s.rules.roadCost:s.rules.terrainCost[n.terrain],back:road?s.rules.roadCost:s.rules.terrainCost[h.terrain]})}}adj.set(h.id,a.sort((a,b)=>cmp(a.to,b.to)))}
 const cohorts=new Map(s.roster.cohorts.map(c=>[c.id,c])),lotsAt=new Map();for(const l of s.roster.lots){if(!lotsAt.has(l.place))lotsAt.set(l.place,[]);lotsAt.get(l.place).push(l)}
 const relation=(a,b)=>a===b?"allied":s.relations.find(x=>x.a===a&&x.b===b||x.a===b&&x.b===a)?.kind??"neutral";
 const occupied=a=>{let deny=new Set();for(const g of s.groups)if(relation(a,g.owner)==="hostile"&&(lotsAt.get("group:"+g.id)??[]).some(l=>!["inactive","dead","destroyed","missing","unassessed","captured"].includes(l.status)))deny.add(g.hex);
 for(const d of s.sites)if(relation(a,d.owner)==="hostile"&&(d.fort||(lotsAt.get("site:"+d.id)??[]).some(l=>l.owner===d.owner&&l.status==="ready"&&["personnel","creature"].includes(cohorts.get(l.cohortId).domain))))deny.add(d.hex);
 for(const z of s.sieges)if(z.status==="active")deny.add(s.sites.find(d=>d.id===z.site).hex);return deny};
 function allowed(a,domestic){const deny=occupied(a),owners=new Set([a]);if(!domestic){for(const owner of s.factions)if(relation(a,owner)==="allied"||relation(a,owner)!=="hostile"&&s.permissions.some(p=>p.actor===a&&p.owner===owner&&p.transit&&p.supply))owners.add(owner)}
 return new Set([...adj.keys()].filter(id=>owners.has(hex.get(id).owner)&&!deny.has(id)))}
 function components(cells){let index=new Map(),comps=[];for(const start of sorted(cells))if(!index.has(start)){let q=[start];index.set(start,start);for(let i=0;i<q.length;i++)for(const {to} of adj.get(q[i]))if(cells.has(to)&&!index.has(to)){index.set(to,start);q.push(to)}comps.push({root:start,cells:sorted(q)})}return {index,comps}}
 function leg(path){let out=0,back=0;for(let i=1;i<path.length;i++){const e=adj.get(path[i-1])?.find(e=>e.to===path[i]);assert(e,"illegal edge "+path.slice(i-1,i+1));out+=e.out;back+=e.back}return {path,edges:path.length-1,outMP:out,backMP:back}}
 return {hex,source,adj,sitesAt,pass,allowed,components,leg};
}
function nearest(g,cells,starts,target){
 const dist=new Map(),prev=new Map(),heap=[];
 function push(x){let i=heap.length;heap.push(x);while(i){let p=(i-1)>>1;if(order(heap[p],x)<=0)break;heap[i]=heap[p];i=p}heap[i]=x}
 function pop(){const a=heap[0],x=heap.pop();if(heap.length){let i=0;while(2*i+1<heap.length){let j=2*i+1;if(j+1<heap.length&&order(heap[j+1],heap[j])<0)j++;if(order(heap[j],x)>=0)break;heap[i]=heap[j];i=j}heap[i]=x}return a}
 function order(a,b){return a[0]-b[0]||a[1]-b[1]||cmp(a[2],b[2])}
 for(const id of sorted(starts)){const x=[0,0,id];dist.set(id,x);push(x)}
 while(heap.length){let x=pop(),[d,n,id]=x;if(dist.get(id)!==x)continue;if(id===target){let p=[id];while(prev.has(p[0]))p.unshift(prev.get(p[0]));return p}
 for(const e of g.adj.get(id)){if(!cells.has(e.to))continue;const v=[d+e.out+e.back,n+1,e.to];if(!dist.has(e.to)||order(v,dist.get(e.to))<0){dist.set(e.to,v);prev.set(e.to,id);push(v)}}}return null;
}
function place(s,g,cells,homes,points,owner){
 const nodes=[],links=[],visits=[],connected=new Map(),homeAt=new Map(homes.map(h=>[h.hex,h]));
 const move=s.rules.movement,range=s.rules.freightRange;
 const freight=l=>l.edges<=range&&l.outMP<=move&&l.backMP<=move;
 const visit=l=>l.edges<=range&&l.outMP+l.backMP<=move;
 const add=(hex,home)=>{const n={id:home?.id??"p02c-"+hex,hex,owner,sourceId:g.hex.get(hex).sourceId,type:home?"existing-home":"candidate-relay",evidence:home?.evidence??"Scenario infrastructure candidate; not an attested settlement",placementReason:home?"retained opening home":"range/movement coverage",coLocatedOtherSites:(g.sitesAt.get(hex)??[]).filter(d=>d.id!==home?.id).map(d=>d.id)};nodes.push(n);connected.set(hex,n);return n};
 if(!homes.length)return {nodes,links,visits:points.map(hex=>({hex,status:"no-domestic-home-anchor"}))};
 add(homes[0].hex,homes[0]);
 // Route from nearest established network, then greedily advance to the last legal relay
 // before either range or bidirectional movement budget is exhausted.
 function attach(target,home){
  if(connected.has(target))return {hex:target,status:"colocated",node:connected.get(target).id,leg:g.leg([target])};
  const p=nearest(g,cells,connected.keys(),target);assert(p,"component disconnected");
  let i=0;
  while(i<p.length-1){
   let remainder=g.leg(p.slice(i));
   if(!home&&visit(remainder))return {hex:target,status:"visit-spur",node:connected.get(p[i]).id,leg:remainder};
   let j=i+1;while(j<p.length&&freight(g.leg(p.slice(i,j+1))))j++;j--;
   // Do not silently replace conditional/off-map anchors or another faction's site.
   while(j>i&&j!==p.length-1&&(g.sitesAt.get(p[j])??[]).length&&!connected.has(p[j])&&!homeAt.has(p[j]))j--;
   if(j===p.length-1&&!home&&(g.sitesAt.get(p[j])??[]).length&&!connected.has(p[j])&&!homeAt.has(p[j]))j--;
   if(j===i)return {hex:target,status:"relay-placement-blocked",from:p[i],remaining:p.slice(i)};
   const next=connected.get(p[j])??add(p[j],homeAt.get(p[j]));
   links.push({from:connected.get(p[i]).id,to:next.id,...g.leg(p.slice(i,j+1))});i=j;
  }
  return {hex:target,status:"colocated",node:connected.get(target).id,leg:g.leg([target])};
 }
 const homeLinks=[];for(const h of homes.slice(1)){const v=attach(h.hex,h);homeLinks.push({home:h.id,...v});if(!connected.has(h.hex)){// Retain independent home, but do not assert its network is connected.
   add(h.hex,h);
 }}
 for(const hex of sorted(new Set(points)))visits.push(attach(hex,null));
 return {nodes,links,visits,homeLinks};
}
module.exports={csvParse,graph,place,nearest,cmp,sorted,sum};


