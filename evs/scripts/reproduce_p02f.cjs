"use strict";
// P02F focused reproduction using the committed browser bundles, no UI or mutation of input data.
// From evs: node scripts/reproduce_p02f.cjs [path-to-P02E-era-browser-folder]
// This validates known findings, not a declaration that the opening readiness gate passed.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const rootDir=path.resolve(__dirname,"..");
const names=["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","data-opening.js"];
function browser(dir){
 const r={};for(const n of names)new Function("globalThis",fs.readFileSync(path.join(dir,n),"utf8"))(r);return r.EVS;
}
const E=browser(path.join(rootDir,"browser")), {S,ledger,refs}=E.context(),P=E.module("./supply_schedule.cjs");
const w=E.open("p02e-v1"),opening=w.state,before=E.serialize(w),input=JSON.parse(fs.readFileSync(path.join(rootDir,"reference","p02e_genesis_input.json"),"utf8"));
const sum=(xs,f)=>xs.reduce((n,x)=>n+f(x),0);
assert(S.validate(opening));assert.equal(E.serialize(E.open("p02e-v1")),before);assert.equal(E.serialize(E.resume(before)),before);
assert.equal(opening.groups.length,142);assert.equal(opening.military.accounts.length,101);assert.equal(opening.food.initial,154473840);
assert.equal(sum(opening.sites,d=>d.stock),77238360);assert.equal(sum(opening.groups,g=>g.stock),77235480);
assert.equal(sum(opening.military.accounts,a=>a.monthlySP),171111636);
assert.equal(opening.rules.edgeFreight,100000);assert.equal(opening.rules.freightRange,12);
const co=new Map(opening.roster.cohorts.map(c=>[c.id,c])),active=opening.roster.lots.filter(l=>l.status==="ready");
for(const [domain,total] of Object.entries({personnel:1041952,creature:122677,hardware:1623}))assert.equal(sum(active.filter(l=>co.get(l.cohortId).domain===domain),l=>l.quantity),total);
assert(active.every(l=>!co.get(l.cohortId).conditional&&!(opening.genesis.releaseTurn[l.owner]>0)));
assert.deepEqual(opening.permissions,E.open("v81a").state.permissions);
for(const d of input.depots){const q=opening.sites.find(q=>q.id===d.id);for(const k of ["owner","hex","stock","capacity","production"])assert.equal(q[k],d[k],d.id+" "+k)}
for(const d of input.groups){const q=opening.groups.find(q=>q.id===d.id);for(const k of ["owner","hex","stock","capacity"])assert.equal(q[k],d[k],d.id+" "+k);assert.equal(S.demand(opening,q),d.dailySP)}
console.log("PASS opening, stock, issue, groups, assets, conditional/delayed/rights, determinism and browser round-trip");
const seen=new Set(),lines=[];
for(const g of opening.groups){
 if(seen.has(g.owner+g.hex))continue;seen.add(g.owner+g.hex);
 for(const d of opening.sites.filter(d=>d.owner===g.owner&&d.hex!==g.hex)){
  const q={actor:g.owner,from:g.hex,to:d.hex,groups:[g.id]},a=P.plan(opening,q),b=P.plan(opening,{...q,buildDays:0});
  lines.push({owner:g.owner,group:g.id,site:d.id,timed:!!a.best,instant:!!b.best,blockers:a.blockers.map(x=>x.kind),problems:[...new Set(a.lines.flatMap(l=>l.problems.map(x=>x.kind)))]});
 }
}
assert.equal(lines.length,162);assert.equal(lines.filter(l=>l.timed).length,119);assert.equal(lines.filter(l=>l.instant).length,139);
assert.equal(lines.filter(l=>!l.timed&&l.blockers.includes("passage")).length,20);
assert.equal(lines.filter(l=>!l.timed&&l.problems.includes("self-build-starves")).length,23);
assert.equal(E.serialize(w),before);
console.log("PASS reproduced known coverage screen: 119/162 timed, 139/162 instant, 20 passage, 23 self-build-starves");
let s=opening;const monthly=[];
for(let i=1;i<=6;i++){
 s=S.apply(s,ledger,refs,{id:"p02f-idle-"+i,turn:s.turn,kind:"end-month",reason:"P02F stationary no-freight diagnostic"});
 assert(S.validate(s));assert.equal(sum(s.military.accounts,a=>a.purchaseSP),1690560);
 assert.equal(s.food.initial+s.food.produced-s.food.consumed-s.food.discarded,sum(s.sites,d=>d.stock)+sum(s.groups,g=>g.stock));
 const bad=s.groups.filter(g=>g.lastSupply.deficit);
 monthly.push({month:i,groups:bad.length,deficitSP:sum(bad,g=>g.lastSupply.deficit)+sum(s.sites,d=>d.lastSupply.deficit),owners:[...new Set(bad.map(g=>g.owner))]});
}
assert.deepEqual(monthly.map(m=>m.deficitSP),[0,0,0,0,674420,4492984]);assert.deepEqual(S.replay(ledger,refs,s),s);
console.log("PASS reproduced known idle shortage (readiness FAIL), conservation and replay",JSON.stringify(monthly));
if(process.argv[2]){
 const old=browser(path.resolve(process.argv[2])),a=old.open("v81a"),b=E.open("v81a"),saved=old.serialize(old.order(a,{kind:"end-month",reason:"Legacy test"}));
 assert.equal(E.serialize(b),old.serialize(a));assert.equal(E.serialize(E.resume(saved)),saved);
 assert.deepEqual(E.order(b,{kind:"end-month",reason:"Legacy test"}).state,JSON.parse(saved).state);
 console.log("PASS exact older v81a genesis and save replay, fresh state equal (new recon workspace metadata allowed)");
}
console.log("P02F readiness GATE FAILED: finite POI and actual idle supply blockers persist; do not start P03.");
