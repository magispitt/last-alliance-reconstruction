"use strict";
// An approved suggestion that can no longer be carried out is dropped by itself, with a line in the report. The same
// order given by hand still stops the campaign and asks.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");const root={};
for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-opening.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js","strategic_orders.js","campaign_command.js","logistics.js","campaign_play.js","report_text.js","suggest.js"])new Function("globalThis",fs.readFileSync(path.join(__dirname,n),"utf8"))(root);
const E=root.EVS,C=root.EVSCommand,L=root.EVSLogistics,P=root.EVSPlay,G=root.EVSSuggest;
let n=0;const t=(name,f)=>{f();n++;console.log("PASS "+name)};
const names={army:id=>id,place:h=>h},model=root.EVSMapModel.make(E.open("p02f-v4"),E.context().S);
// Mordor is at war with Eregion, whose army stands beyond peoples who have not allowed Mordor passage.
const base=E.order(L.configure(G.hand(E.open("p02f-v4"),"Mordor",true),{enabled:true,build:true}),{kind:"supply-trains",policy:"supply-trains-2026-12-20",rangeKm:100,lossPermillePer100km:100,haulage:true,enemyLand:true,evidence:"suggested drop regression"});
const [one,two]=base.state.groups.filter(g=>g.owner==="Mordor").map(g=>g.id),prey=base.state.groups.find(g=>g.owner==="Eregion").id;
const chase=(w,ids,more={})=>C.add(w,{name:"Attack the enemy",kind:"attack",ids,target:{type:"group",id:prey},radius:0,autoLoad:true,anywhere:true,suggested:true,...more});
const go=w=>P.run(w,{maxMonths:1,watchFood:true,idleMonth:true}),ops=w=>C.data(w).operations;
t("a suggested attack that is refused passage is dropped and the month goes on",()=>{
 const w=chase(base,[one,two]);assert.match(C.plan(w.state,w.state.groups.find(g=>g.id===one),ops(w)[0]).problem,/Military passage needed/);
 const r=go(w);assert.notEqual(r.event.kind,"decision");assert.equal(r.months,1);assert.equal(ops(r.next).length,0);
 const d=r.monthly[0].dropped;assert.equal(d.length,1);assert.deepEqual([...d[0].ids].sort(),[one,two].sort());
 assert.ok(!r.monthly[0].issues.some(P.needsRuling));
 const said=root.EVSReport.run(w,r,model).split("\n").filter(x=>/dropped/.test(x));assert.equal(said.length,1);
 assert.match(said[0],/^Suggested order dropped: Attack the enemy \(Mordor armies .*\), because the way there crosses the land of .* and \d other peoples, and passage has not been allowed\.$/);
 assert.match(P.runSummary(w,r,{done:true}),/Suggested order dropped/);
 // The same goal is left alone this month and the next, and the position saves and loads.
 const again=E.resume(E.save(r.next));assert.ok(again.command.advice.skipped.some(x=>x.key===P.droppedKey("Mordor",prey)&&x.until===w.state.turn+2))});
t("the same order given by hand stops and asks, and the report names the reason that needs a ruling",()=>{
 const w=chase(base,[one,two],{anywhere:false,suggested:false}),r=go(w);assert.equal(r.event.kind,"decision");assert.equal(r.months,0);assert.equal(ops(r.next)[0].members.length,2);
 assert.match(root.EVSReport.run(w,r,model),/cannot go on yet: .*Military passage needed/i);
 const odd={...r,monthly:[{...r.monthly[0],issues:[...r.monthly[0].issues,"Fall back · x: Movement or carried food exhausted for this month."]}]};assert.doesNotMatch(root.EVSReport.run(w,odd,model),/carried food exhausted/)});
t("an order by hand still asks when a suggested one is dropped beside it",()=>{
 const r=go(chase(chase(base,[one]),[two],{name:"By hand",anywhere:false,suggested:false}));assert.equal(r.event.kind,"decision");assert.deepEqual(ops(r.next).map(o=>o.name),["By hand"]);assert.equal(r.monthly[0].dropped.length,1)});
t("a suggested attack in an older save, without the new mark, is dropped too",()=>{
 const w=E.resume(E.save(chase(base,[one],{suggested:false})));assert.equal(ops(w)[0].suggested,undefined);const r=go(w);assert.notEqual(r.event.kind,"decision");assert.equal(ops(r.next).length,0)});
t("every order made from a suggestion carries the mark, through a save",()=>{
 const x=G.list(base,names).find(x=>x.kind!=="talk"&&x.kind!=="halt"),w=E.resume(E.save(G.approve(base,x,names).next));assert.ok(ops(w).length);assert.ok(ops(w).every(o=>o.suggested===true));
 const goal=x.target??x.to,held=C.setAdvice(base,a=>a.skipped.push({key:P.droppedKey("Mordor",goal),turn:base.state.turn,until:base.state.turn+2}));assert.ok(!G.list(held,names).some(y=>(y.target??y.to)===goal))});
console.log(n+" suggested-drop checks passed");
