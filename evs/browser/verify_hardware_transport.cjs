"use strict";
// Formations carrying hardware (siege engines, chariots) need a stated means of transport before the
// automatic planner moves them; the statement is stored on the order and copied to every march event.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const root={};
for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","data-opening.js","map_model.js","strategic_orders.js","campaign_command.js","logistics.js","campaign_play.js"])new Function("globalThis",fs.readFileSync(path.join(__dirname,n),"utf8"))(root);
const E=root.EVS,C=root.EVSCommand,P=root.EVSPlay;let n=0;const t=(name,f)=>{f();n++;console.log("PASS "+name)};
const w=E.open("p02f-v2"),id="p02b-home-00-001",args={scope:"faction:Blue Mountains Dwarves",ids:[id],target:"25,8",kind:"march"};
const hardware=w.state.roster.lots.filter(l=>l.place==="group:"+id&&l.status==="ready"&&w.state.roster.cohorts.find(c=>c.id===l.cohortId).domain==="hardware");
t("the Blue Mountains field army carries hardware",()=>assert.ok(hardware.length>0));
t("without a transport statement the forecast holds and names the reason",()=>{const r=P.previewObjective(w,args);assert.equal(r.canCommit,false);assert.match(r.summary,/Hardware transport needs explicit evidence/)});
t("with a statement the march forecasts, the order keeps it and each march event carries it",()=>{
 const ev="Engines broken down and carried by the army's own crews",r=P.previewObjective(w,{...args,transportEvidence:ev});assert.equal(r.canCommit,true,r.summary);
 const o=C.data(r.next).operations.at(-1);assert.equal(o.transportEvidence,ev);
 const run=P.run(r.next,{maxMonths:2}),ms=run.next.state.events.filter(e=>e.kind==="march"&&e.group===id);assert.ok(ms.length>0);assert.ok(ms.every(e=>e.transportEvidence===ev))});
t("a blank or overlong statement is not stored",()=>{const a=C.add(w,{name:"x",kind:"reinforce",ids:[id],target:{type:"hex",id:"25,8"},radius:0,finiteMarch:true,transportEvidence:"  "});assert.ok(!("transportEvidence" in C.data(a).operations.at(-1)));
 const b=C.add(w,{name:"y",kind:"reinforce",ids:[id],target:{type:"hex",id:"25,8"},radius:0,finiteMarch:true,transportEvidence:"x".repeat(201)});assert.ok(!("transportEvidence" in C.data(b).operations.at(-1)))});
console.log(n+" hardware transport checks passed");
