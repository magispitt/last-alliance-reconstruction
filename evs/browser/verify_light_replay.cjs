"use strict";
// Loading a save and trying out marches skip the whole-state checks around each step. What is kept has to be the same.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");const load=()=>{const root={};
 for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-opening.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js","strategic_orders.js","campaign_command.js","logistics.js","campaign_play.js","suggest.js"])new Function("globalThis",fs.readFileSync(path.join(__dirname,n),"utf8"))(root);return root};
const root=load(),E=root.EVS,G=root.EVSSuggest,P=root.EVSPlay,S=E.context().S;let n=0;const t=(name,f)=>{f();n++;console.log("PASS "+name)};
const names={army:x=>x,place:x=>x},frozen=o=>!o||typeof o!=="object"||Object.isFrozen(o)&&Object.values(o).every(frozen);
let w=E.order(root.EVSLogistics.configure(G.hand(E.open("p02f-v5"),"Mordor",true),{enabled:true,build:true}),{kind:"supply-trains",policy:"supply-trains-2026-12-20",rangeKm:100,lossPermillePer100km:100,haulage:true,enemyLand:true,evidence:"light replay regression"});w=E.order(w,{kind:"forward-depots",policy:"forward-depots-2026-12-23",enabled:true,evidence:"light replay regression"});
w=G.approveAll(w,names).next;while(w.state.turn<3)w=P.run(w,{maxMonths:1,allowShort:true,idleMonth:true}).next;const save=E.save(w);
t("a save loads to exactly the same campaign in a fresh page, checked and frozen",()=>{
 const other=load().EVS,again=other.resume(save);assert.equal(JSON.stringify(again.state),JSON.stringify(w.state));assert.ok(frozen(again.state.roster));assert.ok(frozen(again.state.hexes)&&frozen(w.state.hexes));assert.ok(w.state.events.some(e=>e.kind==="depot"));assert.equal(other.save(again),save);
 const next=x=>x.order(x.resume(save),{kind:"end-month",reason:"light replay"});assert.equal(JSON.stringify(next(other).state),JSON.stringify(next(E).state))});
t("a step tried out lightly gives the same result as a checked one, and leaves its input alone",()=>{
 const before=JSON.stringify(w.state),month=()=>E.order(w,{kind:"end-month",reason:"light replay"}),a=S.lightly(month),b=month();assert.equal(JSON.stringify(a.state),JSON.stringify(b.state));assert.equal(JSON.stringify(w.state),before)});
t("the checks are back on afterwards, also after a failure",()=>{
 assert.throws(()=>S.lightly(()=>{throw Error("stop")}),/stop/);const bad={...w.state,food:{...w.state.food,initial:w.state.food.initial+1}};assert.throws(()=>S.validate(bad),/supply not conserved/);assert.ok(S.lightly(()=>S.validate(bad)))});
t("a journal with an impossible order is still refused",()=>{
 const doc=JSON.parse(save),e=doc.events.find(e=>e.kind==="march");e.path=[e.path[0],"1,1"];assert.throws(()=>load().EVS.resume(JSON.stringify(doc)))});
console.log(n+" light replay checks passed");
