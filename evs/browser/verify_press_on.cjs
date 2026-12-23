"use strict";
// After a victory a faction's suggestions go on to the next goal when the odds and the food allow it.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");const root={};
for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-opening.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js","strategic_orders.js","campaign_command.js","logistics.js","campaign_play.js","suggest.js"])new Function("globalThis",fs.readFileSync(path.join(__dirname,n),"utf8"))(root);
const E=root.EVS,C=root.EVSCommand,L=root.EVSLogistics,G=root.EVSSuggest,S=E.context().S,R=E.module("./reconnaissance.cjs");
let n=0;const t=(name,f)=>{f();n++;console.log("PASS "+name)};
const names={army:id=>id,place:h=>h},cp=x=>JSON.parse(JSON.stringify(x));
const opening=E.order(L.configure(G.hand(E.open("p02f-v4"),"Mordor",true),{enabled:true,build:true}),{kind:"supply-trains",policy:"supply-trains-2026-12-20",rangeKm:100,lossPermillePer100km:100,haulage:true,enemyLand:true,evidence:"press-on regression"});
let base=opening;const monthEnd=w=>E.order(w,{kind:"end-month",reason:"press-on regression"});for(let i=0;i<5;i++)base=monthEnd(base);
const town="76,19",force=base.state.groups.filter(g=>g.owner==="Mordor").slice(2,9).map(g=>g.id),lindon="p02b-home-20-001",eregion=base.state.groups.filter(g=>g.owner==="Eregion").map(g=>g.id);
// Ost-in-Edhil has fallen: Mordor's armies stand in it, and the garrison is gone.
const won={...base,state:{...base.state,sites:base.state.sites.map(d=>d.hex===town?{...d,owner:"Mordor",production:0}:d),hexes:base.state.hexes.map(h=>h.id===town?{...h,owner:"Mordor"}:h),groups:base.state.groups.map(g=>force.includes(g.id)?{...g,hex:town}:eregion.includes(g.id)?{...g,hex:"30,26"}:g)}};
const seen=(w,id,hex,size,days=3)=>{const recon=cp(w.recon??R.blank(w.state)),now=w.state.turn*30;recon.cursor=now;(recon.intel.Mordor??={})[id]={level:1,label:"Contact",abs:now-days,turn:w.state.turn,day:0,owner:w.state.groups.find(g=>g.id===id).owner,by:"x",distance:1,where:{hex},size};return {...w,recon}};
const march=w=>G.list(w,names).find(x=>x.faction==="Mordor"&&x.kind==="offensive"),front=x=>!!x&&x.ids.every(id=>force.includes(id));
t("an army that has won goes on to the next goal",()=>{const x=march(won);assert.ok(front(x),x?.title);assert.notEqual(x.to,town)});
const chase=(w,turn)=>{const v=C.add(w,{name:"Chase",kind:"attack",ids:force,target:{type:"group",id:lindon},radius:0,autoLoad:true,anywhere:true,suggested:true});return {...v,command:{...v.command,operations:v.command.operations.map(o=>({...o,createdTurn:turn}))}}};
t("a chase that has not moved for two months does not hold it back; a fresh one does",()=>{
 // The enemy is a few hexes off, on open Eregion land.
 const spot="74,15",near={...won,state:{...won.state,groups:won.state.groups.map(g=>g.id===lindon?{...g,hex:spot}:g)}},w=seen(near,lindon,spot,"101-600");assert.ok(front(march(chase(w,2))));assert.ok(!march(chase(w,5)))});
t("no attack is suggested that sends no army",()=>{
 // Straight after a battle only the crews of a beaten enemy are left, so there is nobody to fight.
 const spot="74,15",near={...won,state:{...won.state,groups:won.state.groups.map(g=>g.id===lindon?{...g,hex:spot}:g)}},turn=won.state.turn,stocks=[["[\"Mordor\",\"orc\",\"AHI\"]",0,900],["crew:Lindon:1",1,600]].map(([stockId,side,n])=>({stockId,side,domain:"personnel",counts:{ready:n}}));
 const after={...near,state:{...near.state,events:[...near.state.events,{id:"past-settle",kind:"settle",turn,reason:"press-on regression",battleId:"past",settlement:{battleId:"past",day:turn*30,location:spot,scopes:[{id:"main",fieldPossession:0}],stocks}}]}};
 const rows=G.list(seen(after,lindon,spot,"101-600"),names).filter(x=>x.faction==="Mordor");assert.ok(rows.length);for(const x of rows)assert.ok(x.ids.length||x.kind==="talk",x.title)});
t("a beaten enemy who got away is still reckoned with",()=>{
 // Last seen where Mordor's armies stand now, so it has fled, perhaps to the next town.
 const free=march(won),strong=seen(won,lindon,town,"more than 36,000",20),x=march(strong);assert.ok(free);assert.ok(!x||x.to!==free.to||/The odds are/.test(x.why));
 const old=march(seen(won,lindon,town,"more than 36,000",G.POLICY.fledDays+1));assert.equal(old?.to,free.to)});
t("an army standing at an empty depot is refilled by the supply trains, like one with no depot",()=>{
 // All the Northmen's food is gone from their depots; Mordor's muster, five hexes away, lets them draw on its store.
 const s=opening.state,g=s.groups.find(g=>g.owner==="Northmen"),need=S.demand(s,g),mine=s.sites.filter(d=>d.owner==="Northmen"),spot=mine.find(d=>d.id==="p02c-128,8"),store=s.sites.find(d=>d.id==="home-27");
 const moved=mine.reduce((n,d)=>n+d.stock,0)+g.stock-need*5;assert.ok(C.distance(spot.hex,store.hex)<=5&&store.capacity-store.stock>=moved);
 const bare={...opening,state:{...s,groups:s.groups.map(x=>x===g?{...g,hex:spot.hex,stock:need*5}:x),sites:s.sites.map(d=>mine.includes(d)?{...d,stock:0}:d===store?{...d,stock:d.stock+moved}:d)}};
 const allowed=E.order(bare,{kind:"permission",actor:"Northmen",owner:"Mordor",transit:true,supply:true,evidence:"press-on regression",reason:"press-on regression"});
 const w=C.add(allowed,{name:"Hold",kind:"reinforce",ids:[g.id],target:{type:"hex",id:spot.hex},radius:0,autoLoad:true}),r=L.run(w,{budget:120}),days=Math.floor(r.next.state.groups.find(x=>x.id===g.id).stock/need);
 assert.ok(days>=30,days+" days; "+r.issues.join("; "))});
console.log(n+" press-on checks passed");
