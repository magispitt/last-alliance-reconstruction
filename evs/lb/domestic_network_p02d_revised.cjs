"use strict";
// Isolated P02D sizing model. One finite account per source, no browser mutation.
const assert=require("node:assert/strict"),N=require("./domestic_network_p02c.cjs"),A=require("./economic_allocation_p02a.cjs");
const sum=N.sum,cmp=N.cmp,sort=N.sorted,by=(a,k)=>new Map(a.map(x=>[x[k],x])),key=(a,b)=>sort([a,b]).join("|");
function apportion(n,weights){
 assert(Number.isSafeInteger(n)&&n>=0);const w=weights.map(BigInt),den=w.reduce((a,b)=>a+b,0n);if(!den){assert.equal(n,0);return weights.map(()=>0)}
 const out=w.map(x=>Number(BigInt(n)*x/den)),order=w.map((x,i)=>({i,rem:BigInt(n)*x%den})).sort((a,b)=>a.rem>b.rem?-1:a.rem<b.rem?1:a.i-b.i);

 const remainder=n-sum(out,x=>x);for(let i=0;i<remainder;i++)out[order[i].i]++;assert.equal(sum(out,x=>x),n);return out;
}
function catchments(e,rows,topo,g){
 const allocation=A.allocate(e),old=by(allocation.siteAllocations,"id"),homes=by(e.nodes,"id"),compAt=new Map(topo.components.flatMap(c=>c.cells.map(h=>[h,c]))),nodes=topo.nodes.map(n=>({...n,valueMicro:0,populationMicro:0,records:0,annualSP:0,monthlySP:0,issueParents:[]}));
 const isolated=topo.components.filter(c=>!c.homeIds.length).map(c=>{let rr=rows.filter(r=>compAt.get(r.hex)===c&&r.archive_eligibility==="included"&&r.economic_actor===c.owner);return {owner:c.owner,component:c.id,cells:c.cells.length,records:rr.length,valueMicro:sum(rr,r=>A.toMicro(r.value_tgve)),populationMicro:sum(rr,r=>A.toMicro(r.population)),poiIds:c.poiIds,priorIssuedSP:0}});
 // Owner expressly requested a local Dol Guldur depot proposal. Other formerly unissued
 // regions are not authorised by that decision; do not silently turn their value into issue.
 const dol=isolated.find(c=>c.owner==="Lórinand");assert(dol&&dol.valueMicro>0);const dh="115,-4",hx=g.hex.get(dh);assert.equal(hx.owner,dol.owner);assert(!g.sitesAt.get(dh)?.length&&compAt.get(dh).id===dol.component);
 const dolId="p02d-dol-guldur";nodes.push({id:dolId,owner:dol.owner,hex:dh,sourceId:hx.sourceId,type:"approved-local-depot",component:dol.component,evidence:"Owner-approved local scenario depot; not an attested fortress",valueMicro:0,populationMicro:0,records:0,annualSP:0,monthlySP:0,issueParents:[]});
 const umbar=isolated.find(c=>c.owner==="Native peoples of future Umbar"),uh="91,91",ux=g.hex.get(uh),umbarId="p02d-umbar-isolated";
 assert(umbar&&umbar.valueMicro>0&&ux.owner===umbar.owner&&!g.sitesAt.get(uh)?.length&&compAt.get(uh).id===umbar.component);
 nodes.push({id:umbarId,owner:umbar.owner,hex:uh,sourceId:ux.sourceId,type:"approved-local-depot",component:umbar.component,evidence:"Owner-approved local economic scenario depot",valueMicro:0,populationMicro:0,records:0,annualSP:0,monthlySP:0,issueParents:[]});
 const localIds=new Map([[dol.owner+"|"+dol.component,dolId],[umbar.owner+"|"+umbar.component,umbarId]]);
 for(const i of isolated){i.proposedAnnualSP=A.annual(i.valueMicro);i.proposedMonthlySP=Math.floor(i.proposedAnnualSP/12);i.status=localIds.has(i.owner+"|"+i.component)?"approved-local-issue":i.valueMicro?"unissued":"no eligible recorded economy";}
 // Multi-source shortest passable domestic path; original authorisations are retained
 // for credits in foreign constituent/umbrella territories or an exceptional old account.
 const nearest=new Map();
 for(const c of topo.components){const ns=nodes.filter(n=>n.owner===c.owner&&n.component===c.id).sort((a,b)=>cmp(a.id,b.id));if(!ns.length)continue;
   const cells=new Set(c.cells),dist=new Map(),q=[];for(const n of ns){const v={hex:n.hex,d:0,site:n.id,edges:0};q.push(v);dist.set(n.hex,v)}
   // integer edge costs; bucket Dijkstra, deterministic lexical tie-break by site and fewer edges.
   let buckets=[q];for(let d=0;d<buckets.length;d++){if(!buckets[d])continue;for(let i=0;i<buckets[d].length;i++){const v=buckets[d][i];if(dist.get(v.hex)!==v)continue;for(const e of g.adj.get(v.hex)){if(!cells.has(e.to))continue;const w={hex:e.to,d:d+e.out+e.back,site:v.site,edges:v.edges+1},p=dist.get(w.hex);if(!p||w.d<p.d||w.d===p.d&&(cmp(w.site,p.site)<0||w.site===p.site&&w.edges<p.edges)){dist.set(w.hex,w);(buckets[w.d]??=[]).push(w)}}}}
   for(const [h,v] of dist)nearest.set(h,v);
 }
 const ni=by(nodes,"id"),sourceRows=[],parent=new Map(),regionEconomy=new Map(),oldObserved=new Map();
 for(const r of rows){
  const v=A.toMicro(r.value_tgve),p=A.toMicro(r.population),c=compAt.get(r.hex),original=homes.get(r.site);let target=null,scope="withheld",reason=r.issue;
  if(c&&r.archive_eligibility==="included"&&r.economic_actor===c.owner){let a=regionEconomy.get(c.owner+"|"+c.id)??{valueMicro:0,populationMicro:0,records:0};a.valueMicro+=v;a.populationMicro+=p;a.records++;regionEconomy.set(c.owner+"|"+c.id,a)}
  if(original&&r.archive_eligibility==="included"){
   let oldV=oldObserved.get(original.id)??{valueMicro:0,populationMicro:0,records:0};oldV.valueMicro+=v;oldV.populationMicro+=p;oldV.records++;oldObserved.set(original.id,oldV);
   assert(original.authorizedAccounts.includes(r.economic_actor));const close=nearest.get(r.hex);
   const own=c?.owner===original.owner&&r.economic_actor===original.owner&&close&&ni.get(close.site).owner===original.owner;
   target=own?close.site:original.id;scope="prior-issued";reason=own?"nearest own domestic node":"retain P02A authorised recipient/constituent scope";
   const n=ni.get(target);assert.equal(n.owner,original.owner);assert.equal(n.component,own?c.id:n.component);
  }else if(r.archive_eligibility==="included"&&!r.site&&localIds.has(c?.owner+"|"+c?.id)&&r.economic_actor===c.owner&&r.issue==="no eligible connected own/constituent home"){
   target=localIds.get(c.owner+"|"+c.id);scope="new-local-issue-approved";reason="Previously unissued included P01 value; owner-approved local authorisation";
  }else if(r.archive_eligibility==="included"){scope="included-unissued"}
  if(target){const n=ni.get(target);n.valueMicro+=v;n.populationMicro+=p;n.records++;const origin=scope==="prior-issued"?r.site:target,parts=parent.get(origin)??new Map(),x=parts.get(target)??{valueMicro:0,populationMicro:0,records:0};x.valueMicro+=v;x.populationMicro+=p;x.records++;parts.set(target,x);parent.set(origin,parts);}
  sourceRows.push({row:r.row,hex:r.hex,sourceHex:r.source_hex,economicActor:r.economic_actor,priorSite:r.site||null,site:target,scope,reason,valueMicro:v,populationMicro:p,component:c?.id??null});
 }
 for(const [id,a] of old){assert.deepEqual(oldObserved.get(id)??{valueMicro:0,populationMicro:0,records:0},{valueMicro:a.assignedValueMicro,populationMicro:a.assignedPopulationMicro,records:a.records},id)}
 // Preserve each old issue rounding exactly. Split old monthly and annual remainder separately,
 // so many newly authorised receivers cannot inflate or shrink approved P02A faction issue.
 const parents=[];
 for(const [id,parts] of [...parent].sort((a,b)=>cmp(a[0],b[0]))){
   const entries=[...parts].sort((a,b)=>cmp(a[0],b[0])),weights=entries.map(x=>x[1].valueMicro),isNew=id===dolId||id===umbarId,value=sum(entries,x=>x[1].valueMicro),annual=isNew?A.annual(value):old.get(id).annualSP,monthly=Math.floor(annual/12);
   if(!isNew){assert.equal(value,old.get(id).assignedValueMicro);assert.equal(monthly,old.get(id).monthlySP)}
   const ms=apportion(monthly,weights),extra=apportion(annual-12*monthly,weights);parents.push({id,valueMicro:value,annualSP:annual,monthlySP:monthly,annualUnissuedWholeSP:annual-monthly*12,newLocalApproved:isNew});
   entries.forEach(([target,x],i)=>{const n=ni.get(target);n.monthlySP+=ms[i];n.annualSP+=12*ms[i]+extra[i];n.issueParents.push({parent:id,...x,monthlySP:ms[i],annualSP:12*ms[i]+extra[i]})});
 }
 assert.equal(sum(nodes,n=>n.monthlySP),allocation.totals.monthlySP+dol.proposedMonthlySP+umbar.proposedMonthlySP);
 assert.equal(sum(nodes,n=>n.annualSP),allocation.totals.annualSP+dol.proposedAnnualSP+umbar.proposedAnnualSP);
 assert.equal(sum(sourceRows,x=>x.scope==="prior-issued"?x.valueMicro:0),allocation.scope.assignedMicro);
 assert.equal(sum(sourceRows,x=>x.scope==="new-local-issue-approved"?x.valueMicro:0),dol.valueMicro+umbar.valueMicro);
 assert.equal(sum(sourceRows,x=>x.valueMicro),allocation.scope.assignedMicro+allocation.scope.unissuedIncludedMicro+allocation.scope.withheldMicro);
 const scopes={};for(const r of sourceRows){let a=scopes[r.scope]??={records:0,valueMicro:0,populationMicro:0};a.records++;a.valueMicro+=r.valueMicro;a.populationMicro+=r.populationMicro}
 return {nodes,sourceRows,parents,scopes,isolated,regionEconomy,oldAllocation:allocation.totals,dolId,umbarId,localIds};
}
function buildRoster(m,source,topo,economy,basis,teamSize=2){
 const cohort=by(source.cohorts,"id"),lot=m.sourceLots.map(l=>({...l,c:cohort.get(l.cohortId)})),rules=m.rules,home=by(topo.homes,"id"),nodes=by(economy.nodes,"id"),compAt=new Map(topo.components.flatMap(c=>c.cells.map(h=>[h,c]))),factions=["Northmen","Hostile Mountain Men","Lórinand","Native peoples of future Umbar"];
 const getC=i=>lot[i].c,allParts=p=>[{lot:p.primary,quantity:p.quantity},...p.companions],metrics=ps=>{
  const parts=ps.flatMap(allParts),n={personnel:0,creatures:0,hardware:0,pairedMounts:0,draft:0};for(const x of parts){let c=getC(x.lot);n[{personnel:"personnel",creature:"creatures",hardware:"hardware"}[c.domain]]+=x.quantity;if(c.kind==="pairedMount")n.pairedMounts+=x.quantity;if(c.kind==="draft")n.draft+=x.quantity}
  n.slots=n.personnel+n.creatures+n.hardware;n.dailySP=n.personnel*rules.personFood+n.creatures*rules.creatureFood+n.hardware*rules.hardwareFood;return n};
 const clone=x=>JSON.parse(JSON.stringify(x));
 // All pre-existing physical lots remain identical; a separately declared draught source
 // is purchased against first monthly Khand issue and can never be a cavalry mount.
 const draftQty=sum(m.held,h=>h.quantity)*teamSize,draftIndex=lot.length;
 const purchased={i:draftIndex,id:"p02d-Khand-draught-purchase",cohortId:"p02d-Khand-draught-team",owner:"Khand",anchor:"home-17",place:"site:home-17",status:"ready",quantity:draftQty,domain:"creature",kind:"draft",profile:"draft horse",evidence:"Owner-approved scenario purchase; approved gameplay price 720 SP/animal; not historical source"};
 lot.push({...purchased,c:{id:purchased.cohortId,domain:"creature",kind:"draft",profile:"draft horse"}});
 let formations=m.formations.filter(f=>!factions.includes(f.owner)).map(f=>({id:f.id,site:f.site,owner:f.owner,hex:f.hex,fort:f.fort,packages:clone(f.packages),metrics:metrics(f.packages)})),regionRows=[];
 const siteService=m.siteService.filter(v=>!m.held.some(h=>h.owner===v.owner&&h.companions.some(x=>x.lot===v.lot))).map(clone);
 assert.equal(sum(m.siteService,x=>x.owner==="Khand"?x.quantity:0),2348);
 const chariots=m.held.map(h=>({primary:h.primary,quantity:h.quantity,companions:[...clone(h.companions),{lot:draftIndex,quantity:h.quantity*teamSize,role:"draft"}]}));const kh=home.get("home-17");
 formations.push({id:"p02d-khand-chariots",site:kh.id,owner:"Khand",hex:kh.hex,fort:kh.fort,packages:chariots,metrics:metrics(chariots)});
 function partition(p,qs){const parts=qs.map(q=>({primary:p.primary,quantity:q,companions:[]}));for(const role of sort(new Set(p.companions.map(c=>c.role)))){const cs=p.companions.filter(c=>c.role===role).map(clone),per=sum(cs,c=>c.quantity)/p.quantity;assert(Number.isInteger(per));for(const x of parts){let need=x.quantity*per;for(const c of cs){const z=Math.min(c.quantity,need);if(z){x.companions.push({...c,quantity:z});c.quantity-=z;need-=z}if(!need)break}assert.equal(need,0)}assert(cs.every(x=>x.quantity===0))}return parts}
 for(const actor of factions){
  const old=m.formations.filter(f=>f.owner===actor),comps=topo.components.filter(c=>c.owner===actor).sort((a,b)=>cmp(a.id,b.id)),weights=comps.map(c=>economy.regionEconomy.get(actor+"|"+c.id)?.[basis]??0),targets=apportion(sum(old,f=>f.metrics.personnel),weights);
  const allocations=comps.map(()=>[]);for(const f of old)for(const p of f.packages){const q=apportion(p.quantity,weights),parts=partition(p,q);parts.forEach((x,i)=>{if(x.quantity)allocations[i].push({p:x,origin:f.site})})}
  const count=i=>sum(allocations[i],x=>metrics([x.p]).personnel);const present=allocations.map((_,i)=>count(i));
  // Only homogeneous single-person ordinary foot chunks are used for exact regional
  // rounding corrections; no cavalry mount, commander or hardware is detached.
  for(let i=0;i<comps.length;i++)while(present[i]>targets[i]){
    const j=present.findIndex((x,j)=>x<targets[j]);assert(j>=0);let need=Math.min(present[i]-targets[i],targets[j]-present[j]);
    const x=allocations[i].find(x=>!x.p.companions.length&&getC(x.p.primary).kind==="ordinary"&&getC(x.p.primary).domain==="personnel"&&x.p.quantity>0);assert(x,"no foot rounding correction");
    const q=Math.min(need,x.p.quantity);x.p.quantity-=q;allocations[j].push({p:{...clone(x.p),quantity:q},origin:x.origin});present[i]-=q;present[j]+=q;
  }
  assert.deepEqual(present,targets);
  for(let i=0;i<comps.length;i++){const c=comps[i],h=c.homeIds.length?c.homeIds:[economy.localIds.get(actor+"|"+c.id)];assert(h.every(id=>nodes.get(id)?.component===c.id));const groups=new Map();
   for(const x of allocations[i].filter(x=>x.p.quantity)){const site=h.includes(x.origin)?x.origin:h[0];(groups.get(site)??(groups.set(site,[]),groups.get(site))).push(x.p)}
   for(const [site,ps] of groups){let bins=[],current=null;for(const p of ps){let n=p.quantity;const size=metrics([p]).slots/p.quantity;assert(Number.isInteger(size));let chunks=[];while(n){if(!current||current.slots+size>m.policy.physicalSlotCap){current={site,owner:actor,hex:nodes.get(site).hex,fort:home.get(site)?.fort??0,id:"p02d-"+basis+"-"+site+"-"+String(bins.length+1).padStart(3,"0"),slots:0,packages:[]};bins.push(current)}
     let q=Math.min(n,Math.floor((m.policy.physicalSlotCap-current.slots)/size));assert(q>0);chunks.push({b:current,q});current.slots+=q*size;n-=q}
     partition(p,chunks.map(x=>x.q)).forEach((x,i)=>chunks[i].b.packages.push(x));
    }for(const b of bins){b.metrics=metrics(b.packages);assert.equal(b.slots,b.metrics.slots);formations.push(b)}}
   const before=old.filter(f=>compAt.get(f.hex)?.id===c.id),after=formations.filter(f=>f.owner===actor&&compAt.get(f.hex)?.id===c.id),re=economy.regionEconomy.get(actor+"|"+c.id)??{valueMicro:0,populationMicro:0,records:0};
   regionRows.push({basis,owner:actor,component:c.id,...re,sites:h,beforePersonnel:sum(before,f=>f.metrics.personnel),afterPersonnel:sum(after,f=>f.metrics.personnel),beforeCreatures:sum(before,f=>f.metrics.creatures),afterCreatures:sum(after,f=>f.metrics.creatures),beforeDailySP:sum(before,f=>f.metrics.dailySP),afterDailySP:sum(after,f=>f.metrics.dailySP)});
  }
 }
 // Verify every source lot is accounted for once; the new animal lot is the sole increase.
 const used=Array(lot.length).fill(0);for(const f of formations){assert(nodes.get(f.site)?.owner===f.owner&&f.metrics.slots<=m.policy.physicalSlotCap);for(const p of f.packages)for(const x of allParts(p)){assert.equal(lot[x.lot].owner,f.owner);used[x.lot]+=x.quantity}}
 for(const x of [...siteService,...m.reserves])used[x.lot]+=x.quantity;assert.deepEqual(used,lot.map(x=>x.quantity));
 assert.equal(sum(formations,f=>f.metrics.pairedMounts),sum(m.formations,f=>f.metrics.pairedMounts));
 const services=siteService.map(x=>({...x,dailySP:x.quantity*({personnel:rules.personFood,creature:rules.creatureFood,hardware:rules.hardwareFood}[getC(x.lot).domain])}));
 return {basis,formations,siteService:services,reservesReference:"P02B reserves unchanged",purchased,regionRows};
}
function network(topo,economy){
 const nodes=by(economy.nodes,"id"),adj=new Map([...nodes.keys()].map(k=>[k,[]]));
 for(const l of topo.links){assert(l.edges<=12&&l.outMP<=30&&l.backMP<=30);adj.get(l.from).push({to:l.to,link:l,reverse:false});adj.get(l.to).push({to:l.from,link:l,reverse:true})}
 const paths=new Map();
 function route(a,b){const k=a+"|"+b;if(paths.has(k))return paths.get(k);let q=[a],prev=new Map([[a,null]]);for(let i=0;i<q.length;i++){const x=q[i];if(x===b)break;for(const e of adj.get(x))if(!prev.has(e.to)){prev.set(e.to,{...e,from:x});q.push(e.to)}}if(!prev.has(b))return null;
 let legs=[];for(let x=b;x!==a;){const e=prev.get(x);legs.unshift({from:e.from,to:x,path:e.reverse?[...e.link.path].reverse():e.link.path,mp:e.reverse?e.link.backMP:e.link.outMP});x=e.from}let edges=new Map();for(const l of legs)for(let i=1;i<l.path.length;i++){const k=key(l.path[i-1],l.path[i]);edges.set(k,(edges.get(k)??0)+1)}
 const r={legs,edges,mp:sum(legs,l=>l.mp)};paths.set(k,r);return r;
 }
 return {nodes,adj,route};
}
function dispatch(ns,net,needs,issue,edgeCap){
 // Greedy deterministic transfer screen on the selected graph, not a maximum flow
 // proof over all possible domestic corridors. Every realized edge shares one cap.
 let left=new Map(ns.map(n=>[n.id,issue[n.id]??0])),def=new Map(),local={},out={},incoming={},transfers=[],edges=new Map();
 for(const n of ns){let q=Math.min(left.get(n.id),needs[n.id]??0);local[n.id]=q;left.set(n.id,left.get(n.id)-q);def.set(n.id,(needs[n.id]??0)-q)}
 for(const n of [...ns].sort((a,b)=>(def.get(b.id)-def.get(a.id))||cmp(a.id,b.id))){
  if(!def.get(n.id))continue;
  const ds=ns.filter(d=>d.id!==n.id&&left.get(d.id)>0).map(d=>({d,r:net.route(d.id,n.id)})).filter(x=>x.r).sort((a,b)=>a.r.mp-b.r.mp||cmp(a.d.id,b.d.id));
  for(const {d,r} of ds){let q=Math.min(left.get(d.id),def.get(n.id));for(const [e,k] of r.edges)q=Math.min(q,Math.floor((edgeCap-(edges.get(e)??0))/k));if(!q)continue;
   left.set(d.id,left.get(d.id)-q);def.set(n.id,def.get(n.id)-q);out[d.id]=(out[d.id]??0)+q;incoming[n.id]=(incoming[n.id]??0)+q;
   for(const l of r.legs)transfers.push({from:l.from,to:l.to,path:l.path,quantity:q});
   for(const [e,k] of r.edges)edges.set(e,(edges.get(e)??0)+q*k);
   if(!def.get(n.id))break;
  }
 }
 assert([...edges.values()].every(v=>v<=edgeCap));
 const deficit=Object.fromEntries(def),unspent=Object.fromEntries(left),used=sum(ns,n=>local[n.id]+(out[n.id]??0));
 assert.equal(sum(ns,n=>issue[n.id]??0),used+sum([...left.values()],x=>x));
 assert.equal(sum(ns,n=>needs[n.id]??0),sum(ns,n=>local[n.id]+(incoming[n.id]??0)+def.get(n.id)));
 return {deficit,unspent,local,out,incoming,transfers,edgeLoads:Object.fromEntries(edges),totalDeficit:sum([...def.values()],x=>x),used,unspentTotal:sum([...left.values()],x=>x)};
}
module.exports={apportion,catchments,buildRoster,network,dispatch};

