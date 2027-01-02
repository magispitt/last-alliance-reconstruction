"use strict";
const H=require("../common.cjs"),F=require("../fixtures.cjs"),{assert,path,E,P,S,C,R,Cmd,group,lots,order,relation,permission,replay,conserved,sum,ledger,refs}=H,{tiny,splitFoot,west}=F,{check,finish}=H.suite();
const clone=w=>E.resume(E.serialize(w));
function freeze(w,day){let r=P.advance(w,{untilDay:day});assert.equal(r.next.state.turn,w.state.turn);assert.equal(r.next.recon.cursor,w.state.turn*30+day);return replay(r.next)}
function attack(w,id="a-army",target="1,0"){return Cmd.add(w,{name:"Audit attack "+id,kind:"attack",ids:[id],target:{type:"hex",id:target},radius:0,autoLoad:true})}
function motion(w,id,destination,depart){return order(w,{kind:"march",group:id,path:[destination],depart})}
let mergeBase;
check("R4 setup independent clocks across three genuine preview freezes",()=>{
 let w=tiny({variant:2,terrain:"open"});w=splitFoot(w,"a-army","a-child",8);
 w=freeze(w,4);w=motion(w,"a-child","-1,0",4);w=motion(w,"a-child","0,0",group(w,"a-child").clock);w=freeze(w,9);
 w=motion(w,"a-army","-1,0",9);w=motion(w,"a-army","0,0",group(w,"a-army").clock);w=freeze(w,14);
 const clocks=["a-army","a-child"].map(id=>group(w,id).clock);assert.deepEqual(clocks,[13,8]);mergeBase=w;return {freezes:[4,9,14],clocks,hex:"0,0"}
});
for(const [from,into] of [["a-child","a-army"],["a-army","a-child"]])check("R4 merge "+from+" into "+into+" keeps later clock and legal subsequent movement",()=>{
 assert(mergeBase);let w=order(clone(mergeBase),{kind:"merge",group:from,into});assert.equal(group(w,into).clock,13);assert(!group(w,from));assert.equal(sum(lots(w,into),l=>l.quantity),48);replay(w);conserved(w);
 w=Cmd.add(w,{name:"Audit after merge",kind:"assemble",ids:[into],target:{type:"hex",id:"-1,0"},radius:0,autoLoad:true});
 let r=Cmd.execute(w,null,null,{stopOnContact:true,untilDay:15});assert.equal(group(r.next,into).hex,"0,0");r=P.advance(w,{untilDay:16});w=r.next;assert.equal(group(w,into).hex,"-1,0");assert.equal(group(w,into).clock,16);
 const e=w.state.events.filter(e=>e.kind==="march"&&e.group===into).at(-1);assert.equal(e.depart,14);const steps=R.timeline(w.state,S,w.recon.start).steps.get(into);assert.deepEqual(steps.at(-1),[16,"-1,0"]);replay(w);conserved(w);
 w=order(w,{kind:"end-month"});assert(w.state.groups.every(g=>g.clock===undefined));replay(w);conserved(w);return {from,into,mergedClock:13,departure:e.depart,arrival:16}
});
check("R5a multiple natural same-day first sight/contact ties commit journal, no reroll",()=>{
 const cases=[];for(let i=0;i<60&&cases.length<3;i++){const w=attack(tiny({variant:i,terrain:"forest"})),r=P.run(w,{maxMonths:1});if(r.event.kind!=="contact")continue;const e=P.encounter(r.next,"1,0"),successful=e.recon.log.filter(z=>z.gain);if(!successful.length||!successful.every(z=>z.day===e.day))continue;
  assert.equal(r.next.state.turn,0);assert.equal(r.next.recon.cursor,e.day);assert.deepEqual(r.next.recon.log,e.recon.log);const resum=clone(r.next),again=P.encounter(resum,"1,0");assert.deepEqual(again.recon,e.recon);assert.deepEqual(P.run(resum,{maxMonths:1}).next.recon,r.next.recon);cases.push({variant:i,day:e.day,rolls:e.recon.log.length,successful:successful.length})}
 assert.equal(cases.length,3);return cases
});
check("R5b actual late contact following two calendar freezes, dates and reports agree",()=>{
 let w=tiny({variant:2,terrain:"forest"});w=freeze(w,4);w=freeze(w,8);const r=P.run(attack(w),{maxMonths:1});assert.equal(r.event.kind,"contact");w=r.next;
 const e=P.encounter(w,"1,0"),g=group(w,"a-army");assert.equal(g.clock,11);assert.equal(e.day,11);assert.equal(w.recon.cursor,11);assert(w.recon.log.every(z=>z.abs<=11));assert.deepEqual(e.recon,w.recon);
 const rec=P.settleEncounter(w,"1,0",{override:{id:"pitched-battle",system:"SBG"},reason:"Audit late contact ruling"});assert.equal(rec.record.day,11);assert.equal(P.brief(rec.next,"1,0").day,11);replay(rec.next);conserved(rec.next);return {freezes:[4,8],marchDays:g.marchDays,contactDay:e.day,recordDay:rec.record.day}
});
check("R5a bounded calendar preview stopping at contact must not journal beyond contact",()=>{
 const w=attack(tiny({variant:9,terrain:"forest"})),r=P.advance(w,{untilDay:12});assert(r.contact);const e=P.encounter(r.next,"1,0");assert.equal(e.day,3);assert.equal(r.next.recon.cursor,e.day,"bounded preview stopped on day "+e.day+" but committed recon through day "+r.next.recon.cursor);assert(r.next.recon.log.every(z=>z.day<=e.day));replay(r.next);return {contact:e.day,cursor:r.next.recon.cursor}
});
function naturalContact(){let w=tiny({variant:2});w=order(w,{kind:"march",group:"a-army",path:["1,0"]});w=R.posture(R.posture(w,"a-army",{stance:"offensive"}),"b-army",{stance:"offensive"});assert.equal(P.encounter(w,"1,0").classification.id,"pitched-battle");return w}
function ruling(w,id,side){return P.settleEncounter(w,"1,0",{override:{id,system:"SBG",...(side===undefined?{}:{rearguardSide:side})},reason:"Disposable referee identifies restricted battle roles"}).next}
const design=(w,side)=>[0,1].map(k=>({side:k,lotId:lots(w,k?"b-army":"a-army")[0].id,quantity:k===side?8:48}));
for(const cls of ["rearguard-action","rearguard-envelopment"])for(const side of [0,1])check("R6 "+cls+" explicit side "+side+" via brief and persisted ruling, then exact designation",()=>{
 const init=naturalContact(),w=ruling(init,cls),picks=design(w,side),q=P.brief(w,"1,0",{system:"SBG",picks});assert(!q.request);assert(q.exceptions.some(x=>/name it|rearguard side/.test(x)));
 const hold=P.brief(w,"1,0",{system:"SBG",rearguardSide:side});assert.equal(hold.rearguardSide,side);assert.deepEqual(hold.restricted,[side]);assert(!hold.request);
 const selected=P.brief(w,"1,0",{system:"SBG",rearguardSide:side,picks});assert(selected.request,selected.exceptions.join("; "));assert.deepEqual(selected.restricted,[side]);
 const recorded=clone(ruling(init,cls,side));assert.equal(recorded.recon.encounters.at(-1).override.rearguardSide,side);assert(!P.brief(recorded,"1,0").request);
 const b=P.brief(recorded,"1,0",{picks});assert(b.request,b.exceptions.join("; "));assert.deepEqual(b.restricted,[side]);const reserve=C.battleOrder(recorded,ledger,refs,b.request.request,b.request.groups,b.request.componentGroups);
 for(const k of [0,1]){const expected=k===side?8:48;assert.equal(sum(reserve.manifest.components.filter(c=>c.side===k),c=>c.quantity),expected);assert.equal(sum(lots(reserve.trial,k?"b-army":"a-army").filter(l=>l.status==="ready"),l=>l.quantity),48-expected)}
 assert.throws(()=>P.brief(w,"1,0",{system:"SBG",rearguardSide:2,picks}),/rearguard side/i);assert.throws(()=>ruling(init,cls,2),/rearguard side/i);
 replay(reserve.trial);conserved(reserve.trial);return {class:cls,restricted:side,committed:56}
});
check("B3 neutral once, triple hostility held, explicit recorded two-side ruling permits only named participants",()=>{
 let w=tiny({third:true,variant:2});w=permission(w,"Dunlending ancestors","Mordor");w=order(w,{kind:"march",group:"0-third",path:["1,0"]});w=order(w,{kind:"march",group:"a-army",path:["1,0"]});
 assert.equal(P.brief(w,"1,0",{system:"SBG"}).nonparticipants.filter(x=>x.id==="0-third").length,1);
 w=relation(w,"Dunlending ancestors","Eregion","hostile");w=relation(w,"Dunlending ancestors","Mordor","hostile");
 const e=P.encounter(w,"1,0");assert.equal(e.classification,null);assert.equal(e.mixed.length,1);assert(!P.brief(w,"1,0",{system:"SBG"}).request);assert.throws(()=>P.settleEncounter(w,"1,0"),/referee ruling/i);
 const groups=e.sides.flatMap(s=>s.groups),reason="Referee explicitly rules "+groups.join(" and ")+" fight, "+e.mixed.join(",")+" stands aside";
 w=clone(P.settleEncounter(w,"1,0",{override:{id:"pitched-battle",system:"SBG"},reason}).next);const b=P.brief(w,"1,0");assert(b.request,b.exceptions.join("; "));assert.deepEqual([...b.request.groups].sort(),[...groups].sort());
 const q=C.battleOrder(w,ledger,refs,b.request.request,b.request.groups,b.request.componentGroups);assert.equal(sum(q.manifest.components,c=>c.quantity),96);assert.equal(sum(lots(q.trial,e.mixed[0]).filter(l=>l.status==="ready"),l=>l.quantity),48);replay(q.trial);conserved(q.trial);return {ruled:groups,excluded:e.mixed,committed:96}
});
check("B3 prior two-sided ruling must not authorize newly hostile third party",()=>{
 let w=tiny({third:true,variant:2});w=splitFoot(w,"0-third","z-third",47);w=order(w,{kind:"disband",group:"0-third",site:"n"});w=permission(w,"Dunlending ancestors","Mordor");w=order(w,{kind:"march",group:"z-third",path:["1,0"]});w=order(w,{kind:"march",group:"a-army",path:["1,0"]});
 w=clone(P.settleEncounter(w,"1,0",{override:{id:"pitched-battle",system:"SBG"},reason:"Prior ruling on Eregion versus Mordor while third was neutral"}).next);
 assert(P.brief(w,"1,0").request);
 w=relation(w,"Dunlending ancestors","Eregion","hostile");w=relation(w,"Dunlending ancestors","Mordor","hostile");
 const e=P.encounter(w,"1,0");assert.deepEqual(e.mixed,["z-third"]);const b=P.brief(w,"1,0",{system:"SBG"});assert(!b.request,"old two-sided ruling bypassed new three-way hold: "+JSON.stringify(b.request?.groups));return {newMixed:e.mixed}
});
finish(path.join(__dirname,"calendar-encounter-results.json"));
