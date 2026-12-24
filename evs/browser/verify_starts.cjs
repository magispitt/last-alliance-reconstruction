"use strict";
// What belongs to a starting point (lb/starts.cjs): 1693 has it all, and a campaign of another year gets none of it.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");const root={};
for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-opening.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","map_model.js","strategic_orders.js","campaign_command.js","logistics.js","campaign_play.js","war_report.js","chronicle.js","ending.js"])new Function("globalThis",fs.readFileSync(path.join(__dirname,n),"utf8"))(root);
const E=root.EVS,X=root.EVSEnding,{of,STARTS}=E.module("./starts.cjs");let n=0;const t=(name,f)=>{f();n++;console.log("PASS "+name)};
const w=E.open("p02f-v8"),s=w.state,other=year=>({...s,genesis:{...s.genesis,calendarStart:{year,month:3,era:"S.A."}}});
t("a 1693 campaign and one without a calendar are of 1693; other years and ages are of none",()=>{
 assert.equal(of(s),STARTS[0]);assert.equal(of({genesis:{}}),STARTS[0]);assert.equal(of(other(3429)),null);assert.equal(of({genesis:{calendarStart:{year:1693,month:1,era:"T.A."}}}),null)});
t("every people and settlement a starting point names is in its opening",()=>{const {ending,gwathlo,anchors}=of(s);
 for(const f of [ending.enemy,...ending.elves,ending.gate,...ending.west,...gwathlo.flat()])assert.ok(s.factions.includes(f),f);for(const [id] of anchors)assert.ok(s.sites.some(d=>d.id===id),id)});
t("a war of another year is not told the endings of 1693",()=>{const late={...other(3429),turn:120};
 assert.equal(X.due({state:late}),null);assert.equal(X.title(late,"peace"),"How the war ended")});
// A war of its own on four hexes, added as data alone: its years, peoples and wording are invented for this check.
t("another war is its data: it opens, saves, loads and ends by its own words",()=>{
 root.EVSModules["evs_opening_check.cjs"]={opening:ledger=>E.context().S.create(ledger,{openingVersion:"check-v1",assumption:"Check of a second start; not a reconstruction",calendarStart:{year:2999,month:5,era:"S.A."},factions:["Lindon","Dorwinion","Mordor","Eregion"],roster:{baseline:"inactive",assumption:"Check",day:0},
  hexes:[[0,0,"Lindon"],[1,0,"Dorwinion"],[2,0,"Mordor"],[0,1,"Eregion"]].map(([q,r,owner])=>({id:q+","+r,q,r,owner,terrain:"open"})),sites:[["west","0,0","Lindon"],["east","2,0","Mordor"]].map(([id,hex,owner])=>({id,hex,owner,stock:10000,capacity:20000,production:1000,recruitCap:1000,fort:0})),relations:[{a:"Lindon",b:"Mordor",kind:"hostile"}]})};
 const before=E.module("./starts.cjs").offered().length;STARTS.push({year:2999,hidden:true,title:"A check",age:"Second Age",intro:"",openings:[{id:"check-v1",module:"evs_opening_check.cjs",label:"Check"}],anchors:[["west","Lindon"]]});
 const x=E.open("check-v1"),saved=E.save(x);assert.equal(of(x.state).title,"A check");assert.equal(JSON.parse(saved).opening,"check-v1");assert.equal(JSON.stringify(E.resume(saved)),JSON.stringify(x));
 assert.equal(root.EVSMapModel.yearOf(x.state),2999);assert.equal(X.due(x),null);assert.equal(of(s).title,"War of the Elves and Sauron");
 assert.equal(E.module("./starts.cjs").offered().length,before);assert.throws(()=>E.open("no-such-opening"),/Unknown opening/);STARTS.pop()});
t("a new people is one line: its side, whether it may submit, and its name on the map",()=>{
 const P=E.module("./peoples.cjs"),D=E.module("./diplomacy.cjs");P["Folk of the check"]={is:["Evil-leaning","Check","Check","Check","Check"],men:true};
 const w={peaceTerms:true,genesis:{relations:[]},events:[],relations:[{a:"Folk of the check",b:"Lindon",kind:"hostile"}]};assert.equal(D.camp("Folk of the check"),"evil");assert.equal(D.terms(w,"Folk of the check","Lindon"),"submission");assert.equal(D.terms(w,"Lindon","Folk of the check"),null);
 delete P["Folk of the check"];assert.equal(D.camp("Folk of the check"),"free");assert.equal(D.camp("toString"),"free");
 for(const [f,x] of Object.entries(P)){assert.ok(!x.is||x.is.length===5&&x.is.every(y=>y.trim()),f);assert.equal(root.EVSMapModel.realm(f),x.name??f)}});
console.log("PASS starting points: "+n+" checks");
