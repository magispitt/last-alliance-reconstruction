"use strict";
// Depots on enemy land (owner idea 2026-12-23): an army at war may build a depot where it stands on enemy land if no
// enemy army or town holds the hex; the hex becomes its own. Neutral land still needs construction rights. An enemy
// army reaching an undefended depot takes it with its food (capture-site) or burns the stores (burn-depot).
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");const root={};
for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-opening.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js","strategic_orders.js","campaign_command.js","logistics.js"])new Function("globalThis",fs.readFileSync(path.join(__dirname,n),"utf8"))(root);
const E=root.EVS,L=root.EVSLogistics;let n=0;const t=(name,f)=>{f();n++;console.log("PASS "+name)};
const o=(w,e)=>E.order(w,{evidence:"regression",reason:"regression",...e});
const rule=(w,enabled=true)=>o(w,{kind:"forward-depots",policy:"forward-depots-2026-12-23",enabled});
let base=o(E.open("p02f-v5"),{kind:"end-month"});
const M=base.state.groups.find(g=>g.owner==="Mordor").id,N=base.state.groups.find(g=>g.owner==="Northmen").id,home=base.state.groups.find(g=>g.id===M).hex;
const land=f=>base.state.hexes.find(h=>h.owner===f&&!base.state.sites.some(d=>d.hex===h.id)&&!base.state.groups.some(g=>g.hex===h.id)&&base.state.rules.terrainCost[h.terrain]!=null).id;
const NL=land("Northmen");
// Fixture moves (never saved): put armies on chosen hexes.
const at=(w,moves)=>({...w,state:{...w.state,groups:w.state.groups.map(g=>moves[g.id]?{...g,hex:moves[g.id]}:g)}});
const war=o(base,{kind:"relation",a:"Mordor",b:"Northmen",relation:"hostile"});
const build=w=>o(w,{kind:"depot",group:M,site:"fwd-1",capacity:10000,stock:5000});
t("off by default: no depot on enemy land",()=>{assert.equal(base.state.forwardDepots,undefined);assert.throws(()=>build(at(war,{[M]:NL})))});
const on=rule(war);
t("switch on and off",()=>{assert.equal(on.state.forwardDepots,true);assert.equal(rule(on,false).state.forwardDepots,undefined)});
let built;
t("army at war builds on empty enemy land, and the hex becomes its own",()=>{built=build(at(on,{[M]:NL}));const d=built.state.sites.find(d=>d.id==="fwd-1");assert.equal(d.owner,"Mordor");assert.equal(d.stock,5000);assert.equal(built.state.hexes.find(h=>h.id===NL).owner,"Mordor")});
t("an enemy army on the hex blocks building",()=>assert.throws(()=>build(at(on,{[M]:NL,[N]:NL}))));
t("neutral land still needs construction rights",()=>{const nb=land("Northmen");assert.throws(()=>build(at(rule(base),{[M]:nb})))});
const left=at(built,{[M]:home,[N]:NL});
t("an enemy army takes an undefended depot with its food",()=>{const w=o(left,{kind:"capture-site",group:N,site:"fwd-1"}),d=w.state.sites.find(d=>d.id==="fwd-1");assert.equal(d.owner,"Northmen");assert.equal(d.stock,5000)});
t("or burns the stores, which counts as discarded food",()=>{const w=o(left,{kind:"burn-depot",group:N,site:"fwd-1"});assert.equal(w.state.sites.find(d=>d.id==="fwd-1").stock,0);assert.equal(w.state.food.discarded-left.state.food.discarded,5000)});
t("an army on the depot defends it",()=>{const w=at(built,{[N]:NL});assert.throws(()=>o(w,{kind:"burn-depot",group:N,site:"fwd-1"}));assert.throws(()=>o(w,{kind:"capture-site",group:N,site:"fwd-1"}))});
t("towns and production sites cannot be burnt",()=>{const town=base.state.sites.find(d=>d.owner==="Northmen"&&d.production>0);const w=at(o(war,{kind:"relation",a:"Mordor",b:"Northmen",relation:"hostile"}),{[M]:town.hex,...Object.fromEntries(base.state.groups.filter(g=>g.hex===town.hex).map(g=>[g.id,home]))});assert.throws(()=>o(w,{kind:"burn-depot",group:M,site:town.id}))});
console.log(n+" forward depot checks passed");
