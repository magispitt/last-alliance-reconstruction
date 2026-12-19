"use strict";
// P07 unified arrival forecast: the real engine simulation (logistics, construction, freight and the
// P06 shared calendar) reports departure, march day of arrival and elapsed days; when it cannot
// confirm arrival, the P05 planner says what supply work would make the move possible.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const root={};
for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","data-opening.js","map_model.js","strategic_orders.js","campaign_command.js","logistics.js","campaign_play.js"])new Function("globalThis",fs.readFileSync(path.join(__dirname,n),"utf8"))(root);
const E=root.EVS,P=root.EVSPlay,S=E.context().S;
let n=0;const t=(name,f)=>{f();n++;console.log("PASS "+name)};
const w=E.open(),before=E.serialize(w),mordor=w.state.groups.filter(g=>g.owner==="Mordor").map(g=>g.id);
// Commit the forecast's plan and advance for real; return the actual arrival month and march day.
function actual(w0,r,id,months){let cur=r.next;const start=cur.state.events.length;
 for(let i=0;i<months;i++){const a=P.advance(cur);assert.ok(a.advanced&&!a.stop,a.stopReason);cur=a.next}
 let last=null,day=0,turn=null,at=w0.state.groups.find(g=>g.id===id).hex;
 for(const e of cur.state.events.slice(start))if(e.kind==="march"&&e.group===id&&e.traversed.length){if(e.turn!==turn){turn=e.turn;day=0}for(const h of e.traversed){day+=S.edge(cur.state,at,h);at=h}last={turn,day,hex:at}}
 return {cur,last}}

t("Western Mordor to Mount Doom: departure, arrival month and march day, and elapsed days match the real run",()=>{
 const r=P.previewObjective(w,{scope:"faction:Mordor",ids:[mordor[0]],target:"133,14",kind:"march"}),row=r.forecast.rows.find(x=>x.id===mordor[0]);
 assert.ok(r.canCommit&&r.forecast.outcome==="arrived");assert.equal(row.departure,"March S.A. 1693");assert.equal(row.arrivalDate,"April S.A. 1693");
 assert.equal(row.elapsedDays,(row.arrivalTurn-w.state.turn)*30+row.arrivalDay);assert.ok(row.arrivalDay>0&&row.arrivalDay<=30);
 assert.match(r.summary,/arrives April S\.A\. 1693 on march day \d+, \d+ days in all/);assert.ok(r.forecast.uncertainties.length>=2);
 const {cur,last}=actual(w,r,mordor[0],r.forecast.paidMonths);assert.deepEqual([last.turn,last.day,last.hex],[row.arrivalTurn,row.arrivalDay,"133,14"]);
 assert.equal(cur.state.sites.length-w.state.sites.length,r.forecast.construction.length);assert.equal(E.serialize(w),before)});
t("arbitrary map hex: predicted and actual arrival agree",()=>{
 const r=P.previewObjective(w,{scope:"faction:Mordor",ids:[mordor[0]],target:"130,16",kind:"march"}),row=r.forecast.rows[0];assert.equal(r.forecast.outcome,"arrived");
 const {last}=actual(w,r,mordor[0],r.forecast.paidMonths);assert.deepEqual([last.turn,last.day,last.hex],[row.arrivalTurn,row.arrivalDay,"130,16"])});
t("Eastern Mordor: forecast refuses confirmation and the supply planner explains why (army would starve building its own relay)",()=>{
 const r=P.previewObjective(w,{scope:"faction:Mordor",ids:mordor,target:"133,14",kind:"march"});assert.ok(!r.canCommit&&r.forecast.outcome==="blocked");
 const west=r.forecast.supplyPlan.find(p=>p.from==="126,13"),east=r.forecast.supplyPlan.find(p=>p.from==="151,4");
 assert.ok(west.feasible&&west.relays.length===0);assert.ok(!east.feasible&&east.blockers.some(b=>/eating [\d,]+ rations a month, more than the 100,000/.test(b)));
 assert.match(r.summary,/What it would take \(Mordor from 126,13\)/);assert.match(r.summary,/No supplied line found for Mordor from 151,4/);assert.equal(E.serialize(w),before)});
t("Harad to Umbar on the P02E opening: passage named when denied; with Umbar's approved passage the planner finds a line on carried food while the automatic logistics still hold the army (known gap for P08)",()=>{
 let h=E.open("p02e-v1");const id="p02b-home-11-001";
 const denied=P.previewObjective(h,{scope:"army:"+id,ids:[id],target:"104,85",kind:"march"});assert.ok(!denied.canCommit);assert.equal(denied.forecast.supplyPlan[0].feasible,false);assert.match(denied.summary,/Passage needed from Native peoples of future Umbar/);
 h=E.order(h,{kind:"permission",actor:"Near Harad",owner:"Native peoples of future Umbar",transit:true,supply:true,evidence:"P07 lawful approved scenario (regression only)"});
 const r=P.previewObjective(h,{scope:"army:"+id,ids:[id],target:"104,85",kind:"march"}),plan=r.forecast.supplyPlan[0];
 assert.ok(plan.feasible&&plan.relays.length===0&&plan.departureMonth===0&&plan.arrivalMonth===2,"carried rations reach Umbar without relays");
 assert.ok(!r.canCommit&&r.forecast.outcome==="blocked",r.summary);assert.match(r.summary,/What it would take \(Near Harad from 103,71\): no new depots/);
 assert.ok(r.forecast.construction.length===1,"the legacy planner insists on a relay the line does not need")});
console.log(n+" P07 forecast checks passed");
