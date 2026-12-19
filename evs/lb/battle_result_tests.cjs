"use strict";
const assert=require("node:assert/strict"),R=require("./battle_result.cjs");
const manifest={components:[{id:"a",side:0,domain:"personnel"},{id:"b",side:0,domain:"personnel"},{id:"h",side:0,domain:"creature"},{id:"x",side:1,domain:"personnel"},{id:"k",side:1,domain:"hardware"}]};
const roster={lines:[{id:"L1",side:0,members:[{componentId:"a",quantity:60},{componentId:"h",quantity:10}]},{id:"L2",side:0,members:[{componentId:"b",quantity:40}]},{id:"L3",side:1,members:[{componentId:"x",quantity:100},{componentId:"k",quantity:2}]}],residuals:[{componentId:"b",quantity:5}]};
let n=0;const t=(name,f)=>{f();n++;console.log("PASS "+name)};
t("totals per side and domain",()=>assert.deepEqual(R.totals(manifest,roster),[{personnel:105,creature:10},{personnel:100,hardware:2}]));
t("largest remainder never exceeds a capacity and sums exactly",()=>{const s=R.allocate(10,[{cap:1,key:"a"},{cap:100,key:"b"},{cap:3,key:"c"}]);assert.equal(s.reduce((a,b)=>a+b),10);assert.ok(s[0]<=1&&s[2]<=3)});
t("referee totals become explicit per-component reports; survivors take the chosen status",()=>{
 const q=R.quick(manifest,roster,{sides:[{dead:21,wounded:10,creaturesDead:3},{dead:5,captured:7,hardwareDestroyed:1}],survivors:["ready","regrouping"]});
 const all=[...q.reports,...q.residualReports],by=(side,st)=>all.filter(r=>manifest.components.find(c=>c.id===r.componentId).side===side).reduce((a,r)=>a+(r.counts[st]??0),0);
 assert.equal(by(0,"dead"),24);assert.equal(by(0,"wounded"),10);assert.equal(by(1,"dead"),5);assert.equal(by(1,"captured"),7);assert.equal(by(1,"destroyed"),1);
 assert.equal(by(0,"ready"),105+10-21-10-3);assert.equal(by(1,"regrouping"),100-12);assert.equal(by(1,"ready"),1,"hardware cannot regroup; survivors ready");
 assert.equal(q.residualReports.length,1);assert.ok(all.every(r=>r.evidence.startsWith("Quick tabletop result")))});
t("bad input is rejected: more losses than engaged, fractions, missing domain",()=>{
 assert.throws(()=>R.quick(manifest,roster,{sides:[{dead:200},{}]}),/more losses/);assert.throws(()=>R.quick(manifest,roster,{sides:[{dead:1.5},{}]}),/whole numbers/);
 assert.throws(()=>R.quick(manifest,roster,{sides:[{hardwareDestroyed:1},{}]}),/no engaged hardware/)});
t("unassessed survivors are left out, not lost",()=>{const q=R.quick(manifest,roster,{sides:[{dead:1},{}],survivors:["unassessed","unassessed"]});assert.equal(q.reports.length+q.residualReports.length,1)});
console.log(n+" battle_result tests passed");
