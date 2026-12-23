"use strict";
// A fleeing army fights one pursuit battle a month at most: only a faster army catches it again in the month it fell
// back, and every army on the same side that can catch it that month fights in the one battle.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");const root={};
for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-opening.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js","strategic_orders.js","campaign_command.js","logistics.js","campaign_play.js","suggest.js"])new Function("globalThis",fs.readFileSync(path.join(__dirname,n),"utf8"))(root);
const E=root.EVS,C=root.EVSCommand,L=root.EVSLogistics;
let n=0;const t=(name,f)=>{f();n++;console.log("PASS "+name)};
const why="pursuit regression",LAND="Native Men of the Southern Westlands";
const foot="p02b-home-27-003",riders="p02b-home-17-001",others="p02b-home-17-002",foe="p02b-home-20-001",foeRiders="p02b-home-11-006";
const peace=E.order(L.configure(E.open("p02f-v4"),{enabled:true,build:true}),{kind:"supply-trains",policy:"supply-trains-2026-12-20",rangeKm:100,lossPermillePer100km:100,haulage:true,enemyLand:true,evidence:why,reason:why});
const order=(w,e)=>E.order(w,{...e,reason:why});
const base=["Khand","Near Harad"].reduce((w,a)=>order(w,{kind:"relation",a,b:"Lindon",relation:"hostile",evidence:why}),peace);
const place=at=>["Mordor","Khand","Lindon","Near Harad"].reduce((w,actor)=>order(w,{kind:"permission",actor,owner:LAND,transit:true,supply:false,evidence:why}),{...base,state:{...base.state,groups:base.state.groups.map(g=>at[g.id]?{...g,hex:at[g.id]}:g)}});
const hunt=(w,ids,target=foe,name="Chase "+ids[0])=>C.add(w,{name,kind:"attack",ids,target:{type:"group",id:target},radius:0,autoLoad:true,anywhere:true,transportEvidence:why});
const run=w=>L.run(w,{budget:60,stopOnContact:true}),flee=(r,to,id=foe)=>order(r.next,{kind:"retreat",group:id,to}),there=r=>r.contact?.groups.filter(id=>id!==foe).sort()??[];
t("two peoples hunting one army from different distances fight it together",()=>{
 const r=run(hunt(hunt(place({[foe]:"126,31",[foot]:"126,30",[riders]:"126,28"}),[foot]),[riders]));
 assert.equal(r.contact?.hex,"126,31",r.issues.join("; "));assert.deepEqual(there(r),[riders,foot].sort(),r.issues.join("; "))});
t("after it falls back only the faster army catches it again, and only once",()=>{
 const first=run(hunt(hunt(place({[foe]:"126,31",[foot]:"126,30",[riders]:"126,30"}),[foot]),[riders]));assert.deepEqual(there(first),[riders,foot].sort());
 const second=run(flee(first,"126,32"));assert.equal(second.contact?.hex,"126,32",second.issues.join("; "));assert.deepEqual(there(second),[riders]);assert.match(second.issues.join("; "),/only a faster army/);
 const third=run(flee(second,"126,33"));assert.ok(!third.contact);assert.match(third.issues.join("; "),/caught once already/)});
t("every faster army fights in the one pursuit battle",()=>{
 const first=run(hunt(hunt(place({[foe]:"126,31",[riders]:"126,30",[others]:"126,29"}),[riders]),[others]));assert.deepEqual(there(first),[riders,others].sort());
 const second=run(flee(first,"126,32"));assert.deepEqual(there(second),[riders,others].sort(),second.issues.join("; "))});
t("next month anyone may catch it, but that is then its pursuit battle",()=>{
 const first=run(hunt(hunt(place({[foe]:"126,31",[foot]:"126,30",[riders]:"126,30"}),[foot]),[riders]));
 const later=run(order(flee(first,"126,32"),{kind:"end-month"}));assert.deepEqual(there(later),[riders,foot].sort(),later.issues.join("; "));
 const again=run(flee(later,"126,33"));assert.ok(!again.contact);assert.match(again.issues.join("; "),/caught once already/)});
t("riders do not run down other riders",()=>{
 const elves="p02b-home-20-004",w=place({[foeRiders]:"126,31",[elves]:"126,30",[foe]:"126,30"});const r=run(hunt(w,[elves],foeRiders));assert.equal(r.contact?.hex,"126,31",r.issues.join("; "));
 const gone=run(flee(r,"126,32",foeRiders));assert.ok(!gone.contact);assert.match(gone.issues.join("; "),/only a faster army/)});
console.log(n+" pursuit checks passed");
