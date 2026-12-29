"use strict";
// A fortress keeps a quarter of its storehouse for its garrison, its owner's smallest armies there (owner 2026-12-28, every people).
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");const root={};
for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-opening.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js","strategic_orders.js","diplomacy_ui.js","campaign_command.js","logistics.js","campaign_play.js","suggest_diplomacy.js","suggest.js"])new Function("globalThis",fs.readFileSync(path.join(__dirname,n),"utf8"))(root);
const E=root.EVS,P=root.EVSPlay,L=root.EVSLogistics,S=E.context().S,note={evidence:"garrison food test",reason:"garrison food test"};
let n=0;const t=(name,f)=>{f();n++;console.log("PASS "+name)};
const rule=(w,enabled=true)=>E.order(w,{kind:"garrison-food",policy:"garrison-food-2026-12-28",enabled,...note}),trains=w=>E.order(w,{kind:"supply-trains",policy:"supply-trains-2026-12-20",rangeKm:100,lossPermillePer100km:100,haulage:true,...note});
const old=trains(E.open("la3429-v1")),on=rule(old),ITHIL="minas-ithil",site=w=>w.state.sites.find(d=>d.id===ITHIL),home=site(on).hex,army=(w,id)=>w.state.groups.find(g=>g.id===id);
// Gondor's whole host stands at Minas Ithil, as when it gathers there; one small army is the garrison.
const gondor=on.state.groups.filter(g=>g.owner==="Gondor"),low=gondor.slice().sort((a,b)=>S.demand(on.state,a)-S.demand(on.state,b)||a.id.localeCompare(b.id))[0].id,year=Math.floor(site(on).capacity/4);
const host=w=>({...w,state:{...w.state,groups:w.state.groups.map(g=>g.owner==="Gondor"?{...g,hex:home}:g)}});
// Without food for a month the armies draw on whatever they can reach.
const spent=w=>{let gone=0;const groups=w.state.groups.map(g=>g.owner==="Gondor"?(gone+=g.stock,{...g,stock:0}):g);return {...w,state:{...w.state,groups,food:{...w.state.food,discarded:w.state.food.discarded+gone}}}};
const month=w=>E.order(w,{kind:"end-month",reason:"garrison food test"});
t("off in older campaigns, on and off by the referee, and kept in a save",()=>{
 assert.equal(old.state.garrisonFood,undefined);assert.equal(on.state.garrisonFood,true);assert.equal(rule(on,false).state.garrisonFood,undefined);assert.equal(E.resume(E.save(on)).state.garrisonFood,true);
 assert.equal(S.garrisonFood(host(old).state,site(old)),0)});
t("a host eats a fortress empty without the rule, and leaves the garrison's share with it",()=>{
 const before=month(spent(host(old))),after=month(spent(host(on)));assert.equal(site(before).stock,0);
 // The harvest comes first; then the garrison eats, and nobody else touches its share.
 const had=site(on).stock+S.issueForecast(host(on).state).get(ITHIL);assert.ok(had>0&&had<=site(on).capacity);
 assert.ok(site(after).stock>=Math.min(had,year)-year/12,site(after).stock+" of "+had);assert.equal(army(after,low).lastSupply.deficit,0,"the garrison eats")});
t("the garrison may use all of it, others, trains and convoys only what is left over",()=>{
 const s=host(on).state,d={...site(on),stock:year+1000},big=gondor.slice().sort((a,b)=>S.demand(s,b)-S.demand(s,a))[0];assert.equal(S.garrisonFood(s,d),year);assert.equal(S.spareFood(s,d,big),1000);assert.equal(S.spareFood(s,d),1000);assert.equal(S.spareFood(s,d,army(on,low)),d.stock);
 assert.equal(S.spareFood(s,{...d,stock:5},big),0);const w=spent(host(on)),load=(id,quantity)=>E.order(w,{kind:"load",group:id,site:ITHIL,quantity,...note});
 if(site(w).stock<=year)assert.throws(()=>load(big.id,1),/kept for the garrison/);assert.equal(army(load(low,1000),low).stock,1000)});
t("a small band that arrives neither shrinks the share nor takes the garrison's place",()=>{
 const s=host(on).state,d=site(on),need=g=>S.demand(s,g)*360,order=s.groups.filter(g=>g.owner==="Gondor"&&need(g)>0).sort((a,b)=>need(a)-need(b)||(a.id<b.id?-1:1)),two=order.slice(0,2),room=n=>({...d,capacity:4*n});
 assert.equal(S.garrisonFood(s,room(need(two[0])+need(two[1])),two[1]),0);assert.equal(S.garrisonFood(s,room(need(two[0])+need(two[1])-1),two[1]),need(two[0])+need(two[1])-1);assert.equal(S.garrisonFood(s,room(1),two[0]),0,"at least one army is the garrison")});
t("nothing is kept in an open town, in a fortress nobody holds, or once the gates are shut",()=>{
 const s=host(on).state,open=s.sites.find(d=>!d.fort&&d.production>0&&s.groups.some(g=>g.hex===d.hex&&g.owner===d.owner)),empty=s.sites.find(d=>d.id==="osgiliath");assert.equal(S.garrisonFood(s,open),0);assert.equal(S.garrisonFood(s,empty),0);
 const foe=on.state.groups.find(g=>g.owner==="Mordor").id;let w=host(on);w={...w,state:{...w.state,groups:w.state.groups.map(g=>g.id===foe?{...g,hex:home}:g)}};const shut=P.shutGates(w,home).next;assert.equal(S.garrisonFood(shut.state,site(shut)),0)});
t("the forecast says the same as the month that follows",()=>{
 const w=L.configure(spent(host(on)),{enabled:false}),told=new Map(L.projectedRisk(w).filter(r=>!r.site).map(r=>[r.id,r.gap])),next=month(w);let short=0;
 for(const g of next.state.groups.filter(g=>g.owner==="Gondor")){assert.equal(told.get(g.id)??0,g.lastSupply.deficit,g.id);short+=g.lastSupply.deficit}assert.ok(short>=0)});
console.log(n+" garrison-food checks passed");
