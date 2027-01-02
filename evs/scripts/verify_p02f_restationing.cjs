"use strict";
// From evs: node scripts/verify_p02f_restationing.cjs [--save /path/to/new-opening.json]
// New opening is importable through the existing replay/resume path; UI selector unchanged.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const B=require("./build_p02f_restationing.cjs"),O=require("../lb/evs_opening_p02f.cjs");
const E=B.browser(),{C,S,ledger,refs}=E.context(),P=E.module("./supply_schedule.cjs");
const old=E.open("p02e-v1"),legacy=E.open("v81a"),before=E.serialize(old),legacyBefore=E.serialize(legacy);
const manifest=JSON.parse(B.source("p02f_restationing.json")),input=JSON.parse(B.source("p02e_genesis_input.json"));
assert.deepEqual(B.build(),manifest);
const fresh=C.create(O.opening(ledger,refs,B.source)),opening=fresh.state,bytes=E.serialize(fresh),sum=(a,f)=>a.reduce((n,x)=>n+f(x),0);
assert.equal(opening.genesis.openingVersion,"p02f-v1");assert(S.validate(opening));
assert.equal(E.serialize(E.resume(bytes)),bytes);assert.equal(E.serialize(C.create(O.opening(ledger,refs,B.source))),bytes);
assert.deepEqual(opening.roster,old.state.roster);assert.deepEqual(opening.permissions,old.state.permissions);assert.deepEqual(opening.rules,old.state.rules);assert.deepEqual(opening.relations,old.state.relations);assert.deepEqual(opening.hexes,old.state.hexes);assert.deepEqual(opening.roads,old.state.roads);assert.deepEqual(opening.blocked,old.state.blocked);
assert.deepEqual(opening.groups.map(({hex,...g})=>g),old.state.groups.map(({hex,...g})=>g));
assert.deepEqual(opening.sites.map(({stock,...d})=>d),old.state.sites.map(({stock,...d})=>d));
assert.deepEqual(opening.military,old.state.military);assert.deepEqual(opening.food,old.state.food);
assert.equal(opening.food.initial,154473840);assert.equal(opening.groups.length,142);assert.equal(opening.military.accounts.length,101);
assert.equal(sum(opening.sites,d=>d.stock),77238360);assert.equal(sum(opening.groups,g=>g.stock),77235480);
assert.equal(sum(opening.military.accounts,a=>a.monthlySP),171111636);
const sites=new Map(opening.sites.map(s=>[s.id,s])),approved=B.read("p02d_opening_approved_v2.json.gz");
for(const d of manifest.balances){const actual=sites.get(d.site);assert.equal(actual.stock,60*d.afterDemandSP/30);assert.equal(actual.capacity,d.capacitySP);assert.equal(actual.production,d.issueSP);assert.equal(sum(opening.groups.filter(g=>g.hex===d.hex&&g.owner===d.owner),g=>S.demand(opening,g)*30)+approved.depots.find(x=>x.site===d.site).serviceMonthlySP,d.afterDemandSP)}
assert.equal(E.serialize(E.open("p02e-v1")),before);assert.equal(E.serialize(E.open("v81a")),legacyBefore);assert.equal(E.serialize(E.resume(before)),before);assert.equal(E.serialize(E.resume(legacyBefore)),legacyBefore);
for(const w of [old,legacy]){const saved=E.serialize(E.order(w,{kind:"end-month",reason:"P02F compatibility check"}));assert.equal(E.serialize(E.resume(saved)),saved)}
console.log("PASS new immutable opening variant; exact lots, capacity, issue, rights, total stocks, old genesis and journal resume");
const saveIndex=process.argv.indexOf("--save");if(saveIndex!==-1){assert(process.argv[saveIndex+1]);fs.writeFileSync(path.resolve(process.argv[saveIndex+1]),bytes+"\n");console.log("Saved importable p02f-v1 workspace")}
let s=opening;const idle=[];
for(let i=1;i<=6;i++){
 s=S.apply(s,ledger,refs,{id:"p02f-restation-idle-"+i,turn:s.turn,kind:"end-month",reason:"P02F stationary no-freight diagnosis"});
 assert(S.validate(s));assert.equal(sum(s.military.accounts,a=>a.purchaseSP),1690560);
 assert.equal(s.food.initial+s.food.produced-s.food.consumed-s.food.discarded,sum(s.sites,d=>d.stock)+sum(s.groups,g=>g.stock));
 const bad=s.groups.filter(g=>g.lastSupply.deficit);
 idle.push({month:i,groups:bad.length,deficitSP:sum(bad,g=>g.lastSupply.deficit)+sum(s.sites,d=>d.lastSupply.deficit),owners:[...new Set(bad.map(g=>g.owner))].join(";")});
}
assert.deepEqual(S.replay(ledger,refs,s),s);console.log("PASS six actual monthly conservation and exact replay",JSON.stringify(idle));
function pairs(state){const seen=new Set(),out=[];for(const g of state.groups){if(seen.has(g.owner+g.hex))continue;seen.add(g.owner+g.hex);for(const d of state.sites.filter(d=>d.owner===g.owner&&d.hex!==g.hex))out.push({owner:g.owner,group:g.id,from:g.hex,to:d.hex,site:d.id})}return out}
const cache=new Map();
function test(q){
 const k=[q.group,q.from,q.to].join("|");if(cache.has(k))return cache.get(k);
 if(q.from===q.to)return {...q,alreadyAtTarget:true,timed:null,instant:null,blockers:"",problems:""};
 const r={actor:q.owner,from:q.from,to:q.to,groups:[q.group]},a=P.plan(opening,r),b=P.plan(opening,{...r,buildDays:0});
 const row={...q,alreadyAtTarget:false,timed:!!a.best,instant:!!b.best,blockers:a.blockers.map(x=>x.kind).join(";"),problems:[...new Set(a.lines.flatMap(l=>l.problems.map(x=>x.kind)))].join(";")};cache.set(k,row);return row;
}
const lines=pairs(opening).map(test),oldPairs=pairs(old.state);assert.equal(oldPairs.length,162);
const paired=oldPairs.map(p=>{const g=opening.groups.find(g=>g.id===p.group);return {...test({...p,from:g.hex}),priorFrom:p.from}});
function summarize(rows){const x=rows.filter(r=>!r.alreadyAtTarget);return {requests:rows.length,alreadyAtTarget:rows.length-x.length,pairs:x.length,timed:x.filter(l=>l.timed).length,instant:x.filter(l=>l.instant).length,passage:x.filter(l=>!l.timed&&l.blockers.includes("passage")).length,selfBuildStarves:x.filter(l=>!l.timed&&l.problems.includes("self-build-starves")).length,otherFailures:x.filter(l=>!l.timed&&!l.blockers.includes("passage")&&!l.problems.includes("self-build-starves")).length}}
assert.equal(E.serialize(fresh),bytes);const report={idle,coverage:summarize(lines),pairedCoverage:summarize(paired),genesis:"PASS",oldReplay:"PASS"};
for(const [name,data] of [["idle",idle],["line-coverage",lines],["paired-162-coverage",paired]])fs.writeFileSync(path.join(B.run,name+".csv"),B.csv(data));fs.writeFileSync(path.join(B.run,"runtime-verification.json"),JSON.stringify(report,null,2)+"\n");
console.log(JSON.stringify(report,null,2));
