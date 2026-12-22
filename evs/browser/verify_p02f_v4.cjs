"use strict";
// P02F-v4 (owner decisions 2026-12-22): v3's free depots cut to the one the 120 POI screens still need, and every
// unowned disputed hex settled at the midline between its two claimants. Economy, armies and held land unchanged.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");const root={};
for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","data-opening.js"])new Function("globalThis",fs.readFileSync(path.join(__dirname,n),"utf8"))(root);
const E=root.EVS,m=JSON.parse(fs.readFileSync(path.join(__dirname,"../reference/p02f_depots_v4.json"),"utf8"));
const v2=E.open("p02f-v2"),v4=E.open("p02f-v4"),s=v4.state,hex=new Map(s.hexes.map(h=>[h.id,h]));
assert.equal(s.genesis.openingVersion,"p02f-v4");
const P=h=>h.split(",").map(Number),dist=(a,b)=>{a=P(a);b=P(b);return (Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])+Math.abs(a[0]+a[1]-b[0]-b[1]))/2};
assert.equal(s.sites.length,v2.state.sites.length+m.depots.length);
for(const d of m.depots){const x=s.sites.find(y=>y.id===d.id);assert(x,d.id);assert.equal(x.owner,hex.get(x.hex).owner);assert.equal(x.stock,0);assert.equal(x.production,0);
 for(const e of m.depots)if(e!==d&&e.owner===d.owner)assert(dist(d.hex,e.hex)>5,"clustered depots "+d.id+" "+e.id)}
const land=h=>!["water","outside","review"].includes(h.terrain);let settled=0;
v2.state.hexes.forEach((a,i)=>{const b=s.hexes[i];if(a.owner!==null)assert.equal(b.owner,a.owner,"held hex changed "+a.id);else if(b.owner!==null){settled++;assert.equal(b.claimStatus,"settled");assert(a.claimStatus==="disputed"&&[a.claim,a.alternateClaim].includes(b.owner),a.id)}});
assert.equal(s.hexes.filter(h=>h.owner===null&&land(h)&&h.claimStatus==="disputed").length,0,"unsettled disputed land");
assert.deepEqual(s.food,v2.state.food);assert.deepEqual(s.groups,v2.state.groups);assert.deepEqual(s.military.accounts,v2.state.military.accounts);
const b=E.save(v4);assert.equal(E.save(E.resume(b)),b);
const x=E.order(v4,{kind:"end-month",reason:"P02F-v4 check"});assert(!x.state.groups.some(g=>g.lastSupply?.deficit>0));
assert(m.depots.length<=3,"too many free hubs");console.log("P02F-v4: "+m.depots.length+" free depot(s), "+settled+" disputed hexes settled at the midline; food, armies and economy unchanged.");
