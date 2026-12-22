"use strict";
// Feeding an attack after it arrives: trains cross unguarded enemy land only when the setting is on, the outlook
// says how long a force can be fed at a hex, and one army stopping short to build a depot keeps the rest fed.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");const root={};
for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-opening.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js","strategic_orders.js","campaign_command.js","logistics.js","campaign_play.js","suggest.js"])new Function("globalThis",fs.readFileSync(path.join(__dirname,n),"utf8"))(root);
const E=root.EVS,C=root.EVSCommand,P=root.EVSPlay,L=root.EVSLogistics,G=root.EVSSuggest,S=E.context().S,names={army:id=>id,place:h=>h},F="Mordor",goal="76,19";
let n=0;const t=(name,f)=>{f();n++;console.log("PASS "+name)};
const open=L.configure(E.open("p02f-v4"),{enabled:true,build:true}),trains=more=>E.order(open,{kind:"supply-trains",policy:"supply-trains-2026-12-20",rangeKm:100,lossPermillePer100km:100,haulage:true,...more,evidence:"supply base regression"});
const closed=trains({}),base=trains({enemyLand:true});

t("supply trains enter enemy land only when the setting is on, and never past an enemy army",()=>{
 assert.equal(closed.state.trains.enemyLand,undefined);assert.equal(base.state.trains.enemyLand,true);
 const lead=base.state.groups.find(g=>g.owner===F),ask=(w,extra=[])=>S.trainSources({...w.state,permissions:[...w.state.permissions,...["Men of Minhiriath and Enedwaith","Hostile Mountain Men"].map(owner=>({actor:F,owner,transit:true,supply:true}))],groups:[...w.state.groups.filter(g=>g.owner!=="Eregion"),...extra],sites:[...w.state.sites,{id:"depot",hex:"74,24",owner:"Men of Minhiriath and Enedwaith",stock:0,capacity:1,production:0,fort:0}]},{...lead,hex:goal}).map(x=>x.site);
 assert.deepEqual(ask(closed),[]);assert.ok(ask(base).includes("depot"));
 // Enemy armies on every hex around the target cut it off.
 const foe=base.state.groups.find(g=>g.owner==="Eregion"),[q,r]=goal.split(",").map(Number);
 assert.deepEqual(ask(base,[[1,0],[-1,0],[0,1],[0,-1],[1,-1],[-1,1]].map(([a,b])=>({...foe,hex:(q+a)+","+(r+b)}))),[])});

const on=G.hand(base,F,true),x=G.list(on,names)[0];
t("the outlook says a force can't be fed at an unsupported target, and how long it can with a depot",()=>{
 const bare=L.outlook(on,x.ids,goal,{rights:x.passage});assert.equal(bare.months,0);assert.equal(bare.monthly,0);
 const fed=L.outlook(on,x.ids,goal,{rights:x.passage,site:x.base.hex});assert.ok(fed.months>=3,JSON.stringify(fed));
 const home=on.state.groups.find(g=>g.id===x.ids[0]);assert.ok(L.outlook(on,[home.id],home.hex).months>=12);
 // It must not give away hidden armies: moving the unseen enemy changes nothing.
 const moved={...on,state:{...on.state,groups:on.state.groups.map(g=>g.owner==="Eregion"?{...g,hex:"75,21"}:g)}};assert.deepEqual(L.outlook(moved,x.ids,goal,{rights:x.passage,site:x.base.hex}),fed)});
t("a suggested offensive leaves its smallest army short of the target to build a depot",()=>{
 assert.equal(x.to,goal);assert.equal(x.base.ids.length,1);assert.ok(C.distance(x.base.hex,goal)<=5);assert.match(x.why,/build a supply depot/);
 const ops=C.data(G.approve(on,x,names).next).operations;assert.equal(ops.length,2);assert.equal(ops[0].kind,"attack");assert.ok(!ops[0].members.some(m=>m.id===x.base.ids[0]));assert.equal(ops[1].base,true);assert.equal(ops[1].target.id,x.base.hex);
 const w=G.approve(on,x,names).next,p=w.state.permissions.find(p=>p.actor===F&&p.owner===x.base.owner);assert.ok(p.transit&&p.supply&&p.construction);
 assert.deepEqual(E.resume(E.save(w)).command,w.command)});
t("without the setting the suggestion warns that nothing can feed the force there",()=>{
 const y=G.list(G.hand(closed,F,true),names)[0];assert.equal(y.base,undefined);assert.match(y.why,/Warning: nothing can feed the force/)});
t("the whole force arrives together and stays fed for six months after the battle",()=>{
 let w=G.approve(on,x,names).next,e;for(let i=0;i<20;i++){const q=P.run(w,{maxMonths:12,watchFood:true});w=q.next;e=q.event;if(e.kind!=="spotted")break}
 assert.equal(e.kind,"contact");assert.equal(e.hex,goal);const force=x.ids.filter(id=>!x.base.ids.includes(id));for(const id of force)assert.ok(e.groups.includes(id),id+" was left behind");
 for(const g of w.state.groups.filter(g=>g.hex===goal&&g.owner==="Eregion"))w=E.order(w,{kind:"retreat",group:g.id,to:"76,18",reason:"fixture: the defenders fall back"});
 w=E.order(w,{kind:"siege",group:force[0],site:"home-06",siege:"siege-1",reason:"fixture"});const turn=w.state.turn;
 for(let i=0;i<30&&w.state.turn<turn+6;i++){const q=P.run(w,{maxMonths:1,allowShort:true});w=q.next;assert.ok(!["blocker","decision"].includes(q.event.kind),q.event.kind+": "+q.event.text)}
 assert.equal(w.state.turn,turn+6);for(const id of x.ids)assert.equal(w.state.groups.find(g=>g.id===id).lastSupply.deficit,0,id+" went hungry")});
console.log(n+" supply-base checks passed");
