"use strict";
// Prisoners return at the month's end once their people are at peace with whoever holds them.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");const root={};
for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","data-opening.js","map_model.js","strategic_orders.js","report_text.js","campaign_command.js","logistics.js","campaign_play.js","war_report.js"])new Function("globalThis",fs.readFileSync(path.join(__dirname,n),"utf8"))(root);
const E=root.EVS,P=root.EVSPlay;let n=0;const t=(name,f)=>{f();n++;console.log("PASS "+name)};
const month=w=>{const r=P.advance(w,{allowShort:true});assert.ok(r.advanced,r.stopReason);return r.next};
const relation=(w,a,b,kind)=>E.order(w,{kind:"relation",a,b,relation:kind,evidence:"test"}),peace=w=>relation(w,"Mordor","Eregion","neutral");
const base=E.open("p02f-v4"),people=new Set(base.state.roster.cohorts.filter(c=>c.domain==="personnel").map(c=>c.id)),keeper=base.state.groups.find(g=>g.owner==="Mordor"),A=E.context().S;
const lost=base.state.roster.lots.filter(l=>l.owner==="Eregion"&&l.status==="ready"&&l.place?.startsWith("group:")&&people.has(l.cohortId)&&l.quantity>=50).slice(0,2);assert.equal(lost.length,2);
// Fixture: two bodies of Eregion's soldiers are held in a Mordor camp. How they were taken does not matter here.
const hold=(w,custodian="Mordor",extra={})=>{const s=structuredClone(w.state);for(const x of lost)Object.assign(s.roster.lots.find(l=>l.id===x.id),{status:"captured",custodian,place:"group:"+keeper.id,...extra});return {...w,state:s}};
const captives=w=>w.state.roster.lots.filter(l=>l.owner==="Eregion"&&l.status==="captured"),total=w=>w.state.roster.lots.filter(l=>l.owner==="Eregion").reduce((a,l)=>a+l.quantity,0),held=hold(base),back=lost.reduce((a,l)=>a+l.quantity,0);
let home;
t("prisoners stay while the war goes on",()=>assert.equal(captives(month(held)).length,2));
t("peace brings them home, scattered, among their own",()=>{const w=peace(held);assert.equal(captives(w).length,2,"not before the month ends");home=month(w);assert.equal(captives(home).length,0);assert.equal(total(home),total(held));
 const e=home.state.events.find(e=>e.kind==="repatriate");assert.equal(e.moves.reduce((a,m)=>a+m.quantity,0),back);
 for(const m of e.moves){const at=m.place.startsWith("group:")?home.state.groups.find(g=>"group:"+g.id===m.place):home.state.sites.find(d=>"site:"+d.id===m.place);assert.equal(at.owner,"Eregion");
  const near=Math.min(...home.state.sites.filter(d=>d.owner==="Eregion").map(d=>root.EVSCommand.distance(d.hex,keeper.hex)));assert.equal(root.EVSCommand.distance(at.hex,keeper.hex),near,"the nearest settlement")}});
t("they are fit to fight after a full month",()=>{const e=home.state.events.find(e=>e.kind==="repatriate"),count=w=>[...new Set(e.moves.map(m=>m.place))].reduce((a,p)=>a+P.recovering(w,p).regrouping,0);assert.equal(count(home),back);assert.equal(count(month(home)),0)});
t("the report has one line for it",()=>assert.deepEqual(root.EVSReport.changes(peace(held),home).filter(x=>/prisoner/.test(x)),[back.toLocaleString("en-CA")+" prisoners have come home to Eregion after the peace."]));
t("the engine refuses prisoners of a war still on, part of a body, and another realm's land",()=>{
 const l=captives(held)[0],site=o=>"site:"+held.state.sites.find(d=>d.owner===o).id,go=(w,m)=>E.order(w,{kind:"repatriate",evidence:"test",moves:[{lotId:l.id,quantity:l.quantity,place:site("Eregion"),...m}]});
 assert.throws(()=>go(held,{}),/at peace/);assert.throws(()=>go(peace(held),{quantity:1}),/at peace/);assert.throws(()=>go(peace(held),{place:site("Mordor")}),/secure place/);assert.ok(go(peace(held),{}))});
t("with nobody recorded as keeper, they wait for every realm that fought them",()=>{
 const id="battle-x",s=hold(base,"unknown",{battleId:id}).state,l=s.roster.lots.find(l=>l.id===lost[0].id);assert.deepEqual(A.captors({...s,roster:{...s.roster,battles:[{id,sides:[["Eregion","Lindon"],["Mordor","Rhûn"]]}]}},l),["Mordor","Rhûn"]);assert.deepEqual(A.captors(s,l),[])});
t("a realm without a settlement gets them back at its army; without either they wait",()=>{
 const strip=(w,armies)=>{const s=structuredClone(w.state);for(const d of s.sites)if(d.owner==="Eregion")d.owner="Lindon";if(armies)s.groups=s.groups.filter(g=>g.owner!=="Eregion");return {...w,state:s}};
 const w=strip(peace(held),false),moves=P.homecoming(w);assert.equal(moves.length,2);assert.ok(moves.every(m=>m.place.startsWith("group:")));
 const bare=strip(peace(held),true);assert.deepEqual(P.homecoming(bare),[])});
console.log("PASS prisoners: "+n+" checks");
