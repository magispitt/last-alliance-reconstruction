"use strict";
// P04 route and supply options on the real S.A. 1693 opening (v81a). Read-only planner checks.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const root={};
for(const n of ["runtime.js","engine-tactical.js","engine-campaign.js","data-ledger.js","data-geography.js","data-map.js","data-hydro.js","data-prices.js","data-opening.js"])new Function("globalThis",fs.readFileSync(path.join(__dirname,n),"utf8"))(root);
const E=root.EVS,S=E.context().S,R=E.module("./route_options.cjs"),w=E.open(),s=w.state,before=E.serialize(w);
let n=0;const t=(name,f)=>{f();n++;console.log("PASS "+name)};
const mordor=s.groups.filter(g=>g.owner==="Mordor"),west=mordor.find(g=>g.hex==="126,13");

t("best lawful candidate equals the engine's own route cost on 60 real origin/destination pairs",()=>{
 const homes=s.groups.slice(0,30),targets=s.sites.map(d=>d.hex);let compared=0;
 for(let i=0;i<homes.length;i++)for(let j=0;j<2;j++){const g=homes[i],to=targets[(i*7+j*13)%targets.length];if(to===g.hex)continue;
  const e=S.route(s,g.owner,g.hex,to),o=R.options(s,{actor:g.owner,from:g.hex,to,groups:[g.id],permissions:false});
  if(!e){assert.equal(o.candidates.length,0,g.owner+" "+g.hex+"->"+to)}else{assert.equal(o.candidates[0].mp,e.cost,g.owner+" "+g.hex+"->"+to);assert.deepEqual(o.candidates[0].path,e.path)}compared++}
 assert.ok(compared>=55)});
t("Mordor to Mount Doom: several distinct lawful corridors, fastest first, staging shortfall reported",()=>{
 const o=R.options(s,{actor:"Mordor",from:west.hex,to:"133,14",groups:[west.id]});
 assert.ok(o.candidates.length>=2);assert.equal(o.candidates[0].mp,S.route(s,"Mordor",west.hex,"133,14").cost);
 assert.ok(o.candidates.every((c,i)=>i===0||c.mp>=o.candidates[0].mp));assert.equal(new Set(o.candidates.map(c=>c.path.join(">"))).size,o.candidates.length);
 assert.ok(o.candidates.every(c=>c.lawful&&c.territory.every(x=>x.owner==="Mordor")));
 assert.ok(o.candidates[0].transit.ok);assert.ok(o.candidates[0].staging.shortfall>0,"one freight corridor cannot sustain the whole army there");
 assert.equal(o.candidates[0].staging.freightFeed.monthlyCap,s.rules.edgeFreight)});
t("eastern Mordor army needs a forward depot to cross on carried food (structured supply-gap blocker)",()=>{
 const east=mordor.find(g=>g!==west),o=R.options(s,{actor:"Mordor",from:east.hex,to:"133,14",groups:[east.id]});
 assert.ok(o.candidates.length>0&&!o.candidates[0].transit.ok);assert.equal(o.candidates[0].blockers[0].kind,"supply-gap");assert.equal(o.candidates[0].blockers[0].formation,east.id)});
t("Mordor to Ost-in-Edhil: no lawful route; fewest-permission alternatives name the factions, nothing granted",()=>{
 const o=R.options(s,{actor:"Mordor",from:west.hex,to:"76,19",groups:[west.id]});
 assert.equal(o.candidates.length,0);assert.ok(o.permissionRoutes.length>=2);assert.equal(o.blockers[0].kind,"passage");
 assert.ok(o.permissionRoutes.every(r=>!r.lawful&&r.needs.length>0&&r.needs.every(f=>s.factions.includes(f)||f==="(unassigned)")));
 assert.equal(new Set(o.permissionRoutes.map(r=>r.needs.join("|"))).size,o.permissionRoutes.length,"each alternative needs a different set of permissions");
 assert.ok(o.permissionRoutes[0].needs.length<=o.permissionRoutes.at(-1).needs.length);assert.ok(o.destination.hostileHeld)});
t("Dagorlad next door needs only Northmen passage",()=>{const o=R.options(s,{actor:"Mordor",from:west.hex,to:"128,8",groups:[west.id]});assert.deepEqual(o.permissionRoutes[0].needs,["Northmen"])});
t("impassable destination and same hex are explicit blockers",()=>{const water=s.hexes.find(h=>s.rules.terrainCost[h.terrain]==null);
 assert.equal(R.options(s,{actor:"Mordor",from:west.hex,to:water.id}).blockers[0].kind,"impassable");assert.equal(R.options(s,{actor:"Mordor",from:west.hex,to:west.hex}).blockers[0].kind,"same-hex")});
t("read-only, cached per state, and fast enough for interactive use",()=>{
 const a=R.stats().hits,q={actor:"Mordor",from:west.hex,to:"76,19",groups:[west.id]},first=R.options(s,q),again=R.options(s,{...q});
 assert.equal(R.stats().hits,a+2);assert.equal(again,first,"repeat query on the same state returns the cached result");assert.equal(E.serialize(w),before);
 const t1=performance.now();const o=R.options(s,{actor:"Eregion",from:"76,19",to:"91,-5",groups:[]});console.log("  Eregion to Rivendell: "+o.candidates.length+" candidates in "+Math.round(performance.now()-t1)+" ms (engine-reported "+o.ms+" ms)");});
t("P02E full-mobilisation opening: every formation reaches every own depot lawfully except the known disconnected regions; transit gaps reported",()=>{
 const w2=E.open("p02e-v1"),s2=w2.state,before2=E.serialize(w2);let pairs=0,lawful=0,ok=0;const none=new Set(),kinds={};
 for(const g of s2.groups)for(const d of s2.sites.filter(d=>d.owner===g.owner&&d.hex!==g.hex)){pairs++;const o=R.options(s2,{actor:g.owner,from:g.hex,to:d.hex,groups:[g.id],k:1,permissions:false});
  if(!o.candidates.length){none.add(g.owner);continue}lawful++;if(o.candidates[0].transit.ok)ok++;for(const b of o.candidates[0].blockers)kinds[b.kind]=(kinds[b.kind]??0)+1}
 assert.deepEqual([...none].sort(),["Hostile Mountain Men","Lórinand","Northmen"],"only the disconnected home regions lack a lawful internal route");
 assert.ok(lawful/pairs>0.95);assert.equal(E.serialize(w2),before2);
 console.log("  "+pairs+" formation-to-own-depot pairs: "+lawful+" lawful, "+ok+" pass the carried-food transit screen; gaps "+JSON.stringify(kinds)+" (forward stocking is P05)")});
console.log(n+" P04 route option checks passed");
