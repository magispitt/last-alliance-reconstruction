"use strict";
// P08 one approval, run to a meaningful event (M2 gate) on the real openings.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const root={};
for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","data-opening.js","map_model.js","strategic_orders.js","campaign_command.js","logistics.js","campaign_play.js"])new Function("globalThis",fs.readFileSync(path.join(__dirname,n),"utf8"))(root);
const E=root.EVS,P=root.EVSPlay,C=root.EVSCommand,S=E.context().S;
let n=0;const t=(name,f)=>{const t0=performance.now();f();n++;console.log("PASS "+name+" ("+Math.round(performance.now()-t0)+" ms)")};
const balance=w=>w.state.sites.reduce((a,d)=>a+d.stock,0)+w.state.groups.reduce((a,g)=>a+g.stock,0)===w.state.food.initial+w.state.food.produced-w.state.food.consumed-w.state.food.discarded;
const w=E.open(),before=E.serialize(w),mordor=w.state.groups.filter(g=>g.owner==="Mordor").map(g=>g.id);

t("Western Mordor: one approval runs to arrival at Mount Doom; identical to advancing month by month; food conserved",()=>{
 const d=P.draft(w,{scope:"faction:Mordor",ids:[mordor[0]],target:"133,14",kind:"march"}),r=P.run(d.next);
 assert.equal(r.event.kind,"arrival");assert.equal(r.months,2);assert.equal(r.to,"May S.A. 1693");assert.ok(balance(r.next));
 let manual=d.next;for(let i=0;i<r.months;i++)manual=P.advance(manual).next;assert.equal(E.serialize(manual),E.serialize(r.next));
 assert.match(P.runSummary(d.next,r),/^Arrival: /);assert.equal(E.serialize(w),before,"the run is a preview; cancelling discards it")});
t("both Mordor armies: the run stops at the genuine eastern ration blocker and says which army",()=>{
 const d=P.draft(w,{scope:"faction:Mordor",ids:mordor,target:"133,14",kind:"march"}),r=P.run(d.next);
 assert.equal(r.event.kind,"blocker");assert.match(r.event.text,/army-home-28/);assert.ok(r.monthly.length>=1);assert.ok(balance(r.next))});
t("Harad after agreed access (P02E opening): Near Harad marches to Umbar on carried food without an unneeded relay",()=>{
 let h=E.open("p02e-v1");h=E.order(h,{kind:"permission",actor:"Near Harad",owner:"Native peoples of future Umbar",transit:true,supply:true,evidence:"P08 agreed access (regression only)"});
 const id="p02b-home-11-001",d=P.draft(h,{scope:"army:"+id,ids:[id],target:"104,85",kind:"march"}),r=P.run(d.next);
 assert.equal(r.event.kind,"arrival",r.event.text);assert.equal(r.next.state.groups.find(g=>g.id===id).hex,"104,85");assert.ok(r.next.state.sites.length===h.state.sites.length);assert.ok(balance(r.next))});
t("another distant route: the Lindon/Eregion coalition reaches Ost-in-Edhil in one run",()=>{
 let x=C.createCoalition(w,"Western force",["Lindon","Eregion"]);const ids=C.participants(x,{factions:C.data(x).coalitions.at(-1).factions}).map(g=>g.id);
 x=C.add(x,{name:"West to Ost-in-Edhil",kind:"assemble",ids,target:{type:"hex",id:"76,19"},radius:0,autoLoad:true});
 const r=P.run(x,{maxMonths:8});assert.equal(r.event.kind,"arrival",r.event.text);assert.ok(r.months>=2);assert.ok(ids.every(id=>r.next.state.groups.find(g=>g.id===id).hex==="76,19"));assert.ok(balance(r.next))});
t("hostile contact ends the run on the shared calendar; nothing advances past it",()=>{
 let x=E.order(w,{kind:"relation",a:"Dunlending ancestors",b:"Eregion",relation:"hostile",evidence:"P08 regression only"});
 x=E.order(x,{kind:"permission",actor:"Eregion",owner:"Men of Minhiriath and Enedwaith",transit:true,supply:false,evidence:"P08 regression only"});
 x=C.add(x,{name:"Dunland attack",kind:"attack",ids:["army-home-05"],target:{type:"hex",id:"76,19"},radius:0,autoLoad:true});
 x=C.add(x,{name:"Eregion sortie",kind:"attack",ids:["army-home-06"],target:{type:"group",id:"army-home-05"},radius:0,autoLoad:true});
 const r=P.run(x);assert.equal(r.event.kind,"contact");assert.equal(r.next.state.turn,x.state.turn);assert.ok(S.contacts(r.next.state).length>0);
 assert.throws(()=>E.order(r.next,{kind:"end-month",reason:"P08"}),/resolve battles/)});
t("month limit and no-orders stops are explicit; a run saves and replays exactly",()=>{
 const d=P.draft(w,{scope:"faction:Mordor",ids:[mordor[0]],target:"133,14",kind:"march"}),r=P.run(d.next,{maxMonths:1});assert.equal(r.event.kind,"limit");assert.equal(r.months,1);
 assert.equal(P.run(w).event.kind,"idle");assert.equal(E.serialize(E.resume(E.serialize(r.next))),E.serialize(r.next));assert.throws(()=>P.run(w,{maxMonths:0}),/1-60/)});
console.log(n+" P08 run-to-event checks passed");
