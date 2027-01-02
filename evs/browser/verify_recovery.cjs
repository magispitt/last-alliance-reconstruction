"use strict";
// Scattered and wounded troops return by themselves, on the real opening: timing, food, custody and the manual setting.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const root={};
for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","data-opening.js","map_model.js","strategic_orders.js","report_text.js","campaign_command.js","logistics.js","campaign_play.js"])new Function("globalThis",fs.readFileSync(path.join(__dirname,n),"utf8"))(root);
const E=root.EVS,P=root.EVSPlay,L=root.EVSLogistics;
let n=0;const t=(name,f)=>{f();n++;console.log("PASS "+name)};
const month=w=>{const r=P.advance(w,{allowShort:true});assert.ok(r.advanced,r.stopReason);return r.next};
const start=E.open(),ready=start.state.roster.lots.filter(l=>l.status==="ready"&&l.place?.startsWith("group:")&&l.quantity>=100&&start.state.roster.cohorts.find(c=>c.id===l.cohortId).domain==="personnel");
const fedNext=month(start),fed=l=>fedNext.state.groups.find(g=>"group:"+g.id===l.place).lastSupply.deficit===0,lot=ready.find(fed);assert.ok(lot,"an army that eats in its first month");
const fall=(w,l,moves)=>E.order(w,{kind:"disposition",evidence:"test losses",reason:"test",moves:moves.map(([to,quantity])=>({lotId:l.id,quantity,to}))});
const hurt=fall(start,lot,[["regrouping",40],["wounded",30]]),count=w=>P.recovering(w,lot.place),both=(a,b)=>({wounded:b,regrouping:a});

let one,two,three;
t("the month of the loss does not count",()=>{assert.deepEqual(count(hurt),both(40,30));one=month(hurt);assert.deepEqual(count(one),both(40,30))});
t("scattered troops are ready after one full month, wounded after two",()=>{two=month(one);assert.deepEqual(count(two),both(30,0));three=month(two);assert.deepEqual(count(three),both(0,0))});
t("nobody is created or lost, and no plan is left pending",()=>{
 const total=w=>w.state.roster.lots.filter(l=>l.cohortId===lot.cohortId).reduce((a,l)=>a+l.quantity,0);assert.equal(total(three),total(start));
 for(const w of [one,two,three])assert.ok(!w.state.roster.plans.some(p=>p.status==="pending"))});
t("the report says who is back",()=>assert.match(root.EVSReport.changes(one,two).join("\n"),/40 scattered or wounded soldiers are fit to fight again in /));
t("a saved campaign replays to the same state",()=>assert.deepEqual(E.resume(E.save(three)).state,three.state));
t("an army without food does not recover",()=>{
 // Every store in the campaign is emptied, with the food ledger kept in balance.
 const bare=structuredClone(one),s=bare.state;for(const x of [...s.groups,...s.sites]){s.food.discarded+=x.stock;x.stock=0}for(const d of s.sites)d.production=0;
 const w=month(bare),g=w.state.groups.find(g=>"group:"+g.id===lot.place);assert.ok(g.lastSupply.deficit>0,"the army went hungry");assert.ok(count(w).regrouping>=40&&count(w).wounded===30)});
t("recovery by hand only leaves them until ordered",()=>{
 const w=month(month(L.configure(hurt,{recovery:{auto:false,scattered:1,wounded:2}})));assert.deepEqual(count(w),both(40,30))});
t("longer times are kept, and impossible ones refused",()=>{
 const w=month(month(L.configure(hurt,{recovery:{auto:true,scattered:2,wounded:4}})));assert.deepEqual(count(w),both(40,30));assert.deepEqual(count(month(w)),both(30,0),"after three months the scattered are ready and the wounded are back on their feet");
 assert.throws(()=>L.configure(hurt,{recovery:{auto:true,scattered:2,wounded:2}}),/longer for the wounded/)});
t("a plan already made by hand is left alone",()=>{
 const l=one.state.roster.lots.find(l=>l.place===lot.place&&l.status==="regrouping"),w=month(E.order(one,{kind:"schedule",reason:"by hand",plans:[{id:"mine",lotId:l.id,quantity:15,to:"ready",due:one.state.day+90,evidence:"test"}]}));
 assert.deepEqual(count(w),both(15+30,0));assert.equal(w.state.roster.plans.find(p=>p.id==="mine").status,"pending")});
console.log("PASS recovery: "+n+" checks");
