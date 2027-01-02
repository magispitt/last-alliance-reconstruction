"use strict";
// Independent artifact verifier in the permitted scripts lane. No campaign mutations.
const fs=require("node:fs"),path=require("node:path"),z=require("node:zlib"),assert=require("node:assert/strict"),crypto=require("node:crypto"),B=require("./build_p02d_network.cjs"),R=require("./build_p02b_roster.cjs"),A=require("../lb/economic_allocation_p02a.cjs"),N=require("../lb/domestic_network_p02c.cjs"),D=require("../lb/domestic_network_p02d.cjs");
const sum=N.sum,by=(a,k)=>new Map(a.map(x=>[x[k],x])),root=path.resolve(__dirname,".."),ref=path.join(root,"reference"),run=path.join(root,"runs/p02d"),browser=process.argv[2]??path.join(root,"browser"),read=p=>z.gunzipSync(fs.readFileSync(p)),sha=b=>crypto.createHash("sha256").update(b).digest("hex"),start=Date.now();
const rb=read(path.join(ref,"p02d_opening_resource_manifest.json.gz")),eb=read(path.join(run,"scenario-evidence.json.gz")),r=JSON.parse(rb),evidence=JSON.parse(eb),stored=JSON.parse(fs.readFileSync(path.join(run,"summary.json")));
const rebuilt=B.build(browser);assert.deepEqual(rb,Buffer.from(JSON.stringify(rebuilt.result)+"\n"));assert.deepEqual(eb,Buffer.from(JSON.stringify(rebuilt.evidence)+"\n"));assert.equal(sha(rb),stored.manifestSHA256);assert.equal(sha(eb),stored.scenarioEvidenceSHA256);
const original=JSON.parse(read(path.join(ref,"p02b_formation_manifest.json.gz"))),econ=JSON.parse(fs.readFileSync(path.join(ref,"p02a_economic_input.json"))),topo=JSON.parse(read(path.join(ref,"p02c_domestic_placement.json.gz"))),sourceRows=N.csvParse(read(path.join(root,"runs/p01r/reconciled/cohort-hex-register.csv.gz")).toString("utf8")),base=R.loadSource(browser,path.join(ref,"p02a_economic_input.json")),state=base.runtime.EVS.open().state,S=base.runtime.EVS.context().S,g=N.graph(state),ni=by(r.network.nodes,"id"),compAt=new Map(topo.components.flatMap(c=>c.cells.map(h=>[h,c]))),alloc=A.allocate(econ),old=by(alloc.siteAllocations,"id");
const c={sourceRows:0,sourceParents:0,depots:0,variants:0,formationPackages:0,sourceLots:0,scenarios:0,monthlyTurns:0,marches:0,edgeChecks:0,freightOrders:0,distinctEngineEdges:0,protectedCarryChecks:0,steadyTargets:0,regionalChecks:0};
assert.equal(r.policy.selectedVariant,null);assert.deepEqual(r.variants.map(v=>v.basis),["valueMicro","populationMicro"]);
assert.equal(r.sourceAttribution.length,26659);assert.equal(new Set(r.sourceAttribution.map(x=>x.row)).size,26659);
for(let i=0;i<sourceRows.length;i++){const a=r.sourceAttribution[i],b=sourceRows[i];assert.equal(a.row,b.row);assert.equal(a.valueMicro,A.toMicro(b.value_tgve));assert.equal(a.populationMicro,A.toMicro(b.population));assert.equal(a.priorSite,b.site||null);assert.equal(a.sourceHex,b.source_hex);
 if(a.site){const n=ni.get(a.site);assert(n);if(a.scope==="prior-issued"){const from=econ.nodes.find(d=>d.id===b.site);assert.equal(n.owner,from.owner);if(a.site!==b.site){assert.equal(g.hex.get(a.hex).owner,n.owner);assert.equal(b.economic_actor,n.owner);assert.equal(compAt.get(a.hex).id,n.component)}}else{assert.equal(a.scope,"new-local-issue-proposed");assert.equal(a.site,"p02d-dol-guldur");assert.equal(b.archive_eligibility,"included");assert.equal(b.economic_actor,"Lórinand");assert.equal(compAt.get(a.hex).id,"111,-1")}}
 else assert(a.scope==="included-unissued"||a.scope==="withheld");c.sourceRows++}
