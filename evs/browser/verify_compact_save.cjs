"use strict";
// P17 compact saves (owner decision 2026-12-21): a save names its opening and carries the event
// journal plus fingerprints, instead of copying the whole map. Every shipped opening must load.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");const root={};
for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","data-opening.js"])new Function("globalThis",fs.readFileSync(path.join(__dirname,n),"utf8"))(root);
const E=root.EVS,openings=["v81a","p02e-v1","p02f-v1","p02f-v2","p02f-v3","p02f-v4","p02f-v5","p02f-v6","p02f-v7","p02f-v8","p02f-v9"];
for(const c of openings){
 const w=E.open(c),b=E.save(w),d=JSON.parse(b);
 assert.equal(d.schema,"EVS-save-v2");assert.equal(d.opening,c);assert(!("genesis" in d)&&!("state" in d),c+" save copies the map");
 const r=E.resume(b);assert.equal(JSON.stringify(r),JSON.stringify(w));assert.equal(E.save(r),b);
}
// A played month replays exactly; the save stays small.
const w=E.order(E.open("p02f-v3"),{kind:"end-month",reason:"compact save check"}),b=E.save(w);
assert(b.length<200000,"compact save too large: "+b.length);
assert.equal(JSON.stringify(E.resume(b)),JSON.stringify(w));
// Tampering with the journal or the opening is refused.
const cut=JSON.parse(b);cut.events.pop();assert.throws(()=>E.resume(JSON.stringify(cut)),/mismatch/);
const forged=JSON.parse(b);forged.events.at(-1).traversed=["forged,hex"];assert.throws(()=>E.resume(JSON.stringify(forged)),/mismatch/);
const other=JSON.parse(b);other.opening="p02f-v2";assert.throws(()=>E.resume(JSON.stringify(other)),/different version/);
// A campaign whose genesis matches no shipped opening keeps its genesis in the save.
const s=JSON.parse(JSON.stringify(E.open("p02f-v2").state));s.genesis.assumption+=" (custom)";
const custom=E.context().C.create(E.context().S.replay(E.context().ledger,E.context().refs,s)),cb=E.save(custom),cd=JSON.parse(cb);
assert.equal(cd.opening,null);assert(cd.genesis);assert.equal(JSON.stringify(E.resume(cb)),JSON.stringify(custom));
// Full workspace saves (the older format) still load.
const full=JSON.stringify(w);assert.equal(JSON.stringify(E.resume(full)),full);
console.log("Compact saves: "+openings.length+" openings round-trip; month save "+b.length+" bytes; tamper and custom-genesis checks pass.");
