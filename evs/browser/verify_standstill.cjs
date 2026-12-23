"use strict";
// Armies and shipments that used to stand still: a full depot on the way, starving armies, and an enemy next door.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");const root={};
for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-opening.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js","strategic_orders.js","campaign_command.js","logistics.js","campaign_play.js","suggest.js"])new Function("globalThis",fs.readFileSync(path.join(__dirname,n),"utf8"))(root);
const E=root.EVS,C=root.EVSCommand,L=root.EVSLogistics,G=root.EVSSuggest,S=E.context().S,R=E.module("./reconnaissance.cjs");
let n=0;const t=(name,f)=>{f();n++;console.log("PASS "+name)};
const names={army:id=>id,place:h=>h},cp=x=>JSON.parse(JSON.stringify(x));
const start=E.order(L.configure(E.open("p02f-v4"),{enabled:true,build:true}),{kind:"supply-trains",policy:"supply-trains-2026-12-20",rangeKm:100,lossPermillePer100km:100,haulage:true,enemyLand:true,evidence:"standstill regression",reason:"standstill regression"});
// Moves food between stores and armies without making or losing any.
const change=(sites,groups)=>({...start,state:{...start.state,sites:start.state.sites.map(d=>sites[d.id]?{...d,...sites[d.id]}:d),groups:start.state.groups.map(g=>groups?.[g.id]?{...g,...groups[g.id]}:g)}});
const site=(w,id)=>w.state.sites.find(d=>d.id===id),army=(w,id)=>w.state.groups.find(g=>g.id===id),marches=(r,id)=>r.next.state.events.slice(start.state.events.length).filter(e=>e.kind==="march"&&e.group===id);
// A shipment of 50,000 from Eastern Mordor to a depot out of one leg's reach. The one depot on the way has no free space.
const full="p02c-141,8",end="p02c-133,13",other={};for(const d of start.state.sites)if(d.owner==="Mordor"&&!d.stock&&![full,end,"p02c-149,7"].includes(d.id))other[d.id]={capacity:0};
const crowded=held=>{const w=change({...other,[full]:{stock:held,capacity:held+100},"home-27":{stock:site(start,"home-27").stock-held}});
 return L.run(L.addPolicy(w,{from:"home-28",to:end,quantity:50000,priority:1}),{budget:60,operations:false})};
t("a full depot on the way sends food on before it takes the same quantity in",()=>{
 const r=crowded(60000),d=site(r.next,end),mid=site(r.next,full);assert.ok(d.stock>35000,"arrived "+d.stock+"; "+r.issues.join("; "));assert.ok(mid.stock>=60000&&mid.stock<=mid.capacity,"the depot on the way keeps its own food");assert.ok(r.commands<=12,r.commands+" orders")});
t("where only scraps get through, one small shipment a month is sent, however often the month is looked at",()=>{
 // The depot on the way holds nothing it could send on first, and has space for a sliver.
 const id="p02b-home-27-003",need=S.demand(start.state,army(start,id)),others=start.state.sites.filter(d=>d.owner==="Mordor"&&!["home-28","p02c-149,7",full,end].includes(d.id)),spare=others.reduce((n,d)=>n+d.stock,0)+army(start,id).stock;
 const sites={};for(const d of others)sites[d.id]={stock:0,capacity:0};sites[full]={capacity:200};sites["home-28"]={stock:site(start,"home-28").stock+spare,capacity:20000000};
 const away=Object.fromEntries(start.state.groups.filter(g=>g.owner==="Mordor"&&g.id!==id).map(g=>[g.id,{hex:"151,4"}]));
 let w=C.add(change(sites,{...away,[id]:{hex:site(start,end).hex,stock:0}}),{name:"Hold",kind:"reinforce",ids:[id],target:{type:"hex",id:site(start,end).hex},radius:0,autoLoad:true});
 for(let i=0;i<4;i++)w=L.run(w,{budget:60}).next;
 const sent=w.state.events.slice(start.state.events.length).filter(e=>e.kind==="freight"&&e.to===end&&e.quantity<need);assert.equal(sent.length,1,sent.length+" small shipments; "+L.run(w,{budget:60}).issues.join("; ")+JSON.stringify(w.state.events.slice(start.state.events.length).filter(e=>e.kind==="freight").map(e=>[e.from,e.to,e.quantity])))});
