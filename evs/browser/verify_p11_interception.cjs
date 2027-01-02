"use strict";
// P11 interception, evasion and refusal of battle on the shared calendar (owner-approved P09 design):
// the month freezes on the march day a side first spots a hostile formation; the referee answers for
// that side with ordinary orders (intercept, evade, hold, carry on), paid in real time and food.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const root={};
for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js","strategic_orders.js","campaign_command.js","logistics.js","campaign_play.js"])new Function("globalThis",fs.readFileSync(path.join(__dirname,n),"utf8"))(root);
const E=root.EVS,C=root.EVSCommand,P=root.EVSPlay,S=E.context().S,R=E.module("./reconnaissance.cjs");
let n=0;const t=(name,f)=>{f();n++;console.log("PASS "+name)};
let war=E.open();
war=E.order(war,{kind:"relation",a:"Dunlending ancestors",b:"Eregion",relation:"hostile",evidence:"P11 regression only"});
war=E.order(war,{kind:"permission",actor:"Eregion",owner:"Men of Minhiriath and Enedwaith",transit:true,supply:false,evidence:"P11 regression only"});
let w=C.add(war,{name:"Dunland raid",kind:"attack",ids:["army-home-05"],target:{type:"hex",id:"75,21"},radius:0,autoLoad:true});
w=C.add(w,{name:"Eregion screen",kind:"assemble",ids:["army-home-06"],target:{type:"hex",id:"74,23"},radius:0,autoLoad:true});
const at=(x,id)=>{const g=x.state.groups.find(g=>g.id===id);return [g.hex,g.marchDays]};
const carryOn=(x,k=6)=>{let r=P.advance(x);for(let i=0;i<k&&r.spotted?.length;i++)r=P.advance(r.next);return r};
const first=P.advance(w);

t("the month freezes on the march day of the first sighting; nobody moves further and the month is not paid",()=>{
 assert.ok(first.stop&&!first.advanced&&first.spottedDay===6);assert.deepEqual(first.spotted.map(x=>[x.observer,x.target]),[["Eregion","army-home-05"]]);
 assert.deepEqual(at(first.next,"army-home-05"),["69,29",6]);assert.deepEqual(at(first.next,"army-home-06"),["74,22",6]);
 assert.equal(first.next.state.turn,w.state.turn);assert.equal(first.next.recon.cursor,6);assert.equal(S.contacts(first.next.state).length,0)});
t("carrying on resumes from that day: the next sighting stops on day 10, then the month completes with the same rolls as an uninterrupted month",()=>{
 const second=P.advance(first.next);assert.equal(second.spottedDay,10);assert.deepEqual(second.spotted.map(x=>[x.observer,x.target]),[["Dunlending ancestors","army-home-06"]]);
 const done=carryOn(second.next);assert.ok(done.advanced);assert.deepEqual(at(done.next,"army-home-05")[0],"75,21");assert.deepEqual(at(done.next,"army-home-06")[0],"74,23");
 const straight=E.order(C.execute(w,null,null,{stopOnContact:true}).next,{kind:"end-month",reason:"uninterrupted"});
 const key=x=>[x.abs,x.observer,x.target,x.trigger,x.roll].join("|"),pick=r=>r.log.filter(x=>["army-home-05","army-home-06"].includes(x.target)&&["Eregion","Dunlending ancestors"].includes(x.observer)).map(key);
 assert.deepEqual(pick(done.next.recon),pick(straight.recon));assert.equal(new Set(done.next.recon.log.map(x=>x.abs+"|"+x.observer+"|"+x.target)).size,done.next.recon.log.length,"no day is rolled twice")});
t("a side can only intercept what it has a report on",()=>{
 assert.throws(()=>P.respond(first.next,{group:"army-home-05",target:"army-home-06",choice:"intercept"}),/no report on army-home-06/)});
t("evade: the spotted-on side withdraws away from the last report and no battle happens",()=>{
 const before=C.distance(first.next.state.groups.find(g=>g.id==="army-home-05").hex,first.next.state.groups.find(g=>g.id==="army-home-06").hex);
 const ev=P.respond(first.next,{group:"army-home-06",target:"army-home-05",choice:"evade"});assert.match(ev.summary,/withdraws to/);
 assert.equal(R.stance(ev.next,"army-home-06").stance,"evasive");assert.ok(C.data(ev.next).operations.find(o=>o.name==="Eregion screen").paused);
 const done=carryOn(ev.next);assert.ok(done.advanced&&!done.contact);
 const a=done.next.state.groups.find(g=>g.id==="army-home-05"),b=done.next.state.groups.find(g=>g.id==="army-home-06");assert.ok(C.distance(a.hex,b.hex)>Math.min(before,2),"they ended further apart than a close pass");
 assert.equal(S.contacts(done.next.state).length,0);assert.ok(done.next.state.groups.every(g=>g.lastSupply));assert.ok(S.validate(done.next.state))});
t("intercept: the aware side marches on the spotted army and they meet on the shared calendar",()=>{
 const ic=P.respond(first.next,{group:"army-home-06",target:"army-home-05",choice:"intercept"});assert.equal(R.stance(ic.next,"army-home-06").stance,"offensive");
 const r=P.run(ic.next,{maxMonths:2});let x=r;for(let i=0;i<4&&x.event.kind==="spotted";i++)x=P.run(x.next,{maxMonths:2});
 assert.equal(x.event.kind,"contact");const c=S.contacts(x.next.state)[0];assert.deepEqual([...c.groups].sort(),["army-home-05","army-home-06"]);
 assert.ok(x.next.state.groups.every(g=>g.marchDays<=30))});
t("hold: the formation stops where it is and stands on the defensive",()=>{
 const h=P.respond(first.next,{group:"army-home-06",target:"army-home-05",choice:"hold"});assert.equal(R.stance(h.next,"army-home-06").stance,"defensive");
 const done=carryOn(h.next);assert.equal(at(done.next,"army-home-06")[0],"74,22")});
t("detected enemies need not fight: with no new orders the two armies pass without contact",()=>{
 const done=carryOn(first.next);assert.ok(done.advanced&&!done.contact&&!S.contacts(done.next.state).length)});
console.log(n+" P11 interception checks passed");
