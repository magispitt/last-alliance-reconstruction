"use strict";
// Resume an isolated full-coalition test checkpoint; do not use live saves.
// node verify_v72a_deployment.cjs checkpoint.json scenario.json 2 next.json
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const [checkpoint,scenarioFile,monthsArg,out]=process.argv.slice(2);if(!checkpoint||!scenarioFile||!out)throw Error("Supply checkpoint, scenario, month count, output JSON");
const root={},names=["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js","strategic_orders.js","campaign_command.js","logistics.js"];
for(let n of names)new Function("globalThis",fs.readFileSync(path.join(__dirname,n),"utf8"))(root);
const E=root.EVS,C=root.EVSCommand,L=root.EVSLogistics,S=E.context().S,scenario=JSON.parse(fs.readFileSync(scenarioFile,"utf8"));
let w=JSON.parse(fs.readFileSync(checkpoint,"utf8")),months=Number(monthsArg),paid=0;
assert(Number.isSafeInteger(months)&&months>0&&months<=24);
function verify(){S.validate(w.state);C.validate(w.state,C.data(w));L.validate(w.state,L.data(w));assert.equal(w.state.groups.reduce((n,g)=>n+S.demand(w.state,g),0),scenario.worldDailyDemand);assert.equal(w.state.rules.edgeFreight,scenario.edgeFreight);assert.equal(w.state.sites.reduce((n,d)=>n+d.production,0),scenario.monthlyProduction)}
function arrival(){return scenario.theatres.map(o=>{let groups=o.ids.map(id=>w.state.groups.find(g=>g.id===id));assert(groups.every(Boolean),"A conserved group is missing");let total=groups.reduce((n,g)=>n+S.demand(w.state,g),0);assert.equal(total,o.personnel);return {name:o.name,arrived:groups.filter(g=>C.distance(g.hex,o.target)<=o.radius).reduce((n,g)=>n+S.demand(w.state,g),0),total}})}
verify();for(let i=0;i<months;i++){let r,passes=0;do{r=L.run(w,{budget:1000});w=r.next;verify();passes++;}while(r.stop&&r.stopReason.includes("action limit")&&passes<5);
 const a=arrival(),all=a.every(x=>x.arrived===x.total),missing=new Set(w.logistics.networks.flatMap(n=>[...n.lines.flatMap(l=>l.legs.flatMap(a=>[a.from,a.to])),...(n.marchStops??[])]).filter(h=>!w.state.sites.some(d=>d.hex===h))).size;
 console.log(JSON.stringify({turn:w.state.turn,arrivals:a,missing,stop:r.stopReason,risk:r.risk,passes}));
 if(r.stop||S.contacts(w.state).length){fs.writeFileSync(out,JSON.stringify(w));break}
 w=E.order(w,{kind:"end-month",reason:"Full coalition deployment checkpoint: actual month"});verify();assert(w.state.groups.every(g=>g.lastSupply?.deficit===0));fs.writeFileSync(out,JSON.stringify(w));paid=all?paid+1:0;if(paid>=5){console.log("PASS: all theatre personnel arrived and five actual months paid");break}
}