for(const n of ni.values()){assert.equal(g.hex.get(n.hex).owner,n.owner);assert(g.pass(g.hex.get(n.hex)));assert(S.constructionFriend(state,n.owner,n.owner));assert.equal(compAt.get(n.hex).id,n.component);
 const rows=r.sourceAttribution.filter(x=>x.site===n.id);assert.equal(n.valueMicro,sum(rows,x=>x.valueMicro));assert.equal(n.populationMicro,sum(rows,x=>x.populationMicro));assert.equal(n.records,rows.length);assert.equal(n.monthlySP,sum(n.issueParents,x=>x.monthlySP));assert.equal(n.annualSP,sum(n.issueParents,x=>x.annualSP));c.depots++}
for(const p of r.network.issueParents){const n=r.network.nodes.flatMap(n=>n.issueParents).filter(x=>x.parent===p.id);assert.equal(sum(n,x=>x.monthlySP),p.monthlySP);assert.equal(sum(n,x=>x.annualSP),p.annualSP);if(!p.newLocalProposal){assert.equal(p.monthlySP,old.get(p.id).monthlySP);assert.equal(p.annualSP,old.get(p.id).annualSP)}else assert.equal(p.monthlySP,106207);c.sourceParents++}
assert.equal(sum(r.network.nodes,n=>n.monthlySP),168826191);
const edgeCache=new Map(),edge=(a,b)=>{let k=a+"|"+b;if(!edgeCache.has(k)){edgeCache.set(k,S.edge(state,a,b));c.distinctEngineEdges++}return edgeCache.get(k)};
const pathCost=(p,owner)=>{let cost=0;for(let i=0;i<p.length;i++){assert.equal(g.hex.get(p[i]).owner,owner);if(i){cost+=edge(p[i-1],p[i]);c.edgeChecks++}}return cost};
const co=by(base.source.cohorts,"id"),lotC=i=>co.get(original.sourceLots[i].cohortId),originalMap=new Map();
const pk=(p,target)=>{const add=(k,q)=>target.set(k,(target.get(k)??0)+q);add(p.primary+"|primary",p.quantity);for(const x of p.companions)add(p.primary+"|"+x.lot+"|"+x.role,x.quantity)};
for(const f of original.formations)for(const p of f.packages)pk(p,originalMap);
for(const h of original.held)pk(h,originalMap);
for(const v of r.variants){
 c.variants++;const draft=v.purchased,lot=original.sourceLots,used=Array(lot.length+1).fill(0),map=new Map(),carry=by(v.openingCarry,"formation"),depots=by(v.depots,"site"),forms=by(v.formations,"id");
 assert.equal(draft.i,lot.length);assert.equal(draft.quantity,2348);assert.equal(v.purchase.firstIssueDebitSP,1690560);assert.equal(v.purchase.upkeepMonthlySP,140880);
 for(const f of v.formations){assert.equal(ni.get(f.site).owner,f.owner);assert.equal(ni.get(f.site).hex,f.hex);let daily=0,slots=0;
  for(const p of f.packages){c.formationPackages++;pk({...p,companions:p.companions.filter(x=>x.lot!==draft.i)},map);if(lotC(p.primary).kind==="chariot"){assert.equal(sum(p.companions.filter(x=>x.role==="draft"),x=>x.quantity),p.quantity*2);assert.equal(sum(p.companions.filter(x=>x.role==="crew"),x=>x.quantity),p.quantity*2);assert.equal(f.owner,"Khand")}
   for(const x of [{lot:p.primary,quantity:p.quantity},...p.companions]){used[x.lot]+=x.quantity;const co=x.lot===draft.i?draft:lotC(x.lot);assert.equal(x.lot===draft.i?draft.owner:lot[x.lot].owner,f.owner);daily+=x.quantity*({personnel:1,creature:2,hardware:0}[co.domain]);slots+=x.quantity}
  }assert.equal(daily,f.metrics.dailySP);assert.equal(slots,f.metrics.slots);assert(slots<=10000);
  assert.equal(carry.get(f.id).stock,daily*60);assert.equal(carry.get(f.id).capacity,daily*60);
 }
 assert.deepEqual([...map].sort(),[...originalMap].sort(),"source role and primary-companion pair lineage changed");
 for(const x of [...v.siteService,...original.reserves])used[x.lot]+=x.quantity;
 assert.deepEqual(used,[...lot.map(x=>x.quantity),draft.quantity]);c.sourceLots+=used.length;
 for(const a of v.regionApportionment){assert.equal(a.afterPersonnel,sum(v.formations.filter(f=>f.owner===a.owner&&compAt.get(f.hex).id===a.component),f=>f.metrics.personnel));c.regionalChecks++}
 for(const a of ["Northmen","Hostile Mountain Men","Lórinand"]){const x=v.regionApportionment.filter(d=>d.owner===a).sort((a,b)=>N.cmp(a.component,b.component));assert.deepEqual(x.map(d=>d.afterPersonnel),D.apportion(sum(x,d=>d.beforePersonnel),x.map(d=>d[v.basis])))}
 assert.equal(sum(v.formations,f=>f.metrics.personnel),1041952);assert.equal(sum(v.formations,f=>f.metrics.pairedMounts),119675);assert.equal(sum(v.factions,f=>f.monthlyRationsSP),38619180);
 assert.equal(v.steady.filter(t=>t.poiIds.length).length,120);assert.equal(v.steady.filter(t=>t.poiIds.length&&t.steadyShortfallSP>0).length,89);c.steadyTargets+=v.steady.length;
 const scenarios=evidence.variants.find(x=>x.basis===v.basis).scenarios;assert.equal(scenarios.length,203);
 for(const sc of scenarios){c.scenarios++;const fids=new Set(sc.plans.map(p=>p.formation)),siteIds=[...depots.values()].filter(n=>n.owner===sc.owner&&n.component===sc.component).map(n=>n.site),stocks=Object.fromEntries(siteIds.map(id=>[id,depots.get(id).openingStockSP])),groupStock=new Map(sc.plans.map(p=>[p.formation,carry.get(p.formation).stock])),locations=new Map(sc.plans.map(p=>[p.formation,p.origin]));
  assert.equal(fids.size,sc.plans.length);assert.equal(fids.size,v.formations.filter(f=>siteIds.includes(f.site)).length);
  for(const [t,turn] of sc.turns.entries()){c.monthlyTurns++;const needs=Object.fromEntries(siteIds.map(id=>[id,depots.get(id).serviceMonthlySP]));for(const x of turn.loads){assert(fids.has(x.formation)&&siteIds.includes(x.site));needs[x.site]+=x.quantity}
   assert.deepEqual(needs,turn.needs);
   const edges={},net=Object.fromEntries(siteIds.map(id=>[id,0]));
   for(const tr of turn.transfers){assert(siteIds.includes(tr.from)&&siteIds.includes(tr.to));assert.equal(tr.path[0],ni.get(tr.from).hex);assert.equal(tr.path.at(-1),ni.get(tr.to).hex);assert(tr.path.length-1<=12);pathCost(tr.path,sc.owner);net[tr.from]+=tr.quantity;net[tr.to]-=tr.quantity;for(let i=1;i<tr.path.length;i++){const k=N.sorted([tr.path[i-1],tr.path[i]]).join("|");edges[k]=(edges[k]??0)+tr.quantity;assert(edges[k]<=100000)}c.freightOrders++}
   assert.deepEqual(edges,turn.edgeLoads);let usedIssue=0;
   for(const id of siteIds){const depot=depots.get(id),effective=t===0?0:depot.monthlySP-(t===1?depot.firstIssueDebitSP:0);assert.equal(turn.effectiveIssue[id],effective);const used=needs[id]-turn.deficitDrawFromOpeningStock[id]+net[id];assert(used>=0&&used<=effective);usedIssue+=used;stocks[id]+=used;assert(stocks[id]<=depot.capacitySP)}
   assert.equal(usedIssue,turn.usedIssueSP);assert.equal(sum(siteIds,id=>turn.effectiveIssue[id])-usedIssue,turn.unspentIssueSP);
   for(const tr of turn.transfers){assert(stocks[tr.from]>=tr.quantity);stocks[tr.from]-=tr.quantity;stocks[tr.to]+=tr.quantity;assert(stocks[tr.to]<=depots.get(tr.to).capacitySP)}
   for(const id of siteIds){stocks[id]-=needs[id];assert(stocks[id]>=depots.get(id).protectedServiceSP);}
   for(const p of sc.plans){const step=p.steps[t],d=p.protectedDailySP,from=locations.get(p.formation);assert.equal(step.from,from);assert.equal(step.mp,pathCost(step.path,sc.owner));assert(step.mp<=30);const getHex=id=>ni.get(id)?.hex??id.slice(4);assert.equal(step.path[0],getHex(step.from));assert.equal(step.path.at(-1),getHex(step.to));let sp=groupStock.get(p.formation);
    for(const load of turn.loads.filter(x=>x.formation===p.formation&&x.phase==="before-march")){assert.equal(load.site,step.from);sp+=load.quantity}assert(sp<=d*60);assert(sp>=d*step.mp);sp-=d*step.mp;if(step.mp)c.marches++;
    for(const load of turn.loads.filter(x=>x.formation===p.formation&&x.phase==="arrival-before-month-end")){assert.equal(load.site,step.to);sp+=load.quantity}assert(sp<=d*60);sp-=d*(30-step.mp);assert(sp>=d*30);groupStock.set(p.formation,sp);locations.set(p.formation,step.to);c.protectedCarryChecks++;
   }
  }
  for(const p of sc.plans)assert.equal(locations.get(p.formation),p.origin);
 }
}
// Independent fixture: two 12-range legs share one physical edge in opposing
// directions; 100 SP/month on that edge permits only 50 SP of end-to-end flow.
const fixture={nodes:[{id:"a",hex:"0,0",owner:"X",component:"a",monthlySP:100},{id:"b",hex:"2,0",owner:"X",component:"a",monthlySP:0},{id:"c",hex:"1,1",owner:"X",component:"a",monthlySP:0}]},links={links:[{from:"a",to:"b",path:["0,0","1,0","2,0"],edges:2,outMP:4,backMP:4},{from:"b",to:"c",path:["2,0","1,0","1,1"],edges:2,outMP:4,backMP:4}]},net=D.network(links,fixture),flow=D.dispatch(fixture.nodes,net,{a:0,b:0,c:100},{a:100,b:0,c:0},100);
assert.equal(flow.totalDeficit,50);assert.equal(flow.edgeLoads["1,0|2,0"],100);assert.equal(flow.transfers.length,2);assert.deepEqual(D.apportion(9,[2,1]),[6,3]);
const result={status:"PASS",checks:c,canonicalManifestSHA256:sha(rb),canonicalScenarioEvidenceSHA256:sha(eb),sharedEdgeFixture:"PASS",deterministicRegeneration:"PASS",seconds:(Date.now()-start)/1000,scope:"finite scenario artifact replay; not live engine genesis, actual march acceptance or global max-flow proof"};
fs.writeFileSync(path.join(run,"verification.json"),JSON.stringify(result,null,2)+"\n");console.log(JSON.stringify(result,null,2));
