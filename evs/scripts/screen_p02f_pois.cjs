"use strict";
// Paired finite march-and-return P02D screens. Preserve the exact topology,
// time policy, protected rations and greedy freight rule; bound each conversion
// and sequential relay receipt by the existing depot's physical capacity.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const B=require("./build_p02f_restationing.cjs"),D=require("../lb/domestic_network_p02d_revised.cjs"),Z=require("./size_p02d_network.cjs"),N=require("../lb/domestic_network_p02c.cjs");
const m=B.read("p02d_opening_approved_v2.json.gz"),topo=B.read("p02c_domestic_placement.json.gz"),patch=JSON.parse(B.source("p02f_restationing.json")),eco={nodes:m.network.nodes},net=D.network(topo,eco),sum=N.sum,cmp=N.cmp;
const rows=[],moveBy=new Map(patch.moves.map(x=>[x.formation,x])),balanceBy=new Map(patch.balances.map(x=>[x.site,x]));
function dispatch(ns,needs,stock,depots){
 // Same local-first, most-deficient-receiver then nearest-surplus-donor algorithm
 // as P02D. A transfer also has to fit every sequential relay's current room.
 const left=new Map(ns.map(n=>[n.id,Math.max(0,stock[n.id]-(needs[n.id]??0))])),def=new Map(ns.map(n=>[n.id,Math.max(0,(needs[n.id]??0)-stock[n.id])])),edges=new Map(),transfers=[];let capacityLimited=0;
 for(const n of [...ns].sort((a,b)=>def.get(b.id)-def.get(a.id)||cmp(a.id,b.id))){
  if(!def.get(n.id))continue;
  const ds=ns.filter(d=>d.id!==n.id&&left.get(d.id)>0).map(d=>({d,r:net.route(d.id,n.id)})).filter(x=>x.r).sort((a,b)=>a.r.mp-b.r.mp||cmp(a.d.id,b.d.id));
  for(const {d,r} of ds){
   let q=Math.min(left.get(d.id),def.get(n.id));for(const [e,k] of r.edges)q=Math.min(q,Math.floor((m.rules.edgeFreight-(edges.get(e)??0))/k));
   const old=q;for(const leg of r.legs)q=Math.min(q,depots.get(leg.to).capacitySP-stock[leg.to]);
   if(q<old)capacityLimited++;if(!q)continue;
   left.set(d.id,left.get(d.id)-q);def.set(n.id,def.get(n.id)-q);
   for(const leg of r.legs){assert(stock[leg.from]>=q);stock[leg.from]-=q;stock[leg.to]+=q;assert(stock[leg.to]<=depots.get(leg.to).capacitySP);transfers.push({...leg,quantity:q})}
   for(const [e,k] of r.edges)edges.set(e,(edges.get(e)??0)+q*k);
   if(!def.get(n.id))break;
  }
 }
 assert([...edges.values()].every(v=>v<=m.rules.edgeFreight));return {def,capacityLimited};
}
function screen(newOpening){
 const depots=new Map(m.depots.map(d=>[d.site,{...d,openingStockSP:newOpening?balanceBy.get(d.site).afterStockSP:d.openingStockSP}]));
 const groups=m.roster.formations.map(g=>newOpening&&moveBy.has(g.id)?{...g,site:moveBy.get(g.id).to,hex:moveBy.get(g.id).toHex}:g);
 const results=[];
 for(const c of topo.components){
  const ns=eco.nodes.filter(n=>n.owner===c.owner&&n.component===c.id),gs=groups.filter(g=>ns.some(n=>n.id===g.site));if(!ns.length)continue;
  const targets=Z.targetList(c,ns,topo,eco);
  for(const sc of Z.scenarioPlans(c,gs,targets,net)){
   const plan=Z.schedule(sc,net,m.rules),stock=Object.fromEntries(ns.map(n=>[n.id,depots.get(n.id).openingStockSP])),credit=Object.fromEntries(ns.map(n=>[n.id,0])),carry=new Map(plan.plans.map(p=>[p.formation,p.protectedDailySP*60]));
   let unmet=0,capacityLimited=0;const shortSites=new Set();
   for(let t=0;t<Math.max(1,plan.months);t++){
    const needs=Object.fromEntries(ns.map(n=>[n.id,depots.get(n.id).serviceMonthlySP]));
    for(const p of plan.plans){const step=p.steps[t],r=p.protectedDailySP*30;let s=carry.get(p.formation);
     if(net.nodes.has(step.from)){const q=2*r-s;assert(q>=0);needs[step.from]+=q;s+=q}
     s-=p.protectedDailySP*step.mp;assert(s>=0);
     if(step.kind==="return-spur"){needs[step.to]+=r;s+=r}
     s-=p.protectedDailySP*(30-step.mp);assert(s>=r&&s<=2*r);carry.set(p.formation,s);
    }
    for(const n of ns){const d=depots.get(n.id),id=n.id,issue=t?n.monthlySP-(t===1?d.firstIssueDebitSP:0):0;assert(issue>=0);credit[id]+=issue;
     const limit=Math.min(d.openingStockSP+n.monthlySP,d.capacitySP-d.largestMonthlyReceiptSP),quantity=Math.min(credit[id],Math.max(0,limit-stock[id]));
     credit[id]-=quantity;stock[id]+=quantity;assert(stock[id]<=d.capacitySP);
    }
    const flow=dispatch(ns,needs,stock,depots);capacityLimited+=flow.capacityLimited;
    for(const n of ns){const id=n.id,paid=Math.min(stock[id],needs[id]),short=needs[id]-paid;stock[id]-=paid;assert.equal(short,flow.def.get(id));if(short){shortSites.add(id);unmet+=short}}
   }
   results.push({id:sc.id,owner:c.owner,component:c.id,kind:sc.kind,poi:sc.kind==="concentration"&&sc.targets.some(t=>t.poiIds.length),months:Math.max(1,plan.months),pass:unmet===0,unmetSP:unmet,capacityLimited,shortSites:[...shortSites].sort().join(";")});
  }
 }
 return results;
}
const old=screen(false),fresh=screen(true);
assert.equal(old.length,m.summary.scenarioCount);assert.equal(old.filter(r=>r.poi).length,120);assert.equal(old.filter(r=>!r.pass).length,m.summary.scenarioFailed);assert.equal(old.filter(r=>r.poi&&!r.pass).length,m.summary.poiFailed);
for(const r of old){const prior=m.scenarios.find(s=>s.id===r.id);assert.equal(r.unmetSP,prior.totalConditionalUnmetSP,"baseline parity "+r.id)}
assert.deepEqual(old.map(r=>r.id),fresh.map(r=>r.id));
function stats(a){return {scenarios:a.length,failed:a.filter(r=>!r.pass).length,poi:a.filter(r=>r.poi).length,poiFailed:a.filter(r=>r.poi&&!r.pass).length,capacityLimitedScenarios:a.filter(r=>r.capacityLimited>0).length,underflowDepots:new Set(a.flatMap(r=>r.shortSites?r.shortSites.split(";"):[])).size}}
for(let i=0;i<old.length;i++){const a=old[i],b=fresh[i];rows.push({...a,beforePass:a.pass,afterPass:b.pass,beforeUnmetSP:a.unmetSP,afterUnmetSP:b.unmetSP,afterMonths:b.months,afterCapacityLimited:b.capacityLimited,afterShortSites:b.shortSites})}
const result={before:stats(old),after:stats(fresh),baselineExactUnmetParity:true,poiImproved:rows.filter(r=>r.poi&&!r.beforePass&&r.afterPass).length,poiRegressed:rows.filter(r=>r.poi&&r.beforePass&&!r.afterPass).length};
fs.writeFileSync(path.join(B.run,"finite-poi-screens.csv"),B.csv(rows));fs.writeFileSync(path.join(B.run,"finite-poi-summary.json"),JSON.stringify(result,null,2)+"\n");console.log(JSON.stringify(result,null,2));
