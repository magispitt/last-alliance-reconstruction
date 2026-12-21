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
 assert.throws(()=>E.resume(JSON.stringify(x)),/roll mismatch|digest mismatch/);const ok=E.serialize(first.next);assert.equal(E.serialize(E.resume(ok)),ok)});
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
// Re-gate after PR 38 (ChatGPT f8ff6ff, runs/m3-m4-gate/regate-2026-12-20-pr38).
const tamper=f=>{const x=JSON.parse(E.serialize(first.next));f(x);assert.throws(()=>E.resume(JSON.stringify(x)),/recon|journal|intelligence/i)};
t("R1 deleted rolls, forged report contents and deleted reports are refused",()=>{tamper(x=>x.recon.log.splice(x.recon.log.findIndex(z=>!z.gain),1));tamper(x=>{x.recon.intel[D][a].where={hex:"133,14"}});tamper(x=>{delete x.recon.intel[D][a]})});
t("R4 a merged body keeps the later elapsed clock",()=>{let w=tiny({terrain:"open"}),l=lots(w,"b-army")[0];w=order(w,{kind:"split",group:"b-army",newGroup:"late",stock:480,capacity:480,moves:[{lotId:l.id,quantity:8}]});
 w=order(w,{kind:"march",group:"late",path:["2,0"],depart:8});w=order(w,{kind:"march",group:"late",path:["1,0"]});const day=group(w,"late").clock;w=order(w,{kind:"merge",group:"late",into:"b-army"});assert.equal(group(w,"b-army").clock,day)});
t("R5b an encounter after a freeze is dated by the arrival clock",()=>{let w=tiny({variant:2,terrain:"forest"});w={...w,recon:R.month(w,S,{untilDay:8}).recon};w=Cmd.add(w,{name:"late",kind:"attack",ids:["a-army"],target:{type:"hex",id:"1,0"},radius:0,autoLoad:true});
 const r=P.run(w,{maxMonths:1});assert.equal(r.event.kind,"contact");const e=P.encounter(r.next,"1,0");assert.equal(e.day,group(r.next,"a-army").clock);assert.equal(r.next.recon.cursor,e.day)});
t("R6 a rearguard override with no identifiable rearguard holds until the referee names the side",()=>{let x=tiny({variant:2});x=order(x,{kind:"march",group:"a-army",path:["1,0"]});x=R.posture(R.posture(x,"a-army",{stance:"offensive"}),"b-army",{stance:"offensive"});
 const r=P.settleEncounter(x,"1,0",{override:{id:"rearguard-action",system:"SBG"},reason:"Referee test"});assert.equal(P.brief(r.next,"1,0").request,null);
 const named=P.settleEncounter(x,"1,0",{override:{id:"rearguard-action",system:"SBG",rearguardSide:1},reason:"Referee test"}),b=P.brief(named.next,"1,0");assert.deepEqual(b.restricted,[1]);assert.equal(b.request,null);assert(b.exceptions.some(e=>/Designate/.test(e)))});
t("B3 a third party hostile to both sides holds the automatic request and is listed once",()=>{let w=tiny({third:true,variant:2});w=permission(w,"Dunlending ancestors","Mordor");w=order(w,{kind:"march",group:"0-third",path:["1,0"]});w=order(w,{kind:"march",group:"a-army",path:["1,0"]});
 const calm=P.brief(w,"1,0",{system:"SBG"});assert.equal(calm.nonparticipants.filter(g=>g.id==="0-third").length,1);
 w=H.relation(H.relation(w,"Dunlending ancestors","Eregion","hostile"),"Dunlending ancestors","Mordor","hostile");assert.equal(P.brief(w,"1,0",{system:"SBG"}).request,null)});
t("B4 the picked lot is the one reserved",()=>{let w=tiny({variant:1});w=F.splitFoot(w,"a-army","pre",8);w=order(w,{kind:"merge",group:"pre",into:"a-army"});w=order(w,{kind:"march",group:"a-army",path:["1,0"]});w=R.posture(R.posture(w,"a-army",{stance:"offensive"}),"b-army",{stance:"offensive"});
 const sel=lots(w,"a-army").filter(l=>l.status==="ready").at(-1),b=P.brief(w,"1,0",{system:"SBG",picks:[{side:0,lotId:sel.id,quantity:4},{side:1,lotId:lots(w,"b-army")[0].id,quantity:4}]}),q=C.battleOrder(w,ledger,refs,b.request.request,b.request.groups,b.request.componentGroups);
 const c=q.manifest.components.find(c=>c.side===0);assert(q.trial.state.roster.battles.at(-1).allocations.find(x=>x.componentId===c.id).sources.every(s=>s.lotId===sel.id));const s=E.serialize(q.trial);assert.equal(E.serialize(E.resume(s)),s)});
// Second re-gate (ChatGPT 1e0a06f, runs/m3-m4-gate/regate-2026-12-20-pr39).
t("R5a a bounded preview that meets contact keeps reconnaissance at the contact day",()=>{let w=tiny({variant:9,terrain:"forest"});w=Cmd.add(w,{name:"atk",kind:"attack",ids:["a-army"],target:{type:"hex",id:"1,0"},radius:0,autoLoad:true});
 const r=P.advance(w,{untilDay:12});if(r.contact){const day=Math.max(...r.next.state.groups.filter(g=>g.hex==="1,0").map(g=>g.clock??g.marchDays));assert(r.next.recon.cursor<=day)}});