const lost="p02b-home-27-003",far="126,31",stranded=change({"home-28":{stock:site(start,"home-28").stock+army(start,lost).stock}},{[lost]:{hex:far,stock:0}});
const home=(w,hungry)=>C.add(w,{name:"Fall back",kind:"withdraw",ids:[lost],target:{type:"hex",id:"126,13"},radius:0,autoLoad:true,hungry,transportEvidence:"standstill regression"});
t("an army falling back that nothing can feed marches on hungry; without that order it waits",()=>{
 assert.equal(marches(L.run(home(stranded),{budget:60}),lost).length,0);
 const r=L.run(home(stranded,true),{budget:60}),m=marches(r,lost);assert.ok(m.length&&m[0].hungry===true,r.issues.join("; "));assert.ok(C.distance(army(r.next,lost).hex,"126,13")<C.distance(far,"126,13"));
 const fed=change({"home-28":{stock:site(start,"home-28").stock-army(start,lost).capacity+army(start,lost).stock}},{[lost]:{hex:far,stock:army(start,lost).capacity}});
 assert.ok(marches(L.run(home(fed,true),{budget:60}),lost).every(e=>!e.hungry),"an army with food keeps to its food")});
t("an army with the month's food in hand attacks an enemy army next to it where no depot can be built",()=>{
 const foe="p02b-home-20-001",w=change({},{[lost]:{hex:"126,30"},[foe]:{hex:far}}),food=army(w,lost).stock/S.demand(w.state,army(w,lost));assert.ok(food>=30,food+" days of food");
 const pass=E.order(w,{kind:"permission",actor:"Mordor",owner:"Native Men of the Southern Westlands",transit:true,supply:false,evidence:"standstill regression",reason:"standstill regression"});
 const v=C.add(pass,{name:"Attack",kind:"attack",ids:[lost],target:{type:"group",id:foe},radius:0,autoLoad:true,anywhere:true,transportEvidence:"standstill regression"}),r=L.run(v,{budget:60,stopOnContact:true});
 assert.equal(r.contact?.hex,far,r.issues.join("; "));
 // Whoever gets away is not caught again and again in the same month.
 const leave=E.order(r.next,{kind:"permission",actor:"Lindon",owner:"Native Men of the Southern Westlands",transit:true,supply:false,evidence:"standstill regression",reason:"standstill regression"}),gone=E.order(leave,{kind:"retreat",group:foe,to:"126,32",reason:"standstill regression"}),held=L.run(gone,{budget:60,stopOnContact:true});
 assert.ok(!held.contact);assert.match(held.issues.join("; "),/got away this month/);
 const later=E.order(held.next,{kind:"end-month",reason:"standstill regression"});assert.ok(!/got away/.test(L.run(later,{budget:60,stopOnContact:true}).issues.join("; ")))});
t("an attack over a month away from an ally's land, where the army may not build, goes on with the food it carries",()=>{
 const id="p02b-home-20-001",foe="p02b-home-27-003",full=army(start,id).capacity,taken=full-army(start,id).stock,home=start.state.sites.find(d=>d.owner==="Lindon"&&d.stock>taken);
 const go=stock=>{const w=change({[home.id]:{stock:home.stock+army(start,id).stock-stock}},{[id]:{hex:"84,11",stock},[foe]:{hex:"92,10"}}),open=["Longbeard Dwarves","Khazad-dûm depths"].reduce((v,owner)=>E.order(v,{kind:"permission",actor:"Lindon",owner,transit:true,supply:true,evidence:"standstill regression",reason:"standstill regression"}),w);return L.run(C.add(open,{name:"Attack",kind:"attack",ids:[id],target:{type:"group",id:foe},radius:0,autoLoad:true,anywhere:true}),{budget:60})};
 const r=go(full),m=marches(r,id);assert.ok(m.length,r.issues.join("; "));assert.ok(C.distance(army(r.next,id).hex,"92,10")<=2,army(r.next,id).hex);
 assert.equal(marches(go(Math.floor(full*2/3)),id).length,0)});
console.log(n+" standstill checks passed");
