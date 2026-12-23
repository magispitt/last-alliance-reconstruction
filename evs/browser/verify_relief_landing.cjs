"use strict";
// The Númenórean relief lands by itself in March 1700: two armies, 60 days of food each, nobody lost on the way.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");const root={};
for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-opening.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js","strategic_orders.js","campaign_command.js","logistics.js","campaign_play.js","suggest.js","report_text.js"])new Function("globalThis",fs.readFileSync(path.join(__dirname,n),"utf8"))(root);
const E=root.EVS,P=root.EVSPlay,G=root.EVSSuggest,S=E.context().S,RELIEF="Númenórean relief (1700)";
let n=0;const t=(name,f)=>{f();n++;console.log("PASS "+name)};
const month=w=>E.order(w,{kind:"end-month",reason:"relief regression"}),sum=(a,f)=>a.reduce((n,x)=>n+f(x),0);
let eve=E.open("p02f-v4");while(eve.state.turn<83)eve=month(eve);
const people=s=>sum(s.roster.lots.filter(l=>l.owner===RELIEF&&s.roster.cohorts.find(c=>c.id===l.cohortId).domain==="personnel"),l=>l.quantity),armies=w=>w.state.groups.filter(g=>g.owner===RELIEF);
const next=w=>P.run(w,{maxMonths:3,idleMonth:true,allowShort:true});
const landed=next(eve);
t("Continue stops in March 1700 with both armies ashore, fed for 60 days, everyone accounted for",()=>{
 const w=landed.next,s=w.state;assert.equal(landed.event.kind,"landing");assert.equal(s.turn,84);assert.deepEqual([S.calendar(s).year,S.calendar(s).month],[1700,3]);
 assert.deepEqual(armies(w).map(g=>g.hex).sort(),s.sites.filter(d=>d.id.startsWith("relief-")).map(d=>d.hex).sort());
 for(const g of armies(w))assert.equal(g.stock,S.demand(s,g)*60);assert.equal(people(s),people(eve.state));
 assert.ok(!s.roster.lots.some(l=>l.owner===RELIEF&&l.status==="inactive"&&l.place));assert.equal(s.food.landed,sum(armies(w),g=>g.stock));
 const text=root.EVSReport.run(eve,landed,root.EVSMapModel.make(eve,S));assert.match(text,/landed at .* soldiers and food for 60 days/);
 assert.equal(E.resume(E.save(w)).state.turn,84)});
t("it lands once, and its orders can be suggested",()=>{
 const again=next(landed.next);assert.notEqual(again.event.kind,"landing");assert.equal(armies(again.next).length,2);assert.ok(G.offered(landed.next).includes(RELIEF)&&!G.handed(landed.next).includes(RELIEF));
 const all=next(G.hand(eve,G.offered(eve),true)).next;assert.ok(G.handed(all).includes(RELIEF),"it joins when every faction gives its own orders")});
// Mordor holds a landing place: its army stands there.
const taken=(w,ids)=>{const foes=w.state.groups.filter(g=>g.owner==="Mordor");return {...w,state:{...w.state,groups:w.state.groups.map(g=>{const i=foes.indexOf(g);return i>=0&&i<ids.length?{...g,hex:w.state.sites.find(d=>d.id===ids[i]).hex}:g})}}};
const late=(()=>{let w=eve;w=month(w);return w})(),clear=w=>S.landings(w.state);
t("a fleet whose landing place the enemy holds lands at the other; with neither free it waits",()=>{
 const south=late.state.sites.find(d=>d.id==="relief-south").hex,one=clear(taken(late,["relief-north"]));assert.deepEqual(one.ready.map(x=>x.at),["relief-south","relief-south"]);
 const none=clear(taken(late,["relief-north","relief-south"]));assert.equal(none.ready.length,0);assert.equal(none.held.length,2);
 const w=E.order(taken(late,["relief-north"]),{kind:"landing",owner:RELIEF,landings:one.ready.map(x=>({from:x.from,at:x.at,group:x.from+"-army"})),evidence:"relief regression",reason:"relief regression"});assert.deepEqual(armies(w).map(g=>g.hex),[south,south])});
t("it cannot land early, and a campaign saved after the date lands on the next Continue",()=>{
 assert.equal(clear(eve).ready.length,0);assert.throws(()=>E.order(eve,{kind:"landing",owner:RELIEF,landings:[{from:"relief-north",at:"relief-north",group:"early"}],evidence:"x",reason:"x"}),/released/);
 const r=next(late);assert.equal(r.event.kind,"landing");assert.equal(r.months,0);assert.equal(armies(r.next).length,2)});
console.log(n+" relief checks passed");
