"use strict";
// Suggested orders at the walls of a fortress: outmatched defenders shut the gates, and besiegers take the surrender.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");const root={};
for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-opening.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js","strategic_orders.js","campaign_command.js","logistics.js","campaign_play.js","suggest.js","report_text.js"])new Function("globalThis",fs.readFileSync(path.join(__dirname,n),"utf8"))(root);
const E=root.EVS,P=root.EVSPlay,L=root.EVSLogistics,G=root.EVSSuggest;
let n=0;const t=(name,f)=>{f();n++;console.log("PASS "+name)};
const names={army:id=>id,place:h=>h},A="Dunlending ancestors",HEX="76,19",IN=["p02b-home-06-003","p02b-home-07-001"];
let w=L.configure(E.open("p02f-v4"),{enabled:true,build:true});
w=E.order(w,{kind:"supply-trains",policy:"supply-trains-2026-12-20",rangeKm:100,lossPermillePer100km:100,haulage:true,evidence:"gates test"});
w=E.order(w,{kind:"relation",a:"Mordor",b:"Eregion",relation:"hostile",evidence:"gates test"});
const put=(x,ids,hex)=>({...x,state:{...x.state,groups:x.state.groups.map(g=>ids.includes(g.id)?{...g,hex}:g)}}),mordor=w.state.groups.filter(g=>g.owner==="Mordor").map(g=>g.id);
// Only the two armies of the garrison are at home.
w=put(w,w.state.groups.filter(g=>g.hex===HEX&&!IN.includes(g.id)).map(g=>g.id),"30,26");
// Food taken out of the world is entered as thrown away, so that the books still balance.
const empty=(x,ids,site=false)=>{let gone=0;const none=g=>{gone+=g.stock;return {...g,stock:0,lastSupply:{...(g.lastSupply??{}),demand:1,deficit:1,ratio:1}}},groups=x.state.groups.map(g=>ids.includes(g.id)?none(g):g),sites=x.state.sites.map(d=>site&&d.hex===HEX?(gone+=d.stock,{...d,stock:0}):d);return {...x,state:{...x.state,groups,sites,food:{...x.state.food,discarded:x.state.food.discarded+gone}}}};
const host=put(w,mordor.slice(0,12),HEX),band=put(w,mordor.slice(0,1),HEX),hand=(x,...f)=>G.hand(x,f,true),walls=(x,f)=>G.list(x,names).find(r=>r.kind==="walls"&&r.faction===f);
let shut;
t("defenders who would be outmatched shut the gates",()=>{
 const x=walls(hand(host,"Eregion"),"Eregion");assert.equal(x?.act,"shutGates",JSON.stringify(x));assert.deepEqual(x.ids.slice().sort(),IN);
 shut=G.approve(hand(host,"Eregion"),x,names);assert.equal(shut.confirm,false);shut=shut.next;assert.equal(P.waiting(shut).length,0);assert.ok(P.siegeStatus(shut,HEX));assert.equal(walls(shut,"Eregion"),undefined)});
t("they don't against an enemy they can meet, nor with nothing to eat inside",()=>{
 assert.equal(G.shutter(band,HEX),null);
 assert.equal(G.shutter(empty(host,IN,true),HEX),null)});
t("Continue asks a side that gives its own orders first, once, and never one played by hand",()=>{
 const run=x=>P.run(x,{idleMonth:true,allowShort:true,maxMonths:1,pause:G.watcher(put(x,mordor,"140,40"),names)}).event;
 assert.equal(run(host)?.kind,"contact");
 const x=hand(host,"Eregion"),pause=G.watcher(put(x,mordor,w.state.groups.find(g=>g.id===mordor[0]).hex),names),first=P.run(x,{idleMonth:true,allowShort:true,maxMonths:1,pause}).event;
 assert.equal(first.kind,"suggestion");assert.match(first.text,/Shut the gates/);assert.equal(P.run(x,{idleMonth:true,allowShort:true,maxMonths:1,pause}).event.kind,"contact")});
t("the report says who besieges whom when a siege begins, once, and after that that it goes on",()=>{
 const before=hand(host,"Eregion"),month=x=>P.run(x,{idleMonth:true,allowShort:true,maxMonths:1}),first=month(shut),text=root.EVSReport.run(before,first);
 assert.match(text,/The defenders have shut the gates of .*, and Mordor besieges it\./);assert.doesNotMatch(text,/began a siege|goes on/);
 assert.match(root.EVSReport.run(first.next,first),/The siege of .* goes on\./)});
t("besiegers accept the surrender of a starved garrison",()=>{
 let x=empty(hand(shut,"Mordor"),IN,true);assert.equal(walls(x,"Mordor"),undefined);
 x={...x,state:{...x.state,sieges:x.state.sieges.map(z=>({...z,months:1}))}};
 const y=walls(x,"Mordor");assert.equal(y?.act,"acceptSurrender");const z=G.approve(x,y,names).next;assert.equal(z.state.sites.find(d=>d.hex===HEX).owner,"Mordor");assert.equal(P.contacts(z).length,0)});
t("besiegers with no food left lift the siege",()=>{
 let x=empty(hand(shut,"Mordor"),mordor);x={...x,state:{...x.state,sieges:x.state.sieges.map(z=>({...z,months:1}))}};
 assert.equal(walls(x,"Mordor")?.act,"liftSiege")});
console.log(n+" checks passed");
