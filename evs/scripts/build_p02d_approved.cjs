"use strict";
const fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto"),z=require("node:zlib"),assert=require("node:assert/strict");
const B=require("./build_p02b_roster.cjs"),N=require("../lb/domestic_network_p02c.cjs"),D=require("../lb/domestic_network_p02d_revised.cjs"),Z=require("./size_p02d_network.cjs"),A=require("../lb/economic_allocation_p02a.cjs");
const sum=N.sum,by=(a,k)=>new Map(a.map(x=>[x[k],x])),root=path.resolve(__dirname,".."),ref=path.join(root,"reference"),run=path.join(root,"runs/p02d/revised"),sha=b=>crypto.createHash("sha256").update(b).digest("hex"),encode=o=>Buffer.from(JSON.stringify(o)+"\n");
const expect=(file,hash)=>{const b=fs.readFileSync(file);assert.equal(sha(b),hash,file);return b};
function build(browser=path.join(root,"browser")){
 const eb=expect(path.join(ref,"p02a_economic_input.json"),"024d1f6d3a61d742d06d968bc967a398dd4396725b6dfe0036b8667621b5c49f"),mb=expect(path.join(ref,"p02b_formation_manifest.json.gz"),"e6367acb862dbaf48c3b8b9ec16a3d60b0902e43d522817867dae3e6321dc2bd"),tb=expect(path.join(ref,"p02c_domestic_placement.json.gz"),"278a1ba65a5c153c50d2b26bcb58dc9442a892d21d9be61b90817cef25a0d3a7"),rb=expect(path.join(root,"runs/p01r/reconciled/cohort-hex-register.csv.gz"),"ff995c2bd4e9cbc78cf741e5b7fa16d49eef5caa00db00dc02b8ea63e9c121a7");
 const e=JSON.parse(eb),m=JSON.parse(z.gunzipSync(mb)),topo=JSON.parse(z.gunzipSync(tb)),rows=N.csvParse(z.gunzipSync(rb).toString("utf8")),loaded=B.loadSource(browser,path.join(ref,"p02a_economic_input.json")),state=loaded.runtime.EVS.open().state,g=N.graph(state),rules=m.rules;
 assert.equal(loaded.provenance.sourceSha256,m.provenance.sourceSha256);
 const eco=D.catchments(e,rows,topo,g),net=D.network(topo,eco),roster=D.buildRoster(m,loaded.source,topo,eco,"valueMicro",2),groups=by(roster.formations,"id");
 const u=roster.regionRows.filter(x=>x.owner==="Native peoples of future Umbar");assert.equal(u.find(x=>x.component==="100,71").afterPersonnel,3404);assert.equal(u.find(x=>x.component==="100,86").afterPersonnel,10300);
 const daily={};for(const x of roster.siteService)daily[x.site]=(daily[x.site]??0)+x.dailySP;
 const service={...daily};for(const f of roster.formations)daily[f.site]=(daily[f.site]??0)+f.metrics.dailySP;
 const depots=eco.nodes.map(n=>({site:n.id,owner:n.owner,hex:n.hex,component:n.component,monthlySP:n.monthlySP,annualSP:n.annualSP,localDailySP:daily[n.id]??0,serviceMonthlySP:(service[n.id]??0)*30,openingStockSP:(daily[n.id]??0)*60,firstIssueDebitSP:n.id==="home-17"?1690560:0,largestMonthlyReceiptSP:0,worstUnderflowSP:0,underflowScenarios:0}));
 const ds=by(depots,"site"),scenarios=[],steady=[],evidence=[],carry=roster.formations.map(f=>({formation:f.id,site:f.site,owner:f.owner,dailySP:f.metrics.dailySP,stock:f.metrics.dailySP*60,capacity:f.metrics.dailySP*60})),region=[];
 for(const c of topo.components){
  const ns=eco.nodes.filter(n=>n.owner===c.owner&&n.component===c.id),fs=roster.formations.filter(f=>ns.some(n=>n.id===f.site));if(!ns.length)continue;
  const targets=Z.targetList(c,ns,topo,eco),monthlyIssue=sum(ns,n=>n.monthlySP),monthlyRations=sum(ns,n=>ds.get(n.id).localDailySP*30),issue=Object.fromEntries(ns.map(n=>[n.id,n.monthlySP]));
  for(const t of targets){const needs=Object.fromEntries(ns.map(n=>[n.id,ds.get(n.id).serviceMonthlySP]));needs[t.node]+=sum(fs,f=>f.metrics.dailySP*30);const flow=D.dispatch(ns,net,needs,issue,rules.edgeFreight);steady.push({owner:c.owner,component:c.id,hex:t.hex,node:t.node,kind:t.kind,poiIds:t.poiIds,monthlyRationsSP:monthlyRations,shortfallSP:flow.totalDeficit});}
  for(const sc of Z.scenarioPlans(c,fs,targets,net)){
   const plan=Z.schedule(sc,net,rules),months=Math.max(1,plan.months),stock=Object.fromEntries(ns.map(n=>[n.id,ds.get(n.id).openingStockSP])),credit=Object.fromEntries(ns.map(n=>[n.id,0])),groupStock=new Map(plan.plans.map(p=>[p.formation,p.protectedDailySP*60])),turns=[],underflows=[],perSite=new Map();let grossIssued=0,converted=0,unmet=0,first=null;
   for(let t=0;t<months;t++){
    const needs=Object.fromEntries(ns.map(n=>[n.id,ds.get(n.id).serviceMonthlySP])),loads=[];
    // Ideal protected-load requirements (after any failed stock event subsequent
    // demands remain a conditional sizing screen, never a claim troops moved).
    for(const p of plan.plans){const step=p.steps[t],m=p.protectedDailySP*30;let s=groupStock.get(p.formation);
     if(net.nodes.has(step.from)){const q=m*2-s;assert(q>=0);if(q){loads.push({formation:p.formation,site:step.from,quantity:q,phase:"before-march"});needs[step.from]+=q;s+=q}}
     s-=p.protectedDailySP*step.mp;assert(s>=0);
     if(step.kind==="return-spur"){loads.push({formation:p.formation,site:step.to,quantity:m,phase:"arrival-before-month-end"});needs[step.to]+=m;s+=m}
     s-=p.protectedDailySP*(30-step.mp);assert(s>=m&&s<=2*m);groupStock.set(p.formation,s);
    }
    const incomingIssue={},conversion={};
    for(const n of ns){const d=ds.get(n.id),id=n.id,q=t?n.monthlySP:0,cost=t===1?d.firstIssueDebitSP:0;assert(q>=cost);incomingIssue[id]=q-cost;grossIssued+=q;credit[id]+=q-cost;
     // Bank residual finite fiscal credit; convert into stock only up to
     // opening stock + one gross issue, keeping the receipt allowance clear.
     const room=Math.max(0,d.openingStockSP+n.monthlySP-stock[id]),s=Math.min(room,credit[id]);credit[id]-=s;stock[id]+=s;conversion[id]=s;converted+=s;
    }
    const flow=D.dispatch(ns,net,needs,stock,rules.edgeFreight),receipt={};
    for(const tr of flow.transfers){assert(stock[tr.from]>=tr.quantity);stock[tr.from]-=tr.quantity;stock[tr.to]+=tr.quantity;receipt[tr.to]=(receipt[tr.to]??0)+tr.quantity}
    const failures={};for(const n of ns){const d=ds.get(n.id),id=n.id,received=receipt[id]??0;d.largestMonthlyReceiptSP=Math.max(d.largestMonthlyReceiptSP,received);const paid=Math.min(stock[id],needs[id]);stock[id]-=paid;const deficit=needs[id]-paid;assert.equal(deficit,flow.deficit[id]);if(deficit){failures[id]=deficit;underflows.push({scenario:sc.id,month:t+1,site:id,owner:n.owner,needSP:needs[id],paidSP:paid,underflowSP:deficit});if(!first)first={month:t+1,site:id,SP:deficit};perSite.set(id,(perSite.get(id)??0)+deficit);unmet+=deficit}}
    turns.push({month:t+1,needs,loads,incomingIssue,conversion,transfers:flow.transfers,edgeLoads:flow.edgeLoads,receipt,shortfall:failures,stockAfter:{...stock},creditAfter:{...credit}});
   }
   for(const [id,q] of perSite){const d=ds.get(id);d.underflowScenarios++;d.worstUnderflowSP=Math.max(d.worstUnderflowSP,q)}
   const result={id:sc.id,owner:c.owner,component:c.id,kind:sc.kind,targets:sc.targets.map(t=>t.hex),poiIds:sc.targets.flatMap(t=>t.poiIds),formations:sc.assign.length,months,pass:!first,firstUnderflow:first,totalConditionalUnmetSP:unmet,grossIssueSP:grossIssued,convertedSP:converted};
   scenarios.push(result);evidence.push({...result,plans:plan.plans,turns,underflows});
  }
  region.push({owner:c.owner,component:c.id,monthlyIssueSP:monthlyIssue,monthlyRationsSP:monthlyRations,monthlyMarginSP:monthlyIssue-monthlyRations,personnel:sum(fs,f=>f.metrics.personnel),sites:ns.length,targets:targets.length});
 }
 for(const d of depots)d.capacitySP=Math.max(1,d.openingStockSP+d.monthlySP+d.largestMonthlyReceiptSP);
 // Independently replay physical and fiscal balances using the final capacity.
 let checked=0;for(const sc of evidence){let ns=depots.filter(d=>d.owner===sc.owner&&d.component===sc.component),stock=Object.fromEntries(ns.map(d=>[d.site,d.openingStockSP])),cash=Object.fromEntries(ns.map(d=>[d.site,0]));
  for(const t of sc.turns){for(const d of ns){let id=d.site;cash[id]+=t.incomingIssue[id];assert(cash[id]>=t.conversion[id]);cash[id]-=t.conversion[id];stock[id]+=t.conversion[id];assert(stock[id]<=d.capacitySP)}
   for(const tr of t.transfers){assert(stock[tr.from]>=tr.quantity);stock[tr.from]-=tr.quantity;stock[tr.to]+=tr.quantity;assert(stock[tr.to]<=ds.get(tr.to).capacitySP)}
   for(const d of ns){let id=d.site,paid=Math.min(stock[id],t.needs[id]);stock[id]-=paid;assert.equal(t.needs[id]-paid,t.shortfall[id]??0);assert.equal(stock[id],t.stockAfter[id]);assert.equal(cash[id],t.creditAfter[id]);assert(stock[id]>=0&&stock[id]<=d.capacitySP&&cash[id]>=0);checked++}
  }
 }
 const factions=N.sorted(new Set(region.map(r=>r.owner))).map(owner=>{const rg=region.filter(r=>r.owner===owner),ns=depots.filter(d=>d.owner===owner),sc=scenarios.filter(s=>s.owner===owner),f=roster.formations.filter(f=>f.owner===owner);return {owner,personnel:sum(f,x=>x.metrics.personnel),monthlyIssueSP:sum(rg,x=>x.monthlyIssueSP),monthlyRationsSP:sum(rg,x=>x.monthlyRationsSP),monthlyMarginSP:sum(rg,x=>x.monthlyMarginSP),depotStockSP:sum(ns,x=>x.openingStockSP),carrySP:sum(carry.filter(x=>x.owner===owner),x=>x.stock),capacitySP:sum(ns,x=>x.capacitySP),scenarios:sc.length,failedScenarios:sc.filter(x=>!x.pass).length,underflowDepots:ns.filter(x=>x.underflowScenarios).length}});
 const summary={nodes:depots.length,formations:roster.formations.length,personnel:sum(roster.formations,f=>f.metrics.personnel),mobileCreatures:sum(roster.formations,f=>f.metrics.creatures),hardware:sum(roster.formations,f=>f.metrics.hardware),monthlyIssueSP:sum(depots,d=>d.monthlySP),monthlyRationsSP:sum(depots,d=>d.localDailySP*30),depotStockSP:sum(depots,d=>d.openingStockSP),carrySP:sum(carry,d=>d.stock),totalStockSP:sum(depots,d=>d.openingStockSP)+sum(carry,d=>d.stock),capacitySP:sum(depots,d=>d.capacitySP),priorTotalStockSP:450299933,scenarioCount:scenarios.length,scenarioFailed:scenarios.filter(s=>!s.pass).length,poiHexes:steady.filter(s=>s.poiIds.length).length,poiFailed:scenarios.filter(s=>s.kind==="concentration"&&s.poiIds.length&&!s.pass).length,underflowDepots:depots.filter(d=>d.underflowScenarios).length,steadyPoiFailures:steady.filter(s=>s.poiIds.length&&s.shortfallSP).length,priorSteadyPoiFailures:89,sourceRows:eco.sourceRows.length,verifiedSiteTurns:checked};
 const result={schema:"EVS-p02d-opening-approved-v2",provenance:{ownerDecisionCommit:"c21c61c1a11b36c6672978304814e3d565270b4d",ownerDecisionBlob:"113395ff0f7271c6e455b7a712a660df736ceb97",p02a:sha(eb),p02b:sha(mb),p02c:sha(tb),p01:sha(rb),archivedCandidate:"evs/reference/p02d_opening_resource_manifest.json.gz",archivedPopulationSensitivity:"populationMicro in archived candidate only"},policy:{selectedVariant:"valueMicro",teamSize:2,SPPerDraftAnimal:720,firstIssueDebitSP:1690560,openingStock:"60 days of local actual assigned formation and fixed site demand; separate carried endowment",capacity:"opening stock + one gross issue + max monthly receipt; min 1",issue:"local prior monthly issue, retain unconverted finite local credit; no additional sources except approved formerly unissued Dol Guldur/Umbar",edgeCap:100000,readiness:"finite deployed-return stock screen; failures explicit; steady 89/120 prior limitations accepted"},rules,network:{nodes:eco.nodes,links:topo.links,isolated:eco.isolated,issueParents:eco.parents,sourceScopes:eco.scopes,sourceAttribution:eco.sourceRows},roster:{...roster,purchase:{quantity:2348,priceSP:720,totalSP:1690560,monthlyUpkeepSP:140880}},depots,carry,region,factions,scenarios,steady,summary};
 assert.equal(summary.depotStockSP,77238360);assert.equal(summary.carrySP,77235480);assert.equal(summary.monthlyIssueSP,171111636);assert.equal(summary.personnel,1041952);assert.equal(summary.poiHexes,120);
 return {result,evidence:{schema:"EVS-p02d-approved-scenario-evidence-v2",scenarios:evidence}};
}
const q=x=>'"'+String(typeof x==="object"&&x!==null?JSON.stringify(x):x??"").replaceAll('"','""')+'"',csv=a=>{let cols=Object.keys(a[0]);return [cols,...a.map(x=>cols.map(k=>x[k]))].map(r=>r.map(q).join(",")).join("\n")+"\n"};
function write({result:r,evidence:e}){const raw=encode(r),ev=encode(e),gz=z.gzipSync(raw,{level:9}),eg=z.gzipSync(ev,{level:9});fs.writeFileSync(path.join(ref,"p02d_opening_approved_v2.json.gz"),gz);fs.writeFileSync(path.join(run,"scenario-evidence.json.gz"),eg);for(const [name,rows] of [["depot-sizing",r.depots],["faction-affordability",r.factions],["regional-apportionment",r.roster.regionRows],["regional-affordability",r.region],["scenario-summary",r.scenarios],["underflows",e.scenarios.flatMap(s=>s.underflows)],["steady-state-screen",r.steady]])fs.writeFileSync(path.join(run,name+".csv"),csv(rows));const s={...r.summary,manifestSHA256:sha(raw),manifestGzipSHA256:sha(gz),evidenceSHA256:sha(ev),evidenceGzipSHA256:sha(eg)};fs.writeFileSync(path.join(run,"summary.json"),JSON.stringify(s,null,2)+"\n");return s}
if(require.main===module){console.log(JSON.stringify(write(build(process.argv[2])),null,2))}
module.exports={build,write};