t("B3 a ruling stops counting once a formation in the hex changes sides",()=>{let w=tiny({third:true,variant:2});w=permission(w,"Dunlending ancestors","Mordor");w=order(w,{kind:"march",group:"0-third",path:["1,0"]});w=order(w,{kind:"march",group:"a-army",path:["1,0"]});w=R.posture(R.posture(w,"a-army",{stance:"offensive"}),"b-army",{stance:"offensive"});
 w=P.settleEncounter(w,"1,0",{override:{id:"pitched-battle",system:"SBG"},reason:"Referee ruling with the neutral standing aside"}).next;assert(P.brief(w,"1,0").request);
 w=H.relation(H.relation(w,"Dunlending ancestors","Eregion","hostile"),"Dunlending ancestors","Mordor","hostile");assert.equal(P.brief(w,"1,0").request,null)});
t("B4 canonical lot picks that are missing, oversized or unmatched are refused at reservation",()=>{let w=tiny({variant:1});w=order(w,{kind:"march",group:"a-army",path:["1,0"]});w=R.posture(R.posture(w,"a-army",{stance:"offensive"}),"b-army",{stance:"offensive"});
 const la=lots(w,"a-army")[0],lb=lots(w,"b-army")[0],b=P.brief(w,"1,0",{system:"SBG",picks:[{side:0,lotId:la.id,quantity:4},{side:1,lotId:lb.id,quantity:4}]}),go=picks=>C.battleOrder(w,ledger,refs,{...b.request.request,lotPicks:picks},b.request.groups,b.request.componentGroups);
 assert(go(b.request.request.lotPicks).trial);for(const bad of [[{lotId:"missing",quantity:4},{lotId:lb.id,quantity:4}],[{lotId:la.id,quantity:400},{lotId:lb.id,quantity:4}],[{lotId:la.id,quantity:4},{lotId:la.id,quantity:100},{lotId:lb.id,quantity:4}],[{lotId:la.id,quantity:2},{lotId:lb.id,quantity:4}]])assert.throws(()=>go(bad),/designated lot/)});
// Third re-gate (ChatGPT 1ed62e4, runs/m3-m4-gate/regate-2026-12-20-pr40).
t("B3 a ruling broken by a relation change does not come back when the relation is restored",()=>{let w=tiny({third:true,variant:2});w=permission(w,"Dunlending ancestors","Mordor");w=order(w,{kind:"march",group:"0-third",path:["1,0"]});w=order(w,{kind:"march",group:"a-army",path:["1,0"]});w=R.posture(R.posture(w,"a-army",{stance:"offensive"}),"b-army",{stance:"offensive"});
 w=P.settleEncounter(w,"1,0",{override:{id:"pitched-battle",system:"SBG"},reason:"Referee ruling"}).next;assert(P.brief(w,"1,0").request);
 w=H.relation(w,"Dunlending ancestors","Eregion","hostile");w=H.relation(w,"Dunlending ancestors","Eregion","neutral");assert.equal(P.brief(w,"1,0").request,null)});
t("B4 a designation that leaves out a whole troop type is refused, not filled from unselected troops",()=>{let w=tiny({variant:1});w=order(w,{kind:"march",group:"a-army",path:["1,0"]});w=R.posture(R.posture(w,"a-army",{stance:"offensive"}),"b-army",{stance:"offensive"});
 const la=lots(w,"a-army")[0],lb=lots(w,"b-army")[0],b=P.brief(w,"1,0",{system:"SBG",picks:[{side:0,lotId:la.id,quantity:4},{side:1,lotId:lb.id,quantity:4}]});
 assert.throws(()=>C.battleOrder(w,ledger,refs,{...b.request.request,lotPicks:[{lotId:la.id,quantity:4}]},b.request.groups,b.request.componentGroups),/no designated lots/)});
t("B3 a negotiated truce then join-war does not revive an old ruling",()=>{let w=tiny({third:true,variant:2});w=permission(w,"Dunlending ancestors","Mordor");w=order(w,{kind:"march",group:"0-third",path:["1,0"]});w=order(w,{kind:"march",group:"a-army",path:["1,0"]});
 w=H.relation(H.relation(w,"Dunlending ancestors","Eregion","hostile"),"Dunlending ancestors","Mordor","hostile");w=P.settleEncounter(w,"1,0",{override:{id:"pitched-battle",system:"SBG"},reason:"Referee ruling on three sides"}).next;
 const Dip=E.module("./diplomacy.cjs"),neg=(a,b,request,opponent)=>{const e={kind:"diplomacy",action:"negotiate",a,b,request,method:"direct",direct:"agreement",dice:null,coercion:false,circumstances:[],acceptCounteroffer:false,terms:"test",level:0,expires:null,evidence:"test",...(opponent?{opponent}:{})};w=order(w,{...e,result:Dip.preview(w.state,e)})};
 neg("Dunlending ancestors","Eregion","truce");neg("Mordor","Dunlending ancestors","join-war","Eregion");assert.equal(P.brief(w,"1,0",{system:"SBG"}).request,null)});
console.log(n+" M3/M4 gate fix checks passed");
