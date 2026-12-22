"use strict";
// Regressions from the full test war of 2026-12-22 (v82g): retreat direction, a starving army elsewhere, sightings of
// the enemy one is attacking, and settlement names.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");const root={};
for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-opening.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js","strategic_orders.js","campaign_command.js","logistics.js","campaign_play.js"])new Function("globalThis",fs.readFileSync(path.join(__dirname,n),"utf8"))(root);
const E=root.EVS,C=root.EVSCommand,P=root.EVSPlay,L=root.EVSLogistics,S=E.context().S;
let n=0;const t=(name,f)=>{f();n++;console.log("PASS "+name)};
let base=L.configure(E.open("p02f-v4"),{enabled:true,build:true});
base=E.order(base,{kind:"supply-trains",policy:"supply-trains-2026-12-20",rangeKm:100,lossPermillePer100km:100,haulage:true,evidence:"playtest regression"});
const group=(w,id)=>w.state.groups.find(g=>g.id===id),A="p02b-home-27-006",DEPOT="118,18";

t("settlement names carry no register codes",()=>{
 const m=root.EVSMapModel.make(base,S);for(const d of base.state.sites){const name=m.siteName(d);assert.ok(!/home-\d|proxy|p\d\d[a-z]-|undefined/.test(name),name)}
 assert.equal(m.placeName("76,19"),"Ost-in-Edhil");assert.match(m.placeName("128,-21"),/outpost$/)});

// Mordor attacks the Men of Anórien as the referee's march form does.
let w=base;for(const o of ["Western Ephel Dúath","Native Men of the Southern Westlands"])w=E.order(w,{kind:"permission",actor:"Mordor",owner:o,transit:true,supply:false,evidence:"regression"});
w=E.order(w,{kind:"relation",a:"Mordor",b:"Men of Anórien and Ithilien",relation:"hostile",evidence:"regression"});
const plan=P.previewObjective(w,{scope:"faction:Mordor",ids:[A],sites:[],target:DEPOT,radius:0,kind:"attack",transportEvidence:"regression"});
assert.ok(plan.canCommit,plan.summary);
const first=P.run(plan.next,{watchFood:true,idleMonth:true});
t("an attacker is not stopped by seeing the army it set out to attack; the defender's first sighting still stops the run",()=>{
 assert.equal(first.event.kind,"spotted");assert.match(first.event.text,/Men of Anórien and Ithilien .*saw p02b-home-27-006/)});
const met=P.run(first.next,{watchFood:true,idleMonth:true});
t("an army that backs off goes back the way it came",()=>{
 assert.equal(met.event.kind,"contact");assert.equal(group(met.next,A).hex,DEPOT);
 const trail=met.next.state.events.filter(e=>e.kind==="march"&&e.group===A).flatMap(e=>e.traversed),came=trail[trail.lastIndexOf(DEPOT)-1];
 const e=P.encounter(met.next,DEPOT),back=e.sides.findIndex(x=>x.owners.includes("Mordor")),r=P.settleEncounter(met.next,DEPOT,{override:{id:"no-battle"},reason:"regression",back});
 assert.equal(group(r.next,A).hex,came)});

// One army starving on its own must not stop marches elsewhere. Fixture: its food is put in a depot, so nothing is lost.
const stock=group(base,A).stock,hungry={...base,state:{...base.state,groups:base.state.groups.map(g=>g.id===A?{...g,hex:"121,16",stock:0}:g),sites:base.state.sites.map(d=>d.id==="home-27"?{...d,stock:d.stock+stock}:d)}};
t("a starving army elsewhere does not refuse other marches",()=>{
 const ask=(x,ids)=>P.previewObjective(x,{scope:"faction:Mordor",ids,sites:[],target:"140,20",radius:0,kind:"march",transportEvidence:"regression"}),ok=ask(hungry,["p02b-home-27-001"]);
 assert.ok(ok.canCommit,ok.summary);assert.equal(ok.forecast.date,ask(base,["p02b-home-27-001"]).forecast.date);
 // The starving army itself is still refused.
 const own=P.previewObjective(hungry,{scope:"faction:Mordor",ids:[A],sites:[],target:"120,16",radius:0,kind:"march",transportEvidence:"regression"});assert.equal(own.canCommit,false)});
console.log(n+" playtest checks passed");
