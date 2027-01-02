"use strict";
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const root={};
for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js","strategic_orders.js","campaign_command.js","logistics.js","campaign_play.js"])new Function("globalThis",fs.readFileSync(path.join(__dirname,n),"utf8"))(root);
const E=root.EVS,P=root.EVSPlay,C=root.EVSCommand,S=E.context().S,w=E.open(),before=E.serialize(w),ids=w.state.groups.filter(g=>g.owner==="Mordor").map(g=>g.id);
const args={scope:"faction:Mordor",target:"133,14",kind:"march"};
assert(!C.objectives(w.state).some(d=>d.id===args.target));
const start=performance.now(),single=P.previewObjective(w,{...args,ids:[ids[0]]}),t1=performance.now()-start;
assert(single.canCommit&&single.forecast.outcome==="arrived");
assert.equal(single.forecast.paidMonths,2);assert.equal(single.forecast.date,"May S.A. 1693");
// With the 2026-12-20 construction time (40 builders, ~30 days per module) the relays would not be
// ready in time, so the army marches on its carried rations and still arrives in May.
assert.equal(single.forecast.construction.length,0);assert.equal(single.forecast.freight,0);
assert.equal(single.next.state,w.state);assert.equal(E.serialize(w),before);
assert(single.next.command.operations[0].finiteMarch);
let actual=E.resume(E.serialize(single.next));
for(let i=0;i<single.forecast.paidMonths;i++){let r=P.advance(actual);assert(r.advanced&&!r.stop);actual=r.next;}
assert.equal(actual.state.groups.find(g=>g.id===ids[0]).hex,args.target);
assert.equal(actual.state.sites.length-w.state.sites.length,single.forecast.construction.length);
assert(actual.state.groups.every(g=>g.lastSupply?.deficit===0));assert(S.validate(actual.state));
assert(actual.command.operations[0].paused&&P.eligible(actual,"army:"+ids[0]).length===1);
assert.equal(E.serialize(E.resume(E.serialize(actual))),E.serialize(actual));
console.log("PASS Western Mordor exact-hex forecast matches real construction, freight, 2 paid months, arrival, conservation, replay and release of assignment in",Math.round(t1),"ms");
const t2=performance.now(),both=P.previewObjective(w,{...args,ids});
assert(!both.canCommit&&both.forecast.outcome==="blocked");assert(both.forecast.risk.some(r=>r.id===ids[1]&&r.gap===300590)); // was 100,590 with instant relays
assert(both.forecast.rows.some(r=>r.id===ids[0]&&r.paidArrival));
assert.equal(E.serialize(w),before);assert.equal(both.next.state,w.state);
console.log("PASS Both Mordor armies: forecast identifies eastern shortfall and refuses confirmation without changing campaign in",Math.round(performance.now()-t2),"ms");
const limited=P.previewObjective(w,{...args,ids:[ids[0]]},{months:1});
assert(!limited.canCommit&&limited.forecast.outcome==="limit"&&limited.forecast.paidMonths===1);
assert.equal(E.serialize(w),before);
console.log("PASS Incomplete bounded forecast is uncertainty, not authorization");
