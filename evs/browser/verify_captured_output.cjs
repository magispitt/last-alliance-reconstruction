"use strict";
// Captured settlements feed their new owner a set share of normal output from the month after capture (Angus 2026-12-22).
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");const root={};
for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-opening.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js"])new Function("globalThis",fs.readFileSync(path.join(__dirname,n),"utf8"))(root);
const E=root.EVS,S=E.context().S,TOWN="home-07",HEX="81,11",FULL=628314,HALF=314157;
let n=0;const t=(name,f)=>{f();n++;console.log("PASS "+name)};
const rule=(w,permille=500)=>E.order(w,{kind:"captured-output",policy:"captured-output-2026-12-22",permille,evidence:"regression"});
const site=w=>w.state.sites.find(d=>d.id===TOWN),account=w=>w.state.military.accounts.find(a=>a.site===TOWN),army=(w,f)=>w.state.groups.find(g=>g.owner===f&&g.hex!==HEX);
// Everyone at the town leaves and one army of the captor stands there (test fixture, never saved).
const stand=(w,f)=>{const id=army(w,f).id,away=army(w,site(w).owner).hex;return [{...w,state:{...w.state,groups:w.state.groups.map(g=>g.id===id?{...g,hex:HEX}:g.hex===HEX?{...g,hex:away}:g)}},id]};
const take=(w,f)=>{const [x,group]=stand(w,f);return E.order(x,{kind:"capture-site",group,site:TOWN,evidence:"regression",reason:"regression"})};
const month=w=>E.order(w,{kind:"end-month",reason:"regression"}),made=(a,b)=>(account(b).capturedSP??0)-(account(a).capturedSP??0);
// The opening depot is full; it starts emptier here so that output has somewhere to go.
const full=E.open("p02f-v4"),GONE=900000,open={...full,state:{...full.state,food:{...full.state.food,initial:full.state.food.initial-GONE},sites:full.state.sites.map(d=>d.id===TOWN?{...d,stock:d.stock-GONE}:d)}},on=rule(open);

t("without the setting a captor gets nothing, and the state carries no trace of the rule",()=>{
 const w=take(open,"Mordor");assert.equal(site(w).production,0);assert.equal(made(w,month(month(w))),0);
 assert.ok(!JSON.stringify(month(w).state.military).includes("captured"))});
t("the captor keeps the stored food at once, and half output starts the month after capture",()=>{
 const stock=site(on).stock,w=take(on,"Mordor");assert.equal(site(w).stock,stock);assert.equal(site(w).production,HALF);
 assert.equal(S.issueForecast(w.state).get(TOWN)??0,0);const a=month(w);assert.equal(made(w,a),0);
 const due=S.issueForecast(a.state).get(TOWN);assert.equal(due,Math.min(HALF,site(a).capacity-site(a).stock));assert.ok(due>0);
 const b=month(a);assert.equal(made(a,b),due);assert.equal(b.state.food.produced-a.state.food.produced>=due,true)});
t("the first owner gets full output at once on retaking it, and its account skipped the months it was lost",()=>{
 const w=month(month(take(on,"Mordor"))),back=take(w,"Eregion");assert.equal(site(back).production,FULL);assert.equal(account(back).capturedTurn,undefined);
 assert.equal(account(back).suspendedSP,2*FULL);const c=month(back);assert.equal(account(c).issuedSP-account(back).issuedSP,FULL)});
t("an enemy army at the town stops its output",()=>{
 const w=month(take(on,"Mordor")),[x]=stand(w,"Eregion");assert.equal(S.issueForecast(x.state).get(TOWN)??0,0)});
t("it applies to any captor",()=>{const w=take(rule(E.order(open,{kind:"relation",a:"Rhûn",b:"Eregion",relation:"hostile",reason:"regression",evidence:"regression"})),"Rhûn");assert.equal(site(w).production,HALF)});
t("switching it on later covers settlements already taken, from the next month; retuning does not restart the wait",()=>{
 const w=rule(month(take(open,"Mordor")));assert.equal(site(w).production,HALF);assert.equal(S.issueForecast(w.state).get(TOWN)??0,0);
 const x=rule(month(w),250);assert.equal(site(x).production,Math.floor(FULL/4));assert.ok(S.issueForecast(x.state).get(TOWN)>0);assert.equal(site(rule(x,0)).production,0);S.validate(month(rule(x,0)).state)});
t("bad shares are refused",()=>{for(const p of [-1,1001,.5])assert.throws(()=>rule(open,p))});
t("a campaign with the setting saves and loads unchanged",()=>{const w=month(rule(full));assert.deepEqual(E.resume(E.save(w)).state,w.state)});
console.log(n+" captured-output checks passed");
