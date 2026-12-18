"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),zlib=require("node:zlib"),crypto=require("node:crypto");
const R=require("../lb/opening_roster_p02b.cjs"),B=require("../scripts/build_p02b_roster.cjs");
const browser=process.argv[2]??path.join(__dirname,"../browser"),economic=process.argv[3]??path.join(__dirname,"../reference/p02a_economic_input.json"),dest=process.argv[4]??path.join(__dirname,"../reference/p02b_formation_manifest.json.gz"),reports=process.argv[5]??path.join(__dirname,"../runs/p02b");
const {source,econ,runtime,manifest:m,totals,factionCSV,formationCSV,relocationCSV}=B.build(browser,economic);
const gzip=fs.readFileSync(dest),raw=zlib.gunzipSync(gzip);assert.deepEqual(B.encode(m),raw);assert.deepEqual(B.compress(raw),gzip,"gzip not reproducible");
assert(R.validate(JSON.parse(raw),source,econ));assert.equal(factionCSV,fs.readFileSync(path.join(reports,"faction-rosters.csv"),"utf8"));assert.equal(formationCSV,fs.readFileSync(path.join(reports,"formations.csv"),"utf8"));assert.equal(relocationCSV,fs.readFileSync(path.join(reports,"package-anchor-adjustments.csv"),"utf8"));
const sha=b=>crypto.createHash("sha256").update(b).digest("hex");
const summary={...totals,manifestBytes:raw.length,gzipBytes:gzip.length,manifestSha256:sha(raw),gzipSha256:sha(gzip),sourceSha256:m.provenance.sourceSha256};
assert.deepEqual(summary,JSON.parse(fs.readFileSync(path.join(reports,"summary.json"),"utf8")));
assert.equal(totals.referencePersonnel,1042000);assert.equal(totals.activePersonnel,1041952);assert.equal(totals.mobilePersonnel,1039604);
assert.equal(totals.activeHomeSupport,2348);assert.equal(totals.activeCreatures,120329);assert.equal(totals.pairedMounts,119675);assert.equal(totals.activeHomeCreatures,24);
assert.equal(totals.activeHardware,449);assert.equal(totals.heldChariots,1174);assert.equal(totals.minimumDraftMissing,2348);
assert.equal(totals.formations,139);assert.equal(totals.largestPhysicalSlots,10000);assert.equal(totals.monthlySP,38478300);
assert.equal(totals.mobileCarry60dSP,76812840);assert.equal(totals.crossAnchorQuantity,23);
assert.deepEqual(totals.reserveScopes,{delayed:{personnel:9733,creature:0,hardware:36,nonfield:0},administrative:{personnel:48,creature:0,hardware:0,nonfield:0},conditional:{personnel:0,creature:7160,hardware:0,nonfield:5962}});
assert.equal(totals.referencePersonnel+totals.reserveScopes.delayed.personnel,source.ledgerAudit.grossPeople);
assert.equal(totals.activeCreatures,source.ledgerAudit.grossAnimals);
assert.equal(totals.activeHardware+totals.reserveScopes.delayed.hardware,source.ledgerAudit.grossEngines);assert.equal(totals.heldChariots,source.ledgerAudit.grossVehicles);
const by=new Map(source.cohorts.map(c=>[c.id,c])),co=i=>by.get(m.sourceLots[i].cohortId),sum=(a,f)=>a.reduce((n,x)=>n+f(x),0);
const pkgs=m.formations.flatMap(g=>g.packages),mum=pkgs.filter(p=>co(p.primary).kind==="mumak"),cat=pkgs.filter(p=>co(p.primary).profile==="cat"),mar=pkgs.filter(p=>co(p.primary).kind==="marauder"),mounted=pkgs.filter(p=>R.mounted(co(p.primary)));
assert.equal(sum(mum,p=>p.quantity),73);assert.equal(sum(mum,p=>sum(p.companions,x=>x.quantity)),949);
assert.equal(sum(cat,p=>p.quantity),60);assert.equal(sum(cat,p=>sum(p.companions.filter(x=>x.role==="operator"),x=>x.quantity)),60);
assert.equal(sum(mar,p=>p.quantity),2);assert.equal(sum(mar,p=>sum(p.companions,x=>x.quantity)),6);
assert.equal(sum(mounted,p=>p.quantity),119675);assert.equal(sum(mounted,p=>sum(p.companions,x=>x.quantity)),119675);
assert(!source.cohorts.some(c=>c.kind==="draft"&&c.faction==="Khand"),"Khand draft inventory changed");
assert(m.factions.every(f=>f.monthlyRationMargin>=0));assert.equal(m.factions.find(f=>f.faction==="Lórinand").monthlyRationMargin,17);
// Negative tests: independent validation rejects source overdraw, incorrect package
// ratios/profiles, foreign destination, capacity and conditional release mistakes.
function rejects(edit,re){let x=structuredClone(m);edit(x);assert.throws(()=>R.validate(x,source,econ),re)}
rejects(x=>x.sourceLots[0].quantity++,"source lineage changed");
rejects(x=>x.formations[0].packages.push(structuredClone(x.formations[0].packages[0])),/overdraw|formation|conserved|Expected values/);
rejects(x=>{let p=x.formations.flatMap(g=>g.packages).find(p=>R.mounted(co(p.primary)));p.companions[0].quantity--},/package quantity mismatch|invalid lot movement/);
rejects(x=>{let p=x.formations.flatMap(g=>g.packages).find(p=>co(p.primary).profile==="cat");p.companions.find(c=>c.role==="operator").lot=p.primary},/incompatible package/);
rejects(x=>x.formations[0].slots++,/formation capacity/);
rejects(x=>x.formations[0].site="home-11",/invalid formation|foreign target/);
rejects(x=>x.held[0].minimumDraftMissing++,/Expected values/);
rejects(x=>x.reserves.find(r=>r.reason==="delayed").releaseTurn=0,/Expected values/);
rejects(x=>x.reserves.pop(),/lot not conserved/);
// Bounded actual engine placement/forming smoke in a disposable setup only.
// Synthetic 60-day stores permit testing the form/crew/demand adapter; not
// actual P02D capacity or a new scenario, no save/release modified.
const {ledger,refs,S}=runtime.EVS.context();
const pick=[
 m.formations.find(g=>g.owner==="Near Harad"&&g.metrics.mountedRiders),
 m.formations.find(g=>g.owner==="Far Harad"&&g.metrics.mumak),
 m.formations.find(g=>g.owner==="Mordor"&&g.packages.some(p=>co(p.primary).profile==="cat")),
 m.formations.find(g=>g.owner==="Khazad-dûm"&&g.metrics.artillery),
 m.formations.find(g=>g.owner==="Northern mountain Orcs"&&g.metrics.marauder)
];assert(pick.every(Boolean)&&new Set(pick.map(g=>g.site)).size===pick.length);
const fixtureSites=pick.map(g=>({id:g.site,owner:g.owner,hex:g.hex,stock:g.metrics.legacyCarry60dSP,capacity:g.metrics.legacyCarry60dSP,production:0,recruitCap:g.slots,fort:g.fort}));
const fixtureHexes=pick.map(g=>{const [q,r]=g.hex.split(",").map(Number);return {id:g.hex,q,r,terrain:"open",owner:g.owner}});
let s=S.create(ledger,{assumption:"P02B disposable formation compatibility only",roster:{baseline:"inactive",assumption:"fixture",day:0},hexes:fixtureHexes,sites:fixtureSites,factions:source.factions,relations:[]});
let seq=0;const go=(kind,data)=>{s=S.apply(s,ledger,refs,{kind,id:"p02b-fixture-"+(++seq),reason:"Disposable formation check",turn:0,...data})};
for(const g of pick){
  const counts=new Map();for(const p of g.packages)for(const x of [{lot:p.primary,quantity:p.quantity},...p.companions]){const id=m.sourceLots[x.lot].cohortId;counts.set(id,(counts.get(id)??0)+x.quantity)}
  const moves=[...counts].map(([id,quantity])=>({lotId:s.roster.lots.find(l=>l.cohortId===id&&!l.place).id,quantity}));
  go("deploy",{site:g.site,moves,evidence:"Disposable, not opening assignment"});
  go("recruit",{site:g.site,moves:s.roster.lots.filter(l=>l.place==="site:"+g.site).map(l=>({lotId:l.id,quantity:l.quantity})),evidence:"Disposable fully mobilised test"});
  go("form",{site:g.site,group:g.id,capacity:g.metrics.legacyCarry60dSP,stock:g.metrics.legacyCarry60dSP,moves:s.roster.lots.filter(l=>l.place==="site:"+g.site).map(l=>({lotId:l.id,quantity:l.quantity}))});
}
assert(S.validate(s));const actual=S.view(s).groups;for(const g of pick){let a=actual.find(x=>x.id===g.id);assert.equal(a.dailyDemand,g.metrics.dailySP);assert.equal(a.stock,g.metrics.legacyCarry60dSP)}
console.log("PASS deterministic full manifest+gzip and all reports; 1,865 lots and 1,211 cohorts exactly conserved, no conditional or early relief activation");
console.log("PASS every group <=10,000 physical slots, all riders paired, Mûmak, siege, operator and Marauder packages conserved; 48 administrative and 1,174 draught-dependent vehicles explicitly retained");
console.log("PASS mutation rejection and five real engine fixture deploy/recruit/form demand checks");
console.log(JSON.stringify(summary));
