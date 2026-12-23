"use strict";
// Trial rule "food-apart" (off unless ordered): leave to cross neutral land carries no right to its food. Trains may pass
// with what they carry, a depot built there belongs to its builder, and the people's stores need leave of their own.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");const root={};
for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-opening.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js","strategic_orders.js","campaign_command.js","logistics.js","campaign_play.js","suggest.js"])new Function("globalThis",fs.readFileSync(path.join(__dirname,n),"utf8"))(root);
const E=root.EVS,L=root.EVSLogistics;let n=0;const t=(name,f)=>{f();n++;console.log("PASS "+name)};
const o=(w,e)=>E.order(w,{evidence:"regression",reason:"regression",...e});
const base=E.open("p02f-v5"),F="Mordor",S=E.context().S;
const on=(w,enabled=true)=>o(w,{kind:"food-apart",policy:"food-apart-trial",enabled}),leave=(w,owner,supply)=>o(w,{kind:"permission",actor:F,owner,transit:true,supply}),trains=w=>o(w,{kind:"supply-trains",policy:"supply-trains-2026-12-20",rangeKm:100,lossPermillePer100km:100,haulage:true,enemyLand:true});
const near=base.state.sites.find(d=>d.owner==="Dunlending ancestors"&&d.production>0).hex,store={owner:"Dunlending ancestors",hex:near},land=base.state.hexes.find(h=>root.EVSCommand.distance(h.id,near)===2&&base.state.rules.terrainCost[h.terrain]!=null);
const eats=w=>S.trainSources(w.state,{owner:F,hex:near}).map(x=>w.state.sites.find(d=>d.id===x.site).owner);
t("off unless ordered, and off again",()=>{assert.equal(base.state.foodApart,undefined);assert.equal(on(on(base),false).state.foodApart,undefined)});
t("with the rule, leave to cross feeds nobody from that people's stores; leave to draw food does",()=>{
 assert.ok(!eats(on(leave(trains(base),store.owner,false))).includes(store.owner));assert.ok(eats(on(leave(trains(base),store.owner,true))).includes(store.owner))});
t("trains of one's own cross with leave to pass only under the rule",()=>{
 const w=leave(trains(base),land.owner,false),to=base.state.hexes.find(h=>h.owner===land.owner&&root.EVSCommand.distance(h.id,land.id)===1&&base.state.rules.terrainCost[h.terrain]!=null).id,route=w=>S.route(w.state,F,land.id,to,{freight:true});assert.equal(route(w),null);assert.ok(route(on(w)))});
t("a depot built on neutral land with leave to build belongs to its builder with its hex",()=>{
 const id=base.state.groups.find(g=>g.owner===F).id,w=o(on(trains(base)),{kind:"end-month"}),v=o(w,{kind:"permission",actor:F,owner:land.owner,transit:true,supply:false,construction:true}),at={...v,state:{...v.state,groups:v.state.groups.map(g=>g.id===id?{...g,hex:land.id}:g)}},b=o(at,{kind:"depot",group:id,site:"trial",capacity:10000,stock:0});
 assert.equal(b.state.sites.find(d=>d.id==="trial").owner,F);assert.equal(b.state.hexes.find(h=>h.id===land.id).owner,F)});
t("approving a suggested march then grants passage without food",()=>{
 const G=root.EVSSuggest,names={army:id=>id,place:h=>h},w=on(trains(L.configure(base,{enabled:true,build:true}))),x={kind:"offensive",faction:F,ids:[w.state.groups.find(g=>g.owner===F).id],to:near,passage:[store.owner],title:"March",name:"March",why:""};
 const p=G.approve(w,x,names).next.state.permissions.find(p=>p.actor===F&&p.owner===store.owner);assert.equal(p.transit,true);assert.equal(p.supply,false)});
console.log(n+" food-apart checks passed");
