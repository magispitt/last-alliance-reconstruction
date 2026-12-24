"use strict";
// What belongs to a starting point (lb/starts.cjs): 1693 has it all, and a campaign of another year gets none of it.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");const root={};
for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-opening.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js","strategic_orders.js","campaign_command.js","logistics.js","campaign_play.js","war_report.js","chronicle.js","ending.js"])new Function("globalThis",fs.readFileSync(path.join(__dirname,n),"utf8"))(root);
const E=root.EVS,X=root.EVSEnding,{of,STARTS}=E.module("./starts.cjs");let n=0;const t=(name,f)=>{f();n++;console.log("PASS "+name)};
const w=E.open("p02f-v8"),s=w.state,other=year=>({...s,genesis:{...s.genesis,calendarStart:{year,month:3,era:"S.A."}}});
t("a 1693 campaign and one without a calendar are of 1693; other years and ages are of none",()=>{
 assert.equal(of(s),STARTS[0]);assert.equal(of({genesis:{}}),STARTS[0]);assert.equal(of(other(3429)),null);assert.equal(of({genesis:{calendarStart:{year:1693,month:1,era:"T.A."}}}),null)});
t("every people and settlement a starting point names is in its opening",()=>{const {ending,gwathlo,anchors}=of(s);
 for(const f of [ending.enemy,...ending.elves,ending.gate,...ending.west,...gwathlo.flat()])assert.ok(s.factions.includes(f),f);for(const [id] of anchors)assert.ok(s.sites.some(d=>d.id===id),id)});
t("a war of another year is not told the endings of 1693",()=>{const late={...other(3429),turn:120};
 assert.equal(X.due({state:late}),null);assert.equal(X.title(late,"peace"),"How the war ended")});
console.log("PASS starting points: "+n+" checks");
