"use strict";
// The first months of the 3429 start as a new player meets them: a side is played and the others give their own orders.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");const root={};
for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-opening.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js","strategic_orders.js","diplomacy_ui.js","campaign_command.js","logistics.js","campaign_play.js","suggest_diplomacy.js","suggest.js","report_text.js"])new Function("globalThis",fs.readFileSync(path.join(__dirname,n),"utf8"))(root);
const E=root.EVS,P=root.EVSPlay,L=root.EVSLogistics,G=root.EVSSuggest,M=root.EVSMapModel;
let n=0;const t=(name,f)=>{f();n++;console.log("PASS "+name)};
const start=E.order(L.configure(E.open("la3429-v1"),{enabled:true,build:true}),{kind:"supply-trains",policy:"supply-trains-2026-12-20",rangeKm:100,lossPermillePer100km:100,haulage:true,enemyLand:true,evidence:"first months"}),S=E.context().S,model=M.make(start,S);
for(const [side,foe] of [["Gondor","Mordor"],["Mordor","Gondor"]])t("playing "+side+", "+foe+"'s armies along the border stop March once, and again only for a far larger one",()=>{
 let w=G.hand(start,G.offered(start).filter(f=>f!==side),true);w=G.approveAll(w,{army:model.armyName,place:model.placeName}).next;
 const on=new Set(G.handed(w)),R=E.module("./reconnaissance.cjs"),largest=x=>Math.max(0,...R.reports(x,side).filter(q=>q.owner===foe).map(R.sizeOf)),stops=[];
 for(let i=0;i<12&&w.state.turn===start.state.turn;i++){const was=largest(w),r=P.run(w,{idleMonth:true,allowShort:true,maxMonths:1,others:f=>on.has(f)});w=r.next;if(r.event.kind==="contact")break;if(r.event.kind==="spotted"&&!r.months)stops.push([was,largest(w)])}
 assert.ok(stops.length>=1,"the first sighting stops the month");for(const [was,now] of stops.slice(1))assert.ok(now>was*1.5,"stopped for "+now+" after "+was);
 assert.ok(R.reports(w,side).filter(q=>q.owner===foe).length>stops.length,"the others are still reported")});
t("a place without a name of its own is told by its place, not by its number in the files",()=>{
 const d=start.state.sites.find(d=>d.owner==="Harondor Men"),r={next:start,months:1,monthly:[],event:{kind:"townless",text:"Harondor holds no town and has no ally; its armies try to retake "+d.id+", whatever the odds."},to:"May S.A. 3429"};
 assert.match(d.id,/^la-/);assert.match(root.EVSReport.run(start,r,model),/try to retake Harondor depot 121,46, whatever the odds/)});
console.log("PASS first months of 3429: "+n+" checks");
