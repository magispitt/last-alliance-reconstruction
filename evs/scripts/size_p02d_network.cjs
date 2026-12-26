"use strict";
const assert=require("node:assert/strict"),D=require("../lb/domestic_network_p02d.cjs"),N=require("../lb/domestic_network_p02c.cjs");
const sum=N.sum,cmp=N.cmp,sort=N.sorted,by=(a,k)=>new Map(a.map(x=>[x[k],x]));
const DAY=30, DRAFT_PRICE=DAY*12*2; // one campaign-year of creature rations; provisional gameplay purchase price, not historical
function targetList(c,ns,topo,economy){
 const targets=new Map(ns.map(n=>[n.hex,{hex:n.hex,node:n.id,spur:null,kind:n.type,poiIds:[]}]));
 for(const v of topo.accessTrips.filter(v=>v.owner===c.owner&&v.component===c.id)){
  if(v.status==="no-domestic-home-anchor"&&c.owner==="Lórinand"&&v.hex==="115,-4"){const t=targets.get(v.hex);assert(t);t.poiIds=topo.poi.filter(p=>p.hex===v.hex&&p.owner===c.owner).map(p=>p.id);continue}
  if(!v.node)continue;const p=topo.poi.filter(p=>p.hex===v.hex&&p.owner===c.owner).map(p=>p.id);
  if(targets.has(v.hex)){targets.get(v.hex).poiIds=p;continue}
  targets.set(v.hex,{hex:v.hex,node:v.node,spur:v.leg,kind:"visit-spur",poiIds:p});
 }
 return [...targets.values()].sort((a,b)=>cmp(a.hex,b.hex));
}
function scenarioPlans(c,groups,targets,net){
 const scenarios=targets.map(t=>({id:c.owner+"/"+c.id+"/concentrate/"+t.hex,kind:"concentration",targets:[t],assign:groups.map(g=>({g,t}))}));
 // One representative concurrent two-destination split: longest separation in
 // the selected graph, assign existing intact formations by daily demand balance.
 if(groups.length>=2&&targets.length>=2){let pair=null,max=-1;for(let i=0;i<targets.length;i++)for(let j=i+1;j<targets.length;j++){const a=targets[i],b=targets[j],r=net.route(a.node,b.node);if(!r)continue;const d=r.mp+(a.spur?.outMP??0)+(b.spur?.outMP??0);if(d>max){max=d;pair=[a,b]}}
  if(pair){const qty=[0,0],assign=[];for(const g of [...groups].sort((a,b)=>b.metrics.dailySP-a.metrics.dailySP||cmp(a.id,b.id))){let i=qty[0]<=qty[1]?0:1;qty[i]+=g.metrics.dailySP;assign.push({g,t:pair[i]})}scenarios.push({id:c.owner+"/"+c.id+"/split/"+pair.map(t=>t.hex).join("+"),kind:"split",targets:pair,assign})}}
 return scenarios;
}
function schedule(plan,net,rules){
 const assignments=plan.assign.map(({g,t})=>{const outward=net.route(g.site,t.node),back=net.route(t.node,g.site);assert(outward&&back,"disconnected scenario");return {g,t,outward,back}}),longest=Math.max(0,...assignments.map(x=>x.outward.legs.length));
 // Conservative one complete month per depot link. All groups wait at service
 // node until last arrives. A depot target gets a full concentration month;
 // a spur target visits/camps to month end then returns next month.
 const maxMonths=longest+(plan.targets.some(t=>t.spur)?2:1)+Math.max(0,...assignments.map(x=>x.back.legs.length));
 const plans=[];
 for(const x of assignments){let loc=x.g.site,path=[];for(const l of x.outward.legs){path.push({from:loc,to:l.to,mp:l.mp,path:l.path,kind:"march"});loc=l.to}
   while(path.length<longest)path.push({from:loc,to:loc,mp:0,path:[net.nodes.get(loc).hex],kind:"wait"});
   if(x.t.spur){const l=x.t.spur;assert(l.outMP+l.backMP<=rules.movement);const remote="poi:"+x.t.hex;path.push({from:loc,to:remote,mp:l.outMP,path:l.path,kind:"visit"});path.push({from:remote,to:loc,mp:l.backMP,path:[...l.path].reverse(),kind:"return-spur"});}
   else{path.push({from:loc,to:loc,mp:0,path:[net.nodes.get(loc).hex],kind:"concentrate"});if(plan.targets.some(t=>t.spur))path.push({from:loc,to:loc,mp:0,path:[net.nodes.get(loc).hex],kind:"wait"})}
   for(const l of x.back.legs){assert.equal(l.from,loc);path.push({from:loc,to:l.to,mp:l.mp,path:l.path,kind:"return-home"});loc=l.to}
   while(path.length<maxMonths)path.push({from:loc,to:loc,mp:0,path:[net.nodes.get(loc).hex],kind:"wait-home"});assert.equal(loc,x.g.site);
   plans.push({formation:x.g.id,origin:x.g.site,target:x.t.hex,protectedDailySP:x.g.metrics.dailySP,steps:path});
 }
 return {months:maxMonths,plans};
}
function sizeVariant(roster,topo,economy,net,rules){
 assert.equal(rules.monthDays,DAY);assert.equal(rules.edgeFreight,100000);
 const service={};for(const x of roster.siteService)service[x.site]=(service[x.site]??0)+x.dailySP*DAY;
 const draftPurchase=roster.purchased.quantity*DRAFT_PRICE, openingCarry=roster.formations.map(g=>({formation:g.id,site:g.site,owner:g.owner,dailySP:g.metrics.dailySP,currentMonthSP:g.metrics.dailySP*DAY,protectedNextMonthSP:g.metrics.dailySP*DAY,stock:g.metrics.dailySP*DAY*2,capacity:g.metrics.dailySP*DAY*2}));
 const sizes=new Map(economy.nodes.map(n=>[n.id,{site:n.id,owner:n.owner,hex:n.hex,component:n.component,monthlySP:n.monthlySP,annualSP:n.annualSP,serviceMonthlySP:service[n.id]??0,firstIssueDebitSP:n.id==="home-17"?draftPurchase:0,protectedServiceSP:service[n.id]??0,maxScenarioDrawFromEndowmentSP:0,maxScenarioDrawId:null,maxInboundSP:0,maxTransitReceiptSP:0,maxMonthlyRequirementSP:0,maxBoundedDeficitSP:0}]));
 const scenarios=[],steady=[],regionSummary=[],detailed=[];
 for(const c of topo.components){
  const ns=economy.nodes.filter(n=>n.component===c.id&&n.owner===c.owner),groups=roster.formations.filter(x=>ns.some(n=>n.id===x.site));
  if(!ns.length)continue;
  const targets=targetList(c,ns,topo,economy),income=sum(ns,x=>x.monthlySP),buy=c.owner==="Khand"?draftPurchase:0,homeRations=sum(ns,n=>service[n.id]??0),mobileRations=sum(groups,g=>g.metrics.dailySP)*DAY;
  const issue=Object.fromEntries(ns.map(n=>[n.id,n.monthlySP]));
  const regularSurplus=income-homeRations-mobileRations,firstSurplus=regularSurplus-buy;
  const plans=scenarioPlans(c,groups,targets,net);
  // If a region has no mobile formations still model its fixed service and retained node.
  if(!groups.length&&plans.length===0)plans.push({id:c.owner+"/"+c.id+"/stationary",kind:"stationary",targets:[],assign:[]});
  for(const t of targets){const needs=Object.fromEntries(ns.map(n=>[n.id,service[n.id]??0]));needs[t.node]+=mobileRations;
   const flow=D.dispatch(ns,net,needs,issue,rules.edgeFreight);
   steady.push({basis:roster.basis,owner:c.owner,component:c.id,hex:t.hex,serviceNode:t.node,kind:t.kind,poiIds:t.poiIds,regionMonthlyIssue:income,monthlyDemand:homeRations+mobileRations,recurringRationMargin:regularSurplus,steadyShortfallSP:flow.totalDeficit,regionEconomicShortfallSP:Math.max(0,-regularSurplus),selectedCorridorShortfallSP:Math.max(0,flow.totalDeficit-Math.max(0,-regularSurplus)),maxSharedEdgeSP:Math.max(0,...Object.values(flow.edgeLoads)),stationaryAtHex:t.spur?"not perpetual: visit and return via service node":"depot concentration screen"});
  }
  for(const plan of plans){
   const schedulePlan=schedule(plan,net,rules),months=Math.max(1,schedulePlan.months),balance=Object.fromEntries(ns.map(n=>[n.id,0])),turns=[],carry=new Map(schedulePlan.plans.map(p=>[p.formation,p.protectedDailySP*DAY*2]));
   let issueUsed=0,stockDraw=0,peakEdge=0,peakMonthlyDeficit=0;
   for(let t=0;t<months;t++){
    const needs=Object.fromEntries(ns.map(n=>[n.id,service[n.id]??0])),loads=[];
    for(const p of schedulePlan.plans){const step=p.steps[t],d=p.protectedDailySP,month=d*DAY;let stock=carry.get(p.formation);assert(step&&step.mp<=rules.movement);
     let loaded=0;
     if(net.nodes.has(step.from)){let q=month*2-stock;assert(q>=0);needs[step.from]+=q;loaded+=q;if(q)loads.push({formation:p.formation,site:step.from,quantity:q,phase:"before-march"});stock+=q}
     assert(stock>=d*step.mp,"march consumption unprotected");stock-=d*step.mp;
     if(step.kind==="return-spur"){const q=month;needs[step.to]+=q;loads.push({formation:p.formation,site:step.to,quantity:q,phase:"arrival-before-month-end"});loaded+=q;stock+=q}
     stock-=d*(DAY-step.mp);assert(stock>=month&&stock<=month*2,"protected next month reserve failure");carry.set(p.formation,stock);
    }
    // No credit is usable before the opening month's first issue arrives. Khand
    // purchase is a prior claim on that first issue, never on a riding-horse cohort.
    const effective=Object.fromEntries(ns.map(n=>[n.id,t===0?0:n.monthlySP-(t===1&&n.id==="home-17"?draftPurchase:0)]));assert(Object.values(effective).every(x=>x>=0));
    const f=D.dispatch(ns,net,needs,effective,rules.edgeFreight),transit={};for(const tr of f.transfers)transit[tr.to]=(transit[tr.to]??0)+tr.quantity;
    for(const n of ns){const id=n.id,z=sizes.get(id);balance[id]+=f.deficit[id];if(balance[id]>z.maxScenarioDrawFromEndowmentSP){z.maxScenarioDrawFromEndowmentSP=balance[id];z.maxScenarioDrawId=plan.id}
     z.maxInboundSP=Math.max(z.maxInboundSP,f.incoming[id]??0);z.maxTransitReceiptSP=Math.max(z.maxTransitReceiptSP,transit[id]??0);z.maxMonthlyRequirementSP=Math.max(z.maxMonthlyRequirementSP,needs[id]);z.maxBoundedDeficitSP=Math.max(z.maxBoundedDeficitSP,f.deficit[id]);
    }
    issueUsed+=f.used;stockDraw+=f.totalDeficit;peakMonthlyDeficit=Math.max(peakMonthlyDeficit,f.totalDeficit);peakEdge=Math.max(peakEdge,...Object.values(f.edgeLoads));
    turns.push({month:t+1,needs,loads,effectiveIssue:effective,usedIssueSP:f.used,unspentIssueSP:f.unspentTotal,deficitDrawFromOpeningStock:f.deficit,transfers:f.transfers,edgeLoads:f.edgeLoads});
   }
   const summary={basis:roster.basis,id:plan.id,owner:c.owner,component:c.id,kind:plan.kind,targets:plan.targets.map(t=>t.hex),formations:plan.assign.length,months,openingDepotDrawSP:stockDraw,peakMonthlyDeficitSP:peakMonthlyDeficit,maxSharedEdgeSP:peakEdge,issueUsedSP:issueUsed};
   scenarios.push(summary);detailed.push({...summary,plans:schedulePlan.plans,turns});
  }
  regionSummary.push({basis:roster.basis,owner:c.owner,component:c.id,nodes:ns.length,formations:groups.length,mobilePersonnel:sum(groups,g=>g.metrics.personnel),mobileCreatures:sum(groups,g=>g.metrics.creatures),dailyMobileSP:sum(groups,g=>g.metrics.dailySP),monthlyServiceSP:homeRations,monthlyRationsSP:homeRations+mobileRations,monthlyIssueSP:income,recurringMarginSP:regularSurplus,firstIssueMarginSP:firstSurplus,firstIssueDebitSP:buy,targets:targets.length,poiHexes:targets.filter(t=>t.poiIds.length).length,steadyFailed:steady.filter(s=>s.owner===c.owner&&s.component===c.id&&s.steadyShortfallSP>0).length});
 }
 const depots=[...sizes.values()].map(n=>({...n,openingStockSP:n.protectedServiceSP+n.maxScenarioDrawFromEndowmentSP,capacitySP:Math.max(1,n.protectedServiceSP+n.maxScenarioDrawFromEndowmentSP+n.monthlySP+n.maxTransitReceiptSP),capacityBasis:"opening endowment + one gross monthly issue + peak simultaneous receipts, including transshipment; rolling unspent fiscal credit is not stock"}));
 const depotBy=by(depots,"site");
 // Independently replay the stored physical stock schedule (no hypothetical
 // surplus issue deposited): local issue use plus outgoing freight is converted;
 // all unused credit stays finite/unspent. Prior-month issue is a conservative
 // availability time. Transit is sequential; shared monthly edge cap enforced.
 for(const sc of detailed){
  const ns=depots.filter(n=>n.owner===sc.owner&&n.component===sc.component),stock=Object.fromEntries(ns.map(n=>[n.site,n.openingStockSP]));
  for(const t of sc.turns){const gross=t.effectiveIssue,needs=t.needs;
   const f=D.dispatch(ns.map(n=>({...n,id:n.site})),net,needs,gross,rules.edgeFreight);
   assert.deepEqual(f.transfers,t.transfers);
   for(const n of ns){const id=n.site,q=f.local[id]+(f.out[id]??0);stock[id]+=q;assert(stock[id]<=n.capacitySP)}
   for(const tr of t.transfers){assert(stock[tr.from]>=tr.quantity);stock[tr.from]-=tr.quantity;stock[tr.to]+=tr.quantity;assert(stock[tr.to]<=depotBy.get(tr.to).capacitySP)}
   for(const n of ns){let id=n.site;assert(stock[id]>=needs[id]);stock[id]-=needs[id];assert(stock[id]>=n.protectedServiceSP);}
  }
 }
 const factions=sort(new Set(regionSummary.map(f=>f.owner))).map(owner=>{const a=regionSummary.filter(x=>x.owner===owner),d=depots.filter(x=>x.owner===owner),f=roster.formations.filter(x=>x.owner===owner),s=steady.filter(x=>x.owner===owner);return {basis:roster.basis,owner,regions:a.length,formations:f.length,mobilePersonnel:sum(f,g=>g.metrics.personnel),mobileCreatures:sum(f,g=>g.metrics.creatures),monthlyIssueSP:sum(a,x=>x.monthlyIssueSP),monthlyRationsSP:sum(a,x=>x.monthlyRationsSP),recurringMarginSP:sum(a,x=>x.recurringMarginSP),firstIssueDebitSP:sum(a,x=>x.firstIssueDebitSP),firstIssueMarginSP:sum(a,x=>x.firstIssueMarginSP),depotStockSP:sum(d,x=>x.openingStockSP),depotCapacitySP:sum(d,x=>x.capacitySP),carriedSP:sum(openingCarry.filter(x=>x.owner===owner),x=>x.stock),targets:s.length,steadyFailed:s.filter(x=>x.steadyShortfallSP).length,maxSteadyShortfallSP:Math.max(0,...s.map(x=>x.steadyShortfallSP)),regionsRationDeficit:a.filter(x=>x.recurringMarginSP<0).length}});
 return {basis:roster.basis,purchased:roster.purchased,formations:roster.formations,siteService:roster.siteService,reservesReference:roster.reservesReference,regionApportionment:roster.regionRows,openingCarry,depots,regionSummary,factions,scenarios,steady,detailed,purchase:{teamSize:roster.purchased.quantity/1174,quantity:roster.purchased.quantity,proposedSPPerAnimal:DRAFT_PRICE,firstIssueDebitSP:draftPurchase,upkeepMonthlySP:roster.purchased.quantity*rules.creatureFood*DAY}};
}
module.exports={sizeVariant,scenarioPlans,schedule,targetList,DRAFT_PRICE};
