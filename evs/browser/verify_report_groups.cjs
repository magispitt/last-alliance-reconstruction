"use strict";
// Reports name armies in order without repeating the faction, and Continue stops for the hunger of the player's own
// armies but not for that of factions which look after their own.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");const root={};
for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-opening.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js","strategic_orders.js","campaign_command.js","logistics.js","campaign_play.js","report_text.js","suggest.js"])new Function("globalThis",fs.readFileSync(path.join(__dirname,n),"utf8"))(root);
const E=root.EVS,P=root.EVSPlay,R=root.EVSReport;
let n=0;const t=(name,f)=>{f();n++;console.log("PASS "+name)};
t("armies of one people are listed once, by number",()=>{
 assert.equal(R.group(["Mordor army 15","Mordor army 3","Eregion army 2","Mordor army 4"]),"Mordor armies 3, 4 and 15 and Eregion army 2")});
t("only the hunger of armies the player runs stops the campaign",()=>{
 // Every store and pack is empty, so the first month brings hunger.
 const w=E.open("p02f-v4"),held=[...w.state.sites,...w.state.groups].reduce((n,x)=>n+x.stock,0),base={...w,state:{...w.state,food:{...w.state.food,discarded:w.state.food.discarded+held},sites:w.state.sites.map(d=>({...d,stock:0})),groups:w.state.groups.map(g=>({...g,stock:0}))}};
 const r=P.run(base,{maxMonths:1,watchFood:true,idleMonth:true});assert.ok(r.event.kind==="shortage"||r.months===0,"the fixture must reach a shortage, got "+r.event.kind);
 const all=P.run(base,{maxMonths:1,watchFood:true,idleMonth:true,others:()=>true});assert.equal(all.months,1);assert.notEqual(all.event.kind,"shortage");
 const none=P.run(base,{maxMonths:1,watchFood:true,idleMonth:true,others:()=>false});assert.equal(none.event.kind,r.event.kind);assert.equal(none.months,r.months)});
console.log(n+" report grouping checks passed");
