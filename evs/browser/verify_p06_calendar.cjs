"use strict";
// P06 shared campaign calendar on the real S.A. 1693 opening: concurrently ordered formations move
// side by side, day by day, so hostile armies meet where their timings bring them together rather
// than where the order of processing put them.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const root={};
for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js","strategic_orders.js","campaign_command.js"])new Function("globalThis",fs.readFileSync(path.join(__dirname,n),"utf8"))(root);
const E=root.EVS,C=root.EVSCommand,S=E.context().S;
let n=0;const t=(name,f)=>{f();n++;console.log("PASS "+name)};
const at=(w,id)=>{const g=w.state.groups.find(x=>x.id===id);return [g.hex,g.marchDays]};
let war=E.open();
war=E.order(war,{kind:"relation",a:"Dunlending ancestors",b:"Eregion",relation:"hostile",evidence:"P06 calendar regression only"});
war=E.order(war,{kind:"permission",actor:"Eregion",owner:"Men of Minhiriath and Enedwaith",transit:true,supply:false,evidence:"P06 calendar regression only"});
const dun=w=>C.add(w,{name:"Dunland attack",kind:"attack",ids:["army-home-05"],target:{type:"hex",id:"76,19"},radius:0,autoLoad:true});
const eregion=(w,target)=>C.add(w,{name:"Eregion sortie",kind:"attack",ids:["army-home-06"],target,radius:0,autoLoad:true});
const hunt=eregion(dun(war),{type:"group",id:"army-home-05"}),huntSwapped=dun(eregion(war,{type:"group",id:"army-home-05"}));

t("opposing armies meet on the road at the day their marches cross, not at Ost-in-Edhil",()=>{
 const old=C.execute(hunt,null,null,{chronology:false,stopOnContact:true}),r=C.execute(hunt,null,null,{stopOnContact:true});
 assert.deepEqual(at(old.next,"army-home-06"),["76,19",0],"processing order alone left Eregion at home");assert.equal(old.contact?.hex??S.contacts(old.next.state)[0].hex,"76,19");
 assert.equal(r.calendar.mode,"day by day");assert.deepEqual(r.calendar.meeting,{day:16,hex:"74,24",groups:["army-home-05","army-home-06"]});
 assert.deepEqual(r.contact,{hex:"74,24",groups:["army-home-05","army-home-06"]});assert.deepEqual(at(r.next,"army-home-05"),["74,24",16]);assert.deepEqual(at(r.next,"army-home-06"),["74,24",10]);
 assert.ok(r.results[0].startsWith("Shared calendar: army-home-05 and army-home-06 meet at 74,24 on march day 16"))});
t("the meeting does not depend on which operation was created first",()=>{
 const a=C.execute(hunt,null,null,{stopOnContact:true}),b=C.execute(huntSwapped,null,null,{stopOnContact:true});
 assert.deepEqual(a.calendar.meeting,b.calendar.meeting);assert.deepEqual(at(a.next,"army-home-05"),at(b.next,"army-home-05"));assert.deepEqual(at(a.next,"army-home-06"),at(b.next,"army-home-06"))});
t("parallel routes: armies that never share a hex pass each other; old processing order invented a battle",()=>{
 const w=C.add(dun(war),{name:"Eregion screen",kind:"assemble",ids:["army-home-06"],target:{type:"hex",id:"74,23"},radius:0,autoLoad:true});
 const old=C.execute(w,null,null,{chronology:false,stopOnContact:true}),r=C.execute(w,null,null,{stopOnContact:true});
 assert.equal(S.contacts(old.next.state)[0].hex,"76,19");assert.equal(r.calendar.meeting,null);assert.equal(S.contacts(r.next.state).length,0);
 assert.deepEqual(at(r.next,"army-home-05"),["76,19",26]);assert.deepEqual(at(r.next,"army-home-06"),["74,23",8]);
 assert.ok(r.results.includes("army-home-06 — Marched to 74,23 (march day 8)"));
 const v=C.add(C.add(war,{name:"Dunland raid",kind:"attack",ids:["army-home-05"],target:{type:"hex",id:"75,21"},radius:0,autoLoad:true}),{name:"Eregion screen",kind:"assemble",ids:["army-home-06"],target:{type:"hex",id:"74,23"},radius:0,autoLoad:true});
 const q=C.execute(v,null,null,{stopOnContact:true});assert.equal(q.calendar.mode,"day by day");assert.equal(q.calendar.meeting,null);assert.deepEqual(at(q.next,"army-home-05"),["75,21",22]);
 const next=E.order(q.next,{kind:"end-month",reason:"P06 month boundary"});assert.equal(next.state.turn,war.state.turn+1);assert.ok(next.state.groups.every(g=>g.marchDays===0&&g.spent===0))});
t("same-day ties are deterministic and unused march days survive a stop for the rest of the month",()=>{
 const a=C.execute(hunt,null,null,{stopOnContact:true}),b=C.execute(hunt,null,null,{stopOnContact:true});assert.equal(E.serialize(a.next),E.serialize(b.next));
 assert.ok(a.next.state.groups.every(g=>g.marchDays<=a.next.state.rules.monthDays&&g.spent<=a.next.state.rules.movement));
 const left=a.next.state.rules.monthDays-at(a.next,"army-home-05")[1];assert.equal(left,14,"Dunland army keeps 14 march days after the meeting")});
t("peaceful months stay a single pass, identical to the previous behaviour",()=>{
 const w=C.add(E.open(),{name:"Lindon to Ost-in-Edhil",kind:"assemble",ids:E.open().state.groups.filter(g=>g.owner==="Lindon").map(g=>g.id),target:{type:"hex",id:"76,19"},radius:0,autoLoad:true});
 const a=C.execute(w),b=C.execute(w,null,null,{chronology:false});assert.equal(a.calendar.mode,"single pass");assert.equal(E.serialize(a.next),E.serialize(b.next));assert.deepEqual(a.results,b.results)});
t("journal replay reproduces the calendar result exactly",()=>{
 const r=C.execute(hunt,null,null,{stopOnContact:true}),again=E.resume(E.serialize(r.next));assert.equal(E.serialize(again),E.serialize(r.next))});
t("benchmark: a contested month replays day by day in interactive time",()=>{
 const t0=performance.now(),r=C.execute(hunt);const ms=performance.now()-t0;console.log("  contested month: "+r.calendar.days+" day passes, "+r.commands+" orders, "+Math.round(ms)+" ms");assert.ok(ms<20000)});
console.log(n+" P06 shared calendar checks passed");
