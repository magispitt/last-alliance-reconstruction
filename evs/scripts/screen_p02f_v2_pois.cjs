"use strict";
// Diagnostic only: same P02D finite march-and-return screen. Relaxed-cap runs
// are counterfactual cause tests, never campaign rules or accepted results.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict"),B=require("./build_p02f_v2.cjs"),O=require("../lb/evs_opening_p02f_v2.cjs"),D=require("../lb/domestic_network_p02d_revised.cjs"),Z=require("./size_p02d_network.cjs"),N=require("../lb/domestic_network_p02c.cjs");
const m=B.B.read("p02d_opening_approved_v2.json.gz"),topo=B.B.read("p02c_domestic_placement.json.gz"),eco={nodes:m.network.nodes},net=D.network(topo,eco),sum=N.sum,cmp=N.cmp,v1=B.initial(),v2=O.project(v1,JSON.parse(B.source("p02f_restationing_v2.json"))),baseline=JSON.parse(B.source("p02e_genesis_input.json"));
const input={p02e:baseline,"p02f-v1":v1,"p02f-v2":v2},graph=N.graph(B.B.browser().open("p02f-v1").state),nodes=new Map(eco.nodes.map(n=>[n.id,n]));
// Validate all original domestic link and POI spur paths against the opening geometry.
let pathChecks=0;for(const l of topo.links){const n=nodes.get(l.from),d=nodes.get(l.to);assert(n&&d&&n.owner===d.owner&&n.component===d.component);assert(l.path.every(h=>graph.hex.get(h).owner===n.owner));assert.deepEqual(graph.leg(l.path),{path:l.path,edges:l.edges,outMP:l.outMP,backMP:l.backMP});pathChecks++}
for(const c of topo.components){const ns=eco.nodes.filter(n=>n.owner===c.owner&&n.component===c.id);for(const t of Z.targetList(c,ns,topo,eco)){if(t.spur){assert(t.spur.path.every(h=>graph.hex.get(h).owner===c.owner));assert.deepEqual(graph.leg(t.spur.path),t.spur);pathChecks++}}}
function dispatch(ns,needs,stock,depots,cap){
 const left=new Map(ns.map(n=>[n.id,Math.max(0,stock[n.id]-(needs[n.id]??0))])),def=new Map(ns.map(n=>[n.id,Math.max(0,(needs[n.id]??0)-stock[n.id])])),edges=new Map();let capacityLimited=0,edgeLimited=0;
 for(const n of [...ns].sort((a,b)=>def.get(b.id)-def.get(a.id)||cmp(a.id,b.id))){
  if(!def.get(n.id))continue;
  const ds=ns.filter(d=>d.id!==n.id&&left.get(d.id)>0).map(d=>({d,r:net.route(d.id,n.id)})).filter(x=>x.r).sort((a,b)=>a.r.mp-b.r.mp||cmp(a.d.id,b.d.id));
  for(const {d,r} of ds){
   let q=Math.min(left.get(d.id),def.get(n.id)),old=q;for(const [e,k] of r.edges)q=Math.min(q,Math.floor((cap-(edges.get(e)??0))/k));if(q<old)edgeLimited++;
   old=q;for(const leg of r.legs)q=Math.min(q,depots.get(leg.to).capacitySP-stock[leg.to]);if(q<old)capacityLimited++;if(!q)continue;
   left.set(d.id,left.get(d.id)-q);def.set(n.id,def.get(n.id)-q);
   for(const leg of r.legs){assert(stock[leg.from]>=q);stock[leg.from]-=q;stock[leg.to]+=q;assert(stock[leg.to]<=depots.get(leg.to).capacitySP)}
   for(const [e,k] of r.edges)edges.set(e,(edges.get(e)??0)+q*k);
   if(!def.get(n.id))break;
  }
 }
 assert([...edges.values()].every(v=>v<=cap));return {def,capacityLimited,edgeLimited,edges};
}
function screen(version,{relaxEdge=false,relaxStorage=false,only=null}={}){
 const opening=input[version],actual=new Map(opening.depots.map(d=>[d.id,d])),depots=new Map(m.depots.map(d=>[d.site,{...d,openingStockSP:actual.get(d.site).stock,capacitySP:relaxStorage?Infinity:actual.get(d.site).capacity}]));
 const groups=opening.groups.map(g=>({id:g.id,owner:g.owner,site:opening.depots.find(d=>d.owner===g.owner&&d.hex===g.hex).id,hex:g.hex,metrics:{dailySP:g.dailySP}})),results=[],cap=relaxEdge?Infinity:m.rules.edgeFreight;
 for(const c of topo.components){const ns=eco.nodes.filter(n=>n.owner===c.owner&&n.component===c.id),gs=groups.filter(g=>ns.some(n=>n.id===g.site));if(!ns.length)continue;
  for(const sc of Z.scenarioPlans(c,gs,Z.targetList(c,ns,topo,eco),net)){if(only&&only!==sc.id)continue;
   const plan=Z.schedule(sc,net,m.rules),stock=Object.fromEntries(ns.map(n=>[n.id,depots.get(n.id).openingStockSP])),credit=Object.fromEntries(ns.map(n=>[n.id,0])),carry=new Map(plan.plans.map(p=>[p.formation,p.protectedDailySP*60]));
   let unmet=0,capacityLimited=0,edgeLimited=0,first=null;const shortSites=new Set();
   for(let t=0;t<Math.max(1,plan.months);t++){
    const needs=Object.fromEntries(ns.map(n=>[n.id,depots.get(n.id).serviceMonthlySP]));
    for(const p of plan.plans){const step=p.steps[t],r=p.protectedDailySP*30;let s=carry.get(p.formation);if(net.nodes.has(step.from)){const q=2*r-s;assert(q>=0);needs[step.from]+=q;s+=q}s-=p.protectedDailySP*step.mp;assert(s>=0);if(step.kind==="return-spur"){needs[step.to]+=r;s+=r}s-=p.protectedDailySP*(30-step.mp);assert(s>=r&&s<=2*r);carry.set(p.formation,s)}
    for(const n of ns){const d=depots.get(n.id),id=n.id,issue=t?n.monthlySP-(t===1?d.firstIssueDebitSP:0):0;assert(issue>=0);credit[id]+=issue;
     const limit=Math.min(d.openingStockSP+n.monthlySP,d.capacitySP-d.largestMonthlyReceiptSP),quantity=Math.min(credit[id],Math.max(0,limit-stock[id]));credit[id]-=quantity;stock[id]+=quantity;assert(stock[id]<=d.capacitySP)}
    const flow=dispatch(ns,needs,stock,depots,cap);capacityLimited+=flow.capacityLimited;edgeLimited+=flow.edgeLimited;
    for(const n of ns){const id=n.id,paid=Math.min(stock[id],needs[id]),short=needs[id]-paid;if(short&&!first)first={month:t+1,site:id,needSP:needs[id],availableSP:stock[id],shortSP:short,edgeLimited:flow.edgeLimited,capacityLimited:flow.capacityLimited,saturatedEdges:[...flow.edges].filter(([e,v])=>v===m.rules.edgeFreight).map(([e])=>e).join(";")};stock[id]-=paid;assert.equal(short,flow.def.get(id));if(short){shortSites.add(id);unmet+=short}}
   }
   results.push({id:sc.id,owner:c.owner,component:c.id,kind:sc.kind,poi:sc.kind==="concentration"&&sc.targets.some(t=>t.poiIds.length),target:sc.targets.map(t=>t.hex).join(";"),months:Math.max(1,plan.months),pass:!unmet,unmetSP:unmet,edgeLimited,capacityLimited,shortSites:[...shortSites].sort().join(";"),first});
  }
 }
 return results;
}
function classify(version,rows){
 const edge=new Map(screen(version,{relaxEdge:true}).map(r=>[r.id,r])),storage=new Map(screen(version,{relaxStorage:true}).map(r=>[r.id,r])),both=new Map(screen(version,{relaxEdge:true,relaxStorage:true}).map(r=>[r.id,r]));
 return rows.filter(r=>r.poi&&!r.pass).map(r=>{const x=edge.get(r.id).unmetSP,y=storage.get(r.id).unmetSP,z=both.get(r.id).unmetSP;return {version,id:r.id,owner:r.owner,target:r.target,cause:x===0?"100,000 SP edge cap":"depot underflow",actualUnmetSP:r.unmetSP,edgeRelaxedUnmetSP:x,storageRelaxedUnmetSP:y,bothRelaxedUnmetSP:z,edgeContributes:x<r.unmetSP,storageContributes:y<r.unmetSP,edgeLimitedTransfers:r.edgeLimited,capacityLimitedTransfers:r.capacityLimited,firstMonth:r.first.month,firstSite:r.first.site,firstNeedSP:r.first.needSP,firstAvailableSP:r.first.availableSP,firstShortSP:r.first.shortSP,firstSaturatedEdges:r.first.saturatedEdges,firstEdgeLimited:r.first.edgeLimited,firstCapacityLimited:r.first.capacityLimited}});
}
const idArg=process.argv.indexOf("--scenario");if(idArg>=0){const id=process.argv[idArg+1],vArg=process.argv.indexOf("--version"),version=vArg>=0?process.argv[vArg+1]:"p02f-v2";assert(input[version]);const r=screen(version,{only:id});assert.equal(r.length,1);console.log(JSON.stringify({version,actual:r[0],edgeRelaxed:screen(version,{only:id,relaxEdge:true})[0],storageRelaxed:screen(version,{only:id,relaxStorage:true})[0],bothRelaxed:screen(version,{only:id,relaxEdge:true,relaxStorage:true})[0]},null,2));process.exit(0)}
const old=screen("p02e"),one=screen("p02f-v1"),two=screen("p02f-v2");
assert.equal(old.length,204);assert.equal(old.filter(r=>r.poi).length,120);
for(const r of old)assert.equal(r.unmetSP,m.scenarios.find(s=>s.id===r.id).totalConditionalUnmetSP,"P02D exact baseline parity "+r.id);
const archived=N.csvParse(fs.readFileSync(path.join(B.B.run,"finite-poi-screens.csv"),"utf8"));for(const r of one)assert.equal(r.unmetSP,+archived.find(a=>a.id===r.id).afterUnmetSP,"v1 exact baseline parity "+r.id);
assert.deepEqual(one.map(r=>r.id),two.map(r=>r.id));
const a=classify("p02f-v1",one),b=classify("p02f-v2",two),categories=["denied passage","build-while-starving","100,000 SP edge cap","depot underflow","data error","other"],counts=rows=>Object.fromEntries(categories.map(c=>[c,rows.filter(r=>r.cause===c).length]));
function stats(rows){return {scenarios:rows.length,failed:rows.filter(r=>!r.pass).length,poi:rows.filter(r=>r.poi).length,poiFailed:rows.filter(r=>r.poi&&!r.pass).length,underflowDepots:new Set(rows.flatMap(r=>r.shortSites?r.shortSites.split(";"):[])).size}}
const result={v1:stats(one),v2:stats(two),v1Causes:counts(a),v2Causes:counts(b),v1MixedEdgeUnderflows:a.filter(r=>r.cause==="depot underflow"&&r.edgeContributes).length,v2MixedEdgeUnderflows:b.filter(r=>r.cause==="depot underflow"&&r.edgeContributes).length,v1StorageContributes:a.filter(r=>r.storageContributes).length,v2StorageContributes:b.filter(r=>r.storageContributes).length,poiImproved:one.filter((r,i)=>r.poi&&!r.pass&&two[i].pass).length,poiRegressed:one.filter((r,i)=>r.poi&&r.pass&&!two[i].pass).length,baselineExactUnmetParity:true,v1ExactUnmetParity:true,domesticPathChecks:pathChecks};
const compare=one.map((r,i)=>({id:r.id,owner:r.owner,target:r.target,poi:r.poi,beforePass:r.pass,afterPass:two[i].pass,beforeUnmetSP:r.unmetSP,afterUnmetSP:two[i].unmetSP,beforeMonths:r.months,afterMonths:two[i].months,afterShortSites:two[i].shortSites}));
for(const [file,rows] of [["finite-poi-screens",compare],["finite-poi-failure-causes-v1",a],["finite-poi-failure-causes-v2",b]])fs.writeFileSync(path.join(B.run,file+".csv"),B.B.csv(rows));
fs.writeFileSync(path.join(B.run,"finite-poi-summary.json"),JSON.stringify(result,null,2)+"\n");console.log(JSON.stringify(result,null,2));
