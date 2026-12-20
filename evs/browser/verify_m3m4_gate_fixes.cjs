"use strict";
// Regression checks for the ChatGPT M3/M4 gate defects (evs/runs/m3-m4-gate, audit 45ffda5):
// R1 journal tamper, R2 report age, R3 split roll farming, R4 shared calendar, R5 earlier sighting,
// R6 override authority, B3 neutral bystander, B4 restricted classes, B6 guided cavalry muster.
const H=require("../runs/m3-m4-gate/common.cjs"),F=require("../runs/m3-m4-gate/fixtures.cjs");
const {assert,E,P,S,R,Cmd,C,ledger,refs,group,lots,order,permission,sum}=H,{A,D,a,west,tiny}=F;
let n=0;const t=(name,f)=>{f();n++;console.log("PASS "+name)};
const first=P.run(west(),{maxMonths:1});assert.equal(first.event.kind,"spotted");
t("R1 a forged die in the reconnaissance journal is refused on load; the genuine save loads",()=>{
 const x=JSON.parse(E.serialize(first.next)),row=x.recon.log.find(z=>z.observer===D&&z.target===a);row.roll=row.roll===6?1:row.roll+1;
 assert.throws(()=>E.resume(JSON.stringify(x)),/roll mismatch/);const ok=E.serialize(first.next);assert.equal(E.serialize(E.resume(ok)),ok)});
t("R2 a report made on the sighting day is 0 days old at that day",()=>{const r=R.reports(first.next,D).find(z=>z.id===a);assert.equal(r.ageDays,first.next.recon.cursor-r.abs);assert(r.ageDays>=0)});
t("R3 splitting a watched formation in place gives no fresh roll",()=>{let x=tiny({variant:2});x={...x,recon:R.month(x,S,{untilDay:0}).recon};const l=lots(x,"b-army")[0];
 x=order(x,{kind:"split",group:"b-army",newGroup:"child",stock:480,capacity:480,moves:[{lotId:l.id,quantity:8}]});assert.equal(R.month(x,S,{untilDay:1}).recon.log.filter(z=>z.target==="child").length,0)});
t("R4 an idle army ordered on day 8 marches at most one day by day 9, and its departure day is journalled",()=>{
 const id="p02b-home-07-001",x=Cmd.add(first.next,{name:"late",kind:"assemble",ids:[id],target:{type:"hex",id:"74,17"},radius:0,autoLoad:true}),r=Cmd.execute(x,null,null,{stopOnContact:true,untilDay:9});
 assert(group(r.next,id).marchDays<=1);const m=r.next.state.events.filter(e=>e.kind==="march"&&e.group===id);assert(m.every(e=>e.depart===8));const s=E.serialize(r.next);assert.equal(E.serialize(E.resume(s)),s)});
t("R5 a contact on day 16 does not skip a first sighting on day 8",()=>{const r=P.run(west({meet:true}),{maxMonths:1});assert.equal(r.event.kind,"spotted");assert(r.event.day<16)});
t("R6 a recorded referee override drives the battle brief",()=>{let x=tiny({variant:1});x=order(x,{kind:"march",group:"a-army",path:["1,0"]});x=R.posture(R.posture(x,"a-army",{stance:"offensive"}),"b-army",{stance:"offensive"});
 const r=P.settleEncounter(x,"1,0",{override:{id:"ambush",system:"WotR"},reason:"Referee confirmed ambush"}),b=P.brief(E.resume(E.serialize(r.next)),"1,0");assert.equal(b.encounter.id,"ambush");assert.equal(b.system,"WotR")});
t("B3 a neutral formation sharing the hex is a bystander, not a reason to lose the contact",()=>{let x=tiny({third:true});x=permission(x,"Dunlending ancestors","Mordor");x=order(x,{kind:"march",group:"0-third",path:["1,0"]});x=order(x,{kind:"march",group:"a-army",path:["1,0"]});
 const b=P.brief(x,"1,0",{system:"SBG"});assert(b.nonparticipants.some(g=>g.id==="0-third"&&g.distance===0));assert(!b.sides.some(s=>s.groups.some(g=>g.id==="0-third")))});
t("B4 a skirmish reserves nothing until the detachments are designated, then only them",()=>{let x=tiny({variant:1});x=order(x,{kind:"march",group:"a-army",path:["1,0"]});x=R.posture(R.posture(x,"a-army",{stance:"offensive"}),"b-army",{stance:"evasive"});
 const hold=P.brief(x,"1,0",{system:"SBG"});assert.equal(hold.encounter.id,"skirmish");assert.equal(hold.request,null);assert(hold.exceptions.some(e=>/Designate/.test(e)));
 const picks=[{side:0,lotId:lots(x,"a-army")[0].id,quantity:8},{side:1,lotId:lots(x,"b-army")[0].id,quantity:8}],b=P.brief(x,"1,0",{system:"SBG",picks});assert.equal(sum(b.request.request.ordinary,o=>o.quantity),16)});
t("B6 the guided cavalry confirmation completes a reservation; without it the engine still refuses",()=>{let w=H.relation(H.base,A,D,"hostile");w=permission(w,D,"Men of Minhiriath and Enedwaith");w=H.march(w,a,"74,24");w=H.march(w,F.b,"74,24");w=R.posture(R.posture(w,a,{stance:"offensive"}),F.b,{stance:"offensive"});
 const yes=P.brief(w,"74,24",{system:"SBG",muster:true});assert(yes.request.musterEvidence);assert(C.battleOrder(w,ledger,refs,yes.request.request,yes.request.groups,yes.request.componentGroups,"").trial.state.engagements.some(e=>e.status==="reserved"));
 const no=P.brief(w,"74,24",{system:"SBG"});if(no.request)assert.throws(()=>C.battleOrder(w,ledger,refs,no.request.request,no.request.groups,no.request.componentGroups,""),/muster|mount readiness/)});
console.log(n+" M3/M4 gate fix checks passed");
