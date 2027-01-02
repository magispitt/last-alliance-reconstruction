"use strict";
// A town freed from the enemy goes back by itself to the ally who held it when the war began (Angus 2026-12-23).
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");const root={};
for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-opening.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js","strategic_orders.js","campaign_command.js","logistics.js","campaign_play.js","suggest.js","report_text.js","war_report.js","chronicle.js"])new Function("globalThis",fs.readFileSync(path.join(__dirname,n),"utf8"))(root);
const E=root.EVS,S=E.context().S,W=root.EVSWars;let n=0;const t=(name,f)=>{f();n++;console.log("PASS "+name)};
const open=E.open("p02f-v5"),town=open.state.sites.find(d=>d.owner==="Eregion"&&!d.fort&&d.production>0),at=w=>w.state.sites.find(d=>d.id===town.id),hex=w=>w.state.hexes.find(h=>h.id===town.hex).owner;
// Everyone at the town leaves and one army stands there (test fixture, never saved).
const stand=(w,f)=>{const id=w.state.groups.find(g=>g.owner===f&&g.hex!==town.hex).id,away=w.state.groups.find(g=>g.owner===at(w).owner&&g.hex!==town.hex).hex;return [{...w,state:{...w.state,groups:w.state.groups.map(g=>g.id===id?{...g,hex:town.hex}:g.hex===town.hex?{...g,hex:away}:g)}},id]};
const take=(w,f,more={})=>{const [x,group]=stand(w,f);return E.order(x,{kind:"capture-site",group,site:town.id,evidence:"regression",reason:"regression",...more})};
const lost=take(open,"Mordor");
t("an ally who frees it hands it straight back, with its full output and its land",()=>{
 assert.equal(at(lost).owner,"Mordor");const w=take(lost,"Lindon");assert.equal(at(w).owner,"Eregion");assert.equal(hex(w),"Eregion");assert.equal(at(w).production,town.production);assert.equal(w.state.events.at(-1).returnTo,"Eregion");
 // The liberators can stay and are fed there.
 const id=w.state.events.at(-1).group,next=E.order(w,{kind:"end-month",reason:"regression"});assert.equal(next.state.groups.find(g=>g.id===id).lastSupply.deficit,0)});
t("whoever takes an enemy town that was never an ally's keeps it, and so does the first owner",()=>{
 assert.equal(lost.state.events.at(-1).returnTo,undefined);const w=take(lost,"Eregion");assert.equal(at(w).owner,"Eregion");assert.equal(w.state.events.at(-1).returnTo,undefined)});
t("someone at war with the holder but not allied to the first owner keeps it",()=>{
 const w=take(E.order(lost,{kind:"relation",a:"Lindon",b:"Eregion",relation:"neutral",reason:"regression",evidence:"regression"}),"Lindon");assert.equal(at(w).owner,"Lindon")});
t("it goes to nobody else",()=>{assert.throws(()=>take(lost,"Lindon",{returnTo:"Khazad-dûm"}),/goes back only/);assert.throws(()=>take(open,"Mordor",{returnTo:"Eregion"}),/goes back only/)});
t("a campaign from before this rule replays as it was",()=>{
 const [x,group]=stand(lost,"Lindon"),old=S.apply(x.state,E.context().ledger,E.context().refs,{id:"order-9999",turn:x.state.turn,kind:"capture-site",group,site:town.id,evidence:"regression",reason:"regression"});assert.equal(old.sites.find(d=>d.id===town.id).owner,"Lindon")});
t("the month's report, the war report and the chronicle say who has it now",()=>{
 const w=take(lost,"Lindon"),model=root.EVSMapModel.make(w,S);assert.match(root.EVSReport.run(lost,{next:w,months:0,event:{kind:"limit",text:""},monthly:[]},model),/freed .*It goes back to Eregion, who held it when the war began/);
 const c=W.captures(w.state).at(-1);assert.deepEqual([c.by,c.from,c.holder],["Lindon","Mordor","Eregion"]);const says=root.EVSChronicle.tell(w.state,{realm:x=>x,place:x=>x,date:x=>String(x)}).months.map(m=>m.text).join(" ");assert.match(says,/Lindon freed .* from Mordor and gave it back to Eregion/);assert.match(W.eventText({kind:"capture",...c},{realm:x=>x,place:x=>x,date:x=>String(x)}),/freed .* gave it back to Eregion/)});
console.log(n+" freed-town checks passed");
