"use strict";
// P02F-v3 (owner decision 2026-12-21): P02F-v2 plus free, empty starting depots in their owners' own land.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");const root={};
for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","data-opening.js"])new Function("globalThis",fs.readFileSync(path.join(__dirname,n),"utf8"))(root);
const E=root.EVS,m=JSON.parse(fs.readFileSync(path.join(__dirname,"../reference/p02f_depots_v3.json"),"utf8"));
const v2=E.open("p02f-v2"),v3=E.open("p02f-v3"),hex=new Map(v3.state.hexes.map(h=>[h.id,h]));
assert.equal(v3.state.genesis.openingVersion,"p02f-v3");
assert.equal(v3.state.sites.length,v2.state.sites.length+m.depots.length);
for(const d of m.depots){const s=v3.state.sites.find(x=>x.id===d.id);assert(s,d.id);assert.equal(s.owner,hex.get(s.hex).owner);assert.equal(s.stock,0);assert.equal(s.production,0);assert.equal(s.capacity,d.capacitySP)}
assert.deepEqual(v3.state.food,v2.state.food);assert.deepEqual(v3.state.groups,v2.state.groups);
assert.deepEqual(v3.state.military.accounts,v2.state.military.accounts);
const b=E.serialize(v3);assert.equal(E.serialize(E.resume(b)),b);
const x=E.order(v3,{kind:"end-month",reason:"P02F-v3 check"});assert(!x.state.groups.some(g=>g.lastSupply?.deficit>0));
console.log("P02F-v3: "+m.depots.length+" free empty own-territory depots; no food, economy or formation changes; month 1 fed");
